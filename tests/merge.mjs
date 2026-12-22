// Checks the rules for progress that is kept with an account and so can be
// changed from more than one device (js/merge.js).  Run: node tests/merge.mjs
//
//   1. a question survives being cut down to a note and worded again
//   2. progress survives being packed as text and read back
//   3. text that is not sound progress never gets through read()
//   4. two copies changed apart come together without losing an answer
//   5. several devices saving to one place, in any order, end up the same
import assert from "node:assert/strict";
import { loadApp, seeded } from "./load.mjs";

const NJ = loadApp(["js/merge.js"]);
const E = NJ.engine;
const M = NJ.merge;
let checks = 0;
const ok = (cond, msg) => {
  checks++;
  assert.ok(cond, msg);
};
const same = (a, b, msg) => {
  checks++;
  if (a !== b) {
    const short = (x) => (typeof x === "string" && x.length > 160 ? x.slice(0, 160) + "…" : x);
    assert.fail(`${msg}\n   got:      ${short(a)}\n   expected: ${short(b)}`);
  }
};
const json = (x) => JSON.stringify(x);
const clone = (x) => JSON.parse(JSON.stringify(x));

/* ---------- a simulated learner, one step at a time ---------- */

// One thing a person might do next, at time `when`. Returns what was done.
function step(state, rng, skill = 0.7, when = 0) {
  const c = state.current;
  if (!c) {
    const x = rng();
    if (x < 0.06) {
      const t = NJ.topics[Math.floor(rng() * NJ.topics.length)];
      state.scope = rng() < 0.5 ? "all" : t.id;
      state.plan = null;
      state.at = when;
      return "scope";
    }
    E.ensurePlan(state, rng);
    E.start(state, rng, when);
    return "start";
  }
  if (c.ans.length === c.i) {
    if (rng() < 0.04) {
      E.abandon(state, rng, when);
      return "leave";
    }
    const q = c.qs[c.i];
    const right = q.opts.findIndex((o) => o.ok);
    const wrong = q.opts.findIndex((o) => !o.ok);
    E.answer(state, rng() < skill ? right : wrong, when);
    return "answer";
  }
  if (!E.next(state, when)) E.finish(state, rng, when);
  return "next";
}

// `clock` gives each step its time; without one, time stands at 1.
function play(state, rng, steps, clock) {
  for (let i = 0; i < steps; i++) step(state, rng, 0.7, clock ? clock() : 1);
  return state;
}

// A record the engine itself could have produced and that read() leaves as it is.
function sound(state, what) {
  const text = M.pack(state);
  const back = M.read(text);
  ok(back, `${what}: packed progress reads back`);
  same(M.pack(back), text, `${what}: packing what was read gives the same text`);
  same(json(back.current), json(state.current), `${what}: the set in progress comes back word for word`);
  const inOrder = (o) => json(Object.keys(o).sort().map((k) => [k, o[k]]));
  same(inOrder(back.facts), inOrder(state.facts), `${what}: fact records come back unchanged`);
  same(json(back.history), json(state.history), `${what}: finished sets come back unchanged`);
  ok(back.done === state.done && back.scope === state.scope && back.at === state.at, `${what}: counters come back unchanged`);
  ok(new Set(state.history.map((e) => e.id)).size === state.history.length, `${what}: every finished set has its own id`);
  if (state.current) ok(!state.history.some((e) => e.id === state.current.id), `${what}: the set in progress is not also filed`);
  // the numbering the engine relies on
  state.history.forEach((e, k) => ok(e.n === state.done - (state.history.length - 1 - k), `${what}: finished sets are numbered in a row up to ${state.done}`));
  if (state.current) ok(state.current.n === state.done + 1, `${what}: the set in progress is the next number`);
  for (const [fid, r] of Object.entries(state.facts)) {
    if (!r.seen) continue;
    ok(r.seen === r.right + r.wrong, `${what}: ${fid} counts add up`);
    ok(r.due === r.last + E.GAP[r.box], `${what}: ${fid} is due a fixed distance after it was last asked`);
    ok(r.last >= 1 && r.last <= state.done + 1, `${what}: ${fid} was last asked in a set that exists`);
  }
}

// The engine keeps working from this record.
function usable(state, rng, what) {
  const s = clone(state);
  let t = Math.max(s.at, ...s.history.map((e) => e.at), 0);
  for (let i = 0; i < 70; i++) step(s, rng, 0.6, ++t);
  sound(s, what + ", then studied further");
}

/* ---------- 1. notes and questions ---------- */
{
  const rng = seeded(101);
  let n = 0;
  for (const f of NJ.facts) {
    for (const kind of E.kinds(f)) {
      for (let i = 0; i < 8; i++) {
        const hint = kind === "tf" && i % 2 ? { truth: i % 4 === 1 } : {};
        const q = E.build(f, kind, rng, hint);
        q.role = E.ROLES[i % E.ROLES.length];
        const note = E.note(q);
        same(json(E.remake(clone(note))), json(q), `${f.id}/${kind}: the question worded again from its note is the same question`);
        n++;
        // a note that has been tampered with gives no question at all
        const bad = [
          { ...note, kind: "nope" },
          { ...note, role: '"><img src=x onerror=alert(1)>' },
          { ...note, fid: "no-such-fact" },
          { ...note, fid: "__proto__" },
          { ...note, keys: note.keys.concat(note.keys[0]) },
          { ...note, keys: note.keys.slice(0, 1) },
          { ...note, keys: note.keys.map((k, j) => (j === 0 ? "<script>alert(1)</script>" : k)) },
          { ...note, keys: "TF" },
          { ...note, keys: null }
        ];
        for (const b of bad) ok(E.remake(b) === null, `${f.id}/${kind}: a tampered note is refused (${json(b).slice(0, 80)})`);
        if (kind === "tf") ok(E.remake({ ...note, shown: "<b>x</b>" }) === null, "a made-up value for a true/false statement is refused");
        // dropping the right answer from the choices is refused too
        if (kind !== "tf") {
          const rightKey = q.opts.find((o) => o.ok).key;
          ok(E.remake({ ...note, keys: note.keys.filter((k) => k !== rightKey).concat("x").slice(0, 4) }) === null || note.keys.length < 2, "choices without the right answer are refused");
        }
      }
    }
  }
  for (const junk of [null, undefined, 3, "x", [], {}, { fid: 5 }]) ok(E.remake(junk) === null, "junk is not a note");
  console.log(`notes: ${n} questions worded again from their notes, each identical to the original`);
}

/* ---------- 2. pack and read ---------- */
{
  let states = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const rng = seeded(seed);
    const s = E.newState();
    let t = 1000;
    for (let i = 0; i < 1700; i++) {
      step(s, rng, 0.35 + 0.1 * seed, t++);
      if (i % 7 === 0) {
        sound(clone(s), `learner ${seed}, step ${i}`);
        states++;
      }
    }
    ok(s.done > 60, `long enough to pass the engine's limit on kept sets (${s.done})`);
  }
  ok(M.starter(E.newState()), "a new record counts as not started");
  const s = E.newState();
  s.lang = "en";
  s.mask = true;
  ok(M.starter(s), "language and the hide-answers switch are not progress");
  s.scope = NJ.topics[2].id;
  ok(!M.starter(s), "a chosen topic is");
  // what stays on the device is not in the text
  const rng = seeded(8);
  const p = play(E.newState(), rng, 60);
  E.ensurePlan(p, rng);
  const packed = JSON.parse(M.pack(p));
  same(json(Object.keys(packed)), json(["v", "scope", "done", "at", "facts", "history", "current"]), "only the synced parts are packed");
  const kept = M.keep(M.read(M.pack(p)), { lang: "en", mask: true, review: { n: 1 }, plan: { n: 9 } });
  ok(kept.lang === "en" && kept.mask === true && kept.review.n === 1 && kept.plan === null, "the device's own settings are put back on a record that was read");
  console.log(`pack/read: ${states} records at every stage of study came back exactly`);
}

/* ---------- 3. text that is not sound progress ---------- */
{
  const rng = seeded(31);
  const base = play(E.newState(), seeded(32), 400);
  const more = seeded(33);
  while (!(base.current && base.current.ans.length >= 3)) step(base, more, 0.6, 2);
  ok(base.current && base.history.length > 5, "the sample record has finished sets and a set in progress");
  const good = JSON.parse(M.pack(base));

  for (const junk of ["", "null", "[]", "{}", "{", '{"v":2,"facts":{},"history":[]}', '{"v":1,"facts":[],"history":[]}', '{"v":1,"facts":{},"history":{}}', 7, null, undefined]) {
    ok(M.read(junk) === null, `not a record: ${String(junk).slice(0, 30)}`);
  }

  const NASTY = ['"><img src=x onerror=alert(1)>', "<script>alert(1)</script>", "__proto__", "constructor", "", " ", "１２", "9".repeat(400)];
  const values = () => {
    const x = rng();
    if (x < 0.12) return NASTY[Math.floor(rng() * NASTY.length)];
    if (x < 0.2) return null;
    if (x < 0.3) return -1;
    if (x < 0.4) return 1e308;
    if (x < 0.45) return NaN;
    if (x < 0.5) return 1.5;
    if (x < 0.6) return [];
    if (x < 0.68) return {};
    if (x < 0.75) return true;
    if (x < 0.82) return [NASTY[0], { n: NASTY[1] }];
    if (x < 0.9) return { fid: NASTY[0], kind: NASTY[1], pick: NASTY[0], n: NASTY[0], items: [NASTY[0]] };
    return Math.floor(rng() * 2000) - 5;
  };
  // every place in the record where a value sits
  function places(o, path, out) {
    if (o && typeof o === "object") {
      for (const k of Object.keys(o)) {
        out.push([o, k]);
        places(o[k], path.concat(k), out);
      }
    }
    return out;
  }
  // nothing but known words and whole numbers comes out of read()
  const topicIds = new Set(["all", ...NJ.topics.map((t) => t.id)]);
  function clean(s, what) {
    same(M.pack(M.read(M.pack(s))), M.pack(s), `${what}: what read() returns is a record in its settled form`);
    ok(topicIds.has(s.scope), `${what}: topic is a real topic`);
    ok(Number.isSafeInteger(s.done) && s.done >= 0, `${what}: set count is a whole number`);
    for (const e of s.history) {
      ok(Number.isSafeInteger(e.n) && Number.isSafeInteger(e.score) && Number.isSafeInteger(e.total) && typeof e.at === "number", `${what}: a finished set's numbers are numbers`);
      ok(e.total === e.items.length && e.total >= 1 && e.total <= 10 && e.score <= e.total, `${what}: a finished set's score fits its answers`);
      ok(typeof e.partial === "boolean" && topicIds.has(e.scope), `${what}: a finished set's flags are sound`);
    }
    ok(typeof s.at === "number" && s.at >= 0, `${what}: the time of last study is a time`);
    ok(s.history.every((e) => /^[a-z0-9]{4,24}$/.test(e.id)) && new Set(s.history.map((e) => e.id)).size === s.history.length, `${what}: finished sets have ids of their own`);
    if (s.current) {
      const c = s.current;
      ok(c.n === s.done + 1 && Number.isSafeInteger(c.i), `${what}: set in progress is numbered`);
      ok(/^[a-z0-9]{4,24}$/.test(c.id) && typeof c.at === "number" && c.at >= 0 && !s.history.some((e) => e.id === c.id), `${what}: set in progress has an id of its own and a time`);
      for (const q of c.qs) {
        ok(NJ.byId[q.fid] && E.ROLES.includes(q.role) && E.kinds(NJ.byId[q.fid]).includes(q.kind), `${what}: question is one this fact has`);
        same(json(E.remake(E.note(q))), json(q), `${what}: question is worded from the fact bank`);
      }
      c.ans.forEach((a, j) => ok(a.fid === c.qs[j].fid && a.ok === !!c.qs[j].opts[a.pick].ok, `${what}: an answer is graded by its question`));
    }
    for (const [fid, r] of Object.entries(s.facts)) {
      ok(NJ.byId[fid], `${what}: fact exists`);
      ok([r.seen, r.right, r.wrong, r.box, r.due, r.last].every(Number.isSafeInteger), `${what}: ${fid} holds whole numbers`);
      ok(r.kinds.every((k) => ["ask", "cloze", "tf", "rev"].includes(k)) && r.kinds.length <= 4, `${what}: ${fid} forms are real forms`);
    }
    // no text from outside reaches the record: every string in it is one of the app's own
    // (a set's id is the one exception, and it is held to 4-24 small letters and digits, checked above)
    const text = json({ ...s, lang: 0, history: s.history.map((e) => ({ ...e, id: 0 })), current: s.current && { ...s.current, id: 0 } });
    for (const n of NASTY.filter((x) => x.length > 3)) ok(!text.includes(n), `${what}: outside text was not let in`);
  }

  let read = 0;
  let refused = 0;
  for (let round = 0; round < 6000; round++) {
    const o = clone(good);
    const all = places(o, [], []);
    const hits = 1 + Math.floor(rng() * 4);
    for (let h = 0; h < hits; h++) {
      const [parent, key] = all[Math.floor(rng() * all.length)];
      const x = rng();
      if (x < 0.15) delete parent[key];
      else if (x < 0.25 && Array.isArray(parent)) parent.push(values(), values());
      else parent[key] = values();
    }
    let s;
    assert.doesNotThrow(() => (s = M.read(JSON.stringify(o))), "read() never throws");
    checks++;
    if (s === null) {
      refused++;
      continue;
    }
    read++;
    clean(s, `damaged record ${round}`);
    if (round % 60 === 0) usable(s, rng, `damaged record ${round}`);
  }
  ok(read > 3000, `most damaged records are still readable in part (${read} read, ${refused} refused)`);

  // aimed attempts: markup or wrong types where the page would print a value
  const aim = (change) => {
    const o = clone(good);
    change(o);
    const s = M.read(JSON.stringify(o));
    if (s) clean(s, "aimed");
    return s;
  };
  const evil = NASTY[0];
  ok(aim((o) => (o.current.qs[0].role = evil)).current === null, "a set with a made-up role is not shown");
  ok(aim((o) => (o.current.n = evil)).current.n === base.done + 1, "a set number is always the next number");
  ok(aim((o) => (o.done = evil)).done === good.history.length, "a set count that is not a number is recounted");
  ok(aim((o) => (o.done = 1e15)).done === good.history.length, "an absurd set count is recounted");
  ok(aim((o) => (o.history[0].n = evil)).history[0].n === base.done - good.history.length + 1, "finished sets are numbered here, not by the text");
  ok(aim((o) => (o.history[0].score = evil)).history[0].score === good.history[0].items.filter((i) => i.ok).length, "scores are recounted from the answers");
  ok(aim((o) => (o.scope = evil)).scope === "all", "a made-up topic becomes all topics");
  const someFid = Object.keys(good.facts).find((f) => good.facts[f].seen);
  ok(aim((o) => (o.facts[someFid].box = 9)).facts[someFid] === undefined, "a record with an impossible state is left out");
  ok(aim((o) => (o.facts[someFid].lw = evil)).facts[someFid].lw !== evil, "a made-up wrong value is dropped");
  ok(aim((o) => (o.facts[evil] = o.facts[someFid])).facts[evil] === undefined, "a record for a fact that does not exist is left out");
  ok(aim((o) => (o.current.ans = [{ pick: 99 }])).current === null, "an answer that points at no choice ends the set");
  ok(aim((o) => o.current.qs.push(...new Array(20).fill(o.current.qs[0]))).current === null, "a set with too many questions is not shown");
  ok(aim((o) => (o.current.id = evil)).current.id !== evil, "a set's id is one of ours or made again");
  ok(aim((o) => (o.history[3].id = o.history[2].id)).history.length === good.history.length - 1, "one set is not filed twice");
  ok(aim((o) => (o.current.id = o.history[0].id)).current === null, "a set that is filed is not also in progress");
  ok(aim((o) => (o.at = evil)).at === 0, "a time that is not a time is no time");
  console.log(`hostile text: ${read} damaged records read safely, ${refused} refused outright; none threw, none let outside text through`);
}

/* ---------- 4. merge ---------- */
{
  const packOf = (s) => M.pack(s);
  let cases = 0;
  let alike = 0;
  let differ = 0;

  // the facts a state has answered, and how often
  const seenOf = (s) => Object.fromEntries(Object.entries(s.facts).filter(([, r]) => r.seen).map(([f, r]) => [f, r.seen]));
  const idsOf = (s) => new Set(s.history.map((e) => e.id));

  for (let seed = 1; seed <= 160; seed++) {
    const rng = seeded(seed * 17);
    let t = 5000;
    const clock = () => (t += 1 + Math.floor(rng() * 50));
    // a shared past: sometimes none, sometimes long enough to have lost its early sets
    const past = [0, 0, 5, 40, 200, 700, 1500][seed % 7];
    const base = play(E.newState(), rng, past, clock);

    const A = play(clone(base), rng, Math.floor(rng() * 160), clock);
    const B = play(clone(base), rng, Math.floor(rng() * 160), clock);
    const C = play(clone(seed % 2 ? base : A), rng, Math.floor(rng() * 120), clock);
    const what = `seed ${seed}`;
    for (const s of [base, A, B, C]) sound(s, `${what}: before merging`);

    // a record merged with itself, or with an earlier state of itself, is that record
    same(packOf(M.merge(A, clone(A))), packOf(A), `${what}: a copy merged with itself is unchanged`);
    same(packOf(M.merge(A, clone(base))), packOf(A), `${what}: merging in an earlier state of the same record changes nothing`);
    same(packOf(M.merge(clone(base), A)), packOf(A), `${what}: an earlier state merged with its later self becomes the later one`);

    const m = M.merge(clone(A), clone(B));
    cases++;
    sound(m, `${what}: merged`);

    // either device merging gives the same progress, text for text
    same(packOf(M.merge(clone(B), clone(A))), packOf(m), `${what}: the result does not depend on which device merges`);
    // merging again with something already merged in changes nothing
    same(packOf(M.merge(clone(m), clone(A))), packOf(m), `${what}: merging one of the two in again changes nothing`);
    same(packOf(M.merge(clone(m), clone(B))), packOf(m), `${what}: nor the other`);
    same(packOf(M.merge(clone(B), clone(m))), packOf(m), `${what}: a device that held one of them and takes the result in gets the result`);
    // three copies, paired in different ways
    const three = [M.merge(clone(m), clone(C)), M.merge(clone(A), M.merge(clone(B), clone(C))), M.merge(M.merge(clone(C), clone(A)), clone(B))];
    const open = new Set([A, B, C].filter((s) => s.current).map((s) => s.current.id));
    for (const x of three) {
      sound(x, `${what}: three merged`);
      // each holds every answer of all three...
      for (const s of [A, B, C]) for (const [fid, n] of Object.entries(seenOf(s))) ok(x.facts[fid].seen >= n, `${what}: three merged: ${fid} keeps every answer`);
      // ...and taking any of the three in again changes nothing
      for (const s of [A, B, C]) same(packOf(M.merge(clone(x), clone(s))), packOf(x), `${what}: three merged: one of them merged in again changes nothing`);
    }
    if (three.every((x) => packOf(x) === packOf(three[0]))) alike++;
    else {
      // The pairing can matter in one way only: what became of a set that was
      // in progress (still in progress, or filed as a short set). The answers
      // are the same, and so are all sets that were finished.
      differ++;
      for (const x of three) {
        same(json(seenOf(x)), json(seenOf(three[0])), `${what}: three merged: the same answers however they are paired`);
        const ix = idsOf(x);
        const i0 = idsOf(three[0]);
        for (const id of [...ix].filter((i) => !i0.has(i)).concat([...i0].filter((i) => !ix.has(i)))) ok(open.has(id) || x.history.length === 60, `${what}: three merged: only a set that was in progress can be filed in one pairing and not in another`);
        // and the differing results come together like any other two copies
        same(packOf(M.merge(clone(x), clone(three[0]))), packOf(M.merge(clone(three[0]), clone(x))), `${what}: three merged: differing results merge to one`);
      }
    }

    // nothing answered on either device is lost
    const sa = seenOf(A);
    const sb = seenOf(B);
    for (const fid of new Set([...Object.keys(sa), ...Object.keys(sb)])) {
      ok(m.facts[fid] && m.facts[fid].seen >= Math.max(sa[fid] || 0, sb[fid] || 0), `${what}: ${fid} keeps every answer`);
      const r = m.facts[fid];
      const strong = [A.facts[fid], B.facts[fid]].filter((x) => x && x.seen === r.seen);
      ok(strong.some((x) => x.box === r.box && x.right === r.right), `${what}: ${fid} carries the record of a copy that answered it most`);
      ok(r.box === Math.min(...strong.map((x) => x.box)), `${what}: ${fid}: of equally answered records the weaker result stands`);
    }
    // finished sets: every one from either copy, once
    const ia = idsOf(A);
    const ib = idsOf(B);
    const im = idsOf(m);
    // a set in progress that the merge itself filed as a short set (not one the other copy had finished)
    const filedHere = [A, B].filter((s) => s.current && im.has(s.current.id) && !ia.has(s.current.id) && !ib.has(s.current.id)).length;
    const fresh = (s, other) => s.history.filter((e) => !idsOf(other).has(e.id)).length;
    if (A.done < 60 && B.done < 60) same(m.done, A.done + fresh(B, A) + filedHere, `${what}: sets finished are each counted once`);
    ok(m.done >= Math.max(A.done, B.done), `${what}: the count of finished sets never goes down`);
    for (const id of [...ia, ...ib]) ok(im.has(id) || m.history.length === 60, `${what}: a finished set is kept`);
    for (let i = 1; i < m.history.length; i++) ok(m.history[i].at >= m.history[i - 1].at, `${what}: finished sets are in the order they were done`);
    // the set in progress is one of the two, and the one used last if both had one
    if (m.current) ok([A, B].some((s) => s.current && s.current.id === m.current.id), `${what}: the set in progress is one of the two`);
    if (A.current && B.current && A.current.id !== B.current.id && !ia.has(B.current.id) && !ib.has(A.current.id)) {
      const [ca, cb] = [A.current, B.current];
      if (ca.ans.length && cb.ans.length) {
        const last = ca.at >= cb.at ? ca : cb;
        const other = last === ca ? cb : ca;
        if (ca.at !== cb.at) ok(m.current && m.current.id === last.id, `${what}: of two sets in progress the one used last carries on`);
        ok(im.has(other.id), `${what}: the other is filed as a short set`);
      } else if (ca.ans.length || cb.ans.length) {
        ok(m.current && m.current.id === (ca.ans.length ? ca : cb).id, `${what}: a set with answers carries on rather than one only drawn`);
      }
    }
    // the topic chosen last stands
    if (A.at !== B.at) same(m.scope, A.at > B.at ? A.scope : B.scope, `${what}: the topic of the copy studied last stands`);
    // language and the like stay as they were on this device
    ok(m.lang === A.lang && m.mask === A.mask && m.plan === null, `${what}: the device's own settings are untouched`);
    if (seed % 8 === 0) usable(m, rng, `${what}: merged`);
  }

  // --- particular cases
  const rng = seeded(404);
  let t = 100;
  const clock = () => ++t;
  const answerSome = (s, from, to, right = true) => {
    for (let i = from; i < to; i++) {
      const q = s.current.qs[s.current.i];
      E.answer(s, q.opts.findIndex((o) => !!o.ok === right), clock());
      if (i < s.current.qs.length - 1 || true) E.next(s, clock());
    }
  };

  // one set, continued on another device: no second copy of it appears
  {
    const a = E.newState();
    E.start(a, rng, clock());
    answerSome(a, 0, 4);
    const b = clone(a); // the other device picks the set up at question 5
    answerSome(b, 4, 7);
    a.scope = NJ.topics[0].id; // meanwhile a change on the first device, which now holds the older copy of the set
    a.at = clock();
    const m = M.merge(a, b);
    ok(m.current && m.current.ans.length === 7 && m.done === 0 && m.history.length === 0, "a set taken further elsewhere continues from where it got to");
    same(m.scope, NJ.topics[0].id, "and the later change made here stands");
    // ...and once it was finished there, it is not offered again here
    answerSome(b, 7, 9);
    E.answer(b, 0, clock());
    E.next(b, clock());
    E.finish(b, rng, clock());
    const m2 = M.merge(a, b);
    ok(m2.current === null && m2.done === 1 && m2.history.length === 1 && m2.history[0].total === 10, "a set finished elsewhere is not offered again, and is counted once");
  }

  // two different sets in progress: the one used last carries on, the other is filed and its misses return
  {
    const base = play(E.newState(), seeded(5), 300, clock);
    while (base.current) step(base, rng, 1, clock());
    const a = clone(base);
    const b = clone(base);
    E.ensurePlan(a, seeded(1));
    E.start(a, seeded(1), clock());
    E.ensurePlan(b, seeded(2));
    E.start(b, seeded(2), clock());
    ok(json(a.current.qs) !== json(b.current.qs), "the two devices drew different sets");
    const missed = b.current.qs[0].fid;
    E.answer(b, b.current.qs[0].opts.findIndex((o) => !o.ok), clock());
    E.next(b, clock());
    E.answer(a, a.current.qs[0].opts.findIndex((o) => o.ok), clock()); // the first device is the one in use now
    const m = M.merge(a, b);
    ok(m.current.id === a.current.id && m.current.n === base.done + 2, "the set used last carries on, as the next number");
    ok(m.done === base.done + 1 && m.history.at(-1).partial && m.history.at(-1).total === 1 && m.history.at(-1).id === b.current.id, "the other device's set is filed as a short set");
    ok(m.facts[missed].box === 0 && m.facts[missed].due <= m.done + 1, "what was missed in it is due again straight away");
    same(M.pack(M.merge(b, a)), M.pack(m), "the other device comes to the same result");
    // the other device, not knowing, goes on with its set and merges later: its further answers still count
    const b2 = clone(b);
    const again = b2.current.qs[b2.current.i].fid;
    E.answer(b2, b2.current.qs[b2.current.i].opts.findIndex((o) => !o.ok), clock());
    const m3 = M.merge(b2, m);
    ok(m3.facts[again].seen >= b2.facts[again].seen && m3.facts[again].box === 0, "an answer given after the set was filed elsewhere is kept");
    ok(m3.history.filter((e) => e.id === b.current.id).length === 1, "and its set is still filed only once");
    usable(m3, rng, "two sets in progress, merged");
  }

  // a set drawn but never answered does not come back after study elsewhere
  {
    const a = play(E.newState(), seeded(6), 100, clock);
    while (a.current) step(a, rng, 1, clock());
    const b = clone(a);
    E.ensurePlan(a, seeded(3));
    E.start(a, seeded(3), clock()); // drawn here, left untouched
    play(b, seeded(4), 30, clock); // study goes on over there
    const m = M.merge(a, b);
    ok(!m.current || m.current.id !== a.current.id, "an untouched set gives way to later study on the other device");
  }

  // a set left early on one device and finished on another is filed once, as finished
  {
    const a = E.newState();
    E.start(a, rng, clock());
    answerSome(a, 0, 3);
    const b = clone(a);
    E.abandon(a, rng, clock()); // left early here: filed with 3 answers
    answerSome(b, 3, 10);
    E.finish(b, rng, clock()); // finished there
    const m = M.merge(a, b);
    ok(m.done === 1 && m.history.length === 1 && m.history[0].total === 10 && !m.history[0].partial, "the fuller filing of one set stands");
    same(M.pack(M.merge(b, a)), M.pack(m), "whichever device merges");
  }

  // two devices that never met: everything from both, sets counted once each
  {
    const a = play(E.newState(), seeded(71), 500, clock);
    const b = play(E.newState(), seeded(72), 380, clock);
    const m = M.merge(a, b);
    const filed = a.current && b.current && [a, b].some((s) => m.history.some((e) => e.id === s.current.id)) ? 1 : 0;
    same(m.done, a.done + b.done + filed, "sets from two unrelated copies are all counted");
    const both = new Set([...Object.keys(a.facts), ...Object.keys(b.facts)].filter((f) => (a.facts[f] && a.facts[f].seen) || (b.facts[f] && b.facts[f].seen)));
    same(Object.values(m.facts).filter((r) => r.seen).length, both.size, "every fact either copy has seen is seen in the merged record");
    usable(m, rng, "unrelated copies merged");
  }

  // records from before sets had ids and times still merge soundly
  {
    const strip = (s) => {
      const o = clone(s);
      delete o.at;
      o.history.forEach((e) => delete e.id);
      if (o.current) {
        delete o.current.id;
        delete o.current.at;
      }
      return o;
    };
    const base = strip(play(E.newState(), seeded(81), 260, clock));
    const a = play(clone(base), seeded(82), 90, clock);
    const b = play(clone(base), seeded(83), 70, clock);
    const m = M.merge(a, b);
    sound(M.read(M.pack(m)), "older records merged");
    same(M.pack(M.merge(b, a)), M.pack(m), "older records: either order");
    same(M.pack(M.merge(m, a)), M.pack(m), "older records: merging in again changes nothing");
    // the same as merging the two after each has been given its ids
    const na = M.keep(M.read(M.pack(a)), a);
    const nb = M.keep(M.read(M.pack(b)), b);
    same(M.pack(m), M.pack(M.merge(na, nb)), "older records: merged as if their sets had carried ids all along");
    const shared = na.history.filter((e) => nb.history.some((x) => x.id === e.id)).length;
    ok(shared >= base.history.length && m.history.length === new Set(m.history.map((e) => e.id)).size, `older records: the ${shared} shared sets are recognised and kept once`);
  }
  ok(alike > differ * 5, `three copies usually come to the very same progress however they are paired (${alike} against ${differ})`);
  console.log(`merge: ${cases} pairs of copies changed apart were brought together; no answer lost; the same result whichever device merges, however often`);
  console.log(`       three copies: ${alike} cases identical however paired, ${differ} differing only in what became of a set in progress`);
}

/* ---------- 5. several devices and one saved copy ---------- */
{
  const UID = "u_one";
  let longest = 0;
  let runs = 0;
  let merges = 0;
  let saves = 0;

  function simulate(seed, { devices, steps, resets = false, deletes = false, tally = 24 }) {
    M.TALLY = tally;
    let loads = 0;
    const rng = seeded(seed);
    let now = 1_000_000;
    let ids = 0;
    const versions = [null]; // every document the store has held, in order
    const store = () => versions[versions.length - 1];
    const most = {}; // per fact, the most answers any device has ever held
    const note = (dev) => {
      for (const [fid, r] of Object.entries(dev.rep.state.facts)) if (r.seen > (most[fid] || 0)) most[fid] = r.seen;
    };

    const devs = [];
    for (let i = 0; i < devices; i++) {
      const dev = { rep: { state: E.newState(), meta: null }, writer: "w" + i, flight: null, seenAt: 0 };
      // some devices already hold progress of their own before they ever sync
      if (rng() < 0.5) play(dev.rep.state, rng, Math.floor(rng() * 120), () => ++now);
      devs.push(dev);
      note(dev);
    }

    function parse(v) {
      if (!v) return null;
      const doc = M.parse(M.key("Xavier"), v);
      ok(!doc.bad, "a document this app wrote is one it accepts");
      return doc;
    }

    // a device looks at the saved copy (some version it has not gone back behind)
    function see(dev, latest) {
      if (dev.flight) return;
      const at = latest ? versions.length - 1 : Math.max(dev.seenAt, versions.length - 1 - (rng() < 0.3 ? Math.floor(rng() * 3) : 0));
      dev.seenAt = at;
      const doc = parse(versions[at]);
      for (let guard = 0; guard < 6; guard++) {
        const act = M.decide(dev.rep, doc, UID);
        if (act === "none" || act === "stop") return;
        if (act === "gone") {
          dev.rep = { state: E.newState(), meta: null };
          return;
        }
        if (act === "take") {
          dev.rep = M.take(dev.rep, doc, M.read(doc.text), UID);
        } else if (act === "join") {
          merges++;
          dev.rep = M.join(dev.rep, doc, M.read(doc.text), UID);
          sound(dev.rep.state, `run ${seed}: after a merge`);
        } else if (act === "push") {
          dev.flight = M.revise(dev.rep, doc, UID, "Xavier", dev.writer, ++now, "r" + (++ids).toString(36).padStart(4, "0"));
          return;
        }
        note(dev);
      }
      assert.fail("a device kept deciding without settling");
    }

    // its save arrives
    function land(dev) {
      if (!dev.flight) return;
      versions.push(clone(dev.flight.doc));
      dev.rep = { state: dev.rep.state, meta: dev.flight.meta };
      dev.flight = null;
      saves++;
    }

    let epochChanged = false;
    for (let i = 0; i < steps; i++) {
      const dev = devs[Math.floor(rng() * devs.length)];
      const x = rng();
      if (x < 0.5) {
        step(dev.rep.state, rng, 0.65, ++now);
        note(dev);
      } else if (x < 0.55 && !dev.flight) {
        dev.writer = "p" + ++loads; // the page is loaded afresh: a new entry in the tally from here on
      } else if (x < 0.8) see(dev, false);
      else if (x < 0.97) land(dev);
      else if (resets && x < 0.985 && !dev.flight) {
        // clear this name's progress, everywhere
        const keep = dev.rep.state.lang;
        dev.rep = { state: E.newState(), meta: M.cleared(dev.rep, parse(store()), UID, ++now) };
        dev.rep.state.lang = keep;
        epochChanged = true;
        for (const k of Object.keys(most)) delete most[k];
      } else if (deletes && x >= 0.985 && !dev.flight) {
        // delete the name, everywhere (the device that does it forgets it at once)
        versions.push(M.tomb(dev.rep, parse(store()), UID, "Xavier", ++now, "t" + (++ids).toString(36).padStart(4, "0")));
        dev.rep = { state: E.newState(), meta: null };
        epochChanged = true;
        for (const k of Object.keys(most)) delete most[k];
      }
    }

    // everything in flight arrives and everyone looks until nothing changes
    for (let round = 0; round < 40; round++) {
      let busy = false;
      for (const dev of devs) {
        if (dev.flight) {
          land(dev);
          busy = true;
        }
        const before = json(dev.rep);
        see(dev, true);
        if (dev.flight || json(dev.rep) !== before) busy = true;
      }
      if (!busy) break;
      ok(round < 39, `run ${seed}: the devices settle`);
    }

    // all in step with the saved copy and with each other
    const doc = parse(store());
    if (doc && !doc.gone) {
      ok(Object.keys(doc.vv).length <= tally + devices, `run ${seed}: the tally stays short (${Object.keys(doc.vv).length} entries after ${loads} page loads)`);
      longest = Math.max(longest, Object.keys(doc.vv).length);
    }
    const live = devs.filter((d) => !M.starter(d.rep.state));
    if (doc && !doc.gone) {
      for (const dev of devs) {
        // a device with nothing of its own takes the saved copy; one with progress is in step with it
        same(M.pack(dev.rep.state), M.pack(M.read(doc.text)), `run ${seed}: every device ends with the saved progress`);
        same(M.decide(dev.rep, doc, UID), "none", `run ${seed}: and has nothing left to do`);
      }
      const final = M.read(doc.text);
      sound(final, `run ${seed}: the saved copy`);
      if (!epochChanged) {
        for (const [fid, n] of Object.entries(most)) ok(final.facts[fid] && final.facts[fid].seen >= n, `run ${seed}: ${fid} lost no answers (${final.facts[fid] && final.facts[fid].seen} of ${n})`);
      }
      if (seed % 5 === 0) usable(final, rng, `run ${seed}: the saved copy`);
    } else {
      // nothing saved, or the name was deleted: no device still holds progress it thinks is saved
      ok(live.length === 0 || !doc, `run ${seed}: after a delete no device keeps the old progress`);
      if (!doc) ok(live.length === 0, `run ${seed}: progress is not left unsaved`);
    }
    runs++;
  }

  for (let seed = 1; seed <= 220; seed++) simulate(seed, { devices: 2 + (seed % 3), steps: 300 + (seed % 7) * 120, tally: seed % 2 ? 24 : 3 });
  const plain = runs;
  for (let seed = 1000; seed <= 1120; seed++) simulate(seed, { devices: 2 + (seed % 3), steps: 400, resets: true, tally: seed % 3 ? 24 : 4 });
  for (let seed = 2000; seed <= 2120; seed++) simulate(seed, { devices: 2 + (seed % 3), steps: 400, resets: seed % 2 === 0, deletes: true, tally: seed % 3 ? 24 : 4 });
  M.TALLY = 24;
  ok(longest <= 28, `no tally grew long (${longest})`);
  console.log(`devices: ${runs} runs of 2-4 devices saving in any order (${plain} plain, the rest with clearing and deleting); ${saves} saves, ${merges} merges; every run ended with all devices on the same progress; the longest tally had ${longest} entries`);
}

/* ---------- names and documents ---------- */
{
  same(M.key("Xavier"), M.key("xavier"), "capitals do not make a different name");
  same(M.key("Ｘａｖｉｅｒ"), M.key("Xavier"), "nor do full-width letters");
  ok(M.key("Xavier") !== M.key("Xavier 2"), "different names have different places");
  same(M.key("Xavier"), "n786176696572", "a name's place is its letters in hex");
  for (const name of ["小文", "Sam", "a b", "🚗".repeat(24), "ﷺ".repeat(24), "İİİİ", "x".repeat(24), "张".repeat(24)]) {
    const key = M.key(M.clean(name));
    ok(/^[a-z0-9-]{2,200}$/.test(key), `the place for ${name.slice(0, 6)} uses only safe characters and fits (${key.length})`);
  }
  same(M.clean("  a   b  "), "a b", "names are tidied");
  same(Array.from(M.clean("x".repeat(99))).length, 24, "and cut to length");

  const good = { v: 1, name: "Xavier", epoch: 0, vv: { w1: 2 }, rid: "r001", at: 5, state: M.pack(E.newState()) };
  const key = M.key("Xavier");
  ok(!M.parse(key, good).bad && M.parse(key, good).text === good.state, "a sound document is accepted");
  ok(!M.parse(key, { ...good, gone: true, state: undefined }).bad, "so is a note that the name was deleted");
  const bads = [null, [], "x", { ...good, v: 2 }, { ...good, name: "Someone else" }, { ...good, name: "" }, { ...good, name: 5 }, { ...good, epoch: -1 }, { ...good, epoch: "1" }, { ...good, rid: "<b>" }, { ...good, rid: "" }, { ...good, vv: null }, { ...good, vv: { "<x>": 1 } }, { ...good, vv: { w1: 0 } }, { ...good, vv: { w1: "2" } }, { ...good, state: 5 }, { ...good, state: undefined }];
  for (const b of bads) ok(M.parse(key, b).bad, `not a document of ours: ${json(b).slice(0, 60)}`);
  ok(M.parse(key, { ...good, v: 2 }).newer, "a document from a later version is recognised as such");
  ok(M.parse(M.key("Other"), good).bad, "a document filed under another name's place is refused");

  ok(M.covers({ a: 2, b: 1 }, { a: 2 }) && M.covers({ a: 2 }, {}) && !M.covers({ a: 1 }, { a: 2 }) && !M.covers({ a: 5 }, { b: 1 }), "tallies compare as they should");
  same(json(M.top({ a: 1, b: 3 }, { a: 2, c: 1 })), json({ a: 2, b: 3, c: 1 }), "the larger count wins in a combined tally");
}

console.log(`\n${checks} checks passed`);
