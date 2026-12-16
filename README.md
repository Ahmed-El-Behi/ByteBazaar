# ByteBazaar

[![CI](https://github.com/Ahmed-El-Behi/ByteBazaar/actions/workflows/ci.yml/badge.svg)](https://github.com/Ahmed-El-Behi/ByteBazaar/actions/workflows/ci.yml)

Boutique en ligne de composants PC et de périphériques pour la Tunisie (prix en TND), en français et en anglais.

| Dossier     | Technologie                                                     | Port |
| ----------- | --------------------------------------------------------------- | ---- |
| `backend/`  | NestJS 12 · Prisma 7 · PostgreSQL · Nodemailer                  | 3000 |
| `frontend/` | Angular 22 (composants standalone, signals) · Three.js · Lucide | 4200 |
| `e2e/`      | Playwright (tests de bout en bout)                              | —    |

## Fonctionnalités

- Catalogue de près de 3 900 produits : filtres (catégorie, marque, prix, stock), recherche, tri par pertinence.
- Configurateur PC 3D : seules les pièces compatibles sont proposées (socket, type de mémoire, format, puissance).
- Panier invité ou connecté, commande (paiement à la livraison, virement, carte ou PayPal simulés), e-mail de
  confirmation, suivi daté de chaque étape, annulation tant que la préparation n'a pas commencé, facture
  imprimable (TVA 19 %).
- Fiche produit avec suggestions de pièces compatibles après l'ajout au panier.
- Espace client (profil, adresses, commandes, configurations enregistrées) et administration : tableau de bord
  (chiffre d'affaires, ventes par catégorie, meilleures ventes, alertes de stock), gestion des commandes et du stock.
- Site bilingue FR / EN, thème clair / sombre, conditions générales de vente et politique de confidentialité.

## Installation

Compter 10 minutes. Une fois lancé, le site est prêt à tester : catalogue complet, stock, 1 200 clients et
près de 3 800 commandes de démonstration, et deux comptes prêts à l'emploi.

### 1. Prérequis

| Logiciel | Version | Vérifier |
| --- | --- | --- |
| [Node.js](https://nodejs.org) | 24 LTS (ou 22.22 et plus) | `node -v` |
| [PostgreSQL](https://www.postgresql.org/download/) | 16 ou plus, avec le mot de passe de l'utilisateur `postgres` | `psql --version` |
| [Git](https://git-scm.com) | — | `git --version` |

### 2. Base de données

```bash
psql -U postgres -c "CREATE DATABASE bytebazaar;"
```

(Ou dans pgAdmin : clic droit sur *Databases* → *Create* → *Database…*, nom `bytebazaar`.)

### 3. API (terminal 1)

```bash
git clone https://github.com/Ahmed-El-Behi/ByteBazaar.git
cd ByteBazaar/backend
cp .env.example .env
```

Ouvrir `backend/.env` et renseigner deux valeurs (les autres sont facultatives) :

- `DATABASE_URL` : remplacer `motdepasse` par le mot de passe de l'utilisateur `postgres` ;
- `JWT_SECRET` : une longue chaîne aléatoire, par exemple le résultat de
  `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

Sans serveur SMTP, le site fonctionne normalement ; seuls les e-mails ne partent pas.

```bash
npm install
npm run setup        # tables, catalogue, stock et données de démonstration (environ 1 minute)
npm run start:dev    # API sur http://localhost:3000
```

### 4. Site (terminal 2)

```bash
cd ByteBazaar/frontend
npm install
npm start            # http://localhost:4200
```

### 5. Comptes de démonstration

| Rôle | E-mail | Mot de passe | Pour tester |
| --- | --- | --- | --- |
| Client | `client@bytebazaar.test` | `ClientDemo2026` | Une vingtaine de commandes (dont une en route et une annulable), adresse enregistrée, panier, commande |
| Administrateur | `admin@bytebazaar.test` | `AdminDemo2026` | Tableau de bord, gestion des commandes et du stock (menu *Admin*) |

On peut aussi créer son propre compte avec *Inscription*. Ces deux comptes sont recréés à chaque
`npm run seed:demo-orders`, et jamais en production (`NODE_ENV=production`).

Documentation interactive de l'API (Swagger) : http://localhost:3000/docs, ou http://localhost:4200/api/docs à
travers le site. Pour tester les routes protégées : `POST /auth/login`, puis coller le `accessToken` dans « Authorize ».

### Voir les échanges site → API → base en direct

Ajouter `LIVE_LOG=1` dans `backend/.env`, puis relancer l'API : son terminal affiche chaque requête reçue et, entre son
arrivée et sa réponse, chaque requête SQL envoyée à PostgreSQL, résumée sur une ligne :

```
[HTTP] → POST /orders/checkout
   [SQL] UPDATE Product · 2.2 ms
   [SQL] INSERT Order · 17.1 ms
   [SQL] INSERT StockMovement · 10.6 ms
   [SQL] COMMIT (transaction) · 2.2 ms
[HTTP] ← 201 POST /orders/checkout · 278 ms
```

Le contenu de la base se consulte avec Prisma Studio : `npx prisma studio --config prisma7.config.ts` (dans `backend/`),
puis http://localhost:5555.

### En cas de problème

| Message | Solution |
| --- | --- |
| `JWT_SECRET manquant` | Renseigner `JWT_SECRET` dans `backend/.env`. |
| `password authentication failed for user "postgres"` | Mauvais mot de passe dans `DATABASE_URL`. |
| `database "bytebazaar" does not exist` | Créer la base (étape 2), nom en minuscules. |
| `EADDRINUSE` ou `Port 4200 is already in use` | Un autre programme utilise le port 3000 ou 4200 : le fermer, ou répondre « oui » à Angular qui propose un autre port. |
| Le site s'affiche mais reste vide | L'API n'est pas lancée (terminal 1), ou `npm run setup` n'a pas été exécuté. |

Pour donner le rôle administrateur à un autre compte :

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'vous@exemple.tn';
```

## Mise en production

- API : `npm run build` puis `npm run start:prod` (variables de `backend/.env.example`, `FRONTEND_URL` = domaine du site).
  Ne pas lancer `npm run setup` ni `seed:demo-orders` sur une base de production (ou alors avec `NODE_ENV=production` :
  les comptes de démonstration, dont les mots de passe sont publics, ne sont alors pas créés).
- Site : `npm run build`, puis servir `frontend/dist/frontend/browser` (routes inconnues → `index.html`) en relayant
  `/api/*` vers l'API (sans le préfixe), avec l'en-tête `X-Forwarded-Prefix: /api` (exemples de la documentation
  `/api/docs`). `npm run serve` le fait sur le port 4300 ; pour une API sur un autre
  domaine, mettre son URL dans `frontend/src/environments/environment.ts`.
- Compléter l'identification légale du vendeur dans `frontend/src/app/core/content/legal-content.ts` et ses coordonnées
  (facture, virement) dans `frontend/src/app/core/content/store-info.ts`.

## Vérifications

```bash
cd backend && npm run lint && npm test && npm run test:e2e   # test:e2e : base de développement requise
cd frontend && npm run typecheck && npm run i18n:check && npm run format:check && npm test && npm run build
```

### Tests de bout en bout (Playwright)

`e2e/tests/` rejoue les parcours réels dans Chrome : accueil, catalogue et recherche, panier invité, parcours client
complet (inscription → panier → commande → suivi → annulation → reconnexion), erreurs de l'API affichées et traduites,
configurateur (choix d'une pièce, pièces compatibles), langue, thème, absence de défilement horizontal sur téléphone,
Swagger, et administration (tableau de bord, commandes, stock ; accès refusé aux visiteurs).

Les tests écrivent en base (comptes `@e2e.bytebazaar.test`, commandes) : utiliser une **base de test**, pas la base de développement.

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

Les inscriptions sont limitées à 10 par IP et par quart d'heure : une exécution en fait 3 ; après plusieurs exécutions
d'affilée, redémarrer l'API de test (compteur en mémoire).

### Intégration continue

`.github/workflows/ci.yml`, à chaque push et pull request :

1. **backend** — oxlint, `tsc`, Prettier, tests unitaires Jest ;
2. **frontend** — `typecheck`, traductions, Prettier, tests Vitest, build de production (budget 500 kB) ;
3. **e2e** — PostgreSQL jetable, migrations et données de démonstration, tests e2e Jest de l'API, puis Playwright sur
   le build de production ; rapport HTML téléchargeable dans l'onglet *Actions* (`rapport-playwright`).

## Catalogue

- Composants : `backend/data/catalogue_local_images_cleaned.json` (noms normalisés par `scripts/normalize_catalogue.py`).
- Périphériques : `backend/data/accessories_catalogue.json`, construit à partir de
  [docyx/pc-part-dataset](https://github.com/docyx/pc-part-dataset) (PCPartPicker, licence MIT, copie dans
  `backend/data/raw/pc-part-dataset/`). Les photos proviennent de
  [Amazon Reviews 2023](https://huggingface.co/datasets/McAuley-Lab/Amazon-Reviews-2023) (McAuley Lab, sans licence
  déclarée : usage pédagogique) ; seuls les produits avec une photo sont mis en vente.
- Photos des produits : `frontend/public/products/<catégorie>/<SKU>.jpg`.
- `npm run seed` synchronise la base (création / mise à jour par SKU, stock jamais écrasé, produits retirés supprimés
  ou désactivés). Les pipelines de données sont décrits dans `backend/README.md`.

## Sécurité

- Mots de passe hachés (scrypt, sel unique) ; sessions de 7 jours révoquées après un changement de mot de passe.
- Session dans un cookie `httpOnly` (illisible par JavaScript : une faille XSS ne peut pas voler le jeton),
  `SameSite=Strict` (jamais envoyé depuis un autre site : protection CSRF) et `Secure` en HTTPS ; déconnexion
  côté serveur (`POST /auth/logout`). L'en-tête `Authorization: Bearer` reste accepté pour Swagger et les clients de l'API.
- En-têtes de sécurité HTTP posés par `helmet` (CSP, `nosniff`, protection contre l'intégration en iframe, HSTS).
- Routes `/admin/*` réservées aux comptes `ADMIN`, rôle relu en base à chaque requête.
- Liens de réinitialisation valables 15 minutes, à usage unique.
- Connexion, inscription et réinitialisation limitées en nombre de tentatives par adresse IP.
- Corps de requête validés par des DTO (`class-validator`) : types, formats et bornes vérifiés avant les services,
  champs inconnus ignorés (un client ne peut pas s'attribuer un rôle en l'ajoutant à sa requête).
