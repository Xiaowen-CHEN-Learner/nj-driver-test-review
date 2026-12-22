// Writes the two fixed-language pages, EN/index.html and CN/index.html, from
// index.html.  Run after changing index.html:
//
//   node tools/lang-pages.mjs
//
// Each is the same page as index.html with three differences:
//   - the files it loads sit one folder up (../css, ../js, ...);
//   - <html> says which language this address is tied to, and where the same
//     page in the other language is (js/app.js reads these);
//   - the words shown before the scripts run are in that language.
// tests/files.mjs fails if the two pages on disk are not what this produces.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const PAGES = {
  en: {
    dir: "EN",
    other: "CN",
    htmlLang: "en",
    otherHtmlLang: "zh-Hans",
    description:
      "Review for the New Jersey driver knowledge test: the points to memorize, and practice sets of ten questions in which whatever you miss returns in the next set, asked a different way."
  },
  zh: {
    dir: "CN",
    other: "EN",
    htmlLang: "zh-Hans",
    otherHtmlLang: "en",
    description: "新泽西州驾照笔试复习：必背要点和每组十题的练习，答错的内容会在下一组换一种问法重考。"
  }
};

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

function interfaceText() {
  const sandbox = { NJ: {} };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(readFileSync(join(root, "js/i18n.js"), "utf8"), sandbox, { filename: "js/i18n.js" });
  return sandbox.NJ.text;
}

export function langPage(html, lang, text) {
  const p = PAGES[lang];
  const t = text[lang];
  let out = html;

  // every change must find exactly what it expects, so a reworded index.html
  // cannot silently leave a page half converted
  const literal = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const plain = (s) => s.replace(/\$/g, "$$$$");
  function swap(pattern, replacement, times = 1) {
    const re = new RegExp(pattern instanceof RegExp ? pattern.source : literal(pattern), "g");
    const n = (out.match(re) || []).length;
    if (n !== times) throw new Error(`lang-pages (${p.dir}): expected ${times} of ${pattern}, found ${n}`);
    out = out.replace(re, replacement);
  }
  // the text between an opening tag and the next tag
  const inside = (open, value) => swap(new RegExp("(" + literal(open) + ")[^<]*"), "$1" + plain(esc(value)));
  // one attribute of the tag that starts with `open`
  const attr = (open, name, value) => swap(new RegExp("(" + literal(open) + "[^>]*? " + name + '=")[^"]*'), "$1" + plain(esc(value)));

  swap(
    '<!DOCTYPE html>\n<html lang="zh-Hans">',
    "<!DOCTYPE html>\n<!-- Made from ../index.html by tools/lang-pages.mjs. Change that file, then run the tool again. -->\n" +
      `<html lang="${p.htmlLang}" data-lang="${lang}" data-root="../" data-alt="../${p.other}/">`
  );

  // shared files are one folder up
  swap(/(href|src)="(css|js|icons|fonts)\//, '$1="../$2/', 23);
  swap('href="manifest.webmanifest"', 'href="../manifest.webmanifest"');

  // words visible before the scripts run
  inside("<title>", t["app.title"]);
  attr('<meta name="description"', "content", p.description);
  inside('<h1 id="apptitle">', t["app.title"]);
  inside('<p id="appsub">', t["app.sub"]);
  attr('<button type="button" class="hdr-tab" id="langbtn"', "lang", p.otherHtmlLang);
  inside('id="langbtn" data-act="lang" lang="' + p.otherHtmlLang + '">', t["lang.to"]);
  inside('id="who-switch" data-act="switch">', t["who.switch"]);
  attr('<nav class="tabbar" id="tabbar"', "aria-label", t["nav.label"]);
  inside('<a class="tab" id="tab-facts" href="#facts">', t["tab.facts"]);
  inside('<a class="tab" id="tab-practice" href="#practice">', t["tab.practice"]);
  attr('<nav class="toc" id="toc"', "aria-label", t["toc.title"]);
  inside('<h2 id="about-title">', t["about.title"]);
  inside('id="about-reset" data-act="reset">', t["about.reset"]);
  inside('id="about-close" data-act="about-close">', t["about.close"]);
  inside('id="confirm-no" data-act="confirm-no">', t["confirm.cancel"]);
  inside('id="confirm-yes" data-act="confirm-yes">', lang === "en" ? "OK" : "确定");
  return out;
}

export function langPages() {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const text = interfaceText();
  const pages = {};
  for (const lang of Object.keys(PAGES)) pages[PAGES[lang].dir + "/index.html"] = langPage(html, lang, text);
  return pages;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  for (const [file, content] of Object.entries(langPages())) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), content);
    console.log("wrote " + file);
  }
}
