"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";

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

export default function FlashcardsPage() {
  const [cards, setCards] = useState<StudyCard[]>(INITIAL_CARDS);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [lastScheduleMsg, setLastScheduleMsg] = useState<string | null>(null);

  const current = cards[idx];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const gradeCard = (quality: number) => {
    const ef = Math.max(
      1.3,
      Math.round((current.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))) * 100) / 100
    );
    let reps = current.repetitions;
    let interval = 1;
    if (quality < 3) {
      reps = 0;
      interval = 1;
    } else {
      interval = reps === 0 ? 1 : reps === 1 ? 6 : Math.max(1, Math.round(current.intervalDays * ef));
      reps += 1;
    }

    const updated = [...cards];
    updated[idx] = { ...current, easeFactor: ef, intervalDays: interval, repetitions: reps };
    setCards(updated);
    setLastScheduleMsg(`Đã lưu SM-2 cho "${current.term}": ôn lại sau ${interval} ngày (EF=${ef}).`);
    setFlipped(false);
    setIdx((prev) => (prev + 1) % cards.length);
  };

  return (
    <AppShell>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h1 style={{ margin: "0 0 4px", fontSize: 26 }}>SM-2 Flashcards</h1>
          <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
            Nhấn <strong>Space</strong> hoặc bấm vào thẻ để lật, sau đó chấm mức độ nhớ theo thuật toán SM-2.
          </p>
        </div>
        <span className="pill pill-brand">
          Thẻ {idx + 1} / {cards.length}
        </span>
      </div>

      {lastScheduleMsg && (
        <div className="panel" style={{ padding: "10px 14px", marginBottom: 16, background: "var(--status-correct-soft)", borderColor: "var(--status-correct)", color: "var(--status-correct)", fontSize: 13, fontWeight: 600 }}>
          {lastScheduleMsg}
        </div>
      )}

      <div style={{ maxWidth: 600, margin: "24px auto" }}>
        <div
          role="button"
          tabIndex={0}
          onClick={() => setFlipped((f) => !f)}
          onKeyDown={(e) => e.key === "Enter" && setFlipped((f) => !f)}
          className="panel"
          style={{
            minHeight: 300,
            padding: 32,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
            cursor: "pointer",
          }}
        >
          <span className="pill pill-ai" style={{ marginBottom: 14 }}>
            {current.tag} · EF {current.easeFactor}
          </span>
          {!flipped ? (
            <>
              <h2 style={{ fontSize: 30, margin: "0 0 12px" }}>{current.term}</h2>
              <p className="reading-passage" style={{ margin: 0, color: "var(--text-secondary)", fontSize: 16 }}>
                &ldquo;{current.example}&rdquo;
              </p>
              <span style={{ marginTop: 22, fontSize: 12, color: "var(--text-muted)" }}>
                Bấm vào thẻ hoặc nhấn Space để xem nghĩa
              </span>
            </>
          ) : (
            <>
              <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 6 }}>NGHĨA TIẾNG VIỆT</div>
              <h2 style={{ fontSize: 26, margin: "0 0 14px", color: "var(--brand-primary)" }}>{current.meaning}</h2>
              <p className="reading-passage" style={{ margin: 0, fontSize: 15 }}>
                {current.example}
              </p>
            </>
          )}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginTop: 16 }}>
          <button type="button" className="btn btn-secondary" style={{ borderColor: "var(--status-wrong)", color: "var(--status-wrong)" }} onClick={() => gradeCard(1)}>
            Quên (1d)
          </button>
          <button type="button" className="btn btn-secondary" style={{ borderColor: "var(--status-warning)", color: "var(--status-warning)" }} onClick={() => gradeCard(3)}>
            Khó
          </button>
          <button type="button" className="btn btn-primary" onClick={() => gradeCard(4)}>
            Tốt
          </button>
          <button type="button" className="btn btn-ai" onClick={() => gradeCard(5)}>
            Rất dễ
          </button>
        </div>
      </div>
    </AppShell>
  );
}

