// Suomen muodot saamesta käännetyssä lauseessa: verbin rektio (odottaa + partitiivi, löytää + elatiivi, oppia + -maan),
// paikat, joissa ollaan -lla (kenttä, tie, saari), "oppilaiden pitää" ja "pihalla on lapsia". Verbi- ja paikkalistat on
// poimittu ihmisten kirjoittamasta suomesta (Kansalliskirjaston sanomalehtien sanaparit FNC1, 1990- ja 2000-luku: verbin
// jälkeisen sanan sija) ja tarkistettu käsin.
const FIN_GOV = {
  par: new Set(`etsiä tarkoittaa hallita noudattaa kaivata auttaa vastustaa yrittää harrastaa puolustaa kommentoida rakastaa harjoittaa kiinnostaa
    syyttää ihmetellä lähestyä arvostaa juoda pyörittää tavoitella kuvailla juhlia katsella pahoitella kuluttaa suosia suojella markkinoida pahentaa
    ylläpitää kokeilla vahingoittaa potea sairastaa muistella testata vääntää nopeuttaa tarkkailla kehitellä mainostaa onnitella rasittaa hakata sietää
    juhlistaa viihdyttää hillitä kiihdyttää koskettaa kritisoida ärsyttää hieroa hämmästellä kiehtoa hemmotella viritellä jahdata syventää piristää
    koputtaa heiluttaa katua painostaa huijata potkia elättää odottaa vihata pelätä kunnioittaa seurata kuunnella ajatella käyttää tarvita opiskella pelata
    haastatella uhata häiritä ikävöidä kehua moittia halata suudella toivoa vaatia edustaa koskea vaivata kalvaa pidättää opetella silittää
    raapia pidätellä polkaista kurjistaa jännittää tuijottaa vilkuilla tutkia valvoa ihailla edistää kehittää tukea vähentää keinuttaa hyväillä vartioida paimentaa metsästää pyydystää puhutella varoa vältellä kiusata`.split(/\s+/)),
  ela: new Set(`kertoa puhua luopua löytyä löytää keskustella kärsiä taistella nauttia huolehtia karata riippua neuvotella erota kieltäytyä vapauttaa
    varoittaa vapautua erottaa vetäytyä poistua poistaa tiedottaa hyötyä toipua haaveilla kiinnostua iloita herätä paeta kadota lähteä tulla palata pudota
    ilmoittaa juoda saada ottaa hakea noutaa pyytää vaatia ostaa vuotaa johtua irrottaa karkottaa häätää häädättää ryömiä madella nousta kuulla
    lukea pelastaa pelastua eksyä kaivaa huomauttaa muistuttaa päästä keksiä lohkaista leikata`.split(/\s+/)),
  ma: new Set(`joutua pyrkiä pystyä ryhtyä lähteä päästä pyytää kyetä suostua jäädä valmistautua mennä velvoittaa kehottaa ruveta auttaa oppia tyytyä
    sitoutua päätyä siirtyä pakottaa keskittyä saapua panna laittaa opetella innostua opettaa tarjoutua neuvoa jättää kannustaa kutsua houkutella lähettää
    ohjata havahtua tottua asettua haastaa tulla istua istahtaa käydä painostaa patistaa rohkaista yltyä varautua selviytyä usuttaa asettaa totuttaa`.split(/\s+/)),
  maAdj: new Set(`valmis halukas haluton innokas taipuvainen kykenemätön kyvytön kerkeä herkkä ahkera tottunut hyvä huono nopea hidas`.split(/\s+/)),
  tra: new Set(`muuttua tulla valita nimittää julistaa muuttaa tehdä kutsua osoittautua kasvaa synnyttää kouluttautua ehdottaa haukkua kääntää sanoa nimetä ajatella luulla pyrkiä tasoittaa kouluttaa ruveta hakea päästä jäädä opiskella mennä lähteä kehittyä leipoa`.split(/\s+/)),
};
// Paikat, joissa suomeksi ollaan -lla (yhdyssanan loppuosanakin: urheilukentällä, etelärannikolla)
const FIN_ADE = /(.paikka|kirkonkylä|matka|loma|tauko|kurssi|luento|retki|leiri|festivaali|oppitunti|nettisivu|sivusto|kotisivu|puoli|venäjä|kenttä|(^|[a-zäö])tie|seutu|markkinat|saari|tori|rata|paikkakunta|(^|näyttämö|pää|esiintymis)lava|maaseutu|tehdas|lähistö|katu|rannikko|ranta|rinne|kynnys|telakka|asema|työmaa|lattia|näyttämö|hautausmaa|maapallo|sohva|latu|terassi|maatila|kampus|vuori|aukio|penkki|parveke|pihamaa|piha|valkokangas|pysäkki|tontti|varikko|kaista|alue|polku|laidun|nurmi|nurmikko|niitty|aavikko|tasanko|ylänkö|kukkula|mäki|kaatopaikka|leirintäalue|vesistöalue|kannas|väylä|koski|etuala|taka-ala|tunturimaa|saamenmaa|lapinmaa|tapahtumapaikka|leiripaikka|klinikka|kirpputori|planeetta|retki|reitti)$/;
const FIN_ADE_NOT = /^(välimeri|teollisuuslaitos|perse.*|puoli|asema|alue|.*vuosipuoli|makuualue)$/;
// Liike näihin on -an/-iin (mennä rantaan) ja lähtö penkistä -sta
const FIN_ADE_LOC = /(ranta|koski|vuori|penkki)$/;
// Kertominen paikassa (kertoa kaupungissa): paikan nimi ei ole aihe
const FIN_TALK = new Set(["kertoa", "puhua", "keskustella", "ilmoittaa", "tiedottaa", "kuulla", "lukea", "haaveilla", "nauttia", "taistella", "neuvotella", "huolehtia", "tulla", "kadota"]);
// Ajan ilmaukset (dan beaivvi = sinä päivänä, dán jagi = tänä vuonna, geasi = kesällä): saamen lemma -> [sija, yksikkö, monikko]
const FIN_TIME = { __proto__: null, beaivi: ["Ess", "päivänä", "päivinä"], idja: ["Ess", "yönä", "öinä"], eahket: ["Ess", "iltana", "iltoina"], "iđit": ["Ess", "aamuna", "aamuina"], jahki: ["Ess", "vuonna", "vuosina"],
  "mánnu": ["Ine", "kuussa", "kuukausina"], vahkku: ["Ade", "viikolla", "viikkoina"], geassi: ["Ess", "kesänä", "kesinä"], "dálvi": ["Ess", "talvena", "talvina"], "čakča": ["Ess", "syksynä", "syksyinä"],
  "giđđa": ["Ess", "keväänä", "keväinä"], "áigi": ["Ess", "aikana", "aikoina"], vahkkoloahppa: ["Ess", "viikonloppuna", "viikonloppuina"], "beassážat": ["Ess", "pääsiäisenä", "pääsiäisinä"], juovllat: ["Ess", "jouluna", "jouluina"] };
const FIN_SEASON = { __proto__: null, geassi: "kesällä", "dálvi": "talvella", "čakča": "syksyllä", "giđđa": "keväällä" };
const FIN_DEM_TIME = { __proto__: null, dan: ["sinä", "siinä", "sillä"], "dán": ["tänä", "tässä", "tällä"], duon: ["tuona", "tuossa", "tuolla"], dien: ["sinä", "siinä", "sillä"] };
// Relatiivipronomini substantiivin perässä (olbmot mat = ihmiset, jotka)
const FIN_REL = { __proto__: null, mii: { "Sg.Nom": "joka", "Pl.Nom": "jotka", "Sg.Gen": "jonka", "Pl.Gen": "joiden", "Sg.Acc": "jonka", "Pl.Acc": "jotka", "Sg.Loc": "jossa", "Pl.Loc": "joissa", "Sg.Ill": "johon", "Pl.Ill": "joihin", "Sg.Com": "jolla", "Pl.Com": "joilla" },
  gii: { "Sg.Nom": "joka", "Pl.Nom": "jotka", "Sg.Gen": "jonka", "Pl.Gen": "joiden", "Sg.Acc": "jonka", "Pl.Acc": "jotka", "Sg.Loc": "jolla", "Pl.Loc": "joilla", "Sg.Ill": "jolle", "Pl.Ill": "joille", "Sg.Com": "jonka kanssa", "Pl.Com": "joiden kanssa" } };
const FIN_OMA = { __proto__: null, "Sg+Nom": "oma", "Sg+Gen": "oman", "Sg+Par": "omaa", "Sg+Ine": "omassa", "Sg+Ela": "omasta", "Sg+Ill": "omaan", "Sg+Ade": "omalla", "Sg+Abl": "omalta", "Sg+All": "omalle", "Sg+Ess": "omana", "Sg+Tra": "omaksi",
  "Pl+Nom": "omat", "Pl+Gen": "omien", "Pl+Par": "omia", "Pl+Ine": "omissa", "Pl+Ela": "omista", "Pl+Ill": "omiin", "Pl+Ade": "omilla", "Pl+Abl": "omilta", "Pl+All": "omille", "Pl+Ess": "omina", "Pl+Tra": "omiksi" };
// Persoonaton pakko: tekijä genetiivissä, verbi aina yksikön 3. persoonassa (oppilaiden pitää, lasten täytyy)
const FIN_NEC = /^(pitää|täytyä|kannattaa|tarvita|kuulua)$/;
const FIN_NEC_LEMMA = new Set(["galgat", "fertet", "berret", "bearrat", "gánnáhit", "gánnáhallat"]);
const FIN_MUOTO_F = new Map();
function finMuotoForms(word, pos) {
  const k = pos + word;
  if (!FIN_MUOTO_F.has(k)) {
    if (FIN_MUOTO_F.size > 3000) FIN_MUOTO_F.clear();
    const r = all("SELECT forms FROM fin_forms WHERE word = ? AND pos = ?", [word, pos])[0];
    FIN_MUOTO_F.set(k, r ? Object.fromEntries(r.forms.split(";").map((x) => { const i = x.indexOf("="); return [x.slice(0, i), x.slice(i + 1).split("/")]; })) : null);
  }
  return FIN_MUOTO_F.get(k);
}
function sentFinForms(toks) {
  if (settings.lang !== "fin" || settings.ocrFrom !== "sme" || ocrTo() !== "fin" || window.NO_FIN_MUOTO) return;
  const on0 = (r) => !(window.FIN_X || "").split(",").includes(r);
  const low = (t) => (t?.clean || "").toLowerCase(), cur = (t) => t?.opts?.[t.choice || 0] || "";
  const set = (t, x) => { if (!x || t.fixed || x === cur(t)) return; t.opts = [x, ...(t.opts || []).filter((o) => o !== x)]; t.choice = 0; t.ruleLock = true; };
  const numVal = (t) => { if (!t) return 0; if (/^\d+$/.test(t.t?.replace(/[.,;:!?]+$/, "") || "")) return Number(t.t.replace(/\D/g, "")); return t.ctx?.pos === "Num" && !/^(okta|ovtta|ovttain|ovttas|oktii)$/.test(low(t)) ? 2 : 0; };
  const stop = (t) => /[,.;:!?]/.test(t?.punct || "");
  // Nimisanan suomenkielinen taivutustaulu, jossa nykyinen teksti on, ja sen avain
  const nom = (t) => {
    if (t._mf && t._mfw === cur(t)) return t._mf;
    const c = t?.ctx, w = cur(t).replace(/,$/, ""); let out = null;
    if (c && w && c.pos !== "V") for (const f of [c.f, ...(c.alts || [])]) {
      if (!f) continue;
      const p = c.prefix || "", keys = Object.keys(f).filter((k) => /^(Sg|Pl)\+/.test(k) && p + f[k] === w);
      if (keys.length) { out = { f, p, key: keys.includes(t.finKey) ? t.finKey : keys[0], keys, base: f["Sg+Nom"] || "" }; break; }
    }
    t._mf = out; t._mfw = w;
    return out;
  };
  const inflect = (t, key) => { const n = nom(t); if (!n?.f[key] || t.fixed) return false; const cap = /^\p{Lu}/u.test(cur(t)) && !/^\p{Lu}/u.test(n.f[key]); set(t, n.p + (cap ? capitalize(n.f[key]) : n.f[key]) + (/,$/.test(cur(t)) ? "," : "")); t.finKey = key; return true; };
  // Koko lauseke samaan sijaan: määreet heti sanan edellä (adjektiivi, osoittava tai indefiniittipronomini)
  const phrase = (i, key, from) => {
    if (!inflect(toks[i], key)) return false;
    for (let j = i - 1; j >= 0 && !stop(toks[j]); j--) {
      const c = toks[j].ctx, n = nom(toks[j]); if (/^A\.(Sg|Pl)\.Nom$/.test(toks[j].tg || "") && !/Nom$/.test(from)) break;  // predikatiivi ei ole määrite (leat dehálaččat boazodollui)
      if (!(c?.pos === "A" || (c?.pos === "Pron" && c.subtype !== "Pers" && c.subtype !== "Rel" && c.subtype !== "Refl")) || !n || !(n.keys.includes(from) || n.key === from)) break;
      if (!inflect(toks[j], key)) break;
    }
    return true;
  };
  // Verbin suomenkielinen perusmuoto nykyisestä tekstistä
  const verb = (t) => {
    if (t?.ctx?.pos !== "V" || !cur(t)) return null;
    if (t._vf && t._vfw === cur(t)) return t._vf;
    const r = all("SELECT finnish_translation AS fin FROM dictionary WHERE sme_lemma = ? AND pos = 'V' AND finnish_translation <> ''", [t.ctx.lemma]);
    const w = cur(t).split(" ")[0].replace(/,$/, ""); let out = { base: "", f: null, key: t.ctx.tagOf?.get(cur(t).replace(/,$/, "")) || "" };
    for (const b of [...new Set(r.flatMap((x) => splitList(x.fin).map((y) => y.replace(/\s*\([^)]*\)/g, "").trim().split(" ")[0])))]) {
      const f = finMuotoForms(b, "V"), ks = f ? Object.keys(f).filter((q) => f[q].includes(w)) : [], k = ks.find((q) => out.key && q === out.key.replace("Ind+", "")) || ks[0];
      if (k) { out = { base: b, f, fk: k, key: out.key }; break; }
    }
    t._vf = out; t._vfw = cur(t);
    return out;
  };
  // Virke osalauseiksi: välimerkki tai sidesana + persoonamuoto
  const SUB = /^(ahte|go|jus|jos|vai|muhto|dasgo|vaikko|amas|amaset|mii|mat|gii|geat|maid|mas|man|gos|goas|manne)$/;
  const cl = []; let k = 0;
  toks.forEach((t, i) => { if (i && (stop(toks[i - 1]) || SUB.test(low(t)))) k++; cl[i] = k; });
  const p0 = (i) => toks[i - 1], L0 = (x) => x?.ctx?.lemma || "";
  const fin = (t) => /^(Ind|Cond|Pot)\+.*(Sg|Pl|Du)\d$/.test(verb(t)?.key || "");
  const isNeg = (t) => smeNeg(low(t));
  // 0. Taipumaton fraasi tai muodoton käännös (sogŋostalai = "olla kosija", lávejit = "olla tapana"): saman verbin toinen
  // yksisanainen suomennos oikeassa muodossa (kosiskeli, tapaavat)
  toks.forEach((t) => {
    if (t.fixed || t.ctx?.pos !== "V" || !t.tg || !/^V\.(Prs|Prt)\.(Sg|Pl)\d$/.test(t.tg) || !cur(t)) return;
    if (/(ko|kö|han|hän|kin|kaan|kään|pa|pä)$/.test(cur(t)) || FIN_NEC_LEMMA.has(t.ctx.lemma)) return;
    const k = t.tg.slice(2).replace(".", "+"), first = cur(t).split(" ")[0], v = verb(t);
    if (v.f && v.fk !== "Inf" || (!v.f && !/ /.test(cur(t)) && [...(t.ctx.tagOf || [])].some(([x, y]) => x === cur(t) && y))) return;
    if (v.f?.[k] && !/ /.test(cur(t))) { set(t, v.f[k][0]); return; }
    if (/ /.test(cur(t)) && !/^(olla|antaa|saada|tehdä|pitää|joutua|tulla)$/.test(first) && !finMuotoForms(first, "V")) return;
    const r = all("SELECT finnish_translation AS fin FROM dictionary WHERE sme_lemma = ? AND pos = 'V' AND finnish_translation <> ''", [t.ctx.lemma]);
    for (const b of r.flatMap((x) => splitList(x.fin).map((y) => y.replace(/\s*\([^)]*\)/g, "").trim()))) {
      const f = !/ /.test(b) && finMuotoForms(b, "V"); if (f?.[k]) { set(t, f[k][0]); return; }
    }
  });
  toks.forEach((t, i) => {
    const v = verb(t); if (!v) return;
    const same = (j) => j >= 0 && j < toks.length && cl[j] === cl[i];
    // 1. pitää, täytyy, kannattaa: tekijä genetiiviin, verbi yksikön 3. persoonaan
    if (FIN_NEC.test(v.base) && FIN_NEC_LEMMA.has(t.ctx.lemma) && fin(t) && !t.fixed && !toks.some((x, q) => cl[q] === cl[i] && /uvvot$/.test(low(x)))) {  // koulu pitää lopettaa: passiivissa ei tekijää
      const m = /^(Prs|Prt|Cond)\+/.exec(v.fk || ""), sg3 = m && v.f[`${m[1]}+Sg3`]?.[0];
      let s = i - 1; while (same(s) && !["N", "Pron"].includes(toks[s].ctx?.pos) && !toks[s].name && toks[s].ctx?.pos !== "V") s--;
      const st = same(s) ? toks[s] : null, n = st && nom(st), srcNom = (st?.ctx?.tags || []).some((x) => /(^|\+)Nom$/.test(x));
      if (sg3 && n && st.ctx.pos === "N" && srcNom && /\+Nom$/.test(n.key)) { if (phrase(s, n.key.replace("Nom", "Gen"), n.key)) set(t, sg3); }
      else if (sg3 && n && st.ctx.pos === "Pron" && srcNom && n.keys.some((x) => /\+Nom$/.test(x))) { if (inflect(st, n.keys.find((x) => /\+Nom$/.test(x)).replace("Nom", "Gen"))) set(t, sg3); }
      else if (sg3 && /Pl3$/.test(v.fk)) { const p = SME_FIN_GEN[low(st)]; if (p) { set(st, /^\p{Lu}/u.test(cur(st)) ? capitalize(p) : p); set(t, sg3); } else if (!st || !srcNom) { const h = v.base === "kannattaa" ? sg3 : `heidän ${sg3}`; if (!st) set(t, h); } }
    }
    // Infinitiiviksi jäsennetty sana ei saa jäädä persoonamuotoon (Máhttá go oktage veahkehit = osaako kukaan auttaa)
    if (on0("inf") && (t.tg === "V.Inf" || !t.tg && toks.slice(Math.max(0, i - 4), i).some((x, q, a) => /^(máhttit|sáhttit|galgat|fertet|áigut|háliidit|oažžut|berret)$/.test(x.ctx?.lemma || "") && !a.slice(q).some((y) => stop(y) || y.ctx?.pos === "V" && y !== x))) && !t.fixed && /^(Prs|Prt)\+(Sg|Pl)\d$/.test(v.fk || "") && v.f.Inf?.[0] && !/ /.test(cur(t))) { set(t, v.f.Inf[0]); v.fk = "Inf"; }
    // 2. Infinitiivi hallitsevan verbin mukaan: oppia lukemaan, joutua odottamaan (yhteys: lähin verbi vasemmalla)
    if (v.fk === "Inf" && v.f["InfMa+Ill"]) {
      let j = i - 1; while (same(j) && toks[j].ctx?.pos !== "V" && !(toks[j].ctx?.pos === "A" && j === i - 1)) j--;
      const g = same(j) ? toks[j] : null, gv = g && verb(g);
      const ma = gv ? FIN_GOV.ma.has(gv.base) : g && FIN_GOV.maAdj.has(nom(g)?.base || "") && toks.slice(0, j).some((x, q) => cl[q] === cl[i] && SME_LEAT.has(x.ctx?.lemma)) && !/^(hyvä|huono)$/.test(nom(g)?.base || "");
      if (ma) set(t, v.f["InfMa+Ill"][0]);
      // Rinnastettu infinitiivi samaan muotoon (oppia lukemaan ja kirjoittamaan)
      else if (gv?.fk === "InfMa+Ill" && same(i - 1) && /^(ja|dahje)$/.test(low(toks[i - 1]))) set(t, v.f["InfMa+Ill"][0]);
    }
  });
  // Hallitseva verbi nimisanalle: lähin verbi vasemmalla samassa osalauseessa (ei leat, jos sen jälkeen on partisiippi), muuten oikealla
  const governor = (i) => {
    for (let j = i - 1; j >= 0 && cl[j] === cl[i]; j--) if (toks[j].ctx?.pos === "V") return j;
    for (let j = i + 1; j < toks.length && cl[j] === cl[i]; j++) if (toks[j].ctx?.pos === "V" && !SME_LEAT.has(toks[j].ctx.lemma)) return j;
    return -1;
  };
  toks.forEach((t, i) => {
    const c = t.ctx, tags = c?.tags || []; if (!c || t.fixed || t.name || c.pos === "V") return;
    const n = nom(t); if (!n || !["N", "Pron"].includes(c.pos)) return;
    const next = toks[i + 1], gi = governor(i), g = gi >= 0 ? toks[gi] : null, gv = g && verb(g);
    const modifies = !stop(t) && next && ["N", "A", "Po", "Num"].includes(next.ctx?.pos);
    const src = (re) => tags.some((x) => re.test(x));
    // 3. Objekti partitiiviin (potkia palloa, odottaa bussia), kun verbi vaatii sen
    if (n.key === "Sg+Gen" && src(/(^|\+)(Acc|Gen)$/) && !src(/\+(Loc|Com|Ill)$/) && gv && gi < i && FIN_GOV.par.has(gv.base) && (!modifies || t.tg === "N.Sg.Acc")) { phrase(i, "Sg+Par", "Sg+Gen"); return; }
    // 4. Paikallissija lähteenä: löytää laatikosta, lähteä kylästä; eret = pois jostakin
    const eret = toks.some((x, j) => cl[j] === cl[i] && j > i && j <= i + 2 && low(x) === "eret");
    if (/\+(Ine|Ade)$/.test(n.key) && src(/\+Loc$/) && !c.human && (eret || (gv && FIN_GOV.ela.has(gv.base) && gi >= i - 4 && gi < i && !(FIN_TALK.has(gv.base) && c.sem === "place" && gv.base !== "tulla")))) {
      const num = n.key.slice(0, 2); phrase(i, FIN_ADE.test(n.base) && !FIN_ADE_NOT.test(n.base) && !FIN_ADE_LOC.test(n.base) ? `${num}+Abl` : `${num}+Ela`, n.key); return;
    }
    // 5. Paikat, joissa ollaan -lla
    if (c.pos === "N" && FIN_ADE.test(n.base) && !FIN_ADE_NOT.test(n.base)) {
      const m = /^(Sg|Pl)\+(Ine|Ela|Ill)$/.exec(n.key);
      if (m && !(m[2] !== "Ine" && FIN_ADE_LOC.test(n.base))) { phrase(i, `${m[1]}+${{ __proto__: null, Ine: "Ade", Ela: "Abl", Ill: "All" }[m[2]]}`, n.key); return; }
    }
    // 6. Essiivi muutoksen tuloksena: tulla opettajaksi, valita puheenjohtajaksi
    if (/\+Ess$/.test(n.key) && src(/Ess$/) && gv && (FIN_GOV.tra.has(gv.base) || g.ctx.lemma === "šaddat")) {
      const v2 = g.ctx.lemma === "šaddat" && gv.fk && finMuotoForms("tulla", "V")?.[gv.fk]?.[0];
      if (v2) set(g, v2);
      phrase(i, n.key.replace("Ess", "Tra"), n.key); return;
    }
  });
  // 7. Olemassaolo: Doppe leat olbmot = Siellä on ihmisiä (verbi yksikössä, monikollinen subjekti partitiivissa verbin jälkeen)
  toks.forEach((t, i) => {
    if (!SME_LEAT.has(t.ctx?.lemma) || !/^(ovat|olivat)$/.test(cur(t)) || t.fixed) return;
    const same = (j) => j >= 0 && j < toks.length && cl[j] === cl[i];
    let before = false, place = false;
    for (let j = i - 1; same(j); j--) { const x = toks[j], tg = x.ctx?.tags || [];
      if (tg.some((y) => /(^|\+)Nom$/.test(y)) && !tg.some((y) => /\+Loc$/.test(y)) || x.name || isNeg(x) || /^(sii|soai|dat|mat|geat|dát|duot|buohkat)$/.test(low(x))) before = true;
      if (tg.some((y) => /(^|\+)Loc$/.test(y)) || /^(doppe|dáppe|diekko|duoppe|das|dás|gos|olgun|siste|alde|ovddas)$/.test(low(x))) place = true; }
    if (before || !place) return;
    if (i === 1 && low(toks[0]) === "gos" && toks[2]?.ctx?.pos === "N") return;  // Gos leat girjjit? = Missä ovat kirjat? (tietyt kirjat, ei "missä on kirjoja")
    let s = i + 1, num = false; while (same(s) && s <= i + 4 && toks[s].ctx?.pos !== "N") { if (toks[s].ctx?.pos === "V") return; if (toks[s].ctx?.pos === "Num" || toks[s].num) num = true; s++; }
    if (!same(s) || toks[s]?.ctx?.pos !== "N") return;
    const n = nom(toks[s]); if (!num && (!n || !n.keys.includes("Pl+Nom") && !/^Pl/.test(n.key))) return;
    set(t, cur(t) === "ovat" ? "on" : "oli");
    if (!num && n.key === "Pl+Nom") phrase(s, "Pl+Par", "Pl+Nom");
  });
  // 8. iežas + substantiivi = oma pääsanan muodossa (iežas mánáid = omia lapsia; ennen "hänen oma lapsia")
  toks.forEach((t, i) => {
    if (t.fixed || !/^(iežas|iežan|iežat|iežaset|iežamet|iežadet|iežaska|iežame|iežade)$/.test(low(t)) || stop(t)) return;
    let j = i + 1; while (j < toks.length && j <= i + 2 && toks[j].ctx?.pos === "A" && !stop(toks[j])) j++;
    const n = toks[j]?.ctx?.pos === "N" && nom(toks[j]);
    if (n && FIN_OMA[n.key]) { set(t, FIN_OMA[n.key]); t.unknown = false; }
  });
  // 9. Ajan ilmaukset
  toks.forEach((t, i) => {
    const lem = t.ctx?.lemma || "", T = FIN_TIME[lem], tg = t.tg || "", tags = t.ctx?.tags || [], next = toks[i + 1], prev = toks[i - 1];
    if (t.fixed || t.ctx?.pos !== "N") return;
    const num = prev && !stop(prev) && (numVal(prev) >= 2 || prev.ctx?.pos === "Num");
    // Lukusanan perässä mánnu = kuukausi (golbma mánu = kolme kuukautta, guđa mánu geahčen = kuuden kuukauden päästä)
    if (num && lem === "mánnu" && tags.includes("Sg+Gen")) {
      const po = next && !stop(t) && next.ctx?.pos === "Po";
      set(t, po ? "kuukauden" : "kuukautta"); if (po && low(next) === "geahčen") set(next, "päästä");
      if (!po && prev.ctx?.pos === "Num" && nom(prev)?.key === "Sg+Gen") inflect(prev, "Sg+Nom"); return;
    }
    if (num || !stop(t) && next && ["N", "Po", "Num"].includes(next.ctx?.pos)) { if (num && !stop(t) && low(next) === "geahčen" && T) set(next, "päästä"); return; }
    if (toks[i + 1] && !stop(t) && /^(birra|maŋŋel|ovdal|rájes|rádjái|geahčen|áigge)$/.test(low(next))) return;
    const pl = tags.some((x) => /^Pl\+(Acc|Gen)$/.test(x)) && !tags.some((x) => /^Sg\+/.test(x)), sg = tags.some((x) => /^Sg\+(Acc|Gen)$/.test(x)) && !/Nom|Loc|Com|Ill/.test(tg);
    if (!pl && !sg) return;
    const p = prev && !stop(prev) ? prev : null, w = low(p), gi = governor(i), g = gi >= 0 ? verb(toks[gi]) : null;
    if (g && /^(viettää|odottaa|muistaa|juhlia|muuttaa|toivottaa|toivoa|laskea|varata|säästää|tarvita|käyttää|saada|antaa|ajatella|vaihtaa|siirtää)$/.test(g.base)) return;
    if (T && sg && FIN_DEM_TIME[w]) { set(p, (/^\p{Lu}/u.test(p.clean || "") ? capitalize : (x) => x)(FIN_DEM_TIME[w][{ __proto__: null, Ess: 0, Ine: 1, Ade: 2 }[T[0]]])); set(t, T[1]); return; }
    if (T && sg && /^(boahtte|boahttevaš|mannan|diimmá|diibmá|maŋimuš|ovddit)$/.test(w)) {
      const e = /^boahtt/.test(w) ? "ensi" : w === "ovddit" ? null : "viime"; if (!e) return;
      set(p, /^\p{Lu}/u.test(p.clean || "") ? capitalize(e) : e); set(t, T[1]); return;
    }
    if (sg && FIN_SEASON[lem] && !["A", "Pron", "N", "Po", "Pr"].includes(p?.ctx?.pos) && !/^guovdá?l/.test(w)) { set(t, i === 0 || /^\p{Lu}/u.test(t.clean || "") ? capitalize(FIN_SEASON[lem]) : FIN_SEASON[lem]); return; }
    // Monikko: buot bassebeivviid = kaikkina pyhäpäivinä, dáid beivviid = näinä päivinä
    if (pl && (T || /(beaivi|idja|eahket|jahki|áigi|vahkku)$/.test(lem)) && p && (["A", "Pron"].includes(p.ctx?.pos) || SME_LEAT.has(p.ctx?.lemma))) {
      const n = nom(t); if (n && n.f["Pl+Ess"]) phrase(i, "Pl+Ess", n.key);
    }
  });
  // 10. Relatiivipronomini substantiivin perässä: joka, jotka, jossa (ei "mikä, mitkä"); dat mii, buot maid = mikä, mitä jäävät
  toks.forEach((t, i) => {
    const m = /^PR\.(.+)$/.exec(t.tg || ""), p = toks[i - 1], R = FIN_REL[t.ctx?.lemma];
    if (!m || t.fixed || !R?.[m[1]] || p?.ctx?.pos !== "N" || /[.!?;:]/.test(p.punct || "") || toks[toks.length - 1].punct?.includes("?") && !stop(p) && i < 3) return;
    let x = R[m[1]];
    if (toks[i + 1]?.ctx?.pos === "Po" && !/^(jonka|joiden)$/.test(x)) return;
    const v = /Acc$/.test(m[1]) && toks.slice(i + 1, i + 4).map(verb).find(Boolean);
    if (v && FIN_GOV.par.has(v.base)) x = /^Pl/.test(m[1]) ? "joita" : "jota";
    set(t, x);
  });
  // 11. Partisiipin luku: autot olivat asettuneet jonoon, he eivät ole tulleet
  toks.forEach((t, i) => {
    if (t.fixed || t.ctx?.pos !== "V") return;
    const m = /^(\p{Ll}+[nlrs])(u|y)t( .*)?$/u.exec(cur(t)); if (!m || t.tg && t.tg !== "V.PrfPrc" && t.tg !== "L.PrfPrc" && !/CNP$/.test(t.tg)) return;
    for (let j = i - 1; j >= Math.max(0, i - 5) && cl[j] === cl[i]; j--) {
      if (/^(ovat|olivat|olemme|olimme|olette|olitte|olisivat|olisimme|eivät|emme|ette)$/.test(cur(toks[j]))) { set(t, `${m[1]}eet${m[3] || ""}`); return; }
      if (/^(on|oli|olen|olin|olet|olit|olisi|ei|en|et)$/.test(cur(toks[j]))) return;
    }
  });
  // 12. Predikatiivi: monikko partitiivissa (ihmiset ovat erilaisia), subjektiton säätila partitiivissa (on ollut pilvistä)
  toks.forEach((t, i) => {
    if (t.fixed || t.ctx?.pos !== "A" || !stop(t) && toks[i + 1] && !/^(ja|dahje|muhto)$/.test(low(toks[i + 1]))) return;
    const n = nom(t); if (!n || !/^(Sg|Pl)\+Nom$/.test(n.key) || /^PrfPrc/.test(t.tg || "")) return;
    let j = i - 1; while (j >= 0 && cl[j] === cl[i] && !SME_LEAT.has(toks[j].ctx?.lemma)) { if (toks[j].ctx?.pos !== "Adv" && toks[j].ctx?.pos !== "Pcle" && toks[j].ctx?.pos !== "A" && toks[j].ctx?.pos !== "CC") return; j--; }
    if (j < 0 || cl[j] !== cl[i]) return;
    const cla = toks.filter((x, q) => cl[q] === cl[i] && q !== i);
    const subj = cla.some((x) => x.name || x.unknown || (x.ctx?.tags || []).some((y) => /(^|\+)Nom$/.test(y)) && ["N", "Pron", "Num"].includes(x.ctx?.pos));
    if (n.key === "Pl+Nom" && subj && /^(ovat|olivat|olisivat|ole|olleet)$/.test(cur(toks[j]))) inflect(t, "Pl+Par");
    else if (n.key === "Sg+Nom" && !subj && toks.length > 2 && /^(on|oli|ollut)$/.test(cur(toks[j])) && !toks.some((x) => x.ctx?.pos === "V" && (x.tg === "V.Inf" || x.tg === "L.Inf")) && !SUB.test(low(toks[i + 1])) && j > 0) inflect(t, "Sg+Par");
  });
  const X = (window.FIN_X || "").split(","), on = (r) => !X.includes(r);
  const isFin = (t) => t?.ctx?.pos === "V" && /^[VL]\.(Prs|Prt|C)\./.test(t.tg || ""), isNomS = (t) => t && (/^(N|A|M|P[PDIR])\.(..\.)?Nom/.test(t.tg || "") || !t.tg && (t.name || t.unknown || ["N", "Pron", "Num"].includes(t.ctx?.pos) && (t.ctx.tags || []).some((x) => /(^|\+)Nom$/.test(x))));
  const swapVerb = (t, base) => { const v = verb(t), f = finMuotoForms(base, "V"), cm = /,$/.test(cur(t)) ? "," : "", w = cur(t).replace(/,$/, "").split(" "), tk = /^V\.(Prs|Prt)\.((?:Sg|Pl)\d)$/.exec(t.tg || ""), k = tk && v?.f?.[`${tk[1]}+${tk[2]}`]?.includes(w[0].toLowerCase()) ? `${tk[1]}+${tk[2]}` : v?.fk; if (!k || !f?.[k] || t.fixed) return false; const up = /^\p{Lu}/u.test(w[0]); w[0] = f[k][0]; if (up) w[0] = capitalize(w[0]); set(t, w.join(" ") + cm); return true; };
  // 14. Sananvalinta rakenteen mukaan
  toks.forEach((t, i) => {
    if (t.fixed || !cur(t)) return;
    const w = low(t), nx = toks[i + 1], lem = t.ctx?.lemma;
    if (on("voi") && lem === "sáhttit" && low(nx) !== "áigái" && /^saatt?a/.test(cur(t).toLowerCase())) { const c = /(ko|kö)$/.exec(cur(t)); if (!c) swapVerb(t, "voida"); return; }
    if (on("tai") && w === "dahje" && cur(t) === "taikka") { set(t, "tai"); return; }
    // Vertailu: komparatiivi + go = kuin
    if (on("kuin") && w === "go" && /^kun$/i.test(cur(t)) && !stop(toks[i - 1])) {
      const b = toks.slice(Math.max(0, i - 4), i), cmp = b.some((x, q) => (x.ctx?.tags || []).some((y) => /Comp/.test(y)) || /^(eanet|eambbo|unnit|ovdal|earálágan|eará|seamma|seammá|seammalágan|earret)$/.test(low(x)) || /(eabbo|eappot|ebbo|it|ut|bu|bui|abbo|abbot|eappo)$/.test(low(x)) && /(mpi|mmin|mmat|mpaa|mman|mmissa|mpia)$/.test(cur(x)));
      const vb = toks.slice(i + 1, i + 6).find((x, q) => cl[i + 1 + q] === cl[i] && isFin(x));
      if (cmp && !vb) { set(t, "kuin"); return; }
    }
    if (on("albma") && w === "albma" && /^kelpo$/i.test(cur(t)) && nx) {
      if (nx.ctx?.pos === "A") { set(t, "todella"); return; }
      const n = nx.ctx?.pos === "N" && nom(nx), f = n && finMuotoForms("todellinen", "A"); if (f?.[n.key]) { set(t, f[n.key][0]); return; }
    }
    if (on("pelata") && lem === "speallat" && /^soit/.test(cur(t)) && !toks.some((x) => /^(gitár|fel|piano|musih|hárpu|bosson|trumm|instrum|nuohtt|orgel|čuoj)/.test(low(x)))) { swapVerb(t, "pelata"); return; }
  });
  // 15. šaddat: + infinitiivi = joutua + -maan; X šaddá Y = X:sta tulee Y
  if (on("saddat")) toks.forEach((t, i) => {
    if (t.fixed || t.ctx?.lemma !== "šaddat" || !isFin(t)) return;
    const v = verb(t), inC = toks.slice(i + 1).filter((x, q) => cl[i + 1 + q] === cl[i]).slice(0, 4), inf = inC.find((x) => x.tg === "V.Inf");
    if (inf && !toks.slice(i + 1, toks.indexOf(inf)).some((x) => isNomS(x))) { if (swapVerb(t, "joutua")) { const f = verb(inf)?.f; if (f?.["InfMa+Ill"] && !inf.fixed) set(inf, f["InfMa+Ill"][0]); } return; }
    let j = i + 1; while (toks[j] && cl[j] === cl[i] && ["Adv", "Pcle"].includes(toks[j].ctx?.pos)) j++;
    let e = j; while (toks[e] && cl[e] === cl[i] && /^A\.Attr/.test(toks[e].tg || "") && !stop(toks[e])) e++;
    const pr = toks[e]; if (!pr || cl[e] !== cl[i] || !/^[NA]\.(Sg|Pl)\.Nom$/.test(pr.tg || "")) return;
    let q = i - 1; while (q >= 0 && cl[q] === cl[i] && !["N", "Pron"].includes(toks[q].ctx?.pos)) q--;
    const sj = q >= 0 && cl[q] === cl[i] && /Nom/.test(toks[q].tg || "") ? toks[q] : null, n = sj && nom(sj), f = finMuotoForms("tulla", "V"), m = /^(Prs|Prt|Cond)\+/.exec(v?.fk || "");
    if (!n || !m || !/\+Nom$/.test(n.key) || !n.f[n.key.replace("Nom", "Ela")]) return;
    if (phrase(q, n.key.replace("Nom", "Ela"), n.key)) set(t, f[`${m[1]}+Sg3`][0]);
  });
  // 16. Persoonaton monikon 3. persoona ilman subjektia = passiivi (gohčodit Sápmin = kutsutaan, eai vuovdde = ei myydä)
  if (on("pass")) toks.forEach((t, i) => {
    if (t.fixed || t.ctx?.pos !== "V" || SME_LEAT.has(t.ctx.lemma) || FIN_NEC_LEMMA.has(t.ctx.lemma) || /^(lávet|sáhttit)$/.test(t.ctx.lemma) || /^(syntyä|mahtua|asua|kasvaa|tulla|elää|virrata|riittää|esiintyä|ilmestyä|liikkua|sattua|tapahtua|löytyä|kuulua|kestää)$/.test(verb(t)?.base || "")) return;
    const neg = i > 0 && /^(eai|eaige)$/.test(low(toks[i - 1])) ? toks[i - 1] : i > 1 && /^(eai|eaige)$/.test(low(toks[i - 2])) && ["Adv", "Pcle"].includes(toks[i - 1].ctx?.pos) ? toks[i - 2] : null;
    const pl3 = /^V\.(Prs|Prt)\.Pl3$/.exec(t.tg || "");
    if (!(pl3 || neg && /^V\.CN/.test(t.tg || ""))) return;
    // Subjekti (tai aiempi monikollinen tekijä) missä tahansa edellä tai samassa lauseessa jäljessä: ei passiivia
    if (toks.some((x, q) => x !== t && (q < i || cl[q] === cl[i]) && (/^(N\.Pl\.Nom|PP\.Nom\.(Pl|Du)3|P[DIR]\.Pl\.Nom|M\.|A\.Pl\.Nom)/.test(x.tg || "") || !x.tg && isNomS(x) && (q < i || (x.ctx?.tags || []).some((y) => /Pl\+Nom$/.test(y))) || x.name && !/Loc|Ill/.test(x.tg || "") && q < i))) return;
    if (toks.some((x, q) => q < i && x.ctx?.pos === "V" && /Pl3|Pl1|Du/.test(x.tg || "") && x !== t && !SME_LEAT.has(x.ctx.lemma) && cl[q] !== cl[i])) return;
    const obj = toks.some((x, q) => cl[q] === cl[i] && /\.(Acc|Gen)$/.test(x.tg || "")); if (!obj) return;
    const v = verb(t), f = v?.f; if (!f?.["Pss+Prs"]) return;
    if (neg) { const past = /CNP$/.test(t.tg || "") || v.fk === "PrfPrc"; set(neg, /^\p{Lu}/u.test(cur(neg)) ? "Ei" : "ei"); set(t, past ? f["PssPrfPrc"]?.[0] : f["Pss+Prs"][0].slice(0, -2)); return; }
    const p = f[`Pss+${pl3[1]}`]?.[0]; if (p) set(t, [p, ...cur(t).split(" ").slice(1)].join(" "));
  });
  // 17. Kielto: objekti partitiivissa myös apuverbin infinitiivin kanssa (ii gánnet buot muitalit = ei kannata kaikkea kertoa)
  if (on("negpar")) toks.forEach((t, i) => {
    if (t.fixed || !/^(N|A|P[PDIFR]|M)\.(..\.)?(Acc|Gen)$/.test(t.tg || "") && low(t) !== "buot" || stop(t) && cl[i] === undefined) return;
    if (!toks.some((x, q) => cl[q] === cl[i] && isNeg(x) && (q < i || q > i))) return;
    const nx = toks[i + 1]; if (nx && !stop(t) && !(t.tg === "N.Sg.Acc" && nx.ctx?.pos === "N") && (["N", "Po", "A"].includes(nx.ctx?.pos) || /^PrfPrc/.test(nx.tg || ""))) return;
    const gi = toks.findIndex((x, q) => cl[q] === cl[i] && (x.tg === "V.Inf")), nec = toks.some((x, q) => cl[q] === cl[i] && FIN_NEC_LEMMA.has(x.ctx?.lemma));
    if (gi < 0 && !(nx && isNeg(nx))) return;
    if (low(t) === "buot") { if (/^kaikki$/i.test(cur(t))) set(t, "kaikkea"); return; }
    if (t.ctx?.pos === "Pron") { const P = { __proto__: null, mu: "minua", du: "sinua", su: "häntä", min: "meitä", din: "teitä", sin: "heitä", dan: "sitä", "dán": "tätä", daid: "niitä", "dáid": "näitä" }[low(t)]; if (P) set(t, /^\p{Lu}/u.test(cur(t)) ? capitalize(P) : P); return; }
    const n = nom(t); if (n && /^(Sg|Pl)\+(Gen|Nom)$/.test(n.key)) phrase(i, n.key.slice(0, 2) + "+Par", n.key);
  });
  // 17b. galgá heaittihuvvot = pitää lopettaa, ferte lasihuvvot = täytyy lisätä (ei "täytyy lisätään")
  if (on("passinf")) toks.forEach((t, i) => {
    if (t.fixed || t.ctx?.pos !== "V" || !/(taan|tään|daan|dään|llaan|llään|nnaan|nnään|rraan|rrään|ssaan|ssään)$/.test(cur(t))) return;
    if (!/^V\.Inf$/.test(t.tg || "") && !/(uvvot|ot)$/.test(low(t))) return;
    if (!toks.some((x, q) => q < i && q >= i - 4 && cl[q] === cl[i] && (FIN_NEC_LEMMA.has(x.ctx?.lemma) || /^(sáhttit|oažžut|soaitit)$/.test(x.ctx?.lemma || "")))) return;
    const f = verb(t)?.f; if (f?.Inf) set(t, f.Inf[0]);
  });
  // 18. on tärkeää että, on ikävää nähdä (subjektiton arvio partitiivissa; hyvä, paha, helppo, vaikea nominatiivissa)
  if (on("onpar")) toks.forEach((t, i) => {
    if (t.fixed || t.tg !== "A.Sg.Nom" || !toks[i - 1] || !SME_LEAT.has(toks[i - 1].ctx?.lemma) && !(SME_LEAT.has(toks[i - 2]?.ctx?.lemma) && ["Adv", "Pcle"].includes(toks[i - 1].ctx?.pos))) return;
    const nx = toks[i + 1]; if (!nx || !(nx.tg === "V.Inf" && !stop(t) || low(nx) === "ahte")) return;
    if (toks.some((x, q) => q < i && cl[q] === cl[i] && /^(N|P[PDI])\..*Nom/.test(x.tg || "") && !/^(dat)$/.test(low(x)))) return;
    const n = nom(t); if (n && n.key === "Sg+Nom" && !/^(hyvä|paha|helppo|vaikea|paras|lysti|pakko|hauska|kiva)$/.test(n.base)) inflect(t, "Sg+Par");
  });
  // 19. Norjassa syntyy lapsia: paikka + olemisen verbi + monikon subjekti jäljessä
  if (on("exist")) toks.forEach((t, i) => {
    const v = t.ctx?.pos === "V" && verb(t); if (!v || t.fixed || !/^V\.(Prs|Prt)\.Pl3$/.test(t.tg || "") || !/^(syntyä|mahtua|asua|kasvaa|tulla|elää|virrata|riittää|esiintyä|ilmestyä|liikkua|sattua|tapahtua|löytyä)$/.test(v.base)) return;
    if (toks.some((x, q) => q < i && cl[q] === cl[i] && /Nom|PP/.test(x.tg || ""))) return;
    if (!toks.some((x, q) => q < i && cl[q] === cl[i] && (/Loc$/.test(x.tg || "") || x.ctx?.pos === "Adv" || x.ctx?.pos === "Po"))) return;
    let j = i + 1; while (toks[j] && cl[j] === cl[i] && toks[j].ctx?.pos !== "N") j++;
    const n = toks[j] && cl[j] === cl[i] && toks[j].tg === "N.Pl.Nom" && nom(toks[j]), k3 = v.fk?.replace("Pl3", "Sg3");
    if (n?.key === "Pl+Nom" && v.f[k3]) { if (phrase(j, "Pl+Par", "Pl+Nom")) set(t, v.f[k3][0]); }
  });
  // 19b. eanet mánát = enemmän lapsia, unnit = vähemmän (määrän sana + monikon tai ainesanan partitiivi, verbi yksikössä)
  if (on("eanet")) toks.forEach((t, i) => {
    const M = { __proto__: null, eanet: "enemmän", eambbo: "enemmän", unnit: "vähemmän" }[low(t)], nx = toks[i + 1], n = M && nx?.ctx?.pos === "N" && !stop(t) && nom(nx);
    if (!n || t.fixed || !/^(Sg|Pl)\+(Nom|Gen|Par)$/.test(n.key) || /Loc|Ill|Com|Ess/.test(nx.tg || "")) return;
    const srcNom = /Nom$/.test(nx.tg || "");
    if (!inflect(nx, `${/^N\.Pl/.test(nx.tg || "") ? "Pl" : n.key.slice(0, 2)}+Par`) && !/Par$/.test(n.key)) return;
    set(t, /^\p{Lu}/u.test(cur(t)) ? capitalize(M) : M);
    if (srcNom) for (const v of [toks[i - 1], toks[i + 2], ...(/^(Adv|Pcle)$/.test(toks[i - 1]?.ctx?.pos || "") ? [toks[i - 2]] : [])]) { const x = v && !v.fixed && isFin(v) && verb(v); if (x?.f && /Pl3$/.test(x.fk || "") && x.f[x.fk.replace("Pl3", "Sg3")]) { set(v, x.f[x.fk.replace("Pl3", "Sg3")][0]); break; } if (v && cur(v) === "ovat") { set(v, "on"); break; } if (v && cur(v) === "olivat") { set(v, "oli"); break; } }
  });
  // 20. buohkat geat = kaikki, jotka; son gii = se, joka; pilkku suomen sivulauseen eteen
  toks.forEach((t, i) => {
    if (!i || t.fixed) return;
    const p = toks[i - 1], w = low(t), R = FIN_REL[t.ctx?.lemma], m = /^PR\.(.+)$/.exec(t.tg || "");
    if (on("jotka") && m && R?.[m[1]] && t.ctx.lemma === "gii" && /^(buohkat|buohkaid|sii|sin|son|dat|muhtin|muhtimat|earát|ollugat|moadde|oktage|olbmot)$/.test(low(p))) set(t, R[m[1]]);
    if (on("pilkku") && !/[,.;:!?–-]/.test(p.punct || "") && !p.fixed && cur(p) && !/,$/.test(cur(p)) && ((m || /^(ahte|danin|dasgo|go|danne|danne go)$/.test(w)) && /^(joka|jotka|jonka|joiden|jota|joita|jossa|joissa|johon|joihin|jolla|jolle|joilla|joille|jolta|josta|että|koska)$/.test(cur(t)) || w === "vai" && 0) && !/^(ja|tai|mutta|niin|vain|se|sekä|siksi|vaikka|siitä|sitä|siihen|sen|vaan)$/i.test(cur(p))) { const c = cur(p); if (/^\[/.test(c)) return; const o = p.choice || 0; set(p, c + ","); }
  });
  // 21. Kiinteitä rakenteita: Mii dát lea? = mikä, dan maid = sen, mitä; orru leamen = vaikuttaa olevan; ja + partitiivi
  if (on("rak")) toks.forEach((t, i) => {
    if (t.fixed) return;
    const w = low(t), p = toks[i - 1], nx = toks[i + 1], cap = (x) => (/^\p{Lu}/u.test(cur(t)) ? capitalize(x) : x);
    if (w === "mii" && /^PR\.Sg\.Nom/.test(t.tg || "") && /^me$/i.test(cur(t))) { set(t, cap("mikä")); return; }
    if (w === "maid" && /^myös$/i.test(cur(t)) && /^(dan|dat|dien|daid)$/.test(low(p)) && nx?.ctx?.pos === "V" && toks.slice(i).some(stop) && toks.slice(i + 1).filter((x) => x.ctx?.pos === "V").length > 1) {
      set(t, "mitä"); if (!p.fixed && !stop(p) && !/,$/.test(cur(p))) set(p, `${cur(p)},`); return;
    }
    if (t.ctx?.lemma === "orrut" && /^(leamen|leame)$/.test(low(nx))) { swapVerb(t, "vaikuttaa"); if (/^vaikut/i.test(cur(t))) set(nx, "olevan"); return; }
    if (/^PD\.Pl\.Nom/.test(t.tg || "") && /^(se|tämä|tuo)$/i.test(cur(t)) && toks.some((x, q) => q !== i && cl[q] === cl[i] && /\.Pl3$/.test(x.tg || "")) && !(["N", "A", "Pron"].includes(nx?.ctx?.pos) && !/\.Pl\.|Attr/.test(nx.tg || ""))) { set(t, cap({ __proto__: null, se: "ne", "tämä": "nämä", tuo: "nuo" }[cur(t).toLowerCase()])); return; }
    if (w === "geat" && t.tg === "PR.Pl.Nom" && /^ketkä$/i.test(cur(t)) && /^A\.Attr|^A\.Pl\.Nom/.test(p?.tg || "")) { set(t, "jotka"); if (!stop(p) && !/,$/.test(cur(p)) && !p.fixed) set(p, `${cur(p)},`); return; }
    if (w === "de" && /^kyllä$/i.test(cur(t)) && i > 0 && stop(p) && toks.slice(0, i).some((x) => /^(go|jus|goas|jos)$/.test(low(x)))) { set(t, "niin"); return; }
    if (w === "oaivái" && /^PP\.Gen/.test(p?.tg || "")) { const px = { __proto__: null, mu: "päähäni", du: "päähäsi", su: "päähänsä", min: "päähämme", din: "päähänne", sin: "päähänsä" }[low(p)]; if (px) { set(t, px); if (/^mu|du|min|din$/.test(low(p))) set(p, ""); } return; }
    // Bures boahtin = tervetuloa; alccesis = itselleen; lopussa; päättää; ennen perjantaita
    if (w === "bures" && /^boahtin$/.test(low(nx)) && !nx.fixed) { set(t, cap("tervetuloa")); set(nx, ""); return; }
    { const R = { __proto__: null, alccesan: "itselleni", alccesat: "itsellesi", alccesis: "itselleen", alcceseamet: "itsellemme", alcceseattet: "itsellenne", alcceseaset: "itselleen" }[w]; if (R) { set(t, R); t.unknown = false; return; } }
    if (w === "loahpas" && p?.ctx?.pos === "N" && !stop(p) && /mánu$|jagi$|vahku$|geasi$|dálvvi$/.test(low(p))) { const n = nom(p); if (n?.f?.["Sg+Gen"]) { inflect(p, "Sg+Gen"); set(t, "lopussa"); } return; }
    if (t.ctx?.lemma === "mearridit" && /^määr/.test(cur(t)) && toks.slice(i + 1).some((x, q) => low(x) === "ahte" || cl[i + 1 + q] === cl[i] && x.tg === "V.Inf")) {
      const cm = /,$/.test(cur(t)) ? "," : ""; if (cm) set(t, cur(t).slice(0, -1)); if (t.tg === "V.PrfPrc") set(t, /eet$/.test(cur(t)) ? "päättäneet" : "päättänyt"); else swapVerb(t, "päättää"); if (cm) set(t, `${cur(t)},`); return; }
    if (/^(mánnodaga|vuossárgga|maŋŋebárgga|disdaga|gaskavahku|duorastaga|bearjadaga|lávvardaga|lávvordaga|sotnabeaivvi)$/.test(w) && low(p) === "ovdal") { set(t, { __proto__: null, "mánnodaga": "maanantaita", "vuossárgga": "maanantaita", "maŋŋebárgga": "tiistaita", disdaga: "tiistaita", gaskavahku: "keskiviikkoa", duorastaga: "torstaita", bearjadaga: "perjantaita", "lávvardaga": "lauantaita", "lávvordaga": "lauantaita", sotnabeaivvi: "sunnuntaita" }[w]); return; }
    // guhkit go logi jagi = pidempään kuin; dán mánus = tässä kuussa (ei "tästä kuusta"); oppia/kuulla joltakin
    if (w === "guhkit" && low(nx) === "go" && /^pi(d|t)empi/.test(cur(t))) { set(t, "pidempään"); return; }
    if (/^N\.Sg\.Loc/.test(t.tg || "") && FIN_TIME[t.ctx?.lemma] && /(sta|stä)$/.test(cur(t)) && FIN_DEM_TIME[low(p)]) { inflect(t, "Sg+Ine"); set(p, { __proto__: null, dan: "siinä", "dán": "tässä", duon: "tuossa", dien: "siinä" }[low(p)]); return; }
    if (/^N\.(Sg|Pl)\.Loc/.test(t.tg || "") && t.ctx?.human && toks.some((x, q) => q < i && cl[q] === cl[i] && /^(oahppat|gullat|oažžut|jearrat|oastit|luoikat|bivdit)$/.test(x.ctx?.lemma || ""))) {
      const k = t.tg.slice(2, 4) + "+Abl"; if (nom(t)?.f?.[k] && phrase(i, k, nom(t).key)) { if (/^iež/.test(low(p))) set(p, FIN_OMA[k] || cur(p)); } return; }
    // iežaset niestti = omat eväät (monikkosana)
    if (/^iež(as|an|at|aset|amet|adet)$/.test(w) && (t.unknown || /oma$|^\[/.test(cur(t)) ) && nx?.ctx?.pos === "N" && /(ät|at|et|ot|it|ut|yt|öt)$/.test(cur(nx))) { set(t, "omat"); t.unknown = false; return; }
    // Taipumaton sanaliitto paikan tai kohteen sijassa (meahccái = "asumaton alue"): yksisanainen suomennos taivutettuna
    { const K = { __proto__: null, "Sg.Ill": "Sg+Ill", "Sg.Loc": "Sg+Ine", "Pl.Ill": "Pl+Ill", "Pl.Loc": "Pl+Ine" }[(/^N\.(.+)$/.exec(t.tg || "") || [])[1]];
      if (K && / /.test(cur(t)) && t.ctx?.pos === "N" && t.opts.includes(cur(t)) && all("SELECT finnish_translation AS f FROM dictionary WHERE sme_lemma = ? AND pos = 'N'", [t.ctx.lemma]).some((r) => splitList(r.f || "").includes(cur(t)))) {
        for (const o of t.opts) { const f = !/ /.test(o) && finMuotoForms(o, "N"); if (f?.[K]) { set(t, f[K][0]); return; } } } }
    // olu jagiid = monta vuotta; sullii guokte duhát olbmo = noin kaksituhatta ihmistä
    if (/^(olu|ollu|máŋga)$/.test(low(p)) && !p.fixed && /^(jagiid|beivviid|vahkuid|mánuid|diimmuid|gerddiid)$/.test(w)) { set(p, /^\p{Lu}/u.test(cur(p)) ? "Monta" : "monta"); set(t, { __proto__: null, jagiid: "vuotta", beivviid: "päivää", vahkuid: "viikkoa", "mánuid": "kuukautta", diimmuid: "tuntia", gerddiid: "kertaa" }[w]); return; }
    if (t.ctx?.pos === "Num" && /^M\.Sg\.(Acc|Gen)/.test(t.tg || "") && (low(p) === "sullii" || low(p) === "badjel" || low(p) === "measta") && nom(t)?.f?.["Sg+Nom"] && toks[i + 1] && !(toks.slice(i + 1, i + 4).find((x) => x.ctx?.pos === "N")?.tags || []).some((x) => /Loc|Ill|Com/.test(x))) inflect(t, "Sg+Nom");
    if (w === "duhát" && p?.ctx?.pos === "Num" && low(p) !== "okta" && /^tuhat$/.test(cur(t)) && nx?.ctx?.pos === "N") { set(t, "tuhatta"); return; }
    // jearrat + Loc = kysyä joltakin, maid = mitä
    if (t.ctx?.pos === "N" && /^(jearrat|jearahit|gažadit)$/.test(p?.ctx?.lemma || "") && t.ctx.tags?.includes("Pl+Loc") && t.ctx.f?.["Pl+Abl"]) { inflect(t, "Pl+Abl") || set(t, t.ctx.f["Pl+Abl"]); }
    if (w === "maid" && /jonka|jotka|jota|joita|myös/.test(cur(t)) && toks.slice(Math.max(0, i - 3), i).some((x) => /^(jearrat|jearahit|diehtit|muitit|ipmirdit)$/.test(x.ctx?.lemma || "")) && /Nom|^[VL]\./.test(nx?.tg || "")) { set(t, /^,/.test(cur(t)) || !stop(p) && !/,$/.test(cur(p)) ? ", mitä" : "mitä"); if (!/^,/.test(cur(t))) return; }
    // juovllaide = jouluksi, vuosttaš beaivvi = ensimmäisenä päivänä
    if (/^(juovllaide|beassážiidda)$/.test(w)) { set(t, w[0] === "j" ? "jouluksi" : "pääsiäiseksi"); return; }
    if (w === "beaivvi" && /^(vuosttaš|vuosttas|nuppi|maŋimuš|goalmmát)$/.test(low(p)) && /^N\.Sg\.(Acc|Gen)/.test(t.tg || "") && (!nx || stop(t) || nx.ctx?.pos !== "N" && nx.ctx?.pos !== "Po")) { const n = nom(p); if (n?.f?.["Sg+Ess"]) { inflect(p, "Sg+Ess"); set(t, "päivänä"); } return; }
    // buohkaide geat = kaikille, jotka; geat monikossa = jotka
    if (/^PI\.Pl\.Ill/.test(t.tg || "") && w === "buohkaide") { set(t, cap("kaikille")); return; }
    if (w === "geat" && t.tg === "PR.Pl.Nom" && /^PI\.Pl/.test(p?.tg || "") && !/jotka/.test(cur(t))) { set(t, "jotka"); if (!stop(p) && !/,$/.test(cur(p)) && !p.fixed) set(p, `${cur(p)},`); return; }
    // sámegiela oahppat = oppia saamea
    if (/(^|a)giel(a|la)$/.test(w) && t.tg === "N.Sg.Acc" && toks.some((x, q) => q !== i && cl[q] === cl[i] && /^(oahppat|hállat|hupmat|lohkat|studeret|oahpahit)$/.test(x.ctx?.lemma || "")) && nom(t)?.f?.["Sg+Par"]) { inflect(t, "Sg+Par"); if (/^oman$/.test(cur(p)) && !stop(p)) set(p, "omaa"); return; }
    // láibbi ja mielkki = leipää ja maitoa
    if (t.tg === "N.Sg.Acc" && /^(ja|dahje)$/.test(low(p)) && toks[i - 2]?.tg === "N.Sg.Acc") { const a = nom(toks[i - 2]), b = nom(t); if (a && b && /Par$/.test(a.key || a.keys[0]) && a.f["Sg+Gen"] !== cur(toks[i - 2]) && b.f["Sg+Par"] && cur(t) === b.p + b.f["Sg+Gen"] && ["leipä", "kahvi", "tee", "liha", "kala", "maito", "voi", "ruoka", "vesi", "juusto", "sokeri", "olut", "suola", "jauho", "mehu", "keitto", "makkara"].includes(b.base)) inflect(t, "Sg+Par"); return; }
    // Son lohká iežas boahtit = hän sanoo, että tulee
    if (w === "iežas" && nx?.tg === "V.Inf" && p?.ctx?.lemma && /^(lohkat|dadjat|navdit|jáhkkit|gáddit|muitalit)$/.test(p.ctx.lemma)) {
      const v = verb(nx), k = /Pl3/.test(p.tg || "") ? "Prs+Pl3" : "Prs+Sg3"; if (!v?.f?.[k]) return;
      if (p.ctx.lemma === "lohkat") swapVerb(p, "sanoa"); if (!stop(p) && !/,$/.test(cur(p))) set(p, `${cur(p)},`); set(t, "että"); t.unknown = false; set(nx, v.f[k][0]);
    }
  });
  // 24. Sanayhteyksiä: paljon uusia jäseniä, kysyä minulta, kaksi vuotta sitten, kuinka monta kruunua, lakata lukemasta,
  // suurin osa ihmisistä, ottaa avain mukaan, sen jälkeen kun, käydä koulua, kalastaa, muuttua, maksaa
  if (on("yht")) toks.forEach((t, i) => {
    if (t.fixed) return;
    const w = low(t), p = toks[i - 1], nx = toks[i + 1], cap = (x) => (/^\p{Lu}/u.test(cur(t)) ? capitalize(x) : x), L = (x) => x?.ctx?.lemma || "";
    const prevV = (re, n = 5) => { for (let q = i - 1; q >= Math.max(0, i - n) && cl[q] === cl[i]; q--) if (re.test(L(toks[q])) && toks[q].ctx?.pos === "V") return toks[q]; return null; };
    if (/^(ollu|olu|eanet|unnán|veaháš)$/.test(w) && !stop(t)) { let q = i + 1; while (/^A\./.test(toks[q]?.tg || "") && !stop(toks[q])) q++; const n = toks[q]; if (/^N\.Pl\.(Acc|Gen)$/.test(n?.tg || "") && nom(n)?.key === "Pl+Gen" && nom(n).f?.["Pl+Par"] && !/^N\./.test(toks[q + 1]?.tg || "")) { phrase(q, "Pl+Par", "Pl+Gen"); for (let r = i + 1; r < q; r++) if (nom(toks[r])?.f?.["Pl+Par"]) inflect(toks[r], "Pl+Par"); } }
    const AB = { __proto__: null, mus: "minulta", dus: "sinulta", sus: "häneltä", mis: "meiltä", dis: "teiltä", sis: "heiltä" }[w];
    if (AB && prevV(/^(jearrat|gullat|oažžut|váldit|bivdit|oastit|luoikat|suoládit)$/)) { set(t, AB); return; }
    if (w === "áigi" && /^(jagi|mánu|vahku|beaivvi|diimmu|minuhta)$/.test(low(p)) && toks[i - 2]?.ctx?.pos === "Num") { if (/^aika/.test(cur(t))) { set(t, "sitten"); if (/an$|än$|en$/.test(cur(p)) && nom(p)?.f?.["Sg+Par"]) inflect(p, "Sg+Par"); } const S = { __proto__: null, guokte: "kaksi", golbma: "kolme", "njeallje": "neljä", vihtta: "viisi", guhtta: "kuusi", guovtti: "kaksi", golmma: "kolme", njealji: "neljä", "viđa": "viisi", "guđa": "kuusi", "čieža": "seitsemän", "gávcci": "kahdeksan", "ovcci": "yhdeksän", logi: "kymmenen" }[low(toks[i - 2])]; if (S && /(ta|tä|a|ä)$/.test(cur(p))) { set(toks[i - 2], i === 2 ? capitalize(S) : S); if (nom(p)?.f?.["Sg+Par"]) inflect(p, "Sg+Par"); } }
    if (/^(galle|man galle|gallis)$/.test(w) && nx?.ctx?.pos === "N" && nom(nx)?.f?.["Sg+Par"]) inflect(nx, "Sg+Par");
    // Ollu olbmot leat massán = paljon ihmisiä on menettänyt
    if (/^(ollu|olu)$/.test(w) && !stop(t)) { let q = i + 1; while (/^A\./.test(toks[q]?.tg || "") && !stop(toks[q])) q++; const s = toks[q]; if (/^N\.Pl\.Nom$/.test(s?.tg || "") && nom(s)?.key === "Pl+Par" && !stop(s)) for (let r = q + 1; r < toks.length && cl[r] === cl[i]; r++) { const x = toks[r], c = cur(x); if (x.fixed || x.ctx?.pos !== "V") { if (/^N|^PP/.test(x.tg || "")) break; continue; } if (/^(ovat|olivat|eivät)$/.test(c)) { set(x, { __proto__: null, ovat: "on", olivat: "oli", "eivät": "ei" }[c]); continue; } const vb = verb(x), k = /^(Prs|Prt)\+Pl3$/.exec(vb?.fk || ""); if (k && vb.f[`${k[1]}+Sg3`]) set(x, vb.f[`${k[1]}+Sg3`][0]); else if (/neet$/.test(c)) { const s1 = (vb?.f?.PrfPrc || []).find((y) => /(nut|nyt)$/.test(y)) || c.replace(/neet$/, /[aou]/.test(c) ? "nut" : "nyt"); set(x, s1); } break; } }
    if (/^muh?tin$/.test(w) && /^muutama$/i.test(cur(t)) && /\+Nom$/.test(nom(nx)?.key || "") && /^Pl/.test(nom(nx).key)) { set(t, cap("jotkut")); return; }
    if (L(t) === "gažadit" && t.ctx.pos === "V" && /^kuulustel/.test(cur(t)) && /^(goas|mii|maid|gos|mo|manne|manin|galle|leago|gii|geas|ahte)$/.test(low(nx))) { swapVerb(t, "kysyä"); if (!stop(t) && !/,$/.test(cur(t))) set(t, `${cur(t)},`); return; }
    if (w === "miehtá" && FIN_TIME[L(nx)] && !nx.fixed) { set(t, cap("koko")); if (nom(nx)?.f?.["Sg+Gen"]) inflect(nx, "Sg+Gen"); return; }
    if (L(t) === "šaddat" && /^synt/.test(cur(t)) && toks.some((x, q) => cl[q] === cl[i] && /^(dálki|buolaš|arvi|idja|eahket|dálvi|geassi)$/.test(L(x)) && /Nom/.test(x.tg || ""))) { swapVerb(t, "tulla"); return; }
    if (w === "maŋŋonan" && L(p) === "boahtit") { set(t, "myöhässä"); return; }
    if (w === "oaivái" && prevV(/^(bidjat|coggat|coggalit)$/)) { set(t, "päähän"); return; }
    if (w === "oktage" && toks.some((x) => /\?/.test(x.punct || "")) && !toks.some((x) => /^(in|it|ii|ean|eat|ehpet|eai)$/.test(low(x)))) { set(t, cap("kukaan")); return; }
    if (w === "áiggi" && low(p) === "dan" && nx?.ctx?.pos !== "N") { set(p, /^\p{Lu}/u.test(cur(p)) ? "Siihen" : "siihen"); set(t, "aikaan"); return; }
    if (w === "gii" && t.tg?.startsWith("PR") && i > 1 && /^kuka$/i.test(cur(t)) && low(toks[0]) === "gii" && nx?.ctx?.pos === "V") { set(t, "joka"); if (!stop(p) && !/,$/.test(cur(p))) set(p, `${cur(p)},`); return; }
    // Okta Norgga virggálaš gielain = yksi Norjan virallisista kielistä
    if ((/^N\.Pl\.Loc/.test(t.tg || "") || !t.tg && t.ctx?.pos === "N" && t.ctx.tags?.includes("Pl+Loc")) && /\+(Ine|Ade)$/.test(nom(t)?.key || "") && [1, 2, 3].some((k) => low(toks[i - k]) === "okta" && !stop(toks[i - k]) && cl[i - k] === cl[i])) { phrase(i, "Pl+Ela", nom(t).key); return; }
    // Ei ole + subjekti partitiivissa: hänellä ei ole rahaa, ei ollut puhelimia
    if (/^N\.(Sg|Pl)\.Nom$/.test(t.tg || "") && /\+Nom$/.test(nom(t)?.key || "") && !t.name) { let e = -1; for (let q = i - 1; q >= 0 && cl[q] === cl[i] && q >= i - 5; q--) if (/^(ii|eai)$/.test(low(toks[q]))) { e = q; break; }
      const le = e >= 0 && toks.slice(e + 1, i).find((x) => /^L\.CN/.test(x.tg || "") || SME_LEAT.has(L(x))), subjB = e >= 0 && toks.slice(0, i).some((x, q) => cl[q] === cl[i] && /Nom/.test(x.tg || ""));
      if (le && !subjB) { const pl = /^Pl/.test(nom(t).key), mass = /^(ruhta|čáhci|biebmu|áigi|dárbu|fápmu|bargu|vejolašvuohta)$/.test(L(t)); if (phrase(i, mass ? "Sg+Par" : pl ? "Pl+Par" : "Sg+Par", nom(t).key)) { if (/^eivät$/i.test(cur(toks[e]))) set(toks[e], /^E/.test(cur(toks[e])) ? "Ei" : "ei"); if (/^olleet$/.test(cur(le))) set(le, "ollut"); return; } } }
    // leat dehálaččat boazodollui = ovat tärkeitä poronhoidolle (predikatiivi ei saa seuraavan sanan sijaa)
    if (/^A\.(Sg|Pl)\.Nom$/.test(t.tg || "") && /\+(Ill|Ine|Ela|All|Ade|Gen)$/.test(nom(t)?.key || "") && toks.slice(Math.max(0, i - 4), i).some((x, q) => cl[Math.max(0, i - 4) + q] === cl[i] && SME_LEAT.has(L(x)))) { inflect(t, /^A\.Pl/.test(t.tg) ? "Pl+Par" : "Sg+Nom"); return; }
    if (/^N\.(Sg|Pl)\.Ill/.test(t.tg || "") && /\+Ill$/.test(nom(t)?.key || "") && /^(dehálaš|vuogas|heivvolaš|váttis|ávkkálaš|vahátlaš|buorre)$/.test(L(p))) { phrase(i, nom(t).key.replace("Ill", "All"), nom(t).key); return; }
    // Alkoi lukea kirjaa
    if (/^N\.Sg\.Acc$/.test(t.tg || "") && nom(t)?.key === "Sg+Gen" && p?.ctx?.pos === "V" && /^(alko|alka)\p{L}* \p{L}+$/u.test(cur(p))) { phrase(i, "Sg+Par", "Sg+Gen"); return; }
    if (w === "unna" && /^pieni /.test(cur(nx || {})) && !nx.fixed) { set(t, cap("pieni")); set(nx, cur(nx).slice(6)); return; }
    if (t.ctx?.pos === "N" && /m[ie]s$/.test(w) && prevV(/^heaitit$/, 2) && !/minen$/.test(nom(t)?.base || "")) {
      const r = [w.replace(/amis$/, "at").replace(/(eames|imis)$/, "it").replace(/umis$/, "ut")].map((x) => all("SELECT finnish_translation AS f FROM dictionary WHERE sme_lemma = ? AND pos = 'V' AND finnish_translation <> '' ORDER BY freq DESC", [x])[0]).find(Boolean);
      const f = r && finMuotoForms(splitList(r.f)[0].replace(/\s*\([^)]*\)/g, "").trim(), "V")?.["InfMa+Ela"]?.[0]; if (f) { set(t, f); if (/(^|a)giela$/.test(low(nx)) && nom(nx)?.f?.["Sg+Par"]) inflect(nx, "Sg+Par"); return; } }
    if (t.ctx?.pos === "N" && /m[ie]s$/.test(w) && prevV(/^(heaitit|nohkat)$/, 2)) { const b = nom(t)?.base || "", v = /minen$/.test(b) && (b.replace(/minen$/, "") + "masta"); if (v) { set(t, /[aou]/.test(b) ? v : v.replace("masta", "mästä")); return; } }
    if (w === "oassi" && /^(stuorámus|stuorimus|eanaš)$/.test(low(p)) && nx?.ctx?.pos === "N" && !nx.fixed && /(in|iin)$/.test(low(nx)) && nx.opts.some((o) => /(ista|istä)$/.test(o))) { set(p, /^\p{Lu}/u.test(cur(p)) ? "Suurin" : "suurin"); set(t, "osa"); set(nx, nx.opts.find((o) => /(ista|istä)$/.test(o))); const v = toks[i + 2], vb = v && verb(v), k = /^(Prs|Prt)\+Pl3$/.exec(vb?.fk || ""); if (k && vb.f[`${k[1]}+Sg3`]) set(v, vb.f[`${k[1]}+Sg3`][0]); return; }
    if (w === "mielde" && prevV(/^(váldit|buktit|doalvut)$/)) { set(t, "mukaan"); if (/^N\./.test(p?.tg || "") && prevV(/^(váldit|buktit|doalvut)$/)?.tg === "V.Inf" && toks.some((x, q) => cl[q] === cl[i] && /^(ale|allet)$/.test(low(x))) && nom(p)?.key === "Sg+Gen") phrase(i - 1, "Sg+Nom", "Sg+Gen"); return; }
    if (/^(maŋŋil|maŋŋel|maŋŋá)$/.test(w) && low(nx) === "go" && !nx.fixed) { set(t, cap("sen jälkeen")); set(nx, "kun"); if (!stop(t)) set(t, `${cur(t)},`); return; }
    if (w === "skuvllas" && prevV(/^vázzit$/, 3)) { const v = prevV(/^vázzit$/, 3); if (swapVerb(v, "käydä")) set(t, "koulua"); return; }
    if (L(t) === "bivdit" && t.ctx.pos === "V" && toks.some((x, q) => cl[q] === cl[i] && /^(guolli|luossa|dápmot|rávdu|čuovža|hávga)$/.test(L(x)))) { swapVerb(t, "kalastaa"); toks.forEach((x, q) => { if (cl[q] === cl[i] && /^(guolli|luossa|dápmot|rávdu|čuovža|hávga)$/.test(L(x))) { const k = nom(x)?.key || ""; if (/Gen$/.test(k) || k === "Pl+Nom") inflect(x, `${k.slice(0, 2)}+Par`); } }); return; }
    if (L(t) === "rievdat" && t.ctx.pos === "V" && /^ajeleh/.test(cur(t)) && !toks.some((x, q) => cl[q] === cl[i] && /Ill$/.test(x.tg || ""))) { swapVerb(t, "muuttua"); return; }
    if (/^(eai|eaige)$/.test(w) && low(nx) === "buohkat" && !nx.fixed) { const a = cur(t); set(t, cap("kaikki")); set(nx, a.toLowerCase()); return; }
  });
  // 22. Objekti perusmuodossa, kun tekijä puuttuu tai on genetiivissä: täytyy ostaa uusi auto, laita kirja pöydälle, on aika
  // ostaa talo, ostettiin talo (persoonapronominit: hänet, minut)
  if (on("nomobj")) toks.forEach((t, i) => {
    if (t.fixed || t.name || !["N", "Pron"].includes(t.ctx?.pos) || !(/^(N|PD)\.Sg\.Acc$/.test(t.tg || "")) || nom(t)?.key !== "Sg+Gen" || !nom(t).f?.["Sg+Nom"]) return;
    if (t.ctx.pos === "Pron" && toks[i + 1] && !stop(t) && ["N", "A", "Num"].includes(toks[i + 1].ctx?.pos)) return;
    if (FIN_TIME[t.ctx.lemma] || /^(vahkku|mánnu|jahki|beaivi|diibmu|diimmu|minuhtta|gerdi|mátki)$/.test(t.ctx.lemma)) return;
    const C = toks.map((x, q) => [x, q]).filter(([, q]) => cl[q] === cl[i]), before = C.filter(([, q]) => q < i), inf = before.filter(([x]) => x.tg === "V.Inf").pop();
    const g = before.filter(([x]) => x.ctx?.pos === "V").pop(); if (!g) return;
    const nec = inf && before.some(([x]) => FIN_NEC_LEMMA.has(x.ctx?.lemma) && FIN_NEC.test(verb(x)?.base || ""));
    const imp = /^V\.I\.(Sg|Pl|Du)2$/.test(g[0].tg || "") && /^Imprt/.test(verb(g[0])?.fk || "");
    const pss = before.some(([x]) => x.ctx?.pos === "V" && x.tg !== "V.Inf" && /^Pss\+(Prs|Prt)$/.test(verb(x)?.fk || "") && verb(x).f?.[verb(x).fk]?.includes(cur(x).split(" ")[0].toLowerCase()));
    const be = inf && before.find(([x, q]) => SME_LEAT.has(x.ctx?.lemma) && /^(on|oli|olisi|olisiko|onko|oliko)$/i.test(cur(x)) && q < inf[1]);
    const imps = be && before.some(([x, q]) => q < inf[1] && /^(áigi|várri|vejolašvuohta|dárbu|lohpi|vuoigatvuohta|áigumuš|ulbmil|bargu|buorre|dehálaš|váttis|álki|vuogas|lossat|vejolaš|veadjemeahttun|buoremus|heivvolaš|dárbbašlaš)$/.test(x.ctx?.lemma || "")) && !before.some(([x]) => /^PP\.Nom|^PD\..*Nom/.test(x.tg || "") || /^N\..*Nom/.test(x.tg || "") && x.ctx?.human);
    if (nec || imp || pss || imps) phrase(i, "Sg+Nom", "Sg+Gen");
  });
  // 23. Näin hänet, ottivat minut mukaan (kokonaisobjekti); laita pöydälle; kirjoittaa hallitukselle; opiskelee opettajaksi
  if (on("tot")) toks.forEach((t, i) => {
    if (t.fixed) return;
    const w = low(t), nx = toks[i + 1], near = (re, n = 5) => { for (let q = i - 1; q >= Math.max(0, i - n) && cl[q] === cl[i]; q--) if (toks[q].ctx?.pos === "V" && !SME_LEAT.has(toks[q].ctx.lemma)) return re.test(toks[q].ctx.lemma) ? toks[q] : null; return null; };
    const P = { __proto__: null, mu: "minut", du: "sinut", su: "hänet", min: "meidät", din: "teidät", sin: "heidät" }[w];
    if (P && !(nx && !stop(t) && (["N", "Po", "Pr"].includes(nx.ctx?.pos) || /^(A|M|PD|PI)\./.test(nx.tg || "") || nx.tg === "V.Inf" || nx.tg === "V.Ger" || nx.name)) && !toks.some((x, q) => cl[q] === cl[i] && /^(in|it|ii|ean|eat|ehpet|eai|eahppi|eaba)$/.test(low(x)))) {
      const v = near(/^(oaidnit|váldit|doalvut|buktit|sáddet|gávdnat|bovdet|guođđit|dovdat|muitit|boktit|gádjut|goddit|válljet|vajáldahttit|vuoitit|fievrridit|deaivat|viežžat|bivdit)$/);
      if (v && !(v.ctx.lemma === "bivdit")) { set(t, P); return; }
      if (/^(hänen|minun|sinun|meidän|teidän|heidän)$/.test(cur(t)) && near(/^gullat$/)) { set(t, P); return; } }  // Mun gullen su = kuulin hänet (ei "hänen")
    if (w === "beavdái" && near(/^(bidjat|guođđit|luoitit|coggat)$/)) { set(t, "pöydälle"); return; }
    if (w === "luomus" && SME_LEAT.has(p0(i)?.ctx?.lemma) && toks.some((x, q) => q < i && (/^PP\.Nom/.test(x.tg || "") || x.ctx?.human || x.name))) { set(t, "lomalla"); return; }
    const n = nom(t); if (!n) return;
    if ((/^N\.(Sg|Pl)\.Ill/.test(t.tg || "") || !t.tg && (t.ctx.tags || []).every((x) => /Ill$/.test(x))) && /\+Ill$/.test(n.key) && (t.ctx.human || /(ráđđehus|gielda|suohkan|diggi|doaimmahus|eiseváldi|bargoaddi|searvi|fitnodat|lávdegoddi|departemeanta|direktoráhta|ossodat|hálddahus|stivra|mánáidgárdi|skuvla|museum|musea)$/.test(t.ctx.lemma)) &&
      near(/^(addit|sáddet|čállit|muitalit|dieđihit|almmuhit|dadjat|vástidit|juolludit|čájehit|lohpidit|evttohit|fállat|vuovdit|ovdanbuktit|lohkat|čilget|juohkit)$/, 8)) { phrase(i, n.key.replace("Ill", "All"), n.key); if (low(p0(i)) === "sámi" && !stop(p0(i))) set(p0(i), /^Pl/.test(n.key) ? "saamelaisille" : "saamelaiselle"); return; }
    if (/^N\.(Sg|Pl)\.Ill/.test(t.tg || "") && /\+(Ill|All)$/.test(n.key) && (near(/^liikot$/, 4) || toks.slice(i + 1, i + 4).some((x, q) => cl[i + 1 + q] === cl[i] && L0(x) === "liikot"))) { phrase(i, n.key.replace(/Ill|All/, "Ela"), n.key); return; }
    if (t.tg === "N.Ess" && t.ctx.human && /\+(Ess|Tra)$/.test(n.key)) { const v = near(/^lohkat$/, 2); if (v && !SME_LEAT.has(v.ctx.lemma)) { swapVerb(v, "opiskella"); phrase(i, n.key.replace("Ess", "Tra"), n.key); } }
    if (/^N\.Sg\.Loc/.test(t.tg || "") && t.ctx.human && nx?.tg === "V.Inf" && near(/^(oahpahit|veahkehit)$/, 2) && n.f["Sg+Par"]) phrase(i, "Sg+Par", n.key);
  });
  const VEH = /(^|[a-záčđŋšŧž])(girdi|biila|busse|toga|skohter|mohtorgielká|sihkkel|fanas|taksi|vuojan|sihkal|áŋŋa|gielká)$/;
  // 25. šaddat + adjektiivi (Ess) = tulla + translatiivi: šaddá stuorisin = tulee isoksi; X birra = X:stä; mánáide = lapsille;
  // eahkediid = iltaisin; beaivi báitá = aurinko paistaa; go …, de = kun …, …
  if (on("ess")) toks.forEach((t, i) => {
    if (t.fixed) return;
    const w = low(t), nx = toks[i + 1], C = toks.map((x, q) => [x, q]).filter(([, q]) => cl[q] === cl[i]), n = nom(t);
    const vb = C.filter(([x, q]) => q < i && x.ctx?.pos === "V" && !SME_LEAT.has(x.ctx.lemma) && !/^(in|it|ii|ean|eat|ehpet|eai|eaba|eahppi)$/.test(low(x))).pop();
    if ((t.tg === "A.Ess" || t.ctx?.pos === "A" && /^[\p{L}]+n$/u.test(w)) && vb && vb[0].ctx.lemma === "šaddat" && i - vb[1] <= 3 && /n[aä]$/.test(cur(t))) {
      const b = cur(t), tr = n?.f?.["Sg+Tra"] || (/mp[aä]n[aä]$/.test(b) ? b.replace(/mp([aä])n[aä]$/, "mm$1ksi") : null); const T = Array.isArray(tr) ? tr[0] : tr;
      if (T && /ksi$/.test(T) && swapVerb(vb[0], "tulla")) { set(t, T); return; } }
    if (w === "de" && /^kyllä$/i.test(cur(t)) && i > 2 && /^(go|jus|goas)$/.test(low(toks[0]))) { set(t, "niin"); const p = p0(i); if (p && !stop(p) && !/,$/.test(cur(p)) && cur(p) && !p.fixed) set(p, `${cur(p)},`); return; }
    if (low(nx) === "birra" && !stop(t) && n && /\+(Abl|Ade)$/.test(n.key) && toks.slice(0, i).some((x) => /^(muitalit|hállat|hupmat|čállit|lohkat|gullat|diehtit|oahppat|ságastallat|jurddašit)$/.test(x.ctx?.lemma || ""))) { phrase(i, n.key.replace(/Abl|Ade/, "Ela"), n.key); if (/^omal[lt]a$/.test(cur(p0(i)))) set(p0(i), "omasta"); return; }
    if (/^N\.(Sg|Pl)\.Ill/.test(t.tg || "") && (t.ctx?.human || /^(guossi|olmmoš|mánná|bargi)$/.test(t.ctx?.lemma || "")) && n && /\+Ill$/.test(n.key) && !vb && !C.some(([x]) => x.ctx?.pos === "V" && !SME_LEAT.has(x.ctx.lemma) && !/^(in|it|ii|ean|eat|ehpet|eai|eaba|eahppi)$/.test(low(x)))) { phrase(i, n.key.replace("Ill", "All"), n.key); if (/^kaikkiin$/.test(cur(p0(i)))) set(p0(i), "kaikille"); return; }
    if (/^N\.Sg\.Loc/.test(t.tg || "") && n && /\+(Ela|Abl)$/.test(n.key) && vb?.[0].ctx.lemma === "láhppot") { phrase(i, n.key.replace("Ela", "Ine").replace("Abl", "Ade"), n.key); return; }
    if (/^(muhtin|muhtun)$/.test(w) && /^muutama$/i.test(cur(t)) && /^[VL]\.(Prs|Prt)\.Sg3/.test(nx?.tg || "")) { set(t, /^M/.test(cur(t)) ? "Joku" : "joku"); return; }
    if (w === "boares" && /^(áigge|áiggi)$/.test(low(nx)) && !nx.fixed) { set(t, i ? "vanhaan" : "Vanhaan"); set(nx, "aikaan"); return; }
    if (t.ctx?.lemma === "atnit" && low(nx) === "ahte") { swapVerb(t, "katsoa"); return; }
    if (low(nx) === "birra" && !stop(t) && n && /\+Ela$/.test(n.key) && vb && /^(čohkkedit|čohkkát|čoagganit|čuožžut|dánsut|viehkat|čoahkkanit)$/.test(vb[0].ctx.lemma) && !nx.fixed) { phrase(i, n.key.replace("Ela", "Gen"), n.key); set(nx, /^(čohkkát|čuožžut|dánsut|viehkat)$/.test(vb[0].ctx.lemma) ? "ympärillä" : "ympärille"); return; }
    if (w === "birra" && /^ympärillä$/.test(cur(t)) && toks.slice(Math.max(0, i - 4), i).some((x) => /^(čohkkedit|čoagganit|čoahkkanit)$/.test(x.ctx?.lemma || ""))) { set(t, "ympärille"); return; }
    if (t.ctx?.lemma === "diibmu" || low(p0(i)) === "diibmu") {
      const K = { __proto__: null, ovttas: "yhdestä", guovttis: "kahdesta", golmmas: "kolmesta", njealjis: "neljästä", "viđas": "viidestä", "guđas": "kuudesta", "čiežas": "seitsemästä", "gávccis": "kahdeksasta", ovccis: "yhdeksästä", logis: "kymmenestä" }[w];
      if (K && low(p0(i)) === "diibmu" && toks.slice(i + 1).some((x) => low(x) === "rádjái")) { set(t, K); return; } }
    if (w === "árgabeivviid" && /^arkipäivien$/.test(cur(t))) { set(t, "arkisin"); return; }
    if (/^(ovat|olivat)$/.test(cur(t)) && t.tg && /^L\./.test(t.tg) && /^PR\..*Loc/.test(p0(i)?.tg || "")) { set(t, cur(t) === "ovat" ? "on" : "oli"); return; }
    if (t.ctx?.lemma === "vuokta" && /^(tukka|tukat|hius)$/.test(cur(t)) && /Pl.*Nom|Pl\.Nom/.test(t.tg || (t.ctx.tags || []).join())) { set(t, "hiukset"); return; }
    if (vb?.[0].ctx.lemma === "galledit" && !t.ctx?.human && n && /^Sg\+(Gen|Par)$/.test(n.key) && /^N\.Sg\.(Acc|Gen)/.test(t.tg || "") && !FIN_TIME[t.ctx?.lemma] && !/^(vahkku|mánnu|jahki|beaivi)$/.test(t.ctx?.lemma || "") && i - vb[1] <= 2) { phrase(i, "Sg+Ine", n.key); return; }
    const leatB = C.some(([x, q]) => q < i && SME_LEAT.has(x.ctx?.lemma));
    if (w === "ahte" && i > 1 && /^(ii|lea|lei|galgá|sáhttá|áigu|háliida|ferte)$/.test(low(nx)) && low(toks[0]) === "son" && !toks.slice(i + 1).some((x, q) => /Nom/.test(x.tg || "") && !toks.slice(i + 1, i + 1 + q).some(stop)) && !toks.slice(1, i).some((x) => /Nom/.test(x.tg || "")) && /^että$/.test(cur(t))) { set(t, "että hän"); return; }
    if (/^(gosa|gos|manne|mo|movt)$/.test(w) && i > 1 && /^(lea|lei)$/.test(low(nx)) && toks[i + 2]?.tg === "V.PrfPrc" && low(toks[0]) === "son" && !toks.slice(i + 1).some((x) => /Nom/.test(x.tg || "")) && !toks.slice(1, i).some((x) => /Nom/.test(x.tg || "")) && cur(t)) { set(t, `${cur(t)} hän`); return; }
    if (/^N\.Sg\.Loc/.test(t.tg || "") && /mánnu$/.test(t.ctx?.lemma || "") && /kuusta$/.test(cur(t)) && !toks.slice(i + 1, i + 5).some((x) => /mánnui$|^rádjái$/.test(low(x)))) { set(t, cur(t).replace(/kuusta$/, "kuussa")); return; }
    if (t.ctx?.lemma === "liikot" && t.tg !== "V.Inf" && /^V\./.test(t.tg || "") && toks.slice(i + 1, i + 3).some((x) => x.tg === "V.Inf") && /^pi/.test(cur(t))) { swapVerb(t, "tykätä"); return; }
    if (t.ctx?.lemma === "juhkat" && /^V\./.test(t.tg || "")) { const o = C.find(([x, q]) => Math.abs(q - i) <= 3 && /^N\.Sg\.(Acc|Gen)/.test(x.tg || "") && nom(x)?.key === "Sg+Gen" && nom(x).f["Sg+Par"] && !FIN_TIME[x.ctx.lemma] && !/^(beaivi|iđit|eahket|idja|vahkku|jahki|mánnu|gohppu|láse|bohtal)$/.test(x.ctx.lemma)); if (o) phrase(o[1], "Sg+Par", "Sg+Gen"); }
    if (/^buot$/.test(w) && /^kaikki$/i.test(cur(t)) && /^heidän (täytyy|pitää|täytyi|piti)$/.test(cur(nx || {}))) { set(t, /^K/.test(cur(t)) ? "Kaikkien" : "kaikkien"); set(nx, cur(nx).slice(7)); return; }
    // vai + monikon 1. persoona päälauseen jälkeen: Moai vulggiime …, vai joavdat = jotta pääsemme perille
    if (w === "vai" && /^vai$/.test(cur(t)) && i > 1 && !toks.some((x) => /\?/.test(x.punct || "")) && /^(V|L)\.(Prs|Prt)\.(Pl1|Du1)/.test(toks.slice(0, i).find((x) => /^(V|L)\.(Prs|Prt)/.test(x.tg || ""))?.tg || "") && nx?.ctx?.pos === "V" && (nx.ctx.tags || []).includes("Ind+Prs+Pl1")) { const o = (nx.opts || []).find((x) => /^\p{L}+mme\b/u.test(x)); if (o) { set(t, "jotta"); set(nx, o); return; } }
    if (w === "odne" && /^tänään$/.test(cur(t)) && /^(eahkes|eahkedis)$/.test(low(nx)) && !stop(t)) { set(t, "tänä"); set(nx, "iltana"); return; }
    if (/^var(alta|alla|aa|an)$/.test(cur(t)) && w === "vári" && /^(vulos|alde|vuolde|duohken|bokte)$/.test(low(nx))) { set(t, { __proto__: null, vulos: "vuorta" }[low(nx)] || "vuoren"); return; }
    if (w === "vári" && /^varalta$/.test(cur(t)) && low(nx) === "ala") { set(t, "vuoren"); return; }
    // váldit liegga biktasiid mielde: mielde on adverbi (ottaa mukaan), ei postpositio -> objekti osanto- tai perusmuotoon
    if (w === "mielde" && /^mukaan$/.test(cur(t)) && /^N\.Pl/.test(p0(i)?.tg || "") && toks.slice(0, i).some((x) => /^(váldit|buktit|doalvut)$/.test(x.ctx?.lemma || "")) && nom(p0(i))?.key === "Pl+Gen" && nom(p0(i)).f["Pl+Par"]) { phrase(i - 1, "Pl+Par", "Pl+Gen"); return; }
    if (t.ctx?.lemma === "suddat" && /^sulattaa$|^sulatti$/.test(cur(t)) && !toks.slice(i + 1).some((x) => /Acc/.test(x.tg || ""))) { set(t, cur(t) === "sulatti" ? "suli" : "sulaa"); return; }
    if (w === "sámi" && /^saamelai/i.test(cur(t)) && /^álbmotbeai/.test(low(nx))) { set(t, /^S/.test(cur(t)) ? "Saamelaisten" : "saamelaisten"); return; }
    if (/^ávvud/.test(w) && /^viet\p{L}+ juhlaa$/u.test(cur(t))) { const o = C.find(([x, q]) => q > i && q <= i + 4 && /^N\.Sg\.(Acc|Gen)/.test(x.tg || "") && nom(x)?.key === "Sg+Gen" && nom(x).f["Sg+Par"]); if (o) { set(t, cur(t).replace(/ juhlaa$/, "")); phrase(o[1], "Sg+Par", "Sg+Gen"); return; } }
    if (/^(mis|mus|dus|sus|dis|sis)$/.test(w) && /ll[aä]$/.test(cur(t)) && /^ollut$/.test(cur(p0(i))) && /^ei$/.test(cur(p0(i - 1))) && /^N\.Sg\.Nom/.test(nx?.tg || "")) { const m0 = cur(t); set(p0(i - 1), m0); set(p0(i), "ei"); set(t, "ollut"); return; }
    if (/PxSg|PxPl|PxDu/.test((t.ctx?.tags || [])[0] || "") && (t.ctx?.tags || []).some((x) => /Acc/.test(x)) && !/(aa|ää|ta|tä|ia|iä|ea|eä)(si|ni|nsa|nsä|mme|nne)$/.test(cur(t)) && toks.slice(Math.max(0, i - 3), i).some((x) => /^(gudnejahttit|ráhkistit|veahkehit|jearrat|vuordit|galledit|ballat|giitit)$/.test(x.ctx?.lemma || ""))) { const o = (t.opts || []).find((x) => /(aa|ää|ta|tä|ia|iä|ea|eä)(si|ni|nsa|nsä|mme|nne)$/.test(x)); if (o) { set(t, o); return; } }
    // ovdal soađi = ennen sotaa (prepositio + osanto)
    if (w === "ovdal" && /^ennen$/i.test(cur(t)) && /^N\.Sg\.(Gen|Acc)/.test(nx?.tg || "") && !stop(t) && nom(nx)?.key === "Sg+Gen" && nom(nx).f["Sg+Par"]) { phrase(i + 1, "Sg+Par", "Sg+Gen"); return; }
    if (t.ctx?.lemma === "čuojahit" && /^N\.Sg\.(Acc|Gen)/.test(nx?.tg || "") && !stop(t) && nom(nx)?.key === "Sg+Gen" && nom(nx).f["Sg+Par"]) { phrase(i + 1, "Sg+Par", "Sg+Gen"); return; }
    if (t.ctx?.lemma === "baldit" && nx && nom(nx)?.key === "Pl+Gen" && nom(nx).f["Pl+Par"] && !stop(t)) { phrase(i + 1, "Pl+Par", "Pl+Gen"); const z = toks[i + 2]; if (z && nom(z) && /^Pl\+Ine|^Sg\+Ine/.test(nom(z).key) && nom(z).f["Sg+Ade"]) set(z, nom(z).f["Sg+Ade"]); return; }
    if (/^bávččagaht/.test(w) && nx) { const B = { __proto__: null, gieđas: ["kätensä", "hånden", "hand"], juolggis: ["jalkansa", "foten", "foot"], juolggi: ["jalkansa", "foten", "foot"], oaivvis: ["päänsä", "hodet", "head"], "čielggis": ["selkänsä", "ryggen", "back"], suorpmas: ["sormensa", "fingeren", "finger"], "čippis": ["polvensa", "kneet", "knee"] }[low(nx)]; if (B && /3$/.test(t.tg || "")) { set(nx, B[0]); return; } }
    if (/^A\.Attr/.test(t.tg || "") && /^pitkä$/.test(cur(t)) && /^(A\.Attr|N\.Pl\.Nom)/.test(nx?.tg || "") && /^N\.Pl\.Nom/.test((/^A/.test(nx.tg) ? toks[i + 2] : nx)?.tg || "")) { set(t, "pitkät"); return; }
    if (/^(čuvges|čuovgat)$/.test(w) && /^valoisat$/.test(cur(t)) && /^vuovttat$/.test(low(nx))) { set(t, "vaaleat"); return; }
    if (w === "geargan" && /kerin|valmistu|ehtin|kerinneet/.test(cur(t)) && /^L\./.test(p0(i)?.tg || "") && (stop(t) || !nx)) { set(t, /Pl/.test(p0(i).tg) ? "valmiita" : "valmis"); return; }
    if (w === "seavdnjadis" && /^tumma/.test(cur(t))) { set(t, toks.slice(0, i).some((x) => x.ctx?.lemma === "ballat") ? "pimeää" : "pimeässä"); return; }
    // Kyltit: diibmu gávcci rájes = kello kahdeksasta alkaen; bálvalit du sámegillii; mánát vuollel guhtta jagi
    if (w === "rájes" && /^(asti|lähtien)$/.test(cur(t))) { const c0 = toks[i - 2], N = { __proto__: null, okta: "yhdestä", guokte: "kahdesta", golbma: "kolmesta", "njeallje": "neljästä", vihtta: "viidestä", guhtta: "kuudesta", "čieža": "seitsemästä", "gávcci": "kahdeksasta", ovcci: "yhdeksästä", logi: "kymmenestä", oktanuppelohkái: "yhdestätoista", guoktenuppelohkái: "kahdestatoista" }[low(p0(i))]; if (low(c0 || {}) === "diibmu" && N) { set(p0(i), N); set(t, "alkaen"); return; } if (/mánu$/.test(low(p0(i))) && /(sta|stä)$/.test(cur(p0(i))) && !toks.slice(0, i).some((x, k) => /PrfPrc/.test(x.tg || "") || k > 0 && /^(lea|leat|lean|leat|lei)$/.test(low(toks[k - 1])) && ((x.ctx?.tags || []).includes("PrfPrc") || /^V\.Act(Ess|Nom)/.test(x.tg || "")))) { set(t, "alkaen"); return; } }
    if (/^(sámegillii|dárogillii|suomagillii|eaŋgalasgillii)$/.test(w) && toks.slice(0, i).some((x) => /^(bálvalit|hállat|hupmat|čállit|vástidit|lohkat|dadjat|oažžut|gávdnot|almmuhit)$/.test(x.ctx?.lemma || ""))) { set(t, { __proto__: null, "sámegillii": "saameksi", "dárogillii": "norjaksi", suomagillii: "suomeksi", "eaŋgalasgillii": "englanniksi" }[w]); if (low(p0(i)) === "du" && /^sinun$/.test(cur(p0(i)))) set(p0(i), "sinua"); return; }
    if (w === "vuollel" && /^alle$/.test(cur(t)) && /^M\./.test(nx?.tg || "") && low(toks[i + 2] || {}) === "jagi" && /^mánát$/.test(low(p0(i) || {}))) { const N = { __proto__: null, golbma: "kolmen", "njeallje": "neljän", vihtta: "viiden", guhtta: "kuuden", "čieža": "seitsemän", "gávcci": "kahdeksan", ovcci: "yhdeksän", logi: "kymmenen", guoktenuppelohkái: "kahdentoista" }[low(nx)]; if (N) { set(p0(i), i === 1 ? "Alle" : "alle"); set(t, N); set(nx, "vuoden"); set(toks[i + 2], "ikäiset lapset"); return; } }
    if (w === "gažaldagat" && /^kysymys$/.test(cur(t))) { set(t, "kysymyksiä"); return; }
    if (w === "juovlabeaivvi" && /^joulupäivän$/.test(cur(t))) { set(t, "joulupäivänä"); return; }
    if (w === "uvssas" && /^ovesta$/.test(cur(t)) && toks.slice(0, i).some((x) => /^(oastit|oažžut)$/.test(x.ctx?.lemma || ""))) { set(t, "ovelta"); return; }
    if (/mánus$/.test(w) && low(p0(i)) === "beaivi" && low(toks[i - 2] || {}) === "vuosttaš" && /kuussa$/.test(cur(t))) { set(toks[i - 2], cur(t).replace(/kuussa$/, "kuun")); set(p0(i), "ensimmäinen"); set(t, "päivä"); return; }
    // lea divrun (Actio-muodoksi tulkittu partisiippi) = on kallistunut
    if (/^V\.ActNom/.test(t.tg || "") && /^(lea|leat|lei|ledje)$/.test(low(p0(i))) && /^\S+[aä]( \S+)?$/.test(cur(t))) { const [b, r] = cur(t).split(" "), f = finMuotoForms(b, "V")?.["PrfPrc"], q = f && (Array.isArray(f) ? f[0] : f).split(" / ")[0]; if (q) { set(t, /^(leat|ledje)$/.test(low(p0(i))) ? q.replace(/n[uy]t$/, "neet").replace(/([lrs])[uy]t$/, "$1eet") : q); return; } }
    // mu haga = ilman minua
    if (w === "haga" && i > 0) { const P = { __proto__: null, mu: "minua", du: "sinua", su: "häntä", min: "meitä", din: "teitä", sin: "heitä" }[low(p0(i))]; if (P && /^ilma/.test(cur(t))) { set(p0(i), i === 1 ? "Ilman" : "ilman"); set(t, P); return; } }
    // jáhka haga = ilman takkia (prepositio + osanto)
    if (w === "haga" && /^ilman$/.test(cur(t)) && p0(i) && !stop(p0(i)) && !p0(i).fixed && !/^(A\.|PP|PD|N\.(Sg|Pl)\.Gen)/.test(toks[i - 2]?.tg || "")) { const q = nom(p0(i)), f = q && (q.f[/^Pl/.test(q.key) ? "Pl+Par" : "Sg+Par"]); if (f) { const u = i === 1; set(p0(i), u ? "Ilman" : "ilman"); set(t, String(f).split(" / ")[0]); return; } }
    // Kielto + galgat/dárbbašit + infinitiivi: genetiivitekijä ja yksikön 3. persoona (Meidän ei pidä unohtaa, Minun ei tarvitse mennä)
    if (/^(in|it|ii|eat|ehpet|eai)$/.test(w) && /^(en|et|ei|emme|ette|eivät)$/.test(cur(t)) && /^(galgga|dárbbaš)$/.test(low(nx)) && /^(pidä|tarvitse)$/.test(cur(nx)) && toks.slice(i + 2, i + 5).some((x) => x.tg === "V.Inf") && !(low(nx) === "dárbbaš" && /^N\.|^P/.test(toks[i + 2]?.tg || ""))) {
      const G = { __proto__: null, mun: "minun", don: "sinun", son: "hänen", mii: "meidän", dii: "teidän", sii: "heidän", moai: "meidän", doai: "teidän", soai: "heidän" }[low(p0(i))];
      if (G) { set(p0(i), i === 1 ? G.charAt(0).toUpperCase() + G.slice(1) : G); set(t, "ei"); return; }
    }
    if (/^olleet$/.test(cur(t)) && /^(ei)$/.test(cur(p0(i))) && toks.slice(0, i).some((x) => /^(mus|dus|sus|mis|dis|sis)$/.test(low(x)))) { set(t, "ollut"); return; }
    if (/^iige$/.test(w) && nx && nom(nx)?.key === "Sg+Nom" && nom(nx).f["Sg+Par"] && toks.slice(0, i).some((x) => /^(leat|lean)$/.test(low(x)))) { set(nx, nom(nx).f["Sg+Par"]); return; }
    if (w === "jikŋii" && /^jäähän$/.test(cur(t))) { set(t, "jäälle"); return; }
    // geassit / čakčat keskellä lausetta = kesällä, syksyllä (ei verbi vetää)
    { const p = p0(i), n = nx; const SEA = /^(geassit|čakčat|giđđat|dálvit)$/.test(w) && !stop(p || {}) && toks.some((x, k) => k !== i && /^[VL]\.(Prs|Prt)/.test(x.tg || "")) && !/^V\.(Prs|Prt)/.test(t.tg || "") && !(p && /^(galgat|sáhttit|háliidit|dáhttut|ferte|fertet|máhttit|álgit|viggat|oažžut|bivdit|geahččalit)$/.test(p.ctx?.lemma || "")) && !/^N\.(Sg|Pl)\.(Acc|Gen)/.test(n?.tg || "");
      if (SEA && /vetä|vedä|kesät/.test(cur(t))) { set(t, i === 0 ? "Kesällä" : "kesällä"); return; } }
    if (w === "ruovttus" && /^kotona$/.test(cur(t)) && toks.slice(0, i).some((x) => x.ctx?.lemma === "bissut")) { set(t, "kotiin"); return; }
    if (/^muitalit$/.test(w) && /^kerroit$/.test(cur(t)) && /^(sáhtátgo|sáhtátgos|háliidatgo|áiggutgo)$/.test(low(toks[0]))) { set(t, "kertoa"); return; }
    if (/^sáhtátgo$/.test(w) && /^saatatko$/i.test(cur(t))) { set(t, i ? "voitko" : "Voitko"); return; }
    if (w === "gávppi" && /^(kaupan|liikkeen)$/.test(cur(t)) && /^(lea|lei)$/.test(low(nx)) && (stop(nx) || !toks[i + 2]) && /^(gos)$/.test(low(p0(i)))) { set(t, "kauppa"); return; }
    if (w === "bajásšaddan" && /^kasvanut aikuiseksi$/.test(cur(t))) { set(t, "kasvanut"); return; }
    if (/^(seavdnjat)$/.test(w) && /^tummaa$/.test(cur(t)) && toks.slice(0, i).some((x) => /^(lea|lei)$/.test(low(x)))) { set(t, "pimeää"); return; }
    // tammikuun ensimmäisen päivän -> ensimmäisenä päivänä; ennen elokuuta ensimmäisen päivän -> ennen elokuun ensimmäistä päivää
    if (w === "beaivvi" && /^päivän$/.test(cur(t)) && p0(i) && /en$/.test(cur(p0(i))) && /^(ođđajagimánu|guovvamánu|njukčamánu|cuoŋománu|miessemánu|geassemánu|suoidnemánu|borgemánu|čakčamánu|golggotmánu|skábmamánu|juovlamánu)$/.test(low(toks[i - 2]))) { const o = cur(p0(i)), b = low(toks[i - 3]) === "ovdal"; const st = o.replace(/n$/, ""); if (/(ise|nne|nte|de)$/.test(st)) { if (b) { set(toks[i - 2], cur(toks[i - 2]).replace(/kuuta$/, "kuun")); set(p0(i), /ise$/.test(st) ? st.replace(/ise$/, "istä") : `${st}ttä`); set(t, "päivää"); } else { set(p0(i), `${st}nä`); set(t, "päivänä"); } return; } }
    if (w === "ovdal" && /^ennen$/i.test(cur(t)) && low(nx) !== "go" && !stop(t) && /^(N\.(Sg|Pl)\.Nom|PP\.Nom)/.test(nx?.tg || "") && /^[VL]\.(Prs|Prt)\./.test(toks[i + 2]?.tg || "")) { set(t, `${cur(t)} kuin`); return; }
    // váldde oktavuođa minguin = ota yhteyttä meihin
    if (/^(muinna|duinna|suinna|minguin|dinguin|singuin)$/.test(w) && low(p0(i)) === "oktavuođa") { set(t, { __proto__: null, muinna: "minuun", duinna: "sinuun", suinna: "häneen", minguin: "meihin", dinguin: "teihin", singuin: "heihin" }[w]); return; }
    if (w === "gii" && /^kuka$/.test(cur(t)) && i > 0 && !stop(p0(i)) && (/^N\.|^P[PDI]\./.test(p0(i).tg || "") || /^N\./.test(toks[i - 2]?.tg || "") && /^Po/.test(p0(i).tg || "")) && !toks.slice(0, i).some((x) => /^(diehtit|jearrat)$/.test(L0(x)))) { set(t, "joka"); if (!p0(i).fixed && cur(p0(i)) && !/,$/.test(cur(p0(i)))) { let k = i - 1; while (k > 0 && !cur(toks[k])) k--; if (!/,$/.test(cur(toks[k]))) set(toks[k], cur(toks[k]) + ","); } return; }
    if (w === "ruovttus" && /^kotona$/.test(cur(t)) && low(p0(i)) === "eret") { set(t, "kotoa"); return; }
    if (/^ásahusa(in|s)$/.test(w) && /^asetuks/.test(cur(t)) && low(p0(i)) === "almmolaš") { set(t, w === "ásahusain" ? "laitoksissa" : "laitoksessa"); return; }
    if (w === "juovllaid" && /^(jouluja|joulujen)$/.test(cur(t))) { set(t, /^ennen$/.test(cur(p0(i)) || "") ? "joulua" : "joulun"); return; }
    if (w === "buorrin" && /^(saatavana|saamassa|hyvänä)$/.test(cur(t)) && /^N\.(Sg|Pl)\.Gen/.test(p0(i)?.tg || "")) { set(t, "hyväksi"); return; }
    if (w === "dárbu" && /^tarve$/.test(cur(t)) && low(nx) === "eanet" && /^N\.Pl\.Ill/.test(toks[i + 2]?.tg || "") && nom(toks[i + 2])?.f["Pl+Par"]) { set(t, "tarve saada"); set(nx, "enemmän"); const z = toks[i + 2], cm = /,$/.test(cur(z)) ? "," : ""; set(z, nom(z).p + String(nom(z).f["Pl+Par"]).split(" / ")[0] + cm); return; }
    // objekti monikossa: ostaa kirjojen ja -> kirjoja ja (genetiivi vaatisi pääsanan)
    if (/iid$/.test(w) && nom(t)?.key === "Pl+Gen" && nom(t).f["Pl+Par"] && (stop(t) || !nx || /^(ja|dahje)$/.test(low(nx)) && !/^(N|Po)/.test(toks[i + 3]?.tg || (toks[i + 3]?.ctx?.pos === "Po" ? "Po" : "") || "")) && toks.slice(0, i).some((x) => /^V\./.test(x.tg || "")) && !/^Po/.test(nx?.tg || "")) { phrase(i, "Pl+Par", "Pl+Gen"); return; }
    if (t.ctx?.lemma === "mearkkašit" && !stop(t) && nx) { const z = /^A\.Attr/.test(nx.tg || "") ? i + 2 : i + 1; if (/^N\.Sg\.Nom/.test(toks[z]?.tg || "") && nom(toks[z])?.key === "Sg+Nom" && nom(toks[z]).f["Sg+Par"]) { phrase(z, "Sg+Par", "Sg+Nom"); return; } }
    // Vanhemmat ja opettajien täytyy -> Vanhempien ja opettajien täytyy
    if (/^täyty(y|i)$|täytyy$/.test(cur(t)) && low(toks[i - 2]) === "ja" && nom(p0(i))?.key.endsWith("+Gen") && toks[i - 3]) { const z = toks[i - 3], q = nom(z); if (q && /Nom$/.test(q.key) && q.f[q.key.slice(0, 3) + "Gen"]) { phrase(i - 3, q.key.slice(0, 3) + "Gen", q.key); return; } if (/^vánhemat$/.test(low(z))) { set(z, i === 3 ? "Vanhempien" : "vanhempien"); return; } }
    // Buot mánáin lea riekti = Kaikilla lapsilla on oikeus
    if (/^L\.(Prs|Prt)/.test(t.tg || "") && /^(riekti|vuoigatvuohta|vejolašvuohta|lohpi|dárbu)$/.test(low(nx)) && /^N\.Pl\.Loc/.test(p0(i)?.tg || "")) { const z = p0(i), c = z.ctx?.f?.["Pl+Ade"]; if (c) set(z, i === 1 ? capitalize(c) : c); if (low(toks[i - 2]) === "buot" && /^kaikissa$/i.test(cur(toks[i - 2]))) set(toks[i - 2], i === 2 ? "Kaikilla" : "kaikilla"); if (c) return; }
    if (/^iežaset$/.test(w) && /^oman$/.test(cur(t)) && /^eatnigiela$/.test(low(nx)) && /^äidinkielen$/.test(cur(nx))) { set(t, "omaa"); set(nx, "äidinkieltään"); return; }
    // Vielljan orru … = Veljeni asuu … (omistusliite, ei essiivi)
    { const K = { __proto__: null, vielljan: ["veljeni", "broren min", "my brother"], oabbán: ["siskoni", "søsteren min", "my sister"], eadnán: ["äitini", "moren min", "my mother"], "áhččán": ["isäni", "faren min", "my father"], nieidan: ["tyttäreni", "datteren min", "my daughter"], bártnán: ["poikani", "sønnen min", "my son"], "áhkkun": ["isoäitini", "bestemoren min", "my grandmother"], "áddján": ["isoisäni", "bestefaren min", "my grandfather"] }[w]; if (K && !toks.slice(0, i).some((x, k) => cl[k] === cl[i] && /Nom/.test(x.tg || "")) && /^(N\.Ess|N\.Sg\.(Gen|Acc)|)$/.test(t.tg || "") && /^[VL]\.(Prs|Prt)\.Sg3/.test(nx?.tg || "")) { set(t, i === 0 ? capitalize(K[0]) : K[0]); return; } }
    // Dál galgat mii vázzit = Nyt meidän pitää kävellä
    if (/^(galgat|galgan|galgá|galggat|galget|galgabehtet|fertet|ferten|ferte|fertejit|fertebehtet)$/.test(w) && /^(pitää|täytyy)$/.test(cur(t)) && nx && !stop(t)) { const G = { __proto__: null, mun: "minun", don: "sinun", son: "hänen", mii: "meidän", dii: "teidän", sii: "heidän", moai: "meidän", doai: "teidän", soai: "heidän" }[low(nx)], z = toks[i + 2]; if (G && /^PP\.Nom/.test(nx.tg || "") && z?.ctx?.pos === "V" && !stop(nx)) { set(nx, cur(t)); set(t, G); const b = verb(z)?.base; if (b) set(z, b); return; } }
    if (w === "ala" && /^(šillju|šilju)$/.test(low(p0(i))) && /^päälle$/.test(cur(t))) { set(p0(i), "pihalle"); return; }
    if (w === "dan" && /^sen$/.test(cur(t)) && (stop(t) || !nx) && toks.some((x, k) => k < i && cl[k] === cl[i] && /^(in|it|ii|eat|ehpet|eai|ean|eahppi|eaba)$/.test(low(x)))) { set(t, "sitä"); return; }
    if (w === "dilli" && (stop(t) || !nx || /^(ja|muhto)$/.test(low(nx)) || nx.tg === "V.Inf") && /^tilanne(tta)?$/.test(cur(t)) && /^(buorre|ollu|unnán)$/.test(low(p0(i))) && toks.slice(0, i).some((x) => /^(mus|dus|sus|mis|dis|sis|munnos|dudnos|sudnos)$/.test(low(x)))) { set(t, "aikaa"); set(p0(i), { __proto__: null, buorre: "hyvin", ollu: "paljon", unnán: "vähän" }[low(p0(i))]); return; }
    if (w === "nieidasis" && toks[0] && !/^gánda/.test(low(toks[0]))) { set(t, /goarru|goarui|gođđá/.test(toks.slice(0, i).map(low).join(" ")) ? "tyttärelleen" : "tyttärelleen"); return; }
    if (/^V\.PrfPrc/.test(t.tg || "") && /^(L\.(Prs|Prt))/.test(p0(i)?.tg || "") && !/(nut|nyt|neet|ttu|tty|tu|ty)$/.test(cur(t).split(" ")[0])) { const f = (t.opts || []).find((o) => /^\S*(nut|nyt)$/.test(o)); if (f) { const v = verb({ ...t, opts: [f], choice: 0 }), pl = /(Pl|Du)\d/.test(p0(i).tg); set(t, pl ? f.replace(/nut$/, "neet").replace(/nyt$/, "neet") : f); return; } }
    if (w === "buolaš" && /^(kylmyys|pakkanen)$/.test(cur(t)) && /^N\.Sg\.Nom/.test(nx?.tg || "") && !stop(t)) { set(t, "kylmä"); return; }
    if (w === "maid" && /^mitkä$/.test(cur(t)) && /^(das|dan|dasa|dain)$/.test(low(p0(i)))) { set(t, "mitä"); return; }
    if (w === "vuolgit" && /^lähteä$/.test(cur(t)) && low(p0(i)) === "go") { const P = /(\w+)go$/.test(low(toks[0])) ? /tgo$/.test(low(toks[0])) ? "Sg2" : "" : (toks.slice(0, i).find((x) => /^[VL]\.(Prs|Prt)\.(Sg|Pl)[12]/.test(x.tg || ""))?.tg || "").slice(-3), f = P && finMuotoForms("lähteä", "V")?.[`Prs+${P}`]; if (f) { set(t, Array.isArray(f) ? f[0] : f); return; } }
    // Maŋŋel skuvlla = Koulun jälkeen
    if (/^maŋŋ(el|il)$/.test(w) && /^jälkeen$/i.test(cur(t)) && !stop(t) && (i === 0 || /^(ja|muhto)$/.test(low(p0(i)))) && nx && /Gen$/.test(nom(nx)?.key || "") && /^N\./.test(nx.tg || "") && !(/^N\./.test(toks[i + 2]?.tg || "") && nx.tg === "N.Sg.Gen" && /Gen$/.test(nom(toks[i + 2])?.key || ""))) { const g = cur(nx); set(t, i === 0 ? capitalize(g) : g); set(nx, "jälkeen"); return; }
    // son jearai háliidango (mun) = haluanko; galgatgo don = pitääkö sinun
    if (w === "háliidango" && /^\(eikö\)|^halunnutko$/.test(cur(t))) { set(t, "haluanko"); return; }
    if (/^(galgatgo|galggatgo)$/.test(w) && /^pid[äa]mmekö$/i.test(cur(t)) && nx) { const G = { __proto__: null, don: "sinun", mii: "meidän", moai: "meidän", doai: "teidän" }[low(nx)]; if (G) { set(t, i === 0 ? "Pitääkö" : "pitääkö"); set(nx, G); return; } }
    // oahppat lohkat, čállit ja rehkenastit: kaikki -maan/-mään
    if (t.tg === "V.Inf" && !/m[aä][aä]n,?$/.test(cur(t)) && toks.slice(0, i).some((x) => /^(oahppat|oahpahit|oahpahallat)$/.test(x.ctx?.lemma || "")) && /m[aä][aä]n,?$/.test(cur(toks.slice(0, i).reverse().find((x) => x.tg === "V.Inf") || {}) || "")) { const b = verb(t)?.base, f = b && finMuotoForms(b, "V")?.["Prs+Pl3"], q = f && (Array.isArray(f) ? f[0] : f).split(" / ")[0], m = q && /^(\S+?)(vat|vät)$/.exec(q); if (m) { set(t, m[1] + (m[2] === "vat" ? "maan" : "mään")); return; } }
    if (w === "guhtot" && /^laidun$/.test(cur(t)) && t.tg === "V.Prs.Pl3") { set(t, "laiduntavat"); return; }
    if (w === "juolggis" && /^jalassa$/.test(cur(t)) && low(p0(i)) === "bávččagahttán") { set(t, "jalkansa"); return; }
    if (w === "duojis" && /^käsityössä$/.test(cur(t)) && /^(beroštit|liikot)$/.test(p0(i)?.ctx?.lemma || "")) { set(t, "käsityöstä"); if (/^välittävät$/.test(cur(p0(i)))) { set(p0(i), "ovat"); set(t, "kiinnostuneita käsityöstä"); } return; }
    if (w === "gahččan" && /^pudota$/.test(cur(t))) { set(t, /(Pl|Du)\d/.test(p0(i)?.tg || "") ? "pudonneet" : "pudonnut"); return; }
    if (w === "dalle" && /^sitten$/.test(cur(t)) && i > 0) { set(t, "silloin"); return; }
    if (w === "bures" && /^hyvin$/.test(cur(t)) && toks.slice(0, i).some((x, k) => cl[k] === cl[i] && L0(x) === "liikot")) { set(t, "paljon"); return; }
    // omaa kieltä -> omaa kieltään
    if (/^(iežaset|iežas)$/.test(w) && /^omaa$/.test(cur(t)) && nom(nx)?.key === "Sg+Par" && /[aä]$/.test(cur(nx))) { const q = cur(nx), v = q.slice(-1); set(nx, /(aa|ää)$/.test(q) ? `${q}ns${v}` : `${q}${v}n`); return; }
    if (/^mannan$/.test(w) && /^mennyt$/.test(cur(t)) && /^(čoahkkimis|čoahkkima|čoahkkimii|válggain|dilálašvuođas)$/.test(low(nx))) { set(t, "viime"); return; }
    // Festivála lágiduvvo: lauseen alun perusmuotoinen substantiivi on subjekti
    if (i === 0 && /^N\.Sg\.(Gen|Acc)/.test(t.tg || "") && w === (t.ctx?.lemma || "").toLowerCase() && nx && !stop(t) && nom(t)?.f["Sg+Nom"] && (/uvvo(j|t)?$|uvvui$/.test(low(nx)) || /^[VL]\.(Prs|Prt)\.Sg3/.test(nx.tg || ""))) { const f = String(nom(t).f["Sg+Nom"]).split(" / ")[0]; set(t, f.charAt(0).toUpperCase() + f.slice(1)); return; }
    // Kaikki, jotka haluavat osallistua, heidän täytyy -> Kaikkien, jotka …, täytyy
    if (/^heidän täytyy$/.test(cur(t)) && /^(buohkat|sii)$/.test(low(toks[0])) && /^(geat|guđet)$/.test(low(toks[1])) && /,/.test(p0(i)?.punct || "")) { set(toks[0], low(toks[0]) === "sii" ? "Niiden" : "Kaikkien"); set(t, "täytyy"); return; }
    // työskentelevät kolme ihmistä -> työskentelee kolme ihmistä; puhuvat saamen -> puhuvat saamea
    if (/^V\.(Prs|Prt)\.Pl3/.test(t.tg || "") && /^M\./.test(nx?.tg || "") && !stop(t) && !toks.slice(0, i).some((x) => /^(N\.Pl\.Nom|PP\.Nom|PR\.)/.test(x.tg || "")) && !/ /.test(cur(t))) { const v = verb(t), f = v?.f?.[/Prt/.test(t.tg) ? "Prt+Sg3" : "Prs+Sg3"]; if (f) { set(t, String(Array.isArray(f) ? f[0] : f).split(" / ")[0]); return; } }
    if (/^(hállat|hupmat|máhttit|oahppat|lohkat|ipmirdit)$/.test(L0(t)) && /^(sámegiela|dárogiela|suomagiela|eaŋgalasgiela|ruoŧagiela)$/.test(low(nx)) && /en,?$/.test(cur(nx)) && nom(nx)?.f["Sg+Par"] && !stop(t)) { set(nx, String(nom(nx).f["Sg+Par"]).split(" / ")[0] + (/,$/.test(cur(nx)) ? "," : "")); return; }
    if (/^vuorjašuvvan$/.test(w) && /^(olemme|olette|ovat|olen|olet|on|)$/.test(cur(p0(i)) || "")) { set(t, "huolissaan"); const S = { __proto__: null, Sg1: "huolissani", Sg2: "huolissasi", Pl1: "huolissamme", Pl2: "huolissanne" }[/(Sg|Pl)[123]/.exec(p0(i)?.tg || "")?.[0]]; if (S) set(t, S); return; }
    if (/^davviguovlluide$/.test(w)) { set(t, "pohjoisiin alueisiin"); return; }
    // Pl.Nom ilman taivutustaulua (koululoma -> koululomat): vain sanat, joiden vartalo ei muutu
    if (t.tg === "N.Pl.Nom" && !nom(t) && /^\p{L}+[aeiouyäö][lmnrsvhj]([aoöuyä])$/u.test(cur(t)) && !t.name) { set(t, `${cur(t)}t`); return; }
    if (/^meressä$/.test(cur(t)) && toks.slice(Math.max(0, i - 2), i).some((x) => x.ctx?.lemma === "bossut")) { set(t, "mereltä"); return; }
    if (w === "dassái" && /^(jagi|vahku|mánu|diimmu|beaivvi)$/.test(low(p0(i))) && /^siihen/.test(cur(t))) { set(t, "sitten"); return; }
    if (t.tg === "V.Prt.Sg1" && /^tutustuminen$/.test(cur(t))) { set(t, "tutustuin"); return; }
    if (/^ovat$/.test(cur(t)) && /^(ollu|olu)$/.test(low(nx)) && /^L\./.test(t.tg || "") && !C.some(([x, q]) => q < i && /Nom/.test(x.tg || ""))) { set(t, "on"); return; }
    if (/^N\.Sg\.Loc/.test(t.tg || "") && (n && /\+(Ine|Ade)$/.test(n.key) && n.f?.["Sg+Ela"] || /ss[aä](ni|si|ns[aä]|mme|nne)$/.test(cur(t))) && (low(p0(i)) === "oassi" || /^PP\.Gen/.test(p0(i)?.tg || "") && low(toks[i - 2]) === "oassi")) { const px = /(ssa|ssä)(ni|si|nsa|nsä|mme|nne)$/.exec(cur(t)); if (px) set(t, cur(t).replace(px[0], (px[1] === "ssa" ? "sta" : "stä") + px[2])); else phrase(i, "Sg+Ela", n.key); return; }
    if (w === "buohccin" && leatB && /^potilaana$/.test(cur(t))) { set(t, "sairaana"); return; }
    if (t.ctx?.lemma === "lohkat" && low(nx) === "ahte" && /^l[uo]k/.test(cur(t))) { swapVerb(t, "sanoa"); return; }
    // de riŋge munnje: käskymuoto ehtolauseen jälkeen (soita minulle)
    if (/^(riŋge|riŋges)$/.test(w) && /^(munnje|midjiide)$/.test(low(nx)) && !C.some(([x]) => /Nom/.test(x.tg || "")) && low(p0(i)) !== "ii") { set(t, "soita"); return; }
    if (t.ctx?.lemma === "riŋget" && / puhelimella$/.test(cur(t))) set(t, cur(t).replace(/ puhelimella$/, ""));
    if (w === "seamma" && /^sama$/.test(cur(t)) && /^Adv/.test(nx?.tg || "") && !/^(go|láhkái)$/.test(low(nx))) { set(t, "yhtä"); return; }
    if (w === "badjel" && /^(ylitse|yli)$/.test(cur(t)) && (nx?.ctx?.pos === "Num" || /^\d/.test(low(nx)))) { set(t, "yli"); return; }
    if (w === "gaskaija" && /^keskiyötä$/.test(cur(t)) && /^(lei|lea)$/.test(low(nx))) { set(t, "keskiyö"); return; }
    if (w === "seavdnjat" && /^tumma$/.test(cur(t)) && leatB && !C.some(([x, q]) => q < i && /Nom/.test(x.tg || ""))) { set(t, "pimeää"); return; }
    if (/^N\.Sg\.Loc/.test(t.tg || "") && t.ctx?.lemma === "guovlu" && /^(alueesta|seudusta)$/.test(cur(t)) && !(vb && /^(boahtit|vuolgit|fárret|viežžat|oažžut|gávdnat|johtit)$/.test(vb[0].ctx.lemma))) { set(t, "alueella"); if (/^(tästä|siitä|tuosta)$/.test(cur(p0(i)))) set(p0(i), { __proto__: null, "tästä": "tällä", siitä: "sillä", tuosta: "tuolla" }[cur(p0(i))]); return; }
    if (/^eará$/.test(low(p0(i))) && /^muuhun$/.test(cur(p0(i))) && /^N\.Sg\.Ill/.test(t.tg || "")) { set(p0(i), "toiseen"); return; }
    // buhtadusa daid bohccuid ovddas maid guovža lea goddán = korvausta niistä poroista, jotka karhu on tappanut
    if (low(nx) === "ovddas" && !stop(t) && n && /\+Gen$/.test(n.key) && toks.slice(0, i).some((x) => /^(gáibidit|máksit|giitit|oažžut|buhtadit|buhtadus|máksu|giitu|bálká)$/.test(x.ctx?.lemma || "") || /^giitu$/.test(low(x))) && !nx.fixed) { if (phrase(i, n.key.replace("Gen", "Ela"), n.key)) { nx.opts = ["", ...(nx.opts || [])]; nx.choice = 0; nx.ruleLock = true; } return; }
    if (w === "maid" && /^PR/.test(t.tg || "") && /^(mikä|minkä|mitä)$/.test(cur(t))) { const a = toks.slice(Math.max(0, i - 2), i).reverse().find((x) => /^N\./.test(x.tg || "")); if (a && /^N\.Pl/.test(a.tg)) { set(t, "jotka"); const p = p0(i), h = cur(p) ? p : toks[i - 2]; if (h && !stop(h) && !/,$/.test(cur(h))) set(h, `${cur(h)},`); return; } if (a && /^mikä$/.test(cur(t)) && /^N\.Sg/.test(a.tg)) { set(t, "jonka"); return; } }
    // löydät avaimeni: kokonaisobjekti omistusliitteellä
    if (/^N\.(Sg|Pl)\.Acc/.test(t.tg || "") && /^PP\.Gen/.test(p0(i)?.tg || "") && vb && /^(gávdnat|váldit|vuovdit|láhppit|suoládit|oastit|vajáldahttit)$/.test(vb[0].ctx.lemma) && /(i|j)a(ni|si|nsa|mme|nne)$/.test(cur(t)) && !C.some(([x, q]) => q < i && /^(in|it|ii|eat|ehpet|eai)$/.test(low(x)))) { const b = t.opts.find((o) => /^\p{Ll}+t$/u.test(o)); const m = /(ni|si|nsa|mme|nne)$/.exec(cur(t)); if (b && m && /N\.Pl/.test(t.tg)) { set(t, b.slice(0, -1) + m[1]); return; } }
    // Kulkuneuvo: girdiin = lentokoneella; dálki heittot = huono sää; nu buolaš = niin kylmä; biila vuolgá johtui = käyntiin
    if (/Com$/.test(t.tg || "") && /^N\.Sg/.test(t.tg || "") && VEH.test(t.ctx?.lemma || "") && n?.f?.["Sg+Ade"] && / kanssa$|kanssa,?$/.test(cur(t))) { set(t, n.f["Sg+Ade"]); return; }
    if (/^N\.Sg\.Com/.test(t.tg || "") && VEH.test(t.ctx?.lemma || "") && t.ctx?.f?.["Sg+Ade"] && /kanssa/.test(cur(t))) { set(t, (t.ctx.prefix || "") + t.ctx.f["Sg+Ade"]); return; }
    if (w === "heittot" && /^heikko$/.test(cur(t)) && toks.some((x) => /^(dálki|dálkkádat|siivu|geaidnu)$/.test(x.ctx?.lemma || ""))) { set(t, "huono"); return; }
    if (w === "buolaš" && /^pakkanen$/.test(cur(t)) && /^(nu|hui|menddo|nu)$/.test(low(p0(i)))) { set(t, "kylmä"); return; }
    if (w === "johtui" && /^kulkemiseen$|^liikkeelle$/.test(cur(t)) && C.some(([x]) => /^(vuolgit|oažžut)$/.test(x.ctx?.lemma || ""))) { set(t, "käyntiin"); return; }
    if (w === "áiggis" && low(p0(i)) === "boares" && C.some(([x]) => /^(muitalit|hállat|hupmat|lohkat)$/.test(x.ctx?.lemma || ""))) { set(p0(i), "vanhoista"); set(t, "ajoista"); return; }
    // Sii geat … galget dieđihit = Heidän, jotka …, pitää ilmoittaa
    if (/^(pitävät|täytyvät)$/.test(cur(t)) && /^V\..*Pl3/.test(t.tg || "") && toks.slice(i + 1, i + 4).some((x) => x.tg === "V.Inf") && i > 1 && /^PR\.Pl\.Nom/.test(toks[1].tg || "")) { const h = toks[0]; if (low(h) === "sii") { set(h, /,$/.test(cur(h)) ? "Heidän," : "Heidän"); set(t, "pitää"); return; } if (/^N\.Pl\.Nom/.test(h.tg || "") && nom(h)?.f?.["Pl+Gen"]) { inflect(h, "Pl+Gen"); set(t, "pitää"); return; } }
    // gáibidit buoret bálkká ja oaneheabbo bargobeivviid = parempaa palkkaa ja lyhyempiä työpäiviä
    if (/^N\.(Sg|Pl)\.Acc/.test(t.tg || "") && vb && /^(gáibidit|vuordit|ohcat)$/.test(vb[0].ctx.lemma) && n && /\+(Gen|Par|Ess)$/.test(n.key)) {
      const N2 = n.key.slice(0, 2), A = p0(i); if (!/Par$/.test(n.key)) inflect(t, `${N2}+Par`);
      if (/^(buoret|buorebut)$/.test(low(A))) set(A, N2 === "Sg" ? "parempaa" : "parempia"); else if (/(eabbo|ebbo|it)$/.test(low(A)) && /mm[aä]n$/.test(cur(A))) set(A, cur(A).replace(/mm([aä])n$/, N2 === "Sg" ? "mp$1$1" : "mpi$1")); return; }
    // galledit su = vierailla hänen luonaan; tekijä puuttuu relatiivilauseesta: jossa he kertovat
    if (vb?.[0].ctx.lemma === "galledit" && /^vierail/.test(cur(vb[0])) && i - vb[1] === 1) {
      const P = { __proto__: null, mu: "luonani", du: "luonasi", su: "hänen luonaan", min: "luonamme", din: "luonanne", sin: "heidän luonaan" }[w];
      if (P && !(nx && !stop(t) && ["N", "A", "Po"].includes(nx.ctx?.pos) && nx.tg !== "V.Inf")) { set(t, P); return; }
      if (t.ctx?.human && n && /^(Sg|Pl)\+(Par|Gen)$/.test(n.key) && n.f?.[`${n.key.slice(0, 2)}+Gen`]) { phrase(i, `${n.key.slice(0, 2)}+Gen`, n.key); set(t, `${cur(t)} luona`); return; } }
    if (/^PR\.Sg\.Loc/.test(t.tg || "") && /^V\.(Prs|Prt)\.Pl3$/.test(nx?.tg || "") && /(vat|vät)$/.test(cur(nx)) && !C.some(([x, q]) => q > i && /Nom/.test(x.tg || "")) && !nx.fixed) { set(nx, `he ${cur(nx)}`); return; }
    if (w === "eahkediid" && /^iltoja$/.test(cur(t))) { set(t, "iltaisin"); return; }
    if (w === "beaivet" && /^päivällä$/.test(cur(t))) { set(t, "päivisin"); return; }
    if (t.ctx?.lemma === "beaivi" && /Nom/.test(t.tg || "") && /^päivä$/i.test(cur(t))) { const v = C.find(([x]) => x.ctx?.pos === "V" && /^(báitit|luoitádit|badjánit)$/.test(x.ctx.lemma)); if (v) { set(t, /^P/.test(cur(t)) ? "Aurinko" : "aurinko"); swapVerb(v[0], { __proto__: null, "báitit": "paistaa", "luoitádit": "laskea", "badjánit": "nousta" }[v[0].ctx.lemma]); } }
  });
  // Testilauseiden viat 25.12.: Gos leat dii? = Missä te olette?; guđe + paikka = missä …; lean gávppis oastimin = kaupassa
  if (/\?/.test(toks[toks.length - 1]?.punct || "") && /^(gos|goas|mo|manne)$/.test(low(toks[0])) && /^L\.(Prs|Prt)|^V\.(Prs|Prt)/.test(toks[1]?.tg || "") && /^(mun|don|son|mii|dii|sii)$/.test(low(toks[2])) && !toks[1].fixed && !toks[2].fixed && /^(ovat|olet|olen|on|olemme|olette|oli|olin|olit|olimme|olitte|olivat)$/.test(cur(toks[1]))) {
    const pr = /^o(li|le|n$|v)/.test(cur(toks[1])) && /^ol(i|in|it|imme|itte|ivat)$/.test(cur(toks[1])) ? { mun: "olin", don: "olit", son: "oli", mii: "olimme", dii: "olitte", sii: "olivat" } : { mun: "olen", don: "olet", son: "on", mii: "olemme", dii: "olette", sii: "ovat" };
    set(toks[1], pr[low(toks[2])]); toks[2].swapPrev = true;  // sanat paikoillaan, vain järjestys vaihtuu
  }
  if (low(toks[0]) === "guđe" && /^kenessä$/i.test(cur(toks[0])) && /^N\.Sg\.Loc/.test(toks[1]?.tg || "")) set(toks[0], "Missä");
  toks.forEach((t, i) => {
    if (t.ctx?.lemma === "orrut" && /^(olet|olette|on|olen|olemme|ovat)$/.test(cur(t)) && low(toks[0]) === "guđe") swapVerb(t, "asua");
    if (/^N\.Sg\.Loc/.test(t.tg || "") && /^L\./.test(toks[i - 1]?.tg || "") && /min$/.test(low(toks[i + 1])) && toks[i + 1]?.ctx?.pos === "V" && /(sta|stä)$/.test(cur(t)) && nom(t)?.f?.["Sg+Ine"]) inflect(t, "Sg+Ine");
    if (/^gipsejuvvon$/.test(low(t))) { t.unknown = false; set(t, "kipsattu"); }
  });
  // 13. Máŋggas + monikon verbi = monet
  toks.forEach((t, i) => { if (low(t) === "máŋggas" && /^moni$/i.test(cur(t)) && /(vat|vät)$/.test(cur(toks[i + 1] || {}))) set(t, /^M/.test(cur(t)) || i === 0 ? "Monet" : "monet"); });
  if (typeof senAgoSet === "function") senAgoSet(toks, "fin", cur, set);
  if (typeof senTail === "function") senTail(toks, "fin", cur, set);
}
const SME_FIN_GEN = { __proto__: null, sii: "heidän", dii: "teidän", mii: "meidän", soai: "heidän", doai: "teidän", moai: "meidän" };
