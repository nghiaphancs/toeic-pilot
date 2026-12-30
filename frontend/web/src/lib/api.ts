export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
export const AI_DIRECT_URL = process.env.NEXT_PUBLIC_AI_URL || "http://localhost:8084";

export interface AuthUser {
  id: string;
  email: string;
  role: string;
  enabled: boolean;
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

export interface TutorSseEvent {
  event: string;
  data: Record<string, unknown>;
}

async function extractErrorMessage(resp: Response, fallback: string): Promise<string> {
  try {
    const body = await resp.json();
    if (typeof body?.message === "string" && body.message) return body.message;
    if (typeof body?.detail === "string" && body.detail) return body.detail;
    if (typeof body?.error === "string" && body.error) return body.error;
  } catch {
    // ignore JSON parse errors
  }
  return `${fallback} (${resp.status})`;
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

export async function streamTutorChat(
  params: { userId: string; sessionId: string; message: string; useRag?: boolean },
  onEvent: (evt: TutorSseEvent) => void
): Promise<void> {
  const endpoint = `${API_BASE_URL}/api/v1/ai/tutor/stream`;
  const resp = await fetch(endpoint, {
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
  const resp = await fetch(`${API_BASE_URL}/api/v1/documents/upload`, {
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
  const resp = await fetch(`${API_BASE_URL}/api/v1/documents/search`, {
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
  const resp = await fetch(`${API_BASE_URL}/api/v1/ai/quiz/generate`, {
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
