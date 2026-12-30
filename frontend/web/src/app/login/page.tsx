"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  BookOpen,
  Eye,
  EyeOff,
  Layers,
  Loader2,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { loginUser } from "@/lib/api";
import { saveAuthSession } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError("Vui lòng nhập đầy đủ email và mật khẩu.");
      return;
    }

    setSubmitting(true);
    try {
      const resp = await loginUser({ email: email.trim(), password });
      saveAuthSession(resp);
      toast.success(`Chào mừng trở lại, ${resp.user.fullName || resp.user.email}!`);
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể đăng nhập. Hãy kiểm tra lại email/mật khẩu hoặc kết nối backend."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-canvas lg:grid-cols-2">
      {/* Left Pane: Login Form */}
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

        <div className="mx-auto my-auto w-full max-w-md py-10">
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Đăng nhập vào phòng học
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Tiếp tục lộ trình luyện đề TOEIC, đồng bộ thẻ SM-2 và kho tài liệu RAG cá nhân của bạn.
          </p>

          {error && (
            <div className="mt-5 rounded-lg border border-red-200 bg-wrong-soft/80 px-3.5 py-2.5 text-sm text-wrong">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-800">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ban@example.com"
                className="h-11 w-full rounded-md border border-border-strong bg-surface px-3.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-800">
                Mật khẩu
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-md border border-border-strong bg-surface pr-10 pl-3.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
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
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang xác thực...
                </>
              ) : (
                "Đăng nhập"
              )}
            </Button>
          </form>

          <div className="mt-6 flex flex-col gap-2.5 border-t border-border pt-5 text-sm text-slate-600">
            <div>
              Chưa có tài khoản?{" "}
              <Link href="/register" className="font-semibold text-primary hover:underline">
                Tạo tài khoản miễn phí
              </Link>
            </div>
            <div>
              Muốn xem thử trước?{" "}
              <Link href="/dashboard" className="font-medium text-slate-800 underline underline-offset-4 hover:text-primary">
                Vào Dashboard chế độ khách
              </Link>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-400">
          Xác thực bảo mật JWT RS256 qua TOEIC Pilot Identity Service.
        </p>
      </div>

      {/* Right Pane: Studio Summary */}
      <div className="hidden flex-col justify-center border-l border-border bg-canvas px-12 py-12 lg:flex xl:px-16">
        <div className="mx-auto max-w-md space-y-6">
          <Badge variant="ai">Precision Study Studio</Badge>
          <h2 className="text-3xl font-bold tracking-tight text-slate-950">
            Mọi dữ liệu luyện tập được đồng bộ theo từng dạng lỗi TOEIC
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            Khi đăng nhập, hệ thống lưu lịch sử làm bài Part 1–7, cập nhật biểu đồ Mastery Engine và
            tự động nhắc lịch ôn Flashcard SM-2 đúng thời điểm bạn sắp quên.
          </p>

          <div className="space-y-3 pt-2">
            {[
              {
                icon: BookOpen,
                title: "Exam Player Split-Pane",
                desc: "Chấm điểm tự động thang 5–495 kèm phân tích lỗi từng câu.",
              },
              {
                icon: Layers,
                title: "Flashcard SM-2 cá nhân hóa",
                desc: "Lưu từ vựng sai trong bài thi thành thẻ ôn lặp lại ngắt quãng.",
              },
              {
                icon: Sparkles,
                title: "AI Tutor & Hybrid RAG",
                desc: "Giải thích có nguồn trích dẫn trực tiếp từ file PDF/DOCX của bạn.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-[10px] border border-border bg-surface p-4"
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{item.title}</div>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

