/* Mitä uutta (käyttäjä 31.12.2026): kerran ensimmäisellä avauksella päivityksen jälkeen.
   1. uudet asiat yhdellä sivulla, 2. valikkojen kielen äänten lataus ja turhien äänipakettien poisto, 3. hakukielet (vain englanninkieliset
   valikot). Uusi käyttäjä ei näe tätä koskaan, eikä palautettu varmuuskopio tuo sitä takaisin: merkintä on laitteen oma.
   Avattavissa uudelleen aloitussivun ?-ohjeesta. Mitään ei ladata tai poisteta ilman painallusta.
   satni-uutta: "1.7.0" = nähty, "1.7.0:kesken" = avattu, mutta vaiheita jäi (jatkuu aloitussivun kortista), "1.7.0:kortti2" ja
   ":kortti1" = nähty, ja aloitussivun kortti näkyy vielä kahdella tai yhdellä avauskerralla (käyttäjä 31.12.). */
"use strict";
const UU_V = "1.7.0", UU_KEY = "satni-uutta", UU_KESKEN = UU_V + ":kesken", UU_K2 = UU_V + ":kortti2", UU_K1 = UU_V + ":kortti1";
const UU_TEXTS = {
  fi: {
    title: "Mitä uutta", koti: ["Oma aloitussivu", "Valitse, mitä aloitussivulla näkyy ja missä järjestyksessä.", "Muokkaa"],
    sapmi: ["Sápmi", "Kartta, jossa on noin 39 000 paikan nimi, ja tarinoita paikoista.", "Avaa kartta"],
    peli: ["Uusia pelejä", "Kuvat, Puuttuva sana ja Paikannimet. Peleistä voi nyt voittaa myös pokaaleja.", "Katso pelit"],
    aanet: ["Äänet", "Suomen, norjan ja englannin äänet ovat nyt erillinen lataus, joten sovellus vie vähemmän tilaa. Saamen äänet ovat mukana."],
    sanasto: ["Uusia sanastoja", "Esimerkiksi Kulkuneuvot, Rakennukset ja Soittimet. Sanat voi kuunnella saameksi.", "Katso sanastot"],
    kaikki: "Kaikki muutokset", valmis: "Valmis", vAanet: "Äänet", aaniS: "äänet", lataa: (l) => `Lataa ${l} äänet`, lataaS: (s) => `${s}. Sanastoihin ja harjoituksiin, myös ilman verkkoa.`,
    turhat: "Äänet, joita et käytä", pois: (n) => `Poista ${n} tältä laitteelta`, poisS: (n) => `Poista ladatut saamen sanat: ${n}`, poisA: (k, s) => `Käytössä on ${k}. Vapauttaa ${s}, ja voit ladata äänet uudelleen.`,
    bLataa: (s) => `Lataa (${s})`, bPois: (s) => `Poista valitut (${s})`, bMol: "Lataa ja poista valitut", ei: "Ei nyt", poistettu: "Valitut äänet poistettu", foot: "Lataus jatkuu taustalla. Äänet voi ladata ja poistaa myös myöhemmin asetuksissa.",
    uusi: "Mitä uutta versiossa " + UU_V, katso: "Katso", kortti: "Mitä uutta: vielä jäljellä", kAanet: "äänet", kKielet: "hakukielet", jatka: "Jatka", sulje: "Sulje",
  },
  nb: {
    title: "Nyheter", koti: ["Din egen startside", "Velg hva startsiden viser, og i hvilken rekkefølge.", "Tilpass"],
    sapmi: ["Sápmi", "Et kart med rundt 39 000 stedsnavn, og fortellinger om steder.", "Åpne kartet"],
    peli: ["Nye spill", "Bilder, Ordet som mangler og Stedsnavn. Nå kan du også vinne pokaler.", "Se spillene"],
    aanet: ["Lyder", "De finske, norske og engelske lydene lastes nå ned separat, så appen tar mindre plass. De samiske lydene følger med."],
    sanasto: ["Nye ordlister", "For eksempel kjøretøy, bygninger og musikkinstrumenter. Du kan høre ordene på samisk.", "Se ordlistene"],
    kaikki: "Alle endringer", valmis: "Ferdig", vAanet: "Lyder", aaniS: "lydene", lataa: (l) => `Last ned ${l} lydene`, lataaS: (s) => `${s}. Til ordlister og øvelser, også uten nett.`,
    turhat: "Lyder du ikke bruker", pois: (n) => `Slett ${n} fra denne enheten`, poisS: (n) => `Slett nedlastede samiske ord: ${n}`, poisA: (k, s) => `Du bruker ${k}. Frigjør ${s}, og du kan laste ned lydene på nytt.`,
    bLataa: (s) => `Last ned (${s})`, bPois: (s) => `Slett valgte (${s})`, bMol: "Last ned og slett valgte", ei: "Ikke nå", poistettu: "De valgte lydene er slettet", foot: "Nedlastingen fortsetter i bakgrunnen. Du kan også laste ned og slette lyder senere i innstillingene.",
    uusi: "Nytt i versjon " + UU_V, katso: "Se", kortti: "Nyheter: dette gjenstår", kAanet: "lyder", kKielet: "søkespråk", jatka: "Fortsett", sulje: "Lukk",
  },
  en: {
    title: "What’s new", koti: ["Your own home page", "Choose what it shows, and in which order.", "Arrange it"],
    sapmi: ["Sápmi", "A map with about 39,000 place names, and stories about places.", "Open the map"],
    peli: ["New games", "Pictures, Missing word and Place names. You can now win trophies too.", "See the games"],
    aanet: ["Sounds", "The Finnish, Norwegian and English sounds are now a separate download, so the app takes less space. The Sámi sounds are included."],
    sanasto: ["New word lists", "For example vehicles, buildings and musical instruments. You can hear the words in Sámi.", "See the word lists"],
    kaikki: "All changes", valmis: "Done", vAanet: "Sounds", aaniS: "sounds", lataa: (l) => `Download ${l} sounds`, lataaS: (s) => `${s}. For word lists and practice, also offline.`,
    turhat: "Sounds you don’t use", pois: (n) => `Remove ${n} from this device`, poisS: (n) => `Remove downloaded Sámi words: ${n}`, poisA: (k, s) => `You use ${k}. Frees ${s}, and you can download the sounds again.`,
    bLataa: (s) => `Download (${s})`, bPois: (s) => `Remove selected (${s})`, bMol: "Download and remove selected", ei: "Not now", poistettu: "The selected sounds were removed", foot: "The download continues in the background. You can also download and remove sounds later in the settings.",
    uusi: "What’s new in version " + UU_V, katso: "See", kortti: "What’s new: still to do", kAanet: "sounds", kKielet: "search languages", jatka: "Continue", sulje: "Close",
  },
};
const uuT = () => UU_TEXTS[settings.uiLang] || UU_TEXTS.fi;
const uuTila = () => { try { return localStorage.getItem(UU_KEY); } catch (e) { return UU_V; } };  // ilman tallennusta ei näytetä joka käynnistyksellä
// Meneekö merkintä talteen? Täysi tallennustila: sivua ei avata, muuten se tulisi joka kerta uudelleen
const uuMerkitse = (v) => { try { localStorage.setItem(UU_KEY, v); return localStorage.getItem(UU_KEY) === v; } catch (e) { return false; } };

// --- Mitä vaiheita on jäljellä ---
// Ladatut äänet, jotka eivät ole käytössä: sanastojen äänipaketit ja saamen sanojen paketit. Käytössä olevaa ääntä ei tarjota koskaan
async function uuTurhat() {
  const kaytossa = new Set([VOICES[settings.voice] || "biret", window.vpVoice?.() || "biret"]), out = [];
  if (typeof caches === "undefined") return out;
  try {
    for (const v of VP_PACKS) {
      if (kaytossa.has(v) || vpRun[v] || !(await cacheHas("satni-voice-" + v))) continue;
      const n = (await vpHave(v)).size; if (!n) continue;
      if (typeof sayIndexReady === "function") await sayIndexReady();
      out.push({ k: "p", v, koko: VP_SIZE[v] * Math.min(1, n / Math.max(1, vpFiles(v).length)) });
    }
    if (await cacheHas(SW_CACHE)) {
      const h = await swHave();
      for (const v of SW_VOICES) if (!kaytossa.has(v) && !swAc[v] && h[v].size) out.push({ k: "s", v, koko: h[v].size * swClip(v, swState()[v]) });
    }
  } catch (e) { /* ei luettavissa: ei tarjota */ }
  return out.filter((x) => x.koko >= 1e6);  // muutama yksittäinen ääni ei ole kysymyksen arvoinen (testi 31.12.: 70 kt)
}
const uuLataus = () => { const l = laUi(); return laCan() && harjAvailable() && !(devVoiceMain() && dvInfo(l)) && !laState.ok[l] && !laRun?.langs.includes(l) ? l : ""; };
let uuKortti = "", uuUusi = false, uuAuki = null, uuOdottaa = false;
async function uuVaiheet() {
  await window.laReady;
  dvReady(laUi());  // laitteen ääni selviää, kun käyttäjä lukee uutuuksia
  const lataus = uuLataus(), turhat = await uuTurhat();
  return { lataus, turhat, lista: [lataus || turhat.length ? "aanet" : "", settings.uiLang === "en" ? "kielet" : ""].filter(Boolean) };
}
// Muut itsestään avautuvat ikkunat (BETA-ilmoitus, puuttuvan äänipaketin kysymys) odottavat tätä (app.js jokinAuki)
window.uuttaOdottaa = () => uuOdottaa || !!uuAuki;

// uusi: sivu avautui itse päivityksen jälkeen, joten aloitussivulle jää kortti täksi kerraksi ja kahdeksi seuraavaksi avaukseksi
function uuValmis(uusi = false) {
  uuMerkitse(uusi ? UU_K2 : UU_V); uuKortti = ""; uuUusi = uusi;
  try { if (uusi) sessionStorage.setItem(UU_KEY, "1"); else sessionStorage.removeItem(UU_KEY); } catch (e) { /* sivun uudelleenlataus lasketaan silloin avaukseksi */ }
  if (typeof laState !== "undefined" && laDl) { laState.ask[laUi()] = 1; laSave(); }  // korvaa erillisen kysymyksen äänistä
  if ($("home-box")) renderHome();
}
// Aloitussivun kortti: vaiheet, jotka jäivät, kun sivulta avattiin toinen paikka tai sovellus suljettiin kesken
window.uuttaKortti = () => {
  if (uuAuki || !uuKortti && !uuUusi) return "";
  const T = uuT();
  if (!uuKortti) return `<div class="home-card la-card uu-kortti uu-uusi"><div class="la-tx"><b>${esc(T.uusi)}</b></div><button type="button" class="chip-btn primary" data-uu-katso aria-label="${esc(T.katso + ": " + T.uusi)}">${esc(T.katso)}</button><button type="button" class="la-x" data-uu-sulje aria-label="${esc(T.sulje)}">✕</button></div>`;
  const mitka = uuKortti.split(",").map((x) => T[x === "aanet" ? "kAanet" : "kKielet"]).join(", ");
  return `<div class="home-card la-card uu-kortti"><div class="la-tx"><b>${esc(T.kortti)}</b><small>${esc(mitka)}</small><span class="la-bs"><button type="button" class="chip-btn primary" data-uu-jatka>${esc(T.jatka)}</button></span></div><button type="button" class="la-x" data-uu-sulje aria-label="${esc(T.sulje)}">✕</button></div>`;
};
document.addEventListener("click", (e) => {
  if (e.target.closest?.("[data-uu-jatka]")) { e.stopPropagation(); tapShown(450); avaaUutta(true); }
  else if (e.target.closest?.("[data-uu-katso]")) { e.stopPropagation(); tapShown(450); avaaUutta(); }
  else if (e.target.closest?.("[data-uu-sulje]")) { e.stopPropagation(); tapGuard(450); uuValmis(); }
}, true);

// --- Sivu ---
async function avaaUutta(jatko = false, itse = false) {
  if (uuAuki) return;
  const d = uuAuki = document.createElement("dialog");  // varattu heti: kaksoisnapautus ei avaa toista
  const V = await uuVaiheet();
  if (jatko && !V.lista.length) { uuAuki = null; uuValmis(); return; }
  if (document.querySelector("dialog[open]")) { uuAuki = null; return false; }
  d.id = "uutta-dlg"; d.className = "sivu-dlg pl-varit uutta-dlg";
  document.body.appendChild(d);
  let nyt = -1, siirtyi = false;  // -1 = uutuudet, muuten V.lista:n vaihe
  const T = uuT(), alku = jatko ? 0 : -1;
  const kehys = (nappi, nimi, pikku, sisus) => {
    d.innerHTML = `<div class="lause-yla"><div class="pl-nayttamo pl-matala">${mvMaisema()}<div class="lause-head"><button type="button" class="chip-btn" data-uu="pois" aria-label="${esc(nappi === "✕" ? T.sulje : t("back"))}">${nappi}</button><h2 id="uu-h" tabindex="-1">${esc(nimi)}${pikku ? `<small>${esc(pikku)}</small>` : ""}</h2></div></div></div><div class="sivu-sisus">${sisus}</div>`;
    d.setAttribute("aria-labelledby", "uu-h");
  };
  const valmis = () => { siirtyi = true; uuAuki = null; d.close(); uuValmis(itse); };
  const seuraava = () => { if (nyt + 1 < V.lista.length) { tapGuard(); nayta(nyt + 1); } else valmis(); };
  const takaisin = () => { if (nyt > alku) { tapGuard(); nayta(nyt - 1); } else valmis(); };
  // Paikka avautuu, ja jäljelle jääneet vaiheet jäävät kortiksi aloitussivulle
  const paikkaan = (fn) => {
    siirtyi = true; uuAuki = null; d.close();
    if (V.lista.length) { uuKortti = V.lista.join(","); renderHome(); } else uuValmis(itse);
    omClickGuard = 0; tapShown(450); setTimeout(() => whenOverlayHistoryIdle(fn), 0);
  };
  window.uuttaTakaisin = () => { if (!d.open) return false; takaisin(); return true; };
  const rivi = (id, kuva, vari, [nimi, teksti, linkki]) => `<${linkki ? `button type="button" data-uu="${id}"` : "div"} class="uu-rivi"><span class="pl-kuva" style="--t: var(--t${vari})" aria-hidden="true">${kuva}</span><span class="uu-t"><b${id === "sapmi" ? ' lang="se"' : ""}>${esc(nimi)}</b><small>${esc(teksti)}</small>${linkki ? `<span class="uu-l">${esc(linkki)} ›</span>` : ""}</span></${linkki ? "button" : "div"}>`;
  const kuva = (f) => `<img src="${f}" alt="" width="144" height="144" decoding="async">`;
  function uutuudet() {
    kehys("✕", T.title, "Sátni FST " + UU_V, `<div class="set-card uu-lista">${rivi("koti", mvIk("koti"), 4, T.koti)}${rivi("sapmi", KOTI_KARTTA, 3, T.sapmi)}` +
      `${settings.game !== false ? rivi("peli", kuva("kuvat/peli/njoammil.webp"), 6, T.peli) : ""}${laDl ? rivi("", kuva("kuvat/osiot/aani.webp"), 1, T.aanet) : rivi("sanasto", kuva("kuvat/osiot/kulkuneuvot.webp"), 1, T.sanasto)}</div>` +
      `<button type="button" class="sv-paa" data-uu="jatka">${esc(V.lista.length ? t("klGo") : T.valmis)}</button>` +
      `<a class="uu-kaikki" href="https://github.com/sombyduodji/satni-fst/blob/${channelTag(window.SATNI_VERSION) ? "dev" : "main"}/CHANGELOG${{ fi: ".fi", nb: ".nb" }[settings.uiLang] || ""}.md" target="_blank" rel="noopener">${esc(T.kaikki)}</a>`);
  }
  const valitut = new Set(V.lataus ? ["lataa"] : []);
  function aanet() {
    const koko = V.lataus ? laFmt([V.lataus]) : "", nyky = capitalize(window.vpVoice?.() ? SW_NAME[window.vpVoice()] : "Biret");
    const r = (id, nimi, teksti) => `<label class="kl-row"><span class="kl-t"><b>${esc(nimi)}</b><small>${esc(teksti)}</small></span><input type="checkbox" class="kl-box" data-uu-v="${id}"${valitut.has(id) ? " checked" : ""}></label>`;
    kehys("←", T.vAanet, "", (!V.lataus ? "" : `<p class="uu-johd">${esc(laT("nowD"))}</p>` + (dvCan(V.lataus) ? `<h3 class="set-h" id="uu-av">${esc(capitalize(laT("ofs")[V.lataus]) + " " + T.aaniS)}</h3><div class="kl-list" role="radiogroup" aria-labelledby="uu-av">${avRivit("uu-aani", valitut.has("laite"), T.lataaS(koko))}</div><p class="muted small uu-vert">${esc(avT("vert"))}</p>`
        : `<div class="kl-list">${r("lataa", T.lataa(laT("ofs")[V.lataus]), T.lataaS(koko))}</div>`)) +
      (V.turhat.length ? `<h3 class="set-h">${esc(T.turhat)}</h3><div class="kl-list">${V.turhat.map((x) => r(x.k + x.v, T[x.k === "p" ? "pois" : "poisS"](SW_NAME[x.v]), T.poisA(nyky, vpFmt(x.koko)))).join("")}</div>` : "") +
      `<div class="uu-ala"><button type="button" class="sv-paa" data-uu="tee"></button><button type="button" class="link-btn uu-ei" data-uu="ei">${esc(T.ei)}</button>${V.lataus ? `<p class="muted small">${esc(T.foot)}</p>` : ""}</div>`);
    paivita();
    if (V.lataus && !dvCan(V.lataus)) aaniOdotus(V.lataus);
  }
  // Laitteen ääni voi selvitä vasta hetken päästä (juuri käynnistynyt puhemoottori, B170-286): valinta tulee silloin näkyviin,
  // jos käyttäjä ei ole vielä muuttanut mitään
  async function aaniOdotus(l) {
    const ennen = [...valitut].join();
    for (let i = 0; i < 30; i++) {
      await new Promise((ok) => setTimeout(ok, 400));
      if (!d.open || V.lataus !== l || V.lista[nyt] !== "aanet" || [...valitut].join() !== ennen || !d.querySelector('[data-uu-v="lataa"]')) return;
      if (!dvCan(l)) continue;
      const ala = d.querySelector(".sivu-sisus").scrollTop, f = d.contains(document.activeElement) ? document.activeElement.dataset?.uu : "";
      tapShown(500); aanet(); d.querySelector(".sivu-sisus").scrollTop = ala;
      (f && d.querySelector(`[data-uu="${f}"]`) || d.querySelector("#uu-h")).focus({ preventScroll: true }); return;
    }
  }
  function paivita() {
    const pois = V.turhat.filter((x) => valitut.has(x.k + x.v)), lat = valitut.has("lataa"), laite = valitut.has("laite"), b = d.querySelector('[data-uu="tee"]');
    const viim = nyt + 1 >= V.lista.length;
    b.textContent = lat && pois.length ? T.bMol : lat ? T.bLataa(laFmt([V.lataus])) : pois.length ? T.bPois(vpFmt(pois.reduce((s, x) => s + x.koko, 0))) : viim ? T.valmis : t("klGo");
    d.querySelector('[data-uu="ei"]').style.visibility = lat || laite || pois.length ? "" : "hidden";  // paikka säilyy: mikään ei liiku valittaessa
  }
  async function tee() {
    const pois = V.turhat.filter((x) => valitut.has(x.k + x.v)), lat = valitut.has("lataa") ? V.lataus : "", laite = valitut.has("laite");
    if (laite && !avAseta(true)) return;
    V.turhat = V.turhat.filter((x) => !pois.includes(x)); if (lat || laite) V.lataus = ""; valitut.clear();
    if (!V.lataus && !V.turhat.length) { V.lista = V.lista.filter((x) => x !== "aanet"); nyt--; }  // tehty: Takaisin ei palaa tyhjään vaiheeseen
    seuraava();
    // Poisto ensin, jotta lataukselle on tilaa. Käytössä oleva ääni tarkistetaan vielä kerran
    let n = 0;
    for (const x of pois) { if (x.v === (VOICES[settings.voice] || "biret")) continue; try { if (x.k === "p") await vpDelete(x.v); else await swDelete(x.v); n++; } catch (e) { /* jää laitteelle */ } }
    if (n) { toast(T.poistettu); if ($("vp-packs")?.children.length) vpRender(); }
    if (lat) laStart([lat]);
  }
  let kielet = null;  // valinnat säilyvät, kun käydään edellisessä vaiheessa
  function hakukielet() {
    const kaikki = [...klOrder(), ...KL_EXP]; kielet ||= new Set(kaikki.filter(klOn));
    kehys("←", t("klYour"), "", `<h3 class="uu-kys">${esc(t("klAskSearch"))}</h3><p class="uu-johd">${esc(t("klLeadSearch"))}</p><div class="kl-list">${klSmeRow()}${kaikki.map((l) => klRow(l, { on: kielet.has(l), ...klLock(l) })).join("")}</div>` +
      `<div class="uu-ala"><button type="button" class="sv-paa" data-uu="tallenna">${esc(T.valmis)}</button><p class="muted small">${esc(t("klLater"))}</p></div>`);
  }
  // Sama tulos kuin Asetukset → Kielet: vain muuttuneet kielet vaikuttavat; ilman muutosta mitään ei tallenneta
  function tallennaKielet() {
    const kaikki = [...KL_MAJOR, ...KL_EXP], ero = kaikki.filter((l) => l !== uiTransLang() && kielet.has(l) !== klOn(l)); if (!ero.length) return;
    const mt = klMtState(), uudet = ero.filter((l) => kielet.has(l));
    klSetMajors(new Set(KL_MAJOR.filter((l) => kielet.has(l))));
    for (const l of KL_EXP) if (ero.includes(l)) settings[l] = kielet.has(l);
    if (uudet.some((l) => KL_MTONLY.includes(l))) klMtSet(true);
    else if (mt === "on") for (const l of uudet) settings.exp = { ...settings.exp, ...({ eng: { engMt: true }, spa: { spaMt: true }, fin: { pivotFin: true }, nob: { pivotFin: true } }[l] || {}) };
    saveSettings(); applyExperimental(); renderSettingsSummary();
  }
  function nayta(n) {
    nyt = n; avStop();
    if (n < 0) uutuudet(); else if (V.lista[n] === "aanet") aanet(); else hakukielet();
    d.querySelector(".sivu-sisus").scrollTop = 0;
    if (d.open) d.querySelector("#uu-h").focus({ preventScroll: true });
  }
  d.addEventListener("click", (e) => {
    const a = d.open && e.target.closest("[data-uu]")?.dataset.uu; if (!a) return;
    if (a === "pois") takaisin();
    else if (a === "jatka" || a === "ei") { if (a === "ei") { valitut.clear(); if (V.lataus) valitut.add("lataa"); } seuraava(); }
    else if (a === "tee") tee();
    else if (a === "tallenna") { tallennaKielet(); seuraava(); }
    else if (a === "koti") paikkaan(avaaKotiAsetukset);
    else if (a === "sapmi") paikkaan(() => openSapmi());
    else if (a === "peli" || a === "sanasto") paikkaan(() => document.querySelector(`[data-nav="${a}"]`).click());
  });
  d.addEventListener("change", (e) => {
    const v = e.target.dataset.uuV, l = e.target.dataset.kl, on = e.target.checked;
    if (e.target.name === "uu-aani") { valitut.delete("lataa"); valitut.delete("laite"); valitut.add(e.target.value === "laite" ? "laite" : "lataa"); paivita(); }
    else if (v) { if (on) valitut.add(v); else valitut.delete(v); paivita(); } else if (l && kielet) { if (on) kielet.add(l); else kielet.delete(l); }
  });
  d.addEventListener("cancel", (e) => { e.preventDefault(); takaisin(); });
  // Vanha WebView voi sulkea ikkunan suoraan Takaisin-näppäimestä: sama kuin sulkeminen
  d.addEventListener("close", () => { avStop(); window.uuttaTakaisin = null; if (!siirtyi) { uuAuki = null; uuValmis(itse); } setTimeout(() => d.remove(), 0); });
  if (itse || uuTila() === UU_KESKEN) uuMerkitse(UU_KESKEN);  // ennen avausta: suljettu sovellus ei avaa sivua uudelleen itsestään
  nayta(alku);
  d.showModal(); if (!itse) overlayOpened();  /* avautuu vasta napautuksen käsittelyn jälkeen: oma historiamerkintä, muuten Takaisin poistui sovelluksesta */ d.querySelector("#uu-h").focus({ preventScroll: true });
}
window.avaaUutta = avaaUutta;

// --- Käynnistys ---
{
  const linkki = !!location.hash;  // jaettu linkki tai kuva avautuu ensin
  const vapaa = () => db && !document.hidden && !$("welcome")?.hidden && !searchBusy() && !sivuAuki() && !document.querySelector("dialog[open]") && !document.body.classList.contains("sidebar-open");
  if (FIRST_RUN) uuMerkitse(UU_V);
  else if (uuTila() === UU_KESKEN) {
    const odota = () => { if (!db) { setTimeout(odota, 500); return; } uuVaiheet().then((V) => { if (V.lista.length) { uuKortti = V.lista.join(","); renderHome(); } else uuValmis(true); }).catch(() => {}); };
    odota();
  } else if (uuTila() === UU_K2 || uuTila() === UU_K1) {
    // Avauskerta: saman välilehden uudelleenlataus ei kuluta kertoja
    let sama = false; try { sama = sessionStorage.getItem(UU_KEY) === "1"; sessionStorage.setItem(UU_KEY, "1"); } catch (e) { /* lasketaan */ }
    uuUusi = true; if (!sama) uuMerkitse(uuTila() === UU_K2 ? UU_K1 : UU_V);
    const odota = () => { if (db) renderHome(); else setTimeout(odota, 500); }; odota();
  } else if (uuTila() === UU_V) {
    // Viimeinen kerta merkittiin jo: uudelleenlataus ei poista korttia kesken avauskerran
    try { uuUusi = sessionStorage.getItem(UU_KEY) === "1"; } catch (e) { /* ei korttia */ }
    if (uuUusi) { const odota = () => { if (db) renderHome(); else setTimeout(odota, 500); }; odota(); }
  } else {
    uuOdottaa = true;
    let ensi = 0;
    const odota = () => {
      if (String(uuTila()).startsWith(UU_V)) { uuOdottaa = false; return; }  // toinen välilehti ehti ensin
      if (!vapaa()) { ensi = 0; setTimeout(odota, 500); return; }
      if (!ensi) { ensi = performance.now(); setTimeout(odota, linkki ? 3000 : 400); return; }
      if (!uuMerkitse(UU_KESKEN)) { uuOdottaa = false; return; }
      avaaUutta(false, true).then((r) => {
        if (r !== false) { uuOdottaa = false; tapShown(450); return; }
        try { localStorage.removeItem(UU_KEY); } catch (e) { /* yksityinen tila */ }  // toinen ikkuna ehti väliin: uusi yritys
        ensi = 0; setTimeout(odota, 1000);
      }, () => { uuOdottaa = false; });
    };
    window.laReady.finally(odota);
  }
}
