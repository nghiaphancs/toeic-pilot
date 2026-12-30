import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "TOEIC Pilot — Precision Study Studio",
  description: "Adaptive TOEIC Listening & Reading platform powered by Agentic AI, Hybrid RAG, and SM-2",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
