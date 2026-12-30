"use client";

import Link from "next/link";
import { useState } from "react";

const DEMO_OPTIONS = [
  { key: "A", text: "efficient" },
  { key: "B", text: "efficiency" },
  { key: "C", text: "efficiently" },
  { key: "D", text: "efficiencies" },
];

export default function LandingPage() {
  const [selected, setSelected] = useState<string | null>(null);
  const [eliminated, setEliminated] = useState<Record<string, boolean>>({});

  const toggleEliminate = (key: string) => {
    setEliminated((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-canvas)" }}>
      <header
        style={{
          height: 64,
          background: "var(--bg-surface)",
          borderBottom: "1px solid var(--border-default)",
          padding: "0 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, fontSize: 17 }}>
          <span
            style={{
              width: 28,
              height: 28,
              borderRadius: 6,
              background: "var(--brand-primary)",
              color: "#fff",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 13,
            }}
          >
            TP
          </span>
          TOEIC Pilot
        </div>
        <nav style={{ display: "flex", gap: 20, alignItems: "center", fontSize: 14, color: "var(--text-secondary)" }}>
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/exam">Exam Player</Link>
          <Link href="/tutor">AI Tutor</Link>
          <Link href="/documents">RAG Docs</Link>
          <Link href="/dashboard" className="btn btn-primary">
            Vào học ngay
          </Link>
        </nav>
      </header>

      <section
        style={{
          maxWidth: 1180,
          margin: "0 auto",
          padding: "56px 24px 40px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
          gap: 32,
          alignItems: "start",
        }}
      >
        <div>
          <span className="pill pill-ai" style={{ marginBottom: 14 }}>
            Precision Study Studio · TOEIC v0.3
          </span>
          <h1 style={{ fontSize: 36, lineHeight: 1.2, margin: "0 0 14px", fontWeight: 700 }}>
            Luyện thi TOEIC chuẩn mực với Agentic AI &amp; Hybrid RAG
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 16, lineHeight: 1.65, margin: "0 0 24px" }}>
            Kết hợp thi thử Listening &amp; Reading Part 1–7, chấm điểm theo Mastery Engine, ôn lỗi sai bằng Flashcard
            SM-2 và gia sư AI trích dẫn trực tiếp từ tài liệu cá nhân của bạn.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link href="/exam" className="btn btn-primary">
              Làm bài test thử ngay
            </Link>
            <Link href="/dashboard" className="btn btn-secondary">
              Mở Learner Dashboard
            </Link>
          </div>
        </div>

        <div className="panel" style={{ padding: 22 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <span className="pill pill-brand">Interactive Demo · Part 5</span>
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Tag: part5.word_form</span>
          </div>
          <p className="reading-passage" style={{ margin: "0 0 16px", fontSize: 16 }}>
            The logistics team redesigned the warehouse layout so that orders can be fulfilled more{" "}
            <strong>_______</strong> during peak seasons.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {DEMO_OPTIONS.map((opt) => {
              const isPicked = selected === opt.key;
              const isCorrect = opt.key === "C";
              const isCrossed = !!eliminated[opt.key];
              let bg = "var(--bg-surface)";
              let border = "var(--border-default)";
              if (selected) {
                if (isCorrect) {
                  bg = "var(--status-correct-soft)";
                  border = "var(--status-correct)";
                } else if (isPicked) {
                  bg = "var(--status-wrong-soft)";
                  border = "var(--status-wrong)";
                }
              }
              return (
                <div
                  key={opt.key}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "9px 12px",
                    borderRadius: 6,
                    border: `1px solid ${border}`,
                    background: bg,
                    opacity: isCrossed ? 0.45 : 1,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setSelected(opt.key)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      flex: 1,
                      textAlign: "left",
                      textDecoration: isCrossed ? "line-through" : "none",
                      color: "var(--text-primary)",
                      fontWeight: isPicked ? 600 : 400,
                    }}
                  >
                    <span
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: "50%",
                        border: "1px solid var(--border-strong)",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      {opt.key}
                    </span>
                    {opt.text}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleEliminate(opt.key)}
                    title="Loại trừ đáp án nhiễu"
                    style={{
                      border: "none",
                      background: "transparent",
                      color: "var(--text-muted)",
                      fontSize: 12,
                      cursor: "pointer",
                    }}
                  >
                    {isCrossed ? "Khôi phục" : "Loại"}
                  </button>
                </div>
              );
            })}
          </div>

          {selected && (
            <div
              style={{
                marginTop: 14,
                padding: 12,
                borderRadius: 8,
                background: "var(--ai-accent-soft)",
                border: "1px solid #99f6e4",
                fontSize: 14,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <strong style={{ color: "var(--ai-accent)" }}>AI Tutor · Giải thích</strong>
                <span className="pill pill-brand">[1] NguPhapPart5.pdf · tr.4</span>
              </div>
              <p className="reading-passage" style={{ margin: 0, fontSize: 14 }}>
                Động từ bị động <em>&ldquo;be fulfilled&rdquo;</em> cần một trạng từ (adverb) bổ nghĩa cho cách thức thực
                hiện hành động → chọn <strong>(C) efficiently</strong>.
              </p>
            </div>
          )}
        </div>
      </section>

      <section
        style={{
          maxWidth: 1180,
          margin: "0 auto",
          padding: "0 24px 56px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: 16,
        }}
      >
        {[
          {
            title: "Exam Player Focus-First",
            desc: "Split-Pane Part 6–7 cuộn độc lập, đồng hồ tabular-nums, loại đáp án nhiễu và gắn cờ câu hỏi.",
            href: "/exam",
          },
          {
            title: "Mastery Engine & SM-2",
            desc: "Tự động theo dõi điểm thành thạo từng dạng lỗi TOEIC và tạo Flashcard ôn tập đúng thời điểm quên.",
            href: "/flashcards",
          },
          {
            title: "Hybrid RAG & AI Tutor SSE",
            desc: "Upload PDF/DOCX cá nhân, tìm kiếm kết hợp pgvector + FTS và giải đáp stream thời gian thực có trích dẫn.",
            href: "/tutor",
          },
        ].map((card) => (
          <Link key={card.title} href={card.href} className="panel" style={{ padding: 20, display: "block" }}>
            <h3 style={{ margin: "0 0 8px", fontSize: 17 }}>{card.title}</h3>
            <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>{card.desc}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
