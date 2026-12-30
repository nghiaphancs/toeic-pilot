from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Literal

MemoryStatus = Literal["active", "completed", "superseded"]


@dataclass
class MemoryItem:
    id: str
    user_id: str
    kind: str
    value: str
    status: MemoryStatus = "active"
    confidence: float = 1.0
    updated_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))


@dataclass(frozen=True)
class TokenBudget:
    context_limit: int
    reserved_output: int
    recent_turns_budget: int
    memory_and_rag_budget: int


def compute_token_budget(
    *,
    context_limit: int = 8192,
    reserved_output: int = 1536,
    recent_turns_tokens: int = 1200,
) -> TokenBudget:
    """Token Budget Preflight: reserve output and recent conversation before allocating memory/RAG."""
    remaining = max(0, context_limit - reserved_output - recent_turns_tokens)
    return TokenBudget(
        context_limit=context_limit,
        reserved_output=reserved_output,
        recent_turns_budget=recent_turns_tokens,
        memory_and_rag_budget=remaining,
    )


class InMemoryThreeTierStore:
    """Lightweight 3-tier memory store (STM window, MTM items, LTM weakness notes)."""

    def __init__(self, stm_window: int = 8) -> None:
        self.stm_window = stm_window
        self._stm: dict[str, list[dict[str, str]]] = {}
        self._mtm: dict[str, list[MemoryItem]] = {}
        self._ltm: dict[str, list[str]] = {}

    def append_stm(self, session_id: str, role: str, content: str) -> None:
        history = self._stm.setdefault(session_id, [])
        history.append({"role": role, "content": content})
        if len(history) > self.stm_window:
            self._stm[session_id] = history[-self.stm_window :]

    def get_stm(self, session_id: str) -> list[dict[str, str]]:
        return list(self._stm.get(session_id, []))

    def upsert_mtm(self, item: MemoryItem) -> MemoryItem:
        items = self._mtm.setdefault(item.user_id, [])
        for existing in items:
            if existing.kind == item.kind and existing.status == "active" and existing.id != item.id:
                existing.status = "superseded"
        items.append(item)
        return item

    def get_active_mtm(self, user_id: str) -> list[MemoryItem]:
        return [m for m in self._mtm.get(user_id, []) if m.status == "active"]

    def set_ltm_weaknesses(self, user_id: str, weaknesses: list[str]) -> None:
        self._ltm[user_id] = list(dict.fromkeys(weaknesses))

    def get_ltm_weaknesses(self, user_id: str) -> list[str]:
        return list(self._ltm.get(user_id, []))


memory_store = InMemoryThreeTierStore()

