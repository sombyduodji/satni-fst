/* Sápmi (käyttäjä 27.12.2026): oma osio Lisää-valikossa, paikat kartalla saameksi, Karttapeli ja Näytä kartalla -painike.
   Paikat web/kartta.json (kartta_data.py), pohja web/kartta-pohja.json (kartta_pohja.py): Kartverket, Maanmittauslaitos, Natural Earth. Ladataan vasta, kun kartta avataan.
   Piirto canvasille; lähentäessä nimiä tulee lisää tärkeyden mukaan, oman listan paikat ensin. */
"use strict";
const KARTTA_T = {
  fi: { show: "Näytä kartalla", cardS: "kaikki muodot", favS: "tallenna paikka", more: "Lue lisää ja lähteet", sub: "Paikat kartalla saameksi", what2: "Mitä kartta näyttää", names: "Nimiä kartalla", few: ["Vähän", "Sopivasti", "Paljon"], kinds: [["Kylät ja kaupungit"], ["Vedet", "Järvet, joet, lahdet"], ["Tunturit ja vaarat"], ["Niemet, saaret ja suot", "Näkyvät, kun zoomaat lähelle"], ["Nähtävyydet", "Kirkot, museot, puistot ja perinteiset paikat"]], fav: "Suosikki", play: "Pelaa", same: (n) => `${n} paikkaa samalla nimellä. Valitse yksi.`,
    story: "Paikan tarina", events: "Tapahtumia", sources: "Lähteet", langs: "Kartan kielet", langHelp: "Pohjoissaame näytetään ensin. Pisteviiva nimen alla: muu saamen kieli.", mostly: ["", "inarinsaamea", "koltansaamea", "luulajansaamea", "eteläsaamea"].map((x) => `Täällä paikannimet ovat enimmäkseen ${x}`), site: "Virallinen sivu", reg: "Rekisterin sivu", near: "Samassa paikassa",
    marks: ["", "vanha poroaita tai erotuspaikka", "talvi- tai kesäkylä", "inarinsaamelaisten vuotuismuuton paikka", "kolttasaamelaisten asutuspaikka", "vanha saamelaisasutus", "saamelainen kulttuuriympäristö", ""], trad: "Perinteinen paikka", herit: "Perintökohde",
    game: "Karttapeli", tap: "Napauta kartalta", what: "Mikä paikka tämä on saameksi?", was: "Se oli", green: "vihreä piste", right: "Oikea vastaus:", ok: "Oikein!", next: "Jatka", dot: "Piste", streak: "Pisteet", best: "Paras", lives: "Elämät", over: "Peli päättyi", newBest: "Uusi ennätys!", again2: "Pelaa uudelleen", toMap: "Kartalle", miss: "Kertaa nämä", set: "Pelin asetukset", way: "Tehtävät", ways: ["Molemmat", "Etsi kartalta", "Valitse nimi"], sound: "Äänet", on: "Päällä", off: "Pois",
    aria: "Sápmi, kartta", help: "Nuolinäppäimet siirtävät karttaa, + ja − muuttavat kokoa, Enter avaa keskimmäisen paikan.",
    inn: "Lähennä", out: "Loitonna", all: "Koko kartta", find: "Hae paikkaa", none: "Ei löytynyt", and: "ja", kunta: "Kunta", close: "Sulje", card: "Avaa sanakortti",
    load: "Ladataan karttaa…", fail: "Karttaa ei voitu ladata.", again: "Yritä uudelleen", maa: { N: "Norja", F: "Suomi", S: "Ruotsi", R: "Venäjä", B: "Norja ja Suomi" } },
  nb: { show: "Vis på kartet", cardS: "alle former", favS: "lagre stedet", more: "Les mer og kilder", sub: "Steder på kartet på samisk", what2: "Hva kartet viser", names: "Navn på kartet", few: ["Få", "Passe", "Mange"], kinds: [["Bygder og byer"], ["Vann", "Innsjøer, elver, viker"], ["Fjell og åser"], ["Nes, øyer og myrer", "Vises når du zoomer langt inn"], ["Severdigheter", "Kirker, museer, parker og tradisjonelle steder"]], fav: "Favoritt", play: "Spill", same: (n) => `${n} steder med samme navn. Velg ett.`,
    story: "Stedets historie", events: "Arrangementer", sources: "Kilder", langs: "Språk på kartet", langHelp: "Nordsamisk vises først. Prikket linje under navnet: et annet samisk språk.", mostly: ["", "enaresamisk", "skoltesamisk", "lulesamisk", "sørsamisk"].map((x) => `Her er stedsnavnene for det meste på ${x}`), site: "Offisiell side", reg: "Registerside", near: "På samme sted",
    marks: ["", "gammelt reingjerde eller skilleplass", "vinter- eller sommerbygd", "enaresamisk sesongboplass", "skoltesamisk bosted", "gammel samisk bosetning", "samisk kulturmiljø", ""], trad: "Tradisjonelt sted", herit: "Kulturminne",
    game: "Kartspill", tap: "Trykk på kartet", what: "Hva heter dette stedet på samisk?", was: "Det var", green: "grønn prikk", right: "Riktig svar:", ok: "Riktig!", next: "Fortsett", dot: "Prikk", streak: "Poeng", best: "Beste", lives: "Liv", over: "Spillet er slutt", newBest: "Ny rekord!", again2: "Spill igjen", toMap: "Til kartet", miss: "Øv på disse", set: "Spillinnstillinger", way: "Oppgaver", ways: ["Begge", "Finn på kartet", "Velg navnet"], sound: "Lyder", on: "På", off: "Av",
    aria: "Sápmi, kart", help: "Piltastene flytter kartet, + og − endrer størrelsen, Enter åpner stedet i midten.",
    inn: "Zoom inn", out: "Zoom ut", all: "Hele kartet", find: "Finn et sted", none: "Ingen treff", and: "og", kunta: "Kommune", close: "Lukk", card: "Åpne ordkortet",
    load: "Laster kartet…", fail: "Kartet kunne ikke lastes.", again: "Prøv igjen", maa: { N: "Norge", F: "Finland", S: "Sverige", R: "Russland", B: "Norge og Finland" } },
  en: { show: "Show on map", cardS: "all forms", favS: "save the place", more: "Read more and sources", sub: "Places on the map in Sámi", what2: "What the map shows", names: "Names on the map", few: ["Few", "Medium", "Many"], kinds: [["Villages and towns"], ["Waters", "Lakes, rivers, bays"], ["Fells and hills"], ["Headlands, islands and bogs", "Shown when you zoom in close"], ["Sights", "Churches, museums, parks and traditional places"]], fav: "Favourite", play: "Play", same: (n) => `${n} places with the same name. Choose one.`,
    story: "The story of this place", events: "Events", sources: "Sources", langs: "Languages on the map", langHelp: "North Sámi is shown first. A dotted line under a name: another Sámi language.", mostly: ["", "Inari", "Skolt", "Lule", "South"].map((x) => `Place names here are mostly in ${x} Sámi`), site: "Official page", reg: "Register page", near: "In the same place",
    marks: ["", "old reindeer fence or roundup site", "winter or summer village", "seasonal home of Inari Sámi families", "Skolt Sámi settlement", "old Sámi settlement", "Sámi cultural environment", ""], trad: "Traditional place", herit: "Heritage site",
    game: "Map game", tap: "Tap on the map", what: "What is this place called in Sámi?", was: "That was", green: "green dot", right: "Right answer:", ok: "Right!", next: "Continue", dot: "Dot", streak: "Score", best: "Best", lives: "Lives", over: "Game over", newBest: "New best!", again2: "Play again", toMap: "To the map", miss: "Practise these", set: "Game settings", way: "Tasks", ways: ["Both", "Find on the map", "Choose the name"], sound: "Sounds", on: "On", off: "Off",
    aria: "Sápmi, map", help: "Arrow keys move the map, + and − zoom, Enter opens the place in the middle.",
    inn: "Zoom in", out: "Zoom out", all: "Whole map", find: "Find a place", none: "No matches", and: "and", kunta: "Municipality", close: "Close", card: "Open word card",
    load: "Loading the map…", fail: "The map could not be loaded.", again: "Try again", maa: { N: "Norway", F: "Finland", S: "Sweden", R: "Russia", B: "Norway and Finland" } },
};
// Lajit samassa järjestyksessä kuin kartta_data.py: LAJIT
const KARTTA_LAJIT = {
  fi: ["kunta", "kaupunki", "kylä", "talo tai tila", "järvi", "joki", "puro", "lahti", "vuono", "salmi", "koski", "suvanto", "tunturi tai vaara", "mäki tai rinne", "niemi", "saari", "laakso tai kuru",
    "sola tai kannas", "suo", "metsä", "kangas tai niitty", "ranta", "kivi", "alue", "suojelualue", "tupa", "jäätikkö", "polku tai kulkureitti", "matalikko tai luoto", "muu paikka", "meri", "lähde", "maakunta", "kirkko", "museo", "kulttuuri- tai hallintotalo", "perintökohde"],
  nb: ["kommune", "by", "bygd", "gård", "innsjø", "elv", "bekk", "vik", "fjord", "sund", "stryk eller foss", "stilleflytende elv", "fjell", "høyde eller li", "nes", "øy", "dal eller kløft",
    "skar eller eid", "myr", "skog", "mo eller eng", "strand", "stein", "område", "verneområde", "hytte", "isbre", "sti eller ferdselsvei", "grunne eller skjær", "annet sted", "hav", "kilde", "fylke", "kirke", "museum", "kultur- eller forvaltningsbygg", "kulturminne"],
  en: ["municipality", "town", "village", "farm", "lake", "river", "stream", "bay", "fjord", "strait", "rapids or waterfall", "slow part of a river", "fell or mountain", "hill or slope", "headland", "island", "valley or gorge",
    "mountain pass or isthmus", "bog", "forest", "heath or meadow", "shore", "stone", "area", "nature reserve", "cabin", "glacier", "path or route", "shoal or rock", "other place", "sea", "spring", "county", "church", "museum", "culture or public building", "heritage site"],
};
const KARTTA_VESI = new Set([4, 5, 6, 7, 8, 9, 10, 11, 28, 30, 31]), KARTTA_ASUTUS = new Set([0, 1, 2, 3, 32]), KARTTA_TUNTURI = new Set([12, 13]);
// Ryhmät "Mitä kartta näyttää" -paneelissa: 0 kylät ja kaupungit, 1 vedet, 2 tunturit ja vaarat, 3 niemet, saaret, suot ja muut
// 4 nähtävyydet: puistot ja lajit 33–36
const KARTTA_NAHT = new Set([24, 33, 34, 35, 36]);
const karttaRyhma = (l) => (KARTTA_NAHT.has(l) ? 4 : KARTTA_ASUTUS.has(l) ? 0 : l === 28 ? 3 : KARTTA_VESI.has(l) ? 1 : KARTTA_TUNTURI.has(l) ? 2 : 3);
const KARTTA_KIELET = ["sme", "smn", "sms", "smj", "sma"];
const kT = () => KARTTA_T[sanastoLang()];

let karttaEnimm = 0;     // muu saamen kieli, jolla useimmat näkyvät nimet ovat (0 = ei ilmoitusta)
let karttaMonta = [], karttaD = null, karttaLataus = null;
let karttaV = null;      // näkymä { x, y, k }: keskipiste karttayksiköissä (50 m), k = CSS-pikseliä / yksikkö
let karttaSel = -1, karttaUi = null;
let karttaViime = -1;    // haettu tai Näytä kartalla -paikka: nimi jää näkyviin, kun kortti suljetaan

// Pohja (kartta-pohja.json, kartta_pohja.py): renkaat ja viivat erotuksina, yksikkö 1/u. Pisteet 64:n paloissa, joilla on
// ympäröivä suorakulmio: ruudun ulkopuolinen pala piirretään yhtenä janana, joten vain näkyvät pisteet maksavat jotain.
const KARTTA_PALA = 64;
function karttaPohjaPura(d) {
  const pura = (L) => L.map((a) => {
    const n = a.length / 2, p = new Int32Array(a.length), m = Math.ceil(n / KARTTA_PALA), c = new Int32Array(4 * m), b = [1e9, 1e9, -1e9, -1e9]; let x = 0, y = 0;
    for (let j = 0, i = 0; j < m; j++) {
      let x0 = i ? x : 1e9, y0 = i ? y : 1e9, x1 = i ? x : -1e9, y1 = i ? y : -1e9;  // edellisen palan loppupiste mukaan
      for (const e = Math.min(n, i + KARTTA_PALA); i < e; i++) { x += a[2 * i]; y += a[2 * i + 1]; p[2 * i] = x; p[2 * i + 1] = y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      c.set([x0, y0, x1, y1], 4 * j); b[0] = Math.min(b[0], x0); b[1] = Math.min(b[1], y0); b[2] = Math.max(b[2], x1); b[3] = Math.max(b[3], y1);
    }
    return { p, c, b };
  });
  return { u: d.u, maa: pura(d.maa), jarvet: pura(d.jarvet), joet: pura(d.joet), rajat: pura(d.rajat), isot: pura(d.tiet[0]), tiet: pura(d.tiet[1]) };
}
// Näkyvän alueen polku; pidetään, kunnes näkymä siirtyy sen reunan yli tai suurennos muuttuu selvästi. pienin = pienin koko pikseleinä
function karttaPolku(nimi, v, w, h, umpi, pienin) {
  const D = karttaD, u = D.pohja.u, k = v.k / u, x = v.x * u, y = v.y * u, a = w / 2 / k, b = h / 2 / k, o = D.polut[nimi];
  if (o && x - a >= o.x0 && x + a <= o.x1 && y - b >= o.y0 && y + b <= o.y1 && k / o.k < 1.5 && k / o.k > .67) return o.polku;
  const V = 5 / k, x0 = x - a * 1.5 - V, x1 = x + a * 1.5 + V, y0 = y - b * 1.5 - V, y1 = y + b * 1.5 + V, P = new Path2D(), ohi = .8 / k;
  for (const { p, c, b: q } of D.pohja[nimi]) {
    if (q[2] < x0 || q[0] > x1 || q[3] < y0 || q[1] > y1 || Math.max(q[2] - q[0], q[3] - q[1]) * k < pienin) continue;
    const n = p.length / 2; let lx = p[0], ly = p[1]; P.moveTo(lx, ly);
    for (let j = 0, i = 0; i < n; j++) {
      const e = Math.min(n, i + KARTTA_PALA), z = 4 * j;
      if (c[z + 2] < x0 || c[z] > x1 || c[z + 3] < y0 || c[z + 1] > y1) { i = e; lx = p[2 * e - 2]; ly = p[2 * e - 1]; P.lineTo(lx, ly); continue; }
      for (; i < e; i++) { const px = p[2 * i], py = p[2 * i + 1]; if (Math.abs(px - lx) + Math.abs(py - ly) >= ohi || i === n - 1) { P.lineTo(px, py); lx = px; ly = py; } }
    }
    if (umpi) P.closePath();
  }
  D.polut[nimi] = { x0: x - a * 1.5, x1: x + a * 1.5, y0: y - b * 1.5, y1: y + b * 1.5, k, polku: P };
  return P;
}
function karttaPura(d, pohja) {
  const N = d.x.length, n = d.n.split("\n"), o = d.o.split("\n");
  const koh = new Map((d.koh || []).map(([i, merkki, url, ...nimet]) => [i, { merkki, url, nimet: nimet.length ? nimet : null }]));
  const l = d.l.map((v) => v % 100), kylat = [];  // nähtävyyden vieressä olevat kylät: nimi ennen nähtävyyttä
  for (let i = 0; i < N; i++) if (l[i] < 3) kylat.push(i);
  const ensin = new Set(); for (const i of koh.keys()) if (l[i] > 32) for (const j of kylat) if (Math.abs(d.x[i] - d.x[j]) < 500 && Math.abs(d.y[i] - d.y[j]) < 120) ensin.add(j);
  return { koh, ensin, w: d.w, h: d.h, N, n: n.map((s) => s.split("|")), o, x: Int32Array.from(d.x), y: Int32Array.from(d.y), l, kk: d.l.map((v) => v >= 100),
    t: Uint8Array.from(d.t, Number), k: d.k, m: d.m, oma: d.oma, kunnat: d.kunnat, maanimet: d.maanimet, pohja: karttaPohjaPura(pohja), polut: {} };
}
const karttaTarinat = () => fetch("kartta-tarinat.json").then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(() => ({}));  // paikkojen tarinat: { "nimi|laji|maa": { fi, nb, en, s: lähteet } }
function karttaLataa() {
  if (!karttaLataus) karttaLataus = Promise.all(["kartta.json", "kartta-pohja.json"].map((f) => fetch(f).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })))
    .then(async ([d, p]) => { const D = karttaPura(d, p); let tar; [D.sanat, tar] = await Promise.all([karttaSanatLataa(), karttaTarinat()]);
      D.tarina = new Map(); if (Object.keys(tar).length) for (let i = 0; i < D.N; i++) if (D.t[i] < 5) { const x = tar[`${D.n[i].find(Boolean)}|${D.l[i]}|${D.m[i]}`]; if (x) D.tarina.set(i, x); }
      karttaD = D; return D; }).catch((e) => { karttaLataus = null; throw e; });
  return karttaLataus;
}
// Näytettävät saamen kielet: pohjoissaame aina, muut kartan oman valinnan mukaan (ei hakukielten)
const karttaKielet = () => { const pois = (karttaUi?.val || karttaValinnat()).kpois; return KARTTA_KIELET.map((l) => l === "sme" || !pois.includes(l)); };
function karttaNimet() {  // paikan nimi kartalla: ensimmäinen valittu kieli; -1 = ei valittua kieltä, paikkaa ei näytetä
  const on = karttaKielet(), key = on.join();
  if (karttaD.key === key) return;
  karttaD.key = key;
  karttaD.kieli = Int8Array.from(karttaD.n, (a) => a.findIndex((s, i) => s && on[i])); karttaEnimm = 0;
}

const karttaIkoni = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
function karttaSulje() { cancelAnimationFrame(karttaAnim); karttaUi?.ro?.disconnect(); karttaUi = null; }

function karttaPiirraNakyma(sitten) {  // kartta Sápmi-näkymään; sitten() ajetaan, kun aineisto on valmis
  const T = kT(), body = $("sapmi-body");
  karttaSulje();
  body.innerHTML = `<div class="kartta" id="kartta">
    <canvas id="kartta-c" tabindex="0" role="application" aria-label="${esc(T.aria)}. ${esc(T.help)}"></canvas>
    <div class="kartta-yla"><div class="kartta-haku">${karttaIkoni('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>')}<input id="kartta-q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="${esc(T.find)}" aria-label="${esc(T.find)}"></div>
      <div id="kartta-os" class="kartta-os" hidden></div>
</div>
    <div class="kartta-napit"><button type="button" id="sapmi-ohje" class="kartta-kerros" aria-haspopup="dialog" aria-label="${esc(t("helpBtn"))}" title="${esc(t("helpBtn"))}"${karttaPeli ? " hidden" : ""}>?</button><button type="button" id="kartta-kerros" class="kartta-kerros" aria-haspopup="dialog" aria-expanded="false" aria-label="${esc(T.what2)}" title="${esc(T.what2)}">${karttaIkoni('<path d="M12 3 3 8l9 5 9-5zM3 12.500l9 5 9-5M3 17l9 5 9-5"/>')}</button><div class="kartta-z"><button type="button" data-kz="1" aria-label="${esc(T.inn)}" title="${esc(T.inn)}">${karttaIkoni('<path d="M12 5v14M5 12h14"/>')}</button><button type="button" data-kz="-1" aria-label="${esc(T.out)}" title="${esc(T.out)}">${karttaIkoni('<path d="M5 12h14"/>')}</button></div></div>
    <div id="kartta-tausta" hidden></div>
    <div id="kartta-kortti" class="kartta-kortti" role="region" aria-live="polite" hidden></div>
    <p id="kartta-enimm" class="kartta-enimm" role="status" hidden></p>
    <p class="kartta-lahde">© Kartverket · © Maanmittauslaitos · Natural Earth</p>
    <div id="kartta-nakyy" class="kartta-kortti kartta-nakyy" role="dialog" aria-label="${esc(T.what2)}" hidden></div>
    <p id="kartta-tila" class="kartta-tila" role="status">${esc(T.load)}</p></div>`;
  const ui = karttaUi = { box: $("kartta"), c: $("kartta-c") };
  const valmis = () => {
    if (karttaUi !== ui) return;
    $("kartta-tila").hidden = true;
    karttaNimet(); karttaSido(ui); karttaKoko(ui);
    if (sitten) sitten(); else if (karttaMonta.length) karttaMontaKortti(); else if (karttaSel >= 0) karttaValitse(karttaSel);
  };
  if (karttaD) return valmis();
  karttaLataa().then(valmis).catch(() => {
    if (karttaUi !== ui) return;
    $("kartta-tila").innerHTML = `${esc(T.fail)} <button type="button" class="kartta-uud">${esc(T.again)}</button>`;
    $("kartta-tila").querySelector("button").onclick = () => karttaPiirraNakyma(sitten);
  });
}

// ---- Näkymän rajat ja koko
function karttaRajat(ui) {
  const D = karttaD, v = karttaV; ui.kmin = Math.max(ui.w / D.w, ui.h / D.h); ui.kmax = 4;
  v.k = Math.min(ui.kmax, Math.max(ui.kmin, v.k));
  const rx = Math.max(0, D.w / 2 - ui.w / v.k / 2), ry = Math.max(0, D.h / 2 - ui.h / v.k / 2);
  v.x = Math.min(D.w / 2 + rx, Math.max(D.w / 2 - rx, v.x)); v.y = Math.min(D.h / 2 + ry, Math.max(D.h / 2 - ry, v.y));
}
function karttaAlku(ui) {  // koko pohjoinen: Tromssa, Uumaja, Murmansk näkyviin
  karttaV = { x: 19500, y: 11500, k: Math.min(ui.w / 19000, ui.h / 17500) };
}
function karttaKoko(ui) {
  const koko = () => {
    // Hyvin matala ikkuna (esim. puhelin vaakana ja iso teksti): alapalkki pois ja ohjaimet tiiviimmin, jotta ne mahtuvat näkyviin (B170-174)
    document.body.classList.toggle("kartta-ahdas", window.innerHeight / (parseFloat(document.documentElement.style.zoom) || 1) < 250);
    const w = ui.box.clientWidth, h = ui.box.clientHeight;
    if (!w || !h || karttaUi !== ui) return;
    ui.lh = ui.box.querySelector(".kartta-lahde").offsetHeight; ui.box.style.setProperty("--lahde", `${ui.lh}px`);  // lähderivi voi rivittyä: napit sen yläpuolelle (B170-157)
    ui.box.classList.toggle("matala", h - ui.lh < 215);  // matala kartta: napit rinnakkain, eivät hakukentän päälle
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    if (ui.w === w && ui.h === h && ui.dpr === dpr) return;
    Object.assign(ui, { w, h, dpr }); ui.c.width = Math.round(w * dpr); ui.c.height = Math.round(h * dpr);
    if (!karttaV) karttaAlku(ui);
    karttaKorttiAuki($("kartta-kortti")); karttaRajat(ui); karttaPiirra();  // kääntö: kortin leveys ja korkeus muuttuvat
  };
  ui.ro = new ResizeObserver(koko); ui.ro.observe(ui.box); ui.ro.observe($("sapmi-view")); ui.ro.observe(ui.box.querySelector(".kartta-lahde")); koko();
}
function karttaZoom(f, px, py) {  // f = kerroin, (px, py) = paikallaan pysyvä piste
  const ui = karttaUi, v = karttaV; if (!ui?.w) return;
  px ??= ui.w / 2; py ??= ui.h / 2;
  const mx = v.x + (px - ui.w / 2) / v.k, my = v.y + (py - ui.h / 2) / v.k;
  v.k = Math.min(ui.kmax, Math.max(ui.kmin, v.k * f));
  v.x = mx - (px - ui.w / 2) / v.k; v.y = my - (py - ui.h / 2) / v.k;
  karttaRajat(ui); karttaPiirra();
}
let karttaAnim = 0;
function karttaLiu(kohde) {  // pehmeä siirto; ilman animaatiota, jos käyttäjä on vähentänyt liikettä
  cancelAnimationFrame(karttaAnim);
  const a = { ...karttaV }, t0 = performance.now(), ms = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 260;
  const askel = (t) => {
    if (!karttaUi) return;
    const q = ms ? Math.min(1, (t - t0) / ms) : 1, e = 1 - (1 - q) ** 3;
    const k = a.k * (kohde.k / a.k) ** e, r = kohde.k === a.k ? e : (1 / k - 1 / a.k) / (1 / kohde.k - 1 / a.k);
    Object.assign(karttaV, { k, x: a.x + (kohde.x - a.x) * r, y: a.y + (kohde.y - a.y) * r });
    karttaRajat(karttaUi); karttaPiirra();
    if (q < 1) karttaAnim = requestAnimationFrame(askel);
  };
  askel(performance.now());
}
const karttaZoomLiu = (f, px, py) => {
  const ui = karttaUi, v = karttaV, k = Math.min(ui.kmax, Math.max(ui.kmin, v.k * f)); px ??= ui.w / 2; py ??= ui.h / 2;
  karttaLiu({ k, x: v.x + (px - ui.w / 2) * (1 / v.k - 1 / k), y: v.y + (py - ui.h / 2) * (1 / v.k - 1 / k) });
};

// ---- Piirto
const karttaTumma = () => /dark/.test(getComputedStyle(document.documentElement).colorScheme);
const KARTTA_VARIT = {
  vaalea: { meri: "#cddfec", maa: "#f7f4ed", ranta: "#9db4c4", raja: "#a08bb3", vesi: "#b5d3e8", joki: "#95bedb", tie: "#dfb878", maanimi: "#6f6780", teksti: "#1e293b", vt: "#2b6a99", tunturi: "#7a5a36", halo: "#fffdf8", tarina: "#2563eb", naht: "#7e3f98" },
  tumma: { meri: "#0d1a28", maa: "#1e2833", ranta: "#3b5266", raja: "#8d7aa8", vesi: "#17405f", joki: "#2f6d9b", tie: "#6b5638", maanimi: "#a5a0b8", teksti: "#e8edf5", vt: "#7dbbe6", tunturi: "#d0a878", halo: "#141d27", tarina: "#7db0ff", naht: "#d3a4e8" },
};
const karttaVarit = () => KARTTA_VARIT[karttaTumma() ? "tumma" : "vaalea"];
const karttaTaso = (ui) => { const z = Math.log2(karttaV.k / ui.kmin); return z < .9 ? 1 : z < 1.7 ? 2 : z < 2.7 ? 3 : z < 3.7 ? 4 : z < 4.7 ? 5 : z < 5.6 ? 6 : 7; };
// Pohja: meri, maa, vedet, rajat ja maiden nimet (kartta ja peli)
function karttaPohja(g, v, w, h, dpr, maakoko) {
  const D = karttaD, C = karttaVarit(), k = v.k, ox = w / 2 - v.x * k, oy = h / 2 - v.y * k;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = C.meri; g.fillRect(0, 0, w, h);
  const u = D.pohja.u, q = k / u, viiva = (nimi, vari, lev, pienin = 0) => { g.strokeStyle = vari; g.lineWidth = lev / q; g.stroke(karttaPolku(nimi, v, w, h, false, pienin)); };
  g.setTransform(dpr * q, 0, 0, dpr * q, dpr * ox, dpr * oy); g.lineJoin = "round";
  const maa = karttaPolku("maa", v, w, h, true, 1.5), jarvet = karttaPolku("jarvet", v, w, h, true, 2);
  g.fillStyle = C.maa; g.strokeStyle = C.ranta; g.lineWidth = .8 / q; g.fill(maa, "evenodd"); g.stroke(maa);
  viiva("joet", C.joki, Math.min(3, .9 + k * 2.5), 22);
  g.fillStyle = C.vesi; g.fill(jarvet, "evenodd"); g.strokeStyle = C.joki; g.lineWidth = .8 / q; g.stroke(jarvet);  // reunaviiva: kapea joki näkyy kaukaakin
  if (k > .16) viiva("tiet", C.tie, Math.min(2.4, .7 + k * .9), 8);
  if (k > .075) viiva("isot", C.tie, Math.min(3.4, 1 + k * 1.6), 8);
  g.setLineDash([6 / q, 3.5 / q]); viiva("rajat", C.raja, 1.5); g.setLineDash([]);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (maakoko) karttaMaanimet(g, v, w, h, maakoko, []);
}
function karttaMaanimet(g, v, w, h, maakoko, varattu) {  // varattu = paikannimien laatikot: maan nimi väistää niitä ylös tai alas tai jää pois
  const D = karttaD, C = karttaVarit(), k = v.k, ox = w / 2 - v.x * k, oy = h / 2 - v.y * k;
  g.font = `700 ${maakoko}px ${karttaFontti()}`; g.textAlign = "center"; g.fillStyle = C.maanimi; g.globalAlpha = .85;
  if ("letterSpacing" in g) g.letterSpacing = "4px";
  for (const [n, x, y] of D.maanimet) {  // reunan yli menevä nimi siirretään kokonaan näkyviin
    const q = g.measureText(n).width / 2 + 8, px = x * k + ox; if (px < -q || px > w + q) continue;
    const X = Math.min(w - q, Math.max(q, px)), Y = [0, -1.5, 1.5, -3, 3].map((d) => y * k + oy + d * maakoko).find((Y) => !varattu.some((r) => r[0] < X + q - 6 && r[2] > X - q + 6 && r[1] < Y + 3 && r[3] > Y - maakoko * .8));
    if (Y !== undefined) g.fillText(n, X, Y);
  }
  if ("letterSpacing" in g) g.letterSpacing = "0px"; g.globalAlpha = 1;
}
const karttaFontti = () => getComputedStyle(document.body).fontFamily;
const karttaIso = () => Math.max(1, parseFloat(getComputedStyle(document.documentElement).fontSize) / 16);
function karttaNeula(g, x, y, r = 1) {  // punainen neula, kärki paikan kohdalla
  g.save(); g.translate(x, y);
  g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(0, 1, 6 * r, 2.4 * r, 0, 0, 7); g.fill();
  g.scale(r, r); const p = new Path2D("M0 0C-3-8-12-13-12-22A12 12 0 1 1 12-22C12-13 3-8 0 0Z");
  g.fillStyle = "#e11d48"; g.fill(p); g.strokeStyle = "#fff"; g.lineWidth = 2; g.stroke(p);
  g.fillStyle = "#fff"; g.beginPath(); g.arc(0, -22, 4.4, 0, 7); g.fill(); g.restore();
}
// ---- Mitkä nimet näkyvät (käyttäjä 27.12.: liikaa nimiä). Jokaiselle paikalle lasketaan kerran, mistä suurennoksesta alkaen
// sen nimi näkyy, koko kartalle eikä näkymälle: nimet eivät hypi siirrettäessä, ja kerran näkyvä pysyy lähennettäessä.
// Portaat ovat neljännesoktaaveja. Paikat käsitellään tärkeysjärjestyksessä (kuntakeskukset ja kaupungit, oma lista, rekisterin
// taso), ja nimi tulee näkyviin heti, kun se mahtuu tärkeämpien väliin: vähemmän tärkeä ei koskaan estä tärkeämpää.
const KARTTA_MUISTI = "satni-kartta", KARTTA_K0 = .009;
const karttaValinnat = () => { let o = {}; try { o = JSON.parse(localStorage.getItem(KARTTA_MUISTI) || "{}") || {}; } catch (e) { /* yksityinen tila */ } const pois = (Array.isArray(o.pois) ? o.pois : []).filter((x) => [0, 1, 2, 3, 4].includes(x)), kpois = (Array.isArray(o.kpois) ? o.kpois : []).filter((x) => KARTTA_KIELET.includes(x) && x !== "sme"); return { maara: [0, 1, 2].includes(o.maara) ? o.maara : 1, pois: new Set(pois).size > 4 ? [] : pois, kpois }; };
const KARTTA_VALI = [[86, 62], [40, 36], [17, 20]];  // tyhjää nimien välissä (px): vähän, sopivasti, paljon
const KARTTA_PORTTI = [0, 0, .03, .055, .11, .25, .6, 2];  // rekisterin taso -> pienin suurennos
const KARTTA_NPORTTI = .35;  // kirkot, museot ja muut nähtävyydet: vasta kunnan kokoisella alueella
// Pienet merkit nimen perässä: tarina ja perinteinen paikka
const karttaLiput = (i, o) => (karttaD.tarina.has(i) ? 1 : 0) + (karttaD.koh.get(i)?.merkki && !o.pois.includes(4) ? 1 : 0);
const KARTTA_Y = [0, 0, 1.3, -1.3];  // nimen paikka: oikea (vesillä keskellä), vasen, alla, yllä
const karttaTyyli = (i) => (KARTTA_VESI.has(karttaD.l[i]) ? 1 : KARTTA_ASUTUS.has(karttaD.l[i]) ? 0 : 2);
const KARTTA_KY = Array.from({ length: 40 }, (_, n) => KARTTA_K0 * 2 ** (n / 4)), KARTTA_TIHEA = [.19, .1, .06];  // tästä alkaen tärkeät paikat saavat olla vierekkäin
function karttaAsettelu(ui, k, aika = Infinity) {  // aika (ms): loput nimet seuraavissa kehyksissä, jotta lähennys ei nyi
  const D = karttaD, o = ui.val || (ui.val = karttaValinnat()), fs = Math.round(13 * karttaIso()), levea = ui.w > 700 ? 1.2 : 1;
  const font = ui.font || (ui.font = karttaFontti()), key = `${D.key}|${fs}|${o.pois}|${levea}|${font}`;
  let A = D.as;
  if (A?.key !== key) {
    const onNaht = !o.pois.includes(4), F = [`600 ${fs}px ${font}`, `italic 500 ${fs}px ${font}`, `500 ${fs}px ${font}`], g = ui.c.getContext("2d"), ryhma = Uint8Array.from(D.l, karttaRyhma), portti = new Uint8Array(D.N);
    const uusi = () => ({ taso: new Uint8Array(D.N).fill(255), puoli: new Uint8Array(D.N), a: new Float32Array(D.N), seur: 0, portti: -1, max: 0, ruudut: new Map(), pantu: [] });
    A = D.as = { key, fs, F, levea, portti, lev: new Float32Array(D.N), L: [uusi(), uusi(), uusi()] };
    const jono = [];
    for (let m = 0; m < 3; m++) {
      g.font = F[m];
      const mk = new Map(), leveys = (s) => { let w = 0; for (const c of s) { let q = mk.get(c); if (q === undefined) mk.set(c, q = g.measureText(c).width); w += q; } return w; };  // merkkien summa: 40 000 nimen mittaus yksitellen vei puhelimella sekunnin
      for (let i = 0; i < D.N; i++) if (karttaTyyli(i) === m && D.kieli[i] >= 0 && (!o.pois.includes(ryhma[i]) || onNaht && D.koh.get(i)?.merkki)) {
      A.lev[i] = leveys(D.n[i][D.kieli[i]]) + karttaLiput(i, o) * fs * 1.3; jono.push(i); if (D.kk[i] || D.oma[i]) continue;
      const t = D.t[i], r = ryhma[i], l = D.l[i], iso = t < 4 && [15, 23, 24].includes(l);  // isot saaret, alueet ja kansallispuistot aiemmin kuin pienet niemet ja suot
      const p = l > 32 ? KARTTA_NPORTTI : D.ensin.has(i) ? Math.min(KARTTA_PORTTI[t], KARTTA_NPORTTI) : Math.max(KARTTA_PORTTI[t], (r > 2 ? !iso : t > 3 && [6, 7, 9, 10, 11, 13].includes(l)) ? 2 : iso ? .5 : 0); portti[i] = p ? Math.ceil(4 * Math.log2(p / KARTTA_K0)) : 0;
    } }
    // Ensin portti: laskenta voi edetä lähennyksen mukana. Portin sisällä kunnan keskus ja kaupunki, oma lista, sitten rekisterin
    // taso ja sen sisällä kylät ja sanakortilliset paikat, järvet, tunturit, joet, muut
    const arvo = Float64Array.from(D.t, (t, i) => portti[i] * 1000 + (D.kk[i] || D.oma[i] && D.l[i] < 2 ? 0 : D.oma[i] ? 100 : 200) + t * 10 + (D.l[i] > 32 ? 500 + [3, 0, 6, 0][D.l[i] - 33] : 0) + [0, D.l[i] === 5 || D.l[i] === 6 ? 3 : 1, 2, 4, 4][ryhma[i]] - (D.sanat?.has(D.n[i][0]) ? 3 : 0));
    A.jono = jono.sort((a, b) => arvo[a] - arvo[b] || a - b);
  }
  A.nyt = Math.max(0, Math.floor(4 * Math.log2(k / KARTTA_K0) + 1e-6));
  // Määrät sisäkkäin: Vähän ⊂ Sopivasti ⊂ Paljon, joten tiheämmät lasketaan ensin
  const loppu = performance.now() + aika; for (let m = 2; m >= o.maara; m--) karttaSijoita(A, m, loppu);
  if (A.L[o.maara].seur < A.jono.length && A.portti[A.jono[A.L[o.maara].seur]] <= A.nyt) karttaPiirra();
  Object.assign(A, { taso: A.L[o.maara].taso, puoli: A.L[o.maara].puoli, a: A.L[o.maara].a });
  return A;
}
// Tärkeiden paikkojen nimen puoli (0 oikea, 1 vasen, 2 alla, 3 yllä), haettu valmiiksi niin, että naapurit mahtuvat yhtä aikaa
const KARTTA_PUOLET = { __proto__: null, "Hámmerfeasta|1": 3, "Várggát|1": 2, "Čáhcesuolu|1": 2, "Áltá|1": 1, "Ohcejohka|2": 1, "Girkonjárga|1": 0, "Romsa|1": 3, "Kárášjohka|2": 1, "Murmánska|1": 0, "Guovdageaidnu|2": 1, "Anár|2": 0, "Hárstták|1": 0, "Áhkánjárga|1": 0, "Eanodat|0": 3, "Giron|1": 1, "Soađegilli|2": 2, "Jiellevárri|1": 3, "Roavvenjárga|1": 1, "Duortnus|1": 0, "Ubmi|1": 1, "Suortá|1": 1, "Johkamohkki|1": 1, "Háhpárándi|1": 1, "Luleju|1": 0, "Biŧon|1": 1, "Deatnu|0": 1, "Unjárga|2": 0, "Porsáŋgu|0": 1, "Ráisa|0": 3, "Gáivuotna|0": 0, "Ivgu|0": 1, "Loabák|0": 0, "Muoná|2": 1, "Gihttel|2": 3, "Suovvaguoika|2": 0, "Evenášši|2": 1, "Avvil|2": 0, "Anárjávri|4": 3, "Avviljohka|5": 3, "Ovnnesjohka|5": 0, "Finnmárku|32": 0, "Beahcán|2": 1, "Čeavetjávri|2": 0, "Gáregasnjárga|2": 0, "Áŋŋel|2": 1, "Suoločielgi|2": 0, "Gárasavvon|2": 1, "Vuohčču|2": 2, "Nordlánda|32": 1, "Báišduottar|12": 0, "Háldi|12": 3, "Bállasduottar|12": 0, "Várjjat|23": 3, "Ávanuorri|2": 1, "Bearalváhki|2": 3, "Báhcavuonna|2": 0, "Ráhkkerávju|2": 0, "Deanušaldi|2": 2, "Vuonnabahta|2": 3, "Njuorggán|2": 2, "Leavdnja|2": 0, "Skiervá|2": 1, "Veahčat|2": 0, "Nuvvos|2": 1, "Njávdán|2": 1, "Vuovdaguoika|2": 1, "Ivgobahta|2": 1, "Leammi|2": 1, "Njunnás|2": 0, "Heahttá|2": 1, "Čohkkiras|2": 0, "Máttajávri|4": 2, "Veahčajávri|4": 0, "Mierašjávri|4": 0, "Idjajávri|4": 2, "Njižžejávri|4": 0, "Gilbbesjávri|4": 0, "Giemajávri|4": 0, "Gálddoaivi|12": 0, "Bátneduottar|12": 1, "Anárjohka|5": 2, "Fášku|5": 0, "Leahttáseatnu|5": 0, "Luiru|5": 0, "Duortnoseatnu|5": 3, "Giemajohka|5": 3, "Viestterálas|23": 3, "Lufuohttá|23": 1, "Menešjávri|4": 3, "Vuottesjávri|4": 3, "Álttáeatnu|5": 2 };
function karttaSijoita(A, m, loppu) {
  const D = karttaD, L = A.L[m], yla = A.L[m + 1]?.taso, { fs, lev, jono, portti } = A, kork = fs * .62, [VX, VY] = KARTTA_VALI[m].map((x) => x * A.levea), tihea = KARTTA_TIHEA[m];
  const tark = (i) => D.kk[i] || !!D.oma[i];
  const paneRuutuun = (i) => { const r = Math.floor(D.x[i] / L.cx) * 65536 + Math.floor(D.y[i] / L.cy), q = L.ruudut.get(r); if (q) q.push(i); else L.ruudut.set(r, [i]); };
  const raja0 = A.L[m + 1]?.seur ?? jono.length;
  for (let kpl = 1; L.seur < raja0 && portti[jono[L.seur]] <= A.nyt; L.seur++, kpl++) {
    if (!(kpl & 31) && performance.now() > loppu) return;
    const i = jono[L.seur], p = portti[i], kp = KARTTA_KY[p], x = D.x[i], y = D.y[i], vesi = KARTTA_VESI.has(D.l[i]), ti = tark(i), r = karttaRyhma(D.l[i]);
    if (p !== L.portti) { L.portti = p; L.cx = 200 / kp; L.cy = 80 / kp; L.ruudut.clear(); L.pantu.forEach(paneRuutuun); }
    const f = (kp >= 2 ? .6 : 1) * (ti ? (m ? .35 : .8) : D.t[i] < 2 ? .4 : 1), gx = VX * f, gy = VY * f, X = (lev[i] + L.max + 20 + gx * 1.35) / kp, Y = (fs * 4 + gy * 1.35) / kp, lahella = [];
    for (let a = Math.floor((x - X) / L.cx); a <= Math.floor((x + X) / L.cx); a++) for (let b = Math.floor((y - Y) / L.cy); b <= Math.floor((y + Y) / L.cy); b++) {
      const q = L.ruudut.get(a * 65536 + b); if (q) for (const j of q) if (Math.abs(D.x[j] - x) * kp < lev[i] + lev[j] + 20 + gx * 1.35 && Math.abs(D.y[j] - y) < Y) lahella.push(j);
    }
    const alku = Math.max(p, yla ? yla[i] : 0); let paras = 255, puoli = 0; const pu = ti ? KARTTA_PUOLET[`${D.n[i][D.kieli[i]]}|${D.l[i]}`] : null;
    for (const s of pu != null ? [pu] : vesi ? ti ? [0, 2, 3] : [0] : [0, 1, 2, 3]) {
      const a = karttaNimiX(i, s, lev[i], vesi), a0 = Math.min(-5, a), a1 = Math.max(5, a + lev[i]), c = KARTTA_Y[s] * fs, b0 = Math.min(-5, c - kork), b1 = Math.max(5, c + kork); let n = alku;
      for (const j of lahella) {
        if (n >= paras) break;
        const e = L.a[j], c2 = KARTTA_Y[L.puoli[j]] * fs, q0 = Math.min(-5, e), q1 = Math.max(5, e + lev[j]), w0 = Math.min(-5, c2 - kork), w1 = Math.max(5, c2 + kork), dx = x - D.x[j], dy = y - D.y[j];
        // Kaksi laatikkoa peittävät toisensa suurennokseen K asti; siitä eteenpäin eivät koskaan
        const raja = (gx, gy) => Math.min(dx > 0 ? (q1 - a0 + gx) / dx : dx < 0 ? (a1 - q0 + gx) / -dx : 1e9, dy > 0 ? (w1 - b0 + gy) / dy : dy < 0 ? (b1 - w0 + gy) / -dy : 1e9);
        const v = D.l[i] > 32 || D.l[j] > 32 ? .15 : karttaRyhma(D.l[j]) === r ? 1.35 : 1; let K = raja(gx * v, gy * v);
        // Kaksi tärkeää vierekkäin: riittää, ettei nimi peitä toista nimeä eikä toisen pistettä (Heahttá ja Eanodat samassa kohdassa)
        if (K > tihea && ti && tark(j)) {
          const e1 = e + lev[j], h = a + lev[i], pari = (A0, A1, B0, B1, C0, C1, E0, E1) => {  // laatikko i [A,B], laatikko j [C,E]
            const ak = (d, l, u) => (d > 0 ? [l / d, u / d] : d < 0 ? [u / d, l / d] : l < 0 && u > 0 ? [0, 1e9] : [0, 0]), p1 = ak(dx, C0 - A1, C1 - A0), p2 = ak(dy, E0 - B1, E1 - B0), hi = Math.min(p1[1], p2[1]);
            return hi > Math.max(p1[0], p2[0], 0) ? hi : 0;
          };
          K = Math.max(tihea, pari(a - 2, h + 2, c - kork, c + kork, e - 2, e1 + 2, c2 - kork, c2 + kork), pari(a, h, c - kork, c + kork, -5, 5, -5, 5), pari(-5, 5, -5, 5, e, e1, c2 - kork, c2 + kork));
        }
        if (K <= KARTTA_KY[Math.max(n, L.taso[j])]) continue;
        while (n < 40 && KARTTA_KY[n] < K) n++;
        if (n >= 40) n = 255;
      }
      if (n < paras) { paras = n; puoli = s; }
      if (paras === alku) break;
    }
    if (paras > 36) continue;
    L.taso[i] = paras; L.puoli[i] = puoli; L.a[i] = karttaNimiX(i, puoli, lev[i], vesi); L.max = Math.max(L.max, lev[i]); L.pantu.push(i); paneRuutuun(i);
  }
}
const karttaNimiX = (i, s, lev, vesi) => { const v = KARTTA_NAHT.has(karttaD.l[i]) ? 13 : 9; return vesi || s > 1 ? -lev / 2 : s ? -v - lev : v; };
// Nähtävyyksien kuvat 24 x 24 -ruudussa: 0 perinteinen paikka (lávvu), 24 puisto, 33 kirkko, 34 museo, 35 kulttuuritalo, 36 perintökohde
const KARTTA_KUVAT = {
  0: "M12 5 5.500 18.500h13zM10 3l4 5M14 3l-4 5", 24: "M12 4 7 11h2.500L6 16h12l-3.500-5H17zM12 16v4.500", 33: "M12 3v5M10 5h4M12 8l-5 5v7h10v-7zM12 20v-4",
  34: "M4.500 9.500 12 5l7.500 4.500zM7 10v7M12 10v7M17 10v7M4.500 19h15", 35: "M5 20V10l7-5 7 5v10zM10 20v-5h4v5", 36: "M12 4l2.300 5 5.400.600-4 3.700 1.100 5.400L12 16l-4.800 2.700 1.100-5.400-4-3.700 5.400-.600z",
};
const karttaKuvaP = {};
function karttaMerkki(g, x, y, r, laji, C) {
  g.save(); g.translate(x, y); g.beginPath(); if (laji && r === 8) g.rect(-r, -r, 2 * r, 2 * r); else g.arc(0, 0, r, 0, 7);
  g.fillStyle = C.naht; g.fill(); g.lineWidth = 1.5; g.strokeStyle = C.halo; g.stroke();
  const q = r / 12.500; g.scale(q, q); g.translate(-12, -12); g.strokeStyle = C.halo; g.lineWidth = 2.200; g.lineJoin = "round"; g.stroke(karttaKuvaP[laji] ||= new Path2D(KARTTA_KUVAT[laji])); g.restore();
}
// Ilmoitus, kun useimmat näkyvät nimet ovat muuta saamen kieltä. Vaihtuu vasta kartan pysähdyttyä ja eri rajoilla päälle ja pois, joten se ei vilku.
let karttaEnimmAika = 0, karttaEnimmNak = "";
function karttaEnimmTarkista() {
  karttaEnimmAika = 0;
  const ui = karttaUi, E = $("kartta-enimm"), D = karttaD; if (!ui?.osat || !E || karttaPeli) return;
  const n = [0, 0, 0, 0, 0]; for (const [, , i, r] of ui.osat) if (r && D.kieli[i] >= 0) n[D.kieli[i]]++;
  const kaikki = n.reduce((a, b) => a + b, 0), l = [1, 2, 3, 4].reduce((a, b) => (n[b] > n[a] ? b : a), 1), osuus = kaikki ? n[l] / kaikki : 0;
  const uusi = kaikki >= 4 && osuus > (karttaEnimm === l ? .4 : .5) ? l : 0;
  if (uusi === karttaEnimm && E.hidden === !uusi) return;
  karttaEnimm = uusi; E.hidden = !uusi; E.textContent = uusi ? kT().mostly[uusi] : ""; ui.ew = E.offsetWidth; ui.eh = E.offsetHeight; karttaPiirra();
}
let karttaRaf = 0;
function karttaPiirra() { if (!karttaRaf) karttaRaf = requestAnimationFrame(() => { karttaRaf = 0; karttaPiirraNyt(8); }); }
function karttaPiirraNyt(aika) {
  const ui = karttaUi, D = karttaD, v = karttaV; if (!ui?.w || !D) return;
  const g = ui.c.getContext("2d"), C = karttaVarit(), { w, h, dpr } = ui, k = v.k;
  const ox = w / 2 - v.x * k, oy = h / 2 - v.y * k;
  const iso = karttaIso(), taso = karttaTaso(ui), as = karttaAsettelu(ui, k, aika), { fs, F } = as;
  karttaPohja(g, v, w, h, dpr, 0);
  const osat = ui.osat = [], merkit = [], nimet = [], pois = [], valittu = new Set(karttaMonta); if (karttaSel >= 0) valittu.add(karttaSel);
  const fIso = `700 ${fs + 4}px ${ui.font}`, osuu = (r) => pois.some((q) => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]);
  const E = $("kartta-enimm"); if (E && !E.hidden) { const y = h - (parseFloat(ui.box.style.getPropertyValue("--kortti")) || 0) - Math.max(20, (ui.lh || 0) + 4); pois.push([w / 2 - ui.ew / 2 - 4, y - ui.eh - 3, w / 2 + ui.ew / 2 + 4, y + 3]); }  // ilmoitus kielestä ei peitä nimiä
  // Valitut paikat: neula ja nimi sen alla. Muut nimet väistyvät vain neulojen ja niiden nimien alta.
  for (const i of valittu) { const x = D.x[i] * k + ox, y = D.y[i] * k + oy; if (x > -40 && x < w + 40 && y > -40 && y < h + 40) { merkit.push([x, y, i, 3]); pois.push([x - 15, y - 37, x + 15, y + 4]); } }
  g.font = fIso;
  for (const [x, y, i] of merkit.slice()) {
    const l = Math.max(0, D.kieli[i], D.n[i].findIndex(Boolean)), lev = g.measureText(D.n[i][l]).width + karttaLiput(i, ui.val) * fs * 1.45, r = [x - lev / 2 - 3, y + 7, x + lev / 2 + 3, y + 12 + fs * 1.24];
    if (valittu.size > 1 && osuu(r)) { osat.push([x, y, i, null]); continue; }  // monta samannimistä vierekkäin: nimi vain, kun se mahtuu
    pois.push(r); nimet.push([x - lev / 2, (r[1] + r[3]) / 2, i, l]); osat.push([x, y, i, r]);
  }
  const piilossa = (i) => as.taso[i] > as.nyt;
  if (karttaViime >= 0 && !valittu.size && D.kieli[karttaViime] >= 0 && piilossa(karttaViime)) {
    const i = karttaViime, x = D.x[i] * k + ox, y = D.y[i] * k + oy, lev = as.lev[i] || (g.font = F[karttaTyyli(i)], g.measureText(D.n[i][D.kieli[i]]).width + karttaLiput(i, ui.val) * fs * 1.3), a = x + karttaNimiX(i, 0, lev, KARTTA_VESI.has(D.l[i])), r = [Math.min(a, x - 5) - 2, y - fs * .62, a + lev + 2, y + fs * .62];
    if (r[2] > 0 && r[0] < w && r[3] > 0 && r[1] < h) { const m = karttaTyyli(i); if (m !== 1) merkit.push([x, y, i, m]); nimet.push([a, y, i, D.kieli[i]]); osat.push([x, y, i, r]); pois.push(r); }
  }
  for (let i = 0; i < D.N; i++) {
    if (piilossa(i) || valittu.has(i)) continue;
    const x = D.x[i] * k + ox, y = D.y[i] * k + oy, q = as.puoli[i], a = x + as.a[i], b = y + KARTTA_Y[q] * fs - fs * .62, r = [a - 2, b, a + as.lev[i] + 2, b + fs * 1.24];
    if (r[2] < 0 || r[0] > w || r[3] < 0 || r[1] > h || osuu(r)) continue;
    const m = karttaTyyli(i); if (m !== 1) merkit.push([x, y, i, m]);
    nimet.push([a, y + KARTTA_Y[q] * fs, i, D.kieli[i], q === 1]); osat.push([x, y, i, r]);
  }
  // Nähtävyys, jonka nimi ei mahdu: pelkkä kuva, jos se ei peitä nimiä eikä toista kuvaa
  if (k >= KARTTA_NPORTTI && !ui.val.pois.includes(4)) for (const i of D.koh.keys()) {
    if (D.l[i] < 33 || !piilossa(i) || valittu.has(i) || i === karttaViime || D.kieli[i] < 0) continue;
    const x = D.x[i] * k + ox, y = D.y[i] * k + oy, r = [x - 10, y - 10, x + 10, y + 10]; if (r[2] < 0 || r[0] > w || r[3] < 0 || r[1] > h || osuu(r)) continue;
    if (osat.some(([X, Y, , q]) => (Math.abs(X - x) < 15 && Math.abs(Y - y) < 15) || q && r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1])) continue;
    merkit.push([x, y, i, 2]); osat.push([x, y, i, null]);
  }
  if (taso <= 3) karttaMaanimet(g, v, w, h, Math.round((taso === 1 ? 13 : 16) * iso), osat.map((o) => o[3]).filter(Boolean));
  g.textAlign = "left"; g.textBaseline = "middle"; const vari = [C.teksti, C.vt, C.tunturi], vareja = (i) => (KARTTA_NAHT.has(D.l[i]) ? C.naht : vari[karttaTyyli(i)]);
  g.strokeStyle = C.halo; g.lineWidth = 3;
  for (let [x, y, i, l, vasen] of nimet) {  // paikalla on tarina: sininen (i) nimen perässä, pisteen vasemmalla puolella nimen edessä
    const m = karttaTyyli(i), n = D.n[i][l], v2 = valittu.has(i), tar = D.tarina.has(i), lippuja = karttaLiput(i, ui.val), r = fs * (v2 ? .56 : .5); if (vasen) x += lippuja * fs * 1.3;
    g.font = v2 ? fIso : F[m]; g.fillStyle = v2 ? C.teksti : vareja(i); g.strokeText(n, x, y); g.fillText(n, x, y);
    if (l) {  // muu saamen kieli: pisteviiva nimen alla
      g.strokeStyle = g.fillStyle; g.lineWidth = 1.5; g.setLineDash([1.5, 2.5]); g.beginPath(); g.moveTo(x, y + fs * .58); g.lineTo(x + g.measureText(n).width, y + fs * .58); g.stroke(); g.setLineDash([]); g.strokeStyle = C.halo; g.lineWidth = 3;
    }
    if (lippuja > (tar ? 1 : 0)) karttaMerkki(g, vasen ? x - fs * (tar ? 1.6 : .3) - r : x + g.measureText(n).width + fs * (tar ? 1.6 : .3) + r, y, r, D.koh.get(i).merkki === 8 ? 36 : 0, C);
    if (tar) {
      const tx = vasen ? x - fs * .3 - r : x + g.measureText(n).width + fs * .3 + r;
      g.beginPath(); g.arc(tx, y, r, 0, 7); g.fillStyle = C.halo; g.fill(); g.strokeStyle = g.fillStyle = C.tarina; g.lineWidth = 1.6; g.stroke();
      g.beginPath(); g.arc(tx, y - r * .46, r * .15, 0, 7); g.fill(); g.beginPath(); g.moveTo(tx, y - r * .08); g.lineTo(tx, y + r * .55); g.lineWidth = r * .26; g.stroke(); g.strokeStyle = C.halo; g.lineWidth = 3;
    }
  }
  for (const [x, y, i, m] of merkit) {
    if (m === 3) continue;
    g.beginPath();
    if (KARTTA_NAHT.has(D.l[i])) karttaMerkki(g, x, y, 8, D.l[i], C);
    else if (m === 0) { g.arc(x, y, 3.8, 0, 7); g.fillStyle = C.halo; g.fill(); g.strokeStyle = C.teksti; g.lineWidth = 2; g.stroke(); }
    else if (m === 2 && KARTTA_TUNTURI.has(D.l[i] % 100)) { g.moveTo(x - 4.5, y + 3.5); g.lineTo(x, y - 4.5); g.lineTo(x + 4.5, y + 3.5); g.closePath(); g.strokeStyle = C.halo; g.lineWidth = 1.5; g.stroke(); g.fillStyle = C.tunturi; g.fill(); }
    else { g.arc(x, y, 2.4, 0, 7); g.fillStyle = vari[karttaTyyli(i)]; g.fill(); }
  }
  for (const [x, y, , m] of merkit) if (m === 3) karttaNeula(g, x, y);
  g.textBaseline = "alphabetic";
  // Ajastin alkaa alusta vain, kun näkymä liikkuu: nimien asettelu piirtää paloissa, ja jokainen pala siirsi ilmoitusta
  const nakyma = [v.x, v.y, k, w, h].join(); if (nakyma !== karttaEnimmNak || !karttaEnimmAika) { karttaEnimmNak = nakyma; clearTimeout(karttaEnimmAika); karttaEnimmAika = setTimeout(karttaEnimmTarkista, 350); }
}

// ---- Paikan kortti
function karttaTyyppi(i) {
  const D = karttaD, L = KARTTA_LAJIT[sanastoLang()], T = kT(), l = D.l[i];
  const a = D.kk[i] && l ? `${L[0]} ${T.and} ${L[l]}` : L[l]; return `${a[0].toUpperCase()}${a.slice(1)} · ${T.maa[D.m[i]] || ""}`;
}
const karttaVir = (i) => { const o = karttaD.oma[i] || karttaD.koh.get(i)?.nimet; return o ? o[{ fi: 0, nb: 1, en: 2 }[sanastoLang()]] : karttaD.o[i].replace("|", " / "); };
const karttaKaannokset = (...a) => a.filter(Boolean).join(",").toLowerCase().replace(/\([^)]*\)/g, "").split(/[,;]/).map((x) => x.trim()).filter(Boolean);  // Iijärvi (Inari) = iijärvi
function karttaSana(i) {  // sovelluksen sana samasta paikasta: nimi täsmälleen sama ja käännös tarkoittaa tätä paikkaa
  const n = karttaD.n[i][0]; if (!n) return null;
  let r = []; try { r = all("SELECT id, finnish_translation AS f, nob_translation AS n, eng_translation AS e FROM dictionary WHERE sme_lemma = ?", [n]); } catch (e) { return null; }
  const vir = karttaD.o[i].toLowerCase().split("|").concat((karttaD.oma[i] || karttaD.koh.get(i)?.nimet || []).map((x) => x.toLowerCase())).filter(Boolean);
  return r.find((x) => karttaKaannokset(x.f, x.n, x.e).some((s) => vir.includes(s)))?.id ?? null;
}
const karttaKahva = () => `<button type="button" class="ks-grab" aria-label="${esc(kT().close)}"></button>`;
function karttaKahvaSido(K, kiinni) {  // kahva: napautus tai veto alas sulkee
  const b = K.querySelector(".ks-grab"); let y0 = null;
  b.onclick = kiinni;
  b.onpointerdown = (e) => { y0 = e.clientY; try { b.setPointerCapture(e.pointerId); } catch (x) { /* osoitin ehti poistua */ } };
  b.onpointermove = (e) => { if (y0 !== null) K.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; };
  b.onpointerup = b.onpointercancel = (e) => { const d = y0 === null ? 0 : e.clientY - y0; y0 = null; K.style.transform = ""; if (d > 50) kiinni(); };
}
const karttaKorttiSido = (K) => karttaKahvaSido(K, () => { karttaValitse(-1); karttaUi?.c.focus({ preventScroll: true }); });
function karttaKorttiAuki(K) {  // + ja − kortin yläpuolelle; paikka näkyviin kortin alta
  const ui = karttaUi; if (!ui) return;
  ui.box.classList.toggle("kortti-auki", !K.hidden);
  ui.box.style.setProperty("--kortti", K.hidden || K.offsetWidth < ui.w - 90 ? "0px" : `${K.offsetHeight}px`);
}
const karttaIIkoni = karttaIkoni('<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5.5M12 7.4h.01"/>');
function karttaTarina(i) {
  const x = karttaD.tarina.get(i), l = sanastoLang(), T = kT(); if (!x?.s) return "";
  const s = x.s.map((n) => ({ "Utsjoen kunta": { nb: "Utsjok kommune", en: "Municipality of Utsjoki" }, "Unescon Maailman muisti -ohjelma": { nb: "Unescos program Verdens hukommelse", en: "UNESCO Memory of the World" } }[n]?.[l] || n)).join(", ");
  const lue = `<details class="kk-lue"><summary>${esc(T.more)}</summary>`;
  return `<section class="kk-tar"><h4>${karttaIIkoni}${esc(T.story)}</h4>${(x[l] || x.en).split("\n").map((p, j) => `${j === 1 ? lue : ""}<p>${esc(p)}</p>`).join("")}${/\n/.test(x[l] || x.en) ? "" : lue}<small>${esc(T.sources)}: ${esc(s)}</small></details></section>`;
}
// Paikan vuotuiset tapahtumat (käyttäjä hyväksyi tekstit 28.12.2026): vain vuodenaika, päivät ovat järjestäjän sivulla. Merkkijono nimenä = saamea
const karttaKalenteri = karttaIkoni('<path d="M4.5 6h15v14h-15zM4.5 10h15M8.5 3.5V7M15.500 3.500V7"/>');
function karttaTapahtumat(i) {
  const e = karttaD.tarina.get(i)?.tap, l = sanastoLang(), T = kT(); if (!e) return "";
  return `<section class="kk-tap"><h4>${karttaKalenteri}${esc(T.events)}</h4>${e.map((x) => { const [url, kieli] = karttaLinkki(x.url);
    return `<div class="kk-e"><b${typeof x.nimi === "string" ? ' lang="se"' : ""}>${esc(x.nimi[l] || x.nimi.en || x.nimi)}</b><p>${esc(x[l] || x.en)}</p>`
      + `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(new URL(url).hostname.replace(/^www\./, ""))}${kieli ? ` · ${esc(kieli)}` : ""}</a></div>`; }).join("")}</section>`;
}
// Linkit valikkojen kielellä (käyttäjä 27.12.2026): valikkojen kieli, sitten englanti, sitten sivun oma kieli. Avain = kartta.json:n
// osoite; muut osoitteet ovat yksikielisiä (KARTTA_OMAK: verkkotunnuksen maan kieli). Kaikki avattu 27.12.2026.
const KARTTA_LINKIT = {
  "https://siida.fi/?p=20822": { fi: "https://www.luontoon.fi/fi/artikkelit/vierailuohjeet-pielpajarven-kirkolla", en: "https://www.luontoon.fi/en/articles/visitor-guidelines-for-the-wilderness-church-of-lake-pielpajarvi" },
  "https://siida.fi/davvisami/": { fi: "https://siida.fi/", en: "https://siida.fi/en/" },
  "https://www.sajos.fi/se/": { fi: "https://www.sajos.fi/", en: "https://www.sajos.fi/en/" },
  "https://samediggi.fi/dav/": { fi: "https://samediggi.fi/", en: "https://samediggi.fi/en/" },
  "https://www.kultamuseo.fi/": { fi: "https://www.kultamuseo.fi/", en: "https://www.kultamuseo.fi/en/etusivu-english/" },
  "https://www.luontoon.fi/fi/kohteet/lemmenjoen-kansallispuisto": { fi: "https://www.luontoon.fi/fi/kohteet/lemmenjoen-kansallispuisto", en: "https://www.luontoon.fi/en/destinations/lemmenjoki-national-park" },
  "https://www.luontoon.fi/fi/kohteet/urho-kekkosen-kansallispuisto": { fi: "https://www.luontoon.fi/fi/kohteet/urho-kekkosen-kansallispuisto", en: "https://www.luontoon.fi/en/destinations/urho-kekkonen-national-park" },
  "https://www.luontoon.fi/fi/kohteet/kevon-luonnonpuisto": { fi: "https://www.luontoon.fi/fi/kohteet/kevon-luonnonpuisto", en: "https://www.luontoon.fi/en/destinations/kevo-strict-nature-reserve" },
  "https://www.luontoon.fi/fi/kohteet/mallan-luonnonpuisto": { fi: "https://www.luontoon.fi/fi/kohteet/mallan-luonnonpuisto", en: "https://www.luontoon.fi/en/destinations/malla-strict-nature-reserve" },
  "https://www.luontoon.fi/fi/kohteet/hammastunturin-eramaa": { fi: "https://www.luontoon.fi/fi/kohteet/hammastunturin-eramaa", en: "https://www.luontoon.fi/en/destinations/hammastunturi-wilderness-reserve" },
  "https://www.luontoon.fi/fi/kohteet/kaldoaivin-eramaa": { fi: "https://www.luontoon.fi/fi/kohteet/kaldoaivin-eramaa", en: "https://www.luontoon.fi/en/destinations/kaldoaivi-wilderness-reserve" },
  "https://www.luontoon.fi/fi/kohteet/kasivarren-eramaa": { fi: "https://www.luontoon.fi/fi/kohteet/kasivarren-eramaa", en: "https://www.luontoon.fi/en/destinations/kasivarsi-wilderness-reserve" },
  "https://www.luontoon.fi/fi/kohteet/muotkatunturin-eramaa": { fi: "https://www.luontoon.fi/fi/kohteet/muotkatunturin-eramaa", en: "https://www.luontoon.fi/en/destinations/muotkatunturi-wilderness-reserve" },
  "https://www.luontoon.fi/fi/kohteet/paistunturin-eramaa": { fi: "https://www.luontoon.fi/fi/kohteet/paistunturin-eramaa", en: "https://www.luontoon.fi/en/destinations/paistunturi-wilderness-reserve" },
  "https://www.luontoon.fi/fi/kohteet/poyrisjarven-eramaa": { fi: "https://www.luontoon.fi/fi/kohteet/poyrisjarven-eramaa", en: "https://www.luontoon.fi/en/destinations/poyrisjarvi-wilderness-reserve" },
  "https://www.luontoon.fi/fi/kohteet/puljun-eramaa": { fi: "https://www.luontoon.fi/fi/kohteet/puljun-eramaa", en: "https://www.luontoon.fi/en/destinations/pulju-wilderness-reserve" },
  "https://www.luontoon.fi/fi/kohteet/tarvantovaaran-eramaa": { fi: "https://www.luontoon.fi/fi/kohteet/tarvantovaaran-eramaa", en: "https://www.luontoon.fi/en/destinations/tarvantovaara-wilderness-reserve" },
  "https://www.luontoon.fi/fi/kohteet/tsarmitunturin-eramaa": { fi: "https://www.luontoon.fi/fi/kohteet/tsarmitunturin-eramaa", en: "https://www.luontoon.fi/en/destinations/tsarmitunturi-wilderness-reserve" },
  "https://www.luontoon.fi/fi/kohteet/vatsarin-eramaa": { fi: "https://www.luontoon.fi/fi/kohteet/vatsarin-eramaa", en: "https://www.luontoon.fi/en/destinations/vatsari-wilderness-reserve" },
  "https://sametinget.no/?sprak=12": { nb: "https://sametinget.no/?sprak=1" },
  "https://rdm.no/se/de_samiske_samlinger/": { nb: "https://rdm.no/no/de_samiske_samlinger/", en: "https://rdm.no/en/de_samiske_samlinger-2/" },
  "https://rdm.no/se/kautokeino_bygdetun/": { nb: "https://rdm.no/no/kautokeino_bygdetun/", en: "https://rdm.no/en/kautokeino_bygdetun/" },
  "https://dvmv.no/se/vv-skoltesamisk-muse/avv-skoltesamisk-museum/": { nb: "https://dvmv.no/vv-skoltesamisk-muse/hjem/", en: "https://dvmv.no/en/vv-skoltesamisk-muse/avv-skoltesami-museum/" },
  "https://senterfornordligefolk.no/se_no/": { nb: "https://senterfornordligefolk.no/", en: "https://senterfornordligefolk.no/en/" },
  "https://beaivvas.no/": { nb: "https://beaivvas.no/nb/" },
  "https://www.altamuseum.no/no": { nb: "https://www.altamuseum.no/no/", en: "https://www.altamuseum.no/en/" },
  "https://uit.no/tmu": { nb: "https://uit.no/tmu", en: "https://en.uit.no/tmu" },
  "https://www.norgesnasjonalparker.no/nasjonalparker/anarjohka/": { nb: "https://www.norgesnasjonalparker.no/nasjonalparker/anarjohka/", en: "https://www.norgesnasjonalparker.no/en/nationalparks/anarjohka/" },
  "https://www.norgesnasjonalparker.no/nasjonalparker/reisa/": { nb: "https://www.norgesnasjonalparker.no/nasjonalparker/reisa/", en: "https://www.norgesnasjonalparker.no/en/nationalparks/reisa/" },
  "https://www.norgesnasjonalparker.no/nasjonalparker/varangerhalvoya/": { nb: "https://www.norgesnasjonalparker.no/nasjonalparker/varangerhalvoya/", en: "https://www.norgesnasjonalparker.no/en/nationalparks/varangerhalvoya/" },
  "https://www.norgesnasjonalparker.no/nasjonalparker/ovre-pasvik/": { nb: "https://www.norgesnasjonalparker.no/nasjonalparker/ovre-pasvik/", en: "https://www.norgesnasjonalparker.no/en/nationalparks/ovre-pasvik/" },
  "https://kinmuseum.se/ns": { sv: "https://kinmuseum.se/sv", en: "https://kinmuseum.se/en" },
  "https://samiteahter.org/se/": { sv: "https://samiteahter.org/sv/" },
  "https://www.sverigesnationalparker.se/en/parks/abisko-national-park": { en: "https://www.sverigesnationalparker.se/en/parks/abisko-national-park" },
  // Tapahtumat (avattu 29.12.2026)
  "https://skabmagovat.fi/": { fi: "https://skabmagovat.fi/", en: "https://skabmagovat.fi/en/" },
  "https://www.ijahisidja.fi/": { fi: "https://www.ijahisidja.fi/", en: "https://www.ijahisidja.fi/en/" },
  "https://msm.no/en/sami-week/": { nb: "https://msm.no/samisk-uke/", en: "https://msm.no/en/sami-week/" },
  "https://jokkmokksmarknad.se/": { sv: "https://jokkmokksmarknad.se/", en: "https://jokkmokksmarknad.se/en/" },
  "https://www.samieasterfestival.com/en": { en: "https://www.samieasterfestival.com/en" },
  "https://riddu.no/en": { nb: "https://riddu.no/nb", en: "https://riddu.no/en" },
  "https://sametinget.se/startsida?lang=se": { se: "https://sametinget.se/startsida?lang=se" },
};
const KARTTA_KIELLA = { fi: { fi: "suomeksi", nb: "norjaksi", en: "englanniksi", sv: "ruotsiksi", se: "saameksi" }, nb: { fi: "på finsk", nb: "på norsk", en: "på engelsk", sv: "på svensk", se: "på samisk" }, en: { fi: "in Finnish", nb: "in Norwegian", en: "in English", sv: "in Swedish", se: "in Sámi" } };
function karttaLinkki(url) {  // [osoite, "englanniksi" tai ""]
  const l = sanastoLang(), x = KARTTA_LINKIT[url] || { [{ fi: "fi", no: "nb", se: "sv", com: "sv" }[new URL(url).hostname.split(".").pop()] || "en"]: url };
  const k = [l, "en", ...Object.keys(x)].find((y) => x[y]);
  return [x[k], k === l ? "" : KARTTA_KIELLA[l][k]];
}
function karttaNahtavyys(i) {  // perinteinen paikka, virallinen sivu ja muut nähtävyydet samassa kohdassa
  const D = karttaD, x = D.koh.get(i), T = kT(); if (!x) return "";
  const m = x.merkki, laji = m ? `<div class="kk-n">${karttaIkoni(`<path d="${KARTTA_KUVAT[m === 8 ? 36 : 0]}"/>`)}<span>${esc(m === 8 ? T.herit : T.trad)}${T.marks[m] && m < 8 ? `: ${esc(T.marks[m])}` : ""}</span></div>` : "";
  const v = D.l[i] > 32 ? [...D.koh.keys()].filter((j) => j !== i && D.l[j] > 32 && D.kieli[j] >= 0 && Math.hypot(D.x[j] - D.x[i], D.y[j] - D.y[i]) < 8) : [];
  const [url, kieli] = x.url ? karttaLinkki(x.url) : ["", ""];
  return laji + (url ? `<a class="kk-l" href="${esc(url)}" target="_blank" rel="noopener noreferrer"><b>${esc(m && m < 8 ? T.reg : T.site)}</b> <span>${esc(new URL(url).hostname.replace(/^www\./, ""))}${kieli ? ` · ${esc(kieli)}` : ""}</span></a>` : "")
    + (v.length ? `<div class="ks-t kk-v">${esc(T.near)}</div><div class="ks-lista">${v.map((j) => `<button type="button" data-i="${j}"><b lang="${KARTTA_LS[D.kieli[j]]}">${esc(D.n[j][D.kieli[j]])}</b><small>${esc(karttaVir(j))}</small></button>`).join("")}</div>` : "");
}
const KARTTA_LS = ["se", "smn", "sms", "smj", "sma"];  // lang-määreet
function karttaValitse(i) {
  const K = $("kartta-kortti"), D = karttaD, T = kT(), oli = karttaSel >= 0 || karttaMonta.length; karttaSel = i; karttaMonta = []; karttaMukana = karttaAvaus; karttaPaneeliPois();
  if (!K) return;
  K.hidden = i < 0; karttaPiirra();  // piirto seuraavassa kehyksessä, jolloin kortti on jo täytetty
  if (i < 0) { K.innerHTML = ""; karttaKorttiAuki(K); if (oli) overlayClosed(); return; }
  const on = karttaKielet(), paa = D.kieli[i] < 0 ? D.n[i].findIndex(Boolean) : D.kieli[i], LS = KARTTA_LS;
  const muut = D.n[i].map((s, j) => (s && on[j] && j !== paa ? `<span class="kk-m"><b lang="${LS[j]}">${esc(s)}</b> ${esc(langName(KARTTA_KIELET[j]))}</span>` : "")).join("");
  const vir = karttaVir(i), kunta = D.l[i] && !D.kk[i] ? D.kunnat[D.k[i]] : "", id = karttaSana(i), nimi = D.n[i][0];
  const suosikki = () => settings.favourites.includes(nimi);
  K.innerHTML = `${karttaKahva()}<div class="ks-y"><div><h3 lang="${LS[paa]}">${esc(D.n[i][paa])}${paa ? ` <small>${esc(langName(KARTTA_KIELET[paa]))}</small>` : ""}</h3>`
    + (vir ? `<div class="ks-v">${esc(vir)}</div>` : "") + `<div class="ks-t">${esc(karttaTyyppi(i))}${kunta ? ` · ${esc(T.kunta)}: ${esc(kunta)}` : ""}</div>${muut}</div><button type="button" class="speak-btn kk-p" hidden aria-label="${esc(t("listenTo", D.n[i][paa]))}">${SPEAK_ICON}</button></div>`
    + karttaNahtavyys(i) + karttaTapahtumat(i) + karttaTarina(i) + (id != null ? `<div class="ks-b"><button type="button" class="kk-s"><span class="ark-i i-b">${mvIk("card")}</span><span><b>${esc(T.card)}</b><small>${esc(T.cardS)}</small></span></button><button type="button" class="kk-f" aria-pressed="${suosikki()}"><span class="ark-i i-y">${mvIk("star")}</span><span><b>${esc(T.fav)}</b><small>${esc(T.favS)}</small></span></button></div>` : "");
  karttaKorttiSido(K);
  const L = K.querySelector(".ks-lista"); if (L) L.onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) karttaMene(+b.dataset.i); };
  if (id != null) {
    // Näytä kartalla -painikkeen kaksoisnapautus osuu tähän: hetken suoja (B170-245)
    if (karttaAvaus) tapShown();  // kartta latautui vasta avauksen jälkeen
    const auki = performance.now(), liianPian = (e) => e.detail !== 0 && tapAika(e) - auki <= 700;
    K.querySelector(".kk-s").onclick = (e) => { if (!liianPian(e)) sapmiSanakortti(id, nimi); };
    K.querySelector(".kk-f").onclick = (e) => {
      if (liianPian(e)) return;
      karttaSuosikki(nimi); const b = e.currentTarget; b.setAttribute("aria-pressed", String(suosikki()));
    };
  }
  karttaKorttiAuki(K); if (!karttaAvaus) overlayOpened();
  const ui = karttaUi, y = (D.y[i] - karttaV.y) * karttaV.k + ui.h / 2, raja = ui.h - K.offsetHeight - 62, x = (D.x[i] - karttaV.x) * karttaV.k + ui.w / 2;
  if (ui.w && y > raja && y < ui.h + 5 && x < K.offsetWidth + 30) karttaLiu({ k: karttaV.k, x: karttaV.x, y: karttaV.y + (y - raja) / karttaV.k });
  // Ääni vain, jos se on jo sovelluksessa (ei latauksia puhepalvelusta)
  if (paa === 0 && typeof canOpus !== "undefined" && canOpus) sayIndexReady().then((idx) => {
    const p = K.querySelector(".kk-p"); if (karttaSel !== i || !p || idx?.biret?.[nimi] == null) return;
    p.hidden = false; p.onclick = () => sanastoPlayClips([nimi], p);
  }).catch(() => {});
}
function karttaSuosikki(nimi) {  // sama kuin sanakortin tähti (app.js: toggleFavourite)
  const favs = settings.favourites;
  settings.favourites = favs.includes(nimi) ? favs.filter((f) => f !== nimi) : [nimi, ...favs];
  if (saveSettings() === false) settings.favourites = favs; else window.askPersist?.();
  window.omSync?.(); if (state.word) updateFavButton(); renderSidebar();
}
// Sama nimi monessa paikassa: kaikki merkitään, käyttäjä valitsee
function karttaMontaKortti() {
  const K = $("kartta-kortti"), D = karttaD, T = kT(), ui = karttaUi; if (!K || !ui) return;
  karttaSel = -1; karttaPaneeliPois(); K.hidden = false;
  K.innerHTML = `${karttaKahva()}<h3 lang="se">${esc(D.n[karttaMonta[0]][0])}</h3><div class="ks-t">${esc(T.same(karttaMonta.length))}</div><div class="ks-lista">${karttaMonta.map((i) => `<button type="button" data-i="${i}"><b>${esc(karttaVir(i) || D.n[i][0])}</b><small>${esc(karttaTyyppi(i))}${D.kunnat[D.k[i]] ? ` · ${esc(D.kunnat[D.k[i]])}` : ""}</small></button>`).join("")}</div>`;
  K.querySelector(".ks-lista").onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) karttaMene(+b.dataset.i); };
  karttaKorttiSido(K); karttaKorttiAuki(K); if (!karttaAvaus) overlayOpened();
  const X = karttaMonta.map((i) => D.x[i]), Y = karttaMonta.map((i) => D.y[i]), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y), vapaa = Math.max(120, ui.h - K.offsetHeight - 130);
  const k = Math.max(ui.kmin, Math.min(.35, (ui.w - 90) / Math.max(1, b - a), (vapaa - 50) / Math.max(1, d - c)));
  karttaLiu({ k, x: (a + b) / 2, y: (c + d) / 2 + (K.offsetHeight - 110) / 2 / k });
}
function karttaMene(i) {
  karttaViime = i;
  const ui = karttaUi, z = [0, 1.3, 2.2, 3.2, 4.2, 5.2, 6.1, 6.6][karttaD.t[i]];
  karttaValitse(i);
  const k = Math.min(ui.kmax, Math.max(karttaV.k, ui.kmin * 2 ** z)), K = $("kartta-kortti"), y = K.offsetWidth < ui.w - 90 ? ui.h / 2 : Math.max(Math.min(118, ui.h / 2), Math.min(ui.h / 2, ui.h - K.offsetHeight - 60));  // korkean kortin yläpuolelle
  karttaLiu({ k, x: karttaD.x[i], y: karttaD.y[i] + (ui.h / 2 - y) / k });
}
function karttaOsuma(px, py, sade = 24) {  // nimi tai piste sormen alla
  let best = -1, d0 = sade;
  for (const [x, y, i, r] of karttaUi?.osat || []) {
    let d = Math.hypot(x - px, y - py);
    if (r) d = Math.min(d, Math.hypot(Math.max(r[0] - px, 0, px - r[2]), Math.max(r[1] - py, 0, py - r[3])) + 1);
    if (d < d0) { d0 = d; best = i; }
  }
  return best;
}

// ---- Mitä kartta näyttää: nimien määrä ja lajit (hyväksytty malli kartta-tarkkuus.png)
const karttaPaneeliAuki = () => { const p = $("kartta-nakyy"); return !!p && !p.hidden; };
function karttaPaneeliPois() { if (!karttaPaneeliAuki()) return false; $("kartta-nakyy").hidden = $("kartta-tausta").hidden = true; $("kartta-kerros").setAttribute("aria-expanded", "false"); return true; }
function karttaPaneeliKiinni() { if (karttaPaneeliPois()) { overlayClosed(); $("kartta-kerros").focus({ preventScroll: true }); } }
const KARTTA_MERKIT = ['<circle cx="12" cy="12" r="5"/>', '<path d="M3 9c3-3 6-3 9 0s6 3 9 0M3 16c3-3 6-3 9 0s6 3 9 0"/>', '<path d="M12 5 20 19H4z" fill="currentColor"/>', '<circle cx="12" cy="12" r="3" fill="currentColor"/>', `<path d="${KARTTA_KUVAT[33]}"/>`];
function karttaPaneeli() {
  const P = $("kartta-nakyy"), K = $("kartta-kortti"), T = kT(), ui = karttaUi, o = ui.val || (ui.val = karttaValinnat());
  if (karttaSel >= 0 || karttaMonta.length) { karttaSel = -1; karttaMonta = []; K.hidden = true; K.innerHTML = ""; karttaKorttiAuki(K); }
  P.innerHTML = `<button type="button" class="ks-grab" aria-label="${esc(T.close)}"></button><div class="ark-y"><h3>${esc(T.what2)}</h3><button type="button" class="chip-btn kn-x" aria-label="${esc(T.close)}" title="${esc(T.close)}">✕</button></div>
    <fieldset class="kn-m"><legend>${esc(T.names)}</legend>${T.few.map((n, i) => `<label><input type="radio" name="kartta-maara" value="${i}"${i === o.maara ? " checked" : ""}><span>${esc(n)}</span></label>`).join("")}</fieldset>
    <div class="kn-l">${T.kinds.map(([n, a], i) => `<label class="kn-r r${i}">${karttaIkoni(KARTTA_MERKIT[i])}<span>${esc(n)}${a ? `<small>${esc(a)}</small>` : ""}</span><input type="checkbox" value="${i}"${o.pois.includes(i) ? "" : " checked"}></label>`).join("")}</div>
    <fieldset class="kn-k"><legend>${esc(T.langs)}</legend>${KARTTA_KIELET.map((l) => `<label><input type="checkbox" data-kieli="${l}"${l === "sme" ? " checked disabled" : o.kpois.includes(l) ? "" : " checked"}><span>${esc(langName(l))}</span></label>`).join("")}<small>${esc(T.langHelp)}</small></fieldset>`;
  const kielet = [...P.querySelectorAll("[data-kieli]")], ruudut = [...P.querySelectorAll(".kn-r [type=checkbox]")], yksi = () => { const on = ruudut.filter((x) => x.checked); for (const x of ruudut) x.disabled = on.length === 1 && x.checked; };  // vähintään yksi jää päälle
  P.onchange = () => {
    yksi(); ui.val = { maara: +P.querySelector("[type=radio]:checked").value, pois: ruudut.filter((x) => !x.checked).map((x) => +x.value), kpois: kielet.filter((x) => !x.checked).map((x) => x.dataset.kieli) };
    try { localStorage.setItem(KARTTA_MUISTI, JSON.stringify(ui.val)); } catch (e) { /* ei tallennusta */ }
    karttaNimet(); karttaPiirra();
  };
  yksi(); $("kartta-tausta").hidden = P.hidden = false; $("kartta-kerros").setAttribute("aria-expanded", "true");
  karttaKahvaSido(P, karttaPaneeliKiinni); P.querySelector(".kn-x").onclick = karttaPaneeliKiinni; overlayOpened(); karttaPiirra(); P.querySelector("[type=radio]:checked").focus({ preventScroll: true });
}

// ---- Haku nimellä (saame, norja, suomi, ruotsi)
// Kirjoitetaan usein ilman tarkkeita (iijarvi, ailegas): vertailu ilman niitä
const karttaF = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'ʹʼ’´]/g, "").replace(/đ|ð/g, "d").replace(/ŧ/g, "t").replace(/ŋ/g, "n").replace(/ø/g, "o").replace(/æ/g, "a").replace(/ʒ/g, "z").replace(/ǥ/g, "g");
const karttaKokoSana = (s, f) => (" " + s.replace(/[-–(),./]/g, " ") + " ").includes(" " + f + " ");
function karttaHae(q) {
  const D = karttaD, f = karttaF(q.trim()); if (f.length < 2) return [];
  D.haku ??= D.n.map((a, i) => karttaF([...a, ...D.o[i].split("|"), ...(D.oma[i] || D.koh.get(i)?.nimet || [])].filter(Boolean).join("\n")).split("\n"));
  const out = [];
  for (let i = 0; i < D.N; i++) {
    if (D.kieli[i] < 0) continue;
    // 0 koko nimi, 1 kokonainen sana nimessä (Siida = Sámemusea ja luondduguovddáš Siida, ei Siidavuonna), 2 nimen alku, 3 muualla
    let p = 9; for (const s of D.haku[i]) p = Math.min(p, s === f ? 0 : s.startsWith(f) ? (karttaKokoSana(s, f) ? 1 : 2) : f.length > 2 && s.includes(f) ? (karttaKokoSana(s, f) ? 1 : 3) : 9);
    if (p < 9) out.push([p * 10 + D.t[i] - (D.oma[i] ? 5 : 0), i]);
  }
  return out.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 8).map((x) => x[1]);
}

// ---- Eleet, hiiri ja näppäimistö
function karttaSido(ui) {
  const c = ui.c, P = new Map(); let alku = null, tap = null, viimeTap = null, tapAika = 0;
  const kohta = (e) => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const kaksi = () => { const [a, b] = [...P.values()]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; };
  const nollaa = () => { alku = P.size === 2 ? kaksi() : P.size === 1 ? { p: [...P.values()][0] } : null; };
  // Sivu ei saa vierittyä eikä suurentua kartan alla (iOS ei tottele pelkkää touch-actionia nipistyksessä)
  for (const n of ["touchstart", "touchmove"]) c.addEventListener(n, (e) => { if (n === "touchmove" || e.touches.length > 1) e.preventDefault(); e.stopPropagation(); }, { passive: false });
  for (const n of ["gesturestart", "gesturechange"]) c.addEventListener(n, (e) => e.preventDefault());
  c.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button) return;
    // Kartan avanneen painikkeen kaksoisnapautus: kartta ei kuuntele click-tapahtumia, joten tapGuard ei muuten koske sitä (B170-261)
    if (!P.size && e.timeStamp > 0 && e.timeStamp < tapGuardUntil) return;
    cancelAnimationFrame(karttaAnim); if (P.size >= 2) return;
    try { c.setPointerCapture(e.pointerId); } catch (x) { /* osoitin ehti poistua */ }
    P.set(e.pointerId, kohta(e)); tap = P.size === 1 ? kohta(e) : null; nollaa();
    if (!$("kartta-os").hidden) $("kartta-os").hidden = true;
    if (document.activeElement === $("kartta-q")) $("kartta-q").blur();
  });
  c.addEventListener("pointermove", (e) => {
    if (!P.has(e.pointerId)) { if (e.pointerType === "mouse") c.style.cursor = karttaOsuma(...kohta(e), 10) >= 0 ? "pointer" : "grab"; return; }
    const p = kohta(e); P.set(e.pointerId, p);
    if (tap && Math.hypot(p[0] - tap[0], p[1] - tap[1]) > 8) tap = null;  // kartta seuraa sormea alkukohdasta asti
    if (P.size === 2) {
      const n = kaksi(); karttaV.x -= (n.x - alku.x) / karttaV.k; karttaV.y -= (n.y - alku.y) / karttaV.k; karttaZoom(n.d / alku.d, n.x, n.y); alku = n;
    } else if (!tap && alku?.p) { karttaV.x -= (p[0] - alku.p[0]) / karttaV.k; karttaV.y -= (p[1] - alku.p[1]) / karttaV.k; alku.p = p; karttaRajat(ui); karttaPiirra(); }
  });
  const loppu = (e) => {
    if (!P.delete(e.pointerId)) return;
    if (e.type === "pointerup" && tap && !P.size) {
      const now = performance.now(), [x, y] = tap;
      if (viimeTap && now - tapAika < 320 && Math.hypot(viimeTap[0] - x, viimeTap[1] - y) < 30) {  // kaksoisnapautus lähentää; ensimmäisen avaama kortti kiinni
        viimeTap = null; karttaValitse(ui.ennenTap ?? -1); karttaZoomLiu(2.2, x, y);
      } else { ui.ennenTap = karttaSel; viimeTap = tap; tapAika = now; karttaValitse(karttaOsuma(x, y, e.pointerType === "mouse" ? 12 : 24)); }
    }
    tap = null; nollaa();
  };
  c.addEventListener("pointerup", loppu); c.addEventListener("pointercancel", loppu);
  c.addEventListener("wheel", (e) => { e.preventDefault(); cancelAnimationFrame(karttaAnim); karttaZoom(Math.exp(-e.deltaY * (e.deltaMode ? 30 : 1) * (e.ctrlKey ? .01 : .0022)), ...kohta(e)); }, { passive: false });
  c.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const s = 70 / karttaV.k, d = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
    if (d) { karttaV.x += d[0]; karttaV.y += d[1]; karttaRajat(ui); karttaPiirra(); }
    else if (e.key === "+" || e.key === "=") karttaZoomLiu(1.6);
    else if (e.key === "-") karttaZoomLiu(1 / 1.6);
    else if (e.key === "0") { karttaAlku(ui); karttaRajat(ui); karttaPiirra(); }
    else if (e.key === "Enter") karttaValitse(karttaOsuma(ui.w / 2, ui.h / 2, Math.max(ui.w, ui.h)));
    else return;
    e.preventDefault(); e.stopPropagation();
  });
  ui.box.querySelector(".kartta-z").onclick = (e) => { const b = e.target.closest("[data-kz]"); if (b) karttaZoomLiu(b.dataset.kz === "1" ? 2 : .5); };
  ui.box.onkeydown = (e) => { if (e.key === "Escape" && !e.defaultPrevented && (karttaPaneeliAuki() || karttaSel >= 0 || karttaMonta.length)) { e.preventDefault(); e.stopPropagation(); if (karttaPaneeliAuki()) karttaPaneeliKiinni(); else { karttaValitse(-1); c.focus({ preventScroll: true }); } } };
  $("sapmi-ohje").onclick = sapmiOhje;
  $("kartta-kerros").onclick = () => (karttaPaneeliAuki() ? karttaPaneeliKiinni() : karttaPaneeli()); $("kartta-tausta").onpointerdown = (e) => { e.preventDefault(); karttaPaneeliKiinni(); };
  const q = $("kartta-q"), os = $("kartta-os"); let hits = [];
  const nayta = () => {
    hits = karttaHae(q.value); os.hidden = q.value.trim().length < 2;
    os.innerHTML = hits.map((i) => { const j = karttaD.kieli[i], v = karttaVir(i); return `<button type="button" data-i="${i}"><b lang="${KARTTA_LS[j]}">${esc(karttaD.n[i][j])}</b>${j ? ` <span>· ${esc(langName(KARTTA_KIELET[j]))}</span>` : ""}${v ? ` <span>${esc(v)}</span>` : ""}<small>${esc(karttaTyyppi(i))}${karttaD.kunnat[karttaD.k[i]] && karttaD.l[i] && !karttaD.kk[i] ? ` · ${esc(karttaD.kunnat[karttaD.k[i]])}` : ""}</small></button>`; }).join("") || `<p>${esc(kT().none)}</p>`;
  };
  const mene = (i) => { os.hidden = true; c.focus({ preventScroll: true }); karttaMene(i); };
  q.addEventListener("input", nayta); q.addEventListener("focus", () => { if (q.value.trim().length > 1) nayta(); });
  q.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && hits.length && !os.hidden) { e.preventDefault(); mene(hits[0]); }
    else if (e.key === "ArrowDown" && !os.hidden) { e.preventDefault(); os.querySelector("button")?.focus(); }
    else if (e.key === "Escape" && (q.value || !os.hidden)) { e.preventDefault(); e.stopPropagation(); q.value = ""; os.hidden = true; }
  });
  os.addEventListener("keydown", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (e.key === "ArrowDown") { e.preventDefault(); b.nextElementSibling?.focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); (b.previousElementSibling || q).focus(); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); os.hidden = true; q.focus(); }
  });
  ui.box.querySelector(".kartta-yla").addEventListener("focusout", (e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) os.hidden = true; });
  os.onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) mene(+b.dataset.i); };
}
// ---- Sápmi-näkymä (Lisää-valikko, sanakortin ja sanan kuplan Näytä kartalla)
const sapmiAuki = () => !$("sapmi-view").hidden;
// Lávvu: huippu kohdassa lx, y - h (Sápmi-sivun ja Pelit-sivun maisema)
const sapmiLavvu = (lx, y, h, tumma, viiva) => `<g stroke="${tumma ? "#a9805c" : "#5b3a22"}" stroke-width="${viiva}" stroke-linecap="round"><path d="M${lx - h * .07} ${y - h * 1.17}L${lx + h * .1} ${y - h * .8}M${lx + h * .07} ${y - h * 1.17}L${lx - h * .1} ${y - h * .8}M${lx} ${y - h * 1.2}V${y - h * .8}"/></g><path d="M${lx} ${y - h}L${lx + h * .55} ${y}Q${lx} ${y + h * .09} ${lx - h * .55} ${y}Z" fill="${tumma ? "#e6d9bd" : "#fff7e6"}"/><path d="M${lx} ${y - h * .62}L${lx + h * .13} ${y + h * .03}L${lx - h * .13} ${y + h * .03}Z" fill="#f59e0b"/>`;
// Haku Takaisin- ja Pelaa-painikkeiden väliin: Pelaa-painikkeen leveys vaihtelee kielittäin
// kapea: iso teksti puhelimessa, haku omalla rivillään. etsi: kysymys korttina kartan päällä, kun näkymä on riittävän iso; sivulla: kortti kartan vasemmassa laidassa
const sapmiOhje = () => { const O = t("sapmiOhje"); mvOhje({ otsikko: O.o, rivit: [["globe", "b"], ["paikka", "r"], ["haku", "v"], ["tasot", "g"], ["noppa", "y"]].slice(0, settings.game === false ? 4 : 5).map(([k, c], i) => [k === "globe" ? mvIk(k) : MV_OI[k], c, ...O.r[i]]) }); };
function sapmiMitat() {
  const V = $("sapmi-view"), b = $("sapmi-play"), w = V.clientWidth, h = V.clientHeight; if (!w) return;
  if (b.offsetWidth || settings.game === false) V.style.setProperty("--pelaa", `${b.offsetWidth || -8}px`);
  const l = { kapea: w < 300, sivulla: w >= 560 && h < 560, etsi: karttaPeli?.q?.tapa === 1 && w >= 300 && (h >= 560 || w >= 560 && h >= 250) };
  for (const k in l) V.classList.toggle(k, l[k]);
}
function sapmiKieli() { const T = kT(); $("sapmi-play").lastElementChild.textContent = T.play; $("sapmi-play").setAttribute("aria-label", T.play); $("sapmi-open").querySelector("small").textContent = T.sub; $("sapmi-set").setAttribute("aria-label", T.set); $("sapmi-set").title = T.set; }
function sapmiOtsikko() {
  const p = !!karttaPeli, T = kT(); $("sapmi-view").classList.toggle("pelissa", p);
  $("sapmi-title").textContent = p ? tavut(T.game) : "Sápmi"; $("sapmi-title").lang = p ? "" : "se";
  $("sapmi-play").hidden = p || settings.game === false; if ($("sapmi-ohje")) $("sapmi-ohje").hidden = p; $("sapmi-set").hidden = !p; $("sapmi-pills").innerHTML = "";
  sapmiKieli(); sapmiMitat();
}
let sapmiPaluu = null;  // kartalta avattu sanakortti: { hash, sanasto } -> Takaisin palaa kartalle
let sapmiSanastosta = false, sapmiKuvasta = false, sapmiPelista = false;  // kartta avattiin sanaston tai kuvan päälle
let karttaMukana = false;  // kartta avattiin suoraan tähän paikkaan (sanakortin nasta): Takaisin sulkee kartan heti, myös Androidissa (B170-126)
let karttaAvaus = false;  // paikka avataan samalla napautuksella kuin kartta
function openSapmi(o = {}) {  // o: { palaa } = entinen paikka, { nimi, id, fi } = näytä tämä paikka
  if (typeof closeDrawer === "function") closeDrawer();
  if (typeof stopTts === "function") stopTts();
  if (typeof closeFormPop === "function") closeFormPop();
  sanastoStopAudio();
  if (!o.palaa) { karttaSel = karttaViime = -1; karttaMonta = []; if (!o.nimi) karttaV = null; }
  karttaPeli = null; karttaMukana = false; sapmiSanastosta = !$("sanasto-view").hidden; sapmiKuvasta = !$("ocr-view").hidden; sapmiPelista = !$("peli-view").hidden;
  $("sapmi-view").hidden = false; overlayOpened(); sapmiOtsikko();
  // Paikan kortti kuuluu avaukseen: ei omaa historian merkintää, vaikka aineisto latautuisi vasta nyt (B170-126)
  karttaPiirraNakyma(o.nimi ? () => { karttaAvaus = true; try { sapmiNayta(o); } finally { karttaAvaus = false; } } : null);
}
function sapmiNayta({ nimi, id, fi, kohta }) {
  const D = karttaD; let c = [];
  for (let i = 0; i < D.N; i++) if (D.n[i][0] === nimi) c.push(i);
  if (kohta) c = c.filter((i) => D.x[i] === kohta[0] && D.y[i] === kohta[1]).slice(0, 1);  // Paikannimet-peli
  else if (fi) c = c.filter((i) => D.oma[i]?.[0] === fi);
  else {
    // Vain paikat, joita sanakortti tarkoittaa, ja oman listan paikat; muut samannimiset eivät ole sanakortin paikkoja
    const r = id != null ? all("SELECT finnish_translation AS f, nob_translation AS n, eng_translation AS e FROM dictionary WHERE id = ?", [Number(id)])[0] : null;
    const kaan = r ? karttaKaannokset(r.f, r.n, r.e) : [];
    const h = c.filter((i) => D.oma[i] || D.o[i].toLowerCase().split("|").some((x) => x && kaan.includes(x))); if (h.length) c = h;
  }
  if (!c.length) return;
  if (c.length === 1) return karttaMene(c[0]);
  karttaMonta = c; karttaMukana = true; karttaPiirra(); karttaMontaKortti();
}
function hideSapmi(hiljaa) {  // hiljaa: sanakortti avautuu heti perään, historian merkinnät jäävät kortin alle
  const oli = sapmiAuki(); if (!oli) return false;
  sanastoStopAudio(); clearTimeout(karttaPeli?.ajastin); karttaPeli = null; $("sapmi-view").hidden = true; karttaSulje(); $("sapmi-body").textContent = ""; if (hiljaa !== true) overlayClosed(); return true;
}
function sapmiTakaisin() {  // peli -> kartta, paikan kortti -> kartta, kartta kiinni
  if (!sapmiAuki()) return false;
  const d = topDialog(); if (d) { d.close(); return true; }
  if (karttaPeli) karttaPeliLoppu(); else if (karttaPaneeliAuki()) karttaPaneeliKiinni(); else if ((karttaSel >= 0 || karttaMonta.length) && !karttaMukana) karttaValitse(-1); else hideSapmi();
  return true;
}
function sapmiSanakortti(id, nimi) {
  // Kartta avattiin tältä sanakortilta: kortti on jo alla
  if (!sapmiSanastosta && !sapmiKuvasta && !sapmiPelista && state.word?.id === Number(id) && location.hash.startsWith("#/sana/") && !$("word").hidden) return hideSapmi();
  const sanasto = sapmiSanastosta, kuva = sapmiKuvasta, peli = sapmiPelista, sel = karttaSel; hideSapmi(true); if (kuva) $("ocr-view").hidden = true;
  if (peli) { peliStopAudio(); $("peli-view").hidden = true; }  // peli jää sellaisenaan, Takaisin tuo sen kartan alle (B170-237)
  sanastoOpenCard(id, nimi); sapmiPaluu = { hash: sanastoReturnHash, sanasto, kuva, peli, sel }; sanastoReturnHash = null;
}
function sapmiPalaa() { const p = sapmiPaluu; sapmiPaluu = null; if (p.sanasto) openSanastot(); if (p.kuva) openOcr(); if (p.peli) $("peli-view").hidden = false; karttaSel = p.sel; karttaMonta = []; openSapmi({ palaa: true }); }

// Näytä kartalla: sanakortti (app.js) ja sanan kupla paikkalistoissa (sanastot.js)
const KARTTA_PIN = karttaIkoni('<path d="M12 21c-4-4.500-7-7.900-7-11.500a7 7 0 0 1 14 0C19 13.100 16 16.500 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>');
let karttaSanat = null;
const karttaSanatLataa = () => (karttaSanat ||= fetch("kartta-sanat.json").then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((a) => new Set(a)).catch(() => { karttaSanat = null; return new Set(); }));
// Sanan paikka kartalla: { nimi, id }. Suomen tai norjan nimi omana hakusananaan (Inari, Karigasniemi): sama paikka saamenkielisellä
// nimellään, kun niitä on tasan yksi
const karttaKohde = (w) => (!w || w.pos !== "N" || !/^\p{Lu}/u.test(w.sme_lemma) ? Promise.resolve(null) : karttaSanatLataa().then((s) => {
  if (s.has(w.sme_lemma)) return { nimi: w.sme_lemma, id: w.id };
  const r = all("SELECT id, sme_lemma FROM dictionary WHERE pos = 'N' AND (finnish_translation = ? OR nob_translation = ?)", [w.sme_lemma, w.sme_lemma]).filter((x) => s.has(x.sme_lemma));
  return new Set(r.map((x) => x.sme_lemma)).size === 1 ? { nimi: r[0].sme_lemma, id: r[0].id } : null;
}));
window.karttaKortti = (w) => {
  const b = $("map-btn"); if (!b) return; b.hidden = true;
  karttaKohde(w).then((o) => { if (state.word?.id !== w?.id || !o) return; b.innerHTML = KARTTA_PIN; b.title = kT().show; b.setAttribute("aria-label", kT().show); b.hidden = false; b.onclick = () => openSapmi(o); });
};
// Kuvan sanan paneeli (app.js): sama nuppineula kopiointikuvakkeen perään, myös taivutusmuodolle ja suomen tai norjan nimelle
window.karttaKuvaan = async (idt, i) => {
  for (const id of new Set(idt.filter(Boolean).map(Number))) {
    const o = await karttaKohde(all("SELECT id, sme_lemma, pos FROM dictionary WHERE id = ?", [id])[0]);
    if (!o) continue;
    const kopio = $("ocr-bubble").querySelector(".sh-word .sh-copy");
    if (ocr?.picked !== i || !kopio || $("ocr-bubble").querySelector("[data-map]")) return;
    kopio.insertAdjacentHTML("afterend", `<button type="button" class="sh-copy sh-map" data-map="${o.id}" data-nimi="${esc(o.nimi)}" aria-label="${esc(kT().show)}" title="${esc(kT().show)}">${KARTTA_PIN}</button>`);
    return;
  }
};
const karttaListassa = (w) => (["paikat", "luontopaikat"].includes(sanastoAuki) && sanastoSami() !== "smn" && w.closest("#sanasto-body") ? sanastoLists().find((l) => l.id === sanastoAuki)?.rows.find((r) => (r.sme || []).some((x) => x.w.includes(w.dataset.say))) : null);
window.karttaPopButton = (w) => (karttaListassa(w) ? `<button class="b-map" aria-label="${esc(kT().show)}" title="${esc(kT().show)}">${KARTTA_PIN}</button>` : "");

// ---- Karttapeli: vain sovelluksen omien listojen paikat; ei jokia eikä alueita, joilla ei ole yhtä pistettä
const KP_AVAIN = "satni-karttapeli";
let karttaPeli = null;
const kpMuisti = () => { let o = {}; try { o = JSON.parse(localStorage.getItem(KP_AVAIN) || "{}") || {}; } catch (e) { /* yksityinen tila */ }
  // Vioittunut arvo (esim. muokattu varmuuskopio) ei pysäytä peliä (yötesti 28.12.)
  const paras = {}; for (const [k, v] of Object.entries(o.paras && typeof o.paras === "object" ? o.paras : {})) if (typeof v === "number" && v >= 0) paras[k] = v;
  return { tapa: [1, 2].includes(o.tapa) ? o.tapa : 0, elamat: o.elamat === 1 ? 1 : 3, aani: typeof settings.gameMuteOne === "boolean" ? !settings.gameMuteOne : o.aani !== false && !peliMuted(), paras };  // ääni: sama asetus kuin muissa peleissä
};
const kpTalleta = (o) => { try { localStorage.setItem(KP_AVAIN, JSON.stringify({ ...kpMuisti(), ...o })); } catch (e) { /* ei tallennusta */ } };
const kpSekoita = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const kpEtaisyys = (a, b) => Math.hypot(karttaD.x[a] - karttaD.x[b], karttaD.y[a] - karttaD.y[b]);
function karttaPeliAlku() {
  if (!karttaD) return;
  sanastoStopAudio(); karttaSel = -1; karttaMonta = []; karttaSulje();
  const m = kpMuisti(); clearTimeout(karttaPeli?.ajastin);
  karttaPeli = { pisteet: 0, elamat: m.elamat, max: m.elamat, ohi: [], nahdyt: [], q: null };
  overlayOpened(); sapmiOtsikko(); kpSeuraava();
}
function karttaPeliLoppu() { clearTimeout(karttaPeli?.ajastin); karttaPeli = null; sanastoStopAudio(); overlayClosed(); sapmiOtsikko(); karttaPiirraNakyma(); $("sapmi-play").focus({ preventScroll: true }); }
function kpPillerit() {
  const T = kT(), r = karttaPeli, best = kpMuisti().paras[r.max] || 0;
  $("sapmi-pills").innerHTML = [["streak", T.streak, PELI_FLAME, r.pisteet], ["best", T.best, PELI_CUP, best], ["lives", T.lives, PELI_HEART, r.elamat]]
    .map(([c, n, i, v]) => `<span class="peli-pill ${c}" title="${esc(n)}"><span class="sr-only">${esc(n)}: </span>${i}<b>${v}</b></span>`).join("");
}
function kpSeuraava() {
  const r = karttaPeli, D = karttaD; if (!r) return;
  const taso = r.pisteet < 6 ? 2 : 9, kaikki = [];
  for (let i = 0; i < D.N && D.oma[i]; i++) if ([0, 1, 2, 4, 12].includes(D.l[i] % 100) && D.t[i] <= taso && D.n[i][0]) kaikki.push(i);
  const tapa = [Math.random() < .5 ? 1 : 2, 1, 2][kpMuisti().tapa];
  const oikea = kpSekoita(kaikki.filter((i) => !r.nahdyt.includes(i)))[0]; r.nahdyt = [oikea, ...r.nahdyt].slice(0, 14);
  const muut = kpSekoita(kaikki.filter((i) => i !== oikea && D.n[i][0] !== D.n[oikea][0]));
  let v = [oikea];
  if (tapa === 1) { for (const raja of [1500, 900]) for (const i of muut) if (v.length < 8 && !v.includes(i) && kpEtaisyys(i, oikea) < 9000 && v.every((x) => kpEtaisyys(x, i) > raja)) v.push(i); }
  else { const sama = (i) => KARTTA_VESI.has(D.l[i] % 100) === KARTTA_VESI.has(D.l[oikea] % 100); muut.sort((a, b) => sama(b) - sama(a)); for (const i of muut) if (v.length < 4 && v.every((x) => kpEtaisyys(x, i) > 500)) v.push(i); }
  if (tapa === 1) for (;;) {  // pisteiden väli vähintään 40 px, jotta sormi osuu oikeaan (kapea näyttö)
    const V = $("sapmi-view"), k = kpRajaus(v, V.clientWidth * (V.classList.contains("sivulla") ? .6 : 1), Math.max(230, V.clientHeight - (V.classList.contains("sivulla") ? 80 : 290))).k;
    const liian = v.find((i) => i !== oikea && v.some((j) => j !== i && kpEtaisyys(i, j) * k < 40)); if (liian === undefined || v.length < 4) break;
    v = v.filter((i) => i !== liian);
  }
  r.q = { tapa, oikea, v: kpSekoita(v), vastaus: null };
  kpPiirra(); $("sapmi-body").scrollTop = 0;
  if (tapa === 1) kpAani();
}
function kpAani(pyydetty) {
  const r = karttaPeli, b = $("sapmi-body").querySelector(".kp-p"); if (!r || (!pyydetty && !kpMuisti().aani) || typeof canOpus === "undefined" || !canOpus) return;
  const nimi = karttaD.n[r.q.oikea][0], q = r.q;
  sayIndexReady().then((idx) => { if (karttaPeli?.q !== q || idx?.biret?.[nimi] == null) return; if (b?.isConnected) b.hidden = false; if (b?.isConnected && (pyydetty || kpMuisti().aani)) sanastoPlayClips([nimi], b); }).catch(() => {});
}
// Pitkä paikannimi katkeaa isolla tekstillä sanan osien välistä (Kárášjohka = Káráš-johka), ei mistä sattuu
const kpTavut = (n) => (n.length < 9 ? n : n.replace(/(\p{L}{2,})(johka|jávri|eatnu|duottar|njárga|vuotna|vuonna|várri|bahta|váhki|feasta|geaidnu|guoika|mohkki|ruovdi|oaivi|giella|gilli|čielgi|suolu|uorri|terálas|párándi|lánda|márku|savvon|rávju|šaldi)$/u, "$1\u00AD$2"));
// Nimi ei katkea keskeltä sanaa (B170-121): jos pisin tavutettu osa ei mahdu puoleen leveyteen, vaihtoehdot allekkain
function kpMahtuu() {
  const o = $("sapmi-body").querySelector(".peli-opts"); if (!o) return;
  o.classList.remove("yksi"); const x = [...o.querySelectorAll(".po-txt")], tila = x.map((e) => e.getBoundingClientRect().width);
  for (const e of x) e.style.cssText += "overflow-wrap:normal;flex:none;width:min-content";
  const yli = x.some((e, i) => e.getBoundingClientRect().width > tila[i]);
  for (const e of x) e.style.overflowWrap = e.style.flex = e.style.width = "";
  o.classList.toggle("yksi", yli);
}
function kpPiirra() {
  const r = karttaPeli, q = r.q, D = karttaD, T = kT(), nimi = D.n[q.oikea][0], v1 = q.tapa === 1; kpPillerit(); sapmiMitat();
  const ylos = v1 ? `<div class="kp-k"><div><small>${esc(T.tap)}</small><b lang="se">${esc(nimi)}</b></div><button type="button" class="speak-btn kp-p" hidden aria-label="${esc(t("listenTo", nimi))}">${SPEAK_ICON}</button></div>` : "";
  const kartta = `<div class="kp-m"><canvas aria-hidden="true"></canvas>${v1 ? q.v.map((i, n) => `<button type="button" class="kp-d" data-i="${i}" aria-label="${esc(`${T.dot} ${n + 1}, ${T.maa[D.m[i]]}`)}"><i></i></button>`).join("") : ""}</div>`;
  $("sapmi-body").innerHTML = `<div class="kp ${v1 ? "etsi" : "nelja"}">${v1 ? ylos + kartta : `<div class="kp-k"><small>${esc(T.what)}</small><button type="button" class="speak-btn kp-p" hidden aria-label="${esc(t("listenTo", nimi))}">${SPEAK_ICON}</button>${kartta}</div>
    <div class="peli-opts">${q.v.map((i, n) => `<button type="button" class="peli-opt" data-i="${i}"><span class="po-key">${"ABCD"[n]}</span><span class="po-txt" lang="se">${esc(kpTavut(D.n[i][0]))}</span><span class="po-mark"></span></button>`).join("")}</div>`}<div class="kp-f" role="status"></div></div>`;
  if (v1) sayIndexReady().then((idx) => { const b = $("sapmi-body").querySelector(".kp-p"); if (karttaPeli?.q === q && b && idx?.biret?.[nimi] != null && typeof canOpus !== "undefined" && canOpus) { b.hidden = false; b.onclick = () => kpAani(true); } }).catch(() => {});
  const alku = performance.now();  // "Pelaa uudelleen" kahdesti napautettuna: toinen napautus ei vastaa uuteen tehtävään (yötesti 28.12.)
  $("sapmi-body").querySelector(".kp").onclick = (e) => { const b = e.target.closest("[data-i]"); if (b && q.vastaus === null && performance.now() - alku > 300) kpVastaa(+b.dataset.i); };
  kpKartta(); const m = $("sapmi-body").querySelector(".kp-m"); r.ro?.disconnect(); r.ro = new ResizeObserver(() => { kpKartta(); kpMahtuu(); }); r.ro.observe(m); kpMahtuu();
}
function kpRajaus(v, w, h) {
  const D = karttaD, X = v.map((i) => D.x[i]), Y = v.map((i) => D.y[i]), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y);
  return { x: (a + b) / 2, y: (c + d) / 2, k: Math.min((w - 90) / Math.max(4000, b - a), (h - 90) / Math.max(4000, d - c)) };
}
function kpKartta() {
  const r = karttaPeli, m = $("sapmi-body").querySelector(".kp-m"), D = karttaD; if (!r?.q || !m?.clientWidth) return;
  const w = m.clientWidth, h = m.clientHeight, c = m.firstElementChild, dpr = Math.min(3, window.devicePixelRatio || 1), q = r.q, C = karttaVarit();
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
  // Etsi kartalta: pisteet kysymyskortin ja palautteen väliin (vaakanäytöllä kortin oikealle puolelle)
  let vara = [0, 0, 0];  // vasen, ylä, ala
  if ($("sapmi-view").classList.contains("etsi")) { const z = m.getBoundingClientRect(), s = z.width / w || 1, a = [$("sapmi-view").querySelector(".sanasto-head"), $("sapmi-body").querySelector(".kp-k")].map((x) => x.getBoundingClientRect()), f = $("sapmi-body").querySelector(".kp-f");
    const o = (Math.max(a[0].right, a[1].right) - z.left) / s; vara = o < w * .6 ? [o, 0, 0] : [0, (a[1].bottom - z.top) / s, Math.max(92, f.offsetHeight + 16)]; }
  const v = q.tapa === 1 ? kpRajaus(q.v, w - vara[0], h - vara[1] - vara[2]) : { x: D.x[q.oikea], y: D.y[q.oikea], k: w / 11000 };
  // Kartta täyttää ruudun, paitsi jos piste jäisi silloin näkyvistä (kaukana toisistaan olevat paikat ja pitkä palaute)
  v.k = Math.max(v.k, Math.min(w / D.w, h / D.h), Math.min(Math.max(w / D.w, h / D.h), q.tapa === 1 ? v.k * 1.1 : Infinity)); v.x -= vara[0] / 2 / v.k; v.y -= (vara[1] - vara[2]) / 2 / v.k; const rx = w / v.k / 2, ry = h / v.k / 2; if (2 * rx - vara[0] / v.k <= D.w) v.x = Math.min(D.w - rx, Math.max(rx - vara[0] / v.k, v.x)); if (2 * ry - (vara[1] + vara[2]) / v.k <= D.h) v.y = Math.min(D.h - ry + vara[2] / v.k, Math.max(ry - vara[1] / v.k, v.y));  // kortin alle saa jäädä kartan ulkopuolta
  const g = c.getContext("2d"), kohta = (i) => [(D.x[i] - v.x) * v.k + w / 2, (D.y[i] - v.y) * v.k + h / 2], fs = Math.round(15 * karttaIso());
  karttaPohja(g, v, w, h, dpr, Math.round(12 * karttaIso()));
  if (q.tapa !== 1) { karttaNeula(g, ...kohta(q.oikea), 1.3); return; }
  for (const b of m.querySelectorAll(".kp-d")) { const [x, y] = kohta(+b.dataset.i); b.style.left = x + "px"; b.style.top = y + "px"; }
  if (q.vastaus === null) return;
  // Vastauksen jälkeen oikean (vihreä) ja väärän (punainen) pisteen nimet
  g.font = `700 ${fs}px ${karttaFontti()}`; g.textAlign = "center"; g.lineWidth = 4; g.lineJoin = "round"; g.strokeStyle = C.halo; const varattu = [], tumma = karttaTumma();
  for (const [i, col] of [[q.oikea, tumma ? "#4ade80" : "#15803d"], ...(q.vastaus !== q.oikea ? [[q.vastaus, tumma ? "#fb7185" : "#be123c"]] : [])]) {
    const [x, y] = kohta(i), n = D.n[i][0], l = g.measureText(n).width / 2 + 4, px = Math.min(w - l, Math.max(l + vara[0], x));
    // Yläpuolelle tai alapuolelle: ei toisen nimen eikä toisen pisteen päälle
    const tukossa = (t) => t < fs + 4 + vara[1] || t > h - 4 - vara[2] || varattu.some((o) => Math.abs(o[0] - px) < l + o[2] && Math.abs(o[1] - t) < fs + 6) || q.v.some((j) => { const [a2, b2] = kohta(j); return j !== i && Math.abs(a2 - px) < l + 11 && Math.abs(b2 - t + fs * .35) < fs * .5 + 12; });
    const ty = [y - 20, y + 20 + fs * .8, y - 38, y + 38 + fs * .8].find((t) => !tukossa(t)) ?? y - 20;
    varattu.push([px, ty, l]); g.strokeText(n, px, ty); g.fillStyle = col; g.fillText(n, px, ty);
  }
}
function kpVastaa(i) {
  const r = karttaPeli, q = r.q, D = karttaD, T = kT(), ok = i === q.oikea, nimi = D.n[q.oikea][0], body = $("sapmi-body"); q.vastaus = i;
  for (const b of body.querySelectorAll("[data-i]")) { const j = +b.dataset.i; b.disabled = true; b.classList.toggle("right", j === q.oikea); b.classList.toggle("wrong", !ok && j === i); const m = b.querySelector(".po-mark"); if (m && (j === q.oikea || j === i)) m.textContent = j === q.oikea ? "✓" : "✗"; }
  const f = body.querySelector(".kp-f"), sel = `${nimi} = ${karttaVir(q.oikea)}`;
  if (ok) { r.pisteet++; const m = kpMuisti(); if (r.pisteet > (m.paras[r.max] || 0)) { kpTalleta({ paras: { ...m.paras, [r.max]: r.pisteet } }); r.ennatys = true; } }
  else { r.elamat--; if (!r.ohi.includes(q.oikea)) r.ohi.push(q.oikea); }
  kpPillerit(); kpKartta();
  f.className = `kp-f auki ${ok ? "ok" : "ei"}`;
  f.innerHTML = ok ? `<div><b>${esc(T.ok)}</b><small>${esc(sel)}</small></div>`
    : `<div><b>${q.tapa === 1 ? `${esc(T.was)} <span lang="se">${esc(D.n[i][0])}</span>` : `${esc(T.right)} <span lang="se">${esc(nimi)}</span>`}</b><small>${esc(sel)}${q.tapa === 1 ? `, ${esc(T.green)}` : ""}</small></div><button type="button" class="kp-n">${esc(T.next)}</button>`;
  if (q.tapa === 1) kpKartta();  // palautteen korkeus tiedetään vasta nyt
  const jatka = () => { if (karttaPeli === r && r.q === q) { clearTimeout(r.ajastin); if (r.elamat > 0) kpSeuraava(); else kpLoppui(); } };
  if (ok) r.ajastin = setTimeout(jatka, 1700); else { const b = f.querySelector(".kp-n"); b.onclick = jatka; b.focus({ preventScroll: true }); f.scrollIntoView({ block: "nearest" }); }
  if (q.tapa === 2) kpAani();
}
function kpLoppui() {
  const r = karttaPeli, D = karttaD, T = kT(); r.ro?.disconnect(); r.q = null; kpPillerit(); sapmiMitat();
  $("sapmi-body").innerHTML = `<div class="kp"><div class="kp-l"><h3>${esc(T.over)}</h3><p class="kp-s">${r.pisteet}</p>${r.ennatys ? `<p><b>${esc(T.newBest)}</b></p>` : `<p>${esc(T.best)}: ${kpMuisti().paras[r.max] || 0}</p>`}
    <h4>${esc(T.miss)}</h4><ul>${r.ohi.map((i) => `<li><b lang="se">${esc(D.n[i][0])}</b> ${esc(karttaVir(i))}</li>`).join("")}</ul>
    <button type="button" class="peli-primary">${esc(T.again2)}</button><button type="button" class="peli-secondary">${esc(T.toMap)}</button></div></div>`;
  $("sapmi-body").querySelector(".peli-primary").onclick = karttaPeliAlku; $("sapmi-body").querySelector(".peli-secondary").onclick = karttaPeliLoppu; $("sapmi-body").querySelector(".peli-primary").focus({ preventScroll: true });
}
function kpAsetukset() {
  let d = $("kp-dlg"); if (!d) { d = document.createElement("dialog"); d.id = "kp-dlg"; d.className = "kg-dlg"; document.body.append(d); d.addEventListener("click", (e) => { if (e.target === d) d.close(); }); }
  const piirra = () => {
    const T = kT(), m = kpMuisti(), rivi = (n, a, v, l) => `<fieldset class="kn-m"><legend>${esc(n)}</legend>${v.map((x, i) => `<label><input type="radio" name="kp-${a}" data-a="${a}" value="${x}"${m[a] === x ? " checked" : ""}><span>${esc(l[i])}</span></label>`).join("")}</fieldset>`;
    d.setAttribute("aria-label", T.set);
    d.innerHTML = `<div class="kg-dh"><h3>${esc(T.set)}</h3><button type="button" class="chip-btn" data-x aria-label="${esc(T.close)}">✕</button></div>${rivi(T.way, "tapa", [0, 1, 2], T.ways)}${rivi(T.lives, "elamat", [3, 1], ["3", "1"])}<div class="kn-l"><label class="kn-r"><span class="ark-i i-b">${mvIk("snd")}</span><span>${esc(T.sound)}</span><input type="checkbox" class="rasti" data-a="aani"${m.aani ? " checked" : ""}></label></div>`;
  };
  piirra(); const ennen = kpMuisti().elamat;
  d.onclick = (e) => { if (e.target.closest("[data-x]")) d.close(); };
  d.onchange = (e) => { const x = e.target, a = x.dataset.a; if (a === "aani") peliSetMuted(!x.checked); else if (a) kpTalleta({ [a]: +x.value }); };
  d.onclose = () => { if (karttaPeli && kpMuisti().elamat !== ennen) karttaPeliAlku(); overlayClosed(); };  // elämien määrä vaihtui: uusi peli
  d.showModal(); overlayOpened();
}

window.karttaTeema = () => { if (karttaUi && karttaD) karttaPiirra(); if (karttaPeli) { sapmiMitat(); kpKartta(); } };
matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", () => window.karttaTeema());
function sidoSapmi() {
  overlayLayerFns.push(() => (sapmiAuki() && (karttaPeli || karttaPaneeliAuki() || karttaSel >= 0 || karttaMonta.length) ? 1 : 0));
  $("sapmi-back").onclick = sapmiTakaisin; $("sapmi-play").onclick = () => { karttaPeliAlku(); tapGuard(500); };  // pelin ⚙ tulee samaan kohtaan (B170-194)
  $("sapmi-set").onclick = kpAsetukset; $("sapmi-open").onclick = () => openSapmi();
  { const o = new ResizeObserver(sapmiMitat); o.observe($("sapmi-play")); o.observe($("sapmi-view")); }
  const base = window.closeOcr; window.closeOcr = () => sapmiTakaisin() || (base ? base() : false);
  const paluu = window.backToOcr; window.backToOcr = () => { if (sapmiPaluu && location.hash === sapmiPaluu.hash) { sapmiPalaa(); return true; } return paluu ? paluu() : false; };
  window.addEventListener("popstate", () => { if (sapmiPaluu && location.hash !== sapmiPaluu.hash) sapmiPalaa(); });
  $("form-pop").addEventListener("click", (e) => { const w = formPopTarget; if (!e.target.closest(".b-map") || !w) return; const r = karttaListassa(w); if (r) openSapmi({ nimi: w.dataset.say, fi: r.fi[0] }); });
  const ui = window.setUiLanguage;
  window.setUiLanguage = (code) => {
    ui(code); sapmiKieli(); window.karttaKortti(state.word);
    if (!sapmiAuki()) return;
    if (karttaPeli) { sapmiOtsikko(); if (!karttaPeli.q) kpLoppui(); else if (karttaPeli.q.vastaus === null) kpPiirra(); else { clearTimeout(karttaPeli.ajastin); if (karttaPeli.elamat > 0) kpSeuraava(); else kpLoppui(); } }
    else { sapmiOtsikko(); karttaPiirraNakyma(); }
  };
  sapmiKieli();
}
if (document.readyState === "complete") sidoSapmi(); else window.addEventListener("load", sidoSapmi);  // muiden näkymien jälkeen: Takaisin sulkee Sápmin ensin
