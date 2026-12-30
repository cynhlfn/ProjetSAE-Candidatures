import { AppDataSource } from "../config/data-source";
import { Candidature } from "../entities/Candidature";
import { Tag } from "../entities/Tag";
import { AppError } from "../utils/AppError";

function isPgUniqueViolation(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as { code?: string; driverError?: { code?: string } };
  const code = e.code ?? e.driverError?.code;
  return code === "23505";
}

const tagRepo = () => AppDataSource.getRepository(Tag);

export async function listUserTags(userId: number): Promise<Tag[]> {
  return tagRepo().find({
    where: { userId },
    order: { nom: "ASC" },
  });
}

export async function createUserTag(userId: number, nom: string): Promise<Tag> {
  const existing = await tagRepo()
    .createQueryBuilder("tag")
    .where("tag.user_id = :userId", { userId })
    .andWhere("LOWER(tag.nom) = LOWER(:nom)", { nom })
    .getOne();

  if (existing) {
    throw new AppError("Ce tag existe déjà", 409);
  }

  const tag = tagRepo().create({ userId, nom });
  try {
    return await tagRepo().save(tag);
  } catch (err) {
    if (isPgUniqueViolation(err)) {
      throw new AppError("Ce tag existe déjà", 409);
    }
    throw err;
  }
}

export async function attachTagToCandidature(
  userId: number,
  candidatureId: number,
  tagId: number,
): Promise<Candidature> {
  return AppDataSource.transaction(async (manager) => {
    const candRepo = manager.getRepository(Candidature);
    const tRepo = manager.getRepository(Tag);

    const candidature = await candRepo.findOne({
      where: { id: candidatureId, userId },
      relations: { tags: true },
    });
    if (!candidature) {
      throw new AppError("Candidature introuvable", 404);
    }

    const tag = await tRepo.findOne({
      where: { id: tagId, userId },
    });
    if (!tag) {
      throw new AppError("Tag introuvable", 404);
    }

    candidature.tags ??= [];
    if (candidature.tags.some((t) => t.id === tag.id)) {
      throw new AppError("Ce tag est déjà associé à la candidature", 409);
    }

    candidature.tags.push(tag);
    await candRepo.save(candidature);

    const updated = await candRepo.findOne({
      where: { id: candidatureId, userId },
      relations: { tags: true, lettre: true },
    });
    if (!updated) {
      throw new AppError("Candidature introuvable", 404);
    }
    return updated;
  });
}

export async function detachTagFromCandidature(
  userId: number,
  candidatureId: number,
  tagId: number,
): Promise<void> {
  await AppDataSource.transaction(async (manager) => {
    const candRepo = manager.getRepository(Candidature);

    const candidature = await candRepo.findOne({
      where: { id: candidatureId, userId },
      relations: { tags: true },
    });
    if (!candidature) {
      throw new AppError("Candidature introuvable", 404);
    }

    const tags = candidature.tags ?? [];
    if (!tags.some((t) => t.id === tagId)) {
      throw new AppError("Association tag / candidature introuvable", 404);
    }

    candidature.tags = tags.filter((t) => t.id !== tagId);
    await candRepo.save(candidature);
  });
}
