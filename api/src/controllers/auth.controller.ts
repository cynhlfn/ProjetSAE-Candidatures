import { Request, Response, NextFunction } from "express";
import { registerSchema, loginSchema } from "../schemas/auth.schema";
import {
  registerUser,
  loginUser,
  getCurrentUser,
} from "../services/auth.service";
import { AppError } from "../utils/AppError";

export async function registerController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        message: "Données d'inscription invalides",
        errors: parsed.error.flatten().fieldErrors,
      }); // Bad request
      return;
    }
    const user = await registerUser(parsed.data);
    res.status(201).json({ user }); // 201 created
  } catch (err) {
    next(err);
  }
}

export async function loginController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        message: "Données de connexion invalides",
        errors: parsed.error.flatten().fieldErrors,
      }); // 400 Bad Request
      return;
    }
    const result = await loginUser(parsed.data);
    res.status(200).json(result); // 200 OK
  } catch (err) {
    next(err);
  }
}

export async function meController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentification requise", 401);
    }
    const user = await getCurrentUser(req.user.userId);
    res.status(200).json({ user }); // 200 OK
  } catch (err) {
    next(err);
  }
}
