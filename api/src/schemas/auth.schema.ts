import { z } from "zod";

export const registerSchema = z.object({
  // si min ou max invalide 400 Bad Request
  nom: z.string().trim().min(2, "Nom Trop court").max(100), // trim nettoie les espaces
  email: z.string().trim().email("Email invalide").toLowerCase(), // tolowercase normalise l'email
  motDePasse: z.string().min(8, "8 caractères minimum").max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Email invalide").toLowerCase(),
  motDePasse: z.string().min(1, "Mot de passe requis"), // 400 bad request si vide
});
