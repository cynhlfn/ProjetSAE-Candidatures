import { Router } from "express";
import { requireAuth } from "../middlewares/auth.middleware";
import {
  listTagsController,
  createTagController,
} from "../controllers/tag.controller";

export const tagRouter = Router();

tagRouter.use(requireAuth);

tagRouter.get("/", listTagsController);
tagRouter.post("/", createTagController);
