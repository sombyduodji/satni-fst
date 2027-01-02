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
// Juhlapäivien kortit (käyttäjä 31.12.2026): tervehdys saameksi, käännös, kaiutin ja juhlan sanasto. Kiinteä paikka satunnaisten
// korttien jälkeen, muina päivinä ei mitään. Tervehdykset ovat sanastoista; laitteen oma päivä, vaihtuu keskiyöllä kuten päivän sana.
const ND_LIPPU = `<svg class="nd-flag" viewBox="0 0 36 24" aria-hidden="true"><rect width="13" height="24" fill="#d11231"/><rect x="13" width="3" height="24" fill="#007c40"/><rect x="16" width="3" height="24" fill="#ffc61e"/><rect x="19" width="17" height="24" fill="#005bbb"/><path d="M14.500 5.500a6.500 6.500 0 0 0 0 13" fill="none" stroke="#005bbb" stroke-width="2.200"/><path d="M14.500 5.500a6.500 6.500 0 0 1 0 13" fill="none" stroke="#d11231" stroke-width="2.200"/></svg>`;
const JUHLAT = {
  uusi: { sme: "Buori ođđa jagi!", fi: "Hyvää uutta vuotta!", nb: "Godt nytt år!", en: "Happy New Year!", kuva: "vuodenjuhlat", lista: "vuodenjuhlat" },
  kansa: { sme: "Buori sámi álbmotbeaivvi!", fi: "Hyvää saamelaisten kansallispäivää!", nb: "God samefolkets dag!", en: "Happy Sámi National Day!", kuva: "", lista: "kansallispaiva" },
  paas: { sme: "Buorit beassážat!", fi: "Hyvää pääsiäistä!", nb: "God påske!", en: "Happy Easter!", kuva: "vuodenjuhlat", lista: "vuodenjuhlat" },
  juhannus: { sme: "Buriid mihcamáraid!", fi: "Hyvää juhannusta!", nb: "God sankthans!", en: "Happy Midsummer!", kuva: "h-juhannus", lista: "vuodenjuhlat" },
  joulu: { sme: "Buorit juovllat!", fi: "Hyvää joulua!", nb: "God jul!", en: "Merry Christmas!", kuva: "joulu", lista: "joulu" },
};
// Pääsiäissunnuntai (gregoriaaninen kalenteri): [kuukausi, päivä]
function paasiainen(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - (b >> 2) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, x = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
  return [Math.floor(x / 31), x % 31 + 1];
}
function juhlaNyt(d) {
  const m = d.getMonth() + 1, p = d.getDate(), v = d.getDay();
  if (m === 12 && p === 31 || m === 1 && p === 1) return "uusi";
  if (m === 2 && p === 6) return "kansa";
  if (m === 12 && p >= 24 && p <= 26) return "joulu";
  if (m === 6) return (settings.uiLang === "fi" ? v === 5 && p >= 19 && p <= 25 || v === 6 && p >= 20 && p <= 26 : p === 23 || p === 24) ? "juhannus" : "";
  const [pm, pp] = paasiainen(d.getFullYear()), e = new Date(d.getFullYear(), pm - 1, pp + 1);  // maanantai voi olla jo huhtikuuta
  return m === pm && p === pp || m === e.getMonth() + 1 && p === e.getDate() ? "paas" : "";
}
function homeJuhla(d) {
  const J = JUHLAT[juhlaNyt(d)]; if (!J) return "";
  const lista = typeof openSanastot === "function" && (!sanastot || sanastoLists().some((l) => l.id === J.lista));
  return `<div class="home-card home-juhla"><span class="pl-kuva" aria-hidden="true">${J.kuva ? `<img src="kuvat/osiot/${J.kuva}.webp" alt="" width="144" height="144">` : ND_LIPPU}</span><div class="hj-t"><b lang="se">${esc(J.sme).replace("lbmotb", "lbmot&shy;b")}</b><small>${esc(J[settings.uiLang] || J.fi).replace("kansallisp", "kansallis&shy;p")}</small>${lista ? `<button type="button" class="hj-sanat" data-home-juhla="${J.lista}">${esc(t("homeJuhlaSanat"))}<span aria-hidden="true"> ›</span></button>` : ""}</div>
    <button type="button" class="speak-btn home-spk" data-home-say="${esc(J.sme)}" title="${esc(t("listen"))}" aria-label="${esc(t("listenTo", J.sme))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.500 8.500a5 5 0 0 1 0 7"/><path d="M18.500 5.500a9 9 0 0 1 0 13"/></svg></button></div>`;
}
// Juhlan sanasto aloitussivun päälle; Takaisin palaa aloitussivulle
function homeJuhlaLista(id) {
  tapShown(450);
  loadSanastot().catch(() => {}).then(() => { if (sanastot && sanastoLists().some((l) => l.id === id)) { sanastoAuki = id; sanastoFromCard = true; } openSanastot(); });
}
// DEV-verkkosivun esikatselu: ?paiva=6-2 tai ?paiva=28-3-2027
{ const x = /-dev\b/i.test(window.SATNI_VERSION || "") && /[?&]paiva=(\d{1,2})-(\d{1,2})(?:-(\d{4}))?(?:&|$)/.exec(location.search); if (x) window.__homeDate = new Date(+x[3] || new Date().getFullYear(), x[2] - 1, +x[1], 12); }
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
  fi: { harj: "Kuuntele ja toista", jatka: "Jatka", aiheita: (n) => `${n} aihetta`, sapmi: "Paikat kartalla",
    osat: "Näytä ja järjestä", napit: "Painikkeet", napitAlla: "Järjestys alla", aina: "Aina näkyvissä", ohje: "Vedä kahvasta, tai napauta kahvaa ja siirrä osaa ylös tai alas.",
    siirra: (n) => `Siirrä: ${n}`, ylos: "Ylös", alas: "Alas", valmis: "Valmis", kohta: (n, i, k) => `${n}, kohta ${i}/${k}`,
    eiPelit: "Pelit on pois päältä (Työkalut)", eiHarj: "Harjoitus ei ole nyt käytettävissä", vainAuta: "Vain Auta käännöksissä",
    palauta: "Palauta oletusjärjestys", palQ: "Palautetaanko oletusjärjestys?", palD: "Kaikki osat ja painikkeet tulevat näkyviin alkuperäisessä järjestyksessä. Historia ja suosikit säilyvät.", palOk: "Palauta", tehty: "Oletusjärjestys palautettu" },
  nb: { harj: "Lytt og gjenta", jatka: "Fortsett", aiheita: (n) => `${n} emner`, sapmi: "Steder på kartet",
    osat: "Vis og sorter", napit: "Knapper", napitAlla: "Rekkefølgen er under", aina: "Alltid synlig", ohje: "Dra i håndtaket, eller trykk på det og flytt delen opp eller ned.",
    siirra: (n) => `Flytt: ${n}`, ylos: "Opp", alas: "Ned", valmis: "Ferdig", kohta: (n, i, k) => `${n}, plass ${i}/${k}`,
    eiPelit: "Spill er slått av (Verktøy)", eiHarj: "Øving er ikke tilgjengelig nå", vainAuta: "Bare Hjelp med oversettelser",
    palauta: "Gjenopprett standardrekkefølgen", palQ: "Gjenopprette standardrekkefølgen?", palD: "Alle deler og knapper vises igjen i den opprinnelige rekkefølgen. Historikken og favorittene beholdes.", palOk: "Gjenopprett", tehty: "Standardrekkefølgen er gjenopprettet" },
  en: { harj: "Listen and repeat", jatka: "Continue", aiheita: (n) => `${n} topics`, sapmi: "Places on the map",
    osat: "Show and arrange", napit: "Buttons", napitAlla: "Order below", aina: "Always shown", ohje: "Drag the handle, or tap it and move the part up or down.",
    siirra: (n) => `Move: ${n}`, ylos: "Up", alas: "Down", valmis: "Done", kohta: (n, i, k) => `${n}, position ${i}/${k}`,
    eiPelit: "Games are turned off (Tools)", eiHarj: "Practice isn't available now", vainAuta: "Only Help with translations",
    palauta: "Restore default order", palQ: "Restore the default order?", palD: "All parts and buttons are shown again in the original order. Your history and favourites are kept.", palOk: "Restore", tehty: "Default order restored" } };
const kotiT = () => KOTI_T[settings.uiLang] || KOTI_T.fi;
// --- Osien järjestys ja näkyvyys (käyttäjä 31.12.2026). Asetuksissa nimet järjestyksessä, piilotettu "-nimi"; tyhjä = oletus.
// Puuttuva nimi (uudempi osa) tulee oletuspaikalleen näkyvänä; tuntematon nimi ohitetaan mutta säilyy tallennettuna.
const KOTI_OSAT = ["word", "arvit", "tiles", "help", "recent", "favourites"], KOTI_NAPIT = ["harj", "peli", "sanasto", "sapmi"], KOTI_AINA = ["tiles", "help"];
function kotiJarj(napit) {
  const oletus = napit ? KOTI_NAPIT : KOTI_OSAT, arvo = napit ? settings.homeTiles : settings.home, out = [];
  if (typeof arvo === "string" && arvo.length <= 600) for (const x of arvo.split(",")) {
    const m = /^(-?)([a-z]{1,20})$/.exec(x.trim());
    if (m && !out.some((o) => o.id === m[2]) && out.length < 40) out.push({ id: m[2], on: !m[1] || KOTI_AINA.includes(m[2]), tuttu: oletus.includes(m[2]) });
  }
  // Jos yhtään tuttua nimeä ei ole, arvo on rikki: oletus
  if (!out.some((o) => o.tuttu)) return oletus.map((id) => ({ id, on: true, tuttu: true }));
  oletus.forEach((id, i) => {
    if (out.some((o) => o.id === id)) return;
    const ennen = oletus.slice(0, i).reverse().find((x) => out.some((o) => o.id === x));
    out.splice(ennen ? out.findIndex((o) => o.id === ennen) + 1 : 0, 0, { id, on: true, tuttu: true });
  });
  return out;
}
const kotiTutut = (napit) => kotiJarj(napit).filter((o) => o.tuttu);
// Uusi järjestys tutuille nimille; tuntemattomat pysyvät omilla paikoillaan
function kotiTallenna(napit, tutut) {
  const jono = tutut.slice(), kaikki = kotiJarj(napit).map((o) => (o.tuttu ? jono.shift() : o)), oletus = napit ? KOTI_NAPIT : KOTI_OSAT;
  const sama = kaikki.length === oletus.length && kaikki.every((o, i) => o.id === oletus[i] && o.on);
  settings[napit ? "homeTiles" : "home"] = sama ? "" : kaikki.map((o) => (o.on ? "" : "-") + o.id).join(", ");
  saveSettings();
  renderHome();
}
const kotiPelitOn = () => settings.game !== false && typeof arvTila === "function";
const kotiHarjOn = () => typeof harjAvailable === "function" && harjAvailable() && typeof openHarj === "function";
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
// Värilaatat (käyttäjä 29.12.2026, malli Koti 1): tunnus -> [väri, kuva, nimi, selite, toiminto]. Pois kytketty tai piilotettu puuttuu, ja muut täyttävät rivin
function homeTiles() {
  const X = kotiT(), out = {}, nav = (n) => () => document.querySelector(`[data-nav="${n}"]`).click(), kuva = (f) => `<img src="${f}" alt="" width="144" height="144">`;
  if (kotiHarjOn()) {
    const h = homeHarj(); out.harj = ([4, svg("harj"), t("navPractice"), h ? `${X.jatka}: ${h.name}` : X.harj, h ? h.go : nav("harj")]);
  }
  if (settings.game !== false) { const m = kotiPeli(); out.peli = ([6, kuva(peliPicSrc("boazu")), t("navGame"), m ? `${X.jatka}: ${new DOMParser().parseFromString(pmLyhyt(m, (s) => s), "text/html").body.textContent}` : pmT().peleja(kotiPeleja()), m ? kotiJatkaPelia : nav("peli")]); }
  out.sanasto = ([1, kuva("kuvat/osiot/sanavarasto.webp"), t("sanastot"), typeof sanastot !== "undefined" && sanastot ? X.aiheita(sanastoLists().length) : "", nav("sanasto")]);
  if (typeof openSapmi === "function") out.sapmi = ([3, KOTI_KARTTA, "Sápmi", X.sapmi, () => openSapmi()]);
  return Object.fromEntries(kotiTutut(true).filter((o) => o.on && out[o.id]).map((o) => [o.id, out[o.id]]));
}
let homeActs = {};
// Päivän arvoitus (Árvit) aloitussivulla: rivinä päivän sanan kortissa (malli A) tai omana korttinaan (B). Tila luetaan tallennetusta
// pelistä (peli2.js: arvTila), pelidataa ei ladata tähän.
function homeArvit(rivi) {
  const T = p2t(), A = arvTila(), putki = A.putki ? `🔥 ${rivi ? `<span class="sr-only">${esc(T.streak.toLowerCase())} </span>` : esc(T.streak.toLowerCase()) + " "}${A.putki}` : "";
  const alla = `<small>${[esc(A.teksti || (rivi && putki ? "" : T.viisi)), putki].filter(Boolean).join(" · ")}</small>`, nimi = `<span class="sr-only">${esc(T.word)}: </span>`;
  if (rivi) return `<button type="button" class="home-arv" data-home-arvit>${nimi}${arvRuudut(A.cls)}<span class="home-arv-t"><b>${esc(T.gArv)}</b><span class="sr-only">, </span>${alla}</span><span class="home-ar" aria-hidden="true">›</span></button>`;
  const nappi = A.tila === "uusi" ? T.play : A.tila === "kesken" ? kotiT().jatka : T.katso;
  return `<button type="button" class="home-card home-arvit" data-home-arvit>${nimi}<span class="home-lbl">${esc(T.gArv)}</span><span class="sr-only">, </span>${arvRuudut(A.cls)}<span class="home-arv-a">${alla}<span class="sr-only">, </span><span class="home-pel">${esc(nappi)}</span></span></button>`;
}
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
  // Suosikit aloitussivulla (käyttäjä 04.12.): neljä merkityksineen; Kaikki avaa Lisää-valikon koko listan
  const favs = (settings.favourites || []).slice(0, 4).map((f) => { const r = all("SELECT * FROM dictionary WHERE sme_lemma = ? ORDER BY COALESCE(freq, 0) DESC", [f]); return [f, r.map((x) => translationOf(x, 1)).find(Boolean) || ""]; });
  homeActs = homeTiles();
  const alku = `${window.uuttaKortti?.() || ""}${window.laHomeCard?.() || ""}${homeMoveCard()}${betaUpdCard()}${homeJuhla(now)}`;
  const osa = {};
  // Näkyvät ja sisällölliset osat järjestyksessä; piilotettu tai tyhjä osa ei erota päivän sanaa ja arvoitusta toisistaan
  const sana = (yhdessa) => { const forms = yhdessa ? [] : homeForms(w); return `<div class="home-lh"><p class="home-lbl">${esc(t("homeWod"))}</p><span class="home-open" aria-hidden="true">${esc(t("homeOpenCard"))} ›</span></div>
      <div class="home-wod-row"><button type="button" class="home-wod-w" data-home-word="${esc(w.sme_lemma)}"><b lang="se">${esc(w.sme_lemma)}</b><em>${esc(translationOf(w, 1))}${w.pos ? ` · ${esc(wordClassLabel(w.pos, w.subtype).toLowerCase())}` : ""}</em></button>
      <button type="button" class="speak-btn home-spk" data-home-say="${esc(w.sme_lemma)}" title="${esc(t("listen"))}" aria-label="${esc(t("listen"))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.500 8.500a5 5 0 0 1 0 7"/><path d="M18.500 5.500a9 9 0 0 1 0 13"/></svg></button></div>${forms.length ? `<div class="home-forms">${forms.map(([s, l]) => `<button type="button" class="home-form" data-home-form="${esc(s)}" data-home-lemma="${esc(w.sme_lemma)}"><b lang="se">${esc(s)}</b><small>${esc(l)}</small></button>`).join("")}</div>` : ""}`; };
  const sanaKortti = () => `<div class="home-card home-wod" data-home-word="${esc(w.sme_lemma)}">${sana(false)}</div>`;
  if (w) osa.word = sanaKortti;
  if (kotiPelitOn()) osa.arvit = () => homeArvit(false);
  const laatat = Object.entries(homeActs);
  if (laatat.length) osa.tiles = () => `<div class="home-tiles">${laatat.map(([id, a]) => `<button type="button" class="home-tile" data-home-act="${id}" style="--t: var(--t${a[0]})"><span class="pl-kuva" aria-hidden="true">${a[1]}</span><span><b${a[2] === "Sápmi" ? ' lang="se"' : ""}>${esc(a[2])}</b><span class="sr-only">, </span><small>${esc(a[3]) || "&nbsp;"}</small></span></button>`).join("")}</div>`;
  osa.help = () => `<button type="button" class="home-auta" data-puu-open>${'<span class="home-ic i-help">' + svg("help") + "</span>"}<span><b>${esc(t("puuHelp"))}</b></span><span class="home-ar" aria-hidden="true">›</span></button>`;
  if (rec.length) osa.recent = () => homeList(t("homeRecent"), rec.map((r) => [r.recent, r.mean || ""]), settings.history.length, "history");
  if (favs.length) osa.favourites = () => homeList(t("favourites").replace(/^★\s*/, "★ "), favs, settings.favourites.length, "favourites");
  const jar = kotiTutut(false).filter((o) => o.on && osa[o.id]).map((o) => o.id), ulos = [];
  for (let i = 0; i < jar.length; i++) {
    const pari = jar[i] === "word" && jar[i + 1] === "arvit" || jar[i] === "arvit" && jar[i + 1] === "word";
    if (!pari) { ulos.push(osa[jar[i]]()); continue; }
    const s1 = `<div class="home-wos" data-home-word="${esc(w.sme_lemma)}">${sana(true)}</div>`, a1 = homeArvit(true);
    ulos.push(`<div class="home-card home-wod home-yhd">${jar[i] === "word" ? s1 + a1 : a1 + s1}</div>`); i++;
  }
  const html = `${alku}${ulos.join("\n    ")}
    ${homePxCard()}`;
  // Samaa sisältöä ei piirretä uudelleen: painallus ja kohdistus säilyvät, kun jokin tausta-asia (äänilataus, valikon sulkeutuminen) piirtää sivun
  if (box.homeHtml !== html || !box.firstElementChild) {
    const f = document.activeElement, avain = box.contains(f) ? Object.keys(f.dataset).map((k) => `[data-${k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())}="${CSS.escape(f.dataset[k])}"]`).join("") : "";
    box.innerHTML = box.homeHtml = html;
    if (avain) box.querySelector("button" + avain)?.focus({ preventScroll: true });
  }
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
  const all_ = e.target.closest("[data-home-all]"); if (all_ && $("home-box")?.contains(all_)) { tapShown(450); document.querySelector('[data-nav="more"]').click(); setTimeout(() => $("menu-tab-" + all_.dataset.homeAll)?.click(), 50); return; }
  const box = $("home-box"); if (!box || !box.contains(e.target)) return;
  // Kaiutin ja muotosirut (käyttäjä 08.12.): ääni soi, eikä kortti avaudu; painike korostettuna soiton ajan, jotta näkee
  // äänen alkaneen myös hiljaisella puhelimella
  const say = e.target.closest("[data-home-say]"); if (say) { e.stopPropagation(); homeSay(say); return; }
  // Muotosiru (käyttäjä 08.12.): sanakortti taivutustaulukkoon ja muoto korostettuna; ei verkkoa (ääni olisi vaatinut
  // Divvunin puhepalvelun, joka ei aina ole saatavilla)
  const fm = e.target.closest("[data-home-form]"); if (fm) { e.stopPropagation(); tapShown(450); homeOpenForm(fm.dataset.homeLemma, fm.dataset.homeForm); return; }
  const jl = e.target.closest("[data-home-juhla]"); if (jl) { e.stopPropagation(); homeJuhlaLista(jl.dataset.homeJuhla); return; }
  const mv = e.target.closest("[data-home-move]"); if (mv) { e.stopPropagation(); window.bkMove?.(); return; }
  const px = e.target.closest("[data-home-px]"); if (px) { e.stopPropagation(); homePxRun(px); return; }
  const a = e.target.closest("[data-home-act]"); if (a) { tapGuard(450); homeActs[a.dataset.homeAct]?.[4](); return; }  // tuplanapautus ei osu avautuvan sivun laattaan (B170-190)
  if (e.target.closest("[data-home-arvit]")) { tapShown(450); arvAvaa(); return; }
  const w = e.target.closest("[data-home-word]"); if (w) { tapShown(450); search(w.dataset.homeWord); window.scrollTo(0, 0); }  // tuplanapautus ei osu sanakortin Jaa-painikkeeseen
}
function homeOpenForm(lemma, form) {
  search(lemma); window.scrollTo(0, 0);  // kortti alkaa ylhäältä, vaikka aloitussivua oli vieritetty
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
  $("guide-dlg")?.addEventListener("click", (e) => {
    if (!e.target.closest("[data-koti-muokkaa]")) return;
    tapGuard(450); $("guide-dlg").close();
    setTimeout(() => whenOverlayHistoryIdle(avaaKotiAsetukset), 0);
  });
  $("guide-uutta").onclick = () => { tapShown(450); $("guide-dlg").close(); setTimeout(() => avaaUutta(), 0); };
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
// juhlapäivän kortti päivittyvät, kun sovellus tulee näkyviin tai minuutin välein aloitussivun ollessa auki (käyttäjä 04.12.)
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

// --- Asetukset → Aloitussivu: osien ja painikkeiden näkyvyys ja järjestys ---
// Raahaus kahvasta (sormi tai hiiri). Ilman raahausta: kahvan napautus tai Enter avaa Ylös/Alas-palkin sivun alareunaan, jossa painikkeet
// pysyvät paikallaan rivin siirtyessä; nuolinäppäimet siirtävät kohdistetun kahvan riviä. Uusi paikka luetaan ruudunlukijalle.
let kotiVeto = null, kotiValittu = null;
const KOTI_KAHVA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h14M5 15h14"/></svg>';
const kotiNimi = (id) => ({ word: () => t("homeWod"), arvit: () => p2t().gArv, tiles: () => kotiT().napit, help: () => t("puuHelp"), recent: () => t("homeRecent"), favourites: () => t("favourites").replace(/^★\s*/, ""),
  harj: () => t("navPractice"), peli: () => t("navGame"), sanasto: () => t("sanastot"), sapmi: () => "Sápmi" })[id]();
const kotiEste = (id) => ((id === "arvit" || id === "peli") && !kotiPelitOn() ? kotiT().eiPelit : id === "harj" && !kotiHarjOn() ? kotiT().eiHarj : "");
function kotiRivi(o, napit) {
  const X = kotiT(), este = kotiEste(o.id), aina = KOTI_AINA.includes(o.id), nimi = kotiNimi(o.id), ali = este || (o.id === "arvit" ? p2t().word : o.id === "tiles" ? X.napitAlla : o.id === "help" ? X.aina : "");
  const teksti = `<span class="kj-t"><b${o.id === "sapmi" ? ' lang="se"' : ""}>${esc(nimi)}</b>${ali ? `<small>${esc(ali)}</small>` : ""}</span>`;
  return `<li class="kj-r${este ? " kj-ei" : ""}" data-kj="${o.id}">` + (aina ? `<span class="kj-l"><span class="kj-tyhja"></span>${teksti}</span>` : `<label class="kj-l"><input type="checkbox" class="rasti"${o.on ? " checked" : ""}${este ? " disabled" : ""}>${teksti}</label>`) +
    `<button type="button" class="kj-k" aria-label="${esc(X.siirra(nimi))}" aria-describedby="koti-ohje">${KOTI_KAHVA}</button></li>`;
}
function kotiSivu(auki) {
  const box = $("koti-set"); if (!box) return;
  kotiVetoPeru(); kotiValittu = null;
  if (!auki) return;
  const X = kotiT(), lista = (napit) => `<h3 class="set-h" id="koti-h${+napit}">${esc(napit ? X.napit : X.osat)}</h3><div class="set-card"><ul class="kj" data-napit="${napit ? 1 : ""}" aria-labelledby="koti-h${+napit}">${kotiTutut(napit).map((o) => kotiRivi(o, napit)).join("")}</ul></div>`;
  box.innerHTML = `${lista(false)}${lista(true)}<p class="set-note" id="koti-ohje">${esc(X.ohje)}</p><div class="set-card"><button type="button" class="set-nav" id="koti-palauta"><span class="set-txt"><b>${esc(X.palauta)}</b></span></button></div>` +
    `<div class="kj-palkki" id="koti-palkki" role="group" hidden><b></b><button type="button" class="chip-btn" data-kj-s="-1">↑<span>&nbsp;${esc(X.ylos)}</span></button><button type="button" class="chip-btn" data-kj-s="1">↓<span>&nbsp;${esc(X.alas)}</span></button><button type="button" class="chip-btn primary" data-kj-s="0" aria-label="${esc(X.valmis)}"><i aria-hidden="true">✓</i><em>${esc(X.valmis)}</em></button></div><p class="sr-only" id="koti-puhe" aria-live="polite"></p>`;
  kotiTila2();
}
window.kotiSivu = kotiSivu;
// Palkin ja Palauta-painikkeen tila
function kotiTila2() {
  const p = $("koti-palauta"), palkki = $("koti-palkki"); if (!p) return;
  p.disabled = !settings.home && !settings.homeTiles;
  for (const r of document.querySelectorAll("#koti-set .kj-r")) { const v = r === kotiValittu; r.classList.toggle("kj-v", v); r.querySelector(".kj-k").setAttribute("aria-expanded", String(v)); }
  palkki.hidden = !kotiValittu;
  if (!kotiValittu) return;
  const nimi = kotiNimi(kotiValittu.dataset.kj), rivit = [...kotiValittu.parentElement.children], i = rivit.indexOf(kotiValittu);
  palkki.querySelector("b").textContent = nimi; palkki.setAttribute("aria-label", kotiT().siirra(nimi));
  palkki.querySelector('[data-kj-s="-1"]').setAttribute("aria-disabled", String(i === 0));
  palkki.querySelector('[data-kj-s="1"]').setAttribute("aria-disabled", String(i === rivit.length - 1));
}
const kotiSano = (r) => { const L = [...r.parentElement.children]; $("koti-puhe").textContent = kotiT().kohta(kotiNimi(r.dataset.kj), L.indexOf(r) + 1, L.length); };
// Listan rivit tallennukseen: järjestys sivulta, näkyvyys valintaruuduista (harmaan rivin valinta säilyy)
function kotiTalteen(ul) { kotiTallenna(!!ul.dataset.napit, [...ul.children].map((r) => ({ id: r.dataset.kj, on: r.querySelector("input")?.checked ?? true, tuttu: true }))); kotiTila2(); renderSettingsSummary(); }
// Siirrettävä rivi näkyviin otsikon ja palkin väliin: isolla tekstillä rivi jäi palkin alle (B170-277). Jos väli on riviä
// matalampi, nimi tulee välin yläreunaan. Kaksi kierrosta, koska palkki liikkuu mukana sivun lopussa
function kotiNakyviin(r) {
  const v = r.closest(".settings-body"), p = $("koti-palkki"); if (!v || !r.isConnected) return;
  for (let k = 0; k < 2; k++) {
    const a = r.getBoundingClientRect(), ala = (p.hidden ? v.getBoundingClientRect().bottom : p.getBoundingClientRect().top) - 6, yla = v.getBoundingClientRect().top + 6;
    const nimi = r.querySelector(".kj-t").getBoundingClientRect(), mahtuu = a.height <= ala - yla, y = mahtuu ? a : nimi;
    const d = y.top < yla || !mahtuu ? y.top - yla : y.bottom > ala ? y.bottom - ala : 0;
    if (Math.abs(d) < 1) return;
    v.scrollTop += d / (v.getBoundingClientRect().height / v.offsetHeight || 1);  // tekstikoko on CSS-zoom: suorakulmiot ovat näytön, vieritys sivun mittoina
  }
}
function kotiSiirra(r, suunta) {
  const ul = r.parentElement, L = [...ul.children], i = L.indexOf(r), k = i + suunta;
  if (k < 0 || k >= L.length) { kotiSano(r); return; }
  const f = document.activeElement;
  if (suunta < 0) L[k].before(r); else L[k].after(r);
  if (r.contains(f) && document.activeElement !== f) f.focus({ preventScroll: true });
  kotiTalteen(ul); kotiSano(r);
  kotiNakyviin(r);
}
// Veto perutaan (Takaisin, Esc, toinen sormi, kääntö, puhelu): rivi palaa paikalleen, mitään ei tallenneta
function kotiVetoPeru() {
  const v = kotiVeto; if (!v) return false;
  kotiVeto = null; cancelAnimationFrame(v.raf);
  for (const r of v.rivit) r.style.transform = "";
  v.ul.classList.remove("kj-veto"); v.r.classList.remove("kj-nyt");
  try { v.k.releasePointerCapture(v.id); } catch (e) { /* jo vapautettu */ }
  return v.liikkui;
}
window.kotiVetoPeru = kotiVetoPeru;
function kotiVetoAlkaa(v) {
  v.liikkui = true; kotiValittu = null; kotiTila2();
  v.ul.classList.add("kj-veto"); v.r.classList.add("kj-nyt");
  const y0 = v.ul.getBoundingClientRect().top;
  v.paikat = v.rivit.map((r) => { const b = r.getBoundingClientRect(); return { y: b.top - y0, h: b.height }; });
  v.ote = v.y0 - y0 - v.paikat[v.i].y;
  // Sivun zoomaus (tekstikoko): montako näytön pikseliä yksi siirron pikseli on
  v.r.style.transform = "translateY(100px)"; v.k100 = (v.r.getBoundingClientRect().top - y0 - v.paikat[v.i].y) / 100 || 1;
  const askel = () => {
    if (kotiVeto !== v) return;
    const s = v.vieritin, b = s.getBoundingClientRect(), reuna = 56, yli = v.y < b.top + reuna ? v.y - b.top - reuna : v.y > b.bottom - reuna ? v.y - b.bottom + reuna : 0;
    if (yli) s.scrollTop += Math.max(-14, Math.min(14, yli / 4));
    kotiVetoPaikka(v);
    v.raf = requestAnimationFrame(askel);
  };
  askel();
}
function kotiVetoPaikka(v) {
  const P = v.paikat, oma = P[v.i], vika = P[P.length - 1], top = Math.max(0, Math.min(vika.y + vika.h - oma.h, v.y - v.ul.getBoundingClientRect().top - v.ote));
  let k = v.i;
  P.forEach((p, j) => { if (j > v.i && top + oma.h > p.y + p.h / 2) k = j; if (j < v.i && k >= v.i && top < p.y + p.h / 2) k = j; });
  v.kohde = k;
  v.rivit.forEach((r, j) => {
    const d = j === v.i ? top - oma.y : j > v.i && j <= k ? -oma.h : j < v.i && j >= k ? oma.h : 0;
    r.style.transform = d ? `translateY(${(d / v.k100).toFixed(1)}px)` : "";
  });
}
{
  const box = $("koti-set");
  let ohita = 0;  // vedon päättävä click ei avaa siirtopalkkia
  box.addEventListener("pointerdown", (e) => {
    if (kotiVeto) { if (e.pointerId !== kotiVeto.id) { kotiVetoPeru(); ohita = performance.now() + 500; } return; }
    const k = e.target.closest(".kj-k"); if (!k || e.button || !e.isPrimary) return;
    const r = k.closest(".kj-r"), ul = r.parentElement, rivit = [...ul.children];
    kotiVeto = { k, r, ul, rivit, i: rivit.indexOf(r), kohde: rivit.indexOf(r), id: e.pointerId, y0: e.clientY, x0: e.clientX, y: e.clientY, vieritin: box.closest(".settings-body"), liikkui: false };
    try { k.setPointerCapture(e.pointerId); } catch (err) { /* synteettinen osoitin */ }
  });
  box.addEventListener("pointermove", (e) => {
    const v = kotiVeto; if (!v || e.pointerId !== v.id) return;
    v.y = e.clientY;
    if (!v.liikkui && Math.abs(v.y - v.y0) > 5) kotiVetoAlkaa(v);
  });
  box.addEventListener("pointerup", (e) => {
    const v = kotiVeto; if (!v || e.pointerId !== v.id) return;
    if (v.liikkui) { v.y = e.clientY; kotiVetoPaikka(v); }
    const { liikkui, kohde, i, r, ul, rivit } = v; kotiVetoPeru();
    if (!liikkui) return;
    ohita = performance.now() + 400;
    if (kohde === i) return;
    if (kohde < i) rivit[kohde].before(r); else rivit[kohde].after(r);
    kotiTalteen(ul); kotiSano(r);
  });
  const peru = (e) => { if (kotiVeto && (e.pointerId == null || e.pointerId === kotiVeto.id)) kotiVetoPeru(); };
  box.addEventListener("pointercancel", peru);
  box.addEventListener("lostpointercapture", (e) => { if (kotiVeto?.liikkui) peru(e); });
  window.addEventListener("blur", () => kotiVetoPeru()); window.addEventListener("resize", () => kotiVetoPeru());
  document.addEventListener("visibilitychange", () => kotiVetoPeru());
  document.addEventListener("pointerdown", (e) => { if (kotiVeto && e.pointerId !== kotiVeto.id) { kotiVetoPeru(); ohita = performance.now() + 500; } }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && kotiVeto) { kotiVetoPeru(); ohita = performance.now() + 5000; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  box.addEventListener("contextmenu", (e) => { if (e.target.closest(".kj-k")) e.preventDefault(); });  // pitkä painallus kahvalla
  box.addEventListener("click", (e) => {
    const k = e.target.closest(".kj-k");
    if (k) {
      if (performance.now() < ohita) { ohita = 0; return; }
      const r = k.closest(".kj-r");
      kotiValittu = kotiValittu === r ? null : r; kotiTila2();
      if (kotiValittu) { kotiSano(r); $("koti-palkki").querySelector('[aria-disabled="false"]')?.focus({ preventScroll: true }); requestAnimationFrame(() => kotiNakyviin(r)); }
      return;
    }
    const s = e.target.closest("[data-kj-s]");
    if (s) {
      const n = +s.dataset.kjS, r = kotiValittu; if (!r) return;
      if (n) { kotiSiirra(r, n); return; }
      kotiValittu = null; kotiTila2(); r.querySelector(".kj-k").focus({ preventScroll: true });
      return;
    }
    if (e.target.closest("#koti-palauta")) {
      tapShown(450);  // tuplanapautus ei osu kysymyksen Palauta-painikkeeseen (B170-275)
      const X = kotiT(), d = omDialog(`<h2>${esc(X.palQ)}</h2><p>${esc(X.palD)}</p><div class="dialog-actions"><button type="button" class="chip-btn" data-kj-p="0">${esc(omT("cancel"))}</button><button type="button" class="chip-btn primary" data-kj-p="1">${esc(X.palOk)}</button></div>`);
      d.addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-kj-p]"); if (!b) return;
        d.close();
        if (b.dataset.kjP !== "1") return;
        settings.home = settings.homeTiles = ""; saveSettings(); renderHome(); kotiSivu(true); renderSettingsSummary(); toast(X.tehty);
        $("settings-back").focus({ preventScroll: true });
      });
    }
  });
  box.addEventListener("change", (e) => { const r = e.target.closest(".kj-r"); if (r) kotiTalteen(r.parentElement); });
  box.addEventListener("keydown", (e) => {
    const palkissa = e.target.closest("#koti-palkki"), r = palkissa ? kotiValittu : e.target.closest(".kj-k")?.closest(".kj-r"); if (!r || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); kotiSiirra(r, e.key === "ArrowUp" ? -1 : 1); }
    else if (e.key === "Escape" && kotiValittu) { e.preventDefault(); e.stopPropagation(); kotiValittu = null; kotiTila2(); r.querySelector(".kj-k").focus({ preventScroll: true }); }
  });
}
// Asetusten pääsivun rivi: mitä aloitussivulla näkyy, järjestyksessä
window.kotiYhteenveto = () => {
  const nap = kotiTutut(true).some((o) => o.on && !kotiEste(o.id)), L = kotiTutut(false).filter((o) => o.on && o.id !== "help" && !kotiEste(o.id) && (o.id !== "tiles" || nap)).map((o) => kotiNimi(o.id));
  return L.join(", ") || kotiT().vainAuta;
};
function avaaKotiAsetukset() { openSettings(); showSettingsPage("home"); }
window.avaaKotiAsetukset = avaaKotiAsetukset;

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
// Ei, jos tarkistus on jo päällä. Odottaa, kunnes muut ikkunat ja sivut on suljettu ja aloitussivu on esillä (B170-269);
// ellei niin käy kahdessa minuutissa, ikkuna tulee seuraavalla käynnistyksellä.
const BETA_GUIDE_KEY = "satni-beta-upd-guide";
function betaGuide(tries = 0) {
  if (!betaNative() || settings.betaUpd) return;
  try { if (localStorage.getItem(BETA_GUIDE_KEY)) return; } catch (e) { return; }
  // BETAn tervetuloikkuna ensin (Windows, kiireinen kone: järjestys kääntyi)
  if (!db || typeof channelNoticePending === "function" && channelNoticePending() || typeof searchBusy === "function" && searchBusy() || jokinAuki() || $("welcome")?.hidden || document.hidden) {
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
