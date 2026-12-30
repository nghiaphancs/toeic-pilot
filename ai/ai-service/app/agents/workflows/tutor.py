from __future__ import annotations

from collections.abc import AsyncIterator
import json
import time
from typing import Any

from app.agents.memory.store import compute_token_budget, memory_store
from app.llm.gateway import llm_gateway
from app.rag.retrieval.hybrid_search import RetrievedChunk, validate_citations


def classify_intent(query: str) -> str:
    lower = query.lower()
    if any(k in lower for k in ("explain", "why", "answer", "part 5", "part 6", "part 7", "giai thich", "dap an")):
        return "explain_question"
    if any(k in lower for k in ("document", "pdf", "notes", "file", "tai lieu", "search")):
        return "rag_search"
    if any(k in lower for k in ("plan", "weak", "next", "study", "lo trinh", "diem yeu")):
        return "study_plan"
    return "general_tutor"


def format_sse(event: str, data: dict[str, Any]) -> str:
    return f"event: {event}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n"


async def stream_tutor_turn(
    *,
    user_id: str,
    session_id: str,
    message: str,
    retrieved_chunks: list[RetrievedChunk] | None = None,
) -> AsyncIterator[str]:
    started = time.perf_counter()
    intent = classify_intent(message)
    budget = compute_token_budget()
    turn_tool_cache: dict[str, Any] = {}
    tools_used: list[str] = []

    yield format_sse(
        "thinking",
        {
            "intent": intent,
            "memory_and_rag_budget": budget.memory_and_rag_budget,
        },
    )

    chunks = retrieved_chunks or []
    if intent == "rag_search" or chunks:
        cache_key = f"search_knowledge_base:{user_id}:{message.strip().lower()}"
        if cache_key not in turn_tool_cache:
            tools_used.append("search_knowledge_base")
            yield format_sse("tool_call", {"tool": "search_knowledge_base", "hits": len(chunks)})
            turn_tool_cache[cache_key] = chunks

        for chunk in chunks:
            yield format_sse(
                "citation",
                {
                    "source_ref": chunk.source_ref,
                    "document_id": chunk.document_id,
                    "page_number": chunk.page_number,
                    "score": chunk.score,
                },
            )

    weaknesses = memory_store.get_ltm_weaknesses(user_id)
    if intent == "study_plan":
        tools_used.append("suggest_next_action")
        yield format_sse("tool_call", {"tool": "suggest_next_action", "weak_skills": weaknesses})

    system_lines = [
        "You are TOEIC Pilot AI Tutor. Help the learner master TOEIC Reading and Listening.",
        "Only cite sources using [source_ref] that appear in the provided context.",
    ]
    if weaknesses:
        system_lines.append(f"Learner weak skills (mastery < 0.6): {', '.join(weaknesses)}.")
    if chunks:
        context_block = "\n".join(f"[{c.source_ref}] {c.content}" for c in chunks)
        system_lines.append(f"Retrieved Knowledge Base Context:\n{context_block}")

    messages: list[dict[str, str]] = [{"role": "system", "content": "\n".join(system_lines)}]
    messages.extend(memory_store.get_stm(session_id))
    messages.append({"role": "user", "content": message})

    accumulated: list[str] = []
    async for token in llm_gateway.stream("tutor_react", messages):
        accumulated.append(token)
        yield format_sse("token", {"delta": token})

    raw_answer = "".join(accumulated)
    cleaned_answer, verified_citations = validate_citations(raw_answer, chunks)

    memory_store.append_stm(session_id, "user", message)
    memory_store.append_stm(session_id, "assistant", cleaned_answer)

    latency_ms = int((time.perf_counter() - started) * 1000)
    yield format_sse(
        "done",
        {
            "intent": intent,
            "tools_used": tools_used,
            "verified_citations": verified_citations,
            "latency_ms": latency_ms,
        },
    )

