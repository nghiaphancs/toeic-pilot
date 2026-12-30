import {
  clearAuthSession,
  loadAuthSession,
  saveAuthSession,
} from "@/lib/auth";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
export const AI_DIRECT_URL = process.env.NEXT_PUBLIC_AI_URL || "http://localhost:8084";

export interface AuthUser {
  id: string;
  email: string;
  role: string;
  enabled: boolean;
  emailVerified: boolean;
  fullName: string | null;
  targetToeicScore: number | null;
  currentLevel: string | null;
}

export interface AuthResponse {
  tokenType: string;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: AuthUser;
}

export interface VerificationDispatchResponse {
  sent: boolean;
  message: string;
}

export interface TutorSseEvent {
  event: string;
  data: Record<string, unknown>;
}

function translateApiError(status: number, rawMessage?: string): string {
  const msg = (rawMessage || "").toLowerCase();
  if (status === 409 || msg.includes("already registered")) {
    return "Email này đã được đăng ký. Vui lòng đăng nhập hoặc dùng email khác.";
  }
  if (status === 401 || msg.includes("invalid credentials")) {
    return "Email hoặc mật khẩu không chính xác.";
  }
  if (status === 403 || msg.includes("disabled")) {
    return "Tài khoản hiện đang bị tạm khóa.";
  }
  if (status === 429 || msg.includes("wait 60 seconds")) {
    return "Vui lòng đợi 60 giây trước khi yêu cầu gửi lại mã xác thực.";
  }
  if (msg.includes("expired")) {
    return "Mã xác thực đã hết hạn. Hãy bấm gửi lại mã mới.";
  }
  if (msg.includes("already used")) {
    return "Mã xác thực này đã được sử dụng.";
  }
  if (msg.includes("invalid verification code")) {
    return "Mã xác thực 6 chữ số không đúng. Vui lòng kiểm tra lại email.";
  }
  if (msg.includes("current password is incorrect")) {
    return "Mật khẩu hiện tại không đúng.";
  }
  if (rawMessage && rawMessage.trim()) {
    return rawMessage;
  }
  return `Yêu cầu thất bại (mã lỗi ${status}).`;
}

async function extractErrorMessage(resp: Response, fallback: string): Promise<string> {
  try {
    const body = await resp.json();
    const raw =
      (typeof body?.message === "string" && body.message) ||
      (typeof body?.detail === "string" && body.detail) ||
      (typeof body?.error === "string" && body.error) ||
      "";
    return translateApiError(resp.status, raw || fallback);
  } catch {
    return translateApiError(resp.status, fallback);
  }
}

let refreshInFlight: Promise<AuthResponse | null> | null = null;

export async function refreshAuthToken(refreshToken: string): Promise<AuthResponse | null> {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    try {
      const resp = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
      if (!resp.ok) {
        clearAuthSession();
        return null;
      }
      const data = (await resp.json()) as AuthResponse;
      saveAuthSession(data);
      return data;
    } catch {
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

/**
 * Authenticated fetch wrapper: injects Bearer token and automatically rotates
 * refresh token once on 401 Unauthorized.
 */
export async function authFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const url = path.startsWith("http") ? path : `${API_BASE_URL}${path}`;
  const session = loadAuthSession();
  const headers = new Headers(init.headers);
  if (session?.accessToken) {
    headers.set("Authorization", `Bearer ${session.accessToken}`);
  }

  let resp = await fetch(url, { ...init, headers });

  if (resp.status === 401 && session?.refreshToken) {
    const rotated = await refreshAuthToken(session.refreshToken);
    if (rotated?.accessToken) {
      headers.set("Authorization", `Bearer ${rotated.accessToken}`);
      resp = await fetch(url, { ...init, headers });
    }
  }

  return resp;
}

export async function loginUser(params: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const resp = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!resp.ok) {
    throw new Error(await extractErrorMessage(resp, "Đăng nhập thất bại"));
  }
  return resp.json();
}

export async function registerUser(params: {
  email: string;
  password: string;
  fullName?: string;
  targetToeicScore?: number;
  currentLevel?: string;
}): Promise<AuthResponse> {
  const resp = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!resp.ok) {
    throw new Error(await extractErrorMessage(resp, "Đăng ký thất bại"));
  }
  return resp.json();
}

export async function logoutUser(refreshToken: string): Promise<void> {
  await fetch(`${API_BASE_URL}/api/v1/auth/logout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  }).catch(() => undefined);
}

export async function verifyEmailCode(params: {
  email: string;
  code: string;
}): Promise<AuthUser> {
  const resp = await fetch(`${API_BASE_URL}/api/v1/auth/verify-email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!resp.ok) {
    throw new Error(await extractErrorMessage(resp, "Xác thực email thất bại"));
  }
  return resp.json();
}

export async function resendVerificationEmail(
  email: string
): Promise<VerificationDispatchResponse> {
  const resp = await fetch(`${API_BASE_URL}/api/v1/auth/resend-verification`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  if (!resp.ok) {
    throw new Error(await extractErrorMessage(resp, "Không thể gửi lại mã xác thực"));
  }
  return resp.json();
}

export async function getCurrentUser(): Promise<AuthUser> {
  const resp = await authFetch("/api/v1/users/me", { method: "GET" });
  if (!resp.ok) {
    throw new Error(await extractErrorMessage(resp, "Không thể tải hồ sơ người dùng"));
  }
  return resp.json();
}

export async function updateUserProfile(params: {
  fullName?: string;
  targetToeicScore?: number;
  currentLevel?: string;
}): Promise<AuthUser> {
  const resp = await authFetch("/api/v1/users/me", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!resp.ok) {
    throw new Error(await extractErrorMessage(resp, "Cập nhật hồ sơ thất bại"));
  }
  return resp.json();
}

export async function changeUserPassword(params: {
  currentPassword: string;
  newPassword: string;
}): Promise<void> {
  const resp = await authFetch("/api/v1/users/me/password", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!resp.ok) {
    throw new Error(await extractErrorMessage(resp, "Đổi mật khẩu thất bại"));
  }
}

export async function streamTutorChat(
  params: { userId: string; sessionId: string; message: string; useRag?: boolean },
  onEvent: (evt: TutorSseEvent) => void
): Promise<void> {
  const resp = await authFetch("/api/v1/ai/tutor/stream", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_id: params.userId,
      session_id: params.sessionId,
      message: params.message,
      use_rag: params.useRag ?? true,
    }),
  });

  if (!resp.ok || !resp.body) {
    throw new Error(`AI Tutor stream failed (${resp.status})`);
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const blocks = buffer.split("\n\n");
    buffer = blocks.pop() ?? "";

    for (const block of blocks) {
      let eventName = "message";
      let dataStr = "";
      for (const line of block.split("\n")) {
        if (line.startsWith("event:")) eventName = line.slice(6).trim();
        else if (line.startsWith("data:")) dataStr += line.slice(5).trim();
      }
      if (dataStr) {
        try {
          onEvent({ event: eventName, data: JSON.parse(dataStr) });
        } catch {
          onEvent({ event: eventName, data: { raw: dataStr } });
        }
      }
    }
  }
}

export async function uploadRagDocument(
  userId: string,
  file: File
): Promise<Record<string, unknown>> {
  const form = new FormData();
  form.append("user_id", userId);
  form.append("file", file);
  const resp = await authFetch("/api/v1/documents/upload", {
    method: "POST",
    body: form,
  });
  if (!resp.ok) {
    const detail = await resp.text();
    throw new Error(detail || `Upload failed (${resp.status})`);
  }
  return resp.json();
}

export async function searchRagDocuments(
  userId: string,
  query: string
): Promise<Record<string, unknown>> {
  const resp = await authFetch("/api/v1/documents/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: userId, query, top_k: 5 }),
  });
  if (!resp.ok) {
    throw new Error(`Search failed (${resp.status})`);
  }
  return resp.json();
}

export async function generateAiQuizDraft(params: {
  toeicPart: number;
  targetSkillTags: string[];
  questionCount: number;
}): Promise<Record<string, unknown>> {
  const resp = await authFetch("/api/v1/ai/quiz/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      toeic_part: params.toeicPart,
      target_skill_tags: params.targetSkillTags,
      question_count: params.questionCount,
    }),
  });
  if (!resp.ok) {
    throw new Error(`Quiz generation failed (${resp.status})`);
  }
  return resp.json();
}
