"use client";

import Link from "next/link";
import { AppShell } from "@/components/AppShell";

const PART_MASTERY = [
  { label: "P1", score: 0.82 },
  { label: "P2", score: 0.48 },
  { label: "P3", score: 0.71 },
  { label: "P4", score: 0.65 },
  { label: "P5", score: 0.41 },
  { label: "P6", score: 0.68 },
  { label: "P7", score: 0.54 },
];

const WEAKNESSES = [
  { tag: "part5.word_form", pct: 41, attempts: 12 },
  { tag: "part2.indirect_answer", pct: 48, attempts: 15 },
  { tag: "part7.inference", pct: 54, attempts: 9 },
  { tag: "part4.speaker_purpose", pct: 65, attempts: 8 },
];

function RadarChart() {
  const cx = 130;
  const cy = 125;
  const r = 88;
  const n = PART_MASTERY.length;

  const pointAt = (idx: number, ratio: number) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
    return [cx + Math.cos(angle) * r * ratio, cy + Math.sin(angle) * r * ratio];
  };

  const dataPoints = PART_MASTERY.map((p, i) => pointAt(i, p.score).join(",")).join(" ");

  return (
    <svg width="260" height="250" viewBox="0 0 260 250" role="img" aria-label="TOEIC Part 1-7 Mastery Radar">
      {[0.25, 0.5, 0.75, 1].map((ring) => (
        <polygon
          key={ring}
          points={PART_MASTERY.map((_, i) => pointAt(i, ring).join(",")).join(" ")}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="1"
        />
      ))}
      {PART_MASTERY.map((p, i) => {
        const [lx, ly] = pointAt(i, 1.18);
        const [ex, ey] = pointAt(i, 1);
        return (
          <g key={p.label}>
            <line x1={cx} y1={cy} x2={ex} y2={ey} stroke="#E2E8F0" strokeWidth="1" />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="12"
              fontWeight="600"
              fill="#475569"
            >
              {p.label}
            </text>
          </g>
        );
      })}
      <polygon points={dataPoints} fill="rgba(29, 78, 216, 0.18)" stroke="#1D4ED8" strokeWidth="2" />
    </svg>
  );
}

export default function DashboardPage() {
  return (
    <AppShell>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ margin: "0 0 4px", fontSize: 28 }}>Learner Dashboard</h1>
          <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
            Theo dõi điểm dự đoán, kỹ năng yếu theo Mastery Engine và thẻ SM-2 đến hạn.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <span className="pill pill-brand">Mục tiêu: 750+</span>
          <Link href="/exam" className="btn btn-primary">
            Làm bài test mới
          </Link>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 20 }}>
        <div className="panel" style={{ padding: 18 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)" }}>ĐIỂM DỰ ĐOÁN TOEIC</div>
          <div className="tabular-nums" style={{ fontSize: 30, fontWeight: 700, marginTop: 6 }}>
            640 <span style={{ fontSize: 15, color: "var(--text-muted)" }}>/ 990</span>
          </div>
          <span className="pill pill-ok" style={{ marginTop: 8 }}>+25 tuần này</span>
        </div>

        <div className="panel" style={{ padding: 18 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)" }}>LISTENING / READING</div>
          <div className="tabular-nums" style={{ fontSize: 26, fontWeight: 700, marginTop: 8 }}>
            L: 335 · R: 305
          </div>
          <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 6 }}>Cần cải thiện Part 5 &amp; Part 2</div>
        </div>

        <div className="panel" style={{ padding: 18 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)" }}>FLASHCARDS SM-2 ĐẾN HẠN</div>
          <div className="tabular-nums" style={{ fontSize: 30, fontWeight: 700, marginTop: 6 }}>
            18 thẻ
          </div>
          <Link href="/flashcards" style={{ fontSize: 13, fontWeight: 600, color: "var(--brand-primary)", display: "inline-block", marginTop: 6 }}>
            Ôn tập ngay →
          </Link>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 20 }}>
        <div className="panel" style={{ padding: 20 }}>
          <span className="pill pill-ai" style={{ marginBottom: 10 }}>Next Best Action (Explainable)</span>
          <h2 style={{ margin: "0 0 8px", fontSize: 20 }}>Ôn Part 5 — Word Form (41% Mastery)</h2>
          <p style={{ margin: "0 0 16px", color: "var(--text-secondary)", fontSize: 14 }}>
            Lý do: Bạn sai 4/6 câu dạng <code>part5.word_form</code> trong 2 lần thi thử gần nhất (confidence 0.78).
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link href="/exam" className="btn btn-primary">
              Làm ngay 10 câu (~8 phút)
            </Link>
            <Link href="/tutor" className="btn btn-ai">
              Hỏi AI Tutor phân tích lỗi
            </Link>
          </div>
        </div>

        <div className="panel" style={{ padding: 20 }}>
          <h2 style={{ margin: "0 0 12px", fontSize: 18 }}>Top Weaknesses &amp; Mastery Radar</h2>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
            <RadarChart />
            <div style={{ flex: 1, minWidth: 190, display: "flex", flexDirection: "column", gap: 12 }}>
              {WEAKNESSES.map((w) => {
                const color = w.pct < 50 ? "var(--status-wrong)" : w.pct < 75 ? "var(--status-warning)" : "var(--status-correct)";
                return (
                  <div key={w.tag}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                      <span style={{ fontWeight: 600 }}>{w.tag}</span>
                      <span className="tabular-nums" style={{ color }}>{w.pct}% · {w.attempts} câu</span>
                    </div>
                    <div style={{ height: 6, borderRadius: 999, background: "var(--bg-subtle)", overflow: "hidden" }}>
                      <div style={{ width: `${w.pct}%`, height: "100%", background: color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

