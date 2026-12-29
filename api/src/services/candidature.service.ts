import { In } from "typeorm";
import { AppDataSource } from "../config/data-source";
import { Candidature } from "../entities/Candidature";
import { AppError } from "../utils/AppError";
import { LettreMotivation } from "../entities/LettreMotivation";
import { Tag } from "../entities/Tag";
import type {
  CreateCandidatureInput,
  UpdateCandidatureInput,
} from "../schemas/candidature.schema";

export async function listCandidatures(userId: number) {
  const repo = AppDataSource.getRepository(Candidature);
  return repo.find({
    where: { userId }, // pour retourner que les candidatures de l'utilisateur connecté et jamais celle qui ne lui appartienne pas
    relations: { lettre: true, tags: true }, // pour charger la lettre et les tages en meme temps dans la meme requete
    order: { createdAt: "DESC" }, // afficher la candidature la plus resente en premier
  });
}

export async function getCandidatureById(userId: number, id: number) {
  const repo = AppDataSource.getRepository(Candidature);
  const candidature = await repo.findOne({
    where: { id, userId },
    relations: { lettre: true, tags: true },
  });

  if (!candidature) {
    throw new AppError("Candidature introuvable", 404); // not found
  }
  return candidature;
}

export async function createCandidature(
  userId: number,
  data: CreateCandidatureInput,
) {
  return AppDataSource.transaction(async (manager) => {
    const candidatureRepo = manager.getRepository(Candidature);
    const lettreRepo = manager.getRepository(LettreMotivation);
    const tagRepo = manager.getRepository(Tag);

    let tags: Tag[] = [];
    if (data.tagIds && data.tagIds.length > 0) {
      tags = await tagRepo.find({
        where: { id: In(data.tagIds), userId },
      });
      if (tags.length !== data.tagIds.length) {
        throw new AppError("Un ou plusieurs tags sont invalides", 400);
      }
    }

    const candidature = candidatureRepo.create({
      userId,
      entreprise: data.entreprise,
      titrePoste: data.titrePoste,
      texteOffre: data.texteOffre,
      lienOffre: data.lienOffre || undefined,
      cvNom: data.cvNom,
      cvLien: data.cvLien || undefined,
      statut: data.statut ?? "a_envoyer",
      dateCandidature: data.dateCandidature,
      remarques: data.remarques,
      tags,
    });

    const saved = await candidatureRepo.save(candidature);

    if (data.lettreContenu) {
      const lettre = lettreRepo.create({
        candidatureId: saved.id,
        contenu: data.lettreContenu,
      });
      await lettreRepo.save(lettre);
    }

    return candidatureRepo.findOneOrFail({
      where: { id: saved.id, userId },
      relations: { lettre: true, tags: true },
    });
  });
}

export async function updateCandidature(
  userId: number,
  id: number,
  data: UpdateCandidatureInput,
) {
  return AppDataSource.transaction(async (manager) => {
    const candidatureRepo = manager.getRepository(Candidature);
    const lettreRepo = manager.getRepository(LettreMotivation);
    const tagRepo = manager.getRepository(Tag);

    const candidature = await candidatureRepo.findOne({
      where: { id, userId },
      relations: { lettre: true, tags: true },
    });

    if (!candidature) {
      throw new AppError("Candidature introuvable", 404);
    }

    if (data.tagIds !== undefined) {
      if (data.tagIds.length === 0) {
        candidature.tags = [];
      } else {
        const tags = await tagRepo.find({
          where: { id: In(data.tagIds), userId },
        });
        if (tags.length !== data.tagIds.length) {
          throw new AppError("Un ou plusieurs tags sont invalides", 400);
        }
        candidature.tags = tags;
      }
    }

    if (data.entreprise !== undefined) candidature.entreprise = data.entreprise;
    if (data.titrePoste !== undefined) candidature.titrePoste = data.titrePoste;
    if (data.texteOffre !== undefined) candidature.texteOffre = data.texteOffre;
    if (data.lienOffre !== undefined)
      candidature.lienOffre = data.lienOffre || undefined;
    if (data.cvNom !== undefined) candidature.cvNom = data.cvNom;
    if (data.cvLien !== undefined)
      candidature.cvLien = data.cvLien || undefined;
    if (data.statut !== undefined) candidature.statut = data.statut;
    if (data.dateCandidature !== undefined)
      candidature.dateCandidature = data.dateCandidature;
    if (data.remarques !== undefined) candidature.remarques = data.remarques;

    await candidatureRepo.save(candidature);

    if (data.lettreContenu !== undefined) {
      if (candidature.lettre) {
        candidature.lettre.contenu = data.lettreContenu;
        await lettreRepo.save(candidature.lettre);
      } else {
        const lettre = lettreRepo.create({
          candidatureId: candidature.id,
          contenu: data.lettreContenu,
        });
        await lettreRepo.save(lettre);
      }
    }

    return candidatureRepo.findOneOrFail({
      where: { id, userId },
      relations: { lettre: true, tags: true },
    });
  });
}

export async function updateCandidatureStatut(
  userId: number,
  id: number,
  statut: string,
) {
  const repo = AppDataSource.getRepository(Candidature);
  const candidature = await repo.findOne({ where: { id, userId } });

  if (!candidature) {
    throw new AppError("Candidature introuvable", 404);
  }

  candidature.statut = statut;
  await repo.save(candidature);

  return repo.findOneOrFail({
    where: { id, userId },
    relations: { lettre: true, tags: true },
  });
}

export async function deleteCandidature(userId: number, id: number) {
  const repo = AppDataSource.getRepository(Candidature);
  const result = await repo.delete({ id, userId });

  if (!result.affected) {
    throw new AppError("Candidature introuvable", 404);
  }
}
