"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  ClipboardCheck,
  FileText,
  Home,
  Layers,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/exam", label: "Exam Player", icon: ClipboardCheck },
  { href: "/flashcards", label: "Flashcards SM-2", icon: Layers },
  { href: "/tutor", label: "AI Tutor", icon: Sparkles, badge: "SSE" },
  { href: "/documents", label: "Documents RAG", icon: FileText },
  { href: "/admin", label: "Admin Console", icon: ShieldCheck },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { session, user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
  };

  const renderNavLinks = (isCollapsed: boolean, onNavigate?: () => void) => (
    <nav className="flex flex-1 flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            title={isCollapsed ? item.label : undefined}
            className={cn(
              "group flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary-soft text-primary font-semibold"
                : "text-slate-600 hover:bg-subtle hover:text-slate-950",
              isCollapsed && "justify-center px-2"
            )}
          >
            <span className="flex items-center gap-2.5 truncate">
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  active ? "text-primary" : "text-slate-500 group-hover:text-slate-900"
                )}
              />
              {!isCollapsed && <span className="truncate">{item.label}</span>}
            </span>
            {!isCollapsed && item.badge && (
              <Badge variant="ai" className="px-2 py-0 text-[10px]">
                {item.badge}
              </Badge>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-canvas text-foreground">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-surface transition-[width] duration-200 lg:flex",
          collapsed ? "w-[72px]" : "w-60"
        )}
      >
        {/* Brand Header */}
        <div
          className={cn(
            "flex h-16 items-center border-b border-border/80 px-4",
            collapsed ? "justify-center" : "justify-between"
          )}
        >
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold tracking-tight text-white">
              TP
            </span>
            {!collapsed && (
              <span className="truncate text-[15px] font-bold tracking-tight text-slate-950">
                TOEIC Pilot
              </span>
            )}
          </Link>
          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Thu gọn thanh điều hướng"
              className="cursor-pointer rounded-md p-1.5 text-slate-400 transition-colors hover:bg-subtle hover:text-slate-700"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <div className="flex flex-1 flex-col justify-between p-3">
          {renderNavLinks(collapsed)}

          <div className="space-y-2 border-t border-border/80 pt-3">
            {collapsed ? (
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                aria-label="Mở rộng thanh điều hướng"
                className="flex w-full cursor-pointer items-center justify-center rounded-md p-2 text-slate-500 transition-colors hover:bg-subtle hover:text-slate-900"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            ) : (
              <>
                <Link
                  href={session ? "/profile" : "/login"}
                  className="block rounded-lg border border-border bg-canvas px-3 py-2.5 transition-colors hover:border-primary/50"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
                    <span className="truncate">
                      {user?.fullName || user?.email || "Mục tiêu TOEIC"}
                    </span>
                    <span className="tabular-nums shrink-0 text-primary">
                      {user?.targetToeicScore ? `${user.targetToeicScore}+` : "750+"}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500">
                    {user
                      ? user.emailVerified
                        ? "Đã xác thực · Mở hồ sơ"
                        : "Chưa xác thực · Mở hồ sơ"
                      : "Chế độ khách · Study Studio"}
                  </p>
                </Link>

                {session ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-subtle hover:text-wrong"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Đăng xuất</span>
                  </button>
                ) : (
                  <Link
                    href="/login"
                    className="flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary-soft"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>Đăng nhập / Đăng ký</span>
                  </Link>
                )}

                <Link
                  href="/"
                  className="flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-subtle hover:text-slate-900"
                >
                  <Home className="h-3.5 w-3.5" />
                  <span>Về trang chủ</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Header + Drawer */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-surface/90 px-4 backdrop-blur-md lg:hidden">
          <Link href="/" className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-primary text-xs font-bold text-white">
              TP
            </span>
            <span className="text-sm font-bold text-slate-950">TOEIC Pilot</span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen(true)}
            aria-label="Mở menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </header>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-950/30 backdrop-blur-[1px]"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative z-10 flex w-64 max-w-[80vw] flex-col border-r border-border bg-surface p-4 shadow-xl">
              <div className="mb-4 flex items-center justify-between">
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 font-bold text-slate-950"
                >
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-primary text-xs font-bold text-white">
                    TP
                  </span>
                  <span>TOEIC Pilot</span>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Đóng menu"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              {renderNavLinks(false, () => setMobileOpen(false))}
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-7">{children}</main>
      </div>
    </div>
  );
}
