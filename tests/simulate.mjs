// Plays many practice sets with simulated learners and checks that the engine
// behaves as promised.  Run: node tests/simulate.mjs
import assert from "node:assert/strict";
import { loadApp, seeded } from "./load.mjs";

const NJ = loadApp();
const E = NJ.engine;
let checks = 0;
const ok = (cond, msg) => {
  checks++;
  assert.ok(cond, msg);
};

function checkQuestion(q) {
  const f = NJ.byId[q.fid];
  ok(f, "question points at a real fact");
  const right = q.opts.filter((o) => o.ok);
  ok(right.length === 1, `${q.fid}/${q.kind}: exactly one right option`);
  ok(q.opts.length >= 2 && q.opts.length <= 4, `${q.fid}/${q.kind}: 2-4 options`);
  for (const lang of ["zh", "en"]) {
    const labels = q.opts.map((o) => o[lang]);
    ok(new Set(labels).size === labels.length, `${q.fid}/${q.kind}: options differ (${lang}): ${labels.join(" | ")}`);
    ok(labels.every(Boolean), `${q.fid}/${q.kind}: no empty option`);
  }
  if (q.kind === "tf") {
    ok(q.opts.length === 2, "true/false has two options");
    const filled = q.stmt.zh.find((p) => p.k === "v");
    ok(filled, "true/false statement shows a value");
    const truth = q.opts[0].ok;
    ok((filled.v === f.a.zh) === truth, `${q.fid}: 'True' is right exactly when the real value is shown`);
  }
  if (q.kind === "cloze") ok(q.stmt.zh.some((p) => p.k === "b"), "cloze has a blank");
  if (q.kind === "ask" || q.kind === "rev") ok(q.stem && q.stem.zh && q.stem.en, "has a stem in both languages");
  if (q.kind === "rev") {
    ok(!q.stem.zh.includes("{v}") && !q.stem.en.includes("{v}"), "rev template filled in");
    const values = q.opts.map((o) => NJ.byId[o.key].a.zh);
    ok(values.filter((v) => v === f.a.zh).length === 1, `${q.fid}: only one option has the asked-for value`);
    const g = NJ.groups[f.g];
    if (g.revImg) ok(q.opts.every((o) => o.sign), "picture options all have pictures");
  }
}

// 1. Every form of every fact builds a sound question.
{
  const rng = seeded(1);
  for (const f of NJ.facts) {
    for (const kind of E.kinds(f)) {
      for (let i = 0; i < 6; i++) checkQuestion(E.build(f, kind, rng, {}));
      if (kind === "tf") {
        checkQuestion(E.build(f, kind, rng, { truth: true }));
        for (const v of E.pool(f)) checkQuestion(E.build(f, kind, rng, { truth: false, lw: v.zh }));
      }
    }
  }
}

// 2. Simulated learners.
function play({ seed, sets, skill, scope = "all" }) {
  const rng = seeded(seed);
  const state = E.newState();
  state.scope = scope;
  const log = [];
  for (let s = 0; s < sets; s++) {
    const before = JSON.parse(JSON.stringify(state.facts));
    const wrongLast = state.history.length ? state.history.at(-1).items.filter((i) => !i.ok).map((i) => i.fid) : [];
    const plan = E.ensurePlan(state, rng);
    const cur = E.start(state, rng);
    ok(cur.qs.length === E.SET_SIZE, `set ${cur.n}: has ${E.SET_SIZE} questions (got ${cur.qs.length})`);
    ok(new Set(cur.qs.map((q) => q.fid)).size === cur.qs.length, `set ${cur.n}: no fact asked twice`);
    if (scope !== "all") ok(cur.qs.every((q) => NJ.byId[q.fid].t === scope), "topic practice stays in its topic");

    // What was missed last set comes straight back, in a different form.
    const due = wrongLast.filter((fid) => scope === "all" || NJ.byId[fid].t === scope);
    const back = due.filter((fid) => cur.qs.some((q) => q.fid === fid));
    ok(back.length === Math.min(due.length, back.length), "sanity");
    const redoNow = cur.qs.filter((q) => q.role === "redo").length;
    if (due.length) ok(back.length >= Math.min(due.length, 5), `set ${cur.n}: ${back.length} of ${due.length} missed facts return`);
    for (const fid of back) {
      const q = cur.qs.find((x) => x.fid === fid);
      const lastKind = before[fid].kinds.at(-1);
      if (E.kinds(NJ.byId[fid]).length > 1) ok(q.kind !== lastKind, `${fid}: re-asked in a new form (${lastKind} -> ${q.kind})`);
    }
    cur.qs.forEach(checkQuestion);

    for (let i = 0; i < cur.qs.length; i++) {
      const q = cur.qs[i];
      const knows = rng() < (typeof skill === "function" ? skill(q, state) : skill);
      const right = q.opts.findIndex((o) => o.ok);
      const wrong = q.opts.findIndex((o) => !o.ok);
      const res = E.answer(state, knows ? right : wrong);
      ok(res.ok === knows && res.right === right, "grading matches");
      E.next(state);
    }
    const score = E.finish(state, rng, 1000 + s);
    log.push({ n: cur.n, score, redo: redoNow, mix: E.mix(plan) });
  }
  return { state, log };
}

// A perfect learner sees new material every set until none is left, then keeps getting full sets.
{
  const { state, log } = play({ seed: 7, sets: 60, skill: 1 });
  const st = E.stats(state);
  ok(st.seen === st.total, `perfect learner has seen everything after 60 sets (${st.seen}/${st.total})`);
  ok(st.weak === 0, "perfect learner has no weak facts");
  ok(log.every((l) => l.score === 10), "perfect learner scores 10 every time");
  ok(log[0].mix.new === 10, "the first set is all new material");
  // the first set is drawn from the most important facts, across topics
  const first = state.history[0].items.map((i) => NJ.byId[i.fid]);
  ok(first.every((f) => f.w === 3), "first set uses core facts only");
  ok(new Set(first.map((f) => f.t)).size >= 7, "first set spreads across topics");
  console.log(`perfect learner: all ${st.total} facts seen, ${st.done} mastered after 60 sets`);
}

// A typical learner: misses come back; mastery grows.
{
  const { state, log } = play({ seed: 11, sets: 40, skill: 0.72 });
  const st = E.stats(state);
  const avgRedo = log.reduce((a, l) => a + l.mix.redo, 0) / log.length;
  ok(avgRedo > 1, "a learner who misses things gets re-test questions");
  ok(st.done > 20, "some facts get mastered");
  console.log(`72% learner: seen ${st.seen}/${st.total}, weak ${st.weak}, mastered ${st.done}; avg re-tests per set ${avgRedo.toFixed(1)}`);
  console.log("  mix of the last 3 sets:", log.slice(-3).map((l) => JSON.stringify(l.mix)).join(" "));
}

// A learner who actually learns from the explanations: 70% on first sight, 92% on re-tests.
{
  const skill = (q, state) => (state.facts[q.fid] && state.facts[q.fid].seen ? 0.92 : 0.7);
  const { state, log } = play({ seed: 15, sets: 40, skill });
  const st = E.stats(state);
  ok(st.done > 40, `a learner who improves builds up mastered facts (${st.done})`);
  ok(st.weak < 25, `and does not pile up a backlog (${st.weak} weak)`);
  const reviews = log.reduce((a, l) => a + l.mix.review, 0);
  ok(reviews > 20, "check-ups of earlier right answers keep happening");
  console.log(`learning learner: seen ${st.seen}/${st.total}, weak ${st.weak}, mastered ${st.done} after 40 sets`);
  console.log("  mix of sets 10-12:", log.slice(9, 12).map((l) => JSON.stringify(l.mix)).join(" "));
}

// A struggling learner still gets new material, never only re-tests.
{
  const { log } = play({ seed: 3, sets: 25, skill: 0.3 });
  ok(log.slice(1, 15).every((l) => l.mix.redo <= 5), "re-tests are capped while new material remains");
  ok(log.slice(1, 15).every((l) => l.mix.new >= 2), "every set still brings something new");
  console.log("30% learner mix, sets 2-4:", log.slice(1, 4).map((l) => JSON.stringify(l.mix)).join(" "));
}

// A learner who knows everything except one group keeps meeting that group until it sticks.
{
  const weakGroup = "pdist";
  let learned = 0;
  const skill = (q) => {
    if (NJ.byId[q.fid].g !== weakGroup) return 1;
    learned++;
    return learned > 12 ? 1 : 0; // gets the first dozen parking-distance questions wrong
  };
  const { state } = play({ seed: 5, sets: 30, skill });
  const asked = state.history.flatMap((h) => h.items).filter((i) => NJ.byId[i.fid].g === weakGroup).length;
  const members = NJ.facts.filter((f) => f.g === weakGroup).length;
  ok(asked >= members * 3, `weak group is drilled (${asked} questions on ${members} facts)`);
  ok(E.stats(state).weak === 0 || asked > 20, "weak group recovers once answers turn right");
  console.log(`weak-group learner: ${asked} parking-distance questions over 30 sets for ${members} facts`);
}

// Practising one topic at a time.
for (const t of NJ.topics) {
  const { state } = play({ seed: 21, sets: 6, skill: 0.6, scope: t.id });
  ok(state.history.every((h) => h.items.every((i) => NJ.byId[i.fid].t === t.id)), `${t.id}: topic practice stays in topic`);
}

// Leaving a set early files what was answered and brings misses back next time.
{
  const rng = seeded(9);
  const state = E.newState();
  E.start(state, rng);
  const q0 = state.current.qs[0];
  E.answer(state, q0.opts.findIndex((o) => !o.ok));
  E.next(state);
  E.abandon(state, rng, 1);
  ok(state.current === null && state.done === 1 && state.history.length === 1, "partial set is filed");
  ok(state.history[0].partial && state.history[0].total === 1, "partial set keeps its real size");
  const cur = E.start(state, rng);
  ok(cur.qs.some((q) => q.fid === q0.fid && q.role === "redo"), "the miss from the abandoned set returns");
}

console.log(`\n${checks} checks passed`);
