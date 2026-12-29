import { z } from "zod";

export const ROLE_VALUES = ["COLLABORATOR", "TECHNICIAN", "IT_HEAD", "ADMIN"] as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const today = () => new Date().toLocaleDateString("sv-SE");

export function makeUserFormSchema(originalValidUntil: string | null) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, "Indique o nome completo.")
      .max(150, "O nome deve ter no máximo 150 caracteres."),
    username: z
      .string()
      .trim()
      .min(1, "Indique o utilizador.")
      .max(50, "O utilizador deve ter no máximo 50 caracteres.")
      .regex(
        /^[A-Za-z0-9._-]+$/,
        "Use apenas letras, números, pontos, hífenes e sublinhados.",
      ),
    role: z.enum(ROLE_VALUES),
    email: z
      .string()
      .trim()
      .max(150, "O email deve ter no máximo 150 caracteres.")
      .refine((value) => value === "" || EMAIL_PATTERN.test(value), "Indique um email válido."),
    validUntil: z
      .string()
      .refine(
        (value) => value === "" || value >= today() || value === originalValidUntil,
        "A validade não pode ser anterior a hoje.",
      ),
  });
}

export type UserFormValues = z.infer<ReturnType<typeof makeUserFormSchema>>;