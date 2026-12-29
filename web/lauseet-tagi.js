// Sanan lukutapa koko lauseen perusteella (pohjoissaame): sama asu on usein monta muotoa (mii = me / joka, ráhkadan =
// valmistan / valmistanut, leat = olet / olemme / ovat / olla). Pieni tilastollinen malli (luokkien kolmikot + sanan omat
// luokkaosuudet, Viterbi) valitsee todennäköisimmän ketjun. Malli lauseet-tagi.json on laskettu ihmisten kirjoittamista
// saamen teksteistä (ltg/saami-web, CC0), jotka GiellaLT:n jäsennin (lang-sme) on merkinnyt; ei konekäännöksiä.
let smeTagModel = null, smeTagLoad = null;
const SME_TAG_PP = { __proto__: null, mun: "Sg1", mon: "Sg1", don: "Sg2", son: "Sg3", moai: "Du1", doai: "Du2", soai: "Du3", mii: "Pl1", dii: "Pl2", sii: "Pl3" };
const SME_TAG_NEG = { __proto__: null, in: "NEG.Sg1", it: "NEG.Sg2", ii: "NEG.Sg3", ean: "NEG.Du1", eahppi: "NEG.Du2", eaba: "NEG.Du3", eat: "NEG.Pl1", ehpet: "NEG.Pl2", eai: "NEG.Pl3",
  iige: "NEG.Sg3", inge: "NEG.Sg1", itge: "NEG.Sg2", eaige: "NEG.Pl3", eatge: "NEG.Pl1", ale: "NEGI", alle: "NEGI", allet: "NEGI", allot: "NEGI", alli: "NEGI", allos: "NEGI" };
const SME_TAG_CASE = /^(Nom|Gen|Acc|Ill|Loc|Com|Ess)$/;
function smeTagLoadModel() {
  return smeTagLoad ||= fetch("lauseet-tagi.json").then((r) => (r.ok ? r.json() : null)).then((m) => { if (m) smeTagSet(m); }).catch(() => { smeTagLoad = null; });
}
function smeTagSet(m) { for (const t of [m.w, m.l]) if (t) Object.setPrototypeOf(t, null);  // sana "constructor"
   m.ix = new Map(m.c.map((c, i) => [c, i])); smeTagModel = m; }
// Sovelluksen sanaluokka + tagi -> mallin luokka (sama jako kuin mallin laskennassa)
function smeTagClass(pos, sub, lemma, tag) {
  const T = tag ? tag.split("+") : [], c0 = T.find((x) => SME_TAG_CASE.test(x));
  const cn = c0 && (c0 === "Ess" ? "Ess" : (T.includes("Pl") ? "Pl." : "Sg.") + c0);
  if (pos === "V") {
    const k = lemma === "leat" ? "L" : "V", p = T.find((x) => /^(Sg|Du|Pl)\d$/.test(x));
    if (T.includes("ConNeg")) return k + (T.includes("Prt") ? ".CNP" : T.includes("Cond") || T.includes("Pot") ? ".CNC" : ".CN");
    for (const a of ["Inf", "PrfPrc", "Ger", "Sup", "VAbess", "VGen", "PrsPrc"]) if (T.includes(a)) return `${k}.${a}`;
    if (T.includes("Actio")) return `${k}.Act${!c0 || c0 === "Gen" || c0 === "Acc" ? "Nom" : c0}`;
    return p ? `${k}.${T.includes("Imprt") ? "I" : T.includes("Cond") || T.includes("Pot") ? "C" : T.includes("Prt") ? "Prt" : "Prs"}.${p}` : null;
  }
  if (pos === "N") return cn ? "N." + cn : T.includes("Attr") ? "N.Attr" : null;
  if (pos === "A") return T.includes("Attr") ? "A.Attr" : cn ? "A." + cn : null;
  if (pos === "Num") return cn ? "M." + cn : T.includes("Attr") ? "M.Attr" : null;
  if (pos === "Pron") {
    if (lemma === "dat") sub = "Dem";
    if (sub === "Pers") return !c0 ? null : c0 === "Nom" && SME_TAG_PP[lemma] ? "PP.Nom." + SME_TAG_PP[lemma] : "PP." + (c0 === "Acc" ? "Gen" : c0);
    if (sub === "Rel" || sub === "Interr") return cn ? "PR." + cn : null;
    if (sub === "Dem") return cn ? "PD." + cn : T.includes("Attr") ? "PD.Attr" : null;
    if (sub === "Refl") return c0 ? "PF." + c0 : null;
    return cn ? "PI." + cn : T.includes("Attr") ? "PI.Attr" : "PI";
  }
  if (/^(Adv|Po|Pr|CC|CS)$/.test(pos)) return pos;
  return pos === "Pcle" || pos === "Interj" ? "Pcle" : null;
}
const SME_TAG_CANDS = new Map();
let smeTagCandsDb = null;
// Asun kaikki lukutavat sanakirjasta: [{id, lemma, pos, tag, c}]
function smeTagReadings(word) {
  if (smeTagCandsDb !== db || SME_TAG_CANDS.size > 5000) { SME_TAG_CANDS.clear(); smeTagCandsDb = db; }
  if (!SME_TAG_CANDS.has(word)) {
    const lw = word.toLowerCase(), q = lw === word ? [lw] : [lw, word], ph = q.map(() => "?").join(",");
    const rows = [...all(`SELECT d.id, d.sme_lemma AS lemma, d.pos, d.subtype AS sub, d.freq, t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id WHERE p.surface IN (${ph})`, q),
      ...all(`SELECT id, sme_lemma AS lemma, pos, subtype AS sub, freq, '' AS tag FROM dictionary WHERE sme_lemma IN (${ph}) AND pos IN ('Adv','Po','Pr','CC','CS','Pcle','Interj')`, q)];
    // Toinen kirjoitusasu (buohcciviesus): vain, kun tavallista muotoa ei ole
    if (!rows.length) try { rows.push(...all(`SELECT d.id, d.sme_lemma AS lemma, d.pos, d.subtype AS sub, d.freq, v.tag FROM sme_variant v JOIN dictionary d ON d.id = v.word_id WHERE v.surface = ? AND v.tag NOT IN ('', 'Cmp')`, [lw])); } catch (e) { /* vanha aineisto */ }
    const out = [], drop = lw !== "máhtte" && rows.some((r) => r.lemma === "máhttit") ? "máhttet" : rows.some((r) => r.lemma === "oahpahit") ? "oahpadit" : "";
    for (const r of rows) {
      if (drop && r.lemma === drop) continue;  // Mun máhtten sámegiela = osasin, kunne (ei "setter matt"); Son ii oahpat = ei opeta (ei "kokea ansoja")
      if (r.pos === "V" && SME_TAG_NEG[lw]) continue;
      const c = smeTagModel.ix.get(smeTagClass(r.pos, r.sub, r.lemma, r.tag) || "");
      if (c !== undefined) out.push({ ...r, c, name: r.sub === "Prop" });
    }
    if (SME_TAG_NEG[lw]) out.unshift({ id: 0, lemma: "ii", pos: "V", sub: "", freq: 1e6, tag: "", c: smeTagModel.ix.get(SME_TAG_NEG[lw]) });
    SME_TAG_CANDS.set(word, out);
  }
  return SME_TAG_CANDS.get(word);
}
const smeTagOpen = () => smeTagModel.open ||= ["N.Sg.Nom", "N.Sg.Gen", "N.Sg.Acc", "N.Sg.Ill", "N.Sg.Loc", "N.Sg.Com", "N.Pl.Nom", "N.Pl.Gen", "N.Pl.Acc", "N.Ess", "N.Attr", "A.Attr"].map((c) => smeTagModel.ix.get(c)).filter((c) => c !== undefined);
// Kongruenssi, jota kolmikko ei näe: partisiippi vaatii leat-verbin (dikšun … ja ráhkadan = valmistan, ei "valmistanut"),
// persoonapronomini viereisen verbin persoonan (moai vurde = odotamme), mii + monikon 1. persoona = me
function smeTagAgree(items, seq) {
  const C = smeTagModel.c, ws = seq.filter((s) => s.i >= 0), PP = /^PP\.Nom\.(.+)$/, FIN = /^[VL]\.(?:Prs|Prt|C|I)\.(.+)$/;
  const less = (s, f, n) => { if (s.cs.some((c) => !f(C[c]))) for (const c of s.cs) if (f(C[c])) s.own.set(c, s.own.get(c) - n); };
  const hasL = ws.some((s) => s.cs.some((c) => /^(L|NEG)/.test(C[c])) || /^(gal(g|gg)|sáhttá?|livčč|lean)/.test(items[s.i].w.toLowerCase()));
  // Maid …? = mitä, ei myös
  if (ws.length > 1 && /^maid$/i.test(items[ws[0].i].w) && items[items.length - 1].q) less(ws[0], (x) => !x.startsWith("PR"), 60);
  // Leago biila ođas = uusi (ei "uutinen"), Leat go don váiban = väsynyt, Dat lei maŋimuš = viimeinen (ei "viimeksi"): predikatiivi on adjektiivi;
  // Dus lea ođas = uutinen ennallaan (omistaja tai paikka lokatiivissa)
  ws.forEach((s, k) => {
    const lw = items[s.i].w.toLowerCase(); if (!/^(ođas|váiban|maŋimuš|dáláš|oainnus|dovddus|erenoamáš|fásta|fáhkka|sierra|oppa|galmmas|eallilan)$/.test(lw)) return;
    if (lw === "eallilan" && !ws.slice(0, k).some((x) => /^(lea|leago|lei|leigo)$/i.test(items[x.i].w))) return;  // Leago dat eallilan = iäkäs (ei "iäkkäät")
    const A = ["A.Sg.Nom", "A.Attr"].find((x) => s.cs.some((c) => C[c] === x)); if (!A) return;
    const near = ws.slice(Math.max(0, k - 5), k), nx = ws[k + 1], end = !nx || items[s.i].punct || /^(ja|muhto|dahje|go|vai)$/i.test(items[nx.i].w);
    if (!end || !near.some((x) => /^(L|NEG)/.test(C[x.cs[0]]) || /^(leago|leatgo|leat|lea|lei|leigo|ledje)$/i.test(items[x.i].w)) || lw === "ođas" && near.some((x) => x.cs.every((c) => /Loc$/.test(C[c])))) return;
    less(s, (x) => x !== A, 200);
  });
  // Leago dat doaibmi / olgguldas / sámegielat? = onko se aktiivinen, ulkoinen (ei "yrittäjä", "ulkopuoli"); Dat lea doaibmi samoin;
  // Ledjego biillat ođđasat = uudet (ei "uutiset"), kun monikollinen subjekti on edellä
  { const lw = ws.map((s) => items[s.i].w.toLowerCase()), L = ws.length - 1, has = (s, x) => s.cs.some((c) => C[c] === x);
    const dq = L > 1 && (/^(leago|leigo)$/.test(lw[0]) && lw[1] === "dat" && L === 2 || L === 3 && /^(lea|lei)$/.test(lw[0]) && lw[1] === "go" && lw[2] === "dat"), ds = L === 2 && /^d[aá]t$/.test(lw[0]) && /^(lea|lei)$/.test(lw[1]) && /^(doaibmi|vástideaddji|guovdageaidnulaš)$/.test(lw[2]);
    const A = (dq || ds) && ["A.Sg.Nom", "A.Attr"].find((x) => has(ws[L], x)); if (A) less(ws[L], (x) => x !== A, 200);
    if (lw[L] === "ođđasat" && ws.slice(0, L).some((s) => /^(leat|ledje)(go)?$/.test(items[s.i].w.toLowerCase())) && ws.slice(0, L).some((s) => has(s, "N.Pl.Nom")) && !ws.slice(0, L).some((s) => s.cs.every((c) => /Loc$/.test(C[c]))) && has(ws[L], "A.Pl.Nom")) less(ws[L], (x) => x !== "A.Pl.Nom", 200); }
  // Leago dat jápmán = onko se, har det (pronomini, ei korostussana "for framheving")
  if (ws.length > 1 && /^(leago|leigo)$/i.test(items[ws[0].i].w) && /^dat$/i.test(items[ws[1].i].w)) less(ws[1], (x) => x === "Pcle", 200);
  ws.forEach((s, k) => {
    // leat on infinitiivi vain toisen persoonamuodon perässä (sáhttet leat); muuten = ovat, olet, olemme
    if (s.cs.some((c) => C[c] === "L.Inf") && !(items[s.i].inf && !k) && !ws.slice(Math.max(0, k - 4), k).some((x) => x.cs.some((c) => /^V\.(Prs|Prt|C|Inf|CN)/.test(C[c]) || /^(NEG|L\.)/.test(C[c])))) less(s, (x) => x === "L.Inf", 60);
    if (!hasL && s.cs.some((c) => /^V\.(Prs|Prt)/.test(C[c]))) less(s, (x) => x === "V.PrfPrc", 40);
    const lw = items[s.i].w.toLowerCase();
    // mii báhcit ruoktot ja geahččat = jäämme ja katsomme: rinnastettu verbi on persoonamuoto, kun edellinen on (mii + verbi, ei modaali)
    if (/^(ja|muhto|dahje)$/.test(lw) && ws[k + 1]?.cs.some((c) => C[c] === "V.Prs.Pl1") && ws[k + 1].cs.some((c) => C[c] === "V.Inf")) {
      const isV = (x) => x.cs.some((c) => /^[VL]\./.test(C[c])) && !x.cs.some((c) => /^(PP|Adv|CC|CS|Po)/.test(C[c])); let v = k - 1; while (v >= Math.max(0, k - 5) && !isV(ws[v])) v--;
      if (v > 0 && /^mii$/i.test(items[ws[v - 1].i].w) && ws[v].cs.some((c) => /^V\.Pr[st]\.Pl1$/.test(C[c])) && !/^(sáhtt|galg|ferte|háliid|áigu|máhtt|berre|dárbbaš|oaž|beass|figga|geahččal|plán)/.test(items[ws[v].i].w.toLowerCase())) less(ws[k + 1], (x) => x === "V.Inf", 60);
    }
    if (items[s.i].inf && s.cs.some((c) => C[c] === "V.Inf")) less(s, (x) => FIN.test(x), 40);
    const pers = SME_TAG_PP[lw] && lw !== "mon" ? SME_TAG_PP[lw] : null;
    if (!pers || items[s.i].punct) return;
    let n = ws[k + 1], q = k + 1; const adv = (x) => x && x.cs.every((c) => /^(Adv|Pcle)$/.test(C[c])) && !items[x.i].punct;
    while (adv(n) && q < k + 3) n = ws[++q];
    const p = k ? ws[k - 1] : null, persOf = (x) => x ? x.cs.map((c) => FIN.exec(C[c])?.[1]).filter(Boolean) : [];
    const np = persOf(n), pp = p && !items[p.i].punct ? persOf(p) : [];
    if (lw === "mii") {
      // Lähin persoonamuoto ratkaisee: mii bargat = me, mii dát lea = mikä, mii heive = joka
      let fp = []; for (let r = k + 1; r <= k + 4 && r < ws.length && !fp.length; r++) { fp = persOf(ws[r]); if (/^(eat|eatge)$/.test(items[ws[r].i].w.toLowerCase())) fp = ["Pl1"]; else if (/^(ii|iige)$/.test(items[ws[r].i].w.toLowerCase())) fp = ["Sg3"]; if (items[ws[r].i].punct) break; }
      if (!fp.length) fp = pp;
      if (fp.length && !fp.includes("Pl1")) { less(s, (x) => x.startsWith("PP"), 60); return; }
      if (fp.includes("Pl1") && !fp.includes("Sg3")) less(s, (x) => x.startsWith("PR"), 60);
      else return;
    }
    // Sáhtátgo don sáddet = voitko lähettää, kan du sende: persoonamuoto on jo -go-verbi, joten seuraava on infinitiivi
    if (p && k === 1 && /^(?!lea|led|lei|lij).{3,}go$/.test(items[p.i].w.toLowerCase()) && n?.cs.some((c) => C[c] === "V.Inf")) less(n, (x) => x !== "V.Inf", 60);
    else if (np.includes(pers)) less(n, (x) => FIN.test(x) && FIN.exec(x)[1] !== pers || x === "V.Inf" || x === "L.Inf" || x === "V.PrfPrc", 40);
    else if (pp.includes(pers) && !np.length) less(p, (x) => FIN.test(x) && FIN.exec(x)[1] !== pers, 30);
  });
}
// items: [{w, first, punct}] (punct = sanan perässä oleva välimerkki). Palauttaa sanoittain {c, cls, p, reads} tai null
function smeTagSentence(items) {
  const m = smeTagModel; if (!m || !items.length) return null;
  const tr2 = (a, b) => m.b[a]?.[b] ?? m.bo[a] + m.u[b];
  const tr = (z, a, b) => { const k = z + "_" + a, t = m.t[k]; return t?.[b] ?? (m.to[k] ?? 0) + tr2(a, b); };
  const seq = [];
  items.forEach((it, i) => {
    let reads = smeTagReadings(it.first ? it.w.toLowerCase() : it.w);
    const lw = it.w.toLowerCase(), own = new Map();
    if (it.num) reads = [];
    // Sáhtášitgo = sáhtášit + go: kysymysliitteetön asu on verbin muoto (muuten sana luultiin substantiiviksi ja veahkehit = auttavat)
    if (!reads.length && !it.num && !m.w[lw] && /.{4}(go|son)$/.test(lw)) reads = smeTagReadings(lw.replace(/(go|son)$/, "")).filter((r) => r.pos === "V");
    let cs = [...new Set(reads.map((r) => r.c))];
    if (!cs.length && !it.num) {  // tuntematon: pisin loppuosa, joka on substantiivin tai adjektiivin muoto (yhdyssana)
      for (let k = 2; k <= lw.length - 4 && !cs.length; k++) cs = [...new Set(smeTagReadings(lw.slice(k)).filter((r) => r.pos === "N" || r.pos === "A").map((r) => r.c))];
    }
    if (!cs.length) cs = it.num ? ["M.Sg.Nom", "M.Sg.Gen", "M.Sg.Acc"].map((c) => m.ix.get(c)).filter((c) => c !== undefined) : smeTagOpen();
    const word = m.w[lw], amb = m.a[[...cs].sort((a, b) => a - b).join(",")];
    if (word) { let n = 0; const v = word.split(" ").map((x) => x.split(":").map(Number)); for (const x of v) n += x[1];
      const back = (c) => amb?.[c] !== undefined ? Math.exp(amb[c] / 10) : 0.3 / cs.length;
      for (const c of cs) { const k = v.find((x) => x[0] === c)?.[1] || 0; own.set(c, 10 * Math.log((k + 2 * back(c)) / (n + 2))); }
    } else for (const c of cs) own.set(c, amb ? amb[c] ?? -60 : m.u[c] - 0);
    seq.push({ i, cs, own, word: !!word, amb: !!amb });
    if (it.punct && i < items.length - 1) seq.push({ i: -1, cs: [m.ix.get(/[.!?]/.test(it.punct) ? "</s>" : ",")], own: new Map() });
  });
  seq.push({ i: -1, cs: [1], own: new Map() });
  smeTagAgree(items, seq);
  // Viterbi parien yli; talletetaan myös kunkin luokan paras polku (varmuus = ero toiseksi parhaaseen luokkaan)
  const fwd = []; let prev = new Map([["0_0", 0]]);
  const emit = (s, c) => (s.own.has(c) ? s.own.get(c) - (s.word || s.amb ? m.u[c] : 0) * 1 - (s.word || s.amb ? 0 : m.u[c]) : 0);
  for (const s of seq) {
    const cur = new Map(), from = new Map();
    for (const [k, v] of prev) { const [z, a] = k.split("_").map(Number);
      for (const c of s.cs) { const x = v + tr(z, a, c) + emit(s, c), nk = a + "_" + c; if (!(cur.get(nk) >= x)) { cur.set(nk, x); from.set(nk, k); } } }
    fwd.push({ cur, from }); prev = cur;
  }
  // Taaksepäin
  const bwd = new Array(seq.length); let nxt = new Map(); for (const k of prev.keys()) nxt.set(k, 0); bwd[seq.length - 1] = nxt;
  for (let t = seq.length - 2; t >= 0; t--) { const cur = new Map(), s = seq[t + 1];
    for (const k of fwd[t].cur.keys()) { const [z, a] = k.split("_").map(Number); let b = -Infinity;
      for (const c of s.cs) { const v = bwd[t + 1].get(a + "_" + c); if (v !== undefined) b = Math.max(b, v + tr(z, a, c) + emit(s, c)); }
      cur.set(k, b); }
    bwd[t] = cur; }
  const out = [];
  seq.forEach((s, t) => { if (s.i < 0) return;
    const best = new Map(); for (const [k, v] of fwd[t].cur) { const c = Number(k.slice(k.indexOf("_") + 1)), x = v + bwd[t].get(k); if (!(best.get(c) >= x)) best.set(c, x); }
    const r = [...best].sort((a, b) => b[1] - a[1]), c = r[0][0], lw = items[s.i].w.toLowerCase();
    const reads = smeTagReadings(items[s.i].first ? lw : items[s.i].w).filter((x) => x.c === c && lw !== "buozus"), lem = m.l[lw]?.[c];  // buozus = sairas: sanakirjan adjektiivilla ei ole taivutusta, joten malli näki vain "sairaudessa"
    reads.sort((a, b) => (b.lemma === lem) - (a.lemma === lem) || (b.freq || 0) - (a.freq || 0));
    out[s.i] = { c, cls: m.c[c], margin: r.length > 1 ? r[0][1] - r[1][1] : 999, second: r[1] ? m.c[r[1][0]] : "", reads };
  });
  return out;
}

// Verbin teksti jäsennetyn persoonan ja aikamuodon mukaan (leat V.Pl3 = ovat, ei "olla"; sáhttit V.Pl1 = kan, ei "kunne")
function sentVerbAgree(toks) {
  if (settings.ocrFrom !== "sme" || !/^(fin|nob)$/.test(settings.lang) || ocrTo() !== settings.lang || typeof window !== "undefined" && window.NO_VERB_AGREE) return;
  const strip = (x) => String(x || "").replace(/^(jeg|du|han\/hun|han|hun|vi|dere|de|det|man) /i, "");
  for (const t of toks) {
    const m = /^[VL]\.(Prs|Prt)\.((?:Sg|Du|Pl)[123])$/.exec(t.tg || ""), map = t.ctx?.tagOf;
    if (!m || t.fixed || !map?.size || settings.lang === "fin" && /^(galgat|fertet|berret|bearrat|gánnáhit|gánnáhallat|lávet)$/.test(t.ctx.lemma || "")) continue;
    const key = `Ind+${m[1]}+${m[2]}`, c = String(t.opts?.[t.choice || 0] ?? ""), want = [...map].filter(([, v]) => v === key).map(([x]) => x);
    if (!c || !want.length || want.some((x) => x === c || strip(x).toLowerCase() === strip(c).toLowerCase())) continue;
    const had = map.get(c) || [...map].find(([x]) => strip(x) === c)?.[1];
    // Vain, kun nykyinen teksti on saman verbin toinen muoto tai perusmuoto (ei rakennesäännön valitsema verbi)
    if (t.ruleLock && !had || !had && !(settings.lang === "nob" && /^(kunne|måtte|skulle|ville|burde|være|ha|få|gå|\p{Ll}+e)$/u.test(c) && m[1] === "Prs")) continue;
    const x = settings.lang === "nob" ? strip(want[0]) : want[0];
    t.opts = [...new Set([/^\p{Lu}/u.test(c) ? x.charAt(0).toUpperCase() + x.slice(1) : x, ...(t.opts || [])])]; t.choice = 0;
  }
}
