/* Äänipaketit (käyttäjä 10.12.): sovelluksessa Harri, norja, englanti ja Biret. Máhtte ja Sunná ladattavina
   paketteina (sanastojen sanat ja lauseet, sombyduodji.github.io/satni-audio-sme/s/<ääni>/<hash>.ogg; hash = saamenkielisen
   tekstin MD5:n 10 ensimmäistä merkkiä, sama kuin audio/s/index.json:ssa, joten sama teksti on aina sama tiedosto).
   Sanaäänet (fi/nb/en) Top 1 000 / 3 000 / 10 000 / Kaikki pohjoissaamen sanan yleisyyden mukaan (sanat.json, omat.js
   lataa). Päivitys hakee vain puuttuvat. Kaikki Cache Storageen (satni-voice-<ääni>, satni-words); verkkoon vain
   käyttäjän pyynnöstä. Paketin puuttuessa soi Biret (vpVoice), sanakortti hakee valitun äänen verkosta kuten ennen. */
"use strict";
// DEV-verkkosivu lataa paketit omalta testipalvelimeltaan (käyttäjä 15.12.: säästää GitHubin kaistaa, ja uudet äänet
// näkyvät DEVissä heti, ennen GitHub Pagesin päivitystä). BETA, julkaistu sivu ja sovellukset käyttävät GitHubia.
// Tieto tulee satni-channel.js:stä (SATNI_LOCAL_AUDIO), jonka vain DEV-sivun asennus kirjoittaa; ilman sitä GitHub.
const VP_DEV_HOST = window.SATNI_LOCAL_AUDIO === true;
const VP_BASE = VP_DEV_HOST ? location.origin + "/satni-audio/" : "https://sombyduodji.github.io/satni-audio/";
// Saamen äänet (Máhtte, Sunná, saamen sanaäänet) omassa reposta 1.6.0:sta (käyttäjä 17.12.: satni-audio-sme, oma 1 Gt:n
// Pages-raja; satni-audio jää suomen, norjan ja englannin sanaäänille ja 1.5.x:lle). Vanhalla osoitteella ladatut
// leikkeet siirretään välimuistissa uusiin avaimiin kerran (vpMig), joten mitään ei tarvitse ladata uudelleen.
const VP_SBASE = VP_DEV_HOST ? location.origin + "/satni-audio-sme/" : "https://sombyduodji.github.io/satni-audio-sme/";
const VP_OLD_S = VP_BASE + "s/";
const VP_PACKS = ["mahtte", "sunna"];
const VP_NAME = { mahtte: "Máhtte", sunna: "Sunná" };
const VP_SIZE = { mahtte: 28.5e6, sunna: 27.3e6 };  // s/packs.json (29.12.: 4 802 leikettä)
const VP_KEY = "satni-voicepacks", VP_WKEY = "satni-wordpacks";
const VP_TIERS = [0, 1000, 3000, 10000, 1e9];
const VP_CLIP = { fi: 4900, nb: 5000, en: 4300 };  // keskikoko tavuina (arvio ennen latausta)
const VP_TEXTS = {
  fi: {
    wordsD2: "Sanakortin 🔈 ilman verkkoa ja omien listojen äänet, yleisimmät sanat ensin.", wordsH: "Suomi, norja ja englanti", nSounds: (n) => `${n} ${n === 1 ? "ääni" : "ääntä"}`,
    dl: (s) => `Lataa (${s})`, upd: (n, s) => `Päivitä: ${n} uutta (${s})`, ok: "Ladattu",
    tierB: ["1 000", "3 000", "10 000", "Kaikki"], notYet: "Ei ladattu", doneTier: (t, n) => `${t} ladattu · ${n} ${n === 1 ? "ääni" : "ääntä"}`, recheck: "Tarkista päivitykset", nNew: (n) => `${n} uutta`, nFixed: (n) => `${n} korjattua`, appSounds: "Sovelluksen omat äänet", updB: "Päivitä",
    lang: { fi: "Suomi (Harri)", nb: "Norja", en: "Englanti" }, tier: ["Ei", "Top 1 000", "Top 3 000", "Top 10 000", "Kaikki"],
    have: (n) => `${n} ladattu`, checking: "Tarkistetaan…", offline: "Ei verkkoyhteyttä", wdl: (n, s) => `Lataa ${n} (${s})`,
    wupd: (n, s) => `Päivitä: ${n} uutta (${s})`, upToDate: "Ajan tasalla", check: "Tarkista uudet äänet", fixed: (n) => (String(n) === "1" ? "1 sovelluksen ääni korjattu" : `${n} sovelluksen ääntä korjattu`),
    manage: "Ladatut äänet", manageNone: "Ei ladattuja ääniä", del: "Poista", delQ: (x) => `Poistetaanko ${x}?`,
    delBody: "Äänet poistetaan laitteelta. Ne voi ladata uudelleen.", delVoice: (x) => `Valittu ääni vaihtuu Birettiin, kunnes ${x} ladataan uudelleen.`,
    wordsOf: (l) => `sanaäänet: ${l}`, deleted: "Poistettu",
    askTitle: (x) => `${x}: lataa ääni`, askBody: (x, s) => `${x}n ääni ladataan erikseen (${s}). Sen jälkeen sanastot, harjoitukset ja pelit puhuvat ${x}n äänellä myös ilman verkkoa.`,
    cancel: "Peruuta", load: "Lataa", loading: (a, b) => `Ladataan… ${a} / ${b}`, deleting: (a, b) => `Poistetaan… ${a} / ${b}`, done: (x) => `${x} ladattu`, donePart: (x, n) => `${x} ladattu. ${n} tiedostoa jäi puuttumaan; Päivitä hakee ne (puuttuvat sanat soivat Biretillä).`, failed: "Lataus keskeytyi. Yritä uudelleen.", held: "Palvelin rajoittaa latausta. Lataus jatkuu itsestään hetken kuluttua.",
    nowTitle: (x) => `${x}n ääni on nyt erillinen paketti`, nowBody: (x, s) => `Sovelluksessa on mukana Biret. ${x}n äänen voi ladata (${s}); siihen asti sanastot, harjoitukset ja pelit puhuvat Biretin äänellä.`,
    toBiret: "Vaihda Birettiin", loadingT: "Ladataan…", stopping: "Keskeytetään…", partial: (p) => `Osittain ladattu (${p} %)`,
    smeHead: "Saamen sanojen ääntämiset", smeOf: (x) => `saamen sanat: ${x}`,
    smeTierB: ["5 000", "10 000", "20 000"], smeTier: ["Ei", "Top 5 000", "Top 10 000", "Top 20 000"],
    smeNotYet: "Ei vielä saatavilla. Valintasi on tallessa: sovellus tarkistaa paketin uudelleen myöhemmin.",
    smePartial: (n, t) => `${n} ladattu · ${t} on vielä tekeillä, loput tulevat päivityksinä`,
    smeNew: (n) => `Uusia saamen sanojen ääniä: ${n}. Lataa ne: Asetukset → Äänet ja lataukset.`,
  },
  nb: {
    wordsD2: "🔈 på ordkortet uten nett og lyder til egne lister, de vanligste ordene først.", wordsH: "Finsk, norsk og engelsk", nSounds: (n) => `${n} ${n === 1 ? "lyd" : "lyder"}`,
    dl: (s) => `Last ned (${s})`, upd: (n, s) => `Oppdater: ${n} nye (${s})`, ok: "Lastet ned",
    tierB: ["1 000", "3 000", "10 000", "Alle"], notYet: "Ikke lastet ned", doneTier: (t, n) => `${t} lastet ned · ${n} ${n === 1 ? "lyd" : "lyder"}`, recheck: "Se etter oppdateringer", nNew: (n) => `${n} nye`, nFixed: (n) => `${n} rettet`, appSounds: "Appens egne lyder", updB: "Oppdater",
    lang: { fi: "Finsk (Harri)", nb: "Norsk", en: "Engelsk" }, tier: ["Ingen", "Topp 1 000", "Topp 3 000", "Topp 10 000", "Alle"],
    have: (n) => `${n} lastet ned`, checking: "Sjekker…", offline: "Ingen nettilkobling", wdl: (n, s) => `Last ned ${n} (${s})`,
    wupd: (n, s) => `Oppdater: ${n} nye (${s})`, upToDate: "Oppdatert", check: "Se etter nye lyder", fixed: (n) => (String(n) === "1" ? "1 lyd i appen er rettet" : `${n} lyder i appen er rettet`),
    manage: "Nedlastede lyder", manageNone: "Ingen nedlastede lyder", del: "Slett", delQ: (x) => `Slette ${x}?`,
    delBody: "Lydene slettes fra enheten. De kan lastes ned på nytt.", delVoice: (x) => `Valgt stemme byttes til Biret til ${x} lastes ned igjen.`,
    wordsOf: (l) => `ordlyder: ${l}`, deleted: "Slettet",
    askTitle: (x) => `${x}: last ned stemmen`, askBody: (x, s) => `Stemmen til ${x} lastes ned separat (${s}). Deretter snakker ordlister, øvelser og spill med ${x}s stemme, også uten nett.`,
    cancel: "Avbryt", load: "Last ned", loading: (a, b) => `Laster ned… ${a} / ${b}`, deleting: (a, b) => `Sletter… ${a} / ${b}`, done: (x) => `${x} lastet ned`, donePart: (x, n) => `${x} lastet ned. ${n} filer mangler; Oppdater henter dem (manglende ord spilles med Biret).`, failed: "Nedlastingen stoppet. Prøv igjen.", held: "Serveren begrenser nedlastingen. Den fortsetter av seg selv om litt.",
    nowTitle: (x) => `Stemmen til ${x} er nå en egen pakke`, nowBody: (x, s) => `Appen har Biret med. Stemmen til ${x} kan lastes ned (${s}); til da snakker ordlister, øvelser og spill med Birets stemme.`,
    toBiret: "Bytt til Biret", loadingT: "Laster ned…", stopping: "Avbryter…", partial: (p) => `Delvis lastet ned (${p} %)`,
    smeHead: "Uttale av samiske ord", smeOf: (x) => `samiske ord: ${x}`,
    smeTierB: ["5 000", "10 000", "20 000"], smeTier: ["Ingen", "Topp 5 000", "Topp 10 000", "Topp 20 000"],
    smeNotYet: "Ikke tilgjengelig ennå. Valget ditt er lagret: appen sjekker pakken igjen senere.",
    smePartial: (n, t) => `${n} lastet ned · ${t} er fortsatt under arbeid, resten kommer som oppdateringer`,
    smeNew: (n) => `Nye uttaler av samiske ord: ${n}. Last dem ned: Innstillinger → Lyd og nedlastinger.`,
  },
  en: {
    wordsD2: "🔈 on the word card without a connection, and sounds for your own lists. Most common words first.", wordsH: "Finnish, Norwegian and English", nSounds: (n) => `${n} ${n === 1 ? "sound" : "sounds"}`,
    dl: (s) => `Download (${s})`, upd: (n, s) => `Update: ${n} new (${s})`, ok: "Downloaded",
    tierB: ["1,000", "3,000", "10,000", "All"], notYet: "Not downloaded", doneTier: (t, n) => `${t} downloaded · ${n} ${n === 1 ? "clip" : "clips"}`, recheck: "Check for updates", nNew: (n) => `${n} new`, nFixed: (n) => `${n} fixed`, appSounds: "The app's own sounds", updB: "Update",
    lang: { fi: "Finnish (Harri)", nb: "Norwegian", en: "English" }, tier: ["None", "Top 1,000", "Top 3,000", "Top 10,000", "All"],
    have: (n) => `${n} downloaded`, checking: "Checking…", offline: "No connection", wdl: (n, s) => `Download ${n} (${s})`,
    wupd: (n, s) => `Update: ${n} new (${s})`, upToDate: "Up to date", check: "Check for new clips", fixed: (n) => (String(n) === "1" ? "1 of the app's sounds corrected" : `${n} of the app's sounds corrected`),
    manage: "Downloaded voices", manageNone: "No downloaded voices", del: "Delete", delQ: (x) => `Delete ${x}?`,
    delBody: "The clips are removed from this device. You can download them again.", delVoice: (x) => `The voice switches to Biret until ${x} is downloaded again.`,
    wordsOf: (l) => `word voices: ${l}`, deleted: "Deleted",
    askTitle: (x) => `${x}: download the voice`, askBody: (x, s) => `${x}'s voice is a separate download (${s}). After that, word lists, practice and games speak in ${x}'s voice, offline too.`,
    cancel: "Cancel", load: "Download", loading: (a, b) => `Downloading… ${a} / ${b}`, deleting: (a, b) => `Deleting… ${a} / ${b}`, done: (x) => `${x} downloaded`, donePart: (x, n) => `${x} downloaded. ${n} files are missing; Update fetches them (missing words play in Biret).`, failed: "The download stopped. Try again.", held: "The server is limiting the download. It continues by itself in a moment.",
    nowTitle: (x) => `${x}'s voice is now a separate pack`, nowBody: (x, s) => `The app includes Biret. ${x}'s voice can be downloaded (${s}); until then word lists, practice and games speak in Biret's voice.`,
    toBiret: "Switch to Biret", loadingT: "Downloading…", stopping: "Stopping…", partial: (p) => `Partly downloaded (${p} %)`,
    smeHead: "Sámi word pronunciations", smeOf: (x) => `Sámi words: ${x}`,
    smeTierB: ["5,000", "10,000", "20,000"], smeTier: ["None", "Top 5,000", "Top 10,000", "Top 20,000"],
    smeNotYet: "Not available yet. Your choice is saved: the app will check for the pack again later.",
    smePartial: (n, t) => `${n} downloaded · ${t} is still being made, the rest will come as updates`,
    smeNew: (n) => `New Sámi word pronunciations: ${n}. Download them: Settings → Sounds and downloads.`,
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
const vpCacheOpen = (v) => cacheOpen("satni-voice-" + v);
const vpFileUrl = (v, f) => `${VP_SBASE}s/${v}/${f}.ogg`;
// Välimuistin avain sisällön versiolla (käyttäjä 12.12.: Tarkista päivitykset löytää aina uusitut leikkeet): versio kulkee
// leikkeen mukana myös .satnivoices-tiedostossa, eikä se katoa localStoragen tyhjennyksessä kuten satni-vp-ver
const vpKeyUrl = (v, f, h) => vpFileUrl(v, f) + (h ? "?v=" + h : "");
const vpKeyVer = {};  // { paketti: Map(tiedosto -> versio avaimesta) }
// { paketti: Map(tiedosto -> välimuistin tarkka avain) }: haku tarkalla avaimella (ignoreSearch käy koko välimuistin läpi:
// Motorolassa 0,37 s leikettä kohden, 4 396 leikettä = 27 min)
const vpKeyUrls = {};
// Korjatut leikkeet (10.12.): packs.json kertoo sisällön tiivisteen tiedostoittain; laitteella olevien versiot
// localStoragessa. Ensimmäinen tarkistus ilman tallennettuja versioita ottaa nykyiset lähtötasoksi.
const VP_VKEY = "satni-vp-ver";
let vpRemote = null;
const vpVer = () => { try { return JSON.parse(localStorage.getItem(VP_VKEY) || "{}") || {}; } catch (e) { return {}; } };
const vpVerSave = (x) => { try { localStorage.setItem(VP_VKEY, JSON.stringify(x)); } catch (e) { /* täynnä */ } };
async function vpRemoteFetch() {
  vpRemoteFetch.ok = false;  // tuliko luettelo verkosta (puhelintesti 19.12.: ilman verkkoa "✓ Ajan tasalla", kun luettelo oli jo muistissa)
  // Selain tietää jo, ettei verkkoa ole: ei odoteta hakua (yötesti 20.12.: heti verkon katkettua fetch kesti 10–20 s,
  // jolloin "Tarkistetaan…" jäi näkyviin; sama sääntö kuin omWordsDownloadissa)
  if (navigator.onLine === false) return vpRemote;
  try {
    const r = await fetch(VP_SBASE + "s/packs.json", { cache: "no-cache" });
    if (r.ok) {
      // Ulkoista dataa (10.12. kovennus): vain tiedostonimi -> 6 heksamerkin tiiviste
      const x = await r.json(), out = {};
      for (const v of VP_PACKS) { const m = {}; for (const [f, h] of Object.entries(x?.[v]?.v || {})) if (/^[0-9a-f]{10}$/.test(f) && /^[0-9a-f]{6}$/.test(h)) m[f] = h; out[v] = { v: m }; }
      vpRemote = out; vpRemoteFetch.ok = true;
    }
  } catch (e) { /* ei verkkoa */ }
  return vpRemote;
}
// Uusitut leikkeet: versio avaimesta, vanhoilla (ennen 12.12. ladatuilla) satni-vp-ver:stä; kun kumpaakaan ei ole
// (ladattu ilman packs.json:ia, localStorage tyhjennetty, palautettu tiedostosta), laitteella olevan leikkeen MD5
// lasketaan ja verrataan (ennen: versioton leike oletettiin ajantasaiseksi, joten sen uusittua versiota ei löytynyt)
async function vpFixed(v) {
  if (!vpRemote?.[v]?.v) return null;
  const rv = vpRemote[v].v, ver = vpVer(), have = await vpHave(v), kv = vpKeyVer[v] || new Map();
  const old = bkObjV(ver[v]) ? ver[v] : {}, out = [];
  let learned = 0, c = null;
  for (const f of have) {
    if (!rv[f]) continue;
    const k = kv.get(f) || old[f];
    if (k) { if (k !== rv[f]) out.push(f); continue; }
    try {
      c ||= await vpCacheOpen(v);
      const r = await c.match(vpKeyUrls[v]?.get(f) || vpFileUrl(v, f));
      const h = r ? vpMd5(new Uint8Array(await r.arrayBuffer())).slice(0, 6) : "";
      if (h === rv[f]) { (ver[v] = old)[f] = h; learned++; } else out.push(f);
    } catch (e) { out.push(f); }
  }
  if (learned) vpVerSave(ver);
  return out;
}
const bkObjV = (x) => !!x && typeof x === "object" && !Array.isArray(x);
// MD5 (RFC 1321) vain versiovertailuun packs.json:n tiivisteeseen (Web Crypto ei tarjoa MD5:tä)
const MD5_K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) >>> 0);
function vpMd5(bytes) {
  const K = MD5_K, S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  const n = bytes.length, len = ((n + 8) >>> 6 << 6) + 64, m = new Uint8Array(len);
  m.set(bytes); m[n] = 0x80;
  const dv = new DataView(m.buffer);
  dv.setUint32(len - 8, (n * 8) >>> 0, true); dv.setUint32(len - 4, Math.floor(n / 2 ** 29) >>> 0, true);
  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  const w = new Uint32Array(16);
  for (let o = 0; o < len; o += 64) {
    for (let j = 0; j < 16; j++) w[j] = dv.getUint32(o + 4 * j, true);
    let a = a0, b = b0, c = c0, d = d0;
    for (let i = 0; i < 64; i++) {
      let f, g;
      if (i < 16) { f = (b & c) | (~b & d); g = i; }
      else if (i < 32) { f = (d & b) | (~d & c); g = (5 * i + 1) % 16; }
      else if (i < 48) { f = b ^ c ^ d; g = (3 * i + 5) % 16; }
      else { f = c ^ (b | ~d); g = (7 * i) % 16; }
      const t = d; d = c; c = b;
      const x = (a + f + K[i] + w[g]) >>> 0, r = S[(i >> 4) * 4 + (i % 4)];
      b = (b + ((x << r) | (x >>> (32 - r)))) >>> 0; a = t;
    }
    a0 = (a0 + a) >>> 0; b0 = (b0 + b) >>> 0; c0 = (c0 + c) >>> 0; d0 = (d0 + d) >>> 0;
  }
  return [a0, b0, c0, d0].map((x) => [0, 8, 16, 24].map((s) => ((x >>> s) & 255).toString(16).padStart(2, "0")).join("")).join("");
}
window.vpMd5 = vpMd5;
const vpPChecked = {};

// Paketin tiedosto välimuistista (blob) tai null
async function vpBlob(v, f) {
  try {
    const c = await vpCacheOpen(v), km = vpKeyUrls[v];
    if (!km) vpHave(v);  // avaimet taustalla seuraavia toistoja varten
    const r = km ? (km.has(f) ? await c.match(km.get(f)) : null) : (await c.match(vpFileUrl(v, f))) || await c.match(vpFileUrl(v, f), { ignoreSearch: true });
    return r ? await r.blob() : null;
  } catch (e) { return null; }
}
window.vpBlob = vpBlob;
// Soitettava osoite: dl: (omat listat), audio/s/<paketti>/<f>.ogg (ladattu paketti) tai sovelluksen oma tiedosto
window.satniAudioSrc = async (src) => {
  src = String(src || "");
  if (src.startsWith("dl:")) return window.omClipUrl ? window.omClipUrl(src) : null;
  if (window.laNeeds?.(src)) { const b = await window.laBlob(src); return b ? URL.createObjectURL(b) : null; }
  const m = src.match(/^audio\/s\/(mahtte|sunna)\/([^/]+)\.ogg$/);
  if (!m) return window.afSrc ? window.afSrc(src, true) : src;
  const b = await vpBlob(m[1], m[2]);
  return b ? URL.createObjectURL(b) : null;
};
window.vpNeedsPage = (src) => /^(dl:|audio\/s\/(mahtte|sunna)\/)/.test(String(src || "")) || !!window.laNeeds?.(src) || !!window.afHas?.(String(src || ""));
// Sanaston äänite Audio-elementtinä heti (pelien odotus kuuntelee sen ended-tapahtumaa); paketin tiedosto haetaan
// välimuistista, ja sen puuttuessa soi Biret. a.vpStop() estää myöhästyneen soiton, kun ääni ehdittiin pysäyttää.
window.sayAudio = (voice, text) => {
  const idx = (typeof sayIndex !== "undefined" && sayIndex) || {};
  const bn = idx.biret?.[text], bpath = bn != null ? (window.afSrc || String)(`audio/s/biret/${bn}.ogg`) : null;
  const n = idx[voice]?.[text];
  const a = new Audio();
  let dead = false, url = null;
  a.vpStop = () => { dead = true; };
  if (!VP_PACKS.includes(voice) || n == null || !vpOk(voice)) { if (n != null || bpath) a.src = n != null && vpOk(voice) && !VP_PACKS.includes(voice) ? (window.afSrc || String)(`audio/s/${voice}/${n}.ogg`) : bpath; return a; }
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
// Saamen äänet uuteen osoitteeseen (17.12., 1.6.0): vanhalla osoitteella (satni-audio/s/) ladatut leikkeet ja sanaluettelo
// siirretään kerran uusiin avaimiin (versio ?v= säilyy). Soitto toimii jo ennen siirtoa, koska vpHave ja swHave lukevat
// tiedostonimen osoitteesta riippumatta; siirto vain pitää päivitystarkistukset ja varmuuskopiot yhdessä osoitteessa.
// Taustalla viiveellä, ettei käynnistys hidastu; keskeytynyt siirto jatkuu seuraavalla kerralla (merkki vasta lopuksi).
const VP_MIG_KEY = "satni-sme-moved";
setTimeout(async () => {
  if (typeof caches === "undefined") return;
  try { if (localStorage.getItem(VP_MIG_KEY) === VP_SBASE) return; } catch (e) { /* ei localStoragea */ }
  try {
    let moved = 0;
    for (const name of [...VP_PACKS.map((v) => "satni-voice-" + v), "satni-sme-words"]) {
      if (!(await cacheHas(name))) continue;
      const c = await cacheOpen(name);
      for (const req of await c.keys()) {
        if (!req.url.startsWith(VP_OLD_S)) continue;
        const r = await c.match(req);
        if (r) await c.put(VP_SBASE + "s/" + req.url.slice(VP_OLD_S.length), r);
        await c.delete(req); moved++;
      }
    }
    if (moved) { for (const k in vpHaveMemo) delete vpHaveMemo[k]; swMemo = null; }
    try { localStorage.setItem(VP_MIG_KEY, VP_SBASE); } catch (e) { /* ei localStoragea */ }
  } catch (e) { /* jatkuu seuraavalla käynnistyksellä */ }
}, 5000);
// Asetukset avattaessa luetaan valmiiksi taustalla (ensimmäinen luku vie Androidilla sekunteja)
window.vpWarm = () => { for (const k in vpWPend) delete vpWPend[k];  // lataamaton valinta ei jää, kun Asetukset avataan uudelleen (puhelintesti 10.12.)
  for (const v of VP_PACKS) if (vpState[v]) vpHave(v); vpWordsHave(); };
async function vpHave(v) {
  if (vpHaveMemo[v]) return vpHaveMemo[v];
  return (vpHaveMemo[v] = (async () => {
    const kv = new Map(), ku = new Map();
    try {
      const out = new Set((await (await vpCacheOpen(v)).keys()).map((r) => {
        const m = r.url.match(/\/([^/?]+)\.ogg(?:\?v=([0-9a-f]{6}))?$/), f = m ? m[1] : r.url.split("/").pop();
        if (m?.[2]) kv.set(f, m[2]);
        ku.set(f, r.url);
        return f;
      }));
      vpKeyVer[v] = kv; vpKeyUrls[v] = ku;
      return out;
    } catch (e) { return new Set(); }
  })());
}
async function vpMissing(v) {
  if (typeof sayIndexReady === "function") await sayIndexReady();
  const have = await vpHave(v);
  return vpFiles(v).filter((f) => !have.has(f));
}
// GitHub Pages rajoittaa pyyntöjä (HTTP 429; testi 25.12.: neljä puhelinta latasi yhtä aikaa ~4 600 tiedostoa kukin):
// kaikki lataukset odottavat yhdessä ja jatkavat itsestään, eikä lataus katkea 24 virheeseen. Rajoitusvastaus voi tulla
// ilman CORS-otsaketta, jolloin tila ei näy: silloin no-cors-pyyntö kertoo, vastaako palvelin (verkko poissa = heti virhe).
const AUD_WAITS = [20, 40, 80, 120, 120];  // s; tämän jälkeen luovutetaan kuten ennen
const audHold = { until: 0, n: 0, bad: 0 };
const audSleep = (ms) => new Promise((r) => setTimeout(r, ms));
window.audHeld = () => audHold.until > Date.now();
window.audHoldTxt = () => (window.audHeld() ? vpT("held") : "");
window.audHoldReset = () => { if (!window.audHeld()) { audHold.n = 0; audHold.bad = 0; } };
// Äänileike kokonaan muistiin: virhe, kun 30 s ei tule mitään (jäätynyt yhteys). Hidas lataus, joka etenee, saa kestää
const AUD_STALL_MS = 30000;
window.audGet = async (u, opts = {}) => {
  window.audLast = Date.now();  // lataus käynnissä: äänten tarkistus odottaa (aanitarkistus.js)
  const ac = new AbortController(), s = opts.signal, stop = () => ac.abort();
  if (s?.aborted) stop(); else s?.addEventListener("abort", stop, { once: true });
  let t = 0, late = false;
  const arm = () => { clearTimeout(t); t = setTimeout(() => { late = true; stop(); }, AUD_STALL_MS); };
  try {
    arm();
    const r = await fetch(u, { ...opts, signal: ac.signal });
    if (!r.ok || !r.body?.getReader) return r;
    const rd = r.body.getReader(), parts = []; let n = 0;
    for (;;) { arm(); window.audLast = Date.now(); const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; }
    const h = new Headers({ "content-length": String(n) }); if (r.headers.get("content-type")) h.set("content-type", r.headers.get("content-type"));
    return new Response(new Blob(parts), { status: r.status, headers: h });
  } catch (e) { throw late ? Object.assign(new Error("stalled"), { stalled: true }) : e; } finally { clearTimeout(t); s?.removeEventListener("abort", stop); }
};
// tick: edistymisen piirto odotuksen aikana (näyttää, miksi lataus seisoo, ja lopuksi taas määrän)
window.audFetch = async (u, opts, tick) => {
  const { signal } = opts;
  for (let tries = 0; ;) {
    let waited = false;
    while (window.audHeld()) {
      if (signal?.aborted || navigator.onLine === false) throw new Error("stopped");
      if (!waited) { waited = true; tries = 0; tick?.(); }
      await audSleep(Math.min(500, Math.max(20, audHold.until - Date.now())));
    }
    if (signal?.aborted) throw new Error("stopped");
    if (waited) tick?.();
    const t0 = Date.now();
    let r = null, err = null;
    try { r = await window.audGet(u, opts); } catch (e) { err = e; }
    if (err?.stalled) throw err;
    if (r?.ok) { audHold.n = 0; audHold.bad = 0; return r; }
    if (signal?.aborted) throw err || new Error("stopped");
    if (r) { if (r.status !== 429 && r.status !== 503) throw new Error(r.status); } else {
      if (navigator.onLine === false) throw err;
      await fetch(u, { mode: "no-cors", cache: "no-store", signal });  // hylkäys = palvelimeen ei saada yhteyttä
    }
    if (audHold.until > t0) continue;  // toinen lataaja aloitti jo odotuksen
    if (!r && ++audHold.bad < 4) { if (++tries >= 4) throw err; await audSleep(1000); continue; }  // yksittäinen katkos
    if (audHold.n >= AUD_WAITS.length) throw err || new Error(r.status);
    const ra = Number(r?.headers.get("retry-after")) || 0;
    audHold.until = Date.now() + 1000 * Math.min(300, Math.max(AUD_WAITS[audHold.n++], ra)); audHold.bad = 0;
  }
};
async function vpDownload(v, signal, prog, only) {
  window.audHoldReset();
  if (!vpRemote) await vpRemoteFetch();  // versiot avaimiin (ilman niitä uusitut leikkeet jouduttaisiin tunnistamaan MD5:llä)
  let files = only || await vpMissing(v);
  const c = await vpCacheOpen(v), total = only ? only.length : vpFiles(v).length;
  let i = 0, ok = 0, bytes = 0, streak = 0;
  const failed = [], asked = files.length;
  // Verkko poissa: 24 peräkkäistä virhettä lopettaa (puhelintesti 18.12.: ~25 000 epäonnistunutta pyyntöä ja 50 s)
  const dead = () => streak >= 24 || navigator.onLine === false;
  const base = only ? 0 : total - files.length;
  // Yhdistetyt tiedostot ensin (aanitiedostot.js); loput yksitellen
  if (window.pkFetch) {
    const have = await vpHave(v), of = (f) => vpKeyUrl(v, f, vpRemote?.[v]?.v?.[f] || "");
    const got = await window.pkFetch("satni-voice-" + v, v + "-listat", files.map(of), { signal, oldOf: (b) => vpKeyUrls[v]?.get(b.split("/").pop().slice(0, -4)), prog: (n, by) => prog(base + n, total, by) });
    files = files.filter((f) => {
      const u = of(f); if (!got.has(u)) return true;
      ok++; have.add(f); (vpKeyUrls[v] ||= new Map()).set(f, u); (vpKeyVer[v] ||= new Map()).set(f, vpRemote[v].v[f]); bytes += 6000;
      return false;
    });
  }
  let list = files;
  const work = async () => {
    while (i < list.length && !signal.aborted && !dead()) {
      const f = list[i++];
      try {
        const h = vpRemote?.[v]?.v?.[f] || "", u = vpKeyUrl(v, f, h);
        const r = await window.audFetch(u, only ? { signal, cache: "no-cache" } : { signal }, () => prog(base + ok, total, bytes));
        bytes += Number(r.headers.get("content-length")) || 6000;
        const have = await vpHave(v), oldU = vpKeyUrls[v]?.get(f);
        if (oldU && oldU !== u) await c.delete(oldU);  // vanha versio pois
        await c.put(u, r); ok++; have.add(f); streak = 0;
        (vpKeyUrls[v] ||= new Map()).set(f, u);
        if (h) (vpKeyVer[v] ||= new Map()).set(f, h); else vpKeyVer[v]?.delete(f);
      } catch (e) { if (list === files) failed.push(f); if (!signal.aborted) streak++; }
      prog(base + ok, total, bytes);
    }
  };
  await Promise.all([work(), work(), work(), work(), work(), work()]);
  // Yksittäiset katkokset (10.12.: 3 / 4 396 epäonnistui, toisella yrityksellä 200): uusi kierros epäonnistuneille
  if (failed.length && !signal.aborted && !dead()) { list = failed; i = 0; await Promise.all([work(), work()]); }
  const fail = asked - ok;
  // Asennettu, kun lähes kaikki ovat laitteella (yksittäinen puuttuva sana soi Biretillä)
  if (!only && !signal.aborted && base + ok >= total * 0.98) { vpState[v] = 1; vpSave(); }
  return { ok, fail, done: !!vpState[v] };
}
// Valmis, mutta muutama tiedosto puuttuu (verkkokierros 18.12.: "Sunná ladattu", vaikka 37 puuttui): kerrotaan määrä
const vpDoneMsg = (v, r) => (r && r.fail > 0 ? vpT("donePart", VP_NAME[v], r.fail) : vpT("done", VP_NAME[v]));
async function vpDelete(v) {
  try { await cacheDelete("satni-voice-" + v); } catch (e) { /* ei välimuistia */ }
  delete vpHaveMemo[v]; delete vpKeyVer[v]; delete vpKeyUrls[v];
  const ver = vpVer(); if (ver[v]) { delete ver[v]; vpVerSave(ver); }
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
const vpBtn = (act, label, cls = "") => `<button type="button" class="chip-btn vp-btn ${cls}" data-vp="${act}">${vpEsc(label)}</button>`;
// Sivun ilme (käyttäjä 12.12. "more professional"): lataus-/päivityspainike kuvakkeella, koko erikseen himmeämpänä
const VP_DL_ICON = '<svg class="vp-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const vpDl = (act, label, size) => `<button type="button" class="chip-btn vp-btn vp-btn-dl" data-vp="${act}">${VP_DL_ICON}<span>${vpEsc(label)}</span>${size ? `<span class="vp-size">${vpEsc(size)}</span>` : ""}</button>`;
// Rivin tunnus: äänen alkukirjain tai kielen lyhenne
const vpBadge = (t) => `<span class="vp-badge" aria-hidden="true">${vpEsc(t)}</span>`;
const vpSep = (a, b) => [a, b].filter(Boolean).join(" · ");
// Edistyminen: palkki ja rivi "45 % · 11 / 25 Mt · 1,4 Mt/s" (käyttäjä 10.12.: numerot yksin näyttivät kesken jääneiltä)
const vpProgBox = (st = {}) => `<div class="vp-progbox"><div class="progress om-bar"><div style="width:${st.pc || 0}%"></div></div><span class="small muted vp-progtxt">${vpEsc(st.txt || "")}</span></div>`;
// box: elementti tai funktio, joka palauttaa nykyisen elementin (Asetusten rivi piirretään välillä uudelleen); st: tila talteen
function vpProgFn(box, sizeTotal, st = {}) {
  const t0 = Date.now();
  return (a, b, bytes) => {
    const el = typeof box === "function" ? box() : box;
    st.pc = Math.round(100 * a / Math.max(1, b));
    const sec = (Date.now() - t0) / 1000, sp = sec > 1 ? bytes / sec : 0;
    st.txt = window.audHeld() ? `${st.pc} % · ${window.audHoldTxt()}` : [`${st.pc} %`, `${vpFmt(sizeTotal * a / Math.max(1, b))} / ${vpFmt(sizeTotal)}`, sp ? `${vpFmt(sp)}/s` : ""].filter(Boolean).join(" · ");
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
  vpPend("p", v, true);
  job.p = vpDownload(v, job.ac.signal, vpProgFn(() => document.querySelector(`.vp-prow[data-v="${v}"]`), VP_SIZE[v], job.st))
    // Lataus päättyi (valmis, peruttu tai verkkovirhe): kesken-merkintä pois; se jää vain, jos sovellus suljetaan kesken
    // (Windows-testi 18.12.: verkkovirheen jälkeen käynnistys väitti sovelluksen sulkeutuneen)
    .then((r) => { vpPend("p", v, false); return r; })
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
    vpLeft(v).then((x) => { const b = d.querySelector("[data-vp=load]"); if (b && !ac && x < VP_SIZE[v] * 0.98) { b.textContent = vpT("dl", vpFmt(x)); const p = d.querySelector("p"); if (p) p.textContent = p.textContent.replace(size, vpFmt(x)); } });  // sama koko tekstissä ja napissa (Motorola 18.12.)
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
      if (r.done) { result = true; if (typeof toast === "function") toast(vpDoneMsg(v, r)); d.close(); vpRender(); }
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
  if (jokinAuki()) { setTimeout(window.vpStartupCheck, 3000); return; }
  vpNoticeShown = true;
  const r = await vpDownloadDialog(v, vpT("nowTitle", vpNameFi(v)), vpT("nowBody", vpNameFi(v), vpFmt(VP_SIZE[v])), vpBtn("biret", vpT("toBiret")));
  if (r === "biret") { settings.voice = "Biret"; saveSettings(); if (typeof renderVoiceList === "function") renderVoiceList(); if (typeof renderSettingsSummary === "function") renderSettingsSummary(); }
};

// --- Asetukset: Äänipaketit ja Ladatut äänet ---
const vpWState = () => { try { return JSON.parse(localStorage.getItem(VP_WKEY) || "{}") || {}; } catch (e) { return {}; } };
const vpWSave = (s) => { try { localStorage.setItem(VP_WKEY, JSON.stringify(s)); } catch (e) { /* ei tallennusta */ } };
const vpWLangs = ["fi", "nb", "en"];
async function vpWordsCache() { try { return await cacheOpen("satni-words"); } catch (e) { return null; } }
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
let vpFixes = null;  // { need, bytes }: sovelluksen omia ääniä korjattu, ei vielä ladattu (määrä ja koko näkyvät ennen latausta)
const vpWChecked = {};
const vpWPend = {};  // napautettu mutta ei ladattu taso (ei tallenneta: käyttäjä 10.12.)  // tällä käynnillä tarkistettu (näytetään Ajan tasalla)
// Uusin luettelo GitHubista (käyttäjän valinnasta tai Tarkista-painikkeesta): uudet käännökset näkyvät Päivitä-painikkeena
async function vpCheck() {
  if (vpBusy) return null;
  let ok = false;
  if (navigator.onLine !== false && typeof omRemoteFetch === "function") {
    vpBusy = vpT("checking"); vpRender();
    try { await omRemoteFetch(); ok = !!omRemoteFetch.ok; } catch (e) { /* ei verkkoa */ }
    // Sovelluksen omien äänten korjaukset samalla painalluksella (käyttäjä 26.12.)
    try { const r = await window.afUpdate?.(true); if (r) vpFixes = r.need ? r : null; } catch (e) { /* seuraavalla kerralla */ }
    vpBusy = null;
  }
  await vpRender();  // piirto valmiiksi ennen kuin kutsuja kirjoittaa riville
  return ok;
}
// Vain uusin piirto kirjoittaa (10.12.: latauksen aikana alkanut hidas piirto valmistui viimeisenä ja jätti
// valmiin paketin riville "Ladataan… 100 %")
let vpRenderSeq = 0;
// Lisää sanoja -sivun rivi: kieli tai ääni ja tila, määrät ja painikkeet avautuvat napauttamalla. Auki olevat pysyvät auki uudelleenpiirrossa
const vpAuki = new Set();
const vpRivi = (attr, k, kuva, nimi, stat, ok, seg, act, bar = "") => `<details ${attr} data-k="${k}" class="vp-wrow vp-item vp-d${ok ? " vp-done" : ""}"${vpAuki.has(k) ? " open" : ""}><summary class="vp-row">${kuva}<span class="vp-txt"><b>${vpEsc(nimi)}</b><span class="muted small vp-stat">${vpEsc(stat)}</span></span>${MV_NUOLI}</summary><div class="vp-d-in">${seg}<div class="vp-acts">${act}</div></div>${bar}</details>`;
document.addEventListener("toggle", (e) => { const k = e.target.matches?.(".vp-d") && e.target.dataset.k; if (k) { if (e.target.open) vpAuki.add(k); else vpAuki.delete(k); } }, true);
// Lataukset-sivun rivi: nimi, koko ja Poista
const vpLaite = (nimi, tieto, napit) => `<div class="vp-item"><div class="vp-row"><div class="vp-txt"><b>${vpEsc(nimi)}</b><span class="muted small vp-koko">${vpEsc(tieto)}</span></div><div class="vp-acts">${napit}</div></div></div>`;
function vpPiirra(box, html) {
  // Kohdistus säilyy uudelleenpiirrossa samassa painikkeessa tai saman rivin painikkeessa (AppImage-testi 18.12.)
  const fa = box.contains(document.activeElement) ? document.activeElement.closest("[data-vp]") : null;
  const fv = fa?.dataset.vp, fr = fa?.closest("[data-l], [data-v]"), fsel = fr ? (fr.dataset.l != null ? `[data-l="${CSS.escape(fr.dataset.l)}"]` : `[data-v="${CSS.escape(fr.dataset.v)}"]`) : null;
  box.innerHTML = html;
  if (fa) (box.querySelector(`[data-vp="${CSS.escape(fv)}"]`) || (fsel && (fa.closest(".vp-acts") ? box.querySelector(`${fsel} .vp-acts [data-vp]`) : null)) || (fsel && box.querySelector(`${fsel} [data-vp]`)))?.focus({ preventScroll: true });
}
async function vpRender() {
  const box = document.getElementById("vp-packs");
  if (!box) return;
  const seq = ++vpRenderSeq;
  if (!box.children.length) box.innerHTML = `<p class="muted small">${vpEsc(vpT("checking"))}</p>`;
  window.avRender?.();
  if (typeof sayIndexReady === "function") await sayIndexReady();
  // laite: Lataukset-sivun luettelo (mitä laitteella on); rows: Lisää sanoja
  const rows = [], laite = [];
  // Poisto samalla rivillä kuin lataus (käyttäjä 29.12.: kaikki yhdestä äänestä samassa kortissa)
  const del = (k, name) => vpBtn("del-" + k, vpT("del"), "danger-btn").replace(">", ` aria-label="${vpEsc(vpT("del"))}: ${vpEsc(name)}">`);
  if (vpFixes) laite.push(`<div class="vp-item vp-notdl vp-fixrow"><div class="vp-row">${vpBadge("✎")}<div class="vp-txt"><b>${vpEsc(vpT("appSounds"))}</b><span class="small vp-stat">${vpEsc(vpT("nFixed", vpFixes.need))}</span></div><div class="vp-acts">${vpDl("appfix", vpT("load"), vpFmt(vpFixes.bytes))}</div></div></div>`);
  for (const v of VP_PACKS) {
    const miss = (await vpMissing(v)).length, total = vpFiles(v).length;
    // Ei ladattu = katkoviiva ja latauskuvake; ladattu = vihreä ✓ ja Tarkista päivitykset (käyttäjä 10.12.)
    const fixed = vpOk(v) && !miss && vpRemote ? await vpFixed(v) : null;
    let btn, stat;
    if (vpRun[v]) { stat = vpT("loadingT"); btn = vpBtn("stop:" + v, vpT("cancel")); }
    else if (!vpOk(v)) { stat = miss < total ? vpT("partial", Math.round(100 * (total - miss) / total)) : vpT("notYet"); btn = vpDl("pack:" + v, vpT("load"), vpFmt(VP_SIZE[v] * (miss / Math.max(1, total)))); }
    else if (miss) { stat = vpSep(vpT("ok"), vpT("nNew", miss)); btn = vpDl("pack:" + v, vpT("updB"), vpFmt(miss * 6000)); }
    else if (fixed && fixed.length) { stat = vpSep("✓ " + vpT("ok"), vpT("nFixed", fixed.length)); btn = vpDl("fix:" + v, vpT("updB"), vpFmt(fixed.length * 6000)); }
    else { stat = "✓ " + vpT("ok"); btn = vpPChecked[v] ? `<span class="small vp-ok">✓ ${vpEsc(vpT("upToDate"))}</span>` : vpBtn("precheck:" + v, vpT("recheck")); }
    const onn = (await vpHave(v)).size; if (onn && !vpRun[v]) btn += del("pack:" + v, VP_NAME[v]);
    if (!onn && !vpRun[v]) continue;  // lataamaton ääni valitaan Pohjoissaame-sivulla
    if (vpOk(v) && !vpRun[v]) stat = vpSep(stat, vpFmt(VP_SIZE[v] * onn / Math.max(1, total)) + (VOICES[settings.voice] === v ? "" : " · " + t("unused")));
    laite.push(`<div data-v="${v}" class="vp-prow vp-item ${vpOk(v) && !vpRun[v] ? "vp-done" : "vp-notdl"}"><div class="vp-row"><div class="vp-txt"><b>${vpEsc(VP_NAME[v])}</b><span class="small vp-stat">${vpEsc(stat)}</span></div><div class="vp-acts">${btn}</div></div>${vpRun[v] ? vpProgBox(vpRun[v].st) : ""}</div>`);
  }
  const sw = await swRows(del), swh0 = await swHave();
  rows.push(`<p class="set-intro">${vpEsc(vpT("wordsD2"))}</p><h3 class="set-h">${vpEsc(vpT("smeHead"))}</h3><div class="set-card set-pad">${SW_VOICES.map((v) => sw[v] || "").join("")}</div>`);
  if (window.laRows) {
    const la = await window.laRows(); laite.push(...await window.laRows(true));
    const e = document.getElementById("la-sivu"), h = la.length ? `<h3 class="set-h">${vpEsc(t("lists"))}</h3><div class="set-card set-pad">${la.join("")}</div>` : `<p class="set-note">${vpEsc(t("web"))}</p>`;
    if (seq === vpRenderSeq && e && e.dataset.h !== h) { vpPiirra(e, h); e.dataset.h = h; }
  }
  const ws = vpWState(), have = await vpWordsHave(), idx = (typeof omRemoteAudio !== "undefined" && omRemoteAudio) || null;
  // Lisää sanoja (käyttäjä 10.12., 31.12. avattavina riveinä): tasot painikkeina; ladattu taso = ✓ ja Tarkista päivitykset
  rows.push(`<h3 class="set-h">${vpEsc(vpT("wordsH"))}</h3><div class="set-card set-pad">`);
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
        const parts = [need.fresh ? vpT("nNew", need.fresh) : "", need.fixed ? vpT("nFixed", need.fixed) : ""].filter(Boolean).join(", ");
        stat = vpSep(have[l].n ? vpT("have", have[l].n) : vpT("notYet"), parts);
        act = vpDl("words:" + l, have[l].n ? vpT("updB") : vpT("load"), vpFmt(need.length * VP_CLIP[l]));
      } else if (need) {
        stat = `✓ ${vpT("doneTier", tn, have[l].n)}`;
        act = chk ? `<span class="small vp-ok">✓ ${vpEsc(vpT("upToDate"))}</span>` : vpBtn("recheck:" + l, vpT("recheck"));
      } else { act = have[l].n ? vpBtn("recheck:" + l, vpT("recheck")) : vpDl("words:" + l, vpT("load"));  // ladattu: Tarkista päivitykset (käyttäjä 13.12.)
        if (have[l].n) stat = vpT("have", have[l].n); }  // luettelo ei vielä haettu: ladatut näkyvät silti (Windows-testi 18.12.: "Ei ladattu")
    } else if (have[l].n) stat = vpT("have", have[l].n);
    if (have[l].n) act += del("words:" + l, vpT("wordsOf", vpT("lang")[l]));
    // Lataus käynnissä: edistyminen ja Peruuta myös uudelleenpiirrossa (Samsung-testi 17.12.: Asetusten avaus piirsi rivin
    // uudelleen latauksen alettua, ja edistyminen päivitti irrotettua riviä)
    let bar = "";
    if (vpWAc[l]) { const pr = vpWProg[l]; stat = pr ? vpT("loading", pr[0], pr[1]) : vpT("checking"); act = vpBtn("wstop:" + l, vpT("cancel")); bar = `<div class="progress om-bar"><div style="width:${pr ? Math.round(100 * pr[0] / Math.max(1, pr[1])) : 0}%"></div></div>`; }
    rows.push(vpRivi(`data-l="${l}"`, "w" + l, vpBadge(l === "nb" ? "NO" : l.toUpperCase()), vpT("lang")[l], stat, tier && stat.startsWith("✓"), seg, act, bar));
    if (have[l].n) laite.push(vpLaite(capitalize(vpT("wordsOf", vpT("lang")[l])), vpSep(vpFmt(have[l].bytes), vpT("nSounds", have[l].n)), del("words:" + l, vpT("wordsOf", vpT("lang")[l]))));
  }
  rows.push("</div>");
  for (const v of SW_VOICES) if (swh0[v].size) laite.push(vpLaite(capitalize(vpT("smeOf", SW_NAME[v])), vpSep(vpFmt(swh0[v].size * swClip(v, swState()[v])), vpT("nSounds", swh0[v].size)), del("sme:" + v, vpT("smeOf", SW_NAME[v]))));
  rows.push(`<p class="om-prog vp-prog" aria-live="polite">${vpBusy ? vpEsc(vpBusy) : ""}</p>`);
  if (seq !== vpRenderSeq) return;
  vpPiirra(box, rows.join(""));
  vpPiirra(document.getElementById("vp-laite"), laite.length ? laite.join("") : `<p class="muted vp-tyhja">${vpEsc(t("soundNone"))}</p>`);
  if (window.atRow) document.getElementById("at-alue").innerHTML = window.atRow();
  if (typeof renderVoiceList === "function" && !document.activeElement?.closest?.("#voice-list")) renderVoiceList();
  // Äänet tiedostoon -kortti ajan tasalle (puhelintesti 12.12.: latauksen jälkeen siinä luki yhä "Ei ladattuja ääniä")
  if (typeof window.vxRender === "function") window.vxRender();
  // Palkki: ladattujen koot
  const items = [];
  for (const v of VP_PACKS) {
    const h = await vpHave(v);
    if (h.size) items.push({ k: "pack:" + v, name: VP_NAME[v], size: VP_SIZE[v] * h.size / Math.max(1, vpFiles(v).length) });
  }
  for (const l of vpWLangs) if (have[l].n) items.push({ k: "words:" + l, name: vpT("wordsOf", vpT("lang")[l]), size: have[l].bytes, n: have[l].n });
  const swh = await swHave();
  for (const v of SW_VOICES) if (swh[v].size) items.push({ k: "sme:" + v, name: vpT("smeOf", SW_NAME[v]), size: swh[v].size * swClip(v, swState()[v]), n: swh[v].size });
  if (seq !== vpRenderSeq) return;
  // Yhteensä laitteella (myös tallennetut saamen sanojen ääntämiset)
  const tts = typeof ttsStoreStats === "function" ? await ttsStoreStats().catch(() => null) : null;
  if (seq !== vpRenderSeq) return;
  if (window.laOsat) items.push(...await window.laOsat());
  if (seq !== vpRenderSeq) return;
  const osat = [...items, ...(tts?.bytes ? [{ name: t("ttsStoreHead"), size: tts.bytes }] : [])], kaikki = osat.reduce((s, x) => s + x.size, 0);
  const pane = (id, x) => { const e = document.getElementById(id); if (e) e.textContent = x; };
  pane("vp-laite-h", t("onDevN") + (kaikki ? ": " + vpFmt(kaikki) : ""));
  pane("vp-manage-sum", t("ttsStoreHead") + (tts?.bytes ? ` · ${vpFmt(tts.bytes)}` : ""));
  pane("sum-soundDl", kaikki ? `${t("onDevN")}: ${vpFmt(kaikki)}` : t("soundNone"));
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
  let res = null;
  if (need.length && typeof omWordsDownload === "function") {
    const ac = new AbortController(); vpWAc[l] = ac;
    const row = document.querySelector(`.vp-wrow[data-l="${l}"]`), hadF = !!row?.contains(document.activeElement);
    row?.querySelectorAll("button").forEach((b) => { b.disabled = true; });
    // Peruuta myös sanaäänille (testi 10.12.: vain Máhtella ja Sunnálla oli Peruuta)
    const acts = row?.querySelector(".vp-acts");
    if (acts) acts.innerHTML = vpBtn("wstop:" + l, vpT("cancel"));
    else row?.querySelector(".vp-row")?.insertAdjacentHTML("beforeend", `<div class="vp-acts">${vpBtn("wstop:" + l, vpT("cancel"))}</div>`);
    if (row && !row.querySelector(".om-bar")) row.insertAdjacentHTML("beforeend", `<div class="progress om-bar"><div></div></div>`);
    if (hadF) row.querySelector('[data-vp^="wstop:"]')?.focus({ preventScroll: true });  // näppäimistö Peruuta-painikkeeseen (AppImage-testi 18.12.)
    vpPend("w", l, true);
    res = await omWordsDownload(need, l, ac.signal, (a, b) => {
      a = Math.min(a, b); vpBusy = window.audHoldTxt() || vpT("loading", a, b); vpWProg[l] = [a, b];  // uusintakierros voi laskea yli (2 108 / 2 106)
      const r = document.querySelector(`.vp-wrow[data-l="${l}"]`);  // rivi haetaan joka kerta (uudelleenpiirto vaihtaa sen)
      if (r && !r.querySelector(".om-bar")) r.insertAdjacentHTML("beforeend", `<div class="progress om-bar"><div></div></div>`);
      const st = r?.querySelector(".vp-stat"); if (st) st.textContent = vpBusy;
      const bar = r?.querySelector(".om-bar > div"); if (bar) bar.style.width = `${Math.round(100 * a / b)}%`;
    });
  }
  vpPend("w", l, false);
  const stopped = vpWAc[l]?.signal.aborted; delete vpWAc[l]; delete vpWProg[l];
  // Verkko katkesi (palvelin ei vastaa): ilmoitus ja Lataa takaisin, ei hiljaista "Ei ladattu" -tilaa (Windows-testi 18.12.)
  const failed = !stopped && res && res.fail > 0;
  vpBusy = null; vpWChecked[l] = !stopped && !failed;
  vpRender();
  if (failed && typeof toast === "function") toast(vpT("failed"));
}
const vpWAc = {}, vpWProg = {};

document.addEventListener("click", async (e) => {
  const b = e.target.closest?.(".vp-alue [data-vp]");
  if (!b) return;
  const act = b.dataset.vp;
  // Asetuksissa lataus suoraan rivillä (käyttäjä 10.12.: ei erillistä ikkunaa); Lataa -> Peruuta, palkki ja nopeus
  if (act.startsWith("pack:")) {
    const v = act.slice(5);
    if (vpRun[v]) return;
    // Ilman verkkoa viesti myös riville (puhelintesti 14.12.: lentotilassa ei näkynyt mitään); virhe ei jää hiljaiseksi
    const rowMsg = (m) => { const st = document.querySelector(`.vp-prow[data-v="${v}"] .vp-stat`); if (st) st.textContent = m; if (typeof toast === "function") toast(m); };
    if (navigator.onLine === false) { rowMsg(vpT("offline")); return; }
    let r = null;
    const job = vpStart(v);
    try { r = await job.p; } catch (err) { r = { done: false }; }
    if (!job.ac.signal.aborted) {
      if (r && r.done) { if (typeof toast === "function") toast(vpDoneMsg(v, r)); }
      else setTimeout(() => rowMsg(navigator.onLine === false ? vpT("offline") : vpT("failed")), 50);  // vpRender piirtää rivin ensin
    }
    return;
  }
  // Pysäytys: kohdistettua painiketta ei poisteta käytöstä (kohdistus putoaisi sivulle), vaan merkitään (AppImage-testi 18.12.)
  const stopOff = () => { if (b === document.activeElement) b.setAttribute("aria-disabled", "true"); else b.disabled = true; };
  if ((act.startsWith("wstop:") || act.startsWith("stop:")) && b.getAttribute("aria-disabled") === "true") return;
  if (act.startsWith("wstop:")) {
    const l = act.slice(6); vpWAc[l]?.abort(); stopOff();
    const st = b.closest(".vp-wrow")?.querySelector(".vp-stat"); if (st) st.textContent = vpT("stopping");
    return;
  }
  if (act.startsWith("stop:")) {
    const v = act.slice(5); vpRun[v]?.ac.abort();
    stopOff(); const st = b.closest(".vp-prow")?.querySelector(".vp-stat"); if (st) st.textContent = vpT("stopping");
    return;
  }
  if (act === "check") { vpCheck(); return; }
  if (act === "appfix") {
    if (vpBusy) return;
    if (navigator.onLine === false) { toast(vpT("offline")); return; }
    const say = (a, n) => { vpBusy = vpT("loading", a, n); const p = document.querySelector(".vp-fixrow .vp-stat"); if (p) p.textContent = vpBusy; };
    b.disabled = true; say(0, vpFixes?.need || 0);
    let r = null; try { r = await window.afUpdate(false, say); } catch (e) { /* ilmoitus alla */ }
    vpBusy = null;
    if (r && !r.fail) { vpFixes = null; if (r.n) toast(vpT("fixed", r.n)); } else { if (r && vpFixes) vpFixes = { need: r.fail, bytes: vpFixes.bytes * r.fail / Math.max(1, vpFixes.need) }; toast(vpT(r ? "failed" : "offline")); }
    vpRender(); return;
  }
  if (act.startsWith("precheck:")) {
    const v = act.slice(9); vpBusy = vpT("checking"); vpRender();
    await vpRemoteFetch();
    if (vpRemote) await vpFixed(v);  // versiottomien leikkeiden MD5 kerran Tarkistetaan…-tilassa (Motorola: 4 396 leikettä ~26 s)
    vpBusy = null; vpPChecked[v] = !!vpRemoteFetch.ok; if (!vpRemoteFetch.ok && typeof toast === "function") toast(vpT("offline"));
    vpRender(); return;
  }
  if (act.startsWith("fix:")) {
    const v = act.slice(4), files = await vpFixed(v), p = document.querySelector("#vp-packs .vp-prog");
    if (!files?.length) return;
    vpBusy = vpT("loading", 0, files.length);
    await vpDownload(v, new AbortController().signal, (a, b) => { vpBusy = window.audHoldTxt() || vpT("loading", a, b); if (p) p.textContent = vpBusy; }, files);
    vpBusy = null; vpPChecked[v] = true; vpRender(); return;
  }
  if (act.startsWith("tier:")) {
    const [, l, n] = act.split(":"), x = Number(n);
    if (x === (vpWState()[l] || 0)) delete vpWPend[l]; else vpWPend[l] = x;
    vpWChecked[l] = false; vpCheck(); return;
  }
  if (act.startsWith("recheck:")) {
    const l = act.slice(8), ok = await vpCheck();
    if (ok === null) return;  // tarkistus jo käynnissä
    // Ilman verkkoa ei merkitä tarkistetuksi, vaan kerrotaan miksi (Windows-testi 18.12.: ei palautetta lainkaan)
    if (ok) { vpWChecked[l] = true; vpRender(); return; }
    const st = document.querySelector(`.vp-wrow[data-l="${l}"] .vp-stat`), m = vpT("offline");
    if (st) st.textContent = m; if (typeof toast === "function") toast(m);
    return;
  }
  if (act.startsWith("words:") || act.startsWith("check:")) { vpWordsRun(act.split(":")[1]); return; }
  if (act.startsWith("sw")) { swAct(act, b); return; }
  if (!act.startsWith("del-")) return;
  const [kind, x] = act.slice(4).split(":");
  const name = kind === "pack" ? VP_NAME[x] : kind === "sme" ? vpT("smeOf", SW_NAME[x]) : vpT("wordsOf", vpT("lang")[x]);
  const inUse = kind === "pack" && VOICES[settings.voice] === x;
  const d = vpDialog(`${mvIkRivi("trash", "r vahv-i")}<h2>${vpEsc(vpT("delQ", name))}</h2><p>${vpEsc(vpT("delBody"))}${inUse ? " " + vpEsc(vpT("delVoice", VP_NAME[x])) : ""}</p>` +
    `<div class="dialog-actions">${vpBtn("no", vpT("cancel"))}${vpBtn("yes", vpT("del"), "danger-btn")}</div>`);
  d.addEventListener("click", async (ev) => {
    const a = ev.target.closest("[data-vp]")?.dataset.vp;
    if (a === "no") d.close();
    if (a !== "yes") return;
    d.close();
    // Edistyminen rivillä (käyttäjä 18.12.: saamen sanaäänten poisto kesti ilman merkkiä); rivin painikkeet pois käytöstä
    const row = b?.closest(".vp-item, .vp-row") || null;  // Hallitse-luettelon rivi: koko- ja määrärivi tilalle
    row?.querySelectorAll("button").forEach((x) => { x.disabled = true; });
    const stat = row?.querySelector(".vp-stat") || row?.querySelector(".vp-txt .muted");
    const prog = (i, n) => { if (stat && n) stat.innerHTML = `<span class="vx-busy"><span class="sugg-ring" aria-hidden="true"></span>${vpEsc(vpT("deleting", i, n))}</span>`; };
    prog(0, 1);
    if (kind === "sme") await swDelete(x, prog);
    else if (kind === "pack") {
      await vpDelete(x);
      if (inUse) { settings.voice = "Biret"; saveSettings(); if (typeof renderVoiceList === "function") renderVoiceList(); if (typeof renderSettingsSummary === "function") renderSettingsSummary(); }
    } else {
      const c = await vpWordsCache(), have = await vpWordsHave();
      const us = c ? [...have[x].urls] : [];
      for (let i = 0; i < us.length; i++) { await c.delete(us[i]); if (i % 50 === 0) prog(i, us.length); }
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


// ===================== Saamen sanojen ääntämiset (käyttäjä 12.12.) =====================
// Yleisimmät saamen sanat, joita ei ole sanastoissa, kolmella Divvunin äänellä ladattavina (GitHub satni-audio:
// s/words.json { ääni: { n, bytes, w: { sana: [tiedosto, kesto, sija, versio] } } }, leikkeet s/words/<ääni>/<tiedosto>.ogg,
// tiedosto = sanan MD5:n 10 ensimmäistä merkkiä). Tasot kuten sanaäänissä (Top 1 000 / 3 000 / 10 000 / Kaikki yleisyyden
// mukaan; 1.5.0: Top 5 000 / Top 10 000, 17.12.: + Top 20 000, SW_TIERS); välimuistin avaimessa ?v=<versio>, joten Tarkista päivitykset löytää uudet ja uusitut leikkeet. Sanakortin 🔈
// soittaa ladatun leikkeen ensin (app.js ttsBlob), muuten Divvunin palvelu kuten ennen.
const SW_IDX_URL = VP_SBASE + "s/words.json", SW_CACHE = "satni-sme-words", SW_KEY = "satni-smewords";
const SW_VOICES = ["biret", "mahtte", "sunna"], SW_NAME = { biret: "Biret", mahtte: "Máhtte", sunna: "Sunná" };
const SW_CLIP = 6200;
// Tason koko ennen luetteloa: suurimman äänen (Biret) todelliset koot s/words.json:sta 20.12. (ennen 5 000 × 6 200 = ~31 Mt,
// todellinen 23 Mt; kaikilla sanoilla ei ole ääntä)
const SW_EST = { 5000: 24e6, 10000: 57e6, 20000: 130e6, 30000: 206e6, 35000: 239e6 };  // 35 000 = koko taajuuslista (DEV 20.12.)
// Koko-arvio luettelon todellisista koosta: "t": { taso: [leikkeitä, tavuja] } (1.6.0-testi 19.12.: Top 30 000
// näytti 168 Mt, todellinen 206 Mt; keskikoko kasvaa harvinaisemmissa, pitkissä sanoissa). Ilman luetteloa SW_CLIP.
const swClip = (v, tier) => { const m = swMeta[v]?.t?.[tier]; return Array.isArray(m) && m[0] > 0 && m[1] > 0 ? m[1] / m[0] : SW_CLIP; };
// Tasot 1.5.0:ssa (käyttäjä 12.12.): Top 5 000 ja Top 10 000 per ääni. Paketit kasvavat haun edetessä:
// s/words.json:n "upto" (sija, johon asti haku on valmis) tai "t"-määrät kertovat, onko taso valmis.
const SW_TIERS = [0, 5000, 10000, 20000];  // Top 20 000 käyttäjä 17.12. (satni-audio upto 20000)
// Vanha DEV-valinta (1 000 / 3 000 / 10 000 / kaikki) lähimpään uuteen tasoon
// Vanha "Kaikki" (1e9) pysyy 10 000:ssa, jotta 20 000:n taso ei ala latautua kysymättä
let swMeta = {};  // { ääni: { upto, t } }  // keskikoko tavuina (s/words.json 12.12.: 11,7 Mt / 1 880)
// DEV-palvelimella tasot myös s/words.json:n "t"-avaimista (äänichatti 17.12.): uusi taso (esim. Top 30 000) näkyy
// satni-devillä heti, kun äänet on synkronoitu, ennen kuin se lisätään SW_TIERSiin; julkaistut versiot pysyvät SW_TIERSissä
// 19.12. (käyttäjä: Top 30 000 myös sovelluksiin): kaikissa versioissa, ei vain DEVissä. Taso näkyy vasta, kun äänilähde
// (DEV-palvelin tai GitHubin satni-audio-sme) listaa sen s/words.json:ssa, joten julkaisematon taso ei näy BETAssa eikä vakaassa.
const swTiers = () => {
  const s = new Set(SW_TIERS);
  for (const v of SW_VOICES) for (const k of Object.keys(swMeta[v]?.t || {})) { const n = +k; if (Number.isInteger(n) && swTierOk(n)) s.add(n); }
  return [...s].sort((a, b) => a - b);
};
// Tason nimi: SW_TIERSin tasoille käännetty nimi, muille luku käyttöliittymän kielen muodossa (Top-etuliite samasta käännöksestä)
const swTierLabel = (n, long = false) => {
  const i = SW_TIERS.indexOf(n);
  if (i > 0) return long ? vpT("smeTier")[i] : vpT("smeTierB")[i - 1];
  const num = n.toLocaleString(vpL() === "en" ? "en-GB" : vpL() === "nb" ? "nb-NO" : "fi-FI").replace(/\u202f/g, "\u00a0");
  return long ? vpT("smeTier")[1].replace(vpT("smeTierB")[0], num) : num;
};
// Tunnettu taso pysyy; vanha DEV-valinta (1 000 / 3 000 / 10 000 / kaikki) lähimpään uuteen tasoon.
// Vanha "Kaikki" (1e9) pysyy 10 000:ssa, jotta suurempi taso ei ala latautua kysymättä
// DEV: myös luettelon tasot, jotka eivät ole vielä latautuneet (muuten tallennettu 30 000 putoaisi 10 000:een ennen luetteloa)
const swTierOk = (n) => n > 0 && n <= 200000 && n % 1000 === 0;
const swTierOf = (x) => { x = Number(x) || 0; return x <= 0 ? 0 : swTiers().includes(x) || (swTierOk(x) && x !== 1000 && x !== 3000) ? x : x <= 5000 ? 5000 : 10000; };
const swClipUrl = (v, f) => `${VP_SBASE}s/words/${v}/${f}.ogg`;
const swKeyUrl = (v, e) => swClipUrl(v, e[0]) + (e[3] ? "?v=" + e[3] : "");
const swState = () => {
  try {
    const x = JSON.parse(localStorage.getItem(SW_KEY) || "{}");
    if (!x || typeof x !== "object" || Array.isArray(x)) return {};
    for (const v of Object.keys(x)) { if (!SW_VOICES.includes(v)) delete x[v]; else x[v] = swTierOf(x[v]); if (!x[v]) delete x[v]; }
    return x;
  } catch (e) { return {}; }
};
const swSave = (x) => { try { localStorage.setItem(SW_KEY, JSON.stringify(x)); } catch (e) { /* ei tallennusta */ } };
let swRemote = null, swMemo = null, swHaveDone = null;  // swHaveDone: valmis avainkartta (swBlob ei odota sitä)
const swPend = {}, swChecked = {}, swAc = {}, swMsg = {};
// Saamen rivit eivät käytä yhteistä vpBusy-tilaa: muun paketin tarkistus ei saa niellä napautusta (testi 12.12.)
const swStat = (v, t) => { swMsg[v] = t; const e = document.querySelector(`.vp-wrow[data-sw="${v}"] .vp-stat`); if (e) e.textContent = t || ""; };
// Luettelo on ulkoista dataa: vain odotetun muotoiset rivit
if (typeof bigMigrateUrls !== "undefined") bigMigrateUrls["satni-sme-words"] = async (old) => {
  const r = await old.match(SW_IDX_URL), idx = r ? swClean(await r.json()) : null, out = [SW_IDX_URL];
  for (const v of SW_VOICES) for (const e of Object.values(idx?.[v] || {})) { out.push(swKeyUrl(v, e)); if (e[3]) out.push(swClipUrl(v, e[0])); }
  return out;
};
function swClean(x) {
  const out = {};
  for (const v of SW_VOICES) {
    const m = {}, w = x?.[v]?.w;
    if (w && typeof w === "object") for (const [t, e] of Object.entries(w)) {
      if (typeof t === "string" && t.length <= 100 && Array.isArray(e) && /^[0-9a-f]{10}$/.test(e[0]) && (e[3] == null || /^[0-9a-f]{6}$/.test(e[3]))) m[t] = [e[0], +e[1] || 0, Number.isFinite(+e[2]) ? +e[2] : 1e9, e[3] || ""];
    }
    out[v] = m;
    const up = Number(x?.[v]?.upto), t = x?.[v]?.t;
    swMeta[v] = { upto: Number.isFinite(up) ? up : null, t: t && typeof t === "object" ? t : null };
  }
  return out;
}
// Onko valittu taso valmis lähteessä? upto ensin; muuten "t": tasolla vähintään 95 % sanoista (tyhjät leikkeet jäävät pois)
function swTierDone(v, tier) {
  const m = swMeta[v] || {};
  if (m.upto != null) return m.upto >= tier;
  const c = m.t?.[String(tier)];
  return Array.isArray(c) ? +c[0] >= tier * 0.95 : true;
}
const swCacheOpen = () => cacheOpen(SW_CACHE);
let swMissing = false;  // luetteloa ei vielä julkaistu (404): valinta tallessa, tarkistetaan myöhemmin
async function swFetch() {
  swFetch.ok = false;  // tuliko luettelo verkosta (Tarkista päivitykset: Windows-testi 19.12. näytti palomuurin takana "Ajan tasalla")
  try {
    const r = await fetch(SW_IDX_URL, { cache: "no-cache" });
    swMissing = r.status === 404;
    try { localStorage.setItem("satni-smewords-checked", String(Date.now())); } catch (e) { /* ei tallennusta */ }
    if (r.ok) { swFetch.ok = true; swRemote = swClean(await r.clone().json()); try { await (await swCacheOpen()).put(SW_IDX_URL, r); } catch (e) { /* ei välimuistia */ } return swRemote; }
  } catch (e) { /* ei verkkoa */ }
  if (!swRemote) try { const r = await (await swCacheOpen()).match(SW_IDX_URL); if (r) swRemote = swClean(await r.json()); } catch (e) { /* ei luetteloa */ }
  return swRemote;
}
// Laitteella olevat leikkeet: { ääni: Map(tiedosto -> tarkka avain) }; avaimet luetaan kerran (ei ignoreSearch-hakuja)
async function swHave() {
  if (swMemo) return swMemo;
  return (swMemo = (async () => {
    const out = Object.fromEntries(SW_VOICES.map((v) => [v, new Map()]));
    try {
      for (const r of await (await swCacheOpen()).keys()) {
        const m = r.url.match(/\/s\/words\/(biret|mahtte|sunna)\/([0-9a-f]{10})\.ogg(\?|$)/);
        if (m) out[m[1]].set(m[2], r.url);
      }
    } catch (e) { /* ei välimuistia */ }
    return (swHaveDone = out);
  })());
}
// Valitun tason ladattavat: uudet ja uusitut (laitteella eri versio)
function swWanted(v, tier, have) {
  const fresh = [], fixed = [];
  for (const e of Object.values(swRemote?.[v] || {})) {
    if (!(e[2] <= tier)) continue;
    const u = have.get(e[0]);
    if (!u) fresh.push(e); else if (e[3] && u !== swKeyUrl(v, e)) fixed.push(e);
  }
  const out = fresh.concat(fixed); out.fresh = fresh.length; out.fixed = fixed.length;
  return out;
}
async function swDownload(v, list, signal, prog) {
  window.audHoldReset();
  const c = await swCacheOpen(), km = (await swHave())[v];
  let ok = 0, fail = 0, i = 0, cur = list, streak = 0;
  const failed = [];
  // Verkko poissa (puhelintarkistus 18.12.: ~40 s ennen ilmoitusta): lopetus 24 peräkkäisen virheen jälkeen tai heti
  // offline-tilassa, kuten vpDownloadissa; jäljelle jääneet lasketaan epäonnistuneiksi
  const dead = () => streak >= 24 || navigator.onLine === false;
  // Yhdistetyt tiedostot ensin (aanitiedostot.js); edistyminen ei palaa taaksepäin, kun yksittäiset alkavat
  const prog0 = prog; let top = 0; prog = (a, b) => prog0(top = Math.max(top, a), b);
  if (window.pkFetch) for (const u of await window.pkFetch(SW_CACHE, v, list.map((e) => swKeyUrl(v, e)), { signal, oldOf: (b) => km.get(b.split("/").pop().slice(0, -4)), prog: (n) => prog(n, list.length) })) km.set(u.split("?")[0].split("/").pop().slice(0, -4), u);
  const work = async () => {
    while (i < cur.length && !signal.aborted && !dead()) {
      const e = cur[i++], u = swKeyUrl(v, e), old = km.get(e[0]);
      try {
        if (old !== u) {
          const r = await window.audFetch(u, { signal }, () => prog(ok, list.length));
          if (old) await c.delete(old);  // vanha versio pois
          await c.put(u, r); km.set(e[0], u);
        }
        ok++; streak = 0;
      } catch (err) { if (cur === list) failed.push(e); else fail++; if (!signal.aborted) streak++; }
      prog(ok, list.length);
    }
  };
  // Kuusi rinnakkain (GitHub Pages hylkäsi osan kahdeksalla, 10.12.), sitten epäonnistuneet uudelleen
  await Promise.all(Array.from({ length: 6 }, work));
  if (failed.length && !signal.aborted && !dead()) { await new Promise((r) => setTimeout(r, 1500)); cur = failed; i = 0; await Promise.all([work(), work()]); }
  if (dead() && !signal.aborted) return { ok, fail: Math.max(1, list.length - ok) };
  return { ok, fail: failed.length ? fail : 0 };
}
async function swDelete(v, prog) {
  try {
    const c = await swCacheOpen(), have = await swHave(), us = [...have[v].values()];
    for (let i = 0; i < us.length; i++) { await c.delete(us[i]); if (prog && i % 50 === 0) prog(i, us.length); }
    have[v].clear();
  } catch (e) { /* ei välimuistia */ }
  const st = swState(); delete st[v]; swSave(st);
}
// Sanakortin ääni: ladattu leike valitulla äänellä; ilman verkkoa myös toisen äänen ladattu leike (kuten Biret sanastoissa)
const swEnc = new TextEncoder();
window.swBlob = async (voice, text) => {
  const st = swState();
  if (!Object.keys(st).length || typeof caches === "undefined") return null;
  // Ei odoteta koko välimuistin avainlistaa (yötesti 22.12.: 18 513 leikettä, Motorolassa 15,8 s): jos se ei ole vielä
  // valmis, leike haetaan tarkalla osoitteella luettelon versiosta (käyttäjä 22.12.). Vanhalla versiolla ladattu leike
  // löytyy vasta, kun taustalla luettu avainlista on valmis; verkossa sana tulee silloin Divvunilta.
  const key = String(text || "").trim(), f = vpMd5(swEnc.encode(key)).slice(0, 10), have = swHaveDone;
  if (!swRemote) { try { const r = await (await swCacheOpen()).match(SW_IDX_URL); if (r) swRemote = swClean(await r.json()); } catch (e) { /* ei luetteloa */ } }
  // Äänelle tarkoituksella puuttuva sana (12.12.: ru Máhttella ja Sunnálla, Olav Máhttella: Divvunin ääni on hiljainen):
  // sana on toisen äänen luettelossa sijalla, jonka tämä ääni on jo käynyt läpi -> toinen ladattu ääni myös verkossa,
  // muuten verkosta tulisi sama hiljainen ääni
  const up = swMeta[voice]?.upto, omitted = SW_VOICES.includes(voice) && up != null && swRemote?.[voice] && !swRemote[voice][key]
    && SW_VOICES.some((o) => o !== voice && swRemote[o]?.[key] && swRemote[o][key][2] <= up);
  const order = [voice, ...(navigator.onLine === false || omitted ? SW_VOICES.filter((x) => x !== voice) : [])];
  for (const v of order) {
    const e = swRemote?.[v]?.[key], u = have ? have[v]?.get(f) : e && e[0] === f ? swKeyUrl(v, e) : null;
    if (!u) continue;
    try { const r = await (await swCacheOpen()).match(u); if (r) return await r.blob(); } catch (e) { /* ei välimuistia */ }
  }
  // Tarkka osoite ei löytänyt, vaikka leikkeen pitäisi olla laitteella (yötesti 23.12.: 1.5.x:llä ladatut leikkeet ja
  // luettelo ovat vanhassa osoitteessa sombyduodji.github.io/satni-audio/s/, joten tarkka haku ei osu ja ensimmäinen
  // kuuntelu meni Divvunille tai jäi ilman verkkoa hiljaiseksi): odotetaan avainlista, kun sana on luettelon mukaan
  // ladatun tason sisällä, tai ilman verkkoa, kun luetteloa ei ole. Verkossa pakettiin kuulumaton sana ohittaa paketit
  // edelleen heti (Divvun).
  if (!have) {
    const inTier = (v) => { const e = swRemote?.[v]?.[key]; return !!e && st[v] != null && e[2] <= st[v]; };
    if ((!swRemote && navigator.onLine === false) || order.some(inTier)) {
      const all = await swHave();
      for (const v of order) {
        const u = all[v]?.get(f);
        if (!u) continue;
        try { const r = await (await swCacheOpen()).match(u); if (r) return await r.blob(); } catch (e) { /* ei välimuistia */ }
      }
    }
  }
  return null;
};
// Pelien kuuntelutapa (minipeli.js): synkroninen tarkistin laitteelle ladatuista sanaäänistä (kaikki äänet, kuten
// swBlob ilman verkkoa) ja omia listoja varten tallennetuista ääntämisistä (satni-tts); puhelintesti 14.12.: Guldal ei
// tarjonnut omaa listaa, jonka sanoilla oli vain ladattu ääni
window.swLocalChecker = async () => {
  const keys = new Set();
  try { if (Object.keys(swState()).length && typeof caches !== "undefined") { const have = await swHave(); for (const v of SW_VOICES) for (const f of have[v].keys()) keys.add(f); } } catch (e) { /* ei välimuistia */ }
  const tts = new Set();
  try {
    if (typeof caches !== "undefined") for (const r of await (await caches.open("satni-tts")).keys()) {
      const m = r.url.match(/tts-cache\/[^/]+\/([^?#]+)/); if (m) { try { tts.add(decodeURIComponent(m[1])); } catch (e) { /* rikkinäinen */ } }
    }
  } catch (e) { /* ei välimuistia */ }
  return (text) => { const k = String(text || "").trim(); return tts.has(k) || (keys.size > 0 && keys.has(vpMd5(swEnc.encode(k)).slice(0, 10))); };
};
// Asetusten rivit (kuten sanaäänissä): ääni, tasot, tila ja Lataa / Päivitä / Tarkista päivitykset
async function swRows(del) {
  if (typeof caches === "undefined") return {};
  if (!swRemote) { try { const r = await (await swCacheOpen()).match(SW_IDX_URL); if (r) swRemote = swClean(await r.json()); } catch (e) { /* ei luetteloa */ } }
  // Luetteloa ei haeta pelkästä sivun avaamisesta (käyttäjä 19.12.: ei verkkokutsuja ilman pyyntöä; 0c534d18:n taustahaku
  // poistettu). Uusi taso näkyy luettelon tasoista ensimmäisen valinnan jälkeen; julkaistut tasot ovat SW_TIERSissä.
  const st = swState(), have = await swHave(), out = {};
  for (const v of SW_VOICES) {
    const saved = st[v] || 0, tier = swPend[v] || saved, tl = tier ? swTierLabel(tier, true) : "", n = have[v].size;
    const seg = `<div class="vp-seg" role="group" aria-label="${vpEsc(vpT("smeOf", SW_NAME[v]))}">` + swTiers().slice(1).map((x) =>
      `<button type="button" class="vp-seg-b" data-vp="swtier:${v}:${x}" aria-pressed="${x === tier}"${x === tier && x !== saved ? ' data-pend="1"' : ""}>${vpEsc(swTierLabel(x))}</button>`).join("") + `</div>`;
    let stat = swMsg[v] || (n ? vpT("have", n) : vpT("notYet")), act = "";
    if (swAc[v]) { stat = vpT("loadingT"); act = vpBtn("swstop:" + v, vpT("cancel")); }
    else if (tier) {
      const need = swRemote ? swWanted(v, tier, have[v]) : null;
      if (!swRemote && swMissing) { stat = vpT("smeNotYet"); act = vpBtn("swcheck:" + v, vpT("recheck")); }
      else if (need && need.length) {
        const parts = [need.fresh ? vpT("nNew", need.fresh) : "", need.fixed ? vpT("nFixed", need.fixed) : ""].filter(Boolean).join(", ");
        stat = vpSep(stat, parts);
        act = vpDl("swrun:" + v, n ? vpT("updB") : vpT("load"), vpFmt(need.length * swClip(v, tier)));
      } else if (need) {
        stat = swTierDone(v, tier) ? `✓ ${vpT("doneTier", tl, n)}` : vpT("smePartial", n, tl);
        act = swChecked[v] ? `<span class="small vp-ok">✓ ${vpEsc(vpT("upToDate"))}</span>` : vpBtn("swcheck:" + v, vpT("recheck"));
      // Luetteloa ei vielä ole (sitä ei haeta pyytämättä): koko arvioidaan tason koosta, ~ edessä (sovellustesti 19.12.:
      // "Lataa" ilman kokoa). Arvio on yläkanttiin: kaikilla sanoilla ei ole ääntä.
      } else act = n ? vpBtn("swcheck:" + v, vpT("recheck")) : vpDl("swrun:" + v, vpT("load"), "~" + vpFmt(SW_EST[tier] || tier * SW_CLIP));  // ladattu: Tarkista päivitykset, ei Lataa (käyttäjä 13.12.)
    }
    if (n && !swAc[v]) act += del("sme:" + v, vpT("smeOf", SW_NAME[v]));
    out[v] = vpRivi(`data-sw="${v}"`, "s" + v, `<span class="vl-kirjain v-${v}" aria-hidden="true">${vpEsc(SW_NAME[v][0])}</span>`, SW_NAME[v], stat, tier && stat.startsWith("✓"), seg, act);
  }
  return out;
}
async function swAct(act, b) {
  const [k, v, x] = act.split(":");
  if (!SW_VOICES.includes(v)) return;
  if (k === "swstop") { swAc[v]?.abort(); b.disabled = true; const s0 = b.closest(".vp-wrow")?.querySelector(".vp-stat"); if (s0) s0.textContent = vpT("stopping"); return; }
  if (k === "swtier") {
    const n = Number(x);
    if (!swTiers().includes(n)) return;
    if (n === (swState()[v] || 0)) delete swPend[v]; else swPend[v] = n;
    swChecked[v] = false;
    if (!swRemote && navigator.onLine !== false) { swStat(v, vpT("checking")); await swFetch(); swStat(v, null); }
    // Paketti ei vielä julkaistu: valinta tallennetaan heti, jotta myöhempi tarkistus voi kertoa uusista äänistä
    if (!swRemote && swMissing && swPend[v] != null) { const st = swState(); if (swPend[v]) st[v] = swPend[v]; else delete st[v]; swSave(st); delete swPend[v]; }
    vpRender(); return;
  }
  if (k === "swcheck") {
    if (navigator.onLine === false) { if (typeof toast === "function") toast(vpT("offline")); return; }
    swStat(v, vpT("checking"));
    await swFetch(); swStat(v, null); swChecked[v] = !!swFetch.ok;
    if (!swFetch.ok && typeof toast === "function") toast(swMissing ? vpT("smeNotYet") : vpT("offline"));
    vpRender(); return;
  }
  if (k !== "swrun" || swAc[v]) return;
  if (navigator.onLine === false) { swStat(v, vpT("offline")); return; }
  swStat(v, vpT("checking"));
  const idx = await swFetch();
  const st = swState(); if (swPend[v] && (idx || swMissing)) { st[v] = swPend[v]; swSave(st); delete swPend[v]; }  // tallennus vasta latauksessa
  // Ei vielä julkaistu: valinta jää talteen, ja käynnistyksen tarkistus kertoo, kun ääniä on ladattavissa
  if (!idx) { swStat(v, swMissing ? null : vpT("offline")); vpRender(); return; }
  swStat(v, null);
  const need = swWanted(v, st[v] || 0, (await swHave())[v]);
  if (need.length) {
    const ac = swAc[v] = new AbortController();
    vpRender();
    vpPend("s", v, true);
    const res = await swDownload(v, need, ac.signal, (a, n) => {
      const row = document.querySelector(`.vp-wrow[data-sw="${v}"]`);
      const s1 = row?.querySelector(".vp-stat"); if (s1) s1.textContent = window.audHoldTxt() || vpT("loading", a, n);
      if (row && !row.querySelector(".om-bar")) row.insertAdjacentHTML("beforeend", `<div class="progress om-bar"><div></div></div>`);
      const bar = row?.querySelector(".om-bar > div"); if (bar) bar.style.width = `${Math.round(100 * a / n)}%`;
    });
    vpPend("s", v, false);
    // Verkkovirhe: ilmoitus ja Lataa takaisin (äänitesti 18.12.: saamen Top N -lataus epäonnistui hiljaa)
    const failed = !ac.signal.aborted && res && res.fail > 0;
    swChecked[v] = !ac.signal.aborted && !failed; delete swAc[v];
    if (failed && typeof toast === "function") toast(vpT("failed"));
  } else swChecked[v] = true;
  vpRender();
}
// Päivitysten tarkistus käynnistyksessä (käyttäjä 12.12.): kun saamen taso on valittu, enintään kahdesti vuorokaudessa;
// luettelo haetaan ehdollisena (no-cache: muuttumaton = 304). Uusista leikkeistä ilmoitus, ei latausta ilman lupaa.
async function swStartCheck() {
  const st = swState();
  if (!Object.keys(st).length || typeof caches === "undefined" || navigator.onLine === false) return;
  let last = 0; try { last = Number(localStorage.getItem("satni-smewords-checked")) || 0; } catch (e) { /* ei tallennusta */ }
  if (Date.now() - last < 12 * 3600e3) return;
  if (!(await swFetch())) return;
  const have = await swHave();
  const n = Object.entries(st).reduce((a, [v, t]) => a + swWanted(v, t, have[v]).length, 0);
  if (n && typeof toast === "function") toast(vpT("smeNew", n));
}
// Ei automaattista tarkistusta käynnistyksessä (käyttäjä 13.12.: tarkistus vain Tarkista päivitykset -napista; 12.12. pyydetty
// käynnistyksen tarkistus poistettu). Funktio jää, jos tarkistus halutaan takaisin.
void swStartCheck;
window.swCaches = () => [SW_CACHE];
window.SW_KEY = SW_KEY;

// ===================== Äänten valinta varmuuskopiossa ja keskeneräinen lataus (käyttäjä 17.12.) =====================
// Varmuuskopio (.satnibackup) muistaa, mitkä äänet laitteelle oli ladattu (ei itse ääniä): palautuksen jälkeen kysytään
// Lataa / Palauta äänitiedostosta / Ei nyt. Lataus käyttää samoja latauksia kuin Asetukset (sovelluksen ollessa auki;
// keskeytynyt jatkuu puuttuvista). Jos sovellus suljetaan kesken, seuraava käynnistys kysyy jatketaanko.
const VP_PEND_KEY = "satni-audio-pending";
const AW_TEXTS = {
  fi: {
    restTitle: "Äänet tässä varmuuskopiossa", restBody: "Varmuuskopiossa ei ole itse ääniä, mutta se muistaa, mitä tälle laitteelle oli ladattu:",
    pendTitle: "Äänten lataus jäi kesken", pendBody: "Lataus keskeytyi, kun sovellus suljettiin. Puuttuvat äänet:",
    dl: "Lataa", vx: "Palauta äänitiedostosta", later: "Ei nyt", cont: "Jatka latausta",
    pack: (n) => `${n} (äänipaketti)`, words: (l, t) => `${l}: ${t}`, sme: (v, t) => `Saame (${v}): ${t}`, size: (s) => `noin ${s}`,
    laterNote: "Valinta on tallessa: lataa myöhemmin kohdasta Asetukset → Äänet ja lataukset.",
  },
  nb: {
    restTitle: "Lyder i denne sikkerhetskopien", restBody: "Sikkerhetskopien inneholder ikke selve lydene, men husker hva som var lastet ned på enheten:",
    pendTitle: "Nedlastingen av lyder ble ikke fullført", pendBody: "Nedlastingen stoppet da appen ble lukket. Lyder som mangler:",
    dl: "Last ned", vx: "Gjenopprett fra lydfil", later: "Ikke nå", cont: "Fortsett nedlastingen",
    pack: (n) => `${n} (lydpakke)`, words: (l, t) => `${l}: ${t}`, sme: (v, t) => `Samisk (${v}): ${t}`, size: (s) => `omtrent ${s}`,
    laterNote: "Valget er lagret: last ned senere under Innstillinger → Lyd og nedlastinger.",
  },
  en: {
    restTitle: "Sounds in this backup", restBody: "The backup doesn't contain the sounds themselves, but it remembers what had been downloaded:",
    pendTitle: "Sound download unfinished", pendBody: "The download stopped when the app was closed. Missing sounds:",
    dl: "Download", vx: "Restore from voice file", later: "Not now", cont: "Continue download",
    pack: (n) => `${n} (voice pack)`, words: (l, t) => `${l}: ${t}`, sme: (v, t) => `Sámi (${v}): ${t}`, size: (s) => `about ${s}`,
    laterNote: "Your choice is saved: download later in Settings → Sounds and downloads.",
  },
};
const awT = (k, ...a) => { const L = AW_TEXTS[vpL()] || AW_TEXTS.fi; const v = L[k] ?? AW_TEXTS.fi[k]; return typeof v === "function" ? v(...a) : v; };
const vpPendGet = () => { try { const x = JSON.parse(localStorage.getItem(VP_PEND_KEY) || "{}"); return x && typeof x === "object" && !Array.isArray(x) ? x : {}; } catch (e) { return {}; } };
function vpPend(kind, id, on) {
  const x = vpPendGet(), m = x[kind] && typeof x[kind] === "object" ? x[kind] : {};
  if (on) m[id] = 1; else delete m[id];
  if (Object.keys(m).length) x[kind] = m; else delete x[kind];
  try { if (Object.keys(x).length) localStorage.setItem(VP_PEND_KEY, JSON.stringify(x)); else localStorage.removeItem(VP_PEND_KEY); } catch (e) { /* ei tallennusta */ }
}
// Nykyinen valinta varmuuskopioon: { p: [paketit], w: { kieli: taso }, s: { ääni: taso } }
window.awCurrent = () => {
  const w = {}, s = {}, ws = vpWState(), ss = swState();
  for (const l of vpWLangs) if (VP_TIERS.includes(+ws[l]) && +ws[l] > 0) w[l] = +ws[l];
  for (const v of SW_VOICES) if (ss[v]) s[v] = ss[v];
  const p = VP_PACKS.filter((v) => vpState[v]);
  return p.length || Object.keys(w).length || Object.keys(s).length ? { p, w, s } : null;
};
// Mitä valinnasta puuttuu tältä laitteelta: { p: [], w: { kieli: taso }, s: { ääni: taso } } tai null
function awMissing(x) {
  if (!x || typeof x !== "object") return null;
  const p = (Array.isArray(x.p) ? x.p : []).filter((v) => VP_PACKS.includes(v) && !vpState[v]);
  const w = {}, s = {}, ws = vpWState(), ss = swState();
  for (const [l, t] of Object.entries(x.w && typeof x.w === "object" ? x.w : {})) if (vpWLangs.includes(l) && VP_TIERS.includes(+t) && +t > (+ws[l] || 0)) w[l] = +t;
  for (const [v, t] of Object.entries(x.s && typeof x.s === "object" ? x.s : {})) { const n = swTierOf(t); if (SW_VOICES.includes(v) && n > (ss[v] || 0)) s[v] = n; }
  return p.length || Object.keys(w).length || Object.keys(s).length ? { p, w, s } : null;
}
function awLines(m) {
  const out = [];
  let bytes = 0;
  for (const v of m.p) { out.push(awT("pack", VP_NAME[v])); bytes += VP_SIZE[v]; }
  for (const [l, t] of Object.entries(m.w)) { out.push(awT("words", vpT("lang")[l], vpT("tier")[VP_TIERS.indexOf(t)])); if (t < 1e9) bytes += t * VP_CLIP[l]; }
  for (const [v, t] of Object.entries(m.s)) { out.push(awT("sme", SW_NAME[v], swTierLabel(t, true))); const mt = swMeta[v]?.t?.[t]; bytes += Array.isArray(mt) && mt[1] > 0 ? mt[1] : t * SW_CLIP; }
  return { out, bytes };
}
// Valinta talteen (sanaäänten ja saamen tasot näkyvät Asetuksissa ladattavina; paketeilla oma Lataa-painike)
function awSaveChoice(m) {
  const ws = vpWState(); for (const [l, t] of Object.entries(m.w)) ws[l] = Math.max(+ws[l] || 0, t); vpWSave(ws);
  const ss = swState(); for (const [v, t] of Object.entries(m.s)) ss[v] = Math.max(ss[v] || 0, t); swSave(ss);
  vpWordsMemo = null; swMemo = null;
}
// Lataukset käyntiin ja Asetukset → Ääni ja lataukset näkyviin (edistyminen riveillä; sovellusta voi käyttää sillä välin)
async function awStart(m) {
  awSaveChoice(m);
  try { if (typeof openSettings === "function") { openSettings(); showSettingsPage(m.p.length ? "soundDl" : "soundMore"); } } catch (e) { /* asetukset eivät auenneet */ }
  if (navigator.onLine === false) { if (typeof toast === "function") toast(vpT("offline")); return; }
  // Jatka-reitillä sama ilmoitus kuin tavallisessa latauksessa (Windows-äänikierros 18.12.: ei ilmoitusta)
  for (const v of m.p) { vpNoticeShown = true; vpStart(v).p.then((r) => { if (r?.done && typeof toast === "function") toast(vpDoneMsg(v, r)); }, () => {}); }
  // vpWordsRun ei käynnisty, jos Asetusten avaus on vielä tarkistamassa (vpBusy; Samsung-testi 17.12.: lataus jäi aloittamatta)
  const idle = async () => { for (let i = 0; i < 150 && vpBusy; i++) await new Promise((r) => setTimeout(r, 200)); };
  for (const l of Object.keys(m.w)) { vpPend("w", l, true); try { await idle(); await vpWordsRun(l); } catch (e) { /* jatkuu seuraavalla */ } }
  for (const v of Object.keys(m.s)) { vpPend("s", v, true); try { await swAct("swrun:" + v, null); } catch (e) { /* jatkuu seuraavalla */ } }
}
// Kysymys: Lataa / (Palauta äänitiedostosta) / Ei nyt
function awAsk(m, title, body, withVx, onLater) {
  const { out, bytes } = awLines(m);
  const d = vpDialog(`<h2>${vpEsc(title)}</h2><p>${vpEsc(body)}</p><ul class="bk-sum">${out.map((x) => `<li>${vpEsc(x)}</li>`).join("")}</ul>` +
    (bytes ? `<p class="small muted">${vpEsc(awT("size", vpFmt(bytes)))}</p>` : "") +
    `<div class="dialog-actions">${vpBtn("later", awT("later"))}${withVx ? vpBtn("vx", awT("vx")) : ""}${vpBtn("dl", withVx ? awT("dl") : awT("cont"), "primary")}</div>`);
  d.addEventListener("click", (e) => {
    const a = e.target.closest("[data-vp]")?.dataset.vp;
    if (!a) return;
    d.close();
    if (a === "dl") awStart(m);
    else if (a === "vx") { awSaveChoice(m); if (typeof vxPick === "function") vxPick(); }
    else onLater?.();
  });
}
// Varmuuskopion palautuksen jälkeen (varmuuskopio.js kutsuu uudelleenlatauksen jälkeen)
window.awAfterRestore = (x) => {
  const m = awMissing(x);
  if (!m) return;
  if (m.p.length) vpNoticeShown = true;  // ei toista kysymystä valitun äänen paketista
  const go = () => { if (document.querySelector("dialog[open]")) { setTimeout(go, 1500); return; }
    awAsk(m, awT("restTitle"), awT("restBody"), true, () => { awSaveChoice(m); if (typeof toast === "function") toast(awT("laterNote"), 6000); }); };
  go();
};
// Käynnistyksessä: edellisellä kerralla kesken jäänyt lataus (sovellus suljettiin)
setTimeout(function awPendCheck() {
  const x = vpPendGet();
  if (!Object.keys(x).length || typeof caches === "undefined") return;
  if (jokinAuki()) { setTimeout(awPendCheck, 3000); return; }
  const m = { p: Object.keys(x.p || {}).filter((v) => VP_PACKS.includes(v) && !vpState[v]), w: {}, s: {} };
  const ws = vpWState(), ss = swState();
  for (const l of Object.keys(x.w || {})) if (vpWLangs.includes(l) && +ws[l] > 0) m.w[l] = +ws[l];
  for (const v of Object.keys(x.s || {})) if (SW_VOICES.includes(v) && ss[v]) m.s[v] = ss[v];
  // Merkinnät, joita ei enää ole valittuna (esim. taso poistettu), pois
  try { localStorage.removeItem(VP_PEND_KEY); } catch (e) { /* ei tallennusta */ }
  for (const v of m.p) vpPend("p", v, true);
  for (const l of Object.keys(m.w)) vpPend("w", l, true);
  for (const v of Object.keys(m.s)) vpPend("s", v, true);
  if (!m.p.length && !Object.keys(m.w).length && !Object.keys(m.s).length) return;
  if (m.p.length) vpNoticeShown = true;
  awAsk(m, awT("pendTitle"), awT("pendBody"), false, () => { try { localStorage.removeItem(VP_PEND_KEY); } catch (e) { /* ei tallennusta */ } });
}, 4000);
// Laitteelle ladattujen sanaäänien avaimet luetaan valmiiksi taustalla (yötesti 22.12.: Motorolassa 18 513 leikettä,
// cache.keys() kesti 15 s, ja ensimmäinen kuuntelu odotti sen ennen Divvunin pyyntöä ja sen 15 s aikakatkaisua)
setTimeout(() => {
  if (!Object.keys(swState()).length || typeof caches === "undefined") return;
  (window.requestIdleCallback || ((f) => setTimeout(f, 0)))(() => { swHave(); }, { timeout: 5000 });
}, 6000);
