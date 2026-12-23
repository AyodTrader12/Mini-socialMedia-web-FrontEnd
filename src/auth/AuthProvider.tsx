import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api, tokenStore } from "../lib/Api";
import type { AuthResponse, User } from "../types/Api";
import { normalizeUser } from "./normalizeUser";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (username: string, email: string, password: string) => Promise<User>;
  loginWithGoogle: (idToken: string) => Promise<User>;
  logout: () => void;
  setUser: (user: User) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  // If there's a saved token, we must ask the server who it belongs to before deciding anything
  const [loading, setLoading] = useState(() => Boolean(tokenStore.get()));

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
    queryClient.clear(); // don't leave the last person's feed in memory
  }, [queryClient]);

  // On first load: is the saved token still good?
  useEffect(() => {
    if (!tokenStore.get()) return;

    let cancelled = false;
    api
      .get<{ user: AuthResponse["user"] }>("/auth/me")
      .then((res) => {
        if (!cancelled) setUser(normalizeUser(res.data.user));
      })
      .catch(() => {
        // A 401 is handled by the interceptor. Network errors leave us logged out for now.
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // The API client shouts this when the server rejects our token
  useEffect(() => {
    window.addEventListener("auth:logout", logout);
    return () => window.removeEventListener("auth:logout", logout);
  }, [logout]);

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await api.post<AuthResponse>("/auth/login", { email, password });
    tokenStore.set(data.token);
    const user = normalizeUser(data.user);
    setUser(user);
    return user;
  }, []);

  const register = useCallback(async (username: string, email: string, password: string) => {
    const { data } = await api.post<AuthResponse>("/auth/register", { username, email, password });
    tokenStore.set(data.token);
    const user = normalizeUser(data.user);
    setUser(user);
    return user;
  }, []);

  const loginWithGoogle = useCallback(async (idToken: string) => {
  const { data } = await api.post<AuthResponse>("/auth/google", { idToken });
  tokenStore.set(data.token);
  const user = normalizeUser(data.user);
  setUser(user);
  return user;
}, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, loginWithGoogle, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function  useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}