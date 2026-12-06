import "reflect-metadata";
import { DataSource } from "typeorm";
import { User } from "../entities/User";
import { Candidature } from "../entities/Candidature";
import { LettreMotivation } from "../entities/LettreMotivation";
import { Tag } from "../entities/Tag";

export const AppDataSource = new DataSource({
  type: "postgres",
  url: process.env.DATABASE_URL, // Utile plus tard sur Render / Neon
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "postgres",
  database: process.env.DB_NAME || "candidatures_db",
  synchronize: false, // La BDD est créée par db/init.sql
  logging: false,
  entities: [User, Candidature, LettreMotivation, Tag],
});
