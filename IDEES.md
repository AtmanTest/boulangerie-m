# IDEES — 3 idées lumières pour L'Atelier M

> Contexte clé de la maison : **boulangerie de quartier**, accueil personnalisé pour chaque client,
> esprit d'équipe « famille », bonne ambiance, espace moderne, produits & ingrédients de qualité.
> Chaque idée = ce que je peux implémenter (site + admin + tests), ce dont j'ai besoin de vous, l'effort.
> Rien n'est lancé tant que vous n'avez pas validé (« ensuite on agit »).

---

## 💡 Idée 1 — « Le mur du quartier » : la parole aux voisins (accueil personnalisé & ambiance)

**Concept.** Une section vivante entre « La maison » et « Les fournées » : des mini-phanies de clients
du quartier (prénom + un mot + humeur 😍), épinglées ou non. Le message épinglé de la semaine
(cadré or) raconte une histoire vraie : « le habitué du 7h qui prend son café debout », etc.
Chaque phanie est « aimable » (cœur local au visiteur). Sur mobile : marquee défilant.

**Pourquoi ça marche.** La preuve sociale la plus forte vient des voisins, pas des photos stock ;
l'accueil personnalisé devient visible à l'échelle du site (« ici, on connaît les gens »).

**Ce que je fais.**
- Admin : panneau « Mur du quartier » (ajouter prénom + message ≤ 140 car. + humeur + photo optionnelle,
  épingler/dépingler, réordonner, masquer) ;
- Site : mur en mosaïque + compteur de cœurs + phanie épinglée en tête ;
- Export/import v3 : le mur voyage dans la sauvegarde ;
- Tests : FIELD-WALL-*, cas harness, responsive.

**Besoin de vous.** 5 à 10 vrais messages de clients (ou je pré-remplis avec des exemples à remplacer),
validations de ton. **Effort : ~1 séance.**

---

## 💡 Idée 2 — « Le four de la semaine » + abonnements : le rituel qui fidélise (équipe famille & qualité)

**Concept.** Un bloc signature en page d'accueil : **« Le four de la semaine »** — la pièce dont parle
l'équipe, avec l'histoire de fabrication signée par son prénom (« Pâti par Sofia, praliné de grandmother »),
photo, et un compte à rebours « prochaine fournée » calculé sur les horaires. Dessous : **les abonnements**
(panier pain hebdo, boîte pâtisseries, café-croissant du matin) avec formulaire de réservation.

**Pourquoi ça marche.** Le rituel crée le retour ; l'abonnement crée l'engagement récurrent ;
l'histoire du pâtissier met en avant l'esprit famille et le fait-maison.

**Ce que je fais.**
- Admin : panneau « Le four de la semaine » (pièce, histoire 2 phrases, prénom, photo) +
  panneau « Abonnements » (formules nom/prix/périodicité éditables) ;
- Site : bloc hero-second + compte à rebours (moteur horaires existant) + formulaire réservation
  (prénom, nom, tél, formule) → « demandes » stockées, consultables/exportables dans l'admin ;
- Export v3 : four + abonnements + demandes inclus ;
- Tests : FIELD-FOUR-*, FORM-ABO-*, harness.

**Besoin de vous.** La vraie pièce de la semaine + 2-3 phrases d'histoire, les formules & prix réels,
la façon de recevoir les demandes (e-mail ? téléphone ? les deux). **Effort : ~2 séances.**

---

## 💡 Idée 3 — « La maison en 4 moments » : vendre l'expérience, pas seulement le produit (espace moderne & ambiance)

**Concept.** Une frise horizontale de la journée en photos : **6h30 le four chauffe · 7h l'accueil ·
15h30 le goûter · 20h la terrasse**, avec un chip de statut live (« Le four chauffe », « Fournée en
cours », « Douceurs du soir », « À demain ») réutilisant le moteur d'horaires, et des puces zones
sous « Nous trouver » : 🔌 prises · 📶 wifi · 🌿 terrasse · 🥡 à emporter.

**Pourquoi ça marche.** On vend une expérience et un lieu (espace moderne, bonne ambiance), pas une
liste de produits ; le statut live donne une raison de revenir « maintenant » ; les puces zones
répondent aux vrais critères des clients (télétravail, terrasse…).

**Ce que je fais.**
- Admin : panneau « Moments » (4 créneaux : heure, titre, texte, photo) + interrupteurs zones ;
- Site : frise scrollable (snap) + chip statut live + puces zones ;
- Tests : FIELD-MOMENTS-*, RESP frise, harness.

**Besoin de vous.** 4 photos réelles (ou validation des nôtres), les zones réellement disponibles.
**Effort : ~2 séances.**

---

## 🎁 Bonus évoqués (non retenus pour l'instant)

- Atelier découverte « viennoiseries en famille » (réservation + jauge de places) ;
- Gamification des avis Google (QR comptoir + récompense après 3 avis) ;
- « Panier surprise du dima » (box à emporter éditable chaque semaine).

## Règle d'or appliquée à chaque idée

Tout est **éditable dans l'admin**, **inclus dans l'export/import horodaté**, et **couvert par tests**
(harness + Playwright 3 moteurs) ; le cahier de tests est enrichi à chaque run.
