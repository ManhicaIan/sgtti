import { ApiError } from "@/lib/api-client";

const MESSAGES: Record<string, string> = {
  "Username already in use": "Esse nome de utilizador já está em uso.",
  "You cannot deactivate your own account": "Não pode desactivar a sua própria conta.",
  "You cannot change your own role": "Não pode alterar o seu próprio perfil.",
  "You cannot set your own account to expire in the past":
    "Não pode definir a sua conta com uma validade já ultrapassada.",
  "At least one active administrator is required":
    "É necessário pelo menos um administrador activo.",
  "User not found": "Utilizador não encontrado.",
};

export function userErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 0) return error.message; 
    const known = MESSAGES[error.message];
    if (known) return known;
    if (error.status === 400) return "Dados inválidos. Verifique os campos.";
    if (error.status === 403) return "Não tem permissão para realizar esta acção.";
    if (error.status === 404) return "Utilizador não encontrado.";
  }
  return "Ocorreu um erro inesperado. Tente novamente.";
}