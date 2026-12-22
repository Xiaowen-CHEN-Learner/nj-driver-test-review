/* Keeps each name's progress with the Claude account of whoever is using the
 * page, so that the same name shows the same progress on every device.
 *
 * This works only where the page runs inside Claude, which gives a page a
 * private place to keep data for each signed-in person (nobody else can read
 * it, the page's owner included). Anywhere else – the GitHub Pages address, a
 * file on disk – there is no such place and this file does nothing: progress
 * stays in the browser, as before.
 *
 * The rules (what counts as newer, how two copies come together) are in
 * js/merge.js. This file only talks to the store and to the page:
 *
 *   one document per name, at data/users/<the person's id>/<the name's key>
 *   one listener on that collection, for the whole visit
 *   one save at a time, a moment after the last change
 */
(function () {
  "use strict";
  var NJ = window.NJ;
  var M = NJ.merge;
  var S = (NJ.sync = {});

  var PAUSE = 2500; // after the last change, before it is saved
  var LATE = 10000; // how long the saved progress may take to arrive before the page says so
  var TOO_BIG = 200000; // a record is far smaller; the store takes 256 KiB a document
  var SLOW = 12000; // a save still on its way after this long is not getting through for now

  /* off   no account storage here (not inside Claude)
   * wait  inside Claude, finding out whether storage is there for this visit
   * on    in use
   * none  inside Claude, but not for this visit (signed out, switched off, failed) */
  var mode = window.claude && typeof window.claude.use === "function" ? "wait" : "off";
  var uid = null; // the person's id in this page's data
  var col = null; // their own collection
  var docs = Object.create(null); // key -> the saved document for a name, as last seen
  var known = false; // the store has answered in full at least once
  var late = false; // ...and has been slow to
  var lateTimer = null;
  var stopListening = null;
  var tries = 0; // fresh listeners started after one failed
  var hooks = null; // the page (see S.start)
  var sending = false; // a save is on its way
  var flight = null; // ...and this settles when it has landed or failed
  var timer = null; // the pause before a save
  var retry = null; // a save to try again
  var slow = null; // a save that is taking long
  var fails = 0;
  var trouble = false; // the last save did not get through (it will be tried again)
  var readonly = false; // saves are refused for this visit
  var waiters = [];
  var writer = word(8); // this page load, in each record's tally of saves

  function word(n) {
    var s = "";
    while (s.length < n) s += Math.floor(Math.random() * 2176782336).toString(36);
    return s.slice(0, n);
  }

  function tell() {
    if (hooks) hooks.changed();
  }

  function settled() {
    return mode === "off" || mode === "none" || (mode === "on" && known);
  }

  function wake() {
    if (!settled()) return;
    var list = waiters;
    waiters = [];
    list.forEach(function (fn) {
      fn(true);
    });
  }

  /* No account storage for this visit after all. */
  function giveUp() {
    mode = "none";
    clearTimeout(lateTimer);
    clearTimeout(timer);
    clearTimeout(retry);
    if (stopListening) {
      try {
        stopListening();
      } catch (e) {
        /* it is gone either way */
      }
      stopListening = null;
    }
    wake();
    tell();
  }

  /* ---------- the listener ---------- */

  function onSnapshot(snap) {
    var next = Object.create(null);
    (snap && snap.docs ? snap.docs : []).forEach(function (d) {
      if (!d || !d.exists || typeof d.id !== "string") return;
      var raw = d.data();
      var was = docs[d.id];
      if (was && was.raw === raw) {
        next[d.id] = was; // unchanged documents arrive as the very same object
        return;
      }
      var doc = M.parse(d.id, raw);
      doc.raw = raw;
      doc.sum = null; // how far this name has got, for the start screen
      if (!doc.bad && !doc.gone) {
        var state = M.read(doc.text);
        if (state) doc.sum = NJ.engine.stats(state);
        else doc.bad = true;
      }
      next[d.id] = doc;
    });
    // A delivery can be a moment behind this page's own last save: keep what
    // was saved here until the listener has caught up with it.
    Object.keys(docs).forEach(function (k) {
      var mine = docs[k];
      if (!mine.own || Date.now() - mine.own > 15000) return;
      var theirs = next[k];
      var behind = !theirs || (!theirs.bad && (theirs.epoch < mine.epoch || (theirs.epoch === mine.epoch && theirs.rid !== mine.rid && M.covers(mine.vv, theirs.vv))));
      if (behind) next[k] = mine;
    });
    docs = next;
    if (snap && snap.metadata && snap.metadata.fromCache === false) {
      known = true;
      late = false;
      clearTimeout(lateTimer);
      tries = 0;
    }
    wake();
    tell();
    act();
  }

  function onError(err) {
    stopListening = null;
    clearTimeout(lateTimer);
    var code = err && err.code;
    // Only "the store could not be reached while setting up" is worth another
    // listener; everything else ends account storage for this visit.
    if (code === "unavailable" && tries < 3) {
      tries++;
      late = !known;
      tell();
      setTimeout(listen, 15000 * tries);
      return;
    }
    giveUp();
  }

  function listen() {
    if (mode !== "on" || stopListening) return;
    clearTimeout(lateTimer);
    if (!known) {
      lateTimer = setTimeout(function () {
        if (known) return;
        late = true;
        tell();
      }, LATE);
    }
    try {
      stopListening = col.onSnapshot(onSnapshot, onError);
    } catch (e) {
      giveUp();
    }
  }

  function begin() {
    if (mode !== "wait") return;
    // finding out can take a long while when nothing answers; say so meanwhile
    lateTimer = setTimeout(function () {
      if (mode !== "wait") return;
      late = true;
      tell();
    }, LATE);
    var use = function (name) {
      try {
        return Promise.resolve(window.claude.use(name)).catch(function () {
          return null;
        });
      } catch (e) {
        return Promise.resolve(null);
      }
    };
    Promise.all([use("db"), use("user")])
      .then(function (got) {
        var db = got[0];
        var user = got[1];
        if (!db || !user || typeof user.id !== "function") return giveUp();
        return Promise.resolve(user.id()).then(function (id) {
          // a signed-out visitor has no id, and so no place of their own
          if (typeof id !== "string" || !/^[A-Za-z0-9_.~:@+-]{1,180}$/.test(id) || id === "." || id === "..") return giveUp();
          uid = id;
          col = db.collection("data/users/" + uid);
          mode = "on";
          late = false;
          listen();
          tell();
        });
      })
      .catch(giveUp);
  }

  /* ---------- deciding and saving ---------- */

  /* Look at the name being studied against its saved document and do what
   * is called for. Safe to call at any time, as often as liked. */
  function act() {
    clearTimeout(timer);
    timer = null;
    if (mode !== "on" || sending || !hooks) return;
    var me = hooks.local();
    if (!me) return;
    var doc = docs[me.key] || null;
    if (!known) {
      // Only a copy kept from an earlier visit has arrived so far. It may be
      // behind what is saved now, so nothing is decided from it – except that
      // a copy newer than this device's can be taken up already.
      if (doc && M.decide(me.rep, doc, uid) === "take") {
        me.rep = M.take(me.rep, doc, M.read(doc.text), uid);
        hooks.replace(me.rep, "take");
        tell();
      }
      return;
    }
    for (var turn = 0; turn < 4; turn++) {
      var what = M.decide(me.rep, doc, uid);
      if (what === "take") {
        me.rep = M.take(me.rep, doc, M.read(doc.text), uid);
        hooks.replace(me.rep, "take");
      } else if (what === "join") {
        var both = M.join(me.rep, doc, M.read(doc.text), uid);
        me.rep = { state: both.state, meta: both.meta };
        hooks.replace(me.rep, both.same ? "take" : "join");
      } else {
        if (what === "gone") hooks.gone(me.key);
        if (what === "push" && !readonly) push(me, doc);
        break;
      }
    }
    tell();
  }

  function push(me, doc) {
    // a name keeps the spelling it was first saved under
    var name = doc && !doc.bad && doc.name ? doc.name : me.name;
    var rev = M.revise(me.rep, doc, uid, name, writer, Date.now(), word(10));
    if (rev.doc.state.length > TOO_BIG) {
      readonly = true;
      return;
    }
    sending = true;
    clearTimeout(retry);
    // A save with no connection can stay on its way for as long as there is
    // none. It is not given up on, but the page stops saying "saving".
    clearTimeout(slow);
    slow = setTimeout(function () {
      if (!sending) return;
      trouble = true;
      tell();
    }, SLOW);
    var key = me.key;
    var done = function (err) {
      sending = false;
      clearTimeout(slow);
      if (!err) {
        trouble = false;
        fails = 0;
        hooks.linked(key, rev.meta);
        // What was just saved is what is saved, until the listener says
        // otherwise (it may take a moment to hear of this very save).
        var now = docs[key];
        if (!now || now.bad || !M.covers(now.vv, rev.doc.vv) || now.epoch < rev.doc.epoch) {
          var mine = M.parse(key, rev.doc);
          mine.raw = rev.doc;
          mine.sum = NJ.engine.stats(me.rep.state);
          mine.own = Date.now(); // saved from this page, at this moment
          docs[key] = mine;
        }
        act(); // anything that changed while the save was on its way
        return;
      }
      failed(err);
    };
    try {
      flight = Promise.resolve(col.doc(key).set(rev.doc)).then(
        function () {
          done(null);
        },
        function (e) {
          done(e || {});
        }
      );
    } catch (e) {
      flight = null;
      done(e || {});
    }
  }

  function failed(err) {
    var code = (err && err.code) || "unavailable";
    if (code === "revoked" || code === "not_granted" || code === "capability_disabled" || code === "capability_removed") {
      giveUp();
      return;
    }
    if (code === "invalid_argument" || code === "transform_error" || code === "quota_exceeded") {
      // refused, and asking again would be refused again: this person may read
      // here but not save (or the store is full). Study goes on in the browser.
      readonly = true;
      tell();
      return;
    }
    // Could not get through, or asked to slow down: try again, later each time.
    trouble = true;
    fails++;
    var wait = (code === "resource_exhausted" ? 30000 : 4000) * Math.min(fails, 8) * (0.75 + Math.random() / 2);
    clearTimeout(retry);
    retry = setTimeout(act, wait);
    tell();
  }

  /* ---------- for the page ---------- */

  /* h.local()            the name being studied: { key, name, rep: { state, meta } }, or null
   * h.replace(rep, how)  that name's record is now `rep` ("take": the saved one; "join": the two brought together)
   * h.linked(key, meta)  the record for `key` has been saved; `meta` says which saved copy it matches
   * h.gone(key)          the name was deleted on another device
   * h.changed()          the saved names or the state of saving changed: redraw what shows them */
  S.start = function (h) {
    hooks = h;
    begin();
  };

  S.mode = function () {
    return mode;
  };

  /* Nothing more to wait for before a name is entered. */
  S.settled = settled;

  /* Resolves once the saved progress has arrived (or there is none to wait
   * for), or after `ms` at the latest. */
  S.ready = function (ms) {
    return new Promise(function (resolve) {
      if (settled()) return resolve(true);
      var over = false;
      var end = function (v) {
        if (over) return;
        over = true;
        resolve(v);
      };
      waiters.push(end);
      setTimeout(function () {
        end(false);
      }, ms);
    });
  };

  /* The saved document for a name's key, if it can be used. */
  S.doc = function (key) {
    var d = mode === "on" ? docs[key] : null;
    return d && !d.bad ? d : null;
  };

  /* The names saved with the account. */
  S.names = function () {
    if (mode !== "on") return [];
    return Object.keys(docs)
      .map(function (k) {
        return docs[k];
      })
      .filter(function (d) {
        return !d.bad && !d.gone;
      });
  };

  /* The keys of names that were deleted (on any device). */
  S.gone = function () {
    if (mode !== "on" || !known) return [];
    return Object.keys(docs).filter(function (k) {
      return docs[k].gone && !docs[k].bad;
    });
  };

  /* What a device's copy of a name should do about the saved one (see M.decide). */
  S.decide = function (key, rep) {
    if (mode !== "on" || !known) return "none";
    return M.decide(rep, docs[key] || null, uid);
  };

  /* Progress may have changed: save it after a short pause. */
  S.poke = function () {
    if (mode !== "on") return;
    clearTimeout(timer);
    timer = setTimeout(act, PAUSE);
  };

  /* Do now whatever is called for (a name was just entered, or is being left,
   * or the page is being put away). */
  S.now = act;

  /* Where saving stands for the name being studied:
   *   off, wait, none  as the mode
   *   late   the saved progress has not arrived yet, or a save could not get through; this device's copy is in use
   *   sync   this device and the account agree
   *   busy   a change is waiting to be saved, or on its way
   *   stop   saving is not possible here; study goes on in this browser only */
  S.status = function () {
    if (mode === "wait") return late ? "late" : "wait";
    if (mode !== "on") return mode;
    if (!known) return late ? "late" : "wait";
    var me = hooks && hooks.local();
    if (!me) return "sync";
    var what = M.decide(me.rep, docs[me.key] || null, uid);
    if (what === "none") return "sync";
    if (what === "stop" || readonly) return "stop";
    return trouble ? "late" : "busy";
  };

  /* The meta for a record that has just been cleared, so that the cleared
   * record replaces the saved one on every device (null where nothing is
   * saved with an account). */
  S.cleared = function (key, rep) {
    if (mode === "off") return null;
    // not known yet whose account this is: whoever it turns out to be
    return M.cleared(rep, docs[key] || null, uid || (rep.meta && rep.meta.uid) || "*", Date.now());
  };

  /* Delete a name's saved progress, for every device. Resolves when that is
   * done (or there was nothing saved); rejects if it could not be done now. */
  S.remove = function (key, name, rep) {
    if (mode !== "on" || !known) return Promise.resolve(false);
    var doc = docs[key] || null;
    if (!doc || doc.gone) return Promise.resolve(false);
    if (readonly) return Promise.reject(new Error("readonly"));
    // Nothing is deleted on this device unless the account has it deleted
    // too, so a delete that cannot get through soon counts as not done.
    function soon(promise) {
      return new Promise(function (resolve, reject) {
        var t = setTimeout(function () {
          reject(new Error("no answer"));
        }, SLOW);
        Promise.resolve(promise).then(
          function (v) {
            clearTimeout(t);
            resolve(v);
          },
          function (e) {
            clearTimeout(t);
            reject(e);
          }
        );
      });
    }
    // after any save that is still on its way, so that it cannot land on top of this
    return soon(sending ? flight : null).then(function () {
      var tomb = M.tomb(rep, docs[key] || doc, uid, name, Date.now(), word(10));
      return soon(col.doc(key).set(tomb)).then(function () {
        var mine = M.parse(key, tomb);
        mine.raw = tomb;
        mine.sum = null;
        mine.own = Date.now();
        docs[key] = mine; // gone, as far as this page is concerned, from now on
        tell();
        return true;
      });
    });
  };

  // A page being put away may not come back: save now rather than after the pause.
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") act();
  });
  window.addEventListener("pagehide", act);
})();
