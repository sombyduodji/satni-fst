"use strict";
// --- Aloitussivu (malli A, käyttäjä 2026-12-04): päivän sana, pikalaatat, viimeksi haetut ja Auta käännöksissä;
// entinen ohjeteksti Ohjeet-painikkeen takana omassa ikkunassaan.
// Päivän sana: käsin valittu lista kuukauden mukaan (kuukauden nimi, vuodenajat, porovuosi, marjat, kalastus, juhlat),
// ei satunnaisia sanoja (käyttäjä: satunnainen voi olla hassu tai loukkaava). Lista odottaa käyttäjän tarkistusta.
const PAIVAN_SANA = {
  1: ["ođđajagemánnu", "ođđajahki", "dálvi", "buolaš", "jeagil", "geatki", "muohta", "čuoigat", "beahci", "sabet", "jievjaskuolfi", "heargi", "guossa", "geres", "ráidu", "albbas", "gaskaidja", "násti", "mánnu", "skábma", "áhkku", "vielgat", "čuovga", "dolla", "áddjá", "goahti", "galmmas", "seavdnjadas", "davvi", "idja", "eahket"],
  2: ["guovvamánnu", "leavga", "beaivváš", "heargi", "eadni", "gumpe", "boazu", "sápmelaš", "áhčči", "giella", "rieban", "Sápmi", "mánná", "álbmot", "luohti", "ruoksat", "nieida", "juoigat", "duodji", "bivttas", "bárdni", "alit", "dálvi", "buolaš", "oabbá", "čuoigat", "ruoná", "eallu", "viellja", "fiskat", "jeagil"],
  3: ["njukčamánnu", "njukča", "giđđadálvi", "iđit", "beaivváš", "beaivi", "eahket", "goahppil", "cuoŋu", "gaskabeaivi", "muohta", "biegga", "soahki", "čuoigat", "beahceloddi", "lageš", "ráidu", "njoammil", "skierri", "rievssat", "guohtun", "oaksi", "dálki", "eallu", "áhkku", "čuovga", "balva", "áddjá", "nuorta", "davvi", "lulli"],
  4: ["cuoŋománnu", "cuoŋu", "lulli", "beassážat", "oarji", "giđđa", "sieđga", "rievssat", "suhpi", "beaivváš", "leaibi", "guovža", "máddu", "jiekŋa", "bárku", "čáhci", "skáhpi", "johtit", "sámil", "eallu", "iđit", "njoammil", "soahki", "goaskin", "eahket", "oarri", "nuorta", "loddi", "lávvu", "girku", "njáhcu"],
  5: ["miessemánnu", "miessi", "giđđageassi", "áldu", "lieđđi", "giđđa", "šaddu", "lasta", "gollerássi", "cuoppu", "sieđga", "jiekŋa", "soahki", "johka", "skáhpi", "loddi", "iđit", "rássi", "eahket", "arvi", "beahci", "guohtun", "oaksi", "eallu", "máddu", "beaivváš", "mánná", "čáhci", "lulli", "ruoná", "johtit"],
  6: ["geassemánnu", "geassi", "giđđageassi", "idja", "lieđđi", "beaivváš", "gollerássi", "čuoika", "biellorássi", "luossa", "báhpačehporas", "beaiveloddi", "ruvsu", "fanas", "šaddu", "guolli", "gaskaidja", "jávri", "sieđga", "johka", "lageš", "rássi", "skierri", "liekkas", "soahki", "loddi", "oarji", "lávvu", "guolásteapmi", "bivdu", "ruoná"],
  7: ["suoidnemánnu", "suoidni", "luomi", "eanamuorji", "čuoika", "luossa", "váđot", "baján", "fanas", "gáiccamuorji", "guolli", "geassi", "biellorássi", "mearra", "liekkas", "báhpačehporas", "rássi", "gieddi", "lieđđi", "dolla", "lávvu", "gaskaidja", "beaiveloddi", "bálggis", "beahci", "meahcci", "goaskin", "guossa", "sámil", "jeagil", "šaddu"],
  8: ["borgemánnu", "luomi", "jokŋa", "sarrit", "guoppar", "guovža", "čáhppesmuorji", "čakčageassi", "muorji", "jeaggemuorji", "vuovdi", "sáhpán", "ehtemas", "meahcci", "bálggis", "váđot", "rávdu", "arvi", "gáiccamuorji", "guolli", "johka", "eanamuorji", "loddi", "mierká", "buđet", "oarri", "fiskat", "sámil", "jeagil", "lieđđi", "beahci"],
  9: ["čakčamánnu", "čakča", "guoppar", "jeaggemuorji", "jokŋa", "rieban", "čáhppesmuorji", "lasta", "suhpi", "sarrit", "rátkit", "beana", "buđet", "rátkin", "boazu", "náppoš", "eallu", "oránša", "návrraš", "gárdi", "sarvvis", "skáhpi", "muorji", "mierká", "bihcebáhce", "vuovdi", "biegga", "beahci", "stoarbma", "guossa", "lageš"],
  10: ["golggotmánnu", "sarvvis", "boazu", "skáhpi", "eallu", "albbas", "bihcebáhce", "gárdi", "muohta", "sámil", "čakčadálvi", "gumpe", "jeagil", "čakča", "sieđga", "beahci", "biegga", "ruškat", "guossa", "goahti", "muorra", "eahket", "dolla", "stoarbma", "davvi", "leaibi", "njoammil", "iđit", "balva", "áhkku", "áddjá"],
  11: ["skábmamánnu", "skábma", "dálvi", "gaskaidja", "jievjaskuolfi", "muohta", "eahket", "buolaš", "geatki", "jeagil", "násti", "mánnu", "beahci", "čáhppat", "seavdnjadas", "guossa", "idja", "ránis", "davvi", "čuovga", "dolla", "áhkku", "balva", "goahti", "áddjá", "muorra", "galmmas", "eadni", "ráidu", "heargi", "áhčči"],
  12: ["juovlamánnu", "juovllat", "áhkku", "skábma", "áddjá", "násti", "eadni", "muohta", "áhčči", "dálvi", "mánná", "rieban", "oabbá", "juovlamuorra", "viellja", "čuovga", "guossa", "skeaŋka", "beahci", "girku", "gaskaidja", "ruoktu", "eahket", "vielgat", "láibi", "biebmu", "gáffe", "dolla", "idja", "seavdnjadas", "galmmas"]
};
// Merkkipäivät: uusivuosi, saamelaisten kansallispäivä (6.2.) ja jouluaatto
const PAIVAN_SANA_PV = { "1-1": "ođđajahki", "2-6": "leavga", "12-24": "juovllat" };
function homeWord(d = new Date()) {
  const M = d.getMonth() + 1, day = d.getDate() - 1, list = PAIVAN_SANA[M] || [];
  const row = (w) => { const r = w && db && all("SELECT * FROM dictionary WHERE sme_lemma = ? ORDER BY COALESCE(freq, 0) DESC LIMIT 1", [w])[0]; return r && translationOf(r, 1) ? r : null; };
  // Merkkipäivän sana on listallakin: sen oma päivä saa merkkipäivältä syrjäytyneen sanan (uudenvuoden sana ei toistu 2.1.)
  const pvDay = Object.keys(PAIVAN_SANA_PV).filter((k) => k.startsWith(`${M}-`)).map((k) => [+k.split("-")[1] - 1, PAIVAN_SANA_PV[k]]);
  const plan = list.slice(); for (const [k, w] of pvDay) { const o = plan.indexOf(w); if (o >= 0 && o !== k) plan[o] = plan[k]; plan[k] = w; }
  const own = row(plan[day]);
  if (own) return own;
  // Sana ilman käännöstä: toinen saman kuun sana puolen kuun päästä, ei huomisen sanaa (englanniksi sama sana toistui ~31 kertaa vuodessa; testaus 26.12.)
  const n = plan.length, near = new Set([-2, -1, 1, 2].map((k) => plan[(day + k + n) % n]));
  const spare = plan.filter((w) => !near.has(w) && row(w)), miss = plan.slice(0, day).filter((w) => !row(w)).length;
  return n && spare.length ? row(spare[(day + (spare.length >> 1) + miss) % spare.length]) : null;
}
const HOME_ICO = {
  sanasto: '<path d="M3 5.5C5.6 4 9 4 12 6c3-2 6.4-2 9-.5V19c-2.6-1.5-6-1.5-9 .5-3-2-6.4-2-9-.5z"/><path d="M12 6v13.5"/>',
  harj: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.500"/><rect x="17" y="14" width="4" height="6" rx="1.500"/>',
  peli: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.200"/><circle cx="15" cy="15" r="1.200"/><circle cx="15" cy="9" r="1.200"/><circle cx="9" cy="15" r="1.200"/>',
  ocr: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
  lause: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  kg: '<path d="M4 6h7M4 12h7M4 18h7M15 6h5M15 12h5M15 18h5"/>',
  help: '<path d="M12 20s-7-4.400-7-10a4 4 0 0 1 7-2.600A4 4 0 0 1 19 10c0 5.600-7 10-7 10z"/>',
};
const svg = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HOME_ICO[k]}</svg>`;
const KOTI_T = {
  fi: { harj: "Kuuntele ja toista", jatka: "Jatka", aiheita: (n) => `${n} aihetta`, sapmi: "Paikat kartalla" },
  nb: { harj: "Lytt og gjenta", jatka: "Fortsett", aiheita: (n) => `${n} emner`, sapmi: "Steder på kartet" },
  en: { harj: "Listen and repeat", jatka: "Continue", aiheita: (n) => `${n} topics`, sapmi: "Places on the map" } };
const KOTI_KARTTA = '<svg class="hl-kartta" viewBox="0 0 60 60"><path d="M0 40C15 28 24 34 34 24S52 14 60 18V60H0Z" fill="#f3eddc"/><path d="M33 14c6 0 10 4 10 10 0 7-10 17-10 17S23 31 23 24c0-6 4-10 10-10z" fill="#e11d48"/><circle cx="33" cy="24" r="4" fill="#fff"/></svg>';
// Kesken jäänyt peli ilman pelidataa (sitä ei ladata aloitussivulle); pelisivu tarkistaa sen avattaessa
function kotiPeli() {
  if (typeof peliPaused !== "function" || typeof pmMode !== "function") return null;
  const sami = peliMenuSami(), runs = [...Object.values(peliPaused()), peliRun || peliStore.get("satni-peli-run", null)].filter((r) => r && r.q && !r.review && pmMode(r.mode) && peliSamiOf(r) === sami);
  return runs.length ? pmMode(runs[runs.length - 1].mode) : null;
}
const kotiPeleja = () => PELI_MODES.filter((m) => m.group !== "kg" || window.kgPeli?.nakyy()).length;
function kotiJatkaPelia() {
  document.querySelector('[data-nav="peli"]').click();
  let n = 0; const tick = () => {
    if ($("peli-view").hidden) return;
    if ($("peli-body").querySelector(".pl-sivu")) { const J = pmJatkettava(peliMenuSami()); if (J?.run) pmJatka(J); return; }
    if (++n < 60) setTimeout(tick, 75); };
  tick();
}
// Värilaatat (käyttäjä 29.12.2026, malli Koti 1): [väri, kuva, nimi, selite, toiminto]. Pois kytketty osio puuttuu, ja muut täyttävät rivin
function homeTiles() {
  const X = KOTI_T[settings.uiLang] || KOTI_T.fi, out = [], nav = (n) => () => document.querySelector(`[data-nav="${n}"]`).click(), kuva = (f) => `<img src="${f}" alt="" width="144" height="144">`;
  if (typeof harjAvailable === "function" && harjAvailable() && typeof openHarj === "function") {
    const h = homeHarj(); out.push([4, svg("harj"), t("navPractice"), h ? `${X.jatka}: ${h.name}` : X.harj, h ? h.go : nav("harj")]);
  }
  if (settings.game !== false) { const m = kotiPeli(); out.push([6, kuva(peliPicSrc("boazu")), t("navGame"), m ? `${X.jatka}: ${new DOMParser().parseFromString(pmLyhyt(m, (s) => s), "text/html").body.textContent}` : pmT().peleja(kotiPeleja()), m ? kotiJatkaPelia : nav("peli")]); }
  out.push([1, kuva("kuvat/osiot/sanavarasto.webp"), t("sanastot"), typeof sanastot !== "undefined" && sanastot ? X.aiheita(sanastoLists().length) : "", nav("sanasto")]);
  if (typeof openSapmi === "function") out.push([3, KOTI_KARTTA, "Sápmi", X.sapmi, () => openSapmi()]);
  return out;
}
let homeActs = [];
// Päivän sanan kortti ei ole itse painike: sana, Kuuntele ja muodot ovat omia painikkeitaan (TalkBack ei lue painiketta
// painikkeen sisällä; käyttäjä 25.12.), kortin muu alue avaa sanan napautuksesta kuten ennen
// Aloitussivu A (käyttäjä 07.12.): päivän sanalle kaksi taivutusmuotoa paradigmasta kieliopillisella nimellä
// (ei konekäännöstä) ja yksi Jatka-kortti (viimeisin harjoitus tai harjoittelun aloitus; muuten Pelit)
const HOME_FORMS = { N: ["Pl+Nom", "Sg+Loc"], A: ["Pl+Nom", "Sg+Loc"], V: ["Ind+Prs+Sg1", "Ind+Prt+Sg1"] };
function homeForms(w) {
  const tags = HOME_FORMS[w.pos] || [];
  return tags.map((tag) => { const r = all("SELECT p.surface AS s FROM paradigms p JOIN tags t ON t.id = p.tag_id WHERE p.word_id = ? AND t.tag = ? LIMIT 1", [w.id, tag])[0];
    let label = ""; try { label = describeTag(tag); } catch (e) { /* ei nimeä */ }
    return r && r.s && label ? [r.s, label] : null; }).filter(Boolean);
}
let homeHarjAsked = false;
// Viimeisin harjoitus jatkettavaksi; harjoituksen tiedot haetaan kerran aloitussivun piirryttyä
function homeHarj() {
  if (typeof harjIndex === "undefined" || !harjIndex) {
    if (!homeHarjAsked && typeof harjLoad === "function") { homeHarjAsked = true; harjLoad().then(() => { if (!$("welcome").hidden) renderHome(); }).catch(() => {}); }
    return null;
  }
  const last = harjLast(); if (!last) return null;
  const names = last.lists.map(harjTitle);
  return { name: names[0] + (names.length > 1 ? t("harjMore", names.length - 1) : ""), go: () => homeStartHarj(last) };
}
// Jatka: harjoitus auki viimeisimmillä valinnoilla ja käyntiin (sama kuin Harjoittelen "Jatka viimeisintä")
function homeStartHarj(last) {
  openHarjAlone();
  let n = 0; const tick = () => { const el = $("harj"); if (el && !el.hidden && el.dataset.mode === "setup") { harjStart(last); return; } if (++n < 40) setTimeout(tick, 75); };
  setTimeout(tick, 75);
}
function renderHome() {
  if (typeof syncBottomNav === "function") syncBottomNav();  // Harjoitus vain suomeksi ja pohjoissaameksi: kielen vaihto
  const box = $("home-box"); if (!box || !db) return;
  const now = window.__homeDate || new Date();
  const w = homeWord(now), rec = typeof recentSuggestions === "function" ? recentSuggestions().filter((r) => r.recent) : [];
  // Saamelaisten kansallispäivä 6.2. koko päivän (käyttäjä 04.12.): päivän nimi saameksi (álbmotbeaivi, sanakirja ja korpus) ja lippu
  const nd = now.getMonth() === 1 && now.getDate() === 6;
  // Suosikit aloitussivulla (käyttäjä 04.12.): neljä merkityksineen; Kaikki avaa Lisää-valikon koko listan
  const favs = (settings.favourites || []).slice(0, 4).map((f) => { const r = all("SELECT * FROM dictionary WHERE sme_lemma = ? ORDER BY COALESCE(freq, 0) DESC", [f]); return [f, r.map((x) => translationOf(x, 1)).find(Boolean) || ""]; });
  homeActs = homeTiles();
  const forms = w ? homeForms(w) : [];
  box.innerHTML = `${window.laHomeCard?.() || ""}${homeMoveCard()}${betaUpdCard()}${nd ? `<div class="home-nd" role="note"><svg class="nd-flag" viewBox="0 0 36 24" aria-hidden="true"><rect width="13" height="24" fill="#d11231"/><rect x="13" width="3" height="24" fill="#007c40"/><rect x="16" width="3" height="24" fill="#ffc61e"/><rect x="19" width="17" height="24" fill="#005bbb"/><path d="M14.500 5.500a6.500 6.500 0 0 0 0 13" fill="none" stroke="#005bbb" stroke-width="2.200"/><path d="M14.500 5.500a6.500 6.500 0 0 1 0 13" fill="none" stroke="#d11231" stroke-width="2.200"/></svg><div><b lang="se">Sámi álbmotbeaivi</b><small>${esc(t("homeNd"))}</small></div></div>` : ""}${w ? `<div class="home-card home-wod" data-home-word="${esc(w.sme_lemma)}"><div class="home-lh"><p class="home-lbl">${esc(t("homeWod"))}</p><span class="home-open" aria-hidden="true">${esc(t("homeOpenCard"))} ›</span></div>
      <div class="home-wod-row"><button type="button" class="home-wod-w" data-home-word="${esc(w.sme_lemma)}"><b lang="se">${esc(w.sme_lemma)}</b><em>${esc(translationOf(w, 1))}${w.pos ? ` · ${esc(wordClassLabel(w.pos, w.subtype).toLowerCase())}` : ""}</em></button>
      <button type="button" class="speak-btn home-spk" data-home-say="${esc(w.sme_lemma)}" title="${esc(t("listen"))}" aria-label="${esc(t("listen"))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.500 8.500a5 5 0 0 1 0 7"/><path d="M18.500 5.500a9 9 0 0 1 0 13"/></svg></button></div>${forms.length ? `<div class="home-forms">${forms.map(([s, l]) => `<button type="button" class="home-form" data-home-form="${esc(s)}" data-home-lemma="${esc(w.sme_lemma)}"><b lang="se">${esc(s)}</b><small>${esc(l)}</small></button>`).join("")}</div>` : ""}</div>` : ""}
    <div class="home-tiles">${homeActs.map((a, i) => `<button type="button" class="home-tile" data-home-act="${i}" style="--t: var(--t${a[0]})"><span class="pl-kuva" aria-hidden="true">${a[1]}</span><span><b${a[2] === "Sápmi" ? ' lang="se"' : ""}>${esc(a[2])}</b><span class="sr-only">, </span><small>${esc(a[3]) || "&nbsp;"}</small></span></button>`).join("")}</div>
    <button type="button" class="home-auta" data-puu-open>${'<span class="home-ic i-help">' + svg("help") + "</span>"}<span><b>${esc(t("puuHelp"))}</b></span><span class="home-ar" aria-hidden="true">›</span></button>
    ${homeList(t("homeRecent"), rec.map((r) => [r.recent, r.mean || ""]), settings.history.length, "history")}
    ${homeList(t("favourites").replace(/^★\s*/, "★ "), favs, settings.favourites.length, "favourites")}
    ${homePxCard()}`;
  requestAnimationFrame(() => typeof fitWodWord === "function" && fitWodWord());  // pitkä päivän sana mahtumaan (130 %)
  for (const b of box.querySelectorAll("[data-puu-open]")) b.onclick = () => openPuuttuvat();
}
// Verkkosivu: loput sanamuodot (satni-px, 33 Mt) laitteelle pyynnöstä (käyttäjä 10.12.); ei sovelluksissa (mukana)
let homePxBusy = null, homePxPct = 0;
// Äänet ja lataukset: lataus käynnissä tai valmis (onnistuneesta ei tule ilmoitusta)
function pxTila() {
  const el = $("px-tila"), s = homePxBusy ? t("pxCardProg", homePxPct) : typeof pxWebCached !== "undefined" && pxWebCached ? "✓ " + t("soundOnDev") : "";
  if (el && el.textContent !== s) el.textContent = s;
}
function homePxCard() {
  if (IS_ANDROID || IS_DESKTOP || typeof pxWebCached === "undefined" || pxWebCached || typeof caches === "undefined"
    || !navigator.serviceWorker || (typeof swFailed !== "undefined" && swFailed)) return "";  // lataus vaatii service workerin
  const s = fmtBytes(PX_SIZE);
  // Latauksen aikana edistymispalkki (automaattinen lataus ensikäynnillä ja päivityksen jälkeen, käyttäjä 10.12.)
  const row = homePxBusy
    ? `<div class="progress home-px-bar"><div style="width:${homePxPct}%"></div></div><p class="muted small home-px-txt">${esc(t("pxCardProg", homePxPct))}</p>`
    : `<p class="home-px-row"><button type="button" class="chip-btn primary" data-home-px>${esc(t("pxCardBtn", s))}</button></p>`;
  return `<div class="home-card home-px"><p class="home-lbl">${esc(t("pxCardT"))}</p><p class="muted small">${esc(t("pxCardD", s))}</p>${row}</div>`;
}
async function homePxRun(b, auto) {
  if (homePxBusy) return;
  const set = (p) => {
    homePxPct = p; homePxBusy = t("pxCardProg", p); pxTila();
    const card = $("home-box")?.querySelector(".home-px");
    if (!card) return;
    const bar = card.querySelector(".home-px-bar > div"), txt = card.querySelector(".home-px-txt");
    if (bar && txt) { bar.style.width = p + "%"; txt.textContent = homePxBusy; } else renderHome();
  };
  set(0);
  let ok = false;
  try { ok = await pxWebDownload(set); } catch (e) { ok = false; }
  homePxBusy = null; homePxPct = 0; pxTila();
  // Onnistunut lataus ei ilmoita (peitti listan rivejä; tila näkyy Äänet ja lataukset -sivulla). Keskeytyneestä kerrotaan vain,
  // kun käyttäjä aloitti latauksen itse: automaattisen jälkeen kortti tarjoaa painiketta (29.12.)
  // Ensikäynnistyksen kielivalinnan aikana ilmoitus vasta valinnan jälkeen ja valitulla kielellä (UI-katselmus 10.12.)
  const fr = $("first-run");
  // Toinen ilmoitus näkyvissä (esim. jaetun linkin viesti ensikäynnillä): tämä vasta sen jälkeen, ei päälle (verkkotesti 18.12.)
  let waits = 0;
  const say = () => { const el = $("toast"); if ((el && !el.hidden || !$("menu-tip").hidden) && waits++ < 10) { setTimeout(say, 1500); return; } toast(t("pxCardFail")); };
  if (!ok && !auto) { if (fr?.open) fr.addEventListener("close", () => setTimeout(say, 500), { once: true }); else say(); }
  if (ok && typeof pxRefresh === "function") pxRefresh();
  if ($("home-box")) renderHome();
}
// Kortti: otsikko, Kaikki (N) › kun sanoja on enemmän kuin näkyy, ja enintään neljä sanaa merkityksineen
function homeList(title, items, total, tab) {
  if (!items.length) return "";
  return `<div class="home-card home-mini"><div class="home-lh"><p class="home-lbl">${esc(title)}</p>${total > items.length ? `<button type="button" class="link-btn home-all" data-home-all="${tab}">${esc(t("historyAll", total))} ›</button>` : ""}</div>
    <div class="home-rec">${items.map(([w, m]) => `<button type="button" class="home-rc" data-home-word="${esc(w)}"><b lang="se">${esc(w)}</b><small>${esc(m)}</small></button>`).join("")}</div></div>`;
}
function homeClick(e) {
  const all_ = e.target.closest("[data-home-all]"); if (all_ && $("home-box")?.contains(all_)) { document.querySelector('[data-nav="more"]').click(); setTimeout(() => $("menu-tab-" + all_.dataset.homeAll)?.click(), 50); return; }
  const box = $("home-box"); if (!box || !box.contains(e.target)) return;
  // Kaiutin ja muotosirut (käyttäjä 08.12.): ääni soi, eikä kortti avaudu; painike korostettuna soiton ajan, jotta näkee
  // äänen alkaneen myös hiljaisella puhelimella
  const say = e.target.closest("[data-home-say]"); if (say) { e.stopPropagation(); homeSay(say); return; }
  // Muotosiru (käyttäjä 08.12.): sanakortti taivutustaulukkoon ja muoto korostettuna; ei verkkoa (ääni olisi vaatinut
  // Divvunin puhepalvelun, joka ei aina ole saatavilla)
  const fm = e.target.closest("[data-home-form]"); if (fm) { e.stopPropagation(); homeOpenForm(fm.dataset.homeLemma, fm.dataset.homeForm); return; }
  const mv = e.target.closest("[data-home-move]"); if (mv) { e.stopPropagation(); window.bkMove?.(); return; }
  const px = e.target.closest("[data-home-px]"); if (px) { e.stopPropagation(); homePxRun(px); return; }
  const a = e.target.closest("[data-home-act]"); if (a) { tapGuard(450); homeActs[+a.dataset.homeAct]?.[4](); return; }  // tuplanapautus ei osu avautuvan sivun laattaan (B170-190)
  const w = e.target.closest("[data-home-word]"); if (w) search(w.dataset.homeWord);
}
function homeOpenForm(lemma, form) {
  search(lemma);
  if (typeof setTab === "function") setTab("table");
  let n = 0; const find = () => {
    const all = [...document.querySelectorAll("table.paradigm .form")].filter((x) => x.textContent.trim() === form);
    const pane = !all.some((x) => x.getClientRects().length) && all.map((x) => x.closest("[data-aika]")).find(Boolean);
    if (pane) valitseAika(pane.dataset.aika);  // muoto toisessa aikamuodossa
    const hit = all.find((x) => x.getClientRects().length);
    if (hit) { hit.scrollIntoView({ block: "center", behavior: "smooth" }); hit.classList.add("home-hit"); setTimeout(() => hit.classList.remove("home-hit"), 2600); return; }
    if (++n < 25) setTimeout(find, 80);
  };
  setTimeout(find, 80);
}
function homeSay(b) {
  Promise.resolve(speak(b.dataset.homeSay, b)).then(() => {
    const a = typeof ttsAudio !== "undefined" ? ttsAudio : null; if (!a || a.paused) return;
    for (const x of document.querySelectorAll("#home-box .playing")) x.classList.remove("playing");
    b.classList.add("playing");
    const off = () => { b.classList.remove("playing"); a.removeEventListener("ended", off); a.removeEventListener("pause", off); };
    a.addEventListener("ended", off); a.addEventListener("pause", off);
  });
}
// Maisema aloitussivulla (ja sen latautuessa), myös kirjoitettaessa: kenttä pysyy paikallaan (käyttäjä 30.12.2026: haku hyppäsi
// kulmaan ensimmäisestä kirjaimesta). Vain puhelimen näppäimistö vie tilan: silloin haku nousee ylös kerran, näppäimistön avautuessa.
// Kenttä ei siirry sivun rakenteessa, joten kohdistus ja kirjaimet säilyvät.
let kotiHaku = false, kotiAjastin = 0;
const kotiNappis = () => document.activeElement === $("search") && document.body.classList.contains("kbd-open");
function kotiTila(alku) {
  const auki = !$("welcome").hidden;
  clearTimeout(kotiAjastin);
  if (kotiNappis()) { if (!kotiHaku) { kotiHaku = true; if (auki) window.scrollTo(0, 0); } }
  else if (kotiHaku) {
    // Paluu viiveellä: napautus laatan tai ehdotuksen päällä ei saa osua siirtyneeseen sivuun
    if (alku === true) kotiHaku = false;
    else kotiAjastin = setTimeout(() => { if (!kotiNappis()) { kotiHaku = false; kotiTila(); } }, 400);
  }
  const on = !kotiHaku && (auki || !$("loading").hidden && !location.hash);
  if ($("home-hero").hidden === on) { $("home-hero").hidden = !on; document.body.classList.toggle("koti", on); }
  // Matala hakupalkki (puhelin kyljellään) poistuu samalla kertaa, kun Koti palaa: kenttä liikkuu vain kerran
  const c = document.body.classList, m = c.contains("kbd-matala") || kotiHaku && c.contains("haku-matala");
  if (c.contains("haku-matala") !== m) c.toggle("haku-matala", m);
}
function kotiAlku() {
  if (!$("home-hero").querySelector(".pl-maisema")) $("home-hero").firstElementChild.insertAdjacentHTML("afterbegin", mvMaisema());
  const s = $("search"); for (const e of ["focus", "blur"]) s.addEventListener(e, () => kotiTila());
  new MutationObserver(() => kotiTila()).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  // Kirjainrivi ja suuri tekstikoko kasvattavat hakukenttää: maisema kasvaa saman verran
  const bar = document.querySelector(".searchbar"); new ResizeObserver(() => { if (document.body.classList.contains("koti")) document.body.style.setProperty("--kh", `${bar.offsetHeight}px`); }).observe(bar);
  renderToday(); kotiTila(true);
}
function bindHome() {
  document.addEventListener("click", homeClick);
  const g = $("home-guide"); if (g) g.onclick = () => {
    const b = $("guide-dlg").querySelector(".guide-body");
    // Kielen vaihto piirtää tekstin uudelleen (data-i18n-html): osiot avattaviksi avauksen yhteydessä
    [...b.querySelectorAll("section.gd-sec")].forEach((s, i) => { const h = s.querySelector("h3"), ots = h.innerHTML; h.remove(); s.outerHTML = mvAskel({ n: i + 1, vari: MV_ASKELVARIT[i % 6], ots, sisus: s.innerHTML }); });
    b.querySelectorAll("details.askel").forEach((d, i) => { d.open = !i; });
    if (!b.dataset.ok) { b.dataset.ok = 1; mvAskelTapahtumat(b.closest(".sivu-sisus")); }
    mvSivu("guide-dlg");
  };
  const c = $("guide-close"); if (c) c.onclick = () => $("guide-dlg").close();
}
bindHome();
kotiAlku();
// Myös piilossa: muuten sanakortilta tai asetuksista palatessa laatat jäivät edelliselle kielelle (testi 10.12., työpöytä)
{ const base = window.setUiLanguage; window.setUiLanguage = (code) => { base(code); if ($("home-box")) renderHome(); }; }
// Lisää-valikon historiasta tai suosikeista avattu sana näkymän (Peli, Sanastot, Lause, Kielioppi, Kuva …) päältä:
// Takaisin palauttaa näkymän sellaisena kuin se jäi (käyttäjä 04.12.: palasi aloitussivulle). Sama tapa kuin pelin tuloksissa.
{
  let pending = null, menuReturn = null;
  const openViews = () => [...document.querySelectorAll("[id$='-view']")].filter((v) => !v.hidden).map((v) => v.id);
  const restore = () => {
    const r = menuReturn; menuReturn = null;
    for (const id of r.views) { if (id === "sapmi-view") { openSapmi({ palaa: true }); continue; } const v = $(id); if (v && v.hidden) { v.hidden = false; overlayOpened(); } }
    // Kielioppi sulkee itsensä historian palatessa: avataan uudelleen samaan osaan
    if (r.views.includes("kielioppi-view")) setTimeout(() => { if ($("kielioppi-view").hidden && typeof openKielioppi === "function") openKielioppi(r.kg || "T"); }, 0);
  };
  // Lisää-painike piilottaa näkymät valikon alta: avoimet näkymät talteen jo silloin
  let underMenu = [];
  document.addEventListener("click", (e) => {
    const nav = e.target.closest("[data-nav]");
    if (nav) { underMenu = nav.dataset.nav === "more" ? openViews() : []; pending = menuReturn = null; return; }
    const link = e.target.closest("#history a, #favourites a"); if (!link) return;
    const v = openViews().length ? openViews() : underMenu; pending = null;
    // Paluukohta heti napautuksesta (sama sana uudelleen ei muuta osoitetta eikä laukaise hashchangea)
    menuReturn = v.length ? { views: v, hash: new URL(link.getAttribute("href"), location.href).hash, kg: $("kg-title")?.dataset.sec === "A" ? "A" : "T" } : null;  // osa Kieliopin omasta merkinnästä (avain kgAste puuttui, audit 07.12.)
  }, true);
  const base = window.backToOcr;
  window.backToOcr = () => { if (menuReturn && location.hash === menuReturn.hash) { restore(); return true; } return base ? base() : false; };
  window.addEventListener("popstate", () => { if (menuReturn && location.hash !== menuReturn.hash) restore(); });
}
// Päivä vaihtuu, kun sovellus on auki (keskiyö, aikavyöhykkeen vaihto matkalla): aloitussivun päivämäärä, päivän sana ja
// kansallispäivä päivittyvät, kun sovellus tulee näkyviin tai minuutin välein aloitussivun ollessa auki (käyttäjä 04.12.)
{
  const dayKey = () => { const d = window.__homeDate || new Date(); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };
  const greet = () => (typeof smeGreeting === "function" ? smeGreeting(new Date().getHours()) : "");
  let shown = dayKey(), hello = greet();
  const check = () => {
    if (document.hidden || !$("welcome") || $("welcome").hidden) return;
    const k = dayKey(), g = greet();
    if (k !== shown || g !== hello) { hello = g; if (typeof renderToday === "function") renderToday(); }
    if (k !== shown) { shown = k; renderHome(); }
  };
  document.addEventListener("visibilitychange", check);
  window.addEventListener("focus", check);
  setInterval(check, 60000);
}
// Ominaisuuden kytkentä (Peli, Kuva, Lause, Harjoittele) tai näkymän sulkeminen piirtää aloitussivun laatat uudelleen
// (käyttäjä 04.12.: laatat päivittyivät vasta sovelluksen uudelleenkäynnistyksessä)
{
  let t0 = 0;
  const again = () => { clearTimeout(t0); t0 = setTimeout(() => { if ($("welcome") && !$("welcome").hidden && !document.body.classList.contains("sidebar-open")) renderHome(); }, 60); };
  const mo = new MutationObserver(again);
  const watch = () => { for (const el of document.querySelectorAll('[data-nav], [id$="-view"], #welcome')) mo.observe(el, { attributes: true, attributeFilter: ["hidden"] }); };
  watch();
  document.body.classList && new MutationObserver(again).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  document.addEventListener("change", (e) => { if (e.target.closest?.("#settings-view, #sidebar")) again(); });
}

// Asetukset: Lataa kaikki sanamuodot -kytkin (vain verkkosivulla; sovelluksissa muodot ovat mukana)
(() => {
  const sw = document.getElementById("px-auto"), card = document.getElementById("px-auto-card");
  if (!sw || !card || IS_ANDROID || IS_DESKTOP || typeof caches === "undefined") return;
  card.hidden = false;
  sw.checked = settings.pxAuto !== false;
  const kieli = window.setUiLanguage;
  window.setUiLanguage = (code) => { kieli(code); pxTila(); };
  sw.addEventListener("change", () => {
    settings.pxAuto = sw.checked; saveSettings();
    if (sw.checked && typeof pxWebCached !== "undefined" && !pxWebCached && !homePxBusy) homePxRun(null, false);
  });
})();


// --- BETA-sovellus: uusi BETA saatavilla (käyttäjä 12.12.) ---
// Vain BETA-sovelluksissa (APK, exe, AppImage; verkon BETA päivittyy itse) ja vain, jos Asetuksissa on kytketty päälle
// (oletuksena pois). Tarkistus aina kun sovellus avataan: satni-beta.somby.fi/satni-channel.js kertoo julkaistun BETAn
// version. Uudempi näkyy aloitussivun ylimpänä korttina; napautus avaa GitHubin latauslinkin järjestelmän selaimessa.
const BETA_UPD_URL = "https://satni-beta.somby.fi/satni-channel.js";
const betaNative = () => (window.SATNI_PLATFORM === "android" || location.protocol === "satni:") &&
  typeof channelTag === "function" && channelTag(window.SATNI_VERSION) === "BETA";
// "1.5.0-beta.7" -> [1, 5, 0, 7]; vakaa versio on saman numeron BETAja uudempi
const betaVer = (v) => { const m = /^(\d+)\.(\d+)\.(\d+)(?:-beta\.(\d+))?$/.exec(String(v || "").trim()); return m ? [+m[1], +m[2], +m[3], m[4] == null ? Infinity : +m[4]] : null; };
const betaNewer = (a, b) => { const x = betaVer(a), y = betaVer(b); if (!x || !y) return false; for (let i = 0; i < 4; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
function betaAsset(v) {
  const base = `https://github.com/sombyduodji/satni-fst/releases/download/v${v}/`;
  if (window.SATNI_PLATFORM === "android") return base + `satni-fst-beta-${v}.apk`;
  if (/Windows/i.test(navigator.userAgent)) return base + `satni-fst-windows-beta-${v}.zip`;
  return base + `Satni_FST-BETA-${v}-x86_64.AppImage`;
}
let betaUpd = null, betaUpdSeq = 0;
// Vanha osoite: siirtokortti uuteen (varmuuskopio.js: bkMove, käyttäjä 13.12.)
function homeMoveCard() {
  if (!window.bkOldSite?.() || typeof bkT !== "function") return "";
  return `<button type="button" class="home-auta home-upd" data-home-move><span class="home-ic i-upd">${'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'}</span><span><b>${esc(bkT("moveT"))}</b><small>${esc(bkT("moveD"))}</small></span><span class="home-ar" aria-hidden="true">›</span></button>`;
}
function betaUpdCard() {
  if (!betaUpd || !settings.betaUpd || !betaNative()) return "";
  return `<a class="home-auta home-upd" href="${esc(betaUpd.url)}" target="_blank" rel="noopener"><span class="home-ic i-upd">${'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>'}</span><span><b>${esc(t("betaUpdNew", betaUpd.v))}</b><small>${esc(t("betaUpdGet"))}</small></span><span class="home-ar" aria-hidden="true">›</span></a>`;
}
async function betaUpdCheck() {
  const box = $("beta-set"); if (box) box.hidden = !betaNative();
  const seq = ++betaUpdSeq;
  if (!betaNative() || !settings.betaUpd) { betaUpd = null; if ($("home-box")) renderHome(); return; }
  if (navigator.onLine === false) return;
  try {
    const r = await fetch(BETA_UPD_URL, { cache: "no-cache" });
    if (!r.ok) return;
    const m = /SATNI_VERSION\s*=\s*"([^"]{1,40})"/.exec((await r.text()).slice(0, 2000));
    if (seq !== betaUpdSeq || !m) return;
    const v = m[1].trim();
    betaUpd = betaVer(v) && betaNewer(v, window.SATNI_VERSION) ? { v, url: betaAsset(v) } : null;
  } catch (e) { return; /* ei verkkoa: ei korttia */ }
  if ($("home-box")) renderHome();
}
window.betaUpdCheck = betaUpdCheck;
// Kertaopas (käyttäjä 12.12.): BETA-sovelluksessa kerran ikkuna, joka kertoo tarkistuksesta ja miten sen saa päälle.
// Ei, jos tarkistus on jo päällä. Odottaa, kunnes muut ikkunat (tervetuloa, ohjekierros, äänipaketit) on suljettu.
const BETA_GUIDE_KEY = "satni-beta-upd-guide";
function betaGuide(tries = 0) {
  if (!betaNative() || settings.betaUpd) return;
  try { if (localStorage.getItem(BETA_GUIDE_KEY)) return; } catch (e) { return; }
  // BETAn tervetuloikkuna ensin (Windows, kiireinen kone: järjestys kääntyi)
  if (!db || typeof channelNoticePending === "function" && channelNoticePending() || typeof searchBusy === "function" && searchBusy() || document.querySelector("dialog[open]") || document.querySelector(".tour, .help-tour:not([hidden])")) {
    if (tries < 40) setTimeout(() => betaGuide(tries + 1), 3000);
    return;
  }
  try { localStorage.setItem(BETA_GUIDE_KEY, "1"); } catch (e) { /* yksityinen tila */ }
  const d = document.createElement("dialog");
  d.className = "exp-dlg om-dlg beta-guide";
  d.innerHTML = `<h2>${esc(t("betaGuideT"))}</h2>${t("betaGuideB").map((x) => `<p>${esc(x)}</p>`).join("")}` +
    `<div class="dialog-actions"><button type="button" class="chip-btn" data-bg="no">${esc(t("betaGuideNo"))}</button><button type="button" class="chip-btn primary" data-bg="on">${esc(t("betaGuideOn"))}</button></div>`;
  document.body.appendChild(d);
  d.addEventListener("close", () => setTimeout(() => d.remove(), 0));
  d.addEventListener("click", (e) => {
    const a = e.target.closest("[data-bg]")?.dataset.bg;
    if (!a) return;
    d.close();
    if (a !== "on") return;
    settings.betaUpd = true; saveSettings();
    if ($("beta-upd-toggle")) $("beta-upd-toggle").checked = true;
    if (typeof toast === "function") toast(t("betaGuideDone"));
    betaUpdCheck();
  });
  d.showModal();
}
setTimeout(() => betaGuide(), 5000);
setTimeout(() => { betaUpdCheck(); }, 1500);
