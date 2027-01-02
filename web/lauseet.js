// Lausekääntäjä (kokeilu, haara test-lauseet): suomenkielinen lyhyt lause -> pohjoissaame vain sovelluksen omalla
// aineistolla. Jokainen sana tunnistetaan suomen taivutustaulukosta (fin_forms), saamen sana valitaan sanakirjasta
// (trans_search, yleisin ensin) ja muoto haetaan saamen paradigmasta (paradigms). Sanojen väliset säännöt ovat
// tässä tiedostossa (objekti, luku + substantiivi, kielto, -ko -> -go). Käyttäjä näkee jokaisen sanan valinnan ja voi
// vaihtaa sen; tuntemattomalle sanalle ehdotetaan lähimpiä suomen sanoja. Tulos on likimääräinen.

// Säännöllinen lauseke käännetään koneen muotoon vasta ensimmäisellä käytöllä, ja se on hidasta: ensimmäinen norjan- tai englanninkielinen lause
// ajaisi tuhansia. lrp, ltx, lex ja lmx ovat samat kuin replace, test, exec ja match, mutta ohittavat lausekkeen, jos sanaa, joka osumassa on pakko olla, ei ole tekstissä.
const LRX_NEED = new Map();
function lrxNeeds(src, flags) {  // [sana, …]: osumassa on aina jokin näistä; null = ei tiedetä
  const ci = flags.includes("i"), n = src.length; let i = 0, bad = /[vy]/.test(flags);
  const better = (a, b) => { if (!a) return b; if (!b) return a; const ml = (x) => { let m = 99; for (const s of x) if (s.length < m) m = s.length; return m; }, p = ml(a), q = ml(b); return q > p || (q === p && b.length < a.length) ? b : a; };
  const alt = () => {  // vaihtoehdot |-merkkien välissä: kaikilla oltava vaatimus
    let all = [], open = false;
    for (;;) {
      let best = null, run = ""; const cut = () => { if (run) { best = better(best, [run]); run = ""; } };
      while (i < n && src[i] !== "|" && src[i] !== ")" && !bad) {
        const c = src[i]; let ch = "", need = null, group = false;
        if (c === "(") {
          group = true; let neg = false;
          if (src[i + 1] === "?") {
            const t = src.slice(i + 2, i + 4);
            if (t[0] === ":") i += 3; else if (t[0] === "=") i += 3; else if (t[0] === "!") { i += 3; neg = true; } else if (t === "<=") i += 4; else if (t === "<!") { i += 4; neg = true; }
            else { const e = src.indexOf(">", i); if (t[0] !== "<" || e < 0) { bad = true; return null; } i = e + 1; }
          } else i++;
          cut(); need = alt(); if (src[i] !== ")") { bad = true; return null; } i++; if (neg) need = null;
        } else if (c === "[") { i++; while (i < n && src[i] !== "]") i += src[i] === "\\" ? 2 : 1; i++; }
        else if (c === "\\") {
          const e = src[i + 1];
          if (/[pP]/.test(e) && src[i + 2] === "{") i = src.indexOf("}", i) + 1; else if (/[a-zA-Z0-9]/.test(e)) { if (/[ukxc]/.test(e)) { bad = true; return null; } i += 2; } else { ch = e; i += 2; }
        } else if (c === "^" || c === "$" || c === ".") i++;
        else if (c === "*" || c === "+" || c === "?" || c === "{") { bad = true; return null; }
        else { ch = c; i++; }
        // määrä: ? * {0,…} = voi puuttua
        const q = src[i]; let quant = false, opt = false;
        if (q === "?" || q === "*") { quant = opt = true; i++; } else if (q === "+") { quant = true; i++; } else if (q === "{") { quant = true; opt = src[i + 1] === "0" || src[i + 1] === ","; i = src.indexOf("}", i) + 1; }
        if (quant && src[i] === "?") i++;
        if (ch) { if (quant) { cut(); if (!opt) best = better(best, [ch]); } else run += ch; } else { cut(); if (group && need && !opt) best = better(best, need); }
      }
      cut(); if (bad) return null;
      if (best) all = all.concat(best); else open = true;
      if (src[i] === "|") { i++; continue; }
      return open || all.length > 150 ? null : all;
    }
  };
  const r = alt(); if (bad || i < n || !r) return null;
  return ci ? r.map((s) => s.toLowerCase()) : r;
}
let LRX_T = null, LRX_L = "", LRX_ODD = false;
let LRX_END = 0; const LRX_SEIS = { seis: true };  // esivalmistelun pala täynnä (lauseEsi)
function lrxSkip(re, text) {
  const src = re.source; if (src.length < 25) return false;  // lyhyt kääntyy nopeasti
  let need = LRX_NEED.get(src); if (need === undefined) { need = lrxNeeds(src, "i"); LRX_NEED.set(src, need); if (LRX_END && performance.now() > LRX_END) throw LRX_SEIS; }
  if (!need) return false;
  if (text !== LRX_T) { LRX_T = text; LRX_L = text.toLowerCase(); LRX_ODD = /[\u0130\u0131\u017f\u03a3\u03c2\u1e9e\u2126\u212a\u212b]/.test(text); }
  if (LRX_ODD) return false;
  for (let k = 0; k < need.length; k++) if (LRX_L.includes(need[k])) return false;
  return true;
}
for (const [o, name, f] of [
  [String.prototype, "lrp", function (re, to) { "use strict"; const s = String(this); return lrxSkip(re, s) ? s : s.replace(re, to); }],
  [String.prototype, "lmx", function (re) { "use strict"; const s = String(this); return lrxSkip(re, s) ? null : s.match(re); }],
  [RegExp.prototype, "ltx", function (t) { "use strict"; const s = String(t); if (lrxSkip(this, s)) { this.lastIndex = 0; return false; } return this.test(s); }],
  [RegExp.prototype, "lex", function (t) { "use strict"; const s = String(t); if (lrxSkip(this, s)) { this.lastIndex = 0; return null; } return this.exec(s); }],
]) if (!o[name]) Object.defineProperty(o, name, { value: f, writable: true, configurable: true });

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
// Lause kääntää aina sovelluksen kielelle, vaikka haun pääkieli olisi toinen (kielet.js)
const lauseSmeUi = (...a) => inUiLang(() => lauseSmeBuild(...a));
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
// Tyhjän sivun esimerkit. Kaksi ensimmäistä ovat Sanastojen tarkistettuja rivejä, joille kääntäjä antaa molempiin suuntiin
// saman lauseen kuin sanasto (testi: julkaisutestit/pelisivu-1.7.0/lausesivu.py); kolmas on käyttäjän valitsema (30.12.).
const LAUSE_ESIM = {
  se: ["Gos don orut?", "Mus leat dušše guokte máná.", "In oaidnán bohccuid ikte."],
  fi: ["Missä sinä asut?", "Minulla on vain kaksi lasta.", "En nähnyt poroja eilen."],
  nb: ["Hvor bor du?", "Jeg har bare to barn.", "Jeg så ikke reinen i går."],
  en: ["Where do you live?", "I have only two children.", "I didn't see the reindeer yesterday."],
};
function lauseEsim() {
  const el = $("lause-esim"), input = $("lause-input"); if (!el) return;
  el.hidden = !!input.value.trim();
  if (el.hidden) return;
  const k = lauseDir() === "sme" ? "se" : LAUSE_ESIM[settings.uiLang] ? settings.uiLang : "en", ul = el.querySelector("ul");
  if (ul.dataset.k !== k) { ul.dataset.k = k; ul.innerHTML = LAUSE_ESIM[k].map((x) => `<li><button type="button" lang="${k}"><span>${esc(x)}</span>${typeof MV_NUOLI === "string" ? MV_NUOLI : ""}</button></li>`).join(""); }
}
// Kentän teksti ohjelmasta (esimerkki, edellinen lause) kuin kirjoitettuna
function lauseAseta(text) {
  const input = $("lause-input");
  input.value = text.slice(0, lauseMax()); input.dataset.dir = lauseDir();
  input.dispatchEvent(new Event("input", { bubbles: true }));
}
function lausePrevShow() {
  lauseEsim();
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
  $("lause-sanat").hidden = !$("lause-chips").firstChild;
  try { localStorage.setItem(lauseKey("fi"), text); } catch (e) { /* yksityinen tila */ }
}
function renderLauseDir() {
  const d = lauseDir(), fi = lauseUiOk();
  lausePrevShow();
  $("lause-dir").hidden = !fi;
  if (d !== "sme" && $("lause-go-row")) $("lause-go-row").hidden = true;
  const [a, b] = t(d === "sme" ? "lauseDirSme" : "lauseDirFi").split(" → "), sw = $("lause-swap");
  $("lause-from").textContent = a; $("lause-to").textContent = b;
  sw.dataset.dir = d === "sme" ? "fi" : "sme"; sw.title = t("lauseDirLabel"); sw.setAttribute("aria-label", t("lauseSwap", a, b));
  lauseEsim();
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
// Käännös ilman jumitusta (käyttäjä 10.12.):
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
  let waited = false;
  const run = () => {
    if (id !== lauseJob) return;
    // Lauseen jäsennysmalli (lauseet-tagi.json) ennen ensimmäistä käännöstä, molemmat suunnat; enintään 3 s
    if (!smeTagModel && !waited) { waited = true; Promise.race([smeTagLoadModel(), new Promise((ok) => setTimeout(ok, 3000))]).then(run); return; }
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
const LAUSE_ENGINE = 132;  // kasvata, kun käännössäännöt muuttuvat: tallennettu vanha käännös ei saa jäädä näkyviin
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
// Suomen sanaparit ladataan taustalla, ja sama teksti käännetään niiden valmistuttua uudelleen, jos käyttäjä ei ole valinnut sanoja
function lauseModels() {
  const p = inUiLang(loadNgramForLause);
  if (p) p.then(() => {
    if (!ngramDb || ngramLang !== "fin" || $("lause-view").hidden || lauseDir() !== "sme" || !lause.smeText || $("lause-input").value !== lause.smeText) return;
    if (Object.keys(lause.smeChoice || {}).length || (sent?.lause && sent.sheet != null)) return;
    lauseLater((id) => lauseSmeGo(id));
  });
}
function lauseSmeGo(id) {
  lauseModels();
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
          if (tk.warm != null) { try { lauseSmeUi(tk.warm, {}, 20, caps); } catch (e) { /* vain esilämmitys */ } continue; }
          const r = lauseSmeUi(tk.part, lause.smeChoice, x, caps); built.push(r); x = r.x;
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
  const { ctx, toks } = pre || lauseSmeUi(text, lause.smeChoice);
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
const LAUSE_FIN_POIS = { __proto__: null, saaristot: "báktesullot", harjut: "Buolžžat", vertailuasteet: "komparašuvdna", enteet: "ovdasat", karhunsammalet: "darfesámmálat", kirjoitusmerkit: "čállinmearkkat", rakennusmateriaalit: "huksenávdnasat" };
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
  // Monikolliset uudet hakusanat (30.12., B170-223): saaristo = sullot, ei luodot; harju ei ole paikannimi Buolžžat
  if (LAUSE_FIN_POIS[f]) rows = rows.filter((r) => r.sme_lemma !== LAUSE_FIN_POIS[f]);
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
  if (!out.length && !clitic && !px && LAUSE_LAND_FORM[raw]) { const [b, cell] = LAUSE_LAND_FORM[raw]; out = [{ base: b.toLowerCase(), cell, pos: "N" }]; stem = b; }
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
// Suomen sanoja ja rakenteita, joita taivutustaulukko tai sanakirja ei tunne, tunnetuiksi ennen jäsennystä (28.12.):
// mikset = miksi et, kauanko = kuinka kauan, on korjattava = täytyy korjata, ei ole olemassa = ei löydy
// Kyltit ja otsikot SUURAAKKOSIN (valokuva tai kirjoitettu): pieniksi ennen kääntämistä, virkkeen ensimmäinen iso.
// Lyhenteet (USA, NRK), nimet sekä englannin viikonpäivät ja kuukaudet säilyvät. Pituus ei muutu, joten sanojen paikat pysyvät.
const LAUSE_CAPS_KEEP = /^(USA|NRK|NATO|EU|UN|FN|TV|NSR|YLE|UNESCO|UNICEF|WWF|CD|DVD|PC|SMS|GPS|NAV|VM|EM|WC|BBC|NASA|UK|SAS|NSB|VR|HIV|AIDS|DNA|ID|PDF|USB|SUV|ATV|[IVX]{2,})$/;
const LAUSE_EN_CAP = /^(monday|tuesday|wednesday|thursday|friday|saturday|sunday)s?$|^(january|february|april|june|july|august|september|october|november|december|english|norwegian|finnish|swedish|danish|german|french|spanish|russian|italian|chinese|japanese|sami|sámi|christmas|easter|mon|tue|wed|thu|fri|sat|i)$/;
function lauseUncaps(text, lang) {
  const all0 = String(text || "");
  if (!/\p{Lu}{2}/u.test(all0)) return all0;
  const r = all0.replace(/[^.!?\n]+/gu, (part) => {
    // Pienten kirjainten seassa vain vähintään kolmen sanan jakso (otsikko tai kyltti samassa tekstissä)
    if (/\p{Ll}/u.test(part)) return part.replace(/(?<![\p{L}\d])\p{Lu}+(?:[ ,]+\p{Lu}+){2,}(?![\p{L}\d])/gu, (m) => (m.match(/\p{Lu}{4,}/gu) || []).length > 1 ? lauseUncaps(m, lang) : m);
    const ws = part.match(/\p{L}+/gu) || [], big = ws.filter((w) => w.length > 1 && !LAUSE_CAPS_KEEP.test(w));
    if (!big.length || ws.length < 2 && big[0].length < 4) return part;
    let first = true;
    return part.replace(/\p{L}+/gu, (w, off, s) => {
      const f = first; first = false;
      if (/^[.\-]?\d/.test(s.slice(off + w.length)) || /\d-?$/.test(s.slice(0, off)) && w.length < 5) return w;
      if (LAUSE_CAPS_KEEP.test(w) && !/['’]$/.test(s.slice(0, off))) return w;
      const l = w.toLowerCase(), c = w.charAt(0) + l.slice(1);
      if (l.length !== w.length) return w;
      if (l === "tom" && lang === "nb" && /(?:ER|VAR|HELT|EN|NESTEN|BLE) $/.test(s.slice(0, off))) return l;
      if (f || l.length > 1 && lauseCapsName(l, c, lang)) return c;
      return lang === "en" && LAUSE_EN_CAP.test(l) && !/['’]$/.test(s.slice(0, off)) ? c : l;
    });
  });
  return r === all0 ? r : r.replace(/(?<!\p{L})new (york|zealand|orleans|jersey|delhi)(?!\p{L})/giu, (m, b) => `New ${b[0].toUpperCase()}${b.slice(1).toLowerCase()}`);
}
// Onko sana vain nimi (Karasjok, Mari), ei myös tavallinen sana
function lauseCapsName(l, c, lang) {
  if (/^(ole|olet|olen|on|usko|toivo|tulla|come|came|bill|art|may|will|rose|sol|jo|my|me|we|he|us|so|no|an|is|or|at|by|to|be)$/.test(l) || l === "per" && lang !== "nb") return false;
  if (/^(john|mary|tom|anna|peter|paul|david|michael|james|william|thomas|robert|emma|maria|sarah|laura|lisa|susan|jane|helen|kate|lars|nils|knut|erik|hans|olav|kari|ingrid|matti|liisa|pekka|mikko|juha|antti|heikki|jussi|kaisa|aino|per)$/.test(l)) return true;
  return lauseCached(`cap\u0000${lang}\u0000${l}`, () => {
    try {
      if (lang === "fi" ? lauseFinForms(l).length : lang === "nb" ? nblForms(l).length : enlForms("§" + l).length || enlForms(l).length) return [];
      const col = { fi: "finnish_translation", nb: "nob_translation", en: "eng_translation" }[lang];
      if (lauseNameId(c) || all(`SELECT 1 AS n FROM dictionary WHERE subtype = 'Prop' AND (sme_lemma = ? OR ${col} = ?) LIMIT 1`, [c, c]).length || lang !== "fi" && NBL_PLACE[l]) return [1];
      return lang === "fi" && lauseNameCase(c) ? [1] : [];
    } catch (e) { return []; }
  }).length > 0;
}
function lauseFinText(text) {
  // loavkašuvvat taipuu vain 3. persoonassa: loukkaannuin sanoistasi = sanasi loukkasivat minua
  text = String(text).replace(/(?<!\p{L})(s)outo(?!\p{L})/giu, "$1outaminen").replace(/(?<!\p{L})(l)ento(mme|nne|ni|si|nsa)(?!\p{L})/giu, "$1entokonee$2").replace(/(?<!\p{L})(d)esiä(?!\p{L})/giu, "$1esilitraa").replace(/(?<!\p{L})(y)ömme(?!\p{L})/giu, (m, y) => (y === "Y" ? "Meidän yö" : "meidän yö")).replace(/(?<!\p{L})porotarino(ita|ista)(?!\p{L})/giu, "tarino$1 poroista").replace(/(?<!\p{L})(mitä (?:tälle|sille) \p{L}+lle) tehdään(?!\p{L})/giu, "$1 pitää tehdä").replace(/(?<!\p{L})(m)itä (?:me )?(?:tälle|tällä) tehdään(?!\p{L})/giu, "$1itä tehdään tällä").replace(/(?<!\p{L})(m)itä (?:me )?(?:sille|sillä) tehdään(?!\p{L})/giu, "$1itä tehdään sillä").replace(/(?<!\p{L})(äidinkiele(?:ni|si|nsä|mme|nne)|äidinkieli) on saame(?!\p{L})/giu, "$1 on saamen kieli").replace(/(?<!\p{L})(?:(?:minä|sinä|me|te) )?loukkaannu(in|it|imme|itte)(ko)? (?:(minun|sinun|hänen|heidän|meidän|teidän) )?sanoista(ni|si|an|mme|nne)(?!\p{L})/giu, (m, p, ko, o, x) => { const w = `${ko ? "loukkasivatko " : ""}${o ? o.toLowerCase() + " " : ""}sana${x === "an" ? "nsa" : x}${ko ? "" : " loukkasivat"} ${{ in: "minua", it: "sinua", imme: "meitä", itte: "teitä" }[p.toLowerCase()]}`; return /^\p{Lu}/u.test(m) ? w[0].toUpperCase() + w.slice(1) : w; });
  // Minua sattuu jalkaan = jalkaani sattuu = Mu juolgi bávččasta; Mihin sattuu = Gos dus lea bávččas
  text = String(text || "").replace(/(?<!\p{L})(minua|sinua|häntä) (sattuu|sattui|koskee|koski) ((?:vasempaan |oikeaan )?)(jalkaan|päähän|selkään|vatsaan|käteen|kaulaan|kurkkuun|polveen|olkapäähän|korvaan|silmään|hampaaseen|niskaan|rintaan|sormeen|varpaaseen)(?!\p{L})/giu, (m, p, v, a, b) => { const k = p.toLowerCase(), r = `${k === "häntä" ? "hänen " : ""}${a}${b.slice(0, -1)}${k === "minua" ? "ni" : k === "sinua" ? "si" : /[äö]/.test(b) ? "nsä" : "nsa"} ${v}`; return /^\p{Lu}/u.test(p) ? r[0].toUpperCase() + r.slice(1) : r; });
  const cap = (a, b) => (/^\p{Lu}/u.test(a) ? b.charAt(0).toUpperCase() + b.slice(1) : b);
  // Mitä perheellesi kuuluu = miten perheelläsi menee = Mo du bearrašis manná
  text = text.replace(/(?<!\p{L})mitä ((?:\p{L}+ )?)(\p{L}+?)(lle)(ni|si|nne|mme|nsa|en|an)? (kuuluu|kuului)(?=\s*(?:[.,!?]|$)| (?:nykyään|nyt|tänään))/giu, (m, a, s, l, px = "", v) => (/^(?:minu|sinu)$/i.test(s) && !a && /^\s*mitä [ms]inulle kuuluu\s*\??\s*$/iu.test(text) ? m : `${/^\p{Lu}/u.test(m) ? "Miten" : "miten"} ${a.replace(/lle /i, (z) => (/[aou]/i.test(a) ? "lla " : "llä "))}${s}${/[aou]/i.test(s) ? "lla" : "llä"}${px} ${/i$/.test(v) ? "meni" : "menee"}`));
  text = text.replace(/(?<!\p{L})Alta(?=(?:ssa|sta)(?!\p{L}))/gu, "Alattio");
  // isovanhempani = isoisäni ja isoäitini (taipuu); mekko = leninki, bändi = yhtye
  text = text.replace(/(?<!\p{L})isovanhem(mat|pa|pien|pie|pia|piin|mi(?:lle|lta|lla|sta|ssa))(ni|si|nsa|mme|nne|an)?(?!\p{L})/giu, (m, c, p = "") => {
    const C = { mat: ["isoisä", "isoäiti"], pa: ["isoisä", "isoäiti"], pien: ["isoisän", "isoäidin"], pie: ["isoisä", "isoäiti"], pia: ["isoisää", "isoäitiä"], piin: ["isoisään", "isoäitiin"], mille: ["isoisälle", "isoäidille"], milta: ["isoisältä", "isoäidiltä"], milla: ["isoisällä", "isoäidillä"], mista: ["isoisästä", "isoäidistä"], missa: ["isoisässä", "isoäidissä"] }[c.toLowerCase()];
    const e = (x) => (p === "nsa" || p === "an" ? (/^(pa|pie)$/i.test(c) ? `${x}nsä` : `${x}${x.slice(-1) === "e" ? "en" : "än"}`) : x + p); return cap(m, `${e(C[0])} ja ${/^(?:mat|pa)$/i.test(c) ? C[1] : e(C[1])}`); });
  text = text.replace(/(?<!\p{L})(mekko|mekon|mekkoa|mekkoon|mekossa|mekosta|mekot|mekkoja|mekkoni|mekkosi|mekkonsa|bändi|bändin|bändiä|bändissä|bändistä|bändiin|bändit)(?!\p{L})/giu, (m) => cap(m, { mekko: "leninki", mekon: "leningin", mekkoa: "leninkiä", mekkoon: "leninkiin", mekossa: "leningissä", mekosta: "leningistä", mekot: "leningit", mekkoja: "leninkejä", mekkoni: "leninkini", mekkosi: "leninkisi", mekkonsa: "leninkinsä", "bändi": "yhtye", "bändin": "yhtyeen", "bändiä": "yhtyettä", "bändissä": "yhtyeessä", "bändistä": "yhtyeestä", "bändiin": "yhtyeeseen", "bändit": "yhtyeet" }[m.toLowerCase()]));
  // Kuudestoista sarja (28.12.): puhekieli mun, sä, oon; haluan opettajaksi; näyttää äidiltään = muistuttaa ulkonäöltä
  text = text.replace(/(?<!\p{L})(ootsä|ooksä|onkse|miks|tiiän|tiiät|tiiä|haluun|haluut|meen|tuun|tuut|tuutko|meetkö|kaks|yks|viis|tykkääksä|haluuksä)(?!\p{L})/giu, (m) => cap(m, { "ootsä": "oletko sinä", "ooksä": "oletko sinä", onkse: "onko se", miks: "miksi", "tiiän": "tiedän", "tiiät": "tiedät", "tiiä": "tiedä", haluun: "haluan", haluut: "haluat", meen: "menen", tuun: "tulen", tuut: "tulet", tuutko: "tuletko", "meetkö": "menetkö", kaks: "kaksi", yks: "yksi", viis: "viisi", "tykkääksä": "tykkäätkö sinä", "haluuksä": "haluatko sinä" }[m.toLowerCase()]))
    .replace(/(?<!\p{L})pidättekö ((?:te )?\p{L}+st[aä])(?!\p{L})/giu, (m, w) => `${cap(m, "tykkäättekö")} ${w}`);
  text = text.replace(/(?<!\p{L})(ota|anna|tuo|vie|osta|pese|sulje|avaa) sinä (?=\p{L})/giu, "$1 ").replace(/(?<=, )mut(?= \p{L})/gu, "mutta").replace(/(?<!\p{L})([ms])un kanssa(?!\p{L})/giu, (m, a) => cap(m, /m/i.test(a) ? "minun kanssani" : "sinun kanssasi")).replace(/(?<!\p{L})([ms])ul(?= (?:on|oli|ei)(?!\p{L}))/giu, "$1ulla").replace(/(?<!\p{L})(mä|sä|mun|sun|mulla|sulla|mulle|sulle|multa|sulta|mua|sua|mut|sut|oon|oot|tää|tän|tätä|ei oo|en oo|et oo|onks|ookko|ootko)(?!\p{L})(?=([^.!?]*))/giu, (m, w, rest, off, all) => { const l = w.toLowerCase(); if (l === "tätä" || (l === "mut" || l === "sut") && !/(?:näit|näin|vie|vei|otti|tunnet|nähdä|tavata|sai)\s$/iu.test(all.slice(0, off))) return m;
      return cap(m, { "mä": "minä", "sä": "sinä", mun: "minun", sun: "sinun", mulla: "minulla", sulla: "sinulla", mulle: "minulle", sulle: "sinulle", multa: "minulta", sulta: "sinulta", mua: "minua", sua: "sinua", mut: "minut", sut: "sinut", oon: "olen", oot: "olet", "tää": "tämä", "tän": "tämän", "ei oo": "ei ole", "en oo": "en ole", "et oo": "et ole", onks: "onko", ootko: "oletko", ookko: "oletko" }[l]); })
    .replace(/(?<!\p{L})(halua(?:n|t|mme|tte|vat|a|isin|isit|isi|isimme)|haluatko|haluaako|haluaisitko)((?: (?:hän|minä|sinä|isona))?) (\p{L}{4,}ksi)(?=\s*(?:[.!?]|$)| (?:isona|aikuisena|vanhempana)(?!\p{L}))/giu, (m, h, z, w) => (/^(kaksi|kahdeksi|yksi|takaisi|kauniiksi|valmiiksi|yöksi|viikoksi|päiväksi|jouluksi|kesäksi|talveksi|lisäksi|onneksi|(?:jälki)?ruo[ak]*ksi|ruuaksi|lounaaksi|illalliseksi|päivälliseksi|aamiaiseksi|aamupalaksi|välipalaksi|juomaksi|lahjaksi|\p{L}*lahjaksi)$/iu.test(w) ? m : `${h}${z} tulla ${w}`));
  const inf = (w) => {  // korjattava -> korjataan -> korjata
    const st = w.toLowerCase().replace(/(?:tava|tävä)$/, ""), v = /ä$/.test(w) ? "ä" : "a", b = st.replace(/t$/, "");
    for (const c of [`${st}${v}${v}n`, `${st}t${v}${v}n`, `${b}d${v}${v}n`, `${b}n${v}${v}n`, `${b}l${v}${v}n`, `${b}r${v}${v}n`, st === "teh" ? "tehdään" : "", st === "näh" ? "nähdään" : ""]) { const a = c && lauseFinForms(c).find((x) => x.pos === "V" && x.cell === "Pss+Prs"); if (a) return a.base; }
    return null;
  };
  // Missä vessa on? = Gos lea hivsset? (kuten norjassa ja englannissa; oli "Gos hivsset lea?")
  text = text.replace(/^(\s*missä) ((?:(?:minun|sinun|hänen|meidän|teidän|heidän|se|tämä|tuo) )?\p{L}+) (on|ovat|oli|olivat|olen|olet|olemme|olette)(?=\s*\?+\s*$)/iu, (m, a, b, c) => (/^(ovat|olivat)$/i.test(c) && /(ni|si|nsa|nsä|mme|nne)$/iu.test(b) ? m : `${a} ${c} ${b}`));
  // Tiskaan (astiat) = pesen astiat
  const DISH = { __proto__: null, tiskaan: "pesen", tiskaat: "peset", tiskaamme: "pesemme", tiskaatte: "pesette", tiskaavat: "pesevät", tiskasin: "pesin", tiskasit: "pesit", tiskasi: "pesi", tiskasimme: "pesimme", tiskasitte: "pesitte", tiskasivat: "pesivät", tiskata: "pestä", tiskannut: "pessyt", tiskanneet: "pesseet", tiskaamaan: "pesemään", tiskaamassa: "pesemässä" };
  text = String(text || "").replace(/(?<!\p{L})tiska\p{L}+(?!\p{L})(?= *(\p{L}*))/giu, (m, nx, off, all) => {
    const w = m.toLowerCase(), v = w === "tiskaa" ? (/^\s*$/.test(all.slice(0, off)) || /(?<!\p{L})(?:en|et|ei|emme|ette|eivät|älä)(?: \p{L}+)?\s*$/iu.test(all.slice(0, off)) ? "pese" : "pesee") : DISH[w];
    return v ? cap(m, v) + (/^(astia|lautas|kattil|lasi|kup|pannu|ne$|sen$|kaik|nämä|tämän)/i.test(nx) || /(?<!\p{L})(astia|lautas|kattil|lasi|kup|pannu)\p{L}*[^.!?,]*$/iu.test(all.slice(0, off)) ? "" : " astiat") : m;
  });
  // Etsin lasejani = silmälasejani
  text = text.replace(/(?<!\p{L})(l)as(ejani|ejasi|ejaan|ejansa|ini|isi|insa)(?!\p{L})/giu, (m, l, x, off, all) => (/(?<!\p{L})(etsi|löy(?:s|dä|tää|tänyt)|kado|hukk|unohd|missä)/iu.test(all) && (/^ej/.test(x) || !/(?<!\p{L})on(?!\p{L})/iu.test(all)) ? (l === "L" ? "Silmälas" : "silmälas") + x : m));
  return text
    .replace(/(?<!\p{L})(m)iks(en|et|ei|emme|ette|eivät)(?!\p{L})/giu, "$1iksi $2")
    .replace(/(?<!\p{L})(k)auanko(?!\p{L})/giu, (m, k) => `${k}uinka kauan`).replace(/(?<!\p{L})(v)ihdoinkin(?!\p{L})/giu, "$1iimein").replace(/(?<!\p{L})(e)hkäpä(?!\p{L})/giu, "$1hkä")
    .replace(/(?<=, )mitä (ei (?:ole|ollut) olemassa)/giu, "joka $1")
    .replace(/(?<!\p{L})(ei ole|ei ollut|on|oli|eivät ole|ovat) olemassa(?!\p{L})/giu, (m, v) => cap(m, { "ei ole": "ei löydy", "ei ollut": "ei löytynyt", on: "löytyy", oli: "löytyi", "eivät ole": "eivät löydy", ovat: "löytyvät" }[v.toLowerCase()]))
    .replace(/(?<!\p{L})(on|oli|olisi) (\p{L}+(?:tava|tävä))(?=\s*(?:[.,!?]|$)| \p{L})/giu, (m, v, w, off, s) => { const nx = /^ (\p{L}+)/u.exec(s.slice(off + m.length))?.[1], b = !/^(saatava|naurettava|merkittävä|luotettava|huomattava|uskottava|vastaava|mahtava|ihastuttava|valtava|riittävä|elävä|pelottava|ystävä|yllättävä|kiehtova|loistava|sietämätön|väsyttävä|siistävä)$/i.test(w) && inf(w);
      return b && !(nx && lauseFinForms(nx.toLowerCase()).some((x) => x.pos === "N" && x.cell === "Sg+Nom")) ? `${{ on: "täytyy", oli: "täytyi", olisi: "täytyisi" }[v.toLowerCase()]} ${b}` : m; })
    .replace(/(?<!\p{L})(o)nko ((?:\p{L}+ ){1,3})olemassa(?!\p{L})/giu, (m, o, x) => `${o === "O" ? "L" : "l"}öytyykö ${x.trim()}`)
}
// Osoitteet, lyhenteet ja luvut, joita ei käännetä sana sanalta (B170-366): tilalle tunnus, käännöksen jälkeen takaisin.
// Palauttaa [teksti, arvot] tai null. Lyhenteet: jna. ja ovdamearkka dihte ovat teksteissä vakiintuneet
const LAUSE_KEEP_RE = /https?:\/\/[^\s<>"“”«»]*[^\s<>"“”«».,;:!?)\]'’]|(?<![\p{L}\d])www\.[\p{L}\d-]+\.[^\s<>"“”«»]*[^\s<>"“”«».,;:!?)\]'’]|(?<![\p{L}\d._%+-])[\p{L}\d._%+-]+@[\p{L}\d-]+(?:\.[\p{L}\d-]+)*\.\p{L}{2,}(?![\p{L}\d])|(?<![\p{L}\d@./-])[\p{Ll}\d-]{2,}\.(?:com|fi|no|se|org|net|eu)(?:\/[^\s<>"“”«»]*[^\s<>"“”«».,;:!?)\]'’])?(?![\p{L}\d@])/gu;
const LAUSE_KEEP_ANY = /@|:\/\/|www\.|\.(?:com|fi|no|se|org|net|eu)(?!\p{L})|°|\d,\d\d ?kr|(?<!\p{L})(?:jne|yms|esim|f\.? ?eks|osv|etc|e\.g)(?!\p{L})/iu;
function lauseKeep(text, lang) {
  const s0 = String(text || ""); if (!LAUSE_KEEP_ANY.test(s0) || /qzq\p{Ll}/u.test(s0)) return null;
  const v = [], put = (x) => { v.push(x); return `${lang === "fi" ? "" : "xxsme"}qzq${String.fromCharCode(96 + v.length)}`; }, room = () => v.length < 24;
  let s = s0.replace(LAUSE_KEEP_RE, (m) => (room() ? put(m) : m));
  s = s.replace(/(?<![\p{L}\d.,])([-–−]?\d+(?:[.,]\d+)?) ?° ?([CF])(?!\p{L})/gu, (m, n, c) => (room() ? put(`${n} °${c}`) : m))
    .replace(/(?<![\p{L}\d.,])(\d+,\d\d) ?kr(?!\p{L})(\.(?=\s+\p{Ll}))?/gu, (m, n) => (room() ? put(`${n} ru${/\.$/.test(m) ? "." : ""}`) : m));
  const ab = (re, sme) => { s = s.replace(re, (m, off, all) => {
    if (!room()) return m;
    const big = /^\p{Lu}/u.test(m), x = big ? sme[0].toUpperCase() + sme.slice(1) : sme;
    if (sme !== "jna") return put(x);
    return /\.$/.test(m) && /^\s*(?:$|["”»’)]|\s\p{Lu})/u.test(all.slice(off + m.length)) ? `${put(x)}.` : put(`${x}.`);
  }); };
  const fixed = lang === "fi" ? "(?:jne|yms)" : lang === "nb" ? "(?:osv|etc)" : "etc";
  ab(new RegExp(`(?<!\\p{L})${fixed}(?!\\p{L})\\.?`, "giu"), "jna");
  ab(lang === "fi" ? /(?<!\p{L})esim(?:\.|(?=\s))/giu : lang === "nb" ? /(?<!\p{L})f\.? ?eks(?:\.|(?=\s))/giu : /(?<!\p{L})e\.g(?:\.,?|(?=\s))/giu, "ovdamearkka dihte");
  return v.length ? [s, v] : null;
}
const lauseUnkeep = (r, v) => String(r).replace(/(?:xxsme)?(qzq)(\p{Ll})/giu, (m, q, c) => { const x = v[c.toLowerCase().charCodeAt(0) - 97]; return x == null ? m : x; });
// Hun sa: "Kom hit!", "Come here," she said: repliikki ja johtolause kumpikin omana lauseenaan (oli "Bođii deike!", son dadjan)
function lauseQuoteParts(text, tr) {
  const s = String(text || ""); if (s.length > 300 || !/["”»]/.test(s)) return null;
  let m = /^(\s*[^"“”„«»:,.!?]{2,40}[:,]) (["“”„«])([^"“”„«»]+)(["“”»])(\s*\.?\s*)$/u.exec(s);
  if (m && /\S \S/.test(m[1])) { const a = tr(m[1].slice(0, -1)), b = tr(m[3]); return a && b ? `${a}${m[1].slice(-1)} ${m[2]}${b}${m[4]}${m[5]}` : null; }
  m = /^(\s*)(["“”„«])([^"“”„«»]+?)(,?)(["“”»])(,?) ((?:she|he|I|we|they|you|mom|dad|(?:sa|sier|sier|spurte|ropte) (?:han|hun|jeg|vi|de|du|mamma|pappa))(?: (?:said|says|say|asked|shouted))?)(\s*[.!]*\s*)$/iu.exec(s);
  if (!m) return null;
  const w = m[7].split(" "), nb = /^(?:sa|sier|spurte|ropte)$/i.test(w[0]), c = nb ? `${w[1]} ${w[0]}` : m[7];
  if (!/ /.test(c)) return null;
  const a = tr(m[3]), b = tr(c[0].toUpperCase() + c.slice(1));
  return a && b ? `${m[1]}${m[2]}${a}${m[4]}${m[5]}${m[6]} ${/^Mun(?!\p{L})/u.test(b) ? "mun" + b.slice(3) : b[0].toLowerCase() + b.slice(1)}${m[8]}` : null;
}
// Lainausmerkit ja vinoviiva kuten lähteessä: "Boađe deike", son logai (oli "boađe deike ",); ja/tai = ja/dahje
function lauseQuotes(r, src) {
  if (typeof r !== "string" || !r) return r;
  const s = String(src || "");
  if (/["“”„«»]/.test(s)) {
    const S = [...s.matchAll(/["“”„«»]\s*([^"“”„«»]+?)\s*["“”„«»]/gu)], R = [...r.matchAll(/["“”„«»]\s*([^"“”„«»]+?)\s*["“”„«»]/gu)];
    if (S.length && S.length === R.length) { let i = 0; r = r.replace(/(["“”„«»])\s*([^"“”„«»]+?)\s*(["“”„«»])/gu, (m, a, x, b) => { const big = /^\p{Lu}/u.test(S[i++][1]); return a + (big ? x[0].toUpperCase() + x.slice(1) : x) + b; }); }
  }
  if (/[\p{L}\d]\/[\p{L}\d]/u.test(s) && !/\s\/|\/\s/.test(s)) r = r.replace(/(?<=[\p{L}\d\]]) \/ (?=[\p{L}\d[])/gu, "/");
  return r;
}
function lauseParse(text) {
  { const k = lauseKeep(text, "fi"); if (k) {
    const walk = lauseParse(k[0]);
    for (const x of walk) { const m = /^qzq(\p{Ll})$/iu.exec(x.raw || ""), y = m && k[1][m[1].toLowerCase().charCodeAt(0) - 97]; if (y != null) { const sn = x.sn; for (const q of Object.keys(x)) delete x[q]; Object.assign(x, { raw: y, word: y.toLowerCase(), post: y, known: true, keep: true }, sn == null ? null : { sn }); } }
    return walk; } }
  // B170-360: -ttävä-adjektiivi ei ole pakko (on säälittävä ≠ täytyy sääliä); tulisi tehdä = pitäisi
  text = String(text).replace(/(?<!\p{L})(on|oli|ovat|olivat|olet|olen|olit|olin|ollut|erittäin|hyvin|niin|todella|kovin|tosi) (säälittäv|miellyttäv|ärsyttäv|epämiellyttäv)(ä|ää|ät|iä)(?!\p{L})/giu, (m, a, b, c) => { const k = { "säälittäv": "surullinen", "miellyttäv": "mukava", "yllättäv": "outo", "ärsyttäv": "ikävä", "häiritsev": "ikävä", "epämiellyttäv": "ikävä" }[b.toLowerCase()], ad = /nen$/.test(k); return `${a} ${c === "ä" ? k : c === "ää" ? (ad ? k.slice(0, -3) + "sta" : k + (/ä$/.test(k) ? "ä" : "a")) : c === "ät" ? (ad ? k.slice(0, -3) + "set" : k + "t") : (ad ? k.slice(0, -3) + "sia" : k.slice(0, -1) + (/ä$/.test(k) ? "iä" : "ia"))}`; })
    .replace(/(?<!\p{L})((?:minun|sinun|hänen|meidän|teidän|heidän)) tulisi (?=\p{L}+[aä](?!\p{L}))/giu, "$1 pitäisi ");
  text = text.replace(/^(\s*)Japanin (?=kiel(?:i|en|tä|ellä|elle|essä|estä)(?!\p{L}))/u, "$1japanin ");  // kieli, ei maa
  text = lauseUncaps(text, "fi").replace(/(?<!\p{L})(\p{Lu}{2,6}):(ssa|ssä|sta|stä|lla|llä|lta|ltä|lle|n|a|ä|ta|tä|aan|ään|hon|hen|iin|een)(?!\p{L})/gu, "$1$2");
  { const parts = lauseSplit(cleanQuery(text)); if (parts.length > 1) return parts.flatMap((p, k) => lauseParse(p).map((x) => { x.sn = k; return x; })); }
  text = lauseFinText(text);
  const tokens = [];
  // cleanQuery (app.js): NFC, jottei PDF:stä liitetty ä (a + yhdistävä merkki) katkaise sanaa kahtia
  // Lukuväli yhtenä (kello 10–18 = diibmu 10–18, ei "10 – 18"; yötyö 10.12.)
  // ettei jaksa = että ei jaksa (yhteensulautunut kielto)
  text = String(text || "").replace(/(?<!\p{L})(k)(aksi|olme) (?:viime|viimeistä) (viikkoa|vuotta|kuukautta|päivää)(?!\p{L})/giu, "viimeiset $1$2 $3").replace(/(?<!\p{L})juuri ja juuri(?!\p{L})/giu, "tuskin").replace(/(?<!\p{L})((?:ei|en|et|emme|ette|eivät)(?: \p{L}+)?) enempää(?!\p{L}| kuin(?!\p{L}))/giu, "$1 enää")
    .replace(/(?<!\p{L})(m)ihinkä(?= aikaan(?!\p{L}))/giu, "$1ihin").replace(/(?<!\p{L})(m)oneltako(?!\p{L}| \p{L}+lt[aä](?!\p{L}))/giu, "$1illoin")  // Moneltako bussi lähtee = Goas (oli Máŋggasgo; B170-165)
    .replace(/(?<![\p{L}\d])miinus (\p{L}+|\d+) astetta(?!\p{L})/giu, "$1 pakkasastetta").replace(/(?<=(?:\p{L}|\d) )astetta (?:pakkasta|miinusta|nollan alapuolella)(?!\p{L})/giu, "pakkasastetta").replace(/(?<=(?:\p{L}|\d) )astetta (?:lämmintä|plussaa|nollan yläpuolella)(?!\p{L})/giu, "lämpöastetta")  // viisi astetta pakkasta = vihtta buolašgráda (B170-164)
    .replace(/(?<!\p{L})(l)apinpu(?=[kv]u)/giu, (m, l) => (l === "L" ? "Saamenpu" : "saamenpu")).replace(/(?<!\p{L})constructor(?!\p{L})/giu, "konstruktori");  // Objectin kenttä sanataulukoissa (testaus 26.12.)
  text = String(text || "").replace(/^(\s*(?:paljon )?kiitos)(?: siitä)?,? että (?=\p{L}+)/iu, "$1 kun ");  // Kiitos, että tulit = Giitu go bohtet
  // Minulla on ikävä sinua = Mun váillahan du (kuten kaipaan; oli Mus lea váivi du)
  text = String(text || "").replace(/^(\s*)(minulla|sinulla|hänellä|meillä|teillä|heillä|minun|sinun|hänen|meidän|teidän|heidän) (on|oli|olikin) (?:niin |kova |hirveä |kauhea )?ikävä (?=\p{L})([^,.!?]+)/iu, (m, a, p, v, x) => {
    const [s, prs, prt] = { m: ["minä", "kaipaan", "kaipasin"], s: ["sinä", "kaipaat", "kaipasit"], h: ["hän", "kaipaa", "kaipasi"], e: ["me", "kaipaamme", "kaipasimme"], t: ["te", "kaipaatte", "kaipasitte"], i: ["he", "kaipaavat", "kaipasivat"] }[/^mei/i.test(p) ? "e" : /^hei/i.test(p) ? "i" : p[0].toLowerCase()];
    return /(^| )(että|kun|jos|olla|nähdä|asia|juttu|tapaus|ilma|sää|päivä)( |$)/i.test(x) ? m : `${a}${/^\p{Lu}/u.test(p) ? s[0].toUpperCase() + s.slice(1) : s} ${/^on$/i.test(v) ? prs : prt} ${x.replace(/^kotiin(?!\p{L})/iu, "kotia")}`;
  })
    .replace(/(?<!\p{L})(käy(?:n|t|mme|tte|vät)?|käv(?:in|it|i|imme|itte|ivät)|käymään|käydä|käynyt|käyneet)((?: (?:minä|sinä|hän|me|te|he))?(?: (?:eilen|tänään|usein|joskus|aina|huomenna|viikonloppuna))?) kalassa(?!\p{L})/giu, "$1$2 kalastamassa").replace(/^(\s*(?:(?:minä|sinä|hän|me|te|he|isä|äiti) )?(?:olen|olet|on|olemme|olette|ovat|olin|olit|oli|olimme|olitte|olivat)) kalassa(?=\s*(?:[.!?]*\s*$| (?:tänään|eilen|nyt|huomenna|järvellä|joella|merellä)(?!\p{L})))/iu, "$1 kalastamassa")
    .replace(/(?<!\p{L})(soita(?:kaa|n|t|mme|tte)?|soitti(?:n|t|mme|tte|vat)?|soittaa|soittavat) (ambulanssi|taksi|poliisi|palokunta|lääkäri)(?=\s*(?:[.,!?]|$| (?:heti|nyt|tänne|pian|minulle)(?!\p{L})))/giu, (m, v, x) => `${v} ${{ ambulanssi: "ambulanssille", taksi: "taksille", poliisi: "poliisille", palokunta: "palokunnalle", "lääkäri": "lääkärille" }[x.toLowerCase()]}`);
  // Minulla on kylmä = Mun goalun (kuten palelen; oli Mus lea galmmas)
  text = text.replace(/^(\s*)(?:(minulla|sinulla|hänellä|meillä|teillä|heillä) (on|oli|ei ole|ei ollut)|(onko|oliko|eikö) (minulla|sinulla|hänellä|meillä|teillä|heillä)(?: ole)?) (?:niin |tosi |todella |kova )?kylmä(?=\s*[.!?]*\s*$| (?:nyt|täällä|ulkona|tänään)(?!\p{L}))/iu, (m, a, p, v, q, p2) => {
    const w = (p || p2).toLowerCase(), k = ["minulla", "sinulla", "hänellä", "meillä", "teillä", "heillä"].indexOf(w), S = ["minä", "sinä", "hän", "me", "te", "he"][k];
    const prs = ["palelen", "palelet", "palelee", "palelemme", "palelette", "palelevat"][k], prt = ["palelin", "palelit", "paleli", "palelimme", "palelitte", "palelivat"][k], neg = ["en", "et", "ei", "emme", "ette", "eivät"][k];
    const c = (s) => s[0].toUpperCase() + s.slice(1);
    if (q) return `${a}${/^onko$/i.test(q) ? c(prs) + "ko" : /^oliko$/i.test(q) ? c(prt) + "ko" : c(neg) + "kö"} ${S}${/^eikö$/i.test(q) ? " palele" : ""}`;
    v = v.toLowerCase();
    return `${a}${c(S)} ${v === "on" ? prs : v === "oli" ? prt : v === "ei ole" ? `${neg} palele` : `${neg} palellut`}`;
  });
  text = text.replace(/(?<!\p{L})(leikka(?:an|at|a|si|sin|sit|amme|simme|vat|sivat)|leikannut) (sorm|kät|jalk|polv)(?:eeni|aani|eesi|aasi|eensa|aansa)(?!\p{L})/giu, (m, v, x) => { const p = /ni$/i.test(m) ? "ni" : /si$/i.test(m) ? "si" : "nsa"; return `${v} ${{ sorm: "sorme", "kät": "käte", jalk: "jalka", polv: "polve" }[x.toLowerCase()]}${p}`; });
  text = text.replace(/(?<!\p{L})(p)ukeudu lämpimästi(?!\p{L})/giu, "$1ue lämpimät vaatteet").replace(/(?<!\p{L})(p)ukeutukaa lämpimästi(?!\p{L})/giu, "$1ukekaa lämpimät vaatteet");
  const kiin0 = String(text || "");
  // Minua ei kiinnosta (politiikka) = Mun in beroš (politihkas); ei voisi vähempää kiinnostaa = in beroš das maidege (oli Ii mielaid geassit)
  if (/kiinnosta|kiinnosti/i.test(text)) {
    const P = { __proto__: null, minua: ["minä", "en", "n"], sinua: ["sinä", "et", "t"], "häntä": ["hän", "ei", ""], "meitä": ["me", "emme", "mme"], "teitä": ["te", "ette", "tte"], "heitä": ["he", "eivät", "vät"], "ketään": ["kukaan", "ei", ""], "ketä": ["kuka", "ei", ""] };
    const A = "(minua|sinua|häntä|meitä|teitä|heitä|ketään|ketä)", cap = (m, r) => (/^\s*\p{Lu}/u.test(m) ? r.replace(/\p{L}/u, (c) => c.toUpperCase()) : r), g = (p) => P[(p || "minua").toLowerCase()];
    const verb = (p, past) => { const [s, , e] = g(p), pl = /^(vät)$/.test(e); return past ? (pl ? "välittivät" : e ? "väliti" + e : "välitti") : pl ? "välittävät" : e ? "välitä" + e : "välittää"; };
    const neg = (p, past) => { const [s, n, e] = g(p); return `${n} ${past ? (/^(emme|ette|eivät)$/.test(n) ? "välittäneet" : "välittänyt") : "välitä"}`; };
    const pers = (p) => (p ? g(p)[0] + " " : "");
    text = String(text)
      .replace(new RegExp(`^\\s*(?:${A} )?ei voisi (?:vähempää kiinnostaa|kiinnostaa vähempää)(?: ${A})?(?=\\s*[.!]*\\s*$)`, "iu"), (m, a, b) => cap(m, `${pers(a || b)}${neg(a || b)} siitä mitään`))
      .replace(new RegExp(`^\\s*${A} ei (kiinnosta|kiinnostanut)(?!\\p{L})`, "iu"), (m, a, v) => cap(m, `${pers(a)}${neg(a, /nut$/i.test(v))}`))
      .replace(new RegExp(`^\\s*ei (kiinnosta|kiinnostanut)(?: ${A})?(?=\\s*[.!]*\\s*$)`, "iu"), (m, v, a) => cap(m, `${pers(a)}${neg(a, /nut$/i.test(v))}`))
      .replace(new RegExp(`^\\s*(se|tämä) ei (kiinnosta|kiinnostanut) ${A}(?=\\s*[.!]*\\s*$)`, "iu"), (m, s, v, a) => cap(m, `${pers(a)}${neg(a, /nut$/i.test(v))} ${/^se$/i.test(s) ? "siitä" : "tästä"}`))
      .replace(new RegExp(`^\\s*${A} (kiinnostaa|kiinnosti)(?!\\p{L})`, "iu"), (m, a, v) => cap(m, `${pers(a)}${verb(a, /sti$/i.test(v))}`))
      .replace(new RegExp(`^\\s*(kiinnostaako|kiinnostiko) ((?:[\\p{L}-]+ ){0,2}?[\\p{L}-]+) (sinua|teitä|häntä|heitä|meitä|minua)(?=\\s*[?!.]*\\s*$)`, "iu"), (m, v, x, a) => (P[x.toLowerCase().split(" ")[0]] ? m : cap(m, `${v} ${a} ${x}`)))
      .replace(new RegExp(`^\\s*(kiinnostaako|kiinnostiko) ${A}(?!\\p{L})`, "iu"), (m, v, a) => cap(m, `${verb(a, /^kiinnostiko/i.test(v))}kö ${g(a)[0]}`))
      // Saamen kieli kiinnostaa minua = Mun beroštan sámegielas; Politiikka ei minua kiinnosta; Se, mitä teet, ei kiinnosta minua
      .replace(new RegExp(`^\\s*ei voisi vähempää ((?:\\p{L}+ ){0,2}\\p{L}+) kiinnostaa(?=\\s*[.!]*\\s*$)`, "iu"), (m, x) => cap(m, `en välitä ${x} ollenkaan`))
      .replace(new RegExp(`^\\s*se, (mitä [^,.!?]+), (ei )?(kiinnosta|kiinnostanut|kiinnostaa|kiinnosti) ${A}(?=\\s*[.!]*\\s*$)`, "iu"), (m, c, n, v, a) => cap(m, `${pers(a)}${n ? neg(a, /nut$/i.test(v)) : verb(a, /sti$/i.test(v))} siitä, ${c}`))
      .replace(new RegExp(`^\\s*mikään ei (?:(kiinnosta|kiinnostanut) ${A}|${A} (kiinnosta|kiinnostanut))(?=\\s*[.!]*\\s*$)`, "iu"), (m, v1, a1, a2, v2) => cap(m, `${pers(a1 || a2)}${neg(a1 || a2, /nut$/i.test(v1 || v2))} mistään`))
      .replace(new RegExp(`^\\s*mikä (?:${A} (ei )?(kiinnostaa|kiinnosti|kiinnosta)|(ei )?(kiinnostaa|kiinnosti|kiinnosta) ${A})(?=\\s*[.!?]*\\s*$)`, "iu"), (m, a1, n1, v1, n2, v2, a2) => { const a = a1 || a2, v = v1 || v2; return cap(m, `mistä ${pers(a)}${n1 || n2 ? neg(a) : verb(a, /sti$/i.test(v))}`); })
      .replace(new RegExp(`^\\s*((?:[\\p{L}-]+ ){0,3}?[\\p{L}-]+) (?:(ei|eivät) )?(?:(kiinnosta|kiinnostanut|kiinnostaneet|kiinnostaa|kiinnosti|kiinnostavat|kiinnostivat) ${A}|${A} (kiinnosta|kiinnostanut|kiinnostaneet|kiinnostaa|kiinnosti|kiinnostavat|kiinnostivat))(?=\\s*[.!]*\\s*$)`, "iu"), (m, x, n, v1, a1, a2, v2) => {
        const v = v1 || v2, a = a1 || a2, w = x.split(" "), lw = w[0].toLowerCase();
        if (/^(mikä|mitkä|kuka|joka|jotka|mikään|kukaan|ei|eivät|että|jos|kun|minua|sinua|häntä|meitä|teitä|heitä|ketään|ketä|kaikki)$/i.test(lw) || /(^| )(saattaa|voi|voisi|saattaisi|pitäisi|taitaa|alkaa|alkoi|on|oli|ole|olisi|eniten|vain|vielä|yhä|myös|todella)$/i.test(x) || w.some((y) => LAUSE_NEG[y.toLowerCase()] || /^(ja|tai|mutta|joka|että)$/i.test(y)) || !!n === /(aa|sti|vat)$/i.test(v)) return m;
        const past = /(nut|neet|sti|stivat)$/i.test(v), one = { __proto__: null, se: "siitä", "tämä": "tästä", tuo: "tuosta", ne: "niistä", "nämä": "näistä" }[x.toLowerCase()];
        if (lauseAnalyses(lw).length) w[0] = lw;  // Lapin historia pitää ison kirjaimen
        return cap(m, `${pers(a)}${n ? neg(a, past) : verb(a, past)} ${one || w.join(" ")}`);
      })
      .replace(/^(\s*(?:\p{L}+ )?(?:(?:en|et|ei|emme|ette|eivät) )?välit\p{L}*(?: (?:minä|sinä|hän|me|te|he))?) (se|tämä|tuo)(?=\s*[?!.]*\s*$)/iu, (m, x, d) => `${x} ${{ se: "siitä", "tämä": "tästä", tuo: "tuosta" }[d.toLowerCase()]}`)
      .replace(/^(.*välit\p{L}*(?: (?:minä|sinä|hän|me|te|he))?) (saamen|suomen|norjan|englannin|ruotsin) kieli(?!\p{L})/iu, "$1 $2 kielestä");
  }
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
    // Sanakirjan substantiivi, jolla ei ole suomen taivutustaulukkoa (poromerkki): substantiivi kuten ennen yhdyssanana (B170-226)
    if (pick && !pick.pos && !analyses.length && !clitic && directC.length && word.length > 6 && directC.every((c) => c.pos === "N" && c.subtype !== "Prop") && /[aeiouyäö]$/.test(word) && !/(ssa|ssä|sta|stä|lla|llä|lta|ltä|lle|na|nä|ksi|tta|ttä)$/.test(word)) pick = { base: word, cell: "Sg+Nom", pos: "N" };
    // Luulajassa = Lulejus, ei julevis: isolla kirjoitettu paikka, jonka muu vastine on tavallinen sana
    // Japani on kaukana, Matkustan Latviaan: isolla kirjoitettuna maa, ei kieli (japánagiella; B170-229)
    if (pick && !clitic && /^\p{Lu}\p{Ll}/u.test(raw) && /^(japani|latvia|liettua|karjala|komi|udmurtti)$/i.test(pick.base || "")) { pick = null; analyses = []; }
    // Karjala = Gárjil (sanakirja norja–saame, taivutus GiellaLT)
    { const k = { __proto__: null, Karjala: ["Gárjil", "Sg+Nom"], Karjalan: ["Gárjila", "Sg+Gen"], Karjalaa: ["Gárjila", "Sg+Acc"], Karjalaan: ["Gárjilii", "Sg+Ill"], Karjalassa: ["Gárjilis", "Sg+Loc"], Karjalasta: ["Gárjilis", "Sg+Loc"] }[raw]; if (k) { const mista = raw === "Karjalasta" && /^(?:olen|olet|on|olemme|olette|ovat|olin|olit|oli|olimme|olitte|olivat)$/.test(tokens[tokens.length - 1]?.word || "") && /Karjalasta\s*[.!?]?\s*$/.test(text); tokens.push({ raw, word, name: true, known: true, nameForm: k[0] + (mista ? " eret" : ""), nameBase: "Gárjil", nameTag: k[1] }); continue; } }
    if (pick && /^Luulaja/.test(raw)) { const nm = raw === "Luulaja" ? { nameForm: "Luleju", nameBase: "Luleju", nameTag: "Sg+Nom" } : lauseNameTra(raw); if (nm.nameTag) { tokens.push({ raw, word, name: true, known: true, ...nm }); continue; } }
    // Iso alkukirjain lauseen keskellä ja verbitulkinta: nimi (nimeni on Anna, ei antaa)
    const pt = tokens[tokens.length - 1];
    if (pick?.pos === "V" && pt && !pt.punct && /^\p{Lu}\p{Ll}+$/u.test(raw) && !/^\p{Lu}+$/u.test(pt.raw) && !lauseCandidates(word, null).some((c) => c.subtype === "Prop")) {
      tokens.push({ raw, word, name: true, known: true, ...lauseNameTra(raw) }); continue;
    }
    // Anna on kotona, Anna asuu: nimi eikä käsky (Anna minulle, Anna kirja)
    if (raw === "Anna" && !tokens.some((x) => !x.punct) && /^ (?:(?:on|oli|ei|asuu|asui|tulee|tuli|menee|meni|lukee|luki|sanoi|sanoo|haluaa|halusi|käy|kävi|osti|ostaa|syö|söi|juo|joi|lähtee|lähti|nukkuu|nukkui|soitti|soittaa|pitää|piti|rakastaa|tekee|teki|sai|saa|osaa|voi|lauloi|laulaa|opiskelee|auttaa|auttoi|odottaa|odotti|puhuu|puhui|itkee|nauraa|juoksee|työskentelee|kirjoittaa|kirjoitti|katsoo|kuuntelee|unohti|menetti|kaatui|myi|nousi|herää|heräsi|matkustaa|muutti|täyttää|opettaa)(?!\p{L})|ja (?:minä|\p{Lu}))/u.test(String(text).trim().slice(4))) { tokens.push({ raw, word, name: true, known: true, nameBase: "Anna", nameTag: "Sg+Nom", nameForm: "Anna" }); continue; }
    // Näin Karin kaupassa: isolla kirjoitettu etunimi lauseen keskellä, vaikka sana on myös tavallinen (kari, satu, toivo, tuuli); alussa "Kari ja"
    if (pick?.pos === "N" && !px && /^\p{Lu}\p{Ll}+$/u.test(raw) && (pt ? !pt.punct && !/^\p{Lu}+$/u.test(pt.raw) : /^(?:Kari(?:n|lle|lla|lta|a)?|Veik(?:ko|on|olla|olle|olta|koa))$/.test(raw) || /^ ja (?:minä|sinä|hän|\p{Lu}\p{Ll}+)(?!\p{L})/u.test(String(text).trim().slice(raw.length)))) {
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
    if (!first || t.pick?.pos !== "N" || t.clitic || !nx || nx.punct || !/^(Sg|Pl)\+(Nom|Par)$/.test(nx.pick?.cell || "") || nx.pick?.pos !== "N" && !(t.word === "tee" && nx.pick?.pos === "Pron")) return;
    const imp = t.analyses?.find((a) => a.pos === "V" && a.cell === "Imprt+Sg2");
    if (imp && !lauseClause(tokens, i).some((x) => x !== t && x.pick?.pos === "V") && !tokens.some((x) => /\?/.test(x.punct || ""))) t.pick = imp;
  });
  // Lauseen ensimmäinen sana + objekti on käsky (avaa ovi = raba uvssa, syö ruokasi = bora), ei 3. persoona
  tokens.forEach((t, i) => {
    const nx = tokens[i + 1], first = i === 0 || /[.!]/.test(tokens[i - 1].punct || "");
    if (!first || t.pick?.cell !== "Prs+Sg3" || t.clitic || !nx || nx.punct || !/(Nom|Par|Gen|Acc)$/.test(nx.pick?.cell || "")) return;
    if (["saada", "voida", "käydä", "jäädä", "olla", "palaa", "palata"].includes(t.pick.base) || tokens.some((x) => /\?/.test(x.punct || ""))) return;
    const imp = t.analyses.find((a) => a.base === t.pick.base && a.cell === "Imprt+Sg2");
    if (imp && !lauseClause(tokens, i).slice(1).some((x) => x.pick?.pos === "V" && /^(Prs|Prt|Cond)\+/.test(x.pick.cell || ""))) t.pick = imp;
  });
  // Samannäköiset verbimuodot (29.12.): lämmitä sauna = lämmittää (käsky), ei lämmitä 'lämmetä'; pesin auton = pestä, ei pesiä
  tokens.forEach((t, i) => {
    const w = t.word || "", nx = tokens[i + 1], p0 = tokens[0], sent = tokens.map((x) => x.word || "").join(" "), pickBase = (b, re) => { const a = t.analyses?.find((x) => x.base === b && x.pos === "V" && re.test(x.cell || "")); if (a) t.pick = a; return !!a; };
    if (t.pick?.pos !== "V") return;
    const start = i === 0 || /[.!,]/.test(tokens[i - 1].punct || "") || tokens[i - 1].word === "ja" && (p0.pick?.cell === "Imprt+Sg2" || p0.word === "ole");
    if (start && t.pick.cell === "Inf" && !t.clitic && nx && !nx.punct && nx.word && !/^(vai|tai|ja|on|ei|oli|olisi|pitää|täytyy|kannattaa|saa|sai|voisi|vain|eli)$/.test(nx.word) && !tokens.some((x) => /\?/.test(x.punct || ""))) {
      const imp = t.analyses.find((a) => a.pos === "V" && a.cell === "Imprt+Sg2" && a.base !== t.pick.base && /tt[aä]{2}$|st[aä]{2}$/.test(a.base));
      const butter = nx.word === "voi" && /ll[ae]e?$|lle$/.test(tokens[i + 2]?.word || "");
      if (imp && (butter || !lauseClause(tokens, i).some((x) => x !== t && x.pick?.pos === "V" && /^(Prs|Prt|Cond)\+/.test(x.pick.cell || "") && !(tokens[tokens.indexOf(x) - 1]?.word === "ja" && x.analyses?.some((a) => a.cell === "Imprt+Sg2"))))) { t.pick = imp; if (butter) { const n = nx.analyses?.find((a) => a.pos === "N"); if (n) nx.pick = n; } return; }
    }
    if (/^pes(in|it|imme|itte|isin|isit|isimme|isitte)$/.test(t.stem || w) || /^pes(in|it|imme|itte|isin|isit|isimme|isitte)(ko|kö)?$/.test(w)) { pickBase("pestä", /^(Prt|Cond)/); return; }
    if (/^pes(isi|isivät|ivät)$/.test(w) && nx && nx.pick?.pos === "N" && /(Gen|Par|Nom)$/.test(nx.pick.cell || "")) { pickBase("pestä", /^(Prt|Cond)/); return; }
    if (/^pui(n|t|mme|tte)(ko)?$/.test(w) && !/vilja|ruis|ruki|ohra|kaura/.test(sent)) { pickBase("pukea", /^Prt/); return; }
    if (/^pur(in|it|imme|itte)(ko)?$/.test(w) && /(?:^| )(huul|kynsi|kynt|kiel|omena|leip|hamma|sorm|karkki|luu)/.test(sent)) { pickBase("purra", /^Prt/); return; }
    if (/^palaisi(n|t|mme|tte)(ko)?$/.test(w) || /^palaisi(vat)?$/.test(w) && /(?:^| )(takaisin|kotiin|töihin|kouluun|huomenna|pian|illalla|myöhemmin)(?: |$)/.test(sent)) { pickBase("palata", /^Cond/); return; }
    if (/^ale(taan|ttiin)$/.test(w)) pickBase("alkaa", /./);
    if (/^kylv(in|it|imme|itte|ivät|etään|ettiin)(kö)?$/.test(w) && /(?:^| )(siemen|perun|ohra|kaura|vilja|ruis|ruki|heinä|pello|pelto|porkkan|nauri|kukk)/.test(sent)) { if (!pickBase("kylvää", /./)) t.pick = { base: "kylvää", pos: "V", cell: t.pick.cell }; return; }
    if (/^kutis(i|isi|ivat)$/.test(w)) { pickBase("kutista", /./); return; }
    if (/^tuk(i|in|it|imme)$/.test(w) && /(?:^| )(reikä|reiän|reiät|vuodon|vuoto|aukko|aukon)(?: |$)/.test(sent)) pickBase("tukkia", start && w === "tuki" ? /^Imprt/ : w === "tuki" ? /./ : /^Prt/);
    if (/^sovi(n|t|mme|tte)$/.test(w) && /(?:^| )(siitä|tapaami|kokou|treffi|hinnasta|asiasta|ajan|ajasta|riidan|riitamme|riitani)/.test(sent) && !/(?:^| )(huomenna|nyt|pian)(?: |$)/.test(sent)) pickBase("sopia", /^Prt/);
  });
  // En lukenut (kirjaa): kieltoverbin jälkeen partisiippi, ei adjektiivi; kirjaa on kirja, ei kirjata
  tokens.forEach((t, i) => {
    if (t.word === "pieni" && t.pick?.pos === "V") { const a = t.analyses.find((x) => x.pos === "A"); if (a) t.pick = a; return; }  // pieni punainen talo: ei pieniä-verbi
    if (!/^luken(ut|eet)$/.test(t.word || "") || t.pick?.pos === "V") return;
    const k = tokens.slice(Math.max(0, i - 4), i), v = t.analyses.find((a) => a.pos === "V" && /^PrfPrc/.test(a.cell || "")) || (t.word === "lukeneet" && { base: "lukea", pos: "V", cell: "PrfPrc" }), n = tokens[i + 1];
    if (!v || (t.word === "lukeneet" ? !k.some((x) => x.neg || x.pick?.base === "olla") : !k.some((x) => x.neg) || k.some((x) => /^(ole|olisi|ollut)$/.test(x.word || "")))) return;
    t.pick = v; const kn = n?.word === "kirjaa" && !t.punct && n.analyses?.find((a) => a.base === "kirja" && a.cell === "Sg+Par"); if (kn) n.pick = kn;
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
  // Tomin vanhemmille, vanhempien kanssa = váhnemat (ei vertailumuoto), kun perässä ei ole substantiivia tai kuin-vertailua
  tokens.forEach((t, i) => {
    const c = { __proto__: null, vanhemmille: "Pl+All", vanhemmilla: "Pl+Ade", vanhemmilta: "Pl+Abl", vanhempien: "Pl+Gen", vanhempia: "Pl+Par", vanhemmista: "Pl+Ela" }[t.word];
    if (!c || t.fix || t.userChoice || t.pick?.base === "vanhempi" && t.pick.pos === "N" || tokens[i + 1]?.pick?.pos === "N" || tokens.some((x) => x.word === "kuin")) return;
    const o = [t.pick, t.choice, t.candidates]; t.pick = { base: "vanhempi", cell: c, pos: "N" };
    if (!lauseUse(t, "váhnen", "N")) [t.pick, t.choice, t.candidates] = o;
  });
  tokens.forEach((t, i) => {
    // Mies, jolla on auto = Olmmái, geas lea biila (jolla = jolle-vene, joilla ja jolle jäivät perusmuotoon gii)
    const rel0 = !t.fix && !t.userChoice && /^,/.test(tokens[i - 1]?.punct || "") && LAUSE_REL_LA[t.word];
    if (rel0) {
      const ref = tokens[i - 2]?.word || "", p = tokens.slice(0, i).reverse().find((x) => x.choice && x.pick?.pos === "N"), hum = !/^(jotain|jokin|mitään|jotakin|kaikki)$/.test(ref) && (!p || p.choice.human || LAUSE_REL_HUM.test(p.choice.sme_lemma));
      // tapa, jolla puhut; juna, jolla matkustimme = mainna: keino, kun lauseessa ei ole olla-verbiä (omistus, paikka)
      const end = tokens.findIndex((x, k) => k > i && x.punct && /[,.;!?]/.test(x.punct)), own = tokens.slice(i + 1, end < 0 ? undefined : end).some((x) => !/m(?:aan|ään)$/.test(x.word || "") && /^(olla|istua|seistä|seisoa|maata|jäädä|asua|nukkua|kasvaa|levätä|sijaita|kävellä)$/.test(x.pick?.base || "") || /^(on|oli|ovat|olivat|ole|ollut|olisi|olla)$/.test(x.word || ""));
      const instr = !hum && !own && { __proto__: null, jolla: "mainna", joilla: "maiguin" }[t.word];
      const c = all("SELECT id, sme_lemma, pos, subtype, freq, human, sem FROM dictionary WHERE sme_lemma = ? AND subtype = 'Rel'", [hum ? "gii" : "mii"])[0];
      if (c) { t.candidates = [c]; t.choice = c; t.known = true; t.name = null; t.fix = { form: instr || rel0[hum ? 0 : 1], choice: c }; } return;
    }
    if (t.pick?.base !== "joka") return;
    const next = tokens.slice(i + 1).find((x) => !x.punct);
    // "Jokainen"-joka ei taivu: jonka, jota, jossa ovat aina relatiiveja (ruoka, jonka isä laittoi = biebmu, maid áhčči …; ei juohke)
    if (t.word === "joka" && next?.pick && ["N", "A"].includes(next.pick.pos)) return;
    const prevNoun = tokens.slice(0, i).reverse().find((x) => x.choice && x.pick?.pos === "N");
    const rel = all("SELECT id, sme_lemma, pos, subtype, freq, human, sem FROM dictionary WHERE sme_lemma = ? AND subtype = 'Rel'",
      [prevNoun?.choice?.human ? "gii" : "mii"])[0];
    if (rel) { t.candidates = [rel, ...t.candidates.filter((c) => c.id !== rel.id)]; t.choice = rel; }
  });
  const kiin = /kiinnosta|kiinnosti/i.test(kiin0) && !/kiinnosta|kiinnosti/i.test(text) ? tokens.find((x) => /^välit/.test(x.word || "") && x.pick?.pos === "V") : null;
  lauseVerbObject(tokens);
  tokens.forEach((t, k) => {  // Välitän viestin hänelle = gaskkustit (genetiiviobjekti); välitän sinusta = beroštit
    if (!kiin && t.pick?.base === "välittää" && t.pick.pos === "V" && tokens.slice(k + 1, k + 4).some((x) => x.pick?.pos === "N" && /^(viesti|tieto|terveinen|uutinen|sanoma|asia)$/.test(x.pick.base || "") && /(^|\+)(Gen|Nom|Par)$/.test(x.pick.cell || ""))) lauseUse(t, "gaskkustit", "V");
  });
  for (const t of tokens) {
    lauseCommon(t, tokens);
    if (t.pick?.base === "tarina" && t.pick.pos === "N") lauseUse(t, "muitalus", "N");  // historjá = tapahtumien historia
    if (t.pick?.base === "tarkoittaa" && t.pick.pos === "V" && /^(tarkoitta(a|vat)|tarkoitti(vat)?)$/.test(t.word || "") && tokens.some((x) => /^(tämä|se|tuo|nämä|ne)$/.test(x.word || "") || /^(sana|lause|ilmaus|merkki|nimi|lyhenne|numero)$/.test(x.pick?.base || "")) && !tokens.some((x) => /^(hän|he|kuka)$/.test(x.word || ""))) lauseUse(t, "mearkkašit", "V");
  }
  if (kiin) lauseUse(kiin, "beroštit", "V");  // Minua kiinnostaa historia = Mun beroštan historjjás (ei gaskkustan)
  lauseUsage(tokens);
  if (kiin) lauseKiinObject(tokens, tokens.indexOf(kiin));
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
const LAUSE_REL_LA = { __proto__: null, jolla: ["geas", "mas"], joilla: ["geain", "main"], jolta: ["geas", "mas"], joilta: ["geain", "main"], jolle: ["geasa", "masa"], joille: ["geaidda", "maidda"] };
const LAUSE_REL_HUM = /^(olmmái|olmmoš|nisu|nieida|gánda|bárdni|mánná|dievdu|ustit)$/;
// Substantiivi ja adjektiivi ennen samannäköistä verbiä, mennyt aika ajan sanasta (käyttäjä 27.12.2026: uutiset-vian kaltaiset;
// B170-129–131, B170-133)
const LAUSE_PL_SG = { __proto__: null, seurat: "seura", verhot: "verho", autonavaimet: "autonavain", kuitit: "kuitti", sarvet: "sarvi", arkivaatteet: "arkivaate", nahkavaatteet: "nahkavaate" };
const LAUSE_SEE = /^(nähdä|katsoa|katsella|lukea|kirjoittaa|ostaa|myydä|löytää|etsiä|kuulla|kuunnella|hakea|tuoda|viedä|lähettää|unohtaa|muistaa|ottaa|antaa|avata|sulkea|pestä|tarvita|tehdä|huomata|puhua|kertoa)$/;
// Lauseenosa sanasta i pilkkuun tai sidesanaan asti: Avaa ikkuna, täällä on kuuma; Sulje ovi kun menet
function lauseClause(tokens, i) {
  let b = i; while (tokens[b + 1] && !tokens[b + 1].punct && !/^(kun|jos|että|koska|ennen|jotta|mutta|niin|ellei|kunnes)$/.test(tokens[b + 1].word || "")) b++;
  return tokens.slice(i, b + 1);
}
function lauseNounNotVerb(tokens) {
  const fin = (x) => !!x && !x.punct && (!!x.neg || x.pick?.pos === "V" && /^(Prs|Prt|Cond|Pot|Imprt|Pss)\+/.test(x.pick.cell || "") && !(x.pick.cell === "Pot+Sg1" && /llen$/.test(x.word || "")));  // kimallellen auringossa: 2. infinitiivi, ei "kimallellen (minä)"
  const brk = (x) => !x || !!x.punct || LAUSE_CONJ.includes(x.word) || /^(joka|jonka|jota|jotka|joita|jossa|josta|johon|mitä|mikä|miten|missä|milloin|kuka|kuinka|eli|niin|eikä|kuin|mihin|mistä|minne|mitkä|jolla|jolle|jolta|joilla|joille|joilta|joihin|joissa|joista|joiden|jota|jotta|ettei|vaikka|koska|kun|jos|kunnes)$/.test(x.word || "");
  tokens.forEach((t, i) => {
    if (t.punct || t.px || t.clitic || !t.analyses?.length) return;
    // Hän ei voinut kuulla: verbi, ei "kuulla on" (kuu)
    if (t.word === "kuulla" && t.pick?.cell !== "Inf" && /^(voida|haluta|saada|osata|pitää|täytyä|tahtoa|joutua|ehtiä|alkaa)$/.test(tokens[i - 1]?.pick?.base || "")) { const v = t.analyses.find((x) => x.base === "kuulla" && x.cell === "Inf"); if (v) { t.pick = v; return; } }
    // Lauseenosa välimerkkien ja sidesanojen välissä
    let a = i; while (!brk(tokens[a - 1])) a--; let b = i; while (!brk(tokens[b + 1])) b++;
    // Haluaisin kuvasi, Onko pääsi kipeä: lauseessa on jo verbi, joten kuva + -si eikä kuvata, päästä
    if (/si$/.test(t.word) && t.pick?.pos === "V" && t.pick.cell === "Prt+Sg3" && tokens.slice(a, i).some((x) => fin(x) && !x.neg) && !tokens.slice(a, i).some((x) => /^(ja|tai|sekä|hän|se)$/.test(x.word || ""))) {
      const r = lausePxAnalyses(t.word), ns = r && r.px === "Sg2" ? r.analyses.filter((x) => x.pos === "N") : [];
      if (ns.length) { const own = tokens[i - 1]?.pick?.base === "olla" || b > i && tokens[i + 1]?.pick?.pos === "A"; t.analyses = ns; t.px = r.px; t.pick = ns.find((x) => x.cell === (own ? "Sg+Nom" : "Sg+Gen")) || ns[0]; t.choice = null; const c = lauseCandidates(t.pick.base, "N"); t.candidates = c; t.choice = c.find((x) => x.pos === "N") || c[0]; return; }
    }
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
// Minua kiinnostaa suomen historia ja tämä kirja = Mun beroštan Suoma historjjás ja dán girjjis: kiinnostuksen kohde lokatiivissa
function lauseKiinObject(tokens, v) {
  const q = tokens[0]; if (q?.word === "mistä" && !q.fix) q.fix = { form: "Mas", choice: q.choice };  // Mikä sinua kiinnostaa? = Mas don beroštat?
  let from = v + 1;
  for (let k = v + 1; k < tokens.length && !tokens[k].punct; k++) {
    const t = tokens[k];
    if (t.word === "mistään" && !t.fix) { t.fix = { form: "mastege", choice: t.choice }; continue; }
    if (t.pick?.pos === "V" || /^(että|jos|kun|mitä|miten|kuka|mikä|missä|koska|kuin)$/.test(t.word || "")) return;
    if (t.word === "ja") { from = k + 1; continue; }
    if (!(t.pick?.pos === "N" || t.pick?.pos === "A" && (!tokens[k + 1] || tokens[k + 1].punct)) || t.fix || t.forceTag) continue;
    const pl = (t.analyses || []).some((x) => x.pos === t.pick.pos && x.cell === "Pl+Nom"), sg = (t.analyses || []).some((x) => x.pos === t.pick.pos && x.cell === "Sg+Nom");
    if (!pl && !sg) continue;  // määritteenä oleva genetiivi
    if (!sg && /^Pl/.test(t.pick.cell || "") === false) continue;
    t.forceTag = (sg ? "Sg" : "Pl") + "+Loc";
    for (const d of tokens.slice(from, k)) if (/^(tämä|tuo|se|nämä|nuo|ne)$/.test(d.word || "")) d.fix = { form: { __proto__: null, "tämä": "dán", tuo: "duon", se: "dan", "nämä": "dáin", nuo: "duoin", ne: "dain" }[d.word], choice: d.choice };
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
// Tavallisten sanojen merkitys lauseen muista sanoista (sanatesti 28.12.): puun lehti = lasta, heinä = suoidni, ilma = áibmu …
const LAUSE_COMMON_N = wordMap({ heinä: "suoidni", kampa: "čohkun", leuka: "gáibi", länsi: "oarji", kuorma: "noađđi" });
// Maat, joiden nimi on suomessa myös kieli: iso alkukirjain = maa (Englannissa = Englánddas, ei eŋgelasgielas)
const LAUSE_LAND = wordMap({ englanti: "Englánda", ranska: "Frankriika", kiina: "Kiinná", kreikka: "Greika", puola: "Polska", viro: "Estteeana", unkari: "Ungára", hollanti: "Hollánda", turkki: "Durka", britannia: "Stuorra Británnia", lontoo: "London", amerikka: "Amerihká" });
// Maat ja Lontoo, joita taivutustaulukossa ei ole: muoto -> [perusmuoto, sija]
const LAUSE_LAND_FORM = (() => { const o = { __proto__: null }, add = (b, g, i, il) => { for (const [w, c] of [[b, "Nom"], [g + "n", "Gen"], [i + "ssa", "Ine"], [i + "sta", "Ela"], [il, "Ill"]]) o[w] = [b, "Sg+" + c]; };
  add("Kiina", "Kiina", "Kiina", "Kiinaan"); add("Hollanti", "Hollanni", "Hollanni", "Hollantiin"); add("Turkki", "Turki", "Turki", "Turkkiin"); add("Britannia", "Britannia", "Britannia", "Britanniaan"); add("Amerikka", "Amerika", "Amerika", "Amerikkaan"); add("Lontoo", "Lontoo", "Lontoo", "Lontooseen"); return o; })();
const LAUSE_WITH = wordMap({ mukanani: "mielddán", mukaani: "mielddán", mukanasi: "mielddát", mukaasi: "mielddát", mukanaan: "mielddis", mukaansa: "mielddis" });
function lauseCommon(t, tokens) {
  const ti = tokens.indexOf(t), nw = tokens[ti + 1]?.word || "", pw = tokens[ti - 1]?.word || "";
  const form = (x, f) => { x.known = true; x.fix = { form: f, choice: x.choice }; return true; };
  // Ota se mukaasi = mielddát; hänen mukaansa = su mielde (sanakirjan vastine) ennallaan
  if (LAUSE_WITH[t.word] && !(/^(minun|sinun|hänen|meidän|teidän|heidän|sen|niiden)$/.test(pw) || /Gen$/.test(tokens[ti - 1]?.pick?.cell || "") && tokens[ti - 1]?.pick?.pos === "N" && /^muka(ansa|an)$/.test(t.word) && !tokens.slice(0, ti).some((x) => /^(ottaa|tuoda|olla|viedä)$/.test(x.pick?.base || "")))) return form(t, LAUSE_WITH[t.word]);
  // Maa eikä kieli
  if (/^\p{Lu}/u.test(t.raw || "") && LAUSE_LAND[t.pick?.base] && !/Par$/.test(t.pick?.cell || "") && !tokens.some((x) => !/Ine$/.test(t.pick.cell || "") && /^(puhua|opiskella|osata|ymmärtää|kääntää|opettaa|oppia|kehittyä|lausua|kuulostaa)$/.test(x.pick?.base || "") || /^(latina|sana)$/.test(x.pick?.base || "") || /(kieli|sana|kielioppi)$|^(kieliperhe|puhuminen|opiskelu|oppiminen|lempiaine|oppiaine|kääntäminen)|aineeni$/.test(x.pick?.base || x.word || "") || x === t && x.px) && !(/Nom$/.test(t.pick.cell || "") && tokens.some((x) => /^(vaikeaa|helppoa|vaikea|helppo|hauskaa|kivaa)$/.test(x.word || "")))) { if (lauseUse(t, LAUSE_LAND[t.pick.base], "N")) { t.pick = { ...t.pick, pos: "N" }; return true; } }
  // Keitä te olette? = Geat dii lehpet, Keitä näit? = Geaid oidnet (ei keittää)
  if (t.word === "keitä" && ti === 0 && tokens.some((x) => /\?/.test(x.punct || ""))) return form(t, tokens.some((x) => x.pick?.base === "olla") && !tokens.some((x) => x.pick?.cell === "PrfPrc") ? "Geat" : "Geaid");
  if (t.word === "ensin") return form(t, "vuos");
  // Yhdestoista sarja (28.12.). Laita suolaa keittoon = Bija sáltti (laita on tässä käsky, suolaa on aine eikä verbi suolata)
  if (ti === 0 && /^(laita|laittakaa|pane|pankaa)$/.test(t.word || "") && tokens.slice(1, (tokens.findIndex((x) => /^(ja|tai|niin|että)$/.test(x.word || "")) + 1 || 99) - 1 || 99).some((x) => x.pick?.pos === "N" && /(Ill|All)$/.test(x.pick.cell || "")) && !tokens.some((x) => /^(päälle|päällesi|ylle|yllesi|jalkaan|päähän)$/.test(x.word || ""))) {
    const iv = t.analyses?.find((x) => x.pos === "V" && /^Imprt\+/.test(x.cell || "")), n1 = tokens[1], na = n1?.pick?.pos === "V" && n1.analyses?.find((x) => x.pos === "N" && /^Sg\+Par$/.test(x.cell || ""));
    if (iv) { t.pick = iv; if (na) { n1.pick = na; n1.candidates = lauseCandidates(na.base, "N"); n1.choice = n1.candidates[0] || null; } if (lauseUse(t, "bidjat", "V")) return true; }
  }
  // maalata, värjätä valkoiseksi = vielgadin
  const HUE = /^V$/.test(t.pick?.pos || "") ? "" : wordMap({ valkoiseksi: "vielgadin", punaiseksi: "ruoksadin", mustaksi: "čáhppadin", siniseksi: "alihin", "vihreäksi": "ruonán", keltaiseksi: "fiskadin", harmaaksi: "ránisin", ruskeaksi: "ruškadin" })[t.word];
  if (HUE && tokens.some((x) => /^(maalata|värjätä|värittää)$/.test(x.pick?.base || ""))) return form(t, HUE);
  // asua maalla = boaittobealde, muuttaa maalle = boaittobeallái
  if (t.word === "maalla" && !/^(kuiva|vieraa|omalla|tällä|sillä)/.test(pw) && tokens.some((x) => x.pick?.pos === "V" && /^(asua|varttua|kasvaa|syntyä|viihtyä|elää)$/.test(x.pick.base || ""))) return form(t, "boaittobealde");
  if (t.word === "maalle" && tokens.some((x) => x.pick?.base === "muuttaa")) return form(t, "boaittobeallái");
  // Mistä puhut? = Man birra; Mistä pidät? = Masa liikot
  if (t.word === "mistä" && !t.fix) {
    const v = tokens.slice(ti + 1).find((x) => x.pick?.pos === "V" && x.pick.base !== "olla");
    if (/^(puhua|keskustella|jutella|kertoa|kirjoittaa|laulaa)$/.test(v?.pick.base || "")) return form(t, "man birra");
    if (/^(pitää|pidättää)$/.test(v?.pick.base || "") && tokens.some((x) => /\?/.test(x.punct || ""))) return form(t, "masa");
  }
  if (/^pi(dät|dän|tää|dätte|dämme|tävät)$/.test(t.word || "") && tokens[0]?.word === "mistä" && tokens.some((x) => /\?/.test(x.punct || ""))) { const q = t.analyses?.find((x) => x.base === "pitää" && /^Prs\+/.test(x.cell || "")); if (q) { t.pick = q; if (lauseUse(t, "liikot", "V")) return true; } }
  // Kolmen kielen vertailu (28.12.): sanat, jotka suomi luki toiseksi sanaksi, vaikka norja ja englanti olivat oikein
  { // Minut kutsuttiin = Mun bovdejuvvojedjen: passiivin kohde on saamessa tekijä kaikissa persoonissa
    const pm = wordMap({ minut: "Sg1", sinut: "Sg2", "hänet": "Sg3", "meidät": "Pl1", "teidät": "Pl2", "heidät": "Pl3", minua: "Sg1", sinua: "Sg2", "häntä": "Sg3", "meitä": "Pl1", "teitä": "Pl2", "heitä": "Pl3" })[t.word];
    if (pm && t.pick?.pos === "Pron" && !tokens[ti + 1]?.post) {
      let a = ti, b = ti; while (a > 0 && !/[,.;:!?]/.test(tokens[a - 1].punct || "")) a--; while (b < tokens.length - 1 && !/[,.;:!?]/.test(tokens[b + 1].punct || "")) b++;
      const cl = tokens.slice(a, b + 1), v = cl.find((x) => x.pick?.pos === "V" && /^(Pss\+|PssPrfPrc)/.test(x.pick.cell || "") && !/^(tarvita)$/.test(x.pick.base || ""));
      const fin = cl.find((x) => x.pick?.pos === "V" && /^(Prs|Prt|Cond|Pot|Imprt)\+/.test(x.pick.cell || "")), neg = cl.find((x) => x.neg);
      if (v && (!fin || fin.pick.base === "olla" && /Sg3$|ConNeg$/.test(fin.pick.cell)) && !cl.some((x) => /^(että|joka|jotka|kun|jos)$/.test(x.word || "") && cl.indexOf(x) > 0)) {
        v.passPers = pm;
        const nr = { Sg1: 0, Sg2: 1, Sg3: 2, Pl1: 3, Pl2: 4, Pl3: 5 }[pm];
        if (neg && /^(ei|eikö)$/.test(neg.neg)) neg.neg = ["en", "et", "ei", "emme", "ette", "eivät"][nr] + (neg.neg === "eikö" ? "kö" : "");
        else if (fin && /^(on|oli|onko|oliko)$/.test(fin.word)) form(fin, (/^oli/.test(fin.word) ? ["ledjen", "ledjet", "lei", "leimmet", "leiddet", "ledje"] : ["lean", "leat", "lea", "leat", "lehpet", "leat"])[nr] + (/ko$/.test(fin.word) && !fin.clitic ? "go" : ""));
        return form(t, ["mun", "don", "son", "mii", "dii", "sii"][nr]);
      }
    }
  }
  if ((t.pick?.base === "kutsua" && t.pick.pos === "V" || /^(kutsuttu|kutsutut)$/.test(t.word || "") && tokens.some((x) => x.pick?.base === "olla")) && tokens.some((x) => x !== t && x.word && x.pick?.pos !== "V" && !x.neg && !/^(minä|sinä|hän|me|te|he|että|jos|kun)$/.test(x.word)) && !tokens.some((x) => /(Tra|Ess)$/.test(x.pick?.cell || "") || t.word === "kutsuttu" && x.pick?.pos === "N" && x.pick.cell === "Sg+Nom" && tokens.indexOf(x) > ti || /^(poliisi|lääkäri|ambulanssi|apu|koira|taksi)$/.test(x.pick?.base || "") || /^(nimellä|nimeltä|miksi|joksi)$/.test(x.word || "") || /^\p{Lu}\p{Ll}+ksi$/u.test(x.raw || "")) && lauseUse(t, "bovdet", "V")) return /^(kutsuttu|kutsutut)$/.test(t.word || "") ? form(t, "bovdejuvvon") : true;
  // tulla opettajaksi = šaddat oahpaheaddjin
  if (t.pick?.pos === "N" && /^(Sg|Pl)\+Tra$/.test(t.pick.cell || "") && t.choice?.human && !t.fix) { const v = tokens.find((x) => x.pick?.pos === "V" && /^(tulla|ryhtyä)$/.test(x.pick.base || "")); if (v && lauseUse(v, "šaddat", "V")) { t.forceTag = "Ess"; return true; } }
  // laittaa ruokaa = ráhkadit biepmu
  if (/^(laittaa|valmistaa|tehdä)$/.test(t.pick?.base || "") && t.pick.pos === "V" && tokens.slice(ti + 1, ti + 4).some((x) => /^(ruokaa|ruuan|ruoan|aamiaista|aamupalaa|päivällistä|illallista|lounasta)$/.test(x.word || "")) && !tokens.some((x) => /(Ill|All)$/.test(x.pick?.cell || "") && /^(pakastin|jääkaappi|pöytä|uuni|lautanen)$/.test(x.pick.base || "")) && lauseUse(t, "ráhkadit", "V")) return true;
  // ajaa parta = ráhket (sanakirja: ajaa partaa)
  if (t.pick?.base === "ajaa" && t.pick.pos === "V" && tokens.some((x) => /^(parta|partaa|partani|partasi|partansa|parran)$/.test(x.word || "")) && lauseUse(t, "ráhket", "V")) return true;
  if (/^(parta|partaa|partani|partasi|partansa|parran)$/.test(t.word || "") && tokens.some((x) => x.pick?.base === "ajaa")) return form(t, "");
  // kielet, joiden nimi ei ole sanakirjassa kielenä: Puhun kiinaa = kiinnágiela (tekstit 86), japánagiella 99, spánskkagiella 158, arábagiella
  { const L = /^\p{Lu}/u.test(t.raw || "") && ti > 0 ? null : /^(kiina|japani|espanja|arabia|italia|portugali|puola|turkki|unkari|kreikka|tanska|islanti|hollanti)(a|n|ksi|sta|ssa)?$/.exec((t.word || "").replace(/^tur(ki)(n|ksi|sta|ssa)$/, "turkki$2"));
    const sp = tokens.some((x) => /^(puhua|opiskella|osata|ymmärtää|kääntää|opettaa|oppia|lukea|kirjoittaa|opetella|harjoitella)$/.test(x.pick?.base || "") || /^(kieli|kielen|kieltä|sanoo|sanotaan)$/.test(x.word || ""));
    if (L && (sp || /^(a|ksi)$/.test(L[2] || "") || L[2] === "n" && /^(kiel|opettaj|opiskelij|tun|kurss|sanakirj)/.test(nw))) { const g = { __proto__: null, kiina: "kiinná", japani: "japána", espanja: "spánskka", arabia: "arába", italia: "itália", portugali: "portugála", puola: "polskka", turkki: "durkka", unkari: "uŋgára", kreikka: "greikka", tanska: "dánskka", islanti: "islándda", hollanti: "hollándda" }[L[1]];
      if (/^kiel(i|en|tä|ellä|elle|essä|estä)$/.test(nw)) { form(tokens[ti + 1], ""); return form(t, g + (nw === "kieli" ? "giella" : /^(kielen|kieltä)$/.test(nw) ? "giela" : nw === "kielelle" ? "gillii" : "gielas")); }
      return form(t, g + (!L[2] ? "giella" : L[2] === "ksi" || L[2] === "sta" && tokens.some((x) => x.pick?.base === "kääntää") || L[2] === "ssa" ? (L[2] === "ksi" ? "gillii" : "gielas") : L[2] === "sta" ? "gielas" : "giela")); } }
  // Osaisinpa = Vare máhtášin, Voisinpa = Vare sáhtášin
  { const m = /^(osa|vo|pysty)isin(pa|pä)$/.exec(t.word || ""); if (m) { const v = tokens.slice(ti + 1).find((x) => x.analyses?.some((a) => a.pos === "V" && a.cell === "Inf")); if (v && v.pick?.cell !== "Inf") { v.pick = v.analyses.find((a) => a.cell === "Inf"); v.candidates = lauseCandidates(v.pick.base, "V"); v.choice = v.candidates[0] || null; } return form(t, m[1] === "osa" ? "vare máhtášin" : "vare sáhtášin"); } }
  // Ota takki pois = Nuola jáhka
  if (t.pick?.base === "ottaa" && t.pick.pos === "V" && tokens.slice(ti + 1).some((x) => x.word === "pois") && tokens.some((x) => /^(kenkä|takki|hattu|lakki|pipo|hanska|käsine|kinnas|housut|paita|sukka|vaate|saapas|päähine|villapaita|huivi|vyö|kaulahuivi)$/.test(x.pick?.base || "")) && lauseUse(t, "nuollat", "V")) { form(tokens.slice(ti + 1).find((x) => x.word === "pois"), ""); return true; }
  // valmis aloittamaan, voimme aloittaa = álgit (álggahit tarvitsee kohteen)
  // lippu + lähettää, ostaa, varata, ei ole = bileahtta; liehua, salko = leavga
  if (t.pick?.base === "lippu" && t.pick.pos === "N" && !tokens.some((x) => /^(liehua|salko|lipputanko|nostaa|laskea|heiluttaa|suomi|väri|sininen|punainen|juhlapäivä|kansallinen|saamelainen|saame|norja|ruotsi|maa|kantaa|heilua|tanko|katto|vihreä|keltainen|valkoinen|olympialaiset)$/.test(x.pick?.base || "") || /^(Suomen|Norjan|Ruotsin|Saamen)$/.test(x.raw || "")) && tokens.some((x) => /^(lähettää|ostaa|varata|maksaa|myydä|unohtaa|hukata|kadottaa|näyttää|saada|tarvita|tilata|tarkastaa|peruuttaa|juna|bussi|konsertti|elokuva|peli|lento)$/.test(x.pick?.base || "") || /^(minulla|sinulla|hänellä|meillä|teillä|heillä)$/.test(x.word || "")) && lauseUse(t, "bileahtta", "N")) return true;
  if (t.word === "ylös" && /^sängystä$/.test(nw) && ti === 0) { form(tokens[1], "seaŋggas"); return form(t, "lihka"); }
  if (/^apina(a|n|lla|lle|lta|ssa|t|t|oita|oiden|oille|oilla)?$/.test(t.word || "")) return form(t, { __proto__: null, apina: "ábegáhttu", apinaa: "ábegáhtu", apinan: "ábegáhtu", apinalla: "ábegáhtus", apinalle: "ábegáhttui", apinalta: "ábegáhtus", apinat: "ábegáhtut", apinoita: "ábegáhtuid", apinoiden: "ábegáhtuid", apinoille: "ábegáhtuide", apinoilla: "ábegáhtuin" }[t.word] || t.word);
  // Mikä vika autossa on? = Mii lea boastut biillas; Autossa on vika = Biillas lea vihki
  if (t.word === "vika" && ti === 1 && pw === "mikä") { const o = tokens.slice(2).find((x) => /^(on|oli)$/.test(x.word || "")); if (o) { form(o, ""); return form(t, `${o.word === "on" ? "lea" : "lei"} boastut`); } }
  // aika vihainen = oalle suhttan; tosi mukava = hui somá
  if (t.word === "aika" && t.pick?.pos === "N" && /^Sg\+Nom$/.test(t.pick.cell || "") && (tokens[ti + 1]?.pick?.pos === "A" && !/^(minun|sinun)$/.test(pw) || /^(paljon|usein|harvoin|vähän|hyvin|huonosti)$/.test(nw)) && !t.punct && !/^(on|oli)$/.test(tokens[ti + 2]?.word || "") && (ti > 0 || tokens.length <= 3) && !/^(vapaa|uusi|lyhyt|pitkä|kova|hyvä|paras|sopiva)$/.test(pw)) return form(t, "oalle");
  if (t.word === "tosi" && !t.punct && (tokens[ti + 1]?.pick?.pos === "A" || /^(paljon|hyvin|huonosti|usein|harvoin|nopeasti)$/.test(nw)) && !/^(rakkaus|ystävä)$/.test(tokens[ti + 2]?.word || "")) return form(t, "hui");
  if (/^vihai(nen|sia|set)$/.test(t.word || "") && tokens.slice(0, ti).some((x) => x.pick?.base === "olla") && tokens[ti + 1]?.pick?.pos !== "N") return form(t, "suhttan");
  // Paljon onnea (vaan) = Lihkku beivviin
  if (t.word === "paljon" && ti === 0 && nw === "onnea" && !tokens.slice(2).some((x) => !x.punct && !/^(vaan|syntymäpäivänä|syntymäpäivän|johdosta|sinulle|teille)$/.test(x.word || ""))) { form(tokens[1], "beivviin"); for (const x of tokens.slice(2)) if (/^(vaan|syntymäpäivänä|syntymäpäivän|johdosta)$/.test(x.word || "")) form(x, ""); return form(t, "Lihkku"); }
  // Luulen rakastavani sinua = Gáttán ahte ráhkistan du
  { const m = /^(\p{L}+)va(ni|nsa|si)$/u.exec(t.word || ""); if (m && t.word === "rakastavani" && /^(luulen|uskon|tiedän|tunnen)$/.test(pw)) return form(t, "ahte ráhkistan"); }
  // Kurkkuuni sattuu = Mu čotta bávččasta; Sitä sattuu = Dat dáhpáhuvvá; Jotain sattui hänelle = dáhpáhuvai
  if (t.pick?.base === "sattua" && t.pick.pos === "V" && /^(Prs|Prt)\+Sg3$|ConNeg$/.test(t.pick.cell || "") && !tokens.slice(ti + 1).some((x) => /^Inf|Minen/.test(x.pick?.cell || ""))) {
    const b = tokens.find((x) => /^(kurkku|selkä|pää|jalka|käsi|vatsa|hammas|korva|polvi|sormi|varvas|silmä|niska|olkapää|kylki|rinta|sydän|maha|selkä)$/.test(x.pick?.base || "") && /(Ill|Par)$/.test(x.pick.cell || ""));
    if (b) { b.forceTag = "Sg+Nom"; if (lauseUse(t, "bávččagit", "V") && /Sg3$/.test(t.pick.cell)) return form(t, /^Prt/.test(t.pick.cell) ? "bávččastii" : "bávččasta"); return form(t, "bávččas"); }
    const q = tokens.find((x) => /^(jotain|jotakin|sitä|tätä|mitä|mitään|onnettomuus|vahinko|onnettomuuksia|virheitä)$/.test(x.word || ""));
    if (q) { if (/^(sitä|tätä)$/.test(q.word)) { q.pick = { ...q.pick, cell: "Sg+Nom" }; form(q, q.word === "sitä" ? (tokens.some((x) => x.word && x !== q && x !== t) ? "dat" : "nu") : "dát"); }; if (q.word === "mitä") form(q, "mii"); if (/^jota/.test(q.word)) form(q, "juoga"); if (lauseUse(t, "dáhpáhuvvat", "V")) return true; }
  }
  if (t.pick?.base === "aloittaa" && t.pick.pos === "V" && !/^Pss/.test(t.pick.cell || "") && !tokens.some((x) => x !== t && x.pick?.pos === "N" && /\+(Par|Gen|Nom|Acc)$/.test(x.pick.cell || "") && (tokens.indexOf(x) > ti || /(Par|Gen)$/.test(x.pick.cell))) && !tokens.some((x) => /^(sen|sitä|tämän|tätä|mitä|minkä|kaiken|uuden|puhua|puhumaan)$/.test(x.word || "")) && lauseUse(t, "álgit", "V")) return true;
  // hävitä peli = vuoittáhallat (tekstit 559); esine häviää = jávkat
  if (t.pick?.base === "hävitä" && t.pick.pos === "V" && !tokens.some((x) => /^(peli|ottelu|vaalit|sota|taistelu|kisa|kilpailu|oikeudenkäynti|avain|raha|lumi|kipu|jälki|puhelin|tauti)$/.test(x.pick?.base || ""))) {
    const sj = tokens.slice(0, ti).find((x) => x.name || /^(minä|sinä|hän|me|te|he|kuka|joukkue|suomi|norja|ruotsi)$/.test(x.pick?.base || x.word || "") || /^(Suomi|Norja|Ruotsi)$/.test(x.raw || "")), c = t.pick.cell || "";
    if (sj || /(Sg[12]|Pl[12])$/.test(c) || /ConNeg$/.test(c) && tokens.slice(0, ti).some((x) => x.neg && !/^(ei|eivät)$/.test(x.neg))) {
      const f = wordMap({ "Prs+Sg1": "vuoittáhalan", "Prs+Sg2": "vuoittáhalat", "Prs+Sg3": "vuoittáhallá", "Prs+Pl1": "vuoittáhallat", "Prs+Pl2": "vuoittáhallabehtet", "Prs+Pl3": "vuoittáhallet", "Prt+Sg1": "vuoittáhallen", "Prt+Sg2": "vuoittáhallet", "Prt+Sg3": "vuoittáhalai", "Prt+Pl1": "vuoittáhalaimet", "Prt+Pl2": "vuoittáhalaidet", "Prt+Pl3": "vuoittáhalle", "Prs+ConNeg": "vuoittáhala", "PrfPrc": "vuoittáhallan" })[c]; if (f) return form(t, f);
    }
  }
  if (t.word === "hävittävää" && tokens.some((x) => x.word === "ole" || /^(on|oli)$/.test(x.word || ""))) return form(t, "massit");
  if (/^mitään$/.test(t.word || "") && nw === "hävittävää") return form(t, "mihkkege");
  if (t.pick?.base === "seurata" && t.pick.pos === "V" && tokens.some((x) => /^(minua|sinua|häntä|meitä|teitä|heitä)$/.test(x.word || "")) && lauseUse(t, "čuovvut", "V")) return true;
  if (t.word === "mitä" && ti === 0 && /^(se|tämä|tuo)$/.test(nw) && /^(on|oli)$/.test(tokens[2]?.word || "") && !tokens.slice(3).some((x) => x.pick?.pos === "V")) return form(t, "mii");
  if (/^(leikkautti|leikkautin|leikkauttaa|leikkautan)$/.test(t.word || "") && tokens.some((x) => /^(hius|tukka)$/.test(x.pick?.base || ""))) return form(t, wordMap({ leikkautti: "čuohpahii", leikkautin: "čuohpahin", leikkauttaa: tokens.slice(0, ti).some((x) => x.pick?.pos === "V") ? "čuohpahit" : "čuohpaha", leikkautan: "čuohpahan" })[t.word]);
  if (/^(puuta|kultaa|hopeaa)$/.test(t.word || "") && !/^(vaikeneminen|hiljaisuus|puhuminen|aika)$/.test(tokens[ti - 2]?.word || "") && /^(on|oli|ovat)$/.test(pw) && ti > 1 && !/(lla|llä|ssa|ssä)$/.test(tokens[ti - 2]?.word || "") && (!nw || t.punct || /^[.!?]$/.test(tokens[ti + 1]?.punct || ""))) return form(t, wordMap({ puuta: "muoras", kultaa: "gollis", hopeaa: "silbbas" })[t.word]);
  if (t.word === "luuta" && tokens.some((x) => /^(syödä|kaluta|jyrsiä|järsiä|purra)$/.test(x.pick?.base || ""))) return form(t, "dávtti");
  if (t.word === "satavuotiaaksi") return form(t, "čuohtejahkásažžan");
  // New Yorkissa = New Yorkas (tekstit 471)
  { const m = t.raw === "New" ? null : /^York(issa|ista|iin|in|ia)$/.exec(t.raw || ""); if (m && tokens[ti - 1]?.raw === "New") return form(t, { __proto__: null, issa: "Yorkas", ista: "Yorkas", iin: "Yorkii", in: "Yorka", ia: "Yorka" }[m[1]]); }
  { const m = /^(Espanja|Intia|Euroopa|Berliini|Sveitsi|Yhdysvalloi|Yhdysvaltoi|Yhdysvallat|Yhdysvaltain|Chicago)(ssa|ssä|sta|stä|an|in|n|hin|on)?$/.exec((t.raw || "").replace(/^Eurooppa/, "Euroopa")); const PL = m && { __proto__: null, Espanja: ["Espánnjas", "Espánnjai", "Espánnja", "Espánnja"], Intia: ["Indias", "Indiai", "India", "India"], Euroopa: ["Eurohpás", "Eurohpái", "Eurohpá", "Eurohpá"], Berliini: ["Berlinas", "Berlinii", "Berlina", "Berlin"], Sveitsi: ["Šveiccas", "Šveicii", "Šveicca", "Šveica"], Yhdysvalloi: ["USAs"], Yhdysvaltoi: ["", "USAi"], Yhdysvallat: ["", "", "", "USA"], Yhdysvaltain: ["", "", "", "USA"], Chicago: ["Chicagos", "Chicagoi", "Chicago", "Chicago"] }[m[1]];
    if (PL) { const f = /^(ssa|ssä|sta|stä)$/.test(m[2] || "") ? PL[0] : /^(an|in|hin|on)$/.test(m[2] || "") ? PL[1] : m[2] === "n" ? PL[2] : PL[3]; if (f) return form(t, f); } }
  if (/^minusta$/.test(t.word || "") && ti === 0 && /^(hän|se|tämä|he|ne|nämä)$/.test(nw) && /^(on|oli|ovat|näyttää)$/.test(tokens[2]?.word || "")) return form(t, "mu mielas");
  // Säännöt, jotka olivat vain norjassa tai englannissa (28.12.)
  if (/^(osaa|osaat|osaan|osaamme|osaatte|osaavat)(ko)?$/.test(t.word || "") && t.pick?.pos !== "V" && tokens.slice(ti + 1).some((x) => /^Inf/.test(x.pick?.cell || "") || x.analyses?.some((a) => a.cell === "Inf"))) { const q = t.analyses?.find((x) => x.base === "osata" && /^Prs\+/.test(x.cell || "")); if (q) { t.pick = q; const n = tokens.slice(ti + 1).find((x) => x.analyses?.some((a) => a.cell === "Inf")), w = n?.analyses.find((a) => a.cell === "Inf"); if (n && w) { n.pick = w; n.candidates = lauseCandidates(w.base, "V"); n.choice = n.candidates[0] || null; } if (lauseUse(t, "máhttit", "V")) return true; } }
  if (/^harjaa(n|t|mme|tte|vat)?$/.test(t.word || "") && /^hamp/.test(nw)) { form(t, wordMap({ harjaan: "gušten", harjaat: "guštet", harjaa: "gušte", harjaamme: "guštet", harjaatte: "guštebehtet", harjaavat: "guštejit" })[t.word]); return form(tokens[ti + 1], `${/ni$/.test(nw) ? "iežan " : /si$/.test(nw) ? "iežat " : /nsa$/.test(nw) ? "iežas " : ""}bániid`); }
  if (t.pick?.base === "metsästää" && t.pick.pos === "V" && lauseUse(t, "bivdit", "V")) return true;
  if (/^hirve(ä|iä|n)$/.test(t.word || "") && tokens.some((x) => /^(metsästää|ampua|kaataa|nähdä)$/.test(x.pick?.base || "")) && !/^(on|oli|ovat|olivat|niin|liian|ihan|aivan)$/.test(pw)) return form(t, t.word === "hirveiä" ? "ealggaid" : "ealgga");
  if (/^gákti(n|a)$/.test(t.word || "")) return form(t, "gávtti");
  if (t.pick?.base === "pakata" && t.pick.pos === "V" && lauseUse(t, "páhkket", "V")) return true;
  if (t.word === "mielelläni" || t.word === "mielellään" || t.word === "mielellämme") return form(t, "áinnas");
  if (t.word === "ruoaksi" || t.word === "ruuaksi") { if (tokens[0]?.word === "mitä" && nw !== "x" && ti <= 2) { form(tokens[0], tokens.some((x) => /^(on|oli|olisi|oliko)$/.test(x.word || "")) ? "Mii" : "Maid"); return form(t, "mállásii"); } }
  if (t.word === "myöhässä" && tokens.some((x) => x.pick?.base === "olla")) return form(t, "maŋŋit");
  if (t.word === "huolissani" || t.word === "huolissaan" || t.word === "huolissamme" || t.word === "huolissasi") { const n = tokens[ti + 1], pe = n && wordMap({ "hänestä": "su", "siitä": "dan", "tästä": "dán", minusta: "mu", sinusta: "du", "meistä": "min", "heistä": "sin", "teistä": "din" })[n.word]; if (pe) form(n, `${pe} dihte`); return form(t, "fuolastuvvan"); }
  if (/^anna$/.test(t.word || "") && ti === 0 && /^(minun|hänen|heidän|meidän|lapsen|lasten|koiran)$/.test(nw) && tokens[ti + 2]?.analyses?.some((x) => x.cell === "Inf")) { const n = tokens[2], w = n.analyses.find((x) => x.cell === "Inf"); if (n.pick?.cell !== "Inf") { n.pick = w; n.candidates = lauseCandidates(w.base, "V"); n.choice = n.candidates[0] || null; } return form(t, "divtte"); }
  if (t.word === "yhtä" && /^kuin$/.test(tokens[ti + 2]?.word || "")) return form(t, tokens.slice(0, ti).some((x) => /^(en|et|ei|emme|ette|eivät)$/.test(x.word || "")) ? "nu" : "seamma");
  if (t.word === "joka" && nw === "toinen" && /^(päivä|viikko|kuukausi|vuosi)$/.test(tokens[ti + 2]?.word || "")) { form(tokens[ti + 1], "nuppi"); form(tokens[ti + 2], wordMap({ "päivä": "beaivvi", viikko: "vahku", kuukausi: "mánu", vuosi: "jagi" })[tokens[ti + 2].word]); return form(t, "juohke"); }
  if (t.word === "kuka" && /^(vain|tahansa|hyvänsä)$/.test(nw) && tokens[ti + 2] && !tokens[ti + 2].punct) { form(tokens[ti + 1], "beare"); return form(t, "gii"); }
  if (t.word === "kenen" && nw === "kanssa") { form(tokens[ti + 1], ""); return form(t, "geainna"); }
  if (t.word === "kumman") return form(t, "goappá");
  if (t.word === "mieltä" && pw === "mitä" && ti === 1 && /^(olet|olette)$/.test(nw)) { form(tokens[0], "Maid"); form(t, nw === "olet" ? "don" : "dii"); form(tokens[2], nw === "olet" ? "oaivvildat" : "oaivvildehpet"); const pe = tokens[3] && wordMap({ "hänestä": "su", siitä: "dan", tästä: "dán", minusta: "mu", meistä: "min", heistä: "sin", tuosta: "duon" })[tokens[3].word]; if (pe && (!tokens[4] || tokens[4].punct || tokens[3].punct)) { form(tokens[3], `${pe} birra`); return true; } const n = tokens.slice(3).find((x) => x.pick?.pos === "N" && /Ela$/.test(x.pick.cell || "")); if (n?.pick?.pos === "N" && /^(Sg|Pl)\+Ela$/.test(n.pick.cell || "")) { n.forceTag = /^Pl/.test(n.pick.cell) ? "Pl+Gen" : "Sg+Gen"; n.addPost = "birra"; } return true; }
  if (t.word === "kunnossa" && !tokens.some((x) => x.fix?.birge) && tokens.some((x) => x.pick?.base === "olla" && !/(Sg1|Sg2|Pl1|Pl2)$/.test(x.pick.cell || "")) && !/ssa|ssä/.test(pw)) return form(t, "ortnegis");
  if (t.word === "hukassa") return form(t, "láhppon");
  if (t.word === "rikki" && tokens.some((x) => /^(auto|puhelin|kännykkä|tietokone|kone|pesukone|moottori|pyörä|kelkka|moottorikelkka|televisio|radio|hella|jääkaappi|uuni|hissi|kello)$/.test(x.pick?.base || "")) && tokens.some((x) => x.pick?.base === "olla")) return form(t, "billašuvvan");
  if (t.word === "takaisin" && t.pick?.pos === "V") return form(t, "ruovttoluotta");
  if (t.word === "risteyksestä" && tokens.some((x) => x.pick?.base === "kääntyä")) { t.forceTag = ""; const c = form(t, "luoddaearus"); t.pick = { base: "risteys", pos: "Adv", cell: "" }; return c; }
  if (t.word === "naimisiin") { const v = tokens.slice(0, ti).find((x) => x.pick?.base === "mennä"); if (v && lauseUse(v, "náitalit", "V")) { if (v.word === "mennä" || v.pick.cell === "Inf") form(v, "náitalit"); return form(t, ""); } }
  // Kahdestoista sarja (28.12.)
  if (t.word === "vartta" && /^(joen|tien|polun|rannan|kadun|joenrannan)$/.test(pw)) return form(t, "mielde");
  if (t.word === "pimeää" && tokens.some((x) => x.pick?.base === "pelätä")) return form(t, "seavdnjadasas");
  if (/^(taulu|taulut)$/.test(t.word || "") && tokens.some((x) => /^(seinä|roikkua)$/.test(x.pick?.base || ""))) return form(t, t.word === "taulu" ? "govva" : "govat");
  if (t.pick?.base === "vaihtaa" && t.pick.pos === "V" && tokens.some((x) => /^(raha|valuutta|euro|dollari|kruunu)$/.test(x.pick?.base || ""))) return lauseUse(t, "lonuhit", "V");
  if (t.pick?.base === "hävittää" || t.pick?.base === "hävitä") { if (t.pick.pos === "V" && tokens.some((x) => /^(avain|avaimet|lompakko|puhelin|kännykkä|passi|laukku|lapanen|käsine|lippu|sormus)$/.test(x.pick?.base || "") && /(Acc|Gen|Par)$|^Pl\+Nom$/.test(x.pick?.cell || "") || /^(avaimen|avaime|lompakko|puhelime|passi|laukku|lippu)(nsa|ni|si|mme|nne)$/.test(x.word || "")) && t.pick.base === "hävitä" && !/(ssa|sta|lla)$/.test(t.word)) { const c = lauseUse(t, "láhppit", "V"); if (c) return c; } }
  // Kolmasneljättä sarja (29.12.): lumityöt, aurinkoista, mökillä, jäädä kotiin; päästää, kiristää, silittää, levittää
  { const w = t.word || "", s = tokens.map((x) => x.word || "").join(" "), b = t.pick?.pos === "V" ? t.pick.base : "";
    { const H = { __proto__: null, "lumityöt": "muohttaga goaivun", "lumitöitä": "", aurinkoista: "beaivvádat", aurinkoinen: "beaivvádat", "mökillä": "barttas", "mökille": "bartii" }[w]; if (H) return form(t, ti === 0 ? H.charAt(0).toUpperCase() + H.slice(1) : H); }
    if (w === "kotiin" && /(?:^| )jä(?:än|ät|ä|ämme|ätte|ävät|in|it|i|imme|itte|ivät|ädä|änyt|äneet|isin|isi)(?: |$)/.test(s)) return form(t, "ruovttus");
    if (/^kest(?:i|ivät)$/.test(w) && /(?:^| )lumityöt(?: |$)/.test(s)) return form(t, "bisttii"); if (/^kest(?:ää|ävät)$/.test(w) && /(?:^| )lumityöt(?: |$)/.test(s)) return form(t, "bistá");
    if (w === "aletaan") return form(t, ti === 0 ? "Álgot" : tokens[ti + 1]?.pick?.cell === "Inf" ? "álgit" : "álggahuvvo"); if (w === "alettiin" && tokens[ti + 1]?.pick?.cell !== "Inf") return form(t, "álggahuvvui");
    // Mitä tehdään huomenna? = me: Maid mii galgat dahkat ihttin (ei yleinen passiivi: Mitä Suomessa syödään jouluna?)
    { const PI = { __proto__: null, "tehdään": "dahkat", "syödään": "borrat", juodaan: "juhkat", katsotaan: "geahččat", ostetaan: "oastit", pelataan: "spellat", "leikitään": "stoahkat", lauletaan: "lávlut", luetaan: "lohkat", "keitetään": "vuoššat", otetaan: "váldit", "viedään": "doalvut", tuodaan: "buktit", annetaan: "addit" }[w];
      const wh = PI && tokens.slice(0, ti).reverse().find((x) => /^(mitä|milloin|koska|missä)$/.test(x.word || "")), k = wh ? tokens.indexOf(wh) : -1;
      if (wh && !(w === "tehdään" && wh.word !== "mitä") && tokens.slice(k + 1, ti).every((x) => /^(sitten|nyt|me|huomenna|tänään|seuraavaksi|vielä|illalla)$/.test(x.word || "") && !x.punct)
        && !lauseClause(tokens, ti).some((x) => x !== t && !(x === tokens[ti + 1] && /^(sillä|tällä)$/.test(x.word || "") && wh.word === "mitä") && (/^(yleensä|tavallisesti|aina|usein|jouluna|pääsiäisenä|juhannuksena|täällä|siellä|suomessa|norjassa|sille|tälle|sillä|tällä|siitä|tästä)$/.test(x.word || "") || x.pick?.pos === "N" && /(Ine|Ade)$/.test(x.pick.cell || "") && !/^(ilta|aamu|päivä|kesä|talvi|syksy|kevät|yö|viikko|tunti|loma)$/.test(x.pick.base || "")))) {
        const q = { "mitä": "maid", milloin: "goas", koska: "goas", "missä": "gos" }[wh.word], up = k === 0 || /[.!?]/.test(tokens[k - 1]?.punct || ""); form(wh, `${up ? q[0].toUpperCase() + q.slice(1) : q} mii galgat`);
        tokens.slice(k + 1, ti).forEach((x) => { if (x.word === "me") form(x, ""); }); if (w === "tehdään" && /^(sillä|tällä)$/.test(tokens[ti + 1]?.word || "")) form(tokens[ti + 1], tokens[ti + 1].word === "tällä" ? "dáinna" : "dainna"); lauseUse(t, PI, "V"); t.pickWas = t.pick; t.pick = null; return form(t, PI); } }
    if (/^(tälle|tällä|sille|sillä)$/.test(w) && /(?:^| )mitä(?: |$)/.test(s) && /(?:^| )(tehdä|tekisin|tekisit|tekisimme|teen|teet|teemme|tehtäisiin)(?: |$)/.test(s) && !/^N$|^A$/.test(tokens[ti + 1]?.pick?.pos || "")) return form(t, /^t/.test(w) ? "dáinna" : "dainna"); if (/^(tälle|tällä|sille|sillä)$/.test(w) && /^mitä (?:me )?(tälle|tällä|sille|sillä) \p{L}+ (?:pitää|pitäisi|voi|voisi|tehdään|saa|kannattaa)(?: |$)/u.test(s) && tokens[ti + 1]?.pick?.pos === "N") { tokens[ti + 1].forceTag = "Sg+Com"; return form(t, /^t/.test(w) ? "dáinna" : "dainna"); }
    { const PK = { __proto__: null, juodaanko: "juhkat", "syödäänkö": "borrat", otetaanko: "váldit", katsotaanko: "geahččat", pelataanko: "spellat", ostetaanko: "oastit", "leikitäänkö": "stoahkat", "tehdäänkö": "dahkat", lauletaanko: "lávlut" }[w];
      if (PK && ti === 0 && !lauseClause(tokens, ti).some((x) => /Ine$/.test(x.pick?.cell || "") || /^(yleensä|usein|aina|täällä|siellä)$/.test(x.word || ""))) { lauseUse(t, PK, "V"); t.clitic = null; tokens.slice(ti + 1).forEach((x) => { if (x.pick?.pos === "N" && /^(Sg|Pl)\+Nom$/.test(x.pick.cell || "")) x.pick = { ...x.pick, cell: x.pick.cell.replace("Nom", "Gen") }; }); t.pickWas = t.pick; t.pick = null; return form(t, `Galgatgo mii ${PK}`); } }
    // Yötestin löydöt (29.12.): tapettiin, tee noin, tämä vai tuo, sekä … että, maksa, viittoa, alusta, muita myöhemmin
    { const nx = tokens[ti + 1]?.word || "", pv = tokens[ti - 1]?.word || "", up = (x) => (ti === 0 ? x.charAt(0).toUpperCase() + x.slice(1) : x);
      if (/^tapettiin(ko)?$/.test(w) && ti > 0) { const pl = tokens.slice(0, ti).some((x) => x.pick?.pos === "Num" && x.word !== "yksi" || /^(monta|useita|kaikki|\d+)$/.test(x.word || "") || x.pick?.cell === "Pl+Nom"); t.pickWas = t.pick; t.pick = null; return form(t, pl ? "goddojuvvojedje" : "goddojuvvui"); }
      if (w === "noin" && /^(tee|tehkö|tehkää|teet|teette|tekee|tekevät|tehdä|sano|sanot|sanoo|sanoa|puhu|puhut|kysy|kirjoita|kirjoitat|huuda|ajattele|ajattelet|käyttäydy|tehnyt|teit|sanonut)$/.test(pv)) return form(t, "nu");
      if (/^(tee|tehkää|tehkö)$/.test(w) && nx === "noin") { t.pickWas = t.pick; t.pick = null; return form(t, w === "tee" ? up("daga") : w === "tehkää" ? up("dahket") : "daga"); }
      if (w === "tee" && /(?:^| )(älä|älkää)(?: (?:enää|koskaan|ikinä|nyt|vielä))+ tee(?: |$)/.test(s)) { lauseUse(t, "dahkat", "V"); t.pickWas = t.pick; t.pick = null; return form(t, "daga"); }
      if (/^(tuo|se)$/.test(w) && pv === "vai" && /^(tämä|tuo|se)$/.test(tokens[ti - 2]?.word || "") && !/N|A/.test(tokens[ti + 1]?.pick?.pos || "")) { t.pickWas = t.pick; t.pick = null; return form(t, w === "tuo" ? "duot" : "dat"); }
      if (w === "että" && !tokens[ti - 1]?.punct && tokens.slice(0, ti).some((x) => x.word === "sekä")) return form(t, "ja");
      if (/^(on|ei|oli)$/.test(w) && /^sekä [^,]+ että /.test(s) && tokens.slice(0, ti).some((x) => x.word === "että") && w !== "ei" && !tokens.slice(0, ti).some((x) => /ll[aä]$/.test(x.word || ""))) { t.pickWas = t.pick; t.pick = null; return form(t, w === "oli" ? "ledje" : "leat"); }
      if (/^(ovat|olivat)$/.test(w) && /^sekä [^,]+ että /.test(s)) { t.pickWas = t.pick; t.pick = null; return form(t, w === "ovat" ? "leat" : "ledje"); }
      if (w === "maksaa" && b === "maksaa" && /(?:^| )(syön|syöt|syö|syömme|syötte|syövät|söin|söit|söimme|söitte|söivät|syödä|syönyt|syöneet|paistan|paistoin|paistaa|ostin|ostan)(?: [\p{L}]+)? maksaa(?: |$)/u.test(s) && !/(?:^| )(paljonko|mitä|kuinka) /.test(s)) { t.pickWas = t.pick; t.pick = null; return form(t, "vuoivasa"); }
      { const k = { __proto__: null, viittasi: "seavvit", viitasin: "seavvit", viittaa: "seavvit" }[w]; if (k && /^(minulle|sinulle|hänelle|meille|teille|heille)$/.test(nx)) { t.pickWas = t.pick; t.pick = null; return form(t, up(w === "viitasin" ? "sevven" : w === "viittasi" ? "sevii" : "seavvá")); } }
      if (/^(Prs|Prt)\+Pl1$/.test(t.pick?.cell || "") && !t.neg && /(?:^| )(?:minä (?:ja|että) (?:sinä|hän|isä|äiti|isäni|äitini|veljeni|siskoni|vaimoni|mieheni|ystäväni)|(?:sinä|hän|isä|äiti|isäni|äitini|veljeni|siskoni|vaimoni|mieheni|ystäväni) (?:ja|että) minä) \S+mme(?: |$)/.test(s)) t.forceTag = `Ind+${t.pick.cell.slice(0, 3)}+Du1`;
      if (/^jahta(si|sivat|a|avat)$/.test(w)) return form(t, { jahtasi: "doarridii", jahtasivat: "doarridedje", jahtaa: "doarrida", jahtaavat: "doarridit" }[w]);
      if (w === "alusta" && /^(loppuun|asti|saakka|lähtien)$/.test(nx)) return form(t, up(nx === "loppuun" ? "álggus" : "álggu"));
      if (w === "ajan" && /^(vuoden|viikon|kuukauden|päivän|tunnin|minuutin|hetken)$/.test(pv) && !tokens.some((x) => x !== t && /^(Prs|Prt|Cond)/.test(x.pick?.cell || "") && x.pick?.pos === "V")) { t.pickWas = t.pick; t.pick = null; return form(t, "áiggi"); }
      if (w === "viittasi" && /^(kädellä|kädellään)$/.test(nx)) { t.pickWas = t.pick; t.pick = null; return form(t, up("sevii")); }
      if (/^(kädellä|kädellään)$/.test(w) && /(?:^| )(viittasi|viitasin|viittaa|vilkutti|vilkutin|vilkuttaa) /.test(s)) return form(t, "gieđain");
      if (w === "alusta" && nx === "alkaen") { form(tokens[ti + 1], "rájes"); return form(t, up("álggu")); }
      if (w === "alusta" && /(?:^| )(alo\p{L}+|alka\p{L}*|alkoi)(?: |$)/u.test(s)) { const v = tokens[ti - 1]; if (v?.word === "aloitamme") { v.pickWas = v.pick; v.pick = null; form(v, ti === 1 ? "Álgit" : "álgit"); } return form(t, "álggus"); }
      if (/^(myöhemmin|aikaisemmin|aiemmin)$/.test(w) && nx === "kuin") return form(t, up(w === "myöhemmin" ? "maŋŋel" : "árabut"));
      if (w === "muut" && pv === "kuin") return form(t, "earát");
      if (w === "ajan" && b !== "ajaa" && /(?:^| )(mieluummin|ennemmin|enemmän) kuin ajan$/.test(s.trim())) { t.pickWas = t.pick; t.pick = null; return form(t, "vuoján"); }
      if (w === "mieluummin" && nx === "kuin") return form(t, up("baicca"));
      // Pienet viat (29.12.): Mieluummin kahvia kuin teetä, viitata, ennen nukkumaanmenoa, loppuunmyyty, eräänä päivänä, auki koko vuoden, matikan koe
      if (w === "mieluummin" && ti === 0 && !tokens.some((x) => x.pick?.pos === "V" || x.neg)) for (const x of tokens) if (x.pick?.pos === "N" && /\+Par$/.test(x.pick.cell || "") && !x.fix) x.forceTag = x.pick.cell.replace("Par", "Acc");
      { const V = { __proto__: null, viittasi: ["čujuhii", "sevii"], viittasivat: ["čujuhedje", "sevve"], viittaa: ["čujuha", "seavvá"], viittaavat: ["čujuhit", "sevvet"], viittaan: ["čujuhan", "sevven"], viittasin: ["čujuhin", "sevven"] }[w];
        if (V && !t.neg) { const r = lauseClause(tokens, ti).filter((x) => tokens.indexOf(x) > ti), ill = r.find((x) => /^(Sg|Pl)\+Ill$/.test(x.pick?.cell || "") && x.pick.pos === "N") || r.find((x) => /^(siihen|tähän|tuohon|niihin|näihin|minuun|sinuun|häneen|meihin|teihin|heihin|kirjaan)$/.test(x.word || ""));
          const who = /^(minua|sinua|häntä|meitä|teitä|heitä)$/.test(nx) && /maan$|mään$/.test(tokens[ti + 2]?.word || "") && /^sev[iv]/.test(V[1]) || /^(minut|sinut|hänet|meidät|teidät|heidät)$/.test(nx) && /^luokse/.test(tokens[ti + 2]?.word || "");
          if (who || ill && !/^(kädellä|kädellään|minua|sinua|häntä|meitä|teitä|heitä)$/.test(nx)) { t.pickWas = t.pick; t.pick = null; t.px = null; return form(t, up(who ? V[1] : V[0])); } } }
      if (w === "kirjaan" && t.pick?.pos === "V" && /(?:^| )(viittaa|viittaan|viittasi|viittasin|viittaavat|viittasivat) /.test(s)) { t.pickWas = t.pick; t.pick = null; t.px = null; return form(t, "girjái"); }
      // Lähetin sen postissa = poastta mielde (Kirje on postissa, tuli postissa ennallaan)
      if (/^(postissa|postilla)$/.test(w) && /(?:^| )(lähet(än|ät|ämme|ätte|in|it|imme|itte|ä|tää|ti|ivät|tävät|etään|ettiin|etty|tänyt|täneet|tää)) /.test(s)) return form(t, "poastta mielde");
      if (/^kannettav(?:a|an|aa|at|ia|ien|assa|asta|alla|alta|alle|aan|issa|illa)$/.test(w) && tokens[ti + 1]?.pick?.base === "tietokone") { lauseUse(tokens[ti + 1], "mátkedihtor", "N"); return form(t, ""); }
      if (w === "nukkumaanmenoa" && pv === "ennen") return form(t, "nohkkama");
      if (/^loppuunmyy(ty|tyjä|dyt|tynä)$/.test(w) && ti > 0 && /(?:^| )(on|ovat|oli|olivat|olleet|ollut|ole) /.test(s)) { const l = tokens.slice(0, ti).find((x) => /^(lippu|liput|lipun)$/.test(x.word || "")); if (l) form(l, tokens.indexOf(l) ? (l.word === "liput" ? "bileahtat" : "bileahtta") : (l.word === "liput" ? "Bileahtat" : "Bileahtta")); return form(t, "vuvdojuvvon lohppii"); }
      if (w === "eräänä") { const n = { __proto__: null, "päivänä": "beaivve", iltana: "eahkeda", aamuna: "iđida", "yönä": "ija", talvena: "dálvvi", "kesänä": "geasi", "syksynä": "čavčča" }[nx]; if (n) { form(tokens[ti + 1], n); t.name = false; return form(t, up("muhtun")); } }
      if (t.pick?.base === "matikka" && !/(?:^| )(kala|pyyd|pyys|verko|keit|syö|söi|järv|onk|pilk|sai|made|matee)/.test(s)) lauseUse(t, "matematihkka", "N");
      if (w === "syö" && ti === 0 && /^(ennen|ensin|nyt|hitaasti|rauhassa|kunnolla|lisää)$/.test(nx)) { t.pickWas = t.pick; t.pick = null; return form(t, "Bora"); }
    }
    if (w === "kirkkaasti" && /(?:^| )(loista|paista|valais)/.test(s)) return form(t, "čielgasit"); if (w === "shakissa") return form(t, "šáhkas");
    { const k = /^lempiainee(ni|si|nsa|mme|nne)$/.exec(w); if (k && /^(minun|sinun|hänen|meidän|teidän|heidän)$/.test(tokens[ti - 1]?.word || "")) return form(t, "jiellatfága"); if (k) return form(t, `${{ ni: "mu", si: "du", nsa: "su", mme: "min", nne: "din" }[k[1]]} jiellatfága`.replace(/^./, (c) => (ti === 0 ? c.toUpperCase() : c))); }
    if (w === "sekunti" && /^(odota|odottakaa|odotahan)(?: |$)/.test(s)) return form(t, "oanehis bottu");
    if (w === "mistä" && /(?:^| )(tehdään|tehty|valmistetaan|valmistettu)(?: |$)/.test(s) && ti === 0) return form(t, "Mas");
    if (b === "sanoa" && /^(minulle|sinulle|hänelle|meille|teille|heille)$/.test(tokens[ti + 1]?.word || "") && /^(se|sen|sitä)$/.test(tokens[ti + 2]?.word || "") && (!tokens[ti + 3]?.word || tokens[ti + 2].punct)) { form(tokens[ti + 2], "dan"); return lauseUse(t, "dadjat", "V"); }
    if (/^kytkett(ynä|yinä)$/.test(w)) return form(t, "báttis"); if (w === "halkoja" && /(?:^| )(hakka|pilko|pilkk|teen|teki|kanno|kanna|sahas|sahaa)/.test(s)) return form(t, "hálgguid");
    if (b === "sopia" && /(?:^| )riita|(?:^| )riida/.test(s)) { const rt = tokens.find((x) => /^rii[td]a/.test(x.word || "")); if (rt && !/^riitojen/.test(rt.word)) form(rt, ""); return lauseUse(t, "soabadit", "V"); }
    if (b === "antaa" && /(?:^| )(taikinan|leivän|pullien|sämpylöiden) (nousta|kohota)(?: |$)/.test(s)) { return lauseUse(t, "diktit", "V"); } if (/^(nousta|kohota)$/.test(w) && /(?:^| )(taiki|leivän|leipä|pulla|pullie|sämpyl)/.test(s)) return form(t, "badjánit");
    if (/^(nousee|kohoaa|nousi|kohosi)$/.test(w) && /(?:^| )(taikina|leipä|pulla)(?: |$)/.test(s)) return form(t, /i$/.test(w) ? "badjánii" : "badjána");
    { const k = /^voi(n|t|mme|tte|vat)?(?:ko)?$/.exec(w); if (k && !t.neg && /(?:^| )pahoin(?: |$)/.test(s)) { const P = { __proto__: null, "minä": "mus", "sinä": "dus", "hän": "sus", me: "mis", te: "dis", he: "sis" }, pr = tokens.slice(0, ti).find((x) => P[x.word]), q = /ko$/.test(w);
        const past = /(?:^| )(eilen|viime|silloin|yöllä|aamulla)(?: |$)/.test(s) ? "moiddodii" : "moiddoda"; const own = pr ? "" : { __proto__: null, n: "mus", t: "dus", mme: "mis", tte: "dis" }[k[1] || ""] || ""; if (pr) form(pr, tokens.indexOf(pr) ? P[pr.word] : P[pr.word].charAt(0).toUpperCase() + P[pr.word].slice(1));
        const ph = tokens.slice(ti + 1).find((x) => x.word === "pahoin"); if (ph && (pr || own)) { form(ph, ""); const v = `${q ? "moiddodago" : own ? `${own} ${past}` : past}${q && own ? ` ${own}` : ""} váibmu`; t.clitic = null; return form(t, ti === 0 ? v.charAt(0).toUpperCase() + v.slice(1) : v); }
        if (ph && !q && /^voi(vat)?$/.test(w) && tokens[ti - 1]?.pick?.pos === "N") { form(ph, ""); return form(t, w === "voi" ? past : "moiddodit"); } } }
    if (b === "kaataa" && /(?:^| )(maito\p{L}*|maid\p{L}+|kahvi\p{L}*|vettä|veden|vedet|vesi|teetä|teen|mehu\p{L}*|viini\p{L}*|olut\p{L}*|oluen|öljy\p{L}*|bensa\p{L}*|bensiini\p{L}*|keitto\p{L}*|kerma\p{L}*)(?: |$)/u.test(s) && !/(?:^| )(puu|puun|puut|puita|puuta|kuus|mänty|männyn|koivu)/.test(s)) return lauseUse(t, "leiket", "V");
    if (b === "sopia" && (/^sovi(taan|ttiin)(ko)?$/.test(w) || /(?:^| )(siitä|tapaami\p{L}+|kokou\p{L}+|treffi\p{L}+|hinnasta|asiasta|ajan|ajasta|päivästä)(?: |$)/u.test(s) && !/^sopii/.test(w))) return lauseUse(t, "šiehtadit", "V");
    if (b === "kuivata" && !/(?:^| )(kurkku|suuta|suuni)/.test(s) && !/^kuivat(tu|tua|un|ut|ulla|usta)$/.test(w)) return lauseUse(t, "goikadit", "V"); if (b === "sulattaa") return lauseUse(t, "suddadit", "V");
    if (b === "keritä" && /(?:^| )(lamma|lampa|karits|vuohi|vuohe)/.test(s) || b === "keriä" && /(?:^| )(lamma|lampa)/.test(s)) return lauseUse(t, "beaskidit", "V");
    if (b === "tukkia") return lauseUse(t, "gokčat", "V"); if (b === "kutista") return lauseUse(t, "sakŋidit", "V");
    if (/^pide(tään|ttiin)$/.test(w) && /^(tauko|taukoa)$/.test(tokens[ti + 1]?.word || "")) { form(tokens[ti + 1], "bottu"); lauseUse(t, "váldit", "V"); t.pickWas = t.pick; t.pick = null; return form(t, ti === 0 ? (w === "pidetään" ? "Váldot" : "Válddiimet") : (w === "pidetään" ? "váldit" : "válddiimet")); }
    if (b === "sanoa" && t.pick.cell !== "Inf" && /^(se|sen|sitä|tämä|tämän|tätä)$/.test(tokens[ti + 1]?.word || "")) return lauseUse(t, "dadjat", "V");
    if (b === "harjata") return lauseUse(t, "guštet", "V");
    if (b === "päästää" && /(?:^| )(ulos|sisään|sisälle|irti|vapaaksi|menemään)(?: |$)/.test(s)) return lauseUse(t, "luoitit", "V");
    if (b === "haistaa" && t.pick.cell !== "Inf") return lauseUse(t, "haksit", "V");
    if (b === "kiristää") return lauseUse(t, "čavget", "V");
    if (b === "silittää" && /(?:^| )(pai|vaat|housu|mek|pyykk|puser|ess|verho|kau)/.test(s)) return lauseUse(t, "liktet", "V");
    if (b === "levittää" && /(?:^| )(voi|voita|voin|hillo\p{L}*|margariini\p{L}*)(?: |$)/u.test(s)) return lauseUse(t, "njuvdit", "V"); }
  // Kahdesneljättä sarja (29.12.): mistä pidät, muita värejä, syyttää valehtelusta
  { const w = t.word || "", all = tokens.filter((x) => !x.punct).map((x) => x.word || ""), s = all.join(" ");
    if (w === "muita" || w === "muitakin") return form(t, /^[NA]$/.test(tokens[ti + 1]?.pick?.pos || "") ? "eará" : "earáid");
    if (/(?:^| )syyt(?:ti|tää|tivät|tävät|än|in|ettiin|etään|etty)(?: |$)/.test(s)) { const H = { __proto__: null, valehtelusta: "gielisteamis", valehtelemisesta: "gielisteamis", varastamisesta: "suoládeamis", huijaamisesta: "beahttimis", tappamisesta: "goddimis" }[w]; if (H) return form(t, H); if (/^syyt(?:ti|tää|tivät|tävät|än|in)$/.test(w) && t.pick) return lauseUse(t, "sivahallat", "V"); } }
  // Yhdesneljättä sarja (29.12.): kiinteät sanonnat, kylään, kassi, toisella puolella, pakastaa
  { const w = t.word || "", ws = tokens.filter((x) => !x.punct).map((x) => x.word || ""), s = ws.join(" "), first = tokens.find((x) => !x.punct), prev = tokens[ti - 1]?.word || "";
    const P = LAUSE_FI_PH[s];
    if (P && !t.punct) return form(t, t === first ? P : "");
    if (/^kylään$/.test(w) && /(?:^| )(?:kutsu\p{L}*|tul\p{L}*|pyy\p{L}*)(?: |$)/u.test(s) && !/(?:^| )(?:pieneen|tähän|siihen|samaan|naapuri|toiseen|meidän|muutti\p{L}*|muutan)(?: |$)/u.test(s)) return form(t, "guossái");
    if (/^kylässä$/.test(w) && /(?:^| )(?:käy\p{L}*|kävi\p{L}*|olimme|olin|luona|olla)(?: |$)/u.test(s) && !/(?:^| )(?:tässä|siinä|samassa|pienessä|meidän|koulu\p{L}*|kauppa\p{L}*|saamelais\p{L}*)(?: |$)/u.test(s)) return form(t, "guossis");
    { const H = { __proto__: null, kassi: "seahkka", kassin: "seahka", kassia: "seahka", kassiin: "sehkkii", kassissa: "seahkas", kassista: "seahkas" }[w]; if (H && w !== "kassi") return form(t, H); }
    if (/^pakastaa$/.test(w) && !tokens.some((x) => /^(?:lihaa|kalaa|lihan|kalan|lihat|kalat|marjat|marjoja|ruokaa|ruoan|hän|äiti|isä|voiko|voi|leipää|leivän)$/.test(x.word || ""))) return form(t, "galbmo"); }
  // Aiheverbit (29.12.): haava, kärry, pilleri, ohittaa, pumpata rengas, vastata viestiin, toinen päivä
  { const w = t.word || "", all = tokens.map((x) => x.word || "").join(" "), prev = tokens[ti - 1]?.word || "", nw1 = tokens[ti + 1]?.word || "";
    { const H = { __proto__: null, haavan: "hávi", haavaa: "hávi", haavat: "háviid", haavassa: "hávis", haavasta: "hávis", haavaan: "hávvái" }[w]; if (H && !/(?:^| )(?:puu|puut|metsä\p{L}*|kaatoi|kaataa|kaadoin|sahasi|sahaan|leht\p{L}*|kuori\p{L}*|kanto|koivu\p{L}*|kasvaa|oksa\p{L}*|runko\p{L}*|lehd\p{L}*)(?: |$)/u.test(all)) return form(t, w === "haavat" && ti === 0 ? "Hávit" : w === "haavat" && /(?:vat|vät)$/.test(nw1) ? "hávit" : H); }
    { const H = { __proto__: null, "kärry": "vovdna", "kärryä": "vovnna", "kärryn": "vovnna", "kärryt": "vovnnat", "kärryyn": "vovdnii", "kärryssä": "vovnnas", "kärryjä": "vovnnaid", pillerin: "tableahta", "pilleriä": "tableahta", pillerit: ti === 0 ? "tableahtat" : "tableahtaid", "pillereitä": "tableahtaid" }[w]; if (H) return form(t, ti === 0 ? H[0].toUpperCase() + H.slice(1) : H); }
    if (/^ohit(?:ti|tivat|an|in|amme|imme|taa|tavat|tanut|taneet|a)$/.test(w) && t.pick?.pos === "V" && !/(?:^| )(?:aika|ajat|vuosi|vuodet|päivä|päivät|elämä|kesä|talvi|hetki|tilaisuus|nuoruus)(?: |$)/.test(all)) return lauseUse(t, "vuodjit", "V");
    if (w === "tehneensä" && /^kiel(?:si|tää|täytyi)$|^kiistää$|^kiisti$|^myönsi$/.test(prev)) return form(t, "leat dahkan");
    if (/^renkaa(?:n|t|ta)$/.test(w) && /(?:^| )pumppa/.test(all)) return lauseUse(t, "deahkka", "N"); if (w === "viestiin") return form(t, "dieđáhussii");
    if (w === "toista" && nw1 === "päivää" && /(?:^| )ehdot/.test(all)) return form(t, "eará"); }
  // Aihesanat (29.12.): pilleri, johto, ratti, vaihde, kuumemittari, kansio
  { const w = t.word || "", all = tokens.map((x) => x.word || "").join(" ");
    const L = /^pilleri/.test(w) ? "tableahtta" : /^rat(?:ti|in|tia|issa|ista|tiin)$/.test(w) ? "stivrran" : /^vaih(?:de|teen|detta|teet)$/.test(w) && !/(?:^| )(?:vuoden|kuun|vuosisadan|viikon)(?: |$)/.test(all) ? "gira" : /^kansio/.test(w) ? "máhppa" : /^joh(?:to|don|toa|dot|doissa|dossa)$/.test(w) && (/(?:^| )(?:lyhyt|pitkä|rikki|poikki|irti|kiinni|irrota|missä|tämä|sähkö\p{L}*|laturi\p{L}*|pistoke\p{L}*|seinä\p{L}*|uusi|uuden|kytke|osta|tarvitsen|puhelimen|tietokoneen|lampun)(?: |$)/u.test(all) && !/(?:^| )(?:yrityksen|yhtiön|puolueen|firman|järjestön)(?: |$)/.test(all)) ? "jođas" : "";
    if (L && t.pick) return lauseUse(t, L, "N");
    { const H = { __proto__: null, kuumemittari: "termomehter", kuumemittarin: "termomehtera", kuumemittaria: "termomehtera" }[w]; if (H) return form(t, H); } }
  // Kolmaskymmenes sarja (29.12.): maali, vaikuttaa, erota virasta, palaveri, kaatua (vene), ennätys, murtautua
  { const w = t.word || "", all = tokens.map((x) => x.word || "").join(" "), prev = tokens[ti - 1]?.word || "", nw1 = tokens[ti + 1]?.word || "", has = (re) => re.test(all);
    if (/^maali(?:a|n|ssa|sta|t|lla|ni)?$/.test(w) && has(/(?:^| )(?:sekoit\p{L}*|osta|ostin|ostimme|osti|ostaa|purk\p{L}*|purkki|punai\p{L}*|sini\p{L}*|valkoi\p{L}*|kelta\p{L}*|vihre\p{L}*|must\p{L}*|harmaa\p{L}*|värin?|sivel\p{L}*|sein\p{L}*|penssel\p{L}*|kuiv\p{L}*|kuivuu|tuore\p{L}*|märkää?|haisee|lohkeilee|irtoaa|litra\p{L}*|tölkki\p{L}*|maalaa\p{L}*|katto\p{L}*|loppui)(?: |$)/u) && !has(/(?:^| )(?:teki|tekee|tehdä|ampui|joukkue|peli|ottelu|voitti)(?: |$)/)) return lauseUse(t, "mála", "N");
    if (/^vaikut/.test(w) && t.pick?.pos === "V" && tokens.some((x) => x !== t && (x.pick?.cell || x.analyses?.[0]?.cell || "").includes("Ill")) && !has(/(?:^| )(?:siltä|sille|hyvältä|\p{L}+l[tl]ä|olevan|joten|olleen)(?: |$)/u)) return lauseUse(t, "čuohcit", "V");
    if (/^ero(?:si|aa|sivat|avat|nnut|ta|sin|simme|an)$/.test(w) && t.pick?.pos === "V" && has(/(?:^| )(?:\p{L}*ministeri\p{L}*|johtaja\p{L}*|\p{L}*johtaja|puheenjohtaja|hallitus|presidentti|virasta\p{L}*|tehtävästä\p{L}*|työstä\p{L}*|pomo|valmentaja)(?: |$)/u)) return lauseUse(t, "luohpat", "V");
    { const H = { __proto__: null, palaveri: "čoahkkin", palaverin: "čoahkkima", palaveria: "čoahkkima", palaveriin: "čoahkkimii", palaverissa: "čoahkkimis", palaverista: "čoahkkimis", palaverit: "čoahkkimat", munuainen: "manimuš", munuaisen: "manima", munuaista: "manima", munuaisessa: "manimis", munuaisesta: "manimis", "käyttäjätunnus": "geavaheaddjinamma", "käyttäjätunnuksen": "geavaheaddjinama", "käyttäjätunnusta": "geavaheaddjinama", peruutuspeili: "speajal", peruutuspeilin: "speadjala", peruutuspeiliin: "speadjalii", peruutuspeilissä: "speadjalis" }[w]; if (H) return form(t, ti === 0 ? H[0].toUpperCase() + H.slice(1) : H); }
    if (/^kaatu(?:i|u|nut)$|^kaatui?vat$/.test(w) && has(/(?:^| )(?:vene|laiva|kanootti|veneemme|veneet|kajakki)(?: |$)/)) return lauseUse(t, "gopmánit", "V");
    { const D = { __proto__: null, maanantaiksi: "vuossárgii", tiistaiksi: "maŋŋebárgii", keskiviikoksi: "gaskavahkkui", torstaiksi: "duorastahkii", perjantaiksi: "bearjadahkii", lauantaiksi: "lávvordahkii", sunnuntaiksi: "sotnabeaivái" }[w]; if (D && has(/(?:^| )(?:siirr|siirt|muut|vaihd)/)) return form(t, D); }
    if (/^petti(?:kö)?$|^pettää$|^petin$/.test(w) && has(/(?:^| )(?:minut|sinut|hänet|meidät|teidät|heidät|ystävänsä|vaimonsa|miehensä|vaimoaan|miestään|minua|sinua|häntä)(?: |$)/)) return lauseUse(t, "beahttit", "V");
    if (/^murtau(?:tui|tuu|tuivat|tuvat|tunut|tua)$/.test(w)) return form(t, { murtautui: "gaikkui sisa", murtautuu: "gaiku sisa", murtautuivat: "gaiko sisa", murtautuvat: "gaikot sisa", murtautunut: "gaikon sisa", murtautua: "gaikut sisa" }[w]);
    if (/^(?:rikkoi|rikkoo|teki|paransi)$/.test(w) && has(/ennätyksen/)) return lauseUse(t, "bidjat", "V"); if (/^(?:maailman)?ennätyksen$/.test(w) && has(/(?:^| )(?:rikkoi|rikkoo|teki|paransi)(?: |$)/)) return form(t, `${has(/(?:^| )uuden(?: |$)/) ? "" : "ođđa "}${/^maailman/.test(w) ? "máilmmiolahusa" : "olahusa"}`);
    if (/^vihelsi$/.test(w) && has(/(?:^| )poikki(?: |$)/)) return form(t, "bissehii"); if (w === "poikki" && has(/(?:^| )vihelsi(?: |$)/)) return form(t, "");
    if (/^(?:hio)$/.test(w) && /^pin/.test(nw1)) return form(t, ti === 0 ? "Šliipe" : "šliipe"); if (w === "pinta" && prev === "hio") return form(t, "bajildusa"); if (w === "sileäksi" && has(/(?:^| )hio /)) return form(t, "livttisin");
    if (w === "ääni" && ti === 1 && /^(?:käännä|laita)$/.test(prev) && /^(?:pienemmälle|hiljemmalle|kovemmalle|suuremmalle|isommalle)$/.test(nw1)) return form(t, "jiena"); if (/^(?:käännä|laita)$/.test(w) && nw1 === "ääni" && /^(?:pienemmälle|hiljemmalle|kovemmalle|suuremmalle|isommalle)$/.test(tokens[ti + 2]?.word || "")) return form(t, /^[ph]/.test(tokens[ti + 2].word) ? "Vuolit" : "Lokte"); if (/^(?:pienemmälle|hiljemmalle|kovemmalle|suuremmalle|isommalle)$/.test(w) && prev === "ääni" && /^(?:käännä|laita)$/.test(tokens[ti - 2]?.word || "")) return form(t, ""); }
  if (/^renka(?:an|at|aat|ita|assa|asta|iden)$|^rengas$|^rengasta$/.test(t.word || "") && /(?:^| )(?:auto\S*|autossa|pyörä\S*|puhki|puhkesi|talvi\S*|kesä\S*|tyhjä\S*|tyhjeni|vaihda\S*|vaihdoin|vaihtaa|mönkij\S*|kelk\S*|kulune\S*|kuluneet|ilmaa|paine\S*|nasta\S*|uusi|uudet|uuden)(?: |$)/.test(tokens.map((x) => x.word || "").join(" "))) return lauseUse(t, "deahkka", "N");
  // Yhdeksäskolmatta sarja (28.12.): kutsu, pyykki
  { const w = t.word || "", all = tokens.map((x) => x.word || "").join(" ");
    { const H = { __proto__: null, kutsun: "bovdehusa", kutsut: "bovdehusaid", kutsuja: "bovdehusaid", kutsusta: /^kiit/.test(tokens[ti - 1]?.word || "") ? "bovdehusa ovddas" : "bovdehusas", kutsuun: "bovdehussii" }[w]; if (H && (w === "kutsusta" || w === "kutsuun" || /(?:^| )(?:sain|sait|sai|saimme|saitte|saivat|saanut|saaneet|saada|lähetin|lähetti|lähetimme|lähettää|lähetä|hyväksyn|otan)(?: |$)/.test(all)) && !/(?:^| )(?:kutsun|kutsut) (?:minu|sinu|hän|heid|meid|teid|ystäv)/.test(all)) return form(t, H); }
    { const H = { __proto__: null, "pyykkiä": "biktasiid", pyykin: "biktasiid", pyykit: "biktasiid", pyykki: ti === 0 && /(?:^| )(?:on|oli|kuivuu|kuivui|ei)(?: |$)/.test(all) ? "biktasat" : "biktasiid" }[w]; if (H) return form(t, w === "pyykit" && ti === 0 ? "biktasat" : H); } }
  // Kahdeksaskolmatta sarja (28.12.): esiintyä, irtisanoa, loukkaantua sanoista, näyttö, tulostin, klikata, irrota
  { const w = t.word || "", all = tokens.map((x) => x.word || "").join(" "), prev = tokens[ti - 1]?.word || "", nw1 = tokens[ti + 1]?.word || "";
    if (/^esiinny|^esiinty/.test(w) && t.pick?.pos === "V" && /(?:^| )(?:hän|he|minä|me|sinä|te|bändi|bändin|kuoro|laulaja|yhtye|artisti|esiinnyn|esiinnyin|esiinnymme|esiinnyimme|konserti\p{L}*|festivaali\p{L}*|lavalla|teatteri\p{L}*|juhlissa)(?: |$)/u.test(all)) return lauseUse(t, "loaiddastit", "V");
    { const F = { __proto__: null, irtisanoi: "celkkii", irtisanoo: "cealká", irtisanoivat: "celke", irtisanovat: "cealket", irtisanoa: "cealkit", irtisanottiin: "celkojuvvui", irtisanotaan: "celkojuvvo", irtisanottu: "celkojuvvon" }[w]; if (F) return form(t, F); }
    if (/^loukkaa(?:ntu|nnu)/.test(w) && /(?:^| )(?:sano\p{L}*st\p{L}*|puhei\p{L}*st\p{L}*|kommenti\p{L}*st\p{L}*|pilasta\p{L}*|arvostelusta\p{L}*|vitsi\p{L}*st\p{L}*)(?: |$)/u.test(all)) return lauseUse(t, "loavkašuvvat", "V");
    if (/^loukkaantun(?:ut|eet)$/.test(w) && /(?:^| )(?:ei|eivät)(?: |$)/.test(all)) return form(t, "vahágahttojuvvon");
    if (/^(?:pett|petä)/.test(w) && /lupau/.test(all)) return lauseUse(t, "rihkkut", "V"); if (w === "iloisesti") return form(t, "ilolaččat"); if (/^loukkasivat(?:ko)?$/.test(w) && /(?:^| )sana(?:ni|si|nsa|mme|nne)(?: |$)/.test(all)) return form(t, "loavkašuhtte"); if (/^sana(?:ni|si|nsa|mme|nne)$/.test(w) && /(?:^| )loukkasivat(?:ko)?(?: |$)/.test(all)) { const P = { ni: "mu", si: "du", mme: "min", nne: "din" }[w.slice(4)]; return form(t, P && !/^(?:minun|sinun|meidän|teidän)$/.test(prev) ? `${P} sánit` : "sánit"); } if (w === "vasoja") return form(t, "misiid");
    if (/^näyt(?:tö|ö)/.test(w)) return lauseUse(t, "šearbma", "N");
    { const H = { __proto__: null, tulostimen: "čálána", tulostinta: "čálána", tulostimesta: "čálánis", tulostimessa: "čálánis", tulostimeen: "čálánii", tulostimet: "čálánat", klikkaa: "coahkkal", tositarinaan: "duohta muitalussii" }[w]; if (H) return form(t, H); }
    if (/^linkki(?:ä)?$/.test(w) && /klikkaa|avaa/.test(all)) return form(t, "liŋkka"); if (w === "jollekin" && /allergi/.test(all)) return form(t, "masage");
    if (/^väit/.test(w) && nw1 === "vastaan") return lauseUse(t, "dadjat", "V"); if (w === "vastaan" && /^väit/.test(prev)) return form(t, "vuostá");
    if (/^(?:irtosi|irtoaa|irtosivat|irtoavat|irronnut)$/.test(w)) return lauseUse(t, "luovvanit", "V"); if (/^(?:helpotti|helpottaa|helpottui)$/.test(w) && /(?:^| )(?:kipu|särky|päänsärky)(?: |$)/.test(all)) return lauseUse(t, "geahppánit", "V");
    if (/^paikata$/.test(w) && /ham(?:pa|mas)/.test(all)) return form(t, "divvut"); if (w === "viesti" && /^(?:poista|lue|avaa|lähetä)$/.test(prev)) return form(t, "dieđu");
    if (/^osanot(?:to|on)/.test(w) && tokens.length <= 3) return form(t, `[${ti === 0 ? w[0].toUpperCase() + w.slice(1) : w}]`); if (prev === "klikkaa" && w === "kuvaa") return form(t, "gova"); }
  // Seitsemäskolmatta sarja (28.12.): huoltoasema, menolippu, eri mieltä
  { const w = t.word || "";
    if (/^(?:huoltoasema|bensa-asema|bensiiniasema)/.test(w) && t.pick?.pos === "N") { const c = String(t.pick.cell || ""); const F = { "Sg+Nom": "bensiidnastašuvdna", "Sg+Ine": "bensiidnastašuvnnas" }[c]; if (F) return form(t, F); return lauseUse(t, "bensiidnastašuvdna", "N"); }
    { const H = { __proto__: null, "bensa-asema": "bensiidnastašuvdna", "bensa-aseman": "bensiidnastašuvnna", "bensa-asemalla": "bensiidnastašuvnnas", "bensa-asemalle": "bensiidnastašuvdnii", "bensa-asemalta": "bensiidnastašuvnnas", menolippu: "ovttaguvllot bileahtta", menolipun: "ovttaguvllot bileahta", menolippua: "ovttaguvllot bileahta", menoliput: "ovttaguvllot bileahtat", menolippuja: "ovttaguvllot bileahtaid", menolipulla: "ovttaguvllot bileahtain" }[w]; if (H) return form(t, H); }
    if (w === "mieltä" && tokens[ti - 1]?.word === "eri") return form(t, "oaivilis"); }
  // Kuudeskolmatta sarja (28.12.): vieraat (guossit), laskea mäkeä, lähelle, tulosta, tiedosto, jäädä pois, puinen, lempiaine
  { const w = t.word || "", nw1 = tokens[ti + 1]?.word || "", nw2 = tokens[ti + 2]?.word || "", has = (re) => tokens.some((x) => re.test(x.word || ""));
    if (/^(vieras|vieraat|vieraita|vieraani|vieraasi|vieraansa|vieraamme|vieraanne|vieraiden|vieraille)$/.test(w) && !/^(?:ihmi|mie|nai|laps|koir|kiel|maa|maat|henkil|kaupun|kulttuur|auto|asi|sana|esine|kansa)/.test(nw1) && !has(/^(haukkuu|haukkui|haukkuvat|haukkuivat|haukkua|hauku|täällä|outo|pelkää|pelkäävät)$/) && !(w === "vieras" && !has(/^(tuli|tulee|saapui|saapuu|lähti|lähtee|soitti|koputti|yöpyi)$/)) && !(w === "vieraille" && !has(/^(meidän|meille|kahvia|ruokaa|tarjosi|tarjosimme|tarjoamme|tarjoan|keitti|keitän|keitin)$/)) && (/^vieraa(ni|si|nsa|mme|nne)$/.test(w) || has(/^(tul\S*|saapu\S*|lähte\S*|lähti\S*|läksi\S*|odota\S*|odotti\S*|odotan|meillä|minulla|heillä|hänellä|teillä|sinulla|meille|tarjo\S*|keitti|keitän|istu\S*|syö\S*|juo\S*|yöpy\S*|joi\S*|söi\S*|viipy\S*|jäi\S*|jää\S*|kutsu\S*|toi|toivat|pöydässä)$/))) { const P = { ni: "mu", si: "du", nsa: "su", mme: "min", nne: "din" }[(/^vieraa(ni|si|nsa|mme|nne)$/.exec(w) || [])[1]]; if (P && has(/(?:vat|vät)$/)) return form(t, pw === "meidän" || pw === "minun" || pw === "teidän" || pw === "sinun" || pw === "heidän" || pw === "hänen" ? "guossit" : `${P} guossit`); return lauseUse(t, "guossi", "N"); }
    if (w === "tuli" && pw === "vieras" && ti === 1) return form(t, "bođii");
    if (t.pick?.base === "laskea" && t.pick.pos === "V" && has(/^(mäkeä|pulkalla|rinnettä|liukumäkeä)$/)) return lauseUse(t, "čierastit", "V"); if (/^(mäkeä|liukumäkeä)$/.test(w) && has(/^lask/)) return form(t, "");
    if (w === "lähelle") { const n = tokens[ti + 1], P = { __proto__: null, minua: "mu", sinua: "du", "häntä": "su", "meitä": "min", "teitä": "din", "heitä": "sin", "sitä": "dan" }[nw1]; if (P) { n.fixLahka = P; form(n, `${P} lahka`); return form(t, ""); } if (n?.pick?.pos === "N" && /Par$/.test(n.pick.cell || "") && !n.fix) { n.forceTag = String(n.pick.cell).startsWith("Pl") ? "Pl+Gen" : "Sg+Gen"; n.addPost = "lahka"; return form(t, ""); } return form(t, "lahka"); }
    if (/^(minua|sinua|häntä|meitä|teitä|heitä|sitä)$/.test(w) && t.fixLahka) return form(t, `${t.fixLahka} lahka`);
    if (w === "puinen" && !nw1 && has(/^(on|oli)$/)) return form(t, "dahkkojuvvon muoras"); if (w === "tulosta" && ti === 0 && nw1 && !/^(on|oli|ei|ja|voi)$/.test(nw1)) return form(t, "čálit"); if (/^(tulosta|tallenna|lue|avaa)$/.test(tokens[0]?.word || "") && has(/^sivu$/)) { if (w === "tämä") return form(t, "dán"); if (w === "sivu") return form(t, "siiddu"); } if (/^tiedosto/.test(w) && t.pick?.base === "tiedosto") return lauseUse(t, "fiila", "N");
    if (has(/^(pois)$/) && has(/^(bussista|junasta|raitiovaunusta|pysäkillä|asemalla|tässä|täällä|missä|metrosta|lentokoneesta|laivasta|linja-autosta)$/)) { if (/^(noustaan|jäädään)$/.test(w)) { t.pickWas = t.pick; t.pick = null; return form(t, "mannot"); } if (ti === 0 && /^(jää|nouse|jääkää|nouskaa)$/.test(w)) return form(t, /kaa$|kää$/.test(w) ? "mannet" : "mana"); if ((t.pick?.base === "nousta" || t.pick?.base === "jäädä") && t.pick.pos === "V") return lauseUse(t, "mannat", "V");  if (w === "pois") return form(t, "olggos"); }
    if (w === "laatikossa" && has(/^(veitsi|veitset|lusikka|lusikat|haarukka|haarukat|sakset|puukko|avain|avaimet|kynä|kynät|sukat)$/)) return form(t, "skuffas");
    { const L = /^lempi(aine|väri|kirja|laulu|ruoka|ruua|elokuva|vuodenaika)(ni|si|nsa)$/.exec(w) || /^lempi(aineen|värin)(i)$/.exec(w); if (L) return form(t, `${/^(minun|sinun|hänen|heidän)$/.test(pw) ? "" : { ni: "mu ", si: "du ", nsa: "su ", i: "mu " }[L[2]]}jiellat${{ aine: "fága", aineen: "fága", "väri": "ivdni", "värin": "ivdni", kirja: "girji", laulu: "lávlla", ruoka: "biebmu", ruua: "biebmu", elokuva: "filbma", vuodenaika: "jahkodat" }[L[1]]}`); }
    if (/^pui(nen|sen|sta|set|sia|sessa|seen|sella|sesta|sien)$/.test(w) && tokens[ti + 1]?.pick?.pos === "N") return form(t, "muorraŦ"); }
  // Viideskolmatta sarja (28.12.): ensi kerralla, lehdestä, sijaitsee, keskellä, astetta, meni ohi, netti on poikki, pöytään
  { const w = t.word || "", nw1 = tokens[ti + 1]?.word || "", has = (re) => tokens.some((x) => re.test(x.word || ""));
    if (w === "ensi" && nw1 === "kerralla") return form(t, "boahtte"); if (w === "kerralla" && pw === "ensi") return form(t, "geardde");
    if (w === "mukaan" && /^(tulen|tulet)$/.test(pw)) return form(t, "mielde"); if (nw1 === "mukaan" && /^(tulen|tulet)$/.test(w)) return form(t, w === "tulen" ? "boađán" : "boađát");
    if (/^(lehdestä|lehdistä)$/.test(w) && has(/^(luin|luit|luki|luimme|luitte|lukivat|luen|luet|lukee|lukenut|luettu|lukea|näin|leikkasin|leikkasi)$/) && !has(/^(puun|puusta|kasvin)$/)) return form(t, w === "lehdestä" ? "aviissas" : "aviissain");
    { const S = { __proto__: null, sijaitsee: "lea", sijaitsevat: "leat", sijaitsi: "lei", sijaitsivat: "ledje", sijaitse: "leat", sijainnut: "leamaš" }[w]; if (S) return form(t, S); }
    if (w === "astetta") return form(t, has(/^pakkasta$/) ? "buolašgráda" : "gráda"); if (w === "pakkasta" && ti === 0 && has(/^astetta$/)) return form(t, "");
    if (w === "ohi" && has(/^(yskä|kuume|flunssa|kipu|tauti|sairaus|särky|päänsärky|nuha|pahoinvointi)$/)) return form(t, "badjel");
    if (has(/^(netti|internet|nettiyhteys)$/) && has(/^poikki$/)) { const N = { __proto__: null, on: "ii", oli: "ii", ollut: "", poikki: has(/^oli$/) ? "doaibman" : "doaimma" }[w]; if (N !== undefined) return form(t, N); }
    if (/^(istu|istukaa|istuudu|istuutukaa)$/.test(w) && nw1 === "pöytään") return form(t, /kaa$/.test(w) ? "čohkkedehket" : "čohkkedala"); if (w === "pöytään" && /^(istu|istukaa|istuudu|istuutukaa)$/.test(pw)) return form(t, "beavdái");
    if (w === "pois" && nw1 === "päältä" && has(/^(laita|laittakaa|pane|laitoin|laitoit|laittoi|panin|pani|laittaa|panna|kytke|laitan|laitatko|voitko|laitettiin|laitoitko|laittanut)$/)) return form(t, ""); if (w === "päältä" && pw === "pois" && has(/^(laita|laittakaa|pane|laitoin|laitoit|laittoi|panin|pani|laittaa|panna|kytke|laitan|laitatko|voitko|laitoitko)$/)) return form(t, "");
    { const J = { __proto__: null, laita: "jáddat", pane: "jáddat", kytke: "jáddat", laittakaa: "jáddadehket", laitoin: "jáddadin", panin: "jáddadin", laitan: "jáddadan", laittoi: "jáddadii", pani: "jáddadii", laittaa: "jáddadit", panna: "jáddadit", laitatko: "jáddadat", laitoit: "jáddadit", laitoitko: "jáddadit" }[w]; if (J && tokens.some((x, i) => x.word === "pois" && tokens[i + 1]?.word === "päältä") && has(/^(valo|valot|valon|valoja|tv|television|televisio|radio|radion|uuni|uunin|hella|hellan|kone|koneen|tietokone|tietokoneen|lamppu|lampun|musiikki|musiikin|lämmitys|lämmityksen|puhelin|puhelimen|moottori|moottorin)$/)) return form(t, J); }
    if (/^aidassa$/.test(w) && has(/^(poro|porot|vasat|vasa|tokka)$/)) return form(t, "gárddis");
    if (w === "keskellä" && ti + 1 < tokens.length) { const n = tokens[ti + 1]; if (/^(yötä|päivää|talvea|kesää)$/.test(nw1)) { if (nw1 === "yötä") { form(n, "ija"); return form(t, "guovdu"); } if (nw1 === "päivää") { form(n, "gaskabeaivve"); return form(t, ""); } } else if (n?.pick?.pos === "N" && /Par$/.test(n.pick.cell || "") && !n.fix) { n.forceTag = String(n.pick.cell).startsWith("Pl") ? "Pl+Gen" : "Sg+Gen"; n.addPost = "gaskkamuttus"; return form(t, ""); } } }
  // Neljäskolmatta sarja (28.12.): sano se uudestaan, nuuskii maata, haukkuu vieraille, kuivattu liha, pysähdy tässä
  { const w = t.word || "", nw1 = tokens[ti + 1]?.word || "", has = (re) => tokens.some((x) => re.test(x.word || ""));
    if (/^(se|sen)$/.test(w) && /^(uudestaan|uudelleen)$/.test(nw1) && ti > 0 && /^(sano|sanokaa|tee|tehkää|lue|lukekaa|kerro|kertokaa|laula|soita|kirjoita|yritä|kokeile|katso)$/.test(tokens[0]?.word || "")) return form(t, "dan");
    if (/^uudestaan$/.test(w) && /^(se|sen)$/.test(pw)) return form(t, "ođđasit");
    if (w === "maata" && has(/^(nuuski\S*|nokki\S*|haistel\S*|haisto\S*|kaiva\S*|kaivo\S*|kosket\S*|kuopi\S*|kuopa\S*|raapi\S*)$/)) return form(t, "eatnama");
    if (has(/^(koira|koirat|koiramme|koirani|rakki)$/) && has(/^haukku/)) { const F = { __proto__: null, minua: "munnje", sinua: "dutnje", "häntä": "sutnje", meitä: "midjiide", teitä: "didjiide", heitä: "sidjiide", minulle: "munnje", sinulle: "dutnje", "hänelle": "sutnje", vieraille: "amas olbmuide", vieraita: "amas olbmuide", autoa: "biilii", autoja: "biillaide", kissaa: "gáhttui", kissalle: "gáhttui", postinkantajaa: "poastaguoddái", postinkantajalle: "poastaguoddái", poroja: "bohccuide", poroa: "bohccui", kaikkia: "buohkaide", kaikille: "buohkaide", ohikulkijoita: "meaddelmanniide", ohikulkijoille: "meaddelmanniide" }[w]; if (F) return form(t, F); if (/^(ihmisiä|ihmisille)$/.test(w)) return form(t, "olbmuide"); }
    if (/^(kuivattu|kuivatun|kuivattua)$/.test(w) && /^(liha|lihan|lihaa|kala|kalan|kalaa)$/.test(nw1)) return form(t, ""); if (/^(liha|lihan|lihaa|kala|kalan|kalaa)$/.test(w) && /^(kuivattu|kuivatun|kuivattua)$/.test(pw)) return form(t, "goike" + (/^l/.test(w) ? (w === "liha" || has(/^(on|oli)$/) ? "biergu" : "bierggu") : w === "kala" || has(/^(on|oli)$/) ? "guolli" : "guoli"));
    if (ti === 0 && w === "tankkaa") return form(t, "dáŋke"); if (w === "tässä" && /^(pysähdy|pysähtykää)$/.test(pw)) return form(t, "dása"); }
  // Kolmaskolmatta sarja (28.12.): saapua perille, laita kansi, leikkaa sipuli, lintu palaa, aikuisena, arka, unohdetaan
  { const w = t.word || "", nw1 = tokens[ti + 1]?.word || "", has = (re) => tokens.some((x) => re.test(x.word || ""));
    if (w === "perille" && has(/^(saavu\S*|saapu\S*|pääs\S*|tul\S*)$/)) return form(t, ""); if (has(/^perille$/) && /^(saapua|päästä|tulla)$/.test(t.pick?.base || "")) return lauseUse(t, "joavdat", "V");
    if (ti === 0 && w === "laita" && /^(padan|kattilan|pannun|purkin|laatikon|oven|kannen)$/.test(nw1)) return form(t, "bija");
    { const L = { __proto__: null, sipuli: "lávki", sipulin: "lávkki", sipulia: "lávkki", sipulit: "lávkkit", sipuleita: "lávkkiid" }[w]; if (L) return form(t, ti > 0 && w === "sipuli" && /^(leikkaa|kuori|paista|pilko|silppua|lisää|ota|osta|laita|hienonna|keitä)$/.test(tokens[ti - 1]?.word || "") ? "lávkki" : L); }
    if ((ti === 0 || tokens[ti - 1]?.word === "ja" && /^(kuori|pese|ota|avaa|paista|keitä)$/.test(tokens[0]?.word || "")) && w === "leikkaa" && nw1 && !/^(hän|se)$/.test(nw1)) return form(t, "čuohpa");
    if (w === "palaa" && has(/^(keväällä|keväisin|syksyllä|syksyisin|kesällä|talvella|etelästä|pohjoisesta|kotiin|laumaan|pesälle|pesään|takaisin|aina|joka|maanantaina|perjantaina|ensi|aamulla|kaupungista|koulusta|metsästä|mereltä|järvelle|mieleen)$/) && !has(/^(tuli|valo|valot|talo|metsä|kynttilä|kynttilät|lamppu|takka|nuotio|mökki|puu|puut|ruoka|kakku|paperi|katuvalo|soihtu|tulipalo|kiuas|uuni)$/)) return lauseUse(t, "máhccat", "V");
    if (/^aikuisena$/.test(w)) return form(t, "ollesolmmožin");
    if (/^arka$/.test(w) && !has(/^(kohta|hammas|iho|haava|jalka|selkä|polvi|vatsa|kurkku|paikka)$/)) return form(t, nw1 && !/^(ja|mutta|kun|eikä|kuin)$/.test(nw1) ? "árgges" : "árgi");
    if (/^(rengas|renkaat)$/.test(w) && has(/^(puhkesi|puhkeaa|puhjennut|puhkesivat)$/)) return form(t, w === "rengas" ? "deahkka" : "deahkat");
    if (w === "poikki" && /^(on|oli)$/.test(pw) && has(/^(tie|silta|katu|rata|väylä)$/)) return form(t, "gitta"); if (w === "katossa" && has(/^(hämähäkki|lamppu|kärpänen|valo|valaisin|kattokruunu)$/)) return form(t, "robis");
    if (w === "syvään" && has(/^(hengitä|hengittää|hengitin|hengitti|hengittäkää|hengitän|vedä)$/)) return form(t, "čiekŋalit"); if (t.pick?.base === "yllättää" && t.pick.pos === "V") return lauseUse(t, "hirpmástuhttit", "V");
    if (/^juttu$/.test(w) && has(/^koko$/)) return form(t, "ášši"); if (w === "koko" && nw1 === "juttu") return form(t, "olles"); }
  // Kahdeskolmatta sarja (28.12.): takka, vieraille ihmisille
  { const w = t.word || "", has = (re) => tokens.some((x) => re.test(x.word || ""));
    const T = { __proto__: null, takka: "biise", takan: "biisse", takkaa: "biisse", takassa: "biisses", takasta: "biisses", takkaan: "biisii" }[w]; if (T && !has(/^takki/)) return form(t, w === "takka" && has(/^(sytytä|sytytin|sytytti|lämmitä|lämmitin|puhdista|siivoa|siivosin)$/) ? "biisse" : T);
    if (w === "vieraille" && !/^(ihmis|mieh|nais|laps|koir|henkil)/.test(tokens[ti + 1]?.word || "") && has(/^(puhu\S*|puhun|puhut|jutella|juttele\S*|avaa|avata|avaan|kerro|kertoa|kerron|anna ovea)$/) && !has(/^(meidän|meille|kahvia|ruokaa)$/)) return form(t, "amas olbmuide");
    if (/^(vieraille|vieraita)$/.test(w) && !/^(ihmis|mieh|nais|laps|koir|henkil)/.test(tokens[ti + 1]?.word || "") && has(/^(haukkuu|haukkui|haukkuvat|haukkuivat|haukkua|hauku)$/)) return form(t, "amas olbmuid");
    if (/^(minulle|sinulle|hänelle|meille|teille|heille)$/.test(w) && has(/^(haukkuu|haukkui|haukkuvat|haukkuivat)$/)) return form(t, { minulle: "mu", sinulle: "du", "hänelle": "su", meille: "min", teille: "din", heille: "sin" }[w]);
    if (t.pick?.base === "haukkua" && has(/^(koira|koirat|koirani|koiramme)$/)) return lauseUse(t, "ciellat", "V"); }
  // Monta merkitystä (28.12.): kolme kertaa, tottunut, ilkeä jollekin, oikeudessa, kouluttaa koiria, potkut, kestää kipua, renkaat
  { const w = t.word || "", nw1 = tokens[ti + 1]?.word || "", has = (re) => tokens.some((x) => re.test(x.word || ""));
    if (nw1 === "kertaa") { const N = { kolme: "golmma", "neljä": "njealji", viisi: "viđa", kuusi: "guđa", "seitsemän": "čieža", kahdeksan: "gávcci", "yhdeksän": "ovcci", kymmenen: "logi" }[w]; if (N) return form(t, N); }
    if (/^tottunut$|^tottuneet$/.test(w) && has(/^(olen|olet|on|olemme|olette|ovat|oli|olin|ei|en|et|emme|eivät|ole)$/)) return form(t, "hárjánan");
    if (/^ilkeä$/.test(w) && /^(minulle|sinulle|hänelle|meille|teille|heille)$/.test(nw1)) return form(t, "bahá");
    if (w === "oikeudessa" && has(/^(asia|juttu|tapaus|hän|he|olemme|olen|olin|kiista)$/)) return form(t, "dikkis"); if (w === "oikeuteen" && has(/^(asia|juttu|tapaus|meni|menee|joutui|joutuu|vei|vie|viedään|mennä)$/)) return form(t, "diggái");
    if (t.pick?.base === "kouluttaa" && has(/^(koira|koiraa|koiria|koiransa|hevosta|hevosia|poroa|poroja|koiraani)$/)) return lauseUse(t, "hárjehit", "V");
    if (t.pick?.base === "kestää" && has(/^(kipua|kylmää|kuumaa|tuskaa|särkyä|melua|kuumuutta|kylmyyttä)$/)) return lauseUse(t, "gierdat", "V");
    if (w === "potkut" && /^(sain|sait|sai|saimme|saitte|saivat)$/.test(tokens[ti - 1]?.word || "")) return form(t, "eret barggus"); if (nw1 === "potkut") { const P = { sain: "celkojuvvojin", sait: "celkojuvvojit", sai: "celkojuvvui", saimme: "celkojuvvuimet", saitte: "celkojuvvuidet", saivat: "celkojuvvojedje" }[w]; if (P) return form(t, P); }
    if (/^(rengas|renkaat|renkaita|renkaan)$/.test(w) && has(/^(auto\S*|autoon|pyörä\S*|kuluneet|tyhjä|puhki|vaihdoin|vaihtaa|vaihdan|uudet|uusia)$/)) return form(t, { rengas: "deahkka", renkaat: "deahkat", renkaita: "deahkaid", renkaan: "deahka" }[w]);
    if (nw1 === "laivaan" && /^(nousin|nousit|nousi|nousimme|nousitte|nousivat)$/.test(w)) return lauseUse(t, "mannat", "V"); }
  // Yhdeskolmatta sarja (28.12.): kuuluu hyvää, istuutua, gáktiin, raaka marja, hana vuotaa
  { const w = t.word || "", pw1 = tokens[ti - 1]?.word || "", has = (re) => tokens.some((x) => re.test(x.word || ""));
    if (has(/^kuulu(u|i|nut)?$/) && has(/^hyvää$/) && has(/^(minulle|sinulle|hänelle|meille|teille|heille)$/)) { const P = { minulle: "mus", sinulle: "dus", "hänelle": "sus", meille: "mis", teille: "dis", heille: "sis" }[w]; if (P) return form(t, P); const V = { kuuluu: "manná", kuului: "manai", kuulu: "mana", "hyvää": "bures" }[w]; if (V) return form(t, V); }
    if (/^(istu|istukaa)$/.test(w) && pw1 === "ja" && /^(ole|olkaa|olkaapa|tule|tulkaa)$/.test(tokens[0]?.word || "")) return form(t, w === "istu" ? "čohkkedala" : "čohkkedehket");
    { const G = { "gáktiin": "gáktái", "gáktissa": "gávttis", "gáktista": "gávttis", "gáktin": "gávtti", "gáktilla": "gávttiin", "gáktit": "gávttit", "gákteja": "gávttiid" }[w]; if (G) return form(t, G); }
    if (has(/^(marja|marjat|hilla|hillat|lakka|lakat|puolukka|puolukat|mustikka|mustikat|omena|omenat)$/) && has(/^(raaka|raakoja|raa'at|raakana)$/) && !has(/^(ei|eivät)$/)) { const B = { on: "ii leat", ovat: "eai leat", oli: "ii lean", olivat: "eai lean", raaka: "láddan", raakoja: "láddan", "raa'at": "láddan" }[w]; if (B) return form(t, B); }
    if (t.pick?.base === "vuotaa" && has(/^(vesi)?hana$/)) return lauseUse(t, "suođđat", "V"); }
  // Kahdeskymmenes sarja (28.12.): tylsä terä, -vuotiaana, katettu pöytä, alennuksesta
  { const w = t.word || "", nw1 = tokens[ti + 1]?.word || "", TOOL = /^(?:\p{L}*(?:puukko|veitsi|kirves|saha|terä|viikate|partaveitsi|puuko|veitse|kirvee|saha|terä|viikattee))(?:n|ni|si|nsa|mme|t|llä|lla)?$|^sakset$/u;
    if (/^tylsä$/.test(w) && (TOOL.test(nw1) || !nw1 && tokens.some((x) => TOOL.test(x.word || "")))) return form(t, TOOL.test(nw1) ? "basttohis" : "basttoheapme"); if (w === "tylsät" && tokens.some((x) => TOOL.test(x.word || ""))) return form(t, "basttoheamit"); if (/^tylsä(n|llä)$/.test(w) && TOOL.test(nw1)) return form(t, "basttohis");
    { const m = /^(yksi|kaksi|kolmi|kolme|neli|neljä|viisi|kuusi|seitsen|seitsemän|kahdeksan|yhdeksän|kymmen|kymmenen)vuotiaana$/.exec(w); if (m) return form(t, `${{ yksi: "ovtta", kaksi: "guovtte", kolmi: "golmma", kolme: "golmma", neli: "njealje", "neljä": "njealje", viisi: "viđa", kuusi: "guđa", seitsen: "čieža", "seitsemän": "čieža", kahdeksan: "gávcci", "yhdeksän": "ovcci", kymmen: "logi", kymmenen: "logi" }[m[1]]}jahkásažžan`); }
    { const m = /^(yksi|kaksi|kolme|neljä|viisi|kuusi|seitsemän|kahdeksan|yhdeksän)(toista|kymmentä)vuotiaana$/.exec(w); if (m) return form(t, `${{ yksi: "okta", kaksi: "guokte", kolme: "golbma", "neljä": "njeallje", viisi: "vihtta", kuusi: "guhtta", "seitsemän": "čieža", kahdeksan: "gávcci", "yhdeksän": "ovcci" }[m[1]]}${m[2] === "toista" ? "nuppelot" : "logi"} jagi boarisin`); }
    if (/^-?vuotiaana$/.test(w) && /^\d+$/.test(tokens[ti - 1]?.word || tokens[ti - 1]?.raw || "")) return form(t, "jagi boarisin");
    if (/^alennukse(ssa|sta|lla)$/.test(w)) return form(t, "fálaldagas");
    if (/^katettu(na)?$/.test(w) && tokens.some((x) => /^pöytä$/.test(x.word || ""))) return form(t, "láhččojuvvon"); }
  // Yleisten sanojen tarkistus (28.12.): yllään, hakea töitä, liittyä armeijaan, ehtiä bussiin, palkkasi, siinä tapauksessa, sanoutua irti
  { const w = t.word || "", nw1 = tokens[ti + 1]?.word || "", b = t.pick?.base || "", hasW = (re) => tokens.some((x) => re.test(x.word || "")), hasB = (re) => tokens.some((x) => re.test(x.pick?.base || ""));
    if (/^(yllä|päällä)(ni|si|än|mme|nne)$/.test(w) && hasW(/^(minulla|sinulla|hänellä|meillä|teillä|heillä)$/) && hasW(/^(on|oli)$/)) return form(t, "badjelis");
    if (b === "hakea" && hasW(/^(töitä|työtä|työpaikka\p{L}*|työpaikan|virkaa|virkoja|stipendiä|apurahaa|turvapaikkaa|opiskelupaikkaa)$/u)) return lauseUse(t, "ohcat", "V"); if (w === "töitä" && hasB(/^(hakea|etsiä)$/)) return form(t, "barggu");
    if (b === "liittyä" && hasW(/^(armeijaan|kerhoon|seuraan|ryhmään|puolueeseen|joukkueeseen|yhdistykseen|klubiin|kuoroon)$/)) return lauseUse(t, "searvat", "V"); if (b === "armeija") return lauseUse(t, "militeara", "N");
    if (/^(bussiin|junaan)$/.test(w) && hasB(/^(ehtiä|keretä)$/)) return form(t, w === "bussiin" ? "busse" : "toga");
    if (w === "palkkasi" && ti > 0 && !/^(ei|sinun|on|oli)$/.test(pw) && nw1) return form(t, "bálkáhii"); if (w === "siinä" && nw1 === "tapauksessa") return form(t, "dan");
    { const R = { irtisanoudun: "cealkkán iežan eret", irtisanoudut: "cealkkát iežat eret", irtisanoutuu: "cealká iežas eret", irtisanouduin: "celken iežan eret", irtisanouduit: "celket iežat eret", irtisanoutui: "celkkii iežas eret", irtisanoutua: "cealkit iežas eret", irtisanoutunut: "cealkán iežas eret" }[w]; if (R) return form(t, R); }
    if (/^itse(nsä|ni|si)$/.test(pw) === false && b === "sanoa" && /^itse(nsä|ni|si)$/.test(nw1) && tokens[ti + 2]?.word === "irti") return lauseUse(t, "cealkit", "V"); if (w === "irti" && /^itse(nsä|ni|si)$/.test(pw)) return form(t, "eret");
    if (b === "soittaa" && hasW(/^(yhtyeessä|orkesterissa|kitaraa|pianoa|viulua|rumpuja)$/)) return lauseUse(t, "čuojahit", "V"); if (w === "yhtyeessä") return form(t, "musihkkajoavkkus");
    if (w === "omaisuutta" && /^(tämä|se|tuo)$/.test(tokens[0]?.word || "") && hasW(/^(on|oli)$/)) return form(t, "opmodat"); { const L = { "lääkäriaika": "doavttirdiibmu", "lääkäriajan": "doavttirdiimmu", "lääkäriaikaa": "doavttirdiibmu", "hammaslääkäriaika": "bátnedoavttirdiibmu" }[w]; if (L) return form(t, L); }
    if (w === "päässä" && /^(hattu|lakki|pipo|kypärä|myssy)$/.test(pw)) return form(t, "oaivvis");
    if (/^alta(ssa|sta)$/.test(w)) return form(t, "Álttás"); }
  // Yhdeksästoista sarja (28.12.): peremmälle, kuori, raakaa, satama, huimaa, hammas poistettava, näytön lasi, kihloissa
  { const w = t.word || "", nw1 = tokens[ti + 1]?.word || "", has = (re) => tokens.some((x) => re.test(x.word || ""));
    if (/^(käy|käykää|tule|tulkaa)$/.test(w) && nw1 === "peremmälle") return form(t, /kää$|kaa$/.test(w) ? "boahttet" : "boađe"); if (w === "peremmälle" && /^(käy|käykää|tule|tulkaa)$/.test(pw)) return form(t, "sisa");
    if (w === "kuori" && ti === 0 && /^(peruna|perunat|appelsiini|omena|omenat|porkkana|porkkanat|banaani|sipuli|kananmuna|kananmunat|muna|munat)$/.test(nw1)) return form(t, "garat");
    if (/^(perunat|omenat|porkkanat|kananmunat|munat|peruna|appelsiini|omena|porkkana|banaani|sipuli|kananmuna|muna)$/.test(w) && pw === "kuori" && ti === 1) { const g = { perunat: "buđehiid", omenat: "ápeliid", peruna: "buđeha", appelsiini: "appelsiinna", banaani: "banána", munat: "moniid", muna: "moni", kananmunat: "moniid", kananmuna: "moni" }[w]; if (g) return form(t, g === "ápeliid" ? "eappeliid" : g); }
    if (w === "raakaa" && has(/^(liha|kala|kana)$/)) return form(t, "njuoskkas");
    if (w === "raakaa" && /^(lihaa|kalaa|kanaa)$/.test(nw1)) return form(t, "njuoska");
    { const m = /^satama(an|ssa|sta|n)?$/.exec(w); if (m && !(m[1] === "an" && has(/^(rupeaa|rupesi|alkaa|alkoi|rupeaisi|alkanut|ruvennut|alkavan)$/))) return form(t, { an: "hápmanii", ssa: "hápmanis", sta: "hápmanis", n: "hápmana" }[m[1]] || "hápman"); }
    { const H = { minua: "mun", sinua: "don", "häntä": "son", "meitä": "mii", "teitä": "dii", "heitä": "sii" }, L = { minua: "lean", sinua: "leat", "häntä": "lea", "meitä": "leat", "teitä": "lehpet", "heitä": "leat" };
      if (H[w] && nw1 === "huimaa") return form(t, H[w]); if (w === "huimaa") return form(t, `${L[pw] || "lea"} oaivejorggis`); }
    if (w === "hammas" && nw1 === "on" && tokens[ti + 2]?.word === "poistettava") return form(t, "bátni"); if (w === "poistettava" && pw === "on" && has(/^(hammas|hampaani|hampaasi)$/)) return form(t, "gessojuvvot");
    if (w === "näytön" && /^lasi/.test(nw1)) return form(t, "šearpma"); if (/^kihloissa$/.test(w)) return form(t, "lohpádaddan");
    if (/^(nouse|nouskaa)$/.test(w) && nw1 === "pois") return form(t, /kaa$/.test(w) ? "mannet" : "mana"); if (w === "pois" && /^(nouse|nouskaa)$/.test(pw)) return form(t, "olggos"); }
  // Kahdeksastoista sarja (28.12.): lasi rikki, märkiä, hanskani, ilmasta lounasta, istukaa pöytään
  if (t.word === "märkiä") return form(t, "njuoskasat");
  if (/^(rikki|säpäleiksi)$/.test(t.word || "") && tokens.some((x) => /^(lasi|lasini|ikkuna|peili|pullo|lautanen|kuppi|maljakko)$/.test(x.word || "")) && /^(meni|menee|mennyt)$/.test(pw)) return form(t, "");
  if (/^(meni|menee|särkyi)$/.test(t.word || "") && (t.word === "särkyi" || tokens[ti + 1]?.word === "rikki") && tokens.slice(0, ti).some((x) => /^(lasi|lasini|ikkuna|peili|pullo|lautanen|kuppi|maljakko)$/.test(x.word || ""))) return form(t, t.word === "menee" ? "cuovkana" : "cuovkanii");
  { const KONE = (x) => /^(auto|autoni|puhelin|puhelimeni|tietokone|tietokoneeni|pesukone|kello|moottori|mönkijä|kelkka|moottorikelkka|televisio|pyörä|pyöräni)$/.test(x.word || "");
    if (t.word === "meni" && tokens[ti + 1]?.word === "rikki" && tokens.slice(0, ti).some(KONE)) return form(t, "billašuvai"); if (t.word === "rikki" && pw === "meni" && tokens.slice(0, ti).some(KONE)) return form(t, ""); }
  if (t.word === "lasi" && tokens.slice(ti + 1).some((x) => /^(rikki|särkyi)$/.test(x.word || ""))) return form(t, "lássa");
  { const m = /^hansk(a|at|oja|oissa|ojen|ani|asi|amme|anne|ansa)$/.exec(t.word || ""), P = { ani: "mu", asi: "du", amme: "min", anne: "din", ansa: "su" }; if (m) return form(t, m[1] === "a" ? "fáhcca" : m[1] === "oja" ? "fáhcaid" : m[1] === "oissa" ? "fáhcain" : m[1] === "ojen" ? "fáhcaid" : m[1] === "at" ? (tokens[ti + 1]?.pick?.base === "olla" || tokens.some((x) => /^(ovat|olivat)$/.test(x.word || "")) ? "fáhcat" : "fáhcaid") : /^(ovat|olivat)$/.test(tokens[ti + 1]?.word || "") ? `${P[m[1]]} fáhcat` : `${P[m[1]]} ${tokens[ti + 1]?.word === "on" ? "fáhcca" : "fáhcaid"}`); }
  if (/^ilma(sta|ista)$/.test(t.word || "") && /^(lounas|ruoka|olut|viini|kahvi|kyyti|lippu|keitto|kakku|pizza)$/.test(tokens[ti + 1]?.pick?.base || "")) return form(t, "nuvttá");
  if (t.word === "pöytään" && tokens.slice(0, ti).some((x) => /^(istu|istukaa|istuudu|istuutukaa|istutaan|käy|käykää)$/.test(x.word || ""))) return form(t, "beavdái");
  // Seitsemästoista sarja (28.12.): kymmenvuotias, ihminen kunnossa, sovituskoppi
  { const m = /^(yksi|kaksi|kolmi|kolme|neli|neljä|viisi|kuusi|seitsen|seitsemän|kahdeksan|yhdeksän|kymmen|kymmenen)vuotias$/.exec(t.word || ""); if (m) return form(t, `${{ yksi: "ovtta", kaksi: "guovtte", kolmi: "golmma", kolme: "golmma", neli: "njealje", "neljä": "njealje", viisi: "viđa", kuusi: "guđa", seitsen: "čieža", "seitsemän": "čieža", kahdeksan: "gávcci", "yhdeksän": "ovcci", kymmen: "logi", kymmenen: "logi" }[m[1]]}jahkásaš`); }
  { const m = /^(?:(yksi|kaksi|kolme|neljä|viisi|kuusi|seitsemän|kahdeksan|yhdeksän)(toista|kymmentä))vuotias$/.exec(t.word || ""); if (m && !tokens.slice(ti + 1).some((x) => !x.punct)) return form(t, `${{ yksi: "okta", kaksi: "guokte", kolme: "golbma", "neljä": "njeallje", viisi: "vihtta", kuusi: "guhtta", "seitsemän": "čieža", kahdeksan: "gávcci", "yhdeksän": "ovcci" }[m[1]]}${m[2] === "toista" ? "nuppelot" : "logi"} jagi boaris`); }
  { const P = { olen: "birgen", olet: "birget", olemme: "birget", olette: "birgebehtet", oletko: "birget", oletteko: "birgebehtet" }, H = /^(hän|he|äiti|isä|lapset|äitisi|isäsi|lapsi|poika|tyttö|vauva)$/, near = tokens.slice(0, ti).filter((x) => !x.punct), prev = near[near.length - 1], nx = tokens[ti + 1], nx2 = tokens[ti + 2];
    if (t.word === "kunnossa" && near.some((x) => x.fix?.birge)) return form(t, "bures");
    if (t.word === "ole" && nx?.word === "kunnossa" && /^(en|et|emme|ette)$/.test(prev?.word || "")) { form(t, "birge"); if (t.fix) t.fix.birge = true; return; }
    if (/^(olen|olet|olemme|olette|oletko|oletteko|on|ovat|onko|ovatko)$/.test(t.word || "") && (nx?.word === "kunnossa" || nx2?.word === "kunnossa" && (/^(sinä|sä|te)$/.test(nx?.word || "") || /ko$/.test(t.word) && H.test(nx?.word || "")))) { const f = P[t.word] || (H.test(prev?.word || "") || H.test(nx?.word || "") ? (/^ovat/.test(t.word) || prev?.word === "he" || nx?.word === "he" ? "birgejit" : "birge") : ""); if (f) { form(t, f); if (t.fix) t.fix.birge = true; return; } } }
  if (/^sovitusko(ppi|pit|pissa|pin)$/.test(t.word || "")) return form(t, { sovituskoppi: "geahččaleapmilatnja", sovituskopit: "geahččaleapmilanjat", sovituskopissa: "geahččaleapmilanjas", sovituskopin: "geahččaleapmilanja" }[t.word]);
  // Kuudestoista sarja ja lauseparit (28.12.)
  if (t.word === "hyvää" && tokens[ti + 1]?.word === "huomenta") return form(t, "buorre");
  if (t.word === "anna" && ti && /^(huomenta|hei|moi|terve|kiitos)$/.test(tokens.slice(0, ti).filter((x) => !x.punct).pop()?.word || "") && !tokens.slice(ti + 1).some((x) => !x.punct)) return form(t, "Anna");
  if (t.word === "huomenta" && (!pw || pw === "hyvää")) return form(t, pw ? "iđit" : "Buorre iđit");
  if (/^(oikea|vasen)$/.test(t.pick?.base || "") && /^(silmä|käsi|jalka|korva|jalkaterä|polvi|olkapää|käsivarsi|kylki|poski|peukalo|sierain|ranne|nilkka)$/.test(tokens[ti + 1]?.pick?.base || "")) return form(t, t.pick.base === "oikea" ? "olgeš" : "gurut");
  if (t.word === "lopussa" && /^(on|ovat|oli|olivat)$/.test(pw)) return form(t, "nohkan");
  if (t.word === "mitä" && tokens[ti + 1]?.pick?.pos === "N" && tokens[ti + 1].pick.cell === "Sg+Par" && tokens[ti + 2]?.pick?.pos === "V" && !/^(asia|kuuluu)$/.test(tokens[ti + 1].pick.base) && !/^(kuuluu|on|oli)$/.test(tokens[ti + 2].word || "")) return form(t, "makkár");
  if (/^lauma[an]$/.test(t.word || "") && tokens.some((x) => /^(koira|poro|paimen|poromies|poronhoitaja|vahtia|paimentaa)$/.test(x.pick?.base || ""))) lauseUse(t, "eallu", "N");
  if (/^(näyttää|näytän|näytät|näyttävät|näytti)$/.test(t.word || "") && tokens[ti + 1]?.pick && /^(äiti|isä|veli|sisko|mummo|vaari|täti|setä|eno|isoäiti|isoisä|poika|tytär|serkku)$/.test(tokens[ti + 1].pick.base) && /^Sg\+Abl$/.test(tokens[ti + 1].pick.cell)) { lauseUse(t, "sulastahttit", "V"); tokens[ti + 1].pick = { ...tokens[ti + 1].pick, cell: "Sg+Gen" }; tokens[ti + 1].forceTag = "Sg+Acc"; }
  if (t.pick?.base === "emä" && t.pick.pos === "N") lauseUse(t, "eadni", "N");
  if (t.word === "turvassa") return form(t, tokens.some((x) => /^(ovat|olemme|olette|olivat|olimme|olitte)$/.test(x.word || "")) ? "oadjebasat" : "oadjebas");
  if (t.word === "voiko") { const v = tokens.slice(ti + 1).find((x) => x.analyses?.some((a) => a.pos === "V" && a.cell === "Inf")), a = v?.analyses.find((x) => x.pos === "V" && x.cell === "Inf"); if (a) { if (v.pick?.cell !== "Inf") v.pick = a; return form(t, "sáhttá"); } }
  if (t.word === "luota" && /^(en|et|ei|emme|ette|eivät|älä|älkää|koskaan|enää)$/.test(pw)) return form(t, "luohte");
  if (t.word === "ketään" && !tokens.some((x) => /^(en|et|ei|emme|ette|eivät|enkä|eikä)$/.test(x.word || ""))) return form(t, "geange");
  { const N = { __proto__: null, kahdeksi: "guovtti", kolmeksi: "golmma", neljäksi: "njealji", viideksi: "viđa", kuudeksi: "guđa", seitsemäksi: "čieža", kahdeksaksi: "gávcci", yhdeksäksi: "ovcci", kymmeneksi: "logi", yhdeksi: "ovtta" }, U = { __proto__: null, yöksi: "idjii", viikoksi: "vahkkui", päiväksi: "beaivái", kuukaudeksi: "mánnui", vuodeksi: "jahkái", tunniksi: "diibmui" };
    if (N[t.word] && U[nw]) return form(t, N[t.word]); if (U[t.word] && N[pw]) return form(t, U[t.word]); }
  // Viidestoista sarja (28.12.)
  if (t.word === "väärässä" && !(tokens[ti + 1]?.pick?.pos === "N")) return form(t, "boastut");
  if (t.word === "raskaana") return form(t, "áhpeheapmin");
  if (t.word === "tallissa" && tokens.some((x) => /^(auto|traktori|moottoripyörä|mopo|mönkijä|moottorikelkka|kelkka|pyörä|polkupyörä|bussi|kuorma-auto)$/.test(x.pick?.base || ""))) return form(t, "garášas");
  if (t.word === "rikki" && ti >= 2 && ti <= 3 && /^(on|ovat|oli|olivat)$/.test(pw) && /^(sukka|housu|housut|paita|kenkä|takki|hansikas|käsine|lapanen|rukkanen|hame|mekko|pusero|villapaita|saapas|sukkahousut|farkut|hattu|pipo|laukku|reppu|pussi|teltta|verkko)$/.test(tokens[ti - 2]?.pick?.base || "") && /^(Sg|Pl)\+Nom$/.test(tokens[ti - 2].pick.cell)) {
    const o = tokens[ti - 2]; o.pick = { ...o.pick, cell: o.pick.cell.replace("Nom", "Ine") }; form(tokens[ti - 1], /^ol/.test(pw) ? "lei" : "lea"); return form(t, "ráigi"); }
  if (t.word === "matkaan" && /^(onnea|menestystä)$/.test(pw)) { form(tokens[ti - 1], "lihkku"); return form(t, "mátkái"); }
  if (t.word === "sisaruksia" && tokens.some((x) => /^(onko|on|eikö|ei|oliko)$/.test(x.word || ""))) { const o = tokens.find((x) => /^(onko|on|oliko)$/.test(x.word || "")); if (o) form(o, { onko: "leat", on: "leat", oliko: "ledje" }[o.word]); return form(t, "oarbinaččat"); }
  if (t.pick?.base === "tavata" && t.pick.pos === "V" && tokens.some((x, i) => x !== t && !/^(kanssa|päästä|kuluttua|jälkeen|aikana|luona|välein|ennen)$/.test(tokens[i + 1]?.word || "") && !tokens.slice(Math.min(i, ti), Math.max(i, ti)).some((y) => y.punct === ",") && !/^(me|te|he|ne|nämä)$/.test(x.word || "") && !tokens.slice(ti + 1, ti + 3).some((y) => y.pick?.cell === "Inf") && (/^(N|Pron)$/.test(x.pick?.pos || "") && /^(Sg\+Gen|Sg\+Par|Pl\+Par|Pl\+Nom|Sg\+Acc|Pl\+Acc)$/.test(x.pick?.cell || "") && !/^(kello|viikko|vuosi|päivä|kerta|kesä|talvi|mikä|joka)$/.test(x.pick.base) || /^(minut|sinut|hänet|meidät|teidät|heidät)$/.test(x.word || "") || i > ti && x.nameBase && !/(ssa|ssä|lla|llä|sta|stä)$/.test(x.word)))) lauseUse(t, "deaivat", "V");
  // Neljästoista sarja (28.12.)
  if (t.word === "loppu" && ti > 1 && !(tokens[ti + 1] && tokens[ti + 1].word) && !/^(tien|kadun|päivän|vuoden|kuun|viikon|kesän|talven|kirjan|elokuvan|sodan|tarinan|sen|tämän|alku|hyvä|onnellinen|surullinen)$/.test(pw) && tokens.some((x) => /^(on|oli|ovat|olivat|ole|ollut)$/.test(x.word || "")) && (/^(on|olen|melkein|täysin|pian|kokonaan)$/.test(pw) || !/n$/.test(pw))) return form(t, "nohkan");
  if (t.word === "takaisin" && tokens.some((x) => /^(antaa|saada|ottaa|maksaa|ostaa|lähettää|haluta|palauttaa|viedä|tuoda|soittaa|vaihtaa|pyytää|tarvita|tulla|palata)$/.test(x.pick?.base || "")) && !/^kotiin$/.test(nw)) return form(t, "ruovttoluotta");
  if (t.pick?.base === "vika" && t.pick.pos === "N" && /^Sg\+Nom$/.test(t.pick.cell) && !tokens.some((x) => /\+(Ine|Ade)$/.test(x.pick?.cell || "")) && (/^vika(ni|si|mme|nne|nsa)$/.test(t.word) || /^(minun|sinun|hänen|meidän|teidän|heidän|kenen)$/.test(pw))) return lauseUse(t, "sivva", "N");
  if (t.word === "kylään" && ti > 0 && tokens.slice(0, ti).some((x) => x.pick?.base === "tulla" && x.pick.pos === "V") && (tokens[ti - 1]?.pick?.base === "tulla" || /^(meille|teille|minulle|sinulle|heille|hänelle|huomenna|tänään|illalla)$/.test(pw))) return form(t, "guossái");
  if (t.pick?.base === "joukkue" && t.pick.pos === "N") lauseUse(t, "joavku", "N");
  if (t.word === "juo" && ti === 0 && /^(paljon|enemmän|lisää|vähemmän|runsaasti|tarpeeksi|ainakin|vain|heti|nyt|tämä|se)$/.test(nw)) return form(t, "juga");
  if (/^(aamiaiseksi|aamupalaksi|lounaaksi|päivälliseksi|illalliseksi)$/.test(t.word || "") && tokens.some((x) => /^(on|oli|olisi)$/.test(x.word || "")) && tokens[0]?.word === "mitä") { form(tokens[0], "Mii"); return form(t, /^aam/.test(t.word) ? "iđitborramuššan" : /^ill/.test(t.word) ? "eahketborramuššan" : "gaskabeaiborramuššan"); }
  if (/^(aamiaiseksi|aamupalaksi)$/.test(t.word || "")) return form(t, "iđitborramuššii");
  if (/^(lounaaksi|päivälliseksi)$/.test(t.word || "")) return form(t, "gaskabeaiborramuššii");
  if (/^(illalliseksi|iltaruoaksi|iltaruuaksi)$/.test(t.word || "")) return form(t, "eahketborramuššii");
  if (t.word === "puhelin" && t.pick?.pos === "V" && /^(laita|pane|ota|sulje|avaa|anna|sammuta|lataa)$/.test(pw)) { form(tokens[ti - 1], { laita: "bija", pane: "bija", ota: "váldde", sulje: "gidde", avaa: "raba", anna: "atte", sammuta: "jáddat", lataa: "láde" }[pw]); return form(t, "telefovnna"); }
  if (t.word === "pyörällä") return form(t, "sihkkeliin");
  if (/^(poro)?erotus$/.test(t.word || "") && ti === 0 && tokens.some((x) => /^(syksy|talve|talvi|kevää|poro|aida|aita|marraskuu|lokakuu|joulukuu|tammikuu)/.test(x.word || ""))) return form(t, "rátkka");
  if (/^joi(kaan|kaat|kaa|kaamme|kaatte|kaavat|kasin|kasit|kasi|kasimme|kasitte|kasivat|ata|kata)$/.test(t.word || "") && typeof nblV === "function") { const e = t.word.slice(3), k = /^(kaan|kasin)$/.test(e) ? 0 : /^(kaat|kasit)$/.test(e) ? 1 : /^(kaa|kasi)$/.test(e) ? 2 : /mme$/.test(e) ? 3 : /tte$/.test(e) ? 4 : 5; t.clitic = null; return form(t, /ata$/.test(e) ? "juoigat" : nblV("juoigat", k, /^kasi/.test(e))); }
  if (t.pick?.base === "reputtaa" && t.pick.pos === "V") { lauseUse(t, "eahpelihkostuvvat", "V"); if (/^(kokeen|tentin|testin)$/.test(nw)) form(tokens[ti + 1], nw === "kokeen" ? "geahččaleamis" : nw === "tentin" ? "eksámenis" : "teasttas"); }
  // Sieniä kasvaa metsässä = Guobbarat šaddet: monikon partitiivi subjektina
  if (ti === 0 && t.pick?.pos === "N" && t.pick.cell === "Pl+Par" && tokens[1]?.pick?.pos === "V" && /^(Prs|Prt)\+Sg3$/.test(tokens[1].pick.cell) && /^(kasvaa|lentää|juosta|asua|kuolla|syntyä|elää|uida|kulkea|kävellä|laiduntaa|nukkua|istua|seistä|pudota)$/.test(tokens[1].pick.base) && !tokens.some((x) => x.pick?.cell === "Sg+Nom" && x.pick.pos === "N")) { t.pick = { ...t.pick, cell: "Pl+Nom" }; tokens[1].pick = { ...tokens[1].pick, cell: tokens[1].pick.cell.replace("Sg3", "Pl3") }; return false; }
  // Kolmastoista sarja ja kyltit (28.12.)
  if (t.word === "kielletty" || t.word === "kiellettyä" && /^(on|oli)$/.test(pw)) { if (nw === "polttaa") { const q = tokens[ti + 1]; q.pick = { base: "polttaa", pos: "Adv", cell: "" }; form(q, "borgguhit"); } const p0 = tokens[ti - 1]; if (p0?.word === "pääsy") form(p0, "sisabeassan"); return form(t, "gildojuvvon"); }
  if (t.word === "suljettu") return form(t, "giddejuvvon");
  if (t.word === "vuoksi" && ti > 0) return form(t, pw === "esimerkin" ? "dihtii" : "dihte");
  if (/^(minua|sinua|häntä)$/.test(t.word || "") && ti === 0 && nw === "sattuu" && !tokens.slice(2).some((x) => x.word)) { form(tokens[1], "lea bávččas"); return form(t, { minua: "mus", sinua: "dus", "häntä": "sus" }[t.word]); }
  if (t.word === "uloskäynti") return form(t, "olgouksa");
  if (/^hätä(uloskäynti|poistumistie)$/.test(t.word || "")) return form(t, "heahteuksa");
  if (t.word === "ma-pe") return form(t, "má-be");
  if (/^(mihin|minne)$/.test(t.word || "") && ti === 0 && tokens.some((x) => /^(sattuu|koskee)$/.test(x.word || "")) && tokens.every((x) => !x.word || /^(mihin|minne|sinua|sinuun|kohtaan|sattuu|koskee|nyt)$/.test(x.word))) { tokens.forEach((x) => { if (x.word && x !== t && x.word !== "nyt") form(x, x.word === "sattuu" || x.word === "koskee" ? "dus lea bávččas" : ""); }); return form(t, "Gos"); }
  if (t.word === "sitä" && ti === 0 && nw === "sattuu" && !tokens.slice(2).some((x) => x.word)) { t.pick = { base: "se", pos: "Pron", cell: "Sg+Nom" }; form(t, "nu"); return true; }
  if (t.word === "mitä" && ti === 0 && tokens[1]?.pick?.pos === "N" && tokens[1].pick.cell === "Pl+Par") return form(t, "makkár");
  if (t.pick?.base === "viesti" && t.pick.pos === "N" && tokens.some((x) => /^(jättää|lähettää|saada|lukea)$/.test(x.pick?.base || ""))) return lauseUse(t, "diehtu", "N");
  if (t.word === "lupaan" && t.pick?.base === "luvata") return form(t, "lohpidan");
  if (t.word === "vaalit") { const v = tokens[ti + 1]; if (v?.pick && /^Pss\+/.test(v.pick.cell || "")) v.passPers = "Pl3"; return form(t, "válggat"); }
  if (t.pick?.pos === "N" && t.pick.cell === "Pl+Nom" && /^Pss\+/.test(tokens[ti + 1]?.pick?.cell || "") && !tokens.some((x) => x.neg || x.passPers)) tokens[ti + 1].passPers = "Pl3";
  if (t.word === "voissa") return form(t, "vuojas");
  if (t.word === "paloiksi") return form(t, "bihtáide");
  if (/^(viipaleiksi|siivuiksi)$/.test(t.word || "")) return form(t, "vajahasaide");
  if (t.word === "paranetko") return form(t, "buorránatgo");
  if (/^(yltyä|voimistua)$/.test(t.pick?.base || "") && t.pick.pos === "V" && tokens.some((x) => /^(tuuli|myrsky|sade|pakkanen)$/.test(x.pick?.base || "")) && lauseUse(t, "lassánit", "V")) return true;
  // muuttaa jonnekin = fárret (ei rievdadit)
  if (t.pick?.base === "muuttaa" && t.pick.pos === "V" && tokens.slice(ti + 1).some((x) => /^(etelään|pohjoiseen|itään|länteen|lämpimään|ulkomaille|maalle|kotiin|pois|takaisin|yhteen)$/.test(x.word || "")) && lauseUse(t, "fárret", "V")) return true;
  // Kaikki tietävät = Buohkat dihtet (tekstit 103 / 0); kaikki on = buot lea
  if (t.word === "kaikki" && (tokens[ti + 1]?.pick?.pos === "V" && /Pl3$/.test(tokens[ti + 1].pick.cell || "") || nw === "muut" && /Pl3$/.test(tokens[ti + 2]?.pick?.cell || "")) && !/^(ne|nämä|nuo|sen|tämän|me|te|minun|sinun)$/.test(pw)) return form(t, "buohkat");
  // nopeampi kuin = jođáneabbo go, pienempi kuin = unnit go
  if (t.word === "nopeampi") return form(t, "jođáneabbo");
  if (t.word === "nopeammin") return form(t, "jođáneappot");
  if (t.word === "pienempi") return form(t, "unnit");
  // kalastaa lohta = bivdit luosa (tekstit 196 / 2)
  if (t.pick?.base === "kalastaa" && t.pick.pos === "V" && tokens.slice(ti + 1).some((x) => x.pick?.pos === "N" && /Par$/.test(x.pick.cell || "")) && lauseUse(t, "bivdit", "V")) return true;
  // Katso tyttöjä = Geahča nieiddaid (gea on huudahdus: Kato!)
  if (/^katso(kaa)?$/.test(t.word || "") && tokens[ti + 1] && !tokens[ti + 1].punct && !/^(että|kun|nyt|vaan|vain)$/.test(nw)) { const iv = t.analyses?.find((x) => x.base === "katsoa" && /^Imprt\+/.test(x.cell || "")); if (iv) { t.pick = iv; if (lauseUse(t, "geahččat", "V")) return true; } }
  // jotain syötävää = juoidá borrat; jotain kohteena = juoidá (565 / 94)
  if (/^(syötävää|juotavaa)$/.test(t.word || "") && /^jota(in|kin)$/.test(pw)) { form(tokens[ti - 1], "juoidá"); return form(t, t.word === "syötävää" ? "borrat" : "juhkat"); }
  if (/^jota(in|kin)$/.test(t.word || "") && !t.fix && tokens.slice(0, ti).some((x) => x.pick?.pos === "V" && !/^(olla|tapahtua|puuttua|tulla|löytyä|jäädä|kuulua|sattua)$/.test(x.pick.base || "")) && (!tokens[ti + 1] || tokens[ti + 1].punct || /^(minulle|sinulle|hänelle|meille|teille|heille|uutta)$/.test(nw))) return form(t, "juoidá");
  // Pariisissa = Parisas (ei "sinun pariin")
  if (/^Pariisi(n|ssa|sta|in|a)?$/.test(t.raw || "")) return form(t, wordMap({ Pariisi: "Paris", Pariisin: "Parisa", Pariisissa: "Parisas", Pariisista: "Parisas", Pariisiin: "Parisii", Pariisia: "Parisa" })[t.raw]);
  if (/^(yllätys|yllätyksen)$/.test(t.word || "")) return form(t, t.word === "yllätys" && !tokens.some((x) => /^(järjestää|valmistella|suunnitella|saada)$/.test(x.pick?.base || "")) ? "heammástus" : "heammástusa");
  if (t.word === "tarkoitukseni" && tokens.slice(0, ti).some((x) => x.pick?.base === "olla")) return form(t, "mu áigumuš");
  if (t.word === "kävi" && pw === "mitä" && ti === 1 && (!tokens[2] || tokens[2].punct)) { form(tokens[0], "Mii"); return form(t, "dáhpáhuvai"); }
  // minua hävettää = heahpanan; pelästyä = suorganit; tuli iloiseksi = šattai ilolaš; kyllästynyt tähän = dolkan dása
  if (/^hävett(ää|i)$/.test(t.word || "") && /^(minua|sinua|häntä|meitä|teitä|heitä)$/.test(pw)) { const k = ["minua", "sinua", "häntä", "meitä", "teitä", "heitä"].indexOf(pw); form(tokens[ti - 1], ["mun", "don", "son", "mii", "dii", "sii"][k]); return form(t, "heahpan" + (t.word === "hävetti" ? ["in", "it", "ii", "eimmet", "eiddet", "edje"] : ["an", "at", "a", "it", "ehpet", "it"])[k]); }
  if (t.pick?.base === "pelästyä" && t.pick.pos === "V" && lauseUse(t, "suorganit", "V")) return true;
  if (t.pick?.base === "tulla" && t.pick.pos === "V" && /ksi$/.test(nw) && tokens[ti + 1].analyses?.some((x) => x.pos === "A" && /^(Sg|Pl)\+Tra$/.test(x.cell || "")) && lauseUse(t, "šaddat", "V")) return true;
  if (t.word === "kyllästynyt" && t.pick) return form(t, "dolkan");
  // Tee tuli = Daga dola; pöytä neljälle = njealji olbmui; viikon päästä = vahku geahčen; risteyksessä = luoddaearus
  if (/^(tuli|tulet|tulen|nuotio|nuotion)$/.test(t.word || "") && ti === 1 && /^(tee|tehkää)$/.test(pw)) { form(tokens[0], pw === "tee" ? "Daga" : "Dahket"); if (/^nuotioon$/.test(nw)) form(tokens[2], "dollasadjái"); return form(t, "dola"); }
  const FOLK = wordMap({ kahdelle: "guovtti", kolmelle: "golmma", neljälle: "njealji", viidelle: "viđa", kuudelle: "guđa", seitsemälle: "čieža", kahdeksalle: "gávcci", yhdeksälle: "ovcci", kymmenelle: "logi" })[t.word];
  if (FOLK && /^(pöy|huone|hytti|hytin|mök|lip|ruoka|ruua)/.test(pw)) { if (/^(hengelle|ihmiselle|henkilölle)$/.test(nw)) form(tokens[ti + 1], ""); return form(t, FOLK + " olbmui"); }
  // kahdelle lapselle = guovtti mánnái: lukusana genetiivissä illatiivin edellä (tekstit 286 / 1)
  const ILLN = wordMap({ kahdelle: "guovtti", kahteen: "guovtti", kolmelle: "golmma", kolmeen: "golmma", neljälle: "njealji", neljään: "njealji", viidelle: "viđa", viiteen: "viđa", kuudelle: "guđa", kuuteen: "guđa", seitsemälle: "čieža", seitsemään: "čieža", kahdeksalle: "gávcci", kahdeksaan: "gávcci", yhdeksälle: "ovcci", yhdeksään: "ovcci", kymmenelle: "logi", kymmeneen: "logi" })[t.word];
  if (ILLN && !/^(kello|viiva)$/.test(pw) && tokens[ti + 1]?.pick?.pos === "N" && /^Sg\+(All|Ill)$/.test(tokens[ti + 1].pick.cell || "") && !t.punct) return form(t, ILLN);
  const GENN = wordMap({ kahden: "guovtti", kolmen: "golmma", neljän: "njealji", viiden: "viđa", kuuden: "guđa" })[t.word];
  if (GENN && !t.punct && /^Sg\+Gen$/.test(tokens[ti + 1]?.pick?.cell || "") && (tokens[ti + 2]?.post || /^(päästä|jälkeen|ajan|isä|äiti|lapsen)$/.test(tokens[ti + 2]?.word || "")) && !tokens[ti + 2]?.withPost) return form(t, GENN);
  if (t.word === "viikon" && nw === "päästä") return form(t, "vahku");
  if (/^(risteyksessä|tienristeyksessä|tienhaarassa)$/.test(t.word || "")) return form(t, "luoddaearus");
  if (/^(ambulanssi|ambulanssin)$/.test(t.word || "") && tokens.some((x) => x.pick?.base === "soittaa" && x.pick.pos === "V")) return form(t, "ambulánsii");
  // Hän palaa viikon päästä = máhccá (palata), ei buollá (palaa tulessa)
  if (t.word === "palaa" && t.pick?.base === "palaa" && tokens.slice(ti + 1).some((x) => /^(päästä|takaisin|kotiin|töihin|kouluun|pian|huomenna|ylihuomenna|illalla|myöhemmin|matkalta|lomalta|sieltä)$/.test(x.word || ""))) { const pa = t.analyses?.find((x) => x.base === "palata" && x.cell === "Prs+Sg3"); if (pa) { t.pick = pa; if (lauseUse(t, "máhccat", "V")) return true; } }
  // osaa lukea ja kirjoittaa = lohkat ja čállit: ja-sanan jälkeen sama muoto (kirjoittaa on myös yksikön 3. persoona)
  if (t.pick?.pos === "V" && t.pick.cell === "Prs+Sg3" && /^(ja|tai|sekä|eikä)$/.test(pw)) {
    const iv = t.analyses?.find((x) => x.pos === "V" && x.base === t.pick.base && x.cell === "Inf"), pv = tokens.slice(0, ti - 1).reverse().find((x) => x.pick?.pos === "V");
    if (iv && pv?.pick.cell === "Inf" && !tokens.slice(tokens.indexOf(pv), ti).some((x) => x.punct)) t.pick = iv;
  }
  // Toista tämä = Gearddut dán; toista kertaa ennallaan
  if (t.word === "toista" && ti === 0 && t.pick?.base !== "toistaa") {
    const iv = t.analyses?.find((x) => x.base === "toistaa" && /^Imprt\+Sg2/.test(x.cell || "")), n1 = tokens[1];
    if (iv && (!n1 || n1.punct || /^(tämä|se|tuo|nämä|ne|vielä|uudelleen|perässäni|minun|sana|lause|lausetta|sanaa|numero|kysymys)$/.test(n1.word || ""))) t.pick = iv;
  }
  if (t.pick?.base === "toistaa" && t.pick.pos === "V" && lauseUse(t, "geardduhit", "V")) return true;
  // jäi lumeen (kiinni) = darvánii muohttagii; on jumissa = lea darvánan
  if (/^(jumissa|juuttunut|juuttuneet)$/.test(t.word || "") && tokens.slice(0, ti).some((x) => x.pick?.base === "olla")) return form(t, "darvánan");
  if (t.pick?.pos === "V" && /^(jäädä|juuttua|jumittua)$/.test(t.pick.base || "")) {
    const pl = tokens.find((x) => /^(lumeen|mutaan|suohon|jäähän|hankeen|hiekkaan|jumiin|loukkuun)$/.test(x.word || ""));
    if (pl && lauseUse(t, "darvánit", "V")) {
      const g = wordMap({ lumeen: "muohttagii", hankeen: "muohttagii", jumiin: "", loukkuun: "" })[pl.word]; if (g !== undefined) form(pl, g);
      const k = tokens.find((x) => x.word === "kiinni"); if (k) form(k, "");
      return true;
    }
  }
  // soittaa + henkilö, paikka tai palvelu = riŋget (Soittakaa poliisille, kotiin, ambulanssi); soitin tai musiikki = čuojahit
  if (t.pick?.base === "soittaa" && t.pick.pos === "V" && !(t.word === "soitetaan" && ti === 0) && tokens.some((x) => x !== t && (/All$/.test(x.pick?.cell || "") && x.pick.pos !== "A" || /^(kotiin|kouluun|töihin|toimistoon|sairaalaan|ambulanssi|ambulanssin|lääkäri|lääkärin|poliisi|poliisin|palokunta|palokunnan|taksi|taksin|apua|numeroon|hätänumeroon)$/.test(x.word || "")))
    && !tokens.some((x) => x !== t && x.pick?.pos === "N" && /Par$/.test(x.pick.cell || "") && x.word !== "apua") && lauseUse(t, "riŋget", "V")) return true;
  // vaaleissa, vaaleista = válggain (ei vaalea); perillä = ollen; jää, köysi ei kestä = ii guotte; teltta vuotaa = suođđá
  if (/^vaalei(ssa|sta|hin)$/.test(t.word || "") && (!tokens[ti + 1] || tokens[ti + 1].punct || tokens[ti + 1].pick?.pos !== "N" && !/^vaale/.test(nw))) return form(t, /hin$/.test(t.word) ? "válggaide" : "válggain");
  if (t.word === "perillä" && !/(sta|stä|ista|istä)$/.test(pw) && tokens.some((x) => x.pick?.base === "olla" || /^(ole|olla|olleet|ollut)$/.test(x.word || ""))) return form(t, "ollen");
  if (t.word === "kaukana" && !/(sta|stä|lta|ltä)$/.test(nw)) return form(t, "guhkkin");
  const sbj = () => tokens.slice(0, ti).some((x) => x.pick?.pos === "N" && /Nom$/.test(x.pick.cell || "") && !x.punct) ? tokens.slice(0, ti).map((x) => x.pick?.base || "") : [tokens[ti + 1]?.pick?.base || ""];
  if (t.pick?.base === "kestää" && t.pick.pos === "V" && sbj().some((x) => /^(jää|köysi|silta|naru|laituri|oksa|lauta|tikkaat|hihna|kevätjää)$/.test(x)) && !tokens.some((x) => /^(kauan|kauemmin|pitkään|ikuisesti|vuosia|vuoden|vuotta|päivää|viikkoa|kuukautta|tuntia|tunnin|kevääseen|vuosikausia)$/.test(x.word || ""))) return lauseUse(t, "guoddit", "V");
  if (t.pick?.base === "vuotaa" && t.pick.pos === "V" && sbj().some((x) => /^(teltta|katto|vene|saapas|kenkä|ämpäri|kumisaapas|reppu)$/.test(x))) return lauseUse(t, "suođđat", "V");
  // idästä = nuorttil; Olen pohjoisesta = davvin eret
  const abl = wordMap({ pohjoisesta: ["davil", "davvin eret"], etelästä: ["máttil", "máddin eret"], idästä: ["nuorttil", "nuortan eret"], lännestä: ["oarjjil", "oarjin eret"] })[t.word];
  if (abl) return form(t, abl[/^(olen|olet|on|olemme|olette|ovat|oli|olin|olit|olivat|ole|ollut|olla|oletko|onko|ovatko|olitko|oliko|olemmeko|oletteko)$/.test(tokens[ti - 1]?.word || "") && !/^tuul/.test(tokens[ti - 2]?.word || "") ? 1 : 0]);
  // Aita täytyy korjata, Lapset on haettava = Áiddi ferte divvut, Mánáid ferte viežžat: nominatiivi on objekti (dan ferte dahkat)
  const mst = wordMap({ täytyy: ["fertet", "ferte"], täytyi: ["fertet", "fertii"], pitää: ["galgat", "galgá"], piti: ["galgat", "galggai"], pitäisi: ["galgat", "galggašii"] })[t.word];
  if (mst && ti > 0 && t.pick?.pos === "V") {
    const o = tokens[ti - 1], v = tokens[ti + 1], pr = wordMap({ tämä: "dán", se: "dan", nämä: "dáid", ne: "daid" })[o.word];
    let a = ti - 1; while (a > 0 && !tokens[a - 1].punct && !/^(ja|että|jos|kun|koska|mutta)$/.test(tokens[a - 1].word || "")) a--;
    if (v?.pick?.pos === "V" && v.pick.cell === "Inf" && !/^(olla|tulla|mennä|lähteä|päästä|saapua|alkaa|loppua|riittää|kestää|toimia|syntyä|kuolla)$/.test(v.pick.base) && !o.clitic && !tokens[ti + 2]?.pick?.cell?.match(/^(Sg|Pl)\+(Nom|Gen|Acc|Par)$/) && (pr && a === ti - 1 || o.pick?.pos === "N" && /^(Sg|Pl)\+Nom$/.test(o.pick.cell || "") && !o.forceTag && !o.fix && !tokens.slice(a, ti - 1).some((x) => x.pick?.pos === "N"))) {
      if (pr) form(o, a === 0 ? pr.charAt(0).toUpperCase() + pr.slice(1) : pr); else o.forceTag = o.pick.cell.replace("Nom", "Acc");
      if (t.choice?.sme_lemma === mst[0] || lauseUse(t, mst[0], "V")) return form(t, mst[1]);
    }
  }
  // Kirja, jota en ole lukenut = maid in leat lohkan (ei mii)
  if (t.word === "jota" && LAUSE_NEG[nw] && tokens[ti + 2]?.word === "ole" && tokens.slice(ti + 3, ti + 6).some((y) => y.analyses?.some((x) => x.cell === "PrfPrc"))) return form(t, t.choice?.sme_lemma === "gii" ? "gean" : "maid");
  // Mistä (sinä) pidät? = Masa don liikot
  if (t.word === "mistä" && ti === 0 && tokens.length < 6 && tokens.slice(1, 3).some((x) => /^pi(dät|tää|dätte|tävät)$/.test(x.word || ""))) return form(t, "Masa");
  if (t.pick?.base === "pitää" && t.pick.pos === "V" && tokens[0]?.word === "mistä" && ti < 3 && /\?/.test(tokens[ti + 1]?.punct || "")) return lauseUse(t, "liikot", "V");
  if (t.word === "soitetaan" && ti === 0 && /All$/.test(tokens[1]?.pick?.cell || "")) { t.pick = { ...t.pick, cell: "Prs+Pl1" }; t.analyses = [t.pick]; return lauseUse(t, "riŋget", "V"); }
  // Hän mursi jalkansa = Sus doddjui juolgi (ei cuvkii juolggi); vain persoonapronomini tai pudotettu subjekti
  if (/^(murtaa|katkaista|taittaa)$/.test(t.pick?.base || "") && /^Prt/.test(t.pick.cell || "") && !t.neg) {
    const o = tokens[ti + 1], b = o?.pick?.base || "", B = wordMap({ jalka: "juolgi", käsi: "giehta", sormi: "suorbma", nenä: "njunni", käsivarsi: "giehta", varvas: "juolgesuorbma" })[b], s = tokens[ti - 1], P = wordMap({ minä: "mus", sinä: "dus", hän: "sus", me: "mis", te: "dis", he: "sis" });
    const own = wordMap({ mursin: "Mus", mursit: "Dus", katkaisin: "Mus", katkaisit: "Dus", taitoin: "Mus" })[t.word];
    const who = wordMap({ minä: "Sg1", sinä: "Sg2", hän: "3", me: "Pl1", te: "Pl2", he: "3", mursin: "Sg1", katkaisin: "Sg1", taitoin: "Sg1", mursit: "Sg2", katkaisit: "Sg2" })[s ? s.word : t.word];
    if (B && o.px === who && (s ? P[s.word] : own)) { if (s) form(s, ti === 1 ? P[s.word].charAt(0).toUpperCase() + P[s.word].slice(1) : P[s.word]); form(o, B); return form(t, s ? "doddjui" : `${own} doddjui`); }
  }
  if (t.pick?.pos === "N" && /^(vesi|maito|mehu|viini|olut|tee)$/.test(t.pick.base || "") && /Par$/.test(t.pick.cell || "") && tokens[ti - 1]?.word === "lasi") { t.forceTag = "Sg+Gen"; }
  if (t.word === "iltaisin") return form(t, "eahkediid");
  if (t.word === "kaukana" && (/^(täältä|sieltä|tuolta|kotoa)$/.test(nw) || /(sta|stä|lta|ltä)$/.test(nw)) && /^(on|onko|oli|ovat|ole|se|hän|kuinka)$/.test(pw)) return form(t, "guhkkin");
  if (/^(kuinka|miten)$/.test(t.word || "") && /^(usein|kauan|korkealla|korkealle|korkea|pitkä|kaukana|kauas|vanha|suuri|iso|syvä|paljon|paksu|leveä)$/.test(nw)) return form(t, ti ? "man" : "Man");
  if (t.pick?.base === "polttaa" && t.pick.pos === "V" && tokens.some((x) => /^(savuke|tupakka|sikari|piippu|savukkeita|tupakkaa|savuketta)$/.test(x.pick?.base || x.word || "")) || t.pick?.base === "polttaa" && (/^(paljon|liikaa|vähemmän|enemmän|liian|enää|täällä|siellä|sisällä|ulkona|koskaan|ikinä)$/.test(nw) || !nw && t.pick.cell !== "Inf" && !/^(aurinko|valo|kuumuus)$/.test(pw))) return lauseUse(t, "borgguhit", "V");
  // Täällä ei saa polttaa = borgguhit, kun poltettavaa ei mainita
  if (t.pick?.base === "polttaa" && t.pick.pos === "V" && !tokens.some((x) => x !== t && (x.pick?.pos === "N" && (tokens.indexOf(x) > ti && /^(Sg|Pl)\+(Par|Gen|Nom|Acc)$/.test(x.pick.cell || "") || /Par$/.test(x.pick.cell || "")) || /^(aurinko|tuli|valo|mitä|sitä|niitä|sen|ne|sitä|tätä|näitä|tämän|kaikki|hihansa|itsensä)$/.test(x.word || "")))) return lauseUse(t, "borgguhit", "V");
  if (t.pick?.base === "näyttää" && t.pick.pos === "V" && /^(tänään|eilen|nyt|aika|todella|tosi|hyvin|vähän|jo|taas|aina|kovin|niin|erittäin|melko)$/.test(nw) && tokens.slice(ti + 2, ti + 4).some((x) => /Abl$/.test(x.pick?.cell || "") && (x.pick.pos === "A" || x.choice?.pos === "A"))) return lauseUse(t, "orrut", "V");
  if (t.word === "jäässä" && tokens.slice(0, ti).some((x) => x.pick?.base === "olla")) return form(t, "jikŋon");
  // Marjat ovat kypsiä = leat láddan (rávis = aikuinen)
  if (t.pick?.base === "kypsä" && t.pick.pos === "A" && !/Attr/.test(t.pick.cell || "") && tokens.slice(0, ti).some((x) => x.pick?.base === "olla") && tokens.some((x) => /(marja|mustikka|puolukka|hilla|lakka|karpalo|vadelma|omena|hedelmä|banaani|tomaatti|variksenmarja)$/.test(x.pick?.base || ""))) return form(t, "láddan");
  // Sormi vuotaa verta = Suorbma vardá
  if (t.pick?.base === "vuotaa" && nw === "verta") { form(tokens[ti + 1], ""); return lauseUse(t, "vardit", "V"); }
  if (t.pick?.base === "lasi" && t.pick.pos === "N" && !tokens.some((x) => /^(ikkuna|ikkunan|auton|rikki)$/.test(x.pick?.base || x.word || ""))) return lauseUse(t, "lássa", "N");
  if (t.word === "heinä" && t.pick && t.pick.pos !== "N") t.pick = { ...t.pick, base: "heinä", pos: "N", cell: "Sg+Nom" };  // ei pronominin "he" essiivi
  // ammuin, älä ammu = ampua (ei lehmän ammua)
  if (t.pick?.base === "ammua" && t.pick.pos === "V" && !tokens.some((x) => /^(lehmä|vasikka|härkä|sonni|nauta|lehmät|vasikat)$/.test(x.pick?.base || x.word || ""))) return lauseUse(t, "báhčit", "V");
  const b = t.pick?.base, p = t.pick?.pos, has = (rx) => tokens.some((x) => x !== t && (rx.test(x.word || "") || rx.test(x.pick?.base || "")));
  if (p === "N" && LAUSE_COMMON_N[b] && t.word !== "länteen") return lauseUse(t, LAUSE_COMMON_N[b], "N");
  if (b === "lehti" && p === "N" && has(/^(puu|puusta|puussa|puun|puut|puista|puissa|koivu|haapa|oksa|syksy|syksyllä|keväällä|pudota|varista|kellastua|puhjeta|vihreä|keltainen|ruskea|punainen|vihreitä|keltaisia|ruskeita|punaisia)$/)) return lauseUse(t, "lasta", "N");
  if (b === "ilma" && p === "N" && has(/^(hengittää|hengitän|raikas|raikasta|puhdas|puhdasta|kylmä|kylmää|raitis|raitista|saastunut|keuhkot)$/)) return lauseUse(t, "áibmu", "N");
  if (b === "viileä" && p === "A") return lauseUse(t, "čoaskkis", "A");
  if (b === "taimen" && p === "N" && has(/^puro/)) return lauseUse(t, "dápmot", "N");
  if (b === "ampua" && p === "V") return lauseUse(t, "báhčit", "V");
  if (b === "nousta" && p === "V") {
    if (has(/^(seisomaan|seisaalleen)$/)) { return lauseUse(t, "čuožžilit", "V"); }
    if (has(/^(aurinko|kuu|savu|vesi|lämpötila|hinta|hinnat|lentokone|sumu|joki|meri|tulva|ilmapallo)$/)
      || !/(?:Sg|Pl)[12]|Inf/.test(t.pick.cell || "") && tokens.some((x) => x.pick?.pos === "N" && !x.name && /Nom$/.test(x.pick.cell || "")) && !has(/^(hän|he|kuka|kaikki|isä|äiti|lapsi|poika|tyttö|mies|nainen|vauva|koira|ihminen|opettaja|oppilas|vaari|mummo|isoäiti|isoisä|veli|sisko|kuningas|potilas|vieras)$/)) return lauseUse(t, "badjánit", "V");
    if (has(/^(portaita|portaat|mäkeä|mäen|vuorelle|tunturille|ylämäkeä|tunturiin)$/)) return lauseUse(t, "goargŋut", "V");
    if (!has(/^(bussiin|junaan|autoon|veneeseen|kyytiin|portaita|portaat|mäkeä|mäen|vuorelle|tunturille|ylämäkeä|maihin|autosta|bussista|junasta|veneestä)$/)) return lauseUse(t, "lihkkat", "V");
  }
  if (b === "loistaa" && p === "V" && has(/^(kuu|aurinko|tähti|tähdet|lamppu|valo|valot|revontuli|revontulet|kynttilä|kynttilät|silmät|silmäsi|silmänsä|silmäni|ikkunat|ikkuna)$/)) return lauseUse(t, "báitit", "V");
  if (b === "laskea" && p === "V" && has(/^(lämpötila|pakkanen|hinta|hinnat|vesi)$/)) return lauseUse(t, "njiedjat", "V");
  if (b === "hävitä" && p === "V" && has(/^(peli|pelin|pelit|ottelu|ottelun|kilpailu|kilpailun|vaalit|sota|sodan|jalkapallo-ottelu)$/)) return lauseUse(t, "massit", "V");
}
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
const LAUSE_LETS = /^(mennään|lähdetään|syödään|juodaan|katsotaan|tehdään|leikitään|pelataan|lauletaan|tanssitaan|odotetaan|aloitetaan|nukutaan|levätään|kävellään|uidaan|kalastetaan|luetaan|jatketaan|hiihdetään|istutaan|ostetaan|puhutaan|ollaan|tullaan|otetaan|autetaan|unohdetaan|pestään|kysytään|soitetaan|siivotaan|laitetaan|keitetään|paistetaan|avataan|kokeillaan|yritetään|harjoitellaan|opetellaan|kirjoitetaan|piirretään|sovitaan|tavataan|haetaan|viedään|annetaan|kerätään|poimitaan|leivotaan|maistetaan|muistetaan|keskustellaan|sytytetään|kuunnellaan|etsitään)$/;
function lauseLets(tokens) {
  const words = tokens.filter((x) => !x.punct), v = words[0];
  if (!v || words.length > 6 || !LAUSE_LETS.test(v.word) || v.pick?.cell !== "Pss+Prs" || v.fix || v.forceTag || tokens.some((x) => /\?/.test(x.punct || ""))) return;
  if (words.slice(1).some((x) => x.neg || x.pick?.pos === "V" && /^(Prs|Prt|Cond|Pot|Imprt|Pss)\+/.test(x.pick.cell || ""))) return;
  const ob = words.find((x) => x.pick?.pos === "N"); if (ob && ob.pick.cell === "Sg+Nom" && !ob.forceTag) ob.forceTag = "Sg+Acc";  // Otetaan kuva = Váldot gova
  if (ob && ob.pick.cell === "Pl+Nom" && !ob.forceTag) ob.forceTag = "Pl+Acc"; const se = words.find((x) => /^(se|ne)$/.test(x.word)); if (se && !se.fix) se.fix = { form: se.word === "se" ? "dan" : "daid", choice: se.choice || null };
  v.pick = { ...v.pick, cell: "Prs+Pl1" }; v.analyses = [v.pick]; v.forceTag = "Imprt+Pl1";
}
function lauseUsage(tokens) {
  lauseLets(tokens);
  // Lupaan auttaa = Lohpidan veahkehit (lupaan ei ole lupa, auttaa ei ole hän auttaa)
  { const i = tokens.findIndex((x) => x.word === "lupaan"), n = tokens[i + 1]; if (i >= 0 && n?.word && /[aä]$/.test(n.word) && (i === 0 || /^(minä|mä|ja|että)$/.test(tokens[i - 1].word || ""))) { for (const [t, b, c] of [[tokens[i], "luvata", /^Prs\+Sg1$/], [n, null, /^Inf$/]]) { const a = (t.analyses || []).find((x) => x.pos === "V" && c.test(x.cell || "") && (!b || x.base === b)); if (a) t.pick = a; } if (tokens[i].pick?.pos === "V") lauseUse(tokens[i], "lohpidit", "V"); } }
  // täynnä kirjoja = dievva girjjiid, osa kulttuuria = oassi kultuvrras
  tokens.forEach((t, i) => { const q = tokens[i - 1]?.word, q2 = tokens[i - 2]?.word; if (t.pick?.pos === "N" && (/Par$|Acc$|Gen$/.test(t.pick.cell || "") || /[aä]$/.test(t.word || "") && i > 1) && (q === "täynnä" || q2 === "täynnä" && tokens[i - 1].pick?.pos === "A")) { const pl = /^Pl/.test(t.pick.cell || "") || /(ja|jä|ia|iä)$/.test(t.word || ""); t.pick = { ...t.pick, cell: pl ? "Pl+Acc" : "Sg+Acc" }; t.forceTag = pl ? "Pl+Acc" : "Sg+Acc"; } else if (t.pick?.pos === "N" && q === "osa" && /[aä]$/.test(t.word || "") && /^Sg/.test(t.pick.cell || "") && !/(sta|stä|lla|llä|ssa|ssä)$/.test(t.word)) t.forceTag = "Sg+Loc"; });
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
      const plOnly = (x) => x?.pick?.pos === "N" && cellOf(x) === "Sg+Nom" && lauseFinPlOnly(x.pick.base), isPl = /^Pl/.test(cellOf(t)) || plOnly(t);  // housut, häät, sakset
      const nounOk = t.pick.pos === "N" || ((q) => q?.pick?.pos === "N" && (cellOf(q) === cellOf(t) || cellOf(t) === "Pl+Nom" && plOnly(q)))((() => { let j = i + 1; while (tokens[j]?.pick?.pos === "A" && !tokens[j].punct && cellOf(tokens[j]) === cellOf(t) && tokens[j + 1]) j++; return tokens[j]?.pick?.pos === "N" ? tokens[j] : next; })());
      if (v && plain && nounOk && !own && !INTR.includes(v.pick.base) && (vc === "Inf" && (must || isPl) || /^Imprt\+/.test(vc) || (/^(Prs|Prt|Cond)\+(Sg|Pl)[12]$/.test(vc) || /^(Prs|Prt|Cond)\+(Sg|Pl)3$/.test(vc) && /^(hän|he)$/.test(before[vi - 1]?.word || "")) && isPl)) {
        t.pick = { ...t.pick, cell: cellOf(t).replace("Nom", "Gen") };
        t.wasNom = true;
        // Luin norjalaisten hyvät kirjat: genetiivi nominatiivimuotoisen kohteen edellä on omistaja (substantiivi), ei määrite
        for (const x of between) if (!x.wasNom && x.pick?.pos === "A" && /l[aä]is(?:t?en)$/.test(x.word || "")) {
          const n = x.analyses.find((a) => a.pos === "N" && a.cell === cellOf(x)), c = n && lauseCandidates(n.base, "N").filter((y) => y.pos === "N");
          if (c?.length) { x.pick = n; x.candidates = c; x.choice = c.find((y) => /laš$/.test(y.sme_lemma)) || c[0]; }
        }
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
    if (t.word === "koko" && next && !next.punct && (next.pick?.pos === "N" && next.pick.cell !== "Sg+Nom" || next.name) && lauseUse(t, "olles", "A")) fix(t, next.word === "vuoden" && tokens.slice(0, i).some((x) => /^(auki|avoinna)$/.test(x.word || "")) ? "birra" : "olles");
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
    if (t.word === "kaukana" && (!next || next.punct) && prev?.pick?.base === "olla") { t.known = true; fix(t, "guhkkin"); }
    if (t.word === "kaukana" && prev?.word === "kuinka") { t.known = true; fix(t, "guhkkin"); prev.known = true; fix(prev, "man"); }
    if (t.word === "kotona" || t.word === "kotoa") lauseUse(t, "ruovttus", "Adv");  // kotoa = ruovttus (lähdin kotoa = vulgen ruovttus)
    // minusta tulee opettaja = mus šaddá oahpaheaddji; näyttää väsyneeltä = orrut
    if (base === "tulla" && /Sg3$/.test(cellOf(t)) && prev && /(^|\+)Ela$/.test(cellOf(prev)) && (prev.choice?.human || LAUSE_PRONOUN[prev.pick?.base])
      && next?.choice?.human && /Nom$/.test(cellOf(next))) lauseUse(t, "šaddat", "V");
    if (base === "näyttää" && next?.pick && (next.pick.pos === "A" || next.choice?.pos === "A") && /Abl$/.test(cellOf(next))) lauseUse(t, "orrut", "V");
    // näyttää (nyt, paljon) paremmalta = orru (ollu) buorebut
    if (base === "näyttää" && /^(?:(?:nyt|tänään|jo|vielä|tänä|aamuna|paljon|vähän|hieman) )*(?:paremmalta|huonommalta|vanhemmalta|nuoremmalta|väsyneeltä|hyvältä|huonolta|kauniilta)(?: |$)/.test(tokens.slice(i + 1).map((x) => x.word || ".").join(" "))) lauseUse(t, "orrut", "V");
    // rikki = cuovkkas (meni rikki = manai cuovkkas)
    if (t.word === "rikki" && !t.fix) lauseUse(t, "cuovkkas", "Adv");
    // olla oikeassa = leat vuoigadis (hän oli oikeassa = son lei vuoigadis)
    if (t.word === "oikeassa" && next?.pick?.pos !== "N" && before.some((x) => x.pick?.base === "olla")) { if (lauseUse(t, "vuoigadis", "Adv")) fix(t, "vuoigadis"); }
    // Kipeä ruumiinosa = bávččas (jalka kipeä = juolgi bávččas)
    if (base === "kipeä" && /Nom$/.test(cellOf(t)) && next?.pick?.pos === "N" && next.choice && !next.choice.human) lauseUse(t, "bávččas", "A");
    else if (base === "kipeä" && /Nom$/.test(cellOf(t)) && before.some((x) => x.pick?.base === "lihakset" || x.pick?.pos === "N" && x.choice && !x.choice.human && /Nom$/.test(cellOf(x)))) lauseUse(t, "bávččas", "A");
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
    if (t.pick?.base === "lämpöaste" && lauseUse(t, "lieggagráđđa", "N") && t.word === "lämpöastetta") set(t, "lieggagráda");  // viisi astetta lämmintä (kuten varmegrader)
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
    if (t.pick?.base === "nousta" && t.choice?.sme_lemma !== "lihkkat" && tokens.some((x) => /^(kello|aikaisin|varhain|myöhään|aamulla|aamuisin|sängystä|vuoteesta|ylös|puoli)$/.test(x.word || "") || /^(seitsemältä|kuudelta|viideltä|kahdeksalta|yhdeksältä)$/.test(x.word || "")) && !tokens.some((x) => /^(portaita|portaat|bussiin|autoon|junaan|hinta|hinnat|vuorelle|savu|aurinko|kuu|vesi|lämpötila|seisomaan|tunturille)$/.test(x.word || ""))) lauseUse(t, "lihkkat", "V");
    if (t.pick?.base === "päiväkoti") lauseUse(t, "mánáidgárdi", "N");
    if (t.word === "juuri" && !t.fix && tokens[i - 1]?.pick?.pos === "V" && /^Prt/.test(cellOf(tokens[i - 1])) && (!nx || nx.punct)) set(t, "aiddo");
    // …, mutta perheeni asuu = muhto mu bearaš orru
    if (t.px === "Sg1" && /^(mutta|ja|sillä|koska|että|jos|kun)$/.test(tokens[i - 1]?.word || "") && t.pick?.pos === "N" && t.pick.cell === "Sg+Gen" && nx?.pick?.pos === "V" && /Sg3$/.test(cellOf(nx))) t.forceTag = "Sg+Nom";
    // Nainen, joka tulee = Nisu, gii boahtá
    // Lapset ovat pieniä, nuoria = smávvát, nuorat (oli smávvet, báttit)
    if (/^(pieniä|nuoria)$/.test(t.word || "") && !t.fix && tokens.slice(Math.max(0, i - 2), i).some((x) => x.pick?.base === "olla") && (!nx || nx.punct || /^(ja|mutta|vielä|tai)$/.test(nx.word || ""))) set(t, t.word === "nuoria" ? "nuorat" : "smávvát");
    if (t.word === "nainen" && t.pick?.base === "naida") set(t, "nisu");
    if (t.word === "joka" && /^,/.test(tokens[i - 1]?.punct || "") && tokens[i - 2]?.word === "nainen") set(t, "gii");
    if (t.word === "vähintään") { t.px = null; set(t, "unnimusat"); }  // vähintään kerran vuodessa = unnimusat oktii jagis (oli iežas vánis)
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
    // Pidä huolta itsestäsi = Áimmahuša iežat; jäällä = jieŋa alde; ensimmäisenä päivänä = vuosttaš beaivvi (28.12.)
    if (/^pi(dä|täkää)$/.test(t.word || "") && nx?.word === "huolta" && /^itsestä(si|nne)$/.test(tokens[i + 2]?.word || "")) { const pl = t.word !== "pidä"; set(t, pl ? "áimmahuššet" : "áimmahuša"); set(nx, pl ? "iežadet" : "iežat"); set(tokens[i + 2], ""); }
    if (t.word === "jäällä") set(t, "jieŋa alde");
    // Toinen ja kolmas arkilauseiden kierros (28.12.)
    if (i === 0 && t.word === "tee" && /^(se|tämä|ne|nämä)$/.test(nx?.word || "")) { set(t, "daga"); set(nx, wordMap({ se: "dan", tämä: "dán", ne: "daid", nämä: "dáid" })[nx.word]); }  // käsky, ei juoma
    if (i === 0 && t.word === "tuo" && (/^(lisää|minulle|meille|hänelle|heille|tänne)$/.test(nx?.word || ""))) set(t, "buvtte");
    // Lainaa minulle kynä = Luoikka (käsky; lainaa on myös 3. persoona)
    if (i === 0 && t.pick?.pos === "V" && t.pick.cell === "Prs+Sg3" && !t.fix && !t.forceTag && /^(minulle|meille|minua|meitä)$/.test(nx?.word || "") && t.analyses?.some((x) => x.pos === "V" && x.base === t.pick.base && x.cell === "Imprt+Sg2") && !tokens.some((x) => /\?/.test(x.punct || ""))) t.forceTag = "Imprt+Sg2";
    if (/^nopeasti$/.test(t.word || "")) set(t, "jođánit");  // fargga = pian
    if (t.word === "montako") { t.clitic = null; set(t, "galle"); }
    if (i === 0 && t.pick?.pos === "V" && /^Imprt\+(Sg2|Pl2)$/.test(t.pick.cell || "") && !/^(olla|pitää|auttaa)$/.test(t.pick.base) && nx?.pick?.pos === "Pron" && !nx.fix) { const o = wordMap({ se: "dan", tämä: "dán", ne: "daid", nämä: "dáid" })[nx.word]; if (o) set(nx, o); }  // Tuo se minulle = Buvtte dan munnje
    // On hauskaa kalastaa: verbi on perusmuoto, ei 3. persoona
    if (t.pick?.pos === "V" && t.pick.cell === "Prs+Sg3" && !t.forceTag && !t.fix && t.analyses?.some((x) => x.pos === "V" && x.base === t.pick.base && /^Inf/.test(x.cell || "")) && /^(hauskaa|kivaa|mukavaa|ihanaa|vaikeaa|helppoa|tärkeää|hyvä|parasta|turhaa)$/.test(tokens[i - 1]?.word || "") && /^(on|oli|olisi)$/.test(tokens[i - 2]?.word || "")) t.forceTag = "Inf";
    if (t.word === "vialla" && tokens.slice(0, i).some((x) => x.pick?.base === "olla")) set(t, "boastut");
    if (t.word === "sairaana") set(t, /^Pl|(Prs|Prt)\+Pl/.test((tokens.slice(0, i).reverse().find((x) => x.pick?.base === "olla") || {}).pick?.cell || "") ? "buohccit" : "buohcci");
    if (/^(seisomaan|seisaalleen)$/.test(t.word || "") && tokens.some((x) => x.choice?.sme_lemma === "čuožžilit")) set(t, "");  // nousi seisomaan = čuožžilii
    if (/^työkse(si|en|nne|ni)$/.test(t.word || "") && tokens.some((x) => x.pick?.base === "tehdä")) set(t, "");
    if (t.word === "ennen" && nx?.word === "vanhaan") { set(t, "dološ"); set(nx, "áigge"); }
    if (t.word === "kovaa" && (tokens[i - 1]?.pick?.base === "olla" || i === 2 && tokens[0].pick?.base === "olla")) set(t, "garas");
    if (/^(ohutta|paksua)$/.test(t.word || "") && tokens.some((x) => x.word === "jää")) set(t, t.word === "ohutta" ? "asehaš" : "assái");
    // Paksu litteä esine = assái, attribuuttina assás (kirja, vaate, seinä); köysi ja puu ovat gassat (B170-241)
    if (/^paks(u|ut|uja|un|ussa|uista|uissa|usta|uun|uihin|ulla|uilla|uina|una|ua)$/.test(t.word || "") && !t.fix) {
      const lit = /^(jää|kirja|oppikirja|seinä|vaate|takki|villapaita|paita|sukka|villasukka|lapanen|rukkanen|käsine|hanska|peitto|matto|ryijy|patja|paperi|pahvi|kartonki|nahka|iho|lauta|lankku|lattia|ovi|viipale|siivu|lasi|pohja|huopa|housut|kerros)$/;
      if (nx?.pick?.pos === "N" && /^(puuro|keitto|sumu|usva|savu|kastike|velli|tukka|hius|hiukset|pensaikko)$/.test(nx.pick.base || "")) set(t, "suhkkes");
      else if (nx?.pick?.pos === "N" && lit.test(nx.pick.base || "")) set(t, "assás");
      else if (/^paks(u|ut|uja|ua)$/.test(t.word) && nx?.pick?.pos !== "N") { const k = tokens.findIndex((x) => x.pick?.base === "olla"), s = k >= 0 && k < i && tokens.slice(0, i).reverse().find((x) => x.pick?.pos === "N" && /Nom/.test(x.pick.cell || "")); if (s && /^(puuro|keitto|sumu|usva|savu|kastike|velli|tukka|hius)$/.test(s.pick.base || "")) set(t, /^Pl/.test(s.pick.cell) ? "suohkadat" : "suohkat"); else if (s && lit.test(s.pick.base || "")) set(t, /^Pl/.test(s.pick.cell) ? "assát" : "assái"); }
    }
    if (/^(joulun|pääsiäisen|juhannuksen)$/.test(t.word || "") && nx?.word === "jälkeen") { set(nx, wordMap({ joulun: "juovllaid", pääsiäisen: "beassážiid", juhannuksen: "mihcamáraid" })[t.word]); set(t, "maŋŋel"); }
    if (/^tana(an|ssa|sta)$/.test(t.word || "") && /^T/.test(t.raw || "")) { set(t, /an$/.test(t.word) ? "Detnui" : "Deanus"); if (/an$/.test(t.word)) tokens.forEach((x) => { if (x.pick?.base === "muuttaa" && !x.fix) lauseUse(x, "fárret", "V"); }); }
    if (t.word === "sanotaan" && tokens[0]?.word === "miten" && i < 4) { set(t, "dadjat"); if (tokens[i - 1]?.word === "se") set(tokens[i - 1], "dan"); }
    // Se riippuu säästä = Dat lea dálkki duohken; Takki riippuu seinällä = heaŋgá
    if (/^riippu(u|i|vat|ivat)$/.test(t.word || "") && nx?.pick && /(^|\+)Ela$/.test(nx.pick.cell || "") && (!tokens[i + 2] || tokens[i + 2].punct || nx.punct)) { set(t, { riippuu: "lea", riippui: "lei", riippuvat: "leat", riippuivat: "ledje" }[t.word]); nx.forceTag = nx.pick.pos === "Pron" && LAUSE_PRONOUN[nx.pick.base] ? "Gen" : (/^Pl/.test(nx.pick.cell) ? "Pl" : "Sg") + "+Gen"; nx.addPost = "duohken"; }
    // Se riippuu siitä, mitä haluat = Dat lea dan duohken, maid háliidat; Se riippuu = Dat lea dan duohken
    if (/^riippu(u|i)$/.test(t.word || "") && !t.fix && i > 0 && (nx?.word === "siitä" && !tokens[i + 2]?.word || tokens[0].word === "se" && i === 1 && !nx?.word)) { const v = t.word === "riippuu" ? "lea" : "lei"; if (nx?.word === "siitä") { set(t, v); set(nx, "dan duohken"); } else set(t, `${v} dan duohken`); }
    // Tee se vaan, Mene vain = beare (vaan ei ole tässä mutta)
    // Sää paranee, potilas parani = buorránit; Hän syntyi = riegádit (riita syntyy = šaddat); Ensimmäinen lumi satoi = muohta bođii
    if (/^paran(ee|evat|i|ivat|en|et|emme|ette)$|^parane$|^parantu(nut|neet)$/.test(t.word || "") && !tokens.some((x) => /^(haavoja|haavan|sairaita|potilaita|ihmisiä|laulun|laulua)$/.test(x.word || ""))) { const f = { __proto__: null, paranee: "buorrána", paranevat: "buorránit", parani: "buorránii", paranivat: "buorránedje", paranen: "buorránan", paranet: "buorránat", paranemme: "buorránit", paranette: "buorránehpet", parane: "buorrán", parantunut: "buorránan", parantuneet: "buorránan" }[t.word]; set(t, f); }
    if (t.pick?.base === "syntyä" && t.pick.pos === "V" && !t.fix && (/(Sg[12]|Pl[12])$/.test(t.pick.cell || "") || tokens.some((x) => /^(kuka|ketkä|vuonna|\d{4}|(isä|äiti|isoisä|isoäiti|mummo|ukki|sisko|veli|poika|tyttö|tytär|lapsi|lapse|lapset|vauva|vasa|vasikka|karitsa|pentu|pennu|varsa|serkku|ystävä)\p{L}{0,4})$/u.test(x.word || "")) || i > 0 && /^(hän|he)$/.test(tokens[i - 1].word || "") && !/^(jokin|joku|jotain)$/.test(nx?.word || ""))) lauseUse(t, "riegádit", "V");
    if (/^(satoi|sataa)$/.test(t.word || "") && i > 0 && tokens[i - 1].word === "lumi") set(t, t.word === "satoi" ? "bođii" : "boahtá");
    if (t.word === "lisää" && i > 0 && tokens[i - 1].word === "vähän") set(t, "eanet");
    if (/^nälkäiseltä$/.test(t.word || "")) set(t, "nelgon"); else if (/^nälkäisiltä$/.test(t.word || "")) set(t, "nelgon");
    // Kaksi kertaa päivässä = Guktii beaivvis
    if (t.word === "kertaa" && i > 0 && /^(päivässä|viikossa|kuukaudessa|vuodessa)$/.test(tokens[i + 1]?.word || "")) { const n = { __proto__: null, kaksi: "guktii", kolme: "golbmii", "neljä": "njelljii", viisi: "vihttii", kuusi: "guhttii" }[tokens[i - 1].word]; if (n) { set(tokens[i - 1], n); set(t, ""); } }
    // Minun on pakko mennä = Mus lea bággu
    if (t.word === "pakko" && i > 1 && /^(on|oli)$/.test(tokens[i - 1].word || "")) { const p = { __proto__: null, minun: "mus", sinun: "dus", "hänen": "sus", "meidän": "mis", "teidän": "dis", "heidän": "sis" }[tokens[i - 2].word]; if (p) set(tokens[i - 2], p); }
    // Olin juuri lähdössä, Söin juuri, juuri oikea = aiddo (ei kasvin juuri, máddu)
    if (t.word === "juuri" && i > 0 && (tokens[i - 1].pick?.pos === "V" || /^(on|oli|ovat|olivat|olen|olin|olet|olit|olemme|olimme|olette|olitte)$/.test(tokens[i - 1].word || ""))) set(t, "aiddo");
    // laskea verkot = bidjat firpmiid (ei lohkat, laskea lukuja)
    if (t.pick?.base === "laskea" && t.pick.pos === "V" && !t.fix && tokens.some((x) => x.pick?.base === "verkko" || /^verko(t|n|sta|ista|ille|lle)$|^verkko(a|ja|jen|jaan|ani|jani)$/.test(x.word || ""))) lauseUse(t, "bidjat", "V");
    // Tulee pimeä / kylmä, ei tule pimeää = šaddat (sää ja valo muuttuvat, ei boahtit)
    if (t.pick?.base === "tulla" && t.pick.pos === "V" && !t.fix) {
      const k = tokens.findIndex((x, j) => j > i && j < i + 4 && /^(pimeä|pimeää|kylmä|kylmää|kuuma|kuumaa|lämmin|lämmintä|valoisaa|valoisa)$/.test(x.word || "") && (!tokens[j + 1]?.word || x.punct || /^(ja|illalla|aikaisin|pian|taas|syksyllä|talvella|kesällä|huomenna|yöllä|ulkona|tänään)$/.test(tokens[j + 1].word)));
      if (k > 0 && !tokens.slice(0, i).some((x) => /^(minusta|sinusta|hänestä|meistä|teistä|heistä)$/.test(x.word || ""))) { lauseUse(t, "šaddat", "V"); set(tokens[k], { __proto__: null, pim: "seavdnjat", "kyl": "galmmas", kuu: "báhkas", "läm": "liekkas", val: "čuovga" }[tokens[k].word.slice(0, 3)]); }
    }
    // Vaatteet ovat pukevat, Mekko on pukeva = heivejit bures; Ostin pukevat housut: sanalle ei ole vastinetta
    if (/^(pukeva|pukevat|pukevan|pukevaa|pukevia)$/.test(t.word || "")) {
      const b = tokens[i - 1], v = { __proto__: null, on: "heive", ovat: "heivejit", oli: "heivii", olivat: "heivejedje" }[b?.word];
      if (v && (!nx?.word || t.punct)) { set(b, v); set(t, "bures"); } else if (b?.pick?.pos === "V" && nx?.pick?.pos === "N") { set(t, `[${t.word}]`); if (/^pukev(at|ia)$/.test(t.word)) nx.forceTag = "Pl+Acc"; }
    }
    // viimeiset kaksi viikkoa (ajan määrite) = maŋimuš guovtti vahku áigge
    if (t.word === "viimeiset" && /^(kaksi|kolme)$/.test(nx?.word || "")) {
      const u = tokens[i + 2], g = { __proto__: null, viikkoa: "vahku", vuotta: "jagi", kuukautta: "mánu", "päivää": "beaivvi" }[u?.word];
      if (g && !/^(ovat|olivat|eivät|menivät|kuluivat)$/.test(tokens[i + 3]?.word || "")) { set(t, "maŋimuš"); set(nx, nx.word === "kaksi" ? "guovtti" : "golmma"); set(u, `${g} áigge`); }
    }
    if (/^va(an|in)$/.test(t.word || "") && i > 0 && i < 4 && (!nx || !nx.word || t.punct) && !tokens[i - 1].punct && tokens[0].pick?.pos === "V" && /^Imprt/.test(tokens[0].pick.cell || "") || t.word === "vaan" && i > 0 && i < 4 && tokens[0].word === "tee" && (!nx || !nx.word || t.punct)) set(t, "beare");
    if (t.word === "käymään" && tokens.slice(0, i).some((x) => x.pick?.base === "tulla")) set(t, "fitnat");  // Tulin käymään
    if (/^maistu(u|i)$/.test(t.word || "") && /^(pahalta|huonolta|kamalalta|suolaiselta)$/.test(nx?.word || "") && !tokens.some((x) => x.neg)) { const p = t.word === "maistui"; if (nx.word === "suolaiselta") { set(t, p ? "lei" : "lea"); set(nx, "sálttis"); } else { set(t, p ? "ii njaddán" : "ii njatte"); set(nx, "njálgát"); } }
    if (/^maistu(u|i|vat|ivat)$/.test(t.word || "")) { const h = tokens[/^(tosi|todella|erittäin|hyvin|niin)$/.test(nx?.word || "") ? i + 2 : i + 1]; if (/^(hyvältä|herkulliselta|ihanalta)$/.test(h?.word || "")) { set(t, { maistuu: "njaddá", maistui: "njattii", maistuvat: "njaddet", maistuivat: "njadde" }[t.word]); set(h, "njálgát"); } }
    // Vaatteet pukevat sinua = heivejit dutnje
    if (t.pick?.base === "pukea" && t.pick.pos === "V" && /^(minua|sinua|häntä|meitä|teitä|heitä)$/.test(nx?.word || "") && tokens.slice(0, i).some((x) => /^(vaate|väri|takki|hattu|hame|mekko|paita|puku|kengät|kenkä|housut|lakki|pipo|kampaus)$/.test(x.pick?.base || "")) && lauseUse(t, "heivet", "V")) nx.forceTag = "Ill";
    // Minusta tämä on hyvä = Mu mielas dát lea buorre (Minusta tulee, pitää minusta: ennallaan)
    if (/^(minusta|sinusta|hänestä|meistä|teistä|heistä)$/.test(t.word || "") && (i === 0 && tokens.some((x) => /^(on|oli|olisi|ovat|olivat|ei|eivät)$/.test(x.word || "")) || /^(onko|oliko|olisiko|ovatko)$/.test((tokens[0]?.raw || "").toLowerCase())) && tokens.some((x) => x.pick?.base === "olla") && tokens.slice(i + 1).some((x) => x.pick?.pos === "A" || /^(hyvä|hyvää|hauskaa|väärin|oikein|kivaa|mukavaa|liikaa|turhaa)$/.test(x.word || "")) && !tokens.some((x) => x !== t && x.pick?.pos === "V" && x.pick.base !== "olla" && !/^Inf/.test(x.pick.cell || "")) && !tokens.slice(i + 1).some((x) => /^(kuva|kiinnostunut|ylpeä|huolissaan|iloinen|riippuvainen)$/.test(x.pick?.base || x.word || ""))) set(t, `${wordMap({ minusta: "mu", sinusta: "du", hänestä: "su", meistä: "min", teistä: "din", heistä: "sin" })[t.word]} mielas`);
    // Minun (ei) olisi pitänyt soittaa = Mun (in) livččen galgan riŋget
    if (t.word === "olisi" && nx?.word === "pitänyt" && tokens[i + 2]) {
      const neg = tokens[i - 1]?.word === "ei" ? tokens[i - 1] : null, sb = tokens[i - (neg ? 2 : 1)], k = ["minun", "sinun", "hänen", "meidän", "teidän", "heidän"].indexOf(sb?.word), noun = k < 0 && sb?.pick?.pos === "N" && /\+Gen$/.test(sb.pick.cell || "");
      if (k >= 0 || noun) {
        const n = k >= 0 ? k : /^Pl/.test(sb.pick.cell) ? 5 : 2;
        if (k >= 0) set(sb, ["mun", "don", "son", "mii", "dii", "sii"][k]); else sb.forceTag = `${/^Pl/.test(sb.pick.cell) ? "Pl" : "Sg"}+Nom`;
        if (neg) set(neg, ["in", "it", "ii", "eat", "ehpet", "eai"][n]);
        set(t, neg ? "livčče" : ["livččen", "livččet", "livččii", "livččiimet", "livččiidet", "livčče"][n]); set(nx, "galgan");
        tokens.slice(i + 2).forEach((x) => { const f = wordMap({ se: "dan", tämä: "dán", ne: "daid" })[x.word]; if (f && !x.fix) set(x, f); });
      }
    }
    // Kestää tunti lukea kirja: perusmuodon kohde akkusatiiviin
    if (/^(kestää|kesti|kestäisi)$/.test(tokens[0]?.word || "") && /^Inf/.test(t.pick?.cell || "") && nx?.pick?.pos === "N" && nx.pick.cell === "Sg+Nom" && !nx.fix) nx.forceTag = "Sg+Acc";
    // Katsoin … viranomaiset: monikon nominatiivi 1. ja 2. persoonan verbin kohteena
    if (/(Prs|Prt)\+(Sg[12]|Pl[12])$/.test(t.pick?.cell || "") && t.pick.pos === "V" && /^(katsoa|nähdä|tavata|kutsua|tuntea)$/.test(t.pick.base || "")) { const n1 = /^(kotona|ulkona|täällä|siellä|tuolla|tänään|eilen|taas|vain)$/.test(nx?.word || "") ? i + 2 : i + 1, o = tokens[n1]?.pick?.pos === "A" ? tokens[n1 + 1] : tokens[n1]; if (o?.word === "viranomaiset") set(o, "eiseválddiid"); else if (o?.pick?.pos === "N" && o.pick.cell === "Pl+Nom" && !o.fix && !o.forceTag) o.forceTag = "Pl+Acc"; }
    // Muu kiinnostaa-lause (Tämä voi kiinnostaa sinua, Kaikki kiinnostaa minua) = beroštahttit
    if (t.pick?.base === "kiinnostaa" && t.pick.pos === "V") { const f = t.word === "kiinnostaa" && tokens.slice(0, i).some((x) => /^(voi|voisi|saattaa|saattaisi|pitäisi|taitaa|alkaa|alkoi|alkaisi)$/.test(x.word || "")) ? "beroštahttit" : wordMap({ kiinnostaa: "beroštahttá", kiinnosti: "beroštahtii", kiinnostavat: "beroštahttet", kiinnostivat: "beroštahtte", kiinnosta: "beroštahte" })[t.word]; if (f) set(t, f); }
    if (t.word === "ensimmäisenä" && nx?.word === "päivänä") { set(t, "vuosttaš"); set(nx, "beaivvi"); }
    if (/^voitko$/i.test(t.raw || "") && /^(hyvin|paremmin)$/.test(nx?.word || "") && (!tokens[i + 2] || tokens[i + 2].punct)) { t.clitic = null; set(t, "veajátgo"); }
    // Lapset voivat hyvin = Mánát veadjet bures (oli sáhttet bures)
    if (/^voi(vat|mme|tte|t|n)?$/.test(t.word || "") && /^(hyvin|huonosti|paremmin|huonommin)$/.test(nx?.word || "") && (!tokens[i + 2] || tokens[i + 2].punct || /^(tänään|nyt|jo|taas|kuin|täällä|eilen)$/.test(tokens[i + 2].word || ""))) { const f = { "": "veadjá", vat: "veadjet", mme: "veadjit", tte: "veadjibehtet", t: "veaját", n: "veaján" }[t.word.slice(3)]; if (f) set(t, f); }
    // Pidän koirista, mutta en kissoista = … muhto in gáhtuide (pitää ohjaa molempia)
    if (/^(mutta|vaan)$/.test(t.word || "") && LAUSE_NEG[nx?.word] && tokens[i + 2]?.pick?.pos === "N" && /\+Ela$/.test(tokens[i + 2].pick.cell || "") && (!tokens[i + 3] || tokens[i + 3].punct) && tokens.slice(0, i).some((x) => x.pick?.base === "pitää" && x.choice?.sme_lemma === "liikot")) tokens[i + 2].forceTag = `${/^Pl/.test(tokens[i + 2].pick.cell) ? "Pl" : "Sg"}+Ill`;
    if (t.word === "mitään" && tokens[i - 1]?.word === "siitä" && tokens[i - 2]?.word === "välitä") { set(tokens[i - 1], "das"); set(t, "maidege"); }  // en välitä siitä mitään (viisi tekstiä)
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
    if (t.word === "väsyneeltä" && tokens.slice(0, i).some((x) => x.pick?.base === "näyttää")) set(t, "váiban");
    if (t.word === "paremmalta" && tokens.slice(0, i).some((x) => x.pick?.base === "näyttää")) set(t, "buorebut");
    if (t.word === "sairas" && tokens[i - 1]?.pick?.base === "olla" && !nx?.pick) set(t, "buohcci");  // predikatiivina, ei substantiivin edellä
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
        // Lukusana perusmuodossa: vihtta minuhta geahčen (äidinkielinen puhuja 4.12.: näin on oikein; genetiivi viđa on myös käytössä)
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
    "onnellista uutta vuotta": ["lihkolaš", "ođđa", "jagi"], "hyvää uutta vuotta": ["lihkolaš", "ođđa", "jagi"], "nähdään huomenna": ["oaidnaleapmái", "ihttin"], "nähdään pian": ["oaidnaleapmái", "fargga"], "hyvää matkaa": ["buorre", "mátki"], "hyvää syntymäpäivää": ["lihkku", "beivviin"],
    "hyvää pääsiäistä": ["buorit", "beassážat"], "hyvää ystävänpäivää": ["buori", "ustitvuođabeaivvi"], "ystävänpäivä": ["ustitvuođabeaivi"], "hyvää juhannusta": ["buriid", "mihcamáraid"], "hyvää kesää": ["buori", "geasi"], "lepää rauhassa": ["vuoiŋŋas", "ráfis"], "kiitos ruoasta": ["giitu", "biepmus"], "kiitos paljon": ["ollu", "giitu"], "paljon kiitoksia": ["ollu", "giitu"], "kiitoksia paljon": ["ollu", "giitu"], "suuret kiitokset": ["ollu", "giitu"], "kiitos ruuasta": ["giitu", "biepmus"],
    "hyvää huomenta": ["buorre", "iđit"], "päähän sattuu": ["oaivi", "bávččasta"], "hyvää huomenta mitä kuuluu": ["buorre", "iđit", "mo", "manná"], "hei mitä kuuluu": ["bures", "mo", "manná"], "hyvää ruokahalua": ["buorre", "borranmiella"], "mitä sinulle kuuluu": ["mo", "dus", "manná"], "kuka soitti": ["gii", "riŋgii"], "toista": ["gearddut"], "toista kiitos": ["gearddut", "giitu"], "ota kengät pois": ["nuola", "gápmagiid", ""], "riisu kengät": ["nuola", "gápmagiid"], "istu alas": ["čohkkedala", ""], "miten tämä sanotaan saameksi": ["mo", "dán", "dadjat", "sámegillii"], "hyvää iltaa": ["buorre", "eahket"], "mitä kuuluu": ["mo", "manná"],
    // yötyö 10.12.: Hyvää päivää = Buorre beaivi (ei "beaivvi"), Kiitos avusta = Giitu veahkis (ei "veahki ovddas")
    "hyvää päivää": ["buorre", "beaivi"], "kiitos avusta": ["giitu", "veahkis"], "kiitos avustasi": ["giitu", "veahkis"], "paljon kiitoksia avusta": ["ollu", "giitu", "veahkis"],
    // Kuinka paljon kello on? = Ollugo diibmu lea? kuten Paljonko kello on (ei "mo ollu diibmu lea"; yötyö 10.12.)
    "kuinka paljon kello on": ["", "ollugo", "diibmu", "lea"], "mitä kello on": ["ollugo", "diibmu", "lea"] });
  // Oikein/tosi hyvää joulua = Buorit juovllat (vahvistussana pois tervehdyksestä; yötyö 10.12.)
  const intens = /^(oikein|tosi|erittäin|todella)$/.test(words[0]?.word || "") && GREET_ALL[words.slice(1).map((x) => x.word).join(" ")];
  // Päähäni sattuu, päätäni särkee, selkäni on kipeä = mu oaivi bávččasta (25.12.; ennen "soaitá", "cuvke")
  const BODY = wordMap({ pää: "oaivi", pääh: "oaivi", päät: "oaivi", vats: "čoavji", selk: "čielgi", hammas: "bátni", hampaa: "bátni", jalk: "juolgi", korv: "beallji", käs: "giehta", kät: "giehta", polv: "čibbi" });
  const pw = words.filter((x) => !/^(minun|sinun|nyt|vielä|kovasti|pahasti|taas)$/.test(x.word)), pm = pw[0] && /^(päähä|päätä|vatsaa|selkää|hampaasee|hammasta|jalkaa|korvaa|kätee|kättä|polvee|polvea)(ni|si)$/.exec(pw[0].word) || pw[0] && /^(päähän|päätä|vatsaan|vatsaa|selkään|selkää|hampaaseen|hammasta|jalkaan|jalkaa|korvaan|korvaa|käteen|kättä|polveen|polvea)()$/.exec(pw[0].word);  // Hammasta särkee = Bátni bávččasta (ei báni cuvke)
  const pain = pm && pw.length === 2 && /^(sattuu|särkee|kivistää|koskee)$/.test(pw[1].word) ? BODY[Object.keys(BODY).filter((k) => pm[1].startsWith(k)).sort((a, b) => b.length - a.length)[0]] : null;
  if (pain) for (const x of words) { const f = x === pw[0] ? pm[2] ? `${pm[2] === "ni" ? "mu" : "du"} ${pain}` : /^(minun|sinun)$/.test(words[0].word) ? `${words[0].word === "minun" ? "mu" : "du"} ${pain}` : pain : x === pw[1] ? "bávččasta" : /^(minun|sinun)$/.test(x.word) ? "" : null; if (f !== null) { x.known = true; x.fix = { form: f, choice: x.choice }; } }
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
  // Astevaihtelu: Pekalla, Pekan = Pekka, Markulla = Markku, Sepon = Seppo, Antin = Antti (k, p, t kahdentuu); Pekkaa, Mikkoa
  { const w = /^(\p{Lu}\p{L}*?)([kpt])([aeiouyäö])(ssa|ssä|sta|stä|lla|llä|lta|ltä|lle|n)$/u.exec(raw), b = w && w[1] + w[2] + w[2] + w[3];
    if (b && where.startsWith("sme") && one(b).length === 1) return { nameBase: b, nameTag: w[4] === "n" ? "Sg+Gen" : w[4] === "lle" ? "Sg+Ill" : "Sg+Loc", nameId: one(b)[0] };
    const p = /^(\p{Lu}\p{L}*(kk|pp|tt)[aouyäöi])[aä]$/u.exec(raw)?.[1]; if (p && where.startsWith("sme") && one(p).length === 1) return { nameBase: p, nameTag: "Sg+Acc", nameId: one(p)[0] }; }
  return null;
}
function lauseNameTra(raw) {
  { const k = /^Pariisi(ssa|sta|in|n|a)?$/.exec(raw); if (k) return { nameForm: { ssa: "Parisas", sta: "Parisas", in: "Parisii", n: "Parisa", a: "Parisa" }[k[1]] || "Paris", nameBase: "Paris", nameTag: { ssa: "Sg+Loc", sta: "Sg+Loc", in: "Sg+Ill", n: "Sg+Gen", a: "Sg+Acc" }[k[1]] || "Sg+Nom" }; }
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
// Vertailumuodon sijat (nuorabui, stuorimussii, ođđasabbui, ođđasamosii), kun aineistossa on vain perusmuoto. Neljä säännöllistä
// tyyppiä, tarkistettu GiellaLT:n generaattorilla kaikista sanakirjan adjektiiveista (yli 2 800, ei yhtään poikkeusta; 28.12.2026).
const LAUSE_CMP_CASE = ["Sg+Acc", "Sg+Ill", "Sg+Loc", "Sg+Com", "Pl+Nom", "Pl+Acc", "Pl+Ill", "Pl+Loc", "Pl+Com", "Ess", "Sg+Gen", "Pl+Gen"];
const LAUSE_CMP_END = { __proto__: null, abbo: "abbo abbui abbos abbuin abbot abbuid abbuide abbuin abbuiguin abbon abbo abbuid", t: "bu bui bus buin but buid buidda buin buiguin bun bu buid",
  mos: "mosa mosii mosis mosiin mosat mosiid mosiidda mosiin mosiiguin mosin mosa mosiid", mus: "musa mussii musas musain musat musaid musaide musain musaiguin mussan musa musaid" };
function lauseCmpForm(choice, k, tag) {
  if (/^(vánis|vátni)$/.test(choice.sme_lemma)) return null;  // vähempää, vähimmin: ei vátnásabbo
  const P = loadWord(choice.id).paradigm, own = P.get(`${k}+${tag}`)?.[0], n = LAUSE_CMP_CASE.indexOf(tag); if (own || n < 0) return own || null;
  const L = (P.get(k + "+Sg+Nom") || []).map((x) => x.replace(/ .*/, "")).filter((x) => !/š/.test(choice.sme_lemma.slice(0, -2)) || /š/.test(x));  // berosmeahttusabbo: väärä rinnakkaismuoto
  const b = L.find((x) => /(abbo|amos)$/.test(x)) || L[0] || "", e = Object.keys(LAUSE_CMP_END).find((x) => b.endsWith(x));
  return e ? b.slice(0, -e.length) + LAUSE_CMP_END[e].split(" ")[n] : null;
}
// Adjektiivi samassa sijassa ja luvussa olevan substantiivin edellä (välissä saa olla toisia adjektiiveja)
// Määritemuoto, joka aineistosta puuttuu: goike biktasat (korpuksissa goike ennen substantiivia yli 200 kertaa, goikkis muutaman)
const LAUSE_ATTR = { __proto__: null, goikkis: "goike" };
function lauseAttrPos(tokens, i) {
  const c = (x) => String(x.pick?.cell || "").replace(/^(Comp|Superl)\+/, ""), k = c(tokens[i]);
  let j = i + 1; while (tokens[j] && !tokens[j].punct && tokens[j].pick?.pos === "A" && c(tokens[j]) === k && tokens[j + 1]) j++;
  const nx = tokens[j];
  return !!(nx && !nx.punct && nx.pick?.pos === "N" && nx.choice && (c(nx) === k || k === "Pl+Nom" && c(nx) === "Pl+Gen" && (nx.analyses || []).some((x) => x.cell === "Pl+Nom")  // Näin isoimmat talot: kohteen sija vaihdettu vain substantiiviin
    || lauseFinPlOnly(nx.pick.base) && c(nx).replace(/^Sg/, "Pl") === k && (!nx.wasNom || tokens[i].wasNom)));  // saamelaisten uutiset: omistaja, ei määrite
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
        const pick = t.pick; t.pick = { ...pick, cell: d[2] }; t.lauseCmp = k;
        let r; try { r = lauseSamiTagOf(tokens, i); } finally { t.pick = pick; t.lauseCmp = null; }
        const w = (x) => (x && P.has(k + "+" + x) ? k + "+" + x : null), y = w(typeof r === "object" ? r?.tag : r);
        if (y) return typeof r === "object" && r ? { ...r, tag: y } : y;
      }
    }
  }
  if (pos === "A" && !/Comp|Superl/.test(cell)) {
    let nj = i + 1; while (tokens[nj]?.pick?.pos === "A" && !tokens[nj].punct && !tokens[nj - 1].punct && tokens[nj].pick.cell === cell && tokens[nj + 1]?.pick) nj++;
    // iso ja kaunis kirja, kaksi isoa ja kaunista kirjaa; iso, musta koira
    if (/^ja$/i.test(tokens[i + 1]?.word || "") || tokens[i + 1]?.punct?.trim?.() === ",") { const a = tokens[i + 2], n = tokens[i + 3]; if (a?.pick?.pos === "A" && a.pick.cell === cell && n?.pick?.pos === "N" && n.pick.cell === cell) nj = i + 3; }  // uudet norjalaiset sukset: ensimmäinenkin on määrite
    const nx = tokens[nj]?.pick?.pos === "N" ? tokens[nj] : tokens.slice(i + 1).find((x) => !x.punct);
    // vain kun adjektiivi kongruoi substantiivin kanssa (suomessa sama sija ja luku): ei predikatiivia (olla varovaisia tulen kanssa)
    if (nx?.pick?.pos === "N" && nx.choice && ((nx.pick.cell || "") === cell || lauseFinPlOnly(nx.pick.base) && (!nx.wasNom || t.wasNom) && (nx.pick.cell || "").replace(/^Sg/, "Pl") === cell) && loadWord(t.choice.id).paradigm.has("Attr")) return "Attr";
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
  // Annoin sen vanhimmalle = Adden dan boarrásamosii, vanhimmalla on auto = boarrásamosis lea biila: yksin oleva adjektiivi
  // tarkoittaa ihmistä tai asiaa, sijat kuin substantiivilla (pyyntö 28.12.2026). -lla ilman olla-verbiä voi olla keino: arvaus
  // näyttää nuorelta, tuoksuu hyvälle, pahemmalta kuin: aistiverbin adjektiivi on saamessa perusmuodossa (orru dearvvaš, orru buoret go)
  const sense = pos === "A" && /^(All|Abl)$/.test(fcase) && tokens.some((x) => (x.pick?.base === "näyttää" ? fcase === "Abl" : /^(tuntua|vaikuttaa|kuulostaa|maistua|tuoksua|haista|haiskahtaa|vaikuttua)$/.test(x.pick?.base || "")));
  if (sense) return { tag: "Sg+Nom", guess: true };
  if (pos === "A" && num && /^(All|Ade|Abl)$/.test(fcase) && !t.px && !/^(todella|(tiuk|luj|kov|hilja))/.test(t.word || "") && tokens[i + 1]?.pick?.pos !== "N" && !/^(liian|niin|kovin|melko)$/.test(tokens[i - 1]?.word || "")
    && (t.lauseCmp || /(mus|mos|buoret)$/.test(t.choice.sme_lemma) || /^(vanha|nuori|köyhä|rikas|sairas|terve|pieni|suuri|iso|uusi)$/.test(t.pick?.base || ""))) {
    const tag = `${num}+${fcase === "All" ? "Ill" : "Loc"}`;
    return fcase === "Ade" && !tokens.some((x) => x.pick?.base === "olla") ? { tag, guess: true } : tag;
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
// Lukusana seuraavan sanan sijan mukaan (guvttiin nieiddain, golmma gávpái); sama taulukko kuin norjassa ja englannissa
function lauseSamiForm(tokens, i) {
  let r = lauseSamiForm0(tokens, i);
  // Minut kutsuttiin = Mun bovdejuvvojedjen (lauseCommon asettaa persoonan)
  { const p = tokens[i].passPers, m = p && p !== "Sg3" && /^(\p{L}+(?:uvv|ovv))(ui|ojedje|o|ojit)$/u.exec(r?.form || ""); if (m) { const past = /^(ui|ojedje)$/.test(m[2]), n = /ConNeg/.test(tokens[i].pick?.cell || "") || tokens.some((x) => x.neg); if (!n) r = { ...r, form: m[1] + (past ? { Sg1: "ojedjen", Sg2: "ojedjet", Pl1: "uimmet", Pl2: "uidet", Pl3: "ojedje" } : { Sg1: "on", Sg2: "ot", Pl1: "ot", Pl2: "obehtet", Pl3: "ojit" })[p] }; } }
  if (r?.form && /^(guokte|guovtti|golbma|golmma|njeallje|njealji|vihtta|viđa)$/.test(r.form) && tokens[i + 1] && !tokens[i].punct && tokens[i + 1].pick?.pos === "N") {
    const n = lauseSamiForm0(tokens, i + 1)?.form || "", f = /^\p{Ll}{3,}$/u.test(n) && nblNumCase(`${r.form} ${n}`).split(" ")[0]; if (f && f !== r.form) return { ...r, form: f };
  }
  return r;
}
function lauseSamiForm0(tokens, i) {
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
  // suomalainen substantiivin edellä ei taivu: suomalaiset autot = suopmelaš biillat, suomalaisille opettajille = suopmelaš oahpaheddjiide
  if (t.pick?.base === "suomalainen" && t.choice.sme_lemma === "suopmelaš" && !t.punct && !t.smeTag) {
    const nx = tokens[i + 1]; if (nx?.pick?.pos === "N" && nx.choice && (!nx.wasNom || t.wasNom) && ((nx.pick.cell || "") === (t.pick.cell || "") || lauseFinPlOnly(nx.pick.base) && (nx.pick.cell || "").replace(/^Sg/, "Pl") === t.pick.cell)) return { form: "suopmelaš", base: "suopmelaš", tag: "Attr", exact: true };
  }
  if (t.pick?.base === "saamelainen" && !t.userChoice && /^(sápmi|sápmelaš)$/.test(t.choice.sme_lemma)) {
    const nx = tokens.slice(i + 1).find((x) => !x.punct);
    if (nx?.pick?.pos === "N" && nx.choice && (!nx.wasNom || t.wasNom) && ((nx.pick.cell || "") === (t.pick.cell || "") || lauseFinPlOnly(nx.pick.base) && (nx.pick.cell || "").replace(/^Sg/, "Pl") === t.pick.cell)) return { form: "sámi", base: "sápmi", tag: "Attr", exact: true };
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
      const w = L.length && ![...P.keys()].some((x) => x.startsWith(d[1] + "+Pl")) && all(`SELECT * FROM dictionary WHERE pos = 'A' AND sme_lemma IN (${L.map(() => "?").join(",")})`, L).find((r) => { const p = loadWord(r.id).paradigm; return p.has("Pl+Nom") && (p.get("Sg+Nom") || []).includes(r.sme_lemma); });
      if (w) { const obj = d[2] === "Pl+Nom" && !t.forceTag && tokens.slice(0, i).some((x) => x.pick?.pos === "V" && x.pick.base !== "olla" && /\+(Sg[123]|Pl[12])$/.test(x.pick.cell || "")) && !tokens.some((x) => x.pick?.base === "olla");
        const o = [t.pick, t.choice, t.forceTag]; t.pick = { ...t.pick, cell: d[2] }; t.choice = w; if (obj) t.forceTag = "Pl+Acc"; try { return lauseSamiForm(tokens, i); } finally { [t.pick, t.choice, t.forceTag] = o; } }
      if (L.length && !t.forceTag) {  // Annoin sen nuoremmalle = nuorabui: sanalla ei ole omaa hakusanaa
        const o = t.pick; t.pick = { ...o, cell: d[2] }; t.lauseCmp = d[1]; let g; try { g = lauseSamiTagOf(tokens, i); } finally { t.pick = o; t.lauseCmp = null; }
        const tag = typeof g === "object" ? g?.tag : g, f = tag && !P.has(`${d[1]}+${tag}`) && lauseCmpForm(t.choice, d[1], tag);
        if (f) return { form: f, base: t.choice.sme_lemma, tag: `${d[1]}+${tag}`, exact: !g.guess };
      }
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
    if (forms?.length > 1 && forms.some((f) => f.startsWith("berošt"))) forms = forms.filter((f) => f.startsWith("beroš"));  // beroštii, ei berostii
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
      // muitaledje, ei muitale (tekstit 1 493 / 34; samoin čilgejedje, háliidedje, suorganedje)
      if (tag === "Ind+Prt+Pl3") { const p = forms.find((f) => /edje$/.test(f) && forms.includes(f.slice(0, -3))); if (p) forms = [p, ...forms.filter((f) => f !== p)]; }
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

// NRKssa, YLElle = NRK:s, YLE:i (tekstit NRK:s 382)
// Kiinteät sanonnat (29.12.): koko lause -> valmis saame
const LAUSE_FI_PH = { __proto__: null, "loppuunmyyty": "Vuvdon lohppii", "kiitos hyvää": "Bures, giitu", "kiitos hyvin": "Bures, giitu", "ei kestä": "Leage buorre", "ei se mitään": "Ii dat daga maidege", "ei haittaa": "Ii dat daga maidege", "ei se haittaa": "Ii dat daga maidege", "sillä ei ole väliä": "Ii dat daga maidege", "ei sillä ole väliä": "Ii dat daga maidege", "ei väliä": "Ii dat daga maidege", "siitä on kauan": "Das lea guhkes áigi", "millainen päiväsi oli": "Makkár lei du beaivi", "hyvää päivänjatkoa": "Buori beaivejoatkaga", "olkaa hyvä": "Leage buorre", "olkaa hyvät": "Lehket buorit", "olen siitä pahoillani": "Mun šállošan dan", "pikaista paranemista": "Buorrán fargga", "hei hei": "Báze dearvan", "nähdään myöhemmin": "Oaidnalit maŋŋel", "pitkästä aikaa": "Dat lea guhkes áigi", osanottoni: "Válddán oasi morrašii", "otan osaa": "Válddán oasi morrašii", "lämmin osanotto": "Válddán oasi morrašii", "kauniita unia": "Oađe njálgát", "kiitos viimeisestä": "[Kiitos viimeisestä]", "mistä pidät": "Maid don liikot", "mistä sinä pidät": "Maid don liikot", "mistä tykkäät": "Maid don liikot", "mistä te pidätte": "Maid dii liikobehtet", "mistä pidätte": "Maid dii liikobehtet", "mistä hän pitää": "Maid son liiko", "minulla on kylmä jalkoihin": "Mu juolggit galbmojit", "jalkojani palelee": "Mu juolggit galbmojit", "ei hassummin": "Ii nu headju", "hauskaa päivää": "Buorre beaivi dutnje", "terveisiä kaikille": "Dearvvuođat buohkaide", "mikä hätänä": "Mii lea boastut", "mikä on hätänä": "Mii lea boastut", "mitä tehdään": "Maid mii galgat dahkat", "olen täynnä": "Mun lean gallás", "olen kylläinen": "Mun lean gallás", "mennäänkö kävelylle": "Galgatgo mii mannat vázzit", "nuku hyvin ja kauniita unia": "Oađe bures ja čáppa nieguid", "minulla on sinua ikävä": "Mun váillahan du", "minulla on teitä ikävä": "Mun váillahan din", "ei kovin hyvin": "Ii nu bures" };
function lauseSentence(tokens) {
  let r = lauseQuotes(lauseSentence0(tokens), tokens.map((x) => x.punct || x.raw || x.word || "").join(" ").replace(/ \/ /g, "/")); tokens.forEach((t) => { if (t.pickWas) { t.pick = t.pickWas; t.pickWas = null; } });
  if (typeof r === "string") r = r.replace(/(?<=(?<!\p{L})(?:mus|dus|sus|mis|dis|sis) )lea(?= (?:\p{L}+ )?čalmmit(?!\p{L}))/giu, "leat");
  if (typeof r === "string") r = r.replace(/([Mm]uorra)Ŧ (\p{L})/gu, "$1$2");
  if (typeof r === "string" && tokens.some((x) => /^irtisano(?!utu|udu|mi)/.test(x.word || "")) && !/eret barggus/u.test(r)) r = r.replace(/(\s*[.!?]*\s*)$/u, " eret barggus$1");
  if (typeof r === "string") {
    const s = tokens.filter((x) => !x.punct).map((x) => x.word || "").join(" "), P = LAUSE_FI_PH[s];
    if (P) return P + (/[.!?…]+\s*$/.exec(r) || [""])[0];
    if (/^kiitos (?:hyvää|hyvin) /.test(s)) r = r.replace(/^Giitu,? (?:buorre|bures)(?!\p{L})/u, "Bures, giitu");
  }
  if (typeof r === "string") {
    const s = tokens.filter((x) => !x.punct || x.word).map((x) => x.word || "").join(" ");
    // Minulla on ollut kiire = Mus lea leamaš hoahppu (omistaja, ei tekijä; B170-298)
    if (/(?:^| )(?:minulla|sinulla|hänellä|meillä|teillä|heillä) (?:on|oli) ollut(?: |$)/.test(s)) r = r.replace(/(?<!\p{L})(Mun|Don|Son|Mii|Dii|Sii|mun|don|son|mii|dii|sii) (lean|leat|lea|lehpet|ledjen|ledjet|lei|leimmet|leiddet|ledje) leamaš(?= (guokte|golbma|njeallje|vihtta|\d+)?)/u, (m, p, v, n) => {
      const c = { mun: "mus", don: "dus", son: "sus", mii: "mis", dii: "dis", sii: "sis" }[p.toLowerCase()], prt = /^le(?:dj|i)/.test(v);
      return `${p[0] === p[0].toUpperCase() ? c[0].toUpperCase() + c.slice(1) : c} ${prt ? (n ? "ledje" : "lei") : n ? "leat" : "lea"} leamaš`; });
    r = r.replace(/^Mo (?=(?:bures|jođánit) )/u, "Man ");  // Kuinka hyvin puhut = Man bures hálat
    if (/(?:^| )ensi viikkoon asti/.test(s)) r = r.replace(/(?<!\p{L})[šŠ]at eambbo vahku rádjái/u, (m) => (m[0] === "Š" ? "B" : "b") + "oahtte vahku rádjái");
    if (/^ovatko kaikki /.test(s)) r = r.replace(/^Leatgo buot (?=\p{L}+\s*\?)/u, "Leatgo buohkat ");
    // Heitä se pois = Bálkes dan eret (ei sin "heitä"); tekee mieli; Katso lasten perään; Laita televisio kiinni (B170-312)
    if (/^heitä /.test(s) && !/^heitä (?:ei|en|on|oli|odot|kohtaa|vastaan|varten|kohti|kiinnost|harmitt|pelott|autet)/.test(s) && /^Sin /u.test(r)) r = r.replace(/^Sin (?:dat (?=eret))?/u, (m) => (m.length > 4 ? "Bálkes dan " : "Bálkes ")).replace(/^(Bálkes (?:eret )?)dat (?=\p{L}+at(?!\p{L}))/u, "$1daid ").replace(/^(Bálkes (?:eret )?(?:daid )?)(?!dan |daid |eret )(\p{L}+)/u, (m, a, w) => a + (nblRecase(w, ["Sg+Nom", "Pl+Nom"], "Acc") || w));
    if (/(?:^| )(?:tekee|teki|tee|tekeekö) (?:\S+ )?mieli(?:$| )/.test(s)) {
      const O = { __proto__: null, mu: "mus", du: "dus", su: "sus", min: "mis", din: "dis", sin: "sis" }, C = (x) => x[0].toUpperCase() + x.slice(1);
      r = r.replace(/ miella olggos(?!\p{L})/u, " miella mannat olggos").replace(/ miella ruoktot(?!\p{L})/u, " miella mannat ruoktot");
      const L = (o) => O[o.toLowerCase()];
      r = r.replace(/^(Mu|Du|Su|Min|Din|Sin) (dahká|dagai) miella (?=\p{L}+t(?!\p{L}))/u, (m, o, v) => `${C(L(o))} ${v === "dagai" ? "lei" : "lea"} miella `)
        .replace(/^(Mu|Du|Su|Min|Din|Sin) ii (?:daga|dahkan) miella (?=\p{L}+t(?!\p{L}))/u, (m, o) => `${C(L(o))} ii ${/dahkan/.test(m) ? "lean" : "leat"} miella `)
        .replace(/^Dahkágo (mu|du|su|min|din|sin) miella (?=\p{L}+t(?!\p{L}))/u, (m, o) => `Leago ${L(o)} miella `)
        .replace(/^(Mu|Du|Su) dahká miella (?=\p{L})/u, (m, o) => ({ Mu: "Háliidan ", Du: "Háliidat ", Su: "Son háliida " })[o]).replace(/^Dahkágo du miella (?=\p{L})/u, "Háliidatgo ");
    }
    if (/(?:^| )(?:minä|sinä|hän|me|te|he) kasvoi(?:n|t|mme|tte|vat)?(?: |$)/.test(s) && !/ks[ie]/.test(s)) r = r.replace(/(?<!\p{L})ša(?=(?:dd|tt)\p{L}*(?!\p{L}))/u, "bajásša");
    if (/(?:tulin|tuli|tulit|tulivat|tulleet|tullut) (?:kipeäksi|sairaaksi)$/.test(s)) r = r.replace(/((?<!\p{L})[Šš]a(?:dde|tta)\p{L}*|(?<!\p{L})šaddan) (?:buohcci|buozas|buohccit)(?!\p{L})/u, "$1 buohccin");
    if (/ kiinnostun(?:ut|eita|eet)(?: |$)/.test(s)) r = nblBerostan(r, /(?:^| )(?:olet|oletko|sinä)(?: |$)/.test(s) ? 1 : /(?:^| )olemme(?:ko)? /.test(s) ? 3 : 5);
    // sanoi olevansa väsynyt = logai ahte son lea; mitä … sitä = mađi … dađi; jäämme kotiin = ruoktot; puhelin soi (kun-lause menneessä)
    if (/ olev(?:ansa|ani|asi|amme) /.test(s)) r = r.replace(/ \[olevansa\] /u, /(?:vat|vät)$/.test(tokens.find((x) => /^(?:sanoi|kerto|väitti|uskoi|luuli|tunsi|myönsi)/.test(x.word || ""))?.word || "") ? " ahte sii leat " : " ahte son lea ").replace(/ \[olevani\] /u, " ahte mun lean ").replace(/ \[olevasi\] /u, " ahte don leat ").replace(/ \[olevamme\] /u, " ahte mii leat ").replace(/(?<=(?:lea|lean|leat) )buozas(?!\p{L})/u, "buohcci");
    if (/^mitä \S+(?:mmin|mmän|mpi|mpä|nemmän|nemmin).* sitä /.test(s)) r = r.replace(/^Maid /u, "Mađi ").replace(/, dan (?=eambbo|eanet|\p{L}+ut |\p{L}+ot )/u, ", dađi ");
    if (/(?:^| )jä(?:i|än|ät|ä|ämme|ätte|ävät|in|it|imme|ivät|ädä) kotiin(?: |$)/.test(s)) r = r.replace(/((?<!\p{L})[Bb]á[hz]\p{L}+) ruovttus(?!\p{L})/u, "$1 ruoktot");
    if (/^kun .*(?:puhelin|ovikello|kello) soi$/.test(s) && /^Go \p{L}+(?:en|in|et|it|ii|ai)(?= |,)/u.test(r)) r = r.replace(/ čuodjá(?=\s*[.!]*\s*$)/u, " čuojai");
    if (/(?:pidempi|pitempi) kuin/.test(s)) r = r.replace(/(?<!\p{L})guhkebuš go/u, "guhkit go");
    if (/ kuin (?:hänen )?(?:veljensä|siskonsa|sisarensa|isänsä|äitinsä|ystävänsä|vaimonsa|miehensä)$/.test(s) && !/ hänen /.test(s)) r = r.replace(/ go su (?=\p{L}+\s*[.!?]*\s*$)/u, " go iežas ");
    if (/^paljonko se tekee$/.test(s)) r = r.replace(/ dahká(?!\p{L})/u, " máksá");
    if (/ lukita ovi$/.test(s)) r = r.replace(/ uksa(?=\s*[.!]*\s*$)/u, " uvssa");
    // saamelaisille = sápmelaččaide (ei sápmi), on valoisaa = čuvges, sata vuotta sitten, lapintakki
    { const k = /(?:^| )(saamelaisille|saamelaisilla|saamelaisilta|saamelaisista|saamelaisissa|saamelaisten|saamelaisia)(?: |$)/.exec(s);
      if (k) r = r.replace(/(?<!\p{L})([Ss])ápmi(?!\p{L})/u, (m, a) => a + "ápmela" + (k[1] === "saamelaisille" ? "ččaide" : /(?:sten|sia)$/.test(k[1]) ? "ččaid" : "ččain")); }
    if (/ valoisaa(?: |$)/.test(s)) r = r.replace(/((?<!\p{L})(?:lea|lei) (?:hui |nu )?)čuovgat(?!\p{L})/u, "$1čuvges").replace(/^Geasset(?= lea)/u, "Geassit");
    if (/sata vuotta sitten/.test(s)) r = r.replace(/(?<!\p{L})([Čč])uohti (?:jahki|jagi) dassái/u, "$1uođi jagi dassái");
    if (/lapintak/.test(s)) r = r.replace(/\[lapintakkini\]/u, "mu gávtti").replace(/\[lapintakkisi\]/u, "du gávtti").replace(/\[lapintakkinsa\]/u, "iežas gávtti");
    if (/ kiellettyä kalastaa/.test(s)) r = r.replace(/ guolásta(?!\p{L})/u, " guolástit");
    if (/^ei ole mitään parempaa/.test(s)) r = r.replace(/mihkke buoret/u, "mihkkege buoret");
    if (/(?:juoks|kulk|lähti|lähte|käve|tul)\S* .*perään$/.test(s)) r = r.replace(/ bearrái(?=\s*[.!?]*\s*$)/u, " maŋis");
    if (/^\S+dään ensin ja \S+(?:ään|aan) /.test(s)) r = r.replace(/^Borrojuvvo vuos/u, "Borrot vuos").replace(/ ja mannet (?:dalle )?/u, " ja mannot dasto ");
    if (/(?:ovi|oven|portti|portin) (?:perässäsi|jäljessäsi|perästäsi)$/.test(s)) r = r.replace(/(uvssa|poartta) (?:maŋŋegeažis|\S+ maŋis)/u, "$1 iežat maŋis");
    if (/ (?:minua|sinua|häntä|meitä|teitä|heitä) pidempi$/.test(s)) r = r.replace(/(?<= )(mu|du|su|min|din|sin) guhkebuš/u, "$1 guhkit");
    { const m = /^(?:minä )?odotan (?:jo )?innolla (kesää|talvea|kevättä|syksyä|joulua|viikonloppua|lomaa)$/.exec(s); if (m) r = r.replace(/Vuorddán .*?(?=\s*[.!]*\s*$)/u, "Illudan " + { "kesää": "geassái", talvea: "dálvái", "kevättä": "giđđii", "syksyä": "čakčii", joulua: "juovllaide", viikonloppua: "vahkkolohppii", lomaa: "lupmui" }[m[1]]); }
    if (/ollut (?:jo )?(?:viikon|päivän|kuukauden|vuoden) /.test(s)) r = r.replace(/(leamaš (?:juo )?)(vahkku|beaivi|mánnu|jahki)(?!\p{L})/u, (m, a, x) => a + { vahkku: "vahku", beaivi: "beaivvi", "mánnu": "mánu", jahki: "jagi" }[x]);
    { const m = /^(?:minun |sinun |hänen )?(käsi|sormi|jalkoj|varpait|korvi)[aä](ni|si|än|an) (palelee|paleli)$/.exec(s); if (m) r = `${{ ni: "Mu", si: "Du" }[m[2]] || "Su"} ${{ "käsi": "gieđat", sormi: "suorpmat", jalkoj: "juolggit", varpait: "juolgesuorpmat", korvi: "bealjit" }[m[1]]} ${m[3] === "paleli" ? "galbmojedje" : "galbmojit"}${/[.!]*\s*$/.exec(r)[0]}`; }
    { const m = /^(minua|sinua|häntä) (palelee|paleli)$/.exec(s); if (m) r = { minua: ["Mun goalun", "Mun gollon"], sinua: ["Don goalut", "Don gollot"], "häntä": ["Son goallu", "Son goalui"] }[m[1]][m[2] === "paleli" ? 1 : 0] + /[.!]*\s*$/.exec(r)[0]; }
    if (/(?:^| )sanomatta /.test(s + " ")) r = r.replace(/ logahaga fárvealla(?!\p{L})/u, " almmá dajakeahttá oaidnaleapmái").replace(/ logahaga(?!\p{L})/u, " dajakeahttá").replace(/ (?:almmá )?dajakeahttá mihkke(?!\p{L})/u, " almmá dajakeahttá maidege");
    if (/(?:auto|kelkka|puhelin|puhelime|kone|pyörä|moottori|jääkaappi|kello|televisio)\S* hajosi$/.test(s)) r = r.replace(/ bieđganii(?!\p{L})/u, " billašuvai");
    r = r.replace(/(?<!\p{L})ođđasat (?=\p{L}+id(?!\p{L}))/u, "ođđa ").replace(/ fárrolaga boarrásat(?!\p{L})/u, " seamma boarrásat").replace(/(ráđđi) dassái(?!\p{L})/u, "$1 dasa");
    if (/(?:^| )saappaat(?: |$)/.test(s)) r = r.replace(/^Sáhppát(?!\p{L})/u, "Sáppahat").replace(/(?<!\p{L})ođđasat sáhppát(?!\p{L})/u, "ođđa sáppahiid").replace(/ sáhppát(?!\p{L})/u, " sáppahiid");
    if (/kiel(?:si|sin|sit|län|lät|tää|sivät) (?:minua|sinua|häntä|meitä|teitä|heitä) \S+m[aä]st[aä]/.test(s)) r = r.replace(/(?<!\p{L})biehttal(ii|in|it|an|at|a|edje)(?!\p{L})/iu, (m, e) => ((x) => (m[0] === "B" ? "G" + x.slice(1) : x))({ ii: "gilddii", in: "gilden", it: "gildet", an: "gielddán", at: "gielddát", a: "gieldá", edje: "gilde" }[e.toLowerCase()]));
    r = r.replace(/(?<!\p{L})(duorasta|bearjada|lávvorda|lávvarda)t(iđđes|iđit)(?!\p{L})/iu, "$1ga $2");
    if (/(?:^| )tilaa(?: |$)/.test(s) && /(?:^| )(?:minulle|sinulle|hänelle|meille|teille|heille|kaikille)(?: |$)/.test(s)) r = r.replace(/(?<!\p{L})dilli(?!\p{L})/u, "sadji");
    if (/(?:^| )unohd(?:in|it|imme|itte|ivat)(?: .*)? kotiin$|(?:^| )unohti(?: .*)? kotiin$/.test(s)) r = r.replace(/ (?:ruovttus|ruoktot)(?=\s*[.!?]*\s*$)/u, " ruktui");
    if (/^(?:\S+ )?(?:yksi|kaksi|kolme|neljä|viisi|kuusi|\d+) lippua(?: kiitos| \S+(?:lle|lla|an|en|iin|oon))?$/.test(s) || /(?:^| )(?:juna|bussi|elokuva|lento|konsertti)?lippu\S* (?:maksaa|maksavat)$/.test(s)) r = r.replace(/(?<!\p{L})leavgga(?!\p{L})/u, "bileahta").replace(/(?<!\p{L})leavga(?!\p{L})/u, "bileahtta");
    if (/(?:^| )(?:minulla|sinulla|hänellä|meillä|teillä|heillä|onko \S+) (?:on |ei ole )?varaus$/.test(s)) r = r.replace(/(?<!\p{L})eaktu(?!\p{L})/u, "várašupmi");
    if (/ oikea tie(?: |$)/.test(s)) r = r.replace(/(?<!\p{L})riekta geaidnu(?!\p{L})/u, "rivttes geaidnu");
    // Ei yhtään poroa = ovttage bohcco; ei yhtään rahaa = ii leat ruhta; en ymmärrä yhtään = in ádde maidege (B170-319)
    if (/(?:^| )yhtään(?: |$)/.test(s) && /(?:^| )(?:en|et|ei|emme|ette|eivät|enkö|etkö|eikö)(?: |$)/.test(s)) {
      const mass = /yhtään (?:\p{L}*(?:suomea|saamea|norjaa|englantia|ruotsia|kieltä|ranskaa|saksaa|espanjaa|venäjää|italiaa|japania|kiinaa|viroa)|rahaa|leipää|aikaa|vettä|ruokaa|kahvia|teetä|maitoa|lihaa|lunta|bensaa|bensiiniä|tilaa|voita|suolaa|sokeria|olutta|apua|halua|intoa|kokemusta|järkeä)(?: |$)/u.test(s);
      if (/^(?:se|hän|tämä|tuo|minä|sinä|en|et|emme|ette|he|ne)?(?: ?(?:ei|en|et|emme|ette|eivät))? (?:ole|ollut) yhtään \p{L}+$/u.test(s) && !/tä$|ta$|aa$|ää$/.test(s)) r = r.replace(/ iežas okta (?=\p{L})/u, " veaháge ");
      if (/ iežas okta(?= )/u.test(r)) r = r.replace(/ iežas okta (\p{L}+)/u, (m, x) => { const n = nblRecase(x, ["Sg+Acc", "Sg+Gen"], "Nom"); return n ? `${mass ? "" : " oktage"} ${n}` : ` ${x}`; });
      // En pidä siitä yhtään = In liiko dasa veaháge, ei yhtään kallis = ii leat veaháge divrras (tekstikokoelma)
      if (/ yhtään$/.test(s)) r = r.replace(/ iežas ovtta(?=\s*[.!?]*\s*$)/u, / (?:tiedä|sano|sanonut|tiennyt|näe|nähnyt) yhtään$/.test(s) ? " maidege" : " veaháge");
      r = r.replace(/ iežas (?:ovtta|okta) maidege/u, " maidege").replace(/ (?:maidege|mihkkege) (?=maidege|mihkkege)/u, " ");
      r = r.replace(/ iežas ovtta (?=\p{L})/u, mass ? " " : " ovttage ");
    }
    { const m = /^miltä (se|tämä|tuo|hän) (maistuu|näyttää|haisee|tuoksuu|tuntuu)$/.exec(s), S = m && { se: "dat", "tämä": "dát", tuo: "duot", "hän": "son" }[m[1]]; if (m) return ({ maistuu: `Mo ${S} njaddá`, "näyttää": `Makkár ${S} lea oaidnit`, haisee: `Mo ${S} hakso`, tuoksuu: `Mo ${S} hakso`, tuntuu: `Mo ${S} orru` })[m[2]] + (/[.!?…]+\s*$/.exec(r) || [""])[0]; }
    // Se on raskasta työtä = Dat lea lossa bargu (predikatiivi on nominatiivissa; B170-318)
    { const m = /(?:^| )(?:on|oli|ole|ollut|onko(?: \S+)?|oliko(?: \S+)?) (\S+[aä]) (\S+[aä])$/.exec(s);
      if (m && !/(?:ss[aä]|st[aä]|ll[aä]|lt[aä])$/.test(m[2]) && !/^(?:monta|paljon|useita|kahta|kolmea|jotain|mitään|tätä|sitä|vailla|ilman|täynnä|velkaa|vastaan|kohti)$/.test(m[1]) && !/(?:ss[aä]|ll[aä]|m[aä]ss[aä])$/.test(m[1]) && typeof nblRecase === "function") r = r.replace(/(?<=(?<!\p{L})(?:lea|lei|leat|leamaš|leago (?:dat|dát|duot)|leigo (?:dat|dát|duot)) )(\p{L}+) (\p{L}+)(?=\s*[.!?]*\s*$)/iu, (q, a, b) => { if (/^(?:guokte|golbma|njeallje|vihtta|guhtta|čieža|gávcci|ovcci|čuohti|máŋga|galle|moadde|beal|\p{L}*(?:logi|lohkái|čuođi|duhát))$/iu.test(a)) return q; const n = nblRecase(b, ["Sg+Acc", "Sg+Gen"], "Nom"); return n ? `${a === "buori" ? "buorre" : a} ${n}` : q; }); }
    // Sata poroa = čuohti bohcco, pari kirjaa = moadde girjji (luku + yksikön genetiivi; kenkäpari on bárra)
    if (/(?:^| )(?:sata|pari) \S+[aä](?: |$)/.test(s) && typeof nblRecase === "function") r = r.replace(/(?<!\p{L})(čuohti|bárra|bára) (\p{L}+)(?!\p{L})/iu, (q, a, b) => { if (/^b/i.test(a) && /(?:^| )pari (?:\S*(?:kenk|sukk|hansik|käsin|lapas|housu|suks|saap|silm|sormik|nutuk|sauv))/.test(s)) return q; const n = nblRecase(b, ["Sg+Nom"], "Acc") || (/^b/i.test(a) && !/(?:iid|id)$/.test(b) ? b : null); return n ? `${/^b/i.test(a) ? (a[0] === "B" ? "Moadde" : "moadde") : a} ${n}` : q; });
    // Täällä asui ihmisiä = Dáppe orro olbmot; saamelaisilla on oma lippu = iežaset leavga
    if (/(?:^| )asu(?:i|u|nut)? (?:\S+ )?ihmisiä(?: |$)/.test(s)) r = r.replace(/(?<!\p{L})(orui|orru) ((?:\p{L}+ )?)olbmuid(?!\p{L})/iu, (m, v, x) => `${{ orui: "orro", orru: "orrot" }[v.toLowerCase()] || v} ${x}olbmot`);
    if (/(?:illa|illä|eillä|eilla) (?:on|oli) oma (?!.*(?:nsa|nsä)(?: |$))/.test(s)) r = r.replace(/(?<=(?:in|Sis|sis) (?:lea|lei) )oapmi (?=\p{L})/u, "iežaset ");
    if (/^erotus (?:on|oli|alkaa|alkoi) (?:ensi|viime|huomenna|tänään|eilen|syksyllä|talvella|\S+kuussa|\S+(?:ai|ii|ko|ors|er|au|unnu)ntaina)/.test(s)) r = r.replace(/^Earuhus/u, "Rátkka");
    if (/^(?:\S+ )?koira(?:t|ni|si|mme)? (?:ajaa|ajoi|ajavat|ajoivat)(?: takaa)? (?:\S+ )?(?:poro|jänis|kettu|kissa|jänik|ketu|karhu|sute|susi|hirv|linnu|lintu)/.test(s)) r = r.replace(/(?<!\p{L})(vuodjá|vujii|vudjet|vudje)(?!\p{L})/u, (m) => ({ "vuodjá": "vuojeha", vujii: "vuojehii", vudjet: "vuojehit", vudje: "vuojehedje" })[m]);
    // Oikolukija hylkäsi: on väärä = lea boastut (boasttu vain ennen substantiivia); Ihmiset eivät ole sellaisia = dakkárat
    r = r.replace(/(?<!\p{L})boasttu(?=\s*(?:[.,!?]|$))/u, "boastut").replace(/((?:duvv|juvv))uimmet(?!\p{L})/u, "$1uimet");
    if (/(?:^| )sellais(?:ta|ia)(?: |$)/.test(s)) r = r.replace(/(?<!\p{L})lágana(?!\p{L})/u, "dakkára").replace(/(?<!\p{L})láganat(?!\p{L})/u, "dakkárat");
    // Arvostan ystävyyttäsi = Anán árvvus du ustitvuođa (tekstikokoelma: anán árvvus)
    if (/^(?:minä )?arvostan /.test(s)) r = r.replace(/(?<!\p{L})(Á|á)rvvoštit(?!\p{L})/u, (m, a) => (a === "Á" ? "Anán árvvus" : "anán árvvus"));
    if (/(?:^| )satunnaisesti(?: |$)/.test(s)) r = r.replace(/(?<!\p{L})sahteládje(?!\p{L})/u, "soaittáhagas");
    if (/^(?:(?:yksi|kaksi|kolme|neljä|\d+) )?(?:meno-? ?(?:ja )?-?paluu)?(?:lippu|lippua) \S+(?:an|en|in|on|un|yn|än|ön|lle)(?: kiitos)?$/.test(s)) r = r.replace(/(?<!\p{L})leavga(?!\p{L})/u, "bileahtta").replace(/(?<!\p{L})Leavga(?!\p{L})/u, "Bileahtta").replace(/(?<!\p{L})leavgga(?!\p{L})/u, "bileahta");
    if (/^onko (?:tämä|tuo|se) paikka (?:vapaa|varattu)$/.test(s)) r = r.replace(/(?<!\p{L})báiki(?!\p{L})/u, "sadji");
    // Yksi lippu, kiitos = bileahtta (ei leavga); Paljonko kello on; Vastaa kysymykseen; Tavataan kello viisi; poroerotus; Ei kestä kiittää
    if (/^(?:yksi|kaksi|kolme|neljä|viisi) lippu(?:a)? kiitos$/.test(s)) r = r.replace(/(?<!\p{L})leav(?:ga|gga|ggat)(?!\p{L})/u, (m) => (/^yksi/.test(s) ? "bileahtta" : "bileahta"));
    if (/(?:^| )(?:paljonko|mitä) kello on(?: nyt| äiti| isä| kiitos)?$/.test(s)) r = r.replace(/(?<!\p{L})(?:(M)an ollu|(M)aid|man ollu|maid) diibmu lea/u, (m, a, b) => (a || b ? "Ollugo diibmu lea" : "ollugo diibmu lea"));
    if (/(?:^| )missä (?!(?:hän|se|tämä|tuo|joku|kukaan|mikä) )\p{L}+ on(?: nyt| äiti| isä| kiitos)?$/u.test(s)) r = r.replace(/(?<!\p{L})([Gg]os) (\p{L}+) lea(?=\s*(?:[,.!?]|$)| dál)/u, "$1 lea $2");
    if (/^vastaa (?:kysymy\p{L}+|minulle|hänelle|puhelimeen|viestiin|kirjeeseen)/u.test(s)) r = r.replace(/^(\s*)Vástida(?!\p{L})/u, "$1Vástit");
    if (/^tavataan kello /.test(s)) r = r.replace(/ diimmu (?=\p{L}+)/u, " diibmu ");
    if (/^(?:poro)?erotus (?:alkaa|alkoi|on|loppuu)(?: (?:aamulla|huomenna|illalla|tänään|maanantaina|lauantaina|sunnuntaina|\p{L}+kuussa))?$/u.test(s)) r = r.replace(/^(\s*)Earuhus/u, "$1Rátkin");
    if (/^ei kestä(?: kiittää)?$/.test(s)) r = r.replace(/^(\s*)Ii bistte(?: giitit)?/u, "$1Leage buorre");
    if (/^olen (?:todella |hyvin )?pahoillani$/.test(s)) r = r.replace(/^(\s*)Vuoi váivi/u, "$1Šállošan dan");
    if (/^mitään ei /.test(s)) r = r.replace(/^(\s*)Mihkke (?=ii |eai )/u, "$1Mihkkege ");
    // B170-369: etunimi, joka on myös sana (Satu asuu …)
    { const m = /^(ivan|ole|ellen|sara|tuuli|satu|meri|lumi|ilta|aamu|toivo|rauha|onni|armas|usko|helmi|kukka|pilvi|taimi) (?:asuu|asui|soittaa|soitti|sanoo|sanoi|kertoi|opiskelee|rakastaa|lukee|luki|kirjoittaa|puhuu|heräsi|nukkuu)(?: |$)/.exec(s); if (m) r = r.replace(/^(\s*)(?:Juos in|\p{L}+)/u, `$1${m[1][0].toUpperCase()}${m[1].slice(1)}`); }
    // B170-361: teen (ei teetä), huusi apua, kunpa, muille, kohta menossa, uudestaan, aikuisille, nimeni on
    if (/(?:^| )teen (?:sen|tämän|tuon|tämän|ne|nämä|kaiken|itse|työ\p{L}*)(?: |$)/u.test(s)) r = r.replace(/(?<!\p{L})(d|D)eaja(?=\s|[.!?]|$)/u, (m, c) => (c === "D" ? "Dagan" : "dagan"));
    if (/(?:^| )huusi(?: apua| kovaa|$| \p{L}+(?:lle|ltä))/u.test(s)) r = r.replace(/(?<!\p{L})olgohivsset(?!\p{L})/u, "čuorvvui");
    if (/ kuin (?:voin|voit|voi)$/.test(s)) r = r.replace(/ go vuo(?:ja|jat|ddjá)(?=\s*[.!?]*$)/u, ` go ${/voin$/.test(s) ? "sáhtán" : /voit$/.test(s) ? "sáhtát" : "sáhttá"}`);
    if (/^voi kunpa /.test(s)) r = r.replace(/^(\s*)Vuodja beare/u, "$1Beare");
    if (/^(?:annoit|annoin|annoitte|hän antoi) periksi$/.test(s)) r = r.replace(/^(\s*)(?:Attiidet|Attii|Addet|Adden|Son attii) maŋŋegeaži/u, (m, a) => a + { annoit: "Vuollánit", annoin: "Vuollánin", annoitte: "Vuolláneiddet", "hän antoi": "Son vuollánii" }[s.replace(/ periksi$/, "")]);
    if (/(?:^| )(?:muille|muihin)$/.test(s)) r = r.replace(/ eambbo(?=\s*[.!?]*$)/u, " earáide");
    if (/ (?:joltain|joltakin) muulta$/.test(s)) r = r.replace(/ juoga eambbo(?=\s*[.!?]*$)/u, " soapmásis earás");
    if (/^kukaan muu ei /.test(s)) r = r.replace(/^(\s*)(Giige|Oktage) eambbo /u, "$1$2 eará ");
    if (/ muuta kuin /.test(s)) r = r.replace(/ rievdat go /u, " eará go ");
    if (/(?:^| )en kadu(?: |$)/.test(s)) r = r.replace(/(?<!\p{L})(i|I)n gáhtte(?!\p{L})/u, "$1n gáđa");
    if (/(?:^| )sulje (?:ikkuna|ovi|portti)/.test(s)) r = r.replace(/(?<!\p{L})ruohtu(?= )/u, "gidde");
    if (/(?:^| )istuva(?:n|a)? (?:tyttö|poika|mies|nais|tytö|poja|mieh)/.test(s)) r = r.replace(/(?<!\p{L})negolaš(?= )/u, "čohkkájeaddji");
    if (/ (?:on|olen|olet|olemme|ovat) kohta /.test(s)) r = r.replace(/ báiki(?= \p{L}+(?:min|me)(?!\p{L}))/u, " fargga");
    if (/^islanti (?!on kieli)/.test(s)) r = r.replace(/^(\s*)Islánddagiella/u, "$1Islánda");
    if (/(?:^| )vehnää(?: |$)/.test(s)) r = r.replace(/(?<!\p{L})nissona(?!\p{L})/u, "nisu");
    if (/(?:^| )kirjanne(?: |$)/.test(s)) r = r.replace(/(?<!\p{L})registreret(?: girjjiid)?(?!\p{L})/u, "iežadet girjjiid").replace(/iežadet girjjiid girjjiid/u, "iežadet girjjiid");
    { const m = /^(?:minun )?nimeni on (\p{L}+)$/u.exec(s); if (m) r = `Mu namma lea ${m[1][0].toUpperCase()}${m[1].slice(1)}${(/[.!]+\s*$/.exec(r) || [""])[0]}`; }
    if (/ uudestaan$/.test(s)) r = r.replace(/ iežas ođđasis(?=\s*[.!?]*$)/u, " ođđasis");
    if (/(?:^| )johon (?:luotin|luotan)(?: |$)/.test(s)) r = r.replace(/ masa eapmeoaivvi(?!\p{L})/u, / luotan/.test(s) ? " geasa luohtán" : " geasa luhtten");
    r = r.replace(/(?<!\p{L})dehálaš dehálaš(?!\p{L})/u, "dehálaš");
    if (/^me hävittiin /.test(s)) r = r.replace(/^(\s*)Mii jávke/u, "$1Mii vuoittáhalaimet");
    if (/(?:^| )aikuisille(?: |$)/.test(s)) r = r.replace(/(?<!\p{L})ollis(?!\p{L})/u, "rávisolbmuide"); else if (/(?:^| )aikuista(?: |$)/.test(s)) r = r.replace(/(?<!\p{L})ollis(?!\p{L})/u, "rávisolbmo");
    r = r.replace(/ (mu|du|su|min|din|sin) galledeami lei /u, " $1 galledeapmi lei ");
    if (/^onpa /.test(s)) r = r.replace(/^(\s*)Onpa(?!\p{L})/u, "$1Lea gal");
    // B170-356, -357: viikonlopuksi; juuri nyt; on päässä; kunnasta; hyvässä kunnossa; en nähnyt tuota; teosta
    if (/ viikonlopuksi$/.test(s)) r = r.replace(/ vahkkoloahppa(?=\s*[.!?]*$)/u, " vahkkolohppii");
    if (/(?:^| )juuri nyt(?: |$)/.test(s)) r = r.replace(/(?<!\p{L})(m|M)áddu (dál|dan)(?!\p{L})/u, (m, c, d) => (c === "M" ? "Aiddo " : "aiddo ") + d);
    if (/(?:^| )(?:lakki|hattu|pipo|myssy|kypärä|huivi)(?: |$)/.test(s) && / päässä(?: |$)/.test(s)) r = r.replace(/(?<!\p{L})duohken(?!\p{L})/u, "oaivvis");
    if (/(?:^| )kunnasta(?: |$)/.test(s)) { if (/(?:^| )(?:puhu|kerto|kerro|keskustel|kirjoit|luin |lue|kuul|tied)/.test(s)) r = r.replace(/(?<!\p{L})dievá(?!\p{L})/u, "gieldda birra"); else r = r.replace(/(?<!\p{L})dievá(?!\p{L})/u, "gielddas"); }
    if (/(?:^| )hyvässä kunnossa$/.test(s)) r = r.replace(/ buoris birgehit(?=\s*[.!?]*$)/u, " buori hámis");
    if (/(?:^| )en (?:nähnyt|ole nähnyt|huomannut|löytänyt) tuota$/.test(s)) r = r.replace(/ buvttat(?=\s*[.!?]*$)/u, " duon");
    if (/(?:^| )teosta$/.test(s)) r = r.replace(/ dagu birra(?=\s*[.!?]*$)/u, /^lu(?:in|en|ki|kee)/.test(s) ? " barggu" : " barggu birra").replace(/ dagus(?=\s*[.!?]*$)/u, " barggu");
    // koko viikon = olles vahku; läpäisin kokeen = cevzen; auki kuuteen; toistakaa; avatkaa; karkasi aidasta; kelkkareitti; ei minun vikani
    if (/(?:^| )(?:koko )?viikon(?: |$)/.test(s)) r = r.replace(/(olles vahk|[Áá]djánan vahk|[Áá]djánat vahk|[Áá]djána vahk|[Áá]djánit vahk)ku(?!\p{L})/u, "$1u").replace(/olles vahkku/u, "olles vahku").replace(/vahkku(?=\s*[.!?]*$)/u, "vahku");
    if (/ pitkään aikaan$/.test(s)) r = r.replace(/ guhká áigge(?=\s*[.!?]*$)/u, " guhkes áigái");
    if (/(?:^| )läpäis\p{L}+ (?:kokeen|tentin|testin)/u.test(s)) r = r.replace(/(?<!\p{L})(Č|č)ađa(hin|hit|hii|heimmet|hedje|han)(?= \p{L}+)/u, (m, c, e) => { const x = { hin: "cevzen", hit: "cevzet", hii: "cevzzii", heimmet: "cevzziimet", hedje: "cevze", han: "ceavzán" }[e]; return c === "Č" ? x[0].toUpperCase() + x.slice(1) : x; });
    if (/ auki (?:\p{L}*teen|kuuteen|viiteen|kolmeen|kahteen|yhteen|neljään|seitsemään|kahdeksaan|yhdeksään|kymmeneen)$/u.test(s)) { const t = { kuuteen: "guđa", viiteen: "viđa", kolmeen: "golmma", kahteen: "guovtti", yhteen: "ovtta", "neljään": "njealji", "seitsemään": "čieža", kahdeksaan: "gávcci", "yhdeksään": "ovcci", kymmeneen: "logi" }[s.split(" ").pop()]; if (t) r = r.replace(/ rabas \p{L}+(?=\s*[.!?]*$)/u, ` rabas diibmu ${t} rádjái`); }
    if (/^toistakaa minun (?:perässäni|jälkeeni)$/.test(s)) r = r.replace(/mu maŋŋegeažis/u, "mu maŋŋá");
    if (/^avatkaa kirjanne$/.test(s)) r = r.replace(/^Rahpet (?:iežadet )?\p{L}+/u, "Rahpet iežadet girjjiid");
    if (/ (?:aidasta|aitauksesta|navetasta)$/.test(s) && /(?:^| )karka/.test(s)) r = r.replace(/(?<!\p{L})gárgid(ii|edje) áidása/u, (m, e) => (e === "ii" ? "báhtarii" : "báhtaredje") + " áiddis");
    if (/(?:^| )(?:moottori)?kelkka(?:reitti|ura)(?: |$)/.test(s)) r = r.replace(/\[(?:moottori)?kelkka(?:reitti|ura)\]/iu, (m) => (/^\[\p{Lu}/u.test(m) ? "Skohterluodda" : "skohterluodda"));
    if (/(?:^| )(?:minun|sinun|hänen|meidän|teidän|heidän) vika\p{L}*$/u.test(s)) r = r.replace(/ vihki(?=\s*[.!?]*$)/u, " sivva");
    if (/^oikein hyvä$/.test(s)) r = r.replace(/^Oalle/u, "Hui");
    if (/^varo porokolari(?:a|t|sta)$/.test(s)) r = r.replace(/\[\p{L}+\]/u, "bohccos");
    // Ennen kuin lähdet, syö jotain = bora (käsky); Jokainen sai = Juohkehaš oaččui; kahvista, toiset teestä; siltaa pitkin; olet väärässä
    if (/^(?:ennen kuin|kun|jos) .* syö(?: |$)/.test(s)) r = r.replace(/, borrá(?!\p{L})/u, ", bora");
    if (/^jokainen \p{L}+/u.test(s)) r = r.replace(/^(\s*)Juohke (?=(?:oaččui|bođii|dagai|vulggii|logai|dajai|lea|lei|diehtá|ferte|galgá|sáhttá|oažžu)(?!\p{L}))/u, "$1Juohkehaš ");
    if (/ (?:toiset|muut) teestä$/.test(s)) r = r.replace(/(?:nuppit|earát) deajas/u, "earát dedjii");
    if (/ siltaa pitkin$/.test(s)) r = r.replace(/ šaldi mielde/u, " šalddi mielde");
    // Näin unta sinusta = niegu du birra; Lumi on sulanut = suddan
    if (/(?:^| )unta (?:minusta|sinusta|hänestä|meistä|teistä|heistä)$/.test(s)) r = r.replace(/ niegu (mus|dus|sus|mis|dis|sis)(?!\p{L})/u, (m, a) => ` niegu ${{ mus: "mu", dus: "du", sus: "su", mis: "min", dis: "din", sis: "sin" }[a]} birra`);
    if (/^(?:lumi|jää) on (?:jo )?sulanut$/.test(s)) r = r.replace(/ loškkas/u, " suddan");
    // Kuinka syvä järvi on = Man čieŋal; Maistuuko hyvältä; Pue lämpimästi; Mitä kuuluu perheellesi
    r = r.replace(/^(\s*Man )čiekŋalis(?= \p{L}+ le)/u, "$1čieŋal");
    if (/^maistu(?:u|i|uko|iko)(?: se| tämä)? hyvältä$/.test(s)) r = (/ko(?:$| )/.test(s) ? "Njaddágo dat njálgát" : "Njaddá njálgát") + (/\s*[.!?]*\s*$/.exec(r) || [""])[0];
    if (/^(?:pue|pukeudu) lämpimästi$/.test(s)) r = "Gárvot bures" + (/\s*[.!?]*\s*$/.exec(r) || [""])[0];
    if (/^mitä kuuluu \S+lle(?:si|nne)?$/.test(s) && !/^mitä kuuluu (?:teille|sinulle|hänelle|heille|minulle|meille)$/.test(s)) r = r.replace(/^Maid gullo (du|din) (\p{L}+)/u, (m, a, b) => { const c = { __proto__: null, "bearrašii": "bearrašiin", "eadnái": "etniin", "áhččái": "áhčiin", "vánhemiidda": "vánhemiiguin", "mánáide": "mánáiguin", "viljii": "vieljain", "oabbái": "oappáin" }[b]; return c ? `Mo manná ${a} ${c}` : m; });
    if (/^mitä teille kuuluu$|^mitä kuuluu teille$/.test(s)) r = r.replace(/^Maid gullo didjiide/u, "Mo manná dinguin");
    // Otan saman kuin sinä; Ymmärrätkö mitä sanon; Jäätkö yöksi; Täytän huomenna kymmenen
    if (/(?:^| )saman(?:laisen)? kuin /.test(s)) r = r.replace(/\[saman\]/u, "seamma");
    if (/(?:^| )(?:mitä|mitään) (?:\p{L}+ )?sano(?:n|t|o|mme|tte|vat|in|it|i|imme|itte|ivat)(?!\p{L})/u.test(s)) r = r.replace(/(?<!\p{L})(maid|maidege)((?: \p{L}+)?) (logan|logat|lohká|lohket|lohkabehtet|lohken|logai|lohke)(?!\p{L})/u, (m, a, b, c) => `${a}${b} ${{ logan: "dajan", logat: "dajat", "lohká": "dadjá", lohket: "dadjet", lohkabehtet: "dadjabehtet", lohken: "dadjen", logai: "dajai", lohke: "dadje" }[c]}`);
    if (/^jää\p{L}* (?:\p{L}+ )?yöksi/u.test(s)) r = r.replace(/(?<!\p{L})idja(?!\p{L})/u, "idjii");
    if (/^(?:hän |minä |sinä )?täyt(?:än|ät|tää|in|it|ti)(?: \p{L}+)? (?:\p{L}*toista|yksi|kaksi|kolme|neljä|viisi|kuusi|seitsemän|kahdeksan|yhdeksän|kymmenen|\p{L}*kymmentä\p{L}*)$/u.test(s)) r = r.replace(/(\s*[.!?]*\s*)$/u, " jagi$1");
    // B170-349: Mies, joka tuli, on isäni = …, lea mu áhčči (predikatiivi nominatiivissa)
    r = r.replace(/(?<=, (?:lea|lei|leat|ledje) (?:mu|du|su|min|din|sin) )(áhči|eatni|oappá|vielja|ustiba|nieidda|bártni|máná|isida|eamida|áddjá|áhku|oahpaheaddji|čeazi|eanu|siessá|muoŧá|ránnjá)(?=\s*[.!?]*\s*$)/u, (m) => ({ __proto__: null, "áhči": "áhčči", eatni: "eadni", "oappá": "oabbá", vielja: "viellja", ustiba: "ustit", nieidda: "nieida", "bártni": "bárdni", "máná": "mánná", isida: "isit", eamida: "eamit", "áhku": "áhkku", "čeazi": "čeahci", eanu: "eahnu", "siessá": "siessá", "muoŧá": "muoŧŧá", "ránnjá": "ránnjá" })[m] || m);
    if (/(?<!\p{L})sano(?:nut|neet|a|i|n|t|vat)(?!\p{L}).*(?:mitään|mitä|sen|sitä)(?!\p{L})/u.test(s)) r = r.replace(/(?<!\p{L})lohkan maidege(?!\p{L})/u, "dadjan maidege");
    if (/^jokainen (?:tietää|tuntee|haluaa|osaa|voi|saa|tarvitsee|pitää|näkee|tekee|sanoo|tulee|menee|syö)(?!\p{L})/.test(s)) r = r.replace(/^Juohke (?=\p{L})/u, "Juohkehaš ");
    // B170-329 … -332: kiellon jälkeen iežan; Lapsia ei ollut = Mánát eai lean; En sanonut tuota = In dadjan duon; ovtta minuhta
    r = r.replace(/(?<!\p{L})(in|it|eat|ehpet)((?: (?!ahte|go|gos|gosa|goas|mo|gii|geat|mii|mat|maid|manne|jus|vai|ja|muhto|iige|inge)\p{L}+){1,3}) (mu|du|min|din) (?!(?:lusa|luhtte|haga|dihte|birra|ovddas|ovdii|mielde|maŋis|maŋŋái|bálddas|bokte|ektui|vuostá|badjel|duohkai|mielas|eadni|áhčči)(?!\p{L}))(?=\p{L}{3})/giu, (m, a, b, c) => (({ __proto__: null, in: "mu", it: "du", eat: "min", ehpet: "din" })[a.toLowerCase()] === c && !new RegExp(`(?:^| )${{ mu: "minun", du: "sinun", min: "meidän", din: "teidän" }[c]} `).test(s) ? `${a}${b} ${{ mu: "iežan", du: "iežat", min: "iežamet", din: "iežadet" }[c]} ` : m));
    if (/^(?:\S+ )?\S+(?:ia|iä|ja|jä|ita|itä) ei (?:ole|ollut)(?: |$)/.test(s)) r = r.replace(/^((?:\p{L}+ )?\p{L}+t) ii (lean|leat)(?!\p{L})/u, "$1 eai $2");
    if (/sano\S* (?:tuota|tuon)$/.test(s)) r = r.replace(/(?<!\p{L})lohkan buvttat(?!\p{L})/u, "dadjan duon").replace(/(?<!\p{L})logai duon(?!\p{L})/u, "dajai duon").replace(/(?<!\p{L})lohke duon(?!\p{L})/u, "dadje duon").replace(/(?<!\p{L})buvttat(?=\s*[.!?]|$)/u, "duon");
    r = r.replace(/(?<!\p{L})okta (minuhta|minuhtta|diimmu|diibmu|vahku|vahkku|beaivvi|beaivi|jagi|jahki|mánu|mánnu)(?=\s*[.!?]*\s*$)/u, (m, x) => (/^(?:odota|odotin|odotan|viivyin|viivyn|nukuin|odottaa|odotimme|olin|olimme) /.test(s) ? `ovtta ${({ __proto__: null, minuhtta: "minuhta", diibmu: "diimmu", vahkku: "vahku", beaivi: "beaivvi", jahki: "jagi", "mánnu": "mánu" })[x] || x}` : m));
    r = r.replace(/(?<!\p{L})((?:in|it|ii|eat|ehpet|eai)(?: \p{L}+)?) livččii(?!\p{L})/giu, "$1 livčče");
    if (/ olevansa sairaita$/.test(s)) r = r.replace(/ buohcasiid(?!\p{L})/u, " buohccit");
    if (/ olevansa väsyneitä$/.test(s)) r = r.replace(/ váibasiid(?!\p{L})/u, " váibasat");
    if (/^(?:hyvää|onnellista|iloista) saamelaisten kansallispäivää$/.test(s)) return "Buori sámi álbmotbeaivvi" + (/[.!?…]+\s*$/.exec(r) || [""])[0];
    if (/(?:^| )(?:hyvin|erittäin|todella|tosi|kovasti) kiinnostu(?:nut|neita|neet)(?: |$)/.test(s) && !/ hui /.test(r)) r = r.replace(/(?<!\p{L})(berošt(?:an|at|a|it|ehpet|in|et|ii|eimmet|eiddet|edje))(?!\p{L})/iu, "$1 hui ollu");
    if (/^(?:puhu|puhukaa|voisitko puhua|voitko puhua|voisitteko puhua|voitteko puhua)(?: \S+)? (?:kovempaa|kovempaan|lujempaa|äänekkäämmin)(?: kiitos)?$/.test(s)) r = r.replace(/(?<!\p{L})(?:garrasabbo\p{L}*|garraseappot|garraseabbot)(?!\p{L})/u, "jitnoseabbot");
    if (/^se riittää$/.test(s)) r = r.replace(/^Dat bistá/u, "Dat lea doarvái");
    if (/^se (?:on|oli) (?:minusta|sinusta|hänestä|meistä|teistä|heistä) kiinni$/.test(s)) r = r.replace(/ (mu|du|su|mi|di|si)s gitta(?!\p{L})/u, (m, p) => ` ${{ mi: "min", di: "din", si: "sin" }[p] || p} duohken`);
    if (/ eteesi$| eteen$/.test(s)) r = r.replace(/\[eteesi\]/u, "ovddasguvlui");
    if (/^kaikki tai ei mitään$/.test(s)) r = r.replace(/ii mihkke(?!\p{L})/u, "ii mihkkege");
    if (/^esimerkiksi /.test(s)) r = r.replace(/^Omd\.? /u, "Ovdamearkka dihte ");
    if (/kesää/.test(s)) r = r.replace(/((?<!\p{L})[Vv]uor\p{L}+ )geassi(?!\p{L})/u, "$1geasi");
    if (/^katso(?:n|t|kaa|mme|vat)? .+ perään$/.test(s)) r = r.replace(/ (?:jearahan|bearrái)(?=\s*[.!]*\s*$)/u, "");
    if (/^(?:laita|pane|laittakaa|pankaa) (?:se )?(?:televisio|telkkari|tv|radio|tietokone|valo|valot|lamppu|kone|puhelin) kiinni/.test(s)) r = r.replace(/^Bija (.+) gitta(?!\p{L})/u, "Jáddat $1").replace(/^Bidjet (.+) gitta(?!\p{L})/u, "Jáddadehket $1");
    // Olipa kerran kettu = Lei okte rieban (B170-302)
    if (/^olipa kerran /.test(s)) r = r.replace(/^Olipa oktii /u, "Lei okte ");
  }
  if (typeof r === "string" && tokens.some((x) => /^puolel(?:la|le|ta)$/.test(x.word || ""))) r = r.replace(/(?<!\p{L})nubbi (?=beal(?:de|lai|lái))/u, "nuppi ").replace(/(?<=nuppi )beallai/u, "beallái");
  if (typeof r === "string" && tokens.some((x) => /iksi$/.test(x.word || ""))) r = r.replace(/((?<!\p{L})(?:šadde|leat šaddan|šaddet) (?:hui |nu )?)(\p{L}+)(?=\s*[.!?,]|\s*$)/u, (m, a, w) => { const p = nblAdjCell(w, "Ess"); return p ? a + p : m; });
  if (typeof r === "string") r = r.replace(/(?<!\p{L})ođđasa (?=(?:manima|tableahta|speadjala|geavaheaddjinama|čoahkkima|vovnna|termomehtera|hávi)(?!\p{L}))/u, "ođđa ");
  if (typeof r === "string" && tokens.some((x) => /^ohit(?:ti|tivat|an|in|amme|imme|taa|tavat|tanut|taneet|a)$/.test(x.word || "")) && !tokens.some((x) => /^(?:aika|ajat|vuosi|vuodet|päivä|päivät|elämä|kesä|talvi|hetki|tilaisuus|nuoruus)$/.test(x.word || "")) && !/meattá/u.test(r)) r = r.replace(/((?<!\p{L})(?:[Vv]uj\p{L}*|[Vv]uodj\p{L}*|[Vv]uoj\p{L}*) (?:(?:iežas|ođđa|boares|stuorra|unna|su|mu|du|min) )?\p{L}+)/u, "$1 meattá");
  if (typeof r === "string" && /^(?:pyykki|pyykit)$/.test(tokens[0]?.word || "")) r = r.replace(/(?<=^Biktasat )goiká(?!\p{L})/u, "goiket").replace(/(?<=^Biktasat )lea(?!\p{L})/u, "leat").replace(/(?<=^Biktasat )lei(?!\p{L})/u, "ledje").replace(/(?<=^Biktasat )ii(?!\p{L})/u, "eai").replace(/(?<!\p{L})(njuoskkas|goikkis|goikeas|buhtis|duolvvas)(?!\p{L})/u, (m) => ({ njuoskkas: "njuoskasat", goikkis: "goikásat", goikeas: "goikásat", buhtis: "buhttásat", duolvvas: "duolvasat" })[m]);
  if (typeof r === "string") r = r.replace(/(?<!\p{L})eatnama \[tasalle\]/u, "gutnan");
  // Paras ystäväni = mu buoremus ustit: omistaja superlatiivin eteen
  if (typeof r === "string" && tokens.some((t) => /(?:in|imman|impani|immalle|immalla|paras|parhaan|parhaat|immat)$/.test(t.word || ""))) r = r.replace(/(?<!\p{L})(\p{L}*(?:eamos|amos|amus|emus|umus))(?:at)? (mu|du|su|min|din|sin) (?=\p{L})(?!mielas|oaivila|mielde)/giu, (m, a, p) => { const w = m.trim().split(" ")[0]; return /^\p{Lu}/u.test(w) ? `${p[0].toUpperCase()}${p.slice(1)} ${w.toLowerCase()} ` : `${p} ${w} `; });
  return typeof r !== "string" || !/\p{Lu}{2}\p{Ll}/u.test(r) ? r : r.replace(/(?<![\p{L}\d])(?!USA)(\p{Lu}{2,6})(ssa|ssä|sta|stä|lla|llä|lta|ltä|lle|aan|ään|hon|hen|iin|een|n)(?!\p{L})/gu, (m, a, e) => `${a}${e === "n" ? "" : /^(lle|aan|ään|hon|hen|iin|een)$/.test(e) ? ":i" : ":s"}`);
}
function lauseSentence0(tokens) {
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
    parts.push({ text: s && (t.keep || !/^-|-$/.test(s.form)) ? s.form : `[${t.raw}]`, first: t.sn > 0 && tokens[i - 1]?.sn !== t.sn });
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
    if (tok.pick && tok.analyses?.length > 1 && tok.pick !== tok.analyses[0]) p.r = akey(tok.pick);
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
  const yla = $("lause-view").querySelector(".pl-nayttamo");
  if (!yla.querySelector(".pl-maisema")) yla.insertAdjacentHTML("afterbegin", mvMaisema());
  $("lause-view").hidden = false;
  overlayOpened();  // verkkoversion Takaisin sulkee lauseen (app.js)
  if (!smeTagModel) smeTagLoadModel();
  renderLauseDir();
  lauseClear();
  if (settings.uiLang === "en" && dir === "fi" && typeof enlIndexWarm === "function") setTimeout(enlIndexWarm, 250);
  if (settings.uiLang !== "fi" && dir === "fi" && typeof buildListIndex === "function") setTimeout(() => { try { buildListIndex(); } catch (e) { /* tehdään haussa */ } }, 120);
  setTimeout(lauseEsi, 900);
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
// Ensimmäinen lause ajoi tuhannet säännöt ensimmäistä kertaa yhteen menoon (B170-172: pysähdys kirjoitettaessa). Ne käydään läpi etukäteen
// pienissä paloissa, kun Lause on auki eikä käyttäjä kirjoita. Pala keskeytyy uuden säännön kohdalla (LRX_END) ja seuraava jatkaa siitä, koska
// läpikäydyt säännöt ovat nopeita. Muuttujat palautetaan, joten esivalmistelu ei näy tuloksissa.
const LAUSE_ESI_MS = 12, lauseEsiTehty = {};
function lauseEsiPala(fn, raja = LAUSE_ESI_MS) {
  const s = [NBL_CARDS, NBL_SRC, NBL_COND, NBL_DEPTH, NBL_CHOICE, NBL_ENQ, NBL_ENT, nblNat, lauseNbLast, ENL_WHO, ENL_SUP_SG, ENL_DEF_NEXT, ENL_POS, ENL_A_NEXT, ENL_PURE], dyn = [...ENL_NB_DYN], paikat = [...LAUSE_PLACE_RAW];
  LRX_END = raja ? performance.now() + raja : 0;
  try { fn(); return true; } catch (e) { return e !== LRX_SEIS; } finally {  // muu virhe: osa jää väliin, lause itse toimii kuten ennen
    LRX_END = 0; [NBL_CARDS, NBL_SRC, NBL_COND, NBL_DEPTH, NBL_CHOICE, NBL_ENQ, NBL_ENT, nblNat, lauseNbLast, ENL_WHO, ENL_SUP_SG, ENL_DEF_NEXT, ENL_POS, ENL_A_NEXT, ENL_PURE] = s;
    ENL_NB_DYN.clear(); dyn.forEach((x) => ENL_NB_DYN.add(x)); LAUSE_PLACE_RAW.clear(); paikat.forEach((x) => LAUSE_PLACE_RAW.set(...x));
  }
}
function* lauseEsiTyo(kieli) {
  const en = kieli === "en", x = en ? "i am here" : "jeg er her", S = en ? "I am here" : "Jeg er her", D = "Mun lean dáppe";
  const osat = [() => nblVertailuRules(x, en), () => nblInfRules(x, en), () => nblTriple(x, en), () => (en ? enlEveryday(x) : nblEveryday(x)), () => { if (en) NBL_SRC = "eng"; nblBothFix(D, x); }, () => { if (en) NBL_SRC = "eng"; nblPolish(D, x); },
    () => (en ? lauseEnTranslate(S, {}) : lauseNbTranslate(S, {}))];
  for (const fn of osat) for (let n = 0; n < 80; n++) { const valmis = lauseEsiPala(fn); yield; if (valmis) break; }
}
function lauseEsi() {
  const k = settings.uiLang;
  if (k === "fi" || lauseDir() !== "fi" || lauseEsiTehty[k] || typeof lauseEnTranslate !== "function") return;
  lauseEsiTehty[k] = 1;
  taustatyo(lauseEsiTyo(k), (ok) => { if (!ok) lauseEsiTehty[k] = 0; });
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
    const cls = !tok.known ? "unk" : s && !s.exact ? "approx" : "";  // epävarmalla myös merkki, ei vain väri
    return `<button type="button" class="lause-chip ${cls}" data-i="${i}"><span class="lc-fin">${esc(tok.raw)}${cls === "approx" ? `<span class="lc-m" title="${esc(t("lauseApprox"))}"><span aria-hidden="true">≈</span><span class="sr-only"> (${esc(t("lauseApprox"))})</span></span>` : ""}</span>` +
      (s ? `<span class="lc-sme">${esc(s.form || "–")}</span><span class="lc-base">${esc(s.base)}</span>`
         : `<span class="lc-sme">?</span><span class="lc-base">${esc(t("lauseUnknown"))}</span>`) + "</button>";
  }).join("");
  $("lause-clear").hidden = !$("lause-input").value;
  lauseGrow();
  // Tuntematon sana hakasulkeissa, kuten norjassa ja englannissa (käyttäjä 26.12.); ennen koko lause jäi pois.
  // Vähintään yhden sanan on käännyttävä, muuten tulos olisi pelkkä kirjoitettu teksti.
  const ready = tokens.some((tok) => !tok.punct && !tok.skip && (tok.neg || tok.name || tok.num || tok.post != null || tok.fix || tok.choice));  // fix ilman sanakirjan vastinetta: huomenta = iđit, vuonna = jagi (yötesti 2026-12-03)
  $("lause-result").hidden = !ready;
  if (ready) $("lause-sme").textContent = lauseSentence(tokens.filter((tok) => !tok.skip));
  $("lause-sanat").hidden = !$("lause-chips").firstChild;
  $("lause-pop").hidden = true;
}

function lauseOpenChip(i) {
  const tok = lause.tokens[i], pop = $("lause-pop"), sama = pop.dataset.i === String(i) && lause.popVal;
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
    html = lauseHead(`${esc(tok.raw)} = ${esc(tok.pick.base)}${esc(cell)}${tok.clitic ? " + -" + esc(tok.clitic) : ""}`, tok.choice ? lauseSamiForm(lause.tokens, i)?.form : "") + muoto + readings +
      (muoto || readings ? `<p class="lp-sub">${esc(t("lauseSamiWord"))}</p>` : "") +
      tok.candidates.map((c, k) => `<div class="lp-row"><label><input type="radio" name="lp" value="${k}"${c === tok.choice ? " checked" : ""}>` +
        `<span><b>${esc(c.sme_lemma)}</b> <span class="muted small">${esc(c.pos)}</span>` +
        `<span class="lp-gloss">${esc(lauseGloss(c.id))}</span></span></label>` +
        `<button type="button" class="lp-info" data-k="${k}" aria-label="${esc(t("lauseCheckWord"))}" title="${esc(t("lauseCheckWord"))}">i</button></div>`).join("") + (tok.choice ? lauseKorttiRivi(tok.choice) : "");
  } else {
    const sug = lauseSuggestions(tok.word);
    html = lauseHead(`${esc(tok.raw)}: ${esc(t("lauseDidYouMean"))}`) +
      sug.map((w) => `<label><input type="radio" name="lp" data-word="${esc(w)}"> ${esc(w)}</label>`).join("") +
      `<label><input type="radio" name="lp" data-skip="1"> ${esc(t("lauseSkip"))}</label>` +
      `<button type="button" class="chip-btn lp-search" data-q="${esc(tok.raw)}">${esc(t("lauseSearchWord", tok.raw))}</button>`;
  }
  pop.innerHTML = html;
  pop.dataset.i = i; delete pop.dataset.nb;
  pop.setAttribute("aria-label", tok.raw);
  pop.hidden = false;
  // Valinnan jälkeen valikko piirtyy uudelleen: sama kohta ja sama valinta kohdistettuna
  if (sama) { pop.scrollTop = sama.y; pop.querySelector(`[name="${sama.nimi}"]:checked, select[name="${sama.nimi}"]`)?.focus({ preventScroll: true }); }
  lause.popVal = null;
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
  try { const n0 = lauseNewWords(head), t0 = performance.now(); const tk = lauseSmeUi(head, {}).toks; sm = tk.filter((x) => !x.unknown && !(x.punct && !x.clean) && /\p{L}/u.test(x.clean || "")).length + (/^\s*\p{L}{3,} go /u.test(head) && /\p{L}{3,}go$/iu.test(tk[0]?.clean || "") ? 1 : 0);  /* Boahtá go = yhdistetty Boahtágo: kaksi sanaa */ if (n0 >= 2) lauseSmeRate = Math.max(lauseSmeRate, (performance.now() - t0) / n0); } catch (e) { /* tuntematon */ }
  // Vähintään puolet sanoista tunnistettava (sweep 09.12.: suomenkielinen teksti norjan käyttöliittymässä -> "näyttää norjalta", kun luen + ja tunnistettiin)
  const words = (head.match(/\p{L}+/gu) || []).length, half = (k) => k * 2 >= words;
  const g = sm > own && half(sm) ? "sme" : own > sm && half(own) ? "fi" : null;
  return g === lauseDir() ? null : g;
}
function lauseGuessShort(text) {
  if ((text.match(/\p{L}+/gu) || []).length < 2 || lauseDir() === "sme" || !(text.match(/[\p{L}\p{M}]+/gu) || []).some((w, i) => /[áčđŋŧ]/i.test(w) && (!i || /^\p{Ll}/u.test(w)))) return null;  // Hei Máhtte ei riitä
  try { return lauseSmeUi(text, {}).toks.every((x) => !x.unknown || (x.punct && !x.clean)) ? "sme" : null; } catch (e) { return null; }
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
// Norjaksi ja englanniksi arvaus kääntää lauseen myös saamesta: omana palanaan käännöksen piirron jälkeen, ettei jumi veny (OnePlus 29.12.)
function lauseNoteLater(id) {
  const text = $("lause-input").value;
  if (!lauseNbOwn() || !text.trim() || /[áčđŋšŧžæøå]/i.test(text)) { lauseSwitchNote(); return; }
  // Vasta, kun kirjoitus on tauolla: arvaus vie hitaalla puhelimella lähes sekunnin (B170-172)
  setTimeout(() => rauhassa(() => { if (id === lauseJob && $("lause-input").value === text) lauseSwitchNote(); }, 900), 60);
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
  $("lause-view").classList.toggle("lause-wrongdir", !el.hidden);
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
  if ($("lause-count")) $("lause-count").textContent = `${lauseMaxText(el.value.length)} / ${lauseMaxText(max)}`;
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

// Valikon otsikkorivi: saamen muoto lauseessa, sanan tulkinta, kaiutin ja sulkemisrasti
function lauseHead(html, form = "") {
  return `<div class="lp-top"><div class="lp-t">${form ? `<b class="lp-muoto" lang="se">${esc(form)}</b>` : ""}<p class="lp-head">${html}</p></div>` +
    (form ? `<button type="button" class="speak-btn lp-speak" data-say="${esc(form)}" title="${esc(t("listen"))}" aria-label="${esc(`${t("listen")}: ${form}`)}">${SPEAK_ICON}</button>` : "") +
    `<button type="button" class="lp-close" aria-label="${esc(t("close"))}" title="${esc(t("close"))}">×</button></div>`;
}
const lauseKorttiRivi = (c) => `<button type="button" class="lp-kortti" data-id="${c.id}" data-w="${esc(c.sme_lemma)}"><span class="ark-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="4" y="5" width="16" height="14" rx="3"/><path d="M8 10h8M8 14h5"/></svg></span>` +
  `<span class="ark-t"><b>${esc(t("lauseFullCard"))}</b><small><span lang="se">${esc(c.sme_lemma)}</span> · ${esc(t("lauseCardAll"))}</small></span>${typeof MV_NUOLI === "string" ? MV_NUOLI : ""}</button>`;
// Koko sanakortti; takaisin-ele palaa lauseeseen
function lauseAvaaKortti(id, lemma) {
  $("lause-card").hidden = true;
  $("lause-view").hidden = true;
  search(lemma, Math.max(queryDatabase(lemma).findIndex((r) => r.id === id), 0));
  lauseReturnHash = location.hash;
}

// Sanan valikko kiinni: sama sana uudelleen, rasti, tekstikenttä tai tyhjä kohta näkymässä
function lauseClosePop() {
  const b = $("lause-pop").contains(document.activeElement) && document.querySelector(".lause-chip.open");
  $("lause-pop").hidden = true;
  for (const x of document.querySelectorAll(".lause-chip.open")) x.classList.remove("open");
  if (b) b.focus({ preventScroll: true });
}
// Napautettu sana jää näkyviin alareunan ikkunan yläpuolelle: sivulle tilaa ikkunan verran ja vieritys tarvittaessa
function lauseNakyviin() {
  const view = $("lause-view"), sh = [$("lause-pop"), $("sent-sheet")].find((x) => !x.hidden && view.contains(x));
  view.style.paddingBottom = sh ? sh.offsetHeight + "px" : "";
  const b = sh && view.querySelector(".lause-chip.open, .sent-chip.on"); if (!b) return;
  const k = view.getBoundingClientRect().height / view.offsetHeight || 1, yli = b.getBoundingClientRect().bottom - sh.getBoundingClientRect().top;
  if (yli > -10) view.scrollBy({ top: yli / k + 12 });
}

// Saamen sanan lyhyt käännös valikkoon (käyttöliittymän kieli, varalla suomi): galles  mihin kellonaikaan, monelta
function lauseGloss(id) {
  const rows = all(`SELECT lang, translations FROM meanings WHERE word_id = ? AND lang IN (?, 'fin') ORDER BY rowid`, [id, uiTransLang()]);
  const pick = rows.filter((r) => r.lang === uiTransLang());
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
  card.querySelector(".lcard-open").onclick = () => lauseAvaaKortti(c.id, word.sme_lemma);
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
      input.value = shown.trim().replace(/\s+/g, " ").slice(0, lauseMax());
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
    const say = e.target.closest("[data-say]"), k = e.target.closest(".lp-kortti");
    if (say) speak(say.dataset.say, say);
    if (k) { lauseClosePop(); return lauseAvaaKortti(Number(k.dataset.id), k.dataset.w); }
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
        if (v.length > LAUSE_SLOW_LEN && !lauseSmeRate) { const probe = (v.match(/\S+/g) || []).slice(0, 1).join(" "), n0 = Math.max(1, lauseNewWords(probe)), t0 = performance.now(); try { lauseSmeUi(probe, {}); } catch (e) { /* tuntematon */ } lauseSmeRate = (performance.now() - t0) / n0 * 1.5; }
        if (v.length > LAUSE_SLOW_LEN && (lauseSmeSlow || lauseNewWords(v) * lauseSmeRate > 1500)) { $("lause-go-row").querySelector("span").textContent = t("lauseGoNote"); $("lause-go-row").hidden = false; lause.goStale = true; lause.goText = v; try { localStorage.setItem(lauseKey("sme"), v); } catch (e) { /* yksityinen tila */ } return; }
        return lauseSmeGo(id);
      }
      if ($("lause-input").value === lause.parsedText) return;
      if (!lauseNbOwn()) lause.tokens = lauseParseRestoring($("lause-input").value);
      renderLause();
      lauseSave();
      lauseNoteLater(id);
    }, lauseDir() === "sme" && $("lause-input").value.length > 120 ? 700 : 300);  // pitkä saamenkielinen teksti: odotetaan kirjoitustaukoa pidempään
  };
  // Puhelimen näppäimistö: viimeinen sana voi olla vielä kesken (alleviivattu), joten luetaan myös sanan valmistuttua
  $("lause-input").oninput = () => { $("lause-clear").hidden = !$("lause-input").value; lausePrevShow(); lauseLimitNote(); lauseGrow(); reparse(); };
  if ($("lause-prev")) $("lause-prev").querySelector("button").onclick = () => {
    let p = "";
    try { p = localStorage.getItem(lauseKey(lauseDir()) + "-prev") || ""; } catch (e) { /* yksityinen tila */ }
    if (!p.trim()) return;
    lauseAseta(p);
  };
  $("lause-esim").onclick = (e) => { const b = e.target.closest("button"); if (b) { lauseAseta(b.textContent); tapGuard(); } };
  // × tyhjentää lauseen, sanojen valinnat ja tallennetun lauseen; kenttä saa kohdistuksen (näppäimistö auki)
  $("lause-go").onclick = () => {  // Käännä: pitkä teksti tai peruttu käännös; latausmerkki näkyy ennen raskasta käännöstä
    clearTimeout(timer);
    lauseLater((id) => {
      if (lauseDir() === "sme") return lauseSmeGo(id);
      if (!lauseNbOwn()) lause.tokens = lauseParseRestoring($("lause-input").value);
      renderLause(); lauseSave(); lauseNoteLater(id);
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
      if (!x || x.cands.length < 2 && !x.chosen?.id) return;
      if (!pop.hidden && pop.dataset.nb === nb.dataset.nb) { lauseClosePop(); return; }
      pop.dataset.nb = nb.dataset.nb; delete pop.dataset.i;
      pop.setAttribute("aria-label", x.raw);
      pop.innerHTML = lauseHead(esc(x.raw), x.chosen.sme_lemma) + (x.cands.length > 1 ? `<p class="lp-sub">${esc(t("lauseNbPick", x.raw))}</p><div class="lp-vaihto">` + x.cands.map((c) =>
        `<button type="button" class="chip-btn lnb-alt" data-id="${c.id}" aria-pressed="${c.id === x.chosen.id}" lang="se">${esc(c.sme_lemma)}</button>`).join("") + `</div>` : "") + (x.chosen.id ? lauseKorttiRivi(x.chosen) : "");
      for (const b of document.querySelectorAll(".lause-chip")) b.classList.toggle("open", b === nb);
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
  // Näppäimistöllä avattu valikko saa kohdistuksen; tila sivun alareunaan valikon mukaan
  $("lause-chips").addEventListener("click", (e) => { if (!e.detail && !$("lause-pop").hidden) $("lause-pop").focus({ preventScroll: true }); });
  const mo = new MutationObserver(lauseNakyviin);
  for (const x of [$("lause-pop"), $("sent-sheet")]) mo.observe(x, { attributes: true, attributeFilter: ["hidden"], childList: true });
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
    lause.popVal = { y: $("lause-pop").scrollTop, nimi: r.name };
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
