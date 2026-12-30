"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Keyboard, RotateCw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface StudyCard {
  id: string;
  term: string;
  meaning: string;
  example: string;
  tag: string;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
}

const INITIAL_CARDS: StudyCard[] = [
  {
    id: "fc-1",
    term: "accordingly (adv)",
    meaning: "một cách tương ứng, theo đó",
    example: "Our procurement budget must be adjusted accordingly.",
    tag: "part5.word_form",
    intervalDays: 0,
    easeFactor: 2.5,
    repetitions: 0,
  },
  {
    id: "fc-2",
    term: "subsidiary (n)",
    meaning: "công ty con",
    example: "The Tokyo subsidiary reported a 14% revenue increase.",
    tag: "part7.business_vocab",
    intervalDays: 1,
    easeFactor: 2.5,
    repetitions: 1,
  },
  {
    id: "fc-3",
    term: "comply with (v)",
    meaning: "tuân thủ theo (quy định, tiêu chuẩn)",
    example: "All contractors must comply with the updated safety regulations.",
    tag: "part5.collocation",
    intervalDays: 6,
    easeFactor: 2.6,
    repetitions: 2,
  },
];

function previewInterval(card: StudyCard, quality: number): number {
  const ef = Math.max(
    1.3,
    Math.round(
      (card.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))) * 100
    ) / 100
  );
  if (quality < 3) return 1;
  if (card.repetitions === 0) return 1;
  if (card.repetitions === 1) return 6;
  return Math.max(1, Math.round(card.intervalDays * ef));
}

export default function FlashcardsPage() {
  const [cards, setCards] = useState<StudyCard[]>(INITIAL_CARDS);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [reviewed, setReviewed] = useState(0);

  const current = cards[idx];

  const gradeCard = useCallback(
    (quality: number) => {
      const card = cards[idx];
      const ef = Math.max(
        1.3,
        Math.round(
          (card.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))) * 100
        ) / 100
      );
      let reps = card.repetitions;
      let interval = 1;
      if (quality < 3) {
        reps = 0;
        interval = 1;
      } else {
        interval =
          reps === 0 ? 1 : reps === 1 ? 6 : Math.max(1, Math.round(card.intervalDays * ef));
        reps += 1;
      }

      setCards((prev) => {
        const updated = [...prev];
        updated[idx] = { ...card, easeFactor: ef, intervalDays: interval, repetitions: reps };
        return updated;
      });
      setReviewed((r) => r + 1);
      toast.success(`Đã lên lịch ôn lại "${card.term}" sau ${interval} ngày`, {
        description: `Ease Factor mới: ${ef} · Lần lặp: ${reps}`,
      });
      setFlipped(false);
      setIdx((prev) => (prev + 1) % cards.length);
    },
    [cards, idx]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "1") {
        gradeCard(1);
      } else if (e.key === "2") {
        gradeCard(3);
      } else if (e.key === "3") {
        gradeCard(4);
      } else if (e.key === "4") {
        gradeCard(5);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [gradeCard]);

  const sessionPct = Math.min(100, Math.round(((idx + 1) / cards.length) * 100));

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-slate-950">SM-2 Flashcards</h1>
          <p className="mt-1 text-sm text-slate-600">
            Ôn tập từ vựng và cấu trúc ngữ pháp trích xuất từ câu sai theo thuật toán lặp lại ngắt quãng SM-2.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="tabular-nums">
            Đã ôn phiên này: {reviewed}
          </Badge>
          <Badge variant="default" className="tabular-nums">
            Thẻ {idx + 1} / {cards.length}
          </Badge>
        </div>
      </div>

      {/* Centered Study Stage */}
      <div className="mx-auto max-w-2xl">
        <div className="mb-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Tiến độ bộ thẻ</span>
            <span className="tabular-nums font-semibold text-slate-700">{sessionPct}%</span>
          </div>
          <Progress value={sessionPct} />
        </div>

        {/* 3D Flip Card */}
        <div className="[perspective:1200px]">
          <motion.div
            role="button"
            tabIndex={0}
            aria-label="Lật thẻ flashcard"
            onClick={() => setFlipped((f) => !f)}
            onKeyDown={(e) => e.key === "Enter" && setFlipped((f) => !f)}
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            style={{ transformStyle: "preserve-3d" }}
            className="relative min-h-[320px] w-full cursor-pointer select-none"
          >
            {/* Front Face */}
            <div
              style={{ backfaceVisibility: "hidden" }}
              className="absolute inset-0 flex flex-col items-center justify-between rounded-[14px] border border-border bg-surface p-8 text-center shadow-[0_10px_30px_-15px_rgba(15,23,42,0.1)]"
            >
              <div className="flex w-full items-center justify-between">
                <Badge variant="ai">{current.tag}</Badge>
                <span className="tabular-nums text-xs font-medium text-slate-500">
                  EF {current.easeFactor} · Rep {current.repetitions}
                </span>
              </div>

              <div className="my-auto py-4">
                <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                  {current.term}
                </h2>
                <p className="reading-passage mt-4 text-[16px] text-slate-600">
                  &ldquo;{current.example}&rdquo;
                </p>
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                <RotateCw className="h-3.5 w-3.5" />
                <span>Bấm vào thẻ hoặc nhấn Space để xem nghĩa</span>
              </div>
            </div>

            {/* Back Face */}
            <div
              style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
              className="absolute inset-0 flex flex-col items-center justify-between rounded-[14px] border border-primary/40 bg-surface p-8 text-center shadow-[0_10px_30px_-15px_rgba(29,78,216,0.14)]"
            >
              <div className="flex w-full items-center justify-between">
                <Badge variant="default" className="gap-1">
                  <Sparkles className="h-3 w-3" />
                  Nghĩa tiếng Việt
                </Badge>
                <span className="tabular-nums text-xs text-slate-500">{current.term}</span>
              </div>

              <div className="my-auto py-4">
                <h2 className="text-2xl font-bold text-primary sm:text-3xl">{current.meaning}</h2>
                <p className="reading-passage mt-4 text-[15.5px] text-slate-700">
                  &ldquo;{current.example}&rdquo;
                </p>
              </div>

              <div className="text-xs text-slate-500">
                Chấm mức độ nhớ bên dưới để SM-2 tính lịch ôn tiếp theo
              </div>
            </div>
          </motion.div>
        </div>

        {/* SM-2 Rating Controls */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            {
              key: "1",
              label: "Quên",
              quality: 1,
              tone: "border-red-200 bg-wrong-soft/60 text-wrong hover:bg-wrong-soft",
            },
            {
              key: "2",
              label: "Khó",
              quality: 3,
              tone: "border-amber-200 bg-warning-soft/60 text-warning hover:bg-warning-soft",
            },
            {
              key: "3",
              label: "Tốt",
              quality: 4,
              tone: "border-blue-200 bg-primary-soft/80 text-primary hover:bg-blue-100",
            },
            {
              key: "4",
              label: "Rất dễ",
              quality: 5,
              tone: "border-teal-200 bg-ai-soft/80 text-ai hover:bg-teal-100",
            },
          ].map((btn) => {
            const nextDays = previewInterval(current, btn.quality);
            return (
              <button
                key={btn.key}
                type="button"
                onClick={() => gradeCard(btn.quality)}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border px-3 py-3 transition-colors ${btn.tone}`}
              >
                <span className="text-sm font-semibold">{btn.label}</span>
                <span className="tabular-nums mt-0.5 text-[11px] opacity-80">
                  +{nextDays} ngày · Phím {btn.key}
                </span>
              </button>
            );
          })}
        </div>

        {/* Keyboard Shortcut Hint */}
        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400">
          <Keyboard className="h-3.5 w-3.5" />
          <span>Phím tắt: Space để lật thẻ · 1–4 để chấm điểm nhanh</span>
        </div>
      </div>
    </AppShell>
  );
}
