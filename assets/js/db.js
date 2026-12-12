/* ============================================================
   L'ATELIER M — couche de données cloud (base de données)
   Fournisseurs :
     · "local"    → localStorage (mode démo hors ligne)
     · "supabase" → PostgREST (Postgres managé) : table `settings`
   API : CloudDB.conf()/saveConf()/enabled()/load()/save()/test()
   Conflits : version monotone ; save() refuse d'écraser une
   version distante plus récente sauf force=true.
   ============================================================ */
(function () {
  "use strict";

  var LS_KEY = "atelier-m:cloud:v1";

  function conf() {
    var ls = {};
    try { ls = JSON.parse(localStorage.getItem(LS_KEY)) || {}; } catch (e) {}
    var base = window.CLOUD_DB || {};
    return {
      provider: ls.provider || base.provider || "local",
      url: (ls.url || base.url || "").replace(/\/+$/, ""),
      key: ls.key || base.anonKey || "",
      table: ls.table || base.table || "settings"
    };
  }

  function saveConf(c) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(c)); } catch (e) {}
  }

  function enabled() {
    var c = conf();
    return c.provider !== "local" && !!c.url && !!c.key;
  }

  function headers() {
    var c = conf();
    var h = { "Content-Type": "application/json" };
    if (c.key) { h.apikey = c.key; h.Authorization = "Bearer " + c.key; }
    return h;
  }

  function fetchTimeout(url, opts, ms) {
    var ctrl = new AbortController();
    var t = setTimeout(function () { ctrl.abort(); }, ms || 3500);
    var o = Object.assign({}, opts, { signal: ctrl.signal });
    return fetch(url, o).then(function (r) { clearTimeout(t); return r; },
      function (e) { clearTimeout(t); throw e; });
  }

  /* ---- provider supabase / PostgREST ---- */
  function load() {
    var c = conf();
    var url = c.url + "/rest/v1/" + c.table + "?select=version,data&id=eq.main";
    return fetchTimeout(url, { headers: headers() }, 3500)
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (rows) {
        return rows && rows[0] ? { version: rows[0].version, data: rows[0].data } : null;
      });
  }

  function remoteVersion() {
    return load().then(function (d) { return d ? d.version : -1; });
  }

  function save(data, baseVersion, force) {
    var c = conf();
    var url = c.url + "/rest/v1/" + c.table;
    function put(v) {
      return fetchTimeout(url, {
        method: "POST",
        headers: Object.assign(headers(), { Prefer: "resolution=merge-duplicates,return=representation" }),
        body: JSON.stringify([{ id: "main", version: v, data: data, updated_at: new Date().toISOString() }])
      }, 6000).then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      });
    }
    if (force) return put((baseVersion == null ? 0 : baseVersion) + 1).then(function () { return { ok: true }; });
    return remoteVersion().then(function (rv) {
      var base = baseVersion == null ? -1 : baseVersion;
      if (rv > base) return { conflict: true, remote: rv };
      return put(rv + 1).then(function () { return { ok: true, version: rv + 1 }; });
    });
  }

  function test() {
    if (!enabled()) return Promise.resolve({ ok: false, error: "provider/url non configurés" });
    return load().then(function () { return { ok: true }; },
      function (e) { return { ok: false, error: String((e && e.message) || e) }; });
  }

  window.CloudDB = {
    conf: conf, saveConf: saveConf, enabled: enabled,
    load: load, save: save, test: test
  };
})();
