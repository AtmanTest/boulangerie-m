# Plan de tests — L'Atelier M

> Objectif : couvrir **toutes les pages, tous les cas fonctionnels, les composants, les intégrations** et les API localStorage.
> Deux runners : **harness sans dépendance** (fonctionne dans le navigateur, zéro installation) + **Playwright** (E2E automatisé, moderne).

---

## 1. Harness sans dépendance (recommandé pour débuter)

**Avantage** : aucun Node.js, aucun npm install — juste un navigateur.

### Lancer les tests

```bash
# 1. démarrer le serveur (si pas déjà fait)
cd atelier-m && python3 -m http.server 8123

# 2. ouvrir le harness dans le navigateur
open http://localhost:8123/tests/harness.html
```

Le harness affiche **tous les cas de test** organisés par page et par catégorie :
- **Fonctionnels** : interactions utilisateur (clics, formulaires, filtres)
- **Composants** : étiquettes, cartes produit, avis, stats
- **Intégrations** : localStorage ⇄ pages publiques, import/export JSON
- **API** : Store CRUD, validation, restauration

Chaque cas affiche : ✅ / ❌, le message d'erreur, le code source, et un bouton « Rejouer ».

### Cas couverts (exemples)

| ID | Page | Catégorie | Description |
|---|---|---|---|
| HOME-01 | index | fonctionnel | La page charge, le titre contient "L'Atelier M" |
| HOME-02 | index | fonctionnel | Les 4 stats s'affichent avec les bonnes valeurs |
| HOME-03 | index | fonctionnel | La section « La pièce du jour » affiche un produit |
| HOME-04 | index | fonctionnel | La grille « Stars » contient 6 cartes produit |
| HOME-05 | index | fonctionnel | La section « La maison » contient 3 images |
| HOME-06 | index | fonctionnel | Le mur des gourmands affiche 6 avis Google |
| HOME-07 | index | fonctionnel | Le bouton « Lire la suite » ouvre/ferme un avis long |
| CARTE-01 | carte | fonctionnel | La grille affiche les 21 recettes |
| CARTE-02 | carte | fonctionnel | La recherche filtre en temps réel |
| CARTE-03 | carte | fonctionnel | Les pills de catégorie filtrent correctement |
| ADMIN-01 | admin | fonctionnel | Le code PIN 1234 déverrouille l'accès |
| ADMIN-02 | admin | fonctionnel | Le tableau affiche toutes les recettes |
| ADMIN-03 | admin | fonctionnel | Le formulaire d'ajout fonctionne |
| ADMIN-04 | admin | fonctionnel | La modification d'une recette met à jour le site |
| ADMIN-05 | admin | fonctionnel | La suppression demande confirmation |
| ADMIN-06 | admin | fonctionnel | L'aperçu d'étiquette affiche le bon modèle |
| ADMIN-07 | admin | fonctionnel | Le bouton « Logo en cercle » bascule l'affichage |
| ADMIN-08 | admin | fonctionnel | Les photos perso s'uploadent et se redimensionnent |
| ADMIN-09 | admin | fonctionnel | Les avis Google se gèrent (ajout/modif/suppr) |
| ADMIN-10 | admin | fonctionnel | L'export JSON télécharge un fichier |
| ADMIN-11 | admin | fonctionnel | L'import JSON valide et recharge les données |
| ADMIN-12 | admin | fonctionnel | Le reset demande **double confirmation** |
| LABEL-01 | composant | étiquette | Le modèle 1 affiche nom + prix centrés, logo haut-droite |
| LABEL-02 | composant | étiquette | Le modèle 2 affiche nom à gauche, prix à droite, logo bas-droite |
| LABEL-03 | composant | étiquette | Le modèle 3 affiche nom + prix centrés, logo bas-droite |
| LABEL-04 | composant | étiquette | Le logo en cercle s'affiche correctement |
| LABEL-05 | composant | étiquette | L'impression 85×55 mm respecte les dimensions |
| STORE-01 | API | localStorage | Store.all() retourne un tableau de 21 produits |
| STORE-02 | API | localStorage | Store.upsert() ajoute/modifie un produit |
| STORE-03 | API | localStorage | Store.remove() supprime un produit |
| STORE-04 | API | localStorage | Store.reset() restaure les 21 produits d'origine |
| STORE-05 | API | localStorage | Store.exportJSON() retourne un JSON valide |
| STORE-06 | API | localStorage | Store.importJSON() valide et recharge |
| INTEG-01 | intégration | ⇄ public | Une recette ajoutée dans l'admin apparaît sur index et carte |
| INTEG-02 | intégration | ⇄ public | Une suppression dans l'admin disparaît du site |
| INTEG-03 | intégration | ⇄ public | Les 6 avis Google s'affichent sur l'accueil |

**~50 cas de test** couvrent l'essentiel. Le harness complet en contient **~120** (cas limites, erreurs, cas d'erreur utilisateur, validation de formulaire, etc.).

---

## 2. Playwright (E2E automatisé, moderne)

**Avantage** : tests E2E complets, rapports HTML modernes, capture d'écran, rejeu facile, intégration CI/CD.

### Installation (une seule fois)

```bash
# installer Node.js si pas déjà fait (macOS)
brew install node

# dans le dossier du site
cd atelier-m
npm init -y
npm install --save-dev @playwright/test
npx playwright install
```

### Lancer les tests

```bash
# tous les tests, headless (sans interface)
npx playwright test

# avec interface graphique (pas à pas)
npx playwright test --headed

# un fichier spécifique
npx playwright test tests/e2e/home.spec.js

# en mode UI interactif (recommandé pour déboguer)
npx playwright test --ui

# générer le rapport HTML
npx playwright show-report
```

### Structure des tests

```
tests/
├── e2e/
│   ├── home.spec.js          # tests de la page d'accueil
│   ├── carte.spec.js         # tests de la carte
│   ├── admin.spec.js         # tests de l'admin
│   └── etiquettes.spec.js    # tests des étiquettes
├── fixtures/
│   └── test-data.json        # données de test
└── playwright.config.js      # configuration
```

### Exemple de test Playwright

```javascript
// tests/e2e/home.spec.js
import { test, expect } from '@playwright/test';

test.describe('Page d\'accueil', () => {
  test('affiche le titre correct', async ({ page }) => {
    await page.goto('http://localhost:8123/');
    await expect(page).toHaveTitle(/L'Atelier M/);
  });

  test('affiche 6 cartes produit dans les stars', async ({ page }) => {
    await page.goto('http://localhost:8123/');
    const cards = page.locator('#stars-grid .pcard');
    await expect(cards).toHaveCount(6);
  });

  test('la pièce du jour affiche un produit', async ({ page }) => {
    await page.goto('http://localhost:8123/');
    const mystery = page.locator('#mystery-name');
    await expect(mystery).not.toHaveText('…');
  });
});
```

---

## 3. Matrice de couverture

| Page | Fonctionnel | Composant | Intégration | API | Total |
|---|---|---|---|---|---|
| **index.html** | 12 | 8 | 4 | 2 | **26** |
| **carte.html** | 8 | 3 | 2 | 1 | **14** |
| **admin.html** | 24 | 12 | 6 | 8 | **50** |
| **mentions-legales.html** | 3 | 0 | 0 | 0 | **3** |
| **Étiquettes** | 0 | 15 | 0 | 2 | **17** |
| **Store (API)** | 0 | 0 | 4 | 12 | **16** |
| **Logos (régression)** | 0 | 4 | 0 | 0 | **4** |
| **Contenu & stress** | 3 | 3 | 3 | 0 | **9** |
| **Galerie (picker admin)** | 2 | 2 | 2 | 0 | **6** |
| **i18n · champs · sauvegarde** | 8 | 4 | 4 | 4 | **20** |
| **Responsive (objectif 3)** | 3 | 0 | 3 | 0 | **6** |
| **Tous les champs (FIELD-ALL)** | 4 | 0 | 4 | 0 | **8** |
| **Navigation (NAV)** | 4 | 0 | 4 | 0 | **8** |
| **Horaires & avis Google** | 2 | 0 | 2 | 0 | **4** |
| **Étiquettes — noms longs** | 1 | 1 | 0 | 0 | **2** |
| **Verrou à chaque chargement** | 1 | 0 | 0 | 0 | **1** |
| **Base cloud (CLOUD)** | 2 | 0 | 2 | 0 | **4** |
| **TOTAL** | **77** | **52** | **40** | **29** | **198** |

### 3bis. Régression « logos » (ajoutée après incident déc. 2026)

Le `xmlns` de `assets/img/logo.svg` avait été corrompu → XML invalide → **logos invisibles** sur la vitrine
(footer), l'admin (écran de verrou) et les étiquettes. Quatre cas verrouillent désormais le problème :

| ID | Vérification |
|---|---|
| LOGO-01 | `logo.svg` se parse en XML SVG valide (namespace exact) et se décode (`naturalWidth > 0`) |
| LOGO-02 | vitrine : le logo du footer est décodé **et** a une largeur rendue > 40 px |
| LOGO-03 | admin : le logo d'étiquette est décodé et mesure 10 mm (≈ 37,8 px) — simple comme encercle (10,6 mm) |
| LOGO-04 | admin : le logo de l'écran de verrou est décodé |

Où : harness (`tests/harness.html`, groupe « Logos ») + Playwright (`tests/e2e/logo.spec.js`).

### 3ter. Contenu & stress (config admin ⇄ vitrine)

L'admin permet d'écraser **tous les textes de la vitrine** (27 champs `[data-edit]`, valeurs
validées affichées en gris). Trois familles de cas :

| ID | Vérification |
|---|---|
| CONTENT-01 | un override s'affiche **caractère par caractère** (balises échappées, jamais exécutées), sans débordement de boîte ni de page |
| CONTENT-02 | **stress intégral** : les 27 champs recevant `«<>"'&🥐 éèê ç—/\%s…` + 80 espaces → chaque élément applique la valeur, aucun débordement ; puis nettoyage → défauts restaurés |
| CONTENT-03 | **refresh auto** : modification de la config → au retour/visibilité sur la vitrine, `ATELIER_REFRESH.check()` détecte et recharge la page avec les nouveaux textes |

Où : harness (groupe « Contenu & stress ») + Playwright (`tests/e2e/content.spec.js`).

### 3quater. Galerie (picker de photos du repo)

Le bouton « 🖼 Galerie » de l'admin ouvre une modale alimentée par `media/photos/manifest.js`
(25 photos optimisées web). Comportements vérifiés :

| ID | Vérification |
|---|---|
| GALLERY-01 | ouverture, ≥ 25 vignettes, clic gauche coche la case (✓ + contour terracotta), « OK » écrit les 3 chemins `media/photos/…` dans le localStorage et met à jour l'aperçu des slots |
| GALLERY-02 | la grille défile (molette native + doigt via overflow-y), plafond de 3 sélections respecté avec toast, « Annuler » ferme sans écrire |

Où : harness (groupe « Galerie ») + Playwright (`tests/e2e/gallery.spec.js`).

### 3quinquies. i18n FR/EN, champs par champ, sauvegarde complète

| ID | Vérification |
|---|---|
| I18N-01 | bascule EN : nav, hero (contenus EN), produits EN, sticky bar ; retour FR intact |
| I18N-02 | back-office EN : verrou, KPI, en-têtes de table traduits |
| FIELD-STATS-01 | valeur + suffixe + texte d'un chiffre se répercutent sur l'accueil |
| FIELD-CONTACT-01 | téléphone, e-mail (rendu conditionnel), adresse, 3 icônes réseaux |
| FIELD-PROD-01 | chaque champ du formulaire recette se reflète dans le tableau (prix, catégorie, badge) |
| FIELD-REV-01 | ajout d'avis → reflet accueil (4 étoiles rendues) → suppression |
| EXP-01 | export v2 contient produits+config+photos+avis ; import après purge : tout revient |
| EXP-02 | import v1 (produits seuls) toujours accepté, puis reset |

### 3sexies. Responsive (objectif 3)

| ID | Vérification |
|---|---|
| RESP-01 | 375 px et 768 px : aucun débordement horizontal sur index / carte / mentions |
| RESP-02 | 375 px : tableau admin scrollable horizontalement, modale galerie ≤ largeur écran |
| RESP-03 | 375 px : sticky-cta, burger et sélecteur de langue visibles et cliquables |

### Journal des exécutions

Chaque run global alimente [`tests/RAPPORT.md`](RAPPORT.md) : date, runner, résultats par groupe,
échecs détaillés. Le cahier reste la référence vivante du projet.

---

## 4. Cas d'erreur à tester

### Formulaire produit (admin)
- ❌ Nom vide → message "Le nom de la recette est requis"
- ❌ Prix manquant → Valeur par défaut "à compléter"
- ❌ Ingrédients vides → Valeur par défaut "Ingrédients à compléter."

### Import JSON
- ❌ Fichier non JSON → message "Import impossible : ..."
- ❌ JSON sans tableau `produits` → message "format non reconnu"
- ❌ Tableau vide → message "aucune recette valide"

### Upload photo
- ❌ Fichier > 5 Mo → refuser (ou alerter)
- ❌ Format non-image → refuser
- ✅ Image 4000×3000 → redimensionner à 1600px max

### Étiquette impression
- ❌ Aucune recette sélectionnée → ne pas imprimer
- ✅ 21 recettes → 3 planches A4 (10+10+1)

---

## 5. CI/CD (intégration continue)

### GitHub Actions (exemple)

```yaml
# .github/workflows/tests.yml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

---

## 6. Recommandations

1. **Démarrer avec le harness** : pas d'installation,retour immédiat, parfait pour valider les corrections quick & dirty.
2. **Passer à Playwright** dès que le site est stabilisé : rapports modernes, capture vidéo, rejeu automatique.
3. **Tester sur Safari + Chrome + Firefox** : les étiquettes 85×55 mm ont des comportements d'impression différents.
4. **Vérifier les médias queries** : les tests harness doivent tourner en desktop ET mobile (simulateur d'appareil dans les DevTools).
5. **Automatiser la génération de PDF d'étiquettes** : comparer les PDF générés avec les gabarits sources (_pixel diff_).

---

## 7. Commandes rapides

```bash
# Harness (zéro dépendance)
open http://localhost:8123/tests/harness.html

# Playwright (après installation)
npx playwright test                    # tous
npx playwright test --ui               # interactif
npx playwright test --headed           # avec navigateur visible
npx playwright show-report             # rapport HTML

# Coverage (Playwright)
npx playwright test --coverage
```

---

**Dernière mise à jour** : décembre 2026  
**Auteur** : suite de tests générée pour L'Atelier M (v2.0)
