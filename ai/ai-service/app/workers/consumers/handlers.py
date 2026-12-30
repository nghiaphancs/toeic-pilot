from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
import json
import uuid
from typing import Any

from app.agents.memory.store import memory_store
from app.agents.workflows.quiz_generator import generate_toeic_quiz
from app.core.storage import get_storage_provider
from app.rag.ingestion.chunker import chunk_text, extract_text


@dataclass(frozen=True)
class OutgoingEvent:
    topic: str
    key: str
    envelope: dict[str, Any]


def _make_envelope(event_type: str, aggregate_id: str, payload: dict[str, Any], correlation_id: str | None = None) -> dict[str, Any]:
    return {
        "event_id": str(uuid.uuid4()),
        "event_type": event_type,
        "aggregate_id": aggregate_id,
        "occurred_at": datetime.now(timezone.utc).isoformat(),
        "correlation_id": correlation_id or str(uuid.uuid4()),
        "version": 1,
        "payload": payload,
    }


class WorkerEventRouter:
    """Idempotent Kafka event router with DLQ emission for ai-worker."""

    def __init__(self) -> None:
        self.processed_event_ids: set[str] = set()

    async def handle_raw(self, topic: str, raw_bytes: bytes) -> OutgoingEvent | None:
        try:
            envelope = json.loads(raw_bytes.decode("utf-8"))
            if not isinstance(envelope, dict):
                raise ValueError("Envelope must be a JSON object")
        except Exception as exc:
            return OutgoingEvent(
                topic="dlq.events",
                key="malformed",
                envelope=_make_envelope(
                    "dlq.events",
                    "malformed",
                    {"original_topic": topic, "error": str(exc)},
                ),
            )

        event_id = str(envelope.get("event_id") or "")
        if event_id and event_id in self.processed_event_ids:
            return None

        payload = envelope.get("payload") or {}
        correlation_id = envelope.get("correlation_id")

        try:
            result = await self._dispatch(topic, payload, correlation_id)
            if event_id:
                self.processed_event_ids.add(event_id)
            return result
        except Exception as exc:
            return OutgoingEvent(
                topic="dlq.events",
                key=str(envelope.get("aggregate_id") or event_id or "unknown"),
                envelope=_make_envelope(
                    "dlq.events",
                    str(envelope.get("aggregate_id") or event_id or "unknown"),
                    {"original_topic": topic, "event_id": event_id, "error": str(exc)},
                    correlation_id=correlation_id,
                ),
            )

    async def _dispatch(self, topic: str, payload: dict[str, Any], correlation_id: str | None) -> OutgoingEvent | None:
        if topic == "assessment.submitted":
            user_id = str(payload["user_id"])
            wrong_tags = list(payload.get("wrong_skill_tags") or [])
            if wrong_tags:
                existing = memory_store.get_ltm_weaknesses(user_id)
                memory_store.set_ltm_weaknesses(user_id, existing + wrong_tags)
            return None

        if topic == "quiz.generation.requested":
            job_id = str(payload["job_id"])
            user_id = str(payload["user_id"])
            toeic_part = int(payload.get("toeic_part", 5))
            tags = list(payload.get("target_skill_tags") or ["part5.grammar"])
            count = int(payload.get("question_count", 3))

            quiz = await generate_toeic_quiz(
                toeic_part=toeic_part,
                target_skill_tags=tags,
                question_count=count,
            )
            out_payload = {
                "job_id": job_id,
                "user_id": user_id,
                "toeic_part": toeic_part,
                "approval_status": quiz.approval_status,
                "questions": [q.model_dump() for q in quiz.questions],
            }
            return OutgoingEvent(
                topic="quiz.generation.completed",
                key=job_id,
                envelope=_make_envelope("quiz.generation.completed", job_id, out_payload, correlation_id),
            )

        if topic == "document.uploaded":
            doc_id = str(payload["document_id"])
            user_id = str(payload["user_id"])
            storage_key = str(payload["storage_key"])
            filename = str(payload.get("filename") or "document.txt")

            raw = get_storage_provider().download(storage_key)
            chunks = chunk_text(extract_text(filename, raw))
            out_payload = {
                "document_id": doc_id,
                "user_id": user_id,
                "status": "COMPLETED",
                "chunk_count": len(chunks),
            }
            return OutgoingEvent(
                topic="document.processed",
                key=doc_id,
                envelope=_make_envelope("document.processed", doc_id, out_payload, correlation_id),
            )

        return None
