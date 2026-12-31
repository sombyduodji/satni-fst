/* Päivän kierros (käyttäjä 29.12.2026): kymmenen kysymystä eri peleistä Vállje-tavalla, samat koko päivän. Ei elämiä eikä pokaaleja,
   eikä kierros muuta muiden pelien tuloksia, pokaaleja tai kesken jääneitä pelejä: tila on vain omassa avaimessaan.
   Kysymyksen aikana peliRun.mode on sen pelin tunnus, josta kysymys tulee, joten kysymys piirretään ja tarkistetaan kuten pelissä. */
"use strict";
const PP_STORE = "satni-peli-paiva", PP_N = 10;
const PP_TEXTS = {
  fi: { nimi: "Päivän kierros", kys: (n) => `${n} kysymystä`, nyt: (a, n) => `${a}/${n} vastattu`, oikein: (a, n) => `${a}/${n} oikein`, jatka: "Jatka", valmis: "Päivän kierros valmis", huomenna: "Uudet kysymykset huomenna", kohta: (a, n) => `Kysymys ${a}/${n}` },
  nb: { nimi: "Dagens runde", kys: (n) => `${n} spørsmål`, nyt: (a, n) => `${a}/${n} besvart`, oikein: (a, n) => `${a}/${n} riktige`, jatka: "Fortsett", valmis: "Dagens runde er ferdig", huomenna: "Nye spørsmål i morgen", kohta: (a, n) => `Spørsmål ${a}/${n}` },
  en: { nimi: "Round of the day", kys: (n) => `${n} questions`, nyt: (a, n) => `${a}/${n} answered`, oikein: (a, n) => `${a}/${n} right`, jatka: "Continue", valmis: "Round of the day finished", huomenna: "New questions tomorrow", kohta: (a, n) => `Question ${a}/${n}` },
};
const ppT = () => PP_TEXTS[sanastoLang()] || PP_TEXTS.fi;
const ppKaikki = () => { const o = peliStore.get(PP_STORE, {}); return pokPlain(o) ? o : {}; };
// Tämän päivän kierros: kesken tai valmis; null = ei vielä aloitettu
function ppRun(sami) {
  const r = ppKaikki()[sami];
  return r && r.day === pokDay() && Array.isArray(r.qs) && Array.isArray(r.log) && (r.done || r.q) && (r.done || pmMode(r.mode)) ? r : null;
}
const ppTalleta = (run) => peliStore.set(PP_STORE, { ...ppKaikki(), [peliSamiOf(run)]: run });
const ppOikein = (run) => run.log.filter((e) => e.ok && !e.miss).length;
// Pelit, joista kysymyksiä voi tulla: Kieliopin peli tarvitsee koko sanakirjan, ja koostepelit toistaisivat samoja sanoja
const ppPelit = (sami) => PELI_MODES.filter((m) => m.group !== "kg" && m.id !== "picAll" && m.id !== "gapBoth" && !peliIsPlace(m.id) && pmKelpaa(m, sami, "choose", "normal"));
const ppOnko = (sami) => ppPelit(sami).length >= 4;
function ppKysymykset(sami) {
  // Päivästä laskettu arvonta: sama aineisto antaa samat kysymykset
  let s = [...`${pokDay()}|${sami}`].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  const oma = Math.random, qs = [], sanat = new Set();
  Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  try {
    const pelit = shuffle(ppPelit(sami).map((m) => m.id));
    for (let k = 0; qs.length < PP_N && k < 6 * PP_N; k++) {
      const mode = pelit[k % pelit.length], q = peliQuestion({ mode, sami, deck: [], pos: 0, log: [], noAgain: true });
      if (!q || !q.opts || q.opts.length < 4 || sanat.has(q.sme)) continue;
      sanat.add(q.sme); qs.push({ mode, q });
    }
  } finally { Math.random = oma; }
  return qs;
}
// Seuraava kysymys (peliQuestion); poistunut peli tai lista ohitetaan
function ppSeuraava(run) {
  for (;;) {
    const x = run.qs[run.i];
    if (!x) return null;
    if (pmMode(x.mode) && peliPool(x.mode, run.sami).length) { run.i++; run.mode = x.mode; return x.q; }
    run.qs.splice(run.i, 1);
  }
}
// Kesken jäävä päivän kierros pois muiden pelien tieltä (se on jo omassa avaimessaan)
function ppSulje() { if (peliRun?.day) { if (peliRun.q) ppTalleta(peliRun); peliRun = null; } }
function ppAloita() {
  const sami = peliMenuSami(), vanha = ppRun(sami);
  if (vanha?.done) return renderPeliMenu();
  peliStopAudio(); peliBusy = false;
  if (peliRun?.q && !peliRun.day && !peliRun.review) { const p = { ...peliPaused(), [peliPausedKey(peliRun)]: peliRun }; peliStore.set("satni-peli-paused", p); }
  peliRun = null; peliSave();
  pmAseta({ style: "choose", v: "normal" });
  let run = vanha;
  if (!run) {
    run = { day: pokDay(), mode: "", sami, score: 0, write: false, listen: false, dict: false, lives: 99, maxLives: 99, qs: ppKysymykset(sami), i: 0, log: [], q: null };
    run.q = ppSeuraava(run);
  }
  if (!run.q) return renderPeliMenu();
  peliRun = run; peliSave(); renderPeliQuestion();
}
// Kierros loppui (pokAdvance); quiet = pelaaja palasi jo valikkoon
function ppLoppu(run, quiet) {
  run.q = null; run.done = true; ppTalleta(run); peliRun = null;
  if (quiet) return false;
  peliOverAt = performance.now(); peliTimerStop();
  const X = ppT(), P = pokT(), T = pt(), a = ppOikein(run), n = run.qs.length;
  peliOverInfo = { run, score: run.score, isNew: false, best: run.score, date: new Date() };
  const sheet = document.createElement("div");
  sheet.className = "peli-sheet pok-done"; sheet.style.setProperty("--tc", "var(--flag-blue)"); sheet.style.setProperty("--tb", "var(--btn-blue)");
  sheet.innerHTML = `<div class="peli-sheet-in" role="dialog" aria-label="${esc(X.valmis)}"><div class="peli-ring pok-ring"><b>${a}/${n}</b><span>${esc(P.rightWord)}</span></div><h3>${esc(X.valmis)}</h3><p class="pok-why">${esc(X.huomenna)}</p>` +
    `<div class="peli-actions"><button type="button" class="peli-primary pok-go" data-act="menu">${esc(P.back)}</button><button type="button" class="peli-secondary peli-share" data-act="share">${PELI_SHARE}${esc(p2t().share)}</button></div>` +
    peliPlayedHtml(run, T) + `<p class="peli-report"><a href="#" class="report-link peli-report-link"><span aria-hidden="true">⚑</span> ${esc(T.report)}</a></p></div>`;
  $("peli-body").querySelector(":scope > .peli-report")?.remove(); document.querySelector(".peli-splash")?.remove();
  $("peli-body").appendChild(sheet);
  peliSrSay(`${X.valmis}. ${P.right(a, n)}`);
  sheet.querySelector(".peli-primary").focus({ preventScroll: true });
  return true;
}
