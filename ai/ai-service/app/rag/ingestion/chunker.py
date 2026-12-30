from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

MAX_UPLOAD_BYTES = 20 * 1024 * 1024  # 20 MB per SRS 3.4.2

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt", ".pptx"}

MAGIC_SIGNATURES: dict[str, tuple[bytes, ...]] = {
    ".pdf": (b"%PDF-",),
    ".docx": (b"PK\x03\x04", b"PK\x05\x06"),
    ".pptx": (b"PK\x03\x04", b"PK\x05\x06"),
}


@dataclass(frozen=True)
class DocumentChunk:
    chunk_index: int
    page_number: int
    heading: str | None
    content: str


def validate_upload_file(filename: str, data: bytes) -> str:
    """Fail-closed validation of extension, file size (<= 20 MB), and magic bytes."""
    if not data:
        raise ValueError("Uploaded file is empty")
    if len(data) > MAX_UPLOAD_BYTES:
        raise ValueError(f"File exceeds maximum size of {MAX_UPLOAD_BYTES // (1024 * 1024)} MB")

    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise ValueError(f"Unsupported file type '{ext}'. Allowed: PDF, DOCX, TXT, PPTX")

    if ext in MAGIC_SIGNATURES:
        if not any(data.startswith(sig) for sig in MAGIC_SIGNATURES[ext]):
            raise ValueError(f"File signature does not match declared extension '{ext}'")
    elif ext == ".txt":
        try:
            data.decode("utf-8")
        except UnicodeDecodeError as exc:
            raise ValueError("TXT file must be valid UTF-8 text") from exc

    mime_map = {
        ".pdf": "application/pdf",
        ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        ".txt": "text/plain",
    }
    return mime_map[ext]


def extract_text(filename: str, data: bytes) -> str:
    ext = Path(filename).suffix.lower()
    if ext == ".txt":
        return data.decode("utf-8", errors="replace")
    # Lightweight printable text fallback for binary office/PDF formats without heavy native deps
    return data.decode("utf-8", errors="ignore")


def chunk_text(text: str, *, chunk_size: int = 800, overlap: int = 120) -> list[DocumentChunk]:
    cleaned = " ".join(text.split())
    if not cleaned:
        return []
    if overlap >= chunk_size:
        raise ValueError("overlap must be smaller than chunk_size")

    chunks: list[DocumentChunk] = []
    start = 0
    idx = 0
    step = chunk_size - overlap
    while start < len(cleaned):
        segment = cleaned[start : start + chunk_size].strip()
        if segment:
            chunks.append(
                DocumentChunk(
                    chunk_index=idx,
                    page_number=(idx // 3) + 1,
                    heading=None,
                    content=segment,
                )
            )
            idx += 1
        start += step
    return chunks

