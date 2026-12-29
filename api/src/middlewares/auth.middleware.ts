import { AppError } from "../utils/AppError";
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

// le contract
export interface JwtPayload {
  userId: number;
  email: string;
}

// declaration globale (sort du perimetre du fichier)
declare global {
  namespace Express {
    // cyble le module de type d'express
    interface Request {
      // typescript fusionne cette interface avec la Request deja existante d'express
      user?: JwtPayload; // ajoute la propriété optionnel user
    }
  }
}

function isJwtPayload(value: unknown): value is JwtPayload {
  // on utilise value is JwtPayload pour que si ça retourne true typescript vas nous débloqué decoded.userId et decoded.email
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const c = value as Record<string, unknown>;
  return (
    typeof c.userId === "number" &&
    Number.isFinite(c.userId) &&
    typeof c.email === "string"
  );
}

export const requireAuth = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  // le void ici sere a anticipé les return res.json() accidentel
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError("Authentification requise", 401); // 401 unauthorized
    }

    // on extrais le token
    const token = authHeader.slice(7).trim(); // car "Bearer " contien 7 characteres

    // on importe le JWT_SECRET depuit nos env
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new AppError("Configuration JWT manquante", 500); // Internal server error
    }
    const decoded: unknown = jwt.verify(token, secret); // ici on ajoute unknown pour obliger la verification du json avant d'acceder a decoded.userId (si non typescript fait confiance a l'aveugle)
    // verify: valide la signature et l'expiration
    // puis enfin jwt.verify(token, secret) renvoie le payload décodé uniquement si l'expiration et la signature son valides si non il leve une exception (401 Unothorized)

    if (!isJwtPayload(decoded)) {
      // payload est le colis (userId , email) dans le jwt qui prouve qui est connecté sans refaire un login
      throw new AppError("Payload invalide", 401); // unauthorized
    }

    req.user = { userId: decoded.userId, email: decoded.email };
    next();
  } catch (err) {
    next(
      err instanceof AppError
        ? err
        : new AppError("Token invalide ou expiré", 401),
    ); // 401 Unauthorized
  }
};
