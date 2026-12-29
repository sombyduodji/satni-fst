/* Sovelluksen omien äänten korjaukset ilman sovelluspäivitystä (käyttäjä 26.12.: Biret, suomi, norja ja englanti).
   Lista fix/fix.json molemmilla äänipalvelimilla: { v: 1, f: { vanhan sisällön tiiviste: [uuden tiiviste, kesto s, tavut] } }, leikkeet
   fix/<uusi tiiviste>.ogg. Tiiviste on sama kuin audio/manifest.json:ssa (SHA-1:n 10 ensimmäistä merkkiä), joten sama lista
   käy joka versiolle, vaikka tiedostojen numerot vaihtuvat, eikä korjaus koske versiota, jossa ääni on jo uusi.
   Verkkoon vain, kun käyttäjä painaa "Tarkista uudet äänet" (afUpdate(true): vain määrä ja koko); leikkeet haetaan vasta
   rivin Lataa-painikkeesta (afUpdate()). */
"use strict";
const AF_CACHE = "satni-audio-fix", AF_KEY = "satni-audiofix", AF_MAX = 3000;
const AF_HEX = /^[0-9a-f]{10}$/, AF_PATH = /^audio\/(?:s|w|peli)\/[\w./-]+\.ogg$/;
const afUrl = (h, sme) => `${sme ? VP_SBASE : VP_BASE}fix/${h}.ogg`;
const afKey = (h) => `${VP_SBASE}fix/${h}.ogg`;  // välimuistin avain on aina sama, tuli leike kummalta palvelimelta tahansa
let afMap = new Map();  // polku -> { h, s, blob, url }
const afVer = () => String(window.SATNI_VERSION || document.querySelector("#app-version")?.textContent || "") ;
const afLoadState = () => { try { const x = JSON.parse(localStorage.getItem(AF_KEY) || "null"); return x && typeof x === "object" && x.f && typeof x.f === "object" ? x : null; } catch (e) { return null; } };
// Listan rivit, jotka koskevat tämän version ääniä: { polku: [tiiviste, kesto] }
async function afResolve(f) {
  const r = await fetch("audio/manifest.json"), out = {};
  if (!r.ok) throw new Error(r.status);  // palvelinvirhe: ennen lista jäi tyhjäksi ja jo ladatut korjaukset poistettiin (yötesti 27.12.)
  const man = await r.json();
  for (const [p, h] of Object.entries(man)) if (Object.hasOwn(f, h) && AF_PATH.test(p)) out[p] = f[h];
  return out;
}
async function afOpen(paths) {
  const c = await caches.open(AF_CACHE), m = new Map(), blobs = new Map();
  for (const [p, [h, s]] of Object.entries(paths)) {
    if (!blobs.has(h)) { const r = await c.match(afKey(h)); blobs.set(h, r ? await r.blob() : null); }
    const blob = blobs.get(h); if (blob?.size) m.set(p, { h, s, blob, url: null });
  }
  for (const x of afMap.values()) if (x.url) setTimeout(() => URL.revokeObjectURL(x.url), 60000);  // soiva ääni saa loppua
  afMap = m;
}
// Käynnistys: talletetut korjaukset muistiin; uuden sovellusversion ensimmäisellä kerralla polut lasketaan uudelleen
async function afStart() {
  const st = afLoadState(); if (!st || typeof caches === "undefined") return;
  if (st.ver !== afVer() || !st.p || location.protocol.startsWith("http") && !IS_ANDROID) { st.p = await afResolve(st.f).catch((e) => { if (!st.p || st.ver !== afVer()) throw e; return st.p; }); st.ver = afVer(); try { localStorage.setItem(AF_KEY, JSON.stringify(st)); } catch (e) { /* täynnä */ } }
  await afOpen(st.p);
}
async function afHash(buf) {
  if (!globalThis.crypto?.subtle) return null;  // vanha näkymä: tiivistettä ei voi laskea
  return [...new Uint8Array(await crypto.subtle.digest("SHA-1", buf))].slice(0, 5).map((x) => x.toString(16).padStart(2, "0")).join("");
}
// Listat molemmilta palvelimilta ja puuttuvat leikkeet. Palauttaa { n: uusia, fail } tai null (ei yhteyttä);
// look: ladattavaa on, mutta mitään ei vielä haeta eikä muuteta: { need: määrä, bytes }
let afBusy = null;
function afUpdate(look, prog) { return (afBusy ||= afUpdate1(look, prog).finally(() => { afBusy = null; })); }
async function afUpdate1(look, prog) {
  if (typeof caches === "undefined" || navigator.onLine === false) return null;
  const st = afLoadState() || { f: {} }, f = {}, from = {}, size = {}; let got = 0;
  for (const sme of [true, false]) {
    try {
      const r = await fetch(`${sme ? VP_SBASE : VP_BASE}fix/fix.json`, { cache: "no-cache" });
      if (r.status === 404) { got++; continue; }  // ei korjauksia tällä palvelimella
      if (!r.ok) throw new Error(r.status);
      const x = await r.json(); got++;
      // Ulkoista dataa: vain tiivisteet ja järkevä kesto
      for (const [o, v] of Object.entries(x?.v === 1 && x.f || {}).slice(0, AF_MAX)) if (AF_HEX.test(o) && Array.isArray(v) && AF_HEX.test(v[0]) && v[1] > 0 && v[1] < 60) { f[o] = [v[0], v[1]]; from[v[0]] = sme; size[v[0]] = v[2] > 0 && v[2] <= 2_500_000 ? v[2] : 8000; }
    } catch (e) { for (const [o, v] of Object.entries(st.f)) if (!!v[2] === sme) { f[o] = v; from[v[0]] = sme; } }  // palvelin ei vastaa: entiset jäävät
  }
  if (!got) return null;
  for (const v of Object.values(f)) if (v[2] == null) v[2] = from[v[0]] ? 1 : 0;
  const p = await afResolve(f), c = await caches.open(AF_CACHE), want = new Set(Object.values(p).map((v) => v[0]));
  let n = 0, fail = 0;
  const need = [];
  for (const h of want) if (!(await c.match(afKey(h)))) need.push(h);
  if (look && need.length) return { need: need.length, bytes: need.reduce((x, h) => x + (size[h] || 8000), 0) };
  for (const h of need) {
    prog?.(n + fail, need.length);
    try {
      const r = await window.audFetch(afUrl(h, from[h] !== false), {}), b = await r.arrayBuffer(), s = await afHash(b);
      if (!b.byteLength || b.byteLength > 2_500_000 || s && s !== h) throw new Error("hash");
      await c.put(afKey(h), new Response(b, { headers: { "content-type": "audio/ogg" } })); n++;
    } catch (e) { fail++; }
  }
  for (const k of await c.keys()) { const h = k.url.slice(-14, -4); if (!want.has(h)) await c.delete(k); }
  try { localStorage.setItem(AF_KEY, JSON.stringify({ f, p, ver: afVer() })); } catch (e) { /* täynnä: korjaukset tämän käynnin ajan */ }
  await afOpen(p);
  if (n && typeof memoryCache !== "undefined") memoryCache.clear();  // jo soitettu vanha leike pois muistista
  return { n, fail };
}
// Soitettava osoite: korjattu leike tai sama polku. fresh = kutsuja vapauttaa osoitteen itse
window.afSrc = (src, fresh) => { const x = afMap.get(src); return !x ? src : fresh ? URL.createObjectURL(x.blob) : (x.url ||= URL.createObjectURL(x.blob)); };
window.afHas = (src) => afMap.get(src) || null;
window.afUpdate = afUpdate;
const afReady = afStart().catch((e) => console.warn("aanikorjaukset", e?.message));
