"use strict";
/* Sátni FST – web-versio. Sama tietokanta kuin työpöytäversiossa (export_web_data.py), luetaan sql.js:llä.
   LÄHTEET (ks. CREDITS.md): sanakirjat GiellaLT (CC BY 4.0), taivutus GiellaLT lang-sme (GPL-3.0),
   ääntäminen Divvunin ja Giellateknon puhesynteesi, sql.js (MIT, vendor/LICENSE-sql.js.txt). */

// Sanalla haettava taulukko ilman Object-prototyyppiä: muuten käyttäjän sana "constructor" löytyi jokaisesta taulukosta
// ja lauseessa luki "function Object() { [native code] }" tai käännös kaatui (yötesti 2026-12-03)
function wordMap(o) { return Object.setPrototypeOf(o, null); }

const DATA_URL = "data/satni-web.db.gz";
// Divvunin ja Giellateknon puhesynteesi (UiT), käyttö sovittu Divvunin kanssa 2026-10-29
const TTS_URL = "https://api-giellalt.uit.no/tts/se/";
const TTS_TIMEOUT_MS = 15000;  // Divvunin puhepalvelun vastauksen enimmäisodotus (käyttäjä 21.12.)
const VOICES = { "Biret": "biret", "Máhtte": "mahtte", "Sunná": "sunna" };
// Giellateknon Neahttadigisánit-sanakirja (sanit.oahpa.no): käännökset, analyysit, sanahistoria ja haku teksteistä
// (Korp). Käyttöliittymän kielen sanakirja: saame -> suomi tai saame -> norja. (Aiempi taivutusgeneraattori gtweb.uit.no
// toisti sovelluksen oman taulukon, eikä palvelin aina vastannut.)
const SANIT_URL = "https://sanit.oahpa.no/sme/{lang}/?lookup={word}";
// Haku muista lähteistä: sátni.org (Divvunin ja Giellateknon sanakirjat ja Giellagáldun termit)
const SATNI_URL = "https://satni.org/{word}";

// Käännöskielet (GiellaLT:n dict-sme-*-sanakirjat, espanja dict-sme-spa ja dict-spa-sme) ja niiden sarakkeet tietokannassa; main = pääkieli
// (suomi ja norja, joista on myös käänteinen sanakirja), muut näytetään valikossa omana ryhmänään.
// Kielten nimet ovat käyttöliittymän kielellä (i18n.js: langName, langIn).
const LANGUAGES = {
  fin: { col: "finnish_translation", main: true },
  nob: { col: "nob_translation", main: true },
  eng: { col: "eng_translation" },
  smn: { col: "smn_translation" },
  smj: { col: "smj_translation" },
  sma: { col: "sma_translation" },
  spa: { col: "spa_translation" },
};
const TRANS_COLS = Object.keys(LANGUAGES).map((l) => LANGUAGES[l].col).join(", ");

const PERSONS = ["Sg1", "Sg2", "Sg3", "Du1", "Du2", "Du3", "Pl1", "Pl2", "Pl3"];
const PRONOUNS = { Sg1: "mun", Sg2: "don", Sg3: "son", Du1: "moai", Du2: "doai", Du3: "soai", Pl1: "mii", Pl2: "dii", Pl3: "sii" };
// Kieltoverbin (ii) indikatiivi- ja imperatiivimuodot
const NEG_AUX = { Sg1: "in", Sg2: "it", Sg3: "ii", Du1: "ean", Du2: "eahppi", Du3: "eaba", Pl1: "eat", Pl2: "ehpet", Pl3: "eai" };
const NEG_AUX_IMPRT = { Sg1: "allon", Sg2: "ale", Sg3: "allos", Du1: "allu", Du2: "alli", Du3: "alloska", Pl1: "allot", Pl2: "allet", Pl3: "alloset" };
// Saamen koulukieliopin sijataulukko: genetiivi ja akkusatiivi samalla rivillä
const CASE_ROWS = [["Nom", ["Nom"]], ["Gen/Akk", ["Acc", "Gen"]], ["Ill", ["Ill"]], ["Lok", ["Loc"]], ["Kom", ["Com"]]];
// Nimet: i18n.js nonFiniteRows samassa järjestyksessä
const VERB_NONFINITE_TAGS = ["Inf", "PrfPrc", "PrsPrc", "Ger", "VGen", "VAbess", "Sup",
                             "Actio+Nom", "Actio+Loc", "Actio+Com", "Actio+Ess"];
const UNINFLECTED_POS = ["ADV", "CC", "CS", "INTERJ", "PCLE", "PO", "PR", "CMP", "MWE"];
const EXAMPLE_WORDS = ["dahkat", "áhčči", "viessu", "mannat", "buorre", "golbma", "juolgi", "oastit"];

const $ = (id) => document.getElementById(id);
let db = null;
const state = { query: "", results: [], index: 0, word: null, paradigm: null, grades: null, tab: "table" };

// --- Asetukset, historia ja suosikit (selaimen localStorage) ---

const DEFAULT_SETTINGS = {
  theme: "auto", pxAuto: true, voice: "Biret", uiLang: "fi", lang: "fin", showGrade: true, game: true, letterRow: false, betaUpd: false, saveHistory: true, gameMute: false, gameMuteBy: {}, gameSmn: false, history: [], favourites: [],
  // Muut kielet (asetus valikossa): niiden käännökset näkyvät sanakortissa pääkäännöksen lisäksi; oletuksena
  // ei yhtään. Hakuun ne eivät vaikuta.
  extraLangs: [],
  lauseMax: 300,  // Lausekääntäjän pituusraja merkkeinä: 300 (oletus), 500, 1 000 tai 2 000 (käyttäjä 11.12.)
  extraView: "full",  // Muut kielet sanakortilla: "full" (rivi per kieli) tai "compact" (yksi rivi), käyttäjä 2026-11-30
  // Koltansaame Muut kielet -kohdassa (skoltFor): skolt = suomen/norjan hakusanan koltan vastineet,
  // skoltViaSme = myös pohjoissaamen sanakortissa suomennoksen kautta (likimääräinen). Ennen 0.9.4 kokeellinen exp.sms.
  skolt: false, skoltViaSme: false,
  // Työkalut ja kokeelliset ominaisuudet, kukin erikseen: ocr = kuvasta haku (Android-sovellus) ja lause = Lause-välilehti
  // ovat 1.2.0:sta lähtien tavallisia työkaluja, oletuksena päällä (käyttäjä 2026-11-28);
  // kokeellisia:
  // tableTr = muotojen käännökset taivutustaulukossa, apertium = Apertiumin norjan käännökset, pivotFin = suomennosehdotukset. experimental: vanha yhteinen kytkin (= ocr), siirretään exp.ocr:ään.
  exp: { ocr: true, lause: true, tableTr: false, apertium: false, pivotFin: false, engMt: false, spaMt: false, deuMt: false, pair: true, kg: false },
  // Kuvasta haku: suunta ("sme" = saamen teksti, "ui" = käyttöliittymän kielen teksti), merkintätapa ja väri
  ocrFrom: "sme", ocrTo: "", ocrStyle: "frame",
  // Valokuvahaun omat kielet (asetukset → Työkalut → Valokuvahaku): kuvan lisäkielet (inari, koltta) ja käännöskielet
  ocrLangs: [], ocrTargets: ["fin", "nob", "sme"], ocrColor: "#2563eb",
  // Tekstin koko (Asetukset → Kieli ja ulkoasu): "system" = laitteen tekstikoko (Android: fontScale), muuten prosentti
  textSize: "system",
  // Astevaihtelun merkintä: värit (GRADE_COLORS) ja alleviivaus (vahva yhtenäinen, heikko katkoviiva)
  gradeGd: "green", gradeHd: "orange", gradeUnderline: false,
  // Tallennettujen ääntämisten enimmäiskoko megatavuina (Asetukset → Sanakortti); täyttyessä pisimpään kuuntelematta
  // olleet poistetaan
  ttsLimitMb: 1024,
};
// Ensimmäinen käynnistys: asetuksia ei ole vielä tallennettu, joten kysytään käyttöliittymän kieli
// Kesken jäänyt kielivalinta (UI-testi 10.12.: Esc ohitti sen ja asetukset tallentuivat jo, eikä valinta tullut takaisin)
// Isot äänivälimuistit osiin (beta.8-äänitesti 19.12.: Chromen Cache.keys() heittää "Operation too large", kun yhdessä
// välimuistissa on yli ~19 000 merkintää; ladatut sanaäänet eivät silloin näkyneet ja saame haettiin taas Divvunilta).
// "satni-words" (fi/nb/en) ja "satni-sme-words" (saamen sanaäänet) jaetaan 16 osaan osoitteen (ilman ?v=) tiivisteellä;
// cacheOpen palauttaa olion, jolla on samat match/put/delete/keys kuin Cachella. Vanha yksi välimuisti siirretään kerran
// (keys() tai, jos se on liian suuri, luettelon osoitteilla: bigMigrateUrls), ja sitten poistetaan.
const BIG_CACHES = ["satni-words", "satni-sme-words"], BIG_N = 16;
const bigMigrateUrls = {};  // nimi -> async (vanha Cache) => osoitteet, kun keys() ei onnistu (omat.js, aanipaketit.js)
const bigShard = (u) => { const s = String(u).split("?")[0]; let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) % BIG_N; };
const bigName = (name, i) => name + "~" + i.toString(16);
const bigReqUrl = (r) => (typeof r === "string" ? new URL(r, location.href).href : r.url);
const bigMigrating = {};
function bigMigrate(name) {
  return bigMigrating[name] || (bigMigrating[name] = (async () => {
    if (!(await caches.has(name))) return;
    const old = await caches.open(name), shards = {};
    const shard = async (u) => shards[bigShard(u)] || (shards[bigShard(u)] = await caches.open(bigName(name, bigShard(u))));
    let reqs = null;
    try { reqs = await old.keys(); } catch (e) { /* liian suuri: luettelon osoitteet */ }
    if (!reqs) { try { reqs = await (bigMigrateUrls[name]?.(old) || []); } catch (e) { reqs = []; } }
    for (const q of reqs) {
      try { const r = await old.match(q); if (r) await (await shard(bigReqUrl(q))).put(q, r); } catch (e) { /* yksi leike: ohitetaan */ }
    }
    await caches.delete(name);
  })().catch(() => {}));
}
async function cacheOpen(name) {
  if (!BIG_CACHES.includes(name)) return caches.open(name);
  await bigMigrate(name);
  const open = {}, part = async (r) => { const i = bigShard(bigReqUrl(r)); return open[i] || (open[i] = await caches.open(bigName(name, i))); };
  return {
    match: async (r, o) => (await part(r)).match(r, o),
    put: async (r, v) => (await part(r)).put(r, v),
    delete: async (r, o) => (await part(r)).delete(r, o),
    add: async (r) => (await part(r)).add(r),
    keys: async () => { const out = []; for (let i = 0; i < BIG_N; i++) { if (await caches.has(bigName(name, i))) out.push(...await (await caches.open(bigName(name, i))).keys()); } return out; },
  };
}
async function cacheHas(name) {
  if (!BIG_CACHES.includes(name)) return caches.has(name);
  if (await caches.has(name)) return true;
  for (let i = 0; i < BIG_N; i++) if (await caches.has(bigName(name, i))) return true;
  return false;
}
async function cacheDelete(name) {
  if (!BIG_CACHES.includes(name)) return caches.delete(name);
  let any = await caches.delete(name);
  for (let i = 0; i < BIG_N; i++) any = (await caches.delete(bigName(name, i))) || any;
  return any;
}
const FIRST_RUN = (() => { try { return localStorage.getItem("satni-settings") === null || localStorage.getItem("satni-first-run") === "1"; } catch (e) { return false; } })();
let settings = loadSettings();
// Tuplanapautuksen toinen napautus ei osu seuraavan näkymän painikkeeseen (käyttäjätesti 2026-11-30: Kieli ja ulkoasu
// tuplana vaihtoi käyttöliittymän kielen norjaksi, Sulje tuplana avasi ?-oppaan). Näkymän vaihdon jälkeen 350 ms
// napautukset ohitetaan, kuten pelissä (peliShownAt).
let tapGuardUntil = 0, helpShownAt = -1e9;
const tapGuard = (ms = 350) => { tapGuardUntil = performance.now() + ms; };
document.addEventListener("click", (e) => {
  if (performance.now() < tapGuardUntil && e.isTrusted) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
// Valokuvahaku ja Lause eivät ole enää kokeellisia (käyttäjä 2026-11-28, versio 1.2.0): kytketään päälle kerran myös
// niille, joiden tallennetuissa asetuksissa ne ovat pois (asetusten exp-olio korvaa oletukset kokonaan). Jos käyttäjä
// kytkee ne myöhemmin pois, ne pysyvät pois. Sanaparit oletuksena päälle (käyttäjä 2026-12-01, BETA-merkintä säilyy).
(function graduateTools() {
  const GRADUATED = ["ocr", "lause", "pair"];
  let done = [];
  try { done = JSON.parse(localStorage.getItem("satni-graduated") || "[]"); } catch (e) { return; }
  if (!Array.isArray(done)) done = [];  // vioittunut arvo (null, {}) pysäytti koko käynnistyksen (turvatesti 10.12.)
  const add = GRADUATED.filter((f) => !done.includes(f));
  if (!add.length) return;
  for (const f of add) settings.exp = { ...settings.exp, [f]: true };
  try { localStorage.setItem("satni-graduated", JSON.stringify([...done, ...add])); } catch (e) { /* yksityinen tila */ }
  if (!FIRST_RUN) saveSettings();
})();

// Inarinsaame minipelissä ja sanastoissa on nyt vain Käännöskielet-sivulla inarin alakohtana (käyttäjä 2026-11-30;
// Työkalut-sivun kytkin poistettu). Jos se on päällä ilman inaria käännöskielenä, inari lisätään, jotta kytkin näkyy.
if (settings.gameSmn && !settings.extraLangs.includes("smn")) {
  settings.extraLangs = [...settings.extraLangs, "smn"];
  saveSettings();
}

function loadSettings() {
  try {
    // __proto__/constructor-avaimet pois (muokattu .satnibackup, tietoturvakatsaus 11.12.)
    const raw = JSON.parse(localStorage.getItem("satni-settings") || "{}");
    const s = Object.assign({}, DEFAULT_SETTINGS, Object.fromEntries(Object.entries(raw && typeof raw === "object" ? raw : {})
      .filter(([k]) => k !== "__proto__" && k !== "constructor" && k !== "prototype")));
    // Vioittunut lista tai valintajoukko (exp: null) oletukseksi: muuten sovellus kaatuisi jokaisessa käynnistyksessä
    for (const [k, d] of Object.entries(DEFAULT_SETTINGS)) {
      if (d && typeof d === "object" && (!s[k] || typeof s[k] !== "object" || Array.isArray(s[k]) !== Array.isArray(d))) s[k] = d;
    }
    // Historiassa ja suosikeissa vain tekstiä: null tai luku kaatoi tyhjän haun viimeisimmät (testi 2026-12-03: sql.js "bind undefined")
    for (const k of ["history", "favourites"]) if (Array.isArray(s[k])) s[k] = s[k].filter((w) => typeof w === "string" && w.trim());
    return s;
  } catch (e) {
    return Object.assign({}, DEFAULT_SETTINGS);
  }
}
// Tallennustila täynnä (QoL 3, 11.12.: suosikki ja oma lista katosivat hiljaa): käännetty ilmoitus, enintään kerran minuutissa
let storageWarnAt = 0;
function storageFull(e) {
  const full = e && (e.name === "QuotaExceededError" || e.code === 22 || e.code === 1014 || /quota/i.test(String(e.message || "")));
  if (Date.now() - storageWarnAt > 60000 && typeof toast === "function") { storageWarnAt = full ? Date.now() : Infinity; toast(t(full ? "storageFull" : "storageBlocked"), 8000); }
}
window.storageFull = storageFull;
// Pysyvä tallennus (QoL 3, 11.12.): selain ei tyhjennä suosikkeja ja omia listoja tilan loppuessa. Pyydetään vasta, kun
// käyttäjä tallentaa jotain omaa (Firefox kysyy luvan), kerran istunnossa; Androidissa ja työpöydällä tarpeeton
let persistAsked = false;
window.askPersist = () => {
  if (persistAsked || IS_ANDROID || IS_DESKTOP || !navigator.storage?.persist) return;
  persistAsked = true;
  navigator.storage.persisted().then((p) => p || navigator.storage.persist()).catch(() => {});
};
function saveSettings() {
  let ok = true;
  try { localStorage.setItem("satni-settings", JSON.stringify(settings)); } catch (e) { ok = false; storageFull(e); }
  // Android: suosikit ja historia talteen, jotta BETA voi tuoda ne (ShareProvider; vain julkaistu sovellus tarjoaa)
  try { window.SatniApp?.shareSave?.(JSON.stringify({ favourites: settings.favourites, history: settings.history })); } catch (e) { /* vanha sovellus */ }
  if (!ok) return false;
}

// BETA: suosikit ja historia Play-versiosta, vain yhteen suuntaan (käyttäjä 2026-11-22). Mitään ei poisteta:
// Play-version sanat lisätään BETA:n omien perään.
function importFromMain() {
  let data = null;
  try { data = JSON.parse(window.SatniApp?.importFromMain?.() || "null"); } catch (e) { data = null; }
  if (!data || !Array.isArray(data.favourites)) { toast(t("importMainNone"), 6000); return; }
  const fav0 = settings.favourites.length, hist0 = settings.history.length;
  settings.favourites = [...settings.favourites, ...data.favourites.filter((w) => typeof w === "string" && !settings.favourites.includes(w))];
  settings.history = [...settings.history, ...(data.history || []).filter((w) => typeof w === "string" && !settings.history.includes(w))].slice(0, 30);
  saveSettings();
  renderSidebar();
  toast(t("importMainDone", settings.favourites.length - fav0, Math.max(0, settings.history.length - hist0)), 5000);
}

// --- Käyttöliittymän kieli (i18n.js) ---

function t(key, ...args) {
  const texts = UI_TEXTS[settings.uiLang] || UI_TEXTS.fi;
  const value = key in texts ? texts[key] : UI_TEXTS.fi[key];
  return typeof value === "function" ? value(...args) : value;
}
const langName = (lang) => t("langName")[lang];

// Hakukentän paikkamerkki: pisin vaihtoehto, joka mahtuu kenttään nykyisellä leveydellä ja tekstikoolla (yötesti
// 2026-11-15: 1080 px:n puhelimissa "…käännöksellä tai t"). Mitataan kentän omalla fontilla; uudelleen kun leveys,
// tekstikoko tai kieli muuttuu.
function fitSearchPlaceholder() {
  const inp = $("search");
  if (!inp || !inp.clientWidth) return;
  const cs = getComputedStyle(inp);
  const avail = inp.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 4;
  const ctx = fitSearchPlaceholder.ctx || (fitSearchPlaceholder.ctx = document.createElement("canvas").getContext("2d"));
  ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const options = [t("searchPlaceholder"), t("searchPlaceholderMid"), t("searchPlaceholderShort")];
  inp.placeholder = options.find((text) => ctx.measureText(text).width <= avail) || options[options.length - 1];
}
let fitPlaceholderTimer = null;
const refitSearchPlaceholder = () => { clearTimeout(fitPlaceholderTimer); fitPlaceholderTimer = setTimeout(fitSearchPlaceholder, 120); };
window.addEventListener("resize", refitSearchPlaceholder);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(refitSearchPlaceholder);

// index.html:n data-i18n-merkityt tekstit
function applyStaticTexts() {
  setTimeout(() => typeof fitNavLabels === "function" && fitNavLabels(), 0);  // alapalkin tekstit uudella kielellä
  document.documentElement.lang = settings.uiLang;
  document.title = t("title");
  for (const el of document.querySelectorAll("[data-i18n]")) el.textContent = t(el.dataset.i18n);
  for (const el of document.querySelectorAll("[data-i18n-html]")) el.innerHTML = t(el.dataset.i18nHtml);
  for (const el of document.querySelectorAll("[data-i18n-placeholder]")) el.placeholder = t(el.dataset.i18nPlaceholder);
  refitSearchPlaceholder();
  for (const el of document.querySelectorAll("[data-i18n-aria]")) el.setAttribute("aria-label", t(el.dataset.i18nAria));
  for (const el of document.querySelectorAll("[data-i18n-title]")) el.title = t(el.dataset.i18nTitle);
  // Android- ja työpöytäsovelluksessa sanakirja tulee paketista (APK:n assets, AppImage/exe), ei verkosta
  if (IS_ANDROID || IS_DESKTOP) $("loading-text").textContent = t("loadingLocal");
  // Versionumeron antaa työpöytäsovellus (satni_desktop.py) tai Android-sovellus (android/); selainversiolle
  // julkaise_sivu.sh kirjoittaa julkaisun numeron (<meta name="satni-web-version">)
  const version = window.SATNI_VERSION;
  const webVersion = document.querySelector('meta[name="satni-web-version"]')?.content || window.SATNI_WEB_VERSION;
  // Verkkosivun DEV/BETA (satni-channel.js) antaa myös SATNI_VERSION:n: se on verkko eikä työpöytä (UI-testi 10.12.)
  $("about-version").textContent = !version || (window.SATNI_PLATFORM !== "android" && location.protocol !== "satni:") ? t("aboutWeb", webVersion || version)
    : window.SATNI_PLATFORM === "android" ? t("aboutAndroid", version) : t("aboutDesktop", version);
  $("menu-version").textContent = $("about-version").textContent;
  // Kehitysversio (build_apk.sh --debug: versio päättyy -dev.N): nimeen "DEV", ettei sitä sekoita julkaistuun
  // Testiversio (build_apk.sh --beta: versio päättyy -beta.N, GitHubin pre-release): nimeen "BETA" samaan tapaan
  const tag = channelTag(version);
  for (const el of document.querySelectorAll(".brand-name, .menu-name")) {
    el.innerHTML = `Sátni FST${tag ? ` <span class="dev-tag${tag === "BETA" ? " beta" : ""}">${tag}</span>` : ""}`;
  }
  if (tag && !document.title.endsWith(" " + tag)) document.title = document.title.replace("Sátni FST", "Sátni FST " + tag);
  // Puhelimessa yläpalkki on piilossa: kapea merkkinauha saamen värijuovan yläpuolelle (käyttäjä 2026-11-22)
  // Vain BETA: suosikkien ja historian tuonti Play-versiosta (Asetukset → Historia ja suosikit)
  if ($("import-main")) {
    $("import-main").hidden = !(tag === "BETA" && window.SatniApp?.importFromMain);
    $("import-main").onclick = importFromMain;
  }
  if (tag && !document.querySelector(".channel-strip")) {
    const strip = document.createElement("div");
    strip.className = "channel-strip" + (tag === "BETA" ? " beta" : "");
    strip.textContent = tag;
    document.querySelector("body > .stripe")?.before(strip);
  }
  // Sähköpostin aiheessa versio, jotta palautteesta näkee, mitä versiota se koskee
  $("feedback-mail").href = "mailto:satni@somby.fi?subject=" +
    encodeURIComponent(`${t("feedbackSubject")} (${$("about-version").textContent})`);
  $("random-btn").textContent = t("randomWord");
  renderExtraLangs();

  // Käyttöliittymän kieli valikossa (aloitussivulta poistettu 07.12.: kieli valitaan ensimmäisellä käynnistyksellä,
  // ja sen voi vaihtaa valikosta ja asetuksista)
  const langButtons = Object.entries(UI_LANGUAGES).map(([code, l]) =>
    `<button role="radio" aria-checked="${code === settings.uiLang}" data-lang="${code}"` +
    `${code === settings.uiLang ? ' class="active"' : ""}>${flagSvg(code)}<span>${esc(l.name)}</span></button>`).join("");
  $("drawer-lang").innerHTML = langButtons;
  renderVoiceList();
}

// Äänet valikossa: valinta ja 🔈-näyte, sama lause kaikilla äänillä. Näytteet ovat sovelluspaketissa
// (web/voices/, hae_aaninaytteet.sh), joten ne toimivat ilman verkkoyhteyttä; jos tiedostoa ei ole, näyte haetaan
// Divvunin puhesynteesistä ja tallennetaan laitteelle kuten muutkin ääntämiset (speak).
const VOICE_SAMPLE = "Bures boahtin Sápmái";
async function playVoiceSample(name, button) {
  try {
    const signal = startTtsRequest();
    const res = await fetch(`voices/${VOICES[name]}.wav`, { signal });
    if (!res.ok) throw new Error(res.status);
    const blob = await res.blob();
    if (!signal.aborted) await playTtsBlob(blob);
  } catch (e) {
    if (e.name !== "AbortError") await speak(VOICE_SAMPLE, button, name);
  }
}
function renderVoiceList() {
  // Lataamaton äänipaketti (Máhtte, Sunná) erottuu: katkoviiva ja ⤓-merkki (käyttäjä 10.12.)
  const notDl = (name) => typeof vpOk === "function" && !vpOk(VOICES[name]);
  $("voice-list").innerHTML = Object.keys(VOICES).map((name) =>
    `<div class="voice-row${notDl(name) ? " voice-notdl" : ""}"><label><input type="radio" name="voice" value="${name}"` +
    `${name === settings.voice ? " checked" : ""}><span class="voice-name">${esc(name)}</span>${notDl(name) ? `<small class="voice-dl" title="${esc(t("voiceNotDl"))}">⤓ ${esc(typeof vpFmt === "function" ? vpFmt(VP_SIZE[VOICES[name]] || 25e6) : "")}</small>` : ""}</label>` +
    `<button class="sample-btn" data-voice="${name}" aria-label="${esc(t("listenTo", name))}" ` +
    `title="${esc(VOICE_SAMPLE)}">🔈</button></div>`).join("");
}

// Ensimmäinen käynnistys: valitaan suomi tai norja (ääni on oletus Biret, vaihdettavissa valikosta)
function showFirstRun() {
  $("first-run-lang").innerHTML = Object.entries(UI_LANGUAGES).map(([code, l]) =>
    `<button data-lang="${code}">${flagSvg(code)}<span>${esc(l.name)}</span></button>`).join("");
  $("first-run-lang").onclick = (e) => {
    const b = e.target.closest("[data-lang]");
    if (!b) return;
    setUiLanguage(b.dataset.lang);
    try { localStorage.removeItem("satni-first-run"); } catch (e) { /* yksityinen tila */ }
    chosen = true;
    $("first-run").close();
  };
  // Esc ei ohita kielen valintaa
  let chosen = false;
  $("first-run").oncancel = (e) => e.preventDefault();
  // Android 11:n WebView sulkee ikkunan Takaisin-näppäimellä cancel-tapahtumasta välittämättä (puhelintesti 14.12.):
  // avataan heti uudelleen, kunnes kieli on valittu (tämä käsittelijä ennen muita close-kuuntelijoita)
  $("first-run").onclose = () => { if (!chosen) { try { $("first-run").showModal(); } catch (e) { /* ei avattavissa */ } } };
  try { localStorage.setItem("satni-first-run", "1"); } catch (e) { /* yksityinen tila */ }
  $("first-run").showModal();
}

// Kertavihje valikosta uusille ja päivittäville käyttäjille. Sulkeutuu napautuksesta, näppäilystä tai 10 sekunnissa.
// Lasketaan nähdyksi vasta, kun se on ollut näkyvissä 3 sekuntia; muuten se näytetään uudelleen seuraavalla kerralla.
function showMenuTip() {
  try {
    if (localStorage.getItem("satni-menu-tip")) return;
  } catch (e) {
    return;  // yksityinen tila: ei näytetä joka käynnistyksellä
  }
  if ($("first-run").open) {  // ensin kielen valinta, jotta vihje on oikealla kielellä
    $("first-run").addEventListener("close", showMenuTip, { once: true });
    return;
  }
  // Yläpalkin ☰ on piilossa kaikilla leveyksillä 10.12. alkaen (b999c25d): vihje osoittaa alapalkin Lisää-painiketta
  // (testi 17.12. G13: vihjettä ei näytetty enää koskaan)
  const top = $("sidebar-toggle"), more = document.querySelector('#bottom-nav [data-nav="more"]');
  const btn = top.getClientRects().length ? top : more?.getClientRects().length ? more : null;
  if (!btn) return;
  const tip = $("menu-tip");
  const r = btn.getBoundingClientRect(), z = pageZoom();
  tip.textContent = t("menuTip");
  tip.classList.toggle("up", btn === more);
  if (btn === more) {  // vihje painikkeen yläpuolelle, nuoli painikkeen keskelle
    tip.style.top = "auto";
    tip.style.left = "auto";
    tip.style.bottom = `${(innerHeight - r.top) / z + 10}px`;
    const right = Math.max(8, (innerWidth - r.right) / z), mid = (innerWidth - r.left - r.width / 2) / z;
    tip.style.right = `${right}px`;
    tip.style.setProperty("--arrow-right", `${Math.max(8, mid - right - 6)}px`);
  } else {
    tip.style.top = `${r.bottom / z + 10}px`;
    tip.style.left = `${r.left / z}px`;
  }
  tip.hidden = false;
  btn.classList.add("menu-tip-target");
  const seen = setTimeout(() => {
    try { localStorage.setItem("satni-menu-tip", "1"); } catch (e) { /* yksityinen tila */ }
  }, 3000);
  const close = () => {
    clearTimeout(seen);
    clearTimeout(timeout);
    tip.hidden = true;
    btn.classList.remove("menu-tip-target");
    for (const type of ["pointerdown", "keydown", "input"]) document.removeEventListener(type, onUse, true);
  };
  const timeout = setTimeout(close, 10000);
  const onUse = () => close();
  for (const type of ["pointerdown", "keydown", "input"]) document.addEventListener(type, onUse, true);
}

// Päällimmäinen ikkuna = viimeksi avattu, ei sivun lähdekoodissa viimeinen (virheilmoitus Kokeile omaa sanaa -ikkunan päällä: Takaisin
// sulki alemman, puhelintesti 2026-12-03)
let dialogSeq = 0;
const showModalBase = HTMLDialogElement.prototype.showModal;
HTMLDialogElement.prototype.showModal = function () { this._seq = ++dialogSeq; return showModalBase.call(this); };
const topDialog = () => [...document.querySelectorAll("dialog[open]")].sort((a, b) => (a._seq || 0) - (b._seq || 0)).pop() || null;

// Android-sovelluksen takaisin-ele sulkee ensin avoimen ikkunan (MainActivity.goBackOrFinish). Kielen valinta jää auki.
function closeOpenDialog() {
  const dialog = topDialog();
  if (!dialog || dialog.id === "first-run") return false;
  dialog.close();
  return true;
}

// Ikkunan nimi ruudunlukijalle sen omasta otsikosta (QoL 18.12.: 13 ikkunaa kuulutettiin pelkkänä "dialogina")
{
  let dlgN = 0;
  const nameDlg = (d) => {
    if (d.hasAttribute("aria-label") || d.hasAttribute("aria-labelledby")) return;
    const h = d.querySelector("h2, h1, h3");
    if (!h) return;
    if (!h.id) h.id = "dlg-h-" + ++dlgN;
    d.setAttribute("aria-labelledby", h.id);
  };
  for (const m of ["showModal", "show"]) {
    const o = HTMLDialogElement.prototype[m];
    HTMLDialogElement.prototype[m] = function () { try { nameDlg(this); } catch (e) { /* ilman nimeä */ } return o.apply(this, arguments); };
  }
}
// Valikon sulkeminen: taustan napautus, Esc tai Android-sovelluksen takaisin-ele (MainActivity.goBackOrFinish)
function closeDrawer() {
  const open = document.body.classList.contains("sidebar-open");
  document.body.classList.remove("sidebar-open");
  return open;
}

// Selaimen ja puhelimen Takaisin verkkoversiossa (PWA): jokainen avoin kerros (Sanastot/Minipeli/Lausekääntäjä,
// sanastolista, käynnissä oleva peli, kupla, lauseen valikko ja kortti, ikkuna) saa oman historiamerkintänsä
// (sama osoite, state.satniOverlay + satniDepth = kerrosten määrä), ja Takaisin sulkee yhden kerroksen kerrallaan
// samalla ketjulla kuin Androidin takaisin-ele. Merkinnät lisätään vain käyttäjän napautuksen tai näppäilyn jälkeen
// (syncOverlayHistory), koskaan popstate-käsittelijässä: Chrome merkitsee ilman eleaktivointia lisätyn merkinnän
// edellisen merkinnän ohitettavaksi, ja seuraava Takaisin poistui silloin sovelluksesta (yötesti 2026-11-14).
// Painikkeella, Escillä tai napautuksella suljettu kerros poistaa merkintänsä (history.go(-n)), ettei seuraava
// Takaisin tunnu tekevän mitään. Androidissa MainActivity hoitaa takaisin-eleen itse, joten siellä historiaan ei
// lisätä mitään.
const OVERLAY_HISTORY = location.hostname !== "appassets.androidplatform.net";
let overlayPops = 0;          // omat history.go()-kutsut, joiden popstate ohitetaan
let overlayPopping = false;   // Takaisin käsittelyssä: kerroksen sulkeminen ei poista merkintää uudelleen
const afterOverlayPop = [];
const overlayLayerFns = [];   // näkymäkohtaiset kerrokset (sanastot.js, minipeli.js, lauseet.js)
const isOverlayState = (s) => !!(s && s.satniOverlay);
const overlayDepth = (s) => (isOverlayState(s) ? s.satniDepth || 1 : 0);
const OVERLAY_VIEWS = ["peli-view", "sanasto-view", "lause-view", "settings-view", "puu-view", "kielioppi-view", "ohje-view"];
const overlayViewOpen = () => OVERLAY_VIEWS.some((id) => $(id) && !$(id).hidden);
// Myös valikko (drawer) ja aloitussivun ikkunat (Tietoa, palaute, tuki) ovat kerroksia: ilman omaa merkintää Takaisin
// valikon ollessa auki poistui Chromessa sovelluksesta (yötesti 2026-11-15)
const drawerOpen = () => document.body.classList.contains("sidebar-open");
// Koko näytön näkymän ollessa auki Tab kiertää vain näkymän ja alapalkin sisällä (UI-katselmus 10.12.: Tab karkasi
// näkymästä alla olevalle sivulle ja piilossa olevaan ☰-painikkeeseen). Ei inert-attribuuttia: ohjelma kohdistaa
// hakukenttään samalla kun se sulkee näkymän, eikä se saa estyä.
const FULL_VIEWS = ["peli-view", "settings-view", "puu-view", "ohje-view", "sanasto-view", "kielioppi-view", "lause-view", "sent-view", "ocr-view"];
document.addEventListener("keydown", (e) => {
  if (e.key !== "Tab" || e.altKey || e.ctrlKey || e.metaKey || document.querySelector("dialog[open]")) return;
  let top;
  // Avoimen valikon aikana Tab kiertää valikossa ja alapalkissa (AppImage-testi 18.12.: Tab kulki taustalla)
  if (drawerOpen()) top = $("sidebar");
  else {
    const open = FULL_VIEWS.map((id) => $(id)).filter((v) => v && !v.hidden && v.getClientRects().length);
    if (!open.length) return;
    const z = (v) => +getComputedStyle(v).zIndex || 0;
    top = open.reduce((a, v) => (z(v) >= z(a) ? v : a));
    // Harjoitus on Sanastojen sisällä: Tab vain harjoituksessa, ei sen alle jäävissä Sanastojen painikkeissa (AppImage-testi 18.12.)
    const h = $("harj");
    if (top.id === "sanasto-view" && h && !h.hidden && h.getClientRects().length) top = h;
  }
  const nav = $("bottom-nav");
  const sel = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), summary';
  const items = [top, nav].filter(Boolean).flatMap((c) => [...c.querySelectorAll(sel)])
    .filter((el) => el.getClientRects().length && getComputedStyle(el).visibility !== "hidden" && !el.closest("[hidden], [inert]"));
  if (!items.length) return;
  const i = items.indexOf(document.activeElement);
  // Järjestys itse: selaimen oma seuraava voisi olla alla olevassa näkymässä (lausenäkymä kuvan päällä)
  const n = items.length, to = i < 0 ? items[e.shiftKey ? n - 1 : 0] : items[(i + (e.shiftKey ? n - 1 : 1)) % n];
  e.preventDefault(); to.focus();
}, true);
const overlayOpen = () => overlayViewOpen() || drawerOpen() || !!document.querySelector("dialog[open]");
// Alapalkin tai valikon napautus poistaa tekstivalinnan, ettei valintapalkki kellu uuden näkymän päällä (puhelintesti 18.12.)
document.addEventListener("pointerdown", (e) => { if (e.target.closest?.("#bottom-nav, #sidebar")) { try { getSelection()?.removeAllRanges(); } catch (err) { /* ei valintaa */ } } }, true);
// Hakusivulla kirjoittaminen tai "/" vie hakukenttään, vaikka kohdistus olisi sanakortin otsikossa tai sivulla (QoL
// 18.12.: Enterin jälkeen seuraavaa sanaa ei voinut kirjoittaa). Ei, kun näkymä, valikko tai ikkuna on auki tai
// kohdistus on jo kentässä tai painikkeessa, jota kirjain ohjaisi.
document.addEventListener("keydown", (e) => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || typeof e.key !== "string" || e.key.length !== 1 || (e.key === " " && document.activeElement !== document.body)) return;
  const a = document.activeElement, inp = $("search");
  if (!inp || inp.disabled || a === inp || overlayOpen() || FULL_VIEWS.some((id) => $(id) && !$(id).hidden)) return;
  if (a && a !== document.body && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || (a.tagName === "BUTTON" && e.key === " ") || (a.getAttribute("role") === "button" && e.key === " " && a.id !== "lemma"))) return;
  closeFormPop();  // kirjoitus sulkee muodon kuplan ja aloittaa uuden haun (käyttäjä 18.12.)
  inp.focus({ preventScroll: true });
  inp.select();
  if (e.key === "/") e.preventDefault();  // muut merkit menevät kenttään valitun tekstin tilalle
});
function overlayLayers() {
  if (!overlayOpen()) return 0;
  // Jokainen avoin näkymä on oma kerroksensa: Pelaa-painike avaa pelin Sanastojen päälle (yötesti 2026-11-24: yksi
  // Takaisin sulki sekä pelin että listan, kun kaksi näkymää laskettiin yhdeksi)
  return OVERLAY_VIEWS.filter((id) => $(id) && !$(id).hidden).length + overlayLayerFns.reduce((n, f) => n + f(), 0) + (formPopTarget ? 1 : 0) +
    // Jokainen avoin ikkuna on oma kerroksensa (verkkotesti 17.12.: Tietoja → Lisenssit → Takaisin sulki molemmat)
    document.querySelectorAll("dialog[open]").length + (drawerOpen() ? 1 : 0);
}
// Päällimmäinen avoin ikkuna kiinni (Takaisin verkkoversiossa)
function closeTopDialog() {
  const top = topDialog();
  if (!top) return false;
  top.close();
  return true;
}
// Historia vastaamaan avoimia kerroksia: enintään yksi uusi merkintä elettä kohden (jokainen kerros avataan omalla
// napautuksellaan); suljetut kerrokset poistetaan historiasta. trimOnly: vain poisto (Takaisin-käsittelyn jälkeen,
// jolloin eleaktivointia ei ole)
function syncOverlayHistory(trimOnly) {
  if (!OVERLAY_HISTORY || overlayPops > 0 || overlayPopping) return;
  const depth = overlayDepth(history.state), layers = overlayLayers();
  if (layers > depth) { if (!trimOnly) history.pushState({ satniOverlay: true, satniDepth: depth + 1 }, ""); }
  else if (layers < depth) { overlayPops++; history.go(layers - depth); }
}
let overlaySyncQueued = false;
function queueOverlaySync() {
  if (!OVERLAY_HISTORY || overlaySyncQueued) return;
  overlaySyncQueued = true;
  // Kaikkien käsittelijöiden jälkeen (myös näkymien omat napautuskäsittelijät); eleaktivointi on yhä voimassa
  setTimeout(() => { overlaySyncQueued = false; syncOverlayHistory(); }, 0);
}
function overlayOpened() { queueOverlaySync(); }
function overlayClosed() { if (!overlayPopping) syncOverlayHistory(); }
// Historiaan lisääminen heti näkymän sulkemisen jälkeen (pelin Koti): vasta kun oma history.go() on valmis
function whenOverlayHistoryIdle(fn) {
  if (overlayPops > 0) afterOverlayPop.push(fn); else fn();
}
function onPopState(e) {
  if (overlayPops > 0) {
    overlayPops--;
    e.stopImmediatePropagation();
    if (!overlayPops) afterOverlayPop.splice(0).forEach((fn) => fn());
    return;
  }
  if (OVERLAY_HISTORY && overlayOpen() && overlayLayers() > overlayDepth(e.state)) {
    e.stopImmediatePropagation();  // osoite ei muuttunut: ei korttia uudelleen eikä sanastojen/lauseen paluuta
    overlayPopping = true;
    try {
      // Yleensä yksi kerros; useampi, jos merkintöjä on vähemmän kuin kerroksia (esim. kaksi kerrosta yhdellä eleellä)
      let swapped = false;
      for (let i = 0; i < 8 && overlayLayers() > overlayDepth(e.state); i++) {
        const before = overlayLayers();
        if (!(closeTopDialog() || closeFormPop() || (window.closeOcr && closeOcr()) || closeDrawer())) break;
        // Sulkeminen avasi tilalle toisen näkymän (pelin "Katso sanasto" -> takaisin pelin tulokseen): ei suljeta sitäkin
        // (työpöytä/verkko G8 18.12.: Esc vei etusivulle); merkintä lisätään sen jälkeen
        if (overlayLayers() >= before) { swapped = true; break; }
      }
      if (swapped) { overlayPopping = false; queueOverlaySync(); return; }
    } finally { overlayPopping = false; }
    syncOverlayHistory(true);  // ei koskaan uutta merkintää tässä (Chromen historiainterventio), vain ylimääräisten poisto
    return;
  }
  if (OVERLAY_HISTORY && overlayOpen() && isOverlayState(e.state)) { e.stopImmediatePropagation(); syncOverlayHistory(true); return; }
  routeFromHash();
  // Sanakortilta takaisin näkymään (sanastot.js, lauseet.js avaavat näkymän omissa popstate-käsittelijöissään):
  // kerroksia voi olla vähemmän kuin merkintöjä
  if (OVERLAY_HISTORY) setTimeout(() => syncOverlayHistory(true), 0);
}

// Muut kielet valikossa: valittujen kielten käännökset näytetään sanakortissa (renderExtraTranslations)
// Koltansaame eteläsaamen jälkeen omana kytkimenään: merkintä "tarkistamaton", ja päällä ollessa sen alla valinta
// pohjoissaamen sanakorteille (suomennoksen kautta)
// Muut kielet: kaikki paitsi nykyinen käännöskieli; suomeksi myös norja ja norjaksi myös suomi (käyttäjä 2026-11-30), englanniksi suomi
// ja norja (englanti on käännöskieli). Tallennettu valinta säilyy, vaikka kieli ei juuri nyt ole valittavissa.
const extraLangOk = (l) => !!LANGUAGES[l] && l !== settings.lang;  // suomi ja norja myös toistensa lisäkielinä (käyttäjä 2026-11-30)
const activeExtraLangs = () => settings.extraLangs.filter(extraLangOk);

function renderExtraLangs() {
  // Kielen nimen alla käännösten lähde (Asetukset → Käännöskielet)
  const src = (l) => (t("langSource") || {})[l] ? `<span class="muted small">${esc(t("langSource")[l])}</span>` : "";
  // Espanjan konekäännökset (kokeellinen) alakohtana espanjan alla, vain kun espanja on valittu (käyttäjä 2026-11-21)
  // Englannin konekäännökset samoin englannin alla (suomeksi ja norjaksi; englanniksi kytkin on BETA-kytkinten joukossa)
  const MT_SUB = { spa: ["spaMt", "spa_mt", "expSpaMtShort", "expSpaMtSub"], eng: ["engMt", "eng_mt", "expEngMtShort", "expEngMtSub"] };
  const sub = (l) => {
    // Inarinsaame myös minipeliin ja sanastoihin (käyttäjä 2026-11-30): ainoa paikka tälle asetukselle (settings.gameSmn)
    if (l === "smn" && settings.extraLangs.includes("smn")) {
      return `<label class="switch-row lang-sub"><span class="switch-text"><span class="set-title"><span>${esc(t("gameSmnShort"))}</span>` +
        `<span class="beta-tag">BETA</span></span><span class="muted small">${esc(t("toolSmnDesc"))}</span></span>` +
        `<input type="checkbox" class="switch" role="switch" data-gamesmn="1"${settings.gameSmn ? " checked" : ""}></label>`;
    }
    const m = MT_SUB[l];
    if (!m || !settings.extraLangs.includes(l) || !hasTable(m[1])) return "";
    return `<label class="switch-row lang-sub"><span class="switch-text"><span class="set-title"><span>${esc(t(m[2]))}</span>` +
      `<span class="beta-tag">BETA</span></span><span class="muted small">${esc(t(m[3]))}</span></span>` +
      `<input type="checkbox" class="switch" role="switch" data-exp="${m[0]}"${settings.exp[m[0]] ? " checked" : ""}></label>`;
  };
  const src2 = (l) => cardOnlyLang(l) ? `<span class="muted small">${esc(t("langSource")[l] ? t("langSource")[l] + " · " : "")}${esc(t("cardOnly"))}</span>` : src(l);
  const row = (l) => `<label class="switch-row"><span class="switch-text"><span>${esc(capitalize(langName(l)))}</span>${src2(l)}</span>` +
    `<input type="checkbox" class="switch" role="switch" value="${l}"${settings.extraLangs.includes(l) ? " checked" : ""}></label>` + sub(l);
  const skolt = `<label class="switch-row"><span class="switch-text"><span>${esc(capitalize(langName("sms")))}` +
    `<span class="beta-tag">BETA</span></span>${src("sms")}</span>` +
    `<input type="checkbox" class="switch" role="switch" data-skolt="on"${settings.skolt ? " checked" : ""}></label>` +
    "";  // Yksi BETA-kytkin (käyttäjä 2026-11-22): päällä = sanakorteilla aina (myös suomen kautta) ja haku koltaksi
  // Koltansaame kokeellisten (BETA) joukossa sivun alaosassa (käyttäjä 2026-11-21), muut kielet ylhäällä
  $("extra-langs").innerHTML = Object.keys(LANGUAGES).filter(extraLangOk).map(row).join("");
  if ($("skolt-exp")) $("skolt-exp").innerHTML = skolt;
}

// --- Virheilmoitus sanakortista ---
// Lomake valmistelee sähköpostin osoitteeseen satni@somby.fi käyttäjän omaan sovellukseen (mailto; Android-sovellus
// avaa oletussovelluksen, MainActivity.shouldOverrideUrlLoading). Mitään ei lähetetä automaattisesti.
const REPORT_ADDRESS = "satni@somby.fi";
// Uusi osoite 1.5.0:sta (käyttäjä 13.12.): satni.somby.fi. Vanha sombyduodji.github.io/satni-fst/app/ toimii yhä ja
// tarjoaa tietojen siirron (varmuuskopio.js: bkMove); vanhat jaetut linkit avautuvat siellä.
const PUBLIC_APP_URL = "https://satni.somby.fi/app/";

// Sanakortissa näkyvät kielet ja niiden käännökset: pääkieli, Muut kielet ja koltansaame
function reportLanguages() {
  const w = state.word;
  const out = [[settings.lang, $("translation").textContent.trim()]];
  for (const l of activeExtraLangs()) {
    const text = LANGUAGES[l] && w[LANGUAGES[l].col];
    if (text) out.push([l, text]);
  }
  const sms = skoltFor(w);
  if (sms) out.push(["sms", sms.text]);
  return out;
}

function openReport() {
  if (!state.word) return;
  const langs = reportLanguages();
  $("report-lang").innerHTML = langs.map(([l]) => `<option value="${l}">${esc(langName(l))}</option>`).join("");
  $("report-about").textContent = `${shownLemma(state.word)} (${$("pos-badge").textContent}) · ` +
    `${t("reportLabels").search}: ${state.query}`;
  $("report-text").value = "";
  $("report-dlg").classList.remove("list-mode", "game-mode", "ctx-mode");
  $("report-dlg").querySelector('input[value="trans"]').checked = true;
  $("report-dlg").showModal();
}

function sendReport() {
  if ($("report-dlg").classList.contains("missing-mode")) return missingSendReport();  // haku ei löytänyt sanaa
  if ($("report-dlg").classList.contains("game-mode")) return peliSendReport();  // minipeli (minipeli.js)
  if ($("report-dlg").classList.contains("ctx-mode")) return ctxSendReport();  // kuva, lauseet, harjoitus
  if ($("report-dlg").classList.contains("list-mode")) return sanastoSendReport();  // sanastolista (sanastot.js)
  const w = state.word, L = t("reportLabels");
  const kind = $("report-dlg").querySelector('input[name="report-kind"]:checked').value;
  const lang = $("report-lang").value || settings.lang;
  const shown = Object.fromEntries(reportLanguages())[lang] || "";
  const kindText = { trans: t("reportKindTrans"), missing: t("reportKindMissing"), word: t("reportKindWord"), form: t("reportKindForm"), other: t("reportKindOther") }[kind];
  const lemma = shownLemma(w);
  const subject = `${t("reportSubject")} – ${lemma} (${t("reportSubjectKind")[kind]}${kind === "trans" ? ", " + langName(lang) : ""})`;
  const others = [...activeExtraLangs(), ...(settings.skolt ? ["sms"] : [])].map(langName);
  const link = `${PUBLIC_APP_URL}#/sana/${encodeURIComponent(state.phrase || state.query)}${state.index ? "/" + state.index : ""}`;
  const body = [
    $("report-text").value.trim().slice(0, 1200), "",
    `--- ${t("reportDetails")} ---`,
    `${L.error}: ${kindText}${kind === "trans" ? ` (${langName(lang)})` : ""}`,
    `${L.word}: ${lemma} (${w.pos})`,
    kind === "trans" && shown ? `${L.shown}: ${shown}` : "",
    `${L.search}: ${state.query}`,
    `${L.ui}: ${UI_LANGUAGES[settings.uiLang].name}${others.length ? ` · ${L.other}: ${others.join(", ")}` : ""}`,
    `${L.version}: ${$("about-version").textContent}`,
    `${L.link}: ${link}`,
  ].filter((line, i) => line !== "" || i === 1).join("\n");
  openReportMail(subject, body);
}

// Linkki napsautetaan, jotta sähköpostisovellus avautuu samoin kuin palautelinkissä (myös työpöytä- ja Android-sovelluksessa)
function openReportMail(subject, body) {
  $("report-dlg").close();
  openMail(subject, body);
}
// Viestin lähetys (käyttäjä 2026-12-01, kaikilla alustoilla): ensin ikkuna, jossa koko viesti näkyy ja voi valita
// "Lähetä sähköpostiohjelmalla" (oletussovellus, mailto) tai kopioida viestin ja osoitteen verkkopostiin ohjeiden mukaan.
// Sähköpostiohjelman avautumista ei voi tietää (verkkoposti, ei oletusohjelmaa); Androidissa MainActivity kutsuu
// noMailApp, jos sovellusta ei ole, ja ikkuna kertoo sen. onDone: kun viesti on avattu sovellukseen tai kopioitu.
let mailMsg = null;
// mail: sähköpostiohjelmalle lähtevä lyhyempi osa, jos koko viesti ei mahdu mailto-osoitteeseen (Auta käännöksissä, Windows)
function openMail(subject, body, onDone, mail = null) {
  mailMsg = { subject, body, onDone, mail };
  showMailText(REPORT_ADDRESS, subject, body, false);
}
function mailDone() {
  const f = mailMsg?.onDone;
  if (mailMsg) mailMsg.onDone = null;  // kerran (lähetys ja kopiointi samasta viestistä)
  if (f) f();
}

// Android ilman sähköpostisovellusta (MainActivity.shouldOverrideUrlLoading kutsuu tätä mailto-linkin kanssa,
// käyttäjä 2026-11-25): kerrotaan, ettei sovellusta löytynyt, ja tarjotaan viestin kopioimista leikepöydälle.
let noMailText = "", noMailTo = REPORT_ADDRESS;
window.noMailApp = function (url) {
  let to = REPORT_ADDRESS, subject = "", body = "";
  try {
    const u = new URL(url);
    to = decodeURIComponent(u.pathname) || to;
    subject = u.searchParams.get("subject") || "";
    body = u.searchParams.get("body") || "";
  } catch (e) { /* pelkkä osoite */ }
  if (!mailMsg) mailMsg = { subject, body, onDone: null };
  showMailText(to, subject, body, true);
};
// Viesti näkyviin: osoite, aihe ja teksti, kopiointipainikkeet ja ohjeet. missing: sovellusta ei löytynyt (Android)
function showMailText(to, subject, body, missing) {
  noMailTo = to;
  noMailText = [`${t("noMailTo")}: ${to}`, subject && `${t("noMailSubject")}: ${subject}`, "", body].filter((x, i) => x || i === 2).join("\n").trim();
  $("no-mail-title").textContent = t(missing ? "noMailTitle" : "mailSendTitle");
  $("no-mail-body").textContent = t(missing ? "noMailBody" : "mailSendBody");
  $("no-mail-send").hidden = missing;
  $("no-mail-steps").innerHTML = t("mailSteps", esc(to));  // osoite mailto-linkistä: tekstinä (tietoturvakatselmus 04.12.)
  $("no-mail-to").textContent = to;
  $("no-mail-text").value = (subject ? `${t("noMailSubject")}: ${subject}\n\n` : "") + body;
  if (!$("no-mail-dlg").open) $("no-mail-dlg").showModal();
}

// Virheilmoitus muista näkymistä (kuvahaku, lausenäkymä, lausekääntäjä, kuunteluharjoitus): sama lomake kuin
// sanastoissa (Mikä sana? -kenttä), tiedot ctx:stä. ctx = { place, word, lines: [[nimi, arvo], …], audio }
let reportCtx = null;
function openCtxReport(ctx) {
  reportCtx = ctx;
  const dlg = $("report-dlg");
  dlg.classList.remove("game-mode");
  dlg.classList.add("list-mode", "ctx-mode");
  $("report-about").textContent = [t("reportPlaces")[ctx.place], ctx.word].filter(Boolean).join(": ");
  $("report-word").value = ctx.word || "";
  dlg.querySelector('input[value="audio"]').closest("label").hidden = !ctx.audio;
  $("report-text").value = "";
  dlg.querySelector('input[value="trans"]').checked = true;
  dlg.showModal();
}
function ctxSendReport() {
  const c = reportCtx || { place: "photo", lines: [] }, L = t("reportLabels"), place = t("reportPlaces")[c.place];
  const kind = $("report-dlg").querySelector('input[name="report-kind"]:checked').value;
  const kindText = { trans: t("reportKindTrans"), missing: t("reportKindMissing"), sme: t("reportKindSme"), audio: t("reportKindAudio"), other: t("reportKindOther") }[kind];
  const word = $("report-word").value.trim().slice(0, 80);
  const subject = `${t("reportSubject")} – ${place}${word ? ": " + word : ""} (${t("reportSubjectKind")[kind]})`;
  const body = [
    $("report-text").value.trim().slice(0, 1200), "",
    `--- ${t("reportDetails")} ---`,
    `${L.error}: ${kindText}`,
    `${L.place}: ${place}`,
    word ? `${L.word}: ${word}` : "",
    ...(c.lines || []).filter(([, v]) => v).map(([k, v]) => `${L[k] || k}: ${String(v).slice(0, 400)}`),
    `${L.ui}: ${UI_LANGUAGES[settings.uiLang].name}`,
    `${L.version}: ${$("about-version").textContent}`,
    `${L.link}: ${PUBLIC_APP_URL}`,
  ].filter((line, i) => line !== "" || i === 1).join("\n");
  reportCtx = null;
  openReportMail(subject, body);
}
// Ilmoitus puuttuvasta sanasta (2026-11-24): haku ei löytänyt mitään. Sana valmiina, hakusuunta ja käyttöliittymä
// viestiin; käyttäjä voi kertoa, mitä sana tarkoittaa tai missä hän näki sen. Sama lomake ilman virhetyyppejä.
// Puuttuva sana (käyttäjä 09.12.): oma lyhyt lomake (sana, merkitys, mistä, lisätietoa) -> sähköposti satni@somby.fi
function openMissingReport() {
  const q = (state.query || "").trim();
  if (!q) return;
  const d = document.createElement("dialog");
  d.className = "exp-dlg missing-dlg";
  const fld = (id, lab, ph, area) => `<label class="mw-lab">${esc(t(lab))}${area ? `<textarea id="${id}" rows="2" maxlength="600" placeholder="${esc(t(ph))}"></textarea>`
    : `<input type="text" id="${id}" maxlength="120" placeholder="${esc(t(ph))}">`}</label>`;
  d.innerHTML = `<h2>${esc(t("missingTitle"))}</h2><p class="mw-sub">${esc(t("missingIntro"))}</p>` +
    `<label class="mw-lab">${esc(t("missingWord"))}<input type="text" id="mw-word" maxlength="80" value="${esc(q.slice(0, 80))}"></label>` +
    fld("mw-mean", "missingMeaning", "missingMeaningPh") + fld("mw-where", "missingWhere", "missingWherePh") + fld("mw-note", "missingNote", "missingNotePh", true) +
    `<div class="dialog-actions"><button type="button" class="chip-btn" data-a="cancel">${esc(t("cancel"))}</button><button type="button" class="chip-btn primary" data-a="send">${esc(t("missingSend"))}</button></div>`;
  document.body.appendChild(d);
  d.addEventListener("close", () => setTimeout(() => d.remove(), 0));
  d.addEventListener("click", (e) => {
    if (!d.open) return;
    const a = e.target.closest("[data-a]")?.dataset.a;
    if (a === "cancel") d.close();
    if (a !== "send") return;
    const v = (id) => d.querySelector("#" + id).value.trim();
    const word = v("mw-word") || q, L = t("reportLabels");
    d.close();
    openReportMail(`${t("reportMissingSubject")} – ${word}`, [
      `${t("missingWord")}: ${word}`, `${t("missingMeaning")}: ${v("mw-mean")}`, `${t("missingWhere")}: ${v("mw-where")}`, v("mw-note"), "",
      `--- ${t("reportDetails")} ---`,
      `${L.search}: ${q}`, `${L.dir}: ${t("missingDir", langName(settings.lang))}`, `${L.ui}: ${UI_LANGUAGES[settings.uiLang].name}`,
      `${L.version}: ${$("about-version").textContent}`,
    ].join("\n"));
  });
  d.showModal();
  if (document.activeElement?.tagName === "INPUT") document.activeElement.blur();  // ei näppäimistöä heti (puhelin)
}
function openMissingReportOld() {
  const q = (state.query || "").trim();
  if (!q) return;
  const dlg = $("report-dlg");
  dlg.classList.remove("game-mode", "ctx-mode");
  dlg.classList.add("list-mode", "missing-mode");
  $("report-about").textContent = `${t("reportLabels").search}: ${q} · ${t("missingDir", langName(settings.lang))}`;
  $("report-word").value = q.slice(0, 80);
  $("report-text").value = "";
  dlg.querySelector('input[value="other"]').checked = true;
  dlg.showModal();
}
function missingSendReport() {
  const L = t("reportLabels"), q = (state.query || "").trim();
  const word = $("report-word").value.trim().slice(0, 80) || q;
  const subject = `${t("reportMissingSubject")} – ${word}`;
  const body = [
    $("report-text").value.trim().slice(0, 1200), "",
    `--- ${t("reportDetails")} ---`,
    `${L.place}: ${t("reportPlaces").missing}`,
    `${L.word}: ${word}`,
    `${L.search}: ${q}`,
    `${L.dir}: ${t("missingDir", langName(settings.lang))}`,
    `${L.ui}: ${UI_LANGUAGES[settings.uiLang].name}`,
    `${L.version}: ${$("about-version").textContent}`,
    `${L.link}: ${PUBLIC_APP_URL}#/sana/${encodeURIComponent(q)}`,
  ].filter((line, i) => line !== "" || i === 1).join("\n");
  openReportMail(subject, body);
}

// Virheilmoituksen linkki näkymän loppuun (sama ulkoasu kuin sanakortissa)
const reportLinkHtml = (cls) => `<p class="report-line ${cls}"><a href="#" class="report-link" data-report="1">` +
  `<span aria-hidden="true">⚑</span> <span>${esc(t("reportError"))}</span></a></p>`;

function setSkolt(on, viaSme) {
  settings.skolt = on;
  settings.skoltViaSme = on;  // vanha erillinen valinta: nyt sama kuin koltansaame päällä
  saveSettings();
  renderExtraLangs();
  if (state.results.length) searchAgainKeepingWord();
}

// Päälle vasta, kun käyttäjä hyväksyy varoituksen; valinta pohjoissaamen sanakorteille alkaa tyhjänä
function openSkoltDialog() {
  $("skolt-dlg").showModal();
}

// Käännökset ovat aina käyttöliittymän kielellä (suomi -> suomi, norsk -> norja)
function setUiLanguage(code) {
  if (!UI_LANGUAGES[code]) return;
  // Kuvan käännöskieli = vanha käyttöliittymän kieli (esim. ⇄-vaihdon tallentama "fin"): seuraa uutta kieltä. Muuten
  // norjaksi vaihdon jälkeen kuvan sanat ja lause jäivät suomeksi perusmuotoihin (yötesti 2026-11-19)
  if (settings.ocrTo && settings.ocrTo === settings.lang) settings.ocrTo = "";
  // Lause: kirjoitettu (fi/nb/en -> saame) lause on kielen oma (puhelintesti 10.12.: suomeksi kirjoitettu "tämä talo on
  // vanha" luettiin englanniksi). Vanha talteen vanhan kielen avaimella, uuden kielen oma tilalle.
  const lIn = $("lause-input"), lFi = lIn && typeof lauseDir === "function" && typeof lauseKey === "function" && lauseDir() !== "sme" && lIn.dataset.dir === lauseDir();
  if (lFi) try { localStorage.setItem(lauseKey("fi"), lIn.value); } catch (e) { /* yksityinen tila */ }
  settings.uiLang = code;
  settings.lang = UI_LANGUAGES[code].translationLang;
  saveSettings();
  // Uuden käännöskielen kirjoitusvirhelista taustalla heti (yötesti 19.12.: muuten kielen vaihdon jälkeen ensimmäinen huti
  // latasi listan kerralla, OnePlussalla sekunteja)
  clearTimeout(setUiLanguage.typoT); setUiLanguage.typoT = setTimeout(() => { try { typoPreload(); } catch (e) { /* huti lataa itse */ } }, 1500);
  if (lFi) {
    try { lIn.value = localStorage.getItem(lauseKey("fi")) || ""; } catch (e) { lIn.value = ""; }
    if (!$("lause-view").hidden) {
      if (typeof renderLauseDir === "function") renderLauseDir();  // paikkamerkki ja kentän kieli
      lause.parsedText = null; lause.nbText = null;  // sama teksti eri kielellä luetaan uudelleen
      lIn.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }
  if (ngramDb && settings.exp.ocr && window.SatniOcr) loadNgram();  // sanaparit uuden kielen mukaan
  // Kuvan sanojen käännökset uudella kielellä (Nothing Phone 2026-11-18: norjaksi vaihdon jälkeen lause jäi suomeksi)
  if (ocr?.words) for (const w of ocr.words) { w.gloss = null; w.cands = null; }
  if (sent && sent.solo == null && sent.rIndex != null && !$("sent-view").hidden) openSentView(sent.rIndex);
  applyStaticTexts();
  applyExperimental();
  renderSidebar();
  renderToday();  // etusivun käännetty tervehdys uudella kielellä (testi 13.12.: jäi vanhalle kielelle uudelleenlataukseen asti)
  if (typeof sanastoLangChanged === "function") sanastoLangChanged();
  ocrLangChanged();  // Sanastot auki: uudella kielellä (koko testi 14.12.)
  if (typeof harjLangChanged === "function") harjLangChanged();  // Harjoittele auki: aiheet uudella kielellä (testi 09.12.)
  // Vain kun sanakortti on näkyvissä: etusivulla kielen vaihto ei saa avata edellistä sanaa
  if (db && state.query && !$("word").hidden) searchAgainKeepingWord();
}

// Kielen vaihto muuttaa tulosten järjestystä (ks. queryDatabase): itse valittu sana pysyy valittuna,
// muuten näytetään uusi ensimmäinen tulos
function searchAgainKeepingWord() {
  const id = state.index ? state.results[state.index]?.id : undefined;
  const index = queryDatabase(state.query).findIndex((r) => r.id === id);
  search(state.query, Math.max(index, 0), false);
}

// --- Apufunktiot ---

// Haussa ä = æ ja ö = ø (norjalaiset nimet, esim. Bjørg)
// Kellon ja pelien palautteen äänet valitulla äänellä (käyttäjä 18.12.: "match voice pack selected"): sovelluksen mukana
// tulevat Máhtte- ja Sunná-tiedostot (nimen loppu -<ääni>, äänichatti); puuttuessa Biretin tiedosto. Ei vaadi äänipakettia.
const satniVoiceKey = () => (typeof VOICES !== "undefined" && VOICES[settings.voice]) || "biret";
function satniVoicedAudio(biret, voiced) {
  const v = satniVoiceKey(), a = new Audio(v === "biret" ? biret : voiced(v));
  if (v !== "biret") a.addEventListener("error", () => { if (a.dataset.fb || !a.getAttribute("src")) return; a.dataset.fb = "1"; a.src = biret; a.play().catch(() => {}); });
  return a;
}
window.satniVoicedAudio = satniVoicedAudio;
const fold = (s) => (s || "").toLowerCase().replace(/æ/g, "ä").replace(/ø/g, "ö");
// Haettava teksti: yhdistetyt merkit (PDF:stä tai macOS:stä liitetty c + hattu -> č) ja näkymättömät merkit
// (tavutusviiva, leveydettömät välit) pois, muuten oikein kirjoitettu sana ei löydy (sanakirja on NFC-muodossa)
// Haun merkkien siivous: NFC (PDF:stä liitetty ä), näkymättömät merkit ja suuntamerkit (LRM/RLM, upotukset) pois,
// kaarevat heittomerkit (’ ‘ ʼ) tavalliseksi ':ksi (saamen taivutusmuodot, bággogask'oapmi) ja sanan sisäinen
// ajatusviiva yhdysmerkiksi (TV–fálaldat). Päivätesti 2026-11-14.
const cleanQuery = (s) => (s || "").normalize("NFC").replace(/[\u0000-\u0008\u000E-\u001F\u007F\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, "")
  .replace(/[\u2018\u2019\u02BC]/g, "'").replace(/(?<=\p{L})[\u2010\u2011\u2013\u2014](?=\p{L})/gu, "-")
  // täysleveät merkit (Aasian näppäimistöt: ｇｕｏｌｌｉ) tavallisiksi; vain tämä lohko, ei koko NFKC:tä (outo testi 11.12.)
  .replace(/[\uFF01-\uFF5E]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/\u3000/g, " ");
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const nordic = (s) => s.replace(/ä/g, "æ").replace(/ö/g, "ø");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const splitList = (s) => (s || "").split(",").map((p) => p.trim()).filter(Boolean);

// Loukkaavat, halventavat ja alatyyliset käännössanat (taulu register, Wiktionaryn merkinnät käsin tarkistettuina,
// wiktionary_eng.py: register_rows): sanakortissa ja merkityksissä sanan perään merkintä, esim. "vittu (alatyylinen)"
let registerTags = null;
function registerTag(lang, term) {
  if (!registerTags) {
    registerTags = new Map();
    try {
      for (const r of all("SELECT lang, term, tag FROM register")) registerTags.set(`${r.lang}|${r.term}`, r.tag);
    } catch (e) { /* vanha tietokanta ilman taulua */ }
  }
  return registerTags.get(`${lang}|${term.replace(/\s*\([^)]*\)/g, "").trim()}`) || null;
}
// Pilkuilla erotettu käännöslista HTML:ksi merkintöineen; pilkut sulkeiden sisällä eivät erota (naida (kerran, joskus))
// Käännösten kielimerkintä (kielitesti 12.12.: inarin, luulajan, eteläsaamen ja koltan sanat olivat ilman lang-merkintää,
// joten ruudunlukija luki ne suomeksi tai norjaksi); saamen sanoille myös translate="no" kuten pohjoissaamelle
const TR_LANG_TAG = { fin: "fi", nob: "nb", eng: "en", spa: "es", deu: "de", smn: "smn", smj: "smj", sma: "sma", sms: "sms" };
const trLangSpan = (lang, html) => (TR_LANG_TAG[lang]
  ? `<span lang="${TR_LANG_TAG[lang]}"${["smn", "smj", "sma", "sms"].includes(lang) ? ' translate="no"' : ""}>${html}</span>` : html);
function labelledList(text, lang) {
  return String(text || "").split(/,\s*(?![^()]*\))/).map((item) => {
    const tag = registerTag(lang, item);
    return trLangSpan(lang, esc(item)) + (tag ? ` <span class="reg-label reg-${tag}" title="${esc(t("registerNote"))}">${esc(t("register")[tag])}</span>` : "");
  }).join(", ");
}

// trans_search-kielen rivien rowid-väli [min, max] tietokantaa kohden (rivit ovat kielittäin peräkkäin; jos eivät
// olisi, väli on vain laajempi, tulos sama, koska lang = ? on yhä ehtona). Lasketaan kerran kieltä kohden.
let tsRangeDb = null;
const tsRangeCache = new Map();
function tsRange(lang) {
  if (tsRangeDb !== db) { tsRangeCache.clear(); tsRangeDb = db; }
  if (!tsRangeCache.has(lang)) {
    const r = all("SELECT min(rowid) AS a, max(rowid) AS b FROM trans_search WHERE lang = ?", [lang])[0] || {};
    tsRangeCache.set(lang, r.a == null ? [1, 0] : [r.a, r.b]);
  }
  return tsRangeCache.get(lang);
}

// IN-listan pala: kahdesti käytettynä alle 999 parametria (Androidin vanhan SQLiten raja)
const SQL_IN_CHUNK = 400;
function allRaw(sql, params) {
  if (db && db.native) return db.all(sql, params);
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}
// Yhden haun ajan voimassa oleva kyselymuisti (withQueryMemo): sanapari kysyy samaa riviä monesti (noin 28 % kyselyistä
// toistoja, 75 kyselyä haussa), ja puhelimen oma SQLite maksaa jokaisesta siltakutsusta (OnePlus Nord N10: sanapari
// 430 ms). Tietokanta on vain luettava, ja jokainen kutsuja saa omat kopionsa riveistä.
let queryMemo = null;
function all(sql, params = []) {
  if (!queryMemo) return allRaw(sql, params);
  const key = sql + "\u0001" + JSON.stringify(params);
  let rows = queryMemo.get(key);
  if (!rows) { rows = allRaw(sql, params); queryMemo.set(key, rows); }
  return rows.map((r) => ({ ...r }));
}
function withQueryMemo(fn) {
  if (queryMemo) return fn();
  queryMemo = new Map();
  try { return fn(); } finally { queryMemo = null; }
}

function toast(text, ms = 3500) {
  let el = $("toast");
  // Jos ikkuna poistettiin ilman close-tapahtumaa, ilmoitus lähti sen mukana: uusi tilalle (yötestin kovennus 19.12.)
  if (!el) { el = document.createElement("div"); el.id = "toast"; el.className = "toast"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite"); el.hidden = true; document.body.appendChild(el); }
  // Avoin modaali-ikkuna on ylimmässä kerroksessa: ilmoitus sen sisään, muuten se jää ikkunan alle (Nothing-testi 16.12.:
  // Jaa -> Kopioi linkki, "Kopioitu" ei näkynyt)
  const dlgs = [...document.querySelectorAll("dialog[open]")].filter((d) => { try { return d.matches(":modal"); } catch (e) { return false; } });
  const host = dlgs[dlgs.length - 1] || document.body;
  if (el.parentNode !== host) {
    host.appendChild(el);
    // Ikkuna poistetaan sulkemisen jälkeen (omDialog): ilmoitus takaisin sivulle ennen sitä
    if (host !== document.body) host.addEventListener("close", () => document.body.appendChild(el), { once: true });
  }
  el.textContent = text;
  el.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => (el.hidden = true), ms);
}

// Vain valitun kielen käännös (muut kielet näkyvät Merkitykset-välilehdellä omina ryhminään)
function translationOf(row, max, lang = settings.lang) {
  if (!LANGUAGES[lang]) return "";  // saksa: vain konekäännös (deu_mt), ei sanakirjan saraketta
  return splitList(row[LANGUAGES[lang].col]).slice(0, max).join(", ");
}

// Merkitykset kielittäin, valittu kieli ensin
function meaningsByLanguage(meanings) {
  const groups = Object.keys(LANGUAGES).map((lang) => [lang, meanings.filter((m) => m.lang === lang)]).filter(([, ms]) => ms.length);
  return groups.sort(([a], [b]) => (b === settings.lang) - (a === settings.lang));
}

// Ehdotuslistan lyhyt sanaluokka: lokalisoitu, ei Giellan tunnistetta (Adv, Po; UI-katselmus 10.12.)
function posShort(pos, subtype) {
  const l = wordClassLabel(pos, subtype);
  return l && l !== pos ? l.toLowerCase() : pos || "";
}
function wordClassLabel(pos, subtype) {
  let label = t("pos")[(pos || "").toUpperCase()] || pos;
  if (subtype) label += " · " + (t("subtype")[subtype] || subtype);
  return label;
}

// --- Tietokannan lataus ---

let sqlModule = null;  // sql.js: myös inarin ja koltan erillisille tietokannoille (loadMinor)
// Lataus voi jäädä jumiin ilman virhettä: Android jäädyttää taustalle jääneen sovelluksen kesken latauksen, eikä
// sovelluksen omasta paketista luettu virta aina jatku jäädytyksen jälkeen (testipuhelin 25.11.: "Ladataan sanakirjaa…"
// jäi näkyviin pysyvästi, uudelleenlataus toimi heti). Vahtikoira: jos uusia tavuja ei tule DB_STALL_MS:n aikana
// sivun ollessa näkyvissä, lataus perutaan ja aloitetaan alusta (enintään DB_ATTEMPTS kertaa). Piilossa ollessa aika
// ei kulu, joten hidas puhelin tai taustalla odottaminen ei aiheuta turhaa uutta yritystä.
const DB_STALL_MS = 10000, DB_ATTEMPTS = 3;
async function loadDatabaseWithRetry() {
  for (let attempt = 1; ; attempt++) {
    const ctrl = new AbortController();
    let last = Date.now(), timer = null;
    const tick = () => { last = Date.now(); };
    const stalled = new Promise((_, reject) => {
      timer = setInterval(() => {
        if (document.visibilityState !== "visible") { last = Date.now(); return; }
        if (Date.now() - last > DB_STALL_MS) { ctrl.abort(); reject(Object.assign(new Error("stalled"), { stalled: true })); }
      }, 1000);
    });
    try {
      const r = await Promise.race([loadDatabase(ctrl.signal, tick), stalled]);
      setTimeout(() => ensureDataCached().catch(() => {}), 3000);
      return r;
    } catch (e) {
      if (!e.stalled || attempt >= DB_ATTEMPTS) throw e;
      $("progress-bar").style.width = "0%";
      $("loading-text").textContent = t("loadRetrying");
    } finally {
      clearInterval(timer);
    }
  }
}

// --- Natiivi SQLite Androidilla (haara sql-test) ---
// Android-sovelluksessa sanakirja luetaan laitteen omalla SQLitellä (window.SatniNativeDb, NativeDb.java): tiedosto
// kopioidaan APK:sta sovelluksen kansioon kerran versiota kohden, eikä 165 Mt:n tiedostoa pidetä WebViewin muistissa.
// NativeDatabase ja NativeStatement toteuttavat sen osan sql.js:n rajapinnasta, jota sovellus käyttää (prepare, bind,
// step, get, getAsObject, reset, free), joten kyselykohdat pysyvät ennallaan. JavascriptInterface-kutsu on
// synkroninen; step() hakee koko tuloksen yhdellä kutsulla. Virhe avauksessa -> sql.js kuten ennen.
// Testaus: localStorage satniForceSqlJs = "1" pakottaa sql.js:n (A/B-vertailu).
// name: pääsanakirja (tyhjä) tai pienempi tiedosto (smn, sms, fin-ngram, nob-ngram; vaihe 4, openNativeExtra)
function nativeQuery(sql, params, name = "") {
  const p = JSON.stringify(params || []);
  const r = JSON.parse(name ? window.SatniNativeDb.queryIn(name, sql, p) : window.SatniNativeDb.query(sql, p));
  if (r.error) throw new Error(r.error);
  return r;
}
class NativeStatement {
  constructor(sql, name = "") { this.sql = sql; this.name = name; this.params = []; this.res = null; this.i = -1; }
  bind(params = []) { this.params = Array.isArray(params) ? params : []; this.res = null; this.i = -1; return true; }
  step() {
    if (!this.res) { this.res = nativeQuery(this.sql, this.params, this.name); this.i = -1; }
    return ++this.i < this.res.rows.length;
  }
  get() { return this.res.rows[this.i].slice(); }
  getAsObject() { const o = {}, row = this.res.rows[this.i]; this.res.cols.forEach((c, k) => { o[c] = row[k]; }); return o; }
  getColumnNames() { return this.res ? this.res.cols.slice() : []; }
  // sql.js: reset() tyhjentää myös sidotut arvot; sovellus sitoo aina uudelleen
  reset() { this.res = null; this.i = -1; this.params = []; return true; }
  free() { this.res = null; return true; }
}
class NativeDatabase {
  constructor(name = "") { this.name = name; }
  get native() { return true; }
  // sql.js heittää virheen jo prepare-vaiheessa (puuttuva taulu, syntaksi); sovellus käyttää sitä varakyselyihin
  prepare(sql) {
    const err = this.name ? window.SatniNativeDb.checkIn(this.name, sql) : window.SatniNativeDb.check(sql);
    if (err) throw new Error(err);
    return new NativeStatement(sql, this.name);
  }
  all(sql, params) {
    const r = nativeQuery(sql, params, this.name);
    return r.rows.map((row) => { const o = {}; r.cols.forEach((c, k) => { o[c] = row[k]; }); return o; });
  }
  // Pienempi tiedosto suljetaan muistin vapauttamiseksi (kopio jää levylle); pääsanakirja pysyy auki
  close() { if (this.name) window.SatniNativeDb.closeExtra(this.name); }
  // Yhden arvon kysely (ensimmäisen rivin ensimmäinen sarake) pienempään tiedostoon: kevyempi sillan polku toistuville
  // pienille hauille (scalarIn: käännetty lause tallessa, ei kursoria). Numerot palautetaan numeroina.
  prepareOne(sql) {
    if (!this.name) return this.prepare(sql);
    const err = window.SatniNativeDb.checkIn(this.name, sql);
    if (err) throw new Error(err);
    return new NativeScalarStatement(sql, this.name);
  }
}
class NativeScalarStatement {
  constructor(sql, name) { this.sql = sql; this.name = name; this.params = []; this.row = undefined; this.done = false; }
  bind(params = []) { this.params = Array.isArray(params) ? params : []; this.row = undefined; this.done = false; return true; }
  step() {
    if (this.done) return false;
    this.done = true;
    const r = JSON.parse(window.SatniNativeDb.scalarIn(this.name, this.sql, JSON.stringify(this.params)));
    if (r.error) throw new Error(r.error);
    if (r.none) return false;
    const v = r.v;
    this.row = [typeof v === "string" && /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v];
    return true;
  }
  get() { return this.row.slice(); }
  reset() { this.row = undefined; this.done = false; this.params = []; return true; }
  free() { return true; }
}
// Yhden arvon kysely: natiivissa pienemmässä tiedostossa kevyt polku, sql.js:ssä tavallinen prepare
const prepareOne = (d, sql) => (d.prepareOne ? d.prepareOne(sql) : d.prepare(sql));
// Pienempi tiedosto natiivisti (inari, koltta, sanaparit): null, jos ei Android-sovellusta, pääsanakirja on sql.js:llä
// tai avaus epäonnistuu; silloin tiedosto luetaan sql.js:llä kuten ennen
async function openNativeExtra(name) {
  const N = window.SatniNativeDb;
  if (!db?.native || !N || typeof N.openExtra !== "function") return null;
  try {
    N.openExtra(name);
    for (;;) {
      const st = N.extraStatus(name);
      if (st === "ready") return new NativeDatabase(name);
      if (st.startsWith("error") || st === "closed" || st === "idle") { console.warn("NativeDb", name, st); return null; }
      await new Promise((r) => setTimeout(r, 50));
    }
  } catch (e) {
    console.warn("NativeDb", name, e);
    return null;
  }
}
// sql.js vain tarvittaessa: natiivilla pääsanakirjalla moduulia (16 Mt) ei ladata, ellei pienempi tiedosto tarvitse sitä
const ensureSqlModule = async () => (sqlModule ||= await initSqlJs({ locateFile: (f) => "vendor/" + f }));
async function openNativeDatabase() {
  const N = window.SatniNativeDb;
  if (!N || typeof N.open !== "function") return null;
  try { if (localStorage.getItem("satniForceSqlJs") === "1") return null; } catch (e) { /* ei tallennusta */ }
  try {
    N.open();
    const total = N.size() || 1;
    for (;;) {
      const st = N.status();
      if (st === "ready") break;
      if (st.startsWith("error")) { console.warn("NativeDb:", st); return null; }
      if (st === "copying") {
        $("loading-text").textContent = t("unpacking");
        $("progress-bar").style.width = `${Math.min(100, Math.round((N.copied() / total) * 100))}%`;
      }
      await new Promise((r) => setTimeout(r, 100));
    }
    // Inarin, koltan ja sanaparien tiedostot avataan myös natiivisti (openNativeExtra); sql.js vain varalle
    $("progress-bar").style.width = "100%";
    return new NativeDatabase();
  } catch (e) {
    console.warn("NativeDb:", e);
    return null;
  }
}

// Ensikäynnin sanakirja service workerin datavälimuistiin, jotta sovellus toimii heti ilman verkkoa (QoL 11.12.)
async function ensureDataCached() {
  if (IS_ANDROID || !("serviceWorker" in navigator) || typeof caches === "undefined") return;
  try { if (await caches.match(new URL(DATA_URL, location.href).href)) return; } catch (e) { return; }
  if (!navigator.serviceWorker.controller) await new Promise((ok) => { navigator.serviceWorker.addEventListener("controllerchange", ok, { once: true }); setTimeout(ok, 20000); });
  navigator.serviceWorker.controller?.postMessage("cache-data");
}
async function loadDatabase(signal, tick = () => {}) {
  const SQL = sqlModule = sqlModule || await initSqlJs({ locateFile: (f) => "vendor/" + f });
  tick();
  const response = await fetch(DATA_URL, { signal });
  if (!response.ok) throw new Error(t("loadFailed", response.status));

  // Ladataan ja puretaan virtana: pakattua tiedostoa (~49 Mt) ei pidetä muistissa kokonaisena, joten latauksen
  // muistihuippu on puretut palat + yhdistetty tietokanta (~2 × 156 Mt) eikä ~410 Mt. Edistymispalkki seuraa
  // pakattuja tavuja (content-length).
  // Android-sovelluksessa otsake voi tulla kahdesti ("165142528, 165142528"): ensimmäinen luku riittää
  const total = parseInt(response.headers.get("content-length") || "", 10) || 0;
  const reader = response.body.getReader();
  const first = await reader.read();
  if (first.done) throw new Error(t("loadFailed", 0));
  let received = 0;
  const counted = new ReadableStream({
    start(ctrl) { ctrl.enqueue(first.value); received = first.value.length; },
    async pull(ctrl) {
      const { done, value } = await reader.read();
      tick();
      if (done) { $("loading-text").textContent = t("unpacking"); ctrl.close(); return; }
      received += value.length;
      if (total) $("progress-bar").style.width = `${Math.round((received / total) * 90)}%`;
      ctrl.enqueue(value);
    },
    cancel(reason) { return reader.cancel(reason); },
  });
  // Palvelin voi jo purkaa gzipin (Content-Encoding); puretaan vain jos tiedosto on yhä pakattu
  const gz = first.value[0] === 0x1f && first.value[1] === 0x8b;
  const out = (gz ? counted.pipeThrough(new DecompressionStream("gzip")) : counted).getReader();
  let chunks = [], size = 0;
  for (;;) {
    const { done, value } = await out.read();
    if (done) break;
    tick();
    chunks.push(value);
    size += value.length;
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const c of chunks) { bytes.set(c, offset); offset += c.length; }
  chunks = null;
  $("progress-bar").style.width = "100%";
  return new SQL.Database(bytes);
}

// --- Haku ---

// Haku löytää pohjoissaamen sanat ja muodot sekä käännökset suomeksi tai norjaksi (käyttöliittymän kieli). Muut kielet
// -asetuksessa valittujen kielten (englanti, inarin-, luulajan-, eteläsaame, espanja) käännöksillä löytyy vasta niiden
// jälkeen (rank 6.5), joten ne eivät peitä pohjoissaamen muotoja (lea = leahkit eikä luulajansaamen lea).
const COMMON_WORD = 50000;  // korpusfrekvenssi, jota yleisemmän sanan taivutusmuoto menee käännösten edelle

// Uudemman tietokannan rakenteet (export_web_data.py 2026-11-13: nob_items, *_form_alt, paradigms.ord). Tarkistetaan
// kerran; PWA:n välimuistissa voi vielä olla vanha tietokanta, jolloin käytetään vanhoja (hitaampia) kyselyjä.
const dbHas = {};
function hasTable(name) {
  if (!db) return false;  // ei vielä ladattu: ei myöskään tallenneta vastausta
  if (!(name in dbHas)) dbHas[name] = all("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?", [name]).length > 0;
  return dbHas[name];
}
let paradigmOrder = null;  // "p.ord" (WITHOUT ROWID -taulu) tai vanhassa tietokannassa "p.rowid"
function paradigmOrderBy() {
  if (paradigmOrder === null) paradigmOrder = all("PRAGMA table_info(paradigms)").some((c) => c.name === "ord") ? "p.ord" : "p.rowid";
  return paradigmOrder;
}
// Käännöslistan sanat yksitellen (fin_items, nob_items): rajaa trans_search-rivit indeksillä ennen LIKE-ehtoja, jolloin
// koko taulua (216 000 riviä) ei käydä läpi (sql.js noin 20 -> 0,2 ms). Ei pilkkua: sillä vanha tapa.
const itemsTableFor = (lang, q) => (q && !q.includes(",") && hasTable(`${lang}_items`) ? `${lang}_items` : null);

// Ihmistä tarkoittavien substantiivien merkintä (semantics.py) on vain uudemmassa tietokannassa
let humanColumn = null;
function hasHumanColumn() {
  if (humanColumn === null) humanColumn = all("PRAGMA table_info(dictionary)").some((c) => c.name === "human");
  return humanColumn;
}

// Käännöslistan osuma (q on koko lista, sen ensimmäinen tai jokin muu pilkulla erotettu sana). instr-esisuodatin on
// sama ehto kuin LIKE-ehdot (fold ja q ovat pienaakkosin) mutta nopeampi: trans_search käydään läpi 40 % nopeammin
// (sql.js 28 -> 16 ms). % ja _ ovat tavallisia merkkejä (ESCAPE, likeEsc), eivät LIKE-jokerimerkkejä (yötesti 2026-11-14:
// haku % palautti satunnaisia sanoja).
const likeEsc = (s) => s.replace(/[\\%_]/g, "\\$&");
const TRANS_MATCH = "(? OR instr(t.fold, ?)) AND (t.fold = ? OR t.fold LIKE ? ESCAPE '\\' OR t.fold LIKE ? ESCAPE '\\' OR t.fold LIKE ? ESCAPE '\\')";
const transMatchParams = (q) => { const e = likeEsc(q); return [0, q, q, `${e},%`, `%, ${e},%`, `%, ${e}`]; };

// Jokerihaku: * = mitä tahansa kirjaimia (myös ei yhtään), ? = yksi kirjain (á?bmogis -> álbmogis, *ortnega).
// Vain saamen perusmuodot ja taivutusmuodot; yksi rivi sanaa kohden (perusmuoto, jos se täsmää, muuten yleisin
// täsmäävä muoto), yleisin sana ensin. Vähintään kaksi kirjainta, ettei pelkkä * luettele koko sanakirjaa; *- tai
// ?-alkuisessa kuviossa kolme, koska se lukee koko taivutustaulun (yötesti 2026-11-21, OnePlus Nord: *a*a* 7,3 s).
const WILD_LIMIT = 100;
const wildMinLetters = (query) => (/^\s*[*?]/.test(query) ? 3 : 2);
const isWildcard = (query) => /[*?]/.test(query) && query.replace(/[*?\s]/g, "").length >= wildMinLetters(query);
function wildcardQuery(query) {
  const pat = fold(query.trim()).replace(/[[\]]/g, "");
  const cols = `id, sme_lemma, pos, subtype, freq, ${TRANS_COLS}${hasHumanColumn() ? ", human" : ""}, dial_same`;
  // Isolla alkava muoto (nimet) vain, jos kuvio alkaa kirjaimella: *- ja ?-alkuinen kuvio on sama isolla, ja toinen
  // GLOB samalle riville lukisi taulun turhaan kahdesti (yötesti 2026-11-18: OnePlus Nord *ortnega 2,7 s -> 1,6 s haussa)
  const cap = capitalize(pat), caps = cap !== pat;
  const rows = all(`SELECT d.${cols.split(", ").join(", d.")}, x.v AS wild FROM (
      SELECT word_id AS id, surface AS v FROM paradigms WHERE surface GLOB ?${caps ? " OR surface GLOB ?" : ""}
      UNION SELECT id, sme_lemma FROM dictionary WHERE lemma_fold GLOB ?) x JOIN dictionary d ON d.id = x.id
    ORDER BY d.freq DESC, d.id LIMIT 2000`, caps ? [pat, cap, pat] : [pat, pat]);
  const byId = new Map();
  for (const r of rows) {
    const prev = byId.get(r.id);
    if (!prev) byId.set(r.id, { ...r, rank: 1 });
    else if (fold(r.wild) === fold(r.sme_lemma)) prev.wild = r.wild;
  }
  return [...byId.values()].slice(0, WILD_LIMIT);
}

// *- tai ?-alkuinen kuvio ei voi käyttää hakemistoa ja lukee koko paradigms-taulun (1,5 milj. riviä): OnePlus Nordilla
// 2-7 s (yötesti 2026-11-18). Haku luetaan siksi paloina sanan id:n mukaan (pääavain word_id, ord) ja jokaisen palan
// välissä selain saa piirtää ja käyttäjä kirjoittaa: hakukenttää voi muokata, uusi haku peruu tämän ja tilarivi näyttää
// edistymisen. Tulos on sama kuin wildcardQuery:llä, paitsi että hyvin laajassa kuviossa näytetään aina 100 yleisintä
// sanaa (wildcardQuery: 2 000 yleisintä täsmäävää riviä ennen sanoittain yhdistämistä).
let searchRun = 0;
const WILD_CHUNK = 1000;  // sanaa palassa: noin 19 000 muotoa, OnePlus Nordilla ~27 ms
// Vuoro selaimelle ilman setTimeoutin 4 ms:n minimiä (MessageChannel); syöte ja piirto käsitellään palojen välissä
const wildChannel = new MessageChannel(), wildWaiting = [];
wildChannel.port1.onmessage = () => wildWaiting.shift()?.();
const isSlowWildcard = (query) => isWildcard(query) && /^\s*[*?]/.test(query);
function setSearchBusy(query, share) {
  const el = $("search-busy");
  if (query === null) { el.hidden = true; return; }
  el.querySelector(".search-busy-text").textContent = t("wildSearching", query);
  el.querySelector(".search-busy-bar").style.width = `${Math.round(share * 100)}%`;
  el.hidden = false;
}
// Jokerihaun osumien yleisyys (id -> freq) vain osuneille sanoille, paloina SQLiten muuttujarajan alla. Ennen luettiin
// koko sanaluettelo (79 838 riviä) ensimmäisellä jokerihaulla, mikä hidasti sitä natiivilla SQLitellä vanhassa
// puhelimessa (OnePlus Nord 1,1 s; sql-native-suunnitelma, vaihe 3)
function hitFreqs(ids) {
  const out = new Map();
  for (let i = 0; i < ids.length; i += SQL_IN_CHUNK) {
    const part = ids.slice(i, i + SQL_IN_CHUNK);
    for (const r of all(`SELECT id, freq FROM dictionary WHERE id IN (${part.map(() => "?").join(",")})`, part)) out.set(r.id, r.freq);
  }
  return out;
}
async function wildcardSearch(query, index, pushHistory, run) {
  const pat = fold(query.trim()).replace(/[[\]]/g, "");
  const yieldNow = () => new Promise((r) => { wildWaiting.push(r); wildChannel.port2.postMessage(0); });
  setSearchBusy(query, 0);
  await yieldNow();
  if (run !== searchRun) return;
  const hits = new Map();  // id -> pienin täsmäävä muoto
  const max = all("SELECT MAX(id) AS m FROM dictionary")[0].m;
  // Sanoittain jo SQLitessä (pääavaimen järjestys, ei lajittelua): laajassa kuviossa (*ii*) JS:ään tulee sana eikä joka muoto
  const st = db.prepare("SELECT word_id, MIN(surface) FROM paradigms WHERE word_id >= ? AND word_id < ? AND surface GLOB ? GROUP BY word_id");
  const lt = db.prepare("SELECT id, sme_lemma FROM dictionary WHERE id >= ? AND id < ? AND lemma_fold GLOB ?");  // perusmuoto voittaa
  try {
    // Palat kootaan noin 80 ms:n viipaleiksi ennen vuoroa selaimelle: liian tiheä vuorottelu (joka pala erikseen) lisäsi
    // OnePlus Nordilla piirtoja niin, että *ortnega kesti 3,6 s, vaikka itse luku vie 2,1 s
    let slice = performance.now();
    for (let lo = 0; lo <= max; lo += WILD_CHUNK) {
      st.bind([lo, lo + WILD_CHUNK, pat]);
      while (st.step()) {
        const [id, v] = st.get();
        hits.set(id, v);
      }
      st.reset();
      lt.bind([lo, lo + WILD_CHUNK, pat]);
      while (lt.step()) { const [id, v] = lt.get(); hits.set(id, v); }
      lt.reset();
      if (performance.now() - slice < 80) continue;
      setSearchBusy(query, (lo + WILD_CHUNK) / (max + 1));
      await yieldNow();
      if (run !== searchRun) return;
      slice = performance.now();
    }
  } finally { st.free(); lt.free(); }
  const wildFreq = hitFreqs([...hits.keys()]);
  const f = (id) => wildFreq.get(id) ?? -Infinity;
  const top = [...hits.keys()].sort((a, b) => f(b) - f(a) || a - b).slice(0, WILD_LIMIT);
  const cols = `id, sme_lemma, pos, subtype, freq, ${TRANS_COLS}${hasHumanColumn() ? ", human" : ""}, dial_same`;
  const rows = top.length ? all(`SELECT ${cols} FROM dictionary WHERE id IN (${top.map(() => "?").join(",")})`, top) : [];
  const byId = new Map(rows.map((r) => [r.id, r]));
  const results = top.filter((id) => byId.has(id)).map((id) => {
    const r = byId.get(id), v = hits.get(id);
    return { ...r, wild: fold(v) === fold(r.sme_lemma) ? r.sme_lemma : v, rank: 1 };
  });
  setSearchBusy(null);
  // Käyttäjä on voinut muokata kenttää haun aikana: hänen tekstinsä jää kenttään
  const typed = $("search").value;
  showSearch(query, results, index, pushHistory);
  if (typed !== query) { $("search").value = typed; syncSearchClear(); }
}

// Englannin taivutusmuodon mahdolliset perusmuodot haussa (dogs -> dog, cities -> city, running -> run, went -> go).
// Väärät ehdokkaat eivät haittaa: niillä ei ole osumia, ja osumat tulevat suorien osumien jälkeen.
const ENG_IRREGULAR = wordMap({ went: "go", gone: "go", was: "be", were: "be", been: "be", is: "be", are: "be", am: "be", did: "do", done: "do",
  had: "have", has: "have", saw: "see", seen: "see", ate: "eat", eaten: "eat", took: "take", taken: "take", gave: "give", given: "give",
  came: "come", made: "make", said: "say", got: "get", knew: "know", known: "know", thought: "think", found: "find", told: "tell",
  bought: "buy", brought: "bring", ran: "run", sat: "sit", stood: "stand", wrote: "write", written: "write", spoke: "speak",
  drank: "drink", swam: "swim", sang: "sing", slept: "sleep", left: "leave", felt: "feel", kept: "keep", met: "meet", paid: "pay",
  sold: "sell", taught: "teach", caught: "catch", fell: "fall", flew: "fly", froze: "freeze", frozen: "freeze", grew: "grow",
  hid: "hide", held: "hold", lost: "lose", rode: "ride", rose: "rise", shook: "shake", threw: "throw", woke: "wake", wore: "wear",
  won: "win", began: "begin", begun: "begin", broke: "break", broken: "break", chose: "choose", drove: "drive", fought: "fight",
  forgot: "forget", heard: "hear", led: "lead", meant: "mean", sent: "send", spent: "spend", understood: "understand",
  children: "child", men: "man", women: "woman", feet: "foot", teeth: "tooth", mice: "mouse", geese: "goose", people: "person",
  better: "good", best: "good", worse: "bad", worst: "bad", leaves: "leaf", wolves: "wolf", knives: "knife", wives: "wife",
  lives: "life", halves: "half", calves: "calf", shelves: "shelf", loaves: "loaf" });
// Englannin taivutettu hakusana -> varma muoto saamen muodon näyttämiseen (käyttäjä 09.12.: englanti samanveroiseksi; kuten
// norjassa vain varmat): houses = viesut (monikko), bigger = stuorit, biggest = stuorimus. Menneen ajan muotoa ei (saamessa
// persoona puuttuu tiedosta).
function engCellOf(q, base, pos) {
  if (!q || !base || q === base) return null;
  if (pos === "N" && (ENG_IRREGULAR[q] === base && /^(children|men|women|feet|teeth|mice|geese|people|leaves|wolves|knives|wives|lives|halves|calves|shelves|loaves)$/.test(q)
    || q === base + "s" || q === base + "es" || /ies$/.test(q) && base === q.slice(0, -3) + "y")) return "Pl";
  if (pos === "A" && (/^(better|worse)$/.test(q) || /(er|ier)$/.test(q) && !/(est)$/.test(q))) return "Comp";
  if (pos === "A" && (/^(best|worst)$/.test(q) || /est$/.test(q))) return "Superl";
  return null;
}
function samiTagOfEngCell(cell, pos) {
  if (pos === "N") return cell === "Pl" ? "Pl+Nom" : null;
  if (pos === "A") return cell === "Comp" || cell === "Superl" ? `${cell}+Sg+Nom` : null;
  return null;
}
function engBasesOf(q) {
  if (!q || q.includes(" ")) return [];
  const out = new Set();
  if (ENG_IRREGULAR[q]) out.add(ENG_IRREGULAR[q]);
  // Yksiselitteinen epäsäännöllinen muoto: ei pätkimistä (better = good, ei bet = veahtat; yötyö 10.12.)
  if (/^(better|best|worse|worst|children|men|women|feet|teeth|mice|geese|people|went|ate|eaten|came|thought|bought|brought|caught|taught|spoke|drank|swam|sang|knew|known)$/.test(q)) return [...out];
  const cut = (suf, add = "") => { if (q.length > suf.length + 2 && q.endsWith(suf)) out.add(q.slice(0, -suf.length) + add); };
  cut("ies", "y"); cut("es"); cut("s"); cut("ied", "y"); cut("ed"); cut("ed", "e"); cut("ing"); cut("ing", "e");
  cut("er"); cut("est"); cut("ier", "y"); cut("iest", "y"); cut("ly");
  // Kaksinkertainen loppukonsonantti (running -> run, stopped -> stop, bigger -> big)
  for (const suf of ["ing", "ed", "er", "est"]) {
    const m = q.endsWith(suf) && q.slice(0, -suf.length).match(/^(.*[aeiou])([bdgklmnprt])\2$/);
    if (m) out.add(m[1] + m[2]);
  }
  out.delete(q);
  return [...out].filter((b) => b.length >= 2);
}

// Koltan sana ilman erikoismerkkejä (export_web_data.py: sms_plain): haku koltaksi tavallisella näppäimistöllä
const SMS_PLAIN = { "õ": "o", "ǩ": "k", "ǥ": "g", "ʒ": "z", "ǯ": "z", "â": "a", "đ": "d", "š": "s", "č": "c", "ž": "z", "ŋ": "n" };
const smsPlain = (s) => (s || "").toLowerCase().replace(/[ʹ'’ʼ]/g, "").replace(/[õǩǥʒǯâđščžŋ]/g, (c) => SMS_PLAIN[c]);

// Testiversioiden oletukset (käyttäjä 2026-11-22), kerran per versiokanava ja oletussarja (satni-channel-defaults):
// DEV: kaikki kokeelliset päälle. BETA: uudet ominaisuudet päälle ja kerran ilmoitus; testaaja voi kytkeä ne pois,
// eikä niitä kytketä uudelleen. Julkaistussa versiossa ei mitään.
const CHANNEL_DEFAULTS = "v1";
// Myöhemmin lisätyt ominaisuudet: kytketään päälle kerran myös testaajille, joilla v1 on jo käytetty (satni-channel-features)
// Sanaparit, taivutusmuotojen käännökset ja suomennosehdotukset päälle DEVissä ja BETAssa (käyttäjä 07.12.); DEVissä
// myös kaikki kielet ja asetukset, ml. valokuvahaun inari ja koltta sekä inari kuvan käännöskielenä (devAll)
const CHANNEL_FEATURES = { deuMt: ["DEV", "BETA"], pair: ["DEV", "BETA"], kg: ["DEV", "BETA"], tableTr: ["DEV", "BETA"],
  pivotFin: ["DEV", "BETA"], devAll: ["DEV"] };
const CHANNEL_SPECIAL = {
  devAll() {
    settings.exp = { ...settings.exp, ...Object.fromEntries(Object.keys(DEFAULT_SETTINGS.exp).map((k) => [k, true])) };
    settings.extraLangs = [...new Set([...settings.extraLangs, ...Object.keys(LANGUAGES).filter((l) => !LANGUAGES[l].main)])];
    settings.skolt = true; settings.skoltViaSme = true; settings.gameSmn = true;
    settings.ocrLangs = [...new Set([...settings.ocrLangs, "smn", "sms"])];
    settings.ocrTargets = [...new Set([...settings.ocrTargets, "fin", "nob", "sme", "smn"])];
  },
};
function applyChannelFeatures(tag) {
  let seen = [];
  try { seen = JSON.parse(localStorage.getItem("satni-channel-features") || "[]"); } catch (e) { return false; }
  if (!Array.isArray(seen)) seen = [];
  const add = Object.keys(CHANNEL_FEATURES).filter((f) => CHANNEL_FEATURES[f].includes(tag) && !seen.includes(f));
  if (!add.length) return false;
  for (const f of add) {
    if (CHANNEL_SPECIAL[f]) CHANNEL_SPECIAL[f]();
    else settings.exp = { ...settings.exp, [f]: true };
  }
  try { localStorage.setItem("satni-channel-features", JSON.stringify([...seen, ...add])); } catch (e) { /* yksityinen tila */ }
  saveSettings();
  return tag === "BETA";
}
function applyChannelDefaults() {
  const tag = channelTag(window.SATNI_VERSION);
  if (!tag) return false;
  let done = null;
  try { done = localStorage.getItem("satni-channel-defaults"); } catch (e) { return false; }
  if (done === tag + "-" + CHANNEL_DEFAULTS) return applyChannelFeatures(tag);
  const addLang = (l) => { if (!settings.extraLangs.includes(l)) settings.extraLangs = [...settings.extraLangs, l]; };
  if (tag === "DEV") {
    settings.exp = { ...settings.exp, ocr: true, lause: true, tableTr: true, apertium: true, pivotFin: true, engMt: true, spaMt: true };
    ["eng", "smn", "smj", "sma", "spa"].forEach(addLang);
    settings.skolt = true; settings.skoltViaSme = true; settings.gameSmn = true;
  } else {
    settings.exp = { ...settings.exp, pivotFin: true, engMt: true, spaMt: true };
    addLang("eng"); addLang("spa");
    settings.skolt = true; settings.skoltViaSme = true;
  }
  try {
    localStorage.setItem("satni-channel-defaults", tag + "-" + CHANNEL_DEFAULTS);
    // Ilmoitus odottaa, kunnes se on näytetty (BETA-testi 16.12.: uudelleenlataus ennen kielen valintaa ohitti sen)
    if (tag === "BETA") localStorage.setItem("satni-channel-notice", "1");
  } catch (e) { /* yksityinen tila */ }
  saveSettings();
  applyChannelFeatures(tag);
  return tag === "BETA";
}
function channelNoticePending() { try { return localStorage.getItem("satni-channel-notice") === "1"; } catch (e) { return false; } }
function showChannelNotice() {
  // Jaettu lista, harjoitus tai peli voi avautua samalla hetkellä (ensikäynnistys linkistä): BETA-ilmoitus odottaa,
  // kunnes muut ikkunat on suljettu, eikä peitä vastaanottoa (käyttäjä 10.12.)
  const other = [...document.querySelectorAll("dialog[open]")].find((d) => d.id !== "exp-dlg");
  if (other) { other.addEventListener("close", () => setTimeout(showChannelNotice, 400), { once: true }); return; }
  if ($("exp-dlg").open) return;
  try { localStorage.removeItem("satni-channel-notice"); } catch (e) { /* yksityinen tila */ }
  $("exp-dlg-title").textContent = t("betaOnTitle");
  $("exp-dlg-body").innerHTML = t("betaOnBody");
  $("exp-cancel").hidden = true;
  const ok = $("exp-ok"), label = ok.textContent;
  ok.textContent = t("betaOnOk");
  $("exp-dlg").addEventListener("close", () => { $("exp-cancel").hidden = false; ok.textContent = label; }, { once: true });
  $("exp-dlg").showModal();
}

// Versiokanava versionimestä: 1.1.0-dev.42 (DEV), 1.1.0-beta.3 (BETA, GitHubin pre-release); vanhat 1.0.0.1-DEV ja -BETA myös
// Androidin DEV lisää perään koontinumeron ("1.1.0-dev.20 · 2026112215"), joten kanava voi olla myös ennen " · "
const channelTag = (v) => { const m = /-(dev|beta)(?:\.\d+)?(?=\s|$)/i.exec(v || ""); return m ? m[1].toUpperCase() : null; };

// Epänormatiiviset kirjoitusasut (käyttäjä 07.12., ihmisten kirjoittamista teksteistä tarkistettu): kun haulla ei löydy
// mitään, haetaan normatiivisella asulla. komiššuvdna (Čálliid Lágádus, kommentti) ja komišuvdna (sdtsk.fi,
// samediggi.fi 2025) = kommišuvdna (GiellaLT, sanakirja), myös yhdyssanoissa (soabadankomiššuvnna).
const SME_SPELL = [[/komiššuv/g, "kommišuv"], [/komišuv/g, "kommišuv"], [/Komiššuv/g, "Kommišuv"], [/Komišuv/g, "Kommišuv"]];
const smeSpellNormal = (s) => SME_SPELL.reduce((o, [re, to]) => o.replace(re, to), s);
function queryDatabase(query) {
  const rows = queryDatabaseRaw(query);
  if (isWildcard(query)) return rows;
  // Vain alkuosaosumia (bat = batnit, bataljovdna): puuttuvan å/æ/ø/ä/ö:n muunnelma, jolla on oikea osuma, ensin
  // (käyttäjä 11.12.: bat ei koskaan tarjonnut båt-sanaa)
  // Myös englannin lisäkielen osuma on heikko (bat = flaggermus englanniksi; norjaksi tarkoitettu båt)
  if (rows.length && rows.every((r) => r.rank >= PREFIX_RANK || r.extraLang) && ["fin", "nob"].includes(settings.lang)) {
    for (const v of letterVariantsWithHits(uiLetterVariants(query, settings.lang).filter((x) => /[äöåæø]/i.test(x)), settings.lang)) {
      const r = queryDatabaseRaw(v).filter((x) => x.rank < PREFIX_RANK);
      if (r.length) return [...r.map((x) => ({ ...x, spellFix: v })), ...rows];
    }
  }
  if (rows.length) return rows;
  const norm = smeSpellNormal(String(query));
  const fixed = norm !== query ? queryDatabaseRaw(norm).map((r) => ({ ...r, spellFix: norm })) : rows;
  if (fixed.length) return fixed;
  const li = listIndexRows(query);
  if (li.length) return li;
  // Tavuviivoin kirjoitettu yhdyssana (guovtte-olbmo-beavddi = guovtteolbmobeavddi; puhelintesti 14.12.: ei osumia)
  const unhy = String(query).replace(/(?<=\p{L})-(?=\p{L})/gu, "");
  if (unhy !== String(query) && !/\s/.test(unhy)) { const r = queryDatabase(unhy); if (r.length) return r.map((x) => ({ ...x, spellFix: x.spellFix || unhy })); }
  // Artikkeli tai infinitiivin merkki alussa (the dog, å spise, an apple): haku ilman sitä (yötyö 09.12.: ei löytynyt mitään,
  // vaikka "to eat" ja "dog" löytyivät)
  const strip = { eng: /^(the|a|an|to)\s+(?=\S)/i, nob: /^(å|aa?|en|ei|et)\s+(?=\S)/i }[settings.lang];
  const bare = strip && String(query).trim().replace(strip, "");
  if (bare && bare !== String(query).trim() && !/\s/.test(bare)) { const r = queryDatabaseRaw(bare); if (r.length) return r.map((x) => ({ ...x, spellFix: bare })); }
  // Englanniksi saamelaisyhteiskunnan termit käsin tehdyn norjan vastineen kautta (reindeer herding = reindrift = boazodoallu)
  const nbTerm = settings.lang === "eng" && typeof ENL_NB_TERMS !== "undefined" && ENL_NB_TERMS[fold(String(query).trim())];
  if (nbTerm) { const keep = settings.lang; try { settings.lang = "nob"; return queryDatabaseRaw(nbTerm).slice(0, 3).map((x) => ({ ...x, spellFix: nbTerm })); } finally { settings.lang = keep; } }
  // Puuttuvat ä/ö/å/æ/ø ja tekstintunnistuksen sekaannukset (paiva = päivä, bjorn = bjørn, rnaito = maito, Iumi = lumi,
  // rivinvaihdon kirja- = kirja): ensimmäinen muunnelma, joka löytyy (yötyö 09.12.)
  for (const v of letterVariantsWithHits(uiLetterVariants(query, settings.lang), settings.lang)) { const r = queryDatabaseRaw(v); if (r.length) return r.map((x) => ({ ...x, spellFix: v })); }
  return [];
}
// Muunnelmat, joilla voi olla käännös- tai taivutusmuoto-osuma (puhelintesti 18.12.: osumaton suomen/norjan haku
// jumitti Androidissa 5–9 s, koska jokainen enintään 16 muunnelmasta teki ~14 natiivikyselyä). Kaikki muunnelmat
// tarkistetaan yhdellä käännöskyselyllä ja yhdellä muotokyselyllä; vain mahdolliset haetaan kokonaan. Saamen sanat
// (lemma, muodot) eivät sisällä ä/ö/å/æ/ø-muunnelmia, ja omistusliitteen tulkinta (aitini -> äitini) jää pois.
// Kuvan sanoissa (uiRows, B170-004): sama käännöstarkistus muistista. Yksi kysely hakee kielen kaikki fold-arvot, ja
// joukkoon tulee jokainen v, jolle ehto f === v || f.startsWith(v + ",") || f.includes(", " + v + ",") ||
// f.endsWith(", " + v) pätee jollain rivillä: koko f, f:n alku jokaiseen pilkkuun asti, ja jokaisen ", "-kohdan jälkeinen
// osa loppuun ja jokaiseen seuraavaan pilkkuun asti. Tulos sama kuin LIKE-kyselyllä, joka kävi koko kielen rivit läpi
// jokaisella sanalla (suomenkielinen Yle-kuva: 484 kyselyä, puhelimissa 50–240 s jumissa).
let tsKeysOn = false, tsKeysDb = null;
const tsKeysCache = new Map();
function tsKeys(lang) {
  if (tsKeysDb !== db) { tsKeysCache.clear(); tsKeysDb = db; }
  if (!tsKeysCache.has(lang)) {
    const keys = new Set();
    for (const { fold: f } of allRaw("SELECT t.fold FROM trans_search t WHERE t.lang = ? AND t.rowid BETWEEN ? AND ?", [lang, ...tsRange(lang)])) {
      if (!f) continue;
      keys.add(f);
      for (let i = f.indexOf(","); i >= 0; i = f.indexOf(",", i + 1)) keys.add(f.slice(0, i));
      for (let p = f.indexOf(", "); p >= 0; p = f.indexOf(", ", p + 1)) {
        const st = p + 2;
        keys.add(f.slice(st));
        for (let j = f.indexOf(",", st); j >= 0; j = f.indexOf(",", j + 1)) keys.add(f.slice(st, j));
      }
    }
    tsKeysCache.set(lang, keys);
  }
  return tsKeysCache.get(lang);
}
function letterVariantsWithHits(vs, lang) {
  if (!vs.length || !["fin", "nob"].includes(lang)) return vs;
  // Ehdokkaat: muunnelma ja suomessa myös ilman omistusliitettä (aitini -> äitini -> äiti, kodissani -> kodissa)
  const cand = [];
  vs.forEach((v, i) => {
    const w = v.trim().toLowerCase();
    cand.push([i, w]);
    const st = lang === "fin" && w.replace(/(ni|si|mme|nne|nsa|nsä|an|än|en|in|on|un|yn|ön)$/, "");
    if (st && st !== w && st.length > 1) cand.push([i, st]);
  });
  const hit = new Set();
  try {
    const fv = cand.map(([, w]) => fold(w));
    const keys = tsKeysOn ? tsKeys(lang) : null;
    if (keys) fv.forEach((v, k) => { if (keys.has(v)) hit.add(cand[k][0]); });
    else {
    const conds = fv.map(() => "(t.fold = ? OR t.fold LIKE ? ESCAPE '\\' OR t.fold LIKE ? ESCAPE '\\' OR t.fold LIKE ? ESCAPE '\\')");
    const rows = all(`SELECT DISTINCT t.fold FROM trans_search t WHERE t.lang = ? AND t.rowid BETWEEN ? AND ? AND (${conds.join(" OR ")})`,
      [lang, ...tsRange(lang), ...fv.flatMap((v) => [v, `${likeEsc(v)},%`, `%, ${likeEsc(v)},%`, `%, ${likeEsc(v)}`])]);
    for (const { fold: f } of rows) fv.forEach((v, k) => {
      if (f === v || f.startsWith(v + ",") || f.includes(", " + v + ",") || f.endsWith(", " + v)) hit.add(cand[k][0]);
    });
    }
    // Saamen hakusana tai sen alku (päiv -> Päivi): indeksoitu väli
    const lv = vs.map((v) => fold(v.trim()));
    const lrows = all(`SELECT lemma_fold FROM dictionary WHERE ${lv.map(() => "(lemma_fold >= ? AND lemma_fold < ?)").join(" OR ")} LIMIT 200`,
      lv.flatMap((v) => [v, v + "\uffff"]));
    for (const { lemma_fold: f } of lrows) lv.forEach((v, i) => { if (f && f.startsWith(v)) hit.add(i); });
  } catch (e) { return vs; }
  try {
    if (FORM_PHRASES[lang]) {
      const words = cand.map(([, w]) => w);
      const caps = words.map((w) => w.charAt(0).toUpperCase() + w.slice(1));
      const alt = hasTable(`${lang}_form_alt`);
      const part = words.map(() => alt ? "(((word >= ? AND word < ?) OR (word >= ? AND word < ?)) AND (instr(forms, ?) OR instr(forms, ?)))" : "(instr(forms, ?) OR instr(forms, ?))");
      const params = words.flatMap((w, k) => {
        const p = w.slice(0, 2), P = p.charAt(0).toUpperCase() + p.slice(1);
        return alt ? [p, p + "\uffff", P, P + "\uffff", w, caps[k]] : [w, caps[k]];
      });
      let rows = all(`SELECT forms FROM ${lang}_forms WHERE ${part.join(" OR ")}`, params);
      if (alt) rows = rows.concat(all(`SELECT f.forms FROM ${lang}_form_alt a JOIN ${lang}_forms f ON f.word = a.word AND f.pos = a.pos
        WHERE a.form IN (${words.map(() => "?").join(", ")})`, words));
      const forms = new Set();
      for (const r of rows) for (const cell of r.forms.split(";")) { const v = cell.split("=")[1]; if (v) for (const f of v.split("/")) forms.add(f); }
      words.forEach((w, k) => { if (forms.has(w) || forms.has(caps[k])) hit.add(cand[k][0]); });
    }
    if (lang === "fin") for (const [i, w] of cand) if (FIN_PRONOUN_FORMS.some((fi) => Object.values(fi).includes(w))) hit.add(i);
  } catch (e) { return vs; }
  return vs.filter((v, i) => hit.has(i));
}
function uiLetterVariants(q, lang) {
  const w = String(q || "").trim();
  if (!["fin", "nob", "eng"].includes(lang) || !w || w.length < 3 || /[*?]/.test(w) || w.split(/\s+/).length > 1) return [];
  const out = [], add = (x) => { if (x && x !== w && x.length > 1 && !out.includes(x)) out.push(x); };
  add(w.replace(/[-\u2010]+$/, ""));
  add(w.replace(/rn/g, "m"));
  add(w.replace(/^I(?=\p{Ll})/u, "l").replace(/(?<=\p{Ll})I(?=\p{Ll})/gu, "l"));
  add(w.replace(/(?<=\p{L})0(?=\p{L})/gu, "o").replace(/(?<=\p{L})1(?=\p{L})/gu, "l"));
  const each = (from, to) => { for (let i = w.indexOf(from); i >= 0; i = w.indexOf(from, i + 1)) add(w.slice(0, i) + to + w.slice(i + from.length)); };
  if (lang === "fin" && !/[äöå]/i.test(w)) {
    add(w.replace(/a/g, "ä")); add(w.replace(/o/g, "ö")); add(w.replace(/a/g, "ä").replace(/o/g, "ö")); add(w.replace(/a/g, "ä").replace(/o/g, "ö").replace(/u/g, "y"));
    each("a", "ä"); each("o", "ö");
  }
  if (lang === "nob" && !/[æøå]/i.test(w)) {
    add(w.replace(/ae/g, "æ")); add(w.replace(/oe/g, "ø")); add(w.replace(/aa/g, "å"));
    each("o", "ø"); each("a", "å"); each("a", "æ");
  }
  return out.slice(0, 16);
}

// Valmiiden sanastojen käsin tarkistetut käännökset hakuna, kun sanakirjasta ei löydy mitään (yötyö 09.12.: englanniksi
// 160/809 sanaston sanaa ei löytynyt lainkaan, esim. February, noon, sledge; suomeksi graavilohi, joulukinkku)
let listIndex = null;
function buildListIndex() {
  if (listIndex) return listIndex;
  if (typeof sanastot === "undefined" || !sanastot) return null;
  listIndex = { fin: new Map(), nob: new Map(), eng: new Map(), byId: new Map() };
  const put = (m, key, id) => { if (!key) return; const a = m.get(key) || []; if (!a.includes(id)) a.push(id); m.set(key, a); };
  for (const l of sanastot) for (const r of l.rows || []) for (const s of r.sme || []) {
    if (!s || s.id == null) continue;
    for (const [k, lang] of [["fi", "fin"], ["nb", "nob"], ["en", "eng"]]) {
      const txt = s[k] || r[k]?.[0];
      if (!txt) continue;
      for (const raw of splitList(txt)) {
        const item = raw.replace(/\([^)]*\)/g, " ").replace(/[?!.]+$/, "").replace(/\s+/g, " ").trim();
        if (!item || item.includes("·")) continue;  // pronominitaulukoiden "minä · minun" ei ole hakusana
        put(listIndex[lang], fold(item), s.id);
        const b = listIndex.byId.get(s.id) || {};
        (b[lang] ||= []).includes(item) || b[lang].push(item);
        listIndex.byId.set(s.id, b);
        const m = item.match(/^(to|å)\s+(.+)$/i);  // to ski -> ski, å gå -> gå
        if (m) put(listIndex[lang], fold(m[2]), s.id);
      }
    }
  }
  return listIndex;
}
// Sanastojen ilmaukset, joilla ei ole sanakirjan sanaa (Mo manná?, Buorit juovllat!, esimerkkilauseet): haku löytää ne
// kaikilla kielillä ja näyttää ilmauskortin "ei osumia" -viestin sijaan (how are you, god jul, hyvää syntymäpäivää; 09.12.)
let phraseIndex = null;
function buildPhraseIndex() {
  if (phraseIndex) return phraseIndex;
  if (typeof sanastot === "undefined" || !sanastot) return null;
  phraseIndex = { fin: new Map(), nob: new Map(), eng: new Map(), sme: new Map() };
  const clean = (x) => fold(String(x || "").replace(/\([^)]*\)/g, " ").replace(/[?!.…]+/g, " ").replace(/\s+/g, " ").trim());
  const add = (item) => {
    for (const [k, lang] of [["fi", "fin"], ["nb", "nob"], ["en", "eng"]]) for (const raw of splitList(item[k] || "")) {
      const key = clean(raw); if (key && !phraseIndex[lang].has(key)) phraseIndex[lang].set(key, item);
    }
    const ks = clean(item.sme); if (ks && !phraseIndex.sme.has(ks)) phraseIndex.sme.set(ks, item);
  };
  for (const l of sanastot) for (const r of l.rows || []) {
    for (const x of r.sme || []) if (x && x.id == null && x.w?.[0] && !/…/.test(x.w[0])) add({ sme: x.w[0], fi: x.fi, nb: x.nb, en: x.en, note: r.note, reply: r.reply, list: l });
    if (r.ex?.sme) add({ ...r.ex, list: l });
  }
  return phraseIndex;
}
// Koko lause sanastojen tarkistettuna ilmauksena (Merry Christmas = Buorit juovllat!): Lauseen norjan ja englannin kone
// käyttää tätä ennen sanoittaista käännöstä (yötyö 09.12.). Palauttaa saamenkielisen ilmauksen ilman loppumerkkiä tai null.
function listPhraseSme(text, lang) {
  const idx = buildPhraseIndex();
  if (!idx || !idx[lang]) return null;
  const hit = idx[lang].get(fold(String(text || "").replace(/[?!.…]+/g, " ").replace(/\s+/g, " ").trim()));
  return hit ? String(hit.sme).replace(/[.!?…]+$/, "") : null;
}
function renderPhraseCard(query) {
  let line = $("phrase-line");
  if (line) line.hidden = true;
  const idx = buildPhraseIndex();
  if (!idx) { if (typeof loadSanastot === "function") loadSanastot().then(() => { if (state.query === query && !state.results.length && buildPhraseIndex()) renderPhraseCard(query); }).catch(() => {}); return false; }
  const key = fold(String(query).replace(/[?!.…]+/g, " ").replace(/\s+/g, " ").trim());
  const lk = { fin: "fi", nob: "nb", eng: "en" }[settings.lang] || ({ nb: "nb", en: "en" }[settings.uiLang] || "fi");
  const hit = idx[settings.lang]?.get(key) || idx.sme.get(key) || idx.fin.get(key) || idx.nob.get(key) || idx.eng.get(key);
  if (!hit) return false;
  if (!line) { line = document.createElement("div"); line.id = "phrase-line"; line.className = "phrase-line"; $("trans-box").after(line); }
  $("lemma").textContent = hit.sme;
  $("lemma").dataset.copy = hit.sme;
  $("translation").textContent = hit[lk] || hit.fi || "";
  $("trans-box").classList.remove("plain");
  $("missing-line").hidden = true;
  $("px-offer").hidden = true;
  if ($("pair-card")) $("pair-card").hidden = true;
  if ($("search-parts")) $("search-parts").hidden = true;
  const ul = { fi: "fi", nb: "nb", en: "en" }[{ fin: "fi", nob: "nb", eng: "en" }[settings.uiLang] || settings.uiLang] || "fi";
  const note = hit.note?.[ul] || hit.note?.fi, rep = hit.reply?.w?.[0];
  line.innerHTML = (note ? `<p class="muted small">${esc(note)}</p>` : "") +
    (rep ? `<p class="small"><span aria-hidden="true">↳</span> <b>${esc(rep)}</b>${hit.reply[lk] ? " – " + esc(hit.reply[lk]) : ""}</p>` : "") +
    `<p class="small">${esc(t("inLists"))} <a href="#/sanasto/${encodeURIComponent(hit.list.id)}">${esc(hit.list.title?.[ul] || hit.list.title?.fi || hit.list.id)} ›</a></p>`;
  line.hidden = false;
  return true;
}
function listIndexRows(query) {
  const idx = buildListIndex();
  if (!idx) { if (typeof loadSanastot === "function") loadSanastot().catch(() => {}); return []; }
  const ids = idx[settings.lang]?.get(fold(String(query).trim().replace(/[?!.]+$/, "")));
  if (!ids?.length) return [];
  const cols = `id, sme_lemma, pos, subtype, freq, ${TRANS_COLS}${hasHumanColumn() ? ", human" : ""}`;
  return all(`SELECT ${cols} FROM dictionary WHERE id IN (${ids.map(() => "?").join(",")})`, ids).map((r) => ({ ...r, rank: 2.5, fromList: true }));
}
// Vain saamen osumat (kuvan ja Lauseen saamenkielinen teksti, sami() alla): käännöskielten haut ohitetaan, koska niiden
// osumat (arvot 4.2–6.8) suodatetaan pois joka tapauksessa (SAMI_RANKS). Pitkä tuntematon yhdyssana teki niitä
// kymmeniä kertoja kirjoitusmuunnelmineen (juovlaskeaŋkaruđain 764 ms PC:llä, OnePlus ~6 s; käyttäjä 11.12.)
let qdbSamiOnly = false, qdbSamiFast = true;  // qdbSamiFast: vertailutestin kytkin
function queryDatabaseRaw(query) {
  if (isWildcard(query)) {
    const w = wildcardQuery(query);
    // Liitetty kysymys (Boađátgo?, Leago?): loppu-? ei ollut jokeri, jos sillä ei löydy mitään (testi 2026-11-28)
    const plain = query.replace(/\s*\?+\s*$/, "");
    if (!w.length && plain !== query && !/[*?]/.test(plain) && plain) return queryDatabase(plain);
    return w;
  }
  const q = fold(query.trim());
  const found = new Map();
  const add = (row, rank) => {
    const prev = found.get(row.id);
    // Parempi osuma (esim. sanaston rivi 2.5) säilyttää aiemman osuman muototiedon (testi 10.12.: äitini = eadni, ≈ eadnán puuttui)
    if (!prev || rank < prev.rank) found.set(row.id, { ...(prev?.via && !row.via ? { via: prev.via } : {}), ...row, rank });
  };
  const cols = `id, sme_lemma, pos, subtype, freq, ${TRANS_COLS}${hasHumanColumn() ? ", human" : ""}`;
  const searchLang = settings.lang;

  // 1 = saamen perusmuoto; 6 = isolla kirjoitettu erisnimi, joka osui vain kirjainkoosta riippumatta.
  // Perusmuoto ilman käännöstä valitulla kielellä 5.5: ensin sana, jonka taivutusmuoto haku on
  // (mas: vain dict-sme-nob:ssa omana sananaan, suomeksi ensin mii "mikä", jonka paikallissija mas on)
  const col = LANGUAGES[settings.lang].col;
  const exactIds = new Set();  // tarkka saamen hakusana (järjestys alla: ennen toisten sanojen taivutusmuotoja)
  for (const r of all(`SELECT ${cols}, dial_same, dialect FROM dictionary WHERE lemma_fold = ? OR variant_fold = ?`, [q, q])) {
    const first = r.sme_lemma.charAt(0);
    // Persoonapronominin muoto omana hakusanana (munnje = til meg): perussanan kortti taulukkoineen ensin kaikilla
    // kielillä, kuten suomeksi, jossa muodolla ei ole omaa käännöstä (testi 17.12. S13). Muut muodot (geasa) ennallaan.
    const persForm = r.pos === "Pron" && r[col] && hasTable("form_of") &&
      all("SELECT d.sme_lemma FROM form_of f JOIN dictionary d ON d.id = f.base_id WHERE f.word_id = ?", [r.id]).some((b) => PERS_PRONOUNS[b.sme_lemma]);
    const rank = r.sme_lemma !== query.trim() && first !== first.toLowerCase() ? 6 : r[col] && !persForm ? 1 : 5.5;
    add(r, rank);
    if (rank === 5.5 && r.pos !== "Pron") exactIds.add(r.id);  // pronominien muodot menevät ristiin (goappát = goabbá Pl+Nom "kummat")
  }
  // 1.5 = käänteisen sanakirjan (dict-fin-sme, dict-nob-sme) hakusana, sen ensisijainen saamennos ensin;
  // 2 = ainoa käännös, 3 = ensimmäinen käännös, 4 = jokin muu
  const items = itemsTableFor(searchLang, q);
  const revHits = [];  // käänteisen sanakirjan rivit tälle hakusanalle (nr >= 0), järjestyksen tarkistusta varten
  const directOnly = new Set(), directFirst = new Set();  // saamen sanan oma käännös on vain / alkaa hakusanalla
  for (const r of all(
    `SELECT d.${cols.split(", ").join(", d.")}, t.fold, t.lang, t.nr FROM trans_search t JOIN dictionary d ON d.id = t.word_id
     WHERE t.lang = ? ${items ? `AND t.word_id IN (SELECT word_id FROM ${items} WHERE item = ?)` : ""} AND ${TRANS_MATCH}
     ORDER BY t.rowid`,
    [searchLang, ...(items ? [q] : []), ...transMatchParams(q)]
  )) {
    // nr -1 = johdettu suomennos (der_fin.py: váralašvuohta ≈ vaarallisuus): sanakirjan omien käännösten jälkeen
    add(r, r.nr === -1 ? 4.2 : r.nr !== null ? (r.fold === q ? 1.5 + Math.min(r.nr, 9) / 100 : 4)
      : r.fold === q ? 2 : r.fold.startsWith(`${q},`) ? 3 : 4);
    if (r.nr !== null && r.nr >= 0 && r.fold === q) revHits.push(r);
    if (r.nr === null && r.fold === q) directOnly.add(r.id);
    if (r.nr === null && (r.fold === q || r.fold.startsWith(`${q},`))) directFirst.add(r.id);
  }
  // Käänteisen sanakirjan ensimmäinen sana ei aina ole hakusanan perusmerkitys (käyttäjä 2026-11-27: tehdä = bargat
  // "työskennellä, tehdä työtä" ennen dahkat "tehdä"). Ensin nostetaan sana, jonka ainoa oma käännös on juuri
  // hakusana, jos käänteisen sanakirjan ensimmäisen sanan oma käännös ei ala hakusanalla ja nostettava on korpuksessa
  // vähintään puolet niin yleinen. Vain molemmat ihmisten tekemät sanakirjat; 50 suomen hakusanaa vaihtuu (hän = son,
  // aika = áigi, ensimmäinen = vuosttaš), muut säilyttävät käänteisen sanakirjan järjestyksen.
  if (revHits.length > 1) {
    revHits.sort((a, b) => a.nr - b.nr || (b.freq || 0) - (a.freq || 0));
    const top = revHits[0];
    if (top.freq && !directFirst.has(top.id)) {
      const lift = revHits.slice(1).find((r) => directOnly.has(r.id) && r.freq && r.freq >= top.freq / 2);
      if (lift && found.get(lift.id).rank > 1.49) found.get(lift.id).rank = 1.49;
    }
  }
  // Englanti (2026-11-21): taivutettu hakusana perusmuotoon (dogs -> dog, went -> go) sanakirjan englannista, ja
  // konekäännetty englanti (kokeellinen, trans_search lang = engmt) vasta sanakirjan omien käännösten jälkeen
  // Kielen rivit rowid-välillä (tsRange): taulussa ei ole lang-indeksiä, joten ilman sitä jokainen haku kävi koko
  // trans_search-taulun läpi (~350 000 riviä; suomen haku 17 ms -> alle 1 ms, yötesti 01.12.)
  const mtSel = `SELECT d.${cols.split(", ").join(", d.")}, t.fold FROM trans_search t JOIN dictionary d ON d.id = t.word_id
       WHERE t.lang = ? AND t.rowid BETWEEN ? AND ? AND ${TRANS_MATCH} ORDER BY t.rowid`;
  const mtParams = (lang, b) => [lang, ...tsRange(lang), ...transMatchParams(b)];
  if (searchLang === "eng" && !qdbSamiOnly) {
    const bases = engBasesOf(q);
    for (const b of bases) for (const r of all(mtSel, mtParams("eng", b))) { const cell = engCellOf(q, b, (r.pos || "").toUpperCase()); add(cell ? { ...r, via: { base: b, cell } } : r, r.fold === b ? 4.5 : 4.55); }
    if (hasTable("eng_mt")) {
      for (const b of [q, ...bases]) for (const r of all(mtSel, mtParams("engmt", b))) if (engMtOf(r.id)) add(r, (r.fold === b ? 4.6 : 4.65) + (b === q ? 0 : 0.02));
    }
  }
  // Suomennosehdotukset hakuun (kokeellinen, fin_mt): sanakirjan omien suomennosten jälkeen
  // 3+ reittiä aina (käyttäjä 2026-11-30: päällä, merkittynä), kahden reitin vain kytkimellä
  if (searchLang === "fin" && hasTable("fin_mt") && !qdbSamiOnly) {
    for (const r of all(mtSel, mtParams("finmt", q))) if (finMtOf(r.id)) add(r, r.fold === q ? 4.6 : 4.65);
  }
  // Norjannosehdotukset hakuun (kokeellinen, nob_mt, 3+ reittiä; käyttäjä 2026-11-30) sanakirjan omien jälkeen
  if (searchLang === "nob" && hasTable("nob_mt") && !qdbSamiOnly) {
    for (const r of all(mtSel, mtParams("nobmt", q))) if (nobMtOf(r.id)) add(r, r.fold === q ? 4.6 : 4.65);
  }
  // 5 = taivutusmuoto (manan -> mannat); hyvin yleisen sanan muoto 1.2 eli käännösten edelle
  // (lei = leahkit eikä norjan "lei", mus = mun eikä norjan "mus")
  // Myös kirjoitettu asu sellaisenaan: lyhenteellä alkavan yhdyssanan muodot (PP-bálvalusat, TV-fálaldaga)
  const forms = [q, capitalize(q), nordic(q), capitalize(nordic(q)), query.trim()];
  // Verbinominit ja partisiipit (Actio, PrsPrc, PrfPrc, Ger, VAbess, VGen; käyttäjä 2026-11-23): jos haettu muoto on
  // jonkin toisen sanan tavallinen taivutusmuoto (geahččaleamis = geahččaleapmi Sg+Loc), se ensin ja verbin
  // johdosmuoto (geahččalit Actio+Loc) sen jälkeen, eikä yleisen verbin 1.2 nosta sitä. Ilman tavallista osumaa ennallaan.
  // Progressiivi -min (Actio+Ess: lohkamin, bargamin) on tavallista verbin taivutusta (käyttäjä 2026-11-24): verbi ensin.
  const formHits = all(
    `SELECT d.${cols.split(", ").join(", d.")}, MIN(CASE WHEN (t.tag LIKE 'Actio%' AND t.tag <> 'Actio+Ess') OR t.tag IN ('PrsPrc', 'PrfPrc', 'Ger', 'VAbess', 'VGen')
       THEN 1 ELSE 0 END) AS derived
     FROM paradigms p JOIN dictionary d ON d.id = p.word_id JOIN tags t ON t.id = p.tag_id WHERE p.surface IN (?, ?, ?, ?, ?) GROUP BY d.id`, forms);
  // Tavallinen osuma voittaa vain, jos sillä on käännös käyttöliittymän kielellä (heaitimis: heaitin "frafall" ilman
  // suomennosta ei nouse heaitit "lakata" edelle suomeksi; norjaksi nousee). Vertailu 2026-11-24, kuvien lauseet.
  const uiCol = LANGUAGES[settings.lang] && LANGUAGES[settings.lang].col;
  const plainForm = formHits.some((r) => !r.derived && (!uiCol || (r[uiCol] || "").trim()));
  for (const r of formHits) add(r, plainForm && r.derived ? 5.05 : r.freq >= COMMON_WORD ? 1.2 : 5);
  // Passiivimuoto (máksojuvvo -> máksit), sme_passive.py; vanhassa aineistossa taulua ei ole
  try {
    for (const r of all(
      `SELECT DISTINCT d.${cols.split(", ").join(", d.")}
       FROM sme_passive p JOIN dictionary d ON d.id = p.word_id WHERE p.surface IN (?, ?, ?, ?, ?)`, forms
    )) add(r, 5);
  } catch (e) { /* vanha aineisto */ }
  // Omistusliitteellinen muoto tai vertailumuodon essiivi (barggustis -> bargu, álkibun -> álki), sme_extra.py
  try {
    for (const r of all(
      `SELECT DISTINCT d.${cols.split(", ").join(", d.")}
       FROM sme_extra p JOIN dictionary d ON d.id = p.word_id WHERE p.surface IN (?, ?, ?, ?, ?)`, forms
    )) add(r, r.freq >= COMMON_WORD ? 1.2 : 5);
  } catch (e) { /* vanha aineisto */ }
  // Tekstin kirjoitusasut (sme_variant.py, SIKOR; käyttäjä 2026-11-30): vanha tai epänormatiivinen asu (našunála =
  // nationála, riikaráji = riikkarádji Sg+Gen), allegromuoto ja yhdyssanan alkuosa (plána- = plána). Vain, jos sanaa
  // ei muuten löydy; kortti kertoo muodon ja "toinen kirjoitusasu"
  if (![...found.values()].some((r) => SAMI_HIT_RANKS.includes(r.rank))) try {
    for (const r of all(
      `SELECT d.${cols.split(", ").join(", d.")}, v.tag AS vtag, v.surface AS vsurf FROM sme_variant v JOIN dictionary d ON d.id = v.word_id
       WHERE v.surface IN (?, ?, ?, ?, ?) ORDER BY v.n DESC`, forms.map((f) => f.toLowerCase())
    )) {
      const had = found.has(r.id);
      add(r, r.freq >= COMMON_WORD ? 1.2 : 5);
      if (!had) found.get(r.id).variant = { tag: r.vtag, surface: r.vsurf };
    }
  } catch (e) { /* vanha aineisto */ }
  // Omistusliitemuodot (satni-px.db, 1.3.0): eadnán -> eadni, ruovttustis -> ruoktu
  // Tavallinen taivutusmuoto voittaa omistusliitetulkinnan (kuvatesti 30.11.: gáttátgo = luuletko eikä rantasiko,
  // dálolaččat = talolliset): omistusliitteen sana vasta tavallisten osumien jälkeen
  const pxIds = pxSearch(forms);
  if (pxIds.length) {
    for (const r of all(`SELECT ${cols} FROM dictionary WHERE id IN (${pxIds.map(() => "?").join(", ")})`, pxIds)) {
      const had = found.has(r.id);
      add(r, formHits.length ? 5 : r.freq >= COMMON_WORD ? 1.2 : 5);
      if (!had && formHits.length) found.get(r.id).pxOnly = true;
    }
  }
  // 4.5–4.9 = taivutettu suomen- tai norjankielinen sana (juon, taloon, husene): sen perusmuodon (juoda, talo, hus)
  // saamennokset perusmuodon omassa järjestyksessä, kaikkien suorien käännösosumien jälkeen. Muodot ovat taulussa
  // fin_forms / nob_forms (sama kuin viesus ≈ talossa -rivillä), joten tämä ei kasvata tietokantaa.
  // Suomen omistusliite (äitini, kodissaan, lapsilleen; 1.3.0, käyttäjä 2026-11-29): Lauseen analyysi erottaa liitteen
  // (lauseet.js lauseAnalyses), perusmuoto haetaan kuten muutkin taivutetut käännökset ja kortti näyttää saamen
  // omistusliitemuodon (äitini = äiti ≈ eadnán)
  const finForms = qdbSamiOnly ? [] : translationFormsOf(query.trim().toLowerCase(), searchLang);
  // Myös silloin, kun sama muoto on muuten taivutusmuoto (kirjasi = kirjata / kirja + -si): molemmat osumat.
  // Yksikön tulkinta ensin (kodissaan = koti, ei monikon kota).
  if (searchLang === "fin" && typeof lauseAnalyses === "function" && !qdbSamiOnly) {
    try {
      const qq = query.trim().toLowerCase();
      // Tunnettu muoto (kirjasi = kirjata): lauseAnalyses ei kokeile liitettä, joten erikseen (kirja + -si)
      const pa0 = lauseAnalyses(qq);
      const pa = pa0?.px ? pa0 : (typeof lausePxAnalyses === "function" && finForms.length ? lausePxAnalyses(qq, true) : null);
      if (pa?.px) {
        const seen = new Set(finForms.map((a) => a.base + "|" + a.cell));
        finForms.push(...pa.analyses.filter((a) => a.base && a.cell && !seen.has(a.base + "|" + a.cell))
          .sort((a, b) => /^Pl/.test(a.cell) - /^Pl/.test(b.cell)).map((a) => ({ ...a, px: pa.px })));
      }
    } catch (e) { /* Lauseen analyysi ei saa kaataa hakua */ }
  }
  // Norjan monitulkintainen muoto (bøker = bok / bøk, vannet = vann / vanne): yleisempi perusmuoto ensin, mittana sen
  // saamennosten suurin korpusfrekvenssi (girji 14 681 > beaika; čáhci 4 633 > čáhccet). Ennen järjestys oli satunnainen. (yötyö 10.12.)
  if (searchLang === "nob" && new Set(finForms.map((a) => a.base)).size > 1) {
    const sc = new Map();
    for (const a of finForms) if (!sc.has(a.base + "|" + a.pos)) sc.set(a.base + "|" + a.pos, all(`SELECT MAX(COALESCE(d.freq, 0)) AS f FROM trans_search t JOIN dictionary d ON d.id = t.word_id WHERE t.lang = ? AND d.pos = ? AND t.fold = ?`, [searchLang, a.pos, fold(a.base)])[0]?.f || 0);
    finForms.sort((a, b) => sc.get(b.base + "|" + b.pos) - sc.get(a.base + "|" + a.pos));
  }
  const viaOrder = new Map();
  if (searchLang === "nob") finForms.forEach((a, i) => { if (!viaOrder.has(a.base)) viaOrder.set(a.base, i); });
  for (const { base, cell, pos, px } of finForms) {
    const b = fold(base);
    if (b === q) continue;
    const bItems = itemsTableFor(searchLang, b);
    for (const r of all(
      `SELECT d.${cols.split(", ").join(", d.")}, t.fold, t.nr FROM trans_search t JOIN dictionary d ON d.id = t.word_id
       WHERE t.lang = ? AND d.pos = ? ${bItems ? `AND t.word_id IN (SELECT word_id FROM ${bItems} WHERE item = ?)` : ""}
       AND ${TRANS_MATCH} ORDER BY t.rowid`,
      [searchLang, pos, ...(bItems ? [b] : []), ...transMatchParams(b)]
    )) {
      const rank = r.nr === -1 ? 4.2 : r.nr !== null ? (r.fold === b ? 1.5 + Math.min(r.nr, 9) / 100 : 4)
        : r.fold === b ? 2 : r.fold.startsWith(`${b},`) ? 3 : 4;
      // Pronominilla pitää olla tämä muoto (jolle: guhte, jolla on Sg+Ill, eikä juohke "jokainen", jolla ei ole)
      if (pos === "Pron" && !all(`SELECT 1 FROM paradigms p JOIN tags t ON t.id = p.tag_id WHERE p.word_id = ? AND t.tag = ? LIMIT 1`,
                                 [r.id, samiCaseOfFinCell(cell, "PRON")]).length) continue;
      // Persoonapronomini ennen samannäköisiä substantiivin muotoja (teille = te eikä tie, tee), tarkin ensin (hänelle = son ennen sanaa dat "se, hän")
      // Yksikön tulkinta hieman edelle (kodissa = koti Sg+Ine ennen kota Pl+Ine)
      const plural = /^Pl\+/.test(cell) ? 0.004 : 0;
      add({ ...r, via: { base, cell, ...(px ? { px } : {}) } }, pos === "Pron" ? (PERS_PRONOUNS[r.sme_lemma] ? 4.3 : 4.4) + rank / 100 : 4.5 + rank / 10 + plural);  // suora osuma (pienempi rank) säilyy ennallaan
    }
  }
  // 6.5 = käännös Muut kielet -asetuksessa valitulla kielellä (espanjaksi perro -> beana): vain sanan oma käännös,
  // ei taivutettuja muotoja. Ensin ainoa tai ensimmäinen käännös, sitten muut.
  const extra = qdbSamiOnly ? [] : extraSearchLangs();
  if (extra.length) {
    for (const r of all(
      `SELECT d.${cols.split(", ").join(", d.")}, t.fold, t.lang FROM trans_search t JOIN dictionary d ON d.id = t.word_id
       WHERE t.lang IN (${extra.map(() => "?").join(", ")}) AND t.nr IS NULL
         AND (t.fold = ? OR t.fold LIKE ? ESCAPE '\\' OR t.fold LIKE ? ESCAPE '\\' OR t.fold LIKE ? ESCAPE '\\')`,
      [...extra, q, `${likeEsc(q)},%`, `%, ${likeEsc(q)},%`, `%, ${likeEsc(q)}`]
    )) {
      add({ ...r, extraLang: r.lang }, r.fold === q ? 6.5 : r.fold.startsWith(`${q},`) ? 6.51 : 6.52);
    }
    // Englanti lisäkielenä (käyttäjä 18.12.: suomen käyttöliittymässä "dogs" ei löytänyt mitään, englannin
    // käyttöliittymässä löysi): myös perusmuodot (dogs -> dog, went -> go), heti tarkkojen osumien perään
    if (extra.includes("eng") && !q.includes(" ")) {
      for (const base of engBasesOf(q).filter((b) => b && b !== q)) {
        for (const r of all(
          `SELECT d.${cols.split(", ").join(", d.")}, t.fold, t.lang FROM trans_search t JOIN dictionary d ON d.id = t.word_id
           WHERE t.lang = 'eng' AND t.nr IS NULL
             AND (t.fold = ? OR t.fold LIKE ? ESCAPE '\\' OR t.fold LIKE ? ESCAPE '\\' OR t.fold LIKE ? ESCAPE '\\')`,
          [base, `${likeEsc(base)},%`, `%, ${likeEsc(base)},%`, `%, ${likeEsc(base)}`]
        )) add({ ...r, extraLang: "eng" }, r.fold === base ? 6.53 : 6.54);
      }
    }
    // Konekäännetty espanja (kokeellinen): sanakirjan espanjan jälkeen
    if (extra.includes("spa") && settings.exp.spaMt && hasTable("spa_mt")) {
      for (const r of all(`SELECT d.${cols.split(", ").join(", d.")}, t.fold FROM trans_search t JOIN dictionary d ON d.id = t.word_id
         WHERE t.lang = 'spamt' AND (t.fold = ? OR t.fold LIKE ? ESCAPE '\\' OR t.fold LIKE ? ESCAPE '\\' OR t.fold LIKE ? ESCAPE '\\')`,
        [q, `${likeEsc(q)},%`, `%, ${likeEsc(q)},%`, `%, ${likeEsc(q)}`])) add({ ...r, extraLang: "spa" }, r.fold === q ? 6.6 : 6.62);
    }
  }
  // Haku saksaksi (BETA-kieli, konekäännös): kaikkien muiden osumien jälkeen
  if (settings.exp.deuMt && hasTable("deu_mt") && !qdbSamiOnly) {
    for (const r of all(`SELECT d.${cols.split(", ").join(", d.")}, t.fold FROM trans_search t JOIN dictionary d ON d.id = t.word_id
       WHERE t.lang = 'deumt' AND t.fold = ?`, [q])) add({ ...r, extraLang: "deu" }, 6.8);
  }
  // Haku koltansaameksi (BETA): koltan sana suomen tai norjan sanan kautta (export_web_data.py: trans_search smsvia)
  if (settings.skolt && !qdbSamiOnly) {
    for (const r of all(`SELECT d.${cols.split(", ").join(", d.")}, t.fold FROM trans_search t JOIN dictionary d ON d.id = t.word_id
       WHERE t.lang = 'smsvia' AND t.fold = ?`, [q])) add({ ...r, extraLang: "sms", smsWord: r.fold }, 6.7);
    // Ilman koltan erikoismerkkejä kirjoitettu (kue'll, kuell, piannai): näytetään oikea kirjoitusasu
    const sp = smsPlain(q);
    for (const r of all(`SELECT d.${cols.split(", ").join(", d.")}, v.fold FROM trans_search t JOIN trans_search v ON v.word_id = t.word_id
       AND v.lang = 'smsvia' JOIN dictionary d ON d.id = t.word_id WHERE t.lang = 'smsplain' AND t.fold = ?`, [sp])) {
      if (smsPlain(r.fold) === sp) add({ ...r, extraLang: "sms", smsWord: r.fold }, 6.75);
    }
  }
  // 7 = perusmuoto alkaa hakusanalla; monisanaiset ilmaukset (dahkat iežas ...) vain, jos haussa on välilyönti
  const phrases = q.includes(" ") ? "" : "AND instr(lemma_fold, ' ') = 0";
  for (const r of all(`SELECT ${cols} FROM dictionary WHERE lemma_fold >= ? AND lemma_fold < ? ${phrases} LIMIT 60`, [q, q + "￿"])) add(r, 7);

  // Tasatilanteessa saamen sanoista (perusmuoto tai taivutusmuoto) ensin korpuksessa yleisempi
  // (sutnje: son eikä suotnjat), sitten sana, jolla on käännös valitulla kielellä, sitten verbit.
  // Käännösosumien keskinäinen järjestys tulee sanakirjasta (nr), joten frekvenssiä ei käytetä niille.
  const translated = (r) => (r[col] ? 1 : 0);
  // Englannin taivutettu haku (went -> go, running -> run, 4.5–4.55): yleisempi saamen sana ensin (mannat ennen johtit; yötyö 10.12.)
  // Englannilla ei ole käänteistä sanakirjaa, joten saman tason käännösosumat (2: "go", 3: "to go, …") ratkaistiin aakkosilla
  // (go = johtit ennen mannat); nyt yleisempi saamen sana ensin (yötyö 10.12.)
  const samiFreq = (r) => ([1, 1.2, 5, 5.5].includes(r.rank) || r.extraLang || searchLang === "eng" && (r.rank >= 4.5 && r.rank <= 4.55 || r.rank === 2 || r.rank === 3) ? r.freq || 0 : 0);
  // Englannin taivutettu haku: -ed/-ing = verbi, -s = substantiivi tai verbi; sanan ensimmäinen englannin merkitys on perusmuoto
  // (needed = dárbbašit "need", ei galgat "must, need to"; worked = bargat, ei bargu)
  const engQ = searchLang === "eng" ? query.trim().toLowerCase() : "", engB = engQ ? new Set(engBasesOf(engQ)) : null;
  const engPref = (r) => {
    if (!engB?.size || r.rank < 4.5 || r.rank > 4.55) return 0;
    const first = String(r.eng_translation || "").split(/[,;]/)[0].trim().toLowerCase().replace(/^to /, "");
    return (/(ed|ing)$/.test(engQ) && !ENG_IRREGULAR[engQ] ? (r.pos === "V" ? 2 : 0) : 0) + (engB.has(first) ? 1 : 0);
  };
  // Käänteisen sanakirjan tasapeli (käyttäjä 2026-11-29): sama hakusana kahdessa artikkelissa eri sanaluokin, ja kummankin
  // ensisijainen saamennos saa saman sijan (kotiin: ruoktot Adv ja geahčai Po). Ennen ratkaisi aakkosjärjestys
  // (geahčai ensin); nyt pienellä kirjoitettu haku ensin tavallinen sana ennen erisnimeä (ruotsi: ruoŧŧa, ei Ruoŧŧa),
  // sitten korpuksessa yleisempi (kotiin: ruoktot, konttori: kantuvra, kesken: gaskka).
  const lowerQ = query === query.toLowerCase();
  const nameLast = (r) => (lowerQ && r.rank >= 1.49 && r.rank < 1.6 && r.sme_lemma[0] !== r.sme_lemma[0].toLowerCase() ? 1 : 0);
  const revFreq = (r) => (r.rank >= 1.49 && r.rank < 1.6 ? r.freq || 0 : 0);
  // Tarkka saamen hakusana ilman käännöstä (5.5) toisen sanan taivutusmuodon (5) edelle, käännösosumien (1.5–4) jälkeen
  // (käyttäjätesti 2026-11-30: doarvái avasi doarvi Ill, okte oktet, kárten kártet, guoddalus guoddalit Imprt).
  // Hyvin yleisen sanan muoto (1.2: mana = mannat) on yhä ensin. Arvo 5.5 säilyy, koska muut säännöt lukevat sitä.
  // Saamen taivutusmuoto ennen konekäännösehdotuksia (4.6/4.65; Motorola 18.12.: norjaksi "mana" avasi mánet, koska
  // "mane" -> mana, vaikka mana on mannat-verbin muoto)
  const smeForm = [...found.values()].some((r) => r.rank === 5 || r.rank === 1.2);
  const order = (r) => (exactIds.has(r.id) && r.rank >= 5 ? 4.95 : smeForm && r.rank >= 4.6 && r.rank < 4.7 ? 5.5 : r.rank);
  // Valmiiden sanastojen käsin tarkistetut käännökset (rank 2.5): ennen löysiä osumia (4 tai yli: konekäännös, nimet,
  // saamen sanojen alkuosat, esim. pot -> Po, glad -> Gladys), sanakirjan omien vahvojen osumien jälkeen (yötyö 09.12.)
  for (const r of listIndexRows(query)) add(r, 2.5);
  const results = [...found.values()]
    .sort((a, b) => order(a) - order(b) || !!a.pxOnly - !!b.pxOnly || nameLast(a) - nameLast(b) || revFreq(b) - revFreq(a)
      || (viaOrder.get(a.via?.base) ?? 99) - (viaOrder.get(b.via?.base) ?? 99)
      || engPref(b) - engPref(a) || samiFreq(b) - samiFreq(a) || translated(b) - translated(a)
      || (b.pos === "V") - (a.pos === "V") || a.sme_lemma.localeCompare(b.sme_lemma, "se"))
    .slice(0, 30);
  // Muun kielen osuma ei estä liitepartikkelin irrotusta (saamen sana ensin)
  // Pienellä kirjoitettu haku, jonka ainoat osumat ovat isolla kirjoitettuja nimiä (ingo -> Ingo): kokeillaan myös
  // liitepartikkelia, ja tavallinen sana tulee ennen nimeä (ingo = in + -go "enkö"; käyttäjä 2026-11-29)
  const strongHits = results.filter((r) => r.rank < PREFIX_RANK && !r.extraLang);
  const onlyNames = lowerQ && strongHits.length > 0
    && strongHits.every((r) => r.sme_lemma.charAt(0) !== r.sme_lemma.charAt(0).toLowerCase());
  if (strongHits.length && !onlyNames) return results;
  // Ei osumaa: ehkä sanan perässä on liitepartikkeli (boađátgo = boađát + -go, viesusge, dathan, myös dalle-ge ja
  // kaksi peräkkäin: dahkagohan). Partikkeli irrotetaan ja vartalo haetaan saamen sanana (perusmuoto tai taivutusmuoto).
  for (const clitic of CLITICS) {
    for (const end of [clitic, "-" + clitic]) {
      if (!q.endsWith(end) || q.length - end.length < 2) continue;
      const stem = q.slice(0, -end.length);
      // Nopea esitarkistus: onko vartalo saamen perusmuoto tai taivutusmuoto (tai siinä on toinen partikkeli)
      const exists = all(`SELECT 1 FROM dictionary WHERE lemma_fold = ? UNION ALL
                          SELECT 1 FROM paradigms WHERE surface IN (?, ?, ?, ?) LIMIT 1`,
                         [stem, stem, capitalize(stem), nordic(stem), capitalize(nordic(stem))]).length;
      if (!exists && !CLITICS.some((c) => stem.endsWith(c))) continue;
      // Saamen osuma, myös kun sama sana löytyi paremmalla käännösosumalla (norjaksi kommentere = kommenteret,
      // ja kommentere on myös sen Sg3: kommenterego jäi ilman osumia; testi 2026-11-28)
      const samiForm = (r) => fold(r.sme_lemma) === fold(stem) || all(`SELECT 1 FROM paradigms WHERE word_id = ? AND surface IN (?, ?, ?, ?) LIMIT 1`,
        [r.id, stem, capitalize(stem), nordic(stem), capitalize(nordic(stem))]).length > 0;
      const hits = queryDatabase(stem).filter((r) => r.clitics || SAMI_HIT_RANKS.includes(r.rank) || (!r.extraLang && samiForm(r)));
      if (hits.length) {
        // Ensin sana, jonka muotoon liite voi tulla taulukossa (testi 2026-11-28: cakkatgoson avasi substantiivin
        // cakkat, jolla ei ole -son-liitettä, ja nohkketgo verbin nohkat, jolla nohkket on vain imperatiivi)
        const cls = [...(hits[0].clitics || []), clitic], base = hits[0].cliticStem || stem;
        const canTake = (r) => {
          if (["Interr", "Rel", "Refl", "Indef", "ABBR"].includes(r.subtype) || /[-\d]/.test(r.sme_lemma || "")) return 0;
          if (cls.includes("son") && (r.pos || "").toUpperCase() !== "V") return 0;
          if (fold(r.sme_lemma) === fold(base)) return 1;
          const tags = all(`SELECT t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id WHERE p.word_id = ? AND p.surface IN (?, ?)`,
            [r.id, base, capitalize(base)]).map((x) => x.tag);
          return !tags.length || tags.some((tg) => !tg.startsWith("Imprt") || tg === "Imprt+Sg2") ? 1 : 0;
        };
        // Korpuksessa esiintyvä sana ennen esiintymätöntä (käyttäjä 14.12.: gullogo = kuuluuko, verbin gullot muoto gullo,
        // ei harvinainen adverbi gullo "kuulemma", jolla ei ole frekvenssiä)
        // Vain perusmuotona osunut, korpuksessa esiintymätön sana väistyy (ei vaikuta taivutusmuoto-osumiin: geasason)
        // ja vain, kun korpuksen sana on eri sanaluokkaa (gullo Adv / gullot V; ei geasa Pron / gii Pron = kenelle)
        const seenPos = new Set(hits.filter((r) => r.freq > 0).map((r) => r.pos));
        const seenIn = (r) => (fold(r.sme_lemma) === fold(stem) && !(r.freq > 0) && [...seenPos].some((p) => p !== r.pos) ? 0 : 1);
        const ranked = hits.map((r, i) => [r, canTake(r), i]).sort((a, b) => b[1] - a[1] || seenIn(b[0]) - seenIn(a[0]) || a[2] - b[2]).map((x) => x[0]);
        return [...ranked.map((r) => ({ ...r, clitics: [...(r.clitics || []), clitic], cliticStem: r.cliticStem || stem })),
          ...results];
      }
    }
  }
  // Suomen liitepartikkeli (tuletko, talossakin, tuletkaan, talohan): irrotetaan ja vartalo haetaan suomen sanana
  // (perusmuoto tai taivutettu käännös, rank 1.5–4.9). Norjassa liitteitä ei ole.
  if (searchLang === "fin") {
    for (const clitic of FIN_QUERY_CLITICS) {
      if (!q.endsWith(clitic) || q.length - clitic.length < 2) continue;
      const stem = q.slice(0, -clitic.length);
      const hits = queryDatabase(stem).filter((r) => r.rank > 1.2 && r.rank < 5 && (!/^k(o|ö)h(a|ä)n$/.test(clitic) || (r.pos || "").toUpperCase() === "V"));
      if (hits.length) return [...hits.map((r) => ({ ...r, finClitic: clitic, finStem: stem })), ...results];
    }
  }
  return results;
}

// Muut kielet -asetuksessa valitut kielet, joilla haku myös löytää (ei suomi eikä norja, jotka ovat käyttöliittymän kieliä)
// uiRows (kuvan suomen/norjan sanat) ohittaa muut kielet: niiden osumat suodatetaan pois, ja trans_search-haku
// LIKE '%, sana,%' lukee koko taulun (inari Muut kielet -asetuksessa: Samsung 152 sanan kuva 0,3 -> 4 s; yötesti 2026-11-19)
let skipExtraSearch = false;
// Suomi ja norja toistensa lisäkielinä vain sanakortilla, ei haussa (käyttäjä 2026-11-30: jokerihaku ja lyhyet sanat
// voisivat tuoda paljon vääriä osumia). Englanninkielisessä käyttöliittymässä ne ovat haussa kuten ennenkin.
const cardOnlyLang = (l) => !!(LANGUAGES[l] && LANGUAGES[l].main) && settings.lang !== "eng";
function extraSearchLangs() {
  if (skipExtraSearch) return [];
  return activeExtraLangs().filter((l) => !cardOnlyLang(l));
}

// Konekäännetty englanti (kokeellinen, taulu eng_mt, eng_mt.py): sanoille ilman sanakirjan englantia, kun asetus on päällä
// ja englanti on käännöskieli tai Muut kielet -kohdassa. level 3 = kolme käännösreittiä samaa mieltä, 2 = kaksi.
// 09.12. (käyttäjä: englanti samanveroiseksi): 3 reittiä aina merkittynä kuten suomessa ja norjassa, 2 reittiä kytkimellä
function engMtOf(id) {
  if (!hasTable("eng_mt")) return null;
  const mt = all("SELECT eng, level FROM eng_mt WHERE word_id = ?", [id])[0];
  return mt && (mt.level >= 3 || settings.exp.engMt) ? mt : null;
}
// Konekäännetty suomennosehdotus (Suomennosehdotukset-asetus, taulu fin_mt, fin_mt.py): kaksi tai useampi riippumaton
// reitti samaa mieltä. Ennen vanhoja yhden reitin ehdotuksia (pivot_fin).
// 3+ reittiä näytetään aina merkittynä (käyttäjä 2026-11-30), kahden reitin ehdotus vain kytkimen ollessa päällä.
function finMtOf(id) {
  if (!hasTable("fin_mt")) return null;
  const mt = all("SELECT fin, level FROM fin_mt WHERE word_id = ?", [id])[0];
  return mt && (mt.level >= 3 || settings.exp.pivotFin) ? mt : null;
}
// Norjannosehdotus (Norjannosehdotukset-asetus, taulu nob_mt, nob_mt.py): vähintään kolme riippumatonta reittiä samaa
// mieltä (käyttäjä 2026-11-30). Ennen Apertiumin sanastoa.
function nobMtOf(id) {  // 3+ reittiä aina; 2 reittiä kokeellisella kytkimellä kuten suomessa (käyttäjä 09.12.)
  if (!hasTable("nob_mt")) return null;
  const mt = all("SELECT nob, level FROM nob_mt WHERE word_id = ?", [id])[0];
  return mt && (mt.level >= 3 || settings.exp.pivotFin) ? mt : null;
}
// Konekäännetty espanja (kokeellinen, taulu spa_mt, spa_mt.py): vähintään kolme lähdettä samaa mieltä; vain kun espanja on
// valittu Muut kielet -kohdassa. Ángelin ja Kjell Kemin sanakirjaan ei kosketa.
function spaMtOf(id) {
  if (!settings.exp.spaMt || !hasTable("spa_mt")) return null;
  return all("SELECT spa, level FROM spa_mt WHERE word_id = ?", [id])[0] || null;
}
// Konekäännetty saksa (BETA-kieli, taulu deu_mt, deu_mt.py): saksalle ei ole sanakirjaa, joten kaikki on konekäännöstä
function deuMtOf(id) {
  if (!settings.exp.deuMt || !hasTable("deu_mt")) return null;
  return all("SELECT deu, level FROM deu_mt WHERE word_id = ?", [id])[0] || null;
}
const mtOf = (id, lang) => (lang === "eng" ? engMtOf(id) : lang === "fin" ? finMtOf(id) : lang === "spa" ? spaMtOf(id)
  : lang === "deu" ? deuMtOf(id) : lang === "nob" ? nobMtOf(id) : null);
const mtText = (mt) => (mt ? mt.eng || mt.fin || mt.spa || mt.deu || mt.nob || "" : "");

// Hakutuloksen tai ehdotuksen käännösteksti: muun kielen osumassa myös sen kielen käännös (koira · Espanjaksi: perro)
function resultTrans(r, max) {
  const own = translationOf(r, max) || (mtOf(r.id, settings.lang) ? "≈ " + Object.values(mtOf(r.id, settings.lang))[0] : "");
  if (!r.extraLang) return own;
  const other = r.extraLang === "sms" ? `${t("langIn").sms}: ≈ ${r.smsWord} (${t("smsVia")})`
    : `${t("langIn")[r.extraLang]}: ${translationOf(r, max, r.extraLang) || "≈ " + mtText(mtOf(r.id, r.extraLang))}`;
  return own ? `${own} · ${other}` : other;
}

// Sama HTML:nä tyylimerkintöineen (tuloslista ja hakuehdotukset): "pylly, perse (alatyylinen)"
function resultTransHtml(r, max) {
  const own = translationOf(r, max);
  const mt = !own ? mtOf(r.id, settings.lang) : null;
  const ownHtml = own ? labelledList(own, settings.lang) : mt ? `≈ ${esc(splitList(mt.eng || mt.fin).slice(0, max).join(", "))}` : "";
  if (!r.extraLang) return ownHtml;
  if (r.extraLang === "sms") {
    const o = `${esc(t("langIn").sms)}: ≈ ${esc(r.smsWord)} <span class="muted small">(${esc(t("smsVia"))})</span>`;
    return ownHtml ? `${ownHtml} · ${o}` : o;
  }
  const otherTr = translationOf(r, max, r.extraLang);
  const other = `${esc(t("langIn")[r.extraLang])}: ${otherTr ? labelledList(otherTr, r.extraLang) : "≈ " + esc(mtText(mtOf(r.id, r.extraLang)))}`;
  return ownHtml ? `${ownHtml} · ${other}` : other;
}

// Suomen liitepartikkelit haussa (pisimmät ensin) ja niiden pohjoissaamen vastineet (FIN_CLITICS toisin päin)
// -kohan/-köhän (tuletkohan) on verbin kysymys "mahtaako": saameksi -go + -son (boađátgoson; SIKOR, taivutustaulukko),
// ei *boađáthan (testi 2026-11-28). Vain verbeille; muuten -han kuten ennen.
const FIN_QUERY_CLITICS = ["kohan", "köhän", "kään", "kaan", "kin", "hän", "han", "kö", "ko"];
const SME_OF_FIN_CLITIC = wordMap({ ko: ["go"], kö: ["go"], kin: ["ge", "nai"], kaan: ["ge"], kään: ["ge"], han: ["han"], hän: ["han"],
  kohan: ["goson"], köhän: ["goson"] });

// Pohjoissaamen liitepartikkelit (lang-sme: +Qst, +Foc/...), pisimmät ensin. Merkitys näytetään viidelle, joiden
// merkitys on tarkistettu (sanakirjat ja oppikirja): go, ge, nai, son, han (i18n.js: cliticMeaning).
// Taivutustaulukon liitepartikkelit (käyttäjä 2026-11-28): ne viisi, joiden merkitys on tarkistettu (cliticMeaning).
// Muoto = taulukon muoto + liite: GiellaLT:n generaattori antoi 3 000 satunnaisella muodolla (verbit, substantiivit,
// adjektiivit, pronominit) kaikilla liitteillä täsmälleen muoto + liite. Imperatiivi (paitsi Sg2) ei saa liitettä, eikä
// kieltoverbi -nai-liitettä (generaattori); kieltoverbi saa muut (ingo, inge, inson, inhan).
const TABLE_CLITICS = ["go", "ge", "nai", "son", "han"];
const CLITICS = ["gen", "ges", "gis", "nai", "son", "han", "hal", "bai", "bat", "go", "ge", "ba", "be"];
// Saamen sanan osumat: perusmuoto (1), yleisen sanan muoto (1.2), taivutusmuoto (5), perusmuoto ilman käännöstä (5.5)
const SAMI_HIT_RANKS = [1, 1.2, 5, 5.5, 6];

// Taivutettu suomen- tai norjankielinen sana -> [{base, cell, pos}] (juon -> juoda, Prs+Sg1, V). forms-sarake on
// muotoa "Prs+Sg1=juon;Prs+Sg2=juot;..." ja vaihtoehdot /-merkillä (husene/husa). SQL rajaa rivit nopeasti, tarkka osuma alla.
function translationFormsOf(word, lang) {
  if (!word || word.includes(" ") || !FORM_PHRASES[lang]) return [];
  // Suomen taivutusmuodoissa heittomerkki on ’ (raa’an), haussa ' (cleanQuery)
  if (lang === "fin" && word.includes("'")) return translationFormsOf(word.replace(/'/g, "\u2019"), lang);
  const out = [];
  if (lang === "fin") {
    for (const fi of FIN_PRONOUN_FORMS) {
      for (const [cell, form] of Object.entries(fi)) {
        if (form === word && cell !== "Nom") out.push({ base: fi.Nom, cell, pos: "Pron" });
      }
    }
  }
  try {
    // Erisnimet ovat taulukoissa isolla alkukirjaimella (Inari: Sg+Ine=Inarissa), haku pienillä: kokeillaan molempia
    const cap = word.charAt(0).toUpperCase() + word.slice(1);
    // Muoto alkaa samoilla kahdella kirjaimella kuin perusmuoto (talossa -> talo, Inarissa -> Inari): haetaan vain
    // perusmuodon avainväliltä eikä koko taulusta (16 Mt, 60-120 ms); poikkeukset (aika -> ajan) ovat taulussa *_form_alt
    const rows = hasTable(`${lang}_form_alt`)
      ? (() => {
        const p = word.slice(0, 2).toLowerCase(), P = p.charAt(0).toUpperCase() + p.slice(1);
        return all(
          `SELECT word, pos, forms FROM ${lang}_forms WHERE ((word >= ? AND word < ?) OR (word >= ? AND word < ?))
             AND (instr(forms, ?) OR instr(forms, ?))
           UNION SELECT f.word, f.pos, f.forms FROM ${lang}_form_alt a JOIN ${lang}_forms f ON f.word = a.word AND f.pos = a.pos
             WHERE a.form = ?`,
          [p, p + "\uffff", P, P + "\uffff", word, cap, word.toLowerCase()]
        );
      })()
      : all(`SELECT word, pos, forms FROM ${lang}_forms WHERE instr(forms, ?) OR instr(forms, ?)`, [word, cap]);
    for (const r of rows) {
      for (const cell of r.forms.split(";")) {
        const [c, v] = cell.split("=");
        if (c === "AdjN") continue;  // merkintä, ei muoto
        if (v.split("/").some((f) => f === word || f === cap)) out.push({ base: r.word, cell: c, pos: r.pos });
      }
    }
  } catch (e) { /* vanha tietokanta ilman taulua */ }
  return out;
}

// Suomen muodon solu -> saamen paradigman tagi samassa muodossa (Prs+Sg1 -> Ind+Prs+Sg1 = jugan). null, jos
// saamessa ei ole yhtä vastinetta (partitiivi, adessiivi ...): silloin näytetään vain perusmuoto.
// Norjan muoto -> saamen muoto (käyttäjä 09.12.: norja samanveroiseksi): vain varmat, koska norjassa ei ole sijoja eikä
// verbin persoonaa: husene = viesut (monikko), større = stuorit, skrevet = čállán, skriv! = čále
function samiTagOfNobCell(cell, pos) {
  if (pos === "N") return /^Pl\+/.test(cell) ? "Pl+Nom" : null;
  if (pos === "A") return cell === "Comp" || cell === "Superl" ? `${cell}+Sg+Nom` : null;
  if (pos === "V") return cell === "PrfPrc" ? "PrfPrc" : cell === "Imp" ? "Imprt+Sg2" : null;
  return null;
}
function samiTagOfFinCell(cell, pos, base = null, human = false) {
  return uncertainFinCell(cell, pos, base, human) ? null : samiCaseOfFinCell(cell, pos);
}

// Suomen -lla, -lta, -lle ja -ksi eivät vastaa yhtä saamen muotoa: pöydällä = beavddi alde (ei beavddis), jäällä = jieŋa alde,
// pöydälle = beavddi ala, autolla = biillain. Sana löytyy, mutta saamen muotoa ei näytetä. Ihmisistä puhuttaessa muoto on vakiintunut
// (minulla = mus, minulle = munnje, kenellä = geas, kenelle = geasa); -ksi ei niissäkään.
const UNCERTAIN_FIN_CASE = /(^|\+)(All|Ade|Abl|Tra)$/;
const PEOPLE_PRONOUNS = ["kuka"];
// Ihmistä tarkoittava substantiivi (semantics.py) kuten persoonapronominit: isoäidille = áhkkui, isoäidillä = áhkus;
// tarkistettu esimerkkilauseista ja korpuksesta 2026-11-09 (-lle = illatiivi 18/19, -lla = lokatiivi noin 25/29)
function uncertainFinCell(cell, pos, base, human = false) {
  if (!UNCERTAIN_FIN_CASE.test(cell)) return false;
  if (pos === "N" && human) return cell.endsWith("Tra");
  if (pos !== "PRON" || cell.endsWith("Tra")) return true;
  return cell.includes("+") && !PEOPLE_PRONOUNS.includes(base);  // Persoonapronominien solussa ei ole lukua ("All")
}

function samiCaseOfFinCell(cell, pos) {
  if (pos === "PRON") {
    // Persoonapronominit: "All" -> Ill; muut pronominit: "Pl+All" -> Pl+Ill, essiivi ilman lukua
    const [number, finCase] = cell.includes("+") ? cell.split("+") : [null, cell];
    const sami = finCase === "Nom" ? "Nom" : SAMI_CASE_OF_FIN_PRONOUN[finCase];
    return sami && number && sami !== "Ess" ? `${number}+${sami}` : sami || null;
  }
  const p = cell.split("+");
  if (pos === "V") {
    if (cell === "Inf" || cell === "PrfPrc" || cell === "PrsPrc") return cell;
    // Uudet suomen verbimuodot (fin_forms.py): leikkimässä = stoahkamin, leikkimättä = stoagakeahttá, myymästä = vuovdimis,
    // maksetaan = máksojuvvo, maksettiin = máksojuvvui, maksettu = máksojuvvon (passiivi: sme_passive.py)
    const NONFIN = { "InfMa+Ine": "Actio+Ess", "InfMa+Abe": "VAbess", "InfMa+Ela": "Actio+Loc", "Pss+Prs": "Pass+Ind+Prs+Sg3",
                     "Pss+Prt": "Pass+Ind+Prt+Sg3", "PssPrfPrc": "Pass+PrfPrc" };
    if (NONFIN[cell]) return NONFIN[cell];
    if ((p[0] === "Prs" || p[0] === "Prt") && p[1] !== "ConNeg") return `Ind+${p[0]}+${p[1]}`;
    if ((p[0] === "Cond" || p[0] === "Pot") && p[1] !== "ConNeg") return `${p[0]}+Prs+${p[1]}`;
    if (p[0] === "Imprt") return `Imprt+${p[1]}`;
    return null;
  }
  if (cell === "Comp" || cell === "Superl") return `${cell}+Sg+Nom`;
  // kauneimpia = čábbámusaid (Superl+Pl+Acc ~ Pl+Par), isommassa = stuorát (Comp+Sg+Loc)
  if ((p[0] === "Comp" || p[0] === "Superl") && p.length === 3) {
    const rest = samiCaseOfFinCell(`${p[1]}+${p[2]}`, pos);
    return rest ? `${p[0]}+${rest}` : null;
  }
  const cases = { Nom: "Nom", Gen: "Gen", Ine: "Loc", Ela: "Loc", Ade: "Loc", Abl: "Loc", Ill: "Ill", All: "Ill" };
  if (p[1] === "Ess" || p[1] === "Tra") return "Ess";
  return cases[p[1]] ? `${p[0]}+${cases[p[1]]}` : null;
}

function suggestWords(prefix, withForms = true) {
  const q = fold(cleanQuery(prefix).replace(/\s+/g, " ").trim());
  if (q.length < 2) return [];
  // Ehdotusjärjestys (käyttäjätesti 2026-11-30: gir- ehdotti girji-sanaa vasta 7.:nä nimien jälkeen): tarkka osuma, sitten
  // pienellä kirjoitettu haku tavalliset sanat ennen nimiä, yleiset ennen harvinaisia, lyhyet ensin
  const lowerQ = prefix === prefix.toLowerCase();
  const isName = (r) => r.sme_lemma[0] !== r.sme_lemma[0].toLowerCase();
  const rows = all(
    `SELECT id, sme_lemma, pos, freq, ${TRANS_COLS} FROM dictionary
     WHERE (lemma_fold >= ? AND lemma_fold < ?) OR (variant_fold >= ? AND variant_fold < ?)
     ORDER BY length(sme_lemma), sme_lemma LIMIT 60`, [q, q + "￿", q, q + "￿"]
  ).sort((a, b) => (fold(b.sme_lemma) === q) - (fold(a.sme_lemma) === q) || (lowerQ ? isName(a) - isName(b) : 0)
    || ((b.freq || 0) >= 1000) - ((a.freq || 0) >= 1000) || a.sme_lemma.length - b.sme_lemma.length || (b.freq || 0) - (a.freq || 0)).slice(0, 8);
  if (rows.length < 8) {
    // Jonkin käännöslistan sanan alku (items-taulun avainväli rajaa rivit, LIKE-ehdot ennallaan)
    const items = itemsTableFor(settings.lang, q);
    rows.push(...all(
      `SELECT DISTINCT d.id, d.sme_lemma, d.pos, ${TRANS_COLS.split(", ").map((c) => "d." + c).join(", ")}
       FROM trans_search t JOIN dictionary d ON d.id = t.word_id
       WHERE t.lang = ? ${items ? `AND t.word_id IN (SELECT word_id FROM ${items} WHERE item >= ? AND item < ?)` : ""}
       AND (t.fold LIKE ? ESCAPE '\\' OR t.fold LIKE ? ESCAPE '\\') ORDER BY length(d.sme_lemma), d.id LIMIT 8`,
      [settings.lang, ...(items ? [q, q + "\uffff"] : []), `${likeEsc(q)}%`, `%, ${likeEsc(q)}%`]
    ));
  }
  // Saamen sana ilman erikoiskirjaimia (cah -> čáhci, sapm -> sápmi): käännösosumien jälkeen, ettei suomen sana jää
  // samannäköisen saamen sanan alle. Vain, jos haussa ei ole erikoiskirjaimia (taulu lemma_plain: export_web_data.py).
  if (rows.length < 8 && !/[áčđŋšŧž]/.test(q) && hasTable("lemma_plain")) {
    const seen = new Set(rows.map((r) => r.id));
    rows.push(...all(
      `SELECT d.id, d.sme_lemma, d.pos, ${TRANS_COLS.split(", ").map((c) => "d." + c).join(", ")}
       FROM lemma_plain p JOIN dictionary d ON d.id = p.word_id WHERE p.plain >= ? AND p.plain < ?
       ORDER BY d.freq DESC, length(d.sme_lemma) LIMIT 8`, [q, q + "\uffff"]
    ).filter((r) => !seen.has(r.id)).map((r) => ({ ...r, plainMatch: true })));
  }
  // Muut kielet -asetuksessa valitut kielet viimeisinä (espanjaksi per -> beana "perro")
  const extra = extraSearchLangs();
  if (rows.length < 8 && extra.length) {
    rows.push(...all(
      `SELECT d.id, d.sme_lemma, d.pos, ${TRANS_COLS.split(", ").map((c) => "d." + c).join(", ")}, MIN(t.lang) AS extraLang
       FROM trans_search t JOIN dictionary d ON d.id = t.word_id
       WHERE t.lang IN (${extra.map(() => "?").join(", ")}) AND t.nr IS NULL AND (t.fold LIKE ? ESCAPE '\\' OR t.fold LIKE ? ESCAPE '\\')
       GROUP BY d.id ORDER BY d.freq DESC, length(d.sme_lemma) LIMIT 8`,
      [...extra, `${likeEsc(q)}%`, `%, ${likeEsc(q)}%`]
    ));
  }
  // Kirjoitettu sana taivutusmuotona (munnje = mun, minulle = mun): perusmuodon jälkeen, jos sana on itse käännetty hakusana
  const col = LANGUAGES[settings.lang].col;
  const exact = rows.filter((r) => fold(r.sme_lemma) === q && r[col]);
  // "Tarkoititko" myös hakukentän ehdotuksiin (boadat -> boađát, arbol -> árbol, a la vista) samalla hitaammalla
  // kierroksella kuin muodot ja samalla haulla (queryDatabase vain kerran)
  const typed = prefix.trim();
  // Tarkoititko jo ensimmäisellä (nopealla) kierroksella, ei vasta kirjoitustauon jälkeen (käyttäjä 2026-11-14);
  // taivutusmuodot yhä vasta tauolla (hitaita)
  const searched = fold(typed).length >= 2 ? queryDatabase(typed) : null;
  const forms = withForms ? formSuggestions(prefix, searched) : [];
  const dym = searched
    ? dymUnique([...ownLetterDidYouMean(typed, searched), ...(typed.includes(" ") ? [] : didYouMean(typed, searched)), ...extraDidYouMean(typed, searched)]).slice(0, 2)
        .map((d) => ({ id: d.id, sme_lemma: d.lemma, pos: d.pos || "", form: d.word, dym: d })) : [];
  // Oma tyhjä hakusana (mus, munnje ilman suomennosta) on turha, kun perusmuoto (mun) näkyy
  const useful = forms.length ? rows.filter((r) => fold(r.sme_lemma) !== q || r[col]) : rows;
  // Sama sana vain kerran tunnisteen mukaan, ei perusmuodon ja sanaluokan: mii = me ja mii = mikä ovat eri sanoja.
  // Muotorivi ja saman sanan tavallinen rivi yhdistyvät; "tarkoititko"-rivit pidetään erillään kuten ennen.
  const key = (r) => r.dym ? "dym|" + r.sme_lemma : r.id != null ? "id|" + r.id : r.sme_lemma + "|" + r.pos;
  const seen = new Set();
  // Tarkoititko-sana on itse perusmuoto (cahci -> čáhci): sama sana ei toistu alempana omana rivinään
  const dymSame = new Set(dym.filter((d) => d.dym.word === d.dym.lemma).map((d) => d.id));
  const unique = [...dym, ...forms, ...exact, ...useful].filter((r) => (r.dym || !dymSame.has(r.id)) && !seen.has(key(r)) && seen.add(key(r)));
  return mergeSameLemma(unique, col).slice(0, 8);
}

// Saman perusmuodon rivit, joiden käännös on sama tai toisen alku (galle Adv/Num/Pron "kuinka monta, montako",
// makkáraš A "millainen" ja Pron "millainen, minkälainen"), yhdeksi riviksi sanaluokat yhdistettyinä. Eri merkitykset
// jäävät erilleen, vaikka sana toistuisi käännöksen lopussa (gosa Adv "minne" ja CC "johon, jonne, mihin, minne";
// mii me / mikä). Rivi ilman käännöstä jätetään pois, kun samalla perusmuodolla on käännetty sana (man Pron ilman
// suomennosta, kun man Adv = kuinka).
function mergeSameLemma(rows, col) {
  const plain = (r) => !r.dym && !r.form && !r.extraLang;
  const words = (r) => (r[col] || "").split(",").map((w) => fold(w.trim())).filter(Boolean);
  const startsWith = (long, short) => short.length <= long.length && short.every((w, i) => long[i] === w);
  const translated = new Set();
  const hasTranslated = (lemma) => {
    if (!translated.has(lemma)) {
      translated.add(lemma);
      if (all(`SELECT 1 FROM dictionary WHERE sme_lemma = ? AND ${col} <> '' LIMIT 1`, [lemma]).length) translated.add("+" + lemma);
    }
    return translated.has("+" + lemma);
  };
  const out = [];
  for (const r of rows) {
    if (!plain(r)) { out.push(r); continue; }
    const mine = words(r);
    if (!mine.length) {
      if (!hasTranslated(r.sme_lemma)) out.push(r);
      continue;
    }
    const i = out.findIndex((o) => plain(o) && o.sme_lemma === r.sme_lemma && o[col] &&
      (startsWith(words(o), mine) || startsWith(mine, words(o))));
    if (i < 0) { out.push(r); continue; }
    // Laajempi käännös jää näkyviin (makkáraš: millainen, minkälainen), sanaluokat yhdessä (Adv/Num/Pron)
    const keep = words(out[i]).length >= mine.length ? out[i] : r;
    const pos = [...new Set([...out[i].pos.split("/"), r.pos])].join("/");
    out[i] = { ...keep, pos };
  }
  return out;
}

// Koko sanan osumat taivutusmuotona tai liitepartikkelin kanssa samalla haulla kuin Enter (queryDatabase); form = kirjoitettu sana
function formSuggestions(text, results = null) {
  const typed = text.trim();
  if (fold(typed).length < 2 || typed.includes(" ")) return [];
  const col = LANGUAGES[settings.lang].col;
  results = results || queryDatabase(typed);
  const isForm = (r) => r.via || r.clitics || r.finClitic || r.rank === 1.2 || r.rank === 5;
  // Suorat osumat samassa järjestyksessä kuin Enterillä: missä = gos ennen pronominin mii muotoa mas
  const direct = results.filter((r) => !isForm(r) && r.rank <= 3).slice(0, 3);
  const hits = results.filter(isForm);
  // Ilman käännöstä oleva rinnakkaismuoto (mon = mun) vain, jos muuta ei ole
  const shown = hits.some((r) => r[col]) ? hits.filter((r) => r[col]) : hits;
  return [...direct, ...shown.slice(0, 3).map((r) => {
    const translated = r.via || r.finClitic;
    // Saamen muoto kursiivilla perusmuodon perässä: mus -> mun mus, minulla -> mun mus (ja oikealla haettu suomen sana)
    // Ei kursiivimuotoa, kun kirjoitettu sana on sanan oma perusmuoto (guhtemuš ilman suomennosta: ei "guhtemuš guhtemuš")
    let smeForm = translated || fold(r.sme_lemma) === fold(typed) ? null : typed;
    if (r.via) {
      const tag = settings.lang === "fin" ? samiTagOfFinCell(r.via.cell, r.pos.toUpperCase(), r.via.base, r.human) : settings.lang === "nob" ? samiTagOfNobCell(r.via.cell, r.pos.toUpperCase()) : settings.lang === "eng" ? samiTagOfEngCell(r.via.cell, r.pos.toUpperCase()) : null;
      smeForm = tag ? (loadWord(r.id).paradigm.get(tag) || [])[0] || null : null;
    }
    return { ...r, form: typed, smeForm, formNote: translated ? typed : translationOf(r, 2) };
  })];
}

function loadWord(id) {
  const word = all(`SELECT * FROM dictionary WHERE id = ?`, [id])[0];
  const paradigm = new Map();
  const grades = new Map();
  for (const r of all(
    `SELECT t.tag, p.surface, p.grade FROM paradigms p JOIN tags t ON t.id = p.tag_id WHERE p.word_id = ? ORDER BY ${paradigmOrderBy()}`, [id]
  )) {
    if (!paradigm.has(r.tag)) paradigm.set(r.tag, []);
    if (!paradigm.get(r.tag).includes(r.surface)) paradigm.get(r.tag).push(r.surface);
    if (r.grade) grades.set(r.tag + "|" + r.surface, r.grade);
  }
  // Genetiivin päämuoto ensin: sama kuin akkusatiivi (beavddi ennen rinnakkaismuotoa beavdde, viesu ennen muotoa vieso)
  const acc = paradigm.get("Sg+Acc") || [];
  if (paradigm.has("Sg+Gen")) paradigm.get("Sg+Gen").sort((x, y) => acc.includes(y) - acc.includes(x));
  // Lyhyet puhekieliset rinnakkaismuodot (girjje, beaivve; export_web_data.py allegro): merkintä taulukkoon (käyttäjä 2026-12-04)
  const allegro = new Set();
  try {
    for (const r of all(`SELECT t.tag, a.surface FROM allegro a JOIN tags t ON t.id = a.tag_id WHERE a.word_id = ?`, [id])) allegro.add(r.tag + "|" + r.surface);
  } catch (e) { /* vanha aineisto */ }
  const examples = new Map();
  for (const r of all(`SELECT lang, meaning_nr, sme, translation, source FROM examples WHERE word_id = ? ORDER BY rowid`, [id])) {
    const key = r.lang + r.meaning_nr;
    if (!examples.has(key)) examples.set(key, []);
    examples.get(key).push(r);
  }
  // Saamen passiivi (sme_passive.py: máksojuvvo, ráhkaduvvon) samaan taulukkoon Pass+-tageilla: haettu passiivimuoto
  // saa käännöksen kuten muutkin muodot (máksojuvvo ≈ maksetaan) ja näkyy Kaikki muodot -välilehdellä
  try {
    for (const r of all(`SELECT tag, surface FROM sme_passive WHERE word_id = ?`, [id])) paradigm.set("Pass+" + r.tag, [r.surface]);
  } catch (e) { /* vanha aineisto ilman passiivia */ }
  // Omistusliitteet ja vertailumuotojen essiivit (sme_extra.py): vain tekstissä esiintyneet muodot, eivät taulukossa
  try {
    for (const r of all(`SELECT tag, surface FROM sme_extra WHERE word_id = ?`, [id])) {
      if (!paradigm.has(r.tag)) paradigm.set(r.tag, []);
      if (!paradigm.get(r.tag).includes(r.surface)) paradigm.get(r.tag).push(r.surface);
    }
  } catch (e) { /* vanha aineisto */ }
  // Omistusliitemuodot ja vertailuasteiden sijamuodot (satni-px.db): taulukon Omistusliitteet-osio ja haetun muodon selitys
  // Hakusanan näköinen muoto ensin, kun sanalla on kaksi vartaloa (álbmotekonomalaš: álbmot- ennen álbmoga-)
  const lem = (word?.sme_lemma || "").toLowerCase(), common = (f) => { let k = 0; while (k < f.length && f[k].toLowerCase() === lem[k]) k++; return k; };
  for (const [tag, fs] of pxForms(id) || []) {
    if (!paradigm.has(tag)) paradigm.set(tag, []);
    for (const f of [...fs].sort((a, b) => common(b) - common(a))) if (!paradigm.get(tag).includes(f)) paradigm.get(tag).push(f);
  }
  const meanings = all(`SELECT * FROM meanings WHERE word_id = ? ORDER BY rowid`, [id])
    .map((m) => ({ ...m, examples: examples.get(m.lang + m.nr) || [] }));
  // Pohjoissaamenkieliset määritelmät (GiellaLT dict-sme) poistettu 06.12.: sanakirja on keskeneräinen ja tarkistamaton, ja
  // Giellatekno pyysi poistamaan sen (lisenssimerkintä oli virheellinen); julkaistaan myöhemmin samalla lisenssillä
  const definitions = [];
  // Lisäsuomennokset käänteisestä suomi–saame-sanakirjasta (fin_also.py: gieddi -> aho, keto, vainio)
  let alsoFin = "";
  try {
    alsoFin = all(`SELECT items FROM fin_also WHERE word_id = ?`, [id])[0]?.items || "";
  } catch (e) { /* vanha aineisto ilman lisäsuomennoksia */ }
  // Sukulaissanat muissa saamen kielissä (algu_related.py, Álgu / Kotus, CC BY 4.0)
  let related = [];
  try {
    related = all(`SELECT lang, word FROM related_sami WHERE word_id = ? ORDER BY rowid`, [id]);
  } catch (e) { /* vanha aineisto ilman taulua */ }
  return { word, paradigm, grades, allegro, meanings, definitions, alsoFin, related };
}

// --- Näkymät ---

// Aloitussivun otsikko ja tämä päivä saameksi kaikilla käyttöliittymäkielillä:
// tervehdys vuorokaudenajan mukaan ja "Odne lea gaskavahkku, skábmamánu 11. beaivi."
const SME_WEEKDAYS = ["sotnabeaivi", "vuossárga", "maŋŋebárga", "gaskavahkku", "duorastat", "bearjadat", "lávvordat"];
const SME_MONTHS_GEN = ["ođđajagemánu", "guovvamánu", "njukčamánu", "cuoŋománu", "miessemánu", "geassemánu",
  "suoidnemánu", "borgemánu", "čakčamánu", "golggotmánu", "skábmamánu", "juovlamánu"];
const smeGreeting = (h) => (h >= 5 && h < 10 ? "Buorre iđit!" : h < 17 && h >= 10 ? "Buorre beaivi!" : h >= 17 && h < 22 ? "Buorre eahket!" : "Buorre idja!");
const smeDate = (d) => `${SME_MONTHS_GEN[d.getMonth()]} ${d.getDate()}. beaivi`;

function renderToday() {
  const d = new Date();
  $("welcome-title").textContent = smeGreeting(d.getHours());
  $("today").textContent = `Odne lea ${SME_WEEKDAYS[d.getDay()]}, ${smeDate(d)}.`;
  // Käännös käyttöliittymän kielellä pienellä (QoL 3, 11.12.: uusi käyttäjä ei ymmärtänyt saamenkielistä otsikkoa)
  const h = d.getHours(), part = h >= 5 && h < 10 ? 0 : h >= 10 && h < 17 ? 1 : h >= 17 && h < 22 ? 2 : 3;
  const loc = { fi: "fi-FI", nb: "nb-NO", en: "en-GB" }[settings.uiLang] || "fi-FI";
  let day = "";
  try { day = d.toLocaleDateString(loc, { weekday: "long", day: "numeric", month: "long" }); } catch (e) { /* vanha selain */ }
  if ($("today-tr")) $("today-tr").textContent = t("greetTr")[part] + (day ? " " + t("todayIs", day) : "");
}

function showOnly(view) {
  closeFormPop();
  $("welcome").hidden = view !== "welcome";
  if (view === "welcome") {
    renderToday();
    if (typeof helpIntro === "function") helpIntro();
    if (typeof renderHome === "function") renderHome();
  }
  $("loading").hidden = view !== "loading";
  for (const id of ["results", "word", "tabs", "word-foot"]) $(id).hidden = view !== "word";
  // ?-painike ilmestyy hakupainikkeen viereen: hakupainikkeen toistonapautus ei avaa opasta (käyttäjätesti 2026-11-30)
  // Vain ?-painikkeelle (äänitesti 18.12.: koko sivun napautuseste nieli alapalkin napautuksen, kun haku piirtyi
  // uudelleen datan valmistuttua Firefoxissa)
  if ($("help-btn").hidden && view === "word") helpShownAt = performance.now();
  $("help-btn").hidden = view !== "word";  // ohje on toistaiseksi kirjoitettu vain sanakortille
  for (const t of TABS) $("panel-" + t).hidden = view !== "word" || state.tab !== t;
}

// Haun pituusraja: sama kuin hakukentän maxlength (index.html); koskee myös osoitetta #/sana/… ja jaettua tekstiä.
// 5 000 merkin haku vei 375 ms (yötesti 2026-11-14). Lausekääntäjällä on oma kenttänsä.
const MAX_QUERY = 100;
// Hakukenttään liitetty jakolinkki on usein yli 100 merkkiä (maxlength katkaisi sen, turvatesti 10.12.): avataan liitettäessä
document.getElementById("search")?.addEventListener("paste", (e) => {
  const tx = e.clipboardData?.getData("text") || "";
  if (!/#\/(lista|sanasto|harjoittele|peli)\/[A-Za-z0-9._~%-]+/.test(tx) || typeof db === "undefined" || !db) return;
  e.preventDefault();
  openShared(tx);
});
// Hakukentän ×: näkyvissä, kun kentässä on tekstiä
function syncSearchClear() { if ($("search-clear")) $("search-clear").hidden = !$("search").value; }
// Koko haku samalla kyselymuistilla (QoL 3, 11.12.: lisäkielten kysely toistui ~4 kertaa haussa, ~250 ms haku)
function search(query, index = 0, pushHistory = true) { return withQueryMemo(() => searchNow(query, index, pushHistory)); }
function searchNow(query, index = 0, pushHistory = true) {
  // Edellisen sanan ääni ei soi uudella kortilla (äänitesti 18.12.: pushState ei kutsunut sivunvaihdon stopTts:ää)
  if (typeof stopTts === "function") stopTts();
  // Hakukenttään liitetty jaettu linkki (lista, sanasto, harjoitus, peli) avataan: Windowsin ja Linuxin sovellus
  // eivät saa linkkejä selaimesta, joten liittäminen on niiden tapa avata jaettu linkki (käyttäjä 10.12.)
  if (/#\/(lista|sanasto|harjoittele|peli)\/[A-Za-z0-9._~%-]+/.test(String(query)) && db && openShared(query)) {
    $("search").value = ""; syncSearchClear(); return;
  }
  query = cleanQuery(String(query).slice(0, MAX_QUERY)).replace(/\s+/g, " ").trim();  // myös NBSP ja tuplavälit
  // Tekstistä liitetyn sanan välimerkit reunoilta (QoL 3, 11.12.: "beana." ja «beana» eivät löytyneet); * ja ? ovat
  // jokerimerkkejä, ' ja - kuuluvat sanoihin
  query = query.split(" ").map((w) => w.replace(/^[.,!;:()[\]{}"«»“”„‚¡¿…]+|[.,!;:()[\]{}"«»“”„‚¡¿…]+$/gu, "")).filter(Boolean).join(" ");
  if (!query || !db) return;
  hideSuggestions();
  $("search").value = query;
  syncSearchClear();
  const run = ++searchRun;  // uusi haku peruu kesken olevan jokerihaun
  if (isSlowWildcard(query)) { wildcardSearch(query, index, pushHistory, run); return; }
  setSearchBusy(null);
  let res = queryDatabase(query);
  // Tavuviivoin kirjoitettu yhdyssana (guovtte-olbmo-beavddi): haetaan ilman tavuviivoja, jolloin myös yhdyssanan osat
  // näkyvät (puhelintesti 14.12.: "Ei osumia"); oikeat tavuviivalliset hakusanat (e-poasta) löytyvät jo yllä
  if (!res.some((r) => r.rank < PREFIX_RANK) && /\p{L}-\p{L}/u.test(query) && !/[*?\s]/.test(query)) {
    query = query.replace(/(?<=\p{L})-(?=\p{L})/gu, "");
    res = queryDatabase(query);
  }
  // Saamen kirjaimet puuttuvat ja vaihtoehtoja on tasan yksi (cahci -> čáhci; QoL 11.12.: ennen iso "Ei osumia" -kortti,
  // vaikka aloitussivun ohje lupaa cahci = čáhci): sana auki suoraan, kortissa "Haettiin: čáhci"
  if (!res.some((r) => r.rank < PREFIX_RANK) && !/[*?\s]/.test(query)) {
    let dm = didYouMean(query, res);
    // Kaksi vaihtoehtoa, joista toinen on selvästi yleisempi (boadatgo: boađátgo = boahtit, harvinainen boađatgo = boađadit;
    // Motorola 18.12.: suomeksi "Ei osumia", norjaksi kortti): yleisempi auki, toinen jää "Tarkoititko"-riville
    if (dm.length === 2) {
      const fq = (d) => Math.max(0, ...queryDatabase(d.word).filter((r) => r.rank < PREFIX_RANK).map((r) => r.freq || 0));
      const [a, b] = dm.map(fq);
      if (a >= 10 * Math.max(b, 1)) dm = [dm[0]]; else if (b >= 10 * Math.max(a, 1)) dm = [dm[1]];
    }
    if (dm.length === 1) {
      const hit = queryDatabase(dm[0].word).filter((r) => r.rank < PREFIX_RANK);
      if (hit.length) res = [...hit.map((r) => ({ ...r, spellFix: dm[0].word })), ...res.filter((r) => !hit.some((h) => h.id === r.id))];
    }
  }
  const phrase = res.some((r) => r.rank < PREFIX_RANK) ? null : phraseSearch(query);
  if (phrase?.length) {
    // Kortti näyttää verbin muodon kuten yksin haettuna (boađe = kieltomuoto); hakukenttään jää koko haku
    // state.phrase: pxRefresh hakee koko lauseen uudelleen (yötesti 01.12.), ja osoite (#/sana/in%20boađe) sekä
    // Takaisin-paluu pitävät koko haun eivätkä pelkkää verbiä (yötesti 01.12., korjattu 04.12.)
    showSearch(query.split(" ")[1], phrase, index, pushHistory, query);
    $("search").value = query;
    syncSearchClear();
    return;
  }
  showSearch(query, res, index, pushHistory);
}
// Kaksisanainen haku (käyttäjä 2026-11-30): kieltoverbi, persoonapronomini tai suomen kieltoverbi + verbi
// (in boađe, eat mannan, ale mana, mun ledjen, en tule) löytää verbin muodon; kortin muotorivi kertoo, mikä muoto se on.
// Vain kun koko hausta ei löydy mitään.
const PHRASE_AUX = new Set([...Object.values(NEG_AUX), ...Object.values(NEG_AUX_IMPRT), "ale", "allet", "allot",
  ...Object.values(PRONOUNS), "mon", "dii", "en", "et", "ei", "emme", "ette", "eivät"]);
// Norjan pronominit vain norjankielisessä käyttöliittymässä, eikä du: se on myös saamen genetiivi (du dihte = sinun takiasi,
// du bárdni = sinun poikasi; sanaparitesti 2026-12-01)
const PHRASE_AUX_NOB = new Set(["jeg", "han", "hun", "vi", "dere", "de", "ikke"]);
function phraseSearch(query) {
  const ws = query.toLowerCase().split(" ");
  if (ws.length !== 2 || !(PHRASE_AUX.has(ws[0]) || (settings.lang === "nob" && PHRASE_AUX_NOB.has(ws[0])))) return [];
  // Vain saamen sanan muotona löytynyt, ei käännöksen kautta (eat fish englanniksi = syödä kalaa, ei eat + guolástit; yötyö 09.12.)
  // Norjan apusana (ikke kom) hakee tarkoituksella käännöksen kautta; saamen apusanan perässä pitää olla saamen sana
  const nobAux = !PHRASE_AUX.has(ws[0]);
  let sme = nobAux;
  if (!sme) try { sme = all("SELECT 1 FROM paradigms WHERE surface = ? LIMIT 1", [ws[1]]).length > 0 || all("SELECT 1 FROM dictionary WHERE sme_lemma = ? LIMIT 1", [ws[1]]).length > 0; } catch (e) { sme = true; }
  if (!sme) return [];
  const res = queryDatabase(ws[1]).filter((r) => r.rank < PREFIX_RANK && (nobAux || !r.lang && !r.fromList));
  // Vain verbin muoto (in boađe, mun ledjen); pronomini + substantiivi (du beana, mun namma) on sanapari, ei verbin haku
  if (!res.some((r) => (r.pos || "").toUpperCase() === "V")) return [];
  return [...res.filter((r) => (r.pos || "").toUpperCase() === "V"), ...res.filter((r) => (r.pos || "").toUpperCase() !== "V")];
}
// --- Sanapari (BETA, käyttäjä 2026-12-01): 2–3 sanan haku, jolle ei ole hakusanaa eikä taulukon muotoa ---
// Käännös kootaan samalla moottorilla kuin Lauseessa (saame -> suomi/norja: lauseSmeBuild, suomi -> saame: lauseParse),
// joten Lauseen säännöt ja testit koskevat myös tätä. Kortilla jokainen sana omana sirunaan (napautus avaa sanan oman
// kortin) ja muotovinkki vain varmoissa tapauksissa (pronomini substantiivin edellä genetiivissä, adjektiivin
// attribuuttimuoto). Pidemmät tekstit Lauseeseen.
const PAIR_PRON_GEN = wordMap({ mun: "mu", don: "du", son: "su", mii: "min", dii: "din", sii: "sin", moai: "munno", doai: "dudno", soai: "sudno" });
function pairQuery(q) {
  // Välimerkit pois (mu namma?, mu, namma); kaikki sanat isolla alkukirjaimella = nimi (Anne Kirste, Sámi Parlamenta)
  const ws = (q || "").replace(/[,.!?;:]+/g, " ").trim().split(/\s+/);
  if (ws.length >= 2 && ws.every((w) => /^\p{Lu}/u.test(w)) && ws.some((w) => /\p{Ll}/u.test(w))) return null;
  return settings.exp.pair && ["fin", "nob", "eng"].includes(settings.lang) && ws.length >= 2 && ws.length <= 3 &&
    ws.every((w) => /^[\p{L}-]+$/u.test(w) || (settings.lang === "eng" && /^\p{L}+['’]\p{L}+$/u.test(w))) && typeof lauseSmeBuild === "function" ? ws : null;
}
// Saame -> käyttöliittymän kieli: { out, toks } tai null, jos jokin sana on tuntematon
// Käyttäjän valitsemat merkitykset (diibmu: tunti / kello; käyttäjä 2026-12-01): sanan paikka -> { choice }, haun ajan
let pairChoice = { q: "", c: {}, open: {} };
function pairSme(text, choice = {}) {
  try {
    sentEngDict(false);
    const { ctx: c, toks } = lauseSmeBuild(text, choice);
    // Pienellä kirjoitettu tuntematon sana ei ole nimi sanaparissa (my name: my ≠ nimi, name = námmi -> väärä suunta; yötyö 10.12.)
    // Englannin kerros kääntää kieltoverbin (in dieđe = I don't know) ja iđđes/eahkes itse, vaikka sanastossa ei ole niitä (yötyö 10.12.)
    const engOwn = (x) => settings.lang === "eng" && /^(in|it|ii|ean|eat|eai|eahppi|eaba|eabá|eahpet|eahkki|eahkká|eahkkit|iđđes|eahkes)$/i.test(x.clean || "");
    if (!toks.length || toks.some((x) => x.unknown && !engOwn(x) || x.name && !/^\p{Lu}/u.test(x.clean || ""))) return null;
    const keep = sent;
    sent = { toks, sheet: null, rIndex: 0, lause: c };
    const out = sentCtx(() => sentTranslation()).replace(/[\uE000\uE001]/g, "");
    sent = keep;
    if (/\[/.test(out)) return null;
    return { out, toks, ctx: c };
  } catch (e) { console.warn("pair", e.message); return null; }
}
// Suomi -> saame (vain suomenkielinen käyttöliittymä, kuten Lause)
function pairFin(text, choice = {}) {
  if (settings.uiLang !== "fi" || settings.lang !== "fin" || typeof lauseParse !== "function") return null;
  try {
    const tk = lauseParse(text), words = tk.filter((x) => !x.punct);
    // Käyttäjän valitsema saamen sana (vaihda: kello = diibmu / biellu); avain f + sanan paikka
    tk.forEach((x, i) => { const id = choice[`f${i}`]?.id; if (id != null) { x.choice = x.candidates?.find((c) => c.id === id) || x.choice; x.userChoice = true; } });
    if (!words.length || words.some((x) => !x.known)) return null;
    const out = lauseSentence(tk);
    if (out.replace(/[.!?]$/, "").toLowerCase() === text.toLowerCase()) return null;  // ei käännetty (nimet sellaisenaan)
    return { out, tk };
  } catch (e) { console.warn("pair fi", e.message); return null; }
}
// Norja -> saame (käyttäjä 09.12.: norja samanveroiseksi): Lauseen norjan kone (lauseet-nb.js); valinnat avaimella n:sana
function pairNob(text, choice = {}) {
  if (settings.uiLang !== "nb" || settings.lang !== "nob" || typeof lauseNbTranslate !== "function") return null;
  try {
    const ch = {};
    for (const [k, v] of Object.entries(choice)) if (k.startsWith("n:") && v?.id != null) ch[k.slice(2)] = v.id;
    const out = lauseNbTranslate(text, ch), words = (typeof lauseNbLast !== "undefined" ? lauseNbLast : []).slice();
    if (!out || /\[/.test(out)) return null;  // kokonainen ilmaus (gå hjem = Mana ruoktot) ilman sanalistaa kelpaa (09.12.)
    if (out.replace(/[.!?]$/, "").toLowerCase() === text.toLowerCase()) return null;
    return { out, nb: words };
  } catch (e) { console.warn("pair nb", e.message); return null; }
}
// Englanti -> saame (käyttäjä 09.12.: englanti samanveroiseksi): Lauseen englannin kone (lauseet-en.js, norjan koneen kautta)
function pairEng(text, choice = {}) {
  if (settings.uiLang !== "en" || settings.lang !== "eng" || typeof lauseEnTranslate !== "function") return null;
  try {
    const ch = {};
    for (const [k, v] of Object.entries(choice)) if (k.startsWith("n:") && v?.id != null) ch[k.slice(2)] = v.id;
    // Verbi alussa ilman subjektia = perusmuoto kuten sanakirjassa (eat fish = borrat guoli, drive a car = vuodjit biilla):
    // pelkkä verbi tai verbi + artikkeli/omistussana; substantiiviksikin käyvä alku (fish soup) jää ennalleen (yötyö 09.12.)
    const ws = text.trim().toLowerCase().split(/\s+/);
    // Valmis ilmaus ensin (see you = Oaidnaleapmái, ei "to see you"; yötyö 10.12.)
    const verbFirst = ws.length >= 2 && ws.length <= 4 && ws[0] !== "to" && !(typeof ENL_PHRASE !== "undefined" && ENL_PHRASE[ws.join(" ")]) && typeof enlHas === "function" && enlHas(ws[0], "V")
      && (!enlHas(ws[0], "N") || /^(a|an|the|my|your|his|her|our|their|some|home|out|up|away)$/.test(ws[1]));
    const out = lauseEnTranslate(verbFirst ? "to " + text : text, ch), words = (typeof lauseNbLast !== "undefined" ? lauseNbLast : []).slice();
    if (!out || /\[/.test(out)) return null;  // kokonainen ilmaus (gå hjem = Mana ruoktot) ilman sanalistaa kelpaa (09.12.)
    if (out.replace(/[.!?]$/, "").toLowerCase() === text.toLowerCase()) return null;
    return { out, nb: words, en: true };
  } catch (e) { console.warn("pair en", e.message); return null; }
}
// Varma muotovinkki saamen sanoille: pronominin nominatiivi substantiivin edellä (mun namma -> mu namma), predikatiivinen
// adjektiivi substantiivin edellä (ođas biila -> ođđa biila). Palauttaa korjatun tekstin tai null.
function pairFix(ws, toks) {
  let changed = false;
  const out = ws.slice();
  for (let i = 0; i < toks.length - 1; i++) {
    const a = toks[i], b = toks[i + 1], w = (a.clean || "").toLowerCase();
    if (b.ctx?.pos !== "N") continue;
    // Luku + substantiivin nominatiivi (guokte beana -> guokte beatnaga): luvun jälkeen yksikön akkusatiivi/genetiivi
    if (a.ctx?.pos === "Num" && !/^(okta|akta)$/.test(a.ctx.lemma || "") && (b.ctx.tags || []).every((x) => x === "Sg+Nom")) {
      const gen = all(`SELECT p.surface FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id
        WHERE d.sme_lemma = ? AND d.pos = 'N' AND t.tag = 'Sg+Acc' LIMIT 1`, [b.ctx.lemma || ""])[0]?.surface;
      if (gen && gen.toLowerCase() !== (b.clean || "").toLowerCase()) { out[i + 1] = gen; changed = true; }
      continue;
    }
    if (PAIR_PRON_GEN[w] && i === 0) { out[i] = (/^\p{Lu}/u.test(a.clean) ? capitalize : (x) => x)(PAIR_PRON_GEN[w]); changed = true; continue; }
    if (a.ctx?.pos === "A" && !(a.ctx.tags || []).includes("Attr")) {
      const attr = all(`SELECT p.surface FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id
        WHERE d.sme_lemma = ? AND d.pos = 'A' AND t.tag = 'Attr' LIMIT 1`, [a.ctx.lemma || ""])[0]?.surface;
      if (attr && attr.toLowerCase() !== w) { out[i] = attr; changed = true; }
    }
  }
  return changed ? out : null;
}
// Pronomini + substantiivi yhdellä sanalla (mu namma = nammán): omistusliitetaulusta
function pairOneWord(toks) {
  if (!pxDb || toks.length !== 2) return null;
  const px = { mu: "PxSg1", du: "PxSg2", su: "PxSg3", min: "PxPl1", din: "PxPl2", sin: "PxPl3", munno: "PxDu1", dudno: "PxDu2", sudno: "PxDu3" }[(toks[0].clean || "").toLowerCase()];
  const n = toks[1];
  if (!px || n.ctx?.pos !== "N") return null;
  const id = all(`SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = 'N' ORDER BY id LIMIT 1`, [n.ctx.lemma || ""])[0]?.id;
  const forms = id && pxForms(id);
  if (!forms) return null;
  for (const tag of n.ctx.tags || []) { const f = forms.get(`${tag}+${px}`); if (f?.length) return { form: f[0], lemma: n.ctx.lemma }; }
  return null;
}
// Saamen sana tunnistettu vain korjattuna (ollugo maksit -> máksit; käyttäjä 2026-12-01): oikea kirjoitusasu
// otsikkoon ja "Tarkoititko"-riville, ettei kortti näytä väärää asua. Iso alkukirjain säilyy.
const pairPlain = (s) => s.replace(/[áčđŋšŧž]/g, (ch) => "acdnstz"["áčđŋšŧž".indexOf(ch)]);
function pairSpelled(ws, toks) {
  if (toks.length !== ws.length || toks.some((x) => x.mweTail || x.name || x.num)) return null;
  let changed = false;
  const out = ws.map((w, i) => {
    const c = toks[i].word || "";
    // Vain puuttuvat saamen kirjaimet (maksit -> máksit, cahci -> čáhci): muu korjaus voi olla oikean muunnelman
    // vaihtamista (deike on oikein, sanakirjassa vain deikke), joten se jää näyttämättä
    if (!c || c === w.toLowerCase() || pairPlain(c) !== w.toLowerCase()) return w;
    changed = true;
    return /^\p{Lu}/u.test(w) ? capitalize(c) : c;
  });
  return changed ? out : null;
}
// Sanaparin käännös: { sme, fin, shown } (shown = korjattu asu tai null) tai null, jos korttia ei tehdä
function pairBuild(ws, choice = {}) {
  const text = ws.join(" ");
  // Englannin sanasto latautuu taustalla: ennen sitä saamen sanat olisivat tuntemattomia ja haku menisi englanti -> saame
  // -reitille (in dieđe = "Dieđe"); kortti piirretään, kun sanasto on ladattu (yötyö 10.12.)
  if (settings.lang === "eng" && typeof enlDict === "function" && typeof enlLoadDict === "function" && !Object.keys(enlDict()).length) {
    const q = state.query;
    enlLoadDict(() => { if (state.query === q) renderPairCard(q); });
    return null;
  }
  let sme = pairSme(text, choice), fin = null, words = ws;
  if (sme) {
    const sp = pairSpelled(ws, sme.toks);
    if (sp) { const s2 = pairSme(sp.join(" "), choice); if (s2) { words = sp; sme = s2; } }
    // Englannin käännöskerros ei liitä sanoihin saamen jäsennystä (ctx), joten korjaus jäsennetään suomen kautta
    // (mun namma -> mu namma, ođas biila -> ođđa biila myös englanniksi; testi 17.12., S17)
    let fixToks = sme.toks;
    if (!fixToks.some((x) => x.ctx)) { const l0 = settings.lang; try { settings.lang = "fin"; fixToks = lauseSmeBuild(words.join(" "), choice).toks; } catch (e) { fixToks = sme.toks; } finally { settings.lang = l0; } }
    const f = pairFix(words, fixToks);
    if (f) { const s2 = pairSme(f.join(" "), choice); if (s2) { words = f; sme = s2; } }
  } else fin = pairFin(text, choice) || pairNob(text, choice) || pairEng(text, choice);
  if (!sme && !fin) return null;
  const shown = words.join(" ");
  return { sme, fin, shown: shown.toLowerCase() !== text.toLowerCase() ? shown : null };
}
function renderPairCard(query) { return withQueryMemo(() => renderPairCardNow(query)); }
function renderPairCardNow(query) {
  const ws = pairQuery(query);
  if (!ws) return false;
  // Valinnat haun ja kielen mukaan: toisen kielen merkityslista on eri järjestyksessä (kello vs. ur)
  const pq = `${query}|${settings.lang}|${settings.uiLang}`;
  if (pairChoice.q !== pq) pairChoice = { q: pq, c: {}, open: {} };
  const built = pairBuild(ws, pairChoice.c);
  if (!built) return false;
  const { sme, fin } = built, fix = built.shown;
  const chips = [];
  if (sme) {
    for (const tok of sme.toks) {
      if (tok.mweTail) continue;
      const lemma = tok.lemma || tok.word || tok.clean, tag = tok.ctx?.tags?.[0];
      // Muut merkitykset valittavina (enintään 4): napautus kääntää parin uudelleen sillä merkityksellä
      const alts = (tok.opts || []).map((o, k) => [o, k]).filter(([o], k, a) => o && a.findIndex(([x]) => x === o) === k).slice(0, 4);
      chips.push({ word: tok.clean, lemma, info: [lemma.toLowerCase() !== (tok.clean || "").toLowerCase() ? "→ " + lemma : "", tag ? describeTag(tag) : ""].filter(Boolean).join(" · "),
        tr: sentShow(sentWordText(tok)), alts: alts.length > 1 && !tok.fixed ? alts : null, cur: tok.choice || 0, key: `${tok.cx},${tok.cy}` });
    }
  } else if (fin.nb) {
    for (const x of fin.nb) {
      const alts = (x.cands || []).filter((c, k, a) => a.findIndex((y) => y.sme_lemma === c.sme_lemma) === k).slice(0, 4).map((c) => [c.sme_lemma, c.id]);
      chips.push({ word: x.raw, lemma: x.chosen.sme_lemma, info: "", tr: x.chosen.sme_lemma, alts: alts.length > 1 ? alts : null, cur: x.chosen.id, key: `n:${x.w}`, byId: true });
    }
  } else {
    fin.tk.forEach((tk, i) => {
      if (tk.punct) return;
      const f = lauseSamiForm(fin.tk, i);
      if (!f || !f.form) return;
      // Muut saamen sanat valittavina (enintään 4, eri perusmuodot): napautus kääntää parin uudelleen
      const alts = (tk.candidates || []).filter((c, k, a) => a.findIndex((x) => x.sme_lemma === c.sme_lemma) === k).slice(0, 4).map((c) => [c.sme_lemma, c.id]);
      chips.push({ word: tk.raw, lemma: f.base || f.form, info: [f.base && f.base !== f.form ? "→ " + f.base : "", f.tag ? describeTag(f.tag) : ""].filter(Boolean).join(" · "), tr: f.form,
        alts: alts.length > 1 ? alts : null, cur: tk.choice?.id, key: `f${i}`, byId: true });
    });
  }
  const out = (sme ? sme.out : fin.out).replace(/[.!?]$/, "");
  const one = sme ? pairOneWord(sme.toks) : null;
  $("lemma").textContent = fix || query;
  $("pos-badge").textContent = t("pairBadge");
  $("pos-badge").hidden = false;
  $("word-sub").hidden = false;
  // Erisnimet ja kansallisuussanat isolla (Sámi language, I am, Kautokeino, Ánte; yötyö 09.12.)
  const keepCap = /^(I|Sámi|Sami|English|Finnish|Norwegian|Swedish|Russian)\b/.test(out) || (sme?.toks?.[0] && (sme.toks[0].name || /^\p{Lu}/u.test(sme.toks[0].lemma || "")));
  $("translation").textContent = "≈ " + (keepCap ? out : out.charAt(0).toLowerCase() + out.slice(1));
  $("trans-box").classList.remove("plain");
  $("trans-box").classList.add("suggested");
  $("missing-line").hidden = true;
  $("search-parts").hidden = true;
  $("pair-note").textContent = t("pairNote");
  $("pair-hint").hidden = !fix;
  if (fix) $("pair-hint").innerHTML = t("pairFix", esc(fix), esc(query));
  { const h = $("pair-chips").previousElementSibling; if (h && h.classList.contains("pair-h")) h.hidden = !chips.length; }
  $("pair-chips").innerHTML = chips.map((c) => `<div class="pair-item"><button type="button" class="pair-chip" data-pair-word="${esc(c.lemma)}"><b lang="${sme ? "se" : fin?.en ? "en" : fin?.nb ? "nb" : "fi"}">${esc(c.word)}</b>` +
    `<small>${esc(c.info)}</small><span>${esc(c.tr)} <i class="chev" aria-hidden="true">›</i></span></button>` +
    // Pieni "vaihda" sirun alla (käyttäjä 2026-12-01); avattuna muut merkitykset valittavina
    (c.alts ? (pairChoice.open[c.key]
      ? `<div class="pair-alts" role="group" aria-label="${esc(t("pairAlts"))}">` + c.alts.map(([o, k]) =>
        `<button type="button" class="pair-alt${k === c.cur ? " on" : ""}" aria-pressed="${k === c.cur}" data-pair-key="${c.key}" data-pair-${c.byId ? "id" : "opt"}="${k}"${c.byId ? ' lang="se"' : ""}>${esc(o)}</button>`).join("") + `</div>`
      : `<button type="button" class="pair-swap" data-pair-swap="${c.key}" aria-expanded="false">${esc(t("pairSwap", c.alts.length))}</button>`) : "") +
    `</div>`).join("");
  $("pair-one").hidden = !one;
  if (one) $("pair-one").innerHTML = t("pairOne", `<button type="button" class="link-btn" data-pair-word="${esc(one.form)}">${esc(one.form)}</button>`);
  $("pair-lause").hidden = !(settings.exp.lause && lauseUiOk());
  // Kaiutin (käyttäjä 2026-12-01): saamenkielinen puoli ääneen, kuten Lauseessa (haku saameksi: korjattu asu;
  // suomeksi: käännös)
  state.pairSay = sme ? (fix || ws.join(" ")) : out;
  $("speak-btn").hidden = false;
  $("pair-card").hidden = false;
  return true;
}
function showSearch(query, results, index = 0, pushHistory = true, phrase = null) {
  state.query = query;
  state.phrase = phrase;
  state.results = results;
  if ($("pair-card")) { $("pair-card").hidden = true; $("trans-box").classList.remove("suggested"); }
  renderDidYouMean(query, state.results);
  renderPlaceNames(query);
  state.showPrefix = false;
  state.resultsOpen = false;
  state.index = index;

  const hash = `#/sana/${encodeURIComponent(phrase || query)}${index ? "/" + index : ""}`;
  if (location.hash !== hash) history.pushState(null, "", hash);

  $("px-offer").hidden = true;
  if (!state.results.length) {
    // Ei osumia: sovelluksissa omistusliitemuodot ovat jo auki tai aukeamassa (haku uudelleen, kun valmis); verkossa
    // tarjotaan erillinen lataus (33 Mt), ettei kirjoitusvirhe lataa sitä huomaamatta
    if (!pxDb && (IS_ANDROID || IS_DESKTOP || pxWebCached)) { const q0 = query; loadPx().then((d) => { if (d && state.query === q0 && !state.results.length) search(q0, index, false); }); }
    // Omistusliitehaku vain 1–2 sanalle (lauseelle tarjotaan Lausetta; yötyö 10.12.)
    $("px-offer").hidden = !!pxDb || IS_ANDROID || IS_DESKTOP || pxWebCached || !query.replace(/[*?\s]/g, "") || query.trim().split(/\s+/).length >= 3;
    showOnly("word");
    $("results").hidden = true;
    $("tabs").hidden = true;
    $("word-foot").hidden = true;
    $("grad-sum").hidden = true;
    $("der-of-line").hidden = true;  // edellisen sanan sanaperhe- tai johdosrivi pois
    $("dialect-line").hidden = true;  // edellisen sanan "Myös: olu" -rivi pois (käyttäjän kuva 2026-12-01)
    $("principal").hidden = true;
    $("word-forms").hidden = true;
    $("help-btn").hidden = true;
    $("fam-foot").hidden = true;
    for (const t of TABS) $("panel-" + t).hidden = true;
    $("lemma").textContent = t("noHits", query);
    delete $("lemma").dataset.copy;
    $("lemma").removeAttribute("title");
    $("pos-badge").hidden = true;
    $("word-sub").hidden = true;
    $("fav-btn").hidden = true;
    $("share-word-btn").hidden = true;
    $("speak-btn").hidden = true;
    $("report-btn").hidden = true;
    $("word-links").hidden = true;
    // Edellisen sanan käännös ei palaa (fitTranslation kirjoitti state.transParts takaisin; käyttäjätesti 2026-11-30)
    state.transParts = [];
    state.transMore = false;
    for (const id of ["fallback-line", "pivot-fin-line", "apertium-line", "eng-mt-line", "der-fin-line", "notrans-line"]) if ($(id)) $(id).hidden = true;
    // Liian lyhyt jokerihaku (*a*, **): kerrotaan, montako kirjainta tarvitaan (käyttäjätesti 2026-11-30)
    $("translation").textContent = /[*?]/.test(query) && !isWildcard(query) ? t("wildTooShort", wildMinLetters(query)) : t("noHitsHint");
    $("trans-box").classList.add("plain");
    // Ilmoita puuttuvasta sanasta (2026-11-24): ei tyhjälle eikä pelkille jokerimerkeille
    $("missing-line").hidden = !query.replace(/[*?\s]/g, "");
    renderSearchParts(query);
    $("form-translation").hidden = true;  // edellisen sanan rivit pois
    $("extra-translations").hidden = true;
    $("more-meanings").innerHTML = "";
    $("more-meanings").hidden = true;
    $("gradation").innerHTML = "";
    $("word-info").textContent = "";
    renderPairCard(query);
    const phrase = renderPhraseCard(query);
    // Kolme tai useampi sana ilman osumaa: tarjotaan Lause-käännöstä (kuten jaettu teksti; yötyö 10.12.)
    let lo = $("lause-offer");
    if (!lo) { lo = document.createElement("p"); lo.id = "lause-offer"; lo.className = "px-offer"; lo.innerHTML = '<button type="button" class="cl-chip"></button>'; $("missing-line").before(lo); }
    lo.firstChild.textContent = t("lauseOffer");
    lo.firstChild.onclick = () => openSharedLause(query);
    lo.hidden = !!phrase || !lauseUiOk() || query.trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length < 3;
    renderTypoLine(query);
    return;
  }
  if ($("phrase-line")) $("phrase-line").hidden = true;
  if ($("lause-offer")) $("lause-offer").hidden = true;
  if ($("typo-line")) $("typo-line").hidden = true;
  $("search-parts").hidden = true;
  renderResults();
  selectResult(Math.min(index, state.results.length - 1), pushHistory);
  // Yksi tulos: sama sana ja käännös näkyvät kortissa, joten tulosriviä ei toisteta (käyttäjä 2026-11-25)
  $("results").hidden = state.results.length <= 1;
}

// Kirjoitusvirheen ehdotukset, kun mitään ei löytynyt (QoL 3, 11.12.: cahcci ei ehdottanut čáhcia): saamen hakusanat ja
// käännöskielen sanat, joihin on 1 (lyhyt sana) tai 2 muokkausta (lisäys, poisto, vaihto, vierekkäisten vaihto).
// Vertailu ilman tarkkeita (č = c, á = a), joten puuttuvat saamen kirjaimet eivät maksa mitään. Sanalistat ladataan
// kerran tietokantaa kohden vasta ensimmäisellä hudilla.
const typoFold = (s) => fold(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/ŋ/g, "n").replace(/ŧ/g, "t");
let typoCache = null;
function typoWords(lang) {
  if (!typoCache || typoCache.db !== db) typoCache = { db, sme: null, tr: {} };
  if (!typoCache.sme) {
    const m = new Map();
    for (const r of allRaw("SELECT sme_lemma AS w, coalesce(freq, 0) AS f FROM dictionary")) {
      if (!r.w || /\s/.test(r.w)) continue;
      const k = typoFold(r.w), o = m.get(k);
      if (!o || r.f > o.f) m.set(k, { w: r.w, f: r.f, sme: true });
    }
    typoCache.sme = [...m.entries()];
  }
  if (lang && !typoCache.tr[lang]) {
    const [a, b] = tsRange(lang);
    typoCache.tr[lang] = allRaw("SELECT fold AS w, count(*) AS f FROM trans_search WHERE rowid BETWEEN ? AND ? AND lang = ? GROUP BY fold", [a, b, lang])
      .filter((r) => r.w && !/\s/.test(r.w)).map((r) => [typoFold(r.w), { w: r.w, f: r.f, sme: false }]);
  }
  return typoCache.sme.concat(lang ? typoCache.tr[lang] : []);
}
// Sanalistat taustalla paloina heti käynnistyksen jälkeen (yötesti 18.12.: OnePlussalla ensimmäinen huti jumitti ~5 s,
// josta ~3,8 s näiden listojen latausta): yksi rowid-väli kerrallaan, palojen välissä tauko, jottei käyttö takkua.
// Jos huti tulee ennen kuin palat ovat valmiit, typoWords lataa loput kerralla kuten ennen.
function typoPreload() {
  if (!db) return;
  const d = db, lang = LANGUAGES[settings.lang]?.main || settings.lang === "eng" ? settings.lang : null;
  const steps = [];
  if (!(typoCache && typoCache.db === d && typoCache.sme)) {
    const r = all("SELECT min(rowid) AS a, max(rowid) AS b FROM dictionary")[0] || {}, m = new Map();
    for (let a = r.a || 1; a <= (r.b || 0); a += 8000) steps.push(() => {
      for (const x of allRaw("SELECT sme_lemma AS w, coalesce(freq, 0) AS f FROM dictionary WHERE rowid BETWEEN ? AND ?", [a, a + 7999])) {
        if (!x.w || /\s/.test(x.w)) continue;
        const k = typoFold(x.w), o = m.get(k);
        if (!o || x.f > o.f) m.set(k, { w: x.w, f: x.f, sme: true });
      }
    });
    steps.push(() => { if (!typoCache || typoCache.db !== d) typoCache = { db: d, sme: null, tr: {} }; if (!typoCache.sme) typoCache.sme = [...m.entries()]; });
  }
  if (lang && !(typoCache && typoCache.db === d && typoCache.tr[lang])) {
    const c = new Map();
    steps.push(() => {
      const [a, b] = tsRange(lang);
      for (let x = a; x <= b; x += 20000) steps.splice(steps.length - 1, 0, () => {
        for (const r of allRaw("SELECT fold AS w, count(*) AS f FROM trans_search WHERE rowid BETWEEN ? AND ? AND lang = ? GROUP BY fold", [x, Math.min(b, x + 19999), lang]))
          if (r.w && !/\s/.test(r.w)) c.set(r.w, (c.get(r.w) || 0) + r.f);
      });
    });
    steps.push(() => {
      if (!typoCache || typoCache.db !== d) typoCache = { db: d, sme: null, tr: {} };
      if (!typoCache.tr[lang]) typoCache.tr[lang] = [...c].sort((p, q) => (p[0] < q[0] ? -1 : p[0] > q[0] ? 1 : 0)).map(([w, f]) => [typoFold(w), { w, f, sme: false }]);
    });
  }
  const next = () => {
    if (db !== d || !steps.length) return;
    try { steps.shift()(); } catch (e) { return; }  // virhe: typoWords hoitaa hudin kuten ennen
    setTimeout(next, 30);
  };
  next();
}
// Rajattu muokkausetäisyys (vierekkäisten vaihto = 1); yli rajan -> raja + 1
function typoDist(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let p2 = null, p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    let low = i;
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
      c.push(v);
      if (v < low) low = v;
    }
    if (low > max) return max + 1;
    p2 = p; p = c;
  }
  return p[b.length];
}
function typoSuggest(query) {
  const q = typoFold(String(query).trim());
  if (q.length < 3 || /[\s*?]/.test(q) || !db) return [];
  const max = q.length <= 5 ? 1 : 2;
  const lang = LANGUAGES[settings.lang]?.main || settings.lang === "eng" ? settings.lang : null;
  let words;
  try { words = typoWords(lang); } catch (e) { return []; }
  const hits = [];
  for (const [k, o] of words) {
    if (Math.abs(k.length - q.length) > max || k === q) continue;
    const d = typoDist(q, k, max);
    if (d <= max) hits.push({ ...o, d });
  }
  // Tasapelissä sama alkukirjain ensin (cahcci: čáhci ennen áhččia), sitten saame ja yleisyys
  for (const h of hits) h.first = typoFold(h.w)[0] === q[0];
  hits.sort((x, y) => x.d - y.d || (y.first - x.first) || (y.sme - x.sme) || y.f - x.f);
  const seen = new Set();
  return hits.filter((h) => { const k = h.w.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 5);
}
function renderTypoLine(query) {
  let el = $("typo-line");
  if (!el) { el = document.createElement("p"); el.id = "typo-line"; el.className = "typo-line"; $("missing-line").before(el); }
  const sug = typoSuggest(query);
  el.hidden = !sug.length;
  if (!sug.length) { el.innerHTML = ""; return; }
  el.innerHTML = `<span>${esc(t("didYouMean"))}</span> ` + sug.map((h) =>
    `<button type="button" class="cl-chip" data-typo="${esc(h.w)}"${h.sme ? ' lang="se"' : ""}>${esc(h.w)}</button>`).join(" ");
  for (const b of el.querySelectorAll("[data-typo]")) b.onclick = () => search(b.dataset.typo);
}

// Haku ei löytänyt sanaa: yhdyssanan osat kuten kuvahaussa (váralašvuođadieđáhusaid = váralašvuođa + dieđáhusaid),
// osien käännökset ja koko sanan suomennos korpuksen mukaan (≈ vaaratiedotteiden). Sanaparit ladataan tarvittaessa.
function searchCompoundInfo(word, named = false) {
  const keep = { from: settings.ocrFrom, to: settings.ocrTo };
  settings.ocrFrom = "sme"; settings.ocrTo = ["fin", "nob"].includes(settings.lang) ? settings.lang : keep.to;
  try {
    const parts = splitCompound(word);
    return parts ? compoundPartsInfo(parts, { named }) : null;
  } finally { settings.ocrFrom = keep.from; settings.ocrTo = keep.to; }
}
function renderSearchParts(query) {
  const box = $("search-parts");
  box.hidden = true;
  box.innerHTML = "";
  const word = query.trim().toLowerCase();
  if (word.length < 8 || /[\s*?]/.test(word)) return;
  const named = /^\p{Lu}/u.test(query.trim());
  const info = searchCompoundInfo(word, named);
  if (!info || !info.parts?.length) return;
  const draw = (inf) => {
    const rows = inf.parts.map((p, k) => `<div class="sp-row"><a class="sp-sme" href="#/sana/${encodeURIComponent(p.base || p.word)}">${k ? "+ " : ""}${esc(p.word)}</a>` +
      `<span class="sp-fi">${esc(p.trans || "–")}${p.base && p.base !== p.word ? ` <span class="muted">(${esc(p.base)})</span>` : ""}</span></div>`).join("");
    // Koko sanan suomennos vain korpuksesta varmistettuna (98 % oikea sija ja luku, ei keksittyjä sanoja); arvattu
    // yhdistelmä (aktiivinentukea) jää pois, osat käännöksineen näkyvät aina
    const whole = !inf.trans ? "" : inf.guessed
      ? `<div class="sp-whole sp-guess">${esc(inf.trans)} <span class="muted small">(${esc(t("cmpPartsMeaning"))})</span></div>`
      : `<div class="sp-whole">≈ ${esc(inf.trans)}</div>`;
    box.innerHTML = `<div class="sp-head">${esc(t("ocrParts"))}</div>${whole}${rows}`;
    box.hidden = false;
  };
  draw(info);
  // Suomeksi ja norjaksi: koko sanan käännös vaatii sanaparit (Leipzig); ladataan ja piirretään uudelleen
  if (["fin", "nob", "eng"].includes(settings.lang) && !(ngramDb && ngramLang === settings.lang) && db) {
    ngramForSearch = true;
    loadNgram().then(() => {
      if (state.query !== query || state.results.length) return;
      const again = searchCompoundInfo(word, named);
      if (again) draw(again);
    }).finally(ngramForSearchDone);
  } else if (ngramForSearch) ngramForSearchDone();
}

// "Tarkoititko": saamen erikoiskirjaimet lisättyinä (a -> á, c -> č, d -> đ, n -> ŋ, s -> š, t -> ŧ, z -> ž). Suomalaisella näppäimistöllä
// erikoiskirjaimet jäävät helposti pois, ja a/á voi muuttaa sanan kokonaan (boađatgo = boađadit, boađátgo = boahtit).
// Ehdotus näytetään, jos haku ei löytänyt mitään, tai jos vaihtoehto on korpuksessa selvästi yleisempi sana (10 x).
// Suomen- tai norjankieliselle haulle (käännösosuma) ei ehdoteta mitään.
// Vain lisäys (a -> á), ei poistoa: erikoiskirjain jää pois, kun sitä ei saa näppäimistöltä, mutta harvoin kirjoitetaan
// vahingossa. Poistava ehdotus hämäisi: oikein kirjoitettu áddet (ymmärtää) -> addet (antaa).
const LETTER_PAIRS = { a: "á", c: "č", d: "đ", n: "ŋ", s: "š", t: "ŧ", z: "ž" };
function letterVariants(word) {
  const spots = [...word].map((c, i) => (LETTER_PAIRS[c] ? i : -1)).filter((i) => i >= 0).slice(-10);
  const out = [];
  for (let mask = 1; mask < 1 << spots.length; mask++) {
    const chars = [...word];
    spots.forEach((pos, b) => { if (mask & (1 << b)) chars[pos] = LETTER_PAIRS[chars[pos]]; });
    out.push(chars.join(""));
  }
  return out;
}
let SUGGEST_FACTOR = 10;  // vaihtoehdon oltava näin monta kertaa yleisempi kuin löydetty sana
function didYouMean(query, results) {
  if (/[*?]/.test(query)) return [];
  const q = fold(query);
  if (results.some((r) => r.rank > 1.2 && r.rank < 5 && !r.clitics)) return [];
  const sami = results.filter((r) => r.clitics || SAMI_HIT_RANKS.includes(r.rank));
  // vaihtoehdot koko sanasta ja liitepartikkelin kanssa vartalosta (boadatgo -> boađát + go)
  const cands = new Map(letterVariants(q).map((v) => [v, ""]));
  for (const c of CLITICS) if (q.endsWith(c) && q.length - c.length >= 2) {
    for (const v of [q.slice(0, -c.length), ...letterVariants(q.slice(0, -c.length))]) if (!cands.has(v)) cands.set(v, c);
  }
  if (!cands.size) return [];
  // myös isolla alkukirjaimella (erisnimet: danmarkun -> Dánmárkun)
  for (const [v, c] of [...cands]) if (!cands.has(capitalize(v))) cands.set(capitalize(v), c);
  const words = [...cands.keys()];
  const col = LANGUAGES[settings.lang].col;
  // Paloina: pitkästä sanasta tulee yli 1 000 vaihtoehtoa, ja Androidin vanha SQLite (ennen 3.32, esim. Android 11)
  // hyväksyy enintään 999 parametria kyselyssä (sql.js ja uudet 32 766)
  const rows = [];
  for (let i = 0; i < words.length; i += SQL_IN_CHUNK) {
    const part = words.slice(i, i + SQL_IN_CHUNK), marks = part.map(() => "?").join(",");
    rows.push(...all(`SELECT p.surface AS v, d.id, d.sme_lemma, d.pos, d.freq, d.${col} AS tr FROM paradigms p
                    JOIN dictionary d ON d.id = p.word_id WHERE p.surface IN (${marks})
                    UNION SELECT d.sme_lemma, d.id, d.sme_lemma, d.pos, d.freq, d.${col} FROM dictionary d
                    WHERE d.lemma_fold IN (${marks})`, [...part, ...part]));
  }
  const current = Math.max(0, ...sami.map((r) => r.freq || 0));
  const shown = new Set(sami.map((r) => r.id));
  const best = new Map();  // ehdotettu sana -> yleisin perusmuoto
  for (const r of rows) {
    if (shown.has(r.id) || !r.tr) continue;
    if (sami.length && (r.freq || 0) < Math.max(1000, current * SUGGEST_FACTOR)) continue;
    const word = r.v + (cands.get(r.v) ?? cands.get(fold(r.v)) ?? "");
    if (fold(word) === q) continue;  // sama kirjoitusasu kuin haussa (toinen sana): ei ehdotusta
    if (!best.has(word) || (r.freq || 0) > (best.get(word).freq || 0)) best.set(word, r);
  }
  return [...best.entries()].sort((a, b) => (b[1].freq || 0) - (a[1].freq || 0)).slice(0, 2)
    .map(([word, r]) => ({ word, id: r.id, lemma: r.sme_lemma, pos: r.pos, trans: splitList(r.tr)[0] }));
}
// "Tarkoititko" Muut kielet -asetuksessa valituille kielille: sama hakusana erikoiskirjaimin ja tarkkein (arbol -> árbol,
// vyevdi -> vyevdi, cuvgat -> čuvgat). Hakusanat ilman erikoiskirjaimia ovat taulussa trans_bare (export_web_data.py).
// Samat säännöt kuin pohjoissaamessa: ei ehdotusta, jos haku löysi suomen- tai norjankielisen käännöksen tai sanan
// tällä kielellä, ja jos haku löysi saamen sanan, ehdotetun sanan on oltava selvästi yleisempi.
const EXTRA_LETTERS = { đ: "d", ŋ: "n", ŧ: "t", æ: "ae", ø: "o", ß: "ss", ł: "l" };
function withoutLetters(text) {
  return text.toLowerCase().replace(/[đŋŧæøßł]/g, (c) => EXTRA_LETTERS[c]).normalize("NFD").replace(/\p{M}/gu, "");
}
// Ehdotus vain lisää puuttuvia kirjaimia (arbol -> árbol), ei vaihda kirjoitettuja (maŋŋá ei ole mánná, Réunion ei reunión)
function addsLettersOnly(typed, term) {
  const a = [...typed], b = [...term];
  if (a.length !== b.length) return typed === withoutLetters(typed);  // æ -> ae: vain, jos haussa ei ole erikoiskirjaimia
  return a.every((c, i) => c === b[i] || c === withoutLetters(b[i]));
}
function extraDidYouMean(query, results) {
  if (/[*?]/.test(query)) return [];
  const extra = extraSearchLangs();
  if (!extra.length) return [];
  if (results.some((r) => (r.rank > 1.2 && r.rank < 5 && !r.clitics) || (r.extraLang && r.rank < PREFIX_RANK))) return [];
  const q = fold(query.trim());
  let terms = [];
  try {
    terms = all(`SELECT DISTINCT lang, term FROM trans_bare WHERE bare = ? AND lang IN (${extra.map(() => "?").join(", ")})`,
                [withoutLetters(q), ...extra]).filter((r) => r.term !== q && addsLettersOnly(q, r.term));
  } catch (e) { return []; }  // vanha tietokanta ilman taulua
  const sami = results.filter((r) => r.clitics || SAMI_HIT_RANKS.includes(r.rank));
  const current = Math.max(0, ...sami.map((r) => r.freq || 0));
  const col = LANGUAGES[settings.lang].col;
  const out = [];
  for (const { lang, term } of terms) {
    const r = all(
      `SELECT d.id, d.sme_lemma, d.pos, d.freq, d.${col} AS tr, d.${LANGUAGES[lang].col} AS own FROM trans_search t
       JOIN dictionary d ON d.id = t.word_id WHERE t.lang = ? AND (t.fold = ? OR t.fold LIKE ? ESCAPE '\\' OR t.fold LIKE ? ESCAPE '\\' OR t.fold LIKE ? ESCAPE '\\')
       ORDER BY d.freq DESC LIMIT 1`, [lang, term, `${likeEsc(term)},%`, `%, ${likeEsc(term)},%`, `%, ${likeEsc(term)}`])[0];
    if (!r || (sami.length && (r.freq || 0) < Math.max(1000, current * SUGGEST_FACTOR))) continue;
    const word = splitList(r.own).find((x) => fold(x) === term) || term;  // alkuperäinen kirjoitusasu (æ, ø)
    out.push({ word, id: r.id, lemma: r.sme_lemma, pos: r.pos, trans: splitList(r.tr)[0], lang, freq: r.freq || 0 });
  }
  return out.sort((a, b) => b.freq - a.freq).slice(0, 2);
}
// Hakukielen oma muunnelma puuttuvin ä/ö/å/æ/ø (käyttäjä 11.12.: kasi löysi vain gávcceš-sanan eikä tarjonnut käsi-sanaa):
// ehdotus, kun haun osumat ovat harvinaisia ja muunnelman sana paljon yleisempi (sama sääntö kuin muissa ehdotuksissa)
// Sama sana vain kerran (QoL 11.12.: sapmi -> kaksi "Sápmi"-sirua, toinen englannin lisäkieleltä)
const dymUnique = (list) => { const seen = new Set(); return list.filter((x) => { const k = x.id ?? x.word; if (seen.has(k)) return false; seen.add(k); return true; }); };
function ownLetterDidYouMean(query, results) {
  const lang = settings.lang, w = String(query || "").trim();
  if (!["fin", "nob"].includes(lang) || /[*?\s]/.test(w) || results?.[0]?.spellFix) return [];
  const vs = letterVariantsWithHits(uiLetterVariants(w, lang).filter((x) => /[äöåæø]/i.test(x)), lang);
  if (!vs.length) return [];
  const current = Math.max(0, ...(results || []).filter((r) => r.rank < PREFIX_RANK).map((r) => r.freq || 0));
  const col = LANGUAGES[lang].col, out = [];
  for (const v of vs) {
    const r = queryDatabaseRaw(v).filter((x) => x.rank < PREFIX_RANK).sort((a, b) => (b.freq || 0) - (a.freq || 0))[0];
    if (!r || (r.freq || 0) < Math.max(1000, current * SUGGEST_FACTOR) || out.some((o) => o.id === r.id)) continue;
    out.push({ word: v, id: r.id, lemma: r.sme_lemma, pos: r.pos, trans: splitList(r[col] || "")[0] || "", freq: r.freq || 0 });
    if (out.length >= 2) break;
  }
  return out;
}
// Norjan saamenkieliset paikannimet (kartverket_names.py, Kartverket CC BY 4.0): haku saamen- tai
// norjankielisellä nimellä näyttää vastineen (Guovdageaidnu – Kautokeino, taajama)
function renderPlaceNames(query) {
  const box = $("place-hits");
  if (!box) return;
  let rows = [];
  const q = (query || "").trim();
  if (q.length >= 3) {
    try {
      rows = all(`SELECT sme, nob, smj, sma, type, municipality FROM placenames WHERE sme = ? COLLATE NOCASE OR nob = ? COLLATE NOCASE LIMIT 4`, [q, q]);
    } catch (e) { /* vanha aineisto ilman taulua */ }
  }
  box.hidden = !rows.length;
  box.innerHTML = rows.length ? `<span>${esc(t("placeName"))}</span>` + rows.map((r) => {
    const typ = t("placeTypes")[r.type] || "";
    const other = [r.smj && `${t("langName").smj} ${r.smj}`, r.sma && `${t("langName").sma} ${r.sma}`].filter(Boolean).join(", ");
    return `<div class="place-hit"><b lang="se">${esc(r.sme)}</b> – <span lang="no">${esc(r.nob)}</span>` +
      ` <span class="muted small">${esc([typ, r.municipality].filter(Boolean).join(", "))}${other ? " · " + esc(other) : ""}</span></div>`;
  }).join("") + `<div class="muted small">${esc(t("placeSource"))}</div>` : "";
}

function renderDidYouMean(query, results) {
  const box = $("did-you-mean");
  const list = dymUnique([...ownLetterDidYouMean(query, results), ...didYouMean(query, results), ...extraDidYouMean(query, results)]).slice(0, 3);
  // Haku tehtiin korjatulla asulla (paiva = päivä, rnaito = maito, the dog = dog): kerrotaan, millä haettiin (yötyö 09.12.)
  const fx = results?.[0]?.spellFix, fixLine = fx && fold(fx) !== fold(String(query).trim()) ? `<span>${esc(t("searchedFor"))} <b>${esc(fx)}</b></span>` : "";
  box.hidden = !list.length && !fixLine;
  box.innerHTML = fixLine + (list.length ? `<span>${esc(t("didYouMean"))}</span>` : "") + list.map((s) =>
    // Taivutusmuoto -> perusmuoto (čázis → čáhci); perusmuodosta vain sana kerran (čáhci, ei "čáhci → čáhci")
    `<button data-q="${esc(s.word)}"><b>${esc(s.word)}</b>${s.word === s.lemma ? "" : ` → ${esc(s.lemma)}`}${s.trans ? ` (${esc(s.trans)})` : ""}` +
    `${s.lang ? ` <span class="muted small">${esc(t("langName")[s.lang])}</span>` : ""}</button>`).join("");
}

// Pelkät "alkaa hakusanalla" -osumat (rank 7, esim. beana -> beanabálvalus) piilotetaan napin taakse,
// jos varsinaisia osumia on (perusmuoto, käännös, taivutusmuoto). Ilman niitä näytetään kaikki.
const PREFIX_RANK = 7;

function renderResults() {
  const box = $("results");
  box.innerHTML = "";
  // Muut osumat tiiviinä rivinä (käyttäjä 2026-11-25: täysleveät tulosrivit työnsivät sanakortin alas); napautus avaa
  // luettelon. Valittu sana näkyy kortissa, joten sen omaa riviä ei toisteta.
  if (state.results.length > 1 && !state.resultsOpen) {
    const more = document.createElement("button");
    more.className = "more-results results-toggle";
    more.textContent = t("moreHits", state.results.length - 1) + " ›";
    more.onclick = () => { state.resultsOpen = true; renderResults(); [...box.children].forEach((b) => b.classList.toggle("selected", Number(b.dataset.i) === state.index)); };
    box.appendChild(more);
    return;
  }
  const strong = state.results.filter((r) => r.rank < PREFIX_RANK).length;
  const prefixOnly = state.results.length - strong;
  const collapsed = strong > 0 && prefixOnly > 0 && !state.showPrefix && state.index < strong;
  state.results.slice(0, collapsed ? strong : state.results.length).forEach((r, i) => {
    const b = document.createElement("button");
    const trans = resultTransHtml(r, 2);
    // Sanaluokka käyttöliittymän kielellä (käyttäjätesti 2026-11-30: tulosrivillä näkyi raakamerkintä "Pron Rel")
    const pos = ((r.subtype && t("subtype")[r.subtype]) || wordClassLabel(r.pos)).toLowerCase();
    // Jokerihaun täsmännyt muoto ennen perusmuotoa (álbmogis → álbmot)
    const wild = r.wild && fold(r.wild) !== fold(r.sme_lemma) ? `<span class="r-lemma">${esc(r.wild)}</span> → ` : "";
    b.innerHTML = `${wild}<span class="r-lemma">${esc(r.wild && !wild ? r.wild : shownLemma(r))}</span> <span class="trans">(${esc(pos)})${trans ? " – " + trans : ""}</span>`;
    b.dataset.i = i;
    b.onclick = () => selectResult(i);
    box.appendChild(b);
  });
  if (strong > 0 && prefixOnly > 0) {
    const more = document.createElement("button");
    more.className = "more-results";
    more.textContent = collapsed ? t("morePrefix", prefixOnly, state.query) : t("fewerPrefix");
    more.onclick = () => {
      state.showPrefix = collapsed;
      renderResults();
      [...box.children].forEach((b) => b.classList.toggle("selected", Number(b.dataset.i) === state.index));
    };
    box.appendChild(more);
  }
}

function selectResult(i, pushHistory = true) { return withQueryMemo(() => selectResultNow(i, pushHistory)); }
function selectResultNow(i, pushHistory = true) {
  // Vanha tulosrivi edellisestä hausta (tyhjä haku piilottaa listan, rivit jäävät DOMiin): ei kaatumista (yötesti 2026-11-18)
  if (!state.results?.[i]) return;
  closeFormPop();
  state.index = i;
  const r = state.results[i];
  if (i >= state.results.filter((x) => x.rank < PREFIX_RANK).length && !state.showPrefix) {
    state.showPrefix = true;  // osoitteessa (#/sana/beana/12) valittu alkuosuma näkyviin
    state.index = i;
    renderResults();
  }
  [...$("results").children].forEach((b) => b.classList.toggle("selected", b.dataset.i !== undefined && Number(b.dataset.i) === i));
  const hash = `#/sana/${encodeURIComponent(state.phrase || state.query)}${i ? "/" + i : ""}`;
  if (location.hash !== hash) history.replaceState(null, "", hash);

  const data = loadWord(r.id);
  state.via = r.via || null;  // haettu taivutettu käännös (juon = juoda), ks. queryDatabase
  // Liitepartikkeli haussa (boađátgo): vartalo (boađát) ja partikkelit järjestyksessä (renderInfo)
  state.clitic = r.clitics ? { stem: r.cliticStem, clitics: r.clitics } : null;
  // Taivutustaulukon liitepartikkeli (käyttäjä 2026-11-28): haun liite (ožžogo -> -go) valitaan valmiiksi, muuten ei liitettä
  state.tableClitic = r.clitics && TABLE_CLITICS.includes(r.clitics[r.clitics.length - 1]) ? r.clitics[r.clitics.length - 1] : "";
  // Suomen- tai norjankielinen hakusana, jos sana löytyi sen käännöksenä (rank 1.5–4.9, ks. queryDatabase)
  state.transWord = r.via ? r.via.base : r.rank > 1.2 && r.rank < 5 ? r.finStem || state.query : null;
  // Suomen liitepartikkeli haussa (tuletko): vartalo ja liite (renderInfo)
  state.finClitic = r.finClitic ? { stem: r.finStem, clitic: r.finClitic } : null;
  // Uusi sana avautuu aina Taivutus-välilehdelle (käyttäjä 2026-11-25: edellisen sanan välilehti jäi päälle);
  // saman sanan uudelleenpiirto (asetusmuutos) säilyttää valitun välilehden
  if (state.word?.id !== data.word.id) {
    state.tab = "table";
    state.pxOpen = state.cmpOpen = false;  // omistusliite- ja vertailuosiot kiinni uudella sanalla (haettu muoto avaa)
    for (const b of $("tabs").children) { b.classList.toggle("active", b.dataset.tab === "table"); b.setAttribute("aria-pressed", String(b.dataset.tab === "table")); }
    $("tabs").scrollLeft = 0;
  }
  state.word = data.word;
  state.paradigm = data.paradigm;
  state.grades = data.grades;
  state.allegro = data.allegro || new Set();
  showOnly("word");

  const w = data.word;
  $("lemma").textContent = shownLemma(w);
  $("lemma").dataset.copy = shownLemma(w);
  $("lemma").title = t("copyWord");
  $("pos-badge").hidden = false;
  $("trans-box").classList.remove("plain");
  $("pos-badge").textContent = wordClassLabel(w.pos, w.subtype).toLowerCase();  // kursiivisulkeissa pienellä: (substantiivi)
  $("word-sub").hidden = false;
  $("fav-btn").hidden = false;
  $("share-word-btn").hidden = false;
  $("speak-btn").hidden = false;
  $("report-btn").hidden = false;
  // Mitoitus vasta, kun kuvakkeet näkyvät (UI-katselmus 10.12.: tyhjän haun jälkeen pitkä sana katkesi keskeltä)
  fitLemma();
  $("missing-line").hidden = true;
  $("word-links").hidden = false;
  $("gt-link").href = SANIT_URL.replace("{lang}", settings.lang === "nob" ? "nob" : "fin")
    .replace("{word}", encodeURIComponent(w.sme_lemma));
  $("satni-link").href = SATNI_URL.replace("{word}", encodeURIComponent(w.sme_lemma));
  updateFavButton();

  // Merkitykset vain käyttöliittymän kielellä ja Muut kielet -asetuksessa valituilla kielillä; muita kieliä
  // ei näytetä missään (sanakortti, Merkitykset-välilehti), ennen kuin ne valitaan valikosta.
  const meanings = data.meanings.filter((m) => m.lang === settings.lang || activeExtraLangs().includes(m.lang));
  // Ensimmäinen merkitys käyttörajoituksineen (esim. hyppiä – paksussa lumessa, porosta) käyttöliittymän
  // kielellä; jos sitä ei ole, "(ei suomennosta)" ja valittujen muiden kielten käännökset sen alla
  const groups = meaningsByLanguage(meanings);
  const ownGroup = (groups.find(([lang]) => lang === settings.lang) || [settings.lang, []])[1];
  const first = ownGroup[0];
  let trans = first ? splitList(first.translations || first.explanations).slice(0, 4).join(", ") : translationOf(w, 3);
  state.transWords = first ? splitList(first.translations).slice(0, 4) : splitList(w[LANGUAGES[settings.lang].col]).slice(0, 3);
  // Merkitys, jossa on vain käyttörajoitus (go: "i spørsmål"): "(ei norjannosta)" ja rajoitus perään
  const note = first && first.restrictions ? ` (${first.restrictions})` : "";
  if (trans) trans += note;
  // Käännöslaatikko (käyttäjä 2026-11-29): enintään 4 sanaa yhteensä, niin monta kuin kahdelle riville mahtuu
  // (leveys ja tekstikoko, fitTranslation), ja "…", jos merkityksiä tai sanoja on enemmän; Lisää › näyttää kaikki.
  // Ensin ensimmäisen merkityksen sanat, sitten muista merkityksistä ensimmäinen vielä näyttämätön sana
  // (mannat: mennä, kulkea, lähteä, olla liikkeessä …).
  const items = [];
  if (trans) {
    const own = splitList(first ? first.translations || first.explanations : translationOf(w, 3)).slice(0, 4);
    own.forEach((x, i) => items.push(labelledList(x + (i === own.length - 1 ? note : ""), settings.lang)));
    if (!own.length) items.push(labelledList(trans, settings.lang));
  }
  const shownW = new Set(splitList(trans).map((x) => x.replace(/\s*\([^)]*\)/g, "").trim().toLowerCase()));
  let moreWords = first ? splitList(first.translations || first.explanations).length > 4 : false;
  for (const m of ownGroup.slice(1)) {
    const x = splitList(m.translations || m.explanations).map((y) => y.replace(/\s*\([^)]*\)/g, "").trim())
      .find((y) => y && !shownW.has(y.toLowerCase()));
    if (!x) continue;
    if (items.length >= 4) { moreWords = true; break; }
    shownW.add(x.toLowerCase());
    items.push(labelledList(x, settings.lang));
  }
  state.transParts = items;
  state.transMore = moreWords;
  if (trans) $("translation").innerHTML = items.join(", ") + (moreWords ? " …" : "");
  else $("translation").textContent = t("noTranslationIn")[settings.lang] + note;
  renderApertium(w, trans);
  renderPivotNob(w, trans);
  renderEngMt(w, trans);
  renderPivotFin(w, trans);
  renderDerFin(w, trans);
  renderExtraTranslations(w, groups);
  renderNoTrans(w, trans);
  // Ehdotus käännöslaatikkoon "(ei suomennosta)" -tekstin tilalle (käyttäjätesti 2026-11-30: tyhjä laatikko oli kortin
  // näkyvin kohta ja ehdotus sen alla); merkintä (konekäännös, N lähdettä) ja katkoviivareunus kertovat, ettei se ole sanakirjasta
  const sug = !trans && ["pivot-fin-line", "apertium-line", "eng-mt-line", "der-fin-line"].map($).find((x) => x && !x.hidden);
  $("trans-box").classList.toggle("suggested", !!sug);
  if (sug) { $("translation").innerHTML = sug.innerHTML; sug.hidden = true; }
  // Ensimmäinen saamenkielinen määritelmä kortissa, kaikki Merkitykset-välilehdellä
  state.definitions = data.definitions || [];
  state.alsoFin = data.alsoFin || "";
  state.related = data.related || [];
  const def = state.definitions[0];
  // Saamenkielinen selitys vain Merkitykset-välilehdellä (käyttäjä 2026-11-25: kortissa se ei auta useimpia käyttäjiä)
  void def;
  $("sme-def").hidden = true;
  // Muut merkitykset (tai muut kielet) kuvakepainikkeena käännösrivin oikeassa reunassa; nimi saavutettavuutta varten
  // Lisää-painike kuvakkeen sijaan (käyttäjä 2026-11-29); avaa Merkitykset-välilehden
  const moreLabel = ownGroup.length > 1 ? t("otherMeanings") :
    groups.some(([lang]) => lang !== settings.lang) && $("extra-translations").hidden ? t("otherLangs") : "";
  const mm = $("more-meanings");
  mm.hidden = !moreLabel;
  mm.title = moreLabel;
  mm.setAttribute("aria-label", moreLabel);
  mm.textContent = moreLabel ? t("moreBtn") : "";
  fitTranslation();

  renderGradation();
  renderInfo(w);
  renderPositions(w);
  renderDialect(w, meanings);
  renderTable();
  renderMeanings(meanings);
  renderRaw();
  state.familyOpen = new Set();
  try { renderFamily(); } catch (e) { $("family-tab").hidden = true; console.warn("sanaperhe", e); }
  fitWordSub();
  if (pushHistory) addHistory(w.sme_lemma);
}

// Sanakirjan omat hakusanat, jotka ovat perussana + liitepartikkeli (ollugo = paljonko = ollu + -go). Vain varmimmat: lang-sme
// analysoi ja generoi sanan liitepartikkelilla, ja suomennos on perussanan suomennos + suomen liite (lang-finin analyysi).
// Merkitystä ei näytetä, koska sana on kiteytynyt omaksi sanakseen (dego = kuten, ei kysymys).
const LEXICAL_CLITICS = Object.fromEntries((
  "ainge=ain+ge attášitgo=attášit+go buorebutge=buorebut+ge dallege=dalle+ge dallehan=dalle+han " +
  "dallenai=dalle+nai deba=de+ba duođaige=duođai+ge dálge=dál+ge earáge=eará+ge galhan=gal+han geasge=geas+ge " +
  "goabbáge=goabbá+ge goasge=goas+ge gosabat=gosa+bat gosage=gosa+ge iige=ii+ge inge=in+ge joba=jo+ba " +
  "jogo=jo+go juoba=juo+ba juobe=juo+be juogo=juo+go maninge=manin+ge mannege=manne+ge moge=mo+ge nuba=nu+ba " +
  "nube=nu+be nuge=nu+ge nuvtge=nuvt+ge oktage=okta+ge ollugo=ollu+go velge=vel+ge velgo=vel+go velába=velá+ba " +
  "veláge=velá+ge álguige=álgui+ge"
).split(" ").map((item) => { const [word, parts] = item.split("="); return [word, parts.split("+")]; }));

// Asemasanat sanakortissa: genetiivi + alde (päällä) tai vuolde (alla). Tässä sanakirjojen esimerkeistä tarkistetut (jieŋa alde =
// jäällä, beavddi vuolde = pöydän alla). Vain nämä: alde ja vuolde eivät sovi kaikkiin sanoihin, joten rivejä ei muodosteta.
const ATTESTED_POSITIONS = {
  beavdi: { alde: "beavddi", vuolde: "beavddi" }, jiekŋa: { alde: "jieŋa" }, spábba: { alde: "spáppa" }, deahkka: { alde: "deahka" },
  eana: { alde: "eatnama" }, seaŋga: { vuolde: "seaŋgga" }, soffá: { vuolde: "soffá" }, šaldi: { vuolde: "šalddi" },
  govččas: { vuolde: "gokčasa" }, muorralátna: { vuolde: "muorralána" },
};

// Saman sanan toinen kirjoitusasu (dialects.py, kirku / girku): näytetään haettu asu otsikkona
// Haettu sana; jokerihaussa valitun rivin täsmännyt muoto (á?bmogis -> álbmogis)
const searchedWord = () => state.results?.[state.index]?.wild || state.query;
function shownLemma(w) {
  // Kirjoitusasuvariantti (tomáhta / tomáhtta): aina sama kortti ja pääasu otsikkona, toinen "Myös:"-rivillä (käyttäjä 17.12., C22)
  if (w.dialect === "variant") return w.sme_lemma;
  return w.dial_same && fold(searchedWord()) === fold(w.dial_same) ? w.dial_same : w.sme_lemma;
}

// Itä- ja länsisaamen merkintä (dialects.py): sanan oma alue ja toisen alueen sana sekä selite käännösten merkinnöille
function renderDialect(w, meanings) {
  const el = $("dialect-line");
  const side = (dial) => t(dial === "east" ? "dialEast" : "dialWest");
  const opposite = w.dialect === "east" ? "west" : "east";
  const parts = [];
  if (w.dial_same && w.dialect === "variant") {
    // Kaksoiskonsonantin kirjoitusasut (tomáhta / tomáhtta): ei murremerkintää eikä selitettä
    const shown = shownLemma(w);
    const other = shown === w.sme_lemma ? w.dial_same : w.sme_lemma;
    el.innerHTML = `${esc(t("spellingVariant"))} <b>${esc(other)}</b>`;
    el.hidden = false;
    return;
  }
  if (w.dial_same) {
    const shown = shownLemma(w);
    const own = shown === w.sme_lemma ? w.dialect : opposite;
    const other = shown === w.sme_lemma ? w.dial_same : w.sme_lemma;
    parts.push(`<b>${esc(shown)}</b> (${esc(side(own))}), <b>${esc(other)}</b> (${esc(side(own === "east" ? "west" : "east"))})`);
  } else if (w.dial_other) {
    const links = splitList(w.dial_other).map((o) => `<a class="base-link" href="#/sana/${encodeURIComponent(o)}">${esc(o)}</a>`);
    parts.push(`<b>${esc(w.sme_lemma)}</b> (${esc(side(w.dialect))}), ${esc(t("dialCompare"))} ${links.join(", ")} (${esc(side(opposite))})`);
  }
  const marked = meanings.some((m) => /\((it|lä|ø|v)\)/.test(m.translations || ""));
  if (parts.length || marked) parts.push(esc(t("dialLegend")));
  el.innerHTML = parts.join("  ·  ");
  el.hidden = !parts.length;
}

function renderPositions(w) {
  const el = $("position-line");
  const attested = w.pos === "N" && w.subtype !== "Prop" ? ATTESTED_POSITIONS[w.sme_lemma] : null;
  el.hidden = !attested;
  if (!attested) return;
  const phrase = (po, gen) => `${esc(t(po === "alde" ? "positionOn" : "positionUnder"))}: <b>${esc(gen)} ${po}</b>`;
  el.innerHTML = Object.entries(attested).map(([po, gen]) => phrase(po, gen)).join("  ·  ");
}

// Muut kielet -asetuksessa valittujen kielten käännökset pääkäännöksen alle (Englanniksi: house)
// Apertium (kokeellinen, tietokannan taulu apertium, apertium_data.py): norjan käännös konekääntimen sanastosta,
// vain jos sanalla ei ole käännöstä sanakirjoissa. Ei vaikuta hakuun, ja rivi merkitään tarkistamattomaksi.
function renderApertium(w, trans) {
  const line = $("apertium-line");
  line.hidden = true;
  if (trans || settings.lang !== "nob") return;
  const mt = nobMtOf(w.id);
  if (mt) {
    line.innerHTML = `≈ ${esc(mt.nob)} <span class="muted small">(${esc(t("engMtNote", mt.level))})</span>`;
    line.hidden = false;
    return;
  }
  if (!settings.exp.apertium) return;
  let rows = [];
  try {
    rows = all("SELECT nob FROM apertium WHERE word_id = ?", [w.id]);
  } catch (e) {
    return;  // vanha tietokanta ilman taulua
  }
  if (!rows.length) return;
  line.innerHTML = `${esc(rows[0].nob)} <span class="muted small">(${esc(t("apertiumNote"))})</span>`;
  line.hidden = false;
}

// Norjannosehdotus (käyttäjä 09.12.: norja samanveroiseksi; vastine suomennosehdotuksille): sanalle ilman norjaa
// sanakirjan englannin- tai suomenkielisen merkityksen kautta englannin Wiktionaryn käännöstaulukoista (ihmisten
// tekemiä; ei konekäännöksiä). Kokeellinen kytkin, merkitty tarkistamattomaksi.
let pivotNobRev = null;
function renderPivotNob(w, trans) {
  const line = $("pivot-nob-line");
  if (!line) return;
  line.hidden = true;
  if (trans || settings.lang !== "nob" || !settings.exp.pivotFin || $("apertium-line")?.hidden === false) return;
  if (typeof enlDict !== "function" || /^\p{Lu}/u.test(w.sme_lemma || "") || /[\s!~]/.test(w.sme_lemma || "")) return;  // ei nimiä eikä ilmauksia (Ođđasat ≠ ord)
  const d = enlDict();
  if (!d || !Object.keys(d).length) { if (typeof enlLoadDict === "function") enlLoadDict(() => { if (state.word?.id === w.id) renderPivotNob(w, trans); }); return; }
  const wp = { N: "noun", V: "verb", A: "adj", Adv: "adv" }[w.pos] || "noun";
  if (!pivotNobRev) { pivotNobRev = new Map(); for (const [k, v] of Object.entries(d)) { if (!v.nb?.length || !v.fi?.length) continue; const pos = k.split("|")[1]; for (const f of v.fi) { const kk = `${f.toLowerCase()}|${pos}`; if (!pivotNobRev.has(kk)) pivotNobRev.set(kk, v.nb[0]); } } }
  const means = (lang) => { try { return all("SELECT translations FROM meanings WHERE word_id = ? AND lang = ? ORDER BY nr LIMIT 2", [w.id, lang]).flatMap((r) => splitList(r.translations || "")).map((x) => x.replace(/\s*\(.*?\)\s*/g, " ").replace(/^(to|a|an|the) /i, "").trim().toLowerCase()).filter(Boolean).slice(0, 3); } catch (e) { return []; } };
  let nob = null, via = null;
  for (const e of means("eng")) { const r = d[`${e}|${wp}`]; if (r?.nb?.length) { nob = r.nb[0]; via = "eng"; break; } }
  if (!nob) for (const f of means("fin")) { const r = pivotNobRev.get(`${f}|${wp}`); if (r) { nob = r; via = "fin"; break; } }
  if (!nob) return;
  line.innerHTML = `${esc(nob)} <span class="muted small">(${esc(t("pivotFinNote")[via] || "")})</span>`;
  line.hidden = false;
}

// Konekäännetty englanti sanakortissa (kokeellinen): vain englanninkielisessä käyttöliittymässä ja vain, jos sanalla ei
// ole sanakirjan englantia. Merkitään konekäännökseksi ja lähteiden määrällä.
function renderEngMt(w, trans) {
  const line = $("eng-mt-line");
  if (!line) return;
  line.hidden = true;
  if (trans || settings.lang !== "eng") return;
  const mt = engMtOf(w.id);
  if (!mt) return;
  line.innerHTML = `≈ ${esc(mt.eng)} <span class="muted small">(${esc(t("engMtNote", mt.level))})</span>`;
  line.hidden = false;
}

// Suomennosehdotus (kokeellinen, tietokannan taulu pivot_fin, pivot_fin.py): inarinsaamen tai norjan kautta
// muodostettu suomennos, vain jos sanalla ei ole suomennosta. Ei vaikuta hakuun, ja rivi merkitään tarkistamattomaksi.
// Johdokset (der_fin.py): pohjasanat (der_base) ja johdettu suomennos (der_fin). Vanhassa tietokannassa tauluja ei ole.
function derFinOf(id) {
  if (!hasTable("der_fin")) return null;
  return all("SELECT fin, base, suffix FROM der_fin WHERE word_id = ?", [id])[0] || null;
}
// Yhdyssanan tarkistettu suomennos (cmp_fin.py): verojärjestelmä, osat vearru + vuogádat
function cmpFinOf(id) {
  const c = hasTable("cmp_fin") && all("SELECT fin, parts FROM cmp_fin WHERE word_id = ?", [id])[0];
  if (c) return c;
  // Paikannimi osista (name_fin.py): Ohcejohnjálbmi ≈ Utsjoensuu (Ohcejohka + njálbmi)
  const n = hasTable("name_fin") && all("SELECT fin, parts FROM name_fin WHERE word_id = ?", [id])[0];
  if (n) return n;
  // Tarkistamaton ehdotus osista (yhdyssanat/cmp_auto.py, 10.12.): osien suomennokset opittu sanakirjan yhdyssanoista ja
  // yhdistelmä löytyy suomen korpuksista; merkitään tarkistamattomaksi
  const a = hasTable("cmp_auto") && all("SELECT fin, parts FROM cmp_auto WHERE word_id = ?", [id])[0];
  return a ? { ...a, auto: true } : null;
}
function derBasesOf(lemma) {
  if (!hasTable("der_base")) return [];
  const r = all("SELECT b.bases FROM der_base b JOIN dictionary d ON d.id = b.word_id WHERE d.sme_lemma = ? LIMIT 1", [lemma])[0];
  return r ? r.bases.split(",") : [];
}
// Sanakortti: johdettu suomennos, jos sanakirjassa ei ole suomennosta (váralašvuohta ≈ vaarallisuus, váralaš + -vuohta).
// Oletuksena päällä: jokainen on Voikon tuntema sana ja rakenne näkyy; merkitty johdetuksi.
function renderDerFin(w, trans) {
  const line = $("der-fin-line");
  line.hidden = true;
  if (trans || settings.lang !== "fin") return;
  // Sama ehdotus jo konekäännöksenä (≈ ikäraja kahdesti; käyttäjätesti 2026-11-30): ei toista
  const mtShown = !$("pivot-fin-line").hidden ? $("pivot-fin-line").textContent.replace(/^≈\s*/, "").split(" (")[0].trim() : "";
  const d = derFinOf(w.id);
  if (d) {
    if (mtShown && mtShown === d.fin) return;
    line.innerHTML = `≈ ${esc(d.fin)} <span class="muted small">(${esc(t("derFinNote"))}: <a href="#/sana/${encodeURIComponent(d.base)}">${esc(d.base)}</a> + -${esc(d.suffix)})</span>`;
    line.hidden = false;
    return;
  }
  const c = cmpFinOf(w.id);
  if (!c || (mtShown && mtShown === c.fin)) return;
  const links = c.parts.split("+").map((p) => p.trim()).map((p) => `<a href="#/sana/${encodeURIComponent(p)}">${esc(p)}</a>`).join(" + ");
  line.innerHTML = `≈ ${esc(c.fin)} <span class="muted small">(${esc(t(c.auto ? "cmpAutoNote" : "cmpFinNote"))}: ${links})</span>`;
  line.hidden = false;
}

// Käännös puuttuu käyttöliittymän kielellä (käyttäjä 2026-11-24): sana näytetään silti, jotta sen voi ilmoittaa.
// 1) Toisen kielen sanakirjakäännös varakielenä, vaikka kieli ei olisi valittuna (ei kieliä, jotka jo näkyvät).
// 2) Johdos sanasta X (der_of, der_fin.py): analysaattorin yksiselitteinen pohjasana ja sen oma käännös; sanan omaa
//    merkitystä ei arvata. 3) Ilmoita puuttuvasta käännöksestä -linkki (Ilmoita virheestä -lomake, "Käännös puuttuu").
const FALLBACK_LANGS = { fin: ["nob", "eng", "spa", "smn", "smj", "sma"], nob: ["fin", "eng", "spa", "smn", "smj", "sma"],
                         eng: ["nob", "fin", "spa", "smn", "smj", "sma"] };
function renderNoTrans(w, trans) {
  const fb = $("fallback-line"), der = $("der-of-line");
  fb.hidden = der.hidden = $("notrans-line").hidden = true;
  if (trans) return;
  // Merkitty ehdotus (≈ häpeä) jo näkyvissä: ei varakieltä sen lisäksi (käyttäjä 2026-11-30, siistimpi kortti)
  const suggested = ["pivot-fin-line", "apertium-line", "eng-mt-line", "der-fin-line"].some((id) => $(id) && !$(id).hidden)
    // tai valittu muu kieli näyttää jo käännöksen kortilla (käyttäjätesti 2026-11-30: luulaja varakielenä, vaikka norja näkyi)
    || activeExtraLangs().some((l) => translationOf(w, 1, l) || (["fin", "nob"].includes(l) && mtOf(w.id, l)));
  const shown = new Set([settings.lang, ...activeExtraLangs()]);
  for (const lang of suggested ? [] : FALLBACK_LANGS[settings.lang] || []) {
    if (shown.has(lang)) continue;
    const text = translationOf(w, 4, lang);
    if (!text) continue;
    fb.innerHTML = `<span class="muted">${esc(t("langIn")[lang])}:</span> ${labelledList(text, lang)} ` +
      `<span class="fallback-badge">${esc(t("fallbackLang"))}</span>`;
    fb.hidden = false;
    break;
  }
  let d = null;
  try { d = hasTable("der_of") && all("SELECT base, base_id FROM der_of WHERE word_id = ?", [w.id])[0]; } catch (e) { /* vanha tietokanta */ }
  if (d) {
    const col = LANGUAGES[settings.lang] && LANGUAGES[settings.lang].col;
    const bt = col ? splitList((all(`SELECT ${col} AS t FROM dictionary WHERE id = ?`, [d.base_id])[0] || {}).t).slice(0, 3).join(", ") : "";
    der.innerHTML = `<span class="muted">${esc(t("derOf"))}</span> <a href="#/sana/${encodeURIComponent(d.base)}">${esc(d.base)}</a>` +
      (bt ? ` <span class="muted">– ${esc(bt)}</span>` : "");
    der.hidden = false;
  }
  $("notrans-line").hidden = false;
}

function renderPivotFin(w, trans) {
  const line = $("pivot-fin-line");
  line.hidden = true;
  if (trans || settings.lang !== "fin") return;
  const mt = finMtOf(w.id);
  if (mt) {
    line.innerHTML = `≈ ${esc(mt.fin)} <span class="muted small">(${esc(t("engMtNote", mt.level))})</span>`;
    line.hidden = false;
    return;
  }
  if (!settings.exp.pivotFin) return;
  let rows = [];
  try {
    rows = all("SELECT fin, via FROM pivot_fin WHERE word_id = ?", [w.id]);
  } catch (e) {
    return;  // vanha tietokanta ilman taulua
  }
  if (!rows.length) return;
  line.innerHTML = `${esc(rows[0].fin)} <span class="muted small">(${esc(t("pivotFinNote")[rows[0].via] || "")})</span>`;
  line.hidden = false;
}

function renderExtraTranslations(w, groups) {
  // Muut kielet kaksipalstaisena luettelona (käyttäjä 2026-11-25): kielen nimi vasemmalla, sana oikealla. Konekäännös
  // ja tarkistamaton lähde lyhyenä tunnisteena; napautus näyttää selityksen (bindCard: .xl-tag).
  const tag = (note, cls = "") => ` <button type="button" class="xl-tag${cls}" data-note="${esc(note)}">${esc(t("mtTag"))}</button>`;
  // Tiivis näkymä (asetus extraView, käyttäjä 2026-11-30): kaikki kielet yhdellä rivillä, ensimmäinen merkitys ja lyhyt
  // kielen nimi (enni inari · iednne luulaja …); laaja = kieli omalla rivillään (oletus)
  const compact = settings.extraView === "compact";
  const short = (lang) => (t("langShort") || {})[lang] || langName(lang) || lang;
  const row = (lang, html) => compact
    ? `<span class="xc-item"><span class="xl-val">${html}</span> <span class="xl-lang">${esc(short(lang))}</span></span>`
    : `<span class="xl-lang">${esc(langName(lang) || lang)}</span><span class="xl-val">${html}</span>`;
  const first = (s) => (compact ? splitList(s).slice(0, 1).join(", ") : s);
  const lines = activeExtraLangs().map((lang) => {
    // Kaikki kielen merkitykset numerojärjestyksessä (loppukatselmus 07.12.: dearvvašvuohta näytti eteläsaameksi vain
    // merkityksen 2 healsoe eikä starnea; 267 eteläsaamen, 143 englannin, 122 inarin ja 2 044 espanjan sanaa näytti vain yhden)
    const mine = [...(groups.find(([l]) => l === lang) || [lang, []])[1]].sort((a, b) => (a.nr ?? 0) - (b.nr ?? 0));
    const ownList = [...new Set(mine.flatMap((m) => splitList(m.translations || m.explanations)))];
    const text = ownList.length ? ownList.slice(0, compact ? 1 : 4).join(", ") : first(translationOf(w, 3, lang));
    if (!text && lang === "eng") {
      // Wiktionaryn englanti suomen ja norjan kautta (taulu wikt_eng, wiktionary_eng.py): tarkistamaton, ei hakuun
      let r = null;
      try { r = all("SELECT eng FROM wikt_eng WHERE word_id = ?", [w.id])[0]; } catch (e) { /* vanha tietokanta */ }
      if (r) return row("eng", labelledList(splitList(r.eng).slice(0, compact ? 1 : 3).join(", "), "eng") + tag(t("wiktEngNote")));
      const mt = engMtOf(w.id);
      if (mt) return row("eng", trLangSpan("eng", esc(first(mt.eng))) + tag(t("engMtNote", mt.level)));
    }
    if (!text && lang === "spa") {
      const mt = spaMtOf(w.id);
      if (mt) return row("spa", trLangSpan("spa", esc(first(mt.spa))) + tag(t("engMtNote", mt.level)));
    }
    // Suomi ja norja lisäkielinä (käyttäjä 2026-11-30): myös niiden ehdotukset (3+ lähdettä aina, suomen 2 kytkimellä)
    if (!text && (lang === "fin" || lang === "nob")) {
      const mt0 = mtOf(w.id, lang), mt = mt0 && mt0.level >= 3 ? mt0 : null;  // kytkin näkyy vain suomeksi: lisäkielenä vain 3+
      if (mt) return row(lang, trLangSpan(lang, esc(first(mtText(mt)))) + tag(t("engMtNote", mt.level)));
    }
    return text && row(lang, labelledList(text, lang));
  }).filter(Boolean);
  const deu = deuMtOf(w.id);
  if (deu) lines.push(row("deu", trLangSpan("deu", esc(first(deu.deu))) + tag(t("engMtNote", deu.level))));
  const sms = skoltFor(w);
  if (sms) lines.push(row("sms", trLangSpan("sms", esc(first(sms.text))) + (sms.via && !compact ? ` <span class="muted small">(${esc(t("smsVia"))})</span>` : "") +
    ` <span class="unchecked-badge">${esc(compact ? "?" : t("smsUnchecked"))}</span>`));
  $("extra-translations").hidden = !lines.length;
  $("extra-translations").classList.toggle("compact", compact);
  $("extra-translations").innerHTML = compact ? lines.join('<span class="xc-sep" aria-hidden="true"> · </span>') : lines.join("");
}

// Koltansaame (kokeellinen, tietokannan taulu sms, export_web_data.py / skolt_data.py). Pohjoissaamen ja
// koltansaamen välillä ei ole sanakirjaa: suomen- tai norjankielisellä haulla koltan sanat ovat hakusanan omia
// vastineita (talo -> põrtt); muuten sanan suomennosten kautta (via: näytetään "suomen kautta").
function skoltFor(w) {
  if (!settings.skolt) return null;
  const lookup = (lang, word) => {
    try {
      return all("SELECT words FROM sms WHERE lang = ? AND fold = ? AND pos = ?", [lang, fold(word), w.pos])
        .flatMap((r) => splitList(r.words));
    } catch (e) {
      return [];  // vanha tietokanta ilman taulua
    }
  };
  if (state.transWord) {
    const own = lookup(settings.lang, state.transWord);
    if (own.length) return { text: own.join(", ") };
  }
  if (!settings.skolt) return null;
  // Ensimmäinen suomennos, jolle löytyy koltan sana (pääkäännös; muut suomennokset toisi muita merkityksiä:
  // oabbá = sisar, sisko -> vain sisar = vuäʹbb, ei "sisko"-tätisanoja)
  for (const f of splitList(w.finnish_translation).slice(0, 3)) {
    const viaFin = lookup("fin", f);
    if (viaFin.length) return { text: viaFin.join(", "), via: true };
  }
  return null;
}

// Analysaattorin merkintä luettavaksi (Ind+Prt+Sg3 -> preteriti, yks. 3. persoona; Pl+Ill -> monikon illatiivi).
// Tuntemattomat osat jätetään pois; jos mitään ei tunnisteta, näytetään merkintä sellaisenaan.
const ICON_FAMILY = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="19" r="2.2"/><circle cx="19" cy="19" r="2.2"/><path d="M12 7.2V12M12 12H5v4.8M12 12h7v4.8"/></svg>`;

// Sanaluokkarivi: mahtuessaan yhdellä rivillä "(substantiivi · yhdyssana: sápmi + mánná)", muuten jokainen osa omissa
// sulkeissaan omalla rivillään (käyttäjä 2026-11-25: kapealla näytöllä tai isolla fontilla "· yhdyssana" alkoi riviltä
// yksin). Tarkistetaan sanan vaihtuessa ja leveyden muuttuessa (kääntö, fonttikoko).
function fitWordSub() {
  const el = $("word-sub");
  if (!el || el.hidden) return;
  el.classList.remove("wrapped");
  const parts = [...el.children].filter((c) => !c.hidden && c.textContent.trim());
  if (parts.length < 2) return;
  const lineH = parseFloat(getComputedStyle(el).lineHeight) || 20;
  const tops = parts.map((c) => c.getBoundingClientRect().top);
  const tall = parts.some((c) => c.getBoundingClientRect().height > lineH * 1.5);
  if (tall || Math.max(...tops) - Math.min(...tops) > 2) el.classList.add("wrapped");
}
// Käännöslaatikko: ensimmäinen merkitys aina, muut merkitykset (pilkulla, käyttäjä 2026-11-29: vaihtoehto C) vain niin monta kuin mahtuu
// ensimmäisen merkityksen viemille riveille, kuitenkin vähintään kahdelle riville (leveys ja tekstikoko vaihtelevat)
function fitTranslation() {
  const el = $("translation"), parts = state.transParts || [];
  if (!el || !parts.length) return;
  const text = (k) => parts.slice(0, k).join(", ") + (k < parts.length || state.transMore ? " …" : "");
  // Rivin korkeus mitataan samoissa yksiköissä kuin laatikko (CSS-zoom: computed lineHeight on zoomaamaton)
  el.textContent = "x";
  const lineH = el.getBoundingClientRect().height;
  if (!lineH) { el.innerHTML = text(parts.length); return; }  // piilossa: kaikki, sovitetaan kun näkyy
  for (let k = parts.length; k > 1; k--) {
    el.innerHTML = text(k);
    if (el.getBoundingClientRect().height <= lineH * 2.4) return;
  }
  el.innerHTML = text(1);
}
if (window.ResizeObserver) {
  let lastW = 0, lastTw = 0, lastFs = "";
  new ResizeObserver((entries) => {
    const w = Math.round(entries[0].contentRect.width);
    if (w !== lastW) { lastW = w; fitWordSub(); }
  }).observe(document.documentElement);
  // Laatikon leveys tai tekstikoko (Androidin tekstin zoomaus) muuttui: sovitetaan uudelleen (vain leveys/koko,
  // ei korkeus, ettei sovitus itse käynnistä uutta kierrosta)
  const row = document.querySelector(".trans-row");
  if (row) new ResizeObserver(() => {
    const tw = Math.round(row.getBoundingClientRect().width), fs = getComputedStyle($("translation")).fontSize;
    if (tw !== lastTw || fs !== lastFs) { lastTw = tw; lastFs = fs; fitTranslation(); }
  }).observe(row);
}

// --- Ohjetila (käyttäjä 2026-11-25): ?-painike näyttää näkymän osat numeroituina ja selittää ne. Aluksi sanakortti;
// muille näkymille lisätään oma luettelo HELP_ITEMS-tauluun. Renkaat vain näkyvissä oleville osille; selitykset kaikille.
const HELP_ITEMS = {
  word: [["lemma", "lemma"], ["speak-btn", "speak"], ["fav-btn", "fav"], ["addlist-btn", "addlist"], ["share-word-btn", "share"], ["report-btn", "report"], ["word-forms", "forms"], ["trans-box", "trans"],
    ["more-meanings", "more"], ["extra-translations", "extra"], ["fam-foot", "fam"], ["tabs", "tabs"], ["cmp-box", "cmp"], ["px-box", "px"]],
};
let helpItems = [], helpStep = 0, helpOpenedAt = -1e9;
// Nykyinen kohta hehkuvalla korostuksella elementin omaan muotoon (pyöristys elementin mukaan), muille vain pieni
// himmeä numero yläpuolelle (käyttäjä 2026-11-25: eri kokoiset laatikot menivät päällekkäin). Seuraa vieritystä.
function placeHelpMarks() {
  const marks = $("help-marks");
  marks.innerHTML = "";
  // Tekstin koko on CSS-zoom <html>:ssä: mitat zoomattuina, sijoitus zoomaamattomina (QoL 11.12.: 130 %:ssa renkaat ohi)
  const z = pageZoom(), vw = innerWidth / z, vh = innerHeight / z;
  const rects = helpItems.map(([el]) => { const q = el.getBoundingClientRect(); return { left: q.left / z, top: q.top / z, width: q.width / z, height: q.height / z, right: q.right / z, bottom: q.bottom / z }; });
  // Kaikilla kohdilla oma ääriviiva, jotta numero liittyy selvästi alueeseen (käyttäjä 2026-11-25); nykyinen hehkuu.
  // Pienet painikkeet: samankokoiset ympyrät, numerot samalle korkeudelle. Leveät osat: elementin muotoinen ohut viiva,
  // numero sen vasemmassa yläkulmassa.
  const small = (r) => r.width < 64;
  const D = Math.max(46, ...rects.filter(small).map((r) => Math.max(r.width, r.height) + 6));
  const rowTop = (r) => Math.min(...rects.filter((q) => small(q) && Math.abs((q.top + q.bottom) / 2 - (r.top + r.bottom) / 2) < 14)
    .map((q) => (q.top + q.bottom) / 2 - D / 2));
  helpItems.forEach(([el], i) => {
    const r = rects[i];
    if (r.bottom < 0 || r.top > vh || !r.width) return;
    const cur = i === helpStep;
    let box;
    if (small(r)) {
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      box = { left: cx - D / 2, top: cy - D / 2, width: D, height: D, radius: D / 2 };
    } else {
      const rad = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
      box = { left: r.left - 5, top: r.top - 5, width: r.width + 10, height: r.height + 10, radius: Math.min(Math.max(rad + 5, 10), 18) };
    }
    const ring = document.createElement("div");
    ring.className = "help-ring" + (cur ? " current" : "");
    Object.assign(ring.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`, borderRadius: `${box.radius}px` });
    const num = document.createElement("span");
    num.className = "help-num" + (cur ? " current" : "");
    num.textContent = i + 1;
    const pos = small(r) ? { left: box.left + D / 2 - 10, top: rowTop(r) - 14 } : { left: box.left - 9, top: box.top - 10 };
    Object.assign(num.style, { left: `${Math.min(vw - 22, Math.max(2, pos.left))}px`, top: `${Math.max(2, pos.top)}px` });
    marks.append(ring, num);
  });
  // Kohdevalo: nykyisen kohdan ympäriltä himmennetty (rengas tekee varjollaan reiän); jos kohta on vieritetty pois
  // näkyvistä, koko sivu himmennetään kevyesti
  $("help-dlg").classList.toggle("dim", !marks.querySelector(".help-ring.current"));
}
// Yksi kohta kerrallaan (käyttäjä 2026-11-25: kaikki selitykset kerralla peittivät puolet näytöstä): kohta vieritetään
// näkyviin paneelin yläpuolelle, selitys paneelissa, Edellinen / Seuraava
function showHelpStep(i) {
  const T = t("help").word;
  helpStep = Math.max(0, Math.min(helpItems.length - 1, i));
  const [el, key] = helpItems[helpStep];
  $("help-pos").textContent = `${helpStep + 1} / ${helpItems.length}`;
  $("help-text").textContent = T.items[key];
  $("help-close-btn").textContent = t("helpCloseBtn");
  $("help-tip").textContent = t("helpTapTip");
  $("help-prev").textContent = "‹ " + t("helpPrev");
  $("help-prev").hidden = helpStep === 0;
  const last = helpStep === helpItems.length - 1;
  $("help-next").textContent = last ? t("helpDone") : t("helpNext") + " ›";
  // Laskut zoomaamattomina CSS-pikseleinä (tekstin koko = zoom), vieritys näytön pikseleinä (QoL 11.12.)
  const z = pageZoom(), q = el.getBoundingClientRect(), r = { top: q.top / z, bottom: q.bottom / z, height: q.height / z };
  const panelTop = innerHeight / z - $("help-dlg").querySelector(".help-panel").offsetHeight;
  const want = Math.max(70, (panelTop - Math.min(r.height, panelTop - 90)) / 2);
  if (r.top < 60 || r.bottom > panelTop - 10) window.scrollTo({ top: Math.max(0, scrollY + (r.top - want) * z), behavior: "smooth" });
  placeHelpMarks();
}
function openHelp() {
  // Vain sanakortti (käyttäjä 2026-11-25: ei saa vuotaa muihin näkymiin): ei, jos jokin koko näytön näkymä tai
  // valokuvahaku on auki tai sanakorttia ei näy
  if (document.documentElement.classList.contains("view-open") || !$("ocr-view").hidden || $("word").hidden || !state.word ||
      drawerOpen() || document.querySelector("dialog[open]:not(#help-dlg)")) return;
  const view = "word", T = t("help")[view];
  const shown = (el) => el && !el.hidden && el.getClientRects().length > 0 && el.closest("[hidden]") === null;
  helpItems = HELP_ITEMS[view].map(([id, key]) => [$(id), key]).filter(([el]) => shown(el));
  if (!helpItems.length) return;
  $("help-title").textContent = T.title;
  helpOpenedAt = performance.now();
  $("help-dlg").show();  // ei modaalinen: kosketus läpi, joten sivua voi vierittää ja renkaat seuraavat
  // Kohdistus paneeliin (ei ensimmäiseen painikkeeseen, jolloin "Sulje opas" näytti valitulta)
  $("help-dlg").querySelector(".help-panel").focus({ preventScroll: true });
  showHelpStep(0);
}

function describeTag(tag) {
  // Vertailuaste omaksi osakseen: "komparatiivi, monikon lokatiivi" (ei "monikon komparatiivi lokatiivi")
  const dg = tag.match(/^(Comp|Superl)\+((?:Sg|Pl|Ess|Attr)\b.*)$/);
  if (dg) { const W0 = t("tagWords"); return `${W0[dg[1]]}, ${describeTag(dg[2])}`; }
  const W = t("tagWords"), parts = tag.split("+");
  const person = parts.find((x) => /^(Sg|Du|Pl)[123]$/.test(x));
  const num = parts.find((x) => /^(Sg|Du|Pl)$/.test(x));
  const words = parts.filter((x) => x !== person && x !== num && x !== "Ind" && W[x]).map((x) => W[x]);
  if (person) words.push(W.person(person[0] === "S" ? "Sg" : person[0] === "D" ? "Du" : "Pl", person[2]));
  else if (num && W.joinNum) words.unshift(W[num + "Of"]);  // monikon illatiivi
  else if (num) words.push(W[num]);  // illative plural, illativ flertall
  // Omistusliite (1.3.0): "yksikön lokatiivi, omistusliite (minun)"
  const px = parts.find((x) => /^Px(Sg|Du|Pl)[123]$/.test(x));
  const base = words.length ? words.join(num && !person ? " " : ", ") : "";
  if (px && W.px) return (base ? base + ", " : "") + W.px(px.slice(2));
  return base || tag;
}

function renderInfo(w) {
  const info = [];
  // Liitepartikkeli: muodon tunnistus vartalosta (boađátgo -> boađát) ja selitys omalle rivilleen
  if (state.clitic) {
    const parts = state.clitic.clitics.map((c) => {
      const m = t("cliticMeaning")[c];
      return `-${c}${m ? ` (${m})` : ""}`;
    });
    info.push(t("cliticInfo", state.query, state.clitic.stem, parts.join(" + ")));
  }
  if (state.finClitic) {
    const sme = SME_OF_FIN_CLITIC[state.finClitic.clitic].map((c) => "-" + c).join(", ");
    info.push(t("finCliticInfo", state.query, state.finClitic.stem, state.finClitic.clitic, sme));
  }
  const q = fold(state.clitic ? state.clitic.stem : searchedWord());
  const matches = [], allegroHits = [];
  for (const [tag, forms] of state.paradigm) {
    for (const f of forms) {
      if (fold(f) === q) {
        const g = state.grades.get(tag + "|" + f);
        matches.push(tag + (g ? ` (${g})` : ""));
        allegroHits.push(!!state.allegro?.has(tag + "|" + f));
      }
    }
  }
  let formTrans = "";
  // Liitepartikkeli: suomeksi sama liite suomen muotoon (boađátgo ≈ tuletko); norjassa liitettä ei ole, joten
  // rivillä on vartalo (boađát ≈ du kommer). Partikkeleille, joilla ei ole suomen vastinetta, sama kuin norjassa.
  const finClitics = state.clitic && settings.lang === "fin" && state.clitic.clitics.every((c) => FIN_CLITICS[c])
    ? state.clitic.clitics : null;
  const formLabel = state.clitic && !finClitics ? state.clitic.stem : searchedWord();
  let formGrammar = "";
  // Liitepartikkelin kanssa myös perusmuoto (mungo = mun + -go ≈ minäkö, munba ≈ minäpä; käyttäjä 2026-11-30)
  if (matches.length && ((q !== fold(w.sme_lemma) && q !== fold(w.dial_same || "")) || state.clitic)) {
    // Kieliopillinen kuvaus luettavassa muodossa (preteriti, yks. 3. persoona) analysaattorin merkintöjen sijaan
    formGrammar = [...new Set(matches.map((m) => describeTag(m.split(" ")[0])))].slice(0, 2).join(" / ");
    // girjje: yksikön genetiivi · lyhyt puhekielinen muoto (tavallinen kirjoitettu muoto girjji; käyttäjä 2026-12-04)
    if (allegroHits.length && allegroHits.every(Boolean)) formGrammar += " · " + t("allegroForm");
    if (FORM_PHRASES[settings.lang]) formTrans = translationOfForm(w, matches.map((m) => m.split(" ")[0]), finClitics);
  }
  // Tekstin kirjoitusasu (sme_variant): muoto ja "toinen kirjoitusasu" / "yhdyssanan alkuosa" (riikaráji, plána-)
  const vr = !matches.length && state.results?.[state.index]?.variant;
  if (vr && fold(vr.surface) === q) {
    formGrammar = vr.tag === "Cmp" ? t("variantCmp") : [vr.tag ? describeTag(vr.tag) : "", t("variantSpelling")].filter(Boolean).join(" · ");
    if (vr.tag && vr.tag !== "Cmp" && FORM_PHRASES[settings.lang]) formTrans = translationOfForm(w, [vr.tag], finClitics);
  }
  // Haetun muodon käännös omalle rivilleen käännöksen alle (viesus ≈ talossa / talosta, i huset / fra huset).
  // Toiseen suuntaan: taivutettu käännös (juon = juoda ≈ jugan), jos haku ei ollut saamen muoto.
  // Norjaksi ja englanniksi liitettä ei käännetä, mutta sen merkitys näkyy samalla rivillä (käyttäjä 18.12.:
  // "boađát ≈ you come" ilman -go:ta näytti eri sanalta kuin suomen "boađátgo ≈ tuletko")
  const cliticNote = state.clitic && !finClitics
    ? state.clitic.clitics.map((c) => t("cliticMeaning")[c] ? `-${c}: ${t("cliticMeaning")[c]}` : "").filter(Boolean).join("; ") : "";
  let html = formGrammar ? `<div class="ft-form"><b>${esc(formLabel)}</b>${formTrans ? ` ≈ ${esc(formTrans)}` : ""}${cliticNote ? ` <span class="muted">(${esc(cliticNote)})</span>` : ""}</div>` +
    `<div class="ft-note">${esc(t("searchedFormShort"))} · ${esc(formGrammar)}</div>` : "";
  if (!html && state.via) {
    let tag = settings.lang === "fin" ? samiTagOfFinCell(state.via.cell, w.pos.toUpperCase(), state.via.base, w.human) : settings.lang === "nob" ? samiTagOfNobCell(state.via.cell, w.pos.toUpperCase()) : settings.lang === "eng" ? samiTagOfEngCell(state.via.cell, w.pos.toUpperCase()) : null;
    // Suomen omistusliite: saamen omistusliitemuoto (äitini ≈ eadnán; 3. persoona: yksikkö ja monikko, äitinsä ≈ eadnis / eatnieset)
    let pxAlt = null;
    if (tag && state.via.px) {
      const PX = { Sg1: ["PxSg1"], Sg2: ["PxSg2"], Pl1: ["PxPl1"], Pl2: ["PxPl2"], 3: ["PxSg3", "PxPl3"] }[state.via.px] || [];
      const t0 = tag.replace(/^(Sg|Pl)\+Nom$/, "Sg+Nom");
      pxAlt = PX.map((x) => (state.paradigm.get(`${t0}+${x}`) || [])[0]).filter(Boolean);
      tag = pxAlt.length ? `${t0}+${PX[0]}` : null;
    }
    const sme = pxAlt ? pxAlt.join(" / ") : tag && (state.paradigm.get(tag) || [])[0];
    // tuletko = tulla ≈ boađátgo: saamen muotoon sama liite saamen vastineena (-kin: -ge / -nai)
    // Saamen 3. persoonan ja mii-imperatiiviin (boahtos, boahtit) liitettä ei voi lisätä (lang-sme ei hyväksy): muoto ilman
    // (myös monikon 2. persoonan muoto -hket: čuggejehket)
    const noClitic = /^Imprt\+(Sg3|Du1|Du3|Pl1|Pl3)$/.test(tag || "") || (tag === "Imprt+Pl2" && /hket$/.test(sme || ""));
    const smeForm = sme && state.finClitic && !noClitic
      ? SME_OF_FIN_CLITIC[state.finClitic.clitic].map((c) => sme + c).join(" / ") : sme;
    html = t("viaForm", esc(state.query), esc(state.via.base), smeForm ? esc(smeForm) : "", sme ? esc(describeTag(tag)) : "");
  }
  // Pronominin muoto omana hakusanana (geasa, maid, alccan; form_of, muotohakusanat.py, käyttäjä 2026-12-03): mikä muoto ja
  // minkä sanan, muodon käännös ja linkki perussanaan, jolla on koko taulukko. Linkki osoittaa oikeaan hakutulokseen (mii = mikä, ei me).
  if (!html && !state.clitic && hasTable("form_of")) {
    const fo = all("SELECT f.base_id, f.tags, d.* FROM form_of f JOIN dictionary d ON d.id = f.base_id WHERE f.word_id = ?", [w.id])[0];
    if (fo) {
      const rank = (x) => (/^Sg\b/.test(x) ? 0 : /^Du\b/.test(x) ? 1 : /^Pl\b/.test(x) ? 2 : 0);  // yksikkö ensin: maid = yksikön akkusatiivi
      const tags = fo.tags.split(",").filter(Boolean).sort((p, q) => rank(p) - rank(q)), desc = [...new Set(tags.map((x) => describeTag(x)))].slice(0, 3).join(" / ");
      let tr = "";
      try { if (FORM_PHRASES[settings.lang]) tr = translationOfForm(fo, tags, null, splitList(fo[LANGUAGES[settings.lang].col]).slice(0, 3)); } catch (e) { tr = ""; }
      const idx = Math.max(0, queryDatabase(fo.sme_lemma).findIndex((r) => r.id === fo.base_id));
      const gloss = splitList(fo[LANGUAGES[settings.lang].col] || "").slice(0, 2).join(", ");
      // Ei omaa käännöstä käyttöliittymän kielellä (geasa suomeksi): muodon käännös käännöslaatikkoon
      if (!state.transParts.length && tr) { $("translation").textContent = tr; state.transParts = [esc(tr)]; $("trans-box").classList.remove("suggested", "plain"); }
      const shown = state.transParts.join(" ").includes(esc(tr));
      html = `<div class="ft-form"><b>${esc(w.sme_lemma)}</b>${tr && !shown ? ` ≈ ${esc(tr)}` : ""}</div>` +
        `<div class="ft-note">${esc(t("formOf", fo.sme_lemma, desc))} · <a class="base-link" lang="se" href="#/sana/${encodeURIComponent(fo.sme_lemma)}${idx ? "/" + idx : ""}">${esc(t("openWord", fo.sme_lemma, gloss))}</a></div>`;
    }
  }
  $("form-translation").hidden = !html;
  $("form-translation").innerHTML = html;
  if (w.notes) info.push(w.notes);
  // ollugo = ollu + -go, perussana linkkinä
  const parts = !state.clitic && LEXICAL_CLITICS[w.sme_lemma];
  const baseLink = parts ? `${esc(w.sme_lemma)} = <a class="base-link" href="#/sana/${encodeURIComponent(parts[0])}">${esc(parts[0])}</a> + -${esc(parts[1])}` : "";
  $("word-info").innerHTML = [baseLink, ...info.map(esc)].filter(Boolean).join("  ·  ");
}

// --- Käännöksen taivutus: haetun saamen muodon vastine suomeksi tai norjaksi ---
// Muodot taulukoissa fin_forms (GiellaLT lang-fin, ks. fin_forms.py) ja nob_forms (Norsk ordbank, nob_forms.py).

const NOB_PRONOUNS = { Sg1: "jeg", Sg2: "du", Sg3: "han/hun", Du1: "vi (2)", Du2: "dere (2)", Du3: "de (2)",
                       Pl1: "vi", Pl2: "dere", Pl3: "de" };
const FIN_PRONOUNS = { Sg1: "minä", Sg2: "sinä", Sg3: "hän", Du1: "me (2)", Du2: "te (2)", Du3: "he (2)",
                       Pl1: "me", Pl2: "te", Pl3: "he" };
// lang-fin antaa olla-verbin potentiaaliksi ollen / lie; yleiskielessä lienen, en liene
const FIN_OLLA_POTENTIAL = { "Pot+Sg1": "lienen", "Pot+Sg2": "lienet", "Pot+Sg3": "lienee", "Pot+Pl1": "lienemme",
                             "Pot+Pl2": "lienette", "Pot+Pl3": "lienevät", "Pot+ConNeg": "liene" };
const FIN_NEG_AUX = { Sg1: "en", Sg2: "et", Sg3: "ei", Du1: "emme", Du2: "ette", Du3: "eivät", Pl1: "emme", Pl2: "ette", Pl3: "eivät" };

// Persoonapronominien muodot: suomi lang-fin-generaattorista (yleiskieliset muodot), norja vastaa dict-sme-nob:n
// taivutettuja hakusanoja (munnje = til meg, muinna = med meg, munin = som meg). Pronomineja ei ole taulukoissa
// fin_forms / nob_forms, jotka kattavat vain substantiivit, verbit ja adjektiivit.
const finPronoun = (Nom, Acc, Gen, Par, stem, Ill, front, Com) => {
  const [a, o] = front ? ["ä", "ö"] : ["a", "o"];
  return { Nom, Acc, Gen, Par, Ine: `${stem}ss${a}`, Ela: `${stem}st${a}`, Ill, Ade: `${stem}ll${a}`, Abl: `${stem}lt${a}`,
           All: `${stem}lle`, Ess: `${stem}n${a}`, Tra: `${stem}ksi`, Com };
};
const FIN_MINA = finPronoun("minä", "minut", "minun", "minua", "minu", "minuun", false, "minun kanssani");
const FIN_SINA = finPronoun("sinä", "sinut", "sinun", "sinua", "sinu", "sinuun", false, "sinun kanssasi");
const FIN_HAN = finPronoun("hän", "hänet", "hänen", "häntä", "häne", "häneen", true, "hänen kanssaan");
const FIN_ME = finPronoun("me", "meidät", "meidän", "meitä", "mei", "meihin", true, "meidän kanssamme");
const FIN_TE = finPronoun("te", "teidät", "teidän", "teitä", "tei", "teihin", true, "teidän kanssanne");
const FIN_HE = finPronoun("he", "heidät", "heidän", "heitä", "hei", "heihin", true, "heidän kanssaan");
const FIN_PRONOUN_FORMS = [FIN_MINA, FIN_SINA, FIN_HAN, FIN_ME, FIN_TE, FIN_HE];
const nobPronoun = (Nom, obj, Gen) => ({ Nom, Acc: obj, Gen, Ill: `til ${obj}`, Loc: `hos ${obj} / fra ${obj}`,
                                         Com: `med ${obj}`, Ess: `som ${obj}` });
const NOB_MEG = nobPronoun("jeg", "meg", "min"), NOB_DEG = nobPronoun("du", "deg", "din");
const NOB_HAM = nobPronoun("han/hun", "ham/henne", "hans/hennes"), NOB_OSS = nobPronoun("vi", "oss", "vår");
const NOB_DERE = nobPronoun("dere", "dere", "deres"), NOB_DEM = nobPronoun("de", "dem", "deres");
// Saamen persoonapronomini -> muodot; dual: näytetään muodossa "meille (2)"
const PERS_PRONOUNS = {
  mun: { fin: FIN_MINA, nob: NOB_MEG }, don: { fin: FIN_SINA, nob: NOB_DEG }, son: { fin: FIN_HAN, nob: NOB_HAM },
  moai: { fin: FIN_ME, nob: NOB_OSS, dual: true }, doai: { fin: FIN_TE, nob: NOB_DERE, dual: true },
  soai: { fin: FIN_HE, nob: NOB_DEM, dual: true }, mii: { fin: FIN_ME, nob: NOB_OSS },
  dii: { fin: FIN_TE, nob: NOB_DERE }, sii: { fin: FIN_HE, nob: NOB_DEM },
};
// Suomen pronominin sija -> saamen sija (minulle = munnje, minulla = mus)
const SAMI_CASE_OF_FIN_PRONOUN = { Acc: "Acc", Gen: "Gen", Par: "Acc", Ine: "Loc", Ela: "Loc", Ill: "Ill", Ade: "Loc",
                                   Abl: "Loc", All: "Ill", Ess: "Ess", Tra: "Ess", Com: "Com" };

// Saamen sija -> persoonapronominin muodot käännöskielellä, yleisin ensin (mus = minulla / minulta / minussa / minusta)
function pronounPhrase(tag, forms, lang) {
  if (lang === "nob") return forms[tag] || null;
  const cells = { Nom: ["Nom"], Acc: ["Acc", "Par"], Gen: ["Gen"], Ill: ["All", "Ill"], Loc: ["Ade", "Abl", "Ine", "Ela"],
                  Com: ["Com"], Ess: ["Ess"] }[tag];
  return cells ? cells.map((c) => forms[c]).join(" / ") : null;
}
const markDual = (phrase) => phrase.split(" / ").map((p) => `${p} (2)`).join(" / ");
// Saamen duaali on suomeksi monikko (moai dagaime = me (kaksi) teemme)
const FIN_PERSON = { Sg1: "Sg1", Sg2: "Sg2", Sg3: "Sg3", Du1: "Pl1", Du2: "Pl2", Du3: "Pl3", Pl1: "Pl1", Pl2: "Pl2", Pl3: "Pl3" };

// Epämääräinen objekti merkityksessä (jotakin, jostakin, johonkin, jollekulle, jonkun; norjaksi noe, noen)
const FIN_PLACEHOLDER = /^(jo[a-zäö]*(kin|kulle|kusta|kuta)|jotain|jonkun|joku|noe|noen|nokon|noko)$/;
// "Sg+Indef=hus;Sg+Def=huset;..." -> {"Sg+Indef": "hus", ...}; vaihtoehdoista (husene/husa) ensimmäinen
function translationForms(lang, word, pos) {
  if (lang === "nob" && pos === "Num") return word ? { word, __back: null } : null;
  try {
    const row = all(`SELECT * FROM ${lang}_forms WHERE word = ? AND pos = ?`, [word, pos])[0];
    // Käännös on jo vertailuaste (čábbámus = kaunein): taivutus perusmuodon vertailuasteen soluista (kauneimpia)
    if (!row && lang === "fin" && pos === "A") {
      const hit = translationFormsOf(word, "fin").find((h) => h.pos === "A" && (h.cell === "Superl" || h.cell === "Comp"));
      const base = hit && translationForms("fin", hit.base, "A");
      if (!base || !base[`${hit.cell}+Pl+Nom`]) return null;
      const g = { "Sg+Nom": base[hit.cell], __back: base.__back, __word: word };
      for (const k in base) if (k.startsWith(hit.cell + "+")) g[k.slice(hit.cell.length + 1)] = base[k];
      return g;
    }
    // Monisanainen verbi (greie seg, bryte sammen, pitää kiinni): ensimmäinen sana taipuu, loppu pysyy (greier seg,
    // pidetään kiinni). Vain lyhyt loppu ilman vaihtoehtoja (ei "laskea tai työskennellä tietokoneella")
    if (!row && pos === "V" && / /.test(word)) {
      const [head, ...tail] = word.split(" "), rest = tail.join(" ");
      // suomen "olla tapana" ym.: subjekti olisi adessiivissa (meillä on tapana), ei taivuteta (me olemme tapana)
      if (lang === "fin" && head === "olla") return null;
      // Paikkamerkki-objekti (pelätä jotakin, pitää jostakin, glede seg over noe): verbi taipuu yksin, kuten sanakortissa
      // (mun balan = minä pelkään, ei "minä pelätä jotakin"; Lause, käyttäjä 08.12.)
      if (tail.every((x) => FIN_PLACEHOLDER.test(x))) {
        const bare = translationForms(lang, head, pos);
        return bare ? { ...bare, __word: word } : null;
      }
      if (tail.length > 2 || /[,()/]|\b(tai|eller|og|ja|noe|jotakin|jonkin|jotain)\b/.test(rest)) return null;
      const base = translationForms(lang, head, pos);
      if (!base) return null;
      const g = { __back: base.__back, __word: word, __rest: rest };
      for (const k in base) if (!k.startsWith("__") && base[k]) g[k] = base[k].split(" / ").map((x) => `${x} ${rest}`).join(" / ");
      // -minen-teonnimi: suomessa täydennys edelle (kiinni pitäminen) ja sija voi vaihtua: ei arvata
      delete g.Minen;
      return g;
    }
    // Suomen paikannimi ilman omaa taulukkoa taipuu jälkiosansa mukaan kuten yhdyssana (Karasjoki = Karas + joki:
    // Karasjoella ei, vaan Karasjoessa / Karasjoelle; vokaalisointu jälkiosasta). Vain iso alkukirjain, jälkiosa >= 4 kirjainta
    // ja alkuosa >= 2 (yötyö 10.12.: "He ovat Karasjoki")
    if (!row && lang === "fin" && pos === "N" && /^\p{Lu}[\p{Ll}-]+$/u.test(word) && word.length >= 6) {
      for (let k = 2; k <= word.length - 4; k++) {
        const tail = word.slice(k), head = word.slice(0, k);
        const r2 = all("SELECT forms, back FROM fin_forms WHERE word = ? AND pos = 'N'", [tail])[0];
        // Monikollinen nimi (Saamelaiskäräjät = Saamelais + käräjät): monikon muodot myös yksikön paikoille
        // (Sámedikki birra = Saamelaiskäräjistä; 12.12.)
        const r3 = !r2 && /t$/.test(tail) && all("SELECT forms, back FROM fin_forms WHERE word = ? AND pos = 'N'", [tail.slice(0, -1)])[0];
        if (r3 && new RegExp(`(^|;)Pl\\+Nom=${tail}(/|;|$)`).test(r3.forms)) {
          const pl = Object.fromEntries(r3.forms.split(";").map((c) => c.split("=")).filter(([a]) => a.startsWith("Pl+")).map(([a, v]) => [a.slice(3), head + v.split("/")[0]]));
          const f3 = { __back: r3.back === undefined || r3.back === null ? null : !!r3.back, __word: word };
          for (const c in pl) f3[`Sg+${c}`] = f3[`Pl+${c}`] = pl[c];
          // käräjät ulkopaikallissijoin: Saamelaiskäräjille, -käräjillä (ei -käräjiin, -käräjissä)
          if (/käräjä$/.test(tail.slice(0, -1))) for (const n of ["Sg", "Pl"]) { f3[`${n}+Ill`] = pl.All || f3[`${n}+Ill`]; f3[`${n}+Ine`] = pl.Ade || f3[`${n}+Ine`]; }
          return f3;
        }
        if (!r2) continue;
        const f2 = Object.fromEntries(r2.forms.split(";").map((c) => c.split("=")).map(([a, v]) => [a, head + v.split("/")[0]]));
        f2.__back = r2.back === undefined || r2.back === null ? null : !!r2.back;
        f2.__word = word;
        return f2;
      }
      return null;
    }
    if (!row) return null;
    const forms = Object.fromEntries(row.forms.split(";").map((c) => c.split("=")).map(([k, v]) => [k, v.split("/")[0]]));
    if (lang === "fin" && word === "olla") Object.assign(forms, FIN_OLLA_POTENTIAL);
    // Suomen vokaalisointu liitepartikkelia varten (1/0; puuttuu vanhasta tietokannasta)
    forms.__back = row.back === undefined || row.back === null ? null : !!row.back;
    forms.__word = word;
    return forms;
  } catch (e) {
    return null;  // vanha tietokanta ilman taulua
  }
}

// Saamen muodon tagi (Sg+Loc, Ind+Prs+Sg1 ...) -> norjankielinen ilmaus, esim. "i huset / fra huset".
// Saamessa ei ole määräistä artikkelia: prepositioiden kanssa käytetään määräistä muotoa.
// Refleksiivipronomini persoonan mukaan (greie seg: jeg greier meg, mens vi greier oss)
const NOB_REFL = { Sg1: "meg", Sg2: "deg", Du1: "oss", Pl1: "oss", Du2: "dere", Pl2: "dere" };
function nobPhrase(tag, pos, f) {
  if (pos === "V" && f?.__rest) {
    if (tag.startsWith("Pass+")) return null;  // passiivi monisanaisesta verbistä (blir greid seg) ei toimi
    const ph = nobPhraseBase(tag, pos, f), person = tag.split("+").map((p) => p.replace(/^Px/, "")).find((p) => NOB_REFL[p]);
    return ph && person && /\bseg\b/.test(f.__rest) ? ph.replace(/\bseg\b/g, NOB_REFL[person]) : ph;
  }
  return nobPhraseBase(tag, pos, f);
}
function nobPhraseBase(tag, pos, f) {
  const parts = tag.split("+");
  // Omistusliite (sme_extra.py): barggustis = i arbeidet sitt, áhččán = faren min; suku määräisestä muodosta (-et = neutri)
  const px = parts.find((p) => /^Px/.test(p));
  if (px && pos !== "V") {
    const rest = parts.filter((p) => p !== px), n = rest[0] === "Pl" ? "Pl" : "Sg", def = f[`${n}+Def`];
    if (!def) return null;
    const k = n === "Pl" ? 2 : /et$/.test(f["Sg+Def"] || "") ? 1 : 0;
    const own = { Sg1: ["min", "mitt", "mine"], Sg2: ["din", "ditt", "dine"], Du1: ["vår", "vårt", "våre"], Pl1: ["vår", "vårt", "våre"],
                  Du2: ["deres", "deres", "deres"], Pl2: ["deres", "deres", "deres"] }[px.slice(2)] || ["sin", "sitt", "sine"];
    const np = `${def} ${own[k]}`;
    switch (rest[rest.length - 1]) {
      case "Ill": return `til ${np}`;
      case "Loc": return `i ${np} / fra ${np}`;
      case "Com": return `med ${np}`;
      case "Ess": return `som ${np}`;
      default: return np;
    }
  }
  // Numeraali ei taivu norjassa: tre, til tre, med tre (genetiiville ei ole luonnollista vastinetta)
  if (pos === "Num") {
    return { Nom: f.word, Acc: f.word, Ill: `til ${f.word}`, Loc: `i ${f.word} / fra ${f.word}`, Com: `med ${f.word}`,
             Ess: `som ${f.word}` }[parts[parts.length - 1]] || null;
  }
  if (pos === "V") {
    const person = parts.find((p) => NOB_PRONOUNS[p]);
    if (tag === "Inf") return f.Inf && `å ${f.Inf}`;
    if (tag === "PrfPrc") return f.PrfPrc && `har ${f.PrfPrc}`;
    // Kieltoverbin kanssa käytettävä muoto (ii daga = gjør ikke)
    if (tag === "Ind+Prs+ConNeg") return f.Prs && `(ikke) ${f.Prs}`;
    if (tag === "Ind+Prt+ConNeg") return f.Prt && `(ikke) ${f.Prt}`;
    if (tag === "Imprt+ConNeg") return f.Imp && `ikke ${f.Imp}!`;
    // sme_extra.py: -eapmi (vuođđudeapmi = å grunnlegge), -goahtit (doaibmagoahtá = begynner å fungere),
    // passiivi (daddjo = blir sagt), gerundi (meannudettiin = mens man behandler)
    if (tag === "Geahtes") return f.Inf ? `uten å ${f.Inf}` : null;  // bisánkeahtes = (som er) uten å stoppe
    if (parts[0] === "NomAct") {
      if (!f.Inf) return null;
      const c = parts[parts.length - 1];
      return { Ill: `til å ${f.Inf}`, Loc: `ved å ${f.Inf}`, Com: `med å ${f.Inf}`, Ess: `som å ${f.Inf}` }[c] || `å ${f.Inf}`;
    }
    if (parts[0] === "Inch") {
      const b = f.Inf && translationForms("nob", "begynne", "V");
      const ph = b && nobPhrase(parts.slice(1).join("+"), "V", b);
      return ph ? `${ph.replace(/^\(ikke\) /, "(ikke) ")} å ${f.Inf}` : null;
    }
    if (parts[0] === "Pass") {
      if (!f.PrfPrc) return null;
      if (parts[1] === "PrfPrc") return `har blitt ${f.PrfPrc}`;
      if (parts[1] === "Inf") return `å bli ${f.PrfPrc}`;
      if (parts[3] === "ConNeg") return `(ikke) ${parts[2] === "Prt" ? "ble" : "blir"} ${f.PrfPrc}`;
      if (parts[1] === "Ind") return `${parts[2] === "Prt" ? "ble" : "blir"} ${f.PrfPrc}`;
      if (parts[1] === "Cond") return `ville bli ${f.PrfPrc}`;
      return null;
    }
    if (parts[0] === "Ger") {
      if (!f.Prs) return null;
      const gp = parts[1] && NOB_PRONOUNS[parts[1].replace(/^Px/, "")];
      return `mens ${gp || "man"} ${f.Prs}`;
    }
    if (!person) return null;
    const who = NOB_PRONOUNS[person];
    if (parts[0] === "Ind") return parts[1] === "Prs" ? f.Prs && `${who} ${f.Prs}` : f.Prt && `${who} ${f.Prt}`;
    if (parts[0] === "Cond") return f.Inf && `${who} ville ${f.Inf}`;
    if (parts[0] === "Pot") return f.Prs && `${who} ${f.Prs} kanskje`;
    if (parts[0] === "Imprt") return ["Sg2", "Du2", "Pl2"].includes(person) ? f.Imp && `${f.Imp}!` : f.Inf && `la ${{ Sg1: "meg", Sg3: "ham/henne", Du1: "oss (2)", Pl1: "oss", Du3: "dem (2)", Pl3: "dem" }[person]} ${f.Inf}`;
    return null;
  }
  if (pos === "A") {
    if (parts[0] === "Comp") return f.Comp;
    if (parts[0] === "Superl") return f.Superl;
    return parts[0] === "Pl" ? f.Pl : f.Pos;
  }
  const pl = parts[0] === "Pl";
  // Substantiivina käytetty adjektiivi (nob_forms AdjN: voksen, ansvarshavende): määräiseen artikkeli (til den voksne, de voksne)
  const art = f.AdjN ? (pl ? "de " : "den ") : "";
  const indef = f[pl ? "Pl+Indef" : "Sg+Indef"], def0 = f[pl ? "Pl+Def" : "Sg+Def"], def = def0 && art + def0;
  switch (parts[parts.length - 1]) {
    case "Nom": case "Acc": return indef;
    case "Gen": return def && def + (/[sxz]$/.test(def) ? "'" : "s");
    case "Ill": return def && `til ${def}`;
    case "Loc": return def && `i ${def} / fra ${def}`;
    case "Com": return def && `med ${def}`;
    case "Ess": return f["Sg+Indef"] && `som ${f["Sg+Indef"]}`;
  }
  return null;
}

// -minen-sanan sijamuodot (säännöllinen taivutus): perustaminen, perustamisen, perustamista, perustamiseen, perustamisessa …
function finMinenForms(word) {
  const st = word.slice(0, -3), a = /[aou]/.test(st.replace(/[^aouäöy]/g, "").slice(-1)) ? "a" : "ä";
  const sg = { Nom: "nen", Gen: "sen", Par: "st" + a, Ine: "sess" + a, Ela: "sest" + a, Ill: "seen", Ess: "sen" + a,
               Ade: "sell" + a, Abl: "selt" + a, All: "selle", Tra: "seksi" };
  const pl = { Nom: "set", Gen: "sten", Par: "si" + a, Ine: "siss" + a, Ela: "sist" + a, Ill: "siin", Ess: "sin" + a,
               Ade: "sill" + a, Abl: "silt" + a, All: "sille", Tra: "siksi" };
  const f = {};
  for (const c in sg) { f[`Sg+${c}`] = st + sg[c]; f[`Pl+${c}`] = st + pl[c]; }
  return f;
}
// Suomen omistusliite sijamuodon perään: talon -> taloni / talonsa, taloon -> talooni, talossa -> talossani / talossaan,
// taloksi -> talokseni, talon kanssa -> talonsa kanssa. Saamen duaali = suomen monikko.
const FIN_PX = { Sg1: "ni", Sg2: "si", Du1: "mme", Pl1: "mme", Du2: "nne", Pl2: "nne" };
function finPxWord(w, px) {
  const p = px.slice(2), back = /[aou]$/.test(w.replace(/[^aouäöy]/g, ""));
  let stem = w, third;
  if (/[nt]$/.test(w)) { stem = w.slice(0, -1); third = back ? "nsa" : "nsä"; }
  else {
    if (/ksi$/.test(w)) stem = w.slice(0, -1) + "e";
    // Pitkän vokaalin jälkeen -nsa (ansaa -> ansaansa, ei ansaaan), muuten vokaalin pidennys (talossa -> talossaan)
    third = /([aeiouyäö])\1$/.test(stem) ? (back ? "nsa" : "nsä") : stem.slice(-1) + "n";
  }
  return stem + (FIN_PX[p] || third);
}
function finPx(phrase, px) {
  return phrase.split(" / ").map((part) => {
    const ws = part.split(" "), i = ws[ws.length - 1] === "kanssa" && ws.length > 1 ? ws.length - 2 : ws.length - 1;
    ws[i] = finPxWord(ws[i], px);
    return ws.join(" ");
  }).filter((x, k, a) => a.indexOf(x) === k).join(" / ");
}

// --- Omistusliitemuodot (1.3.0, käyttäjä 2026-11-29): data/satni-px.db (px_forms.py, px_pack.py) ---
// Kaikki omistusliitteelliset muodot (eadnán, ruovttustis, mánáidasaset) ja vertailuasteiden sijamuodot sekä
// suomennosten omistusliitemuodot (äitini, äidillesi; lang-fin, Voikko vahvistanut). Androidilla natiivi SQLite
// (avataan käynnistyksen jälkeen taustalla), työpöydällä sql.js käynnistyksen jälkeen, verkossa vasta kun haku ei
// muuten löydä mitään (33 Mt:n lataus vain tarvittaessa). Rivit etuliitekoodattuina (pxDecodeRow), haku 32-bittisellä
// FNV-1a-tiivisteellä, osuma varmistetaan sanan omista muodoista.
let pxDb = null, pxLoading = null, pxTagNames = null, pxFinCells = null;
// Verkkosivu: px-tiedosto jo laitteella (sw.js:n datavälimuisti; aloitussivun Lataa loput sanamuodot, käyttäjä 10.12.):
// haku avaa sen tarvittaessa itse kuten sovelluksissa. Tiedostoa ei avata käynnistyksessä (111 Mt muistia).
let pxWebCached = false;
const PX_URL = "data/satni-px.db.gz", PX_SIZE = 33.5e6;
async function pxWebCheck() {
  if (IS_ANDROID || IS_DESKTOP || typeof caches === "undefined") return false;
  try { pxWebCached = !!(await caches.match(new URL(PX_URL, location.href).href)); } catch (e) { pxWebCached = false; }
  return pxWebCached;
}
// Lataus välimuistiin (sw.js tallentaa vastauksen datavälimuistiin); runko luetaan loppuun avaamatta tietokantaa
let swFailed = false;  // service workerin rekisteröinti epäonnistui (ks. main)
async function pxWebDownload(prog) {
  // Ensikäynnillä service worker ei vielä ohjaa sivua, eikä lataus menisi välimuistiin: odotetaan sitä hetki
  if (!navigator.serviceWorker?.controller) await new Promise((ok) => { navigator.serviceWorker?.addEventListener("controllerchange", ok, { once: true }); setTimeout(ok, 5000); });
  if (!navigator.serviceWorker?.controller) throw new Error("no service worker");
  const r = await fetch(PX_URL);
  if (!r.ok) throw new Error(r.status);
  const total = parseInt(r.headers.get("content-length") || "", 10) || PX_SIZE, rd = r.body.getReader();
  let got = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; got += value.length; prog(Math.min(99, Math.round(100 * got / total))); }
  // Välimuistiin kirjoitus jatkuu rungon jälkeen (Nothing 10.12.: yli 10 s puhelimessa)
  for (let i = 0; i < 120 && !(await pxWebCheck()); i++) await new Promise((ok) => setTimeout(ok, 500));
  return pxWebCached;
}
const pxRowCache = new Map(), pxFinCache = new Map();
const PX_PREFIX = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
// Kysely px-tiedostoon (natiivi tai sql.js)
function pxAll(sql, params = []) {
  if (pxDb.native) return pxDb.all(sql, params);
  const st = pxDb.prepare(sql), rows = [];
  st.bind(params);
  while (st.step()) rows.push(st.getAsObject());
  st.free();
  return rows;
}
function pxHash(s) {
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(s.toLowerCase())) { h ^= b; h = Math.imul(h, 0x01000193); }
  return h | 0;
}
// "avain=muoto/muoto;..." (px_pack.py encode_row): muodon ensimmäinen merkki on yhteisen alun pituus edellisen
// muodon kanssa; tyhjä numeroavain = edellinen + 1
function pxDecodeRow(text) {
  const out = [];
  let prev = "", last = 0;
  for (const cell of (text || "").split(";")) {
    const eq = cell.indexOf("=");
    if (eq < 0) continue;
    const k = cell.slice(0, eq);
    let key;
    if (k === "") key = ++last;
    else if (/^\d+$/.test(k)) key = last += Number(k);
    else key = k;
    const forms = cell.slice(eq + 1).split("/").map((e) => (prev = prev.slice(0, PX_PREFIX.indexOf(e[0])) + e.slice(1)));
    out.push([key, forms]);
  }
  return out;
}
// Sanan omistusliitemuodot: Map(tagi -> [muodot])
function pxForms(wordId) {
  if (!pxDb) return null;
  if (pxRowCache.has(wordId)) return pxRowCache.get(wordId);
  let m = null;
  try {
    const row = pxAll("SELECT forms FROM words WHERE word_id = ?", [wordId])[0];
    if (row) {
      pxTagNames ||= new Map(pxAll("SELECT id, tag FROM tags", []).map((r) => [r.id, r.tag]));
      m = new Map(pxDecodeRow(row.forms).map(([k, fs]) => [pxTagNames.get(k), fs]));
    }
  } catch (e) { console.warn("px", e.message); }
  if (pxRowCache.size > 200) pxRowCache.clear();
  pxRowCache.set(wordId, m);
  return m;
}
// Haettu muoto -> sanojen id:t, joiden omissa muodoissa se on (tiivisteen törmäykset karsitaan)
function pxSearch(forms) {
  if (!pxDb) return [];
  const want = [...new Set(forms.map((f) => (f || "").toLowerCase()).filter(Boolean))];
  if (!want.length) return [];
  try {
    const ids = pxAll(`SELECT DISTINCT word_id FROM search WHERE h IN (${want.map(() => "?").join(", ")})`, want.map(pxHash)).map((r) => r.word_id);
    return ids.filter((id) => [...(pxForms(id)?.values() || [])].some((fs) => fs.some((f) => want.includes(f.toLowerCase()))));
  } catch (e) { console.warn("px", e.message); return []; }
}
// Onko sana 3. persoonan omistusliitemuoto (viesustis, meađđemiiddis, guimmiidasaset): tekstissä tavallisia toisin kuin
// 2. persoonan muodot (birrát, juhkkát); kuvan lukuvirheen korjaus saa päätyä vain näihin (kuvatesti 30.11.)
function pxThird(word) {
  const w = (word || "").toLowerCase();
  for (const id of pxSearch([w])) for (const [tag, fs] of pxForms(id) || []) if (/Px(Sg|Du|Pl)3$/.test(tag) && fs.some((f) => f.toLowerCase() === w)) return true;
  return false;
}
// Mitkä annetuista sanoista ovat omistusliitemuotoja (kuvan ja Lauseen sanantunnistus): tiivisteet yhdellä kyselyllä
function pxKnown(words) {
  const out = new Set();
  if (!pxDb || !words.length) return out;
  const want = new Map(words.map((w) => [w.toLowerCase(), w]));
  try {
    const keys = [...want.keys()];
    const ids = new Set(pxAll(`SELECT word_id FROM search WHERE h IN (${keys.map(() => "?").join(", ")})`, keys.map(pxHash)).map((r) => r.word_id));
    for (const id of ids) for (const fs of pxForms(id)?.values() || []) for (const f of fs) if (want.has(f.toLowerCase())) out.add(want.get(f.toLowerCase()));
  } catch (e) { console.warn("px", e.message); }
  return out;
}
// Suomennoksen omistusliitemuodot yhdelle persoonalle solujen nimillä ilman liitettä (Sg+Ill, Comp+Sg+Ine,
// InfE+Ine), kuten fin_forms-taulun muodot: finPhrase muodostaa niistä ilmauksen. Saamen duaali = suomen monikko.
// Omistusliite yhdistää yksikön nominatiivin, genetiivin ja monikon nominatiivin (äitini): vain Sg+Gen tallennettu.
function pxFin(word, pos, px) {
  if (!pxDb || !word) return null;
  const key = `${word}|${pos}`;
  let row = pxFinCache.get(key);
  if (row === undefined) {
    row = null;
    try {
      const r = pxAll("SELECT forms FROM fin WHERE key = ?", [key])[0];
      if (r) {
        pxFinCells ||= new Map(pxAll("SELECT id, cell FROM fincells", []).map((x) => [x.id, x.cell]));
        row = new Map(pxDecodeRow(r.forms).map(([k, fs]) => [pxFinCells.get(k), fs[0]]));
      }
    } catch (e) { console.warn("px fin", e.message); }
    if (pxFinCache.size > 200) pxFinCache.clear();
    pxFinCache.set(key, row);
  }
  if (!row) return null;
  const fp = "+" + px.replace("Du", "Pl");
  const f = { __word: word };
  for (const [cell, form] of row) if (cell.endsWith(fp)) f[cell.slice(0, -fp.length)] = form;
  for (const d of ["", "Comp+", "Superl+"]) {
    if (f[`${d}Sg+Gen`]) { f[`${d}Sg+Nom`] = f[`${d}Pl+Nom`] = f[`${d}Sg+Gen`]; }
  }
  if (f["Comp+Sg+Gen"]) f.Comp = f["Comp+Sg+Gen"];
  if (f["Superl+Sg+Gen"]) f.Superl = f["Superl+Sg+Gen"];
  return Object.keys(f).length > 1 ? f : null;
}
// Avataan taustalla: Android natiivisti, muuten sql.js (verkossa vain tarvittaessa, ks. pxWanted)
function loadPx() {
  if (pxDb) return Promise.resolve(pxDb);
  return (pxLoading ||= (async () => {
    try {
      let d = await openNativeExtra("px");
      if (!d) {
        const res = await fetch("data/satni-px.db.gz");
        if (!res.ok) return null;
        const raw = new Uint8Array(await res.arrayBuffer());
        const bytes = raw[0] === 0x1f && raw[1] === 0x8b
          ? new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()) : raw;
        d = new (await ensureSqlModule()).Database(bytes);
      }
      pxDb = d;
      return d;
    } catch (e) {
      console.warn("loadPx", e.message);
      return null;
    } finally {
      pxLoading = null;
    }
  })());
}

// Saamen muodon tagi -> suomenkielinen muoto. Saamen lokatiivi on suomeksi sisä- tai ulkopaikallissija
// (viesus = talossa / talosta), illatiivi illatiivi tai allatiivi (taloon / talolle), komitatiivi "kanssa".
function finPhrase(tag, pos, f, human = false) {
  const parts = tag.split("+");
  // Omistusliite (sme_extra.py): barggustis = työssään, áhččán = isäni, mánáidasaset = lapsilleen; muoto sijamuodosta
  const px = parts.find((p) => /^Px/.test(p));
  if (px) {
    // Suomennoksen omat omistusliitemuodot (satni-px.db: äitini, käteni; lang-fin + Voikko), muuten sääntö (finPx)
    const pf = pxFin(f.__word, pos, px);
    if (pf) {
      if (pos === "V") return tag.startsWith("Ger+") ? pf["InfE+Ine"] || null : null;
      const rest = parts.filter((p) => p !== px).join("+") || "Sg+Nom";
      const ph = finPhrase(rest, pos, pf, human);
      if (ph) return ph;
    }
    // Gerundi + omistusliite: meannudettiinis = käsitellessään
    // Monisanainen verbi: liite verbiin, loppu perään (pitäessään kiinni)
    if (pos === "V") return tag.startsWith("Ger+") && f["InfE+Ine"] ? (f.__rest ? `${finPx(f["InfE+Ine"].slice(0, -f.__rest.length - 1), px)} ${f.__rest}` : finPx(f["InfE+Ine"], px)) : null;
    const rest = parts.filter((p) => p !== px).join("+") || "Sg+Nom";
    const n = rest.startsWith("Pl") ? "Pl" : "Sg";
    // Nominatiivi genetiivin vartalosta (käsi -> käteni)
    const ph = /(^|\+)Nom$/.test(rest) ? f[n === "Pl" ? "Pl+Nom" : "Sg+Gen"] : finPhrase(rest, pos, f, human);
    return ph ? finPx(ph, px) : null;
  }
  const join = (...forms) => forms.filter(Boolean).join(" / ") || null;
  if (pos === "V") {
    const person = FIN_PERSON[parts[parts.length - 1]];
    if (tag === "Inf") return f.Inf;
    if (tag === "PrfPrc") return f.PrfPrc;
    // Uudet suomen muodot (fin_forms.py): stoahkamin = leikkimässä, dieđekeahttá = tietämättä, vuovdimis = myymästä
    // (myös myymisestä), bálvaleaddji = palveleva (usein oma adjektiivinsa); rivi on aina likimääräinen (≈)
    if (tag === "Actio+Ess") return f["InfMa+Ine"];
    if (tag === "VAbess") return f["InfMa+Abe"];
    // -keahtes-adjektiivi (sme_extra.py): bisánkeahtes = pysähtymätön; 3. infinitiivin abessiivista (pysähtymättä)
    if (tag === "Geahtes") return f["InfMa+Abe"] ? f["InfMa+Abe"].replace(/matta$/, "maton").replace(/mättä$/, "mätön") : null;
    if (tag === "Actio+Loc") return f["InfMa+Ela"];
    if (tag === "PrsPrc") return f.PrsPrc;
    if (tag === "Ger") return f["InfE+Ine"];  // meannudettiin = käsitellessä
    // -eapmi-teonnimi (sme_extra.py): vuođđudeapmi = perustaminen, vuođđudeapmái = perustamiseen
    if (parts[0] === "NomAct") return f.Minen ? finPhrase(parts.slice(1).join("+"), "N", finMinenForms(f.Minen), human) : null;
    // -goahtit (sme_extra.py): doaibmagoahtá = alkaa toimia, doaibmagođii = alkoi toimia
    if (parts[0] === "Inch") {
      const alkaa = f.Inf && translationForms("fin", "alkaa", "V");
      const ph = alkaa && finPhrase(parts.slice(1).join("+"), "V", alkaa, human);
      return ph ? `${ph} ${f.Inf}` : null;
    }
    // Passiivi (sme_passive.py): suomen passiivi on persoonaton (mun válljejuvvon = minut valittiin)
    if (parts[0] === "Pass") {
      if (tag === "Pass+PrfPrc") return f.PssPrfPrc;
      if (parts[1] === "Ind" && parts[2] === "Prs" && parts[3] !== "ConNeg") return f["Pss+Prs"];
      if (parts[1] === "Ind" && parts[2] === "Prt" && parts[3] !== "ConNeg") return f["Pss+Prt"];
      return null;
    }
    if (tag === "Ind+Prs+ConNeg") return f["Prs+ConNeg"] && `(ei) ${f["Prs+ConNeg"]}`;
    if (tag === "Ind+Prt+ConNeg") return f.PrfPrc && `(ei) ${f.PrfPrc}`;
    if (tag === "Cond+Prs+ConNeg") return f["Cond+ConNeg"] && `(ei) ${f["Cond+ConNeg"]}`;
    if (tag === "Pot+Prs+ConNeg") return f["Pot+ConNeg"] && `(ei) ${f["Pot+ConNeg"]}`;
    if (tag === "Imprt+ConNeg") return f["Prs+ConNeg"] && `(älä) ${f["Prs+ConNeg"]}`;
    if (!person) return null;
    if (parts[0] === "Ind") return f[`${parts[1]}+${person}`];
    // Lauseessa ja kuvan lauseessa selitys ei ole käännös: muu lukutapa (gávdnon = löytynyt, vuššon = keitetty)
    if (parts[0] === "Imprt" && person === "Sg1") return f.Inf && !finInSentence ? finNoSg1Imprt(`anna minun ${f.Inf}`) : null;
    if (parts[0] === "Cond" || parts[0] === "Pot" || parts[0] === "Imprt") return f[`${parts[0]}+${person}`];
    return null;
  }
  if (pos === "A") {
    // Vertailuasteet sijoittain (fin_forms.py): čábbámus juovlalávlagiid = kauneimpia, stuorát viesus = isommassa talossa
    if (parts[0] === "Comp" || parts[0] === "Superl") {
      if (parts.length === 1 || parts[1] === "Attr" || !f[`${parts[0]}+Pl+Nom`]) return f[parts[0]];
      const g = { "Sg+Nom": f[parts[0]] };
      for (const k in f) if (k.startsWith(parts[0] + "+")) g[k.slice(parts[0].length + 1)] = f[k];
      // Saamen essiivi on suomeksi myös translatiivi (álkibun = helpompana / helpommaksi)
      if (parts.slice(1).join("+") === "Ess") return [g["Sg+Ess"], g["Sg+Tra"]].filter(Boolean).join(" / ") || null;
      return finPhrase(parts.slice(1).join("+"), "A", g, human);
    }
    if (tag === "Attr") return f["Sg+Nom"];
  }
  const n = parts[0] === "Pl" ? "Pl" : "Sg";
  const people = (pos === "Pron" && PEOPLE_PRONOUNS.includes(f.__word)) || (pos === "N" && human);
  switch (parts[parts.length - 1]) {
    case "Nom": return f[`${n}+Nom`];
    case "Acc": return join(f[`${n}+Acc`], f[n === "Sg" ? "Sg+Gen" : "Pl+Nom"], f[`${n}+Par`]);  // kenet, talon / taloa (objekti)
    case "Gen": return f[`${n}+Gen`];
    // -lle, -lla ja -lta vain ihmisistä (geasa = keneen / kenelle, áhkkui = isoäitiin / isoäidille), muilla sanoilla ne
    // eivät ole varmoja (ks. uncertainFinCell)
    case "Ill": return join(f[`${n}+Ill`], people && f[`${n}+All`]);
    case "Loc": return join(f[`${n}+Ine`], f[`${n}+Ela`], people && f[`${n}+Ade`], people && f[`${n}+Abl`]);
    case "Com": return f[`${n}+Gen`] && `${f[`${n}+Gen`]} kanssa`;
    case "Ess": return f["Sg+Ess"];
    case "Tra": return f[`${n}+Tra`];  // vain kielen nimet (translationOfForm: sámegillii = saameksi)
  }
  return null;
}

const FORM_PHRASES = { fin: finPhrase, nob: nobPhrase };
// Sanaluokat, joiden käännökset taipuvat (taulukoissa fin_forms ja nob_forms sanaluokka on kirjoitettu näin)
const FORM_POS = { N: "N", V: "V", A: "A", NUM: "Num", PRON: "Pron" };

// Haetun muodon tagit -> "jeg lager, jeg gjør" (yksi ilmaus käännöstä kohden, tagien vaihtoehdot /-merkillä)
// Pohjoissaamen liitepartikkeli suomeksi (GiellaLT lang-fin: +Qst, +Foc/kin, +Foc/kaan, +Foc/han):
// takavokaalinen ja etuvokaalinen muoto. -ge on myönteisessä lauseessa -kin, kielteisessä -kaan, joten molemmat.
const FIN_CLITICS = wordMap({ go: [["ko", "kö"]], nai: [["kin", "kin"]], ge: [["kin", "kin"], ["kaan", "kään"]],
                      son: [["kohan", "köhän"]], han: [["han", "hän"]],
                      // Korostusliitteet sanakirjan mukaan (käyttäjä 2026-11-30: munba = minäpä, ei pelkkä minä):
                      // -ba = -pa, -pä; -bat = -kos, -kös. -be jää pois (sanakirjassa ei suomennosta)
                      ba: [["pa", "pä"]], bat: [["kos", "kös"]] });
// Vokaalisointu sanan viimeisestä a/o/u- tai ä/ö/y-vokaalista: vain varalla, jos tietokannassa ei ole fin_forms.back-
// merkintää (yhdyssanan jälkiosan mukaan, export_web_data.py: fin_harmony)
function finBackVowels(word) {
  const m = word.toLowerCase().match(/[aouäöy](?=[^aouäöy]*$)/);
  return !!m && "aou".includes(m[0]);
}
// Taivutuspäätteen vokaali kertoo soinnun (maanteistä -> maanteistähän, talossa -> talossako): päätteessä (sanan
// viimeiset 4 kirjainta) oleva a/o/u tai ä/ö/y ratkaisee. null, jos päätteessä ei ole (postimerkeille -> perusmuodon mukaan).
function finEndingBack(word) {
  const m = word.toLowerCase().slice(-4).match(/[aouäöy](?=[^aouäöy]*$)/);
  return m ? "aou".includes(m[0]) : null;
}
// Liite fraasin viimeiseen sanaan: tulet -> tuletko, (ei) tule -> (ei) tulekaan, talon kanssa -> talon kanssako.
// back: perusmuodon sointu (postimerkki -> postimerkillekö); -ge antaa kaksi muotoa (tuletkin / tuletkaan).
// Kieltoverbin kanssa (ei/älä + pääverbi) suomessa kysymys- ja -han-liite tulevat kieltoverbiin: eikö tuleskele,
// eihän tule (ei *tuleskeleko). -kaan jää pääverbiin (ei tulekaan), ja -kin ei käy kieltolauseeseen lainkaan.
const FIN_NEG = /^\((ei|älä)\) (.+)$/;
const FIN_NEG_CLITIC = { go: "kö", son: "köhän", han: "hän" };

// Taivutustaulukon suomennos valitun liitteen kanssa (käyttäjä 2026-11-28: Suomago näytti "Suomen"): -go = -ko/-kö,
// -ge ja -nai = -kin (kieltolauseessa -ge = -kaan/-kään), -han ja -son = -han/-hän. Verbin -go-kysymys verbi edellä
// (menenkö minä?, enkö minä mene?); -han samoin verbi ensin ilman kysymysmerkkiä (enhän minä mene, menenhän minä).
function finTableClitic(phrase, cl, verb, back = null, lemma = "") {
  // Vokaalisointu: sanan oma fin_forms.back (yhdyssanan jälkiosan mukaan: toimenpidekö), muuten sanan lopusta;
  // kieltoverbi (en, et, ei …) aina etuvokaalinen
  // Järjestys: sanan oma pääte (merta -> mertako), sitten fin_forms.back (vain nomineille: yhdyssanan jälkiosa,
  // toimenpidekö), lopuksi sanan viimeisten kuuden kirjaimen vokaalit (kaksikielinenkö, lienenkö)
  // Verbi ei ole yhdyssana: koko sanan vokaalit (olisimmeko, lienenkö, lukeneetkaan); nomini: pääte, fin_forms.back,
  // sitten kuusi viimeistä kirjainta (yhdyssanan jälkiosa: kaksikielinenkö, toimenpidekö)
  // Nominin sointu perusmuodosta: sen kuuden viimeisen kirjaimen viimeinen a/o/u- tai ä/ö/y-vokaali (yhdyssanan jälkiosa:
  // kaksikielinen -> kö); jos niissä on vain e/i, pitkä sana on etuvokaalinen (saamenkielinen, toimenpide), lyhyt
  // fin_forms.back-merkinnän mukaan (meri -> merikö). Taivutettu muoto: oma pääte ensin (merta -> mertako, lapselle -> lapsi).
  const tail = (w) => { const m = w.slice(-6).match(/[aouäöy](?=[^aouäöy]*$)/); return m ? "aou".includes(m[0]) : null; };
  const lem = (lemma || "").split(" ").pop();
  // fin_forms.back ensin (johdokset säilyttävät vartalon soinnun: mahdollinenko, tavallinenko); poikkeus yhdyssanat, joiden
  // jälkiosa on -kielinen tai -tieteellinen (kaksikielinenkö, maantieteellinenkö), joissa merkintä on väärin
  // Yhdyssanan jälkiosassa vain e ja i (lähdevesi, samanniminen, ahdasmielinen): -kö, -hän (tarkistettu Voikolla 2026-12-02)
  const nounBack = /^pare?mp|^parha/.test(phrase) ? true : /(kielinen|kieli|tieteellinen|tiede|nimi|mies|metri|pide)$/.test(lem) || /(mielinen|keskinen|verinen|niminen|tutkimuseettinen|bioeettinen|epäeettinen|esteinen|fiilinen|merkillinen|selitteinen|lingvistinen|terminen|liikkeinen|tiivis)$/.test(lem)
    || /.(reki|vesi|sieni|pieli|vene|virsi|lehti|vihne|tie|hetki|liite|hissi|sirri|kivi|peite|viite|verbi|veli|herne|piste|siipi|henki|renki|viini|vienti)$/.test(lem) || /(hakaristi|virtapiiri)$/.test(lem) ? false : lem ? tail(lem) ?? back ?? finBackVowels(lem) : back;
  const v = (w, own) => finEndingBack(w) ?? (own || verb ? finBackVowels(w) : nounBack ?? finBackVowels(w));
  const add = (w, b, f, own = false) => w + (v(w, own) ? b : f);
  const end = (w, own) => cl === "go" ? add(w, "ko", "kö", own) : cl === "son" ? add(w, "kohan", "köhän", own) : cl === "han" ? add(w, "han", "hän", own) : add(w, "kin", "kin", own);
  const pron = [...new Set(Object.values(FIN_PRONOUNS))].sort((x, y) => y.length - x.length);
  return phrase.split(" / ").map((p) => {
    // Duaalin pronomini: hekö (2), heidän kanssaanko (2), ei "he (2)kö"
    const dual = !verb && /^(.+) \(2\)$/.exec(p);
    if (dual) return `${finTableClitic(dual[1], cl, verb, back, lemma)} (2)`;
    // Pronomini voi olla kaksisanainen ("me (2)"): erotetaan se ensin
    const who = verb ? pron.find((x) => p.startsWith(x + " ")) : null;
    if (who) {
      const rest = p.slice(who.length + 1).split(" ");
      // Kielteinen: liite kieltoverbiin (enkö minä mene?, enhän minä mene), -ge pääverbiin (en menekään)
      if (/^(en|et|ei|emme|ette|eivät)$/.test(rest[0]) && rest.length >= 2) {
        const [aux, main, ...tail] = rest;
        if (cl === "go") return [`${add(aux, "ko", "kö", true)} ${who} ${main}`, ...tail].join(" ") + "?";
        // -son = "mahtaakohan": kysymys -kohan/-köhän, verbi ensin (enköhän minä mene?)
        if (cl === "son") return [`${add(aux, "kohan", "köhän", true)} ${who} ${main}`, ...tail].join(" ") + "?";
        if (cl === "han") return [`${add(aux, "han", "hän", true)} ${who} ${main}`, ...tail].join(" ");
        if (cl === "ge") return [who, aux, add(main, "kaan", "kään"), ...tail].join(" ");
        return "";
      }
      // Myönteinen: liite taivutettuun verbiin, ei lauseen loppuun (laskeudunko minä rinnettä?)
      const [fin, ...tail] = rest;
      if (cl === "go") return [`${end(fin)} ${who}`, ...tail].join(" ") + "?";
      if (cl === "son") return [`${add(fin, "kohan", "köhän")} ${who}`, ...tail].join(" ") + "?";
      if (cl === "han") return [`${end(fin)} ${who}`, ...tail].join(" ");
      return [who, end(fin), ...tail].join(" ");
    }
    // Verbin nominaalimuoto ilman pronominia (panna täytäntöön): liite verbiin, ei lauseen loppuun (pannako täytäntöön)
    if (verb && p.includes(" ")) { const [first, ...tail] = p.split(" "); return [cl === "son" ? add(first, "kohan", "köhän") : end(first), ...tail].join(" "); }
    const ws = p.split(" "), last = ws.pop();
    if (last === "kanssa") return [...ws, "kanssa" + { go: "ko", ge: "kin", nai: "kin", han: "han", son: "han" }[cl]].join(" ");
    return [...ws, end(last)].join(" ");
  }).filter(Boolean).join(" / ");
}

function finWithClitics(phrase, clitics, back, rest = "") {
  // -go + -son / -go + -han (Leagoson?, Boađátgohan?) on yksi kysymys: suomeksi -kohan (onkohan), ei *onkokohan
  if (clitics.includes("go") && (clitics.includes("son") || clitics.includes("han"))) clitics = ["son", ...clitics.filter((c) => !["go", "son", "han"].includes(c))];
  // Monisanainen verbi (lähteä juoksemaan): liite verbiin, ei loppuun (lähdetkö juoksemaan, ei lähdet juoksemaanko)
  if (rest && phrase.split(" / ").every((p) => p.endsWith(" " + rest))) {
    const bare = phrase.split(" / ").map((p) => p.slice(0, -rest.length - 1)).join(" / ");
    return finWithClitics(bare, clitics, back).split(" / ").map((p) => `${p} ${rest}`).join(" / ");
  }
  // "talossa / talosta" (paikallissija) on kaksi vaihtoehtoa: liite kumpaankin
  let variants = phrase.split(" / ");
  const neg = variants.length === 1 && phrase.match(FIN_NEG);
  if (neg) {
    let [, aux, verb] = neg;
    for (const c of clitics) {
      if (FIN_NEG_CLITIC[c]) aux += FIN_NEG_CLITIC[c];
      else verb += (finEndingBack(verb) ?? back ?? finBackVowels(verb)) ? "kaan" : "kään";  // -ge, -nai: ei tulekaan
    }
    return `(${aux}) ${verb}`;
  }
  for (const c of clitics) {
    variants = variants.flatMap((p) => FIN_CLITICS[c].map(([b, f]) => {
      const words = p.split(" ");
      const last = words.pop();
      const isBack = last === "kanssa" ? true : finEndingBack(last) ?? back ?? finBackVowels(last);
      return [...words, last + (isBack ? b : f)].join(" ");
    }));
  }
  return variants.join(" / ");
}

// transWords: käännökset, joita taivutetaan (oletuksena avoimen sanakortin; kuvan kupla antaa omansa)
function translationOfForm(w, tags, finClitics = null, transWords = state.transWords) {
  const pron = w.subtype === "Pers" && PERS_PRONOUNS[w.sme_lemma];
  if (pron && pron[settings.lang]) {
    const phrases = tags.map((tag) => pronounPhrase(tag, pron[settings.lang], settings.lang)).filter(Boolean)
      .map((p) => (finClitics ? finWithClitics(p, finClitics, null) : p)).map((p) => (pron.dual ? markDual(p) : p));
    return [...new Set(phrases)].join(" / ");
  }
  const pos = FORM_POS[w.pos.toUpperCase()];
  if (!pos) return "";
  // Kielen nimi illatiivissa on suomeksi translatiivi: sámegillii = saameksi, suomagillii = suomeksi (ei "saameen";
  // käyttäjän kuva 2026-11-20)
  // Vain kielen nimet (sámegiella, suomagiella), ei pelkkä giella eikä "-kieli"-käännös (opetuskieleen säilyy).
  const lang2tra = settings.lang === "fin" && /.giella$/.test(w.sme_lemma || "");
  const out = [];
  for (const word of transWords || []) {
    // Vain yksikkö (monikko "tanskoiksi" olisi outo; säilyy ennallaan)
    const tg = lang2tra && !/kieli$/.test(word.trim()) ? tags.map((tag) => (/\bSg\b/.test(tag) ? tag.replace(/\bIll\b/, "Tra") : tag)) : tags;
    const forms = translationForms(settings.lang, word.replace(/\(.*?\)/g, "").trim(), pos);
    if (!forms) continue;
    let phrases = [...new Set(tg.map((tag) => FORM_PHRASES[settings.lang](tag, pos, forms, w.human)).filter(Boolean))];
    if (finClitics) phrases = phrases.map((p) => finWithClitics(p, finClitics, forms.__back, forms.__rest));
    // Sama muoto kahdesta tagista vain kerran (eadnán: äitini / äitiäni, ei äitini / äitiäni / äitini)
    if (phrases.length) out.push([...new Set(phrases.join(" / ").split(" / "))].join(" / "));
  }
  return [...new Set(out)].join(", ");
}

// Taivutusluokka (inflection_class.py): astesääntö vain substantiiveille, verbeille pelkkä luokka
function inflectionClassCell(w) {
  if (!w.inflection_class) return "";
  const verb = w.pos.toUpperCase() === "V";
  const name = t(verb ? "verbClassNames" : "nomClassNames")[w.inflection_class];
  const rule = verb ? "" : `<span class="gc-rule">${t("nomClassRules")[w.inflection_class]}</span>`;
  return `<div class="grad-cell infl-class"><span class="gc-cap">${esc(t(verb ? "verbClass" : "nomClass"))}</span>` +
         `<span class="gc-val">${esc(name)}${rule}</span></div>`;
}

// Kortissa tiivis rivi (viessu → viesu · ss → s), täydet tiedot Astevaihtelu-välilehdellä (kokeilu B, test-fable)
// Sanakirjan tapaan pääsanamuodot tietorivillä (käyttäjä 2026-11-25): substantiivi nominatiivi ja genetiivi
// (áhčči, áhči; beana, beatnaga), adjektiivi lisäksi attribuuttimuoto (vielgat, vielgada, attr. vilges), verbi
// infinitiivi ja preesensin yksikön 1. persoona (dahkat, dagan). Väri asteen mukaan (vahva vihreä, heikko oranssi);
// napautus avaa Aste-välilehden, jos sanalla on astevaihtelu.
// Num ja Pron kuten N (máŋga, máŋgga); vain 3. persoonan verbeillä Sg3 (rávdat, rávdá) (käyttäjä 14.12.: astevaihtelun
// esimerkkimuodot puuttuivat)
const PRINCIPAL_TAGS = { N: [["Sg+Nom", "Pl+Nom"], ["Sg+Gen", "Pl+Gen"]], A: [["Sg+Nom"], ["Sg+Gen"], ["Attr"]], V: [["Inf"], ["Ind+Prs+Sg1", "Ind+Prs+Sg3"]] };
PRINCIPAL_TAGS.NUM = PRINCIPAL_TAGS.PRON = PRINCIPAL_TAGS.N;
// Astevaihtelun konsonanttiaines korostettuna muodossa (áhčči: hčč vihreänä ja alleviivattuna, áhči: hč oranssina).
// Kohta valitaan vokaalien välistä (painollisen tavun jälkeen); yhdyssanassa viimeinen osuma (sámemánná). Jos
// kohtaa ei löydy varmasti, muotoa ei korosteta.
const VOWELS = /[aáâeiouyäöåæø]/i;
function markCluster(form, cluster, cls) {
  if (!cluster || !cls) return esc(form);
  let at = -1;
  for (let i = form.indexOf(cluster); i >= 0; i = form.indexOf(cluster, i + 1)) {
    if (i > 0 && VOWELS.test(form[i - 1]) && (i + cluster.length >= form.length || VOWELS.test(form[i + cluster.length]))) at = i;
  }
  if (at < 0) return esc(form);
  return esc(form.slice(0, at)) + `<span class="${cls} pf-cluster">${esc(cluster)}</span>` + esc(form.slice(at + cluster.length));
}
function renderPrincipal() {
  const el = $("principal"), w = state.word;
  const tags = PRINCIPAL_TAGS[(w.pos || "").toUpperCase()] || [];
  const seen = new Set(), parts = [];
  for (const alts of tags) {
    const tag = alts.find((x) => state.paradigm.get(x)?.length);
    if (!tag) continue;
    // Rinnakkaismuodoista ensimmäinen uusi (Ráste: genetiivi Ráste/Rástte -> Rástte; boandafidnu -> boandafitnu)
    // Ensimmäisenä hakusana itse, jos se on rinnakkaismuotojen joukossa (leat, ei leahkit)
    const fs = state.paradigm.get(tag), f = !parts.length && fs.includes(w.sme_lemma) ? w.sme_lemma : fs.find((x) => !seen.has(x));
    if (!f) continue;
    seen.add(f);
    // Astevaihtelun näyttö pois asetuksista: muodot ilman korostusta (kuten taulukossa)
    const g = settings.showGrade ? state.grades.get(tag + "|" + f) : null;
    const cls = g === "GD" ? "gd" : g === "HD" ? "hd" : "";
    parts.push((tag === "Attr" ? `<span class="pf-label">attr.</span> ` : "") +
      `<span class="pf-form" lang="se" translate="no">${markCluster(f, cls === "gd" ? w.gd_cluster : cls === "hd" ? w.hd_cluster : "", cls)}</span>`);
  }
  el.hidden = parts.length < 2;
  el.innerHTML = parts.join(", ");
  el.classList.toggle("clickable", !$("grade-tab").hidden);
}

function renderGradation() {
  renderGradationFull();
  const w = state.word, full = $("gradation"), sum = $("grad-sum");
  const any = full.innerHTML !== "";
  $("grade-tab").hidden = !any;
  if (!any && state.tab === "grade") setTab("table");
  sum.hidden = !any;
  renderPrincipal();
  $("word-forms").hidden = $("principal").hidden;
  if (!any) return;
  const forms = full.querySelector(".grad-cell.forms .gc-val");
  // Tietorivillä pääsanamuotojen jälkeen: "Astevaihtelu: hčč → hč ›" (napautus avaa Aste-välilehden selityksineen).
  // Sanalla ilman näkyvää astevaihtelua riviä ei näytetä (välilehti kertoo sen).
  sum.hidden = !forms;
  // Linkki Aste-välilehdelle, joka selittää sanan astevaihtelun: "astevaihtelu nn → n ›" (käyttäjä 2026-11-25: pelkkä
  // "astevaihtelu ›" ei kertonut, mitä se tarkoittaa)
  sum.innerHTML = forms ? `${esc(t("gradation").toLowerCase())} <span class="gd">${esc(w.gd_cluster)}</span> → <span class="hd">${esc(w.hd_cluster)}</span> ›` : "";
  sum.title = t("gradation");
  // Aste-välilehti vain, kun on näytettävää: näkyvä astevaihtelu tai taivutusluokka (vielgat: ei kumpaakaan)
  $("grade-tab").hidden = !forms && !w.inflection_class;
  if ($("grade-tab").hidden && state.tab === "grade") setTab("table");
  $("word-forms").hidden = $("principal").hidden && sum.hidden;
}
function renderGradationFull() {
  const w = state.word;
  const el = $("gradation");
  if (!settings.showGrade || UNINFLECTED_POS.includes(w.pos.toUpperCase()) || !state.paradigm.size) { el.innerHTML = ""; return; }
  if (!w.gradation) { el.innerHTML = `<div class="grad-head">${esc(t("gradation"))}</div><span class="muted"><i>${esc(t("noGradation"))}</i></span>` +
    (w.inflection_class ? `<div class="grad-cells">${inflectionClassCell(w)}</div>` : ""); return; }

  // Esimerkkimuodot: haettu muoto tai perusmuoto ja tavallisin vastakkaisen asteen muoto
  const preferred = ["Inf", "Sg+Nom", "Nom", "Ind+Prs+Sg1", "Sg+Acc", "Acc", "Sg+Gen", "Pl+Nom"];
  const tags = [...preferred, ...[...state.paradigm.keys()].filter((t) => !preferred.includes(t))];
  const examples = {};
  const q = fold(searchedWord());
  for (const [key, g] of state.grades) {
    const surface = key.split("|")[1];
    if (fold(surface) === q && !examples[g]) examples[g] = surface;
  }
  for (const tag of tags) {
    for (const f of state.paradigm.get(tag) || []) {
      const g = state.grades.get(tag + "|" + f);
      if (g && !examples[g]) examples[g] = f;
    }
  }
  // "hkk (III) · hk (II) · g (I)" -> asteet; vahva vihreä, heikko oranssi, muut harmaina
  const parts = (w.gradation_row || "").split(" · ").filter(Boolean).map((part) => part.replace(/\)$/, "").split(" ("));
  // Sama kirjoitusasu voi esiintyä kahdessa asteessa (nn III, nn II). Yleensä vaihtelu on II ~ I (mannat ~ manan),
  // mutta kontrahoituvassa sanassa heikosta perusmuodosta tullaan asteeseen III (suolu ~ sullo, boazu ~ bohcco).
  const form = (...formTags) => {
    const tag = formTags.find((x) => state.paradigm.get(x)?.length);
    return tag ? [state.paradigm.get(tag)[0], state.grades.get(tag + "|" + state.paradigm.get(tag)[0])] : [];
  };
  const syllables = (s) => (s.toLowerCase().match(/[aáeiouyäöâ]+/g) || []).length;
  const [baseForm, baseGrade] = form("Sg+Nom", "Nom");
  const [genForm, genGrade] = form("Sg+Gen", "Gen");
  const contracted = baseGrade === "HD" && genGrade === "GD" && syllables(baseForm) === syllables(genForm);
  const values = parts.map(([value]) => value);
  const strongIdx = contracted ? values.indexOf(w.gd_cluster) : values.lastIndexOf(w.gd_cluster);
  const grades = parts.map(([value, q2], i) => {
    let cls = "other";
    if (i === strongIdx) cls = "gd";
    else if (value === w.hd_cluster) cls = "hd";
    return `<span class="${cls}">${esc(value)} <small>${esc(q2 || "")}</small></span>`;
  }).join('<span class="sep"> · </span>');
  // Omat solut: esimerkkimuodot, konsonantit, asteet ja astevaihteluryhmä; solu rivittyy kokonaisena
  const cell = (cap, val, cls = "") => `<div class="grad-cell ${cls}"><span class="gc-cap">${esc(cap)}</span><span class="gc-val">${val}</span></div>`;
  const arrow = '<span class="arrow">→</span>';
  el.innerHTML = `<div class="grad-head">${esc(t("gradation"))}</div><div class="grad-cells">`
    + cell(t("gradForms"), `<span class="gd">${esc(examples.GD || "-")}</span> ${arrow} <span class="hd">${esc(examples.HD || "-")}</span>`, "forms")
    + cell(t("gradClusters"), `<span class="gd">${esc(w.gd_cluster)}</span> ${arrow} <span class="hd">${esc(w.hd_cluster)}</span>`)
    + (grades ? cell(t("gradGrades"), grades) : "")
    + (w.gradation_group ? cell(t("gradGroup"),
      // rivitys vain välilyönneistä, ei tavuviivasta (h-čoahkit)
      w.gradation_group.split(" ").map((p) => `<span class="nw">${esc(p)}</span>`).join(" "), "group") : "")
    + inflectionClassCell(w)
    + "</div>";
}

// --- Taivutustaulukko ---

// Kokeellinen (exp.tableTr): muodon käännös taivutustaulukon solussa. Käytetään ensimmäistä käännöstä, jolle on
// taivutus. Jos oikeaa muotoa ei saada (esim. älkää tehkö, partisiipit), solu jää ilman käännöstä eikä muotoa arvata.
function formTranslator(w) {
  const pos = FORM_POS[w.pos.toUpperCase()];
  const lang = settings.lang;
  const pron = w.subtype === "Pers" && PERS_PRONOUNS[w.sme_lemma];
  if (pron && pron[lang]) return (tags) => translationOfForm(w, tags);
  if (!pos || !FORM_PHRASES[lang]) return () => "";
  let forms = null, used = null;
  for (const word of state.transWords || []) {
    used = word.replace(/\(.*?\)/g, "").trim();
    forms = translationForms(lang, used, pos);
    if (forms) break;
  }
  if (!forms) return () => "";
  const f = forms;
  return Object.assign((tags, neg = null) => {
    const phrases = tags.map((tag) => (neg ? negVerbPhrase(lang, tag, neg, f) : positivePhrase(lang, tag, pos, f, w.human))).filter(Boolean);
    return [...new Set(phrases.flatMap((p) => p.split(" / ")))].join(" / ");
  }, { back: f.__back, word: used });
}

function positivePhrase(lang, tag, pos, f, human = false) {
  const phrase = FORM_PHRASES[lang](tag, pos, f, human);
  if (!phrase || pos !== "V") return phrase;
  const person = tag.split("+").pop();
  if (lang !== "fin" || !FIN_PRONOUNS[person]) {
    return lang === "nob" && tag === `Imprt+Du2` ? `${phrase} (2)` : phrase;
  }
  if (tag.startsWith("Imprt")) return person.startsWith("Du") ? `${phrase} (2)` : phrase;
  // Persoonaton täytyä (fertet): minun täytyy, meidän täytyi (ei *minä täydyn; kieliajo 2026-11-28)
  if (FIN_IMPERSONAL.has(f.__word) && FIN_GEN_PRONOUNS[person]) {
    const sg3 = FORM_PHRASES.fin(tag.replace(/[A-Z][a-z]\d$/, "Sg3"), pos, f, human);
    return sg3 ? `${FIN_GEN_PRONOUNS[person]} ${sg3}` : phrase;
  }
  return `${FIN_PRONOUNS[person]} ${phrase}`;
}
// Persoonattomat verbit: tekijä genetiivissä, verbi yksikön 3. persoonassa (minun täytyy, meidän ei täydy)
const FIN_IMPERSONAL = new Set(["täytyä"]);
const FIN_GEN_PRONOUNS = { Sg1: "minun", Sg2: "sinun", Sg3: "hänen", Du1: "meidän (2)", Du2: "teidän (2)", Du3: "heidän (2)",
                           Pl1: "meidän", Pl2: "teidän", Pl3: "heidän" };

// Suomessa ei ole yksikön 1. persoonan imperatiivia (käyttäjä 06.12.): selitys ja lähin vastine
const finNoSg1Imprt = (near) => `Ei saatavilla suomeksi, lähin vastine on: ${near}`;
let finInSentence = false;  // sentTranslation käynnissä: ei selitystekstejä käännöksiksi
// Kielteinen muoto persoonan mukaan (mun in daga = minä en tee, jeg gjør ikke). tag on saamen ConNeg-tagi.
function negVerbPhrase(lang, tag, person, f) {
  const plural = person.startsWith("Pl") || person.startsWith("Du");
  if (lang === "fin") {
    const who = FIN_PRONOUNS[person], aux = FIN_NEG_AUX[person];
    // Monikon partisiippi: tehnyt -> tehneet, tullut -> tulleet (aina -[uy]t -> -eet)
    const prt = f.PrfPrc && (plural ? f.PrfPrc.replace(/[uy]t$/, "eet") : f.PrfPrc);
    const main = { "Ind+Prs+ConNeg": f["Prs+ConNeg"], "Ind+Prt+ConNeg": prt, "Cond+Prs+ConNeg": f["Cond+ConNeg"],
                   "Pot+Prs+ConNeg": f["Pot+ConNeg"] }[tag];
    // Kielteinen imperatiivi kaikissa persoonissa (käyttäjä 06.12.): älä näy, älköön näkykö, älkäämme / älkää / älkööt
    // näkykö; -kO-muoto 3. persoonan imperatiivista (näkyköön -> näkykö, olkoon -> olko). Yks. 1. persoonaa suomessa ei ole.
    if (tag === "Imprt+ConNeg") {
      if (person === "Sg2") return f["Prs+ConNeg"] ? `älä ${f["Prs+ConNeg"]}` : null;
      // Kielteiselle yks. 1. persoonalle (allon) ei ole varmaa vastinetta: "älä anna minun" tarkoittaisi muuta (Giellatekno:
      // 1. persoonan imperatiivi = kehotus / ehdotus; allon-muodolle ei käännöstä), joten vain selitys
      if (person === "Sg1") return "Ei saatavilla suomeksi";
      const ko = f["Imprt+Sg3"] && /(oo|öö)n$/.test(f["Imprt+Sg3"]) ? f["Imprt+Sg3"].replace(/(o|ö)\1n$/, "$1") : null;
      const aux = { Sg3: "älköön", Du1: "älkäämme", Du2: "älkää", Du3: "älkööt", Pl1: "älkäämme", Pl2: "älkää", Pl3: "älkööt" }[person];
      return ko && aux ? `${aux} ${ko}${person.startsWith("Du") ? " (2)" : ""}` : null;
    }
    // Persoonaton: minun ei täydy, meidän ei täytynyt (yksikön partisiippi)
    if (FIN_IMPERSONAL.has(f.__word) && FIN_GEN_PRONOUNS[person]) {
      const m1 = { "Ind+Prs+ConNeg": f["Prs+ConNeg"], "Ind+Prt+ConNeg": f.PrfPrc, "Cond+Prs+ConNeg": f["Cond+ConNeg"], "Pot+Prs+ConNeg": f["Pot+ConNeg"] }[tag];
      return m1 && `${FIN_GEN_PRONOUNS[person]} ei ${m1}`;
    }
    return main && `${who} ${aux} ${main}`;
  }
  const who = NOB_PRONOUNS[person];
  switch (tag) {
    case "Ind+Prs+ConNeg": return f.Prs && `${who} ${f.Prs} ikke`;
    case "Ind+Prt+ConNeg": return f.Prt && `${who} ${f.Prt} ikke`;
    case "Cond+Prs+ConNeg": return f.Inf && `${who} ville ikke ${f.Inf}`;
    case "Pot+Prs+ConNeg": return f.Prs && `${who} ${f.Prs} kanskje ikke`;
    case "Imprt+ConNeg":
      if (!f.Imp || !["Sg2", "Du2", "Pl2"].includes(person)) return null;
      return `ikke ${f.Imp}!${person === "Du2" ? " (2)" : ""}`;
  }
  return null;
}

// Verbitaulukko allekkain kapealla näytöllä; taulukko piirretään uudelleen, kun leveys ylittää rajan (kääntö)
const NARROW_TABLE = matchMedia("(max-width: 560px)");
NARROW_TABLE.addEventListener?.("change", () => { if (state.word && state.word.pos?.toUpperCase() === "V") renderTable(); });
// Sijoissa taipumattoman sanan monikon sana (indecl_plural, taipumattomat.py: ollu -> ollugat)
function indeclPlural(w) {
  try { return all("SELECT word FROM indecl_plural WHERE word_id = ? LIMIT 1", [w.id])[0]?.word || ""; } catch (e) { return ""; }
}
function renderTable() {
  const w = state.word;
  const pos = w.pos.toUpperCase();
  const p = state.paradigm;
  const showGrade = settings.showGrade;
  const legend = showGrade && state.grades.size;

  // Adjektiivi, jonka kaikki asut ovat perusmuotoja (taipumattomat.tsv karsi GiellaLT:n sijamuodot: ollu, olu)
  const baseSet = new Set((p.get("Sg+Nom") || []).map(fold));
  const indeclA = pos === "A" && baseSet.size > 0 && [...p].filter(([k]) => !/\+Px/.test(k)).every(([, fs]) => fs.every((f) => baseSet.has(fold(f))));
  const pairs = (...tags) => {
    const out = [], seen = new Set();
    for (const tag of tags) for (const v of p.get(tag) || []) if (!seen.has(v)) { seen.add(v); out.push([tag, v]); }
    return out;
  };
  // Persoonapronominien muodot on tarkistettu, joten ne näkyvät aina; muiden sanojen konekäännökset kokeellisella kytkimellä
  const translate = settings.exp.tableTr || (w.subtype === "Pers" && PERS_PRONOUNS[w.sme_lemma]) ? formTranslator(w) : null;
  // Muotosolu: pronomini harmaana, muodot asteen värillä; napautus ääntää muodon
  // Liitepartikkeli (state.tableClitic): muoto + liite; -go:lla verbi ensin (oaččungo mun?, ingo mun oaččo?)
  // Ei liitteitä (GiellaLT-generaattori, tarkistus 2026-11-28): kysymys-, relatiivi- ja refleksiivipronominit, indefiniitit
  // (vain -ge muuttuneella vartalolla: mihkkige), lyhenteet ja isoin kirjaimin, viivalla tai numerolla kirjoitetut sanat
  const noClitics = ["Interr", "Rel", "Refl", "Indef", "ABBR"].includes(w.subtype) || /^[A-ZÁČĐŊŠŦŽ]{2,}$/.test(w.sme_lemma || "") || /[-\d. ]/.test(w.sme_lemma || "")
    || ["beannot", "dahtanaga", "miijai", "giinai", "iešgiijai"].includes(w.sme_lemma);  // monisanaiset, lyhenteet (milj.) ja sanat, joihin analysaattori ei hyväksy liitettä
  const clitics = noClitics ? [] : (w.pos || "").toUpperCase() === "V" ? TABLE_CLITICS : TABLE_CLITICS.filter((c) => c !== "son" && !(c === "han" && /^[ao]kta$/.test(w.sme_lemma)));  // *oktahan: ei analysaattorissa eikä korpuksessa
  const cl = clitics.includes(state.tableClitic) ? state.tableClitic : "";
  // -son kysymyksessä on aina -go + -son (SIKOR: Leagoson?, sáhttágoson, eatgoson; pelkkää verbi + -son ei esiinny):
  // muoto ja siru -goson (oasttángoson mun? = ostankohan minä?), suomeksi -kohan
  const sfx = cl === "son" ? "goson" : cl;
  const hit = state.clitic ? fold(state.clitic.stem) : null;
  const cell = (items, prefix = "", trTags = null, neg = null) => {
    if (!items.length) return `<td class="pron">-</td>`;
    let pre = prefix, post = "";
    if (cl) {
      const imprt = items.some(([tag]) => tag.startsWith("Imprt") && tag !== "Imprt+Sg2");
      if (imprt || (neg && cl === "nai")) return `<td class="pron">–</td>`;
      if (neg && prefix) {
        // "mun in" (leveä taulukko) tai pelkkä "in" (kapea: pronomini riviotsikkona)
        const ws = prefix.split(" "), pron = ws.length > 1 ? ws[0] : "", aux = ws.length > 1 ? ws.slice(1).join(" ") : ws[0];
        // -go ja -son ovat kysymysliitteitä: verbi ensin (ingo mun oaččo?, inson mun oaččo?)
        // -han tulee lauseen ensimmäiseen sanaan (inhan mun mana; käyttäjän opettaja 2026-12-02, korpus: inhan mun 8, mun inhan 0)
        const q = cl === "go" || cl === "son";
        pre = q || cl === "han" ? `${aux}${sfx}${pron ? " " + pron : ""}` : `${pron ? pron + " " : ""}${aux}${sfx}`;
        if (q) post = "?";
      } else if (prefix && (cl === "go" || cl === "son" || cl === "han")) { pre = ""; post = ` ${prefix}${cl === "han" ? "" : "?"}`; }
    }
    const forms = items.map(([tag, v]) => {
      const g = showGrade ? state.grades.get(tag + "|" + v) : null;
      const cls = g === "GD" ? "gd" : g === "HD" ? "hd" : "";
      const shown = cl && !neg ? v + sfx : v;
      const speak = ((pre ? pre + " " : "") + shown + post).replace(/\?$/, "");
      const mark = cl && !neg && hit && fold(v) === hit ? " cl-hit" : "";
      const al = state.allegro?.has(tag + "|" + v) ? ` <abbr class="allegro-tag" title="${esc(t("allegroForm"))}">${esc(t("allegroShort"))}</abbr>` : "";
      return `<span class="form ${cls}${mark}" tabindex="0" role="button" data-speak="${esc(speak)}" title="${esc(t("listenTo", speak))}">${esc(shown)}</span>${al}`;
    // Kauttaviiva kiinni edelliseen muotoon (sitova välilyönti): rivi katkeaa vasta sen jälkeen, eikä yksinäinen "/"
    // jää omalle rivilleen kapealla näytöllä (nuorraláganiin / nuorralágániin, Kom)
    }).join('<span class="sep">\u00a0/ </span>');
    let tr = translate ? translate(trTags || items.map(([tag]) => tag), neg) : "";
    // Liite valittuna: suomennokseen sama liite; norjassa ja englannissa vastinetta ei ole, joten suomennos piiloon
    // Imperatiiviin suomessa ei voi lisätä -ko-liitettä (oleko, lueko): imperatiivin suomennos piiloon, kun liite on valittu
    if (cl && tr) tr = settings.lang === "fin" && !items.some(([tag]) => tag.startsWith("Imprt")) ? finTableClitic(tr, cl, pos === "V", translate.back ?? null, translate.word || "") : "";
    return `<td>${pre ? `<span class="pron">${esc(pre)}</span> ` : ""}${forms}${post ? `<span class="pron">${esc(post)}</span>` : ""}${tr ? `<span class="form-tr">${tr.split(" / ").map(esc).join("<br>")}</span>` : ""}</td>`;
  };
  const label = (t) => `<td class="label">${esc(t)}</td>`;
  const section = (...cells) => `<tr class="section">${cells.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`;
  // Verbitaulukko ryhmiteltynä: yksikkö, duaali ja monikko omiin pyöristettyihin laatikoihinsa, pääosioiden väliin pieni rako
  const gap = (cls) => `<tr class="gap ${cls}" aria-hidden="true"><td colspan="5"></td></tr>`;
  const verbSection = (first, ...cells) => (first ? "" : gap("gap-sec")) + section(...cells) + gap("gap-after");
  const personRows = (rowFn) => PERSONS.map((pp, i) => {
    const cls = pp.endsWith("1") ? "g-first" : pp.endsWith("3") ? "g-last" : "";
    return `<tr${cls ? ` class="${cls}"` : ""}>${rowFn(pp)}</tr>` + (pp.endsWith("3") && i < PERSONS.length - 1 ? gap("") : "");
  }).join("");

  let html = "";
  // Kieltoverbi (ii, eai, ean …): generaattori ei taivuta sitä, joten persoonamuodot omasta taulukosta (käyttäjätesti
  // 2026-11-30: kortilla oli vain "ei taivutusmuotoja" ja heti perään "Napauta muotoa")
  const negVerb = !p.size && pos === "V" && Object.values(NEG_AUX).includes(w.sme_lemma);
  if (negVerb) {
    const f = (x) => `<span class="form" tabindex="0" role="button" data-speak="${esc(x)}" title="${esc(t("listenTo", x))}">${esc(x)}</span>`;
    html = `<div class="table-wrap"><table class="paradigm"><thead><tr><th></th><th>${esc(t("indicative"))}</th><th>${esc(t("imperative"))}</th></tr></thead><tbody>` +
      PERSONS.map((pp) => `<tr><th>${esc(PRONOUNS[pp])}</th><td>${f(NEG_AUX[pp])}</td><td>${f(NEG_AUX_IMPRT[pp])}</td></tr>`).join("") + `</tbody></table></div>`;
  } else if (!p.size && !UNINFLECTED_POS.includes(pos)) {
    html = `<p class="muted">${esc(t("noForms"))}</p>`;
  } else if (pos === "V" && NARROW_TABLE.matches) {
    // Kapea näyttö (käyttäjä 2026-11-25: preteritin sarakkeet jäivät näytön ulkopuolelle): aikamuodot allekkain,
    // kolme saraketta (persoona, myönteinen, kielteinen)
    // Pronomini riviotsikkona (käyttäjä 2026-11-28: taulukko oli puhelimessa liian leveä, "mun in / oaččo" rivitti):
    // myönteinen pelkkä muoto, kielteinen kieltoverbi + muoto. -go:lla kysymys verbi edellä (oaččungo mun?), otsikko tyhjä.
    // Osion otsikko koko rivin levyisenä ("Indikatiivi · preesens"), jottei pitkä otsikko levennä pronominisaraketta
    const wideSection = (first, title, sub) => (first ? "" : gap("gap-sec")) +
      `<tr class="section"><td colspan="3">${esc([title, sub].filter(Boolean).join(" · "))}</td></tr>` + gap("gap-after");
    const block = (first, title, sub, aff, neg, prn = true) => wideSection(first, title, sub) + personRows((pp) => {
      const pr = prn ? PRONOUNS[pp] : "", goQ = prn && (cl === "go" || cl === "son" || cl === "han");
      return `${prn ? `<td class="label pron-label" title="${esc(pp)}">${goQ ? "" : esc(pr)}</td>` : label(pp)}` +
        `${cell(pairs(aff(pp)), goQ ? pr : "")}${cell(pairs(neg), prn ? (goQ ? `${pr} ${NEG_AUX[pp]}` : NEG_AUX[pp]) : NEG_AUX_IMPRT[pp], null, pp)}`;
    });
    let rows = block(true, t("indicative"), t("present"), (pp) => `Ind+Prs+${pp}`, "Ind+Prs+ConNeg");
    rows += block(false, "", t("preterite"), (pp) => `Ind+Prt+${pp}`, "Ind+Prt+ConNeg");
    rows += block(false, "", t("conditional"), (pp) => `Cond+Prs+${pp}`, "Cond+Prs+ConNeg");
    rows += block(false, "", t("potential"), (pp) => `Pot+Prs+${pp}`, "Pot+Prs+ConNeg");
    rows += block(false, "", t("imperative"), (pp) => `Imprt+${pp}`, "Imprt+ConNeg", false);
    let nf = section(t("nonFinite"), "");
    VERB_NONFINITE_TAGS.forEach((tag, i) => { nf += `<tr>${label(t("nonFiniteRows")[i])}${cell(pairs(tag))}</tr>`; });
    html = table(["", t("affirmative"), t("negative")], rows, "grouped" + (cl ? " cl-on" : "")) + table(null, nf);
  } else if (pos === "V") {
    let rows = verbSection(true, t("indicative"), t("present"), "", t("preterite"), "");
    rows += personRows((pp) => {
      const pr = PRONOUNS[pp];
      return `${label(pp)}${cell(pairs(`Ind+Prs+${pp}`), pr)}${cell(pairs("Ind+Prs+ConNeg"), `${pr} ${NEG_AUX[pp]}`, null, pp)}` +
             `${cell(pairs(`Ind+Prt+${pp}`), pr)}${cell(pairs("Ind+Prt+ConNeg"), `${pr} ${NEG_AUX[pp]}`, null, pp)}`;
    });
    rows += verbSection(false, "", t("conditional"), "", t("potential"), "");
    rows += personRows((pp) => {
      const pr = PRONOUNS[pp];
      return `${label(pp)}${cell(pairs(`Cond+Prs+${pp}`), pr)}${cell(pairs("Cond+Prs+ConNeg"), `${pr} ${NEG_AUX[pp]}`, null, pp)}` +
             `${cell(pairs(`Pot+Prs+${pp}`), pr)}${cell(pairs("Pot+Prs+ConNeg"), `${pr} ${NEG_AUX[pp]}`, null, pp)}`;
    });
    rows += verbSection(false, "", t("imperative"), "", "", "");
    rows += personRows((pp) => `${label(pp)}${cell(pairs(`Imprt+${pp}`))}${cell(pairs("Imprt+ConNeg"), NEG_AUX_IMPRT[pp], null, pp)}<td></td><td></td>`);
    let nf = section(t("nonFinite"), "");
    VERB_NONFINITE_TAGS.forEach((tag, i) => { nf += `<tr>${label(t("nonFiniteRows")[i])}${cell(pairs(tag))}</tr>`; });
    html = table(["", t("affirmative"), t("negative"), t("affirmative"), t("negative")], rows, "grouped") + table(null, nf);
  } else if (indeclA) {
    // Sijoissa taipumaton (taipumattomat.tsv: ollu, olu): perusmuoto liitteineen ja monikon sana (ollugat)
    const pl = indeclPlural(w);
    html = table(["", t("baseForm")], `<tr>${label(t("uninflected"))}${cell(pairs("Sg+Nom"))}</tr>` +
      (pl ? `<tr>${label(t("indeclPlural"))}<td><a class="base-link" lang="se" href="#/sana/${encodeURIComponent(pl)}">${esc(pl)}</a></td></tr>` : ""));
  } else if (UNINFLECTED_POS.includes(pos)) {
    html = table(["", t("baseForm")], `<tr>${label(t("uninflected"))}${cell([["", w.sme_lemma]])}</tr>`);
  } else if (!p.has("Sg+Nom") && !p.has("Pl+Nom") && p.has("Nom")) {
    // Persoona- ja refleksiivipronominit: luku ja persoona kuuluvat jo perusmuotoon
    let rows = "";
    for (const [name, cases] of [...CASE_ROWS, ["Ess", ["Ess"]]]) rows += `<tr>${label(name)}${cell(pairs(...cases), "", cases)}</tr>`;
    html = table([t("caseCol"), t("formCol")], rows);
  } else {
    // ol. = ovttaidlohku (yksikkö), ml. = máŋggaidlohku (monikko)
    let rows = p.has("Attr") ? `<tr>${label("Attr")}${cell(pairs("Attr"))}<td></td></tr>` : "";
    for (const [name, cases] of CASE_ROWS) {
      const sg = cases.map((c) => "Sg+" + c), pl = cases.map((c) => "Pl+" + c);
      rows += `<tr>${label(name)}${cell(pairs(...sg), "", sg)}${cell(pairs(...pl), "", pl)}</tr>`;
    }
    rows += `<tr>${label("Ess")}${cell(pairs("Ess"))}<td></td></tr>`;
    if (pos === "A" && [...p.keys()].some((t) => t.startsWith("Comp") || t.startsWith("Superl"))) {
      rows += section(t("comparison"), t("predicative"), t("attributive"));
      rows += `<tr>${label(t("comparative"))}${cell(pairs("Comp+Sg+Nom"))}${cell(pairs("Comp+Attr"))}</tr>`;
      rows += `<tr>${label(t("superlative"))}${cell(pairs("Superl+Sg+Nom"))}${cell(pairs("Superl+Attr"))}</tr>`;
    }
    html = table([t("caseCol"), t("singular"), t("plural")], rows);
  }

  // Kysymys- ja korostusliitteet aina näkyvissä taivutuvalle sanalle (käyttäjä 2026-11-28): ilman liitettä ensin, haun
  // liite valittuna ja "Hakemasi ožžogo = ožžo + -go". -son vain verbeille (SIKOR: substantiiveissa ja adjektiiveissa ei käytössä).
  const clList = clitics;
  const clTop = !!(cl && state.clitic && state.clitic.clitics.includes(cl));
  const chips = !p.size || UNINFLECTED_POS.includes(pos) || !clitics.length ? "" :
    `<div class="cl-box" role="group" aria-label="${esc(t("cliticChips"))}"><div class="cl-title">${esc(t("cliticChips"))}</div>` +
    (cl && state.clitic && state.clitic.clitics.includes(cl) ? `<div class="cl-mean">${esc(t("cliticSearched", state.query, state.clitic.stem, state.clitic.clitics.join(" + -")))}</div>` : "") +
    `<div class="cl-chips">` +
    ["", ...clList].map((c) => `<button type="button" class="cl-chip${c === cl ? " on" : ""}" data-cl="${c}" aria-pressed="${c === cl}">${c ? "-" + (c === "son" ? "goson" : c) : esc(t("cliticNone"))}</button>`).join("") +
    `</div><div class="cl-mean">${cl ? `-${esc(sfx)}: ${esc(t("cliticMeaning")[cl] || "")}${(cl === "go" || cl === "son") && pos === "V" ? " · " + esc(t("cliticGoOrder")) : cl === "han" && pos === "V" ? " · " + esc(t("cliticHanOrder")) : ""}` : esc(t("cliticPick"))}</div></div>`;
  // Omistusliitteet ja vertailuasteiden sijamuodot (1.3.0, satni-px.db): kokoon taitetut osiot taulukon alla.
  // Persoonasirut kuten liitepartikkeleissa; haettu omistusliitemuoto avaa osion oikealla persoonalla ja korostaa muodon.
  const pxOf = (tag) => (tag.match(/\+(Px(?:Sg|Du|Pl)[123])$/) || [])[1];
  const hasPx = !indeclA && [...p.keys()].some((k) => pxOf(k));
  const q0 = fold(state.clitic ? state.clitic.stem : searchedWord());
  let pxHit = null;
  for (const [tag, fs] of p) if (pxOf(tag) && fs.some((f) => fold(f) === q0)) { pxHit = tag; break; }
  if (pxHit && state.pxHitKey !== w.id + "|" + q0) {
    state.pxHitKey = w.id + "|" + q0;
    state.tablePx = pxOf(pxHit);
    state.tablePxDeg = pxHit.startsWith("Comp+") ? "Comp" : pxHit.startsWith("Superl+") ? "Superl" : "";
    state.pxOpen = true;
  }
  let pxHtml = "";
  if (hasPx && pos === "V") {
    const rows = PERSONS.map((pp) => `<tr><td class="label pron-label" title="${esc(pp)}">${esc(PRONOUNS[pp])}</td>${cell(pairs(`Ger+Px${pp}`), "", [`Ger+Px${pp}`])}</tr>`).join("");
    const gprev = ["Sg1", "Sg2", "Sg3"].map((pp) => (p.get(`Ger+Px${pp}`) || [])[0]).filter(Boolean).join(", ");
    const nGer = PERSONS.reduce((n, pp) => n + (p.get(`Ger+Px${pp}`) || []).length, 0);
    pxHtml = `<details id="px-box" class="px-box"${state.pxOpen ? " open" : ""}><summary><span class="cl-title">${esc(t("pxGerTitle"))}</span>` +
      `<span class="px-sum">${gprev ? `${esc(gprev)} … · ` : ""}${esc(t("formsCount", nGer))}</span></summary>` +
      `<div class="cl-mean">${esc(t("pxGerHint"))}</div>${table(null, rows)}</details>`;
  } else if (hasPx) {
    const px = /^Px(Sg|Du|Pl)[123]$/.test(state.tablePx || "") ? state.tablePx : "PxSg1";
    const degs = pos === "A" ? ["", "Comp", "Superl"].filter((d) => !d || p.has(`${d}+Sg+Gen+${px}`)) : [""];
    const deg = degs.includes(state.tablePxDeg) ? state.tablePxDeg : "";
    const d = deg ? deg + "+" : "";
    let rows = "";
    for (const [name, cases] of CASE_ROWS) {
      const sg = cases.map((c) => `${d}Sg+${c}+${px}`), pl = cases.map((c) => `${d}Pl+${c}+${px}`);
      rows += `<tr>${label(name)}${cell(pairs(...sg), "", sg)}${cell(pairs(...pl), "", pl)}</tr>`;
    }
    rows += `<tr>${label("Ess")}${cell(pairs(`${d}Ess+${px}`), "", [`${d}Ess+${px}`])}<td></td></tr>`;
    const personChips = PERSONS.map((pp) => `<button type="button" class="cl-chip px-chip${"Px" + pp === px ? " on" : ""}" data-px="Px${pp}" aria-pressed="${"Px" + pp === px}">${esc(PRONOUNS[pp])}</button>`).join("");
    const degChips = degs.length < 2 ? "" : `<div class="cl-chips">` + degs.map((g) => `<button type="button" class="cl-chip px-chip${g === deg ? " on" : ""}" data-deg="${g}" aria-pressed="${g === deg}">${esc((g ? t(g === "Comp" ? "comparative" : "superlative") : t("pxPositive")).toLowerCase())}</button>`).join("") + `</div>`;
    // Otsikossa muotojen määrä ja esimerkit (eadnán, eadnát, eadnis …), jotta sisältö näkyy avaamatta
    const pxTags = [...p.keys()].filter((k) => pxOf(k));
    const preview = ["PxSg1", "PxSg2", "PxSg3"].map((x) => (p.get(`Sg+Nom+${x}`) || [])[0]).filter(Boolean).join(", ");
    const nPx = pxTags.reduce((n, k) => n + p.get(k).length, 0);
    pxHtml = `<details id="px-box" class="px-box"${state.pxOpen ? " open" : ""}><summary><span class="cl-title">${esc(t("pxTitle"))}</span>` +
      `<span class="px-sum">${preview ? `${esc(preview)} … · ` : ""}${esc(t("formsCount", nPx))}</span></summary>` +
      `<div class="cl-mean">${esc(t("pxHint"))}</div><div class="cl-chips" role="group" aria-label="${esc(t("pxTitle"))}">${personChips}</div>${degChips}` +
      table([t("caseCol"), t("singular"), t("plural")], rows) + `</details>`;
  }
  // Adjektiivin vertailu- ja yliaste kaikissa sijamuodoissa (taulukossa muuten vain nominatiivi ja attribuutti)
  let cmpHtml = "";
  if (pos === "A" && p.has("Comp+Sg+Gen")) {
    let rows = "";
    for (const deg of ["Comp", "Superl"]) {
      if (!p.has(`${deg}+Sg+Gen`)) continue;
      rows += section(t(deg === "Comp" ? "comparative" : "superlative"), t("singular"), t("plural"));
      for (const [name, cases] of CASE_ROWS) {
        const sg = cases.map((c) => `${deg}+Sg+${c}`), pl = cases.map((c) => `${deg}+Pl+${c}`);
        rows += `<tr>${label(name)}${cell(pairs(...sg), "", sg)}${cell(pairs(...pl), "", pl)}</tr>`;
      }
      rows += `<tr>${label("Ess")}${cell(pairs(`${deg}+Ess`), "", [`${deg}+Ess`])}<td></td></tr>`;
    }
    const cprev = ["Comp+Sg+Loc", "Superl+Sg+Loc"].map((k) => (p.get(k) || [])[0]).filter(Boolean).join(", ");
    cmpHtml = `<details id="cmp-box" class="px-box cmp-box"${state.cmpOpen ? " open" : ""}><summary><span class="cl-title">${esc(t("cmpCasesTitle"))}</span>` +
      `${cprev ? `<span class="px-sum">${esc(cprev)} …</span>` : ""}</summary>${table(null, rows)}</details>`;
  }
  $("panel-table").innerHTML =
    // Liitevalitsin taulukon alle (QoL 3, 11.12.: työnsi taulukon näytön alle); yläpuolelle vain, kun haettu sana oli
    // liitepartikkelin kanssa (ožžogo), jolloin selitys kuuluu heti näkyviin
    (legend ? `<p class="legend">${t("gradeLegend")}</p>` : "") + (clTop ? chips : "") +
    html + (clTop ? "" : chips) + pxHtml + cmpHtml + (settings.exp.tableTr && (html + pxHtml + cmpHtml).includes("form-tr") ? `<p class="hint form-tr-note">${esc(t("tableTrNote"))}</p>` : "") +
    (!p.size && !negVerb ? "" : `<p class="hint">${esc(t("tapHint"))}</p>`);
  boxTables($("panel-table"));
  // Saamen muodot saamena ruudunlukijalle (QoL 3, 11.12.)
  for (const el of $("panel-table").querySelectorAll(".form")) el.lang = "se";
  collapsibleSections($("panel-table"));
  for (const det of $("panel-table").querySelectorAll("details.px-box")) {
    det.addEventListener("toggle", () => { if (det.classList.contains("cmp-box")) state.cmpOpen = det.open; else state.pxOpen = det.open; });
  }
  // Haettu omistusliitemuoto korostettuna
  if (pxHit) for (const el of $("panel-table").querySelectorAll(".px-box:not(.cmp-box) .form")) if (fold(el.textContent) === q0) el.classList.add("cl-hit");
}

// Taulukon osiot (Indikatiivi · preesens, Konditionaali, Vertailumuodot …) kokoon taitettaviksi (käyttäjä 2026-11-29):
// otsikkorivin lopussa ›, napautus piilottaa osion rivit seuraavaan otsikkoon asti. Tila muistetaan istunnon ajan
// otsikon tekstin mukaan (sama osio pysyy kiinni sanasta toiseen).
const collapsedSections = new Set();
function collapsibleSections(root) {
  for (const tbl of root.querySelectorAll("table.paradigm")) {
    const rows = [...tbl.tBodies[0]?.rows || []];
    const secs = rows.filter((r) => r.classList.contains("section"));
    if (!secs.length) continue;
    for (const sec of secs) {
      const key = sec.textContent.replace(/\s+/g, " ").trim();
      if (!key) continue;
      const body = [];
      for (let r = sec.nextElementSibling; r && !r.classList.contains("section"); r = r.nextElementSibling) {
        if (r.classList.contains("gap-sec") && (!r.nextElementSibling || r.nextElementSibling.classList.contains("section"))) break;
        body.push(r);
      }
      if (!body.some((r) => !r.classList.contains("gap"))) continue;
      sec.classList.add("sec-toggle");
      sec.tabIndex = 0;
      sec.setAttribute("role", "button");
      const last = sec.cells[sec.cells.length - 1];
      last.insertAdjacentHTML("beforeend", '<span class="sec-chev" aria-hidden="true">›</span>');
      const apply = () => {
        const closed = collapsedSections.has(key);
        sec.setAttribute("aria-expanded", String(!closed));
        sec.classList.toggle("closed", closed);
        for (const r of body) r.hidden = closed;
      };
      const toggle = () => { if (collapsedSections.has(key)) collapsedSections.delete(key); else collapsedSections.add(key); apply(); };
      sec.addEventListener("click", (e) => { e.stopPropagation(); toggle(); });
      sec.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
      apply();
    }
  }
}

// Muut taulukot (sijamuodot, vertailumuodot, nominaalimuodot) samaan tyyliin kuin verbitaulukko: jokainen otsikkojen
// välinen riviryhmä omaksi pyöristetyksi laatikokseen, ja otsikkoriville rako ennen ja jälkeen.
function boxTables(root) {
  for (const tbl of root.querySelectorAll("table.paradigm:not(.grouped)")) {
    tbl.classList.add("grouped", "boxed");
    const rows = [...tbl.tBodies[0].rows];
    const cols = Math.max(...rows.map((r) => r.cells.length), tbl.tHead ? tbl.tHead.rows[0].cells.length : 0);
    const gap = (cls) => { const g = document.createElement("tr"); g.className = "gap " + cls; g.setAttribute("aria-hidden", "true");
      g.innerHTML = `<td colspan="${cols}"></td>`; return g; };
    rows.forEach((tr, i) => {
      if (tr.classList.contains("section")) {
        if (i > 0) tr.before(gap("gap-sec"));
        tr.after(gap("gap-after"));
        return;
      }
      if (!rows[i - 1] || rows[i - 1].classList.contains("section")) tr.classList.add("g-first");
      if (!rows[i + 1] || rows[i + 1].classList.contains("section")) tr.classList.add("g-last");
    });
  }
}

function table(headers, rows, cls = "") {
  const head = headers ? `<thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>` : "";
  return `<div class="table-wrap"><table class="paradigm${cls ? " " + cls : ""}">${head}<tbody>${rows}</tbody></table></div>`;
}

function meaningHtml(m, numbered) {
  const tags = splitList(m.labels).map((l) => `<span class="tag">${esc(l)}</span>`).join("") +
    (m.geo || "").split(",").filter(Boolean).map((g) => `<span class="tag">${esc(t("usedIn", t("geo")[g] || g, g))}</span>`).join("");
  let html = `<div class="meaning"><div class="head">${numbered ? `<span class="nr">${m.nr}.</span>` : ""}` +
    `${labelledList(m.translations, m.lang)}${window.omTrSayBtn ? window.omTrSayBtn(m.lang, m.translations) : ""}${m.explanations ? ` <span class="expl">(${esc(m.explanations)})</span>` : ""}` +
    `${m.restrictions ? ` <span class="restr">– ${esc(m.restrictions)}</span>` : ""}${tags}</div>`;
  for (const ex of m.examples) {
    html += `<div class="example"><span class="sme">${esc(ex.sme)}</span>` +
      (ex.translation ? `<span class="fin">${esc(ex.translation)}</span>` : `<span class="missing">${esc(t("noExampleTranslation"))}</span>`) +
      (ex.source ? `<span class="muted small">(${esc(ex.source)})</span>` : "") + `</div>`;
  }
  return html + `</div>`;
}

function renderMeanings(meanings) {
  const w = state.word;
  let html = `<h2 style="margin-top:0">${esc(w.sme_lemma)} <span class="muted small"><i>${esc(wordClassLabel(w.pos))}</i></span></h2>`;
  if (w.notes) html += `<p class="muted small"><i>${esc(w.notes)}</i></p>`;
  // Kielittäin, valittu kieli ensin; otsikko, jos kieliä on useampi tai ainoa kieli ei ole valittu kieli
  const groups = meaningsByLanguage(meanings);
  for (const [lang, ms] of groups) {
    if (groups.length > 1 || lang !== settings.lang) html += `<h3 class="lang-head">${esc(t("langIn")[lang])}</h3>`;
    html += ms.map((m) => meaningHtml(m, ms.length > 1)).join("");
    if (lang === "fin" && state.alsoFin) {
      html += `<div class="meaning also-meanings" lang="fi"><span class="muted" title="${esc(t("alsoFinSource"))}">${esc(t("alsoFin"))}</span> ${esc(state.alsoFin)}</div>`;
    }
  }
  // Valmiiden sanastojen käsin tarkistettu käännös, jos sitä ei ole sanakirjan merkityksissä (February: sanakirjassa vain
  // "the second of the old names of the months")
  const fromLists = (buildListIndex()?.byId.get(w.id) || {})[settings.lang] || [];
  const shown = fold(meanings.map((m) => m.translations || "").join(" | "));
  const extra = fromLists.filter((x) => !shown.includes(fold(x)));
  if (extra.length) html += `<div class="meaning also-meanings"><span class="muted" title="${esc(t("inListsSource"))}">${esc(t("inLists"))}</span> ${esc(extra.join(", "))}${window.omTrSayBtn ? window.omTrSayBtn(settings.lang, extra.join(", ")) : ""}</div>`;
  // Sukulaissanat (Álgu): kielittäin, inari ja koltta ensin. Ei käännös: sama alkuperä, merkitys voi poiketa.
  const rel = state.related || [];
  if (rel.length) {
    const by = new Map();
    for (const r of rel) by.set(r.lang, [...(by.get(r.lang) || []), r.word]);
    html += `<h3 class="lang-head">${esc(t("relatedSami"))}</h3><div class="meaning related-sami">` +
      ["smn", "sms", "smj", "sma"].filter((l) => by.has(l)).map((l) =>
        `<div><span class="muted">${esc(t("langName")[l])}:</span> <span lang="${l}">${esc(by.get(l).join(", "))}</span></div>`).join("") +
      `<div class="muted small">${esc(t("relatedNote"))}</div></div>`;
  }
  if (!meanings.length && !rel.length) html += `<p class="muted">${esc(t("noMeanings"))}</p>`;
  $("panel-meanings").innerHTML = html;
  // Välilehti ilman lukumäärää ja piiloon, kun näytettävää ei ole (käyttäjä 2026-11-25: tiiviimpi välilehtirivi)
  $("meanings-tab").textContent = t("tabMeanings");
  const empty = !meanings.length && !rel.length;
  $("meanings-tab").hidden = empty;
  if (empty && state.tab === "meanings") setTab("table");
}

function renderRaw() {
  // Kaikki muodot ryhmiteltyinä (1.3.0, käyttäjä 2026-11-29): tavalliset muodot, vertailuasteet sijamuodoissa ja
  // omistusliitteet persoonittain. Hyppysirut ryhmiin; tagin vieressä luettava nimi (describeTag).
  const row = (tag, forms, shownTag = tag) => `<div><span class="tag" title="${esc(tag)}">${esc(shownTag)}</span>` + forms.map((f) => {
    const g = settings.showGrade ? state.grades.get(tag + "|" + f) : null;
    const al = state.allegro?.has(tag + "|" + f) ? ` <abbr class="allegro-tag" title="${esc(t("allegroForm"))}">${esc(t("allegroShort"))}</abbr>` : "";
    return `<span class="form ${g === "GD" ? "gd" : g === "HD" ? "hd" : ""}" tabindex="0" role="button" data-speak="${esc(f)}">${esc(f)}</span>${g ? ` <span class="muted">${g}</span>` : ""}${al}`;
  }).join(", ") + `<span class="raw-desc">${esc(describeTag(shownTag))}</span></div>`;
  // Omistusliite- ja vertailumuodot taulukon järjestykseen (Sg ennen Pl; Nom, Gen, Acc, Ill, Loc, Com, Ess)
  const CASE_ORDER = ["Nom", "Gen", "Acc", "Ill", "Loc", "Com", "Ess"];
  const key = (tag) => { const ps = tag.split("+"); return (ps.includes("Pl") ? 10 : 0) + Math.max(0, CASE_ORDER.findIndex((c) => ps.includes(c))) + (ps[0] === "Comp" ? 50 : ps[0] === "Superl" ? 100 : 0); };
  const sorted = (list) => list.sort((a, b) => key(a[0]) - key(b[0]));
  const pxOf = (tag) => (tag.match(/\+(Px(?:Sg|Du|Pl)[123])$/) || [])[1];
  const plain = [], cmp = [], px = new Map();
  for (const [tag, forms] of state.paradigm) {
    const p = pxOf(tag);
    if (p) { if (!px.has(p)) px.set(p, []); px.get(p).push([tag, forms]); }
    else if (/^(Comp|Superl)\+(Sg|Pl|Ess)/.test(tag) && !/^(Comp|Superl)\+Sg\+Nom$/.test(tag)) cmp.push([tag, forms]);
    else plain.push([tag, forms]);
  }
  const count = (list) => list.reduce((n, [, fs]) => n + fs.length, 0);
  const groups = [["raw-plain", t("rawPlain"), plain.map(([tg, fs]) => row(tg, fs)).join(""), count(plain)]];
  if (cmp.length) groups.push(["raw-cmp", t("cmpCasesTitle"), sorted(cmp).map(([tg, fs]) => row(tg, fs)).join(""), count(cmp)]);
  if (px.size) {
    const W = t("tagWords");
    const html = PERSONS.filter((pp) => px.has("Px" + pp)).map((pp) => `<h4 class="raw-sub">${esc(PRONOUNS[pp])} · ${esc(W.px ? W.px(pp) : pp)}</h4>` +
      sorted(px.get("Px" + pp)).map(([tg, fs]) => row(tg, fs, tg.replace(/\+Px(Sg|Du|Pl)[123]$/, ""))).join("")).join("");
    groups.push(["raw-px", t("pxTitle"), html, [...px.values()].reduce((n, l) => n + count(l), 0)]);
  }
  const jump = groups.length > 1 ? `<div class="cl-chips raw-jump">` + groups.map(([id, title, , n]) =>
    `<button type="button" class="cl-chip" data-jump="${id}">${esc(title)} <span class="muted">${n}</span></button>`).join("") + `</div>` : "";
  const body = groups.map(([id, title, html]) => (groups.length > 1 ? `<h3 id="${id}" class="lang-head">${esc(title)}</h3>` : "") + `<div class="raw">${html}</div>`).join("");
  $("panel-raw").innerHTML = state.paradigm.size ? jump + body : `<div class="raw">${esc(state.word.sme_lemma)}</div>`;
}

// Sanaperhe (family, sanaperhe.py): pohjasana, yhdyssanan osat, johdokset, yhdyssanat ja saman pohjan johdokset.
// Vain analysaattorin varmat linkit sanakirjan hakusanojen välillä. Välilehti näkyy vain, kun sanalla on sukulaisia.
const FAMILY_SHOW = 12;
function familyOf(id) {
  const empty = { base: null, parts: [], derived: [], compounds: [], siblings: [] };
  if (!hasTable("family")) return empty;
  const col = (LANGUAGES[settings.lang] || {}).col || "finnish_translation";
  const sel = `d.id, d.sme_lemma, d.pos, d.${col} AS tr`;
  const up = all(`SELECT f.kind, f.nr, f.tag, ${sel} FROM family f JOIN dictionary d ON d.id = f.parent_id WHERE f.child_id = ? ORDER BY f.kind, f.nr`, [id]);
  const down = all(`SELECT f.kind, ${sel} FROM family f JOIN dictionary d ON d.id = f.child_id WHERE f.parent_id = ?
                    GROUP BY f.kind, d.id ORDER BY COALESCE(d.freq, 0) DESC, d.sme_lemma`, [id]);
  const base = up.find((r) => r.kind === "der") || null;
  const siblings = base ? all(`SELECT ${sel} FROM family f JOIN dictionary d ON d.id = f.child_id
                    WHERE f.parent_id = ? AND f.kind = 'der' AND f.child_id != ? ORDER BY COALESCE(d.freq, 0) DESC, d.sme_lemma LIMIT 30`, [base.id, id]) : [];
  return { base, parts: up.filter((r) => r.kind === "cmp"), derived: down.filter((r) => r.kind === "der"),
           compounds: down.filter((r) => r.kind === "cmp"), siblings };
}
function familyRow(r) {
  const tr = splitList(r.tr).slice(0, 3).join(", ");
  return `<a class="fam-row" href="#/sana/${encodeURIComponent(r.sme_lemma)}"><span class="fam-w">${esc(r.sme_lemma)}</span>` +
    `<span class="fam-t">${esc(tr)}</span></a>`;
}
function familyList(head, rows, key) {
  if (!rows.length) return "";
  const open = state.familyOpen && state.familyOpen.has(key);
  const shown = open ? rows : rows.slice(0, FAMILY_SHOW);
  return `<h3 class="lang-head">${esc(head)}${rows.length > FAMILY_SHOW ? ` (${rows.length})` : ""}</h3><div class="fam-list">` +
    shown.map(familyRow).join("") + `</div>` +
    (rows.length > shown.length ? `<button type="button" class="fam-more link-btn" data-fam="${key}">${esc(t("famShowAll", rows.length))}</button>` : "");
}
function renderFamily() {
  const w = state.word, f = state.family = familyOf(w.id);
  let html = "";
  if (f.base) html += familyList(t("famBase"), [f.base], "base");
  if (f.parts.length) {
    html += `<h3 class="lang-head">${esc(t("famParts"))}</h3><p class="fam-parts">` +
      f.parts.map((r) => `<a href="#/sana/${encodeURIComponent(r.sme_lemma)}">${esc(r.sme_lemma)}</a>`).join(" + ") + `</p>` +
      `<div class="fam-list">${f.parts.map(familyRow).join("")}</div>`;
  }
  html += familyList(t("famDerived"), f.derived, "der");
  html += familyList(t("famCompounds"), f.compounds, "cmp");
  html += familyList(t("famSiblings", f.base ? f.base.sme_lemma : ""), f.siblings, "sib");
  const any = html !== "";
  if (any) html += `<p class="muted small fam-note">${esc(t("famNote"))}</p>`;
  $("panel-family").innerHTML = html;
  $("family-tab").hidden = !any;
  if (!any && state.tab === "family") setTab("table");
  // Kortissa johdoksen pohjasana: "sanasta čakča – syksy" (myös kun käännös on; käännöksettömän sanan der_of-rivin tilalle).
  // Muuten yhdyssanan osat tai yhteenveto, joka avaa välilehden (välilehti voi olla kapealla näytöllä piilossa oikealla).
  // Yhteenveto ("Sanaperhe: 2 johdosta, 13 yhdyssanaa ›") kortin alareunassa virheilmoituksen vieressä (käyttäjä
  // 2026-11-25: tietorivillä se peitti pääsanamuodot); tietorivillä vain sanan oma rakenne (osat tai pohjasana).
  const line = $("der-of-line"), foot = $("fam-foot");
  foot.hidden = !(f.derived.length || f.compounds.length);
  // Pilleri "Sanasta muualla" -linkkien tyyliin: kuvake, nimi ja lukumäärät (käyttäjä 2026-11-25: pelkkä sininen teksti ei riittänyt)
  const [famName, famCounts] = t("famSum", f.derived.length, f.compounds.length).split(": ");
  foot.innerHTML = foot.hidden ? "" : `<span class="lp-mark">${ICON_FAMILY}</span><span class="fp-text"><b>${esc(famName)}</b>` +
    ` <span class="fp-count">${esc(famCounts || "")}</span></span><span class="lp-arrow">›</span>`;
  if (!f.base && f.parts.length) {
    line.innerHTML = `<span class="muted">${esc(t("famPartsLine"))}</span> ` +
      f.parts.map((r) => `<a href="#/sana/${encodeURIComponent(r.sme_lemma)}">${esc(r.sme_lemma)}</a>`).join(" + ");
    line.hidden = false;
  }
  if (f.base) {
    const tr = splitList(f.base.tr).slice(0, 3).join(", ");
    $("der-of-line").innerHTML = `<span class="muted">${esc(t("derFrom"))}</span> <a href="#/sana/${encodeURIComponent(f.base.sme_lemma)}">` +
      `${esc(f.base.sme_lemma)}</a>` + (tr ? ` <span class="muted">– ${esc(tr)}</span>` : "");
    $("der-of-line").hidden = false;
  }
}

const TABS = ["table", "grade", "meanings", "raw", "family"];
function setTab(tab) {
  closeFormPop();
  state.tab = tab;
  for (const b of $("tabs").children) { b.classList.toggle("active", b.dataset.tab === tab); b.setAttribute("aria-pressed", String(b.dataset.tab === tab)); }
  const act = $("tabs").querySelector(`[data-tab="${tab}"]`);
  // Valittu välilehti näkyviin vaakavierityksessä (vain välilehtirivi vierii, ei sivu)
  const bar = $("tabs");
  if (act && !bar.hidden && bar.scrollWidth > bar.clientWidth) {
    const a = act.getBoundingClientRect(), r = bar.getBoundingClientRect();
    if (a.right > r.right) bar.scrollLeft += a.right - r.right;
    else if (a.left < r.left) bar.scrollLeft -= r.left - a.left;
  }
  for (const t of TABS) $("panel-" + t).hidden = t !== tab;
  window.tabsHintUpdate?.();
}

// --- Ääntäminen: Divvunin puhesynteesi, välimuisti selaimen Cache Storagessa ---

const memoryCache = new Map();
const IS_DESKTOP = location.protocol === "satni:";
// Android-sovellus (android/) näyttää tiedostot APK:sta tällä osoitteella
const IS_ANDROID = location.hostname === "appassets.androidplatform.net";
// Joulupipo logossa (käyttäjä 10.12.): vain verkkosovelluksessa (ei Android- eikä työpöytäsovellus) koko joulukuun
// paikallista aikaa, tammikuussa pois; ?joulupipo pakottaa testiin
(() => {
  const d = new Date();
  if (IS_ANDROID || IS_DESKTOP || !(d.getMonth() === 11 || /[?&]joulupipo\b/.test(location.search))) return;
  const on = () => document.querySelectorAll(".brand-icon, .menu-logo, .about-logo").forEach((im) => { im.src = "icons/logo-hattu.svg"; im.classList.add("logo-hattu"); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", on); else on();
})();
// Selain soittaa äänen vain heti napautuksen jälkeen. Ääni haetaan ensin palvelimelta, ja jos haku kestää, selain
// ei enää laske soittoa napautukseksi ("not allowed by the user agent", erityisesti Safari). Siksi yhteinen soitin
// avataan jo napautuksessa lyhyellä hiljaisuudella, ja haettu ääni soitetaan samalla soittimella.
const ttsAudio = typeof Audio === "function" ? new Audio() : null;
const SILENCE = "data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==";
let ttsUnlocked = false;
function unlockTtsAudio() {
  if (!ttsAudio || ttsUnlocked) return;
  ttsAudio.src = SILENCE;
  ttsAudio.play().then(() => { ttsUnlocked = true; }).catch(() => {});
}

// Vain viimeksi napautettu ääni: uusi napautus pysäyttää soivan äänen ja peruu kesken olevan haun, jotta äänet eivät
// soi päällekkäin eivätkä peräkkäin sitä mukaa kuin haut valmistuvat.
let ttsRequest = null;
function startTtsRequest() {
  if (ttsRequest) ttsRequest.abort();
  ttsRequest = new AbortController();
  if (ttsAudio) ttsAudio.pause();
  return ttsRequest.signal;
}
// Kaikki soitto pois: kesken oleva haku perutaan ja soitin pysähtyy (sivun vaihto, takaisin-ele, sanastot)
function stopTts() {
  window.omTrStop?.();  // merkityksen ääni (omat.js) myös pois: ei päällekkäin eikä kortilta poistuttua (Windows-testi 18.12.)
  if (ttsRequest) ttsRequest.abort();
  if (ttsAudio) ttsAudio.pause();
  if (window.sanastoStopAudio) sanastoStopAudio();
}

async function playTtsBlob(blob) {
  const audio = ttsAudio || new Audio();
  if (audio.src.startsWith("blob:")) URL.revokeObjectURL(audio.src);
  audio.src = URL.createObjectURL(blob);
  await audio.play();
}

// Puhutun tekstin ääni (WAV): muistista, selaimen välimuistista tai Divvunin puhepalvelusta. Palauttaa null, jos haku
// peruttiin; verkkovirheessä heittää virheen, jonka viesti näytetään käyttäjälle.
// --- Tallennetut ääntämiset: kokoraja ja tyhjennys (2026-11-19) ---
// Cache Storage ei kerro, milloin sanaa viimeksi kuunneltiin, joten sen rinnalla on hakemisto localStoragessa:
// avain -> [viimeksi kuunneltu, koko tavuina]. Uuden sanan tallennuksen jälkeen, jos yhteiskoko ylittää rajan
// (settings.ttsLimitMb), pisimpään kuuntelematta olleet poistetaan. Työpöytäsovelluksessa sama tehdään Pythonissa (tts.py).
const TTS_INDEX = "satni-tts-index";  // vanha sijainti (localStorage, 2026-11-19 DEV): siirretään välimuistiin
const TTS_INDEX_KEY = "tts-meta/index";  // hakemisto samassa Cache Storagessa kuin äänet: ei localStoragen ~5 Mt:n rajaa,
                                         // joka on yhteinen asetusten, suosikkien ja historian kanssa
const TTS_LIMITS = [100, 250, 500, 1024, 2048];
const MEMORY_TTS_MAX = 60;  // istunnon muistissa pidettävät äänet (ennen rajaton)
let ttsIndex = null, ttsIndexLoad = null, ttsIndexTimer = null, ttsScanned = null, ttsPruning = null;
const ttsCacheOpen = () => caches.open("satni-tts");
function ttsIdxReady() {
  if (ttsIndex) return Promise.resolve(ttsIndex);
  if (!ttsIndexLoad) {
    ttsIndexLoad = (async () => {
      let idx = null;
      try { const hit = await (await ttsCacheOpen()).match(TTS_INDEX_KEY); if (hit) idx = await hit.json(); } catch (e) { /* ei hakemistoa */ }
      let legacy = false;
      if (!idx) { try { idx = JSON.parse(localStorage.getItem(TTS_INDEX) || "null"); legacy = !!idx; } catch (e) { /* ei vanhaa */ } }
      try { localStorage.removeItem(TTS_INDEX); } catch (e) { /* yksityinen tila */ }
      ttsIndex = idx && typeof idx === "object" ? idx : {};
      if (legacy) ttsIdxSave();  // vanha hakemisto välimuistiin kerran
      return ttsIndex;
    })().finally(() => { ttsIndexLoad = null; });
  }
  return ttsIndexLoad;
}
const ttsIdx = () => ttsIndex || {};
function ttsIdxSave() {
  clearTimeout(ttsIndexTimer);
  ttsIndexTimer = setTimeout(() => {
    if (!ttsIndex) return;
    ttsCacheOpen().then((c) => c.put(TTS_INDEX_KEY, new Response(JSON.stringify(ttsIndex), { headers: { "Content-Type": "application/json" } }))).catch(() => {});
  }, 600);
}
async function ttsTouch(key, size) {
  const i = await ttsIdxReady();
  i[key] = [Date.now(), size != null ? size : (i[key] ? i[key][1] : 0)];
  ttsIdxSave();
}
const ttsKeyOf = (req) => { const k = req.url.indexOf("tts-cache/"); return k < 0 ? null : req.url.slice(k); };
// Hakemisto vastaamaan välimuistia: ennen tätä versiota tallennetut sanat lisätään (koko luetaan kerran), poistetut pois
function ttsScan(cache, force) {
  if (ttsScanned && !force) return ttsScanned;
  ttsScanned = (async () => {
    const i = await ttsIdxReady(), now = Date.now(), seen = new Set();
    let changed = false;  // tallennus vain muutoksesta: tyhjennyksen jälkeinen laskenta ei luo tyhjää hakemistoa
    for (const req of await cache.keys()) {
      const key = ttsKeyOf(req);
      if (!key) continue;
      seen.add(key);
      if (!i[key] || !i[key][1]) {
        const hit = await cache.match(req);
        i[key] = [i[key] ? i[key][0] : now, hit ? (await hit.blob()).size : 0];
        changed = true;
      }
    }
    for (const key of Object.keys(i)) if (!seen.has(key)) { delete i[key]; changed = true; }
    if (changed) ttsIdxSave();
  })().catch(() => {});
  return ttsScanned;
}
function ttsPrune(cache) {
  if (ttsPruning) return ttsPruning;
  ttsPruning = (async () => {
    await ttsScan(cache);
    const i = await ttsIdxReady(), limit = (settings.ttsLimitMb || 1024) * 1048576;
    let total = Object.values(i).reduce((n, v) => n + (v[1] || 0), 0);
    if (total <= limit) return;
    for (const [key, v] of Object.entries(i).sort((a, b) => a[1][0] - b[1][0])) {
      if (total <= limit) break;
      await cache.delete(key);
      memoryCache.delete(key);
      delete i[key];
      total -= v[1] || 0;
    }
    ttsIdxSave();
  })().catch(() => {}).finally(() => { ttsPruning = null; });
  return ttsPruning;
}
function memoryTtsSet(key, blob) {
  memoryCache.delete(key);
  memoryCache.set(key, blob);  // uusin viimeiseksi; vanhin pois, kun raja täyttyy
  while (memoryCache.size > MEMORY_TTS_MAX) memoryCache.delete(memoryCache.keys().next().value);
}
// Määrä ja koko asetuksiin: { n, bytes } tai null (ei välimuistia)
async function ttsStoreStats() {
  if (IS_DESKTOP) {
    try { return await (await fetch("ttsinfo")).json(); } catch (e) { return null; }
  }
  if (!("caches" in window)) return null;
  if (!(await caches.has("satni-tts"))) return { n: 0, bytes: 0 };
  await ttsScan(await caches.open("satni-tts"), true);
  const v = Object.values(ttsIdx());
  return { n: v.length, bytes: v.reduce((n, x) => n + (x[1] || 0), 0) };
}
async function ttsStoreClear() {
  memoryCache.clear();
  if (IS_DESKTOP) { try { await fetch("ttsclear"); } catch (e) { /* ei mitään poistettavaa */ } return; }
  clearTimeout(ttsIndexTimer);
  if ("caches" in window) await caches.delete("satni-tts");
  ttsIndex = {};
  ttsScanned = null;
  try { localStorage.removeItem(TTS_INDEX); } catch (e) { /* yksityinen tila */ }
}
// Raja pienennettiin: ylitys pois heti
async function ttsStoreApplyLimit() {
  if (IS_DESKTOP) { try { await fetch(`ttsprune?limit=${settings.ttsLimitMb}`); } catch (e) { /* ei mitään */ } return; }
  if ("caches" in window) await ttsPrune(await caches.open("satni-tts"));
}
// Käsin kirjoitettu tai rikkinäinen osoite (#/sana/100%) ei saa kaataa reititystä: decodeURIComponent heittää
// URIError-virheen, jolloin käynnistys jäi Puretaan…-tilaan (julkaisutesti 2026-11-19)
const safeDecode = (s) => { try { return decodeURIComponent(s); } catch (e) { return s; } };
const fmtBytes = (b) => {
  const fi = settings.uiLang === "fi", loc = { nb: "nb-NO", en: "en-GB" }[settings.uiLang] || "fi-FI";
  const [v, u] = b >= 1073741824 ? [b / 1073741824, fi ? "Gt" : "GB"] : b >= 1048576 ? [b / 1048576, fi ? "Mt" : "MB"] : [b / 1024, fi ? "kt" : "kB"];
  return `${v.toLocaleString(loc, { maximumFractionDigits: v < 10 ? 1 : 0 })} ${u}`;
};

// Sanastojen sanat ja lauseet paketoituina kolmella äänellä (web/audio/s/<ääni>/<n>.ogg, hakemisto index.json:
// { ääni: { teksti: n } }): soivat heti ja ilman verkkoa. Puuttuva sana tai ääni haetaan Divvunilta kuten ennen.
let sayIndex = null, sayIndexLoad = null;
function sayIndexReady() {
  if (sayIndex) return Promise.resolve(sayIndex);
  return (sayIndexLoad ||= fetch("audio/s/index.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({}))
    .then((d) => (sayIndex = d)).finally(() => { sayIndexLoad = null; }));
}
async function bundledSay(text, voice) {
  if (typeof canOpus === "undefined" || !canOpus) return null;
  const idx = await sayIndexReady(), n = idx[voice]?.[text.trim()];
  if (n == null) return null;
  // Ladattava ääni (Máhtte, Sunná; aanipaketit.js): ladatusta paketista; ilman sitä verkosta valitulla äänellä ja
  // ilman verkkoa Biret
  if (window.vpIsPack?.(voice)) {
    const b = await window.vpBlob(voice, n);
    if (b || navigator.onLine !== false) return b;
    return bundledSay(text, "biret");
  }
  try { const r = await fetch(`audio/s/${voice}/${n}.ogg`); return r.ok ? await r.blob() : null; } catch (e) { return null; }
}

async function ttsBlob(text, signal, voiceName = settings.voice) {
  const voice = (Object.hasOwn(VOICES, voiceName) && VOICES[voiceName]) || "biret";
  const key = `tts-cache/${voice}/${encodeURIComponent(text)}`;
  let blob = memoryCache.get(key);
  if (blob) { memoryTtsSet(key, blob); if (!IS_DESKTOP && !blob.type.includes("ogg")) ttsTouch(key); }
  if (!blob) {
    blob = await bundledSay(text, voice);
    // Ladatut saamen sanojen ääntämiset (aanipaketit.js, käyttäjä 12.12.): ennen Divvunin palvelua, toimii ilman verkkoa
    if (!blob && window.swBlob) blob = await window.swBlob(voice, text);
    if (blob) { memoryTtsSet(key, blob); return signal.aborted ? null : blob; }
  }
  // Selaimen välimuisti vain verkkosivulla: Cache Storage hyväksyy vain http(s)-osoitteet.
  // Työpöytäsovelluksessa Python tallentaa äänet levylle (~/.cache/satni-fst/tts).
  const cache = !IS_DESKTOP && "caches" in window ? await caches.open("satni-tts") : null;
  if (!blob && cache) {
    const hit = await cache.match(key);
    if (hit) { blob = await hit.blob(); ttsTouch(key, blob.size); }
  }
  if (signal.aborted) return null;
  if (!blob) {
    // Enintään 15 s odotusta (yötestit 20.–21.12.: Motorola odotti Divvunia 18–55 s ilman mitään viestiä): uusi napautus
    // perii yhä heti (signal), aikakatkaisu antaa oman viestin
    const tc = new AbortController(), tTimer = setTimeout(() => tc.abort(), TTS_TIMEOUT_MS);
    const onAbort = () => tc.abort();
    signal.addEventListener("abort", onAbort, { once: true });
    const late = () => !signal.aborted && tc.signal.aborted;
    let res;
    try {
      res = IS_DESKTOP
        ? await fetch(`tts/${voice}?text=${encodeURIComponent(text)}&limit=${settings.ttsLimitMb || 1024}`, { signal: tc.signal })
        : await fetch(TTS_URL + voice, {
            method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }), signal: tc.signal,
          });
      if (res.ok) blob = await res.blob();
    } catch (e) {
      if (late()) throw new Error(t("ttsSlow"));
      if (e.name === "AbortError" || signal.aborted) return null;
      throw new Error(t("ttsOffline"));
    } finally {
      clearTimeout(tTimer); signal.removeEventListener("abort", onAbort);
    }
    if (!res.ok) throw new Error(IS_DESKTOP ? t("ttsOffline") : t("ttsStatus", res.status));
    if (cache) {
      const size = blob.size;
      cache.put(key, new Response(blob, { headers: { "Content-Type": "audio/wav" } }))
        .then(() => { ttsTouch(key, size); return ttsPrune(cache); }).catch(() => {});
    }
  }
  memoryTtsSet(key, blob);
  return signal.aborted ? null : blob;
}

async function speak(text, button, voiceName = settings.voice) {
  const signal = startTtsRequest();
  window.omTrStop?.();  // merkityksen ääni ei soi saamen sanan päällä
  unlockTtsAudio();  // ennen ensimmäistä awaitia: vielä napautuksen sisällä
  if (button) { button.disabled = true; button.classList.add("loading"); }  // pyörivä kehä (styles.css)
  try {
    const blob = await ttsBlob(text, signal, voiceName);
    if (!blob) return;
    try {
      await playTtsBlob(blob);
    } catch (e) {
      // Selain esti soiton (napautuksesta ehti kulua liian kauan): ääni on jo muistissa, joten seuraava napautus soittaa
      // sen heti. Ei virheilmoitusta, vaan ohje.
      if (e.name === "NotAllowedError") { toast(t("ttsTapAgain")); return; }
      throw e;
    }
  } catch (e) {
    // Uusi napautus perui tämän äänen, eikä se ole virhe
    if (signal.aborted || e.name === "AbortError") return;
    toast(t("ttsFailed", e.message));
  } finally {
    if (button) { button.disabled = false; button.classList.remove("loading"); }
  }
}

// --- Historia ja suosikit ---

function addHistory(lemma) {
  if (settings.saveHistory === false) return;  // QoL 11.12.: historian tallennus pois
  settings.history = [lemma, ...settings.history.filter((h) => h !== lemma)].slice(0, 30);
  saveSettings();
  renderSidebar();
}
function toggleFavourite() {
  const lemma = state.word.sme_lemma;
  const favs = settings.favourites;
  settings.favourites = favs.includes(lemma) ? favs.filter((f) => f !== lemma) : [lemma, ...favs];
  if (saveSettings() === false) settings.favourites = favs;  // ei tallentunut: tähti ei vaihdu (ilmoitus storageFull)
  else window.askPersist();
  if (typeof window.omSync === "function") window.omSync();  // ★ Suosikit -lista Sanastoissa, harjoituksessa ja peleissä
  updateFavButton();
  renderSidebar();
}
function updateFavButton() {
  const on = state.word && settings.favourites.includes(state.word.sme_lemma);
  $("fav-btn").textContent = on ? "★" : "☆";
  $("fav-btn").classList.toggle("on", on);
  $("fav-btn").title = on ? t("removeFavourite") : t("addFavourite");
  $("fav-btn").setAttribute("aria-label", $("fav-btn").title);
}
const HISTORY_SHOWN = 6;
let historyExpanded = false;
let menuTab = "history";  // valikon välilehti: historia tai suosikit
// Sanan lyhyt käännös valikon riville (käyttöliittymän kielellä); tyhjä, jos sanakirja ei ole vielä auki tai käännöstä ei ole
const glossCache = new Map();
function menuGloss(lemma) {
  if (!db) return "";
  const key = settings.lang + "|" + lemma;
  if (!glossCache.has(key)) {
    let g = "";
    try {
      const col = (LANGUAGES[settings.lang] || LANGUAGES.fin).col;
      const r = all(`SELECT ${col} AS tr FROM dictionary WHERE sme_lemma = ? AND ${col} <> '' ORDER BY freq DESC LIMIT 1`, [lemma])[0];
      if (r) g = r.tr.split(/[,;]/).slice(0, 2).map((x) => x.trim()).filter(Boolean).join(", ");  // kaksi ensimmäistä merkitystä (giella: ansa, kieli)
    } catch (e) { /* ei käännöstä riville */ }
    glossCache.set(key, g);
  }
  return glossCache.get(key);
}
function renderSidebar() {
  const fill = (id, words, empty) => {
    $(id).innerHTML = words.length
      ? words.map((w) => { const g = menuGloss(w); return `<li><a href="#/sana/${encodeURIComponent(w)}"><b class="wl-w">${esc(w)}</b>${g ? `<span class="wl-tr">${esc(g)}</span>` : ""}</a></li>`; }).join("")
      : `<li class="empty">${empty}</li>`;
  };
  for (const b of document.querySelectorAll(".menu-tabs [data-mtab]")) b.setAttribute("aria-selected", String(b.dataset.mtab === menuTab));
  $("menu-history").hidden = menuTab !== "history";
  $("menu-favourites").hidden = menuTab !== "favourites";
  $("fav-count").textContent = settings.favourites.length ? `(${settings.favourites.length})` : "";
  fill("favourites", settings.favourites, `<span class="em-ic" aria-hidden="true">☆</span><b>${esc(t("noFavourites"))}</b><span>${esc(t("noFavouritesHint"))}</span>`);
  // Historiasta 10 viimeisintä; Lisää… näyttää loput, ja valikon avaaminen palauttaa kymmeneen
  fill("history", historyExpanded ? settings.history : settings.history.slice(0, HISTORY_SHOWN), `<span class="em-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg></span><b>${esc(t("noHistory"))}</b><span>${esc(t("noHistoryHint"))}</span>`);
  $("history-more").hidden = historyExpanded || settings.history.length <= HISTORY_SHOWN;
  $("history-more").textContent = t("historyAll", settings.history.length);
  $("clear-history").disabled = !settings.history.length;
  $("history-clear-menu").hidden = !settings.history.length;
  for (const a of $("history").querySelectorAll("a")) a.title = t("historyHint");
  renderSettingsSummary();
}

// --- Hakuehdotukset ---

// Tavalliset ehdotukset heti, taivutusmuodot vasta kirjoitustauolla: muotohaku on hidas ja pysäyttäisi puhelimella kirjoittamisen
let suggestTimer = null, formTimer = null, suggestions = [], activeSuggestion = -1;
const FORM_SUGGEST_PAUSE = 400;
function updateSuggestions(withForms = true) {
  // Jokerimerkki (* tai ?): ehdotusten tilalle yksi rivi, joka kertoo, että Enter (tai napautus) tekee jokerihaun
  const raw = $("search").value.trim();
  if (/[*?]/.test(raw)) {
    const ok = isWildcard(raw);
    suggestions = ok ? [{ recent: raw, wild: true }] : [];
    activeSuggestion = -1;
    $("suggestions").innerHTML = ok
      ? `<li role="option" data-i="0" class="sugg-wild"><span class="sugg-recent-ico" aria-hidden="true">✱</span><b>${esc(raw)}</b><span class="trans">${esc(t("wildHint"))}</span></li>`
      : `<li class="sugg-loading" role="status">${esc(t("wildShort", wildMinLetters(raw)))}</li>`;
    $("suggestions").hidden = false;
    return;
  }
  suggestions = suggestWords($("search").value, withForms);
  activeSuggestion = -1;
  const list = $("suggestions");
  // Muotohaku on vielä tulossa: rivi kertoo sen, ettei lista näytä tyhjältä (minulle löytyy vasta muotohaulla)
  const value = $("search").value.trim();
  if (!value) suggestions = recentSuggestions();
  const pending = !withForms && fold(value).length >= 2 && !value.includes(" ");
  if (!pending && !suggestions.length) {
    list.hidden = true;  // ei hideSuggestions: odottava muotohaku saa vielä tuoda ehdotuksia (munnje, kolmelle)
    return;
  }
  // "Tarkoititko:" omana otsikkorivinään, ehdotetut sanat sen alla tavallisina riveinä (sana, sanaluokka, käännös);
  // pelkkien erikoiskirjaimitta löytyneiden yllä otsikossa myös kirjoitetun alku erikoiskirjaimin (oažž…)
  const anyDym = suggestions.some((s) => s.dym);
  const firstPlain = suggestions.findIndex((s) => s.dym || s.plainMatch);
  const plainHead = firstPlain < 0 ? "" : (() => {
    if (anyDym) return `<li class="sugg-head" aria-hidden="true">${esc(t("didYouMean"))}</li>`;
    const lemma = suggestions[firstPlain].sme_lemma, stem = lemma.slice(0, [...value].length);
    return `<li class="sugg-head" aria-hidden="true">${esc(t("didYouMean"))} <b>${esc(stem)}${stem.length < lemma.length ? "…" : ""}</b></li>`;
  })();
  // "Haetaan muotoja…" listan loppuun, ettei se työnnä Tarkoititko-riviä alas
  list.innerHTML = suggestions.map((s, i) => (i === firstPlain ? plainHead : "") + (s.recent ?
    `<li role="option" data-i="${i}" class="sugg-recent"><span class="sugg-recent-ico" aria-hidden="true">${s.fav ? "★" : RECENT_ICO}</span><b>${esc(s.recent)}</b><span class="trans">${esc(s.mean)}</span></li>` : s.dym ?
    `<li role="option" data-i="${i}" class="sugg-dym"><b>${esc(s.dym.lemma)}</b>` +
    `${s.dym.word === s.dym.lemma ? "" : `<i class="sugg-form">${esc(s.dym.word)}</i>`}<span class="pos">${esc(s.dym.pos ? posShort(s.dym.pos) : "")}</span>` +
    `<span class="trans">${esc(s.dym.trans || "")}${s.dym.lang ? ` · ${esc(t("langName")[s.dym.lang])}` : ""}</span></li>` :
    `<li role="option" data-i="${i}"><b>${esc(s.sme_lemma)}</b>${s.smeForm ? `<i class="sugg-form">${esc(s.smeForm)}</i>` : ""}` +
    `<span class="pos">${esc(posShort(s.pos, s.subtype))}</span><span class="trans">${s.form ? esc(s.formNote) : resultTransHtml(s, 2)}</span></li>`)).join("") +
    (pending ? `<li class="sugg-loading" role="status"><span class="sugg-ring"></span>${esc(t("searchingForms"))}</li>` : "");
  list.hidden = false;
}
function hideSuggestions() { clearTimeout(suggestTimer); clearTimeout(formTimer); $("suggestions").hidden = true; activeSuggestion = -1; }
// Androidin Takaisin sulkee avoimen ehdotuslistan ensin (puhelintesti 10.12.: sovellus sulkeutui lista auki); historian
// paluu piilottaa vanhan listan
window.closeSuggestions = () => { if ($("suggestions").hidden) return false; hideSuggestions(); return true; };
window.addEventListener("popstate", () => hideSuggestions());
// Ehdotuksesta avataan juuri valittu sana: samannäköisistä (vuostá = vastaan / juusto) muuten avautuisi ensimmäinen
function pickSuggestion(s) {
  if (s.recent) { search(s.recent); return; }
  const text = s.form || s.sme_lemma;
  const index = queryDatabase(text).findIndex((r) => r.id === s.id);
  search(text, Math.max(index, 0));
}
function moveSuggestion(delta) {
  const items = $("suggestions").querySelectorAll("li[data-i]");
  if ($("suggestions").hidden || !items.length) return false;
  activeSuggestion = (activeSuggestion + delta + items.length) % items.length;
  [...items].forEach((li, i) => { li.classList.toggle("active", i === activeSuggestion); li.id = "sugg-" + i; li.setAttribute("aria-selected", String(i === activeSuggestion)); });
  $("search").setAttribute("aria-activedescendant", "sugg-" + activeSuggestion);  // ruudunlukija kuulee valitun ehdotuksen (QoL 3)
  return true;
}
// Ehdotuslistan tila hakukentälle (combobox): auki/kiinni ja valittu rivi pois, kun lista sulkeutuu (QoL 3, 11.12.)
if ($("suggestions")) new MutationObserver(() => {
  const open = !$("suggestions").hidden;
  $("search").setAttribute("aria-expanded", String(open));
  if (!open) $("search").removeAttribute("aria-activedescendant");
}).observe($("suggestions"), { attributes: true, attributeFilter: ["hidden"] });

// --- Teema ---

function applyTheme() {
  const t = settings.theme;
  if (t === "light" || t === "dark") document.documentElement.dataset.theme = t;
  else delete document.documentElement.dataset.theme;
  if (typeof applyGradeStyle === "function") applyGradeStyle();
}

// --- Astevaihtelun merkintä ---
// Värit vaaleassa ja tummassa teemassa, kumpikin vähintään 4,5:1 taustaa vasten; "none" = tekstin väri (alleviivauksen kanssa)
const GRADE_COLORS = {
  green: ["#166534", "#4ade80"], orange: ["#9a3412", "#fb923c"],  // QoL 11.12.: vaalean taustan kontrasti ≥ 4,5:1 myös --gd-bg/--hd-bg-pohjalla
  blue: ["#1d4ed8", "#60a5fa"],
  purple: ["#7e22ce", "#c084fc"], red: ["#b91c1c", "#f87171"], brown: ["#92400e", "#f59e0b"], none: [null, null],
};
const darkScheme = () => settings.theme === "dark" ||
  (settings.theme !== "light" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
function applyGradeStyle() {
  const root = document.documentElement, dark = darkScheme() ? 1 : 0;
  for (const [grade, name] of [["gd", settings.gradeGd], ["hd", settings.gradeHd]]) {
    const c = (GRADE_COLORS[name] || GRADE_COLORS[grade === "gd" ? "green" : "orange"])[dark];
    root.style.setProperty(`--grade-${grade}`, c || "var(--text)");
  }
  root.classList.toggle("grade-underline", !!settings.gradeUnderline);
  renderGradeSwatches();
}
function renderGradeSwatches() {
  const dark = darkScheme() ? 1 : 0;
  for (const grade of ["gd", "hd"]) {
    const box = $(`${grade}-swatches`);
    if (!box) continue;
    const current = grade === "gd" ? settings.gradeGd : settings.gradeHd;
    box.innerHTML = Object.entries(GRADE_COLORS).map(([name, c]) =>
      `<button type="button" role="radio" data-grade="${grade}" data-color="${name}" aria-checked="${name === current}"` +
      ` aria-label="${esc(t("gradeColors")[name])}" title="${esc(t("gradeColors")[name])}"` +
      (c[dark] ? ` style="--sw:${c[dark]}"` : ' class="sw-none"') + `>${c[dark] ? "" : "Aa"}</button>`).join("");
  }
  if ($("grade-underline")) $("grade-underline").checked = !!settings.gradeUnderline;
}
if (window.matchMedia) matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", () => applyGradeStyle());

// --- Alapalkki (kokeilu, test-fable): kapealla näytöllä yläpalkin tilalla ---
// Painike sulkee ensin avoimen näkymän ja avaa sitten omansa samalla toiminnolla kuin yläpalkin painike; Haku palaa
// hakuun (aloitussivulle, jos mikään näkymä ei ollut auki). Näppäimistön ajaksi palkki piiloon.
const NAV_VIEWS = { sanasto: "sanasto-view", peli: "peli-view", lause: "lause-view", ocr: "ocr-view" };
function closeAllViews() {
  let closed = false;
  if (typeof stopTts === "function") stopTts();  // Lauseen tai sanan ääni ei jatku seuraavassa näkymässä (puhelintesti 18.12.)
  try { getSelection()?.removeAllRanges(); } catch (e) { /* ei valintaa */ }  // pitkän painalluksen valinta ei jää seuraavaan näkymään (puhelintesti 18.12.)
  if (!$("settings-view").hidden) { hideSettings(); closed = true; }
  if ($("puu-view") && !$("puu-view").hidden) { hidePuuttuvat(); closed = true; }
  if ($("kielioppi-view") && !$("kielioppi-view").hidden) { hideKielioppi(); closed = true; }
  if ($("ohje-view") && !$("ohje-view").hidden && typeof hideOhje === "function") { hideOhje(); closed = true; }
  if (!$("sanasto-view").hidden) { closeFormPop(); hideSanastot(); closed = true; }
  if (!$("peli-view").hidden) { hidePeli(); closed = true; }
  if (!$("lause-view").hidden) { $("lause-view").hidden = true; overlayClosed(); closed = true; }
  if (!$("ocr-view").hidden) { $("ocr-view").hidden = true; closed = true; }
  // Kuvan lausenäkymä (Nothing-testi 16.12.: alapalkin Koti, Lause ja Sanastot jättivät sen päällimmäiseksi)
  if ($("sent-view") && !$("sent-view").hidden) { $("sent-view").hidden = true; $("sent-view").classList.remove("solo"); sent = null; closed = true; }
  return closed;
}
// Kehyksen reunat kiinteille näkymille (styles.css, yli 1200 px): bodyn todellinen paikka, ettei vierityspalkin leveys siirrä
// näkymiä palstasta sivuun
function syncFrame() {
  const r = document.body.getBoundingClientRect(), w = document.documentElement.clientWidth, st = document.documentElement.style;
  const l = Math.max(0, Math.round(r.left)), rr = Math.max(0, Math.round(w - r.right));
  st.setProperty("--frame-l", l + "px"); st.setProperty("--frame-r", rr + "px");
}
window.addEventListener("resize", syncFrame);
window.addEventListener("resize", () => { clearTimeout(fitNavLabels.t); fitNavLabels.t = setTimeout(fitNavLabels, 150); });
if (typeof ResizeObserver === "function") new ResizeObserver(() => syncFrame()).observe(document.documentElement);  // vierityspalkki tulee tai lähtee
// Esc sulki näkymän: näppäimistön kohdistus alapalkin nykyiseen välilehteen (leveällä hakukenttään), ei <body>:yn
// (koko testi 14.12.: kohdistus katosi, Tab alkoi sivun alusta)
function escRestoreFocus() {
  setTimeout(() => {
    const a = document.activeElement;
    if (a && a !== document.body && a.offsetParent) return;  // joku muu siirsi jo kohdistuksen
    const nav = document.querySelector('#bottom-nav button.active');
    const target = nav && nav.offsetParent ? nav : $("search");
    if (!target || !target.offsetParent) return;
    // Kohdistus siirtyy, mutta rengasta ei piirretä ennen kuin käyttäjä liikkuu näppäimillä (BETA-testi 16.12.: Esc jätti
    // oranssin renkaan Koti-välilehteen)
    target.classList.add("esc-focus");
    target.focus({ preventScroll: true, focusVisible: false });
    const drop = (e) => {
      if (e.type === "keydown" && !["Tab", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
      target.classList.remove("esc-focus");
      document.removeEventListener("keydown", drop, true); target.removeEventListener("blur", drop);
    };
    document.addEventListener("keydown", drop, true); target.addEventListener("blur", drop);
  }, 60);
}
function syncBottomNav() {
  const nav = $("bottom-nav");
  if (!nav) return;
  // Arvo kirjoitetaan vain muuttuessa (08.12.): hidden = true jo piilossa olevaan on silti attribuuttimuutos, jota
  // aloitussivun tarkkailija seuraa -> aloitussivu piirtyi uudelleen ~15 kertaa sekunnissa, eikä napautus osunut
  const hide = (el, v) => { if (el && el.hidden !== v) el.hidden = v; };
  hide(nav.querySelector('[data-nav="lause"]'), $("lause-btn").hidden);
  hide(nav.querySelector('[data-nav="ocr"]'), $("ocr-btn").hidden);
  hide(nav.querySelector('[data-nav="peli"]'), $("peli-btn").hidden);
  // Harjoitus omana painikkeena (käyttäjä 07.12.): kuunteluharjoitus Sanastojen päällä
  hide(nav.querySelector('[data-nav="harj"]'), !(typeof harjAvailable === "function" && harjAvailable()));
  hide($("harj-btn"), nav.querySelector('[data-nav="harj"]').hidden);  // yläpalkki (leveä näyttö)
  const many = nav.querySelectorAll("button:not([hidden])").length >= 6, shown = [...nav.querySelectorAll("button")].map((b) => b.hidden ? 0 : 1).join("");
  nav.classList.toggle("many", many);  // kuusi painiketta: pienempi teksti
  if (nav.dataset.fit !== shown) { nav.dataset.fit = shown; requestAnimationFrame(fitNavLabels); }
  const open = ($("harj") && !$("harj").hidden && !$("sanasto-view").hidden ? "harj" : null) || Object.keys(NAV_VIEWS).find((k) => !$(NAV_VIEWS[k]).hidden) ||
    (document.body.classList.contains("sidebar-open") || !$("settings-view").hidden ? "more" : "home");
  for (const b of nav.querySelectorAll("button")) {
    b.classList.toggle("active", b.dataset.nav === open);
    if (b.dataset.nav === open) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
  }
}
// Alapalkin tekstit mahtuvat kokonaan (UI-testi 10.12.: 130 %:lla 360 px:n ruudulla "Word li…", "Harjoit…"): liian
// leveä teksti pienenee, vähintään 8 px; tyyli kirjoitetaan vain muuttuessa (aloitussivun tarkkailija, ks. syncBottomNav)
// Androidin WebView suurentaa px-fonttikoot järjestelmän fonttikoolla (textZoom): asetettu koko jaetaan sillä, ettei
// sovitettu koko suurene uudelleen (puhelintesti 11.12.: Samsung 1,3: 13 px -> 16,4 px, "Sana…")
let textZoomF = 0;
function textZoomFactor() {
  if (textZoomF) return textZoomF;
  const p = document.createElement("span");
  p.style.cssText = "position:absolute;visibility:hidden;font-size:100px;zoom:1";
  document.body.append(p);
  textZoomF = (parseFloat(getComputedStyle(p).fontSize) || 100) / 100;
  p.remove();
  return textZoomF || 1;
}
// Päivän sana aloitussivulla: pitkä sana pienennetään mahtumaan, ettei se katkea keskeltä (puhelintesti 14.12.: 130 %:lla
// juovlamuor/ra). Pienin koko 60 % alkuperäisestä; sitä pidempi saa yhä rivittyä.
function fitWodWord() {
  const b = document.querySelector(".home-wod-row b");
  if (!b) return;
  b.style.fontSize = "";
  b.style.whiteSpace = "nowrap";
  const fs = parseFloat(getComputedStyle(b).fontSize), tz = textZoomFactor();
  if (b.scrollWidth > b.clientWidth + 1 && fs) {
    const to = Math.max(fs * 0.6, fs * b.clientWidth / b.scrollWidth * 0.97);
    b.style.fontSize = Math.floor(to / tz * 10) / 10 + "px";
  }
  b.style.whiteSpace = b.scrollWidth > b.clientWidth + 1 ? "" : "nowrap";
}
// Asetusten alasivun otsikko (Flip5 200 %: "Sounds and down-…"): pienennetään, kunnes mahtuu rajattuihin riveihin (väh. 60 %)
function fitSettingsTitle() {
  const st = $("settings-title");
  if (!st || $("settings-view").hidden) return;
  st.style.fontSize = "";
  // line-clamp leikkaa tekstin, jolloin scrollHeight = clientHeight (puhelintesti 20.12.): mitataan ilman rajausta
  const lim = st.clientHeight, f0 = parseFloat(getComputedStyle(st).fontSize), tz = textZoomFactor();
  st.style.display = "block"; st.style.webkitLineClamp = "unset";
  // Pitkä yksittäinen sana (fi "Käännöskielet", "Varmuuskopio" 412 px:n leveydellä, fonttikoko 2,0, yötesti 21.12.) ei rivity
  // vaan ylittää leveyden: pienennetään myös, kun scrollWidth > clientWidth
  for (let f = f0; (st.scrollHeight > lim + 1 || st.scrollWidth > st.clientWidth + 1) && f > f0 * 0.6; ) { f *= 0.92; st.style.fontSize = (f / tz).toFixed(1) + "px"; }
  st.style.display = ""; st.style.webkitLineClamp = "";
}
function fitNavLabels() {
  textZoomF = 0;  // tekstikoon vaihto muuttaa Androidin zoomia: mitataan joka kerta (puhelintesti 14.12.: vanha arvo, "Sana…")
  // CSS:n em-leveydet eivät kasva Androidin tekstizoomilla (setTextZoom suurentaa vain fonttikoot): --tz kertoo kertoimen
  // (puhelintesti 19.12.: 200 %:lla äänten nimet katkesivat, flex-basis 7em laskettiin 15 px:stä)
  document.documentElement.style.setProperty("--tz", String(textZoomFactor()));
  window.sanastoFitNav?.();  // listan edellinen/seuraava allekkain, jos nimi ei mahdu (17.12.)
  if (typeof letterRowSize === "function") letterRowSize();
  const nav = $("bottom-nav");
  if (!nav) return;
  for (const s of nav.querySelectorAll("button:not([hidden]) span")) {
    if (s.style.fontSize) s.style.fontSize = "";
    s.classList.remove("wrap2");
    // Tekstin todellinen leveys Rangella (QoL2 11.12.: zoomilla ylitys alle 1 px, scrollWidth = clientWidth, mutta "…" näkyi)
    const rg = document.createRange(); rg.selectNodeContents(s);
    // Tila = painikkeen sisäleveys (span on yhtä leveä kuin tekstinsä), väh. 3 px väli naapuriin (puhelintesti 11.12.:
    // "SanastotHarjoitus" kiinni)
    const b = s.parentElement, bs = getComputedStyle(b);
    // Väli naapuriin mitataan painikkeen sisäleveydestä (puhelintesti 15.12.: OnePlus 130 %, "Sanastot" ja "Harjoitus" kiinni)
    const w = b.getBoundingClientRect().width - (parseFloat(bs.paddingLeft) + parseFloat(bs.paddingRight)) * pageZoom() - 2 , sw = rg.getBoundingClientRect().width;
    if (!w || sw <= w - 3) continue;
    const fs = parseFloat(getComputedStyle(s).fontSize) || 11;
    const tz = textZoomFactor();
    // Pienin näkyvä koko 8 px, suurella fonttikoolla 8 × min(tz, 1,75) (outo testi 11.12.: 200 %:lla 8 px -> 16 px ei
    // riittänyt "Sanastot"-sanalle, 14 px riittää ja on yhä normaalia suurempi)
    s.style.fontSize = Math.max(8 * Math.min(tz, 1.75) / tz, Math.floor(fs / tz * (w - 3) / sw * 10) / 10) + "px";
    // Ei mahdu pienimmälläkään koolla (Flip5 200 %: "Word l…", "Practi…"): monisanainen teksti kahdelle riville, muuten
    // pienin koko 10 px:n tasolle asti (normaali 11,5 px), jottei sana katkea
    const sw2 = rg.getBoundingClientRect().width;
    if (sw2 > w - 3) {
      if (/\s/.test(s.textContent.trim())) s.classList.add("wrap2");
      else s.style.fontSize = Math.max(10 / tz, Math.floor(parseFloat(s.style.fontSize) * (w - 3) / sw2 * 10) / 10) + "px";
    }
  }
  fitSettingsTitle();
  fitWodWord();
  // Pelien otsikko (QoL 11.12.: 130 %:lla "Gam"): ahtaassa otsikkorivissä kielen lyhenne pois ⚙-painikkeesta
  const ph = $("peli-view")?.querySelector(".sanasto-head"), pt = $("peli-title");
  if (ph && pt && !$("peli-view").hidden) {
    ph.classList.remove("tight");
    if (pt.scrollWidth > pt.clientWidth + 1) ph.classList.add("tight");
  }
}
if (document.fonts?.ready) document.fonts.ready.then(() => fitNavLabels());  // fontin latauksen jälkeen leveydet muuttuvat
document.fonts?.addEventListener?.("loadingdone", () => fitNavLabels());
// Järjestelmän fonttikoko vaihdetaan Androidin asetuksissa sovelluksen ollessa taustalla: palatessa textZoom-kerroin
// luetaan uudelleen ja tekstit sovitetaan (outo testi 11.12.: 1,3:lla "Harjoi…", kunnes sovellus käynnistettiin uudelleen)
function textZoomChanged() { textZoomF = 0; setTimeout(fitNavLabels, 150); setTimeout(fitNavLabels, 700); }
document.addEventListener("visibilitychange", () => { if (!document.hidden) textZoomChanged(); });
window.satniTextZoomChanged = textZoomChanged;  // Android: MainActivity.onConfigurationChanged (WebView ei saa visibilitychangea)
function navScrollTop(el) { if (el && el.scrollTop > 0) el.scrollTo({ top: 0, behavior: "smooth" }); }
function resetNavTab(what) {
  const backAll = (id) => { for (let i = 0; i < 4 && $(id) && !$(id).hidden; i++) $(id).click(); };
  if (what === "sanasto") {
    if (typeof closeFormPop === "function") closeFormPop();
    if ($("kielioppi-view") && !$("kielioppi-view").hidden && typeof hideKielioppi === "function") hideKielioppi();
    if (typeof sanastoStopAudio === "function") sanastoStopAudio();
    backAll("sanasto-back");
    const q = $("san-q");
    if (q && q.value) { q.value = ""; q.dispatchEvent(new Event("input", { bubbles: true })); q.blur(); }
    navScrollTop($("sanasto-body"));
  } else if (what === "peli") {
    backAll("peli-back");
    navScrollTop($("peli-body"));
  } else if (what === "lause") {
    if ($("sent-view") && !$("sent-view").hidden) backAll("sent-back");
    navScrollTop($("lause-view").querySelector(".sanasto-body, .lause-body") || $("lause-view"));
  } else navScrollTop($(NAV_VIEWS[what]));
}
function bindBottomNav() {
  const nav = $("bottom-nav");
  if (!nav) return;
  const openers = { sanasto: "sanasto-btn", peli: "peli-btn", lause: "lause-btn", ocr: "ocr-btn" };
  nav.addEventListener("click", (e) => {
    const b = e.target.closest("[data-nav]");
    if (!b) return;
    // Kosketuksella tai hiirellä painettu välilehti ei jää kohdistetuksi: Androidin Takaisin-näppäin (3 painikkeen
    // navigointi) näytti muuten valkoisen kohdistuskehän (Nothing 13.12., käyttäjä 14.12.). Näppäimistöllä painettu (detail 0) säilyy.
    if (e.detail > 0) b.blur();
    const what = b.dataset.nav;
    if (what === "harj") {
      // Jo auki: asetuksissa ei mitään; käynnissä olevasta harjoituksesta takaisin valintaan (testi 10.12.: napautus ei tehnyt mitään)
      if ($("harj") && !$("harj").hidden) {
        // Uusi napautus avoimeen harjoitukseen palaa valintaan (käyttäjä 13.12.): asetuspaneeli kiinni, tallennetuista
        // takaisin, ja sivun alkuun
        if (typeof harjRun === "undefined" || !harjRun) {
          const el = $("harj"), sh = el.querySelector(".hj2-sheet:not([hidden])");
          if (sh && typeof harjSheet === "function") harjSheet(false);
          else if (el.dataset.mode === "saved" || el.querySelector(".hj-runsheet")) { closeHarj(); closeAllViews(); closeDrawer(); whenOverlayHistoryIdle(() => { openHarjAlone(); syncBottomNav(); }); return; }
          navScrollTop(el); navScrollTop($("sanasto-body"));
          return;
        }
        closeHarj(); closeAllViews(); closeDrawer();
        whenOverlayHistoryIdle(() => { openHarjAlone(); syncBottomNav(); });
        return;
      }
      closeAllViews(); closeDrawer();
      whenOverlayHistoryIdle(() => { openHarjAlone(); syncBottomNav(); });
      return;
    }
    // Sanastot harjoituksen ollessa auki (yötesti 08.12.: Harjoitus on Sanastojen päällä, joten napautus ei tehnyt mitään):
    // harjoitus kiinni; alapalkista avattu harjoitus sulkee myös Sanastot, joten ne avataan uudelleen
    if (what === "sanasto" && $("harj") && !$("harj").hidden && typeof closeHarj === "function") {
      const alone = !!window.harjAlone;
      closeHarj();
      if (alone) whenOverlayHistoryIdle(() => { $(openers.sanasto).click(); syncBottomNav(); });
      return;
    }
    // Jo auki (käyttäjä 10.12.: Sulje pois, alapalkki riittää): avoimen näkymän napautus palaa sen alkuun
    // (pelistä pelivalikkoon, listasta Sanastojen aiheisiin) näkymän oman Takaisin-painikkeen kautta
    // Toinen napautus (käyttäjä 13.12.): aina osion päänäkymään saakka, vaikka oltaisiin monta tasoa syvällä (kielioppi,
    // sanan kupla, lista, aiheen haku; peli; lauseen erittely), ja päänäkymässä sivun alkuun
    if (what !== "home" && what !== "more" && !$(NAV_VIEWS[what]).hidden) {
      resetNavTab(what);
      return;
    }
    const closed = closeAllViews();
    const drawer = closeDrawer();
    whenOverlayHistoryIdle(() => {
      if (what === "home") { if (!closed && !drawer) goHome(e); else window.scrollTo(0, 0); }
      else if (what === "more") { if (!drawer) $("sidebar-toggle").click(); }
      else $(openers[what]).click();
      syncBottomNav();
    });
  });
  // Esc sulkee päällimmäisen näkymän verkossa ja työpöydällä kuten selaimen Takaisin (Sulje-painikkeet poistettu 10.12.);
  // ikkunat, valikko ja kentän Esc hoitavat omansa ensin
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || e.defaultPrevented || !OVERLAY_HISTORY || document.querySelector("dialog[open]") || drawerOpen()) return;
    const el = document.activeElement;
    if (el && /^(INPUT|TEXTAREA)$/.test(el.tagName) && el.value) return;
    if (!overlayViewOpen() || !(history.state && history.state.satniOverlay)) return;
    e.preventDefault();
    history.back();
    escRestoreFocus();
  });
  const watch = new MutationObserver(syncBottomNav);
  for (const id of [...Object.values(NAV_VIEWS), "settings-view", "lause-btn", "ocr-btn", "peli-btn"]) watch.observe($(id), { attributes: true, attributeFilter: ["hidden"] });
  watch.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  // Näppäimistö auki: palkki pois tieltä. Tunnistetaan ikkunan korkeuden pienenemisestä (Android: adjustResize;
  // selaimet: visualViewport), ei kentän kohdistuksesta: takaisin-ele sulkee näppäimistön mutta jättää kohdistuksen.
  const tallest = {};  // leveys -> suurin nähty korkeus (pysty ja vaaka erikseen)
  const checkKeyboard = () => {
    const w = window.innerWidth, h = Math.min(window.innerHeight, window.visualViewport ? window.visualViewport.height : Infinity);
    tallest[w] = Math.max(tallest[w] || 0, h);
    // Lisäksi tekstikenttä kohdistettuna: pelkkä matalampi ikkuna (jaettu näyttö, matala selainikkuna) ei ole
    // näppäimistö, eikä palkki saa silloin kadota (yötesti 2026-11-16)
    const el = document.activeElement, typing = !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
    const open = typing && h < tallest[w] - 150;
    document.body.classList.toggle("kbd-open", open);
    // Varmistus (käyttäjä 13.12.: alapalkki jäi piiloon puhelimen Chromessa, kun näppäimistön sulkeutumisesta ei tullut
    // tapahtumaa): palkin ollessa piilossa tarkistetaan tilanne puolen sekunnin välein, kunnes näppäimistö on kiinni
    clearTimeout(checkKeyboard.t);
    if (open) checkKeyboard.t = setTimeout(checkKeyboard, 500);
  };
  window.addEventListener("resize", checkKeyboard);
  document.addEventListener("focusin", checkKeyboard);
  document.addEventListener("focusout", () => setTimeout(checkKeyboard, 0));
  if (window.visualViewport) window.visualViewport.addEventListener("resize", checkKeyboard);
  checkKeyboard();
  syncFrame();
  syncBottomNav();
}

// --- Tekstin koko ---
// Android-sovelluksessa WebViewin tekstin zoomaus (MainActivity: SatniApp.setTextZoom, "system" = laitteen fonttikoko),
// muualla (selain, työpöytä) koko sivun CSS-zoom; "system" = 100 % (selaimen oma zoomaus toimii kuten ennenkin)
function applyTextSize() {
  setTimeout(syncFrame, 50);  // CSS-zoom siirtää palstaa
  for (const ms of [120, 400, 1000, 2000]) setTimeout(fitNavLabels, ms);  // (puhelintesti 14.12.: OnePlus/Android 11 vaihtaa zoomin hitaammin, "Sana…")
  // alapalkin tekstit uudelle koolle (Androidissa natiivi zoom vaihtuu hetken päästä)
  setTimeout(refitSearchPlaceholder, 200);  // Androidin tekstin zoomaus vaihtuu natiivisti hetken päästä
  const v = settings.textSize || "system";
  if (window.SatniApp && window.SatniApp.setTextZoom) {
    window.SatniApp.setTextZoom(v === "system" ? -1 : Number(v));
    document.documentElement.style.zoom = "";
    setTimeout(fitTranslation, 250);
    setTimeout(() => { if ($("lemma")?.textContent && typeof fitLemma === "function") fitLemma(); }, 300);
    return;
  }
  const z = v === "system" ? 1 : Number(v) / 100;
  document.documentElement.style.zoom = z === 1 ? "" : String(z);
  // vw ei huomioi zoomia: ikkunat levenivät 130 %:lla yli ruudun (UI-testi 10.12.). --vw = näkyvä leveys CSS-pikseleinä
  document.documentElement.style.setProperty("--vw", z === 1 ? "100vw" : `calc(100vw / ${z})`);
  setTimeout(fitTranslation, 50);
  // Auki oleva sanakortti: hakusanan sovitus uudelle koolle (UI-testi 10.12.: ba/rg/u kirjain kerrallaan)
  setTimeout(() => { if ($("lemma")?.textContent && typeof fitLemma === "function") fitLemma(); }, 80);
}

// --- Asetukset-näkymä (2026-11-14) ---
// Pääsivulla aiheet ja kunkin nykyinen valinta, aiheet avautuvat alasivuiksi. Ohjaimet (kieli, astevaihtelu, ääni,
// muut kielet, minipeli, kokeilut, historia) ovat samoilla id:illä kuin ennen valikossa, joten niiden käsittelijät
// ovat ennallaan. Takaisin, Esc ja Androidin takaisin-ele: alasivulta pääsivulle, sitten kiinni (verkossa oma
// historiamerkintä kummallekin, overlayLayerFns).
const SETTINGS_PAGES = { look: "setLook", card: "setCard", sound: "setSound", langs: "setLangs", tools: "setTools", exp: "experimental", omat: "setOmat", backup: "setBackup", history: "setHistory" };
const EXP_KEYS = ["ocr", "lause", "tableTr", "apertium", "pivotFin"];
let settingsPage = "main";
// Alasivulta toiselle alasivulle linkin kautta (Sanakortti/Varmuuskopio -> Äänet ja lataukset): Takaisin palaa
// lähtösivulle eikä pääsivulle (puhelintesti 11.12.)
let settingsFrom = null;
function showSettingsPage(page, back = false) {
  tapGuard();
  const prev = settingsPage;
  if (!back && page !== settingsPage) settingsFrom = settingsPage && settingsPage !== "main" && page !== "main" ? settingsPage : null;
  settingsPage = page;
  if (page === "sound") { renderTtsStore(); window.vpRender?.(); window.vxRender?.(); }
  if (page === "langs") { renderExtraLangs(); applyExperimental(); }
  if (page === "backup") window.bkRender?.();  // espanjan alakohta tarvitsee ladatun tietokannan
  for (const el of document.querySelectorAll("#settings-view .set-page")) el.hidden = el.dataset.page !== page;
  $("settings-title").textContent = t(page === "main" ? "settings" : SETTINGS_PAGES[page]);
  $("settings-back").setAttribute("aria-label", t("back"));
  $("settings-back").hidden = page === "main";  // pääsivulla vain Sulje (molemmat sulkisivat)
  fitSettingsTitle();  // vasta Takaisin-painikkeen jälkeen: muuten otsikko mitattiin liian leveänä (dev.151, Flip5 200 %)
  $("settings-view").querySelector(".settings-body").scrollTop = 0;
  renderSettingsSummary();
  // Piilotetulla sivulla ollut kohdistus: alasivulla Takaisin-painikkeeseen, pääsivulla tulosivun painikkeeseen (AppImage-testi 18.12.)
  const a = document.activeElement;
  if (!$("settings-view").hidden && (!a || a === document.body || a.closest?.("[hidden]"))) {
    const to = page === "main" ? document.querySelector(`#settings-view .set-nav[data-go="${CSS.escape(prev || "")}"]`) : $("settings-back");
    to?.focus({ preventScroll: true });
  }
}
function openSettings() {
  closeDrawer();
  stopTts();
  $("settings-view").hidden = false;
  showSettingsPage("main");
  try { window.vpWarm?.(); } catch (e) { /* äänipaketit eivät latautuneet */ }
  overlayOpened();
}
function hideSettings() {
  tapGuard();
  const was = !$("settings-view").hidden;
  $("settings-view").hidden = true;
  settingsPage = "main";
  if (was) overlayClosed();
}
function closeSettings() {
  if ($("settings-view").hidden) return false;
  if (settingsPage !== "main") { const to = settingsFrom || "main"; settingsFrom = null; showSettingsPage(to, true); } else hideSettings();
  return true;
}
// Asetukset → Sanakortti: tallennettujen ääntämisten määrä, enimmäiskoko ja tyhjennys
function renderTtsStore() {
  const seg = $("tts-limit-seg");
  if (!seg) return;
  if (!seg.children.length) {
    seg.innerHTML = TTS_LIMITS.map((mb) => `<button type="button" role="radio" data-mb="${mb}"></button>`).join("");
  }
  for (const b of seg.children) {
    b.textContent = fmtBytes(Number(b.dataset.mb) * 1048576);
    b.setAttribute("aria-checked", String(Number(b.dataset.mb) === (settings.ttsLimitMb || 1024)));
  }
  const info = $("tts-store-info");
  ttsStoreStats().then((st) => {
    info.textContent = !st ? t("ttsNone") : st.n ? t("ttsStoreInfo", st.n, fmtBytes(st.bytes), fmtBytes((settings.ttsLimitMb || 1024) * 1048576)) : t("ttsNone");
    $("tts-clear").disabled = !st || !st.n;
  });
}
function bindTtsStore() {
  if (!$("tts-limit-seg")) return;
  $("tts-limit-seg").addEventListener("click", (e) => {
    const b = e.target.closest("[data-mb]");
    if (!b || Number(b.dataset.mb) === settings.ttsLimitMb) return;
    settings.ttsLimitMb = Number(b.dataset.mb);
    saveSettings();
    renderTtsStore();
    ttsStoreApplyLimit().then(renderTtsStore);
  });
  $("tts-clear").onclick = () => $("tts-clear-dlg").showModal();
  $("tts-clear-cancel").onclick = () => $("tts-clear-dlg").close();
  $("tts-clear-ok").onclick = async () => {
    $("tts-clear-dlg").close();
    await ttsStoreClear();
    toast(t("ttsCleared"));
    renderTtsStore();
  };
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindTtsStore); else bindTtsStore();

function renderSettingsSummary() {
  if (window.omRenderSettings) window.omRenderSettings();  // Omat listat (omat.js)
  if (!$("settings-view") || $("settings-view").hidden) return;
  if (typeof bkRender === "function") bkRender();  // varmuuskopion rivi käyttöliittymän kielellä (QoL 11.12.: jäi suomeksi)
  const set = (id, text) => { if ($(id)) $(id).textContent = text; };
  const size = settings.textSize === "system" ? t("sumTextSystem") : t("sumText", settings.textSize);
  set("sum-look", [UI_LANGUAGES[settings.uiLang].name, t("sumTheme")[settings.theme] || "", size].filter(Boolean).join(" · "));
  const colors = t("gradeColors");
  const gradeSum = settings.showGrade ? `${colors[settings.gradeGd]}/${colors[settings.gradeHd]}` +
    (settings.gradeUnderline ? `, ${t("sumUnderline")}` : "") : "";
  set("sum-card", t(settings.showGrade ? "sumGradeOn" : "sumGradeOff") + (gradeSum ? ` (${gradeSum})` : ""));
  set("sum-sound", [settings.voice, t("sumPacks")].join(" · "));  // QoL 11.12.: äänet omalla sivullaan  // äänipaketit tällä sivulla (käyttäjä 10.12.)
  const langs = [...activeExtraLangs().map((l) => capitalize(langName(l))), ...(settings.skolt ? [capitalize(langName("sms"))] : [])];
  // Kokeelliset käännökset ovat Käännöskielet-sivulla (2026-11-21): päällä olevien määrä yhteenvetoon
  const expOn = [...({ fi: ["tableTr", "pivotFin"], nb: ["tableTr", "apertium"], en: ["engMt"] }[settings.uiLang] || []),
    ...(activeExtraLangs().includes("spa") ? ["spaMt"] : []), "deuMt", "pair",
    // Englannin konekäännökset näkyvät ja vaikuttavat myös, kun englanti on muissa kielissä (exp-engmt-row)
    ...(settings.uiLang !== "en" && activeExtraLangs().includes("eng") ? ["engMt"] : [])].filter((k) => settings.exp[k]).length
    + (settings.gameSmn && activeExtraLangs().includes("smn") ? 1 : 0);  // inari minipelissä ja sanastoissa (inarin alakohta)
  set("sum-langs", (langs.length ? langs.join(", ") : t("sumNone")) + (expOn ? ` · ${t("experimental")}: ${expOn}` : ""));
  const fi = settings.uiLang === "fi";
  const tools = [settings.game ? t("minipeli") : "", settings.exp.ocr && window.SatniOcr ? t("expOcr") : "",
    settings.exp.lause && lauseUiOk() ? t("lauseTitle") : "", settings.exp.kg && !$("exp-kg-row")?.hidden ? t("expKg") : "", settings.letterRow ? t("letterRow") : ""].filter(Boolean);
  set("sum-tools", tools.join(", "));
  set("sum-history", t("sumHistory", settings.history.length));
  set("sum-clear", t("sumHistory", settings.history.length));
  set("sum-about", $("about-version").textContent);
  for (const b of document.querySelectorAll("#theme-seg [data-theme-opt]")) b.setAttribute("aria-checked", b.dataset.themeOpt === settings.theme);
  for (const b of document.querySelectorAll("#textsize-seg [data-size]")) b.setAttribute("aria-checked", b.dataset.size === String(settings.textSize));
  for (const b of document.querySelectorAll("#extraview-seg [data-xview]")) b.setAttribute("aria-checked", b.dataset.xview === (settings.extraView || "full"));
}
// Lause suomeksi ja norjaksi (käyttäjä 08.12.: "make it work on Norwegian too"); norjaksi saame -> norja (kuvan lausekone),
// englanniksi ei (englannin käännökset enimmäkseen konekäännöksiä)
// Englanti -> saame (lauseet-en.js, 09.12.): kaikissa versioissa 1.6.0:sta (käyttäjä 14.12.)
// Englannin Lause: DEV ja BETA (09.12.: englanti samanveroiseksi; julkaistuun versioon, kun laatu on mitattu käyttäjän kanssa)
// Englanti myös julkaistussa versiossa (käyttäjä 14.12.: 1.5.0:n muutosloki lupasi sen, mutta se oli vain DEV/BETA-kokeilu)
const lauseEnOk = () => typeof lauseEnTranslate === "function";
function lauseUiOk() { return settings.uiLang === "fi" || settings.uiLang === "nb" || (settings.uiLang === "en" && lauseEnOk()); }
function bindSettings() {
  $("settings-btn").onclick = openSettings;
  $("settings-back").onclick = () => closeSettings();
  $("settings-close").onclick = hideSettings;
  $("settings-about").onclick = () => $("about").showModal();
  $("settings-view").addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]");
    if (go) { showSettingsPage(go.dataset.go); return; }
    const theme = e.target.closest("[data-theme-opt]");
    if (theme) { settings.theme = theme.dataset.themeOpt; saveSettings(); applyTheme(); }
    const xv = e.target.closest("[data-xview]");
    if (xv) { settings.extraView = xv.dataset.xview; saveSettings(); if (state.results.length) searchAgainKeepingWord(); }
    const size = e.target.closest("[data-size]");
    if (size) { settings.textSize = size.dataset.size === "system" ? "system" : Number(size.dataset.size); saveSettings(); applyTextSize(); }
    setTimeout(renderSettingsSummary, 0);
  });
  $("settings-view").addEventListener("change", () => setTimeout(renderSettingsSummary, 0));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open]") && closeSettings()) e.preventDefault();
  });
  // Androidin takaisin-ele (MainActivity: closeOcr): ensin avoin ikkuna (esim. kokeilun hyväksyntä), sitten asetukset
  const closeOcrBase = window.closeOcr;
  window.closeOcr = () => {
    if (!$("settings-view").hidden) {
      const d = topDialog();
      if (d) { d.close(); return true; }
      return closeSettings();
    }
    return closeOcrBase ? closeOcrBase() : false;
  };
  overlayLayerFns.push(() => (!$("settings-view").hidden && settingsPage !== "main" ? 1 : 0));
  // Kieli vaihtui asetuksissa: otsikko ja yhteenvedot uudelleen
  const setUiBase = window.setUiLanguage;
  window.setUiLanguage = (code) => { setUiBase(code); renderGradeSwatches(); if (!$("settings-view").hidden) showSettingsPage(settingsPage); };
  // Astevaihtelun värit ja alleviivaus
  const gradeChanged = () => { saveSettings(); applyGradeStyle(); renderSettingsSummary(); };
  for (const grade of ["gd", "hd"]) {
    $(`${grade}-swatches`).onclick = (e) => {
      const b = e.target.closest("[data-color]");
      if (!b) return;
      settings[grade === "gd" ? "gradeGd" : "gradeHd"] = b.dataset.color;
      gradeChanged();
    };
  }
  $("grade-cvd").onclick = () => { settings.gradeGd = "blue"; settings.gradeHd = "orange"; gradeChanged(); };
  $("grade-underline").onchange = (e) => { settings.gradeUnderline = e.target.checked; gradeChanged(); };
  applyGradeStyle();
  applyTextSize();
}

// Viimeksi haetut ja suosikit (enintään 10) tyhjän hakukentän napautuksella; aloitussivulla niitä ei enää ole, historia ja suosikit
// ovat myös Lisää-valikossa (käyttäjä 2026-12-03)
// Vain haetut sanat (suosikki tähdellä). Suosikit eivät enää täytä tyhjiä paikkoja (käyttäjä 05.12., yötesti: alle neljän
// sanan historia täyttyi suosikeista otsikon "Viimeksi haetut" alla); suosikit ovat Lisää-valikossa
function recentWords() {
  const favs = new Set(settings.favourites);
  return settings.history.filter((w) => typeof w === "string" && w.trim()).slice(0, 10).map((w) => ({ recent: w, fav: favs.has(w) }));
}
// Neljä viimeisintä merkityksineen (käyttäjä 2026-12-03: kahdeksan peitti puoli sivua); loput Lisää-valikon historiassa
function recentSuggestions() {
  return recentWords().slice(0, 4).map((r) => {
    const rows = db ? all("SELECT * FROM dictionary WHERE sme_lemma = ? ORDER BY COALESCE(freq, 0) DESC", [r.recent]) : [];
    return { ...r, mean: rows.map((w) => translationOf(w, 1)).find(Boolean) || "" };  // dii: ensimmäinen rivi, jolla on käännös
  });
}
const RECENT_ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/></svg>';

// --- Tekstintunnistus valokuvasta (vain Android-sovellus: Ocr.java, window.SatniOcr) ---

// ML Kitin yleinen latinalainen malli ei tunne kaikkia saamen kirjaimia: tarkkeet jäävät pois (čáhci -> cahci)
// tai tilalle tulee samannäköinen merkki (ð voi olla d tai đ, joten se palautetaan ensin d:ksi). Sana korjataan
// muotoon, joka löytyy sanakirjasta perusmuotona tai taivutusmuotona (enintään kolme korjattua kirjainta,
// vähiten korjauksia ensin).
// Myös vietnamin yhdistelmäkirjaimet (ávvudii -> ấvvudii) ja q (gudnin -> qudnin): saamessa ei ole q:ta (Yle-koe 2026-11-18)
const OCR_LOOKALIKES = { "ð": "d", "ɖ": "d", "η": "n", "ţ": "t", "ş": "s", "ș": "s", "ć": "c", "ż": "z",
  "ấ": "á", "ắ": "á", "ầ": "á", "ả": "á", "ẩ": "á", "ẳ": "á", "ạ": "a", "ą": "a", "q": "g", "ı": "i", "ņ": "ŋ", "ü": "ii" };
const OCR_DIACRITICS = { a: "á", c: "č", d: "đ", n: "ŋ", s: "š", t: "ŧ", z: "ž" };

// Kaksoiskirjaimen kokeilujärjestys: ensin i ja j (yleisimmät: sámiid, lijjii), sitten konsonantit, viimeisenä muut
// vokaalit. Lyhyitä sanoja (va, pa) ei tuplata: niistä tuli vääriä sanoja (uutiskoe 2026-11-18).
function doubleOrder(chars, norm = (c) => c) {
  const rank = (c) => (/[ij]/.test(c) ? 0 : /[aáâäeéioóuüyåæø]/.test(c) ? 2 : 1);
  return chars.map((c, i) => i).filter((i) => /\p{L}/u.test(chars[i]) && norm(chars[i]) !== norm(chars[i + 1] || "") && norm(chars[i]) !== norm(chars[i - 1] || ""))
    .sort((a, b) => rank(chars[a]) - rank(chars[b]) || a - b);
}

// --- Inarin- ja koltansaame kuvassa (smn_data.py, sms_data.py; export_web_data.py: {kieli}_words, _forms, _cmp) ---
// Muodot haetaan tarkkeettomalla asulla (fold), koska tunnistus lukee â:n, đ:n ja ŋ:n usein väärin (mäksid = mäksiđ,
// mangâčyet = maŋgâčyet; Anarâš aavis -kuvakaappaukset 2026-11-18). Kuvan sanaa lähin oikea asu valitaan.
// Koltasta myös pehmennysmerkki ʹ pois (tunnistus lukee sen ':ksi tai jättää pois), ǥ -> g, ʒ -> z.
const MINOR = ["smn", "sms"];
const isMinor = (lang) => MINOR.includes(lang);
function minorFold(lang, s) {
  let f = (s || "").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/ŋ/g, "n").replace(/ŧ/g, "t");
  if (lang === "sms") f = f.replace(/[ʹ'’ʼ]/g, "").replace(/ǥ/g, "g").replace(/ʒ/g, "z");
  return f;
}
const smnFold = (s) => minorFold("smn", s);
const MINOR_LOOKALIKES = {
  smn: { ...OCR_LOOKALIKES, "ấ": "â", "ầ": "â", "ắ": "â", "å": "š" },
  sms: { ...OCR_LOOKALIKES, "'": "ʹ", "’": "ʹ", "ʼ": "ʹ", "ấ": "â", "ầ": "â" },
};
// Liitepartikkelit (lii-uv, mäksimgin): sana haetaan ilman niitä
const MINOR_CLITICS = { smn: ["uv", "ub", "gin", "ge", "han", "hân", "pâ", "pa"], sms: [] };
// Ei ennen tietokannan latausta: kuvan kielivalikko piirretään jo käynnistyksessä (applyOcrLook), ja haku tyhjään
// tietokantaan kaatoi koko käynnistyksen (DEV 2026111811, Samsung)
// Inari ja koltta omissa tiedostoissaan (data/satni-smn.db.gz, satni-sms.db.gz): ladataan vain, kun kieli on valittu
// kuvan kieleksi asetuksista (Valokuvahaku → Kuvan kielet), ja suljetaan, kun valinta poistetaan. Muistia säästyy
// noin 25-35 Mt kieltä kohden niiltä, jotka eivät kieliä käytä (Samsung 2026-11-18: koko sovellus 193-224 Mt).
const minorDb = {}, minorLoading = {};
const hasMinor = (lang) => !!minorDb[lang];
function mall(lang, sql, params = []) {
  const stmt = minorDb[lang].prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}
function loadMinor(lang) {
  if (minorDb[lang] || !db) return Promise.resolve();
  return (minorLoading[lang] ||= loadMinorNow(lang));
}
async function loadMinorNow(lang) {
  try {
    // Android-sovelluksessa natiivisti (ei 25-33 Mt:n kopiota sivun muistiin); muuten tai virheessä sql.js:llä
    let mdb = await openNativeExtra(lang);
    if (!mdb) {
      const res = await fetch(`data/satni-${lang}.db.gz`);
      if (!res.ok) return;
      const raw = new Uint8Array(await res.arrayBuffer());
      // Palvelin voi jo purkaa gzipin (Content-Encoding); puretaan vain jos tiedosto on yhä pakattu
      const bytes = raw[0] === 0x1f && raw[1] === 0x8b
        ? new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()) : raw;
      mdb = new (await ensureSqlModule()).Database(bytes);
    }
    if (!settings.ocrLangs.includes(lang) || !photoData.wanted) { mdb.close(); return; }  // valinta poistettiin tai muisti vapautettiin latauksen aikana
    minorDb[lang] = mdb;
    delete minorCmpCache[lang];
    applyOcrLook();
    // Kuva auki: sanat haetaan uudelleen, nyt myös tällä kielellä
    if (ocr && !$("ocr-view").hidden && ocr.langsKey !== settings.ocrLangs.join()) { ocr.autoDir = true; findOcrWords(); }
  } catch (e) {
    console.warn("loadMinor", lang, e.message);
  } finally {
    minorLoading[lang] = null;
  }
}
// Suomen sanaparit (data/satni-fin-ngram.db.gz; Leipzig Corpora Collection, CC BY): vaihtoehtojen järjestys
// lausenäkymässä. Ladataan valokuvahaun kanssa; ilman sitä järjestys on sääntöjen mukainen.
// Kieli: suomi (fin) tai norja (nob) käyttöliittymän kielen mukaan; vaihto lataa toisen tiedoston
let ngramDb = null, ngramLoading = null, ngramLang = null;
// Sanaparitiedoston kieli käännöskielen mukaan: suomi, norja tai englanti (09.12.: englanti, Leipzig eng_news_2023 +
// eng_wikipedia_2016, CC BY)
const ngramLangOf = () => (settings.lang === "nob" ? "nob" : settings.lang === "eng" ? "eng" : "fin");
function loadNgram() {
  const lang = ngramLangOf();
  if ((ngramDb && ngramLang === lang) || !db) return Promise.resolve();
  return (ngramLoading ||= loadNgramNow(lang));
}
// Sanakirjahaku (yhdyssana, jota ei ole sanakirjassa) voi ladata sanaparit myös ilman kuvanäkymää; ne vapautetaan
// kahden minuutin päästä viimeisestä tällaisesta hausta, jos kuvanäkymä ei niitä tarvitse
let ngramForSearch = false, ngramSearchTimer = null;
function ngramForSearchDone() {
  clearTimeout(ngramSearchTimer);
  ngramSearchTimer = setTimeout(() => {
    ngramForSearch = false;
    if (!photoData.wanted && ngramDb) { ngramDb.close(); ngramDb = null; ngramStmts = null; ngramLang = null; }
  }, 120000);
}
async function loadNgramNow(lang) {
  try {
    let ndb = await openNativeExtra(`${lang}-ngram`);  // Android: natiivisti, muuten sql.js
    if (!ndb) {
      const res = await fetch(`data/satni-${lang}-ngram.db.gz`);
      if (!res.ok) return;
      const raw = new Uint8Array(await res.arrayBuffer());
      const bytes = raw[0] === 0x1f && raw[1] === 0x8b
        ? new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()) : raw;
      ndb = new (await ensureSqlModule()).Database(bytes);
    }
    if (!photoData.wanted && !ngramForSearch) { ndb.close(); return; }  // muisti vapautettiin latauksen aikana
    if (ngramDb && ngramDb !== ndb) ngramDb.close();
    ngramDb = ndb;
    ngramLang = lang;
  } catch (e) {
    console.warn("loadNgram", e.message);
  } finally {
    ngramLoading = null;
    // Kieli vaihtui latauksen aikana (fi -> nb -> fi nopeasti): uusi lataus ohitettiin, joten ladataan nyt nykyisen
    // kielen tiedosto (muuten suomen lauseet järjestyivät norjan sanaparien mukaan; yötesti 2026-11-19)
    if (ngramLangOf() !== lang && settings.exp.ocr && window.SatniOcr && photoData.wanted) loadNgram();
  }
}
// Sanaparitiedoston yksittäiset haut (yhdyssanan käännöksen valinta): valmistellut kyselyt muistissa tiedostoa kohden
let ngramStmts = null;
function ngramQ() {
  if (!ngramDb) return null;
  if (ngramStmts?.db !== ngramDb) {
    ngramStmts = { db: ngramDb, id: prepareOne(ngramDb, "SELECT id FROM fin_vocab WHERE w = ?"), bi: prepareOne(ngramDb, "SELECT n FROM fin_bigram WHERE a = ? AND b = ?"), ids: new Map() };
    try { ngramStmts.uni = prepareOne(ngramDb, "SELECT n FROM fin_unigram WHERE id = ?"); } catch (e) { /* vanha tiedosto */ }
  }
  const q = ngramStmts;
  const id = (w) => { if (!q.ids.has(w)) { q.id.bind([w]); q.ids.set(w, q.id.step() ? q.id.get()[0] : 0); q.id.reset(); } return q.ids.get(w); };
  const one = (st, params) => { st.bind(params); const n = st.step() ? st.get()[0] : 0; st.reset(); return n; };
  return {
    uni: (w) => { const x = id(w); return x && q.uni ? one(q.uni, [x]) : 0; },
    bi: (a, b) => { const x = id(a), y = id(b); return x && y ? one(q.bi, [x, y]) : 0; },
  };
}
// Yhdyssanan käännös suomeksi sen mukaan, mikä on suomea (Leipzigin sanojen yleisyys): osien merkitysvaihtoehdot ja
// alkuosa perus- tai genetiivimuodossa, yhteen tai erikseen kirjoitettuna (algâ + mudo = alkuvaihe, ei alkioaste;
// sääʹm + ǩiõl = saamen kieli). cands = osien perusmuotoiset vaihtoehdot. null, jos mikään ei esiinny korpuksessa.
// Norja (käyttäjä 09.12.: norja samanveroiseksi): alkuosa perusmuodossa tai liitekirjaimella (-s-, -e-), yhteen
// kirjoitettuna, tai kaksi sanaa erikseen; vain korpuksessa esiintyvä yhdistelmä (ei arvattuja sanoja)
function chooseCompoundNob(cands) {
  const q = ngramLang === "nob" ? ngramQ() : null;
  if (!q || cands.length < 2 || cands.length > 3 || cands.some((c) => !c.length)) return null;
  const heads = cands.slice(0, -1).map((list) => list.slice(0, 3).flatMap((w, r) => { const x = w.toLowerCase(); return /\s/.test(x) ? [] : [[x, r], [x + "s", r + 0.2], ...(/e$/.test(x) ? [] : [[x + "e", r + 0.3]])]; }));
  const lasts = cands[cands.length - 1].slice(0, 3).map((w, r) => [w.toLowerCase(), r]).filter(([w]) => !/\s/.test(w));
  const combos = heads.reduce((acc, list) => acc.flatMap((a) => list.map((h) => [...a, h])), [[]]);
  let best = null;
  for (const hs of combos) for (const [last, lr] of lasts) {
    const rank = hs.reduce((n, h) => n + h[1], 0) + lr, glue = hs.map((h) => h[0]).join("") + last;
    const nj = q.uni(glue);
    if (nj > 0) { const sc = Math.log(nj) + 1.5 - 0.4 * rank; if (!best || sc > best.sc) best = { sc, prefix: hs.map((h) => h[0]).join(""), last }; }
    if (hs.length === 1 && hs[0][1] === Math.floor(hs[0][1])) {  // kaksi sanaa: vain perusmuotoinen alkuosa (samisk kultur)
      const nb2 = q.bi(hs[0][0], last);
      if (nb2 > 0) { const sc = Math.log(nb2) - 0.4 * rank; if (!best || sc > best.sc) best = { sc, prefix: hs[0][0] + " ", last }; }
    }
  }
  return best;
}
// Englanti (09.12.): yhdyssana joko yhteen kirjoitettuna (fishbone) tai kahtena sanana (fishing boat), vain korpuksessa
// esiintyvä yhdistelmä; alkuosa perusmuodossa (englannissa ei liitekirjaimia)
function chooseCompoundEng(cands) {
  const q = ngramLang === "eng" ? ngramQ() : null;
  if (!q || cands.length !== 2 || cands.some((c) => !c.length)) return null;
  let best = null;
  for (const [h, hr] of cands[0].slice(0, 3).map((w, r) => [w.toLowerCase(), r])) {
    if (/\s/.test(h)) continue;
    for (const [last, lr] of cands[1].slice(0, 3).map((w, r) => [w.toLowerCase(), r])) {
      if (/\s/.test(last)) continue;
      const rank = hr + lr, nj = q.uni(h + last), n2 = q.bi(h, last);
      if (nj > 0) { const sc = Math.log(nj) + 1 - 0.4 * rank; if (!best || sc > best.sc) best = { sc, prefix: h, last }; }
      if (n2 > 1) { const sc = Math.log(n2) - 0.4 * rank; if (!best || sc > best.sc) best = { sc, prefix: h + " ", last }; }
    }
  }
  return best;
}
let finCmpByWord = null;
function chooseCompoundFin(cands) {
  const q = ngramLang === "fin" && !window.NO_CMP_PICK ? ngramQ() : null;  // NO_CMP_PICK: vertailukoe
  if (!q || cands.length < 2 || cands.length > 3 || cands.some((c) => !c.length)) return null;
  const gen = (w) => translationForms("fin", w, "N")?.["Sg+Gen"];
  // Alkuosan muodot: perusmuoto, genetiivi ja suomen yhdyssanojen alkumuodot (fin_cmp: saamelais-, kielen-)
  if (!finCmpByWord && hasTable("fin_cmp")) {
    finCmpByWord = new Map();
    for (const r of all("SELECT stem, word FROM fin_cmp")) (finCmpByWord.get(r.word) || finCmpByWord.set(r.word, []).get(r.word)).push(r.stem);
  }
  // Kolmas kenttä: kelpaako sana kaksiosaisen ilmauksen alkuun (genetiivi tai adjektiivi: perheen talo, sateinen sää).
  // Pelkkä substantiivin perusmuoto ei kelpaa: korpuksen "putki voi" (putki + voi-verbi) ei ole poronvoi.
  const forms = (w, r) => {
    const out = [[w, r, !!translationForms("fin", w, "A")]], g = gen(w);
    if (g && g !== w) out.push([g, r + 0.3, true]);
    for (const st of finCmpByWord?.get(w) || []) if (!out.some(([x]) => x === st)) out.push([st, r + 0.2, /n$/.test(st)]);
    return out;
  };
  const heads = cands.slice(0, -1).map((list) => list.slice(0, 3).flatMap((w, r) => forms(w, r)));
  const lasts = cands[cands.length - 1].slice(0, 3).map((w, r) => [w, r]);
  let best = null;
  const combos = heads.reduce((acc, list) => acc.flatMap((a) => list.map((h) => [...a, h])), [[]]);
  for (const hs of combos) for (const [last, lr] of lasts) {
    const rank = hs.reduce((n, h) => n + h[1], 0) + lr;
    const words = [...hs.map((h) => h[0]), last].map((w) => w.toLowerCase());
    if (words.some((w) => /\s/.test(w))) continue;
    // Yhteen (vokaalien kohdatessa yhdysmerkillä: alku-urheilu) tai kahdessa osassa (vain kaksiosainen: saamen kieli)
    const glue = words.reduce((acc, w) => acc + (acc && /[aeiouyäö]$/.test(acc) && acc.slice(-1) === w[0] ? "-" : "") + w, "");
    const nj = q.uni(glue);
    if (nj > 0) { const sc = Math.log(nj) + 1.5 - 0.4 * rank; if (!best || sc > best.sc) best = { sc, heads: hs.map((h) => h[0]), last, spaced: false, glue }; }
    if (words.length === 2 && hs[0][2]) {
      const nb = q.bi(words[0], words[1]);
      if (nb > 0) { const sc = Math.log(nb) - 0.4 * rank; if (!best || sc > best.sc) best = { sc, heads: hs.map((h) => h[0]), last, spaced: true }; }
    }
  }
  if (!best) {
    // Ei korpuksessa: yleisin merkitys kullekin osalle ja alkuosa yhdyssanan alkumuodossa (sámi + giella =
    // saamelaiskieli, ei saamelainenansa; monikko ilman t:tä: saamelaiskäräjät + laki = saamelaiskäräjälaki)
    const pickW = (list) => list.slice(0, 3).map((w, r) => [w, Math.log1p(q.uni(w.toLowerCase())) - 0.5 * r]).sort((a, b) => b[1] - a[1])[0][0];
    const stem = (w) => {
      const st = (finCmpByWord?.get(w) || []).filter((x) => !/n$/.test(x) || x === w).sort((a, b) => a.length - b.length)[0];
      return st || (/[aeiouyäö]t$/.test(w) ? w.slice(0, -1) : w);
    };
    const hs = cands.slice(0, -1).map((list) => stem(pickW(list))), last = pickW(cands[cands.length - 1]);
    if (hs.some((h) => /\s/.test(h)) || /\s/.test(last)) return null;
    return { prefix: hs.join("").toLowerCase(), last, guessed: true };
  }
  const prefix = best.spaced ? best.heads[0] + " " : best.glue.slice(0, best.glue.length - best.last.length);
  return { prefix, last: best.last };
}
function unloadMinor(lang) {
  minorDb[lang]?.close();
  delete minorDb[lang];
  delete minorCmpCache[lang];
}
// Kuvahaun lisätiedostot (inari, koltta, sanaparit) muistiin vasta, kun kuvanäkymä avataan, ja pois, kun kuvaa ei ole
// käytetty PHOTO_IDLE_MS:ään (kuvanäkymä ja lausenäkymä kiinni tai sovellus taustalla). Säästää 30-100 Mt niiltä,
// jotka eivät käytä kuvahakua tai käyttävät sitä harvoin (Nothing Phone 2026-11-18: kaikki päällä 610-653 Mt).
// Kuva ja sen sanat säilyvät; palatessa tiedostot ladataan uudelleen (puhelimessa noin 0,5-2 s, kehä näkyy).
const PHOTO_IDLE_MS = 10 * 60 * 1000;
const photoData = { wanted: false, lastUsed: 0 };
const photoEnabled = () => !!(settings.exp.ocr && window.SatniOcr);
const photoInUse = () => !document.hidden && (!$("ocr-view").hidden || !$("sent-view").hidden);
// Valitut kuvan kielet ladataan, muut suljetaan (kuvanäkymän avaus ja asetusten muutos); lupaus täyttyy, kun ladattu
function syncMinorDbs() {
  if (!photoEnabled()) photoData.wanted = false;  // kuvahaku pois: seuraavan kerran vasta kuvanäkymää avattaessa
  const want = photoEnabled() && photoData.wanted ? settings.ocrLangs : [];
  const loads = [];
  for (const lang of MINOR) if (want.includes(lang)) loads.push(loadMinor(lang)); else unloadMinor(lang);
  if (photoEnabled() && photoData.wanted) loads.push(loadNgram());
  else if (ngramDb) { ngramDb.close(); ngramDb = null; ngramStmts = null; ngramLang = null; }
  return Promise.all(loads);
}
const photoDataMissing = () => photoEnabled() && db
  && (settings.ocrLangs.some((l) => MINOR.includes(l) && !minorDb[l]) || !ngramDb || ngramLang !== ngramLangOf());
function ensurePhotoData() {
  photoData.wanted = true;
  photoData.lastUsed = Date.now();
  return syncMinorDbs();
}
function releasePhotoData() {
  photoData.wanted = false;
  syncMinorDbs();
}
setInterval(() => {
  if (!photoData.wanted) return;
  if (photoInUse()) photoData.lastUsed = Date.now();
  else if (Date.now() - photoData.lastUsed > PHOTO_IDLE_MS) releasePhotoData();
}, 60 * 1000);
// Testeille: window.satniPhotoRelease() vapauttaa heti
window.satniPhotoRelease = releasePhotoData;
const hasSmn = () => hasMinor("smn");
function minorMatcher(lang) {
  const st = minorDb[lang].prepare(`SELECT surface FROM ${lang}_forms WHERE fold = ?`);
  const looks = MINOR_LOOKALIKES[lang], clitics = MINOR_CLITICS[lang], norm = (c) => minorFold(lang, c);
  const cache = new Map();
  // fold -> muodot. Sanan kaikki kokeiltavat asut (sellaisenaan, ilman liitepartikkelia, kaksoiskirjaimin) haetaan yhdellä
  // kyselyllä (prefetch): natiivissa SQLitessä jokaisella sillan kutsulla on kiinteä hinta (OnePlus Nord ~2 ms), joten
  // asu kerrallaan haku oli 2-3 kertaa hitaampi kuin sql.js:llä (vaihe 4). Tulos on sama kuin asu kerrallaan.
  const folds = new Map();
  const prefetch = (ws) => {
    const need = [...new Set(ws.map((w) => minorFold(lang, w)))].filter((f) => !folds.has(f));
    for (let i = 0; i < need.length; i += SQL_IN_CHUNK) {
      const part = need.slice(i, i + SQL_IN_CHUNK);
      for (const f of part) folds.set(f, new Set());
      for (const r of mall(lang, `SELECT fold, surface FROM ${lang}_forms WHERE fold IN (${part.map(() => "?").join(",")})`, part)) folds.get(r.fold).add(r.surface);
    }
  };
  const lookup = (w) => {
    const f = minorFold(lang, w);
    if (!folds.has(f)) {
      st.bind([f]);
      const out = new Set();
      while (st.step()) out.add(st.get()[0]);
      st.reset();
      folds.set(f, out);
    }
    return [...folds.get(f)];
  };
  const best = (w, cands) => {
    if (!cands.length) return null;
    if (cands.includes(w)) return w;
    const chars = [...w], diff = (c) => [...c].reduce((n, ch, i) => n + (ch !== chars[i]), 0) + Math.abs([...c].length - chars.length);
    return cands.sort((a, b) => diff(a) - diff(b))[0];
  };
  // Asut, joita correct kokeilee (sama järjestys): sellaisenaan, ilman liitepartikkelia ja kaksoiskirjaimin
  const triesOf = (w) => {
    const chars = [...w], tries = [w];
    for (const c of clitics) if (w.length > c.length + 2 && w.endsWith(c)) tries.push(w.slice(0, -c.length));
    if (chars.length >= 4 && chars.length <= 20) {
      for (const i of doubleOrder(chars, norm)) tries.push([...chars.slice(0, i + 1), chars[i], ...chars.slice(i + 1)].join(""));
    }
    return tries;
  };
  const lower = (word) => [...word.toLowerCase()].map((c) => looks[c] || c).join("");
  const correct = (word) => {
    const w = lower(word);
    if ([...w].filter((c) => /\p{L}/u.test(c)).length < 2) return null;
    if (w.includes("-")) {
      const head = w.slice(0, w.lastIndexOf("-")), last = w.slice(w.lastIndexOf("-") + 1);
      return clitics.includes(last) ? correct(head) : correct(last);
    }
    prefetch(triesOf(w));  // kaikki alla kokeiltavat asut kerralla
    const hit = best(w, lookup(w));
    if (hit) return hit;
    for (const c of clitics) {
      if (w.length > c.length + 2 && w.endsWith(c)) {
        const h = best(w.slice(0, -c.length), lookup(w.slice(0, -c.length)));
        if (h) return h;
      }
    }
    // Kaksoiskirjain luettu yhdeksi (sáttá -> sátá, iärrás -> iärás, lijjii -> lijii, kevttim -> kevtim)
    const chars = [...w];
    if (chars.length >= 4 && chars.length <= 20) {
      for (const i of doubleOrder(chars, norm)) {
        const v = [...chars.slice(0, i + 1), chars[i], ...chars.slice(i + 1)].join("");
        const h = best(v, lookup(v));
        if (h) return h;
      }
    }
    // Sumea haku: useampi kaksoiskirjain ja väärin luettu yhdyssana (osat erikseen ocrMatches -> compound)
    if (chars.length >= 5 && !(capWord(word) && chars.length < 10)) {
      fuzzy ||= minorFuzzySearch(lang);
      const r = fuzzy.search(w);
      if (r && !r.parts) return r.word;
      if (r?.parts) compounds.set(word.toLowerCase(), { word: r.word, parts: r.parts.map((x) => x.stem), ids: r.parts.map((x) => x.id) });
    }
    return null;
  };
  let fuzzy = null;
  const compounds = new Map();
  return {
    correct: (w) => { if (!cache.has(w)) cache.set(w, correct(w)); return cache.get(w); },
    // Kuvan kaikkien sanojen asut yhdellä kyselyllä ennen sanoittaista korjausta (ocrMatches)
    prefetchWords: (list) => prefetch(list.flatMap((word) => lower(word).split("-").filter(Boolean).flatMap(triesOf))),
    compound: (word) => compounds.get(word.toLowerCase()) || null,
    free: () => { st.free(); fuzzy?.free(); },
  };
}
const smnMatcher = () => minorMatcher("smn");

// Inarin/koltan yhdyssana, jota ei ole sanakirjassa (tiervâsvuotâtipšo = tiervâsvuotâ + tipšo): loppuosa on kielen
// sana tai muoto, alkuosa yhdysmuoto ({kieli}_cmp, tarkistettu) tai substantiivin/adjektiivin perusmuoto tai yksikön
// genetiivi, enintään kolme alkuosaa. Haku tarkkeettomana. Pisin loppuosa ensin. Palauttaa [{stem, id}] tai null.
function splitMinorCompound(lang, word) {
  const w = [...word.toLowerCase()].map((c) => MINOR_LOOKALIKES[lang][c] || c).join("");
  if (w.length < 7 || !/^[\p{L}ʹ]+$/u.test(w) || !hasMinor(lang)) return null;
  // Kirjainkohtainen fold, jotta palat vastaavat kuvan kirjaimia (koltan ʹ poistuu: osa kuuluu edelliseen kirjaimeen)
  const map = [];
  let wf = "";
  [...w].forEach((ch, i) => { const f = minorFold(lang, ch); for (const c of f) { wf += c; map.push(i); } });
  if (!wf.length) return null;
  const orig = [...w], piece = (a, b) => orig.slice(map[a], b < wf.length ? map[b] : orig.length).join("");
  const subs = new Set();
  for (let i = 0; i < wf.length; i++) for (let j = i + 3; j <= wf.length; j++) subs.add(wf.slice(i, j));
  const list = [...subs], known = new Map(), left = new Map();
  for (let i = 0; i < list.length; i += 300) {
    const part = list.slice(i, i + 300), marks = part.map(() => "?").join(",");
    // Sama tarkkeeton asu useammalle sanalle (fáddáid / faddâ): kuvan kirjaimin täsmäävä ensin
    for (const r of mall(lang, `SELECT fold, surface, word_id AS id FROM ${lang}_forms WHERE fold IN (${marks}) ORDER BY word_id`, part)) {
      const at = wf.indexOf(r.fold), exact = at >= 0 && r.surface === piece(at, at + r.fold.length);
      if (!known.has(r.fold) || (exact && !known.get(r.fold).exact)) known.set(r.fold, { id: r.id, exact });
    }
    for (const r of mall(lang, `SELECT f.fold, MIN(f.word_id) AS id FROM ${lang}_forms f JOIN tags t ON t.id = f.tag_id
        JOIN ${lang}_words s ON s.id = f.word_id WHERE f.fold IN (${marks}) AND t.tag IN ('Lemma', 'Sg+Nom', 'Sg+Gen', 'Attr')
        AND s.pos IN ('N', 'A') GROUP BY f.fold`, part)) left.set(r.fold, r.id);
  }
  // Yhdysmuodot (tallennettu tarkkeineen) tarkkeettomina, kerran kielelle
  for (const sub of list) { const id = minorCmp(lang).get(sub); if (id && !left.has(sub)) left.set(sub, id); }
  const leftParts = (a, b, depth) => {
    const s = wf.slice(a, b);
    if (left.has(s)) return [[a, b]];
    if (depth >= 2) return null;
    for (let i = b - 3; i >= a + 3; i--) {
      if (!left.has(wf.slice(i, b))) continue;
      const head = leftParts(a, i, depth + 1);
      if (head) return [...head, [i, b]];
    }
    return null;
  };
  for (let i = 4; i <= wf.length - 3; i++) {
    if (!known.has(wf.slice(i))) continue;
    const head = leftParts(0, i, 0);
    if (head) return [...head.map(([a, b]) => ({ stem: piece(a, b), id: left.get(wf.slice(a, b)) })), { stem: piece(i, wf.length), id: known.get(wf.slice(i)).id }];
  }
  return null;
}
const splitSmnCompound = (word) => splitMinorCompound("smn", word);
const minorCmpCache = {};
function minorCmp(lang) {
  if (!minorCmpCache[lang]) {
    minorCmpCache[lang] = new Map();
    if (hasMinor(lang)) for (const r of mall(lang, `SELECT stem, word_id FROM ${lang}_cmp`)) minorCmpCache[lang].set(minorFold(lang, r.stem), r.word_id);
  }
  return minorCmpCache[lang];
}

// Inarin ja koltan sumea haku (kuten ocrFuzzySearch pohjoissaamelle): tarkkeettomassa asussa (fold: ʹ, ǩ, õ, đ, â
// eivät haittaa), joten kokeiltavana on kaksoiskirjain (luettu yhdeksi: lijjii -> lijii, ii -> i, tt -> t) ja yhdyssanan
// raja alkuosan (perusmuoto, Sg+Nom, Sg+Gen, Attr tai {kieli}_cmp) jälkeen. Palauttaa { word, parts: [{ stem, id }] | null }.
function minorFuzzySearch(lang) {
  const pre = prepareOne(minorDb[lang], `SELECT 1 FROM ${lang}_forms WHERE fold >= ? AND fold < ? LIMIT 1`);
  const ex = minorDb[lang].prepare(`SELECT surface, word_id FROM ${lang}_forms WHERE fold = ?`);
  const lf = prepareOne(minorDb[lang], `SELECT 1 FROM ${lang}_forms f JOIN tags t ON t.id = f.tag_id JOIN ${lang}_words s ON s.id = f.word_id
    WHERE f.fold = ? AND t.tag IN ('Lemma', 'Sg+Nom', 'Sg+Gen', 'Attr') AND s.pos IN ('N', 'A') LIMIT 1`);
  const memo = new Map();
  const cached = (k, fn) => { if (!memo.has(k)) memo.set(k, fn()); return memo.get(k); };
  const has = (s) => cached("p" + s, () => { pre.bind([s, s + "\uffff"]); const f = pre.step(); pre.reset(); return f; });
  // Polun etuliitteet erissä kuten ocrFuzzySearch: suora jatko kuvan kirjaimin yhdellä kyselyllä, samat vastaukset
  const chainStmts = [];
  const chainStmt = (k) => chainStmts[k] ||= minorDb[lang].prepare("SELECT " + Array.from({ length: k }, (_, j) =>
    `EXISTS (SELECT 1 FROM ${lang}_forms WHERE fold >= ?${2 * j + 1} AND fold < ?${2 * j + 2})`).join(", "));
  const prefetch = (probes, w, from) => {
    const need = fuzzyChainList(probes, w, from, (x) => memo.has("p" + x));
    if (!need.length) return;
    const st = chainStmt(need.length);
    st.bind(need.flatMap((x) => [x, x + "\uffff"]));
    const row = st.step() ? st.get() : [];
    st.reset();
    need.forEach((x, j) => memo.set("p" + x, !!row[j]));
  };
  const rows = (s) => cached("w" + s, () => { const out = []; ex.bind([s]); while (ex.step()) out.push(ex.get()); ex.reset(); return out; });
  const isLeft = (s) => cached("l" + s, () => { if (minorCmp(lang).has(s)) return true; lf.bind([s]); const f = lf.step(); lf.reset(); return f; });
  // Lähin oikea asu kuvan kirjaimista (fáddáid / faddâ)
  const pick = (fs, piece) => {
    const list = rows(fs), chars = [...piece];
    const diff = (c) => [...c].reduce((n, ch, i) => n + (ch !== chars[i]), 0) + Math.abs([...c].length - chars.length);
    return list.sort((a, b) => diff(a[0]) - diff(b[0]))[0] || null;
  };
  const search = (word, maxCost = 3, minLen = 5) => {
    const orig = [...[...word.toLowerCase()].map((c) => MINOR_LOOKALIKES[lang][c] || c).join("")];
    if (orig.length < minLen || orig.length > 40 || !orig.every((c) => /[\p{L}ʹ]/u.test(c))) return null;
    const w = [], map = [];
    orig.forEach((ch, i) => { for (const c of minorFold(lang, ch)) { w.push(c); map.push(i); } });
    const piece = (a, b) => orig.slice(map[a], b < w.length ? map[b] : orig.length).join("");
    // Tila: [hinta, kohta, osat [[alku, loppu, fold]], osan alku, nykyinen osa]
    const queue = [[0, 0, [], 0, ""]];
    const score = (r) => r.cost + 0.8 * (r.parts.length - 1) + 0.7 * r.parts.filter((x) => x[2].length < 4).length;
    let best = null, steps = 0;
    while (queue.length && steps++ < 3000) {
      let bi = 0;
      for (let i = 1; i < queue.length; i++) if (queue[i][0] < queue[bi][0]) bi = i;
      const [cost, i, parts, from, seg] = queue.splice(bi, 1)[0];
      if (best && cost > best.cost + 1.2) break;
      if (i === w.length) {
        if (seg && (!parts.length || seg.length >= 3) && rows(seg).length) {
          const r = { parts: [...parts, [from, i, seg]], cost };
          if (!best || score(r) < score(best)) best = r;
        }
        continue;
      }
      const ch = w[i];
      const dbl = /\p{L}/u.test(ch) && i < w.length - 1 && w[i + 1] !== ch && seg.slice(-1) !== ch;
      prefetch(dbl && cost + (/[ij]/.test(ch) ? 0.5 : 0.8) <= maxCost ? [seg + ch, seg + ch + ch] : [seg + ch], w, i + 1);
      if (has(seg + ch)) queue.push([cost, i + 1, parts, from, seg + ch]);
      // Ei sanan viimeistä kirjainta (vueiʹnet -> vueinett oli väärä korjaus, koltan testikuvat 2026-11-18)
      if (/\p{L}/u.test(ch) && i < w.length - 1 && w[i + 1] !== ch && seg.slice(-1) !== ch) {
        const c2 = cost + (/[ij]/.test(ch) ? 0.5 : 0.8);
        if (c2 <= maxCost && has(seg + ch + ch)) queue.push([c2, i + 1, parts, from, seg + ch + ch]);
      }
      if (seg.length >= (parts.length ? 3 : 4) && w.length - i >= 3 && parts.length < 3 && isLeft(seg)) queue.push([cost + 0.3, i, [...parts, [from, i, seg]], i, ""]);
    }
    if (!best) return null;
    const out = best.parts.map(([a, b, fs]) => { const r = pick(fs, piece(a, b)); return r ? { stem: r[0], id: r[1] } : null; });
    if (out.some((x) => !x)) return null;
    // Yksittäinen sana enintään kahdella i/j-tuplauksella tai yhdellä muulla: muuten liian kaukana kuvan sanasta
    if (out.length === 1 && best.cost > 1.0) return null;
    return { word: out.map((x) => x.stem).join(""), parts: out.length > 1 ? out : null, cost: best.cost };
  };
  return { search, free: () => { pre.free(); ex.free(); lf.free(); chainStmts.forEach((st) => st?.free()); } };
}

// Kielen sanan rivit (perusmuoto, sanaluokka, käännökset) kuvan muodolle; perusmuoto ensin
function minorRows(lang, surface) {
  return mall(lang, `SELECT DISTINCT w.* FROM ${lang}_forms f JOIN ${lang}_words w ON w.id = f.word_id
    WHERE f.fold = ? AND f.surface = ? ORDER BY (lower(w.lemma) = ?) DESC, w.id`, [minorFold(lang, surface), surface, surface]);
}
const smnRows = (surface) => minorRows("smn", surface);
// Käännös valitulla kielellä. Inari: suomi ja norja pohjoissaamen kautta, jos inarin sanakirjassa ei ole (≈; koe
// 2026-11-19 tunnetuilla inarin suomennoksilla: ensimmäinen sama 80 %, kolmesta jokin sama 87 %). Koltta: norja suoraan,
// pohjoissaame suoraan tai suomennoksen kautta (≈; dict-sms-mul:ssa pohjoissaame on vain noin 400 sanalle).
// via = välikieli ja sen sanat, jotka näytetään käännöksen alla (pohjoissaamen kautta: strategalaš).
function minorTransInfo(lang, row, to) {
  const uniq = (xs) => [...new Map(xs.map((x) => [x.normalize("NFC").toLowerCase(), x.normalize("NFC")])).values()];
  const direct = uniq(splitList(row[to] || "")).slice(0, 3);
  if (direct.length) return { text: direct.join(", "), via: null };
  if (lang === "smn" && (to === "nob" || to === "fin")) {
    const col = to === "nob" ? "nob_translation" : "finnish_translation", out = [], via = [];
    for (const sme of uniq(splitList(row.sme || "")).slice(0, 2)) {
      const r = all(`SELECT sme_lemma AS l, ${col} AS t FROM dictionary WHERE lemma_fold = ? AND ${col} != '' ORDER BY freq DESC LIMIT 1`, [fold(sme)])[0];
      if (!r) continue;
      if (!via.includes(r.l)) via.push(r.l);
      for (const x of splitList(r.t).slice(0, 2)) if (!out.includes(x)) out.push(x);
    }
    return out.length ? { text: "≈ " + out.slice(0, 3).join(", "), via: { lang: "sme", words: via } } : { text: "", via: null };
  }
  if (lang === "sms" && to === "sme" && hasTable("fin_items")) {
    const sme = [], via = [];
    for (const f of splitList(row.fin).slice(0, 2)) {
      const item = f.replace(/\s*\(.*$/, "");
      for (const r of all(`SELECT d.sme_lemma FROM fin_items i JOIN dictionary d ON d.id = i.word_id WHERE i.item = ?
          ORDER BY i.first, d.freq DESC LIMIT 2`, [item.toLowerCase()])) {
        if (!sme.includes(r.sme_lemma)) sme.push(r.sme_lemma);
        if (!via.includes(item)) via.push(item);
      }
    }
    return sme.length ? { text: "≈ " + sme.slice(0, 3).join(", "), via: { lang: "fin", words: via } } : { text: "", via: null };
  }
  return { text: "", via: null };
}
function minorTranslation(lang, row, to) { return minorTransInfo(lang, row, to).text; }
// Välikielen rivi kuplassa ja virheilmoituksessa: "pohjoissaamen kautta: strategalaš"
function viaText(via) { return via?.words?.length ? t(via.lang === "fin" ? "viaFin" : "viaSme", via.words.slice(0, 2).join(", ")) : ""; }
const smnTranslation = (row, to) => minorTranslation("smn", row, to);

// Kuvan sanan korjaukset muistiin kuvien ja suuntien yli (sama sana toistuu; suunnan vaihto ja automaattinen suunta
// ajavat haun uudelleen): sana -> { word, cmp }
const ocrCorrectCache = new Map();
// Isolla alkukirjaimella alkava sana (nimi?), mutta ei VERSAALIA otsikkoa (SÁMEDIGGI RAHPÁ): versaali tunnistetaan kuten
// pienaakkosin kirjoitettu (käyttäjä 2026-11-20: kirjainkoko ei saa vaikuttaa tunnistukseen)
// Kuvan alkuperäinen kirjoitusasu sanan haussa; jos alun iso I oli väärin luettu l (Iea = lea, ei nimi Lea), pienellä
const ocrOrig = (w) => (/^I/.test(w.clean || "") && (w.word || "")[0] === "l" ? (w.clean || "").toLowerCase() : w.clean);
const capWord = (s) => /^\p{Lu}/u.test(s) && !(/\p{L}{2}/u.test(s) && !/\p{Ll}/u.test(s));
function ocrCorrector() {
  // Olemassaolo erissä: kaikki sanan muunnelmat yhdellä kyselyllä (ennen jopa 525 kyselyä tuntematonta sanaa kohden,
  // noin 230 ms kuvaa kohden; profiili 2026-11-18)
  const batchExists = (cands) => {
    const found = new Set(), list = [...new Set(cands)], pxOnly = new Set();
    const q = (sql, params) => { for (const r of all(sql, params)) found.add(Object.values(r)[0]); };
    for (let i = 0; i < list.length; i += 250) {
      const part = list.slice(i, i + 250), marks = part.map(() => "?").join(",");
      const folds = part.map(fold), both = [...part, ...part.map(capitalize)], m2 = both.map(() => "?").join(",");
      for (const r of all(`SELECT lemma_fold AS v FROM dictionary WHERE lemma_fold IN (${marks})`, folds)) found.add("fold:" + r.v);
      q(`SELECT surface FROM paradigms WHERE surface IN (${m2})`, both);
      try { q(`SELECT surface FROM sme_passive WHERE surface IN (${m2})`, both); } catch (e) { /* vanha aineisto */ }
      try { q(`SELECT surface FROM sme_extra WHERE surface IN (${m2})`, both); } catch (e) { /* vanha aineisto */ }
      try { q(`SELECT surface FROM sme_variant WHERE surface IN (${marks})`, part.map((x) => x.toLowerCase())); } catch (e) { /* vanha aineisto */ }
      // Omistusliitemuodot (satni-px.db, 1.3.0): viesustis, bargguideamet, eatnistan
      for (const f of pxKnown(part)) if (!found.has(f)) { found.add(f); pxOnly.add(f); }
    }
    const exists = (w) => found.has("fold:" + fold(w)) || found.has(w) || found.has(capitalize(w));
    // Vain omistusliitemuotona tunnettu (linját = linjá + sinun), ei minkään sanan tavallinen muoto
    exists.pxOnly = (w) => pxOnly.has(w) && !found.has("fold:" + fold(w));
    return exists;
  };
  // Myös kaksi liitettä peräkkäin (leagoson, boađátgohan; testi 2026-11-28: Leagoson jäi kääntämättä)
  const stems = (w) => CLITICS.filter((c) => w.length > c.length + 1 && w.endsWith(c)).flatMap((c) => {
    const s = w.slice(0, -c.length);
    return [s, ...CLITICS.filter((d) => s.length > d.length + 1 && s.endsWith(d)).map((d) => s.slice(0, -d.length))];
  });
  const norm2 = (x) => x.replace(/(.)\1/g, "$1");  // kaksoiskirjaimet yhdeksi
  const correct = (word) => {
    const w = [...word.toLowerCase()].map((c) => OCR_LOOKALIKES[c] || c).join("");
    // Yhdysmerkkinen nimi (Biret-Iŋgá, Biret-Iŋggáin): viimeinen osa taipuu, joten se haetaan
    if (w.includes("-")) {
      const direct = batchExists([w, ...stems(w)]);
      if (direct(w) || stems(w).some(direct)) return { word: w };
      return correctCached(w.slice(w.lastIndexOf("-") + 1));
    }
    // Ehdokkaat samassa järjestyksessä kuin ennen: sana itse, 1–3 tarketta, kaksoiskirjain, kaksoiskirjain + tarke
    const cands = [w];
    // Pohjoissaamessa ei ole å:ta eikä ä:tä, mutta tunnistus lukee á:n usein niiksi (ráđđádallan -> råđđádallan,
    // käyttäjän kuva 2026-11-26). Sana itse ensin, koska nimissä ne ovat oikein (Håkon, Borås, Gävle); sitten kaikki
    // å/ä -> á. Vain vähintään 4 kirjaimen sanat eikä muita korjauksia samaan, muuten norjan sanoista tuli saamea
    // (må -> má, nå -> ná, både -> báđe); ä vasta 5 kirjaimesta (suomen äiti -> áiti)
    const aw = w.replace(/[åä]/g, "á");
    if (aw !== w && [...w].length >= (w.includes("ä") ? 5 : 4)) cands.push(aw);
    const spots = [...w].map((c, i) => (OCR_DIACRITICS[c] ? i : -1)).filter((i) => i >= 0).slice(0, 10);
    const variant = (picked) => [...w].map((c, i) => (picked.includes(i) ? OCR_DIACRITICS[c] : c)).join("");
    const combos = (k, from = 0) => (k === 0 ? [[]] : spots.slice(from).flatMap((sp, j) =>
      combos(k - 1, from + j + 1).map((rest) => [sp, ...rest])));
    for (let k = 1; k <= 3; k++) for (const picked of combos(k)) cands.push(variant(picked));
    // Kaksoiskirjain luettu yhdeksi (sámiid -> sámid, áššiid -> áššid, lii -> li, rávagirjji -> rávagirji; uutiskoe
    // 2026-11-18: yleisin lukuvirhe, 129 / 8 637 sanaa). Ensin pelkkä tuplaus, sitten tuplaus ja yksi tarke.
    // Kolmikirjaimisessa vain i ja j (ige -> iige, käyttäjän kuva 2026-11-26): muut tuplaukset tekivät lyhyistä
    // sanoista vääriä sanoja (va, pa), eikä niihin lisätä tarkkeita
    if (w.length >= 1 && w.length <= 20) {
      const chars = [...w], doubled = [];
      for (const i of doubleOrder(chars)) {
        // Saamen tarkkeelliset konsonantit myös lyhyessä sanassa (ožo -> ožžo, vino kuvakaappaus 2026-11-26)
        if (chars.length <= 3 && !/[ijčšžđŋŧ]/.test(chars[i])) continue;
        const v = [...chars.slice(0, i + 1), chars[i], ...chars.slice(i + 1)].join("");
        cands.push(v); doubled.push(v);
      }
      if (chars.length >= 4) for (const v of doubled) {
        const vc = [...v];
        for (let i = 0; i < vc.length; i++) if (OCR_DIACRITICS[vc[i]]) cands.push([...vc.slice(0, i), OCR_DIACRITICS[vc[i]], ...vc.slice(i + 1)].join(""));
      }
    }
    // Ylimääräinen á-tarke (čálálaččat -> čálalaččat, käyttäjän kuva 2026-11-27): tunnistus lisää joskus tarkkeen.
    // Yksi á -> a vasta tarkkeiden lisäysten ja tuplausten jälkeen (máhtá -> máhttá eikä máhta, iso testi) ja vain
    // vähintään 7 kirjaimen sanoissa (bádni, luettu sanasta bárdni, ei badni:ksi)
    if ([...w].length >= 7) [...w].forEach((c, i) => { if (c === "á") cands.push([...w].map((x, j) => (j === i ? "a" : x)).join("")); });
    // I, l ja i näyttävät monessa fontissa samalta (ii -> "li", lea -> "Iea", leat -> "Ieat"; käyttäjän kuva 2026-11-20):
    // viimeisinä ehdokkaina yksi tai kaksi vaihtoa i <-> l. Kokeillaan vain, jos mikään edellinen ei ole sana.
    // Suunta kuvan merkin mukaan: iso I -> l (Iea = lea); l -> i vain vähintään 4 kirjaimen sanassa, ei nimessä
    // (testipenkki: ia -> la, oll -> oli, dil -> dii, boaitto -> boaltto, Rauhal -> rauhai olivat vääriä)
    {
      const orig = [...word], chars = [...w];
      const spots = orig.length !== chars.length ? [] : chars.map((c, i) => (orig[i] === "I" || (c === "l" && chars.length >= 4 && !capWord(word)) ? i : -1)).filter((i) => i >= 0).slice(0, 8);
      const flip = (arr, i) => { const a = [...arr]; a[i] = a[i] === "i" ? "l" : "i"; return a; };
      for (const i of spots) cands.push(flip(chars, i).join(""));
      if (w.length >= 4) for (let a = 0; a < spots.length; a++) for (let b = a + 1; b < spots.length; b++) cands.push(flip(flip(chars, spots[a]), spots[b]).join(""));
    }
    const has = batchExists([...cands, ...cands.flatMap(stems)]);
    // Liitepartikkelin kanssa (válddátgo = válddát + -go, songe = son + -ge): haku tuntee nämä (queryDatabase)
    // Omistusliitemuoto korjauksena vain 3. persoonassa (kuvatesti 30.11.: seanggastis -> seaŋggastis oikein, mutta
    // birrat -> birrát ja juhkát -> juhkkát väärin: 2. persoonan muodot ovat tekstissä harvinaisia)
    const known = (c) => has(c) && (c === w || !has.pxOnly(c) || pxThird(c));
    let hit = cands.find((c) => known(c) || stems(c).some((x) => known(x)));
    // Kuvan sana tunnetaan vain omistusliitemuotona, mutta tuplattu kirjain antaa tavallisen muodon: tunnistus pudottaa
    // usein kaksoiskirjaimen (linját -> linjját = viivat, ei "viivasi"; kuvatesti 30.11.), ja omistusliitemuodot ovat
    // tekstissä harvinaisia. Vain kaksoiskirjainehdokkaat, jotka eivät itse ole pelkkiä omistusliitemuotoja.
    if (hit === w && has.pxOnly(w)) {
      const alt = cands.find((c) => c !== w && c.length === w.length + 1 && has(c) && !has.pxOnly(c) && norm2(c) === norm2(w));
      if (alt) hit = alt;
    }
    // Kuvan sana on itsekin sana, mutta harvinainen: tarkkeellinen tai kaksoiskirjaimellinen asu, joka on korpuksessa
    // moninkertaisesti yleisempi, voittaa (odda -> ođđa, mi -> mii, i -> ii, billa -> biilla; iso testi 2026-11-26).
    // Yhtä yleiset jäävät (manná / maŋŋá, girji / girjji): niihin tarvittaisiin lauseyhteys.
    // Vain ŋ, đ ja kaksois-i (iso testi: niistä 43 oikeaa korjausta; á-tarke ja kaksoiskonsonantti vaihtoivat oikeita sanoja:
    // iežas -> iežás, norga -> norgga, joten ne eivät kuulu tähän). Myös lyhyet: mi -> mii, i -> ii.
    if (hit === w) {
      const norm = (x) => x.replace(/ŋ/g, "n").replace(/đ/g, "d").replace(/i+/g, "i");
      const extra = w.length <= 2 ? [...w].map((ch, i) => (ch === "i" ? w.slice(0, i + 1) + "i" + w.slice(i + 1) : null)).filter(Boolean) : [];
      const hasX = extra.length ? batchExists(extra) : () => false;
      const fw = surfFreq(w);
      let best = null, bf = 0;
      for (const c of [...cands, ...extra]) {
        if (c === w || norm(c) !== norm(w) || !(has(c) || hasX(c))) continue;
        const f = surfFreq(c); if (f > bf) { bf = f; best = c; }
      }
      if (best && ((fw === 0 && bf >= 100) || (bf >= 50 * fw && bf >= 1000))) return { word: best };
    }
    if (hit) return { word: hit };
    // Viimeisenä sumea haku (useampi tarke ja tuplaus yhdessä: vattisvuodat -> váttisvuođat); yhdyssanat erikseen
    // (ocrMatches -> compound), koska niitä ei ole sanakirjassa sellaisinaan.
    // Lyhyt isolla alkava sana on yleensä nimi: ei sumeaa hakua (OnePlus 2026-11-18: kuvan haku 1,9 s)
    if (w.length >= 5 && !(capWord(word) && w.length < 10)) {
      fuzzy ||= ocrFuzzySearch();
      const r = fuzzy.search(w);
      if (r && !r.parts) return { word: r.word };
      if (r?.parts) return { word: null, cmp: r };
    }
    return { word: null };
  };
  // Tulokset myös tämän kuvan omaan muistiin: yhteinen välimuisti tyhjenee 20 000 sanan jälkeen, ja jos se tyhjeni kesken
  // kuvan, jo haettujen yhdyssanojen osat katosivat (compound palautti null; testipenkki 2026-11-20, guovlostivra)
  // Kirjoitusasun yleisyys: suurin korpusfrekvenssi sanoista, joilla on tämä muoto (0 = ei korpuksessa)
  const freqMemo = new Map();
  const surfFreq = (s) => {
    if (!freqMemo.has(s)) {
      const r = all(`SELECT MAX(f) AS f FROM (SELECT d.freq AS f FROM paradigms p JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ?1
        UNION ALL SELECT freq FROM dictionary WHERE sme_lemma = ?1)`, [s]);
      freqMemo.set(s, (r[0] && r[0].f) || 0);
    }
    return freqMemo.get(s);
  };
  const local = new Map();
  const correctCached = (word) => {
    const key = (ocrVisualOn ? "" : "\u0001") + word;
    if (!ocrCorrectCache.has(key)) {
      if (ocrCorrectCache.size > 20000) ocrCorrectCache.clear();
      ocrCorrectCache.set(key, correct(word));
    }
    const res = ocrCorrectCache.get(key);
    local.set(word, res);
    return res;
  };
  let fuzzy = null;
  return {
    correct: (word) => correctCached(word).word || null,
    compound: (word) => { const c = (local.get(word) || ocrCorrectCache.get((ocrVisualOn ? "" : "\u0001") + word))?.cmp; return c ? c : null; },
    free: () => { fuzzy?.free(); },
  };
}

// Sumea haku kuvan sanalle (coahkkinbalvalusa -> čoahkkinbálválusa): kirjain kerrallaan sanakirjan muotojen
// hakemistoa pitkin. Joka kirjaimella kokeillaan tunnistuksen tavallisia virheitä (tarke puuttuu: a/á, c/č, d/đ, n/ŋ,
// s/š, t/ŧ, z/ž; kaksoiskirjain luettu yhdeksi), ja haara katkaistaan heti, kun yksikään muoto ei ala niin. Yhdyssanan
// alkuosan (sme_cmp) jälkeen haku jatkuu uutena sanana, joten myös väärin luettu yhdyssana löytyy. Halvin korjaus
// ensin (hinta lukuvirheen yleisyyden mukaan, FUZZY_COST; yhdyssanaraja 0,3; sitten osien määrä, lyhyet osat ja korpusfrekvenssi), enintään 4. Ei lisätietoa sovellukseen: käyttää olemassa olevia
// hakemistoja (paradigms.surface, dictionary.sme_lemma, sme_passive.surface, sme_cmp.stem).
// å ja ä -> á: pohjoissaamessa ei ole niitä, tunnistus lukee á:n niiksi (råđđádallan, käyttäjän kuva 2026-11-26).
// Halpa vaihto, mutta nimen alkuperäinen asu (Håkon) löytyy ilman hintaa ja voittaa.
const FUZZY_ALTS = { a: "á", c: "č", d: "đ", n: "ŋ", s: "š", t: "ŧ", z: "ž", å: "á", ä: "á" };
// Hinta testikuvien lukuvirheistä (muistiinpanot/kuvatunnistus-testipenkki-2026-11-18.md: 121 kallistettua ja sumennettua kuvaa
// ML Kitin läpi): đ -> d ja ŋ -> n yleisiä, á, č ja š luetaan lähes aina oikein
const FUZZY_COST = { a: 1.2, c: 0.9, d: 0.4, n: 0.5, s: 0.9, t: 0.9, z: 0.9, å: 0.3, ä: 0.5 };
// Samannäköiset kirjaimet (Språkbankenin synteettiset saamen tekstirivit, CC BY 3.0, Tesseract; 10.12.): luettu -> oikea.
// Kalliimpia kuin tarkkeet, ja vain vähintään 6 kirjaimen sanoissa, jotta lyhyet sanat eivät vaihdu toisiksi sanoiksi.
let ocrVisualOn = true;  // pois kirjoitetussa lauseessa (lauseSmeBuild): kirjoitusvirheet eivät ole kuvan lukuvirheitä
const FUZZY_VISUAL = { v: [["u", 0.9]], u: [["v", 1.1]], š: [["ž", 0.9]], ž: [["š", 0.9]], f: [["k", 1.1]],
  e: [["c", 1.2]], c: [["e", 1.2]], ï: [["i", 0.3]], î: [["i", 0.4]] };
const FUZZY_CHAIN = 12;
// Sumean haun yhden askeleen kokeilut yhdellä kyselyllä: kaikki tämän kohdan vaihtoehdot (sama kirjain, tarke,
// samannäköinen, kaksoiskirjain) ja ensimmäisen (kuvan kirjain) suora jatko enintään FUZZY_CHAIN etuliitteeseen.
// Useimmat vaihtoehdot eivät jatku, ja jokainen maksoi ennen oman sillan kutsunsa. known(x): vastaus jo muistissa.
function fuzzyChainList(probes, w, from, known) {
  const out = [], seen = new Set();
  const add = (x) => { if (!seen.has(x)) { seen.add(x); if (!known(x)) out.push(x); } };
  probes.forEach(add);
  // Kaikki tämän askeleen kokeilut jo muistissa: ei kyselyä (jatkon puuttuvat etuliitteet haetaan vasta tarvittaessa)
  if (!out.length) return out;
  if (probes.length) {
    let x = probes[0];
    for (let j = from; j < w.length && j - from < FUZZY_CHAIN - 1; j++) { x += w[j]; add(x); }
  }
  return out;
}
function ocrFuzzySearch() {
  const tables = [["paradigms", "surface"], ["dictionary", "sme_lemma"], ["sme_passive", "surface"], ["sme_extra", "surface"], ["sme_cmp", "stem"]];
  // Kaikki taulut yhdellä kyselyllä (EXISTS … OR EXISTS …): sama tulos kuin taulu kerrallaan, mutta puuttuva alku
  // maksoi viisi sillan kutsua. Natiivissa SQLitessä kutsu maksaa ~0,9 ms (Samsung, Paddle käynnissä), ja runsassanainen
  // kuva teki tuhansia (yötesti 23.12.: 3 840 kutsua, 3,5 s pääsäikeessä).
  const preParts = [], exactParts = [];
  for (const [tb, col] of tables) {
    try {
      db.prepare(`SELECT 1 FROM ${tb} WHERE ${col} >= ? AND ${col} < ? LIMIT 1`).free();
      preParts.push(`EXISTS (SELECT 1 FROM ${tb} WHERE ${col} >= ?1 AND ${col} < ?2)`);
      if (tb !== "sme_cmp") exactParts.push(`EXISTS (SELECT 1 FROM ${tb} WHERE ${col} = ?1)`);
    } catch (e) { /* vanha aineisto */ }
  }
  const pre = preParts.length ? [db.prepare(`SELECT 1 WHERE ${preParts.join(" OR ")}`)] : [];
  // Polun etuliitteet erissä: haaran ensimmäisellä tarkistuksella myös sen suora jatko kuvan kirjaimin (enintään
  // FUZZY_CHAIN etuliitettä) yhdellä kyselyllä. Vastaukset ovat samat kuin yksitellen haettuina (sama EXISTS), mutta
  // kirjain kerrallaan eteneminen ei enää maksa kutsua kirjainta kohden.
  const chainStmts = [];
  const chainStmt = (k) => chainStmts[k] ||= db.prepare("SELECT " + Array.from({ length: k }, (_, j) =>
    `(${preParts.map((x) => x.replace(/\?([12])\b/g, (_m, n) => `?${2 * j + Number(n)}`)).join(" OR ")})`).join(", "));
  const exact = exactParts.length ? [db.prepare(`SELECT 1 WHERE ${exactParts.join(" OR ")}`)] : [];
  let cmpStmt = null;
  // Yhdyssanan alkuosa kuten splitCompound: substantiivin tai adjektiivin perusmuoto, substantiivin genetiivi,
  // adjektiivin attribuutti- tai genetiivimuoto tai sme_cmp-taulun alkumuoto
  const leftSql = `SELECT 1 FROM dictionary WHERE sme_lemma = ?1 AND pos IN ('N', 'A')
    UNION ALL SELECT 1 FROM paradigms p JOIN dictionary d ON d.id = p.word_id JOIN tags t ON t.id = p.tag_id
      WHERE p.surface = ?1 AND ((d.pos IN ('N', 'Num') AND t.tag = 'Sg+Gen') OR (d.pos = 'A' AND t.tag IN ('Attr', 'Sg+Gen')))`;
  try { cmpStmt = db.prepare(`${leftSql} UNION ALL SELECT 1 FROM sme_cmp WHERE stem = ?1 LIMIT 1`); } catch (e) { cmpStmt = db.prepare(`${leftSql} LIMIT 1`); }
  // Korpusfrekvenssi: harvinainen osa (coahkkin, freq puuttuu) häviää yleiselle (čoahkkin 14 556)
  let freqStmt = null;
  try {
    freqStmt = db.prepare(`SELECT MAX(f) FROM (SELECT d.freq AS f FROM paradigms p JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ?1
      UNION ALL SELECT freq FROM dictionary WHERE sme_lemma = ?1 UNION ALL SELECT d.freq FROM sme_cmp c JOIN dictionary d ON d.sme_lemma = c.lemma WHERE c.stem = ?1)`);
  } catch (e) { /* vanha aineisto */ }
  const freqMemo = new Map();
  const freq = (x) => {
    if (!freqStmt) return 1000;
    if (!freqMemo.has(x)) { freqStmt.bind([x]); freqStmt.step(); freqMemo.set(x, freqStmt.get()[0] || 0); freqStmt.reset(); }
    return freqMemo.get(x);
  };
  const run = (stmt, params) => { stmt.bind(params); const f = stmt.step(); stmt.reset(); return f; };
  const memo = new Map();
  const has = (kind, s) => {
    const k = kind + s;
    if (!memo.has(k)) {
      memo.set(k, kind === "p" ? pre.some((st) => run(st, [s, s + "\uffff"])) : kind === "w" ? exact.some((st) => run(st, [s])) : !!cmpStmt && run(cmpStmt, [s]));
    }
    return memo.get(k);
  };
  const prefetch = (probes, w, from) => {
    const need = fuzzyChainList(probes, w, from, (x) => memo.has("p" + x));
    if (!preParts.length || !need.length) return;
    const st = chainStmt(need.length);
    st.bind(need.flatMap((x) => [x, x + "\uffff"]));
    const row = st.step() ? st.get() : [];
    st.reset();
    need.forEach((x, j) => memo.set("p" + x, !!row[j]));
  };
  const search = (word, maxCost = 4, minLen = 5) => {
    const w = [...word.toLowerCase()].map((c) => OCR_LOOKALIKES[c] || c);
    if (w.length < minLen || w.length > 40 || !w.every((c) => /\p{L}/u.test(c))) return null;
    // Tila: [hinta, kohta w:ssä, osat, nykyinen osa]
    const queue = [[0, 0, [], ""]];
    // Osien määrä ja lyhyet osat lisäävät hintaa (coahkkin + balva + lusa < čoahkkin + bálvalusa): kaikki
    // tulokset 1,5:n sisällä halvimmasta, ja niistä paras
    const score = (r) => r.cost + 0.8 * (r.parts ? r.parts.length - 1 : 0) + 0.7 * (r.parts || []).filter((x) => x.length < 5).length
      // Sanakirjan kokonainen sana voittaa saman asun osiin jaon (šleađgapoasttat, ei šleađga + poasttat), vaikka
      // sen frekvenssiä ei tiedettäisi
      // Pitkä sana (vähintään 12 kirjainta) on korpuksessa luonnostaan harvinainen: enintään 0,8 (veahkke +
      // vuoigatvuođaáššeolbmuin, ei veahkke + vuoigatvuođaášše + olbmuin; käyttäjä 10.12.)
      + (r.parts || [r.word]).reduce((sum, x) => sum + Math.min([...x].length >= 12 ? 0.8 : 2, Math.max(0, 0.5 * (4 - Math.log10(freq(x) + 1)))), 0) * (r.parts ? 1 : 0.25);
    let best = null, steps = 0;
    while (queue.length && steps++ < 4000) {
      let bi = 0;
      for (let i = 1; i < queue.length; i++) if (queue[i][0] < queue[bi][0]) bi = i;
      const [cost, i, parts, seg] = queue.splice(bi, 1)[0];
      if (best && cost > best.cost + 1.5) break;
      if (i === w.length) {
        if (seg && (!parts.length || seg.length >= 4) && has("w", seg)) {
          const r = { word: [...parts, seg].join(""), parts: parts.length ? [...parts, seg] : null, cost };
          if (!best || score(r) < score(best)) best = r;
        }
        continue;
      }
      const push = (c, s) => { if (c <= maxCost && has("p", s)) queue.push([c, i + 1, parts, s]); };
      const ch = w[i];
      const dbl = /\p{L}/u.test(ch) && w[i + 1] !== ch && seg.slice(-1) !== ch;
      // Vain ne vaihtoehdot, jotka mahtuvat hintarajaan (samat ehdot kuin alla)
      const probes = [[cost, seg + ch]];
      if (FUZZY_ALTS[ch]) probes.push([cost + FUZZY_COST[ch], seg + FUZZY_ALTS[ch]]);
      if (ocrVisualOn && w.length >= 6 && FUZZY_VISUAL[ch]) for (const [d, c] of FUZZY_VISUAL[ch]) probes.push([cost + c, seg + d]);
      if (ch === "w") probes.push([cost + 0.4, seg + "vv"], [cost + 0.6, seg + "v"]);
      if (dbl) for (const d of [ch, FUZZY_ALTS[ch]].filter(Boolean)) probes.push([cost + 1 + (d !== ch ? FUZZY_COST[ch] : 0) + (/[ij]/.test(ch) ? -0.4 : 0), seg + d + d]);
      prefetch(probes.filter(([c]) => c <= maxCost).map(([, x]) => x), w, i + 1);
      push(cost, seg + ch);
      if (FUZZY_ALTS[ch]) push(cost + FUZZY_COST[ch], seg + FUZZY_ALTS[ch]);
      if (ocrVisualOn && w.length >= 6 && FUZZY_VISUAL[ch]) for (const [d, c] of FUZZY_VISUAL[ch]) push(cost + c, seg + d);
      // w = vv (govva -> govwa, árvvoštallat -> árvwoštallat): saamessa ei ole w:tä
      if (ch === "w") { push(cost + 0.4, seg + "vv"); push(cost + 0.6, seg + "v"); }
      // Kaksoiskirjain: luettu yksi, oikeassa kaksi (sámid -> sámiid)
      if (dbl) {
        for (const d of [ch, FUZZY_ALTS[ch]].filter(Boolean)) {
          const c2 = cost + 1 + (d !== ch ? FUZZY_COST[ch] : 0) + (/[ij]/.test(ch) ? -0.4 : 0);
          if (c2 <= maxCost && has("p", seg + d + d)) queue.push([c2, i + 1, parts, seg + d + d]);
        }
      }
      // Yhdyssanaraja: alkuosa valmis, loppu uutena sanana
      if (seg.length >= (parts.length ? 3 : 4) && w.length - i >= 4 && parts.length < 3 && has("c", seg)) queue.push([cost + 0.3, i, [...parts, seg], ""]);
    }
    return best;
  };
  return { search, free: () => { pre.forEach((st) => st.free()); exact.forEach((st) => st.free()); chainStmts.forEach((st) => st?.free()); cmpStmt?.free(); freqStmt?.free(); } };
}

// Viimeisin kuva säilyy: 📷 palaa samaan kuvaan samassa zoomauksessa
let ocr = null;  // { r: Ocr.java:n tulos, words, status, base: sovitettu koko, view: { s, x, y }, picked: sanan nro }
let ocrReturnHash = null;  // kuvasta avatun sanan osoite: takaisin-ele palaa siitä kuvaan

async function openOcr() {
  $("ocr-view").hidden = false;
  if (photoDataMissing()) {
    $("ocr-busy").hidden = false;
    await ensurePhotoData();
    $("ocr-busy").hidden = true;
    if ($("ocr-view").hidden) return;  // suljettiin latauksen aikana
  } else ensurePhotoData();
  applyOcrLook();
  $("ocr-view").classList.toggle("empty", !ocr);
  fitOcrPill();
  if (ocr) {
    layoutOcr(false);
    // Kuvan kieliä muutettu asetuksista (esim. vihjeen kautta): sanat uudelleen, kielen tunnistus mukaan lukien
    if (ocr.r && ocr.langsKey !== undefined && ocr.langsKey !== settings.ocrLangs.join() && settings.ocrLangs.every(hasMinor)) { ocr.autoDir = true; findOcrWords(); }
  } else $("ocr-status").textContent = "";
}

// Takaisin-ele (MainActivity.goBackOrFinish): ensin suljetaan sanan kupla, sitten kuva
function closeOcr() {
  if (closeSentView()) return true;
  if ($("ocr-view").hidden) return false;
  if (ocr?.select) endWordSelect(false);
  else if (ocr?.pickMode) setPickMode(false);
  else if (!$("ocr-settings").hidden) $("ocr-settings").hidden = true;
  else if (ocr && ocr.picked != null) pickOcrWord(null);
  else $("ocr-view").hidden = true;
  return true;
}

// Takaisin-ele sanakirjasta, kun sana avattiin kuvasta: takaisin kuvaan (sama sana valittuna)
function backToOcr() {
  if (!ocr || !ocrReturnHash || location.hash !== ocrReturnHash) return false;
  ocrReturnHash = null;
  openOcr();
  return true;
}

// Pyörivä kehä kuvan päällä, kun tekstiä tunnistetaan tai sanoja haetaan. Sanojen haku on yksi pitkä synkroninen
// laskenta, joten ennen sitä annetaan sivun piirtyä kerran (nextPaint); kehä pyörii transformilla, jonka selain
// animoi pääsäikeestä riippumatta, joten se ei pysähdy laskennan ajaksi.
function setOcrBusy(text) {
  $("ocr-busy").hidden = !text;
  if (text) $("ocr-status").textContent = text;
}
// (requestAnimationFrame ei aja piilossa olevalla sivulla, joten varalla ajastin)
const nextPaint = () => new Promise((resolve) => {
  requestAnimationFrame(() => setTimeout(resolve, 0));
  setTimeout(resolve, 100);
});

function scanPhoto(source) {
  setOcrBusy(t("ocrWorking"));
  window.SatniOcr.scan(source);
}

// Saamen tekstissä sana on saamen perusmuoto tai taivutusmuoto (korjattu tarkkeet, ocrCorrector); suomen- tai
// norjankielisessä tekstissä sana löytyy käännöksistä, myös taivutettuna (taloon -> talo -> viessu).
const SAMI_RANKS = [1, 1.2, 5, 5.5, 6];
// Muiden kielten osumat (rank 6.5) eivät kuulu kuvan suomen- tai norjankieliseen tekstiin
// Saamen hakusanaosuma pidetään, jos sen käännös käyttöliittymän kielellä on sama sana (fi ja = ja: saamen ja-sana
// peitti suomen osuman, kuvan "ja" jäi ilman käännöstä; yötyö 10.12.). Englannin artikkeleilla ei ole saamessa vastinetta.
const UI_NO_GLOSS = new Set(["the", "a", "an"]);
// Onko kuvan suomen/norjan sanalla osumia (uiRows): sanan tarkistus (ocrMatches) ja lukijoiden yhdistäminen
// (mergeOcrWords) kysyivät samoja sanoja uudelleen (B170-004). Muisti tyhjenee joka kuvalla, tietokannan tai kielen
// vaihtuessa.
const uiHasCache = new Map();
let uiHasDb = null, uiHasLang = null;
const uiSplitCache = new Map();  // suomen/norjan yhdyssanan osat (splitFinCompound/splitNbCompound), sama elinkaari
function uiHasCheck() {
  if (uiHasDb !== db || uiHasLang !== settings.lang || uiHasCache.size > 20000 || uiSplitCache.size > 5000) { uiHasCache.clear(); uiSplitCache.clear(); uiHasDb = db; uiHasLang = settings.lang; }
}
// Kuvan tuntematon suomen/norjan sana yhdyssanan osiksi; muistissa, koska ocrWarm laskee sen ennen analyzeOcr:ää (B170-004)
function uiSplitCompound(word) {
  uiHasCheck();
  if (!uiSplitCache.has(word)) uiSplitCache.set(word, settings.lang === "nob" ? splitNbCompound(word) : splitFinCompound(word));
  return uiSplitCache.get(word);
}
function uiHas(v) {
  uiHasCheck();
  if (!uiHasCache.has(v)) uiHasCache.set(v, uiRows(v).length > 0);
  return uiHasCache.get(v);
}
const uiRows = (word) => {
  skipExtraSearch = true;
  tsKeysOn = true;
  try {
    const col = LANGUAGES[settings.lang]?.col, lw = String(word).toLowerCase();
    return queryDatabase(word).filter((r) => r.rank < PREFIX_RANK && !r.extraLang && (!SAMI_RANKS.includes(r.rank)
      || col && splitList(r[col] || "").some((x) => x.toLowerCase() === lw)));
  }
  finally { skipExtraSearch = false; tsKeysOn = false; }
};

// Kuplan teksti. Saamesta: perusmuoto ja käännös käyttöliittymän kielellä; kuuntele lausuu kuvan sanan.
// Suomesta/norjasta: saamennokset; kuuntele lausuu ensimmäisen saamennoksen.
// Välimuisti: sama sana kysyttiin jokaisella lauseen uudelleenkäännöksellä uudestaan (yötesti 09.12.: Lause saame -> suomi
// 300 merkkiä 5–58 s puhelimissa, ~95 % ajasta sanakirjakyselyissä). Avaimena kieliasetukset ja sana; tyhjennetään, kun
// tietokanta vaihtuu. Palautetaan kopio, koska kutsujat kirjoittavat tulokseen (sentVerbPass: x.w.gloss).
const OCR_GLOSS_CACHE = new Map(), OCR_SAMI_CACHE = new Map();
let ocrGlossCacheDb = null;
function ocrGlossCacheCheck() {
  if (ocrGlossCacheDb !== db || OCR_GLOSS_CACHE.size > 4000 || OCR_SAMI_CACHE.size > 4000) { OCR_GLOSS_CACHE.clear(); OCR_SAMI_CACHE.clear(); ocrGlossCacheDb = db; }
}
const ocrGlossKey = (word, original) => [settings.ocrFrom, ocrTo(), settings.lang, settings.uiLang, finInSentence ? 1 : 0, word, original].join("\u0000");
function ocrGloss(word, original = "", pick = null) {
  if (pick || typeof structuredClone !== "function") return ocrGlossRaw(word, original, pick);
  ocrGlossCacheCheck();
  const key = ocrGlossKey(word, original);
  if (!OCR_GLOSS_CACHE.has(key)) OCR_GLOSS_CACHE.set(key, ocrGlossRaw(word, original, pick));
  return structuredClone(OCR_GLOSS_CACHE.get(key));
}
function ocrGlossRaw(word, original = "", pick = null) {
  // Epänormatiivinen kirjoitusasu (komiššuvdna): normatiivisella, jos sellaisenaan ei löydy (12.12.)
  if (settings.ocrFrom === "sme") {
    const r = ocrGlossRaw0(word, original, pick), n = smeSpellNormal(word);
    return r.trans || n === word ? r : ocrGlossRaw0(n, original, pick);
  }
  return ocrGlossRaw0(word, original, pick);
}
function ocrGlossRaw0(word, original = "", pick = null) {
  if (isMinor(settings.ocrFrom)) {
    const lang = settings.ocrFrom, to = ocrTo(), rows = minorRows(lang, word);
    const row = rows.find((r) => minorTranslation(lang, r, to)) || rows[0];
    if (!row) return { trans: "", say: "" };
    const sme = splitList(row.sme)[0], fin = splitList(row.fin)[0], info = minorTransInfo(lang, row, to);
    // Napautus avaa pohjoissaamen sanan sanakirjasta, tai haun suomennoksella, jos vastinetta ei ole
    return { lemma: row.lemma.toLowerCase() !== word ? row.lemma : "", form: "", trans: info.text, via: info.via, say: "",
      query: sme || (fin || "").replace(/\s*\(.*$/, "") || word };
  }
  if (settings.ocrFrom === "ui") {
    if (settings.lang === "eng" && UI_NO_GLOSS.has(word.toLowerCase())) return { lemma: "", trans: "", say: "" };
    let rows = uiRows(word);
    // Englannin epäsäännöllinen muoto, jolla on myös oma hakusana (saw = see, ei vain sahata; left = leave)
    const irr = settings.lang === "eng" && ENG_IRREGULAR[word.toLowerCase()];
    if (irr && !rows.some((r) => r.via)) {
      const ids = new Set(uiRows(irr).map((r) => r.id));
      rows = [...rows.map((r) => ids.has(r.id) ? { ...r, via: { base: irr } } : r), ...uiRows(irr).filter((r) => !rows.some((x) => x.id === r.id)).map((r) => ({ ...r, via: { base: irr } }))];
    }
    // Kuvan juoksevassa tekstissä taivutusmuodon tulkinta ensin, kun sen saamennokset ovat paljon yleisempiä kuin
    // samannäköisen hakusanan (nb skrev = skrive-verbin mennyt aika, ei substantiivi "skrev"; yötyö 10.12.)
    { const via = rows.filter((r) => r.via), ex = rows.filter((r) => !r.via), mx = (a) => Math.max(0, ...a.map((r) => r.freq || 0));
      if (via.length && ex.length && mx(via) > 5 * Math.max(mx(ex), 50)) rows = [...via, ...ex]; }
    // Perusmuoto vain, kun ensimmäinen tulkinta on taivutusmuoto (kuusi = guhtta, ei "←kuu"; yötyö 10.12.)
    const base = rows[0]?.via?.base;
    const sami = [...new Set(rows.map((r) => r.sme_lemma))];
    return { lemma: base && base !== word ? base : "", trans: sami.slice(0, 3).join(", "), say: sami[0] || "" };
  }
  // Isolla kirjoitettu sana kuvassa: nimi ensin, jos sellainen on (Máhte = miehen nimi eikä máhttit "osata",
  // Iŋggáin = Iŋgá). Muuten ensimmäinen saamen osuma, jolla on käännös (in = en, ei pelkkä kieltoverbin hakusana).
  const part = (original || "").slice((original || "").lastIndexOf("-") + 1);
  // Toisen sanan omistusliitetulkinta pois, kun asu on jonkin sanan tavallinen muoto (linjját = linjá-monikko, ei
  // linjjá + sinun; kuvatesti 30.11.)
  const sami = (q) => {
    ocrGlossCacheCheck();
    if (!OCR_SAMI_CACHE.has(q)) { const was = qdbSamiOnly; qdbSamiOnly = qdbSamiFast; let rs; try { rs = queryDatabase(q).filter((r) => SAMI_RANKS.includes(r.rank)); } finally { qdbSamiOnly = was; } OCR_SAMI_CACHE.set(q, rs.some((r) => !r.pxOnly) ? rs.filter((r) => !r.pxOnly) : rs); }
    return OCR_SAMI_CACHE.get(q).map((r) => ({ ...r }));
  };
  let query = word, rows = sami(word);
  if (/^\p{Lu}/u.test(part)) {
    const names = sami(capitalize(word)).filter((r) => r.subtype === "Prop");
    if (names.length && (!rows.length || names[0].rank <= rows[0].rank)) { query = capitalize(word); rows = names; }
  }
  // Käännöskieli: suomi/norja tai inarinsaame (dict-sme-smn)
  const tl = ["fin", "nob", "smn"].includes(ocrTo()) ? ocrTo() : settings.lang;
  const col = LANGUAGES[tl].col;
  const translated = rows.filter((r) => r[col]);
  let row = translated[0] || rows[0];
  if (!row) return { trans: "", say: word };
  // Harvinainen hakusana ei peitä yleisen sanan muotoa: substantiivi, adjektiivi tai verbi, jonka korpusfrekvenssi on alle
  // 5 % saman kirjoitusasun yleisemmästä taivutusmuodosta (orru "liikkumaton" -> orrut "asuu", ovtta -> okta "yhden",
  // bargan -> bargat "tehnyt"). Postpositiot, adverbit ja pronominit pysyvät (áigge = aikaan, rádjái = asti).
  // Tarkistettu 2026-11-10 sanakirjan esimerkkilauseiden 10 919 sanalla.
  const isHead = (r) => fold(r.sme_lemma) === fold(word);
  const common = (r) => !isHead(r) && (r.freq || 0) >= 1000;
  if (isHead(row) && ["N", "A", "V"].includes(row.pos)) {
    const form = translated.filter(common).sort((a, b) => b.freq - a.freq)[0];
    if (form && (row.freq || 0) < form.freq * 0.05) row = form;
    // Hakusana, jota ei ole korpuksessa lainkaan (buođus "patoutuma"), ei peitä yleisemmän sanan muotoa
    // (buođus = buođđu "pato" lokatiivissa; käyttäjän kuva 2026-11-26)
    else if (!row.freq) {
      // Vain saman sanaluokan sana: adjektiivi ei vaihdu substantiivin muodoksi (rossui "puuskainen" ei "poropeukaloon")
      // Ja vain, jos muoto on paikallissija, komitatiivi tai essiivi (buođus = buođđu lokatiivissa): nominatiivi, genetiivi
      // ja akkusatiivi ovat usein saman sanan kirjoitusasuja, vertailumuoto eri sana (váibasat ei váibbas-vertailumuoto)
      // (linjjá ei linnja-genetiivi "linjan", gáhta ei "kadun")
      const marked = (r) => all(`SELECT t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id WHERE p.word_id = ? AND p.surface = ?`, [r.id, word])
        .some((x) => /^(Sg|Pl)\+(Loc|Ill|Com|Ess)$|^Ess$/.test(x.tag));
      const known = translated.filter((r) => !isHead(r) && r.pos === row.pos && (r.freq || 0) >= 100 && marked(r)).sort((a, b) => b.freq - a.freq)[0];
      if (known) row = known;
    }
  }
  // Korpuksen tavallinen lukutapa (sme_dominant.py, SIKOR): garra = garas "kova" eikä garra "kuori", orru = orrut
  // "asuu", gielat = giella "kielet". Vain kun sillä on käännös; lauseyhteyden valinta (pick) voittaa.
  if (hasTable("sme_dominant")) {
    const d = all("SELECT lemma, pos FROM sme_dominant WHERE surface = ?", [word.toLowerCase()])[0];
    const alt = d && !(row.sme_lemma === d.lemma && row.pos === d.pos) && translated.find((r) => r.sme_lemma === d.lemma && r.pos === d.pos);
    if (alt) row = alt;
  }
  // Lauseyhteys valitsee rivin (leat + partisiippi: ráđđádallan = neuvotellut, ei neuvottelu)
  if (pick) { const p = pick(translated); if (p) row = p; }
  const lemma = fold(row.sme_lemma) !== fold(word) ? row.sme_lemma : "";
  const gloss = { lemma, form: lemma && tl === settings.lang ? ocrFormTranslation(row, word) : "", trans: translationOf(row, 2, tl) || (mtOf(row.id, tl) ? "≈ " + splitList(Object.values(mtOf(row.id, tl))[0]).slice(0, 2).join(", ") : ""), say: word, query, id: row.id,
    prop: row.subtype === "Prop", pos: row.pos };
  // Ei suomennosta: johdettu (der_fin.py, váralašvuohta ≈ vaarallisuus), merkitty ≈:llä
  if (!gloss.trans && tl === "fin" && !window.NO_DER_BASES) { const d = derFinOf(row.id) || cmpFinOf(row.id); if (d) gloss.trans = "≈ " + d.fin; }
  // Paikannimi ilman suomennosta (Deanuleahki, Ohcejohnjálbmi; käyttäjä 2026-11-29): osista nimen genetiivi + loppuosa
  // yhdeksi sanaksi (Tenonlaakso, Utsjoensuu), likimääräisenä; muoto loppuosan taivutuksella (Deanuleagi = Tenonlaakson)
  if (tl === "fin" && row.subtype === "Prop" && !gloss.form && (!gloss.trans || /^≈/.test(gloss.trans))) {
    const nc = nameCompoundFin(row, word);
    if (nc) { gloss.trans ||= "≈ " + nc.base; if (nc.form && nc.form !== nc.base) gloss.form = nc.form; }
  }
  // Toinen yleinen merkitys pienemmällä rivillä (maid = myös · tai: minkä (mii); mii = me · tai: mikä): eri suomennos
  // ja vähintään 10 % yhtä yleinen (sama sana eri merkityksessä, kuten mii Pers / Rel, aina)
  // Ei harvinaisia muotoja (imperatiivi, potentiaali, duaali, kieltomuoto, 1. ja 2. persoona: bargu ≠ työskennelkäämme,
  // dihte ≠ tiedämme) eikä lähes samaa
  // merkitystä (badjel ylitse / yli: toinen sana alkaa toisella)
  const firstWords = (r) => new Set(splitList(r[col]).flatMap((x) => x.toLowerCase().split(/\s+/)));
  const mine = firstWords(row);
  const overlaps = (r) => [...firstWords(r)].some((x) => [...mine].some((y) => x.length > 2 && y.length > 2 && (x.startsWith(y) || y.startsWith(x))));
  const usualForm = (r) => isHead(r) || all(`SELECT t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id
    WHERE p.word_id = ? AND p.surface IN (?, ?)`, [r.id, word, capitalize(word)]).some((x) => !/(Imprt|Pot|Du\d|ConNeg|Sg1|Sg2|Pl1|Pl2)/.test(x.tag));
  const alt = translated.find((r) => r.id !== row.id && r.subtype !== "Prop"
    && ((r.freq || 0) >= Math.max(1000, (row.freq || 0) * 0.1) || (r.sme_lemma === row.sme_lemma && r.freq === row.freq && r.freq))
    && !overlaps(r) && usualForm(r));
  if (alt) {
    const altForm = !isHead(alt) && tl === settings.lang ? ocrFormTranslation(alt, word) : "";
    const text = (altForm || translationOf(alt, 1, tl)).split(" / ")[0];
    if (text && !mine.has(text.toLowerCase())) gloss.alt = { text, lemma: isHead(alt) ? "" : alt.sme_lemma };
  }
  return gloss;
}

// Nimiyhdyssanan suomennos osista: ensimmäinen osa paikannimi, jolla on suomennos (Deatnu = Teno), loppuosa tavallinen
// substantiivi (leahki = laakso): Tenon + laakso = Tenonlaakso. Haettu muoto loppuosan taivutuksella (Tenonlaakson).
let nameCompoundBusy = false;  // osien tulkinta kutsuu ocrGlossia: ei sisäkkäistä nimiyhdyssanan arvausta
function nameCompoundFin(row, word) {
  if (nameCompoundBusy) return null;
  nameCompoundBusy = true;
  try { return nameCompoundFinIn(row, word); } finally { nameCompoundBusy = false; }
}
function nameCompoundFinIn(row, word) {
  // Ensin tiedoston valmis jako (name_fin.py: vain maastonimet, yksiselitteinen nimi), sitten arvaus osista
  const nf = hasTable("name_fin") && all("SELECT fin, prefix, last FROM name_fin WHERE word_id = ?", [row.id])[0];
  if (nf) {
    const lf = translationForms("fin", nf.last, "N");
    const tags = all("SELECT t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id WHERE p.word_id = ? AND p.surface IN (?, ?)", [row.id, word, capitalize(word)]).map((r) => r.tag);
    const f = {};
    if (lf) for (const k in lf) if (!k.startsWith("__") && lf[k]) f[k] = nf.prefix + lf[k];
    const form = lf && tags.length ? [...new Set(tags.map((tg) => finPhrase(tg, "N", f)).filter(Boolean).join(" / ").split(" / "))].join(" / ") : "";
    return { base: nf.fin, form };
  }
  const lw = (row.sme_lemma || "").toLowerCase();
  const parts = lw.length >= 6 ? splitCompound(lw) : null;
  if (!parts || parts.length !== 2) return null;
  const info = compoundPartsInfo(parts, { named: true });
  const [a, b] = info?.parts || [];
  if (!a || !b || !/^\p{Lu}/u.test(a.base || "")) return null;
  const first = splitList(translationOf(all("SELECT * FROM dictionary WHERE sme_lemma = ? LIMIT 1", [a.base])[0] || {}, 1, "fin"))[0];
  const lastRow = all("SELECT * FROM dictionary WHERE sme_lemma = ? AND pos = 'N' AND COALESCE(subtype, '') = '' LIMIT 1", [b.base || b.word])[0];
  const last = lastRow && splitList(translationOf(lastRow, 1, "fin"))[0];
  if (!first || !last || /\s/.test(first + last)) return null;
  const gen = (translationForms("fin", first, "N") || {})["Sg+Gen"];
  const lf = translationForms("fin", last, "N");
  if (!gen || !lf) return null;
  const pre = gen.split(" / ")[0];
  const base = pre + last;
  // Haetun muodon tagi nimen omasta taulukosta (Deanuleagi = Sg+Gen)
  const tags = all("SELECT t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id WHERE p.word_id = ? AND p.surface IN (?, ?)", [row.id, word, capitalize(word)]).map((r) => r.tag);
  const f = {};
  for (const k in lf) if (!k.startsWith("__") && lf[k]) f[k] = pre + lf[k];
  const form = tags.length ? [...new Set(tags.map((tg) => finPhrase(tg, "N", f)).filter(Boolean).join(" / ").split(" / "))].join(" / ") : "";
  return { base, form };
}

// Kuvan taivutetun sanan käännös samassa muodossa kuin sanakortilla (beavddis = pöydässä / pöydästä, manan = menen).
// Vain ensimmäinen käännös, jotta kupla pysyy lyhyenä. Tekstissä muoto, joka voi olla myös indikatiivi, on lähes
// aina indikatiivi: imperatiivit pois, jos indikatiivi on (áigu = aikoo, ei aikokaamme / aikokaa).
// Tyhjä, jos muotoa ei voi kääntää varmasti (esim. partitiivi): silloin kuplassa on vain perusmuodon käännös.
function ocrFormTranslation(row, word) {
  if (!FORM_PHRASES[settings.lang]) return "";
  const data = loadWord(row.id);
  const stem = fold(row.clitics ? row.cliticStem : word);
  let tags = [...new Set([...data.paradigm].filter(([, forms]) => forms.some((f) => fold(f) === stem)).map(([tag]) => tag))];
  if (tags.some((tag) => tag.startsWith("Ind+"))) tags = tags.filter((tag) => !tag.startsWith("Imprt+"));
  // Duaali on tekstissä harvinainen: samannäköinen muu muoto ensin (dihte = tiesivät, ei tiedämme kahdestaan)
  if (tags.some((tag) => !/Du\d/.test(tag))) tags = tags.filter((tag) => !/Du\d/.test(tag));
  // Samoin omistusliite: sama asu tavallisena sijamuotona ensin (biilabárttis = auto-onnettomuudessa, ei -onnettomuutensa;
  // poliisat = poliisit, ei poliisisi; kuvatesti 30.11.)
  if (tags.some((tag) => !/Px/.test(tag))) tags = tags.filter((tag) => !/Px/.test(tag));
  if (!tags.length) return "";
  const own = data.meanings.find((m) => m.lang === settings.lang && m.translations);
  let base = (own ? splitList(own.translations) : splitList(data.word[LANGUAGES[settings.lang].col]))[0];
  // Johdettu suomennos (der_fin.py) taipuu myös: ehtalašvuođas = eettisyydestä (fin_forms; käyttäjän lause 12.12.)
  if (!base && settings.lang === "fin" && !window.NO_DER_BASES) base = splitList(derFinOf(row.id)?.fin || "")[0];
  if (!base) return "";
  const finClitics = row.clitics && settings.lang === "fin" && row.clitics.every((c) => FIN_CLITICS[c]) ? row.clitics : null;
  const parts = [...new Set(translationOfForm(data.word, tags, finClitics, [base]).split(" / ").map((p) => p.trim()).filter(Boolean))];
  return parts.join(" / ");
}

function ocrResult(r) {
  setOcrBusy(null);
  if (!r) { $("ocr-status").textContent = ocr ? ocr.status : ""; return; }  // kuvan otto peruttiin
  if (r.error) { $("ocr-status").textContent = t(r.error === "noApp" ? "ocrNoApp" : "ocrError"); return; }
  // Välilyönnin sisältävä "sana" (ML Kit: "lágidit juohke" yhtenä; käyttäjän kuva 2026-11-26) kahdeksi sanaksi:
  // leveys ja keskikohta jaetaan merkkien määrän mukaan kallistus huomioiden
  // Myös virkeraja ilman välilyöntiä (sámegillii.Sámegielat; vino kuvakaappaus 2026-11-26): pieni kirjain, välimerkki, iso
  r.words = r.words.flatMap((w) => {
    const parts = (w.t || "").trim().replace(/(\p{Ll})([.,;:!?])(\p{Lu})/gu, "$1$2 $3").split(/\s+/);
    if (parts.length < 2) return [w];
    const total = parts.reduce((n, p) => n + p.length, 0) + parts.length - 1, rad = ((w.a || 0) * Math.PI) / 180;
    let at = 0;
    return parts.map((p) => {
      const mid = (at + p.length / 2) / total - 0.5;
      at += p.length + 1;
      const off = mid * (w.w || 0);
      return { ...w, t: p, cx: Math.round((w.cx || 0) + off * Math.cos(rad)), cy: Math.round((w.cy || 0) + off * Math.sin(rad)), w: (w.w || 0) * p.length / total };
    });
  });
  // Pisteetön ı (Prográmmafıtnodat): ei saamessa, suomessa eikä norjassa, aina i
  for (const w of r.words) { w.t = w.t.replace(/ı/g, "i"); w.clean = w.t.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ""); }
  // Iso I ja pieni l näyttävät samalta: kieltoverbi Ii luettiin "li" (sanakirjassa li = huudahdus, käännös "opinto-ohjaaja";
  // käyttäjän kuva 2026-11-20). Saamessa li, Il, lI ja II ovat lähes aina ii; lauseen alussa Ii. Ei norjankielisessä kuvassa (li = rinne).
  if (!(settings.ocrFrom === "ui" && settings.lang === "nob")) r.words.forEach((w, i) => {
    if (!/^(li|lI|Il|II)$/.test(w.clean)) return;
    const fixed = w.clean[0] === "I" ? "Ii" : "ii";  // kirjainkoko kuten kuvassa: li -> ii, Il -> Ii
    w.t = w.t.replace(w.clean, fixed); w.clean = fixed;
  });
  uiHasCache.clear(); uiSplitCache.clear();
  joinHyphenated(r.words);
  ocr = { r, view: null, words: [], status: t("ocrFinding"), autoDir: true };
  $("ocr-photo").classList.remove("picking"); $("ocr-pick").classList.remove("active"); $("ocr-pick-hint").hidden = true;
  ocrReturnHash = null;
  // Kuva näkyviin heti; merkinnät tulevat sanojen haun jälkeen
  $("ocr-photo").innerHTML = `<img src="${r.image}" alt="">`;
  $("ocr-photo").dataset.serial = r.serial ?? "";
  layoutOcr(true);
  findOcrWords();
}

// Rivin lopussa tavutettu sana (sympo- / siumist, oovdân- / puohtui; uutiskoe 2026-11-18): molemmat palat haetaan
// yhtenä sanana ja merkitään samana sanana. Pienellä alkava jatko liitetään ilman yhdysmerkkiä, isolla alkava
// yhdysmerkin kanssa (Nuorta- / Lappis = Nuorta-Lappis).
function joinHyphenated(words) {
  for (let i = 0; i + 1 < words.length; i++) {
    const a = words[i], b = words[i + 1];
    // Koltan pehmennysmerkin kohdalta kahdeksi sanaksi luettu (Sää' + mkiöll = Sääʹmǩiõll; somekuva 2026-11-18):
    // sama rivi, ensimmäinen päättyy merkkiin ʹ tai ', ja väli on kapea
    if (/\p{L}[ʹ'’]$/u.test(a.t) && /^\p{L}/u.test(b.t) && a.w && b.w && Math.abs(b.cy - a.cy) < (a.h || 10) * 0.4
        && (b.cx - b.w / 2) - (a.cx + a.w / 2) < (a.h || 10) * 0.6 && b.cx > a.cx) {
      a.t = b.t = a.t + b.t;
      a.clean = b.clean = a.t.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "");
      a.joined = b.joined = true;
      i++;
      continue;
    }
    if (!/\p{L}[-‐‑\u00AD]$/u.test(a.t) || !/^\p{L}/u.test(b.t) || !b.clean) continue;
    if (!(b.cy > a.cy + (a.h || 10) * 0.6 && b.cx < a.cx)) continue;  // jatko seuraavalla rivillä, vasemmalla
    const joined = /^\p{Ll}/u.test(b.clean) ? a.clean + b.clean : `${a.clean}-${b.clean}`;
    a.clean = b.clean = joined;
    a.joined = b.joined = true;
    i++;
  }
}

// Sanojen haku kehän kanssa (uusi kuva tai suunnan vaihto)
async function findOcrWords() {
  const o = ocr, run = o.findRun = (o.findRun || 0) + 1;
  let done;
  o.found = new Promise((res) => (done = res));
  setOcrBusy(t("ocrFinding"));
  try {
    await nextPaint();
    if (photoDataMissing()) await ensurePhotoData();  // tulos tuli ennen tiedostojen latausta
    const stale = () => ocr !== o || o.findRun !== run;
    if (stale()) return;
    // Sanojen tarkistus muistiin paloissa ennen analyzeOcr:ää (B170-004): suomenkielinen kuva jumitti näkymän puhelimissa
    // 35 s yhtäjaksoisesti. analyzeOcr tekee saman tarkistuksen samoilla funktioilla, ja tulokset löytyvät nyt muistista.
    await ocrWarm(o.r.words, ocrWarmLangs(o), stale, o.r);
    if (stale()) return;
    analyzeOcr();
  } finally {
    if (ocr !== o || o.findRun === run) ocrWarmFree(o.r);  // vanhentunut haku ei vapauta uudemman tarkistimia
    if (ocr === o && o.findRun === run) setOcrBusy(null);
    done();
  }
}
// Kielet, joiden sanatarkistuksen analyzeOcr tekee: valittu kieli ja automaattisessa suunnassa muut ehdokkaat (sama ehto
// kuin analyzeOcr:ssa: suomea/norjaa ei kokeilla, kun saamen kirjaimia on selvästi). Vain pohjoissaame ja suomi/norja:
// inarin ja koltan tarkistimet pitävät muistinsa omana olionaan.
function ocrWarmLangs(o) {
  const langs = [settings.ocrFrom];
  if (o.autoDir) {
    const letterWords = o.r.words.filter((w) => /\p{L}{2}/u.test(w.clean));
    const samiShare = letterWords.filter((w) => /[áčđŋšŧžÁČĐŊŠŦŽ]/u.test(w.t)).length / Math.max(1, letterWords.length);
    langs.push(...ocrSources().filter((l) => l !== settings.ocrFrom && !(l === "ui" && settings.ocrFrom !== "ui" && samiShare >= 0.08)));
  }
  return langs.filter((l) => l === "sme" || l === "ui" || (isMinor(l) && hasMinor(l)));
}
// Käyttämättä jääneet inarin ja koltan tarkistimet pois (tietokantalauseet)
function ocrWarmFree(r) {
  for (const m of Object.values(r.minorWarm || {})) m.free();
  r.minorWarm = {};
}
// Kuvan sanojen tarkistus muistiin noin 40 ms:n paloissa, joiden välissä näkymä vastaa: suomi/norja uiHas-muistiin,
// pohjoissaame korjaimen yhteiseen muistiin (ocrCorrectCache). Samat kutsut kuin ocrMatchesin match ja
// ocrKnownCheckerin known, joten tulos on sama kuin ennen.
async function ocrWarm(words, langs, stale, r = null) {
  const cleans = [...new Set(words.map((w) => w.clean).filter((c) => c && c.length >= 2))];
  let t0 = performance.now();
  for (const lang of langs) {
    const minor = isMinor(lang) && r && !r.minorWarm?.[lang] ? minorMatcher(lang) : null;
    if (isMinor(lang) && !minor) continue;
    const corrector = lang === "sme" ? ocrCorrector() : minor;
    let keep = false;
    try {
      minor?.prefetchWords?.(cleans);
      for (const c of cleans) {
        if (stale()) return;
        if (minor) minor.correct(c);
        else if (corrector) { if (!corrector.correct(c)) { const n = smeSpellNormal(c); if (n !== c) corrector.correct(n); } }
        else if (![c, ...uiOcrVariants(c)].find(uiHas) && ["fin", "nob"].includes(settings.lang) && /^\p{L}{7,}$/u.test(c)) uiSplitCompound(c);
        if (performance.now() - t0 > 40) { await new Promise((res) => setTimeout(res, 0)); t0 = performance.now(); }
      }
      // Kahdeksi luetut sanat (ocrMatchesin liitos): palat, joista kumpikaan ei ole sana, yhdessä (B170-004: suomenkielisessä
      // kuvassa lähes joka pari, ja jokainen ajaa sumean haun; dev.11 ensimmäinen kuva 11 s)
      if (corrector) {
        const isWord = (x) => { const m = corrector.correct(x) || (lang === "sme" ? corrector.correct(smeSpellNormal(x)) : null); return !!m && (m === x.toLowerCase() || [...x].length >= 4); };
        for (let i = 0; i + 1 < words.length; i++) {
          const a = words[i], b = words[i + 1];
          if (!ocrJoinCandidate(a, b) || isWord(a.clean) || isWord(b.clean)) continue;
          if (stale()) return;
          const j = a.clean + b.clean;
          if (!corrector.correct(j) && lang === "sme") { const n = smeSpellNormal(j); if (n !== j) corrector.correct(n); }
          if (performance.now() - t0 > 40) { await new Promise((res) => setTimeout(res, 0)); t0 = performance.now(); }
        }
      }
      if (minor) { (r.minorWarm ||= {})[lang] = minor; keep = true; }
    } finally { if (!keep) corrector?.free(); }
  }
}

// Suomen- tai norjankielisen kuvan tunnistusvirheet: tekstintunnistus lukee ä:n usein á:ksi tai ă:ksi (Näytä -> Näytá,
// vähemmän -> vähemmăn, käyttäjän kuva 2026-11-18). Jos sanaa ei löydy sellaisenaan, kokeillaan suomessa ä/ö ja muuten
// pelkkä a/o.
function uiOcrVariants(word) {
  if (!/[áàâăãóòôõÁÀÂĂÃÓÒÔÕ]/.test(word)) return [];
  const plain = word.replace(/[áàâăã]/g, "a").replace(/[ÁÀÂĂÃ]/g, "A").replace(/[óòôõ]/g, "o").replace(/[ÓÒÔÕ]/g, "O");
  if (settings.lang !== "fin") return [plain];
  return [word.replace(/[áàâăã]/g, "ä").replace(/[ÁÀÂĂÃ]/g, "Ä").replace(/[óòôõ]/g, "ö").replace(/[ÓÒÔÕ]/g, "Ö"), plain];
}

let ocrFixedCompoundsBy = {};  // kieli -> Map(kuvan sana -> korjattu yhdyssana)
const ocrFixedCompound = (w) => ocrFixedCompoundsBy[settings.ocrFrom]?.get(w) || null;
// Kahdeksi luetun sanan palat (ocrMatches): sanan sisäiset ehdot ilman sanakirjaa; myös ocrWarm käyttää
function ocrJoinCandidate(a, b) {
  if (a.joined || b.joined || !a.clean || !b.clean || a.clean === b.clean || !/^\p{Ll}\p{L}*$/u.test(a.clean) || !/^\p{Ll}\p{L}*$/u.test(b.clean)) return false;
  // Seuraavalla rivillä vasemmalla, tai samalla rivillä kapealla välillä (otsikon iso fontti: buresveadj inguovllu)
  const nextLine = b.cy > a.cy + (a.h || 10) * 0.6 && b.cx < a.cx;
  const sameLine = Math.abs(b.cy - a.cy) < (a.h || 10) * 0.4 && a.w && b.w && b.cx > a.cx && (b.cx - b.w / 2) - (a.cx + a.w / 2) < (a.h || 10) * 0.6;
  if (!(nextLine || sameLine) || a.clean.length < 3 || b.clean.length < 3) return false;
  // Välimerkki palojen välissä (pilkku, piste, lainausmerkki) erottaa aina kaksi sanaa: buggeluossabuođus, iige
  // liitettiin yhdeksi (buggeluossa + buođu + siige; käyttäjän kuva 2026-11-26)
  return !(/[^\p{L}]$/u.test(a.t) || /^[^\p{L}]/u.test(b.t));
}
// Kuvan sanat valitun suunnan mukaan; suunnan vaihto laskee ne uudelleen samasta kuvasta
function ocrMatches(r, from) {
  if (isMinor(from) && !hasMinor(from)) return [];
  // Inarin ja koltan tarkistin ocrWarmista (B170-004): sama olio, jonka muistissa kuvan sanat jo ovat; vain kerran
  const warmed = r.minorWarm?.[from];
  if (warmed) delete r.minorWarm[from];
  const corrector = from === "sme" ? ocrCorrector() : isMinor(from) ? warmed || minorMatcher(from) : null;
  const cache = new Map();
  // Tämän suunnan yhdistämät palat (buresveadj + inguovllu). Ei muuteta kuvan sanoja (r.words): automaattinen suunnan
  // valinta kokeilee useaa kieltä, ja pohjoissaamen yhdistämä ain + tuájáreh jäi muuten inarin sanoiksi (oikea kuva
  // 2026-11-20). Tulos jää r.joinsBy[suunta]:an analyzeOcr:lle ja toiselle luvulle.
  const joins = new Map(), cl = (w) => joins.get(w) ?? w.clean;
  corrector?.prefetchWords?.(r.words.map((w) => w.clean).filter((c) => c && c.length >= 2));
  const match = (clean) => {
    if (clean.length < 2) return null;
    // Epänormatiivinen asu (komiššuvdna -> kommišuvdna, 12.12.): normatiivisella, jos sellaisenaan ei tunnisteta
    if (corrector) { const c = corrector.correct(clean), n = from === "sme" && !c ? smeSpellNormal(clean) : clean; return c || (n !== clean ? corrector.correct(n) : c); }
    if (!cache.has(clean)) cache.set(clean, [clean, ...uiOcrVariants(clean)].find(uiHas)?.toLowerCase() || null);
    return cache.get(clean);
  };
  // Kahdeksi luettu sana (buresveadj / inguovllu: otsikossa tai rivin lopussa ilman tavuviivaa; OnePlus
  // 2026-11-18): kumpikaan osa ei ole sana, mutta yhdessä ne ovat (sana tai korjattu yhdyssana)
  if (corrector) {
    for (let i = 0; i + 1 < r.words.length; i++) {
      const a = r.words[i], b = r.words[i + 1];
      // Vain pienellä alkavat palat: isolla alkava on yleensä nimi, ja jokainen kokeilu ajaa sumean haun (hidas)
      // Jo yhdistettyä palaa ei yhdistetä uudelleen: sanat haetaan samasta kuvasta uudestaan (suunnan vaihto, toinen
      // luku), ja muuten buresveadj + inguovllu + guovlostivra kasvoi yhdeksi sanaksi (testipenkki 2026-11-20)
      if (joins.has(a) || joins.has(b) || !ocrJoinCandidate(a, b)) continue;
      // Pala, joka on sana sellaisenaan tai korjattuna, jää omaksi sanakseen; paitsi kolmikirjaiminen vain korjattuna
      // löytyvä (eandal + ige: ige -> iige olisi sana, mutta oikea on eandaliige)
      const isWord = (x) => { const m = match(x); return !!m && (m === x.toLowerCase() || [...x].length >= 4); };
      if (isWord(a.clean) || isWord(b.clean)) continue;
      const joined = a.clean + b.clean;
      if (match(joined) || corrector.compound?.(joined)) { joins.set(a, joined); joins.set(b, joined); i++; }
    }
  }
  (r.joinsBy ||= {})[from] = joins;
  const words = r.words.map((w) => ({ ...w, clean: cl(w), word: match(cl(w)) })).filter((w) => w.word);
  // Väärin luettu yhdyssana (coahkkinbalvalusa = čoahkkin + bálvalusa): korjattu asu ja osat tuntemattomalle sanalle
  if (corrector?.compound) ocrFixedCompoundsBy[from] = new Map(r.words.map((w) => [w, corrector.compound(cl(w))]).filter(([, c]) => c));
  corrector?.free();
  return words;
}

// Käyttöliittymän kieli vaihtui kuvanäkymän ollessa auki: tilarivi uudella kielellä ja sanan kupla kiinni (avautuu
// uudella kielellä; puhelintesti 14.12.: jäi edelliselle kielelle)
// Puhelimessa kieli vaihdetaan Asetuksista, jolloin Kuva-näkymä on piilossa (puhelintesti 15.12.): päivitys odottaa,
// kunnes näkymä tulee taas näkyviin
let ocrLangDirty = false;
function ocrLangChanged() {
  if (!ocr || !ocr.r || typeof ocr.statusOf !== "function") return;
  if ($("ocr-view").hidden) { ocrLangDirty = true; return; }
  ocrLangDirty = false;
  ocr.status = ocr.statusOf();
  $("ocr-bubble").hidden = true;
  layoutOcr(false);
}
if ($("ocr-view")) new MutationObserver(() => { if (ocrLangDirty && !$("ocr-view").hidden) ocrLangChanged(); })
  .observe($("ocr-view"), { attributes: true, attributeFilter: ["hidden"] });
function analyzeOcr() {
  const { r } = ocr;
  let words = ocrMatches(r, settings.ocrFrom), switched = false;
  // Uusi kuva: kokeillaan myös toista suuntaa ja vaihdetaan siihen, jos se löytää selvästi enemmän sanoja (vähintään 3
  // ja kolminkertaisesti): saamenkielinen kirja, kun suunta on Suomi -> Saame (sattumaosuma "varas" ei riitä).
  // Käyttäjän oma suunnan vaihto ei käännä takaisin.
  const count = (ws) => new Set(ws.map((w) => w.word)).size;
  // Kolme kieltä: pohjoissaame, inari ja suomi/norja. Saamenkielten välillä riittää puolitoistakertainen ero (ne jakavat
  // sanoja, já, lea/lii), suomen ja saamen välillä kolminkertainen kuten ennen.
  // Koltansaame (sääʹmǩiõl, leʹčči: ʹ ǩ ǥ õ ǯ ʒ) näytti inariksi tunnistettuna (uutiskoe 2026-11-18): ei automaattista
  // vaihtoa, vaan tilarivillä ilmoitus, ettei koltansaamea vielä tueta
  const letterWords = r.words.filter((w) => /\p{L}{2}/u.test(w.clean));
  const skolt = letterWords.filter((w) => /[ʹǩǥõǯʒǨǦÕǮƷ]/u.test(w.t)).length;
  const isSkolt = skolt >= 3 && skolt >= letterWords.length * 0.08;
  // Koltan aineisto mukana: koltta on yksi tunnistettavista kielistä; muuten vain ilmoitus
  const skoltUnsupported = isSkolt && !minorOn("sms");
  if (ocr.autoDir && r.words.length && !skoltUnsupported) {
    let best = null;
    const candidates = ocrSources();
    // Saamen kirjaimia (á č đ ŋ š ŧ ž) selvästi: suomeksi lukemista ei kokeilla (OnePlus: 1,7 s turhaan)
    const samiShare = letterWords.filter((w) => /[áčđŋšŧžÁČĐŊŠŦŽ]/u.test(w.t)).length / Math.max(1, letterWords.length);
    // Inarin â: kuvassa vähintään 5 % sanoista, ja inari löytää vähintään 0,8 kertaa niin monta sanaa kuin pohjoissaame ->
    // inari. Kamerakuvasta inarin sivu jäi pohjoissaameksi (1,34-kertainen ero, â 5,8 %: ML Kit lukee â:n usein å:ksi;
    // oikea kuva 2026-11-20). Testipenkki: 254 / 254 oikein (ennen 253), pohjoissaamen sivuilla â enintään 6,4 % ja
    // inari enintään 0,46-kertainen.
    const aShare = letterWords.filter((w) => /â/iu.test(w.t)).length / Math.max(1, letterWords.length);
    for (const other of candidates.filter((l) => l !== settings.ocrFrom && !(l === "ui" && settings.ocrFrom !== "ui" && samiShare >= 0.08))) {
      const alt = ocrMatches(r, other), sami = other !== "ui" && settings.ocrFrom !== "ui";
      const inari = other === "smn" && settings.ocrFrom === "sme" && aShare >= 0.05 && count(alt) >= 0.8 * count(words);
      if (count(alt) >= 3 && (count(alt) >= (sami ? 1.5 : 3) * count(words) || inari) && (!best || count(alt) > count(best.words))) best = { lang: other, words: alt };
    }
    if (best) {
      settings.ocrFrom = best.lang;
      saveSettings();
      words = best.words;
      switched = true;
    }
  }
  ocr.autoDir = false;
  // Vihje: kuvassa näyttää olevan koltan- tai inarinsaamea (kirjaimet ʹ ǩ ǥ õ / â), mutta kieli ei ole valittuna
  // kuvan kieleksi -> linkki asetuksiin. Ei vaihdeta eikä oteta mitään käyttöön automaattisesti.
  const share = (re) => letterWords.filter((w) => re.test(w.t)).length / Math.max(1, letterWords.length);
  const hint = isSkolt && !minorOn("sms") ? "sms" : settings.ocrFrom !== "smn" && !minorOn("smn") && share(/â/iu) >= 0.08 ? "smn" : null;
  showOcrHint(hint && !hintDismissed[hint] ? hint : null);
  ocr.langsKey = settings.ocrLangs.join();
  applyOcrLook();
  const found = new Set(words.map((w) => w.word)).size;
  // Tuntemattomat sanat (vähintään 3 kirjainta, ei numeroita) himmeällä katkoviivalla: napautus näyttää lähimmät
  // sanakirjan sanat (ocrRepairs) ja jokerihaun (ábmogis -> álbmogis). Ei automaattista korjausta: suomen sana ei
  // muutu saameksi kysymättä (rasismi, valssi).
  const at = new Set(words.map((w) => `${w.cx},${w.cy}`));
  // Vain saamesta: suomesta/norjasta lähimmät sanat ja yhdyssanan jako eivät toimi, ja saamenkielisessä kuvassa
  // jokainen saamen sana näkyisi katkoviivalla (käyttäjän kuva 2026-11-18, Suomi -> Saame).
  // Suomesta: sanakirjasta puuttuva yhdyssana, jonka osat löytyvät (viranomaistiedote), katkoviivalla; napautus
  // näyttää osat saamennoksineen. Muut tuntemattomat suomen sanat jäävät merkitsemättä.
  const finCompounds = settings.ocrFrom === "ui" && ["fin", "nob"].includes(settings.lang)
    ? r.words.filter((w) => !at.has(`${w.cx},${w.cy}`) && /^\p{L}{7,}$/u.test(w.clean))
      .map((w) => { const finParts = uiSplitCompound(w.clean); return finParts && { ...w, word: w.clean.toLowerCase(), unknown: true, finParts }; })
      .filter(Boolean)
    : [];
  // Isolla alkava tuntematon sana keskellä virkettä on yleensä nimi tai vieras sana (Microsoft, Riestola, Toppari):
  // ei katkoviivaa, ettei kuva täyty merkinnöistä (Yle-koe 2026-11-18: 25 / 64 tuntemattomasta). Virkkeen alussa
  // (edellinen sana päättyy . ! ? : tai sana on ensimmäinen) merkitään kuten muutkin.
  const sentenceStart = new Set();
  r.words.forEach((w, i) => { if (i === 0 || /[.!?:–—]$/.test(r.words[i - 1].t || "")) sentenceStart.add(w); });
  // Iso alkukirjain ei jätä sanaa pois (käyttäjä 2026-11-18): myös nimeltä näyttävä tuntematon sana merkitään, jotta sen
  // voi korjata tai jakaa osiin; nimeltä näyttävä (iso alkukirjain keskellä virkettä) himmeämmin (.cap)
  const joins = r.joinsBy?.[settings.ocrFrom], cl = (w) => joins?.get(w) ?? w.clean;
  const nameLike = (w) => /^\p{Lu}/u.test(cl(w)) && !sentenceStart.has(w) && !ocrFixedCompound(w);
  const unknown = settings.ocrFrom === "ui" ? finCompounds : r.words.filter((w) => !at.has(`${w.cx},${w.cy}`) && /^[\p{L}ʹ'-]+$/u.test(cl(w)) && /\p{L}{3}/u.test(cl(w)))
    .map((w) => {
      const fixed = ocrFixedCompound(w);
      return { ...w, clean: cl(w), word: fixed ? fixed.word : cl(w).toLowerCase(), unknown: true, cap: nameLike(w), ...(fixed ? { fuzzyParts: fixed.parts, fuzzyIds: fixed.ids } : {}) };
    });
  ocr.words = [...words, ...unknown];
  ocr.picked = null;
  ocr.statusOf = () => (!r.words.length ? t("ocrNoText") : found ? t("ocrFound", found) : t("ocrNoWords")) +
    (switched ? ` · ${t("ocrDirSwitched")}` : "");
  ocr.status = ocr.statusOf();
  $("ocr-bubble").hidden = true;
  // Sama kuva jo näkyvissä (ocrResult, suunnan vaihto, toinen luku): vain merkinnät vaihtuvat. Kuvan luominen
  // uudelleen dekoodasi sen joka kerta (puhelimen grafiikkamuisti +45 Mt, Samsung 2026-11-20) ja välähti.
  const photo = $("ocr-photo"), img = photo.querySelector("img");
  const marks = ocr.words.map((w, i) => `<div class="ocr-word${w.unknown ? " unknown" : ""}${w.cap ? " cap" : ""}" data-i="${i}"></div>`).join("");
  if (img && r.serial != null && photo.dataset.serial === String(r.serial)) {
    photo.querySelectorAll(".ocr-word").forEach((el) => el.remove());
    img.insertAdjacentHTML("afterend", marks);
  } else {
    photo.innerHTML = `<img src="${r.image}" alt="">` + marks;
    photo.dataset.serial = r.serial ?? "";
  }
  $("ocr-view").classList.remove("empty");
  layoutOcr(!ocr.view);
  ocrSecondPass();
}

// Toinen luku (2026-11-20): pohjois- ja inarinsaamen sanat, joita ei löytynyt sanakirjasta, luetaan uudelleen
// Tesseractilla (Ocr.java: SatniOcr.second; Norjan kansalliskirjaston saamen malli). Uusi lukutapa otetaan vain, jos se
// on sellaisenaan sanakirjan sana tai muoto (ei korjauksia eikä sumeaa hakua), joten nimet ja oikein luetut tuntemattomat
// sanat pysyvät ennallaan. Testipenkki: oikein luettuja 95,0 -> 98,6 % (pohjoissaame), 89,7 -> 95,9 % (inari).
// Koltta ja suomi jäävät ML Kitille (Tesseract-malli lukee niitä huonommin).
const SECOND_LANGS = ["sme", "smn"];
const SECOND_SHORT = { sme: ["ja", "jo", "ii", "de", "go", "ge", "mu", "du", "su", "ná", "dá", "ma"], smn: ["ja", "jo", "ij", "le", "ko", "mo"] };
function ocrSecondPass() {
  const api = window.SatniOcr, r = ocr?.r, lang = settings.ocrFrom;
  if (!api?.second || !r || r.serial == null || !SECOND_LANGS.includes(lang) || (lang !== "sme" && !hasMinor(lang))) return;
  r.second ||= {};
  if (r.second[lang]) return;
  // Löydetyt sanat ja yhdyssanaksi selitetyt (válmmaštallanmuttu: osat näkyvät jo kuplassa) jäävät ennalleen
  const known = new Set(ocr.words.filter((w) => !w.unknown || w.fuzzyParts || w.finParts).map((w) => `${w.cx},${w.cy}`));
  // Tuntemattomat kirjainsanat (vähintään 3 kirjainta); tavutettuna yhdistetty sana jää pois (rajaus olisi vain puolikas)
  const list = r.words.map((w, i) => ({ w, i })).filter(({ w }) => !known.has(`${w.cx},${w.cy}`) && w.w && w.h
    && !w.joined && !r.joinsBy?.[lang]?.has(w) && /^[\p{L}ʹ'-]+$/u.test(w.clean) && /\p{L}{3}/u.test(w.clean) && w.t.includes(w.clean)).slice(0, 80);
  if (!list.length) { r.second[lang] = "done"; return; }
  r.second[lang] = "running";
  ocr.secondNote = ` · ${t("ocrSecond")}`;
  ocr.status += ocr.secondNote;
  $("ocr-status").textContent = ocr.status;
  api.second(JSON.stringify({ serial: r.serial, lang, words: list.map(({ w, i }) => ({ i, cx: w.cx, cy: w.cy, w: w.w, h: w.h, a: w.a || 0 })) }));
}
// Tesseractin tulos: {serial, lang, words: [{i, t}]}. Kuva tai suunta on voinut vaihtua odottaessa.
// Hyväksytään vain lukutapa, jonka kirjaimet ovat lähellä ML Kitin lukua (enintään yksi muutos neljää kirjainta
// kohden, tarkkeet ja kirjainkoko pois laskuista) ja jonka jokainen sana on sellaisenaan sanakirjassa. Isolla alkavan
// sanan (usein nimi) ensimmäinen kirjain ei vaihdu (Piibe ei muutu Iibeksi). Kaksi sanaa yhdeksi lukenut ML Kit
// (leatjo = leat jo, nammaja = namma ja; Yle-kuvat 2026-11-20) jaetaan kahdeksi sanaksi.
const secondFold = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/đ/g, "d").replace(/ŋ/g, "n").replace(/ŧ/g, "t").replace(/[^\p{L}]/gu, "");
function editDistance(a, b) {
  const x = [...a], y = [...b];
  let prev = Array.from({ length: y.length + 1 }, (_, j) => j);
  for (let i = 1; i <= x.length; i++) {
    const cur = [i];
    for (let j = 1; j <= y.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[y.length];
}
function ocrSecondResult(res) {
  if (!ocr?.r || !res || res.serial !== ocr.r.serial) return;
  const r = ocr.r, lang = res.lang;
  if (!r.second || r.second[lang] !== "running") return;
  r.second[lang] = "done";
  const note = ocr.secondNote || "";
  ocr.secondNote = "";
  if (note) ocr.status = ocr.status.replace(note, "");
  let changed = 0;
  if ((lang === "sme" || hasMinor(lang)) && Array.isArray(res.words)) {
    const corrector = lang === "sme" ? ocrCorrector() : minorMatcher(lang);
    const looks = lang === "sme" ? OCR_LOOKALIKES : MINOR_LOOKALIKES[lang];
    const exactKnown = (c) => corrector.correct(c) === [...c.toLowerCase()].map((ch) => looks[ch] || ch).join("");
    try {
      // Suurimmasta indeksistä alkaen, jotta sanan jakaminen kahdeksi ei siirrä vielä käsittelemättömiä
      for (const { i, t: read } of [...res.words].sort((a, b) => b.i - a.i)) {
        const w = r.words[i];
        if (!w || typeof read !== "string") continue;
        const toks = read.normalize("NFC").replace(/ı/g, "i").split(/\s+/)
          .map((x) => x.replace(/^[^\p{L}]+|[^\p{L}ʹ]+$/gu, "")).filter((x) => /\p{L}/u.test(x));
        if (!toks.length || toks.length > 3 || toks.some((x) => !/^[\p{L}ʹ'-]+$/u.test(x))) continue;
        const old = secondFold(w.clean), now = secondFold(toks.join(""));
        if (toks.join("").toLowerCase() === w.clean.toLowerCase() && toks.length === 1) continue;
        if (editDistance(old, now) > Math.max(1, Math.floor([...old].length / 4))) continue;
        // Lyhyt sana (alle 7 kirjainta): vain tarkkeet tai tavallinen lukuvirhe (l/1 = i, w = vv, rn = m, kaksoiskirjain
        // yhtenä: Mãhte -> Máhtte). Epätarkoissa
        // kuvissa Tesseract pudottaa tai vaihtaa kirjaimen, ja lyhyestä sanasta tulee helposti toinen sana (gáibit ->
        // gáibi, Admin -> Adnin, suomen maiden -> meiden; oikeat kuvat 2026-11-20)
        const confuse = (x) => x.replace(/[l1|]/g, "i").replace(/w/g, "vv").replace(/rn/g, "m").replace(/(.)\1+/gu, "$1");
        if (toks.length === 1 && [...old].length < 7 && old !== now && confuse(old) !== confuse(now)) continue;
        if (/^\p{Lu}/u.test(w.clean) && old[0] !== now[0]) continue;
        // Jaossa lyhyet palat vain tavallisina pikkusanoina (Maijala ei ole Maija + la)
        if (toks.length > 1 && toks.some((x) => [...x].length < 3 && !SECOND_SHORT[lang].includes(x.toLowerCase()))) continue;
        if (toks.some((x) => [...x].length < 2) || !toks.every(exactKnown)) continue;
        // Kirjainkoko ML Kitin mukaan (Tesseract lukee joskus ison alkukirjaimen pieneksi ja päinvastoin)
        const first = /^\p{Lu}/u.test(w.clean) ? toks[0][0].toUpperCase() : /^\p{Ll}/u.test(w.clean) ? toks[0][0].toLowerCase() : toks[0][0];
        toks[0] = first + toks[0].slice(1);
        const at = w.t.indexOf(w.clean), pre = w.t.slice(0, at), post = w.t.slice(at + w.clean.length);
        if (toks.length === 1) {
          Object.assign(w, { mlkit: w.clean, t: pre + toks[0] + post, clean: toks[0] });
        } else {
          // Laatikko jaetaan sanojen pituuksien suhteessa tekstin suuntaan (väli = puoli kirjainta)
          const lens = toks.map((x) => [...x].length), total = lens.reduce((a, b) => a + b, 0) + 0.5 * (toks.length - 1);
          const rad = (w.a || 0) * Math.PI / 180, dx = Math.cos(rad), dy = Math.sin(rad);
          let pos = -w.w / 2;
          const parts = toks.map((x, k) => {
            const pw = w.w * lens[k] / total, mid = pos + pw / 2;
            pos += pw + w.w * 0.5 / total;
            return { ...w, mlkit: w.clean, t: (k === 0 ? pre : "") + x + (k === toks.length - 1 ? post : ""), clean: x,
              cx: w.cx + dx * mid, cy: w.cy + dy * mid, w: pw };
          });
          r.words.splice(i, 1, ...parts);
        }
        changed++;
      }
    } finally { corrector.free?.(); }
  }
  if (!changed || $("ocr-view").hidden) { $("ocr-status").textContent = ocr.status; return; }
  // Uudet merkinnät; auki ollut kupla avataan uudelleen samalle sanalle
  const picked = ocr.picked != null ? ocr.words[ocr.picked] : null;
  analyzeOcr();
  if (picked) {
    const i = ocr.words.findIndex((w) => w.cx === picked.cx && w.cy === picked.cy);
    if (i >= 0) pickOcrWord(i);
  }
}

// Kuva sovitetaan alueeseen kokonaan näkyviin, ja merkinnät asetetaan kuvan pikseleistä sovitettuun kokoon
function layoutOcr(reset) {
  const stage = $("ocr-stage"), photo = $("ocr-photo");
  $("ocr-status").textContent = ocr.status;
  applyOcrLook();
  const { r, words } = ocr;
  if (!r) return;  // kuvaa ei vielä luettu (koon muutos kesken tunnistuksen)
  // Kuva alkaa ✕/kielipainikkeen/⋯:n ja tilarivin alta, ettei ylimpiä rivejä peitetä (yötesti 2026-11-21: Samsung ja
  // Nothing, rivejä ei voinut maalata ennen kuvan siirtämistä). Zoomattuna kuvan yläreunan voi vetää samaan kohtaan.
  ocr.top = ocrTopInset();
  const k = Math.min(stage.clientWidth / r.width, (stage.clientHeight - ocr.top) / r.height);
  ocr.base = { w: r.width * k, h: r.height * k };
  photo.style.width = `${ocr.base.w}px`;
  photo.style.height = `${ocr.base.h}px`;
  const frame = settings.ocrStyle === "frame";
  for (const el of photo.querySelectorAll(".ocr-word")) {
    const w = words[el.dataset.i], h = w.h * k;
    Object.assign(el.style, {
      left: `${w.cx * k}px`, top: `${w.cy * k}px`,
      width: `${w.w * k + (frame ? h * 0.3 : 2)}px`, height: `${h * (frame ? 1.3 : 1.15)}px`,
      transform: `translate(-50%, -50%) rotate(${w.a || 0}deg)`,
    });
  }
  if (reset || !ocr.view) ocr.view = { s: 1, x: 0, y: 0 };
  applyOcrView();
}

// Suuntapainike (Saame → Suomi), merkintätapa ja väri asetuksista
// Merkinnän värit: saamelaislipun värit, samat kuin otsikon raidassa (styles.css: .stripe)
const OCR_COLORS = ["#e11d48", "#facc15", "#2563eb", "#16a34a"];
// ⋯-paneeli (ja kielipainike): kuvan kieli ja käännöskieli siruina, norjan kohdalla "pohjoissaamen kautta"
function renderOcrSettings() {
  const chips = (kind, codes, cur) => codes.map((c) => {
    const note = kind === "to" && settings.ocrFrom === "smn" && c === "nob" ? t("ocrViaSmeShort")
      : kind === "to" && settings.ocrFrom === "sms" && c === "sme" ? t("ocrViaFinShort") : "";
    return `<button role="radio" aria-checked="${c === cur}" data-${kind}="${c}" class="os-chip${c === cur ? " on" : ""}">` +
      `<span>${esc(ocrLangName(c))}</span>${note ? `<small>${esc(note)}</small>` : ""}</button>`;
  }).join("");
  $("ocr-from-list").innerHTML = chips("from", ocrSources(), settings.ocrFrom);
  $("ocr-to-list").innerHTML = chips("to", ocrTargets(settings.ocrFrom), ocrTo());
  for (const b of $("ocr-style-seg").children) {
    const on = b.dataset.style === (settings.ocrStyle === "frame" ? "frame" : "underline");
    b.classList.toggle("active", on); b.setAttribute("aria-checked", on);
  }
  for (const b of $("ocr-swatches").children) { const on = b.dataset.color === settings.ocrColor; b.classList.toggle("active", on); b.setAttribute("aria-checked", on); }
  const rot = !!(ocr && window.SatniOcr?.rotate);
  $("ocr-rotate-left").disabled = $("ocr-rotate-right").disabled = !rot;
}
// Kielipainike: jos nimet eivät mahdu (kapea näyttö, iso fontti), tiiviimpi tyyli
function fitOcrPill() {
  const pill = $("ocr-dir");
  pill.classList.remove("tight");
  if ($("ocr-view").hidden) return;
  if ([...pill.querySelectorAll("span")].some((x) => x.scrollWidth > x.clientWidth + 1)) pill.classList.add("tight");
}
function openOcrSettingsSheet() {
  if (ocr?.picked != null) pickOcrWord(null);
  renderOcrSettings();
  $("ocr-settings").hidden = false;
}
// Kielten vaihto: kuvan kielen muutos hakee sanat uudelleen, käännöskielen muutos vain kuplan tekstin
function setOcrLangs(from, to) {
  const fromChanged = from !== settings.ocrFrom;
  settings.ocrFrom = from;
  settings.ocrTo = ocrTargets(from).includes(to) ? to : "";
  saveSettings();
  applyOcrLook();
  if (!ocr) return;
  if (fromChanged) { ocr.autoDir = false; showOcrHint(null); findOcrWords(); return; }
  for (const w of ocr.words) { w.gloss = null; w.cands = null; }
  if (ocr.picked != null) pickOcrWord(ocr.picked);
}
// ⇄: pohjoissaame -> suomi/norja vaihtuu suomi/norja -> pohjoissaame ja päinvastoin; pohjoissaame <-> inari
// Inari <-> pohjoissaame vaihtuu aina samaksi pariksi toisin päin (käyttäjä 2026-11-20): tarvittava kieli otetaan käyttöön
// (käännöskieleksi tai kuvan kieleksi, ilmoituksella), eikä vaihto putoa suomeen. Asetuksista sen voi taas poistaa.
async function swapOcrLangs() {
  const from = settings.ocrFrom, to = ocrTo();
  if (from === "smn" && to === "sme") {
    if (!targetOn("smn")) { settings.ocrTargets = [...new Set([...settings.ocrTargets, "smn"])]; renderOcrOpts(); toast(t("ocrTargetAdded", ocrLangName("smn"))); }
    return setOcrLangs("sme", "smn");
  }
  if (from === "sme" && to === "smn") {
    if (!minorOn("smn")) {
      settings.ocrLangs = [...new Set([...settings.ocrLangs, "smn"])];
      saveSettings(); renderOcrOpts();
      await syncMinorDbs();
      if (!minorOn("smn")) return;  // sanaston lataus epäonnistui: suunta ennallaan
      toast(t("ocrSourceAdded", ocrLangName("smn")));
    }
    return setOcrLangs("smn", "sme");
  }
  if (settings.lang === "eng" && from === "sme") return to === "smn" ? setOcrLangs("smn", "sme") : undefined;
  if (from === "sme") return to === "smn" ? setOcrLangs("smn", "sme") : setOcrLangs("ui", "sme");
  if (from === "ui") return setOcrLangs("sme", settings.lang);
  return to === "sme" ? setOcrLangs("sme", from === "smn" ? "smn" : settings.lang) : setOcrLangs("ui", "sme");
}
// Vihje kuvan yläpuolella: kieli näyttää olevan inarin- tai koltansaamea, mutta sitä ei ole valittu kuvan kieleksi.
// Asetukset avaa Työkalut-sivun valokuvahaun kielet; × piilottaa vihjeen tämän käynnistyksen ajaksi.
const hintDismissed = {};
function showOcrHint(lang) {
  const el = $("ocr-offer");
  if (!lang) { el.hidden = true; return; }
  el.dataset.lang = lang;
  el.innerHTML = `<span class="ocr-offer-text">${esc(t("ocrHint")[lang])}</span><span class="ocr-offer-actions">` +
    `<button data-hint="settings" class="primary">${esc(t("ocrHintSettings"))}</button>` +
    `<button data-hint="close" class="ocr-offer-x" aria-label="${esc(t("close"))}">×</button></span>`;
  el.hidden = false;
}
function openOcrSettings() {
  $("ocr-view").hidden = true;
  openSettings();
  showSettingsPage("tools");
  setTimeout(() => $("ocr-opts")?.scrollIntoView({ block: "center" }), 50);
}

// Kuvan kieli (mistä) ja käännöskieli (mihin): pohjoissaame -> suomi/norja (käännöskieli) tai inari;
// inari -> suomi, pohjoissaame tai norja (pohjoissaamen kautta); suomi/norja -> pohjoissaame
// Inarinsaame valittavissa vain, kun se on otettu käyttöön asetuksista (Muut kielet); tunnistus kokeilee sitä silti ja
// tarjoaa käyttöönottoa (showOcrOffer)
// Valokuvahaun omat asetukset: kuvan lisäkielet (settings.ocrLangs: inari, koltta; tiedosto ladattuna) ja käännöskielet
// (settings.ocrTargets; käyttöliittymän kieli aina mukana)
const minorOn = (lang) => hasMinor(lang) && settings.ocrLangs.includes(lang);
const smnOn = () => minorOn("smn");
// Englanniksi 09.12. alkaen kuten suomeksi ja norjaksi: englanninkielinen kuva (sanat saameksi) ja lauseen kääntäminen
// (saame -> englanti: lauseet-en.js smeEngRealize)
const ocrSources = () => ["sme", ...MINOR.filter(minorOn), "ui"];  // 09.12.: myös englanniksi (englanninkielinen kuva -> saame)
const targetOn = (c) => c === settings.lang || settings.ocrTargets.includes(c);
function ocrTargets(from) {
  const all = from === "sme" ? [...(settings.lang === "eng" ? ["eng"] : []), "fin", "nob", "smn"] : from === "smn" ? ["fin", "sme", "nob"] : from === "sms" ? ["fin", "nob", "sme"] : ["sme"];
  const ts = all.filter(targetOn).sort((a, b) => (b === settings.lang) - (a === settings.lang));
  return ts.length ? ts : [all[0]];
}
function ocrTo() {
  const ts = ocrTargets(settings.ocrFrom);
  if (ts.includes(settings.ocrTo)) return settings.ocrTo;
  return isMinor(settings.ocrFrom) ? (settings.lang === "nob" ? "nob" : "fin") : ts[0];
}
const ocrLangName = (code) => (code === "ui" ? t("ocrLangs")[settings.lang] : t("ocrLangs")[code]);
function applyOcrLook() {
  // Inari poistettu käytöstä asetuksista: kuvan kieli takaisin pohjoissaameksi (vain kun tietokanta on ladattu)
  if (db && isMinor(settings.ocrFrom) && !minorOn(settings.ocrFrom)) { settings.ocrFrom = "sme"; saveSettings(); }
  $("ocr-pick").style.visibility = $("ocr-selfsel").style.visibility = "";
  // Yläreunan kielipainike: Pohjoissaame → Suomi ▾ (avaa ⋯-paneelin)
  const arrow = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
  const chev = `<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>`;
  $("ocr-dir").innerHTML = `<span>${esc(ocrLangName(settings.ocrFrom))}</span>${arrow}<span>${esc(ocrLangName(ocrTo()))}</span>${chev}`;
  fitOcrPill();
  $("ocr-dir").setAttribute("aria-label", `${t("ocrFromLabel")}: ${ocrLangName(settings.ocrFrom)}, ${t("ocrToLabel")}: ${ocrLangName(ocrTo())}`);
  if (!$("ocr-settings").hidden) renderOcrSettings();
  const photo = $("ocr-photo");
  photo.classList.toggle("style-frame", settings.ocrStyle === "frame");
  photo.classList.toggle("style-underline", settings.ocrStyle !== "frame");
  photo.style.setProperty("--mark", settings.ocrColor);
  photo.classList.toggle("mark-light", settings.ocrColor === "#facc15");  // keltainen: vahvempi merkintä
}

// Napautettu sana: kupla sanan yläpuolelle (tai alle, jos yläpuolella ei ole tilaa); null sulkee kuplan.
// Kuuntele-painike lausuu sanan kuvassa olevassa muodossa (dagan, ei dahkat).
const OPEN_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"
  stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>`;
const SPEAK_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"
  stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>`;
// Kuplan viimeinen rivi: virheilmoitus (kaikki voi olla väärin: luettu sana, perusmuoto, käännös)
const OCR_REPORT_ROW = () => `<span class="b-row b-report" data-report="1"><span class="b-tr">⚑ ${esc(t("reportError"))}</span></span>`;
function ocrReport() {
  const w = ocr?.words?.[ocr.picked];
  if (!w) return;
  const g = w.unknown ? null : w.gloss || {};
  const parts = w.unknown && w.cands?.length ? w.cands.map((c) => `${c.word}${c.trans ? " = " + c.trans : ""}`).join("; ") : "";
  const via = g?.via || w.cands?.find((c) => c.via)?.via;
  openCtxReport({ place: "photo", word: w.word, lines: [
    ["lang", `${ocrLangName(settings.ocrFrom)} → ${ocrLangName(ocrTo())}`],
    ["base", g?.lemma || ""],
    ["shown", g ? [g.form, g.trans, g.alt?.text].filter(Boolean).join(" · ") : parts || t("ocrUnknown")],
    ["via", via ? viaText(via) : ""],
    // Toinen luku vaihtoi sanan: ML Kitin alkuperäinen luku mukaan (sekin voi olla oikein)
    ["read", w.mlkit ? `ML Kit: ${w.mlkit} → Tesseract: ${w.clean}` : ""],
    ["sentence", (() => { try {
      const i = ocr.r.words.findIndex((r) => r.cx === w.cx && r.cy === w.cy);
      return i < 0 ? "" : ocrSentenceAround(i).map((r) => r.t ?? r.text ?? r.word ?? "").join(" ");
    } catch (e) { return ""; } })()],
  ] });
}
function pickOcrWord(i) {
  const photo = $("ocr-photo"), bubble = $("ocr-bubble");
  if (ocr?.pickMode && i != null) {
    // Ensimmäinen ja viimeinen sana (käyttäjä 2026-12-01): ensimmäinen napautus merkitsee lauseen alun, toinen lopun, ja
    // niiden väliset sanat lukujärjestyksessä käännetään. Sama sana kahdesti = automaattinen lause kuten ennen.
    if (ocr.pickStart == null) {
      ocr.pickStart = i;
      $("ocr-photo").querySelector(`.ocr-word[data-i="${i}"]`)?.classList.add("pick-start");
      $("ocr-pick-hint").querySelector("span").textContent = t("sentPickEnd");
      return;
    }
    const start = ocr.pickStart;
    setPickMode(false);
    if (ocr.flashing) return;  // tuplanapautus välähdyksen aikana
    ocr.flashing = true;
    if (start === i) {
      flashSentence(i, () => { ocr.flashing = false; if ($("ocr-view").hidden) return; ocr.picked = i; pickSentence(); });
      return;
    }
    const ri = (k) => ocr.r.words.findIndex((r) => r.cx === ocr.words[k].cx && r.cy === ocr.words[k].cy);
    const a = Math.min(ri(start), ri(i)), b = Math.max(ri(start), ri(i));
    const range = a < 0 ? [] : ocr.r.words.slice(a, b + 1);
    flashWords(range, () => { ocr.flashing = false; if ($("ocr-view").hidden) return; pickOcrWord(null); openSentView(a, range); });
    return;
  }
  photo.querySelector(".picked")?.classList.remove("picked");
  ocr.picked = i;
  const w = i == null ? null : ocr.words[i];
  if (!w) { ocr.picked = null; bubble.hidden = true; return; }
  photo.querySelector(`[data-i="${i}"]`)?.classList.add("picked");
  if (w.unknown) { pickUnknownOcrWord(w); return; }
  if (!w.gloss) w.gloss = ocrGloss(w.word, ocrOrig(w));
  // Rivi = saamen sana ja sen käännös: ensin kuvan muoto (beavddis  pöydässä / pöydästä), alla himmeämpänä perusmuoto
  // (beavdi  pöytä). Perusmuotoinen sana yhdellä rivillä; jos muotoa ei voi kääntää, ylärivillä on vain saamen sana.
  // Enintään kaksi muotoa (mus = minulla / minulta …): loput näkyvät sanakortilla
  // Alapaneeli (2026-11-20): kuvan muoto isolla ja sen käännös, perusmuoto käännöksineen himmeämpänä, toinen merkitys ja
  // välikieli omille riveilleen; alla Sanakirja, Poimi lause, Korjaa ja Ilmoita. Enintään kolme muotoa (mus = minulla /
  // minulta …): loput näkyvät sanakortilla.
  const short = (trans) => {
    const parts = (trans || "").split(" / ");
    return parts.slice(0, 3).map(esc).join(" /<wbr> ") + (parts.length > 3 ? ` <span class="b-more">…</span>` : "");
  };
  const g = w.gloss;
  let big = g.lemma ? g.form || g.trans : g.trans;
  // Kaksiosainen nimi (Elli-Marja, Biret-Iŋgá): koko nimi ja "nimi" kuten lausenäkymässä, ei loppuosaa "marja – naisen
  // nimi" (yötesti 2026-11-21, Samsung)
  const twoPartName = /^\p{Lu}\p{L}*-\p{Lu}\p{L}+$/u.test(w.clean || "") && g.prop && (!g.trans || /(nimi|navn|name)\b/i.test(g.trans));
  if (twoPartName) big = t("sentName");
  // Sanakirjan sana ilman käännöstä (giellavuoigatvuođaid): käännös osista kuten lausenäkymässä (≈ kieli + oikeuksien)
  if (!big && sentCanSplit() && [...w.word].length >= 6) {
    const lang = settings.ocrFrom, parts = isMinor(lang) ? splitMinorCompound(lang, w.word)?.map((x) => x.stem) : splitCompound(w.word);
    const info = parts ? compoundPartsInfo(parts) : null;
    if (info?.trans) big = `≈ ${info.trans}`;
  }
  const base = g.lemma ? `<div class="sh-base"><span class="sh-lab">${esc(t("ocrBaseForm"))}</span> <b>${esc(g.lemma)}</b>${g.form ? ` · ${short(g.trans)}` : ""}</div>` : "";
  const alt = g.alt ? `<div class="sh-note">${esc(t("ocrAlso"))}: ${esc(g.alt.text)}${g.alt.lemma ? ` (${esc(g.alt.lemma)})` : ""}</div>` : "";
  const via = g.via ? `<div class="sh-note">${esc(viaText(g.via))}</div>` : "";
  bubble.innerHTML = `<div class="sh-handle"></div><div class="sh-body">` +
    `<div class="sh-head"><div class="sh-title" data-open="1"><div class="sh-word">${esc(twoPartName ? w.clean : w.word)}</div>${twoPartName ? "" : base}</div>` +
    `<button type="button" class="b-speak sh-speak" aria-label="${esc(t("listen"))}" ${g.say ? "" : "hidden"}>${SPEAK_ICON}</button></div>` +
    `<div class="sh-tr" data-open="1">${big ? short(big) : "–"}</div>${alt}${via}</div>` + ocrSheetActions(true);
  bubble.setAttribute("aria-label", twoPartName ? w.clean : w.word);
  bubble.hidden = false;
  revealOcrWord();
}
// Paneelin alarivi: Sanakirja (tunnettu sana), Poimi lause, Korjaa (pohjois- ja inarinsaame), Ilmoita virheestä
const SH_ICONS = {
  open: `<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2V5z"/><path d="M4 19a2 2 0 0 1 2-2h12"/>`,
  pick: `<path d="M4 7h16M4 12h16M4 17h10"/>`,
  fix: `<path d="M4 20h4L19 9l-4-4L4 16v4z"/>`,
  split: `<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/>`,
  report: `<path d="M5 21V4h11l-2 4 2 4H5"/>`,
  search: `<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>`,
};
const shIcon = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SH_ICONS[k]}</svg>`;
function ocrSheetActions(known) {
  const b = (attr, icon, label) => `<button type="button" ${attr}>${shIcon(icon)}<span>${esc(label)}</span></button>`;
  return `<div class="sh-actions">` + (known ? b(`data-open="1"`, "open", t("sentOpen")) : "") + b(`data-act="pick"`, "pick", t("sentPick")) +
    (known && sentCanSplit() ? b(`data-act="fix"`, "fix", t("ocrFix")) : "") + b(`data-report="1"`, "report", t("ocrReportShort")) + `</div>`;
}
// Valittu sana näkyviin paneelin ja yläpalkin väliin: kuvaa siirretään vain, jos sana jäisi paneelin alle
function revealOcrWord() {
  const el = $("ocr-photo").querySelector(".picked"), stage = $("ocr-stage"), sheet = $("ocr-bubble");
  if (!el || !ocr?.view || sheet.hidden) return;
  const s = stage.getBoundingClientRect(), b = el.getBoundingClientRect();
  const top = s.top + ($(".ocr-top")?.offsetHeight || 0) + 8, bottom = sheet.getBoundingClientRect().top - 12;
  if (b.top >= top && b.bottom <= bottom) return;
  const want = bottom > top ? (top + bottom) / 2 : top;
  ocr.view.y += want - (b.top + b.bottom) / 2;
  // Kuvan reunat eivät rajoita tätä siirtoa (alin rivi saa nousta paneelin yläpuolelle)
  $("ocr-photo").style.transform = `translate(${ocr.view.x}px, ${ocr.view.y}px) scale(${ocr.view.s})`;
}

// Tuntematon sana: enintään kolme lähintä saamen sanaa (yksi kirjain eri, puuttuu tai liikaa) ja muokkaa-painike,
// joka vie sanan hakukenttään jokerihakua varten (á?bmogis). Rivin napautus avaa sen sanan.
const EDIT_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"
  stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>`;
function pickUnknownOcrWord(w) {
  const bubble = $("ocr-bubble");
  if (!w.cands && w.finParts) {
    // Suomen yhdyssana: osat perusmuodossa saamennoksineen (viranomainen = eiseváldi …, tiedote = dieđáhus …)
    w.parts = w.finParts.map((p) => p.word);
    w.cands = w.finParts.map((p) => ({ word: p.word, trans: ocrGloss(p.word).trans, lemma: "", part: true }));
  }
  if (!w.cands && isMinor(settings.ocrFrom)) {
    // Inarin/koltan yhdyssana: osat perusmuodossa käännöksineen; napautus avaa pohjoissaamen vastineen
    const lang = settings.ocrFrom, to = ocrTo();
    const parts = w.fuzzyParts ? w.fuzzyParts.map((stem, k) => ({ stem, id: w.fuzzyIds[k] })) : splitMinorCompound(lang, w.word);
    w.parts = parts && parts.map((p) => p.stem);
    w.cands = (parts || []).map((p) => {
      const row = mall(lang, `SELECT * FROM ${lang}_words WHERE id = ?`, [p.id])[0] || {};
      const open = splitList(row.sme)[0] || (splitList(row.fin)[0] || "").replace(/\s*\(.*$/, "") || p.stem;
      const info = minorTransInfo(lang, row, to);
      return { word: p.stem, open, trans: info.text, via: info.via, lemma: row.lemma && row.lemma.toLowerCase() !== p.stem ? row.lemma : "", part: true };
    });
  }
  if (!w.cands) {
    w.cands = settings.ocrFrom === "sme" ? ocrRepairs(w.word, capWord(w.clean)) : [];
    // Yhdyssana, jota ei ole sanakirjassa: osat omille riveilleen (almmustahttin + ortnega)
    w.parts = settings.ocrFrom === "sme" ? w.fuzzyParts || splitCompound(w.word) : null;
    if (w.parts) w.cands = [...w.cands.slice(0, 1), ...w.parts.map((part) => {
      // Yhdysmuoto (geaidno): käännös ja haku perusmuodolla (geaidnu)
      const base = cmpLemma.get(part), g = ocrGloss(base || part);
      return { word: part, open: base, trans: (g.lemma ? g.form || g.trans : g.trans).split(" / ").slice(0, 2).join(" / "),
        lemma: base || g.lemma || "", part: true };
    })];
  }
  // Koko yhdyssanan suomennos kuten haussa ja lausenäkymässä (váralašvuođa + dieđáhusaid ≈ vaaratiedotteita), vain
  // korpuksesta vahvistettuna; arvattua ei näytetä, osat näkyvät riveillään. Lasketaan joka avauksella, koska
  // sanaparit voivat latautua vasta kuvan jälkeen.
  let whole = "";
  if (w.parts && !w.finParts && settings.ocrFrom === "sme" && ocrTo() === "fin" && settings.lang === "fin") {
    const info = compoundPartsInfo(w.parts, { named: capWord(w.clean || "") });
    if (info?.trans && !info.guessed) whole = `<div class="sh-tr">≈ ${esc(info.trans)}</div>`;
    else if (!(ngramDb && ngramLang === "fin") && ngramLoading) {
      const idx = ocr.picked;
      ngramLoading.then(() => { if (ocr?.picked === idx && !$("ocr-bubble").hidden) pickUnknownOcrWord(w); }).catch(() => {});
    }
  }
  // Paneeli: kuvan luku, "Tarkoititko?" ja ehdotukset kortteina (lähimmät sanat; yhdyssanan osat yhtenä korttina, osa
  // kerrallaan avattavissa), alla Kirjoita sana itse, Jaa osiin itse ja Ilmoita. Kirjoituskenttä aukeaa vasta pyydettäessä.
  const near = w.cands.filter((c) => !c.part), parts = w.cands.filter((c) => c.part);
  const card = (c) => `<button type="button" class="sh-card" data-cand="${esc(c.open || c.word)}"><b>${esc(c.word)}</b>` +
    `<span>${esc(c.trans || "")}${c.lemma ? ` <span class="b-more">(${esc(c.lemma)})</span>` : ""}</span></button>`;
  const partsCard = parts.length ? `<div class="sh-card sh-parts">${parts.map((c, k) => `${k ? `<span class="sh-plus">+</span>` : ""}` +
    `<button type="button" class="sh-part" data-cand="${esc(c.open || c.word)}"><b>${esc(c.word)}</b><span>${esc(c.trans || "–")}</span></button>`).join("")}</div>` : "";
  // Osien välikielen sanat yhdelle riville (pohjoissaamen kautta: uđas, vuorká)
  const viaWords = [...new Set(w.cands.flatMap((c) => c.via?.words?.slice(0, 1) || []))];
  const viaRow = viaWords.length ? `<div class="sh-note">${esc(viaText({ lang: w.cands.find((c) => c.via).via.lang, words: viaWords }))}</div>` : "";
  const any = near.length || parts.length;
  let cut = "";
  try { cut = sentCutout(w, 1.8) || ""; } catch (e) { cut = ""; }
  const canFix = sentCanSplit(), b = (attr, icon, label) => `<button type="button" class="sh-chip" ${attr}>${shIcon(icon)}<span>${esc(label)}</span></button>`;
  bubble.innerHTML = `<div class="sh-handle"></div><div class="sh-body">` +
    `<div class="sh-read"><span class="sh-lab">${esc(t("sentInPhoto"))}</span>${cut ? `<img src="${cut}" alt="${esc(w.clean || w.word)}">` : `<span class="sh-raw">${esc(w.clean || w.word)}</span>`}</div>` +
    `<div class="sh-note">${esc(t("ocrNoMatch"))}</div>` +
    whole +
    (any ? `<div class="sh-q">${esc(t("ocrMeant"))}</div>${near.map(card).join("")}${partsCard}` : "") + viaRow + `</div>` +
    `<div class="sh-chips">${canFix ? b(`data-act="fix"`, "fix", t("ocrTypeSelf")) : b(`data-act="search"`, "search", t("ocrEdit"))}` +
    (canFix && [...w.word].length >= 6 ? b(`data-split="1"`, "split", t("ocrSplitSelf")) : "") +
    b(`data-act="pick"`, "pick", t("sentPick")) + b(`data-report="1"`, "report", t("ocrReportShort")) + `</div>`;
  bubble.setAttribute("aria-label", w.word);
  bubble.hidden = false;
  revealOcrWord();
}

// Yhden kirjaimen korjaukset (puuttuva, väärä tai ylimääräinen kirjain) saamen sanoiksi ja muodoiksi; yleisin sana
// ensin. Korpuskoe 2026-11-17: pudotetusta kirjaimesta 69 % ainoa ehdokas ja oikea, 23 % oikea ehdokkaiden joukossa.
const OCR_ALPHABET = [..."abcdefghijklmnopqrstuvwyzáčđŋšŧžåäöâ"];
// Suomen yhdyssana, jota ei ole sanakirjassa (viranomaistiedote = viranomainen + tiedote): loppuosa on suomen sana tai
// sen taivutusmuoto, jolla on saamennos (uiRows), alkuosa Voikolla tarkistettu yhdyssanan alkumuoto (fin_cmp:
// viranomais -> viranomainen, kansan -> kansa) tai kaksi-kolme sellaista peräkkäin (tieto + suoja + seloste).
// Pisin loppuosa ensin. Palauttaa [{stem, word}] (word = perusmuoto) tai null.
function splitFinCompound(word) {
  const w = word.toLowerCase();
  if (w.length < 7 || !/^\p{L}+$/u.test(w) || !hasTable("fin_cmp")) return null;
  const subs = new Set();
  for (let i = 0; i < w.length; i++) for (let j = i + 2; j <= w.length - 3; j++) subs.add(w.slice(i, j));
  const list = [...subs], left = new Map();
  for (let i = 0; i < list.length; i += 400) {
    const part = list.slice(i, i + 400);
    for (const r of all(`SELECT stem, word FROM fin_cmp WHERE stem IN (${part.map(() => "?").join(",")})`, part)) {
      if (!left.has(r.stem)) left.set(r.stem, r.word);
    }
  }
  if (!left.size) return null;
  const leftParts = (s, depth) => {
    if (left.has(s)) return [s];
    if (depth >= 2) return null;
    for (let i = s.length - 2; i >= 2; i--) {
      if (!left.has(s.slice(i))) continue;
      const head = leftParts(s.slice(0, i), depth + 1);
      if (head) return [...head, s.slice(i)];
    }
    return null;
  };
  for (let i = 2; i <= w.length - 3; i++) {
    const head = leftParts(w.slice(0, i), 0);
    if (!head) continue;
    // Loppuosa on substantiivi tai adjektiivi (saamennos N/A): suomen yhdyssana päättyy niihin, ja verbinmuoto
    // jakaisi taivutettuja sanoja väärin (kuva + tulla, kirja + imin, tyypillis + esti; Voikko-koe 2026-11-18)
    const right = w.slice(i), rows = uiRows(right).filter((r) => r.pos === "N" || r.pos === "A");
    if (!rows.length) continue;
    return [...head.map((p) => ({ stem: p, word: left.get(p) })), { stem: right, word: rows.find((r) => r.via)?.via.base || right }];
  }
  return null;
}

// Norjan yhdyssana, jota ei ole sanakirjassa (vinterjakke = vinter + jakke, reinkjøttsuppe = reinkjøtt + suppe; yötyö 10.12.):
// loppuosa (vähintään 4 kirjainta) on norjan substantiivi tai adjektiivi tai sen taivutusmuoto, jolla on saamennos;
// alkuosa (vähintään 3 kirjainta) norjan substantiivi tai adjektiivi, liitekirjain s tai e sallittu (skole-, arbeids-).
// Pisin loppuosa ensin. Kuten suomessa: näytetään vain napautuksesta osat saamennoksineen.
function splitNbCompound(word) {
  const w = word.toLowerCase();
  if (w.length < 7 || !/^\p{L}+$/u.test(w)) return null;
  const na = (x) => uiRows(x).filter((r) => r.pos === "N" || r.pos === "A");
  for (let i = 3; i <= w.length - 4; i++) {
    const right = w.slice(i), rr = na(right);
    if (!rr.length) continue;
    const l0 = w.slice(0, i);
    for (const left of [l0, /[se]$/.test(l0) && l0.length > 3 ? l0.slice(0, -1) : null].filter(Boolean)) {
      const lr = na(left);
      if (lr.length) return [{ stem: l0, word: lr.find((r) => r.via)?.via.base || left }, { stem: right, word: rr.find((r) => r.via)?.via.base || right }];
    }
  }
  return null;
}

// Yhdyssanan jako (almmustahttinortnega = almmustahttin + ortnega): loppuosa on tunnettu sana tai muoto, alkuosa
// substantiivin tai adjektiivin perusmuoto, substantiivin yksikön genetiivi tai adjektiivin attribuuttimuoto (tai
// itse kahdesta tällaisesta, kaksi tasoa). Osat vähintään 4 kirjainta (alkuosan osat 3). Pisin loppuosa ensin.
// Korpuskoe 2026-11-17: sanakirjasta puuttuvista yhdyssanoista 58 % oikea pääsana, selvästi väärin alle 1 %,
// suomen sanoista jaettiin 0,4 %. Näytetään vain napautuksesta, ei automaattisesti.
// Lukusanan genetiivi alkuosana kuten substantiivin (guovtte + olbmo + beavddi, käyttäjä 2026-11-28): sanakirjassa
// 59 guovtte- ja 33 golmma-alkuista yhdyssanaa; GiellaLT:n analysaattori ei muodosta niitä itse. Myös substantiivin
// monikon genetiivi (jekkiid + suodjalanguovlu, guovlluid + geavaheapmi): korpuskoe 2026-11-28, 4 000 sanakirjasta puuttuvaa
// yhdyssanaa, jaetut 92,9 -> 94,6 %, aiemmat jaot ennallaan. Vain hakuun ja kuvan sanan osiin, ei kuvahaun sumeaan hakuun.
// Yhdysmuoto -> perusmuoto (geaidno -> geaidnu): kuplassa osan käännös ja napautus haetaan perusmuodolla
const cmpLemma = new Map();
function splitCompound(word) {
  const w = smeSpellNormal(word.toLowerCase());  // soabadankomiššuvnna -> soabadan + kommišuvnna (07.12.)
  if (w.length < 8 || !/^\p{L}+$/u.test(w)) return null;
  const subs = new Set();
  for (let i = 0; i < w.length; i++) for (let j = i + 3; j <= w.length; j++) subs.add(w.slice(i, j));
  const list = [...subs], known = new Set(), left = new Set();
  for (let i = 0; i < list.length; i += 300) {
    const part = list.slice(i, i + 300), marks = part.map(() => "?").join(",");
    for (const r of all(`SELECT surface AS v FROM paradigms WHERE surface IN (${marks})
                         UNION SELECT lemma_fold FROM dictionary WHERE lemma_fold IN (${marks})`, [...part, ...part])) known.add(r.v);
    for (const r of all(`SELECT lemma_fold AS v FROM dictionary WHERE pos IN ('N', 'A') AND lemma_fold IN (${marks})
        UNION SELECT p.surface FROM paradigms p JOIN dictionary d ON d.id = p.word_id JOIN tags t ON t.id = p.tag_id
        WHERE p.surface IN (${marks}) AND ((d.pos IN ('N', 'Num') AND t.tag = 'Sg+Gen') OR (d.pos = 'N' AND t.tag = 'Pl+Gen') OR (d.pos = 'A' AND t.tag IN ('Attr', 'Sg+Gen'))
          OR (d.pos = 'V' AND t.tag = 'Actio+Nom'))`,
      [...part, ...part])) left.add(r.v);
    if (hasTable("sme_cmp")) {
      for (const r of all(`SELECT stem, lemma FROM sme_cmp WHERE stem IN (${marks})`, part)) { left.add(r.stem); cmpLemma.set(r.stem, r.lemma); }
    }
  }
  const leftParts = (s, depth) => {
    if (left.has(s)) return [s];
    if (depth >= 2) return null;
    for (let i = 3; i <= s.length - 3; i++) {
      if (!left.has(s.slice(i))) continue;
      const head = leftParts(s.slice(0, i), depth + 1);
      if (head) return [...head, s.slice(i)];
    }
    return null;
  };
  for (let i = 4; i <= w.length - 4; i++) {
    if (!known.has(w.slice(i))) continue;
    const head = leftParts(w.slice(0, i), 0);
    if (head && head.every((p) => p.length >= 3) && head[0].length >= 4) return [...head, w.slice(i)];
  }
  return null;
}

// Pienellä alkava sana kuvassa: ei nimiä ehdokkaiksi (lij -> Liv, type -> Tyge)
function ocrRepairs(word, capital = false) {
  const w = [...word].map((c) => OCR_LOOKALIKES[c] || c).join("").replace(/[[\]*?]/g, "");
  const chars = [...w];
  const pats = new Set(), exact = new Set();
  for (let i = 0; i <= chars.length; i++) pats.add([...chars.slice(0, i), "?", ...chars.slice(i)].join(""));
  for (let i = 0; i < chars.length; i++) {
    pats.add([...chars.slice(0, i), "?", ...chars.slice(i + 1)].join(""));
    exact.add([...chars.slice(0, i), ...chars.slice(i + 1)].join(""));
  }
  // Kirjaimella alkavat kuviot käyttävät hakemistoa. Ensimmäisen kirjaimen korjaus kirjaimisto läpi tarkkoina
  // sanoina (myös hakemistolla): ?-alkuinen GLOB lukisi koko taulun, OnePlus Nordilla 2,4 s.
  const rest = [...pats].filter((p) => p[0] !== "?");
  for (const p of pats) if (p[0] === "?") for (const c of OCR_ALPHABET) exact.add(c + p.slice(1));
  const found = new Map();
  const take = (rows) => { for (const r of rows) if (!found.has(r.v) || r.freq > found.get(r.v)) found.set(r.v, r.freq || 0); };
  const q = (where, params) => take(all(`SELECT p.surface AS v, MAX(d.freq) AS freq FROM paradigms p JOIN dictionary d ON d.id = p.word_id
    WHERE ${where} GROUP BY p.surface UNION SELECT d.sme_lemma, d.freq FROM dictionary d
    WHERE ${where.replace(/p\.surface/g, "d.lemma_fold")}`, [...params, ...params]));
  for (const p of rest) q("p.surface GLOB ?", [p]);
  const ex = [...exact];
  for (let i = 0; i < ex.length; i += 400) q(`p.surface IN (${ex.slice(i, i + 400).map(() => "?").join(",")})`, ex.slice(i, i + 400));
  const out = [];
  // Kaksoiskirjaimen i tai j palautus ensin (ige -> iige ennen iđe:tä): tunnistuksen yleisin virhe, muuten yleisyyden mukaan
  const lw = w.toLowerCase();
  const dbl = (v) => [...v].length === [...lw].length + 1 && [...v].some((c, i, a) => /[ij]/.test(c) && a[i + 1] === c && a.slice(0, i).join("") + a.slice(i + 1).join("") === lw);
  for (const [v] of [...found].sort((a, b) => dbl(b[0]) - dbl(a[0]) || b[1] - a[1])) {
    if (fold(v) === fold(w) || v.length < 2 || (!capital && /^\p{Lu}/u.test(v))) continue;
    const g = ocrGloss(v);
    if (!g.trans) continue;
    const trans = (g.lemma ? g.form || g.trans : g.trans).split(" / ").slice(0, 2).join(" / ");
    out.push({ word: v, trans, lemma: g.lemma || "" });
    if (out.length >= 3) break;
  }
  return out;
}

// --- Poimi lause: kuvan lause omaan näkymäänsä (sanat siruina, käännös alla) ---
// Lause löytyy valitun sanan ympäriltä lukujärjestyksessä (. ! ? : rajaavat). Sirun napautus: merkitykset ja sanan
// muokkaus; tuntematon sana näytetään kuvasta leikattuna, ja sen voi korjata (lähimmät sanat, yhdyssanan osat).
// Käännös kootaan sana sanalta: taivutettu sana muotonsa käännöksenä (bálválusain -> palveluissa), nimet sellaisinaan.
// Suuntaa antava; käyttäjän valinnat säilyvät kuvan ajan (ocr.sentChoice).
let sent = null;  // { toks: [{ t, clean, cx, cy, w, h, punct, word, unknown, name, opts, choice }], sheet: index }
// --- Lause-välilehti, pohjoissaame -> käyttöliittymän kieli (käyttäjä 2026-11-26): kirjoitettu lause samalla koneella
// kuin Lause kuvasta (korjaus, merkitykset, lauseyhteyden säännöt, sirut ja valikko). Kuvan tila (ocr) ja kuvan
// asetukset säilyvät: lauseen oma tila vaihdetaan paikalleen vain laskennan ja lausenäkymän käsittelijöiden ajaksi.
function sentCtx(fn) {
  if (!sent?.lause) return fn();
  const keep = { ocr, from: settings.ocrFrom, to: settings.ocrTo, fixed: ocrFixedCompoundsBy };
  ocr = sent.lause.ocr; settings.ocrFrom = "sme"; settings.ocrTo = ""; ocrFixedCompoundsBy = sent.lause.fixed;
  try { return fn(); } finally { ocr = keep.ocr; settings.ocrFrom = keep.from; settings.ocrTo = keep.to; ocrFixedCompoundsBy = keep.fixed; }
}
// Kirjoitettu lause "kuvan sanoiksi" (yksi rivi, ei leveyttä: kirjoitettuja sanoja ei yhdistetä toisiinsa)
// x0/caps: pitkän tekstin virkkeittäinen käännös (lauseSmeSteps) jatkaa sanojen sijainteja edellisestä virkkeestä, joten
// yhdistetty tulos on sama kuin yhdellä kertaa käännettynä (valinnat ja näkymä käyttävät sijainteja)
function lauseSmeBuild(text, choice, x0 = 20, caps0 = null) {
  const words = []; let x = x0;
  // Roomalainen numero (gov. 1.5 (II), oassi III): ei sanaksi (II = kieltoverbi ii); ei, jos koko teksti on isoilla
  const caps = caps0 ?? !/\p{Ll}/u.test(text);
  for (const t of text.split(/\s+/).filter(Boolean)) {
    // Erillinen ajatusviiva edellisen sanan välimerkiksi (muuten se katosi käännöksestä; koko testi 14.12.)
    if (/^[–—-]$/.test(t) && words.length) { words[words.length - 1].t += " " + t; continue; }
    const clean = t.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, "");
    words.push({ t, clean, cx: x, cy: 100, w: 0, h: 40, a: 0, roman: !caps && /^[IVXLC]{2,}$/.test(clean) });
    x += 100;
  }
  const r = { words, width: x + 20, height: 200, image: "" };
  const fake = { r, words: [], sentChoice: choice, status: "" };
  const keep = { ocr, from: settings.ocrFrom, to: settings.ocrTo, fixed: ocrFixedCompoundsBy, vis: ocrVisualOn };
  ocr = fake; settings.ocrFrom = "sme"; settings.ocrTo = ""; ocrFixedCompoundsBy = {}; ocrVisualOn = false;
  try {
    const matched = ocrMatches(r, "sme").filter((m) => !words.some((w) => w.roman && w.cx === m.cx && w.cy === m.cy)), at = new Set(matched.map((w) => `${w.cx},${w.cy}`));
    const unknown = words.filter((w) => !at.has(`${w.cx},${w.cy}`) && /\p{L}{2}/u.test(w.clean)).map((w) => {
      const f = ocrFixedCompound(w);
      return { ...w, word: f ? f.word : w.clean.toLowerCase(), unknown: true, ...(f ? { fuzzyParts: f.parts, fuzzyIds: f.ids } : {}) };
    });
    fake.words = [...matched, ...unknown];
    const toks = words.length ? sentTokens(words) : [];
    // Lyhenteen piste kuuluu lyhenteeseen, ei lopeta virkettä (omd. luossa = e.g. salmon, ei "e.g. The salmon")
    for (const tk of toks) { const a = String(tk.clean || "").toLowerCase(); if (tk.punct === "." && SME_ABBR[a]) { tk.abbr = a; tk.punct = ""; tk.unknown = false; } }
    return { ctx: { ocr: fake, fixed: ocrFixedCompoundsBy }, toks, x };
  } finally { ocr = keep.ocr; settings.ocrFrom = keep.from; settings.ocrTo = keep.to; ocrFixedCompoundsBy = keep.fixed; ocrVisualOn = keep.vis; }
}
// Lausenäkymän osat (sirut, käännös, alapaneeli) takaisin kuvan lausenäkymään (Lause-välilehti lainaa ne)
function sentHome() {
  const v = $("sent-view");
  if ($("sent-body").parentElement !== v) { v.append($("sent-body"), $("sent-sheet")); }
}
function ocrSentenceAround(rIndex) {
  const ws = ocr.r.words, end = (t) => /[.!?:]["”»)]*$/.test(t || "");
  // Raja myös otsikon ja leipätekstin välillä (ei pistettä): rivien väli yli 1,65 kertaa korkeamman rivin korkeus
  // (Yle-otsikossa riviväli 1,3-1,45 x, otsikosta ingressiin 1,8 x; tekstin korkeus vaihtelee rivin kirjaimien mukaan)
  // Väli mitataan tekstin kallistuksen suunnassa: vinossa kuvassa rivin loppu on selvästi seuraavan rivin alkua
  // ylempänä, ja pystysuora ero katkaisi lauseen joka rivinvaihdossa (FI-Alert-kuva 2026-11-19: "Dát lea
  // váralašvuođadieđáhusaid" ilman jatkoa). Kulma pidemmästä sanasta (lyhyen sanan kulma on epävarma), muuten
  // kuvan pitkien sanojen mediaani.
  const longA = ws.filter((x) => (x.w || 0) > 2 * (x.h || 1)).map((x) => x.a || 0).sort((p, q) => p - q);
  const medA = longA.length ? longA[longA.length >> 1] : 0;
  const brk = (x, y) => {
    const ref = (x.w || 0) >= (y.w || 0) ? x : y;
    const deg = (ref.w || 0) > 2 * (ref.h || 1) ? ref.a || 0 : medA, rad = (deg * Math.PI) / 180;
    const perp = Math.abs(((y.cy || 0) - (x.cy || 0)) * Math.cos(rad) - ((y.cx || 0) - (x.cx || 0)) * Math.sin(rad));
    return perp > Math.max(x.h || 10, y.h || 10, 1) * 1.65;
  };
  // Toisen lohkon sana tekstivirran keskellä (päivämäärä otsikkorivin oikeassa reunassa: ML Kit antaa sen ensimmäisen
  // leipätekstirivin jälkeen; käyttäjän kuva 2026-11-20 "Dát lea váralašvuođadieđáhusaid 12.06" ilman jatkoa): sana on
  // edellisen sanan riviä ylempänä (eteenpäin) tai alempana (taaksepäin). Se ohitetaan, eikä lause katkea siihen.
  const signed = (x, y) => {
    const ref = (x.w || 0) >= (y.w || 0) ? x : y;
    const deg = (ref.w || 0) > 2 * (ref.h || 1) ? ref.a || 0 : medA, rad = (deg * Math.PI) / 180;
    return ((y.cy || 0) - (x.cy || 0)) * Math.cos(rad) - ((y.cx || 0) - (x.cx || 0)) * Math.sin(rad);
  };
  const up = (x, y) => signed(x, y) < -0.6 * Math.max(x.h || 10, y.h || 10, 1);
  const out = [ws[rIndex]];
  // Myös yksittäinen irrallinen sana, jonka jälkeen teksti jatkuu (seuraava sana ei katkaise), ohitetaan
  const stray = (cur, j, step) => {
    const k = j + step;
    return k >= 0 && k < ws.length && !end(ws[j].t) && (step > 0 ? up(cur, ws[j]) || (brk(cur, ws[j]) && !brk(cur, ws[k]))
      : up(ws[j], cur) || (brk(ws[j], cur) && !brk(ws[k], cur)));
  };
  for (let i = rIndex, n = 0; i > 0 && n < 40; n++) {
    let j = i - 1, skipped = 0;
    while (j > 0 && skipped < 2 && stray(ws[i], j, -1)) { j--; skipped++; }
    if (end(ws[j].t) || brk(ws[j], ws[i])) break;
    out.unshift(ws[j]); i = j;
  }
  for (let i = rIndex, n = 0; i < ws.length - 1 && !end(ws[i].t) && n < 40; n++) {
    let j = i + 1, skipped = 0;
    while (j < ws.length - 1 && skipped < 2 && stray(ws[i], j, 1)) { j++; skipped++; }
    if (brk(ws[i], ws[j])) break;
    out.push(ws[j]); i = j;
  }
  return out;
}
// Lauseesta puuttuu verbi (käyttäjä 2026-11-30: Nieida lávlu = "Tyttö laulu", guoddá = "patja"): sana, joka on myös
// subjektin kanssa kongruoiva finiittinen verbimuoto, luetaan verbiksi. Subjekti on lauseen ensimmäinen persoonapronomini
// tai nominatiivissa oleva substantiivi, ja verbi tulee sen jälkeen. Ilman subjektia ei arvata. Vain pohjoissaame.
const SENT_FINITE = /^(Ind|Cond|Pot)\+/;  // ei imperatiivia (johtalus = "kulkekoon")
function sentVerbPass(rows) {
  if (settings.ocrFrom !== "sme") return;
  const wOf = (r) => ocr.words.find((x) => x.cx === r.cx && x.cy === r.cy);
  const glossOf = (w) => w.gloss || (w.gloss = ocrGloss(w.word, ocrOrig(w)));
  let start = 0;
  for (let i = 0; i <= rows.length; i++) {
    if (i < rows.length && !/[.!?;]$/.test(rows[i].t || "")) continue;
    const clause = rows.slice(start, i + 1).map((r) => ({ r, w: wOf(r) })).filter((x) => x.w && !x.w.unknown && x.w.word);
    start = i + 1;
    if (clause.length < 2) continue;
    const gl = clause.map((x) => glossOf(x.w));
    // Virkkeen ensimmäinen sana isolla ei ole nimi, jos sillä on tavallinen käännetty lukutapa (käyttäjätesti 2026-11-30:
    // Soffá guoras = "Soffá äärellä", Lea mihá = "Lea melko")
    // Paikannimi omalla käännöksellään (Háldi = Halti) säilyy; vain henkilönnimi (selite "naisen nimi") tai käännöksetön
    if (gl[0].prop && (!gl[0].trans || /(nimi|navn|name)\b/i.test(gl[0].trans))) {
      const lw = (clause[0].w.word || "").toLowerCase(), g2 = ocrGloss(lw, lw);
      // Vain kun pieni asu on itse hakusana (soffá) tai hyvin yleisen sanan muoto (lea = leat); ei nimiä, jotka ovat
      // harvinaisen sanan muotoja (Máhtte ei "osasivat", Elle ei "elivät")
      const f2 = g2.id ? (all("SELECT freq FROM dictionary WHERE id = ?", [g2.id])[0]?.freq || 0) : 0;
      if (g2.id && !g2.prop && g2.trans && (!g2.lemma || f2 >= COMMON_WORD)) { clause[0].w.gloss = g2; gl[0] = g2; }
    }
    // Adjektiivi ilman perässä tulevaa nominia ja ilman leat-verbiä ei ole predikatiivi: jos sama asu on substantiivin
    // paikallissija, illatiivi, komitatiivi tai essiivi, substantiivina (Mii mannat ihttin vuovdái = metsään, ei "metsäinen")
    const lem = (g, x) => g.lemma || (x.w.word || "").toLowerCase();
    // leat/orrut/šaddat vain samassa pilkkujen rajaamassa osassa (Jus dálki lea buorre, mii vuolgit vuovdái = … metsään; yötyö 10.12.)
    const seg = (k) => { let a = k, b = k; while (a > 0 && !/,$/.test(clause[a - 1].r.t || "")) a--; while (b < clause.length - 1 && !/,$/.test(clause[b].r.t || "")) b++; return [a, b]; };
    const isCop = (x, k) => SME_LEAT.has(lem(gl[k], x)) || ["orrut", "šaddat"].includes(lem(gl[k], x));
    // Osa ilman verbiä (…, muhto maiddái hui lihkoheapme) kuuluu edellisen leat-verbin alle
    const copulaAt = (k) => { const [a, b] = seg(k); const part = clause.slice(a, b + 1); return part.some((x, j) => isCop(x, a + j)) || (!part.some((x, j) => gl[a + j]?.pos === "V") && clause.some(isCop)); };
    clause.forEach((x, k) => {
      if (copulaAt(k) || gl[k].pos !== "A" || ["N", "A"].includes(gl[k + 1]?.pos)) return;
      const wd = (x.w.word || "").toLowerCase();
      const ns = all(`SELECT DISTINCT d.id FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id
        WHERE p.surface = ? AND d.pos = 'N' AND COALESCE(d.subtype, '') <> 'Prop' AND d.${LANGUAGES[settings.lang]?.col || "finnish_translation"} <> ''
        AND t.tag IN ('Sg+Ill', 'Pl+Ill', 'Sg+Loc', 'Pl+Loc', 'Sg+Com', 'Pl+Com', 'Ess')`, [wd]).map((r) => r.id);
      if (!ns.length) return;
      const g = ocrGloss(x.w.word, ocrOrig(x.w), (rs) => rs.find((r) => ns.includes(r.id)));
      if (g.pos === "N") { x.w.gloss = g; gl[k] = g; }
    });
    // Persoonapronominin jälkeinen verbi: lukutapa, jolla asu on juuri sen persoonan finiittinen muoto (mun nohkan =
    // nohkkat Sg1 = nukahdan, ei nohkat-verbin kieltomuoto "loppunut"; Verbit: preesens -vertailu 08.12.)
    clause.forEach((x, k) => {
      const pr = k > 0 && SME_PRON[(clause[k - 1].w.word || "").toLowerCase()];
      if (!pr || gl[k].pos !== "V" || !gl[k].id) return;
      const wd = (x.w.word || "").toLowerCase();
      const fit = all(`SELECT d.id, t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id
        WHERE p.surface = ? AND d.pos = 'V' AND d.${LANGUAGES[settings.lang]?.col || "finnish_translation"} <> ''`, [wd])
        .filter((v) => SENT_FINITE.test(v.tag) && !/ConNeg/.test(v.tag) && v.tag.endsWith("+" + pr));
      if (!fit.length || fit.some((v) => v.id === gl[k].id)) return;
      const ids = new Set(fit.map((v) => v.id));
      const g = ocrGloss(x.w.word, ocrOrig(x.w), (rs) => rs.find((r) => ids.has(r.id)));
      if (g.pos === "V" && ids.has(g.id)) { x.w.gloss = g; gl[k] = g; }
    });
    if (gl.some((g) => g.pos === "V") || clause.some((x) => SME_NEG_FIN[(x.w.word || "").toLowerCase()])) continue;
    // Subjekti ja sen persoona
    let person = null, subj = -1;
    clause.forEach((x, k) => {
      if (subj >= 0) return;
      const wd = (x.w.word || "").toLowerCase();
      if (SME_PRON[wd]) { person = SME_PRON[wd]; subj = k; return; }
      if (gl[k].pos === "N" && gl[k].id) {
        const tags = all(`SELECT t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id WHERE p.word_id = ? AND p.surface = ?`, [gl[k].id, wd]).map((r) => r.tag);
        if (tags.includes("Sg+Nom")) { person = "Sg3"; subj = k; } else if (tags.includes("Pl+Nom")) { person = "Pl3"; subj = k; }
      }
    });
    if (subj < 0) continue;  // ilman subjektia (nimilauseke: olgešbeallásaš johtalus) ei arvata verbiä
    // Ehdokkaat: muu kuin subjekti, sanakirjan oma lukutapa ei verbi, mutta sama kirjoitusasu on käännetyn verbin finiittinen muoto
    const col = LANGUAGES[settings.lang]?.col || "finnish_translation";
    let best = null;
    clause.forEach((x, k) => {
      if (k === subj || best || !["N", "A", "Adv"].includes(gl[k].pos)) return;
      // Rinnastuksen jälkiosa on samaa sanaluokkaa (beana ja bussá = koira ja kissa, ei "koira ja aikailee")
      if (k > 0 && ["ja", "dahje", "vai", "ge"].includes((clause[k - 1].w.word || "").toLowerCase()) && gl[k - 2]?.pos === gl[k].pos) return;
      const wd = (x.w.word || "").toLowerCase();
      const vs = all(`SELECT d.id, t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id
        WHERE p.surface = ? AND d.pos = 'V' AND d.${col} <> ''`, [wd]).filter((v) => SENT_FINITE.test(v.tag) && !/ConNeg/.test(v.tag)
        && v.tag.endsWith("+" + person));
      if (vs.length && k > subj) best = { x, ids: new Set(vs.map((v) => v.id)) };
    });
    if (best) {
      const g = ocrGloss(best.x.w.word, ocrOrig(best.x.w), (rs) => rs.find((r) => best.ids.has(r.id)));
      if (g.pos === "V") best.x.w.gloss = g;
    }
  }
}
// Alkaa tehdä -johdos (Der/goahti: borragođii = alkoi syödä, geavahišgoahtit = alkaa käyttää; UD-puupankki 10.12.:
// sanakirjan muodoissa ei ole näitä, ja sana jakautui vääriksi osiksi borra + gođii "gođđit"). Pääte taipuu kuten
// boahtit (gođii ~ bođii); kantaverbi = vartalo + t (borra-t, čálli-t, hukse-t) tai -iš -> -it (geavahiš -> geavahit).
// Käännös: álgit samassa muodossa + kantaverbin perusmuoto (alkoi syödä, begynte å spise, began to eat).
const hasPlainForm = (w) => !!all(`SELECT 1 FROM paradigms WHERE surface = ? UNION ALL SELECT 1 FROM dictionary WHERE sme_lemma = ? LIMIT 1`, [w, w]).length;
const SENT_INCH = new Map();
function sentInchoative(word) {
  const lw = String(word || "").toLowerCase();
  if (SENT_INCH.has(lw)) return SENT_INCH.get(lw);
  let res = null;
  const m = lw.match(/^(\p{L}{3,}?)(go(?:aht|đ|ht)\p{L}*)$/u);
  if (m && hasTable("paradigms")) {
    const tags = all(`SELECT t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id
      WHERE d.sme_lemma = 'boahtit' AND d.pos = 'V' AND p.surface = ?`, ["b" + m[2].slice(1)]).map((r) => r.tag).filter((t) => !/Px|Der/.test(t));
    const stem = m[1], bases = [stem + "t", ...(/iš$/.test(stem) ? [stem.slice(0, -2) + "it"] : [])];
    const col = LANGUAGES[settings.lang]?.col;
    const base = tags.length && col ? all(`SELECT * FROM dictionary WHERE pos = 'V' AND sme_lemma IN (${bases.map(() => "?").join(",")}) AND ${col} <> '' ORDER BY freq DESC`, bases)[0] : null;
    const alg = base ? all(`SELECT p.surface, t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id
      WHERE d.sme_lemma = 'álgit' AND d.pos = 'V' AND t.tag IN (${tags.map(() => "?").join(",")})`, tags) : [];
    const pick = tags.map((tg) => alg.find((a) => a.tag === tg)).find(Boolean);
    if (base && pick) res = { base, alg: pick.surface };
  }
  if (SENT_INCH.size > 5000) SENT_INCH.clear();
  SENT_INCH.set(lw, res);
  return res;
}
// Virkkeittäin käännettyjen osien yhdistys yhdeksi tulokseksi (käyttäjä 13.12.: pitkä teksti paloina, jotta Peruuta toimii)
function lauseSmeMerge(parts, choice) {
  const words = parts.flatMap((p) => p.ctx.ocr.r.words), x = parts.length ? parts[parts.length - 1].x : 20;
  const r = { words, width: x + 20, height: 200, image: "" };
  const fake = { r, words: parts.flatMap((p) => p.ctx.ocr.words), sentChoice: choice, status: "" };
  return { ctx: { ocr: fake, fixed: Object.assign({}, ...parts.map((p) => p.ctx.fixed)) }, toks: parts.flatMap((p) => p.toks), x };
}
function sentTokens(raw) { return finSentenceMode(() => sentTokensInner(raw)); }
function sentTokensInner(raw) {
  // Kahdesta palasta yhdistetty sana (tavuviiva, väli) vain kerran: molemmilla paloilla on sama yhdistetty clean
  const rows = raw.filter((r) => /\p{L}|\d/u.test(r.clean || r.t))
    .filter((r, i, all) => !(i > 0 && all[i - 1].clean === r.clean && all[i - 1].t !== r.t));
  sentVerbPass(rows);
  const toks = rows.map((r, n) => {
    const w = ocr.words.find((x) => x.cx === r.cx && x.cy === r.cy);
    const prev = n > 0 ? (rows[n - 1].clean || "").toLowerCase() : "";
    // Persoonapronomini adverbin yli (Mii ain orrut = Me asumme yhä, Mun maiddái boađán; yötyö 10.12.)
    const prevP = n > 1 && /^(ain|maiddái|maid|juo|dál|álo|dušše|vel|gal|ge|easkka|dađistaga|fas|goit|várra|soaitá|dávjá|hárve|álelassii)$/.test(prev)
      && SME_PRON[(rows[n - 2].clean || "").toLowerCase()] && !/[,.;:!?]/.test((rows[n - 2].punct || "") + (rows[n - 1].punct || "")) ? (rows[n - 2].clean || "").toLowerCase()
      // Kysyvä verbi + pronomini perässä (Bohtetgo don = Tulitko sinä, ei Pl3 "tulevatko")
      : /go$/i.test(r.clean || "") && SME_PRON[(rows[n + 1]?.clean || "").toLowerCase()] && !/[,.;:!?]/.test(r.punct || "") ? (rows[n + 1].clean || "").toLowerCase()
      // Erillinen go: Vázzit go don = Kävelet­kö sinä / Går du (ei infinitiivi)
      : (rows[n + 1]?.clean || "").toLowerCase() === "go" && SME_PRON[(rows[n + 2]?.clean || "").toLowerCase()] && !/[,.;:!?]/.test((r.punct || "") + (rows[n + 1].punct || "")) ? (rows[n + 2].clean || "").toLowerCase() : prev;
    const pw = n > 0 ? ocr.words.find((x) => x.cx === rows[n - 1].cx && x.cy === rows[n - 1].cy) : null;
    // Apuverbi myös kahden sanan päässä (sáhttá dál leat = voi nyt olla; esimerkkilausekoe: ovat -> olla)
    const pw2 = n > 1 ? ocr.words.find((x) => x.cx === rows[n - 2].cx && x.cy === rows[n - 2].cy) : null;
    const lem = (x) => x?.gloss?.lemma || x?.word || "";
    const prevLemma = SME_MODAL.has(lem(pw2)) && !SME_MODAL.has(lem(pw)) ? lem(pw2) : pw?.gloss?.lemma || pw?.word || prev;
    // Kieltoverbi subjektin yli (iige Norga leat = eikä Norja ole): kaksi sanaa taaempana, välissä ei verbiä
    const prev2 = n > 1 ? (rows[n - 2].clean || "").toLowerCase() : "";
    const negFar = (smeNeg(pw2?.word || prev2) && !smeNeg(pw?.word || prev) && !!pw?.gloss?.pos && pw.gloss.pos !== "V") || (smeNeg(pw?.word || "") && !smeNeg(prev))
      // Ii go son boađe = eikö hän tule / kommer han ikke (go kieltoverbin jälkeen)
      || (prev2 === "go" && !!SME_PRON[prev] && n > 2 && smeNeg((rows[n - 3].clean || "").toLowerCase()));
    // leat enintään kolme sanaa ennen (eaba leat vel ráđđádallan = eivät ole vielä neuvotelleet)
    const pw3 = n > 2 ? ocr.words.find((x) => x.cx === rows[n - 3].cx && x.cy === rows[n - 3].cy) : null;
    const afterLeat = [pw, pw2, pw3].some((x) => x && SME_LEAT.has(lem(x)));
    // Sanojen välinen ajatusviiva (Eadni – áhčči) liitetään edelliseen sanaan lauseSmeBuildissa: " –" perään (koko testi 14.12.)
    const dash = (r.t.match(/ [–—-]$/) || [""])[0], tt = dash ? r.t.slice(0, -dash.length) : r.t;
    const punct = (tt.match(/[.,!?:;)"”»]+$/) || [""])[0] + dash, lead = (r.t.match(/^[(«"“„]+/) || [""])[0];  // ( alussa (yötyö 10.12.)
    const tok = { t: r.t, clean: r.clean, cx: r.cx, cy: r.cy, w: r.w, h: r.h, a: r.a, punct, lead, word: w ? w.word : (r.clean || r.t).toLowerCase() };
    // Versaali (SÁMEDIGGI) tunnistetaan kuin pienaakkosin; tuntematon versaali (TV, CD, NRK) jää sellaisenaan kuten nimi
    const allCaps = /^\p{Lu}/u.test(r.clean || "") && !capWord(r.clean || "");
    const cap = capWord(r.clean || "") && !(w && /^I/.test(r.clean || "") && (w.word || "")[0] === "l");  // Iea = lea
    // Yhdysmerkillä nimeen liitetty saamen sana (Microsoft-bálválusain): nimi sellaisenaan, loppuosa käännettynä
    const hy = (r.clean || "").match(/^(.+)-([\p{L}]+)$/u);
    const hyGloss = hy && settings.ocrFrom !== "ui" ? ocrGloss(hy[2].toLowerCase(), hy[2]) : null;
    // Kaksiosainen nimi (Anne-Kirste, Biret-Iŋgá): isolla alkava loppuosa on nimen osa, ei käännettävä sana
    // (ennen "Anne-naisen nimi"; oikea kuva 2026-11-20)
    if (hy && cap && /^\p{Lu}/u.test(hy[2])) {
      tok.name = true;
    } else if (hyGloss?.trans) {
      tok.opts = [...new Set([...(hyGloss.form ? hyGloss.form.split(" / ") : []), ...splitList(hyGloss.trans).map((x) => x.replace(/\s*\([^)]*\)/g, "").trim())])]
        .filter(Boolean).map((x) => `${hy[1]}-${x}`);
      tok.lemma = hyGloss.lemma || "";
    } else if (/^\d/.test(r.t)) {
      tok.num = tok.name = true;  // luku sellaisenaan
    } else if (!w) {
      // Ei sanakirjassa eikä merkitty: nimi tai vieras sana (Microsoft, Toppari) sellaisenaan, luku sellaisenaan.
      // Nimeen yhdysmerkillä liitetty tuntematon saamen sana (Microsoft-bálválusain) korjattavaksi.
      // Lauseen alussa iso alkukirjain ei kerro nimestä (Prográmmafitnodat): tuntematon, korjattavissa
      tok.num = /^\d/.test(r.t);
      // Iso alkukirjain ei tee sanasta nimeä: tuntematon, korjattavissa; käännöksessä sellaisenaan (Microsoft, Toppari)
      tok.name = !!tok.num;
      tok.unknown = !tok.name;
      tok.capKeep = (cap || allCaps) && !hy;
    } else if (settings.ocrFrom === "sme" && settings.lang === ocrTo() && !hasPlainForm(w.word) && sentInchoative(w.word)) {
      const inch = sentInchoative(w.word);
      const ag = ocrGloss(inch.alg, "", (rs) => rs.find((x) => x.sme_lemma === "álgit" && x.pos === "V"));
      const vf = (ag.id && sentVerbForms(ag, inch.alg, prevP, prevLemma, negFar)) || splitList(ag.form || ag.trans || "");
      const inf = splitList(inch.base[LANGUAGES[settings.lang].col])[0].replace(/^to /, "").replace(/\s*\([^)]*\)/g, "").trim();
      const join = settings.lang === "nob" ? " å " : settings.lang === "eng" ? " to " : " ";
      tok.opts = [...new Set(vf.map((f) => f + join + inf))];
      tok.lemma = inch.base.sme_lemma; tok.inchAlg = inch.alg;
      tok.ctx = { pos: "V", lemma: inch.base.sme_lemma };
      if (!tok.opts.length) { tok.unknown = true; tok.capKeep = cap || allCaps; }
    } else if (w.unknown) { tok.unknown = true; tok.capKeep = cap || allCaps; }
    else {
      // Persoonapronomini lauseen alussa (Don leat = Sinä olet, ei nimi Don)
      let g = n === 0 && SME_PRON[(w.word || "").toLowerCase()] && settings.ocrFrom === "sme" ? ocrGloss(w.word.toLowerCase())
        : w.gloss || (w.gloss = ocrGloss(w.word, ocrOrig(w)));
      // leat-verbin jälkeen sana, joka voi olla verbin partisiippi (ráđđádallan: myös substantiivi "neuvottelu"): verbinä
      const prevGen = !!prev && all(`SELECT 1 FROM paradigms p JOIN tags t ON t.id = p.tag_id WHERE p.surface = ? AND t.tag IN ('Sg+Gen', 'Pl+Gen', 'Attr') LIMIT 1`, [prev]).length;
      if (afterLeat && !prevGen && g.pos && g.pos !== "V" && settings.ocrFrom === "sme") {
        const prc = (rs) => rs.find((x) => x.pos === "V" && all(`SELECT 1 FROM paradigms p JOIN tags t ON t.id = p.tag_id
          WHERE p.word_id = ? AND p.surface = ? AND t.tag = 'PrfPrc' LIMIT 1`, [x.id, w.word]).length);
        const vg = ocrGloss(w.word, ocrOrig(w), prc);
        const vf = vg.pos === "V" ? sentVerbForms(vg, w.word, prevP, prevLemma, negFar) : null;
        if (vf?.tagOf && [...vf.tagOf.values()].includes("PrfPrc")) g = vg;
      }
      // Buresboahtin + illatiivi = Tervetuloa + kohde (Buresboahtin skuvlii = Tervetuloa kouluun; ei verbi skuvlet 'opetti';
      // myös min/du/su … välissä: Buresboahtin min skuvlii)
      const wlc = (k) => (rows[k]?.clean || "").toLowerCase(), welc = (k) => wlc(k) === "buresboahtin" || wlc(k) === "boahtin" && wlc(k - 1) === "bures";
      if (g.pos === "V" && settings.ocrFrom === "sme" && n > 0 && (welc(n - 1) || /^(mu|du|su|min|din|sin|munno|dudno|sudno|mii|dii|sii|mis|dis)$/.test(prev) && welc(n - 2))) {
        const ill = (rs) => rs.find((x) => x.pos !== "V" && all(`SELECT 1 FROM paradigms p JOIN tags t ON t.id = p.tag_id
          WHERE p.word_id = ? AND p.surface = ? AND t.tag IN ('Sg+Ill', 'Pl+Ill') LIMIT 1`, [x.id, w.word]).length);
        const ng = ocrGloss(w.word, ocrOrig(w), ill);
        if (ng.pos && ng.pos !== "V") g = ng;
      }
      // Henkilön nimi sellaisenaan (Máhte = "miehen nimi"); paikannimi käännetään (Ohcejoga = Utsjoen, Romssa = Tromssan)
      // (nimi|navn|name) myös yhdyssanan lopussa: norjan mannsnavn / kvinnenavn (ennen "Ánte ja Sárá" -> "Mannsnavn og kvinnenavn"; 2026-11-21)
      const personName = g.prop && (!g.trans || /(nimi|navn|name)\b/i.test(g.trans));
      if (personName) tok.name = true;
      else if (!g.trans) { tok.unknown = true; tok.capKeep = cap || allCaps; }
      const strip = (x) => x.replace(/\s*\([^)]*\)/g, "").replace(/^≈\s*/, "").trim();
      const pw = g.id ? loadWord(g.id).word : null, pref = pw && pw.pos !== "V" ? nobPref(pw, w.word) : "";
      const pt = pref ? [...loadWord(g.id).paradigm].filter(([tag, fs]) => !/Px|Du\d/.test(tag) && fs.some((f) => fold(f) === fold(w.word))).map(([tag]) => tag) : [];
      const opts = [...(pref ? [...(pt.length ? translationOfForm(pw, pt, null, [pref]).split(" / ") : []), pref] : []), ...(g.form ? g.form.split(" / ") : []), ...splitList(g.trans).map(strip), ...(g.alt ? [g.alt.text] : [])]
        .map((x) => x.trim()).filter(Boolean);
      const verb = settings.ocrFrom === "sme" && settings.lang === ocrTo() ? sentVerbForms(g, w.word, prevP, prevLemma, negFar) : null;
      tok.opts = verb ? [...new Set([...verb, ...opts.filter((o) => !g.form || !g.form.split(" / ").includes(o)).map((o) => verb.altOf?.get(o) || o)])] : sentNegOrder([...new Set(opts)], prev);
      tok.lemma = g.lemma || "";
      // Kysyvä verbi + pronomini perässä: persoonaan sopiva muoto ensin (Bohtetgo don = Tulitko sinä / Kom du; yötyö 10.12.)
      const qP = prevP !== prev && n + 1 < rows.length && (rows[n + 1].clean === prevP || (rows[n + 2]?.clean || "").toLowerCase() === prevP) && SME_PRON[prevP];
      if (qP && tok.opts.length > 1) {
        const FIN_END = { Sg1: /n(ko|kö)$/, Sg2: /[^v][aeiouyäö]?t(ko|kö)$|[^aeiouyäö]t(ko|kö)$/, Sg3: /[aeiouyäö](ko|kö)$/, Pl1: /mme(ko|kö)$/, Pl2: /tte(ko|kö)$/, Pl3: /v[aä]t(ko|kö)$/ };
        const NB_P = { Sg1: "jeg", Sg2: "du", Sg3: "han", Pl1: "vi", Pl2: "dere", Pl3: "de" };
        const fit = (o) => settings.lang === "fin" ? !!FIN_END[qP]?.test(o) && !(qP === "Sg2" && /v[aä]t(ko|kö)$/.test(o)) : new RegExp(`^${NB_P[qP]}\\b`).test(o);
        const best = tok.opts.find(fit);
        if (best) tok.opts = [best, ...tok.opts.filter((o) => o !== best)];
      }
      // Sidosmuoto (-ko, -pa, -luokkalainen, ylä-) ei ole oma sana: muut käännökset ensin (kieliajo 2026-11-28:
      // Hás it njuike fárrui! = "-ko et hyppää matkaan!")
      if (tok.opts.some((o) => !/^-|-$/.test(o))) tok.opts = [...tok.opts.filter((o) => !/^-|-$/.test(o)), ...tok.opts.filter((o) => /^-|-$/.test(o))];
      // Pelkkiä sidosmuotoja (hás = -ko, vuovttat = -hiuksinen): sana näytetään tuntemattomana, ei puolikkaana käännöksenä
      else if (tok.opts.length && !tok.name) { tok.opts = []; tok.unknown = true; tok.capKeep = cap || allCaps; }
      // Liitepartikkelin muoto (Siihan = hehän, dálge = nytkin) ei väisty sanaparijärjestyksessä paljaalle muodolle
      // (ennen: Siihan vulget = he lähtevät)
      const o0 = tok.opts[0] || "";
      if (/(hän|han|kin|kaan|kään|kö|ko)$/.test(o0) && tok.opts.slice(1).some((o) => o.length < o0.length && o0.startsWith(o))) tok.ruleLock = true;
      if (!verb && settings.ocrFrom === "sme" && g.id && ["fin", "nob"].includes(settings.lang) && ocrTo() === settings.lang) tok.ctx = sentWordCtx(g, w.word);
      else if (verb) tok.ctx = { pos: "V", lemma: g.lemma || w.word, tagOf: verb.tagOf };
      // Toinen verbi samalla asulla ja samoilla muodoilla (girdet = gierdat "kestävät" tai girdit "lentävät"): vaihtoehdoksi,
      // sanaparit valitsevat (sentRerank). Käyttäjätesti 2026-11-30: Lottit girdet = "Linnut kestävät"
      if (verb && g.id && settings.lang === "fin") {
        const col = LANGUAGES[settings.lang].col, wd = (w.word || "").toLowerCase();
        const mine = new Set(all(`SELECT t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id WHERE p.word_id = ? AND p.surface = ?`, [g.id, wd]).map((r) => r.tag));
        const others = all(`SELECT DISTINCT d.id FROM paradigms p JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ? AND d.pos = 'V' AND d.id <> ? AND d.${col} <> ''`, [wd, g.id])
          .map((r) => r.id).filter((id) => { const ts = all(`SELECT t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id WHERE p.word_id = ? AND p.surface = ?`, [id, wd]).map((r) => r.tag); return ts.some((x) => mine.has(x)); });
        tok.verbAlts = others.slice(0, 2).map((id) => {
          const ag = ocrGloss(w.word, ocrOrig(w), (rs) => rs.find((r) => r.id === id));
          const av = ag.id === id ? sentVerbForms(ag, w.word, prevP, prevLemma, negFar) : null;
          return av?.length ? { opts: [...av], tagOf: av.tagOf, lemma: ag.lemma || w.word, fin: splitList(ag.trans || "")[0] } : null;
        }).filter(Boolean);
        // Saman verbin rinnakkaishakusana (leat / leahkit = olla) ei ole vaihtoehto
        const myFin = splitList(g.trans || "")[0];
        tok.verbAlts = tok.verbAlts.filter((a) => a.fin && a.fin !== myFin);
        if (tok.verbAlts.length) tok.verbFin = myFin;
      }
      // Iso alkukirjain keskellä lausetta (Siiddas = Siida-museo, ei "kotona"): oletuksena sana sellaisenaan, käännös valittavissa
      // Virkkeen alussa (edellinen sana päättyy . ! ? :) käännös kuten lauseen ensimmäisellä sanalla
      // Persoonapronomini ei ole nimi (puhelintesti 14.12.: "ja Mun" jäi kääntämättä)
      if (cap && n > 0 && !/[.!?:]$/.test(rows[n - 1].t || "") && !tok.name && !g.prop && !SME_PRON[(r.clean || "").toLowerCase()]) tok.opts = [r.clean, ...tok.opts];
    }
    // Tuntematon yhdyssana (prográmma + fitnodat): osien käännökset ehdotukseksi
    if (tok.unknown && sentCanSplit() && !hy) {
      // Sanakirjan korjattu muoto, jos sana löytyi (giellavuoigatvuodaid -> giellavuoigatvuođaid: sanakirjassa, mutta
      // ilman suomennosta; osat giella + vuoigatvuođaid), muuten kuvan sana
      const lang = settings.ocrFrom, lw = w?.fuzzyParts || (w && !w.unknown) ? w.word : (r.clean || "").toLowerCase();
      const parts = w?.fuzzyParts || (lw.length >= 6 ? (isMinor(lang) ? splitMinorCompound(lang, lw)?.map((x) => x.stem) : splitCompound(lw)) : null);
      if (parts) {
        // Virkkeen alussa iso alkukirjain ei tee sanasta nimeä: osat kootaan korpuksen mukaan (Veahkkevuoigatvuođaáššeolmmoš
        // = Apulaisoikeusasiamies, ei arvattu Apuoikeusasiamies; käyttäjä 10.12.). Vain, jos loput kirjaimet pieniä
        const sentStart0 = n === 0 || /[.!?:]$/.test(rows[n - 1]?.t || "");
        // Alkuosa on nimi (Leammi = Lemmenjoki): nimenä kuten ennen
        const g0 = ocrGloss(cmpLemma.get(parts[0]) || parts[0]), prop0 = !!g0.prop || /^\p{Lu}/u.test(g0.lemma || "");
        const info = compoundPartsInfo(parts, { named: capWord(r.clean || "") && !(sentStart0 && !prop0 && !/\p{Lu}/u.test((r.clean || "").slice(1))) });
        tok.unknown = false; tok.opts = [info.trans]; tok.lemma = parts.join(" + ");
        // Yhdeksi sanaksi vain substantiiveista (suomen yhdyssana; verbi tai adjektiivi osana tuotti uusihylätä,
        // puolue-edistää) eikä monikkoisesta alkuosasta (alkuperäisasukkaatnaiset)
        // Virkkeen alun iso kirjain ei tee sanasta nimeä (Heahteuksa = Hätäovi, ei "Hätä ovi"; yötyö 10.12.)
        const sentStart = n === 0 || /[.!?:]$/.test(rows[n - 1]?.t || "");
        tok.cmpJoin = ["fin", "nob"].includes(settings.lang) && ocrTo() === settings.lang && !info.separate && (!capWord(r.clean || "") || sentStart && !/\p{Lu}/u.test((r.clean || "").slice(1))) &&
          // Paikannimi alkuosana (Deatnu + leahki = Tenonlaakso, käyttäjä 2026-11-29): iso alkukirjain perusmuodossa
          (info.parts || []).every((x, k) => x.vnoun || (k < info.parts.length - 1 && /^\p{Lu}/u.test(x.base || "")) || ocrGloss(x.base || x.word).pos === "N") &&
          info.trans.split(" + ").slice(0, -1).every((x) => !/t$/.test(x));
        // Yhdyssana taipuu viimeisen osansa mukaan: alkuosat + viimeisen osan muoto lauseyhteydestä (uuden kokouspalvelun)
        if (info.separate) tok.lemma = parts.join(" ");
        else if (lang === "sme" && settings.lang === "fin" && ocrTo() === "fin" && info.parts.every((x) => x.trans)) {
          const lastPart = info.parts[info.parts.length - 1].word, lg = ocrGloss(lastPart);
          if (lg.id) {
            tok.ctx = sentWordCtx(lg, lastPart);
            // Alkuosat samoina kuin osien käännöksessä (giella = kieli, ei luettelon ensimmäinen "ansa"; oikea kuva 2026-11-20)
            tok.ctx.prefix = info.prefix ?? info.confPrefix ?? info.trans.split(" + ").slice(0, -1).join(" + ") + " + ";
            const lem = info.lastLemma || info.confLemma;
            if (lem) tok.ctx.f = translationForms("fin", lem, "N") || tok.ctx.f;
          }
        }
        // Norja: viimeinen osa lauseyhteyden mukaan (i bilen, fra bilen) ja alkuosat sen eteen yhteen (fra skolebilen)
        else if (lang === "sme" && settings.lang === "nob" && ocrTo() === "nob" && info.parts.every((x) => x.trans) && tok.cmpJoin) {
          const lastPart = info.parts[info.parts.length - 1].word, lg = ocrGloss(lastPart);
          if (lg.id) {
            tok.ctx = sentWordCtx(lg, lastPart);
            tok.ctx.nobPrefix = info.prefix != null ? info.prefix.trim() : info.trans.split(" + ").slice(0, -1).join(" + ");
            tok.cmpJoin = false; tok.opts = [lg.trans ? String(lg.form || lg.trans).split(" / ")[0].split(", ")[0] : info.trans.split(" + ").pop()];
          }
        }
      }
    }
    if (r.roman) Object.assign(tok, { roman: true, num: true, unknown: false, opts: [], fuzzy: false });  // II = roomalainen numero (ei kieltoverbi, ei "tunnistamaton"; yötyö 10.12.)
    return tok;
  });
  // Isolla alkava tuntematon sana nimen perässä on sukunimi (Anne-Kirste Aikio, Biret Sara): nimenä sellaisenaan
  toks.forEach((tok, i) => {
    if (i > 0 && tok.unknown && tok.capKeep && toks[i - 1].name && !toks[i - 1].num && !/[.!?:]$/.test(toks[i - 1].t || "")) {
      tok.unknown = false; tok.name = true;
    }
  });
  // Adverbin hakusana väistyy adjektiivin muodolle substantiivin edellä, kun adjektiivilla on sama sija ja luku
  // (buriid čálgoortnegiid = hyviä hyvinvointijärjestelmiä, ei adverbi "hyvällä")
  if (settings.ocrFrom === "sme") toks.forEach((tok, i) => {
    const next = toks[i + 1];
    if (tok.fixed || tok.name || !["Adv", "Pcle", "N"].includes(tok.ctx?.pos) || next?.ctx?.pos !== "N" || /[,.;:!?]/.test(tok.punct || "")) return;
    const want = (next.ctx.tags || []).filter((t) => /^(Sg|Pl)\+(Acc|Gen|Ill|Loc|Com|Nom)$/.test(t));
    if (!want.length) return;
    const ids = new Set(all(`SELECT DISTINCT p.word_id AS id FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id
      WHERE p.surface = ? AND d.pos = 'A' AND t.tag IN (${want.map(() => "?").join(",")})`, [tok.word, ...want]).map((r) => r.id));
    if (!ids.size) return;
    // Substantiivi väistyy vain selvästi yleisemmälle adjektiiville (buriid: buorri "gode" -> buorre "hyvä"), jotta
    // genetiiviketju (skuvlla oahpaheaddji) säilyy
    if (tok.ctx.pos === "N") {
      // Frekvenssi myös SIKOR-taulusta (buorre: GiellaLT:n frekvenssi puuttuu, SIKOR 58 815)
      const sk = hasTable("sikor_freq");
      const fq = sk ? "COALESCE(d.freq, (SELECT n FROM sikor_freq s WHERE s.word_id = d.id))" : "d.freq";
      const fr = (sql, a) => all(sql, a)[0]?.f || 0;
      const af = fr(`SELECT MAX(${fq}) AS f FROM dictionary d WHERE d.id IN (${[...ids].join(",")})`, []);
      const nf = fr(`SELECT MAX(${fq}) AS f FROM dictionary d WHERE d.sme_lemma = ? AND d.pos = 'N'`, [tok.ctx.lemma]);
      if (!(af >= 10 * Math.max(nf, 1))) return;
    }
    const g = ocrGloss(tok.word, "", (rs) => rs.find((r) => ids.has(r.id)));
    if (!g.id || !ids.has(g.id) || !g.trans) return;
    const strip = (x) => x.replace(/\s*\([^)]*\)/g, "").trim();
    tok.opts = [...new Set([...(g.form ? g.form.split(" / ") : []), ...splitList(g.trans).map(strip)].map((x) => x.trim()).filter(Boolean))];
    tok.choice = 0;
    tok.lemma = g.lemma || "";
    if (["fin", "nob"].includes(settings.lang) && ocrTo() === settings.lang) tok.ctx = sentWordCtx(g, tok.word);
  });
  // Verbin jälkeen infinitiivi, kun muoto voi olla infinitiivi tai monikon 3. persoona (jallošii suinna náitalit =
  // haksahti menemään naimisiin, ei "menevät"); ei, jos välissä on monikon subjekti (Sii / mánát náitalit)
  if (settings.ocrFrom === "sme") toks.forEach((tok, i) => {
    const tagOf = tok.ctx?.tagOf;
    if (!tagOf || tok.fixed || ![...tagOf.values()].includes("Inf")) return;
    const inf = (tok.opts || []).find((o) => tagOf.get(o) === "Inf");
    if (!inf || tagOf.get(tok.opts[0]) !== "Ind+Prs+Pl3") return;
    let j = i - 1;
    for (; j >= 0 && j >= i - 3; j--) {
      const t = toks[j];
      if (/[,.;:!?]/.test(t.punct || "")) return;
      if (t.ctx?.pos === "V") break;
      // Substantiivi tai sivulauseen aloittaja välissä aloittaa uuden lauseen (válljejit báikenamaid maid háliidit =
      // valitsevat paikannimet, joita haluavat)
      if (t.ctx?.pos === "N" || /^(maid|gii|geat|go|ahte|ja|dahje|muhto|vai|dasgo|jus)$/i.test(t.clean || "")) return;
      if ((t.ctx?.tags || []).some((x) => /^(Pl\+Nom|Nom)$/.test(x)) || SME_PRON[(t.clean || "").toLowerCase()]) return;
    }
    if (j < 0 || j < i - 3 || SME_LEAT.has(toks[j].ctx?.lemma)) return;
    tok.opts = [inf, ...tok.opts.filter((o) => o !== inf)]; tok.choice = 0;
  });
  sentContext(toks);
  sentIdioms(toks);
  sentDates(toks);
  sentTimeSpan(toks);
  sentPlacePick(toks);
  sentRerank(toks);
  sentPluralParticiples(toks);
  sentNobWords(toks);
  sentNobPhrases(toks);
  sentNobOrder(toks);
  sentNobFinal(toks);
  for (const tok of toks) { const key = `${tok.cx},${tok.cy}`; if (ocr.sentChoice?.[key]) Object.assign(tok, ocr.sentChoice[key]); }
  return toks;
}
// Norjan sananvalinnat lauseyhteydestä (käyttäjä 2026-12-02: väärin valitut sanat). Vain yleiset säännöt; luvut
// sanakirjan 3 743 norjankielisestä esimerkistä (mii aina "vi", busse "pose", viđa "straks", dat "den").
function sentNobWords(toks) {
  if (settings.ocrFrom !== "sme" || settings.lang !== "nob" || ocrTo() !== "nob") return;
  const low = (t) => (t?.clean || "").toLowerCase(), stop = (t) => /[,.;:!?]/.test(t?.punct || "");
  const tags = (t) => t?.ctx?.tags || [], pos = (t) => t?.ctx?.pos;
  const free = (t) => t && !t.fixed && !t.mweTail && !t.unknown && !t.name;
  const cur = (t) => String(t?.opts?.[t.choice || 0] ?? "");
  const set = (t, text) => { if (t.fixed) return; t.opts = [...new Set([text, ...(t.opts || [])])]; t.choice = 0; t.ruleLock = true; };
  const tagVals = (t) => (t?.ctx?.tagOf ? [...t.ctx.tagOf.values()] : []);
  const isLeat = (t) => pos(t) === "V" && SME_LEAT.has(t.ctx.lemma);
  const isN = (t) => pos(t) === "N" || t?.name || (t?.unknown && t?.capKeep);
  const start = (i) => { let j = i; while (j > 0 && !stop(toks[j - 1])) j--; return j; };
  const end = (i) => { let j = i; while (j < toks.length - 1 && !stop(toks[j])) j++; return j; };
  const pl = (t) => tags(t).some((x) => x.startsWith("Pl")) && !tags(t).some((x) => x.startsWith("Sg"));
  const neut = (t) => /et$/.test(String(t?.ctx?.f?.["Sg+Def"] || "").split(/ \/ |\//)[0]);
  const NUM3 = new Set(["guokte", "guovtti", "golbma", "golmma", "njeallje", "njealji", "vihtta", "viđa", "guhtta", "guđa", "čieža", "gávcci", "ovcci", "logi"]);
  const LEX = wordMap({ hui: ["meget", "veldig"], jos: ["dersom", "hvis"], lohpi: ["tillatelse", "lov"], busse: ["pose", "buss"], jo: ["ja visst", "allerede"], dilli: ["tilstand", "situasjon"] });
  toks.forEach((tok, i) => {
    if (!free(tok)) return;
    const w = low(tok), nx = toks[i + 1], prev = toks[i - 1], w2 = low(nx), pw = low(prev), c = cur(tok);
    const s = start(i), first = i === s, last = stop(tok) || !nx, has = (o) => (tok.opts || []).includes(o);
    if (LEX[w] && c.toLowerCase() === LEX[w][0] && has(LEX[w][1])) set(tok, LEX[w][1]);
    // Mus ii leat dilli = jeg har ikke tid
    if (w === "dilli" && isLeat(prev) && toks.slice(s, i).some((t) => SME_LOC_PRON[low(t)])) { set(tok, "tid"); return; }
    // fáhkka adverbina = plutselig (attribuuttina akutt)
    if (w === "fáhkka" && has("plutselig") && pos(nx) !== "N") { set(tok, "plutselig"); return; }
    // viđa = viiden (luku) pääsanan, postposition tai beal-sanan vieressä, muuten straks
    if (w === "viđa" && has("fem") && (!last && (pos(nx) === "N" || pos(nx) === "A" || pos(nx) === "Po" || /^(rádjái|rájes|áigge)$/.test(w2)) || pw === "beal")) { set(tok, "fem"); return; }
    // Yksikön 1. persoona, ei partisiippi: Ferten vuolgit = jeg må dra (ei leat-verbiä eikä kieltoa samassa lauseessa)
    // Yksi passiivin partisiippi yksinään (kyltti): Giddejuvvon = Lukket, ei "Jeg blir lukket" (yötyö 10.12.)
    if (toks.filter((t) => /\p{L}/u.test(t.clean || "")).length === 1 && tok.ctx?.tagOf) {
      const pp = [...tok.ctx.tagOf.entries()].find(([o, g]) => /(^|\+)PrfPrc$/.test(g) && /^har blitt \S+$/.test(o));
      if (pp && /Sg1$/.test(tok.ctx.tagOf.get(c) || "")) { set(tok, pp[0].replace(/^har blitt /, "")); return; }
    }
    if (tok.ctx?.tagOf?.get(c) === "PrfPrc" && tagVals(tok).includes("Ind+Prs+Sg1") && !toks.slice(0, i).some((t) => isLeat(t) || smeNeg(low(t)))) {
      const o = tok.opts.find((x) => tok.ctx.tagOf.get(x) === "Ind+Prs+Sg1");
      if (o && (first || pos(prev) !== "V")) { set(tok, o); return; }
    }
    if (w === "lean" && /^har været$/i.test(c) && !smeNeg(pw)) { const o = tok.opts.find((x) => /^(jeg )?er$/.test(x)); if (o) { set(tok, toks.slice(s, i).some((t) => low(t) === "mun") ? "er" : "jeg er"); return; } }
    // orrut: paikka = bo, adjektiivi = virke (sanakirjan ensimmäinen "være" ei kerro kumpaakaan)
    if (tok.ctx?.lemma === "orrut" && pos(tok) === "V" && !["V", ""].includes(pos(nx) ?? "x") && !toks.slice(i + 1, i + 3).some((t) => pos(t) === "V") && /\b(er|var|være)$/.test(c)) {
      const cl = toks.slice(s, end(i) + 1), PLACE = /^(gos|doppe|dáppe|dieppe|duoppe|dás|duos|davvin|máddin|oarjin|nuortan|lullin|badjin|vuollin|ruovttus|olgun)$/;
      const place = cl.some((t) => PLACE.test(low(t)) || t !== tok && tags(t).some((x) => /Loc$/.test(x)) && (pos(t) === "N" && !/^(oaivil|miella)$/.test(t.ctx.lemma) || t.ctx?.prop));
      const adj = toks.slice(i + 1, i + 4).find((t) => pos(t) === "A" && tags(t).some((x) => /Nom$/.test(x))), adjEnd = adj && !["N", "A"].includes(pos(toks[toks.indexOf(adj) + 1]));
      if (adjEnd) { set(tok, c.replace(/være$/, "virke").replace(/er$/, "virker").replace(/var$/, "virket")); return; }
      if (place && !cl.some((t) => low(t) === "mielas")) { set(tok, c.replace(/være$/, "bo").replace(/er$/, "bor").replace(/var$/, "bodde")); return; }
    }
    // Pronomini objektina (ei substantiivia perässä): dovddan su = kjenner ham/henne
    if (NOB_PO_OBJ[w] && /^(min|din|hans\/hennes|vår|deres|su|sin)$/i.test(c) && !(last && isLeat(prev)) && (last || ["V", "Adv", "CC", "CS", "Pcle"].includes(pos(nx))) && !NOB_PO[w2] && !SENT_POSTPOS[w2] && toks.slice(s, i).some((t) => pos(t) === "V")) { set(tok, NOB_PO_OBJ[w]); return; }
    if (w === "geahčen" && pos(prev) === "N" && /^(minuhtta|diibmu|beaivi|vahkku|mánnu|jahki|jándor|boddu)$/.test(prev.ctx.lemma)) { set(tok, "om"); return; }
    // Relatiivilause: substantiivi tai dat + mii/mat/geat/gii/maid = som; kysyvä ja suhteuttava mii = hva
    const ante = prev && (isN(prev) || pos(prev) === "Pron" && /^(dat|dan|dakkár|dákkár|dakkárat|dakkárii|dakkáris|son|sii|buohkat|dasa|das|dainna|daid|juoga|juoidá|olu|muhtin)/.test(pw));
    const vNext = toks.slice(i + 1, i + 4).find((t) => pos(t) === "V");
    if (/^(mii|mat)$/.test(w) && !tok.ruleLock) {
      const we = w === "mii" && vNext && (tagVals(vNext).some((x) => /Pl1$/.test(x)) || /^(eat|eatge)$/.test(low(vNext))) || w === "mii" && toks.slice(i + 1, i + 3).some((t) => low(t) === "eat");
      if (!we && w2 !== "nu" && vNext && (w === "mat" || tagVals(vNext).some((x) => /Sg3$/.test(x)) || /^(ii|iige)$/.test(low(vNext)) || toks.slice(i + 1, i + 3).some((t) => low(t) === "ii"))) { if (i > 0 && ante) { set(tok, "som"); return; } if (w === "mii" || first) { set(tok, "hva"); if (i === 0 && /^(dat|dát|diet|duot)$/.test(w2) && isLeat(toks[2]) && !stop(nx)) toks[2].swapPrev = true; return; } }
    }
    if (/^(geat|gii)$/.test(w) && w2 !== "nu" && i > 0 && ante) { set(tok, "som"); return; }
    // maid: substantiivin jälkeen ja subjekti + verbi perässä = som (biktasat maid mun ostejin)
    if (w === "maid" && i > 0 && isN(prev) && !tok.ruleLock && !last && pos(nx) === "Pron" && tags(nx).includes("Nom") && pos(toks[i + 2]) === "V") { set(tok, "som"); return; }
    // Subjekti + maid + taipunut verbi: verbi toiseksi (Mun maid boađán = Jeg kommer også, ei "Jeg også kommer"; yötyö 09.12.)
    if (w === "maid" && i > 0 && cur(tok) === "også" && pos(nx) === "V" && tagVals(nx).some((x) => /(Sg|Du|Pl)[123]$/.test(x)) && !stop(tok) && !stop(prev)
      && (pos(prev) === "Pron" && tags(prev).includes("Nom") || isN(prev) && start(i) === i - 1) && free(nx) && cur(nx) && !/^\[/.test(cur(nx))) {
      const v = cur(nx), sp = v.indexOf(" ");
      set(nx, sp > 0 ? v.slice(0, sp) + " også" + v.slice(sp) : v + " også"); set(tok, ""); return;
    }
    // vázzit skuvlla = gå på skole; ollut + monikko = mange (yötyö 09.12.)
    if (tok.ctx?.lemma === "vázzit" && nx && free(nx) && !stop(tok) && /(skuvla|universitehta|kursa)$/.test(nx.ctx?.lemma || "") && /^(går|gikk|gå|gått)$/.test(cur(tok)) && !/^(på|i|til) /.test(cur(nx)) && cur(nx)) { set(nx, "på " + cur(nx)); return; }
    if (w === "ollut" && nx && pos(nx) === "N" && tags(nx).some((x) => /^Pl\+/.test(x)) && !tok.ruleLock) { set(tok, "mange"); return; }
    // gii nu / geat nu = noen, mii nu = noe
    if (/^(gii|geat|gean)$/.test(w) && w2 === "nu" && free(nx) && !stop(tok)) { set(tok, "noen"); set(nx, ""); return; }
    if (/^(mii|maid)$/.test(w) && w2 === "nu" && free(nx) && !stop(tok) && !last) { set(tok, "noe"); set(nx, ""); return; }
    if (w === "go" && !tok.ruleLock) {
      // Kysymysliite erillään: Lea go dát = Er dette …?
      if (prev && pos(prev) === "V" && i - 1 === start(i - 1) && /\?/.test(toks[end(i)]?.punct || "")) { set(tok, isLeat(prev) && cur(prev) === "" ? (prev.auxPast ? "hadde" : "har") : ""); return; }
      // ovdal go = før; dakkár go = slik som
      if (/^(ovdal|maŋŋil|maŋŋel|dan ?botta)$/.test(pw) && /^når$/i.test(c)) { set(tok, pw === "ovdal" ? "" : "at"); return; }
      if (/^(dakkár|dákkár|diekkár|dakkárin|dakkárat)$/.test(pw)) { set(tok, "som"); return; }
      // eará go = enn
      if (toks.slice(Math.max(s, i - 3), i).some((t) => /^eará/.test(low(t)))) { set(tok, "enn"); return; }
      if (/^(nu|nie)$/.test(low(toks[i - 2])) && ["A", "Adv"].includes(pos(prev))) { set(tok, "som"); return; }
      // Mennyt aika = da (go bođii = da han kom)
      const v = toks.slice(i + 1, end(i) + 1).find((t) => pos(t) === "V" && !smeNeg(low(t)));
      if (/^når$/i.test(c) && v) {
        const tg = v.ctx.tagOf?.get(cur(v)) || tagVals(v)[0] || "", allT = tagVals(v).filter((x) => /^Ind/.test(x));
        if (/Ind\+Prt/.test(tg) || (allT.length && allT.every((x) => /Prt/.test(x)))) { set(tok, "da"); return; }
      }
    }
    if (w === "vaikko" && /^om så$/i.test(c) && has("selv om") && !/^(man|mii|gii|maid|main|masa|mas|mainna|gean|geasa|geas|geainna|gos|goas|gosa|guđe|guđemuš|makkár|mo|movt|galle|goabbá)$/.test(w2)) { set(tok, "selv om"); return; }
    if (w === "iige" && toks.slice(0, i).some((t) => SME_NEG.has(low(t))) && pos(nx) !== "V") { set(tok, "eller"); return; }
    // oktii = en gang (törmäysverbin kanssa mot hverandre, oktii njálmmiid = i kor)
    if (w === "vel" && pw === "oktii" && !stop(prev) && free(prev)) { set(prev, "en gang"); set(tok, "til"); return; }
    if (w === "oktii" && has("en gang") && /^mot hverandre$/i.test(c) && !toks.some((t) => /^(beaškkehit|beaškit|čatnat|bidjat|časkit|goarrut|deaddit|laktit)$/.test(t.ctx?.lemma || ""))) {
      if (pw === "vel" && free(prev)) { set(prev, ""); set(tok, "en gang til"); } else set(tok, "en gang"); return; }
    // X guovttos Y-in = X og Y
    if (w === "guovttos" && isN(prev) && !last && tags(nx).includes("Sg+Com") && free(nx)) { const o = nx.opts.find((x) => /^med /.test(x)); if (o) { set(tok, "og"); set(nx, o.slice(4)); return; } }
    // dahkat pronominiobjektin kanssa = gjøre
    if (tok.ctx?.lemma === "dahkat" && pos(tok) === "V" && /\blage\b/.test(c) && toks.some((t, k) => /^(maid|dan|juoidá|dán|dien|maidige|maidege)$/.test(low(t)) && !isN(toks[k + 1]))) { set(tok, c.replace(/\blage\b/, "gjøre")); return; }
    // nubbi … nubbi = den ene … den andre; nubbi nuppi = hverandre; nuppi + substantiivi = andre
    if (w === "nubbi") {
      if (/^nuppi$/.test(w2) && !stop(tok) && free(nx)) { set(tok, "hverandre"); set(nx, ""); return; }
      if (toks.some((t, k) => k > i && low(t) === "nubbi")) { set(tok, "den ene"); return; }
      if (toks.some((t, k) => k < i && low(t) === "nubbi")) { set(tok, "den andre"); return; }
      if (tags(nx).some((x) => /Superl/.test(x)) || /(mus|muš)$/.test(w2) && pos(nx) === "A") { set(tok, "nest"); return; }
      if (/^annen$/i.test(c) && pos(nx) !== "N") { set(tok, "den andre"); return; }
    }
    if (/^nupp(i|e)$/.test(w) && /^annen$/i.test(c) && !last && !/^olbmo/.test(w2)) { set(tok, "andre"); return; }
    // eará + monikko = andre, neutri = annet; earát, earáid = andre
    if (/^(earát|earáid)$/.test(w) && /^annen$/i.test(c)) { set(tok, "andre"); return; }
    if (w === "earáide" && /^annen$/i.test(c)) { set(tok, "til andre"); return; }
    if (w === "eará" && /^annen$/i.test(c)) {
      if (w2 === "go") { set(tok, "annet"); return; }
      if (pos(nx) === "N" && !last) { if (pl(nx)) set(tok, "andre"); else if (neut(nx)) set(tok, "annet"); return; }
    }
    // muhtun / muhtin + monikko = noen, neutri = et; muhtumat, muhtimat = noen
    if (/^(muhtumat|muhtimat)$/.test(w) && /^en$/i.test(c)) { set(tok, "noen"); return; }
    if (/^muht[ui]n$/.test(w) && /^en$/i.test(c) && pos(nx) === "N" && !last) { if (pl(nx)) set(tok, "noen"); else if (neut(nx)) set(tok, "et"); return; }
    // dakkár, diekkár + neutri / monikko
    if (/^(dakkár|diekkár|dákkár)$/.test(w) && /^slik( en)?$/i.test(c) && pos(nx) === "N" && !last) { set(tok, pl(nx) ? "slike" : neut(nx) ? "et slikt" : "en slik"); return; }
    // Yksikön komitatiivi, ei monikon lokatiivi: kulkuneuvo tai väline, luku + -in, seuran verbi + ihminen
    if (pos(tok) === "N" && tags(tok).includes("Sg+Com") && tags(tok).includes("Pl+Loc") && !tok.ruleLock) {
      const f = tok.ctx.f, o = (tok.opts || []).find((x) => /^med /.test(x));
      const near = toks.slice(Math.max(0, i - 4), i + 4), vl = (re) => near.some((t) => pos(t) === "V" && re.test(t.ctx.lemma || ""));
      const tool = /(biila|busse|skohter|skuter|heasta|sihkkel|toga|fanas|ruhta|veahčir|niibi|áksu|telefovdna|jietna|sohkar|báddi)$/.test(tok.ctx.lemma || "") && !/^(lea|leat|lei|ledje)$/.test(pw);
      const comp = (tok.ctx.human || /^(ustit|mánná|beana|olmmoš)$/.test(tok.ctx.lemma || "")) && vl(/^(stoahkat|humadit|hupmat|hállat|dánsut|náitalit|deaivvadit|ságastit|ságastallat|bargat|čohkkát|mannat|vuolgit|boahtit)$/);
      if (o && f && (tool || comp)) { set(tok, o); return; }
    }
  });
  // dat / dan yksin: asia tai lause = det; esine (aiemmin mainittu yksikön substantiivi, käsin tehtävä teko, paikka) = den
  const ABSTR = /^(dahkat|bargat|diehtit|muitit|muitalit|jáhkkit|lohkat|dadjat|máhttit|gullat|oaidnit|háliidit|siđđat|sihtat|vajálduhttit|ipmirdit|áddet|jurddašit|smiehttat|dárbbašit|mearkkašit|dovdat|doaivut|fertet|galgat|sáhttit|gillet|duostat|dohkkehit|čilget|jearrat|vástidit|lohpidit|nagodit|geahččalit|fuomášit|fuobmát|čállit|mearridit)$/;
  const SUBJ = /^(mearkkašit|mannat|orrut|dáhpáhuvvat|mearridit|gullat|guoskat|doaibmat|dárbbašit|bohciidit|čájehit|dagahit|čuohcat|sáhttit|galgat|fertet|berret|soaitit|geavvat|lihkostuvvat|heivet|veahkehit|bávččagahttit)$/;
  toks.forEach((tok, i) => {
    const w = low(tok), nx = toks[i + 1];
    if (!free(tok) || !/^(dat|dan)$/.test(w) || !/^den$/i.test(cur(tok)) || pos(tok) !== "Pron") return;
    if (nx && !stop(tok) && (["N", "A", "Num", "Pron", "Po"].includes(pos(nx)) || nx.name || nx.unknown)) return;
    const s = start(i), e = end(i), vs = toks.slice(s, e + 1).filter((t) => pos(t) === "V" && !smeNeg(low(t)));
    if (toks.slice(0, i).some((t) => pos(t) === "N" && tags(t).some((x) => /^Sg/.test(x)) && !t.ctx.human)) return;
    let o = "";
    if (w === "dan") o = vs.length && vs.every((t) => ABSTR.test(t.ctx.lemma || "")) ? "det" : "";
    else {
      const v = toks.slice(i + 1, e + 1).find((t) => pos(t) === "V" && !smeNeg(low(t))), k = toks.indexOf(v), rest = k >= 0 ? toks.slice(k + 1, e + 1) : [];
      if (!v) return;
      const tg = tagVals(v);
      if (isLeat(v)) o = rest.length && !rest.some((t) => tags(t).some((x) => /Loc$/.test(x)) || pos(t) === "Po" || tagVals(t).includes("PrfPrc")) && rest.some((t) => ["N", "A", "Adv"].includes(pos(t))) ? "det" : "";
      else if (SUBJ.test(v.ctx.lemma || "")) o = "det";
      else if (tg.length && tg.every((x) => /Pl3$/.test(x))) o = "de";
    }
    if (o) set(tok, o);
  });
}
// Norjan sanajärjestys sanavalintojen jälkeen: postpositio ja sijan prepositio koko lausekkeen eteen, subjektipronomini
function sentNobOrder(toks) {
  if (settings.ocrFrom !== "sme" || settings.lang !== "nob" || ocrTo() !== "nob") return;
  const low = (t) => (t?.clean || "").toLowerCase(), stop = (t) => /[,.;:!?]/.test(t?.punct || "");
  const tags = (t) => t?.ctx?.tags || [], pos = (t) => t?.ctx?.pos, fst = (x) => String(x || "").split(/ \/ |\//)[0];
  const free = (t) => t && !t.fixed && !t.mweTail && !t.unknown && !t.name;
  const cur = (t) => String(t?.opts?.[t.choice || 0] ?? "");
  const set = (t, text) => { if (t.fixed) return; t.opts = [...new Set([text, ...(t.opts || [])])]; t.choice = 0; t.ruleLock = true; };
  const isLeat = (t) => pos(t) === "V" && SME_LEAT.has(t.ctx.lemma);
  const start = (i) => { let j = i; while (j > 0 && !stop(toks[j - 1])) j--; return j; };
  const end = (i) => { let j = i; while (j < toks.length - 1 && !stop(toks[j])) j++; return j; };
  const DET = /^(dan|dán|dien|daid|dáid|dieid|muhtun|muhtin|eará|nuppi|nuppe|ovtta|juohke|buot|máŋgga|moatti|seamma|seammá|dakkár|diekkár|dákkár|vuosttaš|maŋimuš)$/;
  // eanet, ollu… ovat määrää (eanet dan birra = mer om det), eivät substantiivin määritteitä
  const QTY = /^(eanet|eambbo|eanemus|eanaš|ollu|olu|unnán|veaháš|galle|maiddái|okta)$/;
  const attr = (t) => t && !t.fixed && !stop(t) && !t.unknown && !QTY.test(low(t)) && (pos(t) === "A" && tags(t).some((x) => x === "Attr" || /Gen$/.test(x)) || (pos(t) === "Num" || DET.test(low(t))) && !t.swapPrev);
  const gen = (t) => t && !t.fixed && !stop(t) && (t.name || pos(t) === "N" && tags(t).some((x) => /Gen$/.test(x)) && !tags(t).some((x) => /Nom$/.test(x)));
  const tf0 = (t) => !t.fixed && !!t.ctx?.f?.["Pl+Indef"];
  const gi = (f) => (/et$/.test(fst(f?.["Sg+Def"])) ? 1 : 0);
  // iežas + substantiivi = oma: iežas mánnái = til barnet sitt, iežan ustibiin = med vennen min
  const OWN = wordMap({ "iežas": ["sin", "sitt", "sine"], "iežaset": ["sin", "sitt", "sine"], "iežaska": ["sin", "sitt", "sine"], "iežan": ["min", "mitt", "mine"], "iežat": ["din", "ditt", "dine"],
    "iežamet": ["vår", "vårt", "våre"], "iežame": ["vår", "vårt", "våre"], "iežadet": ["deres", "deres", "deres"], "iežade": ["deres", "deres", "deres"], "iežaideaset": ["sin", "sitt", "sine"], "iežaideaskka": ["sin", "sitt", "sine"], "iehčamet": ["vår", "vårt", "våre"], "iehčame": ["vår", "vårt", "våre"] });
  toks.forEach((tok, i) => {
    const own = OWN[low(tok)], nx = toks[i + 1], f = nx?.ctx?.f;
    if (!own || !free(tok) || stop(tok) || !free(nx) || nx.ruleLock && !/^med /.test(cur(nx)) || pos(nx) !== "N" || !f?.["Sg+Def"]) return;
    const m = /^(?:(i|til|fra|med|på) )?(\S+)$/.exec(cur(nx));
    // Vain seura tai ihminen: oaidnit iežas speadjalis = se seg selv i speilet
    if (!m || !m[1] || !(m[1] === "med" || m[1] === "til" && nx.ctx.human && !/lohku$/.test(nx.ctx.lemma))) return;
    const pl = m[2].toLowerCase() === fst(f["Pl+Def"]).toLowerCase(), d = fst(f[pl ? "Pl+Def" : "Sg+Def"]);
    if (!d) return;
    set(tok, ""); set(nx, `${m[1]} ${d} ${own[pl ? 2 : gi(f)]}`);
  });
  toks.forEach((tok, i) => {
    if (!free(tok)) return;
    const w = low(tok), p = toks[i - 1], f = p?.ctx?.f;
    // viđa minuhta geahčen = om fem minutter; viđa jagi = fem år
    if (pos(tok) === "N" && /^(viđa|guđa)$/.test(low(p)) && /^(fem|seks)$/i.test(cur(p)) && !stop(p) && tf0(tok) && /s$/.test(cur(tok)) || pos(tok) === "N" && /^(fem|seks)$/i.test(cur(p) || "") && !stop(p) && tf0(tok) && tags(tok).includes("Sg+Gen")) set(tok, fst(tok.ctx.f["Pl+Indef"]));
    if (w === "geahčen" && cur(tok) === "om" && pos(p) === "N" && i > 1) { const q = toks[i - 2]; const k = q.num || pos(q) === "Num" || /^(viđa|guđa)$/.test(low(q)) ? 2 : 1; tok.moveBefore = k; return; }
    // [määrite …] substantiivi + postpositio: dihto ášši birra = om en viss sak, ođđa njuolggadusaid dihte = på grunn av nye regler
    if (NOB_PO[w] && !tok.swapPrev && cur(tok) && i > 0 && !stop(p) && !p.fixed && !p.swapPrev) {
      if (/^(dan|dán|dien)$/.test(low(p)) && pos(p) === "Pron") { set(tok, w === "birra" ? "om" : NOB_PO[w]); set(p, low(p) === "dán" ? "dette" : "det"); tok.moveBefore = 1; return; }
      const nm = p.name || p.unknown && p.capKeep;
      if (!nm && !(pos(p) === "N" && tags(p).some((x) => /Gen$/.test(x)) && f?.["Sg+Indef"])) return;
      if (nm && /^ma[nŋ]/.test(w) || /^gaska|^gaskk/.test(w) && toks.slice(Math.max(0, i - 3), i).some((t) => t.num || pos(t) === "Num")) return;
      let a = i - 1; while (a > 0 && attr(toks[a - 1]) && i - a < 5) a--;
      // sámi servodaga birra = om det samiske samfunnet
      if (a === i - 1 && a > 0 && low(toks[a - 1]) === "sámi" && free(toks[a - 1]) && !nm && !p.ruleLock) {
        const pl = !tags(p).some((x) => x.startsWith("Sg")), x = fst(f[pl ? "Pl+Indef" : "Sg+Def"]);
        if (!x) return;
        set(toks[a - 1], pl ? "samiske" : `${["den", "det"][gi(f)]} samiske`); set(p, x); set(tok, NOB_PO[w]); tok.moveBefore = 2; return;
      }
      // Bija dan beavddi ala: dan on objekti, ei beavddi-sanan määrite
      if (a < i - 1 && low(toks[a]) === "dan" && pos(toks[a - 1]) === "V") a++;
      // Omistaja: geavaheddjiid giela birra
      const g = a > 0 && gen(toks[a - 1]) && (toks[a - 1].name || toks[a - 1].ctx?.human || !toks.slice(start(i), a).some((t) => pos(t) === "V")) && !toks[a - 1].ruleLock && pos(toks[a - 2]) !== "Num" ? toks[a - 1] : null;
      if (!nm && !p.ruleLock) {
        const pl = !tags(p).some((x) => x.startsWith("Sg")), k = pl ? "Pl" : "Sg", hasAttr = a < i - 1;
        const num = pos(toks[i - 2]) === "Num" && !/^(okta|ovtta)$/.test(low(toks[i - 2])) || /^(máŋgga|moatti|buot|guokte)$/.test(low(toks[i - 2]));
        const dem = /^(dan|dán|dien|daid|dáid|dieid)$/.test(low(toks[a])) && a < i - 1;
        const txt = dem ? f[`${k}+Def`] : num ? f["Pl+Indef"] : f[`${k}+${hasAttr || g ? "Indef" : "Def"}`];
        if (!txt) return;
        set(p, fst(txt));
        if (dem) { const d = NOB_DET[low(toks[a])]; if (d) set(toks[a], d[pl ? 2 : gi(f)]); }
        // Yksikkö ja pelkkä adjektiivi: om en viss sak, om et nytt hus
        else if (a === i - 2 && !pl && !num && !g && pos(toks[a]) === "A" && !/(Comp|Superl)/.test(tags(toks[a]).join())) {
          const fa = toks[a].ctx.f; set(toks[a], gi(f) ? `et ${fst(fa?.Neu) || cur(toks[a])}` : `en ${fst(fa?.Pos) || cur(toks[a])}`); }
      }
      if (g && !nm) { a--; const gf = g.ctx?.f; if (!g.name && gf) { const d = fst(gf[tags(g).some((x) => x.startsWith("Sg")) ? "Sg+Def" : "Pl+Def"]); if (d) set(g, /s$/.test(d) ? d : d + "s"); } }
      // Rinnastus: áhku ja ádjá birra = om bestemor og bestefar
      if (a >= 2 && low(toks[a - 1]) === "ja" && gen(toks[a - 2]) && !g) { const q = toks[a - 2], qf = q.ctx?.f; a -= 2; if (!q.name && qf && !q.ruleLock) set(q, fst(qf[tags(q).some((x) => x.startsWith("Sg")) ? "Sg+Def" : "Pl+Def"]) || cur(q)); }
      set(tok, w === "birra" && NOB_RUNDT.has(p.ctx?.lemma) ? "rundt" : NOB_PO[w]);
      tok.moveBefore = i - a;
      return;
    }
    // okta / golbma + monikon lokatiivi = en av temaene, tre av stipendene
    const of = /^i (\S+)$/.exec(cur(tok)), on = low(p);
    if (of && pos(tok) === "N" && i > 0 && !stop(p) && free(p) && /^(okta|guokte|golbma|njeallje)$/.test(on) && tags(tok).includes("Pl+Loc") && of[1].toLowerCase() === fst(tok.ctx.f?.["Pl+Def"]).toLowerCase()) {
      set(tok, `av ${of[1]}`); if (on === "okta" && gi(tok.ctx.f)) set(p, "et"); return;
    }
    // ollu guovlluin = i mange trakter, eanaš báikkiin = i de fleste stedene
    const many = /^(i|til|fra|med) (\S+)$/.exec(cur(tok)), pf = tok.ctx?.f;
    if (many && pos(tok) === "N" && i > 0 && !stop(p) && free(p) && /^(ollu|olu|eanaš)$/.test(on) && many[2].toLowerCase() === fst(pf?.["Pl+Def"]).toLowerCase() && pf["Pl+Indef"]) {
      set(p, `${many[1]} ${on === "eanaš" ? "de fleste" : "mange"}`); set(tok, fst(pf[on === "eanaš" ? "Pl+Def" : "Pl+Indef"])); return;
    }
    // Sijan prepositio määritteiden eteen: olles bearrašii = til hele familien -> gretten i lydene = med gretten stemme
    const m = /^(i|til|fra|med|på|som) (\S.*)$/.exec(cur(tok)), tf = tok.ctx?.f;
    // Predikatiivi ei ole määrite: lea rabas gaskaidjii = er åpen til midnatt
    const pred = pos(toks[i - 1]) === "A" && isLeat(toks[i - 2]) && tags(toks[i - 1]).includes("Sg+Nom") && !/^(buorre|stuorra|unna|smávva|ođđa|boares)$/.test(low(toks[i - 1]));
    if (m && !pred && w !== "sámi" && pos(tok) === "N" && tf?.["Sg+Indef"] && i > 0 && attr(toks[i - 1]) && free(toks[i - 1]) && !tok.swapPrev && !/ (min|mitt|mine|din|ditt|dine|vår|vårt|våre|deres|sin|sitt|sine|hans\/hennes)$/.test(m[2])) {
      let a = i - 1; while (a > 0 && attr(toks[a - 1]) && free(toks[a - 1]) && i - a < 4) a--;
      if (/^(i|til|fra|med|på|som) /.test(cur(toks[a])) || !cur(toks[a]) || /^(dan|dán|dien|daid|dáid|dieid)$/.test(low(toks[a])) || toks.slice(a, i).some((t) => t.num) || /miljovn|miljárd|duhát/.test(w)) return;
      const defs = [fst(tf["Pl+Def"]).toLowerCase()], pl = defs.includes(m[2].toLowerCase());
      if (tok.ctx.lemma === "jietna" && pos(toks[i - 1]) === "A") { set(toks[a], m[1] === "med" ? `med en ${fst(toks[i - 1].ctx.f?.Pos) || cur(toks[a])}` : `${m[1]} ${cur(toks[a])}`); set(tok, "stemme"); return; }
      const num = toks.slice(a, i).some((t) => pos(t) === "Num" && !/^(okta|ovtta)$/.test(low(t)) || /^(máŋgga|moatti|buot)$/.test(low(t)));
      const x = fst(tf[pl || num ? "Pl+Indef" : "Sg+Indef"]), one = a === i - 1 ? toks[a] : null, fa = one?.ctx?.f, cs = one ? cur(one) : "";
      if (!x) return;
      // Adjektiivi: i den nye skolen (määräinen), med en varm stemme (epämääräinen), i alle reirene
      if (one && low(one) === "buot" && pl) { set(one, `${m[1]} alle`); return set(tok, m[2]); }
      if (one && pos(one) === "A" && m[1] !== "som") {
        const deg = /(Comp|Superl)/.test(tags(one).join()) || /(est|re)$/.test(cs), d = fst(tf[pl ? "Pl+Def" : "Sg+Def"]);
        if (m[1] === "med" && !pl && !deg) { set(one, gi(tf) ? `med et ${fst(fa?.Neu) || cs}` : `med en ${fst(fa?.Pos) || cs}`); return set(tok, x); }
        const weak = deg ? (/st$/.test(cs) ? cs + "e" : cs) : fst(fa?.Pl);
        if (d && weak && !pl) { set(one, `${m[1]} ${["den", "det"][gi(tf)]} ${weak}`); return set(tok, d); }
        if (pl && fst(fa?.Pl)) { set(one, `${m[1]} ${fst(fa.Pl)}`); return set(tok, x); }
      }
      set(tok, x); set(toks[a], `${m[1]} ${cur(toks[a])}`);
    }
  });
  // Subjekti: han/hun pois, kun lauseessa on nominatiivisubjekti; leat ilman subjektia + adjektiivi, adverbi tai substantiivi = det er
  toks.forEach((tok, i) => {
    if (!free(tok) || pos(tok) !== "V") return;
    const m = /^(?:han\/hun|de(?= (?:er|var|har|hadde|finnes|fantes|står|sto|ligger|lå|sitter|satt|kommer|kom|blir|ble)\b)) (\S.*)$/.exec(cur(tok)), s = start(i), e = end(i);
    if (m && /^de /.test(cur(tok)) && toks.slice(i + 1, i + 4).some((t) => /^(mun|don|son|mii|dii|sii|moai|doai|soai)$/.test(low(t)))) return;  // de: sama kuin han/hun, kun subjekti puuttuu (Doppe ledje X = Der var det X); ei, kun pronomini seuraa (Leat go don = Er du)
    const pvN = toks[i - 1]?.roman && i - 1 > s ? toks[i - 2] : toks[i - 1];  // Kárlii II lei = Kárlii II var
    if (m && i > s && pvN && !stop(pvN) && !stop(toks[i - 1]) && (pvN.unknown || pvN.name) && /^\p{Lu}/u.test(pvN.clean || "") && !/[,.;:!?]/.test(pvN.punct || "")) { set(tok, m[1]); return; }  // NVE dieđiha = NVE meddeler (tuntematon nimi subjektina)
    if (m) {
      const nom = (t) => t !== tok && (t.name && pos(t) !== "V" && toks.indexOf(t) === i + 1 || ["N", "Pron"].includes(pos(t)) && tags(t).some((x) => /Nom$/.test(x)));
      const after = toks.slice(i + 1, e + 1), k = after.findIndex((t) => low(t) === "go" && after[0] === t ? false : pos(t) === "V" || /^(ahte|go|ja|muhto|jus)$/.test(low(t))), near = k < 0 ? after : after.slice(0, k);
      if (isLeat(tok)) {
        const n0 = near[low(near[0]) === "go" ? 1 : 0], ask = low(near[0]) === "go", lead = ask || i > s && !/^(ahte|go|jus|ja|muhto|vaikko|vai)$/.test(low(toks[i - 1]));
        if (n0 && (n0.name || pos(n0) === "N" && tags(n0).includes("Sg+Nom") && near.slice(1).some((t) => ["A", "N", "Adv"].includes(pos(t)) && !tags(t).some((x) => /(Loc|Ill|Ess)$/.test(x))) && lead || lead && / (min|mitt|din|ditt|vår|vårt|deres|hans\/hennes)$/.test(cur(n0)))) set(tok, m[1]);
        else if (near.some((t) => ["A", "N", "Adv"].includes(pos(t)))) {
          set(tok, lead ? `${m[1]} det` : `det ${m[1]}`);
          if (n0 && SENT_WEEKDAYS.has(n0.ctx?.lemma) && /^på /.test(cur(n0))) set(n0, cur(n0).slice(3));
          const last = near[near.length - 1], fa = last?.ctx?.f;
          if (pos(last) === "A" && !tags(last).every((x) => x === "Attr") && fa?.Neu && cur(last).toLowerCase() === fst(fa.Pos).toLowerCase()) set(last, fst(fa.Neu));
        }
        else if (!near.length && !toks.slice(s, i).some((t) => nom(t) || SME_LOC_PRON[low(t)]) && toks[i + 1] && pos(toks[i + 1]) === "V" && /^å /.test(cur(toks[i + 1]))) set(tok, i > s ? `${m[1]} det` : `det ${m[1]}`);  // Buoremus lea čuoigat = Best er det å gå på ski
      } else if (near.length && nom(near[0]) && !tags(near[0]).some((x) => /Acc$/.test(x))) set(tok, m[1]);
      else if (/^(arvá|arvvii|arvet|arvá go|arváge)$/.test(low(tok)) && !toks.slice(s, i).some((t) => nom(t))) set(tok, i > s ? `${/vii$/.test(low(tok)) ? "regnet" : "regner"} det` : `det ${/vii$/.test(low(tok)) ? "regnet" : "regner"}`);  // Odne arvá = I dag regner det (arvit, ei arvat "våge")
      else if (/^(arvit|muohttit|borgat|bieggat|čuoivvadit|sevnnjodit|buolašit)$/.test(tok.ctx.lemma || "")) set(tok, i > s ? `${m[1]} det` : `det ${m[1]}`);
      return;
    }
    // 1. persoona: In leat oaidnán = jeg har ikke sett; pronomini puuttui kielteisen ja liittomuotoisen verbin edeltä
  });
  // Kieltoverbi + -ge (Mun inge dieđe = Jeg vet heller ikke; ennen "Jeg og ikke (ikke) vet")
  toks.forEach((tok, i) => {
    if (!/^(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai)ge$/.test(low(tok)) || !free(tok) || stop(tok)) return;
    const v = toks.slice(i + 1, i + 3).find((x) => pos(x) === "V" && free(x));
    if (!v || toks.slice(i, toks.indexOf(v)).some(stop)) return;
    const vt = cur(v).replace(/^\(?ikke\)?\s*/, "").trim();
    if (!vt) return;
    // Rinnastus aiemman kiellon jälkeen (Mii eat máhte lohkat eatge čállit = Vi kan ikke lese og heller ikke skrive,
    // Son ii boađe iige čuojat = Han kommer ikke og spiller heller ikke; yötyö 09.12.)
    const s0 = start(i), negBefore = toks.slice(s0, i).some((t) => /^(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai)$/.test(low(t)));
    if (negBefore) {
      const modal = toks.slice(s0, i).some((t) => SME_MODAL.has(t.ctx?.lemma) || /^(máhttit|sáhttit|háliidit|galgat|fertet|áigut|berret)$/.test(t.ctx?.lemma || ""));
      if (modal) { set(tok, "og heller ikke"); set(v, vt.replace(/^å /, "")); } else { set(tok, "og"); set(v, `${vt} heller ikke`); }
      return;
    }
    set(tok, ""); set(v, `${vt} heller ikke`);
  });
  // Verbin valitun vaihtoehdon tunniste (verbeillä tunnisteet ovat vaihtoehdoittain, ei ctx.tags)
  const vtag = (t) => { const m = t?.ctx?.tagOf; if (!m?.get) return ""; const v = m.get(cur(t)) || m.get((t.opts || [])[t.choice || 0]); if (v) return v;
    // Pronomini jo poistettu (fikk eikä jeg fikk): vaihtoehto, joka päättyy samaan tekstiin
    const ks = [...m.keys()].filter((x) => cur(t) && x.endsWith(` ${cur(t)}`)); return ks.length === 1 ? m.get(ks[0]) : ""; };
  // Painotussana gal ("kyllä") ei ole norjaksi "riktignok": jätetään pois (Eadni ii dárbbaš gal = Mor trenger ikke);
  // nu/nie adjektiivin tai adverbin edellä = så (nu čeahppi = så flink; nu ahte = slik at ennallaan);
  // olbmot monikossa = folk (ihmisten käännöksissä useimmin; kehitysjoukko)
  toks.forEach((tok, i) => {
    if (!free(tok) || stop(tok)) return;
    const l = low(tok), nx = toks[i + 1];
    if (l === "gal" && /^riktignok$/i.test(cur(tok))) set(tok, "");
    else if ((l === "nu" || l === "nie") && nx && ["A", "Adv"].includes(pos(nx)) && !/^(ahte|go|guhká|gal)$/.test(low(nx)) && /^slik$/i.test(cur(tok))) set(tok, i ? "så" : "Så");
    else if (tok.ctx?.lemma === "olmmoš" && tags(tok).some((x) => /^Pl/.test(x)) && /^mennesker$/i.test(cur(tok))) set(tok, "folk");
    // leamaš = vært (været = sää); iežas + substantiivi = sin egen (ei "seg selv")
    else if (/\bværet\b/.test(cur(tok)) && tok.ctx?.lemma === "leat") set(tok, cur(tok).replace(/\bværet\b/, "vært"));
    else if (/^iež(as|aset|amet|adet|at|an|aide)$/.test(l) && nx && ["N", "A"].includes(pos(nx)) && tags(tok).some((x) => /Gen/.test(x)) && /seg selv|deg selv|oss selv|dere selv|meg selv/.test(cur(tok)))
      set(tok, { iežat: "din egen", iežan: "min egen", iežamet: "vår egen", iežadet: "deres egen" }[l] || "sin egen");
    // tunneverbin kanssa = på (suhttat munnje = sint på meg); addit = ilman til (gi turistene)
    else if (tags(tok).some((x) => /Ill$/.test(x)) && /^til /.test(cur(tok))) {
      const vs = toks.slice(Math.max(0, i - 4), i + 4).filter((x) => pos(x) === "V").map((x) => x.ctx?.lemma || "");
      const rest = cur(tok).slice(4);
      if (vs.some((v) => /^(bidjat|biddjojuvvot|bidjojuvvot|heŋget|coggat|coggalit|goarjat|monnet|čiehkat|vuojuhit|vuodjut|seavdnjat|gahččat|luoitit|bálkestit|bálkkestit|čállit|deavdit|dievvat|čohkkedit|čohkánit|livttihit)$/.test(v)))
        set(tok, `${tok.ctx?.sem === "surf" ? "på" : "i"} ${rest}`);
      else if (vs.some((v) => /^(suhttat|eaddut|moaráhit|šuohkahit|vuordit)$/.test(v))) set(tok, `på ${rest}`);
      else if (vs.some((v) => /^(addit|vuovdit|máksit|čájehit)$/.test(v)) && tok.ctx?.human) set(tok, rest);
    }
    // Paikka- tai aikamääre alussa + lea + substantiivi/adjektiivi ilman subjektia = er det (Áltára bajábealde lea ruossa
    // = Over alteret er det kors; Beaivečuovggas lea buorre bargat = I dagslyset er det godt å arbeide)
    else if (/^(lea|lei|leat|ledje)$/.test(l) && /^(er|var)$/.test(cur(tok)) && i > start(i) && nx && (["N", "A", "Num"].includes(pos(nx)) || /^betydelig$/.test(cur(nx))) && !nx.name && !(pos(nx) === "N" && toks[i + 2] && (pos(toks[i + 2]) === "A" || /^(nu|nie|hui)$/.test(low(toks[i + 2])))) && !/^\p{Lu}/u.test(nx.clean || "")
      && (tags(toks[start(i)]).some((y) => /Loc$/.test(y)) || toks.slice(start(i), i).some((x) => ["Po", "Pr"].includes(pos(x)))
        || /^(dál|dáppe|doppe|dieppe|deike|odne|ihttin|ikte|dalle|diibmá|dábálaččat|dávjá|muhtumin|geasset|dálvet|čakčat|giđđat|iđđes|eahkes|ihkku|beaivet)$/.test(low(toks[start(i)]))
        || /^(dán|dien|dan|boahtte|mannan|juohke)$/.test(low(toks[start(i)])) && /^(jahki|vahkku|mánnu|beaivi|geasse|dálvi|čakča|giđđa|áigi|eahket|iđit)$/.test(toks[start(i) + 1]?.ctx?.lemma || ""))
      && !/^(gos|manne|mo|goas|gii|mii|maid|man|makkár|guhte)$/.test(low(toks[start(i)]))
      && !toks.slice(start(i), i).some((x) => ["Pron", "CS"].includes(pos(x)) || pos(x) === "N" && tags(x).some((y) => /Nom$/.test(y)) && !tags(x).some((y) => /(Loc|Gen|Ill)$/.test(y)) || pos(x) === "V"))
    { set(tok, `${cur(tok)} det`); const fa = nx.ctx?.f; if (pos(nx) === "A" && /^å /.test(cur(toks[i + 2]) || "") && fa?.Neu && free(nx)) set(nx, fst(fa.Neu)); }
    // Adjektiivin taipuminen substantiivin mukaan: monikko ja määräinen = -e (store dyr, den gamle mannen), neutri = -t (et stort hus);
    // superlatiivi määreenä aina heikko (siste del)
    else if (pos(tok) === "A" && nx && pos(nx) === "N" && tags(tok).some((x) => /Attr|Superl/.test(x)) && tok.ctx?.f && free(tok) && !nx.name) {
      const fa = tok.ctx.f, fn = nx.ctx?.f || {}, c = cur(tok).toLowerCase(), cn = cur(nx).toLowerCase();
      const isPos = c === fst(fa.Pos).toLowerCase(), isSup = fa.Superl && c === fst(fa.Superl).toLowerCase();
      // Yhdyssanalla ei ole taivutustietoa: saamen monikon nominatiivi päättyy -t (meahcceeallit)
      const pl = tags(nx).length ? tags(nx).every((x) => /^Pl/.test(x)) : /t$/.test(low(nx));
      const def = [["Sg+Def", "Sg+Indef"], ["Pl+Def", "Pl+Indef"]].some(([k, u]) => { const d = fst(fn[k]); return d && d !== fst(fn[u]) && cn.split(" ").pop() === d.toLowerCase(); });
      // Predikatiivi olla-verbin jälkeen (Gávpi lea rabas gaskaidjii = Butikken er åpen til midnatt)
      const isLeat = (t) => t && pos(t) === "V" && /^(lea|leat|lei|ledje|lean|leat|ledjen|ledjet|leamaš|leš|livččii|livččen|leimmet|leiddet|leaba|leigga|leahkki)$/.test(low(t));
      // Nominatiivisubstantiivi perässä: määrite, ei predikatiivi (Odne lea buorre dálki = I dag er det godt vær; yötyö 10.12.)
      const attrN = !stop(tok) && pos(nx) === "N" && tags(nx).some((x) => /^(Sg|Pl)\+Nom$/.test(x)) && (tags(tok).includes("Attr") || tags(tok).includes("Sg+Nom"));  // buorre: Attr = Sg+Nom
      const pred = isLeat(toks[i - 1]) && !attrN && (tags(tok).some((x) => !/Attr/.test(x)) || pos(nx) === "N" && tags(nx).length && tags(nx).every((x) => /(Ill|Loc|Com|Ess)$/.test(x)));
      const det = pv0 => pv0 && (["Pron", "Num"].includes(pos(pv0)) || /\b(den|det|de|denne|dette|disse|min|mitt|mine|din|sin|vår|hans|hennes|deres|en|et|ei)$/i.test(cur(pv0) || "") || /s$/.test(cur(pv0) || "") && pos(pv0) === "N");
      if (pred) { /* ei taivuteta */ }
      else if (isSup) set(tok, /e$/.test(c) ? cur(tok) : `${cur(tok)}e`);
      else if (isPos && (pl || def) && fa.Pl) set(tok, def && !pl && !det(toks[i - 1]) && !/^(i|på|til|fra|med|av|om|over|under|ved) /.test(cn) ? `${gi(fn) ? "det" : "den"} ${fst(fa.Pl)}` : fst(fa.Pl));
      else if (isPos && !pl && !def && nx.ctx?.f && gi(fn) && fa.Neu) set(tok, fst(fa.Neu));
    }
    // arvat + vertailumuoto = betydelig (arvat buorebut = betydelig bedre; ei "våge")
    else if (l === "arvat" && nx && /(Comp)/.test(tags(nx).join() + (nx.ctx?.tags || []).join()) || l === "arvat" && nx && /^(eanet|buorebut|unnit|guhkit|eambbo|stuorát|uhcit)$/.test(low(nx))) set(tok, "betydelig");
    // -at-verbi subjektipronominin jälkeen on preesens, ei infinitiivi (mii dasto geahččat = vi deretter ser)
    else if (pos(tok) === "V" && /^å \p{Ll}+$/u.test(cur(tok)) && /(at|it|ut)$/.test(l)) {
      const s0 = Math.max(start(i), toks.slice(0, i).findLastIndex((x) => ["CS", "CC"].includes(pos(x))) + 1), cl = toks.slice(s0, i);
      if (cl.some((x) => /^(mii|sii|dii)$/.test(low(x))) && !cl.some((x) => pos(x) === "V")) {
        const inf = cur(tok).slice(2), f = translationForms("nob", inf, "V");
        if (f?.Prs) set(tok, fst(f.Prs));
      }
    }
    // go = når: kysymyspartikkelina leat-verbin tai kysymisverbin jälkeen = om (leat go sámit = om samer er; jearrat áiggun go);
    // menneen ajan sivulauseessa = da (vázzime go arvváskii = da det begynte å regne)
    else if (l === "go" && /^når$/i.test(cur(tok)) && i) {
      const pv = toks[i - 1], pv2 = toks[i - 2], nv = toks.slice(i + 1, i + 5).find((x) => pos(x) === "V");
      if (pos(pv) === "V" && (pv.ctx?.lemma === "leat" && (!pv2 || ["V", "CS"].includes(pos(pv2))) || /^(jearrat|diehtit|oaidnit|geahččat|imaštallat|imaštit|smiehttat|gullat)$/.test(pv2?.ctx?.lemma || "")) || pos(pv) === "V" && /^(jearrat|imaštallat|imaštit|smiehttat)$/.test(pv.ctx?.lemma || "")) set(tok, "om");
      else if (nv && tags(nv).some((x) => /Prt/.test(x))) set(tok, "da");
    }
  });
  // Saamen passiivi preesensissä = norjan s-passiivi (merkejuvvo = merkes, ei "blir merket"; guossohuvvo = serveres)
  toks.forEach((tok) => {
    const prs = /(uvvo|uvvojit|uvvoba)$/.test(low(tok)), inf0 = /uvvot$/.test(low(tok));
    if (pos(tok) !== "V" || !prs && !inf0) return;
    const m = cur(tok).match(prs ? /^blir (\p{Ll}+)(.*)$/u : /^(?:å )?bli (\p{Ll}+)(.*)$/u);
    if (!m) return;
    const inf = [m[1].replace(/et$/, "e"), m[1].replace(/t$/, "e"), m[1].replace(/d$/, "e")].find((x) => x !== m[1] && String(translationForms("nob", x, "V")?.PrfPrc || "").split("/").includes(m[1]));
    if (inf) set(tok, `${!prs && /^å /.test(cur(tok)) ? "å " : ""}${inf}s${m[2]}`);
  });
  // Verbien oma kierros (verbit on jo käsitelty, joten edellinen kierros ohittaa ne):
  // leat menneessä + adjektiivi = var (Ledjen lihkkoš = Jeg var heldig); 1. ja 2. persoona ilman subjektia = jeg/du/vi/dere
  toks.forEach((tok, i) => {
    if (pos(tok) !== "V") return;
    const l = low(tok), nx = toks[i + 1];
    if (/^(ledjen|ledjet|lei|leimmet|leiddet|ledje|leigga|leidde)$/.test(l) && /^hadde$/i.test(cur(tok)) && nx && pos(nx) === "A" && !["N", "A"].includes(pos(toks[i + 2])) && !toks.slice(start(i), i).some((x) => SME_LOC_PRON[low(x)] || tags(x).some((y) => /Loc$/.test(y)))) set(tok, /^H/.test(cur(tok)) ? "Var" : "var");
    const c = cur(tok), vt = vtag(tok);
    if (!c || /^(å|ikke|\(ikke\))\b/i.test(c) || SUBJ_NB_ALL.test(c.split(" ")[0]) || /^(jeg|du|vi|dere|han|hun|de|det|man)\b/i.test(c) || !vt || /(Imprt|Inf|PrfPrc|Ger|Actio|ConNeg|VGen)/.test(vt)) return;
    const s0 = Math.max(start(i), toks.slice(0, i).findLastIndex((x) => ["CS", "CC"].includes(pos(x))) + 1);
    if (toks.slice(s0, i).some((x) => pos(x) === "Pron" || pos(x) === "V" && !/^(go|ahte)$/.test(low(x)) || pos(x) === "N" && tags(x).some((y) => /Nom$/.test(y))) || nx && pos(nx) === "Pron" && /Nom/.test(tags(nx).join())) return;
    if (SUBJ_NB_ALL.test(String(cur(toks[i - 1]) || ""))) return;
    let per = (vt.match(/(Sg1|Sg2|Du1|Du2|Pl1|Pl2)$/) || [])[1];
    let pr = per ? { Sg1: "jeg", Sg2: "du", Du1: "vi", Pl1: "vi", Du2: "dere", Pl2: "dere" }[per] : "";
    // 3. persoona sivulauseessa (go, ahte, ovdal go, jus): pääsubjektin pronomini (Soai borraba … ovdal go vuolgiba = før de drar)
    if (!pr && /(Sg3|Du3|Pl3)$/.test(vt) && s0 > 0 && pos(toks[s0 - 1]) === "CS") {
      const sp = toks.slice(0, s0).find((x) => pos(x) === "Pron" && /^(son|soai|sii)$/.test(low(x)));
      const want = /Sg3$/.test(vt) ? "son" : "pl";
      if (sp && (want === "son") === (low(sp) === "son")) { pr = low(sp) === "son" ? (cur(sp) || "han/hun").toLowerCase() : "de"; per = "3"; }
    }
    if (!pr) return;
    // ja/muhto samalla subjektilla: norjassa subjekti jää pois (Jeg grep far rundt halsen og hikstet)
    const bnd = toks[s0 - 1];
    if (bnd && pos(bnd) === "CC" && toks.slice(0, s0).some((x) => pos(x) === "Pron" && /Nom/.test(tags(x).join()) || pos(x) === "V" && vtag(x).endsWith(per))) return;
    // Edellä sivulause tai de/dalle: verbi toiseksi (De jugan = Så drikker jeg; Dalle go …, láviimet = pleide vi)
    const inv = i > 0 && (/^(de|dalle|dasto|de dalle)$/.test(low(toks[i - 1])) || i === s0 && s0 > 0 && toks[s0 - 1]?.punct === "," && toks.slice(start(i), s0).some((x) => pos(x) === "CS"));
    const first = i === 0 || i === start(i) && /^\p{Lu}/u.test(c);
    if (inv) { const [v0, ...rest] = c.split(" "); set(tok, [v0, pr, ...rest].join(" ")); return; }
    set(tok, first ? `${pr[0].toUpperCase()}${pr.slice(1)} ${c[0].toLowerCase()}${c.slice(1)}` : `${pr} ${c}`);
  });
  // Vertailumuoto määreenä yksikön edellä (boarrásat viellja = eldre bror, nuorat oabbá = yngre søster); omistusliitteinen
  // genetiivi substantiivin edellä = min fars (áhččán boarrásat viellja = min fars eldre bror); man nominin jälkeen = som
  toks.forEach((tok, i) => {
    const nx = toks[i + 1], l = low(tok);
    const sgN = (t) => t && pos(t) === "N" && tags(t).length && tags(t).every((x) => /^Sg/.test(x));
    if (pos(tok) === "A" && tags(tok).includes("Comp+Attr") && sgN(nx) && tok.ctx?.f?.Comp) { set(tok, fst(tok.ctx.f.Comp)); return; }
    if (/^(nuorat|boarrásat)$/.test(l) && nx && pos(nx) === "N" && !nx.name) { set(tok, l === "nuorat" ? "yngre" : "eldre"); return; }
    // nuorra substantiivin edellä on adjektiivi (nuorra olmmoš = ung person/menneske), ei "ungdom"
    if (l === "nuorra" && /^ungdom$/i.test(cur(tok)) && nx && pos(nx) === "N" && !nx.name) { const f = nx.ctx?.f, neu = f && gi(f), pl = tags(nx).length && tags(nx).every((x) => /^Pl/.test(x)); set(tok, `${i === 0 ? "U" : "u"}${pl ? "nge" : neu ? "ngt" : "ng"}`); return; }
    // Superlatiivi määreenä = den/det + -ste + määräinen (nuorttamus gávpot = den østligste byen)
    if (pos(tok) === "A" && /^\p{Ll}+st$/u.test(cur(tok)) && /(mus|meamos|eamos|amos)$/.test(l) && sgN(nx) && nx.ctx?.f && !toks.slice(Math.max(0, i - 1), i).some((x) => /\b(den|det|min|din|sin|vår|hans|hennes|deres)$/i.test(cur(x) || ""))) {
      const f = nx.ctx.f, d = fst(f["Sg+Def"]), pv = toks[i - 1];
      // Genetiivi edellä: Norgga nuorttamus gávpot = Norges østligste by
      if (pv && (pv.name || pos(pv) === "N") && /^(Norgga|Suoma|Ruoŧa|Ruošša|Sámi)$|(a|á|e|i|o|u)$/.test(pv.clean || "") && (pv.name || tags(pv).some((x) => /Gen$/.test(x))) && cur(pv)) {
        if (!/s$/.test(cur(pv))) set(pv, `${cur(pv)}s`); set(tok, `${cur(tok)}e`); return; }
      if (d) { set(tok, `${gi(f) ? "det" : "den"} ${cur(tok)}e`); set(nx, d); return; }
    }
    // maŋŋit verbin edellä = sent (Mánát leat maŋŋit nohkkan = Barna har sovnet sent), ei monikon "egger"
    if (l === "maŋŋit" && nx && pos(nx) === "V") { set(tok, "sent"); return; }
    const px = tags(tok).map((x) => (x.match(/^Sg\+Gen\+Px(Sg1|Sg2|Sg3|Pl1|Pl2|Pl3)$/) || [])[1]).find(Boolean);
    const head = nx && (pos(nx) === "N" ? nx : pos(nx) === "A" && pos(toks[i + 2]) === "N" ? toks[i + 2] : null);
    if (pos(tok) === "N" && px && head && tags(head).some((x) => /Nom$/.test(x)) && !tags(head).some((x) => /(Ill|Loc|Com|Ess)$/.test(x)) && tok.ctx?.f) {
      const ind = fst(tok.ctx.f["Sg+Indef"]), own = { Sg1: "min", Sg2: "din", Sg3: "hans/hennes", Pl1: "vår", Pl2: "deres", Pl3: "deres" }[px];
      if (ind && !/s$/.test(ind)) { set(tok, `${own} ${ind}s`); return; }
    }
    if (l === "man" && /^hvor$/i.test(cur(tok)) && toks[i - 1]?.punct === "," && pos(toks[i - 1]) === "N") set(tok, "som");
  });
  // Itsenäinen dat/dan/das/diet (ei substantiivin edellä) = det: viittaa asiaan (Jeg stoler på det, Hva er det, Av det følger)
  toks.forEach((tok, i) => {
    const l = low(tok), nx = toks[i + 1];
    if (!/^(dat|das|dasa|dainna|diet|dies|diesa|dieinna)$/.test(l) || nx && /^(gii|geat|mii|mat)$/.test(low(nx))) return;
    if (nx && !stop(tok) && (["N", "A", "Num"].includes(pos(nx)) || nx.name)) return;
    const c = cur(tok);
    if (/\bden( der)?\b/i.test(c)) set(tok, c.replace(/\b([Dd])en der\b/g, "$1et").replace(/\b([Dd])en\b/g, "$1et"));
  });
  // Objekti infinitiivin edellä (saamen järjestys) = infinitiivin jälkeen: dan dahkat = å gjøre det, viesu čorget = å rydde hus
  toks.forEach((tok, i) => {
    const p = toks[i - 1];
    if (pos(tok) !== "V" || !/^å \p{Ll}/u.test(cur(tok)) || !p || p.swapPrev || tok.swapPrev || p.punct || tok.moveBefore) return;
    const obj = pos(p) === "N" && tags(p).length && tags(p).every((x) => /(Acc|Gen)$/.test(x)) && !p.ctx?.human || pos(p) === "Pron" && /^(dan|dien|duon|dáid|daid|dieid)$/.test(low(p));
    if (!obj || !cur(p) || /^(på|i|til|fra|med|av|om)\b/.test(cur(p)) || pos(toks[i - 2]) === "A" || pos(toks[i - 2]) === "Po") return;
    const vs = toks.slice(start(i), i - 1).filter((x) => pos(x) === "V");
    if (!vs.length || vs.some((x) => /^(diktit|bivdit|gohččut|ávžžuhit|oaidnit|gullat|veahkehit|oahpahit|bággehit)$/.test(x.ctx?.lemma || "") || /^(divt|bivd|gohč|ávžž|oainn|oidn|geahč|gull|veahk)/.test(low(x)))) return;
    tok.swapPrev = true;
  });
  // Yksikön 3. persoona ilman subjektia eikä ketään aiemmin lauseessa = man (yleinen toteamus: Dálvet sáhttá čuoigat =
  // Om vinteren kan man gå på ski); menneessä ajassa kertomus jatkuu (han/hun)
  toks.forEach((tok, i) => {
    if (pos(tok) !== "V") return;
    const c = cur(tok), m = c.match(/^(han\/hun|Han\/hun) (.+)$/);
    if (!m || /Prt/.test(vtag(tok))) return;
    if (toks.slice(0, i).some((x) => ["Pron", "N"].includes(pos(x)) && !(tags(x).length && tags(x).every((y) => /(Loc|Ill|Com|Ess|Gen|Acc)$/.test(y))) && !tags(x).some((y) => /(Loc|Ill|Com|Ess)$/.test(y)) || x.name)) return;
    set(tok, `${m[1][0] === "H" ? "Man" : "man"} ${m[2]}`);
  });
  // Illatiivi asettamisverbin kanssa = på (pinta) tai i, ei "til" (bijai beavdái = satte på bordet, bidjat mánáidgárdái =
  // sette i barnehagen); tunneverbin kanssa = på (suhttan munnje = sint på meg); verbit saamen sanamuodon alusta
  const PLACE_V = /^(bij|bidj|biddj|bidd|beij|heŋg|heaŋg|cogg|cokk|goarj|monn|čiehk|seavdn|luoit|bálk|deavd|čohkk|livtt|sirdd|sird)/;
  toks.forEach((tok, i) => {
    const pron = pos(tok) === "Pron" && /^(munnje|dutnje|sutnje|midjiide|didjiide|sidjiide|munnuide|dudnuide|sudnuide)$/.test(low(tok));
    if (!pron && (pos(tok) !== "N" || !tags(tok).length || !tags(tok).every((x) => /Ill$/.test(x))) || !/^til /.test(cur(tok))) return;
    const pv = toks[i - 1], ind = fst(tok.ctx?.f?.["Sg+Indef"]);
    // báikkis báikái = fra sted til sted, dálus dállui = fra gård til gård
    if (pv && !pron && pos(pv) === "N" && pv.ctx?.lemma === tok.ctx?.lemma && tags(pv).some((x) => /Loc$/.test(x)) && ind) { set(pv, `fra ${ind}`); set(tok, `til ${ind}`); return; }
    const vs = toks.slice(Math.max(start(i), i - 4), Math.min(end(i) + 1, i + 3)).filter((x) => pos(x) === "V").map(low);
    const rest = cur(tok).slice(4);
    // Adjektiivin tai essiivin jälkeen = for (dehálaš Finnmárkui = viktig for Finnmark, dorvun bohccuide = sikkerhet for reinen)
    const pa = toks.slice(Math.max(start(i), i - 2), i).find((x) => pos(x) === "A" && !tags(x).includes("Attr") || pos(x) === "N" && tags(x).some((y) => /Ess$/.test(y)));
    if (pa && /^(buorre|dehálaš|deaŧalaš|mávssolaš|váttis|álki|heittot|vearrát|buoret|vahágin|ávkin|dorvun|álkit|lossat|lossa|ávkkálaš|mearkkašahtti|dárbbašlaš|vejolaš|veadjemeahttun|hehttehussan)$/.test(pa.ctx?.lemma || low(pa)) || pa && /^(ávkin|dorvun|vahágin|hehttehussan|veahkkin)$/.test(low(pa))) { set(tok, `for ${cur(tok).slice(4)}`); return; }
    if (!pron && vs.some((v) => PLACE_V.test(v))) set(tok, `${tok.ctx?.sem === "surf" || NOB_LOC_PAA.has(tok.ctx?.lemma) || /^(beavdi|šillju|seaidni|lánja|láhtti|stohpu|gieđa|giehta|eanan|eana|jiekŋa|duoddar|várri)$/.test(tok.ctx?.lemma || "") ? "på" : "i"} ${rest}`);
    else if (vs.some((v) => /^(suht|eadd|moar)/.test(v))) set(tok, `på ${rest}`);
  });
  // iežas (+ adjektiivi) + substantiivi = sin egen / sitt eget / sine egne (ei "seg selv"): iežas láhttenvuogi = sin egen
  // oppførsel; persoonan mukaan min/din/vår/deres
  toks.forEach((tok, i) => {
    const l = low(tok);
    if (!/^iež(as|aset|amet|adet|at|an|easkka|eame|eatte)$/.test(l) || !/\bselv\b/.test(cur(tok))) return;
    let h = i + 1; while (pos(toks[h]) === "A") h++;
    const n = toks[h];
    if (!n || pos(n) !== "N" || toks.slice(i, h).some((x) => x.punct) || !tags(n).length || tags(n).some((x) => /(Loc|Ill|Com|Ess)$/.test(x))) return;
    const pl = tags(n).length && tags(n).every((x) => /^Pl/.test(x)), neu = !pl && n.ctx?.f && gi(n.ctx.f);
    const own = { iežat: ["din", "ditt", "dine"], iežan: ["min", "mitt", "mine"], iežamet: ["vår", "vårt", "våre"], iežadet: ["deres", "deres", "deres"], iežame: ["vår", "vårt", "våre"] }[l] || ["sin", "sitt", "sine"];
    set(tok, pl ? `${own[2]} egne` : neu ? `${own[1]} eget` : `${own[0]} egen`);
  });
  // lohkat = si (ei lese): lainauksen jälkeen (…, lohká son = sier han), ahte-lauseen tai iežas-sanan edellä
  // (lohká iežas dovdat = sier at han/hun føler)
  toks.forEach((tok, i) => {
    if (pos(tok) !== "V" || !/^(lohk|logai|logaid|logaimet|logaidet|logaiga|loga)/.test(low(tok)) || !/\b(leser|leste|lest|lese)\b/.test(cur(tok))) return;
    const nx = toks[i + 1], afterQuote = i > 0 && /[,!?]/.test(toks[i - 1].punct || "");
    const say = afterQuote || nx && (/^(ahte|iežas|iežaset)$/.test(low(nx)) || toks.slice(i + 1, i + 3).some((x) => low(x) === "ahte"));
    if (!say) return;
    set(tok, cur(tok).replace(/\bleser\b/, "sier").replace(/\bleste\b/, "sa").replace(/\blest\b/, "sagt").replace(/\blese\b/, "si"));
    if (nx && /^iežas(et)?$/.test(low(nx)) && /\bselv\b/.test(cur(nx))) {
      set(nx, low(nx) === "iežaset" ? "at de" : "at han/hun");
      const v = toks[i + 2];
      if (v && pos(v) === "V" && /^å \p{Ll}+$/u.test(cur(v))) { const f = translationForms("nob", cur(v).slice(2), "V"); if (f?.Prs) set(v, fst(f.Prs)); }
    }
  });
  // Tunnistamattomat funktiosanat (sanakirjassa ei norjaa): varmat vastineet
  const NOB_FUNC = { maidege: "noe", mihkkege: "noe", masage: "noe", goasge: "noen gang", gosge: "noe sted", dávjjimusat: "oftest", ovddosguvlui: "framover", omd: "f.eks.", bat: "", velge: "enda", rahppo: "åpnes", siskkobeale: "innsiden av", biddjon: "satt" };
  toks.forEach((tok) => {
    if (!tok.unknown || tok.name) return;
    const w = (tok.clean || "").toLowerCase().replace(/\.$/, "");
    if (!(w in NOB_FUNC)) return;
    tok.unknown = false; tok.fixed = NOB_FUNC[w] ? { trans: NOB_FUNC[w], keep: false, word: tok.clean } : { trans: "", keep: true, word: "" };
  });
  // badjel substantiivin jälkeen = over + määräinen (oaivvi badjel = over hodet, duoddara badjel = over vidda); ennen
  // lukua tai substantiivia badjel on ennallaan (badjel 20 jagi = over 20 år)
  toks.forEach((tok, i) => {
    if (low(tok) !== "badjel" || !/^over$/i.test(cur(tok)) || tok.moveBefore) return;
    const p = toks[i - 1], nx = toks[i + 1];
    if (!p || pos(p) !== "N" || p.name || p.punct || !tags(p).some((x) => /(Gen|Acc)$/.test(x)) || nx && ["N", "Num"].includes(pos(nx))) return;
    let a = i - 1; while (a > start(i) && pos(toks[a - 1]) === "A" && !toks[a - 1].punct) a--;
    const f = p.ctx?.f, pl = tags(p).every((x) => /^Pl/.test(x)), def = f && fst(f[pl ? "Pl+Def" : "Sg+Def"]);
    if (def && a === i - 1) set(p, def);
    tok.moveBefore = i - a;
  });
  // Báze/Mana/Orut dearvan = Ha det bra (hyvästely)
  toks.forEach((tok, i) => {
    const nx = toks[i + 1];
    if (/^(báze|bázet|bázzi|mana|manni|manet|oru|orut|bisut)$/.test(low(tok)) && nx && low(nx) === "dearvan") { set(tok, i === 0 ? "Ha det bra" : "ha det bra"); tok.punct = tok.punct || ""; set(nx, ""); }
  });
  // Sanakirjan oma vaihtoehto yhteyden mukaan: aitto + verbi = nettopp (ei "mon tro"); vuos kiellon jälkeen = ennå (ikke ennå)
  toks.forEach((tok, i) => {
    const l = low(tok), c = cur(tok);
    if (l === "aitto" && /^mon tro$/i.test(c) && !toks.slice(i).some((x) => /\?/.test(x.punct || "")) && toks.slice(i + 1, i + 3).some((x) => pos(x) === "V" || x.unknown || /goahtán$/.test(low(x)))) set(tok, "nettopp");
    else if (l === "vuos" && /^først$/i.test(c) && toks.slice(Math.max(start(i), i - 3), i).some((x) => /^(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai)$/.test(low(x)))) set(tok, "ennå");
  });
  // mannan + aikasana = forrige (sanakirjan vastine; mannan bearjadaga = forrige fredag); aikasana epämääräisenä ilman prepositiota
  toks.forEach((tok, i) => {
    const nx = toks[i + 1];
    if (low(tok) !== "mannan" || !nx || pos(nx) !== "N" || !/^(jahki|vahkku|mánnu|beaivi|basit|bassi|vahkkoloahppa|geasse|dálvi|čakča|giđđa|vuossárga|maŋŋebárga|gaskavahkku|duorastat|bearjadat|lávvardat|sotnabeaivi|ija|eahket|áigi|lávvordat)$/.test(nx.ctx?.lemma || "")) return;
    const f = nx.ctx?.f, pl = tags(nx).every((x) => /^Pl/.test(x)), ind = f && fst(f[pl ? "Pl+Indef" : "Sg+Indef"]);
    set(tok, i === 0 ? "Forrige" : "forrige");
    if (ind) set(nx, ind);
    // Apuverbi oli yhdistetty mannan-sanaan (leimmet … mannan = hadde gått): takaisin olla-verbiksi (Vi var der sist helg)
    const aux = toks.slice(start(i), i).reverse().find((x) => pos(x) === "V" && /^(lea|leat|lean|leimmet|lei|ledje|ledjen|ledjet|leiddet|leigga|leaba)$/.test(low(x)));
    if (aux && !cur(aux)) set(aux, /^le(i|dj)/.test(low(aux)) ? "var" : "er");
  });
  // eanet + monikon substantiivi = flere (eanet nuorat = flere unge); ainesana yksikössä = mer
  toks.forEach((tok, i) => {
    const nx = toks[i + 1];
    if (low(tok) === "eanet" && /^mer$/i.test(cur(tok)) && nx && pos(nx) === "N" && tags(nx).length && tags(nx).every((x) => /^Pl/.test(x))) set(tok, /^M/.test(cur(tok)) ? "Flere" : "flere");
  });
  // Lokatiivi = på (NOB_LOC_PAA); oma kierros, koska edellinen ohittaa jo käsitellyt sanat
  toks.forEach((tok, i) => {
    if (pos(tok) !== "N" || !tags(tok).length || !tags(tok).every((x) => /Loc$/.test(x)) || !/^i /.test(cur(tok))) return;
    // Lähtemisen ja katoamisen verbit: lokatiivi = fra (jávkan beaivválaš gielas = forsvunnet fra dagligspråket)
    const vs = toks.slice(Math.max(0, i - 3), i).filter((x) => pos(x) === "V").map((x) => x.ctx?.lemma || "");
    if (toks.slice(Math.max(0, i - 3), i).some((x) => ["Num", "A"].includes(pos(x)) && !tags(x).includes("Attr"))) vs.length = 0;
    if (!/^(vahkku|jahki|mánnu|beaivi|diibmu|minuhtta|sekunda|ija|iđđes|eahket|geasse|dálvi|giđđa|čakča|áigi)$/.test(tok.ctx?.lemma || "") && vs.some((v) => /^(jávkat|vuolgit|boahtit|fárret|báhtarit|luohpat|eaidadit|gahččat|váldit|oažžut|ožžot|máhccat|sirdit|sirdašit|čuoldit|vuoittahallat)$/.test(v))) { set(tok, cur(tok).replace(/^i /, "fra ")); return; }
    if (NOB_LOC_PAA.has(tok.ctx?.lemma)) set(tok, cur(tok).replace(/^i /, "på "));
  });
  const NEG1 = wordMap({ in: "jeg", it: "du", eat: "vi", ehpet: "dere" }), LEAN = wordMap({ lean: "jeg", leat: "", lein: "jeg", leimmet: "vi", leiddet: "dere", leaččan: "jeg" });
  // Omistus kysymyksessä: Lea go dus dilli? / Leago dus = har du tid?
  toks.forEach((tok, i) => {
    const at = /^(lea|leat|lei|ledje)go$/.test(low(tok)), k = at ? 1 : low(toks[i + 1]) === "go" ? 2 : 0, p = toks[i + k];
    if (!k || !free(tok) || i !== start(i) || !/^(lea|leat|lei|ledje)(go)?$/.test(low(tok)) || !p || p.fixed || !SME_LOC_PRON[low(p)] || toks.slice(i, i + k + 1).some(stop) || !/\?/.test(toks[end(i)]?.punct || "")) return;
    set(tok, /^le(a|at)/.test(low(tok)) ? "har" : "hadde"); if (k === 2) set(toks[i + 1], ""); set(p, SME_LOC_PRON[low(p)]);
    const d = toks[i + k + 1]; if (low(d) === "dilli" && free(d)) set(d, "tid");
  });
  // Kieltoverbi ennen subjektia: In mun mana / Inhan mun mana = jeg går ikke, Iigo son boađe? = kommer han ikke?, Odne in mun mana =
  // i dag går jeg ikke, ahte in mun mana = at jeg ikke går (yötesti 2026-12-03: ennen "Ikke jeg (ikke) går")
  toks.forEach((tok, i) => {
    const m = /^(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai)(go|han)?$/.exec(low(tok)), s = start(i);
    const k = m && !m[2] && i === s && low(toks[i + 1]) === "go" && !stop(tok) && /\?/.test(toks[end(i)]?.punct || "") ? 1 : 0, sj = toks[i + 1 + k], sw = low(sj);
    if (!m || tok.fixed || tok.mweTail || stop(tok) || !sj || stop(sj) || sj.fixed || sj.mweTail) return;
    const v = toks[i + 2 + k], to = v?.ctx?.tagOf;
    // Ii oktage boađe = ingen kommer
    if (sw === "oktage" && m[1] === "ii" && v && free(v) && pos(v) === "V" && /^\(ikke\) /.test(cur(v))) { set(tok, ""); set(sj, "ingen"); set(v, cur(v).slice(7)); return; }
    const pron = SME_PRON[sw] === SME_NEG_PERSON[m[1]], end3 = /3$/.test(SME_NEG_PERSON[m[1]]);
    const noun = end3 && (sj.name || pos(sj) === "N" && tags(sj).some((x) => /^(Sg|Pl)\+Nom$/.test(x)) && !tags(sj).some((x) => /^(Sg|Pl)\+(Gen|Acc)$/.test(x)));
    if (!(pron || noun) || !v || v.fixed || v.mweTail || pos(v) !== "V" || !to && !isLeat(v)) return;
    const q = k || m[2] === "go" || /\?/.test(toks[end(i)]?.punct || "") && i === s, p = low(toks[i - 1]);
    const sub = i > s && /^(ahte|go|jus|jos|vaikko|vai|dasgo|maid|mii|geat|gii)$/.test(p), lead = i === s || /^(ja|muhto|dahje)$/.test(p);
    let c = cur(v), h = null;
    if (isLeat(v)) {
      // har ikke + partisiippi
      h = toks.slice(i + 3 + k, end(i) + 1).find((t) => pos(t) === "V" && !t.fixed && [...(t.ctx?.tagOf?.entries() || [])].some(([o, g]) => g === "PrfPrc" && (o === cur(t) || o === `har ${cur(t)}` || o.replace(/^har /, "hadde ") === cur(t))));
      const past = !/^leat$/.test(low(v));
      if (h) { c = past ? "hadde" : "har"; set(h, cur(h).replace(/^(har|hadde) /, "")); } else c = past ? "var" : "er";
    } else {
      // Kieltomuoto liitteen takana (inhan mun mana): sanan omista muodoista
      const neg = [...to.entries()].find(([, g]) => /^Ind\+(Prs|Prt)\+ConNeg$/.test(g));
      if (/^\(ikke\) /.test(c)) c = c.slice(7);
      else if (neg) c = neg[0].replace(/^\(ikke\) /, "");
      else return;
    }
    if (!c || /!/.test(c)) return;
    const [f, ...rest] = c.split(" "), tail = rest.join(" ");
    v.swapPrev = false; tok.swapPrev = false; tok.unknown = tok.name = false;
    if (k) set(toks[i + 1], "");
    set(tok, sub ? "" : q || !lead ? f : "");
    set(v, [sub ? "ikke" : q || !lead ? "ikke" : `${f} ikke`, sub ? f : "", tail].filter(Boolean).join(" "));
  });
  toks.forEach((tok, i) => {
    const w = low(tok), s = start(i);
    // Dat lea buorre = det er godt (neutri det-subjektin jälkeen)
    if (isLeat(tok) && /^det$/i.test(cur(toks[i - 1])) && pos(toks[i + 1]) === "A" && (stop(toks[i + 1]) || i + 2 >= toks.length || /^(ahte|go|ja|muhto)$/.test(low(toks[i + 2])))) {
      const x = toks[i + 1], fa = x.ctx.f; if (free(x) && fa?.Neu && cur(x).toLowerCase() === fst(fa.Pos).toLowerCase()) set(x, fst(fa.Neu)); }
    const who = NEG1[w] ?? (cur(tok) === "" && isLeat(tok) && !smeNeg(low(toks[i - 1])) ? LEAN[w] : "");
    if (!who || tok.fixed || tok.mweTail) return;
    const cl = toks.slice(Math.max(s, i - 4), i + 3);
    // Myös liitteen kanssa (munhan in mana = jeg går ikke, ei "jeg går jeg ikke"; yötesti 2026-12-03)
    if (cl.some((t) => SME_PRON[low(t)] || SME_PRON[low(t).replace(/(go|ba)?(han|son)$|(ge|nai|bat?)$/, "")])) return;
    const e = end(i), v = NEG1[w] ? toks.slice(i + 1, i + 3).find((t) => pos(t) === "V") : toks.slice(i + 1, e + 1).find((t) => /^(har|hadde) /.test(cur(t)));
    if (!v || v.fixed) return;
    // Lauseen alussa tai sivulauseen aloittajan jälkeen jeg edelle, muuten kääntäen (nå har jeg sett)
    const lead = i === s || /^(ahte|go|jus|jos|ja|muhto|vaikko|dasgo|vai|maid|mii|geat|gii)$/.test(low(toks[i - 1]));
    const c = cur(v), sub = i > s && /^(ahte|go|jus|jos|vaikko|vai|maid)$/.test(low(toks[i - 1]));
    if (NEG1[w]) {
      if (isLeat(v) && c === "") { // har ikke + partisiippi
        const h = toks.slice(toks.indexOf(v) + 1, e + 1).find((t) => /^(har|hadde) /.test(cur(t)));
        if (!h) return;
        const [, aux, rest] = /^(har|hadde) (.*)$/.exec(cur(h));
        set(h, rest); tok.unknown = false;
        set(tok, sub ? `${who} ikke ${aux}` : lead ? `${who} ${aux} ikke` : `${aux} ${who} ikke`); return;
      }
      if (v.swapPrev && toks[i + 1] === v && c) {
        v.swapPrev = false; set(v, "");
        set(tok, sub ? `${who} ikke ${c}` : lead ? `${who} ${c} ikke` : `${c} ${who} ikke`);
      }
      return;
    }
    const [, aux, rest] = /^(har|hadde) (.*)$/.exec(c);
    set(v, rest); set(tok, lead ? `${who} ${aux}` : `${aux} ${who}`);
  });
}
// Norjan viimeistely: määräinen subjekti, paikannimen prepositio, verbin prepositio, predikatiivin suku, V2 ja objekti verbin jälkeen
// (käyttäjä 2026-12-02: Bil som er ute, liker til deg, Hus er … gammel)
const NOB_KIN = /^(eadni|áhčči|áhkku|áddjá|ádjá|goaski|muoŧŧá|siessá|eahki|čeahci|eanu|máttaráhkku|máttaráddjá|ipmil|hearrá)$/;
const NOB_V2SKIP = /^(dušše|maiddái|maid|vaikko|jus|jos|go|ahte|muhto|ja|dahje|vai|gal|juo|ain|hui|nu|oalle|measta|báljo|várra|soaitá|kánske|goit|goitge|easkka|sullii|eanaš|dego|danne|dasgo|danin|galle|man|no|na|de|ovdalgo|jogo|sihke|movt|mot)$/;
// verbi -> [sijat, norjan verbin vartalo, prepositio ("" = ilman)]
const NOB_GOV = wordMap({ liikot: ["Ill", /\blik/, ""], "váikkuhit": ["Ill", /påvirk/, ""], guoskat: ["Ill", /\bgj[ea]ld/, ""], guoskkahit: ["Ill", /berør/, ""], ballat: ["Loc", /frykt/, ""], luohttit: ["Ill", /\bstol/, "på"],
  dorvvastit: ["Ill", /\bstol/, "på"], "jáhkkit": ["Ill", /\btro/, "på"], searvat: ["Ill", /delt/, "i"], "oassálastit": ["Ill", /delt/, "i"], suhttat: ["Ill", /\bsint/, "på"], jearrat: ["Loc", /\bsp[uø]r/, ""],
  "vástidit": ["Ill", /\bsvar/, ""], "beroštit": ["Loc", /\bbr(y|ød)/, "om"], vuordit: ["Acc", /\bvent/, "på"], "geahččat": ["Acc", /\b(se|ser|så|sett)$/, "på"], guldalit: ["Acc", /\b(lytt|hør)/, "på"],
  ohcat: ["Acc", /\b(leit|let)/, "etter"], "dárbbašit": ["Acc", /\b(treng|behøv)/, ""], "dorjjohit": ["Acc", /støtt/, ""] });
function sentNobFinal(toks) {
  if (settings.ocrFrom !== "sme" || settings.lang !== "nob" || ocrTo() !== "nob") return;
  const low = (t) => (t?.clean || "").toLowerCase(), stop = (t) => /[,.;:!?]/.test(t?.punct || ""), fst = (x) => String(x || "").split(/ \/ |\//)[0];
  const tags = (t) => t?.ctx?.tags || [], pos = (t) => t?.ctx?.pos, tagVals = (t) => (t?.ctx?.tagOf ? [...t.ctx.tagOf.values()] : []);
  const free = (t) => t && !t.fixed && !t.mweTail && !t.unknown && !t.name, cur = (t) => String(t?.opts?.[t.choice || 0] ?? "");
  const set = (t, text) => { if (t.fixed) return; t.opts = [...new Set([text, ...(t.opts || [])])]; t.choice = 0; t.ruleLock = true; };
  const isLeat = (t) => pos(t) === "V" && SME_LEAT.has(t.ctx.lemma), isNeg = (t) => smeNeg(low(t));
  const start = (i) => { let j = i; while (j > 0 && !stop(toks[j - 1])) j--; return j; }, end = (i) => { let j = i; while (j < toks.length - 1 && !stop(toks[j])) j++; return j; };
  const neut = (f) => /et$/.test(fst(f?.["Sg+Def"])), has = (t, re) => tags(t).some((x) => re.test(x)), SUBCL = /^(ahte|go|jus|jos|ja|muhto|vai|dasgo)$/;
  const hasPrep = (x) => /^(i|til|fra|med|på|som|av|etter|om|for|under|hos|mot|over|ved) /.test(x);
  toks.forEach((v, i) => {
    const w = low(v), pv = toks[i - 1], nx = toks[i + 1];
    if (!free(v)) return;
    // leat + -min / -me = parhaillaan: lea borramin = spiser, ledje stoahkame = lekte
    if (pos(v) === "V" && has(v, /^Actio\+Ess$/) && !v.ctx.tagOf) {
      const l = toks.slice(Math.max(start(i), i - 3), i).filter((t) => isLeat(t) && free(t)).pop(), lm = l && /^(.*?)(er|var)$/.exec(cur(l));
      const inf = NOB_PREF.V[v.ctx.lemma] || cur(v), [h, ...rest] = inf.split(" "), f = lm && translationForms("nob", inf, "V") || lm && translationForms("nob", h, "V"), x = f && fst(lm[2] === "er" ? f.Prs : f.Prt);
      if (x && (l === pv || !toks.slice(toks.indexOf(l) + 1, i).some(isNeg))) { set(l, [lm[1].trim(), x.split(" ")[0], ...rest].filter(Boolean).join(" ")); set(v, ""); return; }
    }
    // beroštit = bry seg om (sanakirjan ense on vanhahtava); kieltosana voi kantaa verbin (jeg enser ikke)
    if (v.ctx?.lemma === "beroštit" && pos(v) === "V") {
      const per = (tagVals(v).map((x) => /(Sg|Pl|Du)(\d)$/.exec(x)).find(Boolean) || []), sp = toks.slice(start(i), i).map((t) => SME_PRON[low(t)] || SME_NEG_PERSON[low(t)]).filter(Boolean).pop() || (per[0] && /^(jeg|du|vi|dere) /.test(cur(v)) ? per[0] : "");
      const cs = toks.slice(start(i), i).map(low).lastIndexOf("ahte"), nb = toks.slice(start(i) + cs + 1, i).some((t) => pos(t) === "N" && has(t, /Nom$/));
      const refl = !nb && NOB_REFL[sp] || "seg", sub = (x) => x.replace(/\bens(er|et|te|a|e)\b/, (m, e) => (e === "er" ? "bryr" : e === "e" ? "bry" : "brydde") + " " + refl);
      for (const t of [v, pv]) if (t && /\bens(er|et|te|a|e)\b/.test(cur(t)) && free(t)) set(t, sub(cur(t)));
    }
    if (/^(das|dan|das ge)$/.test(w) && /^av den$/i.test(cur(v)) && toks.slice(start(i), i).some((t) => t.ctx?.lemma === "beroštit")) { set(v, "om det"); return; }
    // jávrri nuppe bealde = på den andre siden av innsjøen (myös yhtenä ilmauksena)
    if (/^nupp[ei]$/.test(w) && nx?.mweTail && /^(på|til|fra) den andre siden$/i.test(cur(v))) {
      const f = pv?.ctx?.f;
      if (pv && !stop(pv) && free(pv) && pos(pv) === "N" && has(pv, /^Sg\+Gen$/) && !has(pv, /Nom$/) && f?.["Sg+Def"] && !["A", "Num"].includes(pos(toks[i - 2]))) { set(v, `${cur(v)} av ${fst(f["Sg+Def"])}`); set(pv, ""); }
      return;
    }
    if (/^beal(de|lái|is)$/.test(w) && /^nupp[ei]$/.test(low(pv)) && free(pv)) {
      const n = toks[i - 2], nf = n?.ctx?.f;
      if (n && !stop(n) && free(n) && pos(n) === "N" && has(n, /^Sg\+Gen$/) && !has(n, /Nom$/) && nf?.["Sg+Def"]) { set(n, ""); set(pv, "på den andre"); set(v, `siden av ${fst(nf["Sg+Def"])}`); return; }
    }
    // Boahtá go son? = kommer han?, Barggat go don = arbeider du (pronomini go-sanan jälkeen, ei kahteen kertaan); Leat go don boahtán = har du kommet
    if (pos(v) === "V" && low(nx) === "go" && i === start(i) && !stop(v) && !stop(nx) && free(nx) && SME_PRON[low(toks[i + 2])] && /\?/.test(toks[end(i)]?.punct || "")) {
      const c = cur(v).replace(/^(jeg|du|vi|dere|de|han\/hun|han|hun) /, ""), pr = toks[i + 2];
      // Adverbi välissä: Leat go don juo borran? = Har du allerede spist? (yötyö 10.12.)
      const pt = pos(toks[i + 3]) === "Adv" && pos(toks[i + 4]) === "V" && !stop(toks[i + 3]) ? toks[i + 4] : toks[i + 3];
      set(nx, "");
      if (isLeat(v) && pt && pos(pt) === "V" && /^(har|hadde) /.test(cur(pt)) && free(pt)) { const [a, ...b] = cur(pt).split(" "); set(v, a); set(pt, b.join(" ")); } else if (c) set(v, c);
      if (free(pr)) set(pr, { don: "du", dii: "dere", mii: "vi", mun: "jeg", sii: "de", son: cur(pr) }[low(pr)] || cur(pr));
      return;
    }
    // Sáhtátgo = kan du
    const q = pos(v) === "V" && (/go$/.test(w) || low(nx) === "go" && !stop(v)) && i === start(i) && /\?/.test(toks[end(i)]?.punct || "") && /^(jeg|du|vi|dere|de) (\S.*)$/.exec(cur(v));
    if (q) { const [h, ...rest] = q[2].split(" "); set(v, [h, q[1], ...rest].join(" ")); return; }
    // Leago dát/dat …? = Er dette/det …? (ei "Det er dette"; yötyö 10.12.)
    if (pos(v) === "V" && /go$/.test(w) && isLeat(v) && i === start(i) && /\?/.test(toks[end(i)]?.punct || "") && /^(det|han\/hun) er$/.test(cur(v)) && /^(dát|dat|dien|duot|diet)$/.test(low(nx))) {
      set(v, "er");
      if (low(nx) === "dat" && /^den$/i.test(cur(nx)) && free(nx) && pos(toks[i + 2]) === "A") set(nx, "det");  // Leago dat duohta = Er det sant
      return;
    }
    if (v.ctx?.lemma === "bargat" && pos(v) === "V" && toks.slice(start(i), i).some((t) => low(t) === "maid" && cur(t) === "hva")) { const o = { "arbeider": "gjør", "arbeidde": "gjorde", "arbeide": "gjøre", "å arbeide": "å gjøre" }[cur(v).replace(/^(jeg|du|vi|dere|de) /, "")]; if (o) set(v, o); return; }
    // Kello: diibmu lea guokte = klokka er to, diibmu gávcci = klokka åtte
    if (w === "diibmu" && (pos(nx) === "Num" || nx?.num || isLeat(nx) && (pos(toks[i + 2]) === "Num" || toks[i + 2]?.num))) { set(v, "klokka"); return; }
    if (w === "barggus" && isLeat(pv)) { set(v, "på jobb"); return; }
    if (w === "ovddas" && cur(v) === "for" && pos(pv) === "N" && has(pv, /Gen$/) && !v.moveBefore && toks.slice(start(i), i).some((t) => /^giitu|^giitit$/.test(t.ctx?.lemma || low(t)))) {
      const f = pv.ctx.f, d = f && fst(f[has(pv, /^Sg/) ? "Sg+Def" : "Pl+Def"]); if (d && free(pv)) { set(pv, d); v.moveBefore = 1; } return; }
    if (/samisk språk$/i.test(cur(v)) && v.ctx?.lemma?.endsWith("giella")) { set(v, cur(v).replace(/ språk$/i, "")); return; }
    // Ii leat váttis = det er ikke vanskelig (ei subjektia)
    if (w === "ii" && i === start(i) && isLeat(nx) && nx.swapPrev && /^(er|var)$/.test(cur(nx)) && !toks.slice(i, end(i) + 1).some((t) => ["N", "Pron"].includes(pos(t)) && has(t, /Nom$/) || t.name)) {
      set(v, `det ${cur(nx)} ikke`); set(nx, ""); nx.swapPrev = false; const a = toks[i + 2], fa = a?.ctx?.f;
      if (pos(a) === "A" && free(a) && fa?.Neu && cur(a).toLowerCase() === fst(fa.Pos).toLowerCase() && (stop(a) || !["N", "A"].includes(pos(toks[i + 3])))) set(a, fst(fa.Neu));
    }
  });
  // 0. Laitokset ovat norjassa määräisiä (Sámediggi = Sametinget); ihmisen tai laitoksen genetiivi + substantiivi = Sametingets budsjett
  const INST = /^(sámediggi|sámediggeráđđi|ráđđehus|stuorradiggi|dievasčoahkkin|departemeanta|beaivváš|gonagas)$/;
  toks.forEach((tok, i) => {
    if (!free(tok) || pos(tok) !== "N" || !INST.test(tok.ctx.lemma) || tok.ruleLock) return;
    const f = tok.ctx.f, m = /^(?:(i|til|fra|med) )?(\S+)$/.exec(cur(tok)), prev = toks[i - 1];
    if (!f || !m || has(tok, /^Pl/) && !has(tok, /^Sg/) || has(tok, /Ess$/) || prev && !stop(prev) && ["A", "Num", "Pron"].includes(pos(prev)) && !has(prev, /^Nom$/)) return;
    const d = fst(f["Sg+Def"]); if (!d) return;
    if (m[2].toLowerCase() === fst(f["Sg+Indef"]).toLowerCase() || m[2].toLowerCase() === fst(f["Pl+Def"]).toLowerCase()) set(tok, `${m[1] ? m[1] + " " : ""}${tok.ctx.lemma === "sámediggi" ? "Sametinget" : d}`);
  });
  toks.forEach((g, i) => {
    const n = toks[i + 1], f = g?.ctx?.f, nf = n?.ctx?.f;
    if (!free(g) || !free(n) || stop(g) || pos(g) !== "N" || pos(n) !== "N" || !(g.ctx.human || INST.test(g.ctx.lemma)) || !has(g, /Gen$/) || has(g, /Nom$/) || n.ruleLock || !nf?.["Sg+Indef"] || NOB_PO[low(n)] || n.moveBefore || g.swapPrev) return;
    const prev = toks[i - 1];
    if (g.ruleLock && !INST.test(g.ctx.lemma) || prev && !stop(prev) && ["A", "Num", "Pron"].includes(pos(prev)) && !has(prev, /^Nom$/) || hasPrep(cur(g)) || !f) return;
    const m = /^(?:(i|til|fra|med|som) )?(\S+)$/.exec(cur(n));
    if (!m || NOB_PO[low(toks[i + 2])] || pos(toks[i + 2]) === "Po" || /(sápmi|sápmelaš|sámi)$/.test(g.ctx.lemma)) return;
    // Sijallinen pääsana vain laitoksen tai sukulaisen perässä (muuten genetiivin näköinen sana voi olla objekti)
    if (m[1] && (i > start(i) && toks.slice(start(i), i).some((t) => pos(t) === "V")) && !INST.test(g.ctx.lemma) && !NOB_KIN.test(g.ctx.lemma)) return;
    const pl = has(n, /^Pl/) && !has(n, /^Sg/) || m[2].toLowerCase() === fst(nf["Pl+Def"]).toLowerCase() && !has(n, /^Sg/), d = g.ctx.lemma === "sámediggi" ? "Sametinget" : NOB_KIN.test(g.ctx.lemma) ? fst(f["Sg+Indef"]) : fst(f[has(g, /^Pl/) && !has(g, /^Sg/) ? "Pl+Def" : "Sg+Def"]), x = fst(nf[pl ? "Pl+Indef" : "Sg+Indef"]);
    if (!d || !x) return;
    set(g, `${m[1] ? m[1] + " " : ""}${/s$/.test(d) ? d + "’" : d + "s"}`); set(n, x);
  });
  // 1. Paikannimi: Norggas = i Norge, Romsii = til Tromsø, Suomas eret = fra Finland
  toks.forEach((tok, i) => {
    if (!free(tok) || tok.ruleLock || pos(tok) !== "N" || !/^\p{Lu}/u.test(tok.ctx.lemma || "") || hasPrep(cur(tok)) || !/^\p{Lu}/u.test(cur(tok))) return;
    const nx = toks[i + 1];
    // Rinnastuksessa prepositio kerran (i Norge og Sverige)
    const bp = /^(ja|dahje)$/.test(low(toks[i - 1])) ? toks[i - 2] : null;
    if (bp && !stop(bp) && /^(i|til|fra) \p{Lu}/u.test(cur(bp)) && pos(bp) === "N" && bp.ctx.lemma !== tok.ctx.lemma && tags(bp).join() === tags(tok).join()) return;
    if (has(tok, /^Sg\+Loc$/)) {
      const er = !stop(tok) && low(nx) === "eret" && free(nx), from = er || toks.slice(start(i), end(i) + 1).some((t) => /^(boahtit|vuolgit|fárret|eret)$/.test(t.ctx?.lemma || low(t)));
      set(tok, `${from ? "fra" : "i"} ${cur(tok)}`); if (er) set(nx, "");
    } else if (has(tok, /^Sg\+Ill$/)) set(tok, `til ${cur(tok)}`);
  });
  // 2. Määräinen subjekti: lauseen aloittava substantiivi + verbi tai relatiivilause (Biila mii lea olgun = bilen som er ute)
  toks.forEach((tok, i) => {
    if (!free(tok) || tok.ruleLock || pos(tok) !== "N" || stop(tok) || /^\p{Lu}/u.test(tok.ctx.lemma || "")) return;
    const f = tok.ctx.f, nx = toks[i + 1], s = start(i), pl = has(tok, /^Pl\+Nom$/) && !has(tok, /^Sg\+Nom$/);
    if (!f || !has(tok, /^(Sg|Pl)\+Nom$/) || !(i === s || SUBCL.test(low(toks[i - 1])) || i === s + 1 && toks[s].timeAdv)) return;
    if (!(pos(nx) === "V" || nx && /^(mii|mat|gii|geat)$/.test(low(nx))) || !pl && NOB_KIN.test(tok.ctx.lemma)) return;
    if (pl && /^(mii|mat|gii|geat)$/.test(low(nx))) return;  // monikko + relatiivilause: barnehager som
    // Rinnastus (beana ja rieban) ja määritelmä (X lea Y) epämääräisinä
    if (/^(ja|dahje)$/.test(low(toks[i - 1])) && (pos(toks[i - 2]) === "N" || toks[i - 2]?.name) || isLeat(nx) && !/^buohcci/.test(low(toks[i + 2])) && pos(toks[i + 2]) === "N" && has(toks[i + 2], /Nom$/) && (stop(toks[i + 2]) || i + 3 >= toks.length)) return;
    const c = cur(tok).toLowerCase(), d = fst(f[pl ? "Pl+Def" : "Sg+Def"]);
    if (d && ["Sg+Indef", "Pl+Indef"].some((k) => fst(f[k]).toLowerCase() === c)) set(tok, d);
  });
  // 3. Verbin prepositio
  toks.forEach((v, i) => {
    const g = pos(v) === "V" && NOB_GOV[v.ctx.lemma];
    if (!g || !free(v) || !g[1].test(cur(v))) return;
    for (let j = i + 1; j <= Math.min(i + 4, end(i)); j++) {
      const t = toks[j];
      if (pos(t) === "V" || /^(ahte|go|jus|ja|mii|maid|man)$/.test(low(t))) return;
      if (!free(t) || !has(t, new RegExp(g[0] + "$")) && !(pos(t) === "Pron" && g[0] === "Ill" && /^til /.test(cur(t)))) { if (["Adv", "A", "Num", "Pron", "Pcle"].includes(pos(t)) || t.ctx?.tags?.includes("Attr")) continue; return; }
      if (!["N", "Pron"].includes(pos(t)) || NOB_PO[low(toks[j + 1])] || ["Po", "N"].includes(pos(toks[j + 1])) && g[0] === "Acc") return;
      // Määritteen kanssa prepositio on jo lausekkeen alussa
      let a = j; while (a > i + 1 && !/^(til|i|fra|på) /.test(cur(toks[a])) && (pos(toks[a - 1]) === "A" || pos(toks[a - 1]) === "Num" || /^(dan|dán|dien|su|mu|du|min|eará)$/.test(low(toks[a - 1])))) a--;
      const x = cur(toks[a]).replace(/^(til|i|fra|på|hos) /, "");
      if (!x || !g[2] && x === cur(toks[a]) || g[0] === "Acc" && !g[2]) return;
      // Objektina määräinen: venter på bussen
      const of = t.ctx.f, o = cur(t).toLowerCase();
      if (g[0] === "Acc" && a === j && pos(t) === "N" && of && !NOB_KIN.test(t.ctx.lemma) && g[2] === "på" && o === fst(of["Sg+Indef"]).toLowerCase()) { set(t, `på ${fst(of["Sg+Def"]) || x}`); return; }
      set(toks[a], g[2] ? `${g[2]} ${x}` : x); return;
    }
  });
  // 4. Predikatiivin suku ja luku: Huset er fem år gammelt, buksene er blå
  toks.forEach((v, i) => {
    if (!(isLeat(v) || /^(orrut|šaddat)$/.test(v.ctx?.lemma || "") && pos(v) === "V")) return;
    const s = start(i), e = end(i), subj = toks.slice(s, i).filter((t) => t.name || ["N", "Pron"].includes(pos(t)) && has(t, /Nom$/)).pop();
    if (!subj || subj.name || pos(subj) !== "N" || /^\p{Lu}/u.test(subj.ctx.lemma || "") || NOB_KIN.test(subj.ctx.lemma) || !subj.ctx.f) return;
    if (toks.slice(s, i).some((t) => low(t) === "ja")) return;
    const a = toks.slice(i + 1, e + 1).findIndex((t) => pos(t) === "A" && has(t, /^(Sg|Pl)\+Nom$/) && !has(t, /(Comp|Superl)/) && !/^go$/.test(low(toks[toks.indexOf(t) + 1]))), adj = a >= 0 && toks[i + 1 + a], nx = adj && toks[i + 2 + a];
    // Perässä ajanilmaus (rabas árgabeivviid = åpent på hverdager; yötyö 10.12.) ei ole attribuutin pääsana
    const timeNx = nx && (/^(mánnodat|vuossárga|disdat|disttat|maŋŋebárga|gaskavahkku|duorastat|bearjadat|lávvordat|lávvardat|sotnabeaivi|árgabeaivi)$/.test(nx.ctx?.lemma || "") || /^árgabeivviid$/i.test(nx.clean || "")) && /iid$/i.test(nx.clean || "");
    if (!adj || !free(adj) || !stop(adj) && nx && !timeNx && ["N", "A"].includes(pos(nx)) || toks.slice(i + 1, i + 1 + a).some((t) => pos(t) === "V" || pos(t) === "N" && !has(t, /Gen$/))) return;
    const fa = adj.ctx.f, pl = has(subj, /^Pl\+Nom$/) && !has(subj, /^Sg\+Nom$/), c = cur(adj).toLowerCase();
    if (!fa || ![fst(fa.Pos), fst(fa.Pl), fst(fa.Neu)].map((x) => x.toLowerCase()).includes(c)) return;
    const x = pl ? fst(fa.Pl) : neut(subj.ctx.f) ? fst(fa.Neu) : fst(fa.Pos);
    if (x) set(adj, x);
  });
  // lea buocci(n) = er syk / sykt / syke
  toks.forEach((v, i) => {
    if (low(v) !== "buohcci" && low(v) !== "buohccit" || !free(v) || !/^syke?$/i.test(cur(v)) || !isLeat(toks[i - 1])) return;
    const sj = toks.slice(start(i), i - 1).filter((t) => pos(t) === "N" && has(t, /Nom$/)).pop();
    if (sj?.ctx.f) set(v, has(sj, /^Pl\+Nom$/) && !has(sj, /^Sg/) ? "syke" : neut(sj.ctx.f) ? "sykt" : "syk");
  });
  // 4b. Passiivi apuverbin jälkeen: galgá sihkkarastojuvvot = skal bli sikret, lea almmuhuvvon = er publisert
  toks.forEach((v, i) => {
    const m = pos(v) === "V" && free(v) && /^(?:å )?(blir|ble|bli) (\S.*)$/.exec(cur(v));
    if (!m || !/(juvvo|uvvo|vvon|vvot|llo)/.test(low(v)) || toks.slice(start(i), i).some((t, k) => /^(mii|mat|gii|geat|ahte|go)$/.test(low(t)) && toks.slice(start(i) + k + 1, i).every((x) => pos(x) !== "V"))) return;
    const p = toks.slice(Math.max(start(i), i - 4), i).filter((t) => pos(t) === "V" && !isNeg(t)).pop();
    if (!p) return;
    if (SME_MODAL.has(p.ctx.lemma) || /^(berret|soaitit|sáhttit|lávet)$/.test(p.ctx.lemma)) set(v, `bli ${m[2]}`);
    else if (isLeat(p)) { if (/^(har|hadde|er|var|)$/.test(cur(p))) { if (cur(p) === "") set(p, p.auxPast ? "var" : "er"); set(v, cur(p) === "har" || cur(p) === "hadde" ? `blitt ${m[2]}` : m[2]); } }
  });
  // 4c. Persoonamuoto, kun infinitiivin näköinen verbi on lauseen ainoa: Dan fertet dahkat = det må du gjøre
  toks.forEach((v, i) => {
    const s = start(i), m = pos(v) === "V" && free(v) && /^å (\S.*)$/.exec(cur(v));
    if (!m || i === s || toks.slice(s, i).some((t) => pos(t) === "V" || t.unknown) || !toks[i + 1]) return;
    const subj = toks.slice(s, i).some((t) => t.name || has(t, /Nom$/) && ["N", "Pron"].includes(pos(t)));
    const o = (v.opts || []).map((x) => /^(vi|du|de|dere) (\S.*)$/.exec(x)).find(Boolean);
    if (v.ctx.lemma === "fertet") { set(v, "må"); return; }
    if (o) set(v, subj ? o[2] : o[0]);
  });
  // 5. Apuverbi omalle paikalleen: Mun lean fargga ollen = jeg har snart nådd fram (ennen "jeg snart har nådd fram")
  toks.forEach((v, i) => {
    if (!isLeat(v) || !free(v) || cur(v) !== "" || isNeg(toks[i - 1])) return;
    const p = toks.slice(i + 1, end(i) + 1).find((t) => free(t) && /^(har|hadde) \S/.test(cur(t)));
    if (!p || toks.slice(i + 1, toks.indexOf(p)).some((t) => pos(t) === "V" && t !== p)) return;
    const [, aux, rest] = /^(har|hadde) (.*)$/.exec(cur(p)); set(v, aux); set(p, rest);
  });
  // 6. Objekti verbin jälkeen: ferte viesu čorget = må rydde hus, lea girjji čállán = har skrevet bok
  const moved = new Set();
  toks.forEach((v, i) => {
    if (pos(v) !== "V" || !free(v) || v.swapPrev || v.moveBefore || !cur(v) || isNeg(v) || !tagVals(v).some((x) => /^(Inf|PrfPrc)$/.test(x)) || /^(jeg|du|vi|de|dere) /.test(cur(v))) return;
    const s = start(i); let a = i;
    while (a > s && !stop(toks[a - 1])) {
      const t = toks[a - 1];
      if (t.swapPrev || t.moveBefore || t.fixed || hasPrep(cur(t))) break;
      const objN = pos(t) === "N" && has(t, /Acc$/) && !has(t, /Nom$/), objP = /^(dan|su|mu|du|sin|din|daid|dán)$/.test(low(t)) && pos(t) === "Pron", at = a < i && (has(t, /^Attr$/) && pos(t) === "A" || pos(t) === "Num" || /^(dan|dán|dien)$/.test(low(t)));
      if (a === i ? objN || objP : at) a--; else break;
    }
    if (a === i || a === s) return;
    const fin = toks[a - 1], aux = pos(fin) === "V" && !isNeg(fin) && (SME_MODAL.has(fin.ctx.lemma) || /^(har|hadde)$/.test(cur(fin)) || /(^| )(har|hadde)$/.test(cur(fin))) || /^(gal|dál|álo|ii|eat|eai|in|it|son|mun|don|mii|sii|dii)$/.test(low(fin)) && toks.slice(s, a).some((t) => pos(t) === "V" && SME_MODAL.has(t.ctx.lemma));
    if (!aux) return;
    v.moveBefore = i - a; moved.add(v);
  });
  // 7. Adverbi ensin: verbi ennen subjektia (dál mun lean = nå er jeg)
  // Kaksisanainen aikailmaus alussa (Mannan vahkku mun ledjen = Forrige uke var jeg; yötyö 10.12.)
  if (toks[0]?.timePhrase && toks[1]?.mweTail) {
    const sj = toks[2], v = toks[3];
    if (sj && v && !stop(sj) && (pos(sj) === "Pron" && has(sj, /^Nom$/) || pos(sj) === "N" && has(sj, /^(Sg|Pl)\+Nom$/) || sj.name) && pos(v) === "V" && !isNeg(v) && cur(v) && !v.moveBefore && !v.swapPrev) v.moveBefore = 1;
  }
  toks.forEach((tok, i) => {
    const sj = toks[i + 1], v = toks[i + 2];
    if (!(i === 0 || /[.!?]/.test(toks[i - 1].punct || "")) || pos(tok) !== "Adv" && !tok.timeAdv || stop(tok) || NOB_V2SKIP.test(low(tok)) || tok.unknown || !cur(tok) || !sj || stop(sj) || !v || v.moveBefore || v.swapPrev || sj.swapPrev) return;
    if (!(pos(sj) === "Pron" && has(sj, /^Nom$/) || pos(sj) === "N" && has(sj, /^(Sg|Pl)\+Nom$/) && !has(sj, /Gen$/) || sj.name) || pos(v) !== "V" || isNeg(v) || !cur(v) || v.fixed || / /.test(cur(v)) && /^(har|hadde) /.test(cur(v))) return;
    v.moveBefore = 1;
  });
  for (const t of toks) {
    if (!free(t)) continue;
    if (/(^| )jenten( |$)/i.test(cur(t))) set(t, cur(t).replace(/enten( |$)/i, "enta$1"));
  }
  // lea divron = har blitt dyrere (ei "er bli dyrere")
  toks.forEach((v, i) => {
    const l = toks[i - 1];
    if (pos(v) === "V" && free(v) && /^bli /.test(cur(v)) && isLeat(l) && free(l) && /^(er|var)$/.test(cur(l))) { set(l, cur(l) === "er" ? "har" : "hadde"); set(v, cur(v).replace(/^bli /, "blitt ")); }
  });
}
// Norjan sanaliitot (käyttäjä 2026-12-02: sanaparit olivat sanasta sanaan): suku ja luku substantiivin omista muodoista
// (Norsk ordbank: määräinen -et = neutri). Vain varmat tapaukset; vierekkäiset sanat ilman välimerkkiä.
const NOB_DET = wordMap({ dat: ["den", "det", "de"], dan: ["den", "det", "de"], dain: ["den", "det", "de"], diet: ["den", "det", "de"], dien: ["den", "det", "de"],
  "dát": ["denne", "dette", "disse"], "dán": ["denne", "dette", "disse"], "dáid": ["denne", "dette", "disse"] });
const NOB_PO = wordMap({ duohken: "bak", "duohkái": "bak", alde: "på", ala: "på", lahka: "nær", "maŋŋá": "etter", vuolde: "under", luhtte: "hos", haga: "uten",
  // Yksiselitteiset lisää (sanakirjan norjankieliset esimerkit, 2026-12-02); mielde ja ovddas pois: vastine vaihtelee
  birra: "om", "čađa": "gjennom", "vuollái": "under", vuollai: "under", gaskkas: "mellom", gaskka: "mellom", "maŋis": "etter", "maŋŋái": "etter", "maŋŋel": "etter",
  dihte: "på grunn av", dihtii: "på grunn av", "rastá": "over", duoge: "bak", duogi: "bak", nalde: "på", guoras: "ved siden av", "bálddas": "ved siden av", "báldda": "ved siden av",
  "bajábealde": "over", "vuostá": "mot", lusa: "til", ovdal: "før",
  // 09.12.: sisa = inn i, siste = inne i, olggos = ut av, vuolábeallái = nedenfor, bajábeallái = ovenfor (sanakirjan esimerkit)
  sisa: "inn i", siste: "inne i", "vuolábealde": "nedenfor", "bajábeallái": "over", "vuolábeallái": "nedenfor" });
// birra paikasta tai ajasta = rundt (gietti birra = rundt vollen, jándora birra = døgnet rundt), muuten aihe = om
const NOB_RUNDT = new Set(["gieddi", "jándor", "viessu", "goahti", "lávvu", "beavdi", "jávri", "dolla", "čeabet", "máilbmi", "stohpu", "sullo", "várri"]);
const NOB_PO_OBJ = wordMap({ mu: "meg", du: "deg", su: "ham/henne", min: "oss", din: "dere", sin: "dem", munno: "oss", dudno: "dere", sudno: "dem" });
const NOB_QWORD = new Set(["gos", "gosa", "gii", "goas", "manne", "mo", "ollugo"]);
function sentNobPhrases(toks) {
  if (settings.ocrFrom !== "sme" || settings.lang !== "nob" || ocrTo() !== "nob") return;
  const low = (t) => (t?.clean || "").toLowerCase(), stop = (t) => /[,.;:!?]/.test(t?.punct || "");
  const first = (x) => String(x || "").split(/ \/ |\//)[0];
  const free = (t) => t && !t.fixed && !t.mweTail && !t.unknown && !t.name;
  const cur = (t) => String(t?.opts?.[t.choice || 0] ?? "");
  const set = (t, text) => { if (!text || t.fixed) return; t.opts = [...new Set([text, ...(t.opts || [])])]; t.choice = 0; t.ruleLock = true; };
  const POSS = wordMap({ mu: ["min", "mitt", "mine"], du: ["din", "ditt", "dine"], su: ["hans/hennes", "hans/hennes", "hans/hennes"], min: ["vår", "vårt", "våre"],
    din: ["deres", "deres", "deres"], sin: ["deres", "deres", "deres"], munno: ["vår", "vårt", "våre"], dudno: ["deres", "deres", "deres"], sudno: ["deres", "deres", "deres"] });
  const tags = (t) => t?.ctx?.tags || [];
  // Substantiivin norjan muodot, jos nykyinen käännös on juuri niiden sana: { pre (i, til…), pl, neut, f }
  const noun = (t) => {
    const f = t?.ctx?.f;
    if (!free(t) || t.ctx?.pos !== "N" || !f?.["Sg+Indef"] || !f["Sg+Def"]) return null;
    const ws = cur(t).split(" "), last = ws.pop().toLowerCase();
    if (ws.length > 1 || !["Sg+Indef", "Sg+Def", "Pl+Indef", "Pl+Def"].some((k) => String(f[k] || "").toLowerCase().split(/ \/ |\//).includes(last))
      && !first(f["Sg+Def"]).toLowerCase().startsWith(last.replace(/s$/, ""))) return null;
    const pl = tags(t).some((x) => x.startsWith("Pl")) && !tags(t).some((x) => x.startsWith("Sg"));
    return { pre: ws[0] || "", pl, neut: /et$/.test(first(f["Sg+Def"])), f };
  };
  toks.forEach((tok, i) => {
    const nx = toks[i + 1], prev = toks[i - 1], w = low(tok), w2 = low(nx);
    if (!nx || !free(tok) || stop(tok)) return;
    // Mitä kello on: ollugo / galle diibmu lea = hva er klokka
    if (/^(ollugo|galle|gallego)$/.test(w) && w2 === "diibmu" && low(toks[i + 2]) === "lea" && !stop(nx)) {
      set(tok, "hva"); set(nx, "klokka"); toks[i + 2].swapPrev = true; return;
    }
    if (w === "ollugo" && w2 === "máksá") { set(nx, "koster det"); return; }
    // dán jagi = i år; kiinteät ilmaukset (dan botta, dán lágan) jäävät ennalleen
    if (w === "dán" && w2 === "jagi") { set(tok, "i"); set(nx, "år"); return; }
    if (NOB_DET[w] && /^(botta|lágan|lágáš|láhkai|sadjái|lassin)$/.test(w2)) return;
    if (POSS[w] && w2 === "dihte") { set(tok, `for ${POSS[w][0]}`); set(nx, "skyld"); return; }
    if (w === "giitu" && /^ollu$/.test(w2)) { set(tok, "tusen"); set(nx, "takk"); return; }
    // Kysymyssana + persoonapronomini + verbi: verbi toiseksi (gos don leat = hvor er du)
    if (i === 0 && (NOB_QWORD.has(w) || (w === "maid" && (tok.opts || []).includes("hva"))) && nx.ctx?.pos === "Pron" && tags(nx).includes("Nom") && toks[i + 2]?.ctx?.pos === "V" && !stop(nx) && !toks[i + 2].swapPrev) { if (w === "maid") set(tok, "hva"); toks[i + 2].swapPrev = true; return; }
    // Kysymyssana + substantiivisubjekti + verbi: verbi toiseksi ja substantiivi määräisenä (Goas busse vuolgá? = Når drar bussen?; yötyö 10.12.)
    if (i === 0 && NOB_QWORD.has(w) && w !== "gii" && toks[i + 2]?.ctx?.pos === "V" && !toks[i + 2].swapPrev && !stop(nx) && /\?/.test(toks[toks.length - 1]?.punct || "")) {
      const sn = noun(nx);
      const v3 = [...(toks[i + 2].ctx.tagOf?.values() || [])].some((x) => /\+(Sg3|Pl3)$/.test(x));  // verbi sopii subjektiin: busse (myös Gen/Acc) vuolgá
      if (sn && tags(nx).some((x) => /^(Sg|Pl)\+Nom$/.test(x)) && (v3 || !tags(nx).some((x) => /(Gen|Acc)$/.test(x))) && !sn.pre && !/^(eadni|áhčči|áhkku|áddjá|ehki|eanu)$/.test(nx.ctx?.lemma || "")) { set(nx, first(sn.f[sn.pl ? "Pl+Def" : "Sg+Def"])); toks[i + 2].swapPrev = true; return; }
    }
    // Gos lea + substantiivi? = Hvor er doen? (määräinen; ei "Hvor er det do"; yötyö 10.12.)
    if (i === 0 && /^(gos|gosa)$/.test(w) && /^(lea|leat)$/.test(w2) && toks.length === 3 && (toks[2].ctx?.pos === "N" || toks[2].name) && /\?/.test(toks[2].punct || "") && !toks[2].fixed && !nx.fixed) {
      if (toks[2].name || /^\p{Lu}/u.test(toks[2].clean || "")) { set(nx, "er"); return; }  // Gos lea Kárášjohka? = Hvor er Karasjok?
      const pl = tags(toks[2]).includes("Pl+Nom") && !tags(toks[2]).includes("Sg+Nom"), sn = noun(toks[2]);
      const d = sn && first(sn.f?.[pl ? "Pl+Def" : "Sg+Def"])?.replace(/^(\p{L}*[aeiouyæøå])-(en|et|a)$/u, "$1$2");  // do-en = doen
      if (d && (pl || tags(toks[2]).includes("Sg+Nom"))) { set(nx, "er"); set(toks[2], d); return; }
    }
    // Kysymyssana + omistajapronomini + substantiivi + verbi: verbi toiseksi (Gos du biila lea? = Hvor er bilen din?; yötyö 10.12.)
    if (i === 0 && NOB_QWORD.has(w) && w !== "gii" && /^(mu|du|su|min|din|sin|mun|dun|sun)$/.test(w2) && nx.ctx?.pos === "Pron" && toks[i + 2]?.ctx?.pos === "N" && toks[i + 3]?.ctx?.pos === "V" && i + 3 === toks.length - 1
      && !toks[i + 3].swapPrev && !toks[i + 3].moveBefore && !toks.slice(0, i + 3).some(stop) && /\?/.test(toks[i + 3].punct || "") && /^(er|var|ligger|står|bor|finnes)$/.test(cur(toks[i + 3]))) { toks[i + 3].moveBefore = 2; return; }
    // Kysyvä verbi + sama persoonapronomini: Boađátgo don = Kommer du (pronomini vain kerran)
    if (tok.ctx?.pos === "V" && /go$/.test(w) && nx.ctx?.pos === "Pron" && tags(nx).includes("Nom")) {
      const m = /^(jeg|du|vi|dere|de|han\/hun)\s+(\S.*)$/.exec(cur(tok));
      if (m && (m[1] === cur(nx).toLowerCase() || (m[1] === "han/hun" && /^(han|hun|han\/hun)$/.test(cur(nx).toLowerCase())))) set(tok, m[2]);
      return;
    }
    // Käskymuodon huutomerkki vain lauseen lopussa (Kom hit, ei "Kom! Hit")
    if (tok.ctx?.pos === "V" && /^\p{L}+!$/u.test(cur(tok))) { set(tok, cur(tok).slice(0, -1)); return; }
    // Persoonapronomini + postpositio: su luhtte = hos ham/henne
    if (NOB_PO_OBJ[w] && NOB_PO[w2] && free(nx)) { set(tok, NOB_PO_OBJ[w]);
      // su birra: paikka (rundt ham), puhumisen ja ajattelun verbin kanssa aihe (om ham)
      const talk = toks.some((x) => ["hupmat", "muitalit", "jurddašit", "diehtit", "čállit", "lohkat", "gullat", "gažadit", "hállat"].includes(x.ctx?.lemma));
      set(nx, w2 === "birra" && !talk ? "rundt" : NOB_PO[w2]); nx.swapPrev = true; return; }
    // Substantiivin genetiivi + postpositio: viesu duohken = bak huset (ei määritettä edellä: se jäisi väärään paikkaan)
    const self = noun(tok);
    if (self && NOB_PO[w2] && free(nx) && tags(tok).some((x) => /Gen$/.test(x)) && !tok.ruleLock
      && !(prev && !stop(prev) && (["A", "Pron", "N", "Num"].includes(prev.ctx?.pos) || low(prev) === "ja"))) {
      // gaskkas vain monikosta (muoraid gaskkas = mellom trærne), birra: aihe tai paikka
      if (/^gaskka/.test(w2) && !self.pl) return;
      set(tok, first(self.f[self.pl ? "Pl+Def" : "Sg+Def"])); set(nx, w2 === "birra" && NOB_RUNDT.has(tok.ctx?.lemma) ? "rundt" : NOB_PO[w2]); nx.swapPrev = true; return;
    }
    const n = noun(nx);
    if (!n || nx.ruleLock) return;
    const g = n.pl ? 2 : n.neut ? 1 : 0, plNom = tags(nx).includes("Pl+Nom");
    // Määräsanat: olu / ollu / buot / eanaš + monikko, juohke + yksikkö, moadde + (yksikön genetiivi) monikko
    if (plNom && /^(olu|ollu)$/.test(w)) { set(tok, "mange"); return; }
    if (plNom && w === "buot") { set(tok, "alle"); return; }
    if (plNom && w === "eanaš") { set(tok, "de fleste"); return; }
    if (w === "juohke" && !n.pl && !n.pre) { set(tok, n.neut ? "hvert" : "hver"); set(nx, first(n.f["Sg+Indef"])); return; }
    if (w === "moadde" && !n.pre && n.f["Pl+Indef"]) { set(nx, first(n.f["Pl+Indef"])); return; }
    // Osoittava pronomini + substantiivi: dát girji = denne boken, dán viesus = i dette huset
    const po = toks[i + 2];
    if (NOB_DET[w] && !stop(nx) && po && (po.ctx?.pos === "Po" || NOB_PO[low(po)])) return;  // dan beavddi ala: "den pöydälle" vai "sille pöydälle"
    if (NOB_DET[w] && n.f[n.pl ? "Pl+Def" : "Sg+Def"] && tok.ctx?.pos === "Pron") {
      set(tok, [n.pre, NOB_DET[w][g]].filter(Boolean).join(" ")); set(nx, first(n.f[n.pl ? "Pl+Def" : "Sg+Def"])); return;
    }
    // sámi substantiivin edellä = samisk(e)
    if (w === "sámi") { set(tok, n.pre ? `${n.pre} ${["den", "det", "de"][g]} samiske` : n.pl ? "samiske" : "samisk"); if (n.pre) set(nx, first(n.f[n.pl ? "Pl+Def" : "Sg+Def"])); return; }
    if (w === "vuosttaš" && !n.pre) { set(tok, "første"); return; }
    // Attribuuttiadjektiivi + neutri yksikkö: stuorra viessu = stort hus
    const fa = tok.ctx?.f;
    if (tok.ctx?.pos === "A" && (tags(tok).includes("Attr") || tags(tok).includes("Sg+Nom") && !stop(tok)) && !n.pl && n.neut && !n.pre && fa?.Neu && tags(nx).includes("Sg+Nom")
      && cur(tok).toLowerCase() === first(fa.Pos).toLowerCase() && !(prev && !stop(prev) && prev.ctx?.pos === "Pron")) set(tok, first(fa.Neu));
  });
  // Omistuspronomini + sijamuoto: min gillii = til språket vårt, du beatnagiin = i hundene dine
  // GiellaLT-norjan jäsentimellä löydetyt suku- ja lukuristiriidat (2026-12-02)
  toks.forEach((tok, i) => {
    const nx = toks[i + 1], prev = toks[i - 1], w = low(tok), n0 = noun(tok);
    // čalmmit = øyne, ei øyer (saaret)
    if (free(tok) && tok.ctx?.lemma === "čalbmi" && /(^| )øye(r|ne)$/i.test(cur(tok))) set(tok, cur(tok).replace(/øyer$/, "øyne").replace(/øyene$/, "øynene").replace(/Øyer$/, "Øyne").replace(/Øyene$/, "Øynene"));
    // Kuukauden päivä: njukčamánu viđat beaivi = femte mars; kuukaudella ei määräistä genetiiviä (septemberens)
    const month = /^(januar|februar|mars|april|mai|juni|juli|august|september|oktober|november|desember)ens$/i.exec(cur(tok));
    if (month && free(tok)) {
      if (nx?.ctx?.pos === "A" && !stop(tok) && /^beaiv/.test(low(toks[i + 2])) && free(toks[i + 2]) && !stop(nx)) { set(toks[i + 2], month[1].toLowerCase()); tok.opts = [...new Set(["", ...tok.opts])]; tok.choice = 0; tok.ruleLock = true; }
      else set(tok, month[1].toLowerCase());
      return;
    }
    // Genetiivin näköinen objekti (gávdnen buori saji, verbi edellä, ei pääsanaa perässä): ei norjan -s-muotoa
    if (n0 && !n0.pre && !tok.ruleLock && tags(tok).some((x) => /Acc$/.test(x)) && /s$/.test(cur(tok)) && cur(tok).toLowerCase() === first(n0.f[n0.pl ? "Pl+Def" : "Sg+Def"]).toLowerCase() + "s"
      && (stop(tok) || !nx || ["V", "Adv", "CC", "CS"].includes(nx.ctx?.pos))) {
      let v = null;
      for (let j = i - 1; j >= 0 && j >= i - 4 && !stop(toks[j]); j--) if (toks[j].ctx?.pos === "V") { v = toks[j]; break; }
      const adj = prev && !stop(prev) && prev.ctx?.pos === "A";
      if (v && !SME_LEAT.has(v.ctx?.lemma)) set(tok, first(n0.f[(n0.pl ? "Pl+" : "Sg+") + (adj ? "Indef" : "Def")]));
    }
    if (!nx || !free(tok) || stop(tok)) return;
    const n = noun(nx);
    if (!n || n.pre) return;
    // máŋga ja luvut 2– + yksikön genetiivi = norjan monikko (máŋga beaivvi = mange dager)
    const many = /^(máŋga|máŋgga|guokte|golbma|njeallje|vihtta|guhtta|čieža|gávcci|ovcci|logi|moadde|galle)$/.test(w) && /^(mange|hvor mange|flere|to|tre|fire|fem|seks|sju|syv|åtte|ni|ti|et par|noen)$/i.test(cur(tok));
    if (many && n.f["Pl+Indef"] && !nx.ruleLock && tags(nx).some((x) => /^Sg\+(Gen|Acc)$/.test(x))) { set(nx, first(n.f["Pl+Indef"])); return; }
    // okta + neutri = et
    if (/^(okta|ovtta)$/.test(w) && /^en$/i.test(cur(tok)) && n.neut && !n.pl && cur(nx).toLowerCase() === first(n.f["Sg+Indef"]).toLowerCase()) { set(tok, "et"); return; }
    // Attribuuttiadjektiivi + monikon epämääräinen: alit čalmmit = blå øyne, smávva = små
    const fa = tok.ctx?.f, plu = fa && first(fa.Pl || fa.Plu || fa.Plur);
    if (plu && tok.ctx?.pos === "A" && n.pl && cur(tok).toLowerCase() === first(fa.Pos).toLowerCase()) set(tok, plu);
    // Attribuuttiadjektiivi + neutri yksikkö objektina: et langt reingjerde, godt språkøre (nominatiivi jo edellä)
    if (tok.ctx?.pos === "A" && tags(tok).includes("Attr") && !n.pl && n.neut && fa?.Neu && cur(tok).toLowerCase() === first(fa.Pos).toLowerCase()
      && cur(nx).toLowerCase() === first(n.f["Sg+Indef"]).toLowerCase() && !(prev && !stop(prev) && prev.ctx?.pos === "Pron")) {
      // Luvun (2–) jälkeen monikko: tre voksne barn, ei voksent
      const num = prev && !stop(prev) && prev.ctx?.pos === "Num" && !/^(okta|ovtta)$/.test(low(prev));
      if (!num) set(tok, first(fa.Neu)); else if (plu) set(tok, plu);
    }
  });
  // Ilmansuunnalla ei ole norjassa genetiiviä (nuortti ja oarjji gaskkas: øst og vest, ei "vests")
  for (const tok of toks) if (free(tok) && /^(nord|sør|øst|vest|aust)s$/i.test(cur(tok))) set(tok, cur(tok).slice(0, -1).replace(/^aust$/, "øst"));
  toks.forEach((tok, i) => {
    const nx = toks[i + 1], p = POSS[low(tok)], n = p && free(tok) && !stop(tok) && noun(nx);
    if (!n || !n.pre || nx.ruleLock) return;
    const def = cur(nx).split(" ").pop().toLowerCase(), pl = String(n.f["Pl+Def"] || "").toLowerCase().split(/ \/ |\//).includes(def);
    if (!pl && !String(n.f["Sg+Def"]).toLowerCase().split(/ \/ |\//).includes(def)) return;
    tok.opts = [...new Set(["", ...(tok.opts || [])])]; tok.choice = 0; tok.ruleLock = true;
    set(nx, `${cur(nx)} ${p[pl ? 2 : n.neut ? 1 : 0]}`);
  });
  // Omistaja + adjektiivi + substantiivi: possessiivi eteen (mu buoremus ustit = min beste venn, ei "meg beste venn";
  // yötyö 10.12.). Vain kun omistajasana on vielä pronominin objektimuoto (meg, deg …) tai tyhjä
  toks.forEach((tok, i) => {
    const p = POSS[low(tok)], a = toks[i + 1], n = p && free(tok) && !stop(tok) && a && !stop(a) && a.ctx?.pos === "A" && noun(toks[i + 2]);
    if (!n || !/^(meg|deg|ham|henne|ham\/henne|oss|dere|dem|seg|)$/i.test(cur(tok))) return;
    const f = p[n.pl ? 2 : n.neut ? 1 : 0];
    set(tok, /^\p{Lu}/u.test(tok.clean || "") ? capitalize(f) : f);
  });
}
// Vakiintuneet ilmaukset lauseyhteyden jälkeen (ruleLock: uudelleenjärjestys ei kumoa):
// adjektiivi + mielas = mieliala (Nieida lea buori mielas dál, muhto bárdni lea velgo heajos mielas = Tyttö on hyvällä
// tuulella nyt, mutta poika on vieläkin huonolla tuulella / Jenta er i godt humør …, sanakirjan esimerkkilause), ei
// postpositio "mielestä" (mu mielas = minun mielestäni). Adjektiivi attribuuttina tai genetiivissä (buori = buorre Sg+Gen)
const SENT_MIELAS_PRON = wordMap({ mu: ["minun", "ni"], du: ["sinun", "si"], su: ["hänen", "än"], min: ["meidän", "mme"], din: ["teidän", "nne"],
  sin: ["heidän", "än"], munno: ["meidän", "mme"], dudno: ["teidän", "nne"], sudno: ["heidän", "än"] });
// Kaksi- ja kolmisanaiset adverbit, konjunktiot ja ilmaukset käyttöliittymän kielellä (pronominit taipuvat: mii nu / man nu, ei mukana)
let sentMweCache = null;
function sentMweMap() {
  const col = LANGUAGES[settings.lang]?.col;
  if (sentMweCache?.col === col && sentMweCache.db === db) return sentMweCache.map;
  const map = new Map();
  if (col) for (const r of all(`SELECT sme_lemma AS l, ${col} AS t FROM dictionary WHERE ${col} <> '' AND pos IN ('Adv', 'CS', 'A', 'MWE')
      AND instr(sme_lemma, ' ') > 0 AND length(sme_lemma) - length(replace(sme_lemma, ' ', '')) <= 2 ORDER BY pos = 'MWE', id`)) {
    const k = r.l.toLowerCase();
    if (!map.has(k)) map.set(k, splitList(r.t).map((x) => x.replace(/\s*\([^)]*\)/g, "").trim()).filter(Boolean));
  }
  sentMweCache = { col, db, map };
  return map;
}
// Päiväys: geassemánu 18. beaivvi = 18. kesäkuuta / 18. juni / June 18 (yötyö 09.12.: ennen "kesäkuussa 18. Päivää");
// järjestysluvun piste ei pääty virkettä
const SME_MONTHS = ["ođđajagemánnu", "guovvamánnu", "njukčamánnu", "cuoŋománnu", "miessemánnu", "geassemánnu", "suoidnemánnu", "borgemánnu", "čakčamánnu", "golggotmánnu", "skábmamánnu", "juovlamánnu"];
const DATE_MONTHS = {
  fin: ["tammikuuta", "helmikuuta", "maaliskuuta", "huhtikuuta", "toukokuuta", "kesäkuuta", "heinäkuuta", "elokuuta", "syyskuuta", "lokakuuta", "marraskuuta", "joulukuuta"],
  nob: ["januar", "februar", "mars", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "desember"],
  eng: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] };
function sentDates(toks) {
  const L = settings.lang, names = DATE_MONTHS[L];
  if (!names || settings.ocrFrom !== "sme") return;
  toks.forEach((tok, i) => {
    const n = toks[i + 1], d = toks[i + 2];
    if (!n || !d || tok.fixed || n.fixed || d.fixed) return;
    const m = SME_MONTHS.indexOf(tok.ctx?.lemma || tok.lemma || "");
    if (m < 0 || !/^\d{1,2}$/.test(n.clean || "") || (n.punct || "") !== "." || !/^beaivi$/.test(d.ctx?.lemma || d.lemma || (d.clean || "").toLowerCase()) || /[,.;:!?]/.test(tok.punct || "")) return;
    const day = n.clean, prevV = toks[i - 1]?.ctx?.pos === "V" && !SME_LEAT.has(toks[i - 1].ctx?.lemma);
    const txt = L === "eng" ? (prevV ? "on " : "") + names[m] + " " + day : day + "\uE003 " + names[m];
    tok.opts = [txt, ...(tok.opts || [])]; tok.choice = 0; tok.fixed = { trans: txt, keep: false, word: tok.clean }; tok.unknown = false;
    for (const x of [n, d]) { x.mweTail = true; x.unknown = false; x.fixed = { trans: "", keep: true, word: "" }; x.opts = ["", ...(x.opts || [])]; x.choice = 0; }
    n.punct = "";
  });
}
// Aikaväli: viikonpäivä tai kuukausi paikallissijassa + seuraavana illatiivissa = mistä mihin (mánnodagas bearjadahkii =
// maanantaista perjantaihin / fra mandag til fredag / from Monday to Friday; ennen maanantaissa, i mandagen; yötyö 10.12.)
const SME_DAYS = ["mánnodat", "vuossárga", "disdat", "disttat", "maŋŋebárga", "gaskavahkku", "duorastat", "bearjadat", "lávvordat", "lávvardat", "sotnabeaivi"];
function sentTimeSpan(toks) {
  if (settings.ocrFrom !== "sme" || !["fin", "nob", "eng"].includes(settings.lang)) return;
  const isT = (t) => SME_DAYS.includes(t?.ctx?.lemma || "") || SME_MONTHS.includes(t?.ctx?.lemma || "");
  const has = (t, re) => (t?.ctx?.tags || []).some((x) => re.test(x));
  toks.forEach((a, i) => {
    const b = toks[i + 1];
    if (!isT(a) || !isT(b) || a.fixed || b.fixed || a.userChoice || b.userChoice || /[,.;:!?]/.test(a.punct || "")) return;
    if (!has(a, /(^|\+)Sg\+Loc$/) || !has(b, /(^|\+)Sg\+Ill$/)) return;
    const bare = (t) => (t.opts || []).find((o) => o && !/\s/.test(o)) || "";
    let fa = null, fb = null;
    if (settings.lang === "fin") fa = (a.opts || []).find((o) => /(sta|stä)$/.test(o));
    else if (settings.lang === "nob") { const x = bare(a), y = bare(b); if (x && y) { fa = "fra " + x; fb = "til " + y; } }
    else { const x = bare(a), y = bare(b); if (x && y && !/^\[/.test(x + y)) { fa = "from " + x; fb = "to " + y; } }
    if (fa) { a.opts = [fa, ...(a.opts || []).filter((o) => o !== fa)]; a.choice = 0; }
    if (fb) { b.opts = [fb, ...(b.opts || []).filter((o) => o !== fb)]; b.choice = 0; }
  });
}
// Englanniksi paikannimen vaihtoehdoista paikannimitaulukon nimi ensin (Romssas = in Tromsø, ei Troms: sanakirjassa
// "Troms, Tromsø", paikannimissä Romsa = Tromsø kaupunki; yötyö 09.12.)
function sentPlacePick(toks) {
  if (settings.ocrFrom !== "sme" || settings.lang !== "eng") return;
  for (const tok of toks) {
    const lem = tok.ctx?.lemma || tok.lemma || tok.clean || "";
    if (!/^\p{Lu}/u.test(lem) || (tok.opts || []).length < 2 || tok.choice || tok.fixed) continue;
    let nob = null; try { nob = all("SELECT nob FROM placenames WHERE sme = ? AND nob <> '' LIMIT 1", [lem])[0]?.nob; } catch (e) { /* vanha aineisto */ }
    const k = nob ? tok.opts.indexOf(nob) : -1;
    if (k > 0) tok.opts = [nob, ...tok.opts.filter((o, j) => j !== k)];
  }
}
// Liittomuodon ikkuna ei ylitä lauserajaa (Go mun ledjen mánná, mun orron = Kun olin lapsi, asuin; ei "ledjen … orron"
// pluskvamperfektiksi pilkun yli; yötyö 10.12.). Välimerkki on sen sanan punct-kentässä, jonka perässä se on.
function clauseNext(toks, i, n = 3) { const r = []; for (let k = i + 1; k < toks.length && k <= i + n; k++) { if (/[,.;:!?]/.test(toks[k - 1].punct || "")) break; r.push(toks[k]); } return r; }
function clausePrev(toks, i, n = 3) { const r = []; for (let k = i - 1; k >= 0 && k >= i - n; k--) { if (/[,.;:!?]/.test(toks[k].punct || "")) break; r.unshift(toks[k]); } return r; }

function sentIdioms(toks) {
  if (settings.ocrFrom !== "sme" || !["fin", "nob"].includes(settings.lang) || ocrTo() !== settings.lang) return;
  const set = (tok, text) => { if (tok.fixed) return; tok.opts = [...new Set([text, ...(tok.opts || [])])]; tok.choice = 0; tok.ruleLock = true; };
  // Kielteinen käsky (Ále mana! = Älä mene! / Ikke gå!), yksinään Bures! = Hei!, suomeksi mannan + aikasana = viime + adverbiaali
  // (Mannan vahku = Viime viikolla, mannan lávvardaga = viime lauantaina; yötyö 09.12.)
  const fi = settings.lang === "fin", words = toks.filter((x) => x.clean);
  const FI_LAST = { idja: "yönä", jahki: "vuonna", vahkku: "viikolla", "mánnu": "kuussa", geasse: "kesänä", "dálvi": "talvena", "čakča": "syksynä", "giđđa": "keväänä", ija: "yönä", eahket: "iltana",
    "vuossárga": "maanantaina", "maŋŋebárga": "tiistaina", gaskavahkku: "keskiviikkona", duorastat: "torstaina", bearjadat: "perjantaina", "lávvardat": "lauantaina", "lávvordat": "lauantaina", sotnabeaivi: "sunnuntaina", vahkkoloahppa: "viikonloppuna" };
  toks.forEach((tok, i) => {
    const w = (tok.clean || "").toLowerCase(), nx = toks[i + 1];
    // Suomi monikko/duaali: allet/alli guoskka = älkää koskeko (Imprt+Pl2 -kaa/-kää -> -ko/-kö, Voikko: kielteinen imperatiivi; yötyö 10.12.)
    if (fi && /^(alli|allet)$/.test(w) && nx?.ctx?.pos === "V" && !nx.fixed && !/[,.;:!?]/.test(tok.punct || "")) {
      let fv = null; try { fv = all("SELECT finnish_translation AS t FROM dictionary WHERE sme_lemma = ? AND pos = 'V' AND finnish_translation <> '' ORDER BY freq DESC LIMIT 1", [nx.ctx.lemma || ""])[0]?.t; } catch (e) { /* vanha aineisto */ }
      fv = fv && splitList(fv).map((x) => x.replace(/\s*\(.*\)$/, "").replace(/\s+(jotakin|jotain|jostakin|johonkin|jollekin|jonkun|jonkin|jossakin|jollakin|joltakin)$/, "").trim()).find((x) => x && !/\s/.test(x));
      const ff = fv && translationForms("fin", fv, "V");
      const v = String(ff?.["Imprt+Pl2"] || "").split(" / ")[0].replace(/kaa$/, "ko").replace(/kää$/, "kö");
      if (/k[oö]$/.test(v)) { tok.unknown = false; set(tok, /^\p{Lu}/u.test(tok.clean || "") ? "Älkää" : "älkää"); set(nx, v); nx.ruleLock = true; tok.ruleLock = true; return; }
    }
    if (/^(ále|ale|alli|allet)$/.test(w) && nx?.clean && !/[,.;:!?]/.test(tok.punct || "") && (fi ? /^á?le$/.test(w) : true)) {
      tok.unknown = false; set(tok, fi ? "älä" : "ikke");
      // Norjaksi verbi käskymuotoon sanakirjan infinitiivistä (Ale mana = Ikke gå, Ale bala = Ikke frykt), ei "Går ikke"
      if (!fi && nx.ctx?.pos === "V" && !nx.fixed) {
        let inf = null; try { inf = all("SELECT nob_translation AS t FROM dictionary WHERE sme_lemma = ? AND pos = 'V' AND nob_translation <> '' ORDER BY freq DESC LIMIT 1", [nx.ctx.lemma || nx.lemma || ""])[0]?.t; } catch (e) { /* ei saraketta */ }
        // Ensimmäinen yksisanainen merkitys (guoskat: komme bort i, berøre -> Ale guoskka = Ikke berør, ei "Gjelder ikke"; yötyö 10.12.)
        inf = inf && splitList(inf).map((x) => x.replace(/^å /, "").replace(/\s*\(.*\)$/, "").trim()).find((x) => x && !/\s/.test(x));
        if (inf && !/\s/.test(inf)) { set(nx, /[^aeiouyæøå]e$/.test(inf) && !/([^aeiouyæøålnr])[lnr]e$/.test(inf) && inf.length > 3 ? inf.slice(0, -1) : inf); nx.ruleLock = true; tok.ruleLock = true; tok.negImp = true; }
      }
      return;
    }
    if (w === "bures" && words.length === 1) { set(tok, "hei"); return; }
    // Viikonpäivä monikon akkusatiivissa ajanilmauksena = -isin / på -er (sotnabeivviid = sunnuntaisin, på søndager;
    // árgabeivviid = arkisin; ennen "sunnuntaita", "søndager"; ei genetiivinä substantiivin tai postposition edellä; yötyö 10.12.)
    { const WDAY = { mánnodat: ["maanantaisin", "mandager"], vuossárga: ["maanantaisin", "mandager"], disdat: ["tiistaisin", "tirsdager"], disttat: ["tiistaisin", "tirsdager"], maŋŋebárga: ["tiistaisin", "tirsdager"],
        gaskavahkku: ["keskiviikkoisin", "onsdager"], duorastat: ["torstaisin", "torsdager"], bearjadat: ["perjantaisin", "fredager"], lávvordat: ["lauantaisin", "lørdager"], lávvardat: ["lauantaisin", "lørdager"],
        sotnabeaivi: ["sunnuntaisin", "søndager"], árgabeaivi: ["arkisin", "hverdager"] };
      const wd = WDAY[tok.ctx?.lemma || ""] || (w === "árgabeivviid" ? WDAY.árgabeaivi : null);
      const pw = i > 0 ? toks[i - 1] : null, modded = pw && !/[,.;:!?]/.test(pw.punct || "") && (/^(buot|juohke|dáid|dain|daid|visot|eanas|muhtun)$/i.test(pw.clean || "") || ["Pron", "Num"].includes(pw.ctx?.pos) ||
        (pw.ctx?.pos === "A" && !/^(lea|leat|ledje|lei|lean|leat|leaba|leahkki)$/i.test(toks[i - 2]?.clean || "")));
      if (wd && /id$/.test(w) && !tok.fixed && !modded && (w === "árgabeivviid" || (tok.ctx.tags || []).some((t) => t === "Pl+Acc" || t === "Pl+Gen")) && !(nx && !nx.punct && ["N", "A", "Po", "Num"].includes(nx.ctx?.pos) && !/[,.;:!?]/.test(tok.punct || "") &&
          // Virkkeen alussa ennen subjektia ja verbiä (Lávvordagaid girjerájus lea giddejuvvon = Lauantaisin kirjasto on suljettu)
          !(i === 0 && nx.ctx?.pos === "N" && /^(lea|leat|ledje|lei|leat)$/i.test(toks[i + 2]?.clean || "")))) {
        const t = fi ? wd[0] : "på " + wd[1];
        set(tok, /^\p{Lu}/u.test(tok.clean || "") ? t.charAt(0).toUpperCase() + t.slice(1) : t); tok.unknown = false; tok.timeAdv = true; return;
      }
    }
    // Ihmisen illatiivi verbittömässä kyltissä tai otsikossa = allatiivi (Dušše bargiide = Vain työntekijöille, Mánáide = Lapsille;
    // ennen työntekijöihin; yötyö 10.12.)
    if (fi && tok.ctx?.human && tok.ctx.pos === "N" && tok.ctx.f && !tok.fixed && !toks.some((t) => t.ctx?.pos === "V")) {
      const ill = (tok.ctx.tags || []).find((t) => /^(Sg|Pl)\+Ill$/.test(t)), all = ill && String(tok.ctx.f[ill.replace("Ill", "All")] || "").split(" / ")[0];
      if (all && (tok.ctx.tags || []).every((t) => /\+Ill$/.test(t))) { set(tok, /^\p{Lu}/u.test(tok.clean || "") ? all.charAt(0).toUpperCase() + all.slice(1) : all); return; }
    }
    // Sámediggi = Saamelaiskäräjät (monikkosana, ei fin_forms-taivutusta; ennen Buresboahtin Sámediggái = "Tervetuloa
    // Saamelaiskäräjät"): illatiivi = -käräjille, genetiivi = -käräjien (Voikko hyväksyy)
    if (tok.ctx?.lemma === "Sámediggi" && !tok.fixed && /^(Saamelaiskäräjät|Sametinget)$/.test(String(tok.opts?.[0] || ""))) {
      const tg = tok.ctx.tags || [], gen = tg.includes("Sg+Gen") && nx?.ctx?.pos === "N" && !/[,.;:!?]/.test(tok.punct || "");
      const f = fi ? (tg.every((t) => t === "Sg+Ill") ? "Saamelaiskäräjille" : gen ? "Saamelaiskäräjien" : "") : gen && (nx.ctx.tags || []).some((t) => /Nom$/.test(t)) ? "Sametingets" : "";
      if (f) { set(tok, f); return; }
    }
    // Kyltti (verbitön teksti): Boahtin = Saapuminen / Ankomst, Vuolgin = Lähtö / Avgang (ennen Tuleminen, Komme / Dra;
    // käyttäjä 10.12.); ei kun tekstissä on verbi (Boahtin ruoktot = Tulin kotiin)
    const actio = (t) => (t.ctx?.tags || []).some((x) => /^Actio/.test(x));
    if (/^(boahtin|vuolgin)$/.test(w) && (tok.ctx?.pos === "N" || actio(tok)) && !tok.fixed && !toks.some((t) => t.ctx?.pos === "V" && !actio(t) || t.ctx?.pos === "Pron") && !/^bures$/i.test(toks[i - 1]?.clean || "") && words.length <= 4) {
      const t = w === "boahtin" ? (fi ? "saapuminen" : "ankomst") : (fi ? "lähtö" : "avgang");
      set(tok, /^\p{Lu}/u.test(tok.clean || "") ? t.charAt(0).toUpperCase() + t.slice(1) : t); tok.unknown = false; return;
    }
    // eahpeortnegis / eahpeortnegii = i uorden (Bokmålsordboka: mobiltelefonen er i uorden; ennen "Heisen er uorden",
    // "Bilen gikk uorden"; käyttäjä 10.12.)
    if (!fi && tok.ctx?.lemma === "eahpeortnet" && !tok.fixed && (tok.ctx.tags || []).some((t) => /^Sg\+(Loc|Ill)$/.test(t))) { set(tok, "i uorden"); return; }
    // Sápmái isolla = Sápmi-paikannimen illatiivi (sanakirja Sápmi = Saamenmaa, Sameland; ennen "saamelaiseen", nb kääntämättä)
    if (tok.clean === "Sápmái" && !tok.fixed) { set(tok, fi ? "Saamenmaahan" : "til Sameland"); tok.unknown = false; return; }
    // Bures boahtin (kahtena sanana, kuten sovelluksen ääninäyte Bures boahtin Sápmái) = Tervetuloa / Velkommen (ennen "Godt komme"; yötyö 10.12.)
    if (w === "bures" && /^boahtin$/i.test(nx?.clean || "") && !/[,.;:!?]/.test(tok.punct || "")) {
      set(tok, ""); set(nx, /^\p{Lu}/u.test(tok.clean || "") ? (fi ? "Tervetuloa" : "Velkommen") : (fi ? "tervetuloa" : "velkommen")); nx.unknown = false; return;
    }
    // Kello (fi): diibmu golbma = kello kolme, diibmu lea njeallje = kello on neljä (norjaksi sentNobFinal: klokka)
    const numAt = (t) => t && (t.num || t.ctx?.pos === "Num");
    if (fi && w === "diibmu" && (numAt(nx) || /^(lea|lei)$/.test((nx?.clean || "").toLowerCase()) && numAt(toks[i + 2]))) { set(tok, /^\p{Lu}/u.test(tok.clean || "") ? "Kello" : "kello"); tok.unknown = false; return; }
    // Vuos …, de … = ensin …, sitten … (ei "vielä … kyllä"; norjaksi jo Først … så)
    const sentEnd = (k) => { let e = k; while (e < toks.length - 1 && !/[.!?]/.test(toks[e].punct || "")) e++; return e; };
    // Saamen passiivin partisiippi (-juvvon, -uvvon, -ovvon) = suomen passiivin partisiippi (lea giddejuvvon = on suljettu, ei
    // "on suljetaan"; muunnokset tarkistettu Voikolla: suljettu, kirjoitettu, rakennettu, tehty, syöty, tultu, menty, purtu, saatu)
    if (fi && !tok.fixed && /(juvvon|uvvon|ovvon)$/i.test(tok.clean || "") && i > 0) {
      const o = String(tok.opts?.[tok.choice || 0] || ""), PP = [[/llaan$/, "ltu"], [/llään$/, "lty"], [/nnaan$/, "ntu"], [/nnään$/, "nty"], [/rraan$/, "rtu"], [/rrään$/, "rty"], [/daan$/, "tu"], [/dään$/, "ty"], [/taan$/, "ttu"], [/tään$/, "tty"]];
      const r = /^\p{Ll}{3,}$/u.test(o) && PP.find(([re]) => re.test(o));
      if (r) { set(tok, o.replace(r[0], r[1])); return; }
    }
    // Tulosuunta: boahtit/vuolgit/máhccat + lokatiivi = elatiivi (Mun boađán Romssas = Tulen Tromssasta, ei "Tromssassa"; yötyö 10.12.)
    if (fi && !tok.fixed && (tok.ctx?.tags || []).some((x) => /^(Sg|Pl)\+Loc$/.test(x)) && /ss[aä]$/.test(String(tok.opts?.[tok.choice || 0] || "")) && !/ ss[aä]$/.test(String(tok.opts?.[tok.choice || 0] || ""))
      && toks.slice(Math.max(0, i - 3), i).some((x) => /^(boahtit|vuolgit|máhccat|bálvut|eret)$/.test(x.ctx?.lemma || "") && !/[,.;:!?]/.test(x.punct || ""))) {
      if (/^(niehku|niegut|oaidnu|jurdda|váibmu)$/.test(tok.ctx?.lemma || "")) return;  // unessa ilmestys tuli (ei paikka)
      set(tok, String(tok.opts?.[tok.choice || 0] || "").replace(/ss([aä])$/, "st$1"));
      const a = toks[i - 1];  // määrite samaan sijaan: isossa järvessä -> isosta järvestä
      if (a && !a.fixed && a.ctx?.pos === "A" && /ss[aä]$/.test(String(a.opts?.[a.choice || 0] || ""))) set(a, String(a.opts[a.choice || 0]).replace(/ss([aä])$/, "st$1"));
      return;
    }
    // Vuodenaika-adverbi lauseen lopussa finiittiverbin jälkeen: Mii mannat mearragáddái geassit = … kesällä / om sommeren
    // (geassit myös verbi "vetää"; yötyö 10.12.)
    const SEASON = { geassit: ["kesällä", "om sommeren"], čakčat: ["syksyllä", "om høsten"], giđđat: ["keväällä", "om våren"] };
    if (SEASON[w] && !tok.fixed && (i === toks.length - 1 || /[,.;:!?]/.test(tok.punct || "")) && toks.slice(0, i).some((x) => x.ctx?.pos === "V" && [...(x.ctx.tagOf?.values() || [])].some((g) => /^Ind\+/.test(g)))) {
      set(tok, SEASON[w][fi ? 0 : 1]); tok.unknown = false; return;
    }
    // Juo, … lauseen alussa pilkun edellä = Kyllä / Ja (vastaus; ei "Jo/Allerede"; yötyö 10.12.)
    if (w === "juo" && !tok.fixed && (i === 0 || /[.!?]/.test(toks[i - 1].punct || "")) && /^,/.test(tok.punct || "")) { set(tok, fi ? "Kyllä" : "Ja"); tok.unknown = false; return; }
    // jus/jos …, de = jos …, (jätetään pois, ei "kyllä"; viitekäännökset jättävät pois; yötyö 10.12.)
    if (fi && w === "de" && i > 1 && /,/.test(toks[i - 1].punct || "") && /^(jus|jos)$/i.test(toks.slice(0, i).reverse().find((t, k, a) => k === a.length - 1 || /[.!?]/.test(a[k + 1]?.punct || ""))?.clean || "")) { set(tok, ""); return; }
    if (fi && w === "vuos" && toks.slice(i + 1, sentEnd(i) + 1).some((t, k, arr) => (t.clean || "").toLowerCase() === "de" && /,/.test((k ? arr[k - 1] : tok).punct || ""))) { set(tok, /^\p{Lu}/u.test(tok.clean || "") ? "Ensin" : "ensin"); tok.unknown = false; return; }
    if (fi && w === "de" && /,/.test(toks[i - 1]?.punct || "") && toks.slice(0, i).some((t) => (t.clean || "").toLowerCase() === "vuos")) { set(tok, "sitten"); tok.unknown = false; return; }
    // Kokija datiivissa: munnje lea čoaskkis = minulla on kylmä / jeg fryser (ei "minulle on", "til meg er kjølig")
    const EXP = { munnje: ["minulla", "jeg"], dutnje: ["sinulla", "du"], sutnje: ["hänellä", "han/hun"], midjiide: ["meillä", "vi"], didjiide: ["teillä", "dere"], sidjiide: ["heillä", "de"] };
    const adjW = (toks[i + 2]?.clean || "").toLowerCase();
    if (EXP[w] && /^(lea|lei)$/.test((nx?.clean || "").toLowerCase()) && /^(čoaskkis|galmmas|liekkas|báhkas|čoaskkas)$/.test(adjW) && !nx.fixed && !toks[i + 2].fixed) {
      const cap = (x) => (/^\p{Lu}/u.test(tok.clean || "") ? capitalize(x) : x), past = (nx.clean || "").toLowerCase() === "lei", cold = /^(čoaskkis|galmmas|čoaskkas)$/.test(adjW);
      if (fi) { set(tok, cap(EXP[w][0])); set(nx, past ? "oli" : "on"); set(toks[i + 2], cold ? "kylmä" : "kuuma"); }
      else { const p = EXP[w][1]; set(tok, cap(p)); set(nx, cold ? (past ? "frøs" : "fryser") : (past ? "var" : "er")); set(toks[i + 2], cold ? "" : "varm"); }
      for (const x of [tok, nx, toks[i + 2]]) { x.unknown = false; }
      return;
    }
    // Sää: lea/lei (hui) buolaš lauseen lopussa = on pakkanen / er det kaldt (sanakirjan esimerkit: Dál lea buolaš = Nyt on
    // pakkanen / Nå er det kaldt; ei "kylmyys", "kulde"; yötyö 10.12.)
    if (w === "buolaš" && !tok.fixed && i > 0 && (i === toks.length - 1 || /[,.;:!?]/.test(tok.punct || ""))) {
      const h = (toks[i - 1].clean || "").toLowerCase() === "hui", v = toks[i - (h ? 2 : 1)];
      if (v && /^(lea|lei)$/.test((v.clean || "").toLowerCase()) && !v.fixed) {
        if (fi) { set(tok, "pakkanen"); if (h) set(toks[i - 1], "kova"); } else { set(tok, "kaldt"); }
        tok.unknown = false; return;
      }
    }
    // máksit + summa = koste (Dat máksá 20 ruvnnu = Det koster 20 kroner, ei "betaler"; yötyö 10.12.)
    const curO = (x) => String(x?.opts?.[x.choice || 0] || "");
    // Vain esinesubjekti: demonstratiivi tai substantiivi, joka ei ole ihminen (Son mávssii 20 ruvnnu = Han betalte)
    const sbjM = toks.slice(0, i).reverse().find((x) => x.clean), sbjT = curO(sbjM).toLowerCase();
    const thing = sbjM && (/^(dat|dát|diet|dien|duot|dot)$/i.test(sbjM.clean) || sbjM.ctx?.pos === "N"
      && !/\b(mann|mannen|kvinne|kvinnen|far|faren|mor|moren|barn|barnet|gutt|gutten|jente|jenta|venn|vennen|lærer|læreren|bror|broren|søster|søsteren|bestefar|bestemor|onkel|tante|sønn|datter|folk|kunde|kunden|sjef|sjefen)\b/.test(sbjT));
    if (!fi && thing && tok.ctx?.lemma === "máksit" && !tok.fixed && (/^\d/.test(nx?.clean || "") || nx?.ctx?.pos === "Num") && /^(betaler|betalte)$/i.test(curO(tok)))
      { set(tok, /^betalte$/i.test(curO(tok)) ? "kostet" : "koster"); return; }
    // leat + riegádan = være født (Mun lean riegádan 1980 = Jeg er født i 1980, ei "har fødtes")
    if (!fi && w === "riegádan" && i > 0 && !tok.fixed && /^(lean|leat|lea|leimmet|lehpet|leaba|leahppi)$/.test((toks[i - 1].clean || "").toLowerCase())) {
      // Apuverbi on partisiipin kohdalla (lean = tyhjä, riegádan = har fødtes): er + født. Kysymyssanan jälkeen
      // er subjektin eteen (Goas don leat riegádan = Når er du født)
      const yr = /^\d{4}$/.test(nx?.clean || "") ? " i" : "", sb = toks[i - 2], q = sb && i >= 3 && /^(goas|gos|gokko|man|makkár)$/i.test(toks[i - 3]?.clean || "");
      if (q && !sb.fixed && sb.ctx?.pos === "Pron") { set(sb, "er " + curO(sb)); set(tok, "født" + yr); }
      else set(tok, "er født" + yr);
      return;
    }
    // leat bargguin = olla töissä / være på jobb (ei "i arbeidene")
    if (!fi && w === "bargguin" && i > 0 && /^(lean|leat|lea|ledjen|ledjet|lei|ledje|leimmet|leat go|leago)$/.test((toks[i - 1].clean || "").toLowerCase())) { set(tok, "på jobb"); tok.unknown = false; return; }
    // liikot + illatiivi = pitää jostakin (liikon dutnje = pidän sinusta; ei "sinulle")
    // myös pronominin yli kysymyksessä (Liikotgo don guollái = Pidätkö sinä kalasta)
    const lkV = i > 0 && toks[i - 1].ctx?.lemma === "liikot" ? toks[i - 1] : i > 1 && SME_PRON[(toks[i - 1].clean || "").toLowerCase()] && toks[i - 2].ctx?.lemma === "liikot" && !/[,.;:!?]/.test((toks[i - 2].punct || "") + (toks[i - 1].punct || "")) ? toks[i - 2] : null;
    if (fi && lkV && /^liiko/i.test(lkV.clean || "")) {
      const EL = { munnje: "minusta", dutnje: "sinusta", sutnje: "hänestä", midjiide: "meistä", didjiide: "teistä", sidjiide: "heistä", dasa: "siitä", dása: "tästä" };
      if (EL[w]) { set(tok, EL[w]); tok.unknown = false; return; }
      // Substantiivi illatiivissa: suomeksi elatiivi samasta sanasta (liikon gáffii = pidän kahvista; yötyö 10.12.)
      const o = String(tok.opts?.[tok.choice || 0] || "");
      if (!tok.fixed && (tok.ctx?.tags || []).some((x) => /^(Sg|Pl)\+Ill$/.test(x)) && /^\p{Ll}+$/u.test(o)) {
        try {
          const r = all("SELECT forms FROM fin_forms WHERE pos = 'N' AND (forms LIKE ? OR forms LIKE ?) LIMIT 1", [`%Sg+Ill=${o};%`, `%Pl+Ill=${o};%`])[0];
          const f = r && Object.fromEntries(String(r.forms).split(";").map((x) => x.split("=")));
          const num = f && (f["Sg+Ill"] === o ? "Sg" : "Pl"), el = f && f[`${num}+Ela`];
          if (el) { set(tok, el); return; }
        } catch (e) { /* vanha aineisto */ }
      }
    }
    // Vertailumuoto ennen go-sanaa: nuorat go don = nuorempi kuin sinä / yngre enn deg (ei monikko nuoret / ungdommer; yötyö 10.12.)
    const curC = (tok.opts?.[tok.choice || 0] || "").toLowerCase();
    if ((nx?.clean || "").toLowerCase() === "go" && !/[,.;:!?]/.test(tok.punct || "") && !tok.fixed && i > 0 && tok.ctx?.pos !== "Adv"
      && !/^(nu|seamma|aiddo)$/.test((toks[i - 1].clean || "").toLowerCase())
      && !/(ere|mpi|mmin)$|^(lenger|lengre|mer|mindre|færre|flere|bedre|verre|eldre|yngre|større|fort)$/.test(curC)) {
      const hit = all("SELECT d.id FROM paradigms p JOIN tags g ON g.id = p.tag_id JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ? AND g.tag = 'Comp+Sg+Nom' AND d.pos = 'A' ORDER BY d.sme_lemma = p.surface, d.freq DESC LIMIT 1", [w])[0];
      const row = hit && all("SELECT * FROM dictionary WHERE id = ?", [hit.id])[0];
      const base = row && splitList(row[fi ? "finnish_translation" : "nob_translation"] || "")[0]?.replace(/\s*\([^)]*\)/g, "").trim();
      const cf = base && translationOfForm(row, ["Comp+Sg+Nom"], null, [base]);
      if (cf && !/\s/.test(cf)) { set(tok, cf); tok.unknown = false; return; }
    }
    // Mii + 3. persoonan verbi kysymyksessä = Mitä (Mii dáhpáhuvai? = Mitä tapahtui?; leat-verbillä Mikä; yötyö 10.12.)
    if (fi && i === 0 && w === "mii" && nx?.ctx?.pos === "V" && !tok.fixed && /\?/.test(toks[toks.length - 1]?.punct || "") && (() => { const tv = [...(nx.ctx.tags || []), ...(nx.ctx.tagOf ? nx.ctx.tagOf.values() : [])]; return tv.some((x) => /^Ind\+(Prs|Prt)\+Sg3$/.test(x)) && !tv.some((x) => /(Pl1|Du1)$/.test(x)); })()) {
      set(tok, nx.ctx.lemma === "leat" ? "Mikä" : "Mitä"); tok.unknown = false; return;
    }
    // gokko = missä (ei "missä kohden"); dát/dat lea buorre = det/dette er bra (predikatiivi, yötyö 10.12.)
    if (fi && w === "gokko" && !tok.fixed && (nx?.clean || "").toLowerCase() !== "nu") { set(tok, /^\p{Lu}/u.test(tok.clean || "") ? "Missä" : "missä"); return; }
    if (!fi && w === "buorre" && i >= 2 && /^(lea|lei)$/.test((toks[i - 1].clean || "").toLowerCase()) && /^(dát|dat|diet|dan)$/i.test(toks[i - 2].clean || "") && (/[.!?]/.test(tok.punct || "") || i === toks.length - 1)) { set(tok, "bra"); return; }
    // leat + tilaa kuvaava partisiippi = adjektiivi (Mun lean nelgon = Minä olen nälkäinen / Jeg er sulten; váiban = väsynyt / sliten)
    const STATE = { nelgon: ["nälkäinen", "nälkäisiä", "sulten", "sultne"], váiban: ["väsynyt", "väsyneitä", "sliten", "slitne"], goikkehan: ["janoinen", "janoisia", "tørst", "tørste"] };
    if (STATE[w] && (fi || w !== "váiban" || tok.unknown || !(tok.opts || []).length) && i > 0 && /^(lean|leat|lea|ledjen|ledjet|lei|leimmet|leiddet|ledje|leaba|leabbá|leigga|leidde)$/.test((toks[i - 1].clean || "").toLowerCase()) && !tok.fixed) {
      const pv = (toks[i - 1].clean || "").toLowerCase(), subj = (toks[i - 2]?.clean || "").toLowerCase();
      const pl = /^(leimmet|leiddet|ledje|leaba|leabbá|leigga|leidde)$/.test(pv) || pv === "leat" && /^(mii|dii|sii)$/.test(subj);
      tok.unknown = false; set(tok, STATE[w][(fi ? 0 : 2) + (pl ? 1 : 0)]);
      if (!fi) { const lv = toks[i - 1], past = /^(ledjen|ledjet|lei|leimmet|leiddet|ledje|leigga|leidde)$/.test(pv); lv.opts = [past ? "var" : "er", ...(lv.opts || [])]; lv.choice = 0; lv.ruleLock = true; tok.ruleLock = true; tok.noPerfect = true; }
      return;
    }
    // orrut + gos/paikka = asua (Gos don orut? = Missä sinä asut?; norjassa jo "bo")
    if (fi && tok.ctx?.lemma === "orrut" && tok.ctx.pos === "V" && !tok.fixed && toks.some((x, k) => k !== i && (/^(gos|gokko)$/.test((x.clean || "").toLowerCase()) || (x.ctx?.tags || []).some((t) => /Sg\+Loc$/.test(t)) && /^\p{Lu}/u.test(x.clean || "")))) {
      const tag = tok.ctx.tagOf?.get(tok.opts?.[tok.choice || 0]), af = translationForms("fin", "asua", "V"), form = tag && af && finPhrase(tag, "V", af, false);
      if (form) { set(tok, /^\p{Lu}/u.test(tok.clean || "") ? capitalize(form) : form); return; }
    }
    // juhkat/borrat + aine = partitiivi (juhkat čázi = juoda vettä)
    if (fi && /^(juhkat|borrat)$/.test(tok.ctx?.lemma || "") && nx?.ctx?.f && /^(čáhci|mielki|gáffe|káffe|deadja|juhcu|biebmu|láibi|vuodja|gáhkku|mális|bierggus|guolli|šokoláda)$/.test(nx.ctx.lemma || "") && (nx.ctx.tags || []).some((t) => /^Sg\+(Acc|Gen)$/.test(t)) && !nx.fixed) {
      const par = String(nx.ctx.f["Sg+Par"] || "").split(" / ")[0];
      if (par) set(nx, par);
    }
    // Suomen partitiiviverbit: varoa, rakastaa, odottaa, kuunnella, auttaa, seurata, etsiä + partitiivi (Várut beatnaga =
    // Varo koiraa, ráhkistan nieidda = rakastan tyttöä; ennen koiran, tytön; yötyö 10.12.)
    if (fi && /^(várut|váruhit|várrugit|ráhkistit|vuordit|guldalit|veahkehit|čuovvut|ohcat)$/.test(tok.ctx?.lemma || "") && tok.ctx?.pos === "V" && nx?.ctx?.f && nx.ctx.pos === "N" && !nx.fixed && !/[,.;:!?]/.test(tok.punct || "")) {
      // váruhit + lokatiivi (Várut beatnagis = Varo koiraa; ennen "koirassa"; yötyö 10.12.)
      const acc = (nx.ctx.tags || []).find((t) => /^(Sg|Pl)\+Acc$/.test(t)) || (/^vár/.test(tok.ctx.lemma) && (nx.ctx.tags || []).find((t) => /^(Sg|Pl)\+Loc$/.test(t)));
      const par = acc && String(nx.ctx.f[acc.replace(/Acc|Loc/, "Par")] || "").split(" / ")[0];
      if (par) set(nx, par);
    }
    // Várut beatnagis = Pass deg for hunden (ennen "Pass på! I hunden!"; yötyö 10.12.)
    if (!fi && /^(várut|váruhit)$/.test(tok.ctx?.lemma || "") && /^várut$/i.test(tok.clean || "") && !(i > 0 && /^(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai|ale|aleđe|allet|allot)$/i.test(toks[i - 1].clean || "")) && tok.ctx?.pos === "V" && nx?.ctx?.f && nx.ctx.pos === "N" && !nx.fixed && !/[,.;:!?]/.test(tok.punct || "")) {
      const pl = (nx.ctx.tags || []).some((t) => /^Pl\+Loc$/.test(t)), def = String(nx.ctx.f[pl ? "Pl+Def" : "Sg+Def"] || "").split(" / ")[0];
      if (def && (nx.ctx.tags || []).some((t) => /^(Sg|Pl)\+Loc$/.test(t))) { set(tok, /^\p{Lu}/u.test(tok.clean || "") ? "Pass deg for" : "pass deg for"); set(nx, def); tok.unknown = false; }
    }
    // buorggos = forbudt (kyltit: Borgguheapmi buorggos = Røyking forbudt; norjan sanastossa ei ollut sanaa; testi 10.12.)
    if (w === "buorggos" && settings.lang === "nob") { set(tok, "forbudt"); tok.unknown = false; return; }
    // leat + buohcci = sairas (ei potilas)
    if (w === "buohcci" && i > 0 && /^(lean|leat|lea|ledjen|ledjet|lei)$/.test((toks[i - 1].clean || "").toLowerCase())) { set(tok, fi ? "sairas" : "syk"); tok.unknown = false; return; }
    // guhte/guđet + substantiivi = mikä/mitkä, hvilken/hvilke (Guđet fáhcat leat du? = Mitkä tumput ovat sinun?)
    if (/^(guhte|guđet)$/.test(w) && nx?.ctx?.pos === "N" && !/[,.;:!?]/.test(tok.punct || "") && !tok.fixed) {
      const t = w === "guhte" ? (fi ? "mikä" : "hvilken") : (fi ? "mitkä" : "hvilke");
      set(tok, /^\p{Lu}/u.test(tok.clean || "") ? capitalize(t) : t); tok.unknown = false; return;
    }
    // leat + genetiivipronomini lauseen lopussa = omistuspronomini (Dát girji lea mu = Tämä kirja on minun / Denne boka er min;
    // Guđet fáhcat leat du? = Hvilke votter er dine?; yötyö 09.12.)
    const POSS = { mu: ["minun", "min", "mine"], du: ["sinun", "din", "dine"], su: ["hänen", "hans/hennes", "hans/hennes"], min: ["meidän", "vår", "våre"], din: ["teidän", "deres", "deres"],
      sin: ["heidän", "deres", "deres"], munno: ["meidän", "vår", "våre"], dudno: ["teidän", "deres", "deres"], sudno: ["heidän", "deres", "deres"] };
    if (POSS[w] && i > 0 && (/[.!?]/.test(tok.punct || "") || i === toks.length - 1) && SME_LEAT.has(toks[i - 1].ctx?.lemma) && toks[i - 1].ctx?.pos === "V" && !/[,.;:!?]/.test(toks[i - 1].punct || "")) {
      const pl = toks.slice(0, i - 1).some((x) => x.ctx?.pos === "N" && (x.ctx.tags || []).includes("Pl+Nom") && !(x.ctx.tags || []).includes("Sg+Nom"));
      tok.unknown = false; set(tok, POSS[w][fi ? 0 : pl ? 2 : 1]); return;
    }
    // Relatiivinen maid substantiivin jälkeen, kun lauseessa on jo verbi ja perässä taipunut verbi (Gávdnen gahpira maid ledjen
    // láhppán = Löysin lakin, jonka olin kadottanut / som jeg hadde mistet). Ánde maid boahtá (ei verbiä ennen) = myös.
    if (w === "maid" && i > 0 && !tok.ruleLock && !tok.fixed) {
      const pv = toks[i - 1], tg = (t) => (t?.ctx?.tagOf ? [...t.ctx.tagOf.values()] : []);
      const fin = (t) => t?.ctx?.pos === "V" && tg(t).some((x) => /(Sg|Du|Pl)[123]$/.test(x));
      const verbBefore = toks.slice(0, i - 1).some((t, k) => fin(t) && !toks.slice(k, i - 1).some((x) => /[,.;:!?]/.test(x.punct || "")));
      const nextFin = fin(nx) || nx?.ctx?.pos === "Pron" && (nx.ctx.tags || []).includes("Nom") && fin(toks[i + 2]);
      // Subjektin relatiivilause: pronomini + verbi perässä ja päälauseen verbi myöhemmin (Dat girji maid don addet munnje
      // lea buorre = Se kirja, jonka annoit minulle, on hyvä; yötyö 10.12.)
      const subjRel = !verbBefore && nx?.ctx?.pos === "Pron" && (nx.ctx.tags || []).includes("Nom") && fin(toks[i + 2]) && toks.slice(i + 3).some((t) => fin(t));
      if (pv?.ctx?.pos === "N" && !pv.name && (verbBefore || subjRel) && nextFin && !/[,.;:!?]/.test(pv.punct || "")) {
        const plAnte = (pv.ctx.tags || []).some((x) => x.startsWith("Pl")) && !(pv.ctx.tags || []).some((x) => x.startsWith("Sg"));
        const per = !fi && fin(nx) ? (tg(nx).join(" ").match(/(Sg1|Sg2|Du1|Du2|Pl1|Pl2|Pl3)\b/) || [])[1] : null;
        set(tok, fi ? (plAnte ? ", jotka" : ", jonka") : "som" + (per ? " " + { Sg1: "jeg", Sg2: "du", Du1: "vi", Du2: "dere", Pl1: "vi", Pl2: "dere", Pl3: "de" }[per] : "")); return;
      }
    }
    if (fi && w === "mannan" && nx && FI_LAST[nx.ctx?.lemma || nx.lemma || ""]) { set(tok, "viime"); set(nx, FI_LAST[nx.ctx?.lemma || nx.lemma]); }
    // Norjaksi mannan + aikasana = forrige/sist (mannan ija = sist natt, mannan jagi = i fjor, mannan jahkečuođi = forrige århundre; yötyö 10.12.)
    const NB_LAST = { ija: "sist natt", vahku: "forrige uke", vahkku: "forrige uke", jagi: "i fjor", jahki: "i fjor", mánu: "forrige måned", mánnu: "forrige måned", geasi: "i fjor sommer", geasse: "i fjor sommer",
      dálvvi: "i fjor vinter", "dálvi": "i fjor vinter", čavčča: "i fjor høst", "čakča": "i fjor høst", giđa: "i fjor vår", "giđđa": "i fjor vår", eahke: "i går kveld", eahket: "i går kveld", jahkečuođi: "forrige århundre", jahkečuohti: "forrige århundre" };
    if (!fi && w === "mannan" && nx && !/[,.;:!?]/.test(tok.punct || "") && !tok.fixed) {
      const nw = (nx.clean || "").toLowerCase(), t2 = NB_LAST[nw] || NB_LAST[nx.ctx?.lemma || ""];
      if (t2 && !toks[i + 2]?.clean?.match(/^(loahpas|álggus|gaskkas)$/i)) { tok.unknown = false; set(tok, t2); set(nx, ""); nx.mweTail = true; nx.unknown = false; tok.timePhrase = true; return; }
      if (t2 && /^(loahpas|álggus)$/i.test(toks[i + 2]?.clean || "")) { const pos2 = /^loahpas$/i.test(toks[i + 2].clean) ? "slutten" : "begynnelsen"; set(tok, `på ${pos2} av ${t2.replace(/^(i fjor|sist) /, "forrige ")}`); set(nx, ""); set(toks[i + 2], ""); nx.mweTail = toks[i + 2].mweTail = true; return; }
    }
    // ollu giitu = mange takk / kiitos paljon
    if (w === "ollu" && (nx?.clean || "").toLowerCase() === "giitu" && !tok.fixed) { set(tok, fi ? "kiitos" : "mange"); set(nx, fi ? "paljon" : "takk"); tok.unknown = nx.unknown = false; return; }
    // jápmit + sairauden lokatiivi = kuoli + elatiivi / døde av (Son jámii borasdávddas = Hän kuoli syöpään / døde av kreft)
    if (fi && tok.ctx?.lemma === "jápmit" && nx?.ctx?.pos === "N" && (nx.ctx.tags || []).some((x) => /^Sg\+Loc$/.test(x)) && /dávda$|dávddas$/.test((nx.clean || "").toLowerCase()) && nx.ctx.f) {
      const ill = String(nx.ctx.f["Sg+Ill"] || "").split(" / ")[0];
      if (ill) { set(nx, ill); return; }
    }
    if (!fi && tok.ctx?.lemma === "jápmit" && nx?.ctx?.pos === "N" && (nx.ctx.tags || []).some((x) => /^Sg\+Loc$/.test(x)) && /dávda$|dávddas$/.test((nx.clean || "").toLowerCase()) && nx.ctx.f) {
      const ind = String(nx.ctx.f["Sg+Indef"] || "").split(" / ")[0];
      if (ind) { set(nx, "av " + ind); return; }
    }
  });
  // Mo/Movt + pronominin komitatiivi tai illatiivi + manná? = Miten sinulla menee? / Hvordan går det med deg? (yötyö 09.12.)
  {
    const ws = toks.filter((x) => x.clean), lw = ws.map((x) => x.clean.toLowerCase());
    const PER = { muinna: 0, munnje: 0, duinna: 1, dutnje: 1, suinna: 2, sutnje: 2, minguin: 3, midjiide: 3, munnuin: 3, munnuide: 3, dinguin: 4, didjiide: 4, dudnuin: 4, dudnuide: 4, singuin: 5, sidjiide: 5, sudnuin: 5, sudnuide: 5 };
    if (ws.length === 3 && /^(mo|movt)$/.test(lw[0]) && PER[lw[1]] !== undefined && lw[2] === "manná" && !ws.some((x) => x.fixed)) {
      const k = PER[lw[1]];
      const txt = fi ? `Miten ${["minulla", "sinulla", "hänellä", "meillä", "teillä", "heillä"][k]} menee` : `Hvordan går det med ${["meg", "deg", "ham/henne", "oss", "dere", "dem"][k]}`;
      set(ws[0], txt); ws[0].unknown = false;
      for (const x of ws.slice(1)) { x.unknown = false; x.mweTail = true; set(x, ""); }
    }
    // Yleiset kysymykset kokonaisina (yötyö 10.12.): Mii du namma lea? = Mikä sinun nimesi on? / Hva heter du?,
    // Man boaris don leat? = Hvor gammel er du?, Galle diibmu lea? = Paljonko kello on?
    const PN = { mu: 0, du: 1, su: 2, min: 3, din: 4, sin: 5 }, SUBJ = { mun: 0, mon: 0, don: 1, son: 2, mii: 3, dii: 4, sii: 5 };
    const put = (txt) => { set(ws[0], txt); ws[0].unknown = false; for (const x of ws.slice(1)) { x.unknown = false; x.mweTail = true; set(x, ""); } };
    if (!ws.some((x) => x.fixed)) {
      if (ws.length === 4 && lw[0] === "mii" && PN[lw[1]] !== undefined && lw[2] === "namma" && lw[3] === "lea") {
        const k = PN[lw[1]];
        put(fi ? `Mikä ${["minun nimeni", "sinun nimesi", "hänen nimensä", "meidän nimemme", "teidän nimenne", "heidän nimensä"][k]} on` : `Hva heter ${["jeg", "du", "han/hun", "vi", "dere", "de"][k]}`);
      } else if (fi && ws.length === 3 && /^(galle|gallego|ollugo)$/.test(lw[0]) && lw[1] === "diibmu" && lw[2] === "lea") {
        put(fi ? "Paljonko kello on" : "Hva er klokka");
      } else if (ws.length === 4 && lw[0] === "man" && lw[1] === "boaris" && SUBJ[lw[2]] !== undefined && /^(lean|leat|lea|ledjen|ledjet|lei|leimmet|leiddet|ledje)$/.test(lw[3]) && !fi) {
        put(`Hvor gammel ${/^(ledjen|ledjet|lei|leimmet|leidde|ledje)$/.test(lw[3]) ? "var" : "er"} ${["jeg", "du", "han/hun", "vi", "dere", "de"][SUBJ[lw[2]]]}`);
      } else if (ws.length === 1 && /^(juo|ii|aiddo|juoba)$/.test(lw[0]) && !/\?/.test(toks.map((x) => x.punct || "").join(""))) {
        // Pelkkä vastaus: Juo. = Kyllä. / Ja.; Ii. = Ei. / Nei. (ei "jo" eikä "ikke"; yötyö 10.12.)
        put(lw[0] === "ii" ? (fi ? "Ei" : "Nei") : lw[0] === "aiddo" ? (fi ? "Juuri niin" : "Akkurat") : (fi ? "Kyllä" : "Ja"));
      } else if (ws.length === 4 && lw[0] === "galle" && lw[1] === "jagi" && SUBJ[lw[2]] !== undefined && /^(lean|leat|lea|ledjen|ledjet|lei|leimmet|leiddet|ledje)$/.test(lw[3])) {
        // Galle jagi don leat? = Kuinka vanha sinä olet? / Hvor gammel er du? (ei "kuinka monta vuoden")
        const past = /^(ledjen|ledjet|lei|leimmet|leiddet|ledje)$/.test(lw[3]), k = SUBJ[lw[2]];
        put(fi ? `Kuinka ${k >= 3 ? "vanhoja" : "vanha"} ${["minä", "sinä", "hän", "me", "te", "he"][k]} ${past ? ["olin", "olit", "oli", "olimme", "olitte", "olivat"][k] : ["olen", "olet", "on", "olemme", "olette", "ovat"][k]}`
          : `Hvor ${k >= 3 ? "gamle" : "gammel"} ${past ? "var" : "er"} ${["jeg", "du", "han/hun", "vi", "dere", "de"][k]}`);
      } else if (ws.length === 4 && lw[0] === "man" && lw[1] === "guhkki" && lw[2] === "lea" && (ws[3].ctx?.tags || []).some((x) => /Ill$/.test(x)) && ws[3].opts?.[ws[3].choice || 0]) {
        // Man guhkki lea Kárášjohkii? = Kuinka pitkä matka on Karasjokeen? / Hvor langt er det til Karasjok? (yötyö 10.12.)
        const x = String(ws[3].opts[ws[3].choice || 0]).replace(/^til /, "");
        put(fi ? `Kuinka pitkä matka on ${x}` : `Hvor langt er det til ${x}`);
      } else if (ws.length === 2 && /^(mo|movt)$/.test(lw[0]) && lw[1] === "manná") {
        put(fi ? "Miten menee" : "Hvordan går det");  // Mo manná? (ei "Hvordan går man"; yötyö 10.12.)
      } else if (ws.length === 2 && lw[0] === "buorre" && /^(beaivi|iđit|eahket|idja)$/.test(lw[1])) {
        const k = ["beaivi", "iđit", "eahket", "idja"].indexOf(lw[1]);  // Buorre beaivi! = Hyvää päivää! (ei "Hyvä päivä")
        put(fi ? ["Hyvää päivää", "Hyvää huomenta", "Hyvää iltaa", "Hyvää yötä"][k] : ["God dag", "God morgen", "God kveld", "God natt"][k]);
      } else if (ws.length === 2 && /^(giitu|giittus|giittos)$/.test(lw[0]) && lw[1] === "veahkis") {
        put(fi ? "Kiitos avusta" : "Takk for hjelpen");  // Giitu veahkis = Kiitos avusta (ei "avussa"; yötyö 10.12.)
      } else if (!fi && ws.length === 4 && lw[0] === "gean" && ws[1].ctx?.pos === "N" && /^(dát|dat)$/.test(lw[2]) && /^(lea|lei)$/.test(lw[3]) && ws[1].opts?.[ws[1].choice || 0]) {
        // Gean girji dát lea? = Hvem sin bok er dette? (ei "Hvem bok dette er"; yötyö 10.12.)
        const nn = String(ws[1].opts[ws[1].choice || 0]).split(/[,;]/)[0].trim(), nf = translationForms("nob", nn, "N") || {};
        const pl = (ws[1].ctx?.tags || []).some((x) => /^Pl\+/.test(x)), neut = /et$/.test(String(nf["Sg+Def"] || "").split("/")[0]);  // huset = neutri
        put(`Hvem ${pl ? "sine" : neut ? "sitt" : "sin"} ${nn} ${lw[3] === "lei" ? "var" : "er"} ${lw[2] === "dát" ? "dette" : "det"}`);
      } else if (ws.length === 4 && (/^(galle|gallis)$/.test(lw[0]) || !fi && lw[0] === "makkár") && ws[1].ctx?.pos === "N" && /^(mus|dus|sus|mis|dis|sis)$/.test(lw[2]) && /^(leat|lea|ledje|lei)$/.test(lw[3])) {
        // Galle máná dus leat? = Kuinka monta lasta sinulla on? / Hvor mange barn har du? (omistus; yötyö 10.12.)
        const row = all("SELECT finnish_translation AS f, nob_translation AS n FROM dictionary WHERE sme_lemma = ? AND pos = 'N' ORDER BY freq DESC LIMIT 1", [ws[1].ctx.lemma])[0];
        const base = row && splitList(row[fi ? "f" : "n"] || "")[0]?.replace(/\s*\([^)]*\)/g, "").trim();
        const fo = base && !/\s/.test(base) && translationForms(fi ? "fin" : "nob", base, "N");
        const mk = lw[0] === "makkár", form = fo && (fi ? fo["Sg+Par"] : mk ? fo["Sg+Indef"] : fo["Pl+Indef"]), k = { mus: 0, dus: 1, sus: 2, mis: 3, dis: 4, sis: 5 }[lw[2]], past = /^(ledje|lei)$/.test(lw[3]);
        if (form) put(fi ? `Kuinka monta ${form} ${["minulla", "sinulla", "hänellä", "meillä", "teillä", "heillä"][k]} ${past ? "oli" : "on"}`
          : `${mk ? "Hva slags" : "Hvor mange"} ${form} ${past ? "hadde" : "har"} ${["jeg", "du", "han/hun", "vi", "dere", "de"][k]}`);
      } else if (!fi && ws.length === 4 && lw[0] === "man" && lw[1] === "ollu" && /^(dat|dát|dien|duot)$/.test(lw[2]) && /^(máksá|mávssii)$/.test(lw[3])) {
        put(`Hvor mye ${lw[3] === "mávssii" ? "kostet" : "koster"} ${lw[2] === "dát" ? "dette" : "det"}`);  // Man ollu dat máksá? = Hvor mye koster det?
      }
    }
  }
  // Kaksisanainen ilmaus yhtenä (danne go = koska, earret eará = muun muassa, maŋŋel go = sen jälkeen kun): ensimmäinen sana
  // saa ilmauksen käännöksen, toinen sulautuu siihen (tyhjä, omat käännökset valittavissa). SIKOR-korpuksen 45 yleisintä
  // tarkisti äidinkielinen puhuja 30.11.2026 (käyttäjä 2026-12-01: sanakirjaan, hakuun ja Lauseeseen yksikkönä)
  const mwe = sentMweMap();
  // Kolmen sanan ilmaus ensin (dan botta go = sillä aikaa kun, ei dan botta = väli + go). Verbi alussa (váldit vára =
  // pitää huolta) taipuu, joten se jää sanoittain (korpuskoe 2026-12-01: "täytyy vaarin")
  toks.forEach((tok, i) => {
    if (tok.fixed || tok.mweTail || tok.ctx?.pos === "V") return;
    for (const n of [3, 2]) {
      const part = toks.slice(i, i + n);
      if (part.length < n || part.some((x) => x.fixed || x.mweTail) || part.slice(0, -1).some((x) => /[,.;:!?]/.test(x.punct || ""))) continue;
      const key = part.map((x) => x.clean || "").join(" ").toLowerCase(), opts = mwe.get(key);
      if (!opts) continue;
      tok.opts = [...new Set([...opts, ...(tok.opts || [])])]; tok.choice = 0; tok.ruleLock = true;
      tok.unknown = tok.name = false; tok.lemma = key;
      for (const b of part.slice(1)) { b.unknown = b.name = false; b.mweTail = true; set(b, ""); }
      return;
    }
  });
  toks.forEach((tok, i) => {
    const prev = toks[i - 1], c = prev?.ctx;
    if ((tok.clean || "").toLowerCase() !== "mielas" || c?.pos !== "A" || !(c.tags || []).some((t) => t === "Attr" || t === "Sg+Gen") || !c.f || /[,.;:!?]/.test(prev.punct || "")) return;
    if (settings.lang === "fin" && c.f["Sg+Ade"]) { set(prev, c.f["Sg+Ade"]); set(tok, "tuulella"); }
    else if (settings.lang === "nob" && (c.f.Neu || c.f.Pos)) { set(prev, "i " + (c.f.Neu || c.f.Pos)); set(tok, "humør"); }
  });
  // goappát beale / bealde X = molemmin puolin X (partitiivi) / på begge sider av X (käyttäjän kuva 2026-11-29: ennen
  // "kumpi puolta joen"); goappát = molemmat, beale = puoli; myös tarkkeeton goappat (Yle 30.11.: "goappat beale joga")
  toks.forEach((tok, i) => {
    const b = toks[i + 1], x = toks[i + 2];
    if (!/^goapp[aá]t$/i.test(tok.clean || "") || !b || !/^beal(e|de)$/i.test(b.clean || "") || /[,.;:!?]/.test(tok.punct || "")) return;
    const cap = /^\p{Lu}/u.test(tok.clean || "");
    if (settings.lang === "fin") {
      set(tok, cap ? "Molemmin" : "molemmin"); set(b, "puolin");
      const xc = x?.ctx, pl = (xc?.tags || []).some((t) => t.startsWith("Pl"));
      const par = xc?.f && (xc.f[pl ? "Pl+Par" : "Sg+Par"] || "").split(" / ")[0];
      if (par && !/[,.;:!?]/.test(b.punct || "")) set(x, par);
    } else { set(tok, cap ? "På begge" : "på begge"); set(b, "sider av"); }
  });
  // Persoonapronomini + mielas = jonkun mielestä (mu mielas = minun mielestäni / etter min mening)
  toks.forEach((tok, i) => {
    const prev = toks[i - 1], pr = (prev?.clean || "").toLowerCase(), px = SENT_MIELAS_PRON[pr];
    if ((tok.clean || "").toLowerCase() !== "mielas" || !px || /[,.;:!?]/.test(prev.punct || "")) return;
    if (settings.lang === "fin") { set(prev, px[0]); set(tok, "mielestä" + px[1]); }
    else { set(prev, `etter ${NOB_GEN_PRON[pr]}`); set(tok, "mening"); }
  });
  // Genetiivipronomini + substantiivi = suomen omistusliite (mu namma = minun nimeni, su lohpádusaide = hänen lupauksiinsa,
  // min ruovttus = meidän kodissamme; käyttäjä 2026-12-01, sanapari). Välissä saa olla yksi attribuuttiadjektiivi
  // (mu stuorra viessu = minun iso taloni).
  const SME_GEN_PX = wordMap({ mu: "PxSg1", du: "PxSg2", su: "PxSg3", min: "PxPl1", din: "PxPl2", sin: "PxPl3", munno: "PxDu1", dudno: "PxDu2", sudno: "PxDu3" });
  const FIN_GEN_PRON = { Sg1: "minun", Sg2: "sinun", Sg3: "hänen", Pl1: "meidän", Pl2: "teidän", Pl3: "heidän", Du1: "meidän", Du2: "teidän", Du3: "heidän" };
  if (settings.lang === "fin") toks.forEach((tok, i) => {
    const px = SME_GEN_PX[(tok.clean || "").toLowerCase()];
    if (!px || tok.fixed || tok.mweTail || /[,.;:!?]/.test(tok.punct || "")) return;
    let j = i + 1;
    if (toks[j]?.ctx?.pos === "A" && (toks[j].ctx.tags || []).includes("Attr") && !/[,.;:!?]/.test(toks[j].punct || "")) j++;
    const nx = toks[j], f = nx?.ctx?.f;
    // Postpositio saa liitteen (su luhtte = hänen luonaan, du dihte = sinun takiasi, mu maŋŋá = minun jälkeeni)
    // Ei partitiivin postpositioissa (su vuostá = häntä vastaan, mu guvlui = minua kohti; korpuskoe 2026-12-01)
    const nxw = (nx?.clean || "").toLowerCase();
    // nammii pronominin jälkeen on namma-sanan illatiivi, ei postpositio "tarkoituksessa" (mu nammii = minun nimeeni)
    if (nxw === "nammii" && j === i + 1 && !nx.fixed) { set(tok, (/^\p{Lu}/u.test(tok.clean || "") ? capitalize : (x) => x)(FIN_GEN_PRON[px.slice(2)])); set(nx, finPx("nimeen", px)); return; }
    // Paikallissijan adverbimuoto (mu ruovttus = minun kotonani): liite suoraan sanaan
    if (nx && !nx.fixed && j === i + 1 && nx.ctx?.pos === "Adv" && /^\p{L}+(na|nä|lla|llä|ssa|ssä)$/u.test(String(nx.opts?.[nx.choice || 0] || ""))
        && all(`SELECT 1 FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ? AND d.pos = 'N' AND t.tag IN ('Sg+Loc', 'Pl+Loc') LIMIT 1`, [nxw]).length) {
      set(tok, (/^\p{Lu}/u.test(tok.clean || "") ? capitalize : (x) => x)(FIN_GEN_PRON[px.slice(2)]));
      set(nx, finPx(String(nx.opts[nx.choice || 0]), px));
      return;
    }
    if (nx && (SENT_POSTPOS[nxw]?.[0] === "Par" || ["guvlui", "ovddal", "vuostá", "vuostái"].includes(nxw))) return;
    if (nx && !nx.fixed && !nx.ruleLock && j === i + 1 && (nx.ctx?.pos === "Po" || SENT_POSTPOS[nxw])) {
      const cur = (nx.opts?.[nx.choice || 0] || "").trim();
      if (/^\p{L}+$/u.test(cur)) { set(tok, (/^\p{Lu}/u.test(tok.clean || "") ? capitalize : (x) => x)(FIN_GEN_PRON[px.slice(2)])); set(nx, finPx(cur, px)); }
      return;
    }
    if (!nx || nx.fixed || nx.ctx?.pos !== "N" || !f || !f.__word || nx.name || nx.unknown) return;
    const cur = (nx.opts?.[nx.choice || 0] || "").toLowerCase();
    const key = Object.keys(f).find((k) => k !== "__word" && String(f[k] || "").toLowerCase().split(" / ").includes(cur));
    if (!key) return;
    // Suomennoksen omat omistusliitemuodot (pxFin), muuten sama sääntö kuin sanakortilla (finPx: nominatiivi genetiivin
    // vartalosta, nimi -> nimen -> nimeni)
    const own = pxFin(f.__word, "N", px)?.[key];
    const base = /Nom$/.test(key) ? f[key.startsWith("Pl") ? "Pl+Nom" : "Sg+Gen"] : f[key];
    const form = own || (base ? finPx(String(base).split(" / ")[0], px) : null);
    if (!form) return;
    set(tok, (/^\p{Lu}/u.test(tok.clean || "") ? capitalize : (x) => x)(FIN_GEN_PRON[px.slice(2)]));
    set(nx, form.split(" / ")[0]);
  });
  // Norja: genetiivipronomini + substantiivi = määräinen muoto + omistussana suvun ja luvun mukaan (mu namma = navnet mitt,
  // du girji = boken din, min viesut = husene våre; käyttäjä 2026-12-01). Suku määräisen muodon päätteestä (Norsk ordbank:
  // -et = neutri), su = hans/hennes (saamen su ei kerro sukua).
  const NOB_POSS = { Sg1: ["min", "mitt", "mine"], Sg2: ["din", "ditt", "dine"], Sg3: ["hans/hennes", "hans/hennes", "hans/hennes"],
    Pl1: ["vår", "vårt", "våre"], Pl2: ["deres", "deres", "deres"], Pl3: ["deres", "deres", "deres"] };
  const SME_GEN_P = wordMap({ mu: "Sg1", du: "Sg2", su: "Sg3", min: "Pl1", din: "Pl2", sin: "Pl3", munno: "Pl1", dudno: "Pl2", sudno: "Pl3" });
  const NOB_OBJ = { Sg1: "meg", Sg2: "deg", Sg3: "ham/henne", Pl1: "oss", Pl2: "dere", Pl3: "dem" };
  if (settings.lang === "nob") toks.forEach((tok, i) => {
    const per = SME_GEN_P[(tok.clean || "").toLowerCase()];
    let nx = toks[i + 1], f = nx?.ctx?.f;
    if (!per || tok.fixed || /[,.;:!?]/.test(tok.punct || "") || !nx || nx.fixed) return;
    const nxw = (nx.clean || "").toLowerCase(), cur0 = String(nx.opts?.[nx.choice || 0] || "");
    // mu nammii = i navnet mitt; mu ruovttus = hjemme hos meg
    if (nxw === "nammii") { set(tok, ""); set(nx, `i navnet ${NOB_POSS[per][1]}`); return; }
    if (nx.ctx?.pos === "Adv" && cur0 === "hjemme") { set(tok, ""); set(nx, `hjemme hos ${NOB_OBJ[per]}`); return; }
    // Adjektiivi välissä: omistussana edelle, adjektiivin heikko muoto ja epämääräinen substantiivi (mu stuorra viessu =
    // mitt store hus, du boares beana = din gamle hund)
    const adj = nx.ctx?.pos === "A" && (nx.ctx.tags || []).includes("Attr") ? nx : null;
    if (adj) {
      const n2 = toks[i + 2], f2 = n2?.ctx?.f, fa = adj.ctx.f;
      if (!n2 || n2.fixed || n2.ctx?.pos !== "N" || !f2 || !fa?.Pl || n2.name || n2.unknown) return;
      const pl2 = (n2.ctx.tags || []).some((x) => x.startsWith("Pl"));
      const neut2 = /et$/.test(String(f2["Sg+Def"] || "").split(/ \/ |\//)[0]);
      const poss2 = NOB_POSS[per][pl2 ? 2 : neut2 ? 1 : 0];
      set(tok, /^\p{Lu}/u.test(tok.clean || "") ? capitalize(poss2) : poss2);
      set(adj, String(fa.Pl).split(/ \/ |\//)[0]);
      return;
    }
    if (nx.ctx?.pos !== "N" || !f || nx.name || nx.unknown) return;
    const ws = String(nx.opts?.[nx.choice || 0] || "").split(" "), last = (ws.pop() || "").toLowerCase();
    const pl = (nx.ctx.tags || []).some((x) => x.startsWith("Pl"));
    const key = pl ? "Pl+Indef" : "Sg+Indef";
    if (!String(f[key] || "").toLowerCase().split(/ \/ |\//).includes(last)) return;
    const def = String(f[key.replace("Indef", "Def")] || "").split(/ \/ |\//)[0];
    if (!def) return;
    const neut = /et$/.test(String(f["Sg+Def"] || "").split(/ \/ |\//)[0]);
    const poss = NOB_POSS[per][pl ? 2 : neut ? 1 : 0];
    set(tok, "");
    // Omistaja genetiivissä ja omistettava perässä: mu áhči viessu = min fars hus (ei "faren min hus"; yötyö 10.12.)
    const n2 = toks[i + 2], f2 = n2?.ctx?.f, nt = nx.ctx.tags || [];
    if (n2 && !/[,.;:!?]/.test(nx.punct || "") && !n2.fixed && !n2.name && !n2.unknown && n2.ctx?.pos === "N" && f2 && nt.some((x) => /^(Sg|Pl)\+Gen$/.test(x)) && !nt.some((x) => /Nom$/.test(x)) && (n2.ctx.tags || []).some((x) => /^(Sg|Pl)\+Nom$/.test(x))) {
      const pl2 = (n2.ctx.tags || []).some((x) => x.startsWith("Pl")) && !(n2.ctx.tags || []).some((x) => x.startsWith("Sg")), k2 = pl2 ? "Pl" : "Sg";
      const ws2 = String(n2.opts?.[n2.choice || 0] || "").split(" "), last2 = (ws2.pop() || "").toLowerCase();
      const def2 = String(f2[`${k2}+Def`] || "").split(/ \/ |\//)[0];
      if (def2 && ws2.length === 0 && String(f2[`${k2}+Indef`] || "").toLowerCase().split(/ \/ |\//).includes(last2)) {
        // s-genetiivi kuten sanakirjan esimerkeissä (mine foreldres gudsønn, min fars hus)
        const ind1 = String(f[key] || "").split(/ \/ |\//)[0], g1 = [poss, ...ws, ind1 + (/s$/.test(ind1) ? "" : "s")].join(" ");
        set(nx, /^\p{Lu}/u.test(tok.clean || "") ? capitalize(g1) : g1); set(n2, String(n2.opts?.[n2.choice || 0] || "").toLowerCase());
        return;
      }
    }
    set(nx, [...ws, def, poss].join(" "));
  });
  // sámi substantiivin edellä: kieli saamen (sámi giella = saamen kieli), muuten saamelainen samassa sijassa ja luvussa
  // (sámi kultuvra = saamelainen kulttuuri, sámi servodagas = saamelaisessa yhteiskunnassa; sanaparitesti 2026-12-01)
  if (settings.lang === "fin") toks.forEach((tok, i) => {
    const nx = toks[i + 1];
    if ((tok.clean || "").toLowerCase() !== "sámi" || tok.fixed || nx?.ctx?.pos !== "N" || /[,.;:!?]/.test(tok.punct || "")) return;
    const cap = (x) => (/^\p{Lu}/u.test(tok.clean || "") ? capitalize(x) : x);
    // Kieli: saamen kieli; muut saamelainen samassa sijassa (dološ sámi oskkus = muinaisessa saamelaisessa uskossa)
    if (/giella$/.test(nx.ctx.lemma || "")) { set(tok, cap("saamen")); return; }
    const cur = (nx.opts?.[nx.choice || 0] || "").toLowerCase(), f = nx.ctx.f || {};
    const key = Object.keys(f).find((k) => k !== "__word" && String(f[k] || "").toLowerCase().split(" / ").includes(cur));
    const sf = key && (translationForms("fin", "saamelainen", "A") || translationForms("fin", "saamelainen", "N"))?.[key];
    if (sf) set(tok, cap(String(sf).split(" / ")[0]));
  });
  // eanaš monikon edellä = useimmat (eanaš olbmot = useimmat ihmiset)
  if (settings.lang === "fin") toks.forEach((tok, i) => {
    const nx = toks[i + 1];
    if ((tok.clean || "").toLowerCase() === "eanaš" && !tok.fixed && nx?.ctx?.pos === "N" && (nx.ctx.tags || []).includes("Pl+Nom")) set(tok, /^\p{Lu}/u.test(tok.clean) ? "Useimmat" : "useimmat");
  });
  // Yksikön 1. persoona, ei partisiippi: Muitalan dutnje = Kerron sinulle, ei "Kertonut" (ei leat-verbiä, kieltoa eikä toista
  // verbiä edellä samassa lauseessa; yötesti 2026-12-03). Persoonaton fertet ja galgat ilman pronominia: minun täytyy / pitää.
  if (settings.lang === "fin" && settings.ocrFrom === "sme") toks.forEach((tok, i) => {
    const to = tok.ctx?.tagOf, stop = (t) => /[,.;:!?]/.test(t?.punct || "");
    if (!to || tok.fixed || tok.ctx.pos !== "V") return;
    let s = i; while (s > 0 && !stop(toks[s - 1])) s--;
    const cur = tok.opts?.[tok.choice || 0], before = toks.slice(s, i), low = (t) => (t?.clean || "").toLowerCase();
    // Nominatiivin edellä partisiippi on määrite (presideantta mieđihan árpmiheapmi = presidentin myöntämä armahdus)
    const nt = !stop(tok) && toks[i + 1]?.ctx, attr = nt?.pos === "N" && nt.tags?.some((x) => /^(Sg|Pl)\+Nom$/.test(x)) && !nt.tags.some((x) => /Acc$/.test(x));
    // Yksi sana yksinään (kyltti): partisiippi (Giddejuvvon = Suljettu / Stengt / Closed, ei "suljetaan"; yötyö 10.12.)
    if (toks.filter((t) => /\p{L}/u.test(t.clean || "")).length === 1) {
      const o = tok.opts?.find((x) => /(^|\+)Pass\+PrfPrc$/.test(to.get(x) || ""));
      if (o && /Sg1$/.test(to.get(cur) || "")) { set(tok, o); return; }
    }
    if (!attr && to.get(cur) === "PrfPrc" && [...to.values()].includes("Ind+Prs+Sg1") && !toks.slice(0, i).some((t) => SME_LEAT.has(t.ctx?.lemma) || smeNeg(low(t)))
      && !before.some((t) => t.ctx?.pos === "V" || t.ctx?.pos === "N" && (t.ctx.tags || []).some((x) => /Nom$/.test(x)) || t.name)) {
      const o = tok.opts.find((x) => to.get(x) === "Ind+Prs+Sg1");
      if (o) set(tok, o);
    }
    const c = tok.opts?.[tok.choice || 0] || "";
    const g = { Sg1: "minun", Sg2: "sinun" }[(/^Ind\+(?:Prs|Prt)\+(Sg[12])$/.exec(to.get(c) || "") || [])[1]];
    if (!g || !/^(fertet|galgat)$/.test(tok.ctx.lemma) || before.some((t) => SME_PRON[low(t)] || smeNeg(low(t)))) return;
    if (tok.ctx.lemma === "galgat" && !/^pi(dän|dät|din|dit)$/.test(c)) return;
    const past = /Prt/.test(to.get(c)), v = tok.ctx.lemma === "fertet" ? (past ? "täytyi" : "täytyy") : past ? "piti" : "pitää";
    set(tok, /^\p{Lu}/u.test(tok.clean || "") ? `${capitalize(g)} ${v}` : `${g} ${v}`);
  });
  // Sama pronominin kanssa: Mun galggan mannat = minun pitää mennä (ei "minä pidän mennä"; korpuksen esimerkit 2026-12-03)
  const GEN_FIN = { mun: "minun", don: "sinun", son: "hänen", mii: "meidän", dii: "teidän", sii: "heidän", moai: "meidän", doai: "teidän", soai: "heidän" };
  if (settings.lang === "fin" && settings.ocrFrom === "sme") toks.forEach((tok, i) => {
    const prev = toks[i - 1], pr = (prev?.clean || "").toLowerCase(), c = tok.opts?.[tok.choice || 0] || "";
    if (tok.fixed || tok.ctx?.lemma !== "galgat" || tok.ctx.pos !== "V" || !GEN_FIN[pr] || prev.fixed || /[,.;:!?]/.test(prev.punct || "")) return;
    const m = /^(?:(pidän|pidät|pitää|pidämme|pidätte|pitävät)|(pidin|pidit|piti|pidimme|piditte|pitivät)|(pitäisi(?:n|t|mme|tte|vät)?))$/.exec(c);
    if (!m) return;
    set(prev, /^\p{Lu}/u.test(prev.clean || "") ? capitalize(GEN_FIN[pr]) : GEN_FIN[pr]);
    set(tok, m[1] ? "pitää" : m[2] ? "piti" : "pitäisi");
  });
  // lávet = olla tapana, tekijä adessiivissa (Boaresbárdni lávii gálgat = Vanhallapojalla oli tapana hoitaa, Mun lávven =
  // Minulla on tapana; ei "Poikamies olla tapana"; yötyö 09.12.)
  const ADE_FIN = { mun: "minulla", mon: "minulla", don: "sinulla", son: "hänellä", mii: "meillä", dii: "teillä", sii: "heillä", moai: "meillä", doai: "teillä", soai: "heillä" };
  const ADE_PER = { Sg1: "minulla", Sg2: "sinulla", Sg3: "hänellä", Pl1: "meillä", Pl2: "teillä", Pl3: "heillä", Du1: "meillä", Du2: "teillä", Du3: "heillä" };
  if (settings.lang === "fin" && settings.ocrFrom === "sme") toks.forEach((tok, i) => {
    // lávven + infinitiivi = lávet (yks. 1.), ei harvinainen lávvet "kaavoittaa" (Mun lávven čuoigat = Minulla on tapana hiihtää)
    const nxC = toks[i + 1]?.ctx, nxInf = nxC?.pos === "V" && [...(nxC.tags || []), ...(nxC.tagOf ? nxC.tagOf.values() : [])].includes("Inf") && !/[,.;:!?]/.test(tok.punct || "");
    const sg1 = tok.ctx?.lemma === "lávvet" && /^lávven$/i.test(tok.clean || "") && nxInf;
    if (!tok.ctx || tok.fixed || !(sg1 || tok.ctx.lemma === "lávet" && /^olla tapana$/.test(tok.opts?.[tok.choice || 0] || "")) || tok.ctx.pos !== "V") return;
    const m = sg1 ? [null, "Prs", "Sg1"] : /^Ind\+(Prs|Prt)\+(\w+)$/.exec((tok.ctx.tags || []).find((x) => /^Ind\+(Prs|Prt)\+/.test(x)) || "");
    if (!m) return;
    const v = m[1] === "Prt" ? "oli tapana" : "on tapana", prev = toks[i - 1], pr = (prev?.clean || "").toLowerCase(), stopP = /[,.;:!?]/.test(prev?.punct || "");
    const capF = (x, t) => (/^\p{Lu}/u.test(t?.clean || "") ? capitalize(x) : x);
    if (prev && !stopP && !prev.fixed && ADE_FIN[pr]) { set(prev, capF(ADE_FIN[pr], prev)); set(tok, v); return; }
    if (prev && !stopP && !prev.fixed && prev.ctx?.pos === "N" && (prev.ctx.tags || []).some((x) => /Nom$/.test(x)) && prev.ctx.f) {
      const pl = (prev.ctx.tags || []).some((x) => x === "Pl+Nom") && !(prev.ctx.tags || []).some((x) => x === "Sg+Nom");
      const ade = String(prev.ctx.f[pl ? "Pl+Ade" : "Sg+Ade"] || "").split(" / ")[0];
      if (ade) { set(prev, capF(ade, prev)); set(tok, v); return; }
    }
    // Ei subjektia ennen (Lávven čuoigat = Minulla on tapana hiihtää): persoonasta, jos lauseen alussa
    if ((!prev || stopP) && ADE_PER[m[2]] && m[2] !== "Sg3") set(tok, capF(ADE_PER[m[2]] + " " + v, tok));
  });
  // vázzit skuvlla = käydä koulua (ei "kävelee koulun"), ollut + monikko = paljon + monikon partitiivi (ollut girjjit =
  // paljon kirjoja); yötyö 09.12.
  if (settings.lang === "fin" && settings.ocrFrom === "sme") toks.forEach((tok, i) => {
    const nx = toks[i + 1];
    if (!nx || nx.fixed || /[,.;:!?]/.test(tok.punct || "") || tok.fixed) return;
    const nl = `${nx.ctx?.lemma || ""} ${(nx.clean || "").toLowerCase()}`, nf = nx.ctx?.f;
    if (tok.ctx?.lemma === "vázzit" && tok.ctx.pos === "V" && /(skuvla|skuvlla|universitehta|kursa|kurssa)\b/.test(nl) && nf && !(nx.ctx.tags || []).some((x) => /(Loc|Ill|Com)$/.test(x))) {
      const tag = tok.ctx.tagOf?.get(tok.opts?.[tok.choice || 0]), kf = translationForms("fin", "käydä", "V"), form = tag && kf && finPhrase(tag, "V", kf, false);
      const par = String(nf["Sg+Par"] || "").split(" / ")[0];
      if (form && par) { set(tok, /^\p{Lu}/u.test(tok.clean || "") ? capitalize(form) : form); set(nx, par); }
      return;
    }
    if ((tok.clean || "").toLowerCase() === "ollut" && nx.ctx?.pos === "N" && nf && (nx.ctx.tags || []).some((x) => /^Pl\+(Nom|Acc|Gen)$/.test(x))) {
      const par = String(nf["Pl+Par"] || "").split(" / ")[0];
      if (par) { set(tok, /^\p{Lu}/u.test(tok.clean || "") ? "Paljon" : "paljon"); set(nx, par); }
    }
  });
  // Lukusana taipuu substantiivin sijassa (njealji riikkas = neljässä maassa) ja on nominatiivissa partitiivin edellä
  // (golmma beaivvi = kolme päivää, ei "kolmen päivää"); yötyö 09.12.
  if (settings.lang === "fin" && settings.ocrFrom === "sme") toks.forEach((tok, i) => {
    const nx = toks[i + 1], f = tok.ctx?.f, nf = nx?.ctx?.f;
    if (tok.ctx?.pos !== "Num" || tok.fixed || tok.ruleLock || !f || !nx || nx.fixed || nx.ctx?.pos !== "N" || !nf || /[,.;:!?]/.test(tok.punct || "")) return;
    if (/^(okta|akta)$/.test(tok.ctx.lemma || "")) return;
    const cur = String(nx.opts?.[nx.choice || 0] || "").toLowerCase();
    const key = Object.keys(nf).find((k) => k !== "__word" && /^Sg\+/.test(k) && String(nf[k] || "").toLowerCase().split(" / ").includes(cur));
    if (!key) return;
    const st = nx.ctx.tags || [], n2 = toks[i + 2], n2p = !/[,.;:!?]/.test(nx.punct || "") && n2?.ctx?.pos;
    // Saamen sijan pitää vastata suomen sijaa (mánu = kuukautta, ei "kolmessa kuussa"); genetiiviattribuutti (viđa minuhta
    // geahčen = viiden minuutin kuluttua, čuođi jagi boares) ei muutu nominatiiviksi
    const caseOk = /^Sg\+(Ine|Ela|Ade|Abl)$/.test(key) ? st.some((x) => /Loc$/.test(x)) : /^Sg\+(Ill|All)$/.test(key) ? st.some((x) => /Ill$/.test(x)) : /^Sg\+Ess$/.test(key) ? st.some((x) => /Ess$/.test(x)) : false;
    const parOk = key === "Sg+Par" && st.some((x) => /Acc$/.test(x)) && !["Po", "A", "Pr", "Adv"].includes(n2p || "") && !(n2p === "N" && (n2.ctx.tags || []).some((x) => /Nom$/.test(x))) && !SENT_POSTPOS[(n2?.clean || "").toLowerCase()];
    const want = parOk ? "Sg+Nom" : caseOk ? key : null;
    const form = want && String(f[want] || "").split(" / ")[0];
    if (form) set(tok, /^\p{Lu}/u.test(tok.clean || "") ? capitalize(form) : form);
  });
  // dilli: omistuslauseessa ilman määritettä aika (Mus ii leat dilli = minulla ei ole aikaa, Lea go dus dilli? = onko sinulla
  // aikaa?), muuten tilanne, ei olotila (korpuksen esimerkit 2026-12-03; kumpikin on sanakirjan oma vastine)
  if (settings.lang === "fin" && settings.ocrFrom === "sme") toks.forEach((tok, i) => {
    // áigi samoin: Jos mus livččii áigi = Jos minulla olisi aikaa (ennen "aika"; testi 10.12.)
    if (tok.ctx?.lemma === "áigi" && (tok.clean || "").toLowerCase() === "áigi" && !tok.fixed && i > 0) {
      const prev = toks[i - 1], pw = (prev?.clean || "").toLowerCase(), near = toks.slice(Math.max(0, i - 4), i);
      if (near.some((t) => SME_LEAT.has(t.ctx?.lemma)) && near.some((t) => SME_LOC_PRON[(t.clean || "").toLowerCase()]) && (SME_LEAT.has(prev.ctx?.lemma) || SME_LOC_PRON[pw])) set(tok, "aikaa");
      return;
    }
    if (tok.ctx?.lemma !== "dilli" || tok.ctx.pos !== "N" || tok.fixed || tok.ruleLock && !(tok.opts || []).some((o) => /^olotil/.test(o))) return;
    const prev = toks[i - 1], pw = (prev?.clean || "").toLowerCase(), near = toks.slice(Math.max(0, i - 4), i);
    if ((tok.clean || "").toLowerCase() === "dilli" && near.some((t) => SME_LEAT.has(t.ctx?.lemma)) && near.some((t) => SME_LOC_PRON[(t.clean || "").toLowerCase()])
      && (SME_LEAT.has(prev.ctx?.lemma) || SME_LOC_PRON[pw])) { set(tok, "aikaa"); return; }
    const o = /^olotil/i.test(tok.opts?.[tok.choice || 0] || "") && tok.opts.find((x) => /^tilan(ne|te)/i.test(x));
    if (o) set(tok, /^\p{Lu}/u.test(tok.clean || "") && i === 0 ? capitalize(o) : o);
  });
  // Kysymys erillisellä go-sanalla: Lea go dus dilli? = Onko sinulla aikaa? (ennen "On kun sinulla"); vain kysymysmerkillä
  // päättyvän lauseen alussa heti verbin tai kieltoverbin jälkeen
  if (settings.lang === "fin" && settings.ocrFrom === "sme") toks.forEach((tok, i) => {
    const v = toks[i - 1], stop = (t) => /[,.;:!?]/.test(t?.punct || "");
    if ((tok.clean || "").toLowerCase() !== "go" || tok.fixed || tok.mweTail || stop(tok) || !v || v.fixed || v.mweTail || stop(v)) return;
    if (i - 1 > 0 && !stop(toks[i - 2])) return;
    let e = i; while (e < toks.length - 1 && !/[.!?]/.test(toks[e].punct || "")) e++;
    const w = (v.clean || "").toLowerCase(), to = v.ctx?.tagOf, cap = /^\p{Lu}/u.test(v.clean || "");
    if (!/\?/.test(toks[e].punct || "") || !(v.ctx?.pos === "V" || smeNeg(w))) return;
    // Verbin persoona: pronomini go-sanan jälkeen (leat go don = oletko sinä), muuten yksikön 2. (liikot go = pidätkö, ei infinitiivi)
    const sj = SME_PRON[(toks[i + 1]?.clean || "").toLowerCase()];
    let c = v.opts?.[v.choice || 0] || "";
    if (w === "leat" && sj) c = { Sg2: "olet", Pl1: "olemme", Pl2: "olette", Du1: "olemme", Du2: "olette" }[sj] || c;
    else if (to?.get(c) === "Inf") {
      c = v.opts.find((x) => to.get(x) === `Ind+Prs+${sj || "Sg2"}`) || c;
      if (!sj && v.ctx.lemma === "fertet" && to.get(c) === "Ind+Prs+Sg2") c = "sinun täytyy";
    }
    if (!c) return;
    if (cap) c = capitalize(c);
    const ko = (x) => x + (/[aou]/i.test(x) ? "ko" : "kö"), m = /^(minun|sinun) (\S+)$/i.exec(c);
    set(v, m ? capitalize(`${ko(m[2])} ${m[1].toLowerCase()}`) : c.replace(/^\S+/, ko)); set(tok, "");
  });
  // Liikeverbi + infinitiivi = tarkoitus: manan borrat = menen syömään / går for å spise, bohte geahččat = tulivat katsomaan
  // (yötyö 10.12.). Välissä saa olla yksi adverbi (mana dál nohkkat). Suomeksi -maan-muoto taivutustaulusta, ei arvata.
  const MOTION = new Set(["mannat", "boahtit", "vuolgit", "máhccat", "fitnat", "viehkat", "ruohttat", "mátkkoštit", "johtit"]);
  if ((settings.lang === "fin" || settings.lang === "nob") && settings.ocrFrom === "sme") toks.forEach((tok, i) => {
    const to = tok.ctx?.tagOf, stop = (t) => /[,.;:!?]/.test(t?.punct || "");
    if (!to || tok.fixed || tok.mweTail || tok.ctx.pos !== "V" || i < 1) return;
    const c = tok.opts?.[tok.choice || 0] || "";
    if (to.get(c) !== "Inf") return;
    // Välissä enintään kolme adverbia tai paikan sijamuotoista nominia (Mii mannat ihttin vuovdái murjet = menemme huomenna
    // metsään poimimaan marjoja; käyttäjä 13.12., yötesti)
    let k = i - 1;
    const between = (t) => t && !stop(t) && (t.ctx?.pos === "Adv" || ((t.ctx?.pos === "N" || t.ctx?.pos === "Prop") && /(^|\+)(Ill|Loc)(\+|$)/.test(String(t.ctx?.tags || ""))));
    for (let n = 0; n < 3 && k > 0 && between(toks[k]); n++) k--;
    const v = toks[k];
    if (!v || stop(v) || !MOTION.has(v.ctx?.lemma) || v.ctx?.tagOf?.get(v.opts?.[v.choice || 0] || "") === "Inf") return;
    if (settings.lang === "fin") {
      const base = c.split(" ")[0], row = all("SELECT forms FROM fin_forms WHERE word = ? AND pos = 'V'", [base])[0];
      const m = row && (row.forms.split(";").find((x) => x.startsWith("InfMa+Ill=")) || "").split("=")[1];
      if (m) set(tok, [m.split("/")[0], ...c.split(" ").slice(1)].join(" "));
    } else if (/^å \p{Ll}/u.test(c) && v.ctx.lemma !== "boahtit" && !toks.slice(0, k).some((t) => smeNeg((t.clean || "").toLowerCase()))
      && !/^Imprt/.test(v.ctx?.tagOf?.get(v.opts?.[v.choice || 0] || "") || "")) set(tok, "for " + c);  // boahtit + inf = kommer til å / for å: ei arvata
  });
  // Persoonaton täytyä (fertet): Mii fertet johttát = Meidän täytyy lähteä (ei *Me täydymme; kieliajo 2026-11-28).
  // Saamen persoonapronomini edellä: pronomini genetiiviin ja verbi yksikön 3. persoonaan.
  const SME_GEN_FIN = { mun: "minun", don: "sinun", son: "hänen", mii: "meidän", dii: "teidän", sii: "heidän", moai: "meidän", doai: "teidän", soai: "heidän" };
  if (settings.lang === "fin") toks.forEach((tok, i) => {
    const o = tok.opts?.[tok.choice || 0] || "", m = /^täy(d|t)y(n|t|y|mme|tte|vät|in|it|i|imme|itte|ivät|isin|isit|isi|isimme|isitte|isivät)$/.exec(o);
    const prev = toks[i - 1], pr = (prev?.clean || "").toLowerCase();
    if (!m || tok.fixed || !SME_GEN_FIN[pr] || /[,.;:!?]/.test(prev.punct || "")) return;
    const past = /^(in|it|i|imme|itte|ivät)$/.test(m[2]), cond = /^is/.test(m[2]);
    set(prev, (/^\p{Lu}/u.test(prev.clean || "") ? capitalize : (x) => x)(SME_GEN_FIN[pr]));
    set(tok, cond ? "täytyisi" : past ? "täytyi" : "täytyy");
  });
  // Kieltoverbi liitteen kanssa suomeksi (testi 2026-11-28: Ingo mun oaččo? = Ingo minä saa?, Mun inge dieđe = Minä enkä
  // tiedä, itge ja eaige tuntemattomia): -go = enkö, -han = enhän, -son/-goson/-gohan = enköhän. -ge saman persoonan
  // pronominin vieressä = pronomini + -kaan (Mun inge dieđe / Inge mun dieđe = Minäkään en tiedä), muuten enkä (lauseen alku)
  if (settings.lang === "fin") toks.forEach((tok, i) => {
    const w = (tok.clean || "").toLowerCase();
    const m = /^(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai)(go|ge|han|son|goson|gohan)$/.exec(w);
    if (!m || tok.fixed) return;
    const [, neg, cl] = m, aux = SME_NEG_FIN[neg], cap = /^\p{Lu}/u.test(tok.clean || "");
    const cp = (x, c) => (c ? capitalize(x) : x);
    tok.unknown = false; tok.name = false;  // Ingo, Inge ovat myös nimiä
    if (cl !== "ge") { set(tok, cp(aux + { go: "kö", han: "hän", son: "köhän", goson: "köhän", gohan: "köhän" }[cl], cap)); return; }
    const prev = toks[i - 1], next = toks[i + 1];
    const pronOf = (t) => { const p = (t?.clean || "").toLowerCase(); return SME_PRON[p] && SME_NEG_PERSON[neg] === SME_PRON[p] && SME_KAAN_FIN[p] ? p : null; };
    const pp = prev && !/[,.;:!?]/.test(prev.punct || "") ? pronOf(prev) : null;
    const np = !pp && next && !/[,.;:!?]/.test(tok.punct || "") ? pronOf(next) : null;
    if (pp) { set(prev, cp(SME_KAAN_FIN[pp], /^\p{Lu}/u.test(prev.clean || ""))); set(tok, aux); }
    else if (np) { set(tok, cp(aux, cap)); set(next, SME_KAAN_FIN[np]); }
    else set(tok, cp(aux + "kä", cap));
  });
  // Norjaksi substantiivin genetiivi + mielas = etter farens mening (ei "far i sinnet")
  if (settings.lang === "nob") toks.forEach((tok, i) => {
    const prev = toks[i - 1], c = prev?.ctx, gen = c?.f?.["Sg+Def"];
    if ((tok.clean || "").toLowerCase() !== "mielas" || c?.pos !== "N" || !(c.tags || []).includes("Sg+Gen") || !gen || /s$/.test(gen)
      || /[,.;:!?]/.test(prev.punct || "") || ["A", "Pron"].includes(toks[i - 2]?.ctx?.pos)) return;
    set(prev, `etter ${gen}s`); set(tok, "mening");
  });
}
// Kieltoverbin jälkeinen muoto (ii álgán = ei alkanut): "(ei) …" vain, kun edellinen sana on kieltoverbi; muuten
// sama muoto on partisiippi (leat álgán = ovat alkaneet), joten "(ei)"-vaihtoehdot pois tai viimeisiksi
const SME_NEG = new Set(["in", "it", "ii", "ean", "eahppi", "eaba", "eat", "ehpet", "eai", "ale", "allet", "alli", "allo", "allos", "allot"]);
// Monikon ja duaalin kieltoverbit (eat mii = emme me, eaba soai = eivät he kaksi), myös -ge-liitteellä
const SME_NEG_PL = /^(eat|ehpet|eai|eaba|eahppi|ean)(ge)?$/;
// Myös -ge-liitteellä (iige = eikä, inge = enkä, eaige = eivätkä)
// Myös -go ja -han (inhan mun mana = en minä mene; yötesti 2026-12-03)
const smeNeg = (x) => SME_NEG.has(x) || SME_NEG.has((x || "").replace(/(ge|go|han)$/, ""));
function sentNegOrder(opts, prev) {
  const neg = opts.filter((o) => /^\(ei\)\s/.test(o)), other = opts.filter((o) => !/^\(ei\)\s/.test(o));
  if (!neg.length) return opts;
  if (settings.ocrFrom === "sme" && smeNeg(prev)) return [...neg.map((o) => o.replace(/^\(ei\)\s+/, "")), ...other];
  return other.length ? other : opts;
}
// Verbin muoto lauseyhteyden mukaan (leat = olet / olemme / ovat / ei ole / olla): kieltoverbin jälkeen kieltomuoto
// (ii leat = ei ole), persoonapronominin jälkeen sen persoona (mii leat = olemme), apuverbin jälkeen infinitiivi
// (sáhttá leat = voi olla), muuten ensin 3. persoona, infinitiivi ja partisiippi (leat álgán = alkanut)
const SME_PRON = wordMap({ mun: "Sg1", don: "Sg2", son: "Sg3", moai: "Du1", doai: "Du2", soai: "Du3", mii: "Pl1", dii: "Pl2", sii: "Pl3" });
// Kieltoverbi suomeksi, sen persoona ja persoonapronomini -kaan-liitteellä (sentIdioms: Minäkään en tiedä)
const SME_NEG_FIN = wordMap({ in: "en", it: "et", ii: "ei", ean: "emme", eahppi: "ette", eaba: "eivät", eat: "emme", ehpet: "ette", eai: "eivät" });
const SME_NEG_PERSON = wordMap({ in: "Sg1", it: "Sg2", ii: "Sg3", ean: "Du1", eahppi: "Du2", eaba: "Du3", eat: "Pl1", ehpet: "Pl2", eai: "Pl3" });
const SME_KAAN_FIN = wordMap({ mun: "minäkään", don: "sinäkään", son: "hänkään", mii: "mekään", dii: "tekään", sii: "hekään" });
const SME_MODAL = new Set(["sáhttit", "galgat", "áigut", "berret", "fertet", "háliidit", "oažžut", "máhttit", "viggat", "dárbbašit", "lohpidit"]);
// Norjan vastine, joka osuu useimmin, kun sanakirjan ensimmäinen käännös on harvinainen (ovddidit: gå for fort -> fremme).
// Laskettu GiellaLT:n vapaan rinnakkaisaineiston sanaluvuista (64 492 lauseparia, ei testilauseita), valittu käsin; vaihtoehdot sanakirjan omia.
// Vain Lause saame -> norja: sanakortti ja haku ennallaan.
const NOB_PREF = {
  N: { "guovlu": "område", "doarjja": "støtte", "guovddáš": "senter", "vuođđu": "grunn", "ásahus": "institusjon", "dutkan": "forskning", "ortnet": "ordning", "beroštupmi": "interesse", "dássi": "nivå", "oahppu": "utdanning", "diehtu": "informasjon", "ossodat": "avdeling", "joavku": "gruppe", "čoavddus": "løsning", "gulaskuddan": "høring", "bargojoavku": "arbeidsgruppe", "buolva": "generasjon", "báikegoddi": "lokalsamfunn", "árvvoštallan": "vurdering", "ovddasteaddji": "representant", "čađaheapmi": "gjennomføring", "vuolggasadji": "utgangspunkt", "ásaheapmi": "etablering", "suodjalus": "forsvar", "čoahkkinjođiheaddji": "møteleder", "váldi": "myndighet", "valáštallan": "idrett", "bálká": "lønn", "ofelaš": "veiviser", "orohat": "reinbeitedistrikt", "áddejupmi": "forståelse", "doaba": "begrep", "giellabálkkašupmi": "språkpris", "oassálastin": "deltakelse", "eaktu": "vilkår", "suorgi": "felt", "sisabahkken": "inngrep", "dienas": "inntekt", "čuokkis": "punkt", "searvan": "deltakelse", "dáhttu": "vilje", "eanadat": "landskap", "ráva": "anbefaling", "sohkabuolva": "generasjon", "earri": "kvote", "bagadallan": "veiledning", "dohkkeheapmi": "anerkjennelse", "johka": "elv", "mielddus": "vedlegg", "rusttet": "anlegg", "máŋggabealatvuohta": "mangfold", "riidu": "konflikt", "gulahallančoahkkin": "dialogmøte", "duodji": "håndverk", "fágasuorgi": "fagområde", "nuortalaš": "skoltesame", "dahku": "handling", "vearredahku": "overgrep", "duođaštus": "dokumentasjon", "biebmodoallu": "kosthold", "oahppofálaldat": "utdanningstilbud", "guovddášbellodat": "senterparti", "ovdagovva": "forbilde", "giellaovdáneapmi": "språkutvikling", "vássánáigi": "fortid", "meahcásteapmi": "utmarksbruk", "čoahkkinortnet": "forretningsorden", "luohkká": "klasse", "ovttaárvosašvuohta": "likeverd", "čoahkkinlatnja": "møterom", "málle": "modell", "submi": "beløp", "bargosuorgi": "arbeidsområde", "areálageavaheapmi": "arealbruk", "galba": "skilt", "dássedeaddu": "balanse", "bargoveahka": "stab", "váldobargu": "hovedoppgave", "boaldámuš": "drivstoff", "kulturmáhttu": "kulturkunnskap", "ágga": "argument", "doaibmannákca": "funksjonsevne", "gieddebargu": "feltarbeid", "čiekŋudeapmi": "fordypning", "rumaš": "kropp", "deaivvadanbáiki": "møtested", "vuođđoávnnas": "råvare", "árvohuksen": "verdiskaping", "lassiealáhus": "tilleggsnæring", "gássa": "gass", "ođasmahttin": "modernisering", "hálddašeaddji": "forvalter", "finánsalávdegoddi": "finanskomité", "ovttaolbmofitnodat": "enkeltmannsforetak", "váldočálli": "generalsekretær", "biebmosihkarvuohta": "matsikkerhet", "rehket": "faktura", "kulturovdanbuktin": "kulturuttrykk", "oktavuođadiehtu": "kontaktinformasjon", "duodjedoaibma": "duodjivirksomhet", "gelbbolašvuođadárbu": "kompetansebehov", "eanadoallošiehtadus": "jordbruksavtale", "árvalus": "forslag", "mánnu": "måned", "lávdegoddi": "utvalg",  },
  V: { "juolludit": "bevilge", "ovddidit": "fremme", "árvvoštallat": "vurdere", "meannudit": "behandle", "searvat": "delta", "guoskat": "gjelde", "lágidit": "arrangere", "vásihit": "oppleve", "dárbbašit": "trenge", "hálddašit": "forvalte", "mearkkašit": "bety", "dáhpáhuvvat": "skje", "lasihit": "øke", "ovddastit": "representere", "váikkuhit": "påvirke", "čielggadit": "utrede", "seailluhit": "bevare", "gieđahallat": "behandle", "geatnegahttit": "forplikte", "bisuhit": "opprettholde", "ovdanbuktit": "presentere", "eaktudit": "forutsette", "ollašuhttit": "oppfylle", "deattuhit": "vektlegge", "soahpat": "bli enig", "heivet": "passe", "dutkat": "forske", "muddet": "regulere", "láhčit": "tilrettelegge", "fátmmastit": "omfatte", "geahpedit": "redusere", "njulget": "rette opp", "gulahallat": "kommunisere", "guoskkahit": "berøre", "čuvget": "belyse", "bagadallat": "veilede", "áimmahuššat": "ta vare på", "rávvet": "anbefale", "geassit": "trekke", "vurket": "lagre", "válddahallat": "beskrive", "gillát": "lide", "hilgut": "avvise", "gáržžidit": "begrense", "doaimmahit": "utføre", "aiddostahttit": "presisere", "rihkkut": "bryte", "vajálduhttit": "glemme", "gudnejahttit": "hedre", "máhcahit": "tilbakeføre", "birget": "klare seg", "guossohit": "servere", "logahallat": "registrere", "čorget": "rydde", "geahpidit": "redusere", "beassat": "få", "boradit": "spise", "stoahkat": "leke", "giddet": "lukke", "dohkkehit": "godkjenne" },
  A: { "nanus": "sterk", "jahkásaš": "årlig", "siskkáldas": "intern", "lagas": "nær", "beaktil": "effektiv", "bistevaš": "fast", "mávssolaš": "viktig", "bissovaš": "permanent", "olmmošlaš": "menneskelig", "govdat": "bred", "dohkketmeahttun": "uakseptabel", "dáláš": "eksisterende", "jođán": "rask", "dološ": "gammel", "čeavlái": "stolt", "vielgat": "hvit", "hearki": "sårbar" },
  Adv: { "bures": "godt", "juste": "nettopp", "sakka": "svært", "aiddo": "nettopp", "vejolaččat": "eventuelt", "easkka": "først" },
};
// Lisää norjan vastineita samalla laskulla, koneellisesti: GiellaLT:n rinnakkaisaineisto (85 143 lauseparia ilman Raamattua
// ja testilauseita), sanakirjan oma vaihtoehto vähintään 2× ja 5 kertaa useammin kuin ensimmäinen. Testijoukossa haitalliset
// poistettu (ollu, áigut, doalahit, sadji…); erillinen testijoukko 54.28 -> 54.44 (34 parempaa, 20 huonompaa).
// Lokatiivi = på eikä i (på kontoret, på konferansen): GiellaLT:n rinnakkaisaineistossa på vähintään 2× ja 3 kertaa yleisempi
const NOB_LOC_PAA = new Set(["allaskuvla", "arena", "bachelordássi", "bargosadji", "buohcceviessu", "báiki", "duogáš", "duottar", "duovdda", "dálkkádatnjunuščoahkkin", "dásseárvosuorgi", "eana", "festivála", "fágaseminára", "galleriija", "gierdomátki", "girdišillju", "girjjálašvuohta", "hotealla", "institušuvdna", "interneahtta", "interneahttasiidu", "jienastankoarta", "jienastanlihppu", "kantuvra", "kino", "konferánsa", "kultursuorgi", "kulturviessu", "kursa", "listaevttohus", "listu", "lávdi", "masterdássi", "mastergrádadássi", "ministtarčoahkkin", "mobiila", "neahtta", "neahttabáiki", "neahttasiidu", "njunuščoahkkin", "nuoraidceahkki", "oahpposuorgi", "oasseáigi", "olgomusea", "ollesáigi", "ođđahutkan", "politihkkasuorgi", "preassakonferánsa", "rahpan", "riddu", "ruovttusiidu", "ráđđeviessu", "ráđđečoahkkin", "seaidni", "seminára", "servodatarena", "servodatdássi", "siidu", "suolu", "sámekonferánsa", "telefovdna", "universitehta", "vuohki", "vuođđovuogádat", "válgadiggi", "válgakoarta", "válgalista", "álbmotčoahkkin", "ámmátdássi", "šloahtta"]);
const SUBJ_NB_ALL = /(^|\s)(jeg|du|han\/hun|han|hun|vi|dere|de|det|man)$/i;
const NOB_AUTO = {
  N: {"dilli": "situasjon", "jienastuslohku": "valgmanntall", "visti": "bygning", "jietna": "stemme", "sárdni": "tale", "čilgehus": "redegjørelse", "johtu": "gang", "ávnnas": "materiale", "deaddu": "vekt", "guolásteapmi": "fiske", "bivdu": "fiske", "vuođđoealáhus": "primærnæring", "lohkan": "opptelling", "lasáhus": "økning", "fuomášupmi": "oppmerksomhet", "rihkkun": "brudd", "noađđi": "belastning", "fápmudus": "fullmakt", "iešmearridanvuoigatvuohta": "selvbestemmelse", "ahtanuššan": "utvikling", "rahčamuš": "kamp", "geahčastat": "oversikt", "sirdin": "overføring", "čuolbma": "problemstilling", "bearráigeahčču": "kontroll", "almmuhus": "kunngjøring", "olahus": "milepæl", "vuhtiiváldin": "hensyn", "joatkka": "videreføring", "šládja": "art", "sodju": "legning", "kultursuorgi": "kulturfelt", "dearvvuohta": "hilsen", "nuorta": "øst", "ráidu": "serie", "áššedovdi": "sakkyndig", "árja": "innsats", "čálgu": "velferd", "olmmošlohku": "folketall", "mátkeealáhusfitnodat": "reiselivsbedrift", "gohččun": "innkalling", "gávpi": "butikk", "biire": "krets", "vuolláičállin": "undertegning", "liiba": "anledning", "giehta": "hand", "dáidu": "evne", "geahččaleapmi": "forsøk", "dállodoallu": "gårdsbruk", "doaimmahus": "virksomhet", "dadjamuš": "innflytelse", "vierru": "sedvane", "iskan": "undersøkelse", "vuostálastin": "protest", "suopman": "dialekt", "bargoduogáš": "arbeidserfaring", "Johkamohkki": "Jokkmokk", "iešmearridanriekti": "selvbestemmelse", "hoavda": "sjef", "diŋgojupmi": "bestilling", "márkanbáiki": "markedsplass", "dajaldat": "uttrykk", "oktiigullevašvuohta": "solidaritet", "gáhppálat": "eksemplar", "iešstivrejupmi": "selvstyre", "gealbu": "kompetanse", "doaibmadoarjjaortnet": "driftstilskuddsordning", "suodji": "vern", "eamit": "kone", "nálli": "rase", "gieddejođiheaddji": "feltleder", "eanandoallošiehtadus": "jordbruksavtale", "gierdevašvuohta": "toleranse", "fievru": "kjøretøy", "Victoria": "Victoria", "áššedovdilávdegoddi": "ekspertutvalg", "váldočuokkis": "hovedpunkt", "oahppaplána": "læreplan", "logahallan": "registrering", "hálddašanbargu": "forvaltningsoppgave", "elrávdnji": "strøm", "divvunprográmma": "korrekturprogram", "beaggin": "omdømme", "áhpi": "hav", "ruonas": "grønt", "oaivámuš": "høvding", "luohttámušdoaibma": "verv", "fáksa": "faks", "busse": "buss", "bajásgeassin": "oppdragelse", "čuovus": "følge", "vearrogeasus": "skattefradrag", "ovdánanplána": "framdriftsplan", "doaibmasuorgi": "virkeområde", "doaibmadássi": "aktivitetsnivå", "boraspirenálli": "rovviltbestand", "čađahannákca": "gjennomføringsevne", "oahppobáiki": "lærested", "guolástusášši": "fiskerisak", "ekonomiijanjuolggadus": "økonomireglement", "diehtojuohkinbargu": "informasjonsarbeid", "veahkkebálvalus": "hjelpeapparat", "stáhtalahttu": "statsborger", "plánačilgehus": "planbeskrivelse", "oahpahusdepartemeanta": "undervisningsdepartement", "gieddeveahkkebargi": "feltassistent", "bázzi": "skulptur", "báddi": "bånd", "boaresvierru": "sedvane", "áššeovddidus": "saksfremlegg", "áššemeannudannjuolggadus": "saksbehandlingsregel", "valáštallandoaibma": "idrettsaktivitet", "rehkenastin": "beregning", "oahpahusvuohki": "opplæringsform", "guollebiebman": "oppdrett", "vuodjinkoarta": "førerkort", "telefovdnaguovddáš": "sentralbord", "ovdánahttinvejolašvuohta": "utviklingsmulighet", "ovdaolmmoš": "formann", "oahpponeavvodilli": "læremiddelsituasjon", "guolástanhálddašeapmi": "fiskeforvaltning", "fállu": "meny", "ealáhuslávdegoddi": "næringskomité", "doaibmanvejolašvuohta": "handlingsrom", "buorredilálašvuohta": "velferd", "čoavddasátni": "stikkord", "čoahkkananbáiki": "møteplass", "stohpogálvu": "inventar", "ovttasbargolávdegoddi": "samarbeidsutvalg", "meahccedoallu": "skogbruk", "dimbbar": "tømmer", "bušeahttaášši": "budsjettsak", "bivdoroggi": "fangstgrop", "Jalgesjohka": "Tverrelva", "sorjjasmeahttunvuohta": "uavhengighet", "moaitámuš": "kritikk", "guossoheapmi": "servering", "goikeguolli": "tørrfisk", "gielddasápmi": "kildinsamisk", "bálkágollu": "lønnskostnad", "bargiidášši": "personalsak", "váldolávdegoddi": "hovedutvalg", "riektačállinreaidu": "korrekturverktøy", "miellahttostáhta": "medlemsstat", "hámádat": "struktur", "giliviessu": "grendehus", "gierdu": "sirkel", "dárkojeaddjistáhtus": "observatørstatus", "báikenammabálvalus": "stedsnavntjeneste", "biebmooadjebasvuohta": "mattrygghet"},
  V: {"dahkat": "gjøre", "bivdit": "be", "áŋgiruššat": "satse på", "čujuhit": "påpeke", "oahpahit": "lære", "čalmmustahttit": "markere", "olahit": "nå", "eastadit": "forebygge", "movttiidahttit": "motivere", "čielgat": "bli klar", "duostat": "tørre", "juksat": "nå", "várret": "sette av", "vuođđudit": "etablere", "muittuhit": "minne om", "čálihit": "skrive ut", "ealáskahttit": "revitalisere", "gáhttet": "bevare", "buvttihit": "skape", "biebmat": "fore", "ohcalit": "etterspørre", "doahttalit": "respektere", "sihkkut": "fjerne", "ceavzit": "bestå", "ráhkistit": "være glad i", "máhccat": "vende tilbake", "guorrasit": "slutte seg til", "oamastit": "eie", "árvvusatnit": "respektere", "dáistalit": "kjempe", "čuovgat": "belyse", "ráhkkanahttit": "forberede", "gohččut": "innkalle", "jorgalahttit": "få til å snu", "navdit": "tro", "joksat": "nå", "duvdit": "fortrenge", "deaividit": "møte", "vuorjašuvvat": "bekymre seg", "ásaiduvvat": "slå seg ned", "muosáhit": "oppleve", "geahččaladdat": "prøve", "fievrredit": "videreføre", "bohciidit": "oppstå", "várjalit": "beskytte", "beahttit": "svikte", "njoammut": "smitte", "geahppánit": "bli færre", "báidnit": "påvirke", "čuodjat": "lyde", "molsašuddat": "variere", "ihtit": "komme til syne", "heađuštit": "undergrave", "vuollánit": "gi opp", "háleštit": "snakke sammen", "čuojahit": "spille", "sorját": "avhenge", "lonuhit": "bytte", "rivvet": "ta med makt", "álkidahttit": "forenkle", "suokkardit": "utforske", "luohpat": "gi opp", "bahkket": "være nærgående", "dásset": "utjevne", "skeŋket": "gi som gave", "dárkkuhit": "presisere", "libardit": "vaie"},
  A: {"guoskevaš": "aktuell", "mearkkašahtti": "betydelig", "ovdalaš": "tidligere", "bajit": "overordnet", "čáppis": "vakker", "riikkaviidosaš": "nasjonal", "diehttelas": "selvsagt", "áddjái": "tidkrevende", "válmmas": "klar", "oktilaš": "kontinuerlig", "čorgat": "ryddig", "gávppálaš": "kommersiell", "hárvenaš": "sjelden", "gutnálaš": "verdig", "sisriikkalaš": "nasjonal"},
  Adv: {"hui": "veldig", "jo": "allerede", "duođaid": "virkelig", "ovdalis": "tidligere", "ándagassii": "unnskyldning", "jeavddalaččat": "regelmessig", "easka": "først", "justa": "nettopp", "mađi": "jo"},
};
function nobPref(w, word = "") {
  if (settings.ocrFrom !== "sme" || settings.lang !== "nob" || ocrTo() !== "nob") return "";
  if (w.sme_lemma === "mánnu" && /^m[aá]nnu$/i.test(word)) return "måne";  // nominatiivi: kuu taivaalla (Mánnu guolbmá = Månen står opp)
  return NOB_PREF[w.pos]?.[w.sme_lemma] || NOB_AUTO[w.pos]?.[w.sme_lemma] || "";
}
// Lauseen suomennos persoonapronominin jälkeen preesensissä: sáhttit = voida (mun sáhtán = minä voin, ei "minä saatan";
// käyttäjä 08.12.). Menneessä ajassa ja ilman pronominia saattaa (salama saattoi iskeä, asia saattaa päätyä
// oikeuteen: ihmisten käännökset; suomen voi on myös imperfekti)
const SENT_FIN_VERB_PREF = { "sáhttit": "voida" };
function sentVerbForms(g, word, prev, prevLemma, negFar = false) {
  if (!g.id || !FORM_PHRASES[settings.lang]) return null;
  const data = loadWord(g.id);
  if (data.word.pos !== "V") return null;
  const stem = fold(word);
  const tags = [...new Set([...data.paradigm].filter(([, forms]) => forms.some((f) => fold(f) === stem)).map(([tag]) => tag))]
    .filter((tag) => !/Du\d/.test(tag) || /^(moai|doai|soai)$/.test(prev));
  if (tags.some((tag) => !/Px/.test(tag))) tags.splice(0, tags.length, ...tags.filter((tag) => !/Px/.test(tag)));
  if (!tags.length) return null;
  const own = data.meanings.find((m) => m.lang === settings.lang && m.translations);
  const list = own ? splitList(own.translations) : splitList(data.word[LANGUAGES[settings.lang].col]);
  const neg = smeNeg(prev) || negFar, person = SME_PRON[prev], modal = SME_MODAL.has(prevLemma);
  const pref = settings.lang === "fin" && person && tags.some((tag) => tag === `Ind+Prs+${person}`) && SENT_FIN_VERB_PREF[data.word.sme_lemma];
  const base = nobPref(data.word, word) || (pref && list.includes(pref) ? pref : list[0]);
  if (!base) return null;
  const score = (tag) => {
    if (/ConNeg/.test(tag)) return neg ? 0 : 9;
    // Kieltomuotoa ei ole: kiellon jälkeen ensin infinitiivi (eai máhte hupmat eaige čállit: apuverbi jää pois)
    if (neg) return tag === "Inf" ? 4 : 5;
    if (person) return tag.endsWith(person) ? 0 : /(Sg|Pl|Du)\d$/.test(tag) ? 6 : 4;
    if (modal) return tag === "Inf" ? 0 : 5;
    if (/^Imprt|Pot/.test(tag)) return 7;
    return /(Sg3|Pl3)$/.test(tag) ? 1 : /^(Inf|PrfPrc)/.test(tag) ? 2 : /(Sg1|Sg2|Pl1|Pl2)$/.test(tag) ? 3 : 4;
  };
  const ranked = tags.map((tag) => [score(tag), tag]).filter(([sc]) => sc < 9).sort((a, b) => a[0] - b[0]);
  const pairs = ranked.map(([, tag]) => [tag, translationOfForm(data.word, [tag], null, [base]).split(" / ")[0].trim()])
    .map(([tag, x]) => [tag, neg ? x.replace(/^\(ei\)\s+/, "") : x]).filter(([, x]) => x)
    // Monikon kielto menneessä ajassa: partisiippi monikossa (eai čohkkán = eivät istuneet, ei "eivät istunut";
    // käyttäjän kuva 2026-11-29). Suomen aktiivin partisiippi päättyy aina -nut/-nyt (-lut, -rut, -sut).
    .map(([tag, x]) => [tag, neg && SME_NEG_PL.test(prev || "") && /Prt\+ConNeg/.test(tag) ? x.replace(/([nlrs])[uy]t\b/, "$1eet") : x]);
  // Kieltoverbin jälkeen vain kieltomuodot (ja infinitiivi), jos niitä on: sanaparien järjestys valitsi muuten
  // "eivät olen" (vertailuajo 2026-11-29, Soai eaba lean …)
  const negOnly = neg && pairs.some(([tag]) => /ConNeg/.test(tag)) ? pairs.filter(([tag]) => /ConNeg|^Inf$/.test(tag)) : pairs;
  pairs.splice(0, pairs.length, ...negOnly);
  const out = [...new Set(pairs.map(([, x]) => x))];
  out.tagOf = new Map(pairs.map(([tag, x]) => [x, tag]).reverse());  // teksti -> tagi (lauseyhteyden säännöt)
  // Muut merkitykset samassa muodossa (puhelintesti 14.12.: valittu "kulkea" tuli perusmuotona, "Me kulkea huomenna")
  out.altOf = new Map();
  if (pairs.length) {
    const top = pairs[0][0];
    for (const b of list) {
      if (b === base || /\s/.test(b)) continue;
      let x = translationOfForm(data.word, [top], null, [b]).split(" / ")[0].trim();
      if (neg) x = x.replace(/^\(ei\)\s+/, "");
      if (x && x !== b) out.altOf.set(b, x);
    }
  }
  return out.length ? out : null;
}
// Jokerihaku sanan korjauskenttään (*oahkkinb*lvalusa, sámi?): enintään viisi yleisintä sanaa ja niiden täsmäävä muoto.
// Paloissa kuten wildcardSearch, ettei näkymä jäädy; uusi kirjoitus keskeyttää vanhan haun (stale).
async function quickWildcard(query, limit, stale) {
  const pat = fold(query.trim()).replace(/[[\]]/g, "");
  if (!/[^*?]/.test(pat.replace(/[*?]/g, "")) || pat.replace(/[*?]/g, "").length < 3) return [];
  const hits = new Map(), max = all("SELECT MAX(id) AS m FROM dictionary")[0].m;
  const st = db.prepare("SELECT word_id, MIN(surface) FROM paradigms WHERE word_id >= ? AND word_id < ? AND surface GLOB ? GROUP BY word_id");
  const lt = db.prepare("SELECT id, sme_lemma FROM dictionary WHERE id >= ? AND id < ? AND lemma_fold GLOB ?");
  try {
    let slice = performance.now();
    for (let lo = 0; lo <= max; lo += WILD_CHUNK) {
      for (const q of [st, lt]) {
        q.bind([lo, lo + WILD_CHUNK, pat]);
        while (q.step()) { const [id, v] = q.get(); if (q === lt || !hits.has(id)) hits.set(id, v); }
        q.reset();
      }
      if (performance.now() - slice > 60) {
        await new Promise((r) => setTimeout(r, 0));
        if (stale()) return null;
        slice = performance.now();
      }
    }
  } finally { st.free(); lt.free(); }
  const wildFreq = hitFreqs([...hits.keys()]);
  const f = (id) => wildFreq.get(id) ?? -Infinity;
  return [...hits.keys()].sort((a, b) => f(b) - f(a) || a - b).slice(0, limit).map((id) => hits.get(id));
}
// Inarin/koltan jokerihaku tarkkeettomasta asusta: viisi ensimmäistä eri sanaa
async function minorQuickWildcard(lang, query, limit, stale) {
  const pat = minorFold(lang, query.trim()).replace(/[[\]]/g, "");
  if (pat.replace(/[*?]/g, "").length < 3) return [];
  const st = minorDb[lang].prepare(`SELECT surface, word_id FROM ${lang}_forms WHERE fold GLOB ?`);
  const seen = new Map();
  try {
    st.bind([pat]);
    let n = 0, slice = performance.now();
    while (st.step()) {
      const [surface, id] = st.get();
      if (!seen.has(id)) seen.set(id, surface);
      if (seen.size >= limit) break;
      if (++n % 2000 === 0 && performance.now() - slice > 60) {
        await new Promise((r) => setTimeout(r, 0));
        if (stale()) return null;
        slice = performance.now();
      }
    }
  } finally { st.free(); }
  return [...seen.values()];
}
let sentWildRun = 0;
// --- Merkityksen ja muodon valinta lauseyhteydestä (pohjoissaame -> suomi) ---
// Sanan sanaluokka, kuvan muodon tagit ja suomen käännöksen taivutusmuodot (fin_forms)
function sentWordCtx(g, word) {
  const data = loadWord(g.id), pos = (data.word.pos || "").toUpperCase(), stem = fold(word);
  const tags = [...new Set([...data.paradigm].filter(([, forms]) => forms.some((f) => fold(f) === stem)).map(([tag]) => tag))]
    .filter((tag) => !/Du\d/.test(tag));
  // Omistusliitetulkinta vain, jos asu ei ole tavallinen muoto (kuvatesti 30.11.: koartaspealus = korttipelissä)
  if (tags.some((tag) => !/Px/.test(tag))) tags.splice(0, tags.length, ...tags.filter((tag) => !/Px/.test(tag)));
  const ctx = { pos: data.word.pos, lemma: data.word.sme_lemma, tags, subtype: data.word.subtype, human: !!data.word.human, sem: data.word.sem || "" };
  if (FORM_POS[pos] && pos !== "V") {
    const own = data.meanings.find((m) => m.lang === settings.lang && m.translations);
    const base = nobPref(data.word, word) || (own ? splitList(own.translations) : splitList(data.word[LANGUAGES[settings.lang].col] || ""))[0];
    // Pronominin suomennos voi olla adjektiivin tai substantiivin taivutuksella (makkárge = minkäänlainen)
    // Johdos ilman omaa suomennosta (lobihisvuohta): johdettu suomennos (laittomuus), jotta lause voi taivuttaa sen (12.12.)
    const base2 = base || (settings.lang === "fin" && !window.NO_DER_BASES && typeof derFinOf === "function" ? splitList(derFinOf(g.id)?.fin || "")[0] : "");
    const b = base2 && base2.replace(/\(.*?\)/g, "").replace(/^ei\s+/, "").trim();
    const tl = settings.lang === "nob" ? "nob" : "fin";
    ctx.lang = tl;
    const formsOf = (x) => translationForms(tl, x, FORM_POS[pos]) || (pos === "PRON" ? translationForms(tl, x, "A") || translationForms(tl, x, "N") : null);
    if (b) ctx.f = formsOf(b);
    // Muut suomennokset (álbmot = kansa, väestö): samassa muodossa valittaviksi (väestöltä)
    const more = (own ? splitList(own.translations) : splitList(data.word[LANGUAGES[settings.lang].col] || "")).slice(1, 4)
      .map((x) => x.replace(/\(.*?\)/g, "").trim()).filter((x) => x && !/\s/.test(x));
    ctx.alts = tl === "fin" ? more.map(formsOf).filter(Boolean) : [];
  }
  return ctx;
}
// Saamen sijamuoto -> suomen muoto (taivutusmuodon avain), kun valintaa ei tehdä lauseyhteydestä
// Postpositio määrää edeltävän sanan suomen sijan ja oman käännöksensä (duorastaga rájes = torstaista lähtien,
// ođđajagi rádjái = uuteen vuoteen asti, čoahkkima maŋŋil = kokouksen jälkeen, juovllaid ovdal = ennen joulua);
// áigge jää sanakirjan järjestykseen (dan áigge = siihen aikaan; esimerkkilausekoe)
const SENT_POSTPOS = wordMap({ "rájes": ["Ela", "lähtien"], "rádjái": ["Ill", "asti"], "maŋŋel": ["Gen", "jälkeen"], "maŋŋil": ["Gen", "jälkeen"], "maŋŋá": ["Gen", "jälkeen"],
  "ovdal": ["Par", "ennen", true], "vuostá": ["Par", "vastaan"], "vuostái": ["Par", "vastaan"] });
// Verbit, joiden paikallissija on lähde (mistä tai keneltä): vaatia, kysyä, pyytää, saada, ottaa, ostaa, lainata, hakea
// Suomessa taipumaton määräyssana (juohke geasi = joka kesä, ei "jonka kesän")
const SENT_NO_AGREE = new Set(["juohke"]);
const SENT_PRON_ELA = { mu: "minusta", du: "sinusta", su: "hänestä", min: "meistä", din: "teistä", sin: "heistä", munno: "meistä", dudno: "teistä", sudno: "heistä", dan: "siitä", "dán": "tästä", dien: "siitä", daid: "niistä", "dáid": "näistä" };
const SENT_TALK_VERBS = new Set(["hupmat", "humadit", "muitalit", "jurddašit", "čállit", "lohkat", "gullat", "diehtit", "smiehttat", "ságastallat", "ságastit", "dadjat",
  "jearrat", "digaštallat", "lávlut", "beroštit", "máinnašit", "dieđihit", "čuoččuhit", "nagodit", "gullot", "oahppat", "filbmet", "ságaid", "hállat", "háleštit", "čilget", "logaldallat", "oaivvildit", "jearahallat", "dutkat", "cealkit", "hoallat", "ráđđádallat", "riidalit"]);
// Lauseke (välimerkkien rajaama) sanan ympärillä
const sentClause = (toks, i) => { let a = i, b = i; while (a > 0 && !/[,;:.!?]/.test(toks[a - 1].punct || "")) a--; while (b < toks.length - 1 && !/[,;:.!?]/.test(toks[b].punct || "")) b++; return toks.slice(a, b + 1); };
const SENT_LEMMA = (x) => x?.ctx?.lemma || x?.lemma || "";
// Sisältöä tai annettavaa tarkoittavat sanat: paikallissija niiden yhteydessä = aihe (sánit ehtalašvuođas = sanat etiikasta)
// tai antaja (sánit Liv Inger Sombys = sanat Liv Inger Sombylta); Giellatekno: lokatiivi "the giver or where something comes from" (12.12.)
const SENT_CONTENT_NOUNS = new Set(["sátni", "diehtu", "reive", "skeaŋka", "dearvvuohta", "gažaldat", "vástádus", "ráva", "rávvagat", "muitalus", "sáhka",
  "ođas", "attáldat", "dieđáhus", "poasta", "girji", "artihkal", "filbma", "prográmma", "oaivil", "ságastallan", "logaldallan", "čálus", "lávlla",
  "máinnas", "jearaldat", "dutkamuš", "raporta", "ságat", "ođđasat", "podda", "jietnagirji", "kursa"]);
// Liikkeen ja asennon verbit: birra = ympärillä (Sáhka jorai beroštumiid birra = keskustelu pyöri kiinnostusten ympärillä)
const SENT_MOTION_VERBS = new Set(["jorrat", "jorahit", "čuoigat", "viehkat", "sattáhallat", "vázzit", "girdit", "bidjat", "čohkkát", "čuožžut", "johtit", "mannat"]);
const SENT_SOURCE_VERBS = new Set(["gáibidit", "jearrat", "bivdit", "oažžut", "váldit", "oastit", "luoikkahit", "viežžat", "háhkat", "ožžot"]);
const SENT_WEEKDAYS = new Set([...SME_WEEKDAYS, "mánnodat", "disdat", "lávvardat"]);
// Verbit, joiden illatiivi-ihminen on suomessa -lle (antaa, kertoa, lukea, kirjoittaa, lähettää, näyttää, sanoa, myydä,
// ostaa, opettaa, soittaa, tehdä jollekulle); muuten ihmisen illatiivi säilyy (mieltynyt poikaan, tarttuu lapsiin)
const SENT_RECIPIENT_VERBS = new Set(["addit", "muitalit", "lohkat", "čállit", "sáddet", "čájehit", "dadjat", "vuovdit", "oastit",
  "oahpahit", "riŋget", "dahkat", "buktit", "juohkit", "vuolgahit", "fállat", "máksit", "lágidit"]);
// Seuran verbit: ihmistä tarkoittava -in-muoto niiden lähellä on yksikön komitatiivi (kanssa / med)
const SENT_SOCIAL_VERBS = /^(stoahkat|humadit|hupmat|hállat|dánsut|náitalit|deaivvadit|ságastit|ságastallat|bargat|čohkkát|mannat|vuolgit|boahtit)$/;
const SENT_FIN_CASE = { Nom: "Nom", Gen: "Gen", Acc: "Gen", Ill: "Ill", Loc: "Ine", Com: "Gen", Ess: "Ess" };
function sentFinKey(tag) {
  const parts = tag.split("+"), n = parts[0] === "Pl" ? "Pl" : "Sg", c = SENT_FIN_CASE[parts[parts.length - 1]];
  if (tag === "Attr") return "Sg+Nom";
  if (!c) return null;
  return c === "Ess" ? `${n}+Ess` : n === "Pl" && parts[parts.length - 1] === "Acc" ? "Pl+Nom" : `${n}+${c}`;
}
// Säännöt (käyttäjä 2026-11-18): 1) adjektiivi substantiivin edellä saa sen suomen sijan ja luvun (viiddis váttisvuođat =
// laajat ongelmat); 2) genetiivi/akkusatiivi-muoto: substantiivin tai postposition edellä genetiivi (čoahkkima áigge =
// kokouksen aikana), lukusanan (2+) jälkeen partitiivi (150 jagi = 150 vuotta), verbin jälkeen objekti (kieltolauseessa
// partitiivi: in lohkan girjji = en lukenut kirjaa); 3) verbin persoona (sentVerbForms). Muut vaihtoehdot jäävät siruun.
// Aikamääreen sanat (maŋimustá + aikamääre = viimeistään)
const SENT_TIME_LEMMAS = new Set(["vahkku", "beaivi", "diibmu", "jahki", "mánnu", "ihttin", "odne", "otne", "boahtteáigi", "eahket", "iđit", "dálvi", "geassi", "giđđa", "čakča", "juovllat", "beassážat"]);
function sentContext(toks) {
  if (settings.lang === "nob") return sentContextNob(toks);
  const numVal = (t) => !t ? 0 : t.num ? parseInt(t.clean || t.t, 10) || 0 : t.ctx?.pos === "Num" && !/^(okta|akta)$/.test(t.ctx.lemma || "") ? 2 : 0;
  // Valittu muoto ensin; muiden suomennosten sama muoto heti perään (kansalta, väestöltä), sitten loput
  const put = (tok, text) => {
    if (!text || tok.fixed) return;
    const key = tok.finKey, c = tok.ctx;
    const alts = key && c?.alts ? c.alts.map((f) => f[key] && (c.prefix || "") + f[key] + (text.endsWith(" kanssa") ? " kanssa" : "")).filter(Boolean) : [];
    tok.opts = [...new Set([text, ...alts, ...(tok.opts || [])])];
    tok.choice = 0;
  };
  // Pronomini + birra puhumisen tai ajattelun verbin kanssa = elatiivi (Son hupmá mu birra = Hän puhuu minusta; yötyö 09.12.)
  if (settings.lang === "fin") toks.forEach((tok, i) => {
    const w = (tok.clean || "").toLowerCase(), next = toks[i + 1];
    if (!SENT_PRON_ELA[w] || tok.fixed || !next || (next.clean || "").toLowerCase() !== "birra" || /[,.;:!?]/.test(tok.punct || "")) return;
    if (!sentClause(toks, i).some((x) => SENT_TALK_VERBS.has(SENT_LEMMA(x)) || SENT_CONTENT_NOUNS.has(SENT_LEMMA(x)))) return;
    tok.opts = [SENT_PRON_ELA[w], ...(tok.opts || [])]; tok.choice = 0; tok.ruleLock = true; tok.px = null;
    next.mweTail = true; next.unknown = next.name = false; next.opts = ["", ...(next.opts || [])]; next.choice = 0; next.ruleLock = true;
  });
  // Henkilönnimi paikallissijassa (Sombys, Ántes): antaja tai lähde = ablatiivi (sánit Liv Inger Sombys = sanat Liv Inger
  // Sombyltä, ožžon Ántes = sain Ántelta), leat-verbin kanssa omistaja = adessiivi (Ántes lea biila = Ántella on auto); muuten
  // nimi sellaisenaan. Giellatekno: lokatiivi "the giver or where something comes from" (käyttäjä 12.12.)
  if (settings.lang === "fin") toks.forEach((tok, i) => {
    if (tok.fixed || tok.num || tok.ruleLock) return;
    const raw = tok.clean || "", c = tok.ctx;
    const known = c && tok.name && (c.tags || []).includes("Sg+Loc") && /^\p{Lu}/u.test(c.lemma || "") ? c.lemma : null;
    const sur = !known && tok.name && i > 0 && toks[i - 1].name && !toks[i - 1].num && /^\p{Lu}.*[aeiouyáåäö]s$/u.test(raw) ? raw.slice(0, -1) : null;
    const stem = known || sur;
    if (!stem) return;
    const cl = sentClause(toks, i);
    const source = cl.some((t) => SENT_CONTENT_NOUNS.has(SENT_LEMMA(t)) || (t.ctx?.pos === "V" && (SENT_SOURCE_VERBS.has(t.ctx.lemma) || t.ctx.lemma === "gullat")));
    // Nimi ennen leat-verbiä = omistaja (Ántes lea biila = Ántella on auto); sen jälkeen = paikka (Son lea Ántes = Hän on Ánten luona)
    const li = cl.findIndex((t) => t.ctx?.pos === "V" && t.ctx.lemma === "leat"), ni = cl.indexOf(tok);
    const own = !source && li > ni, at = !source && li >= 0 && li < ni;
    if (!source && !own && !at) return;
    // Vokaalisointu nimen viimeisestä ei-e/i-vokaalista (Somby -> Sombyltä, Ánte -> Ántelta, Biret -> Biretiltä)
    const v = (stem.toLowerCase().replace(/[ei]/g, "").match(/[aouáåyäö](?=[^aouáåyäö]*$)/) || [""])[0];
    const back = /[aouáå]/.test(v), base = /[aeiouyáåäö]$/i.test(stem) ? stem : stem + "i";
    tok.opts = [at ? `${base}n luona` : base + (source ? (back ? "lta" : "ltä") : (back ? "lla" : "llä")), raw]; tok.choice = 0; tok.ruleLock = true; tok.unknown = tok.name = false;
  });
  // Monikon muoto, joka on oma hakusanansa (dearvvuođat = terveiset, ei dearvvuohta = terveys -> "terveydet"): hakusanan
  // oma suomennos ensin (käyttäjän lause 12.12.)
  if (settings.lang === "fin") toks.forEach((tok) => {
    const c = tok.ctx, w = tok.clean || "";
    if (tok.fixed || tok.ruleLock || c?.pos !== "N" || !(c.tags || []).includes("Pl+Nom") || !w || w.toLowerCase() === (c.lemma || "").toLowerCase()) return;
    for (const cand of [...new Set([w, w[0].toLowerCase() + w.slice(1)])]) {
      const row = all("SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = 'N' LIMIT 1", [cand])[0];
      if (!row) continue;
      const own = loadWord(row.id).meanings.find((m) => m.lang === "fin" && m.translations);
      const t = own && splitList(own.translations)[0]?.replace(/\s*\([^)]*\)/g, "").trim();
      // Vain monikollinen suomennos (terveiset, Pohjoismaat); muuten monikko säilyy (váttisvuođat = ongelmat, ei ahdinko)
      if (t && /t$/.test(t)) { tok.opts = [t, ...(tok.opts || []).filter((o) => o !== t)]; tok.choice = 0; tok.ruleLock = true; }
      return;
    }
  });
  // maŋimustá ennen aikamäärettä = viimeistään (maŋimustá vahkus 51 = viimeistään viikolla 51; käyttäjän lause 12.12.),
  // muuten sanakirjan järjestys (viimein, lopulta)
  if (settings.lang === "fin") toks.forEach((tok, i) => {
    if (tok.fixed || !/^maŋimu[sš]tá$/.test(tok.ctx?.lemma || "")) return;
    const timeTok = (x) => !!x && (x.num || SENT_TIME_LEMMAS.has(x.ctx?.lemma || "") || SENT_WEEKDAYS.has(x.ctx?.lemma || "") || /mánnu$/.test(x.ctx?.lemma || ""));
    const ahead = [];
    for (const x of toks.slice(i + 1, i + 4)) { ahead.push(x); if (/[,.;:!?]/.test(x.punct || "")) break; }
    if (ahead.some(timeTok)) put(tok, "viimeistään");
  });
  toks.forEach((tok, i) => {
    const c = tok.ctx;
    if (!c?.f || !["N", "Num", "Pron"].includes(c.pos) || !c.tags.length) return;
    const prev = toks[i - 1], next = toks[i + 1];
    const has = (t) => c.tags.includes(t);
    let key = null, social = false;
    const amb = ["Sg", "Pl"].find((n) => has(`${n}+Gen`) && has(`${n}+Acc`));
    const nextPos0 = next?.ctx?.pos;
    // birra puhumisen ja ajattelun verbin kanssa = elatiivi (Son hupmá mu birra = Hän puhuu minusta; yötyö 09.12.)
    // Myös verbi jäljempänä (lobihisvuođa birra hállat = puhua laittomuudesta), sisältösana (dieđut … birra) tai abstrakti
    // pääsana (-vuohta, -eapmi, ášši = aihe); muuten paikka (gietti birra = nuotion ympärillä; käyttäjän lause 12.12.)
    const bcl = (next?.clean || "").toLowerCase() === "birra" ? sentClause(toks, i) : null;
    const ppTalk = bcl && (bcl.some((x) => SENT_TALK_VERBS.has(SENT_LEMMA(x))) || (!bcl.some((x) => SENT_MOTION_VERBS.has(SENT_LEMMA(x)))
      && (/(vuohta|eapmi|upmi)$|^ášši$/.test(c.lemma || "") || bcl.some((x) => SENT_CONTENT_NOUNS.has(SENT_LEMMA(x)))))) ? ["Ela", ""] : null;
    const pp = ppTalk || SENT_POSTPOS[(next?.clean || "").toLowerCase()];
    const empty = (t) => { t.mweTail = true; t.unknown = t.name = false; t.opts = ["", ...(t.opts || [])]; t.choice = 0; t.ruleLock = true; };
    if (pp && (has("Sg+Gen") || has("Pl+Gen"))) {
      const n = has("Sg+Gen") ? "Sg" : "Pl", form = c.f[`${n}+${pp[0]}`];
      if (form) {
        tok.finKey = `${n}+${pp[0]}`;
        put(tok, form);
        if (pp[1]) put(next, pp[1]); else empty(next);
        // Rinnastus: áhkku ja ádjá birra = isoäidistä ja isoisästä
        const cj = toks[i - 1], p2 = toks[i - 2];
        if (ppTalk && cj && /^(ja|dahje)$/i.test(cj.clean || "") && p2?.ctx?.f && ["N", "Num"].includes(p2.ctx.pos) && !p2.fixed) {
          const n2 = (p2.ctx.tags || []).includes("Pl+Gen") ? "Pl" : "Sg", f2 = p2.ctx.f[`${n2}+Ela`];
          if (f2) { p2.finKey = `${n2}+Ela`; put(p2, f2); }
        }
        next.ppBefore = !!pp[2];  // ennen + partitiivi: suomessa postpositio edelle (ennen joulua)
        return;
      }
    }
    // Aikamääre: viikonpäivä tai kuukausi genetiivissä ilman seuraavaa substantiivia tai postpositiota (lávvardaga =
    // lauantaina, borgemánu = elokuussa); genetiivi jää siruun (lávvardaga čiekčamat = lauantain ottelu)
    const timeWord = SENT_WEEKDAYS.has(c.lemma) ? "Sg+Ess" : /mánnu$/.test(c.lemma || "") ? "Sg+Ine" : null;
    if (timeWord && has("Sg+Gen") && !["N", "A", "Po", "Num"].includes(nextPos0)) { tok.finKey = timeWord; put(tok, c.f[timeWord]); return; }
    // Viikon numero: vahkus 51 = viikolla 51 (ei viikosta; käyttäjän lause 12.12.)
    if (c.lemma === "vahkku" && has("Sg+Loc") && next?.num && c.f["Sg+Ade"] && settings.lang === "fin") { tok.finKey = "Sg+Ade"; put(tok, c.f["Sg+Ade"]); return; }
    // Paikallissija lähteenä (gáibidit álbmogis = vaatia kansalta, oažžut girjjis = saada kirjasta): ihmisestä -lta,
    // muusta -sta (käyttäjän kuva 2026-11-18: "vaadi kansassa")
    const loc = ["Sg", "Pl"].find((n) => has(`${n}+Loc`));
    // Aiheen paikallissija sisältösanan perässä tai verbittömässä otsikossa sisältösanan kanssa (girji ehtalašvuođas = kirja
    // etiikasta; Viisses sánit … ehtalašvuođas = viisaat sanat … etiikasta; käyttäjän lause 12.12.)
    if (loc && !c.human && settings.lang === "fin" && c.f[`${loc}+Ela`]) {
      const cl = sentClause(toks, i), before = cl.slice(0, cl.indexOf(tok));
      // Verbin kanssa vain abstrakti sana (sáhka skuvllas = puheenaihe koulussa jää paikaksi)
      const abstract = /(vuohta|eapmi|upmi)$/.test(c.lemma || ""), noVerb = !cl.some((t) => t.ctx?.pos === "V");
      if ((noVerb || abstract) && (SENT_CONTENT_NOUNS.has(SENT_LEMMA(prev)) || before.some((t) => SENT_CONTENT_NOUNS.has(SENT_LEMMA(t))))) {
        const k = `${loc}+Ela`; tok.finKey = k; put(tok, (c.prefix || "") + c.f[k]); return;
      }
    }
    if (loc && toks.some((t) => t.ctx?.pos === "V" && SENT_SOURCE_VERBS.has(t.ctx.lemma))) {
      const k = `${loc}+${c.human ? "Abl" : "Ela"}`;
      if (c.f[k]) { tok.finKey = k; put(tok, (c.prefix || "") + c.f[k]); return; }
    }
    // juohke + sana: suomeksi perusmuoto (juohke jagi = joka vuosi, juohke beaivvi = joka päivä; käyttäjän kuva 2026-11-26)
    // Ei postposition edellä: juohke juvlla ovddas = jokaisen pyörän edessä (genetiivi säilyy)
    if ((prev?.clean || "").toLowerCase() === "juohke" && (has("Sg+Gen") || has("Sg+Acc") || has("Sg+Nom")) && c.f["Sg+Nom"]
        && next?.ctx?.pos !== "Po" && !SENT_POSTPOS[(next?.clean || "").toLowerCase()]) {
      tok.finKey = "Sg+Nom"; put(tok, (c.prefix || "") + c.f["Sg+Nom"]); return;
    }
    // Kielen nimi illatiivissa = suomen translatiivi (sámegillii = saameksi, suomagillii = suomeksi)
    // Ei substantiivin määreenä (kolmen saameksi tiedot) eikä numeron jälkeen
    if (/giella$/.test(c.lemma || "") && has("Sg+Ill") && c.f["Sg+Tra"]
        && (/[.!?:;]/.test(tok.punct || "") || !["N", "A"].includes(next?.ctx?.pos)) && prev?.ctx?.pos !== "Num" && !numVal(prev)) { tok.finKey = "Sg+Tra"; put(tok, c.f["Sg+Tra"]); return; }
    // moadde + yksikön genetiivi = muutama + nominatiivi (moadde beaivvi = muutama päivä); olu, ollu, unnán + nominatiivi =
    // partitiivi (olu olbmot = paljon ihmisiä; sanaparitesti 2026-12-01)
    const pw = (prev?.clean || "").toLowerCase();
    if (pw === "moadde" && has("Sg+Gen") && c.f["Sg+Nom"]) key = "Sg+Nom";
    else if (["olu", "ollu", "unnán"].includes(pw) && has("Pl+Nom") && c.f["Pl+Par"]) key = "Pl+Par";
    else if (["olu", "ollu", "unnán"].includes(pw) && has("Sg+Nom") && c.f["Sg+Par"]) key = "Sg+Par";
    else if (numVal(prev) >= 2 && has("Sg+Gen")) key = "Sg+Par";
    else if (amb) {
      // Pilkku sanan perässä: seuraava sana ei ole sen pääsana (gálvvuid, gođiid ja mánáid = tavarat, kodat ja lapset)
      const nextPos = /,/.test(tok.punct || "") ? null : next?.ctx?.pos;
      const negated = toks.slice(0, i).some((t) => SME_NEG.has((t.clean || "").toLowerCase()));
      // Verbi samassa lauseessa ennen (pilkku katkaisee): lágidit juohke jagi miehtá Suoma dáhpáhusaid = järjestävät … tapahtumia
      let cs = i;
      while (cs > 0 && !/[,;:]/.test(toks[cs - 1].punct || "")) cs--;
      const verbBefore = toks.slice(cs, i).some((t) => t.ctx?.pos === "V");
      // Sama asu myös nominatiivina (ášši, verdde): genetiivi vain substantiivin tai postposition edellä, muuten
      // nominatiivi (Ášši lea … = Asia on …; esimerkkilausekoe 2026-11-18: 20 virhettä pelkästä ášši-sanasta)
      const nomToo = has(`${amb}+Nom`);
      // Verbin jälkeen ja seuraava substantiivi vain illatiivissa tai paikallissijassa: objekti, ei määre (lohká girjjiid
      // mánáide = lukee kirjoja lapsille, ei "kirjojen lapsille"; käyttäjätesti 2026-11-30)
      const verbNotLeat = toks.slice(cs, i).some((t) => t.ctx?.pos === "V" && !SME_LEAT.has(t.ctx.lemma));
      const nextOblique = verbNotLeat && nextPos === "N" && (next.ctx.tags || []).length && next.ctx.tags.every((t) => /\+Ill$/.test(t));
      if (verbBefore && nextOblique) key = negated || amb === "Pl" ? `${amb}+Par` : "Sg+Gen";
      else if (["N", "A", "Po", "Num"].includes(nextPos)) key = `${amb}+Gen`;
      else if (nomToo) key = `${amb}+Nom`;
      // Monikon objekti on suomessa yleensä partitiivi (ávžžuha nuoraid = kannustaa nuoria; smi-mt-vertailu kuvien
      // lauseilla 2026-11-18), yksikön kokonaisobjekti genetiivin näköinen (luin kirjan)
      else if (verbBefore) key = negated || amb === "Pl" ? `${amb}+Par` : "Sg+Gen";
      else key = `${amb}+Gen`;
    } else if (has("Pl+Loc") && has("Sg+Com") && c.f["Sg+Gen"] && (c.human || /^(ustit|mánná|beana|olmmoš)$/.test(c.lemma || "") || /olmmoš$/.test(c.lemma || ""))
        && toks.slice(Math.max(0, i - 4), i + 4).some((t) => t.ctx?.pos === "V" && SENT_SOCIAL_VERBS.test(t.ctx.lemma || ""))) {
      // Ihminen seuran verbin lähellä: yksikön komitatiivi (hállen olbmuin = puhuin ihmisen kanssa, ei "ihmisissä";
      // käyttäjä 10.12.), kuten norjaksi (med)
      key = "Sg+Gen"; social = true;
    } else if (has("Pl+Loc") && has("Sg+Com")) key = "Pl+Ine";  // sápmelaččain = saamelaisissa/-sta, gielddain = kunnissa
    else key = sentFinKey(c.tags[0]);
    // Ihmistä tarkoittavan sanan illatiivi on suomessa allatiivi (addá biepmu mánáidasas = antaa ruokaa lapsilleen, ei
    // "lapsiinsa"; käyttäjätesti 2026-11-30), kuten Lauseen suomi -> saame -suunnassa (dictionary.human)
    if (c.human && key && /\+Ill$/.test(key) && c.f?.[key.replace(/Ill$/, "All")] && toks.some((t) => t.ctx?.pos === "V" && SENT_RECIPIENT_VERBS.has(t.ctx.lemma))) key = key.replace(/Ill$/, "All");
    tok.finKey = key;
    // Vain yksi mahdollinen sija (ságadoalli = puheenjohtaja): sen muoto ensin
    // Ei monikon nominatiivia: saamen monikko voi olla suomen yksikkö (beassážat = pääsiäinen, šlámborat = rihkama)
    const single = key !== "Pl+Nom" && c.tags.every((t) => sentFinKey(t) === sentFinKey(c.tags[0]));
    if (key && c.f[key] && (amb || key === "Sg+Par" || key === "Pl+Ine" || single || social)) {
      put(tok, (c.prefix || "") + c.f[key] + (key !== "Pl+Ine" && c.tags.some((t) => t.endsWith("Com")) ? " kanssa" : ""));
    }
  });
  // Rinnasteiset objektit samaan sijaan (guttiimet bevddiid ja stuoluid = kannoimme pöytiä ja tuoleja; visot gálvvuid,
  // gođiid ja mánáid = kaikki tavarat, kodat ja lapset): ja / dahje / pilkku, sama luku, edellisen sija
  // genetiivi, partitiivi tai nominatiivi. Ei, jos jälkimmäinen on substantiivin määre (genetiivi pääsanan edellä).
  const CONJ = new Set(["ja", "dahje", "ja/dahje", "vai", "ige"]);
  toks.forEach((tok, i) => {
    const c = tok.ctx;
    if (!tok.finKey || !c?.f || c.pos !== "N" || tok.fixed || ["N", "A", "Po"].includes(toks[i + 1]?.ctx?.pos) && !/,/.test(tok.punct || "")) return;
    const conj = CONJ.has((toks[i - 1]?.clean || "").toLowerCase()) && !toks[i - 1].punct;
    const j = conj ? i - 2 : /,/.test(toks[i - 1]?.punct || "") ? i - 1 : -1;
    const y = toks[j];
    if (!y?.finKey || y.ctx?.pos !== "N" || !/^(Sg|Pl)\+(Gen|Par|Nom)$/.test(y.finKey)) return;
    const [ny, cy] = y.finKey.split("+"), [nx] = tok.finKey.split("+");
    // Molemmat objektin näköisiä (Gen/Acc-muoto) ja sama luku
    if (ny !== nx || !(c.tags || []).some((t) => /\+(Acc|Gen)$/.test(t)) || !(y.ctx.tags || []).some((t) => /\+(Acc|Gen)$/.test(t))) return;
    const key = `${nx}+${cy}`;
    if (key === tok.finKey || !c.f[key]) return;
    tok.finKey = key;
    put(tok, (c.prefix || "") + c.f[key]);
  });
  // Pronomini objektina verbin jälkeen: partitiivi (oidnen su = näin hänet/häntä; esimerkkilausekoe: hänen -> häntä 17,
  // sinun -> sinua 10, sen -> sitä 7), ei substantiivin edellä (su viessu = hänen talonsa)
  toks.forEach((tok, i) => {
    const c = tok.ctx;
    if (c?.pos !== "Pron" || tok.fixed || !(c.tags || []).some((t) => /(^|\+)Acc$/.test(t)) || !(c.tags || []).some((t) => /(^|\+)Gen$/.test(t))) return;
    if (["N", "A", "Num"].includes(toks[i + 1]?.ctx?.pos) || !toks.slice(Math.max(0, i - 3), i).some((t) => t.ctx?.pos === "V")) return;
    const par = (tok.opts || []).find((o) => /^[\p{L}]+(a|ä)$/u.test(o) && !/^(se|hän|tämä|tuo|minä|sinä|me|te|he)$/.test(o));
    if (par) { tok.opts = [par, ...tok.opts.filter((o) => o !== par)]; tok.choice = 0; }
  });
  // Adjektiivi seuraavan substantiivin muodossa (laajat ongelmat, isossa talossa)
  toks.forEach((tok, i) => {
    const c = tok.ctx, next = toks[i + 1];
    // Adjektiivi tai määräävä pronomini (makkárge doaimmaid = minkäänlaisia toimia), ei persoonapronomini
    if (!(c?.pos === "A" || (c?.pos === "Pron" && c.subtype !== "Pers" && !SENT_NO_AGREE.has(c.lemma))) || !c.f || !next?.finKey || !["N", "Pron"].includes(next.ctx?.pos)) return;
    if (!c.tags.some((t) => /(^|\+)Attr$/.test(t) || /^((Comp|Superl)\+)?(Sg|Pl)\+/.test(t)) && !(c.pos === "Pron" && !c.tags.length)) return;
    tok.finKey = next.finKey;
    // Monikkoon taipunut adjektiivi pysyy (uudet karvakengät, ei sanaparin "uusi"); yksikössä sanapari saa valita
    // käännösten välillä (kalju pää, ei paljas)
    tok.ruleLock = next.finKey.startsWith("Pl");
    // Vertailuaste säilyy (čábbámus juovlalávlagiid = kauneimpia joululauluja)
    // Vain jos sana ei ole myös perusasteen muoto (várrogasat = varovaiset, ei varovaisemmat)
    // Vertailu go-sanan vieressä pitää vertailuasteen (go boarrásat olbmot = kuin vanhemmat ihmiset)
    const nearGo = [toks[i - 1], toks[i + 1]].some((t) => (t?.clean || "").toLowerCase() === "go");
    // Perusasteen luku sopii pääsanaan (boarrásat viellja = vanhempi veli: monikko ei sovi yksikön sanaan)
    const plain = !nearGo && c.tags.some((t) => t === "Attr" || t.startsWith(next.finKey.split("+")[0] + "+"));
    const deg = plain ? null : c.tags.map((t) => t.split("+")[0]).find((d) => d === "Comp" || d === "Superl");
    const degForm = deg && (next.finKey === "Sg+Nom" ? c.f[deg] : c.f[`${deg}+${next.finKey}`]);
    if (deg && !degForm) return;
    put(tok, deg ? degForm : c.f[next.finKey]);
  });
  // Yksin seisova monikon adjektiivi (Sámegielat oidnojedje = Saamenkieliset näkyivät): monikko, kun sanalla on vain
  // monikon nominatiivi eikä perässä ole substantiivia
  toks.forEach((tok, i) => {
    const c = tok.ctx, next = toks[i + 1];
    if (c?.pos !== "A" || !c.f?.["Pl+Nom"] || tok.fixed || tok.finKey || ["N", "A"].includes(next?.ctx?.pos) && !/[.,!?:;]/.test(tok.punct || "")) return;
    // Vain monikon nominatiivi, tai perässä monikon verbi (Sámegielat oidnojedje: sámegielat on myös yksikkö)
    const nv = next?.ctx?.pos === "V" ? next.ctx.tagOf?.get(next.opts?.[next.choice || 0]) || "" : "";
    const plOnly = (c.tags || []).includes("Pl+Nom") && !(c.tags || []).some((t) => /^(Sg\+|Attr$)/.test(t));
    // Yksikön asu monikoksi vain virkkeen alussa subjektina (ei viššal guovlladit = ahkera pistäytymään)
    const start = i === 0 || /[.!?:;]/.test(toks[i - 1].punct || "");
    if (!plOnly && !(start && /Pl3$/.test(nv) && (c.tags || []).includes("Sg+Nom"))) return;
    tok.finKey = "Pl+Nom";
    put(tok, c.f["Pl+Nom"]);
  });
  // Liittomuodot: leat + partisiippi (lea váldán = on ottanut, lean vásihan = olen kokenut)
  const isLeat = (t) => t?.ctx?.pos === "V" && SME_LEAT.has(t.ctx.lemma);
  toks.forEach((tok, i) => {
    const c = tok.ctx;
    if (c?.pos !== "V" || !c.tagOf || tok.fixed) return;
    const tagged = (tok.opts || []).map((o) => [o, c.tagOf.get(o)]);
    if (!isLeat(tok) && clausePrev(toks, i).some(isLeat)) {
      const prc = tagged.find(([, tag]) => tag === "PrfPrc");
      if (prc) put(tok, prc[0]);
    } else if (isLeat(tok) && clauseNext(toks, i).some((t) => t.ctx?.tagOf && [...t.ctx.tagOf.values()].includes("PrfPrc"))) {
      // Kieltoverbin jälkeen kieltomuoto pysyy (ii son leat boahtán = ei hän ole tullut, ei "olet")
      if (/ConNeg/.test(c.tagOf.get(tok.opts?.[0]) || "")) return;
      const fin = tagged.find(([, tag]) => /^Ind\+(Prs|Prt)\+(Sg|Pl)\d$/.test(tag || ""));
      if (fin) put(tok, fin[0]);
    }
  });
  // Omistus: ihmisen paikallissija + leat (sus ledje garra bákčasat = hänellä oli kovat kivut, bártnis leat = pojalla on):
  // verbi yksikössä (on / oli, ei ovat / olivat), ihmisestä adessiivi (pojalla, ei pojassa)
  toks.forEach((tok, i) => {
    const p = sentPossessor(toks, i);
    if (!p) return;
    const c = p.ctx;
    if (c.pos === "N" && c.f?.[`${p.n}+Ade`]) { p.finKey = `${p.n}+Ade`; put(p, (c.prefix || "") + c.f[`${p.n}+Ade`]); }
    // Kieltolauseessa omistettava partitiivissa (minulla ei ole aikaa); verbi on jo kieltomuoto (ole)
    if (p.neg) {
      // Kieltoverbi yksikössä (sus eai lean mánát = hänellä ei ollut lapsia)
      for (const t of toks.slice(toks.indexOf(p) + 1, i)) if (SME_NEG.has((t.clean || "").toLowerCase()) && !t.fixed) put(t, "ei");
      const x = toks[i + 1], xc = x?.ctx;
      if (xc?.pos === "N" && xc.f && !x.fixed) {
        const nn = (xc.tags || []).includes("Pl+Nom") && !(xc.tags || []).includes("Sg+Nom") ? "Pl" : "Sg";
        if ((xc.tags || []).includes(`${nn}+Nom`) && xc.f[`${nn}+Par`]) { x.finKey = `${nn}+Par`; put(x, (xc.prefix || "") + xc.f[`${nn}+Par`]); }
      }
      return;
    }
    const o = tok.opts?.[tok.choice || 0] || "", past = /^oli/.test(o) || /Prt/.test(tok.ctx?.tagOf?.get(o) || "");
    if (!/^(on|ovat|oli|olivat)$/.test(o)) return;
    put(tok, past ? "oli" : "on");
  });
  // go vertailun jälkeen = kuin (unnit bušeahtta go … = pienempi … kuin)
  toks.forEach((tok, i) => {
    if ((tok.clean || "").toLowerCase() !== "go" || !tok.opts?.includes("kuin")) return;
    // Myös heti go-sanan jälkeen (go boarrásat olbmot = kuin vanhemmat ihmiset)
    if (toks.slice(0, i + 2).some((t) => (t.ctx?.tags || []).some((tag) => /Comp/.test(tag)) || SENT_COMPARATIVES.has((t.clean || "").toLowerCase()))) put(tok, "kuin");
  });
}
// Omistuslause: tok i on leat-verbi, jota edeltää (1–2 sanaa ennen, ei kieltoa välissä) ihmisen tai persoonapronominin
// paikallissija lauseen alussa (sus ledje = hänellä oli / hun hadde, bártnis leat = pojalla on / gutten har).
// Palauttaa omistajan sanan (n = luku) tai null.
const SME_LOC_PRON = wordMap({ mus: "jeg", dus: "du", sus: "han/hun", mis: "vi", dis: "dere", sis: "de", munnos: "vi to", dudnos: "dere to", sudnos: "de to" });
function sentPossessor(toks, i) {
  const tok = toks[i];
  if (!(tok?.ctx?.pos === "V" && SME_LEAT.has(tok.ctx.lemma)) || tok.fixed) return null;
  for (const j of [i - 1, i - 2]) {
    const p = toks[j];
    if (!p || p.fixed) continue;
    const c = p.ctx, w = (p.clean || "").toLowerCase();
    const pron = SME_LOC_PRON[w] && c?.pos === "Pron";
    const n = ["Sg", "Pl"].find((x) => (c?.tags || []).includes(`${x}+Loc`));
    if ((pron || (c?.pos === "N" && n && c.human)) && (j === 0 || /[.!?,;:]/.test(toks[j - 1].punct || "") || CONJ_START.has((toks[j - 1].clean || "").toLowerCase()))) {
      // Kielto välissä (mus ii leat áigi = minulla ei ole aikaa / jeg har ikke tid)
      p.neg = toks.slice(j + 1, i).some((t) => SME_NEG.has((t.clean || "").toLowerCase()));
      p.n = n || "Sg";
      p.ruleLock = true;  // sanaparijärjestys ei vaihda (hän oli on yleisempi pari kuin hänellä oli)
      tok.ruleLock = true;
      return p;
    }
  }
  return null;
}
const CONJ_START = new Set(["ja", "muhto", "go", "ahte", "jus", "jos", "dasgo", "danin", "de", "vaikko", "dego"]);  // jos = jus (yötyö 10.12.)
// Norjan säännöt (pohjoissaame -> norja; norjassa ei ole sijoja): sija näkyy prepositiona ja sanajärjestyksenä.
// Esimerkkilausekoe 4 805 norjankielisellä esimerkillä (2026-11-18).
// leat-verbin sanakirjamuodot (lea -> leahkit sanakirjassa)
const SME_LEAT = new Set(["leat", "leahkit"]);
const NOB_POSTPOS = wordMap({ "rájes": "siden", "rádjái": "til", "maŋŋel": "etter", "maŋŋil": "etter", "ovdal": "før", "vuostá": "mot", "vuostái": "mot", "áigge": "under" });
// Persoonapronominin genetiivi substantiivin edellä (su riegádanbeaivi = hans/hennes fødselsdag)
const NOB_GEN_PRON = wordMap({ mu: "min", du: "din", su: "hans/hennes", min: "vår", din: "deres", sin: "deres", munno: "vår", dudno: "deres", sudno: "deres" });
const NOB_POSSESSIVE = /^(min|mitt|mine|din|ditt|dine|hans|hennes|vår|vårt|våre|deres|sin|sitt|sine)$/;
function sentContextNob(toks) {
  const numVal = (t) => !t ? 0 : t.num ? parseInt(t.clean || t.t, 10) || 0 : t.ctx?.pos === "Num" && !/^(okta|akta)$/.test(t.ctx.lemma || "") ? 2 : 0;
  const put = (tok, text) => {
    if (text == null || tok.fixed) return;
    tok.opts = [...new Set([text, ...(tok.opts || [])])];
    tok.choice = 0;
  };
  const isLeat = (t) => t?.ctx?.pos === "V" && SME_LEAT.has(t.ctx.lemma);
  toks.forEach((tok, i) => {
    const c = tok.ctx, prev = toks[i - 1], next = toks[i + 1];
    if (!c || c.pos === "V") return;
    const has = (t) => (c.tags || []).includes(t), f = c.f;
    // Persoonapronomini substantiivin edellä: omistusmuoto (mu ahkásaš = min alder)
    if (c.pos === "Pron" && c.subtype === "Pers" && next?.ctx?.pos === "N") {
      const pos = (tok.opts || []).find((o) => NOB_POSSESSIVE.test(o.toLowerCase())) || NOB_GEN_PRON[(tok.clean || "").toLowerCase()];
      if (pos) put(tok, pos);
      return;
    }
    if (!f || !["N", "Num", "Pron", "A"].includes(c.pos)) return;
    const pl = (c.tags || []).some((t) => t.startsWith("Pl+")) && !(c.tags || []).some((t) => t.startsWith("Sg+"));
    const def = f[pl ? "Pl+Def" : "Sg+Def"], indef = f[pl ? "Pl+Indef" : "Sg+Indef"];
    const pp = NOB_POSTPOS[(next?.clean || "").toLowerCase()];
    if (c.pos === "N" && pp && (has("Sg+Gen") || has("Pl+Gen")) && def) {
      // Postpositio prepositioksi eteen (čoahkkima maŋŋil = etter møtet); viikonpäivä ilman artikkelia (siden torsdag)
      const weekday = SENT_WEEKDAYS.has(c.lemma);
      put(tok, `${pp} ${weekday ? f["Sg+Indef"] : def}`);
      put(next, "");
      return;
    }
    if (c.pos === "N" && SENT_WEEKDAYS.has(c.lemma) && has("Sg+Gen") && !["N", "A", "Po"].includes(next?.ctx?.pos)) { put(tok, `på ${f["Sg+Indef"]}`); return; }
    if (c.pos === "N" && /mánnu$/.test(c.lemma || "") && has("Sg+Gen") && !["N", "A", "Po"].includes(next?.ctx?.pos)) { put(tok, `i ${f["Sg+Indef"]}`); return; }
    // Lukusanan jälkeen monikko (150 jagi = 150 år)
    if (c.pos === "N" && numVal(prev) >= 2 && has("Sg+Gen") && f["Pl+Indef"]) { put(tok, f["Pl+Indef"]); return; }
    // Paikallissija: lähdeverbin kanssa fra, muuten i
    const loc = ["Sg", "Pl"].find((n) => has(`${n}+Loc`));
    if (c.pos === "N" && loc && f[`${loc}+Def`]) {
      const src = toks.some((t) => t.ctx?.pos === "V" && SENT_SOURCE_VERBS.has(t.ctx.lemma));
      put(tok, `${src ? "fra" : "i"} ${f[`${loc}+Def`]}`);
      return;
    }
    // Objekti (genetiivin/akkusatiivin näköinen verbin jälkeen): epämääräinen muoto (fállat aviissa = tilby en avis)
    const amb = ["Sg", "Pl"].find((n) => has(`${n}+Gen`) && has(`${n}+Acc`));
    // Myös ilman verbiä lähellä (rinnasteinen objekti: ja buriid čálgoortnegiid = og gode velferdsordninger): genetiivi
    // ilman pääsanaa ei ole norjaa (velferdsordningenes)
    if (c.pos === "N" && amb && !["N", "A", "Po"].includes(next?.ctx?.pos) && !has(`${amb}+Nom`) && f[`${amb}+Indef`]) { put(tok, f[`${amb}+Indef`]); return; }
    // Genetiivi substantiivin edellä: norjassa yleensä ilman -s:ää (sámi giella = samisk språk, gáfe = kaffe)
    if (c.pos === "N" && (has("Sg+Gen") || has("Pl+Gen")) && next?.ctx?.pos === "N" && indef && !has("Sg+Nom")) put(tok, indef);
    // Adjektiivi monikollisen substantiivin edellä: monikko (viiddis váttisvuođat = store problemer)
    // Ei predikatiivissa paikallissijan edellä (Dat lea buorre mánáide = Det er bra for barna, ei "gode")
    if (c.pos === "A" && next?.ctx?.pos === "N" && (next.ctx.tags || []).some((t) => t.startsWith("Pl+")) && f.Pl
      && !(((next.ctx.tags || []).every((t) => /(Ill|Loc|Com|Ess)$/.test(t)) ||
        // ajanilmaus: Girjerájus lea rabas árgabeivviid = Biblioteket er åpent på hverdager (ei "åpne"; yötyö 10.12.)
        /^(mánnodat|vuossárga|disdat|disttat|maŋŋebárga|gaskavahkku|duorastat|bearjadat|lávvordat|lávvardat|sotnabeaivi|árgabeaivi)$/.test(next.ctx.lemma || "") || /^árgabeivviid$/i.test(next.clean || ""))
        && /^(lea|leat|lei|ledje|lean|ledjen|leamaš|livččii)$/.test((toks[i - 1]?.clean || "").toLowerCase()))) put(tok, f.Pl);
  });
  // Verbit: subjektipronomini pois, kun lauseessa on jo subjekti (son lea = han/hun er, ei "han/hun han/hun er");
  // leat + partisiippi = har/hadde + partisiippi; infinitiivi apuverbin jälkeen ilman å:ta (áigut fállat = skal tilby)
  const pron = new RegExp("^(" + Object.values(NOB_PRONOUNS).map((x) => x.replace(/[()]/g, "\\$&")).join("|") + ")\\s+");
  toks.forEach((tok, i) => {
    const c = tok.ctx;
    if (c?.pos !== "V" || !tok.opts || tok.fixed) return;
    const subjBefore = toks.slice(0, i).some((t) => t.name || ["N", "Pron"].includes(t.ctx?.pos));
    if (isLeat(tok) && clauseNext(toks, i).some((t) => t.ctx?.tagOf && [...t.ctx.tagOf.values()].includes("PrfPrc"))) {
      tok.auxPast = [...(c.tagOf?.entries() || [])].some(([o, tag]) => o === tok.opts[0] && /Prt/.test(tag));
      put(tok, "");
      return;
    }
    const tagged = tok.opts.map((o) => [o, c.tagOf?.get(o)]);
    const aux = clausePrev(toks, i).find(isLeat);
    if (aux) {
      const prc = tagged.find(([, tag]) => tag === "PrfPrc");
      if (prc) { put(tok, aux.auxPast ? prc[0].replace(/^har /, "hadde ") : prc[0]); return; }
    }
    if (toks.slice(Math.max(0, i - 3), i).some((t) => t.ctx?.pos === "V" && SME_MODAL.has(t.ctx.lemma))) {
      const inf = tagged.find(([, tag]) => tag === "Inf");
      if (inf) { put(tok, inf[0].replace(/^å /, "")); return; }
    }
    if (subjBefore) tok.opts = [...new Set(tok.opts.map((o) => o.replace(pron, "")))];
    // Kieltoverbin jälkeen: er ikke (ii leat), ei "ikke er"
    const prevNeg = SME_NEG.has((toks[i - 1]?.clean || "").toLowerCase()) && !toks[i - 1]?.roman;  // II = roomalainen numero, ei ii
    if (prevNeg) { tok.opts = tok.opts.map((o) => o.replace(/^\(ikke\)\s+/, "")); tok.swapPrev = true; }
  });
  // Omistus: sus ledje garra bákčasat = han/hun hadde sterke smerter, bártnis leat = gutten har
  toks.forEach((tok, i) => {
    const p = sentPossessor(toks, i);
    if (!p) return;
    const w = (p.clean || "").toLowerCase(), f = p.ctx.f;
    const subj = SME_LOC_PRON[w] || (f && (f[`${p.n}+Def`] || f[`${p.n}+Indef`]));
    if (!subj) return;
    const o = tok.opts?.[tok.choice || 0] || "", past = /\bvar\b/.test(o) || /Prt|Cond/.test(tok.ctx?.tagOf?.get(o) || "") || /^(livččii|livččiidet|livččiin|livččet|livčče|livččiimet)$/i.test(tok.clean || "");  // jos mus livččii = hvis jeg hadde
    put(p, /^\p{Lu}/u.test(p.clean || "") ? subj.charAt(0).toUpperCase() + subj.slice(1) : subj);
    put(tok, past ? "hadde" : "har");
  });
  // go vertailun jälkeen = enn
  toks.forEach((tok, i) => {
    if ((tok.clean || "").toLowerCase() !== "go") return;
    if (toks.slice(0, i).some((t) => (t.ctx?.tags || []).some((tag) => /Comp/.test(tag)) || SENT_COMPARATIVES.has((t.clean || "").toLowerCase()))) put(tok, "enn");
  });
}
const SENT_COMPARATIVES = new Set(["eanet", "eambbo", "unnit", "uhcit", "buoret", "buorebut", "heajut", "stuorát", "unnit", "guhkit", "oanehit", "árat", "maŋit", "jođáneappot", "nuorat", "boarrásit"]);
// Suomen sanaparien mukainen järjestys: vaihtoehto, joka sopii naapurisanojen kanssa (ennen joulua), nousee ensin.
// Sääntöjen ja sanakirjan järjestys painaa (−2 sijaa kohden), joten pari kumoaa sen vain selvällä erolla.
// Esimerkkilausekoe 2026-11-18: ensimmäinen vaihtoehto 85,1 % -> 86,1 %.
// Monikon apuverbi (ovat, olemme, olette, olivat, eivät ole …): partisiippi monikossa (leat mannan = ovat menneet, ei
// "ovat mennyt"; käyttäjän kuva 2026-11-20). Viimeisenä, kun apuverbin muoto on lopullinen.
function sentPluralParticiples(toks) {
  if (settings.lang !== "fin" || ocrTo() !== "fin") return;
  const isLeat = (t) => t?.ctx?.pos === "V" && SME_LEAT.has(t.ctx.lemma);
  toks.forEach((tok, i) => {
    const o = tok.opts?.[tok.choice || 0];
    if (!o || tok.fixed || isLeat(tok) || tok.ctx?.tagOf?.get(o) !== "PrfPrc" || !/(nut|nyt|lut|lyt|rut|ryt|sut|syt|tut|tyt)$/.test(o)) return;
    const aux = clausePrev(toks, i).filter(isLeat).pop(), ao = aux?.opts?.[aux.choice || 0] || "";
    const ai = toks.indexOf(aux), plNeg = (t) => /^(eivät|emme|ette)$/.test(t?.opts?.[0] || "") || SME_NEG_PL.test((t?.clean || "").toLowerCase());
    if (!/^(olemme|olette|ovat|olimme|olitte|olivat)$/.test(ao) && !(/^(ole|olleet)$/.test(ao) && (plNeg(toks[ai - 1]) || plNeg(toks[ai - 2])))) return;
    const pl = o.replace(/[uy]t$/, "eet");
    tok.ctx.tagOf.set(pl, "PrfPrc");
    tok.opts = [pl, ...tok.opts.filter((x) => x !== pl)]; tok.choice = 0;
  });
}
function sentRerank(toks) {
  if (!ngramDb || ngramLang !== settings.lang || ocrTo() !== settings.lang) return;
  // Norjan sanaparit (Leipzig) valitsivat huonompia vaihtoehtoja: Lause ja kuva 0,6 chrF huonompia kaikissa testijoukoissa
  // (09.12.: 555 rinnakkaislausetta 50,67 -> 51,47); suomessa järjestys auttaa. Norjan sanaparit jäävät yhdyssanoille.
  if (settings.lang === "nob" || settings.lang === "eng") return;
  const idSt = ngramDb.prepare("SELECT id FROM fin_vocab WHERE w = ?"), biSt = ngramDb.prepare("SELECT n FROM fin_bigram WHERE a = ? AND b = ?");
  const ids = new Map();
  const id = (w) => { if (!ids.has(w)) { idSt.bind([w]); ids.set(w, idSt.step() ? idSt.get()[0] : 0); idSt.reset(); } return ids.get(w); };
  const count = (a, b) => { const x = id(a), y = id(b); if (!x || !y) return 0; biSt.bind([x, y]); const n = biSt.step() ? biSt.get()[0] : 0; biSt.reset(); return n; };
  const words = (o) => (o || "").toLowerCase().replace(/\(.*?\)/g, "").match(/[\p{L}-]+/gu) || [];
  let uniSt = null;
  try { uniSt = ngramDb.prepare("SELECT n FROM fin_unigram WHERE id = ?"); } catch (e) { /* vanha tiedosto */ }
  const uni = (w) => { const x = id(w); if (!x || !uniSt) return 0; uniSt.bind([x]); const n = uniSt.step() ? uniSt.get()[0] : 0; uniSt.reset(); return n; };
  try {
    // Saman asun toinen verbi (girdet: kestävät / lentävät): naapurisanojen sanaparit ratkaisevat, nykyinen voittaa tasan
    const plain = (t) => (t.name || t.unknown || !t.opts ? t.clean || t.t : t.opts[0]) || "";
    toks.forEach((t, i) => {
      if (!t.verbAlts?.length || !t.opts?.length || t.fixed || t.choice) return;
      const pw = words(i > 0 ? plain(toks[i - 1]) : ""), nw = words(i + 1 < toks.length ? plain(toks[i + 1]) : "");
      const sc = (o) => { const ws = words(o); if (!ws.length) return 0; return (pw.length ? count(pw[pw.length - 1], ws[0]) : 0) + (nw.length ? count(ws[ws.length - 1], nw[0]) : 0); };
      // Perusmuotojen pari (lintu lentää), kun taivutettu pari puuttuu sanaparimallista: edellisen sanan yksikön
      // nominatiivi + verbin yksikön 3. persoona
      const subj = toks[i - 1]?.ctx?.f?.["Sg+Nom"] || (i > 0 ? words(plain(toks[i - 1]))[0] : "");
      const base = (fin) => { const f = fin && translationForms("fin", fin.replace(/\(.*?\)/g, "").trim(), "V"); return subj && f?.["Prs+Sg3"] ? count(subj.toLowerCase(), f["Prs+Sg3"]) : 0; };
      let best = null, bestS = sc(t.opts[0]) + base(t.verbFin);
      for (const a of t.verbAlts) { const sa = sc(a.opts[0]) + base(a.fin); if (sa > bestS) { best = a; bestS = sa; } }
      if (best) { t.opts = best.opts; t.ctx = { ...t.ctx, lemma: best.lemma, tagOf: best.tagOf }; t.lemma = best.lemma; }
    });
    // Harvinainen ensimmäinen käännös väistyy selvästi yleisemmälle (meiddei: kans -> myös), vain taipumattomissa
    // sanoissa ja inarin/koltan sanoissa (ei lauseyhteyden valitsemia muotoja)
    for (const t of toks) {
      if (!t.opts || t.opts.length < 2 || t.fixed || t.finKey || t.ctx?.tagOf || t.name || t.unknown) continue;
      // Pohjoissaamessa vain taipumattomat sanat (minun -> minä ja onko -> olla olivat vääriä, esimerkkilausekoe)
      if (!isMinor(settings.ocrFrom) && !["Adv", "Pcle", "CC", "CS", "Interj"].includes(t.ctx?.pos)) continue;
      const single = (o) => /^[\p{L}-]+$/u.test(o || "");
      if (!single(t.opts[0])) continue;
      const n0 = uni(t.opts[0].toLowerCase());
      let best = -1, bestN = n0 * 30;
      t.opts.slice(1, 5).forEach((o, k) => { if (single(o)) { const n = uni(o.toLowerCase()); if (n > bestN) { best = k + 1; bestN = n; } } });
      if (best > 0) t.opts = [t.opts[best], ...t.opts.filter((_, k) => k !== best)];
    }
    const first = toks.map((t) => words(t.fixed ? t.fixed.trans || t.fixed.word : t.name || t.unknown || !t.opts ? t.clean || t.t : t.opts[0]));
    toks.forEach((t, i) => {
      if (!t.opts || t.opts.length < 2 || t.fixed || t.name || t.unknown || t.ruleLock) return;
      // Tyhjä ensimmäinen vaihtoehto = sääntö sulautti sanan naapuriin (norjan postpositio: etter møtet, apuverbi):
      // ei järjestetä uudelleen, muuten sana palaisi (etter møtet etter; yötesti 2026-11-19)
      if (t.opts[0] === "") return;
      // Lauseyhteyden valitsema muoto (sija finKey, verbin muoto tagOf) ei väisty perusmuodolle: sanapari "Suomen kansa"
      // tai "mennä kotiin" kumosi muodot kansaan (Suoma álbmogii) ja mennyt (leat mannan) (käyttäjän kuva 2026-11-20).
      // Vaihtoehdoista valitaan silloin vain muotoja (kansaan / kansalle).
      const c = t.ctx, nom = c?.f && [c.f["Sg+Nom"], c.f["Pl+Nom"]];
      const locked = c?.tagOf?.has(t.opts[0]) ? "verb" : t.finKey && !/Nom$/.test(t.finKey) && nom && !nom.includes(t.opts[0]) ? "noun" : "";
      const allowed = (o) => !locked || (locked === "verb" ? c.tagOf.has(o) : !nom.includes(o) && !splitList(c.trans || "").includes(o));
      const score = (k) => {
        if (!allowed(t.opts[k])) return -Infinity;
        const ws = words(t.opts[k]);
        if (!ws.length) return -Infinity;
        let s = -2 * k;
        if (first[i - 1]?.length) s += Math.log1p(count(first[i - 1][first[i - 1].length - 1], ws[0]));
        if (first[i + 1]?.length) s += Math.log1p(count(ws[ws.length - 1], first[i + 1][0]));
        return s;
      };
      let best = 0, bestS = score(0);
      for (let k = 1; k < Math.min(t.opts.length, 6); k++) { const sc = score(k); if (sc > bestS) { best = k; bestS = sc; } }
      if (best) { t.opts = [t.opts[best], ...t.opts.filter((_, k) => k !== best)]; first[i] = words(t.opts[0]); }
    });
  } finally { idSt.free(); biSt.free(); uniSt?.free(); }
}
// Yhdyssanan osat käännöksineen (käsin jaettu tai haettu): alkuosat perusmuodon käännöksellä, viimeinen muodon
// mukaan (čoahkkin + bálvalusa = kokous + palvelun -> kokouspalvelun). Osa, jota ei löydy sellaisenaan, haetaan
// sumealla haulla (coahkkin -> čoahkkin).
// Inarin/koltan osa: sana (tarkka asu, tarkkeeton asu, yhdysmuoto tai sumea haku) ja ensimmäinen käännös
function minorPartInfo(lang, raw, fz) {
  let p = raw.toLowerCase(), row = minorRows(lang, p)[0];
  if (!row) row = mall(lang, `SELECT w.* FROM ${lang}_forms f JOIN ${lang}_words w ON w.id = f.word_id WHERE f.fold = ? LIMIT 1`, [minorFold(lang, p)])[0];
  if (!row) { const id = minorCmp(lang).get(minorFold(lang, p)); if (id) row = mall(lang, `SELECT * FROM ${lang}_words WHERE id = ?`, [id])[0]; }
  if (!row && p.length >= 3) {
    const f = fz().search(p, 3, 3);
    if (f && !f.parts) { p = f.word; row = minorRows(lang, p)[0]; }
  }
  const all3 = row ? splitList(minorTranslation(lang, row, ocrTo())).map((x) => x.replace(/^≈\s*/, "").replace(/\s*\([^)]*\)/g, "").trim()).filter(Boolean) : [];
  return { word: p, trans: all3[0] || "", cands: all3.slice(0, 3), base: row && row.lemma.toLowerCase() !== p ? row.lemma : "" };
}
// Yhdyssanan viimeinen osa on substantiivi: verbin muoto ei kelpaa, jos samalla asulla on substantiivin tai adjektiivin
// tulkinta (giellaoahpa = kielioppi + Gen, ei oahppat "oppia" -> kieliopi; julkaisutesti 2026-11-19)
// Alkuosa: pronomini tai verbi ei aloita yhdyssanaa, jos osalla on substantiivin tai adjektiivin tulkinta
// (dáiddabargu = taide + työ, ei dát "tämä" -> tämä työ; bivdinlohpi ei pyytää lupa; smi-mt-vertailu 2026-11-19)
function lastNoun(g, word, last) {
  if (!g.id) return g;
  // Käännöskielen sarake (ennen aina suomi: norjan lauseeseen tuli "pukkellaks patoutuma"; 2026-11-26)
  const tl = ["fin", "nob"].includes(ocrTo()) ? ocrTo() : settings.lang, col = (LANGUAGES[tl] || LANGUAGES.fin).col;
  // Viimeinen osa, joka on itse substantiivin perusmuoto (dikšun = hoito), ennen toisen sanan taivutusmuotoa
  // (dikšu + essiivi = hoitona -> potilaan hoitona)
  if (last && g.lemma) {
    const base = all(`SELECT * FROM dictionary WHERE lemma_fold = ? AND pos = 'N' AND ${col} != '' AND subtype != 'Prop' ORDER BY freq DESC LIMIT 1`, [fold(word)])[0];
    if (base) return { lemma: "", form: "", trans: translationOf(base, 2, tl), say: word, query: word, id: base.id };
  }
  const own = all("SELECT pos FROM dictionary WHERE id = ?", [g.id])[0];
  if (!own || own.pos === "N") return g;
  if (!last && !["Pron", "V"].includes(own.pos)) return g;
  // Viimeinen osa: verbi tai adjektiivi (myös vertailuaste: ahkidat = ikävämpi / ikävät): substantiivi ensin, jos on
  const want = !last ? ["N", "A"] : own.pos === "V" ? ["N", "A"] : ["N"];
  const row = queryDatabase(word).find((r) => SAMI_RANKS.includes(r.rank) && want.includes(r.pos) && r[col] && r.subtype !== "Prop");
  if (!row) return g;
  const lemma = fold(row.sme_lemma) !== fold(word) ? row.sme_lemma : "";
  return { lemma, form: lemma ? ocrFormTranslation(row, word) : "", trans: translationOf(row, 2, tl), say: word, query: word, id: row.id };
}
const hasCompTag = (surface) => all(`SELECT 1 FROM paradigms p JOIN tags t ON t.id = p.tag_id WHERE p.surface = ? AND (t.tag LIKE '%Comp%' OR t.tag LIKE '%Superl%') LIMIT 1`, [surface]).length > 0
  && !all(`SELECT 1 FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ? AND d.pos = 'N' LIMIT 1`, [surface]).length;
// Suomen verbistä -minen-substantiivi taivutustaulun 3. infinitiivin illatiivista (valmistautumaan -> valmistautuminen)
function finMinen(verb) {
  if (!verb || /\s/.test(verb)) return null;
  const row = all("SELECT forms FROM fin_forms WHERE word = ?", [verb])[0];
  const m = row && (row.forms.split(";").find((c) => c.startsWith("InfMa+Ill=")) || "").split("=")[1];
  const f = m && m.split("/")[0];
  return f && /m[aä][aä]n$/.test(f) ? f.replace(/m[aä][aä]n$/, "minen") : null;
}
function compoundPartsInfo(parts, opts = {}) {
  const lang = settings.ocrFrom;
  if (isMinor(lang)) {
    let mf = null;
    const fz = () => (mf ||= minorFuzzySearch(lang));
    const out = parts.map((x) => minorPartInfo(lang, x, fz));
    mf?.free();
    const pick = ocrTo() === "fin" && out.every((x) => x.cands?.length) ? chooseCompoundFin(out.map((x) => x.cands)) : null;
    if (pick && !pick.guessed) return { parts: out, word: out.map((x) => x.word).join(""), trans: pick.prefix + pick.last, prefix: pick.prefix, lastLemma: pick.last };
    return { parts: out, word: out.map((x) => x.word).join(""), trans: out.map((x) => x.trans || `[${x.word}]`).join(" + "), guessed: true };
  }
  let fz = null;
  const cmpOf = (p) => cmpLemma.get(p) || (hasTable("sme_cmp") ? all("SELECT lemma FROM sme_cmp WHERE stem = ?", [p])[0]?.lemma : null);
  const out = parts.map((raw, k) => {
    // Viimeinen osa on taivutettu kokonainen sana (guovllu = seudun), ei yhdysmuodon alkuosa (guovlla = kieleke)
    const last = k === parts.length - 1;
    // Pienellä kirjoitettu alkuosa ei ole paikannimi (juovlaáigi: juovla- ei ole Juovla = Juladalen; yötyö 10.12.)
    const noProp = (x) => (!opts.named && !last && !base && (x.prop || /^\p{Lu}/u.test(x.lemma || "")) && !/^\p{Lu}/u.test(raw) ? { trans: "" } : x);
    let p = raw.toLowerCase(), base = last ? null : cmpOf(p), g = noProp(lastNoun(ocrGloss(base || p), base || p, last));
    if (!g.trans && p.length >= 3) {
      fz ||= ocrFuzzySearch();
      const f = fz.search(p, 3, 3);
      if (f && !f.parts) { p = f.word; base = last ? null : cmpOf(p); g = noProp(lastNoun(ocrGloss(base || p), base || p, last)); }
    }
    // Englanniksi osa ilman sanakirjan englantia: Wiktionaryn taulukot takaperin norjan/suomen merkityksen kautta
    // (hoteallabargit = hotel + worker; ihmisten tekemiä, ei konekäännöstä; yötyö 09.12.)
    if (!g.trans && settings.lang === "eng" && typeof senRevGloss === "function") { const rg = senRevGloss(g.lemma || base || p) || (typeof senSurfaceGloss === "function" ? senSurfaceGloss(p) : null); if (rg) g = { ...g, trans: rg.replace(/^to /, ""), form: "" }; }
    let trans = ((last && g.form ? g.form.split(" / ").pop() : g.trans) || "").split(", ")[0].replace(/\s*\([^)]*\)/g, "").replace(/^≈\s*/, "").trim();
    let cands = splitList(g.trans || "").map((x) => x.replace(/\s*\([^)]*\)/g, "").replace(/^≈\s*/, "").trim()).filter(Boolean).slice(0, 3);
    // Alkuosan pohjasanat (der_base): váralašvuođa -> váralaš (vaarallinen), várra (vaara); valinta korpuksen mukaan
    // (vaara + tiedote = vaaratiedote). Vain, jos osalla ei ole omaa suomennosta: vertailussa sanakirjan 10 624
    // yhdyssanalla pohjasanat omien käännösten lisänä muuttivat 14 käännöstä eikä yhtään parempaan
    // (julkisuusperiaate -> julkinenperiaate, työttömyyseläke -> työeläke)
    // Johdettu suomennos (≈, der_fin) ei ole sanakirjan oma: pohjasanat mukaan myös silloin (váralašvuođa ≈ vaarallisuus)
    if (!last && settings.lang === "fin" && (!cands.length || /^≈/.test(g.trans || "")) && !window.NO_DER_BASES) {  // NO_DER_BASES: vertailukoe
      for (const b of derBasesOf(base || g.lemma || p)) {
        // Pohjasana on substantiivi tai adjektiivi (várra = vaara, ei adverbi várra = ehkä)
        const row = all("SELECT finnish_translation AS f FROM dictionary WHERE sme_lemma = ? AND pos IN ('N', 'A') AND finnish_translation != '' ORDER BY freq DESC LIMIT 1", [b])[0];
        const bt = row ? splitList(row.f).map((x) => x.replace(/\s*\([^)]*\)/g, "").trim()).filter(Boolean)[0] : "";
        if (bt && !cands.includes(bt)) cands.push(bt);
      }
      cands = cands.slice(0, 3);
    }
    // Vertailu- tai yläaste viimeisenä osana (ahkidat = ikävämpi) ei ole yhdyssanan pääsana: ei koota
    const comp = last && hasCompTag(p);
    // Alkuosa on verbin tekemisen muoto (ráhkkanan = ráhkkaneapmi "valmistautuminen"; ráhkkanan + barggut): suomeksi
    // -minen-substantiivi (valmistautua -> valmistautuminen), jolloin yhdyssanan voi koota (valmistautumistyöt;
    // käyttäjän kuva 2026-11-26). Muoto suomen taivutustaulusta (InfMa+Ill: tekemään -> tekeminen), ei arvata.
    let vnoun = false;
    if (!last && settings.lang === "fin" && g.pos === "V") {
      // Ensin sanakirjan oma tekemisen substantiivi (ráhkkanit -> ráhkkaneapmi "valmistautuminen"), sitten -minen-muoto
      const vl = g.lemma || p, stem = vl.replace(/(it|at|ut|ot|et)$/, "");
      const own = stem !== vl ? all(`SELECT finnish_translation AS f FROM dictionary WHERE pos = 'N' AND sme_lemma IN (?, ?, ?) AND finnish_translation != '' LIMIT 1`,
        [stem + "eapmi", stem + "apmi", stem + "upmi"])[0] : null;
      const mi = own ? splitList(own.f).map((x) => x.replace(/\s*\([^)]*\)/g, "").trim()).filter((x) => /minen$/.test(x)) : [];
      const gen = mi.length ? mi : cands.map(finMinen).filter(Boolean);
      if (gen.length) { trans = gen[0]; cands = gen.slice(0, 3); vnoun = true; }
    }
    return { word: p, trans, cands, base: base || g.lemma || "", comp, vnoun };
  });
  fz?.free();
  // Kaksi sanaa ilman väliä (ML Kit: golmmasámegillii = golmma sámegillii; käyttäjän kuva 2026-11-20): vain kaksi osaa,
  // koko sana ei ole sanakirjassa, ja alkuosa on sellaisenaan lukusana tai pronomini (ei yhdyssanan alkuosa). Silloin
  // sanat erikseen omissa muodoissaan (kolmen saameksi), ei yhdyssanaa (kolme + saame). Laajempi sääntö (myös adverbit,
  // verbit) muutti 914 sanakirjan yhdyssanan käännöstä (Máhtevahkku, boradanbeavdi), joten vain nämä.
  const sep = out.length === 2 && out[0].word.length >= 3 && !cmpLemma.get(out[0].word) && !ocrGloss(parts.join("").toLowerCase()).id && (() => {
    const g0 = ocrGloss(out[0].word), lem = g0.lemma || out[0].word;
    if (!g0.id) return false;
    const ps = all("SELECT DISTINCT pos FROM dictionary WHERE sme_lemma = ?", [lem]).map((r) => r.pos);
    // Sama kirjoitusasu substantiivina tai adjektiivina (dáidda = taide, myös pronominin muoto): yhdyssanan alkuosa
    const own = all("SELECT DISTINCT pos FROM dictionary WHERE sme_lemma = ?", [out[0].word]).map((r) => r.pos);
    return ps.length > 0 && ps.every((pp) => pp === "Num" || pp === "Pron") && !own.some((pp) => pp === "N" || pp === "A");
  })();
  if (sep) {
    const words = out.map((x) => { const g = ocrGloss(x.word); return ((g.lemma ? g.form || g.trans : g.trans) || x.trans || `[${x.word}]`).split(" / ")[0].split(", ")[0].trim(); });
    return { parts: out.map((x, k) => ({ ...x, trans: words[k] })), word: out.map((x) => x.word).join(" "), trans: words.join(" "), separate: true };
  }
  // Suomeksi: osien merkitys ja liitos sen mukaan, mikä on suomea; viimeinen osa saman muodon mukaan kuin ennen
  // Suomeksi yhdistetään vain, jos yhdistelmä on suomen korpuksessa (98 % oikea sija ja luku, ei keksittyjä sanoja).
  // Muuten osien merkitykset plussalla (julkituominen + järjestystä), ei arvattua yhdyssanaa (julkaisemiskuntoa):
  // tarkistus 10 807 taivutetulla yhdyssanalla, arvatuista 18 % ei ollut suomea (2026-11-19)
  // Isolla alkava (paikannimi Roavvenjárga, Rovaniemi) ei ole suomeksi kokoonpantava yhdyssana: vain osat
  const named = !!opts.named;
  const tl = settings.lang;
  const pick0 = !named && ocrTo() === tl && out.every((x) => x.cands.length) ? (tl === "fin" ? chooseCompoundFin(out.map((x) => x.cands)) : tl === "eng" ? chooseCompoundEng(out.map((x) => x.cands)) : tl === "nob" ? chooseCompoundNob(out.map((x) => x.cands)) : null) : null;
  const pick = pick0 && !pick0.guessed ? pick0 : null;
  if (pick) {
    const lastForm = out[out.length - 1].trans, firstLemma = out[out.length - 1].cands[0];
    let lastText = pick.last;
    // Viimeisen osan taivutettu muoto: sama muoto valitulle merkitykselle (palvelua -> vaihetta)
    if (lastForm && lastForm !== firstLemma) {
      const fFirst = translationForms(tl, firstLemma, "N"), fPick = translationForms(tl, pick.last, "N");
      const key = fFirst && Object.keys(fFirst).find((k) => !k.startsWith("__") && fFirst[k] === lastForm);
      lastText = (key && fPick?.[key]) || (pick.last === firstLemma ? lastForm : pick.last);
    }
    // Taivutettu viimeinen osa vahvistettava sekin (Voikon hyväksymä sana korpuksessa): veli -> "veliä" ei ole suomea
    // (oikein veljiä), joten silloin osat erikseen eikä virheellistä yhdyssanaa (isoveliä)
    const qq = ngramQ();
    const lastOk = lastText === pick.last || !qq || qq.uni(lastText.toLowerCase()) > 0 || qq.uni((pick.prefix + lastText).toLowerCase()) > 0;
    if (lastOk && !out[out.length - 1].comp)
      return { parts: out, word: out.map((x) => x.word).join(""), trans: pick.prefix + (/\s$/.test(pick.prefix) ? lastText : lastText.toLowerCase()), prefix: pick.prefix, lastLemma: pick.last, guessed: !!pick.guessed };
  }
  // Perusmuoto on korpuksessa, mutta juuri tämä taivutusmuoto ei (apulaisoikeusasiamies, ei -miehiltä): Lause taivuttaa
  // viimeisen osan lauseyhteyden mukaan, joten sille vahvistettu alkuosa (käyttäjä 10.12.: apulaisoikeusasiamiehen kanssa)
  const conf = pick && !out[out.length - 1].comp ? { confPrefix: pick.prefix, confLemma: pick.last } : {};
  // Osien merkitykset: alkuosista suomen tekstissä yleisin vaihtoehto (giella = "ansa, kieli" -> kieli), viimeinen
  // osa muodossaan (järjestystä)
  const q = ngramLang === tl && ["fin", "nob"].includes(tl) ? ngramQ() : null;
  const common = (x) => (q && x.cands.length > 1 ? x.cands.slice(0, 3).map((c) => [c, q.uni(c.toLowerCase())]).sort((a, b) => b[1] - a[1])[0][0] : x.trans);
  // Viimeisen osan taivutusmuoto vain vahvistettuna (Voikon hyväksymä sana korpuksessa), muuten perusmuoto:
  // veli -> "veliä" on taulussa väärin (veljiä), joten suuri + veli
  const lastShown = (x) => (q && x.trans && x.cands[0] && x.trans !== x.cands[0] && !q.uni(x.trans.toLowerCase()) ? x.cands[0] : x.trans);
  const shown = out.map((x, k) => (k < out.length - 1 ? common(x) : lastShown(x)) || `[${x.word}]`);
  return { parts: out, word: out.map((x) => x.word).join(""), trans: shown.join(" + "), guessed: true, ...conf };
}
// Osiin jako ja korjauspaneeli: pohjoissaame sekä inari ja koltta, kun niiden sanasto on ladattu
const sentCanSplit = () => settings.ocrFrom === "sme" || (isMinor(settings.ocrFrom) && hasMinor(settings.ocrFrom));
// Käsin jako: oletusjako haun mukaan, jos osien pituudet täsmäävät tekstiin
function sentDefaultCuts(text) {
  const w = text.toLowerCase(), cuts = new Set();
  const lang = settings.ocrFrom;
  if (!sentCanSplit() || w.length < 6) return cuts;
  // Sanakirjan sana sellaisenaan: ei oletusjakoa (tuʹtǩǩummša ei ole tuʹtǩǩ + ummša)
  if (isMinor(lang) ? mall(lang, `SELECT 1 FROM ${lang}_forms WHERE fold = ? LIMIT 1`, [minorFold(lang, w)]).length : ocrGloss(w).trans) return cuts;
  let parts;
  if (isMinor(lang)) {
    parts = splitMinorCompound(lang, w)?.map((x) => x.stem);
    if (!parts) { const fz = minorFuzzySearch(lang), f = fz.search(w); fz.free(); parts = f?.parts?.map((x) => x.stem); }
  } else {
    const fz = ocrFuzzySearch(), f = fz.search(w);
    fz.free();
    parts = f?.parts || splitCompound(w);
  }
  if (parts && parts.join("").length === [...w].length) {
    let pos = 0;
    for (const p of parts.slice(0, -1)) { pos += [...p].length; cuts.add(pos); }
    cuts.parts = parts;  // sanakirjan kirjoitusasu (čoahkkin + bálvalusa kuvan coahkkinbalvalusa-sanasta)
  }
  return cuts;
}
function sentSplitParts() {
  const letters = [...sent.split.text], parts = [];
  let from = 0;
  for (const c of [...sent.split.cuts].sort((a, b) => a - b)) { parts.push(letters.slice(from, c).join("")); from = c; }
  parts.push(letters.slice(from).join(""));
  return parts.filter(Boolean);
}
function renderSentSplit() {
  const box = $("sent-split");
  if (!box || !sent?.split) return;
  const letters = [...sent.split.text];
  // Sama jako kuin ehdotettu: osat sanakirjan kirjoitusasussa (coahkkin -> čoahkkin = kokous, ei kuvan kirjaimin
  // "tikitys"; oikea kuva 2026-11-20)
  const def = sentDefaultCuts(sent.split.text);
  const same = def.parts && def.size === sent.split.cuts.size && [...def].every((c) => sent.split.cuts.has(c));
  const parts = sentSplitParts(), info = parts.length > 1 ? compoundPartsInfo(same ? def.parts : parts) : null;
  sent.split.info = info;
  box.innerHTML = `<p class="sent-lab">${esc(t("sentSplitHint"))}</p><div class="sent-split-w">` +
    letters.map((c, i) => `<span class="sl">${esc(c)}</span>` + (i < letters.length - 1
      ? `<button type="button" class="sg${sent.split.cuts.has(i + 1) ? " cut" : ""}" data-cut="${i + 1}" aria-label="${esc(t("sentSplit"))} ${i + 1}"></button>` : "")).join("") +
    `</div>` + (info ? `<div class="sent-split-res">${info.parts.map((x) => `<span><b>${esc(x.word)}</b> ${esc(x.trans || "?")}</span>`).join(info.separate ? " · " : " + ")}` +
      `<div class="sent-split-tr">→ ${esc(info.trans)}</div></div>` : "");
}
const sentKey = (tok) => `${tok.cx},${tok.cy}`;
// Arvattu suomen yhdyssana (ei suomen korpuksessa) yhdeksi sanaksi plussien sijaan (käyttäjä 2026-11-26):
// kyttyrälohi + kalapadossa = kyttyrälohipadossa; yhdysmerkki, kun sama vokaali kohtaa (kala-aikomus). Vain yksisanaiset,
// tunnetut osat; -nen-adjektiivi alkuosana ei käy (tasainen + pohja). Merkit \uE000 … \uE001 = katkoviivalla alleviivattu
// (koottu sovelluksessa); kopioitavassa tekstissä ei merkkejä.
function sentCmpJoin(text) {
  const ps = text.split(" + ");
  // Norja: osat yhteen (særskriving on virhe: skole + bil = skolebil), nimen jälkeen yhdysmerkki (Alta-kirke),
  // ei kolmea samaa konsonanttia (buss + stasjon = busstasjon)
  if (settings.lang === "nob") {
    if (ps.length < 2 || !ps.every((x) => /^[\p{L}-]+$/u.test(x))) return null;
    let out = ps[0];
    for (const x of ps.slice(1)) out += /^\p{Lu}/u.test(out) && !/-/.test(out) ? "-" + x.toLowerCase() : (out.slice(-2, -1) === out.slice(-1) && out.slice(-1) === x[0].toLowerCase() ? x.slice(1).toLowerCase() : x.toLowerCase());
    return /^\p{Lu}/u.test(ps[0]) ? out : out.toLowerCase();
  }
  if (ps.length < 2 || !ps.every((x) => /^[\p{L}-]+$/u.test(x)) || ps.slice(0, -1).some((x) => /nen$/.test(x) && !/minen$/.test(x))) return null;
  // -minen alkuosana: valmistautuminen + työt = valmistautumistyöt
  for (let k = 0; k < ps.length - 1; k++) ps[k] = ps[k].replace(/minen$/, "mis");
  // Nimi alkuosana genetiivissä ja isolla (Teno + laakso = Tenonlaakso), kuten suomen paikannimiyhdyssanoissa
  const name = /^\p{Lu}/u.test(ps[0]) && (translationForms("fin", ps[0], "N") || {})["Sg+Gen"];
  // Kielen nimi pienellä (inarinsaame, tenonsaame), paikka isolla (Tenonlaakso, Utsjoensuu)
  const lang = /(kieli|kiel[ei]|saame|suomi|ruotsi|norja|venäjä)/i.test(ps[ps.length - 1]);
  let out = name ? (lang ? name.split(" / ")[0].toLowerCase() : name.split(" / ")[0]) : ps[0].toLowerCase();
  for (const x of ps.slice(1)) {
    const a = out.slice(-1), b = x[0].toLowerCase();
    out += (a === b && /[aeiouyäö]/.test(a) ? "-" : "") + x.toLowerCase();
  }
  return "\uE000" + out + "\uE001";
}
// Näytettävä teksti: sisäiset merkit pois (\uE000/\uE001 = merkinnät, \uE003 = lyhenteen tai päiväyksen piste)
const sentShow = (x) => String(x ?? "").replace(/[\uE000\uE001]/g, "").replace(/\uE003/g, ".");
function sentWordText(tok) {
  const raw0 = sentWordTextRaw(tok);
  // Norjan yhdyssana: alkuosat viimeisen sanan eteen (fra bilen -> fra skolebilen)
  const raw = tok.ctx?.nobPrefix && raw0 && !/\s\+\s/.test(raw0) ? raw0.replace(/(\S+)((?:\s+(?:min|mitt|mine|din|ditt|dine|hans\/hennes|hans|hennes|sin|sitt|sine|vår|vårt|våre|deres))?)$/, (m, w, poss) => (sentCmpJoin(`${tok.ctx.nobPrefix} + ${w}`) || `${tok.ctx.nobPrefix}${w}`) + poss) : raw0;
  if (!raw || !raw.includes(" + ")) return raw;
  // Muuten osat välilyönnillä ilman plussia (käyttäjä 2026-11-26: plussat sekoittivat lauseen lukemista);
  // osat plussin kanssa näkyvät yhä sanan valikossa
  return (tok.cmpJoin && sentCmpJoin(raw)) || raw.replace(/ \+ /g, " ");
}
// Vakiintuneet lyhenteet pisteen kanssa (omd. = ovdamearkka dihte, gč. = geahča, jna. = ja nu ain, nr. = nummar,
// gov. = govva); loppupiste tulee tok.punctista (yötyö 09.12.: näkyivät hakasulkeissa)
const SME_ABBR = { omd: { fin: ["esimerkiksi"], nob: "f.eks", eng: "e.g" }, "gč": { fin: "ks", nob: ["se"], eng: ["see"] }, jna: { fin: "jne", nob: "osv", eng: "etc" },
  nr: { fin: "nro", nob: "nr", eng: "no" }, gov: { fin: "kuva", nob: "fig", eng: "fig" } };
// Lyhenne kaksoispisteellä ja sijapäätteellä (NSR:in = NSR:n kanssa / med NSR / with NSR, NRK:s, SÁL:ii, CD:a; 09.12.).
// Suomeksi pääte lyhenteen viimeisen kirjaimen suomenkielisen nimen mukaan (koo -> NRK:hon, NRK:ssa; är -> NSR:ään)
const FI_LETTER = { A: "aa", B: "bee", C: "see", D: "dee", E: "ee", F: "äf", G: "gee", H: "hoo", I: "ii", J: "jii", K: "koo", L: "äl", M: "äm", N: "än", O: "oo",
  P: "pee", Q: "kuu", R: "är", S: "äs", T: "tee", U: "uu", V: "vee", W: "vee", X: "äks", Y: "yy", Z: "tseta", Å: "oo", Ä: "ää", Ö: "öö", Á: "aa", Č: "tsee", Š: "äs", Ž: "tsee", Đ: "dee", Ŋ: "äng", Ŧ: "tee" };
function sentAbbrCase(clean) {
  const m = String(clean || "").match(/^([\p{Lu}\d][\p{Lu}\d-]*\p{Lu}[\p{Lu}\d-]*):(\p{Ll}{1,3})$/u);
  if (!m) return null;
  const [, x, e] = m, cs = /^(ii|ai|ui|ei)$/.test(e) ? "Ill" : /^[aeiou]?s$/.test(e) ? "Loc" : /^[aei]?in$/.test(e) ? "Com" : /^[aeiou]$/.test(e) ? "Gen" : null;
  if (!cs) return null;
  const L = settings.lang;
  if (L === "eng") return { Ill: "to ", Loc: "in ", Com: "with ", Gen: "" }[cs] + x;
  if (L === "nob") return { Ill: "til ", Loc: "i ", Com: "med ", Gen: "" }[cs] + x;
  if (L !== "fin") return null;
  const name = FI_LETTER[x.slice(-1)];
  if (!name) return cs === "Com" ? x + ":n kanssa" : cs === "Gen" ? x + ":n" : null;
  const back = /[aou]/.test(name), v = name.slice(-1);
  if (cs === "Com") return x + ":n kanssa";
  if (cs === "Gen") return x + ":n";
  if (cs === "Loc") return x + (back ? ":ssa" : ":ssä");
  return x + (/[aeiouyäö]{2}$/.test(name) ? ":h" + v + "n" : back ? ":aan" : ":ään");
}
// Taivutettu nimi englanniksi ja norjaksi perusmuodossa ja sijan prepositiolla (Niillasa = Niillas, Ántein = with Ánte /
// med Ánte, Ántii = to Ánte; 09.12.). Suomessa nimi taipuisi, joten ennallaan. Monikkotulkinnat ohitetaan (nimet yksikössä).
function sentNameCase(tok) {
  const L = settings.lang, lem = tok.lemma, w = String(tok.clean || "");
  if (!["eng", "nob"].includes(L) || !lem || /\s|\+/.test(lem) || fold(lem) === fold(w)) return null;
  let tags = [];
  try { tags = all("SELECT DISTINCT t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ? AND d.sme_lemma = ?", [w.toLowerCase(), lem]).map((r) => r.tag); } catch (e) { return null; }
  if (!tags.length) tags = (() => { try { return all("SELECT DISTINCT t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ? AND d.sme_lemma = ?", [w, lem]).map((r) => r.tag); } catch (e) { return []; } })();
  const sg = tags.filter((x) => /^Sg\+/.test(x));
  if (!sg.length) return null;
  const P = L === "eng" ? { Com: "with ", Ill: "to ", Loc: "in ", Ess: "as " } : { Com: "med ", Ill: "til ", Loc: "i ", Ess: "som " };
  const cs = ["Com", "Ill", "Loc", "Ess"].find((c) => sg.includes("Sg+" + c) && sg.every((x) => x === "Sg+" + c));
  // Liikeverbin kanssa lokatiivi = mistä (bođii Gáregasnjárggas = came from …), kuten substantiiveilla
  if (cs === "Loc" && (sent?.toks || []).some((x) => /^(boahtit|vuolgit|máhccat|fárret|johtit|beassat)$/.test(x.lemma || ""))) return (L === "eng" ? "from " : "fra ") + lem;
  if (cs) return P[cs] + lem;
  if (sg.every((x) => /^Sg\+(Gen|Acc)$/.test(x))) return lem;
  return null;
}
function sentWordTextRaw(tok) {
  { const ab = (tok.unknown || tok.name || tok.capKeep) && sentAbbrCase(tok.clean); if (ab) return ab; }
  if (tok.abbr && SME_ABBR[tok.abbr][settings.lang]) { const v = SME_ABBR[tok.abbr][settings.lang]; return Array.isArray(v) ? v[0] : v + "\uE003"; }  // taulukko = kokonainen sana  // piste lopuksi (sentTranslation)
  if (tok.fixed) return tok.fixed.trans || (tok.fixed.keep ? tok.fixed.word : `[${tok.fixed.word}]`);
  // Luku (9.11.) sellaisenaan, mutta lopun välimerkki tulee tok.punctista: muuten "9.11.."
  if (tok.name) { const nm = sentNameCase(tok); if (nm) return nm; return tok.clean || (tok.punct ? tok.t.slice(0, -tok.punct.length) : tok.t); }
  if (tok.unknown) return tok.capKeep ? tok.clean || tok.t : `[${(tok.word && ocr?.words?.some((x) => x.cx === tok.cx && x.cy === tok.cy && !x.unknown) ? tok.word : tok.clean) || tok.t}]`;
  const o = tok.opts?.[tok.choice || 0];
  return o === "" ? "" : o || tok.clean;  // tyhjä = sana sulautui naapuriin (norjan postpositio, apuverbi)
}
function sentTranslation() {
  // Kuvan suomen-, norjan- tai englanninkielinen lause saameksi Lauseen koneella (käyttäjä 09.12.: lauseen käännös myös
  // norjankieliselle kuvalle); sanoittainen käännös jää varalle (sanat sirujen alla ennallaan)
  if (sent && !sent.lause && settings.ocrFrom === "ui") { const s = uiSentenceTranslate(sent.toks); if (s) return s; }
  // Lyhenteen piste (\uE003) vasta nyt: virkkeen alun iso kirjain ja loppupiste eivät pidä sitä virkkeen loppuna
  // Käskymuodon oma huutomerkki + virkkeen huutomerkki (Mana! = Gå!!): yksi, ellei lähteessä ollut kahta
  const src = (sent?.toks || []).map((x) => x.punct || "").join("");
  let out = String(finSentenceMode(sentTranslationInner) ?? "").replace(/\uE003(?=\.)/g, "").replace(/\uE003/g, ".");
  if (!/([!?])\1/.test(src)) out = out.replace(/([!?])\1+/g, "$1");
  // Norjan määräisen muodon yhdysviiva (do-en = doen, sanakirjan taivutusmuoto; yötesti 11.12.: "Do-en er i andre etasje")
  if (settings.lang === "nob") out = out.replace(/(^|[^\p{L}-])(\p{L}{1,3}[aeiouyæøå])-(en|et|a|ene)(?![\p{L}-])/gu, "$1$2$3");
  return out;
}
function uiSentenceTranslate(toks) {
  const text = (toks || []).map((tok) => (tok.fixed?.edited ? tok.fixed.word : (tok.t || tok.clean || "").replace(/[,.;:!?]+$/, "")) + (tok.punct || "")).join(" ").trim();
  if (!text) return "";
  try {
    if (settings.lang === "nob" && typeof lauseNbTranslate === "function") return lauseNbTranslate(text) || "";
    if (settings.lang === "eng" && typeof lauseEnTranslate === "function") return lauseEnTranslate(text) || "";
    if (settings.lang === "fin" && typeof lauseParse === "function") return lauseSentence(lauseParse(text)) || "";
  } catch (e) { console.warn("ui sentence", e.message); }
  return "";
}
function finSentenceMode(fn) {
  const was = finInSentence;
  finInSentence = true;
  try { return fn(); } finally { finInSentence = was; }
}
function sentTranslationInner() {
  let words = sent.toks.map((tok) => [sentWordText(tok), tok.punct]);
  // Saame -> englanti (Lause): verbin persoona, kielto, pronominien sijat, omistus (lauseet-en.js)
  // 09.12.: myös kuvan lauseessa (Poimi lause englanniksi; ilman kerrosta Tatoeba 32.7, sen kanssa 64.6)
  if (settings.lang === "eng" && (sent?.lause || settings.ocrFrom === "sme") && typeof smeEngRealize === "function") { try { words = smeEngRealize(sent.toks, words); } catch (e) { /* sanoittain */ } }
  // Sanan edessä ollut avaava merkki (sulku, lainausmerkki) seuraavan näkyvän sanan eteen (Son boahtá (gč. govva 2) = (ks. kuva 2))
  if (words.length === sent.toks.length) sent.toks.forEach((tok, i) => {
    if (!tok.lead) return;
    let k = i; while (k < words.length && !String(words[k][0] || "")) k++;
    if (k < words.length && !String(words[k][0]).startsWith(tok.lead)) words[k] = [tok.lead + words[k][0], words[k][1]];
  });
  // Suomessa edelle tuleva (ennen joulua): vaihdetaan edellisen sanan kanssa, jos käyttäjä ei ole valinnut muuta
  sent.toks.forEach((tok, i) => {
    // Norja: er ikke (kieltosana verbin jälkeen)
    if (tok.swapPrev && i > 0 && !tok.fixed) {
      const [a, b] = [words[i - 1], words[i]];
      // Norja: monisanaisesta verbistä vain ensimmäinen sana subjektin eteen (Om vinteren går vi på ski)
      const bw = settings.lang === "nob" && /^(jeg|du|han\/hun|han|hun|vi|dere|de|det|man)$/i.test(String(a[0] || "")) ? String(b[0] || "").split(" ") : [b[0]];
      // pronominiobjekti pysyy verbin vieressä (bryr oss); muu loppu subjektin jälkeen (går vi på ski)
      let k = 1; while (k < bw.length && /^(meg|deg|seg|oss|dere|dem|ham|henne|det)$/i.test(bw[k])) k++;
      if (bw.length > k) { words[i - 1] = [bw.slice(0, k).join(" "), ""]; words[i] = [a[0] + " " + bw.slice(k).join(" "), a[1] + b[1]]; return; }
      words[i - 1] = [b[0], ""]; words[i] = [a[0], a[1] + b[1]];
      return;
    }
    if (tok.ppBefore && i > 0 && !tok.choice && !tok.fixed) {
      const [a, b] = [words[i - 1], words[i]];
      words[i - 1] = [b[0], ""]; words[i] = [a[0], a[1] + b[1]];
    }
  });
  // Norja: prepositio koko lausekkeen eteen (dihto ášši birra = om en viss sak)
  sent.toks.forEach((tok, i) => {
    const n = tok.moveBefore;
    if (!n || n > i || tok.fixed || tok.choice) return;
    // Norja: monisanaisesta verbistä vain ensimmäinen sana eteen (Om vinteren går vi på ski)
    const xw = String(words[i][0] || "").split(" ");
    const SUBJ_NB = /^(jeg|du|han\/hun|han|hun|vi|dere|de|det|man)$/i;
    if (settings.lang === "nob" && tok.ctx?.pos === "V" && xw.length > 1 && words.slice(i - n, i).every((w) => SUBJ_NB.test(String(w[0] || ""))) && !/^(ved|i|på|til|fra|med|under|over|om|mot|etter|foran|bak|uten|hos)$/.test(xw[0])) { words.splice(i - n, 0, [xw[0], ""]); words[i + 1] = [xw.slice(1).join(" "), words[i + 1][1]]; return; }
    const [x] = words.splice(i, 1), punct = x[1];
    words.splice(i - n, 0, [x[0], ""]);
    words[i] = [words[i][0], words[i][1] + punct];
  });
  // Jälkiosa viivalla (kahdeksas + -luokkalainen) kiinni edelliseen sanaan: kahdeksasluokkalainen
  for (let i = 1; i < words.length; i++) {
    if (/^-\p{Ll}{3,}/u.test(words[i][0] || "") && !/^-(han|hän|kin|kaan|kään)$/.test(words[i][0]) && words[i - 1][0] && !words[i - 1][1]) {
      words[i - 1] = [words[i - 1][0] + words[i][0].slice(1), words[i][1]]; words[i] = ["", ""];
    }
  }
  let text = words.filter(([w, p]) => w || p).map(([w, p]) => w + p).join(" ").replace(/\s+([.,!?:;])/g, "$1").replace(/\s{2,}/g, " ").trim();
  // Norja: verbi toiselle paikalle etualan ilmauksen jälkeen (Etter min mening det er godt = Etter min mening er det godt)
  if (settings.lang === "nob") text = text.replace(/(^|(?:,| og| men) )((?:(?:og|men) )?(?:i dag|i morgen|i går|i kveld|i natt|i år|i fjor|nå|da|så|deretter|etterpå|her|der|dit|hit|derfra|herfra|snart|ofte|alltid|kanskje|antakelig|derfor|likevel|ellers|om (?:sommeren|vinteren|våren|høsten|morgenen|kvelden|dagen|natta|natten|helgene)|etter (?:min|din|hans\/hennes|hans|hennes|vår|deres) mening)) (jeg|du|han\/hun|han|hun|vi|dere|de|det|man) (?!(?:ikke|også|og|heller|bare|nok|jo|allerede)(?![\p{L}]))(\p{Ll}+)(?![\p{L}])/giu, (m, b, a, p, v) => `${b}${a} ${v} ${p}`);
  // Sivulause go-konjunktiolla (Go mun bohten, son vulggii = Da jeg kom, dro han; ei "Da kom jeg, han dro"; yötyö 10.12.):
  // sivulauseessa subjekti ennen verbiä, päälauseessa verbi toisena
  if (settings.lang === "nob" && /^go$/i.test(sent.toks.find((t) => t.clean)?.clean || "") && sent.toks.find((t) => t.clean)?.ctx?.pos !== "Adv") {
    const P = "jeg|du|han\\/hun|han|hun|vi|dere|de|det|man";
    text = text.replace(new RegExp(`^([\\uE000\\uE001]*)([Dd]a|[Nn]år) (\\p{Ll}+) (${P})([^,.!?]*), (${P}) (?!(?:ikke|også|bare|allerede)\\b)(\\p{Ll}+)`, "u"),
      (m, b, c, v, p1, rest, p2, v2) => `${b}${c} ${p1} ${v}${rest}, ${v2} ${p2}`);
  }
  // máhttit + kieli: Son máhttá dárogiela = Han kan norsk (ei "norsk språk"; yötyö 10.12.)
  if (settings.lang === "nob") text = text.replace(/\b(kan|kunne)( ikke)? (norsk|samisk|nordsamisk|finsk|engelsk|svensk|russisk|tysk|spansk) språk(?=[\s,.!?]|$)/g, "$1$2 $3");
  // Päälauseen adverbi finiittiverbin jälkeen: Mun maiddái boađán = Jeg kommer også, Mii ain orrut = Vi bor ennå (ei
  // "Jeg også kommer"; yötyö 10.12.). Vain lauseen alun persoonapronomini + adverbi + verbi.
  if (settings.lang === "nob") text = text.replace(/(^[\uE000\uE001]*|[.!?] [\uE000\uE001]*)([Jj]eg|[Dd]u|[Hh]an\/hun|[Hh]an|[Hh]un|[Vv]i|[Dd]ere|[Dd]e) (også|ennå|fortsatt|alltid|aldri|ofte|nå|allerede|bare|snart|sjelden) (?!ikke\b)(\p{Ll}+)(?![\p{L}])/gu,
    (m, b, p, a, v) => /^(som|og|at|å|en|et|ei|i|på|til|med|for)$/.test(v) ? m : `${b}${p} ${v} ${a}`);
  // lea áigi + infinitiivi = er det på tide å (Dál lea áigi vuolgit = Nå er det på tide å dra; ei "tid å"; yötyö 10.12.)
  if (settings.lang === "nob") text = text.replace(/\b(er|var) det tid å(?=\s)/g, "$1 det på tide å").replace(/\bdet (er|var) tid å(?=\s)/g, "det $1 på tide å");
  // Sivulauseessa ei käänteistä sanajärjestystä: Jos ihttin lea buolaš = Hvis det er kaldt i morgen (ei "Hvis i morgen er det
  // kaldt"; sanakirjan esimerkki; yötyö 10.12.)
  if (settings.lang === "nob") text = text.replace(/(^[\uE000\uE001]*|[,.!?] [\uE000\uE001]*)([Hh]vis|[Nn]år|[Ff]ordi|[Oo]m) (i dag|i morgen|i går|i kveld|i natt|nå) (er|var|blir|ble) det (\p{Ll}+)(?:(, )(jeg|du|han\/hun|han|hun|vi|dere|de|man) (?!(?:ikke|også|bare|allerede|så)\b)(\p{Ll}+)(?![\p{L}])|(?=[,.!?]|$))/gu,
    (m, b, c, t, v, a, k, p2, v2) => `${b}${c} det ${v} ${a} ${t}${k ? `, ${v2} ${p2}` : ""}`);
  // Leddsetning først = inversjon i hovedsetningen: Hvis været er godt, drar vi til skogen (ei "vi drar"; yötyö 10.12.)
  if (settings.lang === "nob") text = text.replace(/(^[\uE000\uE001]*)((?:[Hh]vis|[Nn]år|[Ff]ordi|[Ss]elv om|[Ee]tter at|[Ff]ør) [^,.!?]+ [^,.!?]+), ([\uE000\uE001]*(?:jeg|du|han\/hun|han|hun|vi|dere|de|man)[\uE000\uE001]*) ([\uE000\uE001]*(?!(?:ikke|også|bare|allerede|så|som|og|at|å|ennå|alltid|aldri)\b)\p{Ll}+(?:r|te|de|et|dde|kk|ok|o|åtte|ikk)[\uE000\uE001]*)(?![\p{L}])/u,
    (m, b, sub, p, v) => `${b}${sub}, ${v} ${p}`);
  // Tilan muutos perfektissä = er/var + tila (lea maŋŋonan = er forsinket, lean váiban = er trøtt; ei "har blitt")
  if (settings.lang === "nob") text = text.replace(/\b(har|hadde) ((?:så |slik |nesten |helt |veldig )?)blitt (?!igjen\b|til\b|med\b|en\b|et\b|ei\b)(\p{Ll}+)/gu, (m, h, adv, w) => /(ere|bedre|verre|mer|mindre|større|eldre|yngre|færre)$/.test(w) || !/(et|t|d|en)$/.test(w) ? m
    // Tilaverbit: lean váiban/nelgon/goikan = jeg er trøtt/sulten/tørst (ei "er blitt"; yötyö 10.12.)
    : /^(trøtt|sulten|tørst|sliten)$/.test(w) ? `${h === "har" ? "er" : "var"} ${adv.replace(/^slik /, "så ")}${w}` : `${h === "har" ? "er" : "var"} blitt ${adv.replace(/^slik /, "så ")}${w}`);
  // šaddat + infinitiivi = måtte (šattaimet vuordit = vi måtte vente); la/be/se/høre + infinitiivi ilman å (ber deg dra)
  if (settings.lang === "nob") text = text.replace(/\bble å (\p{Ll}+)/gu, "måtte $1").replace(/\bblir å (\p{Ll}+)/gu, "må $1")
    .replace(/\b(lar|la|lot|ber|ba|bad|sett|ser|så|hører|hørte|hørt)((?: (?:ikke|meg|deg|ham|henne|ham\/henne|oss|dere|dem|seg|\p{Ll}+en|\p{Ll}+et|\p{Ll}+a)){1,2}) å (\p{Ll}+)/gu, "$1$2 $3");
  // Kieltoverbin ja pääverbin välissä adverbi: "(ikke)"-merkki pois ja verbi ennen kieltoa (ii šat dihtton = viste seg ikke
  // lenger; ii dattetge čuojahan = spilte allikevel ikke; ii goassige = aldri)
  if (settings.lang === "nob") text = text.replace(/\bikke ((?:\p{Ll}+ ){0,2}?)\(ikke\) (\p{Ll}+)/gu, (m, adv, v) => {
    const a = adv.trim();
    if (!a) return `${v} ikke`;
    if (/^(mer|lenger)$/.test(a)) return `${v} ikke lenger`;
    if (/^noensinne$/.test(a)) return `${v} aldri`;
    return `${v} ${a} ikke`;
  }).replace(/ \(ikke\)(?= )/g, "");
  // Kielteinen olla-lause ilman subjektia alussa = Det er ikke (Ii álo leat dárbu = Det er ikke alltid behov)
  if (settings.lang === "nob") text = text.replace(/(^[\uE000\uE001]*|[.!?] [\uE000\uE001]*)(Er|Var|er|var)(?: (alltid|ofte|lenger|mer|helt))? ikke (?![\uE000\uE001]*(?:jeg|du|han\/hun|han|hun|vi|dere|de|det|man)\b)/gu, (m, b, v, adv) => `${b}Det ${v.toLowerCase()} ikke ${adv ? adv + " " : ""}`);
  // Mo manná? = Hvordan går det? (vakiokysymys, ei "går man")
  if (settings.lang === "nob") text = text.replace(/\b([Hh]vordan) går man\?/g, "$1 går det?");
  // har været = har vært (været = sää); Báze/Mana dearvan = Ha det bra
  if (settings.lang === "nob") text = text.replace(/\b(har|hadde|ha|kan ha|skal ha) været\b/g, "$1 vært");
  // Kielto + (adverbi) + apuverbi = apuverbi + kielto (Fuglene ikke ennå har verpet = Fuglene har ikke ennå verpet)
  if (settings.lang === "nob") text = text.replace(/\bikke ((?:ennå|enda|noensinne|alltid|lenger|helt|engang|nesten) )?(har|hadde|er|var|kan|kunne|skal|skulle|vil|ville|må|måtte) (?=\p{Ll})/gu, (m, adv, aux, off, all) => {
    // Vain päälauseessa: sivulauseessa kielto pysyy verbin edellä (hvis andre ikke har hjulpet, som ikke har)
    const before = all.slice(0, off).split(/[,.;:!?]/).pop();
    return /\b(hvis|at|som|når|da|fordi|om|før|mens|enn|dersom|slik at|så)\b/i.test(before) ? m : `${aux} ikke ${adv || ""}`;
  });
  // Pronomini + kielto + (adverbi) + taipunut pääverbi päälauseen alussa: Jeg ikke noensinne drikker kaffe = Jeg drikker aldri kaffe
  // (yötyö 10.12.); ikke noensinne = aldri
  if (settings.lang === "nob") text = text.replace(/(^[\uE000\uE001]*|[.!?] [\uE000\uE001]*)([Jj]eg|[Dd]u|[Hh]an\/hun|[Hh]an|[Hh]un|[Vv]i|[Dd]ere|[Dd]e) ikke ((?:ennå|enda|noensinne|alltid|lenger|helt|engang) )?([\uE000\uE001]*(?!(?:mer|der|her|eller|under|over|etter|heller|hverken|siden|sammen|lenger|enda|alene|kanskje|derfor|bedre|verre)\b)\p{Ll}+(?:er|te|de|et|dde)[\uE000\uE001]*)(?=[ ,.!?]|$)/gu, "$1$2 $4 ikke $3");
  if (settings.lang === "nob") text = text.replace(/\bikke noensinne\b/g, "aldri").replace(/\bikke (ennå|enda) \b/g, "ikke $1 ").replace(/ +([,.!?])/g, "$1").replace(/  +/g, " ");
  // amas/amaska/amame (ettei) = så … ikke + preesens (for at vi to ikke å bli våt = så vi to ikke blir våt)
  // Kysymyssana + kielto: Hvorfor ikke kommer du? = Hvorfor kommer du ikke? (yötyö 10.12.)
  if (settings.lang === "nob") text = text.replace(/(^[\uE000\uE001]*|[.!?] [\uE000\uE001]*)([Hh]vorfor|[Nn]år|[Hh]vor|[Hh]vordan|[Hh]va|[Hh]vem) ikke ([\uE000\uE001]*\p{Ll}+[\uE000\uE001]*) ([\uE000\uE001]*(?:jeg|du|han\/hun|han|hun|vi|dere|de|den|det)[\uE000\uE001]*)(?=[ ,.!?]|$)/gu, "$1$2 $3 $4 ikke");
  if (settings.lang === "nob") text = text.replace(/\bfor at ((?:jeg|du|han\/hun|han|hun|vi|dere|de)(?: \(?to\)?)?) ikke å (\p{Ll}+)/giu, (m, p, v) => `så ${p} ikke ${/[aeiouyæøå]$/.test(v) ? v + "r" : v}`);
  // Kysymyssana + pronomini + verbi = verbi toiselle paikalle (Mo don manat? = Hvordan går du?); vain kysymyksessä,
  // koska når/hvor aloittaa myös sivulauseen (Når du kommer, …)
  if (settings.lang === "nob") text = text.replace(/(^|[.!?] )([^.!?]*\?)/g, (m0, b0, seg) => b0 + seg.replace(/^([\uE000\uE001]*)(hvordan|hvor|hvorfor|hva|når|hvem|hvilken|hvilket|hvor mye|hvor mange|hvor lenge) (jeg|du|han\/hun|han|hun|vi|dere|de|det|man) (?!(?:ikke|også|bare|bestandig|alltid|ofte|aldri|egentlig|virkelig|fortsatt|fremdeles|nettopp|allerede|der|her|borte)(?![\p{L}]))(\p{Ll}+)(?![\p{L}])/iu, "$1$2 $4 $3"));
  // Pronomini + er/var + adjektiivi + henkilö/eläin = ubestemt artikkel (Du er et godt menneske, Han er en gammel mann; yötyö 10.12.)
  if (settings.lang === "nob") text = text.replace(/(^|[.!?] )([\uE000\uE001]*(?:[Jj]eg|[Dd]u|[Hh]an\/hun|[Hh]an|[Hh]un|[Dd]ette|[Dd]et)[\uE000\uE001]*) ([\uE000\uE001]*(?:er|var)[\uE000\uE001]*) ([\uE000\uE001]*\p{Ll}+[\uE000\uE001]*) ([\uE000\uE001]*(menneske|mann|kvinne|gutt|jente|barn|venn|lærer|person|hund|katt|student|elev|arbeider|fisker|reindriftsutøver|hus|bil|båt|bok|by|land|fjell|ord|navn|spørsmål|år|bilde|sted|dyr|eple|tre)[\uE000\uE001]*)(?=[.!?]|$)/gu,
    (m, b, p, v, a, n, nn) => /^(en|ett|ei|et|to|tre|fire|fem|seks|sju|syv|åtte|ni|ti|elleve|tolv|\p{Ll}*(?:ten|ti|tti|hundre|tusen))$/u.test(a.replace(/[\uE000\uE001]/g, "")) || /^(mange|noen|flere|alle|få|ingen|hvert|hver|min|mitt|din|ditt|sin|sitt|vår|vårt|deres)$/.test(a.replace(/[\uE000\uE001]/g, "")) ? m : /^(menneske|barn|hus|land|fjell|ord|navn|spørsmål|år|bilde|sted|dyr|eple|tre)$/.test(nn) ? `${b}${p} ${v} et ${a} ${n}` : `${b}${p} ${v} en ${a} ${n}`);
  // ihttin iđđes = i morgen tidlig, ikte eahkes = i går kveld (kuten norjan sanakirjahaku; yötyö 10.12.)
  if (settings.lang === "nob") text = text.replace(/\b([Ii]) (morgen|går) om (morgenen|kvelden)\b/g, (m, i, d, t) => `${i} ${d} ${t === "kvelden" ? "kveld" : d === "går" ? "morges" : "tidlig"}`);
  // Itse valituissa sanoissa voi olla useampi virke: iso alkukirjain myös pisteen jälkeen
  text = text.replace(/([.!?]\s+)(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase());
  return text.replace(/^(\uE000?)(.)/u, (m, a, b) => a + b.toUpperCase());
}
// Tuntemattoman sanan kuva: leikataan kuvasta sanan laatikon kohdalta (canvas)
function sentCutout(tok, scale = 1) {
  if (sent?.lause) return "";
  const img = $("ocr-photo").querySelector("img");
  if (!img || !img.naturalWidth || !tok.w) return "";
  const k = img.naturalWidth / ocr.r.width, pad = (tok.h || 20) * 0.25;
  const sx = Math.max(0, (tok.cx - tok.w / 2 - pad) * k), sy = Math.max(0, (tok.cy - tok.h / 2 - pad) * k);
  const sw = Math.min(img.naturalWidth - sx, (tok.w + pad * 2) * k), sh = Math.min(img.naturalHeight - sy, (tok.h + pad * 2) * k);
  const c = document.createElement("canvas"), hh = Math.round(28 * scale);
  c.height = hh; c.width = Math.max(1, Math.round(sw * hh / sh));
  try { c.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height); return c.toDataURL("image/png"); } catch (e) { return ""; }
}
function openSentView(rIndex, words = null) {
  sentHome();
  ocr.sentChoice ||= {};
  const raw = words || ocrSentenceAround(rIndex), job = ++sentJob;
  sentBusy(false);
  if (sentColdWords(raw) < 2 * SENT_CHUNK_WORDS) {
    sent = { toks: sentTokens(raw), sheet: null, rIndex };
    renderSentView();
    $("sent-view").hidden = false;
    return null;
  }
  // Pitkä valinta (koko kuvan teksti; käyttäjä 11.12.: sama osissa kääntäminen, latausmerkki ja Peruuta kuin Lauseessa):
  // näkymä avautuu heti, sanat haetaan noin 8 sanan osissa kopiota vasten (sentVerbPass kirjoittaa sanojen glossiin, eikä
  // osan raja saa muuttaa lopputulosta), ja lopuksi koko lause käännetään kerralla yhteisestä muistista: sama tulos
  const me = (sent = { toks: [], sheet: null, rIndex, busy: true });
  $("sent-body").innerHTML = ""; $("sent-sheet").hidden = true;
  $("sent-view").hidden = false;
  sentBusy(true);
  const parts = [];
  let cur = [];
  for (const r of raw) { cur.push(r); if (cur.length >= SENT_CHUNK_WORDS || /[.!?:;]["”»)]*$/.test(r.t || "")) { parts.push(cur); cur = []; } }
  if (cur.length) parts.push(cur);
  const own = !queryMemo;
  if (own) queryMemo = new Map();
  const end = () => { if (own) queryMemo = null; };
  let i = 0;
  return new Promise((resolve) => {
    const step = () => {
      if (job !== sentJob || sent !== me || $("sent-view").hidden) { end(); resolve(); return; }  // peruttu tai suljettu
      const t0 = performance.now(), keep = ocr;
      try {
        do {
          ocr = { ...keep, words: keep.words.map((w) => ({ ...w, gloss: w.gloss && structuredClone(w.gloss) })) };
          sentTokens(parts[i++]);
        } while (i < parts.length && performance.now() - t0 < 60);
      } catch (e) { i = parts.length; } finally { ocr = keep; }  // virhe: lopullinen käännös näyttää, mitä löytyi
      sentProgress(i, parts.length);
      if (i < parts.length) { setTimeout(step, 0); return; }
      try { me.toks = sentTokens(raw); me.busy = false; sentBusy(false); renderSentView(); } finally { end(); resolve(); }
    };
    sentProgress(0, parts.length);
    // Kaksi kehystä: merkki ehtii näkyä ennen kuin haku varaa säikeen; piilossa olevassa ikkunassa varalla ajastin
    let started = false;
    const go = () => { if (started) return; started = true; setTimeout(step, 0); };
    requestAnimationFrame(() => requestAnimationFrame(go));
    setTimeout(go, 150);
  });
}
const SENT_CHUNK_WORDS = 8;
let sentJob = 0;
// Sanat, joiden käännöstä ei vielä ole välimuistissa (vain niiden haku on hidas)
function sentColdWords(raw) {
  if (typeof structuredClone !== "function") return 0;
  ocrGlossCacheCheck();
  return finSentenceMode(() => raw.filter((r) => {
    const w = ocr.words.find((x) => x.cx === r.cx && x.cy === r.cy);
    return w && !w.unknown && w.word && !w.gloss && !OCR_GLOSS_CACHE.has(ocrGlossKey(w.word, ocrOrig(w)));
  }).length);
}
function sentBusy(on) {
  $("sent-busy").hidden = !on;
  $("sent-select").disabled = !!on;
}
function sentProgress(i, n) { $("sent-busy-txt").textContent = n > 1 ? t("lauseGoBusyN", Math.round((100 * i) / n)) : t("lauseGoBusy"); }
function sentCancel() {
  sentJob++;
  sentBusy(false);
  if (sent?.busy) { $("sent-view").hidden = true; sent = null; }
}
// --- Valitse sanat itse (käyttäjä 2026-11-20): automaattinen lauseen raja voi osua väärin (otsikko, palstat, päivämäärä).
// Sormella: avoin veto maalaa sanat, joiden yli sormi kulkee (alkaa valitusta sanasta -> pyyhkii); suljettu veto
// (ympyrä) valitsee kaikki sanat sen sisältä; napautus lisää tai poistaa yhden sanan; kaksi sormea siirtää ja zoomaa.
// Valmis: lause valituista sanoista lukujärjestyksessä (ML Kitin järjestys).
function startWordSelect(preKeys = []) {
  if (!ocr?.words?.length) return;
  pickOcrWord(null);
  setPickMode(false);
  ocr.select = { sel: new Set(), stroke: null };
  const keys = new Set(preKeys);
  ocr.words.forEach((w, i) => { if (keys.has(`${w.cx},${w.cy}`)) ocr.select.sel.add(i); });
  $("ocr-view").classList.add("selecting");
  $("ocr-selbar").hidden = false;
  $("ocr-status").textContent = t("selHint");
  renderWordSelect();
}
function renderWordSelect() {
  if (!ocr?.select) return;
  for (const el of $("ocr-photo").querySelectorAll(".ocr-word")) el.classList.toggle("chosen", ocr.select.sel.has(+el.dataset.i));
  $("ocr-sel-count").textContent = t("selCount", ocr.select.sel.size);
  $("ocr-sel-done").disabled = !ocr.select.sel.size;
}
function endWordSelect(apply) {
  if (!ocr?.select) return;
  const sel = ocr.select.sel;
  ocr.select = null;
  $("ocr-view").classList.remove("selecting");
  $("ocr-selbar").hidden = true;
  $("ocr-stroke").firstElementChild.setAttribute("points", "");
  for (const el of $("ocr-photo").querySelectorAll(".ocr-word.chosen")) el.classList.remove("chosen");
  $("ocr-status").textContent = ocr.status;
  if (!apply || !sel.size) return;
  const keys = new Set([...sel].map((i) => `${ocr.words[i].cx},${ocr.words[i].cy}`));
  const idx = ocr.r.words.map((w, k) => (keys.has(`${w.cx},${w.cy}`) ? k : -1)).filter((k) => k >= 0);
  if (!idx.length) return;
  openSentView(idx[0], idx.map((k) => ocr.r.words[k]));
}
function closeSentView() {
  if (!sent || $("sent-view").hidden) return false;
  if (sent.solo != null) {
    const idx = sent.solo, tok = sent.toks[0], done = sent.soloDone;
    $("sent-view").hidden = true;
    $("sent-view").classList.remove("solo");
    sent = null;
    if (done) applyOcrFix(idx, tok);
    if (ocr?.words?.[idx]) { const w = ocr.words[idx]; w.cands = null; pickOcrWord(idx); }
    return true;
  }
  if (sent.sheet != null) { sent.sheet = null; sent.split = null; renderSentView(); return true; }
  $("sent-view").hidden = true;
  sent = null;
  return true;
}
// Sirun sana: sovelluksen tunnistama (korjattu) sana, ei kuvan lukema (ige -> iige, råđđádallan -> ráđđádallan;
// käyttäjä 2026-11-26), kirjainkoko kuten kuvassa. Nimet, luvut ja tuntemattomat sellaisinaan.
function sentShownWord(tok) {
  const read = tok.clean || tok.t;
  if (tok.unknown || tok.name || tok.num || !tok.word || /[\s+]/.test(tok.word) || tok.word.toLowerCase() === read.toLowerCase()) return read;
  if (read.length > 1 && read === read.toUpperCase()) return tok.word.toUpperCase();
  return /^\p{Lu}/u.test(read) ? tok.word.charAt(0).toUpperCase() + tok.word.slice(1) : tok.word;
}
// Saame -> englanti tarvitsee englannin Wiktionaryn taulukot (senRevGloss: bargi = worker, riŋget = ring); ennen 09.12.
// ne latautuivat vain englanti -> saame -suunnassa tai sanakortilla, joten Lause ja kuvan lause jättivät sanoja hakasulkeisiin
function sentEngDict(redraw) {
  if (typeof enlLoadDict !== "function" || !(settings.lang === "eng" || ocrTo() === "eng")) return;
  if (Object.keys(enlDict()).length) return;
  const was = sent;
  // Lause rakennetaan uudelleen (sirut ja yhdyssanojen osat), kuvan lause piirretään uudelleen
  enlLoadDict(redraw ? () => { if (!sent || sent !== was) return; if (sent.lause && typeof renderLauseSmeNow === "function" && lauseDir() === "sme") renderLauseSmeNow(); else renderSentView(); } : null);
}
function renderSentView() { if (sent?.busy) return; sentEngDict(true); return sentCtx(renderSentViewIn); }
function renderSentViewIn() {
  const chip = (tok, i) => {
    const cls = tok.fixed ? "" : tok.unknown ? " unk" : tok.name ? " name" : "";
    const src = tok.unknown && !tok.fixed ? sentCutout(tok) : "";
    const top = src ? `<img src="${src}" alt="${esc(tok.clean || tok.t)}">` : esc(tok.fixed ? tok.fixed.word : sentShownWord(tok));
    const sub = tok.fixed ? sentShow(tok.fixed.trans) : tok.unknown ? t("sentUnknown") : tok.num ? "" : tok.name ? t("sentName") : sentWordText(tok).replace(/[\uE000\uE001]/g, "").replace(/\uE003/g, ".");  // \uE003 = lyhenteen piste (gč. = ks.)
    // Muut merkitykset: "+2" eikä "…", joka näytti katkenneelta tekstiltä (UI-katselmus 10.12.)
    const more = !tok.fixed && !tok.unknown && !tok.name && !tok.num && tok.opts?.length > 1 ? tok.opts.length - 1 : 0;
    return `<button class="sent-chip${cls}${sent.sheet === i ? " on" : ""}" data-i="${i}"><b>${top}</b><span>${esc(sub)}${more ? ` <i class="sent-more" title="${esc(t("sentMoreOpts", more))}">+${more}</i>` : ""}</span></button>`;
  };
  const from = ocrLangName(settings.ocrFrom), to = ocrLangName(ocrTo());
  const chipsHtml = `<p class="sent-lab">${esc(t(sent.lause ? "lauseWordsSme" : "sentWords"))}</p><div class="sent-chips">${sent.toks.map(chip).join("")}</div>`;
  const trHtml = `<div class="sent-tr"><div class="sent-tr-head"><span>${esc(from)} → ${esc(to)}</span>` +
    `<button class="link-btn" id="sent-copy">${esc(t("sentCopy"))}</button></div><p id="sent-text">${esc(sentTranslation()).replace(/\uE000/g, '<span class="sent-cmp" title="' + esc(t("sentCmpHint")) + '">').replace(/\uE001/g, "</span>")}</p>` +
    `<small>${esc(t("sentGist"))}</small></div>` + reportLinkHtml("sent-report");
  // Lause-välilehdellä käännös ensin ja sanat sen alla; kuvan lausenäkymässä sanat ensin (kuten ennen)
  $("sent-body").innerHTML = sent.lause ? `<div class="lause-sme-res">${trHtml}</div>${chipsHtml}` : chipsHtml + trHtml;
  const sheet = $("sent-sheet");
  if (sent.sheet == null) { sheet.hidden = true; return; }
  const tok = sent.toks[sent.sheet];
  if (tok.unknown || tok.name || tok.fixed?.edited) {
    const src = sentCutout(tok, 1.8), guess = sent.split?.text || tok.fixed?.word || (tok.name ? tok.clean || tok.t : (tok.clean || tok.t).toLowerCase());
    const canSplit = sentCanSplit(), typing = sent.typing === sent.sheet;
    // Kuvan leike ja ehdotukset ensin; kirjoituskenttä vain "Kirjoita sana itse" -painikkeella (käyttäjä 2026-11-20: kenttä
    // näytti turhalta ja leike tekstikentältä). Kentän arvo (arvaus) säilyy piilossa: Valmis ja Jaa osiin käyttävät sitä.
    const chip = (act, icon, label) => `<button type="button" class="sh-chip" data-act="${act}">${icon ? shIcon(icon) : ""}<span>${esc(label)}</span></button>`;
    sheet.innerHTML = `<div class="sent-sh-head">${src ? `<div class="sent-cut-box"><span class="sent-cut-lab">${esc(t("sentInPhoto"))}</span><img class="sent-cut" src="${src}" alt=""></div>` : "<span></span>"}` +
      // Ehdotus valitaan yhdellä napautuksella (käyttäjä 2026-11-26: sanan vaihto suoraviivaisemmaksi); Valmis vain, kun
      // sanaa kirjoitetaan tai jaetaan itse
      `<button class="chip-btn" data-act="cancel">${esc(t("cancel"))}</button>${typing || sent.split ? `<button class="chip-btn primary" data-act="done">${esc(t("sentDone"))}</button>` : ""}</div>` +
      `<div class="sent-type"${typing ? "" : " hidden"}><label class="sent-lab sent-what" for="sent-input">${esc(t("sentWhat"))}</label>` +
      `<input id="sent-input" type="text" autocapitalize="none" spellcheck="false" placeholder="${esc(t("sentWhat"))}" value="${esc(guess)}"></div>` +
      (sent.split ? `<div id="sent-split" class="sent-split"></div>` : `${typing ? "" : `<p class="sent-q">${esc(t("ocrMeant"))}</p>`}<div id="sent-sugs" class="sent-opts sent-cards"></div>`) +
      `<div class="sh-chips sent-acts">${typing ? "" : chip("type", "fix", t("ocrTypeSelf"))}` +
      (canSplit ? (sent.split ? chip("split", "pick", t("ocrBackToSugs")) : chip("split", "split", t("ocrSplitSelf"))) : "") +
      chip("keep", "", t("sentKeep")) + `</div>`;
    if (sent.split) renderSentSplit();
    else renderSentSugs(guess);
    if (typing) setTimeout(() => { const i = $("sent-input"); if (i && sent && sent.typing === sent.sheet) { i.focus(); i.select(); } }, 30);
  } else {
    sheet.innerHTML = `<div class="sent-sh-head"><p class="sent-lab">${esc(tok.fixed ? tok.fixed.word : sentShownWord(tok))}${tok.lemma ? ` <span class="muted">(${esc(tok.lemma)})</span>` : ""}</p>` +
      `<button class="chip-btn" data-act="edit">${esc(t("sentEditWord"))}</button><button class="chip-btn" data-act="open">${esc(t("sentOpen"))}</button></div>` +
      `<div class="sent-opts">${(tok.opts || []).map((o, k) => `<button class="sent-opt${k === (tok.choice || 0) ? " sel" : ""}" data-opt="${k}">${esc(sentShow(o))}</button>`).join("")}</div>`;
  }
  sheet.hidden = false;
}
// Ehdotukset korjattavalle sanalle: tarkka osuma, lähimmät sanat (yksi kirjain eri), yhdyssanan osat, sellaisenaan
function renderSentSugs(text) {
  const lang = settings.ocrFrom, raw = (text || "").trim(), out = [];
  const sugs = $("sent-sugs");
  // Sellaisenaan-vaihtoehto omana Jätä kääntämättä -painikkeenaan, ei listassa
  const show = (all) => {
    const list = all.filter((o) => !o.keep);
    sugs.innerHTML = list.length ? list.map((o, k) => `<button class="sent-opt${k === 0 && sent?.typing === sent?.sheet ? " sel" : ""}" data-sug="${k}">` +
      `<span>${esc(o.keep ? t("sentKeep") : o.parts || o.word)}</span>${o.trans ? `<i>${esc(o.trans)}</i>` : ""}</button>`).join("")
      : `<p class="sent-lab">${esc(t("ocrNoSugs"))}</p>`;
    sugs.sugs = list;
  };
  const run = ++sentWildRun;
  // Jokerit (*oahkkinb*lvalusa): yleisimmät osumat taustalla, kirjoitus keskeyttää
  if (sentCanSplit() && /[*?]/.test(raw)) {
    sugs.innerHTML = `<p class="sent-lab">${esc(t("wildSearching"))}</p>`;
    sugs.sugs = [];
    const stale = () => run !== sentWildRun || !sent;
    (isMinor(lang) ? minorQuickWildcard(lang, raw, 5, stale) : quickWildcard(raw, 5, stale)).then((hits) => {
      if (hits == null || run !== sentWildRun || !$("sent-sugs")) return;
      const list = hits.map((h) => {
        if (isMinor(lang)) { const row = minorRows(lang, h)[0]; return { word: h, trans: row ? (splitList(minorTranslation(lang, row, ocrTo()))[0] || "") : "" }; }
        const g = ocrGloss(h); return { word: h, trans: ((g.lemma ? g.form || g.trans : g.trans) || "").split(" / ")[0].split(", ")[0] };
      });
      show(list.length ? list : [{ word: raw, trans: "", keep: true }]);
    });
    return;
  }
  // Käsin jaettu: čoahkkin+bálvalusa tai čoahkkin-bálvalusa (pienellä alkava; Microsoft-bálvalusain on nimi + sana)
  const manual = sentCanSplit() && (/\S\s*\+\s*\S/.test(raw) || /^\p{Ll}[^-]*\p{L}-\p{Ll}[^-]*$/u.test(raw));
  if (manual) {
    const info = compoundPartsInfo(raw.split(/[+-]/).map((x) => x.trim()).filter(Boolean));
    out.push({ word: info.word, parts: info.parts.map((x) => x.word).join(" + "), trans: info.trans });
    out.push({ word: raw.replace(/\s*\+\s*/g, ""), trans: "", keep: true });
    show(out);
    return;
  }
  // Yhdysmerkillä nimeen liitetty sana (Microsoft-bálvalusain): haetaan loppuosa, alkuosa sellaisenaan
  const hy = raw.match(/^(.+-)([^-]+)$/u), pre = hy ? hy[1] : "", w = (hy ? hy[2] : raw).toLowerCase();
  if (w) {
    const g = lang === "ui" ? null : ocrGloss(w);
    if (g?.trans) out.push({ word: w, trans: (g.lemma ? g.form || g.trans : g.trans).split(" / ")[0].split(", ")[0] });
    if (lang === "sme") {
      // Järjestys: sanakirjan sana, sumea haku (sleađgapoasttat -> šleađgapoasttat, coahkkinbalvalusa -> čoahkkin +
      // bálvalusa), lähimmät sanat, viimeisenä kuvan kirjaimin jaettu (coahkkin + balva + lusa oli ennen ensimmäisenä
      // ja valittuna; oikea kuva 2026-11-20)
      const fz = ocrFuzzySearch(), f = fz.search(w);
      fz.free();
      if (f && !out.some((o) => o.word === f.word)) {
        const fg = f.parts ? null : ocrGloss(f.word);
        out.push(f.parts
          ? { word: f.word, parts: f.parts.join(" + "), trans: f.parts.map((x) => (ocrGloss(cmpLemma.get(x) || x).trans || x).split(", ")[0]).join(" + ") }
          : { word: f.word, trans: ((fg.lemma ? fg.form || fg.trans : fg.trans) || "").split(" / ")[0].split(", ")[0] });
      }
      for (const c of ocrRepairs(w, false)) if (!out.some((o) => o.word === c.word)) out.push({ word: c.word, trans: c.trans.split(" / ")[0] });
      const parts = splitCompound(w);
      if (parts && !(f?.parts && f.parts.join("+") === parts.join("+")))
        out.push({ word: w, trans: parts.map((x) => (ocrGloss(cmpLemma.get(x) || x).trans || x).split(", ")[0]).join(" + "), parts: parts.join(" + ") });
    } else if (isMinor(lang) && hasMinor(lang)) {
      // Sumea haku ensin (kaksoiskirjain, väärin luettu yhdyssana), sitten kuvan kirjaimin jaettu
      const fz = minorFuzzySearch(lang), f = fz.search(w);
      fz.free();
      if (f && !out.some((o) => o.word === f.word)) {
        const info = f.parts ? compoundPartsInfo(f.parts.map((x) => x.stem)) : null, row = f.parts ? null : minorRows(lang, f.word)[0];
        out.push(f.parts ? { word: f.word, parts: f.parts.map((x) => x.stem).join(" + "), trans: info.trans }
          : { word: f.word, trans: row ? splitList(minorTranslation(lang, row, ocrTo()))[0] || "" : "" });
      }
      const parts = splitMinorCompound(lang, w);
      if (parts && !out.some((o) => o.parts === parts.map((p) => p.stem).join(" + "))) out.push({ word: w, parts: parts.map((p) => p.stem).join(" + "),
        trans: parts.map((p) => splitList(minorTranslation(lang, mall(lang, `SELECT * FROM ${lang}_words WHERE id = ?`, [p.id])[0] || {}, ocrTo()))[0] || p.stem).join(" + ") });
    }
  }
  if (pre) for (const o of out) { o.word = pre + o.word; if (o.trans) o.trans = pre + o.trans; if (o.parts) o.parts = pre + o.parts; }
  // Muokattavan sanan nykyinen käännös ensimmäisenä (golmma sámegillii = kolmen saameksi)
  const cur = sent?.toks?.[sent.sheet], be = cur?.beforeEdit;
  if (be && !be.unknown && be.trans && raw.toLowerCase() === (cur.clean || cur.t || "").toLowerCase() && !out.some((o) => o.trans === be.trans))
    out.unshift({ word: raw, trans: be.trans, ...(be.lemma && /\s/.test(be.lemma) ? { parts: be.lemma.replace(/\s+\+?\s*/g, " + ") } : {}) });
  const kept = out.slice(0, 4);
  kept.push({ word: raw, trans: "", keep: true });
  show(kept);
}
function bindSentView() {
  // Kerran: kuvanäkymä (Android) ja Lause-välilehti (kaikki alustat) kutsuvat tätä
  if (bindSentView.done) return;
  bindSentView.done = true;
  $("sent-back").onclick = () => { if (sent) { sent.sheet = null; } closeSentView(); };
  $("sent-cancel").onclick = sentCancel;
  $("sent-body").onclick = (e) => {
    if (e.target.closest("#sent-copy")) { copyText($("sent-text").textContent); toast(t("sentCopied"), 1500); return; }
    if (e.target.closest("[data-report]")) {
      e.preventDefault();
      // Valittu sana Mikä sana? -kenttään; tiedoissa koko lause, sanojen käännökset ja lauseen käännös
      const tok = sent.sheet != null ? sent.toks[sent.sheet] : null;
      const words = sent.toks.map((x) => `${x.fixed ? x.fixed.word : x.clean || x.t}${x.num ? "" : " = " + sentShow(x.fixed ? x.fixed.trans || "" : x.unknown ? "?" : sentWordText(x))}`);
      openCtxReport({ place: "sent", word: tok ? (tok.fixed ? tok.fixed.word : tok.clean || tok.t) : "", lines: [
        ["lang", `${ocrLangName(settings.ocrFrom)} → ${ocrLangName(ocrTo())}`],
        ["sentence", sent.toks.map((x) => x.t).join(" ")],
        ["shown", $("sent-text")?.textContent || ""],
        ["words", words.join("; ")],
      ] });
      return;
    }
    const c = e.target.closest("[data-i]");
    if (!c) return;
    const i = +c.dataset.i, tok = sent.toks[i];
    if (tok.num) return;  // luku sellaisenaan
    // Tuplanapautus sanaan: toinen napautus ei sulje juuri avattua valikkoa (yötesti 27.11)
    if (sent.sheet === i && performance.now() - (sent.sheetAt || 0) < 400) return;
    sent.sheet = sent.sheet === i ? null : i;
    if (sent.sheet != null) sent.sheetAt = performance.now();
    sent.split = null;
    renderSentView();
  };
  // Enter kirjoituskentässä = Valmis
  $("sent-sheet").onkeydown = (e) => {
    if (e.key === "Enter" && e.target.id === "sent-input") { e.preventDefault(); $("sent-sheet").querySelector('[data-act="done"]')?.click(); }
  };
  $("sent-sheet").oninput = (e) => {
    if (e.target.id !== "sent-input") return;
    if (sent?.split) { sent.split.text = e.target.value.trim(); sent.split.cuts = sentDefaultCuts(sent.split.text); renderSentSplit(); }
    else renderSentSugs(e.target.value);
  };
  $("sent-sheet").onclick = (e) => {
    if (!sent || sent.sheet == null) return;
    const tok = sent.toks[sent.sheet], key = sentKey(tok);
    const save = (patch) => { Object.assign(tok, patch); ocr.sentChoice[key] = { ...(ocr.sentChoice[key] || {}), ...patch }; };
    const opt = e.target.closest("[data-opt]"), sug = e.target.closest("[data-sug]");
    let act = e.target.closest("[data-act]")?.dataset.act;
    const cut = e.target.closest("[data-cut]");
    if (cut && sent.split) { const c = +cut.dataset.cut; sent.split.cuts.has(c) ? sent.split.cuts.delete(c) : sent.split.cuts.add(c); renderSentSplit(); return; }
    if (act === "type") { sent.typing = sent.sheet; sent.split = null; renderSentView(); return; }
    if (act === "keep") {
      delete tok.beforeEdit;
      const word = sent.typing === sent.sheet ? ($("sent-input").value || "").trim() || tok.clean || tok.t : tok.clean || tok.t;
      save({ fixed: { word, trans: "", edited: true, keep: true }, unknown: false, name: false });
      if (sent.solo != null) { sent.soloDone = true; closeSentView(); return; }
      sent.sheet = null; sent.split = null; renderSentView(); return;
    }
    if (act === "split") {
      const text = ($("sent-input").value || "").trim();
      sent.split = sent.split ? null : { text, cuts: sentDefaultCuts(text) };
      renderSentView(); return;
    }
    if (opt) { save({ choice: +opt.dataset.opt }); sent.sheet = null; renderSentView(); return; }
    // Ehdotuksen napautus vaihtaa sanan heti
    if (sug) { $("sent-sugs").querySelectorAll(".sent-opt").forEach((b) => b.classList.toggle("sel", b === sug)); act = "done"; }
    if (act === "cancel") {
      // Muokkaa -> Peruuta: sana palaa ennalleen (käännös ei katoa; käyttäjän kuva 2026-11-26, golmma sámegillii)
      if (tok.beforeEdit) { const b = tok.beforeEdit; delete tok.beforeEdit; save({ fixed: b.fixed, unknown: b.unknown, name: b.name, lemma: b.lemma }); }
      if (sent.solo != null) { closeSentView(); return; }
      sent.sheet = null; sent.split = null; sent.typing = null; renderSentView(); return;
    }
    if (act === "edit") {
      tok.beforeEdit = { fixed: tok.fixed, unknown: tok.unknown, name: tok.name, lemma: tok.lemma, trans: sentWordText(tok) };
      save({ fixed: { word: tok.clean || tok.t, trans: sentWordText(tok), edited: true } }); renderSentView(); return;
    }
    // Lause-välilehdeltä sanakirjaan; takaisin-ele palaa lauseeseen (lauseet.js: lauseReturnHash)
    if (act === "open" && sent.lause) { const q = (tok.lemma || tok.word || "").split(" + ").pop(); sent.sheet = null; renderSentView(); lauseToDictionary(q); return; }
    if (act === "open") { const q = tok.lemma || tok.word; closeSentView(); closeSentView(); $("ocr-view").hidden = true; search(q); ocrReturnHash = location.hash; return; }
    if (act === "done") delete tok.beforeEdit;
    if (act === "done" && sent.split) {
      const info = sent.split.info, text = sent.split.text;
      if (info) save({ fixed: { word: info.word, trans: info.trans, edited: true }, lemma: info.parts.map((x) => x.word).join(" + "), unknown: false, name: false });
      else if (text) save({ fixed: { word: text, trans: "", edited: true, keep: true }, unknown: false, name: false });
      if (sent.solo != null) { sent.soloDone = true; closeSentView(); return; }
      sent.split = null; sent.sheet = null; renderSentView(); return;
    }
    if (act === "done") {
      const list = $("sent-sugs").sugs || [], k = [...$("sent-sugs").querySelectorAll(".sent-opt")].findIndex((b) => b.classList.contains("sel"));
      // Ei ehdotuksia: sana sellaisenaan
      const pick = list[Math.max(0, k)] || { word: $("sent-input").value, trans: "", keep: true };
      const word = pick.keep ? $("sent-input").value.trim() : pick.word;
      // Sellaisenaan: kuvan kirjoitusasu (isot kirjaimet säilyvät), ei hakasulkeita
      const kept = pick.keep && word.toLowerCase() === (tok.clean || tok.t).toLowerCase() ? tok.clean || tok.t : word;
      save({ fixed: { word: kept, trans: pick.keep ? "" : pick.trans, edited: true, keep: !!pick.keep }, unknown: false, name: false, ...(pick.parts ? { lemma: pick.parts } : {}) });
      if (sent.solo != null) { sent.soloDone = true; closeSentView(); return; }
      sent.sheet = null; renderSentView();
    }
  };
  // Lause-välilehdellä samat käsittelijät lauseen omassa tilassa (sentCtx)
  for (const [id, prop] of [["sent-body", "onclick"], ["sent-sheet", "onclick"], ["sent-sheet", "oninput"], ["sent-sheet", "onkeydown"]]) {
    const f = $(id)[prop];
    $(id)[prop] = (e) => sentCtx(() => f(e));
  }
}
// Kuvan tuntemattoman sanan korjaus suoraan kuvanäkymässä (ilman lausenäkymää): sama korjauspaneeli kuin Poimi lause
// -näkymässä (kenttä, ehdotukset, jokerit, + -jako, Jaa osiin), kuvan päällä alhaalla. Valmis merkitsee sanan kuvaan
// korjattuna ja käännettynä; korjaus näkyy myös lausenäkymässä (ocr.sentChoice).
function openOcrFix(split = false, type = false) {
  const idx = ocr?.picked, w = ocr?.words?.[idx];
  if (!w) return;
  ocr.sentChoice ||= {};
  const raw = ocr.r.words.find((r) => r.cx === w.cx && r.cy === w.cy) || w;
  const tok = sentTokens([raw])[0];
  const text = (w.word || tok.clean || tok.t).toLowerCase();
  if (!tok.unknown && !tok.fixed?.edited) tok.fixed = { word: text, trans: sentWordText(tok), edited: true };
  // Kirjoita sana itse / Korjaa: kenttä heti auki (typing = paneelin sanan indeksi)
  sent = { toks: [tok], sheet: 0, solo: idx, split: split ? { text, cuts: sentDefaultCuts(text) } : null, typing: type && !split ? 0 : null };
  $("ocr-bubble").hidden = true;
  sentHome();
  $("sent-view").classList.add("solo");
  $("sent-view").hidden = false;
  renderSentView();
}
// Korjaus kuvan sanaan: tunnettu sana käännöksineen (kupla), merkintä ei enää katkoviivalla
function applyOcrFix(idx, tok) {
  const w = ocr?.words?.[idx], f = tok.fixed;
  if (!w || !f) return;
  if (f.keep || !f.trans) { w.word = f.word.toLowerCase(); w.cands = null; w.parts = null; w.fuzzyParts = null; return; }
  Object.assign(w, { word: f.word.toLowerCase(), unknown: false, gloss: { lemma: tok.lemma || "", form: "", trans: f.trans, say: f.word, query: (tok.lemma || f.word).split(" + ").pop() } });
  $("ocr-photo").querySelector(`.ocr-word[data-i="${idx}"]`)?.classList.remove("unknown");
}
// Poimi lause -painike: valitun sanan lause; ilman valintaa seuraava napautettu sana valitsee lauseen
// Poimi lause -tila (käyttäjä 2026-11-30: "ei auta ymmärtämään"): kuvan sanat sykkivät kevyesti, ohjepalkki × -painikkeella,
// painike aktiivisena; toinen painallus, ×, takaisin-ele tai muu työkalu peruu
function setPickMode(on) {
  if (!ocr) return;
  ocr.pickMode = !!on;
  ocr.pickStart = null;
  $("ocr-photo").querySelector(".pick-start")?.classList.remove("pick-start");
  const hint = $("ocr-pick-hint")?.querySelector("span");
  if (hint) hint.textContent = t("sentPickHint");
  $("ocr-photo").classList.toggle("picking", !!on);
  $("ocr-pick").classList.toggle("active", !!on);
  $("ocr-pick").setAttribute("aria-pressed", on ? "true" : "false");
  $("ocr-pick-hint").hidden = !on;
  if (!on) $("ocr-status").textContent = ocr.status || "";
}
// Napautettu sana: lauseen sanat välähtävät, sitten lause avautuu (näkee, mikä lause poimittiin)
function flashSentence(i, then) {
  const ri = ocr.r.words.findIndex((r) => r.cx === ocr.words[i].cx && r.cy === ocr.words[i].cy);
  flashWords(ri < 0 ? [] : ocrSentenceAround(ri), then);
}
function flashWords(around, then) {
  const keys = new Set(around.map((r) => `${r.cx},${r.cy}`));
  const els = [];
  ocr.words.forEach((w, k) => { if (keys.has(`${w.cx},${w.cy}`)) { const el = $("ocr-photo").querySelector(`.ocr-word[data-i="${k}"]`); if (el) els.push(el); } });
  if (!els.length || matchMedia("(prefers-reduced-motion: reduce)").matches) { then(); return; }
  els.forEach((el) => el.classList.add("sent-flash"));
  setTimeout(() => { els.forEach((el) => el.classList.remove("sent-flash")); then(); }, 450);
}
function pickSentence() {
  if (!ocr?.words?.length) return;
  if (ocr.pickMode) { setPickMode(false); return; }
  if (ocr.picked == null) { pickOcrWord(null); setPickMode(true); return; }
  const w = ocr.words[ocr.picked], i = ocr.r.words.findIndex((r) => r.cx === w.cx && r.cy === w.cy);
  pickOcrWord(null);
  openSentView(Math.max(0, i));
}

// Kuplasta sanakirjaan; takaisin-ele palaa kuvaan (backToOcr). Napautuksen perään selain lähettää vielä
// click-tapahtuman samaan kohtaan, joka on nyt sanakortilla (esim. sátni.org-linkki): se ohitetaan.
let suppressClickUntil = 0, suppressClickAt = null;  // suppressClickAt: vain tämän kohdan lähellä (kuvan napautus)
document.addEventListener("click", (e) => {
  // Hidas puhelin (OnePlus) voi lähettää clickin vasta raskaan näkymän piirron jälkeen: ikkuna 1,5 s, mutta kuvan
  // napautuksen jälkeen vain yksi click samassa kohdassa ohitetaan
  if (Date.now() < suppressClickUntil && (!suppressClickAt || Math.hypot(e.clientX - suppressClickAt[0], e.clientY - suppressClickAt[1]) < 40)) {
    e.preventDefault(); e.stopPropagation();
    if (suppressClickAt) suppressClickUntil = 0;
  }
}, true);
function openOcrWord(cand = null) {
  const w = ocr.words[ocr.picked];
  suppressClickUntil = Date.now() + 700; suppressClickAt = null;
  $("ocr-view").hidden = true;
  // Tuntematon sana: valittu ehdokas, tai sana hakukenttään muokattavaksi (jokerihaku, ks. noHitsHint)
  if (w.unknown) {
    search(cand || w.word);
    ocrReturnHash = location.hash;
    if (!cand) setTimeout(() => $("search").focus(), 0);
    return;
  }
  // Sama sana kuin kuplassa (Máhte avaa nimen, ei verbiä máhttit)
  const q = w.gloss?.query || w.word;
  const index = w.gloss?.id ? queryDatabase(q).findIndex((r) => r.id === w.gloss.id) : 0;
  search(q, Math.max(index, 0));
  ocrReturnHash = location.hash;
}

// Zoomaus 1–8-kertaiseksi; kuva pysyy alueen sisällä (pienempi kuin alue -> keskelle)
// Yläpalkin korkeus kuvan päällä: painikerivi ja kaksi tilarivin riviä (kiinteä, ettei kuva hypi tilarivin
// tekstin muuttuessa); matalalla vaakanäytöllä enintään neljännes korkeudesta
function ocrTopInset() {
  const stage = $("ocr-stage"), row = document.querySelector(".ocr-top-row");
  if (!row || $("ocr-view").hidden) return 0;
  const lh = parseFloat(getComputedStyle($("ocr-status")).lineHeight) || 18;
  const inset = row.getBoundingClientRect().bottom - stage.getBoundingClientRect().top + 8 + 2 * lh;
  return Math.max(0, Math.min(Math.round(inset), stage.clientHeight * 0.25));
}
function applyOcrView() {
  const stage = $("ocr-stage"), v = ocr.view, top = ocr.top || 0;
  v.s = Math.min(8, Math.max(1, v.s));
  const clamp = (pos, size, room) => (size <= room ? (room - size) / 2 : Math.min(0, Math.max(room - size, pos)));
  v.x = clamp(v.x, ocr.base.w * v.s, stage.clientWidth);
  v.y = top + clamp(v.y - top, ocr.base.h * v.s, stage.clientHeight - top);
  $("ocr-photo").style.transform = `translate(${v.x}px, ${v.y}px) scale(${v.s})`;
}

// Kosketus: yksi sormi siirtää, kaksi zoomaa sormien välistä kohtaa. Napautus sanaan avaa kuplan, kuplan
// (tai saman sanan) napautus sanakirjan, napautus muualle sulkee kuplan; kaksoisnapautus zoomaa (tai palauttaa
// koko kuvan).
// Paneelin painikkeet; muu kohta paneelissa ei tee mitään (ennen kuplan napautus avasi sanakirjan). Kosketus tulee
// kuvan eleiden kautta (bindOcrGestures), näppäimistö ja TalkBack click-tapahtumana (detail 0).
function ocrSheetTap(target) {
  const act = target.closest("[data-act]")?.dataset.act;
  const speaker = target.closest(".b-speak");
  if (speaker) { if (!speaker.classList.contains("loading")) speak(ocr.words[ocr.picked].gloss.say, speaker); }
  else if (target.closest("[data-report]")) ocrReport();
  else if (target.closest("[data-split]")) openOcrFix(true);
  else if (act === "fix") openOcrFix(false, true);
  else if (act === "pick") pickSentence();
  else if (act === "search") openOcrWord(null);
  else if (target.closest("[data-cand]")) openOcrWord(target.closest("[data-cand]").dataset.cand);
  else if (target.closest("[data-open]")) openOcrWord();
}
function bindOcrGestures() {
  const stage = $("ocr-stage");
  const pointers = new Map();
  let tap = null, lastTap = 0, prev = null, pressed = null, scrollBox = null, inSheet = false;
  // Painettava kuplan painike: kuuntele, tai sanakirjalinkki kun painetaan muuta kuplan kohtaa
  // Korostus pysyy hetken irrottamisen jälkeen, jotta nopeakin napautus näkyy
  const press = (el) => {
    const old = pressed;
    if (old && old !== el) setTimeout(() => old.classList.remove("pressed"), 180);
    pressed = el;
    el?.classList.add("pressed");
  };
  const local = (e) => { const b = stage.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  const pinch = () => {
    const [a, b] = [...pointers.values()];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) };
  };
  const zoomAt = (x, y, s) => {
    const v = ocr.view;
    v.x = x - (x - v.x) * (s / v.s);
    v.y = y - (y - v.y) * (s / v.s);
    v.s = s;
  };
  $("ocr-bubble").addEventListener("click", (e) => { if (e.detail === 0 && ocr?.picked != null) ocrSheetTap(e.target); });
  // Valintatila: sana sormen alla ja veto (avoin = maalaus, suljettu = ympyrä)
  const wordAt = (cx, cy) => document.elementFromPoint(cx, cy)?.closest?.(".ocr-word");
  const strokeLine = () => $("ocr-stroke").firstElementChild;
  const paint = (cx, cy) => {
    const st = ocr.select?.stroke, el = wordAt(cx, cy);
    if (!st || !el) return;
    const i = +el.dataset.i;
    if (st.mode === null) st.mode = ocr.select.sel.has(i) ? "remove" : "add";
    if (st.mode === "add") ocr.select.sel.add(i); else ocr.select.sel.delete(i);
    renderWordSelect();
  };
  const finishStroke = () => {
    const st = ocr.select?.stroke;
    if (!st) return;
    ocr.select.stroke = null;
    strokeLine().setAttribute("points", "");
    const pts = st.pts, first = pts[0], last = pts[pts.length - 1];
    const xs = pts.map((q) => q.cx), ys = pts.map((q) => q.cy);
    const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
    const closed = pts.length >= 8 && w > 30 && h > 30 && Math.hypot(last.cx - first.cx, last.cy - first.cy) < Math.max(40, 0.3 * Math.min(w, h));
    if (!closed) return;
    // Ympyrä: vedon aikana maalatut tai pyyhityt sanat palautetaan (reuna kulki naapuririvin yli), sitten lisätään
    // sanat, joiden keskikohta on vedon sisällä (säteen ristikkäistesti)
    ocr.select.sel = new Set(st.before);
    const inside = (x, y) => {
      let c = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a.cy > y) !== (b.cy > y) && x < ((b.cx - a.cx) * (y - a.cy)) / (b.cy - a.cy) + a.cx) c = !c;
      }
      return c;
    };
    for (const el of $("ocr-photo").querySelectorAll(".ocr-word")) {
      const r = el.getBoundingClientRect();
      if (inside(r.left + r.width / 2, r.top + r.height / 2)) ocr.select.sel.add(+el.dataset.i);
    }
    renderWordSelect();
  };
  stage.addEventListener("pointerdown", (e) => {
    $("ocr-settings").hidden = true;
    if (!ocr) return;
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, local(e));
    if (ocr.select) {
      if (pointers.size === 1) {
        const lp = local(e);
        ocr.select.stroke = { pts: [{ cx: e.clientX, cy: e.clientY, x: lp.x, y: lp.y }], mode: null, before: new Set(ocr.select.sel) };
      } else if (ocr.select.stroke) { ocr.select.stroke = null; strokeLine().setAttribute("points", ""); }
    }
    tap = pointers.size === 1 ? { ...local(e), cx: e.clientX, cy: e.clientY, time: Date.now() } : null;
    prev = pointers.size === 2 ? pinch() : null;
    // Paneelin sisältä aloitettu veto ei siirrä kuvaa; pitkä paneeli vierii
    inSheet = pointers.size === 1 && !!e.target.closest?.("#ocr-bubble");
    const box = e.target.closest?.("#ocr-bubble .sh-body");
    scrollBox = pointers.size === 1 && box && box.scrollHeight > box.clientHeight ? box : null;
    press(tap ? e.target.closest?.("#ocr-bubble button, #ocr-bubble [data-open]") : null);
  });
  stage.addEventListener("pointermove", (e) => {
    if (!ocr || !pointers.has(e.pointerId)) return;
    const p = local(e), old = pointers.get(e.pointerId);
    pointers.set(e.pointerId, p);
    if (ocr.select?.stroke && pointers.size === 1) {
      const st = ocr.select.stroke;
      st.pts.push({ cx: e.clientX, cy: e.clientY, x: p.x, y: p.y });
      if (!st.started && Math.hypot(p.x - st.pts[0].x, p.y - st.pts[0].y) > 10) {
        st.started = true; tap = null;
        paint(st.pts[0].cx, st.pts[0].cy);  // aloituskohdan sana ratkaisee: lisää vai pyyhi
      }
      strokeLine().setAttribute("points", st.pts.map((q) => `${q.x},${q.y}`).join(" "));
      // Maalaus: välipisteet, ettei nopea veto hyppää sanojen yli
      if (st.started) {
        const a = st.pts[st.pts.length - 2];
        for (let k = 1; k <= 4; k++) paint(a.cx + ((e.clientX - a.cx) * k) / 4, a.cy + ((e.clientY - a.cy) * k) / 4);
      }
      return;
    }
    if (tap && Math.hypot(p.x - tap.x, p.y - tap.y) > 10) { tap = null; press(null); }
    if (pointers.size === 1 && scrollBox) {
      scrollBox.scrollTop -= p.y - old.y;  // paneelin rivit vierivät, kuva pysyy paikallaan
      return;
    }
    if (pointers.size === 1 && inSheet) return;
    if (pointers.size === 1) {
      ocr.view.x += p.x - old.x;
      ocr.view.y += p.y - old.y;
    } else if (pointers.size === 2) {
      const now = pinch();
      if (prev && prev.d > 0) {
        zoomAt(now.x, now.y, Math.min(8, Math.max(1, ocr.view.s * now.d / prev.d)));
        ocr.view.x += now.x - prev.x;
        ocr.view.y += now.y - prev.y;
      }
      prev = now;
    }
    applyOcrView();
  });
  const end = (e) => {
    pointers.delete(e.pointerId);
    if (!pointers.size) { scrollBox = null; inSheet = false; }
    prev = pointers.size === 2 ? pinch() : null;
    press(null);
    if (ocr?.select) {
      const st = ocr.select.stroke;
      if (st && !st.started && e.type === "pointerup") {
        // Napautus: yksi sana lisää tai pois
        const el = wordAt(e.clientX, e.clientY);
        if (el) { const i = +el.dataset.i; if (ocr.select.sel.has(i)) ocr.select.sel.delete(i); else ocr.select.sel.add(i); }
        ocr.select.stroke = null; strokeLine().setAttribute("points", ""); renderWordSelect();
      } else if (st && e.type === "pointerup") finishStroke();
      else if (st) { ocr.select.stroke = null; strokeLine().setAttribute("points", ""); }
      suppressClickUntil = Date.now() + 1500; suppressClickAt = [e.clientX, e.clientY];
      tap = null;
      return;
    }
    if (!tap || e.type !== "pointerup" || Date.now() - tap.time > 500) { tap = null; return; }
    const target = document.elementFromPoint(tap.cx, tap.cy);
    const word = target?.closest(".ocr-word");
    // Kosketuksen perään tuleva click osuisi samaan kohtaan avautuvaan näkymään: korjauspaneelin painike, lausenäkymän
    // sanasiru (Poimi lause -tilassa napautettu sana; OnePlus 2026-11-20) tai sanakortti. Kuva-alue ei käytä clickiä.
    suppressClickUntil = Date.now() + 1500; suppressClickAt = [tap.cx, tap.cy];
    const speaker = target?.closest(".b-speak");
    if (speaker) {
      if (!speaker.classList.contains("loading")) speak(ocr.words[ocr.picked].gloss.say, speaker);
    } else if (target?.closest("#ocr-bubble")) ocrSheetTap(target);
    else if (word) {
      if (Number(word.dataset.i) === ocr.picked) openOcrWord();
      else pickOcrWord(Number(word.dataset.i));
    } else if (ocr.picked != null) {
      pickOcrWord(null);
    } else if (Date.now() - lastTap < 350) {
      zoomAt(tap.x, tap.y, ocr.view.s > 1.5 ? 1 : 3);
      applyOcrView();
      lastTap = 0;
    } else {
      lastTap = Date.now();
    }
    tap = null;
  };
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);
  window.addEventListener("resize", () => { if (ocr && !$("ocr-view").hidden) layoutOcr(true); });
}

// Kuvasta haku on kokeellinen: 📷 näkyy vain, kun kokeelliset ominaisuudet on kytketty päälle valikosta
// --- Lisenssit ---
// Kaikissa versioissa samat tiedostot (web/licenses/); työpöytäversion build lisää Pythonin ja Debian-kirjastojen
// lisenssit kansioon licenses/desktop/ ja niiden luettelon tiedostoon files.txt
const LICENSE_FILES = ["NOTICES.txt", "GPL-3.0.txt", "LGPL-3.0.txt", "LGPL-2.1.txt", "CC-BY-4.0.txt", "CC-BY-SA-4.0.txt", "CC-BY-3.0.txt", "MPL-2.0.txt", "Apache-2.0.txt",
  "../vendor/LICENSE-sql.js.txt"];
// Kiitos auttajille (ei lahjoittajia, käyttäjä 2026-12-02): yleiset ryhmät ilman nimiä ja erityismaininnat, joissa vain
// ihmisiä, jotka ovat antaneet luvan nimeensä. n = nimi, r = rooli kielittäin (valinnainen). Tyhjä lista ei näy.
// Käyttäjä 05.12.: nimet ilman rooleja (myös Play-versioon), kaikki antoivat luvan; aakkosjärjestys etunimen mukaan
// 06.12.: Anu Halvari lisätty (käyttäjä)
const KIITOS = [{ n: "Anu Halvari" }, { n: "Ari Halvari" }, { n: "Eemeli Somby" }, { n: "Kultur-Ville" }];
function openKiitos() {
  const li = (n, r) => `<li>${esc(n)}${r ? `<small>${esc(r)}</small>` : ""}</li>`;
  // Erityiskiitos ensin, sitten yleiset ryhmät ja pyyntö ottaa yhteyttä, jos joku puuttuu (käyttäjä 05.12.)
  // Erityiskiitoksen nimet omilla riveillään saamen lipun sydämen kanssa (käyttäjä 06.12.)
  const nh = '<svg class="kiitos-nh" aria-hidden="true"><use href="#kiitos-nh"/></svg>';
  $("kiitos-groups").innerHTML = (KIITOS.length ? `<section class="kiitos-group special"><h3>${esc(t("kiitosSpecial"))}</h3><ul>${KIITOS.map((p) => `<li>${nh}<span>${esc(p.n)}${p.r && (p.r[settings.uiLang] || p.r.fi) ? `<small>${esc(p.r[settings.uiLang] || p.r.fi)}</small>` : ""}</span></li>`).join("")}</ul></section>` : "") +
    `<section class="kiitos-group"><ul>${t("kiitosAllOf").map((x) => li(x)).join("")}</ul></section>` +
    `<p class="kiitos-forgot">${esc(t("kiitosForgot"))} <a href="mailto:${REPORT_ADDRESS}">${esc(REPORT_ADDRESS)}</a>.</p>`;
  $("kiitos-dlg").showModal();
}
// Kortti näyttää olevansa painike: sydän sykkii ja nuoli nytkähtää, kun kortti tulee näkyviin (alle 5 s, ei jää pyörimään)
let kiitosSeen = null;
function kiitosHint() {
  const b = $("kiitos-open");
  if (!b) return;
  // Vain DEV, kunnes erityismaininnoissa on nimiä (käyttäjä 2026-12-02): ei betaan, julkaisuun, verkkoon eikä Playhin tyhjänä
  b.hidden = !KIITOS.length && channelTag(window.SATNI_VERSION) !== "DEV";
  if (b.hidden) return;
  b.classList.remove("kiitos-move");
  kiitosSeen?.disconnect();
  if (typeof IntersectionObserver !== "function") { b.classList.add("kiitos-move"); return; }
  kiitosSeen = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) { b.classList.add("kiitos-move"); kiitosSeen.disconnect(); }
  }, { threshold: .8 });
  kiitosSeen.observe(b);
}
async function showLicenses() {
  let files = LICENSE_FILES;
  // Vain työpöytäversio (versionumero eikä Android): muualla tiedostoa ei ole, ja haku näkyi 404-virheenä (1.1.0-testi)
  // Verkon DEV/BETA asettaa myös SATNI_VERSION:n, joten tunnistus protokollasta (UI-katselmus 10.12.)
  if (window.SATNI_VERSION && window.SATNI_PLATFORM !== "android" && location.protocol === "satni:") try {
    const r = await fetch("licenses/desktop/files.txt");
    // Ilman verkkoa vanha service worker voi palauttaa index.html:n puuttuvan tiedoston tilalle
    if (r.ok && !(r.headers.get("content-type") || "").includes("text/html")) files = files.concat((await r.text()).split("\n").map((f) => f.trim()).filter(Boolean).map((f) => "desktop/" + f));
  } catch (e) { /* ei työpöytäversio */ }
  $("lic-select").innerHTML = files.map((f) =>
    `<option value="${esc(f)}">${esc(f.replace("../vendor/LICENSE-", "").replace(/^desktop\/(debian\/)?/, ""))}</option>`).join("");
  $("licenses-dlg").showModal();
  showLicenseFile(files[0]);
}
// Lisenssitekstit on rivitetty ~76 merkkiin; puhelimessa rivit katkeaisivat rumasti. Kovat rivinvaihdot
// yhdistetään kappaleiksi: täysi rivi + samalla sisennyksellä jatkuva rivi, joka ei ole otsikko, luettelon
// kohta tai "Licence:"-tyyppinen avainrivi.
function reflowLicense(text) {
  const out = [];
  let lastRaw = "";
  const indent = (l) => l.length - l.trimStart().length;
  for (const line of text.replace(/\r/g, "").split("\n")) {
    const join = out.length && lastRaw.trim() && line.trim() && lastRaw.trimEnd().length >= 60
      && indent(line) <= indent(lastRaw) && !/^\s*(=+|-+)\s*$/.test(line)
      && !/^\s*([-*•]\s|\(?[0-9a-z]{1,3}[.)]\s|©|[A-Z][A-Za-z ]{0,20}:\s)/.test(line);
    if (join) out[out.length - 1] += " " + line.trim();
    else out.push(line);
    lastRaw = line;
  }
  return out.join("\n");
}
async function showLicenseFile(file) {
  const pre = $("lic-text");
  try {
    const r = await fetch("licenses/" + file);
    if (!r.ok) throw new Error(r.status);
    pre.textContent = reflowLicense(await r.text());
  } catch (e) {
    pre.textContent = "licenses/" + file + ": " + e.message;
  }
  pre.scrollTop = 0;
}

// Kokeelliset ominaisuudet: jokainen oma kytkimensä. Päälle kytkettäessä ikkuna kertoo, mitä ominaisuus tekee,
// ja Peruuta jättää sen pois päältä; pois kytkettäessä ei kysytä mitään.
// Valokuvahaun kielet asetuksissa: kuvan kielet (pohjoissaame ja käyttöliittymän kieli aina; inari ja koltta valittavissa,
// niiden sanasto ladataan vasta valittaessa) ja käännöskielet (käyttöliittymän kieli aina)
function renderOcrOpts() {
  const el = $("ocr-opts");
  el.hidden = !(window.SatniOcr && settings.exp.ocr);
  if (el.hidden) return;
  const box = (attr, code, on, extra = "", disabled = false) => `<label class="ocr-opt"><input type="checkbox" ${attr}="${code}"` +
    `${on ? " checked" : ""}${disabled ? " disabled" : ""}><span>${esc(ocrLangName(code))}${extra}</span></label>`;
  const unchecked = ` <span class="unchecked-badge">${esc(t("smsUnchecked"))}</span>`;
  el.innerHTML = `<div class="ocr-opts-head">${esc(t("ocrLangsTitle"))}</div>` +
    `<div class="ocr-opts-row">${box("data-ocr-lang", "sme", true, "", true)}${box("data-ocr-lang", settings.lang, true, "", true)}` +
    `${box("data-ocr-lang", "smn", settings.ocrLangs.includes("smn"))}${box("data-ocr-lang", "sms", settings.ocrLangs.includes("sms"), unchecked)}</div>` +
    `<p class="muted small">${esc(t("ocrLangsNote"))}</p>` +
    `<div class="ocr-opts-head">${esc(t("ocrTargetsTitle"))}</div>` +
    `<div class="ocr-opts-row">${["fin", "nob", "sme", "smn"].map((c) => box("data-ocr-target", c, targetOn(c), "", c === settings.lang)).join("")}</div>`;
}
// Nopeustesti (käyttäjä 11.12.): käännetään oma saamenkielinen näyteteksti tyhjällä sanavälimuistilla ja arvioidaan
// jokaisen rajan kesto tällä laitteella (aika merkkiä kohden x raja). Välimuisti tyhjennetään vain mittauksen ajaksi.
const LAUSE_BENCH_TEXT = "Gieldda ráđđi lea mearridan ahte ođđa skuvla huksejuvvo boahtte jagi. Mánát ja oahpaheaddjit leat dárbbašan stuorát lanjaid guhká. " +
  "Skuvlla lahka galgá maiddái leat valáštallansadji ja girjerájus. Bargu álgá giđđat, go muohta lea suddan. " +
  "Ođđa visti addá maiddái bargosajiid guovllu olbmuide, ja dat galgá leat gárvvis ovdal go čakčat álgá.";
let lauseBenchMs = 0;  // millisekuntia merkkiä kohden, 0 = ei mitattu
function lauseBenchText() {
  return t("lauseBenchResult", LAUSE_MAXES.map((n) => `${lauseMaxText(n)}: ${t("secondsShort", Math.max(1, Math.round(lauseBenchMs * n / 1000)))}`).join(" · "));
}
function lauseBench() {
  const btn = $("lause-bench-btn"), out = $("lause-bench-out");
  if (!btn || btn.disabled || !db) return;
  btn.disabled = true; btn.textContent = t("lauseBenchBusy"); out.hidden = true;
  setTimeout(() => {
    const saved = new Map(OCR_SAMI_CACHE), savedG = new Map(OCR_GLOSS_CACHE);
    OCR_SAMI_CACHE.clear(); OCR_GLOSS_CACHE.clear();
    const t0 = performance.now();
    try { lauseSmeBuild(LAUSE_BENCH_TEXT, {}); } catch (e) { /* mitataan silti */ }
    lauseBenchMs = (performance.now() - t0) / LAUSE_BENCH_TEXT.length;
    OCR_SAMI_CACHE.clear(); OCR_GLOSS_CACHE.clear();
    for (const [k, v] of saved) OCR_SAMI_CACHE.set(k, v);
    for (const [k, v] of savedG) OCR_GLOSS_CACHE.set(k, v);
    btn.disabled = false; btn.textContent = t("lauseBench");
    out.textContent = lauseBenchText(); out.hidden = false;
  }, 60);
}
// Lausekääntäjän pituusraja (käyttäjä 11.12.: oletus 300, voi nostaa)
function renderLauseOpts() {
  const el = $("lause-opts");
  if (!el) return;
  el.hidden = !(settings.exp.lause && lauseUiOk() && typeof lauseMax === "function");
  if (el.hidden) return;
  const cur = lauseMax();
  el.innerHTML = `<div class="ocr-opts-head" id="lause-max-head">${esc(t("lauseMaxTitle"))}</div>` +
    `<div class="ocr-opts-row" role="radiogroup" aria-labelledby="lause-max-head">${LAUSE_MAXES.map((n) =>
      `<label class="ocr-opt"><input type="radio" name="lause-max" value="${n}"${n === cur ? " checked" : ""}><span>${esc(t("lauseMaxChars", lauseMaxText(n)))}</span></label>`).join("")}</div>` +
    `<p class="muted small">${esc(t("lauseMaxNote"))}</p>` +
    `<p class="lause-bench"><button type="button" class="cl-chip" id="lause-bench-btn">${esc(t("lauseBench"))}</button></p>` +
    `<p class="muted small" id="lause-bench-out" aria-live="polite"${lauseBenchMs ? "" : " hidden"}>${lauseBenchMs ? esc(lauseBenchText()) : ""}</p>`;
  $("lause-bench-btn").onclick = lauseBench;
  el.onchange = (e) => {
    const n = Number(e.target.value);
    if (!LAUSE_MAXES.includes(n)) return;
    settings.lauseMax = n; saveSettings();
    if ($("lause-input")) lauseLimitNote();
  };
}
function bindOcrOpts() {
  $("ocr-opts").onchange = (e) => {
    const lang = e.target.dataset.ocrLang, target = e.target.dataset.ocrTarget;
    if (lang) settings.ocrLangs = e.target.checked ? [...new Set([...settings.ocrLangs, lang])] : settings.ocrLangs.filter((l) => l !== lang);
    if (target) settings.ocrTargets = e.target.checked ? [...new Set([...settings.ocrTargets, target])] : settings.ocrTargets.filter((l) => l !== target);
    saveSettings();
    syncMinorDbs();
    applyOcrLook();
  };
}

function applyExperimental() {
  for (const box of document.querySelectorAll("[data-exp]")) box.checked = !!settings.exp[box.dataset.exp];
  $("exp-ocr-row").hidden = !window.SatniOcr;
  renderOcrOpts();
  if (db) syncMinorDbs();
  $("ocr-btn").hidden = !(window.SatniOcr && settings.exp.ocr);
  if (!settings.exp.ocr) $("ocr-view").hidden = true;
  // Lausekääntäjä (lauseet.js): painike yläpalkkiin kameran ja sanastojen viereen. Toimii vain suomeksi, joten
  // norjankielisessä käyttöliittymässä se piilotetaan kokonaan (asetus säilyy, palaa suomeksi vaihdettaessa).
  // Englanniksi (2026-11-21): taivutusmuotojen käännöksiä ei ole (FORM_PHRASES vain suomi ja norja); englannin
  // konekäännökset näkyvät englanniksi tai kun englanti on Muut kielet -kohdassa
  if ($("exp-tabletr-row")) $("exp-tabletr-row").hidden = !FORM_PHRASES[settings.lang];
  if ($("exp-engmt-row")) $("exp-engmt-row").hidden = settings.lang !== "eng";  // muuten alakohtana englannin alla
  if ($("lause-btn")) {
    const fi = settings.uiLang === "fi";
    // Lause vain suomeksi (käyttäjä 2026-11-26: lausekääntäjä toistaiseksi vain suomelle; molemmat suunnat suomi <-> saame).
    // Norjaksi ja englanniksi kuvan lauseen käännös (Lause kuvasta) on yhä käytössä.
    $("exp-lause-row").hidden = !lauseUiOk();
    renderLauseOpts();
    // Suomennosehdotukset vain suomeksi ja Apertiumin norjannokset vain norjaksi (muuten ne eivät vaikuta mihinkään)
    $("exp-pivotfin-row").hidden = !fi && settings.uiLang !== "nb";
    // Norjaksi sama kytkin: norjannosehdotukset englannin tai suomen kautta (renderPivotNob)
    if (settings.uiLang === "nb") { const tt = $("exp-pivotfin-row").querySelectorAll("[data-i18n]"); tt[0].textContent = t("expPivotNob"); tt[1].textContent = t("expPivotNobDesc"); }
    $("exp-apertium-row").hidden = settings.uiLang !== "nb";
    $("lause-btn").hidden = !(lauseUiOk() && settings.exp.lause);
    if (!(lauseUiOk() && settings.exp.lause) && !$("lause-view").hidden) { $("lause-view").hidden = true; overlayClosed(); }
    else if (!$("lause-view").hidden && typeof lauseRender === "function") lauseRender();  // kieli vaihtui: suunta ja tekstit
  }
}
function bindExperimental() {
  bindOcrOpts();
  let pending = null;
  const set = (name, on) => {
    settings.exp = { ...settings.exp, [name]: on };
    saveSettings();
    applyExperimental();
    if (name === "tableTr" && state.word) renderTable();
    if (name === "apertium" && state.results.length) searchAgainKeepingWord();
    if (name === "pivotFin" && state.results.length) searchAgainKeepingWord();
    if (["engMt", "spaMt", "deuMt"].includes(name) && state.results.length) searchAgainKeepingWord();
    if (name === "pair" && !state.results.length && state.query) search(state.query, 0, false);
    if (name === "kg") { if (!on && typeof hideKielioppi === "function") hideKielioppi(); if ($("sanasto-view") && !$("sanasto-view").hidden && typeof renderSanastoGrid === "function") renderSanastoGrid(); }
  };
  // Kokeelliset kytkimet ovat kahdella asetussivulla (Työkalut: valokuvahaku ja lausekääntäjä; Kokeelliset käännökset)
  $("settings-view").addEventListener("change", (e) => {
    const name = e.target.dataset.exp;
    if (!name) return;
    if (!e.target.checked) { set(name, false); return; }
    // Valokuvahaku ja Lause ovat tavallisia työkaluja (1.2.0): päälle ilman kokeiluikkunaa
    if (name === "ocr" || name === "lause") { set(name, true); return; }
    e.target.checked = false;  // päälle vasta, kun käyttäjä hyväksyy
    pending = name;
    const key = { ocr: "expOcr", lause: "lauseTitle", tableTr: "expTableTr", apertium: "expApertium", pivotFin: "expPivotFin", engMt: "expEngMt", spaMt: "expSpaMt", deuMt: "expDeuMt", pair: "expPair", kg: "expKg" }[name];
    $("exp-dlg-title").textContent = t(key);
    $("exp-dlg-body").innerHTML = t(name === "lause" ? "expLauseInfo" : key + "Info");
    $("exp-dlg").showModal();
  });
  $("exp-ok").onclick = () => { $("exp-dlg").close(); if (pending) set(pending, true); pending = null; };
  $("exp-cancel").onclick = () => { $("exp-dlg").close(); pending = null; };
  $("exp-dlg").addEventListener("close", () => { pending = null; });
  applyExperimental();
}

function bindOcr() {
  if (!window.SatniOcr) return;
  $("ocr-btn").onclick = openOcr;
  $("ocr-camera").onclick = () => scanPhoto("camera");
  $("ocr-gallery").onclick = () => scanPhoto("gallery");
  // Kääntö 90 astetta (Ocr.java: rotate): kuva tunnistetaan uudelleen. Sivuttain oleva teksti käännetään myös
  // automaattisesti, joten painikkeita tarvitaan vain, jos automaattinen kääntö ei osu.
  for (const [id, deg] of [["ocr-rotate-left", -90], ["ocr-rotate-right", 90]]) {
    $(id).onclick = () => { if (!ocr || !window.SatniOcr.rotate) return; $("ocr-settings").hidden = true; setOcrBusy(t("ocrWorking")); window.SatniOcr.rotate(deg); };
  }
  // Valintatilassa Androidin reunan Takaisin-ele pois (Ocr.edgeGuard); yksi tarkkailija kattaa kaikki tavat sulkea kuva
  let edgeGuardOn = false;
  new MutationObserver(() => {
    const v = $("ocr-view"), on = !v.hidden && v.classList.contains("selecting");
    if (on === edgeGuardOn) return;
    edgeGuardOn = on;
    try { window.SatniOcr?.edgeGuard?.(on); } catch (e) { /* vanha sovellus ilman siltaa */ }
  }).observe($("ocr-view"), { attributes: true, attributeFilter: ["hidden", "class"] });
  $("ocr-close").onclick = () => { if (ocr) pickOcrWord(null); $("ocr-settings").hidden = true; $("ocr-view").hidden = true; };
  // Poimi lause -painike, kun sana on jo valittuna: valittu sana on lauseen alku, ja seuraava napautus valitsee viimeisen
  // sanan (sama sana uudelleen = automaattinen lause). Ennen painike käänsi heti automaattisen lauseen, eikä ensimmäistä ja
  // viimeistä sanaa voinut valita (käyttäjä 2026-12-04).
  $("ocr-pick").onclick = (e) => {
    e.stopPropagation();
    if (!ocr?.pickMode && ocr?.picked != null && ocr.words?.[ocr.picked] && settings.lang !== "eng") {
      const i = ocr.picked;
      pickOcrWord(null);
      setPickMode(true);
      ocr.pickStart = i;
      $("ocr-photo").querySelector(`.ocr-word[data-i="${i}"]`)?.classList.add("pick-start");
      $("ocr-pick-hint").querySelector("span").textContent = t("sentPickEnd");
      return;
    }
    pickSentence();
  };
  $("ocr-pick-cancel").onclick = (e) => { e.stopPropagation(); setPickMode(false); };
  // Valitse itse suoraan kuvasta (käyttäjä 2026-11-23: ennen vain Poimi lause -> lausenäkymä -> Valitse sanat itse)
  $("ocr-selfsel").onclick = (e) => { e.stopPropagation(); if (settings.lang !== "eng") startWordSelect(); };
  $("ocr-sel-cancel").onclick = () => endWordSelect(false);
  $("ocr-sel-done").onclick = () => endWordSelect(true);
  // Lausenäkymästä takaisin kuvaan valitsemaan: nykyisen lauseen sanat valmiiksi valittuina
  $("sent-select").onclick = () => {
    if (!sent || !ocr?.r) return;
    const keys = sent.toks.map((x) => `${x.cx},${x.cy}`);
    sent = null;
    $("sent-view").hidden = true;
    $("sent-view").classList.remove("solo");
    startWordSelect(keys);
  };
  bindSentView();
  $("ocr-swatches").innerHTML = OCR_COLORS.map((c) =>
    `<button data-color="${c}" role="radio" style="--c:${c}" aria-label="${c}"></button>`).join("");
  const relook = () => { saveSettings(); if (ocr) layoutOcr(false); else applyOcrLook(); renderOcrSettings(); };
  // Kielipainike ja ⋯ avaavat saman paneelin; napautus uudelleen sulkee
  const toggleSheet = (e) => { e.stopPropagation(); if ($("ocr-settings").hidden) openOcrSettingsSheet(); else $("ocr-settings").hidden = true; };
  $("ocr-dir").onclick = toggleSheet;
  $("ocr-more").onclick = toggleSheet;
  $("ocr-settings-done").onclick = () => { $("ocr-settings").hidden = true; };
  $("ocr-swap").onclick = (e) => { e.stopPropagation(); swapOcrLangs(); };
  $("ocr-settings").addEventListener("click", (e) => {
    const from = e.target.closest("[data-from]")?.dataset.from, to = e.target.closest("[data-to]")?.dataset.to;
    if (from || to) setOcrLangs(from || settings.ocrFrom, to || settings.ocrTo);
  });
  $("ocr-offer").onclick = (e) => {
    const b = e.target.closest("[data-hint]");
    if (!b) return;
    if (b.dataset.hint === "settings") openOcrSettings();
    else { hintDismissed[$("ocr-offer").dataset.lang] = true; showOcrHint(null); }
  };
  $("ocr-style-seg").onclick = (e) => {
    const b = e.target.closest("[data-style]");
    if (b) { settings.ocrStyle = b.dataset.style; relook(); }
  };
  $("ocr-swatches").onclick = (e) => {
    const b = e.target.closest("[data-color]");
    if (b) { settings.ocrColor = b.dataset.color; relook(); }
  };
  window.addEventListener("resize", fitOcrPill);
  applyOcrLook();
  bindOcrGestures();
}

// --- Sanakortin muodon kupla: napautettu muoto (taivutustaulukko, Kaikki muodot), kuuntele ja kopioi ---

const COPY_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"
  stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/></svg>`;
const CHECK_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"
  stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
let formPopTarget = null;
// Kuplan virheilmoituspainike (sanakortin taivutusmuoto ja sanastojen sana)
const FORM_POP_REPORT = () => `<button class="b-report" aria-label="${esc(t("reportError"))}" title="${esc(t("reportError"))}">⚑</button>`;

let formPopKbd = false;  // Enter/välilyönti avasi: kohdistus kuplaan aina (Firefox ei aina pidä :focus-visibleä, äänitesti 18.12.)
function openFormPop(form) {
  closeFormPop();
  const pop = $("form-pop");
  formPopTarget = form;
  form.classList.add("picked");
  pop.innerHTML = `<span class="b-word">${esc(form.textContent)}</span>`
    + `<button class="b-speak" aria-label="${esc(t("listenTo", form.dataset.speak))}">${SPEAK_ICON}</button>`
    + `<button class="b-copy" aria-label="${esc(t("copy"))}">${COPY_ICON}</button>` + FORM_POP_REPORT();
  pop.hidden = false;
  placeFormPop();
  // Näppäimistöllä avattu: kohdistus kuplan ensimmäiseen painikkeeseen (käyttäjä 18.12.: painikkeisiin oli yli 60 Tab-painallusta)
  if (formPopKbd || form.matches(":focus-visible")) pop.querySelector("button")?.focus({ preventScroll: true });
  formPopKbd = false;
}

// Takaisin-ele (MainActivity.goBackOrFinish), Esc ja napautus muualle
// Tab kuplan ensimmäisestä tai viimeisestä painikkeesta ulos: kupla kiinni ja kohdistus muotoon, ei sivun alkuun
document.addEventListener("keydown", (e) => {
  if (e.key !== "Tab" || !formPopTarget) return;
  const pop = $("form-pop"), bs = [...pop.querySelectorAll("button:not([disabled]), a[href]")].filter((b) => b.getClientRects().length);
  if (!bs.length || !pop.contains(document.activeElement)) return;
  if (document.activeElement === (e.shiftKey ? bs[0] : bs[bs.length - 1])) { e.preventDefault(); closeFormPop(); }
});
function closeFormPop() {
  if (!formPopTarget) return false;
  // Kohdistus takaisin muotoon, myös jos se oli pudonnut sivulle (AppImage-testi 18.12.: Tab viimeisestä painikkeesta -> body)
  const ae = document.activeElement;
  const back = $("form-pop").contains(ae) || !ae || ae === document.body ? formPopTarget : null;
  formPopTarget.classList.remove("picked");
  formPopTarget = null;
  $("form-pop").hidden = true;
  if (back?.isConnected) back.focus({ preventScroll: true });
  return true;
}

// Kupla muodon yläpuolelle (tai alle, jos yläpuolella ei ole tilaa), sivun koordinaateissa
// Tekstin koko selaimessa (applyTextSize: CSS-zoom): getBoundingClientRect ja vieritys ovat näytön pikseleitä, tyylit CSS-pikseleitä
const pageZoom = () => parseFloat(document.documentElement.style.zoom) || 1;
function placeFormPop() {
  if (!formPopTarget) return;
  const pop = $("form-pop"), r = formPopTarget.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) { closeFormPop(); return; }
  // Vanhemmat Chromiumit (alle 128, esim. Qt WebEngine) antavat zoomatun sivun mitat CSS-pikseleinä: mitataan suhde
  // elementistä itsestään (näytön leveys / CSS-leveys), eikä oleteta
  const k = formPopTarget.offsetWidth ? r.width / formPopTarget.offsetWidth : 1;
  const z = Math.abs(k - pageZoom()) < 0.12 ? pageZoom() : 1;
  const b = { left: r.left / z, top: r.top / z, bottom: r.bottom / z, width: r.width / z };
  const below = b.top < pop.offsetHeight + 16;
  pop.classList.toggle("below", below);
  const x = b.left + b.width / 2, half = pop.offsetWidth / 2;
  const left = Math.min(Math.max(x, half + 8), document.documentElement.clientWidth / z - half - 8);
  pop.style.left = `${left + scrollX / z}px`;
  pop.style.top = `${(below ? b.bottom : b.top) + scrollY / z}px`;
  pop.style.setProperty("--arrow", `${Math.min(Math.max(x - left + half, 16), half * 2 - 16)}px`);
}

// Leikepöydälle. Työpöytäsovelluksessa Python kopioi (satni_desktop.py: copy), muualla Clipboard API ja
// vanhempi tapa (execCommand) varalla.
async function copyText(text) {
  if (IS_DESKTOP) { await fetch(`copy?text=${encodeURIComponent(text)}`); return; }
  try {
    // Motorola (Android 14 WebView, 2026-12-01): writeText jäi joskus odottamaan ikuisesti eikä onnistunut eikä
    // epäonnistunut, joten Kopioi viesti -ikkuna ei sulkeutunut. 1,5 s:n jälkeen vanha kopiointitapa.
    await Promise.race([navigator.clipboard.writeText(text), new Promise((_, no) => setTimeout(() => no(new Error("clipboard timeout")), 1500))]);
  } catch (e) {
    const area = Object.assign(document.createElement("textarea"), { value: text });
    area.style.cssText = "position:fixed;opacity:0";
    document.body.append(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
}

function bindFormPop() {
  const pop = $("form-pop");
  for (const id of ["panel-table", "panel-raw"]) {
    $(id).addEventListener("click", (e) => {
      const jb = e.target.closest("[data-jump]");
      if (jb) { $(jb.dataset.jump)?.scrollIntoView({ block: "start", behavior: "smooth" }); return; }
      const pc = e.target.closest(".px-chip");
      if (pc) {
        closeFormPop();
        if (pc.dataset.px) state.tablePx = pc.dataset.px;
        if (pc.dataset.deg !== undefined) state.tablePxDeg = pc.dataset.deg;
        state.pxOpen = true;
        renderTable();
        return;
      }
      const chip = e.target.closest(".cl-chip");
      if (chip) { closeFormPop(); state.tableClitic = chip.dataset.cl; renderTable(); return; }
      const form = e.target.closest(".form");
      if (form && form !== formPopTarget) openFormPop(form);
      else closeFormPop();
    });
    // Muodon ikkuna myös näppäimistöllä: Enter tai välilyönti (QoL 18.12.)
    $(id).addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && e.target.matches?.(".form[role=button]")) { e.preventDefault(); formPopKbd = true; e.target.click(); formPopKbd = false; }
    });
  }
  // Painettu painike näkyy myös nopealla napautuksella (korostus pysyy hetken)
  pop.addEventListener("pointerdown", (e) => e.target.closest("button")?.classList.add("pressed"));
  const release = () => setTimeout(() => pop.querySelector(".pressed")?.classList.remove("pressed"), 180);
  pop.addEventListener("pointerup", release);
  pop.addEventListener("pointercancel", release);
  pop.addEventListener("click", async (e) => {
    const form = formPopTarget;
    if (!form) return;
    if (e.target.closest(".b-report")) {
      const text = form.textContent, inList = form.closest("#sanasto-body");
      closeFormPop();
      if (inList) { sanastoLastWord = form.dataset.say || text; sanastoReport(); return; }
      // Sanakortin taivutusmuoto: Taivutusmuoto on väärin valmiiksi ja muoto tekstikenttään
      openReport();
      $("report-dlg").querySelector('input[value="form"]').checked = true;
      const cell = form.closest("tr")?.querySelector("th")?.textContent.trim();
      $("report-text").value = text + (cell ? ` (${cell})` : "") + ": ";
      return;
    }
    const speaker = e.target.closest(".b-speak"), copy = e.target.closest(".b-copy");
    if (speaker && !speaker.classList.contains("loading")) speak(form.dataset.speak, speaker);
    if (copy) {
      await copyText(form.textContent);
      copy.innerHTML = CHECK_ICON;
      setTimeout(() => { if (copy.isConnected) copy.innerHTML = COPY_ICON; }, 1200);
      // Android 13+ näyttää itse kopioidun tekstin
      if (!(Number(navigator.userAgent.match(/Android (\d+)/)?.[1]) >= 13)) toast(t("copied", form.textContent), 1800);
    }
  });
  document.addEventListener("click", (e) => {
    if (formPopTarget && !e.target.closest("#form-pop, .form, #sanasto-body .sw")) closeFormPop();
  });
  // Esc sulkee vain päällimmäisen kerroksen: käsitelty Esc merkitään (preventDefault), jolloin näkymien omat
  // Esc-kuuntelijat (sanastot, peli, lause) ohittavat sen. Avoimen ikkunan (dialog) Esc sulkee vain ikkunan.
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open]") && closeFormPop()) e.preventDefault();
  });
  addEventListener("scroll", placeFormPop, true);
  addEventListener("resize", placeFormPop);
}

// --- Osoite (#/sana/dahkat/1) ---

// Muusta sovelluksesta jaettu teksti (Android: Jaa -> Sátni FST; asennettu selainversio:
// share_target, ?text=...). Ensin koko ilmaus (dahkat iežas), sitten sanat järjestyksessä:
// haetaan ensimmäinen, josta löytyy osumia. Välimerkit ja linkit pois. Ennen sanakirjan latautumista
// teksti odottaa (pendingShared).
let pendingShared = null;
// Pitkä hakusana pienemmällä kirjasimella, ettei se katkea kesken sanan (heahpatvuoht/a suurella tekstikoolla,
// käyttäjätesti 2026-11-30). Pienennetään, kunnes pisin sana mahtuu riville; vain hyvin pitkät yhdyssanat rivittyvät.
function fitLemma(retry = true) {
  const h = $("lemma"), title = h.closest(".word-title");
  h.style.fontSize = "";
  title?.classList.remove("lemma-long");
  const longest = h.textContent.split(/\s+/).reduce((a, b) => (b.length > a.length ? b : a), "");
  if (!longest) return;
  if (!h.clientWidth) { if (retry) requestAnimationFrame(() => fitLemma(false)); return; }
  const probe = document.createElement("span");
  probe.textContent = longest;
  probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;font:inherit";
  h.appendChild(probe);
  const cs = getComputedStyle(h);
  // Tila = otsikkorivin (word-head) leveys, ei h1:n oma leveys (se on sisällön levyinen: kaikki sanat näyttivät liian
  // pitkiltä ja painikkeet siirtyivät aina alle)
  const room = () => (h.parentElement || h).clientWidth - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0) - 1;
  const full = parseFloat(cs.fontSize);
  const shrink = (min) => { let size = parseFloat(h.style.fontSize || full); while (probe.offsetWidth > room() && size > min) { size -= 1; h.style.fontSize = size + "px"; } };
  shrink(full * 0.75);
  // Ei mahdu painikkeiden viereen: painikkeet omalle rivilleen, sana koko levyiseksi (kapea puhelin, iso teksti)
  if (probe.offsetWidth > room() && title) { title.classList.add("lemma-long"); h.style.fontSize = ""; shrink(full * 0.55); }
  probe.remove();
}
addEventListener("resize", () => { if (state.word && !$("word").hidden) fitLemma(); });

// Jaetun tekstin reititys (käyttäjä 2026-12-02): 1–3 sanaa haetaan kokonaisena (sana, ilmaus tai sanapari),
// 4 tai enemmän avautuu Lauseeseen (suunta tekstin mukaan), enintään SHARE_MAX_WORDS sanaa (pitkä teksti ei jumita).
const SHARE_MAX_WORDS = 20;
// Jaetun tekstin kieli Lauseelle: saame vai suomi (saamen kirjaimet ratkaisevat, muuten kumpi tunnistaa enemmän sanoja)
function sharedLauseDir(text) {
  if (/[áčđŋšŧž]/i.test(text)) return "sme";
  // Norjan ja englannin käyttöliittymässä oma kieli, ellei saamen jäsennin tunne yli puolta sanoista (yötyö 10.12.)
  if (settings.uiLang !== "fi") {
    const head = text.split(/\s+/).slice(0, 30).join(" ");  // kielen arvaukseen riittää alku (pitkä teksti ei jumita)
    const n = head.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;
    let sme = 0; try { sme = lauseSmeBuild(head, {}).toks.filter((x) => !x.unknown && !x.punct).length; } catch (e) { /* tuntematon */ }
    return sme * 2 > n ? "sme" : "fi";
  }
  let fi = 0, sme = 0;
  try { fi = lauseParse(text).filter((x) => !x.punct && x.known).length; } catch (e) { /* tuntematon */ }
  try { sme = lauseSmeBuild(text, {}).toks.filter((x) => !x.unknown).length; } catch (e) { /* tuntematon */ }
  return sme > fi ? "sme" : fi > sme ? "fi" : lauseDir();
}
function openSharedLause(text) {
  const dir = sharedLauseDir(text), input = $("lause-input");
  if (dir !== lauseDir()) {
    try { localStorage.setItem(lauseKey(lauseDir()), input.value); localStorage.setItem("satni-lause-dir", dir); } catch (e) { /* yksityinen tila */ }
    lause.dir = dir;
  }
  input.value = text.slice(0, lauseMax());
  input.dataset.dir = dir;
  lause.carried = $("search").value.trim();  // hakukentän vanha teksti ei korvaa jaettua
  lause.tokens = [];
  openLause();
}
function openShared(text) {
  // Linkki saa olla pitkä (500 sanan lista ~5 kt; turvatesti 10.12.: 4 000 merkin raja katkaisi sen); sanahakuun vain alku
  text = String(text).slice(0, 300000);
  // Jaettu listalinkki tai .satni-tiedoston sisältö (Android: Jaa -> Sátni FST): lista eikä sanahaku
  const lk = text.match(/#\/(lista|sanasto|harjoittele|peli)\/[A-Za-z0-9._~%-]+/);
  if (lk && typeof omOwnLinkHost === "function" && !omOwnLinkHost(text)) { toast(typeof omT === "function" ? omT("olNotSatni") : ""); return true; }  // vieras isäntä (turvatesti 10.12.)
  if ((lk || /^\s*\{\s*"satni"\s*:\s*"lista"/.test(text)) && window.omRoute) {
    if (!db) { pendingShared = text; return false; }
    while (closeOpenDialog()) { /* jaettu lista edelle */ }
    if (!$("loading").hidden) showOnly("welcome");  // käynnistys jaetulla linkillä: latausnäkymä pois
    if (lk) window.omRoute(lk[0]); else window.omOpenFileText(text);
    return true;
  }
  // Jaetun sanan linkki (Jaa sana: …/app/#/sana/beana[/2]); App Linksin kautta kaikki ne avautuvat sovelluksessa
  // (puhelintesti 14.12.: avasi aloitussivun, koska linkki poistettiin hakutekstistä)
  const sk = text.match(/#\/sana\/([^\s/#?&]+)(?:\/(\d+))?/);
  if (sk && (typeof omOwnLinkHost !== "function" || omOwnLinkHost(text))) {
    if (!db) { pendingShared = text; return false; }
    while (closeOpenDialog()) { /* jaettu sana edelle */ }
    closeDrawer();
    if (typeof sanastoCardHash !== "undefined") sanastoCardHash = null;
    if (closeAllViews()) syncBottomNav();
    const w = safeDecode(sk[1]).slice(0, 200);
    $("search").value = w;
    search(w, Number(sk[2] || 0));
    window.scrollTo(0, 0);
    return true;
  }
  text = text.slice(0, 4000);
  const plain = cleanQuery(text).replace(/https?:\/\/\S+/g, " ").split(/\s+/).filter(Boolean);
  // Sana enintään hakukentän pituinen (maxlength 100; puhelintesti 18.12.: 5 000 merkin jaettu sana jumitti haun 5–23 s)
  const words = plain.map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "").slice(0, 100)).filter(Boolean).slice(0, SHARE_MAX_WORDS);
  if (!words.length) {
    // Pelkkä vieras linkki: kerrotaan, ettei se ole Sátnin linkki (Motorola 18.12.: jako ei tehnyt mitään; Avaa linkki kertoo)
    if (/https?:\/\//i.test(text) && typeof omT === "function") { if (!db) { pendingShared = text; return false; } toast(omT("olNotSatni")); return true; }
    return false;  // välimerkit tai tyhjä: ei haettavaa
  }
  if (!db) { pendingShared = text; return false; }
  // Jaettu teksti näkyviin, vaikka Sanastot, Peli, Lause, Kuva tai asetukset olisivat auki (käyttäjätesti 2026-11-30:
  // haku tehtiin näkymän alle eikä mitään näyttänyt tapahtuvan). Sanastojen paluukorttia ei palauteta historiasta.
  while (closeOpenDialog()) { /* myös päällekkäiset: Kiitos ja Tue, yötesti 2026-12-03 */ }
  closeDrawer();
  if (typeof sanastoCardHash !== "undefined") sanastoCardHash = null;
  if (closeAllViews()) syncBottomNav();
  const lauseOk = words.length > 3 && lauseUiOk() && settings.exp.lause && typeof openLause === "function";
  if (lauseOk) {
    // Välimerkit säilyvät (lauseen rajat). Pituus Lauseen rajan mukaan (oletus 300 merkkiä, asetuksista 2 000; käyttäjä
    // 11.12.: oli 20 sanaa). Pitkä teksti käännetään osissa, joten se ei jumita.
    if (!$("loading").hidden) routeFromHash();  // kylmäkäynnistys: Lauseen alla aloitussivu, ei latausnäkymä
    openSharedLause(plain.join(" "));
    window.scrollTo(0, 0);
    return true;
  }
  const whole = words.slice(0, 3).join(" "), pq = words.length <= 3 && pairQuery(whole);
  const tries = [whole, ...words];
  search(words.length <= 3 && (queryDatabase(whole).length || (pq && pairBuild(pq))) ? whole
    : tries.find((q) => queryDatabase(q).length) || words[0]);
  // Jaettu sana avautuu sivun yläreunasta, ei edellisen sanan vierityskohdasta (käyttäjä 2026-11-29)
  window.scrollTo(0, 0);
  return true;
}

function routeFromHash() {
  stopTts();  // edellisen sanan ääntämys ei jatku uudella sivulla
  const m = location.hash.match(/^#\/sana\/([^/]+)(?:\/(\d+))?/);
  if (m) search(safeDecode(m[1]), Number(m[2] || 0));
  else {
    searchRun++; setSearchBusy(null); showOnly("welcome"); $("search").value = ""; syncSearchClear(); $("did-you-mean").hidden = true;
    // Omien listojen ja valmiiden listojen linkit (omat.js): #/lista/, #/sanasto/, #/harjoittele/, #/peli/
    if (window.omRoute) window.omRoute(location.hash);
  }
}

// Logo ja nimi: takaisin aloitussivulle. Sivua ei ladata uudelleen, koska sanakirja on jo muistissa.
function goHome(e) {
  e.preventDefault();
  closeDrawer();
  hideSuggestions();
  if (location.hash) history.pushState(null, "", location.pathname + location.search);
  routeFromHash();
  window.scrollTo(0, 0);
}

// --- Käynnistys ---

function bindEvents() {
  const input = $("search");
  input.addEventListener("input", syncSearchClear);
  $("search-clear").onclick = () => {
    input.value = "";
    syncSearchClear();
    input.focus();
    updateSuggestions(false);  // tyhjä kenttä: viimeksi haetut ja suosikit
  };
  let searchEscClear = false;
  input.addEventListener("input", () => {
    clearTimeout(suggestTimer);
    clearTimeout(formTimer);
    if (searchEscClear) { searchEscClear = false; if (!input.value) return; }
    suggestTimer = setTimeout(() => updateSuggestions(false), 120);
    // Ei kesken nuolinäppäimillä tehdyn valinnan
    formTimer = setTimeout(() => {
      if (activeSuggestion < 0) updateSuggestions(true);
      else $("suggestions").querySelector(".sugg-loading")?.remove();
    }, FORM_SUGGEST_PAUSE);
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" && moveSuggestion(1)) e.preventDefault();
    else if (e.key === "ArrowUp" && moveSuggestion(-1)) e.preventDefault();
    else if (e.key === "Escape") {
      // Ensimmäinen Esc sulkee avoimen ehdotuslistan ja jättää tekstin; seuraava tyhjentää kentän (selaimen oma) avaamatta
      // viimeksi haettuja (BETA-testi 16.12.: Esc tyhjensi kentän ja avasi viimeksi haetut, vasta toinen Esc sulki)
      if (!$("suggestions").hidden) e.preventDefault(); else searchEscClear = true;
      hideSuggestions();
    }
    else if (e.key === "Enter") {
      e.preventDefault();
      // Keskeneräinen sana ("gir" + Enter, käyttäjä 18.12.): näkyvä ylin täydennys (girji) eikä jäsentimen arvaus
      // (girddáhallat). Vain kun lista näkyy, mitään ei ole valittu nuolilla eikä kirjoitettu ole itse sana.
      const typed = fold(input.value.trim()), top = suggestions[0];
      const completion = activeSuggestion < 0 && !$("suggestions").hidden && top && !top.recent && !top.dym && !top.form && !top.smeForm &&
        typed.length >= 2 && !typed.includes(" ") && fold(top.sme_lemma || "").startsWith(typed) &&
        !suggestions.some((x) => x.sme_lemma && fold(x.sme_lemma) === typed);
      const s = activeSuggestion >= 0 ? suggestions[activeSuggestion] : completion ? top : null;
      if (s) pickSuggestion(s); else search(input.value);
      // Puhelin: näppäimistö pois. Hiiri ja näppäimistö (QoL 3, 11.12.: kohdistus putosi sivun alkuun): sanakortin
      // otsikkoon, jos kortti aukesi, muuten jää hakuun
      // Osumaton haku: kohdistus jää kenttään korjausta varten (QoL 18.12.)
      if (matchMedia("(pointer: fine)").matches) setTimeout(() => { const l = $("lemma"); if (l && l.offsetParent && state.results && state.results.length) l.focus({ preventScroll: true });
        // Ei osumia: teksti valituksi, jolloin uusi sana korvaa sen ja nuolilla voi korjata (käyttäjä 18.12.)
        else if (document.activeElement === input) input.select(); }, 300);
      else input.blur();
    }
  });
  input.addEventListener("blur", () => setTimeout(hideSuggestions, 150));
  // Ensimmäinen napautus valitsee haetun sanan, joten uusi kirjoitus korvaa sen (käyttäjätesti 2026-11-30: "girjigir");
  // toinen napautus siirtää kursorin tavalliseen tapaan
  let selectNext = false;
  input.addEventListener("pointerdown", () => { selectNext = document.activeElement !== input && !!input.value && input.value === state.query; });
  input.addEventListener("focus", () => { if (selectNext) setTimeout(() => input.select(), 0); selectNext = false; });
  // Tyhjän kentän napautus tai nuoli alas: viimeksi haetut ja suosikit (ei automaattisesta kohdistuksesta käynnistyksessä)
  input.addEventListener("click", () => { if (!input.value.trim()) updateSuggestions(false); });
  input.addEventListener("keydown", (e) => { if (e.key === "ArrowDown" && !input.value.trim() && $("suggestions").hidden) { updateSuggestions(false); e.preventDefault(); } });
  $("suggestions").addEventListener("mousedown", (e) => {
    const li = e.target.closest("li[data-i]");  // ei hakurivi
    if (li) { e.preventDefault(); pickSuggestion(suggestions[li.dataset.i]); input.blur(); }
  });
  $("search-btn").onclick = () => search(input.value);
  $("search-busy-cancel").onclick = () => { searchRun++; setSearchBusy(null); };

  $("grade-toggle").checked = settings.showGrade;
  $("grade-toggle").onchange = (e) => {
    settings.showGrade = e.target.checked; saveSettings();
    if (state.word) { renderGradation(); renderTable(); renderRaw(); }
  };
  // Ladattava ääni (Máhtte, Sunná) kysyy paketin latausta; peruttaessa entinen ääni jää (aanipaketit.js)
  const pickVoice = async (name, radio) => {
    const prev = settings.voice;
    if (window.vpPickVoice && !(await window.vpPickVoice(name))) { radio.checked = false; const r = $("voice-list").querySelector(`input[value="${prev}"]`); if (r) r.checked = true; return false; }
    settings.voice = name; saveSettings(); renderSettingsSummary();
    // Paketin lataus piirsi listan uudelleen vanhalla valinnalla (Samsung-testi 16.12.: Biret jäi korostetuksi Máhtten
    // latauksen jälkeen): valinta näkyviin
    const r = $("voice-list").querySelector(`input[value="${CSS.escape(name)}"]`);
    if (r && !r.checked) r.checked = true;
    if (typeof renderVoiceList === "function") renderVoiceList();
    return true;
  };
  $("voice-list").addEventListener("change", (e) => { pickVoice(e.target.value, e.target); });
  // Koko äänisiru valitsee äänen ja soittaa sen näytteen (sovelluksessa oleva lause); kaiutinpainike soittaa vain
  $("voice-list").addEventListener("click", (e) => {
    const b = e.target.closest(".sample-btn");
    if (b) { playVoiceSample(b.dataset.voice, b); return; }
    const row = e.target.closest(".voice-row");
    if (!row) return;
    const radio = row.querySelector("input[type=radio]");
    if (e.target === radio) return;  // label-napautus tuottaa myös radion klikkauksen: käsitellään vain kerran
    // Lataamaton paketti (käyttäjä 18.12.: näyte ja latausikkuna yhtä aikaa): vain latausikkuna; 🔈 soittaa näytteen
    if (row.classList.contains("voice-notdl")) { if (!radio.checked) { radio.checked = true; pickVoice(radio.value, radio); } return; }
    if (!radio.checked) { radio.checked = true; pickVoice(radio.value, radio); }
    const sample = row.querySelector(".sample-btn");
    playVoiceSample(sample.dataset.voice, sample);
  });
  $("drawer-lang").addEventListener("click", (e) => {
    const b = e.target.closest("[data-lang]");
    if (b) setUiLanguage(b.dataset.lang);
  });
  $("skolt-exp").onchange = (e) => {
    if (e.target.dataset.skolt === "on") {
      if (e.target.checked) { e.target.checked = false; openSkoltDialog(); } else setSkolt(false, false);
      return;
    }
    if (e.target.dataset.skolt === "via") setSkolt(true, e.target.checked);
  };
  $("extra-langs").onchange = (e) => {
    if (e.target.dataset.exp) return;  // espanjan konekäännökset: bindExperimental (hyväksyntäikkuna)
    if (e.target.dataset.gamesmn) {  // inarinsaame minipelissä ja sanastoissa (sama kuin Työkalut-sivun kytkin)
      settings.gameSmn = e.target.checked;
      saveSettings();
      if (typeof applyPeliButton === "function") applyPeliButton();
      return;
    }
    const lang = e.target.value;
    settings.extraLangs = e.target.checked ? [...settings.extraLangs, lang] : settings.extraLangs.filter((l) => l !== lang);
    if (lang === "smn" && !e.target.checked && settings.gameSmn) {  // alakohta katoaa inarin mukana: myös asetus pois
      settings.gameSmn = false;
      if (typeof applyPeliButton === "function") applyPeliButton();
    }
    saveSettings();
    renderExtraLangs();  // espanjan konekäännösten alakohta näkyy, kun espanja on valittu
    applyExperimental();
    if (state.results.length) searchAgainKeepingWord();
  };
  $("skolt-ok").onclick = () => {
    $("skolt-dlg").close();
    setSkolt(true, false);  // pohjoissaamen sanakortit omasta alakohdastaan
  };
  $("report-btn").onclick = (e) => { e.preventDefault(); openReport(); };
  $("help-btn").onclick = (e) => { if (e?.isTrusted && performance.now() - helpShownAt < 300) return; openHelp(e); };
  // Ohjeen aikana: napautus selitettävään kohtaan näyttää sen selityksen (ei käytä painiketta); napautus muualle sulkee
  // ohjeen. Vieritys ei ole napautus.
  document.addEventListener("click", (e) => {
    if (!$("help-dlg").open || e.target.closest(".help-panel")) return;
    e.preventDefault(); e.stopPropagation();
    // Tuplanapautus ?-painikkeeseen: toinen napautus ei sulje juuri avattua opasta (yötesti 26.11)
    if (performance.now() - helpOpenedAt < 500) return;
    const i = helpItems.findIndex(([el]) => el.contains(e.target));
    if (i >= 0) showHelpStep(i); else $("help-dlg").close();
  }, true);
  $("help-close-btn").onclick = () => $("help-dlg").close();
  $("help-x").onclick = () => $("help-dlg").close();
  $("help-prev").onclick = () => showHelpStep(helpStep - 1);
  $("help-next").onclick = () => (helpStep >= helpItems.length - 1 ? $("help-dlg").close() : showHelpStep(helpStep + 1));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && $("help-dlg").open) { e.preventDefault(); $("help-dlg").close(); } }, true);
  // Sivu vierii ohjeen alla (kaikki osat eivät mahdu kerralla näkyviin): renkaat seuraavat vieritystä ja koon muutosta
  let helpRaf = 0;
  const followHelp = () => { if ($("help-dlg").open && !helpRaf) helpRaf = requestAnimationFrame(() => { helpRaf = 0; placeHelpMarks(); }); };
  addEventListener("scroll", followHelp, { passive: true });
  addEventListener("resize", followHelp);
  $("notrans-btn").onclick = (e) => {
    e.preventDefault();
    openReport();
    $("report-dlg").querySelector('input[value="missing"]').checked = true;
  };
  $("report-cancel").onclick = () => $("report-dlg").close();
  $("missing-btn").onclick = (e) => { e.preventDefault(); openMissingReport(); };
  // Puuttuvan sanan tila vain sille avaukselle (muut lomakkeen avaajat eivät tunne sitä)
  $("report-dlg").addEventListener("close", () => $("report-dlg").classList.remove("missing-mode"));
  $("report-send").onclick = sendReport;
  // Kielivalinta koskee vain käännösvirhettä: valinnan muutos valitsee sen
  $("report-lang").onchange = () => { $("report-dlg").querySelector('input[value="trans"]').checked = true; };
  $("skolt-cancel").onclick = () => $("skolt-dlg").close();
  bindSettings();
  bindBottomNav();

  $("tabs").onclick = (e) => { if (e.target.dataset.tab) setTab(e.target.dataset.tab); };
  $("extra-translations").addEventListener("click", (e) => {
    const b = e.target.closest(".xl-tag");
    if (b) toast(b.dataset.note);
  });
  $("principal").onclick = () => { if (!$("grade-tab").hidden) { setTab("grade"); $("tabs").scrollIntoView({ block: "start", behavior: "smooth" }); } };
  $("grad-sum").onclick = () => { setTab("grade"); $("tabs").scrollIntoView({ block: "start", behavior: "smooth" }); };
  // Verkkoversio: omistusliitemuotojen lataus pyynnöstä, sitten sama haku uudelleen
  $("px-offer-btn").onclick = async () => {
    const b = $("px-offer-btn"), q0 = state.query;
    b.disabled = true; b.textContent = t("pxLoading");
    const d = await loadPx();
    b.disabled = false; b.textContent = t("pxOffer");
    if (d) { $("px-offer").hidden = true; if (state.query === q0) search(q0, state.index || 0, false); } else toast(t("pxLoadFailed"));
  };
  // Lisää ›: Merkitykset-välilehti ja välilehtirivi ruudun yläreunaan (käyttäjä 2026-11-29), kuten Sanaperhe
  $("more-meanings").onclick = (e) => { e.preventDefault(); setTab("meanings"); $("tabs").scrollIntoView({ block: "start", behavior: "smooth" }); };
  // Hakusanan napautus kopioi sen (käyttäjä 2026-11-29); Android 13+ näyttää kopioidun tekstin itse
  const copyLemma = async () => {
    const w = $("lemma").dataset.copy;
    if (!w || $("lemma").closest("[hidden]")) return;
    await copyText(w);
    // Pieni "✓ Kopioitu" -kupla sanan yläpuolelle ja sanan pehmeä korostus (käyttäjä 2026-11-29: ystävällisempi
    // kuin pelkkä välähdys); ilmoitusta ei tarvita, kupla kertoo saman (Android 13+ näyttää lisäksi omansa)
    const L = $("lemma");
    L.classList.remove("copied"); void L.offsetWidth; L.classList.add("copied");
    let b = $("copy-bubble");
    if (!b) {
      b = Object.assign(document.createElement("span"), { id: "copy-bubble", className: "copy-bubble" });
      b.setAttribute("role", "status");
      L.parentNode.insertBefore(b, L.nextSibling);
    }
    b.textContent = "✓ " + t("sentCopied");
    b.style.left = `${L.offsetLeft + Math.min(L.offsetWidth, 260) / 2}px`;
    b.classList.remove("show"); void b.offsetWidth; b.classList.add("show");
    clearTimeout(copyLemma.timer);
    copyLemma.timer = setTimeout(() => { b.classList.remove("show"); L.classList.remove("copied"); }, 1400);
  };
  $("lemma").onclick = copyLemma;
  $("lemma").onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); copyLemma(); } };
  $("fam-foot").onclick = (e) => { e.preventDefault(); setTab("family"); $("tabs").scrollIntoView({ block: "start", behavior: "smooth" }); };
  // Tuplanapautus "Näytä kaikki" -painikkeeseen: toinen napautus osui riviin, joka liukui painikkeen paikalle, ja avasi
  // satunnaisen sanan (yötesti 2026-11-25). Rivilinkit eivät toimi hetkeen laajennuksen jälkeen.
  let famExpandAt = 0;
  $("panel-family").onclick = (e) => {
    if (e.target.closest(".fam-row, .fam-parts a") && Date.now() - famExpandAt < 600) { e.preventDefault(); return; }
    const b = e.target.closest(".fam-more");
    if (!b) return;
    famExpandAt = Date.now();
    state.familyOpen.add(b.dataset.fam);
    renderFamily();
  };
  $("speak-btn").onclick = () => speak(!$("pair-card").hidden && state.pairSay ? state.pairSay : shownLemma(state.word), $("speak-btn"));
  $("fav-btn").onclick = toggleFavourite;
  $("share-word-btn").onclick = shareWord;
  bindFormPop();
  // Tietoa: Asetukset → Tietoa sovelluksesta ja valikon tekijärivi (valikon oma Tietoa-rivi poistettu 2026-11-15)
  $("author-btn").onclick = () => $("about").showModal();
  $("support-btn").onclick = () => { if (typeof puuOpenLabel === "function") puuOpenLabel(); $("support-dlg").showModal(); kiitosHint(); };
  if ($("kiitos-open")) $("kiitos-open").onclick = openKiitos;
  $("support-feedback").onclick = () => { $("support-dlg").close(); $("feedback-dlg").showModal(); };
  $("feedback-copy").onclick = async () => { await copyText("satni@somby.fi"); toast(t("copied", "satni@somby.fi"), 1800); };
  for (const a of document.querySelectorAll(".home-link")) a.onclick = goHome;
  $("licenses-btn").onclick = showLicenses;
  $("did-you-mean").onclick = (e) => { const b = e.target.closest("[data-q]"); if (b) search(b.dataset.q); };
  $("lic-select").onchange = (e) => showLicenseFile(e.target.value);
  $("sidebar-toggle").onclick = () => {
    // Avattaessa lista lyhyenä ja käännökset ajan tasalla (sanakirja on voinut latautua valikon piirtämisen jälkeen)
    if (document.body.classList.toggle("sidebar-open")) { historyExpanded = false; renderSidebar(); }
  };
  document.querySelector(".menu-tabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-mtab]");
    if (b && b.dataset.mtab !== menuTab) { menuTab = b.dataset.mtab; renderSidebar(); }
  });
  // Puhelimessa alhaalta nousevan valikon voi vetää alas kiinni (kahva, välilehdet tai lista, kun se on alussa)
  {
    const sb = $("sidebar"), sheet = window.matchMedia("(max-width: 700px)");
    let drag = null;
    const start = (e) => {
      drag = null;
      if (!sheet.matches || !drawerOpen() || e.touches.length !== 1) return;
      // Kahva piirtyy paneelin yläreunaan, ja sen kohdalla kosketus osui usein taustaan: veto voi alkaa myös
      // enintään 48 px paneelin yläpuolelta (käyttäjä 04.12.: alas vetäminen ei toiminut)
      if (e.currentTarget !== sb && e.touches[0].clientY < sb.getBoundingClientRect().top - 48) return;
      const list = e.target.closest(".word-list");
      if ((list && list.scrollTop > 0) || sb.scrollTop > 0) return;  // lista (matalassa näkymässä koko valikko) vierii ensin alkuun
      drag = { y: e.touches[0].clientY, t: Date.now(), dy: 0, on: false };
    };
    sb.addEventListener("touchstart", start, { passive: true });
    $("drawer-scrim").addEventListener("touchstart", start, { passive: true });
    const move = (e) => {
      if (!drag) return;
      drag.dy = e.touches[0].clientY - drag.y;
      if (!drag.on && drag.dy < -8) { drag = null; return; }  // ylöspäin: tavallinen vieritys
      if (!drag.on && drag.dy > 8) {
        drag.on = true;
        sb.style.transition = "none";
        $("history").dispatchEvent(new PointerEvent("pointercancel", { bubbles: true }));  // ei pitkän painalluksen poistoa kesken vedon
      }
      if (drag.on) { if (e.cancelable) e.preventDefault(); sb.style.transform = `translateY(${Math.max(0, drag.dy)}px)`; }
    };
    sb.addEventListener("touchmove", move, { passive: false });
    $("drawer-scrim").addEventListener("touchmove", move, { passive: false });
    const end = () => {
      if (!drag) return;
      const d = drag;
      drag = null;
      if (!d.on) return;
      sb.style.transition = "";
      sb.style.transform = "";
      // Riittävän pitkä tai nopea veto sulkee, muuten paneeli palaa paikalleen
      // Veto ei tuota click-tapahtumaa (touchmove estetty), joten valikon historiamerkintä poistetaan tässä; muuten
      // seuraava Takaisin verkkoversiossa ei tekisi näkyvää (yötesti 2026-11-16)
      if (d.dy > 90 || (d.dy > 30 && d.dy / Math.max(1, Date.now() - d.t) > 0.5)) { closeDrawer(); overlayClosed(); }
    };
    sb.addEventListener("touchend", end);
    sb.addEventListener("touchcancel", end);
    $("drawer-scrim").addEventListener("touchend", end);
    $("drawer-scrim").addEventListener("touchcancel", end);
  }
  $("drawer-scrim").onclick = closeDrawer;
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open]") && closeDrawer()) e.preventDefault();
  });
  $("sidebar").addEventListener("click", (e) => { if (e.target.closest("a")) document.body.classList.remove("sidebar-open"); });
  // Saamenkieliset sanat: lang="se" ja translate="no", jottei selaimen automaattinen käännös (Chrome, Edge, Safari)
  // käännä saamen sanoja suomen tai norjan mukana (käyttöliittymä saa yhä kääntyä). Merkitään keskitetysti valitsimilla,
  // myös myöhemmin piirretty sisältö (MutationObserver), ettei jokaista mallia tarvitse muistaa erikseen.
  const SAMI_SEL = '#lemma, #lause-sme, #sme-def, #welcome-title, #today, .r-lemma, .form, .sme, .sw, .b-word, .lcard-lemma, ' +
    '.lc-sme, .lc-base, .cv-sme, .wl-w, #lause-pop b, #suggestions li > b, .sugg-form, #examples button:not(.random), .st-prev, [lang="se"], [lang="smn"]';
  const markSami = (root) => {
    for (const el of [...(root.matches(SAMI_SEL) ? [root] : []), ...root.querySelectorAll(SAMI_SEL)]) {
      // Sanastojen inarinsaamen tila: sanat inariksi, ei pohjoissaameksi (kielitesti 12.12.: vielgâd ym. olivat lang="se")
      if (el.getAttribute("translate") !== "no") {
        el.setAttribute("translate", "no");
        // Inarin sisältö (Muitten kortit ym., kielitesti 12.12.): elementti, jonka sisällä tai ympärillä on jo lang="smn", on inaria
        if (!el.lang) el.lang = (el.querySelector('[lang="smn"]') || el.parentElement?.closest('[lang="smn"]')) ||
          (el.closest("#sanasto-view") && typeof sanastoSami === "function" && sanastoSami() === "smn") ? "smn" : "se";
      }
    }
  };
  markSami(document.body);
  new MutationObserver((list) => {
    for (const m of list) for (const n of m.addedNodes) if (n.nodeType === 1) markSami(n);
  }).observe(document.body, { childList: true, subtree: true });
  // Suljettu valikko on vain siirretty näytön ulkopuolelle: inert pois ruudunlukijalta ja Tab-järjestyksestä (päivätesti 2026-11-14)
  // Avoimen valikon ajaksi pääsisältö inert (ruudunlukija ja Tab eivät eksy taustan taakse) ja valikon avaavilla
  // painikkeilla aria-expanded (yötesti 2026-11-17)
  // Näppäimistöllä: avattaessa kohdistus valikkoon, suljettaessa takaisin avanneeseen painikkeeseen (AppImage-testi 18.12.:
  // kohdistus jäi välilehteen ja Escin jälkeen BODYyn)
  let drawerWas = false, drawerOpener = null;
  const syncDrawer = () => {
    const open = document.body.classList.contains("sidebar-open");
    $("sidebar").inert = !open;
    $("main").inert = open;
    if (open && !drawerWas) {
      drawerOpener = document.activeElement;
      const sb = $("sidebar");
      if (!sb.contains(document.activeElement)) { sb.tabIndex = -1; sb.focus({ preventScroll: true }); }
    } else if (!open && drawerWas) {
      const a = document.activeElement, o = drawerOpener;
      drawerOpener = null;
      if ((!a || a === document.body || $("sidebar").contains(a)) && o && o.isConnected && o.getClientRects().length && !o.closest("[inert]")) o.focus({ preventScroll: true });
    }
    drawerWas = open;
    for (const b of [$("sidebar-toggle"), document.querySelector('#bottom-nav [data-nav="more"]')]) {
      if (b) { b.setAttribute("aria-expanded", String(open)); b.setAttribute("aria-controls", "sidebar"); }
    }
  };
  new MutationObserver(syncDrawer).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  syncDrawer();
  $("clear-history").onclick = () => $("clear-history-dlg").showModal();
  $("history-clear-menu").onclick = () => $("clear-history-dlg").showModal();
  // Historian sanan pitkä painallus poistaa sen (ilmoitus kertoo); tavallinen napautus avaa sanan kuten ennen
  let histPress = null, histLong = false;
  const histCancel = () => { clearTimeout(histPress); histPress = null; $("history").querySelector(".pressing")?.classList.remove("pressing"); };
  $("history").addEventListener("pointerdown", (e) => {
    const a = e.target.closest("li a");
    histLong = false;
    if (!a) return;
    a.classList.add("pressing");
    histPress = setTimeout(() => histRemove(a), 600);
  });
  const histRemove = (a) => {
    if (histLong) return;
    histLong = true;
    const w = safeDecode(a.getAttribute("href").replace("#/sana/", ""));
    settings.history = settings.history.filter((x) => x !== w);
    saveSettings();
    renderSidebar();
    toast(t("historyRemoved", w), 2500);
  };
  for (const ev of ["pointerup", "pointerleave", "pointercancel"]) $("history").addEventListener(ev, histCancel);
  $("history").addEventListener("click", (e) => { if (histLong) { e.preventDefault(); e.stopPropagation(); histLong = false; } }, true);
  // Androidin WebView peruu osoitinpainalluksen linkin omalla pitkällä painalluksella (puhelintesti 14.12.): sen
  // contextmenu-tapahtuma poistaa sanan samoin
  $("history").addEventListener("contextmenu", (e) => {
    const a = e.target.closest("li a");
    if (!a) return;
    e.preventDefault();
    if (e.pointerType !== "mouse" && (IS_ANDROID || e.pointerType === "touch")) { clearTimeout(histPress); histRemove(a); }
  });
  $("clear-history-cancel").onclick = () => $("clear-history-dlg").close();
  $("no-mail-cancel").onclick = () => $("no-mail-dlg").close();
  // Sanaparin sirut ja yhden sanan muoto avaavat sanan oman kortin; Takaisin palaa sanapariin (historia)
  $("pair-card").addEventListener("click", (e) => {
    const b = e.target.closest("[data-pair-word]");
    if (b) { e.stopPropagation(); search(b.dataset.pairWord); window.scrollTo(0, 0); return; }
    // Toinen merkitys (diibmu: kello): pari käännetään uudelleen sillä
    const sw = e.target.closest("[data-pair-swap]");
    // Napautussuoja (kuten näkymän vaihdossa): tuplanapautuksen toinen kosketus osui juuri avautuneeseen merkitykseen ja
    // valitsi sen (puhelintesti 1.12.: kello valittui itsestään); valinnan jälkeen sama sirun kohdalla
    if (sw) { e.stopPropagation(); pairChoice.open[sw.dataset.pairSwap] = true; renderPairCard(state.query); tapGuard(); return; }
    const a = e.target.closest("[data-pair-opt], [data-pair-id]");
    if (a) {
      e.stopPropagation();
      pairChoice.c[a.dataset.pairKey] = a.dataset.pairId != null ? { id: +a.dataset.pairId } : { choice: +a.dataset.pairOpt };
      delete pairChoice.open[a.dataset.pairKey]; renderPairCard(state.query); tapGuard(); return;
    }
    if (e.target.closest("#pair-lause")) openLause();
  });
  $("no-mail-copy-to").onclick = async () => { await copyText(noMailTo); toast(t("mailAddrCopied")); };
  $("no-mail-send").onclick = () => {
    if (!mailMsg) return;
    const a = document.createElement("a");
    const m = mailMsg.mail || mailMsg;
    a.href = `mailto:${noMailTo}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.body)}`;
    a.click();
    if (mailMsg.mail) { const f = mailMsg.mail.onDone; mailMsg.mail = null; mailMsg.onDone = null; f(); } else mailDone();
    // Androidissa sähköpostisovellus avautuu päälle; jos sitä ei ole, noMailApp avaa ikkunan uudelleen. Muualla ikkuna
    // jää auki, jos ohjelma ei avautunut (verkkoposti).
    if (IS_ANDROID) $("no-mail-dlg").close();
  };
  // close-tapahtuma tulee myöhässä: jos ikkuna avattiin jo uudelleen (Android: sähköpostisovellusta ei löytynyt ->
  // noMailApp, tai uusi viesti heti perään), viesti ei saa kadota, muuten kopiointi ei merkitse sanoja lähetetyiksi
  // (Motorola-testi 1.12.: 2/5 ajoa)
  $("no-mail-dlg").addEventListener("close", () => { if (!$("no-mail-dlg").open) mailMsg = null; });
  $("no-mail-copy").onclick = async () => {
    await copyText(noMailText);
    mailDone();
    $("no-mail-dlg").close();
    toast(t("noMailCopied"));
  };
  $("clear-history-ok").onclick = () => {
    $("clear-history-dlg").close();
    settings.history = [];
    saveSettings();
    renderSidebar();
  };
  $("history-more").onclick = () => { historyExpanded = true; renderSidebar(); };
  window.addEventListener("popstate", onPopState);
  // Kerrosten historiamerkinnät käyttäjän eleiden jälkeen (napautus, näppäin) ja ikkunan sulkeuduttua
  for (const ev of ["click", "keyup"]) document.addEventListener(ev, queueOverlaySync, true);
  document.addEventListener("close", queueOverlaySync, true);
  window.addEventListener("hashchange", routeFromHash);
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === "f" && db) { e.preventDefault(); input.focus(); input.select(); }
  });
}

async function main() {
  if (!Object.keys(UI_LANGUAGES).includes(settings.uiLang)) settings.uiLang = "fi";
  // Käännökset käyttöliittymän kielellä. Aiemmin käännöskieleksi valittu muu kieli (englanti, inarin-, luulajan-
  // tai eteläsaame) siirtyy Muut kielet -asetukseen, jolloin sen käännökset näkyvät edelleen sanakortissa.
  if (settings.experimental) {  // 0.8.1 ja aiemmat: yksi yhteinen kytkin = kuvasta haku
    settings.exp = { ...settings.exp, ocr: true };
    delete settings.experimental;
  }
  if (settings.exp && "sms" in settings.exp) {  // 0.9.3 ja aiemmat: kokeellinen koltansaame = molemmat reitit
    if (settings.exp.sms) { settings.skolt = true; settings.skoltViaSme = true; }
    const { sms, ...rest } = settings.exp;
    settings.exp = rest;
  }
  settings.extraLangs = (settings.extraLangs || []).filter((l) => LANGUAGES[l]);
  if (LANGUAGES[settings.lang] && !LANGUAGES[settings.lang].main && settings.uiLang !== "en" && !settings.extraLangs.includes(settings.lang)) {
    settings.extraLangs.push(settings.lang);
  }
  settings.lang = UI_LANGUAGES[settings.uiLang].translationLang;
  // Vanhemmissa versioissa valittavana oli muitakin värejä; ne vaihtuvat siniseen
  if (!OCR_COLORS.includes(settings.ocrColor)) settings.ocrColor = "#2563eb";
  applyTheme();
  const ex = $("examples");
  for (const w of EXAMPLE_WORDS) {
    const b = document.createElement("button");
    b.textContent = w;
    b.onclick = () => search(w);
    ex.appendChild(b);
  }
  const rnd = document.createElement("button");
  rnd.className = "random";
  rnd.id = "random-btn";
  rnd.onclick = () => {
    // Ei samaa sanaa uudelleen saman istunnon aikana (viimeiset 300; käyttäjä 06.12.)
    const seen = (window.__rndSeen ||= []);
    let r = null;
    for (let k = 0; k < 8 && (!r || seen.includes(r.sme_lemma)); k++)
      r = all(`SELECT sme_lemma FROM dictionary WHERE pos IN ('N','V','A') AND gradation IS NOT NULL
                   AND ${LANGUAGES[settings.lang].col} != '' AND (subtype IS NULL OR subtype = '') ORDER BY RANDOM() LIMIT 1`)[0];
    if (r) { seen.push(r.sme_lemma); if (seen.length > 300) seen.shift(); search(r.sme_lemma); }
  };
  ex.appendChild(rnd);
  const channelNotice = applyChannelDefaults() || (channelTag(window.SATNI_VERSION) === "BETA" && channelNoticePending());
  applyStaticTexts();
  bindEvents();
  bindExperimental();
  bindOcr();
  renderSidebar();
  if (FIRST_RUN) showFirstRun();
  if (channelNotice) {  // BETA: kerran ilmoitus päälle kytketyistä; ensikäynnistyksellä kielen valinnan jälkeen
    // Viive: jaetun linkin ikkuna ehtii auki ensin, ja ilmoitus odottaa sen sulkemista
    if ($("first-run").open) $("first-run").addEventListener("close", () => setTimeout(showChannelNotice, 1200), { once: true });
    else setTimeout(showChannelNotice, 1200);
  }

  // Service worker vain verkkosivuna (PWA); työpöytä- ja Android-sovellus lukevat tiedostot omasta paketistaan
  if ("serviceWorker" in navigator && location.protocol.startsWith("http") && !IS_ANDROID) {
    navigator.serviceWorker.register("sw.js").catch((e) => {
      console.warn("Service worker:", e);
      // Ei offline-tallennusta (yksityinen ikkuna, estetty selain): loput sanamuodot -kortti pois, koska lataus ei
      // voisi onnistua (käyttäjä 10.12.)
      swFailed = true;
      if ($("home-box") && typeof renderHome === "function" && !location.hash) renderHome();
    });
  }

  pendingShared = new URLSearchParams(location.search).get("text");
  if (pendingShared) history.replaceState(null, "", location.pathname);

  try {
    showOnly("loading");
    db = (await openNativeDatabase()) || await loadDatabaseWithRetry();
  } catch (e) {
    $("loading-text").textContent = e.stalled ? t("loadStalled") : t("loadFailedLong", e.message);
    // Verkkosivu (käyttäjä 10.12.): Yritä uudelleen hakee uusimman sovelluksen ja sanakirjan (sw.js päivitys) ja lataa
    // sivun uudelleen; ennen tätä vain viesti jäi näkyviin
    if (!IS_ANDROID && !IS_DESKTOP && !$("load-retry")) {
      const p = document.createElement("p"); p.className = "load-retry";
      p.innerHTML = `<button type="button" class="chip-btn primary" id="load-retry">${esc(t("loadRetryBtn"))}</button><span class="muted small">${esc(t("loadRetryNote"))}</span>`;
      $("loading").appendChild(p);
      $("load-retry").onclick = async () => {
        $("load-retry").disabled = true;
        try { const r = await navigator.serviceWorker?.getRegistration?.(); await r?.update(); } catch (err) { /* ei verkkoa */ }
        location.reload();
      };
    }
    return;
  }
  // Äänet välimuistiin vasta, kun sanakirja on auki (sw.js: "sync-audio"); uusi versio pyytää uudelleen
  if ("serviceWorker" in navigator && location.protocol.startsWith("http") && !IS_ANDROID) {
    // Ei mobiiliyhteydellä eikä datansäästössä (QoL 3, 11.12.: ~8 400 äänitiedostoa haettiin myös mobiilidatalla),
    // kuten taivutusmuotojen lataus (pxAutoStart); äänet tulevat silloin vasta soitettaessa
    const syncAudio = () => setTimeout(() => { const c = navigator.connection; if (c && (c.saveData || c.type === "cellular")) return;
      navigator.serviceWorker.ready.then((r) => r.active?.postMessage("sync-audio")).catch(() => {}); }, 5000);
    syncAudio();
    navigator.serviceWorker.addEventListener("controllerchange", syncAudio);
  }
  $("search").disabled = false;
  $("search-btn").disabled = false;
  $("ocr-btn").disabled = false;
  syncMinorDbs();
  window.dispatchEvent(new Event("satni-db-ready"));
  // Valmiit sanastot hakemistoksi (listIndexRows): ladataan hetken päästä, ettei aloitus hidastu
  setTimeout(() => { try { if (typeof loadSanastot === "function") loadSanastot().catch(() => {}); } catch (e) { /* myöhemmin */ } }, 3000);  // omat listat: sanojen haku sanakirjasta (omat.js)
  // Jaettu teksti ilman sanoja (esim. pelkkä linkki): aloitussivu, ettei latausnäkymä jää näkyviin
  if (!(pendingShared && openShared(pendingShared))) routeFromHash();
  if (!location.hash) $("search").focus();
  showMenuTip();
  if (typeof puuMigrate === "function") setTimeout(puuMigrate, 1000);
  setTimeout(typoPreload, 4000);  // kirjoitusvirhe-ehdotusten sanalistat taustalla
  // Omistusliitemuodot taustalla (Android natiivisti, työpöydällä sql.js); verkossa vasta tarvittaessa (pxRetry)
  if (IS_ANDROID || IS_DESKTOP) setTimeout(() => loadPx().then((d) => d && pxRefresh()), 1500);
  else pxWebCheck().then(() => { if (typeof renderHome === "function" && !location.hash) renderHome(); pxAutoStart(); });
}
// Verkkosivu: loput sanamuodot (33 Mt) taustalla sanakirjan jälkeen (käyttäjä 10.12.), myös päivityksen jälkeen, kun
// datavälimuisti vaihtui. Ei datansäästötilassa: silloin aloitussivun kortti tarjoaa latausta kuten ennen.
// Asetuksissa kytkin (pxAuto).
function pxAutoStart() {
  if (IS_ANDROID || IS_DESKTOP || pxWebCached || swFailed || !navigator.serviceWorker || !settings.pxAuto || typeof homePxRun !== "function") return;
  // Myös mobiiliverkossa (käyttäjä 12.12.); vain selaimen datansäästötila estää (kytkin pois säästää dataa)
  if (navigator.connection?.saveData) return;
  setTimeout(() => { if (!pxWebCached && settings.pxAuto) homePxRun(null, true); }, 1500);
}
// Px-tiedosto avautui: auki oleva haku tai sanakortti uudelleen, jos se voi nyt löytää tai näyttää enemmän
function pxRefresh() {
  if (!state.query || !location.hash.startsWith("#/sana/")) return;
  if (!state.results.length || state.word) search(state.phrase || state.query, state.index || 0, false);
}

// --- Näppäimistökäyttö koko näytön näkymissä (minipeli, sanastot, lausekääntäjä) ---
// Avoimen näkymän alla oleva sivu on inert (Tab ei kulje näkymättömien painikkeiden kautta). Näppäimistöllä
// käytettäessä fokus siirtyy avattuun näkymään, pysyy siinä uudelleenpiirron jälkeen (sama painike tai näkymän
// pääpainike) ja palaa suljettaessa avanneeseen painikkeeseen. Kosketus- ja hiirikäytössä fokusta ei siirretä.
function bindViewFocus() {
  const views = ["peli-view", "sanasto-view", "lause-view", "settings-view", "puu-view", "kielioppi-view", "ohje-view"].map($).filter(Boolean);
  const shell = [".topbar", ".searchbar", ".layout"].map((s) => document.querySelector(s)).filter(Boolean);
  let kbd = false, opener = null, lastKey = null, autoFocused = null;
  document.addEventListener("keydown", (e) => { if (["Tab", "Enter", " ", "Escape", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) kbd = true; }, true);
  document.addEventListener("pointerdown", () => { kbd = false; }, true);
  // Viimeksi painettu painike tunnistetaan data-attribuuteista, jotta sama painike löytyy uudelleenpiirron jälkeen
  document.addEventListener("click", (e) => {
    const b = e.target.closest?.("button, [tabindex]");
    if (!b || !views.some((v) => v.contains(b))) return;
    const attrs = ["data-act", "data-mode", "data-list", "data-style", "data-sami"].filter((a) => b.hasAttribute(a));
    lastKey = attrs.length ? attrs.map((a) => `[${a}="${CSS.escape(b.getAttribute(a))}"]`).join("") : null;
  }, true);
  const visible = (el) => el && !el.disabled && !el.hidden && el.getClientRects().length > 0;
  const FOCUSABLE = "input:not([disabled]), textarea, .peli-primary, .peli-opt, button, [tabindex='0']";
  const focusIn = (view) => {
    const a = document.activeElement;
    if (view.contains(a) && a !== view && a !== autoFocused) return;
    // Harjoitus peittää Sanastot: kohdistus harjoitukseen, ei sen alle jäävään hakukenttään (Windows-testi 18.12.)
    const harj = view.querySelector("#harj");
    const body = harj && visible(harj) ? harj : view.querySelector(".peli-body, .sanasto-body, .lause-view");
    const remembered = lastKey && view.querySelector(lastKey);
    let target = visible(remembered) ? remembered : null;
    // Näkymän sisältö ensin (kirjoituskenttä, pääpainike, vastausvaihtoehto, muu painike), sitten otsikkorivi
    for (const sel of FOCUSABLE.split(", ")) {
      if (target) break;
      target = [...(body ? body.querySelectorAll(sel) : [])].find((el) => visible(el) && !el.closest(".sanasto-head, .lause-head"));
    }
    autoFocused = null;
    if (!target) target = autoFocused = [...view.querySelectorAll("button")].find(visible);
    if (target) target.focus({ preventScroll: false });
  };
  const sync = () => {
    const open = views.filter((v) => !v.hidden);
    for (const el of shell) el.inert = open.length > 0;
    document.documentElement.classList.toggle("view-open", open.length > 0);
    if (!open.length) {
      if (kbd && opener && opener.isConnected && visible(opener)) opener.focus();
      opener = null;
    }
  };
  for (const v of views) {
    new MutationObserver(() => {
      if (!v.hidden) {
        if (!opener && !views.some((o) => o !== v && !o.hidden)) opener = document.activeElement;
        lastKey = null;
        if (kbd) requestAnimationFrame(() => focusIn(v));
      }
      sync();
    }).observe(v, { attributes: true, attributeFilter: ["hidden"] });
    // Sisällön uudelleenpiirto (innerHTML) pudottaa fokuksen <body>:lle: palautetaan se näkymään
    const body = v.querySelector(".peli-body, .sanasto-body, .lause-chips");
    if (body) new MutationObserver(() => {
      const a = document.activeElement;
      if (kbd && !v.hidden && (!v.contains(a) || a === autoFocused)) requestAnimationFrame(() => focusIn(v));
    }).observe(body, { childList: true });
  }
}
bindViewFocus();

// Aloitussivu piirretään vasta, kun kaikki sivun skriptit (lauseet.js … kielioppi.js) ovat latautuneet. Androidissa
// sanakirja on valmis heti (natiivi SQLite), ja main() ehti piirtää sivun ennen niitä: niiden lisäykset puuttuivat
// (Auta käännöksissä -painike, yötesti 04.12.). Selaimessa sql.js latautuu hitaammin, joten järjestys oli jo tämä.
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => main(), { once: true });
else main();

// --- Saamen kirjainrivi hakukentän alla (QoL 11.12.; asetus Työkaluissa, oletuksena pois) ---
// Napautus lisää kirjaimen kohdistettuun tekstikenttään (tai hakuun); Vaihto-näppäin pohjassa = iso kirjain
const LETTER_ROW = ["á", "č", "đ", "ŋ", "š", "ŧ", "ž"];
let letterRowTarget = null;
// Rivi siirtyy kohdistetun kentän alle (QoL2 11.12.: hakuehdotukset peittivät rivin, Lause-näkymä ja Lisää sanoja
// -ikkuna eivät näyttäneet sitä): haussa hakulaatikon sisään ennen ehdotuksia, jolloin ehdotukset avautuvat rivin alle
const LR_EL = $("letter-row");
function letterRowHome() { const box = $("search")?.closest(".search-box"); if (LR_EL && box) box.insertBefore(LR_EL, $("suggestions")); letterRowSize(); }
// Hakukentän korkeus ×-painikkeen keskitykseen (kirjainrivi kasvattaa laatikkoa)
function letterRowSize() { const box = $("search")?.closest(".search-box"); if (box) box.style.setProperty("--sh", ($("search").offsetHeight || 42) + "px"); }
addEventListener("resize", () => letterRowSize());
// Lause-näkymän sulkeutuessa rivi takaisin hakukentän alle (puhelintesti 11.12.: jäi Lauseeseen)
if ($("lause-view")) new MutationObserver(() => { if ($("lause-view").hidden && LR_EL && !LR_EL.closest(".search-box")) letterRowHome(); }).observe($("lause-view"), { attributes: true, attributeFilter: ["hidden"] });
document.addEventListener("focusin", (e) => {
  const el = e.target;
  if (!el.matches?.("input[type=search], input[type=text], textarea") || el.closest(".peli-view, #peli-view")) return;
  letterRowTarget = el;
  if (!LR_EL || !settings.letterRow) return;
  if (el.id === "search") letterRowHome();
  else if (el.id === "lause-input") el.closest(".lause-input-wrap").after(LR_EL);
  else if (el.classList.contains("om-q")) {
    el.after(LR_EL);
    const dlg = el.closest("dialog");
    if (dlg && !dlg.dataset.lrBound) { dlg.dataset.lrBound = "1"; dlg.addEventListener("close", letterRowHome); }
  }
});
function applyLetterRow() {
  const row = LR_EL;
  if (!row) return;
  if (!row.children.length) row.innerHTML = LETTER_ROW.map((c) => `<button type="button" class="chip-btn lr-key" data-ch="${c}" lang="se">${c}</button>`).join("");
  row.hidden = !settings.letterRow;
  letterRowSize();
  if ($("letterrow-toggle")) $("letterrow-toggle").checked = !!settings.letterRow;
  if ($("beta-upd-toggle")) $("beta-upd-toggle").checked = !!settings.betaUpd;
}
(() => {
  const row = LR_EL;
  if (!row) return;
  letterRowHome();
  row.addEventListener("pointerdown", (e) => { if (e.target.closest(".lr-key")) e.preventDefault(); });  // kohdistus pysyy kentässä
  row.addEventListener("click", (e) => {
    const b = e.target.closest(".lr-key");
    if (!b) return;
    const el = letterRowTarget && document.contains(letterRowTarget) && !letterRowTarget.disabled ? letterRowTarget : $("search");
    const ch = e.shiftKey ? b.dataset.ch.toUpperCase() : b.dataset.ch;
    const a = el.selectionStart ?? el.value.length, z = el.selectionEnd ?? a;
    el.value = el.value.slice(0, a) + ch + el.value.slice(z);
    el.focus();
    try { el.setSelectionRange(a + 1, a + 1); } catch (err) { /* search-tyyppi vanhoissa selaimissa */ }
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  $("letterrow-toggle")?.addEventListener("change", (e) => { settings.letterRow = e.target.checked; saveSettings(); applyLetterRow(); });
  // BETA-sovellus: uuden BETAn tarkistus (aloitus.js betaUpdCheck; oletuksena pois, käyttäjä 12.12.)
  $("beta-upd-toggle")?.addEventListener("change", (e) => { settings.betaUpd = e.target.checked; saveSettings(); if (typeof betaUpdCheck === "function") betaUpdCheck(); });
  applyLetterRow();
})();

// Jaa sana (QoL 11.12.): "beana – koira" ja linkki, joka avaa sanan sovelluksessa tai selaimessa
async function shareWord() {
  const w = state.word;
  if (!w) return;
  const base = typeof omBaseUrl === "function" ? omBaseUrl() : location.origin + location.pathname;
  const tr = splitList(w[LANGUAGES[settings.lang].col])[0] || "";
  const text = `${w.sme_lemma}${tr ? " – " + tr : ""}\n${base}#/sana/${encodeURIComponent(w.sme_lemma)}`;
  if (typeof omSendText === "function" && omSendText(text)) return;
  await copyText(text);
  toast(t("copiedT"));
}

// Lauseen saamenkielinen käännös leikepöydälle (QoL 11.12.)
$("lause-copy")?.addEventListener("click", async () => {
  const txt = ($("lause-sme")?.innerText || "").replace(/\s+/g, " ").trim();
  if (!txt) return;
  await copyText(txt);
  toast(t("copiedT"));
});

// Hakuhistorian tallennus päälle/pois (QoL 11.12.)
(() => {
  const el = $("savehistory-toggle");
  if (!el) return;
  el.checked = settings.saveHistory !== false;
  el.addEventListener("change", () => { settings.saveHistory = el.checked; saveSettings(); });
})();

// Sanakortin välilehtirivi: häivytys ja nuoli, kun osa välilehdistä on piilossa (QoL 11.12.: Perhe/Kaikki jäivät
// kapealla näytöllä tai 130 %:n tekstillä näkymättä, eikä mikään kertonut rivin vierivän)
(() => {
  const bar = $("tabs");
  if (!bar) return;
  const wrap = document.createElement("div");
  wrap.className = "tabs-wrap";
  bar.before(wrap); wrap.append(bar);
  const mk = (dir) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = `tabs-arrow ${dir}`; b.tabIndex = -1; b.hidden = true;
    b.setAttribute("aria-hidden", "true"); b.textContent = dir === "r" ? "›" : "‹";
    b.addEventListener("click", () => bar.scrollBy({ left: (dir === "r" ? 1 : -1) * bar.clientWidth * 0.7, behavior: "smooth" }));
    wrap.append(b); return b;
  };
  const l = mk("l"), r = mk("r");
  const upd = () => {
    const over = !bar.hidden && bar.scrollWidth > bar.clientWidth + 2;
    const atL = bar.scrollLeft <= 2, atR = bar.scrollLeft + bar.clientWidth >= bar.scrollWidth - 2;
    l.hidden = !over || atL; r.hidden = !over || atR;
    wrap.classList.toggle("fade-l", over && !atL); wrap.classList.toggle("fade-r", over && !atR);
    wrap.hidden = bar.hidden;
  };
  bar.addEventListener("scroll", upd, { passive: true });
  addEventListener("resize", upd);
  new MutationObserver(() => requestAnimationFrame(upd)).observe(bar, { attributes: true, subtree: true, attributeFilter: ["hidden", "class"] });
  document.fonts?.ready?.then(upd);
  // Koko muuttuu myös ilman attribuuttimuutosta (tekstin koko, välilehden nimi kielen vaihdossa, asettelu)
  if (typeof ResizeObserver !== "undefined") { const ro = new ResizeObserver(() => upd()); ro.observe(bar); for (const c of bar.children) ro.observe(c); }
  window.tabsHintUpdate = upd;
})();
// Taulukon vierityksen vihje: .more-right, kun oikealla on vielä saraketta (UI-katselmus 10.12.)
(() => {
  const mark = (w) => w.classList.toggle("more-right", w.scrollWidth - w.clientWidth - w.scrollLeft > 4);
  let q = 0;
  const all = () => { q = 0; document.querySelectorAll(".table-wrap").forEach(mark); };
  const soon = () => { if (!q) q = requestAnimationFrame(all); };
  document.addEventListener("scroll", (e) => { if (e.target?.classList?.contains("table-wrap")) mark(e.target); }, true);
  window.addEventListener("resize", soon);
  try { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* vanha selain */ }
})();

// Näppäimistön käyttäjä (käyttäjä 18.12., Windows/AppImage-kierrokset U3): näkymän tai ikkunan vaihtuessa kohdistus
// putosi sivun runkoon (BODY) tai piiloon jääneeseen painikkeeseen, jolloin Tab alkoi sivun alusta. Näppäinpainalluksen
// tai Takaisin-siirtymän jälkeen kohdistus siirretään päällimmäiseen näkyvään ikkunaan tai näkymään: sen takaisin- tai
// sulkupainikkeeseen, muuten ensimmäiseen painikkeeseen; etusivulla hakukenttään. Hiirellä ja kosketuksella ei tehdä mitään.
(() => {
  let kbdAt = -1e9;
  const shown = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden" && !el.closest("[hidden],[inert]");
  const lost = () => { const a = document.activeElement; return !a || a === document.body || a === document.documentElement || !shown(a); };
  const target = () => {
    const dlg = [...document.querySelectorAll('[role="dialog"],[aria-modal="true"],dialog[open]')].filter(shown).pop();
    const views = [...document.querySelectorAll('section[id$="-view"],div[id$="-view"]')].filter(shown);
    const box = dlg || views.pop();
    if (!box) return shown($("search")) ? $("search") : null;
    const pick = (sel) => [...box.querySelectorAll(sel)].find((b) => shown(b) && !b.disabled);
    return pick('[id$="-back"],[id$="-close"],.sanasto-back,.dlg-close,[data-act="close"],[data-act="back"]') ||
      pick('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])');
  };
  const fix = () => {
    if (performance.now() - kbdAt > 1500 || !lost()) return;
    const el = target();
    // Kosketuslaite: puhelimen näppäimistön Enter on myös keydown, ja tekstikentän kohdistus avasi näppäimistön uudelleen
    // haun jälkeen (beta.8-puhelintesti: 1.5.2:ssa näppäimistö sulkeutui). Tekstikenttiin kohdistetaan vain hiiren kanssa.
    if (el && /^(INPUT|TEXTAREA)$/.test(el.tagName) && !matchMedia("(pointer: fine)").matches) return;
    if (el) el.focus({ preventScroll: true });
  };
  const later = () => setTimeout(() => requestAnimationFrame(fix), 120);
  document.addEventListener("keydown", (e) => { if (!e.isComposing) { kbdAt = performance.now(); later(); } }, true);
  // Alt+Vasen, hiiren Takaisin-painike ja Androidin Takaisin tulevat popstatena; vain jos näppäimistöä käytettiin äsken
  window.addEventListener("popstate", () => { if (performance.now() - kbdAt < 1500 || matchMedia("(pointer: fine)").matches) { kbdAt = Math.max(kbdAt, performance.now() - 1000); later(); } });
})();
