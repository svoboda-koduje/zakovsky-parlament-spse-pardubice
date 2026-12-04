/* ==========================================================================
   Společné funkce pro web i administraci (bez externích knihoven).
   Bezpečnost: obsah z databáze se vkládá výhradně jako text (nikdy innerHTML)
   a odkazy procházejí kontrolou safeUrl().
   ========================================================================== */
(function () {
  "use strict";
  var cfg = window.ZP_CONFIG || {};
  var TYPES = ["aktuality", "udalosti", "vysledky", "krajska", "dokumenty", "vedeni"];
  var CACHE = "zp-cache-v1";
  var SESSION = "zp-session";

  /* ---------- DOM ---------- */
  function el(tag, attrs) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (k.indexOf("on") === 0) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? "" : v);
    });
    for (var i = 2; i < arguments.length; i++) append(node, arguments[i]);
    return node;
  }
  function append(node, child) {
    if (child === null || child === undefined || child === false) return;
    if (Array.isArray(child)) child.forEach(function (c) { append(node, c); });
    else node.appendChild(typeof child === "object" ? child : document.createTextNode(String(child)));
  }

  /* Povolí jen http(s), mailto a relativní cesty; jinak vrátí prázdný řetězec.
     Prohlížeč z adresy sám zahazuje tabulátory a konce řádků, takže by zápis
     "java<TAB>script:…" prošel jako relativní cesta a teprve v odkazu se z něj
     stal spustitelný javascript:. Proto je odstraníme dřív, než adresu
     posoudíme, a zbylé řídicí znaky rovnou odmítneme. */
  function safeUrl(url) {
    var u = String(url || "").replace(/[\t\n\r]/g, "").trim();
    if (!u || /[\u0000-\u001f\u007f]/.test(u)) return "";
    if (/^(https?:|mailto:)/i.test(u)) return u;
    if (/^[a-z][a-z0-9+.\-]*:/i.test(u) || u.indexOf("//") === 0 || u.indexOf("\\") !== -1) return "";
    return u;
  }

  /* Česká typografie – viz assets/js/typo.js. Bez něj se nic nestane. */
  function typo(root) { if (window.ZP_TYPO) window.ZP_TYPO(root); }

  /* ---------- Datum (vždy místní čas, žádné posuny přes UTC) ---------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parseDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function formatDate(s, withDay) {
    var d = parseDate(s);
    if (!d) return "";
    var o = { day: "numeric", month: "long", year: "numeric" };
    if (withDay) o.weekday = "long";
    return d.toLocaleDateString("cs-CZ", o);
  }
  function schoolYear(s) {
    var d = parseDate(s);
    if (!d) return "bez data";
    var y = d.getMonth() >= 8 ? d.getFullYear() : d.getFullYear() - 1;
    return y + "/" + (y + 1);
  }

  /* ---------- Supabase přes REST (bez SDK) ---------- */
  function keyIsSecret(key) {
    if (/^sb_secret_/.test(key)) return true;
    try {
      return JSON.parse(atob(key.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).role === "service_role";
    } catch (e) { return false; }
  }
  var secretKey = keyIsSecret(cfg.supabaseAnonKey || "");
  if (secretKey) console.error("V config.js je TAJNÝ klíč. Okamžitě ho v Supabase zneplatni a vlož klíč anon/publishable.");
  var configured = !!(cfg.supabaseUrl && cfg.supabaseAnonKey) && !secretKey;
  var base = String(cfg.supabaseUrl || "").replace(/\/+$/, "");

  function getSession() {
    try { return JSON.parse(sessionStorage.getItem(SESSION)); } catch (e) { return null; }
  }
  function setSession(s) {
    if (!s) return sessionStorage.removeItem(SESSION);
    sessionStorage.setItem(SESSION, JSON.stringify({
      access_token: s.access_token, refresh_token: s.refresh_token,
      expires_at: Date.now() + (s.expires_in || 3600) * 1000,
      email: (s.user && s.user.email) || ""
    }));
  }

  function request(path, opts) {
    opts = opts || {};
    var headers = Object.assign({ apikey: cfg.supabaseAnonKey }, opts.headers || {});
    var session = opts.auth === false ? null : getSession();
    var ready = Promise.resolve();
    if (session && session.expires_at - Date.now() < 60000) {
      ready = request("/auth/v1/token?grant_type=refresh_token", {
        auth: false, method: "POST", json: { refresh_token: session.refresh_token }
      }).then(function (s) { setSession(s); session = getSession(); })
        .catch(function (e) { setSession(null); throw e; });
    }
    return ready.then(function () {
      if (session) headers.Authorization = "Bearer " + session.access_token;
      var body = opts.body;
      if (opts.json !== undefined) { headers["Content-Type"] = "application/json"; body = JSON.stringify(opts.json); }
      var ctrl = new AbortController();
      var timer = setTimeout(function () { ctrl.abort(); }, opts.timeout || 8000);
      return fetch(base + path, { method: opts.method || "GET", headers: headers, body: body, signal: ctrl.signal })
        .then(function (r) {
          clearTimeout(timer);
          return r.text().then(function (t) {
            var data = null;
            try { data = t ? JSON.parse(t) : null; } catch (e) { data = t; }
            if (!r.ok) {
              var msg = data && (data.message || data.msg || data.error_description || data.error);
              throw new Error(msg || ("Chyba serveru " + r.status));
            }
            return data;
          });
        });
    });
  }

  var api = {
    configured: configured,
    getSession: getSession,
    signIn: function (email, password) {
      return request("/auth/v1/token?grant_type=password", { auth: false, method: "POST", json: { email: email, password: password } })
        .then(function (s) {
          setSession(s);
          return request("/rest/v1/rpc/is_admin", { method: "POST", json: {} }).then(function (ok) {
            if (ok !== true) { setSession(null); throw new Error("Tento účet nemá administrátorské oprávnění."); }
          });
        });
    },
    /* Změna vlastního hesla. Mění ho sám přihlášený uživatel, takže heslo
       nemusí znát nikdo další – ani ten, kdo účet zakládal. */
    changePassword: function (password) {
      return request("/auth/v1/user", { method: "PUT", json: { password: password } });
    },
    signOut: function () {
      var p = getSession() ? request("/auth/v1/logout?scope=local", { method: "POST" }).catch(function () {}) : Promise.resolve();
      return p.then(function () { setSession(null); });
    },
    list: function (opts) {
      /* Veřejný web čte vždy bez přihlášení, aby ho neovlivnila prošlá relace správce. */
      return request("/rest/v1/obsah?select=id,type,data,published&limit=1000", opts);
    },
    save: function (type, item) {
      var data = Object.assign({}, item);
      var id = data.id; var published = data.published !== false;
      delete data.id; delete data.published;
      var row = { type: type, data: data, published: published };
      var isDbId = /^[0-9a-f-]{36}$/i.test(id || "");
      return request("/rest/v1/obsah" + (isDbId ? "?id=eq." + id : ""), {
        method: isDbId ? "PATCH" : "POST", json: row, headers: { Prefer: "return=representation" }
      }).then(function (rows) {
        if (!rows || !rows.length) throw new Error("Uložení se neprovedlo – chybí oprávnění. Přihlas se znovu.");
        return rows[0];
      });
    },
    remove: function (id) {
      return request("/rest/v1/obsah?id=eq." + encodeURIComponent(id), { method: "DELETE", headers: { Prefer: "return=representation" } })
        .then(function (rows) { if (!rows || !rows.length) throw new Error("Záznam se nepodařilo smazat."); });
    },
    upload: function (file) {
      var allowed = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
      if (!allowed[file.type]) return Promise.reject(new Error("Povolené jsou jen soubory PDF, JPG, PNG a WEBP."));
      if (file.size > 10 * 1024 * 1024) return Promise.reject(new Error("Soubor je větší než 10 MB."));
      var name = file.name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
        .replace(/\.[a-z0-9]+$/, "").replace(/[^a-z0-9]+/g, "-").slice(0, 60);
      var path = Date.now() + "-" + name + "." + allowed[file.type];
      return request("/storage/v1/object/soubory/" + path, {
        method: "POST", body: file, headers: { "Content-Type": file.type }, timeout: 60000
      }).then(function () { return base + "/storage/v1/object/public/soubory/" + path; });
    },
    sendIdea: function (row) {
      return request("/rest/v1/podnety", { auth: false, method: "POST", json: row, headers: { Prefer: "return=minimal" } });
    },
    ideas: function () { return request("/rest/v1/podnety?select=*&order=created_at.desc&limit=500"); },
    updateIdea: function (id, patch) {
      return request("/rest/v1/podnety?id=eq." + encodeURIComponent(id), { method: "PATCH", json: patch, headers: { Prefer: "return=minimal" } });
    },
    removeIdea: function (id) {
      return request("/rest/v1/podnety?id=eq." + encodeURIComponent(id), { method: "DELETE", headers: { Prefer: "return=minimal" } });
    }
  };

  /* ---------- Načtení obsahu: databáze → poslední uložená kopie → data/obsah.js ---------- */
  function normalize(src) {
    var out = {};
    TYPES.forEach(function (t) { out[t] = (src && Array.isArray(src[t])) ? src[t].slice() : []; });
    return out;
  }
  function fromRows(rows) {
    var out = normalize();
    rows.forEach(function (r) {
      if (out[r.type]) out[r.type].push(Object.assign({}, r.data, { id: r.id, published: r.published }));
    });
    return out;
  }
  function load() {
    var local = normalize(window.ZP_DATA);
    if (!configured) return Promise.resolve({ data: local, source: "local" });
    return api.list({ auth: false }).then(function (rows) {
      var data = fromRows(rows.filter(function (r) { return r.published; }));
      try { localStorage.setItem(CACHE, JSON.stringify(data)); } catch (e) {}
      return { data: data, source: "db" };
    }).catch(function () {
      var cached = null;
      try { cached = JSON.parse(localStorage.getItem(CACHE)); } catch (e) {}
      return cached ? { data: normalize(cached), source: "cache" } : { data: local, source: "fallback" };
    });
  }

  window.ZP = {
    cfg: cfg, TYPES: TYPES, el: el, safeUrl: safeUrl, iso: iso, pad: pad, typo: typo,
    parseDate: parseDate, formatDate: formatDate, schoolYear: schoolYear,
    api: api, load: load, normalize: normalize, fromRows: fromRows
  };
})();
