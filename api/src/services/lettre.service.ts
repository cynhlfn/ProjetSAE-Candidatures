import { AppDataSource } from "../config/data-source";
import { Candidature } from "../entities/Candidature";
import { LettreMotivation } from "../entities/LettreMotivation";
import { AppError } from "../utils/AppError";

async function assertOwnedCandidature(
  userId: number,
  candidatureId: number,
): Promise<void> {
  const candidature = await AppDataSource.getRepository(Candidature).findOne({
    where: { id: candidatureId, userId },
  });

  if (!candidature) {
    throw new AppError("Candidature introuvable", 404); // Not found
  }
}

export async function getLetterByCandidature(
  userId: number,
  candidatureId: number,
): Promise<LettreMotivation | null> {
  await assertOwnedCandidature(userId, candidatureId);

  return AppDataSource.getRepository(LettreMotivation).findOne({
    where: { candidatureId },
  });
}

export async function upsertLettreForCandidature(
  userId: number,
  candidatureId: number,
  contenu: string,
): Promise<{ lettre: LettreMotivation; created: boolean }> {
  await assertOwnedCandidature(userId, candidatureId);

  return AppDataSource.transaction(async (manager) => {
    const lettreRepo = manager.getRepository(LettreMotivation);
    const existing = await lettreRepo.findOne({ where: { candidatureId } });
    if (existing) {
      existing.contenu = contenu;
      const saved = await lettreRepo.save(existing);
      return { lettre: saved, created: false };
    }
    const lettre = lettreRepo.create({ candidatureId, contenu });
    const saved = await lettreRepo.save(lettre);
    return { lettre: saved, created: true };
  });
}
