from __future__ import annotations

import uuid
from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.agents.workflows.quiz_generator import GeneratedQuizPayload, generate_toeic_quiz
from app.agents.workflows.tutor import stream_tutor_turn
from app.core.storage import get_storage_provider
from app.rag.ingestion.chunker import chunk_text, extract_text, validate_upload_file
from app.rag.retrieval.hybrid_search import RetrievedChunk, reciprocal_rank_fusion

router = APIRouter()

# Lightweight in-memory index for local/test RAG search when DB worker is not running
_LOCAL_CHUNK_INDEX: list[RetrievedChunk] = []


class TutorStreamRequest(BaseModel):
    user_id: str
    session_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    message: str = Field(min_length=1, max_length=4000)
    use_rag: bool = True


class QuizGenRequest(BaseModel):
    toeic_part: int = Field(ge=1, le=7, default=5)
    target_skill_tags: list[str] = Field(min_length=1)
    question_count: int = Field(ge=1, le=10, default=3)


class SearchRequest(BaseModel):
    user_id: str
    query: str = Field(min_length=1)
    top_k: int = Field(ge=1, le=10, default=5)


def _search_user_chunks(user_id: str, query: str, top_k: int = 5) -> list[RetrievedChunk]:
    terms = {t.lower() for t in query.split() if len(t) > 1}
    user_chunks = [c for c in _LOCAL_CHUNK_INDEX if c.user_id == user_id]
    if not user_chunks:
        return []
    fts_ranked = sorted(
        user_chunks,
        key=lambda c: sum(1 for t in terms if t in c.content.lower()),
        reverse=True,
    )
    fts_ranked = [c for c in fts_ranked if any(t in c.content.lower() for t in terms)]
    return reciprocal_rank_fusion(fts_ranked, fts_ranked, top_k=top_k)


@router.post("/api/v1/ai/tutor/stream", tags=["ai-tutor"])
async def tutor_stream(request: TutorStreamRequest) -> StreamingResponse:
    chunks = _search_user_chunks(request.user_id, request.message, top_k=4) if request.use_rag else []
    generator = stream_tutor_turn(
        user_id=request.user_id,
        session_id=request.session_id,
        message=request.message,
        retrieved_chunks=chunks,
    )
    return StreamingResponse(generator, media_type="text/event-stream")


@router.post("/api/v1/ai/quiz/generate", response_model=GeneratedQuizPayload, tags=["ai-quiz"])
async def quiz_generate(request: QuizGenRequest) -> GeneratedQuizPayload:
    try:
        return await generate_toeic_quiz(
            toeic_part=request.toeic_part,
            target_skill_tags=request.target_skill_tags,
            question_count=request.question_count,
        )
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@router.post("/api/v1/documents/upload", tags=["rag-documents"])
async def upload_document(
    user_id: str = Form(...),
    file: UploadFile = File(...),
) -> dict[str, object]:
    raw = await file.read()
    filename = file.filename or "document.txt"
    try:
        mime_type = validate_upload_file(filename, raw)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    doc_id = str(uuid.uuid4())
    storage_key = f"user-{user_id}/{doc_id}-{filename}"
    provider = get_storage_provider()
    provider.upload(raw, storage_key, content_type=mime_type)

    text = extract_text(filename, raw)
    chunks = chunk_text(text)
    for ch in chunks:
        _LOCAL_CHUNK_INDEX.append(
            RetrievedChunk(
                source_ref=f"doc:{doc_id}:c{ch.chunk_index}",
                document_id=doc_id,
                user_id=user_id,
                content=ch.content,
                score=1.0,
                page_number=ch.page_number,
            )
        )

    return {
        "document_id": doc_id,
        "user_id": user_id,
        "filename": filename,
        "mime_type": mime_type,
        "size_bytes": len(raw),
        "storage_key": storage_key,
        "status": "COMPLETED",
        "chunk_count": len(chunks),
    }


@router.post("/api/v1/documents/search", tags=["rag-documents"])
async def search_documents(request: SearchRequest) -> dict[str, object]:
    hits = _search_user_chunks(request.user_id, request.query, top_k=request.top_k)
    return {
        "query": request.query,
        "count": len(hits),
        "results": [
            {
                "source_ref": h.source_ref,
                "document_id": h.document_id,
                "page_number": h.page_number,
                "score": h.score,
                "content": h.content,
            }
            for h in hits
        ],
    }

