"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  EyeOff,
  FileText,
  Layers,
  MousePointerClick,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { ParticleCanvas } from "@/components/ParticleCanvas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface DemoQuestion {
  id: number;
  tag: string;
  beforeBlank: string;
  afterBlank: string;
  correctKey: string;
  options: { key: string; text: string }[];
  explanation: string;
  citationLabel: string;
  citationSource: string;
  citationSnippet: string;
}

const DEMO_QUESTIONS: DemoQuestion[] = [
  {
    id: 1,
    tag: "part5.word_form",
    beforeBlank: "The logistics team redesigned the warehouse layout so that orders can be fulfilled more",
    afterBlank: "during peak seasons.",
    correctKey: "C",
    options: [
      { key: "A", text: "efficient" },
      { key: "B", text: "efficiency" },
      { key: "C", text: "efficiently" },
      { key: "D", text: "efficiencies" },
    ],
    explanation:
      'Động từ bị động "be fulfilled" cần một trạng từ (adverb) bổ nghĩa cho cách thức thực hiện hành động. Vì vậy đáp án đúng là (C) efficiently.',
    citationLabel: "[1] NguPhapPart5.pdf · tr.4",
    citationSource: "NguPhapPart5.pdf — Chương 2: Từ loại & Trạng từ (trang 4)",
    citationSnippet:
      "Khi đứng sau cấu trúc bị động (be + V3/ed) hoặc ngoại động từ đã có tân ngữ, vị trí còn thiếu thường là trạng từ (-ly) để bổ nghĩa cho động từ chính.",
  },
  {
    id: 2,
    tag: "part5.preposition_conjunction",
    beforeBlank: "All conference attendees must wear their identification badges",
    afterBlank: "they are inside the exhibition hall.",
    correctKey: "B",
    options: [
      { key: "A", text: "during" },
      { key: "B", text: "while" },
      { key: "C", text: "despite" },
      { key: "D", text: "between" },
    ],
    explanation:
      'Phía sau chỗ trống là một mệnh đề hoàn chỉnh ("they are inside...") nên cần liên từ (conjunction). "During", "despite" và "between" là giới từ, chỉ đi với danh từ → chọn (B) while.',
    citationLabel: "[2] LienTu_GioiTu.pdf · tr.11",
    citationSource: "LienTu_GioiTu.pdf — Phân biệt While vs. During (trang 11)",
    citationSnippet:
      "While + Mệnh đề (S + V) diễn tả hai hành động song song; During + Cụm danh từ chỉ khoảng thời gian xảy ra sự việc.",
  },
];

export default function LandingPage() {
  const { user, isAuthenticated } = useAuth();
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [eliminated, setEliminated] = useState<Record<string, boolean>>({});

  const question = DEMO_QUESTIONS[questionIdx];

  const handleSelectQuestion = (idx: number) => {
    setQuestionIdx(idx);
    setSelected(null);
    setEliminated({});
  };

  const toggleEliminate = (key: string) => {
    setEliminated((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-canvas text-foreground">
      {/* Interactive Mouse-Responsive Particle Constellation Background */}
      <ParticleCanvas />

      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-border/80 bg-surface/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-xs font-bold tracking-tight text-white shadow-xs">
              TP
            </span>
            <span className="text-[16px] font-bold tracking-tight text-slate-950">TOEIC Pilot</span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <Link href="/dashboard" className="transition-colors hover:text-slate-950">
              Dashboard
            </Link>
            <Link href="/exam" className="transition-colors hover:text-slate-950">
              Exam Player
            </Link>
            <Link href="/flashcards" className="transition-colors hover:text-slate-950">
              Flashcards SM-2
            </Link>
            <Link href="/tutor" className="transition-colors hover:text-slate-950">
              AI Tutor
            </Link>
            <Link href="/documents" className="transition-colors hover:text-slate-950">
              Tài liệu RAG
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            {isAuthenticated && user ? (
              <>
                <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
                  <Link href="/profile">{user.fullName || user.email}</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href="/dashboard">Vào phòng học</Link>
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
                  <Link href="/login">Đăng nhập</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href="/register">Bắt đầu miễn phí</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10">
        <section className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-10 px-4 pt-12 pb-16 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:pt-16 lg:pb-20">
          {/* Left Column: Editorial Headline + CTAs */}
          <div className="lg:col-span-6 lg:pt-3">
            <h1 className="max-w-[18ch] text-4xl font-bold tracking-[-0.03em] text-slate-950 sm:text-[46px] sm:leading-[1.12]">
              Luyện thi TOEIC chuẩn xác cùng AI có trích dẫn nguồn
            </h1>

            <p className="mt-5 max-w-[54ch] text-[16px] leading-[1.68] text-slate-600">
              Phòng luyện đề Listening &amp; Reading Part 1–7 tập trung tối đa, tự động chấm độ thành
              thạo theo từng dạng bẫy ngữ pháp, sinh thẻ ôn SM-2 từ câu sai và giải thích dựa trực
              tiếp trên tài liệu cá nhân của bạn.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button size="lg" asChild>
                <Link href="/exam">Làm bài test thử ngay</Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="bg-surface/90 backdrop-blur-xs">
                <Link href="/dashboard">Mở Learner Dashboard</Link>
              </Button>
            </div>

            <p className="mt-4 inline-flex items-center gap-2 text-xs text-slate-500">
              <MousePointerClick className="h-3.5 w-3.5 text-ai" />
              Di chuyển hoặc nhấp chuột lên nền để tương tác với trường hạt
            </p>

            {/* Compact System Metrics Strip */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-slate-200/90 pt-6">
              <div>
                <div className="tabular-nums text-lg font-semibold text-slate-950">Part 1–7</div>
                <p className="mt-0.5 text-xs text-slate-500">Đề thi &amp; Split-Pane chuẩn</p>
              </div>
              <div>
                <div className="tabular-nums text-lg font-semibold text-slate-950">SM-2</div>
                <p className="mt-0.5 text-xs text-slate-500">Lặp lại ngắt quãng từ lỗi sai</p>
              </div>
              <div>
                <div className="tabular-nums text-lg font-semibold text-ai">Hybrid RAG</div>
                <p className="mt-0.5 text-xs text-slate-500">Trích dẫn tài liệu PDF/DOCX</p>
              </div>
            </div>
          </div>

          {/* Right Column: Elevated Interactive Part 5 Demo Card */}
          <div className="lg:col-span-6">
            <div className="rounded-[12px] border border-slate-200/90 bg-surface/92 p-6 shadow-[0_14px_40px_-18px_rgba(15,23,42,0.14)] backdrop-blur-md">
              {/* Card Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <Badge variant="default">Thử nhanh Part 5</Badge>
                  <span className="font-mono text-xs text-slate-500">{question.tag}</span>
                </div>
                <div className="flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 p-0.5">
                  {DEMO_QUESTIONS.map((q, idx) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => handleSelectQuestion(idx)}
                      className={cn(
                        "cursor-pointer rounded px-2.5 py-1 text-xs font-semibold transition-colors",
                        questionIdx === idx
                          ? "bg-surface text-primary shadow-2xs"
                          : "text-slate-500 hover:text-slate-800"
                      )}
                    >
                      Câu {q.id}
                    </button>
                  ))}
                </div>
              </div>

              {/* Authentic Reading Serif Sentence */}
              <p className="reading-passage mt-5 mb-5 text-[17px] leading-[1.7] text-slate-900">
                {question.beforeBlank}{" "}
                <span className="inline-block min-w-[74px] border-b-2 border-primary/70 px-1 text-center font-sans text-sm font-semibold text-primary">
                  {selected
                    ? question.options.find((o) => o.key === selected)?.text
                    : "_______"}
                </span>{" "}
                {question.afterBlank}
              </p>

              {/* TOEIC Option Rows */}
              <div className="flex flex-col gap-2">
                {question.options.map((opt) => {
                  const isPicked = selected === opt.key;
                  const isCorrect = opt.key === question.correctKey;
                  const isCrossed = !!eliminated[opt.key];

                  let rowStyles =
                    "border-slate-200 bg-surface hover:border-slate-300 hover:bg-slate-50/70";
                  let circleStyles = "border-slate-300 text-slate-700 bg-surface";

                  if (selected) {
                    if (isCorrect) {
                      rowStyles = "border-correct/70 bg-correct-soft/75";
                      circleStyles = "border-correct bg-correct text-white";
                    } else if (isPicked) {
                      rowStyles = "border-wrong/70 bg-wrong-soft/75";
                      circleStyles = "border-wrong bg-wrong text-white";
                    }
                  }

                  return (
                    <div
                      key={opt.key}
                      className={cn(
                        "flex items-center justify-between rounded-md border px-3 py-2.5 transition-all",
                        rowStyles,
                        isCrossed && "opacity-45"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => setSelected(opt.key)}
                        className={cn(
                          "flex flex-1 cursor-pointer items-center gap-3 text-left text-[15px] text-slate-900",
                          isCrossed && "line-through",
                          isPicked && "font-semibold"
                        )}
                      >
                        <span
                          className={cn(
                            "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-colors",
                            circleStyles
                          )}
                        >
                          {opt.key}
                        </span>
                        <span>{opt.text}</span>
                      </button>

                      <div className="flex items-center gap-2">
                        {selected && isCorrect && (
                          <CheckCircle2 className="h-4 w-4 text-correct" aria-label="Đáp án đúng" />
                        )}
                        {selected && isPicked && !isCorrect && (
                          <XCircle className="h-4 w-4 text-wrong" aria-label="Đáp án sai" />
                        )}
                        <button
                          type="button"
                          onClick={() => toggleEliminate(opt.key)}
                          title={isCrossed ? "Khôi phục phương án" : "Loại trừ đáp án nhiễu"}
                          className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-1 text-xs text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900"
                        >
                          {isCrossed ? (
                            <>
                              <RotateCcw className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">Khôi phục</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">Loại</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* AI Tutor Explanation Reveal */}
              <AnimatePresence mode="wait">
                {selected ? (
                  <motion.div
                    key={`${question.id}-${selected}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="mt-4 rounded-[10px] border border-teal-200/90 bg-ai-soft/90 p-4"
                  >
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ai">
                        <Sparkles className="h-4 w-4" />
                        Giải thích từ AI Tutor
                      </span>

                      <Popover>
                        <PopoverTrigger asChild>
                          <button
                            type="button"
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-blue-200 bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary transition-colors hover:bg-blue-100"
                          >
                            <FileText className="h-3 w-3" />
                            {question.citationLabel}
                          </button>
                        </PopoverTrigger>
                        <PopoverContent align="end" className="w-80">
                          <div className="text-xs font-semibold text-primary">
                            {question.citationSource}
                          </div>
                          <p className="reading-passage mt-2 text-sm leading-relaxed text-slate-700">
                            &ldquo;{question.citationSnippet}&rdquo;
                          </p>
                          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                            <span>Hybrid RAG · RRF verified</span>
                            <Link href="/documents" className="font-semibold text-primary hover:underline">
                              Mở kho tài liệu
                            </Link>
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>

                    <p className="reading-passage text-[14.5px] leading-relaxed text-slate-800">
                      {question.explanation}
                    </p>
                  </motion.div>
                ) : (
                  <div className="mt-4 flex items-center justify-between rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-500">
                    <span>Chọn một đáp án ở trên để xem AI Tutor phân tích ngữ pháp kèm nguồn trích dẫn.</span>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* Asymmetric Capability Showcase */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-8">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
                Ba không gian học tập liền mạch
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Thiết kế giảm nhiễu tối đa, mọi dữ liệu lỗi sai đều nối trực tiếp sang thẻ ôn và gia sư AI.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Capability 1: Exam Player */}
            <Link
              href="/exam"
              className="group flex flex-col justify-between rounded-[10px] border border-slate-200/90 bg-surface/90 p-5 backdrop-blur-sm transition-colors hover:border-primary/50 lg:col-span-5"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <span className="tabular-nums inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                    <Clock className="h-3 w-3 text-primary" />
                    42:18
                  </span>
                </div>
                <h3 className="mt-4 text-[17px] font-semibold text-slate-950 group-hover:text-primary">
                  Exam Player Focus-First
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Màn hình chia đôi Split-Pane cho Reading Part 6–7 cuộn độc lập, đồng hồ đếm ngược
                  ổn định khung, gạch loại đáp án nhiễu và gắn cờ câu cần xem lại.
                </p>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2 rounded-lg border border-slate-200/80 bg-slate-50/80 p-2.5 text-[11px] text-slate-500">
                <div className="rounded bg-surface p-2 font-serif text-slate-700">
                  Đoạn văn Email / Memo…
                </div>
                <div className="space-y-1.5 rounded bg-surface p-2">
                  <div className="h-2 w-4/5 rounded bg-slate-200" />
                  <div className="h-2 w-3/5 rounded bg-primary/30" />
                  <div className="h-2 w-2/3 rounded bg-slate-200" />
                </div>
              </div>
            </Link>

            {/* Capability 2: Mastery & SM-2 */}
            <Link
              href="/flashcards"
              className="group flex flex-col justify-between rounded-[10px] border border-slate-200/90 bg-surface/90 p-5 backdrop-blur-sm transition-colors hover:border-primary/50 lg:col-span-4"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-correct-soft text-correct">
                    <Layers className="h-4 w-4" />
                  </span>
                  <Badge variant="success">SM-2 Active</Badge>
                </div>
                <h3 className="mt-4 text-[17px] font-semibold text-slate-950 group-hover:text-primary">
                  Mastery Engine &amp; Flashcard SM-2
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Theo dõi độ thành thạo theo từng dạng lỗi TOEIC và nhắc ôn thẻ từ vựng đúng thời
                  điểm sắp quên.
                </p>
              </div>
              <div className="mt-5 space-y-2.5 rounded-lg border border-slate-200/80 bg-slate-50/80 p-3">
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium text-slate-700">Part 5 · Word Form</span>
                    <span className="tabular-nums font-semibold text-correct">84%</span>
                  </div>
                  <Progress value={84} indicatorClassName="bg-correct" />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium text-slate-700">Part 7 · Inference</span>
                    <span className="tabular-nums font-semibold text-warning">52%</span>
                  </div>
                  <Progress value={52} indicatorClassName="bg-warning" />
                </div>
              </div>
            </Link>

            {/* Capability 3: AI Tutor & RAG */}
            <Link
              href="/tutor"
              className="group flex flex-col justify-between rounded-[10px] border border-slate-200/90 bg-surface/90 p-5 backdrop-blur-sm transition-colors hover:border-ai/60 lg:col-span-3"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-ai-soft text-ai">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <Badge variant="ai">SSE Live</Badge>
                </div>
                <h3 className="mt-4 text-[17px] font-semibold text-slate-950 group-hover:text-ai">
                  AI Tutor &amp; Hybrid RAG
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Tải lên PDF/DOCX cá nhân, tra cứu ngữ nghĩa kết hợp từ khóa và nhận giải đáp stream
                  có dẫn chứng cụ thể.
                </p>
              </div>
              <div className="mt-5 rounded-lg border border-teal-200/70 bg-ai-soft/70 p-2.5 text-xs text-ai">
                <div className="font-medium">Đã kiểm chứng 2 nguồn trích dẫn</div>
                <div className="mt-1 font-mono text-[11px] text-slate-600">
                  [1] Grammar.pdf · [2] Part7_Tips.docx
                </div>
              </div>
            </Link>
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="relative z-10 border-t border-slate-200/80 bg-surface/75 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-8">
          <span>TOEIC Pilot · Precision Study Studio</span>
          <div className="flex items-center gap-5">
            <Link href="/dashboard" className="hover:text-slate-900">
              Dashboard
            </Link>
            <Link href="/exam" className="hover:text-slate-900">
              Exam Player
            </Link>
            <Link href="/tutor" className="hover:text-slate-900">
              AI Tutor
            </Link>
            <Link href="/documents" className="hover:text-slate-900">
              Documents
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
