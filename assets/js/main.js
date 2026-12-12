/* ============================================================
   L'ATELIER M — interactions publiques
   Révélations au scroll, compteurs, menu mobile et rendu des
   cartes produit (index + carte), alimentées par Store.
   ============================================================ */

(function () {
  "use strict";

  /* ---------- helpers DOM ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- helpers i18n ---------- */
  function isEN() { return window.I18N_APP && window.I18N_APP.lang() === "en"; }
  function t(k, v) { return window.I18N_APP ? window.I18N_APP.t(k, v) : k; }
  function catL(key) {
    var c = (window.CATEGORIES || []).find(function (x) { return x.key === key; });
    if (!c) return key;
    return isEN() && c.labelEn ? c.labelEn : c.label;
  }
  function badgeL(b) {
    if (!b) return "";
    return isEN() ? ((window.BADGES_EN || {})[b] || b) : window.Store.badgeLabel(b);
  }
  function pview(p) {
    if (!isEN()) return p;
    var en = (window.PRODUCTS_SEED_EN || {})[p.id] || {};
    var ae = window.ALLERGENS_EN || {};
    var price = String(p.price || "");
    Object.keys(window.PRICE_EN || {}).forEach(function (k) { price = price.split(k).join(window.PRICE_EN[k]); });
    return { id: p.id, name: en.name || p.name, ing: en.ing || p.ing,
             allerg: (p.allerg || []).map(function (a) { return ae[a] || a; }),
             price: price, cat: p.cat, badge: p.badge };
  }

  /* ---------- carte produit (partagée index + carte) ---------- */
  function productCard(raw) {
    var p = pview(raw);
    var pending = /à compléter|to be completed/i.test(p.price || "");
    var priceCls = pending ? "price pending" : "price";
    var priceTxt = pending ? t("card.pricePending") : esc(p.price);
    var flag = p.badge ? '<span class="flag ' + esc(p.badge) + '">' + esc(badgeL(p.badge)) + "</span>" : "";
    var chips = (p.allerg && p.allerg.length)
      ? '<div class="chips">' + p.allerg.map(function (a) { return '<span class="chip">' + esc(a) + "</span>"; }).join("") + "</div>"
      : '<div class="chips"><span class="chip">' + t("card.allergPending") + "</span></div>";

    return (
      '<article class="pcard" data-reveal>' + flag +
        '<span class="cat">' + esc(catL(p.cat)) + "</span>" +
        "<h3>" + esc(p.name) + "</h3>" +
        '<p class="ing">' + esc(p.ing) + "</p>" +
        chips +
        '<span class="' + priceCls + '">' + priceTxt + "</span>" +
      "</article>"
    );
  }

  /* ---------- révélations & compteurs ---------- */
  function watchReveals() {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll("[data-reveal]").forEach(function (el) { io.observe(el); });

    var ic = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        countUp(e.target);
        ic.unobserve(e.target);
      });
    }, { threshold: 0.6 });
    document.querySelectorAll("[data-count]").forEach(function (el) { ic.observe(el); });
  }

  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-count")) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    var t0 = null, dur = 1200;
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))) + suffix;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- menu mobile ---------- */
  function initMenu() {
    var burger = document.querySelector(".burger");
    if (!burger) return;
    burger.addEventListener("click", function () {
      document.body.classList.toggle("menu-open");
      burger.setAttribute("aria-expanded", String(document.body.classList.contains("menu-open")));
    });
    document.querySelectorAll(".nav a").forEach(function (a) {
      a.addEventListener("click", function () { document.body.classList.remove("menu-open"); });
    });
  }

  /* ---------- page d'accueil : les stars ---------- */
  function initHome() {
    var grid = document.getElementById("stars-grid");
    if (!grid) return;
    var list = window.Store.all();
    var order = { best: 0, saison: 1, nouveau: 2 };
    var stars = list.slice().sort(function (a, b) {
      return (order[a.badge] == null ? 9 : order[a.badge]) - (order[b.badge] == null ? 9 : order[b.badge]);
    }).slice(0, 6);
    grid.innerHTML = stars.map(productCard).join("");

    var nRecipes = document.getElementById("s1v");
    if (nRecipes && !nRecipes.hasAttribute("data-locked")) nRecipes.setAttribute("data-count", list.length);
    watchReveals();
  }

  /* ---------- page carte : recherche + filtres ---------- */
  function initCarte() {
    var grid = document.getElementById("carte-grid");
    if (!grid) return;
    var search = document.getElementById("q");
    var pillsBox = document.getElementById("pills");
    var note = document.getElementById("count-note");
    var cat = "all";

    function render() {
      var q = (search.value || "").trim().toLowerCase();
      var list = window.Store.all().filter(function (p) {
        if (cat !== "all" && p.cat !== cat) return false;
        if (!q) return true;
        return (p.name + " " + p.ing).toLowerCase().indexOf(q) >= 0;
      });
      grid.innerHTML = list.length ? list.map(productCard).join("")
        : '<p class="empty-note">' + t("ca.empty") + "</p>";
      if (note) note.textContent = t("ca.count", { n: list.length });
      watchReveals();
    }

    // pills de catégories
    var cats = [{ key: "all", label: t("ca.all") }].concat(window.CATEGORIES || []);
    pillsBox.innerHTML = cats.map(function (c) {
      var label = c.key === "all" ? t("ca.all") : (isEN() && c.labelEn ? c.labelEn : c.label);
      return '<button class="pill' + (c.key === cat ? " active" : "") + '" data-cat="' + c.key + '">' + esc(label) + "</button>";
    }).join("");
    pillsBox.addEventListener("click", function (e) {
      var b = e.target.closest(".pill"); if (!b) return;
      cat = b.getAttribute("data-cat");
      pillsBox.querySelectorAll(".pill").forEach(function (x) { x.classList.toggle("active", x === b); });
      render();
    });
    search.addEventListener("input", render);

    document.addEventListener("atelier:changed", render);
    render();
  }

  /* ---------- marketing : la pièce du comptoir (rituel quotidien) ---------- */
  function initMystery() {
    var el = document.getElementById("mystery-name");
    if (!el) return;
    var list = window.Store.all();
    if (!list.length) return;
    var now = new Date();
    var start = new Date(now.getFullYear(), 0, 0);
    var dayOfYear = Math.floor((now - start) / 86400000);
    var p = list[dayOfYear % list.length];
    var pv = pview(p);
    el.textContent = pv.name;
    document.getElementById("mystery-meta").textContent =
      catL(pv.cat) + " · " + (pv.price || t("my.pcount"));
  }

  /* ---------- marketing : partager (moteur de bouche-à-oreille) ---------- */
  function initShare() {
    var b = document.getElementById("btn-partage");
    if (!b) return;
    b.addEventListener("click", function () {
      var data = {
        title: t("sh.title"),
        text: t("sh.text"),
        url: "https://latelierm.fr"
      };
      if (navigator.share) {
        navigator.share(data).catch(function () {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(data.url + " — " + data.text).then(function () {
          var old = b.textContent;
          b.textContent = "Lien copié ✓";
          setTimeout(function () { b.textContent = old; }, 2200);
        });
      }
    });
  }

  /* ---------- contenu piloté par l'admin (localStorage) ---------- */
  function readLS(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  }

  function initStats() {
    var stats = readLS("atelier-m:config:v1", {}).stats;
    if (!Array.isArray(stats)) return;
    var empty = stats.every(function (s) { return !s || (!String(s.value || "").trim() && !String(s.label || "").trim()); });
    if (empty) return; // tout vide = on garde les défauts du site
    stats.slice(0, 4).forEach(function (s, i) {
      var v = document.getElementById("s" + (i + 1) + "v");
      var l = document.getElementById("s" + (i + 1) + "l");
      if (!v) return;
      v.removeAttribute("data-count"); v.removeAttribute("data-suffix");
      v.setAttribute("data-locked", "1");
      v.textContent = (s.value == null ? "" : s.value) + (s.suffix || "");
      if (l && s.label != null) l.textContent = s.label;
    });
  }

  var ICONS = {
    instagram: '<svg viewBox="0 0 24 24"><path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2-.1-1.3-.1-1.7-.1-4.9s0-3.6.1-4.9c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2zm0 1.8c-3.1 0-3.5 0-4.8.1-1.1.1-1.5.2-1.7.3-.4.2-.7.4-.9.7-.3.3-.5.6-.7 1-.1.2-.2.6-.3 1.7-.1 1.3-.1 1.7-.1 4.8s0 3.5.1 4.8c.1 1.1.2 1.5.3 1.7.2.4.4.7.7.9.3.3.6.5 1 .7.2.1.6.2 1.7.3 1.3.1 1.7.1 4.8.1s3.5 0 4.8-.1c1.1-.1 1.5-.2 1.7-.3.4-.2.7-.4.9-.7.3-.3.5-.6.7-1 .1-.2.2-.6.3-1.7.1-1.3.1-1.7.1-4.8s0-3.5-.1-4.8c-.1-1.1-.2-1.5-.3-1.7-.2-.4-.4-.7-.7-.9-.3-.3-.6-.5-1-.7-.2-.1-.6-.2-1.7-.3-1.3-.1-1.7-.1-4.8-.1zm0 3.1a4.9 4.9 0 1 1 0 9.8 4.9 4.9 0 0 1 0-9.8zm0 8.1a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zm6.3-8.3a1.1 1.1 0 1 1-2.3 0 1.1 1.1 0 0 1 2.3 0z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24"><path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.3H7.7V13h2.7v8h3.1z"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.6-6.1c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.3-.6.8-.8 1-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.4-3c-.3-.4 0-.5.1-.7l.4-.5c.1-.2.1-.3 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.9.9-1.2 2.2-.3 4.2 1 2.2 2.6 4.1 4.7 5.2 2.6 1.3 3.4 1 4 .9.6-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2-.1-.2-.3-.2-.6-.4z"/></svg>'
  };

  function initContact() {
    var c = readLS("atelier-m:config:v1", {}).contact;
    if (!c) return;
    function set(id, txt) { var el = document.getElementById(id); if (el && txt) el.textContent = txt; }
    set("c-addr1", c.address1); set("c-addr2", c.address2);
    var ph = document.getElementById("c-phone");
    if (ph && c.phone) { ph.textContent = c.phone; ph.href = "tel:" + String(c.phone).replace(/[^0-9+]/g, ""); }
    var em = document.getElementById("c-email");
    if (em) { if (c.email) { em.textContent = c.email; em.href = "mailto:" + c.email; em.style.display = ""; } else { em.style.display = "none"; } }
    var maps = document.getElementById("c-maps");
    if (maps && c.maps) maps.href = c.maps;
    var box = document.getElementById("c-socials");
    if (box) {
      var html = "";
      if (c.instagram) html += '<a class="social-ic" href="' + esc(c.instagram) + '" target="_blank" rel="noopener" aria-label="Instagram">' + ICONS.instagram + "</a>";
      if (c.facebook) html += '<a class="social-ic" href="' + esc(c.facebook) + '" target="_blank" rel="noopener" aria-label="Facebook">' + ICONS.facebook + "</a>";
      if (c.whatsapp) html += '<a class="social-ic" href="https://wa.me/' + esc(String(c.whatsapp).replace(/[^0-9+]/g, "")) + '" target="_blank" rel="noopener" aria-label="WhatsApp">' + ICONS.whatsapp + "</a>";
      box.innerHTML = html;
    }
  }

  function initPhotos() {
    var p = readLS("atelier-m:photos:v1", []);
    if (!Array.isArray(p) || !p.length) return;
    var tiles = document.querySelectorAll("#maison .grid-photos .photo-tile img");
    p.slice(0, tiles.length).forEach(function (src, i) { if (src) tiles[i].src = src; });
  }

  function initReviews() {
    var grid = document.getElementById("review-grid");
    if (!grid) return;
    var list = readLS("atelier-m:reviews:v1", window.REVIEWS_SEED || []);
    grid.innerHTML = list.slice(0, 6).map(function (r, i) {
      var stars = "★★★★★".slice(0, Math.max(1, Math.min(5, r.stars || 5)));
      var long = String(r.text || "").length > 230;
      return '<article class="review-card" data-reveal>' +
        '<span class="stars" aria-label="' + (r.stars || 5) + ' étoiles sur 5">' + stars + "</span>" +
        '<p id="rev-t' + i + '">' + esc(r.text) + "</p>" +
        (long ? '<button class="review-more" type="button" data-t="rev-t' + i + '">' + t("rm.more") + "</button>" : "") +
        (r.photos && r.photos.length ? '<span class="review-photos">' + r.photos.map(function (s) { return '<img src="' + s + '" alt="Photo publiée par un client" loading="lazy">'; }).join("") + "</span>" : "") +
        "<cite><a href=\"" + esc(r.url || window.ATELIER_META.google) + "\" target=\"_blank\" rel=\"noopener\">" + esc(r.name) +
        "</a> · <a href=\"" + esc(r.url || window.ATELIER_META.google) + "\" target=\"_blank\" rel=\"noopener\">" + esc(r.date) +
        "</a> · <a href=\"" + esc(r.url || window.ATELIER_META.google) + "\" target=\"_blank\" rel=\"noopener\">" + t("review.google") + "</a></cite></article>";
    }).join("");
    grid.addEventListener("click", function (e) {
      var b = e.target.closest(".review-more"); if (!b) return;
      var p = document.getElementById(b.getAttribute("data-t")); if (!p) return;
      var open = p.classList.toggle("open");
      b.textContent = open ? t("rm.less") : t("rm.more");
    });
  }

  function initHomeBtn() {
    var fab = document.querySelector(".home-fab");
    if (!fab) return;
    function onScroll() { fab.classList.toggle("show", window.scrollY > 320); }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- contenu éditable + refresh auto au retour ---------- */
  function initContent() {
    var cfg = readLS("atelier-m:config:v1", {});
    var content = cfg.content || {};
    document.querySelectorAll("[data-edit]").forEach(function (el) {
      var k = el.getAttribute("data-edit");
      if (content[k] != null && content[k] !== "" && el.textContent !== content[k]) { el.textContent = content[k]; }
      else if (isEN() && window.CONTENT_DEFAULTS_EN && window.CONTENT_DEFAULTS_EN[k]) { el.textContent = window.CONTENT_DEFAULTS_EN[k]; }
    });
    window.ATELIER_REFRESH = {
      applied: cfg.updatedAt || 0,
      check: function () {
        var c = readLS("atelier-m:config:v1", {});
        var s = c.updatedAt || 0;
        if (s && s !== window.ATELIER_REFRESH.applied) { location.reload(); return true; }
        return false;
      }
    };
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) window.ATELIER_REFRESH.check();
    });
    window.addEventListener("pageshow", function () { window.ATELIER_REFRESH.check(); });
    window.addEventListener("storage", function (e) {
      if (e.key === "atelier-m:config:v1") window.ATELIER_REFRESH.check();
    });
  }

  /* ---------- horaires stratégiques + badge ouvert/fermé ---------- */
  var DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  function initHours() {
    var cfg = readLS("atelier-m:config:v1", {});
    var hours = Array.isArray(cfg.hours) && cfg.hours.length === 7 ? cfg.hours : (window.HOURS_DEFAULT || []);
    if (!hours.length) return;
    var now = new Date();
    var idx = (now.getDay() + 6) % 7; // 0 = lundi
    var rows = document.getElementById("hours-rows");
    if (rows) {
      rows.innerHTML = hours.map(function (h, i) {
        var lab = t("days." + DAY_KEYS[i]);
        return '<div class="hours-row' + (i === idx ? " today" : "") + '"><span>' + lab +
          (i === idx ? " · " + t("hours.today") : "") + "</span><b>" + esc(h.o) + " → " + esc(h.c) + "</b></div>";
      }).join("");
    }
    var line = document.getElementById("hours-line");
    if (line) line.textContent = t("hours.line") + " · " + hours[idx].o + " – " + hours[idx].c;
    var badge = document.getElementById("open-badge");
    if (badge) {
      function toMin(x) { var p = String(x).split(":"); return (+p[0] || 0) * 60 + (+p[1] || 0); }
      var hm = now.getHours() * 60 + now.getMinutes();
      var open = hm >= toMin(hours[idx].o) && hm < toMin(hours[idx].c);
      badge.textContent = open ? t("hours.openNow") : t("hours.closed");
      badge.className = "open-badge " + (open ? "is-open" : "is-closed");
    }
  }

  /* ---------- base cloud : hydratation au démarrage ----------
     La version de la base (compteur monotone, incrémenté par l'admin) fait
     foi ; comparer des horodatages locaux laissait chaque appareil croire
     qu'il était à jour. On mémorise par appareil la dernière version
     appliquée : toute version supérieure est hydratée puis la page recharge.
     --------------------------------------------- */
  var CLOUD_SEEN = "atelier-m:cloud-seen-version";

  function initCloud() {
    if (!window.CloudDB || !window.CloudDB.enabled()) return;
    window.CloudDB.load().then(function (doc) {
      if (!doc || !doc.data) return;
      if (!Object.keys(doc.data).length) return;        // ligne vide : ne rien écraser
      var seen = -1;
      try { seen = Number(localStorage.getItem(CLOUD_SEEN)); } catch (e) {}
      if (!isFinite(seen)) seen = -1;
      if (doc.version <= seen) return;                  // déjà appliquée ici
      window.Store.hydrate(doc.data);
      try { localStorage.setItem(CLOUD_SEEN, String(doc.version)); } catch (e) {}
      var guard = "atelier-m:cloud-reload:" + doc.version;
      var done = false;
      try { done = sessionStorage.getItem(guard) === "1"; } catch (e) {}
      if (!done) {
        try { sessionStorage.setItem(guard, "1"); } catch (e) {}
        location.reload();
      }
    }).catch(function () { /* hors ligne : on garde le local */ });
  }

  /* ---------- pied de page : année ---------- */
  function initYear() {
    document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initMenu();
    initContent();
    initStats();
    initHome();
    initContact();
    initHours();
    initPhotos();
    initReviews();
    initCarte();
    initMystery();
    initShare();
    initHomeBtn();
    initYear();
    initCloud();
    watchReveals();
  });

  window.ATELIER_UI = { productCard: productCard, esc: esc };
})();