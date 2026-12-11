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

  /* ---------- carte produit (partagée index + carte) ---------- */
  function productCard(p) {
    var priceCls = /à compléter/i.test(p.price || "") ? "price pending" : "price";
    var priceTxt = /à compléter/i.test(p.price || "") ? "prix à venir" : esc(p.price);
    var flag = p.badge ? '<span class="flag ' + esc(p.badge) + '">' + esc(window.Store.badgeLabel(p.badge)) + "</span>" : "";
    var chips = (p.allerg && p.allerg.length)
      ? '<div class="chips">' + p.allerg.map(function (a) { return '<span class="chip">' + esc(a) + "</span>"; }).join("") + "</div>"
      : '<div class="chips"><span class="chip">allergènes à compléter</span></div>';

    return (
      '<article class="pcard" data-reveal>' + flag +
        '<span class="cat">' + esc(window.Store.catLabel(p.cat)) + "</span>" +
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

    var nRecipes = document.getElementById("stat-recipes");
    if (nRecipes) nRecipes.setAttribute("data-count", list.length);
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
        : '<p class="empty-note">Aucune recette ne correspond — essayez « fraise », « pistache »…</p>';
      if (note) note.textContent = list.length + " recette" + (list.length > 1 ? "s" : "") + " affichée" + (list.length > 1 ? "s" : "");
      watchReveals();
    }

    // pills de catégories
    var cats = [{ key: "all", label: "Tout" }].concat(window.CATEGORIES || []);
    pillsBox.innerHTML = cats.map(function (c) {
      return '<button class="pill' + (c.key === cat ? " active" : "") + '" data-cat="' + c.key + '">' + esc(c.label) + "</button>";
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
    el.textContent = p.name;
    document.getElementById("mystery-meta").textContent =
      window.Store.catLabel(p.cat) + " · " + (p.price || "prix du comptoir");
  }

  /* ---------- marketing : partager (moteur de bouche-à-oreille) ---------- */
  function initShare() {
    var b = document.getElementById("btn-partage");
    if (!b) return;
    b.addEventListener("click", function () {
      var data = {
        title: "L'Atelier M — Montreuil",
        text: "L'Atelier M, 227 rue Étienne Marcel à Montreuil : entremets maison et four qui n'a jamais dormi (4,7★ sur Google).",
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

  /* ---------- pied de page : année ---------- */
  function initYear() {
    document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initMenu();
    initHome();
    initCarte();
    initMystery();
    initShare();
    initYear();
    watchReveals();
  });

  window.ATELIER_UI = { productCard: productCard, esc: esc };
})();
