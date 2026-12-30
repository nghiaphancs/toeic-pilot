"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { getCurrentUser, logoutUser, type AuthResponse, type AuthUser } from "@/lib/api";
import {
  clearAuthSession,
  loadAuthSession,
  saveAuthSession,
  updateStoredUser,
  type StoredAuthSession,
} from "@/lib/auth";

interface AuthContextValue {
  session: StoredAuthSession | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setSessionFromAuth: (resp: AuthResponse) => void;
  setUserProfile: (user: AuthUser) => void;
  refreshProfile: () => Promise<AuthUser | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<StoredAuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const syncFromStorage = useCallback(() => {
    setSession(loadAuthSession());
  }, []);

  const refreshProfile = useCallback(async (): Promise<AuthUser | null> => {
    const current = loadAuthSession();
    if (!current?.accessToken) return null;
    try {
      const fresh = await getCurrentUser();
      updateStoredUser(fresh);
      setSession(loadAuthSession());
      return fresh;
    } catch {
      return loadAuthSession()?.user ?? null;
    }
  }, []);

  useEffect(() => {
    const stored = loadAuthSession();
    setSession(stored);
    if (stored?.accessToken) {
      refreshProfile().finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }

    window.addEventListener("storage", syncFromStorage);
    window.addEventListener("toeic-auth-change", syncFromStorage);
    return () => {
      window.removeEventListener("storage", syncFromStorage);
      window.removeEventListener("toeic-auth-change", syncFromStorage);
    };
  }, [refreshProfile, syncFromStorage]);

  const setSessionFromAuth = useCallback((resp: AuthResponse) => {
    const saved = saveAuthSession(resp);
    setSession(saved);
  }, []);

  const setUserProfile = useCallback((user: AuthUser) => {
    updateStoredUser(user);
    setSession(loadAuthSession());
  }, []);

  const logout = useCallback(async () => {
    const current = loadAuthSession();
    if (current?.refreshToken) {
      await logoutUser(current.refreshToken);
    }
    clearAuthSession();
    setSession(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        isAuthenticated: Boolean(session?.accessToken && session?.user),
        isLoading,
        setSessionFromAuth,
        setUserProfile,
        refreshProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

