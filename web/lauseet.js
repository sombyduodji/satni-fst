// Lausekääntäjä (kokeilu, haara test-lauseet): suomenkielinen lyhyt lause -> pohjoissaame vain sovelluksen omalla
// aineistolla. Jokainen sana tunnistetaan suomen taivutustaulukosta (fin_forms), saamen sana valitaan sanakirjasta
// (trans_search, yleisin ensin) ja muoto haetaan saamen paradigmasta (paradigms). Sanojen väliset säännöt ovat
// tässä tiedostossa (objekti, luku + substantiivi, kielto, -ko -> -go). Käyttäjä näkee jokaisen sanan valinnan ja voi
// vaihtaa sen; tuntemattomalle sanalle ehdotetaan lähimpiä suomen sanoja. Tulos on likimääräinen.

// Kieltoverbi persoonittain (sanakirjan kieltoverbeillä ei ole paradigmaa)
const LAUSE_NEG = wordMap({ en: "in", et: "it", ei: "ii", emme: "eat", ette: "ehpet", eivät: "eai" });
const LAUSE_NEG_PERSON = wordMap({ en: "Sg1", et: "Sg2", ei: "Sg3", emme: "Pl1", ette: "Pl2", eivät: "Pl3" });
// Suomen liitepartikkeli -> saamen: -ko/-kö = -go (tuletko = boađátgo), -kin = -nai (minäkin = munnai),
// -kaan/-kään = -ge (kielteisessä lauseessa), -han/-hän = -han (onhan = leahan). Pisin ensin.
const LAUSE_CLITICS = [["kään", "ge"], ["kaan", "ge"], ["kin", "nai"], ["han", "han"], ["hän", "han"], ["ko", "go"], ["kö", "go"]];
// Suomen persoonapronomini -> saamen (mii = me on persoonapronomini, ei kysymyssana mii = mikä)
const LAUSE_PRONOUN = wordMap({ minä: "mun", sinä: "don", hän: "son", me: "mii", te: "dii", he: "sii" });
// Persoonapronominin persoona ja sidesanat, joista alkaa uusi lause (lauseParse)
const LAUSE_PERSON = wordMap({ minä: "Sg1", sinä: "Sg2", hän: "Sg3", me: "Pl1", te: "Pl2", he: "Pl3" });
const LAUSE_CONJ = ["ja", "mutta", "että", "koska", "kun", "jos", "vaikka", "joten", "sekä", "tai"];
const LAUSE_MODAL = ["pitää", "täytyä", "haluta", "voida", "saada", "osata", "aikoa", "yrittää", "alkaa", "tahtoa"];
// Postpositio omistusliitteellä (takiani, luoksesi): pronomini + postpositio; kanssani = muinna. Vain nämä vartalot: muut
// (vieressäni) tunnistuvat jo substantiiveina
const LAUSE_PX_POST = wordMap({ takia: "dihte", vuokse: "dihte", luokse: "lusa", luo: "lusa", luona: "luhtte", luota: "luhtte", lähellä: "lahka", vieressä: "bálddas", kanssa: "" });
const LAUSE_PX_WITH = { __proto__: null, Sg1: "muinna", Sg2: "duinna", 3: "suinna", Pl1: "minguin", Pl2: "dinguin" };
function lausePxPost(word, prev) {
  for (const [stem, post] of Object.entries(LAUSE_PX_POST)) {
    const m = word.startsWith(stem) && wordMap({ ni: "Sg1", si: "Sg2", mme: "Pl1", nne: "Pl2", nsa: "3", an: "3", en: "3" })[word.slice(stem.length)];
    if (!m) continue;
    const gen = !!LAUSE_PRONOUN[prev?.pick?.base] && /Gen$/.test(prev.pick.cell || "");
    if (stem === "kanssa") return { post: LAUSE_PX_WITH[m], pronDrop: gen, per: m };
    // 3. persoona ilman pronominia on refleksiivinen tai epäselvä (hän kutsui ystävän luokseen): jätetään tunnistamatta
    if (!gen && m === "3") return null;
    return { post: gen ? post : LAUSE_PX_PRONOUN[m] + " " + post, per: m };
  }
  return null;
}
// Kieltävä käsky monikossa: älkää menkö = allet mana (GiellaLT-analysaattori: allet = ii+Neg+Imprt+Pl2, mana = Imprt+ConNeg)
const LAUSE_NEGIMP = wordMap({ älkää: "allet", älköön: "allos", älkäämme: "allot" });
// Ilman persoonapronominia verbiksi vain nämä (5 295 oikeaa lausetta, Leipzig, 2026-12-02): lohkon, viestin, ajan, jään,
// seuraan, suon, elin, tanssin ja muut kaksiselitteiset pysyvät substantiiveina
const LAUSE_SURE_SG1 = ["asun", "uskon", "toivon", "otin", "teen", "hain", "voin", "opin", "palaan", "osaan", "kirjoitin", "kerroin",
  "kerään", "soitin", "tulen", "tapaan", "istuin", "suoritin", "lupaan", "tahdon", "vedin"];
// Duaali: suomessa ei ole duaalia, joten kahta ihmistä tarkoittava me/te/he näkyy vain, kun luku on sanottu
// (me kaksi = moai, teille kahdelle = dudnuide, he kaksi lähtivät = soai vulge). Muuten monikko (me = mii).
// Kaksi-sana sisältyy saamen pronominiin; samassa lauseessa saman persoonan verbi ja kieltoverbi duaalissa.
const LAUSE_DUAL = wordMap({ me: ["moai", "1"], te: ["doai", "2"], he: ["soai", "3"] });
const LAUSE_NEG_DUAL = { __proto__: null, 1: "ean", 2: "eahppi", 3: "eaba" };
// Luvut, joiden jälkeen saamen substantiivi on yksikön genetiivissä (guokte gáfe); 7- ei ole vielä tarkistettu
const LAUSE_SMALL_NUMBERS = ["kaksi", "kolme", "neljä", "viisi", "kuusi"];
const LAUSE_POS = { __proto__: null, N: ["N"], V: ["V"], A: ["A"], Num: ["Num"], Pron: ["Pron"] };
// Suomen postpositio -> saamen (sanakirjan Po-sanat); edeltävä substantiivi genetiivissä kummassakin kielessä
// (auton alla = biilla vuolde, pöydän päälle = beavddi ala)
const LAUSE_POSTPOS = wordMap({
  päällä: "alde", päälle: "ala", päältä: "alde", alla: "vuolde", alle: "vuollái", alta: "vuolde",
  vieressä: "bálddas", viereen: "báldii", vierestä: "bálddas", takana: "duohken", taakse: "duohkái", takaa: "duohken",
  edessä: "ovddas", eteen: "ovdii", edestä: "ovddas", luona: "luhtte", luo: "lusa", luokse: "lusa", luota: "luhtte",
  sisällä: "siste", sisälle: "sisa", sisään: "sisa", sisältä: "siste", lähellä: "lahka",
});

// Suomen omistusliite -> saamen omistuspronomini substantiivin edessä (talossani = mu viesus, isäänsä = su áhčči).
// Saamessa on myös liitteelliset muodot (áhkkon), mutta pronomini on aina oikein eikä vaadi lisäaineistoa;
// sanakirjan esimerkkilauseissa molemmat ovat yleisiä (2026-11-10: liite 53, pronomini 33, ei merkitty 19).
const LAUSE_PX = [["nsa", "3"], ["nsä", "3"], ["mme", "Pl1"], ["nne", "Pl2"], ["ni", "Sg1"], ["si", "Sg2"]];
const LAUSE_PX_PRONOUN = { __proto__: null, Sg1: "mu", Sg2: "du", 3: "su", Pl1: "min", Pl2: "din" };

let lause = { tokens: [], dir: null, smeText: null, smeChoice: {} };

// Suunta (käyttäjä 2026-11-26): suomi -> saame (oma kääntäjä) tai saame -> käyttöliittymän kieli (Lause kuvasta -kone,
// app.js: lauseSmeBuild). Norjaksi ja englanniksi vain saame -> käyttöliittymän kieli (suomi -> saame tuntee vain suomen).
function lauseDir() {
  if (!lauseUiOk()) return "sme";
  if (lause.dir == null) { try { lause.dir = localStorage.getItem("satni-lause-dir") || "fi"; } catch (e) { lause.dir = "fi"; } }
  return lause.dir;
}
const lauseKey = (dir) => (dir === "sme" ? "satni-lause-sme" : settings.uiLang === "nb" ? "satni-lause-nb" : settings.uiLang === "en" ? "satni-lause-en" : "satni-lause");
// Uusi käynnistys alkaa tyhjällä Lauseella (käyttäjä 19.12.): edellisen istunnon tekstit siirtyvät "-prev"-avaimiin, ja
// "Palauta edellinen lause" tuo ne takaisin. Saman istunnon aikana (sessionStorage: sivun uudelleenlataus, suunnan ja
// kielen vaihto) teksti säilyy kuten ennen. ×-tyhjennys tallentaa tyhjennetyn tekstin edelliseksi, joten senkin voi palauttaa.
(() => {
  try {
    if (sessionStorage.getItem("satni-lause-live")) return;
    for (const k of ["satni-lause", "satni-lause-nb", "satni-lause-en", "satni-lause-sme"]) {
      const v = localStorage.getItem(k);
      if (v && v.trim()) { localStorage.setItem(k + "-prev", v); localStorage.setItem(k, ""); }
    }
    sessionStorage.setItem("satni-lause-live", "1");
  } catch (e) { /* yksityinen tila: ei tallennusta, Lause alkaa joka tapauksessa tyhjänä */ }
})();
function lauseSavePrev(dir, text) {
  if (text && text.trim()) try { localStorage.setItem(lauseKey(dir) + "-prev", text); } catch (e) { /* yksityinen tila */ }
}
function lausePrevShow() {
  const row = $("lause-prev"), input = $("lause-input");
  if (!row || !input) return;
  let p = "";
  try { p = localStorage.getItem(lauseKey(lauseDir()) + "-prev") || ""; } catch (e) { /* yksityinen tila */ }
  row.hidden = !!input.value.trim() || !p.trim();
  if (!row.hidden) { const s = p.trim().replace(/\s+/g, " "); row.querySelector(".lause-prev-t").textContent = s.length > 70 ? s.slice(0, 67) + "…" : s; }
}
// Norja -> saame (lauseet-nb.js, käyttäjä 08.12.): suunta "fi" tarkoittaa omaa kieltä -> saame; norjaksi oma kone
const lauseNbOwn = () => (settings.uiLang === "nb" || (settings.uiLang === "en" && typeof lauseEnTranslate === "function")) && lauseDir() === "fi" && typeof lauseNbTranslate === "function";
function renderLauseNb(force) {
  if (typeof nblLoadExtra === "function") nblLoadExtra(() => { if (lauseNbOwn()) renderLauseNb(true); });
  const en = settings.uiLang === "en";
  if (en && typeof enlLoadDict === "function") enlLoadDict(() => { if (lauseNbOwn()) renderLauseNb(true); });
  const text = $("lause-input").value;
  $("lause-chips").innerHTML = "";
  $("lause-clear").hidden = !text;
  lauseGrow();
  if (text !== lause.nbText) { lause.nbText = text; lause.nbChoice = {}; }
  // Sama teksti ja valinnat: valmis käännös muistista (avaus ja paluu eivät käännä uudelleen; käyttäjä 10.12.)
  const key = `${settings.uiLang}\u0000${text}\u0000${JSON.stringify(lause.nbChoice || {})}`;
  let out;
  if (!force && key === lause.nbKey && lause.nbLast) { out = lause.nbOut; lauseNbLast = lause.nbLast; }
  else {
    out = text.trim() ? (en ? lauseEnTranslate(text, lause.nbChoice) : lauseNbTranslate(text, lause.nbChoice)) : "";
    lause.nbKey = key; lause.nbOut = out; lause.nbLast = lauseNbLast;
  }
  $("lause-result").hidden = !out;
  $("lause-sme").textContent = out;
  $("lause-pop").hidden = true;
  // Sanat siruina: norjan sana ja valittu saamen sana; napautus näyttää muut ehdokkaat (käyttäjä voi vaihtaa sanan)
  $("lause-chips").innerHTML = out ? lauseNbLast.map((x, i) => `<button type="button" class="lause-chip lnb-chip${x.cands.length > 1 ? "" : " one"}" data-nb="${i}">` +
    `<span class="lc-fin" lang="${en ? "en" : "nb"}">${esc(!text.includes(x.raw) && LAUSE_PLACE_RAW.get(x.raw) || x.raw)}</span><span class="lc-sme" lang="se">${esc((x.mod || "").toLowerCase() + x.chosen.sme_lemma)}</span>` +
    `<span class="lc-base">${esc(x.cands.length > 1 ? t("lauseNbAlts", x.cands.length - 1) : "")}</span></button>`).join("") : "";
  try { localStorage.setItem(lauseKey("fi"), text); } catch (e) { /* yksityinen tila */ }
}
function renderLauseDir() {
  const d = lauseDir(), fi = lauseUiOk();
  lausePrevShow();
  $("lause-dir").hidden = !fi;
  if (d !== "sme" && $("lause-go-row")) $("lause-go-row").hidden = true;
  for (const b of $("lause-dir").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.dir === d));
  $("lause-hint").textContent = t(d === "fi" ? "lauseHint" : "lauseHintSme");
  $("lause-input").placeholder = t(d === "fi" ? "lausePlaceholder" : "lausePlaceholderSme");
  $("lause-input").lang = d === "fi" ? (settings.uiLang === "nb" ? "nb" : settings.uiLang === "en" ? "en" : "fi") : "se";
  lauseSwitchNote();
  $("lause-fi").hidden = d !== "fi";
  $("lause-smeui").hidden = d === "fi";
}
// Saame -> käyttöliittymän kieli: lausenäkymän osat (sirut, käännös, sanan valikko) lainataan tälle välilehdelle
// Saame -> X: käännös ja sen kesto; jos pitkä teksti vei yli 1,2 s, laite on hidas ja pitkät tekstit käännetään napautuksella
const LAUSE_SLOW_LEN = 120;
// Nopeus opitaan lyhyistäkin lauseista (ms/sana, suurin nähty), joten ensimmäinen pitkä liitetty teksti ei jumita
let lauseSmeSlow = false, lauseSmeRate = 0;
const lauseWords = (v) => (v.match(/\p{L}+/gu) || []).length;
// Uudet sanat (ei vielä sanakirjan välimuistissa): vain niiden haku on hidas, joten nopeus mitataan ja arvioidaan niillä
const lauseNewWords = (v) => { const c = typeof OCR_SAMI_CACHE !== "undefined" ? OCR_SAMI_CACHE : null; return [...new Set((v.match(/\p{L}+/gu) || []).map((w) => w.toLowerCase()))].filter((w) => !c || !c.has(ocrSamiKey(w))).length; };
// Käännös ilman jumitusta (käyttäjä 10.12.: "avautuu heti ja näyttää käännöksen latausmerkin, joka voidaan perua"):
// näkymä piirretään ensin, raskas käännös ajetaan vasta seuraavassa kehyksessä; sillä välin pyörivä merkki ja Peruuta.
// Edellinen käännös näkyy himmeänä välimuistista (localStorage), kunnes uusi on valmis.
let lauseJob = 0, lauseJobTimer = null, lauseJobRaf = 0, lauseJobFallback = null;
function lauseBusy(on) {
  if ($("lause-busy")) { $("lause-busy").hidden = !on; lauseProgress(0, 0); }
  $("lause-view").classList.toggle("lause-stale", !!on);
  clearInterval(lauseDog); lauseDog = 0;
  if (on) lauseDog = setInterval(lauseWatch, 3000);
}
// Vahtikoira (yötesti 12.12.: 2 000 merkin käännös jäi kolmesti 15 %:iin Peruuta -> Käännä -kohdan jälkeen, ja seuraavat
// käännökset jäivät tyhjiksi; syy auki): jos edistyminen ei muutu 15 sekuntiin näytön ollessa näkyvissä, käännös
// keskeytetään, yhteinen kyselymuisti nollataan ja näytetään Käännä-painike uutta yritystä varten. Piilossa oloaikaa
// ei lasketa (selain voi pysäyttää ajastimet taustalla).
const LAUSE_STALL_MS = 15000;
let lauseDog = 0, lauseTick = 0;
document.addEventListener("visibilitychange", () => { if (!document.hidden) lauseTick = performance.now(); });
function lauseWatch() {
  const b = $("lause-busy");
  if (!b || b.hidden) { clearInterval(lauseDog); lauseDog = 0; return; }
  if (document.hidden) { lauseTick = performance.now(); return; }
  if (performance.now() - lauseTick < LAUSE_STALL_MS) return;
  lauseCancel(true);
  if (lauseMemo && queryMemo === lauseMemo) queryMemo = null;
  lauseMemo = null; lause.smeText = null;
  if ($("lause-input").value.trim()) { $("lause-go-row").querySelector("span").textContent = t("lauseStalled"); $("lause-go-row").hidden = false; lause.goText = $("lause-input").value; }
}
function lauseLater(fn, delay = 0) {
  const id = ++lauseJob;
  clearTimeout(lauseJobTimer); clearTimeout(lauseJobFallback); cancelAnimationFrame(lauseJobRaf);
  $("lause-go-row").hidden = true;
  lause.goStale = false;
  lauseBusy(true);
  lauseTick = performance.now();
  const run = () => {
    if (id !== lauseJob) return;
    let r = null;
    const done = () => { if (id === lauseJob) { lauseBusy(false); if (lause.goStale) $("lause-view").classList.add("lause-stale"); lauseCacheSave(); } };  // goStale: hidas laite jätti pitkän tekstin napautuksen varaan, vanha tulos himmeänä (testi 17.12., Z13)
    try { r = fn(id); } finally { if (!(r && typeof r.then === "function")) done(); }
    if (r && typeof r.then === "function") r.then(done, done);
  };
  // Kaksi kehystä: merkki ehtii näkyä ennen kuin käännös varaa säikeen. Piilossa olevassa ikkunassa kehyksiä ei tule
  // (requestAnimationFrame pysähtyy), joten varalla ajastin
  let started = false;
  const go = () => { if (started || id !== lauseJob) return; started = true; clearTimeout(lauseJobFallback); lauseJobTimer = setTimeout(run, delay); };
  lauseJobRaf = requestAnimationFrame(() => { lauseJobRaf = requestAnimationFrame(go); });
  lauseJobFallback = setTimeout(go, 150);
}
function lauseCancel(silent) {
  const busy = !silent && $("lause-busy") && !$("lause-busy").hidden;
  lauseJob++; clearTimeout(lauseJobTimer); clearTimeout(lauseJobFallback); cancelAnimationFrame(lauseJobRaf);
  lauseBusy(false);
  // Peruttu: välimuistista näytetty edellinen käännös jää himmeäksi (sen sirut eivät ole käännöksen sanoja), Käännä-painike
  if (busy && $("lause-input").value.trim()) { $("lause-view").classList.add("lause-stale"); $("lause-go-row").querySelector("span").textContent = t("lauseCancelled"); $("lause-go-row").hidden = false; lause.goText = $("lause-input").value; }
}
// Edellinen valmis käännös (suunta, kieli, teksti ja näkymän HTML) näytetään heti avattaessa
const LAUSE_ENGINE = 8;  // kasvata, kun käännössäännöt muuttuvat: tallennettu vanha käännös ei saa jäädä näkyviin
const lauseCacheKey = (dir, text) => `${LAUSE_ENGINE}\u0000${dir}\u0000${settings.uiLang}\u0000${settings.lang}\u0000${text}`;
function lauseCacheSave() {
  const dir = lauseDir(), text = $("lause-input").value;
  if (!text.trim()) return;
  const html = dir === "sme" ? { b: $("sent-body").innerHTML } : { s: $("lause-sme").textContent, c: $("lause-chips").innerHTML, r: $("lause-result").hidden };
  if (JSON.stringify(html).length > 80000) return;
  try { localStorage.setItem("satni-lause-cache", JSON.stringify({ k: lauseCacheKey(dir, text), ...html })); } catch (e) { /* täynnä tai yksityinen tila */ }
}
function lauseCacheShow(dir, text) {
  let c = null; try { c = JSON.parse(localStorage.getItem("satni-lause-cache") || "null"); } catch (e) { /* ei välimuistia */ }
  if (!c || c.k !== lauseCacheKey(dir, text)) return false;
  if (dir === "sme") {
    const host = $("lause-smeui");
    if ($("sent-body").parentElement !== host) { if (!$("sent-view").hidden) $("sent-view").hidden = true; host.append($("sent-body"), $("sent-sheet")); }
    $("sent-body").innerHTML = c.b || "";
  } else { $("lause-sme").textContent = c.s || ""; $("lause-chips").innerHTML = c.c || ""; $("lause-result").hidden = !!c.r; }
  return true;
}
function lauseSmeGo(id) {
  const v = $("lause-input").value, t0 = performance.now();
  lause.goText = null;
  $("lause-go-row").hidden = true;
  const after = () => {
    const ms = performance.now() - t0;
    if (v.length > LAUSE_SLOW_LEN) lauseSmeSlow = ms > 1200;
    try { localStorage.setItem(lauseKey("sme"), v); } catch (e) { /* yksityinen tila */ }
    if (id === lauseJob) lauseSwitchNote();  // korvattu tai peruttu käännös ei arvaa uuden tekstin kieltä
  };
  const p = lauseSmeChunked(id);
  if (p) return p.then(after);
  after();
}
// Pitkä saamenkielinen teksti osissa (käyttäjä 11.12.: 2 000 merkkiä jumitti hitaan puhelimen 40–97 s eikä Peruuta
// toiminut): sanat haetaan noin 8 sanan osissa, ja jokaisen osan välissä selain ehtii piirtää edistymisen ja käsitellä
// Peruuta-napautuksen. Kyselyt jäävät yhteiseen muistiin (queryMemo), joten lopullinen koko tekstin käännös on lähes
// välitön (771 merkkiä: 377 ms -> 11 ms) ja täsmälleen sama kuin kerralla käännetty.
const LAUSE_CHUNK_WORDS = 8;
// Virkkeen esilämmitys (käyttäjä 17.12.: 20 sanan virke jumitti puhelimen 1,2–2,1 s; ajasta 85–90 % on sanakirjakyselyjä):
// virke käännetään ensin 3 sanan ikkunoina, joiden välissä selain ehtii piirtää, ja kyselyt jäävät queryMemoon. Koko
// virkkeen käännös on sen jälkeen lähes välitön ja täsmälleen sama kuin kerralla käännetty (pisin jumi noin 10× lyhyempi).
const LAUSE_WARM_WORDS = 3, LAUSE_WARM_MIN = 7;
// Lyhyt lause (2–6 sanaa; käyttäjä 25.12.: "Mii leat nuorat go sii." jumitti Nothingin 1,8 s): sanat yksitellen, ja sama
// muisti myös kielen arvaukselle (lauseSwitchNote), joka kääntää lauseen toiseen kertaan. Ennen 405 kyselyä, joista 100 eri.
const LAUSE_SHORT_WARM = 1;
let lauseMemo = null, lauseMemoJob = 0;
// Virkkeet pitkän tekstin käännökseen: raja vain, kun seuraava sana alkaa isolla eikä piste kuulu järjestyslukuun (24. beaivi)
// tai lyhenteeseen; 260 tekstin vertailu (13.12.): yhdistetty tulos sama kuin yhdellä kertaa käännettynä
function lauseSmeSentences(text) {
  const w = text.split(/\s+/).filter(Boolean), out = []; let cur = [];
  for (let i = 0; i < w.length; i++) {
    cur.push(w[i]);
    const nx = w[i + 1];
    if (nx && /[.!?]$/.test(w[i]) && !/^\d+\.$/.test(w[i]) && !(typeof SME_ABBR !== "undefined" && SME_ABBR[w[i].replace(/[.!?]+$/, "").toLowerCase()]) && /^\p{Lu}/u.test(nx)) { out.push(cur.join(" ")); cur = []; }
  }
  if (cur.length) out.push(cur.join(" "));
  return out;
}
const LAUSE_STEP_LEN = 600;  // tätä pidempi teksti aina paloina, vaikka sanat olisivat muistissa (yötesti 13.12.: 12 s jäätyminen, Peruuta ei toiminut)
function lauseProgress(i, n) {
  lauseTick = performance.now();
  const el = $("lause-busy")?.querySelector("[data-i18n=lauseGoBusy]");
  if (el) el.textContent = n > 1 ? t("lauseGoBusyN", Math.round((100 * i) / n)) : t("lauseGoBusy");
}
function lauseSmeChunked(id) {
  const text = $("lause-input").value;
  const count = lauseWords(text), short = count < LAUSE_WARM_MIN;
  if (id == null || count < 2) { renderLauseSme(); return null; }
  // Kyselymuisti: peruttu osittainen käännös jättää muistinsa seuraavalle (Peruuta -> Käännä jatkaa siitä), ja muistin
  // tyhjentää vain viimeisin sen omistava käännös (ennen peruttu käännös tyhjensi uuden käännöksen muistin kesken)
  if (text !== lause.smeText) { lause.smeText = text; lause.smeChoice = {}; }
  const parts = lauseSmeSentences(text), own = !queryMemo || queryMemo === lauseMemo, caps = !/\p{Ll}/u.test(text), built = [];
  let x = 20;
  if (!queryMemo) queryMemo = new Map();
  if (own) { lauseMemo = queryMemo; lauseMemoJob = id; }
  // Tehtävät: jokaiselle virkkeelle ensin 3 sanan esilämmitysikkunat (tulos hylätään), sitten koko virke
  const tasks = [];
  for (const part of parts) {
    const w = part.split(/\s+/).filter(Boolean);
    if (short) for (let k = 0; k < w.length; k += LAUSE_SHORT_WARM) tasks.push({ warm: w.slice(k, k + LAUSE_SHORT_WARM).join(" ") });
    else if (w.length >= LAUSE_WARM_MIN) for (let k = 0; k < w.length; k += LAUSE_WARM_WORDS) tasks.push({ warm: w.slice(k, k + LAUSE_WARM_WORDS).join(" ") });
    tasks.push({ part });
  }
  let i = 0, spent = 0;
  const fresh = short ? lauseNewWords(text) : 0, progress = () => lauseProgress(short ? 0 : i, short ? 0 : tasks.length);
  const end = () => { if (own && lauseMemoJob === id) { if (queryMemo === lauseMemo) queryMemo = null; lauseMemo = null; } };
  return new Promise((resolve) => {
    const step = () => {
      if (id !== lauseJob || $("lause-input").value !== text) { end(); resolve(); return; }  // peruttu tai teksti muuttui
      const t0 = performance.now();
      try {
        do {
          const tk = tasks[i++];
          if (tk.warm != null) { try { lauseSmeBuild(tk.warm, {}, 20, caps); } catch (e) { /* vain esilämmitys */ } continue; }
          const r = lauseSmeBuild(tk.part, lause.smeChoice, x, caps); built.push(r); x = r.x;
        } while (i < tasks.length && performance.now() - t0 < 50);
      } catch (e) { i = tasks.length; built.length = 0; }  // virhe: lopullinen käännös yhtenä palana, kuten ennen
      progress();
      if (i < tasks.length) { spent += performance.now() - t0; setTimeout(step, 0); return; }
      let ok = false;
      try { renderLauseSmeNow(built.length === parts.length ? lauseSmeMerge(built, lause.smeChoice) : null); ok = true; } finally { if (!ok) { end(); resolve(); } }
      spent += performance.now() - t0;
      if (fresh >= 3) lauseSmeRate = Math.max(lauseSmeRate, spent / fresh);  // laitteen nopeus opitaan myös lyhyistä
      // Kielen arvaus omana palanaan, tulos jo näkyvissä; muisti vielä voimassa, joten saamen haut eivät toistu
      setTimeout(() => { try { if (id === lauseJob && $("lause-input").value === text) lauseSwitchNote(); } finally { end(); resolve(); } }, 0);
    };
    progress();
    setTimeout(step, 0);
  });
}
function renderLauseSme() {  // aina ajastettuna: laitteen nopeus opitaan jokaisesta käännöksestä
  const t0 = performance.now(), v = $("lause-input").value, n = lauseNewWords(v);
  renderLauseSmeNow();
  if (n >= 3) lauseSmeRate = Math.max(lauseSmeRate, (performance.now() - t0) / n);
}
// Käännöksen kieli mukana: kielen vaihdon jälkeen sama teksti käännetään uudelleen (yötesti 25.12.: suomenkielinen tulos jäi norjaan)
const lauseSmeLangKey = () => settings.uiLang + "/" + settings.lang;
const lauseSmeSame = (v) => v === lause.smeText && (!v.trim() || lause.smeLang === lauseSmeLangKey());
function renderLauseSmeNow(pre = null) {
  lauseLimitNote();
  const text = $("lause-input").value;
  $("lause-clear").hidden = !text;
  lauseGrow();
  const host = $("lause-smeui");
  if ($("sent-body").parentElement !== host) {
    if (!$("sent-view").hidden) $("sent-view").hidden = true;  // kuvan lausenäkymä ei voi olla yhtä aikaa auki
    host.append($("sent-body"), $("sent-sheet"));
  }
  if (text !== lause.smeText) { lause.smeText = text; lause.smeChoice = {}; }
  lause.smeLang = lauseSmeLangKey();
  if (!text.trim()) { if (sent?.lause) sent = null; $("sent-body").innerHTML = ""; $("sent-sheet").hidden = true; return; }
  const { ctx, toks } = pre || lauseSmeBuild(text, lause.smeChoice);
  sent = { toks, sheet: null, rIndex: 0, lause: ctx };
  lause.smeKey = lauseCacheKey("sme", text);
  renderSentView();
}
// Sanan valikosta sanakirjaan; takaisin-ele palaa lauseeseen
function lauseToDictionary(q) {
  if (!q) return;
  $("lause-view").hidden = true;
  $("search").value = q;
  search(q);
  lauseReturnHash = location.hash;
}
function lauseRender() {
  lauseLimitNote(); renderLauseDir();
  if (lauseDir() !== "sme") return renderLause();
  // Paluu sanakortista tai kielen vaihto: valmis saamenkielinen käännös näytetään sellaisenaan, muuten käännös piirron jälkeen
  const text = $("lause-input").value;
  if (sent?.lause && text.trim() && lause.smeKey === lauseCacheKey("sme", text)) {
    const host = $("lause-smeui");
    if ($("sent-body").parentElement !== host) { if (!$("sent-view").hidden) $("sent-view").hidden = true; host.append($("sent-body"), $("sent-sheet")); }
    renderSentView(); return;
  }
  if (!text.trim()) return renderLauseSme();
  lauseCacheShow("sme", text);
  lauseLater((id) => lauseSmeChunked(id));
}

// Välimuisti: lause luetaan uudelleen jokaisen näppäilyn jälkeen, ja haut ovat lähes koko ajan (2026-11-10 profiloitu:
// 94 % ajasta SQL-kyselyissä). Sama sana haetaan vain kerran; palautetaan kopio, koska tulkintoja järjestetään ja täydennetään.
const lauseCache = new Map();
function lauseCached(key, fn) {
  if (!lauseCache.has(key)) {
    if (lauseCache.size > 5000) lauseCache.clear();
    lauseCache.set(key, fn());
  }
  return [...lauseCache.get(key)];
}
const lauseFinForms = (w) => lauseCached("f\u0000" + w, () => translationFormsOf(w, "fin"));

// Tuntematon suomen yhdyssana osista (keskustelutyökalu = digaštallanreaidu): kumpikin osa substantiivi, jonka pääkäännös
// tunnetaan, ja saamen alkuosan muoto varma (smeCompound, lauseet-nb.js; sama sääntö norjassa ja englannissa, 25.12.)
const LAUSE_CMP = new Map();
function lauseCompound(word) {
  if (typeof smeCompound !== "function" || !/^\p{Ll}{7,}$/u.test(word)) return null;
  const main = (b) => lauseCandidates(b, "N").filter((c) => c.pos === "N" && c.at === 0);
  for (let k = 3; k <= word.length - 4; k++) {
    const an = lauseFinForms(word.slice(k)).filter((a) => a.pos === "N" && a.cell && main(a.base).length);
    if (!an.length) continue;
    const pre = word.slice(0, k), g = lauseFinForms(pre).find((a) => a.pos === "N" && a.cell === "Sg+Gen"), A = main(pre).length ? main(pre) : g ? main(g.base) : [];
    if (!A.length) continue;
    const out = an.map((a) => { const s = smeCompound(A, main(a.base)); if (!s) return null; const base = pre + a.base; LAUSE_CMP.set(base, { at: 0, nr: 0, freq: 0, ...s.c, ...(s.mod ? { cmpMod: s.mod } : {}) }); return { ...a, base }; }).filter(Boolean);
    if (out.length) return out.sort((a, b) => a.cell.startsWith("Pl") - b.cell.startsWith("Pl"));
  }
  return null;
}
function lauseCandidates(base, pos, exactOnly = false) {
  if (LAUSE_CMP.has(base)) return [{ ...LAUSE_CMP.get(base) }];
  return lauseCached(`c\u0000${base}\u0000${pos}\u0000${exactOnly}`, () => lauseCandidatesUncached(base, pos, exactOnly));
}
function lauseCandidatesUncached(base, pos, exactOnly) {
  // Saamen sanat, joiden suomennos on base; sama sanaluokka ensin, sitten yleisin (korpusfrekvenssi)
  // Käännöslista on haussa yhtenä tekstinä ("mihin kellonaikaan, monelta, moneltako"): sana voi olla missä kohtaa
  // listaa tahansa, kuten hakukentässä
  const f = fold(base);
  // at = 0: käännös on tämä sana tai alkaa sillä (pääkäännös), 1: sana on listassa myöhemmin (galgat "täytyä, saada")
  // fin_items (export_web_data.py) on sama lista sanoittain indeksoituna; vanhassa aineistossa LIKE-haku
  let rows;
  try {
    rows = all(`SELECT d.id, d.sme_lemma, d.pos, d.subtype, d.freq, d.human, d.sem, MIN(CASE WHEN i.nr = -1 THEN 10 ELSE COALESCE(i.nr, 9) END) AS nr, MIN(i.first) AS at
      FROM fin_items i JOIN dictionary d ON d.id = i.word_id WHERE i.item = ? GROUP BY d.id`, [f]);
  } catch (e) {
    rows = all(`SELECT DISTINCT d.id, d.sme_lemma, d.pos, d.subtype, d.freq, d.human, d.sem, MIN(CASE WHEN t.nr = -1 THEN 10 ELSE COALESCE(t.nr, 9) END) AS nr,
      MIN(CASE WHEN t.fold = ? OR t.fold LIKE ? ESCAPE '\\' THEN 0 ELSE 1 END) AS at FROM trans_search t
      JOIN dictionary d ON d.id = t.word_id WHERE t.lang = 'fin'
      AND (t.fold = ? OR t.fold LIKE ? ESCAPE '\\' OR t.fold LIKE ? ESCAPE '\\' OR t.fold LIKE ? ESCAPE '\\') GROUP BY d.id`,
      [f, `${likeEsc(f)}, %`, f, `${likeEsc(f)}, %`, `%, ${likeEsc(f)}`, `%, ${likeEsc(f)}, %`]);
  }
  if (base === "juo") return [];  // juo = juoda, lasta = lapsi (ei jo = ammal eikä lasta = stielku; B170-064)
  rows = rows.filter((r) => !exactOnly || r.at === 0);
  const want = LAUSE_POS[pos] || null;
  // Pienellä kirjoitettu sana ei saa isolla alkavaa saamen sanaa (kanssa ≠ Máhtiin), jos muitakin on
  const lower = !/^\p{Lu}/u.test(base) && rows.some((r) => !/^\p{Lu}/u.test(r.sme_lemma));
  if (base === "pussi") rows.forEach((r) => { if (r.sme_lemma === "seahkka") { r.freq = 1e6; r.at = 0; } });  // muovipussi = plástaseahkka; busse on teksteissä lähes aina bussi (käyttäjä 25.12.)
  if (base === "lentomatka") rows.forEach((r) => { if (r.sme_lemma === "girdimátki") { r.freq = 1e6; r.at = 0; } });  // teksteissä girdimátki, ei girdinmátki
  return rows
    .filter((r) => !lower || !/^\p{Lu}/u.test(r.sme_lemma))
    .filter((r) => !r.sme_lemma.includes(" ") || rows.length === 1)
    // Saamen sidosmuoto (oarje-, badje-) ei ole lauseen sana, jos muita on (kieliajo 2026-11-28: Orun oarje- viesus)
    .filter((r, _, all) => !/^-|-$/.test(r.sme_lemma) || all.every((x) => /^-|-$/.test(x.sme_lemma)))
    .sort((a, b) => ((want && !want.includes(a.pos)) - (want && !want.includes(b.pos))) || (a.at - b.at)
      || ((b.freq || 0) - (a.freq || 0)) || (a.nr - b.nr))
    .slice(0, 6);
}

// Suomen sanan tulkinnat: [{ base, cell, pos }] (saisinko -> saada Cond+Sg1 + -ko)
// Omistusliite (vain muuten tuntemattomalle sanalle): liite pois ja loppu taivutustaulukosta. talossani -> talossa,
// taloni -> talo tai talon (genetiivin n katoaa), talooni -> taloon, talossaan -> talossa (3. persoonan -Vn).
// Tarkistettu GiellaLT lang-fin -analysaattoria vastaan 2026-11-10: oikea perusmuoto ja sija 79/80.
// known = sana on muuten tunnettu taivutusmuoto (haku: kirjasi = kirjata ja kirja + -si; yötesti 30.11.): silloin
// ei 3. persoonan -Vn-tulkintaa (taloon on illatiivi, ei "talonsa").
function lausePxAnalyses(word, known = false) {
  const out = [], tries = [];
  let px = null;
  for (const [suf, per] of LAUSE_PX) {
    if (word.endsWith(suf) && word.length > suf.length + 2) tries.push([word.slice(0, -suf.length), per], [word.slice(0, -suf.length) + "n", per]);
  }
  const m = !known && word.match(/^(.*([aeiouyäö]))\2n$/u);
  if (m && word.length > 4) tries.push([m[1], "3"]);
  for (const [st, per] of tries) {
    // koiraani = koira + -ni, ei koiras (genetiivi koiraan)
    const a = lauseFinForms(st).filter((x) => ["N", "A", "Num"].includes(x.pos) && !(x.base === "koiras" && lauseFinForms(st).some((y) => y.base === "koira")));
    if (a.length && (!px || px === per)) { out.push(...a.filter((x) => !out.some((y) => y.base === x.base && y.cell === x.cell))); px = per; }
  }
  // silmälasini = silmälasit (vain monikko); vanhempani, käteni: vahva vartalo on essiivissä (vanhempana, kätenä)
  if (!px && !known) for (const [st, per] of tries) {
    if (lauseFinPlOnly(st + "t")) { out.push({ base: st + "t", cell: "Sg+Nom", pos: "N" }); px = per; break; }
    const e = [...lauseFinForms(st + "na"), ...lauseFinForms(st + "nä")].find((x) => x.pos === "N" && x.cell === "Sg+Ess");
    if (e) { out.push({ base: e.base, cell: "Sg+Nom", pos: "N" }, { base: e.base, cell: "Sg+Gen", pos: "N" }); px = per; break; }
  }
  if (!px) return null;
  // vanhempiani = vanhempi (substantiivi), ei vanha
  if (!known && out.some((x) => x.pos === "N" && x.base === "vanhempi")) out.splice(0, out.length, ...out.filter((x) => x.pos === "N"));
  // Omistusliitteinen yksikön nominatiivi näyttää genetiiviltä (kaari -> kaareni = kaaren + -ni): genetiiville myös
  // nominatiivitulkinta ensin; finiittiverbin jälkeen objektisääntö vaihtaa sen takaisin genetiiviksi (lauseParse)
  for (const g of out.filter((x) => x.cell === "Sg+Gen")) {
    if (!out.some((y) => y.base === g.base && y.cell === "Sg+Nom")) out.unshift({ base: g.base, cell: "Sg+Nom", pos: g.pos });
  }
  // hääni = häät (vain monikko), ei häkä
  if (!known) for (const [st, per] of tries) if (per === px && lauseFinPlOnly(st + "t") && !out.some((y) => y.base === st + "t")) out.unshift({ base: st + "t", cell: "Sg+Nom", pos: "N" });
  return { analyses: out, px };
}

function lauseAnalyses(word, raw = word) {
  let clitic = null, stem = word;
  let out = word === "hääsi" ? [] : lauseFinForms(word);  // hääsi = häät + -si
  // Erisnimet ovat taulukoissa isolla alkukirjaimella (Inariin = Inari, Sg+Ill): kirjoitettu muoto, sitten iso
  // alkukirjain myös pienellä kirjoitetulle (karigasniemellä = Karigasniemi)
  for (const alt of [raw, word.charAt(0).toUpperCase() + word.slice(1)]) {
    if (out.length || alt === word) continue;
    out = lauseFinForms(alt);
    if (out.length) stem = alt;
  }
  if (!out.length) {
    for (const [c] of LAUSE_CLITICS) {
      if (word.endsWith(c) && word.length >= c.length + 2) {  // myös lyhyt vartalo: onko = on + -ko
        const st = word.slice(0, -c.length);
        // Persoonapronominin perusmuoto ei ole taivutustaulukoissa (minäkin = minä + -kin = munnai)
        const a = LAUSE_PRONOUN[st] ? [{ base: st, cell: "Nom", pos: "Pron" }] : lauseFinForms(st);
        if (a.length) { out = a; clitic = c; stem = st; break; }
      }
    }
  }
  // Omistusliite (vain muuten tuntemattomalle sanalle): liite pois ja loppu taivutustaulukosta. talossani -> talossa,
  // taloni -> talo tai talon (genetiivin n katoaa), talooni -> taloon, talossaan -> talossa (3. persoonan -Vn).
  // Tarkistettu GiellaLT lang-fin -analysaattoria vastaan 2026-11-10: oikea perusmuoto ja sija 79/80.
  let px = null;
  if (!out.length && !clitic) {
    const r = lausePxAnalyses(word);
    if (r) { out = r.analyses; px = r.px; stem = out[0].base; }
  }
  // Muodot, joita taivutustaulukossa ei ole (partisiippien sijamuodot, 2. infinitiivi, -minen): johdetaan taulukon
  // muodosta (lauseDerived). Passiivin kieltomuoto (ei makseta, ei tehdä) myös tunnetulle sanalle, viimeiseksi.
  if (!out.length && !clitic && !px) out = lauseDerived(word);
  if (/[aä]$/.test(word)) {
    for (const a of lauseFinForms(word + word.slice(-1) + "n")) {
      if (a.cell === "Pss+Prs" && a.pos === "V") out.push({ base: a.base, cell: "Pss+ConNeg", pos: "V" });
    }
  }
  return { analyses: out, clitic, stem, px };
}

// Taivutustaulukon ulkopuoliset verbimuodot. Jokainen sääntö johtaa sanasta taulukon muodon (tehneet -> tehnyt,
// tehdessään -> tehdä, tekemisestä -> tekemään, olevan -> oleva) ja hyväksyy tulkinnan vain, jos se muoto löytyy
// saman verbin taulukosta. Säännöt tarkistettu GiellaLT lang-fin -generaattoria vastaan 2026-11-25.
const LAUSE_CASE_ENDINGS = { __proto__: null,
  // [luku+sija, pääte takavokaalisena]; etuvokaalinen muoto vaihtaa a -> ä, o -> ö, u -> y
  prfprc: [["Sg+Gen", "een"], ["Sg+Par", "utta"], ["Sg+Ine", "eessa"], ["Sg+Ela", "eesta"], ["Sg+Ill", "eeseen"],
    ["Sg+Ade", "eella"], ["Sg+Abl", "eelta"], ["Sg+All", "eelle"], ["Sg+Ess", "eena"], ["Sg+Tra", "eeksi"],
    ["Pl+Nom", "eet"], ["Pl+Gen", "eiden"], ["Pl+Par", "eita"], ["Pl+Ine", "eissa"], ["Pl+Ela", "eista"], ["Pl+Ill", "eisiin"],
    ["Pl+Ill", "eihin"], ["Pl+Gen", "eitten"], ["Pl+Ade", "eilla"], ["Pl+Abl", "eilta"], ["Pl+All", "eille"], ["Pl+Ess", "eina"], ["Pl+Tra", "eiksi"]],
  prsprc: [["Sg+Gen", "an"], ["Sg+Par", "aa"], ["Sg+Ine", "assa"], ["Sg+Ela", "asta"], ["Sg+Ill", "aan"], ["Sg+Ade", "alla"],
    ["Sg+Abl", "alta"], ["Sg+All", "alle"], ["Sg+Ess", "ana"], ["Sg+Tra", "aksi"], ["Pl+Nom", "at"], ["Pl+Gen", "ien"],
    ["Pl+Par", "ia"], ["Pl+Ine", "issa"], ["Pl+Ela", "ista"], ["Pl+Ill", "iin"], ["Pl+Ade", "illa"], ["Pl+Abl", "ilta"],
    ["Pl+All", "ille"], ["Pl+Ess", "ina"], ["Pl+Tra", "iksi"]],
  minen: [["Sg+Nom", "inen"], ["Sg+Gen", "isen"], ["Sg+Par", "ista"], ["Sg+Ine", "isessa"], ["Sg+Ela", "isesta"], ["Sg+Ill", "iseen"],
    ["Sg+Ade", "isella"], ["Sg+Abl", "iselta"], ["Sg+All", "iselle"], ["Sg+Ess", "isena"], ["Sg+Tra", "iseksi"],
    ["Pl+Nom", "iset"], ["Pl+Gen", "isten"], ["Pl+Par", "isia"], ["Pl+Ine", "isissa"], ["Pl+Ela", "isista"], ["Pl+Ill", "isiin"],
    ["Pl+Ade", "isilla"], ["Pl+Abl", "isilta"], ["Pl+All", "isille"], ["Pl+Ess", "isina"], ["Pl+Tra", "isiksi"]],
};
const lauseFront = (s) => s.replace(/a/g, "ä").replace(/o/g, "ö").replace(/u/g, "y");
// 2. infinitiivin inessiivin omistusliite (tehdessäni, tehdessään) ja sen persoona
const LAUSE_INFE_PX = [["ni", "Sg1"], ["si", "Sg2"], ["mme", "Pl1"], ["nne", "Pl2"], ["nsa", "3"], ["nsä", "3"], ["an", "3"], ["än", "3"], ["", null]];
function lauseDerived(word) {
  const out = [], seen = new Set();
  const add = (base, cell, extra = {}) => {
    if (!seen.has(base + cell)) { seen.add(base + cell); out.push({ base, cell, pos: "V", derived: true, ...extra }); }
  };
  const verbCell = (form, cell) => lauseFinForms(form).filter((a) => a.pos === "V" && a.cell === cell);
  for (const [family, srcCell, srcEnd] of [["prfprc", "PrfPrc", ["ut", "yt"]], ["prsprc", "PrsPrc", ["a", "ä"]], ["minen", "InfMa+Ill", ["aan", "ään"]]]) {
    for (const [cell, back] of LAUSE_CASE_ENDINGS[family]) {
      for (const [end, src] of [[back, srcEnd[0]], [lauseFront(back), srcEnd[1]]]) {
        if (!word.endsWith(end) || word.length < end.length + 3) continue;
        const stem = word.slice(0, -end.length);
        // Partisiipin vartalo: tehn-, tull-, noss- (PrfPrc), tekev- (PrsPrc), tekem- (-minen)
        // -minen vain yksikössä: monikko on usein vakiintunut sana (naimisissa)
        if (family === "prfprc" && !/[nlrs]$/.test(stem) || family === "prsprc" && !/v$/.test(stem)
          || family === "minen" && (!/m$/.test(stem) || cell.startsWith("Pl"))) continue;
        for (const a of verbCell(stem + src, srcCell)) {
          add(a.base, family === "prfprc" ? `PrfPrc+${cell}` : family === "prsprc" ? `PrsPrc+${cell}` : `Minen+${cell}`);
        }
      }
    }
  }
  // 2. infinitiivin inessiivi: tehdessä(än) <- tehdä, lukiessa <- lukea, lähtiessäni <- lähteä
  for (const [suf, per] of LAUSE_INFE_PX) {
    const m = word.match(new RegExp(`^(.+)ess([aä])${suf}$`));
    if (!m || (suf === "an" && m[2] !== "a") || (suf === "än" && m[2] !== "ä")) continue;
    const st = m[1], v = m[2];
    for (const inf of [st + v, ...(st.endsWith("i") ? [st.slice(0, -1) + "e" + v] : [])]) {
      for (const a of verbCell(inf, "Inf")) add(a.base, "InfE+Ine", per ? { vpx: per } : {});
    }
  }
  return out;
}

function lauseSuggestions(word) {
  // Lähimmät suomen sanamuodot (sama alku, enintään kaksi merkkiä eri): voilevän -> voileivän
  const dist = (a, b) => {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
    return d[a.length][b.length];
  };
  const found = new Map();
  for (const r of all("SELECT word, forms FROM fin_forms WHERE word >= ? AND word < ?", [word.slice(0, 2), word.slice(0, 2) + "￿"])) {
    for (const cell of r.forms.split(";")) {
      for (const v of (cell.split("=")[1] || "").split("/")) {
        const dd = Math.abs(v.length - word.length) <= 2 ? dist(word, v) : 9;
        if (dd <= 2 && (!found.has(v) || found.get(v) > dd)) found.set(v, dd);
      }
    }
  }
  return [...found].sort((a, b) => a[1] - b[1]).slice(0, 5).map(([v]) => v);
}

// Lause sanoiksi ja välimerkeiksi; jokaiselle sanalle tulkinta ja saamen ehdokkaat
// Useampi virke: jokainen käännetään erikseen, jotta virke kääntyy samoin yksin ja muiden joukossa (testaus B170-015,
// 25.12.: "Minulla on koira. Sulje ovi." antoi Ruohtu uksa; monet säännöt katsovat tekstin alkua, loppua tai ?-merkkiä).
// Raja: . ! ? … ja sen jälkeen iso alkukirjain tai numero; ei lyhenteen eikä yksittäisen kirjaimen jälkeen.
const LAUSE_ABBR = /(?<![\p{L}.'’])(?:\p{L}|mr|mrs|ms|dr|prof|st|sr|jr|no|nr|nro|vs|etc|ca|kl|klo|tlf|puh|esim|ks|vrt|mm|ym|yms|jne|eli|synt|os|s|f\.eks|bl\.a|osv|dvs|evt|inkl|ekskl|ang|e\.g|i\.e)\.$/iu;
function lauseSplit(text) {
  const s = String(text || ""), out = []; let a = 0;
  for (const m of s.matchAll(/(?:[.!?]+|…)["”»’')\]]*\s+(?=["“”«»‘'(\[–-]*\s?[\p{Lu}\d])/gu)) {
    const head = s.slice(a, m.index + 1);
    if (!/\p{L}|\d/u.test(head) || (m[0].trim() === "." && LAUSE_ABBR.test(head))) continue;
    // Päiväys: 12. Päivä, 5. Mai
    if (/(?<!\d)\d{1,2}\.$/.test(head) && /^(?:päiv|(?:tammi|helmi|maalis|huhti|touko|kesä|heinä|elo|syys|loka|marras|joulu)kuu|(?:januar|februar|mars|april|mai|juni|juli|august|september|oktober|november|desember|etasje)(?!\p{L}))/iu.test(s.slice(m.index + m[0].length))) continue;
    out.push(s.slice(a, m.index + m[0].length).trim()); a = m.index + m[0].length;
  }
  if (s.slice(a).trim()) out.push(s.slice(a).trim());
  return out;
}
// Norja ja englanti: virkkeet erikseen, sanat (sirut) yhteen; null = yksi virke tai koko teksti on sanaston ilmaus
function lauseEach(text, lang, one) {
  const parts = lauseSplit(text);
  if (parts.length < 2) return null;
  const body = String(text).trim().replace(/[.!?]+$/, "").toLowerCase().replace(/[’]/g, "'");
  if (typeof listPhraseSme === "function" && listPhraseSme(body, lang)) return null;
  const words = [], out = parts.map((p) => { lauseNbLast = []; const r = String(one(p) || ""); words.push(...lauseNbLast); return r; }).filter(Boolean).join(" ");
  lauseNbLast = words;
  return out;
}
// Saamen paikannimi norjan- tai englanninkielisessä lauseessa (B170-016: I live in Kárášjohka = Mun orun Kárášjogas): nimi
// vaihdetaan omaan käännökseensä, jos se palaa samaksi saamen nimeksi. Vain preposition jälkeen; ei henkilönnimiä.
const LAUSE_PLACE_RAW = new Map();  // vaihdettu nimi -> kirjoitettu nimi (sanan siru näyttää kirjoitetun)
function lausePlaces(text, lang) {
  const re = lang === "eng" ? /(?<!\p{L})((?:in|to|from|at|near|through|into|via|around|of) )(\p{Lu}[\p{L}-]+)((?: (?:and|or) \p{Lu}[\p{L}-]+)?)(?![\p{L}-])/gu
    : /(?<!\p{L})((?:i|til|fra|på|ved|nær|gjennom|via|rundt|av|mot) )(\p{Lu}[\p{L}-]+)((?: (?:og|eller) \p{Lu}[\p{L}-]+)?)(?![\p{L}-])/giu;
  const one = (w0) => lauseCached(`pl\u0000${lang}\u0000${w0}`, () => [find(w0)])[0];
  const swap = (w) => { const x = one(w); if (x !== w) LAUSE_PLACE_RAW.set(x, w); return x; };
  const find = (w) => {
    if (!/^\p{Lu}/u.test(w)) return w;
    try {
      const cand = (x) => (lang === "eng" ? enlCandidates(x.toLowerCase(), "N") : nblCandidates(x.toLowerCase(), "N"));
      const rows = all("SELECT id, finnish_translation AS f FROM dictionary WHERE sme_lemma = ? AND subtype = 'Prop'", [w]);
      if (rows.length !== 1 || /nimi/.test(rows[0].f || "") || cand(w).some((c) => c.sme_lemma === w)) return w;
      for (const m of all("SELECT translations AS t FROM meanings WHERE word_id = ? AND lang = ? ORDER BY nr", [rows[0].id, lang]))
        for (const x of splitList(m.t || "")) if (/^\p{Lu}[\p{L}-]+$/u.test(x) && cand(x)[0]?.sme_lemma === w) return x;
    } catch (e) { /* vanha aineisto */ }
    return w;
  };
  return String(text || "").replace(re, (m, p, w, more) => p + swap(w) + more.replace(/\p{Lu}[\p{L}-]+$/u, swap));
}
// Virkkeen omat sanat ja sanan paikka niissä (tokenin sn = virkkeen numero)
function lauseOwnPart(tokens, i) {
  const sn = tokens[i]?.sn;
  if (sn == null) return null;
  let a = i, b = i;
  while (a > 0 && tokens[a - 1].sn === sn) a--;
  while (b < tokens.length - 1 && tokens[b + 1].sn === sn) b++;
  return a === 0 && b === tokens.length - 1 ? null : [tokens.slice(a, b + 1), i - a];
}
function lauseParse(text) {
  { const parts = lauseSplit(cleanQuery(text)); if (parts.length > 1) return parts.flatMap((p, k) => lauseParse(p).map((x) => { x.sn = k; return x; })); }
  const tokens = [];
  // cleanQuery (app.js): NFC, jottei PDF:stä liitetty ä (a + yhdistävä merkki) katkaise sanaa kahtia
  // Lukuväli yhtenä (kello 10–18 = diibmu 10–18, ei "10 – 18"; yötyö 10.12.)
  // ettei jaksa = että ei jaksa (yhteensulautunut kielto)
  text = String(text || "").replace(/(?<!\p{L})((?:ei|en|et|emme|ette|eivät)(?: \p{L}+)?) enempää(?!\p{L}| kuin(?!\p{L}))/giu, "$1 enää")
    .replace(/(?<!\p{L})(m)ihinkä(?= aikaan(?!\p{L}))/giu, "$1ihin").replace(/(?<!\p{L})(m)oneltako(?!\p{L}| \p{L}+lt[aä](?!\p{L}))/giu, "$1illoin")  // Moneltako bussi lähtee = Goas (oli Máŋggasgo; B170-165)
    .replace(/(?<![\p{L}\d])miinus (\p{L}+|\d+) astetta(?!\p{L})/giu, "$1 pakkasastetta").replace(/(?<=(?:\p{L}|\d) )astetta (?:pakkasta|miinusta|nollan alapuolella)(?!\p{L})/giu, "pakkasastetta")  // viisi astetta pakkasta = vihtta buolašgráda (B170-164)
    .replace(/(?<!\p{L})constructor(?!\p{L})/giu, "konstruktori");  // Objectin kenttä sanataulukoissa (testaus 26.12.)
  text = String(text || "").replace(/^(\s*)Näin että(?!\p{L})/u, "$1Näin, että").replace(/(?<!\p{L})(minun|sinun|hänen|meidän|teidän|heidän) jälkee(?:ni|si|nsä|mme|nne)(?!\p{L})/giu, "$1 jälkeen").replace(/(?<!\p{L})((?:kello|klo) )(\d{1,2}(?:[.:]\d{2})?):(?:sta|stä)(?!\p{L})/giu, "$1$2 lähtien").replace(/(?<!\p{L})((?:kello|klo) )(\d{1,2}(?:[.:]\d{2})?):(?:een|ään|aan|iin|hen)(?: asti| saakka)?(?!\p{L})/giu, "$1$2 asti");
  for (const m of cleanQuery(text).replace(/(?<!\p{L})([Kk])lo\.?(?= ?\d)/gu, "$1ello").replace(/(?<!\p{L})(äl(?:ä|kää))kä(?!\p{L})/gu, "ja $1").replace(/(?<!\p{L})(et|emme|ette|eivät)kä(?!\p{L})/gu, "ja $1").replace(/(?<!\p{L})([Ee]ttä?|[Jj]otta?)(en|et|ei|emme|ette|eivät)(?!\p{L})/gu, (m0, a, b) => (/ttä$|tta$/.test(a) ? m0 : `${a}${/^e/i.test(a) ? "ä" : "a"} ${b}`)).matchAll(/\d+(?:[.,:]\d+)*(?:[–-]\d+(?:[.,:]\d+)*)?|[\p{L}-]+|[^\s\p{L}\d]+/gu)) {
    // Paikannimen norjalainen kirjoitusasu suomeksi (Kautokeinoon = Koutokeinoon; sanakirjassa Koutokeino; yötyö 10.12.)
    const raw = m[0].replace(/^([Kk])autokeino(?=\p{Ll}*$)/u, "$1outokeino").replace(/^([Pp])item(pi|m)/u, "$1idem$2");  // pitempi = pidempi
    // Numero sellaisenaan (200, 7,5, 12.30); arvo luvun jälkeisen sanan muotoa varten
    if (/^\d/.test(raw)) { tokens.push({ raw, word: raw, num: true, value: parseFloat(raw.replace(",", ".")), known: true }); continue; }
    if (!/\p{L}/u.test(raw)) { tokens.push({ punct: raw }); continue; }
    // onko sinulla kysyttävää = kysymyksiä (gažaldagat); sulki silmänsä = silmät
    const word = raw.toLowerCase() === "kysyttävää" ? "kysymyksiä" : /^silmä(nsä|ni|si)$/i.test(raw) && /^(sul[jk]|ava)/.test(tokens[tokens.length - 1]?.word || "") ? "silmät"
      // lento, lennon, lentoja = lentomatka (girdimátki; nb flyreise); ei linnun lento
      : /^(lento(a|on|ja|jen|ina|ihin|ni|si|nsa)?|lenno(n|t|lla|lle|lta|ssa|sta|illa|ille|ilta|issa|ista))$/i.test(raw) && !/(lin(nun|tujen)|nuolen|pallon)$/.test(tokens[tokens.length - 1]?.word || "") ? raw.toLowerCase().replace(/^lentoon$/, "lentomatkaan").replace(/^lento(ja|jen|ina|ihin)$/, "lentomatko$1").replace(/^lento(a|ni|si|nsa|)$/, "lentomatka$1").replace(/^lennoi/, "lentomatkoi").replace(/^lenno/, "lentomatka")
      : raw.toLowerCase();
    if (LAUSE_NEG[word]) { tokens.push({ raw, word, neg: word, known: true }); continue; }
    // kanssa: edeltävä sana komitatiivissa (hevosten kanssa = heasttaiguin), itse sana jää pois
    if (word === "kanssa" && tokens.some((x) => !x.punct)) { tokens.push({ raw, word, post: "", withPost: true, known: true }); continue; }
    if (LAUSE_POSTPOS[word] && tokens.some((x) => !x.punct)) { tokens.push({ raw, word, post: LAUSE_POSTPOS[word], known: true }); continue; }
    // Kieltoverbi kysymyksenä: eikö = iigo, etkö = itgo
    const negq = [...LAUSE_CLITICS].find(([c]) => (c === "ko" || c === "kö") && word.endsWith(c) && LAUSE_NEG[word.slice(0, -c.length)]);
    if (negq) { tokens.push({ raw, word, neg: word.slice(0, -negq[0].length), clitic: negq[0], known: true }); continue; }
    // enhän minä mene = inhan mun mana; minä enhän mene = munhan in mana (-han lauseen ensimmäiseen sanaan)
    if (/h[aä]n$/.test(word) && LAUSE_NEG[word.slice(0, -3)]) {
      const pv = tokens[tokens.length - 1], onPron = pv && !pv.punct && !pv.clitic && LAUSE_PRONOUN[pv.word];
      if (onPron) pv.clitic = "hän";
      tokens.push({ raw, word, neg: word.slice(0, -3), clitic: onPron ? null : "hän", known: true }); continue;
    }
    if (word === "ajoissa" && !/(issa|issä)$/.test(tokens[tokens.length - 1]?.word || "")) { tokens.push({ raw, word, post: "áiggil", known: true }); continue; }  // sanakirjan áiggil = ajoissa, i tide (ei árrat = aikaisin)
    if (LAUSE_NEGIMP[word]) { tokens.push({ raw, word, post: LAUSE_NEGIMP[word], negImp: true, known: true }); continue; }
    const prevWord = tokens[tokens.length - 1];
    // menkö, syökö älkää-sanan jälkeen: muoto monikon käskystä (menkää)
    if (prevWord?.negImp && /k[oö]$/.test(word)) {
      const a = lauseFinForms(word.slice(0, -1) + (word.endsWith("ö") ? "ää" : "aa")).find((x) => x.pos === "V" && x.cell === "Imprt+Pl2");
      if (a) { const pk = { base: a.base, cell: "Imprt+Sg2", pos: "V" }; tokens.push({ raw, word, stem: word, clitic: null, px: null, analyses: [pk], pick: pk, known: true, forceTag: "Imprt+ConNeg" }); continue; }
    }
    // älä + käskymuoto: kieltokäskyn muoto (Älä pelkää = Ale bala, ei preesensin "ballá"; yötyö 10.12.)
    // Älä syö tai juo = Ale bora dahje juga: sama kielto jatkuu heti toiseen verbiin
    const orNeg = prevWord?.word === "tai" && tokens[tokens.length - 3]?.word === "älä" && tokens[tokens.length - 2]?.forceTag === "Imprt+ConNeg";
    if ((prevWord?.word === "älä" || orNeg) && !prevWord.punct) {
      const a = lauseFinForms(word).find((x) => x.pos === "V" && x.cell === "Imprt+Sg2");
      if (a) { const pk = { base: a.base, cell: "Imprt+Sg2", pos: "V" }; tokens.push({ raw, word, stem: word, clitic: null, px: null, analyses: [pk], pick: pk, known: true, forceTag: "Imprt+ConNeg" }); continue; }
    }
    // Hän ei syö tai juo = ii bora dahje juga: sama kielto jatkuu toiseen verbiin; syö tai juo = borrá dahje juhká
    if (prevWord?.word === "tai") {
      const v0 = tokens[tokens.length - 2], n0 = tokens[tokens.length - 3];
      const a = v0?.pick?.pos === "V" && !v0.forceTag && word !== v0.word && lauseFinForms(word).find((x) => x.pos === "V" && (n0?.neg ? x.cell === "Imprt+Sg2" : x.cell === v0.pick.cell));
      if (a) { const pk = n0?.neg ? { base: a.base, cell: "Imprt+Sg2", pos: "V" } : { base: a.base, cell: a.cell, pos: "V" }; tokens.push({ raw, word, stem: word, clitic: null, px: null, analyses: [pk], pick: pk, known: true, ...(n0?.neg ? { forceTag: "Ind+Prs+ConNeg" } : {}) }); continue; }
    }
    const pxPost = lausePxPost(word, prevWord);
    if (pxPost) { if (pxPost.pronDrop) { prevWord.post = pxPost.post; prevWord.known = true; tokens.push({ raw, word, post: "", withPost: true, known: true, pxDone: true }); } else tokens.push({ raw, word, post: pxPost.post, known: true }); continue; }
    let { analyses, clitic, stem, px } = lauseAnalyses(word, raw);
    // Genetiivipronomini + sopiva omistusliite: substantiivi, vaikka sana olisi myös verbimuoto
    // (sinun kirjasi = du girji, ei kirjata-verbin "registrerii"; yötyö 10.12.)
    const PXOF = wordMap({ minun: /ni$/, sinun: /si$/, meidän: /mme$/, teidän: /nne$/, hänen: /(ns[aä]|[aeiouyäö]n)$/, heidän: /(ns[aä]|[aeiouyäö]n)$/ });
    if (!px && !clitic && prevWord && !prevWord.punct && PXOF[prevWord.word]?.test(word) && !analyses.some((a) => a.pos === "N")) {
      const r = lausePxAnalyses(word);
      if (r?.analyses?.some((a) => a.pos === "N")) { analyses = r.analyses.filter((a) => a.pos === "N"); px = r.px; stem = analyses[0].base; }
    }
    // Lue kirjasi, Missä kirjasi on? = girjji, girji; verbi (registrerii) vain tekijän jälkeen: hän, Matti, opettaja kirjasi (27.12.)
    if (word === "kirjasi" && !px && !(prevWord && !prevWord.punct && (/^(hän|se|joka|kuka|ja|tämä)$/.test(prevWord.word || "") || prevWord.pick?.pos !== "V" && /^\p{Lu}/u.test(prevWord.raw || "") && tokens.length > 1 || prevWord.pick?.pos === "N" && /Nom$/.test(prevWord.pick.cell || "") || prevWord.name))) {
      const r = lausePxAnalyses(word, true), N = r?.analyses?.filter((a) => a.pos === "N"); if (N?.length) { analyses = N; px = r.px; stem = N[0].base; }
    }
    if (word === "lasta") analyses = analyses.filter((a) => a.base !== "lasta");
    if (LAUSE_PROGRESSIVE[word]) analyses.unshift({ base: LAUSE_PROGRESSIVE[word], cell: "InfMa+Ine", pos: "V" });
    // Tulkintojen järjestys: sana itse perusmuotona (maksaa = maksaa, ei maksa-sanan partitiivi), yksikkö ennen monikkoa
    // Persoonapronomini ennen samannäköistä sanaa (häntä = hän, ei häntä "seaibi"); omistusliitteellä yksikkö ensin
    const pron = (a) => a.pos === "Pron" && !!LAUSE_PRONOUN[a.base];
    analyses.sort((a, b) => (pron(b) - pron(a)) || (!px && ((b.base === stem) - (a.base === stem)))
      || (a.cell.startsWith("Pl") - b.cell.startsWith("Pl")));
    let pick = analyses[0] || null;
    // Sanalla oma sanakirjan vastine, eikä se ole minkään sanan perusmuoto (missä = gos, kotiin = ruoktot): se ensin
    // Vain sanan oma pääkäännös, eikä nimi pienellä kirjoitetulle sanalle (anna = antaa, ei nimi Anne)
    // Ei, jos sanan ainoa suora vastine on rajattu merkitys suluissa ja sana on myös tavallinen taivutusmuoto
    // (metsään = vuovdái; meahcceráigge "metsään (sinne kadoten)" vain erikoistapaus; yötyö 10.12.)
    const directC = clitic || word === "lasta" ? [] : lauseCandidates(word, null, true).filter((c) => c.subtype !== "Prop" || /^\p{Lu}/u.test(raw));
    const narrow = directC.length && analyses.some((a) => a.cell && a.base !== word) && directC.every((c) => {
      const tr = String(all("SELECT finnish_translation AS f FROM dictionary WHERE id = ?", [c.id])[0]?.f || "").trim().toLowerCase();
      return tr.startsWith(word + " (") && !/,/.test(tr.replace(/\([^)]*\)/g, "")) || /ráigge$/.test(c.sme_lemma) && analyses.some((a) => /\+Ill$/.test(a.cell || ""));  // vuovderáigge = metsään kadoten; ikkunasta = glássaráigge jää
    });
    const direct = directC.length > 0 && !narrow;
    // tuota kahvia = duon gáfe: pronomini, ei täytesana tuota = duođi (B170-087)
    if (direct && word !== "tuota" && !(pick && (pick.base === stem || pron(pick)))) pick = { base: word, cell: null, pos: null };
    // Ei taivutusta eikä pääkäännöstä: myös käännöslistan myöhempi sana kelpaa (monelta = galles "mihin kellonaikaan, monelta")
    if (!pick && !clitic && lauseCandidates(word, null).some((c) => c.subtype !== "Prop" || /^\p{Lu}/u.test(raw))) {
      pick = { base: word, cell: null, pos: null };
    }
    // Luulajassa = Lulejus, ei julevis: isolla kirjoitettu paikka, jonka muu vastine on tavallinen sana
    if (pick && /^Luulaja/.test(raw)) { const nm = raw === "Luulaja" ? { nameForm: "Luleju", nameBase: "Luleju", nameTag: "Sg+Nom" } : lauseNameTra(raw); if (nm.nameTag) { tokens.push({ raw, word, name: true, known: true, ...nm }); continue; } }
    // Iso alkukirjain lauseen keskellä ja verbitulkinta: nimi (nimeni on Anna, ei antaa)
    const pt = tokens[tokens.length - 1];
    if (pick?.pos === "V" && pt && !pt.punct && /^\p{Lu}\p{Ll}+$/u.test(raw) && !/^\p{Lu}+$/u.test(pt.raw) && !lauseCandidates(word, null).some((c) => c.subtype === "Prop")) {
      tokens.push({ raw, word, name: true, known: true, ...lauseNameTra(raw) }); continue;
    }
    // Näin Karin kaupassa: isolla kirjoitettu etunimi lauseen keskellä, vaikka sana on myös tavallinen (kari, satu, toivo, tuuli); alussa "Kari ja"
    if (pick?.pos === "N" && !px && /^\p{Lu}\p{Ll}+$/u.test(raw) && (pt ? !pt.punct && !/^\p{Lu}+$/u.test(pt.raw) : /^Kari(?:n|lle|lla|lta|a)?$/.test(raw) || /^ ja (?:minä|sinä|hän|\p{Lu}\p{Ll}+)(?!\p{L})/u.test(String(text).trim().slice(raw.length)))) {
      const B = (pick.base || "").charAt(0).toUpperCase() + (pick.base || "").slice(1);
      if (lauseNameId(B) && !/^(Maa|Jumala|Herra|Raamattu)$/.test(B)) { const nm = lauseNameTra(raw); tokens.push({ raw, word, name: true, known: true, ...(raw === B ? { nameBase: B, nameTag: "Sg+Nom", nameForm: B } : nm) }); continue; }
    }
    if (!pick && !clitic && (/^\p{Ll}/u.test(raw) || !tokens.some((x) => !x.punct) && raw.length >= 10)) {
      const cmp = lauseCompound(word); if (cmp) { analyses = cmp; pick = cmp[0]; stem = cmp[0].base; }
    }
    // Iso alkukirjain lauseen keskellä ja tuntematon sana: nimi, joka säilyy sellaisenaan (Juha)
    if (!pick && tokens.some((x) => !x.punct) && /^\p{Lu}/u.test(raw)) {
      tokens.push({ raw, word, name: true, known: true, ...lauseNameTra(raw) }); continue;
    }
    // Lauseen alussa tuntematon isolla alkava sana: nimi. Saamen kirjaimella varma (Máret, Ánne), muuten harmaana
    // arvauksena (Elsa), koska se voi olla myös kirjoitusvirhe; napautus näyttää ehdotukset
    // Pitkä sana (Unelmani, Vesiputket) on todennäköisemmin tuntematon suomen sana kuin nimi
    const samiLetters = /[áčđŋšŧžÁČĐŊŠŦŽ]/.test(raw);
    if (!pick && /^\p{Lu}/u.test(raw) && (samiLetters || raw.length <= 6 || lauseNameId(raw) || lauseNameTra(raw).nameTag || lauseNameTra(raw).nameBase?.length <= 6)) {
      tokens.push({ raw, word, name: true, guess: !samiLetters, known: true, ...lauseNameTra(raw) }); continue;
    }
    tokens.push({ raw, word, stem, clitic, px, analyses, pick, known: !!pick });
  }
  // 12. toukokuuta = miessemánu 12. beaivvi; Tänään on 25. joulukuuta = … 25. beaivi (predikatiivi; 25.12.)
  for (let i = 0; i + 2 < tokens.length; i++) {
    const t = tokens[i], mo = tokens[i + 2];
    if (!t.num || !/^([1-9]|[12]\d|3[01])$/.test(t.word) || tokens[i + 1].punct !== "." || !/kuuta$/.test(mo.word || "") || mo.pick?.pos !== "N") continue;
    const g = String(lauseCandidates(mo.pick.base, "N")[0]?.sme_lemma || "").replace(/mánnu$/, "mánu").replace("ođđajagemánu", "ođđajagimánu"), p = tokens[i - 1], a = tokens[i + 3];
    if (!/mánu$/.test(g)) continue;
    const pred = p?.pick?.base === "olla" && /^(tänään|huomenna|eilen|nyt|se)$/.test(tokens[i - 2]?.word || "") && (!a || a.punct);
    const raw = `${t.raw}. ${mo.raw}`;
    tokens.splice(i, 3, { raw, word: raw.toLowerCase(), post: `${i ? g : capitalize(g)} ${t.word}. ${pred ? "beaivi" : "beaivvi"}`, known: true });
    if (/^(asti|saakka)$/.test(a?.word || "")) Object.assign(tokens[i + 1], { post: "rádjái", pick: null, known: true });  // 1. toukokuuta asti (oli rájes = lähtien)
  }
  // asti, saakka: kello 10 asti = diibmu 10 rádjái, perjantaihin asti = bearjadaga rádjái (oli rájes = lähtien, väärä suunta);
  // elatiivi + asti = alkaen: maanantaista asti = vuossárgga rájes (25.12.)
  tokens.forEach((t, i) => {
    const p = tokens[i - 1], c = p?.pick?.cell || "", num = p?.num || /^(yhteen|kahteen|kolmeen|neljään|viiteen|kuuteen|seitsemään|kahdeksaan|yhdeksään|kymmeneen)$/.test(p?.word || "") && /^kello$/.test(tokens[i - 2]?.word || "");
    if (!p || p.punct || t.post != null || t.fix) return;
    const nr = { __proto__: null, yhteen: "ovtta", kahteen: "guovtti", kolmeen: "golmma", "neljään": "njealji", viiteen: "viđa", kuuteen: "guđa", "seitsemään": "čieža", kahdeksaan: "gávcci", "yhdeksään": "ovcci", kymmeneen: "logi" }[p.word];
    if (/^(asti|saakka|lähtien)$/.test(t.word || "") && p.word === "lapsesta") { Object.assign(p, { post: "mánnávuođa", pick: null, known: true }); Object.assign(t, { post: "rájes", pick: null, known: true }); return; }  // lapsesta asti = mánnávuođa rájes
    if (/^(asti|saakka)$/.test(t.word || "")) {
      const set = (post) => Object.assign(t, { post, pick: null, known: true });
      if (num) { if (nr) Object.assign(p, { post: nr, pick: null, known: true }); set("rádjái"); }
      else if (/^(siihen|tähän)$/.test(p.word)) { Object.assign(p, { post: p.word === "siihen" ? "dassážii" : "dán rádjái", raw: `${p.raw} ${t.raw}`, pick: null, known: true }); t.gone = true; }
      else if (p.word === "kotiin") { Object.assign(p, { post: "gitta ruoktot", raw: `${p.raw} ${t.raw}`, pick: null, known: true }); t.gone = true; }
      else if (p.pick?.pos === "N" && /^(Sg|Pl)\+Ill$/.test(c)) { p.forceTag = c.slice(0, 2) + "+Gen"; set("rádjái"); }
      else if (p.pick?.pos === "N" && /^(Sg|Pl)\+Ela$/.test(c)) { p.forceTag = c.slice(0, 2) + "+Gen"; set("rájes"); }
    } else if (/^(lähtien|alkaen)$/.test(t.word || "") && p.pick?.pos === "N" && /^(Sg|Pl)\+Ela$/.test(c)) {
      p.forceTag = c.slice(0, 2) + "+Gen"; Object.assign(t, { post: "rájes", pick: null, known: true });
      if (/^(joulu|pääsiäinen)$/.test(p.pick.base)) p.forceTag = "Pl+Gen";  // joulusta lähtien = juovllaid rájes (juovllat on monikko)
      // viime maanantaista / viikosta lähtien = mannan vuossárgga / vahku rájes, viime vuodesta lähtien = diimmá rájes
      const q = tokens[i - 2]; if (q?.word === "viime" && !q.punct && !q.fix) { if (/^vuodesta$/.test(p.word)) { Object.assign(q, { post: "diimmá", pick: null, known: true }); Object.assign(p, { post: "", withPost: true, pick: null, known: true, forceTag: null }); } else if (/^((maanan|tiis|tors|perjan|lauan|sunnun)taista|keskiviikosta|viikosta|viikonlopusta|kuusta)$/.test(p.word)) Object.assign(q, { post: "mannan", pick: null, known: true }); }
    }
  });
  for (let i = tokens.length - 1; i > 0; i--) if (tokens[i].gone) tokens.splice(i, 1);
  // Kiellon jälkeen verbi on kieltomuodossa (en saa = in oaččo)
  tokens.forEach((t, i) => {
    if (t.neg) {
      // Passiivin kieltomuoto vain ei-sanan jälkeen (ei makseta = ii máksojuvvo, ei tehdä = ii dahkkojuvvo)
      // (vain heti kiellon perässä: ei tiennyt, mitä pitäisi tehdä = bargat)
      const conNeg = (x) => x.analyses?.find((a) => a.cell === "Prs+ConNeg") || (t.neg === "ei" && x === tokens[i + 1] && x.analyses?.find((a) => a.cell === "Pss+ConNeg"));
      const v = tokens.slice(i + 1).find(conNeg);
      if (v) v.pick = conNeg(v);
    }
  });
  // voi + infinitiivi = voida, ei voi "vuodja" (käyttöä voi pitää uutena)
  tokens.forEach((t, i) => {
    const v = t.word === "voi" && t.pick?.pos !== "V" && t.analyses?.find((a) => a.base === "voida" && a.cell === "Prs+Sg3");
    if (v && tokens[i + 1]?.analyses?.some((a) => a.cell === "Inf")) t.pick = v;
  });
  // Voinko maksaa kortilla? = Sáhtángo máksit (ei voin = voi "vuoja"): kysymyksen alku ja jäljessä verbin perusmuoto (25.12.)
  if (tokens[0]?.word === "voinko" && tokens.slice(1, 4).some((x) => x.analyses?.some((a) => a.cell === "Inf"))) {
    tokens[0].pick = tokens[0].analyses?.find((a) => a.base === "voida") || tokens[0].pick;
    const v = tokens.slice(1, 4).find((x) => x.analyses?.some((a) => a.cell === "Inf"));
    if (v) v.pick = v.analyses.find((a) => a.cell === "Inf");
  }
  // pidetään, pidettiin, pidetty = pitää, ei pidetä "guhkkut"
  for (const t of tokens) {
    const a = t.pick && t.pick.base !== "pitää" && /^pide(tään|ttiin|tty)/.test(t.word || "") && t.analyses?.find((x) => x.base === "pitää");
    if (a) t.pick = a;
  }
  // Käskymuoto lähetä (lähettää), ei sanakirjan hakusana lähetä "lahkonit"; käskyn jälkeen nominatiiviobjekti (lähetä viesti)
  tokens.forEach((t, i) => {
    if (t.word !== "lähetä" || tokens.slice(0, i).some((x) => x.neg)) return;
    const imp = t.analyses?.find((a) => a.base === "lähettää" && a.cell.startsWith("Imprt")) || { base: "lähettää", cell: "Imprt+Sg2", pos: "V" };
    t.pick = imp; t.known = true;
    const n = tokens[i + 1]?.analyses?.find((a) => a.pos === "N" && a.cell === "Sg+Nom");
    if (n) { tokens[i + 1].pick = n; tokens[i + 1].attrNoun = true; }
  });
  // Luvun jälkeen substantiivi partitiivissa, ei samannäköinen verbi (kaksi palaa = pala, ei palaa "polttaa")
  tokens.forEach((t, i) => {
    const prev = tokens.slice(0, i).reverse().find((x) => !x.punct);
    const par = t.analyses?.find((a) => a.cell?.endsWith("Par") && a.pos !== "V");
    if (par && lauseIsCount(prev)) {
      t.pick = par;
      t.candidates = lauseCandidates(par.base, par.pos);
      t.choice = t.candidates[0] || null;
    }
  });
  // Substantiivin edellä samassa sijassa ja luvussa adjektiivi tai pronomini, ei samannäköinen verbi (tuo talo = dat viessu,
  // ei "tuoda"; uusi kirja = ođđa girji, ei "uusia"; sanaparitesti 2026-12-01)
  tokens.forEach((t, i) => {
    const nx = tokens[i + 1];
    if (t.pick?.pos !== "V" || !nx || nx.punct || nx.pick?.pos !== "N" || !nx.pick.cell) return;
    const a = t.analyses?.find((x) => !["V", "N"].includes(x.pos) && x.cell === nx.pick.cell);
    if (!a || t.neg || (t.word === "sataa" && ["lunta", "vettä", "räntää"].includes(nx.word))) return;
    t.pick = a;
    t.candidates = lauseCandidates(a.base, a.pos);
    t.choice = t.candidates[0] || null;
  });
  // Adjektiivin jälkeen samassa sijassa ja luvussa substantiivi, ei samannäköinen verbi (hyvää päivää = buorre beaivi,
  // ei "beivet"; hyvää kirjaa = buori girjji; yötesti 02.12.)
  tokens.forEach((t, i) => {
    const pv = tokens[i - 1];
    if (!pv || pv.punct || pv.pick?.pos !== "A" || !pv.pick.cell) return;
    const n = t.analyses?.find((a) => a.pos === "N" && a.cell === pv.pick.cell);
    if (!n) return;
    // Sanakirjan oma vastine väistyy vain, jos se on huudahdus (päivää = buorat "päivää!"); päähän = geahčai säilyy
    const interj = !t.pick?.cell && t.pick?.base === t.word && lauseCandidates(t.word, null, true).every((c) => c.pos === "Interj");
    if (t.pick?.pos === "V" || interj) t.pick = n;
    t.attrNoun = true;
  });
  // Verbin perusmuoto vain toisen verbin jälkeen (haluan maksaa); muuten preesens (kahvi maksaa = máksá)
  tokens.forEach((t, i) => {
    if (t.pick?.cell !== "Inf") return;
    const prev = tokens.slice(0, i).reverse().find((x) => !x.punct);
    const finite = t.analyses.find((a) => a.cell.startsWith("Prs+") && a.cell !== "Prs+ConNeg");
    // Modaaliverbi aiemmin samassa lauseessa (minun pitää huomenna ostaa, haluan nyt ostaa)
    let modal = false;
    for (let k = i - 1; k >= 0 && !tokens[k].punct && !LAUSE_CONJ.includes(tokens[k].word); k--) {
      if (tokens[k].pick?.pos === "V" && LAUSE_MODAL.includes(tokens[k].pick.base)) modal = true;
    }
    if (finite && !modal && !(prev?.pick?.pos === "V" || prev?.neg)) t.pick = finite;
  });
  // Lauseessa ei muuta verbiä: monitulkintainen sana verbinä (tulenkin huomenna = tulla, ei tuli "dolla")
  tokens.forEach((t, i) => {
    // Vain finiittiverbi lasketaan (tulen kaupasta ostamasta = boađán, ei dola: ostamasta ei ole finiittiverbi), ja vain
    // samasta lauseesta pilkkujen välissä (talo, jonka näin, on iso = jonka näin: nähdä, ei näin "nu")
    const finite = (x) => x.neg || (x.pick?.pos === "V" && /^(Prs|Prt|Cond|Pot|Imprt|Pss)\+/.test(x.pick.cell || ""));
    const isBreak = (x) => x.punct && /[,.;:!?]/.test(x.punct);
    let a0 = i; while (a0 > 0 && !isBreak(tokens[a0 - 1])) a0--;
    let b0 = i; while (b0 < tokens.length - 1 && !isBreak(tokens[b0 + 1])) b0++;
    const clause = tokens.slice(a0, b0 + 1);
    if (!t.analyses?.length || t.pick?.pos === "V" || t.attrNoun || clause.some((x) => x !== t && finite(x))) return;
    // Huudahdus sanakirjasta säilyy (Päivää! = Buorat!, ei beivet-verbi; yötesti 02.12.)
    if (!t.pick?.cell && t.pick?.base === t.word && lauseCandidates(t.word, null, true).every((c) => c.pos === "Interj")) return;
    // Substantiivin määreenä samassa muodossa ei verbi (tuo talo, uusi kirja; sanaparitesti 2026-12-01)
    const nx = tokens[i + 1];
    if (nx && !nx.punct && nx.pick?.pos === "N" && t.analyses.some((a) => !["V", "N"].includes(a.pos) && a.cell === nx.pick.cell)) return;
    const verb = t.analyses.find((a) => a.pos === "V" && /^(Prs|Prt|Cond|Pot)\+(Sg|Pl)/.test(a.cell));
    if (verb) t.pick = verb;
  });
  // voin + infinitiivi = verbi voida (Missä voin ostaa lipun = Gos sáhtán oastit; ei voi "vuodja"); olen lukenut = lean lohkan (ei adjektiivi girjelohkan)
  tokens.forEach((t, i) => {
    if (t.word === "voin" && t.pick?.pos !== "V" && tokens.slice(i + 1, i + 4).some((x) => x.analyses?.some((a) => a.pos === "V" && /^Inf/.test(a.cell)) || LAUSE_NEG_PERSON[x.word])) { const v = t.analyses?.find((a) => a.pos === "V" && a.cell === "Prs+Sg1"); if (v) t.pick = v; }
    if (/^(lukenut|lukeneet)$/.test(t.word) && t.pick?.pos === "A" && tokens.slice(Math.max(0, i - 4), i).some((x) => x.analyses?.some((a) => a.base === "olla"))) { const v = t.analyses.find((a) => a.pos === "V"); if (v) t.pick = v; }
  });
  // Sidesanan jälkeen alkaa uusi lause ilman pilkkua (nimeni on Matti ja asun talossa = orun, ei asu "gárvvu"; käyttäjä
  // 2026-12-02): sana verbinä vain, kun se on varma: tuttu 1. persoonan muoto (LAUSE_SURE_SG1) heti sidesanan perässä tai persoonapronomini edellä.
  // Rinnasteinen substantiivi samassa sijassa (ostan talon ja asun) ja substantiivin määre (asun hinta, asun kanssa) säilyvät
  tokens.forEach((t, i) => {
    if (!t.analyses?.length || t.pick?.pos !== "N" || t.attrNoun || t.px) return;
    const prev = tokens[i - 1], subj = prev && !prev.punct && LAUSE_PERSON[prev.word];
    // Lauseen alku (asun talossa ja minulla on koira; hän tuli ja istui): ennen sidesanaa on oma lauseensa
    const conj = tokens[subj ? i - 2 : i - 1], start = !conj || /[,.;:!?]/.test(conj.punct || "");
    if (!start && !LAUSE_CONJ.includes(conj.word)) return;
    const verb = t.analyses.find((a) => a.pos === "V" && (subj ? new RegExp(`^(Prs|Prt|Cond|Pot)\\+${subj}$`) : /^(Prs|Prt)\+Sg1$/).test(a.cell));
    if (!verb || (!subj && !LAUSE_SURE_SG1.includes(t.word))) return;
    // Uudessa lauseessa on jo finiittiverbi (ja asun hinta on korkea)
    for (let k = i + 1; k < tokens.length && !/[,.;:!?]/.test(tokens[k].punct || "") && !LAUSE_CONJ.includes(tokens[k].word); k++) {
      if (tokens[k].neg || (tokens[k].pick?.pos === "V" && /^(Prs|Prt|Cond|Pot|Imprt|Pss)\+/.test(tokens[k].pick.cell || ""))) return;
    }
    if (!subj) {
      const before = start ? null : tokens[i - 2], next = tokens[i + 1];
      // Lauseen alussa vain paikallissijan tai adverbin edellä (asun ja kengän väri säilyy)
      if (start && (!next || next.punct || !next.known || next.name)) return;
      // toivon symbolina, toivon pilkahdus: verbinä vain että-lauseen tai välimerkin edellä; osaan kaupoista = osa
      if (t.word === "toivon" && next && !next.punct && next.word !== "että") return;
      if (t.word === "osaan" && /Ela$/.test(next?.pick?.cell || "")) return;
      // Rinnasteinen illatiivi (Etelä-Suomeen ja osaan Keski-Suomea)
      if (/([aeiouyäö])\1n$/.test(t.word) && /([aeiouyäö])\1n$/.test(before?.word || "")) return;
      // Rinnastus jatkuu (ajan ja liikkeen), nimi lauseen keskellä (Elin) tai tuntematon sana edellä (jakautumiseen ja määrään)
      if (["ja", "sekä", "tai"].includes(next?.word) || (!start && (/^\p{Lu}/u.test(t.raw) || (before && !before.punct && !before.known)))) return;
      // Seuraava sana voi olla postpositio (tulen jälkeen); kotona on tässä adverbi (asun kotona = ruovttus)
      if (next && !next.punct && !next.pick?.cell && next.pick && next.word !== "kotona" && ["Po", "Pr"].includes(lauseCandidates(next.pick.base, null)[0]?.pos)) return;
      // Objektin näköinen substantiivi edellä voi olla rinnasteinen (ostan kengät ja asun); että, koska ym. eivät rinnasta sanoja
      if (!start && ["ja", "sekä", "tai", "mutta"].includes(conj.word) && before?.analyses?.some((a) => a.pos !== "V"
        && (a.cell === t.pick.cell || /^(Pl\+Nom|(Sg|Pl)\+(Gen|Par|Acc))$/.test(a.cell)))) return;
      if (next && (next.post != null || (!next.punct && /(^|\+)(Nom|Gen)$/.test(next.pick?.cell || "")))) return;
    }
    t.pick = verb;
  });
  // Verbi mieluummin indikatiivina kuin imperatiivina (saa = Prs+Sg3)
  for (const t of tokens) {
    if (t.pick?.cell?.startsWith("Imprt") && t.analyses.some((a) => a.cell.startsWith("Prs+") && a.cell !== "Prs+ConNeg")) {
      t.pick = t.analyses.find((a) => a.cell.startsWith("Prs+") && a.cell !== "Prs+ConNeg");
    }
  }
  // Lauseen ensimmäinen sana, joka on sekä substantiivi että käskymuoto, + objekti on käsky (sulje ovi = gidde uvssa,
  // ei sulje = ruohtu "kalasulku"; Verbit: preesens -vertailu 08.12.), jos lauseessa ei ole muuta finiittiverbiä
  tokens.forEach((t, i) => {
    const nx = tokens[i + 1], first = i === 0 || /[.!]/.test(tokens[i - 1].punct || "");
    if (!first || t.pick?.pos !== "N" || t.clitic || !nx || nx.punct || !/^(Sg|Pl)\+(Nom|Par)$/.test(nx.pick?.cell || "") || nx.pick?.pos !== "N") return;
    const imp = t.analyses?.find((a) => a.pos === "V" && a.cell === "Imprt+Sg2");
    if (imp && !tokens.some((x) => x !== t && x.pick?.pos === "V") && !tokens.some((x) => /\?/.test(x.punct || ""))) t.pick = imp;
  });
  // Lauseen ensimmäinen sana + objekti on käsky (avaa ovi = raba uvssa, syö ruokasi = bora), ei 3. persoona
  tokens.forEach((t, i) => {
    const nx = tokens[i + 1], first = i === 0 || /[.!]/.test(tokens[i - 1].punct || "");
    if (!first || t.pick?.cell !== "Prs+Sg3" || t.clitic || !nx || nx.punct || !/(Nom|Par|Gen)$/.test(nx.pick?.cell || "")) return;
    if (["saada", "voida", "käydä", "jäädä", "olla", "palaa", "palata"].includes(t.pick.base) || tokens.some((x) => /\?/.test(x.punct || ""))) return;
    const imp = t.analyses.find((a) => a.base === t.pick.base && a.cell === "Imprt+Sg2");
    if (imp && !tokens.slice(i + 1).some((x) => x.pick?.pos === "V" && /^(Prs|Prt|Cond)\+/.test(x.pick.cell || ""))) t.pick = imp;
  });
  // Syö! ja Istu ja syö = käsky, ei 3. persoona (Bora!, ennen "Borrá!")
  tokens.forEach((t, i) => {
    if (t.pick?.cell !== "Prs+Sg3" || t.clitic || tokens.some((x) => /\?/.test(x.punct || ""))) return;
    const imp = t.analyses.find((a) => a.base === t.pick.base && a.cell === "Imprt+Sg2"), p0 = tokens[0];
    if (!imp) return;
    if (i === 0 && /^\s*\p{L}+\s*!+\s*$/u.test(text) && !["sataa", "tuulla"].includes(t.pick.base)
      || i > 1 && tokens[i - 1].word === "ja" && (p0.pick?.cell === "Imprt+Sg2" || p0.negImp && p0.word === "älä") && !tokens.slice(1, i).some((x) => /[.!]/.test(x.punct || "") || x.pick?.pos === "V" && /^(Prs|Prt|Cond)\+/.test(x.pick.cell || ""))) t.pick = imp;
  });
  // Omistusliitteinen nominatiivi/genetiivi (työni, kirjani) finiittiverbin jälkeen on objekti: genetiivi, josta
  // saamen akkusatiivi (olen tehnyt työni = lean bargan mu barggu); verbin edellä subjekti (äitini on = mu eadni lea)
  tokens.forEach((t, i) => {
    if (!t.px || !/(^|\+)Nom$/.test(t.pick?.cell || "")) return;
    const verbBefore = tokens.slice(0, i).some((x) => x.neg || (x.pick?.pos === "V" && /^(Prs|Prt|Cond|Pot|Imprt)\+/.test(x.pick.cell || ""))) || lauseUnkVerb(tokens, i);
    // Yksikön nominatiivi ja genetiivi ovat omistusliitteen kanssa aina sama muoto (äitini = äiti + ni = äidin + ni):
    // genetiivin tulkinta myös astevaihtelusanalle, jolta se puuttuu (äitini uusi talo = mu eatni ođđa viessu; yötyö 10.12.)
    const gen = t.analyses.find((a) => a.base === t.pick.base && a.cell === t.pick.cell.replace("Nom", "Gen"))
      || (t.pick.cell === "Sg+Nom" && t.pick.pos === "N" ? { ...t.pick, cell: "Sg+Gen" } : null);
    // Pelkkä olla-verbi edellä: predikatiivi pysyy nominatiivissa (hän on siskoni = son lea mu oabbá; yötyö 10.12.),
    // mutta olen tehnyt työni = mu barggu (partisiippi tai muu verbi välissä)
    const before = tokens.slice(0, i), onlyOlla = before.some((x) => x.pick?.base === "olla" && !x.neg)
      && !before.some((x) => x.neg || x.pick?.pos === "V" && x.pick.base !== "olla");
    // Substantiivi perässä (välissä saa olla adjektiiveja): omistaja genetiivissä (isäni talo = mu áhči viessu,
    // siskoni auto = mu oappá biila, isäni vanhempi veli = mu áhči boarrásat viellja; yötyö 10.12.)
    let j = i + 1;
    while (tokens[j] && !tokens[j].punct && !tokens[j - 1].punct && (tokens[j].pick?.pos === "A" || tokens[j].pick?.pos === "Num") && tokens[j + 1]) j++;
    const nx = tokens[j], nounNext = !!(nx && !nx.punct && !tokens[j - 1].punct && nx.pick?.pos === "N" && !nx.px && /^Sg\+Nom$|^Pl\+Nom$/.test(nx.pick.cell || ""));
    // Tekijä heti kysyvän verbin perässä pysyy nominatiivissa: Tuleeko äitini? = Boahtágo mu eadni?, Eikö äitini tule? = Iigo mu eadni boađe?
    const qv = tokens[i - 1], qSubj = !nounNext && qv && t.pick.pos === "N" && t.pick.cell === "Sg+Nom" && (qv.clitic === "ko" || qv.clitic === "kö")
      && (qv.neg ? /^ei$/.test(qv.neg) : qv.pick?.pos === "V" && /^(Prs|Prt|Cond|Pot)\+Sg3$/.test(qv.pick.cell || "") && !/^(olla|saada|täytyä|pitää)$/.test(qv.pick.base));
    if (qSubj) return;
    if (verbBefore && gen && (!onlyOlla || nounNext && t.pick.pos === "N")) t.pick = gen;
    if (gen && !verbBefore && nx && !nx.punct && !t.punct && nx.pick?.pos === "N" && !nx.px && /^Sg\+Nom$|^Pl\+Nom$/.test(nx.pick.cell || "") && t.pick.pos === "N") t.pick = gen;
  });
  lauseNounNotVerb(tokens);
  // me kaksi, meidän kahden, teille kahdelle: pronomini ja kaksi-sana samassa sijassa peräkkäin
  tokens.forEach((t, i) => {
    if (!t.pick || !LAUSE_DUAL[t.pick.base] || !(t.pick.pos === "Pron" || !t.pick.cell) || t.clitic || t.px) return;
    const next = tokens[i + 1], cell = t.pick.cell || "Nom";
    // Persoonapronominin nominatiivi on sanakirjan sana (pick.cell tyhjä); kahden on myös oma sanansa (guovttá)
    if (next && !next.clitic && !next.px && (next.analyses || []).some((a) => a.base === "kaksi" && a.cell === "Sg+" + cell)) {
      t.dual = LAUSE_DUAL[t.pick.base][1];
      next.dualNum = true;
    }
  });
  for (const t of tokens) {
    if (!t.pick) continue;
    const pron = t.dual ? LAUSE_DUAL[t.pick.base][0] : LAUSE_PRONOUN[t.pick.base];
    t.candidates = pron ? all("SELECT id, sme_lemma, pos, freq FROM dictionary WHERE sme_lemma = ? AND subtype = 'Pers'", [pron])
      : lauseCandidates(t.pick.base, t.pick.pos);
    t.choice = t.candidates[0] || null;
  }
  // Saamen postpositio tarvitsee viereensä nominin (talon luona = viesu luhtte, läpi vuoden, häntä vastaan) tai
  // paikan adverbin (täällä päin = dáppe guvlui). Heti verbin jälkeen ilman nominia perässä sana on itse adverbi:
  // adverbikäännös ensin (olen kotona = lean ruovttus, ei postpositio geahčen)
  const nominal = (x) => x && !x.punct && (!x.known || x.name || x.num || ["N", "A", "Num", "Pron"].includes(x.pick?.pos)
    || !!LAUSE_PRONOUN[x.pick?.base] || ["N", "A", "Num", "Pron"].includes(x.choice?.pos));
  tokens.forEach((t, i) => {
    if (t.choice?.pos !== "Po" || t.pick?.cell) return;
    const prev = tokens[i - 1], next = tokens[i + 1];
    if (!(prev?.neg || prev?.pick?.pos === "V") || nominal(next)) return;
    const other = t.candidates.find((c) => c.pos === "Adv");
    if (other) t.choice = other;
  });
  // joka: substantiivin edellä "jokainen" (joka päivä = juohke beaivi), muuten relatiivipronomini: ihmisen jälkeen gii
  // (mies, joka tuli = olmmái, gii bođii), muuten mii (talo, jonka näin = viessu, man/maid oidnen)
  tokens.forEach((t, i) => {
    if (t.pick?.base !== "joka") return;
    const next = tokens.slice(i + 1).find((x) => !x.punct);
    // "Jokainen"-joka ei taivu: jonka, jota, jossa ovat aina relatiiveja (ruoka, jonka isä laittoi = biebmu, maid áhčči …; ei juohke)
    if (t.word === "joka" && next?.pick && ["N", "A"].includes(next.pick.pos)) return;
    const prevNoun = tokens.slice(0, i).reverse().find((x) => x.choice && x.pick?.pos === "N");
    const rel = all("SELECT id, sme_lemma, pos, subtype, freq, human, sem FROM dictionary WHERE sme_lemma = ? AND subtype = 'Rel'",
      [prevNoun?.choice?.human ? "gii" : "mii"])[0];
    if (rel) { t.candidates = [rel, ...t.candidates.filter((c) => c.id !== rel.id)]; t.choice = rel; }
  });
  lauseVerbObject(tokens);
  lauseUsage(tokens);
  tokens.forEach((t, i) => {
    if (t.pick?.pos !== "A" || !t.choice || t.fix || t.userChoice) return;
    const k = /^(Comp|Superl)/.exec(t.pick.cell || "")?.[1], has = (c, x) => loadWord(c.id).paradigm.has(x);
    if (t.word === "paljain") return;  // paljain silmin: monikko, ei yliaste
    // pienempi = unnit: sana, jolla on vertailumuoto (uhca-sanalla ei ole)
    if (k && t.choice.pos === "A" && !has(t.choice, k + "+Attr") && !has(t.choice, k + "+Sg+Nom")) { const c = (t.candidates || []).find((x) => x.pos === "A" && x.at === 0 && has(x, k + "+Attr")) || lauseCandidates(t.pick.base, "A").find((x) => x.pos === "A" && has(x, k + "+Attr")); if (c) t.choice = c; }
    // sairas koira = buohcci beana (buozas-sanalla ei ole määritemuotoa)
    if (!k && t.pick.base === "sairas" && lauseAttrPos(tokens, i)) lauseUse(t, "buohcci", "A");
  });
  return tokens;
}
// Substantiivi ja adjektiivi ennen samannäköistä verbiä, mennyt aika ajan sanasta (käyttäjä 27.12.2026: uutiset-vian kaltaiset;
// B170-129–131, B170-133)
const LAUSE_PL_SG = { __proto__: null, seurat: "seura", verhot: "verho", autonavaimet: "autonavain", kuitit: "kuitti", sarvet: "sarvi", arkivaatteet: "arkivaate", nahkavaatteet: "nahkavaate" };
const LAUSE_SEE = /^(nähdä|katsoa|katsella|lukea|kirjoittaa|ostaa|myydä|löytää|etsiä|kuulla|kuunnella|hakea|tuoda|viedä|lähettää|unohtaa|muistaa|ottaa|antaa|avata|sulkea|pestä|tarvita|tehdä|huomata|puhua|kertoa)$/;
function lauseNounNotVerb(tokens) {
  const fin = (x) => !!x && !x.punct && (!!x.neg || x.pick?.pos === "V" && /^(Prs|Prt|Cond|Pot|Imprt|Pss)\+/.test(x.pick.cell || "") && !(x.pick.cell === "Pot+Sg1" && /llen$/.test(x.word || "")));  // kimallellen auringossa: 2. infinitiivi, ei "kimallellen (minä)"
  const brk = (x) => !x || !!x.punct || LAUSE_CONJ.includes(x.word) || /^(joka|jonka|jota|jotka|joita|jossa|josta|johon|mitä|mikä|miten|missä|milloin|kuka|kuinka|eli|niin|eikä|kuin|mihin|mistä|minne|mitkä|jolla|jolle|jolta|joilla|joille|joilta|joihin|joissa|joista|joiden|jota|jotta|ettei|vaikka|koska|kun|jos|kunnes)$/.test(x.word || "");
  tokens.forEach((t, i) => {
    if (t.punct || t.px || t.clitic || !t.analyses?.length) return;
    // Hän ei voinut kuulla: verbi, ei "kuulla on" (kuu)
    if (t.word === "kuulla" && t.pick?.cell !== "Inf" && /^(voida|haluta|saada|osata|pitää|täytyä|tahtoa|joutua|ehtiä|alkaa)$/.test(tokens[i - 1]?.pick?.base || "")) { const v = t.analyses.find((x) => x.base === "kuulla" && x.cell === "Inf"); if (v) { t.pick = v; return; } }
    // Lauseenosa välimerkkien ja sidesanojen välissä
    let a = i; while (!brk(tokens[a - 1])) a--; let b = i; while (!brk(tokens[b + 1])) b++;
    const nx = b > i ? tokens[i + 1] : null, pv = a < i ? tokens[i - 1] : null;
    // nuoremman, helpomman: vertailumuoto (nuori:Comp), ei oma sana nuorempi
    if (t.pick?.pos === "A" && /mpi$/.test(t.pick.base || "") && !/^Comp/.test(t.pick.cell || "")) { const c = t.analyses.find((x) => x.pos === "A" && x.cell === "Comp+" + t.pick.cell); if (c && lauseCandidates(c.base, "A").some((x) => x.pos === "A" && loadWord(x.id).paradigm.has("Comp+Attr"))) t.pick = c; }
    // Vertailuaste tai adjektiivi ennen samassa muodossa olevaa substantiivia (vanhemmat lapset, etsivän talon)
    if (nx?.analyses?.length && (["N", "V"].includes(t.pick?.pos) || t.pick && !t.pick.cell && !t.pick.pos)) {
      const nn = nx.pick?.pos === "N" ? [nx.pick] : [];
      const ad = nn.length && t.analyses.find((x) => x.pos === "A" && x.cell && x.cell.replace(/^(Comp|Superl)\+/, "") === nn[0].cell && (t.pick.pos === "N" || /^(Comp|Superl)/.test(x.cell) || !t.pick.pos && x.cell === "Sg+Gen"));  // hirveän karhun: adjektiivi, ei adverbi (hirveän kylmä)
      if (ad && lauseCandidates(ad.base, "A").some((c) => c.pos === "A") && !(t.pick?.pos === "V" && /^(Prs|Prt|Cond)/.test(t.pick.cell || "") && !tokens.slice(a, b + 1).some((x) => x !== t && fin(x)))) { t.pick = ad; return; }
    }
    // Puhumme tuulista, Kerron voimasta: substantiivin elatiivi, ei adjektiivi (tuulinen) eikä verbi (voida)
    if (["A", "V"].includes(t.pick?.pos) && /(sta|stä)$/.test(t.word || "") && nx?.pick?.pos !== "N") {
      const el = t.analyses.find((x) => x.pos === "N" && /^(Sg|Pl)\+Ela$/.test(x.cell || "")), g = el && tokens.slice(a, i).reverse().find((x) => x.pick?.pos === "V");
      if (g && /^(puhua|kertoa|keskustella|kirjoittaa|pitää|tietää|kuulla|lukea)$/.test(g.pick.base) && lauseCandidates(el.base, "N").some((c) => c.pos === "N")) { t.pick = el; return; }
    }
    if (t.word === "kulut" && t.pick) { const k = t.analyses.find((x) => x.base === "kulu"); if (k && !(pv && LAUSE_PERSON[pv.word])) { t.pick = k; return; } }  // kulu, ei kulku
    // löysin koiran: verbi, ei löysä-sanan yliaste, kun lauseessa ei ole muuta verbiä
    if (t.pick?.pos === "A" && /^(Comp|Superl)/.test(t.pick.cell || "") && !tokens.slice(a, b + 1).some((x) => x !== t && fin(x))) { const v = t.analyses.find((x) => x.pos === "V" && /^(Prt|Prs|Cond)\+(Sg|Pl)/.test(x.cell || "")); if (v) { t.pick = v; return; } }
    if (t.pick?.pos !== "V") return;
    if (nx?.word === "sitten" && /^(vuosi|kuukausi|viikko|tunti|hetki|minuutti|päivä)$/.test(t.word)) { const n = t.analyses.find((x) => x.pos === "N" && x.cell === "Sg+Nom"); if (n) { t.pick = n; return; } }
    const cell = t.pick.cell || "", isFin = /^(Prs|Prt|Cond|Pot|Imprt|Pss)\+/.test(cell);
    const noun = t.analyses.find((x) => x.pos === "N" && x.cell === "Pl+Nom") || t.analyses.find((x) => x.pos === "N" && /\+(Par|Gen|Nom)$/.test(x.cell || "")) || t.analyses.find((x) => x.pos === "N" && x.cell);
    // voi luottaa, taitavat näyttää: verbi, jota perusmuoto seuraa
    if (noun && !/^(voi|voin|on|saa|saan)$/.test(t.word) && !(isFin && (/^Inf/.test(nx?.pick?.cell || "") || cell === "Prs+Sg3" && t.analyses.some((x) => x.pos === "V" && x.cell === "Inf")))
      && lauseCandidates(noun.base, "N").some((c) => c.pos === "N") && !(pv && LAUSE_PERSON[pv.word])) {
      const before = tokens.slice(a, i), prevFin = before.some(fin), neg = before.some((x) => x.neg);
      const gov = before.reverse().find((x) => x.pick?.pos === "V" && !x.neg);
      const needV = neg && !gov;  // en maksa: kiellon oma verbi
      // Kaksi persoonamuotoa samassa lauseenosassa: toinen on substantiivi (Katsoin kartat, Hyödyt ovat täällä)
      if (isFin && !needV && (prevFin || tokens.slice(i + 1, b + 1).some((x) => fin(x) && !x.analyses?.some((y) => y.pos === "N")))) { t.pick = noun; return; }
      // Pesin pannut, Pannut ovat likaiset: monikko, ei partisiippi (olen pannut)
      if (cell === "PrfPrc" && noun.cell === "Pl+Nom" && !neg && !before.some((x) => x.pick?.base === "olla") && (prevFin || nx && fin(nx))) { t.pick = noun; return; }
      // En nähnyt viestiä: objekti, ei perusmuoto
      if (cell === "Inf" && gov && LAUSE_SEE.test(gov.pick.base) && /Par$/.test(noun.cell)) { t.pick = noun; return; }
    }
    // Eilen etsin avaimia: preesens ja imperfekti ovat suomessa sama muoto (B170-133)
    if (/^Prs\+/.test(cell)) {
      const past = tokens.slice(a, b + 1).some((x, k, A) => /^(eilen|toissapäivänä|äsken|viimeksi)$/.test(x.word || "") || x.word === "viime" && /(lla|llä|ssa|ssä|na|nä)$/.test(A[k + 1]?.word || "") || /^(vuosi|kuukausi|viikko|tunti|hetki|vuotta|viikkoa|päivää|kuukautta|tuntia)$/.test(x.word || "") && A[k + 1]?.word === "sitten");
      const prt = past && t.analyses.find((x) => x.pos === "V" && x.base === t.pick.base && x.cell === cell.replace("Prs", "Prt"));
      if (prt) t.pick = prt;
    }
  });
  // seurat = searvvit, verhot = verhon monikko: monikolla ei omaa merkitystä
  for (const t of tokens) {
    const sg = t.pick && (t.pick.pos === "N" || !t.pick.cell) && LAUSE_PL_SG[t.pick.base];
    if (sg && !(t.word === "kuitit" && tokens.some((x) => x.pick?.base === "olla")) && lauseCandidates(sg, "N").some((c) => c.pos === "N")) t.pick = { base: sg, pos: "N", cell: (t.pick.cell || "Pl+Nom").replace(/^Sg/, "Pl") };
  }
}
// Verbin ja objektin valinta yhdessä (2026-12-10): kun suomen verbillä tai sen objektilla on monta saamen vastinetta,
// valitaan pari, joka esiintyy korpuksessa (GiellaLT corpus-sme, jäsennetty; taulu verb_obj) selvästi useammin kuin
// nykyinen: tehdä päätös = dahkat mearrádusa (ei nannejupmi). Vain sanakirjan pääsuomennokset (at 0) ja selvä ero
// (vähintään 5 esiintymää ja kolminkertainen); käsin kirjoitetut käyttösäännöt (lauseUsage) ajetaan tämän jälkeen.
function lauseVerbObject(tokens) {
  if (!hasTable("verb_obj") || window.NO_VERB_OBJ) return;
  const isBreak = (x) => !x || (x.punct && /[,.;:!?]/.test(x.punct));
  const objCase = (x) => /(^|\+)(Par|Gen|Acc|Nom)$/.test(x?.pick?.cell || "");
  const main = (t, pos) => (t.candidates || []).filter((c) => c.pos === pos && (c.at === 0 || c.id === t.choice.id)).slice(0, 4);
  const count = (v, o) => all("SELECT n FROM verb_obj WHERE v = ? AND o = ?", [v, o])[0]?.n || 0;
  tokens.forEach((t, i) => {
    if (t.pick?.pos !== "V" || t.choice?.pos !== "V") return;
    let a = i; while (a > 0 && !isBreak(tokens[a - 1])) a--;
    let b = i; while (b < tokens.length - 1 && !isBreak(tokens[b + 1])) b++;
    // Objekti: substantiivi verbin jälkeen (partitiivi, genetiivi, nominatiivi) tai ennen sitä partitiivissa/genetiivissä;
    // lähin ensin, vain yksi
    const obj = tokens.slice(a, b + 1).map((x, k) => [x, a + k]).filter(([x, k]) => x !== t && x.choice?.pos === "N" && objCase(x)
      && (k > i || /(Par|Gen)$/.test(x.pick.cell))).sort((p, q) => Math.abs(p[1] - i) - Math.abs(q[1] - i))[0]?.[0];
    if (!obj) return;
    const vs = main(t, "V"), ns = main(obj, "N");
    if (vs.length < 2 && ns.length < 2) return;
    const cur = count(t.choice.sme_lemma, obj.choice.sme_lemma);
    let best = null;
    for (const v of vs) for (const n of ns) { const c = count(v.sme_lemma, n.sme_lemma); if (!best || c > best.c) best = { v, n, c }; }
    if (best && best.c >= 20 && best.c >= 5 * (cur + 1)) { t.choice = best.v; obj.choice = best.n; }
  });
}

// Sanojen käyttö lauseessa: vastine ja rektio, kun ympäristö on yksiselitteinen (käyttäjä 2026-12-02). Näyttö: sanakirjan
// ihmisten kääntämät esimerkkilauseet (Pidän sinusta = Mun liikon dutnje, Minun täytyy lähteä = Mun ferten vuolgit,
// kiitos ruoasta = giitu biepmu ovddas, meni rikki = manai cuovkkas). Käyttäjän valinta valikosta ohittaa nämä.
function lauseUse(t, lemma, pos) {
  let c = t.candidates?.find((x) => x.sme_lemma === lemma && x.pos === pos);
  if (!c) {
    c = all("SELECT id, sme_lemma, pos, subtype, freq, human, sem FROM dictionary WHERE sme_lemma = ? AND pos = ? ORDER BY id", [lemma, pos])[0];
    if (!c) return false;
    t.candidates = [c, ...(t.candidates || [])].slice(0, 7);
  }
  t.choice = c;
  return true;
}
// Mennään! Syödään nyt. Katsotaan elokuvaa. = kehotus (Mannot, Borrot dál, Geahččot filmma), ei passiivi (25.12.)
const LAUSE_LETS = /^(mennään|lähdetään|syödään|juodaan|katsotaan|tehdään|leikitään|pelataan|lauletaan|tanssitaan|odotetaan|aloitetaan|nukutaan|levätään|kävellään|uidaan|kalastetaan|luetaan|jatketaan|hiihdetään|istutaan|ostetaan|puhutaan|ollaan|tullaan|otetaan|autetaan)$/;
function lauseLets(tokens) {
  const words = tokens.filter((x) => !x.punct), v = words[0];
  if (!v || words.length > 6 || !LAUSE_LETS.test(v.word) || v.pick?.cell !== "Pss+Prs" || v.fix || v.forceTag || tokens.some((x) => /\?/.test(x.punct || ""))) return;
  if (words.slice(1).some((x) => x.neg || x.pick?.pos === "V" && /^(Prs|Prt|Cond|Pot|Imprt|Pss)\+/.test(x.pick.cell || ""))) return;
  const ob = words.find((x) => x.pick?.pos === "N"); if (ob && ob.pick.cell === "Sg+Nom" && !ob.forceTag) ob.forceTag = "Sg+Acc";  // Otetaan kuva = Váldot gova
  v.pick = { ...v.pick, cell: "Prs+Pl1" }; v.analyses = [v.pick]; v.forceTag = "Imprt+Pl1";
}
function lauseUsage(tokens) {
  lauseLets(tokens);
  const isBreak = (x) => !x || (x.punct && /[,.;:!?]/.test(x.punct));
  const cellOf = (x) => x?.pick?.cell || "";
  const isFinite = (x) => x?.pick?.pos === "V" && /^(Prs|Prt|Cond|Pot|Imprt)\+/.test(cellOf(x));
  const fix = (t, form) => { if (t.choice && typeof form !== "function") t.fix = { form, choice: t.choice }; };
  tokens.forEach((t, i) => {
    if (t.punct || !t.pick) return;
    const base = t.pick.base, prev = tokens[i - 1], next = tokens[i + 1];
    let a0 = i; while (a0 > 0 && !isBreak(tokens[a0 - 1])) a0--;
    let b0 = i; while (b0 < tokens.length - 1 && !isBreak(tokens[b0 + 1])) b0++;
    const after = tokens.slice(i + 1, b0 + 1), before = tokens.slice(a0, i);
    const infLater = after.some((x) => cellOf(x) === "Inf");

    // koska: goas kysymyksen alussa, yksin lauseena ja tietämisen verbin jälkeen (en tiedä, koska); muuten syy = danin go
    if (t.word === "koska") {
      const pv = tokens.slice(0, i).reverse().find((x) => !x.punct);
      const endQ = tokens.slice(i).find((x) => x.punct && /[.!?]/.test(x.punct));
      const startQ = !pv && (/\?/.test(endQ?.punct || "") || !tokens.slice(i).some((x) => x.punct === ","));
      const asked = ["tietää", "kysyä", "muistaa", "arvata"].includes(pv?.pick?.base);
      if (!startQ && !asked) lauseUse(t, "danin go", "CS");
    }

    // Genetiivisubjekti (minun pitää mennä = mun galggan mannat, minun täytyy = mun ferten, sinun ei tarvitse = it dárbbaš):
    // saamessa subjekti nominatiivissa ja verbi sen persoonassa
    const genPron = (x) => x?.pick && LAUSE_PRONOUN[x.pick.base] && /Gen$/.test(cellOf(x));
    const must = base === "pitää" && (infLater || genPron(prev) && isBreak(next)) || base === "täytyä" || base === "tarvita" && prev?.neg && infLater;
    if (t.pick.pos === "V" && must) {
      if (base === "täytyä") lauseUse(t, "fertet", "V");
      const negTok = prev?.neg ? prev : null;
      const sg3 = /^(Prs|Prt|Cond|Pot)\+Sg3$/.test(cellOf(t)) || negTok?.neg === "ei";
      const isSubj = (x) => x && !x.punct && (x.pick?.pos === "N" || x.pick?.pos === "Pron") && /(^|\+)Gen$/.test(cellOf(x)) && x.post == null;
      let k = negTok ? i - 2 : i - 1;
      while (k >= a0 && tokens[k].pick && !tokens[k].pick.cell && tokens[k].choice?.pos === "Adv") k--;
      let s = k >= a0 && isSubj(tokens[k]) ? tokens[k] : null;
      if (!s && (t.clitic === "ko" || t.clitic === "kö" || negTok?.clitic) && isSubj(next) && !isSubj(tokens[i + 2]) && tokens[i + 2]?.pick?.pos !== "N") s = next;
      if (s && sg3) {
        const pron = LAUSE_PERSON[s.pick.base], per = pron || (/^Pl/.test(cellOf(s)) ? "Pl3" : "Sg3");
        s.pick = { ...s.pick, cell: cellOf(s).replace("Gen", "Nom") };
        if (negTok) negTok.neg = Object.keys(LAUSE_NEG_PERSON).find((n) => LAUSE_NEG_PERSON[n] === per);
        else t.pick = { ...t.pick, cell: cellOf(t).replace("Sg3", per) };
      }
    } else if (t.pick.pos === "V" && (base === "pitää" || base === "tykätä")) {
      // pitää huolta lapsista = atnit ávvira mánáin
      const care = after.find((x) => x.word === "huolta");
      if (base === "pitää" && care) { if (lauseUse(t, "atnit", "V") && lauseUse(care, "ávvir", "N")) care.forceTag = "Sg+Acc"; } else {
        // pitää / tykätä + -sta = liikot + illatiivi; muuten pitää = doallat (piti puheen = doalai sártni)
        const obj = after.some((x, j) => x.pick?.pos === "N" && /\+(Gen|Par)$/.test(cellOf(x)) && after[j + 1]?.pick?.pos !== "N" && after[j + 1]?.post == null);
        // pitää jotakin jonakin = atnit (pitävät niukkuutta vaikeutena = atnet vátnivuođa váttisvuohtan), ei ajan essiivi
        const asWhat = base === "pitää" && after.concat(before).some((x) => x.pick?.pos === "N" && /\+Ess$/.test(cellOf(x)) && !/(tai|päivä|viikko|vuot|vuon|ilta|aamu|yö|kerta|aika|kesä|talve|syksy|kevää|joulu|juhla)/.test(x.word))
          && after.concat(before).some((x) => /\+Par$/.test(cellOf(x)) && ["N", "Pron"].includes(x.pick.pos));
        const span = []; for (const x of [...before.filter((y) => !isFinite(y)), ...after]) span.push(x);
        const DEM = wordMap({ siitä: "dasa", tästä: "dása", tuosta: "duosa" });
        const ela = span.filter((x) => (/(^|\+)Ela$/.test(cellOf(x)) || DEM[x.word] || x.nameTag === "Sg+Loc" && /(sta|stä)$/.test(x.raw)) && !["lähtien", "alkaen", "asti", "saakka"].includes(tokens[tokens.indexOf(x) + 1]?.word));
        if (ela.length && (!obj || base === "tykätä") && !after.some((x) => ["kiinni", "kiirettä", "hauskaa"].includes(x.word))) {
          lauseUse(t, "liikot", "V");
          for (const x of ela) {
            const nx = tokens[tokens.indexOf(x) + 1], attr = nx?.pick?.pos === "N" && cellOf(nx).endsWith("Ela");
            if (DEM[x.word]) fix(x, attr ? { __proto__: null, siitä: "dan", tästä: "dán", tuosta: "duon" }[x.word] : DEM[x.word]);
            else if (x.nameTag) { const f = lauseNameForm(x.nameBase, "Sg+Ill"); if (f) { x.nameForm = f; x.nameTag = "Sg+Ill"; } }
            else if (attr && x.pick.pos !== "N") continue;
            else if (cellOf(x).startsWith("Minen")) x.forceTag = "Inf";
            else x.forceTag = x.pick.pos === "Pron" && LAUSE_PRONOUN[x.pick.base] ? "Ill" : (cellOf(x).startsWith("Pl") || x.pick.base === "uutiset" ? "Pl" : "Sg") + "+Ill";  // pidän uutisista = liikon ođđasiidda
          }
        } else if (base === "pitää") lauseUse(t, asWhat ? "atnit" : "doallat", "V");
      }
    } else if (t.pick.pos === "V" && /^(puhua|kertoa|keskustella|jutella|kirjoittaa|laulaa|tietää|kysyä|haaveilla|unelmoida|valittaa|lukea)$/.test(base)) {
      // Puhua jostakin = hupmat birra (Hän puhuu minusta = Son hupmá mu birra, kertoi matkasta = muitalii mátkki birra; yötyö 09.12.)
      const toGen = (x, post) => {
        x.forceTag = x.pick.pos === "Pron" && LAUSE_PRONOUN[x.pick.base] ? "Gen" : (cellOf(x).startsWith("Pl") || x.pick.base === "uutiset" ? "Pl" : "Sg") + "+Gen";
        x.addPost = post ? "birra" : "";
      };
      for (let x of after) {
        if (x.punct) break;
        const dem = { __proto__: null, siitä: "dan birra", tästä: "dán birra", tuosta: "duon birra" }[x.word];
        if (dem && !(tokens[tokens.indexOf(x) + 1]?.pick?.pos === "N")) { fix(x, dem); break; }
        if (!x.pick?.cell || x.post != null || x.fixed) continue;
        if (!/(^|\+)Ela$/.test(cellOf(x)) || !["N", "Pron"].includes(x.pick.pos)) continue;
        const nx = tokens[tokens.indexOf(x) + 1];
        if (nx && /(^|\+)Ela$/.test(cellOf(nx)) && nx.pick?.pos === "N") continue;  // määrite: vanhasta talosta -> vain pääsana saa birra
        if (["lähtien", "alkaen", "asti", "saakka"].includes(nx?.word)) continue;
        { const y = tokens.indexOf(x) - 1, a = tokens[y]?.word === "ja" ? tokens[y - 1] : null, f = a?.nameTag === "Sg+Loc" && a.nameBase && /(sta|stä)$/.test(a.raw) && lauseNameForm(a.nameBase, "Sg+Gen");
          if (f) { a.nameForm = f; a.nameTag = "Sg+Gen"; } }  // Biretistä ja koirasta = Bireha ja beatnaga birra
        // Rinnastus: koirista ja kissoista = beatnagiid ja gáhtuid birra, birra vain viimeisen perässä (B170-149)
        { let k = tokens.indexOf(x) + 1;
          while (tokens[k] && (["ja", "sekä", "tai", "eikä"].includes(tokens[k].word) || tokens[k].punct && /^\s*,\s*$/.test(tokens[k].punct))) {
            let m = k + 1; while (tokens[m]?.pick?.pos === "A" && /(^|\+)Ela$/.test(cellOf(tokens[m]))) m++;
            const y = tokens[m];
            if (!y || y.fixed || y.post != null || !/(^|\+)Ela$/.test(cellOf(y)) || !["N", "Pron"].includes(y.pick?.pos)) break;
            toGen(x, false); toGen(y, true); x = y; k = m + 1;
          }
          if (x.addPost === "birra") break; }
        toGen(x, true);  // uutisista = ođđasiid birra (vain monikko)
        break;
      }
    }

    // Omistusliitteinen sana monikon verbin subjektina on monikko (ystäväsi arvostavat = du ustibat)
    if (t.px && t.pick.pos === "N" && /^Sg\+(Nom|Gen)$/.test(cellOf(t)) && /\+Pl3$/.test(cellOf(next)) && next.pick.pos === "V") t.pick = { ...t.pick, cell: "Pl+Nom" };
    // hyvin: hui vain adjektiivin ja määrän tai tavan adverbin edellä (hyvin vanha), muuten bures (nukuin hyvin)
    if (t.word === "hyvin" && !(next && !next.punct && (next.pick?.pos === "A" || next.choice?.pos === "A" || /sti$/.test(next.word)
      || ["paljon", "vähän", "usein", "harvoin", "aikaisin", "myöhään", "pian", "kauan"].includes(next.word)))) lauseUse(t, "bures", "Adv");
    // Lukusana, ei samannäköinen substantiivi (viisi = vihtta, ei viđas); kuusi puuna (guossa) vain ilman kelloa ja laskettavaa
    if (base === "viisi" && cellOf(t).startsWith("Sg")) lauseUse(t, "vihtta", "Num");
    // lähteä = vuolgit (äidinkielinen puhuja 4.12.: son ferte vuolgit); mannat = mennä
    if (base === "lähteä") lauseUse(t, "vuolgit", "V");
    // tuskin = illá: báljo vaatii kieltoverbin (ii báljo boađe). päätös = mearrideapmi (ei čovdojupmi)
    if (t.word === "tuskin") lauseUse(t, "illá", "Adv");
    if (base === "päätös" && t.pick.pos === "N") lauseUse(t, "mearrideapmi", "N");
    // tuuli = biegga (ei miella)
    if (base === "tuuli" && t.pick.pos === "N" && !/^tuulel/.test(t.word)) lauseUse(t, "biegga", "N");
    if (base === "kuusi" && cellOf(t) === "Sg+Nom" && (before.some((x) => x.word === "kello") || /Sg\+Par$/.test(cellOf(next)))) lauseUse(t, "guhtta", "Num");
    // Luvun genetiivi: viiden minuutin = viđa minuhta, kuuden kuukauden = guđa mánu (sanakirjan esimerkit)
    if (["viiden", "kuuden"].includes(t.word) && next?.pick?.pos === "N" && /Gen$/.test(cellOf(next)) && lauseUse(t, t.word === "viiden" ? "vihtta" : "guhtta", "Num")) fix(t, t.word === "viiden" ? "viđa" : "guđa");
    // moni substantiivin edellä samassa sijassa: lukusana máŋga genetiivissä (monessa paikassa = máŋgga sajis,
    // monesta kunnasta = máŋgga gielddas); yksinään pronominina máŋggas (moni lähti, monella on)
    if (base === "moni" && next?.pick?.pos === "N" && /^Sg\+(Gen|Ine|Ela|Ill|Ade|Abl|All|Ess|Tra)$/.test(cellOf(t)) && cellOf(next) === cellOf(t)
      && lauseUse(t, "máŋga", "Num")) fix(t, "máŋgga");
    // sataa lunta = muohttit, sataa vettä = arvit
    if (base === "sataa" && t.pick.pos === "V") {
      const w = [next, prev].find((x) => x && ["lunta", "vettä"].includes(x.word));
      if (w && lauseUse(t, w.word === "lunta" ? "muohttit" : "arvit", "V")) fix(w, "");
    }
    // soittaa puhelimella = riŋget (puhelin sisältyy verbiin: soitan puhelimella = mun riŋgen); soittaa soitinta =
    // čuojahit (soitin sisältyy verbiin: mun čuojahan). Pelkkä "soitin johtajalle" jää čuojahit-sanaksi (ihmisen käännös
    // esimerkissä: čuojahin skuvlla jođiheaddjái)
    if (base === "soittaa" && t.pick.pos === "V") {
      const span = [...before, ...after];
      const phone = span.find((x) => x.pick?.base === "puhelin" && /\+(Ade|Ill)$/.test(cellOf(x)) || ["puhelimitse"].includes(x.word));
      const instr = span.find((x) => x.pick?.base === "soitin" && /\+(Par|Gen)$/.test(cellOf(x)));
      if (phone && lauseUse(t, "riŋget", "V")) fix(phone, "");
      else if (instr && lauseUse(t, "čuojahit", "V")) fix(instr, "");
    }
    // käydä jossakin = fitnat (kävin eilen Máhtten luona = fitnen)
    if (base === "käydä" && t.pick.pos === "V" && [...before, ...after].some((x) => x.word === "luona" || ["täällä", "siellä", "tuolla", "kotona", "missä"].includes(x.word)
      || x.pick?.pos === "N" && x.choice?.subtype === "Prop" && /\+(Ine|Ade)$/.test(cellOf(x)) || x.pick?.pos === "N" && (x.choice?.sem === "place" || /^(vessa|suihku|lääkäri|töissä)$/.test(x.pick?.base || "")) && /\+(Ine|Ade)$/.test(cellOf(x))
      || cellOf(x) === "InfMa+Ine")) lauseUse(t, "fitnat", "V");
    // tehdä = dahkat (sanakirjan ensimmäinen bargat = työskennellä; Verbit: preesens -vertailu 08.12., esimerkkilauseissa
    // ihmisten käännökset dagai, dahkat duššin), paitsi tehdä työtä = bargat ja tehdä käsitöitä = duddjot (käsityö
    // sisältyy verbiin: teen käsitöitä = duddjon). sulkea (gokčat: govčča uvssa) ja sanoa (lohkat: Máhtte logai) jäävät
    // ennalleen: ihmisten käännöksissä molempia käytetään
    if (t.pick.pos === "V" && base === "tehdä") {
      const craft = !/Prc/.test(cellOf(t)) && after.find((x) => x.word === "käsitöitä");
      if (craft) { if (lauseUse(t, "duddjot", "V")) fix(craft, ""); }
      else if (!after.some((x) => /^(työ|töi)/.test(x.word))) lauseUse(t, "dahkat", "V");
    }
    // Yksittäiset sanat, joiden yleisin vastine on lauseessa väärä
    // arvoista, arvoissa: arvo, ei arpa (arvat, arvan ovat yksiselitteisiä)
    if (base === "arpa" && t.pick.pos === "N") { const a = (t.analyses || []).find((x) => x.base === "arvo" && x.pos === "N"); if (a) { t.pick = { ...t.pick, base: "arvo", cell: a.cell }; lauseUse(t, "árvu", "N"); } }
    // säästä, säässä: sää, ei purjehtijan säkä (säkästä on yksiselitteinen; B170-151)
    if (base === "säkä" && t.pick.pos === "N") { const a = (t.analyses || []).find((x) => x.base === "sää" && x.pos === "N"); if (a) { t.pick = { ...t.pick, base: "sää", cell: a.cell }; lauseUse(t, "dálki", "N"); } }
    const USE = { __proto__: null, kirje: ["reive", "N"], vaimo: ["eamit", "N"], uutinen: ["ođas", "N"], uutiset: ["ođas", "N"] }[base];
    // asema = stašuvdna (posišuvdna = asema yhteiskunnassa); aurinko laskee = njiedjá (lohkat = laskea lukuja); 25.12.
    if (base === "lippu" && t.pick.pos === "N" && tokens.some((x) => /^(maks|osta|osti|oste|varat|varas|bussi|juna|lento|hinta|laiva|elokuva|teatteri|konsertti|matka)/.test(x.word || ""))) lauseUse(t, "bileahtta", "N");
    if (base === "asema" && t.pick.pos === "N" && !tokens.some((x) => /^(yhteiskunn|oikeudelli|työmarkkin|naisten|naisen|miesten|kielen|saamen|vahva|heikko|johtava|nykyi)/.test(x.word || ""))) lauseUse(t, "stašuvdna", "N");
    if (base === "laskea" && t.pick.pos === "V" && tokens.some((x) => /^(aurinko|kuu)$/.test(x.word || ""))) lauseUse(t, "njiedjat", "V");
    if (USE && t.pick.pos === "N") lauseUse(t, ...USE);
    if (base === "uutiset" && /^Sg/.test(cellOf(t))) t.pick = { ...t.pick, base: "uutinen", cell: cellOf(t).replace("Sg", "Pl") };  // vain monikko: katsoin uutiset = gehččen ođđasiid
    // kauppa sulki, tie suljettiin, sulkea kauppa = giddet; ovi, ikkuna, silmät = gokčat
    if (base === "sulkea" && t.pick.pos === "V" && tokens.some((x) => x.pick?.pos === "N" && /^(kauppa|koulu|raja|tie|toimisto|tehdas|ravintola|kahvila|kirjasto|museo|pankki|apteekki|kokous|tili|yritys)$/.test(x.pick.base)) || base === "sulkea" && t.pick.pos === "V" && !tokens.some((x) => x !== t && x.pick?.pos === "N" && /(Nom|Gen|Par|Acc)$/.test(x.pick.cell || "")) && tokens.some((x) => /^(yhdeltä|kahdelta|kolmelta|neljältä|viideltä|kuudelta|seitsemältä|kahdeksalta|yhdeksältä|kymmeneltä|kello|klo|aikaisin|myöhään)$/.test(x.word || ""))) lauseUse(t, "giddet", "V");
    // Yötesti 11.12. (käyttäjä 11.12.): ommella = goarrut (duddjot = tehdä käsitöitä), kuluttaa rahaa / aikaa = golahit
    // (loaktit = kuluttaa rikki). uni = nagir (sanakirja: nagir = uni, søvn, sleep), paitsi nähdä unta = niehku (12.12.)
    if (t.pick.pos === "V" && base === "ommella") lauseUse(t, "goarrut", "V");
    // neuloa = gođđit (goarrut = ommella); Poro laiduntaa = guohtu, objektin kanssa (laiduntaa poroja) guođohit (25.12.)
    if (t.pick.pos === "V" && base === "neuloa") lauseUse(t, "gođđit", "V");
    if (t.pick.pos === "V" && base === "suunnitella") lauseUse(t, "plánet", "V");
    if (t.pick.pos === "V" && base === "herätä") lauseUse(t, "morihit", "V");
    if (t.pick.pos === "V" && base === "paistaa" && !tokens.some((x) => /^(aurinko|kuu|päivä|tähdet|valo|täysikuu)$/.test(x.word || "")) && tokens.some((x) => x !== t && !x.punct && /^(N|Pron)$/.test(x.pick?.pos || ""))) lauseUse(t, "bassit", "V");
    if (t.pick.pos === "V" && base === "laiduntaa" && !after.some((x) => x.pick?.pos === "N" && /\+(Par|Gen)$/.test(cellOf(x)))) lauseUse(t, "guohtut", "V");
    // Monikko (unien tulkinta) ja unessa = niehku (unelmat); unten mailla = nagir
    if (t.pick.pos === "N" && base === "uni" && ![...before, ...after].some((x) => x.pick?.base === "nähdä")
      && !(/^Pl\+/.test(cellOf(t)) && !(cellOf(t) === "Pl+Gen" && t.word === "unten")) && cellOf(t) !== "Sg+Ine") lauseUse(t, "nagir", "N");
    if (t.pick.pos === "V" && base === "kuluttaa" && after.some((x) => /^(raha|aika)$/.test(x.pick?.base || ""))) lauseUse(t, "golahit", "V");
    // Nominatiivin näköinen objekti (minun pitää ostaa auto = oastit biilla, pese kädet = basa gieđaid, ostan kengät =
    // oasttán gápmagiid): infinitiivin, käskyn tai 1. ja 2. persoonan verbin jälkeen nominatiivi ei voi olla subjekti
    if (["N", "A"].includes(t.pick.pos) && /^(Sg|Pl)\+Nom$/.test(cellOf(t)) && !t.fix) {
      const vi = before.map((x, j) => (x.pick?.pos === "V" ? j : -1)).filter((j) => j >= 0).pop(), v = before[vi], vc = cellOf(v);
      const INTR = ["olla", "tulla", "mennä", "jäädä", "käydä", "pitää", "löytyä", "ilmestyä", "puuttua", "kuulua"];
      // Oma verbi perässä: subjekti (tiedän missä lapset ovat)
      let own = false;
      for (const x of after) { if (x.punct || LAUSE_CONJ.includes(x.word)) break; if (isFinite(x) || x.neg) own = true; }
      let between = vi == null ? [] : before.slice(vi + 1);
      // Rinnasteinen objekti (myin talot ja autot): edellinen objekti on jo vaihdettu
      const jj = between.map((x) => x.word).lastIndexOf("ja");
      if (jj > 0 && between[jj - 1].wasNom) between = between.slice(jj + 1);
      const plain = between.every((x) => !x.punct && !LAUSE_CONJ.includes(x.word) && x.word !== "kuin" && (x.pick?.pos === "A" || x.pick?.pos === "Pron" || /^(Adv|Pcle)$/.test(x.choice?.pos || "") || /^(vielä|taas|myös|jo|aina|usein|eilen|tänään|huomenna|nyt)$/.test(x.word || "") || /(Gen|All|Abl)$/.test(cellOf(x))));
      const must = before.some((x) => x.pick?.pos === "V" && ["pitää", "täytyä"].includes(x.pick.base));
      const nounOk = t.pick.pos === "N" || next?.pick?.pos === "N" && cellOf(next) === cellOf(t);
      if (v && plain && nounOk && !own && !INTR.includes(v.pick.base) && (vc === "Inf" && (must || /^Pl/.test(cellOf(t))) || /^Imprt\+/.test(vc) || (/^(Prs|Prt|Cond)\+(Sg|Pl)[12]$/.test(vc) || /^(Prs|Prt|Cond)\+(Sg|Pl)3$/.test(vc) && /^(hän|he)$/.test(before[vi - 1]?.word || "")) && /^Pl/.test(cellOf(t)))) {
        t.pick = { ...t.pick, cell: cellOf(t).replace("Nom", "Gen") };
        t.wasNom = true;
      }
    }
    if (t.word === "uudelleen" && lauseUse(t, "ođđasit", "Adv")) { t.px = null; t.pick = { base: t.word, cell: null, pos: null }; }
    if (base === "paksu" && t.pick.pos === "A" && !before.concat(after).some((x) => x.choice?.human || LAUSE_PRONOUN[x.pick?.base])) lauseUse(t, "gassat", "A");
    // juuri heti verbin jälkeen tai partisiipin edellä on adverbi (hän lähti juuri, olet juuri lukenut = juste)
    if (t.word === "juuri" && (isFinite(prev) && prev.pick.base !== "olla" || /^PrfPrc/.test(cellOf(next))) && lauseUse(t, "juste", "Adv")) t.pick = { base: t.word, cell: null, pos: null };
    // Viikonpäivä milloin = genetiivi (lauantaina = lávvordaga); maksaa kortilla = komitatiivi
    if (/(maanan|tiis|tors|perjan|lauan|sunnun)taina$|keskiviikkona$/.test(t.word) && t.pick.cell === "Sg+Ess") t.forceTag = "Sg+Gen";
    // joka + ajan substantiivi = juohke + akkusatiivi (joka aamu = juohke iđida, joka päivä = juohke beaivvi; sanakirjan esimerkit; yötyö 10.12.)
    if (prev?.word === "joka" && /^(päivä|aamu|ilta|yö|viikko|kuukausi|vuosi|kesä|talvi|kevät|syksy|viikonloppu|aamupäivä|iltapäivä|maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai)$/.test(base) && /^Sg\+Nom$/.test(cellOf(t) || "")) t.forceTag = "Sg+Acc";
    if (["kortti", "käteinen", "raha"].includes(base) && /\+Ade$/.test(cellOf(t)) && before.concat(after).some((x) => x.pick?.base === "maksaa")) t.forceTag = cellOf(t).slice(0, 2) + "+Com";
    // mitään kiellon objektina = maidege (it galgga lihkahallat maidege); olla-lauseessa mihkkege
    if (t.word === "mitään" && before.some((x) => x.neg) && before.some((x) => x.pick?.pos === "V" && !["olla", "jäädä", "tapahtua", "tulla", "löytyä", "näkyä", "kuulua", "puuttua"].includes(x.pick.base)) && !before.concat(after).some((x) => ["olla", "jäädä", "tapahtua", "löytyä", "näkyä", "puuttua"].includes(x.pick?.base)) && lauseUse(t, "maidege", "Pron")) fix(t, "maidege");
    if (base === "ystävä" && t.pick.pos === "N") lauseUse(t, "ustit", "N");
    if ((base === "parempi" && t.pick.pos !== "N") || (/^parem[pm]/.test(t.word) && next?.pick?.pos === "N" && cellOf(next).slice(-3) === cellOf(t).slice(-3))) { if (lauseUse(t, "buoret", "A")) fix(t, "buoret"); }
    // koko + substantiivi = olles (koko päivän = olles beaivvi), ei koko "sturrodat"
    if (t.word === "koko" && next && !next.punct && (next.pick?.pos === "N" && next.pick.cell !== "Sg+Nom" || next.name) && lauseUse(t, "olles", "A")) fix(t, "olles");
    // varoa jotakin = váruhit + lokatiivi (Varo koiraa = Várut beatnagis; korpus: Várut mastamis, várut heavvaneames; yötyö 10.12.)
    if (base === "varoa" && t.pick.pos === "V") for (const x of after) {
      if (/(^|\+)Par$/.test(cellOf(x)) && ["N", "Pron"].includes(x.pick.pos)) x.forceTag = x.pick.pos === "Pron" && LAUSE_PRONOUN[x.pick.base] ? "Loc" : (cellOf(x).startsWith("Pl") ? "Pl" : "Sg") + "+Loc";
    }
    // pelätä jotakin = ballat + lokatiivi (Goappáin joavkkuin don balat?)
    if (base === "pelätä" && t.pick.pos === "V") for (const x of [...after, ...before]) {
      if (/(^|\+)Par$/.test(cellOf(x)) && ["N", "Pron"].includes(x.pick.pos)) x.forceTag = x.pick.pos === "Pron" && LAUSE_PRONOUN[x.pick.base] ? "Loc" : (cellOf(x).startsWith("Pl") ? "Pl" : "Sg") + "+Loc";
    }
    // siitä = das (se-pronomini), ei verbi siitä "lassánit"; liikot-verbin rektio (dasa) voittaa
    if (t.word === "siitä" && !t.fix && t.choice) {
      if (lauseUse(t, "dat", "Pron")) fix(t, next?.pick?.pos === "N" && /Ela$/.test(cellOf(next)) ? "dan" : "das");
    }
    // sitä = dan (en tiedä sitä); dađi vain vertailussa (sitä parempi)
    if (t.word === "sitä" && t.choice?.sme_lemma === "dađi" && next?.word !== "mieltä" && !/Comp/.test(cellOf(next)) && !/(mpi|mpaa|mmin)$/.test(next?.word || "")
      && lauseUse(t, "dat", "Pron")) fix(t, "dan");
    // Suunnat ja aika 25.12.: vasemmalle = gurutbeallái, oikealla (puolella) = olgešbealde, eteenpäin = ovddosguvlui, aikaisemmin = árabut (tulla, lähteä, herätä)
    // saamen kieli = sámegiella (yhteen), ei "sámi giella"
    if (t.word === "saamen" && !t.punct && next?.pick?.base === "kieli" && !/Pl/.test(cellOf(next)) && lauseUse(next, "sámegiella", "N")) { t.known = true; fix(t, ""); }
    const DIRW = wordMap({ vasemmalle: "gurutbeallái", oikealle: "olgešbeallái", vasemmalla: "gurutbealde", oikealla: "olgešbealde" })[t.word];
    if (DIRW && !(next && next.pick?.pos === "N" && !/^puol/.test(next.word || "") && /(All|Ade)$/.test(cellOf(next)))) { t.known = true; fix(t, DIRW); if (/^puolel(la|le)$/.test(next?.word || "")) { next.known = true; fix(next, ""); } }
    if (t.word === "eteenpäin" && prev?.word === "suoraan") { t.known = true; fix(t, "ovddosguvlui"); }
    if (t.word === "aikaisemmin" && tokens.some((x) => ["tulla", "lähteä", "herätä", "nousta", "saapua"].includes(x.pick?.base))) lauseUse(t, "árabut", "Adv");
    if (t.word === "nuorempi") { t.known = true; fix(t, "nuorat"); }
    if (t.word === "siihen" && ["koskea", "luottaa", "uskoa", "tottua"].includes(prev?.pick?.base)) { t.known = true; fix(t, "dasa"); }
    if (t.word === "kaukana" && prev?.word === "kuinka") { t.known = true; fix(t, "guhkkin"); prev.known = true; fix(prev, "man"); }
    if (t.word === "kotona" || t.word === "kotoa") lauseUse(t, "ruovttus", "Adv");  // kotoa = ruovttus (lähdin kotoa = vulgen ruovttus)
    // minusta tulee opettaja = mus šaddá oahpaheaddji; näyttää väsyneeltä = orrut
    if (base === "tulla" && /Sg3$/.test(cellOf(t)) && prev && /(^|\+)Ela$/.test(cellOf(prev)) && (prev.choice?.human || LAUSE_PRONOUN[prev.pick?.base])
      && next?.choice?.human && /Nom$/.test(cellOf(next))) lauseUse(t, "šaddat", "V");
    if (base === "näyttää" && next?.pick && (next.pick.pos === "A" || next.choice?.pos === "A") && /Abl$/.test(cellOf(next))) lauseUse(t, "orrut", "V");
    // rikki = cuovkkas (meni rikki = manai cuovkkas)
    if (t.word === "rikki") lauseUse(t, "cuovkkas", "Adv");
    // olla oikeassa = leat vuoigadis (hän oli oikeassa = son lei vuoigadis)
    if (t.word === "oikeassa" && next?.pick?.pos !== "N" && before.some((x) => x.pick?.base === "olla")) { if (lauseUse(t, "vuoigadis", "Adv")) fix(t, "vuoigadis"); }
    // Kipeä ruumiinosa = bávččas (jalka kipeä = juolgi bávččas)
    if (base === "kipeä" && /Nom$/.test(cellOf(t)) && next?.pick?.pos === "N" && next.choice && !next.choice.human) lauseUse(t, "bávččas", "A");
    else if (base === "kipeä" && /Nom$/.test(cellOf(t)) && before.some((x) => x.pick?.pos === "N" && x.choice && !x.choice.human && /Nom$/.test(cellOf(x)))) lauseUse(t, "bávččas", "A");
    // Kieli: puhua, osata, oppia saamea = sámegiella
    const LANG = wordMap({ saame: "sámegiella", suomi: "suomagiella", norja: "dárogiella", ruotsi: "ruoŧagiella", englanti: "eaŋgalsgiella", saksa: "duiskkagiella", venäjä: "ruoššagiella" });
    if (t.pick.cell === "Sg+Par" && LANG[base.toLowerCase()] && tokens.some((x) => ["puhua", "osata", "oppia", "opiskella", "ymmärtää", "lukea", "kirjoittaa", "opettaa", "opetella"].includes(x.pick?.base))
      && lauseUse(t, LANG[base.toLowerCase()], "N")) { t.pick = { ...t.pick, pos: "N" }; t.forceTag = "Sg+Acc"; }
    // Iso alkukirjain: maa, ei kieli (Suomi on kaunis = Suopma)
    const LAND = { __proto__: null, suomi: "Suopma", norja: "Norga", ruotsi: "Ruoŧŧa" }[base.toLowerCase()];
    if (LAND && /^\p{Lu}/u.test(t.raw) && /giella$/.test(t.choice?.sme_lemma || "") && next?.pick?.base !== "kieli" && !t.forceTag) lauseUse(t, LAND, "N");
    // suomen kieli = suomagiella (saamen kieli = sámi giella pysyy kahtena sanana)
    if (base === "kieli" && t.pick.pos === "N" && /^Sg/.test(cellOf(t)) && ["suomen", "norjan", "ruotsin", "englannin", "saksan", "venäjän"].includes(prev?.word)) {
      const l = wordMap({ suomen: "suomi", norjan: "norja", ruotsin: "ruotsi", englannin: "englanti", saksan: "saksa", venäjän: "venäjä" })[prev.word];
      if (lauseUse(t, LANG[l], "N") && prev.choice) fix(prev, "");
    }
    // Kiitos ruoasta = giitu biepmu ovddas
    if (t.pick.pos === "N" && /\+Ela$/.test(cellOf(t)) && before[0]?.word === "kiitos" && before.every((x, j) => j === 0 || x.word === "paljon" || ["A", "Pron"].includes(x.pick?.pos))) {
      t.forceTag = cellOf(t).startsWith("Pl") ? "Pl+Gen" : "Sg+Gen"; t.addPost = "ovddas";
    }
    // Olen Suomesta = lean Suomas eret
    if (t.choice?.subtype === "Prop" && !t.choice.human && /Ela$/.test(cellOf(t)) && prev?.pick?.base === "olla" && isFinite(prev) && isBreak(next)) t.addPost = "eret";
  });
  // hänen on mentävä = son ferte mannat (sama kuin hänen täytyy mennä); -ttava-muoto passiivin imperfektistä (mentiin -> mentävä)
  tokens.forEach((t, i) => {
    const v = tokens[i + 1], sb = tokens[i - 1];
    if (t.pick?.base !== "olla" || !/^(Prs|Prt|Cond)\+Sg3$/.test(cellOf(t)) || t.clitic || !v?.word || !/[vt][aä]v[aä]$|v[aä]$/.test(v.word)) return;
    if (!sb || sb.punct || sb.post != null || !/(^|\+)Gen$/.test(cellOf(sb)) || !(LAUSE_PRONOUN[sb.pick.base] || sb.choice?.human)) return;
    const a = lauseFinForms(v.word.slice(0, -3) + "iin").find((x) => x.pos === "V" && x.cell === "Pss+Prt");
    if (!a) return;
    let cand = lauseCandidates(a.base, "V"); if (!cand.length || !lauseUse(t, "fertet", "V")) return;
    if (a.base === "lähteä") cand = [...cand.filter((c) => c.sme_lemma === "vuolgit"), ...cand.filter((c) => c.sme_lemma !== "vuolgit")];
    const per = LAUSE_PERSON[sb.pick.base] || (/^Pl/.test(cellOf(sb)) ? "Pl3" : "Sg3");
    sb.pick = { ...sb.pick, cell: cellOf(sb).replace("Gen", "Nom") };
    t.pick = { base: "täytyä", cell: cellOf(t).replace("Sg3", per), pos: "V" };
    Object.assign(v, { pick: { base: a.base, cell: "Inf", pos: "V" }, candidates: cand, choice: cand[0], known: true, fix: null, forceTag: null });
  });
  // Kiinteät ilmaukset: kuinka monta = galle, vuonna 2000 = jagi 2000, olla naimisissa = leat náitalan, samaa mieltä = ovtta oaivilis
  const set = (x, form) => { if (typeof form === "function") return; x.known = true; x.name = null; x.fix = { form, choice: x.choice }; };
  tokens.forEach((t, i) => {
    const nx = tokens[i + 1];
    // Järjestelmällisen haun korjaukset (B170-036 – -050, 25.12.)
    const PX5 = { __proto__: null, Sg1: "iežan", Sg2: "iežat", Sg3: "iežas", Pl1: "iežamet", Pl2: "iežadet", Pl3: "iežaset" };
    const persBefore = () => { const v = tokens.slice(0, i).reverse().find((x) => x.pick?.pos === "V" && /(Sg|Pl)[123]$/.test(x.pick.cell || "")); return v ? /(Sg|Pl)[123]$/.exec(v.pick.cell)[0] : null; };
    // sinun oma kirjasi = du iežat girji (ei kirjata: registrerii)
    if (/^oma$/i.test(t.word || "") && nx?.pick?.pos === "V" && /(ni|si|mme|nne|nsa|nsä)$/.test(nx.word || "")) {
      const m = /^(.+?)(ni|si|mme|nne|nsa|nsä)$/.exec(nx.word), a = lauseFinForms(m[1]).find((x) => x.pos === "N" && x.cell === "Sg+Nom"), c = a && lauseCandidates(a.base, "N");
      if (c?.length) Object.assign(nx, { pick: { base: a.base, cell: "Sg+Nom", pos: "N" }, px: { __proto__: null, ni: "Sg1", si: "Sg2", mme: "Pl1", nne: "Pl2" }[m[2]] || "Sg3", candidates: c, choice: c[0], known: true, fix: null, forceTag: null }); }
    // näki omat lapsensa = oinnii iežas mánáid (omat kertoo monikon)
    if (/^omat$/i.test(t.word || "") && nx?.px && nx.pick?.pos === "N" && /^Sg\+/.test(nx.pick.cell || "") && persBefore()) nx.pick = { ...nx.pick, cell: "Pl+Nom" };
    // lukee omaa kirjaansa = lohká iežas girjji: ei "Oman" (maa) eikä tuntematon sana, joka piilotti koko vastauksen
    if (/^om(a|an|aa|assa|asta|aan|alla|alta|alle|at|ia|ien|issa|ista|iin|illa|ilta|ille)$/i.test(t.word || "") && nx?.px && nx.pick?.pos === "N") {
      const b = persBefore(), k = PX5[nx.px] ? nx.px : /3$/.test(b || "") ? b : "Sg3"; set(t, PX5[k]); t.ownPx = true; nx.px = null; }
    // rakennan oman talon = huksen iežan viesu (ei maa Oman)
    if (!t.ownPx) if (/^(omaa|oman|omassa|omasta|omaan|omalla|omia|omien|omissa|omista)$/.test(t.word || "") && nx?.pick?.pos === "N" && !nx.px && !/^(minun|sinun|hänen|meidän|teidän|heidän)$/.test(tokens[i - 1]?.word || "") && !/Gen$/.test(tokens[i - 1]?.pick?.cell || "") && persBefore()) set(t, PX5[persBefore()]);
    if ((/^(oman|omaa|omat|omia)$/.test(t.word || "") || t.word === "oma" && /^(minun|sinun|hänen|meidän|teidän|heidän)$/.test(tokens[i - 1]?.word || "")) && !t.fix && nx?.pick?.pos === "N" && !nx.px) { const g = { __proto__: null, minun: "Sg1", sinun: "Sg2", hänen: "Sg3", meidän: "Pl1", teidän: "Pl2", heidän: "Pl3" }[tokens[i - 1]?.word]; if (g || !persBefore()) set(t, PX5[g || "Sg3"]); }
    // minulla on oma talo = mus lea iežan viessu
    if (/^(oma|omat)$/.test(t.word || "") && nx?.pick?.pos === "N" && !nx.px && (/^(on|oli|olisi)$/.test(tokens[i - 1]?.word || "") || /ll[aä]$/.test(tokens[i - 1]?.word || ""))) { const g = { __proto__: null, minulla: "Sg1", sinulla: "Sg2", hänellä: "Sg3", meillä: "Pl1", teillä: "Pl2", heillä: "Pl3" }[tokens[i - (/ll[aä]$/.test(tokens[i - 1].word) ? 1 : 2)]?.word]; if (g) set(t, PX5[g]); }
    // pesi + kohde = basai (pestä, ei pesiä)
    if (t.word === "pesi" && t.pick?.base === "pesiä" && nx && !nx.punct && (/^käte(ni|si|nsä)$/.test(nx.word || "") || nx.pick?.pos === "N" && /(Gen|Par|Pl\+Nom)$/.test(cellOf(nx)))) set(t, "basai");
    // näen itseni = oainnán iežan
    if (/^itse(ni|si|nsä|mme|nne)$/.test(t.word || "") && persBefore()) set(t, { __proto__: null, ni: "iežan", si: "iežat", nsä: /^Pl/.test(persBefore()) ? "iežaset" : "iežas", mme: "iežamet", nne: "iežadet" }[t.word.slice(4)]);
    // pesen käteni = basan iežan gieđaid, nosti kätensä = loktii iežas gieđa
    { const h = /^käte(ni|si|nsä)$/.exec(t.word || ""), v = h && tokens.slice(0, i).reverse().find((x) => x.pick?.pos === "V")?.pick.base.replace("pesiä", "pestä");
      if (h && /^(pestä|nostaa|ojentaa|kuivata|laskea)$/.test(v || "")) set(t, `${{ __proto__: null, ni: "iežan", si: "iežat", nsä: "iežas" }[h[1]]} ${/^(pestä|kuivata)$/.test(v) ? "gieđaid" : "gieđa"}`); }
    // He näkevät toisensa = Sii oidnet guhtet guimmiideaset (oli "iežaset nuppi"); verbi ensin, ei "toisensa perään"
    if (/^toise(nsa|mme|nne)$/.test(t.word || "") && /^Pl/.test(persBefore() || "") && tokens[i - 1]?.pick?.pos === "V" && !/^(perään|jälkeen|luo|luokse|kanssa|viereen|vieressä|kimppuun)$/.test(nx?.word || "") && (!nx || nx.punct || nx.name || /^\p{Lu}/u.test(nx.raw || "") || nx.pick?.pos !== "N")) set(t, "guhtet guimmiidea" + { __proto__: null, nsa: "set", mme: "met", nne: "ttet" }[t.word.slice(5)]);
    if (/^toisia(an|mme|nne)$/.test(t.word || "")) set(t, "guhtet guimmiidea" + { __proto__: null, an: "set", mme: "met", nne: "ttet" }[t.word.slice(6)]);
    // toisilleen, toisistaan, toistensa kanssa (oli "iežaset nubbi"); puhua toisilleen = hupmat guhtet guimmiideasetguin
    { const r = /^tois(ille|ista)(en|mme|nne|an)$/.exec(t.word || ""), P = { __proto__: null, en: "set", an: "set", nsa: "set", mme: "met", nne: "ttet" }, k = /^toiste(nsa|mme|nne)$/.exec(t.word || "");
      if (r) { const talk = tokens.slice(0, i).some((x) => /^(puhua|jutella|keskustella)$/.test(x.pick?.base || "")); set(t, r[1] === "ista" ? "guhtet guimmiinea" + P[r[2]] : talk ? `guhtet guimmiidea${P[r[2]]}guin` : "guhtet guimmiidasa" + P[r[2]].replace(/^tt/, "d")); }
      if (k && nx?.word === "kanssa") { set(t, `guhtet guimmiidea${P[k[1]]}guin`); set(nx, ""); } }
    // Auto ei käynnisty = Biila ii álgge (oli "johtui boahtit")
    if (t.pick?.base === "käynnistyä" && !t.fix) lauseUse(t, "álgit", "V");
    // Vaatteet: Pue takki päälle, Laita kengät jalkaan = coggat ilman postpositiota; Ota takki pois päältä = nuollat; Pue päällesi = gárvodit (B170-163)
    // Pukevat vaatteet ovat kalliita, Ostin pukevat housut: adjektiivi jää (ei "cogget")
    if (/^(pukevat|riisuvat)$/.test(t.word || "") && t.pick?.pos !== "V" && tokens[i - 1]?.pick?.pos !== "V" && (i || !(nx?.pick?.pos === "N" && /^Pl/.test(nx.pick.cell || "")))) { const a = (t.analyses || []).find((x) => x.pos === "V" && x.cell === "Prs+Pl3"); if (a) { t.pick = a; lauseUse(t, t.word === "pukevat" ? "coggat" : "nuollat", "V"); } }
    if (/^(pukea|puida|laittaa|panna|vetää|ottaa|riisua)$/.test(t.pick?.base || "") && t.pick.pos === "V" && !t.fix) {
      const LW = /(takki|kenkä|vaate|vaatteet|hattu|pipo|lakki|hansikas|käsine|kinnas|lapanen|rukkanen|sukka|housut|farkut|paita|pusero|mekko|hame|huivi|saapas|kypärä|vyö|puku|silmälasit|lasit|haalari|liivi|neule)$/;
      const sj = tokens.slice(i + 1), e0 = sj.findIndex((x) => x.punct && /[.;:!?,]/.test(x.punct)), sp = e0 < 0 ? sj : sj.slice(0, e0), ob = sp.find((x) => x.pick?.pos === "N" && LW.test(x.pick.base || "")) || tokens.slice(0, i).find((x) => x.pick?.pos === "N" && LW.test(x.pick.base || ""));
      const at = sp.find((x) => /^(päälle(en|ni|si|nsä|mme|nne)?|ylle(en|ni|si|mme|nne)?|jalkaan(i|sa|si|mme|nne)?|jalkoihin(sa|si|ni)?|käteen(i|sa|si)?|käsiin(sä|si|ni)?|päähän(i|sä|si)?|kaulaan(i|sa|si)?)$/.test(x.word || "")), off = sp.find((x) => /^(päältä(än|ni|si|mme|nne)?|yltä(än|ni|si)?|jalasta(an|ni|si)?|jaloista(an|ni|si)?|kädestä(än|ni|si)?|käsistä(än|ni|si)?|päästä(än|ni|si)?|kaulasta(an|ni|si)?)$/.test(x.word || "")), pois = sp.find((x) => x.word === "pois");
      const b0 = t.pick.base, drop = (x) => { if (x) set(x, ""); };
      if (b0 === "puida" && ob) { const a = (t.analyses || []).find((x) => x.base === "pukea" && x.pos === "V"); if (a) t.pick = a; lauseUse(t, "coggat", "V"); drop(at); }
      else if (b0 === "pukea" && ob) drop(at);
      else if (b0 === "pukea" && at && !sp.some((x) => x.pick?.pos === "N" && x !== at)) { lauseUse(t, "gárvodit", "V"); drop(at); }
      else if (/^(laittaa|panna|vetää)$/.test(b0) && ob && at) { lauseUse(t, "coggat", "V"); drop(at); }
      else if (b0 === "ottaa" && ob && off) { lauseUse(t, "nuollat", "V"); drop(off); drop(pois); }
      else if (b0 === "riisua" && ob) { drop(off); drop(pois); }
    }
    if (t.word === "kahden" && /(^|\+)Gen$/.test(nx?.pick?.cell || "")) set(t, "guovtti");
    if (/^(kuinka|miten)$/.test(t.word || "") && nx?.word === "kauan") { set(t, "man"); set(nx, "guhká"); }
    { const l = { __proto__: null, suomeksi: "suomagillii", saameksi: "sámegillii", pohjoissaameksi: "davvisámegillii", norjaksi: "dárogillii", ruotsiksi: "ruoŧagillii", englanniksi: "eaŋgalasgillii" }[t.word]; if (l) set(t, l); }
    { const f = { __proto__: null, satu: "máinnas", sadun: "máidnasa", satua: "máidnasa", sadut: "máidnasat", satuja: "máidnasiid" }[t.word]; if (f) set(t, f); }
    // missä asun = gos orun (ei asu); nousen seitsemältä = lihkan (ei geavan); päiväkoti = mánáidgárdi; hän tuli juuri = aiddo
    if (t.word === "asun" && t.pick?.pos === "N" && /^(missä|jossa|siellä|täällä|minä|jos|että|koska|kun)$/.test(tokens[i - 1]?.word || "")) set(t, "orun");
    if (t.pick?.base === "nousta" && t.choice?.sme_lemma !== "lihkkat" && tokens.some((x) => /^(kello|aikaisin|varhain|myöhään|aamulla|aamuisin|sängystä|vuoteesta|ylös|puoli)$/.test(x.word || "") || /^(seitsemältä|kuudelta|viideltä|kahdeksalta|yhdeksältä)$/.test(x.word || "")) && !tokens.some((x) => /^(portaita|portaat|bussiin|autoon|junaan|hinta|hinnat|vuorelle)$/.test(x.word || ""))) lauseUse(t, "lihkkat", "V");
    if (t.pick?.base === "päiväkoti") lauseUse(t, "mánáidgárdi", "N");
    if (t.word === "juuri" && !t.fix && tokens[i - 1]?.pick?.pos === "V" && /^Prt/.test(cellOf(tokens[i - 1])) && (!nx || nx.punct)) set(t, "aiddo");
    // …, mutta perheeni asuu = muhto mu bearaš orru
    if (t.px === "Sg1" && /^(mutta|ja|sillä|koska|että|jos|kun)$/.test(tokens[i - 1]?.word || "") && t.pick?.pos === "N" && t.pick.cell === "Sg+Gen" && nx?.pick?.pos === "V" && /Sg3$/.test(cellOf(nx))) t.forceTag = "Sg+Nom";
    // Nainen, joka tulee = Nisu, gii boahtá
    // Lapset ovat pieniä, nuoria = smávvát, nuorat (oli smávvet, báttit)
    if (/^(pieniä|nuoria)$/.test(t.word || "") && !t.fix && tokens.slice(Math.max(0, i - 2), i).some((x) => x.pick?.base === "olla") && (!nx || nx.punct || /^(ja|mutta|vielä|tai)$/.test(nx.word || ""))) set(t, t.word === "nuoria" ? "nuorat" : "smávvát");
    if (t.word === "nainen" && t.pick?.base === "naida") set(t, "nisu");
    if (t.word === "joka" && /^,/.test(tokens[i - 1]?.punct || "") && tokens[i - 2]?.word === "nainen") set(t, "gii");
    if (t.word === "ystäväni" && tokens.slice(0, i).some((x) => /^(on|oli)$/.test(x.word || "")) && (!nx || !nx.word)) set(t, "mu ustit");
    // ilman minua = mu haga, ilman uutta autoa = ođđa biilla haga
    if (t.word === "ilman" && nx) {
      const p = { __proto__: null, minua: "mu", sinua: "du", häntä: "su", meitä: "min", teitä: "din", heitä: "sin" }[nx.word], n2 = tokens[i + 2];
      if (p) { set(t, p); set(nx, "haga"); }
      else if (nx.pick?.pos === "A" && n2?.pick?.pos === "N" && /Par$/.test(n2.pick.cell || "") && !n2.fix) { set(t, ""); n2.addPost = "haga"; }
      else if (nx.pick?.pos === "N" && /Par$/.test(nx.pick.cell || "") && !nx.fix && !nx.name) {
        const last = n2?.word === "ja" && tokens[i + 3]?.pick?.pos === "N" && /Par$/.test(tokens[i + 3].pick.cell || "") && !tokens[i + 3].fix ? tokens[i + 3] : nx;
        set(t, ""); last.addPost = "haga"; for (const x of [nx, last]) x.forceTag = cellOf(x).replace("Par", "Gen");
      }
    }
    // Taloissa asuu ihmisiä = Viesuin orrot olbmot (monikon partitiivi on tekijä)
    if (/^(asua|elää|leikkiä|istua|nukkua|seisoa|opiskella)$/.test(t.pick?.base || "") && /^(Prs|Prt)\+Sg3$/.test(cellOf(t)) && nx?.pick?.pos === "N" && cellOf(nx) === "Pl+Par" && !tokens.slice(0, i).some((x) => /(^|\+)Nom$/.test(cellOf(x)))) { t.pick = { ...t.pick, cell: cellOf(t).replace("Sg3", "Pl3") }; nx.forceTag = "Pl+Nom"; }
    if (t.word === "kaikesta" && tokens[i - 1]?.word === "kiitos") set(t, "buot ovddas");
    // Mihin aikaan = goas (oli Masa áigge, Gosa áigge; B170-165)
    if (t.word === "mihin" && nx?.word === "aikaan") { set(t, i === 0 || /[.!?]/.test(tokens[i - 1]?.punct || "") ? "Goas" : "goas"); set(nx, ""); }
    // mihin + liikeverbi = gosa (Mihin sinä menet = Gosa don manat), muuten masa (mihin tarvitset = masa; yötyö 10.12.)
    else if (/^mihin(kä|ka)?$/.test(t.word) && tokens.some((x) => /^(mennä|tulla|lähteä|ajaa|kävellä|muuttaa|juosta|lentää|matkustaa|kulkea|soutaa|hiihtää|palata|siirtyä|viedä|tuoda|panna|laittaa|piilottaa|kadota|hävitä|pudota|saapua|jäädä|asettua)$/.test(x.pick?.base || "")))
      set(t, (i === 0 || /[.!?]/.test(tokens[i - 1]?.punct || "") ? "Gosa" : "gosa") + (t.word.endsWith("kä") || t.word.endsWith("ka") ? "go" : ""));
    // ketään: objektina ovttage (eat dárbbaš eretcealkit ovttage), olla-lauseessa oktage (kieltolauseessa)
    if (t.word === "ketään" && tokens.slice(0, i).some((x) => x.neg || x.word === "älä" || x.negImp)) set(t, tokens.some((x) => x.pick?.base === "olla" && !/^PrfPrc/.test(tokens[tokens.indexOf(x) + 1]?.pick?.cell || "")) ? "oktage" : "ovttage");
    if (t.word === "vuonna" && nx?.num) set(t, "jagi");
    // Voi! / Voi ei! / Voi, … / Voi voi = vuoi (ei verbi voida eikä voi "vuodja"; 25.12.)
    if (t.word === "voi" && (i === 0 || tokens[i - 1]?.punct || tokens[i - 1]?.word === "voi") && (!nx || nx.punct && /^[!,.…]/.test(nx.punct) || /^(voi|että)$/.test(nx.word) || nx.neg === "ei" && (!tokens[i + 2] || tokens[i + 2].punct))) set(t, i === 0 || /[.!?]/.test(tokens[i - 1]?.punct || "") ? "Vuoi" : "vuoi");
    // Missä talossa asut? = Guđe viesus orut (ei "gos viesus"); mihin kouluun = guđe skuvlii
    if (/^(missä|mistä|mihin|millä|miltä|mille)$/.test(t.word) && nx?.pick?.pos === "N" && { __proto__: null, "missä": /Ine$/, "mistä": /Ela$/, mihin: /Ill$/, "millä": /Ade$/, "miltä": /Abl$/, mille: /All$/ }[t.word].test(nx.pick.cell || "") && !/^(aika|tapa|keino|hinta|tavalla|puoli)$/.test(nx.pick.base || "")) set(t, i === 0 || /[.!?]/.test(tokens[i - 1]?.punct || "") ? "Guđe" : "guđe");
    // Tulen viideltä, puoli kuudelta = diibmu vihtta, diibmu beal guhtta (kellonaika; ei "viideltä lapselta"; 26.12.)
    { const H = wordMap({ yhdeltä: "okta", kahdelta: "guokte", kolmelta: "golbma", neljältä: "njeallje", viideltä: "vihtta", kuudelta: "guhtta", seitsemältä: "čieža", kahdeksalta: "gávcci", yhdeksältä: "ovcci", kymmeneltä: "logi", yhdeltätoista: "oktanuppelohkái", kahdeltatoista: "guoktenuppelohkái" })[t.word], pv = tokens[i - 1];
      if (H && !(nx && !nx.punct && /(lta|ltä)$/.test(nx.word)) && !tokens.some((x) => /^(saada|ostaa|kysyä|pyytää|viedä|varastaa|lainata|ottaa)$/.test(x.pick?.base || "")) && !/^(noin|yli|alle)$/.test(pv?.word || "")) {
        if (pv?.word === "puoli") set(pv, "diibmu beal");
        set(t, /^(kello|klo|puoli)$/.test(pv?.word || "") ? H : `diibmu ${H}`);
      } }
    // tänne = deike (teksteissä 1 163 kertaa, deikke 50; sama kuin norjassa ja englannissa)
    if (t.word === "tänne" && !t.userChoice && t.choice?.sme_lemma === "deikke") set(t, i === 0 ? "Deike" : "deike");
    // täten = dákko bokte (julistavat täten = julggaštit dákko bokte; 25.12.)
    if (t.word === "täten" && !t.userChoice) set(t, i === 0 ? "Dákko bokte" : "dákko bokte");
    // istu alas ja … = čohkán (istuutua), ei istumassa oleminen
    if (t.word === "istu" && nx?.word === "alas") { set(t, i === 0 ? "Čohkán" : "čohkán"); set(nx, ""); }
    // Máhtten kanssa = Máhtiin
    if (t.nameTag === "Sg+Gen" && nx?.withPost) { const f = lauseNameForm(t.nameBase, "Sg+Com"); if (f) { t.nameForm = f; t.nameTag = "Sg+Com"; } }
    // Verbin rektio nimelle: tapasin Ánnen = deaivvadin Ánniin, pidän Biretistä = liikon Birehii, puhun Biretistä = Bireha birra
    if (t.nameTag && t.nameBase && (!nx || nx.punct)) {
      const v = tokens.slice(0, i).reverse().find((x) => x.pick?.pos === "V"), l = v?.choice?.sme_lemma, put = (tag, post = "") => { const f = lauseNameForm(t.nameBase, tag); if (f) { t.nameForm = f + post; t.nameTag = tag; } };
      if (t.nameTag === "Sg+Gen" && l === "deaivvadit") put("Sg+Com");
      else if (/(sta|stä)$/.test(t.raw) && /^(pitää|tykätä)$/.test(v?.pick?.base || "")) put("Sg+Ill");
      else if (/(sta|stä)$/.test(t.raw) && /^(puhua|kertoa|jutella|kirjoittaa|lukea)$/.test(v?.pick?.base || "")) {
        put("Sg+Gen", " birra");
        // Biretistä ja Máhtesta = Bireha ja Máhte birra (B170-149)
        const a = tokens[i - 1]?.word === "ja" ? tokens[i - 2] : null, f = a?.nameTag === "Sg+Loc" && a.nameBase && /(sta|stä)$/.test(a.raw) && lauseNameForm(a.nameBase, "Sg+Gen");
        if (f) { a.nameForm = f; a.nameTag = "Sg+Gen"; } else if (a?.addPost === "birra") a.addPost = "";
      }
    }
    // tänä vuonna = dán jagi, viime vuonna = diibmá, ensi vuonna = boahtte jagi (sanakirjan esimerkit)
    const YEAR = nx?.word === "vuonna" && wordMap({ tänä: ["dán", "jagi"], viime: ["diibmá", ""], ensi: ["boahtte", "jagi"] })[t.word];
    if (YEAR) { set(t, YEAR[0]); set(nx, YEAR[1]); }
    // ensi / viime torstaina, viikolla = boahtte / mannan duorastaga (lauseen alussa Ensi oli "šat eambbo", viime "diibmá")
    if (/^(ensi|viime)$/.test(t.word) && /^((maanan|tiis|tors|perjan|lauan|sunnun)taina|keskiviikkona|viikolla|viikonloppuna|kuussa)$/.test(nx?.word || "")) set(t, t.word === "ensi" ? "boahtte" : "mannan");
    if (t.word === "ensi" && /^(kesänä|talvena|syksynä|keväänä|yönä)$/.test(nx?.word || "")) set(t, "boahtte");
    // Ensi torstaina tulen. = boađán (ei tuli-sanan genetiivi dola)
    if (t.word === "tulen" && /(taina|keskiviikkona|viikolla|huomenna|kesänä|talvena|syksynä|keväänä|illalla|aamulla|viisi|kuusi|yksi|kaksi|kolme)$/.test(tokens[i - 1]?.word || "") && !tokens.some((x) => x !== t && x.word !== "ensi" && (x.neg || x.pick?.pos === "V" && /^(Prs|Prt|Cond|Pot|Imprt|Pss)\+/.test(x.pick.cell || "")))) set(t, "boađán");
    // sinä vuonna = dan jagi (ei don); koska on tulossa pimeä = šaddá seavdnjat
    if (t.word === "sinä" && /^(päivänä|vuonna|iltana|talvena|kesänä|yönä|syksynä|keväänä|aamuna)$/.test(nx?.word || "")) { set(t, "dan"); set(nx, { __proto__: null, päivänä: "beaivvi", vuonna: "jagi", iltana: "eahkeda", talvena: "dálvvi", kesänä: "geasi", yönä: "ija", syksynä: "čavčča", keväänä: "giđa", aamuna: "iđida" }[nx.word]); }
    if (t.word === "minusta" && /^(sanoa|puhua|kertoa|ajatella)$/.test(tokens.slice(0, i).reverse().find((x) => x.pick?.pos === "V")?.pick?.base || "") && !tokens.slice(0, i).every((x) => !x.pick)) set(t, "mu birra");
    if (t.word === "samana" && /^(päivänä|vuonna|iltana|viikonloppuna|talvena|kesänä|yönä)$/.test(nx?.word || "")) { set(t, "seamma"); set(nx, { __proto__: null, päivänä: "beaivvi", vuonna: "jagi", iltana: "eahkeda", viikonloppuna: "vahkkoloahpa", talvena: "dálvvi", kesänä: "geasi", yönä: "ija" }[nx.word]); }
    if (t.word === "tänä" && nx?.word === "iltana") { set(t, "odne"); set(nx, "eahkes"); }
    if (t.word === "totta" && nx?.word === "kai") { set(t, "dieđusge"); set(nx, ""); }
    // olen ollut = lean leamaš (perfektin partisiippi; generaattorin ensimmäinen muoto lean on preesens)
    if ((t.word === "ollut" || t.word === "olleet") && tokens.slice(0, i).some((x) => x.pick?.base === "olla")) set(t, "leamaš");
    // kolmen aikaan = golmma áigge: lukusana genetiivissä
    if (t.word === "aikaan" && tokens[i - 1]?.choice?.id && /Gen$/.test(tokens[i - 1].pick?.cell || "") && tokens[i - 1].pick?.pos === "Num") {
      const nm = tokens[i - 1], g = (() => { try { const par = loadWord(nm.choice.id).paradigm; const f = par.get("Sg+Gen") || par.get("Gen"); return Array.isArray(f) ? f[0] : typeof f === "string" ? f : f?.[0]?.surface; } catch (e) { return null; } })();
      if (g) set(nm, typeof g === "string" ? g : g.surface || "");
    }
    // Äidinkielisen puhujan vastaukset 4.12.2026
    if (t.word === "voin" && nx?.word === "hyvin") { set(t, "veaján"); set(nx, "bures"); }
    if (t.word === "minuun" && nx?.word === "sattuu") { set(t, "mus"); set(nx, "lea bávččas"); }
    if (t.word === "olen" && nx?.word === "pahoillani") { set(t, "vuoi"); set(nx, "váivi"); }  // ei suoraa vastinetta; osanotto = válddán oasi
    if (t.word === "pidä" && nx?.word === "hauskaa") { set(t, "návddaš"); set(nx, ""); }
    if (t.word === "nähdään") set(t, "oaidnalit");  // kaksi: oaidnaletne
    if (t.word === "terveisiä" && nx?.word === "kotiin") set(t, "dearvvuođat");
    if (t.word === "kotiin" && tokens.some((x) => /^unoh(d|t)/.test(x.word || ""))) set(t, "ruovttus");  // Unohdin puhelimeni kotiin (25.12.)
    if (t.word === "paljonko") set(t, "man ollu");
    if (/^-?vuotias$/.test(t.word || "") && /^\d+$/.test(tokens[i - 1]?.word || tokens[i - 1]?.raw || "")) set(t, "jagi boaris");
    if (t.word === "minua" && /^janott(aa|i)$/.test(nx?.word || "")) { set(t, "mus"); set(nx, nx.word === "janotti" ? "lei goiku" : "lea goiku"); }
    // Olen nälkäinen ja janoinen = Mus lea nealgi ja goiku: pari käännetään yhdessä samalla rakenteella kuin pelkkä janoinen
    const HT = /^(janoi|nälkäi)(nen|sia|siä|set)$/, h1 = HT.exec(t.word || "")?.[1], h2 = h1 && nx?.word === "ja" && HT.exec(tokens[i + 2]?.word || "")?.[1], pair = !!h2 && h1 !== h2 && !t.fix && !tokens[i + 2].fix && !(tokens[i + 3]?.pick?.pos === "N"), goiku = h1 === "nälkäi" ? "nealgi" : "goiku";
    // on nälkäinen = lea nelgon (nealggas on "aina nälkäinen"; SIKOR ja verkkotekstit 28 / 3); on janoinen = -s lea goiku
    if ((/^janoi(nen|sia)$/.test(t.word || "") || pair) && !(nx?.pick?.pos === "N") && tokens[i - 1]?.pick?.base === "olla" && /^(Prs|Prt)/.test(cellOf(tokens[i - 1])) && tokens[i - 2]?.pick?.pos === "N" && /\+Nom$/.test(cellOf(tokens[i - 2]))) {
      tokens[i - 2].forceTag = cellOf(tokens[i - 2]).replace("Nom", "Loc"); set(tokens[i - 1], /^Prt/.test(cellOf(tokens[i - 1])) ? "lei" : "lea"); set(t, goiku); if (pair) set(tokens[i + 2], h2 === "nälkäi" ? "nealgi" : "goiku");
    }
    if (!pair && /^nälkäi(nen|set|siä|nenkö)$/.test(t.word || "") && !t.fix && !(nx?.pick?.pos === "N") && tokens.slice(0, i).some((x) => x.pick?.base === "olla")) set(t, "nelgon");
    // Olen janoinen, Hän oli janoinen, Oletko janoinen? = Mus lea goiku, Sus lei goiku, Leago dus goiku?
    if ((/^janoi(nen|sia)$/.test(t.word || "") || pair) && !t.fix && !(nx?.pick?.pos === "N")) {
      const v = tokens[i - 1]?.neg ? null : tokens[i - 1], m = /^(Prs|Prt)\+((?:Sg|Pl)[123])$/.exec(v?.pick?.base === "olla" && cellOf(v) || ""), p = tokens[i - 2], alone = !p || p.punct || /^(kun|jos|että|koska|sillä|mutta|ja|vaikka)$/.test(p.word || "");
      const n = v?.word === "ole" && p?.neg && LAUSE_NEG_PERSON[p.neg], q = tokens[i - 3];  // En ole janoinen = Mus ii leat goiku
      if (/^(Sg|Pl)3$/.test(n || "") && q?.pick?.pos === "N" && /\+Nom$/.test(cellOf(q))) {
        q.forceTag = cellOf(q).replace("Nom", "Loc"); p.neg = null; set(p, "ii"); set(v, "leat"); set(t, goiku);  // Lapsi ei ole janoinen = Mánás ii leat goiku
      } else if (n && (!q || q.punct || /^(minä|mä|sinä|sä|hän|me|te|he)$/.test(q.word || "")) && !p.clitic) {
        if (q && !q.punct) set(q, "");
        p.neg = null; set(p, `${{ __proto__: null, Sg1: "mus", Sg2: "dus", Sg3: "sus", Pl1: "mis", Pl2: "dis", Pl3: "sis" }[n]} ii`); set(v, "leat"); set(t, goiku);
      } else if (m && (alone || /^(minä|mä|sinä|sä|hän|me|te|he)$/.test(p.word || ""))) {
        const loc = { __proto__: null, Sg1: "mus", Sg2: "dus", Sg3: "sus", Pl1: "mis", Pl2: "dis", Pl3: "sis" }[m[2]], be = m[1] === "Prt" ? "lei" : "lea", ask = v.clitic === "ko" || v.clitic === "kö";
        if (!alone) set(p, "");
        set(v, ask ? `${be}go ${loc}` : `${loc} ${be}`); if (ask) v.clitic = null; set(t, goiku);
      }
      if (pair && t.fix) set(tokens[i + 2], h2 === "nälkäi" ? "nealgi" : "goiku");
    }
    if (t.word === "väsyneeltä" && tokens[i - 1]?.pick?.base === "näyttää") set(t, "váiban");
    if (t.word === "sairas" && tokens[i - 1]?.pick?.base === "olla" && !nx?.pick) set(t, "buozus");  // predikatiivina, ei substantiivin edellä
    // soittaa puhelimella (soitan sinulle) = riŋget; čuojahit on soittimen soittamista
    const RING = /(^|\+)All$/.test(nx?.pick?.cell || "") && wordMap({ soitan: "riŋgen", soitat: "riŋget", soittaa: "riŋge", soittanut: "riŋgen", soittaneet: "riŋgen", soita: "riŋge", soitamme: "riŋget", soitatte: "riŋgebehtet", soittavat: "riŋgejit", soitin: "riŋgejin", soitit: "riŋgejit", soitti: "riŋgii", soitimme: "riŋgiimet", soititte: "riŋgiidet", soittivat: "riŋgeje" })[t.word];
    if (RING) set(t, RING);
    // soitan huomenna / soitti eilen (ei objektia) = riŋget
    else if (t.pick?.base === "soittaa" && t.pick.pos !== "N" && !tokens.some((x) => x !== t && x.pick && (/^(Sg|Pl)\+(Par|Gen|Nom)$/.test(x.pick.cell || "") && x.pick.pos === "N") && tokens.indexOf(x) > i) && !tokens.slice(0, i).some((x) => /^(musiikki|kello|soitin|orkesteri|bändi|yhtye)$/.test(x.pick?.base || ""))) { const RG = wordMap({ soitan: "riŋgen", soitat: "riŋget", soittaa: "riŋge", soitamme: "riŋget", soittavat: "riŋgejit", soitin: "riŋgejin", soitit: "riŋgejit", soitti: "riŋgii", soitimme: "riŋgiimet", soittivat: "riŋgeje" })[t.word]; if (RG) set(t, RG); }
    // on syntynyt = lea riegádan; on kasvanut (jossakin) = lea bajásšaddan; ettei jaksa = ahte ii gille
    if (/^syntyny?t$|^syntyneet$/.test(t.word)) set(t, "riegádan");
    // saamenkieliset uutiset = sámegiel ođđasat (käyttäjän ilmoitus, B170-128)
    if (/^saamenkieli/.test(t.word || "") && /^uuti(nen|set)$/.test(nx?.pick?.base || "")) set(t, "sámegiel");
    // aikaa kuvaava sana + on kulunut = lea gollan (Guokte jagi lea gollan); muuten kulunut = oamis
    if (/^(kulunut|kuluneet)$/.test(t.word) && /^(olla)$/.test(tokens[i - 1]?.pick?.base || "") && !(nx?.pick?.pos === "N") && tokens.slice(0, i - 1).some((x) => /^(aika|vuosi|kuukausi|viikko|päivä|tunti|minuutti)$/.test(x.pick?.base || ""))) set(t, "gollan");
    // Näen vanhempani: verbin jälkeen molemmat vanhemmat (iežan váhnemiid), ei yksikkö
    if (/^vanhempa(ni|si|nsa|mme|nne)$/.test(t.word) && t.pick?.base === "vanhempi" && /^(Prs|Prt|Cond|Inf)/.test(cellOf(tokens[i - 1]) || "") && tokens[i - 1].pick.pos === "V" && tokens[i - 1].pick.base !== "olla") t.forceTag = "Pl+Acc";
    if (/^(kasvanut|kasvaneet)$/.test(t.word) && tokens.some((x) => x !== t && (/Ine|Ade/.test(x.pick?.cell || "") || /^(missä|siellä|täällä)$/.test(x.word || ""))) && !tokens.some((x) => /^(ruoho|kukka|puu|marja|peruna|heinä|sieni|vilja)$/.test(x.pick?.base || ""))) set(t, "bajásšaddan");
    if (t.pick?.base === "muuttaa" && tokens.slice(i + 1, i + 4).some((x) => /(Ill|All)$/.test(x.pick?.cell || "") && x.pick.pos === "N") && !tokens.some((x) => /Par$|Tra$/.test(x.pick?.cell || ""))) lauseUse(t, tokens.some((x) => /^(poronhoitaja|poro|poromies)$/.test(x.pick?.base || "")) ? "johtit" : "fárret", "V");
    if (t.word === "voimaan" && tokens.some((x) => /^(tulla|astua|saattaa|panna)$/.test(x.pick?.base || ""))) set(t, "fápmui");
    { const KJ = /^kaa?rasjo(ella|elta|elle|kee?n|en|ki|kea)$/i.exec(t.word || ""); if (KJ) set(t, { __proto__: null, ella: "Kárášjogas", elta: "Kárášjogas", elle: "Kárášjohkii", en: "Kárášjoga", ki: "Kárášjohka", kea: "Kárášjoga" }[KJ[1].toLowerCase()] || "Kárášjohkii"); }
    if (/^(oppilaille|opiskelijoille)$/.test(t.word)) set(t, t.word === "oppilaille" ? "ohppiide" : "studeanttaide");
    if (/^(siskoni|sisareni)$/.test(t.word) && tokens.slice(0, i).some((x) => /^(on|oli)$/.test(x.word || "")) && (!nx || !nx.word)) set(t, "mu oabbá");
    if (/^laittanut$/.test(t.word) && /^(ruokaa|ruoan|ruuan|illallisen|illallista|lounasta)$/.test(nx?.word || "")) set(t, "ráhkadan");
    if (t.word === "mitä" && nx?.pick?.base === "tapahtua") set(t, "mii");
    // viisi vuotta sitten = vihtta jagi dassái; minuutin päästä = minuhta geahčen
    const pv = tokens[i - 1];
    if (["minuutti", "tunti", "päivä", "viikko", "kuukausi", "vuosi"].includes(pv?.pick?.base)) {
      if (t.word === "sitten" && (/Par$/.test(pv.pick.cell || "") || /^(vuosi|kuukausi|viikko|tunti|hetki|minuutti|päivä)$/.test(pv.word || ""))) set(t, "dassái");
      if (t.word === "päästä" && /Gen$/.test(pv.pick.cell || "")) {
        set(t, "geahčen");
        // Lukusana perusmuodossa: vihtta minuhta geahčen (äidinkielinen puhuja 4.12.; ei viđa minuhta)
        const nm = tokens[i - 2];
        if (nm?.num && nm.choice?.sme_lemma && /Gen$/.test(nm.pick?.cell || "")) set(nm, nm.choice.sme_lemma);
        else if (nm?.pick?.pos === "Num" && nm.choice?.sme_lemma && /Gen$/.test(nm.pick?.cell || "")) set(nm, nm.choice.sme_lemma);
      }
    }
    if (t.word === "kuinka" && nx?.word === "monta") { set(t, ""); set(nx, "galle"); }
    // Järjestysluku + kerroksessa = etáša (sanakirja etáša = kerros, esimerkki ásan goalmmát etášas; ennen "nuppi gearddis";
    // toisessa kerroksessa = nuppi etášas, nuppi = nubbi Ord Loc+Attr; yötyö 10.12.)
    { const KR = { __proto__: null, kerroksessa: "etášas", kerrokseen: "etášii", kerroksesta: "etášas" }, pw = tokens.slice(0, i).reverse().find((x) => !x.punct);
      if (KR[t.word] && !t.userChoice && pw && (pw.num || /^(ensimmäise|toise|kolmanne|neljänne|viidenne|kuudenne|seitsemänne|kahdeksanne|yhdeksänne|kymmenenne|ylimmä|alimma)/.test(pw.word))) set(t, KR[t.word]); }
    // Viikonpäivä + -isin = saamen monikon akkusatiivi (lauantaisin = lávvordagaid; korpus: mánnodagaid ja gaskavahkuid,
    // sotnabeivviid, disdagaid, duorastagaid, bearjadagaid; muodot generaattorilla; yötyö 10.12.)
    { const WD = { __proto__: null, maanantaisin: "mánnodagaid", tiistaisin: "disdagaid", keskiviikkoisin: "gaskavahkuid", torstaisin: "duorastagaid", perjantaisin: "bearjadagaid", lauantaisin: "lávvordagaid", sunnuntaisin: "sotnabeivviid" };
      if (WD[t.word] && !t.userChoice) set(t, WD[t.word]); }
    // Vahvistussana adjektiivin edellä sanakirjan esimerkkien mukaan: tosi = albma (3/5), oikein = oalle (5/8; sanakirja oalle =
    // varsin, sangen): tosi hieno = albma fiinna, oikein iso = oalle stuorra (ennen duohta, riekta; yötyö 10.12.)
    if (/^(tosi|oikein)$/.test(t.word) && nx?.pick?.pos === "A" && !t.userChoice) set(t, t.word === "tosi" ? "albma" : "oalle");
    // kuinka/miten + adjektiivi = man (Kuinka vanha sinä olet? = Man boaris don leat?; yötyö 10.12.)
    else if (/^(kuinka|miten)$/.test(t.word) && nx?.pick?.pos === "A") set(t, "man");
    // Paikka/omistaja + on + lukusana 2+ = monikko (Minulla on kaksi lasta = Mus leat guokte máná; yötyö 10.12.)
    if (t.pick?.base === "olla" && /^(Prs|Prt)\+Sg3$/.test(t.pick.cell || "") && nx?.pick?.pos === "Num" && /^(kaksi|kolme|neljä|viisi|kuusi|seitsemän|kahdeksan|yhdeksän|kymmenen|sata|tuhat|monta|useita)$/.test(nx.pick.base || "")
      && /(^|\+)(Ade|Ine|Ela|Abl)$/.test(tokens[i - 1]?.pick?.cell || "")) set(t, /^Prt/.test(t.pick.cell) ? "ledje" : "leat");
    // olla + genetiivi + omistusliitteinen nimi = nominatiivi (Hän on minun siskoni = Son lea mu oabbá)
    if (t.px && /Gen$/.test(t.pick?.cell || "") && tokens[i - 1]?.pick?.cell === "Gen" && tokens[i - 2]?.pick?.base === "olla" && t.choice?.sme_lemma && (!nx || nx.punct)) set(t, t.choice.sme_lemma);
    // Mitä tämä/tuo/se on? = Mii dát/diet/dat lea?
    if (i === 0 && t.word === "mitä" && /^(tämä|tuo|se|nämä|nuo|ne)$/.test(nx?.word || "") && tokens[i + 2]?.pick?.base === "olla" && tokens.length <= 4) set(t, "mii");
    // käydä koulua = vázzit skuvlla (verbi samassa muodossa)
    if (t.pick?.base === "käydä" && nx && /^(koulu|yliopisto|kurssi|lukio|ala-aste|yläaste|kansakoulu|ammattikoulu)$/.test(nx.pick?.base || "") && /Par$/.test(nx.pick?.cell || "") && /^(Prs|Prt)\+/.test(t.pick?.cell || "")) {
      let v = null; try { v = all("SELECT p.surface AS s FROM paradigms p JOIN tags g ON g.id = p.tag_id JOIN dictionary d ON d.id = p.word_id WHERE d.sme_lemma = 'vázzit' AND g.tag = ? LIMIT 1", ["Ind+" + t.pick.cell])[0]?.s; } catch (e) { /* vanha aineisto */ }
      if (v) set(t, v);
    }
    // Passiivin II partisiippi olla-verbin jälkeen tai yksinään (kyltti): saamen passiivin partisiippi, jos sanakirjan
    // adjektiivilla tämä ei ole ensimmäinen merkitys (Kauppa on suljettu = Gávpi lea giddejuvvon, Suljettu = Giddejuvvon;
    // ennen "eksklusiiva"; yötyö 10.12.)
    if (!t.fix && !t.userChoice && /(ttu|tty|tu|ty)$/.test(t.word) && t.word.length >= 5 && (i === 0 && tokens.filter((x) => !x.punct).length === 1 || tokens[i - 1]?.pick?.base === "olla")
      && !(t.candidates || (t.choice ? [t.choice] : [])).some((c) => String(all("SELECT finnish_translation AS f FROM dictionary WHERE id = ?", [c.id])[0]?.f || "").split(/[,;]/)[0].replace(/\(.*?\)/g, "").trim().toLowerCase() === t.word)) {
      try {
        const vb = all("SELECT word FROM fin_forms WHERE pos = 'V' AND forms LIKE ? LIMIT 1", [`%PssPrfPrc=${t.word};%`])[0]?.word;
        const first = (c) => String(all("SELECT finnish_translation AS f FROM dictionary WHERE id = ?", [c.id])[0]?.f || "").split(/[,;]/)[0].trim().toLowerCase() === vb;
        const cands = vb ? [...lauseCandidates(vb, "V")].sort((a, b) => first(b) - first(a)) : [];
        for (const c of cands.slice(0, 3)) {
          const pf = all("SELECT surface FROM sme_passive WHERE word_id = ? AND tag = 'PrfPrc'", [c.id])[0]?.surface;
          if (pf) { t.choice = c; set(t, pf); break; }
        }
      } catch (e) { /* vanha aineisto */ }
    }
    // Imperatiivin objekti on suomessa nominatiivissa, saamessa akkusatiivissa (Pidä ovi kiinni = Doala uvssa gitta; yötyö 10.12.)
    if (/^Imprt\+(Sg2|Pl2)$/.test(t.pick?.cell || "") && nx?.pick?.pos === "N" && /^(Sg|Pl)\+Nom$/.test(nx.pick.cell || "") && !nx.forceTag && !nx.fix && !nx.name)
      nx.forceTag = nx.pick.cell.replace("Nom", "Acc");
    // nubbi attribuuttina taipuneen nimen edessä = nuppi (Wc on toisessa kerroksessa = Wc lea nuppi gearddis; generaattori:
    // nubbi+A+Ord+Sg+Loc+Attr / Ill+Attr / Gen = nuppi; muut järjestysluvut eivät muutu; yötyö 10.12.)
    if (t.pick?.base === "toinen" && t.choice?.sme_lemma === "nubbi" && !t.fix && nx?.pick && /(^|\+)(Gen|Ine|Ela|Ade|Abl|Ill|All)$/.test(nx.pick.cell || "")
      && /(^|\+)(Gen|Ine|Ela|Ade|Abl|Ill|All)$/.test(t.pick.cell || "")) set(t, "nuppi");
    if (t.word === "montako" && t.clitic !== "go") set(t, "galle");
    if (t.word === "samaa" && nx?.word === "mieltä") { set(t, "ovtta"); set(nx, "oaivilis"); }
    if (t.word === "naimisissa" && tokens.slice(0, i).some((x) => x.pick?.base === "olla")) set(t, "náitalan");
  });
  // Huudahdus: voi pahus = vuoi (ei voida eikä voi "vuodja")
  const ws = tokens.filter((x) => !x.punct);
  if (ws[0]?.word === "voi" && ws.length > 1 && ws.length < 4 && !ws.slice(1).some((x) => x.pick?.pos === "V" || x.word === "ja" || x.word === "hyvin") && lauseUse(ws[0], "vuoi", "Interj")) fix(ws[0], "vuoi");
  // Tervehdykset kuten Sanastot-näkymässä: Buorre iđit, Buorre eahket, Mo manná?
  const words = tokens.filter((x) => !x.punct), two = words.map((x) => x.word).join(" ");
  const GREET_ALL = wordMap({ "hyvää yötä": ["buorre", "idja"], "hyvää joulua": ["buorit", "juovllat"], "hyvää syntymäpäivää": ["buori", "šaddanbeaivvi"], "onnea päivän johdosta": ["lihkku", "beivviin", ""],
    "onnellista uutta vuotta": ["lihkolaš", "ođđa", "jahki"], "hyvää uutta vuotta": ["lihkolaš", "ođđa", "jahki"], "nähdään huomenna": ["oaidnaleapmái", "ihttin"], "nähdään pian": ["oaidnaleapmái", "fargga"], "hyvää matkaa": ["buorre", "mátki"], "hyvää syntymäpäivää": ["lihkku", "beivviin"],
    "hyvää pääsiäistä": ["buorit", "beassážat"], "hyvää ystävänpäivää": ["buori", "ustitvuođabeaivvi"], "ystävänpäivä": ["ustitvuođabeaivi"], "hyvää juhannusta": ["buriid", "mihcamáraid"], "hyvää kesää": ["buori", "geasi"], "lepää rauhassa": ["vuoiŋŋas", "ráfis"], "kiitos ruoasta": ["giitu", "biepmus"], "kiitos paljon": ["ollu", "giitu"], "paljon kiitoksia": ["ollu", "giitu"], "kiitoksia paljon": ["ollu", "giitu"], "suuret kiitokset": ["ollu", "giitu"], "kiitos ruuasta": ["giitu", "biepmus"],
    "hyvää huomenta": ["buorre", "iđit"], "päähän sattuu": ["oaivi", "bávččasta"], "hyvää huomenta mitä kuuluu": ["buorre", "iđit", "mo", "manná"], "hei mitä kuuluu": ["bures", "mo", "manná"], "hyvää ruokahalua": ["buorre", "borranmiella"], "mitä sinulle kuuluu": ["mo", "dus", "manná"], "kuka soitti": ["gii", "riŋgii"], "toista": ["gearddut"], "toista kiitos": ["gearddut", "giitu"], "ota kengät pois": ["nuola", "gápmagiid", ""], "riisu kengät": ["nuola", "gápmagiid"], "istu alas": ["čohkkedala", ""], "miten tämä sanotaan saameksi": ["mo", "dán", "dadjá", "sámegillii"], "hyvää iltaa": ["buorre", "eahket"], "mitä kuuluu": ["mo", "manná"],
    // yötyö 10.12.: Hyvää päivää = Buorre beaivi (ei "beaivvi"), Kiitos avusta = Giitu veahkis (ei "veahki ovddas")
    "hyvää päivää": ["buorre", "beaivi"], "kiitos avusta": ["giitu", "veahkis"], "kiitos avustasi": ["giitu", "veahkis"], "paljon kiitoksia avusta": ["ollu", "giitu", "veahkis"],
    // Kuinka paljon kello on? = Ollugo diibmu lea? kuten Paljonko kello on (ei "mo ollu diibmu lea"; yötyö 10.12.)
    "kuinka paljon kello on": ["", "ollugo", "diibmu", "lea"], "mitä kello on": ["ollugo", "diibmu", "lea"] });
  // Oikein/tosi hyvää joulua = Buorit juovllat (vahvistussana pois tervehdyksestä; yötyö 10.12.)
  const intens = /^(oikein|tosi|erittäin|todella)$/.test(words[0]?.word || "") && GREET_ALL[words.slice(1).map((x) => x.word).join(" ")];
  // Päähäni sattuu, päätäni särkee, selkäni on kipeä = mu oaivi bávččasta (25.12.; ennen "soaitá", "cuvke")
  const BODY = wordMap({ pää: "oaivi", pääh: "oaivi", päät: "oaivi", vats: "čoavji", selk: "čielgi", hammas: "bátni", hampaa: "bátni", jalk: "juolgi", korv: "beallji", käs: "giehta", kät: "giehta", polv: "čibbi" });
  const pw = words.filter((x) => !/^(minun|sinun|nyt|vielä)$/.test(x.word)), pm = pw[0] && /^(päähä|päätä|vatsaa|selkää|hampaasee|hammasta|jalkaa|korvaa|kätee|kättä|polvee|polvea)(ni|si)$/.exec(pw[0].word);
  const pain = pm && pw.length === 2 && /^(sattuu|särkee|kivistää|koskee)$/.test(pw[1].word) ? BODY[Object.keys(BODY).filter((k) => pm[1].startsWith(k)).sort((a, b) => b.length - a.length)[0]] : null;
  if (pain) for (const x of words) { const f = x === pw[0] ? `${pm[2] === "ni" ? "mu" : "du"} ${pain}` : x === pw[1] ? "bávččasta" : /^(minun|sinun)$/.test(x.word) ? "" : null; if (f !== null) { x.known = true; x.fix = { form: f, choice: x.choice }; } }
  // Hyvää joulua kaikille = Buorit juovllat buohkaide (testaus 26.12.)
  const wishAll = words.length > 1 && words[words.length - 1].word === "kaikille" && (GREET_ALL[words.slice(0, -1).map((x) => x.word).join(" ")] || (words.length === 2 && words[0].word === "kiitos" ? ["giitu"] : null));
  const GREET = intens ? ["", ...intens] : wishAll ? [...wishAll, "buohkaide"] : GREET_ALL[two];
  // töihin / töissä = bargui / barggus (yksikkö kuten norjassa på jobb; 25.12.)
  if (!GREET) for (const x of words) if (/^töi(hin|ssä|stä)$/.test(x.word) && !x.fix) { x.known = true; x.fix = { form: { __proto__: null, hin: "bargui", ssä: "barggus", stä: "barggus" }[x.word.slice(3)], choice: x.choice }; }
  // Kello puoli kaksi = beal guokte, varttia yli = kvárta badjel (kuten Kellonajat-lista; testaus 26.12.)
  const HOUR = /^(yksi|kaksi|kolme|neljä|viisi|kuusi|seitsemän|kahdeksan|yhdeksän|kymmenen|yksitoista|kaksitoista)$/, put = (x, f) => { x.known = true; x.fix = { form: f, choice: x.choice }; };
  if (!GREET) words.forEach((x, j) => {
    const n = words[j + 1], n2 = words[j + 2], unit = (y) => y?.pick?.pos === "N" && /Par$/.test(y.pick.cell || "");
    if (x.word === "puoli" && HOUR.test(n?.word || "") && !unit(n2)) put(x, "beal");
    if (/^(varttia|vartin)$/.test(x.word) && /^(yli|vaille)$/.test(n?.word || "") && HOUR.test(n2?.word || "")) put(x, "kvárta");
    // kello puoli kuusi, viittä vaille kuusi = guhtta (ei guossa "kuusipuu")
    if (x.word === "kuusi" && !unit(n) && (words[j - 1]?.word === "puoli" || /^(yli|vaille)$/.test(words[j - 1]?.word || "") && /^(viisi|viittä|kymmenen|kymmentä|varttia|vartin)$/.test(words[j - 2]?.word || ""))) put(x, "guhtta");
  });
  if (GREET) words.forEach((x, j) => { x.known = true; x.fix = { form: GREET[j], choice: x.choice }; });
  // Kyllä, … vastauksen alussa = Juo, … (ei "Gal"; yötyö 10.12.)
  if (!GREET && words[0]?.word === "kyllä" && /^,/.test(tokens[tokens.indexOf(words[0]) + 1]?.punct || "")) { words[0].known = true; words[0].fix = { form: "juo", choice: words[0].choice }; }
}

// Tuntemattoman nimen translatiivi (Juhaksi) = saamen essiivi (Juhan), arvauksena: suomen astevaihtelu voi
// muuttaa nimen (Pekaksi = Pekka), joten vain vokaaliin päättyvä vartalo + -n
// Henkilön nimi, jolla on sanakirjassa saamen taivutus (Máhtte -> Máhttii, Biret -> Birehii); null = ei tunneta
function lauseNameId(w) {
  if (!/^\p{Lu}\p{Ll}+$/u.test(w || "")) return null;
  return lauseCached(`nm\u0000${w}`, () => {
    try { return all("SELECT id FROM dictionary WHERE sme_lemma = ? AND subtype = 'Prop' AND finnish_translation LIKE '%nimi%'", [w]).map((r) => r.id); } catch (e) { return []; }
  })[0] || null;
}
function lauseNameForm(w, tag) {
  const id = lauseNameId(w);
  if (!id) return null;
  try { const f = loadWord(id).paradigm.get(tag), x = Array.isArray(f) ? f[0] : f; return (typeof x === "string" ? x : x?.surface) || null; } catch (e) { return null; }
}
// Saamenkielinen nimi suomen päätteellä: Máhttelle = Máhttii, Biretiltä = Birehis, Kárášjohkassa = Kárášjogas. Myös paikan
// suomenkielinen nimi, jonka taivutusta ei ole muototaulussa: Uumajassa = Ubmis, Narvikiin = Áhkánjárgii (jäi "Uumajassa")
function lauseNameCase(raw) {
  const own = lauseNameCase0(raw, "sme_lemma = ?"); if (own) return own;
  const c = lauseNameCase0(raw, "finnish_translation = ? AND finnish_translation NOT LIKE '%nimi%'"); if (!c) return null;
  try { return { ...c, nameBase: all("SELECT sme_lemma AS l FROM dictionary WHERE id = ?", [c.nameId])[0].l }; } catch (e) { return null; }
}
function lauseNameCase0(raw, where) {
  const m = /^(\p{Lu}\p{L}+?)(i?)(ssa|ssä|sta|stä|lla|llä|lta|ltä|lle|an|än|en|in|on|un|yn|ön|hin|n|a|ä)$/u.exec(raw) && raw;
  if (!m) return null;
  const one = (w) => lauseCached(`nc${where.length}\u0000${w}`, () => {
    try { return all(`SELECT id FROM dictionary WHERE ${where} AND subtype = 'Prop'`, [w]).map((r) => r.id); } catch (e) { return []; }
  });
  if (one(raw).length) return null;
  // Niillas: Niillasta, Niillaksen, Niillakselle, Niillakselta (B170-068)
  { const x = /^(\p{Lu}\p{L}+s)ta$/u.exec(raw), y = /^(\p{Lu}\p{L}+)ks(en|elle|el[lt][aä]|es[st][aä])$/u.exec(raw), b = x ? x[1] : y ? y[1] + "s" : ""; if (b && one(b).length === 1) return { nameBase: b, nameTag: x ? "Sg+Acc" : y[2] === "en" ? "Sg+Gen" : y[2] === "elle" ? "Sg+Ill" : "Sg+Loc", nameId: one(b)[0] }; }
  // Partitiivi: Kuuntelin Biretiä = Bireha, Odotan Máhttea = Máhte (loppukonsonantti + i, tai saamen kirjain; ei Maria, Andrea)
  { const b = /^(\p{Lu}\p{L}{3,}[^aeiouyäöá])i[aä]$/u.exec(raw)?.[1] || (/[áčđŋšŧž]/i.test(raw) ? /^(\p{Lu}\p{L}+[eáouy])[aä]$/u.exec(raw)?.[1] : null); if (b && one(b).length === 1) return { nameBase: b, nameTag: "Sg+Acc", nameId: one(b)[0] }; }
  for (const [end, tag] of [[/(ssa|ssä|sta|stä|lla|llä|lta|ltä)$/, "Sg+Loc"], [/lle$/, "Sg+Ill"], [/([aáeiouyäö])n$/, "Sg+Ill"], [/n$/, "Sg+Gen"]]) {
    if (!end.test(raw)) continue;
    const v = /([aáeiouyäö])n$/.exec(raw);
    if (end.source.startsWith("([a")) {  // illatiivi: vokaali kahdesti (Kárášjohkaan); Biretiin
      const b = raw.slice(0, -2);
      if (!(b.endsWith(v[1]) || v[1] === "a" && b.endsWith("á") || /i$/.test(b) && v[1] === "i")) continue;
      for (const w of [b, b.replace(/i$/, "")]) if (one(w).length === 1) return { nameBase: w, nameTag: tag, nameId: one(w)[0] };
      continue;
    }
    const b = raw.replace(end, "");
    for (const w of [b, b.replace(/i$/, "")]) if (w.length > 1 && one(w).length === 1) return { nameBase: w, nameTag: tag, nameId: one(w)[0] };
  }
  return null;
}
function lauseNameTra(raw) {
  { const c = lauseNameCase(raw); if (c) { try { const f = loadWord(c.nameId).paradigm.get(c.nameTag), x = Array.isArray(f) ? f[0] : f, s = typeof x === "string" ? x : x?.surface; if (s) return { ...c, nameForm: s, guess: false }; } catch (e) { /* ei taivutusta */ } } }
  const m = raw.match(/^(\p{Lu}\p{L}*[aeiouyäöáeo])ksi$/u);
  return m && m[1].length >= 2 ? { nameForm: m[1] + "n", nameBase: m[1], guess: true } : {};
}

// Luku, jonka jälkeen suomessa on partitiivi ja saamessa yksikön genetiivi: numero (200 kilometriä = 200 kilomehtera)
// tai lukusana (kaksi, seitsemän, sata), ei yksi
// Suomen -lla/-lta/-lle substantiivin oletusmuoto saameksi (ks. lauseSamiTag): place, means tai top
const LAUSE_BOAT = /(fanas|vanas|láiva|bárku)$/;
// olla tulossa / menossa / lähdössä = matkalla: saamen progressiivi (olen tulossa = lean boahtime), ei tulo-sanan inessiivi
const LAUSE_PROGRESSIVE = wordMap({ tulossa: "tulla", menossa: "mennä", lähdössä: "lähteä" });
// Sanaa hallitseva verbi saman lauseen sisällä (pilkkujen välissä): lähin verbi, ensin edeltä, sitten perästä.
// Olla-apuverbin jälkeen partisiippi hallitsee (on viettänyt elämää = eallima). Minulla on jano, voisinko saada vettä = saada (čázi), ei olla
function lauseGoverningVerb(tokens, i) {
  const isBreak = (x) => x.punct && /[,.;:!?]/.test(x.punct);
  // Taivutettu partisiippi on attribuutti (saatavilla olevia palveluita), ei lauseen verbi; perfektin monikko
  // (ovat tehneet) ja referatiivi (kuuluvat olevan) ovat
  const isVerb = (x) => x.pick?.pos === "V" && !(/^(PrsPrc|PrfPrc)\+/.test(x.pick.cell || "")
    && !["PrfPrc+Pl+Nom", "PrsPrc+Sg+Gen"].includes(x.pick.cell));
  let a0 = i; while (a0 > 0 && !isBreak(tokens[a0 - 1])) a0--;
  let b0 = i; while (b0 < tokens.length - 1 && !isBreak(tokens[b0 + 1])) b0++;
  return tokens.slice(a0, i).reverse().find(isVerb) || tokens.slice(i + 1, b0 + 1).find(isVerb) || null;
}
function lauseExistential(tokens, i) {
  { const own = lauseOwnPart(tokens, i); if (own) return lauseExistential(...own); }
  return lauseGoverningVerb(tokens, i)?.pick?.base === "olla";
}
function lauseDefaultMuoto(choice, fcase, existential = false) {
  if (choice.sem === "surf") return "top";
  // Vene olla-lauseessa on paikka (olemme veneellä = leat fatnasis), muuten kulkuneuvolla liikutaan (menen veneellä = fatnasiin)
  if (choice.sem === "com" && fcase === "Ade") return existential && LAUSE_BOAT.test(choice.sme_lemma) ? "place" : "means";
  return "place";
}
// Muodon vaihtoehdot sijoittain (valikon Muoto-lista)
const LAUSE_MUOTOT = { __proto__: null, Ade: ["place", "means", "top"], Abl: ["place", "top"], All: ["place", "top"] };

function lauseIsCount(tok) {
  if (!tok) return false;
  if (tok.num) return tok.value !== 1;
  if (["monta", "montako"].includes(tok.word)) return true;
  return !!tok.pick && (LAUSE_SMALL_NUMBERS.includes(tok.pick.base) || (tok.pick.pos === "Num" && tok.pick.base !== "yksi"));
}

// Saamen muoto sanalle lauseessa: tulkinnan solu + lauseen säännöt
const lauseUnkVerb = (tokens, i) => !tokens.some((x) => x.pick?.pos === "V" || x.neg)
  && tokens.slice(1, i).some((x) => !x.pick && !x.known && /^\p{Ll}{3,}(?:si|[aä]{2}|oo|ee|ii|uu|yy|öö|n|t|mme|tte|v[aä]t)$/u.test(x.word || ""));
// Suomen vain monikossa oleva sana (häät, housut, viranomaiset) on taulukossa yksikkönä (Sg+Ill = häihin). Saamen sana on
// monikossa, kun sen hakusana on itse monikko (heajat -> heajaide) tai toinen vastine on sen monikko (eiseváldi / eiseválddit,
// buksa / buvssat); muuten yksikkö pysyy (kasvot = ámadadju, saamelaiskäräjät = sámediggi). B170-106
const lauseFinPlOnly = (base) => /t$/.test(base || "") && lauseCached("p\u0000" + base, () => {
  const f = all("SELECT forms FROM fin_forms WHERE word = ? AND pos = 'N'", [base])[0]?.forms || "";
  return [/(^|;)Sg\+Nom=[^;]*t(;|$)/.test(f) && /(^|;)Sg\+Gen=[^;]*n(;|$)/.test(f) && !/(^|;)Pl\+/.test(f)];
})[0];
function lauseSmePlural(t) {
  if (t?.pick?.pos !== "N" || !t.choice || !/^Sg\+/.test(t.pick.cell || "") || !lauseFinPlOnly(t.pick.base)) return false;
  const pl = loadWord(t.choice.id).paradigm.get("Pl+Nom") || [];
  return pl.includes(t.choice.sme_lemma) || (t.candidates || lauseCandidates(t.pick.base, "N")).some((c) => c.id !== t.choice.id && pl.includes(c.sme_lemma));
}
// Ainoa subjekti on suomessa vain monikossa, saamessa yksikkö (Kasvot ovat puhtaat = Ámadadju lea buhtis)
function lauseSgSubject(tokens) {
  const subj = tokens.map((x, j) => [x, j]).filter(([x]) => !x.punct && x.choice && /(^|\+)Nom$/.test(x.pick?.cell || "") && ["N", "Pron"].includes(x.pick.pos));
  return subj.length === 1 && lauseFinPlOnly(subj[0][0].pick.base) && !subj[0][0].smeTag && lauseSamiTag(tokens, subj[0][1]) === "Sg+Nom"
    && !tokens.some((x) => x.name || /^(ja|sekä|he)$/.test(x.word || ""));
}
// Adjektiivi samassa sijassa ja luvussa olevan substantiivin edellä (välissä saa olla toisia adjektiiveja)
// Määritemuoto, joka aineistosta puuttuu: goike biktasat (korpuksissa goike ennen substantiivia yli 200 kertaa, goikkis muutaman)
const LAUSE_ATTR = { __proto__: null, goikkis: "goike" };
function lauseAttrPos(tokens, i) {
  const c = (x) => String(x.pick?.cell || "").replace(/^(Comp|Superl)\+/, ""), k = c(tokens[i]);
  let j = i + 1; while (tokens[j] && !tokens[j].punct && tokens[j].pick?.pos === "A" && c(tokens[j]) === k && tokens[j + 1]) j++;
  const nx = tokens[j];
  return !!(nx && !nx.punct && nx.pick?.pos === "N" && nx.choice && (c(nx) === k || k === "Pl+Nom" && c(nx) === "Pl+Gen" && (nx.analyses || []).some((x) => x.cell === "Pl+Nom")  // Näin isoimmat talot: kohteen sija vaihdettu vain substantiiviin
    || lauseFinPlOnly(nx.pick.base) && c(nx).replace(/^Sg/, "Pl") === k));
}
function lauseSamiTag(tokens, i) {
  const r = lauseSamiTagOf(tokens, i), t = tokens[i];
  if (r === "Pl+Nom" && t.pick.pos === "A" && tokens.slice(0, i).some((x) => x.pick?.base === "olla") && lauseSgSubject(tokens) && loadWord(t.choice.id).paradigm.has("Sg+Nom")) return "Sg+Nom";
  if (!r || !lauseSmePlural(t)) return r;
  const pl = (tag) => /^Sg\+/.test(tag || "") && loadWord(t.choice.id).paradigm.has(tag.replace(/^Sg/, "Pl")) ? tag.replace(/^Sg/, "Pl") : tag;
  return typeof r === "object" ? { ...r, tag: pl(r.tag) } : pl(r);
}
function lauseSamiTagOf(tokens, i) {
  const t = tokens[i], cell = t.pick.cell, pos = (t.pick.pos || t.choice.pos || "").toUpperCase();
  if (!cell) return null;
  // Tuntematon sana tekijän perässä on lauseen verbi, kun muuta verbiä ei ole (Hän blorppasi kirjani = Son [blorppasi] mu girjji; B170-083)
  const hasVerb = tokens.some((x) => x.pick?.pos === "V" || x.neg) || lauseUnkVerb(tokens, i);
  // Olla-verbin lause (onko täällä vessaa, on kahvia): suomen partitiivi on olemassaolon subjekti, saamessa nominatiivi
  // (Leago dáppe hivsset?), ei objektin akkusatiivi
  const existential = lauseExistential(tokens, i);
  const prev = tokens.slice(0, i).reverse().find((x) => !x.punct);
  const [num, fcase] = cell.includes("+") ? cell.split("+") : [null, cell];
  // Adjektiivi substantiivin edellä on saamessa attribuuttimuodossa, joka ei taivu (uusi auto = ođđa biila, uudessa
  // autossa = ođđa biillas; käyttäjätesti 2026-11-30: ođas biila). Vertailu- ja yliaste ennallaan.
  // vanhemmalla lapsella = boarrásat mánás, suurimman talon = stuorimus viesu (B170-129)
  { const d = /^(Comp|Superl)(?:\+(.+))?$/.exec(cell);
    if (pos === "A" && d) {
      const P = loadWord(t.choice.id).paradigm, k = d[1];
      if (lauseAttrPos(tokens, i)) return P.has(k + "+Attr") ? k + "+Attr" : P.has(k + "+Sg+Nom") ? k + "+Sg+Nom" : P.has("Attr") ? { tag: "Attr", guess: true } : { tag: "Sg+Nom", guess: true };
      if (d[2]) {  // Näin suuremman: sija kuten perusasteella, vertailu säilyy
        const pick = t.pick; t.pick = { ...pick, cell: d[2] };
        let r; try { r = lauseSamiTagOf(tokens, i); } finally { t.pick = pick; }
        const w = (x) => (x && P.has(k + "+" + x) ? k + "+" + x : null), y = w(typeof r === "object" ? r?.tag : r);
        if (y) return typeof r === "object" && r ? { ...r, tag: y } : y;
      }
    }
  }
  if (pos === "A" && !/Comp|Superl/.test(cell)) {
    const nx = tokens.slice(i + 1).find((x) => !x.punct);
    // vain kun adjektiivi kongruoi substantiivin kanssa (suomessa sama sija ja luku): ei predikatiivia (olla varovaisia tulen kanssa)
    if (nx?.pick?.pos === "N" && nx.choice && ((nx.pick.cell || "") === cell || lauseFinPlOnly(nx.pick.base) && (nx.pick.cell || "").replace(/^Sg/, "Pl") === cell) && loadWord(t.choice.id).paradigm.has("Attr")) return "Attr";
    // Ei Attr-muotoa aineistossa (kuivat vaatteet, sairaan koiran): perusmuoto, ei koskaan objektin päätettä (B170-130)
    // buorre taipuu substantiivin mukana (buori gáldu, buorrin doarjjan)
    if (t.choice.sme_lemma === "buorre" && cell === "Pl+Nom" && nx?.pick?.pos === "N" && nx.pick.cell === "Pl+Gen" && lauseAttrPos(tokens, i)) return "Pl+Acc";  // Luin hyvät uutiset = buriid ođđasiid
    if (t.choice.sme_lemma === "buorre" && nx?.pick?.pos === "N" && (nx.forceTag === "Pl+Ill" || !nx.forceTag && /^Pl\+(All|Ill)$/.test(nx.pick.cell || "")) && lauseAttrPos(tokens, i)) return "Pl+Acc";  // hyvistä uutisista (pidän), hyville ystäville = buriid
    if (t.choice.sme_lemma !== "buorre" && !/Ess$/.test(t.pick.cell || "") && lauseAttrPos(tokens, i) && (t.choice.pos === "A" || t.pick.pos === "A") && loadWord(t.choice.id).paradigm.has("Sg+Nom")) return "Sg+Nom";
    // Hakasulkeisiin jäävä tuntematon sana on useimmiten substantiivi (uusi drooni = ođđa [drooni])
    if (nx && !nx.known && loadWord(t.choice.id).paradigm.has("Attr")) return "Attr";
  }
  if (pos === "V") {
    if (cell === "Prs+ConNeg") return "Ind+Prs+ConNeg";
    // Liikeverbin jälkeen tarkoitus: suomen 3. infinitiivin illatiivi = saamen infinitiivi (lähden juoksemaan = manan viehkat)
    if (cell === "InfMa+Ill") return "Inf";
    // leikkimässä = stoahkamin (progressiivi), myymästä = vuovdimis, aavistamatta = ávaškeahttá (sanakirjan esimerkeistä)
    if (cell === "InfMa+Ine") return "Actio+Ess";
    if (cell === "InfMa+Ela") return "Actio+Loc";
    if (cell === "InfMa+Abe") return "VAbess";
    // olla + partisiippi on perfekti (olen tehnyt = lean dahkan, on tehty = lea dahkkojuvvon); muuten partisiipin
    // käännös vaihtelee (johdokset, progressiivi), joten se näkyy arvauksena
    const afterOlla = prev?.pick?.base === "olla" || prev?.neg;
    // Kieltoverbin jälkeen partisiippi on imperfektin kieltomuoto (en ollut = in lean, emme tehneet = eat dahkan)
    const prfNom = cell === "PrfPrc" || cell === "PrfPrc+Pl+Nom";
    if (prfNom && prev?.neg) return "Ind+Prt+ConNeg";
    if (prfNom) return afterOlla ? "PrfPrc" : { tag: "PrfPrc", guess: true };
    // Taivutettu partisiippi (tehneen, olevan, olevia): saamen partisiippi ei taivu, käännös vaihtelee: arvaus
    if (cell.startsWith("PrfPrc+")) return { tag: "PrfPrc", guess: true };
    // Referatiivi (kuuluvat olevan, ei tahdo vieraiden päättävän) on saamessa infinitiivi (leat, mearridit; sanakirjan
    // esimerkit), attribuutti (myöntävän vastauksen) partisiippi; molemmat arvauksena
    if (cell === "PrsPrc+Sg+Gen") {
      const nx = tokens[i + 1];
      const attr = nx?.pick && ["N", "A"].includes(nx.pick.pos) && /Gen$/.test(nx.pick.cell || "");
      return { tag: attr ? "PrsPrc" : "Inf", guess: true };
    }
    if (cell === "PrsPrc" || cell.startsWith("PrsPrc+")) return { tag: "PrsPrc", guess: true };
    // Passiivin kieltomuoto: ei makseta = ii máksojuvvo
    if (cell === "Pss+ConNeg") return { tag: "Ind+Prs+ConNeg", passive: true };
    // 2. infinitiivin inessiivi = saamen gerundi (tehdessään = dahkadettiin), kun tekijä on sama kuin päälauseen
    // (omistusliitteen persoona = lauseen finiittiverbin persoona); muuten voi olla eri tekijä (isän tullessa): arvaus
    if (cell === "InfE+Ine") {
      const per = t.pick.vpx;
      const same = per && tokens.some((x) => x !== t && x.pick?.pos === "V" && /^(Prs|Prt|Cond|Pot)\+/.test(x.pick.cell || "")
        && (per === "3" ? /(Sg3|Pl3)$/ : new RegExp(per + "$")).test(x.pick.cell));
      return same ? "Ger" : { tag: "Ger", guess: true };
    }
    // -minen = saamen teonnimi (lukeminen = lohkan, lukemisesta = lohkamis); muut sijat arvauksena perusmuodossa
    if (cell.startsWith("Minen+")) {
      const mc = { __proto__: null, "Sg+Nom": "Actio+Nom", "Sg+Ine": "Actio+Loc", "Sg+Ela": "Actio+Loc", "Sg+Ess": "Actio+Ess" }[cell.slice(6)];
      return mc || { tag: "Actio+Nom", guess: true };
    }
    // Passiivi: saamen -juvvo-passiivi (maksetaan = máksojuvvo); intransitiiviverbillä monikon 3. persoona (lauseSamiForm)
    if (cell === "Pss+Prs") return { tag: "Ind+Prs+Sg3", passive: true };
    if (cell === "Pss+Prt") return { tag: "Ind+Prt+Sg3", passive: true };
    if (cell === "PssPrfPrc") return { tag: "PrfPrc", passive: true, guess: !afterOlla };
    return samiCaseOfFinCell(cell, "V");
  }
  if (t.pick.pos === "Pron" && LAUSE_PRONOUN[t.pick.base]) return samiCaseOfFinCell(cell, "PRON");
  // Luvun 2-6 jälkeen yksikön genetiivi (kaksi kahvia = guokte gáfe), samoin mittasanan jälkeen (palaa kakkua = bihtá gáhku)
  // (ei pronominin jälkeen: tätä aluetta = dát guovlu, ei mittasana)
  if (fcase === "Par" && (lauseIsCount(prev) || prev?.pick?.cell === "Sg+Par" && prev.pick.pos !== "Pron")) return "Sg+Gen";
  // Lauseen objekti: suomen genetiivi tai partitiivi -> saamen akkusatiivi (yhden kahvin = ovtta gáfe)
  // Pelkkä tätä aluetta ilman verbiä = dán guovllu (B170-088)
  if (!hasVerb && fcase === "Par" && prev?.pick?.pos === "Pron" && prev.pick.cell?.endsWith("+Par")) return `${num || "Sg"}+Gen`;
  if (existential && fcase === "Par") return `${num || "Sg"}+Nom`;
  // Passiivin partitiiviobjekti on saamen passiivin subjekti (sulkeita käytetään = ruođut geavahuvvojit); ei taipumattoman
  // sanan jälkeen (pyydetään lohta pitkin Tenoa = mielde Deanu)
  if (fcase === "Par" && !prev?.post && !(prev?.pick && !prev.pick.cell) && /^Pss/.test(lauseGoverningVerb(tokens, i)?.pick?.cell || "")) return `${num || "Sg"}+Nom`;
  // Postposition edellä genetiivi (auton alla = biilla vuolde), ei objektin akkusatiivi
  const next = tokens.slice(i + 1).find((x) => !x.punct);
  if (next?.withPost && fcase === "Gen") return `${num || "Sg"}+Com`;
  if (next?.post && fcase === "Gen") return `${num || "Sg"}+Gen`;
  if (hasVerb && (fcase === "Gen" || fcase === "Par")) return `${num || "Sg"}+Acc`;
  if (fcase === "Nom") return `${num || "Sg"}+Nom`;
  // Muut substantiivit (ei ihminen eikä nimi): saamessa vähemmän sijoja kuin suomessa, joten -ssa/-sta/-lla/-lta =
  // lokatiivi ja -Vn/-lle = illatiivi (talolla = viesus, kassalla ja kassassa = kássas). Poikkeukset (muoto):
  //   means: -lla = keino, komitatiivi (autolla = biillain, kynällä = peannain); kulkuneuvo ja väline (dictionary.sem com)
  //   top:   pöydän päällä, genetiivi + alde/ala (pöydällä = beavddi alde, pöydälle = beavddi ala); sem surf
  // Vene tai laiva olla-lauseessa voi olla myös paikka (olemme veneellä), joten se näkyy arvauksena. Käyttäjä voi
  // vaihtaa muodon sanan valikosta (tok.muoto, lauseOpenChip).
  if (pos === "N" && t.choice.subtype !== "Prop" && !t.choice.human && /^(All|Ade|Abl)$/.test(fcase)) {
    const n = num || "Sg";
    // Omistus: -lla-sana ennen 3. persoonan olla-verbiä (helikopterilla oli vaikeuksia = helikopteris ledje) on paikka
    const ollaAfter = tokens.slice(i + 1).find((x) => x.pick?.base === "olla" && /(Sg3|Pl3)$/.test(x.pick.cell || ""));
    const owner = fcase === "Ade" && !!ollaAfter;
    const muoto = t.muoto || (owner ? "place" : lauseDefaultMuoto(t.choice, fcase, existential));
    const guess = !t.muoto && fcase === "Ade" && existential && t.choice.sem === "com" && LAUSE_BOAT.test(t.choice.sme_lemma);
    if (muoto === "top") return { tag: `${n}+Gen`, post: fcase === "All" ? "ala" : "alde" };
    if (muoto === "means" && fcase === "Ade") return { tag: `${n}+Com`, guess };
    return guess ? { tag: `${n}+Loc`, guess } : `${n}+${fcase === "All" ? "Ill" : "Loc"}`;
  }
  // Nimen translatiivi = saamen essiivi (nimesimme kylän Inariksi = Anárin); juhlapyhät eivät ole nimiä (jouluksi = juovllaide)
  if (fcase === "Tra" && t.choice.subtype === "Prop") return "Ess";
  // Paikannimi kuten ihmissana: Rovaniemellä = Roavvenjárggas, Rovaniemelle = Roavvenjárgii (sijat ovat nimellä aina samat)
  return samiTagOfFinCell(cell, pos, t.pick.base, !!t.choice.human || t.choice.subtype === "Prop");
}

// Saamen verbi taipuu subjektin luvussa, suomen olla-lause ja passiivi eivät: helikopterilla oli vaikeuksia =
// helikopteris ledje váttisvuođat, kirjoja myytiin = girjjit vuvdojuvvojedje (Pl3). Subjekti on saman lauseen
// monikollinen substantiivi, jota tämä verbi hallitsee: olla-lauseessa suomen partitiivi (olemassaolon subjekti),
// passiivissa partitiivi tai nominatiivi (passiivin objekti on saamessa subjekti).
function lauseVerbPluralSubject(tokens, i, passive) {
  const v = tokens[i];
  if (!passive && !(v.pick?.base === "olla" && /^(Prs|Prt|Cond|Pot)\+Sg3$/.test(v.pick.cell || ""))) return false;
  return tokens.some((x, j) => j !== i && x.choice && x.pick?.pos === "N" && x.choice.pos === "N"
    && (x.pick.cell === "Pl+Par" || passive && x.pick.cell === "Pl+Nom")
    && lauseGoverningVerb(tokens, j) === v && lauseSamiTag(tokens, j) === "Pl+Nom");
}

// Saman lauseen (pilkkujen välissä) duaalisubjektin persoona ("1", "2", "3") tai null
function lauseDualPerson(tokens, i) {
  const isBreak = (x) => x.punct && /[,.;:!?]/.test(x.punct);
  let a0 = i; while (a0 > 0 && !isBreak(tokens[a0 - 1])) a0--;
  let b0 = i; while (b0 < tokens.length - 1 && !isBreak(tokens[b0 + 1])) b0++;
  return tokens.slice(a0, b0 + 1).find((x) => x.dual && (x.pick.cell || "Nom") === "Nom")?.dual || null;
}

const LAUSE_MEASURE = /^(sekunti|minuutti|tunti|vuorokausi|päivä|yö|viikko|kuukausi|vuosi|kerta|euro|kruunu|sentti|metri|kilometri|kilo|gramma|litra|prosentti|aste|osa|puoli)$|(metri|gramma|vuotta|vuosi)$/;
// Kaksi koiraa juoksee = Guokte beatnaga vihket: luvun jälkeen verbi on monikossa (SIKOR: 3-6 173/184; guokte 126 monikossa, 32 duaalissa,
// 28 yksikössä); ajan ja määrän sanat yksikössä (kolme viikkoa on pitkä aika). Subjekti heti sanan i edellä
function lauseCountSubject(tokens, i) {
  let k = i - 1; const n = tokens[k];
  if (!(n?.pick?.pos === "N" && n.choice && n.pick.cell === "Sg+Par") || LAUSE_MEASURE.test(n.pick.base)) return false;
  while (k > 0 && tokens[k - 1].pick?.pos === "A" && tokens[k - 1].pick.cell === "Sg+Par") k--;
  const c = tokens[k - 1]; return lauseIsCount(c) && !(k > 1 && tokens[k - 2].pick?.pos === "N") && (c.pick?.cell || "Sg+Nom") === "Sg+Nom";
}
function lauseSamiForm(tokens, i) {
  { const own = lauseOwnPart(tokens, i); if (own) return lauseSamiForm(...own); }
  const t = tokens[i];
  const clitic = t.clitic ? Object.fromEntries(LAUSE_CLITICS)[t.clitic] : "";
  const du = lauseDualPerson(tokens, i);
  if (t.neg) {
    if (du && LAUSE_NEG_PERSON[t.neg] === "Pl" + du) return { form: LAUSE_NEG_DUAL[du] + clitic, base: "ii", note: "Du" + du, exact: true };
    if (LAUSE_NEG_PERSON[t.neg] === "Sg3" && LAUSE_NEG[t.neg] === "ii" && lauseCountSubject(tokens, i)) return { form: "eai" + clitic, base: "ii", note: "Pl3", exact: true };
    return { form: LAUSE_NEG[t.neg] + clitic, base: "ii", note: LAUSE_NEG_PERSON[t.neg], exact: true };
  }
  if (t.dualNum) return { form: "", base: "", tag: "Du", exact: true };
  if (t.name || t.num) return { form: t.nameForm || t.raw, base: t.nameBase || t.raw, tag: t.nameForm ? t.nameTag || "Ess" : undefined, exact: !t.guess };
  if (t.withPost) return { form: "", base: "", tag: "Com", exact: true };
  if (t.fix && t.fix.choice === t.choice && !t.smeTag) return { form: t.fix.form && t.fix.form + clitic, base: t.choice?.sme_lemma || t.fix.form, exact: true };
  if (t.post) return { form: t.post, base: t.post, tag: "Po", exact: true };
  if (!t.choice) return null;
  // saamelainen (käyttäjä 2026-12-01): substantiivin edellä sámi, joka ei taivu (saamelainen kulttuuri = sámi kultuvra,
  // saamelaisessa kodissa = sámi ruovttus); muuten ihminen on sápmelaš (Hän on saamelainen = Son lea sápmelaš;
  // monikossa sámit). SIKOR-korpus: lea/lean/lei sápmelaš yli 100 kertaa, lea sápmi ihmisestä ei kertaakaan
  // (vain paikannimi Sápmi). Valinta sápmi (saamelainen, saamenmaa, saame) tulee yleisyydestä.
  // Ehdokkaiden järjestys (sápmi / sápmelaš) vaihtelee sanakirjan tunnisteiden mukaan (tuonti 2026-12-01), joten sääntö
  // kummallekin; käyttäjän oma valinta (vaihda, Lauseen valikko) pysyy
  if (t.pick?.base === "saamelainen" && !t.userChoice && /^(sápmi|sápmelaš)$/.test(t.choice.sme_lemma)) {
    const nx = tokens.slice(i + 1).find((x) => !x.punct);
    if (nx?.pick?.pos === "N" && nx.choice && (nx.pick.cell || "") === (t.pick.cell || "")) return { form: "sámi", base: "sápmi", tag: "Attr", exact: true };
    // vain yksikkö: monikossa sámit (Sámit orrot njealji riikkas) on yhtä tavallinen kuin sápmelaččat, ja testilauseiden
    // ihmiskäännökset käyttävät sitä
    const want = /^Pl/.test(t.pick.cell || "") ? "sápmi" : "sápmelaš";
    const alt = lauseCandidates("saamelainen", "N").find((r) => r.sme_lemma === want && r.pos === "N");
    if (alt) t.choice = alt;
  }
  // Näin parhaat = Oidnen buoremusaid: yksin olevan vertailumuodon sijat ovat sanakirjassa omalla hakusanallaan (buoremus)
  { const d = t.pick?.pos === "A" && !t.smeTag && !t.userChoice && /^(Comp|Superl)\+((?:Sg|Pl)\+.+)$/.exec(t.pick.cell || "");
    if (d && d[2] !== "Sg+Nom" && !lauseAttrPos(tokens, i)) {
      const P = loadWord(t.choice.id).paradigm, L = (P.get(d[1] + "+Sg+Nom") || []).map((x) => x.replace(/ .*/, ""));
      const w = L.length && ![...P.keys()].some((x) => x.startsWith(d[1] + "+Pl")) && all(`SELECT * FROM dictionary WHERE pos = 'A' AND sme_lemma IN (${L.map(() => "?").join(",")})`, L).find((r) => loadWord(r.id).paradigm.has("Pl+Nom"));
      if (w) { const obj = d[2] === "Pl+Nom" && !t.forceTag && tokens.slice(0, i).some((x) => x.pick?.pos === "V" && x.pick.base !== "olla" && /\+(Sg[123]|Pl[12])$/.test(x.pick.cell || "")) && !tokens.some((x) => x.pick?.base === "olla");
        const o = [t.pick, t.choice, t.forceTag]; t.pick = { ...t.pick, cell: d[2] }; t.choice = w; if (obj) t.forceTag = "Pl+Acc"; try { return lauseSamiForm(tokens, i); } finally { [t.pick, t.choice, t.forceTag] = o; } }
    } }
  if (LAUSE_ATTR[t.choice.sme_lemma] && t.pick?.pos === "A" && !/^(Comp|Superl)/.test(t.pick.cell || "") && !t.smeTag && lauseAttrPos(tokens, i)) return { form: LAUSE_ATTR[t.choice.sme_lemma], base: t.choice.sme_lemma, tag: "Attr", exact: true };
  let tag = lauseSamiTag(tokens, i), post = "", guess = false, passive = false;
  if (tag && typeof tag === "object") ({ tag, post = "", guess = false, passive = false } = tag);
  // Verbin vaatima sija (lauseUsage: liikot + illatiivi)
  if (/^Sg\+/.test(t.forceTag || "") && lauseSmePlural(t)) t.forceTag = t.forceTag.replace(/^Sg/, "Pl");
  const used = t.forceTag && !t.smeTag && loadWord(t.choice.id).paradigm.has(t.forceTag);
  if (used) ({ tag, post, guess, passive } = { tag: t.forceTag, post: t.addPost || "", guess: false, passive: false });
  else if (t.addPost && !t.forceTag && !t.smeTag) post = t.addPost;
  // Käyttäjän valitsema saamen taivutusmuoto sanan valikosta (tok.smeTag, lauseFormHtml) ohittaa säännöt
  if (t.smeTag && loadWord(t.choice.id).paradigm.has(t.smeTag)) ({ tag, post, guess, passive } = { tag: t.smeTag, post: "", guess: false, passive: false });
  let form = t.choice.sme_lemma, exact = !t.pick.cell;
  // Kaksi ihmistä = duaali: Ovatko Máhtte ja Biret tulleet? = Leabago …, Máhtte ja Biret ovat = leaba (kuten norjasta ja englannista)
  if (!t.smeTag && typeof tag === "string" && /^Ind\+.*\+Pl3$/.test(tag)) {
    const two = (a) => a >= 0 && tokens[a]?.name && tokens[a + 1]?.word === "ja" && tokens[a + 2]?.name && [tokens[a], tokens[a + 2]].some((x) => lauseNameId(x.nameBase || x.raw)) && tokens[a - 1]?.word !== "ja" && !/^(ja|sekä)$/.test(tokens[a + 3]?.word || "");
    if ((two(i + 1) || two(i - 3) && (i === 3 || tokens[i - 4]?.punct && !tokens[i - 5]?.name)) && loadWord(t.choice.id).paradigm.has(tag.replace("Pl3", "Du3"))) tag = tag.replace("Pl3", "Du3");
  }
  if (!t.smeTag && typeof tag === "string" && /\+Sg3$/.test(tag) && lauseVerbPluralSubject(tokens, i, passive)) tag = tag.replace(/Sg3$/, "Pl3");
  // Saamelaiskäräjät päättävät = Sámediggi mearrida: suomen monikkosana on saamessa yksikkö
  if (!t.smeTag && !passive && typeof tag === "string" && /^(Ind|Cond|Pot|Imprt)\+.*Pl3$/.test(tag) && t.pick?.pos === "V" && /Pl3$/.test(t.pick.cell || "")) {
    if (lauseSgSubject(tokens) && loadWord(t.choice.id).paradigm.has(tag.replace(/Pl3$/, "Sg3"))) tag = tag.replace(/Pl3$/, "Sg3");
  }
  if (!t.smeTag && !passive && typeof tag === "string" && /^(Ind|Cond|Pot)\+.*Sg3$/.test(tag) && /^(Prs|Prt|Cond|Pot)\+Sg3$/.test(t.pick?.cell || "") && lauseCountSubject(tokens, i)) tag = tag.replace(/Sg3$/, "Pl3");
  // Ilmavoimat harjoittelee = Áibmofámut hárjehallet: subjekti heti verbin edellä
  if (!t.smeTag && !passive && i > 0 && typeof tag === "string" && /^(Ind|Cond|Pot)\+.*Sg3$/.test(tag) && /^(Prs|Prt|Cond|Pot)\+Sg3$/.test(t.pick?.cell || "") && tokens[i - 1].pick?.cell === "Sg+Nom"
    && !tokens[i - 1].px && lauseSmePlural(tokens[i - 1]) && lauseSamiTag(tokens, i - 1) === "Pl+Nom") tag = tag.replace(/Sg3$/, "Pl3");
  if (!t.smeTag && du && !passive && typeof tag === "string" && tag.endsWith("+Pl" + du)) tag = tag.slice(0, -3) + "Du" + du;
  if (passive) {
    let pf = null;
    try { pf = all("SELECT surface FROM sme_passive WHERE word_id = ? AND tag = ?", [t.choice.id, tag])[0]?.surface; } catch (e) { /* vanha aineisto */ }
    if (pf) { form = pf; exact = !guess; tag = "Pass+" + tag; }
    else {
      // Ei passiivia (mannat): monikon 3. persoona (käsitellään = gieđahallet), arvauksena
      guess = true;
      tag = tag.replace("Sg3", "Pl3");
    }
  }
  if (tag && !tag.startsWith("Pass+")) {
    let forms = loadWord(t.choice.id).paradigm.get(tag);
    // Konditionaalin rinnakkaismuodoista -š- (sáhtášin, boađášin, oččošin) eikä -l- (sáhtálin), jotta valinta on aina sama
    if (forms?.length > 1 && tag.startsWith("Cond")) forms = [...forms].sort((a, b) => b.includes("š") - a.includes("š"));
    // Rinnakkaismuodoista sanakirjan esimerkkilauseissa yleisin (lei eikä leai), sitten perusmuodon kanssa sama (mun eikä mon)
    if (forms?.length > 1) {
      let seen = { __proto__: null };
      try {
        seen = Object.fromEntries(all(`SELECT form, n FROM sme_seen WHERE form IN (${forms.map(() => "?").join(",")})`,
          forms.map((f) => f.toLowerCase())).map((r) => [r.form, r.n]));
      } catch (e) { /* vanha aineisto */ }
      forms = [...forms].sort((a, b) => (seen[b.toLowerCase()] || 0) - (seen[a.toLowerCase()] || 0));
    }
    // Rinnakkaismuodoista perusmuodon kanssa sama ensin (mun eikä mon)
    // Paitsi säännön pakottamassa akkusatiivissa/genetiivissä sija näkyviin (joka viikko = juohke vahku, ei vahkku; yötyö 10.12.)
    if (forms?.length > 1 && forms.includes(t.choice.sme_lemma) && !(used && /\+(Acc|Gen)$/.test(tag))) forms = [t.choice.sme_lemma, ...forms.filter((f) => f !== t.choice.sme_lemma)];
    else if (forms?.length > 1 && used && /\+(Acc|Gen)$/.test(tag)) forms = [...forms.filter((f) => f !== t.choice.sme_lemma), ...forms.filter((f) => f === t.choice.sme_lemma)];
    if (forms?.length) { form = forms[0]; exact = true; }
  }
  form += clitic;
  // Omistusliite: pronomini eteen (talossani = mu viesus)
  // 3. persoona muualla kuin subjektina on refleksiivinen (hän rakastaa lapsiaan = son ráhkista iežas mánáid);
  // monikon subjektilla iežaset (he menivät koteihinsa)
  // Edellä jo genetiivi (hänen talonsa = su viessu, äidin kotiin): ei toista pronominia
  // Adjektiivit ja luvut välissä ohitetaan (minun paras ystäväni = mu buoremus ustit, ei "mu buoremus mu ustit"; yötyö 10.12.)
  let bi = i - 1, pxPre = null;
  // Vain samassa sijassa oleva attribuutti (toiveikas parantumisestaan: predikatiivi, ei attribuutti)
  const caseOf = (c) => String(c || "").replace(/^(Comp|Superl)\+/, "").replace(/^(Sg|Pl)\+/, "").replace(/^Acc$/, "Gen");
  while (bi >= 0 && !tokens[bi].punct && (tokens[bi].pick?.pos === "A" || tokens[bi].pick?.pos === "Num") && !tokens[bi].px
    && caseOf(tokens[bi].pick.cell) === caseOf(t.pick?.cell)) bi--;
  const before = bi < 0 && i > 0 ? null : bi < i - 1 && tokens[bi] && !tokens[bi].punct ? tokens[bi] : tokens.slice(0, i).reverse().find((x) => !x.punct);
  if (t.px && !(before?.pick && /(^|\+)Gen$/.test(before.pick.cell || ""))) {
    let pron = LAUSE_PX_PRONOUN[t.px];
    if (t.px === "3" && !/(^|\+)Nom$/.test(t.pick.cell || "")) {
      pron = tokens.some((x) => x.pick?.pos === "V" && /Pl3$/.test(x.pick.cell || "") || x.pick?.base === "he") ? "iežaset" : "iežas";
    }
    form = pron + " " + form;
    // Adjektiivit edellä: lauseessa pronomini niiden eteen (ostin uuden autoni = osten mu ođđa biilla; yötyö 10.12.)
    if (bi < i - 1) pxPre = { pron, n: i - 1 - bi };
  }
  // Osista koottu yhdyssana (lauseCompound): alkuosa mukaan lauseeseen, siruun ja valikkoon
  const mod = t.choice.cmpMod || "";
  if (mod) form = form.replace(/\S+$/u, (w) => mod + w.charAt(0).toLowerCase() + w.slice(1));
  // Taso: genetiivi + postpositio (pöydälle = beavddi ala); arvaus näkyy harmaana (likimääräinen)
  if (post) { form += " " + post; tag += " + " + post; }
  return { form, base: mod + t.choice.sme_lemma, tag, exact: exact && !guess, pxPre };
}

function lauseSentence(tokens) {
  const parts = [];
  tokens.forEach((t, i) => {
    if (t.punct) { parts.push({ punct: t.punct }); return; }
    const s = lauseSamiForm(tokens, i);
    if (s && s.form === "") return;  // kanssa sisältyy edeltävän sanan komitatiiviin
    // Pelkkä saamen sidosmuoto (oarje-) ei ole sana: suomen sana hakasulkeisiin kuten tuntematon
    if (s?.pxPre && s.form.startsWith(s.pxPre.pron + " ") && parts.length >= s.pxPre.n && parts.slice(-s.pxPre.n).every((p) => !p.punct)) {
      parts.splice(parts.length - s.pxPre.n, 0, { text: s.pxPre.pron });
      parts.push({ text: s.form.slice(s.pxPre.pron.length + 1) });
      return;
    }
    parts.push({ text: s && !/^-|-$/.test(s.form) ? s.form : `[${t.raw}]`, first: t.sn > 0 && tokens[i - 1]?.sn !== t.sn });
  });
  // Välimerkkien välit (käyttäjätesti 2026-11-30: "Eadni– áhčči", "Mun(eadni)", "\" eadni\""): pilkku, piste ja
  // loppusulku kiinni edelliseen; alkusulku ja ajatusviiva välilyönnin jälkeen; lainausmerkki kiinni sanaan sen
  // mukaan, onko se avaava vai sulkeva; muut merkit (emoji) välilyönnein.
  let out = "", quoteOpen = false;
  for (const p of parts) {
    if (p.first) p.text = p.text.charAt(0).toUpperCase() + p.text.slice(1);  // uusi virke (myös luvun jälkeen: 4-2. Beana)
    if (!p.punct) { out += (out && !/[\s(\[“«]$/.test(out) && !(quoteOpen && /"$/.test(out)) ? " " : "") + p.text; continue; }
    const m = p.punct.trim();
    if (/^["“”«»]$/.test(m)) { out += quoteOpen ? m : (out ? " " : "") + m; quoteOpen = !quoteOpen; continue; }
    if (/^[(\[]$/.test(m)) { out += (out ? " " : "") + m; continue; }
    if (/^[–—-]$/.test(m)) { out += (out ? " " : "") + m + " "; continue; }
    if (/^[.,;:!?)\]…]+$/.test(m)) { out += m; continue; }
    out += (out ? " " : "") + m + " ";
  }
  out = out.replace(/ {2,}/g, " ").replace(/ +([.,;:!?)\]])/g, "$1").trim();
  // Iso alkukirjain myös pisteen, huutomerkin ja kysymysmerkin jälkeen (useampi lause samassa kentässä)
  // (ei järjestysluvun pisteen jälkeen: 79. jagis, mánu 12. beaivi)
  if (typeof smeGrammar === "function") out = smeGrammar(out);
  return out.replace(/(^|(?<!\d)[.!?]\s+)(\p{Ll})/gu, (m, a, c) => a + c.toUpperCase());
}

// --- Näkymä ---

// Avaus haun vierestä: haun teksti mukaan, jos siinä on useampi sana (saisinko yhden kahvin); muuten edellinen lause
// Kirjoitettu lause ja sanojen valinnat (tulkinta, saamen sana, korjattu sana, ohitus) muistetaan: näkymästä
// vahingossa poistuminen (takaisin-ele, Sulje, sanakortti) tai sovelluksen sulkeminen ei hävitä niitä.
function lauseSave() {
  if (lauseNbOwn()) return;
  const text = $("lause-input").value;
  const picks = {};
  lause.tokens.forEach((tok, i) => {
    const p = {};
    if (tok.fixed) p.w = tok.raw;
    // Valinnat sisällöllä, ei järjestysnumerolla tai sanan numerolla: sanakirjan päivitys vaihtaa numerot ja järjestyksen
    // (Auta käännöksissä -virhe 4.12.: numerolla tallennettu valinta osui päivityksen jälkeen toiseen sanaan)
    const akey = (a) => `${a.base}|${a.pos || ""}|${a.cell || ""}`;
    if (tok.analyses?.length > 1 && tok.pick !== tok.analyses[0]) p.r = akey(tok.pick);
    if (tok.choice && tok.candidates?.[0] && tok.choice !== tok.candidates[0]) p.c = `${tok.choice.sme_lemma}|${tok.choice.pos}`;
    if (tok.skip) p.s = 1;
    if (tok.muoto) p.m = tok.muoto;
    if (tok.smeTag) p.f = tok.smeTag;
    if (Object.keys(p).length) picks[i] = p;
  });
  lause.parsedText = text;
  try {
    localStorage.setItem("satni-lause", text);
    localStorage.setItem("satni-lause-picks", JSON.stringify({ text, picks }));
  } catch (e) { /* yksityinen tila */ }
}

function lauseParseRestoring(text) {
  if (lauseNbOwn()) return [];
  const tokens = lauseParse(text);
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem("satni-lause-picks") || "null"); } catch (e) { /* ei tallennettua */ }
  if (saved && saved.text === text) {
    for (const [i, p] of Object.entries(saved.picks || {})) {
      const tok = tokens[Number(i)];
      if (!tok) continue;
      if (p.w) Object.assign(tok, lauseParse(p.w)[0], { raw: p.w, fixed: true });
      // Vanha muoto (numerot) ohitetaan: oletusvalinta on parempi kuin päivityksen jälkeen väärä sana
      const ra = typeof p.r === "string" ? tok.analyses?.find((a) => `${a.base}|${a.pos || ""}|${a.cell || ""}` === p.r) : null;
      if (ra) {
        tok.pick = ra;
        tok.candidates = lauseCandidates(tok.pick.base, tok.pick.pos);
        tok.choice = tok.candidates[0] || null;
      }
      const rc = typeof p.c === "string" ? tok.candidates?.find((c) => `${c.sme_lemma}|${c.pos}` === p.c) : null;
      if (rc) { tok.choice = rc; tok.userChoice = true; }
      if (p.s) { tok.skip = true; tok.known = true; }
      if (p.m) tok.muoto = p.m;
      if (p.f) tok.smeTag = p.f;
    }
  }
  lause.parsedText = text;
  return tokens;
}

function openLause() {
  const typed = $("search").value.trim(), input = $("lause-input"), dir = lauseDir();
  // Haussa kirjoitettu lause tulee mukaan vain kerran: palatessa oma muokattu lause säilyy
  if (typed.includes(" ") && typed !== lause.carried) { input.value = typed; lause.carried = typed; }
  else if (!input.value || input.dataset.dir !== dir) {
    try { input.value = localStorage.getItem(lauseKey(dir)) || ""; } catch (e) { /* yksityinen tila */ }
  }
  input.dataset.dir = dir;
  lauseLimitNote();
  $("lause-view").hidden = false;
  overlayOpened();  // verkkoversion Takaisin sulkee lauseen (app.js)
  renderLauseDir();
  lauseClear();
  lauseGrow();
  // Näkymä aukeaa heti; käännös vasta piirron jälkeen (käyttäjä 10.12.: avaus kesti, kun tekstiä oli tallessa)
  const text = input.value;
  if (dir === "sme") {
    if (text.trim() && lause.smeKey === lauseCacheKey("sme", text) && sent?.lause) {
      const host = $("lause-smeui");
      if ($("sent-body").parentElement !== host) { if (!$("sent-view").hidden) $("sent-view").hidden = true; host.append($("sent-body"), $("sent-sheet")); renderSentView(); }
      return lauseFocus(input);
    }
    if (!text.trim()) { renderLauseSme(); return lauseFocus(input); }
    lauseCacheShow(dir, text);
    lauseLater((id) => lauseSmeGo(id));
  } else if (lauseNbOwn() ? text === lause.nbText && lause.nbLast : text === lause.parsedText && lause.tokens.length) {
    renderLause();
  } else if (!text.trim()) {
    lause.tokens = lauseParseRestoring(text);
    renderLause();
  } else {
    lauseCacheShow(dir, text);
    lauseLater(() => { if (!lauseNbOwn()) lause.tokens = lauseParseRestoring($("lause-input").value); renderLause(); });
  }
  lauseFocus(input);
}
function lauseClear() { $("lause-clear").hidden = !$("lause-input").value; lausePrevShow(); }
function lauseFocus(input) {
  // Näppäimistö aukeaa vain, kun käyttäjä napauttaa tekstikenttää (käyttäjä 15.12.): välilehden avaus tai suunnan vaihto ei
  // tuo sitä esiin. Tietokoneella (hiiri, ei kosketusta) kohdistus säilyy, koska se ei peitä mitään.
  if (!input.value.trim() && !matchMedia("(pointer: coarse)").matches) input.focus();
}

// Takaisin-ele ja Esc: ensin pieni sanakortti, sitten sanan valikko, sitten näkymä (MainActivity.goBackOrFinish kutsuu closeOcr:ia)
function closeLause() {
  if ($("lause-view").hidden) return false;
  if (sent?.lause && sent.sheet != null) { sent.sheet = null; sent.split = null; renderSentView(); return true; }
  if (!$("lause-card").hidden) $("lause-card").hidden = true;
  else if (!$("lause-pop").hidden) lauseClosePop();
  else { $("lause-view").hidden = true; overlayClosed(); if (typeof stopTts === "function") stopTts(); }
  return true;
}

function renderLause() {
  if (lauseNbOwn()) return renderLauseNb();
  const tokens = lause.tokens;
  $("lause-chips").innerHTML = tokens.map((tok, i) => {
    if (tok.punct) return "";
    const s = lauseSamiForm(tokens, i);
    const cls = !tok.known ? "unk" : s && !s.exact ? "approx" : "";
    return `<button class="lause-chip ${cls}" data-i="${i}"><span class="lc-fin">${esc(tok.raw)}</span>` +
      (s ? `<span class="lc-sme">${esc(s.form || "–")}</span><span class="lc-base">${esc(s.base)}</span>`
         : `<span class="lc-sme">?</span><span class="lc-base">${esc(t("lauseUnknown"))}</span>`) + "</button>";
  }).join("");
  $("lause-clear").hidden = !$("lause-input").value;
  lauseGrow();
  // Tuntematon sana hakasulkeissa, kuten norjassa ja englannissa (käyttäjä 26.12.: "yes to all"); ennen koko lause jäi pois.
  // Vähintään yhden sanan on käännyttävä, muuten tulos olisi pelkkä kirjoitettu teksti.
  const ready = tokens.some((tok) => !tok.punct && !tok.skip && (tok.neg || tok.name || tok.num || tok.post != null || tok.fix || tok.choice));  // fix ilman sanakirjan vastinetta: huomenta = iđit, vuonna = jagi (yötesti 2026-12-03)
  $("lause-result").hidden = !ready;
  if (ready) $("lause-sme").textContent = lauseSentence(tokens.filter((tok) => !tok.skip));
  $("lause-pop").hidden = true;
}

function lauseOpenChip(i) {
  const tok = lause.tokens[i], pop = $("lause-pop");
  // Vanha siru (lause jäsennettiin uudelleen ennen sirujen piirtoa): ei sanaa tällä paikalla (yötesti 06.12.: kestotestin TypeError)
  if (!tok) { lauseClosePop(); return; }
  let html = "";
  if (tok.known && tok.candidates?.length) {
    const cell = tok.pick.cell ? ` · ${lauseCellLabel(tok.pick.cell)}` : "";
    // Monitulkintainen muoto (tulen = tulla, 1. p. / tuli, genetiivi): tulkinnan voi vaihtaa
    const readings = (tok.analyses || []).length > 1
      ? `<p class="lp-sub">${esc(t("lauseReading"))}</p>` + tok.analyses.map((a, k) =>
          `<label><input type="radio" name="lp-reading" value="${k}"${a === tok.pick ? " checked" : ""}> ${esc(a.base)} · ${esc(lauseCellLabel(a.cell))}</label>`).join("") : "";
    const muoto = lauseMuotoHtml(i) + lauseFormHtml(i);
    html = lauseHead(`${esc(tok.raw)} = ${esc(tok.pick.base)}${esc(cell)}${tok.clitic ? " + -" + esc(tok.clitic) : ""}`) + muoto + readings +
      (muoto || readings ? `<p class="lp-sub">${esc(t("lauseSamiWord"))}</p>` : "") +
      tok.candidates.map((c, k) => `<div class="lp-row"><label><input type="radio" name="lp" value="${k}"${c === tok.choice ? " checked" : ""}>` +
        `<span><b>${esc(c.sme_lemma)}</b> <span class="muted small">${esc(c.pos)}</span>` +
        `<span class="lp-gloss">${esc(lauseGloss(c.id))}</span></span></label>` +
        `<button type="button" class="lp-info" data-k="${k}" aria-label="${esc(t("lauseCheckWord"))}" title="${esc(t("lauseCheckWord"))}">i</button></div>`).join("");
  } else {
    const sug = lauseSuggestions(tok.word);
    html = lauseHead(`${esc(tok.raw)}: ${esc(t("lauseDidYouMean"))}`) +
      sug.map((w) => `<label><input type="radio" name="lp" data-word="${esc(w)}"> ${esc(w)}</label>`).join("") +
      `<label><input type="radio" name="lp" data-skip="1"> ${esc(t("lauseSkip"))}</label>` +
      `<button type="button" class="chip-btn lp-search" data-q="${esc(tok.raw)}">${esc(t("lauseSearchWord", tok.raw))}</button>`;
  }
  pop.innerHTML = html;
  pop.dataset.i = i;
  pop.hidden = false;
  for (const b of document.querySelectorAll(".lause-chip")) b.classList.toggle("open", Number(b.dataset.i) === i);
}

// Suomen taivutusmuodon nimi tulkintalistaan (Sg+Par = yks. partitiivi, Prs+ConNeg = preesens, kieltomuoto)
const LAUSE_LABELS = {
  fi: { Sg: "yks.", Pl: "mon.", Nom: "nominatiivi", Gen: "genetiivi", Acc: "akkusatiivi", Par: "partitiivi", Ine: "inessiivi",
        Ela: "elatiivi", Ill: "illatiivi", Loc: "lokatiivi", Com: "komitatiivi", Du: "duaali", Ade: "adessiivi", Abl: "ablatiivi", All: "allatiivi", Ess: "essiivi", Tra: "translatiivi",
        Prs: "preesens", Prt: "imperfekti", Cond: "konditionaali", Pot: "potentiaali", Imprt: "imperatiivi", ConNeg: "kieltomuoto",
        Inf: "perusmuoto", PrfPrc: "perfektin partisiippi", PrsPrc: "preesensin partisiippi", PssPrfPrc: "passiivin partisiippi",
        Pss: "passiivi", InfMa: "3. infinitiivi", InfE: "2. infinitiivi", Minen: "-minen-muoto", Comp: "komparatiivi", Superl: "superlatiivi", person: (n, p) => `${p}. persoona ${n}` },
  nb: { Sg: "ent.", Pl: "fl.", Nom: "nominativ", Gen: "genitiv", Acc: "akkusativ", Par: "partitiv", Ine: "inessiv", Ela: "elativ",
        Ill: "illativ", Loc: "lokativ", Com: "komitativ", Du: "dual", Ade: "adessiv", Abl: "ablativ", All: "allativ", Ess: "essiv", Tra: "translativ", Prs: "presens",
        Prt: "preteritum", Cond: "kondisjonalis", Pot: "potensialis", Imprt: "imperativ", ConNeg: "nektende form", Inf: "infinitiv",
        PrfPrc: "perfektum partisipp", PrsPrc: "presens partisipp", PssPrfPrc: "passiv partisipp", Pss: "passiv",
        InfMa: "3. infinitiv", InfE: "2. infinitiv", Minen: "-minen-form", Comp: "komparativ", Superl: "superlativ", person: (n, p) => `${p}. person ${n}` },
  // Englanti (yötyö 09.12.: englanninkielisessä käyttöliittymässä nimet näkyivät suomeksi)
  en: { Sg: "sg.", Pl: "pl.", Nom: "nominative", Gen: "genitive", Acc: "accusative", Par: "partitive", Ine: "inessive", Ela: "elative",
        Ill: "illative", Loc: "locative", Com: "comitative", Du: "dual", Ade: "adessive", Abl: "ablative", All: "allative", Ess: "essive", Tra: "translative", Prs: "present",
        Prt: "past", Cond: "conditional", Pot: "potential", Imprt: "imperative", ConNeg: "negative form", Inf: "infinitive",
        PrfPrc: "perfect participle", PrsPrc: "present participle", PssPrfPrc: "passive participle", Pss: "passive",
        InfMa: "3rd infinitive", InfE: "2nd infinitive", Minen: "-minen form", Comp: "comparative", Superl: "superlative", person: (n, p) => `${p}${["st", "nd", "rd"][p - 1]} person ${n}` },
};
function lauseCellLabel(cell) {
  if (!cell) return "";
  const L = LAUSE_LABELS[settings.uiLang] || LAUSE_LABELS.fi;
  return cell.split("+").map((part) => {
    const m = part.match(/^(Sg|Du|Pl)([123])$/);
    return m ? L.person(L[m[1]], m[2]) : L[part] || part;
  }).join(", ").replace(/^(yks\.|mon\.|ent\.|fl\.|sg\.|pl\.), /, "$1 ");
}

// Kieliehdotus (käyttäjä 07.12.: saamenkielinen teksti suomi -> saame -suunnassa jäi lähes kokonaan tuntemattomaksi):
// vähintään kolme sanaa; saamen kirjaimet (á č đ ŋ š ŧ ž) tai ä/ö ratkaisevat, kun vain toisia on; muuten kumpi tunnistaa
// enemmän sanoja (sharedLauseDir). Vain suomenkielisessä käyttöliittymässä (muilla kielillä suunta on aina saame -> kieli).
let lauseGuessText = null, lauseGuessDir = null;
// Norjaksi ja englanniksi (käyttäjä 09.12.: norja samanveroiseksi): æ/ø/å tai sanojen tunnistus norjan/englannin koneella
function lauseGuessOther(text) {
  const head = (text.match(/\S+/g) || []).slice(0, 8).join(" ");
  const low = lauseNoNames(text), sme = /[áčđŋšŧž]/i.test(low), nb = settings.uiLang === "nb" && /[æøå]/i.test(low);
  if (sme !== nb) return sme ? "sme" : "fi";
  if (sme && nb) return null;
  let own = 0, sm = 0;
  try {
    const prev = NBL_SRC; NBL_SRC = settings.uiLang === "en" ? "eng" : "nob";
    try { own = lauseNbParse(settings.uiLang === "en" && typeof enlPrep === "function" ? enlPrep(head) : head).filter((x) => !x.punct && /\p{L}/u.test(x.raw || x.w || "") && ((x.an || []).length || x.fixed || x.kind)).length; } finally { NBL_SRC = prev; }
  } catch (e) { /* tuntematon */ }
  try { const n0 = lauseNewWords(head), t0 = performance.now(); const tk = lauseSmeBuild(head, {}).toks; sm = tk.filter((x) => !x.unknown && !(x.punct && !x.clean) && /\p{L}/u.test(x.clean || "")).length + (/^\s*\p{L}{3,} go /u.test(head) && /\p{L}{3,}go$/iu.test(tk[0]?.clean || "") ? 1 : 0);  /* Boahtá go = yhdistetty Boahtágo: kaksi sanaa */ if (n0 >= 2) lauseSmeRate = Math.max(lauseSmeRate, (performance.now() - t0) / n0); } catch (e) { /* tuntematon */ }
  // Vähintään puolet sanoista tunnistettava (sweep 09.12.: suomenkielinen teksti norjan käyttöliittymässä -> "näyttää norjalta", kun luen + ja tunnistettiin)
  const words = (head.match(/\p{L}+/gu) || []).length, half = (k) => k * 2 >= words;
  const g = sm > own && half(sm) ? "sme" : own > sm && half(own) ? "fi" : null;
  return g === lauseDir() ? null : g;
}
function lauseGuessShort(text) {
  if ((text.match(/\p{L}+/gu) || []).length < 2 || lauseDir() === "sme" || !(text.match(/[\p{L}\p{M}]+/gu) || []).some((w, i) => /[áčđŋŧ]/i.test(w) && (!i || /^\p{Ll}/u.test(w)))) return null;  // Hei Máhtte ei riitä
  try { return lauseSmeBuild(text, {}).toks.every((x) => !x.unknown || (x.punct && !x.clean)) ? "sme" : null; } catch (e) { return null; }
}
function lauseGuess(text) {
  // Lyhytkin lause, jossa on saamen kirjain (Mun boađán.; ei nimissä): vihje heti. Muuten vähintään kolme sanaa
  if ((text.match(/\p{L}+/gu) || []).length < 3) return lauseGuessShort(text);
  if (settings.uiLang === "nb" || settings.uiLang === "en") return lauseGuessOther(text);
  const low = lauseNoNames(text), sme = /[áčđŋšŧž]/i.test(low), fi = /[äö]/i.test(low);
  if (sme !== fi) return sme ? "sme" : "fi";
  if (sme && fi) return null;
  const head = (text.match(/\S+/g) || []).slice(0, 8).join(" "), n0 = lauseNewWords(head), t0 = performance.now();
  const g = sharedLauseDir(head);
  if (n0 >= 2) lauseSmeRate = Math.max(lauseSmeRate, (performance.now() - t0) / n0 / 1.5);  // mukana myös suomen jäsennys  // vain alku: koko tekstin toinen käännös jumitti (yötesti 09.12.)
  return g === lauseDir() ? null : g;
}
function lauseSwitchNote() {
  const el = $("lause-switch");
  if (!el) return;
  const text = $("lause-input").value.trim();
  let g = null;
  if (lauseUiOk() && text) {
    if (text !== lauseGuessText) { lauseGuessText = text; try { lauseGuessDir = withQueryMemo(() => lauseGuess(text)); } catch (e) { lauseGuessDir = null; } }
    g = lauseGuessDir;
  }
  el.hidden = !g || g === lauseDir();
  // Väärän suunnan käännös on hölynpölyä (Motorola 18.12.: "Minä vahvenen Helsingissä…"): piiloon, kunnes suunta vaihtuu
  el.parentElement?.classList.toggle("lause-wrongdir", !el.hidden);
  if (el.hidden) return;
  el.querySelector("span").textContent = t(g === "sme" ? "lauseLooksSme" : "lauseLooksFi");
  const b = el.querySelector("button");
  b.textContent = t(g === "sme" ? "lauseSwitchSme" : "lauseSwitchFi");
  b.dataset.dir = g;
}
// Pituusraja (textarea maxlength; tallennettu tai siirretty teksti katkaistaan samaan): oletus 300 merkkiä (yötesti 09.12.:
// hidas puhelin jumittui), asetuksista enintään 2 000 (käyttäjä 11.12.)
const LAUSE_MAXES = [300, 500, 1000, 2000];
const lauseMax = () => (LAUSE_MAXES.includes(settings.lauseMax) ? settings.lauseMax : 300);
const lauseMaxText = (n) => n.toLocaleString(settings.uiLang === "en" ? "en-GB" : "fi-FI");
function lauseLimitNote() {
  const el = $("lause-input"), max = lauseMax();
  if (el.maxLength !== max) el.maxLength = max;
  if (el.value.length > max) el.value = el.value.slice(0, max);
  if ($("lause-limit")) { $("lause-limit").textContent = t("lauseLimit", lauseMaxText(max)); $("lause-limit").hidden = el.value.length < max; }
}
// Tekstikenttä kasvaa tekstin mukana (pitkä lause ei katkea), enintään 40 % näytön korkeudesta
function lauseGrow() {
  const el = $("lause-input");
  el.style.height = "auto";
  el.style.height = Math.min(el.scrollHeight + 2, window.innerHeight * 0.4) + "px";
}

// Muoto-lista substantiiville, jonka -lla/-lta/-lle voi tarkoittaa saamessa eri asioita: paikka (kassalla = kássas),
// keino (autolla = biillain) tai päällä (pöydällä = beavddi alde). Jokaisen vaihtoehdon kohdalla näkyy valmis saamen muoto.
function lauseMuotoHtml(i) {
  const tok = lause.tokens[i];
  const m = (tok.pick?.cell || "").match(/^(Sg|Pl)\+(Ade|Abl|All)$/);
  if (!m || tok.pick.pos !== "N" || !tok.choice || tok.choice.subtype === "Prop" || tok.choice.human) return "";
  const owner = m[2] === "Ade" && lause.tokens.slice(i + 1).some((x) => x.pick?.base === "olla" && /(Sg3|Pl3)$/.test(x.pick.cell || ""));
  const current = tok.muoto || (owner ? "place" : lauseDefaultMuoto(tok.choice, m[2], lauseExistential(lause.tokens, i)));
  const saved = tok.muoto;
  const rows = LAUSE_MUOTOT[m[2]].map((opt) => {
    tok.muoto = opt;
    const form = lauseSamiForm(lause.tokens, i)?.form || "";
    return `<label><input type="radio" name="lp-muoto" value="${opt}"${opt === current ? " checked" : ""}>` +
      `<span><b>${esc(form)}</b> <span class="muted small">${esc(t("lauseForm_" + opt + "_" + m[2]))}</span></span></label>`;
  });
  tok.muoto = saved;
  return `<p class="lp-sub">${esc(t("lauseForm"))}</p>` + rows.join("");
}

// Saamen taivutusmuodon valinta sanan valikossa: sijamuodot (yks./mon.) tai verbin persoonamuodot samassa
// tempuksessa ja perusmuoto. Ensimmäinen vaihtoehto on lauseen sääntöjen antama muoto (automaattinen).
const LAUSE_SME_CASES = ["Nom", "Acc", "Gen", "Ill", "Loc", "Com", "Ess"];
function lauseFormOptions(tok, autoTag) {
  const par = loadWord(tok.choice.id).paradigm, tags = [...par.keys()];
  const pos = (tok.choice.pos || "").toUpperCase();
  if (pos === "V") {
    const tm = (autoTag || "").match(/^((?:Ind|Cond|Pot)\+(?:Prs|Prt)|Imprt)\+/);
    const prefix = tm ? tm[1] : "Ind+Prs";
    return ["Inf", ...tags.filter((x) => x.startsWith(prefix + "+") && /\+(Sg|Du|Pl)[123]$/.test(x)), prefix + "+ConNeg", "PrfPrc"]
      .filter((x, k, a) => par.has(x) && a.indexOf(x) === k);
  }
  const rank = (x) => { const m = x.match(/^(?:(Sg|Pl)\+)?(\w+)$/); return m ? (m[1] === "Pl" ? 10 : 0) + LAUSE_SME_CASES.indexOf(m[2]) : -1; };
  return tags.filter((x) => /^(?:(Sg|Pl)\+)?(Nom|Acc|Gen|Ill|Loc|Com|Ess)$/.test(x)).sort((a, b) => rank(a) - rank(b));
}
function lauseFormHtml(i) {
  const tok = lause.tokens[i];
  if (!tok.choice) return "";
  const saved = tok.smeTag;
  tok.smeTag = null;
  const auto = lauseSamiForm(lause.tokens, i);
  tok.smeTag = saved;
  const autoTag = typeof auto?.tag === "string" ? auto.tag.replace(/^Pass\+/, "") : "";
  const opts = lauseFormOptions(tok, autoTag);
  if (opts.length < 2) return "";
  // Jokaisen vaihtoehdon muoto samalla tavalla kuin lauseessa (rinnakkaismuodon valinta, liitepartikkeli, omistuspronomini)
  const formOf = (x) => { tok.smeTag = x; const f = lauseSamiForm(lause.tokens, i)?.form || ""; tok.smeTag = saved; return f; };
  const row = (val, form, label) => `<option value="${esc(val)}"${(saved || "") === val ? " selected" : ""}>${esc(form)} · ${esc(label)}</option>`;
  return `<p class="lp-sub">${esc(t("lauseSmeForm"))}</p><select class="lp-form" name="lp-form" aria-label="${esc(t("lauseSmeForm"))}">` +
    row("", auto?.form || "", t("lauseAuto")) + opts.map((x) => row(x, formOf(x), lauseCellLabel(x.replace(/^Ind\+/, "")))).join("") + `</select>`;
}

// Valikon otsikkorivi ja sulkemisrasti
function lauseHead(html) {
  return `<div class="lp-top"><p class="lp-head">${html}</p><button type="button" class="lp-close" aria-label="${esc(t("close"))}" title="${esc(t("close"))}">×</button></div>`;
}

// Sanan valikko kiinni: sama sana uudelleen, rasti, tekstikenttä tai tyhjä kohta näkymässä
function lauseClosePop() {
  $("lause-pop").hidden = true;
  for (const b of document.querySelectorAll(".lause-chip.open")) b.classList.remove("open");
}

// Saamen sanan lyhyt käännös valikkoon (käyttöliittymän kieli, varalla suomi): galles  mihin kellonaikaan, monelta
function lauseGloss(id) {
  const rows = all(`SELECT lang, translations FROM meanings WHERE word_id = ? AND lang IN (?, 'fin') ORDER BY rowid`, [id, settings.lang]);
  const pick = rows.filter((r) => r.lang === settings.lang);
  const list = (pick.length ? pick : rows).flatMap((r) => splitList(r.translations));
  return [...new Set(list)].slice(0, 3).join(", ");
}

// Pieni sanakortti vaihtoehdon tarkistamiseen lausekääntäjästä poistumatta: merkitykset (enintään 4, kustakin
// yksi esimerkki), muoto tässä lauseessa, kaiutin; "Valitse" vaihtaa sanan, "Koko sanakortti" avaa sanakirjan
// (takaisin-ele palaa lauseeseen).
function lauseShowCard(i, k) {
  const tok = lause.tokens[i], c = tok.candidates[k], card = $("lause-card");
  const { word, meanings } = loadWord(c.id);
  const groups = meaningsByLanguage(meanings).slice(0, 2);
  const chosen = c === tok.choice;
  const s = chosen ? lauseSamiForm(lause.tokens, i) : null;
  const body = groups.map(([lang, ms]) => `<p class="lp-sub">${esc(capitalize(langName(lang) || lang))}</p>` +
    ms.slice(0, 4).map((m) => meaningHtml({ ...m, examples: m.examples.slice(0, 1) }, ms.length > 1)).join("") +
    (ms.length > 4 ? `<p class="muted small">+ ${ms.length - 4}</p>` : "")).join("");
  card.innerHTML = `<div class="lcard-box" role="dialog" aria-label="${esc(word.sme_lemma)}">` +
    `<div class="lcard-head"><span class="lcard-lemma">${esc(word.sme_lemma)}</span>` +
    `<span class="muted small">${esc(wordClassLabel(word.pos, word.subtype))}</span>` +
    `<button type="button" class="speak-btn lcard-speak" aria-label="${esc(t("listen"))}">${SPEAK_ICON}</button></div>` +
    (s && s.form !== word.sme_lemma ? `<p class="small lcard-form">${esc(t("lauseInSentence"))}: <b>${esc(s.form)}</b>` +
      (s.tag ? ` <span class="muted">(${esc(s.tag)})</span>` : "") + `</p>` : "") +
    `<div class="lcard-body">${body || `<p class="muted">${esc(t("lauseUnknown"))}</p>`}</div>` +
    `<div class="lcard-actions">${chosen ? "" : `<button type="button" class="chip-btn lcard-pick">${esc(t("lauseChoose"))}</button>`}` +
    `<button type="button" class="chip-btn lcard-open">${esc(t("lauseFullCard"))}</button>` +
    `<button type="button" class="chip-btn lcard-close">${esc(t("close"))}</button></div>` + reportLinkHtml("lcard-report") + `</div>`;
  card.hidden = false;
  card.querySelector(".lcard-speak").onclick = (e) => speak(word.sme_lemma, e.currentTarget);
  card.querySelector(".lcard-close").onclick = () => { card.hidden = true; };
  card.querySelector("[data-report]").onclick = (e) => {
    e.preventDefault();
    openCtxReport({ place: "lause", word: word.sme_lemma, lines: [
      ["sentence", $("lause-input").value], ["shown", groups.map(([lang, ms]) => `${langName(lang) || lang}: ${ms.slice(0, 4).map((m) => [].concat(m.translations || []).join(", ")).filter(Boolean).join("; ")}`).join(" · ")],
      ["form", s && s.form !== word.sme_lemma ? `${s.form}${s.tag ? " (" + s.tag + ")" : ""}` : ""],
    ] });
  };
  card.onclick = (e) => { if (e.target === card) card.hidden = true; };
  const pick = card.querySelector(".lcard-pick");
  if (pick) pick.onclick = () => { tok.choice = c; card.hidden = true; renderLause(); lauseSave(); lauseOpenChip(i); };
  card.querySelector(".lcard-open").onclick = () => {
    card.hidden = true;
    $("lause-view").hidden = true;
    const index = queryDatabase(word.sme_lemma).findIndex((r) => r.id === c.id);
    search(word.sme_lemma, Math.max(index, 0));
    lauseReturnHash = location.hash;
  };
}

let lauseReturnHash = null;  // lauseesta avatun sanakortin osoite: takaisin-ele palaa siitä lauseeseen

function bindLause() {
  if (!$("lause-view")) return;
  $("lause-btn").onclick = openLause;
  bindSentView();  // saame -> käyttöliittymän kieli käyttää lausenäkymän siruja ja valikkoa myös ilman kuvahakua
  // Suunnan vaihto: kummallakin suunnalla oma tallennettu teksti
  $("lause-dir").onclick = (e) => {
    const b = e.target.closest("[data-dir]");
    if (!b || b.dataset.dir === lauseDir()) return;
    const input = $("lause-input");
    try { localStorage.setItem(lauseKey(lauseDir()), input.value); localStorage.setItem("satni-lause-dir", b.dataset.dir); } catch (err) { /* yksityinen tila */ }
    // Kääntäjien tapaan (käyttäjä 18.12., U5: teksti näytti katoavan): jos uudella suunnalla ei ole omaa tekstiä,
    // näkyvä käännös siirtyy syötteeksi (fi "minä luen" -> sme-kenttään "mun lohkan"); muuten suunnan oma teksti
    const from = lauseDir(), shown = (from === "sme" ? $("sent-text")?.closest("#lause-smeui") && $("sent-text")?.textContent
      : !$("lause-result").hidden && $("lause-sme").textContent) || "";
    lause.dir = b.dataset.dir;
    try { input.value = localStorage.getItem(lauseKey(lause.dir)) || ""; } catch (err) { input.value = ""; }
    if (!input.value.trim() && input.value !== undefined && shown.trim() && $("lause-input").value === "") {
      input.value = shown.trim().replace(/\s+/g, " ").slice(0, 300);
      try { localStorage.setItem(lauseKey(lause.dir), input.value); } catch (err) { /* yksityinen tila */ }
    }
    lauseLimitNote();
    input.dataset.dir = lause.dir;
    renderLauseDir(); lauseCacheShow(lause.dir, input.value);
    lauseLater(() => { if (lause.dir === "fi" && !lauseNbOwn()) lause.tokens = lauseParseRestoring(input.value); lauseRender(); });
  };
  // Kieliehdotuksen napautus: suunta vaihtuu ja kirjoitettu teksti siirtyy mukaan (väärän suunnan tallennus tyhjenee)
  $("lause-switch").onclick = (e) => {
    const b = e.target.closest("button[data-dir]");
    if (!b || b.dataset.dir === lauseDir()) return;
    const input = $("lause-input"), text = input.value, d = b.dataset.dir;
    try { localStorage.setItem(lauseKey(lauseDir()), ""); localStorage.setItem("satni-lause-dir", d); localStorage.setItem(lauseKey(d), text); } catch (err) { /* yksityinen tila */ }
    lause.dir = d;
    input.value = text;
    input.dataset.dir = d;
    lauseLimitNote();
    renderLauseDir(); lauseCacheShow(d, text);
    lauseLater(() => { if (d === "fi" && !lauseNbOwn()) lause.tokens = lauseParseRestoring(text); lauseRender(); });
  };
  // Virheilmoitus koko lauseesta: suomi, saame ja sanojen valinnat
  $("lause-report").onclick = (e) => {
    e.preventDefault();
    const toks = lause.tokens.filter((tok) => !tok.punct);
    openCtxReport({ place: "lause", word: "", lines: [
      ["sentence", $("lause-input").value], ["shown", $("lause-sme").textContent],
      ["words", toks.map((tok) => `${tok.raw} = ${tok.choice ? tok.choice.sme_lemma : tok.skip ? "–" : "?"}`).join("; ")],
    ] });
  };
  overlayLayerFns.push(() => ($("lause-view").hidden ? 0 : (!$("lause-pop").hidden) + (!$("lause-card").hidden) + (sent?.lause && sent.sheet != null ? 1 : 0)));  // sanan valikko ja kortti (app.js)
  const closeOcrBase = window.closeOcr;
  window.closeOcr = () => closeLause() || (closeOcrBase ? closeOcrBase() : false);
  const backToOcrBase = window.backToOcr;
  // Paluu lauseeseen vain, jos lausekääntäjä on yhä käytössä: kortilla ollessa käyttöliittymä on voitu vaihtaa
  // norjaksi (lause vain suomeksi) tai kokeilu kytkeä pois (applyExperimental piilottaa painikkeen)
  const lauseAvailable = () => !$("lause-btn").hidden;
  window.backToOcr = () => {
    if (lauseReturnHash && !lauseAvailable()) lauseReturnHash = null;
    if (lauseReturnHash && location.hash === lauseReturnHash) {
      lauseReturnHash = null;
      $("lause-view").hidden = false;
      lauseRender();
      return true;
    }
    return backToOcrBase ? backToOcrBase() : false;
  };
  // Selaimen takaisin-painike (verkkosovellus): sanakortista takaisin lauseeseen
  window.addEventListener("popstate", () => {
    if (lauseReturnHash && location.hash !== lauseReturnHash) {
      const back = lauseAvailable();
      lauseReturnHash = null;
      if (!back) return;
      $("lause-view").hidden = false;
      lauseRender();
    }
  });
  $("lause-pop").addEventListener("click", (e) => {
    const b = e.target.closest(".lp-info");
    if (b) lauseShowCard(Number($("lause-pop").dataset.i), Number(b.dataset.k));
    // Tuntematon sana: haku sanakirjasta (esim. saamenkielinen sana tai kirjoitusvirhe); takaisin-ele palaa lauseeseen
    const q = e.target.closest(".lp-search");
    if (q) {
      lauseClosePop();
      $("lause-view").hidden = true;
      $("search").value = q.dataset.q;
      search(q.dataset.q);
      lauseReturnHash = location.hash;
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open]") && closeLause()) e.preventDefault();
  });
  $("lause-speak").onclick = () => speak($("lause-sme").textContent, $("lause-speak"));
  let timer = null;
  const reparse = () => {
    clearTimeout(timer);
    // Muuttumaton teksti: ei käännöstä eikä latausmerkkiä
    const v0 = $("lause-input").value, dirty = lauseDir() === "sme" ? !lauseSmeSame(v0) : lauseNbOwn() ? v0 !== lause.nbText : v0 !== lause.parsedText;
    // Takaisin jo käännettyyn tekstiin hitaan laitteen napautusrivin jälkeen: tulos on taas ajan tasalla (testi 17.12., Z13)
    if (!dirty && lause.goStale && !$("lause-go-row").hidden) { lause.goStale = false; $("lause-go-row").hidden = true; $("lause-view").classList.remove("lause-stale"); }
    if (!dirty) { if ($("lause-busy") && !$("lause-busy").hidden) lauseCancel(true); return; }
    // Käännä-painike odottaa tätä samaa tekstiä: painikkeen napautus vie kohdistuksen kentästä (change), eikä se saa
    // piilottaa painiketta sormen alta (käyttäjä 11.12.: Käännä piti painaa monta kertaa)
    if (!$("lause-go-row").hidden && lause.goText === v0) return;
    lauseLater((id) => {
      // Tekstikentän change-tapahtuma (kentästä poistuttaessa) ilman muutosta ei saa lukea lausetta uudelleen:
      // muuten sanan napautus heti kirjoittamisen jälkeen avaa valikon, jonka uudelleenpiirto heti sulkee
      if (lauseDir() === "sme") {
        const v = $("lause-input").value;
        if (lauseSmeSame(v)) { $("lause-go-row").hidden = true; $("lause-view").classList.remove("lause-stale"); return; }
        // Hidas laite: pitkä teksti käännetään vasta napautuksella, ettei kirjoitus jumitu
        // Nopeus vielä tuntematon (esim. pitkä teksti liitetty heti): kokeillaan 8 ensimmäisellä sanalla
        if (v.length > LAUSE_SLOW_LEN && !lauseSmeRate) { const probe = (v.match(/\S+/g) || []).slice(0, 1).join(" "), n0 = Math.max(1, lauseNewWords(probe)), t0 = performance.now(); try { lauseSmeBuild(probe, {}); } catch (e) { /* tuntematon */ } lauseSmeRate = (performance.now() - t0) / n0 * 1.5; }
        if (v.length > LAUSE_SLOW_LEN && (lauseSmeSlow || lauseNewWords(v) * lauseSmeRate > 1500)) { $("lause-go-row").querySelector("span").textContent = t("lauseGoNote"); $("lause-go-row").hidden = false; lause.goStale = true; lause.goText = v; try { localStorage.setItem(lauseKey("sme"), v); } catch (e) { /* yksityinen tila */ } return; }
        return lauseSmeGo(id);
      }
      if ($("lause-input").value === lause.parsedText) return;
      if (!lauseNbOwn()) lause.tokens = lauseParseRestoring($("lause-input").value);
      renderLause();
      lauseSave();
      lauseSwitchNote();
    }, lauseDir() === "sme" && $("lause-input").value.length > 120 ? 700 : 300);  // pitkä saamenkielinen teksti: odotetaan kirjoitustaukoa pidempään
  };
  // Puhelimen näppäimistö: viimeinen sana voi olla vielä kesken (alleviivattu), joten luetaan myös sanan valmistuttua
  $("lause-input").oninput = () => { $("lause-clear").hidden = !$("lause-input").value; lausePrevShow(); lauseLimitNote(); lauseGrow(); reparse(); };
  if ($("lause-prev")) $("lause-prev").querySelector("button").onclick = () => {
    let p = "";
    try { p = localStorage.getItem(lauseKey(lauseDir()) + "-prev") || ""; } catch (e) { /* yksityinen tila */ }
    if (!p.trim()) return;
    const input = $("lause-input");
    input.value = p.slice(0, 300); input.dataset.dir = lauseDir();
    input.dispatchEvent(new Event("input", { bubbles: true }));
  };
  // × tyhjentää lauseen, sanojen valinnat ja tallennetun lauseen; kenttä saa kohdistuksen (näppäimistö auki)
  $("lause-go").onclick = () => {  // Käännä: pitkä teksti tai peruttu käännös; latausmerkki näkyy ennen raskasta käännöstä
    clearTimeout(timer);
    lauseLater((id) => {
      if (lauseDir() === "sme") return lauseSmeGo(id);
      if (!lauseNbOwn()) lause.tokens = lauseParseRestoring($("lause-input").value);
      renderLause(); lauseSave(); lauseSwitchNote();
    });
  };
  if ($("lause-cancel")) $("lause-cancel").onclick = () => { clearTimeout(timer); lauseCancel(); };
  // Sulje oikeassa yläkulmassa (käyttäjä 10.12.), kuten Sanastoissa ja peleissä
  if ($("lause-close")) $("lause-close").onclick = () => {
    clearTimeout(timer); lauseCancel(true); if (typeof stopTts === "function") stopTts();  // lauseen ääni pois (äänitesti 18.12.)
    if (sent?.lause && sent.sheet != null) { sent.sheet = null; sent.split = null; }
    $("lause-card").hidden = true; lauseClosePop();
    $("lause-view").hidden = true; overlayClosed();
  };
  $("lause-clear").onclick = () => {
    clearTimeout(timer); lauseCancel(true); $("lause-go-row").hidden = true;
    lauseSavePrev(lauseDir(), $("lause-input").value);
    $("lause-input").value = "";
    lausePrevShow();  // tyhjennetyn lauseen voi palauttaa
    if (lauseDir() === "sme") {
      renderLauseSme();
      try { localStorage.setItem(lauseKey("sme"), ""); } catch (e) { /* yksityinen tila */ }
    } else {
      lause.tokens = [];
      renderLause();
      lauseSave();
    }
    lauseSwitchNote();  // kielivihje pois tyhjennettäessä (Motorola/OnePlus 18.12.)
    $("lause-input").focus();
  };
  $("lause-input").addEventListener("compositionend", reparse);
  $("lause-input").addEventListener("change", reparse);
  $("lause-chips").onclick = (e) => {
    const nb = e.target.closest(".lnb-chip");
    if (nb) {
      const x = lauseNbLast[Number(nb.dataset.nb)], pop = $("lause-pop");
      if (!x || x.cands.length < 2) return;
      if (!pop.hidden && pop.dataset.nb === nb.dataset.nb) { pop.hidden = true; return; }
      pop.dataset.nb = nb.dataset.nb;
      pop.innerHTML = `<p class="muted small">${esc(t("lauseNbPick", x.raw))}</p>` + x.cands.map((c) =>
        `<button type="button" class="chip-btn lnb-alt" data-id="${c.id}" aria-pressed="${c.id === x.chosen.id}" lang="se">${esc(c.sme_lemma)}</button>`).join(" ");
      pop.hidden = false;
      return;
    }
    const b = e.target.closest(".lause-chip");
    if (!b) return;
    const i = Number(b.dataset.i);
    if (lause.tokens[i]?.num || lause.tokens[i]?.post) return;  // numerolla ja postpositiolla ei ole vaihtoehtoja
    if (!$("lause-pop").hidden && Number($("lause-pop").dataset.i) === i) lauseClosePop();
    else lauseOpenChip(i);
  };
  $("lause-input").addEventListener("focus", lauseClosePop);
  $("lause-pop").addEventListener("click", (e) => {
    const a = e.target.closest(".lnb-alt");
    if (!a || !lauseNbOwn()) return;
    const x = lauseNbLast[Number($("lause-pop").dataset.nb)];
    if (!x) return;
    lause.nbChoice = { ...(lause.nbChoice || {}), [x.w]: Number(a.dataset.id) };
    renderLauseNb();
  });
  $("lause-view").addEventListener("click", (e) => {
    if (e.target.closest(".lp-close")) { lauseClosePop(); return; }
    if (!e.target.closest(".lause-chip, .lause-pop, .lause-card")) lauseClosePop();
  });
  $("lause-pop").onchange = (e) => {
    const t = lause.tokens[Number($("lause-pop").dataset.i)], r = e.target;
    if (r.name === "lp-form") {
      t.smeTag = r.value || null;
      renderLause();
      lauseSave();
      lauseOpenChip(Number($("lause-pop").dataset.i));
      return;
    }
    if (r.name === "lp-muoto") {
      t.muoto = r.value;
      t.smeTag = null;
      renderLause();
      lauseSave();
      lauseOpenChip(Number($("lause-pop").dataset.i));
      return;
    }
    if (r.name === "lp-reading") {
      t.muoto = null;
      t.smeTag = null;
      t.pick = t.analyses[Number(r.value)];
      t.candidates = lauseCandidates(t.pick.base, t.pick.pos);
      t.choice = t.candidates[0] || null;
      renderLause();
      lauseSave();
      lauseOpenChip(Number($("lause-pop").dataset.i));
      return;
    }
    if (r.dataset.skip) { t.skip = true; t.known = true; }
    else if (r.dataset.word) {
      const fresh = lauseParse(r.dataset.word)[0];
      Object.assign(t, fresh, { raw: r.dataset.word, fixed: true });
    } else t.choice = t.candidates[Number(r.value)];
    renderLause();
    lauseSave();
  };
}

// Sivun elementit ovat index.html:ssä valmiina; sidotaan heti, kun sivu on luettu (app.js:n main ei odota tätä tiedostoa)
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindLause); else bindLause();
// Sanataulukot ilman prototyyppiä: haku "constructor" ja "__proto__" ei saa osua Objectin omiin kenttiin (testaus 26.12.)
for (const t of [LAUSE_PX_WITH, LAUSE_NEG_DUAL, LAUSE_POS, LAUSE_PX_PRONOUN, LAUSE_CASE_ENDINGS, LAUSE_MUOTOT, LAUSE_LABELS]) Object.setPrototypeOf(t, null);
