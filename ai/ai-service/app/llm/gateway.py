from __future__ import annotations

import asyncio
from collections.abc import AsyncIterator
from dataclasses import dataclass
import json
import time
from typing import Any, Literal

import httpx

from app.core.config import settings

TaskName = Literal["intent_router", "tutor_react", "quiz_gen", "memory_compress"]


@dataclass(frozen=True)
class ModelBinding:
    provider: str
    model: str
    max_output_tokens: int
    temperature: float


@dataclass(frozen=True)
class LLMResponse:
    content: str
    model: str
    provider: str
    prompt_tokens: int
    completion_tokens: int
    latency_ms: int
    estimated_cost_usd: float


class LLMGateway:
    """Centralized LLM routing, retry/cooldown on 429, token-budget accounting, and telemetry."""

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
            return settings.gemini_api_key, "https://generativelanguage.googleapis.com/v1beta/openai"
        return settings.openai_api_key, "https://api.openai.com/v1"

    def estimate_cost_usd(self, provider: str, prompt_tokens: int, completion_tokens: int) -> float:
        if provider == "groq":
            return 0.0  # Free tier / minimal cost tracking
        return round((prompt_tokens * 0.00015 + completion_tokens * 0.0006) / 1000.0, 6)

    async def complete(
        self,
        task: TaskName,
        messages: list[dict[str, str]],
        *,
        json_mode: bool = False,
        max_retries: int = 2,
    ) -> LLMResponse:
        binding = self.resolve_binding(task)
        api_key, base_url = self.resolve_credentials()
        started = time.perf_counter()

        if not api_key:
            latency_ms = int((time.perf_counter() - started) * 1000)
            return LLMResponse(
                content="[Offline fallback: no LLM API key configured]",
                model=binding.model,
                provider=binding.provider,
                prompt_tokens=0,
                completion_tokens=0,
                latency_ms=latency_ms,
                estimated_cost_usd=0.0,
            )

        payload: dict[str, Any] = {
            "model": binding.model,
            "messages": messages,
            "max_tokens": binding.max_output_tokens,
            "temperature": binding.temperature,
        }
        if json_mode:
            payload["response_format"] = {"type": "json_object"}

        headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
        url = f"{base_url.rstrip('/')}/chat/completions"

        last_error: Exception | None = None
        async with httpx.AsyncClient(timeout=45.0) as client:
            for attempt in range(max_retries + 1):
                try:
                    resp = await client.post(url, headers=headers, json=payload)
                    if resp.status_code == 429 and attempt < max_retries:
                        await asyncio.sleep(1.0 * (attempt + 1))
                        continue
                    resp.raise_for_status()
                    data = resp.json()
                    content = data["choices"][0]["message"].get("content") or ""
                    usage = data.get("usage") or {}
                    p_tok = int(usage.get("prompt_tokens", 0))
                    c_tok = int(usage.get("completion_tokens", 0))
                    latency_ms = int((time.perf_counter() - started) * 1000)
                    return LLMResponse(
                        content=content,
                        model=binding.model,
                        provider=binding.provider,
                        prompt_tokens=p_tok,
                        completion_tokens=c_tok,
                        latency_ms=latency_ms,
                        estimated_cost_usd=self.estimate_cost_usd(binding.provider, p_tok, c_tok),
                    )
                except Exception as exc:
                    last_error = exc
                    if attempt < max_retries:
                        await asyncio.sleep(0.5 * (attempt + 1))
        raise RuntimeError(f"LLM completion failed after retries: {last_error}")

    async def stream(
        self,
        task: TaskName,
        messages: list[dict[str, str]],
    ) -> AsyncIterator[str]:
        binding = self.resolve_binding(task)
        api_key, base_url = self.resolve_credentials()

        if not api_key:
            yield "Here is a TOEIC study explanation (offline fallback: configure GROQ_API_KEY for live responses)."
            return

        payload: dict[str, Any] = {
            "model": binding.model,
            "messages": messages,
            "max_tokens": binding.max_output_tokens,
            "temperature": binding.temperature,
            "stream": True,
        }
        headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
        url = f"{base_url.rstrip('/')}/chat/completions"

        async with httpx.AsyncClient(timeout=60.0) as client:
            async with client.stream("POST", url, headers=headers, json=payload) as resp:
                resp.raise_for_status()
                async for line in resp.aiter_lines():
                    if not line or not line.startswith("data:"):
                        continue
                    data_str = line[5:].strip()
                    if data_str == "[DONE]":
                        break
                    try:
                        chunk = json.loads(data_str)
                        delta = chunk["choices"][0].get("delta") or {}
                        token = delta.get("content")
                        if token:
                            yield token
                    except Exception:
                        continue


llm_gateway = LLMGateway()
