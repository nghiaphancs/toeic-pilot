"use client";

import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { generateAiQuizDraft } from "@/lib/api";

interface DraftQuizItem {
  id: string;
  toeic_part: number;
  question_text: string;
  correct_option: string;
  explanation: string;
  status: "DRAFT" | "APPROVED" | "REJECTED";
}

export default function AdminConsolePage() {
  const [drafts, setDrafts] = useState<DraftQuizItem[]>([
    {
      id: "draft-1",
      toeic_part: 5,
      question_text: "The marketing director will _____ the quarterly proposal before Friday.",
      correct_option: "A",
      explanation: "Sau trợ động từ khuyết thiếu 'will' dùng động từ nguyên thể.",
      status: "DRAFT",
    },
  ]);
  const [generating, setGenerating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleGenerate = async () => {
    setGenerating(true);
    setNotice(null);
    try {
      const res = await generateAiQuizDraft({
        toeicPart: 5,
        targetSkillTags: ["part5.word_form"],
        questionCount: 2,
      });
      const qs = (res.questions as Array<Record<string, unknown>>) || [];
      const newItems: DraftQuizItem[] = qs.map((q, i) => ({
        id: `ai-${Date.now()}-${i}`,
        toeic_part: Number(q.toeic_part ?? 5),
        question_text: String(q.question_text ?? ""),
        correct_option: String(q.correct_option ?? "A"),
        explanation: String(q.explanation ?? ""),
        status: "DRAFT",
      }));
      setDrafts((prev) => [...newItems, ...prev]);
      setNotice(`Đã sinh thêm ${newItems.length} câu hỏi AI ở trạng thái DRAFT.`);
    } catch {
      setNotice("Không kết nối được AI Service local — hiển thị danh sách DRAFT mẫu.");
    } finally {
      setGenerating(false);
    }
  };

  const setStatus = (id: string, status: "APPROVED" | "REJECTED") => {
    setDrafts((prev) => prev.map((d) => (d.id === id ? { ...d, status } : d)));
  };

  return (
    <AppShell>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ margin: "0 0 4px", fontSize: 26 }}>Admin &amp; LLMOps Console</h1>
          <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
            Kiểm duyệt câu hỏi AI sinh (Human-in-the-Loop: DRAFT → APPROVED) trước khi đưa vào ngân hàng đề chính thức.
          </p>
        </div>
        <button type="button" className="btn btn-ai" disabled={generating} onClick={handleGenerate}>
          {generating ? "Đang gọi Groq sinh đề..." : "+ Sinh Quiz Draft mới (Groq)"}
        </button>
      </div>

      {notice && (
        <div className="panel" style={{ padding: 12, marginBottom: 16, background: "var(--ai-accent-soft)", color: "var(--ai-accent)", fontSize: 13, fontWeight: 600 }}>
          {notice}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {drafts.map((item) => (
          <div key={item.id} className="panel" style={{ padding: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span className="pill pill-brand">Part {item.toeic_part}</span>
              <span className={`pill ${item.status === "APPROVED" ? "pill-ok" : item.status === "REJECTED" ? "pill-err" : "pill-warn"}`}>
                {item.status}
              </span>
            </div>
            <p className="reading-passage" style={{ margin: "0 0 8px", fontSize: 15 }}>
              {item.question_text}
            </p>
            <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 12 }}>
              Đáp án: <strong>{item.correct_option}</strong> — {item.explanation}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" className="btn btn-primary" onClick={() => setStatus(item.id, "APPROVED")}>
                Duyệt (APPROVED)
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setStatus(item.id, "REJECTED")}>
                Từ chối (REJECTED)
              </button>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}

