import type { Role } from "@/modules/auth/types";

export type Urgency = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type TicketStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "WAITING_FOR_REQUESTER"
  | "RESOLVED"
  | "CLOSED"
  | "CANCELLED";

export type TicketEventType =
  | "CREATED"
  | "ASSIGNED"
  | "REASSIGNED"
  | "STATUS_CHANGED"
  | "URGENCY_CHANGED";

export type TicketAction =
  | "ASSUME"
  | "ASSIGN"
  | "COMMENT"
  | "WAIT"
  | "RESOLVE"
  | "CONFIRM"
  | "REJECT_SOLUTION"
  | "CANCEL"
  | "CHANGE_URGENCY";

export interface Category {
  id: number;
  name: string;
}

export interface CreateTicketRequest {
  title: string;
  description: string;
  categoryId: number;
  urgency: Urgency;
}

export interface TicketSummary {
  id: number;
  code: string; 
  title: string;
  category: string;
  urgency: Urgency;
  status: TicketStatus;
  requester: string;
  assignee: string | null;
  createdAt: string; 
}

export interface HistoryEntry {
  eventType: TicketEventType;
  actor: string;
  oldValue: string | null;
  newValue: string | null;
  createdAt: string;
}

export interface TicketComment {
  id: number;
  author: string;
  authorRole: Role;
  text: string;
  createdAt: string;
}

export interface TicketDetail {
  id: number;
  code: string;
  title: string;
  description: string;
  category: string;
  urgency: Urgency;
  status: TicketStatus;
  requester: string;
  assignee: string | null;
  solution: string | null;
  createdAt: string;
  updatedAt: string;
  closedAt: string | null;
  actions: TicketAction[];
  comments: TicketComment[];
  history: HistoryEntry[];
}

export interface Technician {
  id: number;
  name: string;
  openTickets: number;
}