import { ApiError } from "@/lib/api-client";

const MESSAGES: Record<string, string> = {
  "Invalid category": "Categoria inválida. Escolha outra.",
  "Ticket already assigned": "Este ticket já foi assumido por outra pessoa.",
  "Ticket already assigned to this technician": "Este ticket já está atribuído a essa pessoa.",
  "Ticket can no longer be assigned": "Este ticket já não pode ser atribuído.",
  "Invalid technician": "Técnico inválido.",
  "Ticket was changed by someone else":
    "O ticket foi alterado por outra pessoa. Actualize a página e tente de novo.",
  "Action not available in the current state":
    "Esta acção já não está disponível para este ticket.",
  "Ticket not found": "Ticket não encontrado.",
};

export function ticketErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 0) return error.message; 
    const known = MESSAGES[error.message];
    if (known) return known;
    if (error.status === 400) return "Dados inválidos. Verifique os campos.";
    if (error.status === 403) return "Não tem permissão para realizar esta acção.";
    if (error.status === 404) return "Ticket não encontrado.";
    if (error.status === 409) return "Não foi possível concluir a acção. Actualize a página.";
  }
  return "Ocorreu um erro inesperado. Tente novamente.";
}