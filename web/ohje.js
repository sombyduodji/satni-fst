"use strict";
/* Käyttöohje (Lisää → Käyttöohje, 1.6.0, käyttäjä 13.12.): pikaopas ja koko ohje sovelluksen kielellä.
   Tekstit ovat ohje-data.js:ssä, josta tehdään myös kotisivun tulostettavat PDF:t. Kuvakaappauksia ei ole:
   jokaisessa osiossa on Avaa-painike, joka vie suoraan siihen sovelluksen osaan. */

const OHJE_UI = {
  fi: { title: "Käyttöohje", qs: "Pikaopas", man: "Koko ohje", open: "Avaa", pdf: "Tulostettava PDF-versio:", top: "Alkuun", sub: ["selain, Android, iPhone, tietokone", "saameksi, suomeksi tai taivutettuna", "sanastot, harjoitus ja pelit", "omat sanat ja niiden harjoitus", "QR-koodi, linkki tai tiedosto", "käännä lause tai kuvan teksti"], noteSub: "tiedot pysyvät laitteella", helpSub: "virheet, puuttuvat sanat ja ideat" },
  nb: { title: "Brukerveiledning", qs: "Hurtigguide", man: "Hele veiledningen", open: "Åpne", pdf: "Utskriftsvennlig PDF:", top: "Til toppen", sub: ["nettleser, Android, iPhone, datamaskin", "på samisk, norsk eller i bøyd form", "ordlister, øving og spill", "egne ord og øving på dem", "QR-kode, lenke eller fil", "oversett en setning eller tekst i et bilde"], noteSub: "dataene blir på enheten", helpSub: "feil, manglende ord og ideer" },
  en: { title: "User guide", qs: "Quick start", man: "Full guide", open: "Open", pdf: "Printable PDF:", top: "Back to top", sub: ["browser, Android, iPhone, computer", "in Sámi, English or an inflected form", "word lists, practice and games", "your own words and practising them", "QR code, link or file", "translate a sentence or text in a picture"], noteSub: "your data stays on the device", helpSub: "errors, missing words and ideas" },
};
const OHJE_SVG = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
const OHJE_ICONS = {
  pin: '<path d="M12 21c-4-4.500-7-7.900-7-11.500a7 7 0 0 1 14 0C19 13.100 16 16.500 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
  spk: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
  list: '<path d="M6 3.5h9a1 1 0 0 1 1 1V13"/><path d="M6 3.5a1 1 0 0 0-1 1V21l5.5-3.5L13 19"/><path d="M18 15v6M15 18h6"/>',
  share: '<circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="6" r="2.4"/><circle cx="18" cy="18" r="2.4"/><path d="M8.2 10.9l7.6-3.8M8.2 13.1l7.6 3.8"/>',
  flag: '<path d="M4 5h16v11H9l-4 3.5V16H4z"/><path d="M12 8v3.5M12 13.6v.1"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
};
const ohjeIco = (k) => `<svg class="oh-ic" ${OHJE_SVG}>${OHJE_ICONS[k] || ""}</svg>`;
const ohjeLang = () => (OHJE_TEXTS[settings.uiLang] ? settings.uiLang : "fi");
let ohjeTab = "qs";

// Osioiden Avaa-painikkeet: mihin sovelluksen osaan osio vie (null = ei painiketta)
const navShown = (k) => { const b = document.querySelector(`#bottom-nav [data-nav="${k}"]`); return b && !b.hidden ? b : null; };
const OHJE_GO = {
  search: () => { $("search").focus(); },
  lists: () => navShown("sanasto")?.click(),
  own: () => navShown("sanasto")?.click(),
  sapmi: () => openSapmi(),
  practice: () => navShown("harj")?.click(),
  games: () => navShown("peli")?.click(),
  sentence: () => (navShown("lause") || navShown("ocr"))?.click(),
  settings: () => openSettings(),
  sounds: () => { openSettings(); showSettingsPage("sound"); },
  backup: () => { openSettings(); showSettingsPage("backup"); },
  help: () => openPuuttuvat(),
};
const ohjeCanGo = (id) => {
  if (!OHJE_GO[id]) return false;
  if (["lists", "own"].includes(id)) return !!navShown("sanasto");
  if (id === "sapmi") return typeof openSapmi === "function";
  if (id === "practice") return !!navShown("harj");
  if (id === "games") return !!navShown("peli");
  if (id === "sentence") return !!(navShown("lause") || navShown("ocr"));
  if (id === "help") return typeof openPuuttuvat === "function";
  return true;
};

function ohjeFmt(s, t) {
  let h = esc(s);
  h = h.replace(/\{ic:(\w+)\}/g, (_, k) => ohjeIco(k));
  h = h.replace(/\{ui:([^}]*)\}/g, '<b class="oh-ui">$1</b>');
  h = h.replace(/\{url:([^}]*)\}/g, '<span class="oh-url">$1</span>');
  h = h.replace(/\{b:([^}]*)\}/g, "<b>$1</b>");
  h = h.replace(/\{i:([^}]*)\}/g, "<i>$1</i>");
  h = h.replace(/\{ref:(\w+)\}/g, (_, id) => { const n = t.sections.findIndex((x) => x.id === id) + 1; return n ? esc(t.ref.replace("{n}", n)) : ""; });
  return h;
}
function ohjeParas(items, t) {
  return items.filter((x) => !x.startsWith("{pdf}")).map((x) => x.replace(/^\{app\}/, "")).map((x) =>
    x.startsWith("{h:") ? `<h4>${ohjeFmt(x.slice(3, -1), t)}</h4>` : `<p>${ohjeFmt(x, t)}</p>`).join("");
}

// Tulostettavat PDF:t: DEV ja BETA avaavat oman versionsa ohjeet (satni-beta.somby.fi/opas/, testisivulla sen oma opas/),
// julkaistu versio kotisivun Ohjeet-osion
const OHJE_PDF = { fi: ["pikaopas", "kayttoohje"], nb: ["hurtigguide", "brukerveiledning"], en: ["quick-start", "user-guide"] };
function ohjePdf(L, u) {
  const a = (href, txt) => `<a href="${href}" target="_blank" rel="noopener">${esc(txt)} ↗</a>`;
  if (typeof channelTag !== "function" || !channelTag(window.SATNI_VERSION)) return a("https://satni.somby.fi/#guides", "satni.somby.fi");
  const oma = window.SATNI_LOCAL_AUDIO ? "opas/" : "https://satni-beta.somby.fi/opas/";
  return OHJE_PDF[L].map((n, i) => a(`${oma}satni-fst-${n}.pdf`, i ? u.man : u.qs)).join(" · ");
}

function renderOhje() {
  const L = ohjeLang(), t = OHJE_TEXTS[L], u = OHJE_UI[L], body = $("ohje-body"), vari = (i) => MV_ASKELVARIT[i % 6];
  $("ohje-title").textContent = u.title;
  const tabs = `<div class="menu-tabs" role="tablist">${["qs", "man"].map((k) =>
    `<button type="button" role="tab" data-oh-tab="${k}" aria-selected="${ohjeTab === k}">${esc(u[k])}</button>`).join("")}</div>`;
  const rivi = (id, c, ots, ali, items) => `<div class="set-card">${mvAskel({ n: mvIk(id), vari: c, ots: esc(ots), ali: esc(ali), sisus: ohjeParas(items, t) })}</div>`;
  let main;
  if (ohjeTab === "qs") {
    main = `<div class="set-card">${t.qs.map((c, i) => mvAskel({ n: esc(c.n), vari: vari(i), ots: esc(c.title), ali: esc(u.sub[i] || ""), sisus: ohjeParas(c.body, t) })).join("")}</div>` +
      rivi("info", "tieto", t.qs_note_h, u.noteSub, t.qs_note) + rivi("mail", "posti", t.qs_help_h, u.helpSub, t.qs_help);
  } else {
    main = `<p class="set-intro">${esc(t.intro)}</p><h3 class="set-h">${esc(t.toc)}</h3><div class="set-card">` +
      t.sections.map((s, i) => mvAskel({ n: i + 1, vari: vari(i), id: `oh-s-${s.id}`, ots: esc(s.title), sisus: ohjeParas(s.body, t) +
        `<div class="oh-acts">${ohjeCanGo(s.id) ? `<button type="button" class="chip-btn" data-oh-open="${s.id}">${esc(u.open)}: ${esc(s.title)} ›</button>` : ""}` +
        `<button type="button" class="link-btn" data-oh-top>${esc(u.top)} ↑</button></div>` })).join("") +
      `</div><p class="set-note">${ohjeFmt(t.credits, t)}</p>`;
  }
  body.innerHTML = `<div class="set-page">${tabs}${main}` +
    `<p class="set-note">${esc(u.pdf)} ${ohjePdf(L, u)}</p></div>`;
}

function openOhje(tab) {
  if (typeof closeDrawer === "function") closeDrawer();
  if (tab) ohjeTab = tab;
  if (typeof stopTts === "function") stopTts();
  renderOhje();
  const v = $("ohje-view"), yla = v.querySelector(".pl-nayttamo");
  if (!yla.querySelector(".pl-maisema")) yla.insertAdjacentHTML("afterbegin", mvMaisema());
  const was = !v.hidden;
  v.hidden = false;
  $("ohje-body").scrollTop = 0;
  if (!was) overlayOpened();
}
function hideOhje() {
  const v = $("ohje-view");
  if (!v || v.hidden) return false;
  tapGuard();
  v.hidden = true;
  $("ohje-body").textContent = "";
  overlayClosed();
  return true;
}

function bindOhje() {
  if (!$("ohje-view") || typeof OHJE_TEXTS === "undefined") return;
  $("guide-btn")?.addEventListener("click", () => openOhje());
  $("ohje-close").onclick = () => hideOhje();
  const body = $("ohje-body");
  mvAskelTapahtumat(body);
  body.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.ohTab) { if (ohjeTab !== b.dataset.ohTab) { ohjeTab = b.dataset.ohTab; renderOhje(); body.scrollTop = 0; } return; }
    if (b.hasAttribute("data-oh-top")) { body.scrollTop = 0; return; }
    if (b.dataset.ohOpen) { const go = OHJE_GO[b.dataset.ohOpen]; hideOhje(); setTimeout(() => go?.(), 60); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open]") && hideOhje()) e.preventDefault();
  });
  // Androidin takaisin-ele: ensin avoin ikkuna, sitten ohje
  const closeOcrBase = window.closeOcr;
  window.closeOcr = () => {
    if (!$("ohje-view").hidden) { const d = topDialog(); if (d) { d.close(); return true; } return hideOhje(); }
    return closeOcrBase ? closeOcrBase() : false;
  };
  const setUiBase = window.setUiLanguage;
  window.setUiLanguage = (code) => { setUiBase(code); if (!$("ohje-view").hidden) renderOhje(); };
}
bindOhje();
