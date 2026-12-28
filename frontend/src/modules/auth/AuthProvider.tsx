import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { setUnauthorizedHandler } from "@/lib/api-client";
import { getMe, login as loginRequest } from "./api";
import { AuthContext, type AuthContextValue } from "./auth-context";
import { clearSession, loadSession, saveSession } from "./session-storage";
import type { LoginRequest, Me, Session } from "./types";

const ME_KEY = ["me"];

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(() => loadSession());

  const meQuery = useQuery({
    queryKey: ME_KEY,
    queryFn: getMe,
    enabled: session !== null,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
    queryClient.clear(); 
  }, [queryClient]);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  
  useEffect(() => {
    const me = meQuery.data;
    if (!me || !session) return;
    if (
      me.name === session.name &&
      me.role === session.role &&
      me.mustChangePassword === session.mustChangePassword
    ) {
      return;
    }
    const updated: Session = {
      ...session,
      name: me.name,
      role: me.role,
      mustChangePassword: me.mustChangePassword,
    };
    saveSession(updated);
    setSession(updated);
  }, [meQuery.data, session]);

  const login = useCallback(async (credentials: LoginRequest) => {
    const data = await loginRequest(credentials);
    const newLogin: Session = {
      token: data.token,
      expiresAt: data.expiresAt,
      name: data.name,
      role: data.role,
      mustChangePassword: data.mustChangePassword,
    };
    saveSession(newLogin);
    setSession(newLogin);
  }, []);

  const markPasswordChanged = useCallback(() => {
    setSession((current) => {
      if (!current) return current;
      const user = { ...current, mustChangePassword: false };
      saveSession(user);
      return user;
    });
    queryClient.setQueryData<Me>(ME_KEY, (old) =>
      old ? { ...old, mustChangePassword: false } : old,
    );
  }, [queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isLoading: session !== null && meQuery.isPending,
      login,
      logout,
      markPasswordChanged,
    }),
    [session, meQuery.isPending, login, logout, markPasswordChanged],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}