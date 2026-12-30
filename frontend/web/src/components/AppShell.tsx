"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/exam", label: "Exam Player" },
  { href: "/flashcards", label: "Flashcards SM-2" },
  { href: "/tutor", label: "AI Tutor" },
  { href: "/documents", label: "Documents RAG" },
  { href: "/admin", label: "Admin Console" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "4px 10px 16px",
            fontWeight: 700,
            fontSize: 16,
            color: "var(--text-primary)",
          }}
        >
          <span
            style={{
              width: 28,
              height: 28,
              borderRadius: 6,
              background: "var(--brand-primary)",
              color: "#fff",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            TP
          </span>
          <span>TOEIC Pilot</span>
        </Link>

        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link key={item.href} href={item.href} className={`app-nav-link${active ? " active" : ""}`}>
              <span>{item.label}</span>
              {item.href === "/tutor" && <span className="pill pill-ai">SSE</span>}
            </Link>
          );
        })}
      </aside>

      <main className="app-main">{children}</main>
    </div>
  );
}

