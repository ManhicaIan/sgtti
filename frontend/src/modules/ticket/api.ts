import { api } from "@/lib/api-client";
import type { Category, CreateTicketRequest, TicketDetail, TicketSummary } from "./types";

export const CATEGORIES_KEY = ["categories"];
export const MY_TICKETS_KEY = ["tickets", "mine"];
export const ticketKey = (id: number) => ["tickets", id];

export const listCategories = () => api.get<Category[]>("/api/categories").then((r) => r.data);

export const createTicket = (body: CreateTicketRequest) =>
  api.post<TicketDetail>("/api/tickets", body).then((r) => r.data);

export const listMyTickets = () => api.get<TicketSummary[]>("/api/tickets/mine").then((r) => r.data);

export const getTicket = (id: number) => api.get<TicketDetail>(`/api/tickets/${id}`).then((r) => r.data);