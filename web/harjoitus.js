/* Sanastojen kuunteluharjoitus (2026-11-19): sana suomeksi (Harri), miettimisaika 3…2…1, vastaus saameksi (Biret)
   ja näytölle. Jatkuu, kunnes painetaan Pysäytä, takaisin-elettä tai suljetaan sovellus. Avataan sanastolistan
   yläreunan painikkeesta tai yleisnäkymän laatasta; valinnat ponnahdusikkunassa (listat, suunta, miettimisaika,
   järjestys) muistetaan laitteella.
   Äänet: oma kieli tekstin mukaan (web/audio/lista/, listaaanet.js: laRow); saame rivin v-kentästä (Biret, Máhtte ja Sunná sanastojen äänistä audio/s; oma -sme.ogg vain riveillä ilman niitä), hakemisto web/audio/w/harjoitus.json (koonti
   drill-audio/build.py ($SATNI_CACHE) samoista otoksista kuin listojen äänitteet).
   Android: soitto natiivisti (DrillService, mediailmoitus), jolloin harjoitus jatkuu näytön sammuttua; sivu vain näyttää
   tilan. Selaimessa ja työpöydällä soitto tässä tiedostossa; sovelluksen siirtyessä taustalle harjoitus pysähtyy.
   Vain suomenkielinen käyttöliittymä ja pohjoissaame toistaiseksi (norjalle ei ole ääntä). */
"use strict";
const HARJ_WHOLE = ["talo", "huonekalut", "syominen", "liha", "vaatteet"];  // Harjoittele: pienet listat ilman osia (käyttäjä 05.12.)
// 1.3.0:n jälkeen lisätyt listat (Koti ja Ruoka): alle 10 sanaa aina ilman osia (käyttäjä 05.12.)
const HARJ_NEW = ["talo", "huonekalut", "keittio", "sahko", "kylpyhuone", "tyokalut", "maito", "leipa", "liha", "kuivat", "juomat", "verbit", "keho", "vaatteet", "tunteet", "kansallispaiva", "vuodenjuhlat", "perhejuhlat", "joulu", "jouluruoka", "joulukoriste", "poronimet", "badjeolbmot", "suopunki", "laidun", "porosta", "koulu", "koulupaiva", "koulutavarat", "kouluverbit", "sapmi", "kielet", "paikat", "luontopaikat", "duodji", "luohti", "maisema", "linnut", "villielaimet", "kukat", "kalat", "hyonteiset", "kulkuneuvot", "rakennukset", "kirjatjalehdet", "soittimet"];

let harjIndex = null;          // harjoitus.json käyttäjän kielen mukaan (harjView)
let harjAll = null;            // harjoitus.json kokonaan (pelien kerrattavat käyttävät tätä)
// Oma kieli harjoituksessa (käyttäjä 08.12.: norja samanveroiseksi): suomi tai norja; norjaksi vain rivit, joilla on
// norjankielinen teksti ja ääni (nb, dn), ja listat, joissa niitä on. Rivin alkuperäinen numero k pitää äänitiedostot oikeina.
const harjOwn = () => (sanastoLang() === "nb" ? "nb" : sanastoLang() === "en" ? "en" : "fi");
// Oman kielen kentät rivillä: teksti ja äänen kesto (englanti: Chatterbox, Resemble AI, MIT, 09.12. alkaen Piper LJSpeechin tilalle; audio/lista/)
const HARJ_OWN_KEYS = { nb: ["nb", "dn"], en: ["en", "de"] };
function harjView() {
  const own = harjOwn();
  if (harjIndex && harjIndex.own === own) return harjIndex;
  // nofi: suomen ääni ei kelpaa (käyttäjän kuuntelu 08.12.: hae!), kortti vain norjaksi
  harjIndex = own === "fi" ? { ...harjAll, own, lists: harjAll.lists.map((l) => (l.rows.some((r) => r.nofi) ? { ...l, rows: l.rows.filter((r) => !r.nofi) } : l)) }
    : { ...harjAll, own, lists: harjAll.lists.map((l) => ({ ...l, rows: l.rows.filter((r) => r[HARJ_OWN_KEYS[own][0]]) })).filter((l) => l.rows.length) };
  return harjIndex;
}
let harjRun = null;            // käynnissä oleva harjoitus: { deck, pos, phase, opts, timer, audio, paused }
const HARJ_STORE = "satni-harj";
const HARJ_DEFAULT = { lists: ["kysymykset", "viikonpaivat"], dir: "fi", think: 3, shuffle: true, ranges: [0, 1, 2, 3, 4], clock: [0, 1, 2] };
// Kello (data/kello.json, 2026-11-22): tasot 0 tasatunnit, 1 puolet, 2 vartit, 3 muut viiden minuutin ajat
const HARJ_CLOCK_LV = 4;
// Luvut ja järjestysluvut: lukualueet kuten listan hyppypainikkeissa; harjoitukseen vain valitut alueet
const HARJ_RANGES = [[1, 10], [11, 20], [21, 29], [30, 100], [101, 120]];
const HARJ_NUMERIC = ["luvut", "jarjestysluvut"];
const harjInRanges = (row, o) => row.n == null || o.ranges.some((i) => row.n >= HARJ_RANGES[i][0] && row.n <= HARJ_RANGES[i][1]);
// Apusanalistat (2026-11-22): osiot valittavissa (o.secs[lista] = osioiden numerot; puuttuva = kaikki)
const harjSecOk = (l, r, o) => (l.v2only && !harjV2()) || !(o.secs && Array.isArray(o.secs[l.id])) || r.sec == null || o.secs[l.id].includes(r.sec);
// Verbit: preesens (käyttäjä 05.12.): luku (yksikkö, kaksikko, monikko) ja aihe valitaan erikseen; kortin on sovittava molempiin
const harjNumOk = (l, r, o) => r.num == null || !harjV2() || !Array.isArray(o.nums) || o.nums.includes(r.num);
const harjRowOk = (l, r, o) => (l.id === "kello" ? o.clock.includes(r.level)
  : (!HARJ_NUMERIC.includes(l.id) || harjInRanges(r, o)) && harjSecOk(l, r, o) && harjNumOk(l, r, o));
const harjRows = (l, o) => l.rows.filter((r) => harjRowOk(l, r, o));
const HARJ_GAP = 1500;         // vastauksen jälkeen ennen seuraavaa sanaa (ms)
// --- Kertaus (käyttäjä 08.12.): harjoituksen kirjanmerkki merkitsee näkyvän kortin kerrattavaksi tai poistaa
// merkinnän (kortti on aina myös tavallisessa vuorossa, mitään ei piiloteta). Merkityt näkyvät Tallennetut sanat -näkymässä, josta ne voi poistaa
// yksitellen tai kaikki. Avain on lista ja tekstit, ei rivin numero (numerot muuttuvat versioiden välillä).
// Tallenne: { avain: [1, päivä, Uudelleen-kertojen määrä] }
const HARJ_SRS = "satni-harj-srs";
const harjToday = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
const harjKey = (it) => `${it.list}|${it.fi}|${it.sme}`;
let harjSrsCache = null;
function harjSrs() {
  if (harjSrsCache) return harjSrsCache;
  try { harjSrsCache = JSON.parse(localStorage.getItem(HARJ_SRS) || "{}") || {}; } catch { harjSrsCache = {}; }
  if (typeof harjSrsCache !== "object" || Array.isArray(harjSrsCache)) harjSrsCache = {};
  // Listan sana vaihtui (Iijärvi: Iijávri -> Idjajávri, 27.12.): tallennettu merkintä säilyy uudella nimellä
  for (const [a, b] of [["luontopaikat|Iijärvi|Iijávri", "luontopaikat|Iijärvi|Idjajávri"]]) if (harjSrsCache[a]) { harjSrsCache[b] ??= harjSrsCache[a]; delete harjSrsCache[a]; }
  for (const k of Object.keys(harjSrsCache)) { const u = harjLumiKey(k); if (u !== k) { harjSrsCache[u] ??= harjSrsCache[k]; delete harjSrsCache[k]; } }
  return harjSrsCache;
}
function harjSrsSave() { try { localStorage.setItem(HARJ_SRS, JSON.stringify(harjSrs())); } catch { /* ei tallennusta */ } }
const harjDue = (it) => Array.isArray(harjSrs()[harjKey(it)]);
const harjDueCount = (l) => l.rows.reduce((n, r) => n + (harjDue({ ...r, list: l.id }) ? 1 : 0), 0);
// Järjestys: 0 listan järjestys, 1 sekoitettu, 2 heikot ensin (vanha tallenne: true/false)
const harjOrd = (o) => (o.shuffle === 2 ? 2 : o.shuffle ? 1 : 0);
// Heikot ensin: merkityt ensin (useimmin Uudelleen ensin), sitten muut sekoitettuina
function harjSrsSort(deck) {
  const m = harjSrs(), rank = (it) => { const x = m[harjKey(it)]; return Array.isArray(x) ? -(x[2] || 1) : 1; };
  return harjShuffle(deck.slice()).map((it) => [rank(it), it]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}
// Pelit lisäävät väärin menneet sanat samaan kerrattavien listaan (käyttäjä 08.12.). Pelin sana haetaan harjoituksen
// listoilta saamenkielisellä sanalla (pelin oma lista ensin); sanat, joilla ei ole harjoituskorttia (kello, taivutus,
// inarinsaame), jäävät pois. Uusi virhe jo merkityssä sanassa nostaa sen Heikot ensin -järjestyksessä ylemmäs.
function harjFindRow(sme, prefer) {
  if (!harjAll || !sme) return null;
  const ls = harjAll.lists.filter((l) => l.id !== "kello" && !/^verbit_/.test(l.id));
  const order = ls.filter((l) => l.id === prefer).concat(ls.filter((l) => l.id !== prefer));
  for (const l of order) { const r = l.rows.find((x) => x.sme === sme); if (r) return { list: l.id, fi: r.fi, sme: r.sme }; }
  return null;
}
// null: sanalla ei ole harjoituskorttia
function harjReviewHas(sme, prefer) { const it = harjFindRow(sme, prefer); return it ? harjDue(it) : null; }
function harjReviewSet(sme, prefer, on, bump = false) {
  const it = harjFindRow(sme, prefer);
  if (!it) return false;
  const m = harjSrs(), k = harjKey(it), x = m[k];
  if (!on) delete m[k];
  else m[k] = Array.isArray(x) ? [1, harjToday(), (x[2] || 1) + (bump ? 1 : 0)] : [1, harjToday(), 1];
  harjSrsSave();
  return true;
}
const harjLoadIndex = () => harjLoad().catch(() => null);
const HARJ_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4.5" height="6.5" rx="1.5"/><rect x="16.5" y="14" width="4.5" height="6.5" rx="1.5"/></svg>';
// Natiivi soitin (näyttö voi sammua) Android 10+:lla; vanhemmilla ja selaimessa sivun oma soitin
let harjNativeOk = null;
const harjNative = () => {
  if (harjNativeOk === null) {
    try { harjNativeOk = !!(window.SatniApp && window.SatniApp.drillStart && (!window.SatniApp.drillSupported || window.SatniApp.drillSupported())); } catch (e) { harjNativeOk = false; }
  }
  return harjNativeOk;
};

// Käytettävissä: suomenkielinen käyttöliittymä, pohjoissaame, Opus-tuki (sama ehto kuin listojen äänitteillä)
const harjAvailable = () => typeof canOpus !== "undefined" && canOpus && (sanastoLang() === "fi" || (sanastoLang() === "nb" && HARJ_NB) || (sanastoLang() === "en" && HARJ_EN)) && sanastoSami() === "sme";
const HARJ_EN = true;  // englanninkielinen harjoitus (09.12.); äänet audio/lista/en-<tiiviste>.ogg
const HARJ_NB = true;  // norjankielinen harjoitus (1.5.0); norjan äänet audio/lista/nb-<tiiviste>.ogg

// Lumi ja jää erotettiin Säästä omaksi aiheekseen (28.12.): vanha valinta "saa" (molemmat tai osa 0 = sää, 1 = lumi) säilyy samoina
// sanoina. lumi: 1 = tallenne tai linkki on jo uutta muotoa, eikä sitä muuteta (käyttäjä voi valita pelkän sään).
const LUMI_SANAT = new Set("muohta vahca cuoŋu oppas seaŋáš čearga muohtačalbmi šlahtti bihci ritni bievla jiekŋa jiehkki jieŋas girse muohttit láhttu sabet čuoigat gielká geres muohtaskohter".split(" "));
function harjLumi(o) {
  if (!o || o.lumi) return o;
  const r = { ...o, lumi: 1 }, sec = o.secs && Array.isArray(o.secs.saa) ? o.secs.saa : null;
  if (Array.isArray(o.lists) && o.lists.includes("saa") && !o.lists.includes("lumi")) {
    const both = !sec || !sec.length || (sec.includes(0) && sec.includes(1));
    r.lists = o.lists.flatMap((x) => (x !== "saa" ? [x] : both ? ["saa", "lumi"] : sec.includes(1) ? ["lumi"] : ["saa"]));
  }
  if (sec) { r.secs = { ...o.secs }; delete r.secs.saa; }
  return r;
}
const harjLumiKey = (k) => { const x = String(k).split("|"); return x[0] === "saa" && LUMI_SANAT.has(x[2]) ? ["lumi", ...x.slice(1)].join("|") : k; };

function harjOpts() {
  let o = {};
  try { o = JSON.parse(localStorage.getItem(HARJ_STORE) || "{}") || {}; } catch { /* yksityinen tila */ }
  if (typeof o !== "object" || Array.isArray(o)) o = {};
  if (o.secs && (typeof o.secs !== "object" || Array.isArray(o.secs))) delete o.secs;
  o = harjLumi(o);
  const r = { ...HARJ_DEFAULT, ...o };
  // Tallennettu tai jaetulla linkillä tullut arvo voi olla mitä tahansa (turvatesti 10.12.: ranges [99] kaatoi harjoituksen
  // pysyvästi): vain olemassa olevat indeksit, tunnetut listat ja tauko vaihtoehdoista
  const idx = (x, n, d) => { const v = Array.isArray(x) ? [...new Set(x.filter((i) => Number.isInteger(i) && i >= 0 && i < n))] : []; return v.length ? v : d.slice(); };
  r.ranges = idx(r.ranges, HARJ_RANGES.length, HARJ_DEFAULT.ranges);
  r.clock = idx(r.clock, HARJ_CLOCK_LV, HARJ_DEFAULT.clock);
  r.nums = idx(r.nums, 3, [0, 1, 2]);
  if (!Array.isArray(r.lists)) r.lists = HARJ_DEFAULT.lists.slice();
  r.lists = [...new Set(r.lists.filter((x) => typeof x === "string"))].slice(0, 200);
  if (!r.secs || typeof r.secs !== "object" || Array.isArray(r.secs)) r.secs = {};
  for (const k of Object.keys(r.secs)) if (!Array.isArray(r.secs[k]) || !r.secs[k].every(Number.isInteger)) delete r.secs[k];
  if (r.gap != null && !HARJ_GAPS.includes(r.gap)) delete r.gap;
  if (!HJ_THINK.includes(r.think)) r.think = HARJ_DEFAULT.think;
  return r;
}
function harjSave(o) { try { localStorage.setItem(HARJ_STORE, JSON.stringify(o)); } catch { /* ei tallennusta */ } }

async function harjLoad() {
  if (harjAll) { if (!harjIndex || harjIndex.own !== harjOwn()) harjCacheOwn(); return harjView(); }
  await window.laReady;
  const r = await fetch("audio/w/harjoitus.json");
  if (!r.ok) throw new Error(r.status);
  const all = await r.json();
  all.lists.forEach((l) => l.rows.forEach((x, i) => { x.k = i; }));
  // Kellonajat omasta tiedostostaan: Harri sanoo ajan suomeksi, Biret saameksi (audio/w/kello-<i>-fi|sme.ogg), norjaksi ja englanniksi samoin (nb, en)
  try {
    const k = await fetch("data/kello.json");
    if (k.ok) all.lists.push({ id: "kello", rows: (await k.json()).rows.map((x, i) => ({ fi: x.fi, sme: x.smeFull, d: x.d || [2, 2], level: x.level, h: x.h, m: x.m, k: i, ...(x.nb && x.dn ? { nb: x.nb, dn: x.dn } : {}), ...(x.en && x.de ? { en: x.en, de: x.de } : {}), ...(x.v && typeof x.v === "object" ? { v: x.v } : {}) })) });
  } catch (e) { /* ei kelloharjoitusta */ }
  // Apusanalistojen, Marjat-listan (2026-11-24) ja Lähellä ja kaukana -taulukon (2026-11-26) osiot sanastoista
  // (sana -> osion numero) ja osioiden nimet
  try {
    await loadSanastot();
    if (window.omHarjFill) await window.omHarjFill(all, ["linnut", "villielaimet", "kukat", "kalat", "hyonteiset"].map((id) => sanastot.find((l) => l.id === id)));
    for (const l of all.lists) {
      const src = sanastot.find((x) => x.id === l.id);
      // Harjoituksen omat osiot (kysymyssanojen taivutusmuodot omissa osioissaan, käyttäjä 2026-12-03): listan kortissa gean on
      // gii-rivillä, joten osio tulee harjoitus.json:sta eikä sanaston riveistä
      if (l.sections && l.rows.every((r) => r.sec != null)) { l.v2only = true; continue; }
      // Pienet listat yhtenä harjoituksena ilman osia (käyttäjä 05.12.: Talo ja huoneet, Huonekalut, Syöminen ja juominen)
      if (HARJ_WHOLE.includes(l.id) || (HARJ_NEW.includes(l.id) && l.rows.length < 10)) continue;
      if (!src || !src.sections || src.sections.length < 2) continue;
      // Kaikki rivin sanat (taulukon solussa dát ja dán): ensimmäinen sana voittaa, kuten ennen
      const sec = Object.fromEntries(src.rows.flatMap((r) => r.sme[0].w.map((w) => [w, r.sec])).reverse());
      const known = APU_LISTS.includes(l.id) || ["marjat", "lahellajakaukana", "kaupassa", "pankissa", "liikkeella", "syominen", "kasvit", "leat", "pronominit", "omistus"].includes(l.id);
      const secs = l.rows.map((r) => sec[r.sme.split(" / ")[0]]);
      // Muut listat (uusi asettelu): osiot vain, jos jokainen harjoituksen sana löytyy osiosta
      if (!known && (secs.some((x) => x == null) || new Set(secs).size < 2)) continue;
      l.rows.forEach((r, i) => { r.sec = secs[i]; });
      l.v2only = !known;  // entinen asettelu näyttää osiot vain samoille listoille kuin ennenkin
      l.sections = src.sections || [];
    }
  } catch (e) { /* ilman osioita koko lista */ }
  // Omat listat harjoituksiksi (omat.js): ensimmäisinä
  if (window.omHarjInject) await window.omHarjInject(all);
  harjAll = all;
  harjCacheOwn();
  return harjView();
}
// Norjan ja englannin äänet offline-välimuistiin vain niiden käyttäjille (sw.js tallentaa asennuksessa suomen ja saamen; muille
// käyttäjille ei turhaa latausta). Uusi versio tyhjentää välimuistin, joten tämä ajetaan aina harjoitusta avattaessa.
async function harjCacheOwn() {
  const own = harjOwn();
  // Inaritilassa harjoitusta ei ole: ei ladata norjan tai englannin ääniä turhaan (testi 13.12.)
  if (own === "fi" || IS_ANDROID || IS_DESKTOP || !harjAll || typeof caches === "undefined" || !harjAvailable()) return;
  // Verkossa sw.js tallentaa oman kielen äänet (sync-audio, lang). Sama lataus täältä yhtä aikaa jumitti sivun uudelleenlatauksen
  // noin 30 sekunniksi heti päivityksen jälkeen (englanti, 144 uutta kellonaikaa; testaus 25.12.)
  if ("serviceWorker" in navigator && location.protocol.startsWith("http") && !IS_ANDROID) return;
  try {
    const c = await caches.open("satni-audio");  // äänivälimuisti (sw.js: syncAudio poistaa muuttuneet päivityksessä)
    for (const l of harjAll.lists) if (!l.own) for (const r of l.rows) if (r[own] && !r.src) { const f = window.laRow(r, own); if (!(await c.match(f))) await c.add(f).catch(() => {}); }
  } catch (e) { /* ei välimuistia */ }
}

// Listan nimi: sanastojen otsikko, luvuille omat (sanastoissa luvut ja järjestysluvut ovat yhdessä listassa)
function harjTitle(id) {
  if (id === "luvut") return t("harjNumbers");
  if (id === "jarjestysluvut") return t("harjOrdinals");
  if (id === "verbit_prs") return t("harjVerbPrs");
  if (id === "verbit_neg") return t("harjVerbNeg");
  if (id === "verbit_prt") return t("harjVerbPrt");
  if (id === "verbit_prtneg") return t("harjVerbPrtNeg");
  if (id === "verbit_imp") return t("harjVerbImp");
  if (id === "kello") return t("harjClock");
  const l = sanastot && sanastoLists().find((x) => x.id === id);
  return l ? l.title[sanastoLang()] || l.title.fi : id;
}

// --- Asetukset (ponnahdus alhaalta) ---
// Uusi asettelu (käyttäjä 2026-12-03, vaihtoehto 1): aiheet Sanastojen ryhmissä, osat valitun aiheen alla, asetukset yhdellä
// rivillä ja Jatka viimeisintä. Sama valinta kuin Sanastojen uudella etusivulla (kielioppi.js): toistaiseksi vain DEV
const harjV2 = () => typeof harjUusi === "function" && harjUusi();
// Harjoitus omana näkymänään (alapalkki, yläpalkki, aloitussivu; käyttäjä 07.12.): Sanastot vain alustana, joten
// harjoituksen sulkeminen sulkee myös Sanastot ja Takaisin vie sinne, mistä harjoitus avattiin
// Käyttöliittymän kieli vaihtui Harjoittele-valikon ollessa auki: valikko uudelleen uudella kielellä (ennen jäi suomeksi);
// käynnissä oleva harjoitus jatkuu ennallaan
function harjLangChanged() {
  const el = $("harj");
  // Käynnissä oleva harjoitus on rakennettu vanhan kielen sanoista ja äänistä (BETA-testi 16.12.: norjaksi vaihdon jälkeen
  // kortit näyttivät suomen sanan otsikolla "på norsk"): ajo pysähtyy ja aiheet piirretään uudella kielellä
  if (harjRun) { harjSetAwake(false); harjStopRun(); if (el && !el.hidden) { openHarj(null); if (typeof overlayClosed === "function") overlayClosed(); return; } }
  if (!el || el.hidden || !el.innerHTML || !el.querySelector(".hj2, .hj-sheet")) return;
  // Valitut listat säilyvät kielen vaihdossa
  const o = el.dataset.mode === "setup" && el.dataset.v2 && harjV2() ? el._opts : null;
  if (o) harjLoad().then(() => { if (!el.hidden && el._opts === o) harjRenderV2({ ...o, lists: o.lists.filter((id) => harjIndex.lists.some((l) => l.id === id)) }, el._last && harjLast()); }).catch(() => openHarj(null));
  else openHarj(null);
}
// Kerrattavista sanoista avatun sanakortin Takaisin palaa Kerrattaviin sanoihin (puhelintesti 18.12.: palasi Sanastoihin)
let harjBackToSaved = false;
window.harjReturnSaved = (hash) => {
  if (!harjBackToSaved || hash !== harjBackToSaved) { harjBackToSaved = false; return; }  // vain tämän kortin paluu
  harjBackToSaved = false;
  window.harjAlone = true;
  openHarj(null);
  // Kohdistus takaisin kortin ⓘ-painikkeeseen näkymän oman kohdistuksen jälkeen (Windows-testi 18.12.: jäi piilotettuun hakukenttään)
  const w = decodeURIComponent((hash || "").split("/").pop() || "");
  harjLoad().then(() => { harjRenderSaved(); requestAnimationFrame(() => requestAnimationFrame(() => {
    const b = [...document.querySelectorAll("#harj .hjs-card")].find((x) => x.dataset.s === w) || document.querySelector("#harj .hjs-say, #harj button");
    b?.focus({ preventScroll: false });
  })); });
};
function openHarjAlone() {
  window.harjAlone = true;
  openSanastot();
  openHarj(null);
  // Aineisto vielä latautumassa: Sanastot on vain alusta, joten sen sisältöä ei näytetä ennen harjoitusta (yötesti 30.12.2026)
  const v = $("sanasto-view"), h = $("harj");
  if (!h || !h.hidden || !harjAvailable()) return;
  v.classList.add("harj-tulossa");
  const pois = () => v.classList.remove("harj-tulossa");
  harjLoad().then(pois, pois); setTimeout(pois, 45000);  // hidas puhelin: lataus voi kestää yli 10 s (B170-264); Sanastot-painike näyttää ne heti
}
let harjAvaus = 0;
// Sanastot-napautus harjoituksen vielä latautuessa: sanastot näkyviin, eikä harjoitus avaudu päälle (B170-264)
function harjPeru() { harjAvaus++; window.harjAlone = false; $("sanasto-view").classList.remove("harj-tulossa"); }
function openHarj(listId, start = false) {
  if (!harjAvailable()) return;
  sanastoStopAudio();
  closeFormPop();
  const n = ++harjAvaus;
  harjLoad().then(() => {
    if (n !== harjAvaus) return;
    if ($("sanasto-view").hidden) { window.harjAlone = false; return; }  // Koti painettiin latauksen aikana: seuraava Sanastot-napautus ei muuten toiminut
    const o = harjOpts();
    // Listasta avattuna esivalintana se lista (luvut: perusluvut); yleisnäkymästä viimeksi käytetyt
    const lists = listId ? [harjIndex.lists.some((l) => l.id === listId) ? listId : o.lists[0]] : o.lists;
    const known = lists.filter((id) => harjIndex.lists.some((l) => l.id === id));
    // Ensimmäisellä kerralla (ei tallennettuja valintoja) aloitusaiheet valmiiksi valittuina, jotta Aloita toimii heti (QoL 11.12.)
    let first = false;
    try { first = !localStorage.getItem(HARJ_STORE); } catch (e) { /* yksityinen tila */ }
    const pre = listId ? known : first ? HARJ_DEFAULT.lists.filter((id) => harjIndex.lists.some((l) => l.id === id)) : [];
    // Listan Harjoitus-painike aloittaa heti (käyttäjä 13.12.): listan sanat viimeksi käytetyillä asetuksilla. Yleisvalintaa
    // ei tallenneta, joten Harjoitus-välilehden omat valinnat säilyvät. Valinta näkyy, kun harjoitus lopetetaan.
    if (harjV2()) harjRenderV2({ ...o, lists: pre, preset: !listId && first && pre.length > 0 }, listId ? null : harjLast());
    else harjRenderSetup({ ...o, lists: known });
    if (start && listId && known.length) harjStart({ ...o, lists: known });
  }, () => toast(t("loadFailed", "harjoitus.json"))).catch((e) => { console.error(e); toast(t("harjBroken")); });
}

// Jaettava harjoitus (käyttäjä 10.12.: opettaja antaa suoran linkin harjoitukseen): valitut aiheet, osat ja asetukset
// linkkiin (#/harjoittele/~<base64url JSON>); avaaja näkee saman valinnan ja Aloita-painikkeen. Ei omia listoja (ne jaetaan listana).
function harjShare(o) {
  const lists = o.lists.filter((id) => harjIndex.lists.some((l) => l.id === id));
  if (!lists.length) { toast(t("harjPickList")); return; }
  const c = { v: 2, l: lists, d: o.dir, t: o.think, o: o.shuffle === true ? 1 : o.shuffle === false ? 0 : o.shuffle };
  const secs = Object.fromEntries(lists.filter((id) => Array.isArray(o.secs?.[id])).map((id) => [id, o.secs[id]]));
  if (Object.keys(secs).length) c.s = secs;
  if (lists.some((id) => HARJ_NUMERIC.includes(id))) c.r = o.ranges;
  if (lists.includes("kello")) c.c = o.clock;
  if (Array.isArray(o.nums) && o.nums.length < 3) c.n = o.nums;
  if (o.gap) c.g = o.gap;
  const names = lists.map(harjTitle);
  omShareBuiltin("harjoittele", omCfgEnc(c), names.slice(0, 3).join(", ") + (names.length > 3 ? t("harjMore", names.length - 3) : ""), omT("shareHarj"));
}
function openHarjShared(c) {
  if (!harjAvailable()) return;
  sanastoStopAudio();
  harjLoad().then(() => {
    const ok = (id) => typeof id === "string" && harjIndex.lists.some((l) => l.id === id);
    // Ennen 28.12. jaettu linkki (ei v): "saa" sisälsi myös lumen ja jään
    if (!(c.v >= 2)) { const u = harjLumi({ lists: Array.isArray(c.l) ? c.l : [], secs: c.s && typeof c.s === "object" && !Array.isArray(c.s) ? c.s : {} }); c = { ...c, l: u.lists, s: u.secs }; }
    const lists = (Array.isArray(c.l) ? c.l : []).filter(ok);
    if (!lists.length) { openHarj(null); return; }
    const o = harjOpts(), num = (x, d, n) => { const v = Array.isArray(x) ? [...new Set(x.filter((i) => Number.isInteger(i) && i >= 0 && i < n))] : []; return v.length ? v : d; };
    const r = { ...o, lists,
      dir: c.d === "sme" ? "sme" : "fi",
      think: HJ_THINK.includes(c.t) ? c.t : o.think,
      shuffle: c.o === 0 ? false : c.o === 2 ? 2 : true,
      ranges: num(c.r, o.ranges, HARJ_RANGES.length), clock: num(c.c, o.clock, HARJ_CLOCK_LV), nums: num(c.n, [0, 1, 2], 3),
      secs: { ...o.secs, ...Object.fromEntries(Object.entries(c.s && typeof c.s === "object" && !Array.isArray(c.s) ? c.s : {}).filter(([k, v]) => ok(k) && Array.isArray(v) && v.every(Number.isInteger))) } };
    if (HARJ_GAPS.includes(c.g)) r.gap = c.g;
    if (harjV2()) harjRenderV2(r, null); else harjRenderSetup(r);
  }, () => toast(t("loadFailed", "harjoitus.json"))).catch((e) => { console.error(e); toast(t("harjBroken")); });
}
window.openHarjShared = openHarjShared;

// Aiheen ryhmä (Sanastojen värit ja kuvakkeet): järjestysluvut kulkevat lukujen kanssa
// Harjoituslista, jolla ei ole omaa sanastoa: minkä sanaston kohdalla se näkyy (verbien preesens Verbien vieressä, 1.4.0)
const harjBase = (id) => (id === "jarjestysluvut" ? "luvut" : /^verbit_/.test(id) ? "verbit" : id);
function harjGroup(id) {
  const key = id === "kello" ? "aika" : harjBase(id);
  return SANASTO_GROUPS.find((g) => g.lists.includes(key)) || SANASTO_GROUPS[SANASTO_GROUPS.length - 1];
}
const harjKuva = (id) => aiheKuva(id) || AIHE_KUVAT[harjBase(id)] || "";
function harjIcon(id) {
  if (harjKuva(id)) return osioKuva(harjKuva(id));
  // Oma kuvake (herätyskello): sanastojen Vuorokausi-listan kellosta erottuva (käyttäjä 2026-11-22)
  if (id === "kello") return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="7.5"/><path d="M12 9.2V13l2.6 1.8"/><path d="M4.2 6.2l3-2.4M19.8 6.2l-3-2.4M7.3 19.2l-1.6 1.9M16.7 19.2l1.6 1.9"/></svg>';
  const l = sanastot && sanastoLists().find((x) => x.id === harjBase(id));
  return l ? sanastoSvg(l.icon) : HARJ_ICON;
}
const HJ_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const HJ_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
const HJ_GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
const HJ_SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
const HJ_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

// Asetusikkuna: aiheet ryhmittäin laattoina (kuvake, nimi, sanamäärä), sitten suunta, miettimisaika ja järjestys
// valitsimina, alareunassa aina näkyvä Aloita sanamäärineen
function harjRenderSetup(o) {
  const el = $("harj");
  const ids = harjIndex.lists.map((l) => l.id);
  const count = Object.fromEntries(harjIndex.lists.map((l) => [l.id, l.rows.length]));
  // Aiheet pieninä valintanappeina Sanastojen järjestyksessä, kuvake ryhmän värillä; useita voi valita
  const order = SANASTO_GROUPS.flatMap((g) => ids.filter((id) => harjGroup(id) === g));
  const chip = (id) => { const c = harjGroup(id).color;
    return `<button type="button" class="hj-chip" data-g="list" data-v="${esc(id)}" aria-pressed="${o.lists.includes(id)}" title="${esc(id === "kello" ? t("harjTimes", count[id]) : t("harjWords", count[id]))}" style="--tc: var(--flag-${c}); --tb: var(--btn-${c})">` +
      `<span class="hj-ci${harjKuva(id) ? " on-kuva" : ""}" aria-hidden="true">${harjIcon(id)}</span>${esc(harjTitle(id))}</button>`; };
  const seg = (group, opts, label) => `<div class="hj-row"><span class="hj-rl" id="hj-l-${group}">${esc(label)}</span><div class="hj-seg" role="group" aria-labelledby="hj-l-${group}">` +
    opts.map(([v, txt]) => `<button type="button" data-g="${group}" data-v="${esc(String(v))}" aria-pressed="false">${esc(txt)}</button>`).join("") + `</div></div>`;
  el.innerHTML = `<div class="hj-sheet" role="dialog" aria-modal="true" aria-labelledby="hj-title"><div class="hj-grab" aria-hidden="true"></div>` +
    `<div class="hj-top"><div class="hj-tt2"><h3 id="hj-title">${HARJ_ICON}${esc(t("harjTitle"))}</h3><p>${esc(t("harjHelp"))}</p></div>` +
    `<button type="button" class="hj-x" data-act="close" aria-label="${esc(t("close"))}">${HJ_X}</button></div>` +
    `<div class="la-slot">${window.laHarjCard()}</div>` +
    `<div class="hj-sec"><span>${esc(t("harjTopics"))}</span><button type="button" class="hj-link" data-act="all"></button></div>` +
    `<div class="hj-chips">${order.map(chip).join("")}</div>` + (Object.keys(harjSrs()).length ? `<button type="button" class="hj-saved-link" data-act="saved">${esc(t("harjSavedN", Object.keys(harjSrs()).length))} ›</button>` : "") +
    `<div class="hj-opts">` +
    `<div class="hj-row hj-numrow"><span class="hj-rl" id="hj-l-nr">${esc(t("harjRange"))}</span><div class="hj-seg multi" role="group" aria-labelledby="hj-l-nr">` +
      HARJ_RANGES.map(([a, b], i) => `<button type="button" data-g="nr" data-v="${i}" aria-pressed="false">${a}–${b}</button>`).join("") + `</div></div>` +
    `<div class="hj-secrows"></div>` +
    `<div class="hj-row hj-clockrow"><span class="hj-rl" id="hj-l-cl">${esc(t("harjClockLv"))}</span><div class="hj-seg multi" role="group" aria-labelledby="hj-l-cl">` +
      t("harjClockLvs").map((txt, i) => `<button type="button" data-g="cl" data-v="${i}" aria-pressed="false">${esc(txt)}</button>`).join("") + `</div></div>` +
    `<p class="hj-cltip" hidden>${esc(t("harjClockTip"))}</p>` +
    seg("dir", [["fi", t("harjDirFi")], ["sme", t("harjDirSme")]], t("harjDir")) +
    seg("think", [2, 3, 4, 5, 7].map((x) => [x, `${x} s`]), t("harjThink")) +
    seg("shuffle", [[1, t("harjShuffle")], [0, t("harjInOrder")], [2, t("harjWeakFirst")]], t("harjOrder")) + `</div>` +
    `<div class="hj-foot"><p class="hj-err" role="alert" hidden>${esc(t("harjPickList"))}</p>` +
    `<button type="button" class="hj-start" data-act="start">${PLAY_ICON_HJ}<span></span></button>` +
    (harjNative() ? `<p class="hj-note">${HJ_MOON}<span>${esc(t("harjScreenOff"))}</span></p>` : "") + `</div></div>`;
  el.dataset.mode = "setup";
  const opening = el.hidden;
  if (opening) el._openedAt = performance.now();
  el.hidden = false;
  if (typeof syncBottomNav === "function") syncBottomNav();
  el._opts = o;
  harjSyncSetup(o);
  // Verkkoversio: oma historiamerkintä, jotta Takaisin sulkee vain harjoituksen eikä samalla listaa (yötesti 27.11)
  if (opening && typeof overlayOpened === "function") overlayOpened();
}
// Viimeksi aloitettu harjoitus (vain jos jotain on tallessa ja aiheet ovat yhä olemassa)
function harjLast() {
  let has = false;
  try { has = !!localStorage.getItem(HARJ_STORE); } catch (e) { /* yksityinen tila */ }
  if (!has) return null;
  const o = harjOpts(), lists = (Array.isArray(o.lists) ? o.lists : []).filter((id) => harjIndex.lists.some((l) => l.id === id));
  return lists.length ? { ...o, lists, resume: true } : null;
}
// Jatka siitä, mihin jäit (käyttäjä 14.12.): ajo tallentaa korttien järjestyksen, kohdan ja kierroksen. Jatka-painikkeet
// (Koti, Harjoitus) jatkavat samasta kortista, jos valinnat ovat samat; muuten alusta kuten ennen.
const HARJ_RESUME = "satni-harj-resume";
// Sama pakka = samat aiheet, osat, lukualueet, kellotasot, suunta ja järjestystapa (muut asetukset eivät vaikuta korttien joukkoon)
const harjSig = (o) => JSON.stringify([(o.lists || []).slice().sort(), o.dir, o.secs || {}, o.nums || null, o.ranges || null, o.clock || null, harjOrd(o), !!o.dueOnly]);
function harjResumeSave() {
  const r = harjRun;
  if (!r || !r.deck || !r.deck.length) return;
  // Kertaus (vain merkityt sanat) ei korvaa tavallisen ajon kohtaa: Jatka jatkaa tavallista pakkaa (emulaattoritesti
  // 18.12.: Kertaa -> Takaisin -> Jatka alkoi alusta, koska yksi tallennuspaikka ja eri allekirjoitus)
  if (r.opts && r.opts.dueOnly) return;
  try { localStorage.setItem(HARJ_RESUME, JSON.stringify({ sig: harjSig(r.opts), keys: r.deck.map(harjKey), pos: r.pos % r.deck.length, round: r.round })); } catch (e) { /* ei tallennusta */ }
}
function harjResumeGet(o) {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(HARJ_RESUME) || "null"); } catch (e) { return null; }
  if (s && typeof s.sig === "string" && s.sig.includes('"saa"') && !s.sig.includes('"lumi"') && Array.isArray(s.keys) && s.keys.some((k) => harjLumiKey(k) !== k)) {
    try { const a = JSON.parse(s.sig), u = harjLumi({ lists: a[0], secs: a[2] }); a[0] = u.lists.slice().sort(); a[2] = u.secs || {}; s.sig = JSON.stringify(a); s.keys = s.keys.map(harjLumiKey); } catch (e) { return null; }
  }
  if (!s || s.sig !== harjSig(o) || !Array.isArray(s.keys) || !s.keys.length) return null;
  const by = new Map(harjDeck({ ...o, resume: false }).map((it) => [harjKey(it), it]));
  if (by.size !== s.keys.length) return null;  // sanasto muuttunut: alusta
  const deck = s.keys.map((k) => by.get(k));
  if (deck.some((it) => !it)) return null;
  return { deck, pos: Math.min(Math.max(0, s.pos | 0), deck.length - 1), round: Math.max(1, s.round | 0) };
}
// [sanat, kellonajat]; sama sana kahdessa valitussa aiheessa kerran
const harjCount = (o) => {
  const on = harjIndex.lists.filter((l) => o.lists.includes(l.id)), n = (ls) => harjKerran(ls.flatMap((l) => harjRows(l, o).map((r) => ({ sme: r.sme, fi: r.fi, list: l.id })))).length;
  return [n(on.filter((l) => l.id !== "kello")), n(on.filter((l) => l.id === "kello"))];
};
const HJ_THINK = [2, 3, 4, 5, 7];
function harjRenderV2(o, last) {
  const el = $("harj"), ids = harjIndex.lists.map((l) => l.id), by = Object.fromEntries(harjIndex.lists.map((l) => [l.id, l]));
  const opt = (g, v, txt, l) => `<button type="button" class="chip-btn" data-g="${g}" data-v="${esc(String(v))}"${l ? ` data-l="${l}"` : ""} aria-pressed="false">${esc(txt)}</button>`;
  // Osat tarkistuslistana (käyttäjä 06.12., malli B2): rivi = ruutu, nimi ja sanamäärä; paneeli taittuu, vain yksi auki kerrallaan
  const row = (g, v, txt, l) => `<button type="button" class="hj2-row" data-g="${g}" data-v="${esc(String(v))}"${l ? ` data-l="${l}"` : ""} aria-pressed="false"><i aria-hidden="true">${HJ_CHECK}</i><span>${esc(txt)}</span><small></small></button>`;
  const parts = (id) => { const l = by[id], lang = sanastoLang();
    const b = HARJ_NUMERIC.includes(id) ? HARJ_RANGES.map(([a, c], i) => row("nr", i, `${a}–${c}`, id)) : id === "kello" ? t("harjClockLvs").map((x, i) => row("cl", i, x, id)) : l.sections && l.sections.length > 1 ? l.sections.map((x, i) => (l.rows.some((r) => r.sec === i) ? row("sec", i, x[lang] || x.fi, id) : "")).filter(Boolean) : [];
    // Luku omana jaettuna palkkinaan, aiheet sen alla (vain listoilla, joiden riveillä on luku: Verbit: preesens)
    const nums = l.rows.some((r) => r.num != null) ? `<p class="hj2-pl">${esc(t("harjNumLabel"))}</p><div class="hj2-seg" role="group" aria-label="${esc(t("harjNumLabel"))}">${t("harjNums").map((x, i) => opt("num", i, x, id)).join("")}</div><p class="hj2-pl">${esc(t("harjTopicLabel"))}</p>` : "";
    return b.length > 1 ? `<div class="hj2-pt" data-pt="${id}" hidden><button type="button" class="hj2-ph" data-act="pt" data-v="${esc(id)}" aria-expanded="false" aria-controls="hj2-pb-${id}"><span>${esc(t("harjParts", harjTitle(id)))}</span><small></small><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><p class="hj2-ps"></p><div class="hj2-pb" id="hj2-pb-${id}">${nums}<div class="hj2-rows">${b.join("")}</div>${id === "kello" ? `<p class="hj-cltip" hidden>${esc(t("harjClockTip"))}</p>` : ""}</div></div>` : ""; };
  const due = Object.fromEntries(ids.map((id) => [id, harjDueCount(by[id])])), dueAll = Object.values(due).reduce((a, b) => a + b, 0);
  const tp = (id) => `<button type="button" class="pl-laatta hj2-lt" data-g="list" data-v="${esc(id)}" aria-pressed="false"><span class="pl-lk"><span class="pl-kuva" aria-hidden="true">${harjIcon(id)}</span><i aria-hidden="true">${HJ_CHECK}</i></span><b>${esc(tavut(harjTitle(id)))}</b><span class="sr-only">, </span><small class="pl-maara">${esc(t("harjWords", by[id].rows.length))}${due[id] ? ` · <span class="hj2-due">${esc(t("harjDue", due[id]))}</span>` : ""}</small></button>`;
  // Osiot riveinä kuten Pelit- ja Sanastot-sivulla (maisema.js; käyttäjä 29.12.2026): laatat ja valittujen listojen osat avatussa osiossa
  const osiot = SANASTO_GROUPS.map((g) => ({ g, x: ids.filter((id) => harjGroup(id) === g).sort((a, b) => g.lists.indexOf(harjBase(a)) - g.lists.indexOf(harjBase(b)) || ids.indexOf(a) - ids.indexOf(b)) })).filter((r) => r.x.length);
  const osTeksti = (r, auki) => esc(auki ? t("sanastoTopics", r.x.length) : r.x.map(harjTitle).join(", "));
  const osLaatat = ({ g, x }) => `<button type="button" class="hj-link pl-vier" data-act="grp" data-v="${g.id}"></button><div class="pl-pelit" id="hj-listat" role="group" aria-label="${esc(t("sanastoGroup_" + g.id))}" style="--t: var(--t${SANASTO_VARIT[g.id] || 1})"><div class="pl-ruudut">${x.map(tp).join("")}</div>${x.map(parts).join("")}</div>`;
  const osRivi = (r) => { const auki = r.g.id === el._osio; return mvRivi({ id: r.g.id, data: "hj", nimi: t("sanastoGroup_" + r.g.id), kuva: OSIO_KUVAT[r.g.id] ? osioKuva(OSIO_KUVAT[r.g.id]) : "", teksti: osTeksti(r, auki), lisa: `<span class="pl-pilli" hidden></span>`, auki, ohjaa: "hj-listat", sisus: auki ? osLaatat(r) : "" }); };
  const lt = last && last.lists.map(harjTitle);
  const opening = el.hidden;
  // Avattu osio: listasta avattuna sen osio, muuten pysyy (kielen vaihto, paluu harjoituksesta)
  const oma = o.preset ? [] : [...new Set(o.lists.map((id) => harjGroup(id).id))];
  if (oma.length === 1) el._osio = oma[0]; else if (opening || !osiot.some((r) => r.g.id === el._osio)) el._osio = "";
  el._avaa = (id) => { const vanha = el._osio, r = (x) => osiot.find((y) => y.g.id === x); el._osio = vanha === id ? "" : id;
    mvAvaa(el.querySelector(".hj2-bd"), { id, vanha, uusi: el._osio, ohjaa: "hj-listat", teksti: (x, auki) => r(x) && osTeksti(r(x), auki), sisus: (x) => osLaatat(r(x)) }); };
  el.innerHTML = `<div class="hj2 pl-etu" role="dialog" aria-modal="true" aria-labelledby="hj-title"><div class="sanasto-head"><h2 id="hj-title">${esc(t("harjHead"))}</h2>${typeof omShareBuiltin === "function" ? `<button type="button" class="chip-btn hj2-share" data-act="share" aria-label="${esc(omT("linkHarj"))}" title="${esc(omT("linkHarj"))}">${HJ_SHARE}</button>` : ""}<button type="button" class="chip-btn hj2-q" data-act="help" aria-haspopup="dialog" aria-label="${esc(t("harjHelpBtn"))}" title="${esc(t("harjHelpBtn"))}">?</button><button type="button" class="chip-btn hj2-gear" data-act="set" aria-haspopup="dialog" aria-label="${esc(t("harjSetTitle"))}" title="${esc(t("harjSetTitle"))}">${HJ_GEAR}</button><button type="button" class="chip-btn" data-act="close">${esc(t("close"))}</button></div><div class="stripe"><span></span><span></span><span></span><span></span></div>` +
    // Ohjeteksti ?-painikkeen takana (käyttäjä 07.12.: vei tilaa listan yläpuolelta)
    `<div class="hj2-bd"><div class="pl-sivu hj-sivu"><div class="pl-nayttamo pl-matala">${mvMaisema()}<div class="pl-teksti"><p class="pl-hei" aria-hidden="true">${esc(t("harjHead"))}</p>` +
      (last ? `<p class="pl-mika">${esc(t("harjTasta"))}: <b>${esc(lt.slice(0, 3).join(", ") + (lt.length > 3 ? t("harjMore", lt.length - 3) : ""))}</b></p><button type="button" class="pl-iso" data-act="last">${esc(t("harjJatka"))}</button>` : `<p class="pl-mika">${esc(t("harjEka"))}</p>`) + `</div></div>` +
    `<div class="pl-paneeli">` +
    `<div class="la-slot">${window.laHarjCard()}</div>` +
    (dueAll ? `<div class="hj2-last hj2-rev"><span><b>${esc(t("harjReview"))}</b><small>${esc(t("harjReviewSub", dueAll))}</small></span><button type="button" class="hj2-play" data-act="review" aria-label="${esc(t("harjReview"))}">${PLAY_ICON_HJ}</button></div>` : "") +
    (Object.keys(harjSrs()).length ? `<button type="button" class="hj-saved-link" data-act="saved">${esc(t("harjSavedN", Object.keys(harjSrs()).length))} ›</button>` : "") +
    `<div class="pl-rivit">${osiot.map(osRivi).join("")}</div></div></div></div>` +
    `<div class="hj2-ft"><button type="button" class="hj-start" data-act="start">${PLAY_ICON_HJ}<span></span></button></div>` +
    `<div class="hj2-sheet" hidden>${harjAsetHtml("set", harjNative())}</div></div>`;
  el.dataset.mode = "setup"; el.dataset.v2 = "1";
  if (opening) el._openedAt = performance.now();
  el.hidden = false; el._opts = o; el._last = last;
  if (typeof syncBottomNav === "function") syncBottomNav();
  // Taitettavat osapaneelit: yksi auki; yhdestä listasta avattuna sen osat auki
  if (opening || !o.lists.includes(el._ptOpen)) el._ptOpen = o.lists.length === 1 ? o.lists[0] : null;
  harjSyncV2(o);
  const view = el.querySelector(".hj2"), bd = el.querySelector(".hj2-bd"), koot = () => mvKoot(view, bd);
  koot(); new ResizeObserver(koot).observe(bd);
  bd.addEventListener("scroll", () => mvVier(view, bd), { passive: true });
  // Listasta avattuna sen osio ja laatta näkyviin
  if (oma.length === 1) {
    const k = bd.offsetHeight ? bd.getBoundingClientRect().height / bd.offsetHeight : 1, y = (e) => (e.getBoundingClientRect().top - bd.getBoundingClientRect().top) / k;
    const l = el.querySelector(`.hj2-lt[data-v="${CSS.escape(o.lists[0])}"]`), rivi = el.querySelector(`.pl-rivi[data-id="${CSS.escape(oma[0])}"]`);
    if (l && rivi) bd.scrollTop = Math.max(0, y(l) + l.offsetHeight - y(rivi) < bd.clientHeight ? y(rivi) - 6 : y(l) - 90);
  }
  if (opening && typeof overlayOpened === "function") overlayOpened();
}
// --- Harjoituksen asetukset (käyttäjä 29.12.2026, malli 1): sama ikkuna aloitussivulla ja kesken harjoituksen. Yläreunan
// nauha näyttää, miten harjoitus kulkee; esimerkkisana on aina sama
const HARJ_ESIM = { fi: "yö", nb: "natt", en: "night", sme: "idja" };
const HA_I = { __proto__: null, dir: '<path d="M7 7h12l-3-3M17 17H5l3 3"/>', think: '<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2.5 2M10 3h4"/>', gap: '<path d="M9 6v12M15 6v12"/>', o1: '<path d="M4 7h3l10 10h3M4 17h3l3-3M14 10l3-3h3M18 5l2 2-2 2M18 15l2 2-2 2"/>',
  o0: '<path d="M9 7h11M9 12h11M9 17h11M4 7h.01M4 12h.01M4 17h.01"/>', o2: '<path d="M7 4h10v16l-5-4-5 4z"/>', awake: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>', mark: '<path d="M7 4h10v16l-5-4-5 4z"/>' };
const harjSek = (ms) => `${String(ms / 1000).replace(".", settings.uiLang === "en" ? "." : ",")} s`;
function harjAsetHtml(sulje, uni) {
  const ico = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${HA_I[k]}</svg>`, L = t("harjAset");
  const rivi = (k, nimi, ali, oikea, tag = "div") => `<${tag} class="ark-r ark-${k}"><span class="ark-i">${ico(k)}</span><span class="ark-t"><b>${esc(nimi)}</b><small${k === "dir" ? ' class="ha-dir"' : ""}>${esc(ali)}</small></span>${oikea}</${tag}>`;
  const aske = (g, nimi) => `<span class="ha-askel" role="group" aria-label="${esc(nimi)}"><button type="button" data-g="${g}" data-d="-1" aria-label="${esc(`${nimi}: ${L.vahemman}`)}">−</button><output></output><button type="button" data-g="${g}" data-d="1" aria-label="${esc(`${nimi}: ${L.enemman}`)}">+</button></span>`;
  const rasti = (g, nimi, ali) => rivi(g, nimi, ali, `<input type="checkbox" class="rasti" data-g="${g}">`, "label");
  return `<div class="ark" role="dialog" aria-modal="true" aria-labelledby="ha-ots"><div class="ark-y"><h3 id="ha-ots">${esc(t("harjSetTitle"))}</h3><button type="button" class="chip-btn" data-act="${sulje}" aria-label="${esc(t("close"))}">✕</button></div>` +
    `<div class="ark-s"><div class="ha-nauha"></div>` +
    `<div class="ark-k">${rivi("dir", t("harjDir"), "", `<button type="button" class="ha-vaihda" data-g="dir" aria-label="${esc(`${L.vaihda}: ${t("harjDir")}`)}">${esc(L.vaihda)}</button>`)}${rivi("think", t("harjThink"), L.ennen, aske("think", t("harjThink")))}${rivi("gap", L.tauko, L.jalkeen, aske("gap", t("harjGap")))}</div>` +
    `<fieldset class="ha-jarj"><legend>${esc(t("harjOrder"))}</legend><div>${[[1, "harjShuffle"], [0, "harjInOrder"], [2, "harjWeakFirst"]].map(([v, k]) => `<label><input type="radio" name="ha-jarj" data-g="shuffle" value="${v}"><span>${ico("o" + v)}<b>${esc(tavut(t(k)))}</b></span></label>`).join("")}</div></fieldset>` +
    `<div class="ark-k">${harjAwakeSupported() ? rasti("awake", t("harjAwake"), L.awake) : ""}${rasti("mark", t("harjMarkMode"), L.mark)}</div>` +
    `<p class="muted small hj2-wk">${esc(t("harjWeakNote"))}</p>${uni ? `<p class="hj-note">${HJ_MOON}<span>${esc(t("harjScreenOff"))}</span></p>` : ""}</div>` +
    `<div class="ark-a"><button type="button" class="hj-start hj2-done" data-act="${sulje}">${esc(t("harjSetDone"))}</button></div></div>`;
}
// Lähin sallittu arvo: vanha tallenne voi olla nykyisten arvojen välissä
const harjLahin = (xs, v) => xs.reduce((a, x, i) => (Math.abs(x - v) < Math.abs(xs[a] - v) ? i : a), 0);
function harjAsetSync(x, o, awake, mark) {
  const own = harjOwn(), sme = o.dir === "sme", think = HJ_THINK[harjLahin(HJ_THINK, o.think)], gap = HARJ_GAPS[harjLahin(HARJ_GAPS, o.gap || HARJ_GAP)];
  const sana = (s) => `<span><b lang="${s ? "se" : own}">${esc(s ? HARJ_ESIM.sme : HARJ_ESIM[own])}</b><small>${esc(t(s ? "harjHearSme" : "harjHearFi"))}</small></span>`;
  const nauha = `${sana(sme)}<i>${think} s</i>${sana(!sme).replace("<span>", '<span class="v">')}<i>${harjSek(gap)}</i><span><b>…</b><small>${esc(t("harjAset").seuraava)}</small></span>`;
  const n = x.querySelector(".ha-nauha"); if (n._h !== nauha) { n._h = nauha; n.innerHTML = nauha; }
  if (!x.querySelector(".ha-dir")) return;  // ohje: vain nauha
  x.querySelector(".ha-dir").textContent = t(sme ? "harjDirSme" : "harjDirFi");
  for (const [g, xs, v, txt] of [["think", HJ_THINK, think, `${think} s`], ["gap", HARJ_GAPS, gap, harjSek(gap)]]) {
    const out = x.querySelector(`.ark-${g} output`); if (out.textContent !== txt) out.textContent = txt;
    // Pää: painike harmaana mutta kohdistettavissa, jotta näppäimistön kohdistus ei katoa
    for (const b of x.querySelectorAll(`[data-g="${g}"]`)) b.setAttribute("aria-disabled", String(xs[xs.indexOf(v) + Number(b.dataset.d)] === undefined));
  }
  for (const b of x.querySelectorAll('[name="ha-jarj"]')) b.checked = harjOrd(o) === Number(b.value);
  for (const [g, on] of [["awake", awake], ["mark", mark]]) { const b = x.querySelector(`.rasti[data-g="${g}"]`); if (b) b.checked = !!on; }
}
// Muuttaa arvon; false = ei tämän ikkunan suunta-, aika- tai järjestysvalinta
function harjAsetMuuta(o, b) {
  const g = b.dataset.g, d = Number(b.dataset.d);
  if (g === "dir") o.dir = o.dir === "sme" ? "fi" : "sme";
  else if (g === "think" || g === "gap") { const xs = g === "think" ? HJ_THINK : HARJ_GAPS, v = xs[harjLahin(xs, o[g] || HARJ_GAP) + d]; if (v !== undefined) o[g] = v; }
  else if (g === "shuffle") o.shuffle = b.value === "2" ? 2 : b.value === "1";
  else return false;
  return true;
}
function harjSyncV2(o) {
  const el = $("harj"), press = (b, on) => { if (b.getAttribute("aria-pressed") !== String(on)) b.setAttribute("aria-pressed", String(on)); };
  harjAsetSync(el.querySelector(".hj2-sheet"), o, harjAwakePref(), harjMarkPref());
  for (const b of el.querySelectorAll(".hj2-bd [data-g]")) {
    const g = b.dataset.g, v = b.dataset.v, s = g === "sec" ? o.secs[b.dataset.l] : null;
    press(b, g === "list" ? o.lists.includes(v) : g === "nr" ? o.ranges.includes(Number(v)) : g === "cl" ? o.clock.includes(Number(v)) : g === "sec" ? !Array.isArray(s) || s.includes(Number(v)) : o.nums.includes(Number(v)));
  }
  // Suljetun osion valittujen määrä
  for (const b of el.querySelectorAll(".pl-rivi[data-hj]")) {
    const n = harjGroupIds(b.dataset.id).filter((id) => o.lists.includes(id)).length, x = b.querySelector(".pl-pilli");
    x.textContent = n ? t("harjValittu", n) : ""; x.hidden = !n;
  }
  for (const x of el.querySelectorAll("[data-pt]")) {
    const id = x.dataset.pt; x.hidden = !o.lists.includes(id);
    if (x.hidden) continue;
    const l = harjIndex.lists.find((y) => y.id === id), open = el._ptOpen === id;
    // Rivin määrä muiden valintojen mukaan (aiheen määrä valitulla luvulla ja päinvastoin)
    const cnt = (g, i) => l.rows.filter((r) => (g === "sec" ? r.sec === i && harjNumOk(l, r, o) : g === "num" ? r.num === i && harjSecOk(l, r, o) : g === "nr" ? r.n != null && r.n >= HARJ_RANGES[i][0] && r.n <= HARJ_RANGES[i][1] : r.level === i)).length;
    for (const b of x.querySelectorAll(".hj2-row")) { const c = String(cnt(b.dataset.g, Number(b.dataset.v))); const s = b.querySelector("small"); if (s.textContent !== c) s.textContent = c; }
    x.querySelector(".hj2-ph small").textContent = `${harjRows(l, o).length} / ${l.rows.length}`;
    const h = x.querySelector(".hj2-ph"); if (h.getAttribute("aria-expanded") !== String(open)) h.setAttribute("aria-expanded", String(open));
    x.classList.toggle("open", open);
    // Taitetussa paneelissa yhteenveto: valitut osat nimeltä (enintään kolme), muuten "6 / 7 osaa"
    const on = [...x.querySelectorAll('.hj2-row[aria-pressed="true"] span')].map((s) => s.textContent), all = x.querySelectorAll(".hj2-row").length;
    const nums = [...x.querySelectorAll('.hj2-seg [aria-pressed="true"]')].map((s) => s.textContent);
    const ps = (nums.length && nums.length < 3 ? nums.join(", ") + " · " : "") + (on.length === all ? t("harjAllParts") : on.length <= 3 ? on.join(", ") : t("harjPartsOf", on.length, all));
    x.querySelector(".hj2-ps").textContent = ps;
  }
  const tip = el.querySelector(".hj-cltip"); if (tip) tip.hidden = !o.clock.includes(3);
  for (const b of el.querySelectorAll('[data-act="grp"]')) b.textContent = harjGroupIds(b.dataset.v).every((id) => o.lists.includes(id)) ? t("harjClear") : t("harjAll");
  const [w, c] = harjCount(o), st = el.querySelector(".hj2-ft .hj-start");
  st.querySelector("span").textContent = !o.lists.length ? t("harjPick") : c ? t("harjStartMix", w, c) : t("harjStartN", w);
  st.disabled = !o.lists.length; st.classList.toggle("off", !o.lists.length);
  // Aloita-painikkeessa myös suunta (asetukset ⚙-painikkeen takana, käyttäjä 07.12.)
  if (o.lists.length) st.querySelector("span").insertAdjacentHTML("beforeend", `<span class="hj-su"> · ${esc(t(o.dir === "sme" ? "harjDirSme" : "harjDirFi"))}</span>`);
}
const harjGroupIds = (gid) => harjIndex.lists.map((l) => l.id).filter((id) => harjGroup(id).id === gid);
// Asetuspaneeli auki tai kiinni; oma kerros, jotta Takaisin sulkee ensin sen
function harjSheet(show) {
  const x = $("harj") && $("harj").querySelector(".hj2-sheet");
  if (!x || x.hidden === !show) return false;
  x.hidden = !show;
  if (show) { overlayOpened(); x.querySelector("button").focus({ preventScroll: true }); } else overlayClosed();
  toastPaikka();
  return true;
}
const PLAY_ICON_HJ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';

function harjSetupClick(e) {
  const el = $("harj"), o = el._opts;
  // Napautus taustaan sulkee asetukset, mutta ei heti avaamisen jälkeen: tuplanapautus "Harjoittele kuunnellen"
  // -painikkeeseen avasi ja sulki ikkunan (toinen napautus osui taustaan ennen kuin ikkuna nousi; yötesti 27.11)
  if (el.dataset.v2 && e.target.classList.contains("hj2-sheet")) { harjSheet(false); return undefined; }
  if (e.target === el) return performance.now() - (el._openedAt || 0) < 500 ? undefined : closeHarj();
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.act === "close") return closeHarj();
  // Tuplanapautus Harjoittele-painikkeeseen ei saa osua uuteen näkymään (Jatka viimeisintä on saman kohdan alla)
  if (el.dataset.v2 && performance.now() - (el._openedAt || 0) < 350) return;
  if (b.dataset.hj) { el._avaa(b.dataset.id); harjSyncV2(o); return; }
  if (b.dataset.act === "set") { harjSheet(el.querySelector(".hj2-sheet").hidden); return; }
  if (b.dataset.act === "help") { harjOhje(o); return; }
  if (b.dataset.act === "share") { harjShare(o); return; }
  if (b.dataset.act === "last") { if (el._last) harjStart(el._last); return; }
  if (b.dataset.act === "saved") { harjRenderSaved(); return; }
  // Kertaus: kaikkien aiheiden erääntyneet kortit heikoimmat ensin; aiheiden osavalinnat eivät rajaa (ei tallenneta)
  if (b.dataset.act === "review") {
    const lists = harjIndex.lists.filter((l) => harjDueCount(l)).map((l) => l.id);
    if (lists.length) harjStart({ ...o, lists, shuffle: 2, dueOnly: true, secs: {}, nums: [0, 1, 2], ranges: HARJ_DEFAULT.ranges.slice(), clock: HARJ_DEFAULT.clock.slice() });
    return;
  }
  if (b.dataset.act === "grp") { const x = harjGroupIds(b.dataset.v), all = x.every((id) => o.lists.includes(id)); o.lists = harjIndex.lists.map((l) => l.id).filter((id) => (x.includes(id) ? !all : o.lists.includes(id))); }
  if (b.dataset.act === "start") {
    if (!o.lists.length) { const he = el.querySelector(".hj-err"); if (he) he.hidden = false; return; }
    harjSave(o);
    return harjStart(o);
  }
  const ids = harjIndex.lists.map((l) => l.id);
  if (b.dataset.act === "all") { o.lists = o.lists.length === ids.length ? [] : ids.slice(); o.preset = false; }
  const g = b.dataset.g, v = b.dataset.v;
  // Valmiiksi valitut aloitusaiheet (QoL 11.12.) korvautuvat ensimmäisellä aiheen napautuksella eivätkä jää mukaan
  // (Windows-kierros 18.12.: Värit antoi 35 korttia kolmesta aiheesta 9:n sijaan)
  if (g === "list" && o.preset) { o.preset = false; if (!o.lists.includes(v)) o.lists = []; }
  if (b.dataset.act === "pt") el._ptOpen = el._ptOpen === b.dataset.v ? null : b.dataset.v;
  if (g === "list") { const add = !o.lists.includes(v); o.lists = add ? ids.filter((id) => id === v || o.lists.includes(id)) : o.lists.filter((x) => x !== v);
    if (add && el.querySelector(`[data-pt="${CSS.escape(v)}"]`)) el._ptOpen = v; else if (!add && el._ptOpen === v) el._ptOpen = null; }
  else if (el.dataset.v2 && harjAsetMuuta(o, b)) { /* asetusikkuna */ }
  else if (g === "dir") o.dir = v;
  else if (g === "think") o.think = Number(v);
  else if (g === "shuffle") o.shuffle = v === "2" ? 2 : v === "1";
  else if (g === "cl") {
    const i = Number(v);
    if (!o.clock.includes(i)) o.clock = [...o.clock, i].sort((a, b) => a - b);
    else if (o.clock.length > 1) o.clock = o.clock.filter((x) => x !== i);  // vähintään yksi taso
  }
  else if (g === "num") {
    const i = Number(v);
    if (!o.nums.includes(i)) o.nums = [...o.nums, i].sort((a, b) => a - b);
    else if (o.nums.length > 1) o.nums = o.nums.filter((x) => x !== i);  // vähintään yksi luku
  }
  else if (g === "sec") {
    const lid = b.dataset.l, i = Number(v), all = harjIndex.lists.find((l) => l.id === lid).sections.map((_, k) => k);
    const cur = Array.isArray(o.secs[lid]) ? o.secs[lid] : all;
    if (!cur.includes(i)) o.secs[lid] = [...cur, i].sort((a, b) => a - b);
    else if (cur.length > 1) o.secs[lid] = cur.filter((x) => x !== i);  // vähintään yksi osio
  }
  else if (g === "nr") {
    const i = Number(v);
    if (!o.ranges.includes(i)) o.ranges = [...o.ranges, i].sort((a, b) => a - b);
    else if (o.ranges.length > 1) o.ranges = o.ranges.filter((x) => x !== i);  // vähintään yksi alue
  }
  harjSyncSetup(o);
}

// Valintojen muutos päivittää vain painikkeet ja sanamäärän: koko ikkunan uudelleenpiirto toisti avausanimaation
// (ikkuna välähti alas ja ylös joka napautuksella, Samsung 2026-11-19)
function harjSyncSetup(o) {
  if ($("harj").dataset.v2) return harjSyncV2(o);
  const el = $("harj");
  for (const b of el.querySelectorAll("[data-g]")) {
    const g = b.dataset.g, v = b.dataset.v;
    if (g === "sec") continue;  // osiorivit alempana
    const on = g === "list" ? o.lists.includes(v) : g === "dir" ? o.dir === v : g === "think" ? o.think === Number(v)
      : g === "nr" ? o.ranges.includes(Number(v)) : g === "cl" ? o.clock.includes(Number(v)) : harjOrd(o) === Number(v);
    if (b.getAttribute("aria-pressed") !== String(on)) b.setAttribute("aria-pressed", String(on));
  }
  const [words, times] = harjCount(o);
  el.querySelector(".hj-numrow").hidden = !o.lists.some((id) => HARJ_NUMERIC.includes(id));
  el.querySelector(".hj-clockrow").hidden = !o.lists.includes("kello");
  // Vihje puolesta tunnista laskemisesta, kun 5 minuutin ajat ovat mukana (käyttäjä 2026-11-23)
  el.querySelector(".hj-cltip").hidden = !(o.lists.includes("kello") && o.clock.includes(3));
  // Osiorivit valituille apusanalistoille (piirretään uudelleen vain, kun valitut listat muuttuvat)
  const apu = harjIndex.lists.filter((l) => o.lists.includes(l.id) && !l.v2only && l.sections && l.sections.length > 1);
  const box = el.querySelector(".hj-secrows"), key = apu.map((l) => l.id).join(",");
  if (box.dataset.k !== key) {
    const lang = sanastoLang();
    box.innerHTML = apu.map((l) => `<div class="hj-row"><span class="hj-rl" id="hj-l-s-${l.id}">${esc(harjTitle(l.id))}</span>` +
      `<div class="hj-seg multi" role="group" aria-labelledby="hj-l-s-${l.id}">` + l.sections.map((sec, k) =>
        `<button type="button" data-g="sec" data-l="${l.id}" data-v="${k}" aria-pressed="false">${esc(sec[lang] || sec.fi)}</button>`).join("") + `</div></div>`).join("");
    box.dataset.k = key;
  }
  for (const b of box.querySelectorAll("[data-g=sec]")) {
    const sel = o.secs[b.dataset.l], on = !Array.isArray(sel) || sel.includes(Number(b.dataset.v));
    if (b.getAttribute("aria-pressed") !== String(on)) b.setAttribute("aria-pressed", String(on));
  }
  el.querySelector(".hj-start span").textContent = !o.lists.length ? t("harjStart") : times ? t("harjStartMix", words, times) : t("harjStartN", words);
  el.querySelector(".hj-start").classList.toggle("off", !o.lists.length);
  el.querySelector(".hj-link").textContent = o.lists.length === harjIndex.lists.length ? t("harjNone") : t("harjAll");
  if (o.lists.length) el.querySelector(".hj-err").hidden = true;
}

// --- Tallennetut sanat (käyttäjä 08.12.): Uudelleen-merkityt kortit aiheittain; poisto yksitellen tai kaikki ---
// Tallennetun sanan oma teksti: norjaksi rivin nb-teksti, jos sellainen on (avain on aina suomenkielinen)
const harjOwnText = (x) => (harjOwn() !== "fi" && harjAll ? harjAll.lists.find((l) => l.id === x.list)?.rows.find((r) => r.fi === x.fi && r.sme === x.sme)?.[harjOwn()] : null) || x.fi;
function harjRenderSaved(confirmAll = false) {
  const el = $("harj"), m = harjSrs(), keys = Object.keys(m);
  const byList = new Map();
  for (const k of keys) { const [list, fi, sme] = k.split("|"); if (!byList.has(list)) byList.set(list, []); byList.get(list).push({ k, list, fi, sme, n: m[k][2] || 1 }); }
  const order = harjIndex.lists.map((l) => l.id).filter((id) => byList.has(id)).concat([...byList.keys()].filter((id) => !harjIndex.lists.some((l) => l.id === id)));
  const rows = order.map((id) => `<section class="hjs-gr"><h3>${esc(harjTitle(id))} <small>${byList.get(id).length}</small></h3>` +
    // Sana kuunneltavissa ja sanakortti auki ⓘ:sta (käyttäjä 18.12.: lista oli umpikuja)
    byList.get(id).map((x) => `<div class="hjs-row"><button type="button" class="hjs-say" data-act="say" data-s="${esc(x.sme)}" aria-label="${esc(t("listenTo", x.sme))}"><b lang="${harjOwn()}">${esc(harjOwnText(x))}</b><span lang="se">${esc(x.sme)}</span></button>` +
      `<button type="button" class="chip-btn hjs-card" data-act="card" data-s="${esc(x.sme)}" aria-label="${esc(t("sanastoCard") + ": " + x.sme)}">ⓘ</button>` +
      `<button type="button" class="chip-btn" data-act="del" data-k="${esc(x.k)}" aria-label="${esc(t("harjDel") + ": " + x.fi)}">${esc(t("harjDel"))}</button></div>`).join("") + `</section>`).join("");
  el.innerHTML = `<div class="hj2 hjs" role="dialog" aria-modal="true" aria-labelledby="hjs-title"><div class="sanasto-head"><h2 id="hjs-title">${esc(t("harjSaved"))}</h2><button type="button" class="chip-btn" data-act="back">${esc(t("back"))}</button></div><div class="stripe"><span></span><span></span><span></span><span></span></div>` +
    `<div class="hj2-bd"><p class="muted small">${esc(keys.length ? t("harjSavedNote") : t("harjSavedEmpty"))}</p>` +
    (keys.length ? `<button type="button" class="chip-btn primary hjs-go" data-act="practise">${esc(t("harjPractiseThese", keys.length))}</button>` : "") + `${rows}</div>` +
    (keys.length ? `<div class="hj2-ft hjs-ft">${confirmAll ? `<p>${esc(t("harjClearAsk", keys.length))}</p><div><button type="button" class="chip-btn" data-act="clearno">${esc(t("cancel"))}</button><button type="button" class="chip-btn hjs-danger" data-act="clearok">${esc(t("harjClearOk"))}</button></div>`
      : `<button type="button" class="chip-btn hjs-danger" data-act="clearall">${esc(t("harjClearAll"))}</button>`}</div>` : "") + `</div>`;
  el.dataset.mode = "saved"; delete el.dataset.v2;
}
let harjSayLast = { s: "", t: 0 };  // edellinen Kerrattavien sanojen ääni (tuplanapautus)
function harjSavedClick(e) {
  const b = e.target.closest("button[data-act]");
  if (!b) return;
  const a = b.dataset.act, el = $("harj"), sc = el.querySelector(".hj2-bd")?.scrollTop || 0;
  if (a === "back") return harjSavedBack();
  // Tuplanapautus ei soita kahdesti (puhelintesti 18.12.: välimuistin ääni alkoi heti, loading-luokka ehti pois)
  if (a === "say") { const t = performance.now(); if (b.dataset.s === harjSayLast.s && t - harjSayLast.t < 700) return; harjSayLast = { s: b.dataset.s, t }; speak(b.dataset.s, b); return; }
  if (a === "card") {
    const id = (typeof queryDatabase === "function" ? queryDatabase(b.dataset.s) : [])[0]?.id;
    if (id != null) { sanastoOpenCard(id, b.dataset.s); harjBackToSaved = sanastoReturnHash || false; } else if (typeof toast === "function") toast(b.dataset.s);
    return;
  }
  // Kerrattavat sanat harjoitukseen: kaikki merkityt kortit, heikoimmat ensin (sama kuin Kertaus)
  if (a === "practise") {
    const o = harjOpts(), lists = harjIndex.lists.filter((l) => harjDueCount(l)).map((l) => l.id);
    if (lists.length) harjStart({ ...o, lists, shuffle: 2, dueOnly: true, secs: {}, nums: [0, 1, 2], ranges: HARJ_DEFAULT.ranges.slice(), clock: HARJ_DEFAULT.clock.slice() });
    return;
  }
  if (a === "del") { delete harjSrs()[b.dataset.k]; harjSrsSave(); }
  if (a === "clearok") { for (const k of Object.keys(harjSrs())) delete harjSrs()[k]; harjSrsSave(); }
  harjRenderSaved(a === "clearall");
  const bd = el.querySelector(".hj2-bd"); if (bd) bd.scrollTop = sc;
}
// Takaisin tallennetuista sanoista harjoituksen valintoihin
function harjSavedBack() {
  const el = $("harj");
  if (!el || el.hidden || el.dataset.mode !== "saved") return false;
  const o = harjOpts();
  if (harjV2()) harjRenderV2({ ...o, lists: [] }, harjLast()); else harjRenderSetup(o);
  return true;
}

// --- Harjoitus ---
function harjShuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// Sama sana samalla merkityksellä kahdessa valitussa aiheessa (biila, girjerádju): kerran kierroksessa ja sanamäärässä.
// Kerrattavaksi merkitty rivi jää, jotta merkintä näkyy
function harjKerran(rows) {
  const seen = new Map();
  for (const it of rows) { const k = `${it.sme}|${it.fi}`, o = seen.get(k); if (!o || (!harjDue(o) && harjDue(it))) seen.set(k, it); }
  return seen.size === rows.length ? rows : rows.filter((it) => seen.get(`${it.sme}|${it.fi}`) === it);
}
function harjDeck(o) {
  const deck = [];
  for (const l of harjIndex.lists) if (o.lists.includes(l.id)) l.rows.forEach((r, k) => { if (harjRowOk(l, r, o)) deck.push({ ...r, list: l.id, k: r.k ?? k }); });
  const due = harjKerran(o.dueOnly ? deck.filter((it) => harjDue(it)) : deck);
  return harjOrd(o) === 2 ? harjSrsSort(due) : harjOrd(o) === 1 ? harjShuffle(due) : due;
}
// Kysymys- ja vastauspuoli valitun suunnan mukaan
const harjSides = (it, dir) => {
  // Oma lista (omat.js): valmis harjoitusääni, jos sama sana on jo jossain listassa; muuten teksti näkyy hetken ilman
  // ääntä. Saame valitulla äänellä sovelluksen äänistä tai Divvunin puhepalvelusta (tts:).
  if (it.src) {
    const own = harjIndex?.own && harjIndex.own !== "fi" && it[harjIndex.own] ? harjIndex.own : "fi";
    let s = it.src[own];
    // Harjoitusten äänet lataamatta: oman listan sana ladatuista sanaäänistä tai laitteen puheella (valmiin listan sana tekstinä)
    if (s && window.laGone?.(s[0]) && String(it.list).startsWith("oma-")) s = omWordAudio?.[own]?.[it[own]] || null;
    // Ei valmista ääntä: laitteen oma puhe, jos se on sallittu ja kielelle on ääni; muuten teksti hetken ilman ääntä
    const ui = harjOwnSide(own, it[own], s?.[0], s?.[1]);
    const vv = it.v?.[window.vpVoice ? window.vpVoice() : VOICES[settings.voice]];
    const sm = vv ? { text: it.sme, src: vv[0], dur: vv[1], lang: "se" } : { text: it.sme, src: "tts:" + it.sme, dur: 2.2, lang: "se" };
    return dir === "sme" ? [sm, ui] : [ui, sm];
  }
  const ok = harjIndex?.own && HARJ_OWN_KEYS[harjIndex.own], own = ok && it[ok[0]] ? harjIndex.own : null;
  // Rivi, jonka äänellä on oma nimi (an), luettaisiin laitteen äänellä väärin: vain äänite
  const l = own || "fi", fi = harjOwnSide(l, own ? it[ok[0]] : it.fi, window.laRow(it, l), own ? it[ok[1]] : it.d[0], !it.an?.[l]);
  // Saamenpuoli valitulla äänellä (asetukset: Biret, Máhtte, Sunná); Biret harjoituksen omista äänistä, muut
  // sanastojen sanojen valmiista äänistä (it.v, drill-audio/voices.py)
  // Biret sanastojen äänistä (v.biret, 10.12.: harjoituksen omat Biret-kopiot poistettu); valitun äänen puuttuessa Biret
  // Kellonajat tulevat sovelluksen mukana kaikilla äänillä (kello.json "v", 18.12.): valittu ääni ilman pakettia
  const v = it.v?.[it.list === "kello" ? VOICES[settings.voice] : window.vpVoice ? window.vpVoice() : VOICES[settings.voice]] || it.v?.biret;
  const sme = v ? { text: it.sme, src: v[0], dur: v[1], lang: "se" } : { text: it.sme, src: `audio/w/${it.list}-${it.k}-sme.ogg`, dur: it.d[1], lang: "se" };
  return dir === "sme" ? [sme, fi] : [fi, sme];
};

// Ajo natiivisoittimella (ei, jos palvelun käynnistys kiellettiin ja ajo siirtyi sivun soittimeen)
const harjRunNative = () => harjNative() && !(harjRun && harjRun.web);
function harjStart(o, keepDeck = null) {
  if (o.resume && !keepDeck) {
    const rs = harjResumeGet(o);
    o = { ...o, resume: false };
    if (rs) { o.startPos = rs.pos; o.startRound = rs.round; keepDeck = rs.deck; }
  }
  const deck = keepDeck || harjDeck(o);
  // Tyhjä pakka (sweep 09.12.: suomeksi valittu osa "Se" on englanniksi tyhjä, kun kieli vaihtui; Jatka/Viimeisin
  // toisi tyhjän ajon): ensin ilman osarajausta, sitten takaisin valintaan ilmoituksen kanssa
  if (!deck.length) {
    if (!keepDeck && (Object.keys(o.secs || {}).length || o.dueOnly)) { const d2 = harjDeck({ ...o, secs: {}, dueOnly: false }); if (d2.length) return harjStart({ ...o, secs: {}, dueOnly: false }, d2); }
    if (typeof toast === "function") toast(t("harjNoCards"));
    return;
  }
  harjRun = { deck, deckOrig: deck.slice(), pos: o.startPos || 0, phase: null, opts: o, timer: null, audio: null, paused: false, round: o.startRound || 1 };
  delete $("harj").dataset.v2;
  $("harj").dataset.mode = "run";
  if (typeof overlayOpened === "function") overlayOpened();  // historiamerkintä ajolle (verkkoversion Takaisin)
  harjRenderRun();
  // Laitteen ääni voi olla tarpeen: odotetaan, että se on tiedossa (enintään 2,5 s, vain ensimmäisellä kerralla)
  const kieli = harjIndex?.own || "fi";
  if (devVoiceOn() && dvInfo(kieli) === "wait") { const r = harjRun; dvReady(kieli).then(() => { if (harjRun === r) harjAja(r, deck, o); }); return; }
  harjAja(harjRun, deck, o);
}
function harjAja(run, deck, o) {
  // Omat listat sivun soittimella (natiivi soitin ei hae Divvunin ääniä)
  // Ladattu Máhtte/Sunná on välimuistissa, jota natiivi soitin ei näe: silloin sivun soitin (aanipaketit.js)
  // Ladattu Máhtte/Sunná ja omien listojen ladatut äänet (käyttäjä 18.12.): sivu kopioi ne natiivisoittimelle
  // (SatniApp.drillPutClip), jotta harjoitus soi kuten Biretillä: ilmoitus, mediapainikkeet ja näyttö pois
  const needCopy = (src) => String(src).startsWith("say:") || (window.vpNeedsPage ? window.vpNeedsPage(src) : String(src).startsWith("dl:"));
  const sides = harjNative() ? deck.map((it) => harjSides(it, o.dir)) : [];
  const nativeOk = harjNative() && sides.every((s) => s.every((x) => !/^tts:/.test(x.src) && (!/^say:/.test(x.src) || typeof window.SatniApp.sayFile === "function")))
    && (!sides.some(([q, a]) => needCopy(q.src) || needCopy(a.src)) || typeof window.SatniApp.drillPutClip === "function");
  if (nativeOk) {
    const r = harjRun, later = [];
    harjNativeItems(deck, sides, needCopy, o.startPos || 0, later).then((items) => {
      if (harjRun !== r) return;
      if (items) {
        // Android 12+ kieltää taustapalvelun käynnistyksen, jos sovellus ei ole edessä (näyttö ehti sammua; Nothing-soak
        // 06.12.): silloin sivun oma soitin
        try {
          window.SatniApp.drillStart(JSON.stringify({ items, think: o.think, gap: o.gap || HARJ_GAP, shuffle: harjOrd(o) === 1, pos: o.startPos || 0, round: o.startRound || 1,
            title: t("harjNotifTitle"), pause: t("harjPause"), play: t("harjResume"), next: t("harjNext"), stop: t("stop") }));
          harjCopyLater(later, r);
          return;
        } catch (e) { console.warn("drillStart", e && e.message); }
      }
      harjWebStart();
    });
    return;
  }
  harjWebStart();
}
// Sivun soitin (laitteen puhe, Divvunin ääni, puuttuva ladattu ääni tai natiivin käynnistys epäonnistui): ohjaimet
// sivun soittimelle, muuten Seuraava/Tauko/Lopeta menisivät natiiville soittimelle, jota ei käynnistetty (yötesti 10.12.)
function harjWebStart() {
  if (!harjRun) return;
  if (harjNative()) { harjRun.web = true; $("harj").querySelector(".hj-card .hj-note")?.remove(); }
  harjStep();
}
// Soittolista natiivisoittimelle; sovelluksen ulkopuoliset äänet tiedostoiksi välimuistikansioon. null = jokin ääni
// puuttuu laitteelta (silloin sivun soitin, joka osaa varaäänet)
const harjHash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
const harjClipName = (src) => `c${harjHash(src + (window.afHas?.(src)?.h || ""))}${src.length.toString(36)}.ogg`;
async function harjNativeClip(src, memo) {
  if (memo.has(src)) return memo.get(src);
  if (src.startsWith("say:")) { const p = await dvFile(src) || null; memo.set(src, p); return p; }
  const name = harjClipName(src);
  let path = "";
  try { path = window.SatniApp.drillClipPath(name) || ""; } catch (e) { path = ""; }
  if (!path) {
    const u = window.satniAudioSrc ? await window.satniAudioSrc(src) : null;
    if (u) {
      try {
        const b = await (await fetch(u)).blob();
        if (b.size > 0 && b.size < 2_500_000) path = window.SatniApp.drillPutClip(name, await new Promise((ok, fail) => { const f = new FileReader(); f.onload = () => ok(String(f.result).split(",")[1] || ""); f.onerror = fail; f.readAsDataURL(b); })) || "";
      } catch (e) { path = ""; }
      if (u.startsWith("blob:")) URL.revokeObjectURL(u);
    }
  }
  memo.set(src, path || null);
  return path || null;
}
// Ison pakan kaikkien äänten kopiointi ennen alkua kesti hitaalla puhelimella yli 10 s (981 korttia, mitattu 27.12.): ladatuista
// listaäänistä kopioidaan ennen alkua vain ensimmäiset, ja later saa loput kopioitaviksi harjoituksen aikana
const HARJ_FIRST = 8;
async function harjCopyLater(srcs, r) {
  const memo = new Map();
  for (const s of srcs) { if (harjRun !== r) return; await harjNativeClip(s, memo); }
}
async function harjNativeItems(deck, sides, needCopy, start = 0, later = null) {
  const memo = new Map();
  // Laitteen puhe tehdään tiedostoksi hitaammin kuin ladattu ääni kopioidaan: ennen alkua vain kaksi ensimmäistä korttia
  const near = (i, src) => (i - start + deck.length) % deck.length < (src.startsWith("say:") ? 2 : HARJ_FIRST);
  let dir = "";
  const conv = async (src, i) => {
    if (!needCopy(src)) return src;
    if (later && dir && !near(i, src) && !memo.has(src) && (src.startsWith("say:") || await window.laHas?.(src))) { const p = dir + (src.startsWith("say:") ? dvFileName(src) : harjClipName(src)); memo.set(src, p); later.push(src); return p; }
    const p = await harjNativeClip(src, memo);
    if (p && !dir) dir = p.slice(0, p.lastIndexOf("/") + 1);
    return p;
  };
  const items = [];
  // Alkukohta voi olla muualla kuin pakan alussa (jatkettu harjoitus): sen kortit ensin
  if (later) for (let j = 0; j < Math.min(HARJ_FIRST, deck.length); j++) { const i = (start + j) % deck.length; for (const x of sides[i]) await conv(x.src, i); }
  for (let i = 0; i < deck.length; i++) {
    const [q, a] = sides[i];
    // Valitun äänen leike puuttuu laitteelta: Biret kuten sivun soittimessa
    const bir = deck[i].v?.biret?.[0];
    // Lataamaton suomi, norja tai englanti: hiljainen hetki, ja sana näkyy tekstinä
    const alt = (x) => (x.lang === "se" ? bir : window.laNeeds?.(x.src) || x.src.startsWith("say:") ? LA_SILENT : null);
    const qs = (await conv(q.src, i)) || alt(q) || null, as = (await conv(a.src, i)) || alt(a) || null;
    if (!qs || !as) return null;
    items.push({ q: qs, a: as, qt: q.text, at: a.text, list: harjTitle(deck[i].list) });
  }
  return items;
}

const HJ_BOOKMARK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M7 3.5h10a1 1 0 0 1 1 1v16l-6-4-6 4v-16a1 1 0 0 1 1-1z"/></svg>';
const HJ_PAUSE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5.5" width="4" height="13" rx="1.2" fill="currentColor"/><rect x="13.5" y="5.5" width="4" height="13" rx="1.2" fill="currentColor"/></svg>';
// Kortti rakennetaan kerran ja vaiheiden välillä päivitetään vain tekstit ja kehä: koko kortin uudelleenpiirto
// välähti puhelimella joka vaiheessa (kysymys, laskenta, vastaus; Samsung 2026-11-19)
const HJ_SPEAK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path class="w1" d="M16.5 8.5a5 5 0 0 1 0 7"/><path class="w2" d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
function harjRenderRun() {
  const r = harjRun, it = r.deck[r.pos % r.deck.length];
  const [q, a] = harjSides(it, r.opts.dir);
  const shown = r.phase === "show", think = r.phase === "think";
  const el = $("harj");
  let card = el.querySelector(".hj-card");
  if (!card) {
    el.innerHTML = `<div class="hj-card hj-new" role="dialog" aria-modal="true" aria-label="${esc(t("harjTitle"))}">` +
      `<div class="hj-head"><span class="hj-li"></span><span class="hj-ln"></span><span class="hj-round"></span><span class="hj-pos"></span>` +
      `<button type="button" class="hj-rs" data-act="runset" aria-haspopup="dialog" aria-label="${esc(t("harjSetTitle"))}" title="${esc(t("harjSetTitle"))}">${HJ_GEAR}</button></div>` +
      `<div class="hj-prog"><span></span></div>` +
      `<div class="hj-say">${HJ_SPEAK}<span></span></div>` +
      `<div class="hj-clock" hidden></div>` +
      `<div class="hj-q"><span class="hj-digit"></span><span class="hj-qt"></span></div>` +
      `<div class="hj-ring" style="--think: ${r.opts.think}s">` +
      `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" pathLength="100"/><circle class="hj-arc" cx="50" cy="50" r="44" pathLength="100"/></svg>` +
      `<span class="hj-count" aria-live="off"></span></div>` +
      `<div class="hj-a" aria-live="polite"><span class="hj-at"></span><span class="hj-ask"></span></div>` +

      `<div class="hj-ctl">` +
      `<button type="button" data-act="stop" aria-label="${esc(t("stop"))}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor"/></svg></button>` +
      `<button type="button" data-act="prev" aria-label="${esc(t("harjPrev"))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5.5v13l-9-6.5z" fill="currentColor"/><rect x="5.4" y="5.5" width="2.6" height="13" rx="1" fill="currentColor"/></svg></button>` +
      `<button type="button" data-act="pause" class="hj-main"></button>` +
      `<button type="button" data-act="next" aria-label="${esc(t("harjNext"))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5.5v13l9-6.5z" fill="currentColor"/><rect x="16" y="5.5" width="2.6" height="13" rx="1" fill="currentColor"/></svg></button>` +
      `</div><button type="button" class="hj-markbtn" data-act="mark" aria-pressed="false">${HJ_BOOKMARK}<span></span></button>` +
      `${harjRunNative() ? `<p class="hj-note">${HJ_MOON}<span>${esc(t("harjScreenOff"))}</span></p>` : ""}` +
      `<button type="button" class="hj-report report-link" data-act="report"><span aria-hidden="true">⚑</span> ${esc(t("reportError"))}</button></div>`;
    card = el.querySelector(".hj-card");
    harjSetAwake(harjAwakePref());
  }
  const set = (sel, text) => { const n = card.querySelector(sel); if (n.textContent !== text) n.textContent = text; return n; };
  const n = r.deck.length, i = r.pos % n;
  // Otsikkorivi: aiheen kuvake ryhmän värillä, nimi, kierros ja sijainti; edistymispalkki
  const grp = harjGroup(it.list);
  card.style.setProperty("--tc", `var(--flag-${grp.color})`);
  card.style.setProperty("--tb", `var(--btn-${grp.color})`);
  const li = card.querySelector(".hj-li");
  if (li.dataset.id !== it.list) { li.innerHTML = harjIcon(it.list); li.classList.toggle("on-kuva", !!harjKuva(it.list)); li.dataset.id = it.list; }
  set(".hj-ln", harjTitle(it.list));
  set(".hj-round", r.round > 1 ? t("harjRound", r.round) : "").hidden = r.round < 2;
  set(".hj-pos", `${i + 1} / ${n}`);
  card.querySelector(".hj-prog span").style.width = `${Math.round(((i + (shown ? 1 : 0.5)) / n) * 1000) / 10}%`;
  // Kierros täynnä (käyttäjä 11.12.): edistymispalkki välähtää täytenä, ei muuta; vain kun näyttö on päällä
  const pg = card.querySelector(".hj-prog");
  if (pg._round != null && r.round > pg._round && document.visibilityState === "visible") {
    pg.classList.remove("hj-done"); void pg.offsetWidth; pg.classList.add("hj-done");
    clearTimeout(pg._t); pg._t = setTimeout(() => pg.classList.remove("hj-done"), 1600);
  }
  pg._round = r.round;
  // Kumpi kieli kuuluu nyt: kysymys ja vastaus; aaltoviivat liikkuvat soiton ajan
  const sayLang = shown ? a.lang : q.lang;
  const say = card.querySelector(".hj-say");
  set(".hj-say span", sayLang === "se" ? t("harjHearSme") : t("harjHearFi"));
  say.classList.toggle("on", !r.paused && (r.phase === "ask" || shown));
  say.classList.toggle("sme", sayLang === "se");
  card.querySelector(".hj-q").lang = q.lang;
  const digit = set(".hj-digit", it.n && r.opts.dir === "fi" ? String(it.n) : "");
  digit.hidden = !digit.textContent;
  set(".hj-qt", q.text);
  // Kellonaika: analoginen kello kysymyksen yläpuolella
  const ck = card.querySelector(".hj-clock"), ckKey = it.list === "kello" ? `${it.h}:${it.m}` : "";
  if (ck.dataset.k !== ckKey) { ck.innerHTML = ckKey ? kelloSvg(it.h, it.m) : ""; ck.hidden = !ckKey; ck.dataset.k = ckKey; }
  const ring = card.querySelector(".hj-ring");
  // Kehän täyttö alkaa alusta vain laskennan alkaessa; tauolla kehä pysähtyy kohtaansa (CSS: .paused) ja jatkuu siitä
  const key = think ? `${r.pos}:${r.thinkGen || 0}` : "";
  if (ring.dataset.run !== key) {
    ring.classList.remove("run");
    if (think) { void ring.offsetWidth; ring.classList.add("run"); }
    ring.dataset.run = key;
  }
  ring.classList.toggle("done", shown);
  set(".hj-count", shown ? "✓" : think ? String(r.count) : "?");
  // Vastaus: ennen paljastusta kysymys harmaana, sitten sana nousee esiin (animaatio vain paljastuksessa)
  const ans = card.querySelector(".hj-a");
  ans.lang = a.lang;
  if (ans.classList.contains("shown") !== shown) {
    ans.classList.toggle("shown", shown);
    if (shown) { ans.classList.remove("rise"); void ans.offsetWidth; ans.classList.add("rise"); }
  }
  set(".hj-at", shown ? a.text : "");
  set(".hj-ask", shown ? "" : r.opts.dir === "sme" ? t("harjAskFi") : t("harjAskSme"));
  // Kirjanmerkki: näkyvän sanan merkintä kerrattavaksi (käyttäjä 08.12.); sama sana koko vaiheen ajan, joten ei
  // epäselvyyttä siitä, mitä sanaa painike koskee
  // Kerrattavien merkintä (kytkin asetuksissa): leveä painike ohjauspainikkeiden alla ja ⏮; koskee näkyvää sanaa
  const mk = card.querySelector(".hj-markbtn"), marked = harjDue(it), mOn = harjMarkPref();
  if (mk.hidden !== !mOn) mk.hidden = !mOn;
  if (mk.getAttribute("aria-pressed") !== String(marked)) mk.setAttribute("aria-pressed", String(marked));
  set(".hj-markbtn span", t(marked ? "harjMarked" : "harjMark"));
  const pv = card.querySelector('[data-act="prev"]'); if (pv.hidden !== !mOn) pv.hidden = !mOn;
  const pb = card.querySelector('[data-act="pause"]');
  const label = r.paused ? t("harjResume") : t("harjPause");
  if (pb.getAttribute("aria-label") !== label) { pb.setAttribute("aria-label", label); pb.innerHTML = r.paused ? PLAY_ICON_HJ : HJ_PAUSE_ICON; }
  card.classList.toggle("paused", r.paused);
}

// Selaimen soitin: yksi Audio-olio koko harjoituksen ajan (Android WebView sallii vain rajallisen määrän soittimia)
function harjPlay({ src, dur, alt }, done) {
  const r = harjRun;
  if (!r.audio) r.audio = new Audio();
  const a = r.audio;
  dur = Math.max(dur || 0, window.afHas?.(src)?.s || 0) || dur;  // korjattu leike voi olla pidempi
  let finished = false;
  const fin = () => { if (finished || harjRun !== r) return; finished = true; clearTimeout(r.timer); a.onended = a.onerror = null; done(); };
  a.onended = fin; r.saySrc = r.u = null; dvEnd = null;
  // Äänite ei soi (ei verkkoa eikä tallessa): laitteen ääni, jos se on sallittu
  a.onerror = () => { if (finished || harjRun !== r) return; if (alt && !r.paused) { clearTimeout(r.timer); a.onerror = fin; harjSay(alt, dur, fin, r); } else fin(); };
  r.stage = "audio"; r.playFin = fin; r.playDur = dur;
  // Oman listan sana ilman ääntä: teksti näkyy keston ajan; tts: haetaan Divvunista (välimuistista, jos ladattu)
  if (!src || src === LA_SILENT) { r.timer = setTimeout(fin, Math.round(dur * 1000)); return; }
  if (src.startsWith("say:")) { harjSay(src, dur, fin, r); return; }
  // Ladattu sanaääni (omat.js, käyttäjä 10.12.): välimuistista; ilman sitä laitteen ääni tai teksti
  if (window.vpNeedsPage ? window.vpNeedsPage(src) : src.startsWith("dl:")) {
    r.timer = setTimeout(fin, 6000);
    (window.satniAudioSrc ? window.satniAudioSrc(src) : window.omClipUrl ? window.omClipUrl(src) : Promise.resolve(null)).then((u) => {
      if (finished || harjRun !== r) return;
      clearTimeout(r.timer);
      if (!u) { if (alt) { if (r.paused) r.saySrc = [alt, dur, fin]; else harjSay(alt, dur, fin, r); return; } r.timer = setTimeout(fin, Math.round(dur * 1000)); return; }  // ei verkkoa eikä välimuistia: teksti näkyy
      if (r.ttsUrl) URL.revokeObjectURL(r.ttsUrl);
      if (u.startsWith("blob:")) r.ttsUrl = u;
      a.src = u;
      if (r.paused) return;  // Tauko haun aikana: Jatka soittaa (harjPause), ei soiteta eikä edetä nyt (äänitesti 18.12.)
      a.play().catch(() => {});
      r.timer = setTimeout(fin, Math.round((dur + 1.5) * 1000));
    }).catch(() => fin());
    return;
  }
  if (src.startsWith("tts:")) {
    r.timer = setTimeout(fin, 9000);
    ttsBlob(src.slice(4), new AbortController().signal).then((b) => {
      if (finished || harjRun !== r) return;
      if (!b) { fin(); return; }
      if (r.ttsUrl) URL.revokeObjectURL(r.ttsUrl);
      r.ttsUrl = URL.createObjectURL(b);
      a.src = r.ttsUrl;
      // Tauko haun aikana myös Divvunin äänellä (puhelintarkistus 18.12.: oma lista soi tauolla)
      if (r.paused) { clearTimeout(r.timer); return; }
      a.play().catch(() => {});
      clearTimeout(r.timer);
      r.timer = setTimeout(fin, Math.round((dur + 4) * 1000));
    }).catch(() => fin());
    return;
  }
  a.src = src;
  a.play().catch(() => {});
  // Tauko kesken äänen (käyttäjä 09.12.): ääni pysähtyy kohtaansa ja jatkuu siitä (harjPause)
  r.stage = "audio"; r.playFin = fin; r.playDur = dur;
  // Varmistus: ääni ei soi (esim. mykistetty selain estää) -> eteenpäin keston mukaan
  r.timer = setTimeout(fin, Math.round((dur + 1.5) * 1000));
}
// Laitteen puhesynteesi omien listojen sanoille ilman valmista ääntä (käyttäjä 09.12.: suomen ääni puuttui useimmilta).
// Android: SatniApp.sayLocal (TextToSpeech); verkko ja työpöytä: speechSynthesis, jos laitteessa on kielen ääni.
const HARJ_SAY_LANG = { fi: "fi-FI", nb: "nb-NO", en: "en-GB" };
// Äänilista latautuu selaimessa viiveellä: haetaan heti sivun alussa, jotta ensimmäinen sana löytää äänen
try { window.speechSynthesis?.getVoices(); window.speechSynthesis?.addEventListener?.("voiceschanged", () => {}); } catch (e) { /* ei puhesynteesiä */ }
function harjSayPrepare() {
  try { window.SatniApp?.sayPrepare?.(); } catch (e) { /* ei siltaa */ }
  try { window.speechSynthesis?.getVoices(); } catch (e) { /* ei puhesynteesiä */ }
}
// Linux-työpöydällä selaimen ääni on yleensä eSpeak, joka kuulosti huonolta (käyttäjä 09.12.): siellä vain teksti.
// Androidissa (selain) ja Applella laitteen ääni kuulosti hyvältä.
const HARJ_SAY_OFF = /Linux/.test(navigator.userAgent) && !/Android/.test(navigator.userAgent);
// Suomen, norjan ja englannin sanojen ääni (käyttäjä 31.12.): oletuksena äänite; "satni-aani" = "laite": laitteen oma ääni.
// Rasti "satni-devvoice" (oletus päällä): laitteen ääni silloin, kun sanalla ei ole äänitettä tai sitä ei ole ladattu.
const DV_KEY = "satni-aani";
const dvAndroid = () => { try { return typeof window.SatniApp?.sayVoice === "function"; } catch (e) { return false; } };
const devVoiceMain = () => { if (HARJ_SAY_OFF) return false; try { return localStorage.getItem(DV_KEY) === "laite"; } catch (e) { return false; } };
const devVoiceFill = () => { try { return localStorage.getItem("satni-devvoice") !== "0"; } catch (e) { return true; } };
const devVoiceOn = () => !HARJ_SAY_OFF && (devVoiceMain() || devVoiceFill());
function harjSayVoice(lang, force) {
  if (force ? HARJ_SAY_OFF : !devVoiceOn()) return null;
  const vs = (window.speechSynthesis?.getVoices?.() || []).filter((v) => !/espeak|festival|mbrola|pico/i.test(`${v.name} ${v.voiceURI}`) && (v.localService || navigator.onLine !== false)), code = HARJ_SAY_LANG[lang] || lang;
  const pre = code.slice(0, 2), alt = lang === "nb" ? ["nb", "no", "nn"] : [pre], lc = (v) => v.lang.replace("_", "-");
  return vs.find((v) => lc(v) === code && v.localService) || vs.find((v) => lc(v) === code)
    || vs.find((v) => alt.includes(v.lang.slice(0, 2).toLowerCase()));
}
// Laitteen ääni kielelle: null = ei ole, "wait" = ei vielä tiedossa, muuten { id, net }. Muistissa hetken: harjoitus kysyy joka sanasta
const dvMemo = {};
let dvLuovuttu = false;  // selain ei antanut äänilistaa odotuksen aikana: ei odoteta uudelleen (lista voi silti tulla myöhemmin)
function dvInfo(lang) {
  if (HARJ_SAY_OFF) return null;
  const m = dvMemo[lang], now = performance.now();
  if (m && now - m.t < 3000 && m.on === navigator.onLine) return m.x;
  let x = null;
  if (dvAndroid()) {
    let s = ""; try { s = window.SatniApp.sayVoice(lang) || ""; } catch (e) { s = ""; }
    if (s === "wait") return "wait";
    const i = s.lastIndexOf("|"); if (i > 0) x = { id: s.slice(0, i), net: s.slice(i + 1) === "1" };
    if (x?.net && navigator.onLine === false) x = null;
  } else if (window.speechSynthesis && typeof SpeechSynthesisUtterance === "function") {
    if (!speechSynthesis.getVoices().length) return dvLuovuttu ? null : "wait";
    const v = harjSayVoice(lang, true); if (v) x = { id: v.voiceURI || v.name, net: !v.localService };
  }
  dvMemo[lang] = { t: now, on: navigator.onLine, x };
  return x;
}
const dvCan = (lang) => { const x = dvInfo(lang); return !!x && x !== "wait"; };
// Odottaa, että laitteen äänet ovat tiedossa (Androidin puhesynteesi ja selaimen äänilista käynnistyvät viiveellä), enintään 2,5 s
async function dvReady(lang) {
  if (HARJ_SAY_OFF) return false;
  harjSayPrepare();
  for (let i = 0; i < 25 && dvInfo(lang) === "wait"; i++) await new Promise((r) => setTimeout(r, 100));
  if (dvInfo(lang) === "wait") dvLuovuttu = true;
  return dvCan(lang);
}
// Sama pidempään (enintään 15 s) näkymille, jotka täydentyvät itsestään: kylmä puhemoottori kertoo äänensä vasta sekuntien päästä (B170-286)
async function dvSelvaa(lang) {
  await dvReady(lang);
  for (let i = 0; i < 25 && dvInfo(lang) === "wait"; i++) await new Promise((r) => setTimeout(r, 500));
  return dvCan(lang);
}
// Puhuttava muoto: ilman sulkeissa olevaa selitystä
const dvText = (s) => String(s || "").replace(/\([^)]*\)/g, " ").replace(/\s*\/\s*/g, ", ").replace(/\s+/g, " ").trim();
// Oman kielen puoli: äänite, laitteen ääni tai hiljainen teksti. alt = laitteen ääni, jos äänite ei soikaan (ei verkkoa)
function harjOwnSide(lang, text, src, dur, saa = true) {
  const say = saa && devVoiceOn() && dvCan(lang) && dvText(text) ? `say:${lang}:${text}` : "", none = !src || src === LA_SILENT || !!window.laGone?.(src);
  const use = say && (devVoiceMain() || none);
  return { text, src: use ? say : src || LA_SILENT, alt: use ? "" : say, dur: use || !dur ? 1.2 + 0.06 * String(text || "").length : dur, lang };
}
function harjSayStop() {
  dvEnd = null;
  try { window.SatniApp?.sayStop?.(); } catch (e) { /* ei siltaa */ }
  try { window.speechSynthesis?.cancel(); } catch (e) { /* ei puhesynteesiä */ }
}
let dvEnd = null;  // Androidin puheen loppu (MainActivity: sayEvent)
window.satniSayDone = (ok) => { const f = dvEnd; dvEnd = null; f?.(ok); };
function harjSay(src, dur, fin, r) {
  const [, lang, ...rest] = src.split(":"), text = dvText(rest.join(":"));
  let ok = false, end = false;
  const loppu = () => { if (harjRun === r && !r.paused) { clearTimeout(r.timer); r.timer = setTimeout(fin, 250); } };
  r.saySrc = [src, dur, fin];  // Tauko ja Jatka: sana puhutaan uudelleen
  try { ok = devVoiceOn() && !!window.SatniApp?.sayLocal?.(lang, text); } catch (e) { ok = false; }
  if (ok) { dvEnd = loppu; end = dvAndroid(); }
  else if (window.speechSynthesis && typeof SpeechSynthesisUtterance === "function") {
    const v = harjSayVoice(lang);
    if (v) {
      const u = new SpeechSynthesisUtterance(text);
      u.voice = v; u.lang = v.lang; u.rate = 0.9;
      u.onend = u.onerror = () => { if (r.u === u) loppu(); };
      r.u = u; speechSynthesis.cancel(); speechSynthesis.speak(u); ok = end = true;
    }
  }
  // Varmistus: puhe kertoo itse loppunsa; jos ei kerro, eteenpäin väljän arvion mukaan. Puuttuva ääni: teksti näkyy hetken
  r.timer = setTimeout(fin, Math.round((end ? dur * 2 + 4 : dur) * 1000));
}
// Laitteen puhe tiedostona natiivisoittimelle, jotta harjoitus jatkuu näytön sammuttua. Tiedostot tehdään yksi kerrallaan
const dvFiles = new Map();
window.satniSayFile = (name, path) => { const f = dvFiles.get(name); dvFiles.delete(name); f?.(path); };
const dvFileName = (src) => { const lang = src.split(":")[1]; return `say-${harjHash(src + "|" + (dvInfo(lang)?.id || ""))}${src.length.toString(36)}.wav`; };
async function dvFile(src) {
  const [, lang, ...rest] = src.split(":"), name = dvFileName(src);
  if (dvFiles.has(name)) return dvFiles.get(name).p;
  let ok, p = ""; const w = new Promise((r) => { ok = r; });
  ok.p = w; dvFiles.set(name, ok);  // ennen kutsua: tieto valmistumisesta voi tulla heti
  try { p = window.SatniApp.sayFile(lang, dvText(rest.join(":")), name) || ""; } catch (e) { p = ""; }
  if (p !== "wait") { dvFiles.delete(name); ok(p); } else setTimeout(() => { if (dvFiles.get(name) === ok) { dvFiles.delete(name); ok(""); } }, 8000);
  return w;
}

// Ajastettu jatko (laskennan sekunti, tauko ennen seuraavaa sanaa): muistaa jäljellä olevan ajan tauon ajaksi
function harjLater(r, fn, ms) {
  clearTimeout(r.timer);
  r.stage = "later"; r.later = { fn, at: performance.now() + ms };
  r.timer = setTimeout(() => { if (harjRun === r && !r.paused) { r.later = null; fn(); } }, ms);
}

function harjStep() {
  const r = harjRun;
  if (!r || r.paused) return;
  const it = r.deck[r.pos % r.deck.length];
  const [q, a] = harjSides(it, r.opts.dir);
  r.phase = "ask";
  harjRenderRun();
  harjPlay(q, () => {
    r.phase = "think";
    r.count = r.opts.think;
    r.thinkGen = (r.thinkGen || 0) + 1;
    harjRenderRun();
    const tick = () => {
      if (harjRun !== r || r.paused) return;
      r.count--;
      if (r.count > 0) { const c = $("harj")?.querySelector(".hj-count"); if (c) c.textContent = r.count; harjLater(r, tick, 1000); return; }
      r.phase = "show";
      harjRenderRun();
      harjPlay(a, () => harjLater(r, () => harjAdvance(), r.opts.gap || HARJ_GAP));
    };
    harjLater(r, tick, 1000);
  });
}

function harjAdvance() {
  const r = harjRun;
  if (!r) return;
  r.pos++;
  if (r.pos % r.deck.length === 0) {
    r.round++;
    // Uusi kierros uudessa järjestyksessä; edellisen kierroksen viimeinen sana ei heti uudelleen (käyttäjä 06.12.)
    if (harjOrd(r.opts) === 2) r.deck = harjSrsSort(r.deck);
    else if (harjOrd(r.opts) === 1) { const last = r.deck[r.deck.length - 1]; harjShuffle(r.deck); if (r.deck.length > 1 && r.deck[0] === last) { const j = 1 + Math.floor(Math.random() * (r.deck.length - 1)); [r.deck[0], r.deck[j]] = [r.deck[j], r.deck[0]]; } }
  }
  harjResumeSave();
  harjStep();
}

function harjHalt() {
  const r = harjRun;
  if (!r) return;
  harjResumeSave();
  clearTimeout(r.timer);
  r.stage = null; r.later = null; r.playFin = r.saySrc = r.u = null;
  if (r.audio) { r.audio.onended = r.audio.onerror = null; r.audio.pause(); r.audio.removeAttribute("src"); r.audio.load(); }
  harjSayStop();
}

// Virheilmoitus näkyvästä sanasta: harjoitus tauolle, tiedoissa lista, molemmat puolet ja ääni
function harjReport() {
  const r = harjRun;
  if (!r) return;
  harjPause(true);
  const it = r.deck[r.pos % r.deck.length], [q, a] = harjSides(it, r.opts.dir);
  const sme = q.lang === "se" ? q : a, fi = q.lang === "se" ? a : q;
  openCtxReport({ place: "harj", word: sme.text, audio: true, lines: [
    ["list", `${harjTitle(it.list)} (${it.list})`], ["shown", fi.text], ["voice", settings.voice || ""],
  ] });
}
function harjPause(on) {
  const r = harjRun;
  if (!r || r.paused === on) return;
  if (harjRunNative()) { window.SatniApp.drillControl(on ? "pause" : "play"); return; }
  r.paused = on;
  // Tauko pysäyttää kohtaansa (käyttäjä 09.12.): ääni samasta kohdasta, laskenta samasta hetkestä, sanan jälkeinen tauko
  // jäljellä olevasta ajasta. Edellinen ja Seuraava aloittavat sanan alusta (harjHalt + harjStep).
  if (on) {
    clearTimeout(r.timer);
    if (r.stage === "audio" && r.audio) r.audio.pause();
    if (r.stage === "audio") harjSayStop();
    else if (r.stage === "later" && r.later) r.laterLeft = Math.max(0, r.later.at - performance.now());
    harjRenderRun();
    return;
  }
  harjRenderRun();
  if (r.stage === "audio" && r.saySrc) harjSay(...r.saySrc, r);
  else if (r.stage === "audio" && r.audio && r.playFin && r.audio.getAttribute("src")) {
    r.audio.play().catch(() => {});
    const left = Math.max(0, (r.playDur || 0) - (r.audio.currentTime || 0));
    r.timer = setTimeout(r.playFin, Math.round((left + 1.5) * 1000));
  } else if (r.stage === "later" && r.later) harjLater(r, r.later.fn, r.laterLeft ?? 0);
  else harjStep();
}

// Oletuksena päällä (käyttäjä 18.12.: ohje ja tyhjä Kerrattavat-näkymä neuvovat kirjanmerkkiin, joka oli piilossa);
// vain itse pois kytketty ("0") piilottaa sen
const harjMarkPref = () => { try { return localStorage.getItem("satni-harj-mark") !== "0"; } catch (e) { return true; } };
// --- Asetukset kesken harjoituksen (käyttäjä 08.12.): ⚙ pysäyttää ja avaa saman näköisen asetuspaneelin; Valmis
// jatkaa samasta sanasta uusilla asetuksilla. Kytkimet (näyttö päällä, kerrattavien merkintä) ovat paneelissa
const HARJ_GAPS = [1000, 1500, 3000, 5000];
function harjRunSheet() {
  const r = harjRun, el = $("harj");
  if (!r || el.querySelector(".hj2-sheet")) return;
  r.wasPaused = r.paused;
  harjPause(true);
  const o = r.sheetOpts = { ...r.opts, gap: r.opts.gap || HARJ_GAP, awake: harjAwakePref(), mark: harjMarkPref() };
  el.insertAdjacentHTML("beforeend", `<div class="hj2-sheet hj-runsheet">${harjAsetHtml("rsdone", false)}</div>`);
  harjRunSheetSync();
  overlayOpened();
  el.querySelector(".hj-runsheet button").focus({ preventScroll: true });
}
function harjRunSheetSync() { const o = harjRun.sheetOpts; harjAsetSync($("harj").querySelector(".hj-runsheet"), o, o.awake, o.mark); }
function harjRunSheetClick(e) {
  const b = e.target.closest("button"), x = $("harj").querySelector(".hj-runsheet");
  if (!b) { if (e.target === x) harjRunSheetDone(); return; }
  if (b.dataset.act === "rsdone") return harjRunSheetDone();
  harjAsetMuuta(harjRun.sheetOpts, b);
  harjRunSheetSync();
}
// Valmis (myös Takaisin ja napautus taustaan): tallennus, harjoitus jatkuu samasta sanasta
function harjRunSheetDone() {
  const r = harjRun, el = $("harj"), x = el && el.querySelector(".hj-runsheet");
  if (!x) return false;
  const o = r.sheetOpts; delete r.sheetOpts;
  x.remove(); overlayClosed();
  try { localStorage.setItem("satni-harj-awake", o.awake ? "1" : "0"); localStorage.setItem("satni-harj-mark", o.mark ? "1" : "0"); } catch (err) { /* ei tallennusta */ }
  harjSetAwake(o.awake);
  const saved = harjOpts(); harjSave({ ...saved, dir: o.dir, think: o.think, gap: o.gap, shuffle: o.shuffle });
  const next = { ...r.opts, dir: o.dir, think: o.think, gap: o.gap, shuffle: o.shuffle };
  const orderChanged = harjOrd(next) !== harjOrd(r.opts);
  const i = r.pos % r.deck.length, cur = r.deck[i];
  let deck = r.deck.slice(), pos = i;
  // Järjestys vaihtui: uusi järjestys, nykyinen sana ensin
  if (orderChanged) { const rest = (harjOrd(next) === 2 ? harjSrsSort : harjOrd(next) === 1 ? harjShuffle : (d) => r.deckOrig.filter((y) => d.includes(y)))(deck.filter((y) => y !== cur)); deck = [cur, ...rest]; pos = 0; }
  const changed = orderChanged || next.dir !== r.opts.dir || next.think !== r.opts.think || (next.gap || HARJ_GAP) !== (r.opts.gap || HARJ_GAP);
  if (changed && harjRunNative()) {
    harjStart({ ...next, startPos: pos, startRound: r.round }, deck);
    if (r.wasPaused) harjPause(true);
    return true;
  }
  r.opts = next; r.deck = deck; r.pos = r.pos - i + pos;
  if (changed) harjHalt();  // suunta, järjestys tai laskenta vaihtui: sana alusta, ei kesken jääneestä kohdasta
  harjRenderRun();
  if (!r.wasPaused) harjPause(false);
  return true;
}
// Näkyvän sanan merkintä päälle tai pois
function harjToggleMark() {
  const r = harjRun, it = r.deck[r.pos % r.deck.length], m = harjSrs(), k = harjKey(it);
  if (Array.isArray(m[k])) delete m[k]; else m[k] = [1, harjToday(), 1];
  harjSrsSave();
  harjRenderRun();
}
// Edellinen sana uudelleen (kierroksen ensimmäisellä sanalla sama sana alusta)
function harjPrev() {
  const r = harjRun;
  if (!r) return;
  if (harjRunNative()) { window.SatniApp.drillControl("prev"); return; }
  harjHalt();
  if (r.pos % r.deck.length > 0) r.pos--;
  // Tauolla Edellinen/Seuraava vaihtaa sanan ja pysyy tauolla; Toista soittaa sen alusta (Motorola 18.12.)
  if (r.paused) { r.phase = "ask"; harjResumeSave(); harjRenderRun(); return; }
  harjStep();
}

function harjNext() {
  const r = harjRun;
  if (!r) return;
  if (harjRunNative()) { window.SatniApp.drillControl("next"); return; }
  harjHalt();
  harjAdvance();  // harjStep ei soita tauolla
  if (r.paused) { r.phase = "ask"; harjRenderRun(); }
}

// Kiinni: pysäyttää harjoituksen ja sulkee ikkunan
// Näyttö päällä harjoituksen ajan (valinta muistiin): Androidissa ikkunan FLAG_KEEP_SCREEN_ON, selaimessa Wake Lock
// -rajapinta (vapautuu itsestään, kun sivu menee taustalle, joten pyydetään uudelleen palatessa)
let harjWake = null;
const harjAwakePref = () => { try { return localStorage.getItem("satni-harj-awake") === "1"; } catch (e) { return false; } };
function harjSetAwake(on) {
  try {
    if (window.SatniApp?.keepScreenOn) { window.SatniApp.keepScreenOn(!!on); return; }
  } catch (e) { /* vanha sovellusversio */ }
  if (!on) { harjWake?.release().catch(() => {}); harjWake = null; return; }
  if (!harjWake && navigator.wakeLock && !document.hidden) {
    navigator.wakeLock.request("screen").then((w) => {
      if (!harjRun || !harjAwakePref()) { w.release().catch(() => {}); return; }
      harjWake = w; w.addEventListener("release", () => { if (harjWake === w) harjWake = null; });
    }).catch(() => {});
  }
}
const harjAwakeSupported = () => !!(window.SatniApp?.keepScreenOn || navigator.wakeLock);
// Käynnissä olevan harjoituksen lopetus (■, Esc, Androidin takaisin) palaa aiheiden valintaan eikä Kotiin
// (UI-katselmus 10.12.); valinnasta takaisin sulkee näkymän kuten ennen
function harjStopToPicker() {
  const el = $("harj");
  if (!el || el.hidden || !harjRun) return false;
  harjSetAwake(false);
  harjHalt();
  if (harjRunNative()) window.SatniApp.drillControl("stop");
  harjRun = null;
  openHarj(null);
  if (typeof overlayClosed === "function") overlayClosed();  // ajon historiamerkintä pois (■-painike; Takaisin-eleellä ohitetaan)
  return true;
}
function harjStopRun() {
  if (!harjRun) return;
  harjHalt();
  if (harjRunNative()) window.SatniApp.drillControl("stop");
  harjRun = null;
}
// ?-ohje: ylhäällä sama nauha kuin asetuksissa (oma suunta ja omat ajat), alla miten harjoitus toimii
function harjOhje(o) {
  const O = t("harjOhje"), R = [[MV_OI.lista, "b", ...O.lista], [MV_OI.kuul, "v", ...O.kuul], [MV_OI.saada, "y", ...O.aset], [MV_OI.merkki, "r", ...O.merkki], [MV_OI.tauko, "g", ...O.tauko]];
  if (typeof omShareBuiltin === "function") R.push([MV_OI.jaa, "c", ...O.jaa]);
  if (harjNative()) R.push([MV_OI.kuu, "b", O.naytto, t("harjScreenOff")]);
  const d = mvOhje({ otsikko: t("harjHead"), ylos: '<div class="ha-nauha"></div>', rivit: R, nappi: [t("harjSetTitle"), () => harjSheet(true)] });
  harjAsetSync(d, o, false, false);
}
function closeHarj() {
  const el = $("harj");
  // Piilossa oleva näkymä: ajo pysähtyy silti (yötesti 11.12., käyttäjä 11.12.: ääni ei saa jatkua ilman näkymää);
  // false, koska mitään näkyvää ei suljettu (kutsujat jatkavat seuraavaan sulkijaan)
  if (!el || el.hidden) { if (harjRun) { harjSetAwake(false); harjStopRun(); } return false; }
  harjSetAwake(false);
  harjStopRun();
  el.hidden = true;
  el.innerHTML = "";
  delete el.dataset.mode; delete el.dataset.v2;
  if (typeof overlayClosed === "function") overlayClosed();
  if (window.harjAlone) { window.harjAlone = false; if (!$("sanasto-view").hidden) hideSanastot(); }
  if (typeof syncBottomNav === "function") syncBottomNav();  // alapalkin Harjoitus-korostus pois
  return true;
}

// Natiivin soittimen tapahtumat (DrillService -> MainActivity -> evaluateJavascript)
window.satniDrill = {
  event(e) {
    const r = harjRun;
    if (!r) return;
    if (e.type === "stop") { harjRun = null; closeHarj(); return; }
    if (e.pos != null) r.pos = e.pos;
    if (e.round != null) r.round = e.round;
    if (e.order) r.deck = e.order.map((i) => r.deckOrig[i]);
    if (e.paused != null) r.paused = e.paused;
    if (e.pos != null) harjResumeSave();  // natiivi soitin: kohta talteen (Jatka siitä, mihin jäit)
    if (e.phase) { r.phase = e.phase; if (e.phase === "think") r.count = e.count || r.opts.think; }
    if (e.type === "count" && r.phase === "think") {
      const c = $("harj").querySelector(".hj-count");
      if (c) { c.textContent = e.count; return; }
    }
    harjRenderRun();
  },
};

function bindHarj() {
  const view = $("sanasto-view");
  if (!view || $("harj")) return;
  const el = document.createElement("div");
  el.id = "harj";
  el.className = "harj";
  el.hidden = true;
  view.appendChild(el);
  // Asetusikkunan rastit ja järjestys (natiivit valintaruudut)
  el.addEventListener("change", (e) => {
    const b = e.target.closest("input[data-g]"), x = b && b.closest(".hj2-sheet"), o = x && (x.classList.contains("hj-runsheet") ? harjRun && harjRun.sheetOpts : el._opts), g = b && b.dataset.g;
    if (!o) return;
    if (g === "shuffle") harjAsetMuuta(o, b);
    else if (x.classList.contains("hj-runsheet")) o[g] = b.checked;
    else { try { localStorage.setItem(g === "awake" ? "satni-harj-awake" : "satni-harj-mark", b.checked ? "1" : "0"); } catch (err) { /* ei tallennusta */ } }
    if (x.classList.contains("hj-runsheet")) harjRunSheetSync(); else harjSyncV2(o);
  });
  el.addEventListener("click", (e) => {
    if (el.dataset.mode === "setup") return harjSetupClick(e);
    if (el.dataset.mode === "saved") return harjSavedClick(e);
    if (el.querySelector(".hj-runsheet")) return harjRunSheetClick(e);
    const b = e.target.closest("button[data-act]");
    if (!b) return;
    if (b.dataset.act === "stop") harjStopToPicker() || closeHarj();
    else if (b.dataset.act === "pause") harjPause(!harjRun.paused);
    // Tupla- ja kolmoisnapautus ei ohita useaa korttia (puhelintesti 14.12.): Seuraava ja Edellinen kerran 350 ms:ssa
    else if ((b.dataset.act === "next" || b.dataset.act === "prev") && performance.now() - (el._stepAt || 0) < 350) return;
    else if (b.dataset.act === "next") { el._stepAt = performance.now(); harjNext(); }
    else if (b.dataset.act === "report") harjReport();
    else if (b.dataset.act === "mark" && harjRun) harjToggleMark();
    else if (b.dataset.act === "runset" && harjRun) harjRunSheet();
    else if (b.dataset.act === "prev") { el._stepAt = performance.now(); harjPrev(); }
    else if (b.dataset.act === "awake") {
      const on = b.getAttribute("aria-pressed") !== "true";
      b.setAttribute("aria-pressed", String(on));
      try { localStorage.setItem("satni-harj-awake", on ? "1" : "0"); } catch (err) { /* ei tallennusta */ }
      harjSetAwake(on);
    }
  });
  // Selaimen Wake Lock vapautuu taustalla: uudelleen, kun harjoitus on taas näkyvissä
  document.addEventListener("visibilitychange", () => { if (!document.hidden && harjRun && !el.hidden && harjAwakePref()) harjSetAwake(true); });
  // Sanastojen napautukset: listan painike ja yleisnäkymän laatta
  $("sanasto-body").addEventListener("click", (e) => {
    const b = e.target.closest("[data-harj]");
    if (b) { e.stopPropagation(); openHarj(b.dataset.harj || null, !!b.dataset.harj); }
  }, true);
  // Takaisin-ele, Esc ja verkkoversion Takaisin: ensin harjoitus kiinni
  // Harjoitus-välilehdeltä avattuna (harjAlone) Sanastot ja harjoitus ovat yksi kerros: yksi napautus, yksi historiamerkintä
  overlayLayerFns.push(() => (!el.hidden && !window.harjAlone ? 1 : 0) + (el.querySelector(".hj2-sheet:not([hidden])") ? 1 : 0) + (el.dataset.mode === "saved" ? 1 : 0) + (el.querySelector(".hj-runsheet") ? 1 : 0) +
    // Käynnissä oleva harjoitus omana kerroksenaan (puhelintesti 17.12.: puhelimen Chromessa Takaisin kesken harjoituksen vei
    // suoraan Kotiin; Androidin Takaisin ja Esc palaavat ensin valintaan, harjStopToPicker)
    (el.dataset.mode === "run" && harjRun ? 1 : 0));
  const closeOcrBase = window.closeOcr;
  window.closeOcr = () => harjRunSheetDone() || harjSheet(false) || harjSavedBack() || harjStopToPicker() || closeHarj() || (closeOcrBase ? closeOcrBase() : false);
  document.addEventListener("keydown", (e) => {
    // Avoin ikkuna (⚑ ilmoita, vahvistus) sulkeutuu Escillä ensin itse, harjoitus jatkuu (testi 17.12., P18)
    if (e.key === "Escape" && !el.hidden && !document.querySelector("dialog[open]") && (harjRunSheetDone() || harjSheet(false) || harjSavedBack() || harjStopToPicker() || closeHarj())) { e.preventDefault(); e.stopImmediatePropagation(); }
    if (e.key === " " && harjRun && !el.hidden && !el.querySelector(".hj-runsheet") && !e.target.closest("input,textarea")) { e.preventDefault(); harjPause(!harjRun.paused); }
  }, true);
  window.addEventListener("popstate", () => { if (!el.hidden && !window.omRouteBusy) closeHarj(); });
  // Selaimessa taustalle siirtyminen pysäyttää (Androidissa natiivi soitin jatkaa)
  document.addEventListener("visibilitychange", () => { if (document.hidden && harjRun && !harjRunNative()) harjPause(true); });
  // Sanastonäkymän sulkeminen sulkee myös harjoituksen
  new MutationObserver(() => { if (view.hidden) closeHarj(); }).observe(view, { attributes: true, attributeFilter: ["hidden"] });
}

// Painikkeet sanastoihin (sanastot.js kutsuu): listan yläreunaan ja yleisnäkymän alkuun
// Listat, joille ei vielä ole kuunteluharjoitusta (Harrin suomenkieliset äänet puuttuvat): ei painiketta
// (Lähellä ja kaukana sai harjoituksen 2026-11-26)
const HARJ_NO_LIST = [];
function harjListButton(listId) {
  if (!harjAvailable() || HARJ_NO_LIST.includes(listId)) return "";
  const id = listId === "luvut" ? "luvut" : listId;
  // Lyhyt "Harjoittele" mahtuu puhelimessa samalle riville Pelaa-, ratas- ja jakopainikkeiden kanssa (UI-viritys 09.12.)
  return `<button type="button" class="hj-open" data-harj="${esc(id)}" title="${esc(t("harjTitle"))}" aria-label="${esc(t("harjTitle"))}">${HARJ_ICON}<span>${esc(t("harjHead"))}</span></button>`;
}
function harjGridTile() {
  if (!harjAvailable()) return "";
  return `<button type="button" class="hj-open hj-tile" data-harj="">${HARJ_ICON}<span class="hj-tt"><span>${esc(t("harjTitle"))}</span>` +
    `<small>${esc(t("harjTileSub"))}</small></span></button>`;
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindHarj); else bindHarj();
