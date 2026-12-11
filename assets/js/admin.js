/* ============================================================
   L'ATELIER M — espace admin
   Ajouter / modifier / supprimer les recettes ; chaque fiche
   se met à jour instantanément sur le site public (Store).
   Les étiquettes reprennent les 3 modèles des gabarits PDF
   85×55 mm, imprimables à l'unité ou en planche A4.
   ============================================================ */

(function () {
  "use strict";

  var esc = window.ATELIER_UI.esc;
  var PIN = "1234"; // code de démonstration (session uniquement)

  /* ---------- verrouillage ---------- */
  function initLock(onUnlock) {
    var lock = document.getElementById("lock");
    if (!lock) return onUnlock();
    if (sessionStorage.getItem("atelier-m:ok") === "1") { lock.hidden = true; return onUnlock(); }
    var input = lock.querySelector("input"), err = lock.querySelector(".err");
    function tryOpen() {
      if (input.value.trim() === PIN) {
        sessionStorage.setItem("atelier-m:ok", "1");
        lock.hidden = true; onUnlock();
      } else {
        err.textContent = "Code incorrect — indice : 1234";
        input.select();
      }
    }
    lock.querySelector("button").addEventListener("click", tryOpen);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") tryOpen(); });
    setTimeout(function () { input.focus(); }, 60);
  }

  /* ---------- toast ---------- */
  var toastTimer;
  function toast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }

  /* ---------- KPIs + tableau ---------- */
  var filterCat = "all", filterQ = "";

  function renderKpis() {
    var list = window.Store.all();
    document.getElementById("kpi-total").textContent = list.length;
    document.getElementById("kpi-entremets").textContent = list.filter(function (p) { return p.cat === "entremets"; }).length;
    document.getElementById("kpi-complets").textContent = list.filter(function (p) { return p.badge === "complet" || /à compléter/i.test(p.price + p.ing); }).length;
    document.getElementById("kpi-best").textContent = list.filter(function (p) { return p.badge === "best"; }).length;
  }

  function filtered() {
    return window.Store.all().filter(function (p) {
      if (filterCat !== "all" && p.cat !== filterCat) return false;
      if (filterQ && (p.name + " " + p.ing).toLowerCase().indexOf(filterQ) < 0) return false;
      return true;
    });
  }

  function renderTable() {
    var tbody = document.getElementById("prod-rows");
    var list = filtered();
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="empty-note">Aucune recette — ajoutez-en une ou réinitialisez les données des gabarits.</td></tr>';
      return;
    }
    tbody.innerHTML = list.map(function (p) {
      var badge = p.badge ? '<span class="chip" style="border-color:var(--terra);color:var(--terra-deep)">' + esc(window.Store.badgeLabel(p.badge)) + "</span>" : "—";
      return "<tr>" +
        '<td><span class="pname">' + esc(p.name) + '</span><span class="psub" title="' + esc(p.ing) + '">' + esc(p.ing) + "</span></td>" +
        "<td>" + esc(window.Store.catLabel(p.cat)) + "</td>" +
        "<td><b>" + esc(p.price || "—") + "</b></td>" +
        "<td>" + badge + "</td>" +
        '<td><div class="row-actions">' +
          '<button class="icon-btn" data-edit="' + p.id + '">✏️ Modifier</button>' +
          '<button class="icon-btn" data-label="' + p.id + '">🏷️ Étiquette</button>' +
          '<button class="icon-btn danger" data-del="' + p.id + '">🗑 Supprimer</button>' +
        "</div></td></tr>";
    }).join("");
  }

  /* ---------- tiroir formulaire ---------- */
  function openDrawer(product) {
    var drawer = document.getElementById("drawer");
    var isNew = !product;
    var p = product || { name: "", cat: "entremets", ing: "", price: "", allerg: [], badge: "" };

    document.getElementById("form-title").textContent = isNew ? "Ajouter une recette" : "Modifier — " + p.name;
    document.getElementById("f-id").value = isNew ? "" : p.id;
    document.getElementById("f-name").value = p.name;
    document.getElementById("f-cat").innerHTML = (window.CATEGORIES || []).map(function (c) {
      return '<option value="' + c.key + '"' + (c.key === p.cat ? " selected" : "") + ">" + esc(c.label) + "</option>";
    }).join("");
    document.getElementById("f-ing").value = p.ing;
    document.getElementById("f-price").value = p.price;
    document.getElementById("f-badge").innerHTML = [["", "(aucun)"], ["best", "Best-seller"], ["saison", "De saison"], ["nouveau", "Nouveau"], ["complet", "À compléter"]]
      .map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === (p.badge || "") ? " selected" : "") + ">" + o[1] + "</option>"; }).join("");

    var boxes = document.querySelectorAll("#f-allerg input");
    boxes.forEach(function (b) {
      b.checked = (p.allerg || []).indexOf(b.value) >= 0;
      b.closest("label").classList.toggle("on", b.checked);
    });

    drawer.classList.add("open");
    setTimeout(function () { document.getElementById("f-name").focus(); }, 120);
  }

  function closeDrawer() { document.getElementById("drawer").classList.remove("open"); }

  function saveForm() {
    var name = document.getElementById("f-name").value.trim();
    if (!name) { toast("Le nom de la recette est requis"); return; }
    var allerg = [];
    document.querySelectorAll("#f-allerg input:checked").forEach(function (b) { allerg.push(b.value); });

    var id = document.getElementById("f-id").value;
    var taken = window.Store.all().map(function (p) { return p.id; });
    if (!id) id = window.Store.slugify(name, taken);

    window.Store.upsert({
      id: id,
      name: name.toUpperCase(),
      cat: document.getElementById("f-cat").value,
      ing: document.getElementById("f-ing").value.trim() || "Ingrédients à compléter.",
      price: document.getElementById("f-price").value.trim() || "à compléter",
      allerg: allerg,
      badge: document.getElementById("f-badge").value || null
    });
    closeDrawer(); refreshAll();
    toast((document.getElementById("f-id").value ? "Recette mise à jour" : "Recette ajoutée") + " — le site est à jour ✓");
  }

  /* ---------- étiquettes (gabarits PDF 85×55 mm) ---------- */
  var labelModel = "m1";

  function logoCercle() {
    return '<span class="logo-cercle"><b>L\'atelier<i>M</i><small>Boulangerie &amp; Pâtisserie</small></b></span>';
  }

  function buildLabel(p, model) {
    var name = "<div class=\"l-name\">" + esc(p.name) + "</div>";
    var rule = '<div class="l-rule"></div>';
    var ing = '<div class="l-ing">' + esc(p.ing) + "</div>";
    var price = '<div class="l-price">' + esc(p.price || "à compléter") + "</div>";
    var all = '<div class="l-all">Allergènes : ' + (p.allerg && p.allerg.length ? esc(p.allerg.join(", ")) : "à compléter") + "</div>";
    var logo = '<span class="l-head">' + logoCercle() + "</span>";

    if (model === "m2") {
      return '<div class="label m2">' +
        '<div class="l-top"><div style="flex:1">' + name + rule + ing + "</div>" + price + "</div>" +
        logo + all + "</div>";
    }
    if (model === "m3") {
      return '<div class="label m3">' + logo.replace('class="l-head"', 'class="l-head"') + name + rule + ing + price + all + "</div>";
    }
    // m1 : nom et prix centrés, logo en haut à droite
    return '<div class="label m1">' + logo + name + rule + ing + price + all + "</div>";
  }

  function renderLabelPreview() {
    var sel = document.getElementById("label-product");
    var list = window.Store.all();
    var curId = sel.value || (list[0] && list[0].id);
    sel.innerHTML = list.map(function (p) {
      return '<option value="' + p.id + '"' + (p.id === curId ? " selected" : "") + ">" + esc(p.name) + "</option>";
    }).join("");
    var p = window.Store.byId(sel.value) || list[0];
    document.getElementById("label-preview").innerHTML = p ? buildLabel(p, labelModel) : "";
  }

  /* ---------- impression ---------- */
  function printLabels(mode) {
    var zone = document.getElementById("print-zone");
    var style = document.getElementById("print-style");
    var list = window.Store.all();

    if (mode === "single") {
      var p = window.Store.byId(document.getElementById("label-product").value);
      if (!p) return;
      style.textContent = "@page { size: 85mm 55mm; margin: 0; }";
      zone.innerHTML = buildLabel(p, labelModel);
    } else {
      style.textContent = "@page { size: A4; margin: 0; } .board { page-break-after: always; }";
      var pages = [];
      for (var i = 0; i < list.length; i += 10) {
        var chunk = list.slice(i, i + 10);
        pages.push('<div class="board">' + chunk.map(function (p) {
          return '<div class="slot">' + buildLabel(p, labelModel) + "</div>";
        }).join("") + "</div>");
      }
      zone.innerHTML = pages.join("");
    }

    document.body.classList.add("printing");
    var cleanup = function () {
      document.body.classList.remove("printing");
      zone.innerHTML = "";
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    setTimeout(function () { window.print(); }, 60);
  }

  /* ---------- données ---------- */
  function exportJSON() {
    var blob = new Blob([window.Store.exportJSON()], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "atelier-m-produits.json";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    toast("Sauvegarde JSON téléchargée ✓");
  }

  function importJSON(file) {
    var fr = new FileReader();
    fr.onload = function () {
      try {
        var n = window.Store.importJSON(fr.result).length;
        refreshAll(); toast(n + " recettes importées ✓");
      } catch (e) { toast("Import impossible : " + e.message); }
    };
    fr.readAsText(file);
  }

  function resetSeed() {
    if (!confirm("Revenir aux 21 recettes d'origine (extraites des PDF d'étiquettes) ?")) return;
    window.Store.reset(); refreshAll(); toast("Données des gabarits restaurées ✓");
  }

  /* ---------- câblage ---------- */
  function refreshAll() { renderKpis(); renderTable(); renderLabelPreview(); }

  function initAdmin() {
    // sélecteur de catégorie du filtre
    var sel = document.getElementById("filter-cat");
    sel.innerHTML = '<option value="all">Toutes les catégories</option>' + (window.CATEGORIES || [])
      .map(function (c) { return '<option value="' + c.key + '">' + esc(c.label) + "</option>"; }).join("");

    refreshAll();

    document.getElementById("btn-add").addEventListener("click", function () { openDrawer(null); });
    document.getElementById("form-save").addEventListener("click", saveForm);
    document.getElementById("form-cancel").addEventListener("click", closeDrawer);
    document.querySelector(".drawer .veil").addEventListener("click", closeDrawer);

    document.getElementById("filter-q").addEventListener("input", function (e) { filterQ = e.target.value.trim().toLowerCase(); renderTable(); });
    sel.addEventListener("change", function (e) { filterCat = e.target.value; renderTable(); });

    // actions du tableau (délégation)
    document.getElementById("prod-rows").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var id = b.getAttribute("data-edit") || b.getAttribute("data-del") || b.getAttribute("data-label");
      var p = window.Store.byId(id); if (!p && id !== null) return;
      if (b.hasAttribute("data-edit")) openDrawer(p);
      else if (b.hasAttribute("data-label")) {
        document.getElementById("label-product").value = id;
        renderLabelPreview();
        document.getElementById("etiquettes").scrollIntoView({ behavior: "smooth" });
        toast("Aperçu de l'étiquette ci-dessous ✓");
      }
      else if (b.hasAttribute("data-del")) {
        if (confirm('Supprimer « ' + p.name + " » ? Cette recette disparaîtra du site.")) {
          window.Store.remove(id); refreshAll(); toast("Recette supprimée ✓");
        }
      }
    });

    // cases allergènes : surbrillance
    document.getElementById("f-allerg").addEventListener("change", function (e) {
      e.target.closest("label").classList.toggle("on", e.target.checked);
    });

    // étiquettes
    var modelBtns = document.querySelectorAll(".model-switch .pill");
    modelBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        labelModel = b.getAttribute("data-model");
        modelBtns.forEach(function (x) { x.classList.toggle("active", x === b); });
        renderLabelPreview();
      });
    });
    document.getElementById("label-product").addEventListener("change", renderLabelPreview);
    document.getElementById("btn-print-label").addEventListener("click", function () { printLabels("single"); });
    document.getElementById("btn-print-board").addEventListener("click", function () { printLabels("board"); });

    // données
    document.getElementById("btn-export").addEventListener("click", exportJSON);
    document.getElementById("btn-reset").addEventListener("click", resetSeed);
    document.getElementById("file-import").addEventListener("change", function (e) { if (e.target.files[0]) importJSON(e.target.files[0]); e.target.value = ""; });

    // raccourcis
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeDrawer();
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); document.getElementById("filter-q").focus(); }
    });

    document.addEventListener("atelier:changed", function () { renderKpis(); renderTable(); });
  }

  document.addEventListener("DOMContentLoaded", function () { initLock(initAdmin); });
})();
