from __future__ import annotations

import argparse
import asyncio
import json
from pathlib import Path
import sys

# Ensure ai/ai-service is on sys.path when executed directly
SERVICE_ROOT = Path(__file__).resolve().parents[1]
if str(SERVICE_ROOT) not in sys.path:
    sys.path.insert(0, str(SERVICE_ROOT))

from app.agents.workflows.quiz_generator import generate_toeic_quiz  # noqa: E402
from app.core.config import settings  # noqa: E402
from app.rag.retrieval.hybrid_search import (  # noqa: E402
    RetrievedChunk,
    reciprocal_rank_fusion,
    validate_citations,
)


def evaluate_rag(cases: list[dict]) -> float:
    hits = 0
    for case in cases:
        terms = {t.lower() for t in case["query"].split() if len(t) > 2}
        chunks = [
            RetrievedChunk(
                source_ref=c["source_ref"],
                document_id=c["source_ref"].split(":")[1],
                user_id="eval-user",
                content=c["content"],
                score=float(sum(1 for t in terms if t in c["content"].lower())),
                page_number=1,
            )
            for c in case["corpus"]
        ]
        ranked = sorted(chunks, key=lambda c: c.score, reverse=True)
        fused = reciprocal_rank_fusion(ranked, ranked, top_k=2)
        if any(c.source_ref == case["expected_source_ref"] for c in fused):
            hits += 1
    return hits / max(1, len(cases))


def evaluate_citations(cases: list[dict]) -> float:
    passed = 0
    for case in cases:
        retrieved = [
            RetrievedChunk(ref, "doc", "eval-user", "sample", 1.0, 1)
            for ref in case["valid_refs"]
        ]
        cleaned, accepted = validate_citations(case["answer"], retrieved)
        if accepted == case["expected_accepted"] and case["must_strip"] not in cleaned:
            passed += 1
    return passed / max(1, len(cases))


async def evaluate_quiz_generation(cases: list[dict], live: bool) -> float:
    orig_groq = settings.groq_api_key
    orig_openai = settings.openai_api_key
    if not live:
        settings.groq_api_key = ""
        settings.openai_api_key = ""

    passed = 0
    try:
        for case in cases:
            payload = await generate_toeic_quiz(
                toeic_part=case["toeic_part"],
                target_skill_tags=case["target_skill_tags"],
                question_count=case["question_count"],
            )
            if payload.approval_status == "DRAFT" and len(payload.questions) >= 1:
                passed += 1
    finally:
        settings.groq_api_key = orig_groq
        settings.openai_api_key = orig_openai
    return passed / max(1, len(cases))


def main() -> int:
    parser = argparse.ArgumentParser(description="TOEIC Pilot LLMOps Offline Evaluation Runner")
    parser.add_argument("--live", action="store_true", help="Call live LLM API instead of deterministic offline mode")
    args = parser.parse_args()

    dataset_path = Path(__file__).resolve().parent / "golden_dataset.json"
    dataset = json.loads(dataset_path.read_text(encoding="utf-8"))

    rag_recall = evaluate_rag(dataset["rag_cases"])
    citation_validity = evaluate_citations(dataset["citation_cases"])
    quiz_schema_rate = asyncio.run(evaluate_quiz_generation(dataset["quiz_cases"], live=args.live))

    report = {
        "mode": "live" if args.live else "offline",
        "rag_context_recall_at_2": round(rag_recall, 4),
        "citation_validity_rate": round(citation_validity, 4),
        "quiz_json_schema_pass_rate": round(quiz_schema_rate, 4),
    }
    print(json.dumps(report, indent=2))

    if rag_recall < 0.90 or citation_validity < 1.0 or quiz_schema_rate < 1.0:
        print("EVAL FAILED: one or more LLMOps quality thresholds were not met.", file=sys.stderr)
        return 1
    print("EVAL PASSED: all LLMOps quality gates satisfied.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

