import { api } from "@/lib/api-client";
import type { ChangePasswordRequest, LoginRequest, LoginResponse, Me } from "./types";

export const ME_KEY = ["me"];

export const login = (body: LoginRequest) =>
  api.post<LoginResponse>("/api/auth/login", body).then((r) => r.data);

export const getMe = () => api.get<Me>("/api/auth/me").then((r) => r.data);

export const changePassword = (body: ChangePasswordRequest) =>
  api.post<void>("/api/auth/change-password", body).then(() => undefined);