# SOFTWARE REQUIREMENTS SPECIFICATION (SRS)
# TOEIC AI PLATFORM

**Version:** 0.3  
**Status:** Architecture decisions upgraded for Fullstack, Backend, DevOps & MLOps portfolio  
**Document type:** Software Requirements Specification  
**Architecture:** Practical Microservices + Event-Driven Outbox + LLMOps  
**Target deployment:** AWS EC2 + Docker Compose (with observability profile)

---

## 1. Giới thiệu

### 1.1. Mục đích

**TOEIC AI Platform (`toeic-pilot`)** là nền tảng học và luyện thi TOEIC tích hợp Agentic AI, hướng đến việc cá nhân hóa lộ trình ôn luyện thông qua:

- Học và luyện tập TOEIC theo từng kỹ năng và từng Part.
- Thi thử (Mock Test), chấm điểm theo bảng quy đổi TOEIC chuẩn, phân tích lỗi sai chi tiết theo dạng câu hỏi.
- Ôn tập từ vựng/cấu trúc sai bằng Flashcard thông minh (**Spaced Repetition - SM-2**).
- **AI Tutor & Agentic Workflow:** Giải thích đáp án, phân tích điểm yếu từ lịch sử làm bài và đề xuất bài ôn tập cá nhân hóa.
- **Personal Knowledge Base (Hybrid RAG):** Upload tài liệu cá nhân (PDF, DOCX, TXT, PPTX) để tìm kiếm ngữ nghĩa kết hợp từ khóa chính xác.
- **AI Quiz & Listening Drill Generation (Human-in-the-Loop):** Sinh câu hỏi luyện tập (và audio Listening qua TTS) ở trạng thái nháp (`DRAFT`) để kiểm duyệt trước khi đưa vào luyện tập chính thức.
- **LLMOps & DevOps Showcase:** Tích hợp LLM Gateway (theo dõi token/chi phí/độ trễ), bộ nhớ Agent 3 tầng, Offline RAG/Quiz Evaluation pipeline, Transactional Outbox, MinIO S3-compatible storage, Prometheus/Grafana và k6 load testing.

### 1.2. Phạm vi sản phẩm (MVP)

MVP tập trung sâu vào hai kỹ năng cốt lõi của bài thi TOEIC Listening & Reading:

- **Reading:** TOEIC Reading Parts 5, 6, 7.
- **Listening:** TOEIC Listening Parts 1, 2, 3, 4 (hỗ trợ stream audio, tua đoạn, và audio sinh bởi TTS cho bài tập AI).

Speaking và Writing nằm ngoài phạm vi MVP và được thiết kế điểm mở rộng cho phiên bản v1.x.

### 1.3. Đối tượng sử dụng

| Đối tượng | Vai trò |
|---|---|
| `LEARNER` | Học bài, làm đề luyện tập/thi thử, ôn flashcard SM-2, upload tài liệu, chat với AI Tutor |
| `ADMIN` | Quản lý nội dung học tập, ngân hàng câu hỏi, duyệt quiz AI tạo, theo dõi AI traces/chi phí và document jobs |
| `SUPER_ADMIN` | Quản lý phân quyền quản trị, cấu hình LLM Gateway/model routing và cấu hình cấp hệ thống |

---

## 2. Tổng quan kiến trúc hệ thống (v0.3)

### 2.1. Thay đổi kiến trúc quan trọng từ v0.2 → v0.3

1. **Gộp `Auth Service` + `User Service` thành `Identity Service`:** Giảm 1 JVM container (~350–450 MB RAM trên EC2), loại bỏ coupling/distributed saga khi đăng ký tài khoản mới tạo hồ sơ học viên, trong khi vẫn tách module `auth` và `profile` rõ ràng.
2. **Bổ sung MinIO (S3-Compatible Object Storage):** Phục vụ đồng nhất cho cả **TOEIC Listening Audio/Images** (qua Presigned URL / Range streaming) và **User Documents** (RAG), sẵn sàng chuyển lên AWS S3 chỉ bằng đổi cấu hình.
3. **Bổ sung Transactional Outbox + Idempotent Consumer:** Đảm bảo không mất event khi đẩy từ PostgreSQL sang Kafka.
4. **Nâng cấp RAG thành Hybrid Search (`tsvector` + `pgvector`):** Giải quyết bài toán khớp từ khóa ngữ pháp TOEIC chính xác kết hợp tìm kiếm ngữ nghĩa mà không cần thêm Vector DB riêng.
5. **Bổ sung lớp LLMOps & Observability:** LLM Gateway nội bộ, 3-tier Agent Memory, Evidence Workspace chống bịa nguồn, Offline Evaluation (`ai/eval/`), Prometheus + Grafana và k6.

### 2.2. Sơ đồ kiến trúc logic

```text
                               INTERNET
                                  |
                            [ Nginx / TLS ] (Production EC2)
                                  |
                           [ Frontend Web ]
                        Next.js / TypeScript
                                  |
                       [ Spring Cloud Gateway ]
                       (Routing, CORS, Rate Limit, Correlation ID)
                                  |
        +-------------------------+-------------------------+-------------------------+
        |                         |                         |                         |
[ Identity Service ]    [ Learning Service ]    [ Assessment Service ]         [ AI Service ]
    Spring Boot             Spring Boot             Spring Boot                Python FastAPI
   (Auth + User)        (Courses, SM-2 Cards)    (Exam, Mastery, Outbox)     +-------+-------+
        |                         |                         |                |               |
  [identity_db]            [learning_db]           [assessment_db]       [ai-api]      [ai-worker]
                                                            |                |               |
                                                            +--- Outbox ---> +--- Kafka -----+
                                                                                     |
                                                                                 [ai_db]
                                                                       (PostgreSQL + pgvector + FTS)

   Shared Infra: [ PostgreSQL 16 (Multi-DB) ]  [ Redis 7 ]  [ Apache Kafka (KRaft) ]  [ MinIO (S3) ]
   Observability: [ Prometheus ]  [ Grafana ]  [ k6 Performance Tests ]
```

### 2.3. Nguyên tắc thiết kế bắt buộc

1. **Database-per-Service:** Mỗi service sở hữu database, credentials và migration riêng (Flyway cho Spring Boot, Alembic cho FastAPI). Cấm truy cập hoặc join chéo DB.
2. **Sync vs Async rõ ràng:** Dùng REST (qua Gateway hoặc Internal API với timeout/circuit-breaker) cho thao tác cần kết quả ngay; dùng Kafka cho tác vụ nặng hoặc cần độ tin cậy bất đồng bộ.
3. **Outbox & Idempotency:** Service phát event quan trọng ghi vào bảng `outbox_events` trong cùng DB transaction; consumer phải chống xử lý trùng theo `event_id`.
4. **AI Isolation:** Lỗi hoặc độ trễ từ LLM/AI Service tuyệt đối không làm gián đoạn luồng học, làm bài hoặc chấm điểm của Core Backend.
5. **Storage Abstraction:** Business logic chỉ giao tiếp qua `StorageProvider` (`MinioStorageProvider` / `S3StorageProvider` / `LocalStorageProvider`), không hardcode đường dẫn ổ đĩa.
6. **Evidence-Grounded AI:** AI Tutor chỉ trích dẫn nguồn có thật (`source_ref`) từ retrieval và không tự động sửa ngân hàng đề chính thức nếu chưa qua bước duyệt (`DRAFT` → `APPROVED`).

---

## 3. Functional Requirements

### 3.1. Identity Service (Auth + User Profile)

| ID | Requirement | Priority |
|---|---|---|
| IDEN-01 | Đăng ký tài khoản bằng email/mật khẩu (hash BCrypt/Argon2) và tự khởi tạo hồ sơ mặc định trong cùng transaction | Must |
| IDEN-02 | Đăng nhập, cấp JWT Access Token (ký bất đối xứng RSA/EC) và Refresh Token (lưu hash trong DB) | Must |
| IDEN-03 | Refresh token rotation và thu hồi token khi đăng xuất | Must |
| IDEN-04 | Phân quyền `LEARNER`, `ADMIN`, `SUPER_ADMIN`; cung cấp JWKS endpoint (`/.well-known/jwks.json`) cho các service khác | Must |
| IDEN-05 | Xem, cập nhật hồ sơ cá nhân, trình độ hiện tại và mục tiêu điểm TOEIC (ví dụ: 650, 800+) | Must |
| IDEN-06 | Đặt lại / đổi mật khẩu và quản lý trạng thái kích hoạt tài khoản | Should |

### 3.2. Learning Service

| ID | Requirement | Priority |
|---|---|---|
| LEARN-01 | Quản lý lộ trình khóa học, bài học Reading (Part 5–7) và Listening (Part 1–4) | Must |
| LEARN-02 | Theo dõi trạng thái hoàn thành bài học và tổng thời gian học tập | Must |
| LEARN-03 | Quản lý thư viện từ vựng và **Personal Flashcards với thuật toán lặp lại ngắt quãng SM-2** | Must |
| LEARN-04 | Tiêu thụ gợi ý flashcard từ các câu sai (qua Kafka event `assessment.submitted` hoặc AI gợi ý) và lưu theo xác nhận của người học | Should |
| LEARN-05 | Xuất ngữ cảnh tiến độ bài học qua Internal API để AI Agent cá nhân hóa câu trả lời | Must |

### 3.3. Assessment Service

| ID | Requirement | Priority |
|---|---|---|
| ASS-01 | Quản lý ngân hàng câu hỏi TOEIC Parts 1–7, hỗ trợ nhóm câu hỏi theo đoạn văn/hội thoại (Part 3, 4, 6, 7) | Must |
| ASS-02 | Gắn **Error Taxonomy Tags** cho từng câu hỏi (VD: `part5.word_form`, `part5.tense`, `part2.indirect_answer`, `part7.inference`) | Must |
| ASS-03 | Tạo bài luyện tập theo Part/Tag hoặc bài thi thử (Full/Mini Mock Test) có đếm ngược thời gian | Must |
| ASS-04 | Lưu bài làm, chấm điểm theo **bảng quy đổi điểm TOEIC cấu hình được** (tách riêng Listening 5–495 và Reading 5–495) | Must |
| ASS-05 | Hiển thị đáp án đúng, transcript Listening và giải thích chi tiết sau khi nộp bài | Must |
| ASS-06 | **Mastery Engine:** Tính điểm thành thạo (`0.0–1.0`) và độ tin cậy (`confidence_score`) cho từng kỹ năng/Tag dựa trên độ chính xác, độ khó, số lần sai gần đây và độ mới (recency decay) | Must |
| ASS-07 | Quản lý vòng đời quiz do AI sinh: nhận ở trạng thái `DRAFT`, cho phép Admin/Learner xem trước, chỉnh sửa và duyệt (`APPROVED`) | Must |
| ASS-08 | Ghi sự kiện `assessment.submitted` và `quiz.generation.requested` vào `outbox_events` trong cùng transaction nộp bài/yêu cầu | Must |

### 3.4. AI Service (`ai-api` + `ai-worker`)

#### 3.4.1. AI Tutor & Agentic Workflow
- Hỗ trợ streaming phản hồi theo thời gian thực qua **SSE (Server-Sent Events)**, tách riêng sự kiện trạng thái (`thinking` / `tool_call` / `citation` / `token` / `done`).
- **Quy trình điều phối Agent:**
  1. Kiểm tra ngữ cảnh & quyền truy cập (JWT validation).
  2. Phân loại intent & chọn tool tối thiểu cần thiết (Tool Gating).
  3. Tính **Token Budget Preflight** (chừa chỗ output + hội thoại gần nhất trước khi nạp memory/RAG).
  4. Thực thi ReAct / Workflow loop (kèm **Identical-read cache** trong cùng 1 lượt để không gọi trùng tool).
  5. Kiểm tra nguồn trích dẫn (`Evidence Workspace` — từ chối mọi `source_ref` không tồn tại trong retrieval) và chuẩn hóa đầu ra.
  6. Ghi execution trace vào `agent_telemetry_logs`.
- **Bộ Memory 3 tầng:**
  - **STM (Redis):** Cửa sổ hội thoại gần nhất trong phiên.
  - **MTM (`ai_db`):** Tóm tắt trạng thái phiên và các ghi nhớ ngắn/trung hạn (`MemoryItem` có `status: active|completed|superseded`).
  - **LTM (`ai_db`):** Tóm tắt các phiên trước & hồ sơ điểm yếu dài hạn, được cập nhật bất đồng bộ bởi `ai-worker`.
- **Tools của AI Agent:**
  - `search_knowledge_base`: Hybrid RAG trên tài liệu người dùng upload.
  - `get_learning_progress`: Gọi Internal API sang Assessment/Learning để lấy Mastery score & các câu sai gần đây.
  - `explain_question`: Giải thích đáp án, phân tích bẫy TOEIC và từ vựng liên quan.
  - `suggest_next_action`: Đề xuất bài ôn tập ưu tiên dựa trên kỹ năng có `mastery < 0.6` kèm lý do rõ ràng.
  - `request_quiz_generation`: Kích hoạt job sinh bộ câu hỏi ôn tập nhắm đúng điểm yếu của người học.

#### 3.4.2. Hybrid RAG & Document Processing Pipeline
- Định dạng hỗ trợ: `PDF`, `DOCX`, `TXT`, `PPTX` (tối đa 20 MB/file ở MVP).
- Pipeline bất đồng bộ qua Kafka (`document.uploaded` → `ai-worker` → `document.processed`):
  1. Kiểm tra MIME type thật (file signature), lưu lên MinIO (`toeic-documents`).
  2. Trích xuất text sạch, tách chunk có overlap và giữ metadata (`document_id`, `user_id`, `page_number`, `heading`).
  3. Tạo vector embedding và lập chỉ mục **kép**: Vector index (`pgvector` HNSW/IVFFlat) + Full-Text Search index (`tsvector` GIN).
  4. Truy vấn bằng **Hybrid Search (Reciprocal Rank Fusion - RRF)** cô lập theo `user_id` (hoặc tài liệu hệ thống dùng chung), phân bổ đoạn trích đều để tránh lỗi *Lost in the Middle*.
- Trạng thái tài liệu: `PENDING` → `PROCESSING` → `COMPLETED` | `FAILED` | `DELETED`.

#### 3.4.3. Quiz & Audio Drill Generation
- Sinh câu hỏi TOEIC chuẩn JSON schema (Pydantic validation + retry tự động nếu sai schema), hỗ trợ Part 5/6/7 và tùy chọn sinh audio MP3 qua TTS cho Part 1/2/3 lưu trên MinIO.
- Kết quả trả về qua topic `quiz.generation.completed` để Assessment Service lưu ở trạng thái `DRAFT`.

#### 3.4.4. LLMOps & Evaluation
- **LLM Gateway:** Quản lý tập trung model routing theo tác vụ (`intent_router`, `tutor_react`, `quiz_gen`, `memory_compress`), cơ chế retry/cooldown khi gặp rate limit (429), và thống kê `prompt_tokens`, `completion_tokens`, `latency_ms`, `estimated_cost_usd`.
- **Offline Evaluation (`ai/eval/`):** Bộ Golden Dataset kiểm thử độ chính xác RAG (Context Recall / Citation Validity) và tỷ lệ sinh JSON hợp lệ cho TOEIC Quiz.

### 3.5. Analytics & Admin Dashboard

- **Learner Dashboard:** Radar chart điểm Mastery theo từng Part/Tag, lịch sử điểm thi dự kiến (Listening/Reading), danh sách từ vựng đến hạn ôn SM-2, và thẻ gợi ý "Việc nên làm tiếp theo".
- **Admin Dashboard:** Quản lý người dùng, đề thi, duyệt Quiz Draft từ AI, giám sát trạng thái Document/Quiz Jobs, và xem thống kê **AI Traces, Token Usage & Cost**.

---

## 4. Database Design & Storage

### 4.1. PostgreSQL 16 (Multi-Database Isolation)

| Database | Owner Service | Migration Tool | Các bảng cốt lõi dự kiến |
|---|---|---|---|
| `identity_db` | Identity Service | Flyway | `users`, `roles`, `user_profiles`, `refresh_tokens`, `password_resets` |
| `learning_db` | Learning Service | Flyway | `courses`, `lessons`, `lesson_progress`, `flashcard_decks`, `flashcards`, `flashcard_reviews` |
| `assessment_db` | Assessment Service | Flyway | `question_groups`, `questions`, `question_tags`, `exams`, `attempts`, `attempt_answers`, `skill_mastery_states`, `score_conversion_rules`, `outbox_events` |
| `ai_db` | AI Service | Alembic | `documents`, `document_chunks` (`vector` + `tsvector`), `chat_sessions`, `chat_messages`, `memory_items`, `ai_jobs`, `agent_telemetry_logs`, `processed_events` |

### 4.2. Object Storage (MinIO — S3 Compatible)

- Bucket `toeic-media`: Audio Listening MP3, hình ảnh Part 1, audio TTS do AI tạo.
- Bucket `toeic-documents`: Tài liệu upload cá nhân cho RAG (`user-{id}/{doc-id}.{ext}`).

---

## 5. API Gateway & Security

- **Spring Cloud Gateway (`8080`):** Entry point duy nhất cho Frontend, xử lý routing, CORS, Redis Token-Bucket Rate Limiting (đặc biệt bảo vệ các endpoint AI tốn chi phí), gắn `X-Correlation-Id` xuyên suốt log của mọi service.
- **JWT Asymmetric (RS256/ES256):** Identity Service ký JWT bằng Private Key và công bố Public Key qua JWKS; Gateway và các service đích (`Learning`, `Assessment`, `AI`) tự verify chữ ký, `exp`, `iss`, và kiểm tra quyền sở hữu tài nguyên.
- **Internal Service Auth:** Giao tiếp service-to-service nội bộ (ví dụ AI gọi Assessment lấy dữ liệu học tập) sử dụng header xác thực dịch vụ (`X-Internal-Secret` hoặc HMAC) kết hợp ngữ cảnh `user_id` đã xác thực.
- **Fail-Closed Validation:** Upload file kiểm tra magic bytes, giới hạn dung lượng 20 MB, tách biệt truy vấn RAG theo `user_id` để chống rò rỉ tài liệu giữa các người học.

---

## 6. Communication & Event-Driven Contracts

### 6.1. Danh sách Kafka Topics

| Topic | Producer | Consumer | Mục đích |
|---|---|---|---|
| `document.uploaded` | `ai-api` | `ai-worker` | Kích hoạt trích xuất, chunking, embedding và lập chỉ mục |
| `document.processed` | `ai-worker` | `ai-api` / notification | Thông báo tài liệu sẵn sàng hoặc lỗi |
| `quiz.generation.requested` | `assessment-service` (Outbox) | `ai-worker` | Yêu cầu sinh bộ câu hỏi/audio TOEIC theo mục tiêu |
| `quiz.generation.completed` | `ai-worker` | `assessment-service` | Trả danh sách câu hỏi JSON để lưu ở trạng thái `DRAFT` |
| `assessment.submitted` | `assessment-service` (Outbox) | `ai-worker`, `learning-service` | Cập nhật gợi ý flashcard từ câu sai & cập nhật LTM học viên |
| `dlq.events` | Consumers | Admin / Ops | Lưu message lỗi sau khi vượt quá số lần retry |

### 6.2. Event Envelope chuẩn

```json
{
  "event_id": "uuid-v4",
  "event_type": "quiz.generation.requested",
  "aggregate_id": "job-uuid",
  "occurred_at": "2026-12-03T12:00:00Z",
  "correlation_id": "req-uuid",
  "version": 1,
  "payload": {}
}
```

---

## 7. Non-Functional Requirements & DevOps

- **Performance:** API CRUD thông thường đạt `p95 < 500 ms` (kiểm chứng bằng kịch bản **k6**); luồng AI Tutor dùng SSE streaming để Time-to-First-Token (TTFT) nhanh.
- **Reliability:** Mỗi service có `/actuator/health` (Spring Boot) hoặc `/health`, `/ready` (FastAPI). Outbox worker sử dụng `SKIP LOCKED`, consumer hỗ trợ idempotency qua bảng `processed_events`, retry có exponential backoff trước khi đẩy vào DLQ.
- **Observability:** Structured JSON logging có `correlation_id`; metrics chuẩn Prometheus (`/actuator/prometheus`, `/metrics`) và dashboard Grafana theo dõi Latency, Error Rate, Kafka Lag, AI Job Duration và LLM Token Cost.
- **CI/CD (GitHub Actions):** Áp dụng `paths-filter` để chỉ test/build đúng service thay đổi; tích hợp chạy unit test, Docker build, kiểm tra migration và bước deploy lên AWS EC2 qua SSH/Docker Compose kèm health check & rollback.

---

## 8. Architecture Decision Impact Analysis (v0.3)

| # | Quyết định | Tác động chính | Đánh đổi (Trade-off) |
|---|---|---|---|
| 1 | Gộp Auth + User → `Identity Service` | Giảm 1 JVM (~400MB RAM), bỏ saga tạo profile khi đăng ký | Auth và Profile cùng vòng đời deploy |
| 2 | MinIO (S3-compatible) | Hỗ trợ chuẩn Audio streaming/Presigned URL & đồng nhất đường lên AWS S3 | Thêm 1 container nhẹ (~100MB RAM) trong Compose |
| 3 | Hybrid RAG trên `ai_db` (`pgvector` + `tsvector`) | Tìm tốt cả từ khóa ngữ pháp lẫn ngữ nghĩa, không cần dựng thêm Vector DB riêng | Khả năng scale vector ở quy mô triệu chunks kém hơn Qdrant/Milvus chuyên dụng |
| 4 | Transactional Outbox + `SKIP LOCKED` | Không mất event khi Kafka gián đoạn, chứng minh tư duy hệ thống phân tán | Thêm bảng `outbox_events` và relay scheduler |
| 5 | Kafka (KRaft) cho 3 luồng async cốt lõi | Bỏ ZooKeeper, tách tải AI nặng, hỗ trợ retry/DLQ | Tăng độ phức tạp theo dõi trạng thái job bất đồng bộ |
| 6 | Mastery Engine + SM-2 Flashcards | Tạo vòng lặp học tập khép kín (Thi → Bắt lỗi → Flashcard → Gợi ý ôn tập) | Cần gắn tag taxonomy đầy đủ cho ngân hàng câu hỏi |
| 7 | LLM Gateway + Telemetry + Offline Eval | Kiểm soát chi phí token, debug dễ và đo lường chất lượng AI thực chất | Thêm công sức chuẩn bị Golden Dataset và bảng telemetry |
| 8 | AWS EC2 + Docker Compose (+ Observability profile) | Chi phí thấp, dễ kiểm soát toàn bộ hạ tầng từ code đến server | Single node EC2 chưa có auto-scaling như ECS/Kubernetes |

---

## 9. Lộ trình triển khai (8 Phases)

| Phase | Trọng tâm | Kết quả đầu ra |
|---|---|---|
| 1 | Monorepo + `docker-compose.yml` (Postgres multi-db, Redis, Kafka KRaft, MinIO) | Hạ tầng local chạy 1 lệnh |
| 2 | `api-gateway` + `identity-service` (JWT RS256/JWKS + Profile) | Auth & phân quyền xuyên suốt |
| 3 | `learning-service` + `assessment-service` (Exam Part 1–7, Mastery, Outbox) | Luồng học, thi thử & chấm điểm |
| 4 | `ai-service` (`ai-api` + `ai-worker`, Hybrid RAG, LLM Gateway, SSE) | Upload tài liệu & AI Tutor |
| 5 | Tích hợp Kafka end-to-end (`quiz.generation.*`, `assessment.submitted`, SM-2) | Sinh đề Draft & Flashcard tự động |
| 6 | `frontend/web` (Next.js App Router, Exam Player, AI Chat SSE, Radar Chart) | Giao diện người học & Admin đầy đủ |
| 7 | CI/CD GitHub Actions (`paths-filter`) + Deploy AWS EC2 (Nginx TLS) | Hệ thống chạy live trên Cloud |
| 8 | Prometheus + Grafana + k6 Load Test + `ai/eval/` Golden Dataset | Báo cáo benchmark & LLMOps hoàn chỉnh |

