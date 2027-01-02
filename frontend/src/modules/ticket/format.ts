import { statusLabels, urgencyLabels } from "./labels";
import type { HistoryEntry, TicketStatus, Urgency } from "./types";

export const formatDate = (iso: string) => new Date(iso).toLocaleDateString("pt-PT");

export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" });

export const formatDateTime = (iso: string) => `${formatDate(iso)} · ${formatTime(iso)}`;

const statusText = (value: string | null) =>
  (value && statusLabels[value as TicketStatus]) || value || "—";

const urgencyText = (value: string | null) =>
  (value && urgencyLabels[value as Urgency]) || value || "—";

export function describeEvent(entry: HistoryEntry): string {
  switch (entry.eventType) {
    case "CREATED":
      return "Ticket aberto";
    case "ASSIGNED":
      return `Atribuído a ${entry.newValue ?? "—"}`;
    case "REASSIGNED":
      return `Reatribuído de ${entry.oldValue ?? "—"} para ${entry.newValue ?? "—"}`;
    case "STATUS_CHANGED":
      return `Estado alterado de «${statusText(entry.oldValue)}» para «${statusText(entry.newValue)}»`;
    case "URGENCY_CHANGED":
      return `Urgência alterada de «${urgencyText(entry.oldValue)}» para «${urgencyText(entry.newValue)}»`;
  }
}

function duration(iso: string): string {
  const minutes = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h`;
  const days = Math.floor(hours / 24);
  return `${days} ${days === 1 ? "dia" : "dias"}`;
}

export const elapsed = duration;

export const timeAgo = (iso: string) => `há ${duration(iso)}`;