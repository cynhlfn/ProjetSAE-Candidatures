import { z } from "zod";

export const STATUTS_CANDIDATURE = [
  "a_envoyer",
  "envoyee",
  "relancee",
  "entretien",
  "refusee",
  "acceptee",
] as const;

const optionalUrl = z
  .string()
  .trim()
  .url("URL invalide")
  .max(500)
  .optional()
  .or(z.literal(""));

export const createCandidatureSchema = z.object({
  entreprise: z.string().trim().min(1, "L'entreprise est requise").max(150),
  titrePoste: z.string().trim().min(1, "Le titre du poste est requis").max(150),
  texteOffre: z.string().optional(),
  lienOffre: optionalUrl,
  cvNom: z.string().trim().max(150).optional(),
  cvLien: optionalUrl,
  statut: z.enum(STATUTS_CANDIDATURE).optional(),
  dateCandidature: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format attendu : YYYY-MM-DD")
    .optional(),
  remarques: z.string().optional(),
  lettreContenu: z.string().min(1).optional(),
  tagIds: z.array(z.number().int().positive()).optional(),
});

// pour rendre tout les champs optionnel pour la modification
export const updateCandidatureSchema = createCandidatureSchema.partial();

export const updateStatutSchema = z.object({
  statut: z.enum(STATUTS_CANDIDATURE),
});

export type CreateCandidatureInput = z.infer<typeof createCandidatureSchema>;
export type UpdateCandidatureInput = z.infer<typeof updateCandidatureSchema>;
