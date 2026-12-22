/* The interface: a start screen that asks who is studying, then two pages
 * (Must know, Practice) drawn from the fact bank and the practice engine.
 * Progress is kept in this browser's localStorage, one record per name – and,
 * where the page runs inside Claude, with the person's Claude account as
 * well, so that a name has the same progress on every device (js/sync.js). */
(function () {
  "use strict";
  var NJ = window.NJ;
  var E = NJ.engine;
  var M = NJ.merge;
  var Sync = NJ.sync;
  var USERS = "njdt.users"; // the names used in this browser
  var RECORD = "njdt.u."; // + a name's id: that name's progress
  var LEGACY = "njdt.v1"; // where progress was kept before there were names
  var WHO = "njdt.who"; // who is studying in this tab, until the tab is closed
  var rng = Math.random;
  var LETTERS = "ABCD";

  // Two addresses are tied to one language each (…/EN/ and …/CN/). Their
  // <html> says which, where the shared files are, and where the same page in
  // the other language is. Anywhere else these are empty and the language is
  // simply the one last chosen.
  var doc = document.documentElement;
  var FIXED = doc.getAttribute("data-lang");
  var ROOT = doc.getAttribute("data-root") || "";
  var ALT = doc.getAttribute("data-alt");
  var CARRY = "njdt.carry";

  var users = loadUsers();
  var user = null; // who is studying; null while the start screen is showing
  var state = null; // that person's progress
  var meta = null; // which copy saved with the account that progress was last in step with (js/merge.js)
  var shown = false; // the page for whoever is studying has been drawn
  var langPicked = false; // the language was changed on the start screen
  var ui = { tab: "facts", mode: "home", filter: "all", query: "" };

  // Arriving from the same page in the other language: pick up what it handed over.
  var carried = null;
  try {
    carried = JSON.parse(sessionStorage.getItem(CARRY) || "null");
    sessionStorage.removeItem(CARRY);
  } catch (e) {
    carried = null;
  }
  if (carried) {
    if (/^(all|core|weak)$/.test(carried.filter)) ui.filter = carried.filter;
    if (typeof carried.query === "string") ui.query = carried.query.slice(0, 100);
  }
  var main = document.getElementById("main");
  var searchTimer = null;
  var toastTimer = null;
  var flashTimer = null;
  var spyFrame = 0;
  var current; // the topic being read, marked in the topic list and the topic row

  /* ---------- storage ---------- */

  /* The names used in this browser. A name is only a label for a progress
   * record: there is no password. */
  function loadUsers() {
    var u = null;
    try {
      u = JSON.parse(localStorage.getItem(USERS) || "null");
    } catch (e) {
      u = null;
    }
    if (!u || !Array.isArray(u.list)) u = { v: 1, list: [], lang: null };
    u.list = u.list.filter(function (x) {
      return x && /^[a-z0-9]+$/.test(x.id) && typeof x.name === "string" && x.name;
    });
    return u;
  }

  function saveUsers() {
    try {
      localStorage.setItem(USERS, JSON.stringify(users));
    } catch (e) {
      /* private mode or full storage: names last for this visit only */
    }
  }

  /* A typed name, tidied: outer spaces off, inner runs of spaces to one, at
   * most NAME_MAX characters (the box on the start screen stops there too). */
  var NAME_MAX = M.NAME_MAX;
  var cleanName = M.clean;

  /* Two spellings are the same name if they differ only in capitals or in
   * full-width and half-width forms: "Sam", "sam" and "Ｓａｍ" share a record. */
  function sameName(a, b) {
    return M.fold(a) === M.fold(b);
  }

  function findUser(name) {
    return (
      users.list.filter(function (u) {
        return sameName(u.name, name);
      })[0] || null
    );
  }

  function userById(id) {
    return (
      users.list.filter(function (u) {
        return u.id === id;
      })[0] || null
    );
  }

  /* A name's key is the same for every spelling of it, and is where its
   * progress is saved with the account. */
  function userByKey(key) {
    return (
      users.list.filter(function (u) {
        return M.key(u.name) === key;
      })[0] || null
    );
  }

  function removeUser(u) {
    users.list = users.list.filter(function (x) {
      return x.id !== u.id;
    });
    saveUsers();
    try {
      localStorage.removeItem(RECORD + u.id);
    } catch (e) {
      /* nothing was saved */
    }
  }

  function hasLegacy() {
    try {
      return !users.list.length && !!localStorage.getItem(LEGACY);
    } catch (e) {
      return false;
    }
  }

  function addUser(name) {
    var u = { id: "u" + Date.now().toString(36) + Math.floor(Math.random() * 1679616).toString(36), name: name, made: Date.now(), used: 0 };
    // Progress saved before there were names goes to the first name entered.
    if (hasLegacy()) {
      try {
        localStorage.setItem(RECORD + u.id, localStorage.getItem(LEGACY));
        localStorage.removeItem(LEGACY);
      } catch (e) {
        /* it stays where it was */
      }
    }
    users.list.push(u);
    saveUsers();
    return u;
  }

  /* Start studying as this name: load its progress and remember, for this tab,
   * who is here. */
  function enter(u) {
    user = u;
    var stored = loadRecord(RECORD + u.id);
    state = stored ? stored.state : E.newState();
    meta = stored ? stored.meta : null;
    shown = false;
    if (!stored && users.lang) state.lang = users.lang; // a new name starts in the language of the start screen
    if (langPicked) state.lang = users.lang;
    if (FIXED === "en" || FIXED === "zh") state.lang = FIXED;
    langPicked = false;
    u.used = Date.now();
    saveUsers();
    try {
      sessionStorage.setItem(WHO, u.id);
    } catch (e) {
      /* the start screen will simply ask again after a reload */
    }
    // If this name's progress saved with the account is already here, take it
    // up now, before anything is drawn.
    Sync.now();
  }

  /* Back to the start screen. Everything is already saved under the name. */
  function leave() {
    save();
    Sync.now(); // what has not been saved with the account yet goes now
    user = null;
    state = null;
    meta = null;
    shown = false;
    try {
      sessionStorage.removeItem(WHO);
    } catch (e) {
      /* nothing to forget */
    }
    ui.mode = "home";
    ui.filter = "all";
    ui.query = "";
  }

  /* What is stored under a key: { state, meta }, or null if there is nothing.
   * meta belongs to progress that is also saved with an account. It is kept
   * in the same stored record as the progress, so the two cannot come apart. */
  function loadRecord(key) {
    var s = null;
    try {
      s = JSON.parse(localStorage.getItem(key) || "null");
    } catch (e) {
      s = null;
    }
    if (!s || s.v !== 1 || !s.facts || typeof s.facts !== "object" || Array.isArray(s.facts)) return null;
    var m = M.meta(s._sync);
    delete s._sync;
    if (!Array.isArray(s.history)) s.history = [];
    var fresh = E.newState();
    Object.keys(fresh).forEach(function (k) {
      if (s[k] === undefined) s[k] = fresh[k];
    });
    // drop anything that points at facts which no longer exist
    function known(q) {
      return !!NJ.byId[q.fid];
    }
    if (s.current && !(s.current.qs || []).every(known)) s.current = null;
    if (s.review && !(s.review.qs || []).every(known)) s.review = null;
    if (s.plan && !(s.plan.items || []).every(known)) s.plan = null;
    if (s.scope !== "all" && !NJ.topics.some(function (t) { return t.id === s.scope; })) s.scope = "all";
    return { state: s, meta: m };
  }

  /* The progress saved under a key, or null if there is none. */
  function load(key) {
    var r = loadRecord(key);
    return r ? r.state : null;
  }

  function store(id, st, m) {
    try {
      var o = st;
      if (m) {
        o = {};
        Object.keys(st).forEach(function (k) {
          o[k] = st[k];
        });
        o._sync = m;
      }
      localStorage.setItem(RECORD + id, JSON.stringify(o));
    } catch (e) {
      /* private mode or full storage: the app still works for this visit */
    }
  }

  function save() {
    if (!user) return;
    store(user.id, state, meta);
    Sync.poke(); // and, a moment later, with the account
    drawSync();
  }

  /* ---------- text helpers ---------- */

  function lang() {
    var l = FIXED || (state ? state.lang : users.lang);
    return l === "en" ? "en" : "zh";
  }
  function other() {
    return lang() === "zh" ? "en" : "zh";
  }
  function L(o) {
    return o ? o[lang()] : "";
  }
  function t(key, vars) {
    var s = NJ.text[lang()][key];
    if (s == null) s = key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.split("{" + k + "}").join(vars[k]);
      });
    }
    return s;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function htmlLang(l) {
    return l === "zh" ? "zh-Hans" : "en";
  }
  function kbd(k) {
    return "<kbd>" + k + "</kbd>";
  }

  /* A statement's parts as HTML.
   * full  – answers and key values on yellow plates
   * blank – the answer replaced by a gap
   * claim – a filled-in value, marked as the thing being judged */
  function parts(ps, mode) {
    return ps
      .map(function (p) {
        if (p.k === "t") return esc(p.v);
        if (p.k === "v") return '<span class="claim">' + esc(p.v) + "</span>";
        if (mode === "full") return '<mark class="plq' + (isShort(p.v) ? " plq-s" : "") + '">' + esc(p.v) + "</mark>";
        if (p.k === "b") return '<span class="gap" role="img" aria-label="' + (lang() === "zh" ? "空格" : "blank") + '"></span>';
        return esc(p.v);
      })
      .join("");
  }
  /* Short answers stay on one line; long ones may wrap like running text. */
  function isShort(v) {
    return v.length <= (/[\u3400-\u9fff]/.test(v) ? 14 : 26);
  }
  function plain(ps) {
    return ps
      .map(function (p) {
        return p.v;
      })
      .join("");
  }

  /* ---------- Must know ---------- */

  function matches(f) {
    if (ui.filter === "core" && f.w !== 3) return false;
    if (ui.filter === "weak" && E.status(state, f.id) !== "weak") return false;
    var q = ui.query.trim().toLowerCase();
    if (!q) return true;
    return (plain(f.zh) + " " + plain(f.en) + " " + (f.x ? f.x.zh + " " + f.x.en : "")).toLowerCase().indexOf(q) >= 0;
  }

  function statusMark(st) {
    if (st === "weak") return '<span class="fact-st st-weak" role="img" aria-label="' + t("fact.weak") + '">✕</span>';
    if (st === "done") return '<span class="fact-st st-done" role="img" aria-label="' + t("fact.done") + '">✓</span>';
    return "";
  }

  function factRow(f) {
    var st = E.status(state, f.id);
    var r = state.facts[f.id];
    return (
      '<li class="fact st-' + st + '" data-fid="' + f.id + '">' +
      '<button type="button" class="fact-main" data-act="fact" aria-expanded="false">' +
      (f.sign ? '<span class="fact-sign">' + NJ.sign(f.sign) + "</span>" : "") +
      '<span class="fact-text">' +
      (f.w === 3 ? '<span class="star" role="img" aria-label="' + t("fact.core") + '">★</span>' : "") +
      parts(f[lang()], "full") +
      "</span>" +
      statusMark(st) +
      '<span class="fact-caret" aria-hidden="true"></span>' +
      "</button>" +
      '<div class="fact-more" hidden>' +
      '<p class="fact-alt" lang="' + htmlLang(other()) + '">' + parts(f[other()], "full") + "</p>" +
      (f.x ? '<p class="fact-note">' + esc(L(f.x)) + "</p>" : "") +
      '<p class="fact-meta">' + t("fact.page", { p: f.p }) + "</p>" +
      '<p class="fact-meta">' + t("fact." + st) + (r && r.seen ? (lang() === "zh" ? "（" : " (") + t("fact.count", { r: r.right, w: r.wrong }) + (lang() === "zh" ? "）" : ")") : "") + "</p>" +
      "</div></li>"
    );
  }

  function meter(s, cls) {
    var label = [t("p.legend.done", { k: s.done }), t("p.legend.ok", { k: s.ok }), t("p.legend.weak", { k: s.weak }), t("p.legend.new", { k: s.total - s.seen })].join(lang() === "zh" ? "，" : ", ");
    function seg(n, c) {
      return n ? '<i class="' + c + '" style="flex-grow:' + n + '"></i>' : "";
    }
    return '<div class="meter ' + (cls || "") + '" role="img" aria-label="' + esc(label) + '">' + seg(s.done, "m-done") + seg(s.ok, "m-ok") + seg(s.weak, "m-weak") + seg(s.total - s.seen, "m-new") + "</div>";
  }

  function topicSection(tp, idx, facts) {
    var s = E.stats(state, tp.id);
    var html =
      '<section class="topic" id="t-' + tp.id + '" aria-labelledby="h-' + tp.id + '">' +
      '<header class="guide">' +
      '<div class="guide-top"><span class="route" aria-hidden="true">' + (idx + 1) + '</span><h2 id="h-' + tp.id + '" tabindex="-1">' + esc(L(tp)) + "</h2></div>" +
      '<div class="guide-row"><p class="guide-meta">' + t("topic.pages", { p: tp.pages }) + "<br>" + t("topic.progress", { a: s.done, n: s.total }) + "</p>" +
      '<button type="button" class="btn btn-onguide" data-act="practice-topic" data-topic="' + tp.id + '">' + t("topic.practice") + "</button></div>" +
      meter(s, "meter-onguide") +
      "</header>";
    var order = [];
    var by = {};
    facts.forEach(function (f) {
      var g = f.g || "_";
      if (!by[g]) {
        by[g] = [];
        order.push(g);
      }
      by[g].push(f);
    });
    order.forEach(function (g) {
      var def = NJ.groups[g];
      html +=
        '<div class="panel">' +
        (def ? "<h3>" + esc(L(def)) + "</h3>" + (def.note ? '<p class="note">' + esc(L(def.note)) + "</p>" : "") : "") +
        '<ul class="facts">' + by[g].map(factRow).join("") + "</ul></div>";
    });
    return html + "</section>";
  }

  function factList() {
    var out = "";
    NJ.topics.forEach(function (tp, i) {
      var facts = NJ.facts.filter(function (f) {
        return f.t === tp.id && matches(f);
      });
      if (facts.length) out += topicSection(tp, i, facts);
    });
    if (!out) {
      var q = ui.query.trim();
      out =
        '<div class="panel empty"><p>' +
        (q ? t("facts.empty.search", { q: esc(q) }) : t("facts.empty.weak")) +
        '</p><button type="button" class="btn" data-act="clear-filter">' + t("facts.empty.clear") + "</button></div>";
    }
    return out;
  }

  function filterBtn(id) {
    return '<button type="button" class="seg' + (ui.filter === id ? " is-on" : "") + '" data-act="filter" data-f="' + id + '" aria-pressed="' + (ui.filter === id) + '">' + t("filter." + id) + "</button>";
  }

  function viewFacts() {
    var core = NJ.facts.filter(function (f) {
      return f.w === 3;
    }).length;
    return (
      '<section class="intro">' +
      '<div class="reg-sign"><span>' + t("facts.sign1") + "</span><span>" + t("facts.sign2") + "</span></div>" +
      "<p>" + t("facts.intro", { n: NJ.facts.length, c: core }) + "</p>" +
      "</section>" +
      '<div class="tools">' +
      '<div class="search-wrap">' +
      '<input type="search" id="search" class="search" placeholder="' + t("facts.search") + '" aria-label="' + t("facts.search.label") + '" value="' + esc(ui.query) + '" autocomplete="off" enterkeyhint="search">' +
      '<kbd class="search-key" aria-hidden="true">/</kbd></div>' +
      '<div class="tools-row"><div class="segs" role="group" aria-label="' + t("filter.label") + '">' + filterBtn("all") + filterBtn("core") + filterBtn("weak") + "</div>" +
      '<label class="switch"><input type="checkbox" id="mask" data-act="mask"' + (state.mask ? " checked" : "") + "><span>" + t("mask.label") + "</span></label></div>" +
      "</div>" +
      '<p class="mask-hint" id="maskhint"' + (state.mask ? "" : " hidden") + ">" + t("mask.hint") + "</p>" +
      // The topic row. A finger swipes it sideways; a mouse cannot, so with a
      // mouse two arrow buttons move it. Keyboard and screen-reader users
      // reach every topic button directly, so the arrows are left out for them.
      '<div class="chipbar">' +
      '<button type="button" class="chip-nav" id="chips-prev" data-act="chips" data-dir="-1" tabindex="-1" aria-hidden="true" title="' + t("chips.prev") + '" hidden><span>‹</span></button>' +
      '<nav class="chips" id="chips" aria-label="' + t("topics.label") + '">' +
      NJ.topics
        .map(function (tp, i) {
          return '<button type="button" class="chip" data-act="jump" data-topic="' + tp.id + '"><span class="route" aria-hidden="true">' + (i + 1) + "</span>" + esc(L(tp)) + "</button>";
        })
        .join("") +
      "</nav>" +
      '<button type="button" class="chip-nav" id="chips-next" data-act="chips" data-dir="1" tabindex="-1" aria-hidden="true" title="' + t("chips.next") + '" hidden><span>›</span></button>' +
      "</div>" +
      '<div id="factlist" class="' + (state.mask ? "is-masked" : "") + '">' + factList() + "</div>" +
      footer()
    );
  }

  /* ---------- the start screen: who is studying ---------- */

  /* Everyone who can be picked: the names used in this browser and, inside
   * Claude, the names saved with the account (which may never have been used
   * on this device). Most recently used first. */
  function gateRows() {
    var rows = [];
    var have = {};
    users.list.forEach(function (u) {
      var key = M.key(u.name);
      var rec = loadRecord(RECORD + u.id);
      var doc = Sync.doc(key);
      if (doc && doc.gone) doc = null;
      // the saved copy is ahead of this device's: show how far that one has got
      var ahead = doc && doc.sum && (!rec || Sync.decide(key, rec) === "take");
      have[key] = true;
      rows.push({ key: key, name: u.name, used: u.used || 0, sum: ahead ? doc.sum : E.stats(rec ? rec.state : E.newState()) });
    });
    Sync.names().forEach(function (doc) {
      if (!have[doc.key] && doc.sum) rows.push({ key: doc.key, name: doc.name, used: doc.at, sum: doc.sum });
    });
    return rows.sort(function (a, b) {
      return b.used - a.used;
    });
  }

  function gateList(rows) {
    if (!rows.length) return "";
    return (
      '<ul class="who-list">' +
      rows
        .map(function (r) {
          return (
            '<li class="who-row">' +
            '<button type="button" class="who-pick" data-act="who-pick" data-key="' + esc(r.key) + '">' +
            '<span class="who-pick-name">' + esc(r.name) + "</span>" +
            '<span class="who-pick-meta">' + t("topic.progress", { a: r.sum.done, n: r.sum.total }) + "</span></button>" +
            '<button type="button" class="who-del" data-act="who-del" data-key="' + esc(r.key) + '" aria-label="' + esc(t("who.delete.aria", { name: r.name })) + '">' + t("who.delete") + "</button>" +
            "</li>"
          );
        })
        .join("") +
      "</ul>"
    );
  }

  /* Where progress is kept, as the start screen and the About sheet put it. */
  function kept() {
    var m = Sync.mode();
    return m === "on" ? ".sync" : m === "wait" ? ".wait" : "";
  }

  /* One line about the progress saved with the account while it is still on
   * its way (nothing once it is here, or where there is none). */
  function gateStatus() {
    if (arriving) return t("sync.gate.loading");
    var st = Sync.status();
    return st === "wait" ? t("sync.gate.wait") : st === "late" ? t("sync.gate.late") : "";
  }

  var gateHtml = "";
  function viewGate() {
    var rows = gateRows();
    var status = gateStatus();
    gateHtml = gateList(rows);
    return (
      '<section class="gate' + (rows.length ? " has-names" : "") + '" id="gate" aria-labelledby="gate-title">' +
      '<h2 class="gate-title" id="gate-title" tabindex="-1">' + t(rows.length ? "who.title" : "who.first") + "</h2>" +
      '<div id="who-names">' + gateHtml + "</div>" +
      '<p class="gate-sync" id="gate-sync" role="status"' + (status ? "" : " hidden") + ">" + status + "</p>" +
      '<form class="who-form" id="who-form" novalidate>' +
      '<label class="who-label" id="who-label" for="who-input">' + t(rows.length ? "who.new" : "who.name") + "</label>" +
      '<div class="who-line">' +
      '<input type="text" class="who-input" id="who-input" maxlength="' + NAME_MAX + '" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" placeholder="' + t("who.placeholder") + '">' +
      '<button type="submit" class="btn btn-primary" id="who-go">' + t("who.go") + "</button></div>" +
      '<p class="who-error" id="who-error" role="alert" hidden>' + t("who.empty") + "</p>" +
      "</form>" +
      (hasLegacy() ? '<p class="gate-keep">' + t("who.legacy") + "</p>" : "") +
      '<p class="gate-note" id="gate-note">' + t("who.intro" + kept()) + "</p>" +
      "</section>" +
      footer()
    );
  }

  /* The saved names, or the state of saving, changed while the start screen
   * is up: bring its list and notes up to date. The name box is left alone –
   * someone may be typing in it. */
  function drawGate() {
    var box = document.getElementById("who-names");
    if (user || !box) return;
    var rows = gateRows();
    var html = gateList(rows);
    if (html !== gateHtml) {
      var el = document.activeElement;
      var held = el && box.contains(el) ? [el.getAttribute("data-act"), el.getAttribute("data-key")] : null;
      box.innerHTML = html;
      gateHtml = html;
      if (held) {
        var again = null;
        each(box.querySelectorAll("[data-act]"), function (b) {
          if (b.getAttribute("data-act") === held[0] && b.getAttribute("data-key") === held[1]) again = b;
        });
        (again || document.getElementById("gate-title")).focus({ preventScroll: true });
      }
      document.getElementById("gate").classList.toggle("has-names", rows.length > 0);
      setText("gate-title", t(rows.length ? "who.title" : "who.first"));
      setText("who-label", t(rows.length ? "who.new" : "who.name"));
    }
    var status = gateStatus();
    setText("gate-sync", status);
    document.getElementById("gate-sync").hidden = !status;
    setText("gate-note", t("who.intro" + kept()));
  }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el && el.textContent !== text) el.textContent = text;
  }

  /* Begin as whoever `pick` returns. Inside Claude the progress saved with
   * the account may still be on its way; give it a moment, so that a name
   * opens with its saved progress rather than empty. */
  var arriving = false;
  function arrive(pick) {
    if (arriving) return;
    function go() {
      if (user) return;
      var u = pick();
      if (u) begin(u);
    }
    if (Sync.settled()) return go();
    arriving = true;
    drawGate();
    Sync.ready(2500).then(function () {
      arriving = false;
      drawGate();
      go();
    });
  }

  /* The plate under the title sign: who is studying, and a way to change that. */
  function drawWho() {
    var plate = document.getElementById("who");
    if (!plate) return;
    plate.hidden = !user;
    if (!user) return;
    var label = document.getElementById("who-name");
    label.textContent = t("who.now", { name: user.name });
    label.title = label.textContent; // a long name is cut short on the plate
    var sw = document.getElementById("who-switch");
    sw.textContent = t("who.switch");
    sw.setAttribute("aria-label", t("who.switch.aria"));
    drawSync();
  }

  /* Under the name: whether this progress is saved with the account. Shown
   * only inside Claude, where there is an account to save it with. */
  function drawSync() {
    var el = document.getElementById("who-sync");
    if (!el) return;
    var st = user ? Sync.status() : "off";
    el.hidden = st === "off";
    document.getElementById("who").classList.toggle("has-sync", st !== "off");
    if (st === "off") return;
    setText("who-sync", t("sync." + st));
    el.title = t("sync." + st + ".tip");
    el.className = "who-sync is-" + st;
  }

  function drawAbout() {
    document.getElementById("about-body").innerHTML =
      "<p>" + t("about.src") + "</p><p>" + t("about.signs") + "</p><p>" + t("about.law") + "</p><p>" + t("about.store" + kept()) + "</p>";
  }

  /* Begin as this name, on whichever page the address asks for. */
  function begin(u) {
    enter(u);
    route();
    main.focus({ preventScroll: true });
  }

  /* ---------- progress arriving from another device ---------- */

  /* Show progress that changed under the page, without moving the reader or
   * taking a field away from whoever is using it. */
  var stale = false; // the page still shows the progress from before
  function refresh() {
    var el = document.activeElement;
    var inMain = !!el && main.contains(el);
    if (ui.tab === "facts") {
      // the list and the counts change; the search box and the filters stay as they are
      var at = place();
      var row = inMain && el.closest ? el.closest(".fact") : null;
      var fid = row ? row.getAttribute("data-fid") : null;
      drawToc();
      refreshList();
      goToPlace(at);
      if (fid) {
        var back = main.querySelector('.fact[data-fid="' + fid.replace(/[^\w-]/g, "") + '"] .fact-main');
        if (back) back.focus({ preventScroll: true });
      }
      return;
    }
    if (inMain && /^(SELECT|INPUT|TEXTAREA)$/.test(el.tagName)) {
      stale = true; // a chooser is open: wait until it is let go of
      return;
    }
    stale = false;
    render(true);
    if (inMain) (document.getElementById("nextbtn") || document.getElementById("stem") || main).focus({ preventScroll: true });
  }

  var noted = { msg: "", at: 0 };
  /* A passing note – but not the same one over and over while another device
   * is in use. */
  function note(msg) {
    var now = Date.now();
    if (msg === noted.msg && now - noted.at < 30000) return;
    noted = { msg: msg, at: now };
    toast(msg);
  }

  function setId(c) {
    return c ? c.id || "?" : null;
  }

  Sync.start({
    // the name being studied
    local: function () {
      return user ? { key: M.key(user.name), name: user.name, rep: { state: state, meta: meta } } : null;
    },
    // its record is now this one: the saved copy ("take"), or the two brought together ("join")
    replace: function (rep, how) {
      var was = state;
      state = rep.state;
      meta = rep.meta;
      if (FIXED === "en" || FIXED === "zh") state.lang = FIXED;
      store(user.id, state, meta);
      if (!shown) return; // the name has only just been entered: its page is drawn next, from this
      if (M.pack(was) === M.pack(state)) return; // nothing that shows has changed
      // a question on screen belongs to a set; if that set is over or is another one now, leave it
      if (ui.tab === "practice" && ui.mode === "quiz" && (!state.current || setId(state.current) !== setId(was.current))) ui.mode = "home";
      refresh();
      note(t(how === "join" ? "sync.joined" : "sync.taken"));
    },
    // the record for this key has been saved; meta says which saved copy it now matches
    linked: function (key, m) {
      if (user && M.key(user.name) === key) {
        meta = m;
        store(user.id, state, meta);
        return;
      }
      var u = userByKey(key); // saved for a name that has been left since
      var rec = u && loadRecord(RECORD + u.id);
      if (rec) store(u.id, rec.state, m);
    },
    // the name being studied was deleted on another device
    gone: function (key) {
      if (!user || M.key(user.name) !== key) return;
      var name = user.name;
      removeUser(user);
      user = null;
      state = null;
      meta = null;
      shown = false;
      try {
        sessionStorage.removeItem(WHO);
      } catch (e) {
        /* nothing to forget */
      }
      ui.mode = "home";
      ui.filter = "all";
      ui.query = "";
      each(document.querySelectorAll("dialog[open]"), function (d) {
        d.close();
      });
      pending = null;
      render();
      toast(t("sync.gone", { name: name }));
    },
    // the saved names, or the state of saving, changed
    changed: function () {
      sweep();
      if (user) drawSync();
      else drawGate();
      if (kept() !== aboutKept) {
        aboutKept = kept();
        drawAbout();
      }
    }
  });
  var aboutKept = kept();

  /* Names on this device that were deleted on another device go here too.
   * (Only names whose progress was saved with this account: a name that has
   * only ever lived in this browser is never removed from afar.) */
  function sweep() {
    Sync.gone().forEach(function (key) {
      var u = userByKey(key);
      if (!u || (user && u.id === user.id)) return;
      var rec = loadRecord(RECORD + u.id);
      if (rec && Sync.decide(key, rec) === "gone") removeUser(u);
    });
  }

  function footer() {
    return '<footer class="foot"><button type="button" class="linkish" data-act="about">' + t("about.link") + "</button></footer>";
  }

  /* ---------- Practice: home ---------- */

  function mixList(plan) {
    var m = E.mix(plan);
    var html = '<ul class="mix">';
    ["redo", "near", "review", "new", "more"].forEach(function (role) {
      if (m[role]) html += '<li class="mix-' + role + '"><i aria-hidden="true"></i>' + t("p.mix." + role, { k: m[role] }) + "</li>";
    });
    return html + "</ul>";
  }

  function history() {
    var h = state.history.slice(-12);
    if (!h.length) return '<p class="muted">' + t("p.hist.empty") + "</p>";
    return (
      '<div class="bars" role="img" aria-label="' +
      esc(h.map(function (x) { return t("p.hist.bar", { n: x.n, s: x.score, m: x.total }); }).join(lang() === "zh" ? "；" : "; ")) +
      '"><span class="passline" aria-hidden="true"></span>' +
      h
        .map(function (x) {
          var pct = x.total ? Math.round((x.score / x.total) * 100) : 0;
          return (
            '<span class="bar' + (pct >= 80 ? " is-pass" : "") + (x.partial ? " is-partial" : "") + '" aria-hidden="true">' +
            '<span class="bar-val' + (pct >= 25 ? " is-in" : "") + '" style="bottom:' + Math.max(pct, 3) + '%">' + x.score + (x.total !== E.SET_SIZE ? "/" + x.total : "") + "</span>" +
            '<span class="bar-fill" style="height:' + Math.max(pct, 3) + '%"></span><span class="bar-n">' + x.n + "</span></span>"
          );
        })
        .join("") +
      '</div><p class="muted">' + t("p.hist.pass") + "</p>"
    );
  }

  function viewPractice() {
    var st = E.stats(state);
    var html =
      '<div class="pcols"><div class="pcol">' +
      '<section class="panel overall">' +
      '<p class="overall-num"><span class="overall-label">' + t("p.mastered") + '</span><span class="num">' + st.done + '</span><span class="overall-of">' + t("p.of", { n: st.total }) + "</span></p>" +
      meter(st) +
      '<ul class="legend"><li class="l-done">' + t("p.legend.done", { k: st.done }) + '</li><li class="l-ok">' + t("p.legend.ok", { k: st.ok }) + '</li><li class="l-weak">' + t("p.legend.weak", { k: st.weak }) + '</li><li class="l-new">' + t("p.legend.new", { k: st.total - st.seen }) + "</li></ul>" +
      "</section>";

    if (state.current) {
      var c = state.current;
      html +=
        '<section class="panel next">' +
        "<h2>" + t("p.resume", { n: c.n }) + "</h2>" +
        "<p>" + t("p.resume.meta", { k: c.ans.length, m: c.qs.length }) + "</p>" +
        '<button type="button" class="btn btn-primary btn-wide" data-act="resume">' + t("p.resume.go") + "</button>" +
        '<button type="button" class="btn btn-wide" data-act="drop">' + t("p.resume.drop") + "</button>" +
        "</section>";
    } else {
      var plan = E.ensurePlan(state, rng);
      html +=
        '<section class="panel next">' +
        "<h2>" + t("p.next", { n: plan.n }) + "</h2>" +
        (state.done === 0 && state.scope === "all" && E.mix(plan).new === plan.items.length ? "<p>" + t("p.first") + "</p>" : mixList(plan)) +
        '<label class="scope"><span>' + t("p.scope") + '</span><select id="scope" data-act="scope">' +
        '<option value="all"' + (state.scope === "all" ? " selected" : "") + ">" + t("p.scope.all") + "</option>" +
        NJ.topics
          .map(function (tp, i) {
            return '<option value="' + tp.id + '"' + (state.scope === tp.id ? " selected" : "") + ">" + (i + 1) + ". " + esc(L(tp)) + "</option>";
          })
          .join("") +
        "</select></label>" +
        '<button type="button" class="btn btn-primary btn-wide" data-act="start">' + t("p.start", { n: plan.n }) + "</button>" +
        "</section>";
    }

    html += '</div><div class="pcol">';

    var weak = NJ.facts
      .filter(function (f) {
        return E.status(state, f.id) === "weak";
      })
      .sort(function (a, b) {
        var ra = state.facts[a.id];
        var rb = state.facts[b.id];
        return ra.box - rb.box || rb.last - ra.last;
      });
    if (weak.length) {
      html +=
        '<section class="panel">' +
        "<h2>" + t("p.weak", { k: weak.length }) + "</h2>" +
        '<ul class="facts facts-plain">' +
        weak
          .slice(0, 4)
          .map(function (f) {
            return '<li class="fact st-weak"><div class="fact-main">' + (f.sign ? '<span class="fact-sign">' + NJ.sign(f.sign) + "</span>" : "") + '<span class="fact-text">' + parts(f[lang()], "full") + "</span></div></li>";
          })
          .join("") +
        "</ul>" +
        (weak.length > 4 ? '<p class="muted">' + t("p.weak.more", { k: weak.length - 4 }) + "</p>" : "") +
        '<button type="button" class="btn btn-wide" data-act="weak-all">' + t("p.weak.all") + "</button>" +
        "</section>";
    }

    html +=
      '<section class="panel"><h2>' + t("p.hist") + "</h2>" + history() + "</section>" +
      '<section class="panel how"><h2>' + t("p.how") + "</h2><ol><li>" + t("p.how.1") + "</li><li>" + t("p.how.2") + "</li><li>" + t("p.how.3") + "</li></ol></section>" +
      "</div></div>" +
      footer();
    return html;
  }

  /* ---------- Practice: a question ---------- */

  function viewQuiz() {
    var c = state.current;
    var q = c.qs[c.i];
    var f = NJ.byId[q.fid];
    var done = c.ans.length > c.i ? c.ans[c.i] : null;
    var lg = lang();
    var pictures = q.opts.some(function (o) {
      return o.sign;
    });

    var stem;
    if (q.kind === "cloze") stem = parts(q.stmt[lg], "blank");
    else if (q.kind === "tf") stem = parts(q.stmt[lg], "claim");
    else stem = esc(L(q.stem));

    var html =
      '<div class="quiz">' +
      '<div class="quiz-top">' +
      '<button type="button" class="icon-btn" data-act="pause" aria-label="' + t("q.pause") + '" title="' + t("q.pause") + ' (Esc)"><span aria-hidden="true">✕</span></button>' +
      '<span class="quiz-set">' + t("q.set", { n: c.n }) + "</span>" +
      '<span class="quiz-count" aria-hidden="true">' + (c.i + 1) + " / " + c.qs.length + "</span></div>" +
      '<div class="lane" role="img" aria-label="' + t("q.of", { i: c.i + 1, m: c.qs.length }) + '">' +
      c.qs
        .map(function (_, i) {
          return '<i class="' + (i < c.ans.length ? (c.ans[i].ok ? "ok" : "bad") : i === c.i ? "now" : "") + '"></i>';
        })
        .join("") +
      "</div>" +
      '<div class="quiz-cols"><div class="quiz-q">' +
      '<p class="role role-' + q.role + '">' + t("role." + q.role) + "</p>" +
      '<div class="qcard' + (q.sign ? " has-sign" : "") + '">' +
      (q.kind === "cloze" || q.kind === "tf" ? '<p class="kind">' + t("kind." + q.kind) + "</p>" : "") +
      (q.sign ? '<div class="qsign" role="img" aria-label="' + t("q.sign") + '">' + NJ.sign(q.sign) + "</div>" : "") +
      '<h2 class="stem" id="stem" tabindex="-1">' + stem + "</h2>" +
      "</div>" +
      '<div class="opts' + (pictures ? " opts-pics" : "") + (q.kind === "tf" ? " opts-tf" : "") + '">' +
      q.opts
        .map(function (o, i) {
          var cls = "opt";
          var mark = "";
          if (done) {
            if (o.ok) {
              cls += " is-right";
              mark = '<span class="opt-mark" aria-hidden="true">✓</span>';
            } else if (i === done.pick) {
              cls += " is-wrong";
              mark = '<span class="opt-mark" aria-hidden="true">✕</span>';
            }
          }
          return (
            '<button type="button" class="' + cls + '" data-act="answer" data-i="' + i + '"' + (done ? " disabled" : "") +
            (o.sign ? ' aria-label="' + t("q.choice", { l: LETTERS[i] }) + '"' : "") + ">" +
            '<span class="opt-key" aria-hidden="true">' + LETTERS[i] + "</span>" +
            (o.sign ? NJ.sign(o.sign) : '<span class="opt-text">' + esc(o[lg]) + "</span>") +
            mark +
            "</button>"
          );
        })
        .join("") +
      '</div></div><div class="quiz-side">';

    if (!done) {
      // Until there is an answer: where the explanation will be, and the keys.
      var n = q.opts.length;
      html +=
        '<div class="keys"><p class="keys-wait">' + t("keys.wait") + "</p>" +
        '<p class="keys-kbd">' +
        t("keys.quiz", {
          pick: kbd("1") + "–" + kbd(String(n)) + " " + t("keys.or") + " " + kbd("A") + "–" + kbd(LETTERS[n - 1]),
          next: kbd("Enter"),
          esc: kbd("Esc")
        }) +
        "</p></div>";
    } else {
      html +=
        '<div class="fb ' + (done.ok ? "fb-ok" : "fb-bad") + '" id="fb">' +
        '<p class="fb-head" role="status">' + (done.ok ? t("q.right") : t("q.wrong")) + "</p>" +
        '<div class="fb-body">' +
        '<div class="fb-fact">' + (f.sign ? '<span class="fact-sign">' + NJ.sign(f.sign) + "</span>" : "") + "<p>" + parts(f[lg], "full") + "</p></div>" +
        (f.x ? '<p class="fb-note">' + esc(L(f.x)) + "</p>" : "") +
        '<p class="fb-alt" lang="' + htmlLang(other()) + '">' + parts(f[other()], "full") + "</p>" +
        '<p class="fb-meta">' + t("fact.page", { p: f.p }) + "</p>" +
        "</div></div>" +
        '<div class="quiz-foot"><button type="button" class="btn btn-primary btn-wide" id="nextbtn" data-act="next">' +
        (c.i + 1 < c.qs.length ? t("q.next") : t("q.finish")) +
        '<kbd aria-hidden="true">Enter</kbd>' +
        "</button></div>";
    }
    return html + "</div></div></div>";
  }

  /* ---------- Practice: results ---------- */

  function viewResult() {
    var c = state.review;
    var lg = lang();
    var m = c.ans.length;
    var score = c.ans.filter(function (a) {
      return a.ok;
    }).length;
    var missed = c.ans.filter(function (a) {
      return !a.ok;
    });
    var plan = E.ensurePlan(state, rng);
    var need = Math.ceil(m * 0.8);

    function row(a) {
      var f = NJ.byId[a.fid];
      return (
        '<li class="fact ' + (a.ok ? "st-right" : "st-weak") + '"><div class="fact-main">' +
        (f.sign ? '<span class="fact-sign">' + NJ.sign(f.sign) + "</span>" : "") +
        '<span class="fact-text">' + parts(f[lg], "full") + "</span>" +
        '<span class="fact-st ' + (a.ok ? "st-done" : "st-weak") + '" aria-hidden="true">' + (a.ok ? "✓" : "✕") + "</span>" +
        "</div></li>"
      );
    }

    return (
      '<div class="result">' +
      '<h2 class="page-title" id="stem" tabindex="-1">' + t("r.title", { n: c.n }) + "</h2>" +
      '<div class="result-score">' +
      '<div class="score-sign" role="img" aria-label="' + score + " / " + m + '"><span class="ss-top">' + t("r.sign.top") + '</span><span class="ss-num">' + score + '</span><span class="ss-bot">' + t("r.sign.bottom", { m: m }) + "</span></div>" +
      '<p class="verdict">' + (score === m ? t("r.allright") + " " : "") + (score >= need ? t("r.pass") : t("r.fail", { k: need - score })) + "</p>" +
      "</div>" +
      (missed.length
        ? '<section class="panel result-missed"><h2>' + t("r.missed", { k: missed.length }) + '</h2><p class="muted">' + t("r.missed.note") + '</p><ul class="facts facts-plain">' + missed.map(row).join("") + "</ul></section>"
        : "") +
      '<section class="panel next result-next"><h2>' + t("r.next.title", { n: plan.n }) + "</h2>" + mixList(plan) +
      '<button type="button" class="btn btn-primary btn-wide" data-act="start">' + t("r.next", { n: plan.n }) + "</button>" +
      '<button type="button" class="btn btn-wide" data-act="to-facts">' + t("r.back") + "</button></section>" +
      '<section class="panel result-list"><h2>' + t("r.list") + '</h2><ul class="facts facts-plain">' + c.ans.map(row).join("") + "</ul></section>" +
      "</div>"
    );
  }

  /* ---------- drawing the page ---------- */

  function render(keepScroll) {
    var lg = lang();
    document.documentElement.lang = htmlLang(lg);
    document.title = t("app.title");
    document.getElementById("apptitle").textContent = t("app.title");
    document.getElementById("appsub").textContent = t("app.sub");
    var lb = document.getElementById("langbtn");
    lb.textContent = t("lang.to");
    lb.setAttribute("aria-label", t("lang.aria"));
    lb.setAttribute("lang", htmlLang(other()));
    document.getElementById("tabbar").setAttribute("aria-label", t("nav.label"));
    ["facts", "practice"].forEach(function (id) {
      var a = document.getElementById("tab-" + id);
      a.textContent = t("tab." + id);
      if (ui.tab === id) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });

    drawToc();
    drawWho();
    document.body.classList.toggle("is-gate", !user);

    var view;
    if (!user) view = viewGate();
    else if (ui.tab === "facts") view = viewFacts();
    else if (ui.mode === "quiz" && state.current) view = viewQuiz();
    else if (ui.mode === "result" && state.review) view = viewResult();
    else {
      ui.mode = "home";
      view = viewPractice();
    }
    document.body.classList.toggle("is-quiz", !!user && ui.tab === "practice" && ui.mode === "quiz");
    main.innerHTML = view;
    shown = !!user;
    stale = false;

    document.getElementById("about-title").textContent = t("about.title");
    drawAbout();
    document.getElementById("about-reset").textContent = t("about.reset");
    document.getElementById("about-reset").hidden = !user;
    document.getElementById("about-close").textContent = t("about.close");

    save();
    if (!keepScroll) window.scrollTo(0, 0);

    var row = document.getElementById("chips");
    if (row) row.addEventListener("scroll", syncArrows, { passive: true });
    syncArrows();
    current = undefined;
    spy();

    if (ui.jumpTo) {
      var id = ui.jumpTo;
      ui.jumpTo = null;
      if (ui.tab === "facts") jumpTo(id);
    }
    keepForReload();
  }

  /* ---------- a new version of the page arriving while it is open ---------- */

  /* Inside Claude, publishing a new version of the page reloads it for
   * whoever has it open. Progress and who is studying are saved anyway; what
   * would be lost is the place on the page and anything typed but not yet
   * used. The page hands those over to itself across the reload. */
  var hot = window.claude && window.claude.hot;
  var touched = false; // the reader has done something since the page opened

  function handOver() {
    var box = document.getElementById("who-input");
    return { tab: ui.tab, mode: ui.mode, filter: ui.filter, query: ui.query, at: user ? place() : null, name: !user && box ? String(box.value).slice(0, 80) : "" };
  }

  function keepForReload() {
    try {
      if (hot && typeof hot.snapshot === "function") hot.snapshot(handOver);
    } catch (e) {
      /* the page then simply opens at its start after such a reload */
    }
  }

  function takeOver(d) {
    if (!d || typeof d !== "object" || touched) return;
    try {
      if (!user) {
        var box = document.getElementById("who-input");
        if (box && !box.value && typeof d.name === "string" && d.name) box.value = Array.from(d.name).slice(0, NAME_MAX).join("");
        return;
      }
      var again = false;
      if (/^(all|core|weak)$/.test(d.filter) && d.filter !== ui.filter) {
        ui.filter = d.filter;
        again = true;
      }
      if (typeof d.query === "string" && d.query.slice(0, 100) !== ui.query) {
        ui.query = d.query.slice(0, 100);
        again = true;
      }
      if (ui.tab === "practice" && ui.mode === "home") {
        if (d.mode === "quiz" && state.current) ui.mode = "quiz";
        else if (d.mode === "result" && state.review) ui.mode = "result";
        if (ui.mode !== "home") again = true;
      }
      if (again) render();
      var at = d.at;
      if (ui.tab === "facts" && at && typeof at === "object" && typeof at.fid === "string") holdPlace({ fid: at.fid, y: Number(at.y) || 0 });
    } catch (e) {
      /* nothing handed over, then */
    }
  }

  function refreshList() {
    var list = document.getElementById("factlist");
    if (list) list.innerHTML = factList();
    each(document.querySelectorAll(".seg"), function (b) {
      var on = b.getAttribute("data-f") === ui.filter;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on);
    });
    current = undefined;
    spy();
  }

  function each(list, fn) {
    Array.prototype.forEach.call(list, fn);
  }

  /* ---------- finding your way around the topics ---------- */

  /* The topic list in the side column of a wide screen: every topic, with how
   * many of its points are mastered. */
  function drawToc() {
    var toc = document.getElementById("toc");
    if (!toc) return;
    toc.setAttribute("aria-label", t("toc.title"));
    if (!state) {
      toc.innerHTML = "";
      return;
    }
    toc.innerHTML =
      '<h2 class="toc-title">' + t("toc.title") + '</h2><ol class="toc-list">' +
      NJ.topics
        .map(function (tp, i) {
          var s = E.stats(state, tp.id);
          return (
            '<li><button type="button" class="toc-item" data-act="jump" data-topic="' + tp.id + '" aria-label="' + esc(t("toc.item", { name: L(tp), a: s.done, n: s.total })) + '" title="' + esc(t("topic.progress", { a: s.done, n: s.total })) + '">' +
            '<span class="route" aria-hidden="true">' + (i + 1) + '</span><span class="toc-name">' + esc(L(tp)) + "</span>" +
            '<span class="toc-num" aria-hidden="true">' + s.done + "/" + s.total + "</span></button></li>"
          );
        })
        .join("") +
      "</ol>";
  }

  /* The height of whatever stays at the top of the content while it scrolls
   * (the topic row on a narrow window, the search bar on a wide one) plus a
   * small gap. The stylesheet keeps it in --stick. */
  function stick() {
    return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--stick")) || 0;
  }

  /* The arrows at the ends of the topic row: each shows only while there is
   * more of the row in its direction. */
  function syncArrows() {
    var row = document.getElementById("chips");
    if (!row) return;
    var max = row.scrollWidth - row.clientWidth;
    document.getElementById("chips-prev").hidden = row.scrollLeft < 2;
    document.getElementById("chips-next").hidden = row.scrollLeft > max - 2;
  }

  /* Which topic is being read: the last one whose header has reached the top
   * of the reading area. It is marked in the topic list and the topic row,
   * and the row moves along so the marked button stays in sight. */
  function spy() {
    spyFrame = 0;
    var id = null;
    if (ui.tab === "facts") {
      var line = stick() + 28;
      var secs = main.querySelectorAll(".topic");
      for (var i = 0; i < secs.length; i++) {
        if (secs[i].getBoundingClientRect().top > line) break;
        id = secs[i].id.slice(2);
      }
      // at the top of the page no header has got that far yet: the first topic is the one in view
      if (!id && secs.length && secs[0].getBoundingClientRect().top < window.innerHeight * 0.7) id = secs[0].id.slice(2);
    }
    if (id === current) return;
    current = id;
    each(document.querySelectorAll(".toc-item, .chip"), function (b) {
      if (b.getAttribute("data-topic") === id) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
    if (!id) return;
    var row = document.getElementById("chips");
    var chip = row && row.querySelector('[data-topic="' + id + '"]');
    if (chip && row.scrollWidth > row.clientWidth) {
      row.scrollLeft = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2;
    }
    var side = document.getElementById("side");
    var item = side && side.querySelector('.toc-item[data-topic="' + id + '"]');
    if (item && side.scrollHeight > side.clientHeight + 1) {
      var a = item.getBoundingClientRect();
      var b = side.getBoundingClientRect();
      if (a.top < b.top + 8) side.scrollTop -= b.top + 8 - a.top;
      else if (a.bottom > b.bottom - 8) side.scrollTop += a.bottom - (b.bottom - 8);
    }
  }

  function spySoon() {
    if (!spyFrame) spyFrame = requestAnimationFrame(spy);
  }

  /* Your place on Must know: the row at the top of the reading area and how
   * far down the screen it sits. Sentences differ in length between the two
   * languages, so after a change of language the same row is put back at the
   * same height rather than the page at the same scroll distance. */
  function place() {
    if (ui.tab !== "facts" || window.scrollY < 40) return null;
    var line = stick();
    var rows = main.querySelectorAll("#factlist .fact");
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i].getBoundingClientRect();
      if (r.bottom > line) return { fid: rows[i].getAttribute("data-fid"), y: Math.round(r.top) };
    }
    return null;
  }

  function goToPlace(at) {
    if (!at || ui.tab !== "facts") return;
    var row = main.querySelector('#factlist .fact[data-fid="' + String(at.fid).replace(/[^\w-]/g, "") + '"]');
    if (!row) return;
    window.scrollBy(0, row.getBoundingClientRect().top - (Number(at.y) || 0));
    spy();
  }

  /* Put a place back now, and once more when the page has finished arriving:
   * the typeface loads a moment after the text and changes where lines break.
   * Not if the reader has already started moving, though. */
  function holdPlace(at) {
    if (!at) return;
    goToPlace(at);
    var moved = false;
    ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (name) {
      window.addEventListener(name, function () { moved = true; }, { once: true, passive: true, capture: true });
    });
    function again() {
      if (!moved) goToPlace(at);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
    if (document.readyState !== "complete") window.addEventListener("load", again, { once: true });
  }

  /* Go to a topic on Must know. Straight there, no gliding: the page is long.
   * The topic's sign is ringed for a moment so the eye finds where it landed. */
  function jumpTo(id) {
    var sec = document.getElementById("t-" + id);
    if (!sec) {
      // the topic is filtered out: show everything, then go there
      actions["clear-filter"]();
      sec = document.getElementById("t-" + id);
    }
    if (!sec) return;
    sec.scrollIntoView({ block: "start" });
    each(main.querySelectorAll(".is-target"), function (el) {
      el.classList.remove("is-target");
    });
    var sign = sec.querySelector(".guide");
    void sign.offsetWidth; // so choosing the same topic twice rings it again
    sign.classList.add("is-target");
    clearTimeout(flashTimer);
    flashTimer = setTimeout(function () {
      sign.classList.remove("is-target");
    }, 1500);
    var h = sec.querySelector("h2");
    if (h) h.focus({ preventScroll: true });
    spy();
  }

  function toast(msg) {
    var el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("is-on");
    }, 2400);
  }

  /* A yes/no question asked in the page itself (browser confirm boxes are
   * blocked in some embedded views). */
  var pending = null;
  function ask(message, yesLabel, fn) {
    var d = document.getElementById("confirm");
    if (!d.showModal) {
      if (window.confirm(message)) fn();
      return;
    }
    document.getElementById("confirm-text").textContent = message;
    document.getElementById("confirm-yes").textContent = yesLabel;
    document.getElementById("confirm-no").textContent = t("confirm.cancel");
    pending = fn;
    d.showModal();
  }

  function calm() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* ---------- actions ---------- */

  function go(tab) {
    if (location.hash !== "#" + tab) location.hash = "#" + tab;
    else route();
  }

  function route() {
    var tab = location.hash === "#practice" ? "practice" : "facts";
    if (tab !== ui.tab || ui.mode !== "home") {
      ui.tab = tab;
      ui.mode = "home";
    }
    render();
  }

  function startSet() {
    E.start(state, rng);
    ui.tab = "practice";
    ui.mode = "quiz";
    render();
    focusStem();
  }

  function focusStem() {
    var el = document.getElementById("stem");
    if (el) el.focus({ preventScroll: true });
  }

  function answer(i) {
    var c = state.current;
    if (!c || c.ans.length > c.i) return;
    E.answer(state, i);
    render(true);
    var fb = document.getElementById("fb");
    if (fb) fb.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" });
    var nb = document.getElementById("nextbtn");
    if (nb) nb.focus({ preventScroll: true });
  }

  function next() {
    var c = state.current;
    if (!c || c.ans.length <= c.i) return;
    if (E.next(state)) {
      render();
    } else {
      E.finish(state, rng);
      ui.mode = "result";
      render();
    }
    focusStem();
  }

  var actions = {
    lang: function () {
      var at = place();
      if (ALT) {
        // This address is tied to its language; the other language has its own
        // address. Go there, handing over where we are.
        try {
          sessionStorage.setItem(CARRY, JSON.stringify({ mode: ui.mode, filter: ui.filter, query: ui.query, at: at }));
        } catch (e) {
          /* the other page then simply opens at its top */
        }
        location.href = ALT + location.hash;
        return;
      }
      var to = other();
      users.lang = to;
      saveUsers();
      if (state) state.lang = to;
      else langPicked = true;
      render(true);
      holdPlace(at);
    },
    "who-pick": function (el) {
      var key = el.getAttribute("data-key");
      arrive(function () {
        var u = userByKey(key);
        if (u) return u;
        // a name saved with the account that has not been used on this device yet
        var doc = Sync.doc(key);
        return doc && !doc.gone ? addUser(doc.name) : null;
      });
    },
    "who-del": function (el) {
      var key = el.getAttribute("data-key");
      var u = userByKey(key);
      var doc = Sync.doc(key);
      var name = u ? u.name : doc ? doc.name : "";
      if (!name) return;
      ask(t("who.delete.confirm" + (Sync.mode() === "on" ? ".sync" : ""), { name: name }), t("who.delete"), function () {
        // first the copy saved with the account (so that it goes from every device), then this one
        Sync.remove(key, name, u ? loadRecord(RECORD + u.id) : null).then(
          function () {
            var here = userByKey(key);
            if (here) removeUser(here);
            if (!user) render();
            toast(t("who.deleted", { name: name }));
          },
          function () {
            toast(t("sync.delete.failed"));
          }
        );
      });
    },
    switch: function () {
      leave();
      render();
      var title = document.getElementById("gate-title");
      if (title) title.focus({ preventScroll: true });
    },
    fact: function (el) {
      var li = el.closest(".fact");
      var more = li.querySelector(".fact-more");
      var open = more.hidden;
      more.hidden = !open;
      li.classList.toggle("is-open", open);
      el.setAttribute("aria-expanded", open);
    },
    filter: function (el) {
      ui.filter = el.getAttribute("data-f");
      refreshList();
    },
    "clear-filter": function () {
      ui.filter = "all";
      ui.query = "";
      var s = document.getElementById("search");
      if (s) s.value = "";
      refreshList();
    },
    jump: function (el) {
      var id = el.getAttribute("data-topic");
      if (ui.tab !== "facts") {
        // chosen from the topic list while on Practice: open Must know there
        ui.jumpTo = id;
        go("facts");
        return;
      }
      jumpTo(id);
    },
    chips: function (el) {
      var row = document.getElementById("chips");
      var step = Math.max(160, row.clientWidth - 150);
      row.scrollBy({ left: Number(el.getAttribute("data-dir")) * step, behavior: calm() ? "auto" : "smooth" });
    },
    "practice-topic": function (el) {
      state.scope = el.getAttribute("data-topic");
      state.plan = null;
      state.at = Date.now();
      save();
      go("practice");
    },
    about: function () {
      var d = document.getElementById("about");
      if (d.showModal) d.showModal();
      else d.setAttribute("open", "");
    },
    "about-close": function () {
      var d = document.getElementById("about");
      if (d.close) d.close();
      else d.removeAttribute("open");
    },
    reset: function () {
      ask(t("about.reset.confirm" + (Sync.mode() === "on" ? ".sync" : ""), { name: user.name }), t("about.reset"), function () {
        if (!user) return;
        var keep = state.lang;
        var was = { state: state, meta: meta };
        state = E.newState();
        state.lang = keep;
        // inside Claude: the cleared record replaces the saved one, on every device
        meta = Sync.cleared(M.key(user.name), was);
        ui.mode = "home";
        ui.filter = "all";
        actions["about-close"]();
        render();
        Sync.now();
        toast(t("about.reset.done"));
      });
    },
    "confirm-yes": function () {
      var fn = pending;
      pending = null;
      document.getElementById("confirm").close();
      if (fn) fn();
    },
    "confirm-no": function () {
      pending = null;
      document.getElementById("confirm").close();
    },
    start: startSet,
    resume: function () {
      ui.mode = "quiz";
      render();
      focusStem();
    },
    drop: function () {
      function end() {
        E.abandon(state, rng);
        ui.mode = "home";
        render();
      }
      if (state.current.ans.length) ask(t("q.close.confirm"), t("p.resume.drop"), end);
      else end();
    },
    pause: function () {
      ui.mode = "home";
      render();
    },
    answer: function (el) {
      answer(Number(el.getAttribute("data-i")));
    },
    next: next,
    "weak-all": function () {
      ui.filter = "weak";
      ui.query = "";
      go("facts");
    },
    "to-facts": function () {
      go("facts");
    }
  };

  document.addEventListener("click", function (ev) {
    // The two page links. A link to the page you are already on changes nothing
    // by itself, so it is handled here: it takes you back to that page's start
    // (from a set's results to the Practice page, say).
    var tab = ev.target.closest(".tab");
    if (tab && ev.button === 0 && !ev.metaKey && !ev.ctrlKey && !ev.shiftKey && !ev.altKey) {
      ev.preventDefault();
      go(tab.id === "tab-practice" ? "practice" : "facts");
      return;
    }
    var el = ev.target.closest("[data-act]");
    if (!el || el.tagName === "SELECT" || el.tagName === "INPUT") return;
    var fn = actions[el.getAttribute("data-act")];
    if (fn) fn(el, ev);
  });

  document.addEventListener("change", function (ev) {
    var el = ev.target;
    if (el.id === "scope") {
      state.scope = el.value;
      state.plan = null;
      state.at = Date.now();
      render(true);
    } else if (el.id === "mask") {
      state.mask = el.checked;
      save();
      document.getElementById("factlist").classList.toggle("is-masked", state.mask);
      document.getElementById("maskhint").hidden = !state.mask;
    }
  });

  // The start screen's form: a name that is already here continues its record,
  // any other name starts a new one.
  document.addEventListener("submit", function (ev) {
    if (ev.target.id !== "who-form") return;
    ev.preventDefault();
    var box = document.getElementById("who-input");
    var name = cleanName(box.value);
    if (!name) {
      document.getElementById("who-error").hidden = false;
      box.setAttribute("aria-invalid", "true");
      box.focus();
      return;
    }
    arrive(function () {
      var u = findUser(name);
      if (u) return u;
      // a name saved with the account keeps the spelling it was saved under
      var doc = Sync.doc(M.key(name));
      return addUser(doc && !doc.gone ? doc.name : name);
    });
  });

  // Progress that arrived while a chooser was open is shown once it is let go of.
  document.addEventListener("focusout", function (ev) {
    if (!stale || !user || !main.contains(ev.target)) return;
    setTimeout(function () {
      if (stale && user && !(document.activeElement && /^(SELECT|INPUT|TEXTAREA)$/.test(document.activeElement.tagName) && main.contains(document.activeElement))) refresh();
    }, 0);
  });

  document.addEventListener("input", function (ev) {
    if (ev.target.id === "who-input") {
      document.getElementById("who-error").hidden = true;
      ev.target.removeAttribute("aria-invalid");
      keepForReload();
      return;
    }
    if (ev.target.id !== "search") return;
    ui.query = ev.target.value;
    keepForReload();
    clearTimeout(searchTimer);
    searchTimer = setTimeout(refreshList, 120);
  });

  /* Keyboard.
   * Must know:   /  goes to the search box.
   * A question:  1-4 or A-D picks an answer; once answered, Enter or the
   *              right arrow goes on; Esc leaves the set for later. */
  document.addEventListener("keydown", function (ev) {
    if (ev.metaKey || ev.ctrlKey || ev.altKey || ev.isComposing) return;
    if (document.querySelector("dialog[open]")) return;
    if (!user) return;
    var el = ev.target;
    var tag = el && el.tagName;
    var typing = tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA";
    var k = ev.key || "";

    if (ui.tab === "facts") {
      var box = document.getElementById("search");
      if (k === "/" && !typing && box) {
        ev.preventDefault();
        box.focus();
        box.select();
      }
      return;
    }

    if (ui.mode !== "quiz" || !state.current || typing) return;
    var c = state.current;
    if (k === "Escape") {
      ev.preventDefault();
      actions.pause();
      return;
    }
    if (c.ans.length > c.i) {
      // Enter on a focused button already presses that button
      var onControl = tag === "BUTTON" || tag === "A";
      if (k === "ArrowRight" || (k === "Enter" && !onControl)) {
        ev.preventDefault();
        next();
      }
      return;
    }
    var lk = k.toLowerCase();
    var i = "1234".indexOf(lk);
    if (i < 0) i = "abcd".indexOf(lk);
    if (lk.length === 1 && i >= 0 && i < c.qs[c.i].opts.length) {
      ev.preventDefault();
      answer(i);
    }
  });

  window.addEventListener("hashchange", route);
  window.addEventListener("scroll", spySoon, { passive: true });
  window.addEventListener("resize", function () {
    syncArrows();
    spySoon();
  });

  // Whoever was studying in this tab carries on (a reload, or the other
  // language's address). A new tab or a new visit asks again, so that someone
  // else on the same device does not continue under the wrong name.
  var here = null;
  try {
    here = userById(sessionStorage.getItem(WHO));
  } catch (e) {
    here = null;
  }
  if (here) enter(here);

  if (state && state.current && location.hash === "#practice") ui.tab = "practice";
  route();
  if (!user && !users.list.length && window.matchMedia && window.matchMedia("(any-pointer: fine)").matches) {
    var first = document.getElementById("who-input");
    if (first) first.focus({ preventScroll: true });
  }

  if (carried && user) {
    if (ui.tab === "practice" && carried.mode === "quiz" && state.current) {
      ui.mode = "quiz";
      render();
    } else if (ui.tab === "practice" && carried.mode === "result" && state.review) {
      ui.mode = "result";
      render();
    } else {
      holdPlace(carried.at);
    }
  }

  // What the page handed over to itself before a new version reloaded it.
  ["keydown", "pointerdown"].forEach(function (name) {
    window.addEventListener(
      name,
      function (ev) {
        if (ev.isTrusted) touched = true;
      },
      true
    );
  });
  try {
    if (hot && typeof hot.ready === "function") hot.ready(takeOver);
    else if (hot && hot.data) takeOver(hot.data);
  } catch (e) {
    /* the page opens at its start */
  }

  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", function () {
      try {
        navigator.serviceWorker.register(ROOT + "sw.js").catch(function () {});
      } catch (e) {
        /* embedded views may not allow service workers; the app works without one */
      }
    });
  }
})();
