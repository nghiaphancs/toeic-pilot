from __future__ import annotations

import asyncio
import json
import uuid

import pytest

from app.agents.memory.store import memory_store
from app.core.config import settings
from app.core.storage import LocalStorageProvider
from app.workers.consumers.handlers import WorkerEventRouter


def test_assessment_submitted_updates_ltm_idempotently() -> None:
    router = WorkerEventRouter()
    user_id = f"user-{uuid.uuid4()}"
    event_id = str(uuid.uuid4())
    raw = json.dumps(
        {
            "event_id": event_id,
            "event_type": "assessment.submitted",
            "payload": {"user_id": user_id, "wrong_skill_tags": ["part5.tense", "part7.inference"]},
        }
    ).encode("utf-8")

    out1 = asyncio.run(router.handle_raw("assessment.submitted", raw))
    out2 = asyncio.run(router.handle_raw("assessment.submitted", raw))
    assert out1 is None
    assert out2 is None
    assert set(memory_store.get_ltm_weaknesses(user_id)) == {"part5.tense", "part7.inference"}


def test_quiz_generation_requested_emits_completed_envelope(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(settings, "groq_api_key", "")
    monkeypatch.setattr(settings, "openai_api_key", "")
    router = WorkerEventRouter()

    job_id = str(uuid.uuid4())
    raw = json.dumps(
        {
            "event_id": str(uuid.uuid4()),
            "event_type": "quiz.generation.requested",
            "payload": {
                "job_id": job_id,
                "user_id": str(uuid.uuid4()),
                "toeic_part": 5,
                "target_skill_tags": ["part5.word_form"],
                "question_count": 1,
            },
        }
    ).encode("utf-8")

    out = asyncio.run(router.handle_raw("quiz.generation.requested", raw))
    assert out is not None
    assert out.topic == "quiz.generation.completed"
    assert out.key == job_id
    assert out.envelope["payload"]["approval_status"] == "DRAFT"
    assert len(out.envelope["payload"]["questions"]) >= 1


def test_document_uploaded_emits_document_processed(monkeypatch: pytest.MonkeyPatch, tmp_path) -> None:
    monkeypatch.setattr(settings, "storage_provider", "local")
    monkeypatch.setattr(settings, "local_storage_path", str(tmp_path))

    storage = LocalStorageProvider(str(tmp_path))
    storage.upload(b"TOEIC Part 7 reading comprehension notes.", "user-1/doc-1.txt", "text/plain")

    router = WorkerEventRouter()
    raw = json.dumps(
        {
            "event_id": str(uuid.uuid4()),
            "event_type": "document.uploaded",
            "payload": {
                "document_id": "doc-1",
                "user_id": "user-1",
                "storage_key": "user-1/doc-1.txt",
                "filename": "doc-1.txt",
            },
        }
    ).encode("utf-8")

    out = asyncio.run(router.handle_raw("document.uploaded", raw))
    assert out is not None
    assert out.topic == "document.processed"
    assert out.envelope["payload"]["status"] == "COMPLETED"
    assert out.envelope["payload"]["chunk_count"] >= 1


def test_malformed_message_routes_to_dlq() -> None:
    router = WorkerEventRouter()
    out = asyncio.run(router.handle_raw("assessment.submitted", b"{not-valid-json"))
    assert out is not None
    assert out.topic == "dlq.events"
