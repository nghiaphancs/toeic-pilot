# Event Contracts

All Kafka events published on `toeic-pilot` follow the envelope defined in `event-envelope.schema.json`.

## Topics

- `document.uploaded` — emitted by `ai-api` after storing an uploaded study file in MinIO.
- `document.processed` — emitted by `ai-worker` after chunking and indexing into `pgvector` + `tsvector`.
- `quiz.generation.requested` — emitted by `assessment-service` outbox when a learner/admin requests AI quiz generation.
- `quiz.generation.completed` — emitted by `ai-worker` with generated questions (or failure info) for `assessment-service` to persist as `DRAFT`.
- `assessment.submitted` — emitted by `assessment-service` outbox after grading an attempt; consumed by `ai-worker` (LTM/weakness update) and `learning-service` (SM-2 flashcard suggestions).
- `dlq.events` — dead-letter topic for permanently failed consumer messages.

