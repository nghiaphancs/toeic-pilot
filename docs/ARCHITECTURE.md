# TOEIC AI Platform — Architecture Overview

## 1. Service & Port Matrix

| Component | Tech Stack | Host Port | Internal Address | Owned Database / Store |
|---|---|---|---|---|
| `web` | Next.js / React / TypeScript | `3000` | `http://web:3000` | Stateless BFF / UI |
| `api-gateway` | Spring Cloud Gateway (Java 21) | `8080` | `http://api-gateway:8080` | Redis (Rate limiting) |
| `identity-service` | Spring Boot 3.3 (Java 21) | `8081` | `http://identity-service:8081` | `identity_db` (PostgreSQL) |
| `learning-service` | Spring Boot 3.3 (Java 21) | `8082` | `http://learning-service:8082` | `learning_db` (PostgreSQL) |
| `assessment-service` | Spring Boot 3.3 (Java 21) | `8083` | `http://assessment-service:8083` | `assessment_db` (PostgreSQL) |
| `ai-api` | Python 3.12 / FastAPI | `8084` | `http://ai-api:8084` | `ai_db` (`pgvector` + `tsvector`), Redis (STM), MinIO |
| `ai-worker` | Python 3.12 / FastAPI codebase | — | Background Kafka Consumer | `ai_db`, MinIO |
| `postgres` | PostgreSQL 16 + `pgvector` | `5432` | `postgres:5432` | Multi-DB instance (`identity_db`, `learning_db`, `assessment_db`, `ai_db`) |
| `redis` | Redis 7 Alpine | `6379` | `redis:6379` | Rate limits, STM cache |
| `kafka` | Apache Kafka 3.9 (KRaft) | `9092` / `9094` | `kafka:9092` | Event streaming broker |
| `minio` | MinIO (S3 Compatible) | `9000` / `9001` | `http://minio:9000` | Buckets: `toeic-media`, `toeic-documents` |
| `prometheus` *(profile)* | Prometheus | `9090` | `http://prometheus:9090` | Time-series metrics |
| `grafana` *(profile)* | Grafana | `3001` | `http://grafana:3000` | Dashboards |

## 2. Communication Rules

1. **Browser → `api-gateway` (`8080`):** All REST and SSE traffic enters through `api-gateway`.
2. **Gateway → Downstream Services:** Gateway validates JWT signature/expiry via `identity-service` JWKS, attaches `X-Correlation-Id`, and forwards `Authorization`. Downstream services re-verify JWT independently (defense in depth).
3. **Sync Service-to-Service:** `ai-api` / `ai-worker` may call `assessment-service` and `learning-service` internal endpoints with a service credential + verified `user_id` to retrieve learner mastery/mistakes.
4. **Async Kafka Events:**
   - `document.uploaded` / `document.processed`
   - `quiz.generation.requested` / `quiz.generation.completed`
   - `assessment.submitted`
   - `dlq.events`
5. **Transactional Outbox:** `assessment-service` writes events to `outbox_events` inside the same database transaction as business mutations; a background relay publishes to Kafka.

