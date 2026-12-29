import { statusLabels, urgencyLabels } from "../labels";
import type { TicketStatus, Urgency } from "../types";

const base = "inline-block rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap";

const statusStyles: Record<TicketStatus, string> = {
  OPEN: "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-amber-100 text-amber-700",
  WAITING_FOR_REQUESTER: "bg-violet-100 text-violet-700",
  RESOLVED: "bg-green-100 text-green-700",
  CLOSED: "bg-slate-100 text-slate-600",
  CANCELLED: "bg-red-100 text-red-700",
};

const urgencyStyles: Record<Urgency, string> = {
  LOW: "bg-slate-100 text-slate-600",
  MEDIUM: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700",
  CRITICAL: "bg-red-100 text-red-700",
};

export function StatusBadge({ status }: { status: TicketStatus }) {
  return <span className={`${base} ${statusStyles[status]}`}>{statusLabels[status]}</span>;
}

export function UrgencyBadge({ urgency }: { urgency: Urgency }) {
  return <span className={`${base} ${urgencyStyles[urgency]}`}>{urgencyLabels[urgency]}</span>;
}