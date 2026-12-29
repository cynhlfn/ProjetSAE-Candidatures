import bcrypt from "bcrypt";
import { AppDataSource } from "../config/data-source";
import { User } from "../entities/User";
import { AppError } from "../utils/AppError";
import jwt from "jsonwebtoken";

export interface RegisterInput {
  nom: string;
  email: string;
  motDePasse: string;
}

export interface LoginInput {
  email: string;
  motDePasse: string;
}

function toPublicUser(user: User) {
  return {
    id: user.id,
    nom: user.nom,
    email: user.email,
    createdAt: user.createdAt,
  };
}

export async function registerUser(data: RegisterInput) {
  const userRepo = AppDataSource.getRepository(User);
  const email = data.email.trim().toLowerCase();
  const existing = await userRepo.findOne({ where: { email: email } });
  if (existing) {
    throw new AppError("Cet email est deja utilisé", 409);
  }

  const motDePasseHash = await bcrypt.hash(data.motDePasse, 12); // 500 internal server error si erreur runtime | 12 : cost factor
  const user = userRepo.create({
    // preparer l'entiter  en memoire
    nom: data.nom,
    email: data.email,
    motDePasseHash,
  });
  const savedUser = await userRepo.save(user); // execute l'INSERT

  return toPublicUser(savedUser); // securité entre la BDD et la reponse HTTP
}

export async function loginUser(data: LoginInput) {
  const userRepo = AppDataSource.getRepository(User);
  const user = await userRepo.findOne({ where: { email: data.email } });

  if (!user) {
    throw new AppError("Identifiant invalides", 401); // Unauthorized
  }

  const isValidePassword = await bcrypt.compare(
    data.motDePasse,
    user.motDePasseHash,
  );

  if (!isValidePassword) {
    throw new AppError("Identifiant invalides", 401); // Unauthorized
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new AppError("Configuration JWT manquante", 500); // 500 Internal Server Error
  }

  const token = jwt.sign({ userId: user.id, email: user.email }, secret, {
    expiresIn: "1d",
  });

  return {
    token,
    user: toPublicUser(user),
  };
}

export async function getCurrentUser(userId: number) {
  const userRepo = AppDataSource.getRepository(User);
  const user = await userRepo.findOne({ where: { id: userId } });

  if (!user) {
    throw new AppError("Utilisateur introuvable", 404);
  }

  return toPublicUser(user);
}
