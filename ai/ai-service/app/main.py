from contextlib import asynccontextmanager
import asyncio
import logging

import asyncpg
from botocore.exceptions import ClientError
from fastapi import FastAPI, Response, status
from prometheus_fastapi_instrumentator import Instrumentator
import redis.asyncio as aioredis

from app.api.routes.ai_routes import router as ai_router
from app.core.config import settings
from app.core.storage import S3CompatibleStorageProvider

logger = logging.getLogger("toeic-ai-api")


def _ensure_buckets_sync() -> None:
    provider = S3CompatibleStorageProvider()
    for bucket in (settings.minio_bucket_documents, settings.minio_bucket_media):
        try:
            provider.client.head_bucket(Bucket=bucket)
        except ClientError:
            provider.client.create_bucket(Bucket=bucket)


@asynccontextmanager
async def lifespan(app: FastAPI):
    if settings.storage_provider != "local":
        for attempt in range(5):
            try:
                await asyncio.to_thread(_ensure_buckets_sync)
                break
            except Exception as exc:
                logger.warning("Waiting for MinIO/S3 (%s), attempt %d/5", exc, attempt + 1)
                await asyncio.sleep(2.0)
    yield


app = FastAPI(
    title="TOEIC AI Service",
    version="0.3.0",
    lifespan=lifespan,
)

app.include_router(ai_router)

Instrumentator().instrument(app).expose(app, endpoint="/metrics", include_in_schema=False)


@app.get("/health", tags=["ops"])
async def health() -> dict[str, str]:
    return {"status": "ok", "service": settings.app_name, "env": settings.app_env}


@app.get("/ready", tags=["ops"])
async def ready(response: Response) -> dict[str, object]:
    checks: dict[str, str] = {}

    # 1. PostgreSQL check
    try:
        dsn = settings.ai_database_url.replace("postgresql+asyncpg://", "postgresql://")
        conn = await asyncio.wait_for(asyncpg.connect(dsn), timeout=2.0)
        try:
            await conn.fetchval("SELECT 1")
            checks["postgres"] = "ok"
        finally:
            await conn.close()
    except Exception as exc:
        checks["postgres"] = f"error: {type(exc).__name__}"

    # 2. Redis check
    try:
        r = aioredis.from_url(settings.redis_url, socket_connect_timeout=2.0)
        try:
            pong = await r.ping()
            checks["redis"] = "ok" if pong else "error"
        finally:
            await r.aclose()
    except Exception as exc:
        checks["redis"] = f"error: {type(exc).__name__}"

    # 3. Storage check (MinIO/S3)
    if settings.storage_provider == "local":
        checks["storage"] = "ok (local)"
    else:
        try:
            provider = S3CompatibleStorageProvider()
            await asyncio.to_thread(provider.client.head_bucket, Bucket=settings.minio_bucket_documents)
            checks["storage"] = "ok"
        except Exception as exc:
            checks["storage"] = f"error: {type(exc).__name__}"

    all_ok = all(v.startswith("ok") for v in checks.values())
    if not all_ok:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    return {
        "status": "ready" if all_ok else "degraded",
        "service": settings.app_name,
        "checks": checks,
    }
