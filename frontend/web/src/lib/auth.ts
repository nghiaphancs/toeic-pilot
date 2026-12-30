"use client";

import { useEffect, useState } from "react";
import type { AuthResponse, AuthUser } from "@/lib/api";

const STORAGE_KEY = "toeic_pilot_auth_session";

export interface StoredAuthSession {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export function saveAuthSession(resp: AuthResponse): StoredAuthSession {
  const session: StoredAuthSession = {
    accessToken: resp.accessToken,
    refreshToken: resp.refreshToken,
    user: resp.user,
  };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    window.dispatchEvent(new Event("toeic-auth-change"));
  }
  return session;
}

export function updateStoredUser(user: AuthUser): void {
  const current = loadAuthSession();
  if (!current || typeof window === "undefined") return;
  const next: StoredAuthSession = { ...current, user };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("toeic-auth-change"));
}

export function loadAuthSession(): StoredAuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredAuthSession;
  } catch {
    return null;
  }
}

export function clearAuthSession(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event("toeic-auth-change"));
  }
}

export function useAuthSession(): StoredAuthSession | null {
  const [session, setSession] = useState<StoredAuthSession | null>(null);

  useEffect(() => {
    const sync = () => setSession(loadAuthSession());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("toeic-auth-change", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("toeic-auth-change", sync);
    };
  }, []);

  return session;
}
