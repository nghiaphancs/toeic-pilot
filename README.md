# TOEIC AI Platform (`toeic-pilot`)

Nền tảng học và luyện thi TOEIC tích hợp **Agentic AI**, **Hybrid RAG**, **Mastery Tracking**, **Spaced Repetition (SM-2)** và **LLMOps** theo kiến trúc **Practical Microservices**.

> Tài liệu đặc tả đầy đủ: [docs/SRS.md](docs/SRS.md) · Tổng quan kiến trúc: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

## Kiến trúc Monorepo

```text
toeic-pilot/
├── frontend/web/              # Next.js + TypeScript UI
├── backend/
│   ├── api-gateway/           # Spring Cloud Gateway (Port 8080)
│   ├── identity-service/      # Spring Boot Auth & User Profile (Port 8081)
│   ├── learning-service/      # Spring Boot Courses & SM-2 Flashcards (Port 8082)
│   └── assessment-service/    # Spring Boot Exams, Mastery & Outbox (Port 8083)
├── ai/ai-service/             # Python FastAPI (ai-api Port 8084 + ai-worker Kafka)
├── contracts/                 # Event JSON Schemas & OpenAPI contracts
├── infrastructure/            # Postgres init, Kafka topics, Nginx, Prometheus/Grafana
├── performance-tests/         # k6 load & smoke scripts
├── docs/                      # SRS v0.3 & Architecture Docs
├── docker-compose.yml         # Full local & EC2 stack
└── .env.example               # Environment variables template
```

## Khởi chạy nhanh (Local Development)

1. Tạo file biến môi trường từ mẫu:
   ```bash
   cp .env.example .env
   ```

2. Kiểm tra cấu hình Docker Compose:
   ```bash
   docker compose config
   ```

3. Chỉ bật hạ tầng nền tảng (để code trực tiếp service từ IDE):
   ```bash
   docker compose up -d postgres redis kafka kafka-init minio
   ```

4. Hoặc bật toàn bộ các service (bao gồm `web`, `api-gateway`, `identity`, `learning`, `assessment`, `ai-api`, `ai-worker`):
   ```bash
   docker compose --profile app up -d --build
   ```

5. Bật thêm công cụ quản trị & giám sát (`kafka-ui`, `prometheus`, `grafana`):
   ```bash
   docker compose --profile tools --profile observability up -d
   ```

## Cổng dịch vụ mặc định

- **Frontend Web:** http://localhost:3000
- **API Gateway:** http://localhost:8080
- **AI Service Swagger:** http://localhost:8084/docs
- **MinIO Console:** http://localhost:9001
- **Kafka UI (`tools` profile):** http://localhost:8090
- **Prometheus / Grafana (`observability` profile):** http://localhost:9090 / http://localhost:3001

