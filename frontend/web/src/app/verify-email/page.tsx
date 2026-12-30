"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2, Loader2, MailCheck, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/AuthProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { resendVerificationEmail, verifyEmailCode } from "@/lib/api";

export default function VerifyEmailPage() {
  const router = useRouter();
  const { user, setUserProfile } = useAuth();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const qEmail = params.get("email") || user?.email || "";
    const qCode = params.get("code") || "";
    if (qEmail) setEmail(qEmail);
    if (qCode) setCode(qCode.replace(/\D/g, "").slice(0, 6));
  }, [user?.email]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => (c > 0 ? c - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleVerify = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanCode = code.replace(/\D/g, "");
    if (!email.trim() || cleanCode.length !== 6) {
      setError("Vui lòng nhập đầy đủ email và mã xác thực 6 chữ số.");
      return;
    }

    setVerifying(true);
    try {
      const updatedUser = await verifyEmailCode({ email: email.trim(), code: cleanCode });
      setUserProfile(updatedUser);
      setVerified(true);
      toast.success("Xác thực email thành công!");
      setTimeout(() => router.push("/dashboard"), 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xác thực email thất bại.");
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim() || resending || cooldown > 0) return;
    setError(null);
    setResending(true);
    try {
      const res = await resendVerificationEmail(email.trim());
      setCooldown(60);
      if (res.sent) {
        toast.success("Đã gửi lại mã xác thực mới qua Resend!");
      } else {
        toast.info(res.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể gửi lại mã xác thực.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-canvas px-4 py-8 sm:px-8">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-xs font-bold text-white">
            TP
          </span>
          <span className="text-[15px] font-bold tracking-tight text-slate-950">TOEIC Pilot</span>
        </Link>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard">
            <ArrowLeft className="h-4 w-4" />
            Vào Dashboard
          </Link>
        </Button>
      </div>

      <div className="mx-auto my-auto w-full max-w-md rounded-[12px] border border-border bg-surface p-7 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
            {verified ? <CheckCircle2 className="h-5 w-5 text-correct" /> : <MailCheck className="h-5 w-5" />}
          </span>
          <Badge variant="ai">Resend Email Verification</Badge>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-950">
          {verified ? "Email đã được xác thực!" : "Xác thực địa chỉ email"}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          {verified
            ? "Tài khoản của bạn đã được kích hoạt đầy đủ. Đang chuyển hướng về Learner Dashboard..."
            : "Nhập mã 6 chữ số được gửi từ TOEIC Pilot qua Resend (có hiệu lực trong 15 phút)."}
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-wrong-soft/80 px-3.5 py-2.5 text-sm text-wrong">
            {error}
          </div>
        )}

        {!verified && (
          <form onSubmit={handleVerify} className="mt-5 space-y-4">
            <div>
              <label htmlFor="verifyEmail" className="mb-1 block text-sm font-medium text-slate-800">
                Email đăng ký
              </label>
              <input
                id="verifyEmail"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ban@example.com"
                className="h-10 w-full rounded-md border border-border-strong bg-surface px-3.5 text-sm text-slate-950 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div>
              <label htmlFor="otpCode" className="mb-1 block text-sm font-medium text-slate-800">
                Mã xác thực 6 chữ số
              </label>
              <input
                id="otpCode"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                className="tabular-nums h-12 w-full rounded-md border border-border-strong bg-surface px-4 text-center text-2xl font-bold tracking-[0.4em] text-primary placeholder:text-slate-300 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={verifying}>
              {verifying ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang xác thực...
                </>
              ) : (
                "Xác nhận mã"
              )}
            </Button>

            <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-slate-500">
              <span>Chưa nhận được email?</span>
              <button
                type="button"
                disabled={resending || cooldown > 0 || !email.trim()}
                onClick={handleResend}
                className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`} />
                {cooldown > 0 ? `Gửi lại sau ${cooldown}s` : "Gửi lại mã"}
              </button>
            </div>
          </form>
        )}
      </div>

      <p className="text-center text-xs text-slate-400">
        Bạn vẫn có thể{" "}
        <Link href="/dashboard" className="underline hover:text-slate-700">
          tiếp tục học ngay
        </Link>{" "}
        và xác thực email sau trong mục Hồ sơ.
      </p>
    </div>
  );
}

