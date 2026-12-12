/* ============================================================
   L'ATELIER M — espace admin v2
   · Recettes : ajouter / modifier / supprimer
   · Étiquettes : 3 modèles des gabarits PDF + logo en cercle,
     impression 85×55 mm exact ou planche A4 (par 10)
   · Site public : chiffres, adresse, téléphone, e-mail, réseaux
   · Photos perso : 3 max, redimensionnement automatique
   · Avis Google : gestion des 6 affichés (+ photos client)
   ============================================================ */

(function () {
  "use strict";

  var esc = window.ATELIER_UI.esc;
  function isEN() { return window.I18N_APP && window.I18N_APP.lang() === "en"; }
  function t(k, v) { return window.I18N_APP ? window.I18N_APP.t(k, v) : k; }
  function badgeL(b) {
    if (!b) return "";
    return isEN() ? ((window.BADGES_EN || {})[b] || b) : window.Store.badgeLabel(b);
  }
  function catLabelL(key) {
    var c = (window.CATEGORIES || []).find(function (x) { return x.key === key; });
    if (!c) return key;
    return isEN() && c.labelEn ? c.labelEn : c.label;
  }
  var PIN = "1234"; // code de démonstration (session uniquement)
  var K_CFG = "atelier-m:config:v1";
  var K_PH = "atelier-m:photos:v1";
  var K_RV = "atelier-m:reviews:v1";

  function readLS(key, fb) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fb : v; }
    catch (e) { return fb; }
  }
  function writeLS(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
    document.dispatchEvent(new CustomEvent("atelier:changed", { detail: val }));
  }

  /* ---------- verrouillage ---------- */
  function initLock(onUnlock) {
    var lock = document.getElementById("lock");
    if (!lock) return onUnlock();
    // Le verrou redemande le code À CHAQUE chargement de page :
    // aucune session ne mémorise le déverrouillage.
    var input = lock.querySelector("input"), err = lock.querySelector(".err");
    function tryOpen() {
      if (input.value.trim() === PIN) {
        lock.hidden = true; onUnlock();
      } else {
        err.textContent = t("ad.err");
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

  /* ---------- redimensionnement d'image automatique ---------- */
  function resizeImage(file, max, quality) {
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onerror = function () { reject(new Error("lecture impossible")); };
      fr.onload = function () {
        var img = new Image();
        img.onerror = function () { reject(new Error("image illisible")); };
        img.onload = function () {
          var scale = Math.min(1, max / Math.max(img.width, img.height));
          var c = document.createElement("canvas");
          c.width = Math.round(img.width * scale);
          c.height = Math.round(img.height * scale);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL("image/jpeg", quality));
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  /* ---------- KPIs + tableau produits ---------- */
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
      tbody.innerHTML = "<tr><td colspan=\"5\" class=\"empty-note\">" + t("ad.empty") + "</td></tr>";
      return;
    }
    tbody.innerHTML = list.map(function (p) {
      var badge = p.badge ? '<span class="chip" style="border-color:var(--terra);color:var(--terra-deep)">' + esc(badgeL(p.badge)) + "</span>" : "—";
      return "<tr>" +
        '<td><span class="pname">' + esc(p.name) + '</span><span class="psub" title="' + esc(p.ing) + '">' + esc(p.ing) + "</span></td>" +
        "<td>" + esc(window.Store.catLabel(p.cat)) + "</td>" +
        "<td><b>" + esc(p.price || "—") + "</b></td>" +
        "<td>" + badge + "</td>" +
        '<td><div class="row-actions">' +
          '<button class="icon-btn" data-edit="' + p.id + '">' + t("ad.edit") + "</button>" +
          '<button class="icon-btn" data-label="' + p.id + '">' + t("ad.label") + "</button>" +
          '<button class="icon-btn danger" data-del="' + p.id + '">' + t("ad.del") + "</button>" +
        "</div></td></tr>";
    }).join("");
  }

  /* ---------- tiroir produit ---------- */
  function openDrawer(product) {
    var drawer = document.getElementById("drawer");
    var isNew = !product;
    var p = product || { name: "", cat: "entremets", ing: "", price: "", allerg: [], badge: "" };

    document.getElementById("form-title").textContent = isNew ? t("dr.titleNew") : t("dr.editT") + p.name;
    document.getElementById("f-id").value = isNew ? "" : p.id;
    document.getElementById("f-name").value = p.name;
    document.getElementById("f-cat").innerHTML = (window.CATEGORIES || []).map(function (c) {
      var label = isEN() && c.labelEn ? c.labelEn : c.label;
      return '<option value="' + c.key + '"' + (c.key === p.cat ? " selected" : "") + ">" + esc(label) + "</option>";
    }).join("");
    document.getElementById("f-ing").value = p.ing;
    document.getElementById("f-price").value = p.price;
    var be = window.BADGES_EN || {};
    document.getElementById("f-badge").innerHTML = [["", t("dr.none")], ["best", be.best || "Best-seller"], ["saison", be.saison || "De saison"], ["nouveau", be.nouveau || "Nouveau"], ["complet", be.complet || "À compléter"]]
      .map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === (p.badge || "") ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("");

    document.querySelectorAll("#f-allerg input").forEach(function (b) {
      b.checked = (p.allerg || []).indexOf(b.value) >= 0;
      b.closest("label").classList.toggle("on", b.checked);
    });

    drawer.classList.add("open");
    setTimeout(function () { document.getElementById("f-name").focus(); }, 120);
  }

  function closeDrawer() { document.getElementById("drawer").classList.remove("open"); }

  function saveForm() {
    var name = document.getElementById("f-name").value.trim();
    if (!name) { toast(t("ts.nameRequired")); return; }
    var allerg = [];
    document.querySelectorAll("#f-allerg input:checked").forEach(function (b) { allerg.push(b.value); });

    var existingId = document.getElementById("f-id").value;
    var taken = window.Store.all().map(function (p) { return p.id; });
    var id = existingId || window.Store.slugify(name, taken);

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
    toast(existingId ? t("ts.updated") : t("ts.added"));
  }

  /* ---------- étiquettes (gabarits PDF 85×55 mm) ---------- */
  var labelModel = "m1", labelCercle = false;

  /* Paliers deterministes : un nom long réduit sa police pour rester
     hors de la zone du logo (m1 : logo haut-droite, m2 : prix haut-droite) ;
     au-delà, le nom passe sur 2 lignes (classe wrap2 sur l'étiquette). */
  function nameTier(model, name) {
    var n = String(name || "").length;
    if (model === "m2") {
      if (n <= 15) return { fs: null };
      if (n <= 19) return { fs: 4.2 };
      if (n <= 23) return { fs: 3.4 };
      return { fs: 3.4, wrap: true };
    }
    if (model === "m3") {
      if (n <= 20) return { fs: null };
      if (n <= 26) return { fs: 4.2 };
      if (n <= 32) return { fs: 3.6 };
      return { fs: 3.4, wrap: true };
    }
    // m1 : le nom centré doit rester à gauche du logo (≈ 49 mm de large max)
    if (n <= 14) return { fs: null };
    if (n <= 18) return { fs: 4.2 };
    if (n <= 20) return { fs: 3.8 };
    if (n <= 23) return { fs: 3.4 };
    if (n <= 26) return { fs: 3.0 };
    return { fs: 3.4, wrap: true };
  }

  function buildLabel(p, model, cercle) {
    var tier = nameTier(model, p.name);
    var head = '<span class="l-head' + (cercle ? " cercle" : "") + '"><img src="assets/img/logo.svg" alt="L\'Atelier M"></span>';
    var name = '<div class="l-name"' + (tier.fs ? ' style="font-size:' + tier.fs + 'mm"' : "") + ">" + esc(p.name) + "</div>";
    var rule = '<div class="l-rule"></div>';
    var ing = '<div class="l-ing">' + esc(p.ing) + "</div>";
    var price = '<div class="l-price">' + esc(p.price || "à compléter") + "</div>";
    var all = '<div class="l-all">Allergènes : ' + (p.allerg && p.allerg.length ? esc(p.allerg.join(", ")) : "à compléter") + "</div>";
    var cls = "label " + model + (tier.wrap ? " wrap2" : "");
    if (model === "m2") return '<div class="' + cls + '">' + name + price + rule + ing + head + all + "</div>";
    if (model === "m3") return '<div class="' + cls + '">' + head + name + rule + ing + price + all + "</div>";
    return '<div class="' + cls + '">' + head + name + rule + ing + price + all + "</div>";
  }

  function renderLabelPreview() {
    var sel = document.getElementById("label-product");
    var list = window.Store.all();
    var curId = sel.value || (list[0] && list[0].id);
    sel.innerHTML = list.map(function (p) {
      return '<option value="' + p.id + '"' + (p.id === curId ? " selected" : "") + ">" + esc(p.name) + "</option>";
    }).join("");
    var p = window.Store.byId(sel.value) || list[0];
    document.getElementById("label-preview").innerHTML = p ? buildLabel(p, labelModel, labelCercle) : "";
  }

  function printLabels(mode) {
    var zone = document.getElementById("print-zone");
    var style = document.getElementById("print-style");
    var list = window.Store.all();

    if (mode === "single") {
      var p = window.Store.byId(document.getElementById("label-product").value);
      if (!p) return;
      style.textContent = "@page { size: 85mm 55mm; margin: 0; }";
      zone.innerHTML = buildLabel(p, labelModel, labelCercle);
    } else {
      style.textContent = "@page { size: A4; margin: 0; }";
      var pages = [];
      for (var i = 0; i < list.length; i += 10) {
        var chunk = list.slice(i, i + 10);
        pages.push('<div class="board">' + chunk.map(function (p) {
          return '<div class="slot">' + buildLabel(p, labelModel, labelCercle) + "</div>";
        }).join("") + "</div>");
      }
      zone.innerHTML = pages.join("");
    }

    var cleanup = function () {
      zone.innerHTML = "";
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    setTimeout(function () { window.print(); }, 60);
  }

  /* ---------- données produits ---------- */
  function exportJSON() {
    var blob = new Blob([window.Store.exportJSON()], { type: "application/json" });
    var d = new Date();
    var p = function (n) { return String(n).padStart(2, "0"); };
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "atelier-m-sauvegarde-" + d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "_" + p(d.getHours()) + "h" + p(d.getMinutes()) + ".json";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    toast(t("ts.exported"));
  }

  function importJSON(file) {
    var fr = new FileReader();
    fr.onload = function () {
      try {
        var sum = window.Store.importJSON(fr.result);
        var total = sum.produits + (sum.config ? 1 : 0) + sum.photos + sum.reviews;
        refreshAll();
        toast(t("ts.imported", { n: total }));
      } catch (e) { toast(t("ts.importFail", { e: e.message })); }
    };
    fr.readAsText(file);
  }

  function resetSeed() {
    // double confirmation, comme demandé
    if (!confirm(t("cf.reset1"))) return;
    if (!confirm(t("cf.reset2"))) return;
    window.Store.reset(); refreshAll(); toast(t("ts.restored"));
  }

  /* ---------- champs « tous les textes » (valeur validée en gris) ---------- */
  function genHoursFields() {
    var box = document.getElementById("hours-fields");
    if (!box) return;
    var keys = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
    box.innerHTML = keys.map(function (k, i) {
      return '<div class="hours-edit-row"><span data-i18n="days.' + k + '">' + k + '</span>' +
        '<input type="text" id="cf-h' + i + 'o" data-h="o" data-i="' + i + '" placeholder="07:00" aria-label="Ouverture ' + k + '">' +
        '<input type="text" id="cf-h' + i + 'c" data-h="c" data-i="' + i + '" placeholder="20:30" aria-label="Fermeture ' + k + '"></div>';
    }).join("");
  }

  function genContentFields() {
    var box = document.getElementById("content-fields");
    if (!box) return;
    var html = "", group = "";
    var defs = window.CONTENT_DEFAULTS || {};
    Object.keys(defs).forEach(function (k) {
      var d = defs[k];
      var dlabel = isEN() && window.CONTENT_LABELS_EN && window.CONTENT_LABELS_EN[k] ? window.CONTENT_LABELS_EN[k] : d.label;
      if (d.group !== group) {
        group = d.group;
        html += '<h3 style="margin:1.3rem 0 .2rem;font-size:1.02rem;color:var(--terra-deep)">' + esc(group) + "</h3>";
      }
      html += '<div class="field"><label for="cf-' + k + '">' + esc(dlabel) +
              '<span class="def" title="Valeur validée actuelle">défaut : ' + esc(d.def) + "</span></label>" +
              '<input type="text" id="cf-' + k + '" data-ckey="' + k + '" placeholder="' + esc(d.def) + '"></div>';
    });
    box.innerHTML = html;
  }

  function fillContentFields(cfg) {
    var content = (cfg && cfg.content) || {};
    document.querySelectorAll("#content-fields [data-ckey]").forEach(function (input) {
      var k = input.getAttribute("data-ckey");
      input.value = content[k] != null ? content[k] : "";
    });
  }

  function collectContent() {
    var content = {};
    document.querySelectorAll("#content-fields [data-ckey]").forEach(function (input) {
      var v = input.value.trim();
      if (v) content[input.getAttribute("data-ckey")] = v;
    });
    return content;
  }

  /* ---------- config du site public ---------- */
  function fillConfigForm() {
    var cfg = readLS(K_CFG, {});
    var stats = Array.isArray(cfg.stats) ? cfg.stats : [];
    for (var i = 1; i <= 4; i++) {
      var s = stats[i - 1] || {};
      document.getElementById("cf-s" + i + "v").value = s.value != null ? s.value : "";
      document.getElementById("cf-s" + i + "s").value = s.suffix || "";
      document.getElementById("cf-s" + i + "l").value = s.label || "";
    }
    var c = cfg.contact || {};
    document.getElementById("cf-addr1").value = c.address1 || "";
    document.getElementById("cf-addr2").value = c.address2 || "";
    document.getElementById("cf-phone").value = c.phone || "";
    document.getElementById("cf-email").value = c.email || "";
    document.getElementById("cf-ig").value = c.instagram || "";
    document.getElementById("cf-fb").value = c.facebook || "";
    document.getElementById("cf-wa").value = c.whatsapp || "";
    document.getElementById("cf-maps").value = c.maps || "";
    var hoursCfg = Array.isArray(cfg.hours) && cfg.hours.length === 7 ? cfg.hours : (window.HOURS_DEFAULT || []);
    hoursCfg.forEach(function (h, i) {
      var o = document.getElementById("cf-h" + i + "o");
      var c2 = document.getElementById("cf-h" + i + "c");
      if (o) o.value = h.o || "";
      if (c2) c2.value = h.c || "";
    });
    fillContentFields(cfg);
  }

  function saveConfig() {
    var stats = [];
    for (var i = 1; i <= 4; i++) {
      stats.push({
        value: document.getElementById("cf-s" + i + "v").value.trim(),
        suffix: document.getElementById("cf-s" + i + "s").value.trim(),
        label: document.getElementById("cf-s" + i + "l").value.trim()
      });
    }
    var cfg = readLS(K_CFG, {});
    cfg.stats = stats;
    cfg.contact = {
      address1: document.getElementById("cf-addr1").value.trim(),
      address2: document.getElementById("cf-addr2").value.trim(),
      phone: document.getElementById("cf-phone").value.trim(),
      email: document.getElementById("cf-email").value.trim(),
      instagram: document.getElementById("cf-ig").value.trim(),
      facebook: document.getElementById("cf-fb").value.trim(),
      whatsapp: document.getElementById("cf-wa").value.trim(),
      maps: document.getElementById("cf-maps").value.trim()
    };
    var hours = [];
    for (var i = 0; i < 7; i++) {
      var o = document.getElementById("cf-h" + i + "o");
      var c2 = document.getElementById("cf-h" + i + "c");
      hours.push({
        o: (o && o.value.trim()) || "07:00",
        c: (c2 && c2.value.trim()) || "20:30"
      });
    }
    cfg.hours = hours;
    var content = collectContent();
    if (Object.keys(content).length) cfg.content = content; else delete cfg.content;
    cfg.updatedAt = Date.now();   // déclenche le refresh auto de la vitrine
    writeLS(K_CFG, cfg);
    toast(t("ts.saved"));
  }

  /* ---------- photos perso (3 max, auto-redimensionnées) ---------- */
  function renderPhSlots() {
    var photos = readLS(K_PH, []);
    for (var i = 0; i < 3; i++) {
      var img = document.getElementById("ph-img-" + i);
      var del = document.getElementById("ph-del-" + i);
      if (photos[i]) { img.src = photos[i]; img.style.display = ""; del.style.display = ""; }
      else { img.style.display = "none"; del.style.display = "none"; img.removeAttribute("src"); }
    }
  }

  function bindPhotoSlots() {
    for (var i = 0; i < 3; i++) {
      (function (i) {
        document.getElementById("ph-in-" + i).addEventListener("change", function (e) {
          var f = e.target.files[0]; e.target.value = "";
          if (!f) return;
          resizeImage(f, 1280, 0.76).then(function (data) {
            var photos = readLS(K_PH, []);
            photos[i] = data;
            writeLS(K_PH, photos);
            renderPhSlots();
            toast(t("ts.photo"));
            scheduleCloudPush();
          }).catch(function (err) { toast(t("ts.photoFail", { e: err.message })); });
        });
        document.getElementById("ph-del-" + i).addEventListener("click", function () {
          var photos = readLS(K_PH, []);
          photos[i] = null;
          writeLS(K_PH, photos);
          renderPhSlots();
          toast(t("ts.photoDel"));
          scheduleCloudPush();
        });
      })(i);
    }
  }

  /* ---------- galerie : picker de photos du repo (media/photos) ---------- */
  var galSel = [];

  function openGal() {
    var modal = document.getElementById("gal-modal");
    var grid = document.getElementById("gal-grid");
    var photos = window.MEDIA_PHOTOS || [];
    var current = readLS(K_PH, []) || [];
    galSel = current.filter(function (x) { return String(x).indexOf("media/photos/") === 0; })
                    .map(function (x) { return String(x).split("/").pop(); });
    grid.innerHTML = photos.map(function (m) {
      var sel = galSel.indexOf(m.file) >= 0;
      return '<button type="button" class="gal-item' + (sel ? " sel" : "") + '" data-file="' + esc(m.file) + '" title="' + esc(m.alt) + '">' +
        '<img src="media/photos/' + esc(m.file) + '" alt="' + esc(m.alt) + '" loading="lazy">' +
        '<span class="check" aria-hidden="true">✓</span></button>';
    }).join("");
    updateGalCount();
    modal.hidden = false;
  }

  function closeGal() { document.getElementById("gal-modal").hidden = true; }

  function updateGalCount() {
    document.getElementById("gal-count").textContent = t("gal.count", { n: galSel.length });
  }

  function galOk() {
    var picked = galSel.slice(0, 3).map(function (f) { return "media/photos/" + f; });
    writeLS(K_PH, picked);
    renderPhSlots();
    closeGal();
    scheduleCloudPush();
    toast(t("ts.galOk", { n: picked.length }));
  }

  /* ---------- avis Google ---------- */
  var revDraft = [];

  function getReviews() {
    var r = readLS(K_RV, null);
    if (!Array.isArray(r)) r = JSON.parse(JSON.stringify(window.REVIEWS_SEED || []));
    return r;
  }

  function renderRevAdmin() {
    var list = getReviews();
    var box = document.getElementById("rev-admin-list");
    box.innerHTML = list.map(function (r, i) {
      return '<div style="display:flex;gap:.8rem;align-items:center;background:var(--cream);border:1px solid var(--line);border-radius:var(--r-sm);padding:.7rem .9rem">' +
        '<span style="color:var(--gold);letter-spacing:.1em">★★★★★'.slice(0, (r.stars || 5)) + "</span>" +
        '<div style="flex:1;min-width:0"><b>' + esc(r.name) + "</b> · " + esc(r.date) +
        '<div class="psub" style="white-space:normal">' + esc(r.text) + "</div></div>" +
        '<button class="icon-btn" data-rev="' + i + '">' + t("ad.edit") + "</button>" +
        '<button class="icon-btn danger" data-revdel="' + i + '">🗑</button></div>';
    }).join("");
  }

  function openRevDrawer(index) {
    var list = getReviews();
    var isNew = index == null;
    var r = isNew ? { name: "", date: "", stars: 5, text: "", photos: [] } : list[index];
    revDraft = (r.photos || []).slice(0, 3);

    document.getElementById("rev-title").textContent = isNew ? "Ajouter un avis" : "Modifier l'avis";
    document.getElementById("rv-id").value = isNew ? "" : String(index);
    document.getElementById("rv-name").value = r.name || "";
    document.getElementById("rv-date").value = r.date || "";
    document.getElementById("rv-url").value = r.url || "";
    document.getElementById("rv-stars").value = String(r.stars || 5);
    document.getElementById("rv-text").value = r.text || "";
    for (var i = 0; i < 3; i++) {
      var img = document.getElementById("rv-ph-" + i);
      if (revDraft[i]) { img.src = revDraft[i]; img.style.display = ""; }
      else { img.removeAttribute("src"); img.style.display = "none"; }
    }
    document.getElementById("rev-drawer").classList.add("open");
  }

  function closeRevDrawer() { document.getElementById("rev-drawer").classList.remove("open"); }

  function saveReview() {
    var name = document.getElementById("rv-name").value.trim();
    var text = document.getElementById("rv-text").value.trim();
    if (!name || !text) { toast(t("ts.reviewRequired")); return; }
    var list = getReviews();
    var idVal = document.getElementById("rv-id").value;
    var item = {
      id: idVal ? list[Number(idVal)].id : "r" + Date.now(),
      name: name,
      date: document.getElementById("rv-date").value.trim() || "—",
      url: document.getElementById("rv-url").value.trim(),
      stars: Number(document.getElementById("rv-stars").value) || 5,
      text: text,
      photos: revDraft.filter(Boolean)
    };
    if (idVal) list[Number(idVal)] = item; else list.push(item);
    writeLS(K_RV, list);
    closeRevDrawer(); renderRevAdmin();
    toast(t("ts.revSaved"));
  }

  function bindReviewDrawer() {
    for (var i = 0; i < 3; i++) {
      (function (i) {
        document.getElementById("rv-in-" + i).addEventListener("change", function (e) {
          var f = e.target.files[0]; e.target.value = "";
          if (!f) return;
          resizeImage(f, 800, 0.8).then(function (data) {
            while (revDraft.length < 3) revDraft.push(null);
            revDraft[i] = data;
            var img = document.getElementById("rv-ph-" + i);
            img.src = data; img.style.display = "";
          }).catch(function (err) { toast(t("ts.photoFail", { e: err.message })); });
        });
      })(i);
    }
    document.getElementById("rev-save").addEventListener("click", saveReview);
    document.getElementById("rev-cancel").addEventListener("click", closeRevDrawer);
    document.querySelector("#rev-drawer .veil").addEventListener("click", closeRevDrawer);
  }

  /* ---------- base cloud : chip, panneau, synchro ---------- */
  var cloudLastVersion = -1;

  function cloudChip(state, detail) {
    var el = document.getElementById("cloud-chip");
    if (!el) return;
    el.textContent = state + (detail ? " · " + detail : "");
    el.setAttribute("data-state", state.indexOf("Syncro") === 0 ? "ok" : (state.indexOf("⚠️") === 0 ? "err" : "off"));
  }

  function refreshCloudChip() {
    if (!window.CloudDB) return cloudChip("☁️ Cloud indisponible");
    if (!window.CloudDB.enabled()) return cloudChip("☁️ Cloud désactivé (local)");
    window.CloudDB.load().then(function (doc) {
      cloudLastVersion = doc ? doc.version : -1;
      cloudChip("☁️ Syncro", "v" + cloudLastVersion);
    }, function (e) {
      cloudChip("⚠️ Cloud injoignable", String((e && e.message) || e).slice(0, 40));
    });
  }

  function fillCloudForm() {
    var c = window.CloudDB ? window.CloudDB.conf() : { provider: "local", url: "", key: "" };
    document.getElementById("cl-prov").value = c.provider;
    document.getElementById("cl-url").value = c.url;
    document.getElementById("cl-key").value = c.key;
  }

  function saveCloudConf() {
    window.CloudDB.saveConf({
      provider: document.getElementById("cl-prov").value,
      url: document.getElementById("cl-url").value.trim(),
      key: document.getElementById("cl-key").value.trim()
    });
    refreshCloudChip();
    toast("Configuration cloud enregistrée ✓");
  }

  function syncToCloud(force) {
    if (!window.CloudDB || !window.CloudDB.enabled()) return Promise.resolve(null);
    var snap = window.Store.snapshot();
    var probe = JSON.stringify(snap);
    if (probe.length > 3500000) {
      snap.photos = [];
      var mo = Math.round(probe.length / 1048576 * 10) / 10;
      cloudChip("⚠️ Photos non synchronisées (trop lourdes)");
      toast("Photos trop lourdes pour la base (" + mo + " Mo) : elles restent sur cet appareil. " +
            "Réduisez à 1 ou 2 photos, ou utilisez la galerie du site (images déjà optimisées).");
    }
    return window.CloudDB.save(snap, cloudLastVersion, force).then(function (res) {
      if (res && res.conflict) {
        if (!confirm("Une version plus récente existe dans le cloud (v" + res.remote + ").\nÉcraser avec votre version ?")) {
          cloudLastVersion = res.remote;
          return res;
        }
        return window.CloudDB.save(snap, res.remote, true).then(function (r2) {
          cloudLastVersion = res.remote + 1; refreshCloudChip(); return r2;
        });
      }
      cloudLastVersion = (res && res.version) || cloudLastVersion + 1;
      refreshCloudChip();
      return res;
    }, function (e) {
      cloudChip("⚠️ Cloud injoignable", String((e && e.message) || e).slice(0, 40));
      toast("Synchro cloud impossible : " + String((e && e.message) || e));
      return null;
    });
  }

  /* Pousse vers la base après une modification isolée (photos, avis…),
     avec debounce pour ne pas marteler PostgREST. */
  var cloudPushTimer = null;
  function scheduleCloudPush() {
    if (!window.CloudDB || !window.CloudDB.enabled()) return;
    clearTimeout(cloudPushTimer);
    cloudPushTimer = setTimeout(function () { syncToCloud(false); }, 900);
  }

  /* ---------- câblage ---------- */
  function refreshAll() { renderKpis(); renderTable(); renderLabelPreview(); renderPhSlots(); renderRevAdmin(); }

  function initAdmin() {
    var sel = document.getElementById("filter-cat");
    sel.innerHTML = '<option value="all">' + t("ad.allcats") + "</option>" + (window.CATEGORIES || [])
      .map(function (c) { return '<option value="' + c.key + '">' + esc(isEN() && c.labelEn ? c.labelEn : c.label) + "</option>"; }).join("");

    fillConfigForm();
    refreshAll();

    document.getElementById("btn-add").addEventListener("click", function () { openDrawer(null); });
    document.getElementById("form-save").addEventListener("click", saveForm);
    document.getElementById("form-cancel").addEventListener("click", closeDrawer);
    document.querySelector(".drawer:not(#rev-drawer) .veil").addEventListener("click", closeDrawer);

    document.getElementById("filter-q").addEventListener("input", function (e) { filterQ = e.target.value.trim().toLowerCase(); renderTable(); });
    sel.addEventListener("change", function (e) { filterCat = e.target.value; renderTable(); });

    document.getElementById("prod-rows").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var id = b.getAttribute("data-edit") || b.getAttribute("data-del") || b.getAttribute("data-label");
      var p = window.Store.byId(id);
      if (b.hasAttribute("data-edit")) { if (p) openDrawer(p); }
      else if (b.hasAttribute("data-label")) {
        document.getElementById("label-product").value = id;
        renderLabelPreview();
        document.getElementById("etiquettes").scrollIntoView({ behavior: "smooth" });
        toast(t("ts.label"));
      }
      else if (b.hasAttribute("data-del")) {
        if (!p) return;
        if (confirm('Supprimer « ' + p.name + " » ? Cette recette disparaîtra du site.")) {
          window.Store.remove(id); refreshAll(); toast(t("ts.removed"));
        }
      }
    });

    document.getElementById("f-allerg").addEventListener("change", function (e) {
      e.target.closest("label").classList.toggle("on", e.target.checked);
    });

    // étiquettes
    var modelBtns = document.querySelectorAll(".model-switch .pill[data-model]");
    modelBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        labelModel = b.getAttribute("data-model");
        modelBtns.forEach(function (x) { x.classList.toggle("active", x === b); });
        renderLabelPreview();
      });
    });
    var cercleBtn = document.getElementById("btn-cercle");
    cercleBtn.addEventListener("click", function () {
      labelCercle = !labelCercle;
      cercleBtn.classList.toggle("active", labelCercle);
      renderLabelPreview();
    });
    document.getElementById("label-product").addEventListener("change", renderLabelPreview);
    document.getElementById("btn-print-label").addEventListener("click", function () { printLabels("single"); });
    document.getElementById("btn-print-board").addEventListener("click", function () { printLabels("board"); });

    // données
    document.getElementById("btn-export").addEventListener("click", exportJSON);
    document.getElementById("btn-reset").addEventListener("click", resetSeed);
    document.getElementById("file-import").addEventListener("change", function (e) { if (e.target.files[0]) importJSON(e.target.files[0]); e.target.value = ""; });

    // site public
    genContentFields();
    genHoursFields();
    fillConfigForm();
    document.getElementById("cf-save").addEventListener("click", function () {
      saveConfig();
      syncToCloud(false);
    });
    // cloud
    fillCloudForm();
    refreshCloudChip();
    document.getElementById("cl-save").addEventListener("click", saveCloudConf);
    document.getElementById("cl-test").addEventListener("click", function () {
      saveCloudConf();
      window.CloudDB.test().then(function (r) {
        toast(r.ok ? "Connexion cloud OK ✓" : "Connexion cloud KO : " + r.error);
        refreshCloudChip();
      });
    });
    document.getElementById("cl-pull").addEventListener("click", function () {
      window.CloudDB.load().then(function (doc) {
        if (!doc || !doc.data) { toast("Cloud vide"); return; }
        window.Store.hydrate(doc.data);
        cloudLastVersion = doc.version;
        toast("Données cloud chargées — rechargement…");
        setTimeout(function () { location.reload(); }, 400);
      }, function (e) { toast("Cloud injoignable : " + String((e && e.message) || e)); });
    });
    document.getElementById("cl-push").addEventListener("click", function () {
      syncToCloud(true).then(function (r) { if (r) toast("Poussé vers le cloud ✓"); });
    });
    document.getElementById("btn-content-reset").addEventListener("click", function () {
      document.querySelectorAll("#content-fields [data-ckey]").forEach(function (i) { i.value = ""; });
      saveConfig();
      toast(t("ts.textsReset"));
    });

    // photos & avis
    bindPhotoSlots();
    document.querySelectorAll("[id^='gal-open-']").forEach(function (b) { b.addEventListener("click", openGal); });
    document.getElementById("gal-close").addEventListener("click", closeGal);
    document.getElementById("gal-cancel").addEventListener("click", closeGal);
    document.getElementById("gal-veil").addEventListener("click", closeGal);
    document.getElementById("gal-ok").addEventListener("click", galOk);
    document.getElementById("gal-grid").addEventListener("click", function (e) {
      var it = e.target.closest(".gal-item"); if (!it) return;
      var f = it.getAttribute("data-file");
      var i = galSel.indexOf(f);
      if (i >= 0) { galSel.splice(i, 1); it.classList.remove("sel"); }
      else {
        if (galSel.length >= 3) { toast(t("ts.max3")); return; }
        galSel.push(f); it.classList.add("sel");
      }
      updateGalCount();
    });
    bindReviewDrawer();
    document.getElementById("rev-add").addEventListener("click", function () { openRevDrawer(null); });
    document.getElementById("rev-seed").addEventListener("click", function () {
      if (!confirm(t("cf.revRestore"))) return;
      writeLS(K_RV, JSON.parse(JSON.stringify(window.REVIEWS_SEED || [])));
      renderRevAdmin(); toast(t("ts.revRestored"));
    });
    document.getElementById("rev-admin-list").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-rev")) openRevDrawer(Number(b.getAttribute("data-rev")));
      if (b.hasAttribute("data-revdel")) {
        var list = getReviews();
        list.splice(Number(b.getAttribute("data-revdel")), 1);
        writeLS(K_RV, list); renderRevAdmin(); toast(t("ts.revDel"));
      }
    });

    // raccourcis
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closeDrawer(); closeRevDrawer(); }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); document.getElementById("filter-q").focus(); }
    });

    document.addEventListener("atelier:changed", function () { renderKpis(); renderTable(); });
  }

  document.addEventListener("DOMContentLoaded", function () { initLock(initAdmin); });
})();