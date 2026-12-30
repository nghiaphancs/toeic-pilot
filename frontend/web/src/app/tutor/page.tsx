"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Clock,
  Database,
  FileText,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  User,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { streamTutorChat } from "@/lib/api";
import { cn } from "@/lib/utils";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  tools?: string[];
  citations?: string[];
  intent?: string;
}

const WELCOME_MESSAGE: ChatMessage = {
  role: "assistant",
  content:
    "Xin chào! Mình là **TOEIC Pilot AI Tutor** (Groq + Hybrid RAG). Bạn muốn giải thích câu hỏi nào, tra cứu tài liệu cá nhân hay phân tích điểm yếu theo Mastery Engine?",
};

const SUGGESTED_PROMPTS = [
  "Giải thích bẫy Word Form thường gặp ở Part 5",
  "Phân biệt nhanh While, During và Meanwhile trong TOEIC",
  "Lên lộ trình ôn 2 tuần để tăng điểm Reading từ 305 lên 380+",
];

const GUEST_CACHE_KEY = "toeic_pilot_guest_tutor_chat_v1";
const GUEST_INACTIVITY_MS = 15 * 60 * 1000; // 15 minutes

interface GuestChatCache {
  messages: ChatMessage[];
  lastActivityAt: number;
}

function readGuestCache(): GuestChatCache | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(GUEST_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GuestChatCache;
    if (!Array.isArray(parsed.messages) || typeof parsed.lastActivityAt !== "number") {
      window.localStorage.removeItem(GUEST_CACHE_KEY);
      return null;
    }
    if (Date.now() - parsed.lastActivityAt >= GUEST_INACTIVITY_MS) {
      window.localStorage.removeItem(GUEST_CACHE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeGuestCache(messages: ChatMessage[], lastActivityAt: number): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      GUEST_CACHE_KEY,
      JSON.stringify({ messages, lastActivityAt } satisfies GuestChatCache)
    );
  } catch {
    // ignore storage quota errors
  }
}

function clearGuestCache(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(GUEST_CACHE_KEY);
  }
}

export default function TutorPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [useRag, setUseRag] = useState(true);
  const [loading, setLoading] = useState(false);
  const [statusTrace, setStatusTrace] = useState<string>("");
  const [guestLastActivity, setGuestLastActivity] = useState<number | null>(null);
  const [guestMinutesLeft, setGuestMinutesLeft] = useState<number>(15);
  const [cacheHydrated, setCacheHydrated] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const isGuest = !isLoading && !isAuthenticated;

  // Hydrate guest chat cache on mount
  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      const cached = readGuestCache();
      if (cached && cached.messages.length > 0) {
        setMessages(cached.messages);
        setGuestLastActivity(cached.lastActivityAt);
        const remaining = Math.max(
          1,
          Math.ceil((GUEST_INACTIVITY_MS - (Date.now() - cached.lastActivityAt)) / 60000)
        );
        setGuestMinutesLeft(remaining);
      } else {
        setGuestLastActivity(Date.now());
        setGuestMinutesLeft(15);
      }
    }
    setCacheHydrated(true);
  }, [isAuthenticated, isLoading]);

  // Persist guest chat messages whenever they change
  useEffect(() => {
    if (!cacheHydrated || !isGuest) return;
    if (messages.length <= 1) {
      clearGuestCache();
      return;
    }
    const now = Date.now();
    setGuestLastActivity(now);
    setGuestMinutesLeft(15);
    writeGuestCache(messages, now);
  }, [messages, cacheHydrated, isGuest]);

  const touchGuestActivity = useCallback(() => {
    if (!isGuest || messages.length <= 1) return;
    const now = Date.now();
    setGuestLastActivity(now);
    setGuestMinutesLeft(15);
    writeGuestCache(messages, now);
  }, [isGuest, messages]);

  // Auto-expire guest chat after 15 minutes of inactivity
  useEffect(() => {
    if (!isGuest || !guestLastActivity || messages.length <= 1) return;

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - guestLastActivity;
      if (elapsed >= GUEST_INACTIVITY_MS) {
        clearGuestCache();
        setMessages([WELCOME_MESSAGE]);
        setGuestLastActivity(Date.now());
        setGuestMinutesLeft(15);
        setStatusTrace("");
        toast.info("Lịch sử chat chế độ khách đã tự động xóa sau 15 phút không hoạt động.");
      } else {
        const remaining = Math.max(1, Math.ceil((GUEST_INACTIVITY_MS - elapsed) / 60000));
        setGuestMinutesLeft(remaining);
      }
    }, 15_000);

    return () => window.clearInterval(interval);
  }, [isGuest, guestLastActivity, messages.length]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleClearChat = () => {
    clearGuestCache();
    setMessages([WELCOME_MESSAGE]);
    setStatusTrace("");
    setGuestLastActivity(Date.now());
    setGuestMinutesLeft(15);
    toast.info("Đã xóa lịch sử trò chuyện.");
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const activeUserId = user?.id || "guest-learner";
    const activeSessionId = user?.id ? `user-${user.id}` : "guest-web-session";

    setInput("");
    setLoading(true);
    setStatusTrace("Đang kết nối SSE AI Tutor...");
    setMessages((prev) => [
      ...prev,
      { role: "user", content: trimmed },
      { role: "assistant", content: "" },
    ]);

    const tools: string[] = [];
    const citations: string[] = [];
    let intent = "";

    try {
      await streamTutorChat(
        {
          userId: activeUserId,
          sessionId: activeSessionId,
          message: trimmed,
          useRag,
        },
        (evt) => {
          if (evt.event === "thinking") {
            intent = String(evt.data.intent ?? "");
            setStatusTrace(`Intent: ${intent} · Preflight token budget OK`);
          } else if (evt.event === "tool_call") {
            const toolName = String(evt.data.tool ?? "");
            if (toolName && !tools.includes(toolName)) tools.push(toolName);
            setStatusTrace(`Đang gọi tool: ${toolName}...`);
          } else if (evt.event === "citation") {
            const ref = String(evt.data.source_ref ?? "");
            if (ref && !citations.includes(ref)) citations.push(ref);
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
            "Không kết nối được API Gateway. Hãy kiểm tra dịch vụ `api-gateway` và `ai-api` (hoặc cấu hình `NEXT_PUBLIC_API_URL`) để stream trực tiếp từ Groq AI Tutor.",
        };
        return next;
      });
      setStatusTrace("Chế độ offline");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-slate-950">AI Tutor</h1>
          <p className="mt-1 text-sm text-slate-600">
            Giải thích đáp án TOEIC theo thời gian thực (SSE), hiển thị minh bạch tool-call và nguồn trích dẫn RAG.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isGuest && (
            <Badge variant="outline" className="gap-1.5 text-[11px]">
              <Clock className="h-3 w-3 text-warning" />
              {messages.length > 1
                ? `Khách · Tự xóa sau ~${guestMinutesLeft} phút`
                : "Khách · Lưu tạm 15 phút"}
            </Badge>
          )}

          <button
            type="button"
            onClick={() => setUseRag((v) => !v)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
              useRag
                ? "border-teal-200 bg-ai-soft text-ai"
                : "border-border bg-surface text-slate-500 hover:text-slate-800"
            )}
          >
            <Database className="h-3.5 w-3.5" />
            Hybrid RAG: {useRag ? "Bật" : "Tắt"}
          </button>

          {messages.length > 1 && (
            <Button variant="outline" size="sm" onClick={handleClearChat}>
              <Trash2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Xóa lịch sử</span>
            </Button>
          )}

          {statusTrace && (
            <Badge variant="ai" className="gap-1.5">
              {loading && <Loader2 className="h-3 w-3 animate-spin" />}
              <span>{statusTrace}</span>
            </Badge>
          )}
        </div>
      </div>

      {/* Chat Container */}
      <div
        onClick={touchGuestActivity}
        className="flex h-[calc(100vh-210px)] min-h-[480px] flex-col rounded-[12px] border border-border bg-surface shadow-2xs"
      >
        {/* Messages Feed */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((m, i) => {
            const isUser = m.role === "user";
            return (
              <div
                key={i}
                className={cn("flex gap-3", isUser ? "flex-row-reverse" : "flex-row")}
              >
                <div
                  className={cn(
                    "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                    isUser
                      ? "border-border bg-subtle text-slate-700"
                      : "border-teal-200 bg-ai-soft text-ai"
                  )}
                >
                  {isUser ? <User className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                </div>

                <div
                  className={cn(
                    "min-w-0 max-w-[88%] rounded-[10px] border px-4 py-3 text-sm leading-relaxed",
                    isUser
                      ? "border-border bg-subtle/80 text-slate-900"
                      : "border-teal-200/80 bg-ai-soft/45 text-slate-900"
                  )}
                >
                  <div className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold text-slate-500">
                    <span className={isUser ? "text-slate-600" : "text-ai"}>
                      {isUser ? user?.fullName || "Bạn" : "AI Tutor"}
                    </span>
                    {m.intent && (
                      <span className="font-mono text-[10px] text-slate-400">· {m.intent}</span>
                    )}
                  </div>

                  {m.content ? (
                    isUser ? (
                      <p className="whitespace-pre-wrap">{m.content}</p>
                    ) : (
                      <MarkdownRenderer content={m.content} />
                    )
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs text-ai">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Đang suy luận và tổng hợp câu trả lời...
                    </span>
                  )}

                  {/* Tool-call & Citation Chips */}
                  {((m.tools && m.tools.length > 0) || (m.citations && m.citations.length > 0)) && (
                    <div className="mt-3 flex flex-wrap gap-1.5 border-t border-teal-200/60 pt-2.5">
                      {m.tools?.map((t) => (
                        <Badge key={t} variant="default" className="gap-1 text-[11px]">
                          <Wrench className="h-3 w-3" />
                          {t}
                        </Badge>
                      ))}
                      {m.citations?.map((c) => (
                        <Badge key={c} variant="success" className="gap-1 text-[11px]">
                          <FileText className="h-3 w-3" />
                          [{c}]
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Starter Prompts when chat is fresh */}
          {messages.length === 1 && !loading && (
            <div className="pt-2">
              <div className="mb-2 text-xs font-medium text-slate-500">Gợi ý câu hỏi nhanh</div>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="cursor-pointer rounded-lg border border-border bg-canvas px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:border-ai/60 hover:bg-ai-soft/50 hover:text-ai"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Composer */}
        <div className="border-t border-border bg-canvas/50 p-3.5">
          <div className="flex items-center gap-2.5">
            <input
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                touchGuestActivity();
              }}
              onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
              placeholder="Nhập câu hỏi TOEIC, dán câu Part 5 hoặc hỏi về tài liệu của bạn..."
              className="h-11 flex-1 rounded-lg border border-border-strong bg-surface px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-ai focus:outline-none focus:ring-2 focus:ring-ai/20"
            />
            <Button
              variant="ai"
              size="lg"
              disabled={loading || !input.trim()}
              onClick={() => sendMessage(input)}
              className="h-11 px-5"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">{loading ? "Đang stream" : "Gửi"}</span>
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
