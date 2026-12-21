// Loads the browser scripts into Node, in the same order index.html does.
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export function loadApp(extra = []) {
  const data = readdirSync(join(root, "js/data"))
    .filter((f) => f.endsWith(".js"))
    .sort()
    .map((f) => "js/data/" + f);
  for (const file of ["js/core.js", ...data, "js/engine.js", ...extra]) {
    vm.runInThisContext(readFileSync(join(root, file), "utf8"), { filename: file });
  }
  return globalThis.NJ;
}

// Small seeded generator so every run of the tests is repeatable.
export function seeded(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export { root };
