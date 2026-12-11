/* Äänipaketit (käyttäjä 10.12.): sovelluksessa Harri, norja, englanti ja Biret. Máhtte ja Sunná ladattavina
   paketteina (sanastojen sanat ja lauseet, sombyduodji.github.io/satni-audio/s/<ääni>/<hash>.ogg; hash = saamenkielisen
   tekstin MD5:n 10 ensimmäistä merkkiä, sama kuin audio/s/index.json:ssa, joten sama teksti on aina sama tiedosto).
   Sanaäänet (fi/nb/en) Top 1 000 / 3 000 / 10 000 / Kaikki pohjoissaamen sanan yleisyyden mukaan (sanat.json, omat.js
   lataa). Päivitys hakee vain puuttuvat. Kaikki Cache Storageen (satni-voice-<ääni>, satni-words); verkkoon vain
   käyttäjän pyynnöstä. Paketin puuttuessa soi Biret (vpVoice), sanakortti hakee valitun äänen verkosta kuten ennen. */
"use strict";
const VP_BASE = "https://sombyduodji.github.io/satni-audio/";
const VP_PACKS = ["mahtte", "sunna"];
const VP_NAME = { mahtte: "Máhtte", sunna: "Sunná" };
const VP_SIZE = { mahtte: 26.2e6, sunna: 25.0e6 };  // s/packs.json (10.12.)
const VP_KEY = "satni-voicepacks", VP_WKEY = "satni-wordpacks";
const VP_TIERS = [0, 1000, 3000, 10000, 1e9];
const VP_CLIP = { fi: 4900, nb: 5000, en: 4300 };  // keskikoko tavuina (arvio ennen latausta)
const VP_TEXTS = {
  fi: {
    head: "Äänipaketit", note: "Ladataan GitHubista laitteelle. Päivitys hakee vain uudet äänet.",
    packDesc: "Sanastojen sanat ja lauseet", dl: (s) => `Lataa (${s})`, upd: (n, s) => `Päivitä: ${n} uutta (${s})`, ok: "Ladattu",
    words: "Lataa lisää ääniä", wordsDesc: "Merkitysten ääntämiset omiin listoihin ja sanakortteihin, yleisimmät sanat ensin. Valitse määrä.", tierB: ["1 000", "3 000", "10 000", "Kaikki"], notYet: "Ei ladattu", doneTier: (t, n) => `${t} ladattu · ${n} ${n === 1 ? "ääni" : "ääntä"}`, recheck: "Tarkista päivitykset", nNew: (n) => `${n} uutta`, nFixed: (n) => `${n} korjattua`, updB: "Päivitä",
    lang: { fi: "Suomi (Harri)", nb: "Norja", en: "Englanti" }, tier: ["Ei", "Top 1 000", "Top 3 000", "Top 10 000", "Kaikki"],
    have: (n) => `${n} ladattu`, checking: "Tarkistetaan…", offline: "Ei verkkoyhteyttä", wdl: (n, s) => `Lataa ${n} (${s})`,
    wupd: (n, s) => `Päivitä: ${n} uutta (${s})`, upToDate: "Ajan tasalla", check: "Tarkista uudet äänet",
    manage: "Ladatut äänet", manageNone: "Ei ladattuja ääniä", del: "Poista", delQ: (x) => `Poistetaanko ${x}?`,
    delBody: "Äänet poistetaan laitteelta. Ne voi ladata uudelleen.", delVoice: (x) => `Valittu ääni vaihtuu Birettiin, kunnes ${x} ladataan uudelleen.`,
    wordsOf: (l) => `sanaäänet: ${l}`, deleted: "Poistettu",
    askTitle: (x) => `${x}: lataa ääni`, askBody: (x, s) => `${x}n ääni ladataan erikseen (${s}). Sen jälkeen sanastot, harjoitukset ja pelit puhuvat ${x}n äänellä myös ilman verkkoa.`,
    cancel: "Peruuta", load: "Lataa", loading: (a, b) => `Ladataan… ${a} / ${b}`, done: (x) => `${x} ladattu`, failed: "Lataus keskeytyi. Yritä uudelleen.",
    nowTitle: (x) => `${x}n ääni on nyt erillinen paketti`, nowBody: (x, s) => `Sovelluksessa on mukana Biret. ${x}n äänen voi ladata (${s}); siihen asti sanastot, harjoitukset ja pelit puhuvat Biretin äänellä.`,
    toBiret: "Vaihda Birettiin", loadingT: "Ladataan…", stopping: "Keskeytetään…", partial: (p) => `Osittain ladattu (${p} %)`,
  },
  nb: {
    head: "Lydpakker", note: "Lastes ned fra GitHub til enheten. Oppdatering henter bare nye lyder.",
    packDesc: "Ord og setninger i ordlistene", dl: (s) => `Last ned (${s})`, upd: (n, s) => `Oppdater: ${n} nye (${s})`, ok: "Lastet ned",
    words: "Last ned flere lyder", wordsDesc: "Uttale av betydningene til egne lister og ordkort, de vanligste ordene først. Velg antall.", tierB: ["1 000", "3 000", "10 000", "Alle"], notYet: "Ikke lastet ned", doneTier: (t, n) => `${t} lastet ned · ${n} ${n === 1 ? "lyd" : "lyder"}`, recheck: "Se etter oppdateringer", nNew: (n) => `${n} nye`, nFixed: (n) => `${n} rettet`, updB: "Oppdater",
    lang: { fi: "Finsk (Harri)", nb: "Norsk", en: "Engelsk" }, tier: ["Ingen", "Topp 1 000", "Topp 3 000", "Topp 10 000", "Alle"],
    have: (n) => `${n} lastet ned`, checking: "Sjekker…", offline: "Ingen nettilkobling", wdl: (n, s) => `Last ned ${n} (${s})`,
    wupd: (n, s) => `Oppdater: ${n} nye (${s})`, upToDate: "Oppdatert", check: "Se etter nye lyder",
    manage: "Nedlastede lyder", manageNone: "Ingen nedlastede lyder", del: "Slett", delQ: (x) => `Slette ${x}?`,
    delBody: "Lydene slettes fra enheten. De kan lastes ned på nytt.", delVoice: (x) => `Valgt stemme byttes til Biret til ${x} lastes ned igjen.`,
    wordsOf: (l) => `ordlyder: ${l}`, deleted: "Slettet",
    askTitle: (x) => `${x}: last ned stemmen`, askBody: (x, s) => `Stemmen til ${x} lastes ned separat (${s}). Deretter snakker ordlister, øvelser og spill med ${x}s stemme, også uten nett.`,
    cancel: "Avbryt", load: "Last ned", loading: (a, b) => `Laster ned… ${a} / ${b}`, done: (x) => `${x} lastet ned`, failed: "Nedlastingen stoppet. Prøv igjen.",
    nowTitle: (x) => `Stemmen til ${x} er nå en egen pakke`, nowBody: (x, s) => `Appen har Biret med. Stemmen til ${x} kan lastes ned (${s}); til da snakker ordlister, øvelser og spill med Birets stemme.`,
    toBiret: "Bytt til Biret", loadingT: "Laster ned…", stopping: "Avbryter…", partial: (p) => `Delvis lastet ned (${p} %)`,
  },
  en: {
    head: "Voice packs", note: "Downloaded from GitHub to this device. Updates fetch only new clips.",
    packDesc: "Words and phrases of the word lists", dl: (s) => `Download (${s})`, upd: (n, s) => `Update: ${n} new (${s})`, ok: "Downloaded",
    words: "Download more audio", wordsDesc: "Spoken meanings for your own lists and word cards, most common words first. Choose how many.", tierB: ["1,000", "3,000", "10,000", "All"], notYet: "Not downloaded", doneTier: (t, n) => `${t} downloaded · ${n} ${n === 1 ? "clip" : "clips"}`, recheck: "Check for updates", nNew: (n) => `${n} new`, nFixed: (n) => `${n} fixed`, updB: "Update",
    lang: { fi: "Finnish (Harri)", nb: "Norwegian", en: "English" }, tier: ["None", "Top 1,000", "Top 3,000", "Top 10,000", "All"],
    have: (n) => `${n} downloaded`, checking: "Checking…", offline: "No connection", wdl: (n, s) => `Download ${n} (${s})`,
    wupd: (n, s) => `Update: ${n} new (${s})`, upToDate: "Up to date", check: "Check for new clips",
    manage: "Downloaded voices", manageNone: "No downloaded voices", del: "Delete", delQ: (x) => `Delete ${x}?`,
    delBody: "The clips are removed from this device. You can download them again.", delVoice: (x) => `The voice switches to Biret until ${x} is downloaded again.`,
    wordsOf: (l) => `word voices: ${l}`, deleted: "Deleted",
    askTitle: (x) => `${x}: download the voice`, askBody: (x, s) => `${x}'s voice is a separate download (${s}). After that, word lists, practice and games speak in ${x}'s voice, offline too.`,
    cancel: "Cancel", load: "Download", loading: (a, b) => `Downloading… ${a} / ${b}`, done: (x) => `${x} downloaded`, failed: "The download stopped. Try again.",
    nowTitle: (x) => `${x}'s voice is now a separate pack`, nowBody: (x, s) => `The app includes Biret. ${x}'s voice can be downloaded (${s}); until then word lists, practice and games speak in Biret's voice.`,
    toBiret: "Switch to Biret", loadingT: "Downloading…", stopping: "Stopping…", partial: (p) => `Partly downloaded (${p} %)`,
  },
};
// Suomen genetiivi (Máhtten, Sunnán): tekstit lisäävät n:n, joten nimet taivutetaan tässä
const VP_GEN = { "Máhtte": "Máhtte", "Sunná": "Sunná" };
const vpL = () => (typeof sanastoLang === "function" ? sanastoLang() : "fi");
// Luvut tuhaterottimin (testi 10.12.: "1646 uutta" muiden "1 000" -lukujen vieressä)
const vpN = (x) => (typeof x === "number" && Number.isInteger(x) ? x.toLocaleString(vpL() === "en" ? "en" : vpL() === "nb" ? "nb" : "fi") : x);
const vpT = (k, ...a) => { const L = VP_TEXTS[vpL()] || VP_TEXTS.fi; const v = L[k] ?? VP_TEXTS.fi[k]; return typeof v === "function" ? v(...a.map(vpN)) : v; };
const vpNameFi = (v) => (vpL() === "fi" && v === "sunna" ? "Sunná" : VP_NAME[v]);
const vpFmt = (b) => (typeof fmtBytes === "function" ? fmtBytes(b) : `${Math.round(b / 1e6)} MB`);
const vpEsc = (s) => (typeof esc === "function" ? esc(s) : String(s));

let vpState = {};
try { vpState = JSON.parse(localStorage.getItem(VP_KEY) || "{}") || {}; } catch (e) { vpState = {}; }
const vpSave = () => {
  try { localStorage.setItem(VP_KEY, JSON.stringify(vpState)); } catch (e) { /* ei tallennusta */ }
  if (typeof renderVoiceList === "function") renderVoiceList();  // ⤓-merkki pois tai takaisin äänivalinnasta
};
const vpOk = (v) => !VP_PACKS.includes(v) || !!vpState[v];
// Soitettava ääni: valittu, jos se on sovelluksessa tai ladattu, muuten Biret
window.vpVoice = (name) => { const v = (typeof VOICES !== "undefined" && VOICES[name ?? settings.voice]) || "biret"; return vpOk(v) ? v : "biret"; };
window.vpIsPack = (v) => VP_PACKS.includes(v);
const vpCacheOpen = (v) => caches.open("satni-voice-" + v);
const vpFileUrl = (v, f) => `${VP_BASE}s/${v}/${f}.ogg`;
// Korjatut leikkeet (10.12.): packs.json kertoo sisällön tiivisteen tiedostoittain; laitteella olevien versiot
// localStoragessa. Ensimmäinen tarkistus ilman tallennettuja versioita ottaa nykyiset lähtötasoksi.
const VP_VKEY = "satni-vp-ver";
let vpRemote = null;
const vpVer = () => { try { return JSON.parse(localStorage.getItem(VP_VKEY) || "{}") || {}; } catch (e) { return {}; } };
const vpVerSave = (x) => { try { localStorage.setItem(VP_VKEY, JSON.stringify(x)); } catch (e) { /* täynnä */ } };
async function vpRemoteFetch() {
  try {
    const r = await fetch(VP_BASE + "s/packs.json", { cache: "no-cache" });
    if (r.ok) {
      // Ulkoista dataa (10.12. kovennus): vain tiedostonimi -> 6 heksamerkin tiiviste
      const x = await r.json(), out = {};
      for (const v of VP_PACKS) { const m = {}; for (const [f, h] of Object.entries(x?.[v]?.v || {})) if (/^[0-9a-f]{10}$/.test(f) && /^[0-9a-f]{6}$/.test(h)) m[f] = h; out[v] = { v: m }; }
      vpRemote = out;
    }
  } catch (e) { /* ei verkkoa */ }
  return vpRemote;
}
async function vpFixed(v) {
  if (!vpRemote?.[v]?.v) return null;
  const rv = vpRemote[v].v, ver = vpVer(), have = await vpHave(v);
  if (!ver[v]) { ver[v] = {}; for (const f of have) if (rv[f]) ver[v][f] = rv[f]; vpVerSave(ver); return []; }
  return [...have].filter((f) => rv[f] && ver[v][f] && ver[v][f] !== rv[f]);
}
const vpPChecked = {};

// Paketin tiedosto välimuistista (blob) tai null
async function vpBlob(v, f) {
  try { const r = await (await vpCacheOpen(v)).match(vpFileUrl(v, f)); return r ? await r.blob() : null; } catch (e) { return null; }
}
window.vpBlob = vpBlob;
// Soitettava osoite: dl: (omat listat), audio/s/<paketti>/<f>.ogg (ladattu paketti) tai sovelluksen oma tiedosto
window.satniAudioSrc = async (src) => {
  src = String(src || "");
  if (src.startsWith("dl:")) return window.omClipUrl ? window.omClipUrl(src) : null;
  const m = src.match(/^audio\/s\/(mahtte|sunna)\/([^/]+)\.ogg$/);
  if (!m) return src;
  const b = await vpBlob(m[1], m[2]);
  return b ? URL.createObjectURL(b) : null;
};
window.vpNeedsPage = (src) => /^(dl:|audio\/s\/(mahtte|sunna)\/)/.test(String(src || ""));
// Sanaston äänite Audio-elementtinä heti (pelien odotus kuuntelee sen ended-tapahtumaa); paketin tiedosto haetaan
// välimuistista, ja sen puuttuessa soi Biret. a.vpStop() estää myöhästyneen soiton, kun ääni ehdittiin pysäyttää.
window.sayAudio = (voice, text) => {
  const idx = (typeof sayIndex !== "undefined" && sayIndex) || {};
  const bn = idx.biret?.[text], bpath = bn != null ? `audio/s/biret/${bn}.ogg` : null;
  const n = idx[voice]?.[text];
  const a = new Audio();
  let dead = false, url = null;
  a.vpStop = () => { dead = true; };
  if (!VP_PACKS.includes(voice) || n == null || !vpOk(voice)) { if (n != null || bpath) a.src = n != null && vpOk(voice) && !VP_PACKS.includes(voice) ? `audio/s/${voice}/${n}.ogg` : bpath; return a; }
  vpBlob(voice, n).then((b) => {
    if (dead) return;
    if (b) { url = URL.createObjectURL(b); a.src = url; } else if (bpath) a.src = bpath; else { a.dispatchEvent(new Event("error")); return; }
    a.play().catch(() => {});
  });
  const free = () => { if (url) { URL.revokeObjectURL(url); url = null; } };
  a.addEventListener("ended", free); a.addEventListener("error", free);
  return a;
};

// --- Lataus ---
const vpFiles = (v) => [...new Set(Object.values(((typeof sayIndex !== "undefined" && sayIndex) || {})[v] || {}))];
// Laitteella olevat leikkeet muistissa (puhelintesti 10.12.: cache.keys() 4 396 merkinnälle vei 3 s Androidilla, ja
// Äänipakettien piirto luki sen neljästi = 14 s). Päivittyy latauksessa ja poistossa; sivun latauksessa luetaan kerran.
const vpHaveMemo = {};
let vpWordsMemo = null;
window.vpWordsDirty = () => { vpWordsMemo = null; };
// Asetukset avattaessa luetaan valmiiksi taustalla (ensimmäinen luku vie Androidilla sekunteja)
window.vpWarm = () => { for (const k in vpWPend) delete vpWPend[k];  // lataamaton valinta ei jää, kun Asetukset avataan uudelleen (puhelintesti 10.12.)
  for (const v of VP_PACKS) if (vpState[v]) vpHave(v); vpWordsHave(); };
async function vpHave(v) {
  if (vpHaveMemo[v]) return vpHaveMemo[v];
  return (vpHaveMemo[v] = (async () => {
    try { return new Set((await (await vpCacheOpen(v)).keys()).map((r) => r.url.split("/").pop().replace(/\.ogg$/, ""))); } catch (e) { return new Set(); }
  })());
}
async function vpMissing(v) {
  if (typeof sayIndexReady === "function") await sayIndexReady();
  const have = await vpHave(v);
  return vpFiles(v).filter((f) => !have.has(f));
}
async function vpDownload(v, signal, prog, only) {
  const files = only || await vpMissing(v), c = await vpCacheOpen(v), total = only ? only.length : vpFiles(v).length;
  let i = 0, ok = 0, bytes = 0, list = files;
  const failed = [];
  const base = only ? 0 : total - files.length;
  const work = async () => {
    while (i < list.length && !signal.aborted) {
      const f = list[i++];
      try {
        const r = await fetch(vpFileUrl(v, f), only ? { signal, cache: "no-cache" } : { signal }); if (!r.ok) throw new Error(r.status);
        bytes += Number(r.headers.get("content-length")) || 6000;
        await c.put(vpFileUrl(v, f), r); ok++; (await vpHave(v)).add(f);
        if (vpRemote?.[v]?.v?.[f]) { const ver = vpVer(); (ver[v] ||= {})[f] = vpRemote[v].v[f]; vpVerSave(ver); }
      } catch (e) { if (list === files) failed.push(f); }
      prog(base + ok, total, bytes);
    }
  };
  await Promise.all([work(), work(), work(), work(), work(), work()]);
  // Yksittäiset katkokset (10.12.: 3 / 4 396 epäonnistui, toisella yrityksellä 200): uusi kierros epäonnistuneille
  if (failed.length && !signal.aborted) { list = failed; i = 0; await Promise.all([work(), work()]); }
  const fail = files.length - ok;
  // Asennettu, kun lähes kaikki ovat laitteella (yksittäinen puuttuva sana soi Biretillä)
  if (!only && !signal.aborted && base + ok >= total * 0.98) { vpState[v] = 1; vpSave(); }
  return { ok, fail, done: !!vpState[v] };
}
async function vpDelete(v) {
  try { await caches.delete("satni-voice-" + v); } catch (e) { /* ei välimuistia */ }
  delete vpHaveMemo[v];
  delete vpState[v]; vpSave();
}

// --- Ikkunat ---
function vpDialog(html) {
  const d = document.createElement("dialog");
  d.className = "exp-dlg om-dlg vp-dlg";
  d.innerHTML = html;
  document.body.appendChild(d);
  d.addEventListener("close", () => setTimeout(() => d.remove(), 0));
  d.showModal();
  return d;
}
const vpBtn = (act, label, cls = "") => `<button type="button" class="chip-btn ${cls}" data-vp="${act}">${vpEsc(label)}</button>`;
// Edistyminen: palkki ja rivi "45 % · 11 / 25 Mt · 1,4 Mt/s" (käyttäjä 10.12.: numerot yksin näyttivät kesken jääneiltä)
const vpProgBox = (st = {}) => `<div class="vp-progbox"><div class="progress om-bar"><div style="width:${st.pc || 0}%"></div></div><span class="small muted vp-progtxt">${vpEsc(st.txt || "")}</span></div>`;
// box: elementti tai funktio, joka palauttaa nykyisen elementin (Asetusten rivi piirretään välillä uudelleen); st: tila talteen
function vpProgFn(box, sizeTotal, st = {}) {
  const t0 = Date.now();
  return (a, b, bytes) => {
    const el = typeof box === "function" ? box() : box;
    st.pc = Math.round(100 * a / Math.max(1, b));
    const sec = (Date.now() - t0) / 1000, sp = sec > 1 ? bytes / sec : 0;
    st.txt = [`${st.pc} %`, `${vpFmt(sizeTotal * a / Math.max(1, b))} / ${vpFmt(sizeTotal)}`, sp ? `${vpFmt(sp)}/s` : ""].filter(Boolean).join(" · ");
    if (!el) return;
    const bar = el.querySelector(".om-bar > div"); if (bar) bar.style.width = st.pc + "%";
    const txt = el.querySelector(".vp-progtxt"); if (txt) txt.textContent = st.txt;
  };
}
// Yksi lataus pakettia kohden (käyttäjä 10.12.: äänivalinnasta ja Äänipaketeista sai kaksi rinnakkain):
// Asetusten rivi ja ikkuna seuraavat samaa tilaa
const vpRun = {};
function vpStart(v) {
  if (vpRun[v]) return vpRun[v];
  const job = vpRun[v] = { ac: new AbortController(), st: {} };
  job.p = vpDownload(v, job.ac.signal, vpProgFn(() => document.querySelector(`.vp-prow[data-v="${v}"]`), VP_SIZE[v], job.st))
    .finally(() => { delete vpRun[v]; vpRender(); });
  vpRender();
  return job;
}
const vpLeft = async (v) => VP_SIZE[v] * (await vpMissing(v)).length / Math.max(1, vpFiles(v).length);
// Lataus edistymisineen; resolve(true), kun paketti on laitteella
function vpDownloadDialog(v, title, body, extra = "") {
  return new Promise((resolve) => {
    const size = vpFmt(VP_SIZE[v]);
    const d = vpDialog(`<h2>${vpEsc(title)}</h2><p>${vpEsc(body)}</p><p class="om-prog" aria-live="polite"></p>` +
      `<div class="dialog-actions">${extra}${vpBtn("cancel", vpT("cancel"))}${vpBtn("load", vpT("dl", size), "primary")}</div>`);
    vpLeft(v).then((x) => { const b = d.querySelector("[data-vp=load]"); if (b && !ac && x < VP_SIZE[v] * 0.98) b.textContent = vpT("dl", vpFmt(x)); });
    let ac = null, result = false, tick = null;
    d.addEventListener("close", () => { clearInterval(tick); ac?.abort(); resolve(result); vpRender(); });
    d.addEventListener("click", async (e) => {
      const act = e.target.closest("[data-vp]")?.dataset.vp;
      if (act === "cancel") { d.close(); return; }
      if (act === "biret") { result = "biret"; d.close(); return; }
      if (act !== "load" || ac) return;
      run(e.target.closest("[data-vp]"));
    });
    const run = async (lb) => {
      if (!vpRun[v] && navigator.onLine === false) { d.querySelector(".om-prog").textContent = vpT("offline"); return; }
      const job = vpStart(v); ac = job.ac;
      // Latauksen ajaksi Lataa-painike pois, Peruuta keskeyttää; palkki ja nopeus (sama tila kuin Asetusten rivillä)
      lb.hidden = true;
      d.querySelector("[data-vp=biret]")?.setAttribute("hidden", "");
      const p = d.querySelector(".om-prog"); p.innerHTML = vpProgBox(job.st);
      tick = setInterval(() => { const b = p.querySelector(".om-bar > div"); if (b) b.style.width = (job.st.pc || 0) + "%"; const x = p.querySelector(".vp-progtxt"); if (x) x.textContent = job.st.txt || ""; }, 300);
      const r = await job.p; clearInterval(tick);
      if (ac.signal.aborted) return;
      if (r.done) { result = true; if (typeof toast === "function") toast(vpT("done", VP_NAME[v])); d.close(); vpRender(); }
      else { p.textContent = vpT("failed"); lb.hidden = false; lb.textContent = vpT("dl", vpFmt(await vpLeft(v))); ac = null; }
    };
    if (vpRun[v]) run(d.querySelector("[data-vp=load]"));  // lataus jo käynnissä: näytetään sen eteneminen
  });
}
// Äänen valinta Asetuksissa: ladattava ääni ilman pakettia kysyy latausta (true = valinta voimassa)
window.vpPickVoice = async (name) => {
  const v = (typeof VOICES !== "undefined" && VOICES[name]) || "biret";
  if (vpOk(v)) return true;
  return (await vpDownloadDialog(v, vpT("askTitle", VP_NAME[v]), vpT("askBody", vpNameFi(v), vpFmt(VP_SIZE[v])))) === true;
};
// Päivityksen jälkeen: valittuna Máhtte tai Sunná ilman pakettia (kerran käynnistystä kohden)
let vpNoticeShown = false;
window.vpStartupCheck = async () => {
  if (vpNoticeShown || typeof settings === "undefined") return;
  const v = VOICES[settings.voice];
  if (!VP_PACKS.includes(v) || vpOk(v)) return;
  // Vanha asennus, jossa paketin äänet jo välimuistissa (esim. tyhjennetty tila): merkitään asennetuksi
  if (!(await vpMissing(v)).length) { vpState[v] = 1; vpSave(); return; }
  if (document.querySelector("dialog[open]")) { setTimeout(window.vpStartupCheck, 3000); return; }
  vpNoticeShown = true;
  const r = await vpDownloadDialog(v, vpT("nowTitle", vpNameFi(v)), vpT("nowBody", vpNameFi(v), vpFmt(VP_SIZE[v])), vpBtn("biret", vpT("toBiret")));
  if (r === "biret") { settings.voice = "Biret"; saveSettings(); if (typeof renderVoiceList === "function") renderVoiceList(); if (typeof renderSettingsSummary === "function") renderSettingsSummary(); }
};

// --- Asetukset: Äänipaketit ja Ladatut äänet ---
const vpWState = () => { try { return JSON.parse(localStorage.getItem(VP_WKEY) || "{}") || {}; } catch (e) { return {}; } };
const vpWSave = (s) => { try { localStorage.setItem(VP_WKEY, JSON.stringify(s)); } catch (e) { /* ei tallennusta */ } };
const vpWLangs = ["fi", "nb", "en"];
async function vpWordsCache() { try { return await caches.open("satni-words"); } catch (e) { return null; } }
// Ladatut sanaäänet kielittäin: { fi: { n, bytes, urls } }
// Koko arvioidaan leikkeiden määrästä (ennen: oma cache.match jokaiselle leikkeelle, 1 000 leikettä = 2,8 s)
async function vpWordsHave() {
  if (vpWordsMemo) return vpWordsMemo;
  return (vpWordsMemo = (async () => {
    const out = Object.fromEntries(vpWLangs.map((l) => [l, { n: 0, bytes: 0, urls: [] }]));
    const c = await vpWordsCache();
    if (!c) return out;
    for (const req of await c.keys()) {
      const m = req.url.match(/\/sana\/(fi|nb|en)-[^/?]+\.ogg(\?|$)/);
      if (!m) continue;
      const o = out[m[1]]; o.n++; o.urls.push(req.url); o.bytes += VP_CLIP[m[1]];
    }
    return out;
  })());
}
// Valitun tason puuttuvat tekstit (etäluettelosta, rank sanat.json:n kolmas kenttä)
// Palauttaa ladattavat tekstit; .fresh = uudet, .fixed = korjatut (laitteella vanha versio)
function vpWordsWanted(idx, lang, tier, have) {
  const exact = new Set(have.urls), base = new Set(have.urls.map((u) => u.split("?")[0]));
  const fresh = [], fixed = [];
  for (const [t, v] of Object.entries(idx?.[lang] || {})) {
    if (!((v[2] ?? 1e9) < tier || tier >= 1e9)) continue;
    if (!base.has(VP_BASE + v[0])) fresh.push(t);
    else if (v[3] && !exact.has(window.omWUrl(v))) fixed.push(t);
  }
  const out = fresh.concat(fixed); out.fresh = fresh.length; out.fixed = fixed.length;
  return out;
}
let vpBusy = null;
const vpWChecked = {};
const vpWPend = {};  // napautettu mutta ei ladattu taso (ei tallenneta: käyttäjä 10.12.)  // tällä käynnillä tarkistettu (näytetään Ajan tasalla)
// Uusin luettelo GitHubista (käyttäjän valinnasta tai Tarkista-painikkeesta): uudet käännökset näkyvät Päivitä-painikkeena
async function vpCheck() {
  if (vpBusy) return;
  if (navigator.onLine !== false && typeof omRemoteFetch === "function") {
    vpBusy = vpT("checking"); vpRender();
    try { await omRemoteFetch(); } catch (e) { /* ei verkkoa */ }
    vpBusy = null;
  }
  vpRender();
}
// Vain uusin piirto kirjoittaa (10.12.: latauksen aikana alkanut hidas piirto valmistui viimeisenä ja jätti
// valmiin paketin riville "Ladataan… 100 %")
let vpRenderSeq = 0;
async function vpRender() {
  const box = document.getElementById("vp-packs"), man = document.getElementById("vp-manage");
  if (!box) return;
  const seq = ++vpRenderSeq;
  if (!box.children.length) box.innerHTML = `<p class="muted small">${vpEsc(vpT("checking"))}</p>`;
  document.getElementById("vp-head").textContent = vpT("head");
  document.getElementById("vp-note").textContent = vpT("note");
  if (typeof sayIndexReady === "function") await sayIndexReady();
  const rows = [];
  for (const v of VP_PACKS) {
    const miss = (await vpMissing(v)).length, total = vpFiles(v).length;
    // Ei ladattu = katkoviiva ja latauskuvake; ladattu = vihreä ✓ ja Tarkista päivitykset (käyttäjä 10.12.)
    const fixed = vpOk(v) && !miss && vpRemote ? await vpFixed(v) : null;
    let btn, stat;
    if (vpRun[v]) { stat = vpT("loadingT"); btn = vpBtn("stop:" + v, vpT("cancel")); }
    else if (!vpOk(v)) { stat = miss < total ? vpT("partial", Math.round(100 * (total - miss) / total)) : vpT("notYet"); btn = vpBtn("pack:" + v, "⤓ " + vpT("dl", vpFmt(VP_SIZE[v] * (miss / Math.max(1, total)))), "primary"); }
    else if (miss) { stat = vpT("ok"); btn = vpBtn("pack:" + v, vpT("upd", miss, vpFmt(miss * 6000))); }
    else if (fixed && fixed.length) { stat = "✓ " + vpT("ok"); btn = vpBtn("fix:" + v, `${vpT("updB")}: ${vpT("nFixed", fixed.length)} (${vpFmt(fixed.length * 6000)})`, "primary"); }
    else { stat = "✓ " + vpT("ok"); btn = vpPChecked[v] ? `<span class="small vp-ok">✓ ${vpEsc(vpT("upToDate"))}</span>` : vpBtn("precheck:" + v, vpT("recheck")); }
    rows.push(`<div data-v="${v}" class="vp-prow ${vpOk(v) && !vpRun[v] ? "vp-done" : "vp-notdl"}"><div class="vp-row"><div class="vp-txt"><b>${vpEsc(VP_NAME[v])}</b><span class="muted small">${vpEsc(vpT("packDesc"))}</span><span class="small vp-stat">${vpEsc(stat)}</span></div>${btn}</div>${vpRun[v] ? vpProgBox(vpRun[v].st) : ""}</div>`);
  }
  const ws = vpWState(), have = await vpWordsHave(), idx = (typeof omRemoteAudio !== "undefined" && omRemoteAudio) || null;
  // Lataa lisää ääniä (käyttäjä 10.12.): tasot painikkeina; ladattu taso = ✓ ja Tarkista päivitykset (uudet ja korjatut)
  rows.push(`<div class="vp-sub"><b>${vpEsc(vpT("words"))}</b><span class="muted small">${vpEsc(vpT("wordsDesc"))}</span></div>`);
  for (const l of vpWLangs) {
    if (ws[l] && !have[l].n && !vpBusy) { delete ws[l]; vpWSave(ws); }  // valittu ilman latausta (v1049–1051)
    const saved = ws[l] || 0, tier = vpWPend[l] || saved, ti = VP_TIERS.indexOf(tier);
    const seg = `<div class="vp-seg" role="group" aria-label="${vpEsc(vpT("lang")[l])}">` + VP_TIERS.slice(1).map((n, i) =>
      `<button type="button" class="vp-seg-b" data-vp="tier:${l}:${n}" aria-pressed="${n === tier}"${n === tier && n !== saved ? ' data-pend="1"' : ""}>${vpEsc(vpT("tierB")[i])}</button>`).join("") + `</div>`;
    let stat = vpT("notYet"), act = "";
    const chk = vpWChecked[l];
    if (tier) {
      const need = idx ? vpWordsWanted(idx, l, tier, have[l]) : null;
      const tn = vpT("tier")[ti] || "";
      if (need && need.length) {
        stat = have[l].n ? vpT("have", have[l].n) : vpT("notYet");
        const parts = [need.fresh ? vpT("nNew", need.fresh) : "", need.fixed ? vpT("nFixed", need.fixed) : ""].filter(Boolean).join(", ");
        act = vpBtn("words:" + l, `${have[l].n ? vpT("updB") : vpT("load")}: ${parts} (${vpFmt(need.length * VP_CLIP[l])})`, "primary");
      } else if (need) {
        stat = `✓ ${vpT("doneTier", tn, have[l].n)}`;
        act = chk ? `<span class="small vp-ok">✓ ${vpEsc(vpT("upToDate"))}</span>` : vpBtn("recheck:" + l, vpT("recheck"));
      } else act = vpBtn("words:" + l, vpT("load"), "primary");
    } else if (have[l].n) stat = vpT("have", have[l].n);
    rows.push(`<div data-l="${l}" class="vp-wrow${tier && stat.startsWith("✓") ? " vp-done" : ""}"><div class="vp-row"><div class="vp-txt"><b>${vpEsc(vpT("lang")[l])}</b><span class="muted small vp-stat">${vpEsc(stat)}</span></div>${act ? `<div class="vp-acts">${act}</div>` : ""}</div>${seg}</div>`);
  }
  rows.push(`<p class="om-prog vp-prog" aria-live="polite">${vpBusy ? vpEsc(vpBusy) : ""}</p>`);
  if (seq !== vpRenderSeq) return;
  box.innerHTML = rows.join("");
  // Ladatut äänet: koko ja poisto
  if (!man) return;
  const items = [];
  for (const v of VP_PACKS) {
    const h = await vpHave(v);
    if (h.size) items.push({ k: "pack:" + v, name: VP_NAME[v], size: VP_SIZE[v] * h.size / Math.max(1, vpFiles(v).length) });
  }
  for (const l of vpWLangs) if (have[l].n) items.push({ k: "words:" + l, name: vpT("wordsOf", vpT("lang")[l]), size: have[l].bytes, n: have[l].n });
  const total = items.reduce((s, x) => s + x.size, 0);
  if (seq !== vpRenderSeq) return;
  document.getElementById("vp-manage-sum").textContent = vpT("manage") + (total ? ` · ${vpFmt(total)}` : "");
  man.innerHTML = items.length ? items.map((x) => `<div class="vp-row"><div class="vp-txt"><b>${vpEsc(x.name)}</b><span class="muted small">${vpEsc(vpFmt(x.size))}${x.n ? " · " + vpEsc(vpT("have", x.n)) : ""}</span></div>${vpBtn("del-" + x.k, vpT("del"), "danger-btn")}</div>`).join("")
    : `<p class="muted small">${vpEsc(vpT("manageNone"))}</p>`;
}
window.vpRender = vpRender;
async function vpWordsRun(l) {
  if (vpBusy) return;
  const p = () => document.querySelector("#vp-packs .vp-prog");
  if (navigator.onLine === false) { if (p()) p().textContent = vpT("offline"); return; }
  vpBusy = vpT("checking"); if (p()) p().textContent = vpBusy;
  const idx = typeof omRemoteFetch === "function" ? await omRemoteFetch() : null;
  if (!idx) { vpBusy = null; if (p()) p().textContent = vpT("offline"); return; }
  const ws = vpWState(); if (vpWPend[l]) { ws[l] = vpWPend[l]; vpWSave(ws); delete vpWPend[l]; }  // tallennus vasta latauksessa
  const tier = ws[l] || 0, have = await vpWordsHave();
  const need = vpWordsWanted(idx, l, tier, have[l]);
  if (need.length && typeof omWordsDownload === "function") {
    const ac = new AbortController(); vpWAc[l] = ac;
    const row = document.querySelector(`.vp-wrow[data-l="${l}"]`);
    row?.querySelectorAll("button").forEach((b) => { b.disabled = true; });
    // Peruuta myös sanaäänille (testi 10.12.: vain Máhtella ja Sunnálla oli Peruuta)
    const acts = row?.querySelector(".vp-acts");
    if (acts) acts.innerHTML = vpBtn("wstop:" + l, vpT("cancel"));
    else row?.querySelector(".vp-row")?.insertAdjacentHTML("beforeend", `<div class="vp-acts">${vpBtn("wstop:" + l, vpT("cancel"))}</div>`);
    if (row && !row.querySelector(".om-bar")) row.insertAdjacentHTML("beforeend", `<div class="progress om-bar"><div></div></div>`);
    await omWordsDownload(need, l, ac.signal, (a, b) => {
      vpBusy = vpT("loading", a, b);
      const st = row?.querySelector(".vp-stat"); if (st) st.textContent = vpBusy;
      const bar = row?.querySelector(".om-bar > div"); if (bar) bar.style.width = `${Math.round(100 * a / b)}%`;
    });
  }
  const stopped = vpWAc[l]?.signal.aborted; delete vpWAc[l];
  vpBusy = null; vpWChecked[l] = !stopped;
  vpRender();
}
const vpWAc = {};

document.addEventListener("click", async (e) => {
  const b = e.target.closest?.("#vp-packs [data-vp], #vp-manage [data-vp]");
  if (!b) return;
  const act = b.dataset.vp;
  // Asetuksissa lataus suoraan rivillä (käyttäjä 10.12.: ei erillistä ikkunaa); Lataa -> Peruuta, palkki ja nopeus
  if (act.startsWith("pack:")) {
    const v = act.slice(5);
    if (vpRun[v]) return;
    if (navigator.onLine === false) { if (typeof toast === "function") toast(vpT("offline")); return; }
    const job = vpStart(v), r = await job.p;
    if (!job.ac.signal.aborted && typeof toast === "function") toast(r.done ? vpT("done", VP_NAME[v]) : vpT("failed"));
    return;
  }
  if (act.startsWith("wstop:")) {
    const l = act.slice(6); vpWAc[l]?.abort(); b.disabled = true;
    const st = b.closest(".vp-wrow")?.querySelector(".vp-stat"); if (st) st.textContent = vpT("stopping");
    return;
  }
  if (act.startsWith("stop:")) {
    const v = act.slice(5); vpRun[v]?.ac.abort();
    b.disabled = true; const st = b.closest(".vp-prow")?.querySelector(".vp-stat"); if (st) st.textContent = vpT("stopping");
    return;
  }
  if (act === "check") { vpCheck(); return; }
  if (act.startsWith("precheck:")) {
    const v = act.slice(9); vpBusy = vpT("checking"); vpRender();
    await vpRemoteFetch(); vpBusy = null; vpPChecked[v] = !!vpRemote; if (!vpRemote && typeof toast === "function") toast(vpT("offline"));
    vpRender(); return;
  }
  if (act.startsWith("fix:")) {
    const v = act.slice(4), files = await vpFixed(v), p = document.querySelector("#vp-packs .vp-prog");
    if (!files?.length) return;
    vpBusy = vpT("loading", 0, files.length);
    await vpDownload(v, new AbortController().signal, (a, b) => { vpBusy = vpT("loading", a, b); if (p) p.textContent = vpBusy; }, files);
    vpBusy = null; vpPChecked[v] = true; vpRender(); return;
  }
  if (act.startsWith("tier:")) {
    const [, l, n] = act.split(":"), x = Number(n);
    if (x === (vpWState()[l] || 0)) delete vpWPend[l]; else vpWPend[l] = x;
    vpWChecked[l] = false; vpCheck(); return;
  }
  if (act.startsWith("recheck:")) { const l = act.slice(8); await vpCheck(); vpWChecked[l] = true; vpRender(); return; }
  if (act.startsWith("words:") || act.startsWith("check:")) { vpWordsRun(act.split(":")[1]); return; }
  if (!act.startsWith("del-")) return;
  const [kind, x] = act.slice(4).split(":");
  const name = kind === "pack" ? VP_NAME[x] : vpT("wordsOf", vpT("lang")[x]);
  const inUse = kind === "pack" && VOICES[settings.voice] === x;
  const d = vpDialog(`<h2>${vpEsc(vpT("delQ", name))}</h2><p>${vpEsc(vpT("delBody"))}${inUse ? " " + vpEsc(vpT("delVoice", VP_NAME[x])) : ""}</p>` +
    `<div class="dialog-actions">${vpBtn("no", vpT("cancel"))}${vpBtn("yes", vpT("del"), "danger-btn")}</div>`);
  d.addEventListener("click", async (ev) => {
    const a = ev.target.closest("[data-vp]")?.dataset.vp;
    if (a === "no") d.close();
    if (a !== "yes") return;
    d.close();
    if (kind === "pack") {
      await vpDelete(x);
      if (inUse) { settings.voice = "Biret"; saveSettings(); if (typeof renderVoiceList === "function") renderVoiceList(); if (typeof renderSettingsSummary === "function") renderSettingsSummary(); }
    } else {
      const c = await vpWordsCache(), have = await vpWordsHave();
      if (c) for (const u of have[x].urls) await c.delete(u);
      vpWordsMemo = null;
      const ws = vpWState(); delete ws[x]; vpWSave(ws);
      if (typeof omWordAudioLoad === "function") { await omWordAudioLoad(true); if (typeof omSyncHarj === "function") omSyncHarj(); }
    }
    if (typeof toast === "function") toast(vpT("deleted"));
    vpRender();
    if (typeof omRenderWordsDl === "function") omRenderWordsDl();
  });
});
setTimeout(() => { window.vpStartupCheck().catch(() => {}); }, 2500);
