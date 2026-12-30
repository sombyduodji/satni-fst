/* Yhdistetyt äänitiedostot (1.7.0, käyttäjä 26.12.2026).
   Äänen leikkeet ovat palvelimella peräkkäin enintään 3 Mt:n tiedostoissa yleisimmästä sanasta alkaen (muoto:
   index.json { v, voice, path, files: [[nimi, tavut, ensimmäinen leike, määrä]], clips: [[tunnus, versio, tavut]] }),
   joten koko ääni on ~100 pyyntöä kymmenientuhansien sijaan. Tiedostot säilytetään laitteella sellaisinaan
   (välimuisti satni-pk-<ääni>), ja cacheOpen (app.js) näyttää niiden leikkeet samoilla osoitteilla kuin yksittäin ladatut:
   soitto, tasot, päivitystarkistus, poisto ja .satnivoices eivät tiedä erosta. Aiemmin ladatut leikkeet jäävät voimaan.
   Ilman yhdistettyjä tiedostoja (PK_BASE tyhjä, index.json puuttuu tai leike ei ole siinä) ladataan kuten ennen.
   PK_BASE tulee satni-channel.js:stä; vain DEV, kunnes käyttäjä hyväksyy julkiset repot. */
"use strict";
const PK_BASE = typeof window.SATNI_PACK_BASE === "string" && window.SATNI_PACK_BASE ? new URL(window.SATNI_PACK_BASE, location.href).href : "";
// Looginen välimuisti -> sen äänet; osoitteen alku on sama kuin yksittäisillä leikkeillä
const PK_OF = { "satni-words": ["fi", "nb", "en"], "satni-sme-words": ["biret", "mahtte", "sunna"], "satni-voice-mahtte": ["mahtte-listat"], "satni-voice-sunna": ["sunna-listat"], "satni-lists": ["fi-listat", "nb-listat", "en-listat"] };
const PK_VOICES = Object.values(PK_OF).flat();
// Sanastojen ja harjoitusten äänillä voi olla oma osoite (listaaanet.js: SATNI_LIST_BASE)
const pkBase = (k) => (PK_OF["satni-lists"].includes(k) && window.SATNI_LIST_BASE) || PK_BASE;
const pkUrl = (k, f) => `${pkBase(k)}${k}/${f}`;
// Avaimet välimuistissa eivät riipu PK_BASEsta (osoite voi vaihtua, kun repot julkaistaan)
// Työpöydän oma osoite (satni:) ei kelpaa välimuistin avaimeksi: vain http ja https
const PK_KEYBASE = /^https?:$/.test(location.protocol) ? location.href : "https://satni.invalid/";
const pkKey = (f) => new URL("satni-pk/" + f, PK_KEYBASE).href;
const pkNameOk = (f) => /^x?\d{3,4}-[0-9a-f]{10}\.bin$/.test(f);
const pkBaseOf = (u) => String(u).split("?")[0];
const pkMem = {};   // ääni -> lupaus { files: Map(nimi -> { rows, t, dead:Set, left }), by: Map(osoite ilman versiota -> [nimi, alku, pituus, osoite, numero]) }
const pkIdx = {};   // ääni -> { map: Map(osoite -> [tiedoston numero, alku, pituus]), files, at }
const pkNone = {};  // ääni -> milloin luetteloa ei löytynyt
const pkBlobs = new Map();  // viimeksi käytetyt tiedostot
const pkCache = (k) => cacheSafe("satni-pk-" + k);

function pkAdd(P, name, x) {
  const f = { t: x.t, n: x.c.length, dead: new Set(x.dead || []), left: 0, rows: x.c, bases: [] };
  let off = 0;
  x.c.forEach(([url, len], i) => {
    const b = pkBaseOf(url); f.bases.push(b);
    if (!f.dead.has(i)) {
      const old = P.by.get(b);
      if (old) P.files.get(old[0])?.dead.add(old[4]);  // uudempi tiedosto voittaa (korjattu leike)
      P.by.set(b, [name, off, len, url, i]); f.left++;
      if (old) { const g = P.files.get(old[0]); if (g) g.left--; }
    }
    off += len;
  });
  P.files.set(name, f);
}
function pkLoad(k) {
  return pkMem[k] || (pkMem[k] = (async () => {
    const P = { files: new Map(), by: new Map() };
    try {
      if (!(await caches.has("satni-pk-" + k))) return P;
      const c = await pkCache(k), have = new Set((await c.keys()).map((r) => r.url)), all = [];
      for (const u of have) {
        if (!u.endsWith(".rows")) continue;
        const bin = u.slice(0, -5), name = bin.split("/").pop();
        if (!have.has(bin) || !pkNameOk(name)) { await c.delete(u); continue; }
        try { const x = await (await c.match(u)).json(); if (Array.isArray(x.c)) all.push([name, x]); } catch (e) { await c.delete(u); }
      }
      for (const u of have) if (u.endsWith(".bin") && !all.some(([n]) => u.endsWith("/" + n))) await c.delete(u);  // keskeytynyt tallennus
      all.sort((a, b) => a[1].t - b[1].t || (a[0] < b[0] ? -1 : 1));
      for (const [n, x] of all) { pkAdd(P, n, x); await tauko(); }
    } catch (e) { /* ei välimuistia */ }
    return P;
  })());
}
// Poistetut merkitään tiedoston riveihin; kun yhtään leikettä ei ole jäljellä, tiedosto poistetaan
const pkDirty = {};
let pkFlushT = 0, pkFlushing = Promise.resolve();
function pkFlush() {
  clearTimeout(pkFlushT); pkFlushT = 0;
  return (pkFlushing = pkFlushing.then(async () => {
    for (const k of Object.keys(pkDirty)) {
      const names = pkDirty[k]; delete pkDirty[k];
      const P = await pkLoad(k), c = await pkCache(k);
      for (const n of names) {
        const f = P.files.get(n); if (!f) continue;
        if (f.left <= 0) { P.files.delete(n); pkBlobs.delete(k + "/" + n); await c.delete(pkKey(n) + ".rows"); await c.delete(pkKey(n)); } else await pkPutRows(c, n, f);
      }
    }
  }).catch(() => {}));
}
const pkPutRows = (c, n, f) => c.put(pkKey(n) + ".rows", new Response(JSON.stringify({ t: f.t, c: f.rows, dead: [...f.dead] }), { headers: { "Content-Type": "application/json" } }));
function pkKill(k, P, b) {
  const e = P.by.get(b); if (!e) return false;
  const f = P.files.get(e[0]); P.by.delete(b);
  if (f && !f.dead.has(e[4])) { f.dead.add(e[4]); f.left--; }
  (pkDirty[k] ||= new Set()).add(e[0]);
  if (!pkFlushT) pkFlushT = setTimeout(pkFlush, 200);
  return true;
}
async function pkSlice(k, e) {
  const id = k + "/" + e[0];
  let b = pkBlobs.get(id);
  if (!b) {
    const r = await (await pkCache(k)).match(pkKey(e[0]));
    if (!r) return null;
    b = await r.blob();
    pkBlobs.set(id, b); if (pkBlobs.size > 4) pkBlobs.delete(pkBlobs.keys().next().value);
  }
  const s = b.slice(e[1], e[1] + e[2], "audio/ogg");
  // Safari ja vanhat WebView't: luettu kopio, ettei viipale riipu poistetusta tiedostosta
  return s.size === e[2] ? new Response(await s.arrayBuffer(), { headers: { "Content-Type": "audio/ogg", "Content-Length": String(e[2]) } }) : null;
}
// cacheOpenin olion päälle: yksittäinen leike ensin, sitten yhdistetyt tiedostot
window.pkWrap = (name, inner) => {
  const ks = PK_OF[name];
  if (!ks) return inner;
  const url = (r) => (typeof r === "string" ? new URL(r, location.href).href : r.url);
  const each = async (f) => { for (const k of ks) { const x = await f(k, await pkLoad(k)); if (x) return x; } return null; };
  return {
    match: async (r, o) => {
      const u = url(r), a = await inner.match(u, o);
      if (a) return a;
      const b = pkBaseOf(u);
      try { return (await each((k, P) => { const e = P.by.get(b); return e && (e[3] === u || o?.ignoreSearch) ? pkSlice(k, e) : null; })) || undefined; } catch (e) { return undefined; }
    },
    // Uusi yksittäinen leike syrjäyttää yhdistetyn tiedoston vanhan
    put: async (r, v) => { const u = url(r); await inner.put(u, v); await each((k, P) => { pkKill(k, P, pkBaseOf(u)); }); },
    add: async (r) => { const u = url(r); await inner.add(u); await each((k, P) => { pkKill(k, P, pkBaseOf(u)); }); },
    delete: async (r, o) => {
      const u = url(r), b = pkBaseOf(u), a = await inner.delete(u, o);
      const p = await each((k, P) => { const e = P.by.get(b); return e && (e[3] === u || o?.ignoreSearch) ? pkKill(k, P, b) : null; });
      return a || !!p;
    },
    keys: async () => {
      const out = await inner.keys(), seen = new Set(out.map((r) => pkBaseOf(r.url)));
      await each((k, P) => { for (const [b, e] of P.by) if (!seen.has(b)) out.push({ url: e[3] }); });
      return out;
    },
    single: inner,
  };
};
window.pkHas = async (name) => { for (const k of PK_OF[name] || []) if ((await pkLoad(k)).by.size) return true; return false; };
window.pkDelete = async (name) => {
  let any = false;
  for (const k of PK_OF[name] || []) {
    delete pkMem[k]; delete pkDirty[k];
    for (const id of [...pkBlobs.keys()]) if (id.startsWith(k + "/")) pkBlobs.delete(id);
    any = (await caches.delete("satni-pk-" + k)) || any;
  }
  return any;
};

// --- Luettelo ---
// prefix: yksittäisen leikkeen osoitteen alku (omat.js ja aanipaketit.js: OM_WORDS_BASE, VP_SBASE)
function pkParse(x, prefix) {
  if (!x || x.v !== 1 || !Array.isArray(x.files) || !Array.isArray(x.clips) || typeof x.path !== "string" || !/^[\w/%.-]+$/.test(x.path) || x.path.includes("..") || x.path.split("%").length !== 2) return null;
  const [a, z] = x.path.split("%"), map = new Map(), files = [];
  for (const f of x.files) {
    const [name, bytes, first, n] = f;
    if (!pkNameOk(name) || !(bytes > 0 && bytes <= 12e6) || !Number.isInteger(first) || first < 0 || !(n > 0) || first + n > x.clips.length) return null;
    let off = 0; const rows = [];
    for (let i = first; i < first + n; i++) {
      const [id, ver, len] = x.clips[i];
      if (!Number.isInteger(len) || len < 0 || (id && !(/^[\w-]{1,60}$/.test(id) && /^[0-9a-f]{6}$/.test(ver)))) return null;
      const u = id ? `${prefix}${a}${id}${z}?v=${ver}` : "";
      rows.push([u, len]); if (u) map.set(u, [files.length, off, len]);
      off += len;
    }
    if (off !== bytes) return null;
    files.push({ name, bytes, rows });
  }
  return { files, map, at: Date.now() };
}
const pkPrefix = (k) => (PK_OF["satni-words"].includes(k) || PK_OF["satni-lists"].includes(k) ? OM_WORDS_BASE : VP_SBASE);
// fresh: verkosta (lataus); muuten laitteella oleva luettelo ensin (yksittäinen sana)
async function pkIndex(k, fresh, signal) {
  if (!pkBase(k) || typeof caches === "undefined") return null;
  if (pkIdx[k] && (!fresh || Date.now() - pkIdx[k].at < 60000)) return pkIdx[k];
  const c = await pkCache(k), key = pkKey("index.json");
  const stored = async () => { try { const r = await c.match(key); return r ? pkParse(await r.json(), pkPrefix(k)) : null; } catch (e) { return null; } };
  if (!fresh) { const s = await stored(); if (s) return (pkIdx[k] = s); }
  // Ei julkaistu vielä (404) tai palvelin ei vastaa: yksittäiset leikkeet heti, ja uusi yritys vasta 10 minuutin päästä
  if (Date.now() - (pkNone[k] || -1e12) < 600000) return pkIdx[k] || null;
  try {
    const r = await Promise.race([fetch(pkUrl(k, "index.json"), { cache: "no-cache", signal }), new Promise((ok) => setTimeout(() => ok({ ok: false, status: 0 }), 8000))]);
    if (r.status === 404 || r.status === 0) pkNone[k] = Date.now();
    if (r.ok) {
      const t = await r.text(), p = pkParse(JSON.parse(t), pkPrefix(k));
      if (p) { try { await c.put(key, new Response(t, { headers: { "Content-Type": "application/json", "x-at": String(Date.now()) } })); } catch (e) { /* tila täynnä */ } return (pkIdx[k] = p); }
    }
  } catch (e) { /* ei verkkoa tai luetteloa */ }
  return pkIdx[k] || null;
}

// Luettelo varmasti verkosta (päivityksen tarkistus); null = ei saatu
async function pkIndexNet(k) { const t = Date.now(); delete pkNone[k]; delete pkIdx[k]; const I = await pkIndex(k, true); return I && I.at >= t ? I : null; }
// Yhden äänen tiedostot pois
window.pkDrop = async (k) => {
  clearTimeout(pkFlushT); pkFlushT = 0; await pkFlush(); delete pkMem[k]; delete pkDirty[k]; delete pkIdx[k];
  for (const id of [...pkBlobs.keys()]) if (id.startsWith(k + "/")) pkBlobs.delete(id);
  return caches.delete("satni-pk-" + k);
};

// --- Lataus ---
// Kesken jäänyt vastaus (yhteys jäätyi) on virhe, kun 30 s ei tule mitään: muuten lataus seisoi loputtomiin (yötesti 27.12.)
const PK_STALL_MS = 30000;
async function pkBody(r, size, tick) {
  if (!r.body?.getReader) return new Uint8Array(await r.arrayBuffer());
  const rd = r.body.getReader(), parts = []; let n = 0;
  const next = () => { let t; return Promise.race([rd.read(), new Promise((_, no) => { t = setTimeout(() => { rd.cancel().catch(() => {}); no(new Error("stalled")); }, PK_STALL_MS); })]).finally(() => clearTimeout(t)); };
  for (;;) { const { done, value } = await next(); if (done) break; parts.push(value); n += value.length; tick?.(Math.min(1, n / size)); }
  const out = new Uint8Array(n); let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
async function pkShaOk(name, bytes) {
  if (!globalThis.crypto?.subtle) return true;  // vain suojatussa yhteydessä; koko on jo tarkistettu
  const h = [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].slice(0, 5).map((x) => x.toString(16).padStart(2, "0")).join("");
  return name.endsWith(`-${h}.bin`);
}
// Yksi tiedosto laitteelle; oldOf(osoite ilman versiota) = samalle leikkeelle yksittäin tallennettu osoite
async function pkStore(k, f, bytes, inner, oldOf) {
  if (bytes.length !== f.bytes || !(await pkShaOk(f.name, bytes))) throw new Error("bad file");
  await pkFlush();
  const P = await pkLoad(k), c = await pkCache(k);
  const x = { t: Date.now(), c: f.rows.map(([u, n]) => [u, n]), dead: f.rows.flatMap(([u], i) => (u ? [] : [i])) };
  // Täynnä oleva laite: selain ei aina kerro syyksi kiintiötä (B170-138)
  const put = async (u, r) => { try { await c.put(u, r); } catch (e) { if (e && typeof e === "object" && !(e instanceof TypeError)) try { e.pkPut = true; } catch (_) { /* vain luettava */ } throw e; } };
  await put(pkKey(f.name), new Response(bytes, { headers: { "Content-Type": "application/octet-stream", "Content-Length": String(bytes.length) } }));
  try { await put(pkKey(f.name) + ".rows", new Response(JSON.stringify(x), { headers: { "Content-Type": "application/json" } })); } catch (e) { await c.delete(pkKey(f.name)); throw e; }
  P.files.delete(f.name); pkAdd(P, f.name, x);
  // Yksittäin ladatut samat leikkeet pois vasta nyt: ääni ei vie kaksinkertaista tilaa
  for (const [u] of x.c) { const o = u && oldOf?.(pkBaseOf(u)); if (o) await inner.delete(o); }
}
const PK_FEW = 4;  // näin harva leike tiedostosta haetaan tavuvälillä eikä koko tiedostona
/* Haluttujen leikkeiden lataus: name = looginen välimuisti, urls = osoitteet versioineen. Palauttaa laitteella olevat.
   Loput (ei luettelossa, virhe) kutsuja lataa yksitellen kuten ennen. */
window.pkFetch = async (name, k, urls, { signal, prog, oldOf } = {}) => {
  const got = new Set();
  if (!pkBase(k) || !urls.length || typeof caches === "undefined") return got;
  const I = await pkIndex(k, urls.length > 1, signal);
  if (!I || signal?.aborted) return got;
  const cache = await cacheOpen(name), inner = cache.single;
  await pkFlush();
  const P = await pkLoad(k), per = new Map(), part = new Map();
  for (const u of urls) {
    const e = I.map.get(u); if (!e) continue;
    const h = P.by.get(pkBaseOf(u));
    if (h && h[3] === u) { got.add(u); continue; }
    if (!per.has(e[0])) per.set(e[0], []);
    per.get(e[0]).push(u);
  }
  const say = () => { let p = 0; for (const [i, x] of part) p += x * (per.get(i)?.length || 0); prog?.(Math.min(urls.length, Math.round(got.size + p)), Math.round([...part].reduce((s, [i, x]) => s + x * I.files[i].bytes, doneB))); };
  let doneB = 0, bad = 0;
  const jobs = [...per.keys()].sort((a, b) => a - b), dead = () => bad >= 3 || navigator.onLine === false || signal?.aborted;
  const work = async () => {
    while (jobs.length && !dead()) {
      const i = jobs.shift(), f = I.files[i], want = per.get(i);
      try {
        // Tiedosto on jo laitteella, mutta leikkeet oli poistettu siitä: palautetaan ne ilman verkkoa
        const dv = P.files.get(f.name);
        if (dv) {
          const b = await (await pkCache(k)).match(pkKey(f.name));
          if (b) { await pkStore(k, f, new Uint8Array(await b.arrayBuffer()), inner, oldOf); for (const u of want) got.add(u); say(); continue; }
        }
        if (want.length <= PK_FEW && want.length < f.rows.length / 2) {
          for (const u of want) { if (dead()) break; const x = await pkClip(k, u, signal); if (x) { const o = oldOf?.(pkBaseOf(u)); if (o && o !== u) await cache.delete(o); await cache.put(u, x); got.add(u); doneB += I.map.get(u)[2]; say(); } }
          continue;
        }
        const r = await window.audFetch(pkUrl(k, f.name), { signal }, say);
        const bytes = await pkBody(r, f.bytes, (x) => { part.set(i, x); say(); });
        await pkStore(k, f, bytes, inner, oldOf);
        part.delete(i); doneB += f.bytes; bad = 0;
        for (const u of want) got.add(u);
      } catch (e) { part.delete(i); if (e?.name === "QuotaExceededError" || e?.pkPut) { bad = 99; got.full = true; }  // tila täynnä: kutsuja yrittää yksitellen ja ilmoittaa virheestä
        else if (!signal?.aborted) bad++; }
      say();
    }
  };
  await Promise.all([work(), work(), work()]);
  return got;
};
// Yksi leike tavuvälinä. Vanha selain tai palvelin, joka ei tue sitä: vastaus on koko tiedosto, josta leike leikataan
const pkWhole = new Map();
async function pkClip(k, u, signal) {
  const I = await pkIndex(k, false, signal), e = I?.map.get(u);
  if (!e) return null;
  const f = I.files[e[0]], src = pkUrl(k, f.name), make = (b) => new Response(b, { headers: { "Content-Type": "audio/ogg", "Content-Length": String(e[2]) } });
  const w = pkWhole.get(src); if (w) return make(w.slice(e[1], e[1] + e[2]));
  let r = null;
  if (!pkClip.noRange) try { r = await window.audGet(src, { headers: { Range: `bytes=${e[1]}-${e[1] + e[2] - 1}` }, signal }); } catch (err) { if (err?.stalled || signal?.aborted || navigator.onLine === false) return null; pkClip.noRange = true; }
  if (!r) try { r = await window.audGet(src, { signal }); } catch (err) { return null; }
  if (!r.ok) return null;
  const b = new Uint8Array(await r.arrayBuffer());
  if (r.status === 206) return b.length === e[2] && b[0] === 0x4f && b[1] === 0x67 ? make(b) : null;
  if (b.length !== f.bytes) return null;
  pkWhole.set(src, b); if (pkWhole.size > 2) pkWhole.delete(pkWhole.keys().next().value);
  return make(b.slice(e[1], e[1] + e[2]));
}
// Verkosta soitettava leike (blob) tai null; kieli tai ääni ja yksittäisen leikkeen osoite versioineen
window.pkOnline = async (k, u) => { if (!PK_BASE || !PK_VOICES.includes(k) || navigator.onLine === false) return null; try { const r = await pkClip(k, u); return r ? await r.blob() : null; } catch (e) { return null; } };
