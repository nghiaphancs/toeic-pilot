from __future__ import annotations

from fastapi.testclient import TestClient
import pytest

from app.agents.memory.store import InMemoryThreeTierStore, MemoryItem, compute_token_budget
from app.core.config import settings
from app.llm.gateway import LLMGateway
from app.main import app
from app.rag.ingestion.chunker import chunk_text, validate_upload_file
from app.rag.retrieval.hybrid_search import RetrievedChunk, reciprocal_rank_fusion, validate_citations


def test_fail_closed_upload_validation() -> None:
    assert validate_upload_file("notes.txt", b"TOEIC grammar notes") == "text/plain"
    assert validate_upload_file("guide.pdf", b"%PDF-1.7 sample") == "application/pdf"

    with pytest.raises(ValueError, match="Unsupported file type"):
        validate_upload_file("malware.exe", b"MZ...")

    with pytest.raises(ValueError, match="File signature does not match"):
        validate_upload_file("fake.pdf", b"not-a-pdf-header")


def test_chunk_text_with_overlap() -> None:
    text = "word " * 400
    chunks = chunk_text(text, chunk_size=200, overlap=40)
    assert len(chunks) > 3
    assert chunks[0].chunk_index == 0
    assert chunks[1].chunk_index == 1


def test_rrf_hybrid_search_and_evidence_workspace() -> None:
    c1 = RetrievedChunk("doc:1:c0", "1", "u1", "Part 5 word form rules", 0.9, 1)
    c2 = RetrievedChunk("doc:1:c1", "1", "u1", "Part 7 inference strategy", 0.8, 1)
    c3 = RetrievedChunk("doc:2:c0", "2", "u1", "Part 2 indirect answers", 0.7, 1)

    fused = reciprocal_rank_fusion([c1, c2], [c2, c3], top_k=3)
    assert len(fused) == 3
    assert any(c.source_ref == "doc:1:c1" for c in fused)

    cleaned, cited = validate_citations("Use [doc:1:c0] and ignore [doc:999:c9].", fused)
    assert cited == ["doc:1:c0"]
    assert "[doc:999:c9]" not in cleaned


def test_token_budget_and_three_tier_memory() -> None:
    budget = compute_token_budget(context_limit=8192, reserved_output=1536, recent_turns_tokens=1000)
    assert budget.memory_and_rag_budget == 5656

    store = InMemoryThreeTierStore(stm_window=2)
    store.append_stm("s1", "user", "hi")
    store.append_stm("s1", "assistant", "hello")
    store.append_stm("s1", "user", "next")
    assert len(store.get_stm("s1")) == 2

    store.upsert_mtm(MemoryItem(id="m1", user_id="u1", kind="goal", value="650"))
    store.upsert_mtm(MemoryItem(id="m2", user_id="u1", kind="goal", value="800"))
    active = store.get_active_mtm("u1")
    assert len(active) == 1
    assert active[0].value == "800"


def test_llm_gateway_resolves_groq_binding() -> None:
    gw = LLMGateway()
    binding = gw.resolve_binding("quiz_gen")
    assert binding.provider == settings.llm_provider
    assert binding.model == settings.llm_quiz_model


def test_document_upload_search_and_tutor_sse(monkeypatch: pytest.MonkeyPatch, tmp_path) -> None:
    monkeypatch.setattr(settings, "storage_provider", "local")
    monkeypatch.setattr(settings, "local_storage_path", str(tmp_path))
    monkeypatch.setattr(settings, "groq_api_key", "")
    monkeypatch.setattr(settings, "openai_api_key", "")

    client = TestClient(app)

    up = client.post(
        "/api/v1/documents/upload",
        data={"user_id": "user-test-1"},
        files={"file": ("toeic_notes.txt", b"TOEIC Part 5 word form tip: adverbs modify verbs.", "text/plain")},
    )
    assert up.status_code == 200
    assert up.json()["chunk_count"] >= 1

    search = client.post(
        "/api/v1/documents/search",
        json={"user_id": "user-test-1", "query": "adverbs modify verbs", "top_k": 3},
    )
    assert search.status_code == 200
    assert search.json()["count"] >= 1

    sse = client.post(
        "/api/v1/ai/tutor/stream",
        json={"user_id": "user-test-1", "session_id": "sess-1", "message": "Explain Part 5 adverbs"},
    )
    assert sse.status_code == 200
    body = sse.text
    assert "event: thinking" in body
    assert "event: token" in body
    assert "event: done" in body

    quiz = client.post(
        "/api/v1/ai/quiz/generate",
        json={"toeic_part": 5, "target_skill_tags": ["part5.word_form"], "question_count": 1},
    )
    assert quiz.status_code == 200
    assert quiz.json()["approval_status"] == "DRAFT"
    assert len(quiz.json()["questions"]) >= 1

