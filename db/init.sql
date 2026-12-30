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
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE (user_id, nom)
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
(1, 'Doctolib', 'Alternance Développeur Fullstack JS', 'Stack React / Node.js / PostgreSQL...', 'https://exemple.fr/1', 'CV_Alice_2026.pdf', 'https://drive.google.com/cv1', 'entretien'),
(1, 'Qonto', 'Alternance Backend TypeScript', 'API REST, microservices et Docker...', 'https://exemple.fr/2', 'CV_Alice_2026.pdf', 'https://drive.google.com/cv1', 'envoyee'),
(1, 'Alan', 'Développeur Web Junior', 'Produit santé, équipe agile...', 'https://exemple.fr/3', 'CV_Alice_2026.pdf', 'https://drive.google.com/cv1', 'a_envoyer'),
(2, 'BlaBlaCar', 'Alternance DevOps / Backend', 'Docker, Kubernetes, PostgreSQL...', 'https://exemple.fr/4', 'CV_Karim.pdf', 'https://drive.google.com/cv2', 'relancee'),
(2, 'Datadog', 'Software Engineer Intern', 'Observabilité et systèmes distribués...', 'https://exemple.fr/5', 'CV_Karim.pdf', 'https://drive.google.com/cv2', 'refusee');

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