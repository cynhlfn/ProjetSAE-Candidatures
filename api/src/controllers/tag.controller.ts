import { Request, Response, NextFunction } from "express";
import { createTagSchema, attachTagSchema } from "../schemas/tag.schema";
import {
  listUserTags,
  createUserTag,
  attachTagToCandidature,
  detachTagFromCandidature,
} from "../services/tag.service";
import { AppError } from "../utils/AppError";

function parseId(raw: string | string[] | undefined, label = "ID"): number {
  if (typeof raw !== "string") {
    throw new AppError(`${label} invalide`, 400);
  }
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(`${label} invalide`, 400);
  }
  return id;
}

function getUserId(req: Request): number {
  if (!req.user) {
    throw new AppError("Authentification requise", 401);
  }
  return req.user.userId;
}

export async function listTagsController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const tags = await listUserTags(getUserId(req));
    res.status(200).json({ tags });
  } catch (err) {
    next(err);
  }
}

export async function createTagController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = createTagSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        message: "Données du tag invalides",
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const tag = await createUserTag(getUserId(req), parsed.data.nom);
    res.status(201).json({ tag });
  } catch (err) {
    next(err);
  }
}

export async function attachTagController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const candidatureId = parseId(req.params.id, "ID de candidature");
    const parsed = attachTagSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        message: "Données invalides",
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const candidature = await attachTagToCandidature(
      getUserId(req),
      candidatureId,
      parsed.data.tagId,
    );
    res.status(200).json({ candidature });
  } catch (err) {
    next(err);
  }
}

export async function detachTagController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const candidatureId = parseId(req.params.id, "ID de candidature");
    const tagId = parseId(req.params.tagId, "ID du tag");

    await detachTagFromCandidature(getUserId(req), candidatureId, tagId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
