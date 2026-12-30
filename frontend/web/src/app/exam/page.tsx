"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  EyeOff,
  Flag,
  LayoutGrid,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface ExamQuestion {
  id: string;
  part: number;
  passageHeader?: string;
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
    explanation:
      "Dùng giới từ 'by' để diễn tả hạn chót (deadline) trước hoặc đúng thời điểm nào đó.",
    tag: "part5.preposition",
  },
  {
    id: "q-102",
    part: 5,
    text: "Because the supplier revised its pricing schedule, our procurement budget must be adjusted _______.",
    options: { A: "accord", B: "according", C: "accordingly", D: "accordance" },
    correct: "C",
    explanation:
      "Cần trạng từ bổ nghĩa cho động từ 'be adjusted' → 'accordingly' (tương ứng).",
    tag: "part5.word_form",
  },
  {
    id: "q-147",
    part: 7,
    passageHeader: "MEMO · Operations Directorate",
    passage:
      "To: All Regional Branch Managers\nFrom: Operations Directorate\nSubject: Q4 Inventory System Upgrade\n\nStarting November 12, all regional warehouses will transition to the cloud-based TrackFlow 4.0 inventory platform. Staff members must complete the 45-minute onboarding module before November 10.\n\nDuring the cutover weekend, manual dispatch logs will remain active so customer shipments are not delayed. Please submit any hardware compatibility issues to the IT helpdesk no later than Friday at 5:00 P.M.",
    text: "What is indicated about customer shipments during the system cutover?",
    options: {
      A: "They will be suspended for 45 minutes.",
      B: "They will continue using manual dispatch logs.",
      C: "They must be approved by branch managers.",
      D: "They will be moved to November 10.",
    },
    correct: "B",
    explanation:
      "Đoạn 2 nêu rõ: 'manual dispatch logs will remain active so customer shipments are not delayed'.",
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
  const [showPaletteMobile, setShowPaletteMobile] = useState(false);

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
  const answeredCount = Object.keys(answers).length;
  const correctCount = SAMPLE_EXAM.filter((q) => answers[q.id] === q.correct).length;
  const progressPct = Math.round((answeredCount / SAMPLE_EXAM.length) * 100);
  const isLowTime = secondsLeft < 300;

  const handleSubmit = () => {
    setSubmitted(true);
    toast.success(`Đã nộp bài — Đúng ${correctCount}/${SAMPLE_EXAM.length} câu`, {
      description: "Xem giải thích chi tiết ở từng câu hoặc hỏi AI Tutor.",
    });
  };

  const handleReset = () => {
    setAnswers({});
    setFlags({});
    setEliminated({});
    setSubmitted(false);
    setSecondsLeft(10 * 60);
    setIdx(0);
    toast.info("Đã khởi tạo lại phiên làm bài.");
  };

  const renderPalette = () => (
    <div className="flex h-full flex-col justify-between rounded-[10px] border border-border bg-surface p-4">
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Danh sách câu hỏi</h2>
          <span className="tabular-nums text-xs text-slate-500">
            {answeredCount}/{SAMPLE_EXAM.length}
          </span>
        </div>

        <Progress value={progressPct} className="mt-2.5 h-1.5" />

        <div className="mt-4 grid grid-cols-5 gap-2">
          {SAMPLE_EXAM.map((q, i) => {
            const isCurrent = i === idx;
            const isAnswered = !!answers[q.id];
            const isFlagged = !!flags[q.id];

            let cellStyle = "border-border bg-surface text-slate-700 hover:bg-subtle";
            if (submitted) {
              cellStyle =
                answers[q.id] === q.correct
                  ? "border-correct/60 bg-correct-soft text-correct"
                  : "border-wrong/60 bg-wrong-soft text-wrong";
            } else if (isAnswered) {
              cellStyle = "border-primary/40 bg-primary-soft text-primary";
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setIdx(i);
                  setShowPaletteMobile(false);
                }}
                className={cn(
                  "tabular-nums relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border text-xs font-semibold transition-all",
                  cellStyle,
                  isCurrent && "ring-2 ring-primary ring-offset-1"
                )}
              >
                {i + 1}
                {isFlagged && (
                  <span
                    className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-warning"
                    aria-label="Đã gắn cờ"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-5 space-y-1.5 border-t border-border/80 pt-3 text-[11px] text-slate-500">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded border border-primary/50 bg-primary-soft" />
            <span>Đã trả lời</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded border border-border bg-surface" />
            <span>Chưa trả lời</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-warning" />
            <span>Đã gắn cờ xem lại</span>
          </div>
        </div>
      </div>

      {submitted && (
        <div className="mt-4 rounded-lg border border-border bg-canvas p-3 text-xs">
          <div className="font-semibold text-slate-900">Tổng kết nhanh</div>
          <div className="tabular-nums mt-1 text-lg font-bold text-correct">
            {correctCount} / {SAMPLE_EXAM.length} đúng
          </div>
          <Button variant="outline" size="sm" onClick={handleReset} className="mt-2.5 w-full">
            Làm lại bài này
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-foreground lg:h-screen lg:overflow-hidden">
      {/* Focus-First TopBar (64px) */}
      <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-border bg-surface px-4 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Thoát</span>
            </Link>
          </Button>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-slate-950 sm:text-[15px]">
              Mini Mock Test · Reading Part 5 &amp; 7
            </div>
            <div className="text-xs text-slate-500">
              Câu {idx + 1} / {SAMPLE_EXAM.length} · Part {current.part}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div
            className={cn(
              "tabular-nums inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold",
              isLowTime
                ? "border-red-200 bg-wrong-soft text-wrong"
                : "border-border bg-subtle text-slate-900"
            )}
          >
            <Clock className="h-3.5 w-3.5" />
            {mins}:{secs}
          </div>

          <Button
            variant="outline"
            size="icon"
            className="lg:hidden"
            onClick={() => setShowPaletteMobile((v) => !v)}
            aria-label="Mở danh sách câu hỏi"
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>

          {!submitted ? (
            <Button size="sm" onClick={handleSubmit}>
              Nộp bài ({answeredCount}/{SAMPLE_EXAM.length})
            </Button>
          ) : (
            <Badge variant="success" className="px-3 py-1 text-xs">
              Kết quả: {correctCount}/{SAMPLE_EXAM.length}
            </Badge>
          )}
        </div>
      </header>

      {/* Mobile Palette Collapsible */}
      {showPaletteMobile && (
        <div className="border-b border-border bg-canvas p-4 lg:hidden">{renderPalette()}</div>
      )}

      {/* Main Workspace */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 gap-4 p-4 sm:p-5 lg:min-h-0">
        {/* Reading + Question Area */}
        <div
          className={cn(
            "grid flex-1 gap-4 lg:min-h-0",
            current.passage ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"
          )}
        >
          {/* Left Split-Pane: Reading Passage (Part 6-7) */}
          {current.passage && (
            <section className="flex flex-col rounded-[10px] border border-border bg-surface lg:min-h-0">
              <div className="flex items-center justify-between border-b border-border/80 px-5 py-3">
                <Badge variant="default">Part {current.part} · Đoạn đọc</Badge>
                {current.passageHeader && (
                  <span className="font-mono text-xs text-slate-500">{current.passageHeader}</span>
                )}
              </div>
              <div className="flex-1 overflow-y-auto p-6">
                <p className="reading-passage whitespace-pre-line text-slate-900">
                  {current.passage}
                </p>
              </div>
            </section>
          )}

          {/* Right Split-Pane (or Centered Single Pane for Part 5): Question & Options */}
          <section
            className={cn(
              "flex flex-col rounded-[10px] border border-border bg-surface lg:min-h-0",
              !current.passage && "mx-auto w-full max-w-3xl"
            )}
          >
            <div className="flex items-center justify-between border-b border-border/80 px-5 py-3">
              <div className="flex items-center gap-2">
                <Badge variant="default">
                  Câu {idx + 1} / {SAMPLE_EXAM.length}
                </Badge>
                <span className="font-mono text-xs text-slate-500">{current.tag}</span>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setFlags((f) => ({ ...f, [current.id]: !f[current.id] }))}
                className={cn(
                  flags[current.id] &&
                    "border-amber-300 bg-warning-soft text-warning hover:bg-amber-100"
                )}
              >
                <Flag className="h-3.5 w-3.5" />
                {flags[current.id] ? "Đã gắn cờ" : "Gắn cờ"}
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <p className="reading-passage mb-6 text-[17px] text-slate-950">{current.text}</p>

              {/* Option Rows */}
              <div className="flex flex-col gap-2.5">
                {Object.entries(current.options).map(([key, label]) => {
                  const elimKey = `${current.id}:${key}`;
                  const isPicked = answers[current.id] === key;
                  const isCorrect = key === current.correct;
                  const isCrossed = !!eliminated[elimKey];

                  let rowClass =
                    "border-border bg-surface hover:border-border-strong hover:bg-slate-50/70";
                  let badgeClass = "border-border-strong bg-surface text-slate-700";

                  if (submitted) {
                    if (isCorrect) {
                      rowClass = "border-correct/70 bg-correct-soft/80";
                      badgeClass = "border-correct bg-correct text-white";
                    } else if (isPicked) {
                      rowClass = "border-wrong/70 bg-wrong-soft/80";
                      badgeClass = "border-wrong bg-wrong text-white";
                    }
                  } else if (isPicked) {
                    rowClass = "border-primary bg-primary-soft/75";
                    badgeClass = "border-primary bg-primary text-white";
                  }

                  return (
                    <div
                      key={key}
                      className={cn(
                        "flex items-center justify-between rounded-md border px-3.5 py-3 transition-all",
                        rowClass,
                        isCrossed && "opacity-45"
                      )}
                    >
                      <button
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((a) => ({ ...a, [current.id]: key }))}
                        className={cn(
                          "flex flex-1 items-center gap-3 text-left text-[15px] text-slate-900",
                          submitted ? "cursor-default" : "cursor-pointer",
                          isCrossed && "line-through",
                          isPicked && "font-semibold"
                        )}
                      >
                        <span
                          className={cn(
                            "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-colors",
                            badgeClass
                          )}
                        >
                          {key}
                        </span>
                        <span>{label}</span>
                      </button>

                      <div className="flex items-center gap-2">
                        {submitted && isCorrect && (
                          <CheckCircle2 className="h-4 w-4 text-correct" aria-label="Đáp án đúng" />
                        )}
                        {submitted && isPicked && !isCorrect && (
                          <XCircle className="h-4 w-4 text-wrong" aria-label="Đáp án sai" />
                        )}
                        {!submitted && (
                          <button
                            type="button"
                            onClick={() =>
                              setEliminated((e) => ({ ...e, [elimKey]: !e[elimKey] }))
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-xs text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900"
                          >
                            {isCrossed ? (
                              <>
                                <RotateCcw className="h-3.5 w-3.5" />
                                <span>Bỏ gạch</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3.5 w-3.5" />
                                <span>Loại</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Post-Submission Explanation */}
              {submitted && (
                <div className="mt-6 rounded-[10px] border border-teal-200/90 bg-ai-soft/85 p-4">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ai">
                      <Sparkles className="h-4 w-4" />
                      Giải thích chi tiết
                    </span>
                    <Badge variant="outline" className="font-mono text-[11px]">
                      {current.tag}
                    </Badge>
                  </div>
                  <p className="reading-passage text-[14.5px] leading-relaxed text-slate-800">
                    {current.explanation}
                  </p>
                  <div className="mt-3">
                    <Button variant="ai" size="sm" asChild>
                      <Link href="/tutor">Hỏi sâu hơn với AI Tutor</Link>
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Question Navigation Footer */}
            <div className="flex items-center justify-between border-t border-border/80 px-5 py-3">
              <Button
                variant="outline"
                size="sm"
                disabled={idx === 0}
                onClick={() => setIdx((i) => i - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
                Câu trước
              </Button>
              <Button
                size="sm"
                disabled={idx === SAMPLE_EXAM.length - 1}
                onClick={() => setIdx((i) => i + 1)}
              >
                Câu tiếp
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </section>
        </div>

        {/* Desktop Right Question Palette */}
        <aside className="hidden w-64 shrink-0 lg:block">{renderPalette()}</aside>
      </div>
    </div>
  );
}
