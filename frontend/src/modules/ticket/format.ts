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