/* Pelien kierrokset ja pokaalit (käyttäjä 29.12.2026, mallit hyväksytty).
   Aihepeli: kierros = jokainen sana kerran. Pronssi = yksi virheetön kierros, hopea = virheetön ja 1–2 virheen kierros peräkkäin,
   kulta = kaksi virheetöntä peräkkäin. Menetetty elämä on virhe, vaikka sana menisi sitten oikein.
   Aloittelija ja Edistynyt: osuus listan sanoista, jotka ovat menneet oikein ainakin kerran. 60 s: oikeita yhdessä pelissä.
   Muitte: siirtoja paria kohden. Saatua pokaalia ei menetä; päivä on se, jona pokaali saatiin ensimmäisen kerran. */
"use strict";
const POK_STORE = "satni-peli-pokaalit";
const POK_ROUND = 30, POK_WHOLE = 40;      // yli 40 sanan aihe jaetaan enintään 30 sanan kierroksiin
const POK_SHARE = { b: .5, s: .75, g: .91 };  // Aloittelija, Edistynyt
const POK_TIMED = { choose: { b: 10, s: 20, g: 30 }, listen: { b: 8, s: 15, g: 22 }, write: { b: 5, s: 8, g: 12 } };
const POK_MOVES = { b: 3, s: 2.5, g: 2 };  // Muitte
const POK_K = ["b", "s", "g"];
const POK_TEXTS = {
  fi: {
    name: { b: "Pronssipokaali", s: "Hopeapokaali", g: "Kultapokaali" }, short: { b: "Pronssi", s: "Hopea", g: "Kulta" }, row: "Pokaalit", guide: ["Kierros: jokainen aiheen sana tulee kerran. Yli 40 sanan aiheissa kierroksella on enintään 30 sanaa, ja seuraava tuo uusia.", "Pronssi: yksi virheetön kierros. Hopea: kaksi kierrosta peräkkäin, toinen virheettä ja toisessa 1–2 virhettä. Kulta: kaksi virheetöntä kierrosta peräkkäin. Menetetty elämä on virhe, vihje ei.", "Aloittelija ja Edistynyt: pokaali, kun 50, 75 ja 91 % sanoista on mennyt oikein.", "⏱ 60 s ja muistipeli: pokaalin raja näkyy pelin lopussa.", "Saatu pokaali säilyy aina, ja sen päivä on se, jona sait sen ensimmäisen kerran."],
    got: (d) => (d ? `saatu ${d}` : "saatu"), notGot: "ei vielä saatu", now: (a, n) => `nyt ${a}/${n}`, right: (a, n) => `${a}/${n} oikein`, rightWord: "oikein", part: (a, n) => `${a}/${n} sanaa`, best: (n) => `paras ${n} oikein`,
    head: (a, n) => `${a}/${n} pokaalia`, round: (a, n) => `Tämä kierros: ${a}/${n}`, livesOut: "Elämät loppuivat", roundDone: "Kierros valmis", reviewed: "Kerrattu",
    needTopic: { b: "1 virheetön kierros", s: "+ toinen heti perään, 1–2 virhettä", g: "2 virheetöntä peräkkäin" },
    needRight: (n) => `${n} oikein`, needWords: (n) => `${n} sanaa oikein`, needMoves: (n) => `enintään ${n} siirtoa`,
    first: "Ensimmäinen virheetön kierros", second: "Kaksi virheetöntä kierrosta peräkkäin", mixed: "Virheetön ja 1–2 virheen kierros peräkkäin",
    nBronze: "Pronssi: yksi virheetön kierros", nAfterClean: "Seuraava kierros: enintään 2 virhettä = hopea, ei virheitä = kulta", nAfterCleanS: "Kulta: vielä yksi virheetön kierros",
    nAfterMiss: "Hopea: seuraava kierros virheettä", nSilver: "Hopea: kaksi kierrosta peräkkäin, toinen virheettä ja toisessa enintään 2 virhettä", nGold: "Kulta: kaksi virheetöntä kierrosta peräkkäin",
    gold: "Kulta on sinun", nCount: (k, n) => `${k}: vielä ${n} ${n === 1 ? "sana" : "sanaa"}`, nRight: (k, n) => `${k}: ${n} oikein yhdessä pelissä`, nMoves: (k, n) => `${k}: enintään ${n} siirtoa`,
    known: (a, n) => `Osaat ${a}/${n} sanaa`, record: (n) => `Ennätys: ${n}`, again2: "Pelaa toinen kierros", next: "Seuraava kierros", back: "Takaisin peleihin", ready: "Valmis", goOn: "Jatka pelaamista",
    review: (n) => (n === 1 ? "Kertaa 1 sana" : `Kertaa ${n} sanaa`), left: "Vielä kerrattavana:",
    all: "Kaikki", pics: "Kuvat", words: "Sanat", grammar: "Kielioppi", topics: "Aiheet", secSapmi: "Sápmi ja perinteet", secArki: "Arki, koulu ja koti",
  },
  nb: {
    name: { b: "Bronsepokal", s: "Sølvpokal", g: "Gullpokal" }, short: { b: "Bronse", s: "Sølv", g: "Gull" }, row: "Pokaler", guide: ["Runde: hvert ord i emnet kommer én gang. Emner med over 40 ord har høyst 30 ord per runde, og neste runde gir nye.", "Bronse: én feilfri runde. Sølv: to runder på rad, én uten feil og én med 1–2 feil. Gull: to feilfrie runder på rad. Et tapt liv er en feil, et hint er det ikke.", "Nybegynner og Viderekommen: pokal når 50, 75 og 91 % av ordene har vært riktige.", "⏱ 60 s og minnespillet: grensen for pokalen vises når spillet er slutt.", "En pokal du har vunnet, beholder du alltid, og datoen er dagen du vant den første gang."],
    got: (d) => (d ? `vunnet ${d}` : "vunnet"), notGot: "ikke vunnet ennå", now: (a, n) => `nå ${a}/${n}`, right: (a, n) => `${a}/${n} riktige`, rightWord: "riktige", part: (a, n) => `${a}/${n} ord`, best: (n) => `best ${n} riktige`,
    head: (a, n) => `${a}/${n} pokaler`, round: (a, n) => `Denne runden: ${a}/${n}`, livesOut: "Ingen liv igjen", roundDone: "Runden er ferdig", reviewed: "Repetert",
    needTopic: { b: "1 feilfri runde", s: "+ én til rett etter, 1–2 feil", g: "2 feilfrie på rad" },
    needRight: (n) => `${n} riktige`, needWords: (n) => `${n} ord riktig`, needMoves: (n) => `høyst ${n} trekk`,
    first: "Første feilfrie runde", second: "To feilfrie runder på rad", mixed: "En feilfri runde og en med 1–2 feil på rad",
    nBronze: "Bronse: én feilfri runde", nAfterClean: "Neste runde: høyst 2 feil = sølv, ingen feil = gull", nAfterCleanS: "Gull: én feilfri runde til",
    nAfterMiss: "Sølv: neste runde uten feil", nSilver: "Sølv: to runder på rad, én uten feil og én med høyst 2 feil", nGold: "Gull: to feilfrie runder på rad",
    gold: "Gullet er ditt", nCount: (k, n) => `${k}: ${n} ord igjen`, nRight: (k, n) => `${k}: ${n} riktige i ett spill`, nMoves: (k, n) => `${k}: høyst ${n} trekk`,
    known: (a, n) => `Du kan ${a}/${n} ord`, record: (n) => `Rekord: ${n}`, again2: "Spill en runde til", next: "Neste runde", back: "Tilbake til spillene", ready: "Ferdig", goOn: "Fortsett å spille",
    review: (n) => `Repeter ${n} ord`, left: "Å repetere:",
    all: "Alle", pics: "Bilder", words: "Ord", grammar: "Grammatikk", topics: "Emner", secSapmi: "Sápmi og tradisjoner", secArki: "Hverdag, skole og hjem",
  },
  en: {
    name: { b: "Bronze trophy", s: "Silver trophy", g: "Gold trophy" }, short: { b: "Bronze", s: "Silver", g: "Gold" }, row: "Trophies", guide: ["Round: every word of the topic comes once. Topics with more than 40 words have up to 30 words a round, and the next round brings new ones.", "Bronze: one flawless round. Silver: two rounds in a row, one with no mistakes and one with 1–2. Gold: two flawless rounds in a row. A lost life is a mistake, a hint is not.", "Beginner and Advanced: a trophy when 50, 75 and 91% of the words have been right.", "⏱ 60 s and the memory game: the limit for a trophy is shown when the game ends.", "You always keep a trophy you have won, and its date is the day you first won it."],
    got: (d) => (d ? `won ${d}` : "won"), notGot: "not won yet", now: (a, n) => `now ${a}/${n}`, right: (a, n) => `${a}/${n} right`, rightWord: "right", part: (a, n) => `${a}/${n} words`, best: (n) => `best ${n} right`,
    head: (a, n) => `${a}/${n} trophies`, round: (a, n) => `This round: ${a}/${n}`, livesOut: "No lives left", roundDone: "Round finished", reviewed: "Reviewed",
    needTopic: { b: "1 flawless round", s: "+ another right after, 1–2 mistakes", g: "2 flawless in a row" },
    needRight: (n) => `${n} right`, needWords: (n) => `${n} words right`, needMoves: (n) => `${n} moves or fewer`,
    first: "Your first flawless round", second: "Two flawless rounds in a row", mixed: "A flawless round and one with 1–2 mistakes in a row",
    nBronze: "Bronze: one flawless round", nAfterClean: "Next round: up to 2 mistakes = silver, none = gold", nAfterCleanS: "Gold: one more flawless round",
    nAfterMiss: "Silver: the next round with no mistakes", nSilver: "Silver: two rounds in a row, one with no mistakes and one with up to 2", nGold: "Gold: two flawless rounds in a row",
    gold: "The gold is yours", nCount: (k, n) => `${k}: ${n} more ${n === 1 ? "word" : "words"}`, nRight: (k, n) => `${k}: ${n} right in one game`, nMoves: (k, n) => `${k}: ${n} moves or fewer`,
    known: (a, n) => `You know ${a}/${n} words`, record: (n) => `Record: ${n}`, again2: "Play another round", next: "Next round", back: "Back to the games", ready: "Done", goOn: "Keep playing",
    review: (n) => (n === 1 ? "Review 1 word" : `Review ${n} words`), left: "Still to review:",
    all: "All", pics: "Pictures", words: "Words", grammar: "Grammar", topics: "Topics", secSapmi: "Sápmi and traditions", secArki: "Everyday, school and home",
  },
};
const pokT = () => POK_TEXTS[sanastoLang()] || POK_TEXTS.fi;

// --- Tallennus: { avain: { b, s, g: päivä (tyhjä = päivä ei tiedossa), p: edellisen kierroksen virheet (0–2), l: [oikein, sanoja],
//     c: suuren aiheen jo pelatut sanat, ok / mi: Aloittelijan ja Edistyneen osatut ja väärin menneet } } ---
let pokRaw = null, pokObj = {};
const pokPlain = (x) => !!x && typeof x === "object" && !Array.isArray(x);
function pokAll() {
  let raw = null; try { raw = localStorage.getItem(POK_STORE); } catch (e) { /* ei tallennusta */ }
  if (raw !== pokRaw || !raw) { pokRaw = raw; const o = peliStore.get(POK_STORE, {}); pokObj = pokPlain(o) ? o : {}; }
  return pokObj;
}
const pokStyle = (r) => (r.listen ? "listen" : r.dict ? "dict" : !!r.write);
// Elämien määrä ei ole eri pelitapa: samat pokaalit kolmella elämällä ja yhdellä yrityksellä
const pokKey = (mode, style, sami, timed) => peliKey(mode, style, sami, timed ? "t" : 1);
const pokRunKey = (r) => pokKey(r.mode, pokStyle(r), peliSamiOf(r), !!r.timed);
const pokMemKey = (mode, sami) => `${mode}:m${sami === "smn" ? "@smn" : ""}`;
const pokLimits = (style) => POK_TIMED[style === "listen" ? "listen" : style ? "write" : "choose"];
// Vanhemman version tulokset: 60 s:n ennätykset päivineen (kirjoituspelissä enintään 3 pistettä sanasta) ja Muitten siirrot ilman päivää
function pokOld(key) {
  const out = {};
  if (key.endsWith("|t")) {
    const w = /:[wd](@smn)?\|t$/.test(key), lim = pokLimits(/:l(@smn)?\|t$/.test(key) ? "listen" : w), list = peliStore.get("satni-peli-top", {})?.[key];
    for (const k of POK_K) { const d = (Array.isArray(list) ? list : []).filter((r) => r && (w ? Math.ceil(r.score / 3) : r.score) >= lim[k]).map((r) => String(r.date || "")).sort(); if (d.length) out[k] = d[0]; }
  } else if (/:m(@smn)?$/.test(key)) {
    const best = peliStore.get("satni-p2-pairs", {}), smn = key.endsWith("@smn"), mode = key.replace(/:m(@smn)?$/, "");
    for (const n of P2_SIZES) { const r = best?.[p2BestKey(mode, n, smn ? "smn" : "sme")]; if (r && r.m) for (const k of POK_K) if (r.m <= POK_MOVES[k] * n) out[k] = ""; }
  }
  return out;
}
function pokGet(key) {
  const st = { ...(pokPlain(pokAll()[key]) ? pokAll()[key] : {}) }, old = pokOld(key);
  for (const k of POK_K) if (st[k] == null && old[k] != null) st[k] = old[k];
  return st;
}
function pokSet(key, st) { const all = { ...pokAll(), [key]: st }; peliStore.set(POK_STORE, all); }
const pokDay = () => { const d = new Date(), z = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
function pokDate(s) {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ""); if (!m) return "";
  const old = +m[1] !== new Date().getFullYear();
  if (sanastoLang() === "en") return `${+m[3]} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][+m[2] - 1]}${old ? " " + m[1] : ""}`;
  return `${+m[3]}.${+m[2]}.${old ? m[1] : ""}`;
}
const pokBest = (st) => (st.g != null ? "g" : st.s != null ? "s" : st.b != null ? "b" : "");
// Parempi pokaali täyttää myös alemmat samalla päivällä; palauttaa nyt saadut
function pokGive(st, best) { const got = []; for (const k of POK_K.slice(0, POK_K.indexOf(best) + 1)) if (st[k] == null) { st[k] = pokDay(); got.push(k); } return got; }

// --- Kierros ---
const pokKind = (run) => (run.timed ? "timed" : run.review ? "review" : run.mode === "beginner" || run.mode === "advanced" ? "level" : peliIsKg(run.mode) ? "kg" : "topic");
function pokIds(pool) { const n = new Map(); return pool.map((w) => { const id = w[4] != null && peliIsClockItem(w) ? `k${w[4]}` : String(w[0]), k = n.get(id) || 0; n.set(id, k + 1); return k ? `${id}#${k + 1}` : id; }); }
const peliIsClockItem = (w) => typeof w[3] === "number";
const pokPool = (run) => peliPool(run.mode, peliSamiOf(run), !!(run.listen || run.dict));
const pokRoundSize = (n) => (n <= POK_WHOLE ? n : Math.ceil(n / Math.ceil(n / POK_ROUND)));
function pokNewRound(run, review) {
  const kind = pokKind(run);
  if (kind === "timed") return null;
  if (review) return { ids: shuffle(review.slice()), i: 0, good: [], bad: [], miss: 0 };
  if (kind === "kg") return { n: POK_ROUND, seen: [], i: 0, good: [], bad: [], miss: 0 };
  const ids = pokIds(pokPool(run)), st = pokGet(pokRunKey(run)), have = new Set(ids);
  let pick;
  if (kind === "level") {
    // Uudet sanat ensin; väärin menneitä enintään kolmannes, jotta ne palaavat pian mutta eivät samalla kierroksella
    const ok = new Set(st.ok || []), mi = (st.mi || []).filter((x) => have.has(x) && !ok.has(x)), miss = new Set(mi);
    const fresh = shuffle(ids.filter((x) => !ok.has(x) && !miss.has(x))), size = Math.min(POK_ROUND, ids.length);
    const back = shuffle(mi).slice(0, Math.max(Math.floor(size / 3), size - fresh.length));
    pick = fresh.slice(0, size - back.length).concat(back);
    if (pick.length < size) pick = pick.concat(shuffle(ids.filter((x) => ok.has(x))).slice(0, size - pick.length));
  } else {
    const size = pokRoundSize(ids.length), seen = new Set((st.c || []).filter((x) => have.has(x)));
    let rest = ids.filter((x) => !seen.has(x)); if (!rest.length) rest = ids;
    pick = shuffle(rest.slice()).slice(0, size);
    if (pick.length < size) { const p = new Set(pick); pick = pick.concat(shuffle(ids.filter((x) => !p.has(x))).slice(0, size - pick.length)); }
  }
  return { ids: shuffle(pick), i: 0, good: [], bad: [], miss: 0 };
}
const pokN = (run) => run.round.n || run.round.ids.length;
// Kierroksen seuraava kysymys; null = kierros loppui (round.end)
function pokQuestion(run) {
  const R = run.round, pool = pokPool(run), ids = pokIds(pool), ask = (i, extra) => peliQuestion({ ...run, round: null, noAgain: true, deck: pool.map((_, j) => j), pos: i, ...extra });
  if (!pool.length) return null;
  if (pokKind(run) === "kg") {
    for (let k = 0; R.i < R.n && k < 60; k++) {
      const q = ask(Math.floor(Math.random() * pool.length));
      if (!q) break;
      if (R.seen.includes(q.prompt) && k < 40) continue;
      R.seen.push(q.prompt); R.i++; q.rid = `${q.prompt}|${q.cell}`; return q;
    }
    R.end = true; return null;
  }
  // Väärin mennyt sana uudelleen 3–5 kysymyksen päästä (käyttäjä 13.12.): kertaus, ei uusi sana kierrokseen
  if (R.i < R.ids.length && run.again?.length && !peliIsClock(run.mode)) {
    const n = (run.log || []).length, k = run.again.findIndex((e) => e.at <= n);
    if (k >= 0) {
      const e = run.again.splice(k, 1)[0], i = pool.findIndex((w) => w[0] === e.w), q = i >= 0 ? ask(i) : null;
      if (q) { run.againCur = { w: e.w, step: e.step || 1 }; q.rep = true; return q; }
    }
  }
  run.againCur = null;
  while (R.i < R.ids.length) {
    if (peliIsClock(run.mode)) {  // helpot ajat ensin, kuten ennenkin
      const right = (run.log || []).filter((e) => e.ok).length, max = right < 6 ? 1 : right < 15 ? 2 : 3;
      const j = R.ids.findIndex((x, m) => m >= R.i && (pool[ids.indexOf(x)]?.[3] ?? 9) <= max);
      if (j > R.i) [R.ids[R.i], R.ids[j]] = [R.ids[j], R.ids[R.i]];
    }
    const id = R.ids[R.i], i = ids.indexOf(id);
    if (i < 0) { R.ids.splice(R.i, 1); continue; }  // sana poistui datasta tai kieli vaihtui
    R.i++;
    const q = ask(i, peliIsClock(run.mode) ? { log: Array(15).fill({ ok: true }) } : {});
    if (q) { q.rid = id; return q; }
  }
  R.end = true;
  return null;
}
// Vastattu sana (peliLog): clean = oikein ilman väärää yritystä
function pokLog(run, q, clean) {
  const R = run?.round; if (!R || q.rep || !q.rid) return;
  if (clean) { if (!R.good.includes(q.rid)) R.good.push(q.rid); } else if (!R.bad.includes(q.rid)) R.bad.push(q.rid);
  if (pokKind(run) !== "level") return;
  const key = pokRunKey(run), st = pokGet(key), ok = new Set(st.ok || []), mi = new Set(st.mi || []);
  if (clean) { ok.add(q.rid); mi.delete(q.rid); } else if (!ok.has(q.rid)) mi.add(q.rid);
  st.ok = [...ok]; st.mi = [...mi]; pokSet(key, st);
}
// Kesken jätetty kierros, jossa on virheitä, katkaisee peräkkäiset kierrokset (muuten virheen voisi pyyhkiä aloittamalla alusta)
function pokAbandon(run) { const R = run?.round; if (!R || !R.miss || pokKind(run) !== "topic" && pokKind(run) !== "kg") return; const key = pokRunKey(run), st = pokGet(key); if (st.p != null) { delete st.p; pokSet(key, st); } }
// Pelin loppu: kierros valmis (done), elämät tai aika loppui. Palauttaa { st, got, kind }
function pokClose(run, done) {
  const kind = pokKind(run), key = pokRunKey(run), st = pokGet(key), R = run.round;
  let got = [];
  if (kind === "timed") {
    const lim = pokLimits(pokStyle(run)), n = pokRight(run), best = POK_K.filter((k) => n >= lim[k]).pop();
    st.m = Math.max(st.m || 0, n); if (best) got = pokGive(st, best); pokSet(key, st);
  } else if (R && kind === "level") {
    const n = pokIds(pokPool(run)).length, a = pokKnown(run, st), best = POK_K.filter((k) => a >= Math.ceil(n * POK_SHARE[k])).pop();
    if (best) got = pokGive(st, best); pokSet(key, st);
  } else if (R && kind !== "review") {
    st.l = [R.good.length, pokN(run)];
    if (done) {
      if (!R.miss) got = pokGive(st, st.p === 0 ? "g" : st.p ? "s" : "b");
      else if (R.miss <= 2 && st.p === 0) got = pokGive(st, "s");
      if (R.miss <= 2) st.p = R.miss; else delete st.p;
    } else delete st.p;
    if (kind === "topic") {
      const ids = pokIds(pokPool(run)), have = new Set(ids);
      if (ids.length > POK_WHOLE) {
        // Koko aihe käyty: uusi kierto alkaa seuraavasta kierroksesta
        const before = new Set((st.c || []).filter((x) => have.has(x))), c = before.size >= ids.length ? new Set() : before;
        for (const x of done ? R.ids : R.good) c.add(x);
        st.c = [...c];
      } else delete st.c;
    }
    pokSet(key, st);
  }
  return { st, got, kind, run, done };
}
const pokRight = (run) => (run.log || []).filter((e) => e.ok && !e.miss).length;
function pokKnown(run, st) { const have = new Set(pokIds(pokPool(run))); return (st.ok || []).filter((x) => have.has(x)).length; }

// --- Näkymä ---
const pokCup = (k, off = false) => `<svg class="pok-svg ${off ? "off" : k}" viewBox="0 0 48 52" aria-hidden="true"><path class="h" d="M12 9H5c0 9 3 14 10 15M36 9h7c0 9-3 14-10 15"/><path class="c" d="M11 4h26v14c0 9-5 14-13 14S11 27 11 18z"/><path class="f" d="M21 32h6v8h-6zM14 40h20v7H14z"/><text x="24" y="24" text-anchor="middle">${{ b: 3, s: 2, g: 1 }[k]}</text></svg>`;
function pokCorner(st) {
  const k = pokBest(st); if (!k) return "";
  const P = pokT(), d = pokDate(st[k]);
  return `<span class="pok-corner">${pokCup(k)}<span class="sr-only">, ${esc(P.name[k])}, ${esc(P.got(d))}</span>${d ? `<small aria-hidden="true">${esc(d).replace(/(\.| )(\d{4})$/, "$1<wbr>$2")}</small>` : ""}</span>`;
}
// Laatan teksti ja palkki: { text, a, n, unf }; cur = kesken oleva peli
function pokTile(mode, sami, cur) {
  const P = pokT(), T = pt(), run = { mode, sami, write: peliWrite, listen: peliListenOn(sami), dict: peliDictOn(sami), timed: peliTimed };
  const st = pokGet(pokRunKey(run)), kind = pokKind(run), n = kind === "kg" ? POK_ROUND : pokPool(run).length, R = cur?.round;
  const base = kind === "kg" ? "" : peliIsPic(mode) ? T.picCount(n, mode === "picAll") : peliIsClock(mode) ? T.times(n) : peliIsGap(mode) ? T.gapCount(n) : peliIsPlace(mode) ? T.placeCount(n) : T.count(n.toLocaleString(sanastoLang() === "en" ? "en" : "fi"));
  const res = (text, a, m, unf = "") => ({ st, text, a, n: m, unf, base });
  const unf = cur && !R ? T.unfinished(cur.score, !!cur.write) : "";
  if (kind === "timed") return st.m ? res(P.best(st.m), st.m, pokLimits(pokStyle(run)).g, unf) : res(base, 0, 1, unf);
  if (kind === "level") { const a = pokKnown(run, st); return res(a ? P.part(a, n) : base, a, n, unf || (R ? P.now(R.good.length, pokN(cur)) : "")); }
  const words = !peliIsPic(mode) && !peliIsClock(mode) && !peliIsGap(mode) && !peliIsPlace(mode) && kind !== "kg", trophy = !!pokBest(st);
  if (kind === "topic" && n > POK_WHOLE) {
    const have = new Set(pokIds(pokPool(run))), c = new Set((st.c || []).filter((x) => have.has(x))), full = c.size >= n && R;
    const all = full ? new Set(R.good) : new Set([...c, ...(R ? R.good : [])]);
    if (all.size || R) return res(R && trophy ? P.now(all.size, n) : words ? P.part(all.size, n) : `${all.size}/${n}`, all.size, n, unf);
    return res(base, 0, n, unf);
  }
  if (R) return res(P.now(R.good.length, pokN(cur)), R.good.length, pokN(cur));
  if (st.l) return res(P.right(st.l[0], st.l[1]), st.l[0], st.l[1], unf);
  return res(base, 0, 1, unf);
}
const pokBar = (a, n) => `<span class="pm-bar${n > 0 && a >= n ? " full" : ""}"><i style="width:${Math.round(100 * Math.min(1, n > 0 ? a / n : 0))}%"></i></span>`;
// Kolme pokaalia rivissä: saadut värillisinä päivineen, muut harmaina ja mitä ne vaativat
function pokRow(res, need) {
  const P = pokT(), best = pokBest(res.st);
  return `<ul class="pok-row" aria-label="${esc(P.row)}">` + POK_K.map((k) => { const on = res.st[k] != null;
    return `<li class="${on ? "on" : "off"}${k === (best || "b") ? " top" : ""}">${pokCup(k, !on)}<span class="sr-only">${esc(P.name[k])}: ${on ? "" : esc(P.notGot) + ", "}</span><small>${esc(on ? P.got(pokDate(res.st[k])) : need(k))}</small></li>`; }).join("") + `</ul>`;
}
const pokNextK = (st) => POK_K.find((k) => st[k] == null) || "";
function pokNeed(res) {
  const P = pokT(), r = res.run;
  if (res.kind === "timed") { const l = pokLimits(pokStyle(r)); return (k) => P.needRight(l[k]); }
  if (res.kind === "level") { const n = pokPool(r).length; return (k) => P.needWords(Math.ceil(n * POK_SHARE[k])); }
  return (k) => P.needTopic[k];
}
function pokNextLine(res) {
  const P = pokT(), st = res.st, k = pokNextK(st), r = res.run;
  if (!k) return P.gold;
  if (res.kind === "timed") return P.nRight(P.short[k], pokLimits(pokStyle(r))[k]);
  if (res.kind === "level") return P.nCount(P.short[k], Math.max(1, Math.ceil(pokPool(r).length * POK_SHARE[k]) - pokKnown(r, st)));
  if (st.p === 0) return st.s == null ? P.nAfterClean : P.nAfterCleanS;
  if (st.b == null) return st.p ? P.nAfterMiss : P.nBronze;
  if (st.s == null) return st.p ? P.nAfterMiss : P.nSilver;
  return P.nGold;
}
// Loppuikkunan pokaaliosa: rivi, tämä kierros ja seuraavan pokaalin ehto
function pokEndHtml(res, record) {
  const P = pokT(), R = res.run.round, line = [];
  if (!R && res.kind !== "timed") return record ? `<p class="pok-rec">${esc(P.record(record))}</p>` : "";
  if (res.kind === "review") return "";
  if (res.kind === "level") line.push(P.known(pokKnown(res.run, res.st), pokPool(res.run).length));
  line.push(pokNextLine(res));
  if (!res.done && R && res.kind !== "level") line.push(P.round(R.good.length, pokN(res.run)));
  return pokRow(res, pokNeed(res)) + `<p class="pok-next">${line.map((x) => `<span>${esc(x)}</span>`).join(" ")}</p>` + (record ? `<p class="pok-rec">${esc(P.record(record))}</p>` : "");
}
const pokBadIds = (run) => (run.round ? run.round.bad.slice() : []);
const pokReviewBtn = (run, cls = "peli-secondary") => { const n = pokKind(run) === "kg" ? 0 : pokBadIds(run).length; return n ? `<button type="button" class="${cls}" data-act="review">${esc(pokT().review(n))}</button>` : ""; };
// Kierros valmis: uusi pokaali isona, muuten tulos ja pokaalirivi
let pokLastRun = null;
function pokFinish(run) {
  const write = !!run.write, style = pokStyle(run), sami = peliSamiOf(run), lives = peliRunLives(run), review = !!run.review, mode = run.mode;
  const prev = review ? 0 : peliTop(mode, style, sami, lives)[0]?.score ?? 0;
  if (!review && run.score > 0) peliAddTop(mode, run.score, style, sami, lives);
  const res = pokClose(run, true);
  peliOverInfo = { run, score: run.score, isNew: !review && run.score > prev, best: Math.max(run.score, prev), date: new Date() };
  pokLastRun = run; peliRun = null; peliStore.set("satni-peli-run", null);
  return { ...res, record: Math.max(run.score, prev), write };
}
function renderPokFinish(res) {
  peliOverAt = performance.now(); peliTimerStop();
  const P = pokT(), T = pt(), run = res.run, R = run.round, mode = run.mode, n = pokN(run), a = R.good.length, big = res.got[res.got.length - 1], review = res.kind === "review";
  const title = big ? `${P.name[big]}!` : review ? P.reviewed : P.roundDone;
  const why = !big || res.kind === "level" ? "" : { b: P.first, s: P.mixed, g: P.second }[big];
  const color = PELI_MODES.find((m) => m.id === mode)?.color || "green", rev = review ? "" : pokReviewBtn(run, big && big !== "g" && R.bad.length || !big && R.bad.length ? "peli-primary" : "peli-secondary");
  const first = rev.includes("peli-primary");
  const again = `<button type="button" class="${first || big === "g" ? "peli-secondary" : "peli-primary pok-go"}" data-act="again" data-mode="${esc(mode)}">${esc(review ? T.again : big === "g" ? P.goOn : big === "b" ? P.again2 : P.next)}</button>`;
  const back = `<button type="button" class="${big === "g" ? "peli-primary pok-go" : "peli-secondary"}" data-act="menu">${esc(big === "g" ? P.ready : P.back)}</button>`;
  const words = run.round.bad.map((id) => (run.log || []).find((e) => e.w === id.replace(/#\d+$/, ""))?.w).filter(Boolean).slice(0, 3);
  const sheet = document.createElement("div");
  sheet.className = "peli-sheet pok-done"; sheet.style.setProperty("--tc", `var(--flag-${color})`); sheet.style.setProperty("--tb", `var(--btn-${color})`);
  sheet.innerHTML = `<div class="peli-sheet-in" role="dialog" aria-label="${esc(title)}">` +
    (big ? `<div class="pok-voitto">${pokCup(big)}</div>` : `<div class="peli-ring pok-ring"><b>${a}/${n}</b><span>${esc(P.rightWord)}</span></div>`) +
    `<h3>${esc(title)}${big ? ` <span aria-hidden="true">🎉</span>` : ""}</h3><p class="pok-sub">${big ? `<b>${a}/${n}</b> · ` : ""}${esc(T.modes[mode]?.[0] || "")}</p>` +
    (why ? `<p class="pok-why">${esc(why)}</p>` : "") +
    (words.length && !peliIsGap(mode) && !peliIsKg(mode) ? `<p class="pok-why">${esc(P.left)} <b lang="${peliSL(run)}">${esc(words.join(", "))}</b></p>` : "") +
    pokEndHtml(res, 0) +
    `<div class="peli-actions">${big === "g" ? back + again : (first ? rev : "") + again + (first ? "" : rev) + back}` +
    `${review || !run.score ? "" : `<button type="button" class="peli-secondary peli-share" data-act="share">${PELI_SHARE}${esc(p2t().share)}</button>`}</div>` +
    (res.record && !review ? `<p class="pok-rec">${esc(P.record(res.record))}</p>` : "") +
    (PELI_LIST[mode] ? `<p class="peli-list-link"><button type="button" class="link-btn" data-act="open-list" data-list="${PELI_LIST[mode]}">📖 ${esc(T.seeList)}</button></p>` : "") +
    peliPlayedHtml(run, T) + `<p class="peli-report"><a href="#" class="report-link peli-report-link"><span aria-hidden="true">⚑</span> ${esc(T.report)}</a></p></div>`;
  $("peli-body").querySelector(":scope > .peli-report")?.remove();
  document.querySelector(".pw-in")?.blur(); document.querySelector(".peli-splash")?.remove();
  $("peli-body").appendChild(sheet);
  peliSrSay(`${title}. ${P.right(a, n)}`);
  sheet.querySelector(".peli-primary")?.focus({ preventScroll: true });
}
// Seuraava kysymys tai kierroksen loppu; quiet = pelaaja palasi jo valikkoon
function pokAdvance(quiet) {
  const run = peliRun;
  peliRun.q = peliQuestion(run);
  if (peliRun.q) { peliSave(); return true; }
  if (run.day) return ppLoppu(run, quiet);
  if (run.round?.end && (run.log || []).length) { const res = pokFinish(run); if (!quiet) renderPokFinish(res); return !quiet; }
  peliRun = null; peliSave();
  return false;
}
// Kertaa: vain väärin menneet, ei vaikuta pokaaleihin eikä ennätyksiin
function pokReview() {
  const old = pokLastRun; if (!old?.round) return;
  const ids = pokBadIds(old); if (!ids.length) return;
  peliStopAudio(); peliBusy = false;
  peliRun = { mode: old.mode, score: 0, deck: [], pos: 0, q: null, write: !!old.write, listen: !!old.listen, dict: !!old.dict, sami: old.sami, lives: 3, maxLives: 3, log: [], review: true };
  peliRun.round = pokNewRound(peliRun, ids);
  peliRun.q = peliQuestion(peliRun);
  if (!peliRun.q) { peliRun = null; peliSave(); return renderPeliMenu(); }
  peliSave(); renderPeliQuestion();
}
// Muitte: siirrot enintään 3 / 2,5 / 2 kertaa parien määrä
function pokMemory(mode, sami, moves, n) {
  const key = pokMemKey(mode, sami), st = pokGet(key), best = POK_K.filter((k) => moves <= Math.floor(POK_MOVES[k] * n)).pop(), got = best ? pokGive(st, best) : [];
  if (got.length) pokSet(key, st);
  const P = pokT(), k = pokNextK(st), res = { st, got, kind: "memory" };
  return { got, html: pokRow(res, (x) => P.needMoves(Math.floor(POK_MOVES[x] * n))) + `<p class="pok-next">${esc(k ? P.nMoves(P.short[k], Math.floor(POK_MOVES[k] * n)) : P.gold)}</p>` };
}

// --- Aihepainikkeet: Kaikki, Kuvat, Sanat, Kielioppi ---
const POK_TOPICS = ["grammar", "pics", "words"], POK_TOPIC = { __proto__: null, kuvat: "pics", grammar: "grammar" };
const pokTopicOf = (sec) => POK_TOPIC[sec] || "words";
const POK_IKONI = { __proto__: null, all: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  grammar: '<path d="M4 20l4-1L20 7l-3-3L5 16z"/>', pics: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M4 18l6-5 4 3 3-3 4 4"/>',
  words: '<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>' };
function pokTopics(have) {
  const P = pokT(), ids = POK_TOPICS.filter((x) => have.has(x)), saved = peliStore.get("satni-peli-aihe", "all"), cur = ids.includes(saved) && ids.length > 1 ? saved : "all";
  if (ids.length < 2) return { cur, html: "" };
  return { cur, html: `<div class="pok-topics${ids.length === 2 ? " n3" : ""}" role="radiogroup" aria-label="${esc(P.topics)}" style="--n:${ids.length + 1}">${["all", ...ids].map((x) => `<button type="button" role="radio" class="pok-topic ${x}" data-aihe="${x}" aria-checked="${x === cur}"><svg viewBox="0 0 24 24" aria-hidden="true">${POK_IKONI[x]}</svg><span>${esc(P[x])}</span></button>`).join("")}</div>` };
}
// Varmuuskopion yhdistäminen: pokaalin varhaisin päivä, osatut sanat molemmista, kierroksen tila laitteelta
function pokMerge(cur, old) {
  const out = pokPlain(cur) ? { ...cur } : {};
  for (const [key, b] of Object.entries(pokPlain(old) ? old : {})) {
    if (!pokPlain(b)) continue;
    const a = pokPlain(out[key]) ? { ...out[key] } : null;
    if (!a) { out[key] = b; continue; }
    for (const k of POK_K) if (typeof b[k] === "string") a[k] = a[k] == null ? b[k] : [a[k], b[k]].filter(Boolean).sort()[0] || "";
    if (Array.isArray(b.ok)) { a.ok = [...new Set([...(a.ok || []), ...b.ok])]; const ok = new Set(a.ok); a.mi = [...new Set([...(a.mi || []), ...(b.mi || [])])].filter((x) => !ok.has(x)); }
    if (typeof b.m === "number") a.m = Math.max(a.m || 0, b.m);
    if (Array.isArray(b.l) && !a.l) a.l = b.l;
    out[key] = a;
  }
  return out;
}
