/* ==========================================================================
   Administrace. Dva režimy:
   1) Databáze (Supabase): přihlášení, zápis povoluje pouze server (RLS).
   2) Koncept (bez databáze): úpravy zůstávají v tomto prohlížeči; zveřejní se
      až nahráním staženého data/obsah.js na GitHub.
   Skrytí tlačítek v prohlížeči není ochrana – tou jsou pravidla v databázi.
   ========================================================================== */
(function () {
  "use strict";
  var Z = window.ZP, el = Z.el, api = Z.api;
  var $ = function (id) { return document.getElementById(id); };
  var DRAFT = "zp-draft-v1";

  /* [klíč, popisek, druh pole, volby / povinnost] */
  var SCHEMA = {
    aktuality: { label: "Aktuality", fields: [
      ["title", "Nadpis", "text", true], ["date", "Datum", "date", true],
      ["category", "Kategorie", "select", ["Shrnutí schůzí", "Školní akce", "Krajské akce", "Oznámení"]],
      ["perex", "Krátké shrnutí", "textarea", true], ["resili", "Co jsme řešili (bod na řádek)", "textarea"],
      ["ceka", "Co nás čeká (bod na řádek)", "textarea"], ["body", "Delší text", "textarea"],
      ["linkUrl", "Odkaz (formulář, anketa, registrace)", "link"], ["linkText", "Text odkazu", "text"],
      ["image", "Obrázek", "image"]] },
    udalosti: { label: "Kalendář", fields: [
      ["title", "Název", "text", true], ["date", "Datum", "date", true], ["time", "Od", "time"], ["timeEnd", "Do", "time"],
      ["type", "Typ", "select", [["schuze", "Schůze ŽP (propíše se na úvod)"], ["akce", "Školní akce"], ["volby", "Volby"], ["kraj", "Krajské setkání"]]],
      ["place", "Místo / učebna / budova", "text"], ["desc", "Popis", "textarea"], ["url", "Odkaz", "link"]] },
    dokumenty: { label: "Zápisy a dokumenty", fields: [
      ["title", "Název (např. Zápis č. 3 ze schůze ŽP – 16. 12. 2026)", "text", true],
      ["kind", "Druh", "select", [["zapis", "Zápis ze schůze"], ["zakladni", "Základní dokument"]]],
      ["date", "Datum schůze / vydání", "date"], ["number", "Pořadí schůze", "text"],
      ["file", "PDF soubor", "pdf"], ["desc", "Poznámka", "text"]] },
    vysledky: { label: "Co se podařilo", fields: [
      ["title", "Název", "text", true], ["year", "Rok realizace", "text", true], ["desc", "Přínos", "textarea", true],
      ["cooperation", "Spolupráce (vedení, Pardubický kraj)", "text"], ["image", "Fotografie", "image"]] },
    krajska: { label: "Krajská setkání", fields: [
      ["title", "Název", "text", true], ["date", "Datum", "date", true], ["place", "Místo", "text"],
      ["outputs", "Program / výstupy", "textarea"], ["practice", "Dobrá praxe", "textarea"],
      ["url", "Odkaz na reportáž", "link"], ["galleryUrl", "Odkaz na fotogalerii", "link"], ["image", "Fotografie", "image"]] },
    vedeni: { label: "Vedení", fields: [
      ["name", "Jméno", "text", true], ["role", "Funkce", "text", true], ["klass", "Třída", "text"], ["field", "Obor", "text"],
      ["area", "Areál / náplň", "text"], ["email", "E-mail", "email"],
      ["web", "Odkaz na profil na webu školy (jen u pedagogů)", "link"],
      ["photo", "Fotografie (jen se souhlasem)", "image"],
      ["order", "Pořadí", "text"]] }
  };

  var data = Z.normalize(), current = "aktuality";

  function message(text, kind) {
    $("message").textContent = text || "";
    $("message").className = "form-status " + (kind || "");
  }
  function fail(e) {
    message(e && e.message ? e.message : "Operace se nepovedla.", "error");
    if (api.configured && !api.getSession()) showLogin();
  }

  /* ---------- Úložiště ---------- */
  function reload() {
    if (api.configured) return api.list().then(function (rows) { data = Z.fromRows(rows); render(); }).catch(fail);
    var draft = null;
    try { draft = JSON.parse(localStorage.getItem(DRAFT)); } catch (e) {}
    data = Z.normalize(draft || window.ZP_DATA);
    render();
    return Promise.resolve();
  }
  function persist() { localStorage.setItem(DRAFT, JSON.stringify(data)); }
  function save(item) {
    if (api.configured) return api.save(current, item).then(reload);
    if (!item.id) item.id = "x" + Date.now();
    var i = data[current].findIndex(function (x) { return x.id === item.id; });
    if (i < 0) data[current].push(item); else data[current][i] = item;
    persist(); render();
    return Promise.resolve();
  }
  function remove(item) {
    if (api.configured) return api.remove(item.id).then(reload);
    data[current] = data[current].filter(function (x) { return x.id !== item.id; });
    persist(); render();
    return Promise.resolve();
  }

  /* ---------- Formulář ---------- */
  function input(def, value) {
    var key = def[0], kind = def[2], id = "e-" + key, node, extra = null;
    if (kind === "textarea") node = el("textarea", { id: id, name: key, rows: 4 });
    else if (kind === "select") {
      node = el("select", { id: id, name: key }, def[3].map(function (o) {
        var v = Array.isArray(o) ? o[0] : o;
        return el("option", { value: v, text: Array.isArray(o) ? o[1] : o });
      }));
    } else {
      node = el("input", { id: id, name: key, type: { date: "date", time: "time", email: "email" }[kind] || "text" });
      if (kind === "pdf" || kind === "image") {
        if (api.configured) {
          extra = el("input", { type: "file", "aria-label": "Nahrát soubor: " + def[1], accept: kind === "pdf" ? "application/pdf" : "image/jpeg,image/png,image/webp",
            onchange: function (ev) {
              var file = ev.target.files[0];
              if (!file) return;
              var submit = ev.target.form.querySelector("button[type=submit]");
              submit.disabled = true; message("Nahrávám soubor…");
              api.upload(file).then(function (url) { node.value = url; message("Soubor je nahraný. Nezapomeň záznam uložit.", "ok"); })
                .catch(fail).finally(function () { submit.disabled = false; });
            } });
        } else {
          extra = el("small", { text: "Nahraj soubor na GitHub (např. do docs/zapisy/) a sem napiš cestu, např. docs/zapisy/2026-12-16.pdf" });
        }
      }
    }
    if (def[3] === true) node.required = true;
    if (value !== undefined && value !== "") node.value = value;
    return el("div", { class: "field" }, el("label", { for: id, text: def[1] + (def[3] === true ? " *" : "") }), node, extra);
  }

  function edit(item) {
    var def = SCHEMA[current];
    var published = el("input", { type: "checkbox", id: "e-published" });
    published.checked = !item || item.published !== false;
    var sample = el("input", { type: "checkbox", id: "e-ukazka" });
    sample.checked = !!(item && item.ukazka);
    var form = el("form", { class: "admin-box" },
      el("h3", { text: (item ? "Upravit: " : "Nový záznam: ") + def.label }),
      def.fields.map(function (f) { return input(f, item ? item[f[0]] : undefined); }),
      el("p", {}, el("label", { for: "e-published" }, published, " Zveřejnit na webu"),
        el("label", { for: "e-ukazka" }, sample, " Označit štítkem „Ukázka“")),
      el("div", { class: "row-actions" },
        el("button", { type: "submit", class: "btn btn-primary", text: "Uložit" }),
        el("button", { type: "button", class: "btn btn-outline", text: "Zrušit", onclick: function () { $("editor").replaceChildren(); } })));
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var out = { id: item && item.id, published: published.checked, ukazka: sample.checked };
      for (var i = 0; i < def.fields.length; i++) {
        var f = def.fields[i], v = form.elements[f[0]].value.trim();
        if (v && /^(link|pdf|image)$/.test(f[2])) {
          if (/^www\./i.test(v)) v = "https://" + v;
          /* Ukládáme vyčištěnou podobu, ne to, co bylo napsáno do pole. */
          v = Z.safeUrl(v);
          if (!v) { message("Neplatný odkaz v poli „" + f[1] + "“. Použij https://…, mailto:… nebo relativní cestu.", "error"); return; }
        }
        out[f[0]] = v;
      }
      var button = form.querySelector("button[type=submit]");
      button.disabled = true;
      save(out).then(function () { $("editor").replaceChildren(); message("Uloženo.", "ok"); })
        .catch(fail).finally(function () { button.disabled = false; });
    });
    $("editor").replaceChildren(form);
    form.scrollIntoView();
    form.querySelector("input, select, textarea").focus();
  }

  /* ---------- Seznamy ---------- */
  function renderList() {
    var items = data[current].slice().sort(function (a, b) {
      if (current === "vedeni") return (+a.order || 99) - (+b.order || 99);
      return String(b.date || b.year || "").localeCompare(String(a.date || a.year || ""));
    });
    $("list").replaceChildren(
      el("p", {}, el("button", { type: "button", class: "btn btn-primary", text: "+ Přidat", onclick: function () { edit(null); } })),
      el("ul", { class: "docs" }, items.map(function (item) {
        var title = item.title || item.name || "(bez názvu)";
        return el("li", {},
          el("div", {}, el("strong", { text: title }),
            el("span", { text: [Z.formatDate(item.date), item.role, item.published === false ? "SKRYTO" : "", item.ukazka ? "ukázka" : ""].filter(Boolean).join(" · ") })),
          el("div", { class: "doc-actions" },
            el("button", { type: "button", class: "btn btn-outline", text: "Upravit", onclick: function () { edit(item); } }),
            el("button", { type: "button", class: "btn btn-danger", text: "Smazat", onclick: function () {
              if (confirm("Opravdu smazat „" + title + "“? Nejde to vrátit.")) remove(item).then(function () { message("Smazáno.", "ok"); }).catch(fail);
            } })));
      })));
  }

  function renderIdeas() {
    $("list").replaceChildren(el("p", { text: "Načítám podněty…" }));
    api.ideas().then(function (rows) {
      if (current !== "podnety") return;
      $("list").replaceChildren(
        el("p", { text: rows.length ? "Podněty vidí jen administrátoři. Po vyřízení je smaž, ať neuchováváme osobní údaje zbytečně." : "Zatím žádné podněty." }),
        el("ul", { class: "docs" }, rows.map(function (r) {
          var state = el("select", { "aria-label": "Stav podnětu", onchange: function () {
            api.updateIdea(r.id, { stav: state.value }).then(function () { message("Stav uložen.", "ok"); }).catch(fail);
          } }, ["nový", "na programu", "u vedení školy", "vyřízeno"].map(function (s) { return el("option", { text: s }); }));
          state.value = r.stav;
          return el("li", {},
            el("div", {},
              el("strong", { text: r.kategorie + " · " + new Date(r.created_at).toLocaleString("cs-CZ") }),
              el("p", { class: "pre", text: r.text }),
              el("span", { text: "Od: " + (r.jmeno || "anonym") + (r.email ? " · " + r.email : "") })),
            el("div", { class: "doc-actions" }, state,
              el("button", { type: "button", class: "btn btn-danger", text: "Smazat", onclick: function () {
                if (confirm("Opravdu trvale smazat tento podnět?")) api.removeIdea(r.id).then(renderIdeas).catch(fail);
              } })));
        })));
    }).catch(fail);
  }

  function render() {
    var tabs = Object.keys(SCHEMA).map(function (k) { return [k, SCHEMA[k].label]; });
    if (api.configured) tabs.push(["podnety", "Doručené podněty"]);
    $("tabs").replaceChildren.apply($("tabs"), tabs.map(function (t) {
      return el("button", { type: "button", "aria-current": String(t[0] === current), text: t[1], onclick: function () {
        current = t[0]; message(""); $("editor").replaceChildren(); render();
      } });
    }));
    if (current === "podnety") renderIdeas(); else renderList();
    $("import").hidden = !(api.configured && Z.TYPES.every(function (t) { return !data[t].length; }));
  }

  /* ---------- Export / import ---------- */
  function exportData() {
    var out = {};
    Z.TYPES.forEach(function (t) {
      out[t] = data[t].filter(function (x) { return x.published !== false; });
    });
    var blob = new Blob(["/* Obsah webu – vygenerováno v administraci */\nwindow.ZP_DATA = " + JSON.stringify(out, null, 2) + ";\n"], { type: "text/javascript" });
    var a = el("a", { href: URL.createObjectURL(blob), download: "obsah.js" });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function importDefaults() {
    if (!confirm("Nahrát obsah z data/obsah.js do databáze? Ukázkové záznamy pak můžeš upravit nebo smazat.")) return;
    var src = Z.normalize(window.ZP_DATA), chain = Promise.resolve();
    Z.TYPES.forEach(function (t) {
      src[t].forEach(function (item) { chain = chain.then(function () { return api.save(t, item); }); });
    });
    message("Nahrávám…");
    $("import").disabled = true;
    chain.then(function () { message("Hotovo.", "ok"); return reload(); }).catch(fail).finally(function () { $("import").disabled = false; });
  }

  /* ---------- Přihlášení ---------- */
  function showLogin() {
    $("app").hidden = true; $("login").hidden = false;
    $("mode").textContent = "Přihlášení pouze pro administrátory parlamentu.";
  }
  function showApp() {
    $("login").hidden = true; $("app").hidden = false;
    $("logout").hidden = !api.configured;
    $("passwd-open").hidden = !api.configured;
    $("reset").hidden = api.configured;
    $("mode").textContent = api.configured
      ? "Přihlášen(a): " + (api.getSession() || {}).email + ". Změny se na webu projeví ihned."
      : "Režim konceptu: databáze není zapojená. Úpravy vidíš jen ty v tomto prohlížeči. Zveřejníš je tak, že stáhneš obsah.js a nahraješ ho na GitHub do složky data/. Návod k zapnutí přihlášení je v README.";
    reload();
  }

  $("login").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var button = ev.target.querySelector("button");
    button.disabled = true; $("login-error").textContent = "";
    api.signIn($("email").value.trim().toLowerCase(), $("password").value)
      .then(function () { $("password").value = ""; showApp(); })
      .catch(function (e) { $("login-error").textContent = "Přihlášení se nepovedlo: " + e.message; })
      .finally(function () { button.disabled = false; });
  });
  $("logout").addEventListener("click", function () { api.signOut().then(function () { $("list").replaceChildren(); $("editor").replaceChildren(); current = "aktuality"; showLogin(); }); });

  /* ---------- Změna vlastního hesla ---------- */
  function closePasswd() {
    $("passwd").hidden = true;
    $("p1").value = ""; $("p2").value = "";
    $("passwd-msg").textContent = "";
  }
  $("passwd-open").addEventListener("click", function () {
    $("passwd").hidden = !$("passwd").hidden;
    if (!$("passwd").hidden) $("p1").focus();
  });
  $("passwd-cancel").addEventListener("click", closePasswd);
  $("passwd").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var a = $("p1").value, b = $("p2").value, msg = $("passwd-msg");
    function say(text, kind) { msg.textContent = text; msg.className = "form-status " + (kind || ""); }
    if (a.length < 10) { say("Heslo musí mít aspoň 10 znaků.", "error"); $("p1").focus(); return; }
    if (a !== b) { say("Hesla se neshodují.", "error"); $("p2").focus(); return; }
    var button = ev.target.querySelector("button[type=submit]");
    button.disabled = true;
    say("Ukládám…");
    api.changePassword(a)
      .then(function () {
        closePasswd();
        message("Heslo bylo změněno. Při příštím přihlášení použij nové.", "ok");
      })
      .catch(function (e) { say("Heslo se nepodařilo změnit: " + e.message, "error"); })
      .finally(function () { button.disabled = false; });
  });
  $("export").addEventListener("click", exportData);
  $("import").addEventListener("click", importDefaults);
  $("reset").addEventListener("click", function () {
    if (confirm("Zahodit všechny místní úpravy a načíst data/obsah.js?")) { localStorage.removeItem(DRAFT); reload(); message("Koncept zahozen.", "ok"); }
  });

  if (!api.configured || api.getSession()) showApp(); else showLogin();
})();
