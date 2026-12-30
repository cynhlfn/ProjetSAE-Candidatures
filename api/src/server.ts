import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import swaggerJsdoc from "swagger-jsdoc";
import { AppDataSource } from "./config/data-source";
import { errorHandler } from "./middlewares/error.middleware";
import authRouter from "./routes/auth.routes";
import { candidatureRouter } from "./routes/candidature.routes";
import { tagRouter } from "./routes/tag.routes";
const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api/candidatures", candidatureRouter);
app.use("/api/tags", tagRouter);
// Configuration Swagger minimale
const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: { title: "API Suivi Candidatures - SAE DDAW", version: "1.0.0" },
  },
  apis: ["./src/routes/*.ts"],
});
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Route de test santé
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "API opérationnelle" });
});

// Middleware de gestion globale des erreurs (toujours en DERNIER, après toutes les routes)
app.use(errorHandler);
const PORT = Number(process.env.PORT) || 3000;

AppDataSource.initialize()
  .then(() => {
    console.log("✅ Connexion PostgreSQL établie");
    app.listen(PORT, () =>
      console.log(`🚀 Serveur lancé sur http://localhost:${PORT}`),
    );
  })
  .catch((err) => {
    console.error("❌ Erreur connexion BDD :", err);
    process.exit(1);
  });
