import type { Session } from "./types";

const STORAGE_KEY = "sgt-ti_session";

export function saveSession(session: Session): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
  }
}

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const session = JSON.parse(raw) as Partial<Session>;
    const valid =
      typeof session.token === "string" &&
      typeof session.expiresAt === "string" &&
      typeof session.name === "string" &&
      typeof session.role === "string" &&
      typeof session.mustChangePassword === "boolean" &&
      Date.parse(session.expiresAt) > Date.now();

    if (!valid) {
      clearSession();
      return null;
    }

    return session as Session;
  } catch {
    clearSession();
    return null;
  }
}
