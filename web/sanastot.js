// Sanastot: aihekohtaiset sanalistat (luvut, viikonpäivät, kuukaudet ...). Aineisto data/sanastot.json (sanastot.py:
// sanakirjasta ja GiellaLT-malleista, Divvunin oikoluvulla tarkistettu). Ylätunnisteen kirjapainike avaa näkymän;
// sanan napautus avaa kuplan (kuuntele, kopioi, sanakortti), pitkä painallus suoraan sanakortin (takaisin-ele palaa listaan).

let sanastot = null;          // listat, ladataan ensimmäisellä avauksella
let sanastoDur = {};          // äänilistojen kestot sekunteina (Android WebView ilmoittaa keston äärettömäksi)
let sanastoAuki = null;       // avoimen listan id tai null (yleisnäkymä)
let sanastoReturnHash = null; // listasta avatun sanakortin osoite: takaisin-ele palaa listaan
// Vierityskohta takaisin tultaessa (käyttäjätesti 2026-11-30): lista sanakortilta, aiheruudukko listasta
const sanastoScroll = {};
function sanastoKeepScroll(key) { sanastoScroll[key] = $("sanasto-body").scrollTop; }
function sanastoRestoreScroll(key) {
  const y = sanastoScroll[key] || 0;
  delete sanastoScroll[key];
  const body = $("sanasto-body");
  body.scrollTop = y;
  if (y) requestAnimationFrame(() => { body.scrollTop = y; });
}
let sanastoFromCard = false;  // lista avattiin sanakortin Listoissa-linkistä (sulkeminen palaa kortille)
let sanastoCardHash = null;   // sanakortti, jolta palattiin listaan: näkymän sulkeminen vie aloitussivulle, ei kortille

const SANASTO_ICON = {
  // Ruoka (1.4.0): maitopurkki, leipä, kala, purkki, pullo
  // Verbit, Keho, Vaatteet ja Tunteet (1.4.0): juoksija, käsi, paita, hymy
  run: '<circle cx="14" cy="4.5" r="2"/><path d="M8 21l3.5-6.5 3 2.5v4.5M6 12.5l3.5-4 4 1 2.5 3.5 3 1M11.5 14.5l1.5-5"/>',
  hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10.5V4a1.5 1.5 0 0 1 3 0v6.5M14 10.5V5.5a1.5 1.5 0 0 1 3 0V13M8 12.5l-1.6-1.8a1.6 1.6 0 0 0-2.4 2.1L7.5 18c1.2 1.8 3 3 5.5 3h.5a5 5 0 0 0 5-5v-4.5a1.5 1.5 0 0 0-3 0"/>',
  shirt: '<path d="M8.5 3.5L3 6.5l2 4 2-1v11h10v-11l2 1 2-4-5.5-3c-.5 1.5-2 2.5-3.5 2.5s-3-1-3.5-2.5z"/>',
  smile: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14c.9 1.4 2.1 2.2 3.5 2.2s2.6-.8 3.5-2.2"/><path d="M9 9.5h.01M15 9.5h.01" stroke-width="2.6"/>',
  milk: '<path d="M8.5 3.5h7v3l2 3.5V20.5h-11V10l2-3.5z"/><path d="M6.5 12.5h11"/>',
  bread: '<path d="M5 10.5a3.5 3.5 0 0 1 1.5-6.5h11a3.5 3.5 0 0 1 1.5 6.5V19.5H5z"/><path d="M9 9.5v6M12 9v7M15 9.5v6"/>',
  fish: '<path d="M3 12c3-4.5 8-6 12-4l3.5-3v14L15 16c-4 2-9 .5-12-4z"/><circle cx="8" cy="11" r=".8"/>',
  jar: '<path d="M7.5 4.5h9v3h-9z"/><path d="M6.5 7.5h11l.5 2V19a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19V9.5z"/><path d="M9 13h6"/>',
  bottle: '<path d="M10 3.5h4v4l2 2.5V20.5H8V10l2-2.5z"/><path d="M8 13.5h8"/>',
  // Koti (1.4.0): talo, sohva, kattila, pistoke, pisara, vasara
  house: '<path d="M3.5 11.5L12 4l8.5 7.5"/><path d="M6 10v9.5h12V10"/><path d="M10 19.5v-5h4v5"/>',
  sofa: '<path d="M5 11V8.5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2V11"/><path d="M3.5 11.5a1.5 1.5 0 0 1 3 0V14h11v-2.5a1.5 1.5 0 0 1 3 0V17h-17z"/><path d="M5.5 17v2M18.5 17v2"/>',
  pot: '<path d="M4.5 10h15v5.5a4 4 0 0 1-4 4h-7a4 4 0 0 1-4-4z"/><path d="M2.5 11.5h2M19.5 11.5h2"/><path d="M8 10V8.5h8V10"/><path d="M12 8.5V7"/>',
  plug: '<path d="M9 3.5v4M15 3.5v4"/><path d="M6.5 7.5h11V11a5.5 5.5 0 0 1-11 0z"/><path d="M12 16.5V21"/>',
  drop: '<path d="M12 3.5s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/><path d="M9.2 14.5a2.8 2.8 0 0 0 2.8 2.8"/>',
  tool: '<path d="M14.5 4.5l5 5-3 3-5-5z"/><path d="M12.5 8.5L4 17l3 3 8.5-8.5"/>',
  // Kellonajat ja eläimet (2026-11-23): herätyskello (sama kuin harjoituksessa ja pelissä), tassu
  alarm: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9.2V13l2.6 1.8"/><path d="M4.2 6.2l3-2.4M19.8 6.2l-3-2.4M7.3 19.2l-1.6 1.9M16.7 19.2l1.6 1.9"/>',
  paw: '<circle cx="7.5" cy="9" r="1.8"/><circle cx="12" cy="6.5" r="1.8"/><circle cx="16.5" cy="9" r="1.8"/><path d="M12 11.5c-3 0-5.5 3.5-5.5 5.6 0 1.6 1.3 2.4 2.7 2.4 1.1 0 1.8-.6 2.8-.6s1.7.6 2.8.6c1.4 0 2.7-.8 2.7-2.4 0-2.1-2.5-5.6-5.5-5.6z"/>',
  // Luontosanastot ja Auta käännöksissä -aiheet (26.12.): lintu, kukka, kovakuoriainen
  bird: '<path d="M4 7.500h2.500a4 4 0 0 1 7.500 1.500c0 1 .500 2 2 2.800l4 2.200c-1.500 2.300-4.300 3.500-7.500 3.500C8 17.500 5.500 14.500 6 10.500z"/><circle cx="9.800" cy="8.200" r=".700"/><path d="M10.500 17.500V20.500M13.500 17.500v3"/>',
  flower: '<circle cx="12" cy="9" r="2"/><path d="M12 7a2.300 2.300 0 1 1 2-1.500M14 9a2.300 2.300 0 1 1 1 2.300M12.500 11a2.300 2.300 0 1 1-2.200.500M10 9.500a2.300 2.300 0 1 1-.200-2.500"/><path d="M12 13.500V21M12 18c1-2 2.500-2.800 4.500-3"/>',
  bug: '<path d="M7.500 12.500a4.500 4.500 0 0 1 9 0V15a4.500 4.500 0 0 1-9 0z"/><path d="M12 8v11.500M9 8.500a3 3 0 0 1 6 0M7.500 11L4.500 9M16.500 11l3-2M7.500 14H4M16.500 14H20M8 17l-2.700 2M16 17l2.700 2M10.500 5.800L9 4M13.500 5.800L15 4"/>',
  // Marjat, hedelmät ja kasvikset (2026-11-24): marjarypäs
  tree: '<path d="M12 3l5.5 7.5h-3l4 5.5h-13l4-5.5h-3z"/><path d="M12 16v5"/>',
  bag: '<path d="M5 8.5h14l-1.2 11.5H6.2z"/><path d="M9 8.5V6.8a3 3 0 0 1 6 0v1.7"/>',
  card: '<rect x="3" y="6" width="18" height="12.5" rx="2.2"/><path d="M3 10.2h18M7 15h4"/>',
  car: '<path d="M4 15.5V12l2.2-4.5h11.6L20 12v3.5z"/><path d="M4 12h16"/><circle cx="7.5" cy="17" r="1.7"/><circle cx="16.5" cy="17" r="1.7"/>',
  cup: '<path d="M5 9h11v4.5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8.5 6c0-1 .8-1.5.8-2.5M12 6c0-1 .8-1.5.8-2.5"/>',
  berry: '<circle cx="8.3" cy="15.2" r="3.6"/><circle cx="15.7" cy="15.2" r="3.6"/><circle cx="12" cy="9.2" r="3.6"/><path d="M12 5.6c.3-1.6 1.4-2.6 3.2-2.9"/>',
  // Apusanat (2026-11-22): osoittava käsi, paikkamerkki, tiimalasi, ketju
  pointer: '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10"/><path d="M12 10V8.5a1.5 1.5 0 0 1 3 0V11"/><path d="M15 11v-.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.5a6 6 0 0 1-4.7-2.3L4.5 15.6a1.6 1.6 0 0 1 2.4-2.1L9 15.5V11"/>',
  place: '<path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  hourglass: '<path d="M6.5 3h11M6.5 21h11M7.5 3c0 4.5 4.5 6 4.5 9s-4.5 4.5-4.5 9M16.5 3c0 4.5-4.5 6-4.5 9s4.5 4.5 4.5 9"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7L11.5 6.8"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5"/>',
  numbers: '<path d="M4 9l2-2v10M10 8.5c.5-1 1.5-1.5 2.5-1.5 1.5 0 2.5 1 2.5 2.3 0 2.2-5 3.7-5 7.7h5M17.5 7h3l-2 3.5c1.5 0 2.5 1 2.5 2.3S20 15 18.7 15c-.7 0-1.4-.3-1.9-.8"/>',
  week: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14h2M11 14h2M15 14h2"/>',
  month: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M10 14h4v4h-4z"/>',
  season: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14z"/><path d="M5 19c3-4 6-7 10-9"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  family: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 20c0-2.5 1-4 3-4s3 1.5 3 4"/>',
  palette: '<path d="M12 3a9 9 0 100 18c1 0 1.5-.8 1.5-1.5 0-1-.8-1.4-.8-2.3 0-.9.7-1.7 1.7-1.7H17a4 4 0 004-4c0-4.7-4-8.5-9-8.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
  deer: '<path d="M12 21v-6M8.5 13c1 1.5 2 2 3.5 2s2.5-.5 3.5-2M8.5 13c-1-1-1.5-2.5-1-4M15.5 13c1-1 1.5-2.5 1-4M7.5 9C5 8 4 6 4 3M7.5 9c0-2 1-3.5 2.5-4.5M6 6l-2 0M16.5 9c2.5-1 3.5-3 3.5-6M16.5 9c0-2-1-3.5-2.5-4.5M18 6h2"/>',
  // Suopunki, koulu ja kirja (15.12.)
  lasso: '<ellipse cx="13" cy="8" rx="7.5" ry="4.5"/><path d="M7.5 11c-1.5 2-2 4.5-1 6.5s3.5 3 5 2.5M5.5 9.5L3 21"/>',
  school: '<path d="M3 10l9-5.5 9 5.5"/><path d="M5 9v10.5h14V9"/><path d="M10 19.5v-4.5h4v4.5"/><path d="M12 4.5V2"/><path d="M12 2h3v2h-3"/>',
  book: '<path d="M4 5.5c2.5-1 5.5-1 8 .5v14c-2.5-1.5-5.5-1.5-8-.5z"/><path d="M20 5.5c-2.5-1-5.5-1-8 .5v14c2.5-1.5 5.5-1.5 8-.5z"/>',
  fish: '<path d="M21 12c-2.5-3.5-5.5-5-9-5-2.6 0-4.6 1.3-6 3L3 8v8l3-2c1.4 1.7 3.4 3 6 3 3.5 0 6.5-1.5 9-5z"/><circle cx="16.5" cy="11" r="1" fill="currentColor" stroke="none"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>',
  snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5L12 6l2.5-1.5M9.5 19.5L12 18l2.5 1.5"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
  question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-1 .7-1.5 1.2-1.5 2.5M12 17v.5"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  // Luohti ja maisema (15.12.): nuotti, tunturi
  note: '<path d="M9 18V5.5l10-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  mountain: '<path d="M2.5 19.5l7-12 4.5 7 2.5-3.5 5 8.5z"/><path d="M7 11.5l2.5 1.5 2-1.5"/>',
  greet: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/>',
};
const sanastoSvg = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
  stroke-linejoin="round" aria-hidden="true">${SANASTO_ICON[name] || ""}</svg>`;
const sanastoLang = () => (["nb", "en"].includes(settings.uiLang) ? settings.uiLang : "fi");

// Inarinsaame (kokeellinen): sama asetus ja kielivalinta kuin minipelissä (settings.gameSmn, satni-peli-sami). Listan sanat
// inarinsaameksi vain perusmuotona (sanastot.py add_inari: kahden lähteen tarkistus); ei taivutusmuotoja, esimerkkejä,
// murremuotoja, sanakorttia eikä ääntä (Biret ja äänilistat ovat pohjoissaamea). Lukulista ja tervehdykset puuttuvat.
const sanastoSami = () => {
  if (!settings.gameSmn) return "sme";
  try { return JSON.parse(localStorage.getItem("satni-peli-sami") || '"sme"') === "smn" ? "smn" : "sme"; } catch (e) { return "sme"; }
};
function sanastoInari(l) {
  if (l.kind === "numbers") return null;
  const base = (a) => [(((a || [])[0]) || "").split(" · ")[0]];
  const rows = l.rows.filter((r) => r.sme && r.sme[0] && r.sme[0].smn).map((r) => ({ ...r, fi: base(r.fi), nb: base(r.nb), en: base(r.en), ex: null,
    sme: [{ w: [r.sme[0].smn], key: r.sme[0].w[0], fi: r.sme[0].fi, nb: r.sme[0].nb, en: r.sme[0].en }] }));
  return rows.length ? { ...l, rows, audio: null, hint: null, numSections: null } : null;
}
let sanastoInariCache = null;
const sanastoLists = () => (sanastoSami() === "smn"
  ? (sanastoInariCache || (sanastoInariCache = sanastot.map(sanastoInari).filter(Boolean))) : (typeof omSanastot === "function" ? [...omSanastot(), ...(sanastot || [])] : sanastot));  // omat listat ensin (omat.js)
const sanastoKey = (x) => x.key || x.w[0];  // pohjoissaamen perusmuoto: asettelujen hakuavain (sukupuu, kompassi, värit)

async function loadSanastot() {
  if (!sanastot) {
    const d = await (await fetch("data/sanastot.json")).json();
    sanastot = d.lists;
    sanastoDur = d.audioDur || {};
    if (window.omSync && (localStorage.getItem("satni-omat") || settings.favourites?.length)) window.omSync();  // myös ★ Suosikit-lista  // omien listojen puuttuvat käännökset valmiista listoista
  }
  return sanastot;
}

function openSanastot() {
  if (typeof sanastoOpened === "function") sanastoOpened();
  stopTts();  // sanakortin ääntämys ei jatku sanastojen päällä
  $("sanasto-view").hidden = false;
  $("sanasto-view").classList.remove("harj-tulossa");
  overlayOpened();  // verkkoversion Takaisin sulkee sanastot (app.js)
  loadSanastot().then(() => (sanastoAuki ? renderSanasto(sanastoAuki) : renderSanastoGrid()))
    .catch(() => { $("sanasto-body").textContent = t("loadFailed", "sanastot.json"); });
}

// Käyttöliittymän kieli vaihtui Sanastojen ollessa auki: piirretään uudelleen, vieritys säilyy (koko testi 14.12.:
// jäi edelliselle kielelle sulkemiseen asti). Harjoittelu piirtää omansa (harjLangChanged).
function sanastoLangChanged() {
  if ($("sanasto-view").hidden || !sanastot || ($("harj") && !$("harj").hidden)) return;
  const y = window.scrollY;
  closeFormPop();
  if (sanastoAuki) renderSanasto(sanastoAuki); else renderSanastoGrid();
  window.scrollTo(0, y);
}
// Takaisin-ele ja Esc: ensin lista -> yleisnäkymä, sitten näkymä kiinni
function closeSanastot() {
  if ($("sanasto-view").hidden) return false;
  sanastoStopAudio();
  if (closeFormPop()) return true;  // takaisin-ele sulkee ensin sanan kuplan
  // Sanakortin Listoissa-linkistä avattu lista: suoraan takaisin kortille (Androidin takaisin-ele, puhelintesti 17.12. L06)
  if (sanastoAuki && sanastoFromCard) { sanastoAuki = null; hideSanastot(); return true; }
  // Pelin tuloksen "Katso sanasto": takaisin tulokseen (Windows-kierros 18.12.: Esc vei etusivulle)
  if (sanastoAuki && window.sanastoFromGame) { window.sanastoFromGame = false; sanastoAuki = null; hideSanastot(); if (typeof openPeli === "function") openPeli(); return true; }
  if (sanastoAuki) { sanastoAuki = null; renderSanastoGrid(); } else hideSanastot();
  return true;
}

// Näkymä kiinni. Jos listaan palattiin sanakortilta (Androidin takaisin-ele ei muuta osoitetta), palataan historiassa
// listasta avatun kortin taakse: näkyviin kortti, jolta sanastot avattiin, tai aloitussivu, kuten verkkoversiossa
// (käyttäjä 2026-11-22; ennen kortti korvattiin aina aloitussivulla).
function hideSanastot() {
  window.harjAlone = false;  // Harjoitus ei ole enää Sanastojen päällä (jäi päälle, jos harjoitus ei auennut)
  sanastoFromCard = false;
  window.sanastoFromGame = false;
  sanastoStopAudio();
  const was = !$("sanasto-view").hidden;
  // Etusivulta poistuttiin: seuraavalla kerralla alusta. Listasta ja sanakortilta palatessa sama osio on auki
  if (was && !sanastoAuki) { sanastoOsio = ""; $("sanasto-body").querySelector(".ss-sivu")?.remove(); }
  $("sanasto-view").hidden = true;
  if (was) overlayClosed();
  const card = sanastoCardHash;
  sanastoCardHash = null;
  if (card && location.hash === card) {
    if (history.length > 1) history.back();  // popstate/hashchange näyttää edellisen kortin (routeFromHash)
    else { history.replaceState(null, "", location.pathname + location.search); routeFromHash(); }
    window.scrollTo(0, 0);
  }
}

// Yleisnäkymä: listat neljässä ryhmässä saamen lipun väreillä (sama kuin yläpalkin raita). Kortissa ikoni, nimi,
// muutama saamen sana esimakuna ja sanojen määrä.
const APU_LISTS = ["tamajase", "taallajatuolla", "aikasanat", "sidesanat"];
const SANASTO_GROUPS = [
  // Aiheiden uudistus (käyttäjä 15.12.): kielioppisanat omaan ryhmäänsä, Porot ja poronhoito, Työ ja perinteet, Koulu.
  // Listojen tunnisteet ennallaan (jaetut linkit, harjoituksen edistyminen ja pelien tulokset säilyvät)
  { id: "perus", color: "yellow", lists: ["luvut", "varit", "kysymykset", "tervehdykset", "verbit", "sidesanat"] },
  { id: "lauseet", color: "red", lists: ["pronominit", "omistus", "leat", "tamajase", "lahellajakaukana", "taallajatuolla", "suunnat"] },
  { id: "aika", color: "blue", lists: ["viikonpaivat", "kuukaudet", "vuodenajat", "aika", "kellonajat", "aikasanat"] },
  { id: "ihmiset", color: "red", lists: ["suku", "keho", "vaatteet", "tunteet"] },
  { id: "luonto", color: "green", lists: ["saa", "lumi", "elaimet", "linnut", "villielaimet", "kalat", "hyonteiset", "kasvit", "kukat", "maisema"] },
  { id: "sapmi", color: "blue", lists: ["sapmi", "kielet", "paikat", "luontopaikat"] },
  { id: "porot", color: "red", lists: ["porot", "poronimet", "badjeolbmot", "suopunki", "laidun", "porosta"] },
  { id: "perinteet", color: "blue", lists: ["kalastus", "duodji", "luohti", "soittimet"] },
  { id: "koulu", color: "yellow", lists: ["koulu", "koulupaiva", "koulutavarat", "kouluverbit", "kirjatjalehdet"] },
  // Arki (käyttäjä 2026-11-26): arjen tilanteet, aluksi vain sanoja (arki.py)
  { id: "arki", color: "blue", lists: ["kaupassa", "pankissa", "liikkeella", "kulkuneuvot", "rakennukset"] },
  // Ruoka (ruoka.py, 1.4.0): kaupan osastot, hedelmät ja kasvikset sekä syöminen
  { id: "ruoka", color: "yellow", lists: ["maito", "leipa", "liha", "kuivat", "juomat", "marjat", "syominen"] },
  // Koti (koti.py, 1.4.0): vain varmat sanat
  { id: "koti", color: "red", lists: ["talo", "huonekalut", "keittio", "sahko", "kylpyhuone", "tyokalut"] },
  // Juhlat (joulu.py, opettajan lista, käyttäjä 2026-12-09; juhlat.py 28.12.)
  { id: "juhlat", color: "green", lists: ["kansallispaiva", "vuodenjuhlat", "perhejuhlat", "joulu", "jouluruoka", "joulukoriste"] },
];
// Kuvat osioille ja aiheille (käyttäjä 26.12.: malli "1: section cards"): Sanastot, Harjoitus, Pelit ja Auta käännöksissä.
// Osion tunnus -> tiedosto kansiossa kuvat/osiot; osio ilman kuvaa näkyy pelkkänä otsikkona
const OSIO_KUVAT = { __proto__: null, grammar: "kortti", omat: "omat", perus: "perus", lauseet: "lauseet", gap: "puuttuva", places: "paikkapeli", aika: "historia", ihmiset: "ihmiset", luonto: "maisema", sapmi: "sapmi",
  porot: "porot", perinteet: "tyo", koulu: "koulu", arki: "arki", ruoka: "syominen", koti: "talo", juhlat: "juhlat", kuvat: "kuvat", vocab: "sanavarasto" };
// Aiheen tunnus (listan id Sanastoissa ja Harjoituksessa, pelin id Peleissä, sama id = sama kuva) -> tiedosto. Kuvat lisätään
// tähän ja sw.js:n luetteloon, kun käyttäjä on hyväksynyt ne; siihen asti laatassa on viivakuvake.
// Käyttäjä hyväksyi 64 aihekuvaa 27.12. Kieliopin laatat (kielioppi.js, data-kg-open): Taivutus "taivutus", Astevaihtelu "aste".
const AIHE_KUVAT = { __proto__: null, kulkuneuvot: "kulkuneuvot", rakennukset: "rakennukset", kirjatjalehdet: "kirjatjalehdet", soittimet: "soittimet", kansallispaiva: "kansallispaiva", vuodenjuhlat: "vuodenjuhlat", perhejuhlat: "perhejuhlat", placesKnown: "paikkapeli", placesMore: "paikkapeli", gapBoth: "puuttuva", gapLeat: "puuttuva", gapNeg: "puuttuva", gapPlace: "puuttuva", gapPast: "puuttuva", gapVerb: "puuttuva", kgN: "taivutus", kgV: "taivutus", saa: "saa", lumi: "h-lumi", elaimet: "elaimet", linnut: "linnut", villielaimet: "nisakkaat", kalat: "kalat", hyonteiset: "hyonteiset", kasvit: "kasvit", kukat: "kukat", maisema: "maisema", talo: "talo2", huonekalut: "huonekalut", keittio: "keittio", sahko: "sahko", kylpyhuone: "kylpyhuone", tyokalut: "tyokalut2", maito: "maito", leipa: "leipa", liha: "liha", kuivat: "kuivat", juomat: "juomat2", marjat: "marjat", syominen: "syominen2", luvut: "luvut", varit: "ulkoasu", kysymykset: "kysymykset", tervehdykset: "tervehdykset", verbit: "verbit", sidesanat: "sidesanat", pronominit: "pronominit", omistus: "omistus", leat: "leat", tamajase: "tamajase", lahellajakaukana: "lahellajakaukana", taallajatuolla: "taallajatuolla", suunnat: "suunnat", viikonpaivat: "viikonpaivat", kuukaudet: "kuukaudet", vuodenajat: "vuodenajat", aika: "aika", kellonajat: "kellonajat", aikasanat: "aikasanat", suku: "suku", keho: "keho", vaatteet: "vaatteet", tunteet: "tunteet", sapmi: "sapmi", kielet: "kielet2", paikat: "paikat", luontopaikat: "luontopaikat", porot: "porot2", poronimet: "poronimet", badjeolbmot: "badjeolbmot", suopunki: "suopunki", laidun: "laidun", porosta: "porosta", kalastus: "kalastus", duodji: "duodji", luohti: "luohti", koulu: "koulu2", koulupaiva: "koulupaiva", koulutavarat: "koulutavarat", kouluverbit: "kouluverbit", kaupassa: "kaupassa", pankissa: "pankissa", liikkeella: "liikkeella", joulu: "joulu", jouluruoka: "jouluruoka", joulukoriste: "joulukoriste", ordinals: "ordinals", beginner: "beginner", advanced: "advanced", colours: "ulkoasu", questions: "kysymykset", greetings: "tervehdykset", verbs: "verbit", smallwords: "sidesanat", pronouns: "pronominit", possessive: "omistus", tobe: "leat", nearfar: "lahellajakaukana", herethere: "taallajatuolla", time: "viikonpaivat", daytime: "aika", beforeafter: "aikasanat", clock: "kellonajat", family: "suku", body: "keho", weather: "saa", animals: "elaimet", plants: "kasvit", landscape: "maisema", reindeer: "porot", fishing: "kalastus", traditions: "duodji", school: "koulu2", arki: "kaupassa", ruoka: "leipa", berries: "marjat", koti: "talo2", christmas: "joulu", jarjestysluvut: "ordinals", kello: "kellonajat" };
// Aiheen sisäisten väliotsikoiden kuvat järjestyksessä (käyttäjä hyväksyi 88 kuvaa 27.12.); null = pelkkä teksti. "peli/…" = kuvapelin kuva
const OTSIKKO_KUVAT = { __proto__: null, kulkuneuvot: ["h-tiella", "h-lumella", "h-vesilla", "h-raiteilla"], rakennukset: ["h-kylalla", "h-asuintalot", "h-pihalla"], kirjatjalehdet: ["h-kirjat", "h-tarinat", "h-lehdet"], soittimet: ["h-kielisoittimet", "h-puhaltimet", "h-muutsoittimet"],
  kansallispaiva: ["h-lippu", "h-juhlinta"], vuodenjuhlat: ["h-talvikevat", "h-juhannus", "h-syysjuhlat"], perhejuhlat: ["h-onnittelut", "h-kaste", "h-haat"], kysymykset: ["h-kuka", "h-missa", "h-miksi"], tervehdykset: ["h-tervehdys", "h-tavatessa", "h-kiitos", "h-hyvastit", "h-terveiset", "joulu", "h-onnittelut", "h-surussa"], verbit: ["verbit", "syominen2", "kielet2", "h-aistit", "tyokalut", "h-tahtominen", "h-osata"], sidesanat: ["sidesanat", "h-etta", "h-pikku", "h-apuverbit"], pronominit: ["h-yksikko", "h-kaksikko", "h-monikko"], omistus: ["omistus", "h-minun", "h-sinun", "h-hanen"], leat: ["leat-plus", "leat-miinus"], tamajase: ["tamajase", "h-tallainen"], taallajatuolla: ["taallajatuolla", "suunnat", "h-nain"], aika: ["aika", "viikonpaivat", "h-aikaisin", "kellonajat"], aikasanat: ["h-silloin", "h-jo", "h-kuinka"], keho: ["h-paa", "h-vartalo", "h-sisalla"], vaatteet: ["vaatteet", "h-jalassa", null], tunteet: ["tunteet", "h-olo"], linnut: ["peli/goaskin", "linnut", "peli/njukca"], villielaimet: ["peli/gumpe", "peli/ealga", "peli/njuorju"], kalat: ["h-jarvi", "h-meri"], kasvit: ["h-puut", "kukat", "kasvit"], kukat: ["h-niitty", "h-metsakukka", "h-suokukka", "h-tunturikukka"], maisema: ["maisema", "luontopaikat", "h-ranta"], sapmi: ["sapmi", "ihmiset", "kielet"], kielet: ["kielet2", "h-muutkielet", "h-kieli"], paikat: ["h-kunnat", "h-kylat", "h-ruotsi", "h-norja", "h-finnmark", "h-troms", "h-venaja", "h-alueet"], luontopaikat: ["h-jarvet", "luontopaikat", "maisema"], porot: ["porot2", "poronimet"], poronimet: ["h-kaytto", "h-vari"], badjeolbmot: ["badjeolbmot", "peli/beana"], suopunki: ["suopunki", "h-erotus", null], laidun: ["laidun", null, "h-muutto"], porosta: ["h-lihakuiva", "h-nahka"], kalastus: ["kalat", "kalastus", "h-metsastys"], duodji: ["duodji", "h-aineet", null, "h-tekeminen"], luohti: ["luohti", "h-kertomukset", "h-perinteet"], koulu: ["h-kouluihmiset", "koulu2"], koulupaiva: ["koulupaiva", "h-lomat", "kouluverbit"], koulutavarat: ["koulutavarat", "koulu", "kysymykset"], kouluverbit: ["kortti", "h-oppia"], kaupassa: ["kaupassa", "arki"], pankissa: ["h-pankki", "pankissa"], liikkeella: ["verbit", "liikkeella", "suunnat"], maito: ["maito"], leipa: ["leipa", "kuivat2"], liha: ["liha", "peli/luossa"], kuivat: ["peli/suhkolada", "juomat"], juomat: ["h-juomat", "peli/malis"], marjat: ["marjat", "peli/eappel", "peli/ruspi"], syominen: ["syominen", "syominen2", "h-astiat"], talo: ["talo", "talo2"], huonekalut: ["huonekalut", "h-kaapit", "h-huone"], keittio: ["keittio"], sahko: ["h-laitteet"], kylpyhuone: ["kylpyhuone", "h-siivous"], tyokalut: ["tyokalut2"], joulu: ["h-paivat", "joulu", "h-toiveet", "h-toivotukses"], jouluruoka: ["h-glogi", "peli/malis", "jouluruoka", "peli/suhkolada"], joulukoriste: ["joulukoriste", "juhlat", "h-lahjat", "h-pukki"] };
// Omapohjaisten sivujen pikkukuvat (Vuodenajat, Lähellä ja kaukana, Perhe ja suku, Eläimet, Lumi ja jää; käyttäjä hyväksyi 27.12.)
const omaKuva = (f, cls, px, lazy = "") => `<img class="${cls}" src="kuvat/${f}.webp" alt="" aria-hidden="true" width="${px}" height="${px}" decoding="async"${lazy}>`;
const ELAIN_KUVAT = { __proto__: null, geatki: "geatki", "sáhpán": "sahpan", albbas: "albbas", "njukča": "njukca", njoammil: "njoammil", "guovža": "guovza", rieban: "rieban", "gáhttu": "gahttu",
  beana: "beana", goahppil: "goahppil", "gáranas": "garanas", goaskin: "goaskin", "sávza": "savza", gussa: "gussa", beahceloddi: "beahceloddi", oarri: "oarri",
  beaiveloddi: "beaiveloddi", boazu: "boazu", rievssat: "rievssat", cuoppu: "cuoppu", spiidni: "spiidni", gumpe: "gumpe", jievjaskuolfi: "jievjaskuolfi" };
const DIST_KUVAT = ["h-lahella", "h-lahella2", "h-tuolla", "h-kauempana", "h-se"];
function otsikkoKuvat(id) {
  const pics = OTSIKKO_KUVAT[id], hs = [...$("sanasto-body").querySelectorAll(".sl-sec > h3")];
  if (!pics || (hs.length !== pics.length)) return;  // inarinsaamessa voi puuttua osioita: ei väärää kuvaa
  pics.forEach((f, i) => { if (f && hs[i]) { hs[i].classList.add("ot-kuva"); hs[i].insertAdjacentHTML("afterbegin", `<img src="kuvat/${f.startsWith("peli/") ? f : "osiot/" + f}.webp" alt="" aria-hidden="true" width="40" height="40" decoding="async">`); } });
}
// Pitkät sanat kapeissa laatoissa katkeavat yhdyssanan tai tavun rajalta (pehmeä tavuviiva), ei mistä sattuu: kaikki selaimet
// eivät tavuta suomea ja norjaa itse. Vain näyttö; nimi ennallaan muualla
const TAVUT = new Map("Aloit|telija Edis|tynyt substan|tiivit kuu|kaudet Aste|vaihtelu Huone|kalut Hyön|teiset Ilman|suunnat Joulu|ruoka Järjestys|luvut Kellon|ajat Koulu|päivä Koulu|tavarat Kulku|neuvot Raken|nukset Paikan|nimet Steds|navn Tunne|tut Musikk|instrumenter Kylpy|huone Kysymys|sanat Liik|keellä Omistus|liitteet Perhe|juhlat Perus|sanat Poro|ihmiset Prono|minit Saame|laisten Sana|varasto Terveh|dykset Viikon|päivät Villi|eläimet Vuoden|ajat Vuoro|kausi kansallis|päivä kerto|mukset lausei|siin luonnon|kasvit nimi|tyksiä pikku|sanat poron|hoito valmis|ruoka Eiendoms|suffiks Familie|fester Gram|matikk Himmel|retninger Klokke|slett nasjonal|dag Ny|begynner Ordens|tall Reindrifts|folk Skole|dagen Skole|saker Stadie|veksling Videre|kommen edder|kopper for|tellinger grønn|saker ren|gjøring tradi|sjoner Conjunc|tions Electri|city Posses|sive Vocabu|lary Cele|brations tradi|tions vege|tables instru|ments Kartta|peli Kart|spill".split(" ").map((w) => [w.replace("|", "").toLowerCase(), w.indexOf("|")]));
const tavut = (s) => String(s).replace(/\p{L}{9,}/gu, (w) => { const n = TAVUT.get(w.toLowerCase()); return n ? w.slice(0, n) + "\u00AD" + w.slice(n) : w; });
const osioKuva = (f) => `<img src="kuvat/osiot/${f}.webp" alt="" width="144" height="144" decoding="async">`;
const osioOtsikko = (id, name, sub = "") => `<h3 class="os-h">${OSIO_KUVAT[id] ? `<span class="os-kuva" aria-hidden="true">${osioKuva(OSIO_KUVAT[id])}</span>` : ""}<span class="os-t">${esc(tavut(name))}${sub ? `<small>${esc(sub)}</small>` : ""}</span></h3>`;
// Aiheen kuva, omalla listalla sen valittu kuva (omat.js)
const aiheKuva = (id) => AIHE_KUVAT[id] || window.omKuva?.(id) || "";
const aiheIco = (cls, id, svg) => (aiheKuva(id) ? `<span class="${cls} on-kuva" aria-hidden="true">${osioKuva(aiheKuva(id))}</span>` : `<span class="${cls}">${svg}</span>`);
// Analoginen kello (kellopeli ja kuunteluharjoitus, 2026-11-22): SVG, värit teeman muuttujista, numerot 1–12.
// Tuntiosoitin liikkuu minuuttien mukana (puoli neljä: osoitin kolmen ja neljän puolivälissä), kuten oikeassa kellossa.
function kelloSvg(h, m, cls = "kello", anim = false) {
  const hand = (deg, len, w, c) => { const r = (deg - 90) * Math.PI / 180;
    return `<line x1="50" y1="50" x2="${(50 + len * Math.cos(r)).toFixed(1)}" y2="${(50 + len * Math.sin(r)).toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; };
  let marks = "";
  for (let i = 0; i < 60; i++) {
    const r = (i * 6 - 90) * Math.PI / 180, big = i % 5 === 0, r0 = big ? 40 : 42.5;
    marks += `<line x1="${(50 + r0 * Math.cos(r)).toFixed(1)}" y1="${(50 + r0 * Math.sin(r)).toFixed(1)}" x2="${(50 + 45 * Math.cos(r)).toFixed(1)}" y2="${(50 + 45 * Math.sin(r)).toFixed(1)}" stroke="var(--muted)" stroke-width="${big ? 1.6 : .6}"/>`;
    if (big) { const n = i / 5 || 12, rn = 33; marks += `<text x="${(50 + rn * Math.cos(r)).toFixed(1)}" y="${(50 + rn * Math.sin(r) + 3.3).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--text)">${n}</text>`; }
  }
  return `<svg class="${cls}" viewBox="0 0 100 100" role="img" aria-label="${h}:${String(m).padStart(2, "0")}">` +
    `<circle cx="50" cy="50" r="47.5" fill="var(--surface)" stroke="var(--tc, var(--accent))" stroke-width="2.5"/>${marks}` +
    (anim
      // Animoitavat osoittimet (Kellonajat-lista, 2026-11-23): kiertyvät 12:sta aikaan, kun Biret sanoo ajan
      ? `<g class="kh" style="--deg:${((h % 12) + m / 60) * 30}deg">${hand(0, 21, 4.2, "var(--text)")}</g>` +
        `<g class="km" style="--deg:${m * 6}deg">${hand(0, 34, 2.6, "var(--tb, var(--accent))")}</g>` +
        `<circle class="krim" cx="50" cy="50" r="47.5" pathLength="100"/>`
      : hand(((h % 12) + m / 60) * 30, 21, 4.2, "var(--text)") + hand(m * 6, 34, 2.6, "var(--tb, var(--accent))")) +
    `<circle cx="50" cy="50" r="2.8" fill="var(--text)"/></svg>`;
}

// Kielivalinta yleisnäkymässä, kun inarinsaame on otettu käyttöön asetuksista (sama ulkoasu kuin minipelissä)
function sanastoSamiSwitch() {
  if (!settings.gameSmn) return "";
  const cur = sanastoSami(), exp = { nb: "eksperimentell", en: "experimental" }[sanastoLang()] || "kokeellinen";
  const b = (id, name) => `<button type="button" role="radio" class="pl-opt" data-sami="${id}" aria-checked="${id === cur}" lang="${id === "smn" ? "smn" : "se"}">` +
    `${name}${id === "smn" ? ` <small title="${exp}">BETA</small>` : ""}</button>`;
  return `<div class="peli-sami sanasto-sami" role="radiogroup">${b("sme", "Davvi\u00ADsámegiella")}${b("smn", "Anarâš\u00ADkielâ")}</div>`;
}

// Etusivun osiot riveinä kuten Pelit-sivulla (maisema.js; käyttäjä 29.12.2026). sanastoOsio = avattu osio tai ""
let sanastoOsio = "", sanastoRyhmat = [];
const SANASTO_VARIT = { __proto__: null, grammar: 5, omat: 2, perus: 3, lauseet: 4, aika: 5, ihmiset: 6, luonto: 6, sapmi: 3, porot: 2, perinteet: 5, koulu: 4, arki: 2, ruoka: 1, koti: 6, juhlat: 4 };
const sanastoLaatta = ({ attr, kuva, nimi, ali = "", cls = "" }) => `<button type="button" class="pl-laatta${cls}" ${attr}><span class="pl-lk">${kuva}</span><b>${esc(tavut(nimi))}</b>${ali ? `<span class="sr-only">, </span><small class="pl-maara">${esc(ali)}</small>` : ""}</button>`;
const sanastoRiviTeksti = (r, auki) => (auki && r.n ? esc(t("sanastoTopics", r.n)) : r.nimet.map((x) => esc(x)).join(", "));
const sanastoLaatat = (r) => `<div class="pl-pelit" id="ss-listat" role="group" aria-label="${esc(r.nimi)}" style="--t: var(--t${SANASTO_VARIT[r.id] || 1})"><div class="pl-ruudut">${r.laatat()}</div></div>`;
const sanastoRivi = (r) => { const auki = r.id === sanastoOsio; return mvRivi({ id: r.id, data: "ss", nimi: r.nimi, kuva: OSIO_KUVAT[r.id] ? osioKuva(OSIO_KUVAT[r.id]) : "", teksti: sanastoRiviTeksti(r, auki), auki, ohjaa: "ss-listat", sisus: auki ? sanastoLaatat(r) : "" }); };
function sanastoAvaa(id) {
  const vanha = sanastoOsio, r = (x) => sanastoRyhmat.find((y) => y.id === x);
  sanastoOsio = vanha === id ? "" : id;
  mvAvaa($("sanasto-body"), { id, vanha, uusi: sanastoOsio, ohjaa: "ss-listat", teksti: (x, auki) => r(x) && sanastoRiviTeksti(r(x), auki), sisus: (x) => sanastoLaatat(r(x)) });
}
const sanastoKoot = () => mvKoot($("sanasto-view"), $("sanasto-body"));
if ($("sanasto-body")) new ResizeObserver(sanastoKoot).observe($("sanasto-body"));
function renderSanastoGrid() {
  sanastoFromCard = false; window.sanastoFromGame = false;  // yleisnäkymään siirrytty: listat palaavat taas yleisnäkymään
  sanastoStopAudio();
  closeFormPop();
  const lang = sanastoLang();
  $("sanasto-title").textContent = t("sanastot");
  $("sanasto-body").classList.remove("searching");
  $("sanasto-ico").hidden = true;
  $("sanasto-back").hidden = true; $("sanasto-ohje").hidden = false;
  $("sanasto-speak").hidden = true;
  $("sanasto-body").onscroll = null;
  const all = sanastoLists().map((l) => sanastoForLang(l, lang));
  const byId = Object.fromEntries(all.map((l) => [l.id, l]));
  const listed = new Set(SANASTO_GROUPS.flatMap((g) => g.lists));
  const groups = SANASTO_GROUPS.map((g) => ({ ...g, lists: g.lists.filter((id) => byId[id]) }));
  const rest = all.filter((l) => !listed.has(l.id)).map((l) => l.id);  // uusi lista ilman ryhmää: viimeiseen
  if (rest.length) groups[groups.length - 1].lists.push(...rest);
  // Kellonajat eivät ole sanoja; sama sana samalla merkityksellä kahdessa aiheessa (biila, girjerádju) lasketaan kerran
  const words = new Set(all.flatMap((l) => (l.kind === "clock" ? [] : l.rows.map((r) => `${r.sme?.[0]?.w[0] ?? r.card}|${r.fi?.[0] ?? r.n}`)))).size;
  // Määrä maisemassa; inarinsaamessa lisäksi selite (perusmuodot, ei ääntä)
  $("sanasto-pos").textContent = "";
  const haku = (typeof sanastoHaku === "function" && sanastoHaku()) || "", kg = typeof sanastoKg === "function" && sanastoKg(), body = $("sanasto-body");
  sanastoRyhmat = [...(kg ? [{ id: "grammar", nimi: kg.nimi, nimet: kg.laatat.map((x) => x.nimi), laatat: () => kg.laatat.map(sanastoLaatta).join("") }] : []),
    // Omat listat ennen valmiita (myös tyhjänä: Uusi lista, omat.js), inarinsaamessa ei
    ...groups.filter((g) => g.lists.length || (g.id === "omat" && sanastoSami() === "sme" && window.omGridExtra)).map((g) => ({ id: g.id, nimi: t("sanastoGroup_" + g.id),
      nimet: g.lists.length ? g.lists.map((id) => byId[id].title[lang]) : [omT("makeOwn")], n: g.lists.length,
      laatat: () => g.lists.map((id) => { const l = byId[id]; return sanastoLaatta({ attr: `data-list="${esc(l.id)}"`, kuva: aiheIco("pl-kuva", l.id, sanastoSvg(l.icon)), nimi: l.title[lang], ali: t(l.kind === "clock" ? "sanastoTileClock" : "sanastoTileN", l.rows.length) }); }).join("") +
        (g.id === "omat" && window.omGridExtra ? window.omGridExtra() : "") }))];
  if (!sanastoRyhmat.some((r) => r.id === sanastoOsio)) sanastoOsio = "";
  // Sama sivu piirretään uudelleen (kieli, omat listat): vieritys säilyy
  if (body.querySelector(".ss-sivu") && sanastoScroll.grid === undefined) sanastoKeepScroll("grid");
  $("sanasto-view").classList.add("pl-etu");
  body.innerHTML = `<div class="pl-sivu ss-sivu"><div class="pl-nayttamo pl-matala">${mvMaisema()}<div class="pl-teksti"><p class="pl-hei" aria-hidden="true">${esc(t("sanastot"))}</p><p class="pl-mika">${esc(t("sanastoCount", all.length, words.toLocaleString(lang)))}</p>${haku}</div></div>` +
    `<div class="pl-paneeli">${sanastoSamiSwitch()}${sanastoSami() === "smn" ? `<p class="sanasto-intro">${esc(t("sanastoIntroSmn", all.length, words))}</p>` : ""}${haku ? `<div id="san-res" class="san-res" aria-live="polite"></div>` : ""}<div class="pl-rivit">${sanastoRyhmat.map(sanastoRivi).join("")}</div></div></div>`;
  sanastoKoot();
  if (typeof sanastoHead === "function") sanastoHead(true);
  sanastoRestoreScroll("grid");
}

// Tervehdysten puhujat: pieni saamelaispoika ja -tyttö gáktissa (sininen, punainen ja keltainen reunus, tytöllä solki)
const FACE_PARTS = (back, front, extra) => '<svg viewBox="3.5 5 33 33">' +
  '<path d="M17.6 24h4.8v6h-4.8z" fill="#e3b48f"/><path d="M5 41c1-9 7-13 15-13s14 4 15 13z" fill="#1e4fc2"/>' +
  '<path d="M7 34.6h26" stroke="#d62828" stroke-width="2.6"/><path d="M7.5 37.6h25" stroke="#f4c20d" stroke-width="2"/>' +
  back + '<circle cx="20" cy="18.5" r="8" fill="#f0c7a2"/>' + front +
  '<circle cx="17.2" cy="19.4" r="1.05" fill="#1f2937"/><circle cx="22.8" cy="19.4" r="1.05" fill="#1f2937"/>' +
  '<circle cx="15.6" cy="22" r="1.3" fill="#f29b8f" opacity=".55"/><circle cx="24.4" cy="22" r="1.3" fill="#f29b8f" opacity=".55"/>' +
  '<ellipse cx="20" cy="23.3" rx="1.7" ry="1.2" fill="#9b1c31"/>' + extra + "</svg>";
// Hiukset: otsatukka kasvojen päällä (ei näytä kaljulta tummalla pohjalla), tytöllä pitkät hiukset kasvojen takana
const HAIR = "#8a5532";
const FACE_BOY = FACE_PARTS("",
  `<path d="M11.2 20.5C10.4 12 14.3 7.6 20 7.6s9.6 4.4 8.8 12.9c-.6-2.6-1.6-4.4-2.9-5.4-1.8 1.1-4.6 1.6-7.4 1.3-2.2-.2-3.8-.9-5-1.8-1.1 1.4-1.9 3.2-2.3 5.9z" fill="${HAIR}"/>`, "");
const FACE_GIRL = FACE_PARTS(
  `<path d="M10.6 30c-1.6-4.2-2-8.6-1.5-12 .8-6.3 5.1-9.8 10.9-9.8s10.1 3.5 10.9 9.8c.5 3.4.1 7.8-1.5 12-1.3-3.4-1.6-6.3-1.5-9.6H12.1c.1 3.3-.2 6.2-1.5 9.6z" fill="${HAIR}"/>`,
  `<path d="M11.6 18.6C11.5 12 15.2 8.5 20 8.5s8.5 3.5 8.4 10.1c-1.4-2.4-3.2-3.6-5.4-4.1-1.4 1-3.3 1.4-5.3 1.2-1.6-.1-2.7-.6-3.5-1.2-1.2.9-2 2.2-2.6 4.1z" fill="${HAIR}"/>`,
  '<circle cx="20" cy="30.6" r="1.9" fill="#d9dee6" stroke="#9aa3b0" stroke-width=".6"/>');

// Listan loppu: ohje ja virheilmoitus (sama lomake kuin sanakortissa, app.js: report-dlg)
// Listojen järjestys ruudukossa (ryhmittäin); listan lopussa edellinen ja seuraava aihe, ettei tarvitse palata ruudukkoon
function sanastoOrder() {
  const all = sanastoLists().filter((l) => !l.own), ids = new Set(all.map((l) => l.id));  // omat listat eivät ole selauksessa
  const grouped = SANASTO_GROUPS.flatMap((g) => g.lists).filter((id) => ids.has(id));
  return [...grouped, ...all.map((l) => l.id).filter((id) => !grouped.includes(id))];
}
function sanastoNav() {
  const order = sanastoOrder(), i = order.indexOf(sanastoAuki);
  if (i < 0 || order.length < 2) return "";
  const lang = sanastoLang(), byId = Object.fromEntries(sanastoLists().map((l) => [l.id, l]));
  const btn = (id, dir) => id ? `<button type="button" class="sn-btn ${dir}" data-list="${esc(id)}"><b>${dir === "prev" ? "‹\u00a0" : ""}${esc(byId[id].title[lang])}${dir === "next" ? "\u00a0›" : ""}</b>` +
    `<small>${esc(t(dir === "prev" ? "sanastoPrev" : "sanastoNext"))}</small></button>` : `<span class="sn-btn none"></span>`;
  return `<nav class="sanasto-nav">${btn(order[i - 1], "prev")}${btn(order[i + 1], "next")}</nav>`;
}
// Edellinen/seuraava-nimi ei mahdu kahdelle riville (suuri tekstikoko, kapea näyttö) -> painikkeet allekkain. Mitataan,
// koska Androidin tekstizoomi kasvattaa fonttia eikä näy em-mittaisissa säiliökyselyissä (Samsung 130 %, 17.12.)
function sanastoFitNav() {
  const nav = document.querySelector("#sanasto-body .sanasto-nav");
  if (!nav) return;
  nav.classList.remove("stack");
  if ([...nav.querySelectorAll(".sn-btn b")].some((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)) nav.classList.add("stack");
}
window.sanastoFitNav = sanastoFitNav;
window.addEventListener("resize", () => sanastoFitNav());
const sanastoFoot = () => sanastoAuki?.startsWith?.("oma-")
  // Oma lista: ei selausta valmiisiin listoihin eikä virheilmoitusta (käyttäjän omat sanat); ohje vain, kun sanoja on
  ? (sanastoLists().find((l) => l.id === sanastoAuki)?.rows.length ? (window.omAddRow ? window.omAddRow() : "") + `<p class="sanasto-hint">${esc(t("sanastoHelp"))}</p>` : "")
  : sanastoNav() + `<p class="sanasto-hint">${esc(t(sanastoSami() === "smn" ? "sanastoHelpSmn" : "sanastoHelp"))}</p>` +
  `<p class="report-line sanasto-report"><a href="#" class="report-link sanasto-report-link"><span aria-hidden="true">⚑</span> ` +
  `<span>${esc(t("reportError"))}</span></a></p>`;
let sanastoLastWord = null;  // viimeksi napautettu sana: virheilmoituksen Mikä sana? -kenttään valmiiksi

function sanastoReport() {
  const l = sanastoLists().find((x) => x.id === sanastoAuki);
  if (!l) return;
  sanastoStopAudio();
  closeFormPop();
  const dlg = $("report-dlg");
  dlg.classList.remove("game-mode", "ctx-mode");
  dlg.classList.add("list-mode");
  $("report-about").textContent = `${t("reportList")}: ${l.title[sanastoLang()]}`;
  $("report-word").value = sanastoLastWord || "";
  // Äänitevaihtoehto vain listoilla, joilla on valmis äänilista (kuukaudet, viikonpäivät, vuodenajat, luvut)
  dlg.querySelector('input[value="audio"]').closest("label").hidden = sanastoSami() === "smn";  // jokaisella sanalla ääni
  $("report-text").value = "";
  dlg.querySelector('input[value="trans"]').checked = true;
  dlg.showModal();
}

function sanastoSendReport() {
  const l = sanastoLists().find((x) => x.id === sanastoAuki);
  const L = t("reportLabels"), lang = sanastoLang();
  const kind = $("report-dlg").querySelector('input[name="report-kind"]:checked').value;
  const kindText = { trans: t("reportKindTrans"), sme: t("reportKindSme"), audio: t("reportKindAudio"), other: t("reportKindOther") }[kind];
  const word = $("report-word").value.trim().slice(0, 80);
  const title = l ? l.title[lang] : "";
  // Sanan rivi listassa: näytetty käännös mukaan (saamen sana tai sen muoto, tai käännös)
  const row = word && l && l.rows.find((r) => (r.sme || []).some((x) => x.w.includes(word)) || [...(r.fi || []), ...(r.nb || [])].includes(word));
  const shown = row ? (row[lang] || row.fi).filter(Boolean).join(", ") : "";
  const subject = `${t("reportSubject")} – ${title}${word ? ": " + word : ""} (${t("reportSubjectKind")[kind]})`;
  const body = [
    $("report-text").value.trim().slice(0, 1200), "",
    `--- ${t("reportDetails")} ---`,
    `${L.error}: ${kindText}`,
    `${t("reportList")}: ${title}${l ? ` (${l.id})` : ""}${sanastoSami() === "smn" ? " · Anarâškielâ" : ""}`,
    word ? `${L.word}: ${word}` : "",
    shown ? `${L.shown}: ${shown}` : "",
    `${L.ui}: ${UI_LANGUAGES[settings.uiLang].name}`,
    `${L.version}: ${$("about-version").textContent}`,
    `${L.link}: ${PUBLIC_APP_URL}`,
  ].filter((line, i) => line !== "" || i === 1).join("\n");
  openReportMail(subject, body);
}

// Saamen sana: perässä kaiutin ja sanakortti (myös taivutusmuodoilla: vuossárgga avaa sanan vuossárga kortin, jossa
// muodon käännös). Sanan napautus lukee sen myös ääneen ja pitkä painallus avaa kortin. Ilman sanakirjan sanaa
// (čuođiokta) vain kaiutin.
const sanastoWord = (w, id, main) => `<span role="button" tabindex="0" class="sw${main ? " main" : ""}" data-say="${esc(w)}"${id ? ` data-id="${id}"` : ""}>${esc(w)}</span>`;

// Sanariviltä puuttuu käyttöliittymän kielen käännös (suomi on aina): rivi piilotetaan siltä kieleltä
const sanastoNoUi = (r, lang) => lang !== "fi" && Array.isArray(r.fi) && Array.isArray(r.sme) && Array.isArray(r[lang]) && !r[lang].some((x) => (x || "").trim());
// Lista ilman rivejä, joilla ei ole käyttöliittymän kielen käännöstä (laatan määrä ja esikatselu samoin, BETA-testi 16.12.)
const sanastoForLang = (l, lang) => (l.rows && l.rows.some((r) => sanastoNoUi(r, lang)) ? { ...l, rows: l.rows.filter((r) => !sanastoNoUi(r, lang)) } : l);
function renderSanasto(listId) {
  const lang = sanastoLang();
  const l0 = sanastoLists().find((x) => x.id === listId);
  if (!l0) { sanastoAuki = null; return renderSanastoGrid(); }
  $("sanasto-view").classList.remove("pl-etu");
  // Sana ilman varmistettua käännöstä valitulla kielellä piiloon (käyttäjä 16.12.: badjealmmái norjaksi, Auta-kysymys)
  const l = sanastoForLang(l0, lang);
  if (sanastoAuki !== listId) sanastoLastWord = null;
  sanastoAuki = listId;
  closeFormPop();
  const grp = SANASTO_GROUPS.find((g) => g.lists.includes(listId));
  $("sanasto-view").style.setProperty("--tc", `var(--flag-${grp ? grp.color : "blue"})`);
  $("sanasto-view").style.setProperty("--tb", `var(--btn-${grp ? grp.color : "blue"})`);
  $("sanasto-title").textContent = l.title[lang];
  const order = sanastoOrder();
  if (typeof sanastoHead === "function") sanastoHead(false);
  $("sanasto-pos").textContent = order.includes(listId) ? `${order.indexOf(listId) + 1} / ${order.length}` : "";
  $("sanasto-body").onscroll = null;
  // Aiheen kuva myös avatun aiheen otsikossa (käyttäjä 27.12.)
  $("sanasto-ico").classList.toggle("on-kuva", !!aiheKuva(listId));
  $("sanasto-ico").setAttribute("aria-hidden", "true");
  $("sanasto-ico").innerHTML = aiheKuva(listId) ? osioKuva(aiheKuva(listId)) : sanastoSvg(l.icon);
  $("sanasto-ico").hidden = false;
  $("sanasto-back").hidden = false; $("sanasto-ohje").hidden = true;
  sanastoStopAudio();
  // Inarinsaamessa ei ääntä: ei kaiutinta (Biret ja äänilistat ovat pohjoissaamea)
  // Koko listan kaiutin poistettu 2026-11-19: sanat soivat yksitellen (paketoidut äänet) ja harjoituksessa
  $("sanasto-speak").hidden = true;
  // Ohje esimerkkeinä riveittäin: "saame = suomi" -> saame lihavoituna, suomi harmaana; muu teksti sellaisenaan
  const hintLine = (x) => {
    const m = x.match(/^(.+: )?(.+?) = (.+)$/);  // vain saame lihavoituna, ei sitä edeltävä selitys (25.12.)
    return `<span class="sh-line">${m ? `${m[1] ? `<span>${esc(m[1])}</span>` : ""}<b>${esc(m[2])}</b> <span>${esc(m[3])}</span>` : esc(x)}</span>`;
  };
  // Ohjelaatikko: valmiin äänilistan painike (suomi + saame) ja esimerkit samassa laatikossa
  const band = l.audio && canOpus ? `<div class="list-band">${playBtn(l.audio, t("sanastoListenAll"))}<span>${esc(t("sanastoListenHint"))}</span></div>` : "";
  // Kuunteluharjoitus (harjoitus.js): painike ohjelaatikon yläpuolelle
  let html = sanastoActions(listId) + (l.hint || band ? `<div class="sanasto-hint">${band}${l.hint ? l.hint[lang].split(" · ").map(hintLine).join("") : ""}</div>` : "");
  if (l.kind === "numbers") {
    // Taulukko: numero | perusluku | järjestysluku; solussa sana ja sen alla kaiutin ja sanakortti, joten jokainen rivi on
    // samanmuotoinen. Suomen järjestyslukua ei toisteta riveillä: esimerkki on sarakeotsikossa (järjestysluku (ensimmäinen))
    // Pitkä yhdysluku saa rivittyä vain osien välistä (guokte|nuppelohkái, čuođi|guoktelogi), ei kesken osan
    // Yhdysluvun toistuvat osat (nuppelohkái, logi, čuođi) vaaleampina, jolloin vaihteleva osa erottuu: okta|nuppelohkái,
    // guokte|logi|okta. Rivitys vain osien välistä.
    let zi = 0;  // joka toinen rivi sävytetty, osion alusta alkaen
    const parts = (w) => {
      const m = (x) => `<span class="np">${x}</span>`;
      return esc(w).replace(/(.)(nuppelohkái|nuppelogát)$/, (_, a, b) => `${a}<wbr>${m(b)}`)
        .replace(/(?<!nuppe)(?<=[^>])(logi|logát)/g, (b) => `<wbr>${m(b)}<wbr>`)
        .replace(/^(čuođi)(.)/, (_, a, b) => `${m(a)}<wbr>${b}`)
        .replace(/(.)(vuosttaš|nubbi)$/, "$1<wbr>$2");
    };
    // Hyppysirut: pitkä lista osissa (1–10, 11–20, ...), napautus vierittää osan alkuun ja vieritys korostaa nykyisen osan
    const ns = l.rows.map((r) => r.n), JUMPS = [1, 11, 21, 30, 101].filter((n) => ns.includes(n));
    if (JUMPS.length > 1) html += `<div class="num-jump">` + JUMPS.map((n, k) => {
      const end = JUMPS[k + 1] ? ns[ns.indexOf(JUMPS[k + 1]) - 1] : ns[ns.length - 1];
      return `<button type="button" class="nj${k ? "" : " on"}" data-jump="${n}">${n}–${end}</button>`;
    }).join("") + `</div>`;
    html += `<div class="num-table"><span class="nt-corner"></span><span class="nt-head"><b>${esc(t("sanastoCardinal"))}</b><small>${esc(t("sanastoCardinalEx"))}</small></span>` +
      `<span class="nt-head"><b>${esc(t("sanastoOrdinal"))}</b><small>${esc(t("sanastoOrdinalEx"))}</small></span>` +
      l.rows.map((r) => {
        const sec = (l.numSections || []).find((x) => x.from === r.n);
        if (sec) zi = 0;
        const z = zi++ % 2 ? " zebra" : "";
        // Osion otsikko: sävytetty kaistale, jossa soittopainike (kaiutin + 1–29) kummankin sarakkeen kohdalla
        return (sec ? `<div class="nt-band${canOpus && (sec.card || sec.ord) ? "" : " plain"}"><span></span>` + (canOpus && (sec.card || sec.ord)
          ? [sec.card, sec.ord].map((src) => `<span class="nt-playcell">${src ? playBtn(src, sec.playLabel || sec.label) : ""}</span>`).join("")
          : `<span class="nt-sec">${esc(sec.label)}</span>`) + `</div>` : "") +
          `<span class="nt-n${z}" data-n="${r.n}">${r.n}</span>` +
          `<span class="nt-cell${z}"><span role="button" tabindex="0" class="sw main" data-say="${esc(r.card)}"${r.card_id ? ` data-id="${r.card_id}"` : ""}>${parts(r.card)}</span></span>` +
          `<span class="nt-cell${z}">${r.ord ? `<span role="button" tabindex="0" class="sw" data-say="${esc(r.ord)}"${r.ord_id ? ` data-id="${r.ord_id}"` : ""}>${parts(r.ord)}</span>` +
            "" : ""}</span>`;
      }).join("") + `</div>`;
  } else {
    // Taulukko: suomen (norjan) muodot sarakeotsikoina saamen muotojen yläpuolella (maanantai | maanantaina),
    // murremerkintä omassa sarakkeessaan vasemmalla; sarakkeet samoissa kohdissa kaikissa laatikoissa
    const cols = Math.max(...l.rows.flatMap((r) => r.sme.map((x) => x.w.length)));
    // Yhden muodon sana (äiti = eadni) mahtuu puolikkaaseen soluun: kaksi rinnakkain, monimuotoiset koko leveydeltä
    const isOne = (r) => r.sme.length === 1 && r.sme[0].w.length === 1 && !r.sme[0].dial && (r[lang] || r.fi).filter(Boolean).length <= 1;
    const numbered = l.id === "viikonpaivat" || l.id === "kuukaudet";
    let rowNo = 0;
    const rowHtml = (r, wide) => {
      const ui = (r[lang] || r.fi).filter(Boolean);
      if (isOne(r)) {
        const note = r.note && r.note[lang] ? `<span class="sanasto-note">${esc(r.note[lang])}</span>` : "";
        return `<div class="sanasto-row one${wide ? " wide" : ""}"><span class="sg-ui">${esc(ui[0] || "")}</span>` +
          `<span class="one-w">${sanastoWord(r.sme[0].w[0], r.sme[0].id, true)}</span>${note}</div>`;
      }
      // Kolme muotoa (kuukaudet): perusmuoto lihavoituna ja suomeksi oikealla, toisella rivillä muut muodot. Pitkät
      // sanat (ođđajagemánnu) eivät mahdu kolmeen sarakkeeseen katkeamatta
      // Neljä muotoa (pronominit): taulukkorivi, saamen muodot rinnakkain ja suomen muoto kunkin alla. Ei kuvakkeita
      // (eivät mahdu): sanan napautus lukee sen, pitkä painallus avaa sanakortin
      if (cols >= 4) {
        const labels = ui.length === 1 && ui[0].includes(" · ") ? ui[0].split(" · ") : ui;
        const x = r.sme[0];
        return `<div class="sanasto-row ptab" style="--cols:${cols}">` + x.w.map((w, k) => `<span class="pt-cell"><span role="button" tabindex="0" class="sw${k === 0 ? " main" : ""}" ` +
          `data-say="${esc(w)}"${x.id ? ` data-id="${x.id}"` : ""}>${esc(w)}</span><span class="pt-fi">${esc(labels[k] || "")}</span></span>`).join("") + `</div>`;
      }
      // Kaksi tai kolme muotoa (viikonpäivät, kuukaudet, vuodenajat, ilmansuunnat): perusmuoto lihavoituna ja suomeksi
      // oikealla, toisella rivillä muut muodot pienemmin. Murremuodot rinnakkain (vuossárga it · mánnodat lä)
      const tap = (x, w, main) => `<span role="button" tabindex="0" class="sw${main ? " main" : ""}" data-say="${esc(w)}"${x.id ? ` data-id="${x.id}"` : ""}>${esc(w)}</span>`;
      // Murremerkintä käyttöliittymän kielellä (it/lä, norjaksi ø/v), selite listan lopussa
      const dial = (d) => t(d === "it" ? "dialEast" : "dialWest");
      const main = r.sme.map((x) => `<span class="mr-w">${tap(x, x.w[0], true)}${x.dial ? `<span class="mr-dial">${esc(dial(x.dial))}</span>` : ""}</span>`).join(`<span class="mr-sep">·</span>`);
      const forms = r.sme.flatMap((x) => x.w.slice(1).map((w) => tap(x, w))).join(" · ");
      const note = r.note && r.note[lang] ? `<span class="mr-note">${esc(r.note[lang])}</span>` : "";
      return `<div class="sanasto-row mrow">${numbered ? `<span class="mr-n">${++rowNo}</span>` : ""}<span class="mr-main">${main}</span><span class="mr-fi">${esc(ui[0] || "")}</span>` +
        (forms ? `<span class="mr-forms">${forms}</span>` : "") + note + `</div>`;
    };
    const tapX = (x, w, main) => `<span role="button" tabindex="0" class="sw${main ? " main" : ""}" data-say="${esc(w)}"${x.id ? ` data-id="${x.id}"` : ""}>${esc(w)}</span>`;
    const uiOf = (r) => (r[lang] || r.fi).filter(Boolean);
    const finish = () => {
      html += `${sanastoFoot()}`;
      $("sanasto-body").innerHTML = html; sanastoFitNav();
      otsikkoKuvat(l.id); sanastoRestoreScroll(l.id);
    };
    // Ilmansuunnat kompassina: pohjoinen ylhäällä, etelä alhaalla, itä oikealla, länsi vasemmalla
    if (l.id === "suunnat") {
      const pos = ["n", "s", "e", "w"];
      html += `<div class="compass"><div class="cmp-rose" aria-hidden="true"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/>` +
        `<path class="cmp-n" d="M50 10 L58 50 L50 50 Z M50 10 L42 50 L50 50 Z"/><path class="cmp-s" d="M50 90 L58 50 L50 50 Z M50 90 L42 50 L50 50 Z"/>` +
        `<path class="cmp-ew" d="M10 50 L50 45 L50 55 Z M90 50 L50 45 L50 55 Z"/></svg></div>` +
        l.rows.map((r, k) => {
          const x = r.sme[0], ui = uiOf(r);
          return `<div class="cmp-dir cmp-${pos[k]}"><span class="cmp-sme">${tapX(x, x.w[0], true)}</span><span class="cmp-fi">${esc(ui[0] || "")}</span>` +
            `<span class="cmp-forms">${x.w.slice(1).map((w) => tapX(x, w)).join(" · ")}</span></div>`;
        }).join("") + `</div>`;
      return finish();
    }
    // Värit: värinäyte sanan edessä, kaksi rinnakkain; toisella rivillä attribuuttimuoto (rukses dállu), jos se eroaa
    if (l.id === "varit") {
      const SWATCH = { vielgat: "#ffffff", "čáhppat": "#111111", ruoksat: "#dc2626", alit: "#2563eb", "ruoná": "#16a34a",
        fiskat: "#facc15", "ruškat": "#8b5a2b", "ránis": "#9ca3af", "oránša": "#f97316" };
      html += `<div class="colour-grid">` + l.rows.map((r) => {
        // Toisella rivillä esimerkki attribuuttimuodosta käännöksineen (vilges muohta · valkoinen lumi); koko ilmaus avaa kuplan
        const x = r.sme[0], ui = uiOf(r), ex = r.ex;
        return `<div class="colour" style="--c:${SWATCH[sanastoKey(x)] || "transparent"}"><span class="col-sw"></span><span class="col-txt">` +
          `<span class="col-sme">${tapX(x, x.w[0], true)}</span>` +
          (ex ? `<span class="col-ex"><span role="button" tabindex="0" class="sw" data-say="${esc(ex.sme)}">${esc(ex.sme)}</span> <span class="col-ex-fi">${esc(ex[lang] || ex.fi)}</span></span>` : "") +
          `</span><span class="col-fi">${esc(ui[0] || "")}</span></div>`;
      }).join("") + `</div>`;
      return finish();
    }
    // Lähellä ja kaukana (2026-11-25): etäisyydet riveinä (lähellä minua, lähellä sinua, tuolla, kauempana, se) ja
    // sarakkeina mikä / missä / mihin kuten opetusmateriaalissa. Solussa saamen muodot (dát, dán) ja kunkin merkitys alla.
    if (l.layout === "dist") {
      const cols = (l.cols && (l.cols[lang] || l.cols.fi)) || [];
      html += `<div class="dist-table"><span class="dt-corner"></span>` + cols.map((c) => `<span class="dt-head">${esc(c)}</span>`).join("") +
        (l.sections || []).map((s, i) => {
          const z = i % 2 ? " zebra" : "";
          return `<span class="dt-row${z}">${DIST_KUVAT[i] ? omaKuva("osiot/" + DIST_KUVAT[i], "dt-kuva", 40) : ""}${esc(s[lang] || s.fi)}</span>` + cols.map((_, c) => {
            const r = l.rows.find((x) => x.sec === i && x.col === c);
            if (!r) return `<span class="dt-cell empty${z}"></span>`;
            const x = r.sme[0], gl = (uiOf(r)[0] || "").split(" · ");
            return `<span class="dt-cell${z}">` + x.w.map((w, k) =>
              `<span class="dt-w">${tapX(x, w, k === 0)}<span class="dt-fi">${esc(gl[k] || "")}</span></span>`).join("") + `</span>`;
          }).join("");
        }).join("") + `</div>`;
      return finish();
    }
    const nbi = { nb: 1, en: 2 }[lang] || 0;
    const byLemma = () => Object.fromEntries(l.rows.map((r) => [sanastoKey(r.sme[0]), r]));
    // Perhe ja suku sukupuuna: isovanhemmat, isän ja äidin puoli (omine sisarussanoineen), sinä ja sisarukset, lapset
    if (l.id === "suku") {
      const by = byLemma();
      const KIN = { "siessá": ["sisar", "søster", "sister"], eahki: ["vanhempi veli", "eldre bror", "older brother"], "čeahci": ["nuorempi veli", "yngre bror", "younger brother"],
        goaski: ["vanhempi sisar", "eldre søster", "older sister"], "muoŧŧá": ["nuorempi sisar", "yngre søster", "younger sister"], eanu: ["veli", "bror", "brother"] };
      const CAP = { gp: ["Isovanhemmat", "Besteforeldre", "Grandparents"], fs: ["Isän puoli", "Fars side", "Father's side"], ms: ["Äidin puoli", "Mors side", "Mother's side"],
        me: ["Sinä ja sisarukset", "Du og søsken", "You and siblings"], kids: ["Lapset", "Barn", "Children"], gk: ["Lapsenlapset", "Barnebarn", "Grandchildren"], you: ["sinä", "du", "you"] };
      const CAP_KUVA = { gp: "suku", me: "h-hanen", kids: "h-vartalo" };
      const cap = (k) => `<span class="kt-cap${CAP_KUVA[k] ? " kt-on" : ""}">${CAP_KUVA[k] ? omaKuva("osiot/" + CAP_KUVA[k], "oma-kuva", 34) : ""}${esc(CAP[k][nbi])}</span>`;
      const node = (lemma, cls = "") => {
        const r = by[lemma];
        if (!r) return "";
        const lab = KIN[lemma] ? KIN[lemma][nbi] : uiOf(r)[0];
        return `<div class="kt-node ${cls}"><span class="kt-sme">${tapX(r.sme[0], r.sme[0].w[0], true)}</span><span class="kt-fi">${esc(lab || "")}</span></div>`;
      };
      html += `<div class="kin-tree"><div class="kt-level">${cap("gp")}<div class="kt-row">${node("áhkku")}${node("áddjá")}</div></div>` +
        `<div class="kt-sides"><div class="kt-side f">${cap("fs")}${node("áhčči", "parent")}<div class="kt-sib">${node("siessá")}${node("eahki")}${node("čeahci")}</div></div>` +
        `<div class="kt-side m">${cap("ms")}${node("eadni", "parent")}<div class="kt-sib">${node("goaski")}${node("muoŧŧá")}${node("eanu")}</div></div></div>` +
        `<div class="kt-level">${cap("me")}<div class="kt-row wrap"><div class="kt-node you"><span class="kt-sme">${esc(CAP.you[nbi])}</span></div>` +
        `${node("oabbá")}${node("viellja")}${node("unnaoappáš")}${node("unnavieljaš")}</div></div>` +
        `<div class="kt-level">${cap("kids")}<div class="kt-row">${node("mánná")}${node("nieida")}${node("bárdni")}</div></div>` +
        `<div class="kt-level">${cap("gk")}<div class="kt-row">${node("mánáidmánná")}</div></div></div>`;
      return finish();
    }
    // Tervehdykset (uudistettu 07.12., käyttäjä: ei keskustelua): osiot korteiksi, vastaus tervehdyksen alla omalla rivillään
    // (Buorre iđit -> Ipmel atti!); hyvästit taulukkona lähtijälle ja jäävälle yhdelle, kahdelle ja useammalle
    if (l.id === "tervehdykset") {
      const by = byLemma(), ui = (r) => esc(uiOf(r)[0] || "");
      const sayW = (w) => `<span role="button" tabindex="0" class="sw" data-say="${esc(w)}">${esc(w)}</span>`;
      const reply = (r) => r.reply ? `<div class="tv-reply"><span class="tv-arrow" aria-hidden="true">↳</span>` +
        `<span class="tv-sme">${sayW(r.reply.w[0])}</span><span class="tv-ui">${esc(r.reply[lang] || r.reply.fi || "")}</span></div>` : "";
      const note = (r) => (r.note && r.note[lang] ? `<div class="tv-note">${esc(r.note[lang])}</div>` : "");
      const one = (r) => `<div class="tv-row"><div class="tv-main"><span class="tv-sme">${tapX(r.sme[0], r.sme[0].w[0], true)}</span><span class="tv-ui">${ui(r)}</span></div>${note(r)}${reply(r)}</div>`;
      const BYE = [["Mana dearvan", "Báze dearvan"], ["Manni dearvan", "Báhcci dearvan"], ["Mannet dearvan", "Báhccet dearvan"]];
      const BYE_ALT = { "Báhccet dearvan": "Báhcet dearvan" };  // monikon rinnakkaismuoto (GiellaLT, oikoluku)
      const byeSet = new Set(BYE.flat());
      const H = { fi: ["lähtijälle", "jäävälle", ["yksi", "kaksi", "useampi"]], nb: ["den som går", "den som blir", ["én", "to", "flere"]],
        en: ["to who leaves", "to who stays", ["one", "two", "more"]] }[lang] || null;
      const cell = (k) => { const r = by[k]; if (!r) return "<span></span>"; const alt = BYE_ALT[k];
        return `<span class="tv-bc">${tapX(r.sme[0], r.sme[0].w[0], true)}${alt ? ` <span class="tv-alt">/ ${sayW(alt)}</span>` : ""}</span>`; };
      const head = (H || [])[2] || ["1", "2", "3+"];
      html += (l.sections || [{}]).map((sec, i) => {
        const rows = l.rows.filter((r) => (r.sec || 0) === i && (!r.ui || r.ui === lang));  // r.ui: vain tällä kielellä
        if (!rows.length) return "";
        const grid = rows.some((r) => byeSet.has(sanastoKey(r.sme[0])))
          ? `<div class="tv-bye" role="table"><span></span><span class="tv-bh">${esc(H ? H[0] : "")}</span><span class="tv-bh">${esc(H ? H[1] : "")}</span>` +
            BYE.map((p, k) => `<span class="tv-bn">${esc(head[k])}</span>${cell(p[0])}${cell(p[1])}`).join("") + `</div>` : "";
        return `<section class="sl-sec">${sec[lang] ? `<h3>${esc(sec[lang])}</h3>` : ""}<div class="sl-card tv">${grid}` +
          rows.filter((r) => !byeSet.has(sanastoKey(r.sme[0]))).map(one).join("") + `</div></section>`;
      }).join("");
      return finish();
    }
    // Porot: poron elämä vasasta aikuiseksi (vasa, ensimmäinen talvi, sitten kaksi kaistaa urokset | naaraat), alla porot ja tokka
    if (l.id === "porot") {
      const by = byLemma();
      const node = (lemma) => {
        const r = by[lemma];
        return r ? `<div class="rd-node"><span class="kt-sme">${tapX(r.sme[0], r.sme[0].w[0], true)}</span><span class="kt-fi">${esc(uiOf(r)[0] || "")}</span></div>` : "<div></div>";
      };
      const CAP = { life: ["Vasasta aikuiseksi", "Fra kalv til voksen", "From calf to adult"], m: ["Urokset", "Hanndyr", "Males"], f: ["Naaraat", "Hunndyr", "Females"], herd: ["Porot ja tokka", "Rein og flokk", "Reindeer and herd"] };
      html += `<section class="sl-sec"><h3>${esc(CAP.life[nbi])}</h3><div class="rd-life"><div class="rd-calf">${node("miessi")}</div>` +
        // čearpmat = vasa ensimmäisenä talvenaan (kumpaa tahansa sukupuolta), sitten toisen ikävuoden varit | vuonjal
        `<div class="rd-calf">${node("čearpmat")}</div>` +
        `<span class="rd-lane m">♂ ${esc(CAP.m[nbi])}</span><span class="rd-lane f">♀ ${esc(CAP.f[nbi])}</span>` +
        `${node("varit")}${node("vuonjal")}${node("sarvvis")}${node("áldu")}${node("heargi")}${node("rotnu")}</div></section>` +
        `<section class="sl-sec"><h3>${esc(CAP.herd[nbi])}</h3><div class="ico-grid">${["boazu", "eallu", "gárdi"].map((w) => node(w).replace("rd-node", "ico-tile rd-herd")).join("")}</div></section>`;
      return finish();
    }
    // Sää: säätiilet kuvineen. Lumi ja jää on oma aiheensa (käyttäjä 28.12.): vain sanat sinisellä kortilla
    if (l.id === "saa") {
      const W = { __proto__: null, "dálki": "saa", "beaivváš": "h-kesa", balva: "w-balva", arvi: "w-arvi", biegga: "w-biegga", stoarbma: "w-stoarbma", "baján": "w-bajan",
        "mierká": "w-mierka", "njáhcu": "w-njahcu", "buolaš": "w-buolas", liekkas: "w-liekkas", galmmas: "w-galmmas" };
      const tile = (r) => `<div class="ico-tile">${W[sanastoKey(r.sme[0])] ? omaKuva("osiot/" + W[sanastoKey(r.sme[0])], "oma-kuva", 44) : ""}<span class="it-txt">` +
        `<span class="it-sme">${tapX(r.sme[0], r.sme[0].w[0], true)}</span><span class="it-fi">${esc(uiOf(r)[0] || "")}</span></span></div>`;
      html += `<section class="sl-sec"><div class="ico-grid saa">${l.rows.map((r) => tile(r)).join("")}</div></section>`;
      return finish();
    }
    if (l.id === "lumi") {
      html += `<section class="snow-card"><div class="snow-grid">${l.rows.map((r) => `<div class="snow-w"><span class="it-sme">${tapX(r.sme[0], r.sme[0].w[0], true)}</span>` +
        `<span class="it-fi">${esc(uiOf(r)[0] || "")}</span></div>`).join("")}</div></section>`;
      return finish();
    }
    // Kellonajat (2026-11-23): kellot ruudukkona osioittain; napautus soittaa Biretin lauseen "Diibmu lea …"
    if (l.kind === "clock") {
      const secs = l.sections || [{}];
      html += secs.map((sec, i) => `<section class="sl-sec">${sec[lang] ? `<h3>${esc(sec[lang])}</h3>` : ""}<div class="clock-grid">` +
        l.rows.filter((r) => (r.sec || 0) === i).map((r) => `<button type="button" class="clock-card" data-clock="${r.ci}" aria-label="${esc(r.sme[0].w[0])}">` +
          `${kelloSvg(r.clock[0], r.clock[1], "kello small", true)}<span class="cc-sme" lang="se">${esc(r.sme[0].w[0]).replace(/nuppe/g, "\u00adnuppe\u00ad")}</span>` +
          `<span class="cc-ui">${esc(uiOf(r)[0] || "")}</span></button>`).join("") + `</div></section>`).join("");
      return finish();
    }
    // Kysymyssanat: kortti, jossa kysymyssana isona ja esimerkkikysymys käännöksineen
    if (l.id === "kysymykset") {
      const secs = l.sections || [{}];
      html += secs.map((sec, i) => `<section class="sl-sec">${sec[lang] ? `<h3>${esc(sec[lang])}</h3>` : ""}<div class="q-list">` +
        l.rows.filter((r) => (r.sec || 0) === i).map((r) => { const lab = (uiOf(r)[0] || "").split(" · ");
          // Taivutusmuodot (gii · gean · geasa · geas, 2026-11-22): perusmuoto isona, muut pieninä merkityksineen
          const forms = r.sme[0].w.length > 1 ? `<div class="q-forms">` + r.sme[0].w.slice(1).map((w, k) => `<span class="q-form">${tapX(r.sme[0], w)}` +
            `<span class="q-form-fi">${esc(lab[k + 1] || "")}</span></span>`).join("") + `</div>` : "";
          return `<div class="q-card"><div class="q-word"><span class="q-sme">${tapX(r.sme[0], r.sme[0].w[0], true)}</span>` +
          `<span class="q-fi">${esc(lab[0])}</span></div>` + forms + (r.ex ? `<div class="q-ex"><span role="button" tabindex="0" class="sw" data-say="${esc(r.ex.sme)}">${esc(r.ex.sme)}</span>` +
          `<span class="q-ex-fi">${esc(r.ex[lang] || r.ex.fi)}</span></div>` : "") + `</div>`; }).join("") + `</div></section>`).join("");
      return finish();
    }
    // Vuorokausi: päivän kierto taivaan väreinä aamusta yöhön, kulmassa aurinko tai kuu; muut osiot tavallisina
    const rays = (cx, cy, r1, r2, n) => Array.from({ length: n }, (_, i) => {
      const a = (i / n) * 2 * Math.PI;
      return `<line x1="${(cx + r1 * Math.cos(a)).toFixed(1)}" y1="${(cy + r1 * Math.sin(a)).toFixed(1)}" x2="${(cx + r2 * Math.cos(a)).toFixed(1)}" y2="${(cy + r2 * Math.sin(a)).toFixed(1)}"/>`;
    }).join("");
    const stars = (pts) => pts.map(([x, y, r]) => `<circle class="star" cx="${x}" cy="${y}" r="${r}"/>`).join("");
    const DAY_ART = [
      `<path class="sun" d="M18 58a22 22 0 0 1 44 0z"/><g class="ray">${rays(40, 58, 27, 35, 14).split("<line").filter((l, i) => i && i > 7).map((l) => "<line" + l).join("")}</g><line class="hz" x1="4" y1="58" x2="76" y2="58"/>`,
      `<circle class="sun" cx="44" cy="40" r="15"/><g class="ray">${rays(44, 40, 20, 27, 10)}</g>`,
      `<circle class="sun" cx="52" cy="22" r="13"/><g class="ray">${rays(52, 22, 17, 24, 12)}</g>`,
      `<circle class="sun" cx="48" cy="48" r="13"/><g class="ray">${rays(48, 48, 17, 23, 9)}</g>`,
      `<path class="sun" d="M16 54a24 24 0 0 1 48 0z"/><line class="hz" x1="4" y1="54" x2="76" y2="54"/><g class="wave"><line x1="22" y1="61" x2="58" y2="61"/><line x1="30" y1="67" x2="50" y2="67"/></g>`,
      `<path class="moon" d="M52 16a24 24 0 1 0 14 40a19 19 0 1 1 -14 -40z"/>${stars([[18, 18, 1.6], [28, 34, 1.1], [14, 50, 1.3], [66, 14, 1]])}`,
      `<circle class="moon" cx="50" cy="34" r="17"/><circle class="crater" cx="44" cy="30" r="3.5"/><circle class="crater" cx="55" cy="40" r="2.5"/>${stars([[14, 16, 1.4], [24, 44, 1.1], [12, 62, 1.5], [72, 60, 1.2], [30, 22, 1], [70, 12, 1.1]])}`,
    ];
    // Vuodenajat: vuoden kierto ruudukkona, pääkausi riveittäin omalla värillään (giđđadálvi | giđđa, ...)
    if (l.id === "vuodenajat") {
      // Pääkauden kuva kulmassa (käyttäjä hyväksyi 27.12.); parin ensimmäinen, välikausi, himmeämpänä
      const SEASON_PIC = ["h-kevat", "h-kesa", "h-syksy", "h-talvi"];
      html += `<div class="season-grid">` + l.rows.map((r, k) => {
        const x = r.sme[0], ui = r[lang] || r.fi;
        const tap = (w, main) => `<span role="button" tabindex="0" class="sw${main ? " main" : ""}" data-say="${esc(w)}"${x.id ? ` data-id="${x.id}"` : ""}>${esc(w)}</span>`;
        return `<div class="season s${r.sec || 0}${k % 2 ? " main" : ""}">${omaKuva("osiot/" + SEASON_PIC[r.sec || 0], "se-ico", 38)}` +
          `<span class="se-fi">${esc(ui[0] || "")}</span><span class="se-sme">${tap(x.w[0], true)}</span>` +
          `<span class="se-form">${x.w.slice(1).map((w) => tap(w)).join(" · ")}</span>${ui[1] ? `<span class="se-ui">${esc(ui[1])}</span>` : ""}` +
          (r.note && r.note[lang] ? `<span class="se-note">${esc(r.note[lang])}</span>` : "") + `</div>`;
      }).join("") + `</div>`;
      html += `${sanastoFoot()}`;
      $("sanasto-body").innerHTML = html; sanastoFitNav();
      otsikkoKuvat(l.id); sanastoRestoreScroll(l.id);
      return;
    }
    // Osiot (sanastot.py SECTIONS): jokainen oma korttinsa otsikkoineen; rivit kortin sisällä ohuin viivoin erotettuina
    // Aakkostaulukko (Eläimet, käyttäjä 2026-11-24): ei osioita, yksi rivi sanaa kohden käyttöliittymän kieli | saame,
    // käyttöliittymän kielen aakkosissa (suomi, norja, englanti). Datan rivijärjestys ennallaan (harjoituksen äänet).
    const alpha = l.layout === "alpha";
    const secs = alpha ? [{}] : l.sections || [{}];
    html += secs.map((sec, i) => {
      if (alpha) {
        const coll = (() => { try { return new Intl.Collator({ fi: "fi", nb: "nb", en: "en" }[lang] || "fi"); } catch (e) { return new Intl.Collator(); } })();
        const sorted = [...l.rows].sort((a, b) => coll.compare(uiOf(a)[0] || "", uiOf(b)[0] || ""));
        return `<section class="sl-sec"><div class="sl-card arows">` + sorted.map((r) => {
          const x = r.sme[0];
          return `<div class="sanasto-row arow"><span class="ar-ui">${ELAIN_KUVAT[sanastoKey(x)] ? omaKuva("peli/" + ELAIN_KUVAT[sanastoKey(x)], "ar-kuva", 36, ' loading="lazy"') : ""}<span>${esc(uiOf(r)[0] || "")}</span></span><span class="ar-sme">${tapX(x, x.w[0], true)}</span></div>`;
        }).join("") + `</div></section>`;
      }
      const rows = l.rows.filter((r) => (r.sec || 0) === i);
      if (!rows.length) return "";
      // Parittoman yhden muodon jakson viimeinen solu koko leveydelle, ettei ruudukkoon jää tyhjää koloa
      // Pitkä sana (riegádanbeaiskeaŋka) saa koko leveyden: puolikkaassa solussa se katkesi 360 px:n näytöllä
      const wide = rows.map((r) => isOne(r) && r.sme[0].w[0].split(/[\s-]+/).some((w) => w.length > 16));
      for (let k = 0, run = 0, last = 0; k <= rows.length; k++) {
        if (k < rows.length && isOne(rows[k])) { if (!wide[k]) { run++; last = k; } continue; }
        if (run % 2) wide[last] = true;
        run = 0;
      }
      // Päivät aikajanana: eilen → tänään (korostettu) → huomenna, ja "nyt" omana sirunaan
      if (l.id === "aika" && i === 1) {
        const by = Object.fromEntries(rows.map((r) => [sanastoKey(r.sme[0]), r]));
        const step = (lemma, cls) => {
          const r = by[lemma];
          return r ? `<div class="tl-step ${cls}"><span class="tl-fi">${esc(uiOf(r)[0] || "")}</span><span class="tl-sme">${tapX(r.sme[0], r.sme[0].w[0], true)}</span></div>` : "";
        };
        // Toinen aikajana (2026-11-22): äsken → nyt (korostettu) → kohta; ilman lisäsanoja "nyt" omana sirunaan kuten ennen
        const now = by["dál"], near = by["easkka"] && by["fargga"];
        return `<section class="sl-sec">${sec[lang] ? `<h3>${esc(sec[lang])}</h3>` : ""}<div class="timeline">${step("ikte", "past")}<span class="tl-arrow" aria-hidden="true">→</span>` +
          `${step("odne", "today")}<span class="tl-arrow" aria-hidden="true">→</span>${step("ihttin", "next")}</div>` +
          // Toissapäivänä ja ylihuomenna (käyttäjä 2026-11-30) aikajanan jatkeena: eilisen ja huomisen alla, nuoli ulospäin
          (by["ovddit beaivi"] || by["don beaivve"] ? `<div class="timeline tl-far">${step("ovddit beaivi", "past far-l") || "<span></span>"}<span></span>` +
            `${step("don beaivve", "next far-r") || "<span></span>"}</div>` : "") +
          (near ? `<div class="timeline tl-near">${step("easkka", "past")}<span class="tl-arrow" aria-hidden="true">→</span>${step("dál", "today")}` +
            `<span class="tl-arrow" aria-hidden="true">→</span>${step("fargga", "next")}</div>`
            : now ? `<div class="tl-now"><span class="tl-dot" aria-hidden="true"></span><span class="tl-sme">${tapX(now.sme[0], now.sme[0].w[0], true)}</span><span class="tl-fi">${esc(uiOf(now)[0] || "")}</span></div>` : "") + `</section>`;
      }
      // Kello ja aika: kuvakkeelliset tiilet (vuorokausi, viikko, tunti, puoli tuntia, vartti, minuutti, sekunti, monelta?);
      // osio tunnistetaan sanoista, ei järjestysnumerosta (Aikaisin ja myöhään -osio lisättiin väliin 2026-11-22)
      if (l.id === "aika" && rows.some((r) => sanastoKey(r.sme[0]) === "diibmu")) {
        const ICON = {
          jándor: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22"/><path d="M5 19a9.5 9.5 0 0 0 14 0" stroke-dasharray="2 2"/>',
          vahkku: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
          diibmobealli: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none" opacity=".35"/><path d="M12 7v5"/>',
          kvárta: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 9 9h-9z" fill="currentColor" stroke="none" opacity=".35"/><path d="M12 7v5"/>',
          sekunda: '<circle cx="12" cy="13" r="8"/><path d="M12 13l4-4M10 2h4"/>',
          diibmu: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
          minuhtta: '<circle cx="12" cy="13" r="8"/><path d="M12 13V9M10 2h4M19 6l1.5-1.5"/>',
          galles: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.4M12 17h.01"/>',
        };
        return `<section class="sl-sec">${sec[lang] ? `<h3>${esc(sec[lang])}</h3>` : ""}<div class="ico-grid">` + rows.map((r) => {
          const x = r.sme[0];
          return `<div class="ico-tile"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">` +
            `${ICON[sanastoKey(x)] || ""}</svg><span class="it-txt"><span class="it-sme">${tapX(x, x.w[0], true)}</span><span class="it-fi">${esc(uiOf(r)[0] || "")}</span></span></div>`;
        }).join("") + `</div></section>`;
      }
      if (l.id === "aika" && i === 0) {
        return `<section class="sl-sec">${sec[lang] ? `<h3>${esc(sec[lang])}</h3>` : ""}<div class="day-grid">` + rows.map((r, k) => {
          const x = r.sme[0], ui = uiOf(r);
          return `<div class="day d${k}">${DAY_ART[k] ? `<svg class="day-art" viewBox="0 0 80 80" aria-hidden="true">${DAY_ART[k]}</svg>` : ""}<span class="day-fi">${esc(ui[0] || "")}</span><span class="day-sme">${tapX(x, x.w[0], true).replace(/>maŋŋel/, ">maŋŋel<wbr>")}</span>` +
            `<span class="day-form">${x.w.slice(1).map((w) => tapX(x, w)).join(" · ")}${ui[1] ? ` <span class="day-ui">${esc(ui[1])}</span>` : ""}</span></div>`;
        }).join("") + `</div></section>`;
      }
      // Apusanat (2026-11-22): sana ja merkitys, alla sanakirjan esimerkkilause; dat/dát-muodot rinnakkain kuten pronomineissa
      // Arki-listat esimerkkilauseineen (layout "ex", 2026-11-26) samalla tavalla
      if (APU_LISTS.includes(l.id) || l.layout === "ex") {
        return `<section class="sl-sec">${sec[lang] ? `<h3>${esc(sec[lang])}</h3>` : ""}<div class="sl-card apu">` + rows.map((r) => {
          const x = r.sme[0], ui = (r[lang] || r.fi).filter(Boolean)[0] || "";
          const head = x.w.length >= 4
            ? `<div class="sanasto-row ptab" style="--cols:${x.w.length}">` + x.w.map((w, k) => `<span class="pt-cell"><span role="button" tabindex="0" class="sw${k === 0 ? " main" : ""}" ` +
              `data-say="${esc(w)}"${x.id ? ` data-id="${x.id}"` : ""}>${esc(w)}</span><span class="pt-fi">${esc(ui.split(" · ")[k] || "")}</span></span>`).join("") + `</div>`
            : `<div class="apu-head">${sanastoWord(x.w[0], x.id, true)}<span class="apu-fi">${esc(ui)}</span></div>`;
          const ex = r.ex ? `<div class="apu-ex"><span role="button" tabindex="0" class="sw" data-say="${esc(r.ex.sme)}">${esc(r.ex.sme)}</span>` +
            `<span class="apu-ex-fi">${esc(r.ex[lang] || r.ex.fi)}</span></div>` : "";
          return `<div class="apu-row">${head}${ex}</div>`;
        }).join("") + `</div></section>`;
      }
      return `<section class="sl-sec">${sec[lang] ? `<h3>${esc(sec[lang])}</h3>` : ""}<div class="sl-card${numbered ? " numbered" : ""}">${rows.map((r, k) => rowHtml(r, wide[k])).join("")}</div></section>`;
    }).join("");
  }
  if (l.rows.some((r) => (r.sme || []).some((x) => x.dial))) html += `<p class="sanasto-hint">${esc(t("dialLegend"))}</p>`;
  // Apusanojen esimerkit (2026-11-23): saamenkieliset lauseet sanakirjoista, osa käännöksistä uusia: hiljainen huomautus
  if (APU_LISTS.includes(l.id)) html += `<p class="sanasto-hint">${esc(t("apuExNote"))}</p>`;
  html += `${sanastoFoot()}`;
  $("sanasto-body").innerHTML = html; sanastoFitNav();
  otsikkoKuvat(l.id); sanastoRestoreScroll(l.id);
  sanastoBindJump();
}

// Lukujen hyppysirut: napautus vierittää osan alkuun; vierittäessä korostetaan osa, jonka kohdalla ollaan
function sanastoJumpTarget(n) {
  const cell = $("sanasto-body").querySelector(`.nt-n[data-n="${n}"]`);
  const prev = cell && cell.previousElementSibling;
  return prev && prev.classList.contains("nt-band") ? prev : cell;
}
function sanastoBindJump() {
  const body = $("sanasto-body"), bar = body.querySelector(".num-jump");
  if (!bar) return;
  const chips = [...bar.querySelectorAll(".nj")];
  // Kiinnitetyn sirurivin ja sarakeotsikon korkeus: kohde vieritetään niiden alle
  const off = () => bar.offsetHeight + ((body.querySelector(".nt-head") || {}).offsetHeight || 0) + 4;
  const topOf = (el) => el.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop;
  bar.addEventListener("click", (e) => {
    const b = e.target.closest(".nj");
    const el = b && sanastoJumpTarget(b.dataset.jump);
    if (el) body.scrollTo({ top: b === chips[0] ? 0 : Math.max(0, topOf(el) - off()), behavior: "smooth" });
  });
  let tick = false;
  body.onscroll = () => {
    if (tick) return;
    tick = true;
    requestAnimationFrame(() => {
      tick = false;
      if (!bar.isConnected) return;
      const y = body.scrollTop + off() + 8;
      let cur = 0;
      // Lopussa viimeinen osa, vaikka se ei mahdu ylös asti
      if (body.scrollTop + body.clientHeight >= body.scrollHeight - 2) cur = chips.length - 1;
      else chips.forEach((b, k) => { const el = sanastoJumpTarget(b.dataset.jump); if (el && topOf(el) <= y) cur = k; });
      chips.forEach((b, k) => b.classList.toggle("on", k === cur));
    });
  };
}

// Koko listan perusmuodot ääneen yhtenä pyyntönä (pilkut tuovat tauot)
// Valmis äänilista (kuukaudet: suomi Harri, saame Biret). Soidessa kaiutin vaihtuu pysäytyskuvakkeeseen, jonka ympärillä
// kehä täyttyy soiton edetessä; uusi painallus pysäyttää ja palauttaa kaiuttimen.
const STOP_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/></svg>';
const RING = '<svg class="play-ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20" pathLength="100"/></svg>';
let sanastoAudio = null, sanastoAudioBtn = null, sanastoAudioHtml = null;
// Ogg Opus (puheelle paras pakkaus). Safari ennen versiota 17 ei soita sitä: silloin kaiutin lukee saamen sanat kuten muissa listoissa
const canOpus = (() => { try { return !!new Audio().canPlayType('audio/ogg; codecs="opus"'); } catch { return false; } })();
// Lukutaulukon osion soittopainike (perusluvut / järjestysluvut)
const playBtn = (src, label) => `<button type="button" class="nt-play" data-audio="${esc(src)}" aria-label="${esc(t("listen"))} ${esc(label)}">` +
  `<span class="pl-ico">${SPEAK_ICON}</span><span>${esc(label)}</span></button>`;

function sanastoStopAudio() {
  if (!sanastoAudio) return;
  const a = sanastoAudio, b = sanastoAudioBtn;
  sanastoAudio = sanastoAudioBtn = null;
  // Puhepalvelun haku kesken (lista ilman valmista äänitettä): perutaan
  if (a === ttsAudio && ttsRequest) ttsRequest.abort();
  a.pause();
  if (a.src.startsWith("blob:")) URL.revokeObjectURL(a.src);
  // Vapautetaan mediasoitin heti (Android WebView sallii vain rajallisen määrän soittimia ennen roskienkeruuta)
  a.removeAttribute("src");
  a.load();
  b.classList.remove("playing");
  (b.querySelector(".pl-ico") || b).innerHTML = sanastoAudioHtml;
  b.setAttribute("aria-label", b.dataset.label || t("listen"));
}

// Painike soittotilaan: pysäytyskuvake ja kehä (odottaessa kehä pyörii, soidessa se täyttyy)
function sanastoBeginAudio(a, b, pending) {
  sanastoAudio = a;
  sanastoAudioBtn = b;
  const host = b.querySelector(".pl-ico") || b;
  sanastoAudioHtml = host.innerHTML;
  b.dataset.label = b.getAttribute("aria-label") || t("listen");
  host.innerHTML = STOP_ICON + RING;
  if (pending) host.querySelector(".play-ring").classList.add("pending");
  b.classList.add("playing");
  b.setAttribute("aria-label", t("stop"));
}

// Soitto ja edistymiskehä. Käsittelijät ominaisuuksina (onended), koska puhepalvelun soitin on yhteinen eikä
// kuuntelijoita saa kertyä siihen.
function sanastoRunAudio(a, b, durKey) {
  const ring = b.querySelector(".play-ring");
  ring.classList.remove("pending");
  const circle = ring.querySelector("circle");
  const tick = () => {
    if (sanastoAudio !== a) return;
    const d = Number.isFinite(a.duration) && a.duration > 0 ? a.duration : sanastoDur[durKey];
    if (d) circle.style.strokeDashoffset = String(Math.max(0, 100 - (100 * a.currentTime) / d));
    requestAnimationFrame(tick);
  };
  a.onended = a.onerror = () => { if (sanastoAudio === a) sanastoStopAudio(); };
  a.play().then(tick).catch(() => { if (sanastoAudio === a) sanastoStopAudio(); });
}

function sanastoPlayAudio(src, b) {
  const a = new Audio((window.afSrc || String)(src));
  sanastoBeginAudio(a, b, false);
  sanastoRunAudio(a, b, src);
}

// Lista ilman valmista äänitettä: saamen sanat Divvunin puhepalvelulta (yhteinen soitin, avataan jo napautuksessa)
function sanastoPlayTts(text, b) {
  const signal = startTtsRequest();
  unlockTtsAudio();
  const a = ttsAudio || new Audio();
  sanastoBeginAudio(a, b, true);
  ttsBlob(text, signal).then((blob) => {
    if (sanastoAudio !== a || !blob) return;
    a.src = URL.createObjectURL(blob);
    sanastoRunAudio(a, b, null);
  }).catch((e) => {
    if (sanastoAudio !== a) return;
    sanastoStopAudio();
    toast(t("ttsFailed", e.message));
  });
}

function sanastoSpeakAll() {
  const l = sanastoLists().find((x) => x.id === sanastoAuki);
  if (!l || sanastoSami() === "smn") return;
  if (sanastoAudio) {
    const mine = sanastoAudioBtn === $("sanasto-speak");
    sanastoStopAudio();
    if (mine) return;
  }
  if (l.audio && canOpus) return sanastoPlayAudio(l.audio, $("sanasto-speak"));
  const words = l.kind === "numbers" ? l.rows.map((r) => r.card) : l.rows.map((r) => r.sme[0].w[0]);
  // Ilman verkkoa (käyttäjä 18.12.): sovelluksen omat sanaäänet peräkkäin valitulla äänellä
  if (navigator.onLine === false && canOpus) return sanastoPlayClips(words, $("sanasto-speak"));
  sanastoPlayTts(words.join(", "), $("sanasto-speak"));
}
// Sanojen omat äänitteet yksi kerrallaan (sayIndex: valittu ääni, puuttuessa Biret); sanat ilman äänitettä ohitetaan
async function sanastoClipUrl(w) {
  const idx = await sayIndexReady(), v = window.vpVoice ? window.vpVoice() : "biret";
  const n = idx[v]?.[w], bn = idx.biret?.[w];
  if (n != null && v === "biret") return (window.afSrc || String)(`audio/s/biret/${n}.ogg`, true);
  if (n != null && window.vpBlob && (typeof vpOk !== "function" || vpOk(v))) {
    try { const b = await window.vpBlob(v, n); if (b) return URL.createObjectURL(b); } catch (e) { /* ei välimuistissa */ }
  }
  return bn != null ? (window.afSrc || String)(`audio/s/biret/${bn}.ogg`, true) : null;
}
async function sanastoPlayClips(words, b) {
  const a = new Audio();
  sanastoBeginAudio(a, b, true);
  const circle = b.querySelector(".play-ring circle");
  let played = 0;
  for (let i = 0; i < words.length; i++) {
    if (sanastoAudio !== a) return;
    const u = await sanastoClipUrl(words[i]);
    if (sanastoAudio !== a) { if (u?.startsWith("blob:")) URL.revokeObjectURL(u); return; }
    if (!u) continue;
    b.querySelector(".play-ring")?.classList.remove("pending");
    a.src = u;
    const ok = await new Promise((res) => { a.onended = () => res(true); a.onerror = () => res(false); a.play().catch(() => res(false)); });
    if (u.startsWith("blob:")) URL.revokeObjectURL(u);
    if (ok) played++;
    if (circle) circle.style.strokeDashoffset = String(Math.max(0, 100 - (100 * (i + 1)) / words.length));
    if (sanastoAudio === a && i < words.length - 1) await new Promise((r) => setTimeout(r, 350));
  }
  if (sanastoAudio !== a) return;
  sanastoStopAudio();
  if (!played) toast(t("ttsFailed", t("ttsOffline")));
}

// Listan yläreunan painikkeet (2026-11-23): Harjoittele kuunnellen ja Pelaa (jos listalle on pelitila)
const SANASTO_GAME = { kulkuneuvot: "kulkuneuvot", rakennukset: "rakennukset", kirjatjalehdet: "kirjatjalehdet", soittimet: "soittimet", varit: "colours", kysymykset: "questions", viikonpaivat: "time", kuukaudet: "time", vuodenajat: "time",
  luvut: "ordinals", elaimet: "animals", marjat: "berries", kellonajat: "clock", lahellajakaukana: "nearfar",
  maito: "ruoka", leipa: "ruoka", liha: "ruoka", kuivat: "ruoka", juomat: "ruoka", kansallispaiva: "kansallispaiva", vuodenjuhlat: "vuodenjuhlat", perhejuhlat: "perhejuhlat", joulu: "christmas", jouluruoka: "christmas", joulukoriste: "christmas", talo: "koti", huonekalut: "koti", keittio: "koti", sahko: "koti", kylpyhuone: "koti", tyokalut: "koti", aika: "daytime", aikasanat: "beforeafter", suku: "family", pronominit: "pronouns", omistus: "possessive", leat: "tobe", tervehdykset: "greetings", porot: "reindeer", poronimet: "reindeer", badjeolbmot: "reindeer", suopunki: "reindeer", laidun: "reindeer", porosta: "reindeer", koulu: "school", sapmi: "sapmi", kielet: "sapmi", paikat: "sapmi", luontopaikat: "landscape", duodji: "traditions", luohti: "traditions", maisema: "landscape", koulupaiva: "school", koulutavarat: "school", kouluverbit: "school", saa: "weather", lumi: "weather", taallajatuolla: "herethere", tamajase: "nearfar", sidesanat: "smallwords", kaupassa: "arki", pankissa: "arki", liikkeella: "arki", syominen: "ruoka", kasvit: "plants", kalastus: "fishing", verbit: "verbs", keho: "body", vaatteet: "body", tunteet: "body" };  // yhdistetyt pelit 05.12. (Ruoka, Koti, Arki, Eläimet, Lähellä ja kaukana) ja 1.4.0:n listat (audit 07.12.)
const SANASTO_GAME_SMN = ["time", "colours", "questions", "animals", "berries"];
function sanastoActions(listId) {
  // Tyhjälle omalle listalle ei Harjoittele-painiketta (omat.js)
  const emptyOwn = listId.startsWith("oma-") && !(sanastoLists().find((l) => l.id === listId)?.rows.length);
  const harj = typeof harjListButton === "function" && !emptyOwn ? harjListButton(listId === "kellonajat" ? "kello" : listId) : "";
  const mode = settings.game === false ? null : SANASTO_GAME[listId];  // Pelit pois Työkaluista: ei Pelaa-painiketta
  // Inarinsaameksi vain pelit, joilla on inarin sanat (minipeli.json smn.cats); muuten painike avaisi vain pelivalikon
  // (Lähellä ja kaukana, järjestysluvut, kello). Ennen pelidatan latausta tunnettu luettelo.
  const smnOk = (m) => (typeof peli !== "undefined" && peli && peli.smn ? (peli.smn.cats[m] || []).length > 0 : SANASTO_GAME_SMN.includes(m));
  const play = mode && (sanastoSami() === "sme" || smnOk(mode)) && typeof peliOpenMode === "function"
    ? `<button type="button" class="sanasto-play" data-peli="${mode}">${typeof PELI_ICON !== "undefined" ? PELI_ICON : ""}<span>${esc(t("sanastoPlay"))}</span></button>` : "";
  // Omat listat: ratas ja jako; valmiit listat: linkin jako (omat.js)
  const om = sanastoSami() === "sme" && window.omListActions ? window.omListActions(listId) : "";
  return (harj || play || om ? `<div class="sanasto-actions">${harj}${play}${om}</div>` : "") + (window.omListIntro ? window.omListIntro(listId) : "");
}

function sanastoOpenCard(id, word) {
  if (sanastoAuki) sanastoKeepScroll(sanastoAuki);
  sanastoStopAudio();
  closeFormPop();
  let index = queryDatabase(word).findIndex((r) => r.id === Number(id));
  // Omistusliitemuoto (eadnán) ilman ladattua omistusliitedataa (verkkoversio): perusmuodon kortti (eadni)
  if (index < 0 && id) {
    const base = (all("SELECT sme_lemma FROM dictionary WHERE id = ?", [Number(id)])[0] || {}).sme_lemma;
    const i2 = base ? queryDatabase(base).findIndex((r) => r.id === Number(id)) : -1;
    if (i2 >= 0) { word = base; index = i2; }
  }
  sanastoCardHash = null;
  $("sanasto-view").hidden = true;
  search(word, Math.max(index, 0));
  sanastoReturnHash = location.hash;
}

// Kellonaika: Biret sanoo ajan, osoittimet kiertyvät 12:sta aikaan ja kehä täyttyy puheen ajan; toinen napautus
// pysäyttää (2026-11-23; ei yleistä soitinkehää, joka peitti kellon)
let sanastoClockAudio = null, sanastoClockCard = null;
function sanastoClockStop() {
  if (sanastoClockAudio) { sanastoClockAudio.pause(); sanastoClockAudio = null; }
  if (sanastoClockCard) { sanastoClockCard.classList.remove("playing"); sanastoClockCard = null; }
}
function sanastoClockPlay(card) {
  const same = sanastoClockCard === card;
  sanastoStopAudio();
  sanastoClockStop();
  if (same) return;
  const dur = Math.max(0.8, (sanastot.find((l) => l.id === "kellonajat")?.rows[+card.dataset.clock]?.d || 1.6));
  card.style.setProperty("--kdur", `${dur}s`);
  void card.offsetWidth;  // animaatio alkaa alusta myös toisella napautuksella
  card.classList.add("playing");
  sanastoClockCard = card;
  if (typeof canOpus === "undefined" || !canOpus) { setTimeout(() => sanastoClockCard === card && sanastoClockStop(), dur * 1000 + 600); return; }
  const a = satniVoicedAudio(`audio/w/kello-${card.dataset.clock}-sme.ogg`, (v) => `audio/w/kello-${card.dataset.clock}-sme-${v}.ogg`);
  sanastoClockAudio = a;
  a.addEventListener("loadedmetadata", () => { if (isFinite(a.duration) && a.duration > 0) card.style.setProperty("--kdur", `${a.duration}s`); });
  a.addEventListener("ended", () => setTimeout(() => { if (sanastoClockCard === card) sanastoClockStop(); }, 500));
  a.play().catch(() => setTimeout(() => { if (sanastoClockCard === card) sanastoClockStop(); }, dur * 1000));
}

// Kellonaika isona (käyttäjä 2026-11-23): kortti tulee nopeasti eteen, osoittimet kiertyvät 12:sta aikaan ja Biret
// sanoo ajan, sitten kello palaa korttiin itsestään. Uudelleen kuuleminen = uusi napautus. Napautus kesken sulkee.
// <dialog>: Takaisin-ele ja verkkoversion Takaisin sulkevat sen kuten muutkin ikkunat.
const CZ_MOVE = 180;  // ms eteen ja takaisin
function sanastoClockZoom(card) {
  sanastoStopAudio();
  sanastoClockStop();
  const l = sanastot.find((x) => x.id === "kellonajat"), r = l && l.rows[+card.dataset.clock];
  if (!r) return;
  let dlg = $("clock-zoom");
  if (!dlg) {
    dlg = document.createElement("dialog");
    dlg.id = "clock-zoom";
    dlg.className = "clock-zoom";
    dlg.innerHTML = `<div class="cz-in"><div class="cz-clock"></div><p class="cz-sme" lang="se"></p><p class="cz-ui"></p></div>`;
    document.body.appendChild(dlg);
    dlg.addEventListener("click", () => dlg.close());
    dlg.addEventListener("close", () => { clearTimeout(dlg._t); sanastoClockStop(); dlg.className = "clock-zoom"; });
  }
  clearTimeout(dlg._t);
  dlg.querySelector(".cz-clock").innerHTML = kelloSvg(r.clock[0], r.clock[1], "kello big", true);
  dlg.querySelector(".cz-sme").textContent = `Diibmu lea ${r.sme[0].w[0]}.`;
  dlg.querySelector(".cz-ui").textContent = ((r[sanastoLang()] || r.fi || [])[0]) || "";
  const dur = Math.max(0.8, r.d || 1.6);
  dlg.style.setProperty("--kdur", `${dur}s`);
  dlg.className = "clock-zoom pre";  // osoittimet 12:ssa eteen tullessa
  if (!dlg.open) dlg.showModal();
  const box = dlg.querySelector(".cz-in"), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fly = (toCard) => {  // FLIP: kortin kellon paikka <-> keskellä
    const from = card.querySelector("svg").getBoundingClientRect(), big = dlg.querySelector(".cz-clock").getBoundingClientRect();
    box.style.transition = "none";
    const at = `translate(${from.left + from.width / 2 - (big.left + big.width / 2)}px, ${from.top + from.height / 2 - (big.top + big.height / 2)}px) scale(${from.width / big.width})`;
    if (!toCard) { box.style.transform = at; box.style.opacity = "0.4"; void box.offsetWidth; }
    box.style.transition = `transform ${CZ_MOVE}ms cubic-bezier(.2, .8, .2, 1), opacity ${CZ_MOVE}ms`;
    box.style.transform = toCard ? at : "";
    box.style.opacity = toCard ? "0" : "1";
  };
  const start = () => {
    if (!dlg.open) return;
    dlg.className = "clock-zoom playing";
    let done = false;
    const finish = () => {
      if (done || !dlg.open) return;
      done = true;
      dlg._t = setTimeout(() => {
        if (!dlg.open) return;
        if (reduce) return dlg.close();
        dlg.classList.add("leaving");
        fly(true);
        dlg._t = setTimeout(() => dlg.open && dlg.close(), CZ_MOVE);
      }, 250);
    };
    if (typeof canOpus !== "undefined" && canOpus) {
      const a = satniVoicedAudio(`audio/w/kello-${card.dataset.clock}-sme.ogg`, (v) => `audio/w/kello-${card.dataset.clock}-sme-${v}.ogg`);
      sanastoClockAudio = a;
      a.addEventListener("ended", finish);
      a.play().catch(() => {});
    }
    dlg._t = setTimeout(finish, (dur + 0.6) * 1000);  // varmistus (ei ääntä tai ended ei tule)
  };
  if (reduce) return start();
  fly(false);
  dlg._t = setTimeout(start, CZ_MOVE);
}

function bindSanastot() {
  if (!$("sanasto-view")) return;
  // Kellonaika soittaa Biretin lauseen; Pelaa avaa listan pelitilan (2026-11-23)
  $("sanasto-body").addEventListener("click", (e) => {
    const c = e.target.closest("[data-clock]");
    if (c) { sanastoClockZoom(c); return; }
    const g = e.target.closest("[data-peli]");
    if (g && typeof peliOpenMode === "function") { sanastoStopAudio(); peliOpenMode(g.dataset.peli); }
  });
  $("sanasto-btn").onclick = openSanastot;
  // Harjoitus yläpalkissa (leveä näyttö, käyttäjä 07.12.), kuten alapalkissa
  if ($("harj-btn")) $("harj-btn").onclick = () => { if ($("harj") && !$("harj").hidden) return; closeAllViews(); openHarjAlone(); };
  $("sanasto-ohje").onclick = () => { const O = t("ssOhje"); mvOhje({ otsikko: O.o, rivit: [[MV_OI.lista, "b"], [MV_OI.sormi, "v"], [MV_OI.kuul, "g"], [MV_OI.plus, "r"]].map((x, i) => (i === 1 && sanastoSami() === "smn" ? [...x, O.r[1][0], t("sanastoHelpSmn")] : i === 2 && settings.game === false ? [...x, ...O.h] : [...x, ...O.r[i]])) }); };
  $("sanasto-close").onclick = () => { sanastoStopAudio(); closeFormPop(); hideSanastot(); };
  $("sanasto-back").onclick = () => { sanastoStopAudio(); sanastoAuki = null; renderSanastoGrid(); };
  $("sanasto-speak").onclick = sanastoSpeakAll;
  // Esc avoimessa ikkunassa (virheilmoitus) sulkee vain ikkunan, ei listaa sen takana
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open]") && closeSanastot()) e.preventDefault();
  });
  // Sovellus taustalle (kotinäppäin, näyttö kiinni): äänilista pysähtyy, ettei se jää soimaan ilman pysäytyspainiketta
  document.addEventListener("visibilitychange", () => { if (document.hidden) sanastoStopAudio(); });
  overlayLayerFns.push(() => (!$("sanasto-view").hidden && sanastoAuki ? 1 : 0));  // lista ruudukon päällä (app.js)
  const closeOcrBase = window.closeOcr;
  // Androidin takaisin-ele: ensin avoin ikkuna (esim. virheilmoitus), sitten sanastot
  const closeDialog = () => { const d = topDialog(); if (d) d.close(); return !!d; };
  window.closeOcr = () => closeDialog() || closeSanastot() || (closeOcrBase ? closeOcrBase() : false);
  const backBase = window.backToOcr;
  window.backToOcr = () => {
    if (sanastoReturnHash && location.hash === sanastoReturnHash) {
      sanastoCardHash = sanastoReturnHash;
      sanastoReturnHash = null;
      openSanastot();
      window.harjReturnSaved?.(sanastoCardHash);
      return true;
    }
    return backBase ? backBase() : false;
  };
  // Selaimen takaisin-painike (verkkosovellus): Android hoitaa saman backToOcr:llä ennen historiaa
  window.addEventListener("popstate", () => {
    sanastoStopAudio();
    if (sanastoReturnHash && location.hash !== sanastoReturnHash) { const h = sanastoReturnHash; sanastoReturnHash = null; openSanastot(); setTimeout(() => window.harjReturnSaved?.(h), 0); }  // sovelluksen oma popstate-käsittely ensin
  });
  // Esc listasta avatulla sanakortilla palaa listaan kuten selaimen Takaisin (koko testi 14.12.: Esc ei tehnyt mitään)
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || e.defaultPrevented || !sanastoReturnHash || location.hash !== sanastoReturnHash) return;  // listasta avattu kortti näkyvissä
    if (document.querySelector("dialog[open]") || (typeof drawerOpen === "function" && drawerOpen()) || $("word").hidden) return;
    const el = document.activeElement;
    if (el && /^(INPUT|TEXTAREA)$/.test(el.tagName) && el.value) return;  // kentän Esc tyhjentää ensin
    e.preventDefault();
    history.back();
  });
  let press = null, longDone = false;
  const body = $("sanasto-body");
  body.addEventListener("pointerdown", (e) => {
    const w = e.target.closest(".sw[data-id]");
    longDone = false;
    if (!w) return;
    press = setTimeout(() => { longDone = true; sanastoOpenCard(w.dataset.id, w.dataset.say); }, 550);
  });
  const cancel = () => { clearTimeout(press); press = null; };
  body.addEventListener("pointerup", cancel);
  body.addEventListener("pointerleave", cancel);
  body.addEventListener("pointercancel", cancel);
  body.addEventListener("contextmenu", (e) => { if (e.target.closest(".sw")) e.preventDefault(); });
  // Sanat näppäimistöllä: Enter tai välilyönti avaa kuplan (QoL 18.12.)
  body.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches?.(".sw[role=button]")) { e.preventDefault(); e.target.click(); }
  });
  body.addEventListener("click", (e) => {
    const osio = e.target.closest("[data-ss]");
    if (osio) return sanastoAvaa(osio.dataset.id);
    const tile = e.target.closest(".pl-laatta[data-list], .sn-btn[data-list], .kg-sug[data-list]");
    if (tile) { if (!sanastoAuki) sanastoKeepScroll("grid"); return renderSanasto(tile.dataset.list); }
    const lang = e.target.closest(".pl-opt");
    if (lang) { try { localStorage.setItem("satni-peli-sami", JSON.stringify(lang.dataset.sami)); } catch (err) { /* ei tallennusta */ } if (typeof syncBottomNav === "function") syncBottomNav(); return renderSanastoGrid(); }
    if (e.target.closest(".sanasto-report-link")) { e.preventDefault(); return sanastoReport(); }
    const play = e.target.closest(".nt-play");
    if (play) {
      const same = sanastoAudioBtn === play;
      sanastoStopAudio();
      if (!same) sanastoPlayAudio(play.dataset.audio, play);
      return;
    }
    // Sanan napautus avaa kuplan (kuuntele, kopioi, sanakortti); uusi napautus samaan sanaan sulkee sen
    const w = e.target.closest(".sw");
    if (!w || longDone) return;
    sanastoStopAudio();
    if (w === formPopTarget) closeFormPop(); else sanastoOpenPop(w);
  });
  // Kuplan sanakorttipainike (kuuntelu ja kopiointi: app.js bindFormPop)
  $("form-pop").addEventListener("click", (e) => {
    const w = formPopTarget;
    if (!e.target.closest(".b-open") || !w || !w.closest("#sanasto-body")) return;
    closeFormPop();
    sanastoOpenCard(w.dataset.id, w.dataset.say);
  });
}

// Listan oman rivin käännös kuplaan, kun sanakirjassa ei ole käyttöliittymän kielen käännöstä (BETA-testi 16.12.:
// englanniksi badjeolmmoš, guohtun ja skuvlabeaivi näyttivät kuplan ilman merkitystä, vaikka rivillä oli käännös)
function sanastoRowGloss(w) {
  if (!w.closest("#sanasto-body") || !sanastoAuki) return "";
  const lang = sanastoLang(), l = sanastoLists().find((x) => x.id === sanastoAuki);
  const has = (x) => (x?.w || []).includes(w.dataset.say);
  const row = l?.rows?.find((r) => Array.isArray(r.sme) && r.sme.some(has));
  const own = row?.sme.find(has)?.[lang];  // sanan oma käännös (rivillä voi olla useita saamen sanoja)
  if (typeof own === "string" && own.trim()) return own.trim();
  return row && Array.isArray(row[lang]) ? row[lang].map((x) => (x || "").trim()).filter(Boolean).slice(0, 2).join(", ") : "";
}
// Sanakortin muodon kupla (app.js: #form-pop) myös sanastojen sanoille, lisänä sanakortin avaus
function sanastoOpenPop(w) {
  closeFormPop();
  const pop = $("form-pop");
  formPopTarget = w;
  sanastoLastWord = w.dataset.say;
  w.dataset.speak = w.dataset.say;
  w.classList.add("picked");
  // Merkitys ja taivutetun muodon perusmuoto kuplaan (käyttäjätesti 2026-11-30: kuplassa oli vain sana, muodon
  // napautus avasi perusmuodon kortin selittämättä)
  let gloss = "";
  if (w.dataset.id && sanastoSami() !== "smn") {
    const col = LANGUAGES[uiTransLang()]?.col || "finnish_translation";
    const r = all(`SELECT sme_lemma, ${col} AS tr FROM dictionary WHERE id = ?`, [Number(w.dataset.id)])[0];
    if (r) {
      const tr = splitList(r.tr || "").slice(0, 2).join(", ") || sanastoRowGloss(w);
      const base = fold(r.sme_lemma) !== fold(w.dataset.say) ? r.sme_lemma : "";
      gloss = [base ? `← ${base}` : "", tr].filter(Boolean).join(" · ");
    }
  }
  if (!gloss && sanastoSami() !== "smn") gloss = sanastoRowGloss(w);
  pop.innerHTML = `<span class="b-word" lang="${sanastoSami() === "smn" && w.closest("#sanasto-view") ? "smn" : "se"}">${esc(w.dataset.say)}${gloss ? `<small class="b-gloss">${esc(gloss)}</small>` : ""}</span>`
    + (sanastoSami() === "smn" ? "" : `<button class="b-speak" aria-label="${esc(t("listenTo", w.dataset.say))}">${SPEAK_ICON}</button>`)
    + `<button class="b-copy" aria-label="${esc(t("copy"))}">${COPY_ICON}</button>`
    + (w.dataset.id ? `<button class="b-open" aria-label="${esc(t("sanastoCard"))}">${OPEN_ICON}</button>` : "") + (window.karttaPopButton ? window.karttaPopButton(w) : "") + (window.omPopButton ? window.omPopButton(w) : "") + FORM_POP_REPORT();
  pop.hidden = false;
  placeFormPop();
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindSanastot); else bindSanastot();

// Sanakortin "Listoissa: … ›" -linkki (app.js renderPhraseCard): lista avataan kortin päälle ilman osoitteen vaihtoa,
// jotta Takaisin palaa kortille (verkkotesti 17.12. L06: #/sanasto/-osoite korvattiin tyhjällä, ja Takaisin vei aloitussivulle)
document.addEventListener("click", (e) => {
  const a = e.target.closest?.('a[href^="#/sanasto/"]');
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (!/^#\/sana\//.test(location.hash) || !$("sanasto-view").hidden || a.closest("#sanasto-view, dialog")) return;
  e.preventDefault();
  let id = a.getAttribute("href").slice("#/sanasto/".length);
  try { id = decodeURIComponent(id); } catch (err) { /* sellaisenaan */ }
  loadSanastot().catch(() => {}).then(() => {
    if (sanastoLists().some((l) => l.id === id)) { sanastoAuki = id; sanastoFromCard = true; }
    openSanastot();
  });
});
