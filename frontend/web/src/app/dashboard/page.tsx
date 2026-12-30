"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Flame,
  Layers,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const PART_MASTERY = [
  { part: "P1", name: "Part 1 · Photographs", score: 82 },
  { part: "P2", name: "Part 2 · Q&A", score: 48 },
  { part: "P3", name: "Part 3 · Conversations", score: 71 },
  { part: "P4", name: "Part 4 · Talks", score: 65 },
  { part: "P5", name: "Part 5 · Incomplete Sentences", score: 41 },
  { part: "P6", name: "Part 6 · Text Completion", score: 68 },
  { part: "P7", name: "Part 7 · Reading Comprehension", score: 54 },
];

const WEAKNESSES = [
  {
    tag: "part5.word_form",
    title: "Từ loại (Word Form)",
    part: "Part 5",
    pct: 41,
    attempts: 12,
    note: "Hay nhầm tính từ và trạng từ sau động từ bị động",
  },
  {
    tag: "part2.indirect_answer",
    title: "Câu trả lời gián tiếp",
    part: "Part 2",
    pct: 48,
    attempts: 15,
    note: "Bị nhiễu bởi phương án lặp từ khóa giống câu hỏi",
  },
  {
    tag: "part7.inference",
    title: "Suy luận đoạn văn",
    part: "Part 7",
    pct: 54,
    attempts: 9,
    note: "Tốc độ đối chiếu thông tin trong bài đọc đôi còn chậm",
  },
  {
    tag: "part4.speaker_purpose",
    title: "Mục đích người nói",
    part: "Part 4",
    pct: 65,
    attempts: 8,
    note: "Cần nắm nhanh 2 câu mở đầu của thông báo",
  },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const targetScore = user?.targetToeicScore || 750;
  const progressToTarget = Math.min(100, Math.round((640 / targetScore) * 100));

  return (
    <AppShell>
      {/* Email verification reminder */}
      {user && !user.emailVerified && (
        <div className="mb-5 flex flex-col items-start justify-between gap-2 rounded-[10px] border border-amber-200 bg-warning-soft/70 px-4 py-3 text-xs text-amber-950 sm:flex-row sm:items-center">
          <span>
            Email <strong>{user.email}</strong> chưa được xác thực. Hãy nhập mã OTP gửi qua Resend để hoàn tất bảo mật tài khoản.
          </span>
          <Button size="sm" variant="outline" asChild>
            <Link href={`/verify-email?email=${encodeURIComponent(user.email)}`}>Xác thực ngay</Link>
          </Button>
        </div>
      )}

      {/* Page Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-slate-950">
            {user?.fullName ? `Chào ${user.fullName}` : "Learner Dashboard"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Theo dõi điểm dự đoán, kỹ năng yếu theo Mastery Engine và lịch ôn thẻ SM-2 hôm nay.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="default" className="gap-1.5 px-3 py-1 text-xs">
            <Target className="h-3.5 w-3.5" />
            Mục tiêu: {targetScore}+
          </Badge>
          <Button asChild>
            <Link href="/exam">
              <BookOpen className="h-4 w-4" />
              Làm bài test mới
            </Link>
          </Button>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Điểm dự đoán TOEIC</span>
              <Badge variant="success" className="gap-1">
                <TrendingUp className="h-3 w-3" />
                +25 tuần này
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="tabular-nums text-3xl font-bold tracking-tight text-slate-950">
              640 <span className="text-base font-medium text-slate-400">/ 990</span>
            </div>
            <div className="mt-3 space-y-1.5">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Tiến độ tới {targetScore}</span>
                <span className="tabular-nums font-semibold text-slate-700">
                  {progressToTarget}%
                </span>
              </div>
              <Progress value={progressToTarget} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Listening &amp; Reading</span>
              <span className="tabular-nums text-xs font-medium text-slate-500">Thang 495</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700">Listening</span>
                <span className="tabular-nums font-semibold text-slate-950">335 / 495</span>
              </div>
              <Progress value={(335 / 495) * 100} />
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700">Reading</span>
                <span className="tabular-nums font-semibold text-slate-950">305 / 495</span>
              </div>
              <Progress value={(305 / 495) * 100} indicatorClassName="bg-ai" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Flashcards SM-2 đến hạn</span>
              <Badge variant="warning" className="gap-1">
                <Flame className="h-3 w-3" />
                Chuỗi 6 ngày
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col justify-between">
            <div>
              <div className="tabular-nums text-3xl font-bold tracking-tight text-slate-950">
                18 <span className="text-base font-medium text-slate-500">thẻ</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                11 từ vựng Part 7 và 7 bẫy ngữ pháp Part 5 cần ôn trong hôm nay.
              </p>
            </div>
            <div className="mt-3">
              <Button variant="outline" size="sm" asChild className="w-full justify-between">
                <Link href="/flashcards">
                  <span className="flex items-center gap-2">
                    <Layers className="h-3.5 w-3.5 text-primary" />
                    Bắt đầu phiên ôn tập
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Bento Row: Radar Chart + Next Best Action */}
      <div className="mb-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="pb-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>Biểu đồ thành thạo Part 1–7</CardTitle>
                <CardDescription>
                  Tính theo thuật toán Mastery Engine (có suy giảm theo thời gian &amp; độ tin cậy).
                </CardDescription>
              </div>
              <Badge variant="outline" className="tabular-nums">
                TB: 61%
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="74%" data={PART_MASTERY}>
                  <PolarGrid stroke="#E2E8F0" />
                  <PolarAngleAxis
                    dataKey="part"
                    tick={{ fill: "#334155", fontSize: 12, fontWeight: 600 }}
                  />
                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, 100]}
                    tick={{ fill: "#94A3B8", fontSize: 10 }}
                    tickCount={5}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || !payload.length) return null;
                      const item = payload[0].payload as (typeof PART_MASTERY)[number];
                      return (
                        <div className="rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-md">
                          <div className="font-semibold text-slate-900">{item.name}</div>
                          <div className="tabular-nums mt-0.5 text-primary font-semibold">
                            Mastery: {item.score}%
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Radar
                    name="Mastery"
                    dataKey="score"
                    stroke="#1D4ED8"
                    strokeWidth={2}
                    fill="#1D4ED8"
                    fillOpacity={0.18}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between border-teal-200/80 bg-ai-soft/55 lg:col-span-5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Badge variant="ai" className="gap-1.5">
                <Sparkles className="h-3 w-3" />
                Gợi ý bước tiếp theo
              </Badge>
              <span className="tabular-nums text-xs font-medium text-slate-500">Confidence 0.78</span>
            </div>
            <CardTitle className="mt-3 text-xl text-slate-950">
              Ôn Part 5: Từ loại (41% Mastery)
            </CardTitle>
            <CardDescription className="text-slate-700">
              Bạn sai <strong>4/6 câu</strong> thuộc nhóm{" "}
              <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-xs text-ai">
                part5.word_form
              </code>{" "}
              trong 2 bài thi thử gần nhất. Tập trung sửa nhóm lỗi này giúp tăng nhanh khoảng 20–30
              điểm Reading.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-3">
            <div className="rounded-lg border border-teal-200/70 bg-surface/90 p-3.5 text-xs text-slate-600">
              <div className="font-semibold text-slate-900">Kế hoạch đề xuất (~8 phút)</div>
              <ul className="mt-1.5 list-disc space-y-1 pl-4">
                <li>Làm nhanh 10 câu trọng tâm trạng từ &amp; danh từ Part 5</li>
                <li>Mở AI Tutor để đối chiếu quy tắc trong tài liệu PDF của bạn</li>
              </ul>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Button asChild className="flex-1">
                <Link href="/exam">Làm ngay 10 câu</Link>
              </Button>
              <Button variant="ai" asChild className="flex-1">
                <Link href="/tutor">Hỏi AI Tutor</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Section: Detailed Weaknesses */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Các dạng lỗi cần ưu tiên cải thiện</CardTitle>
              <CardDescription>
                Sắp xếp từ tỷ lệ thành thạo thấp nhất để tối ưu thời gian ôn luyện.
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/tutor">Phân tích sâu cùng AI Tutor</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {WEAKNESSES.map((w) => {
              const barColor =
                w.pct < 50 ? "bg-wrong" : w.pct < 75 ? "bg-warning" : "bg-correct";
              const textColor =
                w.pct < 50 ? "text-wrong" : w.pct < 75 ? "text-warning" : "text-correct";

              return (
                <div
                  key={w.tag}
                  className="flex flex-col justify-between rounded-lg border border-border bg-canvas/60 p-4 transition-colors hover:border-border-strong"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">{w.title}</span>
                          <Badge variant="outline" className="text-[11px]">
                            {w.part}
                          </Badge>
                        </div>
                        <code className="mt-0.5 block font-mono text-[11px] text-slate-500">
                          {w.tag}
                        </code>
                      </div>
                      <span className={`tabular-nums text-sm font-bold ${textColor}`}>
                        {w.pct}%
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-slate-600">{w.note}</p>
                  </div>

                  <div className="mt-3 space-y-2">
                    <Progress value={w.pct} indicatorClassName={barColor} />
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="tabular-nums">Đã làm {w.attempts} câu</span>
                      <Link
                        href="/exam"
                        className="font-semibold text-primary hover:underline"
                      >
                        Luyện dạng này
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </AppShell>
  );
}
