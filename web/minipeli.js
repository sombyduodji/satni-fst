// Minipeli: sanapeli (data/minipeli.json, minipeli.py) pohjoissaameksi tai (asetuksista, kokeellinen) inarinsaameksi, kaksi tapaa: Vállje (valitse neljästä) ja Čále (kirjoita sana
// saameksi; vihjeet maksavat pisteitä, puuttuvat tarkkeet -1 p). Väärä vastaus päättää pelin; parhaat tulokset
// tallentuvat tila- ja tapakohtaisesti laitteelle. Kesken jäänyt peli jatkuu, kun näkymä avataan uudelleen ("Jatka vai uusi?").
// Yläpalkin painike (oletuksena näkyvissä) piilotetaan asetuksista.

let peli = null;        // { words, cats } ladattuna
let peliRun = null;     // käynnissä oleva peli: { mode, score, deck, pos, q }
let peliBusy = false;   // vastaus näkyy hetken ennen seuraavaa kysymystä
let peliLast = null;
// Sana tuloksista kortille vasta, kun pelin sulkeminen on poistanut historiamerkintänsä: muuten selain palasi heti kortilta aloitussivulle
function peliKortille(w, arv = false) {
  hidePeli();
  if (typeof search === "function") whenOverlayHistoryIdle(() => { search(w); peliCardReturn = location.hash; peliCardArv = arv; });
}
function peliKortiltaTakaisin() {
  peliCardReturn = null; $("peli-view").hidden = false; overlayOpened();
  if (peliCardArv) { peliCardArv = false; arvOpen(arvSami).catch(() => hidePeli()); }  // Árvitin tulos piirretään uudelleen (hidePeli tyhjensi sen)
}
let peliCardArv = false, peliCardReturn = null;  // tulosten sanasta avatun sanakortin osoite: Takaisin palaa tuloksiin
let peliShownAt = 0;    // kysymyksen piirtohetki: heti sen jälkeen tulleet napautukset (edellisen kysymyksen tuplanapautus) ohitetaan    // viimeisin kysymys { mode, q }: virheilmoitus myös pelin päätyttyä

const PELI_TEXTS = {
  fi: {
    statStreak: "paras tulos, kaikki pelitavat", statModes: "eri peliä kokeiltu", statGames: "pelikertaa yhteensä", record: "ennätys", rulesBtn: "Säännöt",
    unfinished: (n, w) => `kesken, ${w ? `${n} p` : `${n} oikein`}`, restart: (g) => `Aloita ${g} alusta`,
    title: "Pelit", pick: "Valitse peli", best: "Paras", none: "–", score: (n) => `${n} oikein`,
    lead: "Valitse oikea käännös neljästä. Yksi väärä vastaus päättää pelin.",
    kgAsk: "Mikä muoto?", kgAskWrite: "Kirjoita muoto", kgRetry: "Elämä meni, sama sana jatkuu – yritä uudelleen", kgAuto: "Seuraava kysymys tulee itsestään", kgHints: ["Vihje: ensimmäinen vaihe", "Vihje: seuraava vaihe", "Vihje: koko muoto"], kgForm: "Muoto:", kgYouWrote: (w) => `Kirjoitit ${w}`,
    modes: { kulkuneuvot: ["Kulkuneuvot", "21 sanaa"], rakennukset: ["Rakennukset", "25 sanaa"], kirjatjalehdet: ["Kirjat ja lehdet", "22 sanaa"], soittimet: ["Soittimet", "12 sanaa"], kansallispaiva: ["Kansallispäivä", "14 sanaa"], vuodenjuhlat: ["Vuoden juhlat", "14 sanaa"], perhejuhlat: ["Perhejuhlat", "18 sanaa"], christmas: ["Joulu", "99 sanaa"], reindeer: ["Porot ja poronhoito", "63 sanaa"], sapmi: ["Sápmi", "119 sanaa"], traditions: ["Duodji ja joiku", "49 sanaa"], landscape: ["Maisema", "24 sanaa"], school: ["Koulu", "53 sanaa"], verbs: ["Verbit", "109 sanaa"], body: ["Keho, vaatteet ja tunteet", "48 sanaa"], arki: ["Arki", "40 sanaa"], koti: ["Koti", "61 sanaa"], ruoka: ["Ruoka", "54 sanaa"], kgN: ["Taivutus: substantiivit", "Sijamuodot yksikössä ja monikossa"], kgV: ["Taivutus: verbit", "Preesens, preteriti ja kielto"], beginner: ["Aloittelija", "Yleisimmät sanat"], advanced: ["Edistynyt", "Kaikki sanat"],
      ordinals: ["Järjestysluvut", "1.–100."], time: ["Viikonpäivät, vuodenajat ja kuukaudet", "27 sanaa"],
      colours: ["Värit", "9 väriä"], questions: ["Kysymyssanat", "11 sanaa"], picAll: ["Kuvat: kaikki", "12 kuvaa", "Kaikki kuvat", "Kaikki"], pictures: ["Kuvat: eläimet", "12 kuvaa", "Eläimet"], picFood: ["Kuvat: ruoka", "12 kuvaa", "Ruoka"], picHome: ["Kuvat: koti", "12 kuvaa", "Koti"], picClothes: ["Kuvat: vaatteet", "12 kuvaa", "Vaatteet"], animals: ["Eläimet", "23 eläintä"], berries: ["Marjat, hedelmät ja kasvikset", "33 sanaa"], nearfar: ["Lähellä ja kaukana", "15 sanaa"],
      daytime: ["Vuorokausi", "25 sanaa"], beforeafter: ["Ennen ja jälkeen", "12 sanaa"], family: ["Perhe ja suku", "18 sanaa"], pronouns: ["Pronominit", "9 sanaa"], possessive: ["Omistusliitteet: eadnán", "33 sanaa"], tobe: ["Olla: leat", "18 sanaa"], greetings: ["Tervehdykset", "39 sanaa"],  weather: ["Sää ja lumi", "34 sanaa"], herethere: ["Täällä ja tuolla", "17 sanaa"],  smallwords: ["Sidesanat ja pikkusanat", "38 sanaa"],  plants: ["Puut ja kasvit", "27 sanaa"], fishing: ["Kalastus ja metsästys", "42 sanaa"],
      gapBoth: ["Puuttuva sana: leat", "180 lausetta", "Puuttuva sana: leat", "Puuttuva sana"], gapLeat: ["Puuttuva sana: vain leat", "90 lausetta", "Puuttuva sana: leat", "Puuttuva sana"], gapNeg: ["Puuttuva sana: vain in leat", "90 lausetta", "Puuttuva sana: leat", "Puuttuva sana"], gapPlace: ["Puuttuva sana: paikat", "60 lausetta", "Puuttuva sana: paikat", "Puuttuva sana"], gapPast: ["Puuttuva sana: leat, mennyt aika", "63 lausetta", "Puuttuva sana: leat, mennyt aika", "Puuttuva sana"], gapVerb: ["Puuttuva sana: verbit", "60 lausetta", "Puuttuva sana: verbit", "Puuttuva sana"],
      placesKnown: ["Tunnetut paikat", "Kylät, kaupungit, järvet ja tunturit", "", "Paikannimet"], placesMore: ["Lisää paikkoja", "Pienemmät kylät, järvet ja tunturit", "", "Paikannimet"],
      clock: ["Kellonajat", "Tasan ja puoli, sitten vartit ja viiden minuutin välein"] },
    gapAsk: "Mikä sana puuttuu?", gapSr: "puuttuva sana", gapLead: "Täydennä lause", gapBase: "Perusmuoto", placeCount: (n) => `${n} paikkaa`, gapCount: (n) => `${n} lausetta`,
    gapPick: { gapLeat: ["<span lang='se'>leat</span>", "olen, olet…"], gapNeg: ["<span lang='se'>in leat</span>", "en ole, et ole…"], gapBoth: ["Molemmat", "sekaisin"], gapPlace: ["Paikat", "missä, mihin, mistä"], gapPast: ["<span lang='se'>leat</span>: mennyt", "olin, olit…"], gapVerb: ["Verbit", "menen, en mene…"] },
    clockListen: "Kuuntele ja valitse kello", clockAsk: "Paljonko kello on?", clockAgain: "Kuuntele uudelleen", clockText: "Näytä teksti", seeList: "Katso sanasto",
    groups: { words: "Sanat", cats: "Aiheet" }, groupSub: { words: "Sanakirjan sanoja kahdella tasolla", cats: "Lyhyitä teemapelejä" },
    lives3: "3 elämää", lives1: "Yksi yritys", livesLabel: "Elämät tavallisessa pelissä", livesRule: "väärän vastauksen jälkeen kysymyksestä ei saa pistettä; kolmas väärä vastaus päättää pelin", livesLeft: (n) => n === 1 ? "1 elämä jäljellä" : `${n} elämää jäljellä`, played: "Pelin sanat", openCard: "Avaa sanakortti", listenTo: "Kuuntele",
    rules: [["4 vaihtoehtoa"], ["oikein", "+1"], ["väärä vastaus päättää pelin"]],
    rulesWrite: [["oikea sana", "+3"], ["vihje", "−1"], ["tarkkeet puuttuvat", "−1"], ["väärä sana päättää pelin"]],
    askPic: "Mikä tämä on saameksi?", askPics: "Valitse oikea kuva", pic: "Kuva", picCount: (n, all) => `${n} kuvaa${all ? " sekaisin" : ""}`, picN: (x) => `Kuva ${x}`, 
    askSme: "Mitä tämä on suomeksi?", askUi: (l) => `Mikä on ${l}`, inLang: { sme: "saameksi", smn: "inarinsaameksi" }, over: "Peli päättyi", correctWas: "Oikea vastaus:",
    again: "Pelaa uudelleen", menu: "Valitse toinen peli", home: "Etusivulle", top: "Parhaat tulokset",
    newBest: "Uusi ennätys!", youAnswered: "Vastasit:", resumeQ: "Jatketaanko keskeneräistä peliä?", resume: "Jatka", fresh: "Uusi peli",
    report: "Ilmoita virheestä", prevWords: "Edelliset sanat", streak: "Putki", srRight: "Oikein", srWrong: "Väärin", mute: "Mykistä pelin äänet", unmute: "Pelin äänet päälle",
    style: "Pelitapa", choose: "valitse", write: "kirjoita", listen: "kuuntele", askListen: "Mitä sana tarkoittaa?", askDict: "Kirjoita kuulemasi sana saameksi", timeUp: "Aika loppui!", timeLeft: "Aikaa jäljellä (s)", timedRule: "60 sekuntia: väärä vastaus −3 s eikä kysymyksestä saa pistettä, viisi oikein peräkkäin +2 s", replay: "Kuuntele uudelleen", noAudio: "Ääni ei toiminut. Kuuntele uudelleen tai valitse arvaamalla.", points: (n) => `${n} ${n === 1 ? "piste" : "pistettä"}`,
    leadWrite: "Kirjoita sana saameksi. Vihje maksaa pisteen, samoin puuttuvat tarkkeet ja vain osin sopiva sana. Väärä sana päättää pelin.",
    askWrite: (l) => `Kirjoita ${l}`, allWords: (n) => `Kaikki ${n} ${n === 1 ? "sana" : "sanaa"}`, count: (n) => `${n} ${n === 1 ? "sana" : "sanaa"}`, countQ: (n) => `${n} ${n === 1 ? "kysymys" : "kysymystä"}`, times: (n) => `${n} aikaa`, samiLang: "Pelien kieli", experimental: "kokeellinen", check: "Tarkista", inputLabel: "Vastauksesi saameksi", almost: "Melkein!", nearly: "Lähellä!", better: "Tähän sopii paremmin:",
    youWrote: "Kirjoitit:", letters: (n) => `${n} kirjainta`,
    hints: ["Vihje: kirjainten määrä", "Vihje: ensimmäinen kirjain", "Vihje: Biret sanoo sanan"], listenAgain: "Kuuntele uudelleen",
    keys: "Saamen kirjaimet", hideKeys: "Piilota saamen kirjaimet", showKeys: "Näytä saamen kirjaimet",
    kbdTip: "Saamen näppäimistöllä kirjoitat saamea kaikissa sovelluksissa. iPhonessa se on valmiina (Asetukset → Yleiset → Näppäimistö), Androidiin ilmainen Divvun Keyboards.",
    kbdLink: "Näin lisäät sen", close: "Sulje",
  },
  nb: {
    statStreak: "beste resultat, alle spillmåter", statModes: "ulike spill prøvd", statGames: "spill totalt", record: "rekord", rulesBtn: "Regler",
    unfinished: (n, w) => `uferdig, ${w ? `${n} p` : `${n} riktige`}`, restart: (g) => `Start ${g} på nytt`,
    title: "Spill", pick: "Velg spill", best: "Best", none: "–", score: (n) => `${n} riktige`,
    lead: "Velg riktig oversettelse av fire. Ett feil svar avslutter spillet.",
    kgAsk: "Hvilken form?", kgAskWrite: "Skriv formen", kgRetry: "Et liv gikk tapt, samme ord fortsetter – prøv igjen", kgAuto: "Neste spørsmål kommer av seg selv", kgHints: ["Hint: første steg", "Hint: neste steg", "Hint: hele formen"], kgForm: "Form:", kgYouWrote: (w) => `Du skrev ${w}`,
    modes: { kulkuneuvot: ["Kjøretøy", "21 ord"], rakennukset: ["Bygninger", "25 ord"], kirjatjalehdet: ["Bøker og blader", "22 ord"], soittimet: ["Musikkinstrumenter", "12 ord"], kansallispaiva: ["Nasjonaldagen", "14 ord"], vuodenjuhlat: ["Årets høytider", "14 ord"], perhejuhlat: ["Familiefester", "18 ord"], christmas: ["Jul", "99 ord"], reindeer: ["Rein og reindrift", "62 ord"], sapmi: ["Sápmi", "119 ord"], traditions: ["Duodji og joik", "49 ord"], landscape: ["Landskap", "24 ord"], school: ["Skole", "53 ord"], verbs: ["Verb", "109 ord"], body: ["Kropp, klær og følelser", "48 ord"], arki: ["Hverdag", "40 ord"], koti: ["Hjemme", "61 ord"], ruoka: ["Mat", "54 ord"], kgN: ["Bøying: substantiv", "Kasus i entall og flertall"], kgV: ["Bøying: verb", "Presens, preteritum og nektelse"], beginner: ["Nybegynner", "De vanligste ordene"], advanced: ["Viderekommen", "Alle ordene"],
      ordinals: ["Ordenstall", "1.–100."], time: ["Ukedager, årstider og måneder", "27 ord"],
      colours: ["Farger", "9 farger"], questions: ["Spørreord", "11 ord"], picAll: ["Bilder: alle", "12 bilder", "Alle bilder", "Alle"], pictures: ["Bilder: dyr", "12 bilder", "Dyr"], picFood: ["Bilder: mat", "12 bilder", "Mat"], picHome: ["Bilder: hjem", "12 bilder", "Hjem"], picClothes: ["Bilder: klær", "12 bilder", "Klær"], animals: ["Dyr", "23 dyr"], berries: ["Bær, frukt og grønnsaker", "33 ord"], nearfar: ["Nær og fjern", "15 ord"],
      daytime: ["Døgnet", "25 ord"], beforeafter: ["Før og etter", "12 ord"], family: ["Familie og slekt", "18 ord"], pronouns: ["Pronomen", "9 ord"], possessive: ["Eiendomssuffiks: eadnán", "33 ord"], tobe: ["Å være: leat", "18 ord"], greetings: ["Hilsener", "39 ord"],  weather: ["Vær og snø", "34 ord"], herethere: ["Her og der", "17 ord"],  smallwords: ["Bindeord og småord", "38 ord"],  plants: ["Trær og planter", "27 ord"], fishing: ["Fiske og jakt", "42 ord"],
      gapBoth: ["Ordet som mangler: leat", "180 setninger", "Ordet som mangler: leat", "Ordet som mangler"], gapLeat: ["Ordet som mangler: bare leat", "90 setninger", "Ordet som mangler: leat", "Ordet som mangler"], gapNeg: ["Ordet som mangler: bare in leat", "90 setninger", "Ordet som mangler: leat", "Ordet som mangler"], gapPlace: ["Ordet som mangler: steder", "60 setninger", "Ordet som mangler: steder", "Ordet som mangler"], gapPast: ["Ordet som mangler: leat, fortid", "63 setninger", "Ordet som mangler: leat, fortid", "Ordet som mangler"], gapVerb: ["Ordet som mangler: verb", "60 setninger", "Ordet som mangler: verb", "Ordet som mangler"],
      placesKnown: ["Kjente steder", "Bygder, byer, innsjøer og fjell", "", "Stedsnavn"], placesMore: ["Flere steder", "Mindre bygder, innsjøer og fjell", "", "Stedsnavn"],
      clock: ["Klokkeslett", "Hel og halv, så kvarter og hvert femte minutt"] },
    gapAsk: "Hvilket ord mangler?", gapSr: "ord som mangler", gapLead: "Fyll ut setningen", gapBase: "Grunnform", placeCount: (n) => `${n} steder`, gapCount: (n) => `${n} setninger`,
    gapPick: { gapLeat: ["<span lang='se'>leat</span>", "jeg er, du er…"], gapNeg: ["<span lang='se'>in leat</span>", "jeg er ikke, du er ikke…"], gapBoth: ["Begge", "blandet"], gapPlace: ["Steder", "på, til, fra"], gapPast: ["<span lang='se'>leat</span>: fortid", "jeg var, du var…"], gapVerb: ["Verb", "jeg går, jeg går ikke…"] },
    clockListen: "Lytt og velg klokka", clockAsk: "Hva er klokka?", clockAgain: "Lytt igjen", clockText: "Vis teksten", seeList: "Se ordlisten",
    groups: { words: "Ord", cats: "Emner" }, groupSub: { words: "Ord fra ordboka på to nivåer", cats: "Korte temaspill" },
    lives3: "3 liv", lives1: "Ett forsøk", livesLabel: "Liv i vanlig spill", livesRule: "etter et feil svar gir spørsmålet ikke poeng; tredje feil svar avslutter spillet", livesLeft: (n) => `${n} liv igjen`, played: "Ordene i spillet", openCard: "Åpne ordkortet", listenTo: "Lytt",
    rules: [["4 alternativer"], ["riktig", "+1"], ["feil svar avslutter spillet"]],
    rulesWrite: [["riktig ord", "+3"], ["hint", "−1"], ["manglende tegn", "−1"], ["feil ord avslutter spillet"]],
    askPic: "Hva er dette på samisk?", askPics: "Velg riktig bilde", pic: "Bilde", picCount: (n, all) => `${n} bilder${all ? " blandet" : ""}`, picN: (x) => `Bilde ${x}`, 
    askSme: "Hva er dette på norsk?", askUi: (l) => `Hva heter det på ${l}`, inLang: { sme: "samisk", smn: "enaresamisk" }, over: "Spillet er over", correctWas: "Riktig svar:",
    again: "Spill igjen", menu: "Velg et annet spill", home: "Til forsiden", top: "Beste resultater",
    newBest: "Ny rekord!", youAnswered: "Du svarte:", resumeQ: "Vil du fortsette spillet du ikke ble ferdig med?", resume: "Fortsett", fresh: "Nytt spill",
    report: "Meld fra om feil", prevWords: "Forrige ord", streak: "Rekke", srRight: "Riktig", srWrong: "Feil", mute: "Slå av lyden i spillet", unmute: "Slå på lyden i spillet",
    style: "Spillmåte", choose: "velg", write: "skriv", listen: "lytt", askListen: "Hva betyr ordet?", askDict: "Skriv ordet du hører på samisk", timeUp: "Tiden er ute!", timeLeft: "Tid igjen (s)", timedRule: "60 sekunder: feil svar −3 s og ingen poeng for spørsmålet, fem riktige på rad +2 s", replay: "Lytt igjen", noAudio: "Lyden virket ikke. Lytt igjen eller gjett.", points: (n) => `${n} poeng`,
    leadWrite: "Skriv ordet på samisk. Et hint koster ett poeng, det samme gjør manglende diakritiske tegn og et ord som bare passer delvis. Feil ord avslutter spillet.",
    askWrite: (l) => `Skriv på ${l}`, allWords: (n) => `Alle ${n} ord`, count: (n) => `${n} ord`, countQ: (n) => `${n} ${n === 1 ? "spørsmål" : "spørsmål"}`, times: (n) => `${n} tider`, samiLang: "Språk i spillene", experimental: "eksperimentell", check: "Sjekk", inputLabel: "Svaret ditt på samisk", almost: "Nesten!", nearly: "Nesten riktig!", better: "Her passer bedre:",
    youWrote: "Du skrev:", letters: (n) => `${n} bokstaver`,
    hints: ["Hint: antall bokstaver", "Hint: første bokstav", "Hint: Biret sier ordet"], listenAgain: "Hør igjen",
    keys: "Samiske bokstaver", hideKeys: "Skjul samiske bokstaver", showKeys: "Vis samiske bokstaver",
    kbdTip: "Med samisk tastatur skriver du samisk i alle apper. På iPhone er det innebygd (Innstillinger → Generelt → Tastatur), til Android finnes gratis Divvun Keyboards.",
    kbdLink: "Slik legger du det til", close: "Lukk",
  },
  en: {
    statStreak: "best score, all ways to play", statModes: "different games tried", statGames: "games played in total", record: "record", rulesBtn: "Rules",
    unfinished: (n, w) => `unfinished, ${w ? `${n} p` : `${n} right`}`, restart: (g) => `Start ${g} again`,
    title: "Games", pick: "Choose a game", best: "Best", none: "–", score: (n) => `${n} right`,
    lead: "Choose the right translation of four. One wrong answer ends the game.",
    kgAsk: "Which form?", kgAskWrite: "Write the form", kgRetry: "You lost a life, the same word continues – try again", kgAuto: "The next question comes by itself", kgHints: ["Hint: first step", "Hint: next step", "Hint: the whole form"], kgForm: "Form:", kgYouWrote: (w) => `You wrote ${w}`,
    modes: { kulkuneuvot: ["Vehicles", "21 words"], rakennukset: ["Buildings", "25 words"], kirjatjalehdet: ["Books and magazines", "22 words"], soittimet: ["Musical instruments", "12 words"], kansallispaiva: ["National Day", "14 words"], vuodenjuhlat: ["Celebrations of the year", "14 words"], perhejuhlat: ["Family celebrations", "18 words"], christmas: ["Christmas", "99 words"], reindeer: ["Reindeer and herding", "63 words"], sapmi: ["Sápmi", "119 words"], traditions: ["Duodji and yoik", "49 words"], landscape: ["Landscape", "24 words"], school: ["School", "53 words"], verbs: ["Verbs", "109 words"], body: ["Body, clothes and feelings", "48 words"], arki: ["Everyday", "40 words"], koti: ["Home", "61 words"], ruoka: ["Food", "54 words"], kgN: ["Inflection: nouns", "Cases in singular and plural"], kgV: ["Inflection: verbs", "Present, past and negation"], beginner: ["Beginner", "The most common words"], advanced: ["Advanced", "All words"],
      ordinals: ["Ordinal numbers", "1st–100th"], time: ["Days, seasons and months", "27 words"],
      colours: ["Colours", "9 colours"], questions: ["Question words", "11 words"], picAll: ["Pictures: all", "12 pictures", "All pictures", "All"], pictures: ["Pictures: animals", "12 pictures", "Animals"], picFood: ["Pictures: food", "12 pictures", "Food"], picHome: ["Pictures: home", "12 pictures", "Home"], picClothes: ["Pictures: clothes", "12 pictures", "Clothes"], animals: ["Animals", "23 animals"], berries: ["Berries, fruit and vegetables", "33 words"], nearfar: ["Near and far", "15 words"],
      daytime: ["Times of day", "25 words"], beforeafter: ["Before and after", "12 words"], family: ["Family and relatives", "18 words"], pronouns: ["Pronouns", "9 words"], possessive: ["Possessive suffixes: eadnán", "33 words"], tobe: ["To be: leat", "18 words"], greetings: ["Greetings", "39 words"],  weather: ["Weather and snow", "34 words"], herethere: ["Here and there", "17 words"],  smallwords: ["Conjunctions and small words", "38 words"],  plants: ["Trees and plants", "27 words"], fishing: ["Fishing and hunting", "42 words"],
      gapBoth: ["Missing word: leat", "180 sentences", "Missing word: leat", "Missing word"], gapLeat: ["Missing word: only leat", "90 sentences", "Missing word: leat", "Missing word"], gapNeg: ["Missing word: only in leat", "90 sentences", "Missing word: leat", "Missing word"], gapPlace: ["Missing word: places", "60 sentences", "Missing word: places", "Missing word"], gapPast: ["Missing word: leat, past tense", "63 sentences", "Missing word: leat, past tense", "Missing word"], gapVerb: ["Missing word: verbs", "60 sentences", "Missing word: verbs", "Missing word"],
      placesKnown: ["Well-known places", "Villages, towns, lakes and fells", "", "Place names"], placesMore: ["More places", "Smaller villages, lakes and fells", "", "Place names"],
      clock: ["Clock times", "Full and half hours, then quarter hours and every five minutes"] },
    gapAsk: "Which word is missing?", gapSr: "missing word", gapLead: "Complete the sentence", gapBase: "Base form", placeCount: (n) => `${n} places`, gapCount: (n) => `${n} sentences`,
    gapPick: { gapLeat: ["<span lang='se'>leat</span>", "I am, you are…"], gapNeg: ["<span lang='se'>in leat</span>", "I am not, you are not…"], gapBoth: ["Both", "mixed"], gapPlace: ["Places", "at, to, from"], gapPast: ["<span lang='se'>leat</span>: past tense", "I was, you were…"], gapVerb: ["Verbs", "I go, I don't go…"] },
    clockListen: "Listen and pick the clock", clockAsk: "What time is it?", clockAgain: "Listen again", clockText: "Show text", seeList: "See the word list",
    groups: { words: "Words", cats: "Topics" }, groupSub: { words: "Dictionary words on two levels", cats: "Short topic games" },
    lives3: "3 lives", lives1: "One try", livesLabel: "Lives in a standard game", livesRule: "after a wrong answer the question gives no point; the third wrong answer ends the game", livesLeft: (n) => `${n} ${n === 1 ? "life" : "lives"} left`, played: "Words in this game", openCard: "Open the word card", listenTo: "Listen",
    rules: [["4 options"], ["right", "+1"], ["a wrong answer ends the game"]],
    rulesWrite: [["right word", "+3"], ["hint", "−1"], ["missing diacritics", "−1"], ["a wrong word ends the game"]],
    askPic: "What is this in Sámi?", askPics: "Choose the right picture", pic: "Picture", picCount: (n, all) => `${n} pictures${all ? ", mixed" : ""}`, picN: (x) => `Picture ${x}`, 
    askSme: "What is this in English?", askUi: (l) => `What is it ${l}`, inLang: { sme: "in Sámi", smn: "in Inari Sámi" }, over: "Game over", correctWas: "Right answer:",
    again: "Play again", menu: "Choose another game", home: "To the start page", top: "Best results",
    newBest: "New record!", youAnswered: "You answered:", resumeQ: "Continue the unfinished game?", resume: "Continue", fresh: "New game",
    report: "Report an error", prevWords: "Previous words", streak: "Streak", srRight: "Right", srWrong: "Wrong", mute: "Mute the game sounds", unmute: "Turn the game sounds on",
    style: "How to play", choose: "choose", write: "write", listen: "listen", askListen: "What does the word mean?", askDict: "Write the word you hear in Sámi", timeUp: "Time's up!", timeLeft: "Time left (s)", timedRule: "60 seconds: a wrong answer costs 3 s and the question gives no point, five right in a row add 2 s", replay: "Listen again", noAudio: "The sound didn't play. Listen again or guess.", points: (n) => `${n} ${n === 1 ? "point" : "points"}`,
    leadWrite: "Write the word in Sámi. A hint costs a point, and so do missing diacritics and a word that only partly fits. A wrong word ends the game.",
    askWrite: (l) => `Write it ${l}`, allWords: (n) => `All ${n} ${n === 1 ? "word" : "words"}`, count: (n) => `${n} ${n === 1 ? "word" : "words"}`, countQ: (n) => `${n} ${n === 1 ? "question" : "questions"}`, times: (n) => `${n} ${n === 1 ? "time" : "times"}`, samiLang: "Language of the games", experimental: "experimental", check: "Check", inputLabel: "Your answer in Sámi", almost: "Almost!", nearly: "Close!", better: "A better fit here:",
    youWrote: "You wrote:", letters: (n) => `${n} letters`,
    hints: ["Hint: number of letters", "Hint: first letter", "Hint: Biret says the word"], listenAgain: "Listen again",
    keys: "Sámi letters", hideKeys: "Hide Sámi letters", showKeys: "Show Sámi letters",
    kbdTip: "With a Sámi keyboard you can write Sámi in every app. On iPhone it is built in (Settings → General → Keyboard); for Android there is the free Divvun Keyboards.",
    kbdLink: "How to add it", close: "Close",
  },
};
const pt = () => PELI_TEXTS[sanastoLang()];
const PELI_MODES = [
  { id: "beginner", group: "words", color: "yellow" }, { id: "advanced", group: "words", color: "red" },
  // Taivutus (käyttäjä 05.12., 1.4.0): sanan muoto, BETA-kytkin kuten Kieliopin Taivutus (kielioppi.js: kgPeli)
  { id: "kgN", group: "kg", color: "blue" }, { id: "kgV", group: "kg", color: "green" },
  { id: "ordinals", group: "cats", color: "blue" }, { id: "time", group: "cats", color: "blue" },
  { id: "colours", group: "cats", color: "green" }, { id: "questions", group: "cats", color: "yellow" },
  // Kuvat (käyttäjä 26.12.2026, malli hyväksytty): kuva -> saamen sana ja saamen sana -> kuva; aiheet kuvapeli.js. "pictures" = eläimet
  { id: "picAll", group: "cats", color: "green" }, { id: "pictures", group: "cats", color: "blue" }, { id: "picFood", group: "cats", color: "red" },
  { id: "picHome", group: "cats", color: "yellow" }, { id: "picClothes", group: "cats", color: "green" },
  { id: "animals", group: "cats", color: "green" }, { id: "berries", group: "cats", color: "red" },
  { id: "nearfar", group: "cats", color: "yellow" },
  // Sanastojen pelit (2026-11-26): sanat ja käännökset sanastoista (minipeli.py: LIST_GAMES)
  { id: "daytime", group: "cats", color: "blue" },
  { id: "beforeafter", group: "cats", color: "blue" },
  { id: "family", group: "cats", color: "red" },
  { id: "pronouns", group: "cats", color: "red" },
  { id: "possessive", group: "cats", color: "red" },
  { id: "tobe", group: "cats", color: "red" },
  // Puuttuva sana (käyttäjä 29.12.2026): puuttuvasana.js; valikossa näistä yksi, viimeksi valittu
  { id: "placesKnown", group: "cats", color: "blue" }, { id: "placesMore", group: "cats", color: "green" },  // Paikannimet (käyttäjä 30.12.2026): paikkapeli.js
  { id: "gapBoth", group: "cats", color: "red" }, { id: "gapLeat", group: "cats", color: "red" }, { id: "gapNeg", group: "cats", color: "red" }, { id: "gapPlace", group: "cats", color: "red" }, { id: "gapPast", group: "cats", color: "red" }, { id: "gapVerb", group: "cats", color: "red" },
  { id: "greetings", group: "cats", color: "red" },
  { id: "weather", group: "cats", color: "green" },
  { id: "herethere", group: "cats", color: "green" },
  { id: "smallwords", group: "cats", color: "yellow" },
  // Arki yhtenä pelinä (käyttäjä 05.12.: Kaupassa, Pankissa ja Liikkeellä)
  { id: "arki", group: "cats", color: "blue" },
  // Kulkuneuvot, Rakennukset, Kirjat ja lehdet, Soittimet (käyttäjä 30.12.2026)
  { id: "kulkuneuvot", group: "cats", color: "blue" }, { id: "rakennukset", group: "cats", color: "red" }, { id: "kirjatjalehdet", group: "cats", color: "yellow" }, { id: "soittimet", group: "cats", color: "green" },
  { id: "plants", group: "cats", color: "green" },
  { id: "fishing", group: "cats", color: "blue" },
  // Ruoka ja Koti (1.4.0): yksi peli koko ryhmästä (käyttäjä 05.12.: 7–9 sanan pelit olivat liian helppoja)
  { id: "ruoka", group: "cats", color: "yellow" },
  { id: "koti", group: "cats", color: "red" },
  // Juhlat (käyttäjä 29.12.2026): kolme sanastoa omina peleinään Joulun rinnalla
  { id: "kansallispaiva", group: "cats", color: "blue" }, { id: "vuodenjuhlat", group: "cats", color: "yellow" }, { id: "perhejuhlat", group: "cats", color: "red" },
  { id: "christmas", group: "cats", color: "green" },
  // Porot ja poronhoito, Koulu (käyttäjä 15.12.): yksi peli kummastakin Sanastot-ryhmästä
  { id: "reindeer", group: "cats", color: "red" },
  { id: "school", group: "cats", color: "yellow" },
  { id: "sapmi", group: "cats", color: "blue" },
  { id: "traditions", group: "cats", color: "red" },
  { id: "landscape", group: "cats", color: "green" },
  // Verbit, Keho ja vaatteet, Tunteet (1.4.0)
  { id: "verbs", group: "cats", color: "yellow" },
  { id: "body", group: "cats", color: "red" },
  // Kellonajat yhtenä pelinä (käyttäjä 05.12.): helpoista alkaen, vaikeutuu oikeiden vastausten mukaan
  { id: "clock", group: "cats", color: "blue" },
];
// Pelattava saamen kieli: pohjoissaame aina, inarinsaame vain asetuksista valittuna (kokeellinen, minipeli.json: smn).
// Biret puhuu vain pohjoissaamea, joten inarinsaamessa ei ole ääntä eikä kolmatta (kuuntelu)vihjettä.
const PELI_SAMI = {
  // Pelitavan nimet: pohjoissaamessa käskymuoto (vállje, čále), inarissa perusmuoto (valjiđ, čäälliđ: sanakirja ja
  // inarin oikoluku vahvistavat; käskymuotoja ei voi tarkistaa ilman generaattoria)
  sme: { name: "Davvisámegiella", keys: ["á", "č", "đ", "ŋ", "š", "ŧ", "ž"], hints: 3, voice: true, choose: "Vállje", write: "Čále", listen: "Guldal" },
  smn: { name: "Anarâškielâ", keys: ["á", "â", "ä", "č", "đ", "ŋ", "š", "ž"], hints: 2, voice: false, choose: "Valjiđ", write: "Čäälliđ" },
};
const peliSamiEnabled = () => !!settings.gameSmn && !!(peli && peli.smn);
const peliMenuSami = () => (peliSamiEnabled() && peliStore.get("satni-peli-sami", "sme") === "smn" ? "smn" : "sme");
const peliSamiOf = (run) => (run && run.sami === "smn" ? "smn" : "sme");
// Pelin saamen sanojen kielimerkintä: inari "smn", pohjoissaame "se" (kielitesti 12.12.: inarin vaihtoehdot ja syöte olivat lang="se")
const peliSL = (run = peliRun) => (peliSamiOf(run) === "smn" ? "smn" : "se");
const peliSet = (sami) => (sami === "smn" ? peli.smn : peli);
// Käyttöliittymän kielen sarake pelin sanoissa: [saame, suomi, norja, ...]; englanniksi norjan paikalle englanti
// (minipeli.json: en = saamen sana -> englanti), ja sana ilman englantia jää pois
const peliUi = () => (sanastoLang() === "fi" ? 1 : 2);
// Aiheissa oma kartta (enCats): sama saamen sana voi olla eri merkityksessä (mii = we pronomineissa, what kysymyksissä)
const peliEn = (set, w, cat) => (cat && set.enCats && set.enCats[cat] ? set.enCats[cat][w[0]] : set.en && set.en[w[0]]);
// Norjaksi vain sanat, joilla on norjannos (badjealmmái on pelissä suomeksi ja englanniksi, BETA-testi 16.12.)
const peliLangWords = (list, set, cat) => (sanastoLang() === "nb" ? list.filter((w) => (w[2] || "").trim()) : sanastoLang() !== "en" ? list
  : list.map((w) => { const e = peliEn(set, w, cat); return e ? [w[0], w[1], e, ...w.slice(3)] : null; }).filter(Boolean));
// Kellopelit (data/kello.json): vain pohjoissaame (GiellaLT:n kellogeneraattori ja Biretin äänet)
const PELI_CLOCK = ["clock", "clockAll"];
const peliIsClock = (mode) => PELI_CLOCK.includes(mode);
// Guldal: ei Aloittelija- eikä Edistynyt-pelejä (käyttäjä 05.12.): tuhansista sanoista vain osalla on äänite, joten peli
// kattaisi vain osan sanoista; aihepelien sanoilla on äänet
const peliIsKg = (mode) => mode === "kgN" || mode === "kgV";
// 09.12.: Aloittelija ja Edistynyt Guldaliin, kun vähintään 90 % niiden sanoista on äänite (Divvunin äänet kaikille
// 767 puuttuneelle haettu 09.12.; ennen 50 % / 29 %). Laskettu kerran äänen mukaan.
const peliShareCache = new Map();
function peliAudioShare(mode, sami) {
  const k = `${mode}|${sami}|${peliVoiceName()}|${sanastoLang()}`;
  if (!peliSay) return 0;  // ääni-indeksi ei vielä ladattu: ei välimuistiin
  if (!peliShareCache.has(k)) { const all = peliPoolAll(mode, sami).length; peliShareCache.set(k, all ? peliPool(mode, sami, true).length / all : 0); }
  return peliShareCache.get(k);
}
// Kellonajat ei Čálessa (käyttäjä 05.12.: monisanaiset ajat liian työläitä kirjoittaa); Vállje (luku) ja Guldal (kuuntelu)
// Taivutus: vain pohjoissaame, ei Guldalia (muodoilla ei ole äänitteitä), ja vain kun Kieliopin BETA-kytkin on päällä
// Sanelu kuten Guldal (vain äänitetyt sanat); Taivutus ei 60 sekunnin haasteessa (vastauksen sääntö näkyy 5 s)
const peliModeOk = (m, sami) => m.group === "kg" ? sami === "sme" && !peliAudioOnly(sami) && !peliTimed && !!window.kgPeli?.ok() : (peliAudioOnly(sami) && !peliIsClock(m.id) && !peliIsGap(m.id) ? (m.group !== "words" || peliAudioShare(m.id, sami) >= 0.9) && peliPool(m.id, sami, true).length >= 4 : true) &&
  // Kuvapeli: Vállje, Čále, Guldal ja Muitte (käyttäjä 29.12.), vain pohjoissaame; ei sanelua, koska kirjoitettava sana näkyy kuvana
  (!peliIsPic(m.id) || (sami === "sme" && !peliDictOn(sami) && peliPicOk(m.id))) &&
  (!peliIsGap(m.id) || (sami === "sme" && !peliAudioOnly(sami))) &&
  (!peliIsPlace(m.id) || (sami === "sme" && !peliWrite && !peliAudioOnly(sami) && peliPlacePool(m.id).length > 0)) &&
  (m.group === "words" || peliIsPlace(m.id) || peliIsPic(m.id) || peliIsGap(m.id) || (peliIsClock(m.id) ? sami === "sme" && !!(peli && peli.clock) && !peliWrite : (peliSet(sami).cats[m.id] || []).length > 0));
const peliModesFor = (sami) => PELI_MODES.filter((m) => peliModeOk(m, sami));

// Pelitilojen kuvakkeet (sanastojen kuvakkeiden tyyliin): taimi, vuori, luvut, kalenteri, paletti, tassu
const PELI_MODE_ICON = {
  beginner: '<path d="M12 21v-8"/><path d="M12 13c0-4 2.5-6.5 7-6.5 0 4.2-2.6 6.5-7 6.5z"/><path d="M12 15.5C12 12 9.8 10 6 10c0 3.5 2.2 5.5 6 5.5z"/>',
  advanced: '<path d="M3 19l6.5-11 4 6.5 2.5-4 5 8.5z"/><path d="M8 10.5l1.5 1.5 1.5-1.5"/>',
  ordinals: null, time: null, colours: null, questions: null, nearfar: null,
  kgN: '<path d="M4 6h7M4 12h7M4 18h7M15 6h5M15 12h3M15 18h5"/>', kgV: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
  clock: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9.2V13l2.6 1.8"/><path d="M4.2 6.2l3-2.4M19.8 6.2l-3-2.4M7.3 19.2l-1.6 1.9M16.7 19.2l1.6 1.9"/>',
  berries: '<circle cx="8.3" cy="15.2" r="3.6"/><circle cx="15.7" cy="15.2" r="3.6"/><circle cx="12" cy="9.2" r="3.6"/><path d="M12 5.6c.3-1.6 1.4-2.6 3.2-2.9"/>',
  pictures: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="8.7" cy="9.6" r="1.6"/><path d="M4 17l4.6-4.4 3 2.8 4-4.6 4.4 5"/>',
  animals: '<circle cx="7.5" cy="9" r="1.8"/><circle cx="12" cy="6.5" r="1.8"/><circle cx="16.5" cy="9" r="1.8"/><path d="M12 11.5c-3 0-5.5 3.5-5.5 5.6 0 1.6 1.3 2.4 2.7 2.4 1.1 0 1.8-.6 2.8-.6s1.7.6 2.8.6c1.4 0 2.7-.8 2.7-2.4 0-2.1-2.5-5.6-5.5-5.6z"/>',
};
const PELI_MODE_SANASTO_ICON = { kulkuneuvot: "car", rakennukset: "house", kirjatjalehdet: "book", soittimet: "note", kansallispaiva: "star", vuodenjuhlat: "star", perhejuhlat: "star", christmas: "star", reindeer: "deer", school: "school", sapmi: "place", traditions: "note", landscape: "mountain", ruoka: "bread", koti: "house", verbs: "run", body: "hand", ordinals: "numbers", time: "month", colours: "palette", questions: "question", nearfar: "pointer",
  daytime: "clock", beforeafter: "hourglass", family: "family", pronouns: "person", possessive: "family", tobe: "person", placesKnown: "place", placesMore: "place", gapBoth: "person", gapLeat: "person", gapNeg: "person", gapPlace: "person", gapPast: "person", gapVerb: "person", greetings: "greet", weather: "snow", herethere: "place", smallwords: "link", arki: "bag", plants: "tree", fishing: "fish" };
// Aiheen kuva kaikkialla peleissä (tulosrivi, muistipelin ja jaettavan pelin aiheet): kuvapelin aiheella yksi kuva, muuten viivakuvake
const PELI_PIC_ICO = { __proto__: null, pictures: "elaimet", picFood: "syominen2", picHome: "talo2", picClothes: "vaatteet" };
const peliIco = (id, cls = "pt-ico") => (peliIsPic(id) ? `<span class="${cls} on-kuva" aria-hidden="true">${osioKuva(PELI_PIC_ICO[id] || "kuvat")}</span>` : aiheIco(cls, id, peliModeIcon(id)));
const peliModeIcon = (id0) => { const id = peliIsPic(id0) ? "pictures" : id0; return PELI_MODE_ICON[id]
  ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PELI_MODE_ICON[id]}</svg>`
  : sanastoSvg(PELI_MODE_SANASTO_ICON[id]); };
// Noppa (neliö kuten yläpalkin muut kuvakkeet; aiempi peliohjain oli matala ja alempana, käyttäjä 2026-11-15)
const PELI_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.6 8.6h.01M15.4 8.6h.01M12 12h.01M8.6 15.4h.01M15.4 15.4h.01" stroke-width="2.6"/></svg>';

// --- Tallennus laitteelle (parhaat tulokset ja kesken jäänyt peli); yksityinen tila ei kaada peliä ---
const peliStore = {
  get(key, fallback) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; } },
  set(key, value) { try { if (value == null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ei tallennusta */ } },
};
// Kirjoituspelin tulokset omana listanaan ("beginner:w"): pisteet eivät ole verrattavissa oikeiden vastausten määrään
// Inarinsaamen tulokset omana listanaan ("beginner:w@smn")
// Kolmen elämän pelin ennätykset erikseen (|3); vanhat ennätykset ovat yhden yrityksen pelistä (2026-11-26)
const peliLives = () => (peliStore.get("satni-peli-lives", 3) === 1 ? 1 : 3);
// 60 sekunnin haaste (käyttäjä 06.12.): omat ennätykset ("|t"); elämiä ei ole
let peliTimed = !!peliStore.get("satni-peli-timed", false);
const PELI_TIME = 60000, PELI_PENALTY = 3000, PELI_BONUS = 2000;
const peliLivesKey = () => (peliTimed ? "t" : peliLives());
const peliRunLives = (run) => (run && run.timed ? "t" : (run && run.maxLives) || 1);
// Sanelu (Čále, käyttäjä 06.12.): kuuntele sana ja kirjoita se; omat ennätykset (":d")
const peliKey = (mode, write, sami = "sme", lives = peliLivesKey()) => (write === "listen" ? mode + ":l" : write === "dict" ? mode + ":d" : write ? mode + ":w" : mode) + (sami === "smn" ? "@smn" : "") + (lives === "t" ? "|t" : lives === 3 ? "|3" : "");
const peliTop = (mode, write = false, sami = "sme", lives = peliLivesKey()) => (peliStore.get("satni-peli-top", {})[peliKey(mode, write, sami, lives)] || []);
function peliAddTop(mode, score, write = false, sami = "sme", lives = peliLivesKey()) {
  const all = peliStore.get("satni-peli-top", {});
  mode = peliKey(mode, write, sami, lives);
  const list = (all[mode] || []).concat([{ score, date: new Date().toISOString().slice(0, 10) }])
    .sort((a, b) => b.score - a.score).slice(0, 3);
  all[mode] = list;
  peliStore.set("satni-peli-top", all);
  peliStore.set("satni-peli-games", peliStore.get("satni-peli-games", 0) + 1);  // pelattujen pelien määrä (valikon tilastot)
  return list;
}

// Yksi yhteinen lataus kaikille kutsujille (puhelintesti 15.12.): sovelluksen käynnistyttyä listan Pelaa tai jaettu
// peli-linkki latasi pelidatan kahdesti rinnakkain, ja jos pelin lataus valmistui ensin, valikko piirtyi aloitetun
// pelin päälle
let peliLoading = null;
async function loadPeli() {
  if (!peli) {
    peliLoading = peliLoading || (async () => {
      const d = await (await fetch("data/minipeli.json")).json();
      // Kellonajat (kello.py): ilman tiedostoa kellopelit vain puuttuvat valikosta
      try { const r = await fetch("data/kello.json"); if (r.ok) d.clock = (await r.json()).rows; } catch (e) { /* ei kellopeliä */ }
      return d;
    })().catch((e) => { peliLoading = null; throw e; });
    const d = await peliLoading;
    if (!peli) {
      peli = d;
      if (window.omSyncPeli) window.omSyncPeli();  // omat listat pelitiloiksi (omat.js)
    }
  }
  // Omien listojen aiheet (peliTopics): Sanastojen listat mukaan; peli toimii ilman niitäkin
  if (typeof loadSanastot === "function") { try { await loadSanastot(); } catch (e) { /* ei sanastoja */ } }
  // Guldal: mukana tulevien äänten hakemisto (audio/s/index.json), jotta pelataan vain sanoilla, joilla on ääni
  if (typeof sayIndexReady === "function") { try { peliSay = await sayIndexReady(); } catch (e) { /* ei ääniä */ } }
  return peli;
}

let peliSay = null;
// Guldal-tavan sanat: valitulla äänellä (Biret, Máhtte, Sunná) sovelluksen mukana tuleva äänite
const peliVoiceName = () => (window.vpVoice ? window.vpVoice() : (typeof VOICES !== "undefined" && VOICES[settings.voice]) || "biret");
const peliHasAudio = (sme) => !!(peliSay && peliSay[peliVoiceName()] && peliSay[peliVoiceName()][sme] != null);
// Laitteelle ladattu ääni (sanaäänipaketit, omien listojen tallennetut ääntämiset): päivitetään valikkoa avattaessa
let peliLocalHas = null;
const peliHasLocal = (sme) => !!(peliLocalHas && peliLocalHas(sme));
async function peliLocalRefresh() { try { if (window.swLocalChecker) { peliLocalHas = await window.swLocalChecker(); peliShareCache.clear(); } } catch (e) { /* ei välimuistia */ } }
const peliVariantMap = {};
const peliVariants = (sami = "sme") => peliVariantMap[sami] ||
  (peliVariantMap[sami] = Object.fromEntries(peliSet(sami).words.filter((w) => w[5]).map((w) => [w[0], w[5]])));

// Kysymyspakka: tilan sanat sekoitettuna; [saame, suomi, norja, ryhmä] (ryhmä: vaihtoehdot samasta ryhmästä)
function peliPool(mode, sami = "sme", listen = false) {
  // Omat listat: myös laitteelle ladatut äänet (peliWordAudio soittaa ne peliLocalAudiolla)
  const own = String(mode).startsWith("oma-");
  if (listen && !peliIsClock(mode)) return peliPoolAll(mode, sami).filter((w) => peliHasAudio(w[0]) || (own && peliHasLocal(w[0])));
  return peliPoolAll(mode, sami);
}
// Kellonaika omalla kielellä ilman lauseen alkua: puoli neljä, halv fire, half past three; vanhassa datassa numeroin
function peliClockUi(r) {
  const L = sanastoLang();
  if (L === "fi") return r.fiShort;
  return (L === "en" ? r.en?.replace(/^It's /, "") : r.nb?.replace(/^Klokka er /, ""))?.replace(/\.$/, "") || `${r.h}${L === "en" ? ":" : "."}${String(r.m).padStart(2, "0")}`;
}
function peliPoolAll(mode, sami = "sme") {
  // Kello: [saame (beal njeallje), suomi (puoli neljä), digitaalinen (3.30), taso, indeksi]; norjaksi ja englanniksi
  // samoin sanoin (peliClockUi)
  if (peliIsClock(mode)) return (peli.clock || []).map((r, i) => [r.sme, r.fiShort, peliClockUi(r), r.level, i]);
  const set = peliSet(sami);
  // Taivutus: pelin sanakirjasanat sanaluokan mukaan; kelpaavuus (ryhmä ja muodot) tarkistetaan kysymystä tehtäessä
  if (peliIsKg(mode)) return peliLangWords(set.words, set).filter((w) => w[3] === (mode === "kgV" ? "V" : "N")).map((w) => [w[0], w[1], w[2], w[3]]);
  if (mode === "beginner" || mode === "advanced") {
    return peliLangWords(set.words, set).filter((w) => mode === "advanced" || w[4] === 1).map((w) => [w[0], w[1], w[2], w[3] || "N"]);
  }
  // Aika-aiheessa 5. kenttä = järjestysnumero Biretin palauteäänelle (audio/peli/aika-<i>-ok|no.ogg)
  // Indeksi ennen englannin suodatusta: Biretin äänitteet ovat alkuperäisen listan järjestyksessä
  // Oma lista (omat.js): 4. kenttä sanaluokka, jotta väärät vaihtoehdot voi hakea pelin koko sanastosta (peliQuestion)
  if (peliIsPic(mode)) return peliPicPool(mode);
  if (peliIsGap(mode)) return peliGapPool(mode);
  if (peliIsPlace(mode)) return peliPlacePool(mode);
  const own = String(mode).startsWith("oma-");
  return peliLangWords((set.cats[mode] || []).map((w, i) => [w[0], w[1], w[2], mode === "time" || own ? w[3] || mode : mode, i]), set, mode);
}
// Omien listojen aiheet (käyttäjä 10.12.): sanan väärät vaihtoehdot ensin samasta aiheesta (värit, ruoka, eläimet…),
// jotta oikeaa ei voi päätellä aiheen perusteella. Aiheet: pelin aihepelit (cats), pelin sanojen Sanastot-ryhmä (s:<lista>)
// ja Sanastojen listat (vain pohjoissaame). Muodot ja lausekkeet (leat, omistus, kellonajat) eivät ole aiheita.
const PELI_TOPIC_SKIP = new Set(["c:time", "c:tobe", "c:possessive", "s:leat", "s:omistus", "s:kellonajat"]);
// Tilanne- ja sekalistat (arki, kaupassa, pankissa…): sanat eri aiheista, joten niistä vasta todellisten aiheiden jälkeen
const PELI_TOPIC_WEAK = new Set(["c:arki", "c:smallwords", "c:verbs", "c:greetings", "c:questions", "s:kaupassa", "s:pankissa",
  "s:liikkeella", "s:verbit", "s:sidesanat", "s:aikasanat", "s:tervehdykset", "s:kysymykset"]);
let peliTopicCache = null;
function peliTopics(sami) {
  const lang = sanastoLang(), n = Array.isArray(sanastot) ? sanastot.length : 0, key = `${sami}|${lang}|${n}`;
  if (peliTopicCache?.key === key) return peliTopicCache;
  const set = peliSet(sami), ui = peliUi(), byWord = new Map(), groups = new Map(), posOf = new Map();
  for (const w of set.words || []) if (/^(N|V|A|Adv)$/.test(w[3] || "")) posOf.set(w[0], w[3]);
  const add = (g, e) => {
    if (PELI_TOPIC_SKIP.has(g) || !e[0] || !e[ui]) return;
    let a = groups.get(g);
    if (!a) groups.set(g, (a = []));
    if (a.some((x) => x[0] === e[0])) return;
    a.push(e);
    let t = byWord.get(e[0]);
    if (!t) byWord.set(e[0], (t = new Set()));
    t.add(g);
  };
  for (const [cat, list] of Object.entries(set.cats || {})) {
    if (cat.startsWith("oma-")) continue;
    for (const w of peliLangWords(list, set, cat)) add("c:" + cat, [w[0], w[1], w[2], posOf.get(w[0]) || ""]);
  }
  for (const w of peliLangWords(set.words || [], set)) if (String(w[3]).startsWith("s:")) add(w[3], [w[0], w[1], w[2], ""]);
  if (sami !== "smn" && n) for (const l of sanastot) for (const r of l.rows || []) for (const x of r.sme || []) {
    if (!x || !x.w || !x.w[0]) continue;
    const fi = x.fi || r.fi?.[0] || "", other = (lang === "en" ? x.en || r.en?.[0] : x.nb || r.nb?.[0]) || "";
    if (lang !== "fi" && !other.trim()) continue;  // ei varmistettua norjannosta/englanninnosta (badjealmmái, 16.12.)
    add("s:" + l.id, [x.w[0], fi, other, posOf.get(x.w[0]) || ""]);
  }
  // Sanaluokka sanakirjasta niille aiheiden sanoille, joilla sitä ei pelin sanoissa ole (Sanastot, aihepelit): verbille ei
  // tarjota substantiivia (testi 10.12.: syödä -> haarukka). Pohjoissaamen sanakirja; ilman tietokantaa ilman sanaluokkaa.
  try {
    const miss = [...new Set([...groups.values()].flat().filter((e) => !e[3]).map((e) => e[0]))];
    const found = new Map();
    for (let i = 0; sami !== "smn" && typeof all === "function" && i < miss.length; i += 400) {
      const part = miss.slice(i, i + 400);
      for (const r of all(`SELECT sme_lemma, pos FROM dictionary WHERE sme_lemma IN (${part.map(() => "?").join(",")}) AND pos IN ('N','V','A','Adv')`, part))
        if (!found.has(r.sme_lemma)) found.set(r.sme_lemma, r.pos);
    }
    for (const list of groups.values()) for (const e of list) if (!e[3] && found.has(e[0])) e[3] = found.get(e[0]);
  } catch (e) { /* ei tietokantaa: sanaluokat pelin sanoista */ }
  return (peliTopicCache = { key, byWord, groups });
}
// Sanan aiheiden muut sanat: ensin aihe, jossa on eniten saman oman listan sanoja (lista kertoo, mitä aihetta tarkoitetaan:
// leipä ruokalistalla on ruokaa, ei kaupan sanastoa), aiheen sisällä sekoitettuna; sanaluokka sama, kun se tiedetään molemmista
function peliTopicWords(sami, item, listWords) {
  const tp = peliTopics(sami), ui = peliUi(), inList = new Set(listWords || []);
  const score = (g) => (tp.groups.get(g) || []).reduce((n, e) => n + (inList.has(e[0]) ? 1 : 0), 0);
  const rank = (gs) => [...gs].map((g) => [g, PELI_TOPIC_WEAK.has(g) ? 0 : 1, score(g), Math.random()])
    .sort((x, y) => y[1] - x[1] || y[2] - x[2] || x[3] - y[3]).map((x) => x[0]);
  // Yksi sana -> vain yhden sanan vaihtoehdot (testi 10.12.: joulusanalle tarjottiin "Sávvat buriid juovllaid…" ja
  // "lávlut juovlalávlagiid"); lauseke saa lausekkeita
  const words = (x) => String(x || "").trim().split(/\s+/).length;
  const single = words(item[0]) === 1 && words(item[ui]) === 1;
  const pos = /^(N|V|A|Adv)$/.test(item[3] || "") ? item[3] : "";
  const seen = new Set([item[0]]), out = [];
  const take = (gs) => {
    for (const g of gs) for (const e of shuffle([...(tp.groups.get(g) || [])])) {
      if (seen.has(e[0]) || (pos && e[3] && e[3] !== pos) || /[!?]/.test(e[0] + e[ui])) continue;
      if (single && (words(e[0]) > 1 || words(e[ui]) > 1)) continue;
      seen.add(e[0]);
      out.push(e);
    }
  };
  take(rank(tp.byWord.get(item[0]) || []));
  // Listan pääaihe (vähintään kaksi listan sanaa samassa aiheessa) myös sanalle, jolla ei ole omaa aihetta tai jonka
  // aiheessa on vähän sanoja (testi 10.12.: násti joululistalla sai vaihtoehdoiksi gálvu ja oahpahus)
  if (out.length < 6 && inList.size > 1) {
    const all = new Set();
    for (const w of inList) for (const g of tp.byWord.get(w) || []) all.add(g);
    take(rank([...all].filter((g) => score(g) >= 2 && !PELI_TOPIC_WEAK.has(g))));
  }
  return out;
}
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Sanapakka: jokainen sana kerran ennen toistoa, uusi kierros uudessa järjestyksessä; edellisen kierroksen viimeinen
// sana ei heti uudelleen (käyttäjä 06.12.)
const peliNewDeck = (n, last) => { const d = shuffle([...Array(n).keys()]); if (n > 1 && d[0] === last) { const j = 1 + Math.floor(Math.random() * (n - 1)); [d[0], d[j]] = [d[j], d[0]]; } return d; };

// Keskeneräisen pelin sanat ovat yhä olemassa (oma lista on voitu poistaa välillä)
function peliHasWords(run) { try { return peliPool(run.mode, peliSamiOf(run), !!(run.listen || run.dict)).length > 0; } catch (e) { return false; } }
function peliQuestion(run) {
  if (run.day) return ppSeuraava(run);  // päivän kierros (pelipaiva.js)
  if (run.round) return pokQuestion(run);  // kierros: jokainen sana kerran, sitten loppu (pokaalit.js)
  const sami = peliSamiOf(run);
  const pool = peliPool(run.mode, sami, !!(run.listen || run.dict));
  if (!pool.length) return null;  // pelin oma lista poistettiin kesken pelin (BETA-testi 16.12.): peli päättyy
  // Uusi pakka myös, jos tallennettu pakka on eri mittainen kuin sanalista (minipeli.json muuttui päivityksessä)
  if (run.pos >= run.deck.length || run.deck.length !== pool.length) { run.deck = peliNewDeck(pool.length, run.deck?.length === pool.length ? run.deck[run.deck.length - 1] : -1); run.pos = 0; }
  let item = pool[run.deck[run.pos++]];
  // Väärin mennyt sana takaisin samassa pelissä 3–5 kysymyksen päästä (1.6.0, käyttäjä 13.12.); pakan vuoro ei häviä
  if (!run.noAgain && run.again?.length && !peliIsClock(run.mode) && !peliIsKg(run.mode)) {
    const n = (run.log || []).length, i = run.again.findIndex((e) => e.at <= n);
    const back = i >= 0 ? pool.find((w) => w[0] === run.again[i].w) : null, step = i >= 0 ? run.again[i].step || 1 : 0;
    if (i >= 0) run.again.splice(i, 1);
    run.againCur = back ? { w: back[0], step } : null;
    if (back && back !== item) { item = back; run.pos--; }
  } else if (!run.noAgain) run.againCur = null;
  const ui = peliUi();
  if (peliIsClock(run.mode)) {
    // Vaikeutuu oikeiden vastausten mukaan (käyttäjä 05.12.): ensin tasan ja puoli (taso 0–1), 6 oikean jälkeen vartit (2),
    // 15 oikean jälkeen viiden minuutin välein (3). Liian vaikea kortti vaihdetaan pakan seuraavaan sopivaan.
    const right = (run.log || []).filter((e) => e.ok).length, max = right < 6 ? 1 : right < 15 ? 2 : 3;
    if (item[3] > max) for (let k = run.pos; k < run.deck.length; k++) if (pool[run.deck[k]][3] <= max) {
      [run.deck[k], run.deck[run.pos - 1]] = [run.deck[run.pos - 1], run.deck[k]]; item = pool[run.deck[run.pos - 1]]; break;
    }
    return peliClockQuestion(run, pool, item);
  }
  if (peliIsKg(run.mode)) return peliKgQuestion(run, pool, item);
  if (peliIsGap(run.mode)) return peliGapQuestion(run, item);
  if (peliIsPlace(run.mode)) return peliPlaceQuestion(run, item);
  // Sanelu: sana kuuluu, kirjoitetaan saameksi; vain sana itse ja sen kirjoitusasut kelpaavat
  if (run.dict) return { sme: item[0], prompt: item[ui], toSme: true, write: true, dict: true, accept: [item[0], ...((peliVariants(sami)[item[0]]) || [])],
    related: [], answer: item[0], hints: 0, lang: sanastoLang(), voice: null };
  if (run.write && peliIsPic(run.mode)) {
    const [also, near] = (PELI_PIC_ALSO[item[0]] || []).map((x) => x.split(" ").filter(Boolean)), asut = (l) => (l || []).flatMap((w) => [w, ...(peliVariants(sami)[w] || [])]);
    const accept = [...new Set(asut([item[0], ...(also || [])]))];
    return { sme: item[0], prompt: item[ui], toSme: true, write: true, pic: true, accept, related: asut(near).filter((w) => !accept.includes(w)), answer: item[0], hints: 0, lang: sanastoLang(), voice: null };
  }
  if (run.write) {
    // Täysin oikein: sana, jonka käännökset kattavat kaikki kysymyksen merkitykset (ajatella: jurddašit ja smiehttat;
    // tuuli: biegga ja miella). Lähellä (-1 p): sana, jolla on vain osa merkityksistä (mieli, tuuli → biegga).
    const terms = (w) => splitList(w[ui].toLowerCase());
    const itemTerms = terms(item);
    const all = pool.concat(peliLangWords(peliSet(sami).words, peliSet(sami)));
    // Kirjoitusasut (sihkkar = sihkar) kelpaavat kuten sana itse (minipeli.json: sanan 6. kenttä)
    const withVariants = (list) => list.flatMap((w) => [w, ...((peliVariants(sami)[w]) || [])]);
    const accept = new Set(withVariants([item[0], ...all.filter((w) => { const t = terms(w); return itemTerms.every((x) => t.includes(x)); }).map((w) => w[0])]));
    const related = new Set(withVariants(all.filter((w) => !accept.has(w[0]) && terms(w).some((x) => itemTerms.includes(x))).map((w) => w[0]))
      .filter((w) => !accept.has(w)));
    return { sme: item[0], prompt: item[ui], toSme: true, write: true, accept: [...accept], related: [...related], answer: item[0], hints: 0, lang: sanastoLang(),
      voice: null };
  }
  // Guldal: aina saamen sana äänenä, vaihtoehdot käännöksinä; muuten puolet kysymyksistä käännöksestä saameksi
  const toSme = run.listen ? false : Math.random() < 0.5;
  const shown = (w) => (toSme ? w[0] : w[ui]);
  // Väärät vaihtoehdot samasta ryhmästä (sanaluokka tai aihe), ei samaa näkyvää tekstiä kahdesti eikä sanaa, jolla on
  // yhteinen käännös oikean kanssa (ajatella: jurddašit ja smiehttat "miettiä, ajatella" olisivat molemmat oikein)
  const terms = (w) => splitList(w[ui]);
  const itemTerms = terms(item);
  let same = shuffle(pool.filter((w) => w[3] === item[3] && w[0] !== item[0]));
  // Oma lista (käyttäjä 09.12.): väärät vaihtoehdot myös pelin sanakirjasanoista samasta sanaluokasta, ettei pieni lista
  // toista samoja vaihtoehtoja (muuten oikean voi päätellä poissulkemalla)
  if (String(run.mode).startsWith("oma-")) {
    const set = peliSet(sami), inList = new Set(pool.map((w) => w[0]));
    const dict = peliLangWords(set.words, set).filter((w) => w[3] === item[3] && !inList.has(w[0]) && w[ui]).map((w) => [w[0], w[1], w[2], w[3]]);
    // Aihe ensin (käyttäjä 10.12.): kaksi samasta aiheesta, yksi omalta listalta, sitten lisää aiheesta ja lopuksi sanaluokasta
    const topic = peliTopicWords(sami, item, pool.map((w) => w[0]));
    same = topic.slice(0, 2).concat(same.slice(0, 1), topic.slice(2, 10), shuffle(dict).slice(0, 12));
  }
  // Tervehdys sanojen joukossa ("Ollu lihkku!"): väärät vaihtoehdot Tervehdyksistä samassa asussa, muuten huutomerkki paljastaisi
  // vastauksen. Onnittelut eri sanoilla (lihku, syntymäpäivä, kansallispäivä) olisivat melkein oikein, joten ne jäävät pois
  if (sami === "sme" && PELI_JUHLAT.has(run.mode)) {
    const huuto = (w) => /!$/.test(w[0]), asu = (x) => (x ? `${x[0].toUpperCase()}${x.slice(1)}!` : x);
    same = !huuto(item) ? same.filter((w) => !huuto(w)) : shuffle(peliPool("greetings", sami).filter((w) => huuto(w) && w[ui] && !/lihk|šaddanbeaiv|riegádan|álbmotbeaiv/i.test(w[0]) && !/\(/.test(w[ui])))
      .map((w) => w.map((x, i) => (i === 1 || i === 2 ? asu(x) : x)));
  }
  const isPic = peliIsPic(run.mode), rest = isPic ? [] : shuffle(pool.filter((w) => w[3] !== item[3]));  // kuvissa vain samasta aiheesta
  const opts = [item], seen = new Set([shown(item)]), cand = same.concat(rest);
  // Ensin myös sanakirjan merkitykset ja selitteet suluissa (tuo ja tuo (kauempana), nuorta = itä, pohjoinen: testaus 26.12.);
  // jos vaihtoehtoja jää liian vähän, vain listan omat käännökset
  const mine = peliMeanings(item, ui, sami);
  for (const strict of [true, false]) for (const w of cand) {
    if (opts.length === 4) break;
    if (seen.has(shown(w)) || terms(w).some((x) => itemTerms.includes(x))) continue;
    if (isPic && opts.some((o) => peliPicClash(o[0], w[0]))) continue;  // samannäköiset kuvat eivät samaan kysymykseen
    if (strict && [...peliMeanings(w, ui, sami)].some((x) => mine.has(x))) continue;
    seen.add(shown(w));
    opts.push(w);
  }
  return { sme: item[0], prompt: toSme ? item[ui] : item[0], toSme, opts: shuffle(opts.map(shown)), answer: shown(item), lang: sanastoLang(),
    voice: null, ...(run.listen ? { hear: true } : {}),
    // Kuvapeli: saameksi vastattaessa kysymys on kuva, muuten vaihtoehdot ovat kuvia (pics: käännös -> saamen sana)
    ...(isPic ? toSme ? { pic: true } : { pics: Object.fromEntries(opts.map((w) => [w[ui], w[0]])) } : {}) };
}

const PELI_JUHLAT = new Set(["kansallispaiva", "vuodenjuhlat", "perhejuhlat"]);
// Sanan merkitykset vertailuun: listan käännös ja pohjoissaamessa myös sanakirjan, ilman sulkuja ja artikkelia
const peliMeanCache = new Map();
function peliMeanings(w, ui, sami) {
  const key = `${sami}|${sanastoLang()}|${w[0]}|${w[ui]}`;
  if (peliMeanCache.has(key)) return peliMeanCache.get(key);
  let dict = [];
  const col = { fi: "finnish_translation", nb: "nob_translation", en: "eng_translation" }[sanastoLang()];
  if (sami === "sme" && col) { try { dict = all(`SELECT ${col} AS x FROM dictionary WHERE sme_lemma = ?`, [w[0]]).map((r) => r.x || ""); } catch (e) { /* sanakirja ei ole auki */ } }
  const out = new Set([w[ui] || "", ...dict].flatMap((x) => splitList(x)).map((x) => x.toLowerCase().replace(/\([^)]*\)/g, " ").replace(/^\s*(?:to|the|an?|å|en|ei|et)\s+/, "").replace(/\s+/g, " ").trim()).filter(Boolean));
  if (peliMeanCache.size > 5000) peliMeanCache.clear();
  if (dict.length) peliMeanCache.set(key, out);
  return out;
}

// Taivutuskysymys: sana ja muoto (kielioppi.js); sana, jolla ei ole ryhmää tai kaikkia muotoja, ohitetaan pakasta
function peliKgQuestion(run, pool, item) {
  for (let n = 0; n < 40; n++) {
    const q = window.kgPeli?.ask(item[0], item[3], !!run.write);
    if (q) {
      const steps = window.kgPeli.rule(q)?.lines || [];
      return { ...q, prompt: item[0], gloss: item[peliUi()], lang: sanastoLang(), toSme: true, write: !!run.write, related: [], hints: 0, voice: null,
        kgSteps: steps.slice(0, 2), opts: q.opts ? shuffle(q.opts) : undefined };
    }
    if (run.pos >= run.deck.length) { run.deck = peliNewDeck(pool.length, run.deck?.length ? run.deck[run.deck.length - 1] : -1); run.pos = 0; }
    item = pool[run.deck[run.pos++]];
  }
  return null;
}
// Sijan nimi ja kysymyssanat aina nykyisellä kielellä (q.cell on vain varalla)
const peliKgLabel = (q) => { try { return window.kgPeli?.label(q) || q; } catch (e) { return q; } };
const peliKgStage = (q, T, L = peliKgLabel(q)) => `<p class="peli-q">${esc(q.write ? T.kgAskWrite : T.kgAsk)}</p><p class="peli-word" lang="se">${esc(q.prompt)}</p>` +
  (q.gloss ? `<p class="kg-gl">${esc(q.gloss)}</p>` : "") + `<span class="kg-cell">${esc(L.cell)}</span>` +
  (L.qw ? `<p class="kg-qw" lang="se">${esc(L.qw)}</p>` : "") + (L.qfi || L.fiForm ? `<p class="kg-qfi">${esc(L.qfi || L.fiForm)}</p>` : "");
// Oikean vastauksen jälkeen: ryhmä ja vaiheet Kieliopista (mockup B)
function peliKgRule(q) {
  const r = window.kgPeli?.rule(q);
  if (!r) return "";
  return `<div class="kg-rule"><h4>${esc(r.head)}</h4>${r.lines.map((x) => `<p>${x}</p>`).join("")}<p class="kg-auto">${esc(pt().kgAuto)}</p></div>`;
}
const peliKgWhy = (q, form) => { const x = window.kgPeli?.explain(q, form); return x ? `= ${esc(x)}` : ""; };

// Kellokysymys: luku (kello näkyy, Ollugo diibmu lea?, vastaus saameksi) tai kuuntelu (Biret sanoo ajan, valitaan kello);
// kirjoituspelissä aina luku. Väärät vaihtoehdot mieluiten läheltä (sama tai seuraava tunti), jotta pitää lukea tarkasti.
function peliClockQuestion(run, pool, item) {
  const r = peli.clock[item[4]];
  const base = { sme: item[0], clock: [r.h, r.m], toSme: true, voice: item[4] };
  if (run.write) {
    // Kelpaa myös koko lause (diibmu lea …) ja vartti sanalla njealjádas (sanakirjan esimerkit: njealjádas váile guokte)
    const forms = [item[0], item[0].replace(/^kvárta /, "njealjádas ")];
    return { ...base, prompt: "", write: true, accept: [...new Set(forms.flatMap((f) => [f, `diibmu lea ${f}`]))], related: [], answer: item[0], hints: 0 };
  }
  // Vállje: aina kello näkyvissä ja vastaus saameksi; kuuntelu vain Guldalissa (käyttäjä 05.12.: kuuntelu oli molemmissa)
  const listen = !!run.listen;
  const near = (w) => Math.min(Math.abs(peli.clock[w[4]].h - r.h), 12 - Math.abs(peli.clock[w[4]].h - r.h)) <= 1;
  const others = shuffle(pool.filter((w) => w[4] !== item[4]));
  const opts = [item, ...others.filter(near).slice(0, 2)];
  for (const w of others) { if (opts.length === 4) break; if (!opts.includes(w)) opts.push(w); }
  const key = (w) => (listen ? String(w[4]) : w[0]);
  return { ...base, listen, prompt: listen ? item[0] : "", opts: shuffle(opts.map(key)), answer: key(item) };
}
// Kellokysymyksen ääni: lukukysymyksessä Biret kysyy (Ollugo diibmu lea?), kuuntelussa sanoo ajan
function peliClockSay(q) {
  if (!q || !q.clock || (!q.listen && peliMuted()) || !canOpus) return;  // kuuntelussa kellonaika on pelin oma ääni
  peliStopAudio();
  peliAudio = q.listen ? satniVoicedAudio(`audio/w/kello-${q.voice}-sme.ogg`, (v) => `audio/w/kello-${q.voice}-sme-${v}.ogg`)
    : satniVoicedAudio("audio/peli/kello-q.ogg", (v) => `audio/peli/kello-q-${v}.ogg`);
  peliAudio.play().catch(() => {});
}
const peliClockText = (q, o) => (q && q.listen && /^\d+$/.test(o) ? peli.clock[+o].sme : o);

// --- Näkymät ---
// Kuvat-osion laatassa ja pelin otsikossa lyhyt nimi (Eläimet): "Kuvat: eläimet" ei mahtunut 390 px:n otsikkoon
const peliHeadName = (id) => pt().modes[id][2] || pt().modes[id][0];
const peliHeadShort = (id) => pt().modes[id][3] || peliHeadName(id);  // 320 px: Kaikki kuvat ei mahtunut
function peliHead(title, back) {
  renderPeliMute();  // kielen mukainen nimi
  // Otsikko yhdellä rivillä; liian pitkä liukuu hitaasti edestakaisin (käyttäjä 06.12.: ei kahta riviä)
  const tt = $("peli-title");
  tt.classList.remove("mq"); tt.style.removeProperty("--mq");
  tt.innerHTML = `<span>${esc(title)}</span>`;
  $("peli-view").classList.toggle("ingame", !!back);
  requestAnimationFrame(peliTitleFit);
  $("peli-back").hidden = !back;
  $("peli-view").classList.remove("pl-etu");  // Pelit-sivu (pelisivu.js) näyttää omansa
  $("peli-rules-btn").hidden = back && typeof window.pm3SetToggle !== "function";  // ⚙ myös pelissä (äänet)
  // Jaa peli -opas valikossa (käyttäjä 10.12.); ei pelin aikana (silloin ⚙:ssa Jaa linkki tähän peliin)
  if ($("peli-share-btn")) { const sb = $("peli-share-btn"), ok = !back && typeof window.pgwOpen === "function" && typeof omShareBuiltin === "function"; sb.hidden = !ok; if (ok) { sb.innerHTML = PGW_SHARE; sb.setAttribute("aria-label", pgwT().btn); sb.title = pgwT().btn; } }
  // Pelitapojen ohje (?) vain uudessa valikossa (käyttäjä 07.12.)
  if ($("peli-guide-btn")) { $("peli-guide-btn").hidden = back || typeof window.pm3Guide !== "function"; $("peli-guide-btn").setAttribute("aria-label", window.p2t ? p2t().gTitle : "?"); }
  // Uusi valikko: ⚙ ja valitun saamen kielen lyhenne avaavat peliasetukset (kieli, elämät, tulokset, säännöt)
  if (typeof window.pm3SetToggle === "function") {
    const P = p2t(), rb = $("peli-rules-btn");
    rb.classList.add("pm3-gear");
    rb.setAttribute("aria-label", P.settingsBtn);
    rb.setAttribute("aria-haspopup", "dialog");
    rb.innerHTML = (!back && peli && peliSamiEnabled() ? `<span class="pm3-chip">${esc(P.langShort[peliMenuSami()])}</span>` : "") + PELI_GEAR;
  } else $("peli-rules-btn").textContent = "ⓘ " + pt().rulesBtn;
  if (!back) $("peli-meta-head").replaceChildren();  // valikossa ei pisteitä otsikossa
  // Äänipainike vain, kun pelissä on ääntä: inarinsaamessa Biret ei puhu (pelissä pelin kieli, valikossa valittu kieli)
  // Äänipainike ⚙-asetuksissa (käyttäjä 08.12.); vanhassa valikossa otsikkorivillä
  $("peli-mute").hidden = typeof window.pm3SetToggle === "function" || !PELI_SAMI[back && peliRun ? peliSamiOf(peliRun) : peliMenuSami()].voice;
  if (typeof fitNavLabels === "function") requestAnimationFrame(fitNavLabels);  // ahdas otsikko (QoL 11.12.)
}

// Pelitapa: Vállje (valitse neljästä) tai Čále (kirjoita). Nimet saameksi, alla käyttöliittymän kielellä.
let peliWrite = !!peliStore.get("satni-peli-write", false);
// Guldal (2026-11-26): kuuntele sana (sovelluksen mukana tulevat äänet) ja valitse merkitys; vain pohjoissaame
let peliListen = !peliWrite && !!peliStore.get("satni-peli-listen", false);
const peliListenOn = (sami = peliMenuSami()) => peliListen && sami === "sme";
let peliDict = !!peliStore.get("satni-peli-dict", false);
const peliDictOn = (sami = peliMenuSami()) => peliWrite && peliDict && !peliTimed && sami === "sme";
// Vain äänitetyt sanat: Guldal ja Sanelu
const peliAudioOnly = (sami = peliMenuSami()) => peliListenOn(sami) || peliDictOn(sami);
// Ennätysten avain pelitavan mukaan: kirjoitus :w, kuuntelu :l
const peliStyleKey = (sami) => (peliListenOn(sami) ? "listen" : peliDictOn(sami) ? "dict" : peliWrite);
const PELI_STYLE_ICON = {
  choose: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  write: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
};
function peliStyleSwitch() {
  const T = pt();
  // Pieni esikatselu: neljä vaihtoehtoa (yksi oikein) tai kirjoituskenttä vilkkuvalla kursorilla
  const art = { choose: '<span class="ps-grid4"><i></i><i class="on"></i><i></i><i></i></span>', write: (typeof peliMenuSami === "function" && peliMenuSami() === "smn") ? '<span class="ps-field" lang="smn">čä</span>' : '<span class="ps-field" lang="se">čá</span>',
    listen: `<span class="ps-ear">${PELI_SOUND_ON}</span>` };
  const cur = peliListenOn() ? "listen" : peliWrite ? "write" : "choose";
  const b = (id, sme, ui) => `<button type="button" role="radio" class="ps-opt" data-style="${id}" aria-checked="${id === cur}">` +
    `<span class="ps-art" aria-hidden="true">${art[id]}</span><span class="ps-txt"><b lang="${peliMenuSami() === "smn" ? "smn" : "se"}">${sme}</b><small>${esc(ui)}</small></span>` +
    `<span class="ps-check" aria-hidden="true">${PELI_OK}</span></button>`;
  const L = PELI_SAMI[peliMenuSami()];
  return `<div class="peli-style${L.listen ? " three" : ""}" role="radiogroup" aria-label="${esc(T.style)}">${b("choose", L.choose, T.choose)}${b("write", L.write, T.write)}` +
    (L.listen ? b("listen", L.listen, T.listen) : "") + `</div>`;
}

// Elämät: 3 (oletus) tai yksi yritys; ennätykset erikseen
function peliLivesSwitch() {
  const T = pt(), n = peliLives();
  const b = (k, label) => `<button type="button" role="radio" class="pli-opt" data-act="lives" data-n="${k}" aria-checked="${k === n}">${label}</button>`;
  return `<div class="peli-lives" role="radiogroup" aria-label="${esc(T.livesLabel)}">${b(3, `<span class="pli-h">${PELI_HEART}${PELI_HEART}${PELI_HEART}</span> ${esc(T.lives3)}`)}${b(1, `<span class="pli-h">${PELI_HEART}</span> ${esc(T.lives1)}`)}</div>`;
}
// Kielivalinta (vain kun inarinsaame on otettu käyttöön asetuksista): kielten omat nimet
function peliSamiSwitch(sami) {
  if (!peliSamiEnabled()) return "";
  const T = pt();
  const b = (id) => `<button type="button" role="radio" class="pl-opt" data-sami="${id}" aria-checked="${id === sami}" lang="${id === "smn" ? "smn" : "se"}">` +
    `${kieliHy(PELI_SAMI[id].name)}${id === "smn" ? ` <small title="${esc(T.experimental)}">BETA</small>` : ""}</button>`;  // BETA kuten muualla: "kokeellinen" ei mahtunut tekstikoolla 1.3
  return `<div class="peli-sami" role="radiogroup" aria-label="${esc(T.samiLang)}">${b("sme")}${b("smn")}</div>`;
}
// Tilan alaotsikko: pohjoissaamessa kiinteät tekstit, inarinsaamessa sanamäärä (ei Biretin ääntä)
function peliModeSub(id, sami) {
  const T = pt();
  // Sanamäärä aina datasta (ennen kiinteä "Kaikki 1 089 sanaa", vaikka sanoja oli 1 079; testi 2026-11-21)
  if (id === "advanced") return T.allWords(peliPool(id, sami, peliAudioOnly(sami)).length);
  // Pohjoissaamessa kiinteä teksti, mutta siinä oleva sanamäärä pelin todellisesta sanastosta (QoL 11.12.: "9 sanaa",
  // vaikka pelissä oli 45; "18 sanaa" / 34); "1.–100." ja muut ilman lukua alussa ennallaan
  // Pelin määrä eroaa Sanastojen listan sanamäärästä (käyttäjä 18.12.: Pronominit 9 sanaa / pelissä 45): pelissä
  // lasketaan kysymykset (taivutusmuodot, kellonajat), joten silloin "45 kysymystä", ettei näytä virheeltä
  const listN = () => { const l = PELI_LIST[id] && typeof sanastot !== "undefined" && sanastot?.find?.((x) => x.id === PELI_LIST[id]); return l ? l.rows.length : 0; };
  if (sami === "sme" || id === "beginner") {
    const sub = T.modes[id][1];
    if (id === "beginner" || !/^\d+ /.test(sub)) return sub;
    let n = 0; try { n = peliPool(id, sami, peliAudioOnly(sami)).length; } catch (e) { /* ei vielä ladattu */ }
    if (n && listN() && listN() !== n && T.countQ) return T.countQ(n);
    return n ? sub.replace(/^\d+/, String(n)) : sub;
  }
  const n = peliPool(id, sami, peliAudioOnly(sami)).length;
  return id === "advanced" ? T.allWords(n) : sami === "sme" && listN() && listN() !== n && T.countQ ? T.countQ(n) : T.count(n);
}

// Ruudunlukijan sääntöteksti: kolmella elämällä viimeinen lause "kolmas väärä vastaus päättää pelin" (näkyvä lista
// vaihtoi sen jo, aria-label sanoi yhä "Yksi väärä vastaus päättää pelin"; yötesti 27.11)
function peliRulesLead(T) {
  const lead = peliWrite ? T.leadWrite : T.lead;
  if (peliLives() !== 3) return lead;
  return lead.replace(/[^.]+\.$/, ` ${T.livesRule.charAt(0).toUpperCase()}${T.livesRule.slice(1)}.`).replace(/\s+/g, " ").trim();
}
// Takaisin vastauksen palautteen aikana (puhelintesti 13.12., käyttäjä 14.12.): peli siirtyy seuraavaan kysymykseen
// piirtämättä sitä, jottei palautteen ajastin piirrä kysymystä valikon tai suljetun pelin päälle (vaati toisen Takaisin-painalluksen)
function peliSettle() { if (peliBusy && peliNextNow) peliNextNow(true); }
// Valikossa ⚙:n äänikytkin koskee valittua pelitapaa, ei kesken jäänyttä peliä (puhelintesti dev.113, 18.12.)
let peliOnMenu = false;
// Valikko piirretään uudelleen joka valinnalla: kohdistus takaisin valittuun painikkeeseen (näppäimistö, ruudunlukija)
const peliRowFocus = (k, v) => { $("peli-body").querySelector(`[role="radio"][data-${k}="${v}"]`)?.focus({ preventScroll: true }); };
const peliRulesHtml = (T) => (peliWrite ? T.rulesWrite : T.rules).map((r, i, all) => (i === all.length - 1 && peliTimed ? [T.timedRule] : i === all.length - 1 && peliLives() === 3 ? [T.livesRule] : r)).map(([txt, pts]) =>
    `<li${pts ? ` class="${pts.startsWith("+") ? "gain" : "cost"}"` : ""}>${pts ? `<b>${esc(pts)}</b>` : ""}${esc(txt)}</li>`).join("");
function renderPeliMenu() {
  peliOnMenu = true; peliJatkoRun = null; window.peliTakaisinHeti = false;
  peliSettle(); ppSulje();
  if (typeof p2Stop === "function") p2Stop();  // Parit / Árvádus (peli2.js) kiinni
  if (!peli) return;  // vasta loadPeli:n jälkeen (openPeli piirtää valikon, kun data on ladattu; yötesti 2026-11-24)
  if (window.pmPiirra) return window.pmPiirra();  // Pelit-sivu: pelisivu.js
  peliHead(t("navGameTitle"), false);
  const T = pt();
  const sami = peliMenuSami();
  const modes = peliModesFor(sami);
  const run = peliRun && peliRun.q && !peliRun.review && !!peliRun.write === peliWrite && !!peliRun.listen === peliListenOn(sami) && !!peliRun.dict === peliDictOn(sami) && !!peliRun.timed === peliTimed && peliSamiOf(peliRun) === sami ? peliRun : null;
  // Laatta: nimi, tilanne ja palkki, kulmassa paras pokaali ja sen päivä (pokaalit.js)
  const bests = modes.map((m) => peliTop(m.id, peliStyleKey(sami), sami)[0]?.score ?? 0);
  const stat = (n, label) => `<div class="pm-stat"><b>${n}</b>${esc(label)}</div>`;
  const row = (m) => {
    // Kesken jäänyt peli joko nykyinen tai muistiin jätetty (käyttäjätesti 2026-11-30: toisen pelin aloitus hävitti sen)
    const key = peliMenuKey(m.id, sami);
    const paused = peliPaused()[key];
    // Nykyinen peli jatkuu vain samoilla valinnoilla (tyyli, kuuntelu, kieli, elämät); muuten valikko aloittaa uuden
    const cur = run?.q && run.mode === m.id && peliPausedKey(run) === key ? run : paused?.q ? paused : null;
    const unfinished = !!cur, x = pokTile(m.id, sami, cur);
    if (peliIsGap(m.id)) return peliGapBtn(m, x, cur);
    return `<button type="button" class="peli-tile pm-row pm3-tile${peliIsPic(m.id) ? " pm-pics" + (m.id === "picAll" ? " wide" : "") : ""}${unfinished ? " unfinished" : ""}" data-mode="${m.id}"${unfinished ? ' data-resume="1"' : ""} style="--tc: var(--flag-${m.color}); --tb: var(--btn-${m.color})">` +
      `${peliIsPic(m.id) ? peliPicArt(m.id) : aiheIco("pt-ico", m.id, peliModeIcon(m.id))}<span class="pm-text"><span class="pt-name">${esc(tavut(peliHeadName(m.id)))}</span>` +
      // Sanamäärä tai kierroksen tilanne; taivutuspelissä ei sanamäärää (kelpaavat sanat selviävät vasta kysyttäessä)
      (x.text ? `<small class="pm-n">${esc(x.text)}</small>` : "") + (x.unf ? `<small class="pm3-unf">${esc(x.unf)}</small>` : "") + `</span>${pokCorner(x.st)}${pokBar(x.a, x.n)}</button>`;
  };
  const rules = peliRulesHtml(T);
  // Uusi valikko (käyttäjä 06.12.): tiivis yläosa, neljä pelitapaa (Muitte = muistipeli), pelit osioittain kahdessa sarakkeessa
  if (typeof peliMenuV3 === "function") {
    $("peli-body").innerHTML = peliMenuV3({ T, sami, modes, bests, row, rules }) +
      (run && !window.peliMemoryOn?.(sami) ? peliRestartLink(T, run) : "");
    return;
  }
  $("peli-body").innerHTML = peliSamiSwitch(sami) +
    `<div class="pm-stats">${stat(Math.max(0, ...bests), T.statStreak)}${stat(`${bests.filter(Boolean).length} / ${modes.length}`, T.statModes)}` +
    `${stat(peliStore.get("satni-peli-games", 0), T.statGames)}</div>` + (typeof p2MenuTiles === "function" ? p2MenuTiles(sami) : "") + peliStyleSwitch() + peliLivesSwitch() +
    `<ul class="peli-rules" aria-label="${esc(peliRulesLead(T))}"${$("peli-rules-btn").getAttribute("aria-expanded") === "true" ? "" : " hidden"}>${rules}</ul>` +
    `<div class="pm-list">${modes.map(row).join("")}</div>` +
    (run ? peliRestartLink(T, run) : "");
}

// Kesken jääneen pelin uudelleenaloitus nimeää pelin ja aloittaa sen alusta (Motorola 18.12.: linkki vain hylkäsi
// nimeämättömän pelin eikä aloittanut mitään)
const peliRestartLink = (T, run) => `<p class="pm-fresh"><button type="button" class="link-btn" data-act="restart" data-mode="${esc(run.mode)}">${esc(T.restart(({ nb: ["«", "»"], en: ["“", "”"] }[settings.uiLang] || ["”", "”"]).join(T.modes[run.mode]?.[0] || run.mode)))}</button></p>`;
function renderPeliResume() {
  const T = pt(), run = peliRun;
  peliHead(T.title, false);
  $("peli-body").innerHTML = `<div class="peli-card peli-ask" style="--tc: var(--flag-${PELI_MODES.find((m) => m.id === run.mode).color}); --tb: var(--btn-${PELI_MODES.find((m) => m.id === run.mode).color})">` +
    `<p class="peli-mode">${peliIco(run.mode, "pt-ico small")}${esc(T.modes[run.mode][0])}${peliSamiOf(run) === "smn" ? " · " + PELI_SAMI.smn.name : ""}${run.write ? " · " + PELI_SAMI[peliSamiOf(run)].write : ""} · ${esc(run.write ? T.points(run.score) : T.score(run.score))}</p><h3>${esc(T.resumeQ)}</h3>` +
    `<div class="peli-actions"><button type="button" class="peli-primary" data-act="resume">${esc(T.resume)}</button>` +
    `<button type="button" class="peli-secondary" data-act="fresh">${esc(T.fresh)}</button></div></div>`;
}

// Pienet kuvakkeet: putki (liekki), paras (pokaali), oikein, väärin
const PI = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const PELI_FLAME = PI('<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.1 0-3.4 2.5-5.3 3.6-8.4.4 2 1.6 3 2.6 3.5.2-2.6 1.5-4.9 3.4-6.5-.4 3 1.2 4.4 2.3 6.2 1 1.6 1.1 3 1.1 4.3C18.5 18.2 15.9 21 12 21z"/>');
const PELI_CUP = PI('<path d="M8 4h8v4.5a4 4 0 0 1-8 0z"/><path d="M8 6H5.5a2.5 2.5 0 0 0 2.6 3M16 6h2.5a2.5 2.5 0 0 1-2.6 3M12 12.5V16M9 20h6M10 16h4v4h-4z"/>');
const PELI_OK = PI('<path d="M5 12.5l4.5 4.5L19 7.5"/>');
const PELI_NO = PI('<path d="M7 7l10 10M17 7L7 17"/>');

// Pitkä yksittäinen sana pienemmällä, jottei se katkea kesken (bearjadat, gaskavahkku, jievjaskuolfi)
const peliLongClass = (o) => { const n = Math.max(...o.split(/\s/).map((x) => x.length)); return n > 11 ? " xlong" : n > 8 ? " long" : ""; };

// Elämät (2026-11-26, käyttäjän ehdotus): väärä vastaus vie elämän, mutta sama sana jatkuu; väärä vaihtoehto
// himmenee, joten jäljellä on yksi vähemmän. Viimeinen elämä päättää pelin. Yhden yrityksen peli valittavissa.
const PELI_HEART = PI('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="currentColor"/>');
// Tulossivun lista: pelin sanat (viimeisin ensin), ✓ ensimmäisellä yrityksellä, ✗ virheen jälkeen tai pelin
// päättänyt sana; sana avaa sanakortin, 🔊 soittaa sanan (sanastojen äänet sovelluksen mukana)
// Edelliset sanat pelin aikana (käyttäjä 09.12.): viimeiset 10 vastattua sanaa käännöksineen, ääni ja Ilmoita virheestä;
// peli (ja 60 s ajastin) odottaa, kun lista on auki
const PELI_PREV_N = 10;
const peliPrevLink = (run, T) => ((run?.log || []).length ? `<button type="button" class="link-btn peli-prev-link" data-act="prevlist">↶ ${esc(T.prevWords)}</button> · ` : "");
function peliPrevOpen() {
  const run = peliRun, T = pt();
  if (!run || !(run.log || []).length || $("peli-body").querySelector(".peli-prev")) return;
  peliTimerStop();
  const sheet = document.createElement("div");
  sheet.className = "peli-sheet peli-prev";
  const html = peliPlayedHtml({ ...run, log: (run.log || []).slice(-PELI_PREV_N) }, T).replace(/<details class="peli-played"[^>]*>/, '<details class="peli-played" open>');
  sheet.innerHTML = `<div class="peli-sheet-in" role="dialog" aria-label="${esc(T.prevWords)}"><h3>${esc(T.prevWords)}</h3>${html}` +
    `<div class="peli-actions"><button type="button" class="peli-primary" data-act="prevclose">${esc(T.back || t("close"))}</button></div></div>`;
  $("peli-body").appendChild(sheet);
  sheet.querySelector(".peli-primary").focus({ preventScroll: true });
}
function peliPrevClose() {
  const x = $("peli-body")?.querySelector(".peli-prev");
  if (!x) return false;
  x.remove();
  peliTimerStart();
  return true;
}
window.peliPrevClose = peliPrevClose;
function peliReportPlayed(w, tr) {
  const dlg = $("report-dlg");
  peliLast = { ...(peliLast || {}), mode: peliRun?.mode || peliLast?.mode, sami: peliRun ? peliSamiOf(peliRun) : peliLast?.sami || "sme", q: { sme: w } };
  dlg.classList.remove("ctx-mode");
  dlg.classList.add("list-mode", "game-mode");
  $("report-about").textContent = `${pt().title}: ${pt().modes[peliLast.mode]?.[0] || ""} · ${w} = ${tr}`;
  $("report-word").value = w;
  $("report-text").value = "";
  dlg.querySelector('input[value="trans"]').checked = true;
  dlg.showModal();
}
function peliPlayedHtml(run, T) {
  // Sama sana kerran, kertojen määrä perässä (Windows-kierros 18.12.: "Pelin sanat (28)" toisti samoja sanoja; käyttäjä:
  // korjaa parhaaksi katsomallasi tavalla). Uusin ensin; tila on huonoin: ✗ ennen oranssia ✓, oranssi ennen vihreää.
  const seen = new Map();
  for (const e of (run.log || []).slice().reverse()) {
    const k = e.w + "\u0001" + e.t, o = seen.get(k);
    if (!o) { seen.set(k, { ...e, n: 1 }); continue; }
    o.n++;
    if (!e.ok) o.ok = false;
    o.miss = Math.max(o.miss || 0, e.miss || 0) || (o.ok ? 0 : o.miss);
  }
  const log = [...seen.values()];
  if (!log.length) return "";
  const lang = peliSamiOf(run) === "smn" ? "smn" : "se";
  const tila = (e) => e.m || run.mode, isClock = (e) => PELI_CLOCK.includes(tila(e)), isGap = (e) => peliIsGap(tila(e)), isPlace = (e) => peliIsPlace(tila(e));  // lauseilla ei ole sanakorttia; ääni vain puuttuvalla sanalla
  // ✓ vihreä: ensimmäisellä yrityksellä; ✓ oranssi: oikein virheen jälkeen; ✗: peli päättyi tähän sanaan
  const cls = (e) => (!e.ok ? "no" : e.miss ? "retry" : "ok");
  const gapForm = (e) => { const x = isGap(e) && peliPool(tila(e)).find((w) => w[0] === e.w); return x && peliGapHasSnd(x[5]) ? x[5] : ""; };
  const rows = log.map((e) => `<li class="${cls(e)}"><span class="pp-mark" aria-label="${e.ok ? "✓" : "✗"}${e.miss ? ` (${e.miss})` : ""}">${e.ok ? PELI_OK : PELI_NO}</span>` +
    // Inarin sana ei avaa pohjoissaamen sanakorttia (kuten Sanastoissa ja Árvitissa; kielitesti 12.12.: juávkku avasi joavku-kortin)
    (isClock(e) || isGap(e) || isPlace(e) || lang === "smn" ? `<span class="pp-w" lang="${lang}">${esc(e.w)}</span>`
      : `<button type="button" class="pp-w link-btn" data-act="card" data-w="${esc(e.w)}" lang="${lang}" title="${esc(T.openCard)}">${esc(e.w)}</button>`) +
    `<span class="pp-t">${esc(e.t)}${e.n > 1 ? ` <span class="muted">×${e.n}</span>` : ""}</span>` +
    // Inarinsaamelle ei ääntä: Divvunin puhepalvelu lukisi inarin sanan pohjoissaameksi (kielitesti 12.12.)
    (isGap(e) && gapForm(e) ? `<button type="button" class="pp-say" data-act="gapsay" data-w="${esc(gapForm(e))}" aria-label="${esc(T.listenTo)}: ${esc(gapForm(e))}">${PELI_SOUND_ON}</button>` :
    isGap(e) || isPlace(e) && !peliHasAudio(e.w) || lang === "smn" ? '<span aria-hidden="true"></span>' : `<button type="button" class="pp-say" data-act="say" data-w="${esc(e.w)}" aria-label="${esc(T.listenTo)}: ${esc(e.w)}">${PELI_SOUND_ON}</button>`) +
    // Ilmoita virheestä myös jo pelatusta sanasta (käyttäjä 09.12.: virhe huomataan usein vasta seuraavan sanan aikana)
    `<button type="button" class="pp-rep" data-act="rep" data-w="${esc(e.w)}" data-t="${esc(e.t)}" aria-label="${esc(T.report)}: ${esc(e.w)}" title="${esc(T.report)}">⚑</button></li>`).join("");
  return `<details class="peli-played"${log.length <= 12 ? " open" : ""}><summary>${esc(T.played)} (${log.length})</summary><ul>${rows}</ul></details>`;
}
// Jaa tulos (käyttäjä 08.12.): kuva ja teksti kuten Árvitissa; peli, pelitapa, kieli, pisteet, oikein/väärin-nauha
// ja päivä, ei sanoja (ei paljasta vastauksia samaa listaa pelaavalle)
let peliOverInfo = null;
const PELI_SHARE = PI('<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>');
function peliShareInfo() {
  const o = peliOverInfo; if (!o) return null;
  const T = pt(), P = p2t(), run = o.run, sami = peliSamiOf(run), L = PELI_SAMI[sami];
  const log = run.log || [], right = log.filter((e) => e.ok && !e.miss).length;
  const style = run.dict ? P.vDict : run.listen ? L.listen : run.write ? L.write : L.choose;
  return { game: run.day ? ppT().nimi : T.modes[run.mode][0], style: style + (run.timed ? " · 60 s" : ""), lang: L.name, score: o.score,
    unit: (run.write ? T.points : T.score)(o.score).replace(/^\d+\s*/, ""), isNew: o.isNew, best: o.best,
    marks: log.map((e) => (!e.ok ? "x" : e.miss ? "y" : "g")), right, n: log.length, date: o.date };
}
function peliShareText(i) {
  const T = pt(), P = p2t();
  const strip = i.marks.slice(0, 30).map((c) => ({ g: "🟩", y: "🟧", x: "🟥" })[c]).join("");
  return `Sátni FST · ${i.game}\n${i.style} · ${i.lang}\n${i.score} ${i.unit}${i.isNew ? ` (${T.newBest})` : ""}\n${strip}\n${i.right}/${i.n} ${P.shRight}\n${ARV_URL}`;
}
function peliShareCanvas(i, badge = null) {
  const T = pt(), P = p2t(), W = 1080, H = 1440, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d"), font = getComputedStyle(document.body).fontFamily || "sans-serif";
  const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
  const fit = (s, max, size, weight) => { for (let f = size; f >= 20; f -= 2) { x.font = `${weight} ${f}px ${font}`; if (x.measureText(s).width <= max) break; } };
  const g = x.createLinearGradient(0, 0, W * 0.6, H); g.addColorStop(0, "#173024"); g.addColorStop(1, "#0f1a22");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.textAlign = "center"; x.textBaseline = "middle";
  ["#d11231", "#007c40", "#ffc61e", "#005bbb"].forEach((col, k) => { x.fillStyle = col; rr(W / 2 - 2 * 92 + k * 92 + 6, 90, 80, 80, 16); x.fill(); });
  x.fillStyle = "#e8edf5"; fit(i.game, W - 160, 76, 800); x.fillText(i.game, W / 2, 250);
  x.fillStyle = "#9fb3c8"; fit(`${i.style} · ${i.lang}`, W - 160, 40, 500); x.fillText(`${i.style} · ${i.lang}`, W / 2, 330);
  x.fillStyle = "#e8edf5"; x.font = `800 200px ${font}`; x.fillText(String(i.score), W / 2, 500);
  x.fillStyle = i.isNew ? "#ffc61e" : "#9fb3c8"; x.font = `600 40px ${font}`; x.fillText(i.isNew ? `${i.unit} · ${T.newBest}` : i.unit, W / 2, 630);
  // oikein/väärin-nauha: enintään 30 ruutua, 10 riviä kohden (tilaa Google Play -merkille)
  const cols = { g: "#3b8a2a", y: "#c98410", x: "#a32d2d" }, m = i.marks.slice(0, 30), cs = 64, gap = 12, per = 10;
  const rows = Math.ceil(m.length / per), gy = 720;
  m.forEach((k, n) => { const r = Math.floor(n / per), inRow = Math.min(per, m.length - r * per), gx = W / 2 - (inRow * cs + (inRow - 1) * gap) / 2;
    x.fillStyle = cols[k]; rr(gx + (n % per) * (cs + gap), gy + r * (cs + gap), cs, cs, 12); x.fill(); });
  const yS = gy + Math.max(1, rows) * (cs + gap) + 50, box = 250, bg = 30, bx = W / 2 - (3 * box + 2 * bg) / 2;
  const loc = sanastoLang() === "nb" ? "nb" : sanastoLang() === "en" ? "en-GB" : "fi";
  [[`${i.right}/${i.n}`, P.shRight], [String(i.best), T.record], [i.date.toLocaleDateString(loc, { day: "numeric", month: "numeric" }), P.shDay]].forEach(([v, l], k) => {
    x.fillStyle = "rgba(15,21,32,.85)"; rr(bx + k * (box + bg), yS, box, 150, 24); x.fill();
    x.fillStyle = "#e8edf5"; x.font = `800 56px ${font}`; x.fillText(v, bx + k * (box + bg) + box / 2, yS + 58);
    x.fillStyle = "#9fb3c8"; fit(l, box - 24, 32, 500); x.fillText(l, bx + k * (box + bg) + box / 2, yS + 114); });
  drawPlayBadge(x, W, Math.max(yS + 176, 1150), 300, badge);
  x.fillStyle = "#2d3748"; x.fillRect(120, H - 118, W - 240, 2);
  x.fillStyle = "#9fb3c8"; x.font = `500 36px ${font}`; x.fillText(`Sátni FST · ${ARV_URL}`, W / 2, H - 64);
  return c;
}
async function peliShare(btn) {
  const i = peliShareInfo(), P = p2t();
  if (!i) return;
  if (btn) { if (btn.dataset.busy) return; btn.dataset.busy = "1"; setTimeout(() => delete btn.dataset.busy, 1500); }
  const text = peliShareText(i), c = peliShareCanvas(i, await playBadge());
  try {
    if (window.SatniApp?.shareImage) {
      const url = c.toDataURL("image/png");
      if (url.startsWith("data:image/png;base64,") && window.SatniApp.shareImage(url.slice(22), text)) return;
      throw new Error("native");
    }
    const blob = canvasPng(c);
    const file = blob && new File([blob], "satni-peli.png", { type: "image/png" });
    if (file && navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text }); return; }
    await copyText(text);  // työpöytä: leikepöytä sovelluksen kautta (navigator.clipboard ei valmistu Qt:ssa, 18.12.)
    toast(P.copied);
  } catch (e) {
    if (e && e.name === "AbortError") return;
    try { await copyText(text); toast(P.copied); } catch (e2) { toast(P.shareFail); }
  }
}
window.peliShareCanvas = peliShareCanvas; window.peliShareText = peliShareText; window.peliShareInfo = peliShareInfo;
function peliHearts(run) {
  if (!run || run.day || (run.maxLives || 1) < 2) return "";
  const T = pt();
  // Yksi sydän ja luku: kolme sydäntä katkaisi pelin nimen yläpalkissa kapealla näytöllä
  return `<span class="peli-pill lives${run.lives ? "" : " empty"}" title="${esc(T.livesLeft(run.lives))}" aria-label="${esc(T.livesLeft(run.lives))}">` +
    `${PELI_HEART}<b>${run.lives}</b></span>`;
}
function peliUpdateHearts() {
  const el = document.querySelector(".peli-pill.lives");
  if (el && peliRun) el.outerHTML = peliHearts(peliRun);
}
// Pelin sanat tulossivulle: saame, käännös ja meniko ensimmäisellä yrityksellä
function peliLog(run, q, ok) {
  if (!run || !q || q.logged) return;
  q.logged = true;
  pokLog(run, q, ok && !q.misses);
  if (q.kg) { (run.log ||= []).push({ w: q.answer, t: `${q.lemma} · ${q.cell}`, ok, miss: q.misses || 0 }); return; }
  const item = q.clock ? null : peliPool(run.mode, peliSamiOf(run)).find((w) => w[0] === q.sme);
  (run.log ||= []).push({ w: q.sme, t: q.clock ? peliClockUi(peli.clock[q.voice]) : item ? item[peliUi()] : "", ok, miss: q.misses || 0, ...(run.day ? { m: run.mode } : {}) });
  // Väärin mennyt sana uudelleen tässä pelissä (pelit eivät enää lisää sanoja Harjoittelun kerrattaviin, käyttäjä 15.12.)
  // (sanapelit; ei kelloa eikä taivutusta; käyttäjä 13.12.):
  // väärän jälkeen 3–5 kysymyksen päästä, oikein -> vielä 8–12 kysymyksen päästä, sitten taas tavalliseen vuoroon; uusi virhe aloittaa alusta
  if (q.clock || q.kg || !q.sme) return;
  const n = run.log.length, cur = run.againCur && run.againCur.w === q.sme ? run.againCur : null;
  // Kolmen elämän pelissä ja 60 s haasteessa väärä vastaus ei päätä peliä: sama sana jatkuu ja kirjataan lopulta
  // oikeaksi (q.misses > 0), joten virhe tunnistetaan siitä (yötesti 14.12.: muuten sana ei palannut koskaan)
  if (!ok || q.misses) {
    run.again = (run.again || []).filter((e) => e.w !== q.sme);
    run.again.push({ w: q.sme, at: n + 2 + Math.floor(Math.random() * 3), step: 1 });
  } else if (cur && cur.step === 1) (run.again ||= []).push({ w: q.sme, at: n + 7 + Math.floor(Math.random() * 5), step: 2 });
}
// Kieli vaihtui kesken kysymyksen (yötesti 06.12.): käännökset (kysymys tai vaihtoehdot) tehtiin edellisellä kielellä, joten
// kysymys tehdään uudelleen samasta sanasta ja samaan suuntaan uuden kielen käännöksillä. Ei vastauksen näkyessä
// (peliNext odottaa samaa kysymystä); jos sanalla ei ole käännöstä uudella kielellä (englanti), tulee uusi sana.
function peliRelang() {
  const run = peliRun, q = run && run.q;
  // Kesken jääneen kysymyksen paikka poistui aineistosta tai vaihtoi nimeä päivityksessä: uusi kysymys (B170-263)
  if (q?.place && pkKaikki().length && ![q.sme, ...(q.opts || [])].every(pkHae)) { const nq = peliQuestion(run); if (nq) { run.q = nq; peliSave(); return; } }
  if (!q || peliBusy || q.clock || !q.lang || q.lang === sanastoLang()) return;
  // Taivutus: sama kysymys, vain sanan merkitys uudella kielellä (sijan nimi ja kysymyssanat piirretään jo näyttöhetken kielellä)
  if (q.kg) { const w = peliPool(run.mode, "sme").find((x) => x[0] === q.prompt && x[3] === q.kgPos); q.gloss = w ? w[peliUi()] : ""; q.lang = sanastoLang(); peliSave(); return; }
  if (q.gap) { const w = peliPool(run.mode).find((x) => x[0] === q.sme); if (w) q.prompt = w[peliUi()]; q.lang = sanastoLang(); peliSave(); return; }
  if (q.place) { const w = peliPool(run.mode).find((x) => x[0] === q.sme); if (w || q.done) { if (!q.map && w) q.prompt = w[peliUi()]; q.lang = sanastoLang(); peliSave(); return; } }
  const pool = peliPool(run.mode, peliSamiOf(run), !!(run.listen || run.dict)), i = pool.findIndex((w) => w[0] === q.sme);
  let nq = null;
  for (let k = 0; i >= 0 && k < 12 && (!nq || nq.toSme !== q.toSme); k++) nq = peliQuestion({ ...run, day: null, round: null, deck: pool.map((_, j) => j), pos: i, noAgain: true });
  if (nq) { nq.hints = q.hints || 0; nq.misses = q.misses; if (q.rid) nq.rid = q.rid; if (q.rep) nq.rep = true; } else nq = peliQuestion(run);
  if (!nq) return;  // kierroksen viimeinen sana ilman käännöstä uudella kielellä: vanha kysymys jää
  run.q = nq;
  peliSave();
}
// Saamen sana kysymyksenä (käyttäjä 29.12.): napautus soittaa sen uudelleen, jos laitteella on äänite. Soi myös mykistettynä,
// kuten kuuntelupelin toistopainike, ja Aloittelijassa ja Edistyneessä, jotka eivät muuten soita mitään.
const peliCanReplay = (q, run) => !!q && !q.toSme && !q.hear && !q.clock && !q.kg && canOpus && peliSamiOf(run) === "sme" && (peliHasAudio(q.sme) || (String(run.mode).startsWith("oma-") && peliHasLocal(q.sme)));
function peliWordHtml(q, T, run) {
  const w = esc(peliHy(q.prompt));
  if (!peliCanReplay(q, run)) return `<p class="peli-word"${q.toSme ? "" : ` lang="${peliSL(run)}"`}>${w}</p>`;
  return `<button type="button" class="peli-word peli-word-btn" data-act="word-again" title="${esc(T.replay)}"><span lang="se">${w}</span><span class="sr-only">, ${esc(T.replay)}</span><span class="pwb-ico" aria-hidden="true">${PELI_SOUND_ON}</span></button>`;
}
function peliWordAgain() {
  const q = peliRun?.q;
  if (peliBusy || !peliCanReplay(q, peliRun)) return;
  if (!peliHasAudio(q.sme)) return peliLocalAudio(q.sme);
  peliStopAudio();
  peliAudio = window.sayAudio(peliVoiceName(), q.sme);
  peliAudio.play().catch(() => {});
}
function renderPeliQuestion() {
  peliOnMenu = false;
  peliRelang();
  const T = pt(), run = peliRun, q = run.q;
  peliLast = { mode: run.mode, q, sami: peliSamiOf(run) };
  if (q.write) return renderPeliWrite();
  const color = PELI_MODES.find((m) => m.id === run.mode).color;
  peliHead(run.day ? ppT().nimi : peliHeadShort(run.mode), true);
  $("peli-body").innerHTML = `<div class="peli-play${q.pic || q.pics ? " kuva" : q.gap ? " gap" : q.place ? ` paikka${q.map ? " kartalla" : ""}` : ""}" style="--tc: var(--flag-${color}); --tb: var(--btn-${color})">` +
    `<div class="peli-stage"><div class="peli-meta">` +
    (run.day ? `<span class="peli-pill"><b><span class="sr-only">${esc(ppT().kohta(run.i, run.qs.length))}</span><span aria-hidden="true">${run.i}/${run.qs.length}</span></b></span>` :
    `<span class="peli-pill streak" title="${esc(T.streak)}"><span class="sr-only">${esc(T.streak)}: </span>${PELI_FLAME}<b class="peli-score">${run.score}</b></span>` +
    `<span class="peli-pill best" title="${esc(T.best)}"><span class="sr-only">${esc(T.best)}: </span>${PELI_CUP}<b>${peliTop(run.mode, run.listen ? "listen" : false, peliSamiOf(run), peliRunLives(run))[0]?.score ?? 0}</b></span>`) + `${peliHearts(run)}${peliTimerPill(run)}</div>` + peliTimerBar(run) +
    (q.clock ? peliClockStage(q, T) : q.kg ? peliKgStage(q, T) : q.gap ? peliGapStage(q, T) : q.place ? peliPlaceStage(q, T, run)
      : q.hear ? `<p class="peli-q">${esc(q.pics ? T.askPics : T.askListen)}</p><button type="button" class="peli-hear" data-act="hear" aria-label="${esc(T.replay)}" title="${esc(T.replay)}">${PELI_SOUND_ON}</button>`
      : q.pic ? `<p class="peli-q">${esc(T.askPic)}</p><img class="peli-pic" src="${peliPicSrc(q.sme)}" alt="${esc(`${T.pic}: ${q.prompt}`)}" width="420" height="420" draggable="false">`
      : q.pics ? `<p class="peli-q">${esc(T.askPics)}</p>${peliWordHtml(q, T, run)}`
      : `<p class="peli-q">${esc(q.toSme ? `${T.askUi(T.inLang[peliSamiOf(run)])}?` : T.askSme)}</p>` +
        peliWordHtml(q, T, run)) + `</div>` +
    `<div class="peli-opts${q.clock && q.listen ? " clocks" : q.pics ? " pics" : ""}">${q.opts.map((o, i) => q.place && q.map ? peliPlaceOpt(q, o, i) : `<button type="button" class="peli-opt" data-o="${esc(o)}"${q.pics ? ` aria-label="${esc(`${T.picN("ABCD"[i])}: ${o}`)}"` : ""}>` +
      `<span class="po-key">${"ABCD"[i]}</span>` + (q.clock && q.listen ? `<span class="po-clock">${kelloSvg(peli.clock[+o].h, peli.clock[+o].m)}</span>`
        : q.pics ? `<img src="${peliPicSrc(q.pics[o])}" alt="" width="420" height="420" draggable="false"><span class="po-txt"></span>`
        : `<span class="po-txt${peliLongClass(q.place ? q.opts.join(" ") : o)}"${q.toSme ? ` lang="${peliSL(run)}"` : ""}>${esc(q.toSme ? peliHySme(peliHy(o)) : peliHy(o))}</span>`) +
      `<span class="po-mark"></span></button>`).join("")}</div>` + (q.kg ? `<p class="kg-retry"${(q.wrong || []).length ? "" : " hidden"}>${esc(T.kgRetry)}</p>` : "") + `</div>` +
    `<p class="peli-report">${peliPrevLink(run, T)}<a href="#" class="report-link peli-report-link"><span aria-hidden="true">⚑</span> ${esc(T.report)}</a></p>`;
  peliMetaToHead();
  // Jo väärin valitut vaihtoehdot (elämä menetetty, sama sana jatkuu) pysyvät himmennettyinä myös jatkettaessa
  for (const b of document.querySelectorAll(".peli-opt")) if ((q.wrong || []).includes(b.dataset.o)) { b.disabled = true; peliMark(b, false); }
  peliShownAt = performance.now(); tapGuard(450); peliJatkuu();
  peliClockSay(q);
  if (q.gap) peliGapSee(".peli-q");
  if (q.place) { peliPlaceDraw(q); if (q.done) return peliPlaceBack(q); }
  if (q.hear) peliHear(q);
  else if (!q.toSme) peliWordAudio(q);
  peliSrKysymys(q);
  peliTimerStart();
}
// Guldal: sana soi heti kysymyksen tullessa ja uudelleen painikkeesta (mukana tuleva äänite, ei verkkoa)
function peliHear(q) {
  const btn = document.querySelector(".peli-hear");
  if (!btn || !q) return;
  btn.classList.add("playing");
  peliSayWord(q.sme, null).then((ok) => {
    btn.classList.remove("playing");
    if (ok === false && btn.isConnected && !document.querySelector(".peli-hear-err")) btn.insertAdjacentHTML("afterend", `<p class="peli-hear-err">${esc(pt().noAudio)}</p>`);
  });
}
// Kellokysymyksen yläosa: Biretin kysymys saameksi ja kello, tai kuuntelussa ohje, saamen aika ja Kuuntele uudelleen
function peliClockStage(q, T) {
  // Kuuntelu (käyttäjä 2026-11-23): äänet päällä aika on piilossa, kunnes käyttäjä pyytää tekstin (muuten tehtävän voi
  // ratkaista lukemalla); mykistettynä tai ilman Opus-tukea teksti näkyy heti
  if (q.listen) {
    const show = q.showText || !canOpus;
    return `<p class="peli-q">${esc(T.clockListen)}</p><p class="peli-word peli-clock-say${show ? "" : " masked"}" lang="se">${show ? esc(q.prompt) : "• • •"}</p>` +
      `<div class="peli-clock-tools">${show ? "" : `<button type="button" class="peli-secondary peli-clock-again" data-act="clock-again">🔊 ${esc(T.clockAgain)}</button>`}` +
      `${show ? "" : `<button type="button" class="peli-secondary peli-clock-text" data-act="clock-text">👁 ${esc(T.clockText)}</button>`}</div>`;
  }
  return `<p class="peli-q"><span lang="se">Ollugo diibmu lea?</span> <small>${esc(T.clockAsk)}</small></p>` +
    `<div class="peli-clock">${kelloSvg(q.clock[0], q.clock[1])}</div>`;
}
// Liian pitkä nimi liukuu hitaasti edestakaisin; mitataan vasta, kun laskurit ovat otsikkorivillä (ja koon muuttuessa)
function peliTitleFit() {
  const tt = $("peli-title"), sp = tt && tt.firstElementChild;
  if (!sp) return;
  tt.classList.remove("mq"); tt.style.fontSize = tt.style.overflowWrap = "";
  if ($("peli-view").classList.contains("ingame")) {  // kaksi riviä (isolla tekstillä kolme): pienennetään, kunnes mahtuu (B170-188)
    const cs = getComputedStyle(tt), f0 = parseFloat(cs.fontSize), tz = textZoomFactor(), n = +cs.webkitLineClamp || 2, alin = Math.min(f0, Math.max(11, f0 * .5));
    tt.classList.add("fit-mitta");
    for (let f = f0; f > alin && (tt.scrollWidth > tt.clientWidth + 1 || tt.scrollHeight > f * 1.2 * n + 3);) { f = Math.max(alin, f * .94); tt.style.fontSize = (f / tz).toFixed(2) + "px"; }
    if (tt.scrollWidth <= tt.clientWidth + 1) tt.style.overflowWrap = "normal";  // pikselin pyöristys ei katkaise sanaa
    tt.classList.remove("fit-mitta");
    fitSanat($("peli-body").querySelectorAll(".po-txt"), true); fitSanat($("peli-body").querySelectorAll(".peli-word"));
    return;
  }
  const over = Math.ceil(sp.getBoundingClientRect().width - tt.clientWidth);
  if (over > 0) { tt.style.setProperty("--mq", over + 4 + "px"); tt.style.setProperty("--mqt", Math.max(6, Math.min(16, over / 12)) + "s"); tt.classList.add("mq"); }
}
window.addEventListener("resize", () => { if (!$("peli-view").hidden) peliTitleFit(); });
// Laskurit otsikkoriville pelin nimen viereen (käyttäjä 06.12., malli B: kortissa vain kysymys); pitkä nimi liukuu
function peliMetaToHead() {
  const meta = $("peli-body").querySelector(".peli-stage > .peli-meta");
  if (meta) { $("peli-meta-head").replaceChildren(...meta.children); meta.remove(); }
  else $("peli-meta-head").replaceChildren();
  requestAnimationFrame(peliTitleFit);
}

// Oikea vastaus: iso peukalo kasvaa kysymyksen päälle, alla oikea saamen sana ja sen käännös
// Ruudunlukijalle oikein/väärin (QoL 18.12.: peukalo on aria-hidden ja väärä näkyi vain punaisena)
// Uusi kysymys ruudunlukijalle: kohdistus siirtyy vastausten kohdalle, eikä kysymystä muuten kuule (B170-239). Kuuntelupelin sanaa ei kerrota
function peliSrKysymys(q) {
  const s = document.querySelector("#peli-body .peli-stage"); if (!s || q.done) return;
  const c = s.cloneNode(true); c.querySelectorAll(".peli-word-btn").forEach((x) => { const w = x.querySelector("[lang]"); if (w) x.replaceWith(w); });  // painikkeena oleva sana mukaan (B170-239)
  c.querySelectorAll(".peli-meta, .pk-kartta, button, svg, .masked, [aria-hidden=true]").forEach((x) => x.remove());
  c.querySelectorAll("img[alt]").forEach((x) => x.replaceWith(` ${x.alt}`));
  const t = [...c.children].map((x) => x.textContent.replace(/\u00ad/g, "").replace(/\s+/g, " ").trim()).filter(Boolean).join(" ").replace(/([?.:!]) ?\1/g, "$1"); if (t) peliSrSay(t);
}
function peliSrSay(text) {
  let r = $("peli-live");
  if (!r) { r = document.createElement("div"); r.id = "peli-live"; r.className = "sr-only"; r.setAttribute("role", "status"); r.setAttribute("aria-live", "polite"); document.body.appendChild(r); }
  r.textContent = "";
  setTimeout(() => { r.textContent = text; }, 30);
}
function peliSplash(q) {
  peliSrSay(`${pt().srRight}: ${q.sme}`);
  const item = q.kg ? null : peliPool(peliRun.mode, peliSamiOf(peliRun)).find((w) => w[0] === q.sme);
  const ui = q.kg ? peliKgLabel(q).cell : item ? item[peliUi()] : "";
  const el = document.createElement("div");
  el.className = "peli-splash" + (q.kg ? " kg" : "");
  if (q.kg) { el.dataset.act = "kg-next"; el.dataset.t = performance.now(); } else el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<div class="ps-in"><span class="ps-thumb">👍</span><b lang="${peliSL()}">${esc(q.sme)}</b><span>${esc(ui)}</span>${q.kg ? peliKgRule(q) : ""}</div>`;
  document.querySelector(".peli-play")?.appendChild(el);
}

const peliFitGloss = (btn) => { const g = btn.querySelector(".po-gloss"); if (g) fitSanat([g]); };  // selitys mahtuu painikkeeseen isolla tekstillä (B170-234)
function peliMark(btn, ok) {
  btn.classList.add(ok ? "right" : "wrong");
  btn.querySelector(".po-mark").innerHTML = ok ? PELI_OK : PELI_NO;
  if (ok && peliRun?.q?.place) peliPlaceMark(btn, true, peliRun.q);
  // Väärä vastaus: valitun sanan merkitys napin alle (käyttäjätesti 2026-11-30: virhe ei opettanut mitään)
  if (!ok && peliRun && !btn.querySelector(".po-gloss") && btn.querySelector(".po-txt")) {
    const q = peliRun.q, o = btn.dataset.o, ui = peliUi();
    if (q.kg) {
      // Taivutus (mockup D): valitun muodon oma sija ja sen kysymyssanat
      const why = peliKgWhy(q, o);
      if (why) btn.querySelector(".po-txt").insertAdjacentHTML("beforeend", `<span class="po-gloss">${why}</span>`);
      const r = document.querySelector(".kg-retry");
      if (r && peliRun.lives) r.hidden = false;
      return;
    }
    if (q.place) { peliPlaceMark(btn, ok, q); return peliFitGloss(btn); }
    if (q.gap) return;  // vihje lauseen alla (peliGapShowWhy)
    const item = peliPoolAll(peliRun.mode, peliSamiOf(peliRun)).find((w) => (q.toSme ? w[0] : w[ui]) === o);
    const gloss = item ? (q.toSme ? item[ui] : item[0]) : "";
    if (gloss) btn.querySelector(".po-txt").insertAdjacentHTML("beforeend", `<span class="po-gloss" lang="${q.toSme ? document.documentElement.lang || "fi" : peliSamiOf(peliRun) === "smn" ? "smn" : "se"}">= ${esc(gloss)}</span>`);
    peliFitGloss(btn);
  }
}

// Loppuikkunan painikkeet eivät reagoi heti: väärän vastauksen tuplanapautus (tai kaksi Enteriä kirjoituspelissä) osui
// muuten samalla kohdalla avautuvaan Pelaa uudelleen -painikkeeseen, ja uusi peli alkoi ennen kuin tuloksen ehti nähdä
// (OnePlus Nord, testi 2026-11-21)
let peliOverAt = 0;
const PELI_OVER_GUARD = 1000;  // OnePlus Nord: kaksi nopeaa napautusta tuli 700 ms:n välein
function renderPeliOver(chosen, timeUp = false) {
  peliOverAt = performance.now();
  peliTimerStop();
  const T = pt(), run = peliRun, q = run.q, score = run.score, write = !!run.write;
  const styleKey = run.listen ? "listen" : run.dict ? "dict" : write;
  const prevBest = peliTop(run.mode, styleKey, peliSamiOf(run), peliRunLives(run))[0]?.score ?? 0;
  // 0 pistettä ei ole tulos (käyttäjätesti 2026-11-30: nollapeli nousi kultakorokkeelle)
  if (score > 0 && !run.review) peliAddTop(run.mode, score, styleKey, peliSamiOf(run), peliRunLives(run));
  if (!timeUp || (q && q.misses)) peliLog(run, q, false);  // aika loppui sanaan, jossa oli jo virhe: sekin tuloksiin
  if ((run.maxLives || 1) > 1) { run.lives = 0; peliUpdateHearts(); }
  const isNew = !run.review && score > 0 && score > prevBest;
  const res = pokClose(run, false), R = run.round, P = pokT(), title = timeUp ? T.timeUp : R && (run.maxLives || 1) > 1 ? P.livesOut : T.over;
  const cup = res.got[res.got.length - 1];
  pokLastRun = run;
  // Vastaukset näkyvissä: valittu väärä punaisella, oikea vihreällä
  for (const b of document.querySelectorAll(".peli-opt")) {
    b.disabled = true;
    if (b.dataset.o === q.answer) peliMark(b, true);
    else if (b.dataset.o === chosen) peliMark(b, false);
  }
  const mode = run.mode;
  peliSrSay(`${title}. ${R ? P.right(R.good.length, pokN(run)) : T.score(score)}${cup ? `. ${P.name[cup]}` : ""}`);  // pelin loppu ruudunlukijalle (Windows-testi 18.12.)
  peliOverInfo = { run, score, isNew, timeUp, best: Math.max(score, prevBest), date: new Date() };  // Jaa tulos (peliShare)
  peliRun = null;
  peliStore.set("satni-peli-run", null);
  const sheet = document.createElement("div");
  sheet.className = "peli-sheet";
  const sheetColor = PELI_MODES.find((m) => m.id === mode).color;
  sheet.style.setProperty("--tc", `var(--flag-${sheetColor})`);
  sheet.style.setProperty("--tb", `var(--btn-${sheetColor})`);
  sheet.innerHTML = `<div class="peli-sheet-in" role="dialog" aria-label="${esc(title)}">` +
    (R ? `<div class="peli-ring pok-ring"><b>${R.good.length}/${pokN(run)}</b><span>${esc(P.rightWord)}</span></div>`
      : `<div class="peli-ring"><b>${score}</b><span>${esc((write ? T.points : T.score)(score).replace(/^\d+\s*/, ""))}</span></div>`) +
    `<h3>${esc(title)}${isNew ? ` <span class="peli-new">${PELI_CUP}${esc(T.newBest)}</span>` : ""}</h3>` +
    (timeUp ? "" : `<p class="peli-correct">${esc(write ? T.youWrote : T.youAnswered)} <s${q.toSme ? ` lang="${peliSL(run)}"` : ""}>${esc(peliClockText(q, chosen))}</s> · ${esc(T.correctWas)} <b${q.toSme ? ` lang="${peliSL(run)}"` : ""}>${esc(peliClockText(q, q.answer))}</b></p>`) +
    // Minuutit 20-40 saameksi puolesta tunnista: vihje, jos virhe osui sellaiseen aikaan (käyttäjä 2026-11-23)
    (!timeUp && q.kg && peliKgWhy(q, chosen) ? `<p class="peli-cltip"><b lang="se">${esc(chosen)}</b> ${peliKgWhy(q, chosen)}</p>` : "") +
    (!timeUp && q.kg ? `<p class="peli-cltip"><b lang="se">${esc(q.answer)}</b> = ${esc(peliKgLabel(q).cell)}${peliKgLabel(q).qw ? ` · <span lang="se">${esc(peliKgLabel(q).qw)}</span>` : ""}</p>` + peliKgRule(q).replace(/<p class="kg-auto">.*?<\/p>/, "") : "") +
    (!timeUp && q.gap ? `<p class="peli-cltip"><b lang="se">${esc(q.sme)}</b> ${esc(q.prompt)}</p>` + (peliGapWhy(q, chosen) ? `<p class="peli-cltip">${peliGapWhyHtml(q, chosen)}</p>` : "") : "") +
    (!timeUp && q.clock && [20, 25, 35, 40].includes(q.clock[1]) ? `<p class="peli-cltip">${esc(t("harjClockTip"))}</p>` : "") +
    (cup ? `<p class="pok-new">${esc(P.name[cup])}! <span aria-hidden="true">🎉</span></p>` : "") + pokEndHtml(res, run.review ? 0 : Math.max(score, prevBest)) +
    `<div class="peli-actions"><button type="button" class="peli-primary" data-act="again" data-mode="${mode}">${esc(T.again)}</button>` + pokReviewBtn(run) +
    `<div class="peli-row"><button type="button" class="peli-secondary" data-act="menu">${esc(T.menu)}</button>` +
    (score > 0 ? `<button type="button" class="peli-secondary peli-share" data-act="share">${PELI_SHARE}${esc(p2t().share)}</button>`
      : `<button type="button" class="peli-secondary" data-act="home">${esc(T.home)}</button>`) + `</div></div>` +
    (PELI_LIST[mode] ? `<p class="peli-list-link"><button type="button" class="link-btn" data-act="open-list" data-list="${PELI_LIST[mode]}">📖 ${esc(T.seeList)}</button></p>` : "") +
    peliPlayedHtml(run, T) +
    `<p class="peli-report"><a href="#" class="report-link peli-report-link"><span aria-hidden="true">⚑</span> ${esc(T.report)}</a></p></div>`;
  $("peli-body").querySelector(":scope > .peli-report")?.remove();
  document.querySelector(".pw-in")?.blur();  // näppäimistö alas, tulokset näkyviin
  document.querySelector(".peli-splash")?.remove();
  $("peli-body").appendChild(sheet);
  sheet.querySelector(".peli-primary").focus({ preventScroll: true });
}

// Kesken jääneet pelit pelityypeittäin (tyyli, kuuntelu ja saamen kieli avaimessa): uuden pelin aloitus ei hävitä toista
// Elämien määrä kuuluu avaimeen: kolmen elämän kesken jäänyt peli ei jatku, kun valintana on yksi yritys (yötesti 01.12.)
const peliPausedKey = (r) => `${r.mode}|${r.write ? 1 : 0}|${r.listen ? 1 : 0}|${r.sami || "sme"}|${r.maxLives || 1}` + (r.dict ? "|d" : "") + (r.timed ? "|t" : "") + (r.review ? "|k" : "");
// Valikon nykyisten valintojen avain (tyyli, kuuntelu, kieli, elämät)
const peliMenuKey = (mode, sami = peliMenuSami()) => peliPausedKey({ mode, write: peliWrite, listen: peliListenOn(sami), dict: peliDictOn(sami), timed: peliTimed, sami, maxLives: peliTimed ? 1 : peliLives() });
const peliPaused = () => peliStore.get("satni-peli-paused", {}) || {};
function peliStart(mode) {
  if (typeof harjLoadIndex === "function") harjLoadIndex();  // kerrattavien merkintä tuloksissa (harjoitus.json)
  // Tuntematon peli (yhdistetty tai poistettu, esim. vanha "travel"/"shop" 05.12.): valikko, ei kaatumista
  if (!PELI_MODES.some((m) => m.id === mode)) { renderPeliMenu(); return; }
  peliStopAudio();
  peliBusy = false;  // edellisen pelin peukalon ajastin ei estä uuden pelin vastauksia
  ppSulje();
  const paused = peliPaused();
  const key = peliMenuKey(mode);
  const curKey = peliRun?.q ? peliPausedKey(peliRun) : null;
  if (curKey === key) pokAbandon(peliRun);
  if (curKey && !peliRun.review) paused[curKey] = peliRun;
  const resume = paused[key];
  delete paused[key];
  peliStore.set("satni-peli-paused", paused);
  // Jatketaan muistiin jäänyttä peliä, ellei se ole juuri tämä käynnissä oleva (silloin Uusi peli aloittaa alusta)
  if (resume?.q && curKey !== key) { peliRun = resume; peliSave(); renderPeliQuestion(); return; }
  const lives = peliTimed ? 1 : peliLives();
  peliRun = { mode, score: 0, deck: [], pos: 0, q: null, write: peliWrite, listen: peliListenOn(), dict: peliDictOn(), sami: peliMenuSami(), lives, maxLives: lives, log: [],
    ...(peliTimed ? { timed: true, left: PELI_TIME, combo: 0 } : {}) };
  peliRun.round = pokNewRound(peliRun);
  peliRun.q = peliQuestion(peliRun);
  if (!peliRun.q) { peliRun = null; peliSave(); renderPeliMenu(); return; }
  peliSave();
  renderPeliQuestion();
}
const peliSave = () => (peliRun?.day ? ppTalleta(peliRun) : peliStore.set("satni-peli-run", peliRun));

let peliAudio = null;
function peliStopAudio() {
  if (!peliAudio) return;
  peliAudio.vpStop?.();
  peliAudio.pause();
  peliAudio.removeAttribute("src");
  peliAudio.load();
  peliAudio = null;
}
// Kellonaika vastauksen jälkeen: vain aika saameksi (käyttäjä 29.12.: ei enää "Riekta, dat lei …" -lauseita missään pelissä)
function peliClockAnswer(q) {
  if (!q.clock || q.listen || !canOpus || peliMuted()) return;
  peliStopAudio();
  peliAudio = satniVoicedAudio(`audio/w/kello-${q.voice}-sme.ogg`, (v) => `audio/w/kello-${q.voice}-sme-${v}.ogg`);
  peliAudio.play().catch(() => {});
}
// Sanan ääni muissakin peleissä (käyttäjä 05.12., 1.4.0): saamenkielinen kysymys soi kysymyksen tullessa ja oikea
// vastaus vastaamisen jälkeen (myös pelin päättyessä). Vain sovelluksen mukana tuleva äänite valitulla äänellä (ei
// verkkoa) ja vain pohjoissaame; ei Guldalin (oma soitto) eikä kellon (peliClockAnswer) kanssa.
// Mykistys koskee tätäkin. peliNext odottaa äänen loppuun.
function peliWordAudio(q) {
  // Aloittelija ja Edistynyt aina äänettömiä (käyttäjä 05.12.): vain osalla niiden sanoista on äänite, ja satunnainen ääni olisi epätasainen
  if (q?.gap) { if (!peliMuted()) peliGapSay(q.answer); return; }
  if (!q || q.kg || q.hear || q.clock || peliMuted() || !canOpus || !peliRun || peliSamiOf(peliRun) !== "sme") return;
  // Omat listat (käyttäjä 13.12.: laitteelle ladattu ääni ei soinut pelissä): sanakirjan sanojen ladatut ääntämiset ja
  // listaa varten haetut äänet, kuten harjoituksessa; vain laitteelta, ei verkkoa
  const own = String(peliRun.mode).startsWith("oma-");
  if (!peliHasAudio(q.sme)) { if (own) peliLocalAudio(q.sme); return; }
  if (PELI_MODES.find((m) => m.id === peliRun.mode)?.group === "words") return;
  peliStopAudio();
  peliAudio = window.sayAudio(peliVoiceName(), q.sme);  // ladattu Máhtte/Sunná välimuistista (aanipaketit.js)
  peliAudio.play().catch(() => {});
}
// Laitteella oleva ääni: Audio heti (peliNext odottaa sen loppumista), lähde haetaan välimuistista; puuttuessa error,
// jolloin peli jatkaa ilman odotusta
function peliLocalAudio(sme) {
  peliStopAudio();
  const a = new Audio();
  let dead = false, url = null;
  a.vpStop = () => { dead = true; };
  const free = () => { if (url) { URL.revokeObjectURL(url); url = null; } };
  a.addEventListener("ended", free); a.addEventListener("error", free);
  peliAudio = a;
  (async () => {
    const voice = (typeof VOICES !== "undefined" && VOICES[settings.voice]) || "biret";
    let b = window.swBlob ? await window.swBlob(peliVoiceName(), sme) : null;
    if (!b && typeof caches !== "undefined") {
      try { const r = await (await caches.open("satni-tts")).match(`tts-cache/${voice}/${encodeURIComponent(sme)}`); if (r) b = await r.blob(); } catch (e) { /* ei välimuistia */ }
    }
    // Valitulla äänellä ei ladattua ääntämistä: toinen laitteella oleva ääni, koska kuuntelupeli tarjosi sanan sen vuoksi
    // (swLocalChecker katsoo kaikki äänet; julkaisutesti 16.12.: Sunná valittuna ja omat ääntämiset vain Biretillä -> hiljaista)
    if (!b) for (const v of ["biret", "mahtte", "sunna"].filter((x) => x !== voice && x !== peliVoiceName())) {
      if (window.swBlob) { try { b = await window.swBlob(v, sme); } catch (e) { b = null; } }
      if (!b && typeof caches !== "undefined") {
        try { const r = await (await caches.open("satni-tts")).match(`tts-cache/${v}/${encodeURIComponent(sme)}`); if (r) b = await r.blob(); } catch (e) { /* ei välimuistia */ }
      }
      if (b) break;
    }
    if (dead) return;
    if (!b) { a.dispatchEvent(new Event("error")); return; }
    url = URL.createObjectURL(b); a.src = url;
    a.play().catch(() => {});
  })();
}

// Väärä vastaus, kun elämiä on jäljellä: elämä pois, sama sana jatkuu (palauttaa true). Ääntä ei soiteta, koska
// se kertoisi oikean vastauksen.
function peliLoseLife() {
  const run = peliRun;
  // 60 sekunnin haaste: väärä vastaus vie 3 s, sama sana jatkuu
  if (run && run.timed) { run.left = Math.max(0, run.left - PELI_PENALTY); run.combo = 0; run.q.misses = (run.q.misses || 0) + 1; peliTimerFlash("−3 s", false); peliTimerShow(); return true; }
  if (run?.round) run.round.miss++;  // menetetty elämä on virhe, vaikka sana menisi sitten oikein
  if (!run || (run.lives || 1) <= 1) return false;
  run.lives--;
  run.q.misses = (run.q.misses || 0) + 1;
  peliUpdateHearts();
  const el = document.querySelector(".peli-pill.lives");
  if (el) { el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); }
  return true;
}
// --- 60 sekunnin haaste: aika kuluu vain kysymyksen näkyessä (ei vastauksen peukalon, valikon, sanakortin eikä
// taustalla ollessa); väärä −3 s, viisi oikein peräkkäin ensimmäisellä yrityksellä +2 s ---
let peliTimerId = 0, peliTimerLast = 0, peliTimerSaved = 0;
function peliTimedRight(q) {
  const run = peliRun;
  if (!run || !run.timed) return;
  run.combo = q.misses ? 0 : (run.combo || 0) + 1;
  if (run.combo && run.combo % 5 === 0) { run.left += PELI_BONUS; peliTimerFlash("+2 s", true); peliTimerShow(); }
}
function peliTimerStop() { clearInterval(peliTimerId); peliTimerId = 0; }
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && peliRun?.timed && document.querySelector(".peli-play .peli-tbar")) peliTimerStart(); });
function peliTimerStart() {
  if (!peliRun || !peliRun.timed) return peliTimerStop();
  peliTimerLast = performance.now();
  if (!peliTimerId) peliTimerId = setInterval(peliTimerTick, 200);
  peliTimerShow();
}
function peliTimerTick() {
  const run = peliRun, now = performance.now(), dt = now - peliTimerLast;
  peliTimerLast = now;
  if (!run || !run.timed) return peliTimerStop();
  const playing = !$("peli-view").hidden && !$("peli-back").hidden && document.visibilityState === "visible" && !peliBusy && !peliSheetOpen() && !!document.querySelector(".peli-play .peli-tbar");
  // Peukalon aikana (peliBusy) odotetaan; muuten ajastin pysähtyy kokonaan (valikko, sanakortti, tausta) ja käynnistyy
  // uudelleen, kun kysymys piirretään tai sovellus palaa näkyviin (testi 06.12.: väli pyöri turhaan valikossa)
  if (!playing) { if (!peliBusy) peliTimerStop(); return; }
  run.left = Math.max(0, run.left - Math.min(dt, 1000));
  peliTimerShow();
  if (now - peliTimerSaved > 1000) { peliTimerSaved = now; peliSave(); }
  if (run.left <= 0) { peliTimerStop(); document.querySelector(".pw-in")?.blur(); renderPeliOver(null, true); }
}
function peliTimerShow() {
  const run = peliRun;
  if (!run || !run.timed) return;
  const bar = document.querySelector(".peli-tbar i"), pill = document.querySelector(".peli-pill.timer b");
  if (bar) { bar.style.transform = `scaleX(${Math.min(1, run.left / PELI_TIME)})`; bar.parentElement.classList.toggle("low", run.left < 10000); }
  if (pill) pill.textContent = Math.ceil(run.left / 1000);
}
function peliTimerFlash(txt, good) {
  const el = document.querySelector(".peli-pill.timer");
  if (!el) return;
  el.querySelector(".pt-fx")?.remove();
  el.insertAdjacentHTML("beforeend", `<span class="pt-fx ${good ? "good" : "bad"}" aria-hidden="true">${txt}</span>`);
  el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake");
}
const PELI_CLOCK_ICON = PI('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5"/>');
const peliTimerPill = (run) => (run && run.timed ? `<span class="peli-pill timer" title="${esc(pt().timeLeft)}"><span class="pt-ico">${PELI_CLOCK_ICON}</span><b>${Math.ceil(run.left / 1000)}</b></span>` : "");
const peliTimerBar = (run) => (run && run.timed ? `<div class="peli-tbar" role="progressbar" aria-label="${esc(pt().timeLeft)}"><i style="transform:scaleX(${Math.min(1, run.left / PELI_TIME)})"></i></div>` : "");

// ← toimii heti myös uuden kysymyksen vaihtuessa (B170-322); pelin ensimmäisen kysymyksen kohdalla tuplanapautuksen suoja jää
let peliJatkoRun = null;
function peliJatkuu() { window.peliTakaisinHeti = peliJatkoRun === peliRun; peliJatkoRun = peliRun; }
function peliAnswer(btn) {
  if (peliBusy || !peliRun || performance.now() - peliShownAt < 450) return;
  const q = peliRun.q;
  if (btn.dataset.o !== q.answer && peliLoseLife()) {
    // Kohdistus seuraavaan vielä valittavaan vaihtoehtoon ennen poistoa käytöstä (QoL 18.12.: näppäimistö putosi sivulle)
    if (document.activeElement === btn) {
      const all = [...btn.parentElement.querySelectorAll("button[data-o]")], i = all.indexOf(btn);
      [...all.slice(i + 1), ...all.slice(0, i)].find((b) => !b.disabled)?.focus({ preventScroll: true });
    }
    btn.disabled = true;
    peliMark(btn, false);
    if (q.gap) peliGapShowWhy(q, btn.dataset.o);
    peliSrSay((peliRun.timed || peliRun.day ? pt().srWrong : `${pt().srWrong}. ${pt().livesLeft(peliRun.lives)}`) + (q.gap ? `. ${peliGapWhyText(q, btn.dataset.o)}` : ""));
    (q.wrong ||= []).push(btn.dataset.o);
    peliSave();
    return;
  }
  peliClockAnswer(q);
  if (btn.dataset.o !== q.answer || q.toSme) peliWordAudio(q);
  if (btn.dataset.o === q.answer) {
    peliBusy = true;
    peliMark(btn, true);
    if (q.gap) { peliGapFill(q); peliSrSay(`${pt().srRight}: ${q.sme}`); } else if (q.place) peliPlaceResult(q); else peliSplash(q);
    // Piste vain ilman väärää yritystä (Motorola 18.12.: väärä vastaus vei elämän ja oikea antoi silti täyden pisteen);
    // sana menee pelin sanoihin väärin menneenä, jotta sen voi kerrata
    const clean = !q.wrong?.length;
    peliLog(peliRun, q, clean);
    if (clean) peliRun.score++;
    peliTimedRight(q);
    const s = document.querySelector(".peli-score");
    if (s && clean) { s.textContent = peliRun.score; s.classList.remove("pop"); void s.offsetWidth; s.classList.add("pop"); }
    // Seuraava kysymys vasta, kun sana on soinut loppuun (enintään 3,5 s), muuten ääni puhuisi edellisestä
    // sanasta uuden kysymyksen aikana
    if (q.place && !peliRun.timed) { q.done = true; peliSave(); return peliNext(q, Infinity); }  // Seuraava-painike
    peliNext(q, q.kg ? 5000 : q.gap || q.place ? 1500 : 1000);
  } else {
    renderPeliOver(btn.dataset.o);
  }
}

// Seuraava kysymys vasta, kun sana on soinut loppuun (enintään 3,5 s) ja peukalo on näkynyt (wait ms).
// Vain tämän kysymyksen ajastimet: edellisen kysymyksen 3,5 s:n varmistus ei saa ohittaa uutta peukaloa.
let peliNextNow = null;  // Taivutus: napautus säännön päällä vie heti seuraavaan kysymykseen
function peliNext(answered, wait) {
  const next = (quiet) => {
    if (!peliBusy || (peliRun && peliRun.q !== answered)) return;
    // Pelin ⚙-arkki auki palautteen aikana: seuraava kysymys vasta arkin sulkeuduttua (Windows-testi 18.12.: arkki katosi)
    if ($("peli-body").querySelector(".peli-gset")) { window.peliAfterSet = () => next(quiet); return; }
    peliBusy = false;
    if (!peliRun) return;
    if (!pokAdvance(quiet === true)) { if (quiet !== true) renderPeliMenu(); return; }
    if (quiet !== true && peliRun) renderPeliQuestion();
  };
  peliNextNow = next;
  if (wait === Infinity) return;
  if (peliAudio && !peliAudio.ended && !peliAudio.error && !peliMuted()) {  // jo loppuun soinutta kysymyksen sanaa ei odoteta
    const t0 = performance.now();
    peliAudio.addEventListener("ended", () => setTimeout(next, Math.max(250, wait - (performance.now() - t0))), { once: true });
    peliAudio.addEventListener("error", () => setTimeout(next, Math.max(0, wait - (performance.now() - t0))), { once: true });
    setTimeout(next, Math.max(3500, wait));
  } else {
    setTimeout(next, wait);
  }
}

// --- Čále: kirjoita sana saameksi ---
// Pisteet: 3 ilman vihjeitä, jokainen vihje -1; puuttuvat tarkkeet (cahci → čáhci) -1; ei koskaan alle nollan.
// Vihjeet heikoimmasta: kirjainten määrä, ensimmäinen kirjain, Biret sanoo sanan (Divvunin puhepalvelu: vaatii verkon
// tai aiemmin kuullun sanan; jos ääni ei onnistu, vihje ei maksa).
const PELI_FOLD = { á: "a", â: "a", ä: "a", č: "c", đ: "d", ŋ: "n", š: "s", ŧ: "t", ž: "z" };
// Pitkät sanat näytöllä pehmein tavuviivoin (minipeli.py: data.hy), jotta ne katkeavat oikeasta kohdasta
// (kolmas-kymmenes-ensimmäinen); vastausten tarkistus käyttää alkuperäisiä sanoja
const kieliHy = (s) => s.replace(/^(Davvi|Anarâš)(?=\p{Ll}{5})/u, "$1\u00AD");  // isolla fontilla Davvi-sámegiella, ei Davvisámegiell/a (B170-110)
const PELI_HY_OMAT = new Map("skábma|mánnu meahcce|spiidni risengryns|grøt pepperkake|hus søtpotet|grateng musikk|instrument congratu|lations".split(" ").map((w) => [w.replace("|", ""), w.replace("|", "\u00AD")]));  // norja, englanti ja aineistosta puuttuvat
const peliHy = (s) => (peli && peli.hy ? String(s).replace(/[^\s,;/()]+/g, (w) => (peli.hy[w] || PELI_HY_OMAT.get(w) || w).replace(/tele\u00AD?f\u00AD?ov(?=dna|vn|dn)/u, "tele\u00ADfov")) : String(s));
// Taivutusmuodot puuttuvat tavutuslistasta: pehmeä tavuviiva yhden konsonantin tai kaksoiskonsonantin kohdalle (hál-le-mas); epävarmat yhtymät jäävät väliin (B170-188)
const peliHySme = (s) => s.replace(/[^\s,;/()\u00AD-]{7,}/g, (w) => (w.replace(/(?<=[aáeiouyäöåâ])([bcčdđfghjklmnŋprsštŧvzž])(?=[aáeiouyäöåâ])/giu, "\u00AD$1").replace(/(?<=[aáeiouyäöåâ])([bcčdđfghjklmnŋprsštŧvzž])\1(?=[aáeiouyäöåâ])/giu, "$1\u00AD$1").replace(/^(.)\u00AD/u, "$1").replace(/\u00AD(.{1,2})$/u, "$1")));
const peliNorm = (s) => s.normalize("NFC").toLowerCase().replace(/[’ʼ´`]/g, "'").replace(/\s+/g, " ").trim().replace(/[?!.]+$/, "");
const peliFold = (s) => s.replace(/[áâäčđŋšŧž]/g, (c) => PELI_FOLD[c]);
const peliPoints = (q, r) => Math.max(0, 3 - q.hints - (r.almost ? 1 : 0) - (r.related ? 1 : 0));

// { ok, almost, related, word }: oikein, tarkkeet puuttuvat, lähellä (vain osa merkityksistä) tai väärin;
// null, jos kenttä on tyhjä
function peliCheck(q, typed) {
  const t = peliNorm(typed);
  if (!t) return null;
  for (const [list, related] of [[q.accept, false], [q.related || [], true]]) {
    const n = list.map(peliNorm);
    let i = n.indexOf(t);
    if (i >= 0) return { ok: true, related, word: list[i], typed: t };
    i = n.findIndex((a) => peliFold(a) === peliFold(t));
    if (i >= 0) return { ok: true, almost: true, related, word: list[i], typed: t };
  }
  return { ok: false };
}

// Kirjainrivi: oletuksena näkyvissä; piiloutuu itsestään, kun käyttäjä kirjoittaa saamen kirjaimen omalla näppäimistöllään.
// Käsin valittu näytä/piilota (satni-peli-keys: "show" | "hide") voittaa automaattisen.
const peliKeysShown = () => { const m = peliStore.get("satni-peli-keys", null); return m ? m === "show" : !peliStore.get("satni-peli-kbd", false); };

// Taivutus: vihjeinä Kieliopin vaiheet (enintään kaksi) ja lopuksi koko muoto
const peliKgLevels = (q) => (q.kgSteps || []).length + 1;
function peliHintHtml(q) {
  const T = pt();
  if (!q.hints) return "";
  if (q.kg) {
    const steps = (q.kgSteps || []).slice(0, q.hints).map((x) => `<p class="kg-step">${x}</p>`).join("");
    return steps + (q.hints >= peliKgLevels(q) ? `<p class="kg-step">${esc(T.kgForm)} <b lang="se">${esc(q.answer)}</b></p>` : "");
  }
  const word = q.gap ? q.answer : q.sme;
  const cells = [...word].map((c, i) => c === " " ? '<span class="gap"></span>' : `<span>${q.hints >= 2 && i === 0 ? esc(c) : "&nbsp;"}</span>`).join("");
  return `<div class="pw-pattern" lang="${peliSL()}" aria-label="${esc(T.letters(word.replace(/ /g, "").length))}">${cells}</div>` +
    `<p class="pw-len">${esc(T.letters(word.replace(/ /g, "").length))}</p>`;
}

function peliHintButton(q) {
  const T = pt(), max = PELI_SAMI[peliSamiOf(peliRun)].hints;
  if (q.kg) {
    if (q.hints >= peliKgLevels(q)) return "";
    const label = q.hints === peliKgLevels(q) - 1 ? T.kgHints[2] : T.kgHints[q.hints ? 1 : 0];
    return `<button type="button" class="peli-secondary pw-hint-btn" data-act="hint">💡 ${esc(label)} <span class="pw-cost">−1</span></button>`;
  }
  if (q.hints >= max && max < 3) return "";  // inarinsaame: ei kuunteluvihjettä
  if ((q.dict || q.gap) && q.hints >= 2) return "";  // Sanelu: sana kuuluu jo yläosan painikkeesta
  if (q.hints >= 3) return `<button type="button" class="peli-secondary pw-hint-btn" data-act="listen">🔊 ${esc(T.listenAgain)}</button>`;
  return `<button type="button" class="peli-secondary pw-hint-btn" data-act="hint">💡 ${esc(T.hints[q.hints])} <span class="pw-cost">−1</span></button>`;
}

function renderPeliWrite() {
  // Peli on jo päättynyt (tulosikkuna auki, alla kirjoitusnäkymä): näppäimistön näytä/piilota ei piirrä tyhjää peliä (testi 2026-12-03)
  if (!peliRun || !peliRun.q) return;
  const T = pt(), run = peliRun, q = run.q;
  const color = PELI_MODES.find((m) => m.id === run.mode).color;
  peliHead(peliHeadShort(run.mode), true);
  // Saamen kirjaimet ja näppäimistöohje ?-painikkeen takana (käyttäjä 06.12., malli B); auki/kiinni muistetaan
  const help = peliStore.get("satni-peli-help", false);
  const helpPanel = `<div class="pw-help" id="pw-help"${help ? "" : " hidden"}>` +
    `<div class="pw-letters" role="group" aria-label="${esc(T.keys)}" style="--keys:${PELI_SAMI[peliSamiOf(run)].keys.length}">${PELI_SAMI[peliSamiOf(run)].keys.map((k) => `<button type="button" class="pw-key" data-key="${k}" lang="${peliSL(run)}">${k}</button>`).join("")}</div>` +
    `<p class="pw-tip"><span>⌨️</span><span>${esc(T.kbdTip)} <a href="${/Android/i.test(navigator.userAgent)
      ? "https://divvun.no/en/keyboards/installation_android.html" : "https://divvun.no/en/keyboards/mobileindex.html"}" target="_blank" rel="noopener">${esc(T.kbdLink)} ↗</a></span></p></div>`;
  const qm = `<button type="button" class="pw-qm" data-act="pw-help" aria-expanded="${help}" aria-controls="pw-help" aria-label="${esc(T.keys)}" title="${esc(T.keys)}">?</button>`;
  $("peli-body").innerHTML = `<div class="peli-play${q.gap ? " gap" : q.pic ? " kuva" : ""}" style="--tc: var(--flag-${color}); --tb: var(--btn-${color})">` +
    `<div class="peli-stage compact pw-stage"><div class="peli-meta">` +
    `<span class="peli-pill streak" title="${esc(T.points(run.score))}"><span class="sr-only">${esc(T.streak)}: </span>${PELI_FLAME}<b class="peli-score">${run.score}</b></span>` +
    `<span class="peli-pill best" title="${esc(T.best)}"><span class="sr-only">${esc(T.best)}: </span>${PELI_CUP}<b>${peliTop(run.mode, run.dict ? "dict" : true, peliSamiOf(run), peliRunLives(run))[0]?.score ?? 0}</b></span>${peliHearts(run)}${peliTimerPill(run)}</div>` + peliTimerBar(run) +
    (q.clock ? peliClockStage(q, T) : q.kg ? peliKgStage(q, T) : q.gap ? peliGapStage(q, T)
      : q.dict ? `<p class="peli-q">${esc(T.askDict)}</p><button type="button" class="peli-hear" data-act="hear" aria-label="${esc(T.replay)}" title="${esc(T.replay)}">${PELI_SOUND_ON}</button>`
      : q.pic ? `<p class="peli-q">${esc(T.askPic)}</p><img class="peli-pic" src="${peliPicSrc(q.sme)}" alt="${esc(`${T.pic}: ${q.prompt}`)}" width="420" height="420" draggable="false">`
      : `<p class="peli-q">${esc(T.askWrite(T.inLang[peliSamiOf(run)]))}</p><p class="peli-word">${esc(peliHy(q.prompt))}</p>`) +
    `<div class="pw-hint" aria-live="polite">${peliHintHtml(q)}</div><div class="pw-ft"><div class="pw-tools">${peliHintButton(q)}</div>${qm}</div></div>` +
    `<form class="pw-form" autocomplete="off"><input class="pw-in" type="text" lang="${peliSL(run)}" autocomplete="off" autocapitalize="none" autocorrect="off" ` +
    `spellcheck="false" enterkeyhint="go" aria-label="${esc(T.inputLabel)}"><button type="submit" class="peli-primary pw-check">${esc(T.check)}</button></form>` +
    helpPanel + `</div>` +
    `<p class="peli-report">${peliPrevLink(run, T)}<a href="#" class="report-link peli-report-link"><span aria-hidden="true">⚑</span> ${esc(T.report)}</a></p>`;
  const inp = document.querySelector(".pw-in");
  inp.addEventListener("input", (e) => {
    // Saamen kirjain omalta näppäimistöltä: kirjainriviä ei enää tarvita (ellei käyttäjä ole valinnut toisin)
    if (e.isTrusted && e.data && /[áâäčđŋšŧž]/i.test(e.data) && !peliStore.get("satni-peli-kbd", false)) {
      peliStore.set("satni-peli-kbd", true);
    }
  });
  peliMetaToHead();
  peliShownAt = performance.now(); tapGuard(450); peliJatkuu();
  peliClockSay(q);
  if (q.dict) peliHear(q);
  peliTimerStart();
  inp.focus({ preventScroll: true });
  if (q.gap) peliGapSee(".peli-q");
}

function peliInsertKey(k) {
  const inp = document.querySelector(".pw-in");
  if (!inp || inp.disabled) return;
  const a = inp.selectionStart ?? inp.value.length, b = inp.selectionEnd ?? a;
  inp.setRangeText(k, a, b, "end");
  inp.focus({ preventScroll: true });
}

// Oikea kirjoitusasu, korjatut kirjaimet korostettuna (cahci → čáhci)
function peliDiffHtml(word, typed) {
  const w = [...peliNorm(word)], t = [...typed];
  if (w.length !== t.length) return esc(word);
  return w.map((c, i) => (c !== t[i] ? `<mark>${esc(c)}</mark>` : esc(c))).join("");
}

function peliSubmit() {
  if (performance.now() - peliShownAt < 450) return;  // uusi kysymys juuri tullut (animaatio, käyttäjä 06.12.)
  if (peliBusy || !peliRun || !peliRun.q?.write) return;
  const q = peliRun.q, inp = document.querySelector(".pw-in");
  const r = peliCheck(q, inp.value);
  if (!r) { inp.focus(); return; }
  // Sama väärä vastaus uudelleen (Enter toistuvasti): ei uutta elämän menetystä (AppImage-testi 18.12.: kolme Enteriä päätti pelin)
  if (!r.ok && q.lastWrong != null && q.lastWrong === inp.value.trim()) { inp.select(); return; }
  if (!r.ok) q.lastWrong = inp.value.trim();
  if (!r.ok && peliLoseLife()) {
    if (q.gap) peliGapShowWhy(q, inp.value);
    peliSrSay((peliRun.timed ? pt().srWrong : `${pt().srWrong}. ${pt().livesLeft(peliRun.lives)}`) + (q.gap && peliGapWhy(q, inp.value) ? `. ${peliGapWhyText(q, inp.value)}` : ""));
    // Taivutus: kirjoitettu muoto on toinen sija tai persoona -> sen nimi ja kysymyssanat (mockup D)
    if (q.kg) {
      const why = peliKgWhy(q, inp.value.trim()), box = document.querySelector(".pw-hint");
      box?.querySelector(".kg-why")?.remove();
      box?.insertAdjacentHTML("afterbegin", `<p class="kg-why"><b lang="se">${esc(inp.value.trim())}</b> ${why}<br>${esc(pt().kgRetry)}</p>`);
    }
    // Sama sana uudelleen: kenttä punaisena hetken, kirjoitettu teksti valittuna korjattavaksi
    inp.classList.remove("wrong"); void inp.offsetWidth; inp.classList.add("wrong");
    setTimeout(() => { inp.classList.remove("wrong"); inp.select(); }, 900);
    peliSave();
    return;
  }
  peliClockAnswer(q);
  peliWordAudio(q);
  if (!r.ok) {
    inp.classList.add("wrong");
    inp.disabled = true;
    return renderPeliOver(inp.value.trim());
  }
  // Väärän yrityksen jälkeen 0 pistettä kuten valintapelissä (käyttäjä 18.12.); sana pelin sanoihin väärin menneenä
  const clean = !q.misses;
  peliLog(peliRun, q, clean);
  peliSrSay(`${pt().srRight}: ${q.sme}`);  // kirjoituspelin oikea vastaus ruudunlukijalle (Windows-testi 18.12.: vanha "Väärin" jäi)
  peliTimedRight(q);
  const pts = clean ? peliPoints(q, r) : 0;
  peliBusy = true;
  inp.disabled = true;
  inp.classList.add(r.almost ? "almost" : "right");
  inp.blur();
  peliRun.score += pts;
  const s = document.querySelector(".peli-score");
  if (s) { s.textContent = peliRun.score; s.classList.remove("pop"); void s.offsetWidth; s.classList.add("pop"); }
  // Puuttuva sana: oikea muoto aukkoon ja pisteet sen alle, lause jää näkyviin
  if (q.gap) {
    peliGapFill(q, `${r.almost ? `<span class="gap-almost">${esc(pt().almost)} <b lang="se">${peliDiffHtml(r.word, r.typed)}</b></span> ` : ""}<b class="gap-pts">+${pts}</b>`);
    return peliNext(q, r.almost ? 2400 : 1500);
  }
  const item = q.kg ? null : peliPool(peliRun.mode, peliSamiOf(peliRun)).find((w) => w[0] === q.sme);
  const ui = q.kg ? peliKgLabel(q).cell : item ? item[peliUi()] : "";
  const el = document.createElement("div");
  const soft = r.almost || r.related;
  el.className = "peli-splash" + (soft ? " almost" : "") + (q.kg ? " kg" : "");
  if (q.kg) { el.dataset.act = "kg-next"; el.dataset.t = performance.now(); } else el.setAttribute("aria-hidden", "true");
  // Lähellä: kirjoitettu sana (tarkkeet korjattuina) ja tähän paremmin sopiva sana
  const better = r.related ? `<span class="ps-better">${esc(pt().better)} <b lang="${peliSL()}">${esc(q.sme)}</b></span>` : "";
  el.innerHTML = `<div class="ps-in"><span class="ps-thumb">${soft ? "👌" : "👍"}</span>` +
    (soft ? `<span class="ps-almost">${esc(r.related ? pt().nearly : pt().almost)}</span>` : "") +
    `<b lang="${peliSL()}">${r.almost ? peliDiffHtml(r.word, r.typed) : esc(r.word)}</b>${better}<span class="ps-pts">+${pts}</span><span>${esc(ui)}</span>${q.kg ? peliKgRule(q) : ""}</div>`;
  document.querySelector(".peli-play")?.appendChild(el);
  peliNext(q, q.kg ? 5000 : r.related ? 3000 : r.almost ? 2400 : 1200);
}

let peliHintAt = 0;
async function peliHint(btn) {
  const q = peliRun?.q;
  if (!q || !q.write || peliBusy) return;
  // Tuplanapautus ei saa ottaa kahta vihjettä (kumpikin maksaa pisteen; testi 2026-11-21)
  if (performance.now() - peliHintAt < 600) return;
  peliHintAt = performance.now();
  if (q.kg ? q.hints < peliKgLevels(q) : q.hints < 2) {
    q.hints++;
    peliSave();
    document.querySelector(".pw-hint").innerHTML = peliHintHtml(q);
    btn.outerHTML = peliHintButton(q);
    document.querySelector(".pw-in")?.focus({ preventScroll: true });
    return;
  }
  // Kolmas vihje maksaa vain, jos ääni todella soi
  if (await peliSayWord(q.sme, btn) && peliRun?.q === q && q.hints < 3) {
    q.hints = 3;
    peliSave();
    document.querySelector(".pw-hint-btn").outerHTML = peliHintButton(q);
  }
}

// Toisella äänellä laitteelle tallennettu ääntäminen (ladatut sanaäänet tai välimuisti), tai null
async function peliOtherVoiceBlob(sme) {
  // Ohitetaan ääni, jolla ttsBlob juuri haki (asetuksen ääni). vpVoice() vaihtuu Biretiksi, jos valitun äänen
  // paketti puuttuu, jolloin Biretin tallennetut äänet jäivät kokeilematta (puhelintarkistus 18.12., MOT/NOT)
  const cur = (typeof VOICES !== "undefined" && VOICES[settings.voice]) || peliVoiceName();
  for (const v of ["biret", "mahtte", "sunna"].filter((x) => x !== cur)) {
    let b = null;
    if (window.swBlob) { try { b = await window.swBlob(v, sme); } catch (e) { b = null; } }
    if (!b && typeof caches !== "undefined") {
      try { const r = await (await caches.open("satni-tts")).match(`tts-cache/${v}/${encodeURIComponent(sme)}`); if (r) b = await r.blob(); } catch (e) { /* ei välimuistia */ }
    }
    if (b) return b;
  }
  return null;
}
async function peliSayWord(word, btn) {
  peliStopAudio();
  const signal = startTtsRequest();
  unlockTtsAudio();
  if (btn) btn.disabled = true;
  try {
    let blob = null;
    try { blob = await ttsBlob(word, signal); } catch (e) { if (signal.aborted || e.name === "AbortError") throw e; blob = null; }
    // Valitulla äänellä ei ääntä (ilman verkkoa): toisella äänellä tallennettu (puhelintesti 18.12.: Sunná valittuna, oman
    // listan äänet Biretillä -> "Ääni ei toiminut")
    if (!blob && !signal.aborted) blob = await peliOtherVoiceBlob(word);
    if (!blob) { if (signal.aborted) return null; if (navigator.onLine === false) return false; blob = await ttsBlob(word, signal); }
    if (!blob) return signal.aborted ? null : false;
    await playTtsBlob(blob);
    return true;
  } catch (e) {
    // Uusi soitto keskeytti tämän (Kuuntele uudelleen nopeasti peräkkäin): null, ei "ei ääntä" -virhettä (yötesti 27.11)
    if (signal.aborted || e.name === "AbortError") return null;
    toast(t("ttsFailed", e.message));
    return false;
  } finally {
    if (btn && btn.isConnected) btn.disabled = false;
  }
}

// --- Avaus ja sulkeminen ---
function peliAlkuun() {
  stopTts();
  // Listan Pelaa-reitiltä Takaisin kesken palautteen (👍), sitten Pelit-välilehti (Motorola-testi 16.12.): vanha palaute jäi
  // jumiin. Vastattu kysymys vaihtuu seuraavaan, ja valikko piirretään Jatka-painikkeineen.
  if (peliFromList && $("peli-view").hidden) {
    if (peliBusy && peliRun) { peliBusy = false; pokAdvance(true); }
    $("peli-back").hidden = true;
  }
  peliFromList = false;
  if ($("peli-back").hidden && !$("peli-body").querySelector(".peli-sheet:not(.pl-arkki)")) window.pmAlkuun?.();
  $("peli-view").hidden = false;
  overlayOpened();  // verkkoversion Takaisin sulkee pelin (app.js)
}
function openPeli() { peliAlkuun(); peliStartMenu(); }
let peliMenuFirst = null;
function peliStartMenu() {
  // Valikko piirretään heti datan latauduttua; omien listojen paikallisten äänten tarkistus kulkee taustalla ja piirtää
  // valikon uudelleen vain, jos sama valikko on yhä näkyvissä (puhelintesti 15.12.: odottaminen piirsi valikon jo
  // aloitetun pelin päälle, kun peli avattiin listan Pelaa-painikkeesta, Kokeile itse -oppaasta tai jaetusta linkistä)
  loadPeli().then(() => {
    peliLocalRefresh().then(() => {
      const first = $("peli-body").firstElementChild;
      if (first && first === peliMenuFirst && !$("peli-view").hidden && !peliInnerLayer() && !peliFromList) renderPeliMenu();
    });
    if (!peliRun) peliRun = peliStore.get("satni-peli-run", null);
    // Inarinsaamen keskeneräinen peli vain, jos inarinsaame on yhä käytössä asetuksissa
    // Kesken jäänyt peli näkyy valikon yläosassa Jatka-painikkeella (ei enää omana kysymysnäkymänään)
    // Peli ehti alkaa latauksen aikana (listan Pelaa, Kokeile itse, jaettu linkki): valikkoa ei piirretä sen päälle
    if (peliRun && !$("peli-back").hidden || peliSheetOpen() || window.peli2On?.()) {
      // Pelinäkymään palattiin kesken kysymyksen, ja kieli vaihtui välillä (yötesti 16.12.: Koti -> kieli englanniksi ->
      // Pelit näytti kysymyksen yhä suomeksi): kysymys uudelleen uudella kielellä (renderPeliQuestion -> peliRelang)
      const q = peliRun?.q;
      if (q && !peliFromList && !peliBusy && !peliSheetOpen() && !window.peli2On?.() && !q.clock && q.lang && q.lang !== sanastoLang() &&
          $("peli-body").querySelector(".peli-q")) renderPeliQuestion();
      return;
    }
    if (!(peliRun && peliRun.q && PELI_MODES.some((m) => m.id === peliRun.mode) && (peliSamiOf(peliRun) === "sme" || peliSamiEnabled()) && peliHasWords(peliRun))) peliRun = null;
    renderPeliMenu();
    peliMenuFirst = $("peli-body").firstElementChild;
  }).catch((e) => {
    // Oikea virhe talteen ja Yritä uudelleen (QoL2 11.12.: valikon piirtovirhekin näkyi sanakirjan latausvirheenä)
    console.error("openPeli", e);
    $("peli-body").innerHTML = `<p class="peli-err">${esc(t("gamesLoadFailed"))}</p><button type="button" class="chip-btn primary peli-retry">${esc(t("loadRetryBtn"))}</button>`;
    $("peli-body").querySelector(".peli-retry").onclick = () => { $("peli-body").textContent = ""; peliStartMenu(); };
  });
}
// Peli pystyasennossa (käyttäjä 2026-11-23): lukitus näkymän avautuessa ja vapautus sulkeutuessa, kulki se mitä
// reittiä tahansa (Sulje, Takaisin, Koti, toinen näkymä). Android: SatniApp.lockPortrait; asennettu verkkosovellus:
// Screen Orientation API (toimii vain koko näytön tilassa, muuten ohitetaan).
function peliOrientation() {
  const on = !$("peli-view").hidden;
  try { if (window.SatniApp && window.SatniApp.lockPortrait) return window.SatniApp.lockPortrait(on); } catch (e) { /* ei siltaa */ }
  try { if (on) screen.orientation?.lock?.("portrait").catch(() => {}); else screen.orientation?.unlock?.(); } catch (e) { /* ei tukea */ }
}
if ($("peli-view")) new MutationObserver(peliOrientation).observe($("peli-view"), { attributes: true, attributeFilter: ["hidden"] });
// Sanastojen Pelaa-painike (2026-11-23): peli auki suoraan listan tilaan (valittu pelitapa); jos tila ei ole käytössä
// valitulla saamen kielellä (kello inariksi), näkyy valikko
// Pelaa-reitti (käyttäjä 2026-11-24): Takaisin pelistä tai tulosruudusta suoraan listaan, ei pelivalikon kautta
// (Android ja verkko samoin). Valikkoon itse siirtynyt käyttäjä palaa taas tavalliseen järjestykseen.
let peliFromList = false;
const peliSheetOpen = () => !!$("peli-body").querySelector(".peli-sheet");
// Kerros pelin sisällä: käynnissä oleva peli tai tulosruutu (Takaisin vie pelivalikkoon); ei Pelaa-reitillä
const peliInnerLayer = () => !$("peli-view").hidden && !peliFromList && ((peliRun && !$("peli-back").hidden) || peliSheetOpen() || !!window.peli2On?.());
// Jaetun pelilinkin asetukset (#/peli/<tila>~w|l|c~i|s): pelityyli ja saamen kieli ennen pelin avausta
function peliApplyShared(opt) {
  const mem = opt.includes("m");
  if (mem || opt.includes("w") || opt.includes("l") || opt.includes("c")) {
    peliWrite = !mem && opt.includes("w"); peliListen = !mem && !peliWrite && opt.includes("l");
    peliStore.set("satni-peli-write", peliWrite); peliStore.set("satni-peli-listen", peliListen); peliStore.set("satni-peli-memory", mem);
    peliTimed = !mem && opt.includes("t"); peliStore.set("satni-peli-timed", peliTimed);
    if (peliWrite) { peliDict = opt.includes("d"); peliStore.set("satni-peli-dict", peliDict); }
    const z = opt.find((x) => /^z\d+$/.test(x));
    if (mem && z && typeof P2_SIZES !== "undefined" && P2_SIZES.includes(+z.slice(1))) peliStore.set("satni-p2-size", +z.slice(1));
  }
  if (opt.includes("i") && peliSamiEnabled()) peliStore.set("satni-peli-sami", "smn");
  else if (opt.includes("s")) peliStore.set("satni-peli-sami", "sme");
}
window.peliApplyShared = peliApplyShared;
// Jaettu peli auki suoraan (muistipeli tai sanapeli); tuntematon tai tälle valinnalle sopimaton aihe avaa valikon
function peliOpenShared(mode, opt) {
  peliApplyShared(opt);
  // Inarinsaame vasta, kun sen pelit on ladattu (B170-381: käynnistyksen jälkeen linkki avasi pohjoissaamen)
  if (!peli && opt.includes("i")) loadPeli().then(() => peliApplyShared(opt)).catch(() => {});
  openPeli();
  peliFromList = true;
  loadPeli().then(() => {
    // Peliä ei voi avata: Pelit-sivu, jossa Takaisin toimii tavallisesti
    if (window.pmPiirra) { if (!pmLinkki(mode, opt)) { peliFromList = false; if (pmMode(mode) && pmTavat(pmMode(mode), peliMenuSami()).length) { pmAuki = pmAiheeksi(mode); renderPeliMenu(); pmArkkiAuki(mode); } else renderPeliMenu(); } return; }
    if (opt.includes("m") && typeof p2PairsStart === "function") { if (typeof p2PairModes === "function" && p2PairModes().some((m) => m.id === mode)) p2PairsStart(mode); return; }
    if (peliModesFor(peliMenuSami()).some((m) => m.id === mode)) peliStart(mode);
  }).catch(() => {});
}
window.peliOpenShared = peliOpenShared;
function peliOpenMode(mode) {
  openPeli();
  peliFromList = true;
  // Viimeksi valittu muistipeli (Muitte): listan Pelaa avaa saman aiheen muistipelinä eikä vain valikkoa (puhelintesti 14.12.)
  loadPeli().then(() => {
    if (!window.pmPiirra && typeof peliMemoryOn === "function" && peliMemoryOn() && typeof p2PairsStart === "function" && typeof p2PairModes === "function" && p2PairModes().some((m) => m.id === mode)) { p2PairsStart(mode); return; }
    if (window.pmPiirra) { if (!pmSuoraan(mode)) { peliFromList = false; renderPeliMenu(); } return; }
    if (peliModesFor(peliMenuSami()).some((m) => m.id === mode)) peliStart(mode);
  }).catch(() => {});
}
// Pelitilan sanasto (tulossivun linkki): pelitila -> Sanastojen lista
const PELI_LIST = { kulkuneuvot: "kulkuneuvot", rakennukset: "rakennukset", kirjatjalehdet: "kirjatjalehdet", soittimet: "soittimet", colours: "varit", questions: "kysymykset", time: "viikonpaivat", ordinals: "luvut", animals: "elaimet", pictures: "elaimet", berries: "marjat", nearfar: "lahellajakaukana",
  clock: "kellonajat", reindeer: "porot", school: "koulu", sapmi: "sapmi", traditions: "duodji", landscape: "maisema", ruoka: "maito", koti: "talo", kansallispaiva: "kansallispaiva", vuodenjuhlat: "vuodenjuhlat", perhejuhlat: "perhejuhlat", christmas: "joulu", verbs: "verbit", body: "keho", daytime: "aika", beforeafter: "aikasanat", family: "suku", pronouns: "pronominit", possessive: "omistus", tobe: "leat", gapBoth: "leat", gapLeat: "leat", gapNeg: "leat", greetings: "tervehdykset", weather: "saa", herethere: "taallajatuolla", smallwords: "sidesanat", arki: "kaupassa", plants: "kasvit", fishing: "kalastus" };
function hidePeli() { peliSettle(); window.pm3SetReset?.(); peliStopAudio(); if (!$("peli-view").hidden && typeof stopTts === "function") stopTts();  // kuuntelupelin sana
  // Muitte pysäytetään: lauta ja paluupainike pois, ettei palatessa näy kuollut lauta (puhelintesti 18.12.: kortit eivät vastanneet,
  // kun tavallinen peli oli tallessa ja peliStartMenu palasi heti, koska peli-back oli näkyvissä)
  if (typeof p2Stop === "function") { const mem = $("peli-body").querySelector(".p2-pairs, .p2-pick, .arv"); p2Stop(); if (mem) { $("peli-body").textContent = ""; $("peli-back").hidden = true; } }
  const was = !$("peli-view").hidden; $("peli-view").hidden = true; if (was) overlayClosed(); }
// Takaisin-ele: ensin pelistä tai tulosruudusta valikkoon (peli jää jatkettavaksi), sitten näkymä kiinni;
// Sanastojen Pelaa-reitillä suoraan listaan
function closePeli() {
  if ($("peli-view").hidden) return false;
  if (window.arvHelpClose?.()) return true;  // Árvádus-ohje ensin kiinni
  if (window.peliGameSetClose?.()) return true;  // pelin ⚙-arkki ensin kiinni
  if (window.pm3SetClose?.()) return true;  // peliasetukset ensin kiinni
  if (window.pm3GuideClose?.()) return true;  // pelitapojen ohje ensin kiinni
  if (window.pgwClose?.()) return true;  // Jaa peli -opas ensin kiinni
  if (peliPrevClose()) return true;  // edelliset sanat ensin kiinni, peli jatkuu
  // Takaisin pelistä valikkoon: soiva sana loppuu (puhelintarkistus 18.12.: Guldalin sana soi loppuun)
  if (!$("peli-back").hidden || !window.pmTakaisin || peliFromList) { if (peliInnerLayer()) { stopTts(); peliStopAudio(); renderPeliMenu(); return true; } }
  else if (window.pmTakaisin()) return true;  // Pelit-sivun arkki
  hidePeli();
  return true;
}
// Mykistys koskee kaikkia pelejä ja säilyy asetuksissa, kunnes äänet kytketään takaisin
const PELI_GEAR = '<svg class="pm3-gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
const PELI_SOUND_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const PELI_SOUND_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/></svg>';
// Yksi ääniasetus kaikille peleille (käyttäjä 29.12.; 18.12.–29.12. pelitavoittain, gameMuteBy). Lähtöarvo on se, jonka Pelit-sivu
// siihen asti näytti: viimeksi valitun pelitavan arvo. gameMuteBy ja gameMute jäävät tallennettuihin tietoihin vanhempia versioita varten.
// Mykistys koskee sanan ja kellonajan ääntä kysymyksessä ja vastauksen jälkeen; kuunneltava sana (Guldal, Sanelu, kello) ja 🔈 soivat aina.
function peliMuted() {
  if (typeof settings.gameMuteOne === "boolean") return settings.gameMuteOne;
  const w = !!peliStore.get("satni-peli-write", false), key = w ? (peliStore.get("satni-peli-dict", false) ? "dict" : "write") : peliStore.get("satni-peli-listen", false) ? "listen" : "choose";
  const by = settings.gameMuteBy;
  return by && typeof by[key] === "boolean" ? by[key] : !!settings.gameMute;
}
function peliSetMuted(on) { settings.gameMuteOne = !!on; saveSettings(); }
window.peliMuted = peliMuted; window.peliSetMuted = peliSetMuted;
function renderPeliMute() {
  const muted = peliMuted(), b = $("peli-mute");
  b.innerHTML = muted ? PELI_SOUND_OFF : PELI_SOUND_ON;
  b.setAttribute("aria-pressed", String(muted));
  b.setAttribute("aria-label", muted ? pt().unmute : pt().mute);
  b.title = muted ? pt().unmute : pt().mute;
  b.classList.toggle("muted", muted);
}
function togglePeliMute() {
  const m = !peliMuted();
  peliSetMuted(m);
  if (m) peliStopAudio();
  renderPeliMute();
}

function applyPeliButton() {
  const on = settings.game !== false;
  $("peli-btn").hidden = !on;
  if ($("game-toggle")) $("game-toggle").checked = on;
  if ($("game-smn-toggle")) $("game-smn-toggle").checked = !!settings.gameSmn;
  if (!on) hidePeli();
}

// Virheilmoitus pelin sanasta: sama lomake kuin sanakortissa ja sanastoissa (app.js: report-dlg)
function peliReport() {
  if (!peliLast) return;
  const dlg = $("report-dlg");
  dlg.classList.remove("ctx-mode");
  dlg.classList.add("list-mode", "game-mode");
  $("report-about").textContent = `${pt().title}: ${pt().modes[peliLast.mode][0]}`;
  $("report-word").value = peliLast.q.kg ? `${peliLast.q.lemma} → ${peliLast.q.answer} (${peliLast.q.tag})` : peliLast.q.sme;
  $("report-text").value = "";
  dlg.querySelector('input[value="trans"]').checked = true;
  dlg.showModal();
}
function peliSendReport() {
  const L = t("reportLabels"), q = peliLast?.q;
  const kind = $("report-dlg").querySelector('input[name="report-kind"]:checked').value;
  const kindText = { trans: t("reportKindTrans"), inappropriate: t("reportKindBad"), other: t("reportKindOther") }[kind] || kind;
  const word = $("report-word").value.trim().slice(0, 80);
  const set = peli && peliSet(peliLast?.sami || "sme");
  const item = set && set.words.concat(...Object.values(set.cats)).find((w) => w[0] === word);
  const subject = `${t("reportSubject")} – ${pt().title}: ${word} (${t("reportSubjectKind")[kind] || kind})`;
  const body = [
    $("report-text").value.trim().slice(0, 1200), "",
    `--- ${t("reportDetails")} ---`,
    `${L.error}: ${kindText}`,
    `${pt().title}: ${peliLast ? pt().modes[peliLast.mode][0] : ""}${peliLast?.sami === "smn" ? " (" + PELI_SAMI.smn.name + ")" : ""}`,
    word ? `${L.word}: ${word}` : "",
    item ? `${L.shown}: ${sanastoLang() === "en" ? (set.en || {})[item[0]] || "" : item[peliUi()]}` : "",
    q && q.toSme ? `${L.search}: ${q.prompt}` : "",
    `${L.ui}: ${UI_LANGUAGES[settings.uiLang].name}`,
    `${L.version}: ${$("about-version").textContent}`,
  ].filter((line, i) => line !== "" || i === 1).join("\n");
  openReportMail(subject, body);
}

function bindPeli() {
  if (!$("peli-view")) return;
  $("peli-btn").innerHTML = PELI_ICON;
  $("peli-btn").onclick = openPeli;
  $("peli-close").onclick = hidePeli;
  $("peli-mute").onclick = togglePeliMute;
  $("peli-rules-btn").onclick = () => {
    if (window.pm3SetToggle) return window.pm3SetToggle();
    const b = $("peli-rules-btn"), open = b.getAttribute("aria-expanded") !== "true";
    b.setAttribute("aria-expanded", String(open));
    const list = $("peli-body").querySelector(".peli-rules");
    if (list) list.hidden = !open;
  };
  renderPeliMute();
  // Sanastojen Pelaa-reitillä ← palaa listaan kuten Esc ja Androidin Takaisin (käyttäjä 18.12.)
  // Valikkoon palatessa soiva tai haettava sana loppuu (työpöytätarkistus 18.12.: Guldalin sana soi valikossa)
  $("peli-back").onclick = () => { if (peliFromList) { closePeli(); return; } if (typeof stopTts === "function") stopTts(); peliStopAudio(); renderPeliMenu(); };
  // Takaisin tulosten sanakortilta: peli (tulokset) näkyviin sellaisena kuin se jäi
  const backPrev = window.backToOcr;
  window.backToOcr = () => {
    if (peliCardReturn && location.hash === peliCardReturn) {
      peliKortiltaTakaisin();
      return true;
    }
    peliCardReturn = null;
    return backPrev ? backPrev() : false;
  };
  window.addEventListener("popstate", () => {
    if (peliCardReturn && location.hash !== peliCardReturn) peliKortiltaTakaisin();
  });
  if ($("game-toggle")) {
    $("game-toggle").onchange = (e) => { settings.game = e.target.checked; saveSettings(); applyPeliButton(); };
  }
  if ($("game-smn-toggle")) {
    // Inarinsaame minipelissä: kielivalinta näkyy pelin valikossa vain, kun tämä on päällä
    $("game-smn-toggle").onchange = (e) => {
      settings.gameSmn = e.target.checked;
      saveSettings();
      if (typeof renderExtraLangs === "function") renderExtraLangs();  // Käännöskielet-sivun alakohta samaan tilaan
      if (!$("peli-view").hidden && $("peli-back").hidden) renderPeliMenu();
    };
  }
  applyPeliButton();
  // Näytä saamen kirjaimet: painallus ei vie kohdistusta kirjoituskentältä, joten näppäimistö ei sulkeudu ja ruutu
  // hyppää painikkeen alta ensimmäisellä napautuksella (käyttäjätesti 2026-11-30: tarvittiin kaksi napautusta)
  $("peli-body").addEventListener("pointerdown", (e) => { if (e.target.closest(".pw-show")) e.preventDefault(); });
  $("peli-body").addEventListener("click", (e) => {
    const aihe = e.target.closest("[data-aihe]");
    if (aihe) { peliStore.set("satni-peli-aihe", aihe.dataset.aihe); renderPeliMenu(); return peliRowFocus("aihe", aihe.dataset.aihe); }
    const tile = e.target.closest(".peli-tile");
    if (tile) return tile.dataset.resume && peliRun?.q && peliPausedKey(peliRun) === peliMenuKey(tile.dataset.mode) ? renderPeliQuestion() : peliStart(tile.dataset.mode);
    const lang = e.target.closest(".pl-opt");
    if (lang) { peliStore.set("satni-peli-sami", lang.dataset.sami); if (typeof syncBottomNav === "function") syncBottomNav(); return renderPeliMenu(); }
    const style = e.target.closest(".ps-opt");
    if (style) {
      peliWrite = style.dataset.style === "write"; peliListen = style.dataset.style === "listen";
      peliStore.set("satni-peli-write", peliWrite); peliStore.set("satni-peli-listen", peliListen);
      peliStore.set("satni-peli-memory", style.dataset.style === "memory");  // Muitte (muistipeli), peli2.js
      renderPeliMenu(); return peliRowFocus("style", style.dataset.style);
    }
    const key = e.target.closest(".pw-key[data-key]");
    if (key) return peliInsertKey(key.dataset.key);
    const opt = e.target.closest(".peli-opt");
    if (opt && !opt.disabled) return peliAnswer(opt);
    if (e.target.closest(".peli-report-link")) { e.preventDefault(); return peliReport(); }
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (e.target.closest(".peli-sheet") && performance.now() - peliOverAt < PELI_OVER_GUARD) return;
    // Tuplanapautus vastauksessa ei saa ohittaa sääntöä heti: napautus kelpaa vasta 0,7 s kuvan tultua
    if (act === "kg-next") { const f = peliNextNow, sp = e.target.closest("[data-act]"); if (f && performance.now() - (+sp.dataset.t || 0) > 700) { peliNextNow = null; f(); } return; }
    if (act === "place-map") { if (tapAika(e) - (+e.target.closest("[data-act]").dataset.t || 0) > 800) peliPlaceShow(); return; }  // kaksoisnapautus oikeaan vastaukseen ei avaa karttaa (B170-232)
    if (act === "place-next") { const f = peliNextNow, b = e.target.closest("[data-act]"); if (f && performance.now() - (+b.dataset.t || 0) > 500) { peliNextNow = null; f(); } return; }
    if (act === "resume") renderPeliQuestion();
    else if (act === "fresh") { peliRun = null; peliSave(); renderPeliMenu(); }
    else if (act === "restart") { const m = e.target.closest("[data-act]").dataset.mode; pokAbandon(peliRun); peliRun = null; peliSave(); peliStart(m); }
    else if (act === "review") pokReview();
    else if (act === "again") peliStart(e.target.closest("[data-act]").dataset.mode);
    else if (act === "menu") { peliFromList = false; renderPeliMenu(); }
    else if (act === "clock-again") peliClockSay(peliRun?.q);
    else if (act === "open-list") {
      const id = e.target.closest("[data-act]").dataset.list;
      hidePeli();
      // Takaisin (Esc, ←, Android) palaa pelin tulokseen eikä etusivulle (Windows-kierros 18.12.)
      if (typeof openSanastot === "function") { sanastoAuki = id; openSanastot(); window.sanastoFromGame = true; }
    }
    else if (act === "clock-text" && peliRun?.q?.listen) {
      peliRun.q.showText = true;
      peliSave();
      const say = document.querySelector(".peli-clock-say");
      if (say) { say.textContent = peliRun.q.prompt; say.classList.remove("masked"); }
      e.target.closest("[data-act]").remove();
    }
    else if (act === "hear") peliHear(peliRun?.q);
    else if (act === "word-again") peliWordAgain();
    else if (act === "share") peliShare(e.target.closest("[data-act]"));
    else if (act === "say") peliSayWord(e.target.closest("[data-act]").dataset.w, e.target.closest("[data-act]"));
    else if (act === "gapsay") peliGapSay(e.target.closest("[data-act]").dataset.w);
    else if (act === "prevlist") peliPrevOpen();
    else if (act === "prevclose") peliPrevClose();
    else if (act === "rep") { const b = e.target.closest("[data-act]"); peliReportPlayed(b.dataset.w, b.dataset.t || ""); }
    else if (act === "card") {
      // Tulosten sanasta sanakortille; Takaisin palaa tuloksiin (käyttäjätesti 2026-11-30: palasi aloitussivulle)
      const w = e.target.closest("[data-act]").dataset.w; peliKortille(w);
    }
    else if (act === "lives") { peliStore.set("satni-peli-lives", Number(e.target.closest("[data-act]").dataset.n) === 1 ? 1 : 3); renderPeliMenu(); }
    else if (act === "hint") peliHint(e.target.closest("[data-act]"));
    else if (act === "listen") peliSayWord(peliRun?.q?.sme, e.target.closest("[data-act]"));
    else if (act === "pw-help") {
      const pnl = document.querySelector(".pw-help"), open = pnl.hidden;
      pnl.hidden = !open; e.target.closest("[data-act]").setAttribute("aria-expanded", String(open)); peliStore.set("satni-peli-help", open);
    }
    else if (act === "keys-hide" || act === "keys-show") {
      peliStore.set("satni-peli-keys", act === "keys-show" ? "show" : "hide");
      if (!peliRun) return;
      const inp = document.querySelector(".pw-in"), v = inp?.value ?? "";
      renderPeliWrite();
      const inp2 = document.querySelector(".pw-in"); if (inp2) inp2.value = v;
    } else if (act === "tip-close") { peliStore.set("satni-peli-kbdtip", true); e.target.closest(".pw-tip")?.remove(); }
    else if (act === "home") {
      hidePeli();
      whenOverlayHistoryIdle(() => { if (location.hash) { history.pushState(null, "", location.pathname + location.search); routeFromHash(); } });
    }
  });
  $("peli-body").addEventListener("submit", (e) => { e.preventDefault(); peliSubmit(); });
  // Kirjainrivin ja Tarkista-napin napautus ei saa viedä kohdistusta kentästä: näppäimistö sulkeutuisi, sivu siirtyisi ja
  // ensimmäinen napautus menisi ohi (B170-177)
  for (const ev of ["pointerdown", "mousedown"]) {
    $("peli-body").addEventListener(ev, (e) => { if (e.target.closest(".pw-key, .pw-hint-btn, .pw-qm, .pw-check")) e.preventDefault(); });
  }
  overlayLayerFns.push(() => (peliInnerLayer() ? 1 : 0));  // käynnissä oleva peli tai tulosruutu (app.js); ei Pelaa-reitillä
  // Takaisin-ele (MainActivity: closeOcr) ja Esc: ensin avoin ikkuna, sitten peli
  const closeOcrBase = window.closeOcr;
  window.closeOcr = () => {
    const d = topDialog();
    if (d) { d.close(); return true; }
    return closePeli() || (closeOcrBase ? closeOcrBase() : false);
  };
  // Esc askel kerrallaan kuten Sanastoissa (UI-testi 10.12.): jakovelho kiinni, pelistä valikkoon, vasta valikosta pois
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || e.defaultPrevented || document.querySelector("dialog[open]") || $("peli-view").hidden || sapmiAuki()) return;
    const back = $("peli-back");
    // Pelin päällä olevat arkit ensin, kuten Takaisin-eleessä (closePeli): Esc Edelliset sanat -arkissa palaa peliin eikä
    // vie valikkoon (koko testi 14.12.)
    if (window.arvHelpClose?.() || window.peliGameSetClose?.() || window.pm3SetClose?.() || window.pm3GuideClose?.() || peliPrevClose()) {
      e.preventDefault(); e.stopImmediatePropagation(); return;
    }
    // Sanastojen Pelaa-reitillä Esc palaa listaan (closePeli alla), ei Pelit-valikkoon (AppImage-testi 18.12.)
    if ((typeof pgwClose === "function" && pgwClose()) || (back && !back.hidden && back.offsetParent && (peliFromList ? closePeli() : (back.click(), true)))
      || (back?.hidden && !peliFromList && window.pmTakaisin?.())) {
      e.preventDefault(); e.stopImmediatePropagation();
    }
  }, true);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open]") && (sapmiAuki() ? sapmiTakaisin() : closePeli())) e.preventDefault();
  });
  // Kuuntelupelin sana soi ttsAudiolla: sekin pois piilotettaessa (äänitesti 18.12.)
  document.addEventListener("visibilitychange", () => { if (document.hidden) { peliStopAudio(); if (!$("peli-view").hidden && typeof stopTts === "function") stopTts(); } });
  // Kieli vaihtui kesken: näkymä uudelleen oikealla kielellä
  const setUiBase = window.setUiLanguage;
  window.setUiLanguage = (code) => { setUiBase(code); if ($("peli-live")) $("peli-live").textContent = ""; if ($("peli-view").hidden) return; if (window.peli2On?.()) return peli2Relang(); (peliRun && !$("peli-back").hidden ? renderPeliQuestion : renderPeliMenu)(); };
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindPeli); else bindPeli();

// Kaksoisnapautus ei osu juuri avautuneeseen näkymään missään pelissä (B170-232, -237, -245): kun pelin näkymä vaihtuu (peli, tulos,
// arkki, valikko) tai peli tai kartta avautuu tai sulkeutuu, napautukset odottavat hetken. Saman näkymän uudelleenpiirto ei odota
{
  const NAKYMAT = [".peli-sheet", ".pk-tulos", ".p2-win", ".p2-pick", ".peli-splash.kg", ".peli-play", ".peli-card", ".pl-sivu"], body = $("peli-body");
  const nyt = () => NAKYMAT.find((s) => body.querySelector(s)) || "";
  let oli = nyt();
  // Firefox ei vieritä sarkaimella osittain näkyvää riviä kokonaan esiin (B170-266)
  body.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible") && !e.target.matches("input, textarea")) { const r = e.target.getBoundingClientRect(), b = body.getBoundingClientRect(); if (r.height < b.height && (r.bottom > b.bottom || r.top < b.top)) e.target.scrollIntoView({ block: "nearest" }); } });
  new MutationObserver(() => { const n = nyt(); if (n !== oli) { oli = n; if (n) tapShown(); } }).observe(body, { childList: true, subtree: true });
  const auki = new MutationObserver((m) => { if (m.some((x) => (x.oldValue !== null) !== x.target.hidden)) tapShown(); });
  for (const id of ["peli-view", "sapmi-view"]) auki.observe($(id), { attributes: true, attributeFilter: ["hidden"], attributeOldValue: true });
}
