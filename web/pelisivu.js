/* Pelit-sivu (käyttäjä 29.12.2026, kokeilu): yhdellä sivulla Sápmin maisema ja rivi joka aiheesta. Rivi kertoo pelien nimet ja
   avaa pelit paikalleen; pelitapa valitaan pelin jälkeen alhaalta nousevasta arkista. Vain sivun ulkoasu: tulokset, pokaalit ja
   kesken jääneet pelit tallentuvat kuten ennen (minipeli.js, pokaalit.js, peli2.js), eikä uusia tallennusavaimia ole. */
"use strict";
const PM_TEXTS = {
  fi: { jatka: "Jatka tästä", aloita: "Aloita", pelaa: "Pelaa", peleja: (n) => `${n} ${n === 1 ? "peli" : "peliä"}`, kesken: "kesken", eka: "Aloita tästä pelistä" },
  nb: { jatka: "Fortsett her", aloita: "Start", pelaa: "Spill", peleja: (n) => `${n} spill`, kesken: "uferdig", eka: "Begynn med dette spillet" },
  en: { jatka: "Continue here", aloita: "Start", pelaa: "Play", peleja: (n) => `${n} ${n === 1 ? "game" : "games"}`, kesken: "unfinished", eka: "Start with this game" },
};
const pmT = () => PM_TEXTS[sanastoLang()] || PM_TEXTS.fi;
// pmAuki = avattu aihe (rivin id) tai "", pmVier = sivun vieritys, pmArkki = { mode, style, v }
let pmAuki = "", pmArkki = null, pmVier = 0, pmAlussa = false;
const PM_VARIT = { __proto__: null, pics: 6, grammar: 5, gap: 1, omat: 2, vocab: 2, perus: 3, lauseet: 4, aika: 5, ihmiset: 6, luonto: 1, sapmi: 3, arki: 2, juhlat: 4 };
// Puuttuvan sanan aiheilla ei ole omia kuvia: laatassa muoto pelin omista lauseista
const PM_GAP = { __proto__: null, gapLeat: "lean", gapNeg: "in leat", gapBoth: "lean<br>in leat", gapPlace: "skuvllas", gapPast: "ledjen", gapVerb: "manan" };
const PM_NAPIT = { choose: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  write: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/>', listen: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>', memory: '<rect x="4" y="4" width="10" height="13" rx="2"/><path d="M17 8h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7"/>' };

// --- Pelitavat -------------------------------------------------------------------------------------------------------
// Muistettu valinta on tallennettuna; muuttujat peliWrite, peliListen, peliDict ja peliTimed kertovat käynnissä olevan pelin tavan
function pmMuistettu() {
  peliWrite = !!peliStore.get("satni-peli-write", false); peliListen = !peliWrite && !!peliStore.get("satni-peli-listen", false);
  peliDict = !!peliStore.get("satni-peli-dict", false); peliTimed = !!peliStore.get("satni-peli-timed", false);
}
function pmAseta({ style, v }) { peliWrite = style === "write"; peliListen = style === "listen"; peliDict = v === "dict"; peliTimed = v === "timed"; }
function pmTavalla(w, fn) {
  const keep = [peliWrite, peliListen, peliDict, peliTimed];
  pmAseta(w);
  try { return fn(); } finally { [peliWrite, peliListen, peliDict, peliTimed] = keep; }
}
const pmMuodot = (style, sami) => (style === "memory" ? P2_SIZES : style === "write" ? (sami === "sme" ? ["meaning", "dict", "timed"] : ["meaning", "timed"]) : ["normal", "timed"]);
const pmTyylit = (sami) => ["choose", "write", ...(PELI_SAMI[sami].listen ? ["listen"] : []), "memory"];
function pmKelpaa(m, sami, style, v) {
  if (style === "memory") return m.group !== "words" && m.group !== "kg" && !peliIsClock(m.id) && !peliIsGap(m.id) && !peliIsPlace(m.id) && pmTavalla({ style: "choose", v: "normal" }, () => peliModeOk(m, sami) && p2PairPool(m.id, sami).length >= v);
  if (m.group === "kg") return sami === "sme" && (style === "choose" ? v === "normal" : style === "write" && v === "meaning") && !!window.kgPeli?.nakyy();
  return pmTavalla({ style, v }, () => peliModeOk(m, sami));
}
// Taivutuspeli tarvitsee koko sanakirjan. Kielioppi näkyy sivulla heti, ja odotus on vasta aloituspainikkeessa
function pmSanakirja(mode, fn) {
  if (pmMode(mode)?.group !== "kg" || window.kgPeli.ok()) return fn();
  const b = $("peli-body").querySelector('.pl-arkki [data-pm="aloita"]') || $("peli-body").querySelector(".pl-iso");
  if (!b || b.getAttribute("aria-busy") === "true") return;
  const teksti = b.textContent; b.setAttribute("aria-busy", "true"); b.textContent = t("loadingTitle");
  const odota = () => {
    if (!b.isConnected || $("peli-view").hidden) return;
    if (window.kgPeli.ok()) return fn();
    if (loadErrText) { b.removeAttribute("aria-busy"); b.textContent = teksti; toast(t("loadFailedTitle")); return; }
    setTimeout(odota, 200);
  };
  odota();
}
const pmKoot = () => mvKoot($("peli-view"), $("peli-body"));
new ResizeObserver(pmKoot).observe($("peli-body"));
// Pelin tavat: [{ style, vs }], vain ne, joilla peliä voi pelata
const pmTavat = (m, sami) => pmTyylit(sami).map((style) => ({ style, vs: pmMuodot(style, sami).filter((v) => pmKelpaa(m, sami, style, v)) })).filter((x) => x.vs.length);
const pmOnPeli = (m, sami) => pmTyylit(sami).some((s) => pmMuodot(s, sami).some((v) => pmKelpaa(m, sami, s, v)));
// Muistettu tapa tai sen puuttuessa ensimmäinen sopiva; muistettu valinta ei muutu
function pmValinta(m, sami, style) {
  const tavat = pmTavat(m, sami), w = !!peliStore.get("satni-peli-write", false), l = !w && !!peliStore.get("satni-peli-listen", false);
  const s0 = style || (w ? "write" : l && sami === "sme" ? "listen" : peliStore.get("satni-peli-memory", false) ? "memory" : "choose"), t0 = tavat.find((x) => x.style === s0) || tavat[0];
  if (!t0) return null;
  const v0 = t0.style === "memory" ? p2Size() : peliStore.get("satni-peli-timed", false) ? "timed" : t0.style === "write" ? (peliStore.get("satni-peli-dict", false) ? "dict" : "meaning") : "normal";
  return { style: t0.style, v: t0.style === "memory" ? t0.vs.filter((n) => n <= v0).pop() || t0.vs[0] : t0.vs.includes(v0) ? v0 : t0.vs[0], tavat };
}
const pmMode = (id) => PELI_MODES.find((m) => m.id === id);

// --- Tilanne: pelatut, pokaalit, kesken jääneet ------------------------------------------------------------------------
// Pelattu = tulos jollakin pelitavalla (avaimet: "tila", "tila:w", "tila:l@smn|3", muistipelissä "tila:8")
function pmPelatut(sami) {
  const out = new Set(), smn = sami === "smn", lisaa = (o, ok) => { for (const k of Object.keys(pokPlain(o) ? o : {})) if (k.includes("@smn") === smn && ok(o[k])) out.add(k.split(/[:@|]/)[0]); };
  lisaa(peliStore.get("satni-peli-top", {}), (x) => Array.isArray(x) && x.some((r) => r && r.score > 0));
  lisaa(peliStore.get("satni-p2-pairs", {}), (x) => !!(x && x.m));
  lisaa(pokAll(), (x) => pokPlain(x) && !!(pokBest(x) || x.l));
  return out;
}
function pmPokaali(id, sami) {
  const st = ["", ":m"].flatMap((x) => (x ? [pokGet(pokMemKey(id, sami))] : [false, true, "listen", "dict"].flatMap((s) => [false, true].map((t) => pokGet(pokKey(id, s, sami, t))))));
  return ["g", "s", "b"].find((k) => st.some((x) => x[k] != null)) || "";
}
const pmPokaaliHtml = (k) => (k ? `<span class="pl-pok">${pokCup(k)}<span class="sr-only">, ${esc(pokT().name[k])}</span></span>` : "");
const pmAvain = (mode, sami, w) => pmTavalla(w, () => peliMenuKey(mode, sami));
const pmRunOk = (r) => !!(r && r.q && !r.review && pmMode(r.mode) && peliHasWords(r));
// Kesken oleva peli tällä pelitavalla: nykyinen tai muistissa oleva
function pmKesken(mode, sami, w) {
  if (w.style === "memory") return null;
  const key = pmAvain(mode, sami, w), runs = [peliRun, ...Object.values(peliPaused()).reverse()].filter((r) => r?.q && !r.review && !r.day);
  // Ensin nykyisen elämäasetuksen peli; toisella elämämäärällä kesken jäänyt jatkuu omilla elämillään
  return runs.find((r) => peliPausedKey(r) === key) || runs.find((r) => peliPausedKey({ ...r, maxLives: r.timed ? 1 : peliLives() }) === key) || null;
}
function pmKeskenTilat(sami) {
  const ok = (r) => r?.q && !r.review && peliSamiOf(r) === sami;
  return new Set([peliRun, ...Object.values(peliPaused())].filter(ok).map((r) => r.mode));
}
const pmTapa = (r) => ({ style: r.listen ? "listen" : r.write ? "write" : "choose", v: r.timed ? "timed" : r.dict ? "dict" : r.write ? "meaning" : "normal" });
// Ison painikkeen peli: kesken jäänyt, muuten viimeksi pelattu, uudelle käyttäjälle eläinkuvat (tai kielen ensimmäinen peli)
function pmJatkettava(sami) {
  const runs = [...Object.values(peliPaused()), peliRun].filter((r) => pmRunOk(r) && peliSamiOf(r) === sami), run = runs[runs.length - 1];
  if (run) return { run, mode: run.mode, w: pmTapa(run) };
  const L = pokLastRun;
  if (L && !L.review && peliSamiOf(L) === sami && pmMode(L.mode) && pmKelpaa(pmMode(L.mode), sami, pmTapa(L).style, pmTapa(L).v)) return { mode: L.mode, w: pmTapa(L) };
  let uusin = null;
  const top = peliStore.get("satni-peli-top", {});
  for (const [k, list] of Object.entries(pokPlain(top) ? top : {})) {
    if (k.includes("@smn") !== (sami === "smn") || !Array.isArray(list)) continue;
    const m = pmMode(k.split(/[:@|]/)[0]), date = list.map((r) => String(r?.date || "")).sort().pop() || "", y = (/:([wld])/.exec(k) || [])[1], t = k.endsWith("|t");
    const w = { style: y === "l" ? "listen" : y ? "write" : "choose", v: t ? "timed" : y === "d" ? "dict" : y ? "meaning" : "normal" };
    if (m && date && (!uusin || date > uusin.date) && pmKelpaa(m, sami, w.style, w.v)) uusin = { mode: m.id, w, date };
  }
  if (uusin) return uusin;
  const m = [pmMode("pictures"), ...PELI_MODES].find((x) => x && pmKelpaa(x, sami, "choose", "normal"));
  return m ? { mode: m.id, w: { style: "choose", v: "normal" }, uusi: true } : null;
}

// --- Aiheet ------------------------------------------------------------------------------------------------------------
// Rivit järjestyksessä: Omat listat (heti Päivän arvoituksen alla, käyttäjä 30.12.), Kuvat, Kielioppi ja sitten sanojen aiheet (PELI_SECTIONS)
function pmRyhmat(sami) {
  const used = new Set(), out = [], few = window.omFewGame ? window.omFewGame() : [], secs = PELI_SECTIONS.slice(), yht = { __proto__: null };
  if (few.length && !secs.some((x) => x.id === "omat")) secs.splice(PELI_OWN_AT, 0, { id: "omat", modes: [] });
  secs.push({ id: "other", modes: PELI_MODES.map((m) => m.id) });
  for (const s of secs) {
    const ms = s.modes.filter((id) => !used.has(id)).map(pmMode).filter((m) => m && pmOnPeli(m, sami)), topic = pokTopicOf(s.id), vajaat = s.id === "omat" ? few : [];
    ms.forEach((m) => used.add(m.id));
    if (!ms.length && !vajaat.length) continue;
    if (topic === "words") out.push({ id: s.id, ms, vajaat }); else (yht[topic] ||= { id: topic, ms: [], vajaat }).ms.push(...ms);
  }
  return [out.find((r) => r.id === "omat"), yht.pics, yht.grammar, ...out.filter((r) => r.id !== "omat")].filter(Boolean);
}
const pmRyhmaNimi = (r) => (r.id === "pics" || r.id === "grammar" ? pokT()[r.id] : p2SecName(r.id));
const pmRyhmaKuva = (r) => (r.id === "pics" ? `<img src="${peliPicSrc("boazu")}" alt="" width="144" height="144">` : r.id === "grammar" ? osioKuva("taivutus") : OSIO_KUVAT[r.id] ? osioKuva(OSIO_KUVAT[r.id]) : r.ms[0] ? peliModeIcon(r.ms[0].id) : sanastoSvg("omat"));

// --- Piirto ------------------------------------------------------------------------------------------------------------
function pmPelinKuva(m) {
  if (peliIsGap(m.id)) { const [name] = pt().gapPick[m.id]; return `<span class="pl-kuva pl-sana" lang="se" aria-hidden="true">${PM_GAP[m.id] || name}</span>`; }
  const pic = peliIsPic(m.id) && PELI_PIC_TOPICS[m.id] && peliPicSrc(PELI_PIC_TOPICS[m.id][0][0]);
  return pic ? `<span class="pl-kuva" aria-hidden="true"><img src="${pic}" alt="" width="144" height="144" decoding="async"></span>` : peliIsPic(m.id) ? `<span class="pl-kuva" aria-hidden="true">${osioKuva("kuvat")}</span>` : aiheIco("pl-kuva", m.id, peliModeIcon(m.id));
}
// Aiheen sisällä lyhyt nimi: "Taivutus: verbit" on Kieliopissa "Verbit"
const pmLyhyt = (m, tav = (x) => x) => { if (peliIsGap(m.id)) return pt().gapPick[m.id][0]; const n = peliHeadName(m.id), i = m.group === "kg" ? n.indexOf(": ") : -1; return esc(tav(i < 0 ? n : n[i + 2].toUpperCase() + n.slice(i + 3))); };  // HTML
const pmPelinNimi = (m) => (peliIsGap(m.id) ? pt().gapPick[m.id][0] : esc(tavut(peliHeadName(m.id))));
function pmLaatta(m, sami, kesken) {
  return `<button type="button" class="pl-laatta" data-pm="peli" data-id="${esc(m.id)}" aria-haspopup="dialog"><span class="pl-lk">${pmPelinKuva(m)}${pmPokaaliHtml(pmPokaali(m.id, sami))}</span><b>${pmLyhyt(m, tavut)}</b>${kesken.has(m.id) ? `<small>${esc(pmT().kesken)}</small>` : ""}</button>`;
}
const pmVajaa = (x) => `<div class="pl-laatta vajaa"><span class="pl-lk"><span class="pl-kuva" aria-hidden="true">${sanastoSvg("omat")}</span></span><b>${esc(x.title)}</b><small>${esc(x.text)}</small></div>`;
// Suljettu rivi kertoo pelien nimet, avattu pelien ja pelattujen määrän
function pmRiviTeksti(r, sami, auki) {
  if (!auki) return [...r.ms.map((m) => pmLyhyt(m)), ...r.vajaat.map((x) => esc(x.title))].join(", ");
  const pel = pmPelatut(sami), n = r.ms.filter((m) => pel.has(m.id)).length;
  return pmT().peleja(r.ms.length) + (n ? ` · ${n} ${esc(p2t().playedShort)}` : "");
}
const pmPelit = (r, sami) => `<div class="pl-pelit" id="pl-pelit" role="group" aria-label="${esc(pmRyhmaNimi(r))}" style="--t: var(--t${PM_VARIT[r.id] || 1})">${r.id === "gap" ? `<p class="pl-ohje">${esc(pt().gapLead)}</p>` : ""}<div class="pl-ruudut">${((k) => r.ms.map((m) => pmLaatta(m, sami, k)).join(""))(pmKeskenTilat(sami))}${r.vajaat.map(pmVajaa).join("")}</div></div>`;
const pmRivi = (r, sami, auki) => mvRivi({ id: r.id, data: "pm", nimi: pmRyhmaNimi(r), kuva: pmRyhmaKuva(r), teksti: pmRiviTeksti(r, sami, auki), auki, ohjaa: "pl-pelit", sisus: auki ? pmPelit(r, sami) : "" });
function pmEtusivu(sami, ryhmat) {
  const P = p2t(), K = pokT(), X = pmT(), J = pmJatkettava(sami);
  const L = PELI_SAMI[sami], tapa = J && !J.uusi ? { choose: L.choose, write: L.write, listen: L.listen }[J.w.style] : "";
  const tila = J?.run?.round ? K.now(J.run.round.good.length, pokN(J.run)) : J?.w.v === "timed" ? "60 s" : "";
  const hei = sami === "sme" ? `<p class="pl-hei" lang="se">Bures!</p>` : `<p class="pl-hei">${esc(t("navGameTitle"))}</p>`;
  const st = arvState(sami), tehty = st && st.day === arvDay() && st.done, putki = st?.streak || 0, cls = tehty ? (st.won ? "ggggg" : "xxxxx") : "gygxg";
  const D = ppT(), pr = ppRun(sami), paiva = !pr?.done && ppOnko(sami);
  const arv = `<button type="button" class="pl-arv" data-p2="word"><span class="sr-only">${esc(P.word)}: </span><span class="arv-lts" aria-hidden="true">${[..."ÁRVIT"].map((c, i) => `<span class="arv-lt ${cls[i]}">${c}</span>`).join("")}</span>` +
    `<span class="pl-rt"><b>${esc(P.gArv)}</b>${tehty || putki ? `<small>${esc([tehty ? (st.won ? P.solved : P.tried) : "", putki ? `🔥 ${P.streak.toLowerCase()} ${putki}` : ""].filter(Boolean).join(" · "))}</small>` : ""}</span>${MV_NUOLI}</button>`;
  return `<div class="pl-nayttamo">${mvMaisema()}<div class="pl-teksti">${hei}` +
    (paiva ? `<p class="pl-mika"><b>${esc(D.nimi)}</b> · ${esc(pr ? D.nyt(pr.log.length, pr.qs.length) : D.kys(PP_N))}</p><div class="pl-napit"><button type="button" class="pl-iso" data-pm="paiva">${esc(pr ? D.jatka : X.pelaa)}<span class="sr-only">: ${esc(D.nimi)}</span></button>` +
      (J && !J.uusi ? `<button type="button" class="pl-toinen" data-pm="jatka"><span class="sr-only">${esc(X.jatka)}: </span>${pmPelinNimi(pmMode(J.mode))}${tapa ? ` · <span lang="${sami === "smn" ? "smn" : "se"}">${esc(tapa)}</span>` : ""}${tila ? ` · ${esc(tila)}` : ""}</button>` : "") + `</div>`
    : J ? (pr ? `<p class="pl-mika pl-tehty">${esc(D.nimi)}: <b>${esc(D.oikein(ppOikein(pr), pr.qs.length))}</b></p>` : "") + `<p class="pl-mika">${esc(J.uusi ? X.eka : X.jatka)}: <b>${pmPelinNimi(pmMode(J.mode))}</b>${tapa ? ` · <span lang="${sami === "smn" ? "smn" : "se"}">${esc(tapa)}</span>` : ""}${tila ? ` · ${esc(tila)}` : ""}</p><button type="button" class="pl-iso" data-pm="jatka">${esc(J.uusi ? X.aloita : X.pelaa)}</button>` : "") +
    `</div></div><div class="pl-paneeli"><div class="pl-rivit">${arv}${ryhmat.map((r) => pmRivi(r, sami, r.id === pmAuki)).join("")}</div></div>`;
}
function pmPiirra() {
  pmMuistettu();
  const body = $("peli-body"), sami = peliMenuSami(), ryhmat = pmRyhmat(sami);
  if (pmAlussa) pmAlussa = false; else if (body.querySelector(".pl-sivu")) pmVier = body.scrollTop;
  // Avattu aihe voi puuttua kielen vaihduttua tai oman listan poistuttua
  if (!ryhmat.some((r) => r.id === pmAuki)) pmAuki = "";
  peliHead(t("navGameTitle"), false);
  $("peli-view").classList.add("pl-etu");
  body.innerHTML = `<div class="pl-sivu">${pmEtusivu(sami, ryhmat)}</div>` + pmAsetukset(sami, ryhmat);
  pmKoot(); body.scrollTop = pmVier; mvVier($("peli-view"), body);
  if (pmArkki) { if (pmMode(pmArkki.mode) && pmValinta(pmMode(pmArkki.mode), sami)) pmArkkiPiirra(); else pmArkki = null; }
}
// Aihe auki tai kiinni paikallaan: napautettu rivi pysyy samassa kohdassa, vaikka toinen aihe sulkeutuu sen yläpuolelta
function pmAvaa(id) {
  const sami = peliMenuSami(), ryhmat = pmRyhmat(sami), vanha = pmAuki, r = (x) => ryhmat.find((y) => y.id === x);
  pmAuki = vanha === id ? "" : id;
  mvAvaa($("peli-body"), { id, vanha, uusi: pmAuki, ohjaa: "pl-pelit", teksti: (x, auki) => r(x) && pmRiviTeksti(r(x), sami, auki), sisus: (x) => pmPelit(r(x), sami) });
}
// ⚙-arkki kuten ennen: kieli, elämät, äänet, tulokset ja säännöt
function pmAsetukset(sami, ryhmat) {
  if (!pm3SetOpen) return "";
  const ms = ryhmat.flatMap((r) => r.ms), top = peliStore.get("satni-peli-top", {});
  // Paras tulos kaikista pelitavoista, muodoista ja elämistä
  const bests = Object.entries(pokPlain(top) ? top : {}).filter(([k, l]) => k.includes("@smn") === (sami === "smn") && Array.isArray(l)).flatMap(([, l]) => l.map((r) => +r?.score || 0));
  return pm3SettingsHtml({ T: pt(), sami, mem: false, best: Math.max(0, ...bests), tried: ms.filter((m) => pmPelatut(sami).has(m.id)).length, total: ms.length });
}
const pmKohdista = (sel) => $("peli-body").querySelector(sel)?.focus({ preventScroll: true });

// --- Pelin arkki ---------------------------------------------------------------------------------------------------------
function pmArkkiAuki(mode) {
  const x = pmValinta(pmMode(mode), peliMenuSami()); if (!x) return;
  pmArkki = { mode, style: x.style, v: x.v };
  pmArkkiPiirra(true);
  tapGuard(450);  // laatan tuplanapautus ei osu arkin painikkeisiin
  // Isolla tekstillä Aloita voi olla vierityksen takana: silloin kohdistus valittuun pelitapaan
  const go = $("peli-body").querySelector('.pl-arkki [data-pm="aloita"]'), sh = $("peli-body").querySelector(".pl-arkki .peli-sheet-in");
  pmKohdista(go.offsetTop + go.offsetHeight > sh.clientHeight + 4 && getComputedStyle(go.parentElement).position === "static" ? '.pl-arkki [aria-checked="true"]' : '.pl-arkki [data-pm="aloita"]');
}
const lowFirst = (x) => x.charAt(0).toLowerCase() + x.slice(1);
function pmArkkiPiirra(uusi) {
  const sami = peliMenuSami(), m = pmMode(pmArkki.mode), P = p2t(), T = pt(), X = pmT(), L = PELI_SAMI[sami], tavat = pmTavat(m, sami), body = $("peli-body");
  let nyt = tavat.find((x) => x.style === pmArkki.style); if (!nyt) { const x = pmValinta(m, sami); Object.assign(pmArkki, { style: x.style, v: x.v }); nyt = tavat.find((y) => y.style === x.style); }
  if (!nyt.vs.includes(pmArkki.v)) pmArkki.v = pmValinta(m, sami, pmArkki.style).v;
  const { style, v } = pmArkki, w = { style, v }, mem = style === "memory", run = pmKesken(m.id, sami, w);
  const x = mem ? { st: pokGet(pokMemKey(m.id, sami)), text: "", a: 0, n: 1, unf: "" } : pmTavalla(w, () => pokTile(m.id, sami, run));
  const ennatys = mem ? peliStore.get("satni-p2-pairs", {})?.[p2BestKey(m.id, v, sami)] : null;
  const sanoja = pmTavalla(mem ? { style: "choose", v: "normal" } : w, () => pokTile(m.id, sami, null).base);
  const k = pokBest(x.st), pvm = k ? pokDate(x.st[k]) : "", tila = [mem ? (ennatys ? P.bestMoves(ennatys.m) : "") : x.text === sanoja ? "" : x.text, x.unf].filter(Boolean).join(" · ");
  const nimet = { choose: [L.choose, T.choose], write: [L.write, T.write], listen: [L.listen, T.listen], memory: [P.memory, P.memorySub] };
  const kl = pmKesken(m.id, sami, mem ? w : { style, v: style === "write" ? "meaning" : "normal" }), elamat = lowFirst((kl ? kl.maxLives || 1 : peliLives()) === 3 ? T.lives3 : T.lives1);
  const vn = (n) => (n === "timed" ? ["60 s", P.vTimedSub] : n === "dict" ? [P.vDict, P.vDictSub] : n === "meaning" && peliIsPic(m.id) ? [P.vNormal, elamat] : n === "meaning" ? [P.vMeaning, P.vMeaningSub] : n === "normal" ? [P.vNormal, elamat] : [P.sizes[P2_SIZES.indexOf(n)], P.sizeSub(n)]);
  const kello = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 2.5h5"/></svg>', kesk = (s) => pmMuodot(s, sami).some((y) => s !== "memory" && pmKesken(m.id, sami, { style: s, v: y }));
  let sh = body.querySelector(".pl-arkki");
  const sisus = `<div class="pl-ay">${pmPelinKuva(m)}<div><h3>${pmPelinNimi(m)}</h3><p>${esc([peliIsGap(m.id) ? T.gapPick[m.id][1] : "", sanoja].filter(Boolean).join(" · "))}</p></div>` +
    (k ? `<span class="pl-apok">${pokCup(k)}<span class="sr-only">${esc(pokT().name[k])}, ${esc(pokT().got(pvm))}</span><small aria-hidden="true">${esc(pvm)}</small></span>` : "") + `</div>` +
    `<div class="pl-tavat" role="radiogroup" aria-label="${esc(T.style)}">${tavat.map((y) => `<button type="button" role="radio" data-pm="tapa" data-id="${y.style}" aria-checked="${y.style === style}" tabindex="${y.style === style ? 0 : -1}"><svg viewBox="0 0 24 24" aria-hidden="true">${PM_NAPIT[y.style]}</svg><span><b lang="${sami === "smn" ? "smn" : "se"}">${esc(nimet[y.style][0])}</b><small>${esc(nimet[y.style][1])}${kesk(y.style) ? ` · ${esc(X.kesken)}` : ""}</small></span></button>`).join("")}</div>` +
    `<div class="pl-muodot" role="radiogroup" aria-label="${esc(mem ? P.size : P.vLabel)}">${nyt.vs.map((y) => `<button type="button" role="radio" data-pm="muoto" data-id="${y}" aria-checked="${y === v}" tabindex="${y === v ? 0 : -1}">${y === "timed" ? kello : ""}<span>${esc(vn(y)[0])}${vn(y)[1] ? `<span class="${y === "timed" ? "sr-only" : "pl-ali"}"> ${esc(vn(y)[1])}</span>` : ""}</span></button>`).join("")}</div>` +
    `<div class="pl-tila">${tila ? `<span>${esc(tila)}</span>${mem || !x.a ? "" : pokBar(x.a, x.n)}` : ""}</div>` +
    `<div class="peli-actions"><button type="button" class="peli-primary" data-pm="aloita">${esc(run ? T.resume : X.aloita)}</button>${run ? `<button type="button" class="link-btn" data-pm="alusta">${esc(T.restart(({ nb: ["«", "»"], en: ["“", "”"] }[settings.uiLang] || ["”", "”"]).join(T.modes[m.id][0])))}</button>` : ""}</div>`;
  if (!sh) { sh = document.createElement("div"); sh.className = "peli-sheet pl-arkki"; body.append(sh); }
  sh.classList.toggle("still", !uusi);
  sh.innerHTML = `<div class="peli-sheet-in" role="dialog" aria-modal="true" aria-label="${esc(peliHeadName(m.id))}" style="--tc: var(--border); --tb: var(--accent-bg)">${sisus}</div>`;
  body.querySelector(".pl-sivu")?.setAttribute("inert", "");
}
function pmArkkiKiinni() {
  if (!pmArkki) return false;
  const id = pmArkki.mode; pmArkki = null;
  const sh = $("peli-body").querySelector(".pl-arkki"); if (!sh) return false;
  sh.remove(); $("peli-body").querySelector(".pl-sivu")?.removeAttribute("inert");
  pmKohdista(`.pl-laatta[data-id="${CSS.escape(id)}"]`);
  tapGuard(450);
  return true;
}
// Takaisin: vain arkki sulkeutuu, muuten poistutaan sivulta (false)
const pmTakaisin = () => pmArkkiKiinni();
function pmPelaa(mode, w, alusta = false) { pmSanakirja(mode, () => pmPelaaNyt(mode, w, alusta)); }
function pmPelaaNyt(mode, w, alusta = false) {
  if ($("peli-body").querySelector(".pl-sivu")) pmVier = $("peli-body").scrollTop;
  pmArkki = null; ppSulje(); pmAseta(w);
  if (w.style === "memory") { p2PairsStart(mode); tapGuard(450); return; }
  const run = alusta ? null : pmKesken(mode, peliMenuSami(), w); if (run) return pmJatkaNyt({ run, mode, w });
  peliStart(mode);
}
// Kesken jäänyt peli isosta painikkeesta: myös, jos elämien määrä on sen jälkeen vaihdettu asetuksista
function pmJatka(J) { pmSanakirja(J.mode, () => pmJatkaNyt(J)); }
function pmJatkaNyt(J) {
  ppSulje();
  if (!J.run || J.run === peliRun) { if (!J.run) return pmPelaaNyt(J.mode, J.w); pmAseta(J.w); return renderPeliQuestion(); }
  const paused = { ...peliPaused() };
  delete paused[peliPausedKey(J.run)];
  if (peliRun?.q && !peliRun.review) paused[peliPausedKey(peliRun)] = peliRun;
  peliStore.set("satni-peli-paused", paused);
  peliRun = J.run; peliSave(); pmAseta(J.w); renderPeliQuestion();
}
function pmAlusta() {
  if (!pmArkki) return;
  const { mode, style, v } = pmArkki, w = { style, v }, run = pmKesken(mode, peliMenuSami(), w), key = run ? peliPausedKey(run) : "";
  if (run && run === peliRun) { pokAbandon(peliRun); peliRun = null; peliSave(); }
  else { const paused = { ...peliPaused() }; pokAbandon(paused[key]); delete paused[key]; peliStore.set("satni-peli-paused", paused); }
  pmPelaa(mode, w, true);
}
// Listan Pelaa-painike: peli heti muistetulla tai ensimmäisellä sopivalla tavalla; false = peliä ei ole tällä kielellä
function pmSuoraan(mode) {
  pmMuistettu();
  const m = pmMode(mode), x = m && pmValinta(m, peliMenuSami()); if (!x) return false;
  pmPelaa(mode, x); return true;
}
// Aihe, jossa peli on
const pmAiheeksi = (mode) => pmRyhmat(peliMenuSami()).find((x) => x.ms.some((m) => m.id === mode))?.id || "";
// Jaettu pelilinkki: linkin pelitapa, ja jos sitä ei ole (vanha linkki), muistettu tai ensimmäinen sopiva; false = peliä ei ole
function pmLinkki(mode, opt) {
  const m = pmMode(mode), sami = peliMenuSami(); if (!m) return false;
  if (opt.includes("m")) return pmTavat(m, sami).some((x) => x.style === "memory") ? (pmPelaa(mode, { style: "memory", v: p2Size() }), true) : false;
  const w = { style: peliWrite ? "write" : peliListen ? "listen" : "choose", v: peliTimed ? "timed" : peliWrite ? (peliDict ? "dict" : "meaning") : "normal" };
  const x = opt.some((o) => "cwl".includes(o)) && pmKelpaa(m, sami, w.style, w.v) ? w : pmValinta(m, sami);
  if (!x) return false;
  if (m.group === "kg" && !window.kgPeli.ok()) return false;
  pmPelaa(mode, x); return true;
}
// Pelit avataan uudelleen: sivun alusta, ellei peli tai sen tulos ole näkyvissä
const pmAlkuun = () => { pmAuki = ""; pmArkki = null; pmVier = 0; pmAlussa = true; $("peli-body").querySelector(".pl-arkki")?.remove(); };
window.pmTakaisin = pmTakaisin; window.pmAlkuun = pmAlkuun; window.pmPiirra = pmPiirra;

function pmKlik(e) {
  const sh = e.target.classList?.contains("pl-arkki");
  if (sh) { e.stopPropagation(); return pmArkkiKiinni(); }
  const b = e.target.closest("[data-pm]"); if (!b) return;
  e.stopPropagation();
  const a = b.dataset.pm, id = b.dataset.id;
  if (a === "aihe") return pmAvaa(id);
  if (a === "peli") return pmArkkiAuki(id);
  if (a === "paiva") { pmVier = $("peli-body").scrollTop; return ppAloita(); }
  if (a === "jatka") { const J = pmJatkettava(peliMenuSami()); return J && pmJatka(J); }
  if (!pmArkki) return;
  if (a === "tapa") {
    peliStore.set("satni-peli-write", id === "write"); peliStore.set("satni-peli-listen", id === "listen"); peliStore.set("satni-peli-memory", id === "memory");
    const x = pmValinta(pmMode(pmArkki.mode), peliMenuSami(), id); Object.assign(pmArkki, { style: id, v: x.v });
  } else if (a === "muoto") {
    pmArkki.v = pmArkki.style === "memory" ? +id : id;
    if (pmArkki.style === "memory") peliStore.set("satni-p2-size", +id);
    else { peliStore.set("satni-peli-timed", id === "timed"); if (id === "dict" || id === "meaning") peliStore.set("satni-peli-dict", id === "dict"); }
  } else if (a === "aloita") return pmPelaa(pmArkki.mode, { style: pmArkki.style, v: pmArkki.v });
  else if (a === "alusta") return pmSanakirja(pmArkki.mode, pmAlusta);
  pmMuistettu(); pmArkkiPiirra(); pmKohdista(`.pl-arkki [data-pm="${a}"][data-id="${id}"]`);
}
$("peli-body").addEventListener("click", pmKlik, true);
// Jako, ohje ja asetukset kuuluvat maisemaan: vierivät sen mukana pois rivien päältä
$("peli-body").addEventListener("scroll", () => { if ($("peli-view").classList.contains("pl-etu")) mvVier($("peli-view"), $("peli-body")); }, { passive: true });
// Nuolinäppäimet valintaryhmissä (pelitapa ja muoto)
$("peli-body").addEventListener("keydown", (e) => {
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], b = d && e.target.closest('.pl-arkki [role="radio"]'); if (!b) return;
  const all = [...b.parentElement.children]; e.preventDefault(); all[(all.indexOf(b) + d + all.length) % all.length].click();
});
// Kohdistuskehys vain näppäimistöllä: Androidin Takaisin ei saa jättää kehystä laattaan
document.addEventListener("keydown", (e) => { if (["Tab", "Enter", " ", "Escape", "ArrowUp", "ArrowDown"].includes(e.key)) $("peli-view").classList.add("pl-kbd"); }, true);
document.addEventListener("pointerdown", () => $("peli-view").classList.remove("pl-kbd"), true);
