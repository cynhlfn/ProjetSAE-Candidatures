import { Router } from "express";
import { requireAuth } from "../middlewares/auth.middleware";
import {
  listCandidaturesController,
  getCandidatureController,
  createCandidatureController,
  updateCandidatureController,
  updateStatutController,
  deleteCandidatureController,
} from "../controllers/candidature.controller";
import {
  getLettreController,
  upsertLettreController,
} from "../controllers/lettre.controller";
import {
  attachTagController,
  detachTagController,
} from "../controllers/tag.controller";

export const candidatureRouter = Router();

// Protege toutes les routes /api/candidatures en une seule fois
candidatureRouter.use(requireAuth);

candidatureRouter.get("/", listCandidaturesController);
candidatureRouter.get("/:id", getCandidatureController);
candidatureRouter.post("/", createCandidatureController);
candidatureRouter.patch("/:id", updateCandidatureController);
candidatureRouter.patch("/:id/statut", updateStatutController);
candidatureRouter.delete("/:id", deleteCandidatureController);
candidatureRouter.get("/:id/lettre", getLettreController);
candidatureRouter.put("/:id/lettre", upsertLettreController);
candidatureRouter.post("/:id/tags", attachTagController);
candidatureRouter.delete("/:id/tags/:tagId", detachTagController);
