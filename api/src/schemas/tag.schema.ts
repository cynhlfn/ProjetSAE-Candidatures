import { z } from "zod";

export const createTagSchema = z.object({
  nom: z
    .string({ message: "Le nom du tag est requis" })
    .trim()
    .min(1, "Le nom du tag ne peut pas être vide")
    .max(50, "Le nom du tag est trop long"),
});

export const attachTagSchema = z.object({
  tagId: z
    .number({ message: "tagId doit être un nombre" })
    .int("tagId doit être un entier")
    .positive("tagId doit être positif"),
});

export type CreateTagInput = z.infer<typeof createTagSchema>;
export type AttachTagInput = z.infer<typeof attachTagSchema>;
