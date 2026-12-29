import { createContext, useContext } from "react";
import type { LoginRequest, Session } from "./types";

export interface AuthContextValue {
  session: Session | null;
  isLoading: boolean; 
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => void;
  markPasswordChanged: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}