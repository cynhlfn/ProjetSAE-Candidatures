import swaggerJsdoc from "swagger-jsdoc";

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API Suivi Candidatures - SAE DDAW",
      version: "1.0.0",
      description:
        "API REST sécurisée par JWT pour la gestion des candidatures, lettres de motivation (relation 1-1) et tags (relation N-N).",
    },
    servers: [
      {
        url: "http://localhost:3000",
        description: "Serveur local Docker",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            nom: { type: "string", example: "Alice Martin" },
            email: {
              type: "string",
              format: "email",
              example: "alice@test.fr",
            },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        Tag: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            nom: { type: "string", example: "TypeScript" },
            userId: { type: "integer", example: 1 },
          },
        },
        LettreMotivation: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            candidatureId: { type: "integer", example: 1 },
            contenu: {
              type: "string",
              example:
                "Madame, Monsieur, je souhaite rejoindre votre équipe...",
            },
          },
        },
        Candidature: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            userId: { type: "integer", example: 1 },
            entreprise: { type: "string", example: "Doctolib" },
            titrePoste: {
              type: "string",
              example: "Alternance Développeur Fullstack JS",
            },
            texteOffre: { type: "string", nullable: true },
            lienOffre: {
              type: "string",
              nullable: true,
              example: "https://exemple.fr/1",
            },
            cvNom: {
              type: "string",
              nullable: true,
              example: "CV_Alice_2026.pdf",
            },
            cvLien: {
              type: "string",
              nullable: true,
              example: "https://drive.google.com/cv1",
            },
            statut: {
              type: "string",
              enum: [
                "a_envoyer",
                "envoyee",
                "relancee",
                "entretien",
                "refusee",
                "acceptee",
              ],
              example: "entretien",
            },
            dateCandidature: {
              type: "string",
              format: "date",
              nullable: true,
              example: "2026-12-30",
            },
            remarques: { type: "string", nullable: true },
            createdAt: { type: "string", format: "date-time" },
            lettre: {
              $ref: "#/components/schemas/LettreMotivation",
              nullable: true,
            },
            tags: {
              type: "array",
              items: { $ref: "#/components/schemas/Tag" },
            },
          },
        },
        ValidationError: {
          type: "object",
          properties: {
            message: { type: "string", example: "Données invalides" },
            errors: {
              type: "object",
              additionalProperties: {
                type: "array",
                items: { type: "string" },
              },
            },
          },
        },
        ErrorResponse: {
          type: "object",
          properties: {
            message: { type: "string", example: "Ressource introuvable" },
          },
        },
      },
    },
    paths: {
      "/api/health": {
        get: {
          tags: ["Santé"],
          summary: "Vérifie l'état de l'API",
          responses: {
            200: {
              description: "API opérationnelle",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      status: { type: "string", example: "ok" },
                      message: {
                        type: "string",
                        example: "API opérationnelle",
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/auth/register": {
        post: {
          tags: ["Auth"],
          summary: "Inscription d'un nouvel utilisateur",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["nom", "email", "motDePasse"],
                  properties: {
                    nom: {
                      type: "string",
                      minLength: 2,
                      maxLength: 100,
                      example: "Alice Martin",
                    },
                    email: {
                      type: "string",
                      format: "email",
                      example: "alice@test.fr",
                    },
                    motDePasse: {
                      type: "string",
                      minLength: 8,
                      maxLength: 128,
                      example: "Password123!",
                    },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: "Utilisateur créé",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: { user: { $ref: "#/components/schemas/User" } },
                  },
                },
              },
            },
            400: {
              description: "Données d'inscription invalides",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ValidationError" },
                },
              },
            },
            409: {
              description: "Email déjà utilisé",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },
      "/api/auth/login": {
        post: {
          tags: ["Auth"],
          summary: "Connexion et récupération du JWT",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["email", "motDePasse"],
                  properties: {
                    email: {
                      type: "string",
                      format: "email",
                      example: "alice@test.fr",
                    },
                    motDePasse: { type: "string", example: "Password123!" },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Connexion réussie",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      token: { type: "string" },
                      user: { $ref: "#/components/schemas/User" },
                    },
                  },
                },
              },
            },
            400: {
              description: "Données de connexion invalides",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ValidationError" },
                },
              },
            },
            401: {
              description: "Identifiants invalides",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },
      "/api/auth/me": {
        get: {
          tags: ["Auth"],
          summary: "Profil de l'utilisateur connecté",
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Utilisateur courant",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: { user: { $ref: "#/components/schemas/User" } },
                  },
                },
              },
            },
            401: { description: "Authentification requise" },
          },
        },
      },
      "/api/candidatures": {
        get: {
          tags: ["Candidatures"],
          summary: "Liste les candidatures de l'utilisateur connecté",
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Liste des candidatures",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      candidatures: {
                        type: "array",
                        items: { $ref: "#/components/schemas/Candidature" },
                      },
                    },
                  },
                },
              },
            },
            401: { description: "Authentification requise" },
          },
        },
        post: {
          tags: ["Candidatures"],
          summary: "Crée une candidature",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["entreprise", "titrePoste"],
                  properties: {
                    entreprise: {
                      type: "string",
                      maxLength: 150,
                      example: "Qonto",
                    },
                    titrePoste: {
                      type: "string",
                      maxLength: 150,
                      example: "Alternance Backend TypeScript",
                    },
                    texteOffre: { type: "string" },
                    lienOffre: {
                      type: "string",
                      example: "https://exemple.fr/2",
                    },
                    cvNom: {
                      type: "string",
                      maxLength: 150,
                      example: "CV_Alice_2026.pdf",
                    },
                    cvLien: { type: "string" },
                    statut: {
                      type: "string",
                      enum: [
                        "a_envoyer",
                        "envoyee",
                        "relancee",
                        "entretien",
                        "refusee",
                        "acceptee",
                      ],
                    },
                    dateCandidature: {
                      type: "string",
                      format: "date",
                      example: "2026-12-30",
                    },
                    remarques: { type: "string" },
                    lettreContenu: { type: "string" },
                    tagIds: {
                      type: "array",
                      items: { type: "integer" },
                    },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: "Candidature créée",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      candidature: { $ref: "#/components/schemas/Candidature" },
                    },
                  },
                },
              },
            },
            400: {
              description: "Données de candidature invalides",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ValidationError" },
                },
              },
            },
            401: { description: "Authentification requise" },
          },
        },
      },
      "/api/candidatures/{id}": {
        get: {
          tags: ["Candidatures"],
          summary: "Détail d'une candidature",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" },
            },
          ],
          responses: {
            200: {
              description: "Candidature trouvée",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      candidature: { $ref: "#/components/schemas/Candidature" },
                    },
                  },
                },
              },
            },
            400: { description: "ID de candidature invalide" },
            401: { description: "Authentification requise" },
            404: { description: "Candidature introuvable" },
          },
        },
        patch: {
          tags: ["Candidatures"],
          summary: "Met à jour une candidature (partiel)",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Candidature" },
              },
            },
          },
          responses: {
            200: {
              description: "Candidature mise à jour",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      candidature: { $ref: "#/components/schemas/Candidature" },
                    },
                  },
                },
              },
            },
            400: { description: "Données ou ID invalide" },
            401: { description: "Authentification requise" },
            404: { description: "Candidature introuvable" },
          },
        },
        delete: {
          tags: ["Candidatures"],
          summary: "Supprime une candidature",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" },
            },
          ],
          responses: {
            204: { description: "Supprimée" },
            400: { description: "ID invalide" },
            401: { description: "Authentification requise" },
            404: { description: "Candidature introuvable" },
          },
        },
      },
      "/api/candidatures/{id}/statut": {
        patch: {
          tags: ["Candidatures"],
          summary: "Change uniquement le statut d'une candidature",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["statut"],
                  properties: {
                    statut: {
                      type: "string",
                      enum: [
                        "a_envoyer",
                        "envoyee",
                        "relancee",
                        "entretien",
                        "refusee",
                        "acceptee",
                      ],
                      example: "entretien",
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Statut mis à jour",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      candidature: { $ref: "#/components/schemas/Candidature" },
                    },
                  },
                },
              },
            },
            400: { description: "Statut ou ID invalide" },
            401: { description: "Authentification requise" },
            404: { description: "Candidature introuvable" },
          },
        },
      },
      "/api/candidatures/{id}/lettre": {
        get: {
          tags: ["Lettre de motivation"],
          summary: "Récupère la lettre de motivation (relation 1-1)",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" },
            },
          ],
          responses: {
            200: {
              description: "Lettre récupérée",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      lettre: { $ref: "#/components/schemas/LettreMotivation" },
                    },
                  },
                },
              },
            },
            400: { description: "ID de candidature invalide" },
            401: { description: "Authentification requise" },
            404: { description: "Candidature ou lettre introuvable" },
          },
        },
        put: {
          tags: ["Lettre de motivation"],
          summary: "Crée ou met à jour la lettre de motivation (upsert 1-1)",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["contenu"],
                  properties: {
                    contenu: {
                      type: "string",
                      minLength: 1,
                      maxLength: 20000,
                      example:
                        "Madame, Monsieur, je vous adresse ma candidature...",
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Lettre mise à jour",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      lettre: { $ref: "#/components/schemas/LettreMotivation" },
                    },
                  },
                },
              },
            },
            201: {
              description: "Lettre créée",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      lettre: { $ref: "#/components/schemas/LettreMotivation" },
                    },
                  },
                },
              },
            },
            400: {
              description: "Contenu de la lettre ou ID invalide",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ValidationError" },
                },
              },
            },
            401: { description: "Authentification requise" },
            404: { description: "Candidature introuvable" },
          },
        },
      },
      "/api/tags": {
        get: {
          tags: ["Tags"],
          summary: "Liste les tags de l'utilisateur connecté",
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Tags triés par nom ASC",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      tags: {
                        type: "array",
                        items: { $ref: "#/components/schemas/Tag" },
                      },
                    },
                  },
                },
              },
            },
            401: { description: "Authentification requise" },
          },
        },
        post: {
          tags: ["Tags"],
          summary:
            "Crée un tag (unique par utilisateur, insensible à la casse)",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["nom"],
                  properties: {
                    nom: {
                      type: "string",
                      minLength: 1,
                      maxLength: 50,
                      example: "TypeScript",
                    },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: "Tag créé",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: { tag: { $ref: "#/components/schemas/Tag" } },
                  },
                },
              },
            },
            400: {
              description: "Données du tag invalides",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ValidationError" },
                },
              },
            },
            401: { description: "Authentification requise" },
            409: {
              description: "Tag déjà existant pour cet utilisateur",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },
      "/api/candidatures/{id}/tags": {
        post: {
          tags: ["Tags"],
          summary: "Associe un tag à une candidature (relation N-N)",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["tagId"],
                  properties: {
                    tagId: { type: "integer", example: 1 },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Association créée",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      candidature: { $ref: "#/components/schemas/Candidature" },
                    },
                  },
                },
              },
            },
            400: { description: "Paramètres invalides" },
            401: { description: "Authentification requise" },
            404: { description: "Candidature ou tag introuvable" },
            409: { description: "Tag déjà associé" },
          },
        },
      },
      "/api/candidatures/{id}/tags/{tagId}": {
        delete: {
          tags: ["Tags"],
          summary: "Retire l'association entre un tag et une candidature",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" },
            },
            {
              name: "tagId",
              in: "path",
              required: true,
              schema: { type: "integer" },
            },
          ],
          responses: {
            204: { description: "Association retirée" },
            400: { description: "ID invalide" },
            401: { description: "Authentification requise" },
            404: { description: "Candidature ou association introuvable" },
          },
        },
      },
    },
  },
  apis: [],
});
