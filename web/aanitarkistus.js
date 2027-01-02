/* Ladattujen äänten tarkistus (1.7.0, käyttäjä 27.12.2026): rikkinäiset, kahteen kertaan tallennetut ja vanhentuneet leikkeet pois.
   Epäselvä leike jää aina laitteelle, eikä mitään haeta verkosta: vertailu vain laitteella oleviin luetteloihin.
   Tarkistetaan vain äänipaketit, sanaäänet ja sovelluksen äänten korjaukset. Tallennettuihin ääntämisiin (satni-tts), omiin
   listoihin ja sovelluksen omiin ääniin ei kosketa. Varmuuskopiosta palautettu leike on aina yksittäinen: tuntematonkin jää.
   Ajetaan kerran sovelluksen päivityttyä taustalla, kun sovellus on jouten, ja Asetusten painikkeesta. Keskeytys ei jätä
   puolikasta tilaa: jokainen poisto on valmis sellaisenaan, ja seuraava ajo jatkaa seuraavasta äänestä. */
"use strict";
const AT_KEY = "satni-aanitarkistus", AT_RAJA = 0.1;  // enintään 10 % äänestä vanhentuneena pois, muuten ei mitään
const AT_CACHES = ["satni-words", "satni-sme-words", "satni-voice-mahtte", "satni-voice-sunna"];
const AT_TEXTS = {
  fi: { btn: "Tarkista ladatut äänet", sel: "Etsii rikkinäiset ja vanhentuneet äänet", busy: (p) => `Tarkistetaan… ${p} %`, stop: "Lopeta", ok: "Kaikki kunnossa.", none: "Ei ladattuja ääniä.",
    gone: (o, b) => `Poistettiin ${[o ? `${o} ${o === 1 ? "vanha" : "vanhaa"}` : "", b ? `${b} ${b === 1 ? "rikkinäinen" : "rikkinäistä"}` : ""].filter(Boolean).join(" ja ")} ${(b || o) === 1 ? "ääni" : "ääntä"}`, free: (s) => `, vapautui ${s}`, again: "Voit ladata rikkinäisten tilalle uudet äänet.",
    odd: "Osa äänistä ei täsmää luettelon kanssa. Varmuuden vuoksi niitä ei poistettu.", kept: (n) => (n === 1 ? "1 tuntematon ääni jätettiin ennalleen." : `${n} tuntematonta ääntä jätettiin ennalleen.`), fail: "Tarkistus ei onnistunut. Mitään ei poistettu." },
  nb: { btn: "Kontroller nedlastede lyder", sel: "Finner ødelagte og utdaterte lyder", busy: (p) => `Kontrollerer … ${p} %`, stop: "Stopp", ok: "Alt er i orden.", none: "Ingen nedlastede lyder.",
    gone: (o, b) => `Fjernet ${[o ? `${o} ${o === 1 ? "gammel" : "gamle"}` : "", b ? `${b} ${b === 1 ? "ødelagt" : "ødelagte"}` : ""].filter(Boolean).join(" og ")} ${(b || o) === 1 ? "lyd" : "lyder"}`, free: (s) => `, frigjorde ${s}`, again: "Du kan laste ned nye lyder i stedet for de ødelagte.",
    odd: "Noen av lydene stemmer ikke med listen. For sikkerhets skyld ble de ikke fjernet.", kept: (n) => (n === 1 ? "1 ukjent lyd ble beholdt." : `${n} ukjente lyder ble beholdt.`), fail: "Kontrollen mislyktes. Ingenting ble fjernet." },
  en: { btn: "Check downloaded sounds", sel: "Finds broken and outdated sounds", busy: (p) => `Checking… ${p} %`, stop: "Stop", ok: "Everything is fine.", none: "No downloaded sounds.",
    gone: (o, b) => `Removed ${[o ? `${o} old` : "", b ? `${b} broken` : ""].filter(Boolean).join(" and ")} ${(b || o) === 1 ? "sound" : "sounds"}`, free: (s) => `, freed ${s}`, again: "You can download new sounds to replace the broken ones.",
    odd: "Some sounds don't match the list. To be safe, they were not removed.", kept: (n) => (n === 1 ? "1 unknown sound was kept." : `${n} unknown sounds were kept.`), fail: "The check failed. Nothing was removed." },
};
const atT = (k, ...a) => { const v = (AT_TEXTS[vpL()] || AT_TEXTS.fi)[k]; return typeof v === "function" ? v(...a) : v; };

// --- Leikkeen eheys ---
// Ogg-sivujen tarkistussummat (RFC 3533): "ok", "kesken" (sivut ehjiä, loppumerkki puuttuu) tai "rikki"
const AT_CRC = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let r = i << 24; for (let j = 0; j < 8; j++) r = r & 0x80000000 ? (r << 1) ^ 0x04c11db7 : r << 1; t[i] = r >>> 0; } return t; })();
function atOgg(b) {
  let o = 0, end = false;
  while (o < b.length) {
    if (o + 27 > b.length || b[o] !== 0x4f || b[o + 1] !== 0x67 || b[o + 2] !== 0x67 || b[o + 3] !== 0x53) return "rikki";
    const n = b[o + 26]; let len = 27 + n; if (o + len > b.length) return "rikki";
    for (let i = 0; i < n; i++) len += b[o + 27 + i];
    if (o + len > b.length) return "rikki";
    let r = 0; for (let i = 0; i < len; i++) r = ((r << 8) ^ AT_CRC[((r >>> 24) ^ (i >= 22 && i < 26 ? 0 : b[o + i])) & 255]) >>> 0;
    if (r !== ((b[o + 22] | b[o + 23] << 8 | b[o + 24] << 16 | b[o + 25] << 24) >>> 0)) return "rikki";
    end = !!(b[o + 5] & 4); o += len;
  }
  return end ? "ok" : "kesken";
}
// "rikki": tyhjä, ei ääntä lainkaan tai viallinen Ogg; "muu": sisältö on muu kuin osoitteen versio (MD5:n alku); "" = kunnossa
function atBad(b, url) {
  if (!b.length || !vxIsAudio(b.slice(0, 4))) return "rikki";  // varmuuskopiossa voi olla muitakin äänimuotoja: ne jäävät
  if (b[0] === 0x4f && atOgg(b) === "rikki") return "rikki";
  const v = (url.match(/\?v=([0-9a-f]{6})$/) || [])[1];
  return v && vpMd5(b).slice(0, 6) !== v ? "muu" : "";
}

// --- Jouten: ei soittoa, latausta eikä käyttäjän toimia ---
let atMedia = null, atInput = 0;
{ const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { atMedia = this; return play.apply(this, arguments); }; }
for (const e of ["pointerdown", "keydown", "input", "wheel", "touchmove"]) window.addEventListener(e, () => { atInput = Date.now(); }, { capture: true, passive: true });
const atBusy = (auto) => !!(atMedia && !atMedia.paused && !atMedia.ended) || !!harjRun || Date.now() - (window.audLast || 0) < 4000 || !!laRun || !!window.audHeld?.() || (auto && (Date.now() - atInput < 3000 || !!document.querySelector("dialog[open]")));
const atIdle = () => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(() => r(), { timeout: 1500 }) : setTimeout(r, 30)));

// --- Tila: valmis versio ja keskeytyneen ajon valmiit äänet ---
const atState = () => { try { const x = JSON.parse(localStorage.getItem(AT_KEY) || "null"); return x && typeof x === "object" ? x : {}; } catch (e) { return {}; } };
const atSave = (x) => { try { localStorage.setItem(AT_KEY, JSON.stringify(x)); } catch (e) { /* täynnä */ } };

// Sovelluksen versio; verkkosivulla sitä ei ole, joten asennetun palvelutyöntekijän versio (sw.js: satni-v<numero>)
async function atVer() {
  const v = afVer(); if (v) return v;
  try { const n = (await caches.keys()).map((k) => /^satni-v(\d+)$/.exec(k)?.[1]).filter(Boolean).map(Number); return n.length ? "v" + Math.max(...n) : ""; } catch (e) { return ""; }
}

// Laitteella oleva yhdistettyjen tiedostojen luettelo ja sen hakuaika (0 = ei tiedossa)
async function atIndex(k) {
  try { const r = await (await pkCache(k)).match(pkKey("index.json")); if (!r) return null; const x = pkParse(await r.json(), pkPrefix(k)); return x && x.map.size ? { map: x.map, at: +r.headers.get("x-at") || 0 } : null; } catch (e) { return null; }
}
// Laitteella olevien luetteloiden voimassa olevat osoitteet
async function atCurrent(name, idx) {
  const out = new Set();
  for (const k of PK_OF[name]) if (idx[k]) for (const u of idx[k].map.keys()) out.add(u);
  try {
    const c = await cacheOpen(name);
    if (name === "satni-words") { const x = await omIdxCache(c) || {}; for (const l of Object.values(x)) for (const v of Object.values(l)) out.add(omWUrl(v)); }
    if (name === "satni-sme-words") { const r = await c.match(SW_IDX_URL), w = r ? await r.json() : null; for (const v of SW_VOICES) for (const e of Object.values(w?.[v]?.w || {})) if (Array.isArray(e) && /^[0-9a-f]{10}$/.test(e[0])) out.add(swKeyUrl(v, e)); }
  } catch (e) { /* luetteloa ei voi lukea: osoitteet puuttuvat, joten vanhaksi ei päätellä mitään */ }
  return out;
}
const atGroup = (name, u) => (u.match(/\/sana\/(fi|nb|en)-/) || u.match(/\/words\/(biret|mahtte|sunna)\//) || [])[1] || name;

class AtStop extends Error {}
async function atWork(run) {
  const R = run.res, wait = async () => {
    if (run.stop) throw new AtStop();
    while (atBusy(run.auto)) { await new Promise((r) => setTimeout(r, 700)); if (run.stop) throw new AtStop(); }
    if (run.auto) await atIdle(); else if (performance.now() - (run.t || 0) > 15) { await new Promise((r) => setTimeout(r, 0)); run.t = performance.now(); }
    run.lease?.();
  };
  const ks = []; for (const k of PK_VOICES) if (await caches.has("satni-pk-" + k)) ks.push(k);
  const names = []; for (const n of AT_CACHES) if (await cacheHas(n)) names.push(n);
  const bins = {}; let all = 0, did = 0;
  for (const k of ks) { bins[k] = [...(await pkLoad(k)).files.keys()]; all += bins[k].length * 40; }  // 3 Mt:n tiedosto ~ 40 leikettä työnä
  const urls = {};
  for (const n of names) { await wait(); const c = await cacheOpen(n); urls[n] = (await (c.single || c).keys()).map((r) => r.url).filter((u) => /\.ogg(\?|$)/.test(u)); all += urls[n].length; }
  const step = (n) => { did += n; run.pc = Math.min(99, Math.floor(100 * did / Math.max(1, all))); run.tick?.(); };
  const idx = {};
  // 1. Yhdistetyt tiedostot: koko ja SHA-256 (tiedoston nimessä)
  for (const k of ks) {
    idx[k] = await atIndex(k);
    if (run.done.has(k)) { step(bins[k].length * 40); R.n += (await pkLoad(k)).by.size; continue; }
    const c = await pkCache(k);
    for (const name of bins[k]) {
      await wait();
      const P = await pkLoad(k), f = P.files.get(name); step(40); if (!f) continue;
      const size = f.rows.reduce((s, r) => s + r[1], 0);
      let b = null; try { const r = await c.match(pkKey(name)); if (r) b = new Uint8Array(await r.arrayBuffer()); } catch (e) { R.kept += f.left; continue; }  // lukuvirhe voi olla hetkellinen
      if (b && b.length === size && await pkShaOk(name, b)) { R.n += f.left; continue; }
      R.broken += f.left; R.bytes += b ? b.length : 0;
      for (const [base, e] of [...P.by]) if (e[0] === name) P.by.delete(base);
      P.files.delete(name); pkBlobs.delete(k + "/" + name);
      await c.delete(pkKey(name) + ".rows"); await c.delete(pkKey(name));
    }
    // Leike ei enää kuulu ääneen: vain, kun laitteen luettelo on haettu leikkeen tiedoston jälkeen
    const P = await pkLoad(k), I = idx[k];
    if (I?.at) {
      const now = new Set([...I.map.keys()].map(pkBaseOf)), out = [...P.by].filter(([base, e]) => !now.has(base) && P.files.get(e[0])?.t < I.at).map(([base]) => base);
      if (out.length > P.by.size * AT_RAJA) { R.odd += out.length; } else { for (const base of out) if (pkKill(k, P, base)) R.old++; }
      if (out.length) await pkFlush();
    }
    run.done.add(k); run.mark?.();
  }
  // 2. Yksittäiset leikkeet
  for (const name of names) {
    if (run.done.has(name)) { step(urls[name].length); R.n += urls[name].length; continue; }
    const load0 = window.audLast, c = await cacheOpen(name), one = c.single || c, cur = await atCurrent(name, idx), known = new Set([...cur].map(pkBaseOf)), by = new Map(), bad = [], odd = [];
    for (const u of urls[name]) { const b = pkBaseOf(u); by.has(b) ? by.get(b).push(u) : by.set(b, [u]); }
    const joined = async (b) => { for (const k of PK_OF[name]) { const P = await pkLoad(k), e = P.by.get(b); if (e) return [k, P, e]; } return null; };
    const L = urls[name];
    for (let i = 0; i < L.length; i += 6) {
      await wait();
      await Promise.all(L.slice(i, i + 6).map(async (u) => {
        let b; try { const r = await one.match(u); if (!r) return; b = new Uint8Array(await r.arrayBuffer()); } catch (e) { R.kept++; return; }
        const x = atBad(b, u); if (x) (x === "rikki" ? bad : odd).push([u, b.length]); else R.n++;
      }));
      step(Math.min(6, L.length - i));
    }
    // Versio ei täsmää kuin harvassa: korvautunut sisältö. Jos monessa, vika on vertailussa eikä äänissä
    if (odd.length > L.length * AT_RAJA && odd.length > 1) { R.odd += odd.length; R.n += odd.length; } else bad.push(...odd);
    for (const [u, n] of bad) if (await one.delete(u)) { R.broken++; R.bytes += n; }
    const badSet = new Set(bad.map((x) => x[0])), size = async (u) => { try { return +(await one.match(u)).headers.get("content-length") || 0; } catch (e) { return 0; } };
    if (window.audLast !== load0) { run.again = true; continue; }  // lataus kävi välissä: luettelo voi olla vanhentunut, vertailu seuraavalla kerralla
    // Sama leike yhdistetyssä tiedostossa: ylimääräinen kopio pois. Eri versiot: vanha pois vain, kun luettelo kertoo kumpi on uusi
    const old = [], tot = {}; let n = 0;
    for (const [b, us0] of by) {
      if (++n % 500 === 0) await wait();
      const us = us0.filter((u) => !badSet.has(u)); if (!us.length) continue;
      const g = atGroup(name, b); tot[g] = (tot[g] || 0) + 1;
      const j = await joined(b);
      if (us.length === 1 && !j) { if (cur.size && !known.has(b)) R.unk++; continue; }
      const have = [...us, ...(j ? [j[2][3]] : [])], win = have.filter((u) => cur.has(u));
      if (j && us.includes(j[2][3])) { const u = j[2][3]; R.bytes += await size(u); if (await one.delete(u)) R.dup++; }
      if (new Set(win).size !== 1) continue;
      for (const u of us) if (u !== win[0]) old.push([g, () => one.delete(u), await size(u)]);
      if (j && j[2][3] !== win[0]) old.push([g, async () => pkKill(j[0], j[1], b), 0]);
    }
    const per = {}; for (const [g] of old) per[g] = (per[g] || 0) + 1;
    for (const [g, del, by2] of old) { if (per[g] > tot[g] * AT_RAJA && per[g] > 1) { R.odd++; continue; } if (await del()) { R.old++; R.bytes += by2; } }
    await pkFlush();
    run.done.add(name); run.mark?.();
  }
  // 3. Sovelluksen äänten korjaukset: sisältö = nimen tiiviste
  try {
    if (await caches.has("satni-audio-fix")) {
      const c = await caches.open("satni-audio-fix"); let n = 0;
      for (const q of await c.keys()) { await wait(); const r = await c.match(q), b = new Uint8Array(await r.arrayBuffer()), h = await afHash(b); if (h && h !== q.url.slice(-14, -4)) { await c.delete(q); n++; R.bytes += b.length; } else R.n++; }
      if (n) { R.broken += n; await afStart().catch(() => {}); }
    }
  } catch (e) { if (e instanceof AtStop) throw e; }
}
// Muistissa olevat luettelot laitteella olevista äänistä uudelleen
async function atRefresh() {
  for (const v of VP_PACKS) { delete vpHaveMemo[v]; delete vpKeyVer[v]; delete vpKeyUrls[v]; }
  swMemo = null; swHaveDone = null; window.vpWordsDirty?.();
  if (omWordAudio) { await omWordAudioLoad(true); if (typeof omSyncHarj === "function") omSyncHarj(); }
}
let atRun = null, atLast = null;  // käynnissä; viimeisin tulos (Asetukset)
async function atGo(auto) {
  if (typeof caches === "undefined") return null;
  if (atRun) { if (auto) return null; atRun.auto = false; return atRun.p; }  // painike ottaa taustalla alkaneen ajon näkyviin
  const run = atRun = { auto, stop: false, pc: 0, res: { n: 0, broken: 0, dup: 0, old: 0, odd: 0, kept: 0, unk: 0, bytes: 0 }, done: new Set() };
  let ver = "";
  if (auto) run.mark = () => atSave({ ...atState(), kesken: ver, done: [...run.done] });
  const work = async () => { let ok = true; try { await atWork(run); } catch (e) { ok = false; if (!(e instanceof AtStop)) { console.warn("aanitarkistus", e); run.err = true; } } return ok; };
  run.p = (async () => {
    let ok = false, locked = true;
    ver = await atVer(); const st = atState(); if (auto && ver && st.kesken === ver && Array.isArray(st.done)) for (const x of st.done) run.done.add(x);
    if (navigator.locks?.request) ok = await navigator.locks.request("satni-aanitarkistus", { ifAvailable: true }, (l) => { if (!l) { locked = false; return false; } return work(); });
    else {  // vanha näkymä ilman lukkoja: vuoro localStoragessa, vanhenee 30 s:ssa
      const id = Math.random().toString(36).slice(2), x = JSON.parse(localStorage.getItem(AT_KEY + "-vuoro") || "null");
      if (x && Date.now() - x.t < 30000) locked = false;
      else { let t = 0; run.lease = () => { if (Date.now() - t > 5000) { t = Date.now(); localStorage.setItem(AT_KEY + "-vuoro", JSON.stringify({ id, t })); } }; run.lease(); ok = await work(); localStorage.removeItem(AT_KEY + "-vuoro"); }
    }
    const R = run.res; if (R.broken + R.dup + R.old) await atRefresh().catch(() => {});
    if (R.broken) await window.laRecount?.().catch(() => {});
    if (ok && !run.again && ver) atSave({ ver });
    if (locked && (ok || run.err) && (!run.auto || R.broken)) atLast = { ...R, err: run.err };
    if (atRun === run) atRun = null;
    if (run.auto && R.broken && ok && typeof toast === "function") toast(atText(R), 9000);
    atPaint();
    return locked && ok ? R : null;
  })().catch(() => { if (atRun === run) atRun = null; return null; });
  atPaint();
  return run.p;
}
window.atGo = atGo;
function atText(R) {
  if (R.err && !(R.broken + R.dup + R.old)) return atT("fail");
  const o = R.old + R.dup, out = [];
  if (o || R.broken) out.push(atT("gone", o, R.broken) + (R.bytes >= 1000 ? atT("free", vpFmt(R.bytes)) : "") + ".");
  else if (!R.n) out.push(atT("none")); else if (!R.odd) out.push(atT("ok"));
  if (R.broken) out.push(atT("again")); if (R.odd) out.push(atT("odd")); if (R.unk + R.kept) out.push(atT("kept", R.unk + R.kept));
  return out.join(" ");
}

// --- Asetukset ---
window.atRow = () => `<div class="at-row">${atInner()}</div>`;
const atInner = () => { const k = atRun && !atRun.auto, sis = `<span class="ark-i i-y" aria-hidden="true">${mvIk("tool")}</span><span class="set-txt"><b>${esc(atT("btn"))}</b><small class="${k ? "at-pc" : "at-res"}" role="status">${esc(k ? atT("busy", atRun.pc) : atLast ? atText(atLast) : atT("sel"))}</small></span>`;
  return k ? `<div class="set-nav at-kesken">${sis}<button type="button" class="chip-btn vp-btn" data-at="stop">${esc(atT("stop"))}</button></div>` : `<button type="button" class="set-nav" data-at="go">${sis}</button>`; };
function atPaint() { const e = document.querySelector(".at-row"); if (!e) return; const f = e.contains(document.activeElement); e.innerHTML = atInner(); if (f) e.querySelector("[data-at]")?.focus({ preventScroll: true }); }
document.addEventListener("click", (e) => {
  const b = e.target.closest?.("[data-at]"); if (!b) return;
  e.stopPropagation();
  if (b.dataset.at === "stop") { if (atRun) atRun.stop = true; return; }
  atLast = null;
  const p = atGo(false); if (atRun) { let old = -1; atRun.tick = () => { if (atRun && atRun.pc !== old) { old = atRun.pc; const s = document.querySelector(".at-pc"); if (s) s.textContent = atT("busy", old); } }; atPaint(); }
  p?.then((r) => { if ((r?.broken || r?.dup || r?.old) && document.getElementById("vp-packs")?.children.length) vpRender(); });
}, true);

// Kerran sovelluksen päivityttyä: vasta, kun sanakirja on auki ja alku on ohi
setTimeout(async function alku() {
  if (typeof caches === "undefined") return;
  if (typeof db === "undefined" || !db || document.hidden) { setTimeout(alku, 20000); return; }
  const ver = await atVer(); if (!ver || atState().ver === ver) return;  // verkkosivu ilman asennusta: ei versiota eikä pysyviä ääniä
  try { if (!(await caches.keys()).some((k) => /^satni-(pk-|words|sme-words|voice-|audio-fix)/.test(k))) { atSave({ ver }); return; } } catch (e) { return; }
  atGo(true);
}, window.SATNI_AT_MS || 60000);
