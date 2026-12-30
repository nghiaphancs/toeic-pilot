"use client";

import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { streamTutorChat } from "@/lib/api";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  tools?: string[];
  citations?: string[];
  intent?: string;
}

export default function TutorPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: "Xin chào! Mình là TOEIC Pilot AI Tutor (Groq + Hybrid RAG). Bạn muốn giải thích câu hỏi nào hay phân tích điểm yếu theo Mastery Engine?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusTrace, setStatusTrace] = useState<string>("");

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    setInput("");
    setLoading(true);
    setStatusTrace("Đang kết nối SSE AI Tutor...");
    setMessages((prev) => [...prev, { role: "user", content: trimmed }, { role: "assistant", content: "" }]);

    const tools: string[] = [];
    const citations: string[] = [];
    let intent = "";

    try {
      await streamTutorChat(
        { userId: "demo-learner-1", sessionId: "web-session-1", message: trimmed, useRag: true },
        (evt) => {
          if (evt.event === "thinking") {
            intent = String(evt.data.intent ?? "");
            setStatusTrace(`Intent: ${intent} · Preflight token budget OK`);
          } else if (evt.event === "tool_call") {
            const toolName = String(evt.data.tool ?? "");
            if (toolName) tools.push(toolName);
            setStatusTrace(`Đang gọi tool: ${toolName}...`);
          } else if (evt.event === "citation") {
            const ref = String(evt.data.source_ref ?? "");
            if (ref) citations.push(ref);
          } else if (evt.event === "token") {
            const delta = String(evt.data.delta ?? "");
            setMessages((prev) => {
              const next = [...prev];
              const last = next[next.length - 1];
              next[next.length - 1] = {
                ...last,
                content: last.content + delta,
                tools: [...tools],
                citations: [...citations],
                intent,
              };
              return next;
            });
          } else if (evt.event === "done") {
            setStatusTrace(`Hoàn tất trong ${evt.data.latency_ms ?? 0} ms`);
          }
        }
      );
    } catch {
      setMessages((prev) => {
        const next = [...prev];
        next[next.length - 1] = {
          role: "assistant",
          content:
            "Không kết nối được API Gateway (:8080). Hãy chạy `.\run-local.ps1 -Service api-gateway` và `.\run-local.ps1 -Service ai-api` để stream trực tiếp từ Groq AI Tutor.",
        };
        return next;
      });
      setStatusTrace("Chế độ offline (chưa bật backend local)");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <h1 style={{ margin: "0 0 4px", fontSize: 26 }}>AI Tutor (SSE Streaming)</h1>
          <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
            Giải thích đáp án TOEIC, truy vấn tài liệu RAG cá nhân và hiển thị minh bạch tool-call + trích dẫn.
          </p>
        </div>
        {statusTrace && <span className="pill pill-ai">{statusTrace}</span>}
      </div>

      <div className="panel" style={{ padding: 20, minHeight: 420, display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12, overflowY: "auto", maxHeight: 460 }}>
          {messages.map((m, i) => (
            <div
              key={i}
              style={{
                alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                maxWidth: "82%",
                padding: "12px 15px",
                borderRadius: 10,
                background: m.role === "user" ? "var(--bg-subtle)" : "var(--ai-accent-soft)",
                border: m.role === "user" ? "1px solid var(--border-default)" : "1px solid #99f6e4",
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 700, color: m.role === "user" ? "var(--text-muted)" : "var(--ai-accent)", marginBottom: 4 }}>
                {m.role === "user" ? "BẠN" : "AI TUTOR"}
              </div>
              <div style={{ whiteSpace: "pre-wrap", fontSize: 14 }}>{m.content || (loading ? "..." : "")}</div>
              {m.tools && m.tools.length > 0 && (
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                  {m.tools.map((t) => (
                    <span key={t} className="pill pill-brand">Tool: {t}</span>
                  ))}
                </div>
              )}
              {m.citations && m.citations.length > 0 && (
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
                  {m.citations.map((c) => (
                    <span key={c} className="pill pill-ok">Nguồn: [{c}]</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 10, borderTop: "1px solid var(--border-default)", paddingTop: 14 }}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="VD: Giải thích bẫy Word Form ở Part 5 hoặc lên lộ trình ôn điểm yếu..."
            style={{
              flex: 1,
              padding: "10px 14px",
              borderRadius: 6,
              border: "1px solid var(--border-strong)",
              fontSize: 14,
            }}
          />
          <button type="button" className="btn btn-ai" disabled={loading} onClick={handleSend}>
            {loading ? "Đang stream..." : "Gửi câu hỏi"}
          </button>
        </div>
      </div>
    </AppShell>
  );
}

