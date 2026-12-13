// Yhdyssanojen jako sovelluksen omalla splitCompound-funktiolla ilman selainta (cmp_auto.py).
// node yhdyssanat/split.js WEB_DIR SANAT.txt > jaot.json   (rivit: sana; tulos: [[sana, [[osa, perusmuoto], ...] | null], ...])
const fs = require("fs"), vm = require("vm"), zlib = require("zlib"), path = require("path");
const [webDir0, inFile] = process.argv.slice(2);
const webDir = path.resolve(webDir0);
const el = () => new Proxy(function () {}, {
  get: (t, k) => k === Symbol.toPrimitive ? () => "" : k === "classList" ? { add() {}, remove() {}, toggle() {}, contains: () => false }
    : k === "style" ? {} : k === "dataset" ? {} : k === "hidden" ? true : k === "value" ? "" : k === "textContent" || k === "innerHTML" ? "" : el(),
  set: () => true, apply: () => el(),
});
const store = {};
const ctx = {
  console, setTimeout, clearTimeout, URLSearchParams, TextDecoder, TextEncoder, structuredClone,
  localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
  location: { hostname: "localhost", hash: "", search: "", pathname: "/", protocol: "http:" },
  history: { pushState() {}, replaceState() {} }, navigator: { language: "fi", userAgent: "node" },
  matchMedia: () => ({ matches: false, addEventListener() {} }), requestAnimationFrame: (f) => setTimeout(f, 0),
  fetch: () => Promise.reject(new Error("no fetch")), getComputedStyle: () => ({ getPropertyValue: () => "", fontSize: "16px" }),
};
ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx; ctx.addEventListener = () => {}; ctx.removeEventListener = () => {};
ctx.MutationObserver = class { observe() {} disconnect() {} }; ctx.ResizeObserver = ctx.MutationObserver; ctx.IntersectionObserver = ctx.MutationObserver;
ctx.document = { readyState: "complete", addEventListener() {}, getElementById: () => el(), querySelector: () => el(), querySelectorAll: () => [], createElement: () => el(), body: el(), documentElement: el() };
ctx.MessageChannel = MessageChannel; ctx.setInterval = () => 0; ctx.clearInterval = () => {}; ctx.queueMicrotask = queueMicrotask; ctx.performance = performance;
ctx.HTMLDialogElement = function () {}; ctx.HTMLDialogElement.prototype = { showModal() {} };
vm.createContext(ctx);
const run = (file, src) => vm.runInContext(src ?? fs.readFileSync(path.join(webDir, file), "utf8"), ctx, { filename: file });
run("i18n.js");
run("app.js", fs.readFileSync(path.join(webDir, "app.js"), "utf8").replace(/^main\(\);\s*$/m, "").replace(/^else main\(\);\s*$/m, ""));
require(path.join(webDir, "vendor", "sql-wasm.js"))({ locateFile: (f) => path.join(webDir, "vendor", f) }).then((SQL) => {
  ctx.__buf = zlib.gunzipSync(fs.readFileSync(path.join(webDir, "data", "satni-web.db.gz"))); ctx.__SQL = SQL;
  run("init", "db = new __SQL.Database(__buf); settings.lang = 'fin'; settings.ocrFrom = 'sme';");
  const out = [];
  for (const w of fs.readFileSync(inFile, "utf8").split("\n").map((l) => l.trim()).filter(Boolean)) {
    ctx.__w = w;
    out.push([w, run("c", "(() => { const p = splitCompound(__w); return p ? p.map((s) => [s, cmpLemma.get(s) || '']) : null; })()")]);
  }
  fs.writeSync(1, JSON.stringify(out));
  process.exit(0);
});
