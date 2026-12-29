import { ApiError } from "@/lib/api-client";

export function ticketErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 0) return error.message;
    if (error.message === "Invalid category") return "Categoria inválida. Escolha outra.";
    if (error.status === 400) return "Dados inválidos. Verifique os campos.";
    if (error.status === 404) return "Ticket não encontrado.";
  }
  return "Ocorreu um erro inesperado. Tente novamente.";
}