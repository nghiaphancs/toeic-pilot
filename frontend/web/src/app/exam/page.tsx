"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Flag,
  Headphones,
  LayoutGrid,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { ToeicAudioPlayer } from "@/components/ToeicAudioPlayer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ETS_OFFICIAL_QUESTIONS, ETS_OFFICIAL_SAMPLE_META } from "@/data/etsSampleTest";
import { cn } from "@/lib/utils";

type SectionFilter = "ALL" | "LISTENING" | "READING";
type PartFilter = "ALL" | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export default function ExamPlayerPage() {
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>("ALL");
  const [partFilter, setPartFilter] = useState<PartFilter>("ALL");
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [eliminated, setEliminated] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(ETS_OFFICIAL_SAMPLE_META.durationSeconds);
  const [showPaletteMobile, setShowPaletteMobile] = useState(false);

  const visibleQuestions = useMemo(() => {
    return ETS_OFFICIAL_QUESTIONS.filter((q) => {
      if (sectionFilter !== "ALL" && q.section !== sectionFilter) return false;
      if (partFilter !== "ALL" && q.part !== partFilter) return false;
      return true;
    });
  }, [sectionFilter, partFilter]);

  useEffect(() => {
    if (submitted) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [submitted]);

  const safeIdx = Math.min(idx, Math.max(0, visibleQuestions.length - 1));
  const current = visibleQuestions[safeIdx] ?? ETS_OFFICIAL_QUESTIONS[0];
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const answeredCount = visibleQuestions.filter((q) => !!answers[q.id]).length;
  const correctCount = visibleQuestions.filter((q) => answers[q.id] === q.correct).length;
  const progressPct = Math.round((answeredCount / Math.max(1, visibleQuestions.length)) * 100);
  const isLowTime = secondsLeft < 300;

  const hasLeftPane = Boolean(
    current.passage || current.imageUrl || current.audioLines || current.graphicTable
  );

  const handleSectionChange = (next: SectionFilter) => {
    setSectionFilter(next);
    setPartFilter("ALL");
    setIdx(0);
  };

  const handlePartChange = (next: PartFilter) => {
    setPartFilter(next);
    if (next !== "ALL") {
      setSectionFilter(next <= 4 ? "LISTENING" : "READING");
    }
    setIdx(0);
  };

  const handleSubmit = () => {
    setSubmitted(true);
    setShowTranscript(true);
    toast.success(`Đã nộp bài — Đúng ${correctCount}/${visibleQuestions.length} câu`, {
      description: "Transcript Listening và giải thích chi tiết đã được mở khóa.",
    });
  };

  const handleReset = () => {
    setAnswers({});
    setFlags({});
    setEliminated({});
    setSubmitted(false);
    setShowTranscript(false);
    setSecondsLeft(ETS_OFFICIAL_SAMPLE_META.durationSeconds);
    setIdx(0);
    toast.info("Đã khởi tạo lại phiên làm bài ETS Official Sample Test.");
  };

  const summaryStats = useMemo(() => {
    const listening = ETS_OFFICIAL_QUESTIONS.filter((q) => q.section === "LISTENING");
    const reading = ETS_OFFICIAL_QUESTIONS.filter((q) => q.section === "READING");
    return {
      listeningOk: listening.filter((q) => answers[q.id] === q.correct).length,
      listeningTotal: listening.length,
      readingOk: reading.filter((q) => answers[q.id] === q.correct).length,
      readingTotal: reading.length,
    };
  }, [answers]);

  const renderPalette = () => (
    <div className="flex h-full flex-col justify-between rounded-[10px] border border-border bg-surface p-4">
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Danh sách câu hỏi</h2>
          <span className="tabular-nums text-xs text-slate-500">
            {answeredCount}/{visibleQuestions.length}
          </span>
        </div>

        <Progress value={progressPct} className="mt-2.5 h-1.5" />

        {/* Section Filter */}
        <div className="mt-3 grid grid-cols-3 gap-1 rounded-md border border-border bg-canvas p-1">
          {(
            [
              { key: "ALL", label: "All (46)" },
              { key: "LISTENING", label: "LC (30)" },
              { key: "READING", label: "RC (16)" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleSectionChange(tab.key)}
              className={cn(
                "cursor-pointer rounded py-1 text-[11px] font-semibold transition-colors",
                sectionFilter === tab.key
                  ? "bg-surface text-primary shadow-2xs"
                  : "text-slate-500 hover:text-slate-900"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Part Filter Pills */}
        <div className="mt-2 grid grid-cols-4 gap-1">
          {(["ALL", 1, 2, 3, 4, 5, 6, 7] as const).map((p) => (
            <button
              key={String(p)}
              type="button"
              onClick={() => handlePartChange(p)}
              className={cn(
                "cursor-pointer rounded border py-1 text-[11px] font-semibold transition-colors",
                partFilter === p
                  ? "border-primary/40 bg-primary-soft text-primary"
                  : "border-border bg-surface text-slate-500 hover:text-slate-900"
              )}
            >
              {p === "ALL" ? "P1–7" : `P${p}`}
            </button>
          ))}
        </div>

        {/* Scrollable Question Grid */}
        <div className="mt-3 grid flex-1 auto-rows-max grid-cols-4 gap-1.5 overflow-y-auto pr-0.5">
          {visibleQuestions.map((q, i) => {
            const isCurrent = i === safeIdx;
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
                  "tabular-nums relative flex h-8 cursor-pointer items-center justify-center rounded-md border text-xs font-semibold transition-all",
                  cellStyle,
                  isCurrent && "ring-2 ring-primary ring-offset-1"
                )}
              >
                {q.itemNumber}
                {isFlagged && (
                  <span
                    className="absolute top-0.5 right-0.5 h-1.5 w-1.5 rounded-full bg-warning"
                    aria-label="Đã gắn cờ"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-3 space-y-2.5 border-t border-border/80 pt-3">
        {submitted && (
          <div className="rounded-lg border border-border bg-canvas p-2.5 text-xs">
            <div className="flex justify-between font-semibold text-slate-900">
              <span>Listening</span>
              <span className="tabular-nums text-primary">
                {summaryStats.listeningOk}/{summaryStats.listeningTotal}
              </span>
            </div>
            <div className="mt-1 flex justify-between font-semibold text-slate-900">
              <span>Reading</span>
              <span className="tabular-nums text-ai">
                {summaryStats.readingOk}/{summaryStats.readingTotal}
              </span>
            </div>
            <Button variant="outline" size="sm" onClick={handleReset} className="mt-2.5 w-full">
              Làm lại đề này
            </Button>
          </div>
        )}

        <a
          href={ETS_OFFICIAL_SAMPLE_META.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-md border border-border bg-canvas px-2.5 py-1.5 text-[11px] text-slate-500 transition-colors hover:border-primary/40 hover:text-primary"
        >
          <span>Nguồn: ETS Sample Test</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-foreground lg:h-screen lg:overflow-hidden">
      {/* Focus-First TopBar (64px) */}
      <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-border bg-surface px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Thoát</span>
            </Link>
          </Button>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-slate-950 sm:text-[15px]">
              {ETS_OFFICIAL_SAMPLE_META.title}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 font-medium text-primary">
                {current.section === "LISTENING" ? (
                  <Headphones className="h-3.5 w-3.5" />
                ) : (
                  <BookOpen className="h-3.5 w-3.5" />
                )}
                {current.section === "LISTENING" ? "Listening" : "Reading"} · Part {current.part}
              </span>
              <span>
                · Câu {current.itemNumber} ({safeIdx + 1}/{visibleQuestions.length})
              </span>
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
              Nộp bài ({answeredCount}/{visibleQuestions.length})
            </Button>
          ) : (
            <Badge variant="success" className="px-3 py-1 text-xs">
              Kết quả: {correctCount}/{visibleQuestions.length}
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
        <div
          className={cn(
            "grid flex-1 gap-4 lg:min-h-0",
            hasLeftPane ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"
          )}
        >
          {/* Left Split-Pane: Audio / Photo / Graphic Table / Reading Passage */}
          {hasLeftPane && (
            <section className="flex flex-col rounded-[10px] border border-border bg-surface lg:min-h-0">
              <div className="flex items-center justify-between border-b border-border/80 px-5 py-3">
                <Badge variant={current.section === "LISTENING" ? "ai" : "default"}>
                  {current.section === "LISTENING"
                    ? `Part ${current.part} · Audio & Media`
                    : `Part ${current.part} · Đoạn đọc`}
                </Badge>
                {current.passageHeader && (
                  <span className="font-mono text-xs text-slate-500">{current.passageHeader}</span>
                )}
                {current.audioLines && (
                  <button
                    type="button"
                    onClick={() => setShowTranscript((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-subtle hover:text-slate-900"
                  >
                    {showTranscript ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        <span>Ẩn Script</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        <span>Xem Script</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
                {/* Listening Audio Player */}
                {current.audioLines && (
                  <ToeicAudioPlayer
                    groupKey={current.groupId}
                    lines={current.audioLines}
                    label={current.audioLabel}
                  />
                )}

                {/* Part 1 High-Res ETS Photograph */}
                {current.imageUrl && (
                  <figure className="overflow-hidden rounded-lg border border-border bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={current.imageUrl}
                      alt={current.imageAlt || `TOEIC Part 1 Question ${current.itemNumber}`}
                      className="max-h-[420px] w-full object-contain bg-slate-950/5"
                    />
                    <figcaption className="border-t border-border bg-surface px-3 py-2 text-xs text-slate-500">
                      Ảnh chính thức từ ETS TOEIC® Sample Test (Form ST-05) · Câu {current.itemNumber}
                    </figcaption>
                  </figure>
                )}

                {/* Part 3 / Part 4 Graphic Table */}
                {current.graphicTable && (
                  <div className="overflow-hidden rounded-lg border border-border bg-surface">
                    <div className="border-b border-border bg-subtle/80 px-4 py-2.5 text-sm font-semibold text-slate-900">
                      {current.graphicTable.title}
                    </div>
                    <table className="w-full border-collapse text-left text-sm">
                      <thead className="border-b border-border bg-canvas text-xs uppercase text-slate-500">
                        <tr>
                          {current.graphicTable.headers.map((h) => (
                            <th key={h} className="px-4 py-2.5 font-semibold">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/80">
                        {current.graphicTable.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-slate-50/70">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={cn(
                                  "px-4 py-2.5 text-slate-800",
                                  cIdx === 1 && "tabular-nums font-medium"
                                )}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Listening Transcript (Hidden during exam unless toggled or submitted) */}
                {current.audioLines && (submitted || showTranscript) && (
                  <div className="rounded-lg border border-teal-200/80 bg-ai-soft/45 p-4">
                    <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-ai">
                      <FileText className="h-3.5 w-3.5" />
                      Transcript chính thức (ETS Script)
                    </div>
                    <div className="space-y-2 text-sm leading-relaxed text-slate-800">
                      {current.audioLines.map((line, i) => (
                        <p key={i} className="reading-passage text-[14.5px]">
                          <strong className="font-sans text-xs font-semibold text-slate-900">
                            {line.speaker}:
                          </strong>{" "}
                          {line.text}
                        </p>
                      ))}
                    </div>
                  </div>
                )}

                {/* Reading Passage (Part 6 & 7) */}
                {current.passage && (
                  <p className="reading-passage whitespace-pre-line text-slate-900">
                    {current.passage}
                  </p>
                )}
              </div>
            </section>
          )}

          {/* Right Split-Pane (or Centered Single Pane for Part 5): Question & Options */}
          <section
            className={cn(
              "flex flex-col rounded-[10px] border border-border bg-surface lg:min-h-0",
              !hasLeftPane && "mx-auto w-full max-w-3xl"
            )}
          >
            <div className="flex items-center justify-between border-b border-border/80 px-5 py-3">
              <div className="flex items-center gap-2">
                <Badge variant="default">
                  Câu {current.itemNumber} · Part {current.part}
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
              <p className="reading-passage mb-6 whitespace-pre-line text-[17px] text-slate-950">
                {current.text}
              </p>

              {/* Option Rows */}
              <div className="flex flex-col gap-2.5">
                {Object.entries(current.options).map(([key, label]) => {
                  const elimKey = `${current.id}:${key}`;
                  const isPicked = answers[current.id] === key;
                  const isCorrect = key === current.correct;
                  const isCrossed = !!eliminated[elimKey];
                  const hideLabel = Boolean(
                    current.hideOptionsDuringTest && !submitted && !showTranscript
                  );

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
                        <span className={hideLabel ? "italic text-slate-500" : undefined}>
                          {hideLabel ? `Phương án (${key}) — Nghe audio để chọn` : label}
                        </span>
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
                      Giải thích chi tiết (Đáp án chuẩn ETS: {current.correct})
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
                disabled={safeIdx === 0}
                onClick={() => setIdx((i) => Math.max(0, i - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
                Câu trước
              </Button>
              <Button
                size="sm"
                disabled={safeIdx === visibleQuestions.length - 1}
                onClick={() => setIdx((i) => Math.min(visibleQuestions.length - 1, i + 1))}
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
