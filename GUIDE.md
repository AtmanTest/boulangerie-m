# Guide client — Site vitrine & espace admin « L'Atelier M »

> Document de remise au client (Massi). Le code d'accès à l'espace admin est communiqué
> **séparément** (il n'est volontairement pas écrit ici ni affiché sur le site).
> Site public : **https://atmantest.github.io/boulangerie-m/** · Repository : `AtmanTest/boulangerie-m`.

---

## 1. Ce qu'est ce site

Une **démo très complète** d'un site de boulangerie-pâtisserie de quartier, Pensée pour mettre en
valeurs vos éléments clés : accueil personnalisé, esprit d'équipe famille, bonne ambiance, espace
moderne, produits et ingrédients de qualité.

- **Site 100 % statique** (aucun serveur à maintenir, hébergement gratuit possible) ;
- **Bilingue FR / EN** : le sélecteur de langue est en haut à droite de chaque page ;
- **Responsive** : testé et garanti sur ordinateur, tablette et mobile (375 px → 1440 px) ;
- **Qualité prouvée** : 177 tests automatisés sur 3 moteurs de navigateur (Chromium, Firefox,
  Safari/iPhone), cahier de tests tenu à jour dans `tests/RAPPORT.md`.

## 2. Le site public, section par section

| Section | Ce qu'elle met en avant |
|---|---|
| **Héros** | Signature « le four qui n'a jamais dormi », badge d'anniversaire, **chip horaires + badge live « Ouvert maintenant / Fermé »** |
| **Chiffres clés** | 4 compteurs animés (recettes, heure du four, 100 % maison, 1 an) — tous modifiables |
| **Nos stars** | 6 best-sellers tirés de la carte (badges Best-seller / De saison / Nouveau) |
| **Notre histoire** | Frise « déjà un an de fournées » + photo du pétrin |
| **Les fournées** | Les heures chaudes : 6h30, journée, 15h30 |
| **La maison** | Visages du quartier : caissière, file d'attente, coin cappuccino & prises |
| **Fidélité** | Carte à tampons (10ᵉ offert), parrainage, anniversaire, consigne + **mur des avis Google 5★ avec liens vers chaque avis** |
| **La galerie** | Photos de la maison (agrandissement au survol) |
| **Nous trouver** | Adresse, téléphone, réseaux, **horaires jour par jour (jour du jour surligné)**, commandes 25 cm |
| **La carte** | Les 21 recettes : recherche instantanée, filtres par catégorie, prix, allergènes |

Éléments marketing intégrés : rubans défilants, preuve sociale, rituel « pièce du jour »,
bouton de partage, barre d'action mobile (Appeler / Itinéraire / Carte), stratégie complète
d'attraction & fidélisation dans `STRATEGIE-MARKETING.md`.

## 3. L'espace admin (`/admin.html`)

Accès : page « Espace admin » du site ou URL directe `/admin.html`. **Code communiqué par mail.**
Verrou léger côté navigateur (démo) ; le code n'est plus affiché sur le site.

### Tout est modifiable, et tout se reflète sur la vitrine
- **Recettes** : ajouter / modifier / supprimer (nom, catégorie, ingrédients, prix, allergènes, badge) ;
- **27 textes de la vitrine** : titres, paragraphes, boutons, mentions — la valeur validée apparaît
  en gris dans chaque champ (champ vide = on garde la valeur actuelle) ;
- **4 chiffres clés** : valeur + suffixe + texte ;
- **Coordonnées** : adresse, téléphone, e-mail, lien Maps, Instagram, Facebook, WhatsApp (icônes) ;
- **Horaires** : 7 jours × ouverture/fermeture (le hero et la carte se mettent à jour, badge live inclus) ;
- **Photos** : jusqu'à 3 photos perso (redimensionnement automatique) ou choix dans la **galerie**
  intégrée (survol = agrandit, clic = coche, molette/doigt = défile, OK = valide) ;
- **Avis Google** : ajouter / modifier / supprimer (nom, date, étoiles, texte, **lien Google**, photos) ;
- **Langue** du navigateur mémorisée (FR/EN) ;
- **Étiquettes** : aperçu et impression des fiches 85×55 mm aux 3 modèles des gabarits (logo simple
  ou encercle), planche A4 par 10 avec traits de coupe.

### Export / import — la sauvegarde « moment T »
- Bouton **Exporter** : fichier `atelier-m-sauvegarde-AAAA-MM-JJ_HHhMM.json` contenant **tout**
  (recettes, textes FR/EN, chiffres, coordonnées, horaires, photos, avis, langue) avec titre et date ;
- Bouton **Importer** : restaure fidèlement ; l'ancien format (recettes seules) reste accepté ;
- **À savoir** : en démo, les données vivent dans le **navigateur** de chaque personne (localStorage).
  Vos modifications sont visibles sur **votre** machine ; pour les porter ailleurs, exportez puis importez.
  La mise en ligne de changements publics relève de l'étape suivante (voir §5).

## 3bis. Base de données cloud (paramètres partagés)

Par défaut (« provider **local** »), les réglages vivent dans le navigateur de chaque visiteur
(mode démo). Pour des paramètres **publics et partagés** :

1. Créez un projet gratuit sur [supabase.com](https://supabase.com) ;
2. Ouvrez l'éditeur SQL et exécutez le contenu de `supabase/schema.sql` ;
3. Récupérez l'**URL du projet** et la **clé anon** (Settings → API) ;
4. Dans l'admin : panneau « ☁️ Base de données cloud » → provider **supabase**, collez URL + clé,
   « 💾 Enregistrer la config » puis « 🔌 Tester la connexion » ;
5. Chaque « Enregistrer » pousse alors automatiquement votre instantané complet
   (recettes, textes, chiffres, coordonnées, horaires, photos, avis, langue) vers la table `settings` ;
   le chip d'état en haut de l'admin affiche « ☁️ Syncro vN ».

**État courant :** projet Supabase `uuxaifiystjbniezebaa` connecté — la table `settings` existe,
la clé anon est pré-configurée dans `db-config.js` et la synchro a été testée de bout en bout
(lecture, upsert, restauration). Aucun collage manuel n'est nécessaire pour ce projet.

Gestes disponibles : **⬇️ Tirer du cloud** (recharger la vitrine depuis la base), **⬆️ Pousser**
(écraser la base avec l'état local), gestion des **conflits** par version monotone (confirmation
avant écrasement), garde de taille (> 3,5 Mo : les photos restent en local), et repli automatique
**hors ligne** (le site continue de fonctionner avec le cache local).

La clé anon est publique par design (le site est public) : la sécurité fine se règle côté
Supabase (RLS) — le schéma fourni ouvre l'accès anon pour la démo.

## 4. Qualité & maintenance

- **Run global** : `npm test` (177 cas, 3 moteurs) ; interface interactive : `npm run test:ui` ;
- **Harness sans installation** : `tests/harness.html` servi par le site ;
- **Cahier de tests** : `tests/RAPPORT.md` (journal des exécutions) ;
- **Serveur local** : `npm run serve` puis http://localhost:8123 ;
- Chaque correctif ou fonctionnalité est couvert par un cas de test avant d'être livré.

## 5. Pour passer en « vrai » site (prochaines étapes proposées)

1. **Contenus réels** : vos photos (galerie admin), vos vrais avis Google (liens), vos textes définitifs ;
2. **Publication des modifications** : brancher un petit backend (ou un CMS headless) pour que les
   changements de l'admin soient publics, ou travailler par exports/imports validés ensemble ;
3. **Nom de domaine** + HTTPS (le repo GitHub Pages sert déjà de vitrine) ;
4. **Mise en conformité** : mentions légales validées, registre des allergènes officialisé ;
5. **Animations marketing** : voir `IDEES.md` (mur du quartier, four de la semaine + abonnements,
   maison en 4 moments).

---

*Version du guide : décembre 2026 — site v4.*
