/* ============================================================
   L'ATELIER M — données produits
   Source : 21 étiquettes 85×55 mm extraites des fichiers PDF
   « Lot 21 etiquettes » (fournisseur ATMAN, déc. 2026).
   Ces graines ne servent qu'au premier lancement : l'espace
   admin (admin.html) prend le relais via localStorage.
   ============================================================ */

window.ATELIER_META = {
  brand: "L'Atelier M",
  google: "https://www.google.com/maps/place/?q=place_id:ChIJjbiIaudt5kcRwC0ThP_SKzU",
  baseline: "Boulangerie & Pâtisserie",
  since: "2025",
  currency: "€",
};

window.CATEGORIES = [
  { key: "entremets", label: "Entremets individuels", labelEn: "Individual entremets" },
  { key: "tartes",    label: "Tartes & flans",        labelEn: "Tarts & flans" },
  { key: "partager",  label: "À partager · 25 cm",    labelEn: "To share · 25 cm" },
  { key: "douceurs",  label: "Cookies & douceurs",    labelEn: "Cookies & sweets" },
];

/* Avis Google réels (5★) collectés déc. 2026 — modifiables dans l'admin */
window.REVIEWS_SEED = [
  { id: "r1", name: "Ben Gaied Borhane", date: "06/11/2025", stars: 5,
    text: "Franchement, une boulangerie au top ! L'Atelier M, c'est une vraie découverte 😍 Tout est bon, aussi bien le salé que le sucré, mais alors le sucré… une tuerie ! Les gâteaux, les viennoiseries, tout est d'une qualité incroyable et super gourmand 🤤 En plus, l'accueil est juste parfait : toujours un sourire, toujours un mot gentil, on se sent super bien dès qu'on pousse la porte. Bref, un vrai coup de cœur ❤️ Je recommande à 100 % !", photos: [], url: "https://www.google.com/maps/place/?q=place_id:ChIJjbiIaudt5kcRwC0ThP_SKzU" },
  { id: "r2", name: "Inés Zordane", date: "13/10/2025", stars: 5,
    text: "Une pépite à Montreuil. Nous y avons été avec monsieur un dimanche pour le petit déjeuner. Les pâtisseries sont délicates, innovantes et excellentes. J'ai goûté le nuage vanille et la tarte pistache : un 10/10. Ces pâtisseries nous emportent directement au cœur d'un palace parisien 🥰 Encore bravo au chef Sofiane et toute son équipe pour l'ouverture et pour ses créations qui apportent du peps au quartier.", photos: [], url: "https://www.google.com/maps/place/?q=place_id:ChIJjbiIaudt5kcRwC0ThP_SKzU" },
  { id: "r3", name: "Camilia", date: "29/05/2026", stars: 5,
    text: "Excellente boulangerie ! J'ai goûté leurs trompe l'œil et ils étaient tous excellents, surtout celui aux cacahuètes. Les vendeuses sont extrêmement gentilles, merci à elles.", photos: [], url: "https://www.google.com/maps/place/?q=place_id:ChIJjbiIaudt5kcRwC0ThP_SKzU" },
  { id: "r4", name: "Sarah", date: "21/05/2026", stars: 5,
    text: "Une boulangerie incroyable, très belle, très propre, avec un personnel accueillant et très agréable ! Ça fait vraiment plaisir et je resterai fidèle 🙂 (leurs sandwichs vg sont incroyables, je vous les recommande vivement !)", photos: [], url: "https://www.google.com/maps/place/?q=place_id:ChIJjbiIaudt5kcRwC0ThP_SKzU" },
  { id: "r5", name: "Chef Adil Aïn El Hayat", date: "28/05/2026", stars: 5,
    text: "Chaque visite est un plaisir, autant pour la qualité que pour l'ambiance humaine qui règne dans cette boulangerie. Bravo à Massi et à toute son équipe pour ce magnifique travail. Une adresse qui mérite largement ses 5 étoiles et que je recommande les yeux fermés !", photos: [], url: "https://www.google.com/maps/place/?q=place_id:ChIJjbiIaudt5kcRwC0ThP_SKzU" },
  { id: "r6", name: "Fanny", date: "13/12/2025", stars: 5,
    text: "Excellente boulangerie, tout était très bon : les pains au chocolat, la salade César et les sandwichs. Mention spéciale au petit pain aux lardons et au tiramisu, on s'est régalé ! Merci aussi pour l'accueil très agréable.", photos: [] }
];

/* Texte par défaut de la vitrine — chaque clé correspond à un [data-edit]
   de index.html. L'admin peut écraser n'importe quelle valeur ;
   champ vide en admin = valeur par défaut (affichée en gris). */
window.CONTENT_DEFAULTS = {
  "h-eyebrow": { group: "Héros", label: "Sous-titre au-dessus du titre", def: "Montreuil (93) — ouverte depuis décembre 2025" },
  "h-title":   { group: "Héros", label: "Grand titre (le texte remplace la mise en forme stylée)", def: "L'atelier M, le four qui n'a jamais dormi." },
  "h-lead":    { group: "Héros", label: "Paragraphe d'accroche", def: "Pain au levain, viennoiseries pur beurre et entremets dessinés comme des bijoux : depuis un an, la maison tourne à l'heure du matin. Tout est fait ici, chaque jour — et ça se voit dans la vitrine." },
  "h-cta1":    { group: "Héros", label: "Bouton principal", def: "Voir les 21 recettes →" },
  "h-cta2":    { group: "Héros", label: "Bouton secondaire", def: "Réserver un gâteau 25 cm" },
  "my-label":  { group: "Bandeaux", label: "Petit titre de la pièce du jour", def: "La pièce du comptoir — aujourd'hui" },
  "r-line":    { group: "Bandeaux", label: "Ruban défilant n°1", def: "🥐 Déjà 1 an de fournées  ✦  Croissants pur beurre tous les matins  ✦  Praliné 100 % maison  ✦  Fraises fraîches le vendredi  ✦  Gâteaux 25 cm sur commande  ✦" },
  "r-names":   { group: "Bandeaux", label: "Ruban défilant n°2 (noms de produits)", def: "L'EXOTIQUE · VELOURS ÉMERAUDE · LA CACAHUÈTE · PARIS BREST PISTACHE · FLAN PÉCAN · LE FRAMBOISIER 25 CM ·" },
  "st-eyebrow": { group: "Sections", label: "Sur-titre — Nos stars", def: "La vitrine du moment" },
  "st-title":  { group: "Sections", label: "Titre — Nos stars", def: "Nos indiscrétions" },
  "hi-eyebrow": { group: "Sections", label: "Sur-titre — Histoire", def: "Notre histoire" },
  "hi-title":  { group: "Sections", label: "Titre — Histoire", def: "Déjà un an de fournées" },
  "hi-para":   { group: "Sections", label: "Paragraphe — Histoire", def: "Ouverte en décembre 2025, la maison a grandi au rythme des saisons et des levées de pâte. Un an après, la carte compte 21 recettes — chacune étiquetée à la main, comme dans un atelier qui assume ses crayons." },
  "fo-eyebrow": { group: "Sections", label: "Sur-titre — Fournées", def: "Rythme de la maison" },
  "fo-title":  { group: "Sections", label: "Titre — Fournées", def: "Les heures chaudes" },
  "ma-eyebrow": { group: "Sections", label: "Sur-titre — La maison", def: "Le comptoir, de près" },
  "ma-title":  { group: "Sections", label: "Titre — La maison", def: "Des visages, des sourires" },
  "ga-eyebrow": { group: "Sections", label: "Sur-titre — Galerie", def: "La maison en images" },
  "ga-title":  { group: "Sections", label: "Titre — Galerie", def: "Derrière le comptoir" },
  "fi-eyebrow": { group: "Sections", label: "Sur-titre — Fidélité", def: "Carte des fidèles & mur des gourmands" },
  "fi-title":  { group: "Sections", label: "Titre — Fidélité", def: "Revenez — on s'en souvient" },
  "co-eyebrow": { group: "Sections", label: "Sur-titre — Contact", def: "Nous trouver · commander" },
  "co-title":  { group: "Sections", label: "Titre — Contact", def: "Passez au comptoir" },
  "cf1": { group: "Confort & pied de page", label: "Mention confort 1", def: "☕ à emporter ou sur place" },
  "cf2": { group: "Confort & pied de page", label: "Mention confort 2", def: "🔌 prises électriques — télétravail bienvenu" },
  "cf3": { group: "Confort & pied de page", label: "Mention confort 3", def: "🪑 sièges intérieur & extérieur" },
  "ft-baseline": { group: "Confort & pied de page", label: "Phrase du pied de page", def: "Boulangerie & pâtisserie artisanale ouverte en décembre 2025. Tout est fait maison, chaque jour." }
};

window.ALLERGENS = [
  "gluten", "œuf", "lait", "fruits à coque", "arachide",
  "soja", "sésame", "moutarde", "poisson", "fruits à coque (pistache)",
];

/* Horaires par défaut (modifiables dans l'admin → config.hours) */
window.HOURS_DEFAULT = [
  { o: "07:00", c: "20:30" }, { o: "07:00", c: "20:30" }, { o: "07:00", c: "20:30" },
  { o: "07:00", c: "20:30" }, { o: "07:00", c: "20:30" }, { o: "07:00", c: "20:30" },
  { o: "07:00", c: "20:30" }
];

/* badge : null | "best" | "saison" | "nouveau" | "complet" */
window.PRODUCTS_SEED = [
  { id: "exotique", name: "L'EXOTIQUE", cat: "entremets",
    ing: "Biscuit noix de coco, croustillant mangue passion, confit mangue passion, mousse coco.",
    price: "5,90 €", allerg: ["gluten", "œuf", "lait"], badge: null },

  { id: "velours-emeraude", name: "VELOURS ÉMERAUDE", cat: "entremets",
    ing: "Biscuit vanille, croustillant pistache, crémeux pistache, confits framboises, mousse vanille.",
    price: "6,40 €", allerg: ["gluten", "œuf", "lait", "fruits à coque"], badge: "nouveau" },

  { id: "cheesecake-speculoos", name: "CHEESECAKE SPECULOOS", cat: "entremets",
    ing: "Biscuit speculoos, crème Philadelphia.",
    price: "5,90 €", allerg: ["gluten", "œuf", "lait"], badge: null },

  { id: "tartelette-pistache", name: "TARTELETTE PISTACHE", cat: "entremets",
    ing: "Pâte sucrée, ganache pistache, praliné pistache maison, ganache fleur d'oranger.",
    price: "6,40 €", allerg: ["gluten", "œuf", "lait", "fruits à coque"], badge: "best" },

  { id: "intense", name: "L'INTENSE", cat: "entremets",
    ing: "Biscuit chocolat sans gluten, croustillant chocolat noir, crémeux noisette, mousse chocolat.",
    price: "6,40 €", allerg: ["œuf", "lait", "fruits à coque"], badge: "best" },

  { id: "cacahuete", name: "LA CACAHUÈTE", cat: "entremets",
    ing: "Praliné cacahuète, mousse cacahuète, caramel, éclat de cacahuète, croustillant cacahuète.",
    price: "7,80 €", allerg: ["arachide", "œuf", "lait"], badge: null },

  { id: "fraise", name: "LA FRAISE", cat: "entremets",
    ing: "Biscuit amandes, marmelade de fraises, ganache vanille.",
    price: "7,80 €", allerg: ["gluten", "œuf", "lait", "fruits à coque"], badge: "saison" },

  { id: "jardin-gourmand", name: "JARDIN GOURMAND", cat: "entremets",
    ing: "Biscuit amande, croustillant amande, confits fraises, gel citron, mousse vanille.",
    price: "6,40 €", allerg: ["gluten", "œuf", "lait", "fruits à coque"], badge: "saison" },

  { id: "tarte-vanille-pecan", name: "TARTE VANILLE PÉCAN", cat: "tartes",
    ing: "Pâte sucrée, croustillant noix de pécan, crémeux dolce, ganache vanille, praliné noix de pécan maison.",
    price: "6,40 €", allerg: ["gluten", "œuf", "lait", "fruits à coque"], badge: null },

  { id: "ecrin-pecan", name: "L'ÉCRIN PÉCAN", cat: "entremets",
    ing: "Biscuit vanille, croustillant noix de pécan, crème dolce, mousse vanille.",
    price: "6,40 €", allerg: ["gluten", "œuf", "lait", "fruits à coque"], badge: null },

  { id: "flan-pecan", name: "FLAN PÉCAN", cat: "tartes",
    ing: "Pâte feuilletée, appareil à flan vanille de Madagascar, praliné noix de pécan maison, éclat noix de pécan.",
    price: "6,90 €", allerg: ["gluten", "œuf", "lait", "fruits à coque"], badge: "best" },

  { id: "fraisier", name: "FRAISIER", cat: "entremets",
    ing: "Biscuit amande, ganache vanille, confit fruits rouges, fraises fraîches.",
    price: "6,40 €", allerg: ["gluten", "œuf", "lait", "fruits à coque"], badge: "saison" },

  { id: "paris-brest-pistache", name: "PARIS BREST PISTACHE", cat: "entremets",
    ing: "Pâte à choux, ganache montée pistache, croustillant pistache, praliné pistache maison.",
    price: "6,90 €", allerg: ["gluten", "œuf", "lait", "fruits à coque"], badge: null },

  { id: "cookies", name: "COOKIES", cat: "douceurs",
    ing: "Ingrédients à compléter.",
    price: "3,50 €", allerg: [], badge: "complet" },

  { id: "jardin-gourmand-chocolat", name: "LE JARDIN GOURMAND · chocolat", cat: "entremets",
    ing: "Pâte sucrée chocolat, praliné amande-noisette, crémeux chocolat, ganache chocolat tonka.",
    price: "à compléter", allerg: ["gluten", "œuf", "lait", "fruits à coque"], badge: null },

  { id: "finger-cafe-noisette", name: "FINGER CAFÉ NOISETTE", cat: "entremets",
    ing: "Biscuit noisette, croustillant duja, crémeux noisette, pannacotta café, chantilly café.",
    price: "5,90 €", allerg: ["gluten", "œuf", "lait", "fruits à coque"], badge: null },

  { id: "amande-enrobee", name: "AMANDE ENROBÉE", cat: "douceurs",
    ing: "Chocolat au lait ou noir.",
    price: "8 € les 100 g", allerg: ["lait", "fruits à coque"], badge: null },

  { id: "macaron", name: "LE MACARON", cat: "douceurs",
    ing: "Ganache chocolat blanc, framboises.",
    price: "6,90 €", allerg: ["œuf", "lait", "fruits à coque"], badge: null },

  { id: "fraisier-25", name: "FRAISIER 25 CM", cat: "partager",
    ing: "Biscuit amande, ganache vanille, confit fruits rouges, fraises fraîches.",
    price: "26 €", allerg: ["gluten", "œuf", "lait", "fruits à coque"], badge: "saison" },

  { id: "framboisier-25", name: "LE FRAMBOISIER 25 CM", cat: "partager",
    ing: "Ingrédients à compléter.",
    price: "26 €", allerg: [], badge: "complet" },

  { id: "chocolat-25", name: "LE CHOCOLAT 25 CM", cat: "partager",
    ing: "Ingrédients à compléter.",
    price: "26 €", allerg: [], badge: "complet" },
];


/* ============================================================
   ANGLAIS (i18n) — seeds EN utilisés quand atelier-m:lang = en
   ============================================================ */

window.ALLERGENS_EN = {
  "gluten": "gluten", "œuf": "egg", "lait": "milk",
  "fruits à coque": "tree nuts", "arachide": "peanuts",
  "soja": "soy", "sésame": "sesame", "moutarde": "mustard",
  "poisson": "fish", "fruits à coque (pistache)": "pistachio (tree nuts)"
};

window.BADGES_EN = { best: "Best-seller", saison: "Seasonal", nouveau: "New", complet: "To complete" };

window.PRODUCTS_SEED_EN = {
  "exotique": { name: "THE EXOTIC", ing: "Coconut biscuit, mango-passion crunch, mango-passion confit, coconut mousse." },
  "velours-emeraude": { name: "EMERALD VELVET", ing: "Vanilla biscuit, pistachio crunch, pistachio crémeux, raspberry confits, vanilla mousse." },
  "cheesecake-speculoos": { name: "SPECULOOS CHEESECAKE", ing: "Speculoos biscuit, Philadelphia cream." },
  "tartelette-pistache": { name: "PISTACHIO TARTLET", ing: "Sweet pastry, pistachio ganache, house pistachio praliné, orange-blossom ganache." },
  "intense": { name: "THE INTENSE", ing: "Gluten-free chocolate biscuit, dark-chocolate crunch, hazelnut crémeux, chocolate mousse." },
  "cacahuete": { name: "THE PEANUT", ing: "Peanut praliné, peanut mousse, caramel, peanut bits, peanut crunch." },
  "fraise": { name: "THE STRAWBERRY", ing: "Almond biscuit, strawberry marmalade, vanilla ganache." },
  "jardin-gourmand": { name: "THE GOURMAND GARDEN", ing: "Almond biscuit, almond crunch, strawberry confits, lemon gel, vanilla mousse." },
  "tarte-vanille-pecan": { name: "VANILLA PECAN TART", ing: "Sweet pastry, pecan crunch, dolce crémeux, vanilla ganache, house pecan praliné." },
  "ecrin-pecan": { name: "THE PECAN POD", ing: "Vanilla biscuit, pecan crunch, dolce cream, vanilla mousse." },
  "flan-pecan": { name: "PECAN FLAN", ing: "Puff pastry, Madagascar-vanilla flan custard, house pecan praliné, pecan bits." },
  "fraisier": { name: "FRAISIER", ing: "Almond biscuit, vanilla ganache, red-fruit confit, fresh strawberries." },
  "paris-brest-pistache": { name: "PARIS-BREST PISTACHIO", ing: "Choux pastry, whipped pistachio ganache, pistachio crunch, house pistachio praliné." },
  "cookies": { name: "COOKIES", ing: "Ingredients to come." },
  "jardin-gourmand-chocolat": { name: "THE GOURMAND GARDEN · chocolate", ing: "Chocolate sweet pastry, almond-hazelnut praliné, chocolate crémeux, tonka chocolate ganache." },
  "finger-cafe-noisette": { name: "COFFEE HAZELNUT FINGER", ing: "Hazelnut biscuit, duja crunch, hazelnut crémeux, coffee pannacotta, coffee chantilly." },
  "amande-enrobee": { name: "CHOCOLATE-COATED ALMONDS", ing: "Milk or dark chocolate." },
  "macaron": { name: "THE MACARON", ing: "White-chocolate ganache, raspberries." },
  "fraisier-25": { name: "FRAISIER 25 CM", ing: "Almond biscuit, vanilla ganache, red-fruit confit, fresh strawberries." },
  "framboisier-25": { name: "RASPBERRY GATEAU 25 CM", ing: "Ingredients to come." },
  "chocolat-25": { name: "CHOCOLATE GATEAU 25 CM", ing: "Ingredients to come." }
};

/* Prix EN : remplacements lisibles */
window.PRICE_EN = { " les 100 g": " for 100 g", "à compléter": "to be completed" };

/* Libellés EN des 4 chiffres d'accueil (quand aucun override admin) */
window.STATS_EN = ["recipes on the menu", "in the morning, the oven lights up", "homemade, from praliné to dough", "year already — thank you for being here"];

/* Textes EN des 27 champs éditables (CONTENT_DEFAULTS en anglais) */
window.CONTENT_DEFAULTS_EN = {
  "h-eyebrow": "Montreuil (93) — open since December 2025",
  "h-title": "L'atelier M, the oven that never sleeps.",
  "h-lead": "Sourdough bread, all-butter viennoiserie and entremets drawn like jewels: for a year now, the house runs on morning time. Everything is made here, every day — and you can see it in the window.",
  "h-cta1": "See the 21 recipes →",
  "h-cta2": "Book a 25 cm cake",
  "my-label": "Today's counter piece",
  "r-line": "🥐 Already one year of bakes  ✦  All-butter croissants every morning  ✦  100 % house praliné  ✦  Fresh strawberries on Friday  ✦  25 cm cakes on order  ✦",
  "r-names": "THE EXOTIC · EMERALD VELVET · THE PEANUT · PARIS-BREST PISTACHIO · PECAN FLAN · RASPBERRY GATEAU 25 CM ·",
  "st-eyebrow": "Window picks",
  "st-title": "Our little secrets",
  "hi-eyebrow": "Our story",
  "hi-title": "A year of bakes already",
  "hi-para": "Opened in December 2025, the house has grown with the seasons and the dough rises. One year on, the menu counts 21 recipes — each labelled by hand, like a workshop that owns its pencils.",
  "fo-eyebrow": "House rhythm",
  "fo-title": "The warm hours",
  "ma-eyebrow": "The counter, up close",
  "ma-title": "Faces, smiles",
  "ga-eyebrow": "The house in pictures",
  "ga-title": "Behind the counter",
  "fi-eyebrow": "Loyal cards & gourmands' wall",
  "fi-title": "Come back — we remember",
  "co-eyebrow": "Find us · order",
  "co-title": "Step up to the counter",
  "cf1": "☕ to go or on the spot",
  "cf2": "🔌 power outlets — remote work welcome",
  "cf3": "🪑 indoor & outdoor seating",
  "ft-baseline": "Artisan bakery & patisserie opened in December 2025. Everything homemade, every day."
};

/* Libellés EN des champs du panneau « textes » de l'admin */
window.CONTENT_LABELS_EN = {
  "h-eyebrow": "Subtitle above the title",
  "h-title": "Big title (plain text replaces the styled markup)",
  "h-lead": "Hook paragraph",
  "h-cta1": "Main button",
  "h-cta2": "Secondary button",
  "my-label": "Small title of the day's piece",
  "r-line": "Scrolling ribbon n°1",
  "r-names": "Scrolling ribbon n°2 (product names)",
  "st-eyebrow": "Eyebrow — Our stars",
  "st-title": "Title — Our stars",
  "hi-eyebrow": "Eyebrow — Story",
  "hi-title": "Title — Story",
  "hi-para": "Paragraph — Story",
  "fo-eyebrow": "Eyebrow — Oven times",
  "fo-title": "Title — Oven times",
  "ma-eyebrow": "Eyebrow — The house",
  "ma-title": "Title — The house",
  "ga-eyebrow": "Eyebrow — Gallery",
  "ga-title": "Title — Gallery",
  "fi-eyebrow": "Eyebrow — Loyalty",
  "fi-title": "Title — Loyalty",
  "co-eyebrow": "Eyebrow — Contact",
  "co-title": "Title — Contact",
  "cf1": "Comfort mention 1",
  "cf2": "Comfort mention 2",
  "cf3": "Comfort mention 3",
  "ft-baseline": "Footer line"
};
