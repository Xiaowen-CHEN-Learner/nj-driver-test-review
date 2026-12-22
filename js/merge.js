/* Progress that is kept with an account can be changed from more than one
 * device. This file holds the rules for that. There is no page and no network
 * in it, so the same rules run in the browser and in the tests.
 *
 *   pack / read   the part of a name's progress that is the same on every
 *                 device, as text – and such text checked and turned back
 *   merge         two copies of one name's progress brought together
 *   decide & co.  what to do about a saved copy: take it, replace it, or
 *                 bring the two together
 *
 * What stays on each device and is never sent: the language, the "hide
 * answers" switch, the results page of the last set, and the next set as
 * already planned.
 */
(function (root) {
  "use strict";
  var NJ = root.NJ;
  var E = NJ.engine;
  var M = (NJ.merge = {});

  var KINDS = ["ask", "cloze", "tf", "rev"];
  var KEPT = 60; // finished sets the engine keeps
  var BIG = 1e9; // no count in a real record comes near this
  var NAME_MAX = 24;

  /* ---------- small helpers ---------- */

  function has(o, k) {
    return Object.prototype.hasOwnProperty.call(o, k);
  }
  function isObj(x) {
    return !!x && typeof x === "object" && !Array.isArray(x);
  }
  /* a whole number, or NaN */
  function int(x) {
    return typeof x === "number" && isFinite(x) && Math.floor(x) === x && Math.abs(x) <= 9007199254740991 ? x : NaN;
  }
  function clone(x) {
    return JSON.parse(JSON.stringify(x));
  }
  function topic(id) {
    return NJ.topics.some(function (t) {
      return t.id === id;
    })
      ? id
      : "all";
  }

  /* ---------- names ---------- */

  /* A typed name, tidied: outer spaces off, inner runs of spaces to one, at
   * most NAME_MAX characters. */
  M.NAME_MAX = NAME_MAX;
  M.clean = function (raw) {
    return Array.from(String(raw).replace(/\s+/g, " ").trim()).slice(0, NAME_MAX).join("");
  };

  /* Two spellings are the same name if they differ only in capitals or in
   * full-width and half-width forms: "Sam", "sam" and "Ｓａｍ" are one name. */
  M.fold = function (name) {
    return (name.normalize ? name.normalize("NFKC") : name).toLowerCase();
  };

  M.hash = E.hash;

  /* Where a name's saved progress lives: the same for every spelling of the
   * name, and made only of characters that are safe in an address (the
   * name's bytes written out in hex). */
  M.key = function (name) {
    var s = M.fold(name);
    var bytes = null;
    try {
      bytes = unescape(encodeURIComponent(s));
    } catch (e) {
      bytes = null;
    }
    if (bytes !== null && bytes.length <= 96) {
      var hex = "";
      for (var i = 0; i < bytes.length; i++) hex += (bytes.charCodeAt(i) < 16 ? "0" : "") + bytes.charCodeAt(i).toString(16);
      return "n" + hex;
    }
    // too long to spell out (rare forms that grow when folded): a fingerprint instead
    return "h" + M.hash(s).replace(".", "-") + "-" + s.length;
  };

  /* ---------- pack and read ---------- */

  function blank() {
    return { seen: 0, right: 0, wrong: 0, box: -1, due: 0, last: 0, kinds: [], lw: null, cw: null };
  }

  var ID = /^[a-z0-9]{4,24}$/;
  function when(x) {
    return typeof x === "number" && isFinite(x) && x >= 0 ? x : 0;
  }
  /* A finished set's id. Sets filed before there were ids get one from what
   * they hold, so every device that has such a set gives it the same id. */
  function entryId(e) {
    return typeof e.id === "string" && ID.test(e.id) ? e.id : "x" + E.hash(JSON.stringify([e.at, e.scope, e.items])).replace(".", "");
  }
  function setId(c) {
    return typeof c.id === "string" && ID.test(c.id) ? c.id : E.setId(c.qs, 0);
  }

  /* The synced part of a progress record, as text: the same text for the
   * same progress, whichever device writes it (facts in a fixed order). A set
   * in progress is kept as notes (see E.note), not as worded questions. */
  M.pack = function (s) {
    var c = s.current;
    var facts = {};
    Object.keys(s.facts)
      .sort()
      .forEach(function (fid) {
        facts[fid] = s.facts[fid];
      });
    return JSON.stringify({
      v: 1,
      scope: s.scope,
      done: s.done,
      at: when(s.at),
      facts: facts,
      history: s.history.map(function (e) {
        return { n: e.n, at: e.at, scope: e.scope, score: e.score, total: e.total, partial: e.partial, items: e.items, id: entryId(e) };
      }),
      current: c ? { n: c.n, scope: c.scope, qs: c.qs.map(E.note), i: c.i, ans: c.ans, id: setId(c), at: when(c.at) } : null
    });
  };

  var starter = null;
  /* Nothing has been done under this name yet. */
  M.starter = function (state) {
    if (starter === null) starter = M.pack(E.newState());
    return M.pack(state) === starter;
  };

  function record(r, fid, done) {
    if (!isObj(r)) return null;
    var right = int(r.right);
    var wrong = int(r.wrong);
    if (!(right >= 0 && wrong >= 0 && right + wrong <= BIG)) return null;
    if (right + wrong === 0) return blank();
    var box = int(r.box);
    if (!(box >= 0 && box <= 3)) return null;
    var last = int(r.last);
    if (!(last >= 1)) last = 1;
    if (last > done + 1) last = done + 1;
    var kinds = Array.isArray(r.kinds)
      ? r.kinds
          .filter(function (k) {
            return KINDS.indexOf(k) >= 0;
          })
          .slice(-4)
      : [];
    // what it was last mistaken for: only values this fact could really be mistaken for
    var lw = null;
    var cw = null;
    if (box <= 1) {
      var fact = NJ.byId[fid];
      if (
        typeof r.lw === "string" &&
        E.pool(fact).some(function (v) {
          return v.zh === r.lw;
        })
      ) {
        lw = r.lw;
      }
      if (typeof r.cw === "string" && has(NJ.byId, r.cw) && fact.g && NJ.byId[r.cw].g === fact.g && r.cw !== fid) cw = r.cw;
    }
    return { seen: right + wrong, right: right, wrong: wrong, box: box, due: last + E.GAP[box], last: last, kinds: kinds, lw: lw, cw: cw };
  }

  function entry(e) {
    if (!isObj(e) || !Array.isArray(e.items)) return null;
    var items = [];
    e.items.slice(0, E.SET_SIZE).forEach(function (it) {
      if (isObj(it) && typeof it.fid === "string" && has(NJ.byId, it.fid) && KINDS.indexOf(it.kind) >= 0) {
        items.push({ fid: it.fid, kind: it.kind, ok: it.ok === true });
      }
    });
    if (!items.length) return null;
    var x = {
      n: 0,
      at: when(e.at),
      scope: topic(e.scope),
      score: items.filter(function (it) {
        return it.ok;
      }).length,
      total: items.length,
      partial: e.partial === true,
      items: items,
      id: null
    };
    x.id = entryId({ id: e.id, at: x.at, scope: x.scope, items: items });
    return x;
  }

  function set(c, done) {
    if (!isObj(c) || !Array.isArray(c.qs) || !Array.isArray(c.ans)) return null;
    if (c.qs.length < 1 || c.qs.length > E.SET_SIZE || c.ans.length > c.qs.length) return null;
    var qs = [];
    var j;
    for (j = 0; j < c.qs.length; j++) {
      var q = E.remake(c.qs[j]);
      if (!q) return null;
      qs.push(q);
    }
    var ans = [];
    for (j = 0; j < c.ans.length; j++) {
      var pick = isObj(c.ans[j]) ? int(c.ans[j].pick) : NaN;
      if (!(pick >= 0 && pick < qs[j].opts.length)) return null;
      ans.push({ fid: qs[j].fid, kind: qs[j].kind, ok: !!qs[j].opts[pick].ok, pick: pick });
    }
    var i = int(c.i);
    if (!(i >= 0 && i < qs.length && (ans.length === i || ans.length === i + 1))) return null;
    return { n: done + 1, scope: topic(c.scope), qs: qs, i: i, ans: ans, id: setId({ id: c.id, qs: qs }), at: when(c.at) };
  }

  /* Packed progress, checked piece by piece and turned back into a record –
   * or null if it is not one. Nothing is trusted: every count is a whole
   * number in range, every fact and topic is one this app has, and questions
   * are worded again from the fact bank. A piece that does not hold up is left
   * out (that fact counts as new, that set as not started). */
  M.read = function (text) {
    var o = null;
    try {
      o = typeof text === "string" ? JSON.parse(text) : null;
    } catch (e) {
      o = null;
    }
    if (!isObj(o) || o.v !== 1 || !isObj(o.facts) || !Array.isArray(o.history)) return null;
    var s = E.newState();
    s.scope = topic(o.scope);

    s.at = when(o.at);

    var hist = [];
    var ids = Object.create(null);
    o.history.slice(-KEPT).forEach(function (e) {
      var x = entry(e);
      if (!x || ids[x.id]) return; // a set is filed once
      ids[x.id] = true;
      hist.push(x);
    });
    var done = int(o.done);
    if (!(done >= hist.length && done <= BIG)) done = hist.length;
    // finished sets are numbered in a row, the last one being set number `done`
    hist.forEach(function (e, k) {
      e.n = done - (hist.length - 1 - k);
    });
    s.done = done;
    s.history = hist;

    Object.keys(o.facts).forEach(function (fid) {
      if (!has(NJ.byId, fid)) return;
      var r = record(o.facts[fid], fid, done);
      if (r) s.facts[fid] = r;
    });

    s.current = set(o.current, done);
    if (s.current && ids[s.current.id]) s.current = null; // a set that is filed is over
    return s;
  };

  /* A record read from the saved copy, with what belongs to this device put
   * back on it. */
  M.keep = function (next, local) {
    next.lang = local.lang;
    next.mask = !!local.mask;
    next.review = local.review || null;
    next.plan = null;
    return next;
  };

  /* ---------- merge ---------- */

  /* Which of two things comes first when nothing else tells them apart: any
   * fixed rule will do, as long as every device applies the same one. */
  function byText(x, y) {
    var a = JSON.stringify(x);
    var b = JSON.stringify(y);
    return a < b ? -1 : a > b ? 1 : 0;
  }

  /* Two copies of one name's progress that were each changed without knowing
   * of the other's changes, brought together. The result depends only on the
   * two copies, not on which device does the merging or how often, so devices
   * that merge at the same moment arrive at the same progress. Nothing
   * answered on either device is dropped:
   *
   *   - finished sets from both are kept, each once, in the order they were
   *     done, and numbered again in that order;
   *   - each fact takes the record with more answers; if both have as many,
   *     the weaker result stands, so that the fact is asked again;
   *   - of two different sets in progress the one used last carries on, and
   *     the other is filed as a short set, exactly as if it had been left
   *     early (anything missed in it returns in the next set). A set that was
   *     drawn but never answered simply gives way.
   *
   * What belongs to this device (language and so on) is taken from `local`.
   */
  M.merge = function (local, remote) {
    var A = clone(local);
    var B = clone(remote);
    [A, B].forEach(function (S) {
      S.at = when(S.at);
      S.history.forEach(function (e) {
        e.id = entryId(e);
      });
      if (S.current) {
        S.current.id = setId(S.current);
        S.current.at = when(S.current.at);
      }
      // the number its set in progress has, and what becomes of that set
      S.open = S.current ? { n: S.current.n, id: S.current.id, lives: false } : null;
    });

    function filed(S, id) {
      return S.history.some(function (e) {
        return e.id === id;
      });
    }
    function drop(S) {
      S.current = null;
    }
    // file a set in progress as a short set, as leaving it early would – at
    // the time it was last touched, so that every device files it alike
    function file(S) {
      var c = S.current;
      if (c.ans.length) {
        S.history.push(E.entry(c, c.at));
        if (S.history.length > KEPT) S.history.shift();
        S.done = c.n;
      }
      S.current = null;
    }

    // --- the sets in progress: at most one is left afterwards
    if (A.current && filed(B, A.current.id)) drop(A); // already over on the other device
    if (B.current && filed(A, B.current.id)) drop(B);
    if (A.current && B.current) {
      var ca = A.current;
      var cb = B.current;
      if (ca.id === cb.id) {
        // one set, on both devices: the copy that got further stands
        var aFar = ca.ans.length - cb.ans.length || ca.i - cb.i || ca.at - cb.at || byText(ca, cb);
        ca.at = cb.at = Math.max(ca.at, cb.at);
        drop(aFar >= 0 ? B : A);
      } else if (!ca.ans.length !== !cb.ans.length) {
        // a set with answers in it and one that was only drawn: the drawn one goes
        drop(ca.ans.length ? B : A);
      } else {
        // two sets: the one used last carries on, the other is filed (or, if untouched, just goes)
        var aLast = ca.at - cb.at || (ca.id > cb.id ? 1 : -1);
        file(aLast > 0 ? B : A);
      }
    }
    // a set nobody has answered yet does not outlive later study on the other device
    [
      [A, B],
      [B, A]
    ].forEach(function (p) {
      var c = p[0].current;
      if (c && !c.ans.length && p[1].at > c.at) drop(p[0]);
    });
    var cur = A.current || B.current || null;
    [A, B].forEach(function (S) {
      if (S.open && cur && cur.id === S.open.id) S.open.lives = true;
    });

    // --- finished sets: both devices', each once, in the order they were done
    var best = Object.create(null);
    A.history.concat(B.history).forEach(function (e) {
      var was = best[e.id];
      // the same set filed twice (left early on one device, finished on another): the fuller filing stands
      if (!was || e.items.length - was.items.length > 0 || (e.items.length === was.items.length && (e.at - was.at || byText(e, was)) > 0)) best[e.id] = e;
    });
    // how many finished sets one copy has that the other has never had
    function extra(S, T) {
      var has = Object.create(null);
      var oldest = Infinity;
      T.history.forEach(function (e) {
        has[e.id] = true;
        if (e.at < oldest) oldest = e.at;
      });
      var full = T.history.length >= KEPT; // T keeps only its latest sets: older ones may have been there
      return S.history.filter(function (e) {
        return !has[e.id] && !(full && e.at < oldest);
      }).length;
    }
    var done = Math.max(A.done + extra(B, A), B.done + extra(A, B));
    var hist = Object.keys(best)
      .map(function (id) {
        return clone(best[id]);
      })
      .sort(function (p, q) {
        return p.at - q.at || (p.id < q.id ? -1 : p.id > q.id ? 1 : 0);
      })
      .slice(-KEPT);
    var number = Object.create(null);
    hist.forEach(function (e, i) {
      e.n = done - (hist.length - 1 - i);
      number[e.id] = e.n;
    });

    // --- set numbers: each copy's own numbers, turned into the merged ones
    function turn(S) {
      var table = Object.create(null);
      var name = Object.create(null); // a set number on this copy -> that set's id
      var shift = null;
      S.history.forEach(function (e) {
        name[e.n] = e.id;
        if (number[e.id] === undefined) return;
        table[e.n] = number[e.id];
        if (shift === null) shift = number[e.id] - e.n; // sets older than the oldest kept one move along with it
      });
      if (shift === null) shift = done - S.done;
      var o = S.open;
      if (o) {
        if (name[o.n] === undefined) name[o.n] = o.id;
        if (table[o.n] === undefined) table[o.n] = o.lives ? done + 1 : number[o.id] !== undefined ? number[o.id] : done;
      }
      return {
        to: function (n) {
          var v = table[n] !== undefined ? table[n] : n + shift;
          return Math.min(Math.max(v, 1), done + 1);
        },
        id: function (n) {
          return name[n] || "";
        }
      };
    }
    var ta = turn(A);
    var tb = turn(B);
    function moved(r, t) {
      if (!r || !r.seen) return r;
      var m = clone(r);
      m.last = t.to(r.last);
      m.due = m.last + E.GAP[m.box];
      return m;
    }
    // What a record says, apart from where its last answer sits in the count
    // of sets (that differs between copies and is settled by the merge).
    function gist(r) {
      return JSON.stringify([r.right, r.kinds, r.lw, r.cw]);
    }

    // --- facts: the record with more answers; of equals, the weaker result.
    // Past that, any fixed rule – but one that does not depend on set numbers,
    // so that every device chooses alike whatever it has merged before.
    var facts = {};
    Object.keys(A.facts)
      .concat(Object.keys(B.facts))
      .sort()
      .forEach(function (fid) {
        if (has(facts, fid)) return;
        var ra = has(A.facts, fid) ? A.facts[fid] : null;
        var rb = has(B.facts, fid) ? B.facts[fid] : null;
        var pickA;
        if (!rb || !rb.seen) pickA = !!ra;
        else if (!ra || !ra.seen) pickA = false;
        else {
          var ga = gist(ra);
          var gb = gist(rb);
          var ia = ta.id(ra.last);
          var ib = tb.id(rb.last);
          pickA =
            (ra.seen - rb.seen ||
              rb.box - ra.box ||
              ra.wrong - rb.wrong ||
              (ga < gb ? 1 : ga > gb ? -1 : 0) ||
              (ia < ib ? 1 : ia > ib ? -1 : 0) ||
              tb.to(rb.last) - ta.to(ra.last)) >= 0;
        }
        facts[fid] = pickA ? moved(ra, ta) : moved(rb, tb);
      });

    var out = clone(local);
    out.done = done;
    out.facts = facts;
    out.history = hist;
    out.current = cur ? clone(cur) : null;
    if (out.current) out.current.n = done + 1;
    out.scope = (A.at - B.at || (A.scope <= B.scope ? 1 : -1)) > 0 ? A.scope : B.scope;
    out.at = Math.max(A.at, B.at);
    out.plan = null;
    return out;
  };

  /* ---------- which copy is newer ---------- */

  /* Every copy carries a tally: for each page that has ever saved this
   * record, how many of its saves the copy includes. Copy X includes
   * everything in copy Y exactly when X's tally is at least Y's everywhere. */
  M.covers = function (x, y) {
    for (var k in y) {
      if (has(y, k) && !((x[k] || 0) >= y[k])) return false;
    }
    return true;
  };

  M.top = function (x, y) {
    var o = {};
    [x || {}, y || {}].forEach(function (v) {
      Object.keys(v).forEach(function (k) {
        if (!(o[k] >= v[k])) o[k] = v[k];
      });
    });
    return o;
  };

  /* A saved document, checked. { bad: true } if it is not one of ours (then
   * it is neither used nor written over); newer: it comes from a later
   * version of this app. */
  M.parse = function (key, data) {
    var doc = { key: key, name: "", epoch: 0, vv: {}, rid: "", at: 0, gone: false, text: null, bad: true, newer: false };
    if (!isObj(data)) return doc;
    doc.newer = typeof data.v === "number" && data.v > 1;
    var name = typeof data.name === "string" ? M.clean(data.name) : "";
    if (!name || M.key(name) !== key) return doc;
    doc.name = name;
    if (data.v !== 1) return doc;
    var epoch = int(data.epoch);
    if (!(epoch >= 0)) return doc;
    if (typeof data.rid !== "string" || !/^[a-z0-9]{4,40}$/.test(data.rid)) return doc;
    if (!isObj(data.vv)) return doc;
    var vv = {};
    var ids = Object.keys(data.vv);
    if (ids.length > 20000) return doc;
    for (var i = 0; i < ids.length; i++) {
      var n = int(data.vv[ids[i]]);
      if (!/^[a-z0-9]{1,24}$/.test(ids[i]) || !(n >= 1)) return doc;
      vv[ids[i]] = n;
    }
    var gone = data.gone === true;
    if (!gone && (typeof data.state !== "string" || data.state.length > 600000)) return doc;
    doc.epoch = epoch;
    doc.vv = vv;
    doc.rid = data.rid;
    doc.at = typeof data.at === "number" && isFinite(data.at) && data.at >= 0 ? data.at : 0;
    doc.gone = gone;
    doc.text = gone ? null : data.state;
    doc.bad = false;
    return doc;
  };

  /* ---------- one device's copy against the saved one ---------- */

  /* A device's copy is { state, meta }. meta says which saved copy this one
   * was last in step with:
   *   uid    whose account that was
   *   epoch  which life of the name (clearing or deleting a name starts a new one)
   *   vv     that saved copy's tally
   *   rid    that saved copy's id
   *   h      the fingerprint of the progress at that moment
   * meta is null for a copy that has never been in step with the account.
   * (uid "*" marks a record cleared while it was not yet known whose account
   * is in use: it counts for whoever that turns out to be.) */

  function linked(rep, uid) {
    return rep.meta && (rep.meta.uid === uid || rep.meta.uid === "*") ? rep.meta : null;
  }

  /* What was stored as a copy's meta, checked – or null. */
  M.meta = function (m) {
    if (!isObj(m) || typeof m.uid !== "string" || !m.uid || typeof m.rid !== "string" || typeof m.h !== "string" || !isObj(m.vv)) return null;
    var epoch = int(m.epoch);
    if (!(epoch >= 0)) return null;
    var vv = {};
    var ids = Object.keys(m.vv);
    for (var i = 0; i < ids.length; i++) {
      var n = int(m.vv[ids[i]]);
      if (!/^[a-z0-9]{1,24}$/.test(ids[i]) || !(n >= 1)) return null;
      vv[ids[i]] = n;
    }
    return { uid: m.uid, epoch: epoch, vv: vv, rid: m.rid, h: m.h };
  };

  /* Has this copy changed since it was last in step? */
  M.dirty = function (rep, uid) {
    var meta = linked(rep, uid);
    return !meta || meta.h !== M.hash(M.pack(rep.state));
  };

  /* What to do, given the saved document as it stands (null: there is none).
   *   none   nothing: the two are in step, or there is nothing worth saving
   *   take   replace this copy with the saved one
   *   join   bring the two together (then decide again)
   *   push   replace the saved one with this copy
   *   gone   the name was deleted elsewhere: remove this copy
   *   stop   the saved one cannot be read: leave both alone */
  M.decide = function (rep, doc, uid) {
    var meta = linked(rep, uid);
    var fresh = M.starter(rep.state);
    if (!doc) return fresh ? "none" : "push";
    if (doc.bad) return "stop";
    if (doc.gone) {
      if (meta && doc.epoch >= meta.epoch) return "gone";
      return fresh ? "none" : "push"; // the name is in use again
    }
    if (!meta) return fresh ? "take" : "join";
    if (doc.epoch !== meta.epoch) return doc.epoch > meta.epoch ? "take" : "push";
    var dirty = meta.h !== M.hash(M.pack(rep.state));
    if (doc.rid === meta.rid) return dirty ? "push" : "none";
    if (M.covers(meta.vv, doc.vv)) return dirty ? "push" : "none"; // an older copy than the one we started from
    if (!dirty && M.covers(doc.vv, meta.vv)) return "take";
    return "join";
  };

  /* take: `theirs` is M.read(doc.text). */
  M.take = function (rep, doc, theirs, uid) {
    var state = M.keep(theirs, rep.state);
    return { state: state, meta: { uid: uid, epoch: doc.epoch, vv: clone(doc.vv), rid: doc.rid, h: M.hash(M.pack(state)) } };
  };

  /* join: afterwards this copy is "the saved one, plus what was only here". */
  M.join = function (rep, doc, theirs, uid) {
    var meta = linked(rep, uid);
    if (meta && meta.epoch !== doc.epoch) meta = null;
    var was = M.pack(theirs);
    var state = M.merge(rep.state, theirs);
    var same = M.pack(state) === was;
    return {
      state: state,
      meta: { uid: uid, epoch: doc.epoch, vv: same || !meta ? clone(doc.vv) : M.top(meta.vv, doc.vv), rid: doc.rid, h: M.hash(was) },
      same: same // the saved copy already held everything this one had
    };
  };

  /* A tally gains an entry for every page load that saves. Past this many
   * entries a save starts the tally over with its own entry alone. That is
   * always safe: a shorter tally can only make another copy look less
   * covered than it is, and such a copy then merges, which changes nothing
   * when everything was in fact already there. */
  M.TALLY = 24;

  /* push: the document to save, and this copy's meta once it has been saved.
   * writer names this page load; each save raises its count in the tally. */
  M.revise = function (rep, doc, uid, name, writer, now, rid) {
    var meta = linked(rep, uid);
    var epoch = 0;
    var base = {};
    if (meta) {
      epoch = meta.epoch;
      base = meta.vv;
    } else if (doc && !doc.bad && doc.gone) {
      epoch = Math.max(now, doc.epoch + 1);
    }
    var vv = clone(base);
    if (Object.keys(vv).length >= M.TALLY) {
      vv = {};
      if (base[writer]) vv[writer] = base[writer];
    }
    vv[writer] = (vv[writer] || 0) + 1;
    var text = M.pack(rep.state);
    return {
      doc: { v: 1, name: name, epoch: epoch, vv: vv, rid: rid, at: now, state: text },
      meta: { uid: uid, epoch: epoch, vv: clone(vv), rid: rid, h: M.hash(text) }
    };
  };

  /* A later life for a name, after everything known of it so far. */
  function nextEpoch(rep, doc, uid, now) {
    var meta = rep ? linked(rep, uid) : null;
    return Math.max(now, (doc && !doc.bad ? doc.epoch : 0) + 1, (meta ? meta.epoch : 0) + 1);
  }

  /* Clearing a name's progress: the meta that makes the cleared record win
   * over every copy from before. */
  M.cleared = function (rep, doc, uid, now) {
    return { uid: uid, epoch: nextEpoch(rep, doc, uid, now), vv: {}, rid: "", h: "" };
  };

  /* Deleting a name: the document that tells every device it is gone. */
  M.tomb = function (rep, doc, uid, name, now, rid) {
    return { v: 1, name: name, epoch: nextEpoch(rep, doc, uid, now), vv: {}, rid: rid, at: now, gone: true };
  };
})(typeof window !== "undefined" ? window : globalThis);
