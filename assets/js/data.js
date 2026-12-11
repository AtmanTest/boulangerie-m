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
