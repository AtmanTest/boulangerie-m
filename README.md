# L'Atelier M — site vitrine moderne · déjà 1 an 🥐

Site statique de boulangerie-pâtisserie (HTML + CSS + JavaScript vanilla, **aucune dépendance, aucun build**),
construit à partir des **gabarits d'étiquettes PDF** du dossier ATMAN (déc. 2026) :

- les **21 recettes** (nom, ingrédients, prix, allergènes) ont été extraites automatiquement des PDF « Lot 21 etiquettes » → `assets/js/data.js` ;
- le **logo** (L'atelier M, terracotta `#b87050`) a été extrait avec son alpha des gabarits → `assets/img/logo.png`, favicon monogramme M ;
- les **étiquettes 85×55 mm** sont reproduites à l'échelle en HTML/CSS (3 modèles des gabarits, filet de 20 mm, marges de 5 mm) et s'impriment à l'unité ou en planche A4 par 10 avec traits de coupe.

## Ouvrir le site

Site public en ligne : **https://atmantest.github.io/boulangerie-m/** (GitHub Pages, déployé automatiquement à chaque push sur `main`).

Aucun serveur nécessaire : ouvrez `index.html` dans un navigateur.

```bash
python3 -m http.server 8080   # puis http://localhost:8080 (recommandé)
```

| Page | Rôle |
|---|---|
| `index.html` | accueil : hero « déjà 1 an », stats animées, stars du moment, histoire & frise, fournées, galerie, contact |
| `carte.html` | les 21 recettes : recherche instantanée + filtres par catégorie, allergènes affichés |
| `admin.html` | **espace admin** (code communiqué séparément) |
| `mentions-legales.html` | mentions légales + paragraphe allergènes INCO |

`STRATEGIE-MARKETING.md` — stratégie d'attraction & fidélisation (7 livres de marketing + enquêtes sectorielles) : STEPPS de Jonah Berger, Made to Stick, Purple Cow, pic-fin de Kahneman, hospitalité de Danny Meyer, marketing sensoriel de Lindstrom, recadrage de Sutherland — avec carte à tampons, parrainage, plan 90 jours et KPIs.

## L'espace admin

- **Ajouter / modifier / supprimer** les recettes depuis un tiroir formulaire (nom, catégorie, composition, prix « à la française », allergènes à cases, signal best-seller/saison/nouveau).
- Les changements sont enregistrés dans le `localStorage` du navigateur et se répercutent **instantanément** sur l'accueil et la carte.
- **Étiquettes** : aperçu live aux formats des gabarits (modèles 1, 2, 3), impression 85×55 mm à 100 % ou planche A4 (par 10 + traits de coupe) → « Enregistrer en PDF » dans la boîte d'impression.
- **Sauvegardes** : export / import JSON, restauration des 21 recettes d'origine.

## Arborescence

```
index.html · carte.html · admin.html · mentions-legales.html · favicon.svg
assets/css/style.css   design system (terracotta #b87050, crème, cacao — Fraunces + Manrope)
assets/js/data.js      les 21 recettes extraites des PDF d'étiquettes (graine initiale)
assets/js/store.js     magasin partagé localStorage (site ⇄ admin)
assets/js/main.js      animations au scroll, compteurs, recherche/filtres, cartes produit
assets/js/admin.js     CRUD, aperçu & impression des étiquettes, import/export JSON
assets/img/            logo extrait des PDF + photos libres Unsplash/Pexels
media/photos/         25 photos web optimisées + manifest.js (picker « 🖼 Galerie » de l'admin)
media/videos/         clip d'accueil compressé 720p (l'original 4K 337 Mo reste hors repo : limite GitHub 100 Mo)
```

## Tests

Deux runners, un seul plan de test : [tests/PLAN-DE-TEST.md](tests/PLAN-DE-TEST.md).

| Runner | Quand | Comment lancer |
|---|---|---|
| **Harness sans dépendance** (défaut) | maintenant, zéro installation | ouvrir **http://localhost:8123/tests/harness.html** → « ▶ Lancer tous les tests » |
| **Playwright** (E2E multi-navigateurs + rapport HTML) | après `brew install node` | `npm install && npx playwright install` puis `npm test`, `npm run test:ui`, `npm run report` |

Le harness exécute ~35 cas automatisés (accueil, carte, admin, étiquettes, API Store, intégrations localStorage ⇄ pages) + 2 cas manuels ; les cas **destructifs** (reset, config) sont derrière l'interrupteur « mode destructif ». Rapport exportable en Markdown. Playwright couvre chromium / firefox / webkit / mobile.

## Fonctionnalités clés (v4)

- **Horaires stratégiques** : chip « Ouvert 7j/7 · 7h – 20h30 » + badge **Ouvert maintenant / Fermé** calculé en direct dans le hero ; tableau jour par jour (jour courant surligné) dans « Nous trouver » ; **7 jours éditables** dans l'admin (panneau « Horaires »).
- **Avis Google cliquables** : nom + date + « Avis Google » de chaque fiche pointent vers l'avis (champ « Lien Google » dans le tiroir admin ; repli sur la fiche Google de la maison).
- **Export/import v2 horodaté** : `atelier-m-sauvegarde-AAAA-MM-JJ_HHhMM.json`, avec titre et date/heure embarqués ; sauvegarde TOUT (recettes, contenus FR/EN, stats, contact, horaires, photos, avis, langue).
- **Anti-flash** : header plus opaque (plus de scintillement backdrop-filter), grain sous le header, hover galerie accéléré GPU.
- **i18n FR/EN** complète (vitrine + back-office), **responsive** testé 375/768 px, **galerie** admin (hover agrandit, clic coche, molette/doigt défile, OK valide).

## Base de données cloud

Provider **local** (localStorage, défaut) ou **supabase** (Postgres managé gratuit) : voir
`GUIDE.md` §3bis et `supabase/schema.sql`. Chip d'état dans l'admin, synchro automatique à
chaque enregistrement, conflits par version, repli hors ligne.

## À personnaliser avant mise en ligne

- ~~adresse & horaires~~ : **à jour** — 8 rue d'Alembert, 93100 Montreuil, 09 86 17 29 01, tous les jours 7h–20h30, Instagram @latelierm_boulangerie ;
- images de la section « La maison » : visages IA remplacés par des photos au rendu documentaire (Pollinations.ai) — **remplaçables en 1 clic dans l'admin** (panneau « Photos perso & avis », 3 max, redimensionnement automatique) ;
- prix du JARDIN GOURMAND chocolat et ingrédients des COOKIES / FRAMBOISIER 25 CM / CHOCOLAT 25 CM (« à compléter » dans les PDF d'origine — visibles en badge dans l'admin) ;
- code de l'espace admin (`PIN` en tête de `assets/js/admin.js` — verrouillage léger côté navigateur, le site étant statique).
