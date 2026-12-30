from dataclasses import dataclass
from typing import Literal

from app.core.config import settings

TaskName = Literal["intent_router", "tutor_react", "quiz_gen", "memory_compress"]


@dataclass(frozen=True)
class ModelBinding:
    provider: str
    model: str
    max_output_tokens: int
    temperature: float


class LLMGateway:
    """Centralized LLM routing, token-budget accounting, and telemetry hook."""

    def resolve_binding(self, task: TaskName) -> ModelBinding:
        if task == "quiz_gen":
            return ModelBinding(
                provider=settings.llm_provider,
                model=settings.llm_quiz_model,
                max_output_tokens=2048,
                temperature=0.3,
            )
        if task in ("intent_router", "memory_compress"):
            return ModelBinding(
                provider=settings.llm_provider,
                model=settings.llm_chat_model,
                max_output_tokens=512,
                temperature=0.0,
            )
        return ModelBinding(
            provider=settings.llm_provider,
            model=settings.llm_chat_model,
            max_output_tokens=1536,
            temperature=0.2,
        )

    def resolve_credentials(self) -> tuple[str, str]:
        """Return (api_key, base_url) for the configured LLM provider."""
        if settings.llm_provider == "groq":
            return settings.groq_api_key, settings.groq_base_url
        if settings.llm_provider == "gemini":
            return settings.gemini_api_key, ""
        return settings.openai_api_key, "https://api.openai.com/v1"


llm_gateway = LLMGateway()

