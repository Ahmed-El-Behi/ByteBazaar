# ByteBazaar

[![CI](https://github.com/Ahmed-El-Behi/ByteBazaar/actions/workflows/ci.yml/badge.svg)](https://github.com/Ahmed-El-Behi/ByteBazaar/actions/workflows/ci.yml)

**Le bazar des composants PC en Tunisie.** Boutique en ligne de composants PC et de périphériques (prix en dinars
tunisiens), avec un configurateur 3D qui garantit la compatibilité des pièces, un parcours d'achat complet et un
espace d'administration. Site bilingue (français / anglais), en thème clair ou sombre, sur ordinateur, tablette et
mobile.

| Dossier     | Rôle                                  | Technologies                                                    | Port |
| ----------- | ------------------------------------- | --------------------------------------------------------------- | ---- |
| `frontend/` | Site web                              | Angular 22 (composants autonomes, signals) · Three.js · Lucide  | 4200 |
| `backend/`  | API REST                              | NestJS 12 · Prisma 7 · PostgreSQL · Nodemailer                  | 3000 |
| `e2e/`      | Tests de bout en bout                 | Playwright                                                      | —    |

## Sommaire

1. [Fonctionnalités](#fonctionnalités)
2. [Architecture](#architecture)
3. [Installation](#installation)
4. [Comptes de démonstration](#comptes-de-démonstration)
5. [Outils de développement](#outils-de-développement)
6. [Structure du dépôt](#structure-du-dépôt)
7. [Règles métier](#règles-métier)
8. [Modèle de données](#modèle-de-données)
9. [Tests et qualité](#tests-et-qualité)
10. [Sécurité](#sécurité)
11. [Performances](#performances)
12. [Catalogue et données](#catalogue-et-données)
13. [Mise en production](#mise-en-production)
14. [Dépannage](#dépannage)
15. [Auteurs](#auteurs)

## Fonctionnalités

**Visiteur**

- Catalogue de 3 891 produits (14 catégories, 171 marques) : filtres par catégorie, marque, prix et disponibilité,
  recherche (nom, référence, marque, catégorie), tri par pertinence, prix ou nouveauté, pagination.
- Fiche produit avec caractéristiques techniques et suggestions de pièces compatibles.
- Configurateur PC 3D : 12 emplacements (7 pour l'unité centrale, 5 pour le poste de travail) ; seules les pièces
  compatibles avec la sélection sont proposées (socket, type de mémoire, format, longueur de la carte graphique,
  puissance de l'alimentation).
- Panier invité, pages d'information (à propos, contact, conditions de vente, confidentialité), page 404.

**Client**

- Inscription avec e-mail de bienvenue, connexion, mot de passe oublié (lien par e-mail).
- Panier enregistré côté serveur, adresses de livraison, commande avec quatre modes de paiement (à la livraison,
  virement, carte ou PayPal simulés) et e-mail de confirmation.
- Suivi daté de chaque étape, e-mail à chaque changement de statut, facture imprimable (TVA 19 %), annulation
  tant que la préparation n'a pas commencé.
- Espace client : profil, adresses, historique des commandes, configurations PC enregistrées.

**Administrateur**

- Tableau de bord sur 7, 30, 90 jours ou 12 mois : chiffre d'affaires, commandes, panier moyen, nouveaux clients
  (avec l'évolution par rapport à la période précédente), courbe du chiffre d'affaires, statuts, modes de paiement,
  ventes par catégorie, meilleures ventes, produits à réapprovisionner.
- Commandes : pagination côté serveur, filtres (« à traiter », « virements en attente »…), recherche, passage au
  statut suivant, validation des paiements, annulation, historique des statuts avec leur auteur.
- Stock : réapprovisionnement, retour, ajustement ; chaque mouvement est tracé ; alertes de stock faible.

## Architecture

```
┌─────────────────────┐   HTTP / JSON    ┌──────────────────────┐   SQL (Prisma)   ┌──────────────┐
│  Site Angular       │ ───────────────▶ │  API NestJS          │ ───────────────▶ │  PostgreSQL  │
│  (navigateur)       │ ◀─────────────── │  /auth /products     │ ◀─────────────── │  27 tables   │
│  /api → API         │  cookie session  │  /orders /admin …    │                  └──────────────┘
└─────────────────────┘                  └──────────┬───────────┘
                                                    │ SMTP (Nodemailer)
                                                    ▼
                                             e-mails clients
```

- Le site n'accède jamais à la base : toutes les données passent par l'API (43 routes REST documentées par Swagger).
- Le site appelle l'API sur `/api` (même domaine) : relais par `ng serve` en développement, par
  `frontend/scripts/serve.mjs` pour le build de production, par un reverse proxy en production.
- L'API est découpée en modules (`auth`, `catalog`, `cart`, `order`, `configurator`, `admin`, `mail`) ; chaque corps
  de requête est validé par un DTO ; les règles métier sont des fonctions pures testées
  (`order/order-status.ts`, `configurator/compatibility.ts`, `admin/order-filters.ts`).
- Les messages de l'API suivent la langue du site (en-tête `Accept-Language`).

## Installation

En suivant ces étapes, vous obtenez **exactement le même site** que celui de la démonstration : le catalogue complet
(3 891 produits avec leurs photos), le stock, 1 200 clients fictifs, environ 3 700 commandes réparties depuis
janvier 2024, et deux comptes prêts à l'emploi. Durée : environ 10 minutes.

Vous aurez besoin de **deux terminaux** : un pour l'API, un pour le site. Sous Windows, ouvrez le dossier dans
l'Explorateur, faites *clic droit* → *Ouvrir dans le Terminal* (PowerShell).

### Étape 1 — Installer les logiciels (une seule fois)

| Logiciel                                           | Version                       | Après l'installation, vérifier avec |
| -------------------------------------------------- | ----------------------------- | ----------------------------------- |
| [Node.js](https://nodejs.org) (version « LTS »)    | 22.22 ou plus (24 conseillée) | `node -v`                           |
| [PostgreSQL](https://www.postgresql.org/download/) | 16 ou plus                    | voir ci-dessous                     |
| [Git](https://git-scm.com) (facultatif)            | —                             | `git --version`                     |

Pendant l'installation de PostgreSQL, **notez le mot de passe choisi pour l'utilisateur `postgres`** : il servira à
l'étape 3. Gardez le port proposé (5432). Il n'est pas nécessaire de créer la base de données : elle sera créée
automatiquement à l'étape 4. Pour vérifier que PostgreSQL fonctionne, ouvrez *pgAdmin* (installé avec lui) et
connectez-vous au serveur avec ce mot de passe.

### Étape 2 — Récupérer le projet

Avec Git :

```bash
git clone https://github.com/Ahmed-El-Behi/ByteBazaar.git
cd ByteBazaar
```

Ou sans Git : décompresser l'archive du projet, puis ouvrir un terminal dans le dossier `ByteBazaar` (celui qui
contient `backend`, `frontend` et ce fichier `README.md`).

### Étape 3 — Configurer l'API

Dans le terminal, depuis le dossier `ByteBazaar` :

```bash
cd backend
cp .env.example .env
```

(Dans l'invite de commandes `cmd` de Windows, remplacer `cp` par `copy`.)

Ouvrir le fichier `backend/.env` avec un éditeur de texte et modifier **deux lignes seulement** :

1. **`DATABASE_URL`** : remplacer `motdepasse` par le mot de passe de l'utilisateur `postgres` (étape 1).
   Avec le mot de passe `Azerty123`, la ligne devient :

   ```
   DATABASE_URL="postgresql://postgres:Azerty123@localhost:5432/bytebazaar?schema=public"
   ```

   Si le mot de passe contient un de ces caractères, l'écrire ainsi : `@` → `%40`, `:` → `%3A`, `/` → `%2F`,
   `#` → `%23`, `?` → `%3F`, `%` → `%25` (exemple : `pass@2026` s'écrit `pass%402026`).

2. **`JWT_SECRET`** : coller entre les guillemets une longue chaîne aléatoire, générée par cette commande :

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

   ```
   JWT_SECRET="7f3c9a…(64 caractères)…"
   ```

Laisser toutes les autres lignes telles quelles. Les e-mails sont facultatifs (voir
[Recevoir les e-mails](#recevoir-les-e-mails-facultatif)) : sans eux, tout le site fonctionne.

### Étape 4 — Installer l'API et remplir la base (terminal 1)

Toujours dans `backend/` :

```bash
npm install
npm run setup
```

- `npm install` télécharge les dépendances (1 à 3 minutes). Les lignes `npm warn` qui peuvent s'afficher sont
  normales.
- `npm run setup` crée la base `bytebazaar`, ses tables, puis charge le catalogue, le stock et les données de
  démonstration (environ 1 minute). La fin de l'affichage doit ressembler à :

  ```
  ===== DONNÉES DE DÉMONSTRATION =====
  Clients fictifs : 1201 …
  Commandes créées : 3720 depuis le 01/01/2024 …
  Comptes de démonstration :
    client : client@bytebazaar.test / ClientDemo2026
    admin  : admin@bytebazaar.test / AdminDemo2026
  ```

### Étape 5 — Lancer l'API (terminal 1)

```bash
npm run start:dev
```

Attendre la ligne `Nest application successfully started`. Pour vérifier, ouvrir http://localhost:3000/health
dans le navigateur : la page doit afficher `{"status":"ok","database":"connected"}`.

**Laisser ce terminal ouvert** : l'API s'arrête si on le ferme. (Un avertissement `preview-email is not installed`
peut s'afficher : il est sans conséquence.)

### Étape 6 — Lancer le site (terminal 2)

Ouvrir un **second terminal** dans le dossier `ByteBazaar`, puis :

```bash
cd frontend
npm install
npm start
```

Attendre la ligne `Local: http://localhost:4200/`, puis ouvrir **http://localhost:4200** dans le navigateur.
Laisser ce terminal ouvert lui aussi.

### Étape 7 — Vérifier que tout fonctionne

- La page d'accueil affiche **3 891 produits, 14 catégories, 171 marques**, et le catalogue montre les photos.
- *Connexion* avec `admin@bytebazaar.test` / `AdminDemo2026`, puis menu **Admin** : le tableau de bord affiche le
  chiffre d'affaires, les commandes et la courbe des ventes.
- Se déconnecter, puis *Connexion* avec `client@bytebazaar.test` / `ClientDemo2026` : *Mon compte* →
  *Mes commandes* liste une vingtaine de commandes.

### Les fois suivantes

L'installation n'est à faire qu'une fois. Pour relancer le site plus tard :

- terminal 1, dans `ByteBazaar/backend` : `npm run start:dev` ;
- terminal 2, dans `ByteBazaar/frontend` : `npm start` ;
- puis ouvrir http://localhost:4200.

Pour repartir d'une base neuve (toutes les données de démonstration recréées) : supprimer la base `bytebazaar` dans
pgAdmin, puis relancer `npm run setup` dans `backend/`.

### Recevoir les e-mails (facultatif)

Le site envoie quatre e-mails : bienvenue, confirmation de commande, changement de statut, mot de passe oublié. Pour
les recevoir avec un compte Gmail :

1. Activer la validation en deux étapes du compte Google, puis créer un **mot de passe d'application**
   (*Compte Google* → *Sécurité* → *Mots de passe des applications*).
2. Dans `backend/.env`, renseigner `SMTP_USER="votre.adresse@gmail.com"` et `SMTP_PASS="…"` (le mot de passe
   d'application, sans espaces). Laisser `SMTP_HOST="smtp.gmail.com"` et `SMTP_PORT=465`.
3. Relancer l'API (`Ctrl + C`, puis `npm run start:dev`).

Les e-mails partent vers l'adresse du client. Les comptes de démonstration et les clients fictifs n'en reçoivent
jamais : pour tester, créer un compte avec *Inscription* et une adresse réelle.

### Variables d'environnement (`backend/.env`)

| Variable                                           | Obligatoire | Rôle                                                                      |
| -------------------------------------------------- | ----------- | ------------------------------------------------------------------------- |
| `DATABASE_URL`                                     | oui         | Connexion à PostgreSQL                                                    |
| `JWT_SECRET`                                       | oui         | Signature des sessions (l'API refuse de démarrer sans)                    |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | non         | Serveur d'envoi des e-mails                                               |
| `FRONTEND_URL`                                     | non         | Adresse du site, utilisée dans les liens des e-mails                      |
| `PORT`                                             | non         | Port de l'API (3000 par défaut)                                           |
| `TRUST_PROXY`                                      | non         | Reverse proxy autorisé à transmettre l'adresse IP réelle des visiteurs    |
| `LIVE_LOG`                                         | non         | `1` : journal en direct des requêtes HTTP et SQL (voir plus bas)          |

## Comptes de démonstration

| Rôle           | E-mail                   | Mot de passe     | Pour tester                                                                          |
| -------------- | ------------------------ | ---------------- | ------------------------------------------------------------------------------------ |
| Client         | `client@bytebazaar.test` | `ClientDemo2026` | Une vingtaine de commandes (dont une en route et une annulable), adresse enregistrée |
| Administrateur | `admin@bytebazaar.test`  | `AdminDemo2026`  | Tableau de bord, gestion des commandes et du stock (menu *Admin*)                    |

On peut aussi créer son propre compte avec *Inscription*. Ces deux comptes sont recréés à chaque
`npm run seed:demo-orders`, et jamais en production (`NODE_ENV=production`).

Pour donner le rôle administrateur à un autre compte, dans pgAdmin (*Query Tool* sur la base `bytebazaar`) :

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'vous@exemple.tn';
```

## Outils de développement

- **Documentation de l'API (Swagger)** : http://localhost:3000/docs, ou http://localhost:4200/api/docs à travers le
  site. Pour les routes protégées : `POST /auth/login`, puis coller le `accessToken` reçu dans « Authorize ».
- **Contenu de la base (Prisma Studio)** : `npx prisma studio --config prisma7.config.ts` dans `backend/`, puis
  http://localhost:5555.
- **Échanges site → API → base en direct** : ajouter `LIVE_LOG=1` dans `backend/.env` et relancer l'API. Son
  terminal affiche chaque requête reçue et, entre son arrivée et sa réponse, chaque requête SQL envoyée à
  PostgreSQL :

  ```
  [HTTP] → POST /orders/checkout
     [SQL] UPDATE Product · 2.2 ms
     [SQL] INSERT Order · 17.1 ms
     [SQL] INSERT StockMovement · 10.6 ms
     [SQL] COMMIT (transaction) · 2.2 ms
  [HTTP] ← 201 POST /orders/checkout · 278 ms
  ```

- **Santé de l'API** : http://localhost:3000/health (état de l'API et de la connexion à la base).

## Structure du dépôt

```
ByteBazaar/
├── backend/
│   ├── prisma/             schéma de la base (schema.prisma) et migrations
│   ├── src/
│   │   ├── auth/           inscription, connexion, session (cookie httpOnly), mot de passe oublié, rôles
│   │   ├── catalog/        catégories, marques, produits, recherche, tri par pertinence
│   │   ├── cart/           panier
│   │   ├── order/          commandes, adresses, règles de statut, annulation
│   │   ├── configurator/   pièces compatibles, contrôle de compatibilité, configurations enregistrées
│   │   ├── admin/          tableau de bord, commandes, stock
│   │   ├── mail/           e-mails transactionnels (modèles Handlebars)
│   │   ├── common/         validation, traduction, limitation des tentatives, journal en direct
│   │   └── prisma/         service de base de données et scripts de données (seed)
│   ├── data/               catalogue (JSON) et vitrine de l'accueil
│   ├── scripts/            scripts Python de préparation du catalogue
│   └── test/               tests d'intégration de l'API
├── frontend/
│   ├── src/app/pages/      une page par route
│   ├── src/app/components/ composants partagés et scène 3D du configurateur
│   ├── src/app/core/       API, authentification, traduction, services, contenus
│   ├── public/products/    photos des produits
│   └── scripts/            contrôle des traductions, serveur du build de production
├── e2e/tests/              tests Playwright (parcours client, administration, configurateur…)
└── .github/workflows/      intégration continue
```

Chaque dossier a son propre README : [backend](backend/README.md) (scripts, modules, routes, pipelines de données)
et [frontend](frontend/README.md) (scripts, organisation, traduction).

## Règles métier

- **Statuts de commande** : reçue → confirmée → en préparation → expédiée → livrée. Un statut n'avance jamais en
  arrière ; « livrée » et « annulée » sont définitives. Chaque changement est enregistré (date, auteur) et envoie
  un e-mail au client.
- **Paiement** : carte et PayPal (simulés) sont payés à la commande ; le virement est validé par l'administrateur ;
  le paiement à la livraison est encaissé à la livraison.
- **Annulation** : possible pour le client tant que la commande est reçue ou confirmée ; le stock est remis
  (mouvement « retour ») et une commande déjà payée est remboursée.
- **Stock** : une commande est enregistrée dans une seule transaction (baisse du stock, commande, articles,
  historique, mouvement « vente », panier vidé) ; si une étape échoue, rien n'est enregistré.
- **Compatibilité** : socket processeur ↔ carte mère, type de mémoire (DDR4 / DDR5) ↔ carte mère, format carte
  mère ↔ boîtier, longueur de la carte graphique ↔ boîtier, puissance de l'alimentation ; l'absence de
  refroidissement est un simple avertissement. Les périphériques n'affectent pas la compatibilité.

## Modèle de données

27 tables gérées par Prisma (`backend/prisma/schema.prisma`, 7 migrations) :

| Domaine        | Tables                                                                                     |
| -------------- | ------------------------------------------------------------------------------------------ |
| Comptes        | `User`, `Address`                                                                          |
| Panier         | `Cart`, `CartItem`                                                                         |
| Commandes      | `Order`, `OrderItem`, `OrderEvent` (historique daté des statuts)                           |
| Catalogue      | `Product`, `Category`, `Brand`, `ProductImage`, `ProductSpec`                              |
| Stock          | `StockMovement` (vente, retour, réapprovisionnement, ajustement)                           |
| Configurateur  | `Configuration`, `ConfigurationItem`                                                       |
| Matériel       | `Cpu`, `Motherboard`, `Ram`, `Gpu`, `PowerSupply`, `PcCase`, `Monitor`, `Mouse`, `Keyboard`, `Headset`, `Speaker`, `Webcam` |

Les tables « matériel » sont extraites des caractéristiques des produits (`backend/src/prisma/hardware.ts`) et
servent aux contrôles de compatibilité.

## Tests et qualité

| Vérification                         | Commande                                                         |
| ------------------------------------ | ---------------------------------------------------------------- |
| API : lint, types, tests unitaires   | `cd backend && npm run lint && npx tsc --noEmit -p tsconfig.json && npm test` |
| API : tests d'intégration            | `cd backend && npm run test:e2e` (base de développement requise) |
| Site : types, traductions, format    | `cd frontend && npm run typecheck && npm run i18n:check && npm run format:check` |
| Site : tests unitaires et build      | `cd frontend && npm test && npm run build`                       |

- 56 tests unitaires pour l'API (Jest), 11 pour le site (Vitest), 20 tests de bout en bout (Playwright).

### Tests de bout en bout (Playwright)

`e2e/tests/` rejoue les parcours réels dans Chrome : accueil, catalogue et recherche, panier invité, parcours client
complet (inscription → panier → commande → suivi → annulation → reconnexion), sécurité du cookie de session,
erreurs de l'API affichées et traduites, configurateur, langue, thème, absence de défilement horizontal sur
téléphone, page 404, descriptions des pages, Swagger, et administration (tableau de bord, commandes, stock ; accès
refusé aux visiteurs).

Les tests écrivent en base (comptes `@e2e.bytebazaar.test`, commandes) : utiliser une **base de test**, pas la base de
développement.

```bash
# base de test : migrations + catalogue + stock + commandes de démonstration
cd backend
DATABASE_URL=postgresql://…/bytebazaar_e2e npx prisma migrate deploy --config prisma7.config.ts
DATABASE_URL=postgresql://…/bytebazaar_e2e npm run seed && npm run seed:stock && npm run seed:demo-orders
npm run build && DATABASE_URL=postgresql://…/bytebazaar_e2e PORT=3001 node dist/main

# site (build de production, relaie /api vers l'API de test)
cd frontend && npm run build && API_TARGET=http://localhost:3001 npm run serve   # port 4300

# tests (Chrome installé en local ; E2E_ADMIN_* : un compte ADMIN de la base de test, sinon les tests admin sont ignorés)
cd e2e && npm install
E2E_ADMIN_EMAIL=… E2E_ADMIN_PASSWORD=… npm test          # rapport : npm run report
```

Les inscriptions sont limitées à 10 par adresse IP et par quart d'heure : après plusieurs exécutions d'affilée,
redémarrer l'API de test (compteur en mémoire).

### Intégration continue

`.github/workflows/ci.yml`, à chaque push et pull request :

1. **backend** — oxlint, `tsc`, Prettier, tests unitaires Jest ;
2. **frontend** — `typecheck`, traductions, Prettier, tests Vitest, build de production (budget 500 kB) ;
3. **e2e** — PostgreSQL jetable, migrations et données de démonstration, tests d'intégration de l'API, puis
   Playwright sur le build de production ; rapport HTML téléchargeable dans l'onglet *Actions*
   (`rapport-playwright`).

## Sécurité

- Mots de passe hachés (scrypt, sel unique) ; sessions de 7 jours révoquées après un changement de mot de passe.
- Session dans un cookie `httpOnly` (illisible par JavaScript : une faille XSS ne peut pas voler le jeton),
  `SameSite=Strict` (jamais envoyé depuis un autre site : protection CSRF) et `Secure` en HTTPS ; déconnexion
  côté serveur (`POST /auth/logout`). L'en-tête `Authorization: Bearer` reste accepté pour Swagger et les clients
  de l'API.
- En-têtes de sécurité HTTP posés par `helmet` (CSP, `nosniff`, protection contre l'intégration en iframe, HSTS).
- Routes `/admin/*` réservées aux comptes `ADMIN`, rôle relu en base à chaque requête.
- Liens de réinitialisation valables 15 minutes, à usage unique.
- Connexion, inscription et réinitialisation limitées en nombre de tentatives par adresse IP.
- Corps de requête validés par des DTO (`class-validator`) : types, formats et bornes vérifiés avant les services,
  champs inconnus ignorés (un client ne peut pas s'attribuer un rôle en l'ajoutant à sa requête).

## Performances

Lighthouse sur la page d'accueil (build de production) : performance 98–100 sur ordinateur et environ 89 sur
mobile, accessibilité 100, bonnes pratiques 100, référencement 100 ; décalage de mise en page (CLS) inférieur à
0,01 ; bundle initial d'environ 470 kB.

- Pages chargées à la demande et préchargées pendant l'inactivité du navigateur ; dictionnaire anglais chargé
  seulement si nécessaire.
- Administration paginée côté serveur (25 commandes par page) : le navigateur ne charge jamais toutes les commandes.
- Configurateur 3D : maillages fusionnés, ombres recalculées à la demande, anticrénelage adapté à la carte graphique
  (60 images par seconde sur une carte graphique intégrée).
- Fichiers du build compressés (Brotli et gzip) et mis en cache par `npm run serve`.

## Catalogue et données

- Composants : `backend/data/catalogue_local_images_cleaned.json` (noms normalisés par
  `scripts/normalize_catalogue.py`).
- Périphériques : `backend/data/accessories_catalogue.json`, construit à partir de
  [docyx/pc-part-dataset](https://github.com/docyx/pc-part-dataset) (PCPartPicker, licence MIT, copie dans
  `backend/data/raw/pc-part-dataset/`). Les photos proviennent de
  [Amazon Reviews 2023](https://huggingface.co/datasets/McAuley-Lab/Amazon-Reviews-2023) (McAuley Lab, sans
  licence déclarée : usage pédagogique) ; seuls les produits avec une photo sont mis en vente.
- Photos des produits : `frontend/public/products/<catégorie>/<SKU>.jpg`.
- `npm run seed` synchronise la base (création / mise à jour par SKU, stock jamais écrasé, produits retirés
  supprimés ou désactivés). Les pipelines de données sont décrits dans [backend/README.md](backend/README.md).

## Mise en production

- API : `npm run build` puis `npm run start:prod` (variables de `backend/.env.example`, `FRONTEND_URL` = domaine du
  site). Ne pas lancer `npm run setup` ni `seed:demo-orders` sur une base de production (ou alors avec
  `NODE_ENV=production` : les comptes de démonstration, dont les mots de passe sont publics, ne sont alors pas créés).
- Site : `npm run build`, puis servir `frontend/dist/frontend/browser` (routes inconnues → `index.html`) en relayant
  `/api/*` vers l'API (sans le préfixe), avec l'en-tête `X-Forwarded-Prefix: /api`. `npm run serve` le fait sur le
  port 4300 ; pour une API sur un autre domaine, mettre son URL dans `frontend/src/environments/environment.ts`.
- Compléter l'identification légale du vendeur dans `frontend/src/app/core/content/legal-content.ts` et ses
  coordonnées (facture, virement) dans `frontend/src/app/core/content/store-info.ts`.

## Dépannage

| Problème                                                       | Solution                                                                                                   |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `node` ou `npm` n'est pas reconnu                              | Node.js n'est pas installé, ou le terminal était déjà ouvert pendant l'installation : fermer et rouvrir le terminal. |
| `P1000: Authentication failed` ou `password authentication failed` | Mauvais mot de passe dans `DATABASE_URL` (étape 3) ; attention aux caractères spéciaux à encoder.        |
| `P1001: Can't reach database server`                           | PostgreSQL n'est pas démarré : le lancer (Windows : *Services* → *postgresql-x64-…* → *Démarrer*), ou vérifier le port 5432. |
| `JWT_SECRET manquant`                                          | Renseigner `JWT_SECRET` dans `backend/.env` (étape 3).                                                      |
| `Cannot find module '../generated/prisma/client'`              | Relancer `npm install` dans `backend/` (il génère le client Prisma).                                       |
| `EADDRINUSE` ou `Port 4200 is already in use`                  | Le port 3000 ou 4200 est déjà utilisé (une autre fenêtre du projet ?) : la fermer, ou accepter le port proposé par Angular. |
| Le site s'affiche mais reste vide, ou « erreur réseau »        | L'API n'est pas lancée (terminal 1), ou `npm run setup` n'a pas été exécuté.                              |
| `cp` n'est pas reconnu                                         | Dans l'invite `cmd`, utiliser `copy .env.example .env`.                                                    |

## Auteurs

Projet Web réalisé par le **Groupe 1** — Ahmed El Behi et Mohamed Yassine Mansour — à SUP'COM, sous l'encadrement
de Dr. Maroua Nouioua (2026).
