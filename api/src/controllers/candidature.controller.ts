import { Request, Response, NextFunction } from "express";
import {
  createCandidatureSchema,
  updateCandidatureSchema,
  updateStatutSchema,
} from "../schemas/candidature.schema";
import {
  listCandidatures,
  getCandidatureById,
  createCandidature,
  updateCandidature,
  updateCandidatureStatut,
  deleteCandidature,
} from "../services/candidature.service";
import { AppError } from "../utils/AppError";

function parseId(raw: string | string[] | undefined): number {
  if (typeof raw !== "string") {
    throw new AppError("ID de candidature invalide", 400);
  }
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("ID de candidature invalide", 400); // bad request
  }
  return id;
}

function getUserId(req: Request): number {
  if (!req.user) {
    throw new AppError("Authentification requise", 401); // Unauthorized
  }
  return req.user.userId;
}

export async function listCandidaturesController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const candidatures = await listCandidatures(getUserId(req));
    res.status(200).json({ candidatures }); // 200 OK
  } catch (err) {
    next(err);
  }
}

export async function getCandidatureController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = parseId(req.params.id);
    const candidature = await getCandidatureById(getUserId(req), id);
    res.status(200).json({ candidature }); // 200 OK
  } catch (err) {
    next(err);
  }
}

export async function createCandidatureController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = createCandidatureSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        // Bad request
        message: "Données de candidature invalides",
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }
    const candidature = await createCandidature(getUserId(req), parsed.data);
    res.status(201).json({ candidature }); // Created
  } catch (err) {
    next(err);
  }
}

export async function updateCandidatureController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = parseId(req.params.id);
    const parsed = updateCandidatureSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        // Bad request
        message: "Données de mise à jour invalides",
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }
    const candidature = await updateCandidature(
      getUserId(req),
      id,
      parsed.data,
    );
    res.status(200).json({ candidature }); // 200 OK
  } catch (err) {
    next(err);
  }
}

export async function updateStatutController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = parseId(req.params.id);
    const parsed = updateStatutSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        // 400 Bad request
        message: "Statut invalide",
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }
    const candidature = await updateCandidatureStatut(
      getUserId(req),
      id,
      parsed.data.statut,
    );
    res.status(200).json({ candidature }); // 200 OK
  } catch (err) {
    next(err);
  }
}

export async function deleteCandidatureController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = parseId(req.params.id);
    await deleteCandidature(getUserId(req), id);
    res.status(204).send(); // No content
  } catch (err) {
    next(err);
  }
}
