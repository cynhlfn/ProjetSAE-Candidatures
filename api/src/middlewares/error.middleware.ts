import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";
import { ZodError } from "zod";

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (err instanceof AppError) {
    res.status(err.status).json({
      error: err.message,
      status: err.status,
    });
    return;
  }

  if (err instanceof ZodError) {
    const message = err.issues.map((issue) => issue.message).join(", ");
    res.status(400).json({
      error: message,
      status: 400,
    });
    return;
  }

  console.error("[Erreur serveur non gérée] :", err);
  res.status(500).json({
    error: "Erreur interne du serveur",
    status: 500,
  });
};
