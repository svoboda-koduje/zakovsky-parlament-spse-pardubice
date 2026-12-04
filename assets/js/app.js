/* ==========================================================================
   Veřejná část webu: vykreslení modulů z dat.
   ========================================================================== */
(function () {
  "use strict";
  var Z = window.ZP, el = Z.el;
  var $ = function (id) { return document.getElementById(id); };
  var today = Z.iso(new Date());
  var TYPE_LABEL = { schuze: "Schůze ŽP", akce: "Školní akce", volby: "Volby", kraj: "Krajské setkání" };
  var CATEGORIES = ["Vše", "Shrnutí schůzí", "Školní akce", "Krajské akce", "Oznámení"];

  function fill(node, children, emptyText) {
    node.replaceChildren();
    if (!children.length && emptyText) node.appendChild(el("p", { class: "empty", text: emptyText }));
    children.forEach(function (c) { node.appendChild(c); });
    Z.typo(node);
  }
  function badge(item) { return item.ukazka ? el("span", { class: "badge", text: "Ukázka" }) : null; }
  function link(url, text, cls) {
    var u = Z.safeUrl(url);
    if (!u) return null;
    var external = /^https?:/i.test(u);
    return el("a", { href: u, class: cls || "more", target: external ? "_blank" : null, rel: external ? "noopener noreferrer" : null, text: text });
  }
  function picture(url, alt) {
    var u = Z.safeUrl(url);
    return u ? el("img", { class: "card-img", src: u, alt: alt, loading: "lazy" })
      : el("div", { class: "card-img placeholder", "aria-hidden": "true", text: "Místo pro fotografii" });
  }
  function byDate(dir) {
    return function (a, b) { return dir * String(a.date + (a.time || "")).localeCompare(String(b.date + (b.time || ""))); };
  }
  function when(e) {
    var t = e.time ? ", " + e.time + (e.timeEnd ? "–" + e.timeEnd : "") : "";
    return Z.formatDate(e.date, true) + t;
  }

  /* ---------- Nejbližší zasedání ---------- */
  function renderNext(events) {
    var m = events.filter(function (e) { return e.type === "schuze" && e.date >= today; }).sort(byDate(1))[0];
    if (!m) {
      fill($("next-meeting"), [el("p", { text: "Termín další schůze připravujeme. Sleduj aktuality." })]);
      return;
    }
    fill($("next-meeting"), [
      m.ukazka ? el("p", { class: "warn", text: "Ukázkový termín – zatím není potvrzený." }) : null,
      el("p", { class: "next-date", text: Z.formatDate(m.date, true) }),
      el("dl", {},
        el("dt", { text: "Čas" }), el("dd", { text: m.time ? m.time + (m.timeEnd ? "–" + m.timeEnd : "") : "bude upřesněn" }),
        el("dt", { text: "Místo" }), el("dd", { text: m.place || "bude upřesněno" })),
      el("button", { type: "button", class: "btn btn-light", text: "Podrobnosti", onclick: function () { openEvent(m); } })
    ].filter(Boolean));
  }

  /* ---------- Co se podařilo ---------- */
  function renderResults(list) {
    list.sort(function (a, b) { return String(b.year).localeCompare(String(a.year)); });
    fill($("vysledky"), list.map(function (r) {
      return el("article", { class: "card" },
        picture(r.image, r.title),
        el("p", { class: "meta" }, "Rok " + (r.year || "–"), " ", badge(r)),
        el("h3", { text: r.title }),
        el("p", { text: r.desc }),
        r.cooperation ? el("p", { class: "note", text: r.cooperation }) : null);
    }), "První výsledky sem brzy doplníme.");
  }

  /* ---------- Aktuality ---------- */
  var news = [], category = "Vše", limit = 6;
  function bullets(title, text) {
    var lines = String(text || "").split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
    return lines.length ? el("div", { class: "report" }, el("h4", { text: title }),
      el("ul", {}, lines.map(function (l) { return el("li", { text: l }); }))) : null;
  }
  /* 1 článek / 2–4 články / 5+ článků */
  function clanku(n) { return n === 1 ? "1 článek" : (n >= 2 && n <= 4 ? n + " články" : n + " článků"); }
  /* announce = true jen při akci uživatele. Při prvním vykreslení se nic
     neoznamuje, jinak by čtečka po načtení stránky předčítala celý výpis. */
  function renderNews(announce) {
    var filtered = news.filter(function (n) { return category === "Vše" || n.category === category; });
    var shown = Math.min(filtered.length, limit);
    if (announce) $("news-status").textContent = "Zobrazeno " + clanku(shown) + " v kategorii " + category + ".";
    fill($("news"), filtered.slice(0, limit).map(function (n) {
      var img = Z.safeUrl(n.image);
      return el("article", { class: "card" },
        img ? el("img", { class: "card-img", src: img, alt: "", loading: "lazy" }) : null,
        el("p", { class: "meta" }, n.category + " · " + Z.formatDate(n.date), " ", badge(n)),
        el("h3", { text: n.title }),
        el("p", { text: n.perex }),
        bullets("Co jsme řešili", n.resili),
        bullets("Co nás čeká", n.ceka),
        n.body ? el("details", {}, el("summary", { text: "Číst dál" }), el("p", { class: "pre", text: n.body })) : null,
        link(n.linkUrl, (n.linkText || "Otevřít odkaz") + " →"));
    }), "V této kategorii zatím nic není.");
    $("news-more").hidden = filtered.length <= limit;
  }
  function initNews(list) {
    news = list.sort(byDate(-1));
    fill($("filtry"), CATEGORIES.map(function (c) {
      return el("button", {
        type: "button", "aria-pressed": c === category ? "true" : "false", text: c,
        onclick: function (ev) {
          category = c; limit = 6;
          $("filtry").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b === ev.currentTarget ? "true" : "false"); });
          renderNews(true);
        }
      });
    }));
    $("news-more").addEventListener("click", function () { limit += 6; renderNews(true); });
    renderNews(false);
  }

  /* ---------- Kalendář ---------- */
  var events = [], month = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  function openDialog(title, nodes) {
    $("dlg-title").textContent = title;
    fill($("dlg-body"), nodes.filter(Boolean));
    var d = $("event-dialog");
    if (!d.open) d.showModal();
  }
  function openEvent(e) {
    openDialog(e.title, [
      el("p", {}, el("span", { class: "pill t-" + e.type, text: TYPE_LABEL[e.type] || "Událost" }), " ", badge(e)),
      el("p", {}, el("strong", { text: "Kdy: " }), when(e)),
      el("p", {}, el("strong", { text: "Kde: " }), e.place || "bude upřesněno"),
      e.desc ? el("p", { class: "pre", text: e.desc }) : null,
      link(e.url, "Otevřít odkaz k události →")
    ]);
  }
  function eventButton(e, text, cls) {
    return el("button", { type: "button", class: cls + " t-" + e.type, onclick: function () { openEvent(e); } }, text);
  }
  function renderCalendar() {
    var y = month.getFullYear(), m = month.getMonth();
    var title = month.toLocaleDateString("cs-CZ", { month: "long", year: "numeric" });
    $("cal-title").textContent = title.charAt(0).toUpperCase() + title.slice(1);
    var cells = ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"].map(function (d) { return el("div", { class: "dow", text: d }); });
    var offset = (new Date(y, m, 1).getDay() + 6) % 7;
    for (var i = 0; i < offset; i++) cells.push(el("div", { class: "day blank" }));
    var days = new Date(y, m + 1, 0).getDate();
    for (var d = 1; d <= days; d++) {
      var key = Z.iso(new Date(y, m, d));
      var todays = events.filter(function (e) { return e.date === key; });
      cells.push(el("div", { class: "day" + (key === today ? " today" : "") },
        el("span", { class: "num", text: d }),
        todays.map(function (e) {
          var b = eventButton(e, el("span", { text: e.title }), "chip");
          b.setAttribute("aria-label", Z.formatDate(e.date) + ": " + e.title);
          return b;
        })));
    }
    fill($("cal-grid"), cells);
  }
  function renderEventList() {
    var upcoming = events.filter(function (e) { return e.date >= today; }).sort(byDate(1)).slice(0, 6);
    fill($("event-list"), upcoming.map(function (e) {
      return el("li", {}, eventButton(e, [
        el("span", { class: "meta", text: when(e) }),
        el("strong", { text: e.title }),
        el("span", { text: (TYPE_LABEL[e.type] || "") + (e.ukazka ? " · UKÁZKA" : "") })
      ], "event"));
    }));
    if (!upcoming.length) $("event-list").appendChild(el("li", { class: "empty", text: "Žádné naplánované události." }));
  }
  function initCalendar(list) {
    events = list.filter(function (e) { return Z.parseDate(e.date); }).sort(byDate(1));
    $("cal-prev").addEventListener("click", function () { month = new Date(month.getFullYear(), month.getMonth() - 1, 1); renderCalendar(); });
    $("cal-next").addEventListener("click", function () { month = new Date(month.getFullYear(), month.getMonth() + 1, 1); renderCalendar(); });
    renderCalendar();
    renderEventList();
  }

  /* ---------- Krajská setkání ---------- */
  function meetingCard(k) {
    return el("article", { class: "card" },
      picture(k.image, k.title),
      el("p", { class: "meta" }, Z.formatDate(k.date) + (k.place ? " · " + k.place : ""), " ", badge(k)),
      el("h4", { text: k.title }),
      k.outputs ? el("p", { class: "pre", text: k.outputs }) : null,
      k.practice ? el("p", { class: "note pre", text: k.practice }) : null,
      link(k.url, "Reportáž →"),
      link(k.galleryUrl, "Fotogalerie →"));
  }
  function renderRegion(list) {
    fill($("kraj-future"), list.filter(function (k) { return k.date >= today; }).sort(byDate(1)).map(meetingCard), "Další termín zatím není vyhlášený.");
    fill($("kraj-past"), list.filter(function (k) { return k.date < today; }).sort(byDate(-1)).map(meetingCard), "Zatím tu nic není.");
  }

  /* ---------- Dokumenty ---------- */
  function docRow(d) {
    var u = Z.safeUrl(d.file);
    var actions = el("div", { class: "doc-actions" });
    if (u) {
      var remote = /^https?:/i.test(u);
      var filename = (d.title || "dokument").replace(/[\\/:*?"<>|]+/g, "-") + ".pdf";
      actions.appendChild(el("a", { class: "btn btn-outline", href: u, target: "_blank", rel: "noopener" }, "Zobrazit", el("span", { class: "sr-only", text: " " + d.title })));
      /* Soubory z úložiště Supabase si stažení vynutí parametrem ?download= */
      actions.appendChild(el("a", { class: "btn btn-primary", href: remote ? u + (u.indexOf("?") < 0 ? "?" : "&") + "download=" + encodeURIComponent(filename) : u, download: filename },
        "Stáhnout", el("span", { class: "sr-only", text: " " + d.title })));
    } else {
      actions.appendChild(el("span", { class: "empty", text: "PDF bude doplněno" }));
    }
    return el("li", {}, el("div", {},
      el("strong", {}, d.title, " ", badge(d)),
      el("span", { text: [Z.formatDate(d.date), d.desc].filter(Boolean).join(" · ") })), actions);
  }
  function renderDocs(list) {
    fill($("docs-basic"), list.filter(function (d) { return d.kind === "zakladni"; }).map(docRow));
    var minutes = list.filter(function (d) { return d.kind === "zapis"; }).sort(byDate(-1));
    var years = [];
    minutes.forEach(function (d) { var y = Z.schoolYear(d.date); if (years.indexOf(y) < 0) years.push(y); });
    fill($("minutes"), years.map(function (y, i) {
      return el("details", { class: "year", open: i === 0 }, el("summary", { text: "Školní rok " + y }),
        el("ul", { class: "docs" }, minutes.filter(function (d) { return Z.schoolYear(d.date) === y; }).map(docRow)));
    }), "Zatím tu nejsou žádné zápisy.");
  }

  /* ---------- Lidé ---------- */
  function renderPeople(list) {
    list.sort(function (a, b) { return (+a.order || 99) - (+b.order || 99); });
    fill($("people"), list.map(function (p) {
      var photo = Z.safeUrl(p.photo);
      var initials = p.ukazka ? "?" : String(p.name).replace(/^(Mgr|Ing|Bc|PhDr|RNDr)\.\s*/, "").split(/\s+/).map(function (w) { return w.charAt(0); }).slice(0, 2).join("");
      /* Jméno se stane odkazem jen tehdy, je-li u člověka vyplněný profil
         (typicky stránka pedagoga na www.spse.cz). Jinak zůstane obyčejným
         textem, aby karty studentů nevedly nikam. */
      var profil = Z.safeUrl(p.web);
      var jmeno = profil
        ? el("a", {
            href: profil, class: "person-link",
            target: /^https?:/i.test(profil) ? "_blank" : null,
            rel: /^https?:/i.test(profil) ? "noopener noreferrer" : null
          }, p.name, el("span", { class: "sr-only", text: " – profil na webu školy (nová záložka)" }))
        : p.name;
      return el("article", { class: "card person" },
        photo ? el("img", { class: "avatar", src: photo, alt: "Foto: " + p.name, loading: "lazy" })
          : el("div", { class: "avatar", "aria-hidden": "true", text: initials }),
        el("p", { class: "role", text: p.role }),
        el("h3", {}, jmeno, " ", badge(p)),
        el("dl", {},
          el("dt", { text: "Třída" }), el("dd", { text: p.klass || "–" }),
          el("dt", { text: "Obor" }), el("dd", { text: p.field || "–" })),
        p.area ? el("p", { class: "note", text: p.area }) : null,
        p.email ? link("mailto:" + p.email, p.email, "mail") : el("span", { class: "empty", text: "Kontakt doplníme" }));
    }), "Vedení parlamentu doplníme.");
  }

  /* ---------- Formulář podnětů ---------- */
  function initForm() {
    var form = $("idea-form"), status = $("idea-status"), openedAt = Date.now();
    function say(kind, nodes) { status.className = "form-status " + kind; fill(status, nodes); }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var f = form.elements;
      var text = f.text.value.trim(), name = f.jmeno.value.trim(), mail = f.email.value.trim();
      if (f.web.value) return; // past na roboty
      /* aria-invalid: čtečka pak u pole, na které skočí fokus, řekne „neplatné“. */
      f.text.setAttribute("aria-invalid", "false");
      f.email.setAttribute("aria-invalid", "false");
      if (text.length < 10) { say("error", [el("p", { text: "Napiš prosím podnět alespoň na 10 znaků." })]); f.text.setAttribute("aria-invalid", "true"); f.text.focus(); return; }
      if (mail && !f.email.checkValidity()) { say("error", [el("p", { text: "E-mail nevypadá správně. Oprav ho, nebo pole nech prázdné." })]); f.email.setAttribute("aria-invalid", "true"); f.email.focus(); return; }
      if (Date.now() - openedAt < 2000) { say("error", [el("p", { text: "To bylo rychlé. Zkus to za chvilku znovu." })]); return; }

      if (!Z.api.configured) { offline(f.kategorie.value, text, name, mail); return; }
      var button = form.querySelector("button[type=submit]");
      button.disabled = true;
      say("", [el("p", { text: "Odesílám…" })]);
      Z.api.sendIdea({ kategorie: f.kategorie.value, text: text, jmeno: name || null, email: mail || null })
        .then(function () { form.reset(); say("ok", [el("p", { text: "Díky! Podnět jsme přijali a projednáme ho na nejbližším zasedání." })]); })
        .catch(function () { say("error", [el("p", { text: "Odeslání se nepovedlo. Text zůstal ve formuláři – zkus to znovu později, nebo ho řekni zástupci třídy." })]); })
        .finally(function () { button.disabled = false; });
    });

    /* Bez databáze se nic netváří jako odeslané. */
    function offline(kind, text, name, mail) {
      var body = "Kategorie: " + kind + "\n\n" + text + (name ? "\n\nJméno/třída: " + name : "") + (mail ? "\nE-mail: " + mail : "");
      var external = Z.safeUrl(Z.cfg.externiFormularUrl);
      say("error", [
        el("p", {}, el("strong", { text: "Podnět zatím nebyl odeslán. " }), "Online příjem ještě není zapnutý."),
        external ? el("p", {}, link(external, "Pošli ho přes náhradní formulář →")) : null,
        el("p", {}, el("a", { href: "mailto:" + Z.cfg.kontaktPredsedkyne + "?subject=" + encodeURIComponent("Podnět pro ŽP") + "&body=" + encodeURIComponent(body.slice(0, 1500)), text: "Poslat e-mailem předsedkyni →" })),
        el("p", { text: "Pozor: e-mail není anonymní. Anonymně můžeš podnět předat přes zástupce své třídy." })
      ].filter(Boolean));
    }
  }

  function initTrustBox() {
    var u = Z.safeUrl(Z.cfg.schrankaDuveryUrl);
    fill($("trust-box"), [
      el("strong", { text: "Anonymní schránka důvěry (FaceUp / NNTB):" }), el("br"),
      u ? link(u, "Otevřít schránku důvěry →", "btn btn-danger")
        : el("span", { text: "Odkaz doplníme. Mezitím se obrať na školní poradenské pracoviště nebo Linku bezpečí." })
    ]);
  }

  /* ---------- Menu a cookies ---------- */
  function initChrome() {
    var toggle = document.querySelector(".menu-toggle"), menu = $("menu");
    function close() { toggle.setAttribute("aria-expanded", "false"); menu.classList.remove("open"); }
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      menu.classList.toggle("open", open);
    });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("open")) { close(); toggle.focus(); } });
    var seen = false;
    try { seen = localStorage.getItem("zp-cookie") === "1"; } catch (e) {}
    $("cookie-bar").hidden = seen;
    $("cookie-ok").addEventListener("click", function () {
      $("cookie-bar").hidden = true;
      try { localStorage.setItem("zp-cookie", "1"); } catch (e) {}
    });
  }

  initChrome();
  initForm();
  initTrustBox();
  Z.typo(document.body);

  Z.load().then(function (res) {
    var d = res.data;
    if (res.source === "cache" || res.source === "fallback") {
      $("stav-dat").textContent = "Databáze teď neodpovídá, zobrazujeme záložní obsah. Termíny si ověř u zástupce třídy.";
      $("stav-dat").hidden = false;
    }
    initCalendar(d.udalosti);
    renderNext(events);
    renderResults(d.vysledky);
    initNews(d.aktuality);
    renderRegion(d.krajska);
    renderDocs(d.dokumenty);
    renderPeople(d.vedeni);
    /* Obsah se dokreslil – znovu dorovnej kotvu z adresy. */
    var target = location.hash && document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  });
})();
