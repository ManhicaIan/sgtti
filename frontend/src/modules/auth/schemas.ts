import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().trim().min(1, "Indique o utilizador."),
  password: z.string().min(1, "Indique a palavra-passe."),
});

export type LoginForm = z.infer<typeof loginSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Indique a palavra-passe actual."),
    newPassword: z
      .string()
      .min(8, "A nova palavra-passe deve ter pelo menos 8 caracteres.")
      .max(72, "A nova palavra-passe deve ter no máximo 72 caracteres."),
    confirmPassword: z.string().min(1, "Confirme a nova palavra-passe."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "As palavras-passe não coincidem.",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "A nova palavra-passe deve ser diferente da actual.",
    path: ["newPassword"],
  });

export type ChangePasswordForm = z.infer<typeof changePasswordSchema>;