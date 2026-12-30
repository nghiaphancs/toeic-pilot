"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface ExamQuestion {
  id: string;
  part: number;
  passage?: string;
  text: string;
  options: Record<string, string>;
  correct: string;
  explanation: string;
  tag: string;
}

const SAMPLE_EXAM: ExamQuestion[] = [
  {
    id: "q-101",
    part: 5,
    text: "Ms. Tanaka requested that the financial audit report be submitted _______ Friday afternoon.",
    options: { A: "by", B: "until", C: "while", D: "during" },
    correct: "A",
    explanation: "Dùng giới từ 'by' để diễn tả hạn chót (deadline) trước hoặc đúng thời điểm nào đó.",
    tag: "part5.preposition",
  },
  {
    id: "q-102",
    part: 5,
    text: "Because the supplier revised its pricing schedule, our procurement budget must be adjusted _______.",
    options: { A: "accord", B: "according", C: "accordingly", D: "accordance" },
    correct: "C",
    explanation: "Cần trạng từ bổ nghĩa cho động từ 'be adjusted' → 'accordingly' (tương ứng).",
    tag: "part5.word_form",
  },
  {
    id: "q-147",
    part: 7,
    passage:
      "MEMO — To: All Regional Branch Managers\nFrom: Operations Directorate\nSubject: Q4 Inventory System Upgrade\n\nStarting November 12, all regional warehouses will transition to the cloud-based TrackFlow 4.0 inventory platform. Staff members must complete the 45-minute onboarding module before November 10. During the cutover weekend, manual dispatch logs will remain active so customer shipments are not delayed.",
    text: "What is indicated about customer shipments during the system cutover?",
    options: {
      A: "They will be suspended for 45 minutes.",
      B: "They will continue using manual dispatch logs.",
      C: "They must be approved by branch managers.",
      D: "They will be moved to November 10.",
    },
    correct: "B",
    explanation: "Câu cuối đoạn memo nêu rõ: 'manual dispatch logs will remain active so customer shipments are not delayed'.",
    tag: "part7.detail",
  },
];

export default function ExamPlayerPage() {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [eliminated, setEliminated] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(10 * 60);

  useEffect(() => {
    if (submitted) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [submitted]);

  const current = SAMPLE_EXAM[idx];
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const correctCount = SAMPLE_EXAM.filter((q) => answers[q.id] === q.correct).length;

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--bg-canvas)" }}>
      <header
        style={{
          height: 64,
          background: "var(--bg-surface)",
          borderBottom: "1px solid var(--border-default)",
          padding: "0 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Link href="/dashboard" className="btn btn-secondary" style={{ padding: "6px 12px" }}>
            ← Thoát
          </Link>
          <strong>Mini Mock Test · Reading Part 5 &amp; 7</strong>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span
            className="tabular-nums pill"
            style={{
              background: secondsLeft < 300 ? "var(--status-wrong-soft)" : "var(--bg-subtle)",
              color: secondsLeft < 300 ? "var(--status-wrong)" : "var(--text-primary)",
              fontSize: 15,
              padding: "5px 12px",
            }}
          >
            {mins}:{secs}
          </span>
          {!submitted ? (
            <button type="button" className="btn btn-primary" onClick={() => setSubmitted(true)}>
              Nộp bài ({Object.keys(answers).length}/{SAMPLE_EXAM.length})
            </button>
          ) : (
            <span className="pill pill-ok">
              Kết quả: {correctCount}/{SAMPLE_EXAM.length} đúng
            </span>
          )}
        </div>
      </header>

      <div
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: current.passage ? "1fr 1fr 220px" : "1fr 220px",
          gap: 16,
          padding: 20,
          alignItems: "start",
        }}
      >
        {current.passage && (
          <div className="panel" style={{ padding: 24, maxHeight: "calc(100vh - 110px)", overflowY: "auto" }}>
            <span className="pill pill-brand" style={{ marginBottom: 12 }}>
              Part {current.part} · Passage (Split-Pane)
            </span>
            <p className="reading-passage" style={{ whiteSpace: "pre-line", margin: 0 }}>
              {current.passage}
            </p>
          </div>
        )}

        <div className="panel" style={{ padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <span className="pill pill-brand">
              Câu {idx + 1} / {SAMPLE_EXAM.length} · Part {current.part}
            </span>
            <button
              type="button"
              className="btn btn-secondary"
              style={{
                padding: "5px 10px",
                background: flags[current.id] ? "var(--status-warning-soft)" : undefined,
                color: flags[current.id] ? "var(--status-warning)" : undefined,
              }}
              onClick={() => setFlags((f) => ({ ...f, [current.id]: !f[current.id] }))}
            >
              {flags[current.id] ? "★ Đã gắn cờ" : "☆ Gắn cờ"}
            </button>
          </div>

          <p className="reading-passage" style={{ margin: "0 0 18px" }}>
            {current.text}
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {Object.entries(current.options).map(([key, label]) => {
              const elimKey = `${current.id}:${key}`;
              const isPicked = answers[current.id] === key;
              const isCrossed = !!eliminated[elimKey];
              let bg = "var(--bg-surface)";
              let border = "var(--border-default)";
              if (submitted) {
                if (key === current.correct) {
                  bg = "var(--status-correct-soft)";
                  border = "var(--status-correct)";
                } else if (isPicked) {
                  bg = "var(--status-wrong-soft)";
                  border = "var(--status-wrong)";
                }
              } else if (isPicked) {
                bg = "var(--brand-primary-soft)";
                border = "var(--brand-primary)";
              }

              return (
                <div
                  key={key}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 14px",
                    borderRadius: 6,
                    border: `1px solid ${border}`,
                    background: bg,
                    opacity: isCrossed ? 0.45 : 1,
                  }}
                >
                  <button
                    type="button"
                    disabled={submitted}
                    onClick={() => setAnswers((a) => ({ ...a, [current.id]: key }))}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      border: "none",
                      background: "transparent",
                      cursor: submitted ? "default" : "pointer",
                      flex: 1,
                      textAlign: "left",
                      textDecoration: isCrossed ? "line-through" : "none",
                      fontSize: 15,
                      color: "var(--text-primary)",
                    }}
                  >
                    <strong>({key})</strong> {label}
                  </button>
                  {!submitted && (
                    <button
                      type="button"
                      onClick={() => setEliminated((e) => ({ ...e, [elimKey]: !e[elimKey] }))}
                      style={{ border: "none", background: "transparent", color: "var(--text-muted)", fontSize: 12, cursor: "pointer" }}
                    >
                      {isCrossed ? "Bỏ gạch" : "Loại"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {submitted && (
            <div style={{ marginTop: 18, padding: 14, borderRadius: 8, background: "var(--ai-accent-soft)", border: "1px solid #99f6e4" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ai-accent)", marginBottom: 4 }}>
                Giải thích · Tag: {current.tag}
              </div>
              <p className="reading-passage" style={{ margin: 0, fontSize: 14 }}>
                {current.explanation}
              </p>
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20 }}>
            <button type="button" className="btn btn-secondary" disabled={idx === 0} onClick={() => setIdx((i) => i - 1)}>
              ← Câu trước
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={idx === SAMPLE_EXAM.length - 1}
              onClick={() => setIdx((i) => i + 1)}
            >
              Câu tiếp →
            </button>
          </div>
        </div>

        <aside className="panel" style={{ padding: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Question Navigator</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 36px)", gap: 8 }}>
            {SAMPLE_EXAM.map((q, i) => {
              const answered = !!answers[q.id];
              const flagged = !!flags[q.id];
              let bg = answered ? "var(--brand-primary-soft)" : "var(--bg-surface)";
              let border = i === idx ? "var(--brand-primary)" : "var(--border-default)";
              if (submitted) {
                bg = answers[q.id] === q.correct ? "var(--status-correct-soft)" : "var(--status-wrong-soft)";
              }
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setIdx(i)}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 6,
                    border: `2px solid ${border}`,
                    background: bg,
                    fontWeight: 600,
                    cursor: "pointer",
                    position: "relative",
                  }}
                >
                  {i + 1}
                  {flagged && (
                    <span
                      style={{
                        position: "absolute",
                        top: 2,
                        right: 2,
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        background: "var(--status-warning)",
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}

