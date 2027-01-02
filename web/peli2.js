"use strict";
// Parit (muistipeli) ja Árvádus (päivän arvoitus), käyttäjä 06.12.2026 (mock-upit hyväksytty).
// Omia pelejään pelivalikon yläreunassa, eivät Vállje/Čále/Guldal-tiloja. Käyttävät minipelin näkymää (peli-view),
// otsikkoriviä (peliHead, peli-meta-head) ja mukana tulevia äänitteitä (peliSay). Vain pohjoissaame.

const P2_TEXTS = {
  fi: {
    vLabel: "Pelin muoto", vNormal: "Tavallinen", vTimed: "⏱ 60 s", vTimedSub: "aikahaaste", vMeaning: "Käännös", vMeaningSub: "suomesta", vDict: "Sanelu", vDictSub: "korvakuulolta",
    share: "Jaa tulos", shStreak: "putki", shBest: "paras putki", shWins: "voitot", shareText: "Árvit – päivän saamen sana", shareFail: "Jakaminen ei onnistunut", copied: "Tulos kopioitu", shRight: "oikein heti", shDay: "päivä", sndLabel: "Äänet", sndOn: "Sanat ääneen kaikissa peleissä", sndNote: "Kuunneltava sana ja kaiutinpainike soivat aina.",
    gTitle: "Pelien ohje", gDone: "Selvä", gStyles: "Pelitavat", gVariants: "Pelin muoto", gArv: "Päivän arvoitus",
    gChoose: "Valitse oikea vastaus neljästä. Kysymys on joko saameksi tai suomeksi. Oikea vastaus +1 piste.",
    gWrite: "Kirjoita sana saameksi. Vihjeet (kirjainten määrä, ensimmäinen kirjain, kuuntele) maksavat pisteen. Oikea sana +3 pistettä, puuttuvista tarkkeista −1.",
    gListen: "Kuuntele saamenkielinen sana ja valitse sen merkitys. Oikea vastaus +1 piste.",
    gMemory: "Muistipeli: käännä kaksi korttia, saamen sana ja sen merkitys. Oikea pari jää näkyviin. Koko 4 × 4, 4 × 5 tai 4 × 6.",
    gNormal: "Tavallinen: väärä vastaus vie elämän, eikä kysymyksestä saa pistettä. Kolmas väärä vastaus päättää pelin. Yhden yrityksen pelissä jo ensimmäinen väärä vastaus päättää pelin; valitse ⚙-asetuksista.",
    gTimed: "⏱ 60 s: niin monta oikein kuin ehdit minuutissa. Väärä vastaus −3 s eikä kysymyksestä saa pistettä, viisi oikein peräkkäin +2 s.",
    gMeaning: "Käännös (Čále): näet sanan suomeksi ja kirjoitat sen saameksi.",
    gDict: "Sanelu (Čále): kuulet sanan ja kirjoitat sen saameksi. Vain sanat, joilla on äänite.",
    gArvText: "Arvaa päivän viisikirjaiminen saamen sana kuudella yrityksellä: vihreä = oikea kirjain oikeassa paikassa, oranssi = kirjain on sanassa, harmaa = ei sanassa. Sama sana kaikille, uusi joka päivä; tuloksen voi jakaa.",
    gPaiva: "Kymmenen kysymystä eri peleistä, samat koko päivän ja joka päivä uudet. Väärän vastauksen jälkeen voit valita uudelleen. Kierros ei vaikuta muiden pelien tuloksiin tai pokaaleihin.",
    gRecords: "Ennätykset pidetään erikseen jokaiselle pelitavalle ja muodolle.",
    settings: "Peliasetukset", settingsBtn: "Peliasetukset", done: "Valmis", results: "Tulokset", rulesHead: "Säännöt", langShort: { sme: "pohjoissaame", smn: "inarinsaame" },
    secVocab: "Sanavarasto", playedShort: "pelattu", secArki: "Arki, ruoka ja koti", secGrammar: "Kielioppi", secKuvat: "Kuvat", secPlaces: "Paikannimet", secOther: "Muut", played: (a, b) => `${a}/${b} pelattu`, memory: "Muitte", memorySub: "muista", bestMovesShort: (n) => `${n} siirtoa`,
    pairs: "Muistipeli", pairsSub: "Valitse aihe ja koko", pairsPick: "Valitse aihe", size: "Koko", sizes: ["4 × 4", "4 × 5", "4 × 6"], sizeSub: (n) => `${n} paria`, tooFew: (n) => `${n} ${n === 1 ? "sana" : "sanaa"} · tarvitaan ${P2_SIZES[0]}`, pairsHelp: "Käännä kaksi korttia: saamen sana ja sen merkitys. Oikea pari jää näkyviin.",
    moves: "Siirrot", found: "Parit", best: "Ennätys", bestMoves: (n) => `ennätys ${n} siirtoa`, pairsCount: (n) => `${n} paria`,
    pairsDone: "Kaikki parit löytyivät!", pairsResult: (m, t) => `${m} siirtoa · ${t}`, newBest: "Uusi ennätys!", again: "Pelaa uudelleen", other: "Toinen aihe",
    card: "Kortti", cardHidden: (n) => `Kortti ${n}, kääntämättä`,
    word: "Árvit", wordSub: "Päivän arvoitus · 5 kirjainta", newToday: "Uusi tänään", play: "Pelaa", solved: "Ratkaistu ✓", tried: "Yritetty", kesken: (n) => `Kesken ${n}/6`, viisi: "5 kirjaimen sana", katso: "Katso",
    wordLabel: "Árvit · Päivän arvoitus", guess: "Arvaa", guessLabel: "Arvaus, 5 kirjainta", streak: "Putki",
    wTooShort: "Sanassa on 5 kirjainta.", wUnknown: "Ei sanakirjassa – kokeile toista sanaa.", wSame: "Arvasit jo tämän sanan.",
    wWon: (n) => `Oikein ${n}. arvauksella!`, wLost: "Arvaukset loppuivat. Sana oli:", wMeaning: "Merkitys", wInFinnish: "", wOpen: "Avaa sanakortti", wListen: "Kuuntele",
    wTomorrow: "Uusi arvoitus huomenna.", wStats: (p, w, s, b) => `Pelattu ${p} · voitettu ${w} · putki ${s} · paras putki ${b}`,
    arvTila: { g: "oikealla paikalla", y: "sanassa eri paikassa", x: "ei sanassa" }, help: "Ohjeet", keysSwitch: "Saamen kirjaimet kentän alle", close: "Sulje", helpText: ["Arvaa päivän saamenkielinen sana kuudella yrityksellä. Jokainen arvaus on viisikirjaiminen sana.",
      "Vihreä: kirjain on oikealla paikalla.", "Oranssi: kirjain on sanassa, mutta eri paikassa.", "Harmaa: kirjainta ei ole sanassa.",
      "á, č, đ, ŋ, š, ŧ ja ž ovat omia kirjaimiaan. Sama sana kaikille koko päivän."],
  },
  nb: {
    vLabel: "Spillvariant", vNormal: "Vanlig", vTimed: "⏱ 60 s", vTimedSub: "på tid", vMeaning: "Oversett", vMeaningSub: "fra norsk", vDict: "Diktat", vDictSub: "etter gehør",
    share: "Del resultatet", shStreak: "rekke", shBest: "beste rekke", shWins: "seire", shareText: "Árvit – dagens samiske ord", shareFail: "Delingen mislyktes", copied: "Resultatet er kopiert", shRight: "riktig med en gang", shDay: "dag", sndLabel: "Lyd", sndOn: "Ord med lyd i alle spill", sndNote: "Ordet du skal lytte til, og høyttalerknappen har alltid lyd.",
    gTitle: "Spillguide", gDone: "Greit", gStyles: "Spillmåter", gVariants: "Spillvariant", gArv: "Dagens gåte",
    gChoose: "Velg riktig svar blant fire. Spørsmålet er enten på samisk eller norsk. Riktig svar +1 poeng.",
    gWrite: "Skriv ordet på samisk. Hint (antall bokstaver, første bokstav, lytt) koster et poeng. Riktig ord +3 poeng, manglende tegn −1.",
    gListen: "Lytt til det samiske ordet og velg betydningen. Riktig svar +1 poeng.",
    gMemory: "Memory: snu to kort, det samiske ordet og betydningen. Et riktig par blir liggende med forsiden opp. Størrelse 4 × 4, 4 × 5 eller 4 × 6.",
    gNormal: "Vanlig: feil svar koster et liv, og spørsmålet gir ikke poeng. Det tredje feil svaret avslutter spillet. Med ett forsøk avslutter allerede det første feil svaret spillet; velg i ⚙-innstillingene.",
    gTimed: "⏱ 60 s: så mange riktige som mulig på ett minutt. Feil svar −3 s og ingen poeng for spørsmålet, fem riktige på rad +2 s.",
    gMeaning: "Oversett (Čále): du ser ordet på norsk og skriver det på samisk.",
    gDict: "Diktat (Čále): du hører ordet og skriver det på samisk. Bare ord med lydopptak.",
    gArvText: "Gjett dagens samiske ord på fem bokstaver på seks forsøk: grønn = riktig bokstav på riktig plass, oransje = bokstaven er i ordet, grå = ikke i ordet. Samme ord for alle, nytt hver dag; resultatet kan deles.",
    gPaiva: "Ti spørsmål fra ulike spill, de samme hele dagen og nye hver dag. Etter et feil svar kan du velge på nytt. Runden påvirker ikke resultatene eller pokalene i andre spill.",
    gRecords: "Rekordene holdes for hver spillmåte og variant for seg.",
    settings: "Spillinnstillinger", settingsBtn: "Spillinnstillinger", done: "Ferdig", results: "Resultater", rulesHead: "Regler", langShort: { sme: "nordsamisk", smn: "enaresamisk" },
    secVocab: "Ordforråd", playedShort: "spilt", secArki: "Hverdag, mat og hjem", secGrammar: "Grammatikk", secKuvat: "Bilder", secPlaces: "Stedsnavn", secOther: "Andre", played: (a, b) => `${a}/${b} spilt`, memory: "Muitte", memorySub: "husk", bestMovesShort: (n) => `${n} trekk`,
    pairs: "Memory", pairsSub: "Velg emne og størrelse", pairsPick: "Velg emne", size: "Størrelse", sizes: ["4 × 4", "4 × 5", "4 × 6"], sizeSub: (n) => `${n} par`, tooFew: (n) => `${n} ord · trenger ${P2_SIZES[0]}`, pairsHelp: "Snu to kort: det samiske ordet og betydningen. Et riktig par blir liggende med forsiden opp.",
    moves: "Trekk", found: "Par", best: "Rekord", bestMoves: (n) => `rekord ${n} trekk`, pairsCount: (n) => `${n} par`,
    pairsDone: "Alle parene er funnet!", pairsResult: (m, t) => `${m} trekk · ${t}`, newBest: "Ny rekord!", again: "Spill igjen", other: "Annet emne",
    card: "Kort", cardHidden: (n) => `Kort ${n}, ikke snudd`,
    word: "Árvit", wordSub: "Dagens gåte · 5 bokstaver", newToday: "Ny i dag", play: "Spill", solved: "Løst ✓", tried: "Prøvd", kesken: (n) => `Uferdig ${n}/6`, viisi: "Ord på 5 bokstaver", katso: "Se",
    wordLabel: "Árvit · Dagens gåte", guess: "Gjett", guessLabel: "Gjetning, 5 bokstaver", streak: "Rekke",
    wTooShort: "Ordet har 5 bokstaver.", wUnknown: "Ikke i ordboka – prøv et annet ord.", wSame: "Du har allerede gjettet dette ordet.",
    wWon: (n) => `Riktig på ${n}. forsøk!`, wLost: "Forsøkene er brukt opp. Ordet var:", wMeaning: "Betydning", wInFinnish: "(på finsk)", wOpen: "Åpne ordkortet", wListen: "Lytt",
    wTomorrow: "Ny gåte i morgen.", wStats: (p, w, s, b) => `Spilt ${p} · vunnet ${w} · rekke ${s} · beste rekke ${b}`,
    arvTila: { g: "på riktig plass", y: "i ordet, et annet sted", x: "ikke i ordet" }, help: "Hjelp", keysSwitch: "Samiske bokstaver under feltet", close: "Lukk", helpText: ["Gjett dagens samiske ord på seks forsøk. Hvert forsøk er et ord på fem bokstaver.",
      "Grønn: bokstaven står på riktig plass.", "Oransje: bokstaven er i ordet, men på et annet sted.", "Grå: bokstaven er ikke i ordet.",
      "á, č, đ, ŋ, š, ŧ og ž er egne bokstaver. Samme ord for alle hele dagen."],
  },
  en: {
    vLabel: "Game variant", vNormal: "Standard", vTimed: "⏱ 60 s", vTimedSub: "timed", vMeaning: "Translate", vMeaningSub: "from English", vDict: "Dictation", vDictSub: "by ear",
    share: "Share result", shStreak: "streak", shBest: "best streak", shWins: "wins", shareText: "Árvit – today's Sámi word", shareFail: "Sharing didn't work", copied: "Result copied", shRight: "right first time", shDay: "date", sndLabel: "Sound", sndOn: "Words aloud in all games", sndNote: "The word you listen to and the speaker button always play.",
    gTitle: "How the games work", gDone: "Got it", gStyles: "Ways to play", gVariants: "Game variant", gArv: "Daily puzzle",
    gChoose: "Choose the right answer out of four. The question is either in Sámi or in English. Right answer +1 point.",
    gWrite: "Write the word in Sámi. Hints (number of letters, first letter, listen) cost a point. Right word +3 points, missing diacritics −1.",
    gListen: "Listen to the Sámi word and choose its meaning. Right answer +1 point.",
    gMemory: "Memory: turn over two cards, the Sámi word and its meaning. A matching pair stays face up. Size 4 × 4, 4 × 5 or 4 × 6.",
    gNormal: "Standard: a wrong answer costs a life, and the question gives no point. The third wrong answer ends the game. With one try, the first wrong answer ends it; choose in ⚙ settings.",
    gTimed: "⏱ 60 s: as many right as you can in one minute. A wrong answer costs 3 s and the question gives no point, five right in a row add 2 s.",
    gMeaning: "Translate (Čále): you see the word in English and write it in Sámi.",
    gDict: "Dictation (Čále): you hear the word and write it in Sámi. Only words with a recording.",
    gArvText: "Guess today's five-letter Sámi word in six tries: green = right letter in the right place, orange = the letter is in the word, grey = not in the word. The same word for everyone, a new one every day; you can share your result.",
    gPaiva: "Ten questions from different games, the same all day and new every day. After a wrong answer you can choose again. The round doesn't affect the results or trophies of other games.",
    gRecords: "Records are kept separately for each way to play and variant.",
    settings: "Game settings", settingsBtn: "Game settings", done: "Done", results: "Results", rulesHead: "Rules", langShort: { sme: "North Sámi", smn: "Inari Sámi" },
    secVocab: "Vocabulary", playedShort: "played", secArki: "Everyday, food and home", secGrammar: "Grammar", secKuvat: "Pictures", secPlaces: "Place names", secOther: "Other", played: (a, b) => `${a}/${b} played`, memory: "Muitte", memorySub: "remember", bestMovesShort: (n) => `${n} moves`,
    pairs: "Memory", pairsSub: "Choose a topic and size", pairsPick: "Choose a topic", size: "Size", sizes: ["4 × 4", "4 × 5", "4 × 6"], sizeSub: (n) => `${n} pairs`, tooFew: (n) => `${n} ${n === 1 ? "word" : "words"} · needs ${P2_SIZES[0]}`, pairsHelp: "Turn over two cards: the Sámi word and its meaning. A matching pair stays face up.",
    moves: "Moves", found: "Pairs", best: "Record", bestMoves: (n) => `record ${n} moves`, pairsCount: (n) => `${n} pairs`,
    pairsDone: "All pairs found!", pairsResult: (m, t) => `${m} moves · ${t}`, newBest: "New record!", again: "Play again", other: "Another topic",
    card: "Card", cardHidden: (n) => `Card ${n}, face down`,
    word: "Árvit", wordSub: "Daily puzzle · 5 letters", newToday: "New today", play: "Play", solved: "Solved ✓", tried: "Tried", kesken: (n) => `Unfinished ${n}/6`, viisi: "A 5-letter word", katso: "View",
    wordLabel: "Árvit · Daily puzzle", guess: "Guess", guessLabel: "Guess, 5 letters", streak: "Streak",
    wTooShort: "The word has 5 letters.", wUnknown: "Not in the dictionary – try another word.", wSame: "You have already guessed that word.",
    wWon: (n) => `Right on guess ${n}!`, wLost: "No guesses left. The word was:", wMeaning: "Meaning", wInFinnish: "(in Finnish)", wOpen: "Open the word card", wListen: "Listen",
    wTomorrow: "A new puzzle tomorrow.", wStats: (p, w, s, b) => `Played ${p} · won ${w} · streak ${s} · best streak ${b}`,
    arvTila: { g: "in the right place", y: "in the word, somewhere else", x: "not in the word" }, help: "Help", keysSwitch: "Sámi letters under the field", close: "Close", helpText: ["Guess today's Sámi word in six tries. Every guess is a five-letter word.",
      "Green: the letter is in the right place.", "Orange: the letter is in the word, but somewhere else.", "Grey: the letter is not in the word.",
      "á, č, đ, ŋ, š, ŧ and ž are letters of their own. The same word for everyone all day."],
  },
};
const p2t = () => P2_TEXTS[sanastoLang()] || P2_TEXTS.fi;
let p2 = null;          // käynnissä oleva Parit- tai Árvádus-näkymä
let p2Audio = null;
window.peli2On = () => !!p2;
function p2Stop() { if (!p2) return; clearTimeout(p2.timer); clearInterval(p2.tick); p2 = null; p2StopAudio(); }
function p2StopAudio() { if (p2Audio) { p2Audio.vpStop?.(); p2Audio.pause(); p2Audio.removeAttribute("src"); p2Audio.load(); p2Audio = null; } }
// Mukana tuleva äänite valitulla äänellä (kuten pelien sanaääni); mykistys koskee tätäkin
function p2Say(sme, core = false) {
  if ((!core && window.peliMuted?.()) || typeof canOpus === "undefined" || !canOpus || !peliHasAudio(sme)) return false;
  p2StopAudio();
  p2Audio = window.sayAudio(peliVoiceName(), sme);
  p2Audio.play().catch(() => {});
  return true;
}
const p2Pill = (txt, cls = "") => `<span class="peli-pill p2-pill${cls ? " " + cls : ""}">${txt}</span>`;
const p2Time = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

// --- Uusi pelivalikko (käyttäjä 06.12.: layout A + Muitte neljäntenä pelitapana) ---
const PELI_SECTIONS = [
  { id: "grammar", color: "red", modes: ["kgN", "kgV"] },
  { id: "kuvat", color: "green", modes: ["picAll", "pictures", "picFood", "picHome", "picClothes"] },  // kuvapeli.js (käyttäjä 26.12.)
  { id: "gap", color: "red", modes: ["gapLeat", "gapNeg", "gapBoth", "gapPlace", "gapPast", "gapVerb"] },  // Puuttuva sana (puuttuvasana.js)
  { id: "places", color: "blue", modes: ["placesKnown", "placesMore"] },  // Paikannimet (paikkapeli.js)
  { id: "vocab", color: "yellow", modes: ["beginner", "advanced"] },
  // Ryhmät kuten Sanastoissa (aiheiden uudistus 15.12.)
  { id: "perus", color: "yellow", modes: ["ordinals", "colours", "questions", "greetings", "verbs", "smallwords"] },
  { id: "lauseet", color: "red", modes: ["pronouns", "possessive", "tobe", "nearfar", "herethere"] },
  { id: "aika", color: "blue", modes: ["time", "daytime", "beforeafter", "clock"] },
  { id: "ihmiset", color: "red", modes: ["family", "body"] },
  { id: "luonto", color: "green", modes: ["weather", "animals", "plants", "landscape"] },
  { id: "sapmi", color: "blue", modes: ["sapmi", "reindeer", "fishing", "traditions", "soittimet"] },
  { id: "arki", color: "blue", modes: ["arki", "kulkuneuvot", "rakennukset", "school", "kirjatjalehdet", "ruoka", "berries", "koti"] },
  { id: "juhlat", color: "green", modes: ["kansallispaiva", "vuodenjuhlat", "perhejuhlat", "christmas"] },
];
const PELI_OWN_AT = PELI_SECTIONS.findIndex((x) => x.id === "gap") + 1;  // omat listat Sanat-osioon heti Puuttuvan sanan jälkeen
const peliMemoryOn = (sami = p2Sami()) => !!peliStore.get("satni-peli-memory", false) && !peliListenOn(sami) && !peliWrite;
window.peliMemoryOn = peliMemoryOn;
const p2SecName = (id) => { const P = p2t(); return { vocab: P.secVocab, arki: pokT().secArki, sapmi: pokT().secSapmi, grammar: P.secGrammar, gap: pt().modes.gapBoth[3], places: P.secPlaces, kuvat: P.secKuvat, other: P.secOther }[id] || t("sanastoGroup_" + id); };
const PS_MEM_ART = '<span class="ps-mem" aria-hidden="true"><i></i><i class="on"></i><i class="on"></i><i></i></span>';
function peliMenuV3({ T, sami, modes, bests, row, rules }) {
  const P = p2t(), mem = peliMemoryOn(sami), L = PELI_SAMI[sami];
  const best = Math.max(0, ...bests), tried = bests.filter(Boolean).length;
  // Kieli, elämät, tulokset ja säännöt ⚙-painikkeen takana (käyttäjä 06.12.: yläosa vei liikaa tilaa)
  const top = pm3SetOpen ? pm3SettingsHtml({ T, sami, mem, best, tried, total: modes.length, rules }) : "";
  const arv = p2WordTile(sami);
  // Neljä pelitapaa: Vállje, Čále, Guldal, Muitte
  const cur = mem ? "memory" : peliListenOn(sami) ? "listen" : peliWrite ? "write" : "choose";
  const art = { choose: '<span class="ps-grid4"><i></i><i class="on"></i><i></i><i></i></span>', write: sami === "smn" ? '<span class="ps-field" lang="smn">čä</span>' : '<span class="ps-field" lang="se">čá</span>', listen: `<span class="ps-ear">${PELI_SOUND_ON}</span>`, memory: PS_MEM_ART };
  const opt = (id, sme, ui) => `<button type="button" role="radio" class="ps-opt pm3-opt" data-style="${id}" aria-checked="${id === cur}"><span class="ps-art" aria-hidden="true">${art[id]}</span><span class="ps-txt"><b lang="${sami === "smn" ? "smn" : "se"}">${sme}</b><small>${esc(ui)}</small></span></button>`;
  const styles = `<div class="pm3-style" role="radiogroup" aria-label="${esc(T.style)}" style="--n:${L.listen ? 4 : 3}">${opt("choose", L.choose, T.choose)}${opt("write", L.write, T.write)}${L.listen ? opt("listen", L.listen, T.listen) : ""}${opt("memory", P.memory, P.memorySub)}</div>`;
  const rulesHtml = "";
  // Muitte: koko ja muistipelin aiheet
  if (mem) {
    const size = p2Size(), bm = peliStore.get("satni-p2-pairs", {}), have = new Set(p2PairModes(sami).map((m) => m.id));
    const sizes = `<div class="pm3-size" role="radiogroup" aria-label="${esc(P.size)}">${P2_SIZES.map((n, i) => `<button type="button" role="radio" class="pm3-sz" data-p2size="${n}" aria-checked="${n === size}"><b>${esc(P.sizes[i])}</b><small>${esc(P.sizeSub(n))}</small></button>`).join("")}</div>`;
    const tile = (m) => { const n = p2PairPool(m.id, sami).length, fit = p2FitSize(n, size), off = !fit, b = bm[p2BestKey(m.id, fit || size, sami)];
      return `<button type="button" class="pm3-tile p2-mode${peliIsPic(m.id) ? " pm-pics" + (m.id === "picAll" ? " wide" : "") : ""}${off ? " p2-off" : ""}" data-p2mode="${m.id}"${off ? ' aria-disabled="true"' : ""} style="--tc: var(--flag-${m.color}); --tb: var(--btn-${m.color})">` +
        `${peliIsPic(m.id) ? peliPicArt(m.id) : aiheIco("pt-ico", m.id, peliModeIcon(m.id))}` +
        `<span class="pm-text"><span class="pm3-name">${esc(tavut(peliHeadName(m.id)))}</span><small class="pm-n">${esc(off ? P.tooFew(n) : P.pairsCount(fit))}${b ? ` · ${esc(P.bestMovesShort(b.m))}` : ""}</small></span>${pokCorner(pokGet(pokMemKey(m.id, sami)))}</button>`; };
    const pm = p2PairModes(sami).concat(modes.filter((m) => !have.has(m.id) && m.group === "cats" && !peliIsClock(m.id) && !peliIsGap(m.id) && !peliIsPlace(m.id) && p2PairPool(m.id, sami).length >= 4));
    return top + arv + rulesHtml + p2Sections(styles + sizes, pm, tile, (list) => { const n = list.filter((m) => pokBest(pokGet(pokMemKey(m.id, sami)))).length; return n ? esc(pokT().head(n, list.length)) : ""; });
  }
  const idx = new Map(modes.map((m, i) => [m.id, i]));
  return top + arv + rulesHtml + p2Sections(styles + pm3SubRow(T, P, sami, cur), modes, row, (list) => { const n = list.filter((m) => pokBest(pokTile(m.id, sami).st)).length;
    return esc(n ? pokT().head(n, list.length) : P.played(list.filter((m) => bests[idx.get(m.id)]).length, list.length)); }, true);
}
// Pelitavan alavalinnat samankokoisena rivinä kaikissa tavoissa (käyttäjä 06.12.: rivi ei saa hyppiä tapaa vaihdettaessa):
// Vállje ja Guldal: tavallinen | 60 s; Čále: merkityksestä | sanelu (pohjoissaame) | 60 s; Muitte: koot (sama rivin muoto)
function pm3SubRow(T, P, sami, cur) {
  const lives = peliLives(), low = (x) => x.charAt(0).toLowerCase() + x.slice(1);
  const opt = (v, on, name, sub) => `<button type="button" role="radio" class="pm3-sz pm3-v" data-v="${v}" aria-checked="${on}"><b>${esc(name)}</b><small>${esc(sub)}</small></button>`;
  const timed = opt("timed", peliTimed, P.vTimed, P.vTimedSub);
  const items = cur === "write"
    ? [opt("meaning", !peliTimed && !peliDictOn(sami), P.vMeaning, P.vMeaningSub)].concat(sami === "sme" ? [opt("dict", peliDictOn(sami), P.vDict, P.vDictSub)] : [], [timed])
    : [opt("normal", !peliTimed, P.vNormal, low(lives === 3 ? T.lives3 : T.lives1)), timed];
  return `<div class="pm3-size pm3-sub${items.length > 2 ? " n3" : ""}" role="radiogroup" aria-label="${esc(P.vLabel)}" style="--n:${items.length}">${items.join("")}</div>`;
}
// ? Pelitapojen ohje (käyttäjä 07.12.): pelitavat, niiden muodot ja Árvit yhdessä arkissa; saamen nimet valitun kielen mukaan
function pm3Guide() {
  pm3GuideClose(); if (pm3SetOpen) pm3SetShow(false);
  const P = p2t(), T = pt(), sami = p2Sami(), L = PELI_SAMI[sami], lang = sami === "smn" ? "smn" : "se";
  const k = (x) => `<svg viewBox="0 0 24 24">${PM_NAPIT[x]}</svg>`, tapa = (id, c, nimi, sub, txt) => [k(id), c, `${nimi} · ${sub}`, txt, lang], sv = (c, ik, x) => { const n = x.search(/[:?] /); return n > 0 && n < 34 ? [ik, c, x.slice(0, n), x.charAt(n + 2).toUpperCase() + x.slice(n + 3)] : [ik, c, "", x]; };
  const ik = ["merkki", "pokaali", "pokaali", "kello", "pokaali"];
  mvOhje({ otsikko: P.gTitle, cls: "pm3-guide", rivit: [P.gStyles,
    tapa("choose", "b", L.choose, T.choose, P.gChoose), tapa("write", "v", L.write, T.write, P.gWrite), ...(L.listen ? [tapa("listen", "g", L.listen, T.listen, P.gListen)] : []), tapa("memory", "r", P.memory, P.memorySub, P.gMemory),
    P.gVariants, sv("r", mvIk("heart"), P.gNormal), sv("y", MV_OI.kello, P.gTimed.replace(/^⏱ /, "")), sv("v", k("write"), P.gMeaning), ...(sami === "sme" ? [sv("g", k("listen"), P.gDict)] : []),
    pokT().row, ...pokT().guide.map((x, i) => sv("y", MV_OI[ik[i]] || MV_OI.pokaali, x.replace(/^⏱ /, ""))),
    P.gArv, [MV_OI.noppa, "g", P.word, P.gArvText, lang],
    ...(ppOnko(sami) ? [ppT().nimi, [MV_OI.lista, "b", "", P.gPaiva]] : [])], ali: `<p class="muted small">${esc(P.gRecords)}</p>` });
}
function pm3GuideClose() {
  const d = document.querySelector("dialog.pm3-guide[open]");
  if (!d) return false;
  d.close(); return true;
}
window.pm3Guide = pm3Guide; window.pm3GuideClose = pm3GuideClose; window.p2t = p2t;
// ⚙ Peliasetukset: alhaalta nouseva arkki; muutos piirtää valikon uudelleen ja arkki pysyy auki
let pm3SetOpen = false, pm3SetAnim = false;
function pm3SettingsHtml({ T, sami, mem, best, tried, total }) {
  const P = p2t(), lives = peliLives();
  const seg = (label, items) => `<div class="pm3-set-l">${esc(label)}</div><div class="pm3-seg" role="radiogroup" aria-label="${esc(label)}">${items}</div>`;
  const lang = peliSamiEnabled() ? seg(T.samiLang, ["sme", "smn"].map((id) => `<button type="button" role="radio" class="pl-opt" data-sami="${id}" aria-checked="${id === sami}" lang="${id === "smn" ? "smn" : "se"}">${kieliHy(PELI_SAMI[id].name)}${id === "smn" ? ` <small title="${esc(T.experimental)}">BETA</small>` : ""}</button>`).join("")) : "";
  const lv = mem ? "" : seg(T.livesLabel, [[3, PELI_HEART.repeat(3), T.lives3], [1, PELI_HEART, T.lives1]].map(([k, h, l]) =>
    `<button type="button" role="radio" class="pli-opt" data-act="lives" data-n="${k}" aria-checked="${k === lives}"><span class="pli-h">${h}</span> ${esc(l)}</button>`).join(""));
  const st = (n, l, ico = "") => `<div class="pm3-set-st">${ico}<b>${n}</b><small>${esc(l)}</small></div>`;
  const anim = pm3SetAnim; pm3SetAnim = false;  // vain avattaessa, ei jokaisella valinnalla
  return `<div class="peli-sheet pm3-set${anim ? "" : " still"}"><div class="peli-sheet-in" role="dialog" aria-modal="true" aria-label="${esc(P.settings)}" style="--tc: var(--flag-blue)"><h3>${esc(P.settings)}</h3>` +
    lang + lv + pm3SwitchesHtml(sami) +
    `<div class="pm3-set-l">${esc(P.results)}</div><div class="pm3-set-sts">${st(best, T.statStreak, PELI_FLAME)}${st(`${tried}/${total}`, T.statModes)}${st(peliStore.get("satni-peli-games", 0), T.statGames)}</div>` +
    `<div class="peli-actions"><button type="button" class="peli-primary" data-p2act="setclose">${esc(P.done)}</button></div></div></div>`;
}
// Äänet-valintaruutu (käyttäjä 08.12.: äänipainike otsikkoriviltä ⚙:n taakse; Kertaus-kytkin poistettu 15.12.: pelit eivät lisää kerrattaviin)
function pm3SwitchesHtml(sami) {
  const P = p2t(), sw = (k, on, label) => `<label class="switch-row rasti-r"><span>${esc(label)}</span><input type="checkbox" class="rasti" data-gsw="${k}"${on ? " checked" : ""}></label>`;
  return `<div class="pm3-set-l">${esc(P.sndLabel)}</div><div class="ark-k">${sw("snd", !window.peliMuted?.(), P.sndOn)}</div><p class="pm3-set-n">${esc(P.sndNote)}</p>`;
}
function pm3SwitchToggle(b) {
  const on = b.checked;
  if (b.dataset.gsw === "snd") { window.peliSetMuted?.(!on); if (!on) { peliStopAudio(); p2StopAudio(); } window.renderPeliMute?.(); }
}
// ⚙ kesken pelin: sama arkki pienempänä (äänet); pysäyttää 60 s ajastimen (peliSheetOpen), Valmis jatkaa
function peliGameSet(open) {
  const cur = $("peli-body").querySelector(".peli-gset");
  if (!open) {
    if (!cur) return false;
    cur.remove(); $("peli-rules-btn").focus({ preventScroll: true }); if (typeof peliTimerStart === "function") peliTimerStart();
    const after = window.peliAfterSet; window.peliAfterSet = null; after?.();  // odottanut seuraava kysymys
    return true;
  }
  if (cur) return true;
  const P = p2t(), sami = peliRun ? peliSamiOf(peliRun) : p2 ? (p2.sami || p2Sami()) : peliMenuSami();
  const d = document.createElement("div");
  d.className = "peli-sheet pm3-set peli-gset";
  d.innerHTML = `<div class="peli-sheet-in" role="dialog" aria-modal="true" aria-label="${esc(P.settings)}" style="--tc: var(--flag-blue)"><h3>${esc(P.settings)}</h3>` +
    pm3SwitchesHtml(peliRun ? sami : "") +
    // Linkki tähän peliin (käyttäjä 10.12.: opettaja antaa suoran linkin pelitapaan); vain sanapelit (ei Árvitia)
((peliRun && !peliRun.day || p2?.kind === "pairs") && typeof omShareBuiltin === "function" ? `<button type="button" class="peli-secondary pgs-share" data-p2act="gshare">${esc(omT("linkGame"))}</button>` : "") +
    `<div class="peli-actions"><button type="button" class="peli-primary" data-p2act="gsetclose">${esc(P.done)}</button></div></div>`;
  $("peli-body").append(d);
  d.querySelector("[data-p2act=gsetclose]").focus({ preventScroll: true });
  return true;
}
window.peliGameSetClose = () => peliGameSet(false);
function pm3SetShow(open) {
  pm3SetOpen = open; pm3SetAnim = open;
  renderPeliMenu();
  if (open) $("peli-body").querySelector("[data-p2act=setclose]")?.focus({ preventScroll: true });
  else $("peli-rules-btn").focus({ preventScroll: true });
}
// Takaisin-ele sulkee arkin ensin
window.pm3SetClose = () => { if (!pm3SetOpen || !$("peli-body").querySelector(".pm3-set")) { pm3SetOpen = false; return false; } pm3SetShow(false); return true; };
window.pm3SetToggle = () => (!$("peli-back").hidden ? peliGameSet(!$("peli-body").querySelector(".peli-gset")) : pm3SetShow(!pm3SetOpen));
window.pm3SetReset = () => { pm3SetOpen = false; };
// rows = pelitavan ja muodon rivit: samassa kortissa aihepainikkeiden kanssa (käyttäjä 29.12., malli "B, with icons")
function p2Sections(rows, list, tile, sub, few = false) {
  const ids = new Set(list.map((m) => m.id)), used = new Set(), out = [];
  // Omat listat, joissa on liian vähän sanoja: harmaa laatta ja syy (käyttäjä 11.12.)
  const fw = few && window.omFewGame ? window.omFewGame() : [];
  const fewTile = (x) => `<div class="peli-tile pm-row pm3-tile pm3-few" aria-disabled="true">${aiheIco("pt-ico", x.id, sanastoSvg("omat"))}` +
    `<span class="pm-text"><span class="pt-name">${esc(x.title)}</span><small class="pm-n">${esc(x.text)}</small></span></div>`;
  const secs = PELI_SECTIONS.concat([{ id: "other", color: "blue", modes: list.map((m) => m.id) }]);
  if (fw.length && !secs.some((x) => x.id === "omat")) secs.splice(PELI_OWN_AT, 0, { id: "omat", color: "blue", modes: [] });
  const have = new Set();
  for (const sec of secs) {
    // Laattojen järjestys osion omasta listasta (kuten Sanastoissa), ei PELI_MODESin järjestyksestä
    // (sovellustesti 19.12.: Marjat näkyi Arjen edellä, Sää ennen Kasveja)
    const ms = list.filter((m) => sec.modes.includes(m.id) && ids.has(m.id) && !used.has(m.id))
      .sort((a, b) => sec.modes.indexOf(a.id) - sec.modes.indexOf(b.id));
    const extra = sec.id === "omat" ? fw : [];
    if (!ms.length && !extra.length) continue;
    ms.forEach((m) => used.add(m.id));
    const topic = pokTopicOf(sec.id), head = topic !== "words" ? "" : `<div class="pm3-sh">${osioOtsikko(sec.id, p2SecName(sec.id), sec.id === "gap" ? pt().gapLead : "")}<small>${ms.length ? sub(ms) : ""}</small></div>`;
    have.add(topic);
    out.push([topic, ms, `<section class="pm3-sec os-sec" style="--sc: var(--flag-${sec.color})">${head}` +
      `${sec.id === "gap" ? peliGapDemo() : ""}<div class="${sec.id === "gap" ? "gap-btns" : "pm3-grid"}">${ms.map(tile).join("")}${extra.map(fewTile).join("")}</div></section>`]);
  }
  const top = pokTopics(have);
  // Kolme isoa osiota (käyttäjä 29.12.): Kielioppi, Kuvat, Sanat; oma väri, otsikko ja laskuri. Pokaalit ja tulokset kulkevat
  // pelin tunnuksen mukana, joten paikka sivulla ei vaikuta niihin
  return `<div class="pm3-top"><div class="pm3-rows">${rows}${top.html}</div></div>` + POK_TOPICS.filter((k) => have.has(k) && (top.cur === "all" || k === top.cur)).map((k) => {
    const own = out.filter((x) => x[0] === k), ms = own.flatMap((x) => x[1]);
    return `<section class="pok-big ${k}" aria-labelledby="pok-big-${k}"><div class="pok-bh"><h2 id="pok-big-${k}">${esc(pokT()[k])}</h2><small>${ms.length ? sub(ms) : ""}</small></div>${own.map((x) => x[2]).join("")}</section>`;
  }).join("");
}
// Árvádus-laatta yläreunaan (Muistipeli on nyt pelitapa Muitte)
function p2WordTile(sami = "sme") {
  // Logolaatat (käyttäjä 06.12., malli A): nimi Á R V I T arvoitusruutuina; ratkaistuna kaikki vihreinä, yritettynä harmaina
  const T = p2t(), st = arvState(sami), done = st && st.day === arvDay() && st.done, streak = arvPutki(st);
  const cls = done ? (st.won ? "ggggg" : "xxxxx") : "gygxg";
  const tiles = [..."ÁRVIT"].map((c, i) => `<span class="arv-lt ${cls[i]}">${c}</span>`).join("");
  const sub = `${T.wordSub}${streak ? ` · 🔥 ${T.streak.toLowerCase()} ${streak}` : ""}`;
  return `<button type="button" class="p2-tile word pm3-arv arv-logo" data-p2="word" aria-label="${esc(T.word)}: ${esc(sub)}">` +
    `<span class="arv-tx"><span class="arv-lts" aria-hidden="true">${tiles}</span><span class="arv-lsub">${esc(sub)}</span></span>` +
    `<span class="arv-play">${esc(done ? (st.won ? T.solved : T.tried) : T.play)}</span></button>`;
}

// --- Pelivalikon laatat ---
function p2MenuTiles(sami) {
  if (sami !== "sme") return "";
  const T = p2t(), st = arvState(), done = st && st.day === arvDay() && st.done;
  const best = peliStore.get("satni-p2-pairs", {}), n = p2Size(), bestAny = Math.min(...Object.entries(best).filter(([k]) => (n === 10 ? !k.includes(":") : k.endsWith(":" + n))).map(([, x]) => x.m).filter(Boolean), Infinity);
  return `<div class="p2-tiles">` +
    `<button type="button" class="p2-tile word" data-p2="word"><span class="pt-ico">${P2_WORD_ICON}</span><span class="pm-text"><span class="pt-name">${esc(T.word)}</span><small>${esc(T.wordSub)}</small></span>` +
    `<span class="p2-badge${done ? " done" : ""}">${esc(done ? (st.won ? T.solved : T.tried) : T.newToday)}</span></button>` +
    `<button type="button" class="p2-tile pairs" data-p2="pairs"><span class="pt-ico">${P2_PAIRS_ICON}</span><span class="pm-text"><span class="pt-name">${esc(T.pairs)}</span><small>${esc(T.pairsSub)}</small></span>` +
    (isFinite(bestAny) ? `<span class="p2-badge">${esc(T.bestMoves(bestAny))}</span>` : "") + `</button></div>`;
}
const P2_WORD_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="8" width="5" height="8" rx="1.2"/><rect x="9.5" y="8" width="5" height="8" rx="1.2" fill="currentColor" fill-opacity=".35"/><rect x="16.5" y="8" width="5" height="8" rx="1.2"/></svg>';
const P2_PAIRS_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="8" height="11" rx="1.6"/><rect x="13" y="9" width="8" height="11" rx="1.6" fill="currentColor" fill-opacity=".35"/></svg>';

// ============ Parit ============
// Koko (käyttäjä 06.12.): 4 x 4 = 8 paria, 4 x 5 = 10, 4 x 6 = 12; valinta muistetaan, ennätys koon mukaan
const P2_SIZES = [8, 10, 12];
// Valittu koko tai seuraava pienempi, johon aiheen sanat riittävät (käyttäjä 18.12.: Värit 9 sanaa harmaana 4 x 5:ssä)
const p2FitSize = (have, size = p2Size()) => P2_SIZES.filter((n) => n <= Math.min(size, have)).pop() || 0;
const p2Size = () => { const n = peliStore.get("satni-p2-size", 10); return P2_SIZES.includes(n) ? n : 10; };
const p2BestKey = (mode, n = p2Size(), sami = p2Sami()) => (n === 10 ? mode : mode + ":" + n) + (sami === "smn" ? "@smn" : "");
// Aiheet: pelivalikon aihepelit (ei Aloittelija/Edistynyt, Taivutus, kello); vähintään 6 paria
const p2Sami = () => (typeof peliMenuSami === "function" ? peliMenuSami() : "sme");
function p2PairModes(sami = p2Sami()) {
  return peliModesFor(sami).filter((m) => m.group !== "words" && m.group !== "kg" && !peliIsClock(m.id) && !peliIsGap(m.id) && !peliIsPlace(m.id) && p2PairPool(m.id, sami).length >= P2_SIZES[0]);
}
// Sanat, joiden saame ja merkitys ovat aiheessa ainutkertaisia (muuten kaksi korttia kävisi samaan pariin)
function p2PairPool(mode, sami = p2Sami()) {
  const ui = peliUi(), seenS = new Set(), seenM = new Set();
  return (peliIsPic(mode) ? peliPicOnePerLook(shuffle(peliPool(mode, sami).slice())) : peliPool(mode, sami)).filter((w) => { const m = (splitList(w[ui])[0] || ""); if (!m || seenS.has(w[0]) || seenM.has(m)) return false; seenS.add(w[0]); seenM.add(m); return true; })
    .map((w) => [w[0], splitList(w[ui])[0]]);
}
function p2PairsMenu() {
  p2Stop();
  const T = p2t(), PT = pt(), best = peliStore.get("satni-p2-pairs", {});
  peliHead(T.pairs, true);
  $("peli-meta-head").replaceChildren();
  p2 = { kind: "pairsMenu" };
  const size = p2Size();
  $("peli-body").innerHTML = `<div class="p2-pick"><p class="peli-gname p2-title">${esc(T.pairs)}</p><p class="p2-lead">${esc(T.pairsHelp)}</p><h3>${esc(T.size)}</h3>` +
    `<div class="peli-style three p2-size" role="radiogroup" aria-label="${esc(T.size)}">${P2_SIZES.map((n, i) => `<button type="button" class="ps-opt" role="radio" aria-checked="${n === size}" data-p2size="${n}"><span class="ps-txt"><b>${esc(T.sizes[i])}</b><small>${esc(T.sizeSub(n))}</small></span><span class="ps-check" aria-hidden="true">${PELI_OK}</span></button>`).join("")}</div>` +
    `<h3>${esc(T.pairsPick)}</h3><div class="pm-list">` +
    // Aihe vain kokoihin, jotka se täyttää (käyttäjä 06.12.: Värit 9 sanaa ei täytä 4 x 6:ta, rivi jäi vajaaksi)
    p2PairModes().map((m) => { const have = p2PairPool(m.id).length, fit = p2FitSize(have, size), off = !fit, b = best[p2BestKey(m.id, fit || size)];
      return `<button type="button" class="peli-tile pm-row p2-mode${off ? " p2-off" : ""}" data-p2mode="${m.id}"${off ? ' aria-disabled="true"' : ""} style="--tc: var(--flag-${m.color}); --tb: var(--btn-${m.color})">${peliIco(m.id)}` +
        `<span class="pm-text"><span class="pt-name">${esc(PT.modes[m.id][0])} <small class="pm-n">· ${esc(off ? T.tooFew(have) : T.pairsCount(fit))}</small></span></span>` +
        `<span class="pm-best${b ? "" : " none"}"><small>${esc(T.best)}</small><b>${b ? b.m : PT.none}</b></span></button>`; }).join("") + `</div></div>`;
}
function p2PairsStart(mode) {
  p2Stop();
  const sami = p2Sami(), all = shuffle(p2PairPool(mode, sami).slice()), n = p2FitSize(all.length), pick = all.slice(0, n);
  if (!n) return p2PairsMenu();  // ei vajaata ruudukkoa: pienempi koko, jos sanat eivät riitä valittuun
  const cards = shuffle(pick.flatMap((p, k) => [{ k, s: true, t: p[0] }, { k, s: false, t: p[1], ...(peliIsPic(mode) ? { img: peliPicSrc(p[0]) } : {}) }]));
  p2 = { kind: "pairs", mode, sami, cards, open: [], done: new Set(), moves: 0, start: 0, end: 0, n, timer: null, tick: null };
  p2PairsRender();
}
function p2PairsRender() {
  const T = p2t(), PT = pt(), g = p2, m = PELI_MODES.find((x) => x.id === g.mode) || { color: "blue" };
  peliHead(T.pairs + " · " + peliHeadShort(g.mode), true);
  const cols = 4, rows = Math.ceil(g.cards.length / cols);
  $("peli-body").innerHTML = `<div class="peli-play p2-pairs" style="--tc: var(--flag-${m.color}); --tb: var(--btn-${m.color}); --rows:${rows}; --ar:${rows >= 6 ? 1 : 5 / 6}">` +
    `<div class="peli-meta p2-meta"></div><div class="p2-grid${rows >= 6 ? " r6" : ""}">` +
    g.cards.map((c, i) => p2CardHtml(c, i)).join("") + `</div></div>`;
  p2PairsHead();
  $("peli-body").querySelectorAll(".p2-card.up").forEach(p2Fit);
}
// Pitkä sana pienemmällä tekstillä kortin levyiseksi (vähintään 9 px); yksittäinen sana ei katkea kesken, ellei pakko
function p2Fit(b) {
  const s = b.querySelector("span");
  if (!s || !s.textContent) return;
  let fs = parseFloat(getComputedStyle(b).fontSize);
  const room = () => b.clientWidth - 6;
  s.style.whiteSpace = /\s/.test(s.textContent) ? "normal" : "nowrap";
  for (let k = 0; k < 12 && s.scrollWidth > room() && fs > 9; k++) { fs -= 0.5; s.style.fontSize = fs + "px"; }
  if (s.scrollWidth > room()) {  // tavuviivat vasta, kun sana ei mahdu (bas-sa-lad-dan-mašiidna; B170-109)
    s.textContent = peliHy(s.textContent); s.style.whiteSpace = "normal"; s.style.hyphens = "manual";
    if (s.scrollWidth > room()) s.style.overflowWrap = "anywhere";
  }
}
function p2CardHtml(c, i) {
  const T = p2t(), g = p2, up = g.open.includes(i) || g.done.has(c.k);
  const cls = "p2-card" + (up ? " up" : "") + (g.done.has(c.k) ? " ok" : "") + (c.s ? " sme" : "") + (up && c.img ? " pic" : "") + (String(c.t).length > 9 ? " long" : "");
  if (up && c.img) return `<button type="button" class="${cls}" data-p2card="${i}" aria-label="${esc(c.t)}"${g.done.has(c.k) ? ' aria-disabled="true"' : ""}><img src="${c.img}" alt="" draggable="false"></button>`;
  return `<button type="button" class="${cls}" data-p2card="${i}" aria-label="${esc(up ? c.t : T.cardHidden(i + 1))}"${g.done.has(c.k) ? ' aria-disabled="true"' : ""}>` +
    `<span${c.s ? ` lang="${g.sami === "smn" ? "smn" : "se"}"` : ""}>${up ? esc(c.t) : ""}</span></button>`;
}
function p2PairsHead() {
  const T = p2t(), g = p2;
  if (!g || g.kind !== "pairs") return;
  const time = g.start ? p2Time((g.end || Date.now()) - g.start) : "0:00";
  const box = $("peli-body").querySelector(".p2-meta");
  if (!box) return;
  box.innerHTML = p2Pill(`${esc(T.moves)} <b>${g.moves}</b>`) + p2Pill(`${esc(T.found)} <b>${g.done.size}/${g.n}</b>`) + p2Pill(`⏱ <b class="p2-time">${time}</b>`);
}
function p2PairsFlip(i) {
  const g = p2;
  if (!g || g.kind !== "pairs" || g.end) return;

  const c = g.cards[i];
  if (!c || g.done.has(c.k) || g.open.includes(i)) return;
  if (g.open.length === 2) { clearTimeout(g.timer); p2PairsCover(); }  // nopea napauttaja: väärä pari kiinni heti
  if (!g.start) { g.start = Date.now(); g.tick = setInterval(() => { const t = $("peli-body").querySelector(".p2-time"); if (t && p2 === g) t.textContent = p2Time((g.end || Date.now()) - g.start); }, 1000); }
  g.open.push(i);
  p2PairsUpdate(i);
  if (c.s && g.sami !== "smn") p2Say(c.t);  // inarinsaamelle ei äänitteitä
  if (g.open.length < 2) return;
  g.moves++;
  const [a, b] = g.open.map((x) => g.cards[x]);
  if (a.k === b.k) {
    g.done.add(a.k); const was = g.open; g.open = [];
    was.forEach((x) => p2PairsUpdate(x));
    if (g.done.size === g.n) return p2PairsWin();
  } else {
    g.timer = setTimeout(() => { if (p2 === g) p2PairsCover(); }, 1000);
  }
  p2PairsHead();
}
function p2PairsCover() { const g = p2, was = g.open; g.open = []; was.forEach((x) => p2PairsUpdate(x)); }
function p2PairsUpdate(i) {
  const b = $("peli-body").querySelector(`[data-p2card="${i}"]`);
  if (!b) return;
  const tmp = document.createElement("div"); tmp.innerHTML = p2CardHtml(p2.cards[i], i);
  const had = document.activeElement === b;
  const nb = tmp.firstChild; b.replaceWith(nb);
  if (had) nb.focus({ preventScroll: true });  // näppäimistöllä pelattaessa kohdistus pysyy kortissa (QoL 18.12.)
  if (nb.classList.contains("up")) p2Fit(nb);
  p2PairsHead();
}
function p2PairsWin() {
  const T = p2t(), PT = pt(), g = p2;
  g.end = Date.now(); clearInterval(g.tick); p2PairsHead();
  const bk = p2BestKey(g.mode, g.n), best = peliStore.get("satni-p2-pairs", {}), prev = best[bk], ms = g.end - g.start;
  const isNew = !prev || g.moves < prev.m || (g.moves === prev.m && ms < prev.t);
  if (isNew) { best[bk] = { m: g.moves, t: ms }; peliStore.set("satni-p2-pairs", best); }
  peliStore.set("satni-peli-games", (peliStore.get("satni-peli-games", 0) || 0) + 1);
  const pok = pokMemory(g.mode, g.sami, g.moves, g.n), cup = pok.got[pok.got.length - 1];
  const pairs = [...new Set(g.cards.map((c) => c.k))].map((k) => { const s = g.cards.find((c) => c.k === k && c.s), m = g.cards.find((c) => c.k === k && !c.s); return `<li><b lang="${g.sami === "smn" ? "smn" : "se"}">${esc(s.t)}</b><span>${esc(m.t)}</span></li>`; }).join("");
  const box = document.createElement("div");
  box.className = "p2-win";
  box.innerHTML = `<h3>${esc(T.pairsDone)}</h3><p class="p2-res">${esc(T.pairsResult(g.moves, p2Time(ms)))}${isNew ? ` · <b>${esc(T.newBest)}</b>` : prev ? ` · ${esc(T.bestMoves(prev.m))}` : ""}</p>` + (cup ? `<p class="pok-new">${esc(pokT().name[cup])}! <span aria-hidden="true">🎉</span></p>` : "") + pok.html +
    `<div class="peli-actions"><button type="button" class="peli-primary" data-p2act="again">${esc(T.again)}</button><button type="button" class="peli-secondary" data-p2act="other">${esc(T.other)}</button></div>` +
    `<ul class="p2-list">${pairs}</ul>`;
  $("peli-body").querySelector(".p2-pairs").append(box);
  box.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

// ============ Árvádus ============
// Pohjoissaame (arvadus.json) ja inarinsaame (arvit-smn.json, käyttäjä 06.12.): omat sanat, arvaukset ja putki
let arvData = null, arvSami = "sme";
const arvCache = {};
async function arvLoad(sami = arvSami) {
  if (!arvCache[sami]) {
    const d = await (await fetch(sami === "smn" ? "arvit-smn.json" : "arvadus.json")).json();
    arvCache[sami] = { start: d.start, words: d.words, guesses: new Set(d.guesses.split(" ")) };
  }
  arvSami = sami; arvData = arvCache[sami];
  return arvData;
}
// Päivä paikallisen kalenterin mukaan (sama sana kaikille samana päivänä, ilman verkkoa)
const arvDay = () => { const d = new Date(), s = new Date(2026, 11, 1); return Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - s) / 86400000); };
const arvWord = (day = arvDay()) => arvData.words[((day % arvData.words.length) + arvData.words.length) % arvData.words.length];
// Keskiyön yli auki ollut arvoitus kuuluu aloituspäiväänsä: sana ja päivämäärä tallennetusta päivästä (B170-359)
const arvPvm = (st) => new Date(2026, 11, 1 + (Number.isInteger(st?.day) ? st.day : arvDay()));
const arvKey = (sami = arvSami) => (sami === "smn" ? "satni-arvadus-smn" : "satni-arvadus");
const arvState = (sami = arvSami) => peliStore.get(arvKey(sami), null);
// Voimassa oleva putki: eilen väliin jäänyt päivä katkaisee sen heti, ei vasta kun Árvit avataan (B170-271)
const arvPutki = (st) => (st && st.streak > 0 && st.lastWin != null && st.lastWin >= arvDay() - 1 ? st.streak : 0);
// Päivän tilanne Pelit-sivulle ja aloitussivulle samoin sanoin, ilman pelin sanoja: ruutujen värit, tila ja putki
// Kieli aloitussivulta: pelien tietoja ei ole vielä ladattu, joten p2Sami() olisi aina pohjoissaame
const arvKieli = () => (settings.gameSmn && peliStore.get("satni-peli-sami", "sme") === "smn" && (!peli || peli.smn) ? "smn" : "sme");
function arvTila(sami = arvKieli()) {
  const T = p2t(), st0 = arvState(sami), st = st0 && typeof st0 === "object" ? st0 : null, nyt = st && st.day === arvDay(), n = nyt && Array.isArray(st.guesses) ? st.guesses.length : 0;
  const tila = nyt && st.done ? (st.won ? "ratkaistu" : "yritetty") : n ? "kesken" : "uusi";
  return { tila, putki: arvPutki(st), cls: { ratkaistu: "ggggg", yritetty: "xxxxx" }[tila] || "gygxg", teksti: { ratkaistu: T.solved, yritetty: T.tried, kesken: T.kesken(n), uusi: "" }[tila] };
}
const arvRuudut = (cls) => `<span class="arv-lts" aria-hidden="true">${[..."ÁRVIT"].map((c, i) => `<span class="arv-lt ${cls[i]}">${c}</span>`).join("")}</span>`;
// Aloitussivulta suoraan päivän arvoitukseen; Takaisin palaa aloitussivulle (peliFromList)
async function arvAvaa() {
  const sami = arvKieli(), body = $("peli-body"), nyt = () => peliFromList === "arvit" && !$("peli-view").hidden;
  peliAlkuun();
  peliFromList = "arvit";
  p2Stop();
  body.textContent = ""; peliHead(p2t().word, true); $("peli-meta-head").textContent = "";
  try { await arvLoad(sami); } catch (e) {
    if (!nyt()) return;
    body.innerHTML = `<p class="peli-err">${esc(t("gamesLoadFailed"))}</p><button type="button" class="chip-btn primary peli-retry">${esc(t("loadRetryBtn"))}</button>`;
    body.querySelector(".peli-retry").onclick = () => arvAvaa();
    return;
  }
  if (!nyt()) return;
  await arvOpen(sami);
  // Kuuntele-painike tulee tuloksiin, kun pelien äänitiedot ovat latautuneet
  loadPeli().then(() => { if (nyt() && p2?.kind === "word" && arvState()?.done && !body.querySelector(".peli-sheet")) arvRender(); }).catch(() => {});
}
const arvLetters = (s) => [...String(s).normalize("NFC").toLowerCase()];
// Wordle-arvio: ensin oikeat paikat, sitten muut kirjaimet niin monta kertaa kuin niitä sanassa on jäljellä
function arvScore(guess, word) {
  const g = arvLetters(guess), w = arvLetters(word), res = Array(5).fill("x"), left = {};
  w.forEach((c, i) => { if (g[i] === c) res[i] = "g"; else left[c] = (left[c] || 0) + 1; });
  g.forEach((c, i) => { if (res[i] !== "g" && left[c]) { res[i] = "y"; left[c]--; } });
  return res;
}
async function arvOpen(sami = p2Sami()) {
  p2Stop();
  await arvLoad(sami);
  const day = arvDay();
  let st = arvState();
  if (!st || st.day !== day) {
    const prev = st || {}, keep = { played: prev.played || 0, wins: prev.wins || 0, streak: prev.streak || 0, bestStreak: prev.bestStreak || 0, lastWin: prev.lastWin ?? null };
    // Putki katkeaa, jos eilistä ei ratkaistu
    if (keep.lastWin !== null && keep.lastWin < day - 1) keep.streak = 0;
    st = { day, guesses: [], done: false, won: false, ...keep };
    peliStore.set(arvKey(), st);
  }
  p2 = { kind: "word", msg: "" };
  arvRender();
}
// Arvaus ruudunlukijalle: sana ja jokaisen kirjaimen tila (B170-323: ennen vain sana)
const arvLue = (g, word) => { const sc = arvScore(g, word), S = p2t().arvTila; return `${g}: ${arvLetters(g).map((c, i) => `${c} ${S[sc[i]]}`).join("; ")}`; };
function arvRender() {
  const T = p2t(), st = arvState(), word = arvWord(st?.day).w;
  peliHead(T.word, true);
  // Englanniksi "11 Dec" (QoL2 11.12.: "11/12" luettiin marraskuuksi)
  const date = arvPvm(st).toLocaleDateString(sanastoLang() === "nb" ? "nb" : sanastoLang() === "en" ? "en-GB" : "fi", sanastoLang() === "en" ? { day: "numeric", month: "short" } : { day: "numeric", month: "numeric" });
  requestAnimationFrame(() => typeof peliTitleFit === "function" && peliTitleFit());
  $("peli-meta-head").innerHTML = `<button type="button" class="chip-btn arv-qm" data-p2act="help" aria-haspopup="dialog" aria-label="${esc(T.help)}" title="${esc(T.help)}">?</button>`;
  const rows = [];
  for (let r = 0; r < 6; r++) {
    const g = st.guesses[r];
    const sc = g ? arvScore(g, word) : null, ls = g ? arvLetters(g) : [];
    rows.push(`<div class="arv-row"${g ? ` role="img" aria-label="${esc(arvLue(g, word))}"` : ` aria-hidden="true"`}>` + [0, 1, 2, 3, 4].map((i) => `<span class="arv-c${sc ? " " + sc[i] : ""}">${g ? esc(ls[i]) : ""}</span>`).join("") + `</div>`);
  }
  // Saamen kirjaimet kentän alla, jos ohjeen kytkin on päällä (käyttäjä 06.12.: ? otsikkoriville, ohje ponnahdusikkunaan)
  const keysOn = peliStore.get("satni-arv-keys", false), keys = PELI_SAMI[arvSami].keys;
  // Kirjainten tila arvauksista (QoL 11.12.): g oikealla paikalla > y sanassa > x ei sanassa; näkyy käytettyinä
  // kirjaimina ruudukon alla ja saamen kirjainnäppäinten väreinä
  const kst = {}, rank = { g: 3, y: 2, x: 1 };
  for (const g of st.guesses) { const sc = arvScore(g, word); arvLetters(g).forEach((c, i) => { if ((rank[sc[i]] || 0) > (rank[kst[c]] || 0)) kst[c] = sc[i]; }); }
  const used = Object.keys(kst).sort((a, b) => a.localeCompare(b, "se"));
  const usedHtml = !st.done && used.length ? `<div class="arv-used" aria-hidden="true">${used.map((c) => `<span class="arv-u ${kst[c]}">${esc(c)}</span>`).join("")}</div>` : "";
  const end = st.done ? arvEndHtml(st) : "";
  $("peli-body").innerHTML = `<div class="peli-play arv" style="--tc: var(--flag-green); --tb: var(--btn-green)">` +
    `<div class="peli-stage compact arv-stage"><div class="peli-meta">${p2Pill(`${PELI_FLAME}<b>${st.streak}</b>`, "streak")}${p2Pill(esc(date))}</div><div class="arv-grid" role="group" aria-label="${esc(T.word)}">${rows.join("")}</div>` +
    `<p class="arv-msg" aria-live="polite">${esc(p2?.msg || "")}</p>${usedHtml}</div>` +
    (st.done ? end : `<form class="pw-form arv-form" autocomplete="off"><input class="pw-in arv-in" type="text" lang="${arvSami === "smn" ? "smn" : "se"}" maxlength="5" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="${esc(T.guessLabel)}">` +
      `<button type="submit" class="peli-primary pw-check">${esc(T.guess)}</button></form>` +
      (keysOn ? `<div class="pw-letters arv-keys" role="group" style="--keys:${keys.length}">${keys.map((k) => `<button type="button" class="pw-key arv-key${kst[k] ? " " + kst[k] : ""}" data-arvkey="${k}"${kst[k] ? ` aria-label="${esc(`${k}, ${T.arvTila[kst[k]]}`)}"` : ""} lang="${arvSami === "smn" ? "smn" : "se"}">${k}</button>`).join("")}</div>` : "")) + `</div>`;
  // Laskurit ruudukon vieressä; jos tila ei riitä (kapea puhelin, iso teksti), rivinä ruudukon yllä
  const meta = $("peli-body").querySelector(".arv-stage .peli-meta"), row1 = $("peli-body").querySelector(".arv-row");
  if (meta && row1 && meta.getBoundingClientRect().right > row1.getBoundingClientRect().left - 4) meta.classList.add("arv-top");
  if (!st.done) {
    const inp = $("peli-body").querySelector(".arv-in");
    inp.addEventListener("input", () => { const v = arvLetters(inp.value).slice(0, 5).join(""); if (v !== inp.value) inp.value = v; if (p2) p2.msg = ""; const m = $("peli-body").querySelector(".arv-msg"); if (m) m.textContent = ""; });
    inp.focus({ preventScroll: true });
  }
}
function arvEndHtml(st) {
  const T = p2t(), w = arvWord(st.day), lang = sanastoLang(), mean = w[lang] || (w.fi + (lang === "fi" ? "" : " " + T.wInFinnish));  // puuttuva käännös: suomeksi ja merkintä (testi 06.12.)
  const audio = arvSami === "sme" && typeof canOpus !== "undefined" && canOpus && peliHasAudio(w.w);
  return `<div class="p2-win arv-end"><h3>${esc(st.won ? T.wWon(st.guesses.length) : T.wLost)}</h3>` +
    // Jaa vain voitetusta pelistä (käyttäjä 07.12.)
    (st.won ? `<button type="button" class="peli-primary arv-share" data-p2act="share">↗ ${esc(T.share)}</button>` : "") +
    `<p class="arv-word"><b lang="${arvSami === "smn" ? "smn" : "se"}">${esc(w.w)}</b> · ${w[lang] || lang === "fi" ? esc(mean) : `<span lang="fi">${esc(w.fi)}</span> ${esc(T.wInFinnish)}`}</p>` +
    `<div class="peli-actions">${audio ? `<button type="button" class="peli-secondary" data-p2act="listen">🔊 ${esc(T.wListen)}</button>` : ""}${arvSami === "sme" ? `<button type="button" class="peli-secondary" data-p2act="card">${esc(T.wOpen)}</button>` : ""}</div>` +
    `<p class="p2-res">${esc(T.wStats(st.played, st.wins, st.streak, st.bestStreak))}</p>${st.day === arvDay() ? `<p class="p2-res">${esc(T.wTomorrow)}</p>` : ""}</div>`;
}
function arvSubmit() {
  const T = p2t(), st = arvState(), inp = $("peli-body").querySelector(".arv-in");
  // Pysäytetyn pelin (p2Stop: hidePeli, valikko) näkyviin jäänyt lomake: ei arvausta (monkey 24.12.: p2.msg null)
  if (!p2 || !st || st.done || !inp) return;
  const g = arvLetters(inp.value.trim()).join("");
  const say = (m) => { p2.msg = m; const x = $("peli-body").querySelector(".arv-msg"); if (x) x.textContent = m; inp.focus({ preventScroll: true }); };
  if (arvLetters(g).length !== 5) return say(T.wTooShort);
  if (!arvData.guesses.has(g)) return say(T.wUnknown);
  if (st.guesses.includes(g)) return say(T.wSame);
  st.guesses.push(g);
  const word = arvWord(st.day).w, won = g === word;
  if (won || st.guesses.length >= 6) {
    st.done = true; st.won = won; st.played++;
    if (won) { st.wins++; st.streak = st.lastWin === st.day - 1 ? st.streak + 1 : 1; st.lastWin = st.day; st.bestStreak = Math.max(st.bestStreak, st.streak); }
    else st.streak = 0;
  }
  peliStore.set(arvKey(), st);
  p2.msg = "";
  arvRender();
  if (typeof peliSrSay === "function") peliSrSay(st.done ? `${won ? T.wWon(st.guesses.length) : T.wLost} ${arvLue(g, word)}` : arvLue(g, word));
  if (st.done && st.won && arvSami === "sme") p2Say(word);
}

// Tuloksen jakaminen kuvana (käyttäjä 06.12.): logo, päivä, n/6, värit ilman kirjaimia (sana ei paljastu), putki,
// paras ja voitot sekä sovelluksen osoite. Ei nimeä eikä muuta henkilötietoa. Android: SatniApp.shareImage (jakovalikko);
// selain: Web Share -tiedosto, muuten tulos tekstinä leikepöydälle.
const ARV_COL = { g: "#3b8a2a", y: "#c98410", x: "#6b6a66" };
const ARV_URL = "satni.somby.fi";  // uusi osoite 1.5.0:sta (käyttäjä 13.12.)  // kotisivu (sovellus ja lataukset); ennen /app/, joka oli 404 (loppukatselmus 07.12.)
function arvShareText(st) {
  const word = arvWord(st.day).w, d = arvPvm(st), date = d.toLocaleDateString(sanastoLang() === "nb" ? "nb" : sanastoLang() === "en" ? "en-GB" : "fi", { day: "numeric", month: "numeric", year: "numeric" });
  const grid = st.guesses.map((g) => arvScore(g, word).map((c) => ({ g: "🟩", y: "🟨", x: "⬛" })[c]).join("")).join("\n");
  return `Árvit ${arvSami === "smn" ? "(anarâškielâ) " : ""}${date} ${st.won ? st.guesses.length : "X"}/6\n${grid}\n${ARV_URL}`;
}
// Virallinen Google Play -merkki jakokuvaan (käyttäjä 08.12.; Googlen badge-sivulta, muuttamattomana, kielen mukaan fi/no/en)
let playBadgeImg = {};
function playBadge() {
  const l = sanastoLang() === "nb" ? "no" : sanastoLang() === "en" ? "en" : "fi";
  if (!playBadgeImg[l]) playBadgeImg[l] = new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `icons/play/${l}.png`; });
  return playBadgeImg[l];
}
function drawPlayBadge(x, W, y, w, img) { if (img) x.drawImage(img, W / 2 - w / 2, y, w, w * img.height / img.width); }
function arvShareCanvas(st, badge = null) {
  const T = p2t(), word = arvWord(st.day).w, W = 1080, H = 1440, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d"), font = getComputedStyle(document.body).fontFamily || "sans-serif";
  const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
  const g = x.createLinearGradient(0, 0, W * 0.6, H); g.addColorStop(0, "#173024"); g.addColorStop(1, "#0f1a22");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.textAlign = "center"; x.textBaseline = "middle";
  // logo: Á R V I T ruutuina
  [..."ÁRVIT"].forEach((ch, i) => { const s = 120, X = W / 2 - (5 * s + 4 * 16) / 2 + i * (s + 16), Y = 90;
    x.fillStyle = ARV_COL["gygxg"[i]]; rr(X, Y, s, s, 18); x.fill(); x.fillStyle = "#fff"; x.font = `800 70px ${font}`; x.fillText(ch, X + s / 2, Y + s / 2 + 4); });
  const d = arvPvm(st), loc = sanastoLang() === "nb" ? "nb" : sanastoLang() === "en" ? "en-GB" : "fi";
  x.fillStyle = "#9fb3c8"; x.font = `500 40px ${font}`;
  x.fillText(`${PELI_SAMI[arvSami].name} · ${d.toLocaleDateString(loc, { day: "numeric", month: "numeric", year: "numeric" })}`, W / 2, 290);
  x.fillStyle = "#e8edf5"; x.font = `800 120px ${font}`; x.fillText(`${st.won ? st.guesses.length : "X"}/6`, W / 2, 410);
  // värit ilman kirjaimia
  const cs = 72, gap = 10, gx = W / 2 - (5 * cs + 4 * gap) / 2, gy = 490;
  for (let r = 0; r < 6; r++) {
    const sc = st.guesses[r] ? arvScore(st.guesses[r], word) : null;
    for (let i = 0; i < 5; i++) {
      rr(gx + i * (cs + gap), gy + r * (cs + gap), cs, cs, 14);
      if (sc) { x.fillStyle = ARV_COL[sc[i]]; x.fill(); } else { x.strokeStyle = "rgba(159,179,200,.28)"; x.lineWidth = 4; x.stroke(); }
    }
  }
  // putki, paras, voitot
  const yS = gy + 6 * (cs + gap) + 40, box = 250, bg = 30, bx = W / 2 - (3 * box + 2 * bg) / 2;
  [[`🔥 ${st.streak}`, T.shStreak], [String(st.bestStreak), T.shBest], [`${st.wins}/${st.played}`, T.shWins]].forEach(([v, l], i) => {
    x.fillStyle = "rgba(15,21,32,.85)"; rr(bx + i * (box + bg), yS, box, 150, 24); x.fill();
    x.fillStyle = "#e8edf5"; x.font = `800 56px ${font}`; x.fillText(v, bx + i * (box + bg) + box / 2, yS + 58);
    x.fillStyle = "#9fb3c8"; x.font = `500 32px ${font}`; x.fillText(l, bx + i * (box + bg) + box / 2, yS + 114); });
  drawPlayBadge(x, W, yS + 170, 280, badge);
  x.fillStyle = "#2d3748"; x.fillRect(120, H - 118, W - 240, 2);
  x.fillStyle = "#9fb3c8"; x.font = `500 36px ${font}`; x.fillText(`Sátni FST · ${ARV_URL}`, W / 2, H - 64);
  return c;
}
async function arvShare(btn) {
  const T = p2t(), st = arvState();
  if (!st || !st.done || !st.won) return;
  if (btn) { if (btn.dataset.busy) return; btn.dataset.busy = "1"; setTimeout(() => delete btn.dataset.busy, 1500); }
  const text = arvShareText(st), c = arvShareCanvas(st, await playBadge());
  try {
    if (window.SatniApp?.shareImage) {
      // Vain PNG (toDataURL palauttaa muuten "data:,"); Android tarkistaa vielä koon, tunnisteen ja mitat (07.12.)
      const url = c.toDataURL("image/png");
      if (url.startsWith("data:image/png;base64,") && window.SatniApp.shareImage(url.slice(22), text)) return;
      throw new Error("native");
    }
    const blob = canvasPng(c);
    const file = blob && new File([blob], "arvit.png", { type: "image/png" });
    if (file && navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text }); return; }
    await copyText(text);  // työpöytä: leikepöytä sovelluksen kautta (navigator.clipboard ei valmistu Qt:ssa, 18.12.)
    toast(T.copied);
  } catch (e) {
    if (e && e.name === "AbortError") return;  // käyttäjä sulki jakovalikon
    try { await copyText(text); toast(T.copied); } catch (e2) { toast(T.shareFail); }
  }
}
window.arvShareCanvas = arvShareCanvas; window.arvShareText = arvShareText;

// Ohje ponnahdusikkunana: säännöt ja kytkin saamen kirjaimille (muistetaan)
function arvHelp() {
  const T = p2t();
  arvHelpClose();
  const sh = document.createElement("div");
  sh.className = "peli-sheet arv-sheet";
  sh.innerHTML = `<div class="peli-sheet-in" role="dialog" aria-modal="true" aria-label="${esc(T.help)}" style="--tc: var(--flag-green)"><h3>${esc(T.word)}</h3>` +
    `<ul class="arv-rules">${T.helpText.map((x, i) => `<li${i >= 1 && i <= 3 ? ` class="arv-k ${"gyx"[i - 1]}"` : ""}>${esc(x)}</li>`).join("")}</ul>` +
    `<label class="switch-row arv-sw"><span class="switch-text"><span>${esc(T.keysSwitch)}</span><small>á č đ ŋ š ŧ ž</small></span>` +
    `<input type="checkbox" class="rasti" id="arv-keys-sw"${peliStore.get("satni-arv-keys", false) ? " checked" : ""}></label>` +
    `<div class="peli-actions"><button type="button" class="peli-primary" data-p2act="helpclose">${esc(T.close)}</button></div></div>`;
  $("peli-body").append(sh);
  sh.addEventListener("click", (e) => { if (e.target === sh) arvHelpClose(); });
  sh.querySelector("#arv-keys-sw").addEventListener("change", (e) => { peliStore.set("satni-arv-keys", e.target.checked); });
  sh.querySelector("[data-p2act=helpclose]").focus({ preventScroll: true });
}
function arvHelpClose() {
  const sh = $("peli-body").querySelector(".arv-sheet");
  if (!sh) return false;
  sh.remove();
  if (p2 && p2.kind === "word") { const v = $("peli-body").querySelector(".arv-in")?.value || ""; arvRender(); const i = $("peli-body").querySelector(".arv-in"); if (i) i.value = v; }
  return true;
}
window.arvHelpClose = arvHelpClose;

// --- Tapahtumat ---

// Jaa peli -opas (käyttäjä 10.12.): opettaja tekee linkin pelaamatta ensin. Pelitapa -> muoto -> aihe -> linkki/QR.
// Linkki #/peli/<aihe>~<c|w|l|m>[~t|~d][~zN]~<s|i> (omat.js: omRoute, minipeli.js: peliOpenShared)
const PGW_TEXTS = {
  fi: { btn: "Jaa peli oppilaille", title: "Jaa peli", step: (i, n) => `Vaihe ${i}/${n}`, lang: "Kieli", style: "Pelitapa", topic: "Aihe", ready: "Valmis jaettavaksi",
    share: "Jaa linkki tai QR-koodi", tryIt: "Kokeile itse", back: "Takaisin", hint: "Linkki avaa pelin suoraan näillä valinnoilla.", none: "Tälle valinnalle ei ole aiheita." },
  nb: { btn: "Del et spill med elever", title: "Del et spill", step: (i, n) => `Steg ${i}/${n}`, lang: "Språk", style: "Spillmåte", topic: "Emne", ready: "Klar til deling",
    share: "Del lenke eller QR-kode", tryIt: "Prøv selv", back: "Tilbake", hint: "Lenken åpner spillet direkte med disse valgene.", none: "Ingen emner for dette valget." },
  en: { btn: "Share a game with learners", title: "Share a game", step: (i, n) => `Step ${i} of ${n}`, lang: "Language", style: "How to play", topic: "Topic", ready: "Ready to share",
    share: "Share link or QR code", tryIt: "Try it yourself", back: "Back", hint: "The link opens the game directly with these choices.", none: "No topics for this choice." },
};
const pgwT = () => PGW_TEXTS[sanastoLang()] || PGW_TEXTS.fi;
let pgw = null;
const PGW_SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
// Linkin valinnat (myös pelin ⚙:n Jaa-painike)
function pgwOpt(st) {
  const o = [{ choose: "c", write: "w", listen: "l", memory: "m" }[st.style]];
  if (st.v === "timed") o.push("t"); else if (st.v === "dict") o.push("d");
  if (st.style === "memory") o.push("z" + st.size);
  o.push(st.sami === "smn" ? "i" : "s");
  return o;
}
// Aiheet valinnoilla laskettuina (pelin muuttujat hetkeksi oppaan valintoihin)
function pgwModes(st) {
  if (st.style === "memory") return p2PairModes(st.sami).filter((m) => p2FitSize(p2PairPool(m.id, st.sami).length, st.size) > 0);
  const keep = [peliWrite, peliListen, peliDict, peliTimed];
  peliWrite = st.style === "write"; peliListen = st.style === "listen"; peliDict = st.v === "dict"; peliTimed = st.v === "timed";
  try { return peliModesFor(st.sami).filter((m) => m.group === "kg" || peliPool(m.id, st.sami, peliAudioOnly(st.sami)).length >= 4); }
  finally { [peliWrite, peliListen, peliDict, peliTimed] = keep; }
}
function pgwOpen() {
  pm3GuideClose(); if (pm3SetOpen) pm3SetShow(false);
  pgw = { step: 1, sami: p2Sami(), style: null, v: null, size: p2Size(), mode: null };
  pgwRender();
}
function pgwClose() {
  const sh = $("peli-body").querySelector(".pgw");
  pgw = null;
  if (!sh) return false;
  sh.remove(); $("peli-share-btn")?.focus({ preventScroll: true });
  return true;
}
window.pgwClose = pgwClose; window.pgwOpen = pgwOpen;
function pgwRender() {
  const W = pgwT(), P = p2t(), T = pt(), st = pgw, L = PELI_SAMI[st.sami], lang = st.sami === "smn" ? "smn" : "se";
  const btn = (act, val, big, small, on, extra = "") => `<button type="button" class="pgw-opt${on ? " on" : ""}" data-pgw="${act}" data-pgv="${esc(String(val))}"${extra}><b${big.lang ? ` lang="${big.lang}"` : ""}>${esc(big.t)}</b>${small ? `<small>${esc(small)}</small>` : ""}</button>`;
  let body = "", title = "";
  if (st.step === 1) {
    title = W.style;
    if (peliSamiEnabled()) body += `<div class="pgw-lang" role="radiogroup" aria-label="${esc(W.lang)}">${["sme", "smn"].map((k) => `<button type="button" role="radio" class="pgw-chip" data-pgw="sami" data-pgv="${k}" aria-checked="${k === st.sami}" lang="${k === "smn" ? "smn" : "se"}">${esc(kieliHy(PELI_SAMI[k].name))}</button>`).join("")}</div>`;
    body += btn("style", "choose", { t: L.choose, lang }, T.choose, st.style === "choose") + btn("style", "write", { t: L.write, lang }, T.write, st.style === "write") +
      (L.listen ? btn("style", "listen", { t: L.listen, lang }, T.listen, st.style === "listen") : "") + btn("style", "memory", { t: P.memory }, P.memorySub, st.style === "memory");
  } else if (st.step === 2) {
    title = st.style === "memory" ? P.size : P.vLabel;
    if (st.style === "memory") body = P2_SIZES.map((n, i) => btn("v", n, { t: P.sizes[i] }, P.sizeSub(n), st.size === n)).join("");
    else if (st.style === "write") body = btn("v", "meaning", { t: P.vMeaning }, P.vMeaningSub, st.v === "meaning") + (st.sami === "sme" ? btn("v", "dict", { t: P.vDict }, P.vDictSub, st.v === "dict") : "") + btn("v", "timed", { t: P.vTimed }, P.vTimedSub, st.v === "timed");
    else body = btn("v", "normal", { t: P.vNormal }, "", st.v === "normal") + btn("v", "timed", { t: P.vTimed }, P.vTimedSub, st.v === "timed");
  } else if (st.step === 3) {
    title = W.topic;
    const ms = pgwModes(st);
    body = ms.length ? `<div class="pgw-topics">${ms.map((m) => `<button type="button" class="pgw-topic" data-pgw="mode" data-pgv="${m.id}" style="--tc: var(--flag-${m.color}); --tb: var(--btn-${m.color})">${peliIco(m.id)}<span>${esc(tavut(T.modes[m.id][0]))}</span></button>`).join("")}</div>` : `<p class="muted">${esc(W.none)}</p>`;
  } else {
    title = W.ready;
    const styleName = { choose: L.choose, write: L.write, listen: L.listen, memory: P.memory }[st.style];
    const vName = st.style === "memory" ? P.sizes[P2_SIZES.indexOf(st.size)] : { normal: P.vNormal, timed: P.vTimed, meaning: P.vMeaning, dict: P.vDict }[st.v];
    body = `<div class="pgw-sum">${peliIco(st.mode)}<div><b>${esc(T.modes[st.mode][0])}</b><small><span lang="${st.style === "memory" ? "se" : lang}">${esc(styleName)}</span> · ${esc(vName)}${peliSamiEnabled() ? " · " + esc(L.name) : ""}</small></div></div>` +
      `<p class="pgw-hint">${esc(W.hint)}</p><button type="button" class="peli-primary pgw-go" data-pgw="share">${esc(W.share)}</button><button type="button" class="peli-secondary pgw-go" data-pgw="try">${esc(W.tryIt)}</button>`;
  }
  let sh = $("peli-body").querySelector(".pgw");
  if (!sh) { sh = document.createElement("div"); sh.className = "peli-sheet pgw"; $("peli-body").append(sh); sh.addEventListener("click", pgwClick); }
  sh.innerHTML = `<div class="peli-sheet-in" role="dialog" aria-modal="true" aria-label="${esc(W.title)}" style="--tc: var(--flag-blue)">` +
    `<div class="pgw-head"><small>${esc(W.title)} · ${esc(W.step(st.step, 4))}</small><h3>${esc(title)}</h3></div><div class="pgw-body">${body}</div>` +
    `<div class="peli-actions">${st.step > 1 ? `<button type="button" class="peli-secondary" data-pgw="back">${esc(W.back)}</button>` : ""}<button type="button" class="peli-secondary" data-pgw="close">${esc(P.close || T.close || "×")}</button></div></div>`;
  (sh.querySelector(".pgw-opt.on, .pgw-opt, .pgw-topic, .pgw-go") || sh.querySelector("[data-pgw=close]"))?.focus({ preventScroll: true });
}
function pgwClick(e) {
  e.stopPropagation();
  if (e.target === e.currentTarget) return pgwClose();
  const b = e.target.closest("[data-pgw]");
  if (!b || !pgw) return;
  const a = b.dataset.pgw, v = b.dataset.pgv, st = pgw;
  if (a === "close") return pgwClose();
  if (a === "back") { st.step--; return pgwRender(); }
  if (a === "sami") { st.sami = v; if (v === "smn" && st.style === "listen") st.style = null; return pgwRender(); }
  if (a === "style") { st.style = v; st.v = v === "write" ? "meaning" : v === "memory" ? null : "normal"; st.step = 2; return pgwRender(); }
  if (a === "v") { if (st.style === "memory") st.size = +v; else st.v = v; st.step = 3; return pgwRender(); }
  if (a === "mode") { st.mode = v; st.step = 4; return pgwRender(); }
  const id = [st.mode, ...pgwOpt(st)].join("~");
  if (a === "share") return omShareBuiltin("peli", id, pt().modes[st.mode][0], omT("shareGame"));
  // Kokeile itse pelien sisältä: Takaisin palaa pelivalikkoon eikä sulje Pelejä (puhelintesti 14.12.)
  if (a === "try") { const opt = pgwOpt(st), mode = st.mode; pgwClose(); peliOpenShared(mode, opt); peliFromList = false; return; }
}
function bindPeli2() {
  if (!$("peli-body")) return;
  $("peli-body").addEventListener("pointerdown", (e) => { if (e.target.closest(".arv-key")) e.preventDefault(); });
  // ?-painike on otsikkorivillä (peli-meta-head), ei peli-bodyssa
  $("peli-meta-head").addEventListener("click", (e) => { if (e.target.closest("[data-p2act=help]")) { e.stopPropagation(); arvHelp(); } });
  $("peli-guide-btn")?.addEventListener("click", () => pm3Guide());
  $("peli-share-btn")?.addEventListener("click", () => ($("peli-body").querySelector(".pgw") ? pgwClose() : pgwOpen()));
  $("peli-body").addEventListener("click", (e) => {
    if (e.target.classList.contains("peli-gset")) { e.stopPropagation(); return peliGameSet(false); }
    if (e.target.classList.contains("pm3-set")) { e.stopPropagation(); return pm3SetShow(false); }  // napautus arkin ulkopuolelle
    const gsw = e.target.closest("[data-gsw]");
    if (gsw) { e.stopPropagation(); return pm3SwitchToggle(gsw); }
    const vb = e.target.closest("[data-v]");
    if (vb) {
      e.stopPropagation();
      const v = vb.dataset.v;
      peliTimed = v === "timed"; if (v === "dict" || v === "meaning") peliDict = v === "dict";
      peliStore.set("satni-peli-timed", peliTimed); peliStore.set("satni-peli-dict", peliDict);
      renderPeliMenu(); return peliRowFocus("v", v);
    }
    const t = e.target.closest("[data-p2]");
    if (t) { e.stopPropagation(); return t.dataset.p2 === "pairs" ? p2PairsMenu() : arvOpen(p2Sami()); }
    const m = e.target.closest("[data-p2mode]");
    // Harmaa ruutu kertoo syyn (käyttäjä 18.12.: napautus ei tehnyt mitään)
    if (m) { e.stopPropagation(); return m.getAttribute("aria-disabled") === "true" ? (typeof toast === "function" && toast(p2t().tooFew(p2PairPool(m.dataset.p2mode).length))) : p2PairsStart(m.dataset.p2mode); }
    const z = e.target.closest("[data-p2size]");
    if (z) { e.stopPropagation(); peliStore.set("satni-p2-size", Number(z.dataset.p2size)); return p2 && p2.kind === "pairsMenu" ? p2PairsMenu() : (renderPeliMenu(), peliRowFocus("p2size", z.dataset.p2size)); }
    const c = e.target.closest("[data-p2card]");
    if (c) {
      e.stopPropagation();
      // Kääntöanimaation ajan (0,3 s) uusi napautus ohitetaan: ei korttien läpi rämpyttämistä (käyttäjä 06.12.)
      const now = performance.now();
      if (p2 && p2.flipAt && now - p2.flipAt < 280) return;
      if (p2) p2.flipAt = now;
      return p2PairsFlip(Number(c.dataset.p2card));
    }
    const k = e.target.closest("[data-arvkey]");
    if (k) {
      e.stopPropagation();
      const inp = $("peli-body").querySelector(".arv-in");
      if (inp && arvLetters(inp.value).length < 5) { inp.value += k.dataset.arvkey; inp.dispatchEvent(new Event("input")); inp.focus({ preventScroll: true }); }
      return;
    }
    const a = e.target.closest("[data-p2act]");
    if (!a) return;
    e.stopPropagation();
    const act = a.dataset.p2act;
    if (act === "again" && p2) return p2PairsStart(p2.mode);
    if (act === "other") { peliFromList = false; return renderPeliMenu(); }
    if (act === "help") return arvHelp();
    if (act === "helpclose") return arvHelpClose();
    if (act === "setclose") return pm3SetShow(false);
    if (act === "gsetclose") return peliGameSet(false);
    if (act === "gshare" && (p2?.kind === "pairs" || peliRun)) {
      const r = p2?.kind === "pairs" ? null : peliRun, mode = r ? r.mode : p2.mode, sami = r ? peliSamiOf(r) : p2.sami;
      const st = r ? { style: r.write ? "write" : r.listen ? "listen" : "choose", v: r.timed ? "timed" : r.dict ? "dict" : "", sami } : { style: "memory", size: p2.n, sami };
      peliGameSet(false);
      return omShareBuiltin("peli", [mode, ...pgwOpt(st)].join("~"), pt().modes[mode][0], omT("shareGame"));
    }
    if (act === "listen") return p2Say(arvWord(arvState()?.day).w, true);  // käyttäjän pyytämä ääni soi myös mykistettynä
    if (act === "share") return arvShare(e.target.closest("[data-p2act]"));
    if (act === "card") return peliKortille(arvWord(arvState()?.day).w, true);
  }, true);
  $("peli-body").addEventListener("submit", (e) => { if (e.target.closest(".arv-form")) { e.preventDefault(); e.stopPropagation(); arvSubmit(); } }, true);
}
// Kielen vaihto kesken: sama näkymä uudella kielellä (Parien kortit säilyvät)
function peli2Relang() { if (!p2) return; if (p2.kind === "pairs") p2PairsRender(); else if (p2.kind === "pairsMenu") p2PairsMenu(); else arvRender(); }
bindPeli2();
