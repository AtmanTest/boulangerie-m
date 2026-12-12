/* ============================================================
   L'ATELIER M — magasin de données partagé
   Les pages publiques (index, carte) et l'espace admin lisent et
   écrivent le même localStorage : ce que l'admin ajoute, modifie
   ou supprime apparaît immédiatement sur le site.
   Repli : PRODUCTS_SEED (données extraites des PDF d'étiquettes).
   ============================================================ */

(function () {
  "use strict";

  var KEY = "atelier-m:produits:v1";

  function seed() {
    // copie profonde propre
    return JSON.parse(JSON.stringify(window.PRODUCTS_SEED || []));
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return seed();
      var data = JSON.parse(raw);
      if (!Array.isArray(data) || !data.length) return seed();
      return data;
    } catch (e) {
      return seed();
    }
  }

  function save(list) {
    try {
      localStorage.setItem(KEY, JSON.stringify(list));
    } catch (e) { /* stockage plein ou privé : on ignore */ }
    document.dispatchEvent(new CustomEvent("atelier:changed", { detail: list }));
  }

  var Store = {
    key: KEY,

    all: function () { return load(); },

    byId: function (id) {
      return load().find(function (p) { return p.id === id; }) || null;
    },

    upsert: function (item) {
      var list = load();
      var i = list.findIndex(function (p) { return p.id === item.id; });
      if (i >= 0) list[i] = item; else list.unshift(item);
      save(list);
      return item;
    },

    remove: function (id) {
      var list = load().filter(function (p) { return p.id !== id; });
      save(list);
      return list;
    },

    reset: function () {
      try { localStorage.removeItem(KEY); } catch (e) {}
      document.dispatchEvent(new CustomEvent("atelier:changed", { detail: seed() }));
      return seed();
    },

    /* Sauvegarde COMPLÈTE (v2) : produits + config (contenus, stats,
       coordonnées) + photos + avis + langue. L'import v1 (produits seuls)
       reste accepté pour la rétro-compatibilité. */
    exportJSON: function () {
      function rd(k, fb) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? fb : v; } catch (e) { return fb; } }
      var now = new Date();
      var p = function (n) { return String(n).padStart(2, "0"); };
      return JSON.stringify({
        app: "atelier-m",
        version: 2,
        title: "Sauvegarde complète L'Atelier M — " + p(now.getDate()) + "/" + p(now.getMonth() + 1) + "/" + now.getFullYear() + " " + p(now.getHours()) + "h" + p(now.getMinutes()),
        exportedAt: now.toISOString(),
        lang: (function () { try { return localStorage.getItem("atelier-m:lang"); } catch (e) { return null; } })(),
        produits: load(),
        config: rd("atelier-m:config:v1", null),
        photos: rd("atelier-m:photos:v1", []),
        reviews: rd("atelier-m:reviews:v1", null)
      }, null, 2);
    },

    importJSON: function (text) {
      var parsed = JSON.parse(text);
      var list = Array.isArray(parsed) ? parsed : parsed.produits;
      if (!Array.isArray(list)) throw new Error("Format non reconnu");
      list = list.filter(function (p) { return p && p.name; }).map(function (p) {
        return {
          id: p.id || Store.slugify(p.name, []),
          name: String(p.name), cat: p.cat || "entremets",
          ing: p.ing || "Ingrédients à compléter.", price: p.price || "à compléter",
          allerg: Array.isArray(p.allerg) ? p.allerg : [], badge: p.badge || null
        };
      });
      if (!list.length) throw new Error("aucune recette valide");
      save(list);
      var summary = { produits: list.length, config: false, photos: 0, reviews: 0 };
      // v2 : restaure TOUTES les personnalisations du site
      if (parsed && parsed.app === "atelier-m" && parsed.version >= 2) {
        if (parsed.config && typeof parsed.config === "object") {
          try { localStorage.setItem("atelier-m:config:v1", JSON.stringify(parsed.config)); summary.config = true; } catch (e) {}
        }
        if (Array.isArray(parsed.photos)) {
          try { localStorage.setItem("atelier-m:photos:v1", JSON.stringify(parsed.photos)); summary.photos = parsed.photos.filter(Boolean).length; } catch (e) {}
        }
        if (Array.isArray(parsed.reviews)) {
          try { localStorage.setItem("atelier-m:reviews:v1", JSON.stringify(parsed.reviews)); summary.reviews = parsed.reviews.length; } catch (e) {}
        }
        if (parsed.lang === "en" || parsed.lang === "fr") {
          try { localStorage.setItem("atelier-m:lang", parsed.lang); } catch (e) {}
        }
      }
      document.dispatchEvent(new CustomEvent("atelier:changed", { detail: list }));
      return summary;
    },

    slugify: function (name, taken) {
      var base = String(name || "produit")
        .toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "produit";
      var id = base, n = 2;
      while ((taken || []).indexOf(id) >= 0) { id = base + "-" + n; n += 1; }
      return id;
    },

    catLabel: function (key) {
      var c = (window.CATEGORIES || []).find(function (c) { return c.key === key; });
      return c ? c.label : key;
    },

    badgeLabel: function (badge) {
      return ({ best: "Best-seller", saison: "De saison", nouveau: "Nouveau", complet: "À compléter" })[badge] || "";
    }
  };

  /* Pont localStorage ⇄ base cloud : snapshot complet + hydratation */
  Store.snapshot = function () {
    function rd(k, fb) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? fb : v; } catch (e) { return fb; } }
    var cfg = rd("atelier-m:config:v1", {});
    var lang = null;
    try { lang = localStorage.getItem("atelier-m:lang"); } catch (e) {}
    return {
      produits: Store.all(),          // seeds résolus : sinon un push depuis un navigateur neuf enverrait []
      config: cfg,
      photos: rd("atelier-m:photos:v1", []),
      reviews: rd("atelier-m:reviews:v1", []),
      lang: lang,
      updatedAt: cfg.updatedAt || 0   // déterministe (le flaky Date.now() cassait le round-trip de test)
    };
  };

  Store.hydrate = function (data) {
    if (!data) return;
    function wr(k, v) { try { if (v != null) localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    wr("atelier-m:produits:v1", data.produits);
    wr("atelier-m:config:v1", data.config);
    wr("atelier-m:photos:v1", data.photos);
    wr("atelier-m:reviews:v1", data.reviews);
    try { if (data.lang) localStorage.setItem("atelier-m:lang", data.lang); } catch (e) {}
  };

  window.Store = Store;
})();
