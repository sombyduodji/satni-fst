/* Kielten valinta (käyttäjän hyväksymä malli 26.12., 1.7.0): ensikäynnistyksen toinen vaihe ja Asetukset → Kielet.
   Sama rivi kummassakin. Tallennus vanhoihin asetuksiin (extraLangs, skolt, exp.*), joten päivitys ja varmuuskopio
   säilyvät ennallaan. Uusi asetus on vain settings.deu (saksa valittu); puuttuessaan se seuraa vanhaa exp.deuMt-kytkintä.
   Ruotsi ja viro (kokeelliset, käyttäjä 26.12.): settings.swe ja settings.est, oletuksena pois; valittavissa ensikäynnistyksessä ja Asetukset → Kielet. */
"use strict";
const deuOn = () => !!(settings.deu ?? settings.exp.deuMt);
// Kielet ilman sanakirjaa: taulu <kieli>_mt, haku <kieli>mt, kytkin exp.<kieli>Mt
const KL_MTONLY = ["deu", "swe", "est"], KL_EXP = ["swe", "est"];
// Ruotsi ja viro ovat BETA kaikissa kanavissa (käyttäjä 30.12.2026): sama merkki kuin valinnassa myös siellä, missä kieli näkyy
const klBeta = (l) => (KL_EXP.includes(l) ? ' <span class="beta-tag" lang="en">BETA</span>' : "");
const mtOnlyOn = (l) => (l === "deu" ? deuOn() : !!settings[l]);
const KL_NAME = { eng: "English", deu: "Deutsch", spa: "Español", fin: "Suomi", nob: "Norsk", swe: "Svenska", est: "Eesti" };
const KL_FLAG = { eng: "en", deu: "de", spa: "es", fin: "fi", nob: "nb", swe: "sv", est: "et" };
const KL_MAJOR = ["eng", "deu", "spa", "fin", "nob"], KL_SAMI = ["smn", "sms", "smj", "sma"];
// Käännettyjen sanojen määrät (satni.db, data v146), pyöristetty lähimpään sataan
const KL_COUNT = { eng: 20800, spa: 8300, fin: 51100, nob: 47700, smn: 9300, smj: 10400, sma: 5000 };
const klNum = (n) => n.toLocaleString({ nb: "nb-NO", en: "en-GB" }[settings.uiLang] || "fi-FI");
const klOn = (l) => l === settings.lang || (KL_MTONLY.includes(l) ? mtOnlyOn(l) : l === "sms" ? !!settings.skolt : settings.extraLangs.includes(l));
// Rivin teksti kielellä itsellään ja valikkojen kielellä, tai vain kerran, jos ne ovat sama (käyttäjä 26.12.). Sanamäärä mahtuu
// yhdelle riville (8 300 palabras · sanaa), konekäännösmaininta saa rivin kummallekin kielelle.
const KL_MT_NOTE = { deu: "Größtenteils maschinelle Übersetzungen", swe: "Mestadels maskinöversättningar", est: "Enamasti masintõlked" };
const KL_WORD = { eng: "words", spa: "palabras", fin: "sanaa", nob: "ord" };
const klSub = (l) => (l === "sms" ? t("klUnchecked") : t("klWords", klNum(KL_COUNT[l])));
function klSubHtml(l) {
  const own = (text) => `<span lang="${KL_FLAG[l]}">${esc(text)}</span>`, ui = KL_FLAG[l] === settings.uiLang;
  if (KL_MT_NOTE[l]) return `${own(KL_MT_NOTE[l])}<br>${esc(t("klMtNote"))}`;
  return ui || !KL_WORD[l] ? esc(klSub(l)) : `${klNum(KL_COUNT[l])} ${own(KL_WORD[l])} · ${esc(KL_WORD[uiTransLang()])}`;
}
// Hakukielet (käyttäjä 27.12.): pohjoissaame ja sovelluksen kieli ovat aina mukana (lukittu rivi), muut vapaasti. Pääkieli on sovelluksen kieli.
const klOrder = () => [uiTransLang(), ...KL_MAJOR.filter((l) => l !== uiTransLang())];
const klLock = (l) => (l === uiTransLang() ? { on: true, locked: true, badge: t("klUiBadge") } : {});
const klSmeRow = () => klRow("sme", { on: true, locked: true, sub: t("klAlways"), sami: true });
// Sovelluksen kieli pois hausta -valinta (1.6.5 ja 1.7.0:n BETAt): se palaa hakuun, ja silloinen pääkieli jää tavalliseksi valinnaksi
function klMigrate() {
  const m = settings.mainLang; settings.mainLang = settings.autoLang = null;
  if (FULL_SEARCH.includes(m) && m !== uiTransLang() && !settings.extraLangs.includes(m)) settings.extraLangs = [m, ...settings.extraLangs];
  settings.extraLangs = settings.extraLangs.filter((l) => l !== uiTransLang());
}
function klSetMajors(on) {
  const main = uiTransLang();
  klFixDeu();
  settings.deu = on.has("deu");
  const keep = settings.extraLangs.filter((l) => l !== main && (!KL_MAJOR.includes(l) || on.has(l)));
  settings.extraLangs = [...keep, ...KL_MAJOR.filter((l) => l !== "deu" && l !== main && on.has(l) && !keep.includes(l))];
  refitSearchPlaceholder();
}
// Konekäännösten kytkimet, joilla on tässä kielivalinnassa vaikutusta: [asetus]
const KL_MT_ALL = ["engMt", "spaMt", "deuMt", "sweMt", "estMt", "pivotFin", "apertium"];
const klMtKeys = (on = klOn) => [...({ fin: ["pivotFin"], nob: ["pivotFin", "apertium"], eng: ["engMt"] }[settings.lang] || []),
  ...(settings.lang !== "eng" && on("eng") ? ["engMt"] : []), ...(on("spa") ? ["spaMt"] : []), ...KL_MTONLY.filter((l) => on(l)).map((l) => l + "Mt")];
const klMtState = () => { const k = klMtKeys(), n = k.filter((x) => settings.exp[x]).length; return !n ? "off" : n === k.length ? "on" : "mixed"; };
// Uusi kohta alkaa seurata omaa asetustaan: saksan valinta ei saa muuttua konekäännösten kytkimestä (vanha exp.deuMt oli molempia)
const klFixDeu = () => { if (settings.deu == null) settings.deu = deuOn(); };
const klMtSet = (v) => { klFixDeu(); settings.exp = { ...settings.exp, ...Object.fromEntries(KL_MT_ALL.map((k) => [k, v])) }; };
function klRow(l, { on, locked = false, badge = "", sub = "", sami = false }) {
  const name = sami ? capitalize(langName(l)) : KL_NAME[l];
  return `<label class="kl-row${locked ? " kl-locked" : ""}">${sami ? "" : `<span class="kl-flag" aria-hidden="true">${flagSvg(KL_FLAG[l])}</span>`}` +
    `${badge ? '<span class="kl-w">' : ""}<span class="kl-t"><b${sami ? "" : ` lang="${KL_FLAG[l]}"`}>${esc(name)}${klBeta(l)}</b><small>${sub ? esc(sub) : klSubHtml(l)}</small></span>` +
    `${badge ? `<span class="kl-badge">${esc(badge)}</span></span>` : ""}<input type="checkbox" class="kl-box" data-kl="${l}"${on ? " checked" : ""}${locked ? " disabled" : ""}></label>`;
}
// Asetusten kielilaatta: lippu, valintaruutu kulmassa, samat tekstit kuin rivillä
const klTile = (l, { on, locked = false, badge = "", sub = "" }) => `<label class="kl-laatta${locked ? " kl-locked" : ""}"><span class="kl-flag" aria-hidden="true">${flagSvg(KL_FLAG[l])}</span>` +
  `<input type="checkbox" class="kl-box" data-kl="${l}"${on ? " checked" : ""}${locked ? " disabled" : ""}><span class="kl-t"><b lang="${KL_FLAG[l]}">${esc(KL_NAME[l])}</b>${KL_EXP.includes(l) ? `<span class="beta-tag" lang="en">BETA</span>` : ""}` +
  `${badge ? `<small class="kl-oma">${esc(badge)}</small>` : ""}<small>${sub ? esc(sub) : KL_MT_NOTE[l] ? esc(t("klMtShort")) : klSubHtml(l)}</small></span></label>`;
const klMtRow = (on, sub, title = t("klMt")) => `<label class="kl-row"><span class="kl-t"><b>${esc(title)}</b><small>${esc(sub)}</small></span><input type="checkbox" class="kl-box" data-kl="mt"${on ? " checked" : ""}></label>`;

// --- Jaetut linkit sovelluksessa vai selaimessa (käyttäjä 1.1.2027): vakaa ja BETA-sovellus Androidissa ---
// Valinta on Androidin oma (MainActivity.setOpenLinks), ei asetuksissa eikä varmuuskopiossa. null = ei näytetä.
// DEV-verkkosivun esikatselu: ?linkit=1
const linkitEsi = /-dev\b/i.test(window.SATNI_VERSION || "") && /[?&]linkit=1(?:&|$)/.test(location.search) ? { on: true } : null;
function linkitTila() {
  if (linkitEsi) return linkitEsi.on;
  try { if (window.SatniApp && typeof window.SatniApp.openLinks === "function" && channelTag(window.SATNI_VERSION) !== "DEV") return !!window.SatniApp.openLinks(); } catch (e) { /* vanha sovellus */ }
  return null;
}
function linkitAseta(on) {
  if (linkitEsi) linkitEsi.on = on; else try { window.SatniApp.setOpenLinks(on); } catch (e) { /* ei siltaa */ }
}
// Asetukset → Työkalut
function linkitRivi() {
  const on = linkitTila();
  $("linkit-row").hidden = on === null;
  if (on !== null) $("linkit-toggle").checked = on;
}

// --- Ensikäynnistys, vaiheet 2 ja 3: samat kaikille (käyttäjä 26.12.) ---
function klFirstRun(box, back, done) {
  const on = new Set([uiTransLang()]), sami = new Set();
  let linkit = linkitTila();
  let mt = true, mtDeu = false;  // konekäännökset valmiiksi valittuina (käyttäjä 26.12.); käyttäjä voi ottaa ne pois
  // mtDeu: saksan, ruotsin tai viron valinta otti konekäännökset mukaan (lähtevät viimeisen mukana)
  const top = (n) => `<div class="kl-top"><button type="button" class="chip-btn kl-back" aria-label="${esc(t("back"))}">←</button><span class="muted">${n}/${window.laStep?.() ? 4 : 3}</span><span class="kl-pisteet" aria-hidden="true">${Array.from({ length: window.laStep?.() ? 4 : 3 }, (_, i) => `<i${i + 1 === n ? ' class="on"' : ""}></i>`).join("")}</span></div>`;
  const foot = `<div class="kl-foot"><button type="button" class="kl-go">${esc(t("klGo"))}</button><p class="muted small">${esc(t("klLater"))}</p></div>`;
  const focus = () => { box.scrollTop = 0; box.querySelector("#kl-title").focus({ preventScroll: true }); };
  // Lista jatkuu Jatka-painikkeen alla: häivytys, kunnes se on vieritetty loppuun
  const jatkuu = () => {
    box.classList.toggle("kl-lisaa", box.scrollTop + box.clientHeight < box.scrollHeight - 6);
    // Sarkaimella valittu rivi vierii näkyviin asti eikä jää paikallaan pysyvän Jatka-painikkeen alle
    const ala = box.querySelector(".kl-foot");
    box.style.scrollPaddingBottom = ala && getComputedStyle(ala).position === "sticky" ? ala.offsetHeight + 34 + "px" : "";
  };
  if (window.ResizeObserver) { klFirstRun.ro?.disconnect(); (klFirstRun.ro = new ResizeObserver(jatkuu)).observe(box); }
  const show = (n) => {
    box.dataset.step = n;
    box.innerHTML = n === 2
      ? `${top(2)}<h2 id="kl-title" tabindex="-1">${esc(t("klAskSearch"))}</h2><p class="kl-lead">${esc(t("klLeadSearch"))}</p><div class="kl-list">` +
        `${klSmeRow()}${[...klOrder(), ...KL_EXP].map((l) => klRow(l, { on: on.has(l), ...klLock(l) })).join("")}</div>${foot}`
      : `${top(3)}<h2 id="kl-title" tabindex="-1">${esc(t("klAskSami"))}</h2><p class="kl-lead">${esc(t("klLeadSami"))}</p><div class="kl-list">` +
        `${klSmeRow()}${KL_SAMI.map((l) => klRow(l, { on: sami.has(l), sami: true })).join("")}` +
        `</div><div class="kl-list kl-mt">${klMtRow(mt, t("klMtSub"), t("klMtAlso"))}</div>${linkit === null ? "" : `<div class="kl-list kl-mt"><label class="kl-row"><span class="kl-t"><b>${esc(t("linkitT"))}</b><small>${esc(t("linkitS"))}</small></span><input type="checkbox" class="kl-box" data-kl="linkit"${linkit ? " checked" : ""}></label></div>`}${foot}`;
    box.querySelector(".kl-back").onclick = n === 2 ? back : () => { tapGuard(); show(2); };
    box.querySelector(".kl-go").onclick = n === 2 ? () => { tapGuard(); show(3); } : () => {
      klSetMajors(on);
      for (const l of KL_EXP) settings[l] = on.has(l);
      settings.extraLangs = [...settings.extraLangs.filter((l) => KL_MAJOR.includes(l)), ...[...sami].filter((l) => l !== "sms" && LANGUAGES[l])];
      settings.skolt = settings.skoltViaSme = sami.has("sms");
      if (!sami.has("smn")) settings.gameSmn = false;  // muuten app.js lisäisi inarin takaisin
      klMtSet(mt);
      if (linkit !== null && linkit !== linkitTila()) linkitAseta(linkit);
      saveSettings();
      if (window.laStep?.()) { tapGuard(); box.dataset.step = 4; window.laFirstRun(box, top(4), () => { tapGuard(); show(3); }, done); focus(); jatkuu(); } else done();
    };
    focus(); jatkuu();
  };
  box.onscroll = jatkuu;
  box.onchange = (e) => {
    const l = e.target.dataset.kl; if (!l) return;
    if (l === "linkit") { linkit = e.target.checked; return; }
    if (l === "mt") { mt = e.target.checked; mtDeu = false; return; }
    const set = box.dataset.step === "2" ? on : sami;
    if (e.target.checked) set.add(l); else set.delete(l);
    if (set === sami) return;
    // Saksa, ruotsi ja viro ovat enimmäkseen konekäännöstä: valinta ottaa ne mukaan, ja käyttäjä voi ottaa ne pois
    if (KL_MTONLY.includes(l)) { if (e.target.checked && !mt) mt = mtDeu = true; else if (mtDeu && !KL_MTONLY.some((x) => on.has(x))) mt = mtDeu = false; }
  };
  show(2);
}

// --- Asetukset → Kielet ---
// Muut kielet sanakortilla: kaksi vaihtoehtoa ja kummankin alla sama esimerkkisana (girji) sanakortin omilla tyyleillä
const KL_SAMPLE = { eng: ["book", "letter"], nob: ["bok", "brev"], fin: ["kirja", "kirje"] };
function klExtraView() {
  const langs = Object.keys(KL_SAMPLE).filter((l) => l !== settings.lang), v = settings.extraView || "full";
  const val = (l, n) => `<span class="xl-val" lang="${KL_FLAG[l]}">${KL_SAMPLE[l].slice(0, n).join(", ")}</span>`;
  const full = langs.map((l) => `<span class="xl-lang">${esc(langName(l))}</span>${val(l, 2)}`).join("");
  const compact = langs.map((l) => `<span class="xc-item">${val(l, 1)} <span class="xl-lang">${esc((t("langShort") || {})[l] || langName(l))}</span></span>`).join('<span class="xc-sep" aria-hidden="true"> · </span>');
  $("extraview-seg").innerHTML = [["full", "extraViewFull", full], ["compact", "extraViewCompact", compact]].map(([k, key, html]) =>
    `<label class="kl-row kl-view"><span class="kl-t"><b>${esc(t(key))}</b><small>${esc(t(key + "D"))}</small>` +
    `<span class="kl-sample" aria-hidden="true" translate="no"><b lang="se">girji</b><span class="extra-translations${k === "compact" ? " compact" : ""}">${html}</span></span></span>` +
    `<input type="radio" name="extraview" class="kl-box kl-radio" data-xview="${k}"${v === k ? " checked" : ""}></label>`).join("");
}
function klRenderSettings() {
  const box = $("kl-major"); if (!box) return;
  $("kl-ui-now").innerHTML = `<span class="kl-flag" aria-hidden="true">${flagSvg(settings.uiLang)}</span><span class="kl-t"><b>${esc(UI_LANGUAGES[settings.uiLang].name)}</b><small id="kl-ui-note">${esc(t("klUiNote"))}</small></span><span class="kl-change">${esc(t("klChange"))}</span>`;
  box.innerHTML = [...klOrder(), ...KL_EXP].map((l) => klTile(l, { on: klOn(l), ...klLock(l), ...(klLock(l).on ? { sub: t("klMainSub") } : {}) })).join("") +
    `<p class="kl-kone">${esc([...klOrder(), ...KL_EXP].filter((l) => KL_MT_NOTE[l]).map((l) => KL_NAME[l]).join(", "))}: ${esc(t("klMtNote").replace(/^./, (c) => c.toLowerCase()))}.</p>`;
  $("kl-sami").innerHTML = klSmeRow() + KL_SAMI.map((l) => klRow(l, { on: klOn(l), sami: true }) +
    // Inarinsaame myös minipeliin ja sanastoihin (käyttäjä 2026-11-30): ainoa paikka tälle asetukselle (settings.gameSmn)
    (l === "smn" && klOn("smn") ? `<label class="kl-row kl-subrow"><span class="kl-t"><b>${esc(t("gameSmnShort"))} <span class="beta-tag">BETA</span></b><small>${esc(t("toolSmnDesc"))}</small></span><input type="checkbox" class="kl-box" data-kl="gamesmn"${settings.gameSmn ? " checked" : ""}></label>` : "")).join("");
  klExtraView();
  const st = klMtState();
  $("kl-mt").innerHTML = klMtRow(st === "on", t(st === "mixed" ? "klMtMixed" : "klMtCard"));
  $("kl-mt").querySelector("input").indeterminate = st === "mixed";
}
function klChanged(focus) {
  saveSettings();
  klRenderSettings();
  applyExperimental();
  renderSettingsSummary();
  if (state.results.length) searchAgainKeepingWord();
  document.querySelector(`#settings-view [data-kl="${focus}"]`)?.focus({ preventScroll: true });
}
function klBind() {
  $("kl-ui-now").onclick = () => { const b = $("kl-ui-now"), open = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", String(open)); $("kl-ui-list").hidden = !open; };
  document.querySelector('#settings-view [data-page="langs"]').addEventListener("change", (e) => {
    const l = e.target.dataset.kl, on = e.target.checked, mt = klMtState(); if (!l) return;
    if (l === "mt") klMtSet(on);
    else if (l === "gamesmn") { settings.gameSmn = on; if (typeof applyPeliButton === "function") applyPeliButton(); }
    else if (l === "sms") { if (on) { e.target.checked = false; openSkoltDialog(); return; } settings.skolt = settings.skoltViaSme = false; }
    else if (KL_EXP.includes(l)) { settings[l] = on; if (on) klMtSet(true); }  // enimmäkseen konekäännöstä: valinta ottaa ne mukaan, kuten saksassa
    else if (KL_MAJOR.includes(l)) {
      const set = new Set(KL_MAJOR.filter(klOn));
      if (on) set.add(l); else set.delete(l);
      klSetMajors(set);
      // Saksa on enimmäkseen konekäännöstä: valinta ottaa ne mukaan. Konekäännökset jo päällä: uusi kieli saa ne myös
      if (l === "deu" && on) klMtSet(true);
      else if (on && mt === "on") settings.exp = { ...settings.exp, ...({ eng: { engMt: true }, spa: { spaMt: true }, fin: { pivotFin: true }, nob: { pivotFin: true } }[l] || {}) };
    } else {
      settings.extraLangs = on ? [...settings.extraLangs.filter((x) => x !== l), l] : settings.extraLangs.filter((x) => x !== l);
      if (l === "smn" && !on && settings.gameSmn) { settings.gameSmn = false; if (typeof applyPeliButton === "function") applyPeliButton(); }
    }
    klChanged(l);
  });
}
