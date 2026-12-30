from __future__ import annotations

import json
from pydantic import BaseModel, Field, ValidationError

from app.llm.gateway import llm_gateway


class GeneratedQuizQuestion(BaseModel):
    toeic_part: int = Field(ge=1, le=7)
    question_text: str = Field(min_length=5)
    options: dict[str, str]
    correct_option: str = Field(pattern="^[A-D]$")
    explanation: str = Field(min_length=5)
    tags: list[str] = Field(default_factory=list)


class GeneratedQuizPayload(BaseModel):
    approval_status: str = "DRAFT"
    questions: list[GeneratedQuizQuestion] = Field(min_length=1)


async def generate_toeic_quiz(
    *,
    toeic_part: int,
    target_skill_tags: list[str],
    question_count: int = 3,
    max_attempts: int = 2,
) -> GeneratedQuizPayload:
    prompt = (
        f"Generate {question_count} TOEIC Part {toeic_part} practice questions targeting skills: "
        f"{', '.join(target_skill_tags)}. "
        "Return strict JSON matching: "
        '{"approval_status":"DRAFT","questions":[{"toeic_part":5,"question_text":"...","options":{"A":"...","B":"...","C":"...","D":"..."},"correct_option":"A","explanation":"...","tags":["..."]}]}'
    )

    messages = [
        {"role": "system", "content": "You are a TOEIC exam author. Output valid JSON only."},
        {"role": "user", "content": prompt},
    ]

    last_error: Exception | None = None
    for _ in range(max_attempts):
        resp = await llm_gateway.complete("quiz_gen", messages, json_mode=True)
        try:
            raw = json.loads(resp.content)
            return GeneratedQuizPayload.model_validate(raw)
        except (json.JSONDecodeError, ValidationError) as exc:
            last_error = exc
            messages.append({"role": "assistant", "content": resp.content})
            messages.append({"role": "user", "content": f"Fix JSON schema error: {exc}"})

    # Deterministic safe DRAFT fallback if offline / no API key configured
    if last_error is not None and not llm_gateway.resolve_credentials()[0]:
        return GeneratedQuizPayload(
            approval_status="DRAFT",
            questions=[
                GeneratedQuizQuestion(
                    toeic_part=toeic_part,
                    question_text="The marketing director will _____ the quarterly proposal before Friday.",
                    options={"A": "review", "B": "reviewing", "C": "reviewed", "D": "reviewer"},
                    correct_option="A",
                    explanation="After modal verb 'will', use the base verb form 'review'.",
                    tags=target_skill_tags,
                )
            ],
        )
    raise ValueError(f"Failed to generate schema-valid TOEIC quiz: {last_error}")

