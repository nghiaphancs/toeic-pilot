"use client";

import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { searchRagDocuments, uploadRagDocument } from "@/lib/api";

export default function DocumentsPage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploadResult, setUploadResult] = useState<Record<string, unknown> | null>(null);
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Array<Record<string, unknown>>>([]);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async () => {
    if (!file) return;
    setError(null);
    try {
      const res = await uploadRagDocument("demo-learner-1", file);
      setUploadResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    }
  };

  const handleSearch = async () => {
    if (!query.trim()) return;
    setError(null);
    try {
      const res = await searchRagDocuments("demo-learner-1", query.trim());
      setSearchResults((res.results as Array<Record<string, unknown>>) || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed");
    }
  };

  return (
    <AppShell>
      <h1 style={{ margin: "0 0 6px", fontSize: 26 }}>Personal Knowledge Base (Hybrid RAG)</h1>
      <p style={{ margin: "0 0 20px", color: "var(--text-secondary)", fontSize: 14 }}>
        Upload tài liệu ôn thi (PDF, DOCX, TXT, PPTX ≤ 20 MB) để AI lập chỉ mục kép và trích dẫn khi giải đáp.
      </p>

      {error && (
        <div className="panel" style={{ padding: 12, marginBottom: 16, background: "var(--status-wrong-soft)", color: "var(--status-wrong)", fontSize: 13 }}>
          {error}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 20 }}>
        <div className="panel" style={{ padding: 20 }}>
          <h2 style={{ margin: "0 0 12px", fontSize: 18 }}>1. Upload tài liệu</h2>
          <input
            type="file"
            accept=".pdf,.docx,.txt,.pptx"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            style={{ marginBottom: 14, display: "block" }}
          />
          <button type="button" className="btn btn-primary" disabled={!file} onClick={handleUpload}>
            Tải lên &amp; Lập chỉ mục
          </button>

          {uploadResult && (
            <div style={{ marginTop: 14, padding: 12, borderRadius: 8, background: "var(--status-correct-soft)", fontSize: 13 }}>
              <strong>Đã lập chỉ mục:</strong> {String(uploadResult.filename)} ({String(uploadResult.chunk_count)} chunks ·{" "}
              {String(uploadResult.status)})
            </div>
          )}
        </div>

        <div className="panel" style={{ padding: 20 }}>
          <h2 style={{ margin: "0 0 12px", fontSize: 18 }}>2. Tìm kiếm Hybrid RRF</h2>
          <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm quy tắc ngữ pháp hoặc từ vựng..."
              style={{ flex: 1, padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border-strong)" }}
            />
            <button type="button" className="btn btn-ai" onClick={handleSearch}>
              Tìm kiếm
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {searchResults.map((hit, idx) => (
              <div key={idx} style={{ padding: 12, borderRadius: 8, background: "var(--bg-subtle)", fontSize: 13 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span className="pill pill-brand">{String(hit.source_ref)}</span>
                  <span className="tabular-nums" style={{ color: "var(--text-muted)" }}>RRF: {String(hit.score)}</span>
                </div>
                <p style={{ margin: 0 }}>{String(hit.content)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

