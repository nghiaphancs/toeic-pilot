"use client";

import { useState } from "react";
import { Check, Loader2, Plus, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { generateAiQuizDraft } from "@/lib/api";
import { cn } from "@/lib/utils";

interface DraftQuizItem {
  id: string;
  toeic_part: number;
  question_text: string;
  correct_option: string;
  explanation: string;
  status: "DRAFT" | "APPROVED" | "REJECTED";
}

type StatusFilter = "ALL" | "DRAFT" | "APPROVED" | "REJECTED";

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
  const [toeicPart, setToeicPart] = useState(5);
  const [questionCount, setQuestionCount] = useState(2);
  const [filter, setFilter] = useState<StatusFilter>("ALL");
  const [generating, setGenerating] = useState(false);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await generateAiQuizDraft({
        toeicPart,
        targetSkillTags: [`part${toeicPart}.word_form`],
        questionCount,
      });
      const qs = (res.questions as Array<Record<string, unknown>>) || [];
      const newItems: DraftQuizItem[] = qs.map((q, i) => ({
        id: `ai-${Date.now()}-${i}`,
        toeic_part: Number(q.toeic_part ?? toeicPart),
        question_text: String(q.question_text ?? ""),
        correct_option: String(q.correct_option ?? "A"),
        explanation: String(q.explanation ?? ""),
        status: "DRAFT",
      }));
      setDrafts((prev) => [...newItems, ...prev]);
      toast.success(`Đã sinh thêm ${newItems.length} câu hỏi AI ở trạng thái DRAFT.`);
    } catch {
      toast.error("Không kết nối được AI Service", {
        description: "Đang hiển thị danh sách DRAFT hiện có.",
      });
    } finally {
      setGenerating(false);
    }
  };

  const setStatus = (id: string, status: "APPROVED" | "REJECTED") => {
    setDrafts((prev) => prev.map((d) => (d.id === id ? { ...d, status } : d)));
    toast.info(
      status === "APPROVED"
        ? "Đã duyệt câu hỏi (APPROVED)"
        : "Đã từ chối câu hỏi (REJECTED)"
    );
  };

  const counts = {
    ALL: drafts.length,
    DRAFT: drafts.filter((d) => d.status === "DRAFT").length,
    APPROVED: drafts.filter((d) => d.status === "APPROVED").length,
    REJECTED: drafts.filter((d) => d.status === "REJECTED").length,
  };

  const visibleDrafts = filter === "ALL" ? drafts : drafts.filter((d) => d.status === filter);

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-slate-950">
            Admin &amp; LLMOps Console
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Sinh đề nháp bằng Groq LLM và kiểm duyệt Human-in-the-Loop (DRAFT → APPROVED) trước khi phát hành.
          </p>
        </div>

        {/* Generator Controls */}
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-surface p-2">
          <select
            aria-label="Chọn TOEIC Part"
            value={toeicPart}
            onChange={(e) => setToeicPart(Number(e.target.value))}
            className="h-9 rounded-md border border-border-strong bg-canvas px-2.5 text-xs font-semibold text-slate-800"
          >
            <option value={5}>Part 5</option>
            <option value={6}>Part 6</option>
            <option value={7}>Part 7</option>
          </select>

          <select
            aria-label="Số lượng câu"
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            className="h-9 rounded-md border border-border-strong bg-canvas px-2.5 text-xs font-semibold text-slate-800"
          >
            <option value={1}>1 câu</option>
            <option value={2}>2 câu</option>
            <option value={3}>3 câu</option>
            <option value={5}>5 câu</option>
          </select>

          <Button variant="ai" size="sm" disabled={generating} onClick={handleGenerate}>
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang gọi Groq...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Sinh Quiz Draft
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Filter Tabs / KPI Strip */}
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(
          [
            { key: "ALL", label: "Tổng câu hỏi", tone: "text-slate-900" },
            { key: "DRAFT", label: "Chờ duyệt (DRAFT)", tone: "text-warning" },
            { key: "APPROVED", label: "Đã duyệt (APPROVED)", tone: "text-correct" },
            { key: "REJECTED", label: "Từ chối (REJECTED)", tone: "text-wrong" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={cn(
              "flex cursor-pointer flex-col rounded-[10px] border bg-surface p-3.5 text-left transition-colors",
              filter === tab.key
                ? "border-primary ring-1 ring-primary/30"
                : "border-border hover:border-border-strong"
            )}
          >
            <span className="text-xs font-medium text-slate-500">{tab.label}</span>
            <span className={`tabular-nums mt-1 text-2xl font-bold ${tab.tone}`}>
              {counts[tab.key]}
            </span>
          </button>
        ))}
      </div>

      {/* Draft List */}
      <div className="space-y-3">
        {visibleDrafts.length > 0 ? (
          visibleDrafts.map((item) => (
            <Card key={item.id}>
              <CardContent className="p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="default">Part {item.toeic_part}</Badge>
                    <span className="font-mono text-xs text-slate-400">{item.id}</span>
                  </div>
                  <Badge
                    variant={
                      item.status === "APPROVED"
                        ? "success"
                        : item.status === "REJECTED"
                          ? "destructive"
                          : "warning"
                    }
                  >
                    {item.status}
                  </Badge>
                </div>

                <p className="reading-passage text-[16px] text-slate-950">{item.question_text}</p>

                <div className="mt-3 rounded-lg border border-border bg-canvas/80 px-3.5 py-2.5 text-sm text-slate-700">
                  <span className="inline-flex items-center gap-1 font-semibold text-ai">
                    <Sparkles className="h-3.5 w-3.5" />
                    Đáp án ({item.correct_option}):
                  </span>{" "}
                  {item.explanation}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    variant={item.status === "APPROVED" ? "default" : "outline"}
                    onClick={() => setStatus(item.id, "APPROVED")}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Duyệt (APPROVED)
                  </Button>
                  <Button
                    size="sm"
                    variant={item.status === "REJECTED" ? "destructive" : "outline"}
                    onClick={() => setStatus(item.id, "REJECTED")}
                  >
                    <X className="h-3.5 w-3.5" />
                    Từ chối (REJECTED)
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="rounded-[10px] border border-dashed border-border bg-surface p-10 text-center text-sm text-slate-500">
            Không có câu hỏi nào trong mục này.
          </div>
        )}
      </div>
    </AppShell>
  );
}
