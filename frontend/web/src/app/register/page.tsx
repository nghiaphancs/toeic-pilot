"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Loader2,
  MailCheck,
  Target,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/AuthProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { registerUser } from "@/lib/api";
import { cn } from "@/lib/utils";

const TARGET_PLANS: Record<
  number,
  {
    label: string;
    hoursPerWeek: string;
    dailyCards: number;
    focus: string[];
    summary: string;
  }
> = {
  550: {
    label: "550+",
    hoursPerWeek: "4–5 giờ / tuần",
    dailyCards: 15,
    focus: [
      "Nắm chắc Part 1, Part 2 và các dạng từ loại cơ bản Part 5",
      "Xây nền 600 từ vựng TOEIC cốt lõi qua SM-2 Flashcards",
      "Luyện đọc nhanh email ngắn và thông báo đơn ở Part 7",
    ],
    summary: "Phù hợp xây nền vững chắc và đạt chuẩn đầu ra đại học.",
  },
  650: {
    label: "650+",
    hoursPerWeek: "6 giờ / tuần",
    dailyCards: 20,
    focus: [
      "Tăng độ chính xác Part 3–4 bằng kỹ thuật bắt từ khóa câu hỏi",
      "Xử lý bẫy giới từ, liên từ và thì động từ ở Part 5–6",
      "Luyện tốc độ Split-Pane Reading cho đoạn đơn và đoạn đôi Part 7",
    ],
    summary: "Cân bằng Listening & Reading để bứt phá ngưỡng trung cấp.",
  },
  750: {
    label: "750+",
    hoursPerWeek: "7–8 giờ / tuần",
    dailyCards: 25,
    focus: [
      "Khắc phục câu trả lời gián tiếp Part 2 và mục đích người nói Part 4",
      "Tối ưu thời gian Part 5 dưới 25 giây/câu để dành thời gian cho Part 7",
      "Kết hợp AI Tutor + Hybrid RAG phân tích sâu các câu suy luận",
    ],
    summary: "Lộ trình chuyên sâu giúp làm chủ đề thi và giảm tối đa lỗi sai lặp lại.",
  },
  850: {
    label: "850+",
    hoursPerWeek: "9–10 giờ / tuần",
    dailyCards: 30,
    focus: [
      "Đạt độ chính xác >90% ở Listening và làm chủ bài đọc ba (Triple Passages)",
      "Phân tích paraphrase nâng cao và collocation thương mại ở Part 6–7",
      "Thi thử full-test định kỳ theo dõi suy giảm độ thành thạo trên Mastery Engine",
    ],
    summary: "Tối ưu từng điểm số cuối cùng cho mục tiêu TOEIC nâng cao.",
  },
};

const LEVELS = [
  { value: "BEGINNER", label: "Mới bắt đầu (< 450)" },
  { value: "INTERMEDIATE", label: "Trung cấp (450 – 650)" },
  { value: "UPPER_INTERMEDIATE", label: "Khá (650 – 750)" },
  { value: "ADVANCED", label: "Nâng cao (> 750)" },
];

function evaluatePasswordStrength(pw: string): { score: number; label: string; color: string } {
  if (!pw) return { score: 0, label: "", color: "bg-slate-200" };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { score: 1, label: "Yếu", color: "bg-wrong" };
  if (score === 2) return { score: 2, label: "Trung bình", color: "bg-warning" };
  if (score === 3) return { score: 3, label: "Khá mạnh", color: "bg-primary" };
  return { score: 4, label: "Mạnh", color: "bg-correct" };
}

export default function RegisterPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, setSessionFromAuth } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [targetScore, setTargetScore] = useState<number>(750);
  const [currentLevel, setCurrentLevel] = useState("INTERMEDIATE");
  const [submitting, setSubmitting] = useState(false);
  const [coldStartNotice, setColdStartNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, isLoading, router]);

  const plan = TARGET_PLANS[targetScore];
  const strength = evaluatePasswordStrength(password);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Mật khẩu phải có ít nhất 8 ký tự.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    setSubmitting(true);
    setColdStartNotice(false);
    const coldTimer = window.setTimeout(() => setColdStartNotice(true), 4500);

    try {
      const resp = await registerUser({
        email: email.trim(),
        password,
        fullName: fullName.trim() || undefined,
        targetToeicScore: targetScore,
        currentLevel,
      });
      setSessionFromAuth(resp);
      toast.success("Tạo tài khoản thành công!", {
        description: "Hệ thống đã gửi mã xác thực 6 chữ số qua Resend đến email của bạn.",
      });
      router.push(`/verify-email?email=${encodeURIComponent(resp.user.email)}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể đăng ký. Vui lòng kiểm tra thông tin hoặc kết nối máy chủ."
      );
    } finally {
      window.clearTimeout(coldTimer);
      setSubmitting(false);
      setColdStartNotice(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-canvas lg:grid-cols-2">
      {/* Left Pane: Registration Form */}
      <div className="flex flex-col justify-between bg-surface px-6 py-8 sm:px-12 lg:px-16">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-xs font-bold text-white">
              TP
            </span>
            <span className="text-[15px] font-bold tracking-tight text-slate-950">TOEIC Pilot</span>
          </Link>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              Trang chủ
            </Link>
          </Button>
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Tạo tài khoản học tập
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Chọn mục tiêu TOEIC để thiết lập lộ trình cá nhân hóa và xác thực email qua Resend.
          </p>

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-wrong-soft/80 px-3.5 py-2.5 text-sm text-wrong">
              {error}
            </div>
          )}

          {coldStartNotice && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-warning-soft/80 px-3.5 py-2.5 text-xs text-warning">
              <Clock className="h-4 w-4 shrink-0" />
              <span>Máy chủ Render Free đang khởi động (~25–40 giây), vui lòng giữ nguyên trang...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            <div>
              <label htmlFor="fullName" className="mb-1 block text-sm font-medium text-slate-800">
                Họ và tên
              </label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nguyễn Minh Anh"
                className="h-10 w-full rounded-md border border-border-strong bg-surface px-3.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-800">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ban@example.com"
                className="h-10 w-full rounded-md border border-border-strong bg-surface px-3.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-800">
                Mật khẩu (tối thiểu 8 ký tự)
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-10 w-full rounded-md border border-border-strong bg-surface pr-10 pl-3.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {password && (
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="grid flex-1 grid-cols-4 gap-1">
                    {[1, 2, 3, 4].map((bar) => (
                      <span
                        key={bar}
                        className={cn(
                          "h-1 rounded-full transition-colors",
                          bar <= strength.score ? strength.color : "bg-slate-200"
                        )}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] font-medium text-slate-500">{strength.label}</span>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1 block text-sm font-medium text-slate-800"
              >
                Xác nhận mật khẩu
              </label>
              <input
                id="confirmPassword"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu"
                className={cn(
                  "h-10 w-full rounded-md border bg-surface px-3.5 text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2",
                  confirmPassword && confirmPassword !== password
                    ? "border-wrong focus:border-wrong focus:ring-wrong/20"
                    : "border-border-strong focus:border-primary focus:ring-primary/20"
                )}
              />
            </div>

            <div>
              <span className="mb-1 block text-sm font-medium text-slate-800">Mục tiêu TOEIC</span>
              <div className="grid grid-cols-4 gap-2">
                {[550, 650, 750, 850].map((score) => (
                  <button
                    key={score}
                    type="button"
                    onClick={() => setTargetScore(score)}
                    className={cn(
                      "tabular-nums cursor-pointer rounded-md border py-2 text-sm font-semibold transition-colors",
                      targetScore === score
                        ? "border-primary bg-primary-soft text-primary"
                        : "border-border bg-canvas text-slate-700 hover:border-border-strong"
                    )}
                  >
                    {score}+
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="level" className="mb-1 block text-sm font-medium text-slate-800">
                Trình độ hiện tại
              </label>
              <select
                id="level"
                value={currentLevel}
                onChange={(e) => setCurrentLevel(e.target.value)}
                className="h-10 w-full rounded-md border border-border-strong bg-surface px-3 text-sm text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                {LEVELS.map((lv) => (
                  <option key={lv.value} value={lv.value}>
                    {lv.label}
                  </option>
                ))}
              </select>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang tạo tài khoản...
                </>
              ) : (
                "Đăng ký & Gửi mã xác thực"
              )}
            </Button>
          </form>

          <div className="mt-5 border-t border-border pt-4 text-sm text-slate-600">
            Đã có tài khoản?{" "}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Đăng nhập ngay
            </Link>
          </div>
        </div>

        <p className="inline-flex items-center gap-1.5 text-xs text-slate-400">
          <MailCheck className="h-3.5 w-3.5" />
          Email xác thực được gửi qua Resend Email API.
        </p>
      </div>

      {/* Right Pane: Dynamic Personalized Roadmap Preview */}
      <div className="hidden flex-col justify-center border-l border-border bg-canvas px-12 py-12 lg:flex xl:px-16">
        <div className="mx-auto w-full max-w-md rounded-[12px] border border-border bg-surface p-7 shadow-xs">
          <div className="flex items-center justify-between">
            <Badge variant="default" className="gap-1.5">
              <Target className="h-3.5 w-3.5" />
              Lộ trình mục tiêu {plan.label}
            </Badge>
            <span className="tabular-nums text-xs font-semibold text-ai">{plan.hoursPerWeek}</span>
          </div>

          <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-950">
            Kế hoạch chinh phục TOEIC {plan.label}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{plan.summary}</p>

          <div className="mt-5 grid grid-cols-2 gap-3 rounded-lg border border-border bg-canvas p-3.5">
            <div>
              <div className="text-[11px] font-medium text-slate-500">Thời lượng đề xuất</div>
              <div className="tabular-nums mt-0.5 text-sm font-bold text-slate-900">
                {plan.hoursPerWeek}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-500">Flashcard SM-2 / ngày</div>
              <div className="tabular-nums mt-0.5 text-sm font-bold text-primary">
                {plan.dailyCards} thẻ
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-2.5">
            <div className="text-xs font-semibold text-slate-500">Trọng tâm ưu tiên</div>
            {plan.focus.map((item) => (
              <div key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-correct" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
