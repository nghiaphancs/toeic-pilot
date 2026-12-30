from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_env: str = "development"
    app_name: str = "toeic-ai-service"
    ai_database_url: str = "postgresql+asyncpg://ai_user:ai_dev_change_me@postgres:5432/ai_db"
    redis_url: str = "redis://:redis_dev_change_me@redis:6379/0"
    kafka_bootstrap_servers: str = "kafka:9092"

    # Auth & internal calls
    jwt_issuer: str = "http://identity-service:8081"
    jwt_jwks_uri: str = "http://identity-service:8081/.well-known/jwks.json"
    internal_service_secret: str = "internal-dev-secret-change-me-32bytes"

    # Storage abstraction
    storage_provider: str = "minio"
    local_storage_path: str = "/storage/documents"
    minio_endpoint: str = "http://minio:9000"
    minio_access_key: str = "minioadmin"
    minio_secret_key: str = "minioadmin_dev_change_me"
    minio_bucket_documents: str = "toeic-documents"
    minio_bucket_media: str = "toeic-media"

    # LLM Gateway
    llm_provider: str = "groq"
    openai_api_key: str = ""
    gemini_api_key: str = ""
    groq_api_key: str = ""
    groq_base_url: str = "https://api.groq.com/openai/v1"
    llm_chat_model: str = "openai/gpt-oss-20b"
    llm_quiz_model: str = "openai/gpt-oss-120b"
    embedding_model: str = "text-embedding-3-small"
    embedding_dimensions: int = 1536


settings = Settings()

