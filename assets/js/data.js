/* ============================================================
   L'ATELIER M — données produits
   Source : 21 étiquettes 85×55 mm extraites des fichiers PDF
   « Lot 21 etiquettes » (fournisseur ATMAN, déc. 2026).
   Ces graines ne servent qu'au premier lancement : l'espace
   admin (admin.html) prend le relais via localStorage.
   ============================================================ */

window.ATELIER_META = {
  brand: "L'Atelier M",
  baseline: "Boulangerie & Pâtisserie",
  since: "2025",
  currency: "€",
};

window.CATEGORIES = [
  { key: "entremets", label: "Entremets individuels" },
  { key: "tartes",    label: "Tartes & flans" },
  { key: "partager",  label: "À partager · 25 cm" },
  { key: "douceurs",  label: "Cookies & douceurs" },
];

/* Avis Google réels (5★) collectés déc. 2026 — modifiables dans l'admin */
window.REVIEWS_SEED = [
  { id: "r1", name: "Ben Gaied Borhane", date: "06/11/2025", stars: 5,
    text: "Franchement, une boulangerie au top ! L'Atelier M, c'est une vraie découverte 😍 Tout est bon, aussi bien le salé que le sucré, mais alors le sucré… une tuerie ! Les gâteaux, les viennoiseries, tout est d'une qualité incroyable et super gourmand 🤤 En plus, l'accueil est juste parfait : toujours un sourire, toujours un mot gentil, on se sent super bien dès qu'on pousse la porte. Bref, un vrai coup de cœur ❤️ Je recommande à 100 % !", photos: [] },
  { id: "r2", name: "Inés Zordane", date: "13/10/2025", stars: 5,
    text: "Une pépite à Montreuil. Nous y avons été avec monsieur un dimanche pour le petit déjeuner. Les pâtisseries sont délicates, innovantes et excellentes. J'ai goûté le nuage vanille et la tarte pistache : un 10/10. Ces pâtisseries nous emportent directement au cœur d'un palace parisien 🥰 Encore bravo au chef Sofiane et toute son équipe pour l'ouverture et pour ses créations qui apportent du peps au quartier.", photos: [] },
  { id: "r3", name: "Camilia", date: "29/05/2026", stars: 5,
    text: "Excellente boulangerie ! J'ai goûté leurs trompe l'œil et ils étaient tous excellents, surtout celui aux cacahuètes. Les vendeuses sont extrêmement gentilles, merci à elles.", photos: [] },
  { id: "r4", name: "Sarah", date: "21/05/2026", stars: 5,
    text: "Une boulangerie incroyable, très belle, très propre, avec un personnel accueillant et très agréable ! Ça fait vraiment plaisir et je resterai fidèle 🙂 (leurs sandwichs vg sont incroyables, je vous les recommande vivement !)", photos: [] },
  { id: "r5", name: "Chef Adil Aïn El Hayat", date: "28/05/2026", stars: 5,
    text: "Chaque visite est un plaisir, autant pour la qualité que pour l'ambiance humaine qui règne dans cette boulangerie. Bravo à Massi et à toute son équipe pour ce magnifique travail. Une adresse qui mérite largement ses 5 étoiles et que je recommande les yeux fermés !", photos: [] },
  { id: "r6", name: "Fanny", date: "13/12/2025", stars: 5,
    text: "Excellente boulangerie, tout était très bon : les pains au chocolat, la salade César et les sandwichs. Mention spéciale au petit pain aux lardons et au tiramisu, on s'est régalé ! Merci aussi pour l'accueil très agréable.", photos: [] }
];

window.ALLERGENS = [
  "gluten", "œuf", "lait", "fruits à coque", "arachide",
  "soja", "sésame", "moutarde", "poisson", "fruits à coque (pistache)",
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
