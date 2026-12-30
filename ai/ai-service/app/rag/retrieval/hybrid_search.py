from __future__ import annotations

from dataclasses import dataclass
import re


@dataclass(frozen=True)
class RetrievedChunk:
    source_ref: str
    document_id: str
    user_id: str
    content: str
    score: float
    page_number: int | None = None


def reciprocal_rank_fusion(
    vector_ranked: list[RetrievedChunk],
    fts_ranked: list[RetrievedChunk],
    *,
    k: int = 60,
    top_k: int = 5,
) -> list[RetrievedChunk]:
    """Combine dense vector search and full-text search results using Reciprocal Rank Fusion (RRF)."""
    scores: dict[str, float] = {}
    items: dict[str, RetrievedChunk] = {}

    for rank, chunk in enumerate(vector_ranked, start=1):
        scores[chunk.source_ref] = scores.get(chunk.source_ref, 0.0) + 1.0 / (k + rank)
        items[chunk.source_ref] = chunk

    for rank, chunk in enumerate(fts_ranked, start=1):
        scores[chunk.source_ref] = scores.get(chunk.source_ref, 0.0) + 1.0 / (k + rank)
        items.setdefault(chunk.source_ref, chunk)

    ordered_refs = sorted(scores.keys(), key=lambda ref: scores[ref], reverse=True)[:top_k]
    fused = [
        RetrievedChunk(
            source_ref=items[ref].source_ref,
            document_id=items[ref].document_id,
            user_id=items[ref].user_id,
            content=items[ref].content,
            score=round(scores[ref], 6),
            page_number=items[ref].page_number,
        )
        for ref in ordered_refs
    ]
    return mitigate_lost_in_the_middle(fused)


def mitigate_lost_in_the_middle(chunks: list[RetrievedChunk]) -> list[RetrievedChunk]:
    """Place highest-ranked chunks at the beginning and end of the context window."""
    if len(chunks) <= 2:
        return chunks
    front: list[RetrievedChunk] = []
    back: list[RetrievedChunk] = []
    for idx, chunk in enumerate(chunks):
        if idx % 2 == 0:
            front.append(chunk)
        else:
            back.append(chunk)
    back.reverse()
    return front + back


def validate_citations(text: str, retrieved: list[RetrievedChunk]) -> tuple[str, list[str]]:
    """Evidence Workspace: keep only citations that exist in retrieved chunks."""
    valid_refs = {c.source_ref for c in retrieved}
    found = re.findall(r"\[([^\[\]]+)\]", text)
    accepted: list[str] = []
    cleaned = text
    for ref in found:
        if ref in valid_refs:
            if ref not in accepted:
                accepted.append(ref)
        elif ref.startswith("doc:"):
            cleaned = cleaned.replace(f"[{ref}]", "")
    return cleaned.strip(), accepted

