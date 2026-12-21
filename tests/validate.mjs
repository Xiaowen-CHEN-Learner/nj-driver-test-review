// Checks the fact bank for mistakes in its structure.  Run: node tests/validate.mjs
import { loadApp } from "./load.mjs";

const NJ = loadApp();
const E = NJ.engine;
const problems = [];
const warn = [];
const bad = (id, msg) => problems.push(`${id}: ${msg}`);

const topicIds = new Set(NJ.topics.map((t) => t.id));
const ids = new Set();
const groupTopic = {};

for (const f of NJ.facts) {
  if (ids.has(f.id)) bad(f.id, "duplicate id");
  ids.add(f.id);
  if (!topicIds.has(f.t)) bad(f.id, `unknown topic ${f.t}`);
  if (f.g) {
    if (!NJ.groups[f.g]) bad(f.id, `unknown group ${f.g}`);
    if (groupTopic[f.g] && groupTopic[f.g] !== f.t) bad(f.id, `group ${f.g} spans two topics`);
    groupTopic[f.g] = f.t;
  }
  if (!(f.p > 0)) bad(f.id, "missing page");
  if (![1, 2, 3].includes(f.w)) bad(f.id, "weight must be 1-3");

  for (const lang of ["zh", "en"]) {
    const blanks = f[lang].filter((p) => p.k === "b");
    if (blanks.length !== 1) bad(f.id, `${lang}: needs exactly one [[answer]], has ${blanks.length}`);
    const text = f[lang].map((p) => p.v).join("");
    if (/\[\[|\]\]|\{\{|\}\}/.test(text)) bad(f.id, `${lang}: stray brackets`);
    if (!f.a[lang]) bad(f.id, `${lang}: empty answer`);
  }
  const hz = f.zh.filter((p) => p.k === "h").length;
  const he = f.en.filter((p) => p.k === "h").length;
  if (hz !== he) bad(f.id, `highlight count differs zh ${hz} / en ${he}`);

  for (const d of f.d) {
    if (!d.zh || !d.en) bad(f.id, "empty distractor");
    if (d.zh === f.a.zh || d.en === f.a.en) bad(f.id, `distractor equals the answer: ${d.zh} / ${d.en}`);
  }
  const dz = new Set(f.d.map((d) => d.zh));
  const de = new Set(f.d.map((d) => d.en));
  if (dz.size !== f.d.length || de.size !== f.d.length) bad(f.id, "repeated distractor");

  const pool = E.pool(f);
  if (pool.length < 2) bad(f.id, `only ${pool.length} wrong answer(s) available`);
  const pe = new Set(pool.map((v) => v.en));
  if (pe.size !== pool.length) bad(f.id, "two wrong answers share the same English text");

  const kinds = E.kinds(f);
  if (!kinds.length) bad(f.id, "no question form available");
  if (kinds.length < 2) warn.push(`${f.id}: only one question form (${kinds.join()})`);

  const g = f.g ? NJ.groups[f.g] : null;
  if (g && g.rev && !f.s) bad(f.id, `group ${f.g} has reverse questions but this fact has no subject label`);
  if (g && g.revImg && !f.sign) bad(f.id, `group ${f.g} shows pictures as choices but this fact has no sign`);
  if (g && g.ask && g.nocloze && !f.sign) bad(f.id, "picture question without a picture");
}

for (const [gid, g] of Object.entries(NJ.groups)) {
  if (!groupTopic[gid]) bad(gid, "group has no facts");
  if (!g.zh || !g.en) bad(gid, "group needs a title in both languages");
  if (g.rev && (!g.rev.zh.includes("{v}") || !g.rev.en.includes("{v}"))) bad(gid, "rev template needs {v}");
}

// Every sign key used must be drawable (checked again in the browser test).
const signKeys = [...new Set(NJ.facts.map((f) => f.sign).filter(Boolean))];

const perTopic = NJ.topics.map((t) => {
  const fs = NJ.facts.filter((f) => f.t === t.id);
  return `${t.id.padEnd(6)} ${String(fs.length).padStart(3)}  core ${fs.filter((f) => f.w === 3).length}`;
});

console.log(`${NJ.facts.length} facts, ${Object.keys(NJ.groups).length} groups, ${NJ.topics.length} topics, ${signKeys.length} sign drawings`);
console.log(perTopic.join("\n"));
let forms = 0;
for (const f of NJ.facts) {
  const p = E.pool(f).length;
  for (const k of E.kinds(f)) forms += k === "tf" ? 1 + p : 1;
}
console.log(`distinct question forms: ${forms}`);
if (warn.length) console.log(`\nnotes (${warn.length}):\n  ` + warn.join("\n  "));
if (problems.length) {
  console.error(`\nPROBLEMS (${problems.length}):\n  ` + problems.join("\n  "));
  process.exit(1);
}
console.log("\nfact bank OK");
