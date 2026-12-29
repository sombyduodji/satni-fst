"use strict";
// --- Auta käännöksissä (entinen Puuttuvat käännökset; Osallistu ja tue ja aloitussivu -> oma näkymä; käyttäjä 2026-12-01, uusi
// ulkoasu 2026-12-03, vaihtoehto 1b) ---
// 1) Pohjoissaame on valmiina, Vaihda avaa kielen valinnan 2) tehtävä: Vahvista ehdotus (koneellinen
// ehdotus valmiina), Käännä sana (ei käännöstä eikä ehdotusta) tai Tarkista epäilyttävä (tarkistettavat.js). Jokainen sana on
// yhdessä tehtävässä, yleisimmät ensin (SIKOR-korpus, CC BY 3.0), kymmenen kerrallaan, yksi sana ruudulla.
// Taulut: missing_tr ja missing_hint (suomi, norja, englanti), missing_minor (inarin- ja koltansaame).
// Vastaukset lähtevät vain käyttäjän omasta sähköpostista (openMail). Mitään ei lähetetä itsestään, ja mikään ei mene sanakirjaan
// ennen tarkistusta. Edistyminen säilyy vain tällä laitteella.
const PUU_BATCH = 10;
const PUU_TO = ["fin", "nob", "eng"];
const PUU_KEY = "satni-puuttuvat", PUU_PICK = "satni-puuttuvat-valinta";
// Aiheet (linnut, kasvit … ja arjen sanat; käyttäjä 26.12.): taulu ask_words (kysyttavat.tsv), kysymys "Onko saamen sana oikein?".
// Vastaukset omassa tallenteessaan samassa muodossa kuin muut: { sana: { "lemma|pos": merkintä } }. Vanhojen tehtävien tallenteeseen
// ei kirjoiteta mitään, joten vanhat vastaukset, luonnokset ja lähetetyt säilyvät päivityksessä.
const PUU_KEY2 = "satni-tarkistus", PUU_CATL = "sana";
// mailto-osoitteen enimmäispituus (koodattuna). Windowsin sähköpostiohjelmat katkaisevat noin 2 000 merkin jälkeen, joten siellä
// viesti jaetaan osiin. Muualla (Android-sovellus ja -selain, Linux, macOS) pitkäkin osoite menee perille: 1 800 merkkiä
// jakoi viestin 14 vastauksen osiin (saamen kirjaimet vievät koodattuna 6 merkkiä; käyttäjän ystävä 05.12.: lähes 100 vastausta).
// 60 000 merkkiä = noin 500 vastausta yhdessä viestissä.
const PUU_MAIL_MAX = /Windows/i.test(navigator.userAgent) ? 1800 : 60000;
const PUU_SAMI = { sme: "Davvisámegiella", smn: "Anarâškielâ", sms: "Nuõrttsääʹmǩiõll" };
// Tila: sami = autettava kieli, to = käännöskieli (pohjoissaame), screen: ask, home, card, sum
const puu = { sami: null, to: null, task: "con", screen: "home", deck: [], i: 0, sheet: false };

// Vioittunut tallenne (ei objekti, kielen arvo ei objekti, merkintä null) ei saa kaataa näkymää (yötesti 02.12.)
const puuObj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : null);
function puuStore() {
  const s = puuRead(PUU_KEY), w = puuRead(PUU_KEY2)[PUU_CATL];
  delete s[PUU_CATL];
  if (w) s[PUU_CATL] = w;
  return s;
}
function puuRead(name) {
  let s;
  try { s = puuObj(JSON.parse(localStorage.getItem(name) || "{}")); } catch (e) { s = null; }
  if (!s) return {};
  for (const [lang, marks] of Object.entries(s)) {
    if (!puuObj(marks)) { delete s[lang]; continue; }
    for (const [id, m] of Object.entries(marks)) if (!puuObj(m)) delete marks[id];
  }
  return s;
}
function puuSave(s) {
  // Kumpikin tallenne kirjoitetaan vain, kun sen sisältö muuttui
  const { [PUU_CATL]: w, ...old } = s, put = (name, x) => { const v = JSON.stringify(x); if (v !== JSON.stringify(puuRead(name))) localStorage.setItem(name, v); };
  try { put(PUU_KEY, old); if (w) put(PUU_KEY2, { [PUU_CATL]: w }); } catch (e) { /* yksityinen tila: ei tallennusta */ }
}
// Merkinnän avain on sana ja sanaluokka (lemma|pos, yksikäsitteinen), ei sanan numero: numerot muuttuvat, kun sanakirjaan
// lisätään sanoja, ja lähettämätön käännös olisi siirtynyt väärälle sanalle (2026-12-03). Vanhat numeroavaimet muutetaan kerran,
// kun sanakirja on auki; beta.5:n, beta.6:n ja datan v96 numerot ovat samat.
const puuKey = (r) => `${r.lemma}|${r.pos}`;
// Vanhat sananumerot (käyttäjän ystävä 04.12.): beta.3–beta.4 tallensivat vastaukset numerolla, ja numerot vaihtuivat beta.5:n
// datassa. beta.7 muunsi numerot uuden datan sanoiksi, joten vastaus "julev = luulaja" näkyi muodossa "juhkat = luulaja" ja
// lähti uudelleen väärällä sanalla. Korjaus kerran (PUU_FIX): numero tai jo muunnettu sana siirretään vanhan datan sanalle
// (data/puu-vanhat.tsv.gz, puu_vanhat.py), kun nykyinen sana ei ole koskaan ollut kysyttävänä (ei puuttuvien listalla tällä
// kielellä) eikä vastaus vastaa sen käännöstä, ja vanhalta sanalta puuttui käännös. Tila (lähetetty / luonnos) säilyy.
const PUU_FIX = "satni-puu-korjaus1", PUU_BIT = { fin: 1, nob: 2, eng: 4 };
let puuFixRun = null;
function puuMigrate() {
  if (puuFixRun) return puuFixRun;
  const run = puuRepairOld().catch((e) => console.warn("puuRepairOld", e && e.message));
  puuFixRun = run; run.finally(() => { if (puuFixRun === run) puuFixRun = null; });  // seuraava avaus muuntaa myöhemmin tulleet numeroavaimet
  return run;
}
const puuWords = (x) => new Set(String(x || "").toLowerCase().split(/[,;|/]/).map((w) => w.replace(/\(.*?\)/g, "").trim()).filter(Boolean));
async function puuRepairOld() {
  // Kertakorjaus (PUU_FIX) koski beta.7:n jo muuntamia sanoja ja tarvitsi beta.7:n sananumerot. Sanakirjan numerot ovat
  // sen jälkeen muuttuneet (uudet tuonnit, testi 06.12.: dev ja puu-vanhat eivät täsmää), joten korjaus voisi nyt siirtää
  // vastauksen väärälle sanalle: se on pois päältä. Numeroavaimet muunnetaan vain puu-vanhat-taulun avulla (samat numerot,
  // joilla ne tallennettiin), ei nykyisen sanakirjan numeroilla.
  const fixed = true;
  if (typeof db === "undefined" || !db) return;
  const s = puuStore(), todo = [];
  for (const [lang, marks] of Object.entries(s)) {
    if (!PUU_BIT[lang]) continue;
    const col = LANGUAGES[lang].col;
    for (const [key, m] of Object.entries(marks)) {
      const num = /^\d+$/.test(key);
      if (fixed && !num) continue;
      if (!num) continue;
      const ids = [+key];
      const cur = all(`SELECT d.id, d.sme_lemma AS lemma, d.pos, COALESCE(d.${col}, '') AS tr, EXISTS (SELECT 1 FROM missing_tr x WHERE x.word_id = d.id) AS miss FROM dictionary d WHERE d.id = ?`, [ids[0]])[0];
      // Nykyinen sana on ollut kysyttävänä (puuttuvien listalla eikä käännöstä): vastaus kuuluu sille
      todo.push({ lang, key, num, ids, cur, keep: false });
    }
  }
  const need = todo.filter((x) => x.num || !x.keep);
  let map = new Map();
  if (need.some((x) => !x.keep)) {
    try {
      const res = await fetch("data/puu-vanhat.tsv.gz");
      if (res.ok) {
        const raw = new Uint8Array(await res.arrayBuffer());
        const txt = raw[0] === 0x1f && raw[1] === 0x8b ? await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"))).text() : new TextDecoder().decode(raw);
        const want = new Set(need.flatMap((x) => x.ids.map(String)));
        for (const line of txt.split("\n")) { const t = line.indexOf("\t"); if (t < 0 || !want.has(line.slice(0, t))) continue; const [id, l, p, f] = line.split("\t"); map.set(+id, { l, p, f: +f }); }
      }
    } catch (e) { console.warn("puu-vanhat", e && e.message); return; }  // yritetään uudelleen seuraavalla kerralla
  }
  const s2 = puuStore(); let moved = 0;
  for (const x of need) {
    const marks = s2[x.lang]; if (!marks || !marks[x.key]) continue;
    const old = x.keep ? null : x.ids.map((i) => map.get(i)).find((o) => o && (o.f & PUU_BIT[x.lang]));
    // Vanhan taulun sana (tallennushetken numero); ilman sitä avain jää ennalleen (ei arvata nykyisillä numeroilla)
    const to = old ? `${old.l}|${old.p}` : null;
    if (!to || to === x.key) continue;
    if (!marks[to]) marks[to] = marks[x.key];
    delete marks[x.key]; moved++;
  }
  if (moved) puuSave(s2);
  if (!fixed) try { localStorage.setItem(PUU_FIX, String(moved)); } catch (e) { /* yksityinen tila */ }
  if (moved) { puuOpenLabel(); if (!$("puu-view").hidden) renderPuu(); }
}
// Lähettämättömät kaikilla kielillä (Tue-ikkunan painike, näkymän sulkeminen)
const puuIsPending = (m) => m.st === "draft" && typeof m.s === "string" && !!m.s.trim();
const puuPendingCount = () => Object.values(puuStore()).reduce((n, marks) => n + Object.values(marks).filter(puuIsPending).length, 0);
function puuOpenLabel() {
  const n = puuPendingCount();
  for (const el of document.querySelectorAll("[data-puu-label]")) { el.hidden = !n; el.textContent = n || ""; el.title = n ? t("puuWaiting", n) : ""; el.setAttribute("aria-label", el.title); }
}
// Merkinnät { kieli: { "lemma|pos": { sel: [valitut], own: oma lisäys, s: koko vastaus, st: "draft" | "sent" | "skip", v?: "wrong" | "right" } } }.
// Kieli = fin, nob, eng (pohjoissaamen käännös), smn, sms (vastine) tai chk (epäilyttävät)
const puuLang = () => (puu.task === "cat" ? PUU_CATL : puu.task === "chk" ? "chk" : puu.sami === "sme" ? puu.to : puu.sami);
function puuMarks(lang = puuLang()) { return puuStore()[lang] || {}; }
function puuSetMark(id, mark) {
  const s = puuStore(), l = puuLang(), m = s[l] || (s[l] = {});
  if (mark) m[id] = mark; else delete m[id];
  puuSave(s);
}
// Valinnat + oma lisäys yhdeksi käännökseksi (pilkuilla, ei kahdesti)
function puuCompose(sel, own) {
  const out = [];
  for (const x of [...sel, ...own.split(",")].map((y) => y.trim()).filter(Boolean)) if (!out.some((y) => y.toLowerCase() === x.toLowerCase())) out.push(x);
  return out.join(", ");
}
// Vanhan muodon merkintä (s + acc) valinnoiksi
const puuSel = (m) => (Array.isArray(m?.sel) ? m.sel.filter((x) => typeof x === "string") : m?.acc && m.s ? [m.s] : []);
const puuOwnText = (m) => String((m?.sel ? m.own : m?.acc ? "" : m?.s) || "");

// Autettavat saamen kielet: pohjoissaame on oletus, ja inarin- ja koltansaamen voi vaihtaa milloin vain, vaikka kieli ei ole
// asetuksissa käytössä (käyttäjä 2026-12-03)
const puuSamis = () => ["sme", ...(hasTable("missing_minor") ? ["smn", "sms"] : [])];
const puuTasks = () => (puu.sami === "sme" && puuChecks().length ? ["con", "wri", "chk"] : ["con", "wri"]);
function puuSavePick() {
  try { localStorage.setItem(PUU_PICK, JSON.stringify({ sami: puu.sami, to: puu.to })); } catch (e) { /* ei tallennusta */ }
}
function puuLoadPick() {
  let p = null;
  try { p = puuObj(JSON.parse(localStorage.getItem(PUU_PICK) || "null")); } catch (e) { /* vioittunut */ }
  const L = puuSamis();
  puu.sami = L.includes(p?.sami) ? p.sami : "sme";
  puu.to = PUU_TO.includes(p?.to) ? p.to : PUU_TO.includes(settings.lang) ? settings.lang : "fin";
}

// Tarkistettavat: sanat, joiden käännös poikkeaa vielä ehdotuksesta, ja kysymykset; merkityt (vastattu) viimeisinä
function puuChecks() {
  const T = window.TARKISTETTAVAT || { words: [], questions: [] }, out = [];
  const words = (list) => { for (const [lemma, pos, lang, sug] of list) {
    if (lang !== puu.to) continue;  // vain valittu käännöskieli (käyttäjä 04.12.: suomeksi valittuna näkyi englannin käännös)
    const r = all("SELECT id, finnish_translation AS fin, nob_translation AS nob, eng_translation AS eng FROM dictionary WHERE sme_lemma = ? AND pos = ?", [lemma, pos])[0];
    const now = r && splitList(r[lang] || "");
    if (now?.length && !now.slice(0, 1).some((x) => x.toLowerCase() === sug.split(",")[0].toLowerCase())) out.push({ kind: "word", key: `${lemma}|${pos}|${lang}`, lemma, pos, lang, now: now.slice(0, 4).join(", "), fin: r.fin, nob: r.nob, eng: r.eng, cands: sug ? [sug] : [] });
  } };
  words(T.words);
  const ui = ["nb", "en"].includes(settings.uiLang) ? settings.uiLang : "fi";
  for (const q of T.questions) out.push({ kind: "q", key: `?|${q.w}`, lemma: q.w, q: q[ui][0], info: q[ui][1], cands: [...q.opts, ...(q.both ? [t("puuBoth")] : [])], single: true });
  words(T.lisaa || []);
  return out;
}
// Tehtävän sanat (käyttäjä 04.12.): kymmenen sanan erässä 2 yleisintä vastaamatonta kaikille samat (vahvistus) ja
// 8 satunnaista: 4 sadasta yleisimmästä ja 4 sijoilta 101–500; joka viides erä 4 viidestäsadasta yleisimmästä ja 4 sitä
// harvinaisemmista. Ilmoitukset jakautuvat päivitysten välillä useammalle sanalle. Vastattu sana ei tule uudelleen;
// ohitetut tulevat viimeisinä. Tyhjentyneen ryhmän osuus täytetään seuraavista yleisyysjärjestyksessä.
const PUU_POOL = 3000;
// Aiheen sanat kysymysjärjestyksessä (ord): epävarmimmat ensin, sitten yleisyys teksteissä, lopuksi muut satunnaisessa järjestyksessä
function puuCatRows(cat, id = null) {
  if (!hasTable("ask_words")) return [];
  const rows = all(`SELECT d.id, d.sme_lemma AS lemma, d.pos, d.subtype, d.finnish_translation AS fin, d.nob_translation AS nob, d.eng_translation AS eng,
    a.cat, a.langs, a.latin, a.alt, a.names FROM ask_words a JOIN dictionary d ON d.id = a.word_id WHERE ${id == null ? "a.cat" : "a.word_id"} = ? ORDER BY a.ord LIMIT ?`, [id == null ? cat : id, PUU_POOL]);
  return rows.map((r) => {
    for (const x of (r.names || "").split(";")) { const k = x.indexOf("="); if (k > 0 && PUU_TO.includes(x.slice(0, k)) && !r[x.slice(0, k)]) r[x.slice(0, k)] = x.slice(k + 1); }
    return { ...r, kind: "cat", key: puuKey(r), asked: r.langs === "sme" ? [] : r.langs.split(" "), alts: (r.alt || "").split(", ").filter(Boolean) };
  });
}
// Aiheet sanojen määrän kanssa mallikuvan järjestyksessä; tyhjä aihe ja vanha sanakirja ilman taulua: ei laattaa
const PUU_CATS = [["linnut", "blue"], ["kasvit", "green"], ["hyonteiset", "yellow"], ["sienet", "red"], ["kalat", "blue"], ["nisakkaat", "yellow"], ["arki", "green"]];
function puuCats() {
  if (puu.sami !== "sme" || !hasTable("ask_words")) return [];
  const n = new Map(all("SELECT cat, COUNT(*) AS n FROM ask_words GROUP BY cat").map((r) => [r.cat, r.n]));
  return PUU_CATS.filter(([id]) => n.get(id)).map(([id, color]) => ({ id, color, n: n.get(id) }));
}
function puuDeck() {
  const marks = puuMarks(), open = (rows) => [...rows.filter((r) => !marks[r.key]), ...rows.filter((r) => marks[r.key]?.st === "skip")];
  // Aihe: sama valinta omien sanojen joukosta; joka viides erä lasketaan aiheen omista vastauksista
  if (puu.task === "cat") { const rows = puuCatRows(puu.cat); return puuMix(rows, marks, rows.filter((r) => marks[r.key]).length); }
  if (puu.task === "chk") return open(puuChecks()).slice(0, PUU_BATCH);
  const has = puu.task === "con" ? "<> ''" : "= ''", cols = "d.id, d.sme_lemma AS lemma, d.pos, d.subtype, m.sent, d.finnish_translation AS fin, d.nob_translation AS nob, d.eng_translation AS eng";
  let rows;
  try {
    rows = puu.sami === "sme"
      ? all(`SELECT ${cols}, COALESCE(h.cands, '') AS cands FROM missing_tr m JOIN dictionary d ON d.id = m.word_id LEFT JOIN missing_hint h ON h.word_id = m.word_id AND h.lang = ?
          WHERE COALESCE(d.${LANGUAGES[puu.to].col}, '') = '' AND COALESCE(h.cands, '') ${has} ORDER BY m.n DESC, d.sme_lemma LIMIT ?`, [puu.to, PUU_POOL])
      : all(`SELECT ${cols}, x.cands FROM missing_minor x JOIN dictionary d ON d.id = x.word_id LEFT JOIN missing_tr m ON m.word_id = x.word_id
          WHERE x.lang = ? AND x.cands ${has} ORDER BY x.n DESC, d.sme_lemma LIMIT ?`, [puu.sami, PUU_POOL]);
  } catch (e) { rows = []; }
  rows.forEach((r) => { r.key = puuKey(r); r.cands = (r.cands || "").split(" | ").filter(Boolean); });
  return puuMix(rows, marks, Object.keys(marks).length);
}
function puuMix(rows, marks, answered) {
  rows.forEach((r, i) => { r.rank = i; });
  const fresh = rows.filter((r) => !marks[r.key]), skipped = rows.filter((r) => marks[r.key]?.st === "skip");
  const deck = fresh.slice(0, 2), taken = new Set(deck.map((r) => r.key));
  const pick = (pool, n) => { const c = pool.filter((r) => !taken.has(r.key)); for (let k = 0; k < n && c.length; k++) { const r = c.splice(Math.floor(Math.random() * c.length), 1)[0]; deck.push(r); taken.add(r.key); } };
  const setNo = Math.floor(answered / PUU_BATCH), tail = setNo % 5 === 4;
  const A = fresh.filter((r) => r.rank < 100), B = fresh.filter((r) => r.rank >= 100 && r.rank < 500), C = fresh.filter((r) => r.rank >= 500);
  if (tail) { pick([...A, ...B], 4); pick(C, 4); } else { pick(A, 4); pick(B, 4); }
  for (const r of [...fresh, ...skipped]) { if (deck.length >= PUU_BATCH) break; if (!taken.has(r.key)) { deck.push(r); taken.add(r.key); } }
  return deck.slice(0, PUU_BATCH);
}
function puuSaveAnswer(r, sel, own, v) {
  own = String(own ?? "").slice(0, 200);  // sama raja kuin kentän maxlength (yötesti 2026-12-03)
  const s = puuCompose(sel, own), full = v === "right" ? t("puuRight") : v === "wrong" ? t("puuWrong") + (s ? `: ${s}` : "") : s;
  puuSetMark(r.key, full ? { sel, own, s: full, st: "draft", ...(v ? { v } : {}) } : null);
}
// Aiheen vastaus: v = yes | other | wrong; x = lajin nimi tai kysytty käännös, jotta viestin rivi on yksiselitteinen ilman sanakirjaa
function puuSaveCat(r, v, sel, own) {
  own = String(own ?? "").slice(0, 200);
  const s = v === "yes" ? "" : puuCompose(sel, own), x = r.asked.length ? r.asked.map((l) => `${langName(l)}: ${r[l] || ""}`).join("; ") : [r.latin, r.fin || r.nob || r.eng].filter(Boolean).join(", ");
  puuSetMark(r.key, v ? { sel: v === "yes" ? [] : sel, own: v === "yes" ? "" : own, s: t("puuCatMail")[v] + (s ? `: ${s}` : ""), st: "draft", v, x } : null);
}

function openPuuttuvat() {
  if (typeof closeDrawer === "function") closeDrawer();
  stopTts();
  puuMigrate();
  $("toast").hidden = true;  // edellisen sulkemisen muistutus ei jää alapalkin päälle
  puuLoadPick();
  puu.screen = "home"; puu.sheet = false; puu.direct = false; puu.task = "con"; puu.openedAt = performance.now();
  $("puu-view").hidden = false;
  renderPuu();
  overlayOpened();
}
// Sanakortin rivi "Ei vielä tarkistettu": sama kysymys yhdestä sanasta; Takaisin ja Valmis palaavat sanakortille
function openPuuWord(id) {
  const r = puuCatRows("", id)[0]; if (!r) return;
  stopTts();
  $("toast").hidden = true;
  puuLoadPick();
  Object.assign(puu, { sami: "sme", task: "cat", cat: r.cat, deck: [r], i: 0, screen: "card", sheet: false, direct: true, openedAt: performance.now() });
  $("puu-view").hidden = false;
  renderPuu();
  overlayOpened();
}
// Rivi sanakortille merkityksen alle; pois, kun sanaan on vastattu tai rivi on suljettu
function puuCardLine(id) {
  let r; try { r = puuCatRows("", id)[0]; } catch (e) { return null; }
  if (!r || puuMarks(PUU_CATL)[r.key]) return null;
  return { langs: r.asked, html: `<div class="pu-line" data-pu-line="${id}"><button type="button" data-pu-ask>${esc(t("puuLine"))} <b>${esc(t("puuLineAsk"))}</b></button><button type="button" class="x" data-pu-hide aria-label="${esc(t("puuLineHide"))}" title="${esc(t("puuLineHide"))}">${puuIco("no")}</button></div>` };
}
function puuLineRefresh() {
  for (const el of document.querySelectorAll("[data-pu-line]")) if (!puuCardLine(+el.dataset.puLine)) el.remove();
}
function hidePuuttuvat() {
  tapGuard();
  const was = !$("puu-view").hidden;
  $("puu-view").hidden = true;
  puu.direct = false; puuLineRefresh();
  puu.screen = "home"; puu.sheet = false; puu.deck = [];
  $("puu-body").textContent = "";
  if (was) {
    overlayClosed(); puuOpenLabel();
    // Muistutus: vastaukset ovat vain tällä laitteella, kunnes ne lähetetään (käyttäjä 2026-12-03)
    const n = puuPendingCount();
    if (n) toast(t("puuCloseWarn", n), 5000);
  }
}
// Kerrokset etusivun päällä: arkki, sana tai yhteenveto, kielen vaihto
const puuScrLayers = (scr) => (puu.direct ? 0 : ["card", "sum"].includes(scr) || (scr === "ask" && puu.sami) ? 1 : 0);
const puuLayers = () => ($("puu-view").hidden ? 0 : (puu.sheet ? 1 : 0) + (puu.screen === "review" ? 1 + puuScrLayers(puu.prev) : puuScrLayers(puu.screen)));
function closePuuttuvat() {
  if ($("puu-view").hidden) return false;
  if (puu.sheet) puu.sheet = false;
  else if (puu.screen === "review") puu.screen = puu.prev || "home";
  else if (puuLayers()) puu.screen = "home";
  else { hidePuuttuvat(); return true; }
  renderPuu(); overlayClosed();
  return true;
}

const PUU_ICO = {
  con: '<circle cx="12" cy="12" r="9"/><path d="M8 12.400l2.800 2.800L16 9.500"/>', wri: '<path d="M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19z"/><path d="M14 6.500l3.500 3.500"/>',
  chk: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500M11 8.500v3M11 13.800v.1"/>', ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', no: '<path d="M6 6l12 12M18 6L6 18"/>',
  linnut: SANASTO_ICON.bird, kasvit: SANASTO_ICON.season, hyonteiset: SANASTO_ICON.bug, kalat: SANASTO_ICON.fish, nisakkaat: SANASTO_ICON.paw, arki: SANASTO_ICON.house,
  sienet: '<path d="M3.500 12a8.500 7.500 0 0 1 17 0z"/><path d="M9.800 12v5.800a2.200 2.200 0 0 0 4.400 0V12"/>',
  bot: '<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 8V4.500M9 13v1M15 13v1"/>' };
// Montako yleistä sanaa on vielä ilman käännöstä valitulla kielellä (käyttäjä 2026-12-03): Vahvista ja Käännä yhteensä
function puuMissing() {
  try {
    return puu.sami === "sme" ? all(`SELECT COUNT(*) AS n FROM missing_tr m JOIN dictionary d ON d.id = m.word_id WHERE COALESCE(d.${LANGUAGES[puu.to].col}, '') = ''`)[0].n
      : all("SELECT COUNT(*) AS n FROM missing_minor WHERE lang = ?", [puu.sami])[0].n;
  } catch (e) { return 0; }
}
const puuMissingHtml = () => { const n = puuMissing(); return n ? `<p class="pu-miss">${esc(t("puuMissing", n.toLocaleString({ nb: "nb-NO", en: "en-GB" }[settings.uiLang] || "fi-FI")))}</p>` : ""; };
const puuIco = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PUU_ICO[k]}</svg>`;
// Aiheiden kuvat (kuvat/osiot); aihe ilman kuvaa saa viivakuvakkeen
const PUU_KUVAT = { __proto__: null, linnut: "linnut", kasvit: "kasvit", hyonteiset: "hyonteiset", sienet: "sienet", kalat: "kalat", nisakkaat: "nisakkaat", arki: "arki" };
const puuHtmlLang = { fin: "fi", nob: "nb", eng: "en", smn: "smn", sms: "sms", chk: "" };

function renderPuu() {
  tapGuard();
  const scr = puu.screen;
  $("puu-back").hidden = !puuLayers();
  $("puu-title").textContent = scr === "card" ? (puu.task === "cat" ? t("puuCat")[puu.cat] : t("puuTask")[puu.task][0]) : scr === "sum" ? t("puuDoneBtn") : scr === "review" ? t("puuReview") : t("puuHelp");
  if (scr === "card" && puu.task === "cat" && PUU_KUVAT[puu.cat]) $("puu-title").insertAdjacentHTML("afterbegin", `<span class="pu-ti" aria-hidden="true">${osioKuva(PUU_KUVAT[puu.cat])}</span>`);
  $("puu-body").innerHTML = scr === "ask" ? puuAskHtml() : scr === "card" ? puuCardHtml() : scr === "sum" ? puuSumHtml() : scr === "review" ? puuReviewHtml() : puuHomeHtml();
  const sc = $("puu-body").querySelector(".pu-scroll"); if (sc) sc.scrollTop = 0;
}
const puuWaitHtml = () => { const n = puuPendingCount(); return n ? `<button type="button" class="pu-wait" data-pu="mail"><span>${esc(t("puuWaiting", n))}</span><b>${esc(t("puuSend"))}</b></button>` : ""; };
function puuAskHtml() {
  return `<div class="pu-scroll pu-mid"><p class="pu-ask big">${esc(t("puuAsk"))}</p><div class="pu-langs">${puuSamis().map((l) =>
    `<button type="button" data-pu-sami="${l}" aria-pressed="${l === puu.sami}"><b>${esc(t("puuSami")[l][0])}</b><small lang="${l === "sme" ? "se" : l}">${PUU_SAMI[l]}</small></button>`).join("")}</div></div>${puuWaitHtml()}`;
}
function puuHomeHtml() {
  const cats = puuCats(), num = (n) => n.toLocaleString({ nb: "nb-NO", en: "en-GB" }[settings.uiLang] || "fi-FI");
  const s = t("puuSami")[puu.sami], color = { con: "green", wri: "blue", chk: "yellow" };
  return `<div class="pu-scroll">${puuSamis().length > 1 ? `<button type="button" class="pu-now" data-pu="ask"><span><small>${esc(t("puuNow"))}</small>${esc(s[0])}</span><i>${esc(t("puuChange"))}</i></button>` : ""}
    ${cats.length ? `<p class="pu-ask">${esc(t("puuCatAsk"))}</p><div class="pu-cats">${cats.map((c) => `<button type="button" class="pu-cat" data-pu-cat="${c.id}" style="--k: var(--btn-${c.color}); --kf: var(--flag-${c.color})"><em${PUU_KUVAT[c.id] ? ` class="on-kuva"` : ""}>${PUU_KUVAT[c.id] ? osioKuva(PUU_KUVAT[c.id]) : puuIco(c.id)}</em><span><b>${esc(t("puuCat")[c.id])}</b><small>${esc(t("puuCatN", num(c.n)))}</small></span></button>`).join("")}</div>` : ""}
    <p class="pu-ask">${esc(t(cats.length ? "puuOther" : "puuWhat"))}</p>
    <div class="pu-to"><span>${esc(puu.sami === "sme" ? t("puuInto", t("puuToName")[puu.to]) : t("puuInto", s[1]))}</span>${puu.sami === "sme" ? `<button type="button" data-pu="to">${esc(t("puuChangeTo"))}</button>` : ""}</div>${puuMissingHtml()}
    ${puuTasks().map((k) => `<button type="button" class="pu-task" data-pu-task="${k}" style="--k: var(--btn-${color[k]}); --kf: var(--flag-${color[k]})"><em>${puuIco(k)}</em><span><b>${esc(t("puuTask")[k][0])}</b><small>${esc(t("puuTask")[k][1])}</small></span><i aria-hidden="true">›</i></button>`).join("")}
    <p class="muted small pu-center">${esc(t("puuTenNote"))}</p>
    <details class="pu-how"><summary>${esc(t("puuHowTitle"))}</summary><ul>${t("puuHow")}</ul></details>
    <p class="muted small">${t("puuCredit")}</p></div>${puuWaitHtml()}${puu.sheet ? `<div class="pu-sheet"><div role="dialog" aria-modal="true" aria-label="${esc(t("puuToTitle"))}"><h3>${esc(t("puuToTitle"))}</h3>${PUU_TO.map((l) =>
      `<button type="button" data-pu-to="${l}" aria-pressed="${l === puu.to}">${esc(langName(l))}</button>`).join("")}</div></div>` : ""}`;
}
// Esimerkkilauseessa sanan muoto lihavoituna (perusmuoto tai mikä tahansa sanakirjan muoto)
function puuSentence(r) {
  if (!r.sent) return "";
  let forms;
  try { forms = new Set(all(`SELECT surface FROM paradigms WHERE word_id = ?`, [r.id]).map((x) => x.surface.toLowerCase())); } catch (e) { forms = new Set(); }
  forms.add(r.lemma.toLowerCase());
  const html = esc(r.sent).replace(/[\p{L}\p{M}-]+/gu, (w) => (forms.has(w.toLowerCase()) ? `<mark>${w}</mark>` : w));
  return `<p class="pu-sent" lang="se">${html}</p>`;
}

// Ulkoasu (käyttäjä 26.12.: malli A): sana ja käännökset kortissa kuten sanakortilla. Päämerkitys (käyttöliittymän kieli)
// sinisessä kehyksessä, tarkistettava käännös keltaisessa. Vain piirto: vastausten avaimet ja tallennus ovat ennallaan.
const PUU_YMMARRAN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 13c2.3-3.5 4.7-3.5 7-1s4.7 2.5 7-1"/></svg>';
function puuWordHtml(r, { sub = "", asked = [], skip = [], sent = "", main = true, show = true }) {
  const ui = { fi: "fin", nb: "nob", en: "eng" }[settings.uiLang] || "fin", text = (v) => esc(splitList(v || "").slice(0, 5).join(", "));
  const rows = !show ? [] : [ui, ...PUU_TO.filter((l) => l !== ui)].filter((l) => r[l] && !skip.includes(l) && !asked.some(([a]) => a === l));
  const first = main && !asked.length ? rows.shift() : null;
  return `<div class="pu-word"><div class="pu-w"><h3 lang="se">${esc(r.lemma)}</h3>${sub ? `<p>${sub}</p>` : ""}</div>${sent}` +
    (first ? `<div class="pu-main">${first === ui ? "" : `<small>${esc(langName(first))}</small>`}<span lang="${puuHtmlLang[first]}">${text(r[first])}</span></div>` : "") +
    asked.map(([l, v]) => `<div class="pu-cur"><small>${puuIco("chk")}${esc(langName(l))}</small><span lang="${puuHtmlLang[l]}">${text(v)}</span></div>`).join("") +
    (rows.length ? `<dl class="pu-defs">${rows.map((l) => `<div><dt>${esc(langName(l))}</dt><dd lang="${puuHtmlLang[l]}">${text(r[l])}</dd></div>`).join("")}</dl>` : "") + `</div>`;
}
function puuCardHtml() {
  const r = puu.deck[puu.i], m = puuMarks()[r.key] || {}, live = m.st === "skip" ? {} : m, sel = puuSel(live), lang = puuLang(), v = live.v;
  const choice = (c) => `<button type="button" class="pu-ch" data-pu-cand="${esc(c)}" aria-pressed="${sel.includes(c)}"><i>${puuIco("ok")}</i><span lang="${r.kind === "q" ? "se" : puuHtmlLang[r.kind ? r.lang : lang]}">${esc(c)}</span></button>`;
  // Aiemmin valittu ehdotus näkyy, vaikka ehdotus on vaihtunut uudessa sanakirjassa: muuten sitä ei voisi poistaa ja viestiin menisi molemmat
  const own = r.cands || [], cands = [...own, ...sel.filter((x) => !own.includes(x))];  // aiheiden sanoilla ei ole ehdotuksia (yötesti 28.12.)
  // Vastaus värimerkillä: vihreä oikein, keltainen toisin, punainen väärin
  const ans = (attr, cls, ico, text, on) => `<button type="button" class="pu-ch an ${cls}" ${attr} aria-pressed="${on}"><i>${ico}</i><span>${text}</span></button>`;
  const input = (ph) => `<input type="text" class="pu-in" maxlength="200" autocomplete="off" autocapitalize="none" spellcheck="true" lang="${puuHtmlLang[r.kind ? r.lang || "" : lang] || ""}" placeholder="${esc(ph)}" aria-label="${esc(t("puuInputLabel", r.lemma))}" value="${esc(puuOwnText(live))}">`;
  const pos = () => esc(wordClassLabel(r.pos, r.subtype).toLowerCase()), qst = (x) => `<p class="pu-q">${esc(x)}</p>`;
  let b;
  if (r.kind === "word") {
    b = puuWordHtml(r, { sub: r.pos ? pos() : "", asked: [[r.lang, r.now]] }) + qst(t("puuIsRight", langName(r.lang))) +
      ans('data-pu-v="right"', "yes", puuIco("ok"), esc(t("puuRight")), v === "right") + ans('data-pu-v="wrong"', "no", puuIco("no"), esc(t("puuWrong")), v === "wrong") +
      (v === "wrong" ? qst(t("puuWhatRight")) + cands.map(choice).join("") + input(t(cands.length ? "puuOwn" : "puuWrite")) : "");
  } else if (r.kind === "cat") {
    const tr = r.asked.length > 0, oth = (attr, text, on) => ans(`data-pu-cv="other"${attr}`, "oth", PUU_YMMARRAN, text, on);
    b = puuWordHtml(r, { sub: r.latin ? `<i lang="la">${esc(r.latin)}</i>` : pos(), asked: r.asked.map((l) => [l, r[l]]) }) + qst(t(tr ? "puuCatQTr" : "puuCatQ")) +
      ans('data-pu-cv="yes"', "yes", puuIco("ok"), esc(t(tr ? "puuCatYesTr" : "puuCatYes")), v === "yes") +
      r.alts.map((a) => oth(` data-pu-alt="${esc(a)}"`, `${esc(t("puuCatAlt"))} <b lang="se">${esc(a)}</b>`, v === "other" && sel.includes(a))).join("") +
      oth("", esc(t("puuCatOther")), v === "other" && !sel.length) + ans('data-pu-cv="wrong"', "no", puuIco("no"), esc(t(tr ? "puuCatNoTr" : "puuCatNo")), v === "wrong") +
      (v === "other" || v === "wrong" ? input(t("puuCatOwn")) : "");
  } else if (r.kind === "q") {
    b = puuWordHtml(r, { sub: esc(r.info), show: false }) + qst(r.q) + cands.map(choice).join("") + input(t("puuComment"));
  } else {
    const s = t("puuSami")[puu.sami], sme = puu.sami === "sme";
    b = puuWordHtml(r, { sub: esc(sme ? "" : t("puuSami").sme[0].toLowerCase() + " · ") + pos(), sent: puuSentence(r), skip: sme ? [puu.to] : [], main: false }) +
      qst(t("puuWhatIs", sme ? t("puuToName")[puu.to] : s[1])) +
      (cands.length ? `<span class="pu-bot">${puuIco("bot")}${esc(t("puuMachine"))}</span>${cands.map(choice).join("")}` : "") + input(cands.length ? t("puuOwn") : t("puuWrite"));
  }
  const last = puu.i === puu.deck.length - 1;
  return `<div class="pu-bar" role="progressbar" aria-valuemin="1" aria-valuemax="${puu.deck.length}" aria-valuenow="${puu.i + 1}" aria-label="${esc(t("puuPos", puu.i + 1, puu.deck.length))}"><i style="width:${Math.round(100 * (puu.i + 1) / puu.deck.length)}%"></i></div>
    <div class="pu-scroll" data-key="${esc(r.key)}">${b}</div>
    <div class="pu-foot"><button type="button" data-pu="prev" aria-label="${esc(t("puuPrev"))}"${puu.i ? "" : " disabled"}>‹</button><button type="button" data-pu="skip">${esc(t("puuSkip"))}</button><button type="button" class="nx" data-pu="next">${esc(last ? t("puuDoneBtn") : t("puuNext"))}</button>${puuStopHtml()}</div>`;
}
// Lopeta kesken (käyttäjä 2026-12-03): yhteenveto, jossa vastaukset voi tarkistaa ja lähettää. Paikka on aina varattu, ettei ruutu hypi
const puuStopHtml = () => { const n = puuPendingCount(); return `<button type="button" class="pu-stop" data-pu="stop"${n ? "" : " disabled"}>${esc(t("puuStop", n))}</button>`; };
function puuSumHtml() {
  const marks = puuMarks(), rows = puu.deck.filter((r) => marks[r.key] && puuIsPending(marks[r.key])), n = puuPendingCount(), more = puuDeck().some((r) => !marks[r.key]);
  return `<div class="pu-scroll"><div class="pu-thanks"><span>${puuIco("ok")}</span><h3>${esc(puu.deck.length ? (rows.length ? t("puuThanks") : t("puuNoAns")) : t("puuAllDone"))}</h3><p>${esc(n ? t("puuSendNote") : t("puuSkipNote"))}</p></div>
    ${rows.length ? `<dl class="pu-sum">${rows.map((r) => `<div><dt lang="se">${esc(r.lemma)}</dt><dd>${esc(marks[r.key].s)}</dd></div>`).join("")}</dl>` : ""}</div>
    <div class="pu-foot two">${more ? `<button type="button"${n ? "" : ' class="nx"'} data-pu="again">${esc(t("puuAgain"))}</button>` : `<button type="button"${n ? "" : ' class="nx"'} data-pu="home">${esc(t("back"))}</button>`}${n ? `<button type="button" class="nx" data-pu="mail">${esc(t("puuSendN", n))}</button>` : ""}</div>`;
}
function puuStart(task) {
  const layered = puuLayers();
  puu.direct = false; puu.task = task; puu.deck = puuDeck(); puu.i = 0; puu.screen = puu.deck.length ? "card" : "sum";
  renderPuu();
  if (!layered) overlayOpened();
}
function puuGo(delta) {
  if (puu.i + delta >= puu.deck.length) puu.screen = "sum"; else puu.i = Math.max(0, puu.i + delta);
  renderPuu();
}

// Kaikki lähettämättömät kielittäin: { otsikko, id: [kieli, avain], line }
function puuPending() {
  const out = [];
  for (const [lang, marks] of Object.entries(puuStore())) {
    const name = lang === PUU_CATL ? t("puuCatHead") : lang === "chk" ? t("puuTask").chk[0] : PUU_SAMI[lang] ? t("puuSami")[lang][0] : LANGUAGES[lang] ? langName(lang) : lang;
    for (const [key, m] of Object.entries(marks)) {
      if (!puuIsPending(m)) continue;
      const p = key.split("|"), sel = puuSel(m);
      const word = lang === PUU_CATL ? `${p[0]} (${[p[1], typeof m.x === "string" ? m.x : ""].filter(Boolean).join(", ")})` : lang === "chk" ? (p[0] === "?" ? p[1] : `${p[0]} (${p[1]}, ${LANGUAGES[p[2]] ? langName(p[2]) : p[2]})`) : p.length < 2 ? key : `${p[0]} (${p[1]})`;
      out.push({ name, id: [lang, key], line: `${word} = ${m.s.trim()}${sel.length && lang !== "chk" && lang !== PUU_CATL ? ` [${t("puuAccepted")}: ${sel.join(", ")}]` : ""}` });
    }
  }
  return out;
}
// Viesti osissa: yksi mailto-osoite enintään PUU_MAIL_MAX merkkiä
function puuMessage(items, max = PUU_MAIL_MAX) {
  const head = `${t("puuMailHead")}\n${$("about-version").textContent}\n`, ids = [];
  let body = head, name = "", used = encodeURIComponent(`mailto:${REPORT_ADDRESS}?subject=${t("puuMailSubject", items.length)}&body=${head}`).length;
  for (const it of items) {
    const add = (it.name !== name ? `\n${it.name}:\n` : "") + it.line + "\n", len = encodeURIComponent(add).length;
    if (ids.length && used + len > max) break;
    body += add; used += len; name = it.name; ids.push(it.id);
  }
  return { subject: t("puuMailSubject", ids.length), body, ids };
}
// Tarkista ennen lähettämistä (käyttäjä 04.12.): kaikki lähettämättömät vastaukset kaikilla kielillä, jokaisen voi poistaa
// lähetyksestä (esim. kirjoitusvirhe) ja palauttaa. Poistettu merkitään heti (st: "removed"): sitä ei lähetetä eikä sanaa
// kysytä uusissa erissä; Palauta kirjoittaa alkuperäisen vastauksen takaisin. Lähetä avaa saman viesti-ikkunan kuin ennen (sähköposti tai kopiointi).
function puuReviewOpen() {
  if (!puuPendingCount()) { toast(t("puuSendNone")); return; }
  const was = puuLayers();
  if (puu.screen !== "review") puu.prev = puu.screen;
  puu.screen = "review"; puu.sheet = false; puu.removed = []; renderPuu();
  if (puuLayers() > was) overlayOpened();
}
function puuReviewHtml() {
  const items = puuPending(), rem = puu.removed || [], all_ = [...items.map((it) => ({ ...it, gone: false })), ...rem.map((x) => ({ ...x.item, gone: true }))];
  const groups = [...new Set(all_.map((it) => it.name))];
  const row = (it) => { const i = it.line.indexOf(" = "), w = i < 0 ? it.line : it.line.slice(0, i), a = i < 0 ? "" : it.line.slice(i + 3);
    return `<div class="pu-rv${it.gone ? " gone" : ""}"><div><b lang="se">${esc(w)}</b><span>${esc(it.gone ? t("puuRemoved") : a)}</span></div><button type="button" data-pu-rv="${esc(JSON.stringify(it.id))}" data-pu-rv-act="${it.gone ? "back" : "rm"}">${esc(it.gone ? t("puuRestore") : t("puuRemove"))}</button></div>`; };
  const n = items.length;
  return `<div class="pu-scroll"><p class="pu-rv-note">${esc(n ? t("puuReviewNote", n) : t("puuSendNone"))}</p>${groups.map((g) => `<h3 class="pu-rv-h">${esc(g)}</h3>${all_.filter((it) => it.name === g).map(row).join("")}`).join("")}</div>
    <div class="pu-foot two"><button type="button" data-pu="revback">${esc(t("back"))}</button><button type="button" class="nx" data-pu="send"${n ? "" : " disabled"}>${esc(t("puuSendN", n))}</button></div>`;
}
function puuReviewToggle(idStr, act) {
  let lang, key; try { [lang, key] = JSON.parse(idStr); } catch (e) { return; } const s = puuStore(); puu.removed = puu.removed || [];
  if (act === "rm") {
    const item = puuPending().find((it) => it.id[0] === lang && it.id[1] === key), mark = s[lang]?.[key];
    if (!item || !mark) return;
    // Poistettu ei jää odottamaan eikä tule uusiin eriin (käyttäjä 04.12.): merkintä "removed" (ei luonnos, ei ohitettu)
    puu.removed.push({ item, mark }); s[lang][key] = { s: "", st: "removed" };
  } else {
    const i = puu.removed.findIndex((x) => x.item.id[0] === lang && x.item.id[1] === key);
    if (i < 0) return;
    (s[lang] || (s[lang] = {}))[key] = puu.removed[i].mark; puu.removed.splice(i, 1);
  }
  puuSave(s); puuOpenLabel();
  const y = $("puu-body").querySelector(".pu-scroll")?.scrollTop || 0; renderPuu(); const sc = $("puu-body").querySelector(".pu-scroll"); if (sc) sc.scrollTop = y;
}
function puuSendAll() {
  const items = puuPending();
  if (!items.length) { toast(t("puuSendNone")); return; }
  // Kopioi viesti vie aina kaikki vastaukset (kopioinnilla ei ole pituusrajaa). Sähköpostiohjelmalle menee osa vain, jos
  // mailto-osoite olisi liian pitkä (Windows, 1 800 merkkiä): silloin vain sen osan vastaukset merkitään lähetetyiksi
  // (RC-testi 05.12.: Windowsin kopio sisälsi vain 16 vastausta).
  const all_ = puuMessage(items, Infinity), part = puuMessage(items);
  const done = (msg) => () => {
    const s = puuStore();
    for (const [lang, key] of msg.ids) if (s[lang]?.[key]) s[lang][key].st = "sent";
    puuSave(s); puuOpenLabel();
    if (puu.screen === "review") { puu.screen = puu.prev && puu.prev !== "review" ? puu.prev : "home"; puu.removed = []; if (!$("puu-view").hidden) overlayClosed(); }
    if (!$("puu-view").hidden) renderPuu();
    if (puuPending().length) setTimeout(() => toast(t("puuMorePart"), 6000), 300);
  };
  openMail(all_.subject, all_.body, done(all_), part.ids.length < all_.ids.length ? { subject: part.subject, body: part.body, onDone: done(part) } : null);
}

// Aloitussivu (käyttäjä 2026-12-03): kerran käyttäjää kohden, 1.3.0:n ensimmäisellä käynnistyksellä (myöhemmät päivitykset eivät tuo
// sitä takaisin), painike näkyy 5 sekuntia ohjerivin päällä ja häipyy sitten
// ohjetekstiksi. Rivi on silloin ohjeen ensimmäisenä, seuraavasta käynnistyksestä alkaen tavallisella paikallaan; mikään ei siirry.
const HELP_MS = 5000, HELP_KEY = "satni-auta-versio";
let helpIntroOn = null;
function helpIntro() {
  if (helpIntroOn === null) { try { helpIntroOn = !localStorage.getItem(HELP_KEY); } catch (e) { helpIntroOn = false; } }
  const dl = document.querySelector("#welcome .tips"), rows = dl ? [...dl.querySelectorAll("[data-help]")] : [];
  if (!helpIntroOn || rows.length !== 2 || dl.querySelector(".help-cover")) return;
  dl.prepend(...rows);
  dl.insertAdjacentHTML("beforeend", `<div class="help-cover">${$("help-tpl").innerHTML}</div>`);
  const cover = dl.querySelector(".help-cover"), btn = cover.firstElementChild;
  btn.querySelector("[data-i18n]").textContent = t("puuHelp");
  // Lähtölaskenta 5–1 nuolen paikalla; ruudunlukijalle hiljaa, koska sama ohje jää riviksi
  btn.querySelector("svg").outerHTML = `<span class="auta-cd" aria-hidden="true"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.500"/><circle class="run" cx="18" cy="18" r="15.500" pathLength="100"/></svg><b>${HELP_MS / 1000}</b></span>`;
  const cd = btn.querySelector(".auta-cd b"), ring = btn.querySelector(".run");
  puuOpenLabel();
  const size = () => { const a = rows[0].getBoundingClientRect(), z = rows[1].getBoundingClientRect(), k = a.width / (rows[0].offsetWidth || a.width); cover.style.height = `${(z.bottom - a.top) / k}px`; };
  size();
  btn.onclick = () => { helpIntroOn = false; cover.remove(); try { localStorage.setItem(HELP_KEY, "1"); } catch (e) { /* yksityinen tila */ } openPuuttuvat(); };
  let seen = 0;  // aika kuluu vain, kun painike on näkyvissä eikä kukaan ole koskemassa siihen
  const tick = setInterval(() => {
    if (!cover.isConnected) { clearInterval(tick); return; }
    if ($("first-run").open || document.querySelector("dialog[open]") || $("welcome").hidden || document.hidden || overlayOpen()) return;
    size();
    seen += 250;
    cd.textContent = Math.max(0, Math.ceil((HELP_MS - seen) / 1000)) || ""; ring.style.strokeDashoffset = Math.min(100, 100 * seen / HELP_MS);
    if (seen < HELP_MS || btn.matches(":active, :focus-visible")) return;
    clearInterval(tick); helpIntroOn = false;
    try { localStorage.setItem(HELP_KEY, "1"); } catch (e) { /* yksityinen tila */ }
    cover.classList.add("out"); setTimeout(() => cover.remove(), 700);
  }, 250);
}

function bindPuuttuvat() {
  { const wait = () => (typeof db !== "undefined" && db ? puuMigrate() : setTimeout(wait, 1500)); setTimeout(wait, 1500); }
  if (!$("puu-view")) return;
  for (const b of document.querySelectorAll("[data-puu-open]")) b.addEventListener("click", () => { if ($("support-dlg").open) $("support-dlg").close(); openPuuttuvat(); });
  $("panel-meanings").addEventListener("click", (e) => {
    const line = e.target.closest("[data-pu-line]"), id = line && +line.dataset.puLine; if (!line) return;
    if (e.target.closest("[data-pu-ask]")) openPuuWord(id);
    else if (e.target.closest("[data-pu-hide]")) { const r = puuCatRows("", id)[0]; if (r) { const s = puuStore(); (s[PUU_CATL] ||= {})[r.key] = { s: "", st: "skip" }; puuSave(s); } line.remove(); }
  });
  $("puu-close").onclick = () => hidePuuttuvat();
  $("puu-back").onclick = () => closePuuttuvat();
  const body = $("puu-body"), own = () => body.querySelector(".pu-in")?.value ?? "";
  // Valinnat ilman uudelleenpiirtoa, jotta näppäimistö ja vieritys pysyvät
  const refresh = (r) => { const st = body.querySelector(".pu-stop"); if (st) st.outerHTML = puuStopHtml(); const sel = puuSel(puuMarks()[r.key] || {}); for (const b of body.querySelectorAll("[data-pu-cand]")) b.setAttribute("aria-pressed", sel.includes(b.dataset.puCand)); };
  body.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) { if (e.target.classList.contains("pu-sheet")) closePuuttuvat(); return; }
    if (b.disabled || performance.now() - (puu.openedAt || 0) < 350) return;  // tuplanapautus avaavaan painikkeeseen ei valitse mitään
    const d = b.dataset, r = puu.deck[puu.i];
    if (d.puRv) { puuReviewToggle(d.puRv, d.puRvAct); return; }
    if (d.puSami) { const was = puuLayers(); puu.sami = d.puSami; puuSavePick(); puu.screen = "home"; renderPuu(); if (was) overlayClosed(); return; }
    if (d.puTo) { puu.to = d.puTo; puuSavePick(); closePuuttuvat(); return; }
    if (d.puTask) { puuStart(d.puTask); return; }
    if (d.puCat) { puu.cat = d.puCat; puuStart("cat"); return; }
    if (d.puCv) {
      const m = puuMarks()[r.key] || {}, was = m.st !== "skip" && b.getAttribute("aria-pressed") === "true";
      puuSaveCat(r, was ? "" : d.puCv, d.puAlt ? [d.puAlt] : [], own() || (m.st === "draft" ? m.own : ""));
      const y = body.querySelector(".pu-scroll").scrollTop; renderPuu(); const sc = body.querySelector(".pu-scroll"); sc.scrollTop = y;
      const again = [...body.querySelectorAll("[data-pu-cv]")].find((x) => x.dataset.puCv === d.puCv && x.dataset.puAlt === d.puAlt); again?.focus({ preventScroll: true });
      const f = body.querySelector(".pu-in"); if (f) f.scrollIntoView({ block: "nearest" });
      return;
    }
    if (d.puCand !== undefined) {
      const m = puuMarks()[r.key] || {}, sel = m.st === "skip" ? [] : puuSel(m), c = d.puCand;
      puuSaveAnswer(r, sel.includes(c) ? sel.filter((x) => x !== c) : r.single ? [c] : [...sel, c], own(), r.kind === "word" ? "wrong" : "");
      refresh(r); return;
    }
    if (d.puV) { const m = puuMarks()[r.key], same = m?.st !== "skip" && m?.v === d.puV; if (same) puuSetMark(r.key, null); else puuSaveAnswer(r, [], "", d.puV); const y = body.querySelector(".pu-scroll").scrollTop; renderPuu(); body.querySelector(".pu-scroll").scrollTop = y; body.querySelector(`[data-pu-v="${d.puV}"]`).focus({ preventScroll: true }); return; }
    switch (d.pu) {
      case "ask": puu.screen = "ask"; renderPuu(); overlayOpened(); break;
      case "to": puu.sheet = true; renderPuu(); overlayOpened(); body.querySelector(".pu-sheet button").focus({ preventScroll: true }); break;
      case "skip": puuSetMark(r.key, { s: "", st: "skip" }); puuGo(1); break;
      case "next": puuGo(1); break;
      case "stop": puu.screen = "sum"; renderPuu(); break;
      case "prev": puuGo(-1); break;
      case "again": puuStart(puu.task); break;
      case "home": closePuuttuvat(); break;
      case "mail": puuReviewOpen(); break;
      case "send": puuSendAll(); break;
      case "revback": closePuuttuvat(); break;
    }
  });
  // Alapalkin painike näppäimistö auki: kenttä pitää kohdistuksen, ettei näppäimistö ala sulkeutua kesken napautuksen.
  // Muuten ikkuna kasvoi sormen ollessa painikkeella, painikkeet siirtyivät ja napautus meni ohi (Seuraava ei vaihtanut
  // sanaa; kaikki neljä puhelinta 05.12., kbtap.js). Näppäimistö sulkeutuu, kun kortti vaihtuu.
  body.addEventListener("mousedown", (e) => { if (e.target.closest(".pu-foot button") && document.activeElement?.closest?.(".pu-in")) e.preventDefault(); });
  // Oma vastaus tallentuu kirjoitettaessa; tyhjä kenttä ilman valintoja poistaa merkinnän
  body.addEventListener("input", (e) => {
    if (!e.target.closest(".pu-in")) return;
    const r = puu.deck[puu.i], m = puuMarks()[r.key] || {};
    if (r.kind === "cat") { puuSaveCat(r, m.v || "other", puuSel(m), e.target.value.replace(/\s+/g, " ")); refresh(r); return; }
    puuSaveAnswer(r, m.st === "skip" ? [] : puuSel(m), e.target.value.replace(/\s+/g, " "), r.kind === "word" ? "wrong" : "");
    refresh(r);
  });
  body.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || !e.target.closest(".pu-in")) return;
    e.preventDefault();
    e.target.blur();
    puuGo(1);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open]") && closePuuttuvat()) e.preventDefault();
  });
  // Androidin takaisin-ele: ensin avoin ikkuna, sitten arkki, sana ja näkymä
  const closeOcrBase = window.closeOcr;
  window.closeOcr = () => {
    if (!$("puu-view").hidden) {
      const d = topDialog();
      if (d) { d.close(); return true; }
      return closePuuttuvat();
    }
    return closeOcrBase ? closeOcrBase() : false;
  };
  puuOpenLabel();
  overlayLayerFns.push(puuLayers);
  const setUiBase = window.setUiLanguage;
  window.setUiLanguage = (code) => { setUiBase(code); puuOpenLabel(); helpIntro(); if (!$("puu-view").hidden) { if (puu.task === "chk" && puu.screen === "card") { puu.deck = puuDeck(); puu.i = 0; if (!puu.deck.length) puu.screen = "sum"; } renderPuu(); } };
  // Androidissa sanakirja on valmis heti (natiivi SQLite), ja aloitussivu piirtyy app.js:n main()-funktiossa ennen tämän
  // tiedoston latautumista: helpIntro ei silloin ollut vielä olemassa, eikä painiketta näkynyt koskaan (yötesti 04.12.)
  if (!$("welcome").hidden) helpIntro();
  // MainActivity kutsuu applyStaticTexts() sivun latauduttua (onPageFinished), ja ohjerivien uudelleenpiirto poisti painikkeen,
  // jos se ehti jo näkyviin (Motorola 04.12.): painike takaisin jokaisen uudelleenpiirron jälkeen
  const applyBase = window.applyStaticTexts;
  window.applyStaticTexts = () => { applyBase(); helpIntro(); };
}
bindPuuttuvat();
