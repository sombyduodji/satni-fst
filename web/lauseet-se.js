"use strict";
// Lauseen pohjoissaamen viimeistely (haara sentence-ocr-test, 25.12.2026): valmis lause jäsennetään uudelleen ja korjataan
// vain se, minkä kielioppi ratkaisee: objektin sija, leat-verbin luku, verbin rektio (Ill/Loc), ajan ilmaukset ja -in.
// Sama kaikille lähtökielille (suomi, norja, englanti). Rektiolistat on laskettu saamenkielisten sivujen tekstistä
// (saami-web, CC0; GiellaLT-jäsennys): verbin perässä olevan substantiivin sija.
const SEG = {
  acc: new Set(`
  addit aktiveret almmuhit almmustahttit analyseret badjelgeahččat bagadallat bagadit bajidit bajásgeassit baldit bardit barggahit bassat bassit
  basuhit beahttit beaivádit bealuštit bearráigeahččat beavttálmahttit beaškalit biebmat biehttalit biestit bilidit bilkidit billistit birastahttit
  bissehit bisuhit bivdit biđget bláđet boahkuhit boaldit bohciidahttit bohčit boktit bordit borrat bossut botket botnjat bovret buhtistit buhttet
  buktit buoridit buressivdnidit burgit buvttadit buvttihit báddet bágget báhkadit báhčit báidnit bálkestit bálkut bálvalit caggat cahkkehit cegget
  coahkkalit coggalit coggat cuiggodit cuvket dadjalit dagadit dagahit daguhit dahkat darvehit deaddilit deaddit deaivat deaividit dearvvahit deavdit
  defineret delegeret dievasmahttit digaštallat digitaliseret dihkkádit diktet diktit dikšut dinet divodit divvut diŋgot doahttalit doaimmahit doalahit
  doallat doarjut doarridit doarrut dohkkehit dohppet doidit dokumenteret dovdat dovddahit dovddastit dovdát dubmet duddjot duhtadit dulkot
  duohtandahkat duolbmat duolbmut duoldat dustet dutkat duvdit duššadit dáhkat dáhkidit dáhttut dáistalit dálkkodit dárbbahit dárbbašit dárkkistit
  dárkot dárkut dáruiduhttit eahpidit eaiggáduššat eaktudit ealihit ealáskahttit eanedit earuhit eastadit eastat eastit evalueret evttohit fallehit
  fasket fidnet fierrut fievrridit filbmet fuobmát fuolahit fuomášahttit fuomášit fuomášuhttit fáhtet fáktet fállat fápmudit fátmmastit gaikkodit
  gaikut galledit garvit gaskkalduhttit gaskkustit gazzat gažadit geahnohuhttit geahpedit geahpidit geahčadit geahččaladdat geahččat geardduhit
  geasehit geassit geasuhit geatnegahttit geavahit giddet gieldit gierdat giessat gieđahallat giitalit giitit giktalit gilvit givssidit goahcat goaivut
  goaridit goarrut goddit gohcit gohkket gohččut goikadit gokčat golahit golggahit gomihit govahallat govvet govvidit gozihit gođđit gudnejahttit
  gudnijahttit guhkidit guldalit guoddalit guoddit guorahallat guorrat guoskkahallat guoskkahit guossohit guottihit guođohit guođđit gurret gádjut
  gáhttet gáibidit gállit gártet gárvet gáržžidit gáskit gávdnat gávnnahit heaittihit heajudit heađuštit hehttet heivehallat hilgut hoigadit hukset
  hutkat huškut hábmet háddjet háhkat hálddašit hárdit hárjehallat hárjehit hástalit hástit identifiseret inspireret ipmirdit iskat iskkadit ivdnet
  jeagadit jearahallat jearahit joksat jorahit jorgalahttit jođálmahttit jugahit juhkat juksat julggaštit juogadit juohkit jáddadit jávkadit
  kommenteret konkretiseret koordineret kritiseret kártet lahkonišgoahtit lasidit lasihit ligget linnjet loaktit loavkašuhttit loavkidit logahallat
  loktet lonohallat lonuhit ložžet luoitit luđet láhppit láhčit láibut láidet láigohit manahit massit maŋidit meannudit mearridit mielddisbuktit
  mihtidit moaitit mollet molsut moraštit movttiidahttit muddet muitit muittašit muosehuhttit muosáhit máhttet máhttit máidnut máinnastit máistit
  máksit málet márkanastit nannet nanosmahttit nanusmahttit niegadit njamahit njammat njeaidit njoammudit njulget njuovvat nomineret nuollat nuoskkidit
  nuppástuhttit oahpahallat oahpahit oahppat oaidnit oamastit oastit oažžut ohcat oidit olahit olgguštit ollašuhttit ordnet organiseret ostet
  ovdanbuktit ovddastit ovddasvástidit ovddeštit ovddidit ovddošit ovdánahttit ovttastahttit ovttastit oččodit ođasmahttit ođastit plánet presenteret
  rabastit rahpat rasttildit ratifiseret redigeret reflekteret reguleret rekrutteret ribahit riegádahttit riessut rievdadit rievidit rihkkut riibadit
  rivvet roahkasmahttit roggat rohkadallat ruhtadit ruvvet rábmot ráddjet rádjat ráhkadahttit ráhkadit ráhkat ráhkistit ráidnet rámidit rámiidit rávvet
  ráđđet ráŋggáštit sajáiduhttit seaguhit seahkut seailluhit seastit sehkket sihkastit sihkkarastit sihkkut sihtat sirret sisdoallat siskkildit
  sisttisdoallat sivahallat sivahit sivdnidit skuvlet skáhppot smiehtadit soardit sorbmet speadjalastit speallat steiket stellet stivret suddjet
  sulastahttit suodjalit suohpput suokkardallat suokkardit suoládit suovastuhttit suovvat ságaškuššat sáltet sárdnidit sárgut sávvat testet tevdnet
  tiŋgot transkriberet unnidit vahágahttit vajáldahttit vajálduhttit vašuhit veahkehit vealahit veardádallat viežžat vihkkedallat vihkkehallat
  viiddidit virgáibidjat vuhtiiváldit vuohttit vuoidat vuoitit vuolggahit vuolidit vuolláičállit vuorbádit vuorddašit vuordit vuorjat vuoruhit vuosehit
  vuosttaldit vuosttildit vuostálastit vuostáváldit vuovdalit vuovdit vuođuštit vuoššat vurkkodit váillahit váivvidit válbmet váldit válljet
  válmmaštallat várjalit váruhit vásihit váttásmahttit vávjit áddet áicat áimmahuššat áitit álggahit álkidahttit álkidit ánssášit áradit árbet árvidit
  árvvoštallat ásahit ávkkástallat ávvudit ávžžuhit čaibmat čalmmustahttit časkit čatnat čavget čađahit čiegadit čiehkat čiekčat čielggadit čiŋahit
  čoaggit čoahkkáigeassit čoavdit čohkket čorget čuohkat čuohppat čuoldit čuollat čuorvut čuovvolit čuovvulit čuovvut čuoččáldahttit čuvget čuvodit
  čáhkkehit čájehit čálistit čállit šaddadit šiehtadallat šiitit šluhttet šállošit`.trim().split(/\s+/)),
  ill: new Set(`
  assimileret bahkket bidjat bordit bovdet bálkáhit cieggat coggat darvvihit darvánit doalvut dubbet duhtat dávistit fokuseret fáhtet geahčastit
  goargŋut goarkŋut gohččojuvvot gohččut gorgŋet guorrasit guorrat guoskat gustot gárvodit heivehit heivet heŋget hárjánit implementeret investeret
  joavdat jorgalahttit jorgalit juohkit juohkásit juolludit laktit laktásit liikot logget lohpidit luohttit luoitádit láhčit láidestit miehtat máhcahit
  njuiket normeret oaffaruššat oahpásmuvvat oahpásnuvvat ohcalit ollet ollit oskut ovttastahttit oččodit reahkkát riŋget rádjat ráhkkanahttit ráhkkanit
  ráppet seaguhit searvat skeŋket sáddet sárdnut sárgut sávvat tekstet veardidit virgádit vuogáiduvvat vuordnut vuođđuduvvat vurket váikkuhit
  ásaiduvvat čadnot čatnasit čatnat čiekŋudit čoagganit čohkkedit čohkánit čugget čujuhit čuohcat čuohcit čáhkadit čákŋat čálihit`.trim().split(/\s+/)),
  loc: new Set(`
  albmanit bajásšaddat ballat beaggit beroštit beroštuvvat birget bissut bohciidit buollit buorránit báitit ceaggát ceavzit dievvat dihttot doaibmat
  doibmet dovdot duššat dádjadit dáhpáhuvvat dáidit dánsut eallit earránit finadit fitnat geahppánit geassádit gilvalit gilvvohallat gullot guohtut
  guolástit gáidat gávdnot heaitit heaŋgát háleštit idjadit jearrat jienastit johtalit jávkat lassánit lihkostuvvat loaiddastit luohpat luovvanit
  láhttet molsašuddat nákkáhallat oaggut oahcut oassádallat oidnot ollašuvvat orodit rahčat revideret rievdat rievddadit ráđđádallat seailut soahtat
  spiehkastit spiehkkasit studeret stuđeret suddat ságastallat unnut veallát vuhttot váccašit váilut vánddardit ássat ávkašuvvat áŋgiruššat
  čoahkkimastit čohkkát čuodjat čuožžilit čuožžut čuččodit`.trim().split(/\s+/)),
};
const SEG_LEAT = { __proto__: null, lea: "leat", lei: "ledje", leai: "ledje", "leago": "leatgo", livčče: "livčče" };
const SEG_DET = { __proto__: null, dat: "dan", "dát": "dán", diet: "dien", duot: "duon", okta: "ovtta" }, SEG_DET_PL = { dat: "daid", "dát": "dáid", diet: "dieid", duot: "duoid" };
const SEG_TIME = { __proto__: null, "čakčan": "čavčča", "giđđan": "giđa", geassin: "geasi", "dálvin": "dálvvi", idjan: "ija", eahkedin: "eahkeda", "iđđedin": "iđida", vahkkun: "vahku" };
const SEG_NUM = /^(guokte|golbma|njeallje|vihtta|guhtta|čieža|gávcci|ovcci|logi|guoktenuppelohkái|čuohti|duhát|máŋga|moadde|\d{1,4})$/;
const SEG_TIMEN = /(árga|bárga|dat|beaivi|diibmu|jahki|vahkku|mánnu|idja|eahket|iđit|bearjadat|čakča|giđđa|geassi|dálvi|boddu|áigi)$/;
const SEG_CACHE = new Map();
function segAn(w) {  // pinnan jäsennykset: [{id, lemma, pos, sub, tag}]
  if (SEG_CACHE.has(w)) return SEG_CACHE.get(w);
  if (SEG_CACHE.size > 4000) SEG_CACHE.clear();
  const q = (x) => all("SELECT d.id AS id, d.sme_lemma AS lemma, d.pos AS pos, d.subtype AS sub, t.tag AS tag FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ?", [x]);
  let r = []; try { r = q(w.toLowerCase()); if (/^\p{Lu}/u.test(w)) r = r.concat(q(w)); } catch (e) { /* vanha data */ }
  try { r = r.concat(all("SELECT id, sme_lemma AS lemma, pos, subtype AS sub, '' AS tag FROM dictionary WHERE sme_lemma = ? AND pos IN ('Adv', 'Po', 'Pr', 'CC', 'CS', 'Pcle')", [w.toLowerCase()])); } catch (e) { /* vanha */ }
  SEG_CACHE.set(w, r); return r;
}
function segForm(id, tag) {
  const r = all("SELECT p.surface AS s FROM paradigms p JOIN tags t ON t.id = p.tag_id WHERE p.word_id = ? AND t.tag = ?", [id, tag]).map((x) => x.s);
  return r.find((x) => !/edje[nt]$/.test(x)) || r[0] || null;
}
function smeGrammar(text) {
  if (!text || typeof text !== "string" || typeof window !== "undefined" && window.NO_SE_MUOTO) return text;
  try { return text.split(/(?<=[.!?])(\s+)/).map((s) => (/\p{L}/u.test(s) ? smeGrammar1(s) : s)).join(""); } catch (e) { console.warn("smeGrammar", e.message); return text; }
}
function smeGrammar1(text) {
  const X = String((typeof window !== "undefined" && window.SEG_X) || "").split(","), on = (r) => !X.includes(r);
  const W = []; const re = /\[[^\]]*\]|[\p{L}\d][\p{L}\d'’-]*/gu; let m, last = 0;
  while ((m = re.exec(text))) { if (W.length) W[W.length - 1].gap = text.slice(last, m.index); W.push({ w: m[0], at: m.index, un: m[0][0] === "[", gap: "" }); last = m.index + m[0].length; }
  if (W.length < 2) { if (W.length && !W[0].un) W[0].an = segAn(W[0].w); else return text; }
  const head = W.length ? text.slice(0, W[0].at) : "", tail = text.slice(last);
  W.forEach((x) => { x.l = x.w.toLowerCase(); x.an = x.un ? [] : segAn(x.w); x.name = !x.un && x.at > 0 && /^\p{Lu}/u.test(x.w); });
  const has = (x, r) => !!x && x.an.some((a) => r.test(a.tag)), only = (x, r) => !!x && x.an.length > 0 && x.an.every((a) => r.test(a.tag));
  const isPos = (x, p) => !!x && x.an.some((a) => a.pos === p), brk = (i) => /[,;:()–]/.test(W[i]?.gap || "");
  const put = (x, s) => { if (!s) return; x.w = /^\p{Lu}/u.test(x.w) ? s.charAt(0).toUpperCase() + s.slice(1) : s; x.l = s.toLowerCase(); x.an = segAn(x.w); };
  const SUB = /^(ahte|go|jus|jos|muhto|dasgo|vaikko|mii|mat|gii|geat|maid|mas|man|gos|goas|vai|danin)$/;
  const cl = []; let k = 0; W.forEach((x, i) => { if (i && (brk(i - 1) || SUB.test(x.l))) k++; cl[i] = k; });
  const FIN = /^(Ind\+Pr[st]|Cond\+Prs|Pot\+Prs)\+(Sg|Du|Pl)\d$/, NOMN = /^(Sg|Pl)\+Nom$/;
  const verbAt = (x) => x && !x.un && !x.an.some((a) => /^(Adv|Pcle|CC|CS|Po|Pron|Num)$/.test(a.pos)) && x.an.find((a) => a.pos === "V" && (FIN.test(a.tag) || /^(Inf|PrfPrc|Actio\+Ess|Ind\+Pr[st]\+ConNeg|Imprt\+(Sg|Pl)2)$/.test(a.tag)));
  const LEAT = /^(lea|leat|lei|ledje|leai|leaba|leigga|lean|ledjen|ledjet|leimmet|leahppi|lehpet|leidde|livčče|livččen|livččii|leamaš|leamašan|leage|leago)$/, NEG = /^(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai|ale|allet|iige)$/;
  const PN = /^(mun|mon|don|son|moai|doai|soai|mii|dii|sii|gii|geat)$/;
  // 1. -edjen, -edjet: teksteissä käytetään muotoja -in, -it (fertejin, jurddašin)
  if (on("in")) W.forEach((x) => { if (/edje[nt]$/.test(x.l) && !/^ledje[nt]$/.test(x.l)) { const a = x.an.find((q) => /^Ind\+Prt\+Sg[12]$/.test(q.tag)); if (a) { const s = segForm(a.id, a.tag); if (s && s !== x.l) put(x, s); } } });
  // 2. Ajan ilmaukset: dán čavčča, mannan ija, boahtte geasi
  if (on("time")) W.forEach((x, i) => {
    const n = W[i + 1]; if (!n || !SEG_TIME[n.l] || !/^(dánin|dán|boahtte|diibmá|diimmá|mannan|dan)$/.test(x.l)) return;
    if (x.l === "dánin") put(x, "dán"); else if (/^dii[bm]má$/.test(x.l) && /^(idjan|vahkkun|eahkedin)$/.test(n.l)) put(x, "mannan");
    put(n, SEG_TIME[n.l]);
  });
  const isNom = (x) => x && !x.un && (has(x, NOMN) && isPos(x, "N") || PN.test(x.l) || x.name && !has(x, /Loc|Ill|Gen/));
  // Objektiksi: substantiivi ja sen määreet nominatiivista akkusatiiviin
  const toAcc = (j) => {
    const x = W[j], a = x.an.find((q) => q.pos === "N" && NOMN.test(q.tag)); if (!a || x.an.some((q) => /(Acc|Gen|Loc|Ill|Com|Ess|Attr)$/.test(q.tag) || q.pos === "V" && !(j > 0 && verbAt(W[j - 1]) && !/^(Inf|PrfPrc|Actio)/.test(q.tag)) || q.pos === "Adv") || SEG_TIMEN.test(a.lemma) || W[j - 1]?.l === "makkár") return false;
    const pl = a.tag.startsWith("Pl"), s = segForm(a.id, a.tag.replace("Nom", "Acc")) || segForm(a.id, a.tag.replace("Nom", "Gen")); if (!s) return false;
    let q = j - 1; const dets = []; while (q >= 0 && cl[q] === cl[j] && (isPos(W[q], "A") && has(W[q], /Attr$/) || (pl ? SEG_DET_PL : SEG_DET)[W[q].l])) dets.push(q--);
    if (SEG_NUM.test(W[j - 1]?.l || "")) return false;
    dets.forEach((d) => { const t = (pl ? SEG_DET_PL : SEG_DET)[W[d].l]; if (t) put(W[d], t); }); put(x, s); return true;
  };
  // 3. Objektin sija: transitiivisen verbin perässä (infinitiivi, 1.-2. persoona tai lauseessa jo subjekti)
  if (on("obj")) W.forEach((x, i) => {
    const v = verbAt(x); if (!v || !SEG.acc.has(v.lemma) || LEAT.test(x.l)) return;
    const inf = v.tag === "Inf" || has(x, /^Inf$/) && W.slice(Math.max(0, i - 4), i).some((y, q) => verbAt(y) && !y.un), p12 = /(Sg|Du|Pl)[12]$/.test(v.tag) && x.an.every((a) => a.pos !== "V" || !/3$/.test(a.tag));
    const subj = W.some((y, q) => q < i && cl[q] === cl[i] && isNom(y)), pc = /^(PrfPrc|Ind\+Pr[st]\+ConNeg|Actio\+Ess)$/.test(v.tag);
    if (!(inf || p12 || subj) || pc && !subj && !W.some((y, q) => q < i && /^(lean|leat|leimmet|in|it|eat|ehpet)$/.test(y.l))) return;
    if (pc && W[i + 1] && /^(olmmoš|dievdu|nisu|almmái|nieida|bárdni)$/.test(W[i + 1].l) && LEAT.test(W[i - 1]?.l || "")) return;  // lea oahppan olmmoš
    let j = i + 1; while (W[j] && j < i + 5 && cl[j] === cl[i] && (!isPos(W[j], "N") || only(W[j], /Ill$/) && /^(addit|muitalit|čájehit|sáddet|fállat|juohkit|buktit)$/.test(v.lemma)) && !W[j].un && !verbAt(W[j]) && !PN.test(W[j].l) && !LEAT.test(W[j].l) && !NEG.test(W[j].l)) j++;
    // Pronomini objektina: Bija dan beavddi vuollái
    { const p = W[i + 1], n = W[i + 2]; if (p && cl[i + 1] === cl[i] && /^(dat|dát|diet|duot)$/.test(p.l) && !(n && !brk(i + 1) && (isPos(n, "N") && !isPos(W[i + 3], "Po") && !has(n, /Loc|Ill/) || isPos(n, "A") || verbAt(n) || n.un || n.name))) { put(p, SEG_DET[p.l]); return; } }
    if (!W[j] || cl[j] !== cl[i] || W[j].un || W[j].name || !isPos(W[j], "N") || verbAt(W[j + 1]) && !brk(j) && !has(W[j + 1], /^Inf$/)) return;
    if (!toAcc(j)) return;
    while (W[j + 1] && /^(ja|dahje)$/.test(W[j + 1].l)) { let n = j + 2; while (W[n] && isPos(W[n], "A") && !isPos(W[n], "N")) n++; if (!W[n] || verbAt(W[n + 1]) || !toAcc(n)) break; j = n; }
  });
  // 4. Monikollinen nominatiivi yksikön verbin edellä on objekti: Gieđaid sáhttá bassat
  if (on("front") && W.length > 2) { const x = W[0], v = W[1]; if (only(x, /^Pl\+Nom$/) && isPos(x, "N") && /^(sáhttá|galgá|ferte|oažžu|máhttá|berre|sáhtii|galggai|fertii)$/.test(v.l) && W.slice(2, 6).some((y) => { const q = verbAt(y); return q && has(y, /^Inf$/) && SEG.acc.has(q.lemma); }) && !W.slice(2).some((y) => PN.test(y.l))) {
    if (/^(olmmoš|mánná|nuorra|bargi|oahppi|oahpaheaddji|sápmelaš|nisu|dievdu|almmái|nieida|bárdni|váhnen|boazosápmelaš)$/.test(x.an[0].lemma)) { const q = v.an.find((a) => /^Ind\+Pr[st]\+Sg3$/.test(a.tag)); if (q) put(v, segForm(q.id, q.tag.replace("Sg3", "Pl3"))); } else toAcc(0); } }
  // 5. leat monikkoon: Doppe leat guhkes gaskkat, Mis leat guokte biilla, Piera ja Máret leat
  if (on("leat")) W.forEach((x, i) => {
    const pl = SEG_LEAT[x.l]; if (!pl || pl === x.l) return;
    const B = W.map((y, q) => q).filter((q) => q < i && cl[q] === cl[i]), before = B.map((q) => W[q]);
    if (before.some((y) => /^(ii|eai)$/.test(y.l))) return;
    const S = before.filter((y) => (isNom(y) || !y.un && !y.an.length && before.some((z) => z.l === "ja")) && !isPos(y, "Adv"));
    if (S.length) {  // subjekti edellä
      const s0 = S[S.length - 1], adj = before[before.length - 1] === s0;
      if (S.length === 1 && adj && only(s0, /^Pl\+/) && isPos(s0, "N")) put(x, pl);
      else if (S.length >= 2 && adj && before.some((y) => y.l === "ja") && before.every((y) => isNom(y) || !y.un && !y.an.length || y.l === "ja" || has(y, /Attr$/) || SEG_DET[y.l])) put(x, pl);
      return;
    }
    if (!before.some((y) => has(y, /Loc$/) || isPos(y, "Adv") || isPos(y, "Po") || has(y, /(^|\+)(Gen|Ess)$/))) return;
    let j = i + 1; while (W[j] && cl[j] === cl[i] && j < i + 6 && !isPos(W[j], "N")) { if (SEG_NUM.test(W[j].l) && isPos(W[j + 1], "N") && !has(W[j + 1], /Loc|Ill|Com|Ess/) && !SEG_TIMEN.test(W[j + 1].an[0].lemma)) { put(x, pl); return; } if (verbAt(W[j]) && !/^leama/.test(W[j].l) || PN.test(W[j].l)) return; j++; }
    if (W[j] && cl[j] === cl[i] && only(W[j], /^Pl\+Nom$/)) put(x, pl);
  });
  // 5a. Pelkästään monikossa taipuva tekijä (juovllat, beassážat, headjat, buvssat): Juovllat bohtet fargga, Bohtetgo juovllat? (B170-166)
  if (on("plt")) { const plt = (y, r) => y && !y.un && isPos(y, "N") && y.an.filter((q) => q.pos === "N").every((q) => /^Pl\+/.test(q.tag) && /t$/.test(q.lemma) && has({ an: segAn(q.lemma) }, /^Pl\+Nom$/)) && has(y, r), S3 = /^(Ind\+Pr[st]|Cond\+Prs)\+Sg3$/;
    const p3 = (an) => { const q = an.find((z) => z.pos === "V" && S3.test(z.tag)); return q && !an.some((z) => z.pos === "V" && /\+Pl3$/.test(z.tag)) ? segForm(q.id, q.tag.replace("Sg3", "Pl3")) : null; };
    W.forEach((x, i) => { const v = W[i + 1]; if (!plt(x, /^Pl\+Nom$/) || !v || v.un || cl[i + 1] !== cl[i] || brk(i) || isPos(W[i - 1], "V") || has(W[i - 1], /Gen$/) && W[i - 1].l === "ovdal") return;
      if (v.l === "ii") put(v, "eai"); else if (!v.an.some((q) => q.pos === "N")) put(v, p3(v.an)); });
    const v = W[0], n = W[1]; if (v && n && !v.un && /go$/.test(v.l) && plt(n, /^Pl\+(Nom|Acc|Gen)$/)) { const an = segAn(v.l.slice(0, -2)), q = an.find((z) => /^(boahtit|álgit|nohkat|lahkonit|leat)$/.test(z.lemma)), s = q && p3(an);
      if (q) { if (s) put(v, s + "go"); const l = n.an.find((z) => z.pos === "N").lemma; if (n.l !== l) put(n, l); } } }
  // 5b. leat yksikköön, kun lauseessa ei ole mitään monikollista: Mus lea oahpahus, Dáinna lea sestojuvvon
  if (on("sg")) W.forEach((x, i) => {
    if (!/^(leat|ledje)$/.test(x.l) || W.some((y) => y.un)) return;
    const C = W.filter((y, q) => cl[q] === cl[i] && q !== i);
    if (W.some((y, q) => q < i && cl[q] === cl[i] && y.an.some((z) => z.pos === "V" && (FIN.test(z.tag) || /ConNeg$/.test(z.tag))))) return;  // dáidá leat = infinitiivi
    if (i === 0 || C.length < 2 || W[i - 1] && /^(ja|dahje|ii|in|it|eai|eat|ehpet|ean|eaba|sáhttá|sáhttet|galgá|galget)$/.test(W[i - 1].l)) return;
    if (C.some((y) => /^(ja|dahje|don|mii|dii|sii|moai|doai|soai|mat|geat|guđet|dat|dát|buot|ollu|olu|eanas|eanet|máŋga|moadde|galle|goabbat|nuppit|earát|muhtun|muhtin)$/.test(y.l) || SEG_NUM.test(y.l) || /^\d/.test(y.l) || !y.an.length || has(y, /^Pl\+Nom$|Pl[123]$|Du[123]$/) || isPos(y, "Num") || y.name)) return;
    if (!C.some((y) => only(y, /^Sg\+Nom$/) && isPos(y, "N"))) return;
    put(x, x.l === "leat" ? "lea" : "lei");
  });
  // 5c. Lukusana taipuu pääsanan mukana: viđa minuhtas, golmma gearddi
  if (on("num")) W.forEach((x, i) => {
    const G = { __proto__: null, okta: "ovtta", guokte: "guovtti", golbma: "golmma", njeallje: "njealji", vihtta: "viđa", guhtta: "guđa", "čieža": "čieža", gávcci: "gávcci", ovcci: "ovcci", logi: "logi" }[x.l], n = W[i + 1];
    if (!G || !n || n.un || brk(i) || !isPos(n, "N")) return;
    if (only(n, /^Sg\+(Loc|Ill|Com)$/) || x.l !== "guokte" && n.l === "gearddi") put(x, G);
  });
  // 6. Verbin rektio: Ill tai Loc (goargŋut lávdái, ballat beatnagis)
  if (on("gov")) W.forEach((x, i) => {
    const v = verbAt(x); if (!v || LEAT.test(x.l) || !x.an.every((a) => a.pos === "V")) return;
    const to = SEG.ill.has(v.lemma) ? "Ill" : SEG.loc.has(v.lemma) ? "Loc" : ""; if (!to) return;
    const from = to === "Ill" ? "Loc" : "Ill"; let j = i + 1;
    while (W[j] && j < i + 4 && cl[j] === cl[i] && !W[j].un && !isPos(W[j], "N") && (has(W[j], /(Attr|Gen)$/) || isPos(W[j], "Pcle"))) j++;
    const n = W[j], a = n && cl[j] === cl[i] && !n.un && n.an.find((q) => q.pos === "N" && new RegExp(`^(Sg|Pl)\\+${from}$`).test(q.tag));
    if (!a || n.an.some((q) => !new RegExp(`${from}$`).test(q.tag)) || /^\p{Lu}/u.test(a.lemma)) return;
    if (from === "Loc" && /^(iđit|eahket|beaivi|idja|jahki|vahkku|mánnu|áigi|diibmu)/.test(a.lemma)) return;
    const s = segForm(a.id, a.tag.replace(from, to)); if (s) put(n, s);
  });
  // 7. Adverbi -aččat: bargat beaivválaččat (daglig, päivittäin)
  if (on("adv")) W.forEach((x, i) => {
    if (!/^(beaivválaš|vahkkosaš|mánnosaš|mannosaš|jahkásaš|dábálaš)$/.test(x.l) || !verbAt(W[i - 1]) && !W.slice(0, i).some((y) => SEG.acc.has(verbAt(y)?.lemma)) || LEAT.test(W[i - 1]?.l || "") || !brk(i) && isPos(W[i + 1], "N")) return;
    put(x, x.l.replace(/š$/, "ččat").replace("mannos", "mánnos"));
  });
  // 8. Predikatiivi monikkoon: Sii leat duolvasat
  if (on("pred")) W.forEach((x, i) => {
    if (!/^(leat|ledje)$/.test(x.l)) return;
    const s = W[i - 1]; if (!s || cl[i - 1] !== cl[i] || !(s.l === "sii" || only(s, /^Pl\+Nom$/))) return;
    let j = i + 1; while (W[j] && cl[j] === cl[i] && isPos(W[j], "Adv") && !isPos(W[j], "A")) j++;
    const a = W[j]; if (!a || cl[j] !== cl[i] || a.un || W[j + 1] && !brk(j) && !/^(ja|muhto|dahje)$/.test(W[j + 1].l)) return;
    const q = a.an.find((y) => y.pos === "A" && /^(Sg\+Nom|Attr)$/.test(y.tag)); if (!q || a.an.some((y) => y.pos !== "A" || y.tag === "Pl+Nom")) return;  // smávvát on jo monikko (ei smávibut)
    const f = segForm(q.id, "Pl+Nom"); if (f) put(a, f);
  });
  // 9. Osoittava pronomini ja buorre taipuvat pääsanan mukaan: daid girjjiid, buorit biktasat, buori bargui
  if (on("agr")) W.forEach((x, i) => {
    const D = { __proto__: null, dat: ["dat", "dan", "daid"], dan: ["dat", "dan", "daid"], "dát": ["dát", "dán", "dáid"], "dán": ["dát", "dán", "dáid"], diet: ["diet", "dien", "dieid"], dien: ["diet", "dien", "dieid"], duot: ["duot", "duon", "duoid"], duon: ["duot", "duon", "duoid"], buorre: ["buorre", "buori", "buriid"], buori: ["buorre", "buori", "buriid"] }[x.l];
    if (!D || brk(i)) return;
    let j = i + 1; while (W[j] && j < i + 3 && !brk(j) && !W[j].un && has(W[j], /Attr$/) && !isPos(W[j], "N")) j++;
    const n = W[j]; if (!n || n.un || n.name || !n.an.length || !n.an.every((a) => a.pos === "N")) return;
    const b = /^buor/.test(x.l);
    if (only(n, /^Pl\+Nom$/)) { if (b) put(x, "buorit"); else if (x.l !== D[0] && !isPos(W[j + 1], "Po")) put(x, D[0]); }
    else if (only(n, /^Pl\+(Acc|Gen)$/)) put(x, D[2]);
    else if (only(n, /^Sg\+(Acc|Gen|Loc|Ill)$/) && x.l === D[0]) put(x, D[1]);
  });
  // 10. Persoonapronomini + leat: Dát lea, mun lean, sii ledje
  const LP = { __proto__: null, mun: ["lean", "ledjen"], don: ["leat", "ledjet"], son: ["lea", "lei"], mii: ["leat", "leimmet"], dii: ["lehpet", "leiddet"], sii: ["leat", "ledje"], dat: ["lea", "lei"], "dát": ["lea", "lei"] };
  if (on("pron")) W.forEach((x, i) => {
    const p = LP[x.l], v = W[i + 1]; if (!p || !v || brk(i)) return;
    const k = /^(lea|lean|leat|lehpet)$/.test(v.l) ? 0 : /^(lei|ledjen|ledjet|leimmet|leiddet)$/.test(v.l) ? 1 : -1; if (k < 0 || v.l === p[k]) return;
    if (/^(dat|dát|mii)$/.test(x.l) && (/^(leat|ledje)$/.test(v.l) || x.l === "mii" && /^(lea|lei)$/.test(v.l))) return;
    if (W[i - 1] && verbAt(W[i - 1]) && cl[i - 1] === cl[i]) return;  // dáidá mun leat
    put(v, p[k]);
  });
  // 11. Mus lea lohkan = mun lean lohkan (I have read)
  if (on("have")) W.forEach((x, i) => {
    const s = { __proto__: null, mus: ["mun", "lean"], dus: ["don", "leat"], sus: ["son", "lea"], mis: ["mii", "leat"], dis: ["dii", "lehpet"], sis: ["sii", "leat"] }[x.l], v = W[i + 1], y = W[i + 2]; if (!s || !v || !y || v.l !== "lea" || brk(i) || brk(i + 1)) return;
    const a = y.an.length && (y.l === "lohkat" || y.an.every((q) => q.pos === "V")) && y.an.find((q) => /^Ind\+Pr[st]\+Sg3$|^PrfPrc$/.test(q.tag) || y.l === "lohkat" && q.tag === "Inf"); if (!a || a.lemma === "leat") return;
    const f = segForm(a.id, "PrfPrc"); if (!f) return; put(x, s[0]); put(v, s[1]); put(y, f);
  });
  // 12. Relatiivi puuttuu: buoremus girji mun lean lohkan -> girji maid mun lean lohkan
  if (on("rel")) W.forEach((x, i) => {
    if (i < 2 || !/^(mun|don|son|mii|dii|sii)$/.test(x.l) || brk(i - 1) || !isPos(W[i - 1], "N") || !has(W[i - 1], /^(Sg|Pl)\+(Nom|Acc)$/) || W[i - 1].name) return;
    const v = W[i + 1], y = W[i + 2]; if (!v || !y || !LEAT.test(v.l) || !y.an.some((q) => q.tag === "PrfPrc" && (SEG.acc.has(q.lemma) || /^(lohkat|oaidnit|gullat|dahkat|oastit|čállit|borrat|deaivat|gávdnat|oažžut|ožžut|geavahit)$/.test(q.lemma)))) return;
    if (!W.some((z, q) => q < i - 1 && cl[q] === cl[i] && (LEAT.test(z.l) || verbAt(z) && FIN.test(verbAt(z).tag)))) return;
    if (W[i + 3] && cl[i + 3] === cl[i] && isPos(W[i + 3], "N")) return;
    x.w = `maid ${x.w}`;
  });
  // Vi snakker om ham og Mari = su ja Mari birra: birra viimeisen perään, ei ensimmäisen (B170-153)
  if (on("birra")) W.forEach((x, i) => {
    if (x.l !== "birra" || i < 1 || !/^(ja|dahje)$/.test(W[i + 1]?.l || "") || brk(i) || brk(i + 1) || /^(gean|man|maid|geaid)$/.test(W[i - 1].l)) return;
    let k = i + 2; while (W[k] && !brk(k) && k < i + 6 && (/^(mu|du|su|min|din|sin|iežas|iežan)$/.test(W[k].l) || has(W[k], /Attr$/)) && W[k + 1] && !/^(ja|dahje)$/.test(W[k + 1].l)) k++;
    const y = W[k]; if (!y || y.un || W[k + 1] && !brk(k)) return;
    const g = has(y, /^(Sg|Pl)\+Gen$/) && !y.an.some((a) => a.pos === "V") || /^(mu|du|su|min|din|sin)$/.test(y.l) || /^\p{Lu}/u.test(y.w);
    if (!g) return;
    x.w = ""; W[i - 1].gap = ""; y.w = `${y.w} birra`;
  });
  // 13. Antaa, kertoa, näyttää jollekin: muitalit munnje, addit ohppiide girjjiid
  const DITR = /^(addit|muitalit|čájehit|sáddet|fállat|lohpidit|dadjat|juohkit|buktit|vástidit|skeaŋket)$/, HUM = /^(oahppi|mánná|nieida|bárdni|gánda|eadni|áhčči|áhkku|áddjá|ustit|oahpaheaddji|olmmoš|bargi|nuorra|váhnen|oabbá|viellja|guossi|miellahttu|studeanta|turista|buohcci|sápmelaš)$/;
  if (on("ditr")) W.forEach((x, i) => {
    const v = verbAt(x); if (!v || !DITR.test(v.lemma) || !x.an.every((a) => a.pos === "V")) return;
    let j = i + 1; if (W[j] && PN.test(W[j].l) && !brk(i)) j++;
    const n = W[j], nn = W[j + 1]; if (!n || cl[j] !== cl[i] || brk(i)) return;
    const P = { __proto__: null, mu: "munnje", du: "dutnje", su: "sutnje", min: "midjiide", din: "didjiide", sin: "sidjiide" }[n.l];
    const J = /^(mu|du|su|min|din|sin)$/.test(n.l) && nn && !brk(j) && nn.an.find((q) => q.pos === "N" && /^(Sg|Pl)\+(Acc|Gen)$/.test(q.tag) && HUM.test(q.lemma)), J2 = W[j + 2];
    if (J && J2 && !brk(j + 1) && (/^(visot|buot|juoidá)$/.test(J2.l) || isPos(J2, "N") && has(J2, /^(Sg|Pl)\+Acc$/))) { const f = segForm(J.id, J.tag.slice(0, 3) + "Ill"); if (f) { put(nn, f); return; } }
    // muitalin su ja Mari birra: birra kuuluu molempiin, ei saaja (B170-153); muitalin sutnje ja Marii girjji birra ennallaan
    if (P && /^(ja|dahje|ge)$/.test(nn?.l || "") && !brk(j)) { const b = W.findIndex((q, k) => k > j + 2 && q.l === "birra"); if (b > 0 && W.slice(j + 2, b - 1).every((q) => PN.test(q.l) || has(q, /Attr$/)) && W.slice(j + 2, b).every((q, k) => !brk(j + 1 + k))) return; }
    if (P) { const free = !nn || brk(j) || cl[j + 1] !== cl[j] || !(isPos(nn, "N") && !has(nn, /^(Sg|Pl)\+Acc$/) || isPos(nn, "Po") || has(nn, /Attr$/) || nn.un || has(nn, /^(Sg|Pl)\+(Gen|Acc)$/)); if (free) put(n, P); return; }
    const a = n.an.find((q) => q.pos === "N" && /^(Sg|Pl)\+(Acc|Gen)$/.test(q.tag) && HUM.test(q.lemma)); if (!a || !n.an.every((q) => q.pos === "N" && /(Acc|Gen)$/.test(q.tag))) return;
    let k = j + 1; while (W[k] && cl[k] === cl[j] && !brk(k - 1) && has(W[k], /Attr$/) && !isPos(W[k], "N")) k++;
    if (!(W[k] && !brk(j) && /^(visot|buot|juoidá|dan|dien)$/.test(W[k].l) && !W[k + 1]) && (!W[k] || cl[k] !== cl[j] || brk(j)) || !/^(visot|buot|juoidá|dan|dien)$/.test(W[k].l) && !isPos(W[k], "N") || isPos(W[k], "N") && !has(W[k], /^(Sg|Pl)\+(Acc|Nom)$/) || isPos(W[k + 1], "Po") && W[k + 2]?.l !== "go") return;
    const f = segForm(a.id, a.tag.slice(0, 3) + "Ill"); if (f) put(n, f);
  });
  // 14. áigi, vejolašvuohta, vuoigatvuohta + verbi = infinitiivi (Mus ii leat áigi veahkehit)
  if (on("inf")) W.forEach((x, i) => {
    if (!i || brk(i - 1) || !/^(áigi|dilli|vejolašvuohta|vejolašvuođa|vuoigatvuohta|vuoigatvuođa|lohpi|lobi|dárbu|miella|mokta)$/.test(W[i - 1].l) || !x.an.length || !x.an.every((a) => a.pos === "V") || has(x, /^Inf$/)) return;
    if (!W.some((y, q) => q < i - 1 && LEAT.test(y.l) || q < i - 1 && verbAt(y))) return;
    const a = x.an.find((q) => /^Ind\+Prs\+Sg3$/.test(q.tag)), f = a && segForm(a.id, "Inf"); if (f) put(x, f);
  });
  // 15. boahtte vahku, mannan mánu (aika genetiivissä); leat vuordán diimmu
  if (on("time2")) W.forEach((x, i) => {
    const G = { __proto__: null, vahkus: "vahku", "mánus": "mánu", jagis: "jagi", geasis: "geasi", vahkkui: "vahku", jahkái: "jagi" }[x.l];
    if (G && /^(boahtte|mannan|diibmá|juohke)$/.test(W[i - 1]?.l || "") && !brk(i - 1)) put(x, G);
    if (x.l === "diimmus" && /^(vuordán|bargan|orron|čohkkán|vázzán|vuodján)$/.test(W[i - 1]?.l || W[i - 2]?.l || "") | (x.l === "diimmus" && /^(vuordán|bargan)$/.test(W[i - 2]?.l || ""))) put(x, "diimmu");
  });
  // 16. liikot musihkkii eambbo go valáštallamii
  if (on("cmp")) W.forEach((x, i) => {
    if (x.l !== "go" || !i || !/^(eambbo|eanet|buoret|buorebut|unnit)$/.test(W[i - 1].l) || !W.slice(Math.max(0, i - 6), i).some((y) => verbAt(y)?.lemma === "liikot")) return;
    if (W[i - 1].l === "buoret") put(W[i - 1], "buorebut"); else if (W[i - 1].l === "eanet") put(W[i - 1], "eambbo");
    const n = W[i + 1], a = n && !n.un && (!W[i + 2] || brk(i + 1)) && n.an.find((q) => q.pos === "N" && /^(Sg|Pl)\+(Nom|Acc|Gen)$/.test(q.tag)); if (a) put(n, segForm(a.id, a.tag.slice(0, 3) + "Ill"));
  });
  // 17. eat mana mii -> eat mana; smávva gilis -> unna gilis; vuolgit … vai ohcat -> ohcat
  if (on("misc")) W.forEach((x, i) => {
    const ng = { __proto__: null, mun: "in", don: "it", mii: "eat", dii: "ehpet" }[x.l];
    if (ng && i > 1 && W[i - 2].l === ng && has(W[i - 1], /ConNeg$/) && !brk(i - 1) && !brk(i - 2)) { x.w = ""; W[i - 1].gap = x.gap && x.gap !== " " ? "" : " "; if (x.gap === " ") x.gap = ""; return; }
    if (x.l === "buoridit" && i && (i === W.length - 1 || brk(i)) && W.slice(0, i).some((y) => has(y, /^Inf$/) || y.an.some((q) => q.pos === "V" && FIN.test(q.tag))) && !/^(sáhttá|sáhttit|galgá|galgat|áigu|áigut|ferte|fertet|ja|háliida|háliidit)$/.test(W[i - 1].l)) put(x, "buorebut");
    if (x.l === "smávva" && !brk(i) && only(W[i + 1], /^Sg\+/) && isPos(W[i + 1], "N")) put(x, "unna");
    if (x.l === "vai" && has(W[i + 1], /^Inf$/) && !has(W[i + 1], /Sg3$/) && W.slice(Math.max(0, i - 4), i).some((y) => y.an.some((q) => q.pos === "V" && /^(mannat|vuolgit|boahtit|vázzit|vuodjit|mearridit|lohpidit|figgat|geahččalit|háliidit)$/.test(q.lemma)))) { x.w = ""; x.gap = ""; }
    if (/^maŋŋ[aá]$/.test(x.l) && i > 1 && verbAt(W[i - 2])?.lemma === "ohcat" && W[i - 1].an.some((q) => q.pos === "N") && !brk(i - 1)) { x.w = ""; W[i - 1].gap = ""; const a = W[i - 1].an.find((q) => /^Sg\+(Acc|Gen)$/.test(q.tag)); if (a?.lemma === "boazu") put(W[i - 1], "bohccuid"); }
  });
  // 17b. dás jogas -> dán jogas; ... lei ovdal go. -> ovdal; veahkehit dii -> din; čoahkkin álggaha diibmu -> álgá; vaikko lea galmmas
  if (on("misc2")) W.forEach((x, i) => {
    const D = { __proto__: null, "dás": "dán", "dása": "dán", das: "dan", dasa: "dan" }[x.l], n = W[i + 1];
    if (D && n && !brk(i) && isPos(n, "N") && only(n, /^Sg\+(Loc|Ill)$/)) put(x, D);
    if (x.l === "go" && i === W.length - 1 && W[i - 1]?.l === "ovdal") { x.w = ""; W[i - 1].gap = ""; }
    const A = { __proto__: null, mun: "mu", don: "du", son: "su", mii: "min", dii: "din", sii: "sin" }[x.l], v = i && !brk(i - 1) && W[i - 1].an.find((q) => q.tag === "Inf" && SEG.acc.has(q.lemma));
    if (A && v && (!n || brk(i) || cl[i + 1] !== cl[i] || isPos(n, "Adv") && !verbAt(n)) && W.slice(0, i - 1).some((y, q) => cl[q] === cl[i] && isNom(y))) put(x, A);
    if (/^álggah(a|ii|it)$/.test(x.l) && (!n || brk(i) || /^(diibmu|dál|odne|ihttin|ikte|fargga)$/.test(n.l) || only(n, /^Sg\+Loc$/) && isPos(n, "N") && !W.slice(i + 1).some((y) => has(y, /^(Sg|Pl)\+Acc$/)))) put(x, { __proto__: null, a: "álgá", ii: "álggii", it: "álget" }[/h(a|ii|it)$/.exec(x.l)[1]]);
    if (/^(leat|ledje)$/.test(x.l) && n && /^(vaikko|go|jus|ahte|danin)$/.test(W[i - 1]?.l || "") && has(n, /^Pl\+Nom$/) && isPos(n, "A") && (!isPos(n, "N") || /^galbmasat$/.test(n.l)) && (!W[i + 2] || /^(olgun|siste|odne|dál|ikte|dáppe|doppe)$/.test(W[i + 2].l))) { const a = n.an.find((q) => q.pos === "A"), f = a && segForm(a.id, "Sg+Nom"); if (f) { put(x, x.l === "leat" ? "lea" : "lei"); put(n, f); } }
    if (/^buohkaid$/.test(x.l) && W[i + 2]?.l === "eallima" && /^(mu|du|su|min|din|sin|iežas|iežan)$/.test(n?.l || "")) { put(x, "olles"); n.w = ""; n.gap = ""; }
  });
  // 17c. Rinnastettu infinitiivi: mearride vuovdit fatnasa ja oastit; diehtá goas; ballat beatnagis; midjiide buohkaide; suhttan munnje
  if (on("misc3")) W.forEach((x, i) => {
    const n = W[i + 1];
    if (/^(ja|dahje)$/.test(x.l) && n && !brk(i)) {
      const a = n.an.length && !n.an.some((q) => /^(Adv|Pcle|Pron|CC|CS|A)$/.test(q.pos)) && n.an.find((q) => q.pos === "V" && /^Ind\+Prs\+(Sg3|Pl3)$/.test(q.tag));
      if (a && !has(n, /^Inf$/)) {
        const B = W.slice(0, i), iv = B.findLastIndex((y) => has(y, /^Inf$/)), mv = B.findIndex((y, q) => q < iv && cl[q] === cl[iv] && y.an.some((z) => z.pos === "V" && FIN.test(z.tag)));
        const mt = mv >= 0 && W[mv].an.filter((z) => z.pos === "V" && FIN.test(z.tag)).map((z) => z.tag);
        if (iv > 0 && mt && cl[iv] === cl[i] && !B.slice(iv + 1).some((y) => y.an.some((q) => q.pos === "V" && FIN.test(q.tag)) && !y.an.some((q) => q.pos === "N")) && !mt.some((z) => z === a.tag || a.tag.endsWith("Pl3") && /Pl3$/.test(z) && /Prs/.test(z))) { const f = segForm(a.id, "Inf"); if (f) put(n, f); }
      }
    }
    if (x.l === "go" && i && !brk(i - 1) && W[i - 1].an.some((q) => q.pos === "V" && q.lemma === "diehtit") && n && !/^(don|mun|son)$/.test(W[i - 1].l)) put(x, "goas");
    if (/^(lea|lean|leat)$/.test(x.l) && W[i - 2]?.l === "go" && W[i - 3]?.l === "rájes" && n && /^(mánná|mánát|unni|nuorra|nuorat|unnin|nuorran)$/.test(n.l)) put(x, { __proto__: null, lea: "lei", lean: "ledjen", leat: W[i - 1].l === "mii" ? "leimmet" : W[i - 1].l === "don" ? "ledjet" : "ledje" }[x.l]);
    if (x.l === "leat" && n && /^(árgges|iras|ballái|balus)$/.test(n.l) && W[i + 2] && isPos(W[i + 2], "N")) { const a = W[i + 2].an.find((q) => q.pos === "N" && /(Ill|Loc)$/.test(q.tag)), f = a && segForm(a.id, a.tag.slice(0, 3) + "Loc"); if (f) { put(x, "ballat"); n.w = ""; n.gap = ""; put(W[i + 2], f); } }
    if (x.l === "midjiide" && n && /^buohkaid$/.test(n.l) || x.l === "buohkaide" && n?.l === "mis" || x.l === "buot" && n?.l === "midjiide") { put(x, "midjiide"); put(n, "buohkaide"); }
    if (/^(bahá|suhtas|suhttan)$/.test(x.l) && n && !brk(i) && LEAT.test(W[i - 1]?.l || "")) { const P = { __proto__: null, mus: "munnje", muinna: "munnje", munnje: "munnje", dus: "dutnje", duinna: "dutnje", dutnje: "dutnje", sus: "sutnje", suinna: "sutnje", sutnje: "sutnje" }[n.l]; if (P) { put(x, "suhttan"); put(n, P); } }
  });
  // 17g. ovdal go mu, ovdal go Máhte -> ovdal mu; Gos guhkki lea dan? -> Man guhkki dat lea?; Galle olbmo bođii -> bohte (B170-064)
  W.forEach((x, i) => {
    const n = W[i + 1], y = W[i + 2]; if (x.l !== "ovdal" || n?.l !== "go" || !y || W[i + 3] && !brk(i + 2)) return;
    if (/^(mu|du|su|min|din|sin|munno|dudno|sudno)$/.test(y.l) || y.l.length > 3 && segAn(y.l.charAt(0).toUpperCase() + y.l.slice(1)).some((q) => q.sub === "Prop" && /^Sg\+(Gen|Acc)$/.test(q.tag) && lauseNameId(q.lemma))) { n.w = ""; n.gap = ""; if (y.l.length > 3) y.w = y.l.charAt(0).toUpperCase() + y.l.slice(1); }
  });
  if (W[0].l === "gos" && /^(guhkki|allat)$/.test(W[1]?.l || "") && LEAT.test(W[2]?.l || "")) put(W[0], "man");
  if (/^man$/.test(W[0].l) && W.length === 4 && /^(lea|lei)$/.test(W[2].l) && W[3].l === "dan" && isPos(W[1], "A")) { const v = W[2].l; put(W[2], "dat"); put(W[3], v); }
  if (W[0].l === "galle" && W[1]?.l === "olbmo" && W[2] && (!W[3] || !isNom(W[3]))) { const a = W[2].an.find((q) => q.pos === "V" && /^Ind\+Pr[st]\+Sg3$/.test(q.tag)); if (a) put(W[2], segForm(a.id, a.tag.replace("Sg3", "Pl3"))); }
  // 17i. Gean oaččui girji? -> Gii oaččui girjji? (kysytään tekijää, kun lauseessa ei ole muuta tekijää kuin perusmuotoinen esine)
  if (W[0].l === "gean" && W.length === 3 && W[1].an.some((q) => q.pos === "V" && /^(oažžut|fidnet|oččodit|njiedjat|geahpedit|čivgat|háhkat|viežžat|buktit|oastit|vuovdit|čállit|lohkat|gávdnat|váldit|borrat|juhkat|suoládit)$/.test(q.lemma) && /Sg3$/.test(q.tag))) {
    const o = W[2].an.find((q) => q.pos === "N" && q.sub !== "Prop" && q.tag === "Sg+Nom"), f = o && !W[2].name && !/^(eadni|áhčči|olmmoš|mánná|oahpaheaddji|gánda|nieida|bárdni|olmmái|nisu|doavttir|bussá|beana|ustit)$/.test(o.lemma) && (segForm(o.id, "Sg+Acc") || segForm(o.id, "Sg+Gen"));
    if (f) { put(W[0], "gii"); put(W[2], f); }
  }
  // 17j. ballat, iras + nimi: Mun ballen Máhtes (ei Máhte, Máhttii); diehtit + ihminen = dovdat (In dovdda du vielja; B170-068)
  W.forEach((x, i) => {
    const y = W[i + 1]; if (!y || brk(i)) return;
    if ((x.l === "iras" || x.an.some((q) => q.pos === "V" && q.lemma === "ballat")) && typeof lauseNameId === "function") { const a = segAn(y.w || y.l).find((q) => q.sub === "Prop" && /^Sg\+(Nom|Gen|Acc|Ill)$/.test(q.tag) && lauseNameId(q.lemma)) || segAn(y.l.charAt(0).toUpperCase() + y.l.slice(1)).find((q) => q.sub === "Prop" && /^Sg\+(Nom|Gen|Acc|Ill)$/.test(q.tag) && lauseNameId(q.lemma)), f = a && /^\p{Lu}/u.test(y.w || "") && segForm(a.id, "Sg+Loc"); if (f) y.w = f; }
    const v = x.an.find((q) => q.pos === "V" && q.lemma === "diehtit" && !/Inf/.test(q.tag)); if (!v) return;
    let j = i + 1; while (W[j] && !brk(j) && /^(mu|du|su|min|din|sin)$/.test(W[j].l)) j++;
    const o = W[j]; if (!o || W[j + 1] && !brk(j) || !o.an.some((q) => q.pos === "N" && /^Sg\+(Acc|Gen)$/.test(q.tag) && /^(eadni|áhčči|oabbá|viellja|áhkku|ádjá|eahki|čeahci|ustit|ránnjá|oahpaheaddji|doavttir|olmmái|nisu|gánda|nieida|eamit|isit)$/.test(q.lemma))) return;
    const d = segAn("dovdat").find((q) => q.lemma === "dovdat" && q.tag === "Inf"), f = d && segForm(d.id, v.tag); if (f) put(x, f);
  });
  // 17h. tulla, lähteä jonkun luota: boađán mu eatnis, Birehis -> mu eatni, Bireha luhtte (kuten -n luota; paikka ja sain Birehis ennallaan)
  W.forEach((x, i) => {
    const a = x.an.find((q) => /^Sg\+Loc$/.test(q.tag) && (q.pos === "N" && q.sub !== "Prop" || q.sub === "Prop" && x.name && typeof lauseNameId === "function" && lauseNameId(q.lemma))); if (!a || x.un || i < 1 || W[i + 1] && (brk(i) || W[i + 1].l === "ja")) return;
    if (a.sub !== "Prop" && !/^(eadni|áhčči|oabbá|viellja|áhkku|ádjá|eahki|čeahci|siessá|muoŧŧá|ustit|skihpár|ránnjá|doavttir|doaktár|bátnedoavttir|oahpaheaddji|báhppa|eamit|isit|bárdni|nieida|irgi|moarsi)$/.test(a.lemma)) return;
    let j = i - 1; while (j >= 0 && !brk(j) && cl[j] === cl[i] && (/^(mu|du|su|min|din|sin|iežan|iežat|iežas|dan|dán)$/.test(W[j].l))) j--;
    if (j >= 0 && (brk(j) || cl[j] !== cl[i])) return;
    while (j >= 0 && cl[j] === cl[i] && (PN.test(W[j].l) || W[j].name)) j--;
    if (j < 0 || !W[j].an.some((q) => q.pos === "V" && /^(boahtit|vuolgit|mannat)$/.test(q.lemma)) || W[i + 1]?.l === "luhtte") return;
    const g = segForm(a.id, "Sg+Acc") || segForm(a.id, "Sg+Gen"); if (!g) return; put(x, g); x.w = x.name ? x.w : g; x.w += " luhtte";
  });
  // Mun boađán dus -> du luhtte (tulla, lähteä jonkun luota)
  W.forEach((x, i) => { const g = { __proto__: null, mus: "mu", dus: "du", sus: "su", mis: "min", dis: "din", sis: "sin" }[x.l]; if (!g || !i || brk(i - 1) || W[i + 1] && !brk(i) && !W[i + 1].an.some((q) => q.pos === "Adv") || !W[i - 1].an.some((q) => q.pos === "V" && /^(boahtit|vuolgit)$/.test(q.lemma) && !/Inf/.test(q.tag))) return; x.w = `${g} luhtte`; });
  // 17e. Makkár + kohde + persoonapronomini + verbi: Makkár biilla don ostet? (kohde akkusatiivissa)
  if (/^makkár$/.test(W[0].l) && W.length > 3 && PN.test(W[2].l) && !LEAT.test(W[3].l) && verbAt(W[3])) { const a = W[1].an.find((q) => q.pos === "N" && q.tag === "Sg+Nom"); if (a) put(W[1], segForm(a.id, /^(boađ|bohte|bođi|orr?[uo])/.test(W[3].l) ? "Sg+Loc" : /^(man[an]|vuolg|vulg)/.test(W[3].l) ? "Sg+Ill" : "Sg+Acc")); }
  // 17d. Modaaliverbi + persoonamuoto = infinitiivi: sáhtán veahkeha -> veahkehit, háliida oastá -> oastit
  if (on("modal")) W.forEach((x, i) => {
    const v = x.an.find((q) => q.pos === "V" && /^(sáhttit|galgat|fertet|háliidit|áigut|máhttit|berret|dárbbašit|nagodit|geahččalit|lohpidit|mearridit)$/.test(q.lemma) && (FIN.test(q.tag) || /ConNeg$/.test(q.tag))); if (!v || x.an.some((q) => /^(Adv|Pcle|Pron|CC|CS)$/.test(q.pos)) || /^\p{Lu}/u.test(x.w) && typeof lauseNameId === "function" && lauseNameId(x.w)) return;  // Máhtte oastá biilla (nimi, ei máhttit)
    let j = i + 1; while (W[j] && j < i + 4 && !brk(j - 1) && cl[j] === cl[i] && !verbAt(W[j]) && (isPos(W[j], "Adv") || isPos(W[j], "Pcle") || PN.test(W[j].l))) j++;
    const n = W[j]; if (!n || brk(j - 1) || cl[j] !== cl[i] || has(n, /^Inf$/) || !n.an.length || !n.an.every((q) => q.pos === "V" || q.pos === "N" && /^oastá$/.test(n.l))) return;
    const a = n.an.find((q) => /^Ind\+Prs\+Sg3$/.test(q.tag)), f = a && a.lemma !== "leat" && segForm(a.id, "Inf"); if (f) put(n, f);
  });
  // 17e. Subjekti + infinitiivi ilman persoonamuotoa: bohccot ohcat biepmu -> ohcet, boazu ohcat -> ohcá
  if (on("fin")) W.forEach((x, i) => {
    const s = W[i - 1]; if (!s || brk(i - 1) || cl[i - 1] !== cl[i] || s.un || s.name || !isPos(s, "N") || !only(s, /^(Sg|Pl)\+Nom$/) || !has(x, /^Inf$/) || x.an.some((q) => q.pos !== "V" || /3$/.test(q.tag))) return;
    const c0 = W.findLastIndex((y, q) => q < i && /^(ja|muhto)$/.test(y.l));
    if (W.some((y, q) => q > c0 && q !== i && q !== i - 1 && cl[q] === cl[i] && (y.un || LEAT.test(y.l) || NEG.test(y.l) || y.an.some((q) => q.pos === "V" && FIN.test(q.tag))))) return;
    if (/(áigi|dilli|vuohta|lohpi|dárbu|miella|mokta|vuogas|doaivva|bargu|ulbmil|mihttu|lávdi)$/.test(s.l)) return;
    let b = i - 2; while (b >= 0 && cl[b] === cl[i] && !brk(b) && (has(W[b], /(Attr|Gen)$/) || SEG_DET[W[b].l])) b--;
    if (b >= 0 && cl[b] === cl[i] && !/^(ja|muhto|go|ahte|jus|dál|odne)$/.test(W[b].l)) return;
    const a = x.an.find((q) => q.tag === "Inf"), f = segForm(a.id, only(s, /^Pl/) ? "Ind+Prs+Pl3" : "Ind+Prs+Sg3"); if (f) put(x, f);
  });
  // 17f. čuohti oahppi; mannan vahkkoloahpa; lohkat doavttirin; Sáhtátgo don …?; soađi áigge; lean ilus go; seamma beaivvi go mun
  if (on("misc4")) W.forEach((x, i) => {
    const n = W[i + 1], p = W[i - 1];
    // haga jáhka -> jáhka haga (postpositio)
    if (x.l === "haga" && n && !brk(i) && isPos(n, "N") && (has(n, /^(Sg|Pl)\+(Gen|Acc)$/)) && !(p && !brk(i - 1) && has(p, /Gen$/) && isPos(p, "N"))) { let z = i + 1; while (W[z + 1] && !brk(z) && has(W[z], /Attr$/) && isPos(W[z + 1], "N")) z++; for (let q = i; q < z; q++) W[q].w = W[q + 1].w; W[z].w = "haga"; for (let q = i; q <= z; q++) W[q].l = W[q].w.toLowerCase(); }
    // gos bajásšaddetgo don -> gos don bajásšaddet: kysyvä sana riittää, ei -go
    if (/^(gos|goas|gosa|manne|mo|movt|maid|man)$/.test(x.l) && n && !brk(i) && /go$/.test(n.l) && !/^(go|leago|iigo)$/.test(n.l) && (i === 0 || /^(ja|muhto)$/.test(p?.l || "")) && !n.an.some((q) => q.pos !== "V")) { put(n, n.w.replace(/go$/, "")); if (W[i + 2] && !brk(i + 1) && /^(don|mun|son|mii|dii|sii)$/.test(W[i + 2].l)) { const a = n.w; put(n, W[i + 2].w); put(W[i + 2], a); } }
    if (/^(gii|mii|geat|guhte)$/.test(x.l) && i && n && !brk(i) && /\p{L}{3}go$/u.test(n.l) && !n.name && n.an.every((q) => q.pos === "V") && !/^\s*\?/.test(n.gap || "")) put(n, n.w.replace(/go$/, ""));
    // vuosttas ođđajagimánu(s) -> ođđajagimánu vuosttaš beaivvi; ođđajagemánu ovddemusas beaivin -> sama
    { const MON = /^(ođđajag[ei]mán|guovvamán|njukčamán|cuoŋománn?|miessemán|geassemán|suoidnemán|borgemán|čakčamán|golggotmán|skábmamán|juovlamán)n?u(s|in)?$/, ORD = { __proto__: null, vuosttas: "vuosttaš", "vuosttaš": "vuosttaš", ovddemusas: "vuosttaš", nuppi: "nuppi", nubbi: "nuppi", "goalmmát": "goalmmát", "njealját": "njealját", "viđát": "viđát", "guđát": "guđát" };
      const bare = (w) => w.replace("jagemán", "jagimán").replace(/(mán)n?u(s|in)$/, "$1u").replace(/mánnu$/, "mánu");
      if (ORD[x.l] && n && !brk(i) && MON.test(n.l) && !/^beai/.test(W[i + 2]?.l || "")) { const o = ORD[x.l]; put(x, bare(n.l)); put(n, `${o} beaivvi`); }
      else if (MON.test(x.l) && n && !brk(i) && ORD[n.l] && /^beai(vin|vvis|vve|vi)$/.test(W[i + 2]?.l || "") && !LEAT.test(p?.l || "")) { put(x, bare(x.l)); put(n, ORD[n.l]); put(W[i + 2], "beaivvi"); } }
    // Son válljejuvvui jođiheaddjin mannan čoahkkimis
    if (/^válljejuv/.test(x.l)) { if (p?.l === "su") put(p, "son"); if (n && !brk(i) && isPos(n, "N") && has(n, /^Sg\+(Nom|Ill)$/)) { const a = n.an.find((q) => q.pos === "N"), f = /^(jođiheaddj|ságajođiheaddj|presideant|ministt|lahtt|miellaht|hoavd|čálli|ovddasteaddj)/.test(n.l) && segForm(a.id, "Ess"); if (f) put(n, f); } }
    if (/^(diibmá|maŋimus|maŋimuš)$/.test(x.l) && /^(čoahkkimis|válggain|háve|vahkus)$/.test(n?.l || "")) put(x, "mannan");
    if (/^áigemearri$/.test(p?.l || "") && /^(manná|loahppá)$/.test(x.l)) { put(x, "nohká"); if (n?.l === "olggos" && !brk(i)) { n.w = ""; n.gap = ""; } }
    if (x.l === "eanet" && n && !brk(i) && isPos(n, "N")) { const a = n.an.find((q) => q.pos === "N" && /^Sg\+(Gen|Acc)$/.test(q.tag) && /(ddji|olmmoš|mánná|girji|viessu|oahppi|studeanta|gussa|boazu|ustit)$/.test(q.lemma)), f = a && (segForm(a.id, "Pl+Acc") || segForm(a.id, "Pl+Gen")); if (f) put(n, f); }
    // juhkat juoga -> juhkat juoidá (objekti)
    if (x.l === "juoga" && (p && !brk(i - 1) && p.an.some((q) => q.tag === "Inf" && /^(juhkat|borrat|dahkat|oastit|dadjat|oaidnit|gullat|lohkat|muitalit|geavahit|oahppat|čállit|jearrat|gávdnat|addit)$/.test(q.lemma)) || n && !brk(i) && /^(juhkat|borrat|dahkat|oastit|dadjat|oaidnit|gullat|lohkat|muitalit)$/.test(n.l))) put(x, "juoidá");
    if (/^seavdnjadas$/.test(x.l) && /^(šaddá|šattai|lea|lei)$/.test(p?.l || "")) put(x, "seavdnjat");
    if (/^(muhtimat|muhtumat)$/.test(x.l) && n && !brk(i) && has(n, /^Ind\+(Prs|Prt)\+Sg3$/) && !has(n, /Pl3$/)) put(x, "muhtun");
    if (x.l === "sisa" && n && !brk(i) && isPos(n, "N") && only(n, /^(Sg|Pl)\+Ill$/) && p && has(p, /^Ind/)) { x.w = ""; x.gap = ""; }
    if (/^(eará|iežá)$/.test(x.l) && n && !brk(i) && isPos(n, "V") && has(n, /^(Inf|Ind\+Prs\+Pl3)$/) && !isPos(n, "N")) { put(x, "earát"); const a = n.an.find((q) => q.tag === "Inf"), f = a && segForm(a.id, "Ind+Prs+Pl3"); if (f) put(n, f); }
    if (x.l === "iežá" && n && has(n, /Pl3$/)) put(x, "earát");
    // Dat jahki lei hui galbma dálvi -> Dan jagi lei
    if (x.l === "dat" && i === 0 && n && LEAT.test(W[2]?.l || "") && W.slice(3).some((y) => isPos(y, "N") && has(y, /^Sg\+Nom$/)) && !W.slice(3, 5).some((y) => /^(buorre|buoremus|guhkki|oanehaš|čáppat)$/.test(y.l))) { const f = { __proto__: null, jahki: "jagi", beaivi: "beaivvi", geassi: "geasi", "dálvi": "dálvvi", eahket: "eahkeda", idja: "ija", "čakča": "čavčča", "giđđa": "giđa", vahkku: "vahku" }[n.l]; if (f) { put(x, "dan"); put(n, f); if (W[3]?.l === "dan" && !isPos(W[4] || { an: [] }, "N")) { W[3].w = ""; W[3].gap = ""; } } }
    // ahte lea duohta / jáhke dasa leat duohta -> ahte dat lea duohta
    if (/^(ahte|dasa)$/.test(x.l) && n && /^(lea|leat|lei)$/.test(n.l) && /^(duohta|riekta|vejolaš)$/.test(W[i + 2]?.l || "") && p && p.an.some((q) => q.pos === "V")) { put(x, "ahte"); put(n, n.l === "lei" ? "lei" : "lea"); n.w = `dat ${n.w}`; }
    // jearai mus jus mun háliidin / mu birra háliidan -> háliidango (mun)
    { const J = W.slice(Math.max(0, i - 2), i).some((y) => /^(jearai|jerren|jearan|jearrá|jerre|jearrat)$/.test(y.l));
      const PT = { __proto__: null, mun: "Sg1", don: "Sg2", son: "Sg3", mii: "Pl1", dii: "Pl2", sii: "Pl3" }, GP = { __proto__: null, mu: "mun", du: "don", su: "son", min: "mii", din: "dii", sin: "sii" };
      const v = W[i + 2], fin = (vb, sb) => { const a = vb.an.find((q) => q.pos === "V" && FIN.test(q.tag)) || vb.an.find((q) => q.pos === "V"); if (!a) return null; const has1 = vb.an.some((q) => q.pos === "V" && FIN.test(q.tag) && q.tag.endsWith(PT[sb])); return has1 ? vb.l : segForm(a.id, `Ind+Prs+${PT[sb]}`); };
      if (J && x.l === "jus" && n && PT[n.l] && v && isPos(v, "V") && !/go$/.test(v.l)) { const f = fin(v, n.l); if (f) { const sb = n.l; put(x, `${f}go`); n.w = sb; v.w = ""; v.gap = ""; } }
      if (J && GP[x.l] && n?.l === "birra" && v && isPos(v, "V")) { const f = fin(v, GP[x.l]); if (f) { put(n, GP[x.l]); put(x, `${f}go`); v.w = ""; v.gap = ""; } }
      if (J && /^háliidedjengo$/.test(x.l) && n?.l === "mun") put(x, "háliidingo"); }
    if (/^náitalit$/.test(x.l) && p && !W.some((y) => y !== x && y.an.some((q) => q.pos === "V" && FIN.test(q.tag)))) { const pl = /^sii$/.test(p.l) || has(p, /^Pl\+Nom$/); if (W.slice(i).some((y) => /^(ikte|diibmá|mannan|ovddit)$/.test(y.l)) || !n) put(x, pl ? "náitale" : "náitalii"); }
    // ii dadjan juogage -> maidege
    if (/^(juogage|juoidáge)$/.test(x.l) && W.slice(0, i).some((y) => /^(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai)$/.test(y.l))) put(x, "maidege");
    if (/^guođohit$/.test(x.l) && /^(bohccot|sávzzat|gusat)$/.test(p?.l || "")) put(x, "guhtot");
    if (/^sáhttá$/.test(x.l) && n && !brk(i) && has(n, /^Inf$/) && W[0]?.l === "buohkat") put(x, "sáhttet");
    if (/^buohkat$/.test(x.l) && n?.l === "gii") { put(n, "geat"); if (W[i + 2]?.l === "lea") put(W[i + 2], "leat"); if (W[i + 3]?.l === "berošteaddji") put(W[i + 3], "berošteaddjit"); }
    if (/^mat$/.test(x.l) && p?.l === "buot" ) { put(x, "geat"); put(p, "buohkat"); }
    if (/^(ain|vuos|vel)$/.test(x.l) && (!n || brk(i)) && p && has(p, /^(PrfPrc)/) && W.slice(Math.max(0, i - 5), i).some((y) => /^(in|it|ii|ean|eat|ehpet|eai)$/.test(y.l)) && W.slice(Math.max(0, i - 5), i).some((y) => /^leat$/.test(y.l))) { const L = W.slice(0, i).map((y) => y.l).lastIndexOf("leat"); if (L >= 0 && !brk(L)) { W[L].w = W[L].w + " vel"; x.w = ""; x.gap = ""; } }
    if (/^midjiide$|^minguin$/.test(x.l) && p?.l === "oktavuođa") put(x, "minguin");
    // geat sáhttet hupmet sámegiela -> geat máhttet hupmat; sáhttet sámegiela -> máhttet
    if (/^(sáhtte|sáhttet|sáhttá|sáhtán|sáhtát|sáhttit|sáhte)$/.test(x.l) && n && !brk(i)) { const lg = /^(sámegiela|davvisámegiela|suomagiela|dárogiela|eaŋgalasgiela|ruoŧagiela)$/, h = /^(hupmet|hállet|hupmat|hállat|hupmá|hállá)$/.test(n.l); if (lg.test(n.l) || h && lg.test(W[i + 2]?.l || "")) { put(x, x.w.replace(/sáht/, "máht")); if (h) put(n, /^hup/.test(n.l) ? "hupmat" : "hállat"); } }
    if (x.l === "juovllat" && /^(ovdal|maŋŋel|maŋŋil)$/.test(p?.l || "")) put(x, "juovllaid");
    if (x.l === "go" && /^(ovdal|maŋŋel)$/.test(p?.l || "") && n?.l === "juovllat") { x.w = ""; x.gap = ""; put(n, "juovllaid"); }
    if (/^(geargat|gárvejuvvon)$/.test(x.l) && /^(leat|lea|lei)$/.test(p?.l || "") && !W.some((y) => PN.test(y.l) && cl[W.indexOf(y)] === cl[i]) && W.some((y, q) => q < i && /^(bargu|biebmu|viessu|girji|reive|prošeakta)$/.test(y.l))) put(x, "gárvvis");
    if (x.l === "šattai" && n?.l === "álggahan") { x.w = ""; x.gap = ""; put(n, "álggahuvvui"); }
    // váldit liegga biktasiiguin -> váldit mielde liegga biktasiid
    if (x.an.some((q) => q.lemma === "váldit") && !brk(i)) { let z = i + 1; while (W[z] && !brk(z) && has(W[z], /Attr$/) && z < i + 3) z++; const y = W[z], a = y && isPos(y, "N") && y.an.every((q) => q.pos !== "N" || /Com$|^Pl\+Loc$/.test(q.tag)) && y.an.find((q) => /^(Sg|Pl)\+Com$/.test(q.tag)); if (a && W[i + 1].l !== "mielde" && /^(bivttas|gáma|gáfe|niesti|biebmu|girji|ruhta|čáhci|liegga|fáhcca|gahpir|jáhkka|niibi)/.test(a.lemma)) { const f = segForm(a.id, a.tag.replace("Com", "Acc")) || segForm(a.id, a.tag.replace("Com", "Gen")); if (f) { put(y, f); x.w += " mielde"; } } }
    if (/^eallimen$/.test(x.l) && /^(olles|iežas|su)$/.test(p?.l || "")) put(x, "eallima");
    if (/^(iežas|su)$/.test(x.l) && p?.l === "olles" && n?.l === "eallima" || x.l === "su" && n?.l === "olles" && W[i + 2] && /^eallim(a|en)$/.test(W[i + 2].l)) { x.w = ""; x.gap = ""; }
    if (/^fiskárin$/.test(x.l)) put(x, "guolásteaddjin");
    // lei eatni juo dahkan -> lei eadni juo dahkan
    if (/^(lea|lei)$/.test(x.l) && n && !brk(i) && isPos(n, "N") && has(n, /^Sg\+(Gen|Acc)$/) && !has(n, /Nom$/) && W.slice(i + 2, i + 5).some((y, q) => has(y, /^PrfPrc$/) && cl[i + 2 + q] === cl[i]) && !W.some((y, q) => q < i && cl[q] === cl[i] && (PN.test(y.l) || has(y, NOMN))) && /^(eatni|áhči|oappá|vielja|áhku|ádjá|máná|gándda|nieidda)$/.test(n.l)) { const a = n.an.find((q) => q.pos === "N" && /^Sg/.test(q.tag)), f = a && segForm(a.id, "Sg+Nom"); if (f) put(n, f); }
    // geassit leat čuovgat -> lea
    if (x.l === "leat" && /^(geassit|geasset|geasis|dálvit|dálvet|dálvvis|čakčat|giđđat|odne|ihttin|dál|olgun|dáppe|doppe)$/.test(p?.l || "") && n && /^(čuovgat|seavdnjat|čoaskkis|liekkas|báhkas|galmmas|buorre|čáppat)$/.test(n.l) && !W.some((y, q) => cl[q] === cl[i] && q !== i - 1 && (has(y, /^Pl\+Nom$/) && isPos(y, "N") || PN.test(y.l)))) put(x, "lea");
    if (x.l === "čuođi" && LEAT.test(p?.l || "") && n && !brk(i) && isPos(n, "N") && !has(n, /Loc|Ill|Com/) && !(p && isPos(W[i + 2], "Po"))) put(x, "čuohti");
    if (/^vahkkoloah(ppan|pas)$/.test(x.l) && (!p || !brk(i - 1))) { if (/^(diibmá|mannan|maŋimus|boahtte)$/.test(p?.l || "")) { put(x, "vahkkoloahpa"); if (p.l !== "boahtte") put(p, "mannan"); } }
    if (x.l === "basi" && /^(maŋimus|mannan)$/.test(p?.l || "")) { put(p, "mannan"); put(x, "vahkkoloahpa"); }
    if (/^(stuđeret|studeret|studere|stuđere|lohkat|lohká|logan)$/.test(x.l) && n && !brk(i)) { const a = n.an.find((q) => q.pos === "N" && /^Sg\+(Nom|Ill|Gen|Acc)$/.test(q.tag) && /^(doavttir|doaktár|oahpaheaddji|báhppa|buohccidivššár|jurista|inšenevra|snihkkár|mánáidgárdeoahpaheaddji)$/.test(q.lemma)); if (a) put(n, segForm(a.id, "Ess")); }
    if (i === 0 && n && /^(mun|don|son|mii|dii|sii|moai|doai|soai)$/.test(n.l) && /^\s*\?/.test(tail) && !/go$/.test(x.l) && !/^(manne|goas|gos|mo|movt|maid|mii|gii|gosa|galle|man|makkár)$/.test(x.l) && x.an.some((q) => q.pos === "V" && FIN.test(q.tag) && !/^Pot/.test(q.tag))) { x.w += "go"; x.l += "go"; }
    if (/^(áigin|vuolde)$/.test(x.l) && /^(soađi|málmmisoađi|máilmmisoađi)$/.test(p?.l || "")) put(x, "áigge");
    if (/^(ilolaš|ilus|lihkolaš)$/.test(x.l) && LEAT.test(p?.l || "") && n && /^(ahte|go|dan)$/.test(n.l) && W[i + 2]) { put(x, "ilus"); if (n.l !== "go") put(n, "go"); }
    if (/^(seamma|seammá)$/.test(x.l) && W[i + 2] && (/^munin$/.test(W[i + 2].l) || W[i + 2].l === "mii" && W[i + 3]?.l === "mu")) { if (W[i + 2].l === "mii") { put(W[i + 2], "go"); put(W[i + 3], "mun"); } else W[i + 2].w = "go mun"; }
    // sihkar dat uksa lea -> ahte; nu buorre dan mun borren -> ahte; biebmu ledjen -> lei; gii mii lei -> gii lei; vuossárgii -> vuossárgga
    if (/^(dat|dan)$/.test(x.l) && n && !brk(i) && (p?.l === "sihkar" || W[i - 2]?.l === "nu" && p && (isPos(p, "A") || has(p, /^PrfPrc$/))) && (PN.test(n.l) || has(n, NOMN))) put(x, "ahte");
    if (/^(ledjen|lean)$/.test(x.l) && p && !brk(i - 1) && isPos(p, "N") && has(p, /^Sg\+Nom$/) && !W.some((y) => /^(mun|mon|ja)$/.test(y.l) && cl[W.indexOf(y)] === cl[i])) put(x, x.l === "ledjen" ? "lei" : "lea");
    if (x.l === "mii" && p?.l === "gii" && !brk(i - 1)) { x.w = ""; p.gap = x.gap && x.gap !== " " ? "" : " "; if (x.gap === " ") x.gap = ""; }
    if (/^(vuossárgii|maŋŋebárgii|gaskavahkkui|duorastahkii|bearjadahkii|lávvordahkii|sotnabeaivái)$/.test(x.l) && !W.some((y) => /^(gitta|rádjái)$|^(maŋid|sirdi|sirdo|sirdá|sirdaš|sirde|fárr)/.test(y.l) || y !== x && /(dat|daga|dagas|árga|árgga|árggas|bárgga|bárggas|bárga)$/.test(y.l))) put(x, { __proto__: null, "vuossárgii": "vuossárgga", "maŋŋebárgii": "maŋŋebárgga", gaskavahkkui: "gaskavahku", duorastahkii: "duorastaga", bearjadahkii: "bearjadaga", "lávvordahkii": "lávvordaga", "sotnabeaivái": "sotnabeaivvi" }[x.l]);
    { const PS = { __proto__: null, mun: "Sg1", don: "Sg2", son: "Sg3", mii: "Pl1", dii: "Pl2", sii: "Pl3" }[x.l];  // mun borrat -> borren, borran
      if (PS && n && !brk(i) && !/go$/.test(p?.l || "") && n.an.length && !n.an.some((q) => /^(Adv|A|Pron|Pcle|CC|CS|Po)$/.test(q.pos) || /Nom$/.test(q.tag)) && has(n, /^Inf$/) && !n.an.some((q) => q.tag.endsWith(PS)) && !W.some((y, q) => q !== i + 1 && cl[q] === cl[i] && (LEAT.test(y.l) || NEG.test(y.l) || y.an.some((z) => z.pos === "V" && FIN.test(z.tag))))) {
        const prt = W.some((y, q) => q < i && (/^(lei|ledje|ledjen|ledjet)$/.test(y.l) || y.an.length && y.an.every((z) => /^Ind\+Prt/.test(z.tag)))), a = n.an.find((q) => q.tag === "Inf"); put(n, segForm(a.id, `Ind+${prt ? "Prt" : "Prs"}+${PS}`)); } }
    if (x.l === "miella" && n && n.an.some((q) => q.lemma === "bossut")) put(x, "biegga");
  });
  // 18. oma: [omaa] iežas giela -> iežas; sin [own] -> iežaset; monikon omistaja: mánáin … iežaset
  if (on("own")) W.forEach((x, i) => {
    // mitt eget hus: mu iežas viesus -> iežan viesus; omassa talossani: [omassa] mu viesus, oapmi mu viessu -> iežan
    { const R = { __proto__: null, mu: "iežan", du: "iežat", min: "iežamet", din: "iežadet", sin: "iežaset", su: "iežas" }, p = W[i - 1], n = W[i + 1];
      const cap = (a, r) => (/^\p{Lu}/u.test(a) ? r[0].toUpperCase() + r.slice(1) : r);
      if (x.l === "iežas" && R[p?.l] && n && !brk(i)) { put(x, cap(p.w, R[p.l])); p.w = ""; p.gap = ""; }
      else if (R[n?.l] && W[i + 2] && !brk(i) && (/^\[?(oma\p{L}*|omi\p{L}*)\]?$/iu.test(x.w) || x.l === "oapmi")) { put(n, i ? R[n.l] : cap("A", R[n.l])); if (i) n.w = n.l; x.w = ""; x.gap = ""; }
    }
    if (/^\[(oma\p{L}*|omi\p{L}*|own|eg(en|et|ne))\]$/u.test(x.w)) {
      const p = W[i - 1], n = W[i + 1], R = { __proto__: null, mu: "iežan", du: "iežat", su: "iežas", min: "iežamet", din: "iežadet", sin: "iežaset" }[p?.l];
      if (R) { put(p, R); p.gap = ""; x.w = ""; } else if (n && /^iež/.test(n.l)) { x.w = ""; x.gap = ""; }
    }
    if (x.l === "iežas" && !W.some((y, q) => q < i && /^(son|su|sus|juohke|juohkehaš)$/.test(y.l)) && W.some((y, q) => q < i && (/^(sii|sis)$/.test(y.l) || isPos(y, "N") && y.an.every((a) => /^Pl\+(Nom|Loc)$|^Sg\+Com$/.test(a.tag)) && has(y, /^Pl\+(Nom|Loc)$/) && /^(buot|)$/.test(q ? (W[q - 1].l === "buot" ? "buot" : q === 0 ? "" : "x") : "")))) put(x, "iežaset");
  });
  // 19. Mus ii leat ustibat -> Mus eai leat ustibat (monikon nominatiivi: Mis eai leat … návccat, das eai leat sárrasat)
  if (on("eai")) W.forEach((x, i) => {
    const v = W[i + 1]; if (x.l !== "ii" || !v || !/^(leat|lean)$/.test(v.l) || !i || brk(i) || brk(i + 1)) return;
    const B = W.slice(0, i).filter((y, q) => cl[q] === cl[i]);
    if (!B.some((y) => has(y, /Loc$/) || /^(mus|dus|sus|mis|dis|sis|munnos|dudnos|sudnos|dáppe|doppe|dás|das|gos|dieppe|duoppe)$/.test(y.l)) || B.some((y) => isNom(y) || y.un)) return;
    let j = i + 2; while (W[j] && j < i + 5 && cl[j] === cl[i] && !W[j].un && !brk(j) && !isPos(W[j], "N") && !isPos(W[j], "V")) j++;
    const y = W[j]; if (!y || y.un || cl[j] !== cl[i] || !isPos(y, "N") || !y.an.some((a) => a.pos === "N" && a.tag === "Pl+Nom") || y.an.some((a) => a.pos === "V" || a.pos === "Adv" || /^Sg\+(Nom|Gen|Acc)$/.test(a.tag)) || isPos(W[j + 1], "Po")) return;
    put(x, "eai"); W.forEach((z, q) => { if (q > i && cl[q] === cl[i] && z.l === "iige") put(z, "eaige"); });
  });
  // 21. lea lahka gávpi -> lea gávppi lahka: postpositio substantiivin perään, substantiivi genetiiviin (skuvlla lahka)
  if (on("near")) W.forEach((x, i) => {
    if (x.l !== "lahka" || !i || brk(i) || !isPos(W[i - 1], "V") && !/^(mun|don|son|mii|dii|sii)$/.test(W[i - 1].l)) return;
    let j = i + 1; while (W[j] && j < i + 4 && !W[j].un && !brk(j) && !isPos(W[j], "N") && (isPos(W[j], "A") || /^(mu|du|su|min|din|sin|iežan|iežat|iežas|dan|dán|dat|dát|daid|dáid)$/.test(W[j].l))) j++;
    const y = W[j]; if (!y || y.un || !isPos(y, "N") || isPos(y, "V") && !has(y, /^Sg\+(Nom|Gen)$/)) return;
    const a = y.an.find((q) => q.pos === "N" && /^(Sg|Pl)\+(Nom|Gen|Acc)$/.test(q.tag)); if (!a) return;
    const s = has(y, /^(Sg|Pl)\+Gen$/) ? y.w : segForm(a.id, a.tag.slice(0, 2) + "+Acc"); if (!s) return;
    for (let k = i + 1; k < j; k++) if (/^(dat|dát)$/.test(W[k].l)) put(W[k], /^Pl/.test(a.tag) ? { __proto__: null, dat: "daid", "dát": "dáid" }[W[k].l] : { __proto__: null, dat: "dan", "dát": "dán" }[W[k].l]);
    const ws = W.slice(i + 1, j).map((q) => q.w).concat(s); W.slice(i, j).forEach((q, k) => { q.w = ws[k]; q.l = q.w.toLowerCase(); q.an = segAn(q.w); }); y.w = y.l = "lahka"; y.an = segAn("lahka");
  });
  // 20. ii X iige Y: toinen kielto samassa persoonassa (sanakirjan esimerkit: Mii eat máhte lohkat eatge čállit, Sii eai máhte
  // suomagiela, eaige eŋgelasgiela; In máhte njuiket, inge …), pronominin edellä sen persoonassa (Ii son inge mun boahtán)
  if (on("nor")) W.forEach((x, i) => {
    const NEG = /^(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai)(go)?$/, P = { __proto__: null, mun: "in", mon: "in", don: "it", son: "ii", moai: "ean", doai: "eahppi", soai: "eaba", mii: "eat", dii: "ehpet", sii: "eai" };
    let j = i - 1; while (j >= 0 && !NEG.test(W[j].l) && !/[;:]/.test(W[j].gap) && !/^(ahte|go|jus|muhto|vaikko)$/.test(W[j].l)) j--;
    const m = j >= 0 && NEG.exec(W[j].l); if (!m) return;
    if (x.l === "iige") { const s = P[W[i + 1]?.l] || m[1]; if (s !== "ii") put(x, s + "ge"); }
    // eat máhte lohkat ja eat čállit -> eatge čállit
    else if (x.l === m[1] && W[i - 1]?.l === "ja" && i - 1 > j) { W[i - 1].w = ""; W[i - 1].gap = ""; put(x, m[1] + "ge"); }
  });
  // 22. Minä ja veljeni, me ja Kari: kaksi tekijää, joista toinen minä = duaalin 1. persoona (Mun ja mu viellja manaime, Kari ja mun orru)
  if (on("du1")) { const o = /^(mu|su|du|min|din|sin)$/.test(W[0].l) && W[1]?.l !== "ja" ? 1 : 0, nm = (x) => x && !x.un && (x.name || x === W[0] && /^\p{Lu}/u.test(x.w) && !x.an.length || has(x, /^Sg\+Nom$/) && isPos(x, "N")); let e = -1;
    if (/^mun?$/.test(W[0].l) && W[1]?.l === "ja") { const q = /^(mu|du|su)$/.test(W[2]?.l || "") ? 3 : 2; if (nm(W[q])) e = q + 1; }
    else if (nm(W[o]) && W[o + 1]?.l === "ja" && W[o + 2]?.l === "mun") e = o + 3;
    const y = W[e], a = y && !brk(e - 1) && y.an.find((q) => q.pos === "V" && /^(Ind\+Pr[st]|Cond\+Prs)\+(Sg1|Sg3|Pl1|Du1)$/.test(q.tag)), t = a && segForm(a.id, a.tag.replace(/(Sg|Pl|Du)\d$/, "Du1"));
    if (t) { put(y, t); if (W[0].l === "mu" && W[1].l === "ja") put(W[0], "mun"); } }
  // 23. álggaha ilman kohdetta = álgá (Skuvla álgá juohke vuossárgga); Buorre juovllat = Buorit juovllat
  if (on("alg")) W.forEach((x, i) => { const n = W[i + 1]; if (x.l === "álggaha" && i && (!n || /^(juohke|diibmu|odne|ihttin|fas|dál|fargga)$/.test(n.l))) put(x, "álgá"); if (x.l === "buorre" && n?.l === "juovllat") put(x, "buorit"); });
  // 21. Tekijän oma: Mun logan iežan girjji, Viečča iežat biilla (ei mu, du), kun lauseen tekijä ja omistaja ovat sama 1. tai 2. persoona (B170-082).
  // Ei postposition edellä (mu lusa), ei sivulauseen tai toisen päälauseen tekijästä (… ja mu áhčči juhká)
  if (on("own")) W.forEach((x, i) => {
    const P = { __proto__: null, mu: "Sg1", du: "Sg2", min: "Pl1", din: "Pl2", munno: "Du1", dudno: "Du2" }[x.l], O = { __proto__: null, Sg1: "iežan", Sg2: "iežat", Pl1: "iežamet", Pl2: "iežadet", Du1: "iežame", Du2: "iežade" }[P];
    const n = W[i + 1]; if (!O || !i || !n || n.un || /^iež/.test(n.l) || brk(i) || !/^\s*$/.test(x.gap) || isPos(n, "Po") || isPos(n, "Pr")) return;
    let h = i + 1; while (h < W.length - 1 && !isPos(W[h], "N") && (isPos(W[h], "A") || isPos(W[h], "Num")) && !brk(h) && cl[h + 1] === cl[i]) h++;
    const known = W[h].an.length > 0; if (known && !isPos(W[h], "N") || known && only(W[h], /^((Sg|Pl)\+Nom|Ess)$/) || W[h].name && !known) return;
    const PN1 = { __proto__: null, Sg1: "mun", Sg2: "don", Pl1: "mii", Pl2: "dii", Du1: "moai", Du2: "doai" }[P], T = new RegExp(`^(Ind\\+Pr[st]|Cond\\+Prs|Pot\\+Prs)\\+${P}$`), I = new RegExp(`^Imprt\\+${P}$`);
    const C = W.map((y, k) => k).filter((k) => cl[k] === cl[i]), fin = (y) => has(y, T) || has({ an: segAn(y.l.replace(/go$/, "")) }, T);
    const pn = C.find((k) => W[k].l === PN1 && k < i), other = C.some((k) => k < i && k !== pn && PN.test(W[k].l) && W[k].l !== PN1);
    let v = -1;
    if (pn !== undefined && W[pn + 1]?.l !== "ja" && W[pn - 1]?.l !== "ja") v = C.find((k) => k < i && k !== pn && fin(W[k])) ?? -1;
    else if (pn === undefined && !other) { const f = C.find((k) => k < i && W[k].an.some((q) => q.pos === "V" && (FIN.test(q.tag) || /^Imprt/.test(q.tag)))); if (f !== undefined && (has(W[f], T) || f === C[0] && has(W[f], I)) && !C.some((k) => k < f && isNom(W[k]))) v = f; }
    if (v < 0 || C.some((k) => k > v && k < i && W[k].an.length && W[k].an.every((q) => q.pos === "V" && FIN.test(q.tag)) && !fin(W[k]))) return;
    const j = C.find((k) => k > v && k < i && W[k].l === "ja"); if (j !== undefined && C.some((k) => k > i + 1 && W[k].an.length && W[k].an.every((q) => q.pos === "V" && FIN.test(q.tag)))) return;
    put(x, O);
  });
  return (head + W.map((x) => x.w + x.gap).join("") + tail).replace(/ +([?!.,;:])/g, "$1");  // poistettu sana ei jätä väliä
}
