// Checks that the page, the offline file list and the files on disk agree,
// and that every piece of interface text exists in both languages.
// Run: node tests/files.mjs
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";
import { root } from "./load.mjs";
import { langPages } from "../tools/lang-pages.mjs";

const problems = [];
const bad = (msg) => problems.push(msg);
const read = (f) => readFileSync(join(root, f), "utf8");

// --- the stylesheet and scripts index.html loads, each with its ?v= number
const html = read("index.html");
const assets = [...html.matchAll(/(?:href|src)="((?:css|js)\/[^"?]+)(?:\?v=([^"]*))?"/g)].map((m) => ({ file: m[1], v: m[2] }));
const versions = new Set(assets.map((a) => a.v));
if (versions.size !== 1 || versions.has(undefined)) {
  bad(`index.html: every stylesheet and script needs the same ?v= number; found ${[...versions].join(", ")}`);
}
const pageV = [...versions][0];
for (const a of assets) if (!existsSync(join(root, a.file))) bad(`index.html loads ${a.file}, which does not exist`);

// every data file is loaded, in order
const dataFiles = readdirSync(join(root, "js/data")).filter((f) => f.endsWith(".js")).sort().map((f) => "js/data/" + f);
const loadedData = assets.map((a) => a.file).filter((f) => f.startsWith("js/data/"));
if (JSON.stringify(dataFiles) !== JSON.stringify(loadedData)) bad("index.html: the js/data files it loads differ from the files in js/data");

// --- the offline list in sw.js
const sw = vm.runInNewContext(read("sw.js") + "\n;({ V, CACHE, FILES })", { self: { addEventListener() {} } });
if (sw.V !== pageV) bad(`sw.js has V = "${sw.V}" but index.html uses ?v=${pageV}: raise them together`);
if (sw.CACHE !== "njdt-" + sw.V) bad("sw.js: the cache name should carry the version");
for (const f of sw.FILES) {
  const path = f.split("?")[0];
  if (path !== "./" && !existsSync(join(root, path))) bad(`sw.js lists ${f}, which does not exist`);
}
for (const a of assets) {
  const want = `${a.file}?v=${a.v}`;
  if (!sw.FILES.includes(want)) bad(`sw.js does not list ${want}, so it would be missing offline`);
}
for (const must of ["./", "EN/", "CN/", "index.html", "manifest.webmanifest", "fonts/overpass-latin-wght-normal.woff2"]) {
  if (!sw.FILES.includes(must)) bad(`sw.js does not list ${must}`);
}

// --- the two fixed-language pages are exactly what tools/lang-pages.mjs makes from index.html
for (const [file, want] of Object.entries(langPages())) {
  if (!existsSync(join(root, file))) bad(`${file} is missing: run node tools/lang-pages.mjs`);
  else if (read(file) !== want) bad(`${file} is out of step with index.html: run node tools/lang-pages.mjs`);
}
if (!existsSync(join(root, "404.html"))) bad("404.html is missing: …/en and …/cn would not be sent on to …/EN/ and …/CN/");

// --- interface text: same keys in both languages, and every key the interface asks for exists
globalThis.NJ = globalThis.NJ || {};
vm.runInThisContext(read("js/i18n.js"), { filename: "js/i18n.js" });
const zh = Object.keys(globalThis.NJ.text.zh);
const en = Object.keys(globalThis.NJ.text.en);
for (const k of zh) if (!en.includes(k)) bad(`text "${k}" has no English`);
for (const k of en) if (!zh.includes(k)) bad(`text "${k}" has no Chinese`);
const app = read("js/app.js");
const used = new Set([...app.matchAll(/\bt\("([a-z0-9.-]+)"/gi)].map((m) => m[1]).filter((k) => !k.endsWith(".")));
for (const k of used) if (!zh.includes(k)) bad(`js/app.js asks for text "${k}", which is not defined`);

// texts asked for by a name put together at run time: one per state of saving
// with an account, and one per place progress can be kept
const composed = ["wait", "late", "sync", "busy", "stop", "none"].flatMap((st) => ["sync." + st, "sync." + st + ".tip"]);
for (const base of ["who.intro", "about.store"]) composed.push(base, base + ".sync", base + ".wait");
for (const base of ["who.delete.confirm", "about.reset.confirm"]) composed.push(base, base + ".sync");
for (const k of composed) if (!zh.includes(k)) bad(`js/app.js can ask for text "${k}", which is not defined`);

// the scripts depend on each other in this order
const order = ["js/core.js", "js/engine.js", "js/merge.js", "js/sync.js", "js/i18n.js", "js/app.js"].map((f) => assets.findIndex((a) => a.file === f));
if (order.includes(-1) || order.some((n, i) => i && n < order[i - 1])) bad("index.html: core, engine, merge, sync, i18n and app must load in that order");

console.log(`${assets.length} stylesheet and script addresses at ?v=${pageV}; ${sw.FILES.length} files kept for offline use; ${zh.length} interface texts in each language, ${used.size} of them referenced by name`);
if (problems.length) {
  console.error(`\nPROBLEMS (${problems.length}):\n  ` + problems.join("\n  "));
  process.exit(1);
}
console.log("\nfiles OK");
