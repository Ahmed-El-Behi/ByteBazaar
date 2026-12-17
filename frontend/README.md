# ByteBazaar — site (Angular)

Voir le [README principal](../README.md) pour l'installation complète.

| Script               | Rôle                                                                   |
| -------------------- | ---------------------------------------------------------------------- |
| `npm start`          | Serveur de développement (http://localhost:4200)                       |
| `npm run build`      | Build de production (`dist/frontend/browser`, budget initial 500 kB)   |
| `npm run serve`      | Sert le build (http://localhost:4300) et relaie `/api` vers l'API      |
| `npm test`           | Tests unitaires (Vitest)                                               |
| `npm run typecheck`  | Vérification TypeScript (variables et paramètres inutilisés interdits) |
| `npm run i18n:check` | Chaque texte traduit a son équivalent anglais                          |
| `npm run format`     | Mise en forme (Prettier) ; `npm run format:check` pour vérifier        |

## Organisation

```
src/
├── app/
│   ├── pages/          une page par route (chargée à la demande, sauf l'accueil et le catalogue)
│   ├── components/     composants partagés (carte produit, icônes, logo, suivi de commande, graphique,
│   │                   notifications) et scène 3D du configurateur (pc-scene, pc-model, desk-model)
│   ├── core/
│   │   ├── api/        services HTTP et types des données de l'API (models.ts)
│   │   ├── auth/       authentification, intercepteur HTTP, gardes de routes
│   │   ├── i18n/       traduction FR / EN (dictionnaire anglais i18n-en.ts chargé à la demande)
│   │   ├── services/   état du panier, thème clair / sombre, notifications, préchargement des pages
│   │   ├── content/    textes juridiques, coordonnées du magasin, libellés des caractéristiques
│   │   └── utils/      fonctions utilitaires et pipe des prix en dinars (tnd)
│   ├── app.routes.ts   routes en français (/produits, /configurateur, /panier, /admin…)
│   └── app.config.ts   configuration de l'application (routeur, HTTP, traduction)
├── environments/       URL de l'API : /api sur le même domaine
└── styles.css          jetons du système de design (couleurs, typographie, rayons, ombres)
```

L'API est appelée sur `/api` : relayée par `proxy.conf.json` avec `ng serve`, par `scripts/serve.mjs` avec
`npm run serve`, et par le reverse proxy en production.

## Traduction

Les textes sont écrits en français dans les templates et traduits à l'affichage :
`{{ 'Voir le catalogue' | t }}`, `translate('…')` dans le code. Les traductions anglaises sont dans
`src/app/core/i18n/i18n-en.ts` ; `npm run i18n:check` signale tout texte sans traduction. Les listes de libellés
écrites en français dans le code sont encadrées par `// i18n` … `// /i18n`, repères lus par ce script.

## Performances

- Pages chargées à la demande, puis préchargées quand le navigateur est inactif.
- Accueil : sections sous la ligne de flottaison différées (`@defer`), espace réservé avant l'arrivée des
  données, polices de secours ajustées : la mise en page ne bouge pas au chargement.
- Configurateur 3D : maillages fusionnés, ombres recalculées seulement quand une pièce bouge, rendu arrêté
  quand la scène n'est pas visible, anticrénelage adapté à la carte graphique.
