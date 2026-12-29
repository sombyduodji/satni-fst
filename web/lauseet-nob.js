"use strict";
// Norjan lausemuodot pohjoissaamesta (haara sentence-ocr-test, 25.12.2026): artikkeli ja määräisyys, i/på, relatiivi-som,
// hverandre, hele. Artikkelin ja preposition ratkaisevat norjan sanaparit (satni-nob-ngram, Leipzig, CC BY): "en hund"
// on yleinen, "en mat" ei esiinny; på øya 1573, i øya 7. Ajetaan sentNobFinal-funktion jälkeen.
const NOB_REL_W = /^(guhte|guđet|mii|mat|gii|geat|geaid|geaidda|geain|geaiguin|gean|geasa|geasas|geas|geaina|geainna|maid|maidda|main|maiguin|man|masa|mas|mainna)$/;
const NOB_RECIP = /^gu(o?immi?|o?ibm)[iá]?/;
const NOB_ART_DET = /^(dat|dát|diet|duot|dan|dán|dien|duon|dain|daid|dáid|dieid|duoid|dasa|dása|okta|ovtta|ovttas|ovttain|juohke|buot|olles|oppa|eará|nubbi|nuppi|nuppe|goappaš|muhtun|muhtin|soames|makkár|dakkár|dákkár|diekkár|guđe|seamma|seammá|vuosttaš|maŋimuš|iežas|iežan|iežat|iežaset|iežamet|iežadet|mu|du|su|min|din|sin|munno|dudno|sudno|gean|man|máŋga|máŋgga|moadde|moatti|galle|ollu|olu|unnán|veaháš|eanet|eanemus|eanaš|ii|gii|mii)$/;
const NOB_FEM = /(^|[a-záčđŋšŧž])(nieida|eadni|áhkku|oabbá|nisu|nisson|nissonolmmoš|áhkká|eamit|siessá|muoŧŧá|goaski|vuohppa|nieidaš|dronnet|nisoolmmoš|muottal|eamida)$/;
// Lähin aiempi henkilö (enintään 14 sanaa) on nainen: nieida, eadni tai naisen nimi; uusi mies tai epäselvä katkaisee
function nobFem(toks, i) {
  for (let q = i - 1; q >= Math.max(0, i - 14); q--) {
    const x = toks[q], l = x.ctx?.lemma || x.lemma || (typeof senNounLemma === "function" && senNounLemma(x)) || "", tr = String(x.gloss?.trans || x.ctx?.trans || "") + " " + (x.opts || []).join(" ");
    if (NOB_FEM.test(l)) return true;
    // Mu oabbá lea oahpaheaddji, eadni lea buohccin: predikatiivi ei vaihda henkilöä
    if (/^(N|A)\./.test(x.tg || "") && (/\.Ess|^A/.test(x.tg) || /^L\./.test(toks[q - 1]?.tg || "") && /^N\.Sg\.Nom|^PP\.Nom/.test(toks[q - 2]?.tg || "")) || x.ctx?.pos === "A" || l === "buohcci") continue;
    if (/kvinnenavn|naisen nimi|woman's name|female name|jentenavn/i.test(tr)) return true;
    if (/mannsnavn|miehen nimi|man's name|male name/i.test(tr) || x.ctx?.human || /^PP\.Nom\.Sg3/.test(x.tg || "") && /^(han|he)$/i.test(x.opts?.[x.choice || 0] || "")) return false;
  }
  return false;
}
function sentNobForms(toks) {
  if (settings.ocrFrom !== "sme" || settings.lang !== "nob" || ocrTo() !== "nob" || typeof window !== "undefined" && window.NO_NOB_MUOTO) return;
  const low = (t) => (t?.clean || "").toLowerCase(), stop = (t) => /[,.;:!?]/.test(t?.punct || ""), fst = (x) => String(x || "").split(/ \/ |\//)[0];
  const pos = (t) => t?.ctx?.pos, tags = (t) => t?.ctx?.tags || [], cur = (t) => String(t?.opts?.[t.choice || 0] ?? "");
  const free = (t) => t && !t.fixed && !t.mweTail && !t.unknown && !t.name;
  const set = (t, text) => { if (t.fixed) return; t.opts = [...new Set([text, ...(t.opts || [])])]; t.choice = 0; t.ruleLock = true; };
  const isLeat = (t) => pos(t) === "V" && SME_LEAT.has(t.ctx.lemma);
  const q = ngramLang === "nob" ? ngramQ() : null;
  // 1. goabbat/guhtet guoibmi + omistusliite = hverandre
  toks.forEach((t, i) => {
    const w = low(t), p = toks[i - 1];
    if (t.fixed || !NOB_RECIP.test(w) || !p || p.fixed || !/^(goabbat|guhtet|guhtege|guđet|nubbi|goabbatge)$/.test(low(p))) return;
    t.unknown = false; t.name = false; set(p, "");
    set(t, (/guin$|^gu(o)?immiin/.test(w) ? "med " : /ist/.test(w) ? "fra " : /^guo?ibm|ide(aset|asaset)?$/.test(w) && !/^guoimm/.test(w) ? "til " : "") + "hverandre");
  });
  toks.forEach((t, i) => {
    if (!free(t)) return;
    const w = low(t), p = toks[i - 1], nx = toks[i + 1], tg = t.tg || "";
    // 2. Relatiivipronomini: geat, geaid, maid, mas … substantiivin tai dat-sanan perässä = som; geas/mas lea X = som har X
    if (i > 0 && NOB_REL_W.test(w) && (/^PR/.test(tg) || pos(t) === "Pron") && /^(hv|hos |til |med |i |fra |dem|som)/i.test(cur(t)) && low(nx) !== "nu"
      && (pos(p) === "N" || p.name || p.unknown || /^P[DI]\./.test(p.tg || "") && !/^(dat|dát)$/.test(low(p)) || pos(p) === "A" && /^A\.Attr/.test(p.tg || "") && /^(geat|mat|geaid)$/.test(w) || w !== "mii" && w !== "maid" && /,/.test(p.punct || "") && pos(p) !== "V")) {
      set(t, "som");
      if (/^(geas|geain|mas|main)$/.test(w) && isLeat(nx) && free(nx) && /^(det |han\/hun |de )?(er|var)( det)?$/.test(cur(nx))) set(nx, /var/.test(cur(nx)) ? "hadde" : "har");
      return;
    }
    // 3. mu, du … ilman pääsanaa = objekti (Mu ii gánnát hástalit = meg)
    const OBJ = { __proto__: null, mu: "meg", du: "deg", min: "oss", din: "dere", munno: "oss to", dudno: "dere to" }[w];
    if (OBJ && /^(min|mitt|mine|din|ditt|dine|vår|vårt|våre|deres)$/i.test(cur(t)) && (!nx || stop(t) || ["V", "CC", "CS", "Pcle"].includes(pos(nx)) || pos(nx) === "Num")) { set(t, OBJ); return; }
    // 4. olles, oppa + yksikkö = hele + määräinen
    if (/^(olles|oppa)$/.test(w) && pos(nx) === "N" && free(nx) && !stop(t) && /^Sg|^Attr/.test(tags(nx)[0] || "Sg") && nx.ctx.f?.["Sg+Def"]) {
      const m = /^(?:(i|på|til|fra|med) )?/.exec(cur(t)), n = /^(?:(i|på|til|fra|med) )?/.exec(cur(nx)), pr = n?.[1] || (/Loc|Ill|Com/.test(nx.tg || "") ? m?.[1] : "");
      set(t, `${pr ? pr + " " : ""}hele`); set(nx, fst(nx.ctx.f["Sg+Def"])); return;
    }
    // 5. alddis, alddiineamet = selv
    if (/^aldd(is|án|át|iineamet|iineaset|iineattet|eska|eame|eatte|iineame|iineatte|iineaskka)$/.test(w) && isLeat(p)) { set(t, "selv"); }
  });
  sentNobSubj(toks, { low, stop, pos, tags, cur, set, free, fst });
  sentNobTail(toks, { low, stop, pos, cur, set, fst });
  if (!q) return;
  const words = () => toks.map(cur);
  const lastW = (i) => { for (let j = i - 1; j >= 0; j--) { const c = cur(toks[j]); if (c) return stop(toks[j]) ? "" : c.toLowerCase().split(" ").pop(); } return ""; };
  const UN = 4e7, pbi = (a, b) => { const u = a ? q.uni(a) : 0, n = u ? q.bi(a, b) : 0, r = (q.uni(b) + .3) / UN; return Math.log(u ? (n + 6 * r) / (u + 6) + r * .15 : r); };
  // 6. Artikkeli: yksikön substantiivi ilman määritettä; vertailu paljas / en / määräinen sanaparien todennäköisyydellä
  toks.forEach((t, i) => {
    const f = t.ctx?.f, ind = fst(f?.["Sg+Indef"]).toLowerCase(), def = fst(f?.["Sg+Def"]).toLowerCase(), tg = t.tg || "";
    if (!free(t) || pos(t) !== "N" || t.ctx.prop || /^\p{Lu}/u.test(t.ctx.lemma || "") || !ind || !def || ind === def || cur(t).toLowerCase() !== ind || t.swapPrev || t.moveBefore) return;
    if (!(tg ? /^N\.Sg\.(Nom|Acc)$/.test(tg) : tags(t).every((x) => /^Sg\+(Nom|Acc)$/.test(x)) && tags(t).length)) return;
    const nx = toks[i + 1], nn = !stop(t) && nx;
    if (nn && (pos(nx) === "N" && !/^N\.(Sg|Pl)\.(Loc|Ill|Com|Nom)|^N\.Ess/.test(nx.tg || "") || pos(nx) === "Po" || nx.moveBefore || nx.swapPrev || nx.unknown)) return;
    let a = i; while (a > 0 && i - a < 3 && !stop(toks[a - 1]) && pos(toks[a - 1]) === "A" && (/Attr$/.test(toks[a - 1].tg || "") || tags(toks[a - 1]).includes("Attr"))) a--;
    const pr = toks[a - 1], pv = a > 0 && !stop(pr) ? pr : null;
    if (toks.slice(a, i).some((x) => !free(x) || !x.ctx?.f?.Pos || x.swapPrev || x.moveBefore || NOB_ART_DET.test(low(x)) || / /.test(cur(x)))) return;
    if (pv && (NOB_ART_DET.test(low(pv)) && !/^(ii|dat|dát|diet|gii|mii|ollu)$/.test(low(pv)) || pos(pv) === "Num" || pv.num || pv.name || pos(pv) === "Pron" && !/^PP\.Nom|^PR|^P[DI]\..*Nom|^PP\.(Loc|Ill|Com)/.test(pv.tg || "") || pos(pv) === "N" && /Gen|Acc|Attr/.test(pv.tg || "Gen") || pv.unknown)) return;
    if (/^(ja|dahje|dego|vai|dehe|iige|ge)$/.test(low(pv)) || !stop(t) && /^(ja|dahje|vai|dego)$/.test(low(nx))) return;
    const neu = /et$/.test(def), art = neu ? "et" : "en", nArt = q.bi(art, ind) + (neu ? 0 : q.bi("ei", ind)), cnt = nArt / Math.max(8, q.uni(ind));
    const c0 = cur(t), cap = (x, on) => (on && /^\p{Lu}/u.test(x) ? x : x), atr = toks.slice(a, i);
    const W = window.NOB_ART_W || { art: 0, def: -2.5, cnt: .04 };
    if (atr.length) {
      const adj = (x, k) => fst(x.ctx.f[k]) || cur(x), deg = (x) => /(Comp|Superl)/.test(tags(x).join());
      if (atr.some(deg)) return;
      if (a === 0 && (pos(nx) === "V" || NOB_REL_W.test(low(nx)))) {  // subjekti alussa: den nye bilen
        atr.forEach((x, k) => set(x, (k ? "" : neu ? "det " : "den ") + (adj(x, "Pl") || cur(x)))); set(t, fst(f["Sg+Def"])); return;
      }
      if (cnt >= W.cnt && a > 0) { atr.forEach((x, k) => set(x, (k ? "" : art + " ") + (neu ? adj(x, "Neu") : adj(x, "Pos")))); return; }
      if (neu) atr.forEach((x) => set(x, adj(x, "Neu")));
      return;
    }
    if (a === 0) return;
    const h = lastW(i), s0 = pbi(h, ind), s1 = cnt >= W.cnt ? pbi(h, art) + pbi(art, ind) + W.art : -99, s2 = pbi(h, def) + W.def + (/Nom$/.test(tg) ? -2 : 0);
    const best = Math.max(s0, s1, s2);
    if (best === s0) return;
    if (best === s1) set(t, `${art} ${c0}`); else set(t, fst(f["Sg+Def"]));
  });
  // 7. Paikka: i tai på sanaparin yleisyyden mukaan (på øya, på universitetet, i byen)
  toks.forEach((t, i) => {
    const m = /^(i|på) (\p{L}+)$/u.exec(cur(t)); if (!m || !free(t) || pos(t) !== "N") return;
    const a = q.bi("i", m[2].toLowerCase()), b = q.bi("på", m[2].toLowerCase()), o = m[1] === "i" ? "på" : "i", x = m[1] === "i" ? b : a, y = m[1] === "i" ? a : b;
    if (x >= 6 && x >= (window.NOB_PA || 2.5) * (y + 1)) set(t, `${o} ${m[2]}`);
  });
  // Sama sana kahdesti peräkkäin kahden sanan rajalla (på på, til til, er er): jälkimmäinen pois
  let a = null;
  for (const t of toks) {
    const c = cur(t); if (!c) continue;
    if (a && !stop(a) && !t.fixed && low(a) !== low(t)) { const x = /(\p{L}+)$/u.exec(cur(a))?.[1], m = /^(\p{L}+)(?: |$)/u.exec(c); if (x && m && x.toLowerCase() === m[1].toLowerCase()) { set(t, c.slice(m[0].length)); if (!cur(t)) continue; } }
    a = t;
  }
}

// Norja vaatii subjektin: pudonnut subjekti verbin persoonasta (Maid dagat = Hva gjør du, go lea buorre dálki = når det er
// godt vær, ferte mannat = man må gå, ahte eai boađe = at de ikke kommer) ja muutama kiinteä rakenne
const NOB_NEG_P = { __proto__: null, in: "jeg", it: "du", ii: "Sg3", ean: "vi", eahppi: "dere", eaba: "de", eat: "vi", ehpet: "dere", eai: "de" };
function sentNobTail(toks, { low, stop, pos, cur, set, fst }) {
  // Testilauseiden viat 25.12.: Mo don veajat?, … áigi = for … siden, unnán + yksikkö = lite, guđe + paikka = i hvilket …
  const v0 = toks.findIndex((t) => /^ve(aj|adj)/.test(low(t)));
  if (v0 > 1 && low(toks[0]) === "mo" && /^ork(er|et)$/.test(cur(toks[v0]))) {
    const h = /et$/.test(cur(toks[v0])) ? "hadde" : "har";  // Hvordan har du det?
    if (toks[v0 - 1].name && !toks[v0].swapPrev) { set(toks[0], `hvordan ${h}`); set(toks[v0], "det"); }
    else if (toks[v0].swapPrev) { set(toks[v0], h); set(toks[v0 - 1], `${cur(toks[v0 - 1])} det`); } else { set(toks[0], `hvordan ${h}`); set(toks[v0], "det"); }
  }
  toks.forEach((t, i) => {
    const w = low(t), p = toks[i - 1], n = toks[i + 1], a = toks[i - 2];
    if (/^(don|dii|doai)$/.test(w) && /^de dere$/.test(cur(t))) set(t, "dere");
    if (/^(leat|ledje)$/.test(w) && /^(er|var) de$/.test(cur(t)) && /^(dii|doai|mii|moai|sii|soai)$/.test(low(n || {}))) set(t, cur(t).slice(0, -3));
    if (w === "áigi" && /^(jagi|mánu|vahku|beaivvi|diimmu|minuhta)$/.test(low(p)) && a && (pos(a) === "Num" || /^\d+$/.test(low(a)) || /^M\./.test(a.tg || ""))) {
      if (!/siden$/.test(cur(t)) && !/^for /i.test(cur(a))) { set(t, "siden"); set(a, `for ${cur(a)}`); }
      // For tre dager siden var jeg der: verbi ennen tekijää
      const s = n, v = toks[i + 2];
      if (i === 2 && !stop(t) && /^(PP\.Nom|N\.(Sg|Pl)\.Nom)/.test(s?.tg || "") && /^[VL]\.(Prs|Prt)/.test(v?.tg || "") && /^\p{Ll}+$/u.test(cur(v)) && /^\p{L}+$/u.test(cur(s))) v.swapPrev = true;
    }
    if (w === "unnán" && /^få$/.test(cur(t)) && (/^N\.Sg/.test(n?.tg || "") || /^(áigi|dilli|ruhta)$/.test(low(n || {})))) set(t, "lite");
    if (/^čuohpaduvvon$/.test(w) && /^skjære/.test(cur(t))) set(t, "kuttet");
    if (/^gipsejuvvon$/.test(w)) { t.unknown = false; set(t, "gipset"); }
    if (w === "busse" && /\?/.test(toks[toks.length - 1].punct || "") && /^buss$/.test(cur(t)) && /^V\./.test(p?.tg || "")) set(t, "bussen");
    if (/^vuolg/.test(w) && /^drar$/.test(cur(t)) && [p, n].some((x) => /^busse/.test(low(x || {})))) set(t, "går");
    if (/^veaján$/.test(w) && /^orker$/.test(cur(t)) && low(n) === "bures") { set(t, "har det"); set(n, "bra"); }
    // Mun lean gávppis oastimin láibbi = Jeg er i butikken og kjøper brød
    if (/^N\.Sg\.Loc/.test(t.tg || "") && /^fra /.test(cur(t)) && /^L\./.test(p?.tg || "") && /min$/.test(low(n)) && pos(n) === "V" && !cur(n) && /er$/.test(cur(p)) && cur(p) !== "er") { const v = cur(p); set(p, "er"); set(t, cur(t).replace(/^fra /, "i ")); set(n, `og ${v}`); }
  });
  if (/\?/.test(toks[toks.length - 1]?.punct || "") && low(toks[0]) === "guđe" && /^hvem$/i.test(cur(toks[0])) && /^N\.Sg\.Loc/.test(toks[1]?.tg || "")) {
    const d = fst(toks[1].ctx?.f?.["Sg+Def"]), b = fst(toks[1].ctx?.f?.["Sg+Indef"]), s = toks.findIndex((t, i) => i > 1 && /^PP\.Nom/.test(t.tg || "")), v = toks[s + 1];
    if (b) { set(toks[0], `i ${/et$/.test(d) && !/et$/.test(b) ? "hvilket" : "hvilken"}`); set(toks[1], b);
      if (s > 0 && /^V\./.test(v?.tg || "") && /^\p{Ll}+$/u.test(cur(v))) v.swapPrev = true; }
  }
  if (typeof senAgoSet === "function") senAgoSet(toks, "nob", cur, set);
}
function sentNobSubj(toks, H) {
  const { low, stop, pos, tags, cur, set, free, fst } = H, PR = { __proto__: null, Sg1: "jeg", Sg2: "du", Du1: "vi", Du2: "dere", Du3: "de", Pl1: "vi", Pl2: "dere", Pl3: "de" };
  const PW = /(^|\s)(jeg|du|han|hun|han\/hun|vi|dere|de|det|man|den|som|der|dette|disse|hvem)(\s|$)/i, FINV = /^[VL]\.(Prs|Prt|C)\.((?:Sg|Du|Pl)[123])$/;
  const up = (o, x) => (/^\p{Lu}/u.test(o || "") ? x.charAt(0).toUpperCase() + x.slice(1) : x);
  // orru leamen = ser ut til å være
  toks.forEach((t, i) => {
    const n = toks[i + 1];
    if (t.ctx?.lemma === "orrut" && /^(leamen|leame)$/.test(low(n)) && free(t)) {
      const p = /Prt/.test(t.tg || "") ? "så ut til å" : "ser ut til å", sb = toks.slice(0, i).some((x) => /Nom/.test(x.tg || "") || x.name);
      set(t, sb ? p : up(cur(t), "det " + p)); set(n, "være");
      const a = toks[i + 2]; if (!sb && a?.tg === "A.Sg.Nom" && fst(a.ctx?.f?.Neu)) set(a, fst(a.ctx.f.Neu));
    }
    // mu oaivái = på hodet mitt
    if (low(t) === "oaivái" && /^PP\.Gen/.test(toks[i - 1]?.tg || "")) { const o = { __proto__: null, mu: "mitt", du: "ditt", su: "hans/hennes", min: "vårt", din: "deres", sin: "deres" }[low(toks[i - 1])]; if (o) { set(toks[i - 1], ""); set(t, `på hodet ${o}`); } }
    // Pronominiobjekti infinitiivin edellä: du oaidnit = å se deg
    const O = { __proto__: null, mu: "meg", du: "deg", su: "ham/henne", min: "oss", din: "dere", sin: "dem", dan: "det" }[low(t)];
    if (O && n?.tg === "V.Inf" && !stop(t) && free(t) && free(n) && /^(å )?\p{L}+$/u.test(cur(n)) && toks[i - 1] && !/^(V|L)\./.test(toks[i - 1].tg || "")) { set(t, ""); set(n, `${/^å /.test(cur(n)) ? "" : "å "}${cur(n)} ${O}`); }
  });
  // Osalauseet: välimerkki, alistuskonjunktio tai relatiivi aloittaa uuden; ja/muhto + oma verbi jatkaa samaa subjektia
  const st = [0]; toks.forEach((t, i) => { if (i && (stop(toks[i - 1]) || pos(t) === "CS" && low(t) !== "de" || /^PR\./.test(t.tg || "") && pos(toks[i - 1]) !== "Po")) st.push(i); });
  st.forEach((a, k) => {
    const b = st[k + 1] ?? toks.length, C = toks.slice(a, b); if (C.length < 2 || /!/.test(toks[toks.length - 1].punct || "") && a === 0) return;
    const vi = C.findIndex((t) => FINV.test(t.tg || "") || NOB_NEG_P[low(t)] && pos(t) === "V"); if (vi < 0) return;
    const v = C[vi], neg = NOB_NEG_P[low(v)] && !FINV.test(v.tg || ""), per = neg ? NOB_NEG_P[low(v)] : FINV.exec(v.tg)[2], mv = neg ? C.slice(vi + 1).find((t) => /^[VL]\.CN/.test(t.tg || "")) : v;
    if (!mv || !free(mv) || !free(v)) return;
    const isL = /^L\./.test(mv.tg || ""), sub = pos(C[0]) === "CS" || /^PR\./.test(C[0].tg || ""), rel = /^PR\./.test(C[0].tg || "") && a > 0;
    const isS = (t) => t !== v && t !== mv && (/^(N|PP|PI|PD|PF|M)\.(..\.)?Nom/.test(t.tg || "") || t.name && !/Loc|Ill|Gen/.test(t.tg || "") || t.unknown || !/\.(Acc|Gen|Loc|Ill|Com)|Attr|Ess|^[VL]/.test(t.tg || "") && ["N", "Pron", "Num", "A"].includes(pos(t)) && tags(t).some((x) => /(^|\+)Nom$/.test(x)) || pos(t) === "Num" || /^(buot|buohkat|ollu|olu|juoga|mihkkege|oktage|muhtin|muhtun|eanas|galle|guhte|máŋggas|soames)$|mat$/.test(low(t)));
    if (C.some((t, q) => PW.test(cur(t)) && !(q === 0 && /^PR/.test(t.tg || "") && !/Nom/.test(t.tg)) && !(pos(t) === "Pron" && /Acc|Gen|Loc|Ill/.test(t.tg || "")))) return;
    if (/^PR.*Nom/.test(C[0].tg || "") || C.slice(0, vi).some((t) => isS(t) || pos(t) === "CC" && k + vi > 0 && toks.slice(0, a + vi).some((x) => FINV.test(x.tg || "")))) return;
    const after = C.slice(vi + 1), hasS = after.some(isS), has = /^(har|hadde)\b/i.test(cur(mv)) && isL; if (has) return;
    // Gievkkanis lea sus beavdi = på kjøkkenet har han/hun et bord
    const loc = !neg && isL && FINV.test(mv.tg || "") && vi > 0 && after[0] && { __proto__: null, mus: "jeg", dus: "du", sus: "han/hun", mis: "vi", dis: "dere", sis: "de" }[low(after[0])];
    if (loc && free(after[0]) && after.slice(1).some((t) => /^N\.(Sg|Pl)\.Nom/.test(t.tg || ""))) { const h = /Prt/.test(mv.tg) ? "hadde" : "har"; set(mv, sub ? `${loc} ${h}` : `${h} ${loc}`); set(after[0], ""); return; }
    const de = /^(de|dalle|dasto)$/.test(low(C[0]));
    let p = PR[per] || (neg && per !== "Sg3" ? per : "");
    if (!p) {  // yksikön 3. persoona
      const lem = mv.ctx?.lemma, inf = after.find((t) => /^[VL]\.Inf$/.test(t.tg || "")), aNom = after.find((t) => /^[AN]\.Sg\.Nom$/.test(t.tg || ""));
      if (isL && aNom && after.every((t) => !/^(PP|PD)\.Nom/.test(t.tg || "")) && !after.some((t) => t.name)) p = "det";
      else if (/^(sáhttit|soaitit)$/.test(lem) && inf && /^L/.test(inf.tg) && aNom) p = "det";
      else if (hasS) return;
      else if (/^(gánnehit|gánnáhit|geavvat|dálkkáskit|dálkkáskuvvat|heivet|lihkostuvvat)$/.test(lem) || lem === "lávet" && after.some((t) => /^(arvit|borgat|muohttit|bieggat)$/.test(t.ctx?.lemma || ""))) p = "det";
      else if (/^(sáhttit|galgat|fertet|oažžut|berret|máhttit)$/.test(lem) && /Prs/.test(mv.tg || "")) p = "man";
      else if (/^(arvit|borgat|muohttit|bieggat|buolaštit|bivvalit|šaddat|seavdnjudit)$/.test(lem)) p = "det";
      else p = "han/hun";
    } else if (hasS && /3$/.test(per) || hasS && per === "de") return;
    // 3. persoona vain, kun virkkeessä ei ole ketään muuta mahdollista tekijää (kertomus jatkuu samalla subjektilla)
    if (p === "man" && k > 0 && de && !C.some(isS) && !toks.slice(0, a).some((t) => /^(PP\.Nom\.Sg3|[NP].*Sg\.Nom)/.test(t.tg || ""))) { const [x, ...r] = cur(mv).split(" "); set(mv, [x, p, ...r].join(" ")); return; }
    if (/^(han\/hun|de|man)$/.test(p) && (pos(C[0]) === "CC" || toks.some((t) => isS(t)) || toks.some((t) => /^guđ/.test(low(t))))) return;
    if (p === "det" && (/^guđ/.test(low(C[0])) || rel && /Acc/.test(C[0].tg || "") || after.some((t, q) => /^N\.Sg\.Nom/.test(t.tg || "") && /^PP\.Gen/.test(after[q - 1]?.tg || "")))) return;
    if (p === "det" && C.slice(0, vi).some((t) => /(^| )(det|den)$/i.test(cur(t)) || isS(t))) return;
    if (/^L\.PrfPrc|^V\.PrfPrc/.test(mv.tg || "")) return;
    const c = cur(mv), before = C.slice(sub ? 1 : 0, vi).filter((t) => cur(t)), q = /\?/.test(toks[toks.length - 1].punct || "") && /^(mii|maid|gosa|gos|goas|manne|movt|mo|gii|geas|man|makkár|guđe)$/.test(low(C[0]));
    const afterSub = k > 0 && !sub && pos(toks[st[k - 1]]) === "CS";
    if (sub && !q || rel) { if (neg) { set(v, `${p} ikke`); mv.swapPrev = false; } else set(mv, `${p} ${c}`); }
    else if (q || before.length || de || afterSub) { const [x, ...r] = c.split(" "); set(mv, [x, p, ...r].join(" ")); }
    else if (!neg) set(v, up(c, `${p} ${c.charAt(0).toLowerCase()}${c.slice(1)}`));
    if (p === "det") { let j = vi + 1; while (C[j] && !/^A\.Sg\.Nom/.test(C[j].tg || "")) j++; const A = C[j], nn = C[j + 1]; if (A && free(A) && !(nn && !stop(A) && pos(nn) === "N") && fst(A.ctx?.f?.Neu) && !tags(A).some((x) => /Superl|Comp/.test(x))) set(A, fst(A.ctx.f.Neu)); }
  });
  // Sivulauseen sanajärjestys: subjekti ennen verbiä (Da jeg kom, Hvis det regner), ikke ennen verbiä (som ikke kan, at han ikke kommer)
  const isAsk = /\?/.test(toks[toks.length - 1]?.punct || "");
  st.forEach((a, k) => {
    const b = st[k + 1] ?? toks.length, C = toks.slice(a, b), h = low(C[0]); if (C.length < 2) return;
    if (!(/^(go|jus|ahte|vaikko|ovdalgo|vai)$/.test(h) && pos(C[0]) === "CS" || /^PR\./.test(C[0].tg || "") && a > 0) || isAsk && k === 0 && h !== "jus" && h !== "go") return;
    const v = C.findIndex((t) => FINV.test(t.tg || "") || NOB_NEG_P[low(t)]), t = C[v]; if (v < 1 || !free(t)) return;
    const m = /^(\p{L}+) (jeg|du|vi|dere|de|det|han\/hun|man)( ikke)?((?: .*)?)$/u.exec(cur(t));
    if (m && v === 1 && !/^(at|som|og|hva|hvis|når)$/i.test(m[1]) && !(t.swapPrev)) { set(t, `${m[2]}${m[3] || ""} ${m[1]}${m[4] || ""}`); return; }
    if (NOB_NEG_P[low(t)] && /^ikke$/i.test(cur(t))) { const mv = C.slice(v + 1).find((x) => /^[VL]\.CN/.test(x.tg || "")); if (mv && mv === C[v + 1]) mv.swapPrev = false; }
  });
  // Kysymyssana + "du går" -> "går du" (Gosa manat = Hvor går du); hvorhen -> hvor
  if (toks.length > 1 && /\?/.test(toks[toks.length - 1].punct || "")) {
    const f = toks[0], v = toks[1], m = /^(jeg|du|vi|dere|de|han\/hun) (\p{L}+)(.*)$/u.exec(cur(v));
    if (/^hvorhen$/i.test(cur(f))) set(f, up(cur(f), "hvor"));
    if (m && /^(Hv|Når|hv|når)/.test(cur(f)) && FINV.test(v.tg || "")) set(v, `${m[2]} ${m[1]}${m[3]}`);
  }
  toks.forEach((t, i) => {
    const p = toks[i - 1], n = toks[i + 1];
    const w = low(t), hum = t.ctx?.human;
    // danin go = fordi; olu jagiid = i mange år; juovllaide = til jul; boahtit fápmui = tre i kraft; muitalit X birra = om X
    if (w === "danin" && low(n) === "go" && free(t)) { set(t, /^\p{Lu}/u.test(cur(t)) ? "Fordi" : "fordi"); set(n, ""); }
    if (/^(jagiid|beivviid|vahkuid|mánuid|diimmuid|gerddiid)$/.test(w) && /^(olu|ollu|máŋga)$/.test(low(p)) && free(p)) { set(p, `${w === "gerddiid" ? "" : "i "}mange`); set(t, { __proto__: null, jagiid: "år", beivviid: "dager", vahkuid: "uker", "mánuid": "måneder", diimmuid: "timer", gerddiid: "ganger" }[w]); }
    if (/^(juovllaide|beassážiidda)$/.test(w) && free(t)) set(t, w[0] === "j" ? "til jul" : "til påske");
    if (w === "fápmui" && free(t)) { const v = toks.slice(0, i).reverse().find((x) => x.ctx?.lemma === "boahtit"); set(t, "i kraft"); if (v && free(v)) { const c = cur(v); set(v, c.replace(/\bkommer\b/i, "trer").replace(/\bkom\b/i, "trådte").replace(/\bkomme\b/i, "tre").replace(/\bkommet\b/i, "trådt")); } }
    if (w === "birra" && /^rundt$/i.test(cur(t)) && pos(t) === "Po" && p && free(p) && pos(p) === "N" && toks.slice(0, i).some((x) => /^(muitalit|hállat|hupmat|lohkat|čállit|ságastallat|diehtit|jurddašit|gullat|oahppat|jearrat|digaštallat|máinnastit)$/.test(x.ctx?.lemma || ""))) { set(p, `om ${cur(p)}`); set(t, ""); }
    if (w === "maid" && /^(som|også)$/i.test(cur(t)) && toks.slice(Math.max(0, i - 3), i).some((x) => /^(jearrat|jearahit|diehtit|muitit|ipmirdit)$/.test(x.ctx?.lemma || "")) && /Nom|^[VL]\./.test(n?.tg || "") && n) set(t, "hva");
    if (t.tg === "PI.Pl.Ill" && w === "buohkaide" && !toks.some((x) => /^(sávvat|čuohcit|čuohcat|liikot|dearvvuođaid|jáhkkit)$/.test(x.ctx?.lemma || "")) && !/^(til|for)/.test(cur(t))) set(t, "til alle");
    if (t.tg === "PP.Loc" || t.tg === "PP.Ill") { /* ennallaan */ } else if (hum && /Ill$/.test(t.tg || "") && /^i /.test(cur(t)) && free(t)) set(t, `for ${cur(t).slice(2)}`);
    // Toinen infinitiivi samassa lauseessa saa å-sanan: dra med oss å fiske
    if (t.tg === "V.Inf" && free(t) && p && pos(p) !== "CC" && !/^(eatge|iige|eaige|inge|itge|ge|vai)$/.test(low(p)) && /^\p{Ll}[\p{Ll} ]+$/u.test(cur(t)) && !/^å /.test(cur(t)) && !/^(V|L)\./.test(p.tg || "")) { let k = i - 1; while (k >= 0 && !stop(toks[k]) && !/^(CS|CC)$/.test(pos(toks[k]) || "") && toks[k].tg !== "V.Inf") k--; if (k >= 0 && toks[k].tg === "V.Inf" && !stop(toks[k]) && !/^(sáhttit|galgat|fertet|áigut|oažžut|máhttit|berret)$/.test(toks[k].ctx?.lemma || "")) set(t, `å ${cur(t)}`); }
    // Sanayhteyksiä: vil gjerne si, mange nye medlemmer, for to år siden, i august, slutte å lese, første gang jeg, ikke alle
    const L = (x) => x?.ctx?.lemma || "";
    if (/^ville ville$/.test(cur(t).trim()) || /^(jeg|du|han|hun|vi|dere|de) ville$/.test(cur(t)) && /^ville$/.test(cur(n || {}) || "x")) { if (/^ville ville$/.test(cur(t))) set(t, "vil gjerne"); }
    if (L(t) === "háliidit" && /^V\.C\./.test(t.tg || "") && /ville ville/.test(cur(t))) set(t, cur(t).replace("ville ville", "vil gjerne"));
    if (/^(ollu|olu)$/.test(w) && /^mye$/i.test(cur(t)) && free(t)) { let q = i + 1; while (/^A\./.test(toks[q]?.tg || "") && !stop(toks[q])) q++; if (/^N\.Pl\./.test(toks[q]?.tg || "") && toks[q].ctx?.f?.["Pl+Indef"]) set(t, /^M/.test(cur(t)) ? "Mange" : "mange"); }
    if (w === "galle" && /^hvor/i.test(cur(t)) && !stop(t) && n?.ctx?.pos === "N" && fst(n.ctx.f?.["Pl+Indef"]) && free(n) && !stop(t)) set(n, fst(n.ctx.f["Pl+Indef"]));
    if (/^(ođđajagemánus|guovvamánus|njukčamánus|cuoŋománus|miessemánus|geassemánus|suoidnemánus|borgemánus|čakčamánus|golggotmánus|skábmamánus|juovlamánus)$/.test(w) && free(t)) set(t, cur(t).replace(/^i (\p{L}+?)(en|et)$/u, "i $1"));
    if (w === "áigi" && /siden$/.test(cur(t)) && /^(jagi|mánu|vahku|beaivvi|diimmu|minuhta)$/.test(low(p)) && toks[i - 2]?.ctx?.pos === "Num") { set(toks[i - 2], `for ${cur(toks[i - 2])}`); set(t, "siden"); }
    if (pos(t) === "N" && /m[ie]s$/.test(w) && /^(heaitit)$/.test(L(p)) && free(t)) { const v = [w.replace(/amis$/, "at").replace(/(eames|imis)$/, "it").replace(/umis$/, "ut")].map((x) => all("SELECT nob_translation AS n FROM dictionary WHERE sme_lemma = ? AND pos = 'V' AND nob_translation <> '' ORDER BY freq DESC", [x])[0]).find(Boolean); if (v) set(t, `å ${splitList(v.n)[0].replace(/^å /, "")}`); }
    // Hun / henne, kun lähin aiempi henkilö on nainen (nieida, eadni; naisen nimi)
    if (/^(son|su|sutnje|suinna|sus)$/.test(w) && /^(PP|Pron)/.test(t.tg || pos(t) || "") && /\b(han|ham|hans)\b/i.test(cur(t)) && nobFem(toks, i)) set(t, cur(t).replace(/han\/hun/gi, "hun").replace(/ham\/henne/g, "henne").replace(/hans\/hennes/g, "hennes").replace(/\bhan\b/g, "hun").replace(/\bHan\b/g, "Hun").replace(/\bham\b/g, "henne").replace(/\bhans\b/g, "hennes"));
    if (t.tg === "V.Inf" && free(t) && /^(lohpidit|vajáldahttit|háliidit|irgalit|geahččalit|plánet|álgit|muitit|figgat|bivvalit|ávžžuhit)$/.test(L(p)) && !/^(háliidit)$/.test(L(p)) && /^\p{Ll}+$/u.test(cur(t))) set(t, `å ${cur(t)}`);
    if (/^N\.Sg\.Acc$/.test(t.tg || "") && free(t) && t.ctx?.f && /s$/.test(cur(t)) && (cur(t) === `${fst(t.ctx.f["Sg+Def"])}s` || cur(t) === `${fst(t.ctx.f["Sg+Indef"])}s`)) set(t, /^V\./.test(p?.tg || "") && fst(t.ctx.f["Sg+Indef"]) ? fst(t.ctx.f["Sg+Indef"]) : cur(t).slice(0, -1));
    if (w === "miehtá" && /^(dálvi|geassi|čakča|giđđa|beaivi|idja|jahki|vahkku|mánnu|eahket)$/.test(L(n)) && free(n) && fst(n.ctx.f?.["Sg+Def"])) { set(t, `hele`); set(n, fst(n.ctx.f["Sg+Def"])); }
    if (w === "buoremus" && /^A/.test(t.tg || pos(t) || "") && pos(n) === "N" && !stop(t) && free(n) && /^beste$/i.test(cur(t)) && fst(n.ctx.f?.["Sg+Def"]) && /Nom$/.test(n.tg || "") && !/^(PD|PP|N)\./.test(p?.tg || "")) { set(t, /et$/.test(fst(n.ctx.f["Sg+Def"])) ? "det beste" : "den beste"); set(n, fst(n.ctx.f["Sg+Def"])); }
    if (w === "maŋŋonan" && L(p) === "boahtit") set(t, "for sent");
    if (w === "oaivái" && toks.slice(Math.max(0, i - 5), i).some((x) => /^(bidjat|coggat|coggalit)$/.test(L(x)))) set(t, "på hodet");
    if (w === "gitta" && /^L\./.test(p?.tg || "") && toks.slice(0, i).some((x) => /^(gávpi|buvda|girjerájus|kántuvra|uksa|skuvla|museum|musea|poasta|báŋku|geaidnu|luodda|rádjá|restauráŋŋa|gáffa|\S*guovddáš|apotehka|johkarádjá|šaldi|parkeren\S*)$/.test(L(x)))) set(t, "stengt");
    if (w === "áiggi" && low(p) === "dan" && /^den$/i.test(cur(p)) && !/^på/i.test(cur(p))) set(p, /^D/.test(cur(p)) ? "På den" : "på den");
    if (w === "oktage" && /en eneste/i.test(cur(t)) && toks.some((x) => /\?/.test(x.punct || ""))) set(t, "noen");
    if (w === "gii" && i > 1 && low(toks[0]) === "gii" && /^hvem$/.test(cur(t))) set(t, "som");
    if ((/^N\.Pl\.Loc/.test(t.tg || "") || !t.tg && pos(t) === "N" && tags(t).includes("Pl+Loc")) && free(t) && [1, 2, 3].some((k) => low(toks[i - k]) === "okta" && !toks.slice(i - k, i).some(stop))) { const k = [1, 2, 3].find((z) => low(toks[i - z]) === "okta"), g0 = toks[i - k + 1], neu = /et$/.test(fst(t.ctx?.f?.["Sg+Def"])); const nm = k > 1 && !!(g0.name || /^N\./.test(g0.tg || "") || pos(g0) === "N" && /^\p{Lu}/u.test(cur(g0))); set(toks[i - k], neu ? "et av" : "en av"); if (nm && !/s$/.test(cur(g0))) set(g0, `${cur(g0)}s`); const d = nm ? fst(t.ctx?.f?.["Pl+Indef"]) : fst(t.ctx?.f?.["Pl+Def"]); if (d) set(t, d); for (let r = i - k + 1; r < i; r++) if (/^i$/.test(cur(toks[r]))) set(toks[r], ""); else if (/^i /.test(cur(toks[r]))) set(toks[r], cur(toks[r]).slice(2)); }
    if (w === "makkár" && pos(n) === "N" && !stop(n) && free(n) && /^PP\.Nom/.test(toks[i + 2]?.tg || "") && /^V\.(Prs|Prt)/.test(toks[i + 3]?.tg || "") && free(toks[i + 3])) { const s = cur(toks[i + 2]), v = cur(toks[i + 3]).replace(new RegExp(`^${s} `), ""), b = fst(n.ctx.f?.["Sg+Indef"]); if (/^\p{Ll}+$/u.test(v)) { if (b && /^N\.Sg/.test(n.tg || "")) set(n, b); set(toks[i + 2], v); set(toks[i + 3], s); } }
    if (/^(leamaš|leamašan|leamaššan)$/.test(w) && /^har\b/.test(cur(t)) && /\bhar$/.test(cur(p))) set(t, "hatt");
    if (w === "unna" && /^lite(n)? /.test(cur(n || {})) && free(n)) { set(t, /^\p{Lu}/u.test(cur(t)) ? "Lite" : "lite"); set(n, cur(n).replace(/^liten? /, "")); }
    if (/^(dát|dat)$/.test(w) && L(n) === "máksit" && p && low(toks[i - 2]) === "galle") { const v = cur(n); set(n, cur(t).toLowerCase()); set(t, v.replace(/\bbetaler\b/, "koster").replace(/\bbetalte\b/, "kostet")); }
    if (w === "go" && low(p) === "geardi" && /^(vuosttaš|vuosttas|nuppi|maŋimuš)$/.test(low(toks[i - 2])) && /^når$/.test(cur(t))) set(t, "");
    if (/^(eai|eaige)$/.test(w) && low(n) === "buohkat" && free(n) && /^(tror|\p{L}+) alle sammen$/iu.test(`${cur(t)} ${cur(n)}`.replace(/ ikke\b/, ""))) { const m = toks[i + 2], vb = cur(t).replace(/\bikke\b/i, "").trim(); set(t, /^\p{Lu}/u.test(cur(t)) ? "Ikke" : "ikke"); set(n, "alle"); if (m && vb) { const r = cur(m).replace(/^ikke ?/, "").trim(); set(m, `${vb.toLowerCase()}${r && r !== vb.toLowerCase() ? ` ${r}` : ""}`); } }
    if (w === "fitnat" && toks.slice(Math.max(0, i - 4), i).some((x) => L(x) === "boahtit") && (!n || stop(t))) set(t, "på besøk");
    if (w === "skuvllas" && toks.slice(Math.max(0, i - 3), i).some((x) => L(x) === "vázzit")) set(t, "på skole");
    if (L(t) === "bivdit" && pos(t) === "V" && toks.some((x, q) => Math.abs(q - i) < 4 && /^(guolli|luossa|dápmot|rávdu|čuovža)$/.test(L(x)))) set(t, cur(t).replace(/\bbad\b/, "fisket").replace(/\bber\b/, "fisker").replace(/\bbe\b/, "fiske").replace(/\bbedt\b/, "fisket"));
    if (L(t) === "rievdat" && pos(t) === "V" && !toks.some((x) => /^N.*Ill$/.test(x.tg || ""))) set(t, cur(t).replace(/\bdriver\b/, "endrer seg").replace(/\bdrev\b/, "endret seg").replace(/\bdrevet\b/, "endret seg"));
    if (L(t) === "máksit" && !toks.some((x) => /^PP\.Nom/.test(x.tg || "") || x.ctx?.human && /Nom$/.test(x.tg || "")) && toks.some((x) => /^(galle|ollu|ruvdno|ruvnnu|euro|euros)$/.test(low(x)) || /^(ruvdno|euro)$/.test(L(x)))) set(t, cur(t).replace(/\bbetaler\b/, "koster").replace(/\bbetalte\b/, "kostet").replace(/\bbetale\b/, "koste"));
    // Matkalla, lomalla, kurssilla: på vei / på ferie / på kurs; oahpahit + ihminen = lærer gutten å
    if (/^(mátkkis|luomus|kurssas|čoahkkimis|skuvllas|bargguin)$/.test(w) && free(t) && pos(p) !== "A" && !/^(PP|PD|PI|M|A)\./.test(p?.tg || "")) { const lt = /^L\./.test(p?.tg || ""), me = toks.some((x, q) => q < i && (/^PP\.Nom/.test(x.tg || "") || x.ctx?.human || x.name));
      if (w === "mátkkis" && lt) set(t, /Ill/.test(n?.tg || "") || n?.name || (n?.ctx?.tags || []).some((x) => /Ill/.test(x)) ? "på vei" : "på reise"); else if (w === "luomus" && lt && me) set(t, "på ferie"); else if (w === "kurssas" && lt) set(t, "på kurs"); else if (w === "čoahkkimis" && lt) set(t, "i møte"); else if (w === "skuvllas" && lt) set(t, "på skolen"); }
    if (hum && /^N\..*Loc/.test(t.tg || "") && /^i /.test(cur(t)) && n?.tg === "V.Inf" && p?.ctx?.lemma === "oahpahit" && free(t)) set(t, cur(t).slice(2));
    // vejolašvuođa oahppat = mulighet til å lære; loahpas = i slutten av; ovdal bearjadaga = før fredag; bokte = via; gávdnamis = å finne
    if (t.tg === "V.Inf" && /^(vejolašvuo(hta|đa)|vejolašvuođaid|lobi|lohpi|miella|vuoigatvuođa|vuoigatvuohta)$/.test(low(p)) && free(t)) { const l0 = low(p), iv = `${/^(lohpi|lobi|miella)$/.test(l0) ? "" : "til "}å ${cur(t).replace(/^å /, "")}`; if (free(p)) { set(p, `${cur(p)} ${iv}`); set(t, ""); t.swapPrev = false; } }
    if (w === "loahpas" && p && free(p) && pos(p) === "N" && !stop(p) && /mánu$|jagi$|vahku$|geasi$|dálvvi$/.test(low(p))) { set(p, `i slutten av ${cur(p).replace(/^(i|på) /, "")}`); set(t, ""); }
    if (low(p) === "ovdal" && /^på /.test(cur(t)) && pos(t) === "N") set(t, cur(t).slice(3));
    if (w === "bokte" && p && free(p) && pos(p) === "N" && cur(t) && (!/^(A|N|PD|PP|PI|M)\b/.test(toks[i - 2]?.tg || "") || /^N\..*Acc/.test(toks[i - 2].tg) && /^V\./.test(toks[i - 3]?.tg || "")) && pos(toks[i - 2]) !== "CC" && !/^Pl/.test((p.tg || "").slice(2))) { const x = fst(p.ctx?.f?.["Sg+Indef"]) || cur(p).replace(/s$/, ""); set(p, `via ${x}`); set(t, ""); }
    if (w === "gávdnamis" && i > 0 && /^L\./.test(p?.tg || "")) set(t, "å finne");
    if (w === "eatnasat" && free(t)) set(t, i ? "de fleste" : "De fleste");
    // oažžut, oahppat + iežan áhkus = av min egen bestemor
    if (/^iež(an|at|as|amet)$/.test(w) && /selv$/.test(cur(t)) && pos(n) === "N" && !stop(t) && /Loc/.test(n.tg || "") && n.ctx?.human && free(n) && toks.slice(0, i).some((x) => /^(oahppat|gullat|oažžut|jearrat|oastit|luoikat)$/.test(x.ctx?.lemma || ""))) { const f = n.ctx.f, neu = /et$/.test(fst(f?.["Sg+Def"])), O = { __proto__: null, iežan: ["min", "mitt"], iežat: ["din", "ditt"], iežas: ["sin", "sitt"], iežamet: ["vår", "vårt"] }[w]; set(t, `av ${O[neu ? 1 : 0]} ${neu ? "eget" : "egen"}`); set(n, fst(f?.["Sg+Indef"]) || cur(n).replace(/^(i|på|fra) /, "")); }
    // diibmu guđa rádjái = til klokka seks
    if (w === "rádjái" && /^til$/.test(cur(t))) { const k = toks.slice(0, i).findLastIndex((x) => /^(diibmu|diimmu)$/.test(low(x))); if (k >= 0 && i - k <= 3 && free(toks[k])) { set(toks[k], `til ${cur(toks[k])}`); set(t, ""); } }
    // begynte å snø det -> begynte det å snø; det kan være vanskelig (ei "man")
    const bm = /^(begynte|begynner) (å \p{L}+) det$/u.exec(cur(t)); if (bm && i > 0) set(t, `${bm[1]} det ${bm[2]}`);
    if (/^man kan$/i.test(cur(t)) && n?.tg === "L.Inf" && toks[i + 2]?.tg === "A.Sg.Nom" && free(t)) { set(t, cur(t).replace(/^m/, "d").replace(/^M/, "D").replace(/an /, "et ")); const A = toks[i + 2], N = fst(A.ctx?.f?.Neu); if (N && free(A)) set(A, N); }
    if (/som$/.test(cur(t)) && /^A\.Sg\.Nom/.test(t.tg || "") && cur(t).length > 4 && toks.slice(0, i).some((x) => /^det (er|var|kan)$/i.test(cur(x))) && (!n || pos(n) !== "N")) set(t, `${cur(t)}t`);
    // Infinitiivi adjektiivin tai lohpi-sanan jälkeen: vanskelig å finne
    if (t.tg === "V.Inf" && free(t) && p && !stop(p) && /^(A|N)\.Sg\.Nom$/.test(p.tg || "") && /^\p{Ll}+$/u.test(cur(t)) && toks.slice(0, i).some((x) => /^L\./.test(x.tg || ""))) set(t, `å ${cur(t)}`);
    // Rinnastettu predikatiivi samaan sukuun: mørkt og kaldt
    if (t.tg === "A.Sg.Nom" && p && low(p) === "ja" && toks[i - 2]?.tg === "A.Sg.Nom" && free(t) && (!n || stop(t) || pos(n) !== "N")) { const q = toks[i - 2], N = fst(q.ctx?.f?.Neu), M = fst(t.ctx?.f?.Neu); if (N && M && cur(q) === N && N !== fst(q.ctx.f.Pos)) set(t, M); }
    // dat áidna geat = de eneste som
    if (/^PD\.Pl\.Nom/.test(t.tg || "") && /^A\.Attr/.test(n?.tg || "") && free(t) && /^(den|det)$/.test(cur(t))) { set(t, "de"); if (/^(den|det) /.test(cur(n))) set(n, cur(n).replace(/^(den|det) /, "")); }
    // dan maid muitalit = det du forteller
    if (low(t) === "maid" && /^også$/i.test(cur(t)) && /^(dan|dat|dien|daid)$/.test(low(p)) && n && pos(n) === "V" && toks.slice(i).some(stop) && toks.slice(i + 1).filter((x) => FINV.test(x.tg || "") || pos(x) === "V").length > 1) set(t, "som");
    // 25.12. toinen erä: sola skinner, så blir det kaldt, utenfor biblioteket, lærte meg, de siste årene, om kvelden, skal skrives
    if (t.ctx?.lemma === "beaivi" && /Nom/.test(t.tg || "") && /^dag(en)?$/i.test(cur(t)) && toks.some((x, q) => Math.abs(q - i) < 4 && /^(báitit|luoitádit|badjánit)$/.test(x.ctx?.lemma || ""))) set(t, /^D/.test(cur(t)) ? "Sola" : "sola");
    if (t.ctx?.lemma === "luoitádit" && toks.slice(0, i).some((x) => x.ctx?.lemma === "beaivi")) set(t, cur(t).replace(/^stiger ned$/, "går ned").replace(/^steg ned$/, "gikk ned"));
    if (t.ctx?.lemma === "šaddat" && FINV.test(t.tg || "") && n && !stop(t) && (n.tg === "A.Ess" || n.tg === "A.Sg.Nom" || pos(n) === "A" && (n.ctx?.tags || []).includes("Ess")) && free(n)) {
      const m = /^(det )?(blir|ble|bli)$/.exec(cur(t)), N = fst(n.ctx?.f?.Neu), k = toks.slice(0, i).findLastIndex((x) => stop(x) || /^(go|jus|ahte|ja|de)$/.test(low(x))), sub = toks.slice(k + 1, i).some((x) => /Nom/.test(x.tg || "")), hum0 = toks.slice(0, k + 1).find((x) => /Nom/.test(x.tg || "") && (x.ctx?.human || /^PP/.test(x.tg)));
      if (m && !sub && /^stuorisin$/.test(low(n)) && hum0 && low(toks[k]) === "go") { const f = typeof nobFem === "function" && nobFem(toks, i) ? "hun" : "han"; set(t, `${/^PP\.Nom\.Sg1/.test(hum0.tg) ? "jeg" : /^PP\.Nom\.Sg2/.test(hum0.tg) ? "du" : /Pl/.test(hum0.tg) ? "de" : f} ${m[2]}`); }
      else if (m && !sub && N && cur(n) === fst(n.ctx?.f?.Pos)) { set(n, N); if (!m[1]) set(t, low(p) === "de" ? `${m[2]} det` : `det ${m[2]}`); }
    }
    if (w === "olggobealde" && p && free(p) && pos(p) === "N" && !stop(p) && /^N\.Sg\.(Gen|Acc)/.test(p.tg || "") && !/^(A|N|PP|PD)\./.test(toks[i - 2]?.tg || "")) { const d = fst(p.ctx?.f?.["Sg+Def"]); if (d) { set(p, `utenfor ${d}`); set(t, ""); } }
    if (/^til (meg|deg|ham|henne|oss|dere|dem)$/.test(cur(t)) && /^(oahpahit|čájehit|addit|fállat|lohpidit)$/.test(p?.ctx?.lemma || "") && n && !stop(t)) set(t, cur(t).slice(4));
    if (w === "jagiid" && /^(maŋimuš|maŋemus|maŋimus)$/.test(low(p)) && free(p)) { set(p, "de siste"); set(t, "årene"); }
    if (w === "eahkediid" && /^kvelde(r|ne)$/.test(cur(t))) set(t, "om kvelden");
    if (t.tg === "V.Inf" && (!n || stop(t)) && low(p) === "galgá" && /^(mo|movt)$/.test(low(toks.slice(0, i).findLast((x) => /^(mo|movt)$/.test(low(x))))) && (/^N\.Sg\.(Acc|Gen)/.test(toks[i - 2]?.tg || "") || (toks[i - 2]?.ctx?.tags || []).includes("Sg+Acc")) && /^\p{L}+[eå]$/u.test(cur(t))) set(t, `${cur(t)}s`);
    if (w === "su" && /^hennes$/.test(cur(t)) && p?.ctx?.lemma === "galledit" && !(n && !stop(t) && /^(N|A)\./.test(n.tg || "") && !/^N\.Sg\.(Gen|Acc)$/.test(n.tg))) set(t, "henne");
    if (/^PR\.Sg\.Loc/.test(t.tg || "") && /^som$/.test(cur(t)) && /^V\.(Prs|Prt)\.Pl3$/.test(n?.tg || "") && !toks.slice(i + 1).some((x) => /Nom/.test(x.tg || ""))) set(t, "der de");
    if (/^(muhtin|muhtun)$/.test(w) && /^en$/i.test(cur(t)) && FINV.test(n?.tg || "")) set(t, i ? "noen" : "Noen");
    if (w === "boares" && /^(áigge|áiggi)$/.test(low(n)) && free(n)) { set(t, i ? "i gamle" : "I gamle"); set(n, "dager"); }
    if (p?.ctx?.lemma === "guldalit" && /^på /.test(cur(t))) set(t, cur(t).replace(/^på /, "til "));
    if (/^(Eai|Eaige)$/.test(t.clean || "") && i === 0 && low(n) === "buohkat") { set(t, "Ikke alle"); set(n, ""); }
    if (t.ctx?.lemma === "vuokta" && /^A\.Attr/.test(p?.tg || "") && free(p) && /hår$/.test(cur(t))) { const N = fst(p.ctx?.f?.Neu); if (N) set(p, N); }
    if (t.tg === "N.Sg.Nom" && /^PR\./.test(n?.tg || "") && i === 0 && !t.name && !stop(t)) { const d = fst(t.ctx?.f?.["Sg+Def"]); if (d) set(t, (d.charAt(0).toUpperCase() + d.slice(1)).replace(/^Jenten$/, "Jenta")); }
    if (/lávv?u/.test(t.ctx?.lemma || "") && /sommertelt/.test(cur(t))) set(t, /Pl/.test(t.tg || "") ? (/Loc/.test(t.tg) ? "i lavvoer" : "lavvoer") : /Loc/.test(t.tg || "") ? "i lavvo" : "lavvo");
    if (t.ctx?.lemma === "guldalit") set(t, cur(t).replace(/ på$/, " til"));
    if (t.ctx?.lemma === "atnit" && low(n) === "ahte") set(t, cur(t).replace(/\bbruker$/, "mener").replace(/\bbrukte$/, "mente"));
    if (t.tg === "V.Inf" && p?.ctx?.lemma === "beassat" && /^(får|fikk|få)$/.test(cur(p))) set(t, cur(t).replace(/^å /, ""));
    if (/^PR\.Sg\.Loc/.test(t.tg || "") && /^som$/.test(cur(t)) && /^V\./.test(n?.tg || "") && /^(vi|jeg|du|dere) /.test(cur(n))) set(t, "der");
    if (w === "gávccis" || /^(ovttas|guovttis|golmmas|njealjis|viđas|guđas|čiežas|ovccis|logis)$/.test(w)) if (low(p) === "diibmu" && free(p) && /personer$/.test(cur(t))) { const K = { __proto__: null, ovttas: "ett", guovttis: "to", golmmas: "tre", njealjis: "fire", "viđas": "fem", "guđas": "seks", "čiežas": "sju", "gávccis": "åtte", ovccis: "ni", logis: "ti" }[w]; set(p, "fra klokka"); set(t, K); }
    if (/^(hverdager|søndager|lørdager|mandager|tirsdager|onsdager|torsdager|fredager)$/.test(cur(t)) && i && !/^(på|om)\b/.test(cur(p)) && /beaivvii|beivviid|dagaid|árggaid/.test(w)) set(t, `på ${cur(t)}`);
    if (w === "ahte" && i > 1 && /^(ii|lea|lei|galgá|sáhttá|áigu|háliida|ferte)$/.test(low(n)) && low(toks[0]) === "son" && !toks.slice(i + 1).some((x, q) => /Nom/.test(x.tg || "") && !toks.slice(i + 1, i + 1 + q).some(stop)) && !toks.slice(1, i).some((x) => /Nom/.test(x.tg || "")) && /^at$/.test(cur(t))) set(t, typeof nobFem === "function" && nobFem(toks, i) ? "at hun" : "at han");
    if (w === "buohccin" && /^som syk$/.test(cur(t))) set(t, "syk");
    if (/^(vahku|jagi|mánu|diimmu|beaivvi)$/.test(w) && pos(p) !== "A" && /^(to|tre|fire|fem|seks|sju|åtte|ni|ti|\d+)$/.test(cur(p)) && toks.slice(0, i - 1).some((x) => /^L\./.test(x.tg || "")) && toks[i - 2] && /^(syk|ute|borte|her|der|hjemme)$/.test(cur(toks[i - 2]))) set(p, `i ${cur(p)}`);
    if (/^riŋge$/.test(w) && /^(munnje|midjiide)$/.test(low(n)) && /ringer$/.test(cur(t)) && toks.slice(0, i).some((x) => /^(jus|jos)$/.test(low(x)))) { set(t, cur(t).replace(/ringer$/, "ring")); set(n, low(n) === "munnje" ? "meg" : "oss"); }
    if (w === "eará" && /^N\.Sg\.(Ill|Loc)/.test(n?.tg || "") && /^(til|i|på|fra) annet$/.test(cur(t))) set(t, cur(t).replace(" annet", " et annet"));
    if (w === "seamma" && /^samme$/.test(cur(t)) && /^Adv/.test(n?.tg || "")) set(t, "like");
    if (t.tg === "V.Inf" && /^å /.test(cur(t)) && toks.slice(Math.max(0, i - 3), i).some((x) => x.ctx?.lemma === "beassat")) set(t, cur(t).slice(2));
    if (w === "seavdnjat" && /^mørk$/.test(cur(t)) && toks.slice(0, i).some((x) => /\bdet\b/.test(cur(x))) && pos(n) !== "N") set(t, "mørkt");
    if (/^arbeidd$/.test(cur(t))) set(t, "arbeidet");
    if (t.ctx?.lemma === "bivdit" && /^bedt$/.test(cur(t)) && toks.some((x) => x.ctx?.lemma === "guolástit")) set(t, "jaktet");
    if (t.tg === "V.PrfPrc" && /^har fisket$/.test(cur(t)) && low(p) === "ja") set(t, "fisket");
    if (/^N\.Sg\.Loc/.test(t.tg || "") && t.ctx?.lemma === "guovlu" && /^(PD|A)\./.test(p?.tg || "") && /^fra /.test(cur(p))) set(p, cur(p).replace(/^fra /, "i "));
    // 25.12. kolmas erä: delta på kurset, for et par år siden, mange eventyr, kortere arbeidsdager, så kaldt, bilen startet ikke
    if (/ i$/.test(cur(t)) && /^(på|til|i) /.test(cur(n)) && t.ctx?.lemma === "oassálastit") { set(t, cur(t).slice(0, -2)); if (!/^i (går|dag|morgen|kveld|natt|fjor|år|sommer|vinter|høst|vår|helg)/.test(cur(n))) set(n, cur(n).replace(/^(til|i) /, "på ")); }
    if (w === "áigi" && /^(jagi|vahku|mánu|diimmu)$/.test(low(p)) && /siden$/.test(cur(t)) && /^(moadde|máŋga)$/.test(low(toks[i - 2]))) { set(toks[i - 2], low(toks[i - 2]) === "moadde" ? "for et par" : "for mange"); set(p, { __proto__: null, jagi: "år", vahku: "uker", "mánu": "måneder", diimmu: "timer" }[low(p)]); set(t, "siden"); }
    if (/^N\.Pl\.Acc/.test(t.tg || "") && /enes$/.test(cur(t))) { const f = fst(t.ctx?.f?.["Pl+Indef"]); if (f) set(t, f); }
    if (/(eabbo|ebbo)$/.test(w) && /^A/.test(t.tg || "A") && pos(t) === "A" && !/(re|r)$/.test(cur(t)) && !/^mer /.test(cur(t))) { const f = fst(t.ctx?.f?.Comp); if (f) set(t, f); else if (/^(kort|lang|stor|ung)e?$/.test(cur(t))) set(t, { __proto__: null, kort: "kortere", lang: "lengre", stor: "større", ung: "yngre" }[cur(t).replace(/e$/, "")]); }
    if (w === "buolaš" && /^kulde$/.test(cur(t)) && /^(nu|hui|menddo)$/.test(low(p))) { set(t, "kaldt"); if (low(p) === "nu") set(p, "så"); if (/^PD/.test(toks[0]?.tg || "")) set(toks[0], "Det"); }
    if (w === "johtui" && toks.slice(0, i).some((x) => /^(vuolgit)$/.test(x.ctx?.lemma || ""))) set(t, "i gang");
    if (/^til (meg|deg|ham|henne|oss|dere|dem)$/.test(cur(t)) && toks.slice(Math.max(0, i - 2), i).some((x) => /^muitalit$/.test(x.ctx?.lemma || "")) && n && !stop(t) && !toks.slice(Math.max(0, i - 2), i).some((x) => /^N/.test(x.tg || ""))) set(t, cur(t).slice(4));
    if (t.ctx?.lemma === "náitalit" && t.tg === "V.PrfPrc" && /^L\./.test(p?.tg || "")) set(t, "gift");
    if (w === "iežaset" && /selv$/.test(cur(t)) && /^N\..*Loc/.test(n?.tg || "") && n.ctx?.human && free(n) && /^(fra|av) /.test(cur(n)) && !stop(t)) { set(n, `${cur(n)} sin`); set(t, ""); }
    if (/^N\.Sg\.Gen/.test(t.tg || "") && i === 0 && !t.name && /^N\.(Sg|Pl)\.Nom/.test(n?.tg || "") && !stop(t) && /^\p{Lu}\p{Ll}+$/u.test(cur(t)) && !/s$/.test(cur(t)) && /^(ulbmil|bargu|doaibma|áigumuš|jođiheaddji|bargit|stivra|hoavda|namma)$/.test(low(n))) { const d = fst(t.ctx?.f?.["Sg+Def"]); if (d) set(t, `${d.charAt(0).toUpperCase()}${d.slice(1)}s`); }
    if (/^(gosa|gos|manne|mo|movt)$/.test(w) && i > 1 && /^(lea|lei)$/.test(low(n)) && toks[i + 2]?.tg === "V.PrfPrc" && low(toks[0]) === "son" && !toks.slice(i + 1).some((x) => /Nom/.test(x.tg || "")) && !toks.slice(1, i).some((x) => /Nom/.test(x.tg || "")) && free(t) && cur(t)) set(t, `${cur(t)} ${typeof nobFem === "function" && nobFem(toks, i) ? "hun" : "han"}`);
    if (/^N\.Sg\.Loc/.test(t.tg || "") && /^i /.test(cur(t)) && low(p) === "oassi" && pos(p) === "N") set(t, `av ${cur(t).slice(2)}`);
    if (/^PP\.Gen/.test(p?.tg || "") && low(toks[i - 2]) === "oassi" && /^i /.test(cur(t))) set(t, `av ${cur(t).slice(2)}`);
    if (/^i /.test(cur(p)) && low(toks[i - 2]) === "oassi" && /^PP\.Gen/.test(p?.tg || "")) set(p, `av ${cur(p).slice(2)}`);
    // skal dra og plukke; flink til å spille; kommer dit for å se
    if (t.tg === "V.Inf" && /^å /.test(cur(t)) && free(t)) {
      if (/^(ja|dahje)$/.test(low(p)) && toks.slice(0, i - 1).some((x, q) => x.tg === "V.Inf" && !toks.slice(q, i - 1).some(stop))) set(t, cur(t).slice(2));
      else if (/^čeah?p(pi|es|pit)$/.test(low(p))) set(t, `til ${cur(t)}`);
      else if (!stop(p) && toks.slice(Math.max(0, i - 4), i).some((x, q, a) => /^(boahtit|mannat|vuolgit|vuodjit|johtit)$/.test(x.ctx?.lemma || "") && FINV.test(x.tg || "") && !a.slice(q).some(stop)) && !/^(ja|dahje)$/.test(low(p))) set(t, `for ${cur(t)}`); }
    if (/^N\.Sg\.Loc/.test(t.tg || "") && /mánnu$/.test(t.ctx?.lemma || "") && /^fra /.test(cur(t)) && !toks.slice(i + 1, i + 5).some((x) => /mánnui$|^rádjái$/.test(low(x)))) set(t, `i ${cur(t).slice(4).replace(/en$/, "")}`);
    if (w === "gáttis" && p && free(p) && !stop(p) && /^N\.Sg\.(Gen|Acc)/.test(p.tg || "")) { const d = fst(p.ctx?.f?.["Sg+Def"]); if (d) { set(p, `ved ${d}`); set(t, ""); } }
    if (/uvvan$/.test(w) && /ødelegges$/.test(cur(t))) set(t, "ødelagt");
    if (w === "somá" && /^morsom$/.test(cur(t)) && toks.slice(0, i).some((x) => low(x) === "leamaš") && pos(n) !== "N") { set(t, "morsomt"); const h = toks.slice(0, i).find((x) => /\bhatt$/.test(cur(x))); if (h && free(h)) set(h, `${cur(h)} det`); }
    if (/^dat$/.test(w) && low(n) === "mii" && /^den$/i.test(cur(t)) && /^V\..*Sg3/.test(toks[i + 2]?.tg || "")) set(t, i ? "det" : "Det");
    if (w === "mielas" && i === 1 && /^N\.Sg\.Nom/.test(n?.tg || "") && /^L\..*Sg3/.test(toks[i + 2]?.tg || "") && /^(er|var)$/.test(cur(toks[i + 2])) && free(n) && free(toks[i + 2])) { set(n, `${cur(toks[i + 2])} ${cur(n)}`); set(toks[i + 2], ""); }
    if (/^(mu|du|min|din|su|sin)$/.test(w) && (!n || stop(t)) && p?.ctx?.lemma === "leat" && !/^V/.test(toks[0]?.tg || "")) { const pl = /Pl3/.test(p.tg || "") || /^N\.Pl\.Nom/.test(toks[0]?.tg || ""); set(t, { __proto__: null, mu: pl ? "mine" : "min", du: pl ? "dine" : "din", min: pl ? "våre" : "vår", din: "deres", su: typeof nobFem === "function" && nobFem(toks, i) ? "hennes" : "hans", sin: "deres" }[w]); }
    if (/čuodjat|čuojahit/.test(t.ctx?.lemma || "") && /^(lydde|lyder)$/.test(cur(t)) && toks.some((x) => /telefov?dna|telefon/.test(x.ctx?.lemma || low(x)))) set(t, cur(t) === "lydde" ? "ringte" : "ringer");
    if (w === "dassái" && /^(jagi|vahku|mánu|diimmu|beaivvi)$/.test(low(p)) && /^(til|dit)/.test(cur(t)) && toks[i - 2] && free(toks[i - 2])) { set(toks[i - 2], `for ${cur(toks[i - 2])}`); set(t, "siden"); }
    if (/^(arvá|arvvii)$/.test(w) && /^våge/.test(cur(t))) { const s0 = (() => { let k = i; while (k > 0 && !stop(toks[k - 1]) && !/^(CS|CC)/.test(toks[k - 1].tg || pos(toks[k - 1]) || "")) k--; return k; })(); if (!toks.slice(s0, i).some((x) => /Nom/.test(x.tg || "")) && !/Nom/.test(n?.tg || "") && n?.tg !== "V.Inf") set(t, `${w === "arvá" ? "det regner" : "det regnet"}`); }
    if (w === "vai" && /^for at$/.test(cur(t)) && /^å /.test(cur(n || {}))) set(t, "for");
    if (w === "áigi" && /(^| )tid$/.test(cur(t)) && /^(mus|dus|sus|mis|dis|sis)$/.test(low(toks[0])) && /^å /.test(cur(n || {})) && !stop(t)) set(n, `til ${cur(n)}`);
    if (w === "šat" && /^mer$/.test(cur(t)) && toks.length > 3 && !toks.slice(0, i).some((x) => /^(gille|gillen)$/.test(low(x)) || /^(hállat|hupmat|dadjat|bargat|borrat|juhkat)$/.test(x.ctx?.lemma || ""))) set(t, "lenger");
    if (/^(boahtte|boahttevaš)$/.test(w) && /^kommende$/.test(cur(t)) && /^(jagi|vahku|mánu|geasi|dálvvi)$/.test(low(n))) { set(t, "neste"); if (free(n) && n.ctx?.f?.["Sg+Indef"]) set(n, fst(n.ctx.f["Sg+Indef"])); }
    // hukset ođđa skuvlla boahtte jagi: objekti, ei genetiivi (en ny skole)
    if (!t.tg && pos(t) === "N" && tags(t).includes("Sg+Acc") && /s$/.test(cur(t)) && /^A\.Attr/.test(p?.tg || "") && !stop(p) && /^V\./.test(toks[i - 2]?.tg || "") && (!n || stop(t) || /^(boahtte|mannan|diibmá|dán|ihttin|odne)$/.test(low(n)))) { const f = fst(t.ctx?.f?.["Sg+Indef"]), gg = /t$/.test(fst(t.ctx?.f?.["Sg+Def"]) || "") ? "et" : "en"; if (f) { set(t, f); if (free(p) && !/^(en|et|ei) /.test(cur(p))) { const nt = gg === "et" && fst(p.ctx?.f?.Neu); set(p, `${gg} ${nt || cur(p)}`); } } }
    { const m0 = /^(er|var) det$|^det (er|var)$/.exec(cur(t)), a0 = m0 && toks.findIndex((x, k) => k > i + 1 && k < i + 5 && /^A\.Sg\.Nom/.test(x.tg || "")); if (m0 && a0 > 0 && /^N\.Sg\.Nom/.test(n?.tg || "") && !stop(n) && free(n) && !/^(den|det) |(en|et|a)$/.test(cur(n).replace(/^(en|et|ei) /, "")) && !/^N/.test(toks[a0 + 1]?.tg || "") && !toks.slice(i + 2, a0).some((x) => stop(x) || /^(N|CC|CS|V|L)/.test(x.tg || "")) && !toks.slice(0, i).some((x) => /Loc/.test(x.tg || ""))) { const d = fst(n.ctx?.f?.["Sg+Def"]); if (d) { set(t, m0[1] || m0[2]); set(n, d); } } }
    // orron Romssas = bodd i Tromsø; bosui mearas = fra havet; ollu turisttaid; gii lei cuvken = hvem som hadde
    if (/^(orron|orru|orui|orrut|orostan)$/.test(w) && /^(vært|været|er|var|være)$/.test(cur(t)) && n && (/^N\.Sg\.Loc/.test(n.tg || "") || tags(n).includes("Sg+Loc")) && (n.name || /^\p{Lu}/u.test(n.clean || ""))) { set(t, { __proto__: null, vært: "bodd", "været": "bodd", er: "bor", var: "bodde", være: "bo" }[cur(t)]); if (/^fra /.test(cur(n))) set(n, `i ${cur(n).slice(4)}`); }
    if (t.ctx?.lemma === "bossut" && /^V\./.test(t.tg || "") && /^(mearas|davvin|nuorttas|oarjin|duoddaris)$/.test(low(n)) && /^[ip]å? /.test(cur(n || {}))) set(n, cur(n).replace(/^(i|på) /, "fra "));
    if (/^(ollu|olu)$/.test(w) && /^mye$/.test(cur(t)) && pos(n) === "N" && (tags(n).length && tags(n).every((x) => /^Pl/.test(x)))) { set(t, "mange"); const f = fst(n.ctx?.f?.["Pl+Indef"]); if (f && free(n)) set(n, f); }
    if (w === "gii" && i > 0 && /^hvem$/.test(cur(t)) && /^(jearai|jerre|jearan|jearrá|jearrat|diehtá|dieđán|dieđe|diehtit|muitá)$/.test(low(p)) && /^[VL]\.(Prs|Prt)\.Sg3/.test(n?.tg || "")) set(t, "hvem som");
    if (/^for å lånt? av noen$|^låner? av noen$|^lånte av noen$|^lånt av noen$/.test(cur(t)) && /Ill$/.test(tags(n)[0] || n?.tg || "") && !stop(t)) set(t, cur(t).replace(/ av noen$/, ""));
    if (w === "luhtte" && /^hos$/.test(cur(t)) && toks.some((x) => /^(mannat|boahtit|vuolgit)$/.test(x.ctx?.lemma || ""))) set(t, typeof senLuhtte === "function" && senLuhtte(toks, i, (x) => x?.ctx?.lemma || "", (x) => String(x?.clean || "").toLowerCase()) === "from" ? "fra" : "til");
    if (w === "odne" && /^i dag$/.test(cur(t)) && /^(eahkes|eahkedis)$/.test(low(n))) { set(t, "i kveld"); set(n, ""); }
    if (/^noensinne$/.test(cur(t)) && /^(jeg|du|han|hun|vi|dere|de) har$/.test(cur(p || {})) && n?.tg === "V.PrfPrc") { set(p, cur(p).slice(0, -4)); set(t, "noensinne har"); }
    if (/^den mer$/.test(cur(t)) || /^den$/.test(cur(t)) && /^mer$/.test(cur(n || {})) && /^eambbo$/.test(low(n))) set(t, cur(t) === "den" ? "" : "mer");
    if (w === "nuorran" && t.ctx?.lemma !== "nuorran" && /skjemt|ung|bli/.test(cur(t))) { set(t, "som ung"); if (/^hadde$/.test(cur(p || {}))) set(p, "var"); if (pos(n) === "A" && /^god$/.test(cur(n))) set(n, "en god"); const z = toks[i + 2]; if (z && pos(z) === "N" && stop(z) && free(z) && !stop(n)) { set(z, `${cur(z)} som ung`); set(t, ""); } }
    if (/^(skuvllas|bargosajis|čoahkkimis)$/.test(w) && /^i (skolen|arbeidsplassen|møtet)$/.test(cur(t))) set(t, cur(t).replace(/^i/, "på"));
    if (/^sápmelaččaid$/.test(w) && /^samer$/.test(cur(t)) && /^N\.Sg\.Nom/.test(n?.tg || "") && !stop(t)) set(t, "samenes");
    if (/^čuohtejagiid$/.test(w) && /^århundrer$/.test(cur(t))) set(t, "i århundrer");
    if (t.tg === "V.Inf" && /^å \p{Ll}+$/u.test(cur(t)) && /^(boađe|mana|vuolgge)$/.test(low(p)) && !stop(p)) { const im = (t.opts || []).find((x) => /^\p{Ll}+!$/u.test(x)), b = cur(t).slice(2); set(t, `og ${im ? im.slice(0, -1) : /[^aeiouyæøå]e$/.test(b) ? b.slice(0, -1).replace(/([lmnst])\1$/, "$1$1").replace(/mm$/, "m") : b}`); }
    if (/^når$/i.test(cur(t)) && (w === "go" && low(p) === "dalle" || w === "dalle" && low(n) === "go") && toks.slice(i + 1, i + 4).some((x) => /^[VL]\.Prt/.test(x.tg || "")) && !toks.slice(i + 1, i + 4).some((x) => /Prs/.test(x.tg || ""))) toks.nobDa = true;
    // de (så) + tekijä + verbi = så + verbi + tekijä; de ii lean mis telefovdna = så hadde vi ikke telefon
    if (w === "de" && /^så$/.test(cur(t)) && /^N\.(Sg|Pl)\.Nom/.test(n?.tg || "") && !stop(n) && free(n) && /^[VL]\.(Prs|Prt)\./.test(toks[i + 2]?.tg || "") && free(toks[i + 2]) && !toks[i + 2].swapPrev) { const v = toks[i + 2], m = /^(\p{Ll}+)( .*)?$/u.exec(cur(v)); if (m && !/^(jeg|du|han|hun|vi|dere|de|det|den|å)$/.test(m[1])) { const d = /^(elever|barn|folk)$/.test(cur(n)) ? { __proto__: null, elever: "elevene", barn: "barna", folk: "folk" }[cur(n)] : cur(n); set(n, `${m[1]} ${d}`); set(v, (m[2] || "").trim()); } }
    if (/^(mus|dus|sus|mis|dis|sis)$/.test(w) && /^hos /.test(cur(t)) && /^N\.Sg\.Nom/.test(n?.tg || "") && toks.slice(Math.max(0, i - 3), i).some((x) => low(x) === "ii")) {
      const a0 = toks.findIndex((x, k) => k >= i - 3 && k < i && low(x) === "ii"), S = { __proto__: null, mus: "jeg", dus: "du", sus: "han", mis: "vi", dis: "dere", sis: "de" }[w], past = toks.slice(a0, i).some((x) => /^(lean|leamaš)$/.test(low(x)));
      if (a0 >= 0) { for (let k = a0; k < i; k++) { set(toks[k], ""); toks[k].swapPrev = false; } set(toks[a0], a0 && /^(så|da)$/.test(cur(toks[a0 - 1])) ? `${past ? "hadde" : "har"} ${S} ikke` : `${S} ${past ? "hadde" : "har"} ikke`); set(t, ""); if (free(n) && /^(en|et|ei) /.test(cur(n))) set(n, cur(n).replace(/^(en|et|ei) /, "")); }
    }
    if (/^bávččagaht/.test(w) && n) { const B = { __proto__: null, gieđas: ["kätensä", "hånden", "hand"], juolggis: ["jalkansa", "foten", "foot"], juolggi: ["jalkansa", "foten", "foot"], oaivvis: ["päänsä", "hodet", "head"], "čielggis": ["selkänsä", "ryggen", "back"], suorpmas: ["sormensa", "fingeren", "finger"], "čippis": ["polvensa", "kneet", "knee"] }[low(n)]; if (B && /^(volde smerte|slo seg|voldte|gjorde vondt)/.test(cur(t)) && free(n)) { set(t, "skadet"); set(n, B[1]); } }
    if (/^stálu|^stállu/.test(w) && /samisk eventyrfigur/.test(cur(t))) set(t, /in$/.test(w) && toks.slice(0, i).some((x) => x.ctx?.lemma === "baldit") ? "med stallo" : /Nom/.test(t.tg || "") ? "stalloen" : "stallo");
    if (/^mánáid$/.test(w) && /^barn$/.test(cur(t)) && p?.ctx?.lemma === "baldit") set(t, "barna");
    if (t.ctx?.lemma === "bassat" && /^vask/.test(cur(t)) && toks.some((x) => /^(dola|guoli|guolli|biergu|bierggu|márffi|láibbi|ruitui|uvnnas)$/.test(low(x)))) set(t, { __proto__: null, vasker: "steker", vasket: "stekte", vaske: "steke", "å vaske": "å steke" }[cur(t)] || cur(t));
    if (/^A\.Attr/.test(t.tg || "") && /^A\.Attr/.test(n?.tg || "") && pos(toks[i + 2]) === "N" && /t$/.test(cur(n)) && !/t$/.test(cur(t)) && /^(lang|stor|fin|ny|gammel|varm|kald|god)$/.test(cur(t))) { const f = fst(t.ctx?.f?.Neu); if (f) set(t, f); }
    if (/^orru/.test(w) && t.ctx?.lemma === "orrut" && /^(er|var)$/.test(cur(t)) && /^(gos|dáppe|doppe|dás|das)$/.test(low(toks[i - 2])) && /^PP\.Nom/.test(p?.tg || "")) { set(t, cur(t) === "er" ? "bor" : "bodde"); if (/^L\.(Prs|Prt)/.test(n?.tg || "") && !cur(n)) set(n, /Prt/.test(n.tg) ? "var" : "er"); if (i === 3 && /^N\.Sg\.Nom/.test(toks[0].tg || "")) { const d = fst(toks[0].ctx?.f?.["Sg+Def"]); if (d) set(toks[0], d.charAt(0).toUpperCase() + d.slice(1)); } }
    if (/^(ruhta|ruđat)$/.test(w) && /penger$/.test(cur(t)) && /^å /.test(cur(n || {})) && !stop(t)) set(n, `til ${cur(n)}`);
    if (w === "geargan" && /^(blitt ferdig|blitt ferdige)$/.test(cur(t)) && /^L\.Prs/.test(p?.tg || "") && free(p)) { const S = { __proto__: null, Pl1: "vi er", Pl2: "dere er", Pl3: "de er", Sg1: "jeg er", Sg2: "du er" }[/(Sg|Pl)[123]$/.exec(p.tg)?.[0]], has = /^(PP|N)\..*Nom/.test(toks[i - 2]?.tg || ""); if (S) { set(p, has ? "er" : S); set(t, /Pl/.test(p.tg) ? "ferdige" : "ferdig"); } }
    if (w === "gaskaija" && /^(áigge|áigái)$/.test(low(n)) && !stop(t)) { set(t, "ved midnatt"); set(n, ""); if (/^under$/.test(cur(p || {}))) set(p, ""); }
    if (w === "seavdnjadis" && /^mørk$/.test(cur(t))) set(t, toks.slice(0, i).some((x) => x.ctx?.lemma === "ballat") ? "mørket" : "i mørket");
    if (/^(soađi)$/.test(w) && /^krig$/.test(cur(t)) && /^før$/.test(cur(p || {}))) set(t, "krigen");
    // oktage ii boahtán = ingen kom; buohkat eai máhte = ikke alle kan
    if (/^(oktage|giige)$/.test(w) && low(n) === "ii" && /^(en eneste|noen|ingen)$/i.test(cur(t))) { set(t, i ? "ingen" : "Ingen"); set(n, ""); n.swapPrev = false; }
    if (w === "buohkat" && low(n) === "eai" && /^alle( sammen)?$/i.test(cur(t))) { set(t, i ? "ikke alle" : "Ikke alle"); set(n, ""); n.swapPrev = false; }
    if (t.ctx?.lemma === "riŋget" || /^(it|in|ii|eat|eai|ehpet)$/.test(w)) { if (/\bringet\b/.test(cur(t))) set(t, cur(t).replace(/\bringet\b/, "ringte")); }
    if (/^til (meg|deg|ham|henne|ham\/henne|oss|dere|dem)$/.test(cur(t)) && toks.slice(Math.max(0, i - 3), i).some((x) => x.ctx?.lemma === "riŋget")) set(t, cur(t).slice(4));
    if (w === "eadnái" && /^til (moren|mor)$/.test(cur(t)) && toks.slice(0, i).some((x) => x.ctx?.lemma === "riŋget")) set(t, "til mor");
    if (/^oaččo$/.test(w) && /^får han\/hun$/.test(cur(t)) && !toks.slice(0, i).some((x) => /Nom/.test(x.tg || ""))) set(t, "får man");
    if (w === "vel" && /^(enda|ennå)$/.test(cur(t)) && toks.slice(0, i).some((x) => /^(in|it|ii|eat|eai|ehpet)$/.test(low(x))) && n?.tg === "V.PrfPrc" && !stop(t) && free(n) && (stop(n) || !toks[i + 2])) { set(n, `${cur(n)} ennå`); set(t, ""); }
    if (w === "jikŋii" && /^til isen$/.test(cur(t))) set(t, "på isen");
    // Leago/iigo dus (leat) nealgi = er du (ikke) sulten
    if (/^(mus|dus|sus|mis|dis|sis)$/.test(w) && toks.slice(i + 1, i + 4).some((x) => /^(nealgi|goiku)$/.test(low(x)))) {
      const z = toks.findIndex((x, k) => k > i && /^(nealgi|goiku)$/.test(low(x))), S = { __proto__: null, mus: "jeg", dus: "du", sus: "han", mis: "vi", dis: "dere", sis: "de" }[w], adj = low(toks[z]) === "nealgi" ? "sulten" : "tørst";
      const ng = toks.slice(Math.max(0, i - 1), z).find((x) => /^(ii|iigo|lean)$/.test(low(x)) && low(x) !== "lean"), q = /go$/.test(low(toks[0])), past = toks.slice(0, z).some((x) => /^(lei|leigo|lean)$/.test(low(x)));
      const A = adj === "sulten" ? (/^(mis|dis|sis)$/.test(w) ? "sultne" : "sulten") : (/^(mis|dis|sis)$/.test(w) ? "tørste" : "tørst");
      if (!toks.slice(0, z).some(stop) && i <= 1) { for (let k = 0; k <= z; k++) { set(toks[k], ""); toks[k].swapPrev = false; } const V = past ? "var" : "er"; set(toks[0], q ? `${V.charAt(0).toUpperCase()}${V.slice(1)} ${S}${ng ? " ikke" : ""} ${A}` : `${S.charAt(0).toUpperCase()}${S.slice(1)} ${V}${ng ? " ikke" : ""} ${A}`); }
    }
    { const SEA = /^(geassit|čakčat|giđđat|dálvit)$/.test(w) && !stop(p || {}) && toks.some((x, k) => k !== i && /^[VL]\.(Prs|Prt)/.test(x.tg || "")) && !/^V\.(Prs|Prt)/.test(t.tg || "") && !(p && /^(galgat|sáhttit|háliidit|dáhttut|ferte|fertet|máhttit|álgit|viggat|oažžut|bivdit|geahččalit)$/.test(p.ctx?.lemma || "")) && !/^N\.(Sg|Pl)\.(Acc|Gen)/.test(n?.tg || "");
      if (SEA && /trekk|dra|somre|^å /.test(cur(t))) set(t, { __proto__: null, geassit: "om sommeren", čakčat: "om høsten", giđđat: "om våren", dálvit: "om vinteren" }[w]); }
    // Mun livččen boahtán jus mus livččii lean áigi = Jeg ville ha kommet hvis jeg hadde hatt tid
    if (/^L\.C\./.test(t.tg || "") && /^(har|er|hadde|var)$/.test(cur(t)) && free(t)) {
      const z = toks.slice(i + 1, i + 5).find((x) => /^[VL]\.PrfPrc/.test(x.tg || "")), cl = (() => { let k = i; while (k > 0 && !stop(toks[k - 1]) && !/^CS/.test(toks[k].tg || "")) k--; return low(toks[k]); })();
      if (z) { const jus = /^(jus|jos)$/.test(cl); set(t, jus ? "hadde" : "ville ha"); if (low(z) === "lean" && /^(har|vært|er|)$/.test(cur(z))) set(z, toks.slice(0, i).some((x, k) => k > i - 3 && /^(mus|dus|sus|mis|dis|sis)$/.test(low(x))) ? "hatt" : "vært"); }
    }
    if (/^goas$/.test(low(toks[0])) && w === "gos" && i > 2 && /^PP\.Nom/.test(n?.tg || "") && /^L\./.test(toks[i + 2]?.tg || "") && cur(toks[i + 2]) && free(n) && !/ /.test(cur(n)) && !n.swapPrev) { const a = cur(n), b = cur(toks[i + 2]); if (/^(har|er|var|hadde)$/.test(b)) { set(n, b); set(toks[i + 2], a); } }
    if (/^(maŋŋil|maŋŋel)$/.test(w) && low(n) === "go" && /^L\.(Prs|Prt)\.Sg3/.test(toks[i + 2]?.tg || "") && /^(har|hadde)$/.test(cur(toks[i + 2]))) { const s0 = toks.slice(0, i).reverse().find((x) => /^PP\.Nom\.Sg3/.test(x.tg || "")); if (s0) set(toks[i + 2], `${cur(s0).toLowerCase()} ${cur(toks[i + 2])}`); }
    if (/^(ohppiide|mánáide|olbmuide)$/.test(w) && /^til /.test(cur(t)) && toks.slice(Math.max(0, i - 2), i).some((x) => x.ctx?.lemma === "muitalit")) set(t, cur(t).slice(4));
    if (w === "gávppi" && /^(butikk|butikken)$/.test(cur(t)) && /^(lea|lei)$/.test(low(n)) && low(p) === "gos") set(t, "butikken");
    if (/^boahtte$/.test(w) && /kommende$/.test(cur(t)) && /^(vahkus|jagis|mánus)$/.test(low(n))) { set(t, "neste"); if (/^i$/.test(cur(p || {}))) set(p, ""); }
    if (/^i kommende$/.test(cur(t)) && w === "boahtte") set(t, "neste");
    if (w === "čuovgat" && /^lys$/.test(cur(t)) && /^L\./.test(p?.tg || "") && !toks.slice(0, i).some((x, k) => k > i - 4 && /^N\.Sg\.Nom/.test(x.tg || ""))) set(t, "lyst");
    if (/!$/.test(cur(t)) && n && !stop(t)) { set(t, cur(t).replace(/!$/, "")); if (cur(n) && !/^\p{Lu}/u.test(n.clean || "")) set(n, cur(n).charAt(0).toLowerCase() + cur(n).slice(1)); }
    if (w === "gitta" && /^fast$/.test(cur(t)) && /^L\./.test(p?.tg || "") && (!n || stop(t) || /^(basiid|odne|ihttin|sotnabeaivvi|lávvordaga|juovllaid|geasi|dálvvi|dál|vuossárgga)$/.test(low(n)))) set(t, "stengt");
    if (/^(áigge|áigái)$/.test(w) && /^basiid$/.test(low(p))) { set(p, "i helligdagene"); set(t, ""); if (/^under$/.test(cur(toks[i - 2] || {}))) set(toks[i - 2], ""); }
    if (w === "oktavuođa" && /^forbindelse$/.test(cur(t)) && p?.ctx?.lemma === "váldit") set(t, "kontakt");
    if (w === "gii" && /^hvem$/.test(cur(t)) && i > 0 && !stop(p) && (/^N\.|^P[PDI]\./.test(p.tg || "") || /^N\./.test(toks[i - 2]?.tg || "")) && !toks.slice(0, i).some((x) => /^(diehtit|jearrat)$/.test(x.ctx?.lemma || ""))) set(t, "som");
    // šattai skuvlii mannat = måtte gå til skolen
    if (/^(šattai|šadden|šaddet|šadde|šaddá|šaddat)$/.test(w)) { const z = toks.slice(i + 1, i + 4).findIndex((x) => x.tg === "V.Inf"); if (z >= 0 && !toks.slice(i, i + 1 + z).some(stop) && /^(ble|blir|bli)$/.test(cur(t)) && /^å /.test(cur(toks[i + 1 + z]))) { const inf = toks[i + 1 + z], v = cur(inf).slice(2); set(t, `${/Prs/.test(t.tg || "") ? "må" : "måtte"} ${v}`); set(inf, ""); } }
    if (w === "guhkás" && low(n) === "eret" && low(toks[i + 2]) === "ruovttus") { set(t, "langt hjemmefra"); set(n, ""); set(toks[i + 2], ""); }
    if (w === "gussiide" && i === 0 && /^til gjestene$/i.test(cur(t)) && /^blir tilbudt$/.test(cur(n || {}))) set(t, "Gjestene");
    if (/^álggahuvvui$/.test(w) && /^(få i gang|iverksette)$/.test(cur(t))) set(t, "ble startet");
    if (w === "dárbu" && low(n) === "eanet" && /^til /.test(cur(toks[i + 2] || {})) && free(toks[i + 2])) { set(t, "behov for"); const I = fst(toks[i + 2].ctx?.f?.["Pl+Indef"]); set(toks[i + 2], I || cur(toks[i + 2]).slice(4)); }
    if (w === "juovllaid" && /^juler$/.test(cur(t))) set(t, "jul");
    if (w === "báikki" && low(n) === "namma" && /^sted/i.test(cur(t))) { set(t, i ? "stedsnavnet" : "Stedsnavnet"); set(n, ""); }
    if (/^(sánis)$/.test(w) && low(n) === "mii" && /^fra ordet$/.test(cur(t))) set(t, "fra et ord");
    if (w === "buorrin" && /gode?$/.test(cur(t)) && /^(mánáid|olbmuid|álbmoga|servodaga|sámiid)$/.test(low(p))) { set(p, `til beste for ${{ __proto__: null, mánáid: "barna", olbmuid: "menneskene", álbmoga: "folket", servodaga: "samfunnet", sámiid: "samene" }[low(p)]}`); set(t, ""); t.swapPrev = false; }
    // Buot mánáin lea riekti oahppat = Alle barn har rett til å lære
    if (/^L\.(Prs|Prt)/.test(t.tg || "") && /^(er|var)$/.test(cur(t)) && /^(riekti|vuoigatvuohta|vejolašvuohta|lohpi)$/.test(low(n)) && /^N\.Pl\.Loc/.test(p?.tg || "")) { set(t, /Prt/.test(t.tg) ? "hadde" : "har"); if (low(toks[i - 2]) === "buot") { set(toks[i - 2], i === 2 ? "Alle" : "alle"); const I = fst(p.ctx?.f?.["Pl+Indef"]); if (I) set(p, I); } }
    if (/^(riekti|vuoigatvuohta)$/.test(w) && /^(rett|rettighet)$/.test(cur(t)) && /^(å|til å) /.test(cur(n || {}))) { set(t, "rett"); if (w === "riekti" && /^å /.test(cur(n))) set(n, `til ${cur(n)}`); }
    { const K = { __proto__: null, vielljan: ["veljeni", "broren min", "my brother"], oabbán: ["siskoni", "søsteren min", "my sister"], eadnán: ["äitini", "moren min", "my mother"], "áhččán": ["isäni", "faren min", "my father"], nieidan: ["tyttäreni", "datteren min", "my daughter"], bártnán: ["poikani", "sønnen min", "my son"], "áhkkun": ["isoäitini", "bestemoren min", "my grandmother"], "áddján": ["isoisäni", "bestefaren min", "my grandfather"] }[w]; if (K && !toks.slice(0, i).some((x) => /^(N|PP)\..*Nom/.test(x.tg || "")) && /^(N\.Ess|N\.Sg\.(Gen|Acc)|)$/.test(t.tg || "") && /^[VL]\.(Prs|Prt)\.Sg3/.test(n?.tg || "")) set(t, i === 0 ? K[1].charAt(0).toUpperCase() + K[1].slice(1) : K[1]); }
    // Dál galgat mii vázzit: nå skal vi gå (ei vi går)
    if (/^(galgat|galgan|galgá|galggat|galget|sáhttit|sáhtán|fertet|ferten|háliidit|háliidan)$/.test(w) && /^PP\.Nom/.test(n?.tg || "") && !stop(t) && !stop(n)) { const z = toks[i + 2]; if (z?.ctx?.pos === "V" && free(z)) { const inf = (z.opts || []).find((o) => /^å \S+$/.test(o)); if (inf && !/^å /.test(cur(z)) && cur(z) !== inf.slice(2)) set(z, inf.slice(2)); } const pn = cur(n).toLowerCase(); if (pn && new RegExp(`(^| )${pn}( |$)`).test(cur(t))) set(n, ""); }
    if (w === "ala" && /^(šillju|šilju)$/.test(low(p))) { set(p, "inn på gårdsplassen"); set(t, ""); t.swapPrev = false; }
    if (w === "munnje" && /^til meg$/.test(cur(t)) && toks.slice(0, i).some((x) => /^(muitalit|addit)$/.test(x.ctx?.lemma || ""))) set(t, "meg");
    if (/^(munnje|dutnje|sutnje|midjiide|didjiide|sidjiide)$/.test(w) && /^i (meg|deg|ham|henne|oss|dere|dem)$/.test(cur(t)) && toks.slice(0, i).some((x) => /^(čállit|sáddet|addit|buktit|oastit|ráhkadit)$/.test(x.ctx?.lemma || ""))) set(t, cur(t).replace(/^i /, "til "));
    if (w === "reivve" && /^brev$/.test(cur(t)) && /^V/.test(p?.tg || "")) set(t, "et brev");
    if (w === "vel" && /^enda$/.test(cur(t)) && n?.tg === "V.PrfPrc" && /^P[PD]\./.test(toks[i + 2]?.tg || "") && stop(toks[i + 2]) && toks.slice(0, i).some((x) => /^(in|it|ii|eat|eai|ehpet)$/.test(low(x)))) { set(t, ""); const z = toks[i + 2]; if (low(z) === "dan" && /^den$/.test(cur(z))) set(z, "det"); set(z, `${cur(z)} ennå`); }
    if (w === "dilli" && (stop(t) || !n || /^(ja|muhto)$/.test(low(n)) || n.tg === "V.Inf") && /^(situasjon|tid)$/.test(cur(t)) && /^(buorre|ollu|unnán)$/.test(low(p)) && toks.slice(0, i).some((x) => /^(mus|dus|sus|mis|dis|sis)$/.test(low(x)))) { set(t, "tid"); if (low(p) === "unnán" && /^få$/.test(cur(p))) set(p, "lite"); }
    if (w === "nieidasis") set(t, "til datteren sin");
    if (/^(fortis|dasgo|go|danne)$/.test(w) && low(n) === "lea" && toks[i + 2]?.tg === "V.ActEss" && /^bli(r)? mørkt$|^blir$/.test(cur(toks[i + 2]) || cur(n))) set(t, cur(t).replace(/ det$/, "") + " det");
    if (w === "buolaš" && /^kaldt$/.test(cur(t)) && low(n) === "dálvi") { set(t, "kald"); if (/^hui$/.test(low(p)) && /^veldig$/.test(cur(p))) set(p, "en veldig"); const l = toks[i - 2]; if (/^(lei|lea)$/.test(low(l)) && /^(var|er)$/.test(cur(l))) set(l, `${cur(l)} det`); }
    if (w === "maid" && /^som$/.test(cur(t)) && /^(om|av|på|i|fra) det$/.test(cur(p || {})) && low(p) === "das") { set(p, cur(p).replace(/ det$/, "")); set(t, "hva"); }
    if (w === "birra" && /^rundt$/.test(cur(t)) && /^(mu|du|su|min|din|sin)$/.test(low(p)) && toks.slice(0, i).some((x) => /^(dadjat|muitalit|hupmat|hállat|jurddašit|jearrat|čállit)$/.test(x.ctx?.lemma || ""))) set(t, "om");
    if (w === "luoitádii" && /^steg ned$/.test(cur(t)) && toks.slice(0, i).some((x) => low(x) === "beaivváš")) set(t, "gikk ned");
    if (w === "siidii" && /^(reinby|teltby)$/.test(cur(t))) set(t, "hjem");
    if (w === "vuolgit" && /^å dra$/.test(cur(t)) && low(p) === "go" && /^(før|når)/.test(cur(p) || cur(toks[i - 2] || {}))) { const P = /tgo$/.test(low(toks[0])) ? "du" : { __proto__: null, Sg1: "jeg", Sg2: "du", Pl1: "vi", Pl2: "dere" }[(toks.slice(0, i).find((x) => /^[VL]\.(Prs|Prt)\.(Sg|Pl)[12]/.test(x.tg || ""))?.tg || "").slice(-3)]; if (P) set(t, `${P} drar`); }
    // Hvis …, så kan vi gå (V2 de-sanan jälkeen)
    if (w === "de" && /^så$/.test(cur(t)) && i > 1 && /^PP\.Nom/.test(n?.tg || "") && /^[VL]\.(Prs|Prt|C)\./.test(toks[i + 2]?.tg || "") && !n.swapPrev && !toks[i + 2].swapPrev && free(n) && free(toks[i + 2]) && cur(n) && /^\S+( (seg|meg|deg|oss))?$/.test(cur(toks[i + 2]))) { const a = cur(n), b = cur(toks[i + 2]).split(" "); if (!/^(jeg|vi|du|dere|de|han|hun) /.test(cur(toks[i + 2]))) { set(n, b[0]); set(toks[i + 2], [a, ...b.slice(1)].join(" ")); } }
    // … før dro -> før han dro (sama tekijä kuin päälauseessa)
    if (w === "go" && /^(ovdal|maŋŋel|maŋŋil)$/.test(low(p)) && /^V\.(Prs|Prt)\.Sg3/.test(n?.tg || "") && !/^(N|P[PDI])\..*Nom/.test(toks[i + 2]?.tg || "") && !/^(arvá|arvvii|muohttá|muohtii|šaddá|šattai|álgá|álggii)$/.test(low(n)) && free(n)) { const SB = (() => { const s = toks.slice(0, i).reverse().find((x) => /^(N\.Sg\.Nom|PP\.Nom\.Sg3)/.test(x.tg || "")); const l = low(s); return !s ? null : /^(áhčči|gánda|bárdni|áddjá|olmmái|viellja|eahki|Ánte)$/.test(l) ? "m" : /^(eadni|nieida|áhkku|oabbá|nisu|nisson|siessá|muoŧŧá)$/.test(l) ? "f" : l === "son" ? "s" : null; })(); if (SB && !/^(han|hun|han\/hun|det) /.test(cur(n))) { const sp = toks.slice(0, i).find((x) => low(x) === "son"); set(n, `${SB === "m" ? "han" : SB === "f" ? "hun" : (cur(sp || {}) || "han/hun").toLowerCase()} ${cur(n)}`); } }
    if (w === "dan" && /^den$/.test(cur(t)) && toks.slice(0, i).some((x) => /giela$/.test(low(x))) && /^(hállat|hupmat|máhttit)$/.test(p?.ctx?.lemma || "")) set(t, "det");
    if (w === "olggos" && /^ut$/.test(cur(t)) && toks.slice(Math.max(0, i - 2), i).some((x) => x.ctx?.lemma === "beassat")) set(t, "gå ut");
    if (/^å (hvile|sove|spise|drikke)$/.test(cur(t)) && t.tg === "V.Inf" && /^(čohkkedit|vealánit|bisánit)$/.test(p?.ctx?.lemma || "")) set(t, `for ${cur(t)}`);
    if (/^(maŋŋel|maŋŋil|ovdal)$/.test(w) && low(n) === "skuvlla" && /^skole$/.test(cur(n))) set(n, "skolen");
    // hvordan liv var, når fly kommer: subjekti heti sidesanan jäljessä määräisenä
    if (/^(mo|goas|gosa|manne|movt)$/.test(low(p)) && i > 1 && /^(N\.Sg\.Nom)?$/.test(t.tg || "") && pos(t) === "N" && /^[VL]\.(Prs|Prt)\.Sg3/.test(n?.tg || "") && !t.name) { const d = fst(t.ctx?.f?.["Sg+Def"]); if (d && cur(t) === fst(t.ctx.f["Sg+Indef"])) set(t, d); }
    if (w === "geidnui" && /^til veien$/.test(cur(t)) && toks.slice(0, i).some((x) => x.ctx?.lemma === "gahččat")) set(t, "på veien");
    if (w === "garra" && low(n) === "dálki" && /^hardt?$/.test(cur(t))) set(t, "dårlig");
    if (w === "šaddá" && /^blir$/.test(cur(t)) && low(p) === "dálki" && low(toks[i - 2]) === "makkár") set(t, "det blir");
    // ruđa haga = uten penger, veahki haga = uten hjelp (epämääräinen; ei uten hjelpen)
    if (w === "haga" && p && pos(p) === "N" && !p.name && i > 0) {
      const f = p.ctx?.f || {}, pl = /^N\.Pl/.test(p.tg || ""), d = fst(f[pl ? "Pl+Def" : "Sg+Def"]), ind = low(p) === "ruđa" ? "penger" : fst(f[pl ? "Pl+Indef" : "Sg+Indef"]);
      if (/^(uten)$/.test(cur(t)) && cur(p) && !/^uten /.test(cur(p)) && !/^(N\.(Sg|Pl)\.Gen|A\.|P[PDI]\.)/.test(toks[i - 2]?.tg || "")) { set(p, `${i === 1 ? "Uten" : "uten"} ${/^penger$/.test(cur(p)) || !ind ? cur(p) : ind}`); set(t, ""); t.swapPrev = false; p.swapPrev = false; }
      else if (d && ind && cur(p) === d && !/^(A\.|P[PDI]\.|N\.(Sg|Pl)\.Gen)/.test(toks[i - 2]?.tg || "")) set(p, ind); }
    // garra biekka geažil = på grunn av hard vind
    if (/^(geažil|dihtii)$/.test(w) && /^på grunn av$/.test(cur(t)) && /^N\.Sg\.Gen/.test(p?.tg || "") && /^A\.Attr/.test(toks[i - 2]?.tg || "") && cur(toks[i - 2])) { const ind = fst(p.ctx?.f?.["Sg+Indef"]); set(toks[i - 2], `på grunn av ${cur(toks[i - 2])}`); if (ind) set(p, ind); set(t, ""); t.swapPrev = false; p.swapPrev = false; }
    // Kyltit: diibmu gávcci rájes = fra klokka åtte, miessemánu rájes = fra mai, vuollel guhtta jagi, bálvalit du sámegillii
    if (w === "rájes") { const c0 = toks[i - 2], M = /mánu$/.test(low(p || {}));
      if (M && /^siden /.test(cur(p))) { set(p, cur(p).replace(/^siden (.+?)en$/, `${toks.slice(0, i).some((x, k) => /PrfPrc/.test(x.tg || "") || k > 0 && /^(lea|leat|lean|leat|lei)$/.test(low(toks[k - 1])) && ((x.ctx?.tags || []).includes("PrfPrc") || /^V\.Act(Ess|Nom)/.test(x.tg || ""))) ? "siden" : "fra"} $1`)); set(t, ""); }
      else if (/^diibmu$/.test(low(c0 || {})) && /^klokka$/.test(cur(c0)) && /^fra$/.test(cur(t))) { set(c0, "fra klokka"); set(t, ""); t.swapPrev = false; } }
    if (w === "rabas" && /^(den )?åpne$/.test(cur(t)) && /^L\./.test(p?.tg || "") && /Sg/.test(p.tg)) set(t, /^(buvda|gávpi|uksa|girjerájus|skuvla|gáffa|kántuvra)$/.test(L(toks[i - 2])) ? "åpen" : "åpent");
    if (/^(sámegillii|dárogillii|suomagillii|eaŋgalasgillii|davvisámegillii)$/.test(w) && toks.slice(0, i).some((x) => /^(bálvalit|hállat|hupmat|čállit|vástidit|lohkat|dadjat|oažžut|gávdnot|almmuhit)$/.test(x.ctx?.lemma || ""))) { const G = { __proto__: null, "sámegillii": "samisk", "davvisámegillii": "nordsamisk", "dárogillii": "norsk", suomagillii: "finsk", "eaŋgalasgillii": "engelsk" }[w], co = /^(ja|dahje)$/.test(low(p)) && /gillii$/.test(low(toks[i - 2])); set(t, co ? G : `på ${G}`); if (low(p) === "du" && p.tg === "PP.Gen") { set(p, "deg"); const v = toks[i - 2]; if (/^(vi )?tjener$/.test(cur(v))) set(v, cur(v).replace("tjener", "betjener")); } }
    if (/^báttis$/.test(w) && /^i båndet$/.test(cur(t))) set(t, "i bånd");
    if (w === "ruskkaid" && /^rusker$/.test(cur(t))) { set(t, "søppel"); if (low(n || {}) === "lundui" && /^til naturen$/.test(cur(n))) set(n, "i naturen"); if (/^guođe$/.test(low(p)) ) set(p, cur(p).replace(/etterlat/i, (m) => (m[0] === "E" ? "Legg" : "legg"))); }
    if (/^neahtas$/.test(w) && /^fra nettet$/.test(cur(t))) set(t, "på nettet");
    if (/^uvssas$/.test(w) && /^fra døren$/.test(cur(t)) && toks.slice(0, i).some((x) => /^(oastit|oažžut|máksit)$/.test(x.ctx?.lemma || ""))) set(t, "i døra");
    if (/mánus$/.test(w) && low(p) === "beaivi" && /^vuosttaš$/.test(low(toks[i - 2] || {})) && /^i \S+$/.test(cur(t)) && /^første$/.test(cur(toks[i - 2]))) { set(toks[i - 2], "første"); set(p, cur(t).slice(2)); set(t, ""); }
    if (/^besset$/.test(w) && /^får$/.test(cur(t)) && /^(nuvttá|sisa)$/.test(low(n || {})) && (low(n) === "sisa" || low(toks[i + 2] || {}) === "sisa")) set(t, "kommer");
    if (w === "mánus" && /^(dán|mannan|boahtte)$/.test(low(p))) { if (/^fra /.test(cur(p))) set(p, cur(p).replace(/^fra /, "")); if (low(p) === "dán" && /^denne$/.test(cur(p))) set(t, "måneden"); if (low(n || {}) === "lei" && /^(buolaš|galmmas|báhkka|čoaskkis)$/.test(low(toks[i + 2] || {})) && /^var$/.test(cur(n))) set(n, "var det"); }
    if (w === "diimmu" && /^time$/.test(cur(t)) && /^(juo|jo|birrasii|guokte)?$/.test(low(p || {}) || "") && low(p) !== "guokte") { set(t, "i en time"); if (low(p) === "juo" && /^allerede$/.test(cur(p))) set(p, "allerede"); }
    // Lea go dat nuorra? = Er det ungt? (ei "Er det den ungt")
    if (w === "dat" && i === 2 && low(p) === "go" && /^(er|var) det$/.test(cur(toks[0])) && /^(den|det)$/.test(cur(t)) && pos(toks[3]) === "A" && toks.length === 4) set(t, "");
    if (w === "dat" && /^det$/.test(cur(t)) && t.tg === "PD.Sg.Nom" && /^(busse|girdi|toga|fanas|biila)$/.test(low(toks.slice(0, i).find((x) => /^(busse|girdi|toga|fanas|biila)$/.test(low(x))) || {})) && toks.slice(i + 1, i + 5).some((x) => /^(boahtit|vuolgit|mannat|bisánit)$/.test(x.ctx?.lemma || ""))) set(t, low(toks.slice(0, i).find((x) => /^(busse|girdi|toga|fanas|biila)$/.test(low(x)))) === "girdi" ? "det" : "den");
    if (w === "háliidango" && /^vil$/.test(cur(t)) && toks.slice(0, i).some((x) => /^(jearrat|diehtit)$/.test(x.ctx?.lemma || ""))) set(t, "om jeg vil");
    if (/^(galgatgo|sáhtátgo|háliidatgo|fertetgo)$/.test(w) && low(n) === "don") { set(t, cur(t).replace(/ (vi|du)$/i, "")); if (!cur(n)) set(n, "du"); }
    if (t.tg === "V.Inf" && /^å \S+$/.test(cur(t)) && toks.slice(0, i).some((x) => x.ctx?.lemma === "oahppat") && /^(ja)$/.test(low(n || {}) || "") && toks[i + 2]?.tg === "V.Inf" && /^V\.Inf$/.test(p?.tg || "")) set(t, cur(t).slice(2));
    if (w === "dálu" && /^gård$/.test(cur(t)) && toks.slice(0, i).some((x) => /^(hukset|huksehit)$/.test(x.ctx?.lemma || ""))) { set(t, "hus"); if (low(p) === "ođđa" && /^ny$/.test(cur(p))) set(p, "et nytt"); }
    if (/^(joga|jávrri|mearra|vuona)$/.test(w) && low(n) === "gáddái" && /^til stranden$/.test(cur(n))) { set(t, { __proto__: null, joga: "ved elva", "jávrri": "ved vannet", mearra: "ved sjøen", vuona: "ved fjorden" }[w]); set(n, ""); n.swapPrev = false; t.swapPrev = false; }
    if (w === "čovdosa" && /^løsning$/.test(cur(t)) && !/^[AP]/.test(p?.tg || "") && p?.ctx?.pos !== "A") { set(t, "en løsning"); if (/^dán$/.test(low(n)) && /^til dette$/.test(cur(n))) set(n, "på dette"); if (/^til dette problemet$/.test(cur(toks[i + 2] || {}))) set(toks[i + 2], "på dette problemet"); }
    if (/^go$/.test(w) && low(p) === "danin" && /^(lei|lea)$/.test(low(n)) && /PrfPrc/.test(toks[i + 2]?.tg || "") && !/^(N|PP)\..*Nom/.test(toks[i + 3]?.tg || "")) { const s = toks.slice(0, i).find((x) => /^(N\.Sg\.Nom|PP\.Nom\.Sg3)/.test(x.tg || "")), q = low(s || {}); if (s && !/^(det|han|hun)\b/.test(cur(n))) set(n, `${q === "mánná" ? "det" : /^(eadni|nieida|áhkku|oabbá)$/.test(q) ? "hun" : "han"} ${cur(n)}`); }
    if (w === "duojis" && /^om håndverket$/.test(cur(t)) && /^bryr seg$/.test(cur(p || {}))) { set(p, "er interessert"); set(t, "i håndverk"); }
    if (/^mannan$/.test(w) && /^(har gått|gått)$/.test(cur(t)) && /^(čoahkkimis|čoahkkima|čoahkkimii|válggain|dilálašvuođas)$/.test(low(n))) { set(t, "på forrige"); if (/møt/.test(cur(n))) set(n, "møte"); }
    if (i === 0 && /^N\.Sg\.(Gen|Acc)/.test(t.tg || "") && w === (t.ctx?.lemma || "").toLowerCase() && n && !stop(t) && (/uvvo$|uvvui$/.test(low(n)) || /^[VL]\.(Prs|Prt)\.Sg3/.test(n.tg || ""))) { const d = fst(t.ctx?.f?.["Sg+Def"]); if (d) set(t, d.charAt(0).toUpperCase() + d.slice(1)); }
    if (/ i$/.test(cur(t)) && t.ctx?.lemma === "oassálastit" && (stop(t) || !n || !/^N\.|^PD|^A\./.test(n.tg || ""))) set(t, cur(t).replace(/ i$/, ""));
    if (/^alle sammen$/i.test(cur(t)) && /^som\b/.test(cur(n || {}))) set(t, /^A/.test(cur(t)) ? "Alle" : "alle");
    if (w === "dieđihit" && /^(å )?meddele$/.test(cur(t)) && (!n || stop(t) || /^(ovdal|dan birra)$/.test(low(n)))) set(t, cur(t).replace("meddele", "gi beskjed"));
    // sámi giela ovdánahttimii = til utviklingen av samisk språk
    if (w === "sámi" && low(n) === "giela" && /^N\.Sg\.(Ill|Loc|Nom|Acc|Gen)/.test(toks[i + 2]?.tg || "") && !stop(t) && !stop(n) && free(toks[i + 2]) && /(en|et|a)$/.test(cur(toks[i + 2]))) { set(t, ""); set(n, ""); n.swapPrev = false; set(toks[i + 2], `${cur(toks[i + 2])} av samisk språk`); if (/^doarjag/.test(low(p)) && /^støtte$/.test(cur(p))) set(p, "støtte"); }
    if (/^vuorjašuvvan$/.test(w) && /^bekymret seg$/.test(cur(t)) && /^(har|hadde)$/.test(cur(p || {}))) { set(p, cur(p) === "har" ? "er" : "var"); set(t, "bekymret"); }
    if (w === "go" && /^når$/.test(cur(t)) && low(p) === "vuorjašuvvan") set(t, "fordi");
    if (w === "ovccis" || /^M\.Sg\.Loc/.test(t.tg || "")) { if (low(p) === "diibmu" && /^i /.test(cur(t)) && /^M\.Sg\.Ill/.test(n?.tg || "")) { set(p, "fra klokka"); set(t, cur(t).slice(2)); } }
    if (w === "garrasit" && /^hardt$/.test(cur(t)) && p?.ctx?.lemma === "váikkuhit") set(t, "sterkt");
    if (/luomut$/.test(w) && /^skoleferier$/.test(cur(t))) set(t, "skoleferien");
    if (/^N\.Sg\.Ill/.test(t.tg || "") && /^\p{Lu}/u.test(t.clean || "") && /^til \p{Lu}/u.test(cur(t)) && toks.slice(0, i).some((x) => x.ctx?.lemma === "hukset")) set(t, cur(t).replace(/^til /, "i "));
    if (/^\p{Lu}\p{L}+(ii|ui|ái|ai)$/u.test(t.clean || "") && /^til \p{Lu}/u.test(cur(t)) && !t.tg && toks.slice(0, i).some((x) => x.ctx?.lemma === "hukset")) set(t, cur(t).replace(/^til /, "i "));
    if (w === "ođđa" && /^ny$/.test(cur(t)) && toks.slice(Math.max(0, i - 1), i).some((x) => x.ctx?.lemma === "hukset") && /^skole|^kirke|^vei|^bro|^butikk|^fabrikk/.test(cur(n || {}))) set(t, "en ny");
    if (w === "sámegillii" && /^til samisk$/.test(cur(t))) set(t, "på samisk");
    if (/^overs$/.test(cur(t)) && t.ctx?.lemma === "vajálduhttit") set(t, "glem");
    if (w === "mielde" && /^med$/.test(cur(t)) && /^N\.(Sg|Pl)\.Gen/.test(p?.tg || "") && /s$/.test(cur(p)) && toks.slice(0, i).some((x) => /^(váldit|buktit|doalvut)$/.test(x.ctx?.lemma || ""))) { const f = fst(p.ctx?.f?.[/Pl/.test(p.tg) ? "Pl+Indef" : "Sg+Indef"]); if (f) set(p, f); }
    if (/^(vulos|bajás)$/.test(w) && /^(ned|opp|nedover|oppover)$/.test(cur(t)) && /^(vári|duoddara|gáissá|johtolaga|luohká|miehtá)$/.test(low(p)) && free(p) && !stop(p)) { const d = fst(p.ctx?.f?.["Sg+Def"]); if (d) { set(p, `${w === "vulos" ? "ned" : "opp"} ${d}`); set(t, ""); } }
  });
  // V2: etualan paikka, aika tai seuralainen + tekijä + verbi = verbi ennen tekijää (I barnehagen lærer barna …)
  for (let s0 = 0; s0 < toks.length;) {
    let e = s0; while (e < toks.length - 1 && !stop(toks[e])) e++;
    const start = s0 === 0 || /[.!?]/.test(toks[s0 - 1].punct || ""), S = toks.slice(s0, e + 1), T = (k) => S[k]?.tg || "";
    s0 = e + 1;
    if (!start || /\?/.test(toks[e].punct || "")) continue;
    let k = 0;
    while (/^A\.Attr|^PP\.Gen|^N\.(Sg|Pl)\.Gen|^PD\./.test(T(k)) && /^(N\.(Sg|Pl)\.(Loc|Com)|Po|A\.Attr|N\.(Sg|Pl)\.Gen)/.test(T(k + 1)) && k < 3) k++;
    if (!/^N\.(Sg|Pl)\.(Loc|Com)/.test(T(k)) && !(k > 0 && /^Po/.test(T(k)))) continue;
    if (!/^(i|på|ved|med|hos|fra|etter|under|om|før|bak|foran|over) /i.test(S.slice(0, k + 1).map(cur).filter(Boolean).join(" "))) continue;
    let a = k + 1, b = a; while (/^(PP\.Gen|A\.Attr|PD\.(Sg|Pl)\.Nom)/.test(T(b)) && /^(N\.|A\.Attr)/.test(T(b + 1))) b++;
    const v = S[b + 1];
    if (!/^(N\.(Sg|Pl)\.Nom|PP\.Nom|PD\.(Sg|Pl)\.Nom)/.test(T(b)) || !/^[VL]\.(Prs|Prt)\./.test(v?.tg || "") || S.slice(a, b + 2).some((x) => x.fixed || x.swapPrev || x.moveBefore)) continue;
    const m = /^(\p{Ll}+)( .*)?$/u.exec(cur(v)), f0 = S.slice(a, b + 1).find((x) => cur(x));
    if (!m || !f0 || /^(jeg|du|han|hun|vi|dere|de|det|den|å|er det|som)$/.test(m[1])) continue;
    if (low(S[b]) === "mánát" && /^barn$/.test(cur(S[b]))) set(S[b], "barna");
    set(f0, `${m[1]} ${cur(f0)}`); set(v, (m[2] || "").trim());
  }
  if (typeof senTail === "function") senTail(toks, "nob", cur, set);
}
