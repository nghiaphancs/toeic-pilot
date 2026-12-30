"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  KeyRound,
  Loader2,
  MailWarning,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  changeUserPassword,
  resendVerificationEmail,
  updateUserProfile,
} from "@/lib/api";
import { cn } from "@/lib/utils";

const LEVELS = [
  { value: "BEGINNER", label: "Mới bắt đầu (< 450)" },
  { value: "INTERMEDIATE", label: "Trung cấp (450 – 650)" },
  { value: "UPPER_INTERMEDIATE", label: "Khá (650 – 750)" },
  { value: "ADVANCED", label: "Nâng cao (> 750)" },
];

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, setUserProfile, logout } = useAuth();

  const [fullName, setFullName] = useState("");
  const [targetScore, setTargetScore] = useState<number>(750);
  const [currentLevel, setCurrentLevel] = useState("INTERMEDIATE");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [sendingVerify, setSendingVerify] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login?next=/profile");
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || "");
      setTargetScore(user.targetToeicScore || 750);
      setCurrentLevel(user.currentLevel || "INTERMEDIATE");
    }
  }, [user]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updated = await updateUserProfile({
        fullName: fullName.trim(),
        targetToeicScore: targetScore,
        currentLevel,
      });
      setUserProfile(updated);
      toast.success("Đã cập nhật hồ sơ học tập!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cập nhật hồ sơ thất bại.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error("Mật khẩu mới phải có ít nhất 8 ký tự.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      toast.error("Mật khẩu mới xác nhận không khớp.");
      return;
    }
    setSavingPassword(true);
    try {
      await changeUserPassword({ currentPassword, newPassword });
      toast.success("Đổi mật khẩu thành công!", {
        description: "Vui lòng đăng nhập lại bằng mật khẩu mới.",
      });
      await logout();
      router.push("/login");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Đổi mật khẩu thất bại.");
    } finally {
      setSavingPassword(false);
    }
  };

  const handleQuickResend = async () => {
    if (!user?.email || sendingVerify) return;
    setSendingVerify(true);
    try {
      const res = await resendVerificationEmail(user.email);
      toast.info(res.sent ? "Đã gửi mã xác thực 6 số qua Resend!" : res.message);
      router.push(`/verify-email?email=${encodeURIComponent(user.email)}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Không thể gửi mã xác thực.");
    } finally {
      setSendingVerify(false);
    }
  };

  if (isLoading || !user) {
    return (
      <AppShell>
        <div className="flex min-h-[300px] items-center justify-center text-sm text-slate-500">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Đang tải thông tin tài khoản...
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-slate-950">Hồ sơ &amp; Bảo mật</h1>
          <p className="mt-1 text-sm text-slate-600">
            Quản lý mục tiêu điểm TOEIC, xác thực email qua Resend và bảo mật tài khoản.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            {user.role}
          </Badge>
          {user.emailVerified ? (
            <Badge variant="success" className="gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Email đã xác thực
            </Badge>
          ) : (
            <Badge variant="warning" className="gap-1">
              <MailWarning className="h-3.5 w-3.5" />
              Chưa xác thực email
            </Badge>
          )}
        </div>
      </div>

      {/* Email Verification Alert Banner */}
      {!user.emailVerified && (
        <div className="mb-6 flex flex-col items-start justify-between gap-3 rounded-[10px] border border-amber-200 bg-warning-soft/75 p-4 sm:flex-row sm:items-center">
          <div className="text-sm text-amber-950">
            <div className="font-semibold">Email {user.email} chưa được xác thực</div>
            <p className="mt-0.5 text-xs text-amber-900/80">
              Xác thực email qua Resend để bảo vệ tài khoản và nhận nhắc lịch ôn tập.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" asChild>
              <Link href={`/verify-email?email=${encodeURIComponent(user.email)}`}>Nhập mã OTP</Link>
            </Button>
            <Button size="sm" disabled={sendingVerify} onClick={handleQuickResend}>
              {sendingVerify ? "Đang gửi..." : "Gửi mã xác thực"}
            </Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Profile Form */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserIcon className="h-4 w-4 text-primary" />
              Thông tin học tập
            </CardTitle>
            <CardDescription>
              Mục tiêu điểm TOEIC được dùng để tính tiến độ trên Dashboard và lộ trình ôn luyện.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-500">Email</label>
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="h-10 w-full cursor-not-allowed rounded-md border border-border bg-subtle px-3.5 text-sm text-slate-500"
                />
              </div>

              <div>
                <label htmlFor="profName" className="mb-1 block text-sm font-medium text-slate-800">
                  Họ và tên
                </label>
                <input
                  id="profName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-10 w-full rounded-md border border-border-strong bg-surface px-3.5 text-sm text-slate-950 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-sm font-medium text-slate-800">
                  Mục tiêu TOEIC
                </span>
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
                <label htmlFor="profLevel" className="mb-1 block text-sm font-medium text-slate-800">
                  Trình độ hiện tại
                </label>
                <select
                  id="profLevel"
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

              <Button type="submit" disabled={savingProfile}>
                {savingProfile ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Đang lưu...
                  </>
                ) : (
                  "Lưu thay đổi"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Change Password Form */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-ai" />
              Đổi mật khẩu
            </CardTitle>
            <CardDescription>
              Sau khi đổi mật khẩu, toàn bộ phiên đăng nhập cũ sẽ tự động bị thu hồi.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleChangePassword} className="space-y-3.5">
              <div>
                <label htmlFor="currPw" className="mb-1 block text-sm font-medium text-slate-800">
                  Mật khẩu hiện tại
                </label>
                <input
                  id="currPw"
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="h-10 w-full rounded-md border border-border-strong bg-surface px-3.5 text-sm text-slate-950 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label htmlFor="newPw" className="mb-1 block text-sm font-medium text-slate-800">
                  Mật khẩu mới (≥ 8 ký tự)
                </label>
                <input
                  id="newPw"
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="h-10 w-full rounded-md border border-border-strong bg-surface px-3.5 text-sm text-slate-950 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label htmlFor="confirmNewPw" className="mb-1 block text-sm font-medium text-slate-800">
                  Xác nhận mật khẩu mới
                </label>
                <input
                  id="confirmNewPw"
                  type="password"
                  required
                  minLength={8}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="h-10 w-full rounded-md border border-border-strong bg-surface px-3.5 text-sm text-slate-950 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <Button type="submit" variant="ai" className="w-full" disabled={savingPassword}>
                {savingPassword ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Đang cập nhật...
                  </>
                ) : (
                  "Cập nhật mật khẩu"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

