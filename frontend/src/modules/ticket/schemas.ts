import { z } from "zod";

export const URGENCY_VALUES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;

export const newTicketSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Indique o título.")
    .max(150, "O título deve ter no máximo 150 caracteres."),
  description: z
    .string()
    .trim()
    .min(1, "Descreva o problema.")
    .max(5000, "A descrição deve ter no máximo 5000 caracteres."),
  categoryId: z.string().min(1, "Seleccione a categoria."),
  urgency: z.enum(URGENCY_VALUES),
});

export const resolveSchema = z.object({
  solution: z
    .string()
    .trim()
    .min(1, "Descreva a solução.")
    .max(5000, "A solução deve ter no máximo 5000 caracteres."),
});

export type NewTicketForm = z.infer<typeof newTicketSchema>;
export type ResolveForm = z.infer<typeof resolveSchema>;