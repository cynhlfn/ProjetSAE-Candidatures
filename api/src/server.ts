import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import swaggerUi from "swagger-ui-express";
import swaggerJsdoc from "swagger-jsdoc";
import { AppDataSource } from "./config/data-source";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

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
