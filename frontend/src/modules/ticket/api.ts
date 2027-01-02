import { api } from "@/lib/api-client";
import type { Urgency } from "./types";
import type {
  Category,
  CreateTicketRequest,
  Technician,
  TicketDetail,
  TicketSummary,
} from "./types";

export const CATEGORIES_KEY = ["categories"];
export const TICKETS_KEY = ["tickets"];
export const MY_TICKETS_KEY = [...TICKETS_KEY, "mine"];
export const ALL_TICKETS_KEY = [...TICKETS_KEY, "all"];
export const QUEUE_KEY = [...TICKETS_KEY, "queue"];
export const ASSIGNED_KEY = [...TICKETS_KEY, "assigned"];
export const TECHNICIANS_KEY = ["technicians"];
export const ticketKey = (id: number) => [...TICKETS_KEY, id];

const detail = (promise: Promise<{ data: TicketDetail }>) => promise.then((r) => r.data);

export const listCategories = () => api.get<Category[]>("/api/categories").then((r) => r.data);
export const listMyTickets = () => api.get<TicketSummary[]>("/api/tickets/mine").then((r) => r.data);
export const listAllTickets = () => api.get<TicketSummary[]>("/api/tickets").then((r) => r.data);
export const listQueue = () => api.get<TicketSummary[]>("/api/tickets/queue").then((r) => r.data);
export const listAssigned = () => api.get<TicketSummary[]>("/api/tickets/assigned").then((r) => r.data);
export const listTechnicians = () => api.get<Technician[]>("/api/tickets/technicians").then((r) => r.data);


export const getTicket = (id: number) => detail(api.get<TicketDetail>(`/api/tickets/${id}`));
export const createTicket = (body: CreateTicketRequest) =>
  detail(api.post<TicketDetail>("/api/tickets", body));


export const assumeTicket = (id: number) => detail(api.post<TicketDetail>(`/api/tickets/${id}/assume`));
export const assignTicket = (id: number, assigneeId: number) =>
  detail(api.post<TicketDetail>(`/api/tickets/${id}/assign`, { assigneeId }));
export const addComment = (id: number, text: string) =>
  detail(api.post<TicketDetail>(`/api/tickets/${id}/comments`, { text }));
export const waitForRequester = (id: number) => detail(api.post<TicketDetail>(`/api/tickets/${id}/wait`));
export const resolveTicket = (id: number, solution: string) =>
  detail(api.post<TicketDetail>(`/api/tickets/${id}/resolve`, { solution }));
export const confirmResolution = (id: number) =>
  detail(api.post<TicketDetail>(`/api/tickets/${id}/confirm`));
export const rejectSolution = (id: number) =>
  detail(api.post<TicketDetail>(`/api/tickets/${id}/reject-solution`));
export const cancelTicket = (id: number) => detail(api.post<TicketDetail>(`/api/tickets/${id}/cancel`));
export const changeUrgency = (id: number, urgency: Urgency) =>
  detail(api.patch<TicketDetail>(`/api/tickets/${id}/urgency`, { urgency }));