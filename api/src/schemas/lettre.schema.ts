import { z } from "zod";

export const upsertLetterSchema = z.object({
  contenu: z
    .string({ message: "Le contenu de la lettre est requis" })
    .trim()
    .min(1, "Le contenu de la lettre ne peux pas étre vide")
    .max(20000, "le contenu de la lettre est trop long"),
});

export type UpsertLetterInput = z.infer<typeof upsertLetterSchema>;
