"use strict";
// --- Kielioppi (käyttäjä 2026-12-03): oma näkymä, osat Taivutus (ryhmät, säännöt, oma sana) ja Astevaihtelu. Toistaiseksi
// Työkalut-asetuksen BETA-kytkimellä (DEV: päällä): selitykset odottavat saamen opettajan tarkistusta ja norjan ja englannin käännöksiä.
// Sanan ryhmä päätellään sen omista muodoista: ryhmä näytetään vain, kun sen säännöt antavat kaikki sanakirjan muodot
// (substantiivit, verbit ja adjektiivit; mallin mittaus 2026-12-03: 68 992 sanaa ryhmässä, 1 797 ei missään).
(() => {
// Norja ja englanti: kielioppi-i18n.js (suomenkielinen lause -> käännös, {0} = kohta, johon tulee muoto). L("…") ja L`…`
let fiOnly = false;
const lng = () => (fiOnly || typeof sanastoLang !== "function" ? "fi" : sanastoLang()), I18N = window.KIELIOPPI_I18N || {};
const L = (x, ...v) => { const key = typeof x === "string" ? x : x.reduce((a, b, i) => a + "{" + (i - 1) + "}" + b), k = lng(); let o = key; if (k !== "fi") { o = (I18N[k] || {})[key]; if (o === undefined) { if (/[a-zåäö]{3}/i.test(key)) (window.__kgMiss = window.__kgMiss || new Set()).add(k + ": " + key); o = key; } } return v.length ? o.replace(/\{(\d)\}/g, (_, i) => v[i]) : o; };
const inFi = (f) => { fiOnly = true; try { return f(); } finally { fiOnly = false; } };
const DI = { ie: "i", uo: "u", ea: "e", oa: "o" }, SH = (z) => z.replace(/(ie|uo|ea|oa)(i?[^aáeiouyäöâ]+)$/, (m, a, b) => DI[a] + b);
const VOWS = "aiuáeo", PN = ["Sg1", "Sg2", "Sg3", "Du1", "Du2", "Du3", "Pl1", "Pl2", "Pl3"];
let CASES = [["Sg+Nom", "Nominatiivi", "mikä?"], ["Sg+Gen", "Genetiivi", "minkä?"], ["Sg+Acc", "Akkusatiivi", "mitä?"], ["Sg+Ill", "Illatiivi", "mihin?"], ["Sg+Loc", "Lokatiivi", "missä? mistä?"], ["Sg+Com", "Komitatiivi", "minkä kanssa?"], ["Ess", "Essiivi", "minä?"],
  ["Pl+Nom", "Nominatiivi", "mitkä?"], ["Pl+Gen", "Genetiivi", "minkä?"], ["Pl+Acc", "Akkusatiivi", "mitä?"], ["Pl+Ill", "Illatiivi", "mihin?"], ["Pl+Loc", "Lokatiivi", "missä? mistä?"], ["Pl+Com", "Komitatiivi", "minkä kanssa?"]];
// [vahva aste, uusi loppuvokaali (a i u á e o), mitkä loppuvokaalit lyhentävät diftongin, pääte]
const X = "aiuáiu", Y = "aiuáeo";
const N = { "Sg+Gen": [0, Y, "", ""], "Sg+Acc": [0, Y, "", ""], "Sg+Ill": [1, "iáuáiu", "aueo", "i"], "Sg+Loc": [0, Y, "", "s"], "Sg+Com": [0, X, "ieo", "in"], Ess: [1, Y, "", "n"], "Pl+Nom": [0, Y, "", "t"], "Pl+Gen": [0, X, "ieo", "id"], "Pl+Acc": [0, X, "ieo", "id"], "Pl+Ill": [0, X, "ieo", "ide"], "Pl+Loc": [0, X, "ieo", "in"], "Pl+Com": [0, X, "ieo", "iguin"] };
const V1 = {}, put = (pre, rows) => rows.forEach((r, i) => r && (V1[pre + PN[i]] = r));
put("Ind+Prs+", [[0, "aáu", "", "n"], [0, "aáu", "", "t"], [1, "ááu", "", ""], [1, "eeo", "aiu", ""], [1, "aiu", "", "beahtti"], [1, "aiu", "", "ba"], [1, "aiu", "", "t"], [1, "aiu", "", "behtet"], [1, "eeo", "aiu", "t"]]);
put("Ind+Prt+", [[1, "eeo", "aiu", "n"], [1, "eeo", "aiu", "t"], [0, "aiu", "i", "i"], [0, "aiu", "i", "ime"], [0, "aiu", "i", "ide"], [0, "aiu", "i", "iga"], [0, "aiu", "i", "imet"], [0, "aiu", "i", "idet"], [1, "eeo", "aiu", ""]]);
const CE = ["lin", "lit", "lii", "leimme", "leidde", "leigga", "leimmet", "leiddet", "le"], PE = ["žan", "žat", "š", "žetne", "žeahppi", "žeaba", "žat", "žehpet", "žit"];
put("Cond+Prs+", CE.map((e) => [0, "aáo", "u", e.replace("l", "š")])); put("Pot+Prs+", PE.map((e) => [0, "aeo", "iu", e]));
put("Imprt+", [[1, "ooo", "aiu", "n"], [0, "aeo", "", ""], [1, "ooo", "aiu", "s"], null, null, [1, "ooo", "aiu", "ska"], null, [1, "eeo", "aiu", "t"], [1, "ooo", "aiu", "set"]]);
Object.assign(V1, { "Ind+Prs+ConNeg": [0, "aeo", "", ""], "Ind+Prt+ConNeg": [1, "aáo", "u", "n"], "Cond+Prs+ConNeg": [0, "aáo", "u", "še"], "Pot+Prs+ConNeg": [0, "aeo", "iu", "š"], PrfPrc: [1, "aáo", "u", "n"], "Actio+Ess": [1, "aiu", "", "me"] });
V1["Actio+Ess"] = [1, "aiu", "", "min"];
const tab = (o, pre, list) => list.forEach((e, i) => e !== null && (o[pre + PN[i]] = e)), V2 = {}, V3 = {};
tab(V2, "Ind+Prs+", ["an", "at", "a", "etne", "eahppi", "eaba", "at", "ehpet", "it"]); tab(V2, "Ind+Prt+", ["edjen", "edjet", "ii", "eimme", "eidde", "eigga", "eimmet", "eiddet", "e"]);
tab(V2, "Cond+Prs+", ["ivččen", "ivččet", "ivččii", "ivččiime", "ivččiide", "ivččiiga", "ivččiimet", "ivččiidet", "ivčče"]); tab(V2, "Pot+Prs+", ["eaččan", "eaččat", "eažžá", "ežže", "eažžabeahtti", "eažžaba", "eažžat", "eažžabehtet", "ežžet"]);
tab(V2, "Imprt+", ["ehkon", "", "ehkos", "eadnu", "eahkki", "ehkoska", "ehkot", "ehket", "ehkoset"]); Object.assign(V2, { "Ind+Prs+ConNeg": "", "Ind+Prt+ConNeg": "an", "Cond+Prs+ConNeg": "ivčče", "Pot+Prs+ConNeg": "eačča", PrfPrc: "an", "Actio+Ess": "eamen" });
tab(V3, "Ind+Prs+", ["Vn", "Vt", "V", "Vjetne", "Vbeahtti", "Vba", "Vt", "Vbehtet", "Vjit"]); tab(V3, "Ind+Prt+", ["Vjedjen", "Vjedjet", "Wi", "Wime", "Wide", "Wiga", "Wimet", "Widet", "Vje"]);
tab(V3, "Cond+Prs+", CE.map((e) => "V" + e)); tab(V3, "Pot+Prs+", PE.map((e) => "V" + e)); tab(V3, "Imprt+", ["Vjehkon", "V", "Vjehkos", "Vjeadnu", "Vjeahkki", "Vjehkoska", "Vjeatnot", "Vjehket", "Vjehkoset"]);
Object.assign(V3, { "Ind+Prs+ConNeg": "V", "Ind+Prt+ConNeg": "Vn", "Cond+Prs+ConNeg": "Vle", "Pot+Prs+ConNeg": "Vš", PrfPrc: "Vn", "Actio+Ess": "Vmin" });
// Ryhmät, joissa vartalo on genetiivissä: päätteet genetiivin vartaloon
const E2 = { "Sg+Gen": "a", "Sg+Acc": "a", "Sg+Ill": "ii", "Sg+Loc": "is", "Sg+Com": "iin", "Pl+Nom": "at", "Pl+Gen": "iid", "Pl+Acc": "iid", "Pl+Ill": "iidda", "Pl+Loc": "iin", "Pl+Com": "iiguin" };
const E4 = { "Sg+Gen": "a", "Sg+Acc": "a", "Sg+Ill": null, "Sg+Loc": "as", "Sg+Com": "ain", "Pl+Nom": "at", "Pl+Gen": "aid", "Pl+Acc": "aid", "Pl+Ill": "aide", "Pl+Loc": "ain", "Pl+Com": "aiguin" };
const E3 = { á: { "Sg+Gen": "á", "Sg+Acc": "á", "Sg+Ill": "ái", "Sg+Loc": "ás", "Sg+Com": "áin", "Pl+Nom": "át", "Pl+Gen": "áid", "Pl+Acc": "áid", "Pl+Ill": "áide", "Pl+Loc": "áin", "Pl+Com": "áiguin" }, o: { "Sg+Gen": "o", "Sg+Acc": "o", "Sg+Ill": "ui", "Sg+Loc": "os", "Sg+Com": "uin", "Pl+Nom": "ot", "Pl+Gen": "uid", "Pl+Acc": "uid", "Pl+Ill": "uide", "Pl+Loc": "uin", "Pl+Com": "uiguin" } };
const EX = { "Sg+Gen": "", "Sg+Acc": "", "Sg+Ill": "i", "Sg+Loc": "s", "Sg+Com": "in", Ess: "n", "Pl+Nom": "t", "Pl+Gen": "id", "Pl+Acc": "id", "Pl+Ill": "ide", "Pl+Loc": "in", "Pl+Com": "iguin" };
// ryhmä g: N1a… (vaihteleva), N0a… (ei vaihtelua), N2, N4, N3á, N3o, V1, V0 (ei vaihtelua), V2, V3
function build(d, tag) {
  const st = [], add = (kind, from, to, text) => st.push({ kind, from, to, text }), w = d.w, g = d.g, isN = g[0] === "N";
  if (isN && tag === "Sg+Nom") return { form: w, steps: [{ kind: "base", from: w, to: w, text: L("Perusmuoto.") }] };
  if (/^(N[01]|V[01])/.test(g)) {
    const s = isN ? w : w.slice(0, -1), v = s.slice(-1), r = (isN ? N : V1)[tag]; if (!r) return null; const [strong, vs, di, end] = r, vary = g[1] === "1";
    if (!isN) add("base", w, s, L("Ota infinitiivistä pois -t."));
    let b = s.slice(0, -1), cur = s;
    if (!vary) add("base", s, s, L("Tässä ryhmässä ei ole astevaihtelua."));
    else if (strong) add("grade", cur, cur, L`Tässä muodossa on vahva aste, joten <b class="gd">${d.gd}</b> säilyy.` + (tag === "Sg+Ill" ? L(" Illatiivissa aste on aina vahva.") : ""));
    else { const n = b.slice(0, -d.gd.length) + d.hd; add("grade", cur, n + v, L`Tässä muodossa on heikko aste: <b class="gd">${d.gd}</b> → <b class="hd">${d.hd}</b>.`); b = n; cur = b + v; }
    const nv = vs[VOWS.indexOf(v)]; if (!nv) return null;
    if (nv !== v) { add("vowel", cur, b + nv, tag === "Sg+Ill" ? L`Illatiivin -i:n edellä loppuvokaali vaihtuu: <b>${v} → ${nv}</b>. Siksi lopussa on <b>${nv}i</b>.` : L`Loppuvokaali vaihtuu tässä muodossa: <b>${v} → ${nv}</b>.`); cur = b + nv; }
    const m = /(ie|uo|ea|oa)(i?[^aáeiouyäöâ]+)$/.exec(b);
    if (di.includes(v) && m) { const n = SH(b); add("diph", cur, n + nv, L`Seuraavassa tavussa on nyt <b>${nv + (end[0] === "i" ? "i" : "")}</b>. Sen edellä diftongi lyhenee: <b>${m[1]} → ${DI[m[1]]}</b>.`); b = n; cur = b + nv; }
    else if (m) add("diph", cur, cur, L`Diftongi <b>${m[1]}</b> säilyy tässä muodossa.`);
    add("end", cur, cur + end, end ? L`Lisää pääte <b>-${end}</b>.` : L("Ei päätettä: muoto on valmis.")); return { form: cur + end, steps: st };
  }
  if (g === "NX") { const e = EX[tag]; add("base", w, w, L("Sana pysyy kokonaan samana.")); add("end", w, w + e, e ? L`Lisää pääte <b>-${e}</b>.` : L("Ei päätettä.")); return { form: w + e, steps: st }; }
  // Ilman genetiivivartaloa (Npl = vain monikossa, esim. mihcamárat; sweep 09.12.: d.gen puuttui -> TypeError oma sana -kohdassa) ei rakennetta
  if (isN && !d.gen) return null;
  if (isN) {
    if (tag === "Ess") {
      if (g === "N2v") { const s = d.gen.slice(0, -1); add("base", w, s, L("Ota genetiivi ja siitä pois -a.")); add("end", s, s + "in", L("Lisää <b>-in</b>.")); return { form: s + "in", steps: st }; }
      if (g === "N4") { const f = d.ill.slice(0, -2) + "an"; add("base", d.ill, d.ill.slice(0, -2), L("Ota illatiivista pois -ii.")); add("end", d.ill.slice(0, -2), f, L("Lisää <b>-an</b>.")); return { form: f, steps: st }; }
      const b = /ái$/.test(w) ? w.slice(0, -1) + "jin" : /[aáeiouyäö]$/.test(w) ? w + "n" : /š$/.test(w) && g[1] === "3" ? w.slice(0, -1) + "žin" : w + "in"; add("end", w, b, L`Essiivi tehdään perusmuodosta, ei genetiivistä. Lisää <b>-${/[aáeiouyäö]$/.test(w) && !/ái$/.test(w) ? "n" : "in"}</b>.` + (/ái$/.test(w) ? L(" i vaihtuu j:ksi.") : /ž/.test(b.slice(-3)) ? L(" š vaihtuu ž:ksi.") : "")); return { form: b, steps: st };
    }
    add("base", w, d.gen, L("Ota genetiivi. Se pitää osata tai katsoa sanakortista, koska sitä ei voi päätellä perusmuodosta."));
    const s = d.gen.slice(0, -1);
    if (g === "N4" && tag === "Sg+Ill") { add("grade", d.gen, d.ill, L`Illatiivissa konsonantti vahvistuu, ja lopussa on <b>-ii</b>.`); return { form: d.ill, steps: st }; }
    const e = (g.startsWith("N2") ? E2 : g === "N4" ? E4 : E3[g[2]])[tag], v = d.gen.slice(-1); if (e === v) { add("end", d.gen, d.gen, L("Muoto on sama kuin genetiivi.")); return { form: d.gen, steps: st }; }
    add("end", d.gen, s + e, L`Vaihda genetiivin loppu: <b>-${v} → -${e}</b>.`); return { form: s + e, steps: st };
  }
  if (g === "V2") {
    const s = w.slice(0, -2), e = V2[tag]; if (e === undefined) return null; add("base", w, s, L("Ota infinitiivistä pois -it."));
    if (e === "") { let n = s; if (/[^aáeiouyäö][^aáeiouyäö]$/.test(n)) n = n.slice(0, -1); else if (/[dhg]$/.test(n)) n = n.slice(0, -1) + "t"; add("final", s, n, n === s ? L("Ei päätettä. Loppukirjain kelpaa sanan loppuun, joten mikään ei muutu.") : n.length < s.length ? L`Ei päätettä. Sana ei pääty kahteen konsonanttiin, joten viimeinen jää pois: <b>${s.slice(-2)} → ${n.slice(-1)}</b>.` : L`Ei päätettä. Sana ei voi päättyä kirjaimeen ${s.slice(-1)}, joten <b>${s.slice(-1)} → t</b>.`); return { form: n, steps: st }; }
    add("end", s, s + e, L`Lisää pääte <b>-${e}</b>.`); return { form: s + e, steps: st };
  }
  const s = w.slice(0, -2), v = w.slice(-2, -1), W = { e: "i", á: "á", o: "u" }[v], e = V3[tag]; if (e === undefined || !W) return null; add("base", w, s + v, L("Ota infinitiivistä pois -t."));
  if (e[0] === "W" && W !== v) add("vowel", s + v, s + W, L`Preteritin i:n edellä loppuvokaali vaihtuu: <b>${v} → ${W}</b>.`);
  const x = e[0] === "W" ? W : v, r = e.slice(1); add("end", s + x, s + x + r, r ? L`Lisää pääte <b>-${r}</b>.` : L("Ei päätettä: muoto on valmis.")); return { form: s + x + r, steps: st };
}
let G = [["V", "V1", "I: -at, -it, -ut", "Parillinen tavumäärä ja astevaihtelu.", ["Ota infinitiivistä pois <b>-at, -it</b> tai <b>-ut</b>: mannat → mann.", "Katso taulukosta aste. Heikossa asteessa sanan keskellä oleva konsonantti vaihtuu: mann → man.", "Lisää taulukon pääte sellaisenaan: mann + e → manne.", "Jos päätteessä on <span class=\"b d\">*</span>, lyhennä päätettä edeltävän tavun diftongi."], "mannat boahtit orrut lohkat"], ["V", "V2", "II: -it", "Pariton tavumäärä. Vartalo pysyy samana.", ["Ota infinitiivistä pois <b>-it</b>.", "Lisää pääte. Astevaihtelua tai diftongin lyhenemistä ei ole.", "Kieltomuodossa ja sinä-käskyssä ei ole päätettä. Loppuun jäävä <b>d, h, g → t</b>, ja kahdesta konsonantista viimeinen jää pois."], "muitalit ráhkadit háliidit"], ["V", "V3", "III: -et, -át, -ot", "Supistuneet verbit. Ei astevaihtelua.", ["Ota infinitiivistä pois <b>-et, -át</b> tai <b>-ot</b> ja lisää taulukon pääte sellaisenaan: čilget → čilg + en → čilgen.", "Loppuvokaali <b>e, á tai o</b> säilyy useimmissa muodoissa.", "Preteritin i:n edellä <b>e → i</b> ja <b>o → u</b>."], "čilget čohkkát liikot"], ["V", "V0", "I, ei vaihtelua", "Harvinainen: kuten ryhmä I, mutta konsonantti ei vaihdu.", ["Toimi kuten ryhmässä I, mutta jätä aste huomiotta."], "massit vuoššat"], ["V", "Vleat", "leat (olla)", "Epäsäännöllinen. Opettele taulukkona.", ["Preesens, preteriti, konditionaali ja potentiaali ovat omia muotojaan.", "Perfekti: <b>leat</b> oikeassa persoonassa + pääverbin partisiippi.", "Oahpassa <b>leat</b> ja <b>ii</b> kuuluvat ryhmään II, vaikka niissä on vain yksi tavu."], ""], ["V", "Vneg", "in, it, ii (ei)", "Kieltoverbi taipuu persoonassa, mutta ei aikamuodossa.", ["Valitse kieltoverbi persoonan mukaan.", "Preesens: pääverbin kieltomuoto. Preteriti: kieltoverbi pysyy samana, ja pääverbi on partisiipissa.", "Kielteinen käsky: <b>ale</b> (sinä), <b>alli</b> (te kaksi), <b>allet</b> (te) + kieltomuoto."], ""], ["N", "N1", "I: konsonantti vaihtuu", "Parillinen tavumäärä. Suurin ryhmä. Valitse loppuvokaali.", ["Katso taulukosta aste. Vahva on nominatiivissa, yksikön illatiivissa ja essiivissä, heikko muualla.", "Ota pois loppuvokaali ja lisää taulukon pääte sellaisenaan: skuvla → skuvl + ii → skuvlii.", "Jos päätteessä on <span class=\"b d\">*</span>, lyhennä päätettä edeltävän tavun diftongi."], {"a": "giehta giella skuvla", "i": "guolli goahti girji", "u": "viessu bargu luondu", "á": "mánná oabbá rádjá", "e": "reive gáffe", "o": "mirko kruvdno"}], ["N", "N0", "I: mikään ei vaihdu", "Parillinen tavumäärä, sama konsonantti kaikissa muodoissa: tekijänimet (-eaddji) ja monet lainasanat.", ["Konsonantti ei vaihdu missään muodossa.", "Ota pois loppuvokaali ja lisää taulukon pääte sellaisenaan: stáda → stád + ii → stádii.", "Jos päätteessä on <span class=\"b d\">*</span>, lyhennä diftongi. Näissä sanoissa diftongin voi usein myös jättää: <b>ohppiid</b> tai <b>oahppiid</b>."], {"a": "stáda plána", "i": "oahppi ášši", "u": "girku gáldu", "á": "ránnjá linnjá", "e": "láse málle", "o": "biro millo"}], ["N", "N4", "I: pitkät -laš, -us, -at", "Pitkät sanat, joiden perusmuodosta puuttuu loppuvokaali a: -laš, -us, -at.", ["Katso genetiivi sanakortista: siinä loppu <b>-a</b> palaa.", "Vaihda genetiivin -a taulukon päätteeseen.", "Illatiivissa konsonantti vahvistuu ja loppu on <b>-ii</b>. Essiivi tehdään illatiivista: <b>-ii → -an</b>."], "sápmelaš mearrádus servodat"], ["N", "NX", "I: vokaali ei muutu", "Nimet ja uudet lainasanat, joiden vokaali ei muutu.", ["Pidä sana kokonaan samana.", "Lisää pääte sellaisenaan: rádio → rádios.", "Oahpassa nimillä ja lainoilla ei ole omaa ryhmää. Näillä sanoilla on ryhmän I päätteet, mutta yksikön illatiivi on <b>-i</b>: rádioi.", "Monet nimet kuuluvat muihin ryhmiin: <b>Norga</b> on ryhmää I, jossa konsonantti vaihtuu (Norgga, Norgii)."], "rádio euro kilo"], ["N", "N2", "II: tavu lisää, konsonantti vaihtuu", "Pariton tavumäärä. Perusmuoto ja essiivi ovat heikkoja, muut muodot vahvoja.", ["Katso genetiivi sanakortista. Sanaan tulee lisää tavu, ja konsonantti voi vahvistua.", "Vaihda genetiivin <b>-a</b> taulukon päätteeseen.", "Essiivi tehdään perusmuodosta: <b>-n</b> vokaalin ja <b>-in</b> konsonantin jälkeen."], "beana gielas doarjja"], ["N", "N2v", "II: tavu lisää", "Pariton tavumäärä, sama vartalo. Perusmuodon loppukonsonantti voi olla eri kuin genetiivissä.", ["Katso genetiivi sanakortista.", "Vaihda genetiivin <b>-a</b> taulukon päätteeseen.", "Essiivi tehdään genetiivistä: <b>-a → -in</b>."], "suohkan álbmot čoahkkin"], ["N", "N3á", "III: loppu -á", "Supistuneet: perusmuoto on heikko, ja genetiivi päättyy -á.", ["Katso genetiivi sanakortista.", "Vaihda genetiivin <b>-á</b> taulukon päätteeseen.", "Essiivi tehdään perusmuodosta: -is → <b>-isin</b>, -i → <b>-jin</b>."], "olmmái čuokkis bálggis"], ["N", "N3o", "III: loppu -o", "Supistuneet: perusmuoto on heikko, ja genetiivi päättyy -o.", ["Katso genetiivi sanakortista.", "Vaihda genetiivin <b>-o</b> taulukon päätteeseen. i:n edellä o on <b>u</b>.", "Essiivi tehdään perusmuodosta: vokaalin jälkeen <b>-n</b>, <b>-š → -žin</b>."], "boazu suolu olmmoš"], ["N", "Npl", "Vain monikko", "Sanat, joilla ei ole yksikköä, kuten joulu ja housut.", ["Näitä sanoja on kaikissa kolmessa ryhmässä. Katso monikon illatiivi sanakortista.", "<b>-iidda</b>: ryhmä II (beassážat → beassážiidda).", "<b>-ide</b>: ryhmä I (juovllat → juovllaide). Jos sanan loppuosa on ryhmää III, ryhmä on III: Fearasullot, loppuosa suolu."], ""], ["A", "A1", "I: parilliset", "Monikon nominatiivin viimeisessä tahdissa on kaksi tavua.", ["Katso monikon nominatiivi: nuorra → nuorat, hávski → hávskit, lihkolaš → lihkolaččat.", "Sana taipuu kuin ryhmän I substantiivi. Konsonantti vaihtuu osassa sanoista."], ""], ["A", "A2", "II: parittomat", "Monikon nominatiivin viimeisessä tahdissa on kolme tavua.", ["Katso monikon nominatiivi: suohtas → suohttasat, bivnnut → bivnnuhat.", "Sana taipuu kuin ryhmän II substantiivi. Konsonantti voi vahvistua."], ""], ["A", "A3", "III: supistuneet", "Vartalo on supistunut.", ["Katso monikon nominatiivi: njálggis → njálgát, stuoris → stuorrát.", "Sana taipuu kuin ryhmän III substantiivi. Konsonantti voi vahvistua."], ""], ["A", "Asame", "Sama sana", "Suurin ryhmä. Attribuutti on se muoto, jota käytetään substantiivin edellä (nuori ihminen). Tässä ryhmässä se on sama kuin perusmuoto.", ["Substantiivin edessä: perusmuoto, ei sijapäätettä.", "Yksinään adjektiivi taipuu kuin samanmuotoinen substantiivi."], "dehálaš nuorra vejolaš"], ["A", "As", "Saa -s", "Substantiivin edellä käytetään -s-muotoa, yksinään perusmuotoa.", ["Substantiivin edessä: <b>-s</b>-muoto, joka ei taivu.", "Loppuvokaali voi muuttua, joten tarkista muoto sanakortista."], "guhkki boaris headju"], ["A", "Aa", "Muuttuu muuten", "Substantiivin edellä sana menettää loppukonsonantin tai vartalo muuttuu.", ["Muotoa ei voi päätellä varmasti: opettele se sanan mukana."], "ođas garas čielggas"], ["A", "Aagr", "buorre", "Ei attribuuttia: sana taipuu substantiivin mukana.", ["Sana saa saman sijan ja luvun kuin substantiivi.", "Poikkeus: yksikön illatiivissa ja lokatiivissa käytetään genetiivin muotoa: <b>buori biilii</b>."], ""], ["A", "Acmp", "Vertailu", "Komparatiivi ja superlatiivi.", ["Ryhmät I ja III: <b>-t</b> ja <b>-mus</b> (nuorat, nuoramus; stuorit, stuorimus).", "Ryhmä II: <b>-t</b> tai <b>-bbo</b> ja <b>-mos</b> (boarráset tai boarráseabbo, boarráseamos). Rinnakkaisia muotoja on useita.", "Substantiivin edellä käytetään lyhyttä <b>-t</b>-muotoa, ja vertailumuoto ei taivu.", "-laš-sanoilla on sekä ryhmän I että ryhmän II muotoja."], "nuorra guhkki somá"], ["P", "Ppers", "Persoonat", "Minä, sinä, hän sekä kaksikko ja monikko. Opettele taulukkona.", ["Genetiivi ja akkusatiivi ovat samat.", "Lokatiivi päättyy <b>-s</b>."], ""], ["P", "Pdem", "Osoittavat", "dat, dát, diet, duot, dot: se, tämä ja eri etäisyydet.", ["Kaikki taipuvat samalla mallilla: vain sanan alku vaihtuu.", "Yksikön illatiivi päättyy <b>-sa</b> ja komitatiivi <b>-inna</b>."], ""], ["P", "Pint", "Kysyvät, relatiivit", "gii (kuka), mii (mikä), guhte, goabbá, makkár.", ["gii ja mii ovat epäsäännöllisiä. Samoja sanoja käytetään kysyttäessä ja relatiivilauseessa.", "Sanan <b>mii</b> yksikön akkusatiivi on <b>máid</b> tai <b>maid</b>. Muoto <b>man</b> tarkoittaa: mikä näistä."], ""], ["P", "Pind", "Epämääräiset", "muu, joku, toinen, moni.", ["Yksinään useimmat taipuvat kuin ryhmän I, II tai III substantiivi.", "<b>buot</b> (kaikki) ja <b>juohke</b> (joka) eivät taivu."], ""], ["P", "Pref", "ieš, toinen toinen", "Itse ja vastavuoroiset.", ["<b>ieš</b> (itse), monikossa ja kaksikossa <b>ieža</b>. Muissa sijoissa on oma vartalonsa ja omistusliite.", "Toisiaan: kaksi ihmistä <b>goabbat guoibmi</b>, useampi <b>guhtet guoibmi</b>. Jälkimmäinen sana taipuu ja saa omistusliitteen.", "Myös <b>nubbi nuppi</b>: kahdesta yksikkö (nubbi nubbái), useammasta monikko (nuppit nuppiide)."], ""], ["M", "Mcard", "Perusluvut", "Taipuvat sijassa ja luvussa.", ["Perusluvut kuuluvat ryhmään I. <b>okta</b> ja <b>golbma</b> taipuvat kuin -a-substantiivit.", "Yksikön akkusatiivi on sama kuin nominatiivi: golbma. Poikkeukset: <b>okta</b> (ovtta), <b>nolla</b> ja <b>miljon</b> (miljovnna).", "<b>čieža, gávcci, ovcci, logi</b> ja <b>čuođi</b> ovat jo perusmuodossa heikkoja: logi → lohkái.", "<b>guokte</b>, <b>njeallje</b> ja monet muut muuttavat loppuvokaalia. Käytä taulukkoa.", "Poikkeus: <b>duhát</b> kuuluu ryhmään II (duháhat)."], ""], ["M", "Mord", "Järjestysluvut", "ensimmäinen, toinen, kolmas…", ["Kolmannesta alkaen pääte on <b>-t</b>.", "Kuuluvat ryhmään II, ilman astevaihtelua: goalmmát → goalmmáda, <b>t → d</b>. <b>vuosttaš</b>: vuosttaža.", "Poikkeus: <b>nubbi</b> kuuluu ryhmään I, ja konsonantti vaihtuu (nuppit).", "Kieliopissa järjestysluvut luetaan adjektiiveihin."], ""], ["M", "Mcoll", "Joukkoluvut", "Kaksin, kolmisin (ihmisistä).", ["Kuuluvat ryhmään II, ja konsonantti vaihtuu: golmmas → golbmasa. <b>guovttis</b> on ryhmää II (<b>guoktása</b>) tai III (<b>guoktá</b>).", "Kieliopissa joukkoluvut luetaan substantiiveihin."], ""]];

const $k = (id) => document.getElementById(id);
const PRN = ["mun", "don", "son", "moai", "doai", "soai", "mii", "dii", "sii"];
let PFI = ["minä", "sinä", "hän", "me (2)", "te (2)", "he (2)", "me", "te", "he"];
const CL = (c) => `${c[1]}<small>${c[2]}</small>`;
let MOOD = [["Ind+Prs+", "Preesens (teen)"], ["Ind+Prt+", "Preteriti (tein)"], ["Cond+Prs+", "Konditionaali (tekisin)"], ["Pot+Prs+", "Potentiaali (tehnen)"], ["Imprt+", "Imperatiivi (tee!)"]];
let TOP = [["V", "Verbit"], ["N", "Substantiivit"], ["A", "Adjektiivit"], ["P", "Pronominit"], ["M", "Lukusanat"]];
let top_ = "N", g = G.findIndex((x) => x[1] === "N1"), vw = "a", sec = "T", open = false, path = [], cur = null, task = null, aq = "";
// Taivutus A-3 (käyttäjä 04.12.): sanaluokka valikkopainikkeesta, haku ja ? aina samassa kohdassa, ryhmä omalla sivullaan
let menu = false, note = "", listTop = 0;
const E=(x,d)=>d?`<b class="kg-e d">-${x}*</b>`:`<b class="kg-e">-${x}</b>`,B=s=>`<span class="kg-b ${s?"s":"w"}">${s?L("vahva"):L("heikko")}</span>`;
const row=(a,c)=>`<tr><th scope="row">${a}</th>${c.map(x=>`<td>${x}</td>`).join("")}</tr>`,sep=(t,n)=>`<tr class="kg-sep"><th colspan="${n}">${t}</th></tr>`,wrap=(h,b)=>`<div class="kg-tw"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${b}</tbody></table></div>`;
const fold_=(t,x)=>`<details class="kg-ex"><summary>${t}</summary><div>${x}</div></details>`;
function table(q){const k=q[1];if(STATIC[k])return STATIC[k]();
 if(k==="N1"||k==="N0"){const i=VOWS.indexOf(vw),v1=k==="N1",r=c=>{const x=c[0]==="Sg+Nom"?[1,vw.repeat(6),"",""]:N[c[0]];return row(CL(c),[...(v1?[B(x[0])]:[]),E(x[1][i]+x[3],x[2].includes(vw))])},n=v1?3:2;const h=[L("Muoto"),...(v1?[L("Aste")]:[]),L("Loppu")];return wrap(h,sep(L("Yksikkö"),n)+CASES.slice(0,7).map(r).join(""))+fold_(L("Monikko"),wrap(h,CASES.slice(7).map(r).join("")))}
 const T={N2:E2,N2v:E2,N4:E4,"N3á":E3["á"],N3o:E3.o,NX:EX}[k];if(T){const r=c=>row(CL(c),[c[0]==="Sg+Nom"?L("perusmuoto"):c[0]==="Ess"&&k!=="NX"?L("katso säännöt"):c[0]==="Sg+Ill"&&k==="N4"?L("<b>-ii</b>, vahvistuu"):c[0]==="Sg+Gen"&&k!=="NX"?L("sanakortista"):T[c[0]]?`<b>-${T[c[0]]}</b>`:L("ei päätettä")]);const h=[L("Muoto"),k==="NX"?L("Pääte"):L("Genetiivin lopun tilalle")];return wrap(h,sep(L("Yksikkö"),2)+CASES.slice(0,7).map(r).join(""))+fold_(L("Monikko"),wrap(h,CASES.slice(7).map(r).join("")))}
 if(!/^V/.test(k))return"";const one=k==="V1"||k==="V0",h=one?[L("Muoto"),...(k==="V1"?[L("Aste")]:[]),"-at","-it","-ut"]:k==="V2"?[L("Muoto"),L("Pääte")]:[L("Muoto"),"-et","-át","-ot"],n=h.length;
 const c=t=>one?(V1[t]?[...(k==="V1"?[B(V1[t][0])]:[]),...[0,1,2].map(i=>E(V1[t][1][i]+V1[t][3],V1[t][2].includes("aiu"[i])))]:null):k==="V2"?[V2[t]===""?L("ei päätettä"):`<b>-${V2[t]}</b>`]:["e","á","o"].map(v=>`<b>-${V3[t].replace("V",v).replace("W",{e:"i","á":"á",o:"u"}[v])}</b>`);
 const rr=(l,t)=>{const x=c(t);return x?row(l,x):row(l,[`<span class="muted">${L("katso sanakortista")}</span>`,...Array(n-2).fill("")])},blk=m=>PN.map((p,i)=>rr(`${PRN[i]}<small>${PFI[i]}</small>`,m[0]+p)).join("");
 const basic=wrap(h,sep(MOOD[0][1],n)+blk(MOOD[0]))+fold_(MOOD[1][1],wrap(h,blk(MOOD[1])))+fold_(L("Kielto, perfekti ja parhaillaan"),wrap(h,rr(L("in (kielto)"),"Ind+Prs+ConNeg")+rr(L("lean (perfekti)"),"PrfPrc")+rr(L("lean (parhaillaan)"),"Actio+Ess")));
 return basic+MOOD.slice(2).map(m=>`<details class="kg-ex"><summary>${m[1]}</summary><div>${wrap(h,sep(m[1],n)+blk(m)+(m[0]==="Imprt+"?"":rr(L("in (kielto)"),m[0]+"ConNeg")))}${m[0]==="Cond+Prs+"&&k!=="V2"?`<p class="small muted">${L("Konditionaalissa on kaksi rinnakkaista päätettä, -šin ja -lin. Molemmat ovat käytössä.")}</p>`:""}</div></details>`).join("")}
let HINT={N:[["-vuohta, -dna, -bma, -mi, -kta","N1","99–100 %"],["-eaddji, -ija","N0","noin 100 %"],["-hus, -dat, -hat, -muš","N4","99–100 %"],["-dus","N4","noin 89 %"],["-laš","N4","95 %"],["-an, -in, -en, -on, -et, -ár, -áš","N2v","99–100 %"]],A:[["-aš, -eaddji, -las, -meahttun, -lágan","Asame","97–100 %"],["-la, -va, -ta (lainasanat)","Asame","97–100 %"],["-il, -ái","As","100 %"],["-is, -as, -i, -at","","ei voi päätellä, hae sana"]]};
const o=(t,n)=>({t,n}),VOW6=["a","i","u","á","e","o"];
const accV=v=>({q:"Katso sanakortista yksikön akkusatiivi. Mitä siinä tapahtuu?",o:[o("Sama tavumäärä, konsonantti vaihtuu, loppuvokaali pysyy","N1"),o("Mikään ei vaihdu","N0"),o("Tulee tavu lisää ja loppuun -a","N2"),...(v==="i"?[o("Loppu vaihtuu: -á","N3á")]:v==="u"?[o("Loppu vaihtuu: -o","N3o")]:[]),o("Sana on nimi tai uusi laina, esim. radio","NX")]});
let TREE={V:{q:"Mihin infinitiivi päättyy?",o:[o("-et, -át tai -ot","V3"),o("-at tai -ut","V1"),o("-it",{q:"Montako tavua? Yhdyssanasta laske vain viimeinen osa.",o:[o("Parillinen: 2 tai 4","V1"),o("Pariton: 3 tai 5","V2")]})]},
N:{q:"Mihin kirjaimeen perusmuoto päättyy?",o:[...VOW6.map(v=>o("-"+v,{v,...accV(v)})),o("Konsonantti",{q:"Katso sanakortista yksikön akkusatiivi. Mihin se päättyy?",o:[o("-á","N3á"),o("-o","N3o"),o("-a",{q:"Montako tavua akkusatiivissa on? Yhdyssanasta laske vain viimeinen osa.",o:[o("4 tai 6: parillinen","N4"),o("3 tai 5: pariton",{q:"Muuttuuko konsonantti sanan keskellä?",o:[o("Muuttuu","N2"),o("Ei muutu. Vain viimeinen voi vaihtua.","N2v")]})]})]}),o("Vain monikko, esim. housut","Npl")]},
A:{q:"Katso sanakortista attribuutti. Se on muoto, jota käytetään substantiivin edellä. Millainen se on?",o:[o("Sama kuin perusmuoto","Asame"),o("Päättyy -s, mutta perusmuoto on erilainen","As"),o("Jokin muu muoto","Aa"),o("Sana on buorre (hyvä)","Aagr")]}};
function tips(d,tag){const r=inFi(()=>build(d,tag));if(/^N[234]/.test(d.g)&&/^Sg\+(Gen|Acc)$/.test(tag))return[L("Tämä muoto pitää opetella ulkoa. Muut muodot tehdään siitä.")];const out=[];
 for(const x of r.steps){const b=[...x.text.matchAll(/<b[^>]*>(.*?)<\/b>/g)].map(m=>m[1]),k=x.kind;let t="";
 if(k==="base")t=/ei ole astevaihtelua/.test(x.text)?"":/-it\./.test(x.text)?L("Ota lopusta pois <b>-it</b>."):/-t\./.test(x.text)?L("Ota lopusta pois <b>-t</b>."):/^Ota genetiivi/.test(x.text)?L`Aloita genetiivistä <b lang="se">${d.gen}</b>.`:/illatiivista/.test(x.text)?L`Aloita illatiivista <b lang="se">${d.ill}</b>, ota pois -ii.`:/kokonaan samana/.test(x.text)?L("Sana ei muutu."):"";
 else if(k==="grade")t=b.length===2?L`Heikko aste: vaihda keskeltä <b>${b[0]} → ${b[1]}</b>.`:/vahvistuu/.test(x.text)?L("Konsonantti vahvistuu, loppuun <b>-ii</b>."):L`Vahva aste: pidä keskellä <b>${b[0]}</b>.`;
 else if(k==="vowel")t=L`Vaihda loppuvokaali <b>${b[0]}</b>.`;else if(k==="diph")t=x.from===x.to?"":L`Lyhennä diftongi <b>${b[1]}</b>.`;
 else if(k==="end")t=/Vaihda genetiivin loppu/.test(x.text)?L`Vaihda loppu <b>${b[0]}</b>.`:/Ei päätettä|sama kuin/.test(x.text)?L("Päätettä ei ole."):b[0]?L`Lisää loppuun <b>${b[0]}</b>.`:"";
 else if(k==="final")t=b.length?L`Viimeinen kirjain <b>${b[b.length-1]}</b>.`:L("Päätettä ei ole.");
 if(t)out.push(t)}return out}

// Vakiotekstit valitulla kielellä; vaihtuu vain, kun kieli vaihtuu. Luettelot ovat samassa järjestyksessä, joten valinnat säilyvät
let BASE = null; const GDHD = '<p><b class="gd">GD</b> on vahva aste (<span lang="se">gievrras dássi</span>), <b class="hd">HD</b> heikko (<span lang="se">headju dássi</span>, <span lang="se">geahnohis dássi</span>). Asteita on kolme: III, II ja I. Yksi sana käyttää tavallisesti kahta vierekkäistä.</p>';
const BE = { "Ind+Prs+": ["am", "are", "is", "are", "are", "are", "are", "are", "are"], "Ind+Prt+": ["was", "were", "was", "were", "were", "were", "were", "were", "were"], "Cond+Prs+": Array(9).fill("would be"), "Pot+Prs+": Array(9).fill("may be") };
let relangKey = "fi/fin";
function relang() {
  const key = lng() + "/" + settings.lang; if (key === relangKey) return false;
  relangKey = key; recs.clear(); cur = null; task = null;
  const B = (BASE = BASE || { G, CASES, PFI, MOOD, TOP, HINT, TREE, SHORT }), tree = (n) => (typeof n === "string" ? n : { ...n, q: L(n.q), o: n.o.map((x) => ({ t: L(x.t), n: tree(x.n) })) }), L3 = (xs) => xs.map((x) => [x[0], L(x[1]), ...(x.length > 2 ? [L(x[2])] : [])]);
  G = B.G.map((x) => [x[0], x[1], L(x[2]), L(x[3]), x[4].map((y) => L(y)), x[5]]); CASES = L3(B.CASES); MOOD = L3(B.MOOD); TOP = L3(B.TOP); PFI = B.PFI.map((x) => L(x));
  HINT = Object.fromEntries(Object.entries(B.HINT).map(([k, v]) => [k, v.map((x) => [L(x[0]), x[1], L(x[2])])])); TREE = Object.fromEntries(Object.entries(B.TREE).map(([k, v]) => [k, tree(v)])); SHORT = Object.fromEntries(Object.entries(B.SHORT).map(([k, v]) => [k, [L(v[0]), L(v[1]), L(v[2])]]));
  return true;
}
const trCol = () => (LANGUAGES[settings.lang] || {}).col || "finnish_translation";
// Sanan merkitys käyttöliittymän kielellä; konekäännösehdotus (≈) vain, jos se on asetuksissa päällä
const gloss = (w) => { const x = splitList(w[trCol()] || "")[0]; if (x) return x; const m = mtText(mtOf(w.id, settings.lang)); return m ? "≈ " + splitList(m)[0] : ""; };
// Astevaihtelutaulukon esimerkkisanan merkitys (suomennos on valmiina taulukossa)
const exTr = (x) => { if (settings.lang === "fin") return x[2]; const r = all("SELECT * FROM dictionary WHERE sme_lemma = ? AND pos = ? ORDER BY COALESCE(freq, 0) DESC LIMIT 1", [x[0], x[3]])[0]; return x[settings.lang === "nob" ? 4 : 5] || (r ? gloss(r) : ""); };
// --- Sana sanakirjasta: muodot, suomennos ja ryhmä ---
const recs = new Map();
function rec(id) {
  if (recs.has(id)) return recs.get(id);
  if (recs.size > 200) recs.clear();
  const data = loadWord(id), w = data.word, p = w.pos;
  const d = { id, p, w: w.sme_lemma, fi: gloss(w), gd: w.gd_cluster || "", hd: w.hd_cluster || "", F: data.paradigm, word: w, g: "" };
  const f = (t) => d.F.get(t) || [];
  if (["V", "N", "A"].includes(p) && d.F.size) {
    const cand = [], stem = p === "V" ? d.w.slice(0, -1) : d.w, v = stem.slice(-1), vary = d.gd && stem.slice(0, -1).endsWith(d.gd);
    if (p === "V") {
      if (/(at|it|ut)$/.test(d.w)) { if (vary) cand.push("V1"); cand.push("V0"); if (/it$/.test(d.w)) cand.push("V2"); }
      if (/(et|át|ot)$/.test(d.w)) cand.push("V3");
    } else if (f("Sg+Acc").length && f("Sg+Ill").length) {
      // Rinnakkaisista vartaloista se, jonka sarja täsmää
      d.gens = f("Sg+Acc"); d.ills = f("Sg+Ill");
      if (VOWS.includes(v)) { if (vary) cand.push("N1" + v); cand.push("N0" + v); }
      if (d.gens.some((x) => /a$/.test(x))) cand.push("N2v", "N2", "N4");
      if (d.gens.some((x) => /á$/.test(x))) cand.push("N3á");
      if (d.gens.some((x) => /o$/.test(x))) cand.push("N3o");
      if (VOWS.includes(v) || v === "y") cand.push("NX");
    }
    const tags = p === "V" ? [...new Set([...Object.keys(V1), ...Object.keys(V2)])] : Object.keys(N);
    const fits = (c) => { d.g = c; return tags.every((t) => { const have = f(t); if (!have.length) return true; const r = build(d, t); return !r || have.includes(r.form); }); };
    const pairs = d.gens ? d.gens.flatMap((x) => d.ills.map((y) => [x, y])) : [[]];
    d.g = cand.find((c) => pairs.some(([x, y]) => { d.gen = x; d.ill = y; return fits(c); })) || "";
    // Vain monikossa taipuva sana (juovllat, beassážat): oma ryhmänsä myös Kokeile omaa sanaa -haussa (ennen "ei ryhmää"; 04.12.)
    if (p === "N" && !d.g && f("Pl+Nom").length && ![...d.F.keys()].some((t) => t.startsWith("Sg+"))) d.g = "Npl";
  }
  // leat ja kieltoverbi ovat omia korttejaan: Kokeile omaa sanaa -haku näyttää ne (ennen ei ryhmää; 04.12.)
  if (p === "V" && !d.g) d.g = d.w === "leat" ? "Vleat" : d.w === "ii" ? "Vneg" : "";
  if (p === "A") { d.at = f("Attr").includes(d.w) ? d.w : f("Attr")[0] || ""; d.co = f("Comp+Sg+Nom")[0] || ""; d.su = f("Superl+Sg+Nom")[0] || ""; }
  recs.set(id, d);
  return d;
}
const agr = (d) => (d.w === "buorre" ? "Aagr" : !d.at ? "" : d.at === d.w ? "Asame" : /s$/.test(d.at) ? "As" : "Aa");
const gid = (d) => (d.p === "A" ? agr(d) : /^N[01]/.test(d.g) ? d.g.slice(0, 2) : d.g);
const gname = (k) => { const q = G.find((x) => x[1] === k); return q ? TOP.find((x) => x[0] === q[0])[1].toLowerCase() + ", " + q[2] : ""; };
const fiOf = (d, t) => (d.fi && !d.fi.startsWith("≈") ? translationOfForm(d.word, [t], null, [d.fi]).split(" / ").slice(0, 2).join(" / ") : "").replace(/^\((ei|ikke|not|do not|did not)\) /, "");
const byLemma = (w, p) => all(`SELECT id, sme_lemma FROM dictionary WHERE lemma_fold = ? AND pos IN ('V','N','A') ORDER BY (sme_lemma = ?) DESC, (pos = ?) DESC, COALESCE(freq, 0) DESC LIMIT 6`, [fold(w), w, p]).map((r) => rec(r.id));
// Kirjoitettu sana: hakusana, ilman saamen kirjaimia, taivutettu muoto (beatnaga -> beana) tai suomen sana (käsi)
function findWords(x, p) {
  x = x.trim().replace(/\s+/g, " ");
  if (!x) return [];
  let r = byLemma(x, p);
  const exact = r.length > 0;
  if (!r.length) r = all(`SELECT DISTINCT d.id FROM paradigms q JOIN dictionary d ON d.id = q.word_id WHERE q.surface = ? AND d.pos IN ('V','N','A') ORDER BY (d.pos = ?) DESC, COALESCE(d.freq, 0) DESC LIMIT 4`, [x.toLowerCase(), p]).map((y) => rec(y.id));
  if (!r.length && hasTable("lemma_plain")) r = all(`SELECT d.id FROM lemma_plain l JOIN dictionary d ON d.id = l.word_id WHERE l.plain = ? AND d.pos IN ('V','N','A') ORDER BY (d.pos = ?) DESC, COALESCE(d.freq, 0) DESC LIMIT 4`, [fold(x), p]).map((y) => rec(y.id));
  const tl = settings.lang;
  if (!r.length && hasTable(tl + "_items")) r = all(`SELECT d.id FROM ${tl}_items i JOIN dictionary d ON d.id = i.word_id WHERE i.item = ? AND d.pos IN ('V','N','A') ORDER BY (d.pos = ?) DESC, i.first, COALESCE(d.freq, 0) DESC LIMIT 4`, [x.toLowerCase(), p]).map((y) => rec(y.id));
  if (!r.length && tl === "eng") { const q = x.toLowerCase().replace(/[%_]/g, ""), w = ", " + q + ","; if (q) r = all(`SELECT id FROM dictionary WHERE pos IN ('V','N','A') AND (instr(', ' || lower(eng_translation) || ',', ?) OR instr(', ' || lower(eng_translation) || ',', ?)) ORDER BY (pos = ?) DESC, COALESCE(freq, 0) DESC LIMIT 4`, [w, ", to " + q + ",", p]).map((y) => rec(y.id)); }
  return exact ? r.filter((d) => d.w === x).concat(r.filter((d) => d.w !== x)) : r;
}
function why(d) {
  const b = (x) => `<b lang="se">${esc(x)}</b>`, k = gid(d), syl = (x) => (x.toLowerCase().match(/[aáeiouyäöâæø]+/g) || []).length;
  if (d.p === "V") return k === "V3" ? L`Infinitiivi päättyy -${d.w.slice(-2)}, joten verbi on supistunut.` : /it$/.test(d.w) ? (k === "V2" ? L`Infinitiivi päättyy -it, ja ${syl(d.w) % 2 ? L`tavuja on ${syl(d.w)}: pariton` : L("tavumäärä on pariton")}.` : L("Infinitiivi päättyy -it, ja tavumäärä on parillinen.")) : L`Infinitiivi päättyy -${d.w.slice(-2)}.`;
  if (d.p === "A") return k === "Asame" ? L`Attribuutti on sama kuin perusmuoto: ${b(d.at)}.` : k === "As" ? L`Attribuutti on ${b(d.at)}, joka päättyy -s.` : k === "Aa" ? L`Attribuutti on ${b(d.at)}.` : "";
  return L`Perusmuoto ${b(d.w)}, akkusatiivi ${b(build(d, "Sg+Acc").form)}. ` + ({ N1: L`Tavumäärä pysyy, konsonantti vaihtuu (${esc(d.gd)} → ${esc(d.hd)}) ja loppuvokaali on -${d.w.slice(-1)}.`, N0: L`Mikään ei vaihdu, ja loppuvokaali on -${d.w.slice(-1)}.`, N4: L("Akkusatiivissa palaa loppu -a, ja viimeisessä osassa on parillinen määrä tavuja."), N2: L("Tulee tavu lisää, ja konsonantti vaihtuu sanan keskellä."), N2v: L("Tulee tavu lisää, mutta konsonantti ei vaihdu sanan keskellä."), "N3á": L("Akkusatiivi päättyy -á."), N3o: L("Akkusatiivi päättyy -o."), NX: L("Nimi tai laina, jonka vokaali ei muutu.") }[k] || "");
}
// --- Valmiit taulukot (pronominit, lukusanat, leat) suoraan sanakirjasta ---
const ST_CASES = ["Nom", "Gen", "Acc", "Ill", "Loc", "Com", "Ess"];
function formTable(w, pos, sub, title) {
  const r = all(`SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = ? ${sub ? "AND subtype = ?" : ""} AND EXISTS (SELECT 1 FROM paradigms q WHERE q.word_id = dictionary.id) ORDER BY id LIMIT 1`, sub ? [w, pos, sub] : [w, pos])[0];
  if (!r) return "";
  const d = rec(r.id), pl = d.F.has("Pl+Nom") && !d.F.has("Sg+Nom"), tags = d.F.has("Nom") ? ST_CASES : CASES.map((c) => c[0]), one = (t) => translationOfForm(d.word, [t], null, splitList(d.word[trCol()] || "").slice(0, 1));
  const line = (t, l) => `<tr><th scope="row">${l}</th><td lang="se"><b>${esc((d.F.get(t) || ["–"]).slice(0, 3).join("/"))}</b></td>${pl ? "" : `<td>${esc(one(t))}</td>`}</tr>`;
  const lab = (i) => (i < 7 ? CASES[i][1] : CASES[i][1]);
  return fold_([`<span lang="se">${esc(w)}</span>`, esc(title || (!pl && one(tags[0])) || d.fi)].filter(Boolean).join(" · "), `<div class="kg-tw"><table><thead><tr><th>${L("Muoto")}</th><th>${L("Saameksi")}</th>${pl ? "" : `<th>${L("Suomeksi")}</th>`}</tr></thead><tbody>${tags.map((t, i) => (pl ? (i < 7 ? "" : line(t, lab(i)) + (i === tags.length - 1 ? line("Ess", lab(6)) : "")) : (tags.length > 7 && i === 0 ? sep(L("Yksikkö"), 3) : "") + (i === 7 ? sep(L("Monikko"), 3) : "") + line(t, lab(i)))).join("")}</tbody></table></div>`);
}
const many = (ws, pos, sub) => ws.map((w) => formTable(w, pos, sub)).join("");
function leatTables() {
  const r = all("SELECT id FROM dictionary WHERE sme_lemma = 'leat' AND pos = 'V'")[0], d = r && rec(r.id);
  if (!d) return "";
  return MOOD.slice(0, 4).map((m) => fold_(m[1].replace(/ \(.*/, ""), `<div class="kg-tw"><table><tbody>${PN.map((p, i) => `<tr><th scope="row" lang="se">${PRN[i]}</th><td lang="se"><b>${esc((d.F.get(m[0] + p) || ["–"]).slice(0, 2).join("/"))}</b></td><td>${PFI[i]} ${esc(lng() === "en" ? BE[m[0]][i] : translationOfForm(d.word, [m[0] + p], null, [L("olla")]))}</td></tr>`).join("")}</tbody></table></div>`)).join("");
}
const STATIC = {
  Vleat: leatTables,
  Vneg: () => fold_(L("Näytä kieltoverbin taulukko"), `<div class="kg-tw"><table><tbody>${["in", "it", "ii", "ean", "eahppi", "eaba", "eat", "ehpet", "eai"].map((x, i) => `<tr><th scope="row" lang="se">${PRN[i]}</th><td lang="se"><b>${x}</b></td><td>${PFI[i]} ${lng() === "fi" ? ["en", "et", "ei", "emme", "ette", "eivät", "emme", "ette", "eivät"][i] : L("ei")}</td></tr>`).join("")}</tbody></table></div>`),
  Ppers: () => many(PRN, "Pron", "Pers"), Pdem: () => many(["dát", "diet", "duot", "dot"], "Pron", "Dem"),
  Pint: () => many(["gii", "mii", "guhte"], "Pron", "Rel") + many(["goabbá", "makkár"], "Pron", "Interr"), Pind: () => many(["eará", "muhtun", "nubbi", "soames", "máŋga"], "Pron", "Indef"),
  Mcard: () => many(["okta", "guokte", "golbma", "njeallje", "vihtta", "guhtta", "čieža", "gávcci", "ovcci", "logi", "čuođi", "duhát"], "Num"), Mord: () => many(["vuosttaš", "nubbi", "goalmmát", "njealját", "viđát", "guđát", "čihččet", "gávccát", "ovccát", "logát"], "A"),
  Pref: () => "",
  Mcoll: () => many(["guovttis", "golmmas"], "N"), Npl: () => many(["juovllat", "heajat", "beassážat", "Fearasullot"], "N"),
  A1: () => many(["nuorra", "hávski", "lihkolaš"], "A"), A2: () => many(["suohtas", "bivnnut"], "A"), A3: () => many(["njálggis", "stuoris", "jierbmái"], "A"),
};
// --- Näkymä ---
const btn = (a, b, c, p) => `<button type="button" class="chip-btn" data-kg-${a}="${esc(b)}" aria-pressed="${!!p}">${c}</button>`;
// Ryhmäkortti: nimi, tunnistettava loppu ja lyhyt selitys; valittuna säännöt aukeavat kortin alle (käyttäjä 2026-12-03)
let SHORT = {"A1": ["Adjektiivit I", "", "Parilliset: nuorra → nuorat."], "A2": ["Adjektiivit II", "", "Parittomat: suohtas → suohttasat."], "A3": ["Adjektiivit III", "", "Supistuneet: njálggis → njálgát."], "V1": ["Verbit I", "-at, -it, -ut", "Parillinen tavumäärä. Konsonantti vaihtuu, ja diftongi voi lyhentyä."], "V2": ["Verbit II", "-it", "Pariton tavumäärä. Vartalo pysyy samana, vain pääte vaihtuu."], "V3": ["Verbit III", "-et, -át, -ot", "Supistuneet. Konsonantti ei vaihdu."], "V0": ["Verbit I, ei vaihtelua", "", "Harvinainen. Kuten I, mutta konsonantti ei vaihdu."], "Vleat": ["leat", "olla", "Epäsäännöllinen. Opettele taulukkona."], "Vneg": ["in, it, ii", "en, et, ei", "Kieltoverbi taipuu persoonassa."], "N1": ["I, konsonantti vaihtuu", "-a, -i, -u, -á, -e, -o", "Parillinen tavumäärä. Suurin ryhmä."], "N0": ["I, mikään ei vaihdu", "-eaddji, plána", "Parillinen tavumäärä, sama konsonantti kaikissa muodoissa."], "N4": ["I, pitkät sanat", "-laš, -us, -at", "Perusmuodosta puuttuu loppuvokaali."], "N2": ["II, konsonantti vaihtuu", "-a, -as, -us", "Pariton tavumäärä. Taivutettuna tulee tavu lisää."], "N2v": ["II, konsonantti ei vaihdu", "-an, -in, -et, -ár", "Pariton tavumäärä. Taivutettuna tulee tavu lisää."], "N3á": ["III, loppu -á", "-is, -i", "Supistuneet. Taivutettuna loppuun tulee -á."], "N3o": ["III, loppu -o", "-u, -š", "Supistuneet. Taivutettuna loppuun tulee -o."], "NX": ["I, vokaali ei muutu", "Oslo, rádio, euro", "Vokaali ei muutu. Pääte lisätään sellaisenaan."], "Npl": ["Vain monikko", "", "Sanat, joilla ei ole yksikköä."]};
// Ryhmien saamenkieliset nimet Oahpan kieliopin mukaan (käyttäjä 2026-12-03)
const OFF = {
  V1: "bárrastávvalvearbbat", V0: "bárrastávvalvearbbat", V2: "bárahisstávvalvearbbat", V3: "kontrakšuvdnavearbbat", Vleat: "bárahisstávvalvearbbat", Vneg: "biehttalanvearba, bárahisstávvalvearbbat",
  N1: "bárrastávvalsubstantiivvat", N0: "bárrastávvalsubstantiivvat", N4: "bárrastávvalsubstantiivvat", NX: "bárrastávvalsubstantiivvat", Npl: "bárrastávval-, bárahisstávval- ja kontrakšuvdnasubstantiivvat", N2: "bárahisstávvalsubstantiivvat", N2v: "bárahisstávvalsubstantiivvat", "N3á": "kontrakšuvdnasubstantiivvat", N3o: "kontrakšuvdnasubstantiivvat",
  A1: "bárrastávvaladjektiivvat", A2: "bárahisstávvaladjektiivvat", A3: "kontrakšuvdnaadjektiivvat", Asame: "attribuhtta", As: "attribuhtta", Aa: "attribuhtta", Aagr: "attribuhtta", Acmp: "kompareren",
  Ppers: "persovdnapronomenat", Pdem: "čujuheaddji pronomenat", Pint: "gažaldat- ja relatiivapronomenat", Pind: "eahpemearálaš pronomenat", Pref: "pronomen ieš, resiprohka pronomenat",
  Mcard: "vuođđologut", Mord: "ortnetlogut", Mcoll: "čoahkkelogut",
};
// Adjektiiveilla on kaksi eri jakoa: taivutus yksinään ja muoto substantiivin edellä
const grpHead = (k) => { const h = k === "A1" ? L("Taivutus yksinään") : k === "Asame" ? L("Muoto substantiivin edellä (attribuutti)") : k === "Acmp" ? L("Vertailumuodot") : ""; return h ? `<h3 class="kg-gh">${h}</h3>` : ""; };
const ROMAN = (k, x) => { const m = (SHORT[k]?.[0] || x[2]).match(/(?:^|\s)(III|II|I)(?=[,:\s]|$)/); return m ? m[1] : ""; };
const badgeOf = (x, i) => { const r = ROMAN(x[1], x); const n = G.filter((y, j) => y[0] === x[0] && j <= i).length; return `<span class="kg-bd ${r ? "r" + r.length : "r0"}" aria-hidden="true">${r || n}</span>`; };
const titleOf = (x) => { const h = SHORT[x[1]] || [x[2], "", x[3]]; let t = h[0].replace(/^(III|II|I)[,:]\s*/, ""); if (/^(Verbit|Adjektiivit)\s+(III|II|I)$/.test(h[0]) || /^(III|II|I)$/.test(t)) t = h[2].replace(/\.$/, "").split(/[.:]/)[0]; return [t, h[1], h[2]]; };
const exOf = (x) => { const e = typeof x[5] === "object" ? Object.values(x[5]).join(" ") : x[5] || ""; return [...new Set(e.split(" ").filter(Boolean))].slice(0, 3).join(", "); };
const grpCard = (x, i) => { const [t, hint, desc] = titleOf(x), ex = exOf(x); return `<button type="button" class="kg-gb" data-kg-g="${i}" aria-expanded="false">${badgeOf(x, i)}<span class="kg-gt"><b>${esc(t)}${hint ? ` <em lang="se">${hint.split(", ").map((h) => `<span class="kg-nw">${esc(h)}</span>`).join(", ")}</em>` : ""}</b><small${ex ? ' lang="se"' : ""}>${esc(ex || desc)}</small></span><span class="kg-ar" aria-hidden="true">›</span></button>`; };
const ol = (xs) => `<ol class="kg-ol">${xs.map((x, i) => `<li><span>${i + 1}</span><p>${x}</p></li>`).join("")}</ol>`;
const tile = (ids) => ids.map((d) => `<button type="button" class="kg-sug" data-kg-pick="${d.id}"><b lang="se">${esc(d.w)}</b> ${esc(d.fi)}<small>${esc(gname(gid(d)) || L("ei ryhmää"))}</small></button>`).join("");
function render() {
  tapGuard();
  const keep = $k("kg-body").scrollTop;
  $k("kg-title").textContent = sec === "A" ? L("Astevaihtelu") : L("Taivutus"); $k("kg-title").dataset.sec = sec; if ($k("kg-ico") && $k("kg-ico").dataset.sec !== sec) { $k("kg-ico").innerHTML = osioKuva(sec === "A" ? "aste" : "taivutus"); $k("kg-ico").dataset.sec = sec; } $k("kg-dlg").setAttribute("aria-label", L("Kokeile omaa sanaa"));
  $k("kg-body").innerHTML = `<div id="kg-main"></div>`;
  if (sec === "A") renderA(); else renderT();
  $k("kg-body").scrollTop = keep;
}
function panel() {
  const q = G[g], k = q[1], st = !!STATIC[k] || k === "Npl", sub = typeof q[5] === "object", tb = table(q), cut = STATIC[k] ? -1 : tb.indexOf('<details class="kg-ex">');
  const ex = (sub ? q[5][vw] : q[5]).split(" ").filter(Boolean).map((w) => byLemma(w, q[0]).find((d) => d.w === w && d.p === q[0])).filter(Boolean);
  return `<h3 id="kg-gt">${L("Säännöt")}: ${esc(q[2])}</h3>${ol(q[4])}
    ${sub ? `<p class="muted small">${L("Loppuvokaali")}</p><div class="kg-row">${[...VOWS].map((v) => btn("v", v, "-" + v, v === vw)).join("")}</div>` : ""}
    ${cut < 0 ? tb : tb.slice(0, cut)}
    ${tb.includes("*</b>") ? `<p class="kg-star"><span class="kg-b d">*</span> ${k[0] === "V" ? L("ei kuulu sanaan. Se tarkoittaa: jos edellisessä tavussa on diftongi, lyhennä se. <b>geahččat → gehčče</b>. Jos diftongia ei ole, tähti ei vaikuta: <b>mannat → manne</b>.") : L("ei kuulu sanaan. Se tarkoittaa: jos edellisessä tavussa on diftongi, lyhennä se. <b>giehta → gihtii</b>. Jos diftongia ei ole, tähti ei vaikuta: <b>skuvla → skuvlii</b>.")}</p>` : ""}
    ${st ? "" : `<button type="button" class="chip-btn primary kg-wide" data-kg-own>${L("Kokeile omaa sanaa")}</button>`}
    ${cut < 0 ? "" : tb.slice(cut)}
    ${"VNA".includes(top_) && !st ? fold_(L("Diftongit"), L('<p><b>ie → i, uo → u, ea → e, oa → o</b>, kun seuraavassa tavussa on <b>ii</b>, illatiivin <b>ui</b> tai tietyissä muodoissa lyhyt <b>e</b> tai <b>o</b>. Taulukossa tämä on merkitty <span class="kg-b d">*</span>.</p>')) : ""}
    ${top_ === "N" && !st ? fold_(L("Loppuvokaali"), L("<p>Yksikön illatiivissa (mihin?): <b>a → ii, i → ái, u → ui, á → ái, e → ii, o → ui.</b> Poikkeus: bealle → beallái.</p>")) : ""}
    ${"VNA".includes(top_) && !st ? fold_(L("Viimeinen kirjain"), L("<p>Kun pääte puuttuu, <b>d, h, g → t</b>, <b>ž, č → š</b> ja <b>m → n</b>. Siksi perusmuoto voi olla eri näköinen kuin genetiivi.</p>")) : ""}
    ${ex.length ? fold_(L("Esimerkit"), `<div class="kg-sl">${tile(ex)}</div>`) : ""}`;
}
// Avoin ryhmä on oma kerros: Takaisin sulkee ensin sen ja jättää ryhmien valinnan näkyviin (käyttäjä 2026-12-03)
let grpLayer = 0;
const groupLayer = () => (!$k("kielioppi-view").hidden && sec === "T" && open ? 1 : 0);
function syncGroupLayer() {
  const n = groupLayer(), was = grpLayer;
  grpLayer = n;
  if (n > was) overlayOpened(); else if (n < was) overlayClosed();
}
function backStep() {
  if (menu) { menu = false; renderT(); $k("kg-main").querySelector("[data-kg-menu]")?.focus({ preventScroll: true }); return; }
  if (!groupLayer()) { hideKielioppi(); return; }
  closeGroup();
}
const clsCount = (c) => G.filter((x) => x[0] === c).length;
function menuHtml() {
  return `<div class="kg-menu" role="listbox" aria-label="${L("Sanaluokka")}">${TOP.map((x) => `<button type="button" role="option" class="kg-mi" data-kg-top="${x[0]}" aria-pressed="${x[0] === top_}" aria-selected="${x[0] === top_}"><span class="kg-ck" aria-hidden="true">${x[0] === top_ ? "✓" : ""}</span><span>${x[1]}</span><small>${L`${clsCount(x[0])} ryhmää`}</small></button>`).join("")}</div>`;
}
function renderT() {
  const tp = TOP.find((x) => x[0] === top_), bar = `<div class="kg-bar"><button type="button" class="kg-cls" data-kg-menu data-cur="${top_}" aria-haspopup="listbox" aria-expanded="${menu}"><span><small>${L("Sanaluokka")}</small><b>${tp[1]}</b></span><span class="kg-cv" aria-hidden="true">▾</span></button><button type="button" class="kg-hb" data-kg-help aria-label="${L("Ohjeet")}" title="${L("Ohjeet")}">?</button>${menu ? menuHtml() : ""}</div>`;
  if (open) {
    const q = G[g], [t] = titleOf(q);
    $k("kg-main").innerHTML = `<div class="kg-gpbar"><button type="button" class="chip-btn" data-kg-gback>‹ ${tp[1]}</button></div>
      <div class="kg-ghd">${badgeOf(q, g)}<div><h3 id="kg-gn">${esc(t)}${(SHORT[q[1]] || [])[1] ? ` <em lang="se">${esc(SHORT[q[1]][1])}</em>` : ""}</h3>${OFF[q[1]] ? `<small lang="se">${OFF[q[1]]}</small>` : ""}</div></div>
      ${note ? `<div class="kg-find" id="kg-find"><div aria-live="polite">${note}</div></div>` : ""}<section class="kg-panel" id="kg-panel" aria-labelledby="kg-gn">${panel()}</section>`;
  } else {
    $k("kg-main").innerHTML = `${bar}<div class="kg-find" id="kg-find"></div>
      <div class="kg-gx">${G.map((x, i) => (x[0] === top_ ? grpHead(x[1]) + grpCard(x, i) : "")).join("")}</div>
      <p class="muted small">${L("Ryhmien saamenkieliset nimet: Oahpa (Giellatekno, UiT).")}</p>`;
    renderFind();
  }
  syncGroupLayer();
}
function openGroup(i, msg = "") { listTop = $k("kg-body").scrollTop; g = i; open = true; menu = false; note = msg; renderT(); $k("kg-body").scrollTop = 0; $k("kg-main").querySelector("[data-kg-gback]")?.focus({ preventScroll: true }); }
function closeGroup() { const i = g; open = false; note = ""; renderT(); $k("kg-body").scrollTop = listTop; const c = document.querySelector(`#kg-main [data-kg-g="${i}"]`); if (c) { const r = c.getBoundingClientRect(), b = $k("kg-body").getBoundingClientRect(); if (r.top < b.top || r.bottom > b.bottom) c.scrollIntoView({ block: "center" }); c.focus({ preventScroll: true }); } }
// ?-painike: ryhmän etsiminen kysymyksillä, vihjeet sanan lopusta ja sanasto omassa ikkunassaan (ennen listan yläpuolella, mikä siirsi sivua)
let helpOpen = false;
function renderHelp() {
  let n = TREE[top_]; for (const i of path) n = n.o[i].n;
  $k("kg-dlg").innerHTML = `<div class="kg-dh"><h3>${L("Ohjeet")}</h3><button type="button" class="chip-btn" data-kg-close aria-label="${esc(t("close"))}">✕</button></div>
    ${n ? `<details class="kg-ex" open><summary>${L("En tiedä ryhmää: auta minua")}</summary><div><p>${n.q}</p><div class="kg-row">${n.o.map((x, i) => btn("q", i, esc(x.t))).join("")}${path.length ? btn("back", 1, "‹ " + L("Takaisin")) : ""}</div></div></details>` : ""}
    ${HINT[top_] ? fold_(L("Vihjeitä sanan lopusta"), wrap([L("Loppu"), L("Ryhmä"), L("Pitää paikkansa")], HINT[top_].map((h) => row(h[0], [h[1] ? esc(G.find((x) => x[1] === h[1])[2]) : "–", h[2]])).join(""))) : ""}
    ${fold_(L("Mitä sanat tarkoittavat?"), L("<p><b>Perusmuoto:</b> sana sellaisena kuin se on sanakirjassa.</p><p><b>Akkusatiivi:</b> muoto kysymykseen ”mitä näet?” Se on sanakortin taulukossa.</p><p><b>Attribuutti:</b> adjektiivin muoto substantiivin edellä, kuten ”pitkä” sanoissa ”pitkä matka”.</p><p><b>Diftongi:</b> kaksi vokaalia samassa tavussa: ie, uo, ea, oa.</p><p><b>Vahva</b> ja <b>heikko</b> aste: sanan keskellä oleva konsonantti, esimerkiksi ht ja đ.</p>") + L("<p><b>Parillinen ja pariton:</b> laske tavut sanan viimeisestä tahdista. Tahti alkaa painollisesta tavusta. <b>mui-ta-lit</b>: kolme tavua, pariton. <b>reh-ke / nas-tit</b>: viimeisessä tahdissa kaksi tavua, parillinen. Substantiivista ja adjektiivista lasketaan monikon nominatiivi: <b>rie-ba-nat</b>, pariton.</p>"))}`;
}
function openHelp() { menu = false; path = []; helpOpen = true; renderHelp(); $k("kg-dlg").showModal(); overlayOpened(); $k("kg-dlg").addEventListener("close", () => { helpOpen = false; }, { once: true }); }
// Valitun ryhmän säännöt näkyviin, kortti ylimmäksi
const toPanel = () => { const c = document.querySelector('#kg-main [aria-expanded="true"]'); if (c) $k("kg-body").scrollTop += c.getBoundingClientRect().top - $k("kg-body").getBoundingClientRect().top - 8; };
function renderFind(msg = "", val = "") {
  const el = $k("kg-find");
  if (!el) return;
  el.innerHTML = `<form class="kg-form" data-kg-form="find"><input id="kg-fw" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="${L("Etsi ryhmä sanalla")}" placeholder="${L("Etsi ryhmä sanalla")}" value="${esc(val)}"><button class="chip-btn primary">${L("Hae")}</button></form><div class="kg-sl" id="kg-sl1" hidden></div><div aria-live="polite">${msg}</div>`;
}
function goGroup(d) { const k = gid(d); if (!k) return false; g = G.findIndex((x) => x[1] === k); top_ = G[g][0]; open = true; menu = false; if (/^N[01]/.test(d.g) && d.p === "N") vw = d.g[2]; path = []; return true; }
function findGroup(d) {
  if (!goGroup(d)) { renderFind(`<p class="kg-msg no"><b lang="se">${esc(d.w)}</b> (${esc(d.fi)}) ${L("ei sovi mihinkään näistä ryhmistä. Katso sen muodot sanakortista.")}</p>`, d.w); return; }
  cur = d; const i = g; open = false; openGroup(i, `<p class="kg-msg ok"><b lang="se">${esc(d.w)}</b> (${esc(d.fi)}) ${L("on ryhmässä")} <b>${esc(G[i][2])}</b>. ${why(d)}</p>`);
}
// --- Oma sana: ikkuna, lyhyt ohje ja arvaus ---
const tagsOf = (d) => (d.p === "V" ? [...MOOD.slice(0, 2).flatMap((m) => PN.map((p) => m[0] + p)), "Ind+Prs+ConNeg"] : CASES.slice(1).map((c) => c[0])).filter((t) => (d.F.get(t) || []).length && build(d, t));
const lab = (d, t) => { if (d.p === "V") return t === "Ind+Prs+ConNeg" ? L("in …, kieltomuoto") : `${PRN[PN.indexOf(t.slice(-3))]} …, ${t.includes("Prt") ? L("preteriti") : L("preesens")}`; const c = CASES.find((x) => x[0] === t); return `${c[1]}, ${c[2]}${t === "Ess" ? "" : t.startsWith("Pl") ? L(" (monikko)") : L(" (yksikkö)")}`; };
function openOwn() {
  const d = cur && gid(cur) === G[g][1] ? cur : null;
  $k("kg-dlg").innerHTML = `<div class="kg-dh"><h3>${L("Kokeile omaa sanaa")}</h3><button type="button" class="report-icon" data-kg-report title="${esc(t("reportError"))}" aria-label="${esc(t("reportError"))}">${$k("kg-report").innerHTML}</button><button type="button" class="chip-btn" data-kg-close aria-label="${esc(t("close"))}">✕</button></div>
    <form class="kg-form" data-kg-form="own"><input id="kg-own" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="${L("Oma sana")}" placeholder="${L("Kirjoita sana")}" value="${esc(d ? d.w : "")}"><button class="chip-btn primary">${L("Avaa")}</button></form><div class="kg-sl" id="kg-sl2" hidden></div><div id="kg-msg" aria-live="polite"></div><div id="kg-task"></div>`;
  $k("kg-dlg").showModal(); overlayOpened();
  if (d) startOwn(d); else $k("kg-own").focus();
}
function startOwn(d) {
  // Kokeile omaa sanaa -lomake ei ole ikkunassa (ikkunassa ohje tai se suljettiin välissä; puhelintesti 04.12., hidas puhelin): avataan lomake
  if (!$k("kg-own") || !$k("kg-sl2")) { cur = d; return openOwn(); }
  const m = (h) => { $k("kg-msg").innerHTML = h; }, k = gid(d), here = G[g][1];
  $k("kg-sl2").hidden = true; $k("kg-task").innerHTML = ""; task = null; $k("kg-own").value = d.w;
  if (!k || !d.g) return m(`<p class="kg-msg no"><b lang="se">${esc(d.w)}</b> (${esc(d.fi)}) ${L("ei sovi mihinkään näistä ryhmistä, joten sille ei ole ohjetta. Muodot ovat sanakortissa.")}</p>`);
  if (k !== here && !(here === "Acmp" && d.p === "A")) return m(`<div class="kg-msg no"><p><b lang="se">${esc(d.w)}</b> (${esc(d.fi)}) ${L("kuuluu ryhmään")} <b>${esc(gname(k))}</b>. ${L("Avataanko se ryhmä?")}</p><div class="kg-row"><button type="button" class="chip-btn primary" data-kg-sw="${d.id}">${L("Avaa ryhmä")}</button><button type="button" class="chip-btn" data-kg-stay>${L("Pysy tässä")}</button></div></div>`);
  m(""); cur = d; if (/^N[01]/.test(d.g) && d.p === "N" && d.g[2] !== vw) { vw = d.g[2]; renderT(); }
  setTask(d, tagsOf(d)[d.p === "V" ? 0 : 2] || tagsOf(d)[0]);
}
function setTask(d, tag) { if (!tag) return; task = { d, tag }; drawTask(); $k("kg-dlg").scrollTop = 0; }
// Oma sana on ohje, ei peli (käyttäjä 04.12.: harjoittelu tulee myöhemmin minipeleihin): valittu muoto, sen suomennos ja
// vaiheet, joilla muoto tehdään. Muut muodot siruina.
function drawTask() {
  const { d, tag } = task, r = build(d, tag), also = (d.F.get(tag) || []).filter((x) => x !== r.form), fi = fiOf(d, tag);
  $k("kg-task").innerHTML = `<div class="kg-stack"><div><p class="muted">${esc(lab(d, tag))}</p><p class="kg-big" lang="se">${esc(r.form)}</p><p class="muted"><b lang="se">${esc(d.w)}</b>${d.fi ? ` (${esc(d.fi)})` : ""}${fi ? ` · ≈ ${esc(fi)}` : ""}</p>${also.length ? `<p>${L("Sanakirjassa myös:")} <b lang="se">${esc(also.join(", "))}</b></p>` : ""}</div>
    <div class="kg-msg ok"><p><b>${L("Näin muoto tehdään")}</b></p>${r.steps.map((x) => `<p><b lang="se">${esc(x.from === x.to ? x.to : x.from + " → " + x.to)}</b><br>${x.text}</p>`).join("")}</div>
    <details class="kg-ex"><summary>${L("Ohje")}</summary><div>${ol(tips(d, tag))}</div></details>
    <div class="kg-row"><button type="button" class="chip-btn primary" data-kg-next>${L("Seuraava muoto")}</button></div>
    <p class="muted small">${L("Muut muodot")}</p><div class="kg-row">${tagsOf(d).map((x) => btn("tag", x, esc(lab(d, x)), x === tag)).join("")}</div></div>`;
}
// --- Astevaihtelu ---
// Esimerkin vahvan ja heikon muodon konsonantit ovat samassa kohdassa; pelkkä viimeinen osuma korosti päätteen (anán, vuoitit)
const pairAt = (a, x, b, y) => { for (let i = Math.max(a.length, b.length); i >= 0; i--) if (a.startsWith(x, i) && b.startsWith(y, i)) return i; return -1; };
const mark = (w, c, k, at = -1) => { const i = at < 0 ? w.lastIndexOf(c) : at; return i < 0 ? esc(w) : `${esc(w.slice(0, i))}<b class="${k}">${esc(c)}</b>${esc(w.slice(i + c.length))}`; };
function renderA() {
  $k("kg-main").innerHTML = `<div class="kg-form kg-stick"><input id="kg-aq" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="${L("Etsi konsonantit tai sana")}" placeholder="${L("Etsi: hkk tai jahki")}" value="${esc(aq)}"></div>
    ${L(GDHD)}
    <div id="kg-al" class="kg-stack"></div><p class="muted small">${L("Taulukko: Oahpa (Giellatekno, UiT). Sanat ja muodot: GiellaLT.")}</p>`;
  drawA();
}
function drawA() {
  const q = aq.trim().toLowerCase(), A = window.KIELIOPPI_ASTE || [], letters = q && A.some((x) => x[2].some((r) => r[0].includes(q)));
  const d = q.length > 1 && !letters ? findWords(q, "N").find((x) => x.gd) : null, hit = (r) => (d ? r[1].some((p) => p[0] === d.gd && p[1] === d.hd) : !!letters && r[0].includes(q)), any = A.some((x) => x[2].some(hit));
  // Solut: III, II, I ja esimerkki sanoissa; ryhmien välissä tyhjä väli, mitään ei tarvitse avata
  const body = A.map((x) => { const rows = q && (any || d) ? x[2].filter(hit) : q ? [] : x[2]; return rows.length ? `<tr class="gh"><th colspan="4" scope="colgroup">${esc(L(x[0]))}<small>${esc(L(x[1]))}</small></th></tr>` + rows.map((r, n) => `<tr class="x${n ? "" : " f"}">${r[0].map((v) => (v ? `<td lang="se">${esc(v)}</td>` : `<td class="n" aria-label="${L("ei tätä astetta")}"></td>`)).join("")}<td>${r[1].filter((p) => p[3].length).map((p) => { const [a, b] = p[3][0], i = pairAt(a, p[0], b, p[1]); return `<span lang="se">${mark(a, p[0], "gd", i)} → ${mark(b, p[1], "hd", i)}</span> <span class="muted">${esc(exTr(p[3][0]))}</span>`; }).join("<br>")}</td></tr>`).join("") : ""; }).join("");
  $k("kg-al").innerHTML = (d ? `<p class="kg-msg ok"><b lang="se">${esc(d.w)}</b> (${esc(d.fi)}): <b class="gd">GD ${esc(d.gd)}</b> → <b class="hd">HD ${esc(d.hd)}</b></p>` : "") +
    (body ? `<table class="kg-at"><colgroup><col><col><col><col></colgroup><thead><tr><th scope="col">III</th><th scope="col">II</th><th scope="col">I</th><th scope="col">${L("Sanoissa")}</th></tr></thead><tbody>${body}</tbody></table>` : d ? "" : `<p class="kg-msg no">${L("Ei osumia. Kirjoita konsonantit (hk) tai sana, jossa on astevaihtelu (jahki).")}</p>`);
}
// --- Avaaminen, sulkeminen ja tapahtumat ---
// Työkalut-asetuksen BETA-kytkin (käyttäjä 04.12.): DEV ja BETA kytkevät sen kerran päälle (CHANNEL_FEATURES), julkaistussa pois
// Astevaihtelu näkyy aina (käyttäjä 05.12.), Taivutus vain BETA-kytkimellä (settings.exp.kg), kunnes saamen opettaja on tarkistanut sen
const langOk = () => ["fi", "nb", "en"].includes(settings.uiLang);
const available = () => !!settings.exp?.kg && langOk();
let opener = null;  // Kielioppi-näkymän avannut painike
function openKielioppi(part = "T") { if (!langOk()) return; relang(); sec = part === "A" || !available() ? "A" : "T"; open = false; menu = false; path = []; if (typeof closeDrawer === "function") closeDrawer(); stopTts(); if ($k("kielioppi-view").hidden) opener = document.activeElement; $k("kielioppi-view").hidden = false; render(); $k("kg-body").scrollTop = 0; overlayOpened(); }
function hideKielioppi() { const was = !$k("kielioppi-view").hidden; tapGuard(); if (was && document.activeElement?.closest?.("#sanasto-view")) document.activeElement.blur(); if ($k("kg-dlg").open) $k("kg-dlg").close(); $k("kielioppi-view").hidden = true; grpLayer = 0; open = false; $k("kg-body").textContent = ""; recs.clear(); if (was) overlayClosed();
  // Kohdistus takaisin avanneeseen ruutuun, jos se ei siirtynyt muualle (AppImage-testi 18.12.)
  if (was && opener?.isConnected && opener.getClientRects().length && (!document.activeElement || document.activeElement === document.body)) opener.focus({ preventScroll: true });
  if (was) opener = null;
  return was; }
window.openKielioppi = openKielioppi; window.hideKielioppi = hideKielioppi; window.kgAvailable = available;
// Sanastojen etusivu (asettelu C, käyttäjä 2026-12-03): pikahaku aiheista, sanoista, taivutusryhmistä ja astevaihtelusta,
// Kielioppi omana aiheryhmänään ja Harjoittele otsikkorivillä. Toistaiseksi vain DEV; muualla entinen Harjoittele-laatta.
const ICO_T = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h7M4 12h7M4 18h7M15 6h5M15 12h3M15 18h5"/></svg>';
const ICO_A = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>';
const homeOn = () => available() && sanastoSami() !== "smn";  // Taivutus (BETA-kytkin)
const asteOn = () => langOk() && sanastoSami() !== "smn";  // Kielioppi-ryhmä, pikahaku ja Astevaihtelu: aina
window.sanastoTop = () => {
  // Inarinsaamessa (käyttäjä 07.12.) pelkkä haku aiheista ja sanoista: Kieliopin sisältö on vain pohjoissaameksi
  if (!asteOn()) {
    if (!(langOk() && sanastoSami() === "smn")) return "";
    relang();
    return `<div class="kg-form"><input id="san-q" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="${L("Etsi aihetta tai sanaa")}" placeholder="${L("Etsi aihetta tai sanaa")}"></div><div id="san-res" class="san-res" aria-live="polite"></div>`;
  }
  relang();
  const b = (part, icon, l) => `<button type="button" class="sanasto-tile" data-kg-open="${part}" style="--tc: var(--flag-red); --tb: var(--btn-red)"><span class="st-ico on-kuva" aria-hidden="true">${osioKuva(icon)}</span><span class="st-txt"><span class="st-title">${tavut(l)}</span></span></button>`;
  return `<div class="kg-form"><input id="san-q" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="${L("Etsi aihetta, sanaa tai sääntöä")}" placeholder="${L("Etsi aihetta, sanaa tai sääntöä")}"></div><div id="san-res" class="san-res" aria-live="polite"></div>
    <section class="sanasto-group os-sec" style="--tc: var(--flag-red); --tb: var(--btn-red)">${osioOtsikko("grammar", L("Kielioppi"))}<div class="sanasto-grid">${available() ? b("T", "taivutus", L("Taivutus")) : ""}${b("A", "aste", L("Astevaihtelu"))}</div></section>`;
};
// Harjoittele otsikkorivillä vain etusivulla. Asettuu paikalleen puolessa sekunnissa, jotta siirron huomaa; enintään viisi
// ensimmäistä kertaa, eikä lainkaan, jos puhelin vähentää animaatioita (styles.css)
let sanOpened = false;
window.sanastoHead = (home) => {
  // Harjoittele siirtyi Pelit-välilehdelle (käyttäjä 07.12.): otsikkorivin painike pois, listojen omat painikkeet jäävät
  const b = $k("harj-head"), on = false;
  if (!b) return;
  b.hidden = !on; $k("sanasto-pos").hidden = on;
  b.classList.remove("in");
  if (!on || !sanOpened) return;
  sanOpened = false;
  let n = 0; try { n = +localStorage.getItem("satni-harj-siirto") || 0; } catch (e) { /* ei tallennusta */ }
  if (n >= 5) return;
  try { localStorage.setItem("satni-harj-siirto", String(n + 1)); } catch (e) { /* ei tallennusta */ }
  void b.offsetWidth; b.classList.add("in");
};
window.harjUusi = () => langOk() && sanastoSami() !== "smn";  // uusi Harjoittele aina päällä (käyttäjä 09.12.: erotettu Kieliopin BETA-kytkimestä, 1.5.0)
window.sanastoOpened = () => { sanOpened = true; };
const plainKey = (x) => fold(String(x)).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/ŋ/g, "n").replace(/ŧ/g, "t");
function searchSanastot(v) {
  const q = plainKey(v.trim()), box = $k("san-res");
  if (!box) return;
  $k("sanasto-body").classList.toggle("searching", !!q);
  if (!q) { box.innerHTML = ""; return; }
  const line = (attr, a, b) => `<button type="button" class="kg-sug" ${attr}>${a}${b ? `<small>${b}</small>` : ""}</button>`, sect = (h, x) => (x.length ? `<section><h3>${h}</h3><div class="kg-sl">${x.join("")}</div></section>` : "");
  const smn = sanastoSami() === "smn", sl = smn ? "smn" : "se";  // inari: vain aiheet ja sanat (07.12.)
  const lk = sanastoLang(), lists = sanastoLists(), starts = (x) => plainKey(x).split(/[^\p{L}\d]+/u).some((w) => w.startsWith(q)), words = [];
  for (const l of lists) {
    if (l.kind === "clock") continue;
    for (const x of l.rows) {
      if (x.ui && x.ui !== lk) continue;  // vain tietyllä käyttöliittymän kielellä (Tervehdykset: itsenäisyyspäivä)
      const se = l.kind === "numbers" ? [x.card, x.ord].filter(Boolean) : (x.sme || []).flatMap((y) => y.w), fi = l.kind === "numbers" ? [x[lk + "_ord"]].filter(Boolean) : x[lk] || [];
      if ([...se, ...fi].some(starts)) words.push([plainKey(se[0]) === q || fi.some((y) => plainKey(y) === q) ? 0 : 1, line(`data-list="${esc(l.id)}"`, `<b lang="${sl}">${esc(se[0])}</b> ${esc(fi[0] || "")}`, esc((l.title[lk] || l.title.fi)))]);
    }
  }
  const dict = !smn && q.length > 1 ? findWords(v.slice(0, 60), "N").filter((d) => gid(d) && d.g).slice(0, 2) : [];
  const groups = !smn && available() ? G.map((x, i) => [x, i]).filter(([x]) => starts(x[2]) || starts(TOP.find((y) => y[0] === x[0])[1])).slice(0, 8) : [];
  const cl = v.trim().toLowerCase(), grad = (smn ? [] : window.KIELIOPPI_ASTE || []).flatMap((x) => x[2]).filter((x) => x[0].includes(cl)).slice(0, 4), gw = dict.find((d) => d.gd);
  box.innerHTML = sect(L("Aiheet"), lists.filter((l) => starts((l.title[lk] || l.title.fi))).map((l) => line(`data-list="${esc(l.id)}"`, `<b>${esc((l.title[lk] || l.title.fi))}</b>`, ""))) +
    sect(L("Sanat sanastoissa"), words.sort((a, b) => a[0] - b[0]).slice(0, 8).map((x) => x[1])) +
    sect(L("Taivutus"), [...(available() ? dict : []).map((d) => line(`data-kg-open="T" data-kg-word="${d.id}"`, `<b lang="se">${esc(d.w)}</b> ${esc(d.fi)}`, esc(gname(gid(d))))), ...groups.map(([x, i]) => line(`data-kg-open="T" data-kg-group="${i}"`, `<b>${esc(x[2])}</b>`, esc(TOP.find((y) => y[0] === x[0])[1])))]) +
    sect(L("Astevaihtelu"), [...(gw ? [line(`data-kg-open="A" data-kg-aq="${esc(gw.w)}"`, `<b lang="se">${esc(gw.w)}</b> <b class="gd">${esc(gw.gd)}</b> → <b class="hd">${esc(gw.hd)}</b>`, esc(gw.fi))] : []), ...grad.map((x) => line(`data-kg-open="A" data-kg-aq="${esc(cl)}"`, `<b lang="se">${esc(x[0].filter(Boolean).join(" → "))}</b>`, ""))]) ||
    `<p class="kg-msg no">${L("Ei osumia haulle")} <b>${esc(v.trim().slice(0, 60))}</b>.</p>`;
}
// Ilmoita virheestä: sama lomake kuin kuvassa ja harjoituksessa; mukaan ryhmä, sana, muoto ja arvaus
function report(own) {
  const d = own && task ? task.d : null, grp = sec === "T" && open ? `${TOP.find((x) => x[0] === top_)[1]}: ${G[g][2]}${typeof G[g][5] === "object" ? ", -" + vw : ""}` : "";
  openCtxReport({ place: sec === "A" ? "aste" : "taivutus", word: d ? d.w : sec === "A" ? aq.trim() : cur && open && gid(cur) === G[g][1] ? cur.w : "",
    lines: [[L("Ryhmä"), grp], [L("Muoto"), d ? `${lab(d, task.tag)} = ${build(d, task.tag).form}` : ""]] });
  document.querySelector('#report-dlg input[value="other"]').checked = true;
}
function click(e) {
  if (menu && !$k("kielioppi-view").hidden && $k("kielioppi-view").contains(e.target) && !e.target.closest(".kg-menu, [data-kg-menu]")) { menu = false; renderT(); if (!e.target.closest("button")) return; }
  const b = e.target.closest("button"); if (!b) return;
  const k = b.dataset;
  if (b.id === "harj-head") { openHarj(null); return; }
  if ("kgOpen" in k) {
    if (!$k("kielioppi-view").hidden) return;
    aq = k.kgAq !== undefined ? k.kgAq : ""; // vanha haku ei jää seuraavaan avaamiseen
    openKielioppi(k.kgOpen);
    if (k.kgWord) findGroup(rec(+k.kgWord)); else if (k.kgGroup) { top_ = G[+k.kgGroup][0]; path = []; cur = null; openGroup(+k.kgGroup); }
    return;
  }
  if (!$k("kielioppi-view").contains(b)) return;
  const refocus = (s) => document.querySelector(`#kielioppi-view ${s}`)?.focus({ preventScroll: true });
  if (b.id === "kg-close") hideKielioppi();
  else if (b.id === "kg-report" || "kgReport" in k) report("kgReport" in k);
  else if ("kgMenu" in k) { menu = !menu; renderT(); refocus(menu ? '.kg-mi[aria-pressed="true"]' : "[data-kg-menu]"); }
  else if (k.kgTop) { const ch = k.kgTop !== top_; top_ = k.kgTop; open = false; menu = false; g = G.findIndex((x) => x[0] === top_); path = []; cur = null; note = ""; renderT(); if (ch) $k("kg-body").scrollTop = 0; refocus("[data-kg-menu]"); }
  else if ("kgHelp" in k) openHelp();
  else if ("kgGback" in k) closeGroup();
  else if (k.kgG) openGroup(+k.kgG);
  else if (k.kgV) { vw = k.kgV; renderT(); refocus(`[data-kg-v="${k.kgV}"]`); }
  else if (k.kgBack) { path.pop(); renderHelp(); }
  else if (k.kgQ !== undefined) {
    let n = TREE[top_]; for (const i of path) n = n.o[i].n;
    const x = n.o[+k.kgQ]; if (!x) return;
    if (typeof x.n === "string") { const c = path.length ? TREE[top_].o[path[0]].n : null; if (c && c.v) vw = c.v; const i = G.findIndex((y) => y[1] === x.n); path = []; if ($k("kg-dlg").open) $k("kg-dlg").close(); openGroup(i, `<p class="kg-msg ok">${L("Ryhmä on")} <b>${esc(G[i][2])}</b>.</p>`); } else { path.push(+k.kgQ); renderHelp(); }
  }
  else if (k.kgPick) { const d = rec(+k.kgPick); if ($k("kg-dlg").open) startOwn(d); else if (b.closest("#kg-sl1")) findGroup(d); else { cur = d; openOwn(); } }
  else if ("kgOwn" in k) openOwn();
  else if ("kgClose" in k) $k("kg-dlg").close();
  else if ("kgStay" in k) { $k("kg-msg").innerHTML = ""; $k("kg-own").value = ""; $k("kg-own").focus(); }
  else if (k.kgSw) { const d = rec(+k.kgSw); if (goGroup(d)) { renderT(); startOwn(d); } }
  else if ("kgNext" in k) { const x = tagsOf(task.d); setTask(task.d, x[(x.indexOf(task.tag) + 1) % x.length]); }
  else if (k.kgTag) setTask(task.d, k.kgTag);
}
let sugTimer = 0;
function input(e) {
  if (e.target.id === "san-q") { clearTimeout(sugTimer); const v = e.target.value.slice(0, 60); sugTimer = setTimeout(() => searchSanastot(v), 120); return; }
  if (e.target.id === "kg-aq") { aq = e.target.value.slice(0, 60); drawA(); return; }
  const list = { "kg-fw": "kg-sl1", "kg-own": "kg-sl2" }[e.target.id]; if (!list) return;
  clearTimeout(sugTimer);
  sugTimer = setTimeout(() => { const el = $k(list), i = e.target; if (!el || !i.isConnected) return; const q = i.value.slice(0, 60).trim(), p = i.id === "kg-fw" ? top_ : ""; const r = q.length < 2 ? [] : suggestWords(q, false).filter((x) => ["V", "N", "A"].includes(x.pos) && (!p || x.pos === p)).slice(0, 6).map((x) => rec(x.id)); el.hidden = !r.length; el.innerHTML = tile(r); }, 120);
}
function submit(e) {
  const f = e.target.dataset?.kgForm; if (!f) return;
  e.preventDefault(); clearTimeout(sugTimer);
  const i = $k(f === "find" ? "kg-fw" : "kg-own"), q = i.value.slice(0, 60); if (!q.trim()) return;
  const r = findWords(q, top_), d = (f === "own" ? r.find((x) => gid(x) === G[g][1]) : r.find((x) => x.p === top_)) || r[0], none = `<p class="kg-msg no">${L`Sanaa ${`<b>${esc(q.trim())}</b>`} ei löytynyt. Kirjoita perusmuoto tai valitse ehdotuksista.`}</p>`;
  if (f === "find") { if (d) findGroup(d); else renderFind(none, q); } else if (d) startOwn(d); else if ($k("kg-sl2")) { $k("kg-sl2").hidden = true; $k("kg-task").innerHTML = ""; task = null; $k("kg-msg").innerHTML = none; }
}
function bind() {
  if (!$k("kielioppi-view")) return;
  overlayLayerFns.push(groupLayer);
  document.addEventListener("click", click); document.addEventListener("input", input); document.addEventListener("submit", submit);
  $k("kg-dlg").addEventListener("click", (e) => { if (e.target === $k("kg-dlg")) $k("kg-dlg").close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open]") && !$k("kielioppi-view").hidden) { backStep(); e.preventDefault(); e.stopPropagation(); } }, true);
  // Androidin takaisin-ele: ensin avoin ikkuna, sitten näkymä
  const base = window.closeOcr;
  window.closeOcr = () => { if (!$k("kielioppi-view").hidden) { const x = topDialog(); if (x) { x.close(); return true; } backStep(); return true; } return base ? base() : false; };
  // Kieli vaihtui: tekstit ja suomennokset uudella kielellä
  const ui = window.setUiLanguage;
  window.setUiLanguage = (code) => { ui(code); if (!$k("kielioppi-view").hidden && (!langOk() || (sec === "T" && !available()))) hideKielioppi(); else relang() && !$k("kielioppi-view").hidden && render(); };
}
// Sanastojen jälkeen: Takaisin sulkee päällimmäisen näkymän ensin (sanastot.js kytkeytyy vasta DOMContentLoadedissa)
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind); else bind();
// --- Taivutuspeli (käyttäjä 05.12., 1.4.0; mockupit A–D): minipeli kysyy sanan muodon, sama BETA-kytkin kuin Taivutus.
// Muodot sanakirjan paradigms-taulusta; sana kelpaa vain, kun Kieliopin ryhmän säännöt antavat sen kaikki muodot
// (rec: d.g), joten vastauksen jälkeinen sääntö pitää aina paikkansa. Kysymyssanat: gii- ja mii-sanojen omat muodot
// sanakirjasta (gii Sg+Loc geas, mii Sg+Loc mas, Pl+Loc geain/main) sekä paikan gos/gosa; essiivillä vain suomen selitys.
const KG_QW = { "Sg+Nom": "gii? mii?", "Sg+Gen": "gean? man?", "Sg+Acc": "gean? maid?", "Sg+Ill": "gosa? geasa? masa?", "Sg+Loc": "gos? geas? mas?", "Sg+Com": "geainna? mainna?",
  "Pl+Nom": "geat? mat?", "Pl+Gen": "geaid? maid?", "Pl+Acc": "geaid? maid?", "Pl+Ill": "gosa? geaidda? maidda?", "Pl+Loc": "gos? geain? main?", "Pl+Com": "geaiguin? maiguin?", Ess: "" };
// Kysyttävät muodot: akkusatiivi on sama kuin genetiivi, joten sitä ei kysytä erikseen; verbeistä ensin yksikkö ja monikko (kaksikko myöhemmin)
const KG_TAGS = { N: ["Sg+Gen", "Sg+Ill", "Sg+Loc", "Sg+Com", "Ess", "Pl+Nom", "Pl+Gen", "Pl+Ill", "Pl+Loc", "Pl+Com"],
  V: [..."Sg1 Sg2 Sg3 Pl1 Pl2 Pl3".split(" ").flatMap((p) => ["Ind+Prs+" + p, "Ind+Prt+" + p]), "Ind+Prs+ConNeg"] };
const KG_OTHER = { N: ["Sg+Nom", ...KG_TAGS.N], V: KG_TAGS.V };
const kgOk = new Map();  // lemma|pos -> id tai 0 (ei kelpaa)
function kgRec(lemma, pos) {
  relang();
  const key = lemma + "|" + pos;
  if (kgOk.has(key)) return kgOk.get(key) ? rec(kgOk.get(key)) : null;
  let d = null;
  try {
    for (const r of all(`SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = ? AND EXISTS (SELECT 1 FROM paradigms q WHERE q.word_id = dictionary.id) ORDER BY COALESCE(freq, 0) DESC LIMIT 3`, [lemma, pos])) {
      const x = rec(r.id);
      if (!x.g || !gid(x) || /^(Vleat|Vneg|Npl)$/.test(x.g)) continue;
      if (KG_TAGS[pos].every((t) => (x.F.get(t) || []).length && build(x, t))) { d = x; break; }
    }
  } catch (e) { d = null; }
  kgOk.set(key, d ? d.id : 0);
  return d;
}
const kgCell = (p, t) => {
  if (p === "V") return t === "Ind+Prs+ConNeg" ? lab({ p }, t) : `${MOOD[t.includes("Prt") ? 1 : 0][1].split(" (")[0]} · ${PRN[PN.indexOf(t.slice(-3))]} (${PFI[PN.indexOf(t.slice(-3))]})`;
  const c = CASES.find((x) => x[0] === t);
  return c[1] + (t === "Ess" ? "" : t.startsWith("Pl") ? L(" (monikko)") : L(" (yksikkö)"));
};
const kgFi = (p, t) => (p === "V" ? "" : (CASES.find((x) => x[0] === t) || [])[2] || "");
const kgQw = (p, t) => (p === "V" ? (t === "Ind+Prs+ConNeg" ? "" : `${PRN[PN.indexOf(t.slice(-3))]} ___`) : KG_QW[t] || "");
// Kysyttävä muoto pakasta: kaikki sijat / persoonat kerran ennen toistoa, ei samaa kahdesti peräkkäin (käyttäjä 06.12.)
const kgTagBag = {};
const kgNextTag = (pos) => {
  const tags = KG_TAGS[pos], b = kgTagBag[pos] || (kgTagBag[pos] = { d: [], last: null });
  if (!b.d.length) { b.d = tags.slice(); for (let i = b.d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b.d[i], b.d[j]] = [b.d[j], b.d[i]]; }
    if (b.d.length > 1 && b.d[b.d.length - 1] === b.last) [b.d[0], b.d[b.d.length - 1]] = [b.d[b.d.length - 1], b.d[0]]; }
  return (b.last = b.d.pop());
};
window.kgPeli = {
  ok: () => available() && !!db,
  // Kysymys sanasta: null, jos sana ei kelpaa (ei ryhmää tai muotoja puuttuu)
  ask(lemma, pos, write) {
    const d = kgRec(lemma, pos);
    if (!d) return null;
    const tags = KG_TAGS[pos], tag = kgNextTag(pos), forms = d.F.get(tag);
    const answer = forms[0], other = [...new Set(KG_OTHER[pos].filter((t) => t !== tag).flatMap((t) => d.F.get(t) || []))].filter((f) => !forms.includes(f));
    for (let i = other.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [other[i], other[j]] = [other[j], other[i]]; }
    if (!write && other.length < 3) { kgTagBag[pos].d.push(tag); return null; }  // muoto takaisin pakkaan
    return { kg: true, kgPos: pos, lemma, tag, sme: answer, answer, accept: forms.slice(), cell: kgCell(pos, tag), qw: kgQw(pos, tag), qfi: kgFi(pos, tag),
      fiForm: pos === "V" ? fiOf(d, tag) : "", opts: write ? null : [answer, ...other.slice(0, 3)] };
  },
  // Kysymyksen tekstit näyttöhetken kielellä (kielen vaihto kesken pelin; testi 05.12.: sija jäi suomeksi)
  label(q) {
    relang();
    const d = kgRec(q.lemma, q.kgPos);
    return { cell: kgCell(q.kgPos, q.tag), qw: kgQw(q.kgPos, q.tag), qfi: kgFi(q.kgPos, q.tag), fiForm: q.kgPos === "V" && d ? fiOf(d, q.tag) : "" };
  },
  // Valitun (väärän) muodon selitys: missä soluissa se on, ja niiden kysymyssanat
  explain(q, surface) {
    const d = kgRec(q.lemma, q.kgPos);
    if (!d) return "";
    const s = surface.toLowerCase(), cells = KG_OTHER[q.kgPos].filter((t) => (d.F.get(t) || []).some((f) => f.toLowerCase() === s));
    return cells.map((t) => [kgCell(q.kgPos, t), kgQw(q.kgPos, t), kgFi(q.kgPos, t)].filter(Boolean).join(" · ")).join(` ${L("tai")} `);
  },
  // Sääntö vastauksen jälkeen: ryhmä ja vaiheet Kieliopin Ohjeesta
  rule(q) {
    const d = kgRec(q.lemma, q.kgPos);
    if (!d) return null;
    try { return { head: gname(gid(d)), lines: tips(d, q.tag) }; } catch (e) { return null; }
  },
};
window.__kg = { rec, gid, build, G, tagsOf, kgRec };  // testit
})();
