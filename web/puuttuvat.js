"use strict";
// --- Puuttuvat käännökset (Osallistu ja tue -> oma näkymä; käyttäjä 2026-12-01) ---
// Sanat, joilta puuttuu käännös valitulla kielellä, siinä järjestyksessä kuin niitä käytetään oikeissa teksteissä
// (SIKOR-korpus, CC BY 3.0; puuttuvat.py -> missing_tr), 50 sanan ryhmissä. Ryhmässä yksi sana kerrallaan: korpuksen
// esimerkkilause, muiden kielten käännökset ja tarkistamaton ehdotus (puuttuvat_vihjeet.py -> missing_hint), Oikein
// hyväksyy ehdotuksen ja siirtyy seuraavaan, Ohita ohittaa. Lähetä tarkistetut lähettää kaikki lähettämättömät milloin
// tahansa sähköpostilla käyttäjän omasta sovelluksesta (mailto, kuten virheilmoitus) tai kopioi ne (verkkoposti,
// työpöytä ilman sähköpostiohjelmaa). Mitään ei lähetetä itsestään; alapalkki kertoo aina, mitä ei ole vielä lähetetty.
// Mikään ei mene sanakirjaan ennen kuin ehdotus on tarkistettu. Edistyminen säilyy vain tällä laitteella.
const PUU_GROUP = 50;
const PUU_LANGS = ["fin", "nob", "eng"];
const PUU_KEY = "satni-puuttuvat";
const PUU_MAIL_MAX = 1800;  // mailto-osoitteen enimmäispituus (Windowsin sähköpostiohjelmat katkaisevat noin 2 000 merkin jälkeen)
const PUU_CLASSES = { all: null, V: ["V"], N: ["N"], A: ["A"], other: null };
let puuLang = null, puuClass = "all", puuGroup = null, puuIdx = 0, puuRows = null, puuRowsKey = "";

// Vioittunut tallenne (ei objekti, kielen arvo ei objekti, merkintä null) ei saa kaataa näkymää (yötesti 02.12.)
const puuObj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : null);
function puuStore() {
  let s;
  try { s = puuObj(JSON.parse(localStorage.getItem(PUU_KEY) || "{}")); } catch (e) { s = null; }
  if (!s) return {};
  for (const [lang, marks] of Object.entries(s)) {
    if (!puuObj(marks)) { delete s[lang]; continue; }
    for (const [id, m] of Object.entries(marks)) if (!puuObj(m)) delete marks[id];
  }
  return s;
}
function puuSave(s) {
  try { localStorage.setItem(PUU_KEY, JSON.stringify(s)); } catch (e) { /* yksityinen tila: ei tallennusta */ }
}
// Yhden kielen merkinnät: { word_id: { sel: [valitut ehdotukset], own: oma lisäys, s: koko käännös, st: "draft" (tarkistettu,
// ei lähetetty) | "sent" | "skip" } }. Käyttäjä 2026-12-01: ehdotuksista voi valita useamman, ja omat sanat täydentävät niitä.
function puuMarks(lang = puuLang) { return puuStore()[lang] || {}; }
function puuSetMark(id, mark) {
  const s = puuStore(), m = s[puuLang] || (s[puuLang] = {});
  if (mark) m[id] = mark; else delete m[id];
  puuSave(s);
}

// Sanalista: käännöksettömät sanat valitulla kielellä, yleisin ensin (sama luku = aakkosjärjestys)
function puuList() {
  const key = `${puuLang}|${puuClass}`;
  if (puuRows && puuRowsKey === key) return puuRows;
  const col = LANGUAGES[puuLang].col;
  let rows;
  try {
    rows = all(`SELECT d.id, d.sme_lemma AS lemma, d.pos, d.subtype, m.n, m.sent, d.finnish_translation AS fin,
      d.nob_translation AS nob, d.eng_translation AS eng, h.cands FROM missing_tr m JOIN dictionary d ON d.id = m.word_id
      LEFT JOIN missing_hint h ON h.word_id = m.word_id AND h.lang = ?
      WHERE COALESCE(d.${col}, '') = '' ORDER BY m.n DESC, d.sme_lemma`, [puuLang]);
  } catch (e) { rows = []; }
  if (puuClass === "other") rows = rows.filter((r) => !["V", "N", "A"].includes(r.pos));
  else if (PUU_CLASSES[puuClass]) rows = rows.filter((r) => PUU_CLASSES[puuClass].includes(r.pos));
  puuRows = rows; puuRowsKey = key;
  return rows;
}
// Valinnat + oma lisäys yhdeksi käännökseksi (pilkuilla, ei kahdesti)
function puuCompose(sel, own) {
  const out = [];
  for (const x of [...sel, ...own.split(",")].map((y) => y.trim()).filter(Boolean)) if (!out.some((y) => y.toLowerCase() === x.toLowerCase())) out.push(x);
  return out.join(", ");
}
function puuSaveWord(id, sel, own) {
  const s = puuCompose(sel, own);
  puuSetMark(id, s ? { sel, own, s, st: "draft" } : null);
}
// Vanhan muodon merkintä (s + acc) valinnoiksi
const puuSel = (m) => m?.sel || (m?.acc && m.s ? [m.s] : []);
const puuOwnText = (m) => (m?.sel ? m.own || "" : m?.acc ? "" : m?.s || "");
const puuGroupRows = () => puuList().slice(puuGroup * PUU_GROUP, (puuGroup + 1) * PUU_GROUP);

function openPuuttuvat() {
  if (typeof closeDrawer === "function") closeDrawer();
  stopTts();
  if (!puuLang) puuLang = PUU_LANGS.includes(settings.lang) ? settings.lang : "fin";
  $("puu-view").hidden = false;
  puuGroup = null;
  renderPuu();
  overlayOpened();
}
function hidePuuttuvat() {
  tapGuard();
  const was = !$("puu-view").hidden;
  $("puu-view").hidden = true;
  puuGroup = null;
  // Suljettu näkymä ei pidä ~2 400 elementtiä muistissa (emulaattorin kestotesti 02.12.); avaus piirtää aina uudelleen
  $("puu-body").textContent = "";
  if (was) overlayClosed();
}
// Takaisin: ryhmästä ryhmälistaan, sitten kiinni
function closePuuttuvat() {
  if ($("puu-view").hidden) return false;
  if (puuGroup !== null) { puuGroup = null; renderPuu(); } else hidePuuttuvat();
  return true;
}

const puuFmt = (n) => n.toLocaleString(settings.uiLang === "en" ? "en" : settings.uiLang === "nb" ? "nb" : "fi");

// Alapalkki: mitä on tarkistettu mutta ei lähetetty (aina näkyvissä, ettei kukaan luule ehdotusten jo lähteneen)
function puuSendBar() {
  const marks = Object.values(puuMarks());
  const pending = marks.filter((m) => m.st === "draft" && (m.s || "").trim()).length, sent = marks.filter((m) => m.st === "sent").length;
  const status = pending ? `<p class="puu-status warn" role="status">${esc(t("puuPendingBar", pending))}</p>`
    : sent ? `<p class="puu-status ok" role="status">${esc(t("puuSentBar", sent))}</p>`
      : `<p class="puu-status" role="status">${esc(t("puuNoneSent"))}</p>`;
  return `<div class="puu-send">${status}
    <div class="puu-send-btns"><button type="button" class="chip-btn${pending ? " primary" : ""}" id="puu-mail">${esc(pending ? t("puuSendChecked", pending) : t("puuSendNone"))}</button>
</div>
    ${pending ? `<p class="muted small">${esc(t("puuSendNote"))}</p>` : ""}</div>`;
}

function renderPuu() {
  tapGuard();
  $("puu-back").hidden = puuGroup === null;
  if (puuGroup !== null) { renderPuuWord(); return; }
  $("puu-title").textContent = t("puuTitle");
  const rows = puuList(), marks = puuMarks();
  const groups = Math.ceil(rows.length / PUU_GROUP);
  const langChips = PUU_LANGS.map((l) => `<button type="button" class="chip-btn${l === puuLang ? " active" : ""}" data-puu-lang="${l}" aria-pressed="${l === puuLang}">${esc(langName(l))}</button>`).join("");
  const classChips = Object.keys(PUU_CLASSES).map((c) => `<button type="button" class="chip-btn${c === puuClass ? " active" : ""}" data-puu-class="${c}" aria-pressed="${c === puuClass}">${esc(t("puuClass")[c])}</button>`).join("");
  let list = "";
  for (let g = 0; g < groups; g++) {
    const part = rows.slice(g * PUU_GROUP, (g + 1) * PUU_GROUP);
    const done = part.filter((r) => marks[r.id]).length, wait = part.filter((r) => marks[r.id]?.st === "draft").length;
    const hi = part[0].n, lo = part[part.length - 1].n;
    list += `<button type="button" class="puu-group" data-puu-group="${g}">
      <span class="puu-g-top"><b>${g * PUU_GROUP + 1}–${g * PUU_GROUP + part.length}</b><small>${esc(t("puuTimes", puuFmt(lo), puuFmt(hi)))}</small></span>
      <span class="puu-bar" aria-hidden="true"><i style="width:${Math.round(100 * done / part.length)}%"></i></span>
      <span class="puu-g-bottom"><small class="puu-g-done">${esc(t("puuDone", done, part.length))}</small>${wait ? `<small class="puu-wait">${esc(t("puuWaiting", wait))}</small>` : ""}</span></button>`;
  }
  $("puu-body").innerHTML = `<div class="puu-scroll"><p class="puu-intro">${esc(t("puuIntro", puuFmt(rows.length), langName(puuLang)))}</p>
    <div class="puu-chips" role="group" aria-label="${esc(t("puuLangLabel"))}">${langChips}</div>
    <div class="puu-chips" role="group" aria-label="${esc(t("puuClassLabel"))}">${classChips}</div>
    ${puuHowTo()}
    <div class="puu-groups">${list || `<p class="muted">${esc(t("puuNone"))}</p>`}</div>
    <p class="muted small puu-credit">${t("puuCredit")}</p></div>${puuSendBar()}`;
  $("puu-body").querySelector(".puu-scroll").scrollTop = 0;
}

function puuHowTo() {
  return `<details class="puu-howto"><summary>${esc(t("puuHowTitle"))}</summary><ul>${t("puuHow", langName(puuLang))}</ul></details>`;
}

function puuHints(r) {
  const out = [];
  for (const l of PUU_LANGS) {
    if (l !== puuLang && r[l]) out.push(`<span><b>${esc(langName(l))}:</b> ${esc(r[l])}</span>`);
  }
  return out.length ? out.join("") : `<span class="muted">${esc(t("puuNoHints"))}</span>`;
}
// Esimerkkilauseessa sanan muoto lihavoituna (perusmuoto tai mikä tahansa sanakirjan muoto)
function puuSentence(r) {
  if (!r.sent) return "";
  let forms;
  try { forms = new Set(all(`SELECT surface FROM paradigms WHERE word_id = ?`, [r.id]).map((x) => x.surface.toLowerCase())); } catch (e) { forms = new Set(); }
  forms.add(r.lemma.toLowerCase());
  const html = esc(r.sent).replace(/[\p{L}\p{M}-]+/gu, (w) => (forms.has(w.toLowerCase()) ? `<mark>${w}</mark>` : w));
  return `<p class="puu-sent" lang="se">${html}</p>`;
}

// Ryhmän sana kerrallaan: pisterivi (napauttamalla sanaan), sanakortti, ehdotus ja Oikein, oma käännös, Ohita,
// ← ja Seuraava sana, alapalkki
function renderPuuWord() {
  const rows = puuGroupRows(), marks = puuMarks();
  if (!rows.length) { puuGroup = null; renderPuu(); return; }
  puuIdx = Math.max(0, Math.min(puuIdx, rows.length - 1));
  const r = rows[puuIdx], m = marks[r.id] || {};
  $("puu-title").textContent = `${puuGroup * PUU_GROUP + 1}–${puuGroup * PUU_GROUP + rows.length} · ${langName(puuLang)}`;
  const dots = rows.map((x, i) => {
    const st = marks[x.id]?.st, cls = st === "skip" ? "s" : st ? "c" : "";
    return `<button type="button" class="puu-dot${cls ? " " + cls : ""}${i === puuIdx ? " now" : ""}" data-puu-idx="${i}" aria-label="${esc(x.lemma)}"${i === puuIdx ? ' aria-current="true"' : ""}></button>`;
  }).join("");
  const cands = (r.cands || "").split(" | ").filter(Boolean);
  const sel = m.st === "skip" ? [] : puuSel(m);
  const sug = cands.length ? `<div class="puu-sug" role="group" aria-label="${esc(t("puuSugLabel"))}"><span class="puu-sug-lab">${esc(t("puuSugLabel"))}</span>
      <span class="puu-sug-hint">${esc(t("puuSugPick"))}</span>
      <span class="puu-cands">${cands.map((c) => { const on = sel.includes(c);
        return `<button type="button" class="chip-btn puu-cand${on ? " on" : ""}" data-puu-cand="${esc(c)}" aria-pressed="${on}">${on ? "✓ " : ""}${esc(c)}</button>`; }).join("")}</span></div>` : "";
  const lang = puuLang === "fin" ? "fi" : puuLang === "nob" ? "nb" : "en";
  const last = puuIdx === rows.length - 1;
  $("puu-body").innerHTML = `<div class="puu-scroll">
    <div class="puu-dots" role="group" aria-label="${esc(t("puuPos", puuIdx + 1, rows.length))}">${dots}</div>
    <div class="puu-card" data-id="${r.id}">
      <div class="puu-w-top"><b lang="se">${esc(r.lemma)}</b><small>${esc(t("puuPos", puuIdx + 1, rows.length))}</small></div>
      <small class="muted">${esc(wordClassLabel(r.pos, r.subtype).toLowerCase())} · ${esc(t("puuN", puuFmt(r.n)))}</small>
      <div class="puu-hints">${puuHints(r)}</div>
      ${puuSentence(r)}
      ${sug}
      <div class="puu-in-wrap"><input type="text" class="puu-in" maxlength="200" autocomplete="off" autocapitalize="none" spellcheck="true" lang="${lang}"
        placeholder="${esc(cands.length ? t("puuOwn") : t("puuPlaceholder", langName(puuLang)))}" value="${esc(m.st === "skip" ? "" : puuOwnText(m))}" aria-label="${esc(t("puuInputLabel", r.lemma))}"></div>
      <p class="puu-answer" aria-live="polite">${m.s && m.st !== "skip" ? `${esc(t("puuAnswer"))} <b>${esc(m.s)}</b>` : ""}</p>
      <div class="puu-acts"><button type="button" class="chip-btn small${m.st === "skip" ? " active" : ""}" data-puu-skip aria-pressed="${m.st === "skip"}">${esc(t("puuSkip"))}</button>
        <span class="puu-state">${m.st === "sent" ? esc(t("puuSent")) : m.st === "skip" ? esc(t("puuSkipped")) : ""}</span></div>
    </div>
    <div class="puu-nav"><button type="button" class="chip-btn" data-puu-prev aria-label="${esc(t("puuPrev"))}"${puuIdx ? "" : " disabled"}>←</button>
      <button type="button" class="chip-btn primary" data-puu-next>${esc(last ? t("puuDoneBtn") : t("puuNext"))} →</button></div>
    </div>${puuSendBar()}`;
  $("puu-body").querySelector(".puu-scroll").scrollTop = 0;
}

function puuGo(delta) {
  const n = puuGroupRows().length;
  if (puuIdx + delta >= n) { puuGroup = null; renderPuu(); return; }  // viimeisen jälkeen ryhmälistaan
  puuIdx = Math.max(0, puuIdx + delta);
  renderPuuWord();
}

// Kaikki lähettämättömät ehdotukset tällä kielellä
function puuPending() {
  const marks = puuMarks(), byId = new Map(puuList().map((r) => [r.id, r]));
  const out = [];
  for (const [id, m] of Object.entries(marks)) {
    const r = byId.get(+id);
    if (!r || m.st !== "draft" || !(m.s || "").trim()) continue;
    const sel = puuSel(m);
    out.push({ id: +id, line: `${r.lemma} (${r.pos}) = ${m.s.trim()}${sel.length ? ` [${t("puuAccepted")}: ${sel.join(", ")}]` : ""}` });
  }
  return out;
}
// Viesti osissa: yksi mailto-osoite enintään PUU_MAIL_MAX merkkiä (all: kopioitaessa kaikki kerralla)
function puuMessage(items, all) {
  const subject = t("puuMailSubject", langName(puuLang), items.length);
  const head = `${t("puuMailHead", langName(puuLang))}\n${$("about-version").textContent}\n\n`;
  const lines = [];
  let used = encodeURIComponent(`mailto:${REPORT_ADDRESS}?subject=${subject}&body=${head}`).length;
  for (const it of items) {
    const add = encodeURIComponent(it.line + "\n").length;
    if (!all && lines.length && used + add > PUU_MAIL_MAX) break;
    lines.push(it); used += add;
  }
  return { subject: lines.length < items.length ? t("puuMailSubject", langName(puuLang), lines.length) : subject,
    body: head + lines.map((x) => x.line).join("\n") + "\n", ids: lines.map((x) => x.id) };
}
function puuMarkSent(ids) {
  const s = puuStore(), m = s[puuLang] || (s[puuLang] = {});
  for (const id of ids) if (m[id]) m[id].st = "sent";
  puuSave(s);
  renderPuu();
}

// Kortin tila ilman uudelleenpiirtoa (näppäimistö pysyy auki): valinnat, koottu käännös, piste, Ohita, alapalkki
function puuRefreshWord() {
  const body = $("puu-body"), id = +body.querySelector(".puu-card")?.dataset.id, m = puuMarks()[id], sel = puuSel(m);
  for (const b of body.querySelectorAll(".puu-cand")) {
    const on = sel.includes(b.dataset.puuCand);
    b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.textContent = (on ? "✓ " : "") + b.dataset.puuCand;
  }
  body.querySelector(".puu-answer").innerHTML = m?.s ? `${esc(t("puuAnswer"))} <b>${esc(m.s)}</b>` : "";
  const dot = body.querySelector(`.puu-dot[data-puu-idx="${puuIdx}"]`);
  if (dot) { dot.classList.toggle("c", !!m); dot.classList.remove("s"); }
  const skip = body.querySelector("[data-puu-skip]");
  skip.classList.remove("active"); skip.setAttribute("aria-pressed", "false");
  body.querySelector(".puu-state").textContent = "";
  body.querySelector(".puu-send").outerHTML = puuSendBar();
}

function bindPuuttuvat() {
  if (!$("puu-view")) return;
  $("puu-open").onclick = () => { $("support-dlg").close(); openPuuttuvat(); };
  $("puu-close").onclick = () => hidePuuttuvat();
  $("puu-back").onclick = () => closePuuttuvat();
  const body = $("puu-body");
  const cardId = () => +body.querySelector(".puu-card")?.dataset.id;
  body.addEventListener("click", async (e) => {
    const b = e.target.closest("button");
    if (!b || b.disabled) return;
    if (b.dataset.puuLang) { puuLang = b.dataset.puuLang; puuRows = null; renderPuu(); return; }
    if (b.dataset.puuClass) { puuClass = b.dataset.puuClass; puuRows = null; renderPuu(); return; }
    if (b.dataset.puuGroup !== undefined) {
      puuGroup = +b.dataset.puuGroup;
      // Ensimmäinen käsittelemätön sana ryhmästä
      const marks = puuMarks(), i = puuGroupRows().findIndex((r) => !marks[r.id]);
      puuIdx = i < 0 ? 0 : i;
      renderPuu(); overlayOpened(); return;
    }
    if (b.dataset.puuIdx !== undefined) { puuIdx = +b.dataset.puuIdx; renderPuuWord(); return; }
    if (b.dataset.puuCand !== undefined) {
      const id = cardId(), m = puuMarks()[id], c = b.dataset.puuCand;
      const sel = m?.st === "skip" ? [] : puuSel(m);
      const next = sel.includes(c) ? sel.filter((x) => x !== c) : [...sel, c];
      puuSaveWord(id, next, body.querySelector(".puu-in").value);
      puuRefreshWord();
      return;
    }
    if (b.hasAttribute("data-puu-skip")) {
      const m = puuMarks()[cardId()];
      if (m?.st === "skip") { puuSetMark(cardId(), null); renderPuuWord(); } else { puuSetMark(cardId(), { s: "", st: "skip" }); puuGo(1); }
      return;
    }
    if (b.hasAttribute("data-puu-next")) { puuGo(1); return; }
    if (b.hasAttribute("data-puu-prev")) { puuGo(-1); return; }
    if (b.id === "puu-mail") {
      const items = puuPending();
      if (!items.length) { toast(t("puuSendNone")); return; }
      const msg = puuMessage(items, false);
      openMail(msg.subject, msg.body, () => {
        puuMarkSent(msg.ids);
        if (puuPending().length) setTimeout(() => toast(t("puuMorePart"), 6000), 300);
      });
    }
  });
  // Oma käännös tallentuu kirjoitettaessa (tarkistettu, ei lähetetty); tyhjä kenttä poistaa merkinnän. Alapalkki ja
  // pisterivi päivittyvät ilman koko näkymän piirtämistä (näppäimistö pysyy auki).
  body.addEventListener("input", (e) => {
    const inp = e.target.closest(".puu-in");
    if (!inp) return;
    const id = cardId(), old = puuMarks()[id];
    puuSaveWord(id, old?.st === "skip" ? [] : puuSel(old), inp.value.replace(/\s+/g, " "));
    puuRefreshWord();
  });
  body.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || !e.target.closest(".puu-in")) return;
    e.preventDefault();
    e.target.blur();
    puuGo(1);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open]") && closePuuttuvat()) e.preventDefault();
  });
  // Androidin takaisin-ele: ensin avoin ikkuna, sitten ryhmä, sitten näkymä
  const closeOcrBase = window.closeOcr;
  window.closeOcr = () => {
    if (!$("puu-view").hidden) {
      const d = document.querySelector("dialog[open]");
      if (d) { d.close(); return true; }
      return closePuuttuvat();
    }
    return closeOcrBase ? closeOcrBase() : false;
  };
  overlayLayerFns.push(() => (!$("puu-view").hidden && puuGroup !== null ? 1 : 0));
  const setUiBase = window.setUiLanguage;
  window.setUiLanguage = (code) => { setUiBase(code); if (!$("puu-view").hidden) renderPuu(); };
}
bindPuuttuvat();
