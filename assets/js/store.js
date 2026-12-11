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

    exportJSON: function () {
      return JSON.stringify({ app: "atelier-m", version: 1, produits: load() }, null, 2);
    },

    importJSON: function (text) {
      var parsed = JSON.parse(text);
      var list = Array.isArray(parsed) ? parsed : parsed.produits;
      if (!Array.isArray(list)) throw new Error("Format non reconnu");
      save(list);
      return list;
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

  window.Store = Store;
})();
