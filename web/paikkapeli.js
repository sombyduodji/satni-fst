"use strict";
// Paikannimet (käyttäjä 30.12.2026, malli hyväksytty): missä paikka on kartalla (neljä neulaa) ja mikä on paikan nimi saameksi.
// Vain Vállje, tavallinen ja 60 s. Paikat minipeli.json: paikat (paikkapeli.py valitsee ne kartan paikoista), pohja on Sápmin kartta (kartta.js).
// Rivi: [saame, suomi, norja, englanti, laji, taso, maa, x, y, kysyttävät kielet (1 fi, 2 nb, 4 en), inari, koltta, luulaja, etelä]
const PELI_PLACE_TASO = { __proto__: null, placesKnown: 1, placesMore: 2 };
const peliIsPlace = (mode) => mode in PELI_PLACE_TASO;
const PK_VARIT = ["#2563eb", "#c2410c", "#7c3aed", "#0f766e"];
const PK_T = {
  fi: { missa: "Missä on", mika: "Mikä on saameksi", oikein: "Oikein", vaara: "Väärin", muut: "Sama paikka muilla kielillä", kartalla: "Näytä kartalla", seuraava: "Seuraava", neula: "Neula",
    kielet: ["pohjoissaame", "suomi", "norja", "englanti", "ruotsi", "inarinsaame", "koltansaame", "luulajansaame", "eteläsaame"], v: ["vasemmalla", "keskellä", "oikealla"], y: ["ylhäällä", "keskellä", "alhaalla"] },
  nb: { missa: "Hvor er", mika: "Hva heter dette på samisk", oikein: "Riktig", vaara: "Feil", muut: "Samme sted på andre språk", kartalla: "Vis på kartet", seuraava: "Neste", neula: "Nål",
    kielet: ["nordsamisk", "finsk", "norsk", "engelsk", "svensk", "enaresamisk", "skoltesamisk", "lulesamisk", "sørsamisk"], v: ["til venstre", "i midten", "til høyre"], y: ["øverst", "i midten", "nederst"] },
  en: { missa: "Where is", mika: "What is this called in Sámi", oikein: "Right", vaara: "Wrong", muut: "The same place in other languages", kartalla: "Show on the map", seuraava: "Next", neula: "Pin",
    kielet: ["North Sámi", "Finnish", "Norwegian", "English", "Swedish", "Inari Sámi", "Skolt Sámi", "Lule Sámi", "South Sámi"], v: ["left", "middle", "right"], y: ["top", "middle", "bottom"] },
};
const pkT = () => PK_T[sanastoLang()] || PK_T.nb;
const PK_KIELI = { fi: [1, 1], nb: [2, 2], en: [3, 4] };  // sarake, bitti
const pkKieli = () => PK_KIELI[sanastoLang()] || PK_KIELI.nb;
const pkKaikki = () => peli?.paikat || [];
const pkHae = (sme) => pkKaikki().find((e) => e[0] === sme);
const pkNimi = (e) => e[pkKieli()[0]];
// Rivit pelin muodossa: [saame, suomi, norja tai englanti, tila, järjestysnumero]; nimi, joka on sama kuin saameksi, ei ole kysymys
const peliPlacePool = (mode) => pkKaikki().filter((e) => e[5] === PELI_PLACE_TASO[mode] && e[9] & pkKieli()[1]).map((e, i) => [e[0], e[1], sanastoLang() === "en" ? e[3] : e[2], mode, i]);

// --- Kysymys ---
const pkVali = (a, b) => Math.hypot(a[7] - b[7], a[8] - b[8]);
// Neulojen pienin väli suhteessa kartan alueeseen: neula on korkeampi kuin leveä, joten pystysuunnassa väliä tarvitaan enemmän
function pkErillaan(v) {
  const L = Math.max(1000, Math.max(...v.map((e) => e[7])) - Math.min(...v.map((e) => e[7])), Math.max(...v.map((e) => e[8])) - Math.min(...v.map((e) => e[8])));
  let m = 9;
  for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) m = Math.min(m, Math.max(Math.abs(v[i][7] - v[j][7]) / L, Math.abs(v[i][8] - v[j][8]) / L / 1.2));
  return m;
}
const PK_VALI = .27;
function pkVaihdot(e, mode, kartta) {  // kolme väärää: sama laji, läheltä; ei samannimisiä millään kielellä
  const nimet = (x) => [x[0], x[1], x[2], x[3]], eri = (a, b) => !nimet(a).some((n) => nimet(b).includes(n));
  const c = pkKaikki().filter((x) => x !== e && x[4] === e[4] && x[5] <= PELI_PLACE_TASO[mode] && eri(x, e)).sort((a, b) => pkVali(a, e) - pkVali(b, e));
  const poimi = (n) => { const a = shuffle(c.slice(0, n)), v = []; for (const x of a) if (v.length < 3 && v.every((y) => eri(x, y))) v.push(x); return v; };
  if (c.length < 3) return null;
  if (!kartta) return poimi(9);
  let paras = null, arvo = 0;
  for (let k = 0; k < 240 && arvo < PK_VALI; k++) { const v = poimi(k < 120 ? 10 : 24); if (v.length < 3) return null; const m = pkErillaan([e, ...v]); if (m > arvo) { arvo = m; paras = v; } }
  return arvo >= .2 ? paras : null;
}
function peliPlaceQuestion(run, item) {
  const e = pkHae(item[0]);
  let kartta = !"rm".includes(e[4]) && Math.random() < .5, v = kartta ? pkVaihdot(e, run.mode, true) : null;  // joella ja maakunnalla ei ole yhtä paikkaa
  if (!v) { kartta = false; v = pkVaihdot(e, run.mode, false) || shuffle(pkKaikki().filter((x) => x !== e)).slice(0, 3); }
  return { place: true, map: kartta, sme: e[0], prompt: kartta ? e[0] : pkNimi(e), toSme: !kartta, answer: e[0], opts: shuffle([e, ...v]).map((x) => x[0]), lang: sanastoLang(), voice: null };
}

// --- Näkymä ---
const pkNeula = (i) => `<svg viewBox="0 0 34 44" aria-hidden="true"><path d="M17 43C11 33 2.500 26 2.500 16a14.500 14.500 0 0 1 29 0C31.500 26 23 33 17 43z" fill="${PK_VARIT[i]}" stroke="#fff" stroke-width="2.500"/><text x="17" y="21.500" text-anchor="middle" fill="#fff" font-size="15" font-weight="800">${"ABCD"[i]}</text></svg>`;
function pkAlue(v, w, h, s = 1) {  // neulat näkyviin: tilaa yllä neulan verran (s = neulan koko)
  const X = v.map((e) => e[7]), Y = v.map((e) => e[8]), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y);
  const k = Math.min((w - 52 * s) / Math.max(1000, b - a), (h - 32 - 44 * s) / Math.max(1000, d - c));
  return { x: (a + b) / 2, y: (c + d) / 2 - 15 * s / k, k };
}
// Neulan paikka sanoina ruudunlukijalle: ylhäällä oikealla
function pkSuunta(q, i) {
  const v = q.opts.map(pkHae), T = pkT(), osa = (n, k) => { const s = v.map((e) => e[k]), a = Math.min(...s), b = Math.max(...s); return Math.min(2, Math.floor(3 * (v[n][k] - a) / Math.max(1, b - a))); };
  const y = osa(i, 8), x = osa(i, 7); return x === 1 && y === 1 ? T.y[1] : `${T.y[y]} ${T.v[x]}`;
}
function peliPlaceStage(q, T, run) {
  const P = pkT();
  if (!q.map) return `<p class="peli-q">${esc(P.mika)}</p><p class="peli-word">${esc(peliHy(q.prompt))}</p>`;
  return `<p class="peli-q">${esc(P.missa)}</p>${peliWordHtml(q, T, run)}<div class="pk-kartta"><canvas aria-hidden="true"></canvas><p class="pk-lataa">${esc(kT().load)}</p>` +
    q.opts.map((o, i) => `<button type="button" class="pk-n" data-i="${i}" tabindex="-1" aria-hidden="true">${pkNeula(i)}</button>`).join("") + `</div>`;
}
const peliPlaceOpt = (q, o, i) => `<button type="button" class="peli-opt" data-o="${esc(o)}" aria-label="${esc(`${pkT().neula} ${"ABCD"[i]}, ${pkSuunta(q, i)}`)}"><span class="pk-key" style="background:${PK_VARIT[i]}">${"ABCD"[i]}</span><span class="po-txt"></span><span class="po-mark"></span></button>`;
const PK_PIIRTO = { ro: null, piirra: null };
function peliPlaceDraw(q) {  // kartta ja neulat kysymyksen tultua näkyviin
  PK_PIIRTO.ro?.disconnect(); PK_PIIRTO.ro = null;
  $("peli-body").scrollTop = 0;
  const m = $("peli-body").querySelector(".pk-kartta"); if (!m || !q.map) return;
  const piirra = () => {
    if (!m.isConnected || !m.clientWidth) return;
    // Kartan korkeus: kysymys, kartta ja painikkeet samaan näkymään, jos kartalle jää vähintään 140 px
    if (!m.style.height) {
      const B = $("peli-body"), S = m.closest(".peli-stage"), bs = getComputedStyle(B);
      // Puhelin kyljellään: kartta omana palstanaan koko näkymän korkuisena, jotta neulat mahtuvat (B170-262)
      if (getComputedStyle(S).display === "contents") m.style.height = `${Math.max(120, Math.min(420, Math.floor(B.clientHeight - parseFloat(bs.paddingTop) - parseFloat(bs.paddingBottom))))}px`;
    }
    if (!m.style.height) {
      const B = $("peli-body"), S = m.closest(".peli-stage"), o = document.querySelector(".peli-opts"), rinnan = getComputedStyle(m.closest(".peli-play")).display === "grid";
      const tila = B.clientHeight - (S.offsetHeight - m.offsetHeight) - (rinnan ? 0 : o.offsetHeight + 12) - 44;
      // Tuloslaatikolle jää tila valmiiksi, jotta näkymä ei vieri vastauksen jälkeen; neljän vaihtoehdon korkein, ettei kartan koko
      // kerro vastausta. Pienellä näytöllä, jossa kartalle jäisi alle 140 px, vieritetään kuten ennen
      const vara = rinnan ? 0 : pkVara(q) + 12;
      m.style.height = `${Math.round(Math.max(rinnan ? 130 : tila - vara >= 140 ? 140 : 170, Math.min(420, tila - vara >= 140 ? tila - vara : tila)))}px`;
    }
    const w = m.clientWidth, h = m.clientHeight, c = m.firstElementChild, dpr = Math.min(3, window.devicePixelRatio || 1), z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1,
      s = h < 205 && z > 1 ? Math.max(.7, 1 / z) : 1, v = pkAlue(q.opts.map(pkHae), w, h, s);  // matala kartta ja suuri teksti: neulat eivät suurene tekstin mukana, jotta ne eivät peitä toisiaan (B170-262)
    m.style.setProperty("--pk-s", s);
    for (const b of m.querySelectorAll(".pk-n")) { const e = pkHae(q.opts[+b.dataset.i]); b.style.left = `${(e[7] - v.x) * v.k + w / 2}px`; b.style.top = `${(e[8] - v.y) * v.k + h / 2}px`; b.style.zIndex = 1 + Math.round((e[8] - v.y) * v.k + h / 2); }
    if (!karttaD) return;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    karttaPohja(c.getContext("2d"), v, w, h, dpr, 0);
  };
  const lataa = () => karttaLataa().then(() => { m.querySelector(".pk-lataa")?.remove(); piirra(); }).catch(() => {
    const p = m.querySelector(".pk-lataa"); if (!p) return;
    p.innerHTML = `${esc(kT().fail)} <button type="button" class="link-btn">${esc(kT().again)}</button>`; p.lastElementChild.onclick = (e) => { e.stopPropagation(); p.textContent = kT().load; lataa(); };
  });
  m.onclick = (e) => { const b = e.target.closest(".pk-n"), o = b && document.querySelectorAll(".peli-opts .peli-opt")[+b.dataset.i]; if (o && !o.disabled) peliAnswer(o); };
  PK_PIIRTO.ro = new ResizeObserver(piirra); PK_PIIRTO.ro.observe(m); PK_PIIRTO.piirra = piirra; piirra(); lataa();
}
window.addEventListener("resize", () => { const m = document.querySelector(".pk-kartta"); if (m) { m.style.height = ""; PK_PIIRTO.piirra?.(); } });
{ const teema = window.karttaTeema; window.karttaTeema = () => { teema?.(); PK_PIIRTO.piirra?.(); }; }
// Väärä neula tai nimi: mikä paikka se on
function peliPlaceMark(btn, ok, q) {
  const o = btn.dataset.o, e = pkHae(o), i = q.opts.indexOf(o), t = btn.querySelector(".po-txt"); if (!e || !t) return;
  if (q.map) {
    t.innerHTML = ok ? esc(pkT().oikein) : `<span lang="se">${esc(peliHySme(peliHy(o)))}</span>`;
    btn.setAttribute("aria-label", `${pkT().neula} ${"ABCD"[i]}, ${ok ? pkT().oikein : `${pkT().vaara}, ${o}`}`);
    document.querySelector(`.pk-n[data-i="${i}"]`)?.classList.add(ok ? "ok" : "ei");
  }
  if (!ok && pkNimi(e) !== o) t.insertAdjacentHTML("beforeend", `<span class="po-gloss">= ${esc(pkNimi(e))}</span>`);
}
// Paikan nimet: [kieli, nimi]. Suomi, norja ja ruotsi vain, jos nimi on sen maan oma tai eri kuin maan nimi
function pkNimet(e) {
  const K = pkT().kielet, [sme, fi, nb, en, , , maa] = e, lang = pkKieli()[0], out = [[K[0], sme, "se"]], lisaa = (i, n, l) => { if (n) out.push([K[i], n, l]); };
  lisaa(5, e[10], "smn"); lisaa(6, e[11], "sms"); lisaa(7, e[12], "smj"); lisaa(8, e[13], "sma");
  if (maa === "F" || maa === "B" || maa === "R" || fi !== nb) lisaa(1, fi, "fi");
  if (maa === "S") lisaa(4, nb, "sv"); else if (maa === "N" || maa === "B" || nb !== fi) lisaa(2, nb, "nb");
  if (en !== fi && en !== nb || lang === 3 && maa === "R") lisaa(3, en, "en");
  return out;
}
// Oikean vastauksen jälkeen: nimet muilla kielillä, Näytä kartalla ja Seuraava. 60 s: vain rivi, peli jatkuu itsestään
function pkVara(q) {
  const play = document.querySelector(".peli-play"), v = document.createElement("div"); v.style.cssText = "position:absolute;visibility:hidden;left:0;right:0"; v.inert = true;
  play.append(v); const w = document.querySelector(".peli-opts").clientWidth; v.style.width = `${w}px`; v.style.right = "auto";
  const h = Math.max(0, ...q.opts.map((o) => { const e = pkHae(o); if (!e) return 0; v.innerHTML = `<div class="pk-tulos">${pkTulosHtml(e, q)}</div>`; return v.offsetHeight; })); v.remove(); return h;
}
function pkTulosHtml(e, q) {
  const P = pkT(), rivi = `<p class="pk-rivi"><span lang="se">${esc(e[0])}</span> = <b>${esc(pkNimi(e))}</b></p>`;
  return peliRun?.timed ? rivi : `${q.map ? rivi : ""}<div class="pk-nimet"><h3>${esc(P.muut)}</h3><dl>${pkNimet(e).map(([k, n, l]) => `<div><dt>${esc(k)}</dt><dd lang="${l}">${esc(n)}</dd></div>`).join("")}</dl></div>` +
    `<div class="pk-napit"><button type="button" class="peli-secondary" data-act="place-map" data-t="${performance.now()}">${esc(P.kartalla)}</button><button type="button" class="peli-primary" data-act="place-next" data-t="${performance.now()}">${esc(P.seuraava)}</button></div>`;
}
function peliPlaceResult(q) {
  const e = pkHae(q.sme), play = document.querySelector(".peli-play"); if (!e || !play || play.querySelector(".pk-tulos")) return;
  const d = document.createElement("div"); d.className = "pk-tulos"; d.innerHTML = pkTulosHtml(e, q);
  play.append(d); peliSrSay(`${pt().srRight}: ${e[0]} = ${pkNimi(e)}`);
  if (peliRun?.timed) return;
  const n = d.querySelector(".peli-primary"); n.focus({ preventScroll: true }); 
  // Vieritys vain sen verran, että oikea vastaus jää näkyviin (B170-240: iso teksti ja vaaka-asento)
  const B = $("peli-body"), z = B.getBoundingClientRect(), oik = document.querySelector(".peli-opts .right"), kerroin = z.height / B.clientHeight || 1;
  const tarve = n.getBoundingClientRect().bottom + 10 - z.bottom, enint = oik ? oik.getBoundingClientRect().top - 8 - z.top : tarve;
  if (tarve > 0) B.scrollTop += Math.min(tarve, enint) / kerroin;
}
// Kysymykseen palataan, kun siihen on jo vastattu (kieli vaihtui tai sovellus suljettiin välillä): vastaus uudelleen esiin
function peliPlaceBack(q) {
  peliBusy = true;
  for (const b of document.querySelectorAll(".peli-opts .peli-opt")) if (b.dataset.o === q.answer) peliMark(b, true);
  peliPlaceResult(q); peliNext(q, Infinity);
}
// Kartta avautuu pelin päälle; Takaisin sulkee kartan ja vastaus on yhä näkyvissä
function peliPlaceShow() { const e = pkHae(peliRun?.q?.sme); if (!e) return; peliStopAudio(); openSapmi({ nimi: e[0], kohta: [e[7], e[8]] }); }
