/* The practice engine: turns facts into questions, grades answers, and plans
 * each next set of ten from what was answered wrong.
 *
 * No DOM in here – it runs the same in the browser and in Node (see tests/).
 *
 * Scheduling is a small Leitner system counted in sets, not days:
 *   wrong answer            -> box 0, asked again in the next set
 *   right after a miss      -> box 1, again 2 sets later
 *   right again             -> box 2, again 4 sets later
 *   right again             -> box 3 (mastered), light review 8 sets later
 *   right on first sight    -> straight to box 2
 */
(function (root) {
  "use strict";
  var NJ = root.NJ;
  var E = (NJ.engine = {});

  var SET_SIZE = 10;
  var GAP = [1, 2, 4, 8];
  E.SET_SIZE = SET_SIZE;
  E.GAP = GAP;

  /* ---------- small helpers ---------- */

  function shuffle(arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function weighted(items, weights, rng) {
    var total = 0;
    var i;
    for (i = 0; i < items.length; i++) total += weights[i];
    var x = rng() * total;
    for (i = 0; i < items.length; i++) {
      x -= weights[i];
      if (x <= 0) return items[i];
    }
    return items[items.length - 1];
  }

  function group(fact) {
    return fact.g ? NJ.groups[fact.g] : null;
  }

  function siblings(fact) {
    if (!fact.g) return [];
    return NJ.facts.filter(function (o) {
      return o.g === fact.g && o.id !== fact.id;
    });
  }

  /* ---------- state ---------- */

  E.newState = function () {
    return {
      v: 1,
      lang: "zh",
      scope: "all", // "all" or a topic id
      mask: false, // hide answers on the Must-know page
      done: 0, // number of the last finished set
      at: 0, // when study under this name last changed anything (ms)
      facts: {}, // fid -> record
      history: [], // finished sets
      current: null, // the set in progress
      review: null, // the last finished set, for the results page
      plan: null // the next set, already chosen
    };
  };

  function rec(state, fid) {
    var r = state.facts[fid];
    if (!r) {
      r = state.facts[fid] = { seen: 0, right: 0, wrong: 0, box: -1, due: 0, last: 0, kinds: [], lw: null, cw: null };
    }
    return r;
  }
  E.rec = rec;

  /* new | weak (missed, being re-tested) | ok (right so far) | done (mastered) */
  E.status = function (state, fid) {
    var r = state.facts[fid];
    if (!r || !r.seen) return "new";
    if (r.box <= 1) return "weak";
    if (r.box === 2) return "ok";
    return "done";
  };

  E.stats = function (state, topic) {
    var s = { total: 0, seen: 0, weak: 0, ok: 0, done: 0 };
    NJ.facts.forEach(function (f) {
      if (topic && f.t !== topic) return;
      s.total++;
      var st = E.status(state, f.id);
      if (st !== "new") s.seen++;
      if (st === "weak") s.weak++;
      if (st === "ok") s.ok++;
      if (st === "done") s.done++;
    });
    return s;
  };

  /* ---------- turning a fact into questions ---------- */

  /* Wrong values that fit this fact's blank: its own, then (for groups whose
   * members share one kind of answer) the other members' answers and extras. */
  E.pool = function (fact) {
    var out = [];
    var seen = {};
    function add(v, own) {
      if (v.zh === fact.a.zh || v.en === fact.a.en || seen[v.zh]) return;
      seen[v.zh] = true;
      out.push({ zh: v.zh, en: v.en, own: own });
    }
    fact.d.forEach(function (v) {
      add(v, true);
    });
    var g = group(fact);
    if (g && (g.rev || g.mix)) {
      siblings(fact).forEach(function (o) {
        add(o.a, false);
      });
      g.extra.forEach(function (v) {
        add(v, false);
      });
    }
    return out;
  };

  /* Other members of the group that could be confused with this one in a
   * "which one has this value?" question. */
  function rivals(fact) {
    return siblings(fact).filter(function (o) {
      return o.s && o.a.zh !== fact.a.zh && o.s.zh !== fact.s.zh;
    });
  }

  /* The question forms a fact can take:
   *   ask   – a direct question
   *   cloze – the statement with its key value blanked out
   *   tf    – the statement with a value filled in: is this what the manual says?
   *   rev   – given the value, pick which item it belongs to */
  E.kinds = function (fact) {
    var g = group(fact);
    var k = [];
    if (fact.q || (g && g.ask)) k.push("ask");
    if (!(g && g.nocloze)) k.push("cloze");
    if (fact.tf && E.pool(fact).length) k.push("tf");
    if (g && g.rev && fact.s && rivals(fact).length >= 2) k.push("rev");
    return k;
  };

  function wrongChoices(fact, count, rng, prefer) {
    var pool = E.pool(fact);
    var first = [];
    var own = [];
    var rest = [];
    pool.forEach(function (v) {
      if (prefer && v.zh === prefer) first.push(v);
      else if (v.own) own.push(v);
      else rest.push(v);
    });
    return first.concat(shuffle(own, rng), shuffle(rest, rng)).slice(0, count);
  }

  function fill(parts, value) {
    return parts.map(function (p) {
      return p.k === "b" ? { k: "v", v: value } : p;
    });
  }

  /* hint: { lw: the wrong value picked last time, cw: the fact it was confused with, truth: force a tf answer } */
  E.build = function (fact, kind, rng, hint) {
    hint = hint || {};
    var g = group(fact);
    var q = { fid: fact.id, kind: kind, stem: null, stmt: null, sign: fact.sign, opts: [], shown: null };
    var wrong;

    if (kind === "ask" || kind === "cloze") {
      if (kind === "ask") q.stem = fact.q || g.ask;
      else q.stmt = { zh: fact.zh, en: fact.en };
      wrong = wrongChoices(fact, 3, rng, hint.lw);
      q.opts = shuffle(
        [{ zh: fact.a.zh, en: fact.a.en, ok: true, key: fact.a.zh }].concat(
          wrong.map(function (v) {
            return { zh: v.zh, en: v.en, ok: false, key: v.zh };
          })
        ),
        rng
      );
    } else if (kind === "tf") {
      var pool = E.pool(fact);
      var lie = null;
      var truth = hint.truth != null ? hint.truth : rng() < 0.5;
      if (hint.truth == null && hint.lw) {
        // aim at the exact mistake made last time
        var again = pool.filter(function (v) {
          return v.zh === hint.lw;
        })[0];
        if (again && rng() < 0.65) {
          truth = false;
          lie = again;
        }
      }
      if (!truth && !lie) lie = wrongChoices(fact, 1, rng, hint.lw)[0];
      var shown = truth ? fact.a : lie;
      q.shown = shown.zh;
      q.stmt = { zh: fill(fact.zh, shown.zh), en: fill(fact.en, shown.en) };
      q.opts = [
        { zh: "对", en: "True", ok: truth, key: "T" },
        { zh: "错", en: "False", ok: !truth, key: "F" }
      ];
    } else if (kind === "rev") {
      q.stem = {
        zh: g.rev.zh.replace("{v}", fact.a.zh),
        en: g.rev.en.replace("{v}", fact.a.en)
      };
      q.sign = null;
      var others = shuffle(rivals(fact), rng);
      if (hint.cw) {
        others.sort(function (a, b) {
          return (b.id === hint.cw) - (a.id === hint.cw);
        });
      }
      // never offer two choices that share one label
      var labels = {};
      labels[fact.s.zh] = true;
      var picked = [];
      others.forEach(function (o) {
        if (picked.length < 3 && !labels[o.s.zh]) {
          labels[o.s.zh] = true;
          picked.push(o);
        }
      });
      q.opts = shuffle(
        [fact].concat(picked).map(function (o) {
          return { zh: o.s.zh, en: o.s.en, ok: o.id === fact.id, key: o.id, sign: g.revImg ? o.sign : null };
        }),
        rng
      );
    }
    return q;
  };

  /* A built question cut down to the choices that were made for it: which
   * fact, in which form, with which options in which order. Small enough to
   * keep outside the browser, and holding none of the question's wording. */
  var ROLES = ["redo", "near", "review", "new", "more"];
  E.note = function (q) {
    return {
      fid: q.fid,
      kind: q.kind,
      role: q.role,
      keys: q.opts.map(function (o) {
        return o.key;
      }),
      shown: q.shown
    };
  };

  /* The question such a note stands for, with every word taken from the fact
   * bank – or null if the note does not describe a question this fact can
   * have. Nothing the note itself says ends up on the page. */
  E.remake = function (note) {
    if (!note || typeof note !== "object" || typeof note.fid !== "string") return null;
    var fact = Object.prototype.hasOwnProperty.call(NJ.byId, note.fid) ? NJ.byId[note.fid] : null;
    if (!fact || E.kinds(fact).indexOf(note.kind) < 0 || ROLES.indexOf(note.role) < 0) return null;
    var keys = note.keys;
    if (!Array.isArray(keys) || keys.length < 2 || keys.length > 4) return null;
    var seen = Object.create(null);
    for (var i = 0; i < keys.length; i++) {
      if (typeof keys[i] !== "string" || seen[keys[i]]) return null;
      seen[keys[i]] = true;
    }
    var g = group(fact);
    var q = { fid: fact.id, kind: note.kind, stem: null, stmt: null, sign: fact.sign, opts: [], shown: null };
    var pool;
    var fine = true;

    if (note.kind === "ask" || note.kind === "cloze") {
      if (!seen[fact.a.zh]) return null;
      if (note.kind === "ask") q.stem = fact.q || g.ask;
      else q.stmt = { zh: fact.zh, en: fact.en };
      pool = E.pool(fact);
      q.opts = keys.map(function (k) {
        if (k === fact.a.zh) return { zh: fact.a.zh, en: fact.a.en, ok: true, key: fact.a.zh };
        var v = pool.filter(function (x) {
          return x.zh === k;
        })[0];
        if (!v) fine = false;
        return v ? { zh: v.zh, en: v.en, ok: false, key: v.zh } : null;
      });
    } else if (note.kind === "tf") {
      if (keys.length !== 2 || keys[0] !== "T" || keys[1] !== "F" || typeof note.shown !== "string") return null;
      var shown =
        note.shown === fact.a.zh
          ? fact.a
          : E.pool(fact).filter(function (x) {
              return x.zh === note.shown;
            })[0];
      if (!shown) return null;
      var truth = shown === fact.a;
      q.shown = shown.zh;
      q.stmt = { zh: fill(fact.zh, shown.zh), en: fill(fact.en, shown.en) };
      q.opts = [
        { zh: "对", en: "True", ok: truth, key: "T" },
        { zh: "错", en: "False", ok: !truth, key: "F" }
      ];
    } else {
      // rev
      if (!seen[fact.id]) return null;
      q.stem = {
        zh: g.rev.zh.replace("{v}", fact.a.zh),
        en: g.rev.en.replace("{v}", fact.a.en)
      };
      q.sign = null;
      var others = rivals(fact);
      var labels = Object.create(null);
      q.opts = keys.map(function (k) {
        var o =
          k === fact.id
            ? fact
            : others.filter(function (x) {
                return x.id === k;
              })[0];
        if (!o || labels[o.s.zh]) {
          fine = false;
          return null;
        }
        labels[o.s.zh] = true;
        return { zh: o.s.zh, en: o.s.en, ok: o.id === fact.id, key: o.id, sign: g.revImg ? o.sign : null };
      });
    }
    if (!fine) return null;
    q.role = note.role;
    return q;
  };
  E.ROLES = ROLES;

  /* Pick a form for this asking. A fact being re-tested never comes back in
   * the form it was last asked in, as long as it has another. */
  function chooseKind(fact, r, role, rng) {
    var ks = E.kinds(fact);
    if (role === "new" || !r.seen) return ks.indexOf("ask") >= 0 ? "ask" : ks[0];
    var last = r.kinds[r.kinds.length - 1];
    var prev = r.kinds[r.kinds.length - 2];
    var c = ks.filter(function (k) {
      return k !== last;
    });
    if (!c.length) c = ks;
    var c2 = c.filter(function (k) {
      return k !== prev;
    });
    if (c2.length) c = c2;
    var w = c.map(function (k) {
      if (k === "tf") return role === "redo" && r.lw ? 5 : 3;
      if (k === "rev") return role === "redo" && r.cw ? 5 : 2;
      return 3;
    });
    return weighted(c, w, rng);
  }

  /* ---------- planning a set ---------- */

  /* Returns { n, scope, items:[{fid, role}] } where role is one of
   *   redo   – answered wrong before and due again
   *   near   – easily confused with something just answered wrong
   *   review – answered right before, due for a check
   *   new    – not asked yet
   *   more   – extra practice once everything else is used up */
  E.plan = function (state, scope, rng) {
    var n = state.done + 1;
    var facts = NJ.facts.filter(function (f) {
      return scope === "all" || f.t === scope;
    });
    var items = [];
    var used = {};
    function add(f, role) {
      if (used[f.id] || items.length >= SET_SIZE) return false;
      used[f.id] = true;
      items.push({ fid: f.id, role: role });
      return true;
    }
    function R(f) {
      return state.facts[f.id];
    }
    var seen = facts.filter(function (f) {
      return R(f) && R(f).seen;
    });
    var unseen = facts.filter(function (f) {
      return !(R(f) && R(f).seen);
    });
    var jitter = {};
    facts.forEach(function (f) {
      jitter[f.id] = rng();
    });
    var more = unseen.length > 0;

    // While new material remains, two places in every set are kept for it.
    var room = more ? SET_SIZE - 2 : SET_SIZE;

    // 1. what was missed and is due again – weakest and most recent first
    var redo = seen
      .filter(function (f) {
        return R(f).box <= 1 && R(f).due <= n;
      })
      .sort(function (a, b) {
        return R(a).box - R(b).box || R(b).last - R(a).last || jitter[a.id] - jitter[b.id];
      });
    redo.slice(0, more ? 5 : 8).forEach(function (f) {
      add(f, "redo");
    });

    // 2. things answered right earlier and now due for a check: always at
    //    least one, so that facts can finish their way to "mastered"
    var review = seen
      .filter(function (f) {
        return !used[f.id] && R(f).box >= 2 && R(f).due <= n;
      })
      .sort(function (a, b) {
        return R(a).due - R(b).due || R(a).box - R(b).box || jitter[a.id] - jitter[b.id];
      });
    if (review.length && items.length < room) add(review[0], "review");

    // 3. neighbours of what was missed in the set just finished
    var last = state.history[state.history.length - 1];
    if (last && last.n === state.done) {
      var near = 0;
      last.items.forEach(function (it) {
        if (it.ok || near >= 2 || items.length >= room) return;
        var f = NJ.byId[it.fid];
        if (!f || (scope !== "all" && f.t !== scope)) return;
        var cw = R(f) ? R(f).cw : null;
        var sibs = siblings(f)
          .filter(function (o) {
            return !used[o.id] && (!R(o) || R(o).box < 3);
          })
          .sort(function (a, b) {
            var sa = (a.id === cw ? -10 : 0) + (R(a) && R(a).seen ? 1 : 0) + jitter[a.id];
            var sb = (b.id === cw ? -10 : 0) + (R(b) && R(b).seen ? 1 : 0) + jitter[b.id];
            return sa - sb;
          });
        if (sibs.length && add(sibs[0], "near")) near++;
      });
    }

    // ...and more check-ups if there is still room for them
    review.slice(1, more ? 2 : SET_SIZE).forEach(function (f) {
      if (items.length < room) add(f, "review");
    });

    // 4. new material: most important first, spread across topics and groups
    var tCount = {};
    var gCount = {};
    function count(f) {
      tCount[f.t] = (tCount[f.t] || 0) + 1;
      if (f.g) gCount[f.g] = (gCount[f.g] || 0) + 1;
    }
    items.forEach(function (it) {
      count(NJ.byId[it.fid]);
    });
    var cand = unseen.filter(function (f) {
      return !used[f.id];
    });
    while (items.length < SET_SIZE && cand.length) {
      var best = -1;
      var bestScore = -Infinity;
      for (var i = 0; i < cand.length; i++) {
        var f = cand[i];
        var s = f.w * 10 + rng() * 9 - (scope === "all" ? (tCount[f.t] || 0) * 7 : 0) - (f.g ? (gCount[f.g] || 0) * 6 : 0);
        if (s > bestScore) {
          bestScore = s;
          best = i;
        }
      }
      var chosen = cand.splice(best, 1)[0];
      add(chosen, "new");
      count(chosen);
    }

    // 5. still short: whatever else is due, then the least secure of the rest
    redo.forEach(function (f) {
      add(f, "redo");
    });
    review.forEach(function (f) {
      add(f, "review");
    });
    seen
      .filter(function (f) {
        return !used[f.id];
      })
      .sort(function (a, b) {
        return R(a).box - R(b).box || R(a).last - R(b).last || jitter[a.id] - jitter[b.id];
      })
      .forEach(function (f) {
        add(f, "more");
      });

    return { n: n, scope: scope, items: shuffle(items, rng) };
  };

  /* How many of each role a plan holds, for the "next set" preview. */
  E.mix = function (plan) {
    var m = { redo: 0, near: 0, review: 0, new: 0, more: 0 };
    plan.items.forEach(function (it) {
      m[it.role]++;
    });
    return m;
  };

  /* ---------- running a set ---------- */

  /* A short, fixed fingerprint of a text (53 bits). */
  E.hash = function (str) {
    var h1 = 0xdeadbeef;
    var h2 = 0x41c6ce57;
    for (var i = 0, ch; i < str.length; i++) {
      ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(36) + "." + (h1 >>> 0).toString(36);
  };

  /* What names a set wherever its record goes: its questions and the moment
   * it was drawn. Two copies of a record can then tell "the same set" from
   * "another set with the same number". */
  E.setId = function (qs, now) {
    return "s" + E.hash(JSON.stringify(qs.map(E.note)) + "|" + (now || 0)).replace(".", "");
  };

  /* A set as it is filed once it is over. */
  E.entry = function (c, now) {
    return {
      n: c.n,
      at: now,
      scope: c.scope,
      score: c.ans.filter(function (a) {
        return a.ok;
      }).length,
      total: c.ans.length,
      partial: c.ans.length < c.qs.length,
      items: c.ans.map(function (a) {
        return { fid: a.fid, kind: a.kind, ok: a.ok };
      }),
      id: c.id || E.setId(c.qs, 0)
    };
  };

  E.ensurePlan = function (state, rng) {
    var p = state.plan;
    if (!p || p.n !== state.done + 1 || p.scope !== state.scope || !p.items.length) {
      state.plan = E.plan(state, state.scope, rng);
    }
    return state.plan;
  };

  E.start = function (state, rng, now) {
    now = now || Date.now();
    var plan = E.ensurePlan(state, rng);
    var qs = [];
    plan.items.forEach(function (it) {
      var fact = NJ.byId[it.fid];
      if (!fact) return;
      var r = rec(state, fact.id);
      var kind = chooseKind(fact, r, it.role, rng);
      var q = E.build(fact, kind, rng, { lw: r.lw, cw: r.cw });
      q.role = it.role;
      qs.push(q);
    });
    state.current = { n: plan.n, scope: plan.scope, qs: qs, i: 0, ans: [], id: E.setId(qs, now), at: now };
    state.at = now;
    state.plan = null;
    return state.current;
  };

  /* Grade the current question. Returns { ok, right: index of the right option }. */
  E.answer = function (state, optIndex, now) {
    var c = state.current;
    c.at = state.at = now || Date.now();
    var q = c.qs[c.i];
    var opt = q.opts[optIndex];
    var right = -1;
    q.opts.forEach(function (o, i) {
      if (o.ok) right = i;
    });
    var ok = !!opt.ok;
    var r = rec(state, q.fid);
    var first = r.seen === 0;

    r.seen++;
    r.last = c.n;
    r.kinds.push(q.kind);
    if (r.kinds.length > 4) r.kinds.shift();

    if (ok) {
      r.right++;
      r.box = first ? 2 : Math.min(3, r.box + 1);
      r.due = c.n + GAP[r.box];
      if (r.box >= 2) {
        r.lw = null;
        r.cw = null;
      }
    } else {
      r.wrong++;
      r.box = 0;
      r.due = c.n + GAP[0];
      if (q.kind === "rev") r.cw = opt.key;
      else if (q.kind === "tf") {
        if (opt.key === "T") r.lw = q.shown; // believed a wrong value
      } else r.lw = opt.key;
    }

    c.ans.push({ fid: q.fid, kind: q.kind, ok: ok, pick: optIndex });
    return { ok: ok, right: right };
  };

  E.next = function (state, now) {
    state.current.at = state.at = now || Date.now();
    state.current.i++;
    return state.current.i < state.current.qs.length;
  };

  E.finish = function (state, rng, now) {
    now = now || Date.now();
    var c = state.current;
    var filed = E.entry(c, now);
    var score = filed.score;
    state.history.push(filed);
    if (state.history.length > 60) state.history.shift();
    state.done = c.n;
    state.at = now;
    state.review = c;
    state.current = null;
    state.plan = E.plan(state, state.scope, rng);
    return score;
  };

  /* Leave a set early. What was answered still counts: the set is filed as a
   * short one, so anything missed in it comes back in the very next set. */
  E.abandon = function (state, rng, now) {
    var c = state.current;
    if (c && c.ans.length) {
      E.finish(state, rng, now);
      state.review = null;
    } else {
      state.current = null;
      state.at = now || Date.now();
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
