"use client";

import { useRef, useState } from "react";
import {
  CheckCircle2,
  FileText,
  Loader2,
  Search,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { searchRagDocuments, uploadRagDocument } from "@/lib/api";
import { cn } from "@/lib/utils";

interface UploadedDocItem {
  filename: string;
  chunkCount: number;
  status: string;
}

export default function DocumentsPage() {
  const { user } = useAuth();
  const activeUserId = user?.id ?? "demo-learner-1";
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDocItem[]>([]);

  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchResults, setSearchResults] = useState<Array<Record<string, unknown>>>([]);

  const handleFileSelect = (selected: File | null) => {
    if (!selected) return;
    if (selected.size > 20 * 1024 * 1024) {
      toast.error("Tệp vượt quá giới hạn 20 MB.");
      return;
    }
    setFile(selected);
  };

  const handleUpload = async () => {
    if (!file || uploading) return;
    setUploading(true);
    try {
      const res = await uploadRagDocument(activeUserId, file);
      const item: UploadedDocItem = {
        filename: String(res.filename ?? file.name),
        chunkCount: Number(res.chunk_count ?? 0),
        status: String(res.status ?? "COMPLETED"),
      };
      setUploadedDocs((prev) => [item, ...prev]);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      toast.success(`Đã lập chỉ mục ${item.filename}`, {
        description: `${item.chunkCount} chunks · Trạng thái ${item.status}`,
      });
    } catch (err) {
      toast.error("Tải lên thất bại", {
        description: err instanceof Error ? err.message : "Không kết nối được RAG service.",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSearch = async () => {
    if (!query.trim() || searching) return;
    setSearching(true);
    setHasSearched(true);
    try {
      const res = await searchRagDocuments(activeUserId, query.trim());
      setSearchResults((res.results as Array<Record<string, unknown>>) || []);
    } catch (err) {
      toast.error("Tìm kiếm thất bại", {
        description: err instanceof Error ? err.message : "Không kết nối được RAG service.",
      });
    } finally {
      setSearching(false);
    }
  };

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-[26px] font-bold tracking-tight text-slate-950">
          Kho tài liệu cá nhân (Hybrid RAG)
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Tải lên tài liệu ôn thi (PDF, DOCX, TXT, PPTX ≤ 20 MB) để hệ thống lập chỉ mục kép (pgvector + FTS) và trích dẫn chính xác trong AI Tutor.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Upload Dropzone & Indexed List */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Tải lên &amp; lập chỉ mục</CardTitle>
            <CardDescription>
              Hệ thống kiểm tra định dạng thực (magic bytes) và tách đoạn tự động.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                handleFileSelect(e.dataTransfer.files?.[0] ?? null);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-5 py-8 text-center transition-colors",
                dragging
                  ? "border-primary bg-primary-soft/60"
                  : "border-border-strong bg-canvas/70 hover:border-primary/60 hover:bg-primary-soft/25"
              )}
            >
              <UploadCloud className="h-8 w-8 text-primary" />
              <p className="mt-2.5 text-sm font-semibold text-slate-900">
                Kéo thả tệp vào đây hoặc bấm để chọn
              </p>
              <p className="mt-1 text-xs text-slate-500">Hỗ trợ PDF, DOCX, TXT, PPTX · Tối đa 20 MB</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt,.pptx"
                onChange={(e) => handleFileSelect(e.target.files?.[0] ?? null)}
                className="hidden"
              />
            </div>

            {file && (
              <div className="flex items-center justify-between rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm">
                <div className="flex min-w-0 items-center gap-2.5">
                  <FileText className="h-4 w-4 shrink-0 text-primary" />
                  <div className="min-w-0">
                    <div className="truncate font-medium text-slate-900">{file.name}</div>
                    <div className="tabular-nums text-xs text-slate-500">
                      {(file.size / 1024).toFixed(1)} KB
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  aria-label="Xóa tệp đã chọn"
                  className="cursor-pointer rounded p-1 text-slate-400 hover:bg-subtle hover:text-wrong"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}

            <Button className="w-full" disabled={!file || uploading} onClick={handleUpload}>
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang lập chỉ mục...
                </>
              ) : (
                "Tải lên & Lập chỉ mục"
              )}
            </Button>

            {uploadedDocs.length > 0 && (
              <div className="space-y-2 border-t border-border pt-4">
                <div className="text-xs font-semibold text-slate-500">Tài liệu vừa lập chỉ mục</div>
                {uploadedDocs.map((doc, i) => (
                  <div
                    key={`${doc.filename}-${i}`}
                    className="flex items-center justify-between rounded-lg border border-green-200/80 bg-correct-soft/50 px-3 py-2 text-xs"
                  >
                    <span className="flex items-center gap-2 truncate font-medium text-slate-900">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-correct" />
                      <span className="truncate">{doc.filename}</span>
                    </span>
                    <Badge variant="success" className="tabular-nums shrink-0">
                      {doc.chunkCount} chunks
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right: Hybrid RRF Search */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Tìm kiếm Hybrid RRF</CardTitle>
            <CardDescription>
              Kết hợp tìm kiếm từ khóa và ngữ nghĩa (Reciprocal Rank Fusion) trên toàn bộ tài liệu đã tải lên.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  placeholder="Tìm quy tắc ngữ pháp, cấu trúc câu hoặc từ vựng..."
                  className="h-10 w-full rounded-lg border border-border-strong bg-surface pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-ai focus:outline-none focus:ring-2 focus:ring-ai/20"
                />
              </div>
              <Button variant="ai" disabled={searching || !query.trim()} onClick={handleSearch}>
                {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : "Tìm kiếm"}
              </Button>
            </div>

            <div className="mt-5 space-y-3">
              {searchResults.length > 0 ? (
                searchResults.map((hit, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-border bg-canvas/70 p-4 transition-colors hover:border-ai/40"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <Badge variant="default" className="gap-1">
                        <FileText className="h-3 w-3" />
                        {String(hit.source_ref ?? `Chunk #${idx + 1}`)}
                      </Badge>
                      <span className="tabular-nums text-xs font-medium text-slate-500">
                        RRF: {String(hit.score ?? "—")}
                      </span>
                    </div>
                    <p className="reading-passage text-sm leading-relaxed text-slate-800">
                      {String(hit.content ?? "")}
                    </p>
                  </div>
                ))
              ) : (
                <div className="rounded-lg border border-dashed border-border bg-canvas/50 px-5 py-10 text-center text-sm text-slate-500">
                  {hasSearched
                    ? "Không tìm thấy đoạn văn phù hợp. Hãy thử từ khóa khác hoặc tải thêm tài liệu."
                    : "Nhập từ khóa ở trên để kiểm tra khả năng truy xuất Hybrid RAG trên tài liệu của bạn."}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
