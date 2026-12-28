import axios, { AxiosError } from "axios";
import { clearSession, loadSession } from "@/modules/auth/session-storage";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";
const LOGIN_URL = "/api/auth/login";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler;
}

export const api = axios.create({
  baseURL: API_URL,
  headers: { Accept: "application/json" },
});

api.interceptors.request.use((config) => {
  if (config.url !== LOGIN_URL) {
    const session = loadSession();
    if (session) {
      config.headers.Authorization = `Bearer ${session.token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    const status = error.response?.status ?? 0;

    if (status === 401 && error.config?.url !== LOGIN_URL && loadSession()) {
      clearSession();
      onUnauthorized?.();
    }

    const message =
      status === 0
        ? "Não foi possível contactar o servidor."
        : error.response?.data?.message || error.message;

    return Promise.reject(new ApiError(status, message));
  },
);