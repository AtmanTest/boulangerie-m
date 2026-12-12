# Cahier de tests — journal des exécutions

> Ce fichier est **rempli après chaque run global** (harness + Playwright).
> Plan de référence : [PLAN-DE-TEST.md](PLAN-DE-TEST.md) — 171 cas.

## Run #6 — 2026-12-12 — ✅ 189/189 (chromium + firefox + mobile)

**Base cloud réelle activée** : projet Supabase `uuxaifiystjbniezebaa` (celui géré par le PAT fourni).
Table `settings` créée via l'API Management (`database/query`), clé anon récupérée (`GET /api-keys`)
et branchée dans `db-config.js` (provider `supabase`). Synchro vérifiée de bout en bout contre la
vraie base avec la clé anon : lecture `main` v0 (200), upsert POST `Prefer: merge-duplicates` (200),
restauration PATCH (204). Tests rendus déterministes vis-à-vis de la base de prod (état local forcé
dans cloud.spec / fields-all.spec / harness CLOUD-01) + correctif du `Store.snapshot()` non
déterministe (`updatedAt || 0`) qui rendait CLOUD-02 flaky. GUIDE §3bis mis à jour.

## Run #5 — 2026-12-12 — ✅ 189/189 (chromium + firefox + mobile)

Couche **base de données cloud** (`assets/js/db.js` + `db-config.js` + `supabase/schema.sql`) :
provider local (localStorage, défaut) ou supabase (PostgREST) ; chip d'état ☁️ dans l'admin ;
synchro automatique à chaque enregistrement ; conflits par version monotone avec confirmation ;
garde de taille > 3,5 Mo (photos exclues du document cloud) ; hydratation cloud au démarrage des
pages publiques avec garde anti-boucle ; repli hors ligne. Nouveaux cas : **CLOUD-01/02**
(harness + Playwright) ; matrice du plan portée à 198 cas. Guides mis à jour (GUIDE §3bis, README).

## Run #4 — 2026-12-12 — ✅ 183/183 (chromium + firefox + mobile)

Correctif sécurité démo : **le verrou admin redemande le code à chaque chargement de page**
(suppression de la mémorisation `sessionStorage` qui permettait de rouvrir l'admin sans code
dans un onglet déjà déverrouillé). Nouveaux cas : **ADMIN-11** (Playwright) et **LOCK-02** (harness) ;
matrice du plan portée à 194 cas.

## Run #3 — 2026-12-12 — ✅ 180/180 (chromium + firefox + mobile)

Correctif « noms de produits trop longs » : paliers de police deterministes selon la longueur du nom
(m1 : le nom centré doit rester à gauche du logo haut-droite ; m2 : à gauche du prix ; m3 : pleine
largeur), et au-delà du dernier palier le nom passe sur 2 lignes (classe `wrap2`) avec le filet et les
ingrédients recalés — plus aucun chevauchement nom/logo/prix/filet. Nouveau cas **LABEL-06**
(harness + Playwright, mesure de l'encre du texte via `Range`, 4 noms × 3 modèles) ; matrice du plan
portée à 193 cas.

## Run #2 — 2026-12-11 — ✅ 177/177 (chromium + firefox + mobile, séquentiel, ~2,5 min)

Ajouts du run #2 : horaires stratégiques (hero + carte + badge ouvert/fermé live, 7 jours éditables
dans l'admin), liens Google sur nom/date/«Avis Google» des avis (champ URL dans le tiroir admin),
export/import v2 horodaté + titre, correctifs anti-flash (header plus opaque, grain sous le header,
hover galerie GPU-friendly), specs FIELD-ALL-* (tous les champs modifiables : stats, contact,
horaires, 27 textes — édition → vitrine → persistance → nettoyage) et NAV-01→04 (navigation,
options vitrine, sélecteur de langue). Correctif FIELD-ALL-HOURS : le hero affiche le jour courant.

## Run #1 — 2026-12-11 — ✅ 102/102 (Playwright, chromium + mobile/webkit, séquentiel, 58 s)

| Runner | Groupe | Cas | Résultat |
|---|---|---|---|
| Playwright | Accueil (HOME-01→10) | 10 × 2 moteurs | ✅ 20/20 |
| Playwright | Carte (CARTE-01→05) | 5 × 2 | ✅ 10/10 |
| Playwright | Admin (ADMIN-01→10) | 5 × 2 | ✅ 10/10 |
| Playwright | Étiquettes (ADMIN-06→08, COMP-03, LABEL-05) | 5 × 2 | ✅ 10/10 |
| Playwright | Contenu & stress (CONTENT-01→03) | 3 × 2 | ✅ 6/6 |
| Playwright | Galerie (GALLERY-01→02) | 2 × 2 | ✅ 4/4 |
| Playwright | Logos (LOGO-01→04) | 4 × 2 | ✅ 8/8 |
| Playwright | i18n (I18N-01→02) | 2 × 2 | ✅ 4/4 |
| Playwright | Intégrations & API (INTEG-01→05, API) | 6 × 2 | ✅ 12/12 |
| Playwright | Champs (FIELD-STATS/CONTACT/PROD) | 3 × 2 | ✅ 6/6 |
| Playwright | Sauvegarde v2 (EXP-01→02) | 2 × 2 | ✅ 4/4 |
| Playwright | Responsive (RESP-01→03, 375/768 px) | 4 × 2 | ✅ 8/8 |
| Harness navigateur | ~40 cas (dont i18n, champs, stress, logos, galerie) | — | disponible : http://localhost:8123/tests/harness.html |

### Correctifs appliqués pendant le run #1
1. **Serveur statique threadé** (`scripts/serve.py`, MIME corrects) : les requêtes JS pendaient sous charge parallèle (`http.server` mono-thread) → `Store`/`I18N_APP` undefined en cascade.
2. **webkit galerie** : vignettes à hauteur 0 (aspect-ratio ignoré) → `min-height: 120px` + grille à hauteur fixe `56vh` → défilement rétabli.
3. **Admin** : `.admin-actions-top` en `flex: 0 1 auto; max-width: 100%` + `.ah-flex` en colonne ≤ 560 px → plus de débordement à 375 px.
4. **initStats** : stats vides = défauts du site (fin des chiffres vides après un save à vide).
5. **Tests** : unlock insensible à la session déjà déverrouillée (reload), `waitForFunction` sur `Store`, clics forcés là où un toast recouvre, polls sur images lazy, assertions `textAlign` webkit-compatible, regex logo tolérante au `?v=2`.
6. **Config Playwright** : `workers: 1`, `retries: 1`, projets chromium + mobile (iPhone 13 / webkit).

## Comment rejouer

```bash
# harness (zéro dépendance)
open http://localhost:8123/tests/harness.html

# Playwright (après npm install && npx playwright install)
npm test                # tous
npm run test:ui         # interactif
npm run report          # rapport HTML
```
