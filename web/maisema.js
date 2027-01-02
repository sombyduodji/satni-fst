/* Yhteinen sivupohja (käyttäjä 29.12.2026): Sápmin maisema, valkoinen kortti ja rivi joka osiosta. Rivi avaa osion laatat
   paikalleen, ja vain yksi osio on auki. Käyttäjät: Pelit (pelisivu.js), Sanastot (sanastot.js) ja Harjoitus (harjoitus.js). Tyylit: styles.css .pl-… */
"use strict";
let mvLaskuri = 0;  // liukuvärin ja sumennuksen tunnus on joka sivulla eri
function mvMaisema() {
  const n = ++mvLaskuri;
  const yo = [[40, 30], [95, 62], [150, 22], [230, 40], [290, 18], [350, 60], [320, 110], [60, 130], [200, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#fff"/>`).join("");
  const kota = (tumma) => `<svg class="pl-kota ${tumma ? "yo" : "pv"}" viewBox="0 0 74 80">${sapmiLavvu(37, 72, 62, tumma, 1.9)}</svg>`;
  return `<div class="pl-maisema" aria-hidden="true"><i class="pl-aurinko pv"></i>` +
    `<svg class="pl-taivas yo" viewBox="0 0 390 300" preserveAspectRatio="xMaxYMin slice"><defs><filter id="pl-bl${n}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter><linearGradient id="pl-au${n}" x1="0" x2="1"><stop stop-color="#2dd4a0"/><stop offset=".6" stop-color="#6ee7b7"/><stop offset="1" stop-color="#60a5fa"/></linearGradient></defs>` +
    `<g filter="url(#pl-bl${n})" fill="url(#pl-au${n})"><path d="M150 190C210 120 250 170 300 110S370 70 420 60L420 20C350 50 320 50 280 90S190 120 150 190Z" opacity=".8"/><path d="M210 210C260 170 320 190 420 120L420 95C330 150 280 140 210 210Z" opacity=".5"/></g>${yo}</svg>` +
    `<svg class="pl-tunturit" viewBox="0 150 390 150" preserveAspectRatio="none"><path class="t1" d="M0 190C50 150 90 142 140 170S230 130 290 150 360 180 390 165V300H0Z"/><path class="t2" d="M0 220C70 178 130 196 190 212S310 170 390 206V300H0Z"/><path class="t3" d="M0 250C90 214 170 238 240 240S340 220 390 236V300H0Z"/><path class="t4" d="M0 274C100 254 210 270 390 258V300H0Z"/></svg>` +
    kota(false) + kota(true) + `</div>`;
}
// Pitkä otsikko ulottuisi teltan päälle: teltta pois, kun ne osuvat (sivun koko tai otsikon teksti muuttui)
function mvKota(yla) {
  const h = yla.querySelector("h2, h3"), k = [...yla.querySelectorAll(".pl-kota")].find((x) => x.getClientRects().length);
  if (!h || !k) return;
  const r = document.createRange(); r.selectNodeContents(h);
  const kr = k.getBoundingClientRect();
  yla.classList.toggle("kota-pois", [...r.getClientRects()].some((x) => x.right + 6 > kr.left && x.left < kr.right && x.bottom > kr.top));
}
document.addEventListener("DOMContentLoaded", () => {
  if (!window.ResizeObserver) return;
  const ro = new ResizeObserver((es) => es.forEach((e) => mvKota(e.target)));
  for (const y of document.querySelectorAll(".lause-yla")) {
    ro.observe(y);
    const h = y.querySelector("h2, h3"); if (h) new MutationObserver(() => mvKota(y)).observe(h, { childList: true, characterData: true, subtree: true });
  }
});
const MV_NUOLI = '<svg class="pl-nuoli" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
// Leveysluokat näkymään: näkyvä leveys jaettuna puhelimen tekstikoolla (sivun oma zoomaus näkyy jo leveydessä)
function mvKoot(view, body) {
  const s = body.querySelector(".pl-sivu"); if (!s || view.hidden) return;
  const w = parseFloat(getComputedStyle(s).width) / textZoomFactor(), h = parseFloat(getComputedStyle(body).height), c = view.classList;
  if (!w) return;
  for (const n of [330, 250, 200, 150]) c.toggle("pl-w" + n, w <= n);
  c.toggle("pl-w540", w >= 540); c.toggle("pl-mat", w >= 520 && h <= 450);
}
// Otsikkorivin painikkeet maiseman päällä vierivät sen mukana
function mvVier(view, body) { view.style.setProperty("--pl-vier", `${-Math.min(body.scrollTop, 400)}px`); }
// Osion rivi. data = sivun oma napautusavain (data-pm, data-ss, data-hj), nimi = teksti, kuva, teksti ja lisa (nuolen edessä) = HTML,
// ohjaa = avatun alueen id
const mvRivi = ({ id, data, nimi, kuva, teksti, lisa = "", auki, ohjaa, sisus }) => `<div class="pl-lohko"><button type="button" class="pl-rivi" data-${data}="aihe" data-id="${esc(id)}" aria-expanded="${auki}"${auki ? ` aria-controls="${ohjaa}"` : ""}><span class="pl-rk" aria-hidden="true">${kuva}</span><span class="pl-rt"><b>${esc(tavut(nimi))}</b><span class="sr-only">, </span><small>${teksti}</small></span>${lisa}${MV_NUOLI}</button>${auki ? sisus : ""}</div>`;
// Osio auki tai kiinni paikallaan: napautettu rivi pysyy samassa kohdassa, vaikka toinen osio sulkeutuu sen yläpuolelta
function mvAvaa(body, { id, vanha, uusi, ohjaa, teksti, sisus }) {
  const etsi = (x) => body.querySelector(`.pl-rivi[data-id="${CSS.escape(x)}"]`), b = etsi(id), ennen = b.getBoundingClientRect().top;
  const aseta = (x, auki) => { const e = etsi(x), s = e && teksti(x, auki); if (s == null) return;
    e.setAttribute("aria-expanded", auki); if (auki) e.setAttribute("aria-controls", ohjaa); else e.removeAttribute("aria-controls");
    e.querySelector("small").innerHTML = s; body.querySelector("#" + ohjaa)?.remove(); body.querySelector(".pl-vier")?.remove(); if (auki) e.insertAdjacentHTML("afterend", sisus(x)); };
  if (vanha) aseta(vanha, false);
  if (uusi) aseta(uusi, true);
  // Mittayksikkö: getBoundingClientRect on tekstikoon zoomauksessa eri asteikolla kuin scrollTop joissakin selaimissa
  const k = body.offsetHeight ? body.getBoundingClientRect().height / body.offsetHeight : 1;
  body.scrollTop += (b.getBoundingClientRect().top - ennen) / k;
  // Näytön alareunassa laatat jäisivät piiloon: vieritetään ensimmäinen rivi näkyviin
  const eka = uusi && body.querySelector(`#${ohjaa} .pl-laatta`), yli = eka ? (eka.getBoundingClientRect().bottom - body.getBoundingClientRect().bottom) / k + 12 : 0;
  if (yli > 0) body.scrollBy({ top: yli, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
// Rivien viivakuvakkeet (asetukset): HTML:ssä <span class="ark-i i-b" data-ik="globe">, väri luokasta i-…
const MV_IK = {
  koti: '<path d="M4 11.5 12 4l8 7.500V20h-5.500v-5.500h-5V20H4z"/>',
  heart: '<path d="M12 20S4 15 4 9.500A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.500C20 15 12 20 12 20z"/>',
  mail: '<path d="M4 6h16v12H4zM4 7l8 6 8-6"/>',
  bug: '<rect x="8" y="8" width="8" height="11" rx="4"/><path d="M9.500 8a2.500 2.500 0 0 1 5 0M4 13h4M16 13h4M5 8l3 2M19 8l-3 2M5 19l3-2M19 19l-3-2"/>',
  cof: '<path d="M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h2a2 2 0 0 1 0 5h-2M8 3v3M12 3v3"/>',
  qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2"/>',
  globe: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c5 5 5 11 0 16M12 4c-5 5-5 11 0 16"/>',
  aa: '<path d="M4 18l5-12 5 12M6 14h6M15 18l2.5-6 2.5 6M16 16h3"/>',
  card: '<rect x="4" y="5" width="16" height="14" rx="2.5"/><path d="M8 10h8M8 14h5"/>',
  snd: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15 9.5a4 4 0 0 1 0 5M18 7a8 8 0 0 1 0 10"/>',
  tool: '<path d="M14 6a4 4 0 0 0 5 5L10 20l-4-4 9-9z"/>',
  weak: '<path d="M7 4h10v16l-5-4-5 4z"/>',
  hist: '<path d="M4 12a8 8 0 1 0 3-6L4 8M4 4v4h4M12 8v4l3 2"/>',
  box: '<path d="M4 8h16v11H4zM4 8l2-4h12l2 4M10 12h4"/>',
  info: '<circle cx="12" cy="12" r="8"/><path d="M12 11v5M12 8h.01"/>',
  trash: '<path d="M5 7h14M10 4h4M7 7l1 13h8l1-13M10 11v5M14 11v5"/>',
  dl: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  star: '<path d="M12 4l2.4 5 5.6.7-4 3.9 1 5.4-5-2.7-5 2.7 1-5.4-4-3.9 5.6-.7z"/>',
  cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
  letter: '<path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M8 9.500h8M8 12.500h5"/>',
  book: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z"/>',
  puhelin: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',
  share: '<path d="M12 15V4M8 8l4-4 4 4M5 12v8h14v-8"/>',
  file: '<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>',
  link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
};
const mvIk = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${MV_IK[k]}</svg>`;
const mvIkRivi = (k, c) => `<span class="ark-i i-${c}" aria-hidden="true">${mvIk(k)}</span>`;
// Sivun ?-ohje (käyttäjä 29.12.): sama ikkuna kaikkialla. rivit: [kuvakkeen svg, väri, otsikko, teksti] tai "väliotsikko"; ylos ja
// ali = HTML; nappi = [teksti, toiminto]. Takaisin, Esc, ✕ ja tausta sulkevat; kohdistus palaa ?-painikkeeseen (dialog)
function mvOhje({ otsikko, rivit, ylos = "", ali = "", nappi = null, cls = "" }) {
  const ryhmat = []; for (const r of rivit) { if (typeof r === "string") ryhmat.push([r, []]); else { if (!ryhmat.length) ryhmat.push(["", []]); ryhmat[ryhmat.length - 1][1].push(r); } }
  const rivi = ([ik, c, b, txt, lang]) => `<div class="ark-r">${ik ? `<span class="ark-i i-${c}" aria-hidden="true">${ik.startsWith("<svg") ? ik : `<svg viewBox="0 0 24 24">${ik}</svg>`}</span>` : ""}<span class="ark-t">${b ? `<b${lang ? ` lang="${lang}"` : ""}>${esc(b)}</b>` : ""}<small>${esc(txt)}</small></span></div>`;
  const d = omDialog(`<div class="ark-y"><h2 tabindex="-1">${esc(otsikko)}</h2><button type="button" class="chip-btn" data-oh="x" aria-label="${esc(t("close"))}">✕</button></div>` +
    `<div class="ark-s">${ylos}${ryhmat.map(([h, rs]) => `${h ? `<h3 class="oh-v">${esc(h)}</h3>` : ""}<div class="ark-k">${rs.map(rivi).join("")}</div>`).join("")}${ali}` +
    `${nappi ? `<button type="button" class="oh-nappi" data-oh="go">${esc(nappi[0])}</button>` : ""}</div>`, "ark-dlg oh-dlg " + cls);
  // Kaksoisnapautus ?-painikkeeseen: toinen napautus osuisi suurella tekstillä ✕-painikkeeseen
  const t0 = performance.now();
  d.addEventListener("click", (e) => { const b = e.target.closest("[data-oh]"); if (!b || (e.isTrusted && performance.now() - t0 < 400)) return; d.close(); if (b.dataset.oh === "go") { omClickGuard = 0; nappi[1](); } });
  return d;
}
const MV_OI = { lista: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>', kuul: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  merkki: '<path d="M7 4h10v16l-5-4-5 4z"/>', jaa: '<circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="6" r="2.4"/><circle cx="18" cy="18" r="2.4"/><path d="M8.2 10.900l7.6-3.800M8.2 13.100l7.6 3.8"/>', tauko: '<path d="M9 6v12M15 6v12"/>',
  kuu: '<path d="M19 14.500A8 8 0 0 1 9.5 5a8 8 0 1 0 9.5 9.500z"/>', kello: '<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2.5 2M10 3h4"/>', sormi: '<circle cx="12" cy="9" r="4"/><path d="M12 13v8M8 17l4 4 4-4"/>', noppa: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.6 8.600h.01M15.4 8.600h.01M12 12h.01M8.6 15.400h.01M15.4 15.400h.01"/>',
  paikka: '<path d="M12 21s7-6.5 7-11.500a7 7 0 0 0-14 0C5 14.5 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>', haku: '<circle cx="11" cy="11" r="6"/><path d="M15.5 15.500L20 20"/>', tasot: '<path d="M12 4l8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4"/>', plus: '<path d="M12 5v14M5 12h14"/>', dir: '<path d="M7 7h12l-3-3M17 17H5l3 3"/>', input: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', photo: '<circle cx="12" cy="9" r="4"/><path d="M12 13v8M8 17l4 4 4-4"/>', pokaali: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/>', saada: '<path d="M5 7h14M5 12h14M5 17h14"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="17" r="2"/>' };
// Koko sivun ikkuna (.sivu-dlg): maisema ensimmäisellä avauksella, sisältö aina alusta
function mvSivu(id) {
  const d = $(id), y = d.querySelector(".pl-nayttamo");
  if (y && !y.querySelector(".pl-maisema")) y.insertAdjacentHTML("afterbegin", mvMaisema());
  d.showModal();
  const s = d.querySelector(".sivu-sisus"); if (s) s.scrollTop = 0;
}
// Ohjeen osio: numero, otsikko ja lyhyt kuvaus; avautuu paikallaan, yksi kerrallaan. <details>: selaimen oma haku avaa osion
const mvAskel = ({ n, vari, ots, ali = "", sisus, id = "" }) => `<details class="askel"${id ? ` id="${id}"` : ""}><summary><span class="askel-n n-${vari}">${n}</span>` +
  `<span class="ark-t"><h3>${ots}</h3>${ali ? `<small>${ali}</small>` : ""}</span>${MV_NUOLI}</summary><div class="askel-s">${sisus}</div></details>`;
const MV_ASKELVARIT = ["b", "r", "g", "y", "v", "c"];
function mvAskelTapahtumat(vierii) {
  const muut = (d) => { for (const x of vierii.querySelectorAll("details.askel[open]")) if (x !== d) x.open = false; };
  vierii.addEventListener("click", (e) => {
    const s = e.target.closest("details.askel > summary"); if (!s) return;
    e.preventDefault();
    const d = s.parentElement, ennen = s.getBoundingClientRect().top;
    d.open = !d.open; if (d.open) muut(d);
    const k = vierii.offsetHeight ? vierii.getBoundingClientRect().height / vierii.offsetHeight : 1;
    vierii.scrollTop += (s.getBoundingClientRect().top - ennen) / k;
  });
  vierii.addEventListener("toggle", (e) => { if (e.target.matches?.("details.askel") && e.target.open) muut(e.target); }, true);
}
// Näkymät, joiden otsikko on valmiina index.html:ssä (Kielioppi, Auta käännöksissä)
document.addEventListener("DOMContentLoaded", () => document.querySelectorAll(".sivu-yla > .pl-nayttamo").forEach((y) => y.insertAdjacentHTML("afterbegin", mvMaisema())));
