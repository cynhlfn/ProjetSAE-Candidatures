import { number } from "zod";
import { AppError } from "../utils/AppError";
import { Request, Response, NextFunction } from "express";
import { getLetterByCandidature } from "../services/lettre.service";
import { upsertLetterSchema } from "../schemas/lettre.schema";
import { upsertLettreForCandidature } from "../services/lettre.service";
import { ne } from "zod/locales";

function parseId(raw: string | string[] | undefined): number {
  if (typeof raw !== "string") {
    throw new AppError("ID de candidature invalide", 400); // Bad request
  }
  const id = Number(raw);
  if (!Number.isInteger(id) || id < 0) {
    throw new AppError("ID de candidature invalide", 400); // Bad request
  }
  return id;
}

function getUserId(req: Request): number {
  if (!req.user) {
    throw new AppError("Authentification requise", 401); // Unauthorized
  }
  return req.user.userId;
}

export async function getLettreController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const candidatureId = parseId(req.params.id);
    const lettre = await getLetterByCandidature(getUserId(req), candidatureId);
    res.status(200).json({ lettre }); // 200 OK
  } catch (err) {
    next(err);
  }
}

export async function upsertLettreController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const candidatureId = parseId(req.params.id);
    const parsed = upsertLetterSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        // Bad request
        message: "Contenue de la lettre invalide",
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }
    const { lettre, created } = await upsertLettreForCandidature(
      getUserId(req),
      candidatureId,
      parsed.data.contenu,
    );
    res.status(created ? 201 : 200).json({ lettre }); // 201 created, 200 OK
  } catch (err) {
    next(err);
  }
}
