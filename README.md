# Suivi de Candidatures — SAÉ DDAW

Application web full-stack de suivi de candidatures (stages, alternances, emplois) construite en monorepo avec une API REST sécurisée, une base PostgreSQL relationnelle et une interface Next.js conteneurisées avec Docker.

## Fonctionnalités (V1)

- **Authentification** : création de compte, connexion et déconnexion avec affichage du nom de l'utilisateur dans l'en-tête.
- **Tableau de bord** : liste des candidatures (entreprise, titre du poste, statut modifiable en direct, actions _Modifier_ / _Supprimer_) et bouton _Ajouter une candidature_.
- **Détail & Formulaire** : consultation complète d'une candidature (texte de l'offre, lien, date, CV, lettre de motivation, tags, remarques) et création/édition.
- **Isolation stricte** : chaque utilisateur n'accède, ne modifie et ne supprime que ses propres candidatures et tags.

## Stack Technique & Architecture

- **Frontend (`web/`)** : Next.js (App Router), TypeScript, Tailwind CSS.
- **Backend (`api/`)** : Node.js, Express, TypeScript, TypeORM, Zod, Swagger (`swagger-ui-express`), JWT, `bcrypt`.
- **Base de données (`db/`)** : PostgreSQL 16 avec 3 relations imposées (`User` → `Candidature` en 1-N, `Candidature` → `LettreMotivation` en 1-1 avec `UNIQUE`, `Candidature` ↔ `Tag` en N-N via `candidature_tags`) et jeu de test initial dans `db/init.sql`.
- **Conteneurisation** : `Dockerfile` (`api/` et `web/`) et `docker-compose.yml`.

## Clonage et Lancement

1. **Cloner le dépôt et préparer l'environnement**

   ```bash
   git clone <url-du-depot>
   cd sae-candidatures
   cp .env.example .env
   ```

   _(Pensez à renseigner un `JWT_SECRET` fort dans `.env`.)_

2. **Démarrer avec Docker Compose**

   ```bash
   docker compose up --build
   ```

3. **Vérifier que tout tourne**
   - Santé de l'API : `http://localhost:3000/api/health`
   - Documentation Swagger : `http://localhost:3000/api-docs`
   - Frontend Next.js : `http://localhost:3001`

---

# Code Journey — Setup & Socle Technique (SAÉ Suivi de Candidatures)

---

## 1. Initialisation du Monorepo (Backend, Frontend & Git)

```bash
# Création de la structure racine et initialisation Git
mkdir sae-candidatures
cd sae-candidatures
git init
mkdir -p api/src/{config,entities,middlewares,routes,controllers,schemas} db

# Initialisation du Backend (Express + TypeScript + TypeORM + Zod + Swagger)
cd api
npm init -y
npm install express cors dotenv bcrypt jsonwebtoken zod typeorm reflect-metadata pg swagger-ui-express swagger-jsdoc
npm install -D typescript @types/node @types/express @types/cors @types/bcrypt @types/jsonwebtoken @types/swagger-ui-express @types/swagger-jsdoc tsx
npx tsc --init
cd ..

# Initialisation du Frontend (Next.js + TypeScript + Tailwind CSS)
npx create-next-app@latest web --typescript --tailwind --eslint --app --src-dir --no-import-alias
rm -rf web/.git # Suppression du dépôt Git imbriqué créé par Next.js
```

---

## 2. Configuration Git & Variables d'Environnement

### `.gitignore` (à la racine du monorepo)

```gitignore
node_modules/
dist/
.next/
out/
build/
.env
.env*.local
*.log
.DS_Store
```

### `.env.example` (versionné) & `.env` (local, ignoré par Git)

```env
# Backend API
PORT=3000
JWT_SECRET=change_moi_par_un_secret_long_et_aleatoire

# Base de données PostgreSQL (Docker en local)
DB_HOST=db
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=candidatures_db

# Optionnel : URL complète pour le déploiement (Render / Neon)
# DATABASE_URL=postgresql://user:password@host:5432/dbname

# Frontend Next.js
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

---

## 3. Configuration TypeScript & Scripts NPM (`api/`)

### `api/tsconfig.json`

Activations indispensables pour les décorateurs TypeORM (`experimentalDecorators`, `emitDecoratorMetadata`) et les types Node.js (`types: ["node"]`) :

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "rootDir": "./src",
    "outDir": "./dist",
    "types": ["node"],
    "strict": true,
    "esModuleInterop": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "strictPropertyInitialization": false,
    "skipLibCheck": true
  },
  "include": ["src/**/*"]
}
```

### `api/package.json` (scripts)

```json
"scripts": {
  "dev": "tsx watch src/server.ts",
  "build": "tsc",
  "start": "node dist/server.js"
}
```

---

## 4. Base de Données PostgreSQL (`db/init.sql`)

Création des 5 tables avec contraintes d'intégrité (`ON DELETE CASCADE`, `UNIQUE` sur `candidature_id` pour la relation 1-1, table de jointure `candidature_tags` pour la relation N-N) et insertion d'un jeu de données de test.

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    mot_de_passe_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE candidatures (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    entreprise VARCHAR(150) NOT NULL,
    titre_poste VARCHAR(150) NOT NULL,
    texte_offre TEXT,
    lien_offre VARCHAR(500),
    cv_nom VARCHAR(150),
    cv_lien VARCHAR(500),
    statut VARCHAR(30) NOT NULL DEFAULT 'a_envoyer',
    date_candidature DATE DEFAULT CURRENT_DATE,
    remarques TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Relation 1-1 (UNIQUE sur candidature_id)
CREATE TABLE lettres_motivation (
    id SERIAL PRIMARY KEY,
    candidature_id INTEGER UNIQUE NOT NULL REFERENCES candidatures(id) ON DELETE CASCADE,
    contenu TEXT NOT NULL
);

CREATE TABLE tags (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(50) NOT NULL,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
);

-- Relation N-N
CREATE TABLE candidature_tags (
    candidature_id INTEGER NOT NULL REFERENCES candidatures(id) ON DELETE CASCADE,
    tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (candidature_id, tag_id)
);

-- Jeu de données minimal (mot de passe en clair pour les 2 comptes : "Password123!")
INSERT INTO users (nom, email, mot_de_passe_hash) VALUES
('Alice Martin', 'alice@test.fr', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW'),
('Karim Benali', 'karim@test.fr', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW');

INSERT INTO candidatures (user_id, entreprise, titre_poste, texte_offre, lien_offre, cv_nom, cv_lien, statut) VALUES
(1, 'Doctolib', 'Alternance Développeur Fullstack JS', 'Stack React / Node.js / PostgreSQL...', '[https://exemple.fr/1](https://exemple.fr/1)', 'CV_Alice_2026.pdf', '[https://drive.google.com/cv1](https://drive.google.com/cv1)', 'entretien'),
(1, 'Qonto', 'Alternance Backend TypeScript', 'API REST, microservices et Docker...', '[https://exemple.fr/2](https://exemple.fr/2)', 'CV_Alice_2026.pdf', '[https://drive.google.com/cv1](https://drive.google.com/cv1)', 'envoyee'),
(1, 'Alan', 'Développeur Web Junior', 'Produit santé, équipe agile...', '[https://exemple.fr/3](https://exemple.fr/3)', 'CV_Alice_2026.pdf', '[https://drive.google.com/cv1](https://drive.google.com/cv1)', 'a_envoyer'),
(2, 'BlaBlaCar', 'Alternance DevOps / Backend', 'Docker, Kubernetes, PostgreSQL...', '[https://exemple.fr/4](https://exemple.fr/4)', 'CV_Karim.pdf', '[https://drive.google.com/cv2](https://drive.google.com/cv2)', 'relancee'),
(2, 'Datadog', 'Software Engineer Intern', 'Observabilité et systèmes distribués...', '[https://exemple.fr/5](https://exemple.fr/5)', 'CV_Karim.pdf', '[https://drive.google.com/cv2](https://drive.google.com/cv2)', 'refusee');

INSERT INTO lettres_motivation (candidature_id, contenu) VALUES
(1, 'Madame, Monsieur, passionnée par le développement web, je souhaite rejoindre Doctolib...'),
(2, 'Bonjour, votre stack TypeScript correspond parfaitement à mon parcours...');

INSERT INTO tags (nom, user_id) VALUES
('Backend', 1),
('Paris', 1),
('Fullstack', 1),
('DevOps', 2);

INSERT INTO candidature_tags (candidature_id, tag_id) VALUES
(1, 2),
(1, 3),
(2, 1),
(2, 2),
(4, 4);
```

---

## 5. Modèles TypeORM (`api/src/entities/`)

### `api/src/entities/User.ts`

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from "typeorm";
import { Candidature } from "./Candidature";
import { Tag } from "./Tag";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nom: string;

  @Column({ unique: true })
  email: string;

  @Column({ name: "mot_de_passe_hash" })
  motDePasseHash: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @OneToMany(() => Candidature, (candidature) => candidature.user)
  candidatures: Candidature[];

  @OneToMany(() => Tag, (tag) => tag.user)
  tags: Tag[];
}
```

### `api/src/entities/Candidature.ts`

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToOne,
  ManyToMany,
  JoinColumn,
  JoinTable,
} from "typeorm";
import { User } from "./User";
import { LettreMotivation } from "./LettreMotivation";
import { Tag } from "./Tag";

@Entity("candidatures")
export class Candidature {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "user_id" })
  userId: number;

  @ManyToOne(() => User, (user) => user.candidatures, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user: User;

  @Column()
  entreprise: string;

  @Column({ name: "titre_poste" })
  titrePoste: string;

  @Column({ name: "texte_offre", type: "text", nullable: true })
  texteOffre?: string;

  @Column({ name: "lien_offre", nullable: true })
  lienOffre?: string;

  @Column({ name: "cv_nom", nullable: true })
  cvNom?: string;

  @Column({ name: "cv_lien", nullable: true })
  cvLien?: string;

  @Column({ default: "a_envoyer" })
  statut: string;

  @Column({ name: "date_candidature", type: "date", nullable: true })
  dateCandidature?: string;

  @Column({ type: "text", nullable: true })
  remarques?: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @OneToOne(() => LettreMotivation, (lettre) => lettre.candidature)
  lettre?: LettreMotivation;

  @ManyToMany(() => Tag, (tag) => tag.candidatures)
  @JoinTable({
    name: "candidature_tags",
    joinColumn: { name: "candidature_id", referencedColumnName: "id" },
    inverseJoinColumn: { name: "tag_id", referencedColumnName: "id" },
  })
  tags: Tag[];
}
```

### `api/src/entities/LettreMotivation.ts`

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from "typeorm";
import { Candidature } from "./Candidature";

@Entity("lettres_motivation")
export class LettreMotivation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "candidature_id", unique: true })
  candidatureId: number;

  @OneToOne(() => Candidature, (candidature) => candidature.lettre, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "candidature_id" })
  candidature: Candidature;

  @Column({ type: "text" })
  contenu: string;
}
```

### `api/src/entities/Tag.ts`

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  ManyToMany,
  JoinColumn,
} from "typeorm";
import { User } from "./User";
import { Candidature } from "./Candidature";

@Entity("tags")
export class Tag {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nom: string;

  @Column({ name: "user_id" })
  userId: number;

  @ManyToOne(() => User, (user) => user.tags, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user: User;

  @ManyToMany(() => Candidature, (candidature) => candidature.tags)
  candidatures: Candidature[];
}
```

---

## 6. Connexion BDD & Serveur Express (`api/src/`)

### `api/src/config/data-source.ts`

```typescript
import "reflect-metadata";
import { DataSource } from "typeorm";
import { User } from "../entities/User";
import { Candidature } from "../entities/Candidature";
import { LettreMotivation } from "../entities/LettreMotivation";
import { Tag } from "../entities/Tag";

export const AppDataSource = new DataSource({
  type: "postgres",
  url: process.env.DATABASE_URL, // Utile pour le déploiement (Render / Neon)
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "postgres",
  database: process.env.DB_NAME || "candidatures_db",
  synchronize: false, // La BDD est initialisée par db/init.sql
  logging: false,
  entities: [User, Candidature, LettreMotivation, Tag],
});
```

### `api/src/server.ts`

```typescript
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

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: { title: "API Suivi Candidatures - SAE DDAW", version: "1.0.0" },
  },
  apis: ["./src/routes/*.ts"],
});
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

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
```

---

## 7. Conteneurisation Docker & Docker Compose

### Architecture des conteneurs

- **`Dockerfile` (`api/` et `web/`)** : recette de construction d'une image autonome à partir de `node:20-alpine` (copie du `package.json`, installation via `npm ci`, compilation `npm run build`, démarrage via `npm start`).
- **`docker-compose.yml`** : chef d'orchestre reliant 3 services sur un réseau interne :
  - **`db`** : PostgreSQL 16, exécute `db/init.sql` au premier démarrage et persiste les données dans le volume `pgdata`.
  - **`api`** : attend que `db` soit prête (`condition: service_healthy`), puis s'y connecte via le nom de service `DB_HOST=db`.
  - **`web`** : démarre le frontend Next.js sur le port `3001` une fois l'API lancée.

### `api/Dockerfile`

```dockerfile
FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
```

### `web/Dockerfile`

```dockerfile
FROM node:20-alpine
```

### Comprendre Docker & Commandes Utiles

#### Concepts clés du projet

- **Image (`Dockerfile`)** : modèle figé et autonome construit à partir d'une base légère (`node:20-alpine`) contenant les dépendances (`npm ci`) et le code compilé (`npm run build`).
- **Conteneur** : instance active créée et exécutée par le moteur Docker à partir d'une image.
- **Volume (`pgdata`)** : espace de stockage persistant géré par Docker en dehors du cycle de vie du conteneur, permettant de conserver les données PostgreSQL même après l'arrêt ou la recréation des conteneurs.
- **Docker Compose (`docker-compose.yml`)** : orchestrateur qui relie les 3 services sur un même réseau interne :
  - **`db`** : PostgreSQL 16, exécute `db/init.sql` au premier démarrage et persiste les données dans le volume `pgdata`.
  - **`api`** : attend que `db` soit prête (`condition: service_healthy`), puis s'y connecte via le nom de service `DB_HOST=db`.
  - **`web`** : démarre le frontend Next.js sur le port `3001` une fois l'API lancée.

#### Commandes Docker au quotidien

- **Construire les images et démarrer l'application** (indispensable après toute modification du code, d'un `Dockerfile` ou de `package.json`) :

  ```bash
  docker compose up --build
  ```

- **Démarrer ou relancer sans rebuild** (lorsqu'aucun fichier source ni dépendance n'a changé) :

  ```bash
  docker compose up
  ```

- **Arrêter et supprimer les conteneurs** (tout en conservant les données de la base dans le volume `pgdata`) :

  ```bash
  docker compose down
  ```

- **Réinitialiser complètement la base de données** (supprime le volume `pgdata` avec `-v` et rejoue `db/init.sql` à neuf) :
  ```bash
  docker compose down -v && docker compose up --build
  ```

## 8. Git rules and conventions (for collaborators)

Gardez main propre et toujours fonctionnel (on ne code pas directement dedans).
Utilisez un préfixe clair en minuscules avec des tirets , voici des exemples :

- feat/error-validation (erreurs + Zod)
- feat/auth-jwt (authentification)
- feat/candidatures-crud (routes candidatures)
- feat/web-dashboard (frontend)
- fix/docker-cors (correction d'un bug)

- Avant de commencer une tâche : récupère la version à jour de main et crée ta branche :

```
git switch main
git pull origin main
git switch -c feat/nom-de-la-tache

```

- Pendant que tu codes (à chaque petite avancée / fonction terminée) : sauvegarde localement avec des messages clairs (feat:, fix:, docs:) :

```
git status
git add .
git commit -m "feat: ajout de errorHandler et AppError"
```

- Quand ta tâche est prête : pousse ta branche sur GitHub et ouvre une Pull Request (PR) vers main

```
git push -u origin feat/nom-de-la-tache
```

# 06-12-2026

- je cree la class AppError qui vas ajouté le status (400, 404 , ...) a une erreur classique
  j'utilise

```
Object.setPrototypeOf(this, AppError.prototype);
```

pour bien attribuer le prototype AppError.prototype a l'objet erreur cree

- je vais cree ensuite error.middleware.ts

# 27-12-2026

creation de l'authentification jwt

POST /api/auth/register
POST /api/auth/login
GET /api/auth/me

- on ne renvoie pas le mot de passe hasher dans ces 3 derniers paths
- on utilisera un helper toPublicUser() qui ne gardera que id , nom, email, createdAt
- 409 conflict : si l'email exite deja lors de **POST /api/auth/register** on throw une erreur.
- 401 Unauthorized : si l'email est inconnu ou si le mot de passe est invalide (just un message generique pour ne pas faire fuiter quel champ est faux), et aussi dans le cas ou le token jwt est invalide ou absent sut **GET /api/auth/me**

- on cree le middleware d'authentification
  **api/src/middlewares/auth.middleware.ts**

# 29-12-2026

Finalisation, intégration et validation de l'authentification JWT (inscription et connexion) :

- **Gestion des erreurs (`api/src/utils/AppError.ts` & `api/src/middlewares/error.middleware.ts`)** :
  - Utilisation de la classe `AppError` avec `public readonly status: number` (défaut `400`).
  - Ajout du middleware global `errorHandler` à 4 paramètres (`err, req, res, next`) : intercepte les `AppError` pour renvoyer leur code HTTP (`err.status`) et renvoie `500 Internal Server Error` pour les erreurs inattendues.
- **Logique métier (`api/src/services/auth.service.ts`)** :
  - `registerUser` : vérification d'unicité de l'email (`409 Conflict` si déjà utilisé), hachage du mot de passe avec `bcrypt` (12 tours), sauvegarde en base et retour de l'utilisateur public (sans `motDePasseHash`).
  - `loginUser` : vérification du mot de passe avec `bcrypt.compare`, erreur générique `401 Unauthorized` si identifiants invalides, et génération du token JWT avec `jwt.sign`.
- **Contrôleurs (`api/src/controllers/auth.controller.ts`)** :
  - Validation des entrées avec Zod (`registerSchema`, `loginSchema`) renvoyant `400 Bad Request` en cas de champ manquant ou invalide (ex. `nom`, `email`, `motDePasse`).
  - Codes de succès : `201 Created` pour l'inscription, `200 OK` pour la connexion.
  - Transmission des erreurs au middleware global via `next(err)`.
- **Routes & Serveur (`api/src/routes/auth.routes.ts` & `api/src/server.ts`)** :
  - Exposition de `POST /register` et `POST /login` dans `authRouter`.
  - Montage dans `server.ts` dans le bon ordre : `cors()` → `express.json()` → `app.use("/api/auth", authRouter)` → `app.use(errorHandler)` tout en dernier.
  - Vérification de la compilation TypeScript dans `api/` avec `npx tsc --noEmit`.
- **Tests Postman & Docker** :
  - Correction de la table `users` manquante (`ERROR: relation "users" does not exist`) en réinitialisant le volume PostgreSQL pour rejouer `db/init.sql` :
    ```powershell
    docker compose down -v
    docker compose up --build
    ```
  - Validation sur `POST http://localhost:3000/api/auth/register` :
    - `400 Bad Request` si un champ requis (`nom`) est manquant.
    - `201 Created` avec retour de `{ user: { id, nom, email, createdAt } }` (sans le hash du mot de passe).

- Test de auth/register:
  ![alt text](image.png)

- Test 409 Conflict (doublon email)
  ![alt text](image-1.png)

- Test 401 Unauthorized (mauvais mot de passe)
  ![alt text](image-2.png)

- Test 200 OK (connexion valide + récupération du JWT)
  ![alt text](image-3.png)

### Suite — Correctif `errorHandler` & Route protégée `GET /api/auth/me`

- **Correctif (`api/src/middlewares/error.middleware.ts`)** :
  - Correction de la réponse JSON pour les `AppError` : retour de `error: err.message` (au lieu de `error: err.status`) pour afficher le vrai message d'erreur (ex. `"Cet email est deja utilisé"` en `409`, `"Identifiant invalides"` en `401`).
- **Nettoyage & sécurisation du middleware (`api/src/middlewares/auth.middleware.ts`)** :
  - Suppression de l'import inutile `object` depuis `zod`.
  - Extraction propre du token (`authHeader.slice(7).trim()`) et vérification du payload JWT (`userId` numérique positif fini, `email` de type `string`).
- **Route protégée `GET /api/auth/me`** :
  - `api/src/services/auth.service.ts` : ajout de `getCurrentUser(userId)` qui charge l'utilisateur en base et retourne `toPublicUser(user)` (ou `404` s'il est introuvable).
  - `api/src/controllers/auth.controller.ts` : ajout de `meController` utilisant `req.user` (ou `401` si absent) et renvoyant `{ user }` en `200 OK`.
  - `api/src/routes/auth.routes.ts` : exposition de `router.get("/me", requireAuth, meController)`.
- **Validation Postman complète (Authentification)** :
  - `POST /api/auth/register` : `400 Bad Request` (champ manquant), `201 Created` (succès sans `motDePasseHash`), `409 Conflict` (doublon email).
  - `POST /api/auth/login` : `401 Unauthorized` (mauvais mot de passe / message générique), `200 OK` (retour du `token` JWT + `user`).
  - `GET /api/auth/me` : `401 Unauthorized` (sans token), `401 Unauthorized` (token invalide), `200 OK` (token valide avec retour du `user` public).

- Test Sans token (401 Unauthorized)
  ![alt text](image-4.png)

- Test Token invalide (401 Unauthorized)
  ![alt text](image-5.png)

- Test Token valide (200 OK)
  ![alt text](image-6.png)

### CRUD Candidatures (`/api/candidatures`)

- Test Liste vide (200 OK)
  ![alt text](image-7.png)

- Test Création (201 Created)
  ![alt text](image-8.png)

- Test Modification (200 OK)
  ![alt text](image-9.png)

- Test Changement rapide de statut (200 OK)
  ![alt text](image-10.png)

- Test Statut invalide (400 Bad Request)
  ![alt text](image-11.png)

- Test ID invalide (400 Bad Request)
  ![alt text](image-12.png)

- Test Sans token (401 Unauthorized)
  ![alt text](image-13.png)

- Test Isolation cross-user (404 Not Found)
  ![alt text](image-14.png)

- Test Suppression (204 No Content)
  ![alt text](image-15.png)

- Test Supression de la meme candidature (404 Not Found)
  ![alt text](image-16.png)

Implémentation complète du module de gestion des candidatures avec validation Zod, transactions TypeORM et isolation stricte par utilisateur (`userId`).

- **Schémas Zod (`api/src/schemas/candidature.schema.ts`)** :
  - Création de `createCandidatureSchema`, `updateCandidatureSchema` et `updateStatutSchema` (liste fermée des statuts, gestion des URLs optionnelles).
  - Inférence des types TypeScript (`CreateCandidatureInput`, `UpdateCandidatureInput`) via `z.infer<typeof ...>`.
- **Logique métier & Transactions (`api/src/services/candidature.service.ts`)** :
  - `listCandidatures`, `getCandidatureById`, `createCandidature`, `updateCandidature`, `updateCandidatureStatut`, `deleteCandidature`.
  - Utilisation de `AppDataSource.transaction(async (manager) => ...)` pour garantir l'atomicité (tout ou rien) entre `candidatures`, `lettres_motivation` (relation 1-1 avec upsert) et `tags` (relation N-N).
  - **Isolation stricte par `userId`** : chaque requête filtre sur `{ id, userId }`. En cas d'inexistence ou d'accès cross-user, on renvoie **`404 Not Found`** (plutôt que `403`) pour ne pas révéler l'existence d'une ressource appartenant à un autre utilisateur.
  - Vérification de l'appartenance des `tagIds` à l'utilisateur connecté (`400 Bad Request` si un tag est invalide ou appartient à un autre compte).
- **Contrôleurs (`api/src/controllers/candidature.controller.ts`)** :
  - Helpers internes : `parseId` (vérifie que `req.params.id` est une `string` correspondant à un entier positif strict, sinon `400 Bad Request`) et `getUserId` (exige `req.user`, sinon `401 Unauthorized`).
  - Validation des payloads avec `safeParse` et retour structuré des erreurs via `parsed.error.flatten().fieldErrors`.
  - Codes HTTP utilisés : `200 OK` (lecture / mise à jour), `201 Created` (création), `204 No Content` (suppression), `400 Bad Request` (validation / ID invalide), `401 Unauthorized` (non authentifié), `404 Not Found` (ressource absente ou cross-user).
- **Routes & Serveur (`api/src/routes/candidature.routes.ts` & `api/src/server.ts`)** :
  - Protection globale de toutes les routes avec `candidatureRouter.use(requireAuth)`.
  - Endpoints exposés sous `/api/candidatures` : `GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `PATCH /:id/statut`, `DELETE /:id`.
  - Montage dans `server.ts` après `authRouter` et avant `errorHandler`.
- **Vérification & Tests Postman** :
  - Compilation TypeScript sans erreur (`npx tsc --noEmit`) et rebuild Docker (`docker compose up --build`).
  - **Comptes de test** : création de deux nouveaux comptes via `POST /api/auth/register` (`test.crud@exemple.fr` et `test.crud2@exemple.fr`), les hash présents dans `db/init.sql` ne correspondant pas au mot de passe en clair documenté.
  - **Validation complète** : liste vide (`200`), création (`201`), modification partielle avec upsert lettre (`200`), changement rapide de statut (`200`), statut invalide (`400`), ID invalide (`400`), sans token (`401`), isolation cross-user (`404`), suppression (`204`) et double suppression (`404`).

### Lettre de motivation- relation 1-1

Implémentation des endpoints dédiés à la gestion de la lettre de motivation associée à une candidature (relation 1-1 garantie par la contrainte `UNIQUE` sur `candidature_id`), avec pattern **upsert** (`UPDATE` + `INSERT`), transaction TypeORM et isolation stricte par utilisateur (`userId`).

- **Schéma Zod (`api/src/schemas/lettre.schema.ts`)** :
  - Création de `upsertLettreSchema` et du type inféré `UpsertLettreInput`.
  - Validation du champ `contenu` : chaîne de caractères requise, nettoyée avec `.trim()` (refuse les chaînes composées uniquement d'espaces), minimum 1 caractère et maximum 20 000 caractères.
- **Logique métier & Transaction (`api/src/services/lettre.service.ts`)** :
  - Helper interne `assertOwnedCandidature(userId, candidatureId)` : vérifie systématiquement que la candidature `{ id: candidatureId, userId }` existe et appartient bien à l'utilisateur connecté ; sinon lève une erreur **`404 Not Found`** (isolation cross-user).
  - `getLettreByCandidature` : renvoie la lettre associée à la candidature, ou `null` si aucune lettre n'a encore été rédigée.
  - `upsertLettreForCandidature` : exécute une transaction TypeORM (`AppDataSource.transaction`) pour créer la lettre si elle n'existe pas (`INSERT`, `created: true`) ou mettre à jour son contenu si elle existe déjà (`UPDATE`, `created: false`).
- **Contrôleurs (`api/src/controllers/lettre.controller.ts`)** :
  - Réutilisation des helpers sécurisés `parseId` (`400 Bad Request` si `:id` n'est pas un entier positif strict) et `getUserId` (`401 Unauthorized` si `req.user` est absent).
  - `getLettreController` : renvoie **`200 OK`** avec `{ lettre }` (ou `{ lettre: null }` si absente).
  - `upsertLettreController` : valide le body avec `safeParse` (`400 Bad Request` + `flatten().fieldErrors` en cas d'erreur), puis renvoie **`201 Created`** lors de la création initiale (`created === true`) ou **`200 OK`** lors d'une mise à jour.
- **Routes (`api/src/routes/candidature.routes.ts`)** :
  - Montage en sous-routes de `/api/candidatures` (donc déjà protégées par `requireAuth`) :
    - `GET /api/candidatures/:id/lettre`
    - `PUT /api/candidatures/:id/lettre`
- **Vérification & Tests Postman** :
  - Compilation TypeScript sans erreur (`npx tsc --noEmit`) et rebuild Docker (`docker compose up --build`).
  - **Validation complète** : lecture avec lettre existante (`200`), lecture sans lettre (`200` avec `{ lettre: null }`), création initiale via upsert (`201`), lecture de la lettre créée (`200`), mise à jour via upsert (`200`), contenu vide / espaces (`400`), ID invalide (`400`) et isolation cross-user (`404`).

- Test Lecture quand il y a une lettre (200 OK)
  ![alt text](image-17.png)

- Test GET sans lettre (200 OK)
  ![alt text](image-18.png)

- Test Création d'une lettre — upsert INSERT (201 Created)
  ![alt text](image-19.png)

- Test Lecture de la lettre créée (200 OK)
  ![alt text](image-20.png)

- Test Mise à jour d'une lettre existante — upsert UPDATE (200 OK)
  ![alt text](image-21.png)

- Test Contenu vide / espaces (400 Bad Request)
  ![alt text](image-22.png)

- Test ID invalide (400 Bad Request)
  ![alt text](image-23.png)

- Test Isolation cross-user (404 Not Found)
  ![alt text](image-24.png)

# 30-12-2026

### Gestion des Tags (Relation N-N)

Chaque utilisateur gère son propre catalogue de tags et peut associer plusieurs tags à plusieurs candidatures via la table de jointure `candidature_tags`. Toutes les routes sont protégées par le middleware JWT (`requireAuth`) et isolées par `userId`.

#### Endpoints

| Méthode  | Route                               | Description                                                                           | Codes HTTP                        |
| :------- | :---------------------------------- | :------------------------------------------------------------------------------------ | :-------------------------------- |
| `GET`    | `/api/tags`                         | Liste les tags de l'utilisateur connecté (triés par `nom ASC`)                        | `200`, `401`                      |
| `POST`   | `/api/tags`                         | Crée un tag pour l'utilisateur connecté (`{ "nom": "..." }`)                          | `201`, `400`, `401`, `409`        |
| `POST`   | `/api/candidatures/:id/tags`        | Associe un tag existant à une candidature (`{ "tagId": 5 }`)                          | `200`, `400`, `401`, `404`, `409` |
| `DELETE` | `/api/candidatures/:id/tags/:tagId` | Retire l'association entre un tag et une candidature (le tag reste dans le catalogue) | `204`, `400`, `401`, `404`        |

#### Choix techniques & règles métier

- **Unicité par utilisateur** : contrainte `UNIQUE (user_id, nom)` dans `db/init.sql` (table `tags`) et vérification insensible à la casse (`LOWER(tag.nom) = LOWER(:nom)`) dans `tag.service.ts`. Un doublon renvoie **`409 Conflict`** (y compris via interception du code PostgreSQL `23505` en cas de requêtes concurrentes).
- **Transactions** : l'association (`attachTagToCandidature`) et la dissociation (`detachTagFromCandidature`) sont exécutées dans `AppDataSource.transaction(...)` afin de garantir la cohérence de la table de jointure `candidature_tags`.
- **Isolation stricte** : un utilisateur ne peut ni associer le tag d'un autre compte ni modifier une candidature qui ne lui appartient pas (**`404 Not Found`**).
- **Validation** : schémas Zod (`createTagSchema`, `attachTagSchema`) et validation des paramètres `:id` / `:tagId` entiers positifs (**`400 Bad Request`**).

- Test Créer un tag (201 Created)
  ![alt text](image-25.png)

- Test Doublon de tag pour le même utilisateur (409 Conflict)
  ![alt text](image-26.png)

- Test Même nom de tag pour un autre utilisateur (201 Created)
  ![alt text](image-27.png)

- Test Validation Zod : nom vide (400 Bad Request)
  ![alt text](image-28.png)

- Test Associer un tag à une candidature (200 OK)
  ![alt text](image-29.png)

- Test Doublon d'association (409 Conflict)
  ![alt text](image-30.png)

- Test Retirer un tag d'une candidature (204 No Content)
  ![alt text](image-31.png)

- Test Retirer une association déjà supprimée (404 Not Found)
  ![alt text](image-32.png)

- Test Sans authentification (401 Unauthorized)
  ![alt text](image-33.png)

- Test Paramètre :id ou tagId invalide (400 Bad Request)
  ![alt text](image-34.png)
  ![alt text](image-35.png)

- Test Isolation cross-user (404 Not Found)
  ![alt text](image-37.png)
  ![alt text](image-38.png)

### Documentation API (Swagger / OpenAPI)

La documentation interactive de l'ensemble de l'API est générée en **OpenAPI 3.0** et accessible via **Swagger UI** à l'adresse :

- `http://localhost:3000/api-docs` _(accessible sans authentification)_

#### Contenu documenté

- **Santé** : `GET /api/health`
- **Authentification** : `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Candidatures** : `GET /api/candidatures`, `GET /api/candidatures/:id`, `POST /api/candidatures`, `PATCH /api/candidatures/:id`, `PATCH /api/candidatures/:id/statut`, `DELETE /api/candidatures/:id`
- **Lettre de motivation (1-1)** : `GET /api/candidatures/:id/lettre`, `PUT /api/candidatures/:id/lettre` (`201` à la création, `200` à la mise à jour)
- **Tags (N-N)** : `GET /api/tags`, `POST /api/tags`, `POST /api/candidatures/:id/tags`, `DELETE /api/candidatures/:id/tags/:tagId`

#### Organisation technique

- La spécification complète (schémas `User`, `Candidature`, `LettreMotivation`, `Tag`, réponses d'erreurs `ValidationError` / `ErrorResponse` et routes) est centralisée dans `api/src/config/swagger.ts`.
- Le schéma de sécurité **`bearerAuth` (JWT)** est configuré pour tester les routes protégées directement depuis Swagger UI via le bouton **Authorize** (coller le token obtenu via `POST /api/auth/login`).

### Frontend Next.js & Design System (`feat/web-auth`)

L'interface web (`web/`) est construite avec **Next.js**, **TypeScript** et **Tailwind CSS**, en suivant les principes de **design-skills.pdf** (personnalité, hiérarchie typographique, contrastes, cohérence des icônes et profondeur mesurée).

#### Direction artistique & tokens

- **Personnalité** : _Minimalist/Simple_ avec une touche _Startup/Upbeat_ — interfaces aérées, lecture confortable, pas de texte justifié.
- **Couleur principale** : violet (`#6D28D9` en thème clair, `#8B5CF6` en thème sombre) pour les actions clés et l'identité visuelle.
- **Thèmes & contrastes** : mode **clair** par défaut et **toggle sombre** persistant (`localStorage` + attribut/classe de thème), sans noir pur (`#000000`) et avec un ratio de contraste visé ≥ 4.5:1 pour le texte courant.
- **Typographie & géométrie** : police unique **Inter** (`next/font/google`), coins arrondis cohérents (`rounded-lg` sur contrôles, `rounded-xl` sur cartes), ombres légères ciblées au survol/modales, icônes SVG uniformes.

#### Authentification, navigation & garde d'accès

- **Pages dédiées** : `/login` et `/register` (validation alignée Zod côté formulaire, affichage des erreurs `400`/`401`/`409`).
- **Parcours d'inscription** : après création du compte (`POST /api/auth/register`), redirection explicite vers `/login?registered=1` afin de se reconnecter.
- **Helper session (`src/lib/auth.ts`)** : centralise la gestion du JWT (`Authorization: Bearer <token>`) et la synchronisation du cookie `sae_token` (`SameSite=Lax; Path=/`).
- **Client API (`src/lib/api.ts`)** : injection automatique du header `Bearer`, gestion centralisée des erreurs (`ApiError`) et purge/redirection vers `/login` sur `401`.
- **Protection `/dashboard`** : `middleware.ts` bloque l'accès aux routes protégées sans cookie `sae_token` ; l'en-tête (`Navbar`) affiche l'utilisateur connecté (`GET /api/auth/me`), le toggle de thème et la déconnexion.
