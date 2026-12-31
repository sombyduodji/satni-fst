/* Sanastojen ja harjoitusten suomen, norjan ja englannin äänet (1.7.0, käyttäjä 27.12.2026).
   Ääni haetaan tekstillä eikä listan nimellä ja rivinumerolla: audio/lista/<kieli>-<tekstin MD5:n 10 merkkiä>.ogg. Teksti ilman
   ääntä on hiljainen, ei koskaan väärä. Rivin "an": { en: "I read|past" } on äänen oma nimi, kun sama kirjoitusasu luetaan
   kahdella tavalla; sellainen rivi ei käytä pelkän tekstin ääntä.
   Verkkosivu hakee äänet yksitellen (sw.js tallentaa käyttöliittymän kielen). Sovelluksista kansio jätetään pois
   (aani-lataukset.json, aani_lataukset.py), ja käyttäjä lataa kielen äänet: ensikäynnistyksen viimeinen vaihe, aloitussivun
   kortti, muistutus Harjoituksessa ja Asetukset. Äänet ovat yhdistettyinä tiedostoina (aanitiedostot.js, satni-lists).
   Mitään ei ladata ilman painallusta. */
"use strict";
const LA_LANGS = ["fi", "nb", "en"], LA_DIR = "audio/lista/", LA_KEY = "satni-listaaanet", LA_CACHE = "satni-lists";
const LA_KL = { fi: "fin", nb: "nob", en: "eng" };  // kielet.js:n tunnukset
const LA_SILENT = "audio/peli/hiljaa.ogg";
const laPk = (l) => l + "-listat";
let laDl = false;   // true: äänet eivät ole paketissa, vaan ladataan
let laCfg = { osoite: "", koot: {} };
const LA_TEXTS = {
  fi: {
    langs: { fi: "Suomi", nb: "Norja", en: "Englanti" }, of: { fi: "Suomen", nb: "Norjan", en: "Englannin" }, ofs: { fi: "suomen", nb: "norjan", en: "englannin" }, name: { fi: "suomi", nb: "norja", en: "englanti" },
    chosen: "Kielet on valittu", ask: "Ladataanko vielä äänet?", lead: "Saamen äänet ovat valmiina. Lataa muut, jos haluat kuulla sanat myös niillä kielillä.",
    sme: "Pohjoissaame", smeIn: "Mukana sovelluksessa", get: (s) => `Lataa äänet (${s})`, without: "Aloita ilman latausta", foot: "Lataus jatkuu taustalla, kun käytät sovellusta. Äänet voi ladata myös myöhemmin asetuksissa.",
    loading: (a) => `Ladataan ääniä: ${a}`, prog: (a, b) => `${a} / ${b}`, meanwhile: "Voit käyttää sovellusta sillä aikaa", stop: "Peru", failT: "Äänten lataus keskeytyi", failOff: "Ei verkkoyhteyttä. Lataus jatkuu, kun yhteys palaa.", failTry: "Ladattu osa on tallessa.", failFull: "Laitteen muisti on täynnä.", retry: "Yritä uudelleen", cont: "Jatka", close: "Sulje", done: (a) => `Äänet ladattu: ${a}`,
    remT: (l) => `${l} ääniä puuttuu`, remD: (l) => `Kuulet nyt vain saamen, ja ${l} näkyy tekstinä.`, load: (s) => `Lataa (${s})`,
    nowT: (l) => `${l} äänet ovat nyt erillinen lataus`, nowD: "Sovellus vie näin vähemmän tilaa. Lataa äänet, jos haluat kuulla sanat myös tällä kielellä. Saamen äänet ovat mukana.",
    newT: (l) => `Ladataanko ${l} äänet?`, newD: "Sanastojen harjoitukset puhuvat silloin myös tätä kieltä. Saamen äänet ovat mukana.", later: "Ei nyt",
    head: "Sanastojen ja harjoitusten äänet", desc: "Suomen, norjan ja englannin äänet Harjoitukseen. Saamen äänet ovat mukana.", part: (p) => `Osittain ladattu (${p} %)`, delBody: "Harjoitus näyttää tämän kielen sitten tekstinä. Äänet voi ladata uudelleen.", item: (l) => `harjoitusten äänet: ${l}`,
  },
  nb: {
    langs: { fi: "Finsk", nb: "Norsk", en: "Engelsk" }, of: { fi: "De finske", nb: "De norske", en: "De engelske" }, ofs: { fi: "de finske", nb: "de norske", en: "de engelske" }, name: { fi: "finsk", nb: "norsk", en: "engelsk" },
    chosen: "Språkene er valgt", ask: "Vil du laste ned lydene også?", lead: "De samiske lydene er klare. Last ned de andre hvis du vil høre ordene på de språkene også.",
    sme: "Nordsamisk", smeIn: "Følger med appen", get: (s) => `Last ned lydene (${s})`, without: "Start uten nedlasting", foot: "Nedlastingen fortsetter i bakgrunnen mens du bruker appen. Du kan også laste ned lydene senere i innstillingene.",
    loading: (a) => `Laster ned lyder: ${a}`, prog: (a, b) => `${a} / ${b}`, meanwhile: "Du kan bruke appen imens", stop: "Avbryt", failT: "Nedlastingen av lydene stoppet", failOff: "Ingen nettilkobling. Nedlastingen fortsetter når du er på nett igjen.", failTry: "Det som er lastet ned, er lagret.", failFull: "Det er ikke mer plass på enheten.", retry: "Prøv igjen", cont: "Fortsett", close: "Lukk", done: (a) => `Lydene er lastet ned: ${a}`,
    remT: (l) => `${l} lydene mangler`, remD: (l) => `Du hører bare samisk nå, og ${l} vises som tekst.`, load: (s) => `Last ned (${s})`,
    nowT: (l) => `${l} lydene lastes nå ned separat`, nowD: "Slik tar appen mindre plass. Last ned lydene hvis du vil høre ordene på dette språket også. De samiske lydene følger med.",
    newT: (l) => `Vil du laste ned ${l} lydene?`, newD: "Da snakker øvelsene i ordlistene dette språket også. De samiske lydene følger med.", later: "Ikke nå",
    head: "Lyder til ordlister og øvelser", desc: "Finske, norske og engelske lyder til Øvelse. De samiske lydene følger med.", part: (p) => `Delvis lastet ned (${p} %)`, delBody: "Øvelsen viser da dette språket som tekst. Lydene kan lastes ned på nytt.", item: (l) => `lyder til øvelser: ${l}`,
  },
  en: {
    langs: { fi: "Finnish", nb: "Norwegian", en: "English" }, of: { fi: "The Finnish", nb: "The Norwegian", en: "The English" }, ofs: { fi: "the Finnish", nb: "the Norwegian", en: "the English" }, name: { fi: "Finnish", nb: "Norwegian", en: "English" },
    chosen: "Languages chosen", ask: "Download the sounds too?", lead: "The Sámi sounds are ready. Download the others if you want to hear the words in those languages too.",
    sme: "North Sámi", smeIn: "Included in the app", get: (s) => `Download sounds (${s})`, without: "Start without downloading", foot: "The download continues in the background while you use the app. You can also download the sounds later in the settings.",
    loading: (a) => `Downloading sounds: ${a}`, prog: (a, b) => `${a} / ${b}`, meanwhile: "You can use the app meanwhile", stop: "Cancel", failT: "The sound download stopped", failOff: "No connection. The download continues when you are online again.", failTry: "What was downloaded is saved.", failFull: "The device is out of space.", retry: "Try again", cont: "Continue", close: "Close", done: (a) => `Sounds downloaded: ${a}`,
    remT: (l) => `${l} sounds are missing`, remD: (l) => `You hear only Sámi now, and ${l} is shown as text.`, load: (s) => `Download (${s})`,
    nowT: (l) => `${l} sounds are now a separate download`, nowD: "This way the app takes less space. Download the sounds if you want to hear the words in this language too. The Sámi sounds are included.",
    newT: (l) => `Download ${l} sounds?`, newD: "Practice in the word lists then speaks this language too. The Sámi sounds are included.", later: "Not now",
    head: "Sounds for word lists and practice", desc: "Finnish, Norwegian and English sounds for Practice. The Sámi sounds are included.", part: (p) => `Partly downloaded (${p} %)`, delBody: "Practice then shows this language as text. You can download the sounds again.", item: (l) => `practice sounds: ${l}`,
  },
};
const laT = (k, ...a) => { const v = (LA_TEXTS[vpL()] || LA_TEXTS.fi)[k]; return typeof v === "function" ? v(...a) : v; };
const laNames = (ls) => ls.map((l) => laT("name")[l]).join(", ");
const laFmt = (ls) => vpFmt(ls.reduce((s, l) => s + (laCfg.koot[l] || 0), 0));
const laUi = () => (typeof harjOwn === "function" ? harjOwn() : "fi");

// --- Äänen osoite tekstistä ---
const laMemo = new Map(), laEnc = new TextEncoder();
window.laSrc = (lang, text) => {
  const k = lang + "\n" + text; let s = laMemo.get(k);
  if (!s) laMemo.set(k, s = `${LA_DIR}${lang}-${vpMd5(laEnc.encode(String(text))).slice(0, 10)}.ogg`);
  return s;
};
// Harjoitusrivin (harjoitus.json, kello.json) ääni: rivin oma äänen nimi tai teksti
window.laRow = (r, lang) => window.laSrc(lang, r.an?.[lang] || r[lang]);
const laIs = (src) => String(src || "").startsWith(LA_DIR);
const laLang = (src) => String(src).slice(LA_DIR.length).split("-")[0];
window.laNeeds = (src) => laDl && laIs(src);                                   // haettava ladatuista eikä paketista
window.laGone = (src) => laDl && laIs(src) && !laState.ok[laLang(src)];        // kielen ääniä ei ole laitteella
window.laBlob = async (src) => {
  try { const r = await (await cacheOpen(LA_CACHE)).match(OM_WORDS_BASE + "lista/" + src.slice(LA_DIR.length), { ignoreSearch: true }); return r ? await r.blob() : null; } catch (e) { return null; }
};

// Onko ääni laitteella (ilman äänen lukemista)
window.laHas = async (src) => laIs(src) && (await pkLoad(laPk(laLang(src)))).by.has(OM_WORDS_BASE + "lista/" + src.slice(LA_DIR.length));

// --- Tila ---
// ok: ladattu kokonaan; want: lataus kesken (sovellus suljettiin); ask: kysytty tästä kielestä; hide: muistutus suljettu
let laState = { ok: {}, want: [], ask: {}, hide: {} };
try {
  const x = JSON.parse(localStorage.getItem(LA_KEY) || "null");
  if (x && typeof x === "object") for (const k of ["ok", "ask", "hide"]) for (const l of LA_LANGS) if (x[k]?.[l]) laState[k][l] = 1;
  if (Array.isArray(x?.want)) laState.want = LA_LANGS.filter((l) => x.want.includes(l));
} catch (e) { /* tyhjä tila */ }
const laSave = () => { try { localStorage.setItem(LA_KEY, JSON.stringify(laState)); } catch (e) { /* ei tallennusta */ } };
const laCount = async (l) => { try { return (await pkLoad(laPk(l))).by.size; } catch (e) { return 0; } };
// Latausosoite ja koot version mukaan: BETA ja DEV omansa, vakaa versio kohdasta "vakaa" (ei koskaan toisen kanavan osoitetta)
const laValitse = (x, v) => { const c = /-(dev|beta)(?:\.\d+)?(?=\s|$)/i.test(v || "") ? x : x.vakaa; return { osoite: c?.osoite || "", koot: c?.koot || {} }; };
window.laReady = (async () => {
  if (typeof caches === "undefined") return;
  try { const r = await fetch("aani-lataukset.json"); if (r.ok) laCfg = laValitse(await r.json(), window.SATNI_VERSION); } catch (e) { /* ei asetuksia: äänet paketista */ }
  let dev = ""; try { dev = IS_ANDROID && window.SatniApp?.devUrl?.() ? "/satni-audio/pk/" : ""; } catch (e) { /* vanha silta */ }
  window.SATNI_LIST_BASE = laCfg.osoite || PK_BASE || (dev && new URL(dev, location.href).href) || "";
  laDl = window.SATNI_LIST_DL === true;  // testit: verkkosivu sovelluksen tapaan
  if (IS_ANDROID || IS_DESKTOP) { let r = null; try { r = await fetch(LA_DIR + "mukana.txt", { cache: "no-store" }); } catch (e) { /* ei paketissa */ } laDl = !r?.ok; }
  if (!laDl) return;
  // Selain tai käyttäjä on voinut tyhjentää välimuistin: silloin äänet eivät ole laitteella
  let ch = false; for (const l of LA_LANGS) if (laState.ok[l] && !(await laCount(l))) { delete laState.ok[l]; ch = true; }
  if (ch) laSave();
})().catch(() => {});
// Kielet, joiden äänet voi ladata
const laCan = () => laDl && !!window.SATNI_LIST_BASE;

// --- Lataus (yksi kerrallaan, kielet peräkkäin) ---
let laRun = null;    // { langs, ac, done, total }
let laFail = null;   // { langs, why: "off" | "try" | "full" | "cut" }
let laNew = {};      // kieli -> päivityksen leikkeiden määrä; null = tarkistettu, ajan tasalla
async function laLoad(l, ac, prog) {
  const k = laPk(l), I = await pkIndex(k, true, ac.signal);
  if (!I) return false;
  const urls = [...I.map.keys()], total = I.files.reduce((s, f) => s + f.bytes, 0);
  const got = await window.pkFetch(LA_CACHE, k, urls, { signal: ac.signal, prog: (n) => prog(total * n / Math.max(1, urls.length), total) });
  if (got.full) throw Object.assign(new Error("full"), { name: "QuotaExceededError" });
  return urls.length > 0 && got.size === urls.length;  // tyhjä luettelo ei ole ladattu kieli (yötesti 28.12.)
}
function laStart(langs) {
  langs = LA_LANGS.filter((l) => langs.includes(l)); if (!langs.length || !laCan()) return;
  if (laRun) { for (const l of langs) if (!laRun.langs.includes(l)) { laRun.langs.push(l); laState.want.push(l); } laSave(); laPaint(); return; }
  const run = laRun = { langs: [...langs], ac: new AbortController(), done: 0, total: 0, now: "", part: 0 };
  laFail = null; laState.want = [...langs]; for (const l of langs) laState.ask[l] = 1; laSave(); window.audHoldReset?.(); laPaint();
  run.p = (async () => {
    const ok = [];
    for (let i = 0; i < run.langs.length; i++) {  // luettelo voi kasvaa kesken latauksen
      const l = run.langs[i]; run.now = l; run.part = 0;
      let r = false; try { r = navigator.onLine !== false && await laLoad(l, run.ac, (a) => { run.part = Math.max(run.part, a); laProg(); }); } catch (e) { run.err = e; }
      if (run.ac.signal.aborted || !r) break;
      run.done += laCfg.koot[l] || 0; run.part = 0; ok.push(l); laState.ok[l] = 1; laState.want = laState.want.filter((x) => x !== l); delete laNew[l]; laSave();
    }
    const left = run.langs.filter((l) => !ok.includes(l)), stop = run.ac.signal.aborted;
    if (stop) { laState.want = []; laSave(); }
    else if (left.length) laFail = { langs: left, why: navigator.onLine === false ? "off" : run.err?.name === "QuotaExceededError" || await laFull() ? "full" : "try" };
    laRun = null; laPaint();
    if (ok.length) { if (typeof toast === "function" && !left.length) toast(laT("done", laNames(ok))); if (typeof omSyncHarj === "function") omSyncHarj(); }
  })();
}
async function laFull() { try { const e = await navigator.storage.estimate(); return e.quota - e.usage < 4e6; } catch (e) { return false; } }
window.addEventListener("online", () => { if (laFail?.why === "off" || laFail?.why === "try") laStart(laFail.langs); });  // "try": yhteys katkesi ennen kuin puhelin ilmoitti siitä (B170-146)
async function laRemove(l) {
  await window.pkDrop(laPk(l)); delete laState.ok[l]; delete laState.hide[l]; delete laNew[l]; laSave(); laPaint();
}
// Äänten tarkistus poisti rikkinäisen tiedoston: kieli ei ole enää kokonaan ladattu, joten lataus tarjotaan taas (B170-139)
window.laRecount = async () => {
  if (!laDl || laRun) return;
  let ch = false;
  for (const l of LA_LANGS) {
    if (!laState.ok[l]) continue;
    const I = await atIndex(laPk(l)), n = await laCount(l);
    if (!n || I && n < I.map.size) { delete laState.ok[l]; delete laState.hide[l]; delete laNew[l]; ch = true; }
  }
  if (ch) { laSave(); laPaint(); }
};
// Uudet tai korjatut leikkeet: luettelo haetaan vain painikkeesta
async function laCheck(l) {
  const I = navigator.onLine === false ? null : await pkIndexNet(laPk(l)); if (!I) return null;
  const P = await pkLoad(laPk(l)); let n = 0, b = 0;
  for (const [u, e] of I.map) { const h = P.by.get(u.split("?")[0]); if (!h || h[3] !== u) { n++; b += e[2]; } }
  laNew[l] = n ? { n, b } : null; return n;
}

// --- Kortit ---
const laBtn = (act, label, cls = "") => `<button type="button" class="${cls || "chip-btn"}" data-la="${act}">${esc(label)}</button>`;
const laIco = `<span class="la-ic">${VP_DL_ICON}</span>`;
const laPc = () => Math.min(100, Math.round(100 * (laRun.done + laRun.part) / Math.max(1, laRun.langs.reduce((s, l) => s + (laCfg.koot[l] || 0), 0))));
const laProgTxt = () => { const all = laRun.langs.reduce((s, l) => s + (laCfg.koot[l] || 0), 0); return window.audHoldTxt?.() || laT("prog", vpFmt(Math.min(all, laRun.done + laRun.part)), vpFmt(all)); };
function laProg() {
  if (!laRun) return;
  for (const el of document.querySelectorAll(".la-run")) {
    const b = el.querySelector(".progress"); b.firstElementChild.style.width = laPc() + "%"; b.setAttribute("aria-valuenow", laPc());
    el.querySelector(".la-pt").textContent = laProgTxt();
  }
}
const laBar = () => `<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${laPc()}" aria-label="${esc(laT("loading", laNames(laRun.langs)))}"><div style="width:${laPc()}%"></div></div>`;
// Aloitussivu: lataus käynnissä tai keskeytynyt
window.laHomeCard = () => {
  if (!laDl) return "";
  if (laRun) return `<div class="home-card la-card la-run">${laIco}<div class="la-tx"><b>${esc(laT("loading", laNames(laRun.langs)))}</b>${laBar()}<small><span class="la-pt">${esc(laProgTxt())}</span> · ${esc(laT("meanwhile"))}</small></div>${laBtn("stop", laT("stop"), "link-btn")}</div>`;
  if (laFail) return `<div class="home-card la-card" role="status">${laIco}<div class="la-tx"><b>${esc(laT("failT"))}</b><small>${esc(laT(laFail.why === "off" ? "failOff" : laFail.why === "full" ? "failFull" : "failTry"))}</small><span class="la-bs">${laBtn("again", laT(laFail.why === "cut" ? "cont" : "retry"), "chip-btn primary")}${laBtn("drop", laT("close"), "link-btn")}</span></div></div>`;
  return "";
};
// Harjoitus: muistutus, kun käyttöliittymän kielen ääniä ei ole
window.laHarjCard = () => {
  if (!laDl) return "";
  if (laRun || laFail) return window.laHomeCard();
  const l = laUi(); if (!laCan() || laState.ok[l] || laState.hide[l]) return "";
  return `<div class="la-card">${laIco}<div class="la-tx"><b>${esc(laT("remT", laT("of")[l]))}</b><small>${esc(laT("remD", laT("name")[l]))}</small><span class="la-bs">${laBtn("get:" + l, laT("load", laFmt([l])), "chip-btn primary")}</span></div><button type="button" class="la-x" data-la="hide:${l}" aria-label="${esc(laT("close"))}">✕</button></div>`;
};
// Kortit ja Asetusten rivit uudelleen; muu sivu ei liiku
function laPaint() {
  if ($("home-box") && !$("welcome")?.hidden && typeof renderHome === "function") renderHome();
  const h = document.querySelector("#harj .la-slot"); if (h) h.innerHTML = window.laHarjCard();
  if (document.getElementById("vp-packs")?.children.length) vpRender();
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest?.("[data-la]"); if (!b) return;
  e.stopPropagation();
  const [act, l] = b.dataset.la.split(":");
  if (act === "stop") { laRun?.ac.abort(); b.disabled = true; }
  else if (act === "again") { const f = laFail; if (navigator.onLine === false) { toast(vpT("offline")); return; } laStart(f?.langs || []); }
  else if (act === "drop") { laFail = null; laState.want = []; laSave(); laPaint(); }
  else if (act === "hide") { laState.hide[l] = 1; laSave(); laPaint(); }
  else if (act === "get") { if (navigator.onLine === false) { toast(vpT("offline")); return; } laStart([l]); }
  else if (act === "check") { b.disabled = true; b.textContent = vpT("checking"); const n = await laCheck(l); if (n == null) toast(vpT("offline")); vpRender(); }
  else if (act === "del") {
    const d = vpDialog(`${mvIkRivi("trash", "r vahv-i")}<h2>${esc(vpT("delQ", laT("item", laT("name")[l])))}</h2><p>${esc(laT("delBody"))}</p><div class="dialog-actions">${vpBtn("no", vpT("cancel"))}${vpBtn("yes", vpT("del"), "danger-btn")}</div>`);
    d.addEventListener("click", async (ev) => { const a = ev.target.closest("[data-vp]")?.dataset.vp; if (!a) return; d.close(); if (a === "yes") { await laRemove(l); toast(vpT("deleted")); } });
  }
}, true);

// --- Asetukset: Äänipaketit ---
window.laRows = async () => {
  if (!laDl) return [];
  const out = [`<div class="vp-sub"><b>${esc(laT("head"))}</b><span class="muted small">${esc(laT("desc"))}</span></div>`];
  for (const l of LA_LANGS) {
    const on = laRun?.langs.includes(l) && !laState.ok[l], n = laState.ok[l] ? 0 : await laCount(l), up = laNew[l];
    let stat = vpT("notYet"), act = laCan() ? `<button type="button" class="chip-btn vp-btn vp-btn-dl" data-la="get:${l}">${VP_DL_ICON}<span>${esc(vpT("load"))}</span><span class="vp-size">${esc(laFmt([l]))}</span></button>` : "";
    if (on) { stat = vpT("loadingT"); act = laBtn("stop", vpT("cancel"), "chip-btn vp-btn"); }
    else if (laState.ok[l]) {
      stat = up ? vpSep("✓ " + vpT("ok"), vpT("nNew", up.n)) : "✓ " + vpT("ok");
      act = (up ? `<button type="button" class="chip-btn vp-btn vp-btn-dl" data-la="get:${l}">${VP_DL_ICON}<span>${esc(vpT("updB"))}</span><span class="vp-size">${esc(vpFmt(up.b))}</span></button>`
        : up === null ? `<span class="small vp-ok">✓ ${esc(vpT("upToDate"))}</span>` : laCan() ? laBtn("check:" + l, vpT("recheck"), "chip-btn vp-btn") : "") + laBtn("del:" + l, vpT("del"), "chip-btn vp-btn danger-btn");
    } else if (n) stat = laT("part", Math.max(1, Math.min(99, Math.round(100 * n * 5400 / Math.max(1, laCfg.koot[l])))));
    out.push(`<div class="vp-item la-row ${laState.ok[l] && !on ? "vp-done" : "vp-notdl"}${on && laRun.now === l ? " la-run" : ""}" data-lang="${l}"><div class="vp-row">${vpBadge(l === "nb" ? "NO" : l.toUpperCase())}<div class="vp-txt"><b>${esc(laT("langs")[l])}</b><span class="small vp-stat">${esc(stat)}</span></div><div class="vp-acts">${act}</div></div>${on && laRun.now === l ? laBar() + `<span class="small muted la-pt">${esc(laProgTxt())}</span>` : ""}</div>`);
  }
  return out;
};

// --- Ensikäynnistyksen viimeinen vaihe (4/4); kutsuja kielet.js klFirstRun ---
window.laStep = () => laCan();
window.laFirstRun = (box, top, back, done) => {
  const on = new Set([laUi()]);
  const row = (l) => `<label class="kl-row"><span class="kl-flag" aria-hidden="true">${flagSvg(KL_FLAG[LA_KL[l]])}</span><span class="kl-t"><b>${esc(laT("langs")[l])}</b><small>${esc(laFmt([l]))}</small></span><input type="checkbox" class="kl-box" data-la-l="${l}"${on.has(l) ? " checked" : ""}></label>`;
  box.innerHTML = `${top}<p class="la-ok">✓ ${esc(laT("chosen"))}</p><h2 id="kl-title" tabindex="-1">${esc(laT("ask"))}</h2><p class="kl-lead">${esc(laT("lead"))}</p><div class="kl-list">` +
    `<label class="kl-row kl-locked"><span class="kl-t"><b>${esc(laT("sme"))}</b><small>${esc(laT("smeIn"))}</small></span><input type="checkbox" class="kl-box" checked disabled></label>${LA_LANGS.map(row).join("")}</div>` +
    `<div class="kl-foot"><button type="button" class="kl-go la-go"></button><button type="button" class="link-btn la-no">${esc(laT("without"))}</button><p class="muted small">${esc(laT("foot"))}</p></div>`;
  const go = box.querySelector(".la-go"), no = box.querySelector(".la-no");
  const sync = () => { const n = on.size; go.textContent = n ? laT("get", laFmt([...on])) : laT("without"); no.hidden = !n; };
  sync();
  // Suurella tekstillä painikkeet eivät jää kielten päälle, vaan sivun loppuun (B170-136)
  const foot = box.querySelector(".kl-foot"), fit = () => { if (!foot.isConnected) { window.removeEventListener("resize", fit); return; } foot.classList.toggle("la-vapaa", foot.offsetHeight > 0.38 * (box.closest("dialog") || box).clientHeight); foot.previousElementSibling.classList.toggle("la-kapea", foot.clientWidth < 190); };
  fit(); requestAnimationFrame(fit); window.addEventListener("resize", fit);
  const end = (get) => { laState.ask[laUi()] = 1; laSave(); done(); if (get) laStart([...on]); };
  go.onclick = () => end(on.size > 0); no.onclick = () => end(false);
  box.querySelector(".kl-back").onclick = back;
  box.querySelectorAll("[data-la-l]").forEach((c) => { c.onchange = (e) => { e.stopPropagation(); const l = c.dataset.laL; if (c.checked) on.add(l); else on.delete(l); sync(); }; });
};
// Kysymys kerran kieltä kohden: päivitys versiosta, jossa äänet olivat mukana, tai käyttöliittymän kielen vaihto
let laAsking = false;
window.laAsk = (fresh) => {
  const l = laUi();
  if (!laCan() || laAsking || laState.ok[l] || laState.ask[l] || laRun || laFail || !harjAvailable()) return;
  // Ei kesken kirjoittamisen: ikkuna veisi kohdistuksen ja Enter vastaisi "Ei nyt" (B170-137)
  const f = document.activeElement, types = typeof searchBusy === "function" && searchBusy() || f && f.id !== "search" && f.matches("textarea, input:not([type=checkbox]):not([type=radio]):not([type=button]), [contenteditable=true]");
  if (types || document.querySelector("dialog[open]") || document.hidden) { setTimeout(() => window.laAsk(fresh), 3000); return; }
  laAsking = true;
  const d = vpDialog(`<h2>${esc(fresh ? laT("newT", laT("ofs")[l]) : laT("nowT", laT("of")[l]))}</h2><p>${esc(laT(fresh ? "newD" : "nowD"))}</p><div class="dialog-actions">${vpBtn("no", laT("later"))}${vpBtn("yes", laT("load", laFmt([l])), "primary")}</div>`);
  d.addEventListener("close", () => { laAsking = false; laState.ask[l] = 1; laSave(); });
  d.addEventListener("click", (ev) => { const a = ev.target.closest("[data-vp]")?.dataset.vp; if (!a) return; d.close(); if (a === "yes") laStart([l]); });
};
window.laReady.then(() => {
  if (!laDl) return;
  if (laState.want.length) { laFail = { langs: laState.want, why: "cut" }; }  // sovellus suljettiin kesken: jatkuu painikkeesta
  laPaint();
  const old = typeof FIRST_RUN !== "undefined" && !FIRST_RUN;
  if (old) setTimeout(() => window.laAsk(false), 3500);
  { const base = window.setUiLanguage; window.setUiLanguage = (code) => { base(code); if (!$("first-run")?.open) { laPaint(); setTimeout(() => window.laAsk(true), 700); } }; }
});
