// Lause norjasta saameksi (käyttäjä 08.12.). Kuten suomen lausekääntäjä (lauseet.js), vain
// sovelluksen omalla aineistolla: norjan sana tunnistetaan taivutustaulukosta (nob_forms, Norsk ordbank, CC BY), saamen sana
// valitaan sanakirjasta (nob_items, yleisin ensin) ja muoto saamen paradigmasta. Norja ilmaisee sanoilla sen, minkä saame
// ilmaisee päätteillä: prepositio + substantiivi = sija (i huset = viesus), ikke = kieltoverbi, har + partisiippi = perfekti,
// har + substantiivi = omistus (jeg har to barn = mus leat guokte máná). Artikkelit ja määräisyys jäävät pois. Likimääräinen.

const NBL_PRON = { __proto__: null,  // [persoona, sija]; subjekti, objekti
  jeg: ["Sg1", "Nom"], du: ["Sg2", "Nom"], han: ["Sg3", "Nom"], hun: ["Sg3", "Nom"], vi: ["Pl1", "Nom"], dere: ["Pl2", "Nom"], de: ["Pl3", "Nom"],
  man: ["Sg3", "Nom"], meg: ["Sg1", "Acc"], deg: ["Sg2", "Acc"], ham: ["Sg3", "Acc"], henne: ["Sg3", "Acc"], oss: ["Pl1", "Acc"], dem: ["Pl3", "Acc"],
};
const NBL_SME_PRON = { __proto__: null,
  Sg1: { Nom: "mun", Acc: "mu", Gen: "mu", Loc: "mus", Ill: "munnje", Com: "muinna" }, Sg2: { Nom: "don", Acc: "du", Gen: "du", Loc: "dus", Ill: "dutnje", Com: "duinna" },
  Sg3: { Nom: "son", Acc: "su", Gen: "su", Loc: "sus", Ill: "sutnje", Com: "suinna" }, Pl1: { Nom: "mii", Acc: "min", Gen: "min", Loc: "mis", Ill: "midjiide", Com: "minguin" },
  Pl2: { Nom: "dii", Acc: "din", Gen: "din", Loc: "dis", Ill: "didjiide", Com: "dinguin" }, Pl3: { Nom: "sii", Acc: "sin", Gen: "sin", Loc: "sis", Ill: "sidjiide", Com: "singuin" },
  Du1: { Nom: "moai", Acc: "munno", Gen: "munno", Loc: "munnos", Ill: "munnuide", Com: "munnuin" }, Du2: { Nom: "doai", Acc: "dudno", Gen: "dudno", Loc: "dudnos", Ill: "dudnuide", Com: "dudnuin" },
  Du3: { Nom: "soai", Acc: "sudno", Gen: "sudno", Loc: "sudnos", Ill: "sudnuide", Com: "sudnuin" },
};
const NBL_POSS = { __proto__: null, min: "Sg1", mi: "Sg1", mitt: "Sg1", di: "Sg2", mine: "Sg1", din: "Sg2", ditt: "Sg2", dine: "Sg2", hans: "Sg3", hennes: "Sg3", vår: "Pl1", vårt: "Pl1", våre: "Pl1", deres: "Pl3" };
const NBL_NEG = { __proto__: null, Sg1: "in", Sg2: "it", Sg3: "ii", Du1: "ean", Du2: "eahppi", Du3: "eaba", Pl1: "eat", Pl2: "ehpet", Pl3: "eai" };
const NBL_LEAT = { __proto__: null, Prs: { Sg1: "lean", Sg2: "leat", Sg3: "lea", Du1: "letne", Du2: "leahppi", Du3: "leaba", Pl1: "leat", Pl2: "lehpet", Pl3: "leat" },
  Prt: { Sg1: "ledjen", Sg2: "ledjet", Sg3: "lei", Du1: "leimme", Du2: "leiddet", Du3: "leigga", Pl1: "leimmet", Pl2: "leiddet", Pl3: "ledje" } };
const NBL_ARTICLE = new Set(["en", "ei", "et", "den", "det", "de"]);
// Sanat, joilla on yksi vakiintunut saamen vastine (sanakirjan yleisin ei aina ole se)
const NBL_FIXED = { __proto__: null,
  // Viikonpäivät monikossa (på lørdager, lørdagene = lávvordagaid; muodot generaattorilla, kuten suomen -isin; yötyö 10.12.)
  xxwdmandag: "mánnodagaid", xxwdtirsdag: "disdagaid", xxwdonsdag: "gaskavahkuid", xxwdtorsdag: "duorastagaid", xxwdfredag: "bearjadagaid", xxwdlørdag: "lávvordagaid", xxwdsøndag: "sotnabeivviid",
  // i andre etasje = nuppi etášas (sanakirja etáša = etasje; järjestysluvut generaattorilla; ennen "eará gearddis"; yötyö 10.12.)
  xxetg1: "vuosttaš etášas", xxetg2: "nuppi etášas", xxetg3: "goalmmát etášas", xxetg4: "njealját etášas", xxetg5: "viđát etášas",
  xxetgi1: "vuosttaš etášii", xxetgi2: "nuppi etášii", xxetgi3: "goalmmát etášii", xxetgi4: "njealját etášii", xxetgi5: "viđát etášii",
  // Pass deg for hunden = Várut beatnagis (ennen "Heive du beatnagii"), ute av drift = eahpeortnegis
  xxvarut: "várut", xxeahpeortnegis: "eahpeortnegis",
  xxvel: "vel", xxlgs2: "leatgo don nelgon", xxlgp2: "lehpetgo dii nelgon", xxlgs3: "leago son nelgon", xxlgp3: "leatgo sii nelgon", xxmhs2: "máhtátgo don vuodjat", xxmhp2: "máhttibehtetgo dii vuodjat", xxmhs3: "máhttágo son vuodjat", xxmhp3: "máhttetgo sii vuodjat",
  // Asti: til/until klokka 10 = diibmu 10 rádjái, til/until mandag = vuossárgga rádjái; utsatt til mandag = vuossárgii (25.12.)
  xxutsatt: "maŋiduvvon", xxradjai: "rádjái", xxrajes: "rájes", xxuwdmandag: "vuossárgga rádjái", xxiwdmandag: "vuossárgii", xxuwdtirsdag: "maŋŋebárgga rádjái", xxiwdtirsdag: "maŋŋebárgii", xxuwdonsdag: "gaskavahku rádjái", xxiwdonsdag: "gaskavahkkui", xxuwdtorsdag: "duorastaga rádjái", xxiwdtorsdag: "duorastahkii", xxuwdfredag: "bearjadaga rádjái", xxiwdfredag: "bearjadahkii", xxuwdlørdag: "lávvordaga rádjái", xxiwdlørdag: "lávvordahkii", xxuwdsøndag: "sotnabeaivvi rádjái", xxiwdsøndag: "sotnabeaivái",
  xxgitta: "gitta",  // hold døra lukket / keep the door closed = doala uvssa gitta (yötyö 10.12.)
  forbudt: "buorggos",  // Røyking forbudt = Borgguheapmi buorggos (sanakirja: buorggos = kielletty, prohibited; yötyö 10.12.)
  og: "ja", men: "muhto", eller: "dahje", at: "ahte", fordi: "danin go", hvis: "jus", skjønt: "vaikko", overalt: "miehtá", også: "maiddái", bare: "dušše",
  nå: "dál", her: "dáppe", der: "doppe", hjem: "ruoktot", hjemme: "ruovttus", mye: "ollu", mange: "ollu", veldig: "hui", ja: "juo", nei: "ii",
  hvor: "gos", hvem: "gii", hva: "mii", når: "goas", hvorfor: "manne", hvordan: "mo", ikke: null, alltid: "álo", aldri: "ii goassige",
  snart: "fargga", innimellom: "gaskkohagaid", iblant: "muhtumin", stadig: "álelassii", ofte: "dávjá", sjelden: "hárve", helt: "áibbas", nesten: "measta", ganske: "oalle", temmelig: "oalle", altså: "nappo", likevel: "dattetge", allikevel: "dattetge", mens: "dan botta go", fort: "jođánit", raskt: "jođánit", saktere: "njoazebut", langsommere: "njoazebut", fortere: "johtileappot", unnskyld: "ándagassii", beklager: "ándagassii", sakte: "njozet", langsomt: "njozet", sine: "iežas", sitt: "iežas", sin: "iežas", hver: "juohke", hvert: "juohke", kl: "diibmu", lille: "unna", verken: "ii", vekk: "eret", bort: "eret", seg: "", hverandre: "guhtet guimmiideaset", igjen: "fas", allerede: "juo", ennå: "ain", fortsatt: "ain", sammen: "ovttas", ute: "olgun", inne: "siste",
  samt: "ja", xxokte: "oktii", hit: "deike", dit: "dohko", andres: "earáid", videre: "viidáseappot", årets: "dán jagi", fjorårets: "diimmá", litt: "veaháš", hvilken: "makkár", hvilket: "makkár", hvilke: "makkár", innerste: "siskkimus", ytterste: "olggumus", ytre: "olgguldas", østlige: "nuorta", østlig: "nuorta", vestlige: "oarje", vestlig: "oarje", nordlige: "davvi", nordlig: "davvi", sørlige: "lulli", sørlig: "lulli", østligste: "nuorttamus", vestligste: "oarjjimus", nordligste: "davimus", sørligste: "lulimus", herunder: "dás maiddái", knapt: "illá", heldigvis: "lihkus", straks: "dakkaviđe", endelig: "viimmat", egentlig: "duohtavuođas", sent: "maŋŋit", enda: "ain", minst: "unnimusat", imidlertid: "dattetge", aller: "buot", dessuten: "dasa lassin", derfor: "danin", deretter: "dasto", etterpå: "maŋŋil", tidligere: "ovdal", omtrent: "sullii", cirka: "sullii", ca: "sullii", kanskje: "várra", alles: "buohkaid", dessverre: "dađibahábut", gratulerer: "lihkku", framover: "boahtteáiggis", fremover: "boahtteáiggis",
  dette: "dát", denne: "dát", disse: "dát", takk: "giitu", hei: "bures", god: null,
};
const NBL_TIME = { __proto__: null, "før jul": "ovdal juovllaid", "etter jul": "maŋŋel juovllaid", "barn og unge": "mánát ja nuorat", "barn og ungdom": "mánát ja nuorat", "mange unge": "ollu nuorat", "unge samer": "nuorra sápmelaččat", "de unge": "nuorat", "ut måneden": "dán mánu lohppii", "ut uka": "dán vahkku lohppii", "ut uken": "dán vahkku lohppii", "ut året": "dán jagi lohppii", "ha møte": "čoahkkinastit", "hatt møte": "čoahkkinastit", "de siste årene": "maŋimuš jagiid", "de siste dagene": "maŋimuš beivviid", "de siste ukene": "maŋimuš vahkuid", "de siste månedene": "maŋimuš mánuid", "de siste tiårene": "maŋimuš logijagiid", "f eks": "ovdamearkka dihte", "for eksempel": "ovdamearkka dihte", "blant annet": "earret eará", "slik som": "nu go", "noen gang": "goassige", "noengang": "goassige", "i den sammenheng": "dán oktavuođas", "i denne sammenheng": "dán oktavuođas", "i denne sammenhengen": "dán oktavuođas", "i den forbindelse": "dan oktavuođas", "i denne forbindelse": "dán oktavuođas", "i tillegg": "dasa lassin", "i tillegg til": "lassin", "i sin helhet": "ollásit", "i sitt hele": "ollásit", "to ganger": "guktii", "tre ganger": "golbmii", "fire ganger": "njelljii", "fem ganger": "viđa háve", "mange ganger": "máŋgii", "flere ganger": "máŋgii", "noen ganger": "muhtumin", "hver gang": "juohke háve", "i nord": "davvin", "i sør": "lullin", "i øst": "nuortan", "i vest": "oarjin", "i nordøst": "davvenuortan", "en dag": "muhtun beaivve", "en kveld": "muhtun eahkeda", "en morgen": "muhtun iđida", "en natt": "muhtun ija", "en vinter": "muhtun dálvvi", "en sommer": "muhtun geasi", "på høy tid": "alla áigi", "på høg tid": "alla áigi", "i mange år": "máŋga jagi", "i flere år": "máŋga jagi", "i mange dager": "máŋga beaivvi", "i mange timer": "máŋga diimmu", "til fjells": "duoddarii", "til sjøs": "merrii", "til skogs": "vuvdui", "til værs": "albmái", "med hvem": "geainna", "til hvem": "geasa", "fra hvem": "geas", "om hvem": "gean birra", "om hva": "man birra", "med hva": "mainna", "lei deg": "morrašis", "lei meg": "morrašis", "lei seg": "morrašis", "være med": "searvat", "bli med": "boahtit mielde", "ikke bare": "ii dušše", "ikke minst": "erenoamážit", "et av": "okta", "en av": "okta", "ei av": "okta", "den ene": "nubbi", "den andre": "nubbi", "den der": "diet", "det der": "diet", "en av de": "okta dain", "ett av de": "okta dain", "en av dem": "okta sis", "ett av dem": "okta sis", "i lag": "ovttas", "hvor ofte": "man dávjá", "hvor godt": "man bures", "hvor stor": "man stuoris", "hvor stort": "man stuoris", "hvor gammel": "man boaris", "på den måten": "dainna lágiin", "på denne måten": "dáinna lágiin", "per i dag": "odne", "så langt": "dássážii", "for tiden": "dál", "det enkelte": "juohke", "den enkelte": "juohke", "i fjor høst": "diibmá čakčat", "hvor lang tid": "man guhká", "hvor lenge": "man guhká", "hvor langt": "man guhkás", "hvor mange": "galle", "hvor mye": "man ollu", "om sommeren": "geassit", "om vinteren": "dálvet", "om høsten": "čakčat", "om våren": "giđđat", "om kvelden": "eahkes", "om natta": "ihkku", "om natten": "ihkku", "om dagen": "beaivet", "i fjor": "diibmá", "i høst": "dán čavčča", "i vinter": "dán dálvvi", "i sommer": "dán geasi", "i vår": "dán giđa", "ha det": "báze dearvan",  "i dag": "odne", "i morgen": "ihttin", "i går": "ikte", "i kveld": "odne eahkes", "i ettermiddag": "maŋŋelgaskabeaivvi", "i morgen ettermiddag": "ihttin maŋŋelgaskabeaivvi", "i går kveld": "ikte eahkes", "i morgen kveld": "ihttin eahkes", "i går morges": "ikte iđđes", "i morgen tidlig": "ihttin iđđes", "i morgen formiddag": "ihttin iđđes", "i natt": "dán ija", "i år": "dán jagi", "om morgenen": "iđđedis" };
// Saman norjan verbin yleisin merkitys (sääverbit: regne = arvit eikä rehkenastit)
const NBL_VERB_PREF = { __proto__: null, trenge: "dárbbašit", ringe: "riŋget", sitte: "čohkkát", gjelde: "guoskat", si: "dadjat", regne: "arvit", snø: "muohttit", blåse: "bossut", røyke: "borgguhit", bake: "láibut", snakke: "hállat", steke: "bassit", våkne: "morihit", fungere: "doaibmat", stikke: "čugget", "føde": "riegádahttit", kjenne: "dovdat", jukse: "fillet", undervurdere: "fuonášit", mestre: "máhttit" };
let NBL_CARDS = false;  // spille kort / play cards: kort = koarttat, ei "lyhyt"
const NBL_PARTICLES = new Set(["seg", "opp", "ut", "inn", "ned", "på", "av", "igjen", "fram", "tilbake", "bort", "med", "til", "om", "etter", "over"]);
// Ihmistä tarkoittavat saamen sanat (relatiivipronomini gii/geat eikä mii/mat)
const NBL_ELAIN = /^(gánda|rieban|beana|bussá|gáhttu|heasta|boazu|guovža|gumpe|návdi|ealli|eatni|loddi|gussa|sávza)$/;
const NBL_HUMAN = /^(olmmoš|olmmái|dievdu|nisu|nisson|nieida|gánda|bárdni|mánná|eadni|áhčči|áhkku|ádjá|ustit|oahppi|vánhen|váhnen|vieljaš|oabbá|viellja|oarbbis|guossi|bárbmu|reivttar|doavttir|bargi|eaiggát)$|eaddji$|olmmoš$|olbmo$|lačča$|laš$/;
// Esineet, joiden päällä ollaan (på bordet = beavddi alde): pinnat ja huonekalut; paikat (på fjellet, på hytta) jäävät lokatiiviin
const NBL_ON_TOP = /^(beavdi|stuollu|seaŋga|láhtti|dáhkki|beallji|oaivi|gieđa|giehta|soffá|hilla|bávti|geađgi|muorra|fanas|reahka|skáhppu|uksa|láse|ráidu|gierdu|lávdi|jiekŋa|muohta)$/;
// Esimerkkilauseiden haku päälle sovelluksessa; vertailuajoissa pois (harness asettaa false), jotta vertailu suomeen on reilu
let NBL_USE_EXAMPLES = true;
// er sulten/sliten = lean nealgon/váiban (pronominin mukaan; yötyö 10.12.)
const NBL_STATE_SUBJ = { __proto__: null, jeg: ["mun", "lean", "ledjen"], du: ["don", "leat", "ledjet"], han: ["son", "lea", "lei"], hun: ["son", "lea", "lei"], vi: ["mii", "leat", "leimmet"], dere: ["dii", "lehpet", "leiddet"], de: ["sii", "leat", "ledje"] };
const NBL_PHRASE = { __proto__: null, "andre juledag": "nubbi juovlabeaivi", "2. juledag": "nubbi juovlabeaivi", "å nei": "vuoi ii", "ingen problem": "ii leat váttisvuohta", "ingen fare": "ii leat váttisvuohta", "vi ses i ettermiddag": "mii oaidnalit maŋŋelgaskabeaivvi", "vi ses i kveld": "mii oaidnalit odne eahkes", "stengt": "giddejuvvon", "parkering forbudt": "parkeren buorggos", "takk for hjelpen": "giitu veahkis", "takk for hjelpa": "giitu veahkis", "mange takk for hjelpen": "ollu giitu veahkis", "hvor mye er klokka": "ollugo diibmu lea", "hvor mye er klokken": "ollugo diibmu lea", "nei": "ii", "hvor mye koster det": "man ollu dat máksá", "hvor mye koster dette": "man ollu dát máksá", "hvor mye kostet det": "man ollu dat mávssii", "hvor mye kostet dette": "man ollu dát mávssii", "jeg heter": "mu namma lea", "du heter": "du namma lea", "han heter": "su namma lea", "hun heter": "su namma lea", "hvem er du": "gii don leat", "sett deg": "čohkká", "sett deg her": "čohkká dása", "sett deg ned": "čohkká", "sett dere": "čohkkájehket", "sett dere her": "čohkkájehket dása", "jeg har gått meg vill": "mun lean láhppon", "vi har gått oss vill": "mii leat láhppon", "det tordner": "baján čeargu", "det tordnet": "baján čearggui", "det lyner": "álddagastá", "det lynte": "álddagasttii", "det er greit": "dat lea buorre", "ikke noe problem": "ii leat váttisvuohta", "ikke jeg heller": "iige mun", "ikke jeg også": "iige mun", "hvorfor ikke": "manne ii", "det gleder meg": "dat illudahttá mu", "så synd": "mii vahát", "det var synd": "dat lei vahát", "vær så snill": "leage nu buorre", "la oss gå": "mannot", "la oss dra": "vuolgut", "aldri igjen": "ii goassige šat", "ikke vær redd": "ale bala", "vær ikke redd": "ale bala", "vi ses snart": "oaidnaleapmái fargga", "sett deg": "čohkkedala", "sett deg ned": "čohkkedala", "kom hit": "boađe deike", "kom inn": "boađe sisa", "hva er klokka": "ollugo diibmu lea", "hva er klokken": "ollugo diibmu lea", "tusen takk": "ollu giitu", "mange takk": "ollu giitu", "vi ses": "oaidnaleapmái", "vi ses i morgen": "oaidnaleapmái ihttin", "vi snakkes": "hállat fas", "hva koster det": "man ollu dat máksá", "hva koster den": "man ollu dat máksá", "jeg forstår ikke": "in ipmir", "jeg vet ikke": "in dieđe", "unnskyld meg": "ándagassii", "ha en fin dag": "buorre beaivvi", "god helg": "buorre vahkkoloahpa", "god tur": "buorre mátki", "lykke til": "lihkku", "hjertelig takk": "váimmolaš giitu", "god dag": "buorre beaivi", "god kveld": "buorre eahket", "god morgen": "buorre iđit", "god natt": "buorre idja", "på gjensyn": "oaidnaleapmái", "ingenting å takke for": "ii leat giitámuš", "ingen årsak": "ii leat giitámuš", "takk for maten": "giitu biepmus", "god jul": "buorit juovllat", "godt nytt år": "buorre ođđa jahki", "gratulerer med dagen": "lihkku beivviin", "velkommen": "bures boahtin", "hvordan går det": "mo manná", "hvordan har du det": "mo dus manná", "unnskyld": "ándagassii", "takk skal du ha": "giitu" };
// går på skole = vázzit skuvlla (pronomini tai barna)
for (const [nb, sme] of [["jeg", "mun vázzán"], ["du", "don vázzát"], ["han", "son vázzá"], ["hun", "son vázzá"], ["vi", "mii vázzit"], ["dere", "dii vázzibehtet"], ["de", "sii vázzet"], ["barna", "mánát vázzet"], ["barnet", "mánná vázzá"]]) {
  NBL_PHRASE[`${nb} går på skole`] = `${sme} skuvlla`; NBL_PHRASE[`${nb} går på skolen`] = `${sme} skuvlla`;
}
// er tørst = mus lea goiku (goiku on substantiivi jano, ei adjektiivi; suomesta jo näin), Hva koster/betyr dette? = Maid dát máksá/mearkkaša? (25.12.)
for (const [nb, loc] of Object.entries({ jeg: "mus", du: "dus", han: "sus", hun: "sus", vi: "mis", dere: "dis", de: "sis" })) {
  NBL_PHRASE[`${nb} er tørst`] = `${loc} lea goiku`; NBL_PHRASE[`${nb} var tørst`] = `${loc} lei goiku`; NBL_PHRASE[`${nb} er tørste`] = `${loc} lea goiku`;
  NBL_PHRASE[`er ${nb} tørst`] = `leago ${loc} goiku`; NBL_PHRASE[`er ${nb} tørste`] = `leago ${loc} goiku`;
  NBL_PHRASE[`${nb} er ikke tørst`] = `${loc} ii leat goiku`; NBL_PHRASE[`${nb} er ikke tørste`] = `${loc} ii leat goiku`;
}
for (const d of ["dette", "det"]) NBL_PHRASE[`hva betyr ${d}`] = `maid ${d === "det" ? "dat" : "dát"} mearkkaša`;
Object.assign(NBL_PHRASE, { "pass på hunden": "várut beatnagis", "kaffen er varm": "gáffe lea báhkas", "jeg er enig": "mun lean ovtta oaivilis", "jeg er enig med deg": "mun lean ovtta oaivilis duinna", "ta av deg skoene": "nuola gápmagiid", "ta av skoene": "nuola gápmagiid", "hvordan sier man dette på samisk": "mo dán dadjá sámegillii", "hvordan sier man det på samisk": "mo dan dadjá sámegillii", "innsjøen er islagt": "jávri lea jikŋon", "vannet er islagt": "jávri lea jikŋon" });
for (const [nb, sme] of Object.entries({ jeg: "mun manan", du: "don manat", han: "son manná", hun: "son manná", vi: "mii mannat", de: "sii mannet" })) for (const s of ["seg", "meg", "deg", "oss"]) NBL_PHRASE[`${nb} går og legger ${s}`] = `${sme} oađđit`;
NBL_PHRASE["hva koster dette"] = "maid dát máksá";
for (const [nb, [sme, prs, prt]] of Object.entries(NBL_STATE_SUBJ)) for (const [a, pp] of [["sulten", "nelgon"], ["sultne", "nelgon"], ["sliten", "váiban"], ["slitne", "váiban"]]) {
  NBL_PHRASE[`${nb} er ${a}`] = `${sme} ${prs} ${pp}`; NBL_PHRASE[`${nb} var ${a}`] = `${sme} ${prt} ${pp}`;
}
// Monisanaiset postpositiot: i begynnelsen av neste måned = boahtte mánu álggus
const NBL_PREP_MW = { __proto__: null, "i begynnelsen av": "álggus", "i starten av": "álggus", "på slutten av": "loahpas", "i slutten av": "loahpas", "i løpet av": "áigge", "ved siden av": "bálddas", "på toppen av": "alde", "i stedet for": "sadjái", "på grunn av": "dihte", "midt i": "gaskkas", "ved hjelp av": "vehkiin", "på vegne av": "beales", "i forbindelse med": "oktavuođas", "i nærheten av": "lahka", "til tross for": "vaikko", "i form av": "hámis", "som følge av": "geažil", "på tvers av": "rastá", "med tanke på": "ektui", "i regi av": "olis", "i samsvar med": "olis",  "på grunnlag av": "vuođul", "på bakgrunn av": "vuođul", "i henhold til": "mielde", "i tråd med": "mielde", "i forhold til": "ektui", "når det gjelder": "dáfus", "sammen med": "Com ovttas", "i samarbeid med": "Com ovttas" };
// Nynorsk ja murteelliset muodot bokmåliksi (eg = jeg, ho = hun, kva = hva, blei = ble)
const NBL_NN = { __proto__: null, heiter: "heter", gjer: "gjør", kjem: "kommer", kjøpte: "kjøpte", tek: "tar", gjekk: "gikk", et: "et", eg: "jeg", ho: "hun", dei: "de", kva: "hva", kvar: "hvor", kor: "hvor", korleis: "hvordan", kvifor: "hvorfor", kven: "hvem", frå: "fra", heim: "hjem", heime: "hjemme", meir: "mer", berre: "bare", blei: "ble", ein: "en", eit: "et", mykje: "mye", ikkje: "ikke", ingenting: "ingenting", noko: "noe", nokon: "noen", fekk: "fikk", vart: "ble", gjekk: "gikk", sjå: "se", høyrer: "hører", veit: "vet", seier: "sier", skal: "skal", vere: "være", hennar: "hennes", hans: "hans", deira: "deres", vår: "vår", saman: "sammen", mellom: "mellom", korfor: "hvorfor" , desse: "disse", difor: "derfor", dessutan: "dessuten", utan: "uten", medan: "mens", sidan: "siden", fyrst: "først", fyrste: "første", fleire: "flere", eigen: "egen", eige: "eget", eigne: "egne", sjølv: "selv", sjølve: "selve", sjølvsagt: "selvsagt", særleg: "særlig", gjere: "gjøre", kome: "komme", verte: "bli", vert: "blir", vore: "vært", dykk: "dere", dykkar: "deres", me: "vi", veke: "uke", veker: "uker", skule: "skole", skulen: "skolen", born: "barn", borna: "barna", vatn: "vann", tenkje: "tenke", spørje: "spørre", høg: "høy", høgt: "høyt", låg: "lav", nokre: "noen", kvarandre: "hverandre", korkje: "verken", framleis: "fortsatt", enno: "ennå", "òg": "også", mogleg: "mulig", moglegheit: "mulighet", moglegheiter: "muligheter", naudsynt: "nødvendig", røynsle: "erfaring", røynsler: "erfaringer", utval: "utvalg", utvalet: "utvalget", utgreiing: "utredning", regjeringa: "regjeringen", temaa: "temaene", fylka: "fylkene", kommunane: "kommunene", språka: "språkene", heile: "hele", sjeldan: "sjelden", nyleg: "nylig", tidlegare: "tidligere", seinare: "senere", seint: "sent", tidleg: "tidlig", viktigaste: "viktigste", utanriksministaren: "utenriksministeren", utanriksminister: "utenriksminister", utanriks: "utenriks", menneska: "menneskene", rettar: "rettigheter", rettane: "rettighetene", nøgd: "fornøyd" };
const NBL_ALIAS = { __proto__: null, blei: "ble", frå: "fra", heim: "hjem", heime: "hjemme", meir: "mer", berre: "bare", kva: "hva", kvar: "hvor", korleis: "hvordan", kvifor: "hvorfor", kven: "hvem", kor: "hvor", vindfullt: "vindig", vindfull: "vindig", vindfulle: "vindige", videreutvikle: "utvikle", videreutvikles: "utvikles", igangsatt: "startet", igangsettes: "startes", igangsette: "starte", lokalisering: "plassering", vedtatte: "vedtatt", foreslåtte: "foreslått", oversetting: "oversettelse", varsling: "varsel", disponering: "bruk", underrette: "informere", fremstår: "virker", framstår: "virker", samediggi: "sametinget", stigende: "voksende", utarbeidelse: "utarbeiding", innvilget: "bevilget", innvilge: "bevilge", innvilges: "bevilges", innvilger: "bevilger", foreta: "utføre", foretas: "utføres", foretar: "utfører", fordrer: "krever", foreligger: "finnes", tilknyttet: "knyttet", planlagte: "planlagt", satsning: "satsing", satsningen: "satsingen", revidering: "revisjon", implementering: "gjennomføring", samtlige: "alle", henvendelse: "forespørsel", rådgivning: "veiledning", inntjening: "inntekt", tilstedeværelse: "nærvær", truede: "truet", angitt: "oppgitt", angir: "oppgir", avgitt: "gitt", hvilket: "hvilken", bevaring: "vern", økende: "voksende", jobb: "arbeid", jobben: "arbeidet", jobbe: "arbeide", jobber: "arbeider", jobbet: "arbeidet", jobba: "arbeidet" };
const NBL_MOTION = new Set(["gå", "komme", "reise", "dra", "kjøre", "flytte", "løpe", "sende", "legge", "sette", "bringe", "fly", "hoppe", "falle", "ro", "seile", "svømme", "vende", "putte", "stappe", "kaste", "helle", "flytte"]);
const NBL_DETTE = new Set("kreve gi bety innebære skape koste endre forandre påvirke løse dekke vise bekrefte forklare omfatte inneholde ødelegge åpne trenge hjelpe require mean give create solve change affect show explain involve include cover demand need cause contain help confirm destroy".split(" "));
const NBL_MODAL = { __proto__: null, kan: ["sáhttit", "Prs"], kunne: ["sáhttit", "Prt"], må: ["fertet", "Prs"], måtte: ["fertet", "Prt"], vil: ["háliidit", "Prs"], ville: ["háliidit", "Prt"],
  skal: ["galgat", "Prs"], skulle: ["galgat", "Prt"], pleier: ["lávet", "Prs"], pleide: ["lávet", "Prt"], bør: ["berret", "Prs"] };
const NBL_NUM = { __proto__: null, elleve: "oktanuppelohkái", tolv: "guoktenuppelohkái", tretten: "golbmanuppelohkái", fjorten: "njealljenuppelohkái", femten: "vihttanuppelohkái", seksten: "guhttanuppelohkái", sytten: "čiežanuppelohkái", atten: "gávccinuppelohkái", nitten: "ovccinuppelohkái", tjue: "guoktelogi", tretti: "golbmalogi", førti: "njealljelogi", femti: "vihttalogi", seksti: "guhttalogi", sytti: "čiežalogi", åtti: "gávccilogi", nitti: "ovccilogi", hundre: "čuođi", tusen: "duhát", to: "guokte", tre: "golbma", fire: "njeallje", fem: "vihtta", seks: "guhtta", sju: "čieža", åtte: "gávcci", ni: "ovcci", ti: "logi", en: "okta", ett: "okta" };
// Prepositio -> [sija paikallaan, sija liikkeessä] tai postpositio genetiivin kanssa
const NBL_PREP = { __proto__: null, xxlahka: ["Gen lahka", "Gen lahka"], i: ["Loc", "Ill"], på: ["Loc", "Ill"], til: ["Ill", "Ill"], fra: ["Loc", "Loc"], med: ["Com", "Com"], av: ["Loc", "Loc"], for: ["Ill", "Ill"],
  hos: ["Gen luhtte", "Gen lusa"], under: ["Gen vuolde", "Gen vuollái"], bak: ["Gen duohken", "Gen duohkái"], ved: ["Gen bálddas", "Gen báldii"],
  om: ["Gen birra", "Gen birra"], rundt: ["Gen birra", "Gen birra"], blant: ["Gen gaskkas", "Gen gaskii"], gjennom: ["Gen čađa", "Gen čađa"], innenfor: ["Gen siskkobealde", "Gen siskkobeallái"],
  utenfor: ["Gen olggobealde", "Gen olggobeallái"], foran: ["Gen ovddas", "Gen ovdii"], langs: ["Gen guora", "Gen guora"], blant_: null, mot: ["Gen guvlui", "Gen guvlui"], etter: ["Gen maŋŋá", "Gen maŋŋá"], uten: ["Gen haga", "Gen haga"], via: ["Gen bokte", "Gen bokte"], ifølge: ["Gen mielde", "Gen mielde"], innen: ["Gen rádjai", "Gen rádjai"], over: ["Gen badjel", "Gen badjel"] };

// Lisämuodot Norsk ordbankista (lauseet-nb-forms.json, CC BY): sanakirjan norjan sanojen taivutusmuodot, joita nob_forms ei
// kata (bryr = bry, anser = anse, hånda = hånd); ladataan Lauseen avautuessa. { muoto: [perusmuoto, sanaluokka, solu] }
let NBL_EXTRA = null;
const nblExtra = () => (typeof window !== "undefined" && window.__NBL_EXTRA) || NBL_EXTRA || wordMap({});
// Kellonajat (data/kello.json, GiellaLT:n kellogeneraattori): "fem over ett" -> "vihtta badjel okta"
let NBL_KELLO = null;
function nblLoadKello(then) {
  if (NBL_KELLO) return;
  NBL_KELLO = {};
  try { fetch("data/kello.json").then((r) => r.json()).then((j) => { const m = { __proto__: null }; for (const r of j.rows || []) if (r.nb && r.sme) m[r.nb.lrp(/^Klokka er /i, "").lrp(/[.]$/, "").toLowerCase()] = r.sme; NBL_KELLO = m; lauseCache.clear?.(); if (then) then(); }).catch(() => {}); } catch (e) { /* ei verkkoa */ }
}
function nblLoadExtra(then) {
  nblLoadKello(then);
  if (NBL_EXTRA || (typeof window !== "undefined" && window.__NBL_EXTRA)) return;
  NBL_EXTRA = wordMap({});
  try { fetch("lauseet-nb-forms.json").then((r) => r.json()).then((j) => { NBL_EXTRA = wordMap(j); lauseCache.clear?.(); if (then) then(); }).catch(() => {}); } catch (e) { /* ei verkkoa */ }
}
// Lähdekieli (käyttäjä 08.12.: englanti norjan jälkeen): "nob" tai "eng" (lauseet-en.js asettaa ja palauttaa)
let NBL_SRC = "nob";
// Kahden verbin yhteinen muoto: arkinen verbi (Jeg skrev et brev = čállit, ei skreve = háhccát; vakte = vekke, ei vake; 25.12.)
const NBL_FORM_BASE = { __proto__: null, skrev: "skrive", skrevet: "skrive", brakte: "bringe", brakt: "bringe", rakte: "rekke", rakt: "rekke", vakte: "vekke", vakt: "vekke", brekt: "brekke", bante: "banne", bant: "banne",
  bad: "be", beit: "bite", knakk: "knekke", led: "lide", skjøt: "skyte", slapp: "slippe", smatt: "smette", tagg: "tigge" };  // mennyt aika, ei harvinaisen verbin käskymuoto
// Kahden substantiivin yhteinen monikko: arkinen sana (nesene = nenät, ei niemet; endene = päät, ei sorsat)
const NBL_FORM_NOUN = { __proto__: null, nesene: "nese", endene: "ende", motene: "mote", merkene: "merke", verdene: "verden" };
const NBL_WEARV = { __proto__: null, xxvo: "coggat", xxvf: "nuollat", xxvg: "gárvodit", xxvn: "nuoladit" };
function nblForms(w) {
  if (/^xxv[ofgn]/.ltx(w)) { const f = w.slice(4); return ({ __proto__: null, ta: ["Inf", "Imp"], kle: ["Inf", "Imp"], tar: ["Prs"], kler: ["Prs"], tok: ["Prt"], kledde: ["Prt"], tatt: ["PrfPrc"], kledd: ["PrfPrc"] }[f] || []).map((cell) => ({ base: w.slice(0, 4), cell, pos: "V" })); }
  if (NBL_SRC !== "eng" && NBL_FORM_NOUN[w]) return [{ base: NBL_FORM_NOUN[w], cell: "Pl+Def", pos: "N" }];
  const a = NBL_SRC === "eng" ? (typeof enlForms === "function" ? enlForms(w) : []) : translationFormsOf(w, "nob"), b = NBL_SRC !== "eng" && NBL_FORM_BASE[w];
  if (NBL_SRC !== "eng" && /^(bake|baker|bakte|bakt)$/.ltx(w)) return [{ base: "bake", cell: { __proto__: null, bake: "Inf", baker: "Prs", bakte: "Prt", bakt: "PrfPrc" }[w], pos: "V" }];  // ei bak (takapuoli) monikossa
  return b && a.some((x) => x.pos === "V" && x.base === b) ? a.filter((x) => x.pos !== "V" || x.base === b) : a;
}
function nblCandidates(base, pos) {
  const rows = nblCandidates0(base, pos), want = pos === "V" && /^(nb:)?(spille|play)$/.ltx(base) && NBL_VERB_PREF[base.replace("nb:", "")], id = want && nblCandidatesSme(want);
  if (pos !== "V" && /^(familie|family)$/.ltx(base)) return rows.slice().sort((a, b) => (b.sme_lemma === "bearaš") - (a.sme_lemma === "bearaš"));  // familie = bearaš, ei joavku
  // pose = seahkka (plastpose = plástaseahkka, sovepose = oađđenseahkka), ei busse, joka on teksteissä lähes aina bussi (käyttäjä 25.12.)
  if (base === "pose" && pos !== "V") { const s = nblCandidatesSme("seahkka", "N"); return s ? [{ ...(rows.find((x) => x.id === s) || {}), id: s, sme_lemma: "seahkka", pos: "N" }, ...rows.filter((x) => x.id !== s)] : rows; }
  if (pos === "V" && /^(nb:)?bite$/.ltx(base)) { const g = rows.find((x) => x.sme_lemma === "gáskit"); return g ? [g, ...rows.filter((x) => x !== g)] : rows; }  // Hunden bet Máhtte = Beana gáskkii Máhte (oli borai = söi; B170-030)
  if (!id) return rows;  // modaalin ja å-infinitiivin jälkeenkin sama verbi (Kan du spille gitar? = čuojahit; 25.12.)
  return [rows.find((x) => x.sme_lemma === want) || { id, sme_lemma: want, pos: "V" }, ...rows.filter((x) => x.sme_lemma !== want)];
}
function nblCandidates0(base, pos) {
  if (NBL_SRC === "eng") return typeof enlCandidates === "function" ? enlCandidates(base, pos) : [];
  if (NBL_WEARV[base]) return all("SELECT id, sme_lemma, pos, freq, sem, 0 AS nr, 0 AS at FROM dictionary WHERE sme_lemma = ? AND pos = 'V' LIMIT 1", [NBL_WEARV[base]]);
  return lauseCached(`nb\u0000${base}\u0000${pos}`, () => {
    let rows = [];
    try {
      rows = all(`SELECT d.id, d.sme_lemma, d.pos, d.freq, d.sem, MIN(COALESCE(i.nr, 9)) AS nr, MIN(i.first) AS at
        FROM nob_items i JOIN dictionary d ON d.id = i.word_id WHERE i.item = ? GROUP BY d.id`, [fold(base)]);
    } catch (e) { return []; }
    const lower = rows.some((r) => !/^\p{Lu}/u.ltx(r.sme_lemma));
    // Yksittäinen kirjain ei ole paikannimi (s = Bártnatvuonvággi: lyhenne paikannimiaineistossa; yötesti 09.12.)
    if (String(base).length <= 1) rows = rows.filter((r) => !/^\p{Lu}/u.ltx(r.sme_lemma));
    return rows.filter((r) => !r.sme_lemma.includes(" ") && (!lower || !/^\p{Lu}/u.ltx(r.sme_lemma)) && !/^-|-$/.ltx(r.sme_lemma))
      .sort((a, b) => ((pos && a.pos !== pos) - (pos && b.pos !== pos)) || (a.at - b.at) || NBL_RANK(a, b)).slice(0, 6);
  });
}
let NBL_RANK = (a, b) => ((b.freq || 0) - (a.freq || 0)) || (a.nr - b.nr);
// Konditionaali (testi 10.12.): Hvis jeg hadde tid, ville jeg komme = Jus mus livččii áigi, de mun boađášin. Ehtolauseen ja
// ville-päälauseen virkkeessä preteriti tehdään konditionaaliksi (ennen "Jus mus lei áigi, háliidedjen mun boahtit").
let NBL_COND = false, NBL_DEPTH = 0;
const NBL_COND_LEAT = { __proto__: null, ledjen: "livččen", ledjet: "livččet", lei: "livččii", leimme: "livččiime", leiddet: "livččiide", leigga: "livččiiga", leimmet: "livččiimet", ledje: "livčče" };
// dette/denne/disse objektina, kun verbin ja sen välissä on ikke tai kääntynyt subjekti: Jeg forstår ikke dette, Kjenner du disse?
// Ei subjektina: Fungerer ikke dette? (verbi lauseen alussa ilman persoonapronominia)
function nblObjAfterNeg(words, n) {
  let k = n - 1, neg = false, pron = false;
  if (words[k]?.kind === "neg") { neg = true; k--; }
  if (words[k]?.kind === "pron" && words[k].pcase === "Nom") { pron = true; k--; }
  if (words[k]?.w === "ha" && words[k].fixed === "") return true;  // vil (ikke) ha dette = in háliid dán
  const v = words[k];
  if (!v || v.punct || v.kind || !(v.an || []).some((a) => a.pos === "V" && /^(Prs|Prt|Inf)$/.ltx(a.cell))) return false;
  if (pron) return true;
  return (neg || words[n].w === "disse") && k > 0;
}
// Ilman if-sanaa: You'd win, That would be nice, Det ville være fint = konditionaali, kun lauseessa ei ole muuta mennyttä aikaa
function nblWouldAlone(text) {
  const s = String(text || "").lrp(/§/g, "");
  if (NBL_SRC !== "eng" && /(?<!\p{L})ville(?: (?:jeg|du|han|hun|vi|dere|de))?(?: (?:ikke|aldri|nok|også|heller))* (?:gjort|sagt|kjøpt|valgt|spist|tatt|gått|kommet|vært|blitt|reist|ventet|skrevet|spurt|solgt|gitt|hjulpet)(?!\p{L})/iu.ltx(s) && !/(?<!\p{L})(?:sa|visste|trodde|var|hadde|ble|kom|gikk|da|at|som|fordi)(?!\p{L})/iu.ltx(s)) return true;
  if (NBL_SRC !== "eng") return /(?<!\p{L})(?:det|dette) ville (?:ikke |nok |også )?(?:være|bli|ta|koste|hjelpe|passe)(?!\p{L})/iu.ltx(s) && !/(?<!\p{L})(?:sa|visste|trodde|var|hadde|ble|kom|gikk|da|at|som|fordi)(?!\p{L})/iu.ltx(s);
  if (!/(?<!\p{L})(?:ville|would)(?!\p{L})|\p{L}['’]d (?!better|been|had)/iu.ltx(s) || /(?<!\p{L})(?:would|['’]d|ville)(?: (?:you|not|really|never))? (?:rather|like|love|mind|prefer|have|håndhilse|foretrekke|used)(?!\p{L})/iu.ltx(s.lrp(/['’]d /g, " would "))) return false;
  return !s.lrp(/(?<!\p{L})(?:be|være) \p{L}+ed(?!\p{L})/giu, "").split(/[^\p{L}'’]+/u).some((w) => { const l = w.toLowerCase(); return /^(?:was|were|did|had|said|knew|who|wish|that|xxat|xxsom|var|hadde|when|because|sa)$/.ltx(l) && !(l === "that" && /^\s*that/i.ltx(s)) || /^\p{Ll}{2,}ed$/u.ltx(l) && !/^(?:need|feed|seed|bed|red|speed|indeed|bleed|breed|weed|reindeed)$/.ltx(l) || Object.values(ENL_PAST).includes(l) && !/^(?:read|put|cut|let|set|hit|hurt|cost|shut|spread|beat|quit|bet)$/.ltx(l); });
}
function nblIsCond(text) { return nblWouldAlone(text) || /(?<!\p{L})(hvis|dersom|if)(?!\p{L})/iu.ltx(text) && (/(?<!\p{L})(ville|would)(?!\p{L})|\p{L}'d(?!\p{L})/iu.ltx(text) || /, *(?:(?:i|you|he|she|we|they|xx\S+) )?(?:hadde|had)(?!\p{L})/iu.ltx(text))
  // päälause ensin: Jeg ville ha kommet hvis jeg hadde hatt tid / Jeg hadde kommet hvis jeg hadde visst (ei kysyä/miettiä if)
  || /(?<!\p{L})(hadde|had)(?!\p{L})[^,.!?]*,? (hvis|dersom|if) [^,.!?]*(?<!\p{L})(hadde|had|visste|knew|var|were)(?!\p{L})/iu.ltx(text) && !/(?<!\p{L})(asked|ask|wondered|wonder|spurte|lurte|know|checked)(?!\p{L})/iu.ltx(text)
  || /(?<!\p{L})ville(?: (?:jeg|du|han|hun|vi|dere|de|man|det))?(?: ikke)? ha (?:\p{L}+(?:et|t|dd))(?!\p{L})/iu.ltx(text) && !/(?<!\p{L})ha (?:det|godt|litt|mye|rett|vondt|et|mat)(?!\p{L})/iu.ltx(text); }
// Mennyt konditionaali (yötesti 11.12.): ville (jeg) kommet / ville ha kommet = hadde jeg kommet = de mun livččen boahtán
// (ennen "de háliidivččen mun boahtán"). Partisiippi: -et, -t, -dd (kommet, kjøpt, gjort, sett, bodd), ei infinitiivi.
const NBL_PRF_PRC = /^(?:\p{L}+(?:et|t|dd)|vært|hatt|gått|sett|blitt)$/iu;
function nblPastCond(text) {
  // vain päälauseen alussa ehtolauseen jälkeen (Hvis …, ville jeg kommet); sivulauseen ville jää (at jeg ville klart det)
  text = String(text).lrp(/(?<!\p{L})ville( (?:jeg|du|han|hun|vi|dere|de|man|det))?( ikke)? ha (\p{L}+)(?!\p{L})/gu, (m, p, neg, w) => NBL_PRF_PRC.test(w) && !/^(det|godt|litt|mye|ut|vondt|rett|mat|et)$/i.ltx(w) ? `hadde${p || ""}${neg || ""} ${w}` : m);
  if (nblWouldAlone(text) || /(?<!\p{L})ville [^,.!?]*(?<!\p{L})(?:hvis|dersom)(?!\p{L})/iu.ltx(text)) text = text.lrp(/(?<!\p{L})ville( (?:jeg|du|han|hun|vi|dere|de|man|det))?( ikke| aldri)? (\p{L}+)(?!\p{L})/gu, (m, p, neg, w) => (NBL_PRF_PRC.test(w) && !/^(det|godt|litt|mye|ut|vondt|rett)$/i.ltx(w) ? `hadde${p || ""}${neg || ""} ${w}` : m));
  return String(text).lrp(/(, *)([Vv])ille( (?:jeg|du|han|hun|vi|dere|de|man|det))?( ikke)?(?: ha)? (\p{L}+)(?!\p{L})/gu,
    (m, c, v, p, neg, w) => NBL_PRF_PRC.test(w) && !/^(det|godt|litt|mye|ut|vondt|rett)$/i.ltx(w) ? `${c}hadde${p || ""}${neg || ""} ${w}` : m);
}
// Kahden tavun jälkeen supistumaton -it-verbi (heahpanit, suorganit): persoona pronominista
const NBL_P = { __proto__: null, jeg: 0, i: 0, du: 1, you: 1, han: 2, hun: 2, he: 2, she: 2, vi: 3, we: 3, dere: 4, de: 5, they: 5 };
function nblItVerb(p, stem, past) { const k = NBL_P[p.toLowerCase()] ?? 2; return stem + (past ? ["in", "it", "ii", "eimmet", "eiddet", "edje"] : ["an", "at", "a", "it", "ehpet", "it"])[k]; }
function nblDolkai(p) { return ["dolken", "dolket", "dolkkai", "dolkkaimet", "dolkkaidet", "dolke"][NBL_P[p.toLowerCase()] ?? 2]; }
// Lukusana sanan sijan mukaan: guovtti mánnái (tekstit 286 / 1), guvttiin nieiddain (699 / 0), golmmain mánáin (345 / 0)
const NBL_NUMC = { __proto__: null, guokte: ["guovtti", "guvttiin"], golbma: ["golmma", "golmmain"], njeallje: ["njealji", "njeljiin"], vihtta: ["viđa", "viđain"], guhtta: ["guđa", ""], guovtti: ["guovtti", "guvttiin"], golmma: ["golmma", "golmmain"], njealji: ["njealji", "njeljiin"], "viđa": ["viđa", "viđain"] };
function nblNumCase(r) {
  return r.lrp(/(?<!\p{L}|beal |diibmu |nuppelohkái )(guokte|golbma|njeallje|vihtta|guhtta|guovtti|golmma|njealji|viđa) (\p{Ll}{3,})(?!\p{L})/gu, (m, n, w) => {
    try {
      const g = all("SELECT t.tag AS g FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ? AND d.pos = 'N'", [w]).map((x) => x.g);
      if (!g.length || g.some((x) => /^Sg\+(Gen|Acc|Nom)$/.ltx(x))) return m;
      const q = g.includes("Sg+Com") ? NBL_NUMC[n][1] : g.includes("Sg+Ill") ? NBL_NUMC[n][0] : ""; return q ? `${q} ${w}` : m;
    } catch (e) { return m; }
  });
}
const NBL_LOC = ["mus", "dus", "sus", "mis", "dis", "sis"];
// Paikallissija tai komitatiivi illatiiviksi (beatnagis = beatnagii, dás = dása); tuntematon sana ennallaan
function nblToIll(w, acc, plur) {
  const p = { __proto__: null, mus: "munnje", dus: "dutnje", sus: "sutnje", mis: "midjiide", dis: "didjiide", sis: "sidjiide", muinna: "munnje", duinna: "dutnje", suinna: "sutnje", minguin: "midjiide", dinguin: "didjiide", singuin: "sidjiide", "dás": "dása", das: "dasa" }[w.toLowerCase()]; if (p) return p;
  try {
    const r = all(`SELECT p.word_id AS id, t.tag AS g FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ? AND d.pos = 'N' AND t.tag IN ('Sg+Loc','Pl+Loc','Sg+Com'${acc ? ",'Sg+Acc','Pl+Acc'" : ""}) ORDER BY t.tag = 'Pl+Loc' ${plur ? "DESC" : "ASC"} LIMIT 1`, [w])[0];
    return (r && loadWord(r.id).paradigm.get(r.g.slice(0, 2) + "+Ill")?.[0]) || w;
  } catch (e) { return w; }
}
const NBL_FOLK = { __proto__: null, to: "guovtti", tre: "golmma", fire: "njealji", fem: "viđa", seks: "guđa", sju: "čieža", syv: "čieža", "åtte": "gávcci", ni: "ovcci", ti: "logi", two: "guovtti", three: "golmma", four: "njealji", five: "viđa", six: "guđa", seven: "čieža", eight: "gávcci", nine: "ovcci", ten: "logi" };
const NBL_VEADJIT = { __proto__: null, jeg: "veaján", du: "veaját", han: "veadjá", hun: "veadjá", vi: "veadjit", dere: "veadjibehtet", de: "vedjet", alle: "vedjet", i: "veaján", you: "veaját", he: "veadjá", she: "veadjá", we: "veadjit", they: "vedjet", everyone: "vedjet", everybody: "vedjet" };
// Omistajan nimi lokatiiviin: Mari har hund = Maris lea beana (oli "Mari lea beana" eli Mari on koira); Mari og Ole har = Maris ja Ovllás
function nblOwnerNames(out, n) {
  const loc = (o) => { const w = o?.text || ""; if (o?.noun && o.id) { const f = nblForm(o.id, (o.num || "Sg") + "+Loc"); if (f) { o.text = f; return true; } } if (!/^\p{Lu}[\p{L}-]+$/u.ltx(w) || /(?:s|as|is)$/.ltx(w) && o.owner) return false; o.owner = true; const f = lauseNameId(w) ? lauseNameForm(w, "Sg+Loc") : w + (/[aeiouáéöäåøæy]$/i.ltx(w) ? "s" : "is"); if (f) o.text = f; return !!f; };
  let k = n ? out.indexOf(n) : out.length - 1;
  if (!(n && n.id && nblForm(n.id, (n.num || "Sg") + "+Loc")) && !loc(out[k])) return;
  while (k >= 2 && out[k - 1].text === "ja" && loc(out[k - 2])) k -= 2;
}
// Toinen verbi samaan muotoon: maŋŋonit massit-verbin paikalle (mun massen busse = mun maŋŋonin busses). Persoona edeltävästä pronominista.
function nblSwapVerb(form, from, to, before) {
  const id = (l) => all("SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = 'V' LIMIT 1", [l])[0]?.id;
  try {
    const go = /go$/.ltx(form) && !/^\p{L}{1,3}go$/u.ltx(form) ? "go" : "", f = form.toLowerCase().lrp(/go$/, go ? "" : "go"), a = id(from), b = id(to); if (!a || !b) return "";
    const tags = [...loadWord(a).paradigm].filter(([, v]) => v.includes(f)).map(([k]) => k).filter((k) => /^(Ind\+Pr|Inf$|PrfPrc$|Cond\+Prs|Imprt\+)/.ltx(k));
    const w = String(before || "").toLowerCase().trim().split(/\s+/).slice(-2), l = w[w.length - 1] || "", per = ({ __proto__: null, mun: "Sg1", don: "Sg2", son: "Sg3", mii: "Pl1", dii: "Pl2", sii: "Pl3" })[l] || (/^(in|it|ii|eat|ehpet|eai|ean|eaba|livčče)$/.ltx(l) || w.includes("eai") || w.includes("ii") ? "ConNeg" : "");
    const aux = /^(lean|leat|lea|lei|ledjen|ledjet|ledje|leimmet|leiddet|livččen|livččet|livččii|leago|leatgo|leango|juo)$/.ltx(l), mod = /^(?:sáht|galg|fert|háliid|dáht|máht|oaččo|áigg?|berre)\p{L}*$/u.ltx(l);
    const go2 = (re) => tags.find((k) => re.test(k));
    const tag = aux && go2(/^PrfPrc$/) || mod && go2(/^Inf$/) || per && (go2(new RegExp(`\\+${per}$`)) || per === "ConNeg" && go2(/^PrfPrc$/)) || go2(/^Ind\+Prt/) || tags[0];
    const c = tag && loadWord(b).paradigm.get(tag); if (!c?.length) return "";
    const r = (c.find((x) => c.some((y) => /edje/.ltx(y)) && !/edje/.ltx(x)) || c[0]) + go;
    return /^\p{Lu}/u.ltx(form) ? r.charAt(0).toUpperCase() + r.slice(1) : r;
  } catch (e) { return ""; }
}
function nblComparative(w, k = "Comp", attr = true) {
  if (/vaččat$/.ltx(w)) w = w.lrp(/ččat$/, "š");
  if (w === "čáppa") return k === "Comp" ? "čábbát" : "čábbámus";
  try {
    const x = all("SELECT d.id, t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ? AND d.pos = 'A' AND t.tag IN ('Attr', 'Sg+Nom')", [w]);
    if (!x.length || all("SELECT 1 FROM dictionary WHERE sme_lemma = ? AND pos = 'N' LIMIT 1", [w]).length) return "";
    const pred = x.some((y) => y.tag === "Sg+Nom"); if (!pred && !attr) return "";
    const c = loadWord(x[0].id).paradigm.get(k + (pred ? "+Sg+Nom" : "+Attr")) || [];
    if (k !== "Comp") return c.find((f) => /eamos$/.ltx(f)) || c[0] || "";
    return c.find((f) => /eabbo$/.ltx(f)) || c.find((f) => /bbo$/.ltx(f)) || c[0] || "";
  } catch (e) { return ""; }
}
const nblPolite = (g) => g.lrp(/^Sáhtt(engo|etgo)(?!\p{L})|^Sáht(iigo|iimetgo|iidetgo|tegoson)(?!\p{L})/u, (m) => ({ __proto__: null, Sáhttengo: "Sáhtášingo", Sáhttetgo: "Sáhtášitgo", Sáhtiigo: "Sáhtášiigo", Sáhtiimetgo: "Sáhtášeimmetgo", Sáhtiidetgo: "Sáhtášeiddetgo" })[m] || m);
function nblForm(id, tag) {
  // burde = berrešit (konditionaali kuten sanakirjan esimerkeissä: Soai berrešeigga vuolgit), ei imperfekti berrejedjet (25.12.)
  if (/^Ind\+Prt\+|^PrfPrc$/.ltx(tag) && loadWord(id).word?.sme_lemma === "berret") { const c = loadWord(id).paradigm.get(tag === "PrfPrc" ? "Cond+Prs+ConNeg" : tag.replace("Ind+Prt+", "Cond+Prs+")), k = c && c.find((f) => f.includes("š")); if (k) return k; }
  // konditionaalin -š-/-čč- muoto ennen murteellista -l-muotoa (boađášin, ei boađálin)
  if (NBL_COND && /^(Ind\+Prt\+|Cond\+)/.ltx(tag)) { const c = loadWord(id).paradigm.get(tag.replace("Ind+Prt+", "Cond+Prs+")); if (c && c.length) return c.find((f) => { const k = f.lastIndexOf("š"); return k >= 0 && c.includes(f.slice(0, k) + "l" + f.slice(k + 1)); }) || c[0]; }
  const w0 = loadWord(id), f = w0.paradigm.get(tag);
  if (!f || !f.length) return null;
  // muitaledje, ei muitale (tekstit 1 493 / 34)
  if (tag === "Ind+Prt+Pl3" && f.length > 1) { const p = f.find((x) => /edje$/.ltx(x) && f.includes(x.slice(0, -3))); if (p) return p; }
  // beroš, ei beros (tekstit 1 235 / 40); muilla sanoilla ensimmäinen muoto
  if (w0.word?.sme_lemma === "beroštit") return f.find((x) => x.startsWith("berošt") || x === "beroš") || f[0];
  return f[0];
}

// Yliaste ilman substantiivia taipuu kuin substantiivi: De eldste sover = Boarrásamosat ođđet, Jeg så de eldste = boarrásamosiid
// (B170-152). Muodot sanakirjan omasta hakusanasta (buoremus, boarráseamos); muut -mus-sanat taipuvat kuin buoremus (nuoramusat).
function nblSupNoun(t, toks) {
  const k = toks.indexOf(t), eng = NBL_SRC === "eng", w = t.w || "", ds = [];
  if (!eng && /^(første|siste|neste|fleste|meste|minste|nærmeste|eneste)$/.ltx(w) || !(eng ? /^§\+?\p{Ll}+(?:st|er)$/u : /(?:ste|re)$/).test(w) || eng && /^§\+?(first|last|next|most|least|past|just|better|worse|more|less|later|latter|former|longer|sooner|other|earlier|further)$/.ltx(w) || !eng && /^(bedre|verre|mer|mindre|lenger|senere|tidligere|andre|nærmere|videre)$/.ltx(w)) return false;
  if (!/^§?\+?(best|beste|verste|worst|younger|elder)$/.ltx(w) && nblForms(w).some((x) => x.pos === "N")) return false;  // the forest, the guest
  // den eldre, the older one = boarrásabbo; de eldre = vanhukset jää omaksi sanakseen
  const K = (eng ? /er$/ : /re$/).test(w) ? "Comp" : "Superl"; if (K === "Comp" && /^(?:enn|§?than)$/.ltx(toks[k + 1]?.w || "")) return false;
  const a = !eng && { __proto__: null, beste: { base: "god" }, verste: { base: "dårlig" } }[w] || nblForms(w).find((x) => x.pos === "A" && (x.cell || "").startsWith(K))
    || !eng && K === "Superl" && ((e) => e && e[1] === "A" && e[2] === "Pl" && !/st$/.ltx(e[0]) ? { base: e[0] } : null)(nblExtra()[w]);
  if (!a) return false;
  let j = k - 1; const num = (x) => x && !x.punct && (x.kind === "num" || /^(to|tre|fire|fem|seks|sju|syv|åtte|ni|ti|\d+)$/.ltx(x.w || "") || !!NBL_NUM[x.w]);
  let n = null; if (num(toks[j])) n = toks[j--];
  const d = toks[j], art = !eng && d && !d.punct && /^(de|den|det)$/.ltx(d.w || "") ? d : null;
  if (eng ? !/^§\+/.ltx(w) && !n : !art || K === "Comp" && art.w !== "den") return false;
  if (!eng && art.w === "det" && /^(i|på)$/.ltx(toks[j - 1]?.w || "")) return false;  // på det beste
  if (!eng && K === "Comp" && toks[k + 1] && !toks[k + 1].punct && nblForms(toks[k + 1].w || "").some((x) => x.pos === "N")) return false;  // den lengre vei
  const n1 = toks[k + 1], n2 = toks[k + 2], f1 = n1 && !n1.punct ? nblForms(n1.w || "") : [], f2 = n1 && !n1.punct && n2 && !n2.punct ? nblForms(n2.w || "") : [];
  const isN = (f, x) => f.some((y) => y.pos === "N" && (/Def/.ltx(y.cell || "") || eng)) || f.length > 0 && f.every((y) => y.pos === "N");
  const isV = f1.some((y) => y.pos === "V" && /^(Prs|Prt|Inf)$/.ltx(y.cell || ""));
  if (n1 && !n1.punct && (!f1.length && !n1.kind && !n1.prep && NBL_PREP[n1.w] === undefined && !/^(er|var|har|hadde|kan|vil|må|skal|kunne|ville|skulle|bør|ble|blir|og|eller|men|som|ikke|i|nå|her|der|a[vt]|å)$/.ltx(n1.w || "")
    || isN(f1) && !(eng && isV && (!n2 || n2.punct)) || f1.some((y) => y.pos === "A") && (isN(f2) || !isV))) return false;
  if (eng && !n && isV && toks.slice(0, k).some((x) => x.kind === "be")) return false;  // What's the worst tattoo: substantiivi, vaikka sanakirjassa on vain verbi
  const pk = nblPick({ ...t, w: a.base, an: [{ base: a.base, pos: "A", cell: "Pos" }] }, "A");
  if (!pk) return false;
  const L = (loadWord(pk.c.id).paradigm.get(K + "+Sg+Nom") || []).map((x) => x.lrp(/ .*/, ""));
  let c = L.length && all(`SELECT id, sme_lemma FROM dictionary WHERE pos = 'A' AND sme_lemma IN (${L.map(() => "?").join(",")})`, L).find((r) => { const p = loadWord(r.id).paradigm; return p.has("Pl+Nom") && (p.get("Sg+Nom") || []).includes(r.sme_lemma); });
  // Ei omaa hakusanaa: sijapäätteet samantyyppiseltä sanalta (lauseCmpForm: tyypit tarkistettu generaattorilla)
  if (!c) for (const [end, lemma, old] of [["abbo", "boarráseabbo", "boarrás"], ["amos", "boarráseamos", "boarrás"], ["mus", "buoremus", "buoremus"], ["t", "buoret", "buore"]]) {
    const b = L.filter((x) => !/š/.ltx(pk.c.sme_lemma.slice(0, -2)) || /š/.ltx(x)).find((x) => x.endsWith(end)), id = b && nblCandidatesSme(lemma, "A");
    if (id) { c = { id, sme_lemma: lemma }; t.supStem = end === "mus" ? b : b.slice(0, -end.length); t.supOld = old; break; }
  }
  if (!c) return false;
  const verb = (n1?.raw || "").toLowerCase(), pl = !!n || (eng ? !ENL_SUP_SG && isV && f1.some((y) => y.pos === "V" && y.cell !== "Prt") && !/s$/.ltx(verb) : art.w === "de");
  if (art) { art.article = true; art.fixed = ""; art.fixedWord = true; art.kind = null; }
  t.smeId = c.id; t.supN = pk.c; t.forcePl = pl; t.an = [{ base: c.sme_lemma, pos: "N", cell: pl ? "Pl+Def" : "Sg+Def" }];
  return true;
}
// Adjektiivi yksin määräisenä = dat + taivutettu adjektiivi: Jeg vil ha den røde, I want the red one = Háliidan dan ruoksada
// (oidnen dan ođđasa); a red one = ruoksada. Vain tavalliset värit ja ominaisuudet, eikä kun perässä on substantiivi.
const NBL_ADJ_ALONE = { __proto__: null, røde: "rød", blå: "blå", grønne: "grønn", gule: "gul", svarte: "svart", hvite: "hvit", brune: "brun", grå: "grå", store: "stor", nye: "ny", gamle: "gammel", red: "", blue: "", green: "", yellow: "", black: "", white: "", brown: "", big: "", large: "", small: "", little: "", new: "", old: "" };
function nblAdjNoun(t, toks) {
  const eng = NBL_SRC === "eng", k = toks.indexOf(t), w = (t.w || "").lrp(/^§\+?/, ""), d = toks[k - 1], n1 = toks[k + 1];
  if (NBL_ADJ_ALONE[w] === undefined || eng !== (NBL_ADJ_ALONE[w] === "")) return false;
  const one = eng && n1 && /^(?:en|§\+?ones?)$/.ltx(n1.w || "") ? n1 : null, art = d && !d.punct && /^(den|de)$/.ltx(d.w || "") ? d : null, nx = one ? toks[k + 2] : n1;
  if (eng ? !one : !art || art.w === "de" && k < 2) return false;
  if (!eng && nx && !(nx.punct && /^\s*[.!?]/.ltx(nx.punct)) && !/^(er|var|har|hadde|kan|vil|må|skal|i|på|til|fra|med|her|der|nå|ikke|også)$/.ltx(nx.w || "")) return false;
  // Den svarte ikke, De spurte og de svarte = vastasi: musta vain, kun lauseessa on toinen verbi (De svarte er best, Jeg liker de svarte)
  if (w === "svarte" && !/^(er|var|har|hadde|kan|vil|må|skal)$/.ltx(nx?.w || "") && (!toks[k - 2] || toks[k - 2].punct || /^(og|men|så|for|når|da|hvis|dersom|at|som|fordi|mens|om|hva|hvem|hvorfor|hvordan)$/.ltx(toks[k - 2].w || ""))) return false;
  const base = eng ? w : NBL_ADJ_ALONE[w], pk = nblPick({ ...t, w: base, an: [{ base, pos: "A", cell: "Pos" }] }, "A");
  if (!pk || !nblForm(pk.c.id, "Sg+Acc")) return false;
  const pl = one ? /ones$/.ltx(one.w) : art.w === "de";
  if (one && k < 3 && nx && !nx.punct && !nx.kind && nblForms(nx.w || "").some((x) => x.pos === "V" && x.cell === "Prs")) nx.forceV = true;  // The little one sleeps = oađđá (ei nahkárat)
  if (one) { one.article = true; one.fixed = ""; one.fixedWord = true; one.kind = null; one.an = []; }
  if (art) { art.kind = "dem"; art.demAttr = true; }
  t.smeId = pk.c.id; t.forcePl = pl; t.an = [{ base: pk.c.sme_lemma, pos: "N", cell: pl ? "Pl+Def" : "Sg+Def" }];
  return true;
}
// Jäsennys: sanat ja välimerkit, sanan tulkinnat ja saamen sana
// Tom, Ken, Bill, Rose …: nimi, joka on myös tavallinen sana. Lauseen keskellä iso alkukirjain riittää; lauseen alussa
// seuraavan sanan on oltava verbi, toinen nimi tai "og" (Tom flaske = guorus bohtal jää ennalleen; pääkanava 28.12.)
const NBL_NAMEWORD = /^(?:Tom|Bjørn|Stein|Odd|Liv|Dag|Even|Storm|Rose|Geir|Ask|Sol|Per|Jo|Mark|Luke|Julia|Lisa|Linda|Helen|Tone|Knut|Hans|Arne|Finn|Ante|Skura|Rima|Kim|Karen|Martin|Robert|Nils|Adam|Sami|Ali)$/;
const ENL_NAMEWORD = /^(?:Ken|Bill|Mark|Rose|Harry|Jack|Frank|Grace|Faith|Rob|Pat|Sue|Drew|Dick|Gene|Carol|Ruby|Robin|Victor|Max|Miles|Nick|Jim|Bob|Tom|Sam|Ted|Ray|Dean|Dale|Glen|Peg|Hank|Jimmy|Tony|Chuck|Josh|Matt|Jenny|Jay|Kit|Lance|Wade|Warren|Woody|Robert|Sami|Martin|Adam|Linda|Tone|Nils|Finn|Ante|Ali|Kim|Karen|Lisa|Julia|Helen|Hans|Luke|Skura|Rima)$/;
function nblNameWord(w, raw, at) {
  const eng = NBL_SRC === "eng", rx = eng ? ENL_NAMEWORD : NBL_NAMEWORD, before = raw.slice(0, at).trimEnd(), rest = raw.slice(at + w.length), nx = /^ ([\p{L}'’]+)/u.lex(rest)?.[1] || "";
  if (/^\p{Lu}\p{Ll}+$/u.ltx(w) && /(?:^|\s)(\p{Lu}\p{Ll}+)$/u.ltx(before) && rx.test(/(\p{L}+)$/u.lex(before)[1]) && !lauseNameId(w)) return true;  // Harry Potter
  if (eng && !before && w === "Will" && /^\p{Lu}\p{Ll}/u.ltx(nx) && !/\?/.ltx(raw)) return true;  // Will Smith is …
  if (/^(?:Lars|Carlos|Robert)$/.ltx(w)) return true;
  // Vekkerklokka, Kaffetrakteren: lauseen alussa tuntematon yhdyssana, jonka loppuosa on tuttu määräinen substantiivi, ei ole nimi
  if (!eng && !before && w.length > 8 && !lauseNameId(w)) for (let i = 3; i <= w.length - 5; i++) if (nblForms(w.slice(i).toLowerCase()).some((a) => a.pos === "N" && /\+Def/.ltx(a.cell))) return false;
  if (w === "Sami" && /(?<!\p{L})(?:language|languages|spoken|speak|speaks|word|words|grammar)(?!\p{L})/iu.ltx(raw)) return false;  // Sami is a language
  if (!rx.test(w)) return false;
  // Liv og død, Dag og natt, Rose and lily, Stein ligger på veien: lauseen alussa tavallinen sana, ei nimi (B170-370)
  if (!before && (eng ? /^(?:Grace|Faith)$/ : /^(?:Liv|Dag|Sol|Storm|Stein|Bjørn|Rose|Ask)$/).test(w) && (/^ (?:og|and|eller|or) \p{Ll}/u.test(rest) || (!eng && /^(?:Stein|Storm|Sol|Rose)$/.test(w) && /^ (?:(?:ligger|lå) (?:på (?:veien|bakken|stien|jorda|marka|stranda)|i (?:veien|elva|vannet))|ruller|skinner|raser|visner)(?!\p{L})/u.test(rest)))) return false;
  if (before && !/[.!?:"“”»«–]$/.ltx(before)) return true;
  if (!nx) return !!before || /^[,!?]/.ltx(rest);
  if (/^\p{Lu}/u.ltx(nx) && nx !== "I" || /^(og|and|har|er|var|kan|vil|må|skal|is|was|has|had|does|did|can|will|must|would|could|should|isn|doesn|didn|ikke|never|always|often|aldri|alltid|ofte|også|also)(?!\p{L})/u.ltx(nx)) return true;
  if (eng) return /(?:ed|[^s]s)$/.ltx(nx) || Object.values(ENL_PAST).includes(nx);
  const f = nblForms(nx.toLowerCase());
  return f.some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)) && !(f.some((a) => a.pos === "N" && a.cell === "Sg+Indef") && !/(?:er|te|de|et)$/.ltx(nx));
}
function lauseNbParse(text) {
  text = String(text || "").lrp(/(\p{Ll}{2,}(?:er|te|de|et)|kan|vil|må|skal|er|var|har) da (ikke|ikkje)\b/giu, "$1 $2");  // trenger da ikke: da on täytesana, ei go
  // I går så jeg to reinsdyr: så = näki (adverbiaalin jälkeen, pronominin perässä ei toista persoonamuotoa)
  text = String(text || "").lrp(/^((?:i|på|der|her|da|plutselig|om|en|den|ved|under|utenfor|ute)(?: [^\s,.;:!?]+){0,4}) så (jeg|du|han|hun|vi|dere|de|man) (\p{L}+)/iu, (m, a, p, w) => (nblForms(w.toLowerCase()).some((q) => q.pos === "V" && /^(Prs|Prt)$/.ltx(q.cell)) && !nblForms(w.toLowerCase()).some((q) => q.pos === "N") || /^(er|var|har|hadde|kan|vil|skal|må|ikke|ble|blir)$/i.ltx(w) || a.lrp(/^i går/i, "").split(" ").filter(Boolean).some((x) => nblForms(x.toLowerCase()).some((q) => q.pos === "V" && /^(Prs|Prt)$/.ltx(q.cell)) && !nblForms(x.toLowerCase()).some((q) => q.pos !== "V")) ? m : `${a} såg ${p} ${w}`));
  if (NBL_SRC !== "eng") text = text.lrp(/^(\s*)(det|dette) interesserer (meg|deg|ham|henne|oss|dere|dem) (ikke)(?! (?!i det hele tatt)\p{L})/iu, (m, a, d, p) => { const [s, r] = { meg: ["Jeg", "meg"], deg: ["Du", "deg"], ham: ["Han", "seg"], henne: ["Hun", "seg"], oss: ["Vi", "oss"], dere: ["Dere", "dere"], dem: ["De", "seg"] }[p.toLowerCase()]; return `${a}${s} bryr ${r} ikke om ${d.toLowerCase()}`; })
    .lrp(/^(\s*)(\p{L}+(?: \p{L}+){0,2}) interesserer (meg|deg|ham|henne|oss|dere|dem)( ikke)?(?= i det hele tatt|\s*[.!]*\s*$)/iu, (m, a, d, p, n) => { if (/^(det|dette|hva|hvem|som|jeg|du|han|hun|vi|de|dere|at|ikke|når|hvis)(?!\p{L})/iu.ltx(d) || / (som|og|eller|ikke|at)$/i.ltx(d)) return m; const [s, r] = { meg: ["Jeg", "meg"], deg: ["Du", "deg"], ham: ["Han", "seg"], henne: ["Hun", "seg"], oss: ["Vi", "oss"], dere: ["Dere", "dere"], dem: ["De", "seg"] }[p.toLowerCase()]; return `${a}${s} bryr ${r}${n || ""} om ${/^(Tom|Mary)$/.ltx(d) ? d : d.toLowerCase()}`; })
    .lrp(/(?<!\p{L})kunne ikke (?:ha )?(?:brydd|bry) (meg|deg|seg|oss|dere) mindre(?!\p{L})/giu, "bryr $1 ikke xxsmedas xxsmemaidege")
    .lrp(/((?<!\p{L})(?:ikke|aldri|ingen|ingenting)(?!\p{L})[^.!?;]*?) i det hele tatt(?!\p{L})/giu, "$1 xxsmeoppanassiige").lrp(/(?<!\p{L})ikke i det hele tatt(?!\p{L})/giu, "ikke xxsmeoppanassiige");  // = oppanassiige (ei ollásat váldán)
  text = text.lrp(/(?<!\p{L})(bryr|brydde|bry) (meg|deg|seg|oss|dere)( ikke)? om hva (andre|folk|de|du|han|hun) (sier|sa|gjør|mener|tenker) om (meg|deg|ham|henne|oss|dem)/giu, "$1 $2$3 om det som $4 $5 om $6");
  // … så vi ikke behøver = slik at vi ikke (kielto kuuluu sivulauseeseen)
  // så vi ikke så noe = de mii eat oaidnán: jälkimmäinen så on se-verbin imperfekti
  if (NBL_SRC !== "eng") text = text.lrp(/^(\s*(?:tusen |mange |hjertelig )?takk) for at (?=(?:du|dere)\b)/iu, "$1 når ");  // Takk for at du kom = Giitu go don bohtet
  // Jeg vet hvem som har nøkkelen = Mun dieđán geas lea čoavdda; hva som har skjedd = mii lea dáhpáhuvvan (som jää pois)
  if (NBL_SRC !== "eng") text = text.lrp(/(?<!\p{L})(hvem) som (?=(?:ikke |alltid |også |aldri )?(?:har|hadde)(?!\p{L}))/giu, "$1 ");
  text = text.lrp(/(\p{L}{2,}),? så (jeg|du|han|hun|vi|dere|de|det|den) (ikke|aldri) så (?=(?:noe|noen|noe som helst|deg|meg|ham|henne|oss|dem|den|det)(?!\p{L}))/giu, "$1, så $2 så $3 ");
  text = text.lrp(/(\p{L}{2,}),? så (jeg|du|han|hun|vi|dere|de|det|den) (ikke|aldri) (?=\p{L})/giu, "$1 slik at $2 $3 ");
  if (NBL_SRC !== "eng") text = text.lrp(/^(\s*)barn, (ikke )(?=\p{L})/iu, "$1Barna, $2");
  text = text.lrp(/(?<!\p{L})(gå|dra) og legg (deg|dere)(?!\p{L})/giu, "$1 for å sove");  // = mana oađđit
  if (NBL_SRC !== "eng") {
    // Når det regner, blir vi hjemme = mii báhcit ruoktot (jälkijärjestyksessä oli šaddat); Blir du hjemme?
    text = text.lrp(/(?<!\p{L})(blir|ble) ((?:jeg|du|han|hun|vi|dere|de|barna|mor|far|\p{Lu}\p{Ll}+)) hjemme(?!\p{L})/giu, (m, b, s, off, all) => (off === 0 || /\?/.ltx(all) ? m : `${s} ${b} hjemme`));
    // ingen rein = ei poroja (rein = puhdas vain adjektiivina)
    text = text.lrp(/^(det (?:er|var|finnes|fantes) (?:ingen|ikke) )rein(?=$)/iu, "$1reinsdyr").lrp(/^((?:i|på|ved) [^.,;:!?]+? (?:er|var|finnes|fantes) (?:det )?(?:ingen|ikke) )rein(?=\s*[.!]?\s*$)/iu, "$1reinsdyr");
    text = text.lrp(/(?<!\p{L})(er|var|finnes|fantes|har|hadde|så|ser) ingen rein(?=\s*(?:[.,;!?]|$|her|der|i|på|ute|igjen)(?!\p{L}))/giu, "$1 ingen reinsdyr");
  }
  // ble gift = giftet seg (ei gift = mirkko)
  text = text.lrp(/(?<!\p{L})(ble|blir|bli) gift(?=\s*(?:[.,;!?]|$|i |på |for |med |da |og ))/giu, (m, b) => ({ __proto__: null, ble: "giftet seg", blir: "gifter seg", bli: "gifte seg" })[b.toLowerCase()]);
  // trer/trår i kraft = kommer i kraft; trenger flere X = trenger mer X (eanet, ei máŋga)
  text = String(text || "").lrp(/(?<!\p{L})(trer|trår|trådte|tre) i kraft(?!\p{L})/giu, (m, v) => `${/dt/.ltx(v) ? "kom" : v === "tre" ? "komme" : "kommer"} i kraft`);
  text = String(text || "").lrp(/(?<!\p{L})(et|mitt|ditt|sitt|vårt|hennes|hans|deres) nytt (?=\p{L}{2,})/giu, "$1 ny ");  // et nytt hus: ny, ei nyte
  if (NBL_SRC === "eng" && typeof ENL_POS !== "undefined") { ENL_POS = 0; ENL_DEF_NEXT = false; if (typeof ENL_A_NEXT !== "undefined") ENL_A_NEXT = false; }
  const toks = [];
  // på tide å = tid å (Det er på tide å dra = Lea áigi vuolgit; yötyö 10.12.)
  const raw = text.lrp(/\s+/g, " ").trim().lrp(/\b([Pp])å tide (?=å )/g, (m, p) => NBL_SRC === "eng" ? m : "tid ")
    // Hvem sitt/sine N = Hvem sin N (Gean viessu; ennen "Gii iežas viessu"; yötyö 10.12.)
    .lrp(/\b([Hh]vem) (sitt|sine|si)\b/g, "$1 sin");
  // Kellonaika yhtenä sanana (klokka 12.30 = diibmu 12.30, ei "12. 30."; yötyö 10.12.)
  // Lukuväli yhtenä (kl. 10–18; ennen "10 – 18"; yötyö 10.12.)
  for (const m of raw.matchAll(/\d+(?:[\u2024:]\d+)*[–-]\d+(?:[\u2024:]\d+)*|\d+(?:[\u2024:]\d+)+|[\p{L}\p{N}'’-]+|[^\s\p{L}\p{N}]+/gu)) {
    const w = m[0];
    if (!/[\p{L}\p{N}]/u.ltx(w)) { toks.push({ punct: w }); continue; }
    const lw = w.toLowerCase();
    if (nblNameWord(w, raw, m.index)) { if (NBL_SRC === "eng") { ENL_POS++; ENL_DEF_NEXT = false; } toks.push({ raw: w, w: NBL_SRC === "eng" ? w : lw + "§n", fixed: w, fixedWord: true, name: true }); continue; }
    if (NBL_SRC === "eng") { const tk = enlToken(w, lw); if (tk) { toks.push(tk); for (const p of tk.enMulti || []) toks.push({ raw: "", w: p }); } continue; }
    if (/^xxsme/.ltx(lw)) { toks.push({ raw: w.slice(5), w: lw, fixed: w.slice(5), fixedWord: true, ...(lw === "xxsmečohkán" ? { cmd0: true, an: [{ base: "sette", pos: "V", cell: "Imp" }] } : {}) }); continue; }  // esikäsittelyn saamen sana sellaisenaan
    toks.push({ raw: /^xxv[ofgn]/.test(lw) ? w.slice(4) : w, w: lw === "sitt" && !toks.length && !/\?\s*$/.test(text) && /^\s*sitt(?: (?:ned|her|der|stille|og|ikke|ved|på|nær|xxlahka|i|hos|bak|foran)(?!\p{L})|\s*[.,!]|\s*$)/iu.test(text) ? "sittimp" : NBL_NN[lw] || lw });
  }
  if (NBL_SRC === "eng" && typeof enlCompounds === "function") enlCompounds(toks);
  // for at = ahte (sivulause): for pois
  for (let k = toks.length - 2; k >= 0; k--) if (toks[k].w === "for" && toks[k + 1].w === "at") toks.splice(k, 1);
  // Sanakirjan monisanaiset ilmaukset lauseen sisällä (på grunn av, i stedet for): 3 tai 2 sanaa, ei verbejä
  for (let n = 3; n >= 2; n--) {
    for (let i = 0; i + n <= toks.length; i++) {
      const sl = toks.slice(i, i + n);
      if (sl.some((x) => x.punct || x.fixed || x.w === "ikke" || x.w === "ikkje")) continue;
      const key = sl.map((x) => x.w).join(" ");
      if (/^(?:til (den|det|denne|dette|de|disse)|(?:i|på|fra|med) (?:denne|dette|disse))$/.ltx(key) && toks[i + n] && !toks[i + n].punct) continue;  // til den store butikken = stuora gávpái (oli "dasa stuora gávppi")
      if (NBL_TIME[key]) continue;
      if (/^(hvem|hva) (har|hadde)\b/.ltx(key)) continue;  // Hvem har gjort dette? = Gii lea dahkan dán (ei "hvem (har)" = geain; 25.12.)
      if (/^(jeg|du|han|hun|vi|dere|de)( selv)$/.ltx(key)) continue;  // de selv = sii ieža (ei alddeset)
      if (/ (en|ei|et|ett|to|tre|fire|fem|seks|sju|syv|åtte|ni|ti)$/.ltx(key) && toks[i + n] && !toks[i + n].punct) continue;  // i to år = guokte jagi (ei i to = guovdat)
      if (NBL_PREP[sl[0].w] !== undefined && sl[1] && /^\p{Lu}/u.ltx(sl[1].raw || "")) continue;  // fra Kautokeino = Guovdageainnus (ei guovdageaidnulaš)
      if (NBL_PREP_MW[key] && i + n < toks.length && !toks[i + n].punct) { const pv = / /.ltx(NBL_PREP_MW[key]) ? NBL_PREP_MW[key] : `Gen ${NBL_PREP_MW[key]}`; NBL_PREP[key] = [pv, pv]; toks.splice(i, n, { raw: sl.map((x) => x.raw).join(" "), w: key, prep: key, an: [] }); continue; }
      const c = nblCandidates(key, null).find((r) => r.at === 0 && r.pos !== "V" && r.pos !== "N" && !/^-/.ltx(r.sme_lemma));
      if (c && (c.pos === "Po" || (/(bealde|beallái|bealle)$/.ltx(c.sme_lemma) && toks[i + n] && toks[i + n].w === "av"))) { NBL_PREP[key] = [`Gen ${c.sme_lemma}`, `Gen ${c.sme_lemma}`]; toks.splice(i, n, { raw: sl.map((x) => x.raw).join(" "), w: key, prep: key, an: [] }); if (toks[i + 1] && toks[i + 1].w === "av") { toks[i + 1].skip = true; toks[i + 1].fixed = ""; toks[i + 1].fixedWord = true; } }
      else if (c) {
        // substantiivi + for å + verbi = pelkkä infinitiivi (frist for å sende = áigemearri sáddet)
        const pv = toks[i - 1], nounBefore = key === "for å" && pv && !pv.punct && (nblForms(pv.w).some((a) => a.pos === "N") || nblCandidates(pv.w, "N").some((c) => c.pos === "N")) && !nblForms(pv.w).some((a) => a.pos === "V" && /^(Prs|Prt|Inf)$/.ltx(a.cell));
        toks.splice(i, n, { raw: sl.map((x) => x.raw).join(" "), w: key, fixed: nounBefore ? "" : c.sme_lemma, fixedWord: nounBefore || undefined, phrase: true });
      }
    }
  }
  // ikke å (for ikke å ta hensyn) = paikallinen kielto, ei pääverbin
  for (let i = 1; i + 1 < toks.length; i++) if ((toks[i].w === "ikke" || toks[i].w === "ikkje") && toks[i + 1].w === "å" && toks[i - 1].w === "for") { toks[i].fixed = "ii"; toks[i].fixedWord = true; toks[i].localNeg = true; }
  // aldri = kielto + goassige (Jeg har aldri vært = In leat goassige leamaš)
  for (let i = 0; i < toks.length; i++) if (toks[i].w === "aldri" && !toks[i].fixed) { toks.splice(i, 1, { raw: "ikke", w: "ikke" }, { raw: "aldri", w: "aldri", fixed: "goassige", fixedWord: true }); i++; }
  // Ajanilmaukset kahtena sanana (i dag = odne)
  for (let i = 0; i < toks.length - 2; i++) {
    const three = toks[i].w && toks[i + 1].w && toks[i + 2].w ? `${toks[i].w} ${toks[i + 1].w} ${toks[i + 2].w}` : "";
    if (NBL_TIME[three]) { toks[i] = { raw: toks.slice(i, i + 3).map((x) => x.raw).join(" "), w: three, fixed: NBL_TIME[three] }; toks.splice(i + 1, 2); if (/ av de$/.ltx(three)) toks[i].ofThe = true; }
  }
  for (let i = 0; i < toks.length - 1; i++) {
    const two = toks[i].w && toks[i + 1].w ? `${toks[i].w} ${toks[i + 1].w}` : "";
    if (NBL_TIME[two]) { toks[i] = { raw: toks[i].raw + " " + toks[i + 1].raw, w: two, fixed: NBL_TIME[two] }; toks.splice(i + 1, 1); if (/^(en|et|ei) av$/.ltx(two)) toks[i].ofThe = true; }
  }
  nblNouns(toks);
  for (const t of toks) {
    if (t.smeNoun) continue;
    if (t.punct || t.fixed) continue;
    // Määräinen artikkeli adjektiivin edellä (de aktive guttene, den lille bygda): saamessa ei sanaa
    if (/^(de|den|det)$/.ltx(t.w)) {
      const k = toks.indexOf(t), a1 = toks[k + 1], n1 = toks[k + 2];
      const fa = a1 && !a1.punct ? nblForms(a1.w) : [], fn = n1 && !n1.punct ? nblForms(n1.w) : [];
      if ((fa.some((a) => a.pos === "A") || /^(lille|små|gamle|unge|store|østlige|vestlige|nordlige|sørlige|østligste|vestligste|nordligste|sørligste)$/.ltx(a1?.w || "")) && (/^(lille|små|gamle|unge|store|nye|beste|første|siste|østlige|vestlige|nordlige|sørlige|østligste|vestligste|nordligste|sørligste)$/.ltx(a1?.w || "") || !fa.some((a) => a.pos === "N" || a.pos === "V" && a.cell !== "PrfPrc")) && fn.some((a) => a.pos === "N" && /Def/.ltx(a.cell || ""))) { t.article = true; t.fixed = ""; t.fixedWord = true; continue; }
    }
    // Artikkeli myös yliasteen ja lukusanan edellä, kun määräinen substantiivi seuraa (de største husene, de tre barna, de fem første
    // bilene): de ei ole silloin "he" (B170-143). Ilman substantiivia ennallaan (de tre kommer).
    if (/^(de|den|det)$/.ltx(t.w)) {
      const k = toks.indexOf(t), num = (x) => x && !x.punct && (/^(to|tre|fire|fem|seks|sju|syv|åtte|ni|ti|\d+)$/.ltx(x.w) || !!NBL_NUM[x.w]);
      const adj = (x) => x && !x.punct && (/^(første|siste|neste|store|små|gamle|nye|unge)$/.ltx(x.w) || /ste$/.ltx(x.w) && nblForms(x.w).concat(nblForms(x.w.slice(0, -1))).some((a) => a.pos === "A" && /Superl/.ltx(a.cell || "")));
      let j = k + 1; while (j < k + 4 && (num(toks[j]) || adj(toks[j]))) j++;
      const n1 = toks[j];
      if (j > k + 1 && n1 && !n1.punct && nblForms(n1.w).some((a) => a.pos === "N" && /Def/.ltx(a.cell || ""))) { t.article = true; t.fixed = ""; t.fixedWord = true; continue; }
    }
    if (nblSupNoun(t, toks) || nblAdjNoun(t, toks)) continue;
    // Osoittava de/den/det määräisen substantiivin edellä (de opplysningene = daid dieđuid)
    if (/^(de|den|det)$/.ltx(t.w)) {
      const k = toks.indexOf(t), n1 = toks[k + 1];
      const fn = n1 && !n1.punct ? nblForms(n1.w) : [];
      // Solgte de bilen?, Did they sell the car? = Vuvdego sii biilla: de ei määritä yksikköä, eikä they ole osoittava (B170-394)
      const they = t.w === "de" && (/^they$/i.test(t.raw || "") || NBL_SRC === "eng" && !/^(?:those|these|the|de)$/i.test(t.raw || "") || NBL_SRC !== "eng" && fn.every((a) => /^Sg/.test(a.cell || "")));
      if (!they && fn.length && fn.every((a) => a.pos === "N") && fn.some((a) => /Def/.ltx(a.cell || ""))) { t.demAttr = true; t.kind = "dem"; continue; }
    }
    if (NBL_PRON[t.w]) { [t.person, t.pcase] = NBL_PRON[t.w]; t.kind = "pron"; continue; }
    if (NBL_POSS[t.w]) { t.kind = "poss"; t.person = NBL_POSS[t.w]; continue; }
    if (NBL_MODAL[t.w]) { t.kind = "modal"; [t.modal, t.tense] = NBL_MODAL[t.w]; continue; }
    if (t.w === "ikke" || t.w === "ikkje") { t.kind = "neg"; continue; }
    {
      const k = toks.indexOf(t), nx = toks.slice(k + 1).find((x) => !x.punct);
      const nxN = nx && !/^(veldig|godt|bra|litt|ganske|også|ikke|helt|flytende|dårlig|nå|lenger|enda)$/.ltx(nx.w) && (nblForms(nx.w).some((a) => a.pos === "N") || (nblExtra()[nx.w] || [])[1] === "N");
      if (/^samisk(e)?$/.ltx(t.w)) {
        if (nxN) { t.fixed = "sámi"; t.fixedWord = true; if (t.w === "samiske" && (/^(de|disse)$/.ltx(toks[k - 1]?.w || "") || !nblForms(nx.w).some((a) => a.cell === "Sg+Def"))) nx.forcePl = true; continue; }  // det samiske språket = sámi giella (yksikkö)
      }
      if (t.w === "alle") { const nx2 = toks.slice(k + 2).find((x) => !x.punct); if (nxN || (nx2 && nblForms(nx.w).some((a) => a.pos === "A") && nblForms(nx2.w).some((a) => a.pos === "N"))) { t.fixed = "buot"; t.fixedWord = true; nx.forcePl = true; continue; } t.kind = "pron"; t.person = "Pl3"; t.pcase = "Nom"; t.allPron = true; continue; }
      if (t.w === "flere" && nxN) { t.kind = "num"; t.num = "máŋga"; t.count = 2; continue; }
      if (t.w === "mellom") {
        // mellom A og B = A ja B gaskkas (molemmat genetiivissä)
        const a = toks[k + 1], og = toks[k + 2], b = toks[k + 3];
        if (a && og && b && og.w === "og") { t.skip = true; a.prepCase = "Gen"; b.prepCase = "Gen"; b.post = "gaskkas"; og.fixed = "ja"; og.fixedWord = true; continue; }
      }
    }
    if (t.w === "samenes" || t.w === "samers") { t.fixed = "sámiid"; t.fixedWord = true; continue; }
    if (/^(ingen|intet|inga)$/.ltx(t.w)) {
      const k = toks.indexOf(t), nx = toks.slice(k + 1).find((x) => !x.punct);
      // Verbi + ingen + substantiivi kieltää verbin: Hun hadde ingen venner = Sus eai lean ustibat (ennen: ledje giige ustibat, kielto katosi)
      { let a = k - 1, v = null; while (a >= 0 && !toks[a].punct && !/^(og|men|eller|at|som|fordi|når|da|hvis)$/.ltx(toks[a].w)) { if (/^(be|have|modal)$/.ltx(toks[a].kind || "") || nblForms(toks[a].w).some((q) => q.pos === "V" && (/^(Prs|Prt)$/.ltx(q.cell) || NBL_SRC === "eng"))) v = toks[a]; a--; }
        // Ingen mennesker kom = Olbmot eai boahtán: verbi tulee substantiivin jälkeen
        if (!v && (k === 0 || toks[k - 1].punct || /^(at|fordi|og|men)$/.ltx(toks[k - 1].w))) v = toks.slice(k + 2, k + 6).find((x) => !x.punct && (/^(be|have|modal)$/.ltx(x.kind || "") || /^(er|var|har|hadde|kan|vil|skal|må)$/.ltx(x.w) || nblForms(x.w).some((q) => q.pos === "V" && /^(Prs|Prt)$/.ltx(q.cell)))) || null;
        const N1 = nx && nblForms(nx.w).some((q) => q.pos === "N" || q.pos === "A") && !nx.prep && !/^(på|i|av|til|for|med|om|som|der|her|andre|annen)$/.ltx(nx.w);
        if (v && N1 && !toks.some((x) => x !== t && (x.w === "ikke" || x.kind === "neg"))) { t.kind = "neg"; t.w = "ikke"; t.fromIngen = true; continue; } }
      if (!(nx && nblForms(nx.w).some((a) => a.pos === "N"))) { t.kind = "pron"; t.person = "Sg3"; t.pcase = "Nom"; t.ingen = true; continue; }
    }
    if (t.w === "slik" || t.w === "sånn" || t.w === "sånt") {
      const k = toks.indexOf(t), nx = toks.slice(k + 1).find((x) => !x.punct);
      t.fixed = nx && nblForms(nx.w).some((a) => a.pos === "N") ? "dakkár" : "nu"; t.fixedWord = true; continue;
    }
    if (t.w === "når" && (!/\?/.ltx(text) || toks.indexOf(t) > 0)) { t.fixed = "go"; t.fixedWord = true; continue; }
    if (t.w === "såg") { t.w = "så"; t.an = nblForms("så").filter((a) => a.pos === "V" && a.base === "se"); continue; }
    if (t.w === "så" && toks[toks.indexOf(t) - 1]?.punct === ",") { t.fixed = "de"; t.fixedWord = true; continue; }  // Hvis …, så … = Jus …, de …
    if (t.w === "så") {
      const k = toks.indexOf(t), pv = toks.slice(0, k).reverse().find((x) => !x.punct), nx = toks.slice(k + 1).find((x) => !x.punct);
      const pva = pv ? nblForms(pv.w) : [];
      // Så du bilen? = Oidnetgo don biilla?: kysymyksen alussa se-verbin imperfekti, kun muuta verbiä ei ole (Så du kommer? = de)
      if (!pv && nx && toks.some((x) => /\?/.ltx(x.punct || "")) && (NBL_PRON[nx.w]?.[1] === "Nom" || nx.w === "ikke" || /^\p{L}{2,}(en|et|a|ene)$/u.ltx(nx.w) || nx.name)
        && !toks.slice(k + 2).some((x) => !x.punct && nblForms(x.w).some((a) => a.pos === "V" && /^(Prs|Prt|Inf)/.ltx(a.cell || "")) && !nblForms(x.w).some((a) => a.pos !== "V"))) {
        const f = nblForms("så").filter((a) => a.pos === "V" && a.base === "se"); if (f.length) { t.an = f; continue; }
      }
      // Ole så hundene = oinnii: nimen tai substantiivin jälkeen, kun lauseessa ei ole muuta verbiä
      if (pv && nx && k === 1 && lauseNameId(pv.raw) && (NBL_PRON[nx.w]?.[1] === "Acc" || nblForms(nx.w).some((a) => a.pos === "N") || /^(en|et|ei|på|to|tre|mange|ikke|den|det)$/.ltx(nx.w)) && !toks.some((x) => x !== t && !x.punct && nblForms(x.w).some((a) => a.pos === "V" && /^(Prs|Prt)/.ltx(a.cell || "")) && !nblForms(x.w).some((a) => a.pos !== "V"))) {
        const f = nblForms("så").filter((a) => a.pos === "V" && a.base === "se"); if (f.length) { t.an = f; continue; }
      }
      if (nx && /^(fort|mye|lenge|godt|bra|langt|mange|ofte|sakte|lite|dårlig|vakkert|pent|varmt|kaldt)$/.ltx(nx.w) && toks[k + 2] && (toks[k + 2].punct || toks[k + 2] === toks[toks.length - 1])) { t.fixed = "nu"; t.fixedWord = true; continue; }  // snakker samisk så godt = nu bures
      // jeg var så trøtt at …, var jeg så trøtt: så + adjektiivi = nu (ei verbi så = gilvit)
      if (nx && nblForms(nx.w).some((x) => x.pos === "A" && !/V/.ltx(x.cell || "")) && toks.slice(0, k).some((x) => /^(er|var|blir|ble|være|vært)$/.ltx(x.w || ""))) { t.fixed = "nu"; t.fixedWord = true; continue; }
      // Hva er du så nærvøs for, snakker ikke engelsk så særlig bra: lauseessa on jo verbi, så + laadun sana = nu
      if (nx && pv && !toks[k - 1]?.punct && (nx.w === "særlig" || !NBL_PRON[nx.w] && !NBL_PREP[nx.w] && !/^(en|ei|et|den|det|de|to|tre|noe|noen|alle|ikke|at|om|og|ut|til|på)$/.ltx(nx.w) && (nblForms(nx.w).some((a) => a.pos === "A") || !nblForms(nx.w).length) && (!toks[k + 2] || toks[k + 2].punct || NBL_PREP[toks[k + 2].w] || /^(at|som|i|og|om)$/.ltx(toks[k + 2].w)))
        && toks.slice(0, k).some((x) => !x.punct && (/^(er|var|blir|ble)$/.ltx(x.w || "") || nblForms(x.w || "").some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)) && !nblForms(x.w || "").some((a) => a.pos === "N"))) && !toks.slice(0, k).some((x) => /^(at|som|da|når|fordi|og|men)$/.ltx(x.w || ""))) { t.fixed = "nu"; t.fixedWord = true; continue; }
      if (!(pv && (NBL_PRON[pv.w]?.[1] === "Nom" || /^(hva|hvem|hvor|når|hvorfor|hvordan|hvilken|hvilke|hvilket)$/.ltx(pv.w) || /^(alle|ingen|man|mange|noen|begge)$/.ltx(pv.w) || (pva.some((a) => a.pos === "N") && !pva.some((a) => a.pos === "V"))))) {
        t.fixed = nx && nblForms(nx.w).some((a) => a.pos === "A" || a.cell === "PrfPrc") || /^(fort|mye|lenge|godt|bra|langt|mange)$/.ltx(nx?.w || "") || /^(er|var|blir|ble|være|vært)$/.ltx(pv?.w || "") ? "nu" : "de"; t.fixedWord = true; continue;
      }
    }
    if (/^(denne|dette|disse)$/.ltx(t.w)) {
      const k = toks.indexOf(t), nx = toks[k + 1];
      const looksN = (w) => nblForms(w).some((a) => a.pos === "N") || nblCandidates(w, "N").some((c) => c.pos === "N") || [w.lrp(/(ene|en|et|a)$/, ""), w.lrp(/(ene|en|et|a)$/, "e")].some((b) => b !== w && b.length >= 3 && nblCandidates(b, "N").some((c) => c.pos === "N"));
      if (nx && !nx.punct && (looksN(nx.w) || (nx.w.length >= 7 && nblCompound(nx.w)))) { t.demAttr = true; t.kind = "dem"; continue; }
    }
    // hvem sin/sitt/sine N = gean N (Whose book is this? = Gean girji lea dát?; yötyö 10.12.)
    if (t.w === "hvem") {
      const k = toks.indexOf(t), sn = toks[k + 1];
      if (sn && !sn.punct && /^(sin|sitt|sine|si)$/.ltx(sn.w) && toks[k + 2] && !toks[k + 2].punct) { t.fixed = "gean"; t.fixedWord = true; sn.skip = true; sn.an = []; sn.fixed = ""; sn.fixedWord = true; continue; }
    }
    // Hvem har skrevet boka? = Gii lea čállán girjji; Hvem har bil? = Geas lea biila (25.12.); Hvem har du sett? = Gean alla
    if (t.w === "hvem" && /^(har|hadde)$/.ltx(toks[toks.indexOf(t) + 1]?.w || "")) {
      const r = toks.slice(toks.indexOf(t) + 2).filter((x) => !x.punct && !/^ikk(e|je)$/.ltx(x.w)), sb = r[0];
      if (sb && NBL_PRON[sb.w]?.[1] !== "Nom" || /^(det|den)$/.ltx(sb?.w || "")) {
        const prf = r.slice(0, 3).some((x) => nblForms(x.w).some((a) => a.pos === "V" && a.cell === "PrfPrc"));
        if (prf) { t.fixed = "gii"; t.fixedWord = true; continue; }
        if (r.some((x) => nblForms(x.w).some((a) => a.pos === "N"))) { t.fixed = "geas"; t.fixedWord = true; continue; }
      }
    }
    // hva/hvem objektina: Hva mener du = Maid don oaivvildat, Hvem så du = Gean don oidnet
    if (t.w === "hva" || t.w === "hvem") {
      const k = toks.indexOf(t), v = toks[k + 1], sb = toks[k + 2];
      const vf = v && !v.punct && (NBL_MODAL[v.w] || nblForms(v.w).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell))) && !/^(er|var|blir|ble|heter|het|skjer|skjedde|betyr|gjelder|finnes|fins|står|kommer|hender)$/.ltx(v.w);
      const v3 = toks[k + 2], sb2 = toks[k + 1];
      if (t.w === "hva" && sb2 && (NBL_PRON[sb2.w]?.[1] === "Nom" || /^(den|det)$/.ltx(sb2.w)) && v3 && !v3.punct && (NBL_MODAL[v3.w] || nblForms(v3.w).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell))) && !/^(er|var|blir|ble|heter|het)$/.ltx(v3.w)) { t.fixed = "maid"; t.fixedWord = true; continue; }
      if (vf && sb && !sb.punct && (NBL_PRON[sb.w]?.[1] === "Nom" && sb.w !== "det" || (/^(dette|denne|disse|den|det|de)$/.ltx(sb.w) && toks[k + 3] && nblForms(toks[k + 3].w).some((a) => a.pos === "N")) || nblForms(sb.w).some((a) => a.pos === "N") || t.w === "hva" && lauseNameId(sb.raw))) { t.fixed = t.w === "hva" ? "maid" : NBL_PRON[sb.w]?.[1] === "Nom" || nblForms(sb.w).some((a) => a.pos === "N" && /Def/.ltx(a.cell || "") && NBL_HUMAN.test(nblCandidates(a.base, "N")[0]?.sme_lemma || "")) ? "gean" : "gii"; t.fixedWord = true; continue; }
    }
    // vil (du) ha = háliidit: ha pois lauseen lopusta
    if (t.w === "ha") { const k = toks.indexOf(t), k1 = /^ikk(e|je)$/.ltx(toks[k - 1]?.w || "") ? k - 1 : k, p1 = toks[k1 - 1], p2 = toks[k1 - 2], nx = toks[k + 1]; if ((!nx || nx.punct || nx.article || /^(den|det|dette|denne|disse|deg|ham|henne|dem|en|ei|et|mer|noe|litt|egen|eget|egne|mange|flere|nye|ny|nytt|min|mitt|mine|din|ditt|dine|hans|hennes|vår|vårt|våre|deres)$/.ltx(nx.w) || nblForms(nx.w).some((a) => a.pos === "N")) && (/^(vil|ville)$/.ltx(p1?.w || "") || (/^(vil|ville)$/.ltx(p2?.w || "") && (NBL_PRON[p1?.w || ""] || p1?.w === "gjerne")))) { t.fixed = ""; t.fixedWord = true; continue; } }
    if ((t.w === "der" || t.w === "hvor") && toks.indexOf(t) > 0) { const k = toks.indexOf(t), pv = toks[k - 1], nx = toks[k + 1];
      if (pv && !pv.punct && (nblForms(pv.w).some((a) => a.pos === "N" && /Def/.ltx(a.cell || "")) || pv.w === "stedet") && nx && !nx.punct && (NBL_PRON[nx.w]?.[1] === "Nom" || nblForms(nx.w).some((a) => a.pos === "N"))) { t.fixed = "gos"; t.fixedWord = true; t.relGos = true; continue; } }
    if (t.w === "at") { const k = toks.indexOf(t); if (toks.slice(Math.max(0, k - 3), k).some((x) => /^(fornøyd|glad|glade|positivt|positiv|bra|fint|godt|trist|lei|stolt|stolte|takknemlig|heldig|heldige|overrasket|redd|synd)$/.ltx(x.w))) { t.fixed = "go"; t.fixedWord = true; continue; } }  // glad for at = ilolaš go
    if (t.w === "om" && toks.indexOf(t) > 0) { const k = toks.indexOf(t), nx = toks[k + 1], v = toks[k + 2], pv = toks.slice(0, k).reverse().find((x) => !x.punct);
      if (nx && NBL_PRON[nx.w]?.[1] === "Nom" && v && !v.punct && (NBL_MODAL[v.w] || /^(er|var|har|hadde)$/.ltx(v.w) || nblForms(v.w).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell))) && !(pv && /^(spør|spurte|spørre|lurer|lurte|vet|visste|på|undrer|sjekke|se)$/.ltx(pv.w)) && !(NBL_SRC === "eng" && t.w === "om" && pv && /^(know|knows|knew|wonder|wonders|wondered|ask|asks|asked|sure|unsure|remember|check|checked|me|him|her|us|them|you|meg|deg|ham|henne|oss|dem)$/.ltx(pv.w))) { t.fixed = "jus"; t.fixedWord = true; continue; } }
    if (t.w === "om" && toks.indexOf(t) === 0) { const nx = toks[1]; if (nx && !nx.punct && (NBL_PRON[nx.w]?.[1] === "Nom" || /^(man|noen|alle|det)$/.ltx(nx.w))) { t.fixed = "jus"; t.fixedWord = true; continue; } }  // Om du vil … = Jus don háliidat …
    if (toks.indexOf(t) === 0 && /^(før|mens|fordi|da)$/.ltx(t.w)) { const nx = toks[1]; if (nx && !nx.punct && (NBL_PRON[nx.w]?.[1] === "Nom" || ((nblForms(nx.w).some((a) => a.pos === "N")) && toks.slice(2).some((x) => x.punct === ",")))) { t.fixed = { __proto__: null, før: "ovdal go", mens: "dan botta go", fordi: "danin go", da: "go" }[t.w]; t.fixedWord = true; continue; } }
    if (t.w === "før" && toks.indexOf(t) === 0) { const nx = toks[1]; if (nx && !nx.punct && (nx.w === "var" || nx.w === "hadde" || nx.w === "var" || NBL_MODAL[nx.w] || nblForms(nx.w).some((a) => a.pos === "V" && a.cell === "Prt"))) { t.fixed = "ovdal"; t.fixedWord = true; continue; } }
    if (/^(klokka|klokken|kl)$/.ltx(t.w)) { const nx = toks[toks.indexOf(t) + 1]; if (nx && !nx.punct && (NBL_NUM[nx.w] || /^\d/.ltx(nx.w) || /^(fem|seks|sju|syv|åtte|ni|ti|ett|to|tre|fire)$/.ltx(nx.w))) { t.fixed = "diibmu"; t.fixedWord = true; t.clock = true; continue; } }
    if (t.w === "i") { const nx = toks[toks.indexOf(t) + 1]; if (nx && /^(1[0-9]{3}|20[0-9]{2})$/.ltx(nx.w)) { t.fixed = "jagi"; t.fixedWord = true; continue; } }  // i 2000 = jagi 2000
    if (t.w === "enda") { const nx = toks[toks.indexOf(t) + 1]; if (nx && !nx.punct && nblForms(nx.w).some((a) => a.cell === "Comp")) { t.fixed = "vel"; t.fixedWord = true; continue; } }
    if (t.w === "hvorhen" || (t.w === "hvor" && toks.indexOf(t) === 0 && /\?\s*$/.ltx(text) && !/\b(fra|fram|frem)\b/i.ltx(text) && toks.slice(1, 5).some((x) => /^(skal|går|gikk|drar|dro|reiser|reiste|kjører|kjørte|flytter|flyttet|løper|løp|sender|sendte|fløy|flyr)$/.ltx(x.w)) && !toks.slice(1, 5).some((x) => /^(bor|er|var|ligger|jobber)$/.ltx(x.w)))) { t.fixed = "gosa"; t.fixedWord = true; continue; }  // Hvor skal du = Gosa don manat
    // har/hadde (nå) forbudt = perfekti (Skolen har nå forbudt = Skuvla lea dál gieldán), muuten forbudt = buorggos
    if (t.w === "forbudt" && toks.slice(Math.max(0, toks.indexOf(t) - 3), toks.indexOf(t)).some((x) => /^(har|hadde|ha|å ha)$/.ltx(x.w || ""))) { /* verbin muoto */ }
    else if (NBL_CARDS && /^\W*(kort|cards?)$/.ltx(t.w)) { t.fixed = "koarttaid"; t.fixedWord = true; continue; }
    else if (NBL_FIXED[t.w] !== undefined && NBL_FIXED[t.w] !== null) { t.fixed = NBL_FIXED[t.w]; t.fixedWord = true; continue; }
    if (NBL_PREP[t.w] !== undefined && !(t.w === "om" && false)) t.prep = t.w;
    if (NBL_NUM[t.w]) { t.kind = "num"; t.num = NBL_NUM[t.w]; t.count = t.w === "en" || t.w === "ett" ? 1 : 2; }
    if (/^(en|ei|et)$/.ltx(t.w)) { const k = toks.indexOf(t), nx = toks[k + 1]; if (nx && !nx.punct && nx.w !== "av") { t.article = true; t.kind = null; } }
    // Saamenkielinen sana norjan lauseessa (goahti, gálojeatni) tai numeroväli / lainausmerkeissä: sellaisenaan
    if (/^\d+[-–]\d+$/.ltx(t.w)) { t.kind = "num"; t.num = t.raw; t.count = 2; continue; }
    if (/[áčđŋšŧž]/i.ltx(t.w) && !/^['"«]/.ltx(t.raw)) {
      let id = null; try { id = all("SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = 'N' LIMIT 1", [t.raw])[0]?.id; } catch (e) { /* vanha aineisto */ }
      if (id) { t.smeId = id; t.an = [{ base: t.raw, cell: "Sg+Indef", pos: "N" }]; continue; }
    }
    // Sámi music, Sámi school = sanakirjan ilmaus (sámemusihkka), ei saamen sana (B170-319)
    if ((/[áčđŋšŧž]/i.ltx(t.w) && !(NBL_SRC === "eng" && /^§[+^]*sámi-/i.ltx(t.w) && enlForms(t.w).length)) || /^['"«]/.ltx(t.raw)) { t.fixed = t.raw; t.fixedWord = true; continue; }
    if (/^\d+([\u2024:]\d+)+$|^\d+([\u2024:]\d+)*[–-]\d+([\u2024:]\d+)*$/.ltx(t.w)) { t.fixed = t.raw; continue; }  // kellonaika, päivämäärä, hinta (12.30, 1.5.2020)
    if (/^\d+([.,]\d+)?$/.ltx(t.w)) { if (/^\d+$/.ltx(t.w) && t.w !== "1") { t.kind = "num"; t.num = t.raw; t.count = 2; } else t.fixed = t.raw; continue; }  // luku sellaisenaan
    if (t.w === "satt") { t.an = [{ base: "sitte", cell: "Prt", pos: "V" }, { base: "sette", cell: "PrfPrc", pos: "V" }]; continue; }  // satt = sitte (preteriti), sette (partisiippi)
    t.an = nblForms(NBL_SRC === "eng" ? t.w : NBL_ALIAS[t.w] || t.w);
    if (t.noV && t.an.some((a) => a.pos !== "V")) t.an = t.an.filter((a) => a.pos !== "V");  // a bear = guovža (ei verbi)
    // Lauseen alun isolla kirjoitettu sana, jolla vain verbitulkinta, ja perässä finiittiverbi = nimi (Ane har holdt ut)
    if (toks.indexOf(t) === 0 && /^\p{Lu}/u.ltx(t.raw) && t.an.length && t.an.every((a) => a.pos === "V") && toks[1] && !toks[1].punct && (/^(er|var|har|hadde|kan|skal|vil|må|kom|kommer|bor|bodde)$/.ltx(toks[1].w))) { t.an = []; t.nameLike = true; }
    // Iso alkukirjain lauseen keskellä ja sanakirjassa saamen erisnimi (til Alta = Áltái): erisnimi
    if (toks.indexOf(t) > 0 && /^\p{Lu}/u.ltx(t.raw) && nblCandidates(t.w, null).some((c) => /^\p{Lu}/u.ltx(c.sme_lemma))) t.an = [{ base: t.w, pos: "N", cell: "Sg+Indef" }];
    // Huutomerkkilauseen alussa imperatiivi (Kom hit! = Boađe deike!)
    // Jeg la boka på bordet = legge (bijai), ei la (divttii); La oss gå, kan la ja ikke la ennallaan (25.12.)
    if (t.w === "la" && NBL_SRC !== "eng") { const pv = toks[toks.indexOf(t) - 1]; if (pv && !pv.punct && !NBL_MODAL[pv.w] && (!/^(å|ikke|ikkje|og|eller|så|men|da)$/.ltx(pv.w) || (/^(så|da)$/.ltx(pv.w) && NBL_PRON[toks[toks.indexOf(t) + 1]?.w]?.[1] === "Nom"))) t.an = t.an.filter((a) => a.base !== "la"); }
    // Kom hit. / Sitt og spis = käsky ilman huutomerkkiäkin (ei kom = tuli, sitt = oma), kun subjektia ei seuraa
    if (NBL_SRC !== "eng" && toks.indexOf(t) === 0 && !/\?\s*$/.ltx(text) && (/^(gå|stå)$/.ltx(t.w) && t.an.some((a) => a.cell === "Imp") || t.w === "kom" && /^(hit|inn|ut|hjem|tilbake|og|ned|opp|nærmere|igjen|uten|med|til|i|på|nå|snart)(?!\p{L})/u.ltx(toks[1]?.w || "") || t.w === "kom" && (/^(man|tirs|ons|tors|fre|lør|søn)dag$/.ltx(toks[1]?.w || "") || toks[1]?.prep || toks[1]?.prepCase) || t.w === "sittimp" && (!toks[1] || toks[1].punct || /^(ned|her|der|stille|og|ikke|ved|på|xxlahka|i|hos|bak|foran)$/.ltx(toks[1].w)))) { t.kind = undefined; t.an = [{ base: { __proto__: null, kom: "komme", sittimp: "sitte" }[t.w] || t.w, pos: "V", cell: "Imp" }]; }
    // Vi to leser = moai lohke (verbi), ei "kaksi lukijaa": vi/dere/de to + verbi
    { const k = toks.indexOf(t); if (k > 1 && toks[k - 1].w === "to" && /^(vi|dere|de|begge)$/.ltx(toks[k - 2].w || "") && t.an.some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)) && !toks.slice(k + 1).some((x) => !x.punct && /^(er|var|har|hadde|blir|ble)$/.ltx(x.w || ""))) t.an = t.an.filter((a) => a.pos === "V"); }
    // Barna spiser og snakker ikke: og + verbi + ikke = verbi, ei substantiivi (snakker, drikker; ennen kielto siirtyi ensimmäiseen verbiin)
    { const k = toks.indexOf(t); if (k > 1 && toks[k - 1].w === "og" && toks[k + 1]?.w === "ikke" && t.an.some((a) => a.pos === "N") && t.an.some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)) && toks.slice(1, k - 1).some((x) => /^(be|have|modal)$/.ltx(x.kind || "") || (x.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)))) t.an = t.an.filter((a) => a.pos === "V"); }
    // He can read and write, likes to sing and dance = lohkat ja čállit: og-sanan jälkeen sama perusmuoto
    { const k = toks.indexOf(t); if (NBL_SRC === "eng" && k > 2 && toks[k - 1].w === "og" && t.an.some((a) => a.pos === "V" && a.cell === "Inf")) {
      let q = k - 2; while (q > 0 && !toks[q].punct && !(toks[q].an || []).some((a) => a.pos === "V")) q--;
      const inf = q > 0 && !toks[q].punct && (toks[q].an || []).some((a) => a.pos === "V" && a.cell === "Inf"), gv = toks[q - 1]?.w === "ikke" ? toks[q - 2] : toks[q - 1];
      if (inf && gv && (gv.w === "å" || gv.kind === "modal" || toks[q - 2]?.kind === "modal" && gv.kind === "pron")) t.an = t.an.filter((a) => a.pos === "V" ? a.cell === "Inf" : q !== k - 2);
    } }
    // Hva vil du spise eller drikke? = borrat dahje juhkat: eller-sanan jälkeen toinen infinitiivi (ei juomaa)
    { const k = toks.indexOf(t); if (k > 2 && toks[k - 1].w === "eller" && t.an.some((a) => a.pos === "V" && a.cell === "Inf") && (toks[k - 2].an || []).some((a) => a.pos === "V" && a.cell === "Inf") && toks.slice(0, k - 2).some((x) => /^(kan|kunne|vil|ville|skal|skulle|må|måtte|bør|burde|å|får|xxinf)$/.ltx(x.w || "") || x.modal)) t.an = t.an.filter((a) => a.pos === "V" && a.cell === "Inf"); }
    // Hvis du ikke forstår, spør læreren = jeara: du-sivulauseen jälkeen verbi ilman tekijää on käsky (ei jearrá)
    { const k = toks.indexOf(t); if (NBL_SRC !== "eng" && k > 2 && toks[k - 1].punct === "," && /^(hvis|når|om|dersom)$/.ltx(toks[0].w || "") && /^(du|dere)$/.ltx(toks[1].w || "") && !toks.slice(0, k - 1).some((x) => x.punct) && !/\?\s*$/.ltx(text) && t.an.some((a) => a.pos === "V" && a.cell === "Imp") && !toks.slice(k + 1).some((x) => NBL_PRON[x.w]?.[1] === "Nom" && !/^(det|den|dere)$/.ltx(x.w))) t.an = t.an.filter((a) => a.pos === "V" && a.cell === "Imp"); }
    // Ikke spis eller drikk her = Ale bora dahje juga: toinen verbi heti ensimmäisen perässä (ei kaffe eller melk)
    { const k = toks.indexOf(t); if (k === 3 && toks[0].kind === "neg" && toks[2].w === "eller" && (toks[1].an || []).some((a) => a.pos === "V" && a.cell === "Imp") && t.an.some((a) => a.pos === "V" && a.cell === "Imp")) { t.an = t.an.filter((a) => a.pos === "V" && a.cell === "Imp"); t.cmd = true; t.negOr = true; } }
    // Kjøp, spis, les …: käskyn jälkeinen og/men (ikke) + käskymuoto on käsky (Gå til butikken og kjøp melk; Sitt og spis, og ikke snakk)
    { const k = toks.indexOf(t), pw = toks[k - 1], p2 = toks[k - 2];
      if (NBL_SRC !== "eng" && k > 1 && !/\?\s*$/.ltx(text) && (/^(og|men)$/.ltx(pw.w) || pw.w === "ikke" && /^(og|men)$/.ltx(p2.w)) && (toks[0].an || []).length && toks[0].an.every((a) => a.pos === "V" && a.cell === "Imp") && t.an.some((a) => a.pos === "V" && a.cell === "Imp") && !toks.slice(1, k).some((x) => NBL_PRON[x.w]?.[1] === "Nom" && !/^(det|den)$/.ltx(x.w))) { t.an = t.an.filter((a) => a.pos === "V" && a.cell === "Imp"); t.cmd = true; } }
    if (toks.indexOf(t) === 0 && /!\s*$/.ltx(text) && t.an.some((a) => a.pos === "V" && a.cell === "Imp")) t.an = t.an.filter((a) => !(a.pos === "V" && a.cell !== "Imp"));
    // Imperatiivi + og/and + verbi = myös toinen imperatiivina (Come and eat! = Boađe ja bora!; yötyö 10.12.)
    { const k = toks.indexOf(t);
      if (k === 2 && /!\s*$/.ltx(text) && toks[1]?.w === "og" && (toks[0].an || []).length && toks[0].an.every((a) => a.pos === "V" && a.cell === "Imp") && t.an.some((a) => a.pos === "V" && a.cell === "Imp")) t.an = t.an.filter((a) => a.pos === "V" && a.cell === "Imp"); }
    // Alussa substantiivi tai infinitiivi ja perässä artikkeliton substantiivi = verbi + objekti (drikke kaffe = juhkat gáfe,
    // ei juhkamuš; 09.12.)
    if (toks.indexOf(t) === 0 && NBL_SRC !== "eng" && t.an.some((a) => a.pos === "V" && a.cell === "Inf") && t.an.some((a) => a.pos === "N") && toks[1] && !toks[1].punct && !toks[1].article) {
      const a1 = nblForms(toks[1].w);
      if (a1.some((a) => a.pos === "N") && !a1.some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell))) t.an = t.an.filter((a) => a.pos === "V" && a.cell === "Inf");
    }
    // Englanti: alun to + verbi = infinitiivi (to eat fish = borrat guoli, ei Borrá guolli; yötyö 09.12.)
    // far/mor + finiittiverbi = substantiivi (Far er på jobb = Áhčči lea bargguin, ei verbi "fare"; yötyö 10.12.)
    if (NBL_SRC !== "eng" && t.w === "far" && t.an.some((a) => a.pos === "N")) {
      const k = toks.indexOf(t), nx = toks[k + 1];
      if (nx && !nx.punct && /^(er|var|har|hadde|kommer|kom|går|gikk|bor|sier|sa|skal|vil|kan|må|ble|blir|liker|arbeider|jobber|reiser|reiste|dro|drar|sitter|satt|står|sto|spiser|ser|så)$/.ltx(nx.w)) t.an = t.an.filter((a) => a.pos === "N");
    }
    if (toks.indexOf(t) === 1 && toks[0].w === "å" && t.an.some((a) => a.pos === "V" && a.cell === "Inf")) t.an = t.an.filter((a) => a.pos === "V" && a.cell === "Inf");
    if (NBL_SRC === "eng" && toks.indexOf(t) === 2 && toks[0].w === "å" && (toks[1].an || []).length && toks[1].an.every((a) => a.pos === "V" && a.cell === "Inf") && t.an.some((a) => a.pos === "N")) t.an = t.an.filter((a) => a.pos !== "V");  // to eat fish: fish = kala
    // Pelkkä substantiivitulkinta subjektipronominin jälkeen tai V2-paikalla: kokeile verbiä (Jeg gleder meg = Mun illudan, … starter sametinget = … álggaha sámediggi)
    { const k0 = toks.indexOf(t), pw = toks[k0 - 1], nw = toks[k0 + 1];
      const v2 = pw && !pw.punct && (nblForms(pw.w).some((a) => a.pos === "N" && /Def/.ltx(a.cell || "")) || (/(en|et|a)$/.ltx(pw.w) && nblCandidates(pw.w.lrp(/(en|et|a)$/, ""), "N").some((c) => c.pos === "N")) || NBL_TIME[pw.w] || /^(nå|da|så|her|der|i dag|i går|i morgen)$/.ltx(pw.w)) && nw && !nw.punct && (NBL_PRON[nw.w]?.[1] === "Nom" || nblForms(nw.w).some((a) => a.pos === "N" && /Def/.ltx(a.cell || "")));
      if (pw && (NBL_PRON[pw.w]?.[1] === "Nom" && pw.w !== "det" || v2) && t.an.length && !t.an.some((a) => a.pos === "V")) {
        const m = t.w.lmx(/^(.+?)(e?r|et|te|de)$/);
        if (m) { const base = /r$/.ltx(m[2]) ? t.w.slice(0, -1) : m[1] + "e"; const cs = nblCandidates(base, "V"); if (cs.some((c) => c.pos === "V")) t.an = [{ base, pos: "V", cell: /r$/.test(m[2]) ? "Prs" : "Prt" }, ...t.an]; }
      } }
    // Kysymyssanan jälkeinen infinitiivi on verbi (hvordan styrke = mo nannet)
    { const k0 = toks.indexOf(t), pw = toks[k0 - 1]; if (pw && /^(hvordan|hvorfor|hva|hvor)$/.ltx(pw.w) && t.an.some((a) => a.pos === "V" && a.cell === "Inf") && !t.an.some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell))) t.an = t.an.filter((a) => a.pos === "V"); }
    if (t.article) t.an = t.an.filter((a) => a.pos !== "V");  // et = artikkeli, ei ete-verbin imperatiivi
    // Mannen som har bil bor her, Tom bor i Tana = orru (ei nábár = pora): substantiivi vain määritteen perässä
    if (t.w === "bor" && NBL_SRC !== "eng" && t.an) {
      const k = toks.indexOf(t), p = toks[k - 1], f = p && !p.punct ? nblForms(p.w || "") : [];
      if (p && !p.punct && !/^(et|en|ett|med|av|og|eller|to|tre|fire|flere|noen|min|mitt|mine|din|ditt|dine|sin|sitt|sine|hans|hennes|vårt|deres|dette|det|disse|hvilket|ny|nytt|nye|gammelt|stort|lite|uten|for|til)$/.ltx(p.w || "")
        && !(f.length && f.every((x) => x.pos === "A")) && (!f.some((x) => x.pos === "V") || f.some((x) => x.pos === "N" && !/^Imp/.ltx(x.cell || "")) || toks.slice(0, k).some((x) => x.w === "som"))) t.forceV = true;
    }
    if (t.forceV && t.an.some((a) => a.pos === "V")) t.an = t.an.filter((a) => a.pos === "V" && a.cell !== "Imp");  // englannin esikäsittelyn verbi
    if (t.forceVImp && t.an.some((a) => a.pos === "V")) t.an = t.an.filter((a) => a.pos === "V");
    if (t.impCand && !/\?\s*$/.ltx(text) && t.an.some((a) => a.pos === "V" && a.cell === "Imp")) { const nx = toks[toks.indexOf(t) + 1]; const nf = nx && !nx.punct && (/^(er|var|har|hadde|kan|vil|skal|må)$/.ltx(nx.w) || nblForms(nx.w).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell))); if (!nf || t.cmd) t.an = t.an.filter((a) => a.pos === "V" && a.cell === "Imp"); }  // englannin käsky
    if (t.genEn && t.an.some((a) => a.pos === "N")) { t.gen = true; t.an = t.an.filter((a) => a.pos === "N"); continue; }  // englannin genetiivi: John's = Johna
    // Klærne er tørre/åpne/løse = goikásat … : er-verbin jälkeen adjektiivi, ei samannäköinen infinitiivi (duostat, rahpat, čoavdit; yötesti 27.12.)
    if (NBL_SRC !== "eng" && t.an.some((a) => a.pos === "A") && t.an.some((a) => a.pos === "V" && a.cell === "Inf")) {
      const k = toks.indexOf(t); let j = k - 1;
      const last = !toks[k + 1] || !!toks[k + 1].punct;  // er åpne og tørre; mutta: være så snill og åpne døra
      while (j > 0 && (/^(ikke|veldig|svært|ganske|så|for|helt|litt|også|alltid|fortsatt|nesten|altfor|nå|ofte|både)$/.ltx(toks[j].w || "") || last && !/^(snill|grei|vennlig)$/.ltx(toks[j].w || "") && (toks[j].w === "og" || toks[j + 1]?.w === "og" && (toks[j].an || []).some((a) => a.pos === "A")))) j--;
      const be = (x) => x && (x.kind === "be" || /^(er|var|blir|ble|bli|være|vært|blitt)$/.ltx(x.w || ""));
      if (be(toks[j]) || be(toks[0]) && !/å$/.ltx(toks[k - 1]?.w || "") && /\?\s*$/.ltx(text) && !toks.slice(k + 1).some((x) => !x.punct)) t.an = t.an.filter((a) => a.pos !== "V");
    }
    if (t.w === "været" || t.w === "væra") t.an = t.an.filter((a) => a.pos === "N");  // været = dálki, ei være-verbi
    if (/^(klær|penger|foreldre|søsken|briller|bukser|høns|nyheter)$/.ltx(t.w)) t.an = [{ base: { __proto__: null, bukser: "bukse", høns: "høne", nyheter: "nyhet", foreldre: "forelder" }[t.w] || t.w, pos: "N", cell: "Pl+Indef" }];  // monikkosanat
    // har lyst (til å) = mus lea miella (ei lyse-verbin partisiippi)
    if (t.w === "lyst" && toks.slice(Math.max(0, toks.indexOf(t) - 2), toks.indexOf(t)).some((x) => /^(har|hadde|ha|hatt)$/.ltx(x.w))) {
      let id = null; try { id = all("SELECT id FROM dictionary WHERE sme_lemma = 'miella' AND pos = 'N' LIMIT 1")[0]?.id; } catch (e) { /* vanha aineisto */ }
      if (id) { t.smeId = id; t.raw = "miella"; t.an = [{ base: "miella", cell: "Sg+Indef", pos: "N" }]; const k0 = toks.indexOf(t); if (toks[k0 + 1] && /^(til|på)$/.ltx(toks[k0 + 1].w)) { toks[k0 + 1].skip = true; toks[k0 + 1].prep = null; toks[k0 + 1].fixed = ""; toks[k0 + 1].fixedWord = true; const n2 = toks[k0 + 2]; if (n2 && n2.w !== "å" && !n2.punct) { n2.prepCase = "Ill"; n2.lockCase = true; } } continue; }
    }
    // Kielen nimi ilman substantiivia (snakker finsk = hállá suomagiela): saamen kielen nimi taipuvana substantiivina
    { const LANG = { __proto__: null, samisk: "sámegiella", finsk: "suomagiella", norsk: "dárogiella", engelsk: "eŋgelasgiella", svensk: "ruoŧagiella", russisk: "ruoššagiella", tysk: "duiskkagiella", nordsamisk: "davvisámegiella", lulesamisk: "julevsámegiella", sørsamisk: "lullisámegiella", skoltesamisk: "nuortalašgiella", enaresamisk: "anárašgiella", inaresamisk: "anárašgiella", kvensk: "kveanagiella", spansk: "spánskkagiella", fransk: "fránskkagiella" };
      const k0 = toks.indexOf(t), nx = toks[k0 + 1];
      const ATTR = { __proto__: null, finsk: "suoma", norsk: "norgga", svensk: "ruoŧa", engelsk: "eaŋgalas", russisk: "ruošša", tysk: "duiska" };
      if (ATTR[t.w] && nx && !nx.punct && nblForms(nx.w).some((a) => a.pos === "N") && !/^(språk|språket|tekst|teksten|ord|ordbok|kurs)$/.ltx(nx.w)) { t.fixed = ATTR[t.w]; t.fixedWord = true; continue; }
      if (LANG[t.w] && !(nx && !nx.punct && !/^(veldig|godt|bra|litt|ganske|også|ikke|helt|flytende|dårlig|nå|lenger|enda)$/.ltx(nx.w) && nblForms(nx.w).some((a) => a.pos === "N"))) {
        let id = null; try { id = all("SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = 'N' LIMIT 1", [LANG[t.w]])[0]?.id; } catch (e) { /* vanha aineisto */ }
        if (id) { t.smeId = id; t.raw = LANG[t.w]; t.an = [{ base: LANG[t.w], cell: "Sg+Indef", pos: "N" }]; continue; }
      } }
    // Tuntematon norjan sana, joka on saamen substantiivi (duodji, meahcci, goahti): saamen sana sellaisenaan
    if (!t.an.length && !nblExtra()[t.w] && t.w.length >= 4 && !nblCandidates(t.w, null).length) {
      let id = null; try { id = all("SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = 'N' LIMIT 1", [t.w])[0]?.id; } catch (e) { /* vanha aineisto */ }
      if (id) { t.smeId = id; t.an = [{ base: t.w, cell: "Sg+Indef", pos: "N" }]; continue; }
    }
    // Pelkkä imperatiivi lauseen keskellä mutta sanakirjassa substantiivi (frist = áigemearri, ei fristet)
    if (!t.cmd && t.an.length && t.an.every((a) => a.pos === "V" && a.cell === "Imp") && toks.indexOf(t) > 0 && nblCandidates(t.w, "N").some((c) => c.pos === "N")) t.an = [...t.an, { base: t.w, pos: "N", cell: "Sg+Indef" }];
    if (t.an && t.an.some((a) => a.base === "gjøre") && t.an.some((a) => a.base === "gjø")) t.an = t.an.filter((a) => a.base !== "gjø");  // gjør = dahkat, ei ciellat
    // Hunkasukuinen määräinen muoto (katta, myrra = katten, myrren), jos -a-muotoa ei ole taulukossa
    if (!t.an.length && /[^e]a$/.ltx(t.w) && nblCandidates(t.w, null)[0]?.pos === "N") t.an = [{ base: t.w, pos: "N", cell: "Sg+Indef" }];
    if (!t.an.length && /[^e]a$/.ltx(t.w)) { const a2 = nblForms(t.w.slice(0, -1) + "en").filter((a) => a.pos === "N"); if (a2.length) t.an = a2; }
    if (!t.an.length && nblExtra()[t.w]) {
      const [lem, pos, cell0] = nblExtra()[t.w];
      const cell = pos === "A" && cell0 === "Pl" && /ste$/.ltx(t.w) && !/st$/.ltx(lem) ? "Superl" : cell0;  // største = superlatiivi
      t.an = [{ base: lem, pos, cell: cell === "Pass" ? "Prs" : cell }];
      if (pos === "V" && cell === "Prt" && /et$/.ltx(t.w)) t.an.push({ base: lem, pos, cell: "PrfPrc" });  // benyttet = preteriti ja partisiippi
      if (cell === "Pass") t.passive = true;
    }
    // Passiivi -s (brukes = geavahuvvo) ja genetiivi -s (fars = áhči): vartalo taulukosta
    if (!t.an.length && /[^s]s$/.ltx(t.w) && NBL_SRC !== "eng") {
      const st = t.w.slice(0, -1), sa = nblForms(st);
      const n = sa.filter((a) => a.pos === "N"), v = sa.filter((a) => a.pos === "V" && /^(Inf|Prs)$/.ltx(a.cell));
      const ex = nblExtra()[st];
      if (n.length) { t.an = n; t.gen = true; }
      else if (ex && ex[1] === "N") { t.an = [{ base: ex[0], pos: "N", cell: ex[2] }]; t.gen = true; }
      else if (!v.length && nblCandidates(st, null).some((c) => c.pos === "N")) { t.an = [{ base: st, pos: "N", cell: "Sg+Indef" }]; t.gen = true; }
      else if (v.length) { t.an = [{ ...v[0], cell: /e$/.test(st) ? "Prs" : "Prt" }]; t.passive = true; }
    }
    // Määräinen monikko -ne (klærne = klær), jos muotoa ei tunneta
    if (!t.an.length && /[^e]ne$/.ltx(t.w) && !nblCandidates(t.w, null).length) {
      const st = t.w.slice(0, -2);
      if (nblCandidates(st, null).some((c) => c.pos === "N")) t.an = [{ base: st, pos: "N", cell: "Pl+Def" }];
    }
    if (/^(er|var|være|vært)$/.ltx(t.w)) { t.kind = "be"; t.tense = t.w === "var" ? "Prt" : t.w === "er" ? "Prs" : t.w === "være" ? "Inf" : "PrfPrc"; continue; }
    if (/^(har|hadde|ha|hatt)$/.ltx(t.w)) { t.kind = "have"; t.tense = t.w === "hadde" ? "Prt" : t.w === "har" ? "Prs" : "Inf"; continue; }
  }
  // til tre byer: tre on luku monikon edellä, ei puu
  toks.forEach((t, k) => { const nx = toks[k + 1]; if (t.w === "tre" && nx && !nx.punct && (t.kind === "num" || !toks[k - 1]?.article) && nblForms(nx.w || "").some((f) => f.pos === "N" && /^Pl\+Indef|^Pl$/.ltx(f.cell || ""))) { t.kind = "num"; t.num = "golbma"; t.count = 3; t.an = []; } });
  // om + luku + aikasana = viđa minuhta geahčen (luku ja sana genetiivissä + geahčen)
  const TIME_N = /^(minutt|minutter|time|timer|dag|dager|døgn|uke|uker|måned|måneder|år|sekund|sekunder)$/;
  for (let k = 0; k + 2 < toks.length; k++) {
    if (toks[k].w === "om" && toks[k + 1].kind === "num" && TIME_N.test(toks[k + 2].w || "")) {
      toks[k].skip = true; toks[k].prep = null; toks[k + 1].numGen = true; toks[k + 2].prepCase = "Gen"; toks[k + 2].countGenDone = true; toks[k + 2].post = "geahčen"; toks[k + 2].lockCase = true;
    }
  }
  // i + luku + aikasana = kesto ilman sijaa (i to år = guokte jagi)
  for (let k = 0; k + 2 < toks.length; k++) {
    if (toks[k].w === "i" && toks[k + 1].kind === "num" && toks[k + 1].count > 1 && TIME_N.test(toks[k + 2].w || "")) { toks[k].skip = true; toks[k].prep = null; }
  }
  // X av Y (substantiivi + av + substantiivilauseke) = Y:n X: lauseke genetiiviksi pääsanan eteen (begynnelsen av måneden = mánu álgu)
  for (let k = 1; k + 1 < toks.length; k++) {
    if (toks[k].w !== "av" || toks[k].punct) continue;
    // lærte samisk av bestemoren, fikk boka av far, kjøpte/lånte/hørte … av N: lähde (Loc), ei genetiivi
    if (toks.slice(0, k).some((x) => (x.an || []).some((a) => a.pos === "V" && /^(lære|låne|kjøpe|høre|få|motta|arve)$/.ltx(a.base))) && toks.slice(k + 1, k + 4).some((x) => /^(mor|moren|far|faren|bestemor|bestemoren|bestefar|bestefaren|foreldrene|besteforeldrene|søsteren|broren|læreren|naboen|vennen|venninnen|onkelen|tanten|sønnen|datteren|mora|bestemora|søstera)$/.ltx(x.w))) continue;
    const head = toks[k - 1];
    if (!head || head.punct || head.kind || !(head.an || []).some((a) => a.pos === "N")) continue;
    let e = k + 1;
    while (e < toks.length && !toks[e].punct && (toks[e].article || toks[e].kind === "poss" || /^(neste|forrige|siste|første|den|det|de)$/.ltx(toks[e].w) || (toks[e].an || []).some((a) => a.pos === "A") && !(toks[e].an || []).some((a) => a.pos === "N")
      || NBL_SRC !== "eng" && nblOnAdj(toks[e]) && !toks[e + 1]?.punct && (toks[e + 1]?.an || []).some((a) => a.pos === "N"))) e++;  // Bilder av røde/svarte hus = rukses viesuid govat
    if (e >= toks.length || toks[e].punct || !(toks[e].an || []).some((a) => a.pos === "N")) continue;
    const np = toks.slice(k + 1, e + 1);
    np[np.length - 1].prepCase = "Gen"; np[np.length - 1].lockCase = true;
    np.forEach((x) => { x.genMod = true; });
    toks.splice(k, e - k + 1);
    toks.splice(k - 1, 0, ...np);
    k += np.length;
  }
  // Ajan substantiivi määreen jälkeen akkusatiivissa (neste høst = boahtte čavčča, hver morgen = juohke iđida)
  toks.forEach((t, k) => {
    const p = toks[k - 1];
    if (!p || p.punct || !/^(neste|forrige|hver|hvert|denne|dette|sist|siste|hele|samme)$/.ltx(p.w)) return;
    if (!/^(dag|dagen|uke|uka|uken|måned|måneden|år|året|høst|høsten|vinter|vinteren|vår|våren|sommer|sommeren|morgen|morgenen|kveld|kvelden|natt|natta|natten|helg|helga|helgen|time|timen|time|stund|periode|perioden|tid|tiden|mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag)$/.ltx(t.w)) return;
    const pp = toks[k - 2];
    if (pp && !pp.punct && (pp.prep || NBL_PREP[pp.w])) return;
    t.prepCase = "Acc"; t.lockCase = true; t.timeAcc = true;
    if (/^(sist|forrige)$/.ltx(p.w)) { p.fixed = "mannan"; p.fixedWord = true; p.an = []; }
  });
  // Jälkiasemainen sin/sitt/sine (tankene sine = iežas jurdagiidda): siirto substantiivilausekkeen alkuun
  for (let k = 1; k < toks.length; k++) {
    const t = toks[k];
    if (!/^(sin|sitt|sine|si)$/.ltx(t.w) || t.punct) continue;
    const p = toks[k - 1];
    if (!p || p.punct || !(p.an || []).some((a) => a.pos === "N" && /Def/.ltx(a.cell || ""))) continue;
    let s0 = k - 1; while (s0 > 0 && !toks[s0 - 1].punct && (toks[s0 - 1].an || []).some((a) => a.pos === "A") && !(toks[s0 - 1].an || []).some((a) => a.pos === "N")) s0--;
    toks.splice(k, 1); toks.splice(s0, 0, t); t.fixed = "iežas"; t.fixedWord = true; t.an = []; t.kind = null;
  }
  // hvor mange + substantiivi = galle + yksikön genetiivi (Galle máná)
  toks.forEach((t, k) => { if (t.fixed !== "galle") return; const n = toks[k + 1]; if (n && !n.punct && (n.an || []).some((a) => a.pos === "N")) { n.countGen = true; n.prepCase = n.prepCase || null; } });
  // Lauseen lopun "prepositio" verbin jälkeen on substantiivi (bære ved = guoddit muoraid)
  toks.forEach((t, k) => {
    if (!t.prep || t.w !== "ved") return;
    const nx = toks[k + 1], pv = toks[k - 1];
    if ((!nx || nx.punct || (nx.prep && nx.w !== "ved")) && pv && !pv.punct && (pv.an || []).some((a) => a.pos === "V")) { t.prep = null; t.an = [{ base: "ved", pos: "N", cell: "Sg+Indef" }]; t.forcePl = true; }
  });
  // Päivämäärä: 5. mai = miessemánu 5. beaivvi
  for (let k = 0; k + 2 < toks.length; k++) {
    const a = toks[k], d = toks[k + 1], mo = toks[k + 2];
    if (/^\d{1,2}$/.ltx(a.w || "") && d.punct === "." && mo.w && /^(januar|februar|mars|april|mai|juni|juli|august|september|oktober|november|desember)$/.ltx(mo.w)) {
      const c = nblCandidates(mo.w, "N")[0], gen = c ? c.sme_lemma.lrp(/mánnu$/, "mánu").replace("ođđajagemánu", "ođđajagimánu") : mo.raw;
      toks.splice(k, 3, { raw: `${a.raw}. ${mo.raw}`, w: `${a.w}. ${mo.w}`, fixed: `${gen} ${a.raw}. beaivvi`, fixedWord: true });
    }
  }
  // for tre dager siden = golbma beaivvi áigi; siden 2010 = 2010 rájes
  toks.forEach((t, k) => {
    if (t.w !== "siden") return;
    const n = toks[k + 1];
    if (n && /^(1[0-9]{3}|20[0-9]{2})$/.ltx(n.w || "")) { t.fixed = ""; t.fixedWord = true; t.prep = null; n.fixed = `${n.raw} rájes`; n.fixedWord = true; return; }
    const f = toks[k - 3], num = toks[k - 2], nn = toks[k - 1];
    if (f && f.w === "for" && num && (num.kind === "num" || NBL_NUM[num.w] || /^\d+$/.ltx(num.w || "")) && nn && (nn.an || []).some((a) => a.pos === "N")) { f.skip = true; f.prep = null; t.fixed = "áigi"; t.fixedWord = true; t.prep = null; }
  });
  // Hun er 30 år = Son lea 30 jagi boaris (ikä ilman gammel-sanaa)
  toks.forEach((t, k) => { if (t.w !== "år") return; const n = toks[k - 1], b = toks[k - 2], nx = toks[k + 1]; if (n && b && b.kind === "be" && (n.kind === "num" || /^\d+$/.ltx(n.w || "")) && (!nx || nx.punct)) { t.fixed = "jagi boaris"; t.fixedWord = true; } });
  // verken X eller Y = ii X iige Y
  { const vk = toks.findIndex((t) => t.w === "verken"); if (vk >= 0) { toks[vk].kind = "neg"; toks[vk].fixed = undefined; toks[vk].fixedWord = false; const el = toks.findIndex((t, k) => k > vk && t.w === "eller"); if (el > 0) { toks[el].fixed = "iige"; toks[el].fixedWord = true; } } }
  // å / for å + sana: verbi (for å styrke = vai nannet, ei givrodat)
  toks.forEach((t, k) => { if (!(t.w === "å" || t.w === "for å")) return; const n = toks[k + 1]; if (n && !n.punct && (n.an || []).some((a) => a.pos === "V" && a.cell === "Inf")) n.an = n.an.filter((a) => a.pos === "V"); });
  // voksne, unge, gamle, eldre ilman substantiivia = ihmiset monikossa: Barn og voksne leker = Mánát ja rávisolbmot stohket (B170-159)
  if (NBL_SRC !== "eng") toks.forEach((t, k) => {
    const L = { __proto__: null, voksne: ["rávisolmmoš", "N"], unge: ["nuorra", "N"], gamle: ["boaris", "A"], eldre: ["vuorasolmmoš", "N"] }[t.w]; if (!L || t.fixed || t.smeId || t.skip) return;
    const p = toks[k - 1], n = toks[k + 1], V = (x) => /^(be|have|modal)$/.ltx(x?.kind || "") || (x?.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell || ""));
    if (p && !p.punct && (p.kind === "be" || p.article || /^(poss|num)$/.ltx(p.kind || "") || /^(bli|blir|ble|blitt|så|veldig|ganske|svært|for|mange|noen|flere|disse|enda|mye|litt|eller|som|føler|virker)$/.ltx(p.w || ""))) return;
    if (p?.w === "og" && toks.slice(0, k - 1).some((x) => x.kind === "be" || /^(blir|ble)$/.ltx(x.w || ""))) return;  // Vi er syke og gamle
    if (n && !n.punct && !V(n) && !n.prep && !/^(og|som|ikke)$/.ltx(n.w || "")) return;
    if (n?.w === "og" && !["voksne", "unge", "gamle", "eldre", "barn", "barna", "ungdom", "ungdommer"].includes(toks[k + 2]?.w) && !V(toks[k + 2])) return;  // gamle og nye hus
    const id = nblCandidatesSme(L[0], L[1]); if (!id) return;
    if (p?.w === "de" && !p.fixed) p.skip = true;
    Object.assign(t, { smeId: id, raw: L[0], kind: null, forcePl: true, an: [{ base: L[0], cell: "Pl+Def", pos: "N" }] });
  });
  // Hunder er dyr, Er hunder dyr? = eallit (kallis olisi monikossa dyre); Er bilen dyr? = divrras (B170-162)
  if (NBL_SRC !== "eng") toks.forEach((t, k) => {
    if (!/^(dyr|husdyr|rovdyr)$/.ltx(t.w || "") || t.fixed || toks[k + 1] && !toks[k + 1].punct || toks.slice(0, k).some((x) => x.punct || x.prep || x.w === "som")) return;
    const b = toks.findIndex((x) => x.kind === "be"); if (b < 0 || b >= k) return;
    const sj = b === 0 ? toks.slice(1, k) : toks.slice(0, b), mid = b === 0 ? [] : toks.slice(b + 1, k); if (!sj.length || mid.some((x) => !/^(ikke|også|jo|bare)$/.ltx(x.w || ""))) return;
    const l = sj[sj.length - 1], N = (l.an || []).filter((a) => a.pos === "N"), many = sj.some((x) => x.w === "og") || /^(de|vi|dere|disse)$/.ltx(l.w || "") || N.length && N.every((a) => /^Pl/.ltx(a.cell || ""));
    if (many) { t.an = t.an.filter((a) => a.pos === "N"); t.kind = null; t.forcePl = true; if (t.an.length) t.an = [{ ...t.an[0], cell: "Pl+Indef" }]; }
    else if (b === 0 && t.w === "dyr" && N.length && N.every((a) => a.cell === "Sg+Def") && t.an.some((a) => a.pos === "A")) t.an = t.an.filter((a) => a.pos === "A");
  });
  // Hva spiser dyr og planter?, Hva gjør de voksne? = Maid borret eallit ja šattut: hva on kohde, monikko on tekijä (B170-161)
  if (NBL_SRC !== "eng" && /\?\s*$/.ltx(text) && toks[0]?.w === "hva") {
    const T = toks.filter((x) => !x.skip), P = (x) => x && !x.punct && !x.prep && !x.fixed && ((x.an || []).find((a) => a.pos === "N" && /^Pl/.ltx(a.cell || "")) || /^(dyr|barn|reinsdyr)$/.ltx(x.w || "") && (x.an || []).find((a) => a.pos === "N"));
    const og = T[3]?.w === "og", e = T[og ? 5 : 3], S = og ? [T[2], T[4]] : [T[2]];
    if ((!e || e.punct || e.prep) && S.every(P) && !/^(be|have|modal)$/.ltx(T[1]?.kind || "") && (T[1].an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell || ""))) {
      for (const x of S) { x.an = [{ ...P(x), cell: "Pl+Def" }]; x.kind = null; x.forcePl = x.subjQ = true; } T[1].an = T[1].an.filter((a) => a.pos === "V");
    }
  }
  // dyr og planter, bøker og leker: monikkosubstantiivin pari on substantiivi, ei verbi (B170-155). planter on verbi vain, kun sillä on
  // kohde (dyrker blomster og planter trær); muilla ratkaisee pääverbi tai om (kjøper bøker og leker), muuten verbi jää (leser bøker og leker)
  if (NBL_SRC !== "eng") toks.forEach((t, k) => {
    const P = (x) => !!x && !x.punct && !x.article && (x.an || []).some((a) => a.pos === "N" && a.cell === "Pl+Indef"), V = (x) => (x?.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell || ""));
    const noun = (x) => { x.an = x.an.filter((a) => a.pos === "N" && a.cell === "Pl+Indef"); x.kind = null; }, n = toks[k + 1], b = toks[k - 2];
    if (k === 0 && P(t) && V(t) && n?.w === "og" && P(toks[2]) && (V(toks[3]) || /^(be|have|modal)$/.ltx(toks[3]?.kind || ""))) { noun(t); return; }
    // Dyr og planter lever her: lauseen alun pari on subjekti, seuraava sana verbi (ei maksa)
    if (k === 2 && toks[1].w === "og" && P(toks[0]) && P(t) && V(t) && V(n) && !V(toks[0])) { noun(t); noun(toks[0]); n.an = n.an.filter((a) => a.pos === "V"); toks[0].forcePl = true; return; }
    if (toks[k - 1]?.w !== "og" || t.punct || !P(t) || !V(t) || !P(b) || V(b) && k > 2 && !/^(om|mellom)$/.ltx(toks[k - 3].w || "")) return;
    if (n && !n.punct && ((n.an || []).some((a) => a.pos === "N") || n.kind === "pron" || n.kind === "num" || n.article || n.w === "ikke" || t.w !== "planter" && !n.prep)) return;
    let j = k - 3; while (j > 0 && !toks[j].punct && !toks[j].prep && !V(toks[j]) && ((toks[j].an || []).some((a) => a.pos === "A") || toks[j].kind === "num" || toks[j].kind === "pron" && j === 1 || /^(mange|noen|både|flere|få|ulike|alle|også|ikke)$/.ltx(toks[j].w || ""))) j--;
    if (j > 0 && toks[j].w === "på" && (toks[j - 1].an || []).some((a) => a.base === "se")) j--;
    const h = toks[j], OBJ = /^(ha|kjøpe|selge|se|like|elske|trenge|få|ønske|finne|vise|samle|gi|eie|bruke|studere)$/;
    if (t.w !== "planter" && !(h && (/^(om|mellom)$/.ltx(h.w || "") || h.kind === "have" || (h.an || []).some((a) => a.pos === "V" && OBJ.test(a.base))))) return;
    noun(t); b.an = b.an.filter((a) => a.pos === "N"); if (!b.prepCase) b.forcePl = true;
  });
  // ... og arbeider på / og bor i: rinnasteinen persoonamuoto, ei substantiivi (arbeider = bargá, ei bargi), kun edellä on
  // jo persoonamuoto ja jäljessä prepositio tai lauseen loppu
  toks.forEach((t, k) => { const c = toks[k - 1], n = toks[k + 1]; if (!c || c.w !== "og" || t.punct || !(t.an || []).some((a) => a.pos === "V" && /Prs|Prt/.ltx(a.cell || "")) || !(t.an || []).some((a) => a.pos === "N")) return; if (n && !n.punct && !n.prep) return; if (!toks.slice(0, k - 1).some((x) => (x.an || []).some((a) => a.pos === "V" && /Prs|Prt/.ltx(a.cell || "")) || x.kind === "be")) return; const b = toks[k - 2]; if (b && b.article) return; t.an = t.an.filter((a) => a.pos === "V"); });
  // de gamle/nye (ilman substantiivia) var = boarrásat, ođđasat
  toks.forEach((t, k) => { const n = toks[k + 1], m = toks[k + 2]; const S = { __proto__: null, gamle: "boarrásat", nye: "ođđasat", unge: "nuorat" }[n?.w]; if (t.w === "de" && S && !t.fixed && m && /^(er|var|har|hadde|ble|blir|kan|må|skal)$/.ltx(m.w || "")) { t.skip = true; n.fixed = S; n.fixedWord = true; } });
  // Bry deg ikke om det = Ale beroš das (kielto katosi)
  if (toks[0]?.w === "bry" && toks[1]?.w === "deg" && toks[2]?.w === "ikke") { const id = nblCandidatesSme("beroštit"), f = id && nblForm(id, "Imprt+ConNeg"); if (f) { toks[0].fixed = "ale"; toks[1].fixed = f; toks[0].fixedWord = toks[1].fixedWord = true; toks[2].skip = true; if (toks[3]?.w === "om") { toks[3].skip = true; toks[3].prep = null; if (/^(det|dette)$/.ltx(toks[4]?.w || "")) { toks[4].fixed = toks[4].w === "det" ? "das" : "dás"; toks[4].fixedWord = true; } } } }
  // for varm til å drikke = menddo báhkas juhkat (liian; ei prepositio for)
  toks.forEach((t, k) => { if (t.w !== "for") return; const n = toks[k + 1]; if (n && !n.punct && (n.an || []).some((a) => a.pos === "A") && toks.slice(k + 2, k + 4).some((x) => /^til( å)?$/.ltx(x.w || ""))) { t.fixed = "menddo"; t.fixedWord = true; t.prep = null; } });
  // siden + subjekti + verbi = siitä asti kun (siden hun var barn = dan rájes go son lei mánná; ei "beali")
  toks.forEach((t, k) => { if (t.w !== "siden") return; const n = toks[k + 1], m = toks[k + 2]; if (n && m && !n.punct && !m.punct && (n.kind === "pron" || NBL_PRON[n.w]) && (m.kind === "be" || (m.an || []).some((a) => a.pos === "V"))) { t.fixed = "dan rájes go"; t.fixedWord = true; t.prep = null; } });
  // Prepositio, jolla myös verbitulkinta (for = fare, preteriti): substantiivin edellä prepositio
  toks.forEach((t, k) => { const n = toks[k + 1]; if (t.prep && (t.an || []).some((a) => a.pos === "V") && n && !n.punct && (n.article || n.kind === "pron" || n.kind === "poss" || n.kind === "dem" || (n.an || []).some((a) => a.pos === "N" || a.pos === "A"))) t.an = (t.an || []).filter((a) => a.pos !== "V"); });
  toks.forEach((t, k) => { if (t.w === "hullet" && (toks[k - 2]?.w === "hvor" || !/^(?:er|var|ble|blir|helt|ganske|veldig|litt)$/.ltx(toks[k - 1]?.w || "")) && !(toks[k + 1]?.an || []).some((a) => a.pos === "N")) t.an = (t.an || []).filter((a) => a.base === "hull"); });
  // mange + substantiivi monikossa (mange reinsdyr = ollu bohccot)
  // nye sko, varme klær: monikon adjektiivi ilman artikkelia + samanmuotoinen substantiivi = monikko
  toks.forEach((t, k) => { if (!/^(nye|gode|store|små|varme|gamle|fine|kalde|våte|tørre|dyre|billige|nye)$/.ltx(t.w)) return; const p = toks[k - 1], n = toks[k + 1]; if (n && !n.punct && (n.an || []).some((a) => a.pos === "N") && !(p && /^(den|det|de|denne|dette|disse|min|mitt|din|ditt|sin|sitt|vår|vårt|hans|hennes|deres)$/.ltx(p.w)) && !(n.an || []).some((a) => a.pos === "N" && /Def/.ltx(a.cell || "")) && (n.an || []).some((a) => a.pos === "N" && a.cell === "Pl+Indef" || a.pos === "N" && /^(sko|ski|klær|ting|dyr|hus|barn|ord|år|skjørt|glass|kort|egg|fjell|vann|sverd|spill|språk|fly|tog|bær|bein|bilder)$/.ltx(n.w))) n.forcePl = true; });
  // Vain adjektiivi näyttää monikon: svarte hus = čáhppes viesut, mine nye røde sko, rike land (B170-249)
  if (NBL_SRC !== "eng") toks.forEach((n, k) => {
    if (n.punct || n.article || n.kind || /^(?:kors|hav|folk)$|far$/.ltx(n.w || "") || /er$/.ltx(n.w || "") && /^(?:kjære|snille|unge|gamle|gode|flinke|dyktige|beste)$/.ltx(toks[k - 1]?.w || "") && (n.an || []).some((a) => a.pos === "N" && /^Sg/.ltx(a.cell || "")) || !(n.an || []).some((a) => a.pos === "N" && a.cell === "Pl+Indef") || (n.an || []).some((a) => a.pos === "N" && /Def/.ltx(a.cell || ""))) return;
    const mon = (x) => !!x && !x.punct && (/^(?:čáhppes|liegga|geahppa|álkes|smávva|vilda|boares)$/i.test(x.fixed || "") || !x.fixed && /e$/.ltx(x.w || "") && !/^(?:hele|halve|siste|beste|lille|ville|øverste|nederste|egne|nærmeste|største|minste|eldste|yngste|lengste|\p{L}+este)$/u.ltx(x.w) && (x.an || []).some((a) => a.pos === "A" && a.cell === "Pl") && !(x.an || []).some((a) => a.pos === "A" && a.cell !== "Pl"));
    let j = k - 1; if (!mon(toks[j])) return;
    while (mon(toks[j]) || toks[j]?.w === "og" && mon(toks[j - 1])) j--;
    // I byen er det svarte hus: det on muodollinen (Det hvite hus on nimi)
    if (toks[j]?.w === "det" && /^(?:er|var)$/.ltx(toks[j - 1]?.w || "") && !(n.w === "hus" && toks[k - 1].w === "hvite")) { n.forcePl = n.monAdj = true; return; }
    if (!/^(?:den|det|denne|dette|min|mitt|din|ditt|sin|sitt|vår|vårt|hans|hennes|deres|dets|dens)$/.ltx(toks[j]?.w || "") && !((toks[j]?.kind === "poss" || toks[j]?.gen) && !/^(?:mine|dine|sine|våre)$/.ltx(toks[j].w || "")) && !/['’]s?$/.test(toks[j]?.raw || toks[j]?.w || "")) n.forcePl = n.monAdj = true;
  });
  // trenger/vil ha flere lærere = eanet oahpaheddjiid (vertailu), ei máŋga
  toks.forEach((t, k) => { if (t.w !== "flere" || t.fixedWord || !toks.slice(Math.max(0, k - 3), k).some((x) => /^(trenger|trenge|trengte|behov|ønsker|mangler)$/.ltx(x.w))) return; const n = toks.slice(k + 1, k + 3).find((x) => !x.punct && (x.an || []).some((a) => a.pos === "N")); if (n) { t.fixed = "eanet"; t.fixedWord = true; n.forcePl = true; } });
  toks.forEach((t, k) => { if (t.w !== "mange") return; const n = toks.slice(k + 1, k + 3).find((x) => !x.punct && (x.an || []).some((a) => a.pos === "N")); if (n) n.forcePl = true; });
  // en av de beste spillerne = okta dain buoremus čuojaheddjiin (paikallissija, monikko)
  toks.forEach((t, k) => { if (!t.ofThe) return; const n = toks.slice(k + 1, k + 4).find((x) => !x.punct && !x.gen && (x.an || []).some((a) => a.pos === "N")); if (n) { n.prepCase = "Loc"; n.forcePl = true; n.lockCase = true; } });
  // vil/ville tulevaisuutena elottomalla subjektilla (Dette vil skje = Dát dáhpáhuvvá): modaali pois, infinitiivi finiittiseksi
  {
    const ws0 = toks.filter((x) => !x.punct && x.fixed !== "" && !(x.fixedWord && x.w !== "dette" && x.w !== "det" && x.w !== "denne"));
    const vi = ws0.findIndex((x) => x.kind === "modal" && /^(vil|ville)$/.ltx(x.w));
    const inf = vi > 0 && ws0[vi + 1] && (ws0[vi + 1].an || []).some((a) => a.pos === "V" && a.cell === "Inf") ? ws0[vi + 1] : null;
    const between = vi > 0 ? toks.slice(toks.indexOf(ws0[vi - 1]) + 1, toks.indexOf(ws0[vi])) : [];
    // Tekijä samassa lauseessa: (Han var i Oslo), men ville reise ei ole Oslon tahto (25.12.)
    const sb = vi > 0 && !between.some((x) => x.punct || /^(men|but)$/.ltx(x.w || "")) ? ws0[vi - 1] : null;
    const inanimate = sb && (/^(dette|det|den|denne)$/.ltx(sb.w) || (sb.kind !== "pron" && (sb.an || []).some((a) => a.pos === "N") && (() => { const c = nblCandidates((sb.an.find((a) => a.pos === "N") || {}).base || sb.w, "N")[0]; return c && !NBL_HUMAN.test(c.sme_lemma) && c.sem !== "place" && !/^(Hum|Org)/.ltx(c.sem || "") && !(NBL_SRC !== "eng" && ws0[vi].w === "ville" && (NBL_ELAIN.test(c.sme_lemma) || /^Ani/.ltx(c.sem || ""))); })()));  // Hunden ville komme = háliidii boahtit (B170-274)
    const bliPass = inf && inf.w === "bli" && ws0.slice(vi + 2, vi + 5).some((x) => (x.an || []).some((a) => a.pos === "V" && a.cell === "PrfPrc") && !(x.an || []).some((a) => a.pos === "A" || a.pos === "N"));
    if (inf && (inanimate && vi === ws0.indexOf(sb) + 1 || bliPass) && (inf.w !== "ha") && (inf.w !== "være" || (inanimate && !/^(dette|det|den|denne)$/.ltx(sb.w)) || /^(dette|det|den|denne)$/.ltx(sb.w))) {
      const m = ws0[vi]; m.kind = null; m.fixed = ""; m.fixedWord = true;
      inf.an = inf.an.map((a) => a.pos === "V" && a.cell === "Inf" ? { ...a, cell: m.w === "ville" ? "Prt" : "Prs" } : a);
      if (inf.kind === "be") inf.tense = m.w === "ville" ? "Prt" : "Prs";
    }
  }
  // Konditionaali: ville + infinitiivi = verbi konditionaalissa (ville jeg komme = boađášin); NBL_COND yllä
  if (NBL_COND) {
    const ws0 = toks.filter((x) => !x.punct && x.fixed !== "");
    ws0.forEach((m, vi) => {
      if (m.kind !== "modal" || m.w !== "ville") return;
      const inf = ws0.slice(vi + 1, vi + 4).find((x) => (x.an || []).some((a) => a.pos === "V" && a.cell === "Inf") || x.kind === "be" && x.tense === "Inf");
      if (!inf || inf.w === "ha" || ws0.slice(vi + 1, ws0.indexOf(inf)).some((x) => !(x.kind === "pron" || /^(ikke|aldri|også|gjerne|da|så|det|dette|sikkert|sannsynligvis|alltid|nok|heller|virkelig|fortsatt|xxsmegoassige|§?(?:it|that|this|probably|certainly|surely|definitely|always|also|really|still|even|just))$/.ltx(x.w)))) return;
      m.kind = null; m.fixed = ""; m.fixedWord = true;
      inf.an = (inf.an || []).map((a) => a.pos === "V" && a.cell === "Inf" ? { ...a, cell: "Prt" } : a);
      if (inf.kind === "be") inf.tense = "Prt";
    });
  }
  const ws = toks.filter((x) => !x.punct);
  nblNames(toks);
  ws.forEach((x, k) => { x.prevW = ws[k - 1]?.w || ""; x.nextW = /^(blir|ble)$/.ltx(x.w) && /^(hjemme|xxsmesisa)$/.ltx(ws[k + 2]?.w || "") || /^(blir|ble)$/.ltx(x.w) && ws[k + 1]?.w === "xxsmesisa" ? "hjemme" : ws[k + 1]?.w || ""; });
  return toks;
}

// Sanan valinta (sanaluokka lauseen kohdasta)
// Yhdyssana, jota taulukoissa ei ole (reinbeiteområdet = rein + beite + området): pisin tunnettu loppuosa ja sen
// edellä tunnettu alkuosa (yhdysvokaali s/e pois). Saameksi alkuosan perusmuoto + loppuosa taivutettuna yhteen kirjoitettuna.
// Henkilön nimi sijamuotoon sanakirjan taivutuksesta: til/to Biret = Birehii, med/with Máhtte = Máhtiin (25.12.)
const NBL_OBJ_ACC = /^(se|see|høre|hear|kjenne|know|recognise|elske|love|hjelpe|help|vekke|wake|finne|find|huske|remember|savne|miss|besøke|visit|kysse|kiss|invitere|invite|lytte|listen|takke|thank|følge|follow|forstå|understand|greet|bite)$/, NBL_OBJ_ILL = /^(ringe|call|phone|like|fortelle|tell|gi|give|sende|send|vise|show)$/;
function nblNames(toks) {
  const T = toks.filter((t) => !t.punct && !t.skip), q = toks.some((t) => /\?/.ltx(t.punct || ""));
  const verb = (t, re) => (t?.an || []).some((a) => a.pos === "V" && re.test(a.base));
  T.forEach((t, i) => {
    let w = t.raw || "";
    const p = T[i - 1], n = T[i + 1];
    // Birets bok, Biret's book = Bireha girji; at Biret's = Bireha luhtte
    if (t.genEn || NBL_SRC !== "eng" && !t.fixed && /s$/.ltx(w) && !lauseNameId(w) && lauseNameId(w.slice(0, -1)) && n && !n.prep && !nblForms(w.toLowerCase()).some((x) => x.pos === "N") || NBL_SRC !== "eng" && t.fixed === w && /es$/.ltx(w) && !lauseNameId(w) && lauseNameId(w.slice(0, -1)) && n && !n.prep && (n.an || []).some((a) => a.pos === "N" || a.pos === "A")) {
      if (!t.genEn) w = w.slice(0, -1);
      const f = lauseNameForm(w, "Sg+Gen"), alone = !n || n.prep || toks[toks.indexOf(t) + 1]?.punct;
      if (f && (!alone || p?.prep)) { t.fixed = alone ? `${f} luhtte` : f; t.fixedWord = true; if (alone) { p.skip = true; p.prep = null; } }
      return;
    }
    if (!p || !lauseNameId(w) || t.fixed && !t.name && t.fixed !== w) return;
    const put = (tag, post = "") => { const f = lauseNameForm(w, tag); if (!f) return false; t.fixed = f + post; t.fixedWord = true; t.nameCase = tag; t.prep = null; return true; };
    if (p.w === "og" && T[i - 2]?.nameCase && !/ /.ltx(T[i - 2].fixed)) { put(T[i - 2].nameCase); return; }
    if (p.w === "og" && T[i - 3]?.w === "om" && !T[i - 2].name && (!n || toks[toks.indexOf(t) + 1]?.punct) && put("Sg+Gen")) return;  // om ham og Biret = su ja Bireha birra
    const P = { __proto__: null, til: ["Sg+Ill"], for: ["Sg+Ill"], med: ["Sg+Com"], fra: ["Sg+Loc"], om: ["Sg+Gen", " birra"], hos: ["Sg+Gen", " luhtte"], uten: ["Sg+Gen", " haga"], "på": null }[p.w];
    if (P !== undefined && p.prep) {
      const pre = T.slice(Math.max(0, i - 5), i - 1);
      if (/^(for|på)$/.ltx(p.w) && pre.some((x) => verb(x, /^(vente|wait|lete|look|search)$/))) { if (put("Sg+Acc")) { p.skip = true; p.prep = null; } return; }
      if (!P) return;
      if (p.w === "til" && pre.some((x) => verb(x, /^(lytte|listen)$/))) { if (put("Sg+Acc")) { p.skip = true; p.prep = null; } return; }
      if (p.w === "til" && pre.some((x) => verb(x, /^(snakke|prate|talk|speak|chat)$/))) { if (put("Sg+Com")) { p.skip = true; p.prep = null; } return; }
      if (put(...P)) { p.skip = true; p.prep = null; if (p.w === "fra" && T[i - 2]?.fixed === "eret") T[i - 2].fixed = ""; }
      return;
    }
    const fv = (x) => (x?.an || []).some((a) => a.pos === "V") || /^(be|have|modal|do)$/.ltx(x?.kind || "");
    // Kysymys: Kom Máhtte? = nimi on tekijä; Så du (ikke) Biret?, Did you see Máhtte? = objekti tekijän jälkeen (B170-022)
    // Har Biret ikke hund?: omistettava on kieltosanan jälkeen
    const om = NBL_SRC !== "eng" && (n?.kind === "neg" || n?.w === "ikke") ? T[i + 2] : n;
    // Har Biret hund?, Does Biret have a dog? = Leago Birehis beana? (omistaja lokatiivissa; Har Biret kommet? ennallaan)
    if (q && i === 1 && (p.kind === "have" || /^(har|hadde|§?ha[sd]|§?have)$/.ltx(p.w)) && om && (/^(en|et|ei|noen|noe|ingen|mange|to|tre)$/.ltx(om.w) || (om.an || []).length && !(om.an || []).some((a) => a.pos === "V") || nblOnAdj(om) && (!(om.an || []).some((a) => a.pos === "V") || (T[T.indexOf(om) + 1]?.an || []).some((a) => a.pos === "N") && !T[T.indexOf(om) + 1].prep)) && put("Sg+Loc")) return;
    // I dag har Biret hund = Odne lea Birehis beana (B170-251)
    if ((!q || i === 2 && /^(hvorfor|når|hvor)$/.ltx(T[0].w || "")) && NBL_SRC !== "eng" && i >= 2 && /^(har|hadde)$/.ltx(p.w || "") && (q || T[0].prep || T[0].fixed || T[0].fixedWord) && !T.slice(0, i - 1).some((x) => x.kind === "pron" || !q && /^(som|at|hvis|når|da|fordi|om)$/.ltx(x.w || "")) && om && om.w !== "og" && (/^(en|et|ei|noen|mange|to|tre)$/.ltx(om.w) || (om.an || []).some((a) => a.pos === "N") && !(om.an || []).some((a) => a.pos === "V") || nblOnAdj(om) && !(om.an || []).some((a) => a.pos === "V")) && !T.slice(i + 1).some((x) => (x.an || []).some((a) => a.pos === "V" && a.cell === "PrfPrc") && !(x.an || []).some((a) => a.pos !== "V")) && put("Sg+Loc")) return;
    if (q && i === 1 && fv(p)) { t.fixed = w; t.fixedWord = true; return; }
    if (q) {
      const s0 = p.kind === "neg" || p.w === "ikke" ? i - 2 : i - 1, sb = T[s0], v0 = T[s0 - 1];
      const who = i === 2 && /^(hvem|§?who)$/.ltx(T[0].w) && (NBL_SRC !== "eng" || typeof ENL_WHO !== "undefined" && ENL_WHO);  // Hvem så Biret? = Gii oinnii Bireha?
      if (who || sb && v0 && fv(v0) && s0 <= 2 && (sb.pcase === "Nom" || sb.kind === "pron" || lauseNameId(sb.raw))) {
        const vb = who ? p : v0;
        if (verb(vb, NBL_OBJ_ILL)) put("Sg+Ill"); else if (verb(vb, /^(spørre|ask)$/)) put("Sg+Loc"); else if (verb(vb, NBL_OBJ_ACC)) put("Sg+Acc");
        if (t.nameCase) return;
      }
    }
    // Objekti: tekijä on jo ennen verbiä, tai verbi on infinitiivi tai käsky
    const v = p.kind === "neg" ? T[i - 2] : p, vi = T.indexOf(v), subj = vi > 0 && (T[vi - 1].pcase === "Nom" || T[vi - 1].kind === "pron" || lauseNameId(T[vi - 1].raw) || /^(å|vil|kan|må|skal|ville|kunne|skulle)$/.ltx(T[vi - 1].w) || nblNounSubj(T, vi, q));
    if (!subj && !(vi === 0 && !q && (v.an || []).some((a) => a.pos === "V" && a.cell === "Imp"))) return;
    if (verb(v, NBL_OBJ_ILL)) put("Sg+Ill"); else if (verb(v, /^(spørre|ask)$/)) put("Sg+Loc");
    else if (verb(v, NBL_OBJ_ACC)) put("Sg+Acc");
  });
}
// The boy helps Biret, Hunden bet Biret: lauseen alussa oleva ihminen tai eläin on tekijä, nimi objekti (B170-033). Norjan
// "Boka leste Biret" jää ennalleen: elottomasta sanasta ei tiedä, onko se tekijä vai objekti
// Nå er vi redde, Derfor er Biret ikke redd = ballat myös, kun tekijä on verbin jälkeen, ja monikossa (B170-273). redde barn ja å redde ennallaan
function nblRedd(toks, i) {
  if (NBL_SRC === "eng") return null;
  const k = toks.findIndex((x, n) => n > i && /^redde?$/.ltx(x.w || "")); if (k < 0 || k > i + 5) return null;
  const nx = toks[k + 1], v = toks.slice(i + 1, k);
  if (nx && !nx.punct && !/^(for|når|nå|og|men|fordi|hvis|i|av|her|ute|hjemme|om|alltid|da|ennå|fortsatt|lenger|også)$/.ltx(nx.w || "")) return null;
  return v.every((x) => !x.punct && x.w !== "å" && !x.prep && (x.kind === "neg" || x.kind === "pron" || x.kind === "poss" || x.article || lauseNameId(x.raw) || (x.an || []).some((a) => a.pos === "N"))) ? toks[k] : null;
}
function nblNounSubj(T, vi, q) {
  const s = T[vi - 1]; if (q || !s || vi > 4 || !(s.an || []).some((a) => a.pos === "N") || T.slice(0, vi - 1).some((x) => x.prep || (x.an || []).some((a) => a.pos === "V" && !(x.an || []).some((b) => b.pos === "A")) || x.pcase === "Nom")) return false;
  if (!(T[vi].an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)) && !/^(har|hadde|§?has|§?had|§?have)$/.ltx(T[vi - 1].w)) return false;
  const b = (s.an || []).find((a) => a.pos === "N").base, c = (NBL_SRC === "eng" ? enlCandidates(b, "N") : nblCandidates(b, "N"))[0]?.sme_lemma || "";
  return NBL_HUMAN.test(c) || NBL_ELAIN.test(c);
}
// Kysymys paikasta: I hvilket hus bor du / Which house do you live in = Guđe viesus don orut (guđe, ei makkár "millainen")
function nblWhich(text, eng) {
  const s = String(text || "");
  const m = eng ? /^(\s*)(?:in |at )?(?:which|what) (\p{Ll}+) ((?:do|does|did) .+? (?:live|stay|work|study))(?: in| at)?(\s*\?\s*)$/iu.lex(s)
    : /^(\s*)(?:i |på )?hvil(?:ken|ket) (\p{Ll}+) ((?:bor|bodde|jobber|jobbet|arbeider|arbeidet|studerer|går|gikk) .+?)(?: i| på)?(\s*\?\s*)$/iu.lex(s);
  if (!m || !(eng ? /^(?:\s*)(?:in|at) /i.ltx(s) || / (?:in|at)\s*\?\s*$/i.ltx(s) : /^(?:\s*)(?:i|på) /i.ltx(s) || / (?:i|på)\s*\?\s*$/i.ltx(s))) return text;
  if (/^(way|grade|time|language|måte|tid|språk|klasse|trinn|retning)$/i.ltx(m[2])) return text;
  const c = eng ? enlCandidates(m[2].toLowerCase(), "N")[0] : nblCandidates(m[2].toLowerCase(), "N")[0], f = c && nblForm(c.id, "Sg+Loc");
  if (f && eng) return { q: `Where ${m[3]}?`, w: `Guđe ${f}` };
  return f ? `${m[1]}xxsmeGuđe xxsme${f} ${m[3]}${m[4]}` : text;
}
// Valmiin saamen lauseen päiväykset: from 1 June to 5 July = geassemánu 1. beaivvi rájes suoidnemánu 5. beaivvi rádjái
// (oli "1. beaivvi rádjai suoidnemánu 5. beaivvi"); Odne lea juovlamánu 25. beaivi (predikatiivi)
function nblDates(r) {
  const D = "\\p{L}+mánu \\d{1,2}\\. beaivvi";
  return String(r || "").lrp(new RegExp(`(${D}) r[aá]djai (${D})(?! r[aá]j)`, "gu"), "$1 rájes $2 rádjái")
    .lrp(new RegExp(`(?<!\\p{L})r[aá]djai (${D})(?! r[aá]j)`, "gu"), "$1 rádjái")
    .lrp(/(?<!\p{L})((?:odne|ihttin|ikte|dál|dat) (?:lea|lei) \p{L}+mánu \d{1,2}\. )beaivvi(?=\s*(?:[.,;!?]|$))/giu, "$1beaivi");
}
// Saamen yhdyssana kahdesta substantiivista (guolli + fabrihkka = guollefabrihkka). Alkuosan muoto sanakirjan omista
// yhdyssanoista: perusmuoto, loppuvokaali i -> e / u -> o tai yksikön genetiivi, se jota sanakirja käyttää (25.12.).
const SME_CMP_STEM = new Map();
function smeCmpStem(c) {
  if (!SME_CMP_STEM.has(c.id)) SME_CMP_STEM.set(c.id, (() => {
    const l = c.sme_lemma, S = new Set([l]); if (/i$/.ltx(l)) S.add(l.slice(0, -1) + "e"); if (/u$/.ltx(l)) S.add(l.slice(0, -1) + "o");
    const g = nblForm(c.id, "Sg+Gen"); if (g) S.add(g);
    const n = [...S].filter((s) => /^\p{Ll}{2,}$/u.ltx(s)).map((s) => { let k = 0; try { k = all("SELECT COUNT(DISTINCT d.sme_lemma) AS n FROM dictionary d JOIN dictionary e ON e.sme_lemma = substr(d.sme_lemma, ?) AND e.pos = 'N' WHERE d.pos = 'N' AND d.sme_lemma > ? AND d.sme_lemma < ? AND length(d.sme_lemma) > ?", [s.length + 1, s, s + "\uffff", s.length + 2])[0].n; } catch (e) { /* vanha aineisto */ } return [s, k]; }).sort((a, b) => b[1] - a[1]);
    const sum = n.reduce((a, x) => a + x[1], 0);
    return { all: n.map((x) => x[0]), best: n[0] && n[0][1] >= 5 && n[0][1] >= .8 * sum ? n[0][0] : null };
  })());
  return SME_CMP_STEM.get(c.id);
}
// A, B = saamen ehdokkaat; sanakirjan yhdyssana ensin, muuten ensimmäinen pari, jos alkuosan muoto on varma
function smeCompound(A, B, far = 1) {  // far = montako sijaa ensimmäisistä vastineista saa poiketa
  const ok = (c) => c && c.id && c.pos === "N" && /^\p{Ll}{3,}$/u.ltx(c.sme_lemma);
  A = A.filter(ok).slice(0, 4); B = B.filter(ok).slice(0, 3);
  for (let s = 0; s <= Math.min(far, A.length + B.length - 2); s++) for (let i = 0; i <= s; i++) {
    const a = A[i], b = B[s - i]; if (!a || !b || a.sme_lemma === b.sme_lemma) continue;
    for (const st of smeCmpStem(a).all) { const r = all("SELECT id, sme_lemma, pos FROM dictionary WHERE sme_lemma = ? AND pos = 'N' LIMIT 1", [st + b.sme_lemma])[0]; if (r) return { c: nblForm(r.id, "Sg+Gen") ? r : b, mod: nblForm(r.id, "Sg+Gen") ? "" : st, known: true }; }
  }
  const st = A[0] && B[0] && A[0].sme_lemma !== B[0].sme_lemma && smeCmpStem(A[0]).best;
  return st ? { c: B[0], mod: st, known: false } : null;
}
function nblCompound(w) {
  for (let k = 3; k <= w.length - 3; k++) {
    const head = w.slice(k), an = nblForms(head).filter((a) => a.pos === "N");
    if (!an.length) continue;
    for (const pre of [w.slice(0, k), w.slice(0, k - 1)]) {
      if (pre === "for" || pre.length < 3 || (pre !== w.slice(0, k) && !/[se]$/.ltx(w.slice(0, k)))) continue;
      const ms = nblCandidates(pre, "N"), m = ms[0] || nblCompound(pre)?.mod;
      if (m) return { mod: typeof m === "string" ? m : m.sme_lemma, ms0: ms, ms: pre === w.slice(0, k) && /[se]$/.test(pre) && pre.length > 3 ? ((q) => [...q.slice(0, 1), ...ms.slice(0, 1)])(nblCandidates(pre.slice(0, -1), "N").filter((x) => !ms.some((y) => y.id === x.id))) : ms, an };
    }
  }
  return null;
}
// Sanavalinnat ihmisen kääntämistä lauseista (08.12.): sanakirjan esimerkit ja GiellaLT:n rinnakkaistekstit (valittu yhdellä
// ja tarkistettu toisella testijoukolla); vain sanavalintoja, ei lauseita. norjan sanamuoto -> saamen sana
const NBL_LEARNED = { __proto__: null, resten: "reasta", sete: "sadji", setet: "sadji", setene: "sadji", karakter: "árvosátni", karakteren: "árvosátni", karakterer: "árvosátni", karakterene: "árvosátni", lekse: "leaksu", leksa: "leaksu", lekser: "leaksu", leksene: "leaksu", "narvik": "Áhkánjárga", "slike": "dakkár", "venn": "ustit", "gjør": "dahkat", "gjorde": "dahkat", "jobb": "bargu", "jobben": "bargu", "penger": "ruđat", "flere": "eanet", "retning": "guvlui", "siste": "maŋimuš", "høyt": "allat", "noen": "muhtun", "kjenner": "dovdat", "slikt": "dakkár", "varmt": "báhkas", "snakke": "hállat", "kaffe": "gáfet", "altfor": "menddo", "begynnelsen": "álggos", "drar": "vuolgit", "bruk": "geavaheapmi", "bodd": "ássat", "par": "moadde", "gjøre": "dahkat", "mellom": "gaskkas", "andre": "eará", "hele": "ollis", "veien": "geaidnu", "lite": "unnán", "dermed": "dasto", "dra": "vuolgit", "bra": "buorre", "skinner": "báitit", "flyttet": "fárret", "virkelig": "duođai", "samtidig": "seammás", "sofaen": "suffá", "jorda": "eatnan", "full": "dievva", "informasjon": "dieđuidjuohkin", "tørker": "goikat", "tirsdag": "disdat", "kommunen": "suohkan", "små": "smávis", "lov": "láhka", "mannen": "dievdu", "beste": "buoremusat", "reiste": "čuoččáldahttit", "best": "buoremusat", "ganske": "oalle", "spille": "speallat", "selvfølgelig": "dieđusge", "fullt": "dievva", "gidder": "gillet", "lage": "ráhkadit", "snakker": "sámástit", "tørket": "goikat", "stille": "jaskat", "snudde": "jorggihit", "land": "riika", "lei": "dolkat", "vegen": "geaidnu", "kort": "oanehaš", "fører": "dagahit", "finsk": "suomagielat", "finner": "gávdnat", "måte": "vuohki", "morgenen": "iđit", "gammel": "boaris", "øya": "suolu", "kampanjer": "kampánja", "kampanjene": "kampánja", "fugler": "loddi", "dyp": "čieŋal", "dypt": "čieŋal", "dype": "čieŋal", "stolt": "čeavlái", "stolte": "čeavlái", "lav": "vuollegaš", "lavt": "vuollegaš", "lave": "vuollegaš", "stund": "oanebodda", "ferdig": "geargat", "begge": "goappašat", "gjort": "dahkat", "råd": "ráđđi", "sider": "siidu", "tilbake": "ruovttoluotta", "kvinner": "nissonolmmoš", "tidlig": "árrat", "vennen": "ustit", "ferdige": "geargat", "mandag": "vuossárga", "venner": "ustit", "tider": "áigi", "sier": "dadjat", "utvikling": "ovddideapmi", "ønsker": "háliidus", "kommune": "suohkan", "kunnskap": "máhttu", "samer": "sápmelaš", "folk": "álbmot", "særlig": "erenoamážit", "utdanning": "oahppu", "samme": "seamma", "januar": "ođđajagimánnu", "arkiv": "arkiiva", "sørsamisk": "lullisámegiella", "nordsamisk": "davvisámegiella", "mål": "mihttomearri", "deltar": "oassálastit", "konsultasjoner": "konsultašuvdna", "vold": "veahkaválddálašvuohta", "søknad": "doarjjaohcan", "målet": "mihttomearri", "oppgaver": "bargobihttá", "høyere": "allat", "bedre": "buoridit", "side": "bealde", "styrke": "givrodat", "består": "seailut", "tale": "sáhkavuorru", "gjøres": "dahkat", "tilgjengelig": "olámuttos", "følge": "čuovvut", "skaper": "bohciidahttit", "rolle": "rolla", "næringsliv": "ealáhuseallin", "ordningen": "ortnet", "saksbehandling": "áššemeannudeapmi", "regionale": "regionála", "gjeldende": "gustovaš", "fiskeri": "guolástus", "levende": "ealli", "senere": "maŋŋit", "deler": "juogadit", "valgmanntallet": "jienastuslohku", "sterke": "gievra", "voksne": "rávisolmmoš", "omfatter": "siskkildit", "glad": "ilolaš", "hensyn": "vuhtiiváldit", "landet": "riika", "åpningen": "rahpan", "areal": "areála", "sørsamiske": "lullisámegiella", "menn": "almmáiolmmoš", "dialog": "gulahallan", "næringsutvikling": "ealáhusovddideapmi", "taler": "sárdnidit", "overordnede": "bajimuš", "positivt": "buorremielalaš", "praksis": "geavat", "kompetanse": "gelbbolašvuohta", "deltakere": "oassálasti", "heller": "leaikut", "overordnet": "bajimuš", "handler": "gávppašit", "bevilgningen": "juolludus", "næringslivet": "ealáhuseallin", "enige": "soahpat", "skriftlig": "čálalaččat", "utmark": "meahccegeavaheapmi", "myndighet": "váldi", "prosess": "proseassa", "status": "stáhtus", "mangfold": "máŋggabealatvuohta", "talen": "sárdni", "kunnskapen": "máhttu", "fisket": "guolástus", "lære": "oahppat", "sikrer": "dáhkidit", "organisering": "organiseren", "medier": "dieđihangaskaoapmi", "evne": "attáldat", "kommende": "boahttevaš", "flest": "eanet", "produksjon": "buvttadeapmi", "utkast": "álgoevttohus", "grunner": "sivva", "risiko": "riska", "klar": "gárvvis", "solidaritet": "solidaritehta", "adgang": "beassanlohpi", "uttaler": "cealkit", "stolthet": "čeavláivuohta", "engasjement": "áŋgiruššan", "nett": "neahtta", "snarest": "johtil", "matdepartementet": "biebmodepartemeanta", "oppmerksomhet": "fuomášupmi", "driver": "doaimmahit", "tilgang": "fidnen", "fremtidig": "boahtteáigásaš", "design": "design", "ivaretas": "vuhtiiváldit", "synes": "oidnot", "vei": "luodda", "reinbeiteområder": "boazoguohtonguovlu", "organer": "orgána", "bekrefter": "duođaštit", "fakta": "duohtadieđut", "institusjonsutvikling": "ásahusovddideapmi", "lenger": "dalvat", "synlig": "oinnolaš", "høy": "allat", "prosessen": "proseassa", "regionalt": "regionálalaš", "kvalitet": "kvalitehta", "reindriftsnæringen": "boazodoalloealáhus", "oppgave": "bargobihttá", "regional": "regiovnnalaš", "kvaliteten": "kvalitehta", "likeverdig": "dásseárvosaš", "føres": "doalvut", "grunnen": "sivva", "fullstendig": "dievas", "tillegg": "lasáhus", "måten": "láhki", "forsiktig": "várrogas", "nettopp": "aiddo", "trolig": "jáhkkimis", "forstår": "ipmirdit", "skriker": "riehčut", "interesser": "beroštus", "redskap": "gaskaoapmi", "innovasjon": "innovašuvdna", "rettslige": "rievttalaš", "fiskeriene": "guolástus", "holdninger": "miellaguoddu", "energi": "energiija", "visuell": "visuála", "utstyr": "bierggas", "kampanje": "kampánja", "folket": "álbmot", "vilje": "dáhttu", "dokumenter": "dokumeanta", "markerer": "čalmmustahttit", "fritt": "friija", "ordninger": "ortnet", "ledelse": "jođihangoddi", "kompetansen": "gelbbolašvuohta", "prosesser": "proseassa", "kommunens": "suohkan", "mandat": "mandáhta", "praktisk": "geavatlaš", "få": "oažžut", "samene": "sápmelaš", "kommuner": "suohkan", "generasjoner": "sohkabuolva", "organ": "orgána", "bibliotek": "girjerádju", "berørte": "guoskkahallat", "avdelingsdirektør": "ossodatdirektevra", "startet": "álggahit", "aktivitet": "aktivitehta", "likeverdige": "ovttaárvosaš", "sikres": "sihkkarastit", "innstilling": "árvalusevttohus", "seksjon": "juogus", "landene": "riika", "ansvarlig": "vásttolaš", "tradisjonskunnskap": "árbevierromáhttu", "mest": "eatnat", "positiv": "positiivvalaš", "lettere": "álkit", "starte": "álggahit", "kampen": "rahčamuš", "enhver": "juohkehaš", "glade": "ilolaš", "utvikles": "ovdánahttit", "åpning": "rahpan", "skoltesamisk": "nuortalašgiella", "seksjonen": "juogus", "rutiner": "rutiidna", "produksjonen": "buvttadeapmi", "ordning": "ortnet", "familier": "bearaš", "medfører": "mielddisbuktit", "dekker": "gokčat", "fordeling": "juogadeapmi", "registrering": "sisačáliheapmi", "media": "dieđihangaskaoapmi", "alvor": "duođalašvuohta", "gleder": "illudit", "økes": "lasihit", "undersøkelser": "iskkadeapmi", "tilstrekkelig": "doarvái", "oppstart": "álggaheapmi", "distriktene": "doaresbealli", "trygge": "oadjebas", "ordningene": "ortnet", "generasjon": "buolva", "fordel": "ovdamunni", "engasjementet": "áŋgiruššan", "ses": "geahččat", "vise": "čájehit", "regelverket": "njuolggadusmearrádus", "fysisk": "fysalaččat", "selskapet": "fitnodat", "kommentarer": "kommentára", "kraftig": "veagalaš", "fysiske": "fysihkalaš", "negative": "negatiiva", "kjente": "dovdat", "fellesskapet": "searvevuohta", "høye": "allat", "landets": "riika", "arealer": "areála", "familiens": "bearaš", "tilsvarende": "vástideaddji", "veiledning": "bagadallan", "kunnskaper": "máhttu", "kulturtiltak": "kulturdoaibmabidju", "styret": "stivra", "omsorg": "fuolahus", "valgmanntall": "válgajienastuslohku", "østsamisk": "nuortasámegiella", "språktiltak": "gielladoaibmabidju", "slutten": "loahpas", "medvirkning": "mielváikkuheapmi", "næringsutøvelse": "ealáhusdoaimmaheapmi", "tildeles": "juohkit", "svenske": "ruoŧa", "jordbruk": "eanandoallu", "muntlig": "njálmmálaččat", "språkkurs": "giellakursa", "attraktive": "geasuheaddji", "utover": "lassin", "selvsagt": "dieđusge", "produkter": "buvtta", "innsigelse": "vuosttaldeapmi", "oppbygging": "huksejupmi", "kampanjen": "kampánja", "ekstra": "liigi", "parter": "áššeoasálaš", "læreplanverket": "oahppoplánabuvttus", "kvalifikasjoner": "gelbbolašvuohta", "fylkeskommunene": "fylkkasuohkan", "miljødepartementet": "birasdepartemeanta", "undersøkelse": "guorahallan", "region": "regiovdna", "dagsorden": "áššelistu", "ilo-konvensjon": "ILO-soahpamuš", "tydelig": "čielgasit", "aktivt": "árjjalaš", "tilknytning": "čatnaseapmi", "deltok": "oassálastit", "mandatet": "mandáhta", "forholdet": "gaskavuohta", "pasienter": "pasieanta", "videreføres": "fievrridit", "veksten": "lassáneapmi", "vedlikehold": "bajásdoallan", "færre": "unnit", "beskriver": "válddahit", "kamp": "rahčamuš", "fordeler": "ovdamunni", "samfunnsfag": "servodatfága", "kulturkompetanse": "kulturgelbbolašvuohta", "dokument": "dokumeanta", "skinte": "báitit", "skinne": "báitit", "verdiskaping": "árvoráhkadeapmi", "bevaring": "suodjaleapmi", "studien": "dutkkus", "kvener": "kvena", "grundig": "vuđolaččat", "opptak": "bádden", "styring": "stivren", "ansvarlige": "vásttolaš", "strid": "vuostálat", "valglister": "válgalista", "fullmakt": "fápmudus", "familie": "bearaš", "religion": "osku", "rapporterer": "raporteret", "foredrag": "logaldallan", "reduksjon": "geahpideapmi", "ombygging": "ođasmahttindoaibma", "rådgivning": "rávven", "initiativ": "álgga", "forrige": "mannan", "trondheim": "Troanddin", "undersøkelsen": "guorahallan", "sikre": "sihkkarastit", "oversetting": "jorgalanbargu", "bevilgningene": "juolludus", "mangel": "váilevašvuohta", "praktiske": "geavatlaš", "omsetning": "gálvojohtu", "øke": "lasihit", "problemstillinger": "áššečuolbma", "omfang": "viidodat", "oppmerksomheten": "fuomášupmi", "kommunenes": "suohkan", "konsultasjonene": "konsultašuvdna", "anbefaler": "ávžžuhit", "indre": "siskkit", "mediene": "dieđihangaskaoapmi", "oppgavene": "bargobihttá", "påpeker": "čujuhit", "domstolene": "duopmostuollu", "saksbehandlingen": "áššemeannudeapmi", "situasjoner": "dilálašvuohta", "negativ": "negatiivvalaš", "rettslig": "rievttálaš", "friluftsliv": "olgoáibmoeallin", "synliggjør": "oainnusmahttit", "samlinger": "čoagganeapmi", "profil": "profiila", "hensikten": "ulbmil", "trygg": "oadjebas", "komitéen": "lávdegoddi", "initiativet": "álgga", "revidert": "revideret", "ledelsen": "jođihangoddi", "fordelingen": "juohkin", "arbeidskraft": "bargofápmu", "informasjonen": "dieđuidjuohkin", "vennene": "ustit", "veiene": "geaidnu", "vegene": "geaidnu", "veier": "geaidnu", "veger": "geaidnu", "prosessene": "proseassa", "mandater": "mandáhta", "mandatene": "mandáhta", "engasjementene": "áŋgiruššan", "engasjementer": "áŋgiruššan", "fellesskapene": "searvevuohta", "grunnene": "sivva", "hensiktene": "ulbmil", "hensikter": "ulbmil", "initiativene": "álgga", "initiativer": "álgga", "kompetansene": "gelbbolašvuohta", "kompetanser": "gelbbolašvuohta", "ledelsene": "jođihangoddi", "ledelser": "jođihangoddi", "oppmerksomhetene": "fuomášupmi", "produksjoner": "buvttadeapmi", "produksjonene": "buvttadeapmi", "regelverkene": "njuolggadusmearrádus", "saksbehandlingene": "áššemeannudeapmi", "seksjoner": "juogus", "seksjonene": "juogus", "selskapene": "fitnodat", "selskaper": "fitnodat", "åpninger": "rahpan", "åpningene": "rahpan", "fiskerier": "guolástus" };
// Sanavalinta naapurisanan mukaan (sama menetelmä): "sana|<edellinen" tai "sana|>seuraava" -> saamen sana
// Preposition sija saamen substantiivin mukaan (sama menetelmä): "på|beavdi" -> "Gen alde", "i|gávpot" -> "Loc"
let NBL_PREP_NOUN = { __proto__: null,"på|sámegiella": "Ill", "på|davvisámegiella": "Ill", "på|dárogiella": "Ill", "på|suomagiella": "Ill", "på|eaŋgalsgiella": "Ill", "i|doarjja": "Ess"};
let NBL_CTX = { __proto__: null, "merker|>kalvene": "merket", "merker|>kalver": "merket", "merker|>kalven": "merket", "vekslet|>kroner": "lonuhit", "vekslet|>dollar": "lonuhit", "vekslet|>euro": "lonuhit", "vekslet|>valuta": "lonuhit", "vekslet|>pengene": "lonuhit", "vekslet|>penger": "lonuhit", "veksler|>kroner": "lonuhit", "veksler|>dollar": "lonuhit", "veksler|>euro": "lonuhit", "veksler|>valuta": "lonuhit", "veksler|>pengene": "lonuhit", "veksler|>penger": "lonuhit", "veksle|>kroner": "lonuhit", "veksle|>dollar": "lonuhit", "veksle|>euro": "lonuhit", "veksle|>valuta": "lonuhit", "veksle|>pengene": "lonuhit", "veksle|>penger": "lonuhit", "merker|>reinkalvene": "merket", "merker|>reinen": "merket", "merker|>reinene": "merket", "merker|>dyrene": "merket", "merker|>sauene": "merket", "merker|>lammene": "merket", "merker|>lam": "merket", "merket|>kalvene": "merket", "merket|>kalver": "merket", "merket|>kalven": "merket", "merket|>reinkalvene": "merket", "merket|>reinen": "merket", "merket|>reinene": "merket", "merket|>dyrene": "merket", "merket|>sauene": "merket", "merket|>lammene": "merket", "merket|>lam": "merket", "merka|>kalvene": "merket", "merka|>kalver": "merket", "merka|>kalven": "merket", "merka|>reinkalvene": "merket", "merka|>reinen": "merket", "merka|>reinene": "merket", "merka|>dyrene": "merket", "merka|>sauene": "merket", "merka|>lammene": "merket", "merka|>lam": "merket", "merkte|>kalvene": "merket", "merkte|>kalver": "merket", "merkte|>kalven": "merket", "merkte|>reinkalvene": "merket", "merkte|>reinen": "merket", "merkte|>reinene": "merket", "merkte|>dyrene": "merket", "merkte|>sauene": "merket", "merkte|>lammene": "merket", "merkte|>lam": "merket", "merke|>kalvene": "merket", "merke|>kalver": "merket", "merke|>kalven": "merket", "merke|>reinkalvene": "merket", "merke|>reinen": "merket", "merke|>reinene": "merket", "merke|>dyrene": "merket", "merke|>sauene": "merket", "merke|>lammene": "merket", "merke|>lam": "merket", "tørke|>klær": "goikadit", "tørke|>klærne": "goikadit", "tørke|>klesvasken": "goikadit", "tørke|>fisk": "goikadit", "tørke|>fisken": "goikadit", "tørke|>kjøtt": "goikadit", "tørke|>kjøttet": "goikadit", "tørke|>høy": "goikadit", "tørke|>høyet": "goikadit", "tørker|>klær": "goikadit", "tørker|>klærne": "goikadit", "tørker|>klesvasken": "goikadit", "tørker|>fisk": "goikadit", "tørker|>fisken": "goikadit", "tørker|>kjøtt": "goikadit", "tørker|>kjøttet": "goikadit", "tørker|>høy": "goikadit", "tørker|>høyet": "goikadit", "tørket|>klær": "goikadit", "tørket|>klærne": "goikadit", "tørket|>klesvasken": "goikadit", "tørket|>fisk": "goikadit", "tørket|>fisken": "goikadit", "tørket|>kjøtt": "goikadit", "tørket|>kjøttet": "goikadit", "tørket|>høy": "goikadit", "tørket|>høyet": "goikadit", "handle|>i": "gávppašit", "handlet|>i": "gávppašit", "handle|>på": "gávppašit", "handlet|>på": "gávppašit","blir|>hjemme": "báhcit", "bli|>hjemme": "báhcit", "ble|>hjemme": "báhcit", "tid|<har": "dilli", "tid|<ikke": "dilli", "tid|<hadde": "dilli", "tid|<du": "dilli", "rett|>ved": "njuolga", "rett|>i": "njuolga", "rett|>på": "njuolga", "rett|>inn": "njuolga", "rett|>ut": "njuolga", "rett|>fram": "njuolga", "rett|>frem": "njuolga", "rett|>bak": "njuolga", "folk|<mange": "olmmoš", "folk|<alle": "olmmoš", "folk|<noen": "olmmoš", "ferdig|<er": "gárvvis", "ferdig|<var": "gárvvis", "ferdig|<du": "gárvvis", "ferdig|<dere": "gárvvis", "ferdig|<han": "gárvvis", "ferdig|<hun": "gárvvis", "ferdige|<er": "gárvvis", "reiste|>du": "mannat", "reiste|>jeg": "mannat", "reiste|>vi": "mannat", "reiste|>han": "mannat", "reiste|>hun": "mannat", "reiste|>de": "mannat", "best|<liker": "eanemusat", "best|<du": "eanemusat", "vannet|<ved": "jávri", "vannet|<på": "jávri", "vannet|<over": "jávri", "vannet|<langs": "jávri", "rett|>til": "vuoigatvuohta", "rett|>på": "vuoigatvuohta", "rett|<har": "riekta", "rett|<ha": "riekta", "rett|<hadde": "riekta", "reiste|>fra": "mannat", "reiste|>til": "mannat", "reiste|>hjem": "mannat", "reiste|>tilbake": "mannat", "reiste|>": "mannat", "reiste|>i": "mannat", "medlem|>i": "miellahttu", "bidra|>med": "dagahit", "grunn|<til": "vuođđu", "marine|>næringer": "mariidna", "vold|>i": "veahkaváldi", "svensk|<på": "ruoŧa", "omhandler|<som": "sáhka", "grunn|>for": "vuođđu", "særlig|<er": "erenoamáš", "land|>og": "eana", "kulturtiltak|>": "kulturdoaibmabidju", "møter|>": "čoahkkinastit", "sikrer|<som": "sihkkarastit", "vare|>på": "áimmahuššat", "foreslår|>regjeringen": "árvalit", "ønsker|<jeg": "sávvat", "synes|>det": "orrut", "synes|>å": "orrut", "syntes|>det": "orrut", "syntes|>å": "orrut"};
// Käyttäjän valitsema saamen sana norjan sanalle (sanan siru, renderLauseNb): { norjan sana: sanan id }
let NBL_CHOICE = { __proto__: null };
const nblOwn = (t, pk) => { const c = NBL_CHOICE[t.w] && (t.cands || []).find((x) => x.id === NBL_CHOICE[t.w]); if (c && pk && pk.c && pk.c.id !== c.id) t.nat = pk.c; return c && pk ? { ...pk, c } : pk; };
const nblOwnPick = (t, pk) => !!pk.c && NBL_CHOICE[t.w] === pk.c.id;  // käyttäjän valinta voittaa verbin vakiovastineen (sier = lohkat)
function nblPick(t, want) {  // osista kootun yhdyssanan alkuosa talteen sirua varten
  const r = nblPick1(t, want); t.chosenMod = r?.mod || ""; return r;
}
function nblPick1(t, want) {
  if (t.cmp) { const a = (t.an || []).find((x) => x.pos === "N"); if (a) { t.cands = [t.cmp.c]; t.chosen = t.cmp.c; return t.cmp.mod ? { a, c: t.cmp.c, mod: t.cmp.mod } : { a, c: t.cmp.c }; } }
  if (t.smeId) { const c = { id: t.smeId, sme_lemma: t.supN ? t.an[0].base : t.raw, pos: "N" }; t.cands = [t.supN || c]; t.chosen = c; return { a: t.an[0], c }; }
  const r = nblPickRaw(t, want);
  if (!r) return r;
  const cands = r.mod || r.cmp ? [r.c] : nblCandidates(r.a.base, r.a.pos);  // yhdyssanan valikkoon koko sana, ei loppuosan vastineita (B170-026)
  const cx = NBL_CTX[`${t.w}|>${t.nextW || ""}`] || NBL_CTX[`${t.w}|<${t.prevW || ""}`];
  const eng = NBL_SRC === "eng";
  const ep = eng && typeof ENL_PREF !== "undefined" && ((typeof ENL_CTX !== "undefined" && ENL_CTX[`${String(r.a.base || "")}|>${t.nextW || ""}`]) || ENL_PREF[String(r.a.base || "").lrp(/^nb:/, "")]);
  const pl = r.a.pos === "V" && /^(?:nb:)?(spille|play)$/.lex(String(r.a.base || "")), plw = pl && NBL_VERB_PREF[pl[1]];
  const ch = (NBL_CHOICE[t.w] && cands.find((c) => c.id === NBL_CHOICE[t.w])) || (plw && cands.find((c) => c.sme_lemma === plw)) || (ep && cands.find((c) => c.sme_lemma === ep && (!r.a.pos || c.pos === r.a.pos))) || (!eng && cx && cands.find((c) => c.sme_lemma === cx)) || ((!eng || !String(t.w).startsWith("§")) && NBL_LEARNED[t.w] && cands.find((c) => c.sme_lemma === NBL_LEARNED[t.w]));
  t.cands = cands; t.chosen = ch || r.c;
  return ch ? { ...r, c: ch } : r;
}
function nblPickRaw(t, want) {
  const an = (t.an || []).filter((a) => !want || a.pos === want);
  for (const a of an.length ? an : t.an || []) {
    const c = nblCandidates(a.base, a.pos)[0];
    if (c) return { a, c };
  }
  const c = nblCandidates(t.w, want)[0];
  if (c) return { a: { base: t.w, cell: "", pos: c.pos }, c };
  if (t.w.length >= 7 && (!want || want === "N")) {
    const cp = nblCompound(t.w);
    if (cp) for (const a of cp.an) { const hs = nblCandidates(a.base, "N"), h = hs[0]; if (h) { const top = cp.ms0.slice(0, 1), alt = cp.ms !== cp.ms0 && cp.ms.length > 1 && smeCompound(cp.ms.slice(0, 1), hs), s = alt?.known ? alt : top.length ? smeCompound(top, hs.slice(0, 1), 0) : null; return s ? { a, c: s.c, cmp: true, ...(s.mod ? { mod: s.mod } : {}) } : { a, c: h, mod: cp.mod }; } }
  }
  return null;
}

// Kielto ei saa kadota (yötyö 25.12.: 28/364 kielteistä virkettä muuttui myönteiseksi): jos lauseen ikke ei päätynyt
// mihinkään, kielletään lähin taipunut verbi, ja verbittömässä lauseessa kielto tulee omalle paikalleen (men ikke om sommeren)
const NBL_NEG_OUT = /^(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai|ale|allet|iige|eaige|inge|itge)(go|ge)?( |$)/i;
function nblKeepNeg(toks, out) {
  const ng = toks.find((t) => t.kind === "neg" && !t.fixed && !t.skip);
  if (!ng || out.some((o) => o.text && (NBL_NEG_OUT.test(o.text) || /( |^)(haga|ii|eai)( |$)/.ltx(o.text)))) return;
  const at = Math.min(ng.outAt ?? out.length, out.length);
  const read = (o) => { if (!o?.text || o.noun || o.role === "subj" || / |^\[/.ltx(o.text)) return null;
    try { return all("SELECT d.id, d.sme_lemma AS lemma, t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ? AND d.pos = 'V' AND (t.tag LIKE 'Ind+Pr%' OR t.tag LIKE 'Cond+Prs%') AND t.tag NOT LIKE '%ConNeg'", [o.text.toLowerCase()])[0] || null; } catch (e) { return null; } };
  const order = [...out.keys()].sort((a, b) => (a < at ? at - a : 100 + a - at) - (b < at ? at - b : 100 + b - at));
  for (const k of order) {
    if (!toks.some((t) => (t.an || []).some((a) => a.pos === "V") || /^(be|have|modal)$/.ltx(t.kind || ""))) break;  // verbitön lause: ikke om sommeren
    const v = read(out[k]); let p = v && /(Sg|Du|Pl)[123]$/.lex(v.tag)?.[0]; if (!p || !NBL_NEG[p]) continue;
    let prt = /^Ind\+Prt/.ltx(v.tag);
    // perusmuodon näköinen (viššat = Pl1 tai Inf): persoona ja aika norjan lauseesta (Han giddet ikke = Son ii viššan)
    if (NBL_NEG[toks.__person] && toks.__person !== p && p === "Pl1") { p = toks.__person; prt = toks.some((t) => (t.an || []).some((a) => a.pos === "V" && a.cell === "Prt")); }
    const f = v.lemma === "leat" ? (prt ? "lean" : "leat") : nblForm(v.id, /^Cond/.ltx(v.tag) ? "Cond+Prs+ConNeg" : prt ? "PrfPrc" : "Ind+Prs+ConNeg");
    if (!f) continue;
    out.splice(k, 1, { text: NBL_NEG[p] }, { ...out[k], text: f }); return;
  }
  const n = out[at]; out.splice(at, 0, { text: n?.noun && n.num === "Pl" && !n.post ? "eai" : "ii" });
}
// folk = olbmot (ihmiset), verbi monikossa (Folk snakker samisk = Olbmot hállet, ei "hállá"; B170-081); samiske folk, et folk = álbmot
const NBL_FOLK_ADJ = /^(unge|gamle|eldre|snille|syke|friske|fattige|rike|voksne|fremmede|rare|kloke|dumme|hyggelige|travle|trøtte)$/;
function nblFolk(words, n) {
  if (words[n].w !== "folk") return false;
  const prev = words[n - 1];
  if (!prev || NBL_FOLK_ADJ.test(prev.w) && !(words[n - 2] && (words[n - 2].article || words[n - 2].kind === "dem" || words[n - 2].kind === "poss"))) return true;
  return !((prev.an || []).some((a) => a.pos === "A") || /^(samiske|samisk|norske|et|ett|eget|vårt|hvert|alle|forskjellige|ulike|andre)$/.ltx(prev.w) || prev.kind === "poss" || prev.kind === "dem" || prev.kind === "num" || prev.article);
}
function lauseNbSentence(toks, inherit = null) {
  const words = toks.filter((t) => !t.punct);
  // Adjektiivi substantiivin edellä, ei samannäköinen verbi (Jeg kjøpte tørre klær, I bought dry clothes; B170-134). Verbi jää apuverbin ja å:n jälkeen
  words.forEach((x, n) => {
    const nx = words[n + 1], pv = words[n - 1]; if (!nx || !(x.an || []).some((a) => a.pos === "V" || a.pos === "N") || !(nx.an || []).some((a) => a.pos === "N") || !/clothes$/.ltx(nx.w) && (nx.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)) || nx.article) return;
    const ad = x.an.filter((a) => a.pos === "A" && !/^Sup|^Comp/.ltx(a.cell || "")); if (!ad.length || x.fixed || x.kind) return;
    // has left the station, telling the truth, har visst sannheten: määräisen substantiivin edessä verbi, ei adjektiivi
    if (NBL_SRC === "eng" ? /^§\+/.ltx(nx.w) : pv && pv.kind === "have" && x.an.some((a) => a.cell === "PrfPrc") && nx.an.every((a) => a.pos !== "N" || /Def/.ltx(a.cell || "") && !/Indef/.ltx(a.cell || ""))) return;
    const fin = (y) => y.kind === "be" || y.kind === "have" || (y.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)) && (!(y.an || []).some((a) => a.pos === "N") || words[words.indexOf(y) - 1]?.kind === "pron");  // I saw tired men
    if (!pv || pv.w === "å" || pv.kind === "modal" || pv.kind === "neg" || words.slice(0, n).some((y) => y.kind === "modal")) return;
    if (fin(pv) || pv.kind === "num" || pv.article || pv.kind === "dem" || pv.kind === "poss" || pv.prep) x.an = x.an.filter((a) => a.pos === "A" || a.pos !== "V" && !(NBL_SRC !== "eng" && a.pos === "N" && /e$/.ltx(x.w) && ad.some((d) => d.base !== x.w)));
  });
  if (NBL_SRC === "eng") for (const x of words) if (/^§?\+?clothes$/.ltx(x.w)) x.forcePl = true;
  // Ilman artikkelia yksikkö ja monikko ovat samannäköiset: om barn, med barn, liker dyr, bøker og barn = monikko (B170-149)
  if (NBL_SRC !== "eng") words.forEach((x, n) => {
    const w1 = words[n - 1]?.w || "", w2 = words[n - 2], many = /^(barn|barnebarn)$/.ltx(x.w || ""), an = /^(dyr|husdyr|rovdyr|reinsdyr|ord|hus|fjell|spørsmål)$/.ltx(x.w || "");
    // Artikkeliton subjekti on aina monikko (Barn leker, at barn leker, Dyr spiser gress); yksikössä olisi artikkeli tai -et
    const fin = (y) => y && !y.punct && (y.kind === "modal" || y.kind === "have" || (y.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)));
    if (!x.fixed && (many || an || /^(egg|sko|ting|lam)$/.ltx(x.w || "")) && (!n || /^(at|når|fordi|hvis|dersom|mens|siden|men)$/.ltx(w1)) && fin(words[n + 1])) {
      x.forcePl = true; if ((x.an || []).some((a) => a.pos === "N")) x.an = x.an.filter((a) => a.pos === "N");  // Lam beiter: karitsat, ei lame
      return;
    }
    // Kysymys: Leker barn ute? = Stohketgo mánát olgun (subjekti kuten Leker barna ute?)
    if (/^(barn|barnebarn|dyr|husdyr|rovdyr|reinsdyr)$/.ltx(x.w || "") && !x.fixed && n === 1 && fin(words[0]) && !/^(har|hadde|få|får|fikk)$/.ltx(words[0].w) && toks.some((y) => y.punct && y.punct.includes("?"))) {
      const a = (x.an || []).find((y) => y.pos === "N"); if (a) { x.an = [{ ...a, cell: "Pl+Def" }]; x.forcePl = true; return; }
    }
    if (x.w === "dyr" && /^(blir|ble|bli|så|altfor|veldig|svært|ganske|virker)$/.ltx(w1) && (x.an || []).some((a) => a.pos === "A")) { x.an = x.an.filter((a) => a.pos === "A"); return; }  // Bilen blir dyr = divrras
    if (many && !x.fixed && n && fin(words[n - 1]) && words[n - 1].kind !== "be" && !/^(er|var|blir|ble|får|fikk|venter|ventet|adopterer|adopterte)$/.ltx(w1)
      || /^(dyr|husdyr|rovdyr|reinsdyr)$/.ltx(x.w || "") && /^(ser|liker|elsker|hater|spiser|jakter|har|hadde|sover|sov|lever|bor|finnes|beiter)$/.ltx(w1)) { x.forcePl = true; return; }
    if (!many && !an || x.fixed) return;
    if (/^(om|mellom|blant)$/.ltx(w1) || many && /^(for|med|av|til|fra|hos|på|uten|mot|liker|elsker|hater|lærer|underviser|hjelper)$/.ltx(w1) && !/^gravid$/.ltx(w2?.w || "")
      || w1 === "og" && w2 && ((w2.an || []).some((a) => a.pos === "N") && nblPlural(w2) || w2.forcePl) || !n && (words[1]?.w === "og" && (many || nblPlural(words[2] || {})) || many && words[1]?.smeId && words[1].forcePl)
      || !n && words[1]?.kind === "be" && /[^t]e$/.ltx(words[2]?.w || "") && !words[3] && (words[2].an || []).some((a) => a.pos === "A")) x.forcePl = true;
  });
  words.forEach((x, n) => { if (nblFolk(words, n)) x.forcePl = true;
    if (x.w === "barn" && n > 1 && /^(har|hadde|så|ser|møtte|kjenner)$/.ltx(words[n - 2].w) && /e$/.ltx(words[n - 1].w) && (words[n - 1].an || []).some((a) => a.pos === "A")) x.forcePl = true;  // Jeg har syke barn
    // Her bor det barn, Ute leker barn, Jeg har barn: pelkkä barn verbin perässä on monikko (var barn = mánná)
    else if (x.w === "barn" && n > 0 && /^(bor|bodde|leker|lekte|har|hadde|sitter|satt|kommer|kom|gråter|gråt|er det|finnes)$/.ltx(words[n - 1].w)) x.forcePl = true; });
  const question = toks.some((t) => t.punct && t.punct.includes("?"));
  // Subjektin persoona: ensimmäinen subjektipronomini, muuten substantiivi (yksikkö 3 / monikko 3)
  // Infinitiivimerkin jälkeinen verbi ei ole finiittiverbi (englanti: Remember to read the books = Muitte lohkat girjjiid;
  // read on myös preesens, ja objekti luettiin subjektiksi "girjjit"; käyttäjä 10.12.)
  // Alun substantiivi, joka on myös verbin muoto (arbeidet, jobben), ei ole finiittiverbi, kun heti perässä on sellainen (Arbeidet krever store endringer)
  const alkuS = NBL_SRC !== "eng" && !question && !words[0]?.kind && (words[0]?.an || []).some((a) => a.pos === "N") && words[1] && (words[1].kind === "be" || words[1].kind === "modal" || (words[1].an || []).length && words[1].an.every((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)));
  const fin1 = words.findIndex((x, n) => !(n === 0 && alkuS) && !(n > 0 && words[n - 1].w === "å") && (x.kind === "be" || x.kind === "have" || x.kind === "modal" || (x.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell))));
  let subj = words.find((t, n) => t.kind === "pron" && t.pcase === "Nom" && !(t.allPron && fin1 >= 0 && n > fin1));
  let person = subj ? subj.person : null;
  // Snakker vi to? = Hállego moai?: lauseen lopussa "vi to" on yksi sana, joten persoona luetaan sen saamen sanasta
  if (!person) { const d = words.find((x) => /^(moai|doai|soai)$/.ltx(x.fixed || "")); if (d) person = { __proto__: null, moai: "Du1", doai: "Du2", soai: "Du3" }[d.fixed]; }
  // Kaksi nimeä subjektina (Máret og Jovnna spiste = Máret ja Jovnna boradeigga): duaali
  if (!person && (fin1 === 3 || fin1 === 4 && !(words[3].an || []).some((a) => a.pos === "N") && !words[3].prep && words[3].w !== "og" && words[3].kind !== "neg") && /^\p{Lu}/u.ltx(words[0].raw || "") && words[1].w === "og" && /^\p{Lu}/u.ltx(words[2].raw || "") && !NBL_PRON[words[0].w]) person = "Du3";
  // Käänteinen järjestys substantiivisubjektilla (I dag kom bussen = Odne bođii busse): verbiä ennen ei substantiivia
  // eikä pronominia, ensimmäinen substantiivi verbin jälkeen on subjekti (nominatiivi) ja verbi taipuu sen mukaan
  // Nimi ennen verbiä on tekijä, ei verbin jälkeinen monikko (Mari leser bøker = Mari lohká girjjiid, ei "lohket girjjit")
  // (ei: Det bor folk, Utover kommer artikler; Sami ble en annen person: täydennys nominatiivissa)
  const nameSubj = fin1 > 0 && !(words[fin1].an || []).some((a) => /^(bli|virke|synes|seem|become|§seem|§become)$/.ltx(a.base)) && !/^(ble|blir|virker|virket)$/.ltx(words[fin1].w || "")
    && !(!lauseNameId(words[0].raw) && !(NBL_SRC === "eng" && words[0].name) && (words[fin1].an || []).some((a) => /^(bo|leve|henge|komme|finnes|stå|ligge|sitte|gå|skje|live|come|hang|stand|happen|go)$/.ltx(a.base))) && words.slice(0, fin1).some((x, n) => /^\p{Lu}/u.ltx(x.raw || "") && !x.prep && (!x.fixed || x.fixed === x.raw) && !x.kind && !(n > 0 && (words[n - 1].prep || NBL_PREP[words[n - 1].w])) && !(x.an || []).some((a) => a.pos === "N") && (x.name || x.nameLike || lauseNameId(x.raw) || n === 0 && fin1 === 1 && !(x.an || []).length && !(/[^s]s$/.ltx(x.raw) && NBL_SRC === "eng" && !/s$/.ltx(words[1].w || "") && (words[1].an || []).some((a) => a.cell === "Prs"))));
  // Dette krever store endringer = Dát gáibida: dette on tekijä ja monikko objekti (ei: Dette er …, Her bor …)
  if (!person && fin1 === 1 && /^(dette|dét|this|that)$/.ltx(words[0].w || "") && !words[0].demAttr && (words[1].an || []).some((a) => a.pos === "V" && NBL_DETTE.has(a.base))) person = "Sg3";
  if (!person && !nameSubj && (fin1 > 0 || (fin1 === 0 && !question && !inherit)) && !words.slice(words[0]?.prep ? fin1 : 0, fin1).some((x) => (x.an || []).some((a) => a.pos === "N") && !x.prep && !NBL_PREP[x.w] || x.kind === "pron")
      && words[fin1].kind !== "be" && words[fin1].kind !== "have" && !(fin1 === 1 && words[0].kind === "neg" && !question)) {  // Ikke glem / Don't forget = kielteinen käsky, ei käänteinen järjestys
    const sn = words.slice(fin1 + 1).find((x) => !x.prep && (x.an || []).some((a) => a.pos === "N"));
    const prevOf = sn && words[words.indexOf(sn) - 1];
    // I dag kjøpte Biret store sko: nimi heti verbin jälkeen on tekijä, substantiivi objekti (B170-251)
    const nimi = NBL_SRC !== "eng" && sn && fin1 > 0 && words[fin1 + 1] !== sn && lauseNameId(words[fin1 + 1]?.raw) && /^\p{Lu}/u.test(words[fin1 + 1].raw) && words[fin1 + 2]?.w !== "og" && !words[fin1 + 1].nameCase && (words[fin1].an || []).some((a) => a.pos === "V" && (NBL_OBJ_ACC.test(a.base) || /^(kjøpe|spise|lese|bruke|selge|vaske|trenge|lage|bake|sy)$/.test(a.base)));
    if (nimi) person = "Sg3"; else
    if (sn && !(prevOf && prevOf.prep) && !(prevOf?.kind === "num" && words[words.indexOf(sn) - 2]?.prep) && !(words[0] && /^(gii|geat)$/.ltx(words[0].fixed || "") && words[0] !== sn && fin1 === 1)) {
      // Videre innebærer det å bruke digitale verktøy: infinitiivin objekti ei ole tekijä
      const obj = sn.monAdj && words.slice(fin1 + 1, words.indexOf(sn)).some((x) => x.w === "å" || x.w === "det" && !/^(?:finnes|fins|fantes|henger|hang|vokser|vokste|står|sto|stod|ligger|lå|bor|bodde)$/.ltx(words[fin1].w || "") || (x.an || []).some((a) => a.pos === "V" && a.cell === "Inf") && !(x.an || []).some((a) => a.pos === "A"));
      if (!obj) sn.subjAfter = true; person = !obj && (sn.forcePl || nblPlural(sn)) ? "Pl3" : "Sg3";
    }
  }
  // Har barna spist? = Leatgo mánát borran? (oli "Leago mánáid borran"), Har Máhtte og Biret kommet? = Leabago … (duaali)
  if (NBL_SRC !== "eng" && !person && question && fin1 === 0 && !/^(be|have)$/.ltx(words[0].kind || "") && words[1]?.forcePl && /^(barn|barnebarn|dyr|husdyr|rovdyr|reinsdyr)$/.ltx(words[1].w)) { words[1].subjAfter = true; person = "Pl3"; }
  if (words.some((x) => x.subjQ)) { for (const x of words) if (x.subjQ) x.subjAfter = true; person = "Pl3"; }
  const nm2 = question && fin1 === 0 && lauseNameId(words[1]?.raw) && words[2]?.w === "og" && lauseNameId(words[3]?.raw);
  if (!person && nm2 && words[0].kind !== "have") person = "Du3";  // Kom Máhtte og Biret? = Bođiigago …
  if (!person && question && words[0]?.kind === "have") {
    const pr = words.findIndex((x, n) => n > 0 && (x.an || []).some((a) => a.pos === "V" && a.cell === "PrfPrc")), sn = words.slice(1, 5).find((x) => !x.prep && !x.fixed && (x.an || []).some((a) => a.pos === "N")), k = words.indexOf(sn);
    if (nm2 && pr > 3) person = "Du3";
    // Har barna hund? = Leago mánáin beana? (omistaja lokatiivissa; oli "Leatgo mánát beana")
    else if (sn && k <= 2 && pr < 0 && words[1] !== undefined && !words.slice(1, k).some((x) => x.prep || x.article || x.kind) && (words[k - 1]?.w === "§the" || words[k - 1]?.kind === "poss" || words[k + 1]?.kind === "poss" || (sn.an || []).some((a) => a.pos === "N" && /Def/.ltx(a.cell || "")) && !(sn.an || []).some((a) => a.pos === "N" && !/Def/.ltx(a.cell || ""))) && words.slice(k + 1, k + 5).some((x) => !x.prep && (x.an || []).some((a) => a.pos === "N"))) { sn.haveOwner = true; sn.prepCase = "Loc"; }
    else if (sn && pr > k && !words.slice(1, k).some((x) => x.prep || x.kind === "num" || x.kind === "pron" || x.kind === "neg") && !words[pr].prep) { sn.subjAfter = true; person = sn.forcePl || nblPlural(sn) ? "Pl3" : "Sg3"; }
  }
  // Det finnes mange X = Gávdnojit máŋga X (olemassaolo: verbin jälkeinen substantiivi on subjekti)
  if (words[0] && words[0].w === "det" && words[1] && /^(finnes|fins|fantes|fantest|eksisterer)$/.ltx(words[1].w)) {
    const sn = words.slice(2).find((x) => !x.prep && !x.fixedWord && !x.fixed && ((x.an || []).some((a) => a.pos === "N") || (!(x.an || []).length && x.w.length >= 7)));
    if (sn) { sn.subjAfter = true; person = sn.forcePl || nblPlural(sn) || /(er|ene|ar|ane)$/.ltx(sn.w) && !(sn.an || []).length || words.slice(2, words.indexOf(sn)).some((x) => /^(mange|flere|noen|to|tre|fire|fem)\b/.ltx(x.w) || (x.kind === "num" && x.count > 1)) ? "Pl3" : "Sg3"; if (person === "Pl3") sn.forcePl = true; }
  }
  // Finnes det gode skoler her?, Her står det en gammel bil, Det bor unge folk her: det on muodollinen ja substantiivi tekijä, ei objekti
  if (NBL_SRC !== "eng") {
    const OLO = /^(?:finnes|fins|fantes|fantest|står|sto|stod|ligger|lå|bor|bodde|henger|hang|vokser|vokste)$/, w = (n) => words[n]?.w || "";
    const k = OLO.ltx(w(0)) && w(1) === "det" ? 1 : w(0) === "det" && OLO.ltx(w(1)) ? 1 : /^(?:her|der)$/.ltx(w(0)) && OLO.ltx(w(1)) && w(2) === "det" ? 2 : 0;
    const r = k ? words.slice(k + 1) : [], e = r.findIndex((x) => x.punct || x.prep || x.kind === "pron" || /^(?:som|at|om|å|og|den|det|de)$/.ltx(x.w || "")), v = e < 0 ? r : r.slice(0, e);
    const sn = v.find((x) => !x.fixed && !x.prepCase && !x.timeAcc && (x.an || []).some((a) => a.pos === "N") && !(x.an || []).some((a) => a.pos === "A" && v[v.indexOf(x) + 1]?.an?.some((q) => q.pos === "N")));
    if (sn) {
      const ed = v.slice(0, v.indexOf(sn)), yks = ed.some((x) => x.article || /^(?:en|et|ei|ingen|noe|ett)$/.ltx(x.w || ""));
      // Finnes det ledige rom?: rom on sama yksikössä ja monikossa, adjektiivi näyttää monikon
      const samat = (sn.an || []).filter((a) => a.pos === "N"), monA = !yks && samat.some((a) => a.cell === "Pl+Indef") && !samat.some((a) => /Def/.ltx(a.cell || "") && a.cell !== "Sg+Indef" && a.cell !== "Pl+Indef")
        && ed.some((x) => /e$/.ltx(x.w || "") && !/^(?:hele|halve|siste|beste|lille|egne|samme|\p{L}+este|øverste|nederste|ekte|stille|noe|ikke)$/u.ltx(x.w) && (x.an || []).some((a) => a.pos === "A" && a.cell === "Pl"));
      sn.subjAfter = true; person = !yks && (sn.forcePl || sn.monAdj || monA || nblPlural(sn) || ed.some((x) => /^(?:mange|flere|noen)$/.ltx(x.w || "") || x.kind === "num" && x.count > 1)) ? "Pl3" : "Sg3";
      if (person === "Pl3" && !ed.some((x) => x.kind === "num")) sn.forcePl = true;
    }
  }
  // Etualalle siirretty objekti (Denne uttalelsen vil vi sende = Dán cealkámuša mii …): NP + finiittiverbi + subjektipronomini
  if (fin1 > 0 && words[fin1 + 1] && words[fin1 + 1].kind === "pron" && words[fin1 + 1].pcase === "Nom" && !question && words.slice(0, fin1).every((x) => x.kind === "dem" || x.article || x.kind === "poss" || (x.an || []).some((a) => a.pos === "N" || a.pos === "A")) && !words.slice(0, fin1).some((x) => x.prep || x.timeAcc || x.fixed)) {
    const on = words.slice(0, fin1).reverse().find((x) => (x.an || []).some((a) => a.pos === "N"));
    if (on && !/^(dag|uke|år|kveld|morgen|natt|tid|gang|sommer|vinter|høst|vår)/.ltx(on.w)) { on.govCase = "Acc"; on.topObj = true; }
  }
  // mange/flere pronominina subjektina: monikko (Mange har flyttet = Máŋggas leat fárren)
  if (words[0]?.w === "disse" && !words[0].demAttr && fin1 === 1) person = "Pl3";  // Disse er mine = Dát leat mu
  if (!person) { const mp = words.find((x) => /^(mange|flere)$/.ltx(x.w) && !(words[words.indexOf(x) + 1] && ((words[words.indexOf(x) + 1].an || []).some((a) => a.pos === "N" || a.pos === "A") || /^(av|andre|slags)$/.ltx(words[words.indexOf(x) + 1].w)))); if (mp && (words.indexOf(mp) < fin1 || (words.indexOf(mp) === fin1 + 1 && !words.slice(0, fin1).some((y) => (y.an || []).some((a) => a.pos === "N") && !y.prep && !y.prepCase && !NBL_PREP[y.w] && !y.timeAcc && !y.fixed)))) person = "Pl3"; }
  // Kiinteä monikkosubjekti (barn og unge = mánát ja nuorat): verbi monikossa
  if ((!person || person === "Sg3") && fin1 > 0 && words.slice(0, fin1).some((x) => /^(barn og unge|barn og ungdom|mange unge|unge samer|de unge)$/.ltx(x.w))) person = "Pl3";
  // Å lære nye ord er vanskelig: tekijä on infinitiivi, ei sen monikollinen objekti (B170-252)
  const infAlku = !person && fin1 > 1 ? words[0]?.w === "å" ? 0 : words[0]?.w === "det" && words[1]?.w === "å" ? 1 : -1 : -1;
  if (infAlku >= 0 && (words[infAlku + 1]?.an || []).some((a) => a.pos === "V" && a.cell === "Inf") || infAlku >= 0 && /^(ha|være|bli|få|gå|se)$/.ltx(words[infAlku + 1]?.w || "")) person = "Sg3";
  // Substantiivisubjekti ennen finiittiverbiä: monikko -> Pl3 (Barna leker = Mánát stohket)
  if (!person) {
    for (const x of words) {
      const xn = words[words.indexOf(x) + 1];
      const amb = (x.an || []).some((a) => a.pos === "N") && xn && (xn.kind === "be" || xn.kind === "modal" || ((xn.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)) && !(xn.an || []).some((a) => a.pos === "N")));
      if (!amb && (x.kind === "be" || x.kind === "have" || x.kind === "modal" || (x.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)))) break;
      const n = (x.an || []).find((a) => a.pos === "N") || !(x.an || []).length && !x.kind && !x.fixed && !x.prep && x.w?.length >= 7 && NBL_SRC !== "eng" && nblCompound(x.w)?.an.find((a) => a.pos === "N");  // Epletrærne er = Eappelmuorat leat
      if (x.kind === "num" || x.article || ((x.an || []).some((a) => a.pos === "A") && xn && (xn.an || []).some((a) => a.pos === "N") && !(xn.an || []).some((a) => a.pos === "V"))) continue;  // De gamle reinsdyrene: adjektiivi ei ole subjekti
      if (n && !x.prep && !NBL_PREP[x.w] && !x.gen) {
        const k = words.indexOf(x), og = words[k + 1];
        const pn = words[k - 1] && (words[k - 1].kind === "num" && words[k - 1].count > 1 || (words[k - 2] && words[k - 2].kind === "num" && words[k - 2].count > 1 && (words[k - 1].an || []).some((a) => a.pos === "A")));
        person = x.forcePl || pn || /^Pl/.ltx(n.cell) || (og && og.w === "og" && (words[k + 2]?.an || []).some((a) => a.pos === "N")) ? "Pl3" : "Sg3"; break;
      }
    }
  }
  if (/^(vi|dere|de)$/.ltx(subj?.w || "")) {
    const i = words.indexOf(subj), nx = words[i + 1];
    if (nx && nx.w === "to") { person = { __proto__: null, vi: "Du1", dere: "Du2", de: "Du3" }[subj.w]; nx.skip = true; }
  }
  // almmá logakeahttá girjji: kielteisen muodon objekti akkusatiivissa
  words.forEach((x, k) => { if (!/^\p{L}+keahttá$/u.ltx(x.fixed || "") || x.w === "almmá") return; for (const y of words.slice(k + 1, k + 4)) { if (y.prep || y.kind === "be" || y.kind === "pron") break; if ((y.an || []).some((a) => a.pos === "N")) { y.govCase = "Acc"; y.topObj = true; break; } } });
  const out = [];
  let verbSeen = false, motion = false, negPending = false, haveIdx = -1, firstVerb = null;
  const neg = words.some((t) => t.kind === "neg" || t.w === "ingenting" || t.ingen);
  // Kontekstisanat: noe = juoga (kielteisessä / kysymyksessä mihkke), mer kiellossa = šat, bra verbin jälkeen = bures
  for (let n = 0; n < words.length; n++) {
    const x = words[n], prev = words[n - 1];
    if (x.fixed && !(/^(dette|denne|disse)$/.ltx(x.w) && !x.demAttr) && !/^(mange|flere)$/.ltx(x.w)) continue;
    if (x.w === "noe" || x.w === "noen" && !(words[n + 1]?.an || []).some((a) => a.pos === "N")) { x.fixed = (neg || question) && x.w === "noe" && prev && ((prev.an || []).some((a) => a.pos === "V") || prev.kind === "neg") ? "maidege" : neg || question ? "mihkke" : x.w === "noen" ? ((words[n + 1]?.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)) && !words.slice(0, n).some((y) => (y.an || []).some((a) => a.pos === "V")) ? "muhtimat" : "muhtun") : "juoga"; x.fixedWord = true; }
    else if (x.kind === "pron" && x.pcase === "Acc" && prev && (prev.an || []).some((a) => a.pos === "V" && /^(fortelle|gi|si|vise|sende|love|skrive|forklare|lære)$/.ltx(a.base)) && (!words[n + 1] && prev.an.some((a) => /^(fortelle|forklare|vise)$/.ltx(a.base)) || words[n + 1] && !words[n + 1].punct && (/^(hvordan|hva|hvor|hvorfor|når|at|om|en|et|ei|noe|det|den|mange|mye|litt|alt|flere)$/.ltx(words[n + 1].w) || (words[n + 1].an || []).some((a) => a.pos === "N")))) { x.prepCase = "Ill"; }
    else if (x.kind === "pron" && x.pcase === "Acc" && prev && prev.w === "enn") { x.pcase = "Nom"; x.notSubj = true; }  // enn meg = go mun
    else if (x.w === "få" && words[n + 1] && (words[n + 1].an || []).some((a) => a.pos === "N" && /^Pl/.ltx(a.cell || "")) && !(words[n + 1].an || []).some((a) => a.pos === "V")) { x.fixed = "unnán"; x.fixedWord = true; }
    else if (/^(lite|liten)$/.ltx(x.w) && prev && /^(en|ei|et|den|det|min|mitt|din|ditt|sin|sitt|hans|hennes|vår|vårt|deres|denne|dette)$/.ltx(prev.w) && words[n + 1] && (words[n + 1].an || []).some((a) => a.pos === "N") && !(words[n + 1].an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell))) { x.fixed = "unna"; x.fixedWord = true; }
    else if (/^(nytt|nyheter)$/.ltx(x.w) && prev && (prev.an || []).some((a) => a.pos === "V" && a.base === "fortelle") && (!words[n + 1] || /^(om|fra|til|på|i|nå|igjen|ikke)$/.ltx(words[n + 1].w) || words[n + 1].prep)) { x.fixed = "ođđasiid"; x.fixedWord = true; }  // Han forteller nytt = Son muitala ođđasiid
    else if (x.w === "godt" && words[n + 1] && /^(fornøyd|fornøgd|kjent|egnet|mulig|forberedt|likt|voksen|synlig)$/.ltx(words[n + 1].w)) { x.fixed = "hui"; x.fixedWord = true; x.an = []; }  // godt fornøyd = hui duhtavaš
    else if (x.w === "godt" && prev && !(words[n + 1] && (words[n + 1].an || []).some((a) => a.pos === "N")) && prev.kind !== "be" && !/^(er|var|blir|ble|være)$/.ltx(prev.w) && !(words[n - 2] && words[n - 2].kind === "be")) { x.fixed = "bures"; x.fixedWord = true; }
    else if (/^(kraftig|sterkt)$/.ltx(x.w) && prev && (prev.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)) && !(words[n + 1] && (words[n + 1].an || []).some((a) => a.pos === "N"))) { x.fixed = "garrasit"; x.fixedWord = true; }
    else if (x.w === "forsiktig" && prev && (prev.an || []).some((a) => a.pos === "V") && prev.kind !== "be" && !/^(være|vær|er|var|bli|blir)$/.ltx(prev.w)) { x.fixed = "várrogasat"; x.fixedWord = true; }
    else if (x.w === "rett" && words[n + 1] && !(prev && /^(har|ha|hadde|hatt|en|sin|sitt|deres|vår|min|din|samenes|folkets)$/.ltx(prev.w)) && !(prev && (prev.an || []).some((a) => a.pos === "N")) && (/^(ved|ved siden av|bak|foran|under|over|inn|ut|fram|frem|hjem|opp|ned|bort|gjennom|mot)$/.ltx(words[n + 1].w))) { x.fixed = "njuolga"; x.fixedWord = true; }
    else if (x.w === "selv" && prev && prev.kind === "pron" && prev.pcase === "Nom") { x.fixed = /^(Pl|Du)/.ltx(prev.person) ? "ieža" : "ieš"; x.fixedWord = true; }  // de selv = sii ieža
    else if (x.w === "noe" && neg && prev && ((prev.an || []).some((a) => a.pos === "V") || prev.kind === "neg")) { x.fixed = "maidege"; x.fixedWord = true; }
    else if (/^(egen|eget|egne)$/.ltx(x.w) && prev && /^(sin|sitt|sine|si)$/.ltx(prev.w)) { x.skip = true; x.an = []; }  // sitt eget hus = iežas viessu
    else if (/^(egen|eget|egne)$/.ltx(x.w)) { x.fixed = prev && (prev.kind === "poss" || /^(sin|sitt|sine|si)$/.ltx(prev.w) || prev.fixed === "iežas") ? "iežas" : "sierra"; x.fixedWord = true; x.an = []; }  // et eget møte = sierra čoahkkin, mitt eget = mu iežas
    else if (/^(dette|denne|disse)$/.ltx(x.w) && !x.demAttr && (!words[n + 1] || words[n + 1].punct) && nblObjAfterNeg(words, n)) { x.fixed = x.w === "disse" ? "dáid" : "dán"; x.fixedWord = true; }  // Jeg forstår ikke dette = In ipmir dán (25.12.)
    else if (/^(dette|denne)$/.ltx(x.w) && !x.demAttr && prev && ((prev.an || []).some((a) => a.pos === "V") || (NBL_PARTICLES.has(prev.w) && words[n - 2] && (words[n - 2].an || []).some((a) => a.pos === "V"))) && !prev.kind && (!words[n + 1] || words[n + 1].punct || (words[n + 1].an || []).some((a) => a.pos === "Adv") || words[n + 1].fixedWord)) { x.fixed = "dán"; x.fixedWord = true; }  // følge opp dette = čuovvulit dán
    else if (/^(mange|flere)$/.ltx(x.w) && !(words[n + 1] && ((words[n + 1].an || []).some((a) => a.pos === "N" || a.pos === "A") || words[n + 1].kind === "num" || words[n + 1].fixed || (!(words[n + 1].an || []).length && words[n + 1].w.length >= 6) || /^(av|andre|slags|enn)$/.ltx(words[n + 1].w)))) { const vb = words.slice(0, n).some((y) => (y.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)) || y.kind === "be" || y.kind === "have" || y.kind === "modal"); const sb = words.slice(0, n).some((y) => (y.kind === "pron" && y.pcase === "Nom") || ((y.an || []).some((a) => a.pos === "N") && !y.prep && !y.prepCase && !NBL_PREP[y.w])); x.fixed = vb && sb ? "máŋggasiid" : "máŋggas"; x.fixedWord = true; x.manyPron = !(vb && sb); }  // Mange flyttet = Máŋggas fárre
    else if (nblFolk(words, n)) {
      let id = null; try { id = all("SELECT id FROM dictionary WHERE sme_lemma = 'olmmoš' AND pos = 'N' LIMIT 1")[0]?.id; } catch (e) { /* vanha aineisto */ }
      if (id) { x.smeId = id; x.raw = "olmmoš"; x.an = [{ base: "olmmoš", cell: "Pl+Indef", pos: "N" }]; x.forcePl = true; }  // folk = olbmot (ihmiset), samiske folk = álbmot
    }
    // Barna er sultne = Mánát leat nelgon (nealgi = nälkä, nealggas = aina nälkäinen), De sultne barna = nealggasis; Musikken er høylytt = jidnii
    else if (/^§?(sulten|sultne|sultent|hungry|høylytt|høylytte)$/.ltx(x.w) && !(words[n + 1] && ((words[n + 1].an || []).some((a) => a.pos === "N") || words[n + 1].w === "på")) && words.slice(0, n).some((y) => y.kind === "be" || /^(er|var|være|vært)$/.ltx(y.w))) { x.fixed = !/^høy/.ltx(x.w) ? "nelgon" : /^(Pl|Du)/.ltx(person || "") ? "jidnet" : "jidnii"; x.fixedWord = true; x.an = []; }
    else if (/^(sultne|sulten|sultent)$/.ltx(x.w) && (words[n + 1]?.an || []).some((a) => a.pos === "N") && nblCandidatesSme("nealggas", "A")) { x.smeId = nblCandidatesSme("nealggas", "A"); x.raw = "nealggas"; x.an = [{ base: "nealggas", cell: (x.an || []).find((a) => a.pos === "A")?.cell || "Pos", pos: "A" }]; }
    else if (x.w === "lenger" && neg) { x.fixed = "šat"; x.fixedWord = true; x.an = []; }
    else if (x.w === "mer" && neg) { x.fixed = "šat"; x.fixedWord = true; }
    else if (x.w === "bra" && prev && (prev.an || []).some((a) => a.pos === "V" && /^(Prs|Prt|Inf|Imp)$/.ltx(a.cell)) && prev.kind !== "be") { x.fixed = "bures"; x.fixedWord = true; }
  }
  for (const x of words) if (x.w === "ingenting") { x.fixed = "maidege"; x.fixedWord = true; }
  if (!person && inherit && !words.some((x) => (x.an || []).some((a) => a.pos === "N") && words.indexOf(x) < Math.max(0, fin1))) person = inherit;
  const personOf = () => person || "Sg3";
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    t.outStart = out.length;
    if (t.punct) { out.push({ punct: t.punct }); continue; }
    if (t.skip) continue;
    if (t.fixed !== undefined && t.fixedWord && t.fixed === "") continue;
    if (t.fixed === "iežas" && /^(Pl3|Du3)$/.ltx(personOf())) { out.push({ text: personOf() === "Pl3" ? "iežaset" : "iežaska" }); continue; }  // De solgte bilen sin = Sii vuvde iežaset biilla
    if (t.fixed) { out.push({ text: t.fixed }); continue; }
    const nxw = toks.slice(i + 1).find((x) => !x.punct && !(x.fixedWord && x.fixed === "" && x.kind !== "modal" && x.w !== "seg"));
    if (t.nameLike) { out.push({ text: t.raw, role: "subj" }); continue; }
    // Yhdistymätön partikkeli opp/ned ei-liikeverbin jälkeen pois (hovnet opp = bohtanii, spiste opp = borai)
    if (/^(opp|ned)$/.ltx(t.w) && !t.prep) { const pv = toks.slice(0, i).reverse().find((x) => !x.punct && !x.skip && x.kind !== "neg" && !(x.kind === "pron")); if (pv && (pv.an || []).some((a) => a.pos === "V") && !(pv.an || []).some((a) => NBL_MOTION.has(a.base)) && !/^(sette|legge|ta|gå|komme|stå|sitte|reise|dra)$/.ltx((pv.an || [])[0]?.base || "")) continue; }
    if (t.kind === "pron" && t.w === "man") continue;  // man sier = dadjet
    if (t.ingen) { out.push({ text: t === subj ? "oktage" : "ovttage", role: t === subj ? "subj" : "obj" }); continue; }
    if (t.allPron) { out.push({ text: t.prepCase === "Ill" ? "buohkaide" : t.prepCase === "Loc" ? "buohkain" : t.prepCase === "Com" ? "buohkaiguin" : t.pcase === "Acc" || (verbSeen && !t.prepCase) ? "buohkaid" : "buohkat", role: t === subj ? "subj" : "obj" }); continue; }
    if (t.kind === "pron" && t.pcase === "Acc" && (!t.prepCase || t.govPron) && verbSeen && person && t.person === person && /^(meg|deg|oss|dere)$/.ltx(t.w)) continue;  // oppføre deg
    if (t.kind === "pron") {
      // har + subjekti = omistus: mus (lokatiivi) myöhemmin; objektipronomini akkusatiivissa
      const c = t.habitive ? "Loc" : t.pcase === "Acc" ? (t.prepCase || "Acc") : "Nom";
      const p = t === subj ? person : t.person;
      out.push({ text: (NBL_SME_PRON[p][c] || NBL_SME_PRON[p].Nom) + (t.post && c !== "Nom" ? " " + t.post : ""), role: t === subj ? "subj" : "obj" });
      continue;
    }
    if (t.kind === "poss") {
      // Jälkiasemainen omistuspronomini (vennene dine = du olbmát): genetiivi substantiivilausekkeen alkuun
      let k = i - 1;
      if (k >= 0 && !toks[k].punct && (toks[k].an || []).some((a) => a.pos === "N" && /Def/.ltx(a.cell || "")) && toks[k].outStart !== undefined && toks[k].outStart < out.length) {
        while (k > 0 && !toks[k - 1].punct && (toks[k - 1].an || []).some((a) => a.pos === "A") && toks[k - 1].outStart !== undefined) k--;
        out.splice(toks[k].outStart, 0, { text: NBL_SME_PRON[t.person].Gen });
        continue;
      }
      out.push({ text: NBL_SME_PRON[t.person].Gen }); continue;
    }
    if (t.kind === "dem") { const far = /^(de|den|det)$/.ltx(t.w); out.push({ text: far ? "dat" : "dát", dem: true, far }); continue; }  // sija substantiivin mukaan alla
    if (t.kind === "neg" && (t.negCmd || !verbSeen && inherit == null && out.every((o) => o.punct) || (toks.slice(0, i).some((x) => x.imperative) && !subj)) && (nxw?.an || []).some((a) => a.pos === "V" && a.cell === "Imp")) {
      const ia = (nxw.an || []).find((a) => a.pos === "V" && a.cell === "Imp"); let pk = nblPick({ ...nxw, an: [ia] }, "V") || nblPick(nxw, "V");
      // Sama verbinvalinta ja rektio kuin myöntökäskyssä (Ikke røyk = Ale borggut, ei suovas)
      if (pk) { const vp = NBL_VERB_PREF[pk.a.base], id = vp && nblCandidatesSme(vp); if (id) pk = { a: pk.a, c: { id, sme_lemma: vp, pos: "V" } };
        nblGovern(pk.c.sme_lemma, toks, toks.indexOf(nxw)); motion = NBL_MOTION.has(pk.a.base) || pk.c.sme_lemma === "bidjat"; }
      if (pk) { out.push({ text: "ale" }, { text: nblForm(pk.c.id, "Imprt+ConNeg") || pk.c.sme_lemma }); nxw.skip = true; verbSeen = true; continue; }
    }
    if (t.negOr) { let pk = nblPick(t, "V"); const vp = pk && NBL_VERB_PREF[pk.a.base], id = vp && nblCandidatesSme(vp); if (id) pk = { a: pk.a, c: { id, sme_lemma: vp, pos: "V" } };
      if (pk) { t.chosen = pk.c; nblGovern(pk.c.sme_lemma, toks, i); out.push({ text: nblForm(pk.c.id, "Imprt+ConNeg") || pk.c.sme_lemma }); continue; } }
    if (t.kind === "neg") { t.outAt = out.length; continue; }  // kieltoverbi verbin kohdalle; nblKeepNeg varmistaa lopuksi
    if (t.article) continue;
    if (NBL_ARTICLE.has(t.w) && t !== subj && nxw && !nxw.kind && (nxw.an || []).some((a) => a.pos === "N" || a.pos === "A")) continue;
    // Det er min bror = Dat lea mu viellja (tunnistus, ei olemassaolo): det + være + substantiivilauseke ilman paikkaa
    if (t.w === "det" && words.indexOf(t) === 0 && nxw && nxw.kind === "be" && (() => {
      const rest = toks.slice(toks.indexOf(nxw) + 1).filter((x) => !x.punct);
      const r0 = rest.find((x) => x.kind !== "neg");
      return r0 && (r0.kind === "poss" || r0.kind === "dem" || (/^\p{Lu}/u.ltx(r0.raw || "") && !(r0.an || []).length) || (r0.an || []).some((a) => a.pos === "N" && /Def/.ltx(a.cell || ""))) && !rest.some((x) => x.prep || x.w === "som" || x.w === "at" || x.w === "å");
    })()) { out.push({ text: "dat", role: "subj" }); continue; }
    if (t.w === "det" && prevwIsBe(toks, i) && (!nxw || toks[i + 1]?.punct) && /^(hvem|hva)$/.ltx(words[0]?.w || "") && words.length === 3) { out.push({ text: "dat" }); continue; }  // Hvem er det? = Gii dat lea?
    if (t.w === "det" && nxw && (nxw.kind === "be")) continue;  // det er = lea
    if (t.w === "det" && prevwIsBe(toks, i) && words[0] && (words[0].prep || NBL_PREP[words[0].w] !== undefined) && words.indexOf(t) > 1) continue;  // På norsk side er det = Norgga bealde leat
    if (t.w === "det" && prevwIsBe(toks, i) && question && words[0] !== t && /^(makkár|mii|gii|gos|goas|man|galle|manne|mo)/.ltx(words[0]?.fixed || "")) continue;  // Hvilken dag er det i dag? = Makkár beaivi lea odne?
    if (t.w === "den" && !verbSeen && nxw && (nxw.kind === "have" || nxw.kind === "modal" || (nxw.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)))) { out.push({ text: "dat", role: "subj" }); continue; }
    if (/^(den|det)$/.ltx(t.w || "") && t.beforeSom && prevwIsBe(toks, i) && !question) { out.push({ text: "dat" }); continue; }  // Hun er den som ringte = Son lea dat gii riŋgii
    if (t.w === "det" && prevwIsBe(toks, i) && (!nxw || toks[i + 1]?.punct)) continue;  // Hvor mange er det?
    if (/^(det|den)$/.ltx(t.w) && verbSeen && !subj && !t.prepCase && !t.govCase && (!nxw || toks[i + 1]?.punct) && (out.some((o) => o.text === "ale") || toks.slice(0, i).some((x) => x.imperative) || (words[0]?.fixed === "gii" && toks.slice(0, i).some((x) => (x.an || []).some((a) => a.pos === "V" && !/^(være|bli)$/.ltx(a.base)))))) { out.push({ text: "dan" }); continue; }  // Ikke gjør det! = Ale daga dan!, Hvem har gjort det? = Gii lea dahkan dan?
    // Tom vet det = Tom diehtá dan: nimi lauseen alussa on tekijä, joten det on kohde
    const nameSubj = /^(det|den)$/.ltx(t.w || "") && verbSeen && !subj && (() => { const k = words.indexOf(t), q = words[0]; if (k < 2 || !q || q.prep || /^(det|den|de|dette|disse|ikke|hva|hvem|hvor|hvorfor|hvordan|når|man|alle|ingen|noen|nå|så|da|her|der)$/.ltx(q.w || "") || nxw && !toks[i + 1]?.punct && !(nxw.prep || NBL_PREP[nxw.w] !== undefined || /^(ikke|aldri|alltid|ofte|nå|da|igjen|også|her|der|hjemme|alene|hver|hele|selv|snart|sent|tidlig|bra|godt|bedre|raskt|sammen|allerede|seg|minutt|minutter|time|timer|xxs\p{L}+)$/u.ltx(nxw.w || "") || /^(han|hun|jeg|vi|de|du)$/.ltx(nxw.w || "") && /^(gjør|gjorde|gjøre|gjort)$/.ltx(words[k - 1]?.w || "") || (nxw.an || []).length && nxw.an.every((a) => a.pos === "Adv") || nxw.fixed && !/^(ahte|okta|nu)$/.ltx(nxw.fixed)) || q.fixed && q.fixed !== q.raw || !/^\p{Lu}\p{Ll}+$/u.ltx(q.raw || "") || !((q.an || []).length === 0 || lauseNameId(q.raw) || nblNameWord(q.raw, words.map((x) => x.raw).join(" "), 0))) return false; const pv = words[k - 1]; return !(pv && pv.kind === "be") && words.slice(1, k).some((x) => x.kind === "modal" || x.kind === "have" || (x.an || []).some((a) => a.pos === "V")); })();
    if (t.w === "det" && verbSeen && !subj && !nameSubj && !(t.govCase && toks[i - 1]?.w === "på") && !words.slice(0, words.indexOf(t)).some((x) => (x.an || []).some((a) => a.pos === "N") && !x.prep && !x.gen && !x.prepCase)) continue;  // Hvordan går det?
    if (t.w === "det" && verbSeen && !nameSubj && (!subj || subj === t) && !nxw && (() => { const pw = toks.slice(0, i).reverse().find((x) => !x.punct); return pw && (pw.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)); })()) continue;  // Hele dagen regnet det
    if (t.w === "det" && verbSeen && nxw && nxw.w === "seg") continue;  // lønner det seg = gánnáha
    if ((t.w === "det" || t.w === "den") && verbSeen && (!nxw || !(nxw.an || []).some((a) => a.pos === "N" || a.pos === "A"))) { const pc = t.prepCase || t.govCase; out.push({ text: (pc === "Loc" ? "das" : pc === "Ill" ? "dasa" : pc === "Com" ? "dainna" : "dan") + (t.post ? " " + t.post : "") }); continue; }
    const finiteTok = (x) => x && (((x.kind === "be" || x.kind === "have") && /^(Prs|Prt)$/.ltx(x.tense)) || x.kind === "modal" || (x.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)));
    const prevw = toks.slice(0, i).reverse().find((x) => !x.punct);
    if (t.w === "det" && !nameSubj && (finiteTok(nxw) || (finiteTok(prevw) && verbSeen && out.filter((o) => !o.punct).length >= 2 && (!subj || subj === t)))) continue;  // Det regner / Nå regner det
    if (t.prep && t.govDrop) continue;
    if (t.prep) {
      // Prepositio: seuraavan nominin sija; liikeverbin jälkeen illatiivi
      const tgt0 = toks.slice(i + 1).find((x) => !x.punct);
      const timeN = tgt0 && /^(januar|februar|mars|april|mai|juni|juli|august|september|oktober|november|desember|morgen|kveld|natt|natta|uke|uka|år|sommer|vinter|høst|vår|helga|helgen|jula|påska)$/.ltx(tgt0.w);
      // løper i skogen, svømmer i elva = -s (paikassa); til/inn i ja på pysyvät ennallaan (25.12.)
      const stay = t.prep === "i" && !timeN && toks.slice(0, i).some((x) => /^(løpe|løper|løp|løpt|svømme|svømmer|svømte|svømt|sykle|sykler|syklet|vandre|vandrer|vandret)$/.ltx(x.w || "")) && !toks.slice(0, i).some((x) => /^(inn|ut|ned|opp)$/.ltx(x.w || ""));
      const k = t.prepOverride || NBL_PREP[t.prep][motion && !timeN && !stay ? 1 : 0];
      // Prepositio + dette/det (med dette = dáinna, om det = dan birra)
      { const nx0 = toks[i + 1];
        const nx1 = toks[i + 2];
        if (nx0 && !nx0.punct && /^(dette|denne|det|den)$/.ltx(nx0.w) && !nx0.demAttr && (!nx1 || nx1.punct || NBL_CLAUSE[nx1.w] !== undefined || nx1.prep || ((nx1.an || []).some((a) => a.pos === "V") && !(nx1.an || []).some((a) => a.pos === "N" || a.pos === "A")))) {
          const near = /^(dette|denne)$/.ltx(nx0.w), [cs0, post0] = k.split(" ");
          const F = near ? { Loc: "dás", Ill: "dása", Com: "dáinna", Gen: "dán", Acc: "dán", Ess: "dánin", Nom: "dát" } : { Loc: "das", Ill: "dasa", Com: "dainna", Gen: "dan", Acc: "dan", Ess: "dannin", Nom: "dat" };
          nx0.fixed = (F[cs0] || nx0.fixed || "dat") + (post0 ? " " + post0 : ""); nx0.fixedWord = true; nx0.kind = null; nx0.demAttr = false; continue;
        } }
      const j = toks.findIndex((x, n) => n > i && !x.punct && !x.fixed && !x.skip && !x.fixedWord && !x.genMod && !((x.an || []).some((a) => a.pos === "A") && toks[n + 1] && !toks[n + 1].punct && (toks[n + 1].an || []).some((a) => a.pos === "N")) && !(x.gen && toks[n + 1] && !toks[n + 1].punct) && !(/^(neste|forrige|første|siste)$/.ltx(x.w) && toks[n + 1] && !toks[n + 1].punct) && (x.kind === "pron" || (x.an || []).some((a) => a.pos === "N") || (/^\p{Lu}/u.ltx(x.raw) && !x.an?.length) || (!x.an?.length && x.w.length >= 7 && !x.kind && !!nblCompound(x.w)) || (!x.an?.length && !x.kind && !x.fixed && nblCandidates(x.w, "N").length > 0)));
      if (j > 0) {
        const [cs, post] = k.split(" ");
        toks[j].prepCase = cs; toks[j].post = post || ""; toks[j].prepFrom = t.prep;
        // Rinnastus: i huset og hagen = viesus ja gárddis (sama sija molemmille)
        const og = toks[j + 1], j2 = j + 2;
        if (og && og.w === "og" && toks[j2] && !toks[j2].punct && (!toks[j2 + 1] || toks[j2 + 1].punct) && (toks[j2].an || []).some((a) => a.pos === "N" && !/Def/.ltx(a.cell || "")) && toks[j2].an.some((a) => a.pos === "V")) { toks[j2].an = toks[j2].an.filter((a) => a.pos === "N"); toks[j2].kind = null; }
        if (og && og.w === "og" && toks[j2] && !toks[j2].punct && ((toks[j2].an || []).some((a) => a.pos === "N") || toks[j2].kind === "pron")) {
          if (post) { toks[j].post = ""; }
          toks[j2].prepCase = cs; toks[j2].post = post || ""; if (toks[j2].kind === "pron") toks[j2].pcase = "Acc";
        }
        if (toks[j].kind === "pron") toks[j].pcase = "Acc";
        continue;
      }
      if (!/^\d/.ltx(nxw?.w || "")) continue;  // til å, i ferd med: ei saamen vastinetta
    }
    if (t.kind === "num" && t.numGen) { const NG = { __proto__: null, guokte: "guovtti", golbma: "golmma", njeallje: "njealji", vihtta: "viđa", guhtta: "guđa", čieža: "čieža", gávcci: "gávcci", ovcci: "ovcci", logi: "logi" }; out.push({ text: NG[t.num] || t.num }); continue; }
    if (t.kind === "num") {
      const nx = toks[i + 1];
      // to store svarte hunder = guokte stuorra čáhppes beatnaga: kaksi adjektiivia välissä (myös røde, hvite, jotka ovat hakusanoina substantiivejakin)
      { const s = nblAdjSarja(toks, i); if (s) { toks[s].countGen = t.count > 1; out.push({ text: t.num }); continue; } }
      if (nx && !nx.punct && (nx.an || []).some((a) => a.pos === "N")) { nx.countGen = t.count > 1; out.push({ text: t.num }); continue; }
      const nx2 = toks[i + 2];  // to små barn = guokte smávva máná
      if (nx && !nx.punct && ((nx.an || []).some((a) => a.pos === "A") || nx.fixedWord || nx.w === "første") && nx2 && !nx2.punct && (nx2.an || []).some((a) => a.pos === "N")) { nx2.countGen = t.count > 1; out.push({ text: t.num }); continue; }
      if (t.count > 1 || !nx || nx.punct) { out.push({ text: t.num }); continue; }  // klokka åtte = diibmu gávcci
    }
    // Verbit
    const finite = (x) => ((x.kind === "be" || x.kind === "have") && /^(Prs|Prt)$/.ltx(x.tense)) || x.kind === "modal" || (x.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell));
    const nxFin = nxw && (nxw.kind === "be" || nxw.kind === "have" || nxw.kind === "modal" || ((nxw.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)) && !(nxw.an || []).some((a) => a.pos === "N")));
    if ((!verbSeen || t.kind === "modal") && finite(t) && !(t.an || []).some((a) => a.pos === "N" && t.prep) && !((t.an || []).some((a) => a.pos === "N") && prevwIsBe(toks, i)) && !((t.an || []).some((a) => a.pos === "N") && ((nblNounSlot(toks, i) && !(nxw?.kind === "pron" && nxw.pcase === "Nom" && (t.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)))) || nxFin))) {
      verbSeen = true; firstVerb = out.length;
      const tense = t.tense || (t.an.find((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)) || {}).cell || "Prs";
      const p = personOf();
      // har + partisiippi = perfekti; har + substantiivi = omistus
      if (t.kind === "have") {
        const rest = toks.slice(i + 1).filter((x) => !x.punct && x.kind !== "neg");
        const prf = rest.find((x) => (x.an || []).some((a) => a.pos === "V" && (a.cell === "PrfPrc" || (a.cell === "Prt" && /(et|a)$/.ltx(x.w)))));
        if (prf && !(prf.an || []).some((a) => a.cell === "PrfPrc")) prf.an = prf.an.map((a) => a.pos === "V" && a.cell === "Prt" ? { ...a, cell: "PrfPrc" } : a);
        const pi = prf ? rest.indexOf(prf) : -1;
        // har hatt + substantiivi = omistuksen perfekti (Han har hatt en hund = Sus lea leamaš beana)
        if (prf && /^(hatt|had)$/.ltx(prf.w) && pi <= 2 && rest.slice(pi + 1).some((x) => (x.an || []).some((a) => a.pos === "N")) && !rest.slice(pi + 1).some((x) => (x.an || []).some((a) => a.pos === "V" && a.cell === "PrfPrc") && !(x.an || []).some((a) => a.pos === "N" || a.pos === "A"))) {
          const subjOut = out.findLast((o) => o.role === "subj");
          if (subjOut && subj) subjOut.text = subjOut.text === "buohkat" ? "buohkain" : NBL_SME_PRON[person].Loc;
          else if (out.length) { const n = out.findLast((o) => o.noun); if (n && n.id) n.text = nblForm(n.id, n.num + "+Loc") || n.text; nblOwnerNames(out, n); }
          const firstN = rest.slice(pi + 1).find((x) => (x.an || []).some((a) => a.pos === "N"));
          const pl = rest.some((x) => x.kind === "num" && x.count > 1) || (!!firstN && nblPlural(firstN));
          if (neg) out.push({ text: "ii", neghave: true }, { text: "leat" }); else out.push({ text: NBL_LEAT[tense][pl ? "Pl3" : "Sg3"] });
          out.push({ text: "leamaš" }); prf.skip = true; prf.an = []; prf.fixed = ""; prf.fixedWord = true;
          if (subj && toks.indexOf(subj) > i) subj.habitive = true;
          t.haveRole = true; haveIdx = i; continue;
        }
        const advStart = rest[0] && (rest[0].prep || rest[0].fixedWord || (rest[0].fixed && !rest[0].kind)) && !rest[0].article && rest[0].kind !== "num";
        if (prf && (pi <= 2 || pi === 3 && nm2 || (pi <= 7 && advStart && !rest.slice(0, pi).some((x) => x.w === "som" || NBL_CLAUSE[x.w] !== undefined || (x.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)) && !(x.an || []).some((a) => a.pos === "N"))))) {
          if (neg) out.push({ text: NBL_NEG[p] }, { text: tense === "Prt" ? (NBL_COND ? "livčče" : "lean") : "leat", dropped: true });
          else out.push({ text: NBL_LEAT[tense][p] });
          prf.prfOnly = true; continue;
        }
        // Omistus: subjekti lokatiiviin, leat yksikkö/monikko omistettavan mukaan
        const subjOut = out.findLast((o) => o.role === "subj");
        if (subjOut && subj) subjOut.text = subjOut.text === "buohkat" ? "buohkain" : NBL_SME_PRON[person][ "Loc"];
        else if (out.length && !(subj && toks.indexOf(subj) > i && question) && !toks.slice(0, i).some((x) => x.fixed && /^(galle|man ollu|mii|maid|gii|gos)$/.ltx(x.fixed) || /^(hva|hvem|hvor|hvor mange|hvor mye)$/.ltx(x.w))) { const n = out.findLast((o) => o.noun); if (n && n.id) n.text = nblForm(n.id, n.num + "+Loc") || n.text; if (!question || !toks[0]?.kind) nblOwnerNames(out, n); }
        const firstN0 = rest.find((x) => !x.haveOwner && !x.nameCase && (x.an || []).some((a) => a.pos === "N"));
        const kN = firstN0 ? toks.indexOf(firstN0) : -1, sarjaN = firstN0 && NBL_SRC !== "eng" && nblOnAdj(firstN0) ? nblAdjSarja(toks, kN) : 0;
        const monN = sarjaN > 0 ? toks[sarjaN] : firstN0 && NBL_SRC !== "eng" && (firstN0.an || []).some((a) => a.pos === "A" && a.cell === "Pl") && toks[kN + 1]?.forcePl ? toks[kN + 1] : null, firstN = monN || firstN0;  // Har dere gode bøker? = Leatgo: gode on myös substantiivi
        const pl = rest.some((x, n) => x.kind === "num" && x.count > 1 && !/^(klokka|klokken|kl)$/.ltx(rest[n - 1]?.w || "") && !(firstN && n > rest.indexOf(firstN) && rest.slice(rest.indexOf(firstN) + 1, n + 1).some((y) => y.prep))) || (!!firstN && (nblPlural(firstN) || !!firstN.forcePl));  // Jeg har dyr = Mus leat eallit
        if (neg) out.push({ text: pl && NBL_SRC !== "eng" ? "eai" : "ii", neghave: true }, { text: tense === "Prt" ? (NBL_COND ? "livčče" : "lean") : "leat" }); else out.push({ text: NBL_LEAT[tense][pl ? "Pl3" : "Sg3"] });
        if (subj && toks.indexOf(subj) > i) subj.habitive = true;  // Har du ...? = Leago dus ...?
        t.haveRole = true; haveIdx = i; continue;
      }
      if (t.kind === "be" && !subj && p === "Sg3" && (() => { const a1 = toks.slice(i + 1).find((x) => !x.punct && x.kind !== "neg" && !x.fixedWord); if (a1 && (a1.an || []).some((a) => a.pos === "A") && !(a1.an || []).some((a) => a.pos === "N") && !(toks[toks.indexOf(a1) + 1] && (toks[toks.indexOf(a1) + 1].an || []).some((a) => a.pos === "N"))) return false; const n = toks.slice(i + 1).find((x) => !x.punct && (x.prep || x.w === "for" || (x.an || []).some((a) => a.pos === "N"))); const q = toks.slice(i + 1).find((x) => !x.punct && (x.prep || x.w === "for" || (x.monAdj || x.forcePl) && (x.an || []).some((a) => a.pos === "N"))), w0 = toks.slice(i + 1, toks.indexOf(q)); return !!n && !n.prep && n.w !== "for" && nblPlural(n) || !!q && !q.prep && q.w !== "for" && w0.every((x) => x.kind === "neg" || /^(?:čáhppes|liegga|geahppa|álkes|smávva|vilda|boares)$/i.test(x.fixed || "") || /^(?:veldig|svært|ganske|bare|kun|også|det)$/.ltx(x.w || "") || (x.an || []).some((a) => a.pos === "A")); })()
          && words.slice(0, words.indexOf(t)).every((x) => /^(dette|det|dét|disse|her|der)$/.ltx(x.w))) { out.push({ text: neg ? NBL_NEG.Pl3 : NBL_LEAT[tense].Pl3 }); if (neg) out.push({ text: tense === "Prt" ? "lean" : "leat" }); continue; }
      // er i ferd med å / holder på å + verbi = leat + -me (er i ferd med å ødelegge = lea billisteame)
      if (t.kind === "be") {
        const r = toks.slice(i + 1).filter((x) => !x.punct && x.kind !== "neg");
        const vv = r.slice(0, 4).map((x) => x.w).join(" ") === "i ferd med å" && r[4] && (r[4].an || []).find((a) => a.pos === "V");
        const pv = vv && nblPick({ ...r[4], an: [vv] }, "V");
        const ae = pv && nblForm(pv.c.id, "Actio+Ess");
        if (ae) {
          const lf = neg ? (tense === "Prt" ? (NBL_COND ? "livčče" : "lean") : "leat") : NBL_LEAT[tense][p];
          if (neg) out.push({ text: NBL_NEG[p] }); out.push({ text: lf }, { text: ae, verb: true });
          r.slice(0, 5).forEach((x) => { x.skip = true; x.prep = null; }); r[4].progV = true; verbSeen = true; nblGovern(pv.c.sme_lemma, toks, toks.indexOf(r[4])); continue;
        }
      }
      if (t.kind === "be" && toks.slice(i + 1).filter((x) => !x.punct && x.kind !== "neg").slice(0, 3).map((x) => x.w).join(" ") === "nødt til å") {
        const rest = toks.slice(i + 1).filter((x) => !x.punct && x.kind !== "neg").slice(0, 3); rest.forEach((x) => { x.skip = true; x.prep = null; });
        const id = nblCandidatesSme("šaddat");
        const f = id && nblForm(id, neg ? (tense === "Prt" ? (NBL_COND ? "Cond+Prs+ConNeg" : "PrfPrc") : "Ind+Prs+ConNeg") : `Ind+${tense}+${p}`);
        if (neg) out.push({ text: NBL_NEG[p] }); out.push({ text: f || "šaddat" }); t.modalSeen = true; continue;
      }
      const redd = t.kind === "be" && (nxw && nxw.w === "redd" ? nxw : nblRedd(toks, i));
      if (redd) {
        const id = nblCandidatesSme("ballat"); redd.skip = true;
        const f = id && nblForm(id, neg ? (tense === "Prt" ? (NBL_COND ? "Cond+Prs+ConNeg" : "PrfPrc") : "Ind+Prs+ConNeg") : `Ind+${tense}+${p}`);
        if (neg) out.push({ text: NBL_NEG[p] }); out.push({ text: f || "ballat" });
        const fj = toks.findIndex((x, m) => m > i && x.w === "for"); if (fj > 0) toks[fj].prepOverride = "Loc";
        continue;
      }
      // Eksistentiaali (Det er kjøtt og hjerter / I vegen var det humper): verbi seuraavan substantiivin luvun mukaan
      if (t.kind === "be" && !subj && p === "Sg3") {
        const k0 = toks.slice(i + 1).findIndex((x) => !x.punct), nx0 = toks[i + 1 + k0];
        const noSubjBefore = !toks.slice(0, i).some((x) => !x.punct && !x.genMod && (x.kind === "pron" || ((x.an || []).some((a) => a.pos === "N") && !x.prepCase && !toks[toks.indexOf(x) - 1]?.prep)));
        const after = nx0 && nx0.w === "det" ? toks.slice(i + 2 + k0) : (toks.slice(0, i).some((x) => x.w === "det") || noSubjBefore ? toks.slice(i + 1) : null);
        // Det er (ikke) vanskelig for nye elever: predikaatti, for on prepositio (sanalla on myös substantiivitulkinta)
        const pa = toks.slice(i + 1).find((x) => !x.punct && x.kind !== "neg"), pn = pa && toks[toks.indexOf(pa) + 1];
        const predA = pa && pa.w !== "det" && nx0.w !== "det" && (pa === nx0 || pn?.w === "for") && (pa.an || []).some((a) => a.pos === "A") && !(pa.an || []).some((a) => a.pos === "N") && !(pn && pn.w !== "for" && (pn.an || []).some((a) => a.pos === "N"));
        if (after && !predA) {
          const n = after.find((x) => !x.punct && ((x.an || []).some((a) => a.pos === "N") || (!x.an?.length && x.w.length >= 7)) && !x.prep && !(toks[toks.indexOf(x) - 1] && toks[toks.indexOf(x) - 1].prep));
          const cpN = n && !n.an?.length ? nblCompound(n.w) : null;
          const idx = n ? after.indexOf(n) : -1;
          const coord = n && after[idx + 1]?.w === "og" && (after[idx + 2]?.an || []).some((a) => a.pos === "N");
          if (n && (nblPlural(cpN ? { an: cpN.an } : n) || coord || n.forcePl)) { out.push({ text: neg ? NBL_NEG.Pl3 : NBL_LEAT[tense].Pl3 }); if (neg) out.push({ text: tense === "Prt" ? "lean" : "leat" }); continue; }
        }
      }
      if (t.kind === "be") {
        if (neg) out.push({ text: NBL_NEG[p] }, { text: tense === "Prt" ? (NBL_COND ? "livčče" : "lean") : "leat" });
        else out.push({ text: NBL_LEAT[tense][p] || "lea" });
        continue;
      }
      // holde på å + verbi = leat + -me (Guttene holdt på å leke = Bártnit ledje stoahkame)
      if ((t.an || []).some((a) => a.pos === "V" && a.base === "holde")) {
        const r = toks.slice(i + 1).filter((x) => !x.punct && x.kind !== "neg");
        const vv = r[0]?.w === "på" && r[1]?.w === "å" && r[2] && (r[2].an || []).find((a) => a.pos === "V");
        const pv = vv && nblPick({ ...r[2], an: [vv] }, "V");
        const ae = pv && nblForm(pv.c.id, "Actio+Ess");
        if (ae) {
          const lid = nblCandidatesSme("leat");
          const lf = neg ? (tense === "Prt" ? (NBL_COND ? "livčče" : "lean") : "leat") : lid && nblForm(lid, `Ind+${tense}+${p}`);
          if (neg) out.push({ text: NBL_NEG[p] }); out.push({ text: lf || "leat" }, { text: ae, verb: true });
          r.slice(0, 3).forEach((x) => { x.skip = true; x.prep = null; }); r[2].progV = true; verbSeen = true; nblGovern(pv.c.sme_lemma, toks, toks.indexOf(r[2])); continue;
        }
      }
      if (t.kind === "modal") {
        if (neg && t.modal === "fertet" && tense === "Prs") t.modal = "galgat";  // må ikke = ii galgga
        { const nx = toks.slice(i + 1).find((x) => !x.punct && x.kind !== "neg" && !(x.kind === "pron" && x.pcase === "Nom")); if (nx && (nx.prep || nx.w === "hjem") && !toks.slice(i + 1).some((x) => (x.an || []).some((a) => a.pos === "V" && a.cell === "Inf"))) motion = true; }  // Jeg skal på jobb = … bargui
        const id = nblCandidatesSme(t.modal);
        // Modaali + ha + objekti = omistus (Vi må ha mat = Mis ferte leat biebmu): subjekti lokatiiviin
        let pm = p, habit = false;
        { const r = toks.slice(i + 1).filter((x) => !x.punct && x.kind !== "neg" && !(x.kind === "pron" && x.pcase === "Nom"));
          const ha = r[0] && r[0].kind === "have" && /^(?:ha|have)$/.ltx(r[0].w) ? r[0] : null;
          if (ha && !r.slice(1, 4).some((x) => (x.an || []).some((a) => a.pos === "V" && a.cell === "PrfPrc")) && r[1] && !r[1].punct && !/^(lyst|det|råd|vondt|godt|travelt)$/.ltx(r[1].w) && t.modal !== "háliidit") {
            const nomP = subj && NBL_SME_PRON[person]?.Nom, subjOut = out.findLast((o) => o.role === "subj" || (nomP && !o.noun && String(o.text || "").toLowerCase() === nomP.toLowerCase()));
            const firstN = r.slice(1).find((x) => (x.an || []).some((a) => a.pos === "N"));
            const pl = r.slice(1).some((x) => x.kind === "num" && x.count > 1) || (!!firstN && nblPlural(firstN));
            if (subjOut && subj && toks.indexOf(subj) < i) { subjOut.text = subjOut.text === "buohkat" ? "buohkain" : NBL_SME_PRON[person].Loc; pm = pl ? "Pl3" : "Sg3"; habit = true; }
            else if (!subj) { for (const n of out.filter((o) => o.noun && o.id && o.text === nblForm(o.id, o.num + "+Nom"))) { n.text = nblForm(n.id, n.num + "+Loc") || n.text; pm = pl ? "Pl3" : "Sg3"; habit = true; } if (!habit && out.length) { const o = out[out.length - 1], w0 = o.text; nblOwnerNames(out, null); if (o.text !== w0) { pm = pl ? "Pl3" : "Sg3"; habit = true; } } }
            if (habit) { haveIdx = toks.indexOf(ha); ha.haveRole = true; }
          } }
        const f = id && nblForm(id, neg ? "Ind+Prs+ConNeg" : `Ind+${tense}+${pm}`);
        if (neg) out.push({ text: NBL_NEG[pm] }); out.push({ text: f || t.modal });
        if (neg && tense === "Prt") out[out.length - 1].text = (id && nblForm(id, "PrfPrc")) || out[out.length - 1].text;
        t.modalSeen = true; continue;
      }
      // bli + partisiippi = passiivi (Han ble valgt = Son válljejuvvui)
      const blib = (t.an || []).find((a) => a.pos === "V" && a.base === "bli");
      if (blib) {
        const nx2 = toks.slice(i + 1).find((x) => !x.punct && x.kind !== "neg");
        // bli + komparatiivi = muutosverbi (Dagene blir lengre = Beaivvit guhkkot)
        const cv = nx2 && NBL_BLI_COMP[nx2.w], cid = cv && nblCandidatesSme(cv);
        if (cid) { const f = nblForm(cid, neg ? (tense === "Prt" ? (NBL_COND ? "Cond+Prs+ConNeg" : "PrfPrc") : "Ind+Prs+ConNeg") : `Ind+${tense}+${p}`); if (f) { if (neg) out.push({ text: NBL_NEG[p] }); out.push({ text: f, verb: true }); nx2.skip = true; continue; } }
        const c2 = nx2 && nx2.w === "lei" && !toks[toks.indexOf(nx2) + 1]?.w?.lmx(/^(deg|meg|seg)$/) ? { id: nblCandidatesSme("dolkat"), sme_lemma: "dolkat", pos: "V" } : nx2 && nx2.w === "født" ? { id: nblCandidatesSme("riegádit"), sme_lemma: "riegádit", pos: "V" } : nx2 && (/^ferdige?$/.ltx(nx2.w) || (!(nx2.an || []).some((a) => a.pos === "V" && a.cell === "PrfPrc") && !(nx2.an || []).some((a) => a.pos === "N" || a.pos === "A"))) && nblCandidates(nx2.w, null)[0];
        if (c2 && c2.pos === "V") {
          const f = nblForm(c2.id, neg ? (tense === "Prt" ? (NBL_COND ? "Cond+Prs+ConNeg" : "PrfPrc") : "Ind+Prs+ConNeg") : `Ind+${tense}+${p}`);
          if (f) { if (neg) out.push({ text: NBL_NEG[p] }); out.push({ text: f, verb: true }); nx2.skip = true; nblGovern(c2.sme_lemma, toks, i); continue; }
        }
        let prt = toks.slice(i + 1).find((x) => !x.punct && x.kind !== "neg" && !(x.kind === "pron" && x.pcase === "Nom") && !x.fixedWord && !((x.an || []).some((a) => a.pos === "A" || a.pos === "Adv") && toks[toks.indexOf(x) + 1] && (toks[toks.indexOf(x) + 1].an || []).some((a) => a.cell === "PrfPrc")));
        if (prt && !(prt.an || []).some((a) => a.pos === "V" && a.cell === "PrfPrc")) { const p2 = toks.slice(i + 1, i + 5).find((x) => !x.punct && (x.an || []).some((a) => a.pos === "V" && a.cell === "PrfPrc") && !(x.an || []).some((a) => a.pos === "N")); if (p2) prt = p2; }
        const pa = prt && (prt.an || []).find((a) => a.pos === "V" && a.cell === "PrfPrc");
        if (pa) {
          const pp = nblPick({ ...prt, an: [pa] }, "V");
          let pf = null;
          if (pp && !neg) { try { pf = all("SELECT surface FROM sme_passive WHERE word_id = ? AND tag = ?", [pp.c.id, `Ind+${tense}+${p}`])[0]?.surface; } catch (e) { /* vanha aineisto */ } }
          if (pp && neg) { try { pf = all("SELECT surface FROM sme_passive WHERE word_id = ? AND tag = ?", [pp.c.id, tense === "Prt" ? (NBL_COND ? "Cond+Prs+ConNeg" : "PrfPrc") : "Ind+Prs+ConNeg"])[0]?.surface; } catch (e) { /* vanha aineisto */ } if (pf) out.push({ text: NBL_NEG[p] }); }
          if (pf) { out.push({ text: pf, verb: true }); prt.skip = true; continue; }
        }
      }
      let pk = nblPick(t, "V");
      if (!pk) { out.push({ text: `[${t.raw}]` }); continue; }
      pk = nblPhrasal3(pk, toks, i, t);
      // Verbi + partikkeli yhtenä (setter seg = čohkkedit, ser på = geahččat): sanakirjassa "sette seg", "se på"
      for (let k = i + 1, n = 0; k < toks.length && n < 2 && !t.phrasal3; k++) {
        const x = toks[k]; if (x.punct) break; n++;
        if (x.kind === "neg" || x.kind === "pron" && x.pcase === "Nom") { n--; continue; }
        // Refleksiivi subjektin persoonassa = seg (jeg setter meg = čohkkedan; yötyö 10.12.)
        const REFL = { __proto__: null, meg: "jeg", deg: "du", oss: "vi", dere: "dere" }, sbjW = toks.slice(0, i).reverse().find((y) => !y.punct && y.kind === "pron")?.w;
        const xw = REFL[x.w] && /^(sette|legge|glede|vaske|forundre|skynde|kle|barbere|gifte|kjede|bekymre|hvile|lene|gjemme|snu|bøye|strekke)$/.ltx(pk.a.base) && (sbjW === REFL[x.w] || toks.slice(i + 1, k).some((y) => y.w === REFL[x.w])) ? "seg" : x.w;
        if (!NBL_PARTICLES.has(xw)) continue;
        // Vi så barna på skolen = oinniimet: kohde on jo verbin ja på-sanan välissä, ei se på = geahččat
        if (xw === "på" && pk.a.base === "se" && toks.slice(i + 1, k).some((y) => y.kind === "pron" && y.pcase !== "Nom" || (y.an || []).some((a) => a.pos === "N") && !(y.an || []).some((a) => a.pos === "A") && !/^(øyeblikk|stund|gang)$/.ltx(y.w))) break;
        const x2 = toks[k + 1] && !toks[k + 1].punct ? toks[k + 1] : null;
        // Kommer du på søndag? = aika, ei ilmaus (komme på = fihttet, muistaa)
        if (xw === "på" && x2 && /^(man|tirs|ons|tors|fre|lør|søn)dag(er|en)?$|^(kvelden|morgenen|ettermiddagen|formiddagen|natta|natten|dagen|vinteren|sommeren|våren|høsten|julaften|nyttårsaften)$/.ltx(x2.w)) break;
        // komme til møtet, komme på skolen = boahtit + illatiivi (ei beassat, fihttet)
        if (pk.a.base === "komme" && x2 && (xw === "til" && x2.w !== "å" || xw === "på" && /^(skolen|skole|jobb|jobben|arbeid|arbeidet|besøk|møtet|møte|kafe|kafeen|festen|fest|kurset|kurs|butikken)$/.ltx(x2.w))) { const id = nblCandidatesSme("boahtit"); if (id) pk = { a: pk.a, c: { id, sme_lemma: "boahtit", pos: "V" } }; break; }
        const c3 = x2 && nblCandidates(`${pk.a.base} ${xw} ${x2.w}`, "V")[0];
        if (c3) { pk = { a: pk.a, c: c3 }; x.skip = true; x2.skip = true; x2.prepCase = null; break; }
        const c = nblCandidates(`${pk.a.base} ${xw}`, "V")[0];
        if (c) { pk = { a: pk.a, c }; x.skip = true; if (x.prep) { const j = toks.findIndex((y, m) => m > k && y.prepCase); if (j > 0) { toks[j].prepCase = null; toks[j].post = ""; } } }
        break;
      }
      if (pk.a.base === "bruke" && toks[i + 1]?.w === "å") { const id = nblCandidatesSme("lávet"); if (id) { pk = { a: pk.a, c: { id, sme_lemma: "lávet", pos: "V" } }; t.chosen = pk.c; } }
      if (NBL_VERB_PREF[pk.a.base] && !nblOwnPick(t, pk) && !(pk.a.base === "trenge" && toks.slice(i + 1, i + 4).some((x) => /^(seg|gjennom|inn|fram|frem|igjennom)$/.ltx(x.w || "")))) {
        const sbj = toks.slice(0, i).reverse().find((x) => !x.punct && (x.an || []).some((a) => a.pos === "N"));
        const want = pk.a.base === "ringe" && sbj && /^(mobil|telefon|klokk|bjell|kirkeklokk|vekkerklokk)/.ltx(sbj.w) ? "čuodjat" : NBL_VERB_PREF[pk.a.base], c = nblCandidates(pk.a.base, "V").find((r) => r.sme_lemma === want) || (nblCandidatesSme(want) ? { id: nblCandidatesSme(want), sme_lemma: want, pos: "V" } : null);
        if (c) { pk = { a: pk.a, c }; t.chosen = c; }
      }
      motion = NBL_MOTION.has(pk.a.base) || pk.c.sme_lemma === "bidjat";
      pk = nblOwn(t, nblTransFix(pk, toks, i, !t.passive)); t.chosen = pk.c;
      nblGovern(pk.c.sme_lemma, toks, i);
      let form;
      if (neg) { out.push({ text: NBL_NEG[p] }); form = nblForm(pk.c.id, tense === "Prt" ? (NBL_COND ? "Cond+Prs+ConNeg" : "PrfPrc") : "Ind+Prs+ConNeg"); }
      else if (t.passive) {
        let pf = null;
        try { pf = all("SELECT surface FROM sme_passive WHERE word_id = ? AND tag = ?", [pk.c.id, `Ind+${tense}+Sg3`])[0]?.surface; } catch (e) { /* vanha aineisto */ }
        // Digitale verktøy brukes = geavahuvvojit (B170-253)
        // hvordan dette brukes = yksikkö
        const ed = toks.slice(0, i).reverse().find((x) => !x.punct && !x.passive && x.w !== "og" && x.kind !== "neg");
        form = pf && p === "Pl3" && ed?.w !== "dette" ? pf.replace(/uvvo$/, "uvvojit").replace(/uvvui$/, "uvvojedje") : pf || nblForm(pk.c.id, `Ind+${tense}+Pl3`);
      } else form = nblForm(pk.c.id, `Ind+${tense}+${p}`);
      out.push({ text: form || pk.c.sme_lemma, verb: true });
      continue;
    }
    // Infinitiivi tai partisiippi apuverbin jälkeen
    if (t.kind === "be" && verbSeen) { out.push({ text: t.prfOnly || t.tense === "PrfPrc" ? "leamaš" : "leat" }); continue; }
    if (t.kind === "have" && verbSeen) { out.push({ text: t.prfOnly ? "leamaš" : "leat" }); continue; }
    // modaali + -s-passiivi = passiivin infinitiivi (må sendes = ferte sáddejuvvot)
    if (verbSeen && t.passive && toks.slice(0, i).reverse().find((x) => !x.punct && x.kind !== "neg" && !(x.kind === "pron" && x.pcase === "Nom"))?.kind === "modal") {
      const pv = nblPick(t, "V");
      let pf = null; if (pv) { try { pf = all("SELECT surface FROM sme_passive WHERE word_id = ? AND tag = 'Inf'", [pv.c.id])[0]?.surface; } catch (e) { /* vanha aineisto */ } }
      if (pf) { out.push({ text: pf }); continue; }
    }
    // modaali + bli + partisiippi = passiivin infinitiivi (kan bli stengt = sáhttá giddejuvvot)
    if (verbSeen && (t.an || []).some((a) => a.pos === "V" && a.base === "bli" && a.cell === "Inf")) {
      const prt = toks.slice(i + 1).find((x) => !x.punct && x.kind !== "neg");
      if (prt && NBL_BLI_COMP[prt.w] && nblCandidatesSme(NBL_BLI_COMP[prt.w])) { out.push({ text: NBL_BLI_COMP[prt.w] }); prt.skip = true; continue; }  // kan bli bedre = sáhttá buorránit
      const pa = prt && (prt.an || []).find((a) => a.pos === "V" && a.cell === "PrfPrc") && !(prt.an || []).some((a) => a.pos === "A");
      const pp = pa && nblPick({ ...prt, an: [(prt.an || []).find((a) => a.pos === "V" && a.cell === "PrfPrc")] }, "V");
      let pf = null; if (pp) { try { pf = all("SELECT surface FROM sme_passive WHERE word_id = ? AND tag = 'Inf'", [pp.c.id])[0]?.surface; } catch (e) { /* vanha aineisto */ } }
      if (pf) { out.push({ text: pf }); prt.skip = true; continue; }
    }
    let vAn = (t.an || []).find((a) => a.pos === "V" && /^(Inf|PrfPrc)$/.ltx(a.cell));
    if (vAn && vAn.cell === "PrfPrc" && (t.an || []).some((a) => a.pos === "A") && prevwIsBe(toks, i)) vAn = null;  // Skinnet er lyst = Náhkki lea čuovgat (adjektiivi)
    const pvv = toks.slice(0, i).reverse().find((x) => !x.punct && !x.skip && x.kind !== "neg" && !(x.kind === "pron" && x.pcase === "Nom"));
    const infOk = vAn && !((t.an || []).some((a) => a.pos === "N") && nblNounSlot(toks, i)) && (vAn.cell === "PrfPrc" ? (t.prfOnly || !(t.an || []).some((a) => a.pos === "N") || (!!pvv && (pvv.kind === "have" || pvv.kind === "be" || (pvv.an || []).some((a) => a.base === "bli")))) : !!pvv && (pvv.kind === "modal" || pvv.w === "å" || pvv.w === "la" || pvv.kind === "have" || pvv.w === "kan"));
    if (vAn && verbSeen && (infOk || !(t.an || []).some((a) => a.pos === "N")) && !((t.an || []).some((a) => a.pos === "N") && nblNounSlot(toks, i)) && !(t.an || []).some((a) => a.pos === "N" && t.prepCase)) {
      let pk = nblPick({ ...t, an: [vAn] }, "V") || nblPick(t, "V");
      if (pk) {
        pk = nblPhrasal3(pk, toks, i, t);
        for (let k = i + 1; k < toks.length && k <= i + 2 && !t.phrasal3; k++) {
          const x = toks[k]; if (x.punct) break;
          if (!NBL_PARTICLES.has(x.w)) continue;
          const c = nblCandidates(`${pk.a.base} ${x.w}`, "V")[0];
          if (c) { pk = { a: pk.a, c }; x.skip = true; t.chosen = c; if (x.prep) x.prep = null; }
          break;
        }
        motion = NBL_MOTION.has(pk.a.base); pk = nblTransFix(pk, toks, i, !toks.slice(i + 1).some((x) => !x.punct && !x.fixedWord && ((x.an || []).some((a) => a.pos === "N") || x.kind === "pron" || x.kind === "dem" || (!(x.an || []).length && x.w.length >= 5)))); nblGovern(pk.c.sme_lemma, toks, i);
        // være + partisiippi = passiivi (er funnet = leat gávdnon, er ikke kartlagt = eai leat kártejuvvon); intransitiiveilla ei passiivia
        if (vAn.cell === "PrfPrc" && !t.prfOnly && !(t.an || []).some((a) => a.pos === "A")) {
          const aux = toks.slice(0, i).reverse().find((x) => x.kind === "be" || x.kind === "have" || x.kind === "modal" || (x.an || []).some((a) => a.pos === "V" && a.base === "bli"));
          if (aux && aux.kind === "be" && !toks.slice(toks.indexOf(aux) + 1, i).some((x) => x.w === "og" || x.punct || x.clauseWord)) {
            let pf = null; try { pf = all("SELECT surface FROM sme_passive WHERE word_id = ? AND tag = 'PrfPrc'", [pk.c.id])[0]?.surface; } catch (e) { /* vanha aineisto */ }
            if (pf) { out.push({ text: pf }); continue; }
          }
        }
        t.infOut = vAn.cell === "Inf"; out.push({ text: nblForm(pk.c.id, t.prfOnly || vAn.cell === "PrfPrc" ? "PrfPrc" : "Inf") || pk.c.sme_lemma }); continue; }
    }
    if (t.w === "å") continue;  // infinitiivin merkki
    // Käskymuoto lauseen alussa (Kom hit!)
    const imp = (t.an || []).find((a) => a.pos === "V" && a.cell === "Imp");
    if (imp && !verbSeen && out.every((o) => o.punct) && !(toks[i + 1]?.kind === "be" && (t.an || []).some((a) => a.pos === "N"))) {  // Film er bra: substantiivi, ei käsky
      let pk = nblPick({ ...t, an: [imp] }, "V") || nblPick(t, "V"); verbSeen = true; firstVerb = out.length;
      if (pk && NBL_VERB_PREF[imp.base] && !nblOwnPick(t, pk)) { const id = nblCandidatesSme(NBL_VERB_PREF[imp.base]); if (id) pk = { a: imp, c: { id, sme_lemma: NBL_VERB_PREF[imp.base], pos: "V" } }; }
      // Käsky + partikkeli (Se på bildet! = Geahča gova!, Hør på meg! = Guldal mu!)
      if (pk) { pk = nblPhrasal3(pk, toks, i, t);
        if (!t.phrasal3) { const x = toks.slice(i + 1).find((y) => !y.punct && !(y.kind === "pron" && y.pcase === "Acc" && /^(deg|dere)$/.ltx(y.w)));
          if (x && NBL_PARTICLES.has(x.w)) { const c = nblCandidates(`${imp.base} ${x.w}`, "V").find((r) => r.pos === "V"); if (c) { pk = { a: imp, c }; x.skip = true; x.prep = null; t.chosen = c; const rf = toks.slice(i + 1, toks.indexOf(x)).find((y) => y.kind === "pron" && /^(deg|dere)$/.ltx(y.w)); if (rf) rf.skip = true; } } } }
      if (pk) { pk = nblOwn(t, nblTransFix(pk, toks, i, false)); t.chosen = pk.c; nblGovern(pk.c.sme_lemma, toks, i); motion = NBL_MOTION.has(pk.a.base) || pk.c.sme_lemma === "bidjat"; t.imperative = true;
        // Kieltävä käsky: Glem ikke å ringe, Kjør ikke så fort, Bry deg ikke = Ale vajálduhte, Ale vuoje (kielto katosi ennen 25.12.)
        const ng = toks.slice(i + 1, i + 3).find((y, q) => y.kind === "neg" && !y.fixed && !y.skip && (q === 0 || /^(deg|dere|meg|den|det)$/.ltx(toks[i + 1].w)));
        if (ng) { ng.skip = true; out.push({ text: "ale" }); }
        out.push({ text: ng && nblForm(pk.c.id, "Imprt+ConNeg") || nblForm(pk.c.id, "Imprt+Sg2") || pk.c.sme_lemma }); continue; }
    }
    // Nominit
    const predicative = prevwIsBe(toks, i) || (i >= 2 && toks[i - 1].kind === "pron" && toks[i - 1].pcase === "Nom" && toks[i - 2].kind === "be") || (i >= 2 && toks[i - 1].w === "det" && toks[i - 2].kind === "be") || (/^(blir|ble|bli|blitt)$/.ltx(toks.slice(0, i).reverse().find((x) => !x.punct)?.w || "") && (t.an || []).some((a) => a.pos === "A" && a.cell === "Comp")) || (toks.slice(0, i).reverse().find((x) => !x.punct)?.w === "ikke" && toks.slice(0, i).some((x) => x.kind === "be"));
    const nxN = toks[i + 1] && !toks[i + 1].punct && (toks[i + 1].an || []).some((a) => a.pos === "N");
    // Hakasulkeisiin jäävä tuntematon sana on useimmiten substantiivi (ny kvadrokopter = ođđa [kvadrokopter])
    const nu = toks[i + 1], nxU = !!nu && !predicative && !nu.punct && !nu.kind && !nu.fixed && !nu.skip && !(nu.an || []).length && /^\p{L}{3,}$/u.ltx(nu.raw || "") && !nblCandidates(nu.w).length;
    const sarja = !predicative && nblOnAdj(t) ? nblAdjSarja(toks, i) : 0;  // store og fine bøker, unge svarte biler: ensimmäinenkin on määrite
    const nAn = ((predicative || nxN || nxU || sarja) && (t.an || []).find((a) => a.pos === "A")) || (t.an || []).find((a) => a.pos === "N" && a.base === t.w) || (t.an || []).find((a) => a.pos === "N") || (t.an || []).find((a) => a.pos === "A");
    if (nAn || !t.an?.length) {
      const nx = toks[i + 1];
      const attr = nAn && nAn.pos === "A" && nx && !nx.punct && ((nx.an || []).some((a) => a.pos === "N") || (!(nx.an || []).length && nx.w.length >= 7 && !!nblCompound(nx.w)) || nxU || sarja || (toks[i - 1]?.kind === "num" && toks[i + 2]?.countGen)
        || !!(nx && nx.fixed == null && !/^(?:rett|proper|right|just|rundt)$/iu.test(t.raw || t.w || "") && (nx.an || []).some((a) => a.pos === "A") && toks[i + 2] && !toks[i + 2].punct && (toks[i + 2].an || []).some((a) => a.pos === "N") && !(toks[i + 2].an || []).some((a) => a.pos === "V")));
      // Komparatiivi ja superlatiivi (bedre = buoret, største = stuorámus)
      const cmp = (t.an || []).find((a) => a.pos === "A" && /^(Comp|Sup)/.ltx(a.cell || "")) || (attr && { __proto__: null, beste: { base: "god", pos: "A", cell: "Superl" }, verste: { base: "dårlig", pos: "A", cell: "Superl" } }[t.w]);
      const pw = toks.slice(0, i).filter((x) => !x.punct).slice(-2), denSup = cmp && /^Sup/.ltx(cmp.cell) && !attr && pw.length === 2 && /^(den|det|de|§?\+?the)$/.ltx(pw[1].w) && pw[0].kind === "be";  // Hun er den eldste = boarrásamos
      if (cmp && (predicative || attr || denSup || nx?.w === "enn" || /^(enda|mye|litt|stadig|aller)$/.ltx(toks[i - 1]?.w || ""))) {
        const pk2 = nblPick({ ...t, w: cmp.base, an: [{ ...cmp, cell: "Pos" }] }, "A");
        const f = pk2 && nblForm(pk2.c.id, (/^Sup/.ltx(cmp.cell) ? "Superl" : "Comp") + (attr ? "+Attr" : "+Sg+Nom"));
        if (f) { t.cands = pk2.c ? [pk2.c] : []; t.chosen = pk2.c; out.push({ text: f }); continue; }
      }
      const tt = nAn && nAn.pos === "N" && nAn.base === t.w && (t.an || []).length > 1 ? { ...t, an: [nAn] } : t;
      const pk = nblPick(tt, nAn ? nAn.pos : null);
      if (tt !== t) { t.cands = tt.cands; t.chosen = tt.chosen; }
      if (!pk && /^\p{Lu}/u.ltx(t.raw)) {
        const nm = nblCandidates(t.raw, "N")[0];
        const f = nm && t.prepCase && nblForm(nm.id, "Sg+" + t.prepCase);
        out.push({ text: (f || (nm ? nm.sme_lemma : t.raw)) + (t.post ? " " + t.post : ""), noun: true }); continue;
      }
      if (!pk) { out.push({ text: `[${t.raw}]` }); continue; }
      if (attr) { out.push({ text: nblForm(pk.c.id, "Attr") || LAUSE_ATTR[pk.c.sme_lemma] || pk.c.sme_lemma }); continue; }
      if (pk.c.pos !== "N" && pk.c.pos !== "A") { if (pk.c.pos === "V" || ((t.an || []).length && (t.an || []).every((a) => a.pos === "V"))) t.infOut = true; out.push({ text: pk.c.sme_lemma }); continue; }
      const pnum = toks.slice(0, i).reverse().find((x) => !x.punct && !x.skip);
      const num = pnum && pnum.kind === "num" && pnum.count > 1 ? "Sg" : t.forcePl || /^Pl/.ltx(pk.a.cell || "") ? "Pl" : "Sg";
      const pn = t.prepFrom && NBL_PREP_NOUN[`${t.prepFrom}|${pk.c.sme_lemma}`];
      if (!pn && t.prepFrom === "på" && /giella$/.ltx(pk.c.sme_lemma) && !t.lockCase) { t.prepCase = "Ill"; t.post = ""; t.pnDone = true; }
      if (pn && !t.lockCase) { const [c2, p2] = pn.split(" "); t.prepCase = c2; t.post = p2 || ""; t.pnDone = true; }
      if (!t.pnDone && t.prepFrom === "på" && (t.prepCase === "Loc" || t.prepCase === "Ill") && !t.post && !/place/.ltx(pk.c.sem || "") && NBL_ON_TOP.test(pk.c.sme_lemma)) { t.post = t.prepCase === "Ill" ? "ala" : "alde"; t.prepCase = "Gen"; }
      const lastV = toks.slice(0, i).reverse().find((x) => !x.punct && (x.kind === "be" || x.kind === "have" || (x.an || []).some((a) => a.pos === "V") && !x.fixed && x.kind !== "modal" && !x.article && !x.skip && !(x.prepCase || x.gen) && !(haveIdx >= 0 && toks.indexOf(x) > haveIdx && NBL_SRC !== "eng" && nblOnAdj(x) && (toks[toks.indexOf(x) + 1] === t || nblOnAdj(toks[toks.indexOf(x) + 1])))));  // Har du varm mat?: varm on tässä määrite
      const afterBe = !!lastV && lastV.kind === "be";
      let cs = t.subjQ ? "Nom" : t.gen ? "Gen" : t.prepCase || t.govCase || (t.subjAfter ? "Nom" : null) || (!verbSeen && toks.slice(0, i).some((x) => x.infOut) ? "Acc" : null) || (toks.slice(0, i).some((x) => x.progV) ? "Acc" : null) || (verbSeen && lastV && !afterBe && !t.haveRole && (haveIdx < 0 || (toks.indexOf(lastV) > haveIdx && lastV.kind !== "have" && lastV.kind !== "modal")) ? "Acc" : null) || (verbSeen && !t.haveRole && haveIdx < 0 && !toks.slice(0, i).some((x) => x.kind === "be") ? "Acc" : "Nom");
      if (t.countGen && (cs === "Nom" || cs === "Acc")) { out.push({ text: (nblForm(pk.c.id, "Sg+Gen") || pk.c.sme_lemma).replace(t.supOld || "\0", t.supStem || ""), noun: true, id: pk.c.id, num: "Sg" }); continue; }
      if (pk.c.pos === "A" && cs === "Acc") cs = "Nom";
      // Predikatiivi monikollisen subjektin kanssa: Barna er store = Mánát leat stuorrát
      const plSubj = /^(Pl|Du)/.ltx(person || "");
      if (pk.c.pos === "A" && predicative && plSubj && cs === "Nom") {
        // Barna er små / tunge = smávvát, lossadat (ei vertailumuodon sana smávit, losit); trætte, tired = váiban (ei taivu)
        const po = { __proto__: null, "smávit": "smávis", losit: "lossat" }[pk.c.sme_lemma], pi = po && all("SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = 'A'", [po])[0]?.id;
        const f2 = pk.c.sme_lemma === "váiban" ? "váiban" : nblForm(pi || pk.c.id, "Pl+Nom"); if (f2) { out.push({ text: f2, noun: true, id: pk.c.id, num: "Pl" }); continue; } }
      const f = (pk.mod ? pk.mod.toLowerCase() : "") + ((cs === "Ess" && nblForm(pk.c.id, "Ess")) || nblForm(pk.c.id, `${num}+${cs}`) || nblForm(pk.c.id, `Sg+${cs}`) || nblForm(pk.c.id, `Pl+${cs}`) || pk.c.sme_lemma);
      out.push({ text: (t.supStem ? f.replace(t.supOld, t.supStem) : f) + (t.post ? " " + t.post : ""), noun: true, id: pk.c.id, num, sem: pk.c.sem });
      for (let q = out.length - 2; q >= 0 && q >= out.length - 3; q--) if (out[q].dem) {
        out[q].text = num === "Pl" ? ({ __proto__: null, Nom: "dát", Acc: "dáid", Gen: "dáid", Loc: "dáin", Com: "dáiguin", Ill: "dáidda" }[cs] || "dát")
          : cs === "Nom" ? "dát" : cs === "Com" ? "dáinna" : "dán";
        if (out[q].far) out[q].text = num === "Pl" ? ({ __proto__: null, Nom: "dat", Acc: "daid", Gen: "daid", Loc: "dain", Com: "daiguin", Ill: "daidda" }[cs] || "dat")
          : cs === "Nom" ? "dat" : cs === "Com" ? "dainna" : "dan";  // dainna boarrásiin
        out[q].dem = false;
      }
      continue;
    }
    const pk = nblPick(t, null);
    if (pk && (t.an || []).some((a) => a.pos === "V" && a.cell === "Inf")) t.infOut = true;
    out.push({ text: pk ? pk.c.sme_lemma : `[${t.raw}]` });
  }
  toks.__person = person;
  nblKeepNeg(toks, out);
  // Käänteinen sanajärjestys (Hvor bor du? I dag går jeg): subjektipronomini heti verbin jälkeen siirtyy verbin eteen
  if (firstVerb > 0) {
    const k = out.findIndex((o, n) => n > firstVerb && !o.punct), v = out[firstVerb];
    if (k > 0 && out[k].role === "subj" && v && !v.punct) { const [sj] = out.splice(k, 1); out.splice(firstVerb, 0, sj); }
  }
  // Kyllä/ei-kysymys: verbi edellä (Kommer du?) -> -go verbiin (Boađátgo don?)
  if (question && firstVerb === 0 && out[0] && !out[0].punct && !toks.relHave) out[0].text += "go";
  let s = "";
  for (const o of out) {
    if (o.punct) { s += /^[.,;:!?)]/.ltx(o.punct) ? o.punct : " " + o.punct; continue; }
    if (o.text) s += (s ? " " : "") + o.text;
  }
  s = s.lrp(/\s+/g, " ").trim().lrp(/(?<!\p{L})([Bb])uorre (?=ođđasa?(at|iid)(?!\p{L}))/gu, (m, b, e) => `${b}${e === "at" ? "uorit" : "uriid"} `);  // good news = buorit ođđasat
  return s.charAt(0).toUpperCase() + s.slice(1);
}
const nblPlural = (x) => { const n = (x.an || []).filter((a) => a.pos === "N"); return n.length > 0 && n.every((a) => /^Pl/.ltx(a.cell)); };
// Edeltävä sana estää verbitulkinnan: luvun, preposition, omistus- tai osoittavan pronominin tai artikkelin jälkeen substantiivi
function nblNounSlot(toks, i) {
  const p = toks.slice(0, i).reverse().find((x) => !x.punct);
  const pp = p && toks[toks.indexOf(p) - 1];
  if (p && p.kind === "poss" && pp && !pp.punct && (pp.an || []).some((a) => a.pos === "N" && /Def/.ltx(a.cell || ""))) return false;  // Mora mi bor: ei substantiivipaikka
  if (p && !p.punct && (p.an || []).some((a) => a.pos === "A") && !(p.an || []).some((a) => a.pos === "V" || a.pos === "N")) return true;  // månedlige møter: adjektiivin jälkeen substantiivi
  return !!p && (p.kind === "num" || !!p.prep || p.kind === "poss" || p.kind === "dem" || p.article || /^(en|ei|et|dette|denne|disse|mange|noen|hver|hvert|siste|første|neste|forrige|ny|nye|god|gode|stor|store)$/.ltx(p.w) && !p.kind);
}
function prevwIsBe(toks, i) { const p = toks.slice(0, i).reverse().find((x) => !x.punct && !/^(veldig|svært|ganske|så|godt|for|altfor|helt|ikke|også|nok|litt)$/.ltx(x.w)); return !!p && p.kind === "be"; }  // Vi er veldig glade = Mii leat hui ilolaččat
// Lisärektiot Lauseeseen: ro båten = sugadit fatnasiin, kjøre bil = vuodjit biillain
const NBL_GOV_EXTRA = { __proto__: null, geahččat: ["Ill", /^(se|ser|så|sett|sjå)$/, "på", "P", true], geahčastit: ["Ill", /^(se|ser|så|sett|sjå|kikke|kikket|kikker)$/, "på", "P", true], deaivvadit: ["Com", /^møt/, "", "", true], riŋget: ["Ill", null, ""], jurddašit: ["Gen birra", null, "på"], sugadit: ["Com", null, "", "N"], suhkat: ["Com", null, "", "N"], vuodjit: ["Com", null, "", "N"], jápmit: ["Ill", null, "av"], ballat: ["Loc", null, "for"], dolkat: ["Loc", null, "av"], illudit: ["Ill", null, "til"], beroštit: ["Loc", null, "om"], vástidit: ["Ill", /^(?:svar|svare|svarer|svarte|svart)$/, "på", "", true] };
// Verbin rektio (app.js NOB_GOV: liikot + illatiivi, vuordit + akkusatiivi; norjan oma prepositio pois)
function nblGovern(lemma, toks, i) {
  // svare på brevet = reivii, mutta på møtet, på en time = paikka tai aika
  const ex = lemma === "vástidit" && !/ på (?:(?:det|dette|den|de|en|et|ei|alle|mine?|mitt|dine?|ditt|hans|hennes|\p{L}+e) )*(?:det|dette|\p{L}*(?:spørsmål|brev|melding|post|mail|undersøkels|kritikk|oppgav|henvendels|invitasjon|telefon|tekst|beskjed|søknad|anrop)\p{L}*)(?!\p{L})/u.ltx(toks.slice(i).map((x) => ` ${x.w || ""}`).join("")) ? null : NBL_GOV_EXTRA[lemma];
  const g = (ex && ex[4] && ex[1] && toks[i] && ex[1].test(toks[i].w) ? ex : null) || (typeof NOB_GOV !== "undefined" && NOB_GOV[lemma]) || ex;
  if (!g) return;
  const [cs0, nobRe, prep, only, strict] = g;
  if (strict && nobRe && toks[i] && !nobRe.test(toks[i].w)) return;
  const [cs, gpost] = cs0.split(" ");
  for (let k = i + 1; k < toks.length; k++) {
    if (only === "N" && toks[k].kind === "pron" && toks[k].pcase === "Acc") return;
    if (only === "P" && !toks[k].punct && !(toks[k].kind === "pron" || toks[k].w === prep || toks[k].kind === "neg")) return;
    const x = toks[k];
    if (x.punct || NBL_CLAUSE[x.w] !== undefined) break;
    if (prep && x.w === prep && x.prep) { x.govDrop = true; continue; }
    if (x.w === "å" || ((x.an || []).some((a) => a.pos === "V" && a.cell === "Inf") && !(x.an || []).some((a) => a.pos === "N"))) return;  // liker å lese bøker: rektio ei ulotu infinitiivin objektiin
    if (x.kind === "pron" && k === i + 1 && (x.w === "seg" || (/^(meg|deg|oss|dere)$/.ltx(x.w) && toks.slice(0, i).some((y) => y.kind === "pron" && y.pcase === "Nom" && y.person === x.person)))) continue;  // refleksiivi
    if ((x.kind === "pron" && x.pcase === "Acc") || x.allPron) { x.prepCase = cs; x.govPron = true; if (gpost) x.post = gpost; return; }
    { const F = x.fixedWord && !x.demAttr && !gpost && ({ __proto__: null, dán: { Ill: "dása", Loc: "dás", Com: "dáinna" }, dáid: { Ill: "dáidda", Loc: "dáin", Com: "dáiguin" } })[x.fixed]; if (F && F[cs]) { x.fixed = F[cs]; return; } }  // liker ikke dette = in liiko dása
    if (x.kind === "dem" && x.demAttr && lemma === "liikot" || lemma === "vástidit" && /^(?:det|den|dette|denne|de|disse)$/.ltx(x.w || "") && toks[k + 1] && !toks[k + 1].punct && (toks[k + 1].an || []).some((a) => a.pos === "N" || a.pos === "A")) continue;  // liker den bilen = liikon dan biilii: sija substantiivista
    if (/^(det|den|dette)$/.ltx(x.w)) { x.govCase = cs; if (gpost) x.post = gpost; return; }
    if (x.gen) continue;  // genetiiviattribuutti: rektio pääsanalle
    if ((x.an || []).some((a) => a.pos === "A") && toks[k + 1] && !toks[k + 1].punct && (toks[k + 1].an || []).some((a) => a.pos === "N")) continue;  // attribuutti
    if ((x.an || []).some((a) => a.pos === "N") || (!x.an?.length && x.w.length >= 7)) {
      if (lemma === "jearrat" && /^(§\+?)?(spørsmål|spørsmålet|spørsmålene|question|questions)$/.ltx(x.w)) return;  // jearai gažaldaga (kysymys objektina, ei lokatiivi)
      if (!x.prepCase || x.govDropTarget || (gpost && x.prepFrom === prep)) { x.govCase = cs; if (gpost) { x.prepCase = cs; x.post = gpost; } }
      const og = toks[k + 1], y = toks[k + 2];  // rinnastus: kaffe og te = gáfii ja deajii
      if (og && /^(og|eller)$/.ltx(og.w) && y && !y.punct && (y.an || []).some((a) => a.pos === "N") && !y.prepCase) { y.govCase = cs; if (gpost && x.post) { x.post = ""; y.prepCase = cs; y.post = gpost; } }
      return;
    }
  }
}
// Intransitiivi -> transitiivi, kun suora objekti seuraa (øke bevilgninger = lasihit juolludusaid)
const NBL_BLI_COMP = { __proto__: null, lengre: "guhkkut", lenger: "guhkkut", kortere: "oandut", større: "stuorrut", mindre: "unnut", bedre: "buorránit", varmere: "liegganit", mørkere: "sevnnjodit", lysere: "čuvggodit", eldre: "boarásmuvvat" };
const NBL_TRANS = { __proto__: null, máhccat: "máhcahit", goikat: "goikadit", suddat: "suddadit", buollit: "boaldit", jorrat: "jorahit", bisánit: "bissehit", lihkadit: "lihkahit", čuožžilit: "čuožžilahttit", galbmot: "galmmihit", lassánit: "lasihit", unnot: "unnidit", rievdat: "rievdadit", álgit: "álggahit", ovdánit: "ovddidit", buorránit: "buoridit", nohkat: "loahpahit", jávkat: "jávkadit" };
// Kolmen sanan verbi-ilmaus sanakirjasta (ta vare på = áimmahuššat, holde ut = ceavzit)
const NBL_PHRASAL_PREF = { __proto__: null, "ta vare på": "áimmahuššat", "sette pris på": "árvvusatnit", "gi opp": "luohpat", "legge merke til": "fuomášit", "ta del i": "oassálastit", "få tak i": "fidnet", "gjøre narr av": "hárdet", "ha lyst på": "háliidit", "være med": "searvat" };
function nblPhrasal3(pk, toks, i, t) {
  if (!pk) return pk;
  const r = toks.slice(i + 1).filter((x) => !x.punct && x.kind !== "neg" && !(x.kind === "pron" && x.pcase === "Nom")).slice(0, 2);
  if (r.length < 2 || r[0].kind === "pron" || r[0].w === "å") return pk;
  // Sanakirjasta puuttuvat verbi-ilmaukset (legge til rette for = láhčit, sette i gang = álggahit)
  const FORCE = { __proto__: null, "se frem til": "illudit", "se fram til": "illudit", "legge til rette": "láhčit", "sette i gang": "álggahit", "ta i bruk": "váldit atnui", "gi uttrykk": "cealkit" };
  for (const b of [pk.a.base, ...(t.an || []).filter((a) => a.pos === "V").map((a) => a.base)]) {
    const k2 = `${b} ${r[0].w} ${r[1].w}`, lem = FORCE[k2], id = lem && !/ /.ltx(lem) && nblCandidatesSme(lem);
    if (id) { r.forEach((x) => { x.skip = true; x.prep = null; x.fixed = ""; x.fixedWord = true; }); t.phrasal3 = true; const nx = toks[toks.indexOf(r[1]) + 1]; if (nx && /^(for|med)$/.ltx(nx.w)) { nx.skip = true; nx.prep = null; nx.fixed = ""; nx.fixedWord = true; const n2 = toks[toks.indexOf(nx) + 1]; if (n2 && lem === "láhčit") { n2.prepCase = "Ill"; n2.lockCase = true; } }
      if (lem === "illudit") { const n3 = toks.slice(toks.indexOf(r[1]) + 1).find((x) => !x.punct && ((x.an || []).some((a) => a.pos === "N") || x.kind === "pron")); if (n3) { n3.prepCase = "Ill"; n3.lockCase = true; if (n3.kind === "pron") n3.pcase = "Acc"; } } const c = { id, sme_lemma: lem, pos: "V" }; t.chosen = c; return { a: pk.a, c }; }
  }
  let key = null, cs = [];
  for (const b of [pk.a.base, ...(t.an || []).filter((a) => a.pos === "V").map((a) => a.base)]) {
    const k2 = `${b} ${r[0].w} ${r[1].w}`, c2 = nblCandidates(k2, "V").filter((c) => c.pos === "V");
    if (c2.length) { key = k2; cs = c2; break; }
  }
  if (!cs.length) return pk;
  const c = (NBL_PHRASAL_PREF[key] && cs.find((x) => x.sme_lemma === NBL_PHRASAL_PREF[key])) || cs[0];
  r.forEach((x) => { x.skip = true; x.prep = null; x.fixed = ""; x.fixedWord = true; }); t.phrasal3 = true; t.chosen = c; t.cands = cs;
  return { a: pk.a, c };
}
const NBL_INTRANS = { __proto__: null, máhcahit: "máhccat", bissehit: "bissánit", álggahit: "álgit", lasihit: "lassánit", rievdadit: "rievdat", loahpahit: "nohkat", unnidit: "unnot" };
function nblTransFix(pk, toks, i, allowIntrans) {
  // Transitiivi ilman objektia -> intransitiivi (Når begynner skolen? = Goas álgá skuvla?)
  const il = allowIntrans && pk && NBL_INTRANS[pk.c.sme_lemma];
  if (il) {
    const rest = []; for (const x of toks.slice(i + 1)) { if (x.punct || x.clauseWord || NBL_CLAUSE[x.w] !== undefined) break; rest.push(x); }
    const obj = rest.some((x) => !/^(klokka|klokken|kl)$/.ltx(x.w || "") && !x.subjAfter && !x.prepCase && !x.prep && !x.fixedWord && ((x.an || []).some((a) => a.pos === "N") || (!(x.an || []).length && x.w.length >= 6) || (x.kind === "pron" && x.pcase === "Acc") || x.kind === "dem" || /^(det|den|dem|dette|denne)$/.ltx(x.w) || x.w === "å"));
    const afterPrep = rest.some((x, n) => n > 0 && rest[n - 1].prep);
    if (!obj || (rest.length && rest.every((x) => x.subjAfter || x.prep || x.fixedWord || (rest[rest.indexOf(x) - 1] || {}).prep))) { const id = nblCandidatesSme(il); if (id && !afterPrep || id && !obj) return { ...pk, c: { id, sme_lemma: il, pos: "V" } }; }
    return pk;
  }
  if (pk && pk.c.sme_lemma === "čuojahit" && /^ring/.ltx(toks[i]?.w || "")) {  // ringte mora si = riŋgii iežas etnii
    const nx = toks.slice(i + 1).find((x) => !x.punct && x.kind !== "neg" && !(x.kind === "pron" && x.pcase === "Nom"));
    const hum = nx && ((nx.kind === "pron" && nx.pcase === "Acc") || nx.kind === "poss" || nx.fixed === "iežas" || (() => { const c = (nx.an || []).find((a) => a.pos === "N"); const cc = c && nblCandidates(c.base, "N")[0]; return cc && NBL_HUMAN.test(cc.sme_lemma); })());
    if (hum) { const id = nblCandidatesSme("riŋget"); if (id) return { ...pk, c: { id, sme_lemma: "riŋget", pos: "V" } }; }
    return pk;
  }
  if (pk && pk.c.sme_lemma === "sámástit") {  // snakker svensk = hállat ruoŧagiela (sámástit = puhua saamea)
    const nx = toks.slice(i + 1).find((x) => !x.punct && x.kind !== "neg" && !(x.kind === "pron" && x.pcase === "Nom") && !x.fixedWord);
    if (nx && ((!nx.prep && ((nx.an || []).some((a) => a.pos === "N") || nx.smeId)) || /^(med|om|til)( |$)/.ltx(nx.w) || (nx.kind === "pron" && nx.pcase === "Acc"))) { const id = nblCandidatesSme("hállat"); if (id) return { ...pk, c: { id, sme_lemma: "hállat", pos: "V" } }; }
    return pk;
  }
  const tl = pk && NBL_TRANS[pk.c.sme_lemma];
  if (!tl) return pk;
  const nx = toks.slice(i + 1).find((x) => !x.punct && x.kind !== "neg" && !x.fixedWord && !x.subjAfter && !(x.kind === "pron" && x.pcase === "Nom"));
  if (!nx || nx.prep || nx.kind === "be" || !((nx.an || []).some((a) => a.pos === "N") || nx.kind === "poss" || nx.kind === "dem" || nx.article || (nx.kind === "pron" && nx.pcase === "Acc"))) return pk;
  const id = nblCandidatesSme(tl);
  return id ? { ...pk, c: { id, sme_lemma: tl, pos: "V" } } : pk;
}
function nblCandidatesSme(lemma, pos = "V") {
  try { return all("SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = ? LIMIT 1", [lemma, pos])[0]?.id; } catch (e) { return null; }
}
// Sivulauseet (men, fordi, at, som, når, hvis, pilkku): jokaisella oma verbi ja subjekti; sidesana saameksi edelle
const NBL_CLAUSE = { __proto__: null, "selv om": "vaikko", "slik at": "nu ahte", "for at": "vai", "etter at": "maŋŋelgo", "så snart": "nu jođánit go", "på grunn av at": "danin go", hva: "mii", hvem: "gii", hvor: "gos", hvordan: "mo", hvorfor: "manne", hvilken: "guhte", men: "muhto", fordi: "danin go", at: "ahte", som: "mii", når: "go", hvis: "jus", xxdassago: "dassážii go", xxengo: "go", da: "go", mens: "dan botta go", før: "ovdal go", og: "ja" };
// Rinnasteiset verbit ja tekijät: kumpikin osa käännetään omana lauseenaan ja liitetään (25.12.2026). Käytössä norjassa ja
// englannissa. Spiser eller drikker du? = Boratgo don vai jugatgo?; Hun spiser eller drikker ikke = Son ii bora iige juga;
// Verken han eller jeg kom = Ii son inge mun boahtán (suomen moottorin tulos samasta lauseesta)
const NBL_NPX = "(?:jeg|du|han|hun|vi|dere|de|(?:min|mitt|mine|din|ditt|dine|hans|hennes|vår|vårt|våre|deres) \\p{L}+|\\p{Lu}\\p{L}+|\\p{L}+(?:en|et|a|ene))";
const NBL_NPE = "(?:i|you|he|she|it|we|they|(?:the|my|your|his|her|our|their) \\p{L}+|\\p{Lu}\\p{L}+)";
const NBL_NEGW = "in|it|ii|ean|eahppi|eaba|eat|ehpet|eai", NBL_PRW = "mun|don|son|mii|dii|sii|moai|doai|soai";
// Kaksi päälausetta nimisin tekijöin ja sivulause, jonka tekijä on nimi (B170-051, -036): Far lagde mat og mor vasket opp = Áhčči
// dagai biepmu ja eadni basai lihtiid; Jeg vet at Máhtte er syk = … ahte Máhtte lea … Osat käännetään erikseen
function nblTwoMain(text, eng, T) {
  const m = /^\s*([^.!?]+?)\s*(\.|!)?\s*$/u.lex(String(text || "")); if (!m || /[,;:–]/.ltx(m[1])) return null;
  const forms = (w) => (eng ? enlForms("§" + w.toLowerCase()) : nblForms(w.toLowerCase())), fin = (w) => /^(er|var|har|hadde|is|was|has|had|kan|can|vil|will)$/i.ltx(w || "") || forms(w || "").some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell));
  const run = (a, b, link) => { const A = String(T(a) || ""), wa = lauseNbLast, B = String(T(b) || ""); if (!A || !B || /\[/.ltx(A + B)) return null; lauseNbLast = [...wa, ...lauseNbLast];
    const keep = /^\p{Lu}/u.ltx(b) && lauseNameId(b.split(" ")[0]); return `${A.lrp(/[.!?]+$/, "")} ${link} ${keep ? B.lrp(/[.!?]+$/, "") : B.charAt(0).toLowerCase() + B.slice(1).lrp(/[.!?]+$/, "")}${m[2] || ""}`; };
  let k = (eng ? /^(.*(?:know|knows|knew|think|thinks|thought|believe|believes|said|say|says|heard|hear|hope|see|saw)) that (\p{Lu}\p{Ll}+) (.+)$/u : /^(.*(?<!\p{L})(?:vet|visste|tror|trodde|sier|sa|hører|hørte|håper|ser|så|mener|synes)(?: ikke)?) at (\p{Lu}\p{Ll}+) (.+)$/u).exec(m[1]);
  if (k && lauseNameId(k[2]) && fin(k[3].split(" ")[0])) return run(k[1], `${k[2]} ${k[3]}`, "ahte");
  const KIN = eng ? "(?:(?:the|my|your|his|her|our|their) )?(?:mother|father|brother|sister|grandmother|grandfather|son|daughter|boy|girl|man|woman|child|children|dog|cat|teacher)" : "(?:mor|far|bror|søster|bestemor|bestefar|sønnen|dattera|gutten|jenta|mannen|kvinnen|kona|barnet|barna|hunden|katten|læreren)(?: (?:min|din|hans|hennes|vår))?";
  k = new RegExp(`^(\\p{L}+(?: \\p{L}+){1,7}) ${eng ? "and" : "og"} (${KIN}|\\p{Lu}\\p{Ll}+) (\\p{Ll}+)( .+)?$`, "u").lex(m[1]);
  if (k && fin(k[3]) && !/(?<!\p{L})(at|som|hvis|når|om|fordi|mens|da|that|if|when|who|which|because|while|see|saw|hear|heard|let|between|mellom|both|både)(?!\p{L})/iu.ltx(eng ? m[1].lrp(/\bat\b/g, "") : m[1]) && k[1].split(" ").slice(1, 4).some(fin) && (/^\p{Ll}/u.ltx(k[2]) || lauseNameId(k[2]))) return run(k[1], `${k[2]} ${k[3]}${k[4] || ""}`, "ja");
  return null;
}
function nblCoord(text, eng, T) {
  const m = /^\s*([^.!?]+?)\s*([.!?]*)\s*$/u.lex(String(text || "")); if (!m || !(eng ? /\b(or|nor)\b/i : /(?<!\p{L})eller(?!\p{L})/iu).test(m[1])) return null;
  const b = m[1].lrp(/[’]/g, "'").lrp(/\bdon't\b/gi, "do not").lrp(/\bdoesn't\b/gi, "does not").lrp(/\bdidn't\b/gi, "did not"), end = m[2], q = /\?/.ltx(end);
  const X = (s) => new RegExp("^" + s + "$", "iu").lex(b), N = eng ? NBL_NPE : NBL_NPX, words = [];
  const tr = (s) => { const r = String(T(s) || ""); words.push(...lauseNbLast); return r; }, done = (s) => { lauseNbLast = words; return s.charAt(0).toUpperCase() + s.slice(1) + (end || ""); };
  const verb = (w, re) => (eng ? enlForms("§" + w.toLowerCase()) : nblForms(w.toLowerCase())).some((a) => a.pos === "V" && re.test(a.cell)), V = eng ? /^(Inf|Prs|Imp)/ : /^(Prs|Prt)$/;
  const bare = (s) => s.lrp(/[.!?]+\s*$/, ""), ok = (...a) => a.every((s) => s && !/\[/.ltx(s));
  let k;
  if (q) {
    k = eng ? X(`(do|does|did|will) (${N}) (\\p{L}+) or (\\p{L}+)( .+)?`) || X(`(are|is|am|were|was) (${N}) (\\p{L}+ing) or (\\p{L}+ing)( .+)?`) : X(`(\\p{L}+) eller (\\p{L}+) (${N})( .+)?`);
    if (!k) return null;
    const [v1, v2, s, rest] = eng ? [k[3], k[4], k[2], k[5] || ""] : [k[1], k[2], k[3], k[4] || ""];
    if (!(eng && /ing$/.ltx(v1) && /ing$/.ltx(v2)) && (!verb(v1, V) || !verb(v2, V))) return null;
    const A = bare(tr(eng ? `${k[1]} ${s} ${v1}?` : `${v1} ${s}?`)), B = bare(tr(eng ? `${k[1]} ${s} ${v2}${rest}?` : `${v2} ${s}${rest}?`));
    const pa = A.split(" "), pb = B.split(" ");
    if (!ok(A, B) || !/go$/.ltx(pa[0]) || !/go$/.ltx(pb[0]) || pa.length > 3 || pa.slice(1).join(" ") !== pb.slice(1, pa.length).join(" ")) return null;
    return done(`${A} vai ${[pb[0].toLowerCase(), ...pb.slice(pa.length)].join(" ")}`);
  }
  // Verken X eller Y V = Ii X iige Y
  const VOK = (w) => (eng && /^(is|are|am|was|were|has|have|had|can|could|will)$/i.ltx(w) || verb(w, eng ? /^(Inf|Prs|Prt|Imp)/ : V)), LNP = eng ? "(?:the|a|an|my|your|his|her|our|their)" : "(?:min|mitt|mine|din|ditt|dine|hans|hennes|vår|vårt|våre|deres|den|det|de)";
  for (const [n1, n2] of [["", ""], [" \\p{L}+", ""], ["", " \\p{L}+"], [" \\p{L}+", " \\p{L}+"]]) {
    const n = (x) => (x ? `${LNP}${x} \\p{L}+` : N);
    k = eng ? X(`neither (${n(n1)}) nor (${n(n2)}) (\\p{L}+)( .+)?`) : X(`h?verken (${n(n1)}) eller (${n(n2)}) (\\p{L}+)( .+)?`);
    if (k && VOK(k[3])) break; k = null;
  }
  if (k && (eng && /^(is|are|am|was|were|has|have|had|can|could|will)$/i.ltx(k[3]) || verb(k[3], eng ? /^(Inf|Prs|Prt|Imp)/ : V))) {
    const one = (s) => { const n = /^(i|jeg)$/i.ltx(s) ? s.toUpperCase().replace("JEG", "Jeg") : s, r = bare(tr(eng ? `${n} ${/^(is|are|am|was|were|has|have|had|can|could|will)$/i.ltx(k[3]) ? `${k[3]} not` : `${verb(k[3], /^Prt/) && !verb(k[3], /^Inf/) ? "did" : "does"} not ${enlForms("§" + k[3].toLowerCase()).find((a) => a.pos === "V")?.base || k[3]}`}${k[4] || ""}.` : `${n} ${k[3]} ikke${k[4] || ""}.`));
      const z = new RegExp(`^(.+?) (${NBL_NEGW}) (.+)$`, "u").lex(r); return z && [new RegExp(`^(${NBL_PRW})$`, "i").ltx(z[1]) || !/^\p{Lu}/u.ltx(s) ? z[1].charAt(0).toLowerCase() + z[1].slice(1) : z[1], z[2], z[3]]; };
    const A = one(k[1]), B = one(k[2]);
    if (A && B && ok(A[0], B[0], B[2])) return done(`${A[1]} ${A[0]} ${B[1]}ge ${B[0]} ${B[2]}`);
    return null;
  }
  // S V1 eller V2 ikke / verken V1 eller V2 / can neither V1 nor V2
  let s, pre = "", v1, v2, rest;
  if (eng && (k = X(`(${N}) (do|does|did) not (\\p{L}+) or (\\p{L}+)( .+)?`))) [, s, pre, v1, v2, rest] = k;
  else if (eng && (k = X(`(${N}) (can|could|will) neither (\\p{L}+) nor (\\p{L}+)( .+)?`))) [, s, pre, v1, v2, rest] = k;
  else if (eng && (k = X(`(${N}) neither (\\p{L}+) nor (\\p{L}+)( .+)?`))) { [, s, v1, v2, rest] = k; const pt = verb(v1, /^Prt/) && !verb(v1, /^Inf/); pre = pt ? "did" : /^(i|you|we|they)$/i.ltx(s) ? "do" : "does"; const base = (w) => enlForms("§" + w.toLowerCase()).find((a) => a.pos === "V")?.base || w; if (verb(v1, /./) && verb(v2, /./)) { v1 = base(v1); v2 = base(v2); } }
  else if (!eng && (k = X(`(${N}) (\\p{L}+) eller (\\p{L}+) ikke( .+)?`) || X(`(${N}) h?verken (\\p{L}+) eller (\\p{L}+)( .+)?`))) [, s, v1, v2, rest] = k;
  else if (!eng && (k = X(`(${N}) (kan|kunne|vil|ville|skal|skulle|må|måtte) h?verken (\\p{L}+) eller (\\p{L}+)( .+)?`))) [, s, pre, v1, v2, rest] = k;
  else if (eng && (k = X(`(${N}) (am|is|are|was|were) neither (\\p{L}+) nor (\\p{L}+)( .+)?`))) [, s, pre, v1, v2, rest] = k;
  if (!k) return null;
  const be = /^(am|is|are|was|were)$/i.ltx(pre);
  const VV = eng || pre ? (eng ? V : /^Inf$/) : V;
  if (!be && (!verb(v1, VV) || !verb(v2, VV))) return null;
  const mk = (v, r) => bare(tr(eng ? `${s} ${pre} not ${v}${r || ""}.` : pre ? `${s} ${pre} ikke ${v}${r || ""}.` : `${s} ${v} ikke${r || ""}.`));
  let A = mk(v1, ""), B = mk(v2, rest); const z = new RegExp(`^(.*?)(?<!\\p{L})(${NBL_NEGW}) (.+)$`, "iu"), a = z.exec(A), c = z.exec(B);
  if (!a || !c || !ok(A, B) || a[1] !== c[1] || a[2] !== c[2]) return null;
  let t = c[3]; const w0 = a[3].split(" "), w1 = t.split(" ");
  if (w0.length > 1 && w1.length > 1 && w0[0] === w1[0]) t = w1.slice(1).join(" ");
  // osata lukea = máhttit lohkat (sanakirjan esimerkki Mii eat máhte lohkat eatge čállit), ei sáhttit
  if (/^(kan|can)$/i.ltx(pre) && /^(lese|read|skrive|write|svømme|swim)$/i.ltx(v1)) A = A.lrp(/(?<!\p{L})sáhte(?!\p{L})/u, "máhte");
  return done(`${A} ${a[2].toLowerCase()}ge ${t}`);
}
// Does my mother come? = Boahtágo mu eadni?: norjassa ja englannissa tekijä on aina sanottu, joten yksikön 3. persoonan
// kysymyksessä ilman muuta tekijää mu + substantiivi on se (oli genetiivi tai illatiivi: Boahtágo mu eatni?)
function nblSubjQ(r) {
  const m = /^(ii(?=go \p{L}+ )|\p{L}+)go((?<=^iigo) (?!mu |du |su |min |din |sin )\p{L}+|) (mu|du|su|min|din|sin) (\p{L}+)((?: [^?]*)?\?\s*)$/iu.lex(r); if (!m) return r;
  const an = (w) => all("SELECT d.pos AS p, d.sme_lemma AS l, t.tag AS g FROM paradigms p JOIN dictionary d ON d.id = p.word_id JOIN tags t ON t.id = p.tag_id WHERE p.surface = ?", [w]);
  try {
    if (!/^ii$/i.ltx(m[1]) && !/^(lea|lei)$/i.ltx(m[1]) && !an(m[1].toLowerCase()).some((a) => a.p === "V" && /^Ind\+Pr[st]\+Sg3$/.ltx(a.g))) return r;
    const rest = m[5].lmx(/\p{L}+/gu) || []; if (rest.some((w) => /^(mun|don|son|mii|dii|sii|moai|doai|soai|dat|dát|diet|gii)$/.ltx(w) || an(w).some((a) => /^(N|Pron)$/.ltx(a.p) && /Nom$/.ltx(a.g)))) return r;
    const n = an(m[4]).filter((a) => a.p === "N"), h = n.some((a) => /^Sg\+Nom$/.ltx(a.g)) ? null : n.find((a) => /^Sg\+(Gen|Acc|Ill)$/.ltx(a.g));
    return h ? `${m[1]}go${m[2]} ${m[3]} ${h.l}${m[5]}` : r;
  } catch (e) { return r; }
}
// Kieltokysymys: tekijä ennen pääverbiä (Iigo mu eadni boađe?, kuten SIKORin Iigo dát dohkkešii, Iigo suopmelaš kultuvra fála);
// oli Iigo boađe mu eadni?, Iigo oađe mánáid? ja englannista väitelauseena Mu eadni ii boađe?
let NBL_READ_FUT = false;  // I will read a book: logan, ei menneen ajan lohken (B170-389)
let NBL_ENQ = false, NBL_ENT = "";  // englannin lause alkaa apuverbillä: kysymys eikä väite (lauseet-en.js)
function nblNegQ(r, text) {
  if (!/\?\s*$/.ltx(r) || /[,;:.]/.ltx(r)) return r;
  const an = (w) => all("SELECT d.id AS id, d.pos AS p, d.sme_lemma AS l, t.tag AS g FROM paradigms p JOIN dictionary d ON d.id = p.word_id JOIN tags t ON t.id = p.tag_id WHERE p.surface = ?", [w.toLowerCase()]);
  const PX = /^(mu|du|su|min|din|sin|dat|dát|diet)$/i, PRON = /^(mun|don|son|mii|dii|sii|moai|doai|soai|mus|dus|sus|mis|dis|sis)$/i, conneg = (w) => /^(leat|lean)$/i.ltx(w) || an(w).some((a) => a.p === "V" && /ConNeg$|^PrfPrc$/.ltx(a.g));
  const plural = (n) => n.some((a) => a.p === "N" && a.g === "Pl+Nom") && !n.some((a) => a.p === "N" && a.g === "Sg+Nom");
  try {
    // Sover barna? = Ođđetgo mánát?, Did the child sleep? = Ođiigo mánná? (oli Oađđágo mánáid?, Ođiigo máná?): tekijä on heti verbin perässä
    const q = /^(\p{L}+)go (\p{L}+)(?: (\p{L}+))?/u.lex(r);
    if (q && !/^(ii|eai|lea|lei|in|it)$/i.ltx(q[1]) && (NBL_SRC === "eng" ? NBL_ENQ && /^\s*(?:do|does|did) (?:the|a) /i.ltx(NBL_ENT) : /^\s*\p{L}+ (?:barna|\p{L}{2,}(?:r?ne|en|et|a))(?!\p{L})/iu.ltx(text))) {
      const v = an(q[1]).find((a) => a.p === "V" && /^Ind\+Pr[st]\+Sg3$/.ltx(a.g)), s = an(q[2]), x = q[3] ? an(q[3]) : [];
      if (v && s.length && s.every((a) => a.p === "N" && !/Nom$/.ltx(a.g)) && !PRON.test(q[3] || "") && !x.some((a) => /Nom$/.ltx(a.g) || a.p === "Po")) {
        const a = s.find((y) => /^(Sg|Pl)\+Acc$/.ltx(y.g)) || s.find((y) => /^(Sg|Pl)\+Ill$/.ltx(y.g)), pl2 = a && a.g[0] === "P", f = a && segForm(a.id, pl2 ? "Pl+Nom" : "Sg+Nom"), vf = pl2 ? segForm(v.id, v.g.replace("Sg3", "Pl3")) : q[1];
        if (f && vf) return (/^\p{Lu}/u.ltx(q[1]) ? vf.charAt(0).toUpperCase() + vf.slice(1) : vf) + "go " + f + (() => {  // liikot vaatii illatiivin: Liikojitgo mánát skuvlii?
          const rest = r.slice(q[1].length + 3 + q[2].length), o = /Ill$/.ltx(a.g) && x.find((y) => y.p === "N" && /^(Sg|Pl)\+Acc$/.ltx(y.g)), of = o && segForm(o.id, o.g.replace("Acc", "Ill"));
          return of ? rest.replace(q[3], of) : rest; })();
      }
    }
    let m = /^(.+?) (ii|eai) (\p{L}+(?: .*)?\?\s*)$/u.lex(r);
    if (m && NBL_SRC === "eng" && NBL_ENQ && m[1].split(" ").length <= 3 && conneg(m[3].lmx(/^\p{L}+/u)[0])) {
      const w0 = m[1].lmx(/^[^ ]+/)[0], s = an(w0).length || PX.test(w0) || PRON.test(w0) ? m[1].charAt(0).toLowerCase() + m[1].slice(1) : m[1];
      return `${m[2] === "ii" ? "Ii" : "Eai"}go ${s} ${m[3]}`;
    }
    m = /^(In|It|Ii|Ean|Eahppi|Eaba|Eat|Ehpet|Eai)go (\p{L}+) (.+?)(\?\s*)$/u.lex(r); if (!m || !conneg(m[2])) return r;
    const w = m[3].split(" "); let j = 0, n = null;
    if (PRON.test(w[0])) j = 1;
    else {
      while (j < 2 && w[j + 1] && (PX.test(w[j]) || an(w[j]).some((a) => a.p === "A" && /Attr$/.ltx(a.g)) && !an(w[j]).some((a) => a.p === "N"))) j++;
      n = /^\p{Lu}/u.test(w[j]) && typeof lauseNameId === "function" && lauseNameId(w[j]) ? [] : an(w[j]);  // nimi Biret on myös taivutusmuoto
      if (n.some((a) => a.p === "N" && /^(Sg|Pl)\+Nom$/.ltx(a.g))) j++;
      // Sover ikke barna? = Eaigo mánát oađe?: ainoa nomini on tekijä
      else if (/^Ii$/.ltx(m[1]) && n.some((a) => a.p === "N" && a.g === "Pl+Acc") && (NBL_SRC === "eng" ? NBL_ENQ === 2 : /^\s*\p{L}+ ikke (?:barna|\p{L}+r?ne)(?!\p{L})/iu.ltx(text))) { const f = segForm(n.find((a) => a.p === "N" && a.g === "Pl+Acc").id, "Pl+Nom"); if (!f) return r; w[0] = f; n = an(f); j = 1; }
      else if (/^\p{Lu}/u.ltx(w[j]) && !n.length && w[j].length > 1) j++;
      else return r;
    }
    if (w[j] === "ja" || !w[j] && /^(leat|lean)$/.ltx(m[2]) && !PRON.test(w[0])) return r;  // Iigo leat galmmas?
    const pl = n && plural(n);
    return `${pl && m[1] === "Ii" ? "Eai" : m[1]}go ${w.slice(0, j).join(" ")} ${[m[2]].concat(w.slice(j)).join(" ")}${m[4]}`;
  } catch (e) { return r; }
}
// Tänään vai huomenna? = odne vai ihttin (vaihtoehtokysymys, kuten suomen moottorissa)
const nblVai = (r) => (/\?\s*$/.ltx(r) ? r.lrp(/(?<!\p{L})(ruovttus|odne|ihttin|dál|maŋŋel|iđđes|eahkes|dáppe|doppe) dahje (?=(ruovttus|\p{L}+s(?=\?)|odne|ihttin|dál|maŋŋel|iđđes|eahkes|dáppe|doppe)(?!\p{L}))/gu, "$1 vai ") : r);
// Vil du ha kaffe eller te? = Siđat go gáfe vai deaja? (sanakirjan esimerkki): valinta kahdesta lyhyessä kysymyksessä.
// Har du bror eller søster? jää dahje-sanaksi (kyllä vai ei; tekstiaineisto: Leago dis áhčči dahje viellja?)
const nblChoiceQ = (text, eng) => { const s = String(text || "").trim(); return s.split(/\s+/).length <= 11 && !/[,;:.]/.ltx(s) && (eng
  ? /^(?:(?:do|does|would|will) (?:you|he|she|they|we|i) (?:want|like|prefer|drink|eat|take|choose|come|go|travel|drive)|(?:is|are|was|were|am) \p{L}+) (?!there\b).* or (?!not\b).*\?$/iu
  : /^(?:(?:vil|ønsker|foretrekker|drikker|spiser|tar|velger|kommer|reiser|kjører|drar|går) (?:du|dere|han|hun|de|vi)|(?:er|var) (?!det (?:noen|en feil|mulig))\p{L}+) .*(?<!\p{L})eller (?!ikke).*\?$/iu).test(s); };
// Nimi omistajana, saajana ja ajatuksen kohteena (B170-041, -042): boka til Máhtte = Máhte girji, ga hunden mat = attii biepmu
// beatnagii, tenker på Biret = Bireha birra. Suuntaa ja antamista ilmaisevat verbit jäävät: sendte boka til Biret = Birehii
const NBL_TO_VERB = /(?<!\p{L})(gi|gir|ga|gav|gitt|send|skriv|skrev|skrevet|selg|solgt|lever|bring|brakt|kast|vis|fortell|fortalt|kjør|gå|går|gikk|gått|dro|dra|drar|dratt|reis|flytt|kom|bær|bar|båret|ta|tar|tok|tatt|ring|følg|fulgt|si|sier|sa|sagt|lån|overlat|rekk|rakk|legg|la|lagt|invit|kjøp|løp|fly|lest høyt|rop|snakk|hils|ønsk)\p{Ll}{0,4}(?!\p{L})/iu;
// Han spurte om Biret kommer = Son jearai boahtágo Biret: käännetään pronominilla ja nimi son-sanan paikalle (B170-064)
function nblIfName(text, eng, T) {
  const m = (eng ? /^(.*\b(?:asks?|asked|knows?|knew|wonders?|wondered)(?: (?:me|him|her|us|them|you))?) (?:if|whether) (\p{Lu}\p{Ll}+) (\p{Ll}.*)$/u : /^(.*(?<!\p{L})(?:spør|spurte|spurt|vet|visste|lurer|lurte)(?: (?:meg|deg|ham|henne|oss|dere|dem|ikke|på))*) om (\p{Lu}\p{Ll}+) (\p{Ll}.*)$/u).exec(String(text || ""));
  if (!m || !lauseNameId(m[2]) || !eng && !(/^(er|var|har|hadde|kan|vil|skal|må)(?!\p{L})/u.ltx(m[3]) || nblForms(m[3].split(/[ .?!]/)[0]).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)))) return null;
  // Biret så på TV = Han så på TV, nimi tekijäksi
  const r = String(T(`${m[1]} ${eng ? "if he" : "om han"} ${m[3]}`) || ""), x = r.lrp(/(go) son(?!\p{L})/u, `$1 ${m[2]}`);
  return x !== r ? x : null;
}
// Nimi, joka oli syötteessä isolla, isolla myös saameksi (dajai ahte máhtte ii boađe)
function nblNameCaps(out, text) {
  let r = String(out || "");
  for (const m of String(text || "").matchAll(/(?<=\p{Ll}[ ,]+)\p{Lu}\p{Ll}{3,}/gu)) if (lauseNameId(m[0])) r = r.lrp(new RegExp(`(?<=\\p{L} )${m[0].toLowerCase()}(?!\\p{L})`, "u"), m[0]);
  return r;
}
function nblNamePre(text) {
  let s = String(text || "");
  // Testauksen erä 3 (B170-064): Biret så Máhtte = oinnii (ei de); Hvem så Biret på = Gean Biret geahčai; Hvem fikk du det av = Geas
  const NM = (n, k = "Sg+Gen") => (lauseNameId(n) ? lauseNameForm(n, k) : null), GP = wordMap({ meg: "mu", deg: "du", ham: "su", henne: "su", oss: "min", dere: "din", dem: "sin" });
  s = s.lrp(/^(\s*)Far (?=vent(?:et|er) )/, "$1Faren ");  // ei verbi fare (B170-068)
  s = s.lrp(/^(\s*\p{Lu}\p{Ll}+) så (?=(?:\p{Lu}\p{Ll}+|meg|deg|ham|henne|oss|dere|dem|en|ei|et|den|det|min|mitt|mi|mine|din|ditt|dine|at|\p{Ll}{2,}(?:en|et|a)(?=\s*[.!?]*\s*$))(?!\p{L})(?! (?:jeg|du|han|hun|vi|dere|de)(?!\p{L})))/u, (m, a) => (lauseNameId(a.trim()) ? `${a} xxsmeoinnii ` : m))
    .lrp(/^(\s*\p{Lu}\p{Ll}+) så ikke(?= \p{L})/u, (m, a) => (lauseNameId(a.trim()) ? `${a} xxsmeii xxsmeoaidnán` : m))
    .lrp(/(xxsmeoinnii|xxsmeoaidnán) (\p{Lu}\p{Ll}+)(?!\p{L})/u, (m, a, n) => { const g = NM(n, "Sg+Acc") || NM(n); return g ? `${a} xxsme${g}` : m; })
    .lrp(/^(\s*)hvem (ser|så|venter|ventet) (jeg|du|han|hun|vi|dere|de|\p{Lu}\p{Ll}+) på(?=\s*\?)/iu, (m, a, v, p) => {
      const k = { __proto__: null, jeg: ["mun", "Sg1"], du: ["don", "Sg2"], han: ["son", "Sg3"], hun: ["son", "Sg3"], vi: ["mii", "Pl1"], dere: ["dii", "Pl2"], de: ["sii", "Pl3"] }[p] || (lauseNameId(p) ? [p, "Sg3"] : null), L = /^v/i.ltx(v) ? "vuordit" : "geahččat", id = typeof segAn === "function" && segAn(L).find((x) => x.lemma === L && x.tag === "Inf")?.id;
      const f = k && id && segForm(id, `Ind+${/^(så|ventet)$/i.ltx(v) ? "Prt" : "Prs"}+${k[1]}`); return f ? `${a}xxsmeGean xxsme${k[0]} xxsme${f}` : m; })
    .lrp(/^(\s*hvem (?:fikk|får|kjøpte|kjøper|lånte|låner|hørte|arvet) .+) av(?=\s*\?)/iu, "$1 fra")
    .lrp(/(?<!\p{L})([Hh])vor mange mennesker(?!\p{L})(?! (?:er|var|finnes)(?!\p{L}))/gu, "$1vor mange folk")
    .lrp(/(?<!\p{L})før (meg|deg|ham|henne|oss|dere|dem|\p{Lu}\p{Ll}+)(?=\s*[.!?]*\s*$)/u, (m, x) => { const g = GP[x] || NM(x); return g ? `før xxsme${g}` : m; })
    .lrp(/^(\s*)hils (\p{Lu}\p{Ll}+) fra (meg|oss)(?=\s*[.!]*\s*$)/iu, (m, a, n, p) => { const g = NM(n, "Sg+Acc") || NM(n); return g ? `${a}xxsmeDearvvat xxsme${g} xxsme${GP[p.toLowerCase()]} xxsmebealis` : m; });
  s = s.lrp(/(?<!\p{L})(tenk(?:er|te|t|e)?(?: (?:jeg|du|han|hun|vi|dere|de|ikke|ofte|mye|alltid|bare)){0,2}) på (?=(\p{Lu}\p{Ll}+))/gu, (m, a, n) => (lauseNameId(n) ? `${a} om ` : m));
  s = s.lrp(/(?<!\p{L})(\p{L}\p{Ll}+(?:en|a|et|ene)) til (\p{Lu}\p{Ll}+)(?!\p{L})/gu, (m, x, n, off, all) => {
    const before = all.slice(0, off).split(/[.,;!?]/).pop();
    if (!lauseNameId(n) || NBL_TO_VERB.test(before) || off && /^\p{Lu}/u.ltx(x) || !nblForms(x.toLowerCase()).some((a) => a.pos === "N" && /Def/.ltx(a.cell || ""))) return m;
    const g = lauseNameForm(n, "Sg+Gen"); return g ? `xxsme${g} ${x.toLowerCase()}` : m;
  });
  s = s.lrp(/(?<!\p{L})(gi|gir|ga|gav|gitt) ((?:hund|katt|hest|ku|sau|rein|fugl|lam|reinsdyr|valp)(?:en|a|et|ene|ene)|kua|kyrne) ((?:en |et |ei |litt |mye |mer )?\p{Ll}+)(?=\s*(?:[.,;!?]|$| i | på | og ))/giu, "$1 $3 til $2");
  // I disse husene bor det mennesker = Olbmot orrot dáin viesuin
  s = s.lrp(/^(\s*)((?:I|På) (?!hvilke)(?:\p{Ll}+ ){1,3}?)(bor|bodde) det (?!ikke)(\p{Ll}[^.,;!?]*)/u, (m, a, pl, v, n) => `${a}${n.charAt(0).toUpperCase()}${n.slice(1).trimEnd()} ${v} ${pl.charAt(0).toLowerCase()}${pl.slice(1).trimEnd()}`);
  // Her bor det mange folk = Dáppe orrot ollu olbmot: muodollinen det pois epämääräisen tekijän edestä (oli "orrot dat ollu", "orru dan olmmái")
  s = s.lrp(/(^|, | og | at )((?:(?:Her|Der|Hjemme|her|der|hjemme)|(?:I|På|Ved|Under|Bak|Foran|Utenfor|i|på|ved) (?!hvilke)(?:\p{L}+ ){0,2}?\p{L}+) (?:bor|bodde|sitter|satt|står|sto|stod|ligger|lå|kommer|kom|går|gikk|lever|levde|jobber|jobbet|leker|lekte)) det (?=(?:en|ei|et|mange|flere|noen|få|to|tre|fire|fem|seks|sju|åtte|ni|ti|folk) \p{L}|(?:folk|barn)(?!\p{L}))/u, "$1$2 ");
  s = s.lrp(/^(\s*)Utenfor (?=(?:er|var|står|sto|stod|sitter|satt|ligger|lå|venter|ventet|leker|lekte|snør|regner|går) )/u, "$1Ute ");  // Utenfor står bilen: paikka eikä prepositio (oli biilla)
  s = s.lrp(/(?<!\p{L})((?:er|var|ligger|lå|står|sto|stod|sitter|satt|bor|bodde) )på siden av(?!\p{L})/giu, "$1ved siden av");  // = bálddas (oli viesu beale)
  s = s.lrp(/^(\s*(?:\p{L}+ )?)(Barn|barn) (?=(?:leker|lekte|gråter|gråt|ler|lo|sover|sov|liker|likte|trenger|trengte|lærer|lærte|snakker|snakket|spiser|spiste|må|kan|skal|bør|er|vokser|elsker) (?!barn))/u, (m, a, b) => (a.trim() ? m : `${a}Barna `));  // Barn leker ute: monikko
  // med hverandre = guhtet guimmiideasetguin, til hverandre = guimmiidasaset (oli sama muoto kuin kohteella)
  s = s.lrp(/(?<!\p{L})(med|til) hverandre(?!\p{L})/giu, (m, p, off, all) => { const b = all.slice(0, off), k = /(?<!\p{L})vi(?!\p{L})/iu.ltx(b) ? ["met", "met"] : /(?<!\p{L})dere(?!\p{L})/iu.ltx(b) ? ["ttet", "det"] : ["set", "set"]; return `xxsmeguhtet xxsmeguimmii${/^med$/i.ltx(p) ? `dea${k[0]}guin` : `dasa${k[1]}`}`; });
  // God valentinsdag = Buori ustitvuođabeaivvi (SIKOR), God farsdag = Buori áhčibeaivvi kuten suomesta
  s = s.lrp(/(?<!\p{L})god (valentin|fars|mors|kvinne)s?dag(?!\p{L})/giu, (m, x) => `xxsme${m[0] === "G" ? "Buori" : "buori"} xxsme${{ __proto__: null, valentin: "ustitvuođabeaivvi", fars: "áhčibeaivvi", mors: "etniidbeaivvi", kvinne: "nissonbeaivvi" }[x.toLowerCase()]}`)
    .lrp(/^(\s*)Valentinsdag(?:en)?(?= (?:er|var|feires)(?!\p{L}))/u, "$1xxsmeUstitvuođabeaivi")
  // fange laks = goddit luosa (ei darvehit, spáppa jää ennalleen); fyller fem på mandag = deavdá vihtta jagi
    .lrp(/(?<!\p{L})(fanget|fanger|fange)(?=(?: (?!ballen)[\p{L}\d]+){0,4}? (?:\p{L}*fisk(?:en|er|ene)?|laks(?:en|er|ene)?|ørret(?:en|er)?|røye(?:n|r)?|abbor(?:en|er)?|gjedd(?:e|a|er)|sik(?:en|er)?|harr(?:en|er)?|torsk(?:en|er)?)(?!\p{L}))/gu, (m) => ({ __proto__: null, fanget: "drepte", fanger: "dreper", fange: "drepe" })[m])
    .lrp(/(?<!\p{L})(fyller|fylte|fylle) (\d{1,3}|ett|to|tre|fire|fem|seks|sju|syv|åtte|ni|ti|elleve|tolv|tjue\p{L}*|tretti\p{L}*|førti\p{L}*|femti\p{L}*|seksti\p{L}*|sytti\p{L}*|åtti\p{L}*|nitti\p{L}*|\p{L}+ten)(?=\s*(?:[.,!?]|$)| (?:xxsme|(?:på|i|neste|snart|om)(?!\p{L})))/gu, "$1 $2 år");
  // Kom på mandag. = Boađe vuossárgga (käsky, kun tekijää ei ole; oli Bođii)
  s = s.lrp(/^(\s*)Kom (?=(?:på )?(?:(?:man|tirs|ons|tors|fre|lør|søn)dag|xxsme\p{Ll}+(?:árgga|bárgga|vahku|rastaga|rjadaga|vvordaga|beaivvi))\s*[.!]?\s*$)/u, "$1xxsmeBoađe ")
    .lrp(/(?<!\p{L})(jeg|du|han|hun) (er|var) opptatt(?=\s*(?:[.,!?]|$))/giu, "$1 $2 xxsmediliheapme").lrp(/(?<!\p{L})(er|var) (jeg|du|han|hun|vi|dere|de) (?:våken|våkne)(?=\s*(?:[.,!?]|$))/giu, "$1 $2 xxsmegozuid xxsmealde");
  // Han er våken = gozuid alde (oli áicil, tarkkaavainen); Folket er sterkt = predikatiivi, ei adverbi
  s = s.lrp(/(?<!\p{L})(er|var) (?:våken|våkne|våkent)(?=\s*(?:[.,!?]|$))/giu, "$1 xxsmegozuid xxsmealde").lrp(/(?<!\p{L})((?:er|var|blir|ble) (?:veldig |svært |ganske |så )?)(sterk|rask|svak|klok|snill)t(?=\s*(?:[.,!?]|$))/giu, "$1$2");
  // hverandre tekijän mukaan: vi = guimmiideamet, dere = guimmiideattet
  s = s.lrp(/(?<!\p{L})(vi|dere)((?: \p{Ll}+){1,4}) hverandre(?!\p{L})/giu, (m, p, mid) => `${p}${mid} xxsmeguhtet xxsmeguimmiidea${(/^vi$/i.ltx(p) ? "me" : "tte") + (/^ (to|begge)(?!\p{L})/.ltx(mid) ? "" : "t")}`);
  s = s.lrp(/^(\s*)Etter (arbeid|jobb) (?=\p{Ll}+ (?:jeg|du|han|hun|vi|dere|de)(?!\p{L}))/u, "$1Etter arbeidet ")
    .lrp(/(?<!\p{L})laget (?=(?:mat(?:en)?|middag(?:en)?|frokost(?:en)?|kaffen?)(?!\p{L}))/gu, (m, off, all) => (/(?<!\p{L})(har|hadde|ha|er|var|ble|blir|skulle|vil|kan)(?!\p{L})[^.,;]*$/u.ltx(all.slice(0, off)) ? m : "lagde "))
    // De to bor = Soai orruba (duaali); vasket opp = basai lihtiid; Den tilhører meg = Dat gullá munnje
    .lrp(/(?<!\p{L})(vi|dere|de) (to|begge) (bor|bodde)(?!\p{L})/giu, (m, p, t, v) => `${p} ${t} xxsme${{ __proto__: null, vi: ["orro", "oruime"], dere: ["orrubeahtti", "oruide"], de: ["orruba", "oruiga"] }[p.toLowerCase()][/^bodde$/i.ltx(v) ? 1 : 0]}`)
    .lrp(/(?<!\p{L})(i) stedet(?=\s*(?:[.,!?]|$| (?:drikker|spiser|tar|går|kommer|vil|skal|kan|har|kjøpte|tok|drakk|spiste|gikk|kom|ble|ringte|ringer)(?!\p{L})))/giu, (m, i) => `xxsme${i === "I" ? "Dan" : "dan"} xxsmesadjái`)
    // i vår leilighet: omistus eikä "tänä keväänä"; kom til meg = mu lusa; jeg tror hunden min er = … at hunden min er (B170-086)
    .lrp(/(?<!\p{L})(i) vår (\p{Ll}+)(?!\p{L})/giu, (m, i, w) => { const f = nblForms(w); return f.some((a) => a.pos === "N" || a.pos === "A") && !f.some((a) => a.pos === "V") ? `${i} vårt ${w}` : m; })
    .lrp(/(?<!\p{L})(kom|kommer|komme|kommet) til (meg|deg|ham|henne|oss|dere|dem)(?=\s*(?:[.,!?]|$| (?:i|på|og|nå|snart|igjen|klokka)(?!\p{L})))/giu, (m, v, x, o, all) => `${/^kom$/i.ltx(v) && !all.slice(0, o).trim() ? "xxsmeBoađe" : v} xxsme${GP[x.toLowerCase()]} xxsmelusa`)
    .lrp(/(?<!\p{L})(jeg|du|vi|dere|de|han|hun) (tror|vet|håper|mener|sier|sa|trodde|visste) (?=(?:\p{Ll}+(?:en|et|a|ene|ne) (?:min|mitt|mine|din|ditt|dine|sin|sitt|sine|vår|vårt|våre|hans|hennes|deres)|(?:min|mitt|mine|din|ditt|dine|vår|vårt|våre|hans|hennes) \p{Ll}+|(?!(?:noen|ingen|den|denne|en|men)(?!\p{L}))\p{Ll}+(?:en|et|ene)) (?:er|var|har|hadde|kommer|kom|blir|ble|skal|vil|kan|må|bor|liker)(?!\p{L}))/giu, "$1 $2 at ")
    // Mandag begynner skolen = skolen begynner på mandag: viikonpäivä ei ole tekijä (B170-085)
    .lrp(/^(\s*)((?:hver )?)(mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag) (begynner|begynte|starter|startet|slutter|sluttet|åpner|åpnet|stenger|stengte) (\p{Ll}+(?:en|et|a|ene)(?: (?:min|mitt|mine|din|ditt|dine|vår|vårt|våre|hans|hennes|deres))?)(?!\p{L})/iu, (m, b, h, d, v, n) => `${b}${n.charAt(0).toUpperCase() + n.slice(1)} ${v.toLowerCase()} ${h ? `hver ${d.toLowerCase()}` : `xxsme${{ __proto__: null, mandag: "vuossárgga", tirsdag: "maŋŋebárgga", onsdag: "gaskavahku", torsdag: "duorastaga", fredag: "bearjadaga", lørdag: "lávvordaga", søndag: "sotnabeaivvi" }[d.toLowerCase()]}`}`)
    // Møtet starter på fredag = begynner (starter oli luettu substantiivin start monikoksi)
    .lrp(/(?<!\p{L})((?:møte|skole|kurs|film|time|kamp|konsert|festival|program|undervisning|forestilling|fest|samling|konferanse|semest|ferie|sesong|arbeid|seremoni|reise|tur|bil|motor|maskin|traktor|skuter|snøskuter|snøscooter|båt)\p{Ll}*) starte(r|t)(?!\p{L})/giu, (m, a, b) => `${a} begyn${b === "r" ? "ner" : "te"}`)
    .lrp(/(?<!\p{L})(vasker|vasket) opp(?=\s*(?:[.,!?]|$| etter| og| hver| i))/gu, "$1 xxsmelihtiid")
    .lrp(/(?<!\p{L})tilhør(er|te|e) (?=meg|deg|ham|henne|oss|dere|dem|\p{Lu}|(?:min|din|vår|hans|hennes) )/gu, "hør$1 til ")
    .lrp(/(?<!\p{L})(gir|ga|gav|sender|sendte|viser|viste) dette til (?=\p{L})/gu, "$1 xxsmedán til ");
  return s;
}
// før møtet = ovdal čoahkkima (kuten etter møtet = čoahkkima maŋŋá; oli "ovdal go čoahkkin")
const NBL_BEFORE = /(?<!\p{L})før (?=(?!jul|påske|pinse)\p{Ll}+(?:en|et|a)\s*[.!?]*\s*$)/u, ENL_BEFORE = /\bbefore (?=(?:the|my|your|our) [a-z]+\s*[.!?]*\s*$)/i;
const nblBefore = (r) => String(r || "").lrp(/ ((?:(?:mu|du|min) )?\p{Ll}+) maŋŋ(?:á|el)(?=\s*[.!?]*\s*$)/u, " ovdal $1");
// Viimeistely molemmista kielistä: du birra ja mu = du ja mu birra; 30 jagi boaris; osata laulaa, uida = máhttit (28.12.)
const NBL_SKILL = /^\s*(?:\p{L}+ ){0,3}?(?:kan|can|can['’]t|cannot)(?: (?:jeg|du|han|hun|vi|dere|de|i|you|he|she|we|they|ikke|not|allerede|already|også|also|even)){0,2} (?:synge|svømme|spille (?:gitar|piano|fiolin|trekkspill|fløyte|trommer|sjakk|kort)|play (?:the )?(?:guitar|piano|violin|accordion|flute|drums|chess|cards)|snakke|speak|sing|swim|ski|dance|danse|joike|yoik|joik|lese|read|skrive|write|strikke|knit|dykke|dive|sykle|sy|sew|telle|count|gå på ski)(?:(?: (?:og|and|eller|or))? (?:danse|svømme|synge|dance|swim|sing|joike|yoik|lese|read|skrive|write|strikke|knit|dykke|dive|sykle|sew|sy|telle|count|gå på ski|samisk|norsk|finsk|engelsk|sámi|norwegian|finnish|english))*(?: (?:bra|godt|fint|dårlig|well|very well|at all|i det hele tatt|allerede|already))?\s*[.!?]*\s*$/iu;
// Samat säännöt norjalle ja englannille yhdessä paikassa, jottei sääntö jää vain toiseen kieleen (yhdestoista sarja, 28.12.)
const NBL_HUE = { __proto__: null, hvit: "vielgadin", hvitt: "vielgadin", hvite: "vielgadin", white: "vielgadin", "rød": "ruoksadin", "rødt": "ruoksadin", "røde": "ruoksadin", red: "ruoksadin", svart: "čáhppadin", svarte: "čáhppadin", black: "čáhppadin", "blå": "alihin", "blått": "alihin", blue: "alihin", "grønn": "ruonán", "grønt": "ruonán", "grønne": "ruonán", green: "ruonán", gul: "fiskadin", gult: "fiskadin", gule: "fiskadin", yellow: "fiskadin", "grå": "ránisin", "grått": "ránisin", grey: "ránisin", gray: "ránisin", brun: "ruškadin", brunt: "ruškadin", brown: "ruškadin" };
// Paikka, johon jotain unohtuu tai jää: illatiivi (vajálduhtii bussii), kuten suomessa
const NBL_LEFT = { __proto__: null, bussen: "bussii", bus: "bussii", toget: "togii", train: "togii", bilen: "biilii", car: "biilii", flyet: "girdái", plane: "girdái", "båten": "fatnasii", boat: "fatnasii", hytta: "bartii", hytten: "bartii", cabin: "bartii", skolen: "skuvlii", school: "skuvlii", kontoret: "kantuvrii", office: "kantuvrii", butikken: "gávpái", shop: "gávpái", store: "gávpái", "kjøkkenet": "gievkkanii", kitchen: "gievkkanii", hotellet: "hotellii", hotel: "hotellii" };
const NBL_FOODILL = { __proto__: null, kaffen: "gáffii", coffee: "gáffii", teen: "dedjii", tea: "dedjii", suppa: "mállásii", suppen: "mállásii", soup: "mállásii", maten: "biebmui", food: "biebmui" };
// Yhtä vanha kuin = seamma boaris go; subjektimuoto kuin-sanan jälkeen (go mun)
const NBL_THANP = { __proto__: null, meg: "mun", me: "mun", jeg: "mun", i: "mun", deg: "don", du: "don", you: "don", ham: "son", han: "son", henne: "son", hun: "son", him: "son", he: "son", her: "son", she: "son", oss: "mii", vi: "mii", us: "mii", we: "mii", dere: "dii", dem: "sii", de: "sii", them: "sii", they: "sii" };
const NBL_DEVICE = "(?:bil|telefon|mobil|datamaskin|maskin|vaskemaskin|motor|sykkel|scooter|snøscooter|tv|radio|komfyr|kjøleskap|ovn|klokk|pc|heis|car|phone|telephone|computer|machine|washing machine|engine|bike|bicycle|snowmobile|stove|oven|fridge|clock|lift|elevator|laptop|tv|radio)";
// Verbin muoto taivutustaulusta: nblV("bivdit", 0, true) = bivden; k: 0-5 = mun don son mii dii sii, -1 = perusmuoto
function nblV(lemma, k, past) {
  if (k < 0) return lemma;
  try { const id = lauseCached(`nv\u0000${lemma}`, () => all("SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = 'V' ORDER BY id LIMIT 1", [lemma]).map((r) => r.id))[0], f = id && loadWord(id).paradigm.get(`Ind+${past ? "Prt" : "Prs"}+${["Sg1", "Sg2", "Sg3", "Pl1", "Pl2", "Pl3"][k]}`), x = Array.isArray(f) ? f[0] : f; return (typeof x === "string" ? x : x?.surface) || ""; } catch (e) { return ""; }
}
const NBL_ACC = { __proto__: null, me: "mu", meg: "mu", you: "du", deg: "du", him: "su", her: "su", ham: "su", henne: "su", us: "min", oss: "min", dere: "din", them: "sin", dem: "sin" };
// Maat ja kaupungit, joita kumpikaan kieli ei taivuttanut: [lokatiivi, illatiivi, perusmuoto] (New Yorkas 471, Polskkas 101, USAs 189)
const NBL_PLACE = { __proto__: null, "new york": ["New Yorkas", "New Yorkii", "New York"], "new york city": ["New Yorkas", "New Yorkii", "New York"], usa: ["USAs", "USAi", "USA"], "the usa": ["USAs", "USAi", "USA"], "the us": ["USAs", "USAi", "USA"], "the united states": ["USAs", "USAi", "USA"], "the united states of america": ["USAs", "USAi", "USA"], "the states": ["USAs", "USAi", "USA"], poland: ["Polskkas", "Polskii", "Polska"], polen: ["Polskkas", "Polskii", "Polska"], kina: ["Kiinnás", "Kiinnái", "Kiinná"], america: ["Amerihkás", "Amerihkái", "Amerihká"], canada: ["Kanadas", "Kanadai", "Kanada"], mexico: ["Mexicos", "Mexicoi", "Mexico"], switzerland: ["Šveiccas", "Šveicii", "Šveica"], chicago: ["Chicagos", "Chicagoi", "Chicago"] };
const NBL_TONGUE = { __proto__: null, chinese: "kiinná", kinesisk: "kiinná", japanese: "japána", japansk: "japána", italian: "itália", italiensk: "itália", greek: "greikka", gresk: "greikka", polish: "polskka", polsk: "polskka", turkish: "durkka", tyrkisk: "durkka", portuguese: "portugála", portugisisk: "portugála", danish: "dánskka", dansk: "dánskka", hungarian: "uŋgára", ungarsk: "uŋgára", arabic: "arába", arabisk: "arába", dutch: "hollándda", nederlandsk: "hollándda", icelandic: "islándda", islandsk: "islándda", estonian: "estte", estisk: "estte" };
const NBL_JOB = "lege|doktor|lærer|sykepleier|politimann|skuespiller|forfatter|kunstner|musiker|sanger|ingeniør|advokat|fisker|reindriftsutøver|journalist|pilot|kokk|baker|snekker|president|statsminister|prest|leder|tolk|doctor|teacher|nurse|police officer|policeman|actor|writer|author|artist|musician|singer|engineer|lawyer|fisherman|reindeer herder|cook|chef|carpenter|president|priest|leader|interpreter";
// Koulutekstien virheet (30.12.2026): kunne/able to infinitiivinä, kielteinen infinitiivi (å ikke sove = leat oađekeahttá, ei "ii … oađđit",
// joka käänsi merkityksen), uten å spise = almmá borakeahttá, å + sanonta lauseen alussa
const NBL_TAITO = /^(?:lese|skrive|regne|telle|svømme|synge|danse|snakke|sykle|strikke|sy|spille|read|write|count|swim|sing|dance|speak|ski|knit|sew|play|cook)$/;
// Sana verbinä omalla kielellään (englannin sanat §-merkillä kuten lauseet-en.js:ssä)
function nblInfOf(w, eng) {
  const prev = NBL_SRC; NBL_SRC = eng ? "eng" : "nob";
  try { return (eng ? enlForms("§" + w) : nblForms(w)).filter((x) => x.pos === "V"); } catch (e) { return []; } finally { NBL_SRC = prev; }
}
function nblAbe(v, eng, tag) {
  const f = nblInfOf(v, eng), a = f.find((x) => x.cell === "Inf") || f[0]; if (!a) return "";
  const prev = NBL_SRC; NBL_SRC = eng ? "eng" : "nob";
  try {
    const pref = { __proto__: null, "gjøre": "dahkat", do: "dahkat", tenke: "jurddašit", think: "jurddašit" }[a.base] || (eng ? ENL_PREF[a.base] : NBL_VERB_PREF[a.base]) || "", id = typeof pref === "string" && pref && nblCandidatesSme(pref) || nblCandidates(a.base, "V").find((c) => c.pos === "V")?.id;
    if (tag) return id ? "xxsme" + loadWord(id).word.sme_lemma : "";
    const x = id && (loadWord(id).paradigm.get("VAbess") || []).find((y) => /keahttá$/.ltx(y));
    return x ? "xxsme" + x : "";
  } catch (e) { return ""; } finally { NBL_SRC = prev; }
}
// Kielteisen muodon objekti: almmá dajakeahttá maidege, leat vajálduhtekeahttá dán
const nblAbeObj = (text) => text.lrp(/(?<=xxsme(muitalkeahttá|dajakeahttá|addikeahttá) )(?:til )?(?:anyone|anybody|noen)(?: som helst)?(?!\p{L})/giu, "xxsmegeasage").lrp(/(?<=xxsmemuitalkeahttá )(?:det|it) (?:til|to) (?:noen|anyone|anybody)(?: som helst)?(?!\p{L})/giu, "xxsmedan xxsmegeasage").lrp(/(?<=xxsmedajakeahttá )(noe|anything|det|it) (?:til|to) (?:noen|anyone|anybody)(?: som helst)?(?!\p{L})/giu, (m, a) => `${/noe|any/i.ltx(a) ? "xxsmemaidege" : "xxsmedan"} xxsmegeasage`).lrp(/(?<=xxsme\p{L}+keahttá )(?:anyone|anybody|noen)(?: som helst)?(?=\s*(?:[.,!?]|$))/giu, "xxsmeovttage").lrp(/(?<=xxsmejurddaškeahttá )på(?!\p{L})/giu, "om").lrp(/(?<=xxsme\p{L}+keahttá )(noe(?: som helst)?|noen ting|anything|something|a thing|dette|this|det|it|that)(?=\s*(?:[.,!?]|$)| (?:i|på|til|her|der|in|on|at|to|here|there|now|nå|igjen|again)(?!\p{L}))/giu, (m) => ({ dette: "xxsmedán", this: "xxsmedán", det: "xxsmedan", it: "xxsmedan", that: "xxsmedan" })[m.toLowerCase()] || "xxsmemaidege");
// Paksu litteä esine = assái, assás (jää, kirja, vaate); puuro, sumu ja lumi ovat suohkat. prefer X to Y, liker bedre X enn Y =
// liikot X:i buorebut go Y:i. small red house = unna rukses viessu: smávis ei ole toisen adjektiivin edessä (B170-241…-244)
const NBL_LITTEA = "(?:ice|books?|textbooks?|walls?|clothes|clothing|jackets?|coats?|sweaters?|jumpers?|socks?|mittens?|gloves?|blankets?|carpets?|rugs?|mattress(?:es)?|paper|cardboard|leather|skin|planks?|boards?|floors?|doors?|slices?|glass|soles?|is(?:en)?|(?:lære|tekst)?b(?:ok|oka|oken|øker|økene)|vegg(?:en|er|ene)?|klær(?:ne)?|jakker?|jakk(?:a|en|ene)|frakk(?:en|er|ene)?|kåp(?:e|a|en|er|ene)|genser(?:en|ne|e)?|sokk(?:en|er|ene)?|vott(?:en|er|ene)?|hansk(?:e|en|er|ene)|tepp(?:e|et|er|ene)|madrass(?:en|er|ene)?|papir(?:et)?|papp(?:en)?|lær(?:et)?|hud(?:en|a)?|plank(?:e|en|er|ene)|fjøl(?:a|er|ene)?|gulv(?:et|ene)?|dør(?:a|en|er|ene)?|skiv(?:e|a|en|er|ene)|glass(?:et)?)";
const NBL_LITTEA_ATTR = new RegExp(`(?<!\\p{L})(?:thick|tykk|tykt|tykke) (?=(?:(?:and|og) \\p{L}+ )?${NBL_LITTEA}(?!\\p{L}))`, "giu");
const NBL_LITTEA_PRED = new RegExp(`(?<!\\p{L})(${NBL_LITTEA}(?: (?:on|in|på|i|of) (?:the |this |my |dette |denne )?\\p{L}+)?(?: here| there| her| der)? (?:is|are|was|were|er|var)(?: (?:not|ikke|very|so|too|really|quite|still|now|already|veldig|så|for|ganske|fortsatt|nå|allerede))*|(?:is|are|was|were|er|var) (?:the |this |my )?${NBL_LITTEA}(?: (?:on|in|på|i) (?:the )?\\p{L}+)?) (?:thick|tykk|tykt|tykke)(?!\\p{L})(?! \\p{L}+(?:s|er|et)(?!\\p{L}))`, "giu");
const NBL_PIENI_ADJ = "(?:red|black|white|blue|green|yellow|brown|grey|gray|old|new|wooden|nice|beautiful|cute|rød|rødt|svart|hvit|hvitt|kvit|blå|blått|grønn|grønt|gul|gult|brun|brunt|grå|grått|gammel|gammelt|ny|nytt|fin|fint|vakker|vakkert|søt|søtt)";
const NBL_PIENI = new RegExp(`(?<!\\p{L})(?:small|liten|lille|(?<=(?:to|tre|fire|fem|seks) )små) (?=${NBL_PIENI_ADJ}e?,? (\\p{L}+))|(?<=(?<!\\p{L})(?:a|the|this|that|my|your|his|her|our|their|et|mitt|ditt|sitt|vårt|dette) )(?:little|lite) (?=${NBL_PIENI_ADJ},? (\\p{L}+))`, "giu");
const NBL_VUODENAIKA = { __proto__: null, winter: "dálvái", summer: "geassái", spring: "giđđii", autumn: "čakčii", vinter: "dálvái", vinteren: "dálvái", sommer: "geassái", sommeren: "geassái", vår: "giđđii", våren: "giđđii", høst: "čakčii", høsten: "čakčii" };
// Kaksi tai kolme adjektiivia ennen substantiivia (to store og fine bøker; fem lange, kalde netter): substantiivin paikka tai 0
const nblOnAdj = (x) => !!x && !x.punct && !x.kind && !/^(?:rett|proper|right|just|rundt|only|full|all|vise?|navy)$/iu.test(x.raw || "") && ((x.an || []).some((a) => a.pos === "A" && !/^(?:Comp|Superl)/.test(a.cell || "")) || /^(?:čáhppes|liegga|geahppa|álkes|boares|unna|smávva)$/.test((x.fixed || "").toLowerCase()));
function nblAdjSarja(toks, i) {
  let k = i + 1, n = 0;
  const alku = toks[i].an || [];
  // rein hele året, lys siste natt: substantiivi ja ajan ilmaus, ei kahta määritettä (B170-250)
  if (toks[i].kind !== "num" && /^(?:hele?|halve?|hel|siste|neste|forrige|første|samme|andre|annen|hver|hvert|whole|last|next|every|entire)$/iu.test(toks[i + 1]?.raw || "") && alku.some((a) => a.pos === "N")) return 0;
  if (toks[i].kind !== "num") {  // t on itse ensimmäinen adjektiivi
    if (toks[k]?.punct?.trim() === "," || /^(?:og|and)$/i.test(toks[k]?.raw || "")) k++;
    n = 1;
  }
  for (; n < 4 && nblOnAdj(toks[k]); n++) {
    const y = toks[k + 1]; k++;
    if (n < 1) { if ((y?.punct?.trim() === "," || /^(?:og|and)$/i.test(y?.raw || "")) && nblOnAdj(toks[k + 1])) k++; else if (!nblOnAdj(y)) return 0; }
  }
  const s = toks[k];
  return n >= 2 && s && !s.punct && !s.kind && (s.an || []).some((a) => a.pos === "N") && !(s.an || []).some((a) => a.pos === "V") ? k : 0;
}
// De svarte skoene = mustat kengät, De svarte ikke / læreren / feil = he vastasivat (B170-255): määrite vain, kun
// määräinen substantiivi sopii artikkeliin (de + monikko, den ja det + yksikkö), myös toisen adjektiivin jälkeen
function nblSvarteNp(art, rest) {
  const w = (String(rest).toLowerCase().match(/^\s*(?:\p{L}|-)+(?:,? (?:\p{L}|-)+){0,3}/u) || [""])[0].trim().split(/,? /), mon = /^de$/i.test(art);
  const nomini = (x) => { const f = nblForms(x).filter((a) => a.pos === "N"); return /^klærne$/.test(x) ? mon : f.length ? f.some((a) => a.cell === (mon ? "Pl+Def" : "Sg+Def")) : x.length >= 6 && !nblForms(x).length && (mon ? /ene$/ : /(?:en|et)$/).test(x); };
  let k = 0;
  while (k < 3 && w[k + 1]) {
    if (nomini(w[k])) return true;
    if (w[k] === "og" || w[k] === "xxsmeog") { k++; if (!/e$/.test(w[k])) return false; continue; }
    if (!(/^xxsme(?:čáhppes|liegga|geahppa|álkes|boares|unna|smávva)$/.test(w[k]) || nblForms(w[k]).some((a) => a.pos === "A" && a.cell === "Pl") && /e$/.test(w[k]))) return false;
    k++;
  }
  return !!w[k] && nomini(w[k]);
}
const NBL_KUINKA = { __proto__: null };
for (const [w, s, p] of [["kald kaldt kalde cold", "galmmas", "galbmasat"], ["viktig viktige important", "dehálaš", "dehálaččat"], ["god gode good", "buorre", "buorit"], ["tung tungt tunge heavy", "lossat", "lossadat"],
  ["dyr dyrt dyre expensive", "divrras", "divrasat"], ["vanskelig vanskelige difficult", "váttis", "váddásat"], ["rask raskt raske fast", "jođán", "jođánat"], ["varm varmt varme hot warm", "báhkas", "báhkkasat"],
  ["dyp dypt dype deep", "čieŋal", "čiekŋalat"], ["glad glade happy", "ilolaš", "ilolaččat"], ["sterk sterke strong", "gievra", "gievrrat"], ["syk syke sick ill", "buohcci", "buohccit"], ["lett lette easy", "álki", "álkit"],
  ["farlig farlige dangerous", "váralaš", "váralaččat"], ["vakker vakkert vakre pen pent beautiful", "čáppat", "čábbát"]]) for (const x of w.split(" ")) NBL_KUINKA[x] = [s, p];
function nblVertailuRules(text, eng) {
  const low1 = (x) => x.toLowerCase();
  const B = (re, f) => { text = text.lrp(re, f); }, iso = (m, w) => "xxsme" + (/^\p{Lu}/u.ltx(m) ? w[0].toUpperCase() + w.slice(1) : w);
  // Hvor kaldt er det? How expensive is it? = Man galmmas / divrras lea? (B170-288)
  if (/(?<!\p{L})(?:hvor|how)(?!\p{L})/iu.ltx(text)) B(eng ? /(?<!\p{L})(how) (?:very )?(\p{L}+) (?=((?:is|was|are|were) (?:\p{L}+ )?\p{L}+|(?:it|he|she|\p{L}+) (?:is|was)))/giu : /(?<!\p{L})(hvor) (\p{L}+) (?=((?:er|var) (?:\p{L}+ )?\p{L}+|(?:det|han|hun|\p{L}+) (?:er|var))(?!\p{L}))/giu, (m, h, a, x) => {
    const w = NBL_KUINKA[low1(a)]; if (!w) return m;
    const mon = eng ? /^(?:are|were) (?!you(?!\p{L}))/iu.test(x) : /(?<!\p{L})(?:vi|dere|de|\p{L}{3,}ene|barna)(?!\p{L})/iu.test(x);
    return `${iso(h, "man")} xxsme${w[mon ? 1 : 0]} `;
  });
  if (!eng) B(/^(\s*)(hvor) (\p{L}+) (blir|ble) det(?=\s*\??\s*$)/iu, (m, x, h, a, v) => { const w = NBL_KUINKA[low1(a)]; return w ? `${x}xxsmeMan xxsme${w[0]} xxsme${/^blir$/i.test(v) ? "šaddá" : "šattai"}` : m; });
  // Det er alt jeg har, That's all I need = Dat lea buot maid ... (B170-291)
  if (eng) {
    const P = { __proto__: null, i: "mus", you: "dus", he: "sus", she: "sus", we: "mis", they: "sis" };
    B(/^(\s*)(that|this|it)(?:['’]s| is) all (?:that )?(i|you|he|she|we|they) (have|has|know|need|needs|want|wants|see|saw|remember|said|got)(?=\s*[.!?]?\s*$)/iu, (m, a, d, p, v) => `${a}xxsme${/^this$/i.test(d) ? "Dát" : "Dat"} xxsmelea xxsmebuot xxsmemaid ${/^(?:have|has|got)$/i.test(v) ? `xxsme${P[low1(p)]} xxsmelea` : `${p} ${v}`}`);
    B(/^(\s*)is (that|this|it) all(?=\s*\??\s*$)/iu, (m, a, d) => `${a}xxsmeLeago xxsme${/^this$/i.test(d) ? "dát" : "dat"} xxsmebuot`);
    B(/(?<!\p{L})(ate|eat|saw|bought|took|lost|sold|drank|read|spent|used|forgot|heard|know|knew|understood|understand) (?:(?:it|them) all|all(?: of it)?)(?=\s*[.!?]?\s*$)/giu, "$1 everything");
    // It is a dog, not a cat = Lea beana, ii gáhttu (B170-292)
    if (/^\s*(?:\p{L}+ ){0,3}?(?:is|are|am|was|were)(?!\p{L})|^\s*(?:it|that|he|she|this)['’]s /iu.test(text)) B(/, (not) an? (\p{L}+(?: \p{L}+)?)(?=\s*[.!?]?\s*$)/iu, (m, n, x) => (/^cat$/i.test(x) ? ", xxsmeii xxsmebussá" : `, ${n} the ${x}`));
    // until tomorrow / five / next week (B170-294)
    B(/(?<!\p{L})(until|till) tomorrow(?! (?:morning|evening|night|afternoon))(?!\p{L})/giu, (m, u) => iso(u, "ihttážii")); B(/(?<!\p{L})(until|till) next week(?!\p{L})/giu, (m, u) => `${iso(u, "boahtte")} xxsmevahkkui`);
    B(/(?<!\p{L})(until|till) (one|two|three|four|five|six|seven|eight|nine|ten)(?: o['’]clock)?(?=\s*(?:[.,!?]|$))/giu, (m, u, n) => `${iso(u, "diibmu")} xxsme${{ one: "ovtta", two: "guovtti", three: "golmma", four: "njealji", five: "viđa", six: "guđa", seven: "čieža", eight: "gávcci", nine: "ovcci", ten: "logi" }[low1(n)]} xxsmerádjái`);
    // Only one man came, I (only) have (only) one book: okta jää (B170-295)
    B(/^(\s*)(i|you|we|they|he|she) only (have|has|had) one (?=\p{L})/iu, "$1$2 $3 only one ");
    B(/(^\s*|(?:have|has|had) |^\s*there (?:is|was) )only one (?=(?!(?:of|who|that|is|was|i|you|he|she|we|they)(?!\p{L}))\p{L}+)/iu, (m, a) => (/\p{L}/u.test(a) ? `${a}xxsmedušše xxsmeokta ` : `${a}xxsmeDušše xxsmeokta `));
    B(/(?<!\p{L})(tv|television|light|lights|lamp|radio|computer|phone|telephone|machine|engine) (is|was|are|were) (?:turned|switched) off(?!\p{L})/giu, "$1 $2 xxsmejáddaduvvon");
    B(/(?<!\p{L})on Mars(?!\p{L})/gu, "xxsmeMarsas");
    // the rest = reasta, ei lepo (B170-293)
    B(/(?<!\p{L})(the) rest(?=\s*(?:[.,!?]|$)| (?:of|is|was|will|can|came|went)(?!\p{L}))/giu, (m, t) => (/^T/.test(t) ? "The xxnresten" : "the xxnresten"));
  } else {
    const P = { __proto__: null, jeg: "mus", du: "dus", han: "sus", hun: "sus", vi: "mis", dere: "dis", de: "sis" };
    B(/^(\s*)(det|dette) er alt (?:som )?(jeg|du|han|hun|vi|dere|de) (\p{L}+)(?=\s*[.!?]?\s*$)/iu, (m, a, d, p, v) => `${a}xxsme${/^dette$/i.test(d) ? "Dát" : "Dat"} xxsmelea xxsmebuot xxsmemaid ${/^har$/i.test(v) ? `xxsme${P[low1(p)]} xxsmelea` : `${p} ${v}`}`);
    B(/(?<= )alt (?:som )?(jeg|du|han|hun|vi|dere|de) (har|hadde)(?=\s*[.!?]?\s*$)/iu, (m, p, h) => `alt xxsmemaid xxsme${P[low1(p)]} xxsme${/^har$/i.test(h) ? "lea" : "lei"}`);
    B(/(?<= )alt (?:som )?(?=(?:jeg|du|han|hun|vi|dere|de) \p{L}+\s*[.!?]?\s*$)/iu, "alt xxsmemaid ");
    // Vannet i elva er kaldt, Er vannet kaldt?: substantiivi, ei verbi vanne (B170-289)
    B(/(^\s*|[.,!?] |(?<!\p{L})(?:at|hvis|når|fordi) |^\s*(?:er|var|hvor er|hvor var|hvorfor er|hvorfor var|hvordan er|hvordan var|nå er|i dag er|i dag var|i går var|hvor \p{L}+ (?:er|var)|xxsme\p{L}+ xxsme\p{L}+ (?:er|var)|smaker|koker|fryser) )(vannet)(?!\p{L})(?! (?:jeg|du|han|hun|vi|dere|de|blomst\p{L}*|plant\p{L}*|hagen|(?:i \p{L}+ )?(?:har |hadde )?(?:stig|steg|går|gikk|gått)\p{L}*)(?!\p{L}))/giu, (m, a, v) => `${a}${iso(v, "čáhci")}`);
    // Tørr ved, tørr fisk: adjektiivi, ei tør (uskaltaa); hoppe on tørin jälkeen verbi (B170-296)
    B(/^(\s*(?:(?:tusen |mange )?takk)) for (besøket|turen)(?=\s*[.!]?\s*$)/iu, (m, a, n) => `${a} xxsme${/^b/i.test(n) ? "galledeami" : "mátkki"} xxsmeovddas`);
    B(/(?<!\p{L})tørr ved (?=(?:er|var|brenner|brant)(?!\p{L}))/giu, (m) => (/^T/.test(m) ? "Tørre trær " : "tørre trær "));
    B(/^(\s*)tørr (?=(?!(?:jeg|du|han|hun|vi|dere|de|ikke|å)(?!\p{L}))\p{L}+)/iu, "$1Tørt ");
    B(/(?<!\p{L})(tør|tørr|turte|torde)( (?:jeg|du|han|hun|vi|dere|de))?( ikke)? hoppe(?!\p{L})/giu, "$1$2$3 å hoppe");
    B(/(?<!\p{L})på Mars(?!\p{L})/gu, "xxsmeMarsas");
  }
  if (/(?:thick|tykk|tykt)/i.ltx(text)) {
    if (eng) B(/^(\s*)thick clothes (?=keep|are|were|help|protect)/iu, "$1xxsmeAssás xxsmebiktasat ");
    B(NBL_LITTEA_ATTR, (m) => `${iso(m, "assás")} `);
    B(NBL_LITTEA_PRED, (m, a) => `${a} xxsme${/(?:^|\s)are(?!\p{L})|(?:^|\s)were(?!\p{L})|(?:books|walls|socks|clothes|øker|økene|klær|klærne|gger|ggene|kker|kkene|tter|ttene|sker|skene)(?: |$)/iu.ltx(a) ? "assát" : "assái"}`);
  }
  if (!eng) {
    // Hva foretrakk de? kuten Hva foretrekker du?
    B(/^(\s*)hva foretrakk (du|dere|han|hun|de|vi)(?=\s*\??\s*$)/iu, (m, a, p) => { const P = { __proto__: null, du: "don liikojit", dere: "dii liikuidet", han: "son liikui", hun: "son liikui", de: "sii liikojedje", vi: "mii liikuimet" }[p.toLowerCase()].split(" "); return `${a}xxsmeGuđii xxsme${P[0]} xxsme${P[1]} xxsmebuorebut`; });
    // I går så Biret en bjørn: så on se-verbin mennyt aika, ei de; suora sanajärjestys (Biret så en bjørn i går)
    B(/^(\s*)(i dag|i går|i kveld|i natt|i morges|i sommer|i vinter) så ((?!(?:Finland|Norge|Sverige)(?!\p{L}))\p{Lu}\p{Ll}+|(?:mannen|kvinnen|gutten|jenta|læreren|hunden|barnet|moren|faren|legen|naboen)) ((?:en|et|ei|to|tre|mange|barna|(?:min|sin|vår)(?!\p{L})) ?(?:\p{L}+ ?){0,3})(?=\s*[.!]?\s*$)/iu, (m, a, t, n, o) => (!/^\p{Lu}/u.test(n) && !/^(?:mannen|kvinnen|gutten|jenta|læreren|hunden|barnet|moren|faren|legen|naboen)$/.test(n) || /(?<!\p{L})ut\s*$/iu.test(o) ? m : `${a}${n[0].toUpperCase()}${n.slice(1)} så ${o.trim()} ${t[0].toLowerCase()}${t.slice(1)}`));
    // I dag har barna hund / lekt: suora sanajärjestys (Barna har hund i dag), jotta omistaja ja tekijä tunnistuvat
    B(/^(\s*)(i dag|i går|i kveld|i morgen|i år|i sommer|i vinter|nå|i natt) (har|hadde) ((?:\p{Lu}\p{Ll}+(?= (?:bursdag|møte)\s*[.!]?\s*$))|(?:min|mi|mine|din|di|dine|vår|våre|hans|hennes) (?:mor|far|søster|bror|barn|foreldre)|\p{L}+(?:en|et|a|ene))((?: (?:min|mi|mitt|mine|din|di|ditt|dine|vår|vårt|våre|hans|hennes|deres|til \p{Lu}\p{Ll}+)(?!\p{L}))?) ((?!(?:og|som|på|i|av|til|med|ikke|aldri|vært|blitt|alltid|allerede|også|jeg|du|han|hun|vi|dere|de|det)(?!\p{L}))\p{L}+(?: (?!(?:og|som|men|at|hvis|fordi)(?!\p{L}))\p{L}+){0,3})(?=\s*[.!]?\s*$)/iu, (m, a, t, h, n, om, o) => {
      const f = nblForms(low1(n)), oma = / /.test(n), nimi = /^\p{Lu}/u.test(n) && lauseNameId(n), maar = f.some((q) => q.pos === "N" && /Def/.ltx(q.cell || "")) && !f.some((q) => q.pos === "N" && !/Def/.ltx(q.cell || "")) && !f.some((q) => q.pos !== "N");
      return nimi && !om || maar || oma ? `${a}${n[0].toUpperCase()}${n.slice(1)}${om} ${h} ${o} ${t[0].toLowerCase()}${t.slice(1)}` : m;
    });
    // Nå er barna redde, Hvorfor er reinene ikke redde: monikon tekijä verbin jälkeen = ballet, balle, eai bala (B170-280)
    B(/(^\s*|\p{L},? )(er|var)( ikke)? ((?:barna|\p{L}{3,}ene)(?: (?:mine|dine|våre|hans|hennes|deres))?)( ikke)? redde(?=\s*(?:[.,!?]|$)| for (\p{L}))( for(?= \p{L}))?/giu, (m, a, v, e1, n, e2, _, f) => {
      const pt = /^v/i.test(v), e = e1 || e2, alku = !/\p{L}/u.test(a); if (alku && !/\?\s*$/.test(text)) return m;
      return `${a}${e ? alku ? `xxsmeEaigo ${n} xxsme${pt ? "ballan" : "bala"}` : `xxsmeeai xxsme${pt ? "ballan" : "bala"} ${n}` : `xxsme${alku ? (pt ? "Ballego" : "Balletgo") : pt ? "balle" : "ballet"} ${n}`}${f ? " fra" : ""}`;
    });
    // Lause, jonka toinen sanamuoto kääntyy oikein (harvinaiset lauseet, yö 31.12.)
    const finiitti = (w) => /^(?:er|var|har|hadde|kan|må|vil|skal)$/iu.test(w) || nblForms(low1(w)).some((q) => q.pos === "V" && /^(?:Prs|Prt)/.test(q.cell || ""));
    B(/(?<!\p{L})(et )?(ungt|gammelt|eldre|nygift|unge|gamle|eldre|nygifte) par(?!\p{L})/giu, (m, e, a) => (/^(?:ungt|gammelt)$/iu.test(a) || e ? `${e || ""}${a} paret` : `${a} parene`));  // pariskunta, ei muutama
    B(/(?<!\p{L})(en |ei )?(flokk|flokken)(?: av| med)? (?:rein|reiner|reinsdyr)(?!\p{L})/giu, (m, e, f) => `${e || ""}${!e && /^\p{Lu}/u.test(f) ? "Rein" : "rein"}${f.toLowerCase()}`);
    if (/(?<!\p{L})(?:bygg(?:er|es|de|e)|lag(?:er|es|de|e))(?!\p{L})/iu.test(text)) B(/ av tre(?=\s*[.!?]?\s*$)/iu, " xxsmemuoras");
    B(/^(\s*når) (har|hadde) (\p{Lu}\p{Ll}*[^sxz\P{Ll}]|\p{Ll}+(?:en|et)) bursdag(?=\s*\??\s*$)/iu, (m, a, h, n) => (/^(?:den|det)$/iu.test(n) ? m : `${a} ${/^har$/i.test(h) ? "er" : "var"} ${n}s bursdag`));
    B(/^(\s*)(i|på) (\p{Lu}\p{Ll}+) (har|hadde) (\p{L}{3,}(?:en|et|a)) (kontor|skole|hytte|butikk|avdeling|lager|møte)(?=\s*[.!]?\s*$)/iu, (m, a, i, p, h, n, o) => (nblForms(low1(n)).some((q) => q.pos === "N" && q.cell === "Sg+Def") ? `${a}${n[0].toUpperCase()}${n.slice(1)} ${h} ${o} ${i.toLowerCase()} ${p}` : m));
    // Å være gode venner er fint: täydennys on nominatiivissa
    B(/^(\s*)å være ((?:\p{L}+e )?)(\p{L}+) er (\p{L}+)(?=\s*[.!]?\s*$)/iu, (m, a, x, n, y) => (nblForms(low1(n)).some((q) => q.pos === "N" && q.cell === "Pl+Indef") && !nblForms(low1(n)).some((q) => q.cell === "Sg+Indef") && nblForms(low1(y)).some((q) => q.pos === "A") ? `${a}Det er ${y} å være ${x}${n}` : m));
    B(/^(\s*)(er|var) alle (?=(?:her|der|hjemme|borte|inne|ute|sammen)\s*\?)/iu, (m, a, v) => `${a}xxsme${/^e/i.test(v) ? "Leatgo" : "Ledjego"} xxsmebuohkat `);
    B(/^(\s*)er (\p{Lu}\p{Ll}+) og (\p{Lu}\p{Ll}+) redde(?=\s*\?)/u, "$1xxsmeBallabago $2 xxsmeja $3"); B(/^(\s*)Er (\p{Lu}\p{Ll}+) og (\p{Lu}\p{Ll}+) redde(?=\s*\?)/u, "$1xxsmeBallabago $2 xxsmeja $3");
    // Den ville hunden vår (sover), De ville hundene våre
    B(/^(\s*)(den|de) ville (\p{L}+(?:en|a|ene)) (vår|våre|min|mi|mine|din|di|dine|deres)(?=\s*[.!]?\s*$| (\p{L}+))/iu, (m, a, d, n, p, v) => ((!v || finiitti(v)) && nblForms(low1(n)).some((q) => q.pos === "N" && /Def/.test(q.cell || "")) ? `${a}xxsme${/^vår/i.test(p) ? "Min" : /^m/i.test(p) ? "Mu" : /^deres/i.test(p) ? "Sin" : "Du"} xxsmevilda ${n}` : m));
  } else {
    // Young people like music = Nuorat liikojit: monikko kuten lauseessa Many young people like (Ollu poistetaan: nblBothFix)
    B(/^(\s*)(?:(?:some|the|these) )?young people (?=(?!(?:in|from|with|of|at|on|who|and|or|to|for|as|by)(?!\p{L}))\p{L}+)/iu, "$1Many young people ");
    // This means big changes: means on verbi (objekti akkusatiiviin: nblBothFix)
    B(/^(\s*)(this|that) means (?:that )?(?=(?:i|we|you|he|she|they|it)(?!\p{L}))/iu, (m, a, d) => `${a}${d} xxsmemearkkaša that `);
    // Reading books is fun = To read books is fun: tekeminen + kohde (olisi muuten yhdyssana "lohkangirjjit")
    { const ING = { __proto__: null, reading: "read", writing: "write", eating: "eat", drinking: "drink", learning: "learn", driving: "drive", watching: "watch", cooking: "cook", speaking: "speak", buying: "buy" }, UI = { __proto__: null, ...ING, swimming: "swim" };
      B(/^(\s*)(\p{L}+ing) ((?!(?:here|there|in|on|at|with|to|for|and|or|of|about|from|by|up|out)(?!\p{L}))(?!(?:\p{L}+ )?(?:glasses|rooms?|lamps?|lists?|licen[cs]es?|schools?|tests?|lessons?|courses?|desks?|paper|class|classes|habits?|skills?|oils?|material|problems?|books? club)(?!\p{L}))\p{L}+(?: \p{L}+)?) (?=(?:is|was) (?:not )?(?:very |so |really )?(?:fun|nice|good|bad|hard|easy|difficult|important|useful|boring|healthy|necessary)\s*[.!]?\s*$)/iu, (m, a, v, o) => (ING[low1(v)] ? `${a}To ${ING[low1(v)]} ${o} ` : m));
      B(/^(\s*)living (alone|together) (?=(?:is|was)(?!\p{L}))/iu, "$1To live $2 ");
      B(/^(\s*)(swimming|reading|writing|eating|drinking) and (running|writing|reading|eating|drinking) (?:is|are) (?=\p{L}+\s*[.!]?\s*$)/iu, (m, a, x, y) => `${a}To ${UI[low1(x)]} and ${/^r.*nn/i.test(y) ? "run" : UI[low1(y)]} is `); }
    B(/^(\s*)(this|that|it) means (?=(?:big|great|many|new|more|small|a|an|the)(?!\p{L}))/iu, (m, a, d) => `${a}${d} xxsmemearkkaša `);
    B(/^(\s*)living (?=(?:here|there|in \p{L}+(?: \p{L}+)?) (?:is|was|can)(?!\p{L}))/iu, "$1xxsmeOrrun ");
  }
  // en stor, svart hund = stuora čáhppes beana: pilkku kahden määritteen välissä pois
  { const A = (w) => { const f = (eng ? enlForms("§" + low1(w)) : nblForms(low1(w))); return f.some((x) => x.pos === "A" && !/^(?:Comp|Sup)/.ltx(x.cell || "")); }, N = (w) => { const f = eng ? enlForms("§" + low1(w)) : nblForms(low1(w)); return f.some((x) => x.pos === "N"); };
    B(eng ? /(?<!\p{L})((?:a|an|the|two|three|four|five|six|seven|eight|nine|ten|many|my|your|his|her|our|their) )(\p{L}+), (\p{L}+) (\p{L}+)/giu : /(?<!\p{L})((?:en|et|ei|den|det|de|to|tre|fire|fem|seks|sju|syv|åtte|ni|ti|mange) )(\p{L}+), (\p{L}+) (\p{L}+)/giu, (m, a, x, y, n) => (A(x) && A(y) && N(n) ? `${a}${x} ${y} ${n}` : m)); }
  // kalde hender: hender on myös hende-verbi
  if (!eng) B(/(?<!\p{L})(varme|kalde|små|store|våte|tørre|skitne|rene|myke|harde|sterke|gode|flinke|frosne|(?:to|mine|dine|sine|begge)) hender(?!\p{L})/giu, (m, a) => `${a} hendene`);
  // ville dyr = vilda eallit (ei ville = halusi); hullet = reikä, ei adjektiivi eikä vaate (B170-258, -259)
  if (!eng) B(/(?<!\p{L})(?<!(?:hvorfor|hvordan|hvor|hva|hvem) )(ville) (?=(?:dyr|reinsdyr|rein|reiner|hester|hunder|katter|fugler|blomster|planter|vekster|bær|elger|ulver|rever|bjørner)(?!\p{L})|(?<=(?:de|disse|alle|mange|flere|to|tre|fire|fem|\p{L}+e) ville )(?:\p{L}*dyra|\p{L}*dyrene|hestene|hundene|kattene|fuglene|blomstene|plantene|vekstene|bærene|elgene|ulvene|reinene|revene|bjørnene)(?!\p{L}))/giu, (m, w, i, s) => {
    // Barna / De ville blomster: ville on lauseen ainoa verbi = halusivat (B170-268)
    const raja = /[.!?;:,]|(?<!\p{L})(?:at|fordi|hvis|når|da|men|siden|dersom)(?!\p{L})/iu;
    const enn = String(s).slice(0, i).split(raja).pop().trim().split(/\s+/), jal = String(s).slice(i + m.length).split(raja)[0].trim().split(/\s+/).slice(1);
    const v = (x) => x && nblForms(low1(x)).some((q) => q.pos === "V" && /^(?:Prs|Prt)/.test(q.cell || "")) || /^(?:er|var|har|hadde|kan|kunne|vil|må|måtte|skal|skulle|bør|burde|ble|blir)$/iu.test(x);
    const vika = enn[enn.length - 1], adj = (x) => { const f = nblForms(low1(x || "")); return f.some((q) => q.pos === "A" && q.cell === "Pl") && !f.some((q) => q.pos === "N" || q.pos === "V"); };
    if (/(?<!\p{L})når\s+$/iu.test(String(s).slice(0, i)) && !jal.some(v)) return m;  // Når ville dyr komme? = halusivat
    const maar = /^(?:\p{L}*dyra|\p{L}+ene)(?!\p{L})/iu.test(String(s).slice(i + m.length));
    if (maar && !/^(?:de|disse|alle|mange|flere)$/iu.test(vika) && !((adj(vika) || /^(?:to|tre|fire|fem|gamle)$/iu.test(vika)) && enn.some((x) => /^(?:de|disse|alle)$/iu.test(x)))) return m;
    // verbitön: Farlige ville dyr. De ville dyrene.
    if (!jal.length && (adj(vika) || maar && enn.length === 1 && /^(?:de|disse)$/iu.test(vika))) return `${iso(w, "vilda")} `;
    if (enn[0] && !v(enn[enn.length - 1]) && !/^(?:av|med|på|i|til|om|for|fra|mot|og|eller|som|to|tre|fire|fem|det|ikke|\d+)$/iu.test(enn[enn.length - 1]) && ![...enn, ...jal].some(v)) return m;
    return `${iso(w, "vilda")} `;
  });
  if (!eng) B(/(?<!(?<!\p{L})det )(xxsmevilda) dyr(?= \p{L})/giu, "$1 dyrene");  // dyr on myös kallis
  // Det ville dyret er farlig, Vi så den ville hunden = vilda; Det ville hunden ikke, Den ville hunden spise = halusi (B170-259)
  if (!eng) B(/(?<!\p{L})(den|det|denne|dette)( \p{L}+e)? ville (dyret|villdyret|fisken|hunden|hesten|katten|fuglen|reinen|laksen|ulven|bjørnen|reven|elgen|blomsten|planten)(?!\p{L})/giu, (m, a, x, n, i, s) => {
    const raja = /[.!?;:,]|(?<!\p{L})(?:at|fordi|hvis|når|da|men|siden|dersom|som|og)(?!\p{L})/iu, sanat = (x) => x.trim().split(/\s+/).filter(Boolean);
    const enn = sanat(String(s).slice(0, i).split(raja).pop()), jal = sanat(String(s).slice(i + m.length).split(raja)[0]);
    const f = (x) => nblForms(low1(x)).filter((q) => q.pos === "V"), v = (x) => /^(?:er|var|har|hadde|kan|kunne|vil|må|måtte|skal|skulle|bør|burde|ble|blir)$/iu.test(x) || f(x).some((q) => /^(?:Prs|Prt)/.test(q.cell || ""));
    if (jal[0] && (/^(?:ikke|aldri|ha|også|gjerne)$/iu.test(jal[0]) || !v(jal[0]) && f(jal[0]).some((q) => q.cell === "Inf"))) return m;
    return !enn.length && !jal.length || jal.some(v) || enn.some(v) || /^(?:av|med|på|i|til|om|for|fra|mot|hos|bak|foran|under|over|ved)$/iu.test(enn[enn.length - 1] || "") ? `${/^(?:denne|dette)$/iu.test(a) ? `${iso(a, "dát")} xxsmevilda` : iso(a, "vilda")}${x || ""} ${n}` : m;
  });
  // De fire ville ulvene, de tre svarte hundene: de on artikkeli, ei he
  if (!eng) B(/(?<!\p{L})(de) (to|tre|fire|fem|seks|sju|åtte|ni|ti) (?=(?:xxsme(?:vilda|čáhppes)|svarte) (\p{L}+(?:ene|a))(?!\p{L}))/giu, (m, d, q, n) => (nblForms(low1(n)).some((x) => x.pos === "N" && x.cell === "Pl+Def") ? `${/^D/.test(d) ? q[0].toUpperCase() + q.slice(1) : q} ` : m));
  // De farlige ville dyrene: vilda ensin, jotta toinen adjektiivi saa attribuuttimuodon (vilda váralaš eallit)
  if (!eng && /xxsmevilda/iu.test(text)) B(/(?<!\p{L})(?:(?:de|disse) )?(\p{L}+e) (xxsmevilda) (?=\p{L})/giu, (m, a, w) => (!/^(?:mange|alle|flere|begge|mine|dine|sine|våre|deres|egne|andre|noe|ikke|de|disse)$/iu.test(a) && (/^gamle$/iu.test(a) || nblForms(low1(a)).some((q) => q.pos === "A" && q.cell === "Pl") && !nblForms(low1(a)).some((q) => q.pos === "N" || q.pos === "V")) ? `${w} ${low1(a)} ` : m));
  // Her finnes / ligger / står / bor det gamle hus: det on muodollinen, vain adjektiivi näyttää monikon (B170-257)
  if (!eng) B(/(?<!\p{L})(?<!hv(?:a|em) )(er|var|finnes|fins|fantes|står|sto|stod|ligger|lå|bor|bodde|henger|hang|vokser|vokste) det( ikke)? (\p{L}+e|xxsmevilda) (\p{L}+)(?!\p{L})/giu, (m, v, ei, a, n) => {
    if (/^\p{Lu}/u.test(v) && !/^(?:Er|Var)$/.test(v)) return m;  // Står det nye hus i byen? jää ennalleen
    if (a === "xxsmevilda") return `${v}${ei || ""} ${a} ${n}`;
    if (n === "hus" && a === "hvite" || /^(?:hele|halve|siste|beste|lille|ville|egne|samme|\p{L}+este|øverste|nederste)$/iu.test(a) || !nblForms(low1(a)).some((x) => x.pos === "A" && x.cell === "Pl")) return m;
    const s = nblForms(low1(n)).filter((x) => x.pos === "N"); return s.some((x) => x.cell === "Pl+Indef") && !s.some((x) => /Def/.ltx(x.cell || "")) ? `${v}${ei || ""} ${a} ${n}` : m;
  });
  if (!eng) B(/^(\s*det (?:er|var) ikke )gamle (\p{L}+)(?!\p{L})/iu, (m, x, n) => { const s = nblForms(low1(n)).filter((q) => q.pos === "N"); return s.some((q) => q.cell === "Pl+Indef") && !s.some((q) => /Def/.ltx(q.cell || "")) ? `${x}xxsmeboares ${n}` : m; });  // gamle on myös substantiivi
  // svarte, varme ja lette ovat myös verbejä: Svarte hunder = čáhppes beatnagat, tre fine svarte biler (B170-246)
  if (!eng && /(?<!\p{L})(?:svarte|varme|lette) \p{L}/iu.ltx(text)) {
    const subst = (w) => nblForms(low1(w)).filter((x) => x.pos === "N"), adjPl = (w) => nblForms(low1(w)).some((x) => x.pos === "A" && x.cell === "Pl");
    // Har du svarte sko?, I dag kjøpte Biret varme klær, Jeg har ikke svarte sko: verbi on jo ollut, joten sana on määrite (B170-251)
    B(/(?<!\p{L})((?:[Hh]ar|[Hh]adde|[Ss]er|[Kk]jøper|[Kk]jøpte|[Bb]ruker|[Bb]rukte|[Tt]renger|[Tt]rengte|[Ff]inner|[Ff]ant|[Ee]ier|[Ee]ide|[Ff]år|[Ff]ikk|[Ss]elger|[Ss]olgte|[Øø]nsker|[Ee]lsker)(?: (?:jeg|du|han|hun|vi|dere|de|barna|\p{Lu}\p{Ll}+))?(?: ikke| aldri| alltid| også)?|[Åå] \p{L}+|(?:vil|ville|skal|kan|må|burde|bør) (?:kjøpe|bruke|se|ha|få|selge|finne)|^\s*Ikke|[Aa]v|(?:[Ee]r|[Vv]ar|[Ff]innes|[Ff]ins|[Ss]tår|[Ll]igger) det(?: ikke)?|^\s*[Dd]et (?:er|var)(?: ikke)?) (svarte|varme|lette) (\p{L}+)/gu, (m, a, w, n) => {
      const s = subst(n); if (!/^klær$/.test(n) && !s.some((x) => /^Pl/.ltx(x.cell || ""))) return m;
      const f = w === "svarte" ? "čáhppes" : w === "varme" ? "liegga" : /^(?:klær|sekk|jakk|sko|støvl|båt|ski|kof+ert|vesk|telt|materi|snø)/u.test(n) ? "geahppa" : "";
      return `${a.replace(/ det$/, "")} ${f ? "xxsme" + f : "enkle"} ${n}`;  // ligger det svarte sko = leat čáhppes gápmagat
    });
    for (const sana of ["svarte", "varme", "lette"]) B(new RegExp(`(^\\s*|(?<!\\p{L})(?:(\\p{L}+) )?)(${sana}) (\\p{L}+)`, "giu"), (m, a, p, w, n) => {
      const s = subst(n); if (!s.length && !/^(?:klær(?:ne)?|xxsmečáhppes|xxsmeliegga)$/iu.test(n)) return m;
      const mon = !s.length || s.some((x) => /^Pl/.ltx(x.cell || "")), l = low1(w);
      if (p && !/^(?:de|den|det|disse|denne|dette|to|tre|fire|fem|seks|sju|syv|åtte|ni|ti|mange|noen|få|flere|mine|dine|sine|våre|deres|hans|hennes|alle)$/iu.test(p) && !((adjPl(p) || /^xxsme(?:liegga|boares|čáhppes|geahppa|álkes|unna|smávva)$/iu.test(p)) && mon)) return m;
      if (!p && a.trim() === "" && text.search(/\p{L}/u) !== text.indexOf(m.trimStart())) return m;
      if (!p && !mon) return m;
      if (l !== "varme" && p && /^(?:de|den|det)$/iu.test(p) && !nblSvarteNp(p, n + text.slice(text.indexOf(m) + m.length))) return m;  // De svarte feil
      const f = l === "svarte" ? "čáhppes" : l === "varme" ? "liegga" : /^(?:klær|klærne|sekk|jakk|sko|støvl|båt|ski|kof+ert|vesk|telt|materi|snø)/iu.test(n) ? "geahppa" : "";
      if (!f) return m.replace(/lette/iu, (x) => (x[0] === "L" ? "Enkle" : "enkle"));  // helppo
      if (p && /^de[nt]$/iu.test(p)) return `${iso(p, f)} ${n}`;  // den varme bilen = liegga biila
      return `${a}${iso(w, f)} ${n}`;
    });
  }
  // De gode vennene: de on artikkeli, ei he
  if (!eng) B(/(?<!\p{L})(de) (\p{L}+e|xxsme(?:čáhppes|liegga|geahppa|álkes|vilda)) (\p{L}+ene|barna|beina|klærne)(?!\p{L})/giu, (m, d, x, n) => (/^xxsme/.test(x) || nblForms(low1(x)).some((q) => q.pos === "A" && q.cell === "Pl") && !nblForms(low1(x)).some((q) => q.pos === "V" && q.cell !== "Inf")) && (n === "klærne" || nblForms(low1(n)).some((q) => q.pos === "N")) ? `${/^D/.test(d) ? x.replace(/^(xxsme)?(\p{L})/u, (_, s, c) => (s || "") + c.toUpperCase()) : x} ${n}` : m);
  // to gamle svarte hunder: gamle on myös substantiivi (gamling)
  if (!eng) B(new RegExp(`(?<!\\p{L})(?:(de|den|det) )?(?:gamle|gammel|gammelt) (?=${NBL_PIENI_ADJ}e? \\p{L}+)(svarte (?=\\p{L}))?`, "giu"), (m, d, s) => `${iso(m, "boares")} ${s ? "xxsmečáhppes " : ""}`);  // svarte on myös svare-verbi
  if (/(?:small|little|liten|lille|lite)/i.ltx(text)) B(NBL_PIENI, (m, n1, n2) => `${iso(m, /^(?:children|men|women|people|mice|feet)$|[^s]s$/i.ltx(n1 || n2) && eng || /^små/i.ltx(m) ? "smávva" : "unna")} `);
  if (eng && /prefer/i.ltx(text)) {
    B(/['’]d prefer(?!\p{L})/giu, " would prefer"); B(/(?<!\p{L})would prefer (?=to \p{L})/iu, "would like ");
    const S = "(?<!\\p{L})(i|you|he|she|it|we|they|(?:my|your|his|her|our|their|the) \\p{L}+|(?!(?:to|do|does|did|will|could|might|not)(?!\\p{L}))\\p{Lu}\\p{Ll}+)( (?:always|usually|also|still|don['’]t|doesn['’]t|didn['’]t))? prefer", L = { __proto__: null, "": "like", s: "likes", red: "liked" };
    B(new RegExp(`${S}(s|red)? (?!to(?!\\p{L}))((?:(?!to(?!\\p{L})|over(?!\\p{L}))\\p{L}+ ){1,4})(?:to|over|rather than) (?=\\p{L})`, "iu"), (m, a, b, c, x) => `${a}${b || ""} ${L[(c || "").toLowerCase()]} ${x}xxsmebuorebut than `);
    B(new RegExp(`${S}(s|red)? (?=to \\p{L})`, "iu"), (m, a, b, c) => `${a}${b || ""} ${L[(c || "").toLowerCase()]} xxsmebuorebut `);
    B(new RegExp(`${S}(s|red)? ((?!to(?!\\p{L})|that(?!\\p{L})|not(?!\\p{L}))\\p{L}+(?: \\p{L}+){0,2})(?=\\s*(?:[.,!]|$))`, "iu"), (m, a, b, c, x) => `${a}${b || ""} ${L[(c || "").toLowerCase()]} ${x} xxsmebuorebut`);
    B(/^(\s*(?:do|does|did) (?:you|he|she|they|we|i|\p{Lu}\p{Ll}+)) prefer (?!to(?!\p{L}))((?:(?!to(?!\p{L})|over(?!\p{L})|or(?!\p{L}))\p{L}+ ){1,4})(?:to|over) (?=\p{L})/iu, "$1 like $2xxsmebuorebut than ");
    B(/^(\s*(?:do|does|did) (?:you|he|she|they|we|i|\p{Lu}\p{Ll}+)) prefer (?!to(?!\p{L}))((?:(?!to(?!\p{L}))\p{L}+ ?){1,5})(?=\s*\?)/iu, "$1 like $2 better");
    B(/^(\s*(?:what|which(?: \p{L}+)?) (?:do|does|did) (?:you|he|she|they|we|i)) prefer(?=\s*[?.]?\s*$)/iu, "$1 like better");
    B(/^(\s*)what (?=(?:do|does|did) (?:you|he|she|they|we|i) like better)/iu, "$1Which ");
  }
  if (eng) {
    B(/(?<!\p{L})(like|likes|liked|love|loves) ((?:(?!better(?!\p{L}))\p{L}+ ){1,4})better(?= than(?!\p{L})|\s*(?:[.,!?]|$)| here| there)/giu, "$1 $2xxsmebuorebut");
  } else {
    B(/^(\s*)foretrekker (du|dere|han|hun|de|vi) ((?:(?!eller(?!\p{L})|å(?!\p{L}))\p{L}+ ){1,3})(?:fremfor|framfor|foran)(?!\p{L})/iu, "$1Liker $2 $3xxsmebuorebut enn"); B(/^(\s*)foretrekker (du|dere|han|hun|de|vi) (?!å )((?:\p{L}+ ?){1,4})(?=\s*\?)/iu, (m, a, p, x) => `${a}Liker ${p} ${x.lrp(/ eller /iu, " xxsmevai ")} bedre`);
    B(/^(\s*)(?:hva|hvilken|hvilket) foretrekker (du|dere)(?=\s*\??\s*$)/iu, (m, a, p) => `${a}xxsmeGuđii ${/^du$/i.ltx(p) ? "xxsmedon xxsmeliikot" : "xxsmedii xxsmeliikobehtet"} xxsmebuorebut`);
    B(/(?<!\p{L})foretrekker ((?:(?!fremfor|framfor|foran)\p{L}+ ){1,3})(?:fremfor|framfor|foran) (?=\p{L})/giu, "liker $1xxsmebuorebut enn "); B(/(?<!\p{L})foretrakk ((?:(?!fremfor|framfor|foran)\p{L}+ ){1,3})(?:fremfor|framfor|foran) (?=\p{L})/giu, "likte $1xxsmebuorebut enn ");
    B(/(?<!\p{L})foretrekker (?=å \p{L})/giu, "liker xxsmebuorebut "); B(/(?<!\p{L})foretrekker (\p{L}+(?: \p{L}+)?)(?=\s*(?:[.,!]|$))/giu, "liker $1 xxsmebuorebut");
    const V = "(liker|likte)((?: (?:jeg|du|han|hun|vi|dere|de))?)";
    B(/^(\s*(?:liker|likte) (?:du|dere|han|hun|de|vi)) bedre ((?:\p{L}+ )?\p{L}+ eller \p{L}+)(?=\s*\?)/iu, "$1 $2 bedre");
    B(new RegExp(`(?<!\\p{L})${V} bedre ((?!å(?!\\p{L}))(?:(?!enn(?!\\p{L}))\\p{L}+ ){1,3})enn (?!å(?!\\p{L}))`, "giu"), "$1$2 $3xxsmebuorebut enn ");
    B(new RegExp(`(?<!\\p{L})${V} (å (?:(?!enn(?!\\p{L}))\\p{L}+ ){1,3})bedre(?= enn å(?!\\p{L}))`, "giu"), (m, v, p, x) => `${v}${p} xxsmebuorebut ${x.trimEnd()}`);
    B(new RegExp(`(?<!\\p{L})${V} bedre (?=å(?!\\p{L}))`, "giu"), "$1$2 xxsmebuorebut ");
    B(new RegExp(`(?<!\\p{L})${V} (?!(?:jeg|du|han|hun|vi|dere|de) bedre)((?:(?!enn(?!\\p{L}))\\p{L}+ ){1,5})bedre(?= enn(?!\\p{L})|\\s*(?:[.,!?]|$)| (?:nå|her|der|i dag)(?!\\p{L}))`, "giu"), "$1$2 $3xxsmebuorebut");
    B(/(^\s*|, )kom på besøk(?=\s*(?:[.,!?]|$)| (?:i|til|på|snart|igjen|en)(?!\p{L}))/giu, (m, a) => `${a}xxsme${a.trim() ? "b" : "B"}oađe xxsmeguossái`);
    B(/(^\s*|, )kom og besøk (?:meg|oss)(?=\s*(?:[.,!?]|$)| (?:i|til|på|snart|igjen|en)(?!\p{L}))/giu, (m, a) => `${a}xxsme${a.trim() ? "b" : "B"}oađe xxsmeguossái`);
    B(/(?<!\p{L})komme på besøk(?!\p{L})/giu, "komme xxsmeguossái");
  }
  // Vertailun sana samaan sijaan kuin edellinen: liikon dedjii buorebut go gáffii, … vai gáffii (myös adjektiivin kanssa: go ođđa filmmaide)
  const ill = (w) => { const l = low1(w), a = (eng ? enlForms("§" + l) : nblForms(l)).find((x) => x.pos === "N"), c = a && !NBL_VUODENAIKA[l] && (eng ? enlCandidates : nblCandidates)(a.base, "N")[0], f = c && nblForm(c.id, `${/^Pl/.ltx(a.cell || "") ? "Pl" : "Sg"}+Ill`); return f ? `xxsme${f}` : ""; };
  const attr = (w) => { const a = (eng ? enlForms("§" + low1(w)) : nblForms(low1(w))).find((x) => x.pos === "A"), c = a && (eng ? enlCandidates : nblCandidates)(a.base, "A").find((r) => r.pos === "A"); return c ? nblForm(c.id, "Attr") || "" : ""; };
  const adj = (w) => (eng ? enlForms("§" + low1(w)) : nblForms(low1(w))).some((x) => x.pos === "A");
  if (eng) B(/^(\s*(?:do|does|did) (?:you|he|she|they|we|i|\p{Lu}\p{Ll}+) (?:like|love) (?:\p{L}+ ){1,3})more than (?=\p{L}+\s*\?)/iu, "$1xxsmeeambbo than ");
  if (eng) B(/((?<!\p{L})(\p{L}+) (\p{L}+) xxsmebuorebut than )(red|white|green|black|brown|hot|cold|new|old|fresh)(?=\s*(?:[.,!?]|$))/iu, (m, a, x, n, y) => (adj(x) && ill(n) ? `${a}${y} ${n}` : m));
  B(/(xxsme(?:buorebut|eambbo) (?:than|enn) )((?:the )?)((?:\p{L}+ )?)(\p{L}+)(?=\s*(?:[.,!?]|$))/iu, (m, a, d, x, w) => { if (x && !adj(x.trim()) || adj(w) && !x || x && (eng ? enlCandidates : nblCandidates)(low1(x + w), "N").length) return m;
    const f = ill(w), at = x && attr(x.trim()); return f && (!x || at) ? `${a}${at ? `xxsme${at} ` : ""}${f}` : m; });
  if (!eng) {
    B(/^(\s*(?:liker|likte) (?:du|dere|han|hun|de|vi) (?:\p{L}+ )?\p{L}+ )(?:eller|xxsmevai) (\p{L}+)(?=(?: bedre| xxsmebuorebut)?\s*\?)/iu, (m, a, w) => { const f = ill(w); return f ? `${a}xxsmevai ${f}` : m; });
  }
  B(/(?<=xxsmebuorebut (?:than|enn) )(?:the )?(\p{L}+)(?=\s*(?:[.,!?]|$))/giu, (m, w) => (NBL_VUODENAIKA[w.toLowerCase()] ? `xxsme${NBL_VUODENAIKA[w.toLowerCase()]}` : m));
  B(/(?<=xxsmebuorebut than )that one(?=\s*(?:[.,!?]|$))/iu, "xxsmeduosa"); B(/(?<=xxsmebuorebut than )this one(?=\s*(?:[.,!?]|$))/iu, "xxsmedása");
  return text;
}
function nblInfRules(text, eng) {
  const low = (x) => x.toLowerCase(), inf = (w) => nblInfOf(low(w), eng).some((a) => a.cell === "Inf"), ka = (w) => (NBL_TAITO.ltx(low(w)) ? "máhttit" : "sáhttit");
  const B = (re, f) => { text = text.lrp(re, f); }, cap = (m, w) => (/^\p{Lu}/u.ltx(m) ? w[0].toUpperCase() + w.slice(1) : w);
  if (eng) {
    if (!/(?<!\p{L})(?:able to|not to|without|not \p{L}+ing)(?!\p{L})/iu.ltx(text)) return text;
    B(/^(\s*)(?:was|were) (i|you|he|she|we|they) able to (\p{L}+)/iu, (m, a, q, v) => { const k = NBL_P[low(q)], f = nblV("sáhttit", k, true), z = f && inf(v) && nblAbe(low(v), eng, 1); return z ? `${a}xxsme${f[0].toUpperCase()}${f.slice(1)}go xxsme${["mun", "don", "son", "mii", "dii", "sii"][k]} ${z}` : m; });
    B(/^(\s*)(are|is|was|were|will) (i|you|he|she|we|they|it) (?:be )?able to(?!\p{L})/iu, (m, a, v, q) => `${a}${/^w(?:as|ere)$/i.ltx(v) ? "Could" : "Can"} ${q} `.trimEnd());
    B(/(?<!\p{L})(what|who|where|when|how|why) (are|is|was|were) (i|you|he|she|we|they|it) able to(?!\p{L})/giu, (m, w, v, q) => `${w} ${/^w/i.ltx(v) ? "could" : "can"} ${q}`);
    B(/(?<!\p{L})(?:have|has|had|['’]ve) been able to(?!\p{L})/giu, (m) => (/^['’]/.ltx(m) ? " " : "") + "could"); B(/(?<!\p{L})(may|might) be able to(?!\p{L})/giu, "$1");
    B(/(?:(?<!\p{L})(?:am|is|are)( not)?|(?<!\p{L})(will)( not)? be|['’](?:m|re|s|ll be)( not)?) able to(?!\p{L})/giu, (m, n, w, n2, n3) => (/^['’]/.ltx(m) ? " " : "") + (n || n2 || n3 ? "cannot" : "can"));
    B(/(?<!\p{L})(?:isn['’]t|aren['’]t|won['’]t be) able to(?!\p{L})/giu, "cannot"); B(/(?<!\p{L})(?:wasn['’]t|weren['’]t|was not|were not) able to(?!\p{L})/giu, "couldn't"); B(/(?<!\p{L})(?:was|were) able to(?!\p{L})/giu, "could");
    B(/^(\s*)(?:being|to be) able to (\p{L}+)((?: \p{L}+){0,5}?) (is|was)(?!\p{L})/iu, (m, a, v, x, b) => (inf(v) ? `${a}To xxsme${ka(v)} to ${v}${x} xxsme${/^i/i.ltx(b) ? "lea" : "lei"}` : m));
    B(/^(\s*)(?:being|to be) able to (\p{L}+)/iu, (m, a, v) => (inf(v) ? `${a}To xxsme${ka(v)} to ${v}` : m));
    B(/(?<!\p{L})(?:(?:have|has|had)(?: not|n['’]t)|(?:['’](?:ve|s) not)) been able to(?!\p{L})/giu, (m) => (/^['’]/.ltx(m) ? " " : "") + "couldn't");
    B(/(?<=(?:to|must|should|might|may) )be able to (\p{L}+)/giu, (m, v) => (inf(v) ? `xxsme${ka(v)} to ${v}` : m));
    B(/(?<=(?:prefer|prefers|preferred|decided|better|chose|like|likes) )not to say(?!\p{L})/giu, "to be xxsmedajakeahttá");
    B(/(?<!\p{L}|(?:am|is|are|was|were|or|used|ought|have|has|had|as|order|careful|if|did|do|does) |['’](?:m|s|re|t) )not to (?!be(?!\p{L})|have(?!\p{L})|mention)(\p{L}+)/giu, (m, v, off, all) => { const f = off && inf(v) && nblAbe(low(v), eng); return f ? `to be ${f}` : m; });
    B(/^(\s*)not (\p{L}{2,}ing)(?=(?: \p{L}+){0,4} (?:is|was|can|will)(?!\p{L}))/iu, (m, a, v) => { const f = nblAbe(low(v), eng); return f ? `${a}xxsmeLeat ${f}` : m; });
    B(/(?<!\p{L})without (?=(\p{L}{2,}ing)(?!\p{L}))\p{L}+/giu, (m, v) => { const f = /^(?:anything|nothing|everything|clothing|heating|lightning|morning|evening)$/i.ltx(v) ? "" : nblAbe(low(v), eng); return f ? `xxsme${cap(m, "almmá")} ${f}` : m; });
    return nblAbeObj(text);
  }
  if (!/(?<!\p{L})(?:å|kunne[t]?|innebær\p{L}*|innebar|uten|lot|lar|livsmestring|utforsking\p{L}*|gjenbruk\p{L}*|etterrettelig\p{L}*)(?!\p{L})/iu.ltx(text)) return text;
  // Koulun sanoja (Udirin saamenkieliset opetussuunnitelmat): utforsking = suokkardeapmi, livsmestring = eallinhálddašeapmi
  B(/(?<!\p{L})utforsking(en)?(?!\p{L})/giu, (m, e) => cap(m, "gransking") + (e || "")); B(/^(\s*(?:\p{L}+ og )?)livsmestring(?= (?:og \p{L}+ )?(?:er|var|blir|handler|betyr)(?!\p{L}))/iu, (m, a) => `${a}xxsme${cap(a.trim() ? "a" : "A", "eallinhálddašeapmi")}`);
  B(/(?<!\p{L})gjenbrukes(?!\p{L})/giu, "xxsmeođđasit brukes"); B(/(?<!\p{L})gjenbruke(r)?(?!\p{L})/giu, "bruke$1 xxsmeođđasit");
  B(/(?<!\p{L})på en etterrettelig måte(?!\p{L})/giu, "xxsmedárkilasti xxsmeláhkai"); B(/(?<!\p{L})etterrettelig(e)?(?!\p{L})/giu, "pålitelig$1");
  B(/(?<!\p{L})(innebærer|innebære|innebar|innebåret)(?!\p{L})/giu, (m) => ({ innebærer: "betyr", "innebære": "bety", innebar: "betydde", "innebåret": "betydd" })[low(m)]);
  // Mestre: å beherske; mestre livet = birget eallimis
  B(/(?<!\p{L})(å|skal|skulle|vil|kan|må|bør|kunne|og) mestre (livet|hverdagen)(?!\p{L})/giu, (m, a, x) => `${a} xxsmebirget xxsme${/^l/i.ltx(x) ? "eallimis" : "árgabeaivvis"}`);
  B(/(?<!\p{L})(å|skal|skulle|vil|kan|må|bør|kunne) mestre(?!\p{L})/giu, "$1 beherske");
  // Å lese og skrive er: molemmat infinitiiveinä (lea)
  B(/^(\s*å (?:kunne )?\p{L}+(?: \p{L}+){0,2} og )(\p{L}+)(?=(?: \p{L}+){0,3} (?:er|var|blir|ble|betyr|krever|tar)(?!\p{L}))/iu, (m, a, v) => (inf(v) ? `${a}å ${v}` : m));
  // Å kunne samisk, skal kunne dette (ilman verbiä) = máhttit
  B(/(?<=^\s*)å kunne samisk(?!\p{L})/iu, "xxsmeMáhttit xxsmesámegiela");
  B(/(?<!\p{L})(å|må|skal|skulle|bør|burde) kunne (?=(\p{L}+))/giu, (m, a, v) => (!inf(v) && (/^(?:dette|det|disse|alt|mye|noe|litt)$/i.ltx(v) || nblForms(low(v)).length && nblForms(low(v)).every((x) => x.pos === "N" || x.pos === "A")) && !/(?:es|s)$/.ltx(v) ? (/^Å/.ltx(a) ? "xxsmeMáhttit " : `${a} xxsmemáhttit `) : m));
  B(/^(\s*)å kunne (?:å )?(\p{L}+)/iu, (m, a, v) => (inf(v) ? `${a}xxsme${cap("X", ka(v))} å ${v}` : m));
  B(/(?<!\p{L})(?<!for )å kunne (\p{L}+)/giu, (m, v) => (inf(v) ? `å xxsme${ka(v)} å ${v}` : m));
  // Vil kunne hjelpe = sáhttá; må/skal/bør kunne = ferte/galgá/berre sáhttit
  B(/(?<!\p{L})(vil|ville)((?: (?:jeg|du|han|hun|vi|dere|de|det|alltid|også|snart|ikke|gjerne))*) kunne (\p{L}+)/giu, (m, a, x, v, off, all) => (!inf(v) ? m : NBL_TAITO.ltx(low(v)) && /(?:^|\s)(?:jeg|vi)$/i.ltx(all.slice(0, off).trimEnd()) ? `${a}${x} xxsmemáhttit å ${v}` : `${/^ville$/i.ltx(a) ? cap(m, "kunne") : cap(m, "kan")}${x} ${v}`));
  B(/(?<!\p{L})(må|måtte|skal|skulle|bør|burde)((?: (?:jeg|du|han|hun|vi|dere|de|det|alle|alltid|også|snart|ikke))*) kunne (\p{L}+)/giu, (m, a, x, v) => (inf(v) ? `${a}${x} xxsme${ka(v)} å ${v}` : `${a}${x} xxsmesáhttit ${v}`));
  B(/(?<!\p{L})(?<!(?:for|enn) )å ikke (?!være(?!\p{L})|ha(?!\p{L})|bli(?!\p{L})|kunne|snakke om|si(?!\p{L}))(\p{L}+)/giu, (m, v) => { const f = inf(v) && nblAbe(low(v), eng); return f ? (/^Å/.ltx(m) ? `xxsmeLeat ${f}` : `å være ${f}`) : m; });
  B(/(?<=(?<!\p{L})(?:meg|deg|seg|oss|dere) for )å ikke (\p{L}+)/giu, (m, v) => { const f = inf(v) && nblAbe(low(v), eng); return f ? `å være ${f}` : m; });
  B(/(?<!\p{L})(lot|lar|la|late) være å (\p{L}+)/giu, (m, a, v) => { const f = inf(v) && nblAbe(low(v), eng); return f ? `${{ lot: "var", lar: "er", la: "være", late: "være" }[low(a)]} ${f}` : m; });
  B(/(?<!\p{L})uten å (?!være(?!\p{L})|ha(?!\p{L})|bli(?!\p{L}))(\p{L}+)/giu, (m, v) => { const f = inf(v) && nblAbe(low(v), eng); return f ? `xxsme${cap(m, "almmá")} ${f}` : m; });
  text = nblAbeObj(text);
  B(/(?<!\p{L})å gå på ski(?!\p{L})/giu, (m) => (/^Å/.ltx(m) ? "xxsmeČuoigat" : "å xxsmečuoigat"));
  B(/^(\s*)å stå opp(?!\p{L})/iu, "$1xxsmeLihkkat"); B(/^(\s*)å si (?!til|at)(?=\p{L})/iu, "$1xxsmeDadjat ");
  B(/^(\s*)å be om hjelp(?!\p{L})/iu, "$1xxsmeBivdit xxsmeveahki"); B(/^(\s*)å gå på (skolen?|kino|jakt)(?!\p{L})/iu, (m, a, w) => a + (/^s/i.ltx(w) ? "xxsmeVázzit xxsmeskuvlla" : /^k/i.ltx(w) ? "xxsmeMannat xxsmekinoi" : "xxsmeMannat xxsmebivdui"));
  B(/^(\s*)å få (?:barn|babyer)(?!\p{L})/iu, "$1xxsmeOažžut xxsmemánáid");
  B(/^(\s*)å få penger(?!\p{L})/iu, "$1xxsmeOažžut xxsmeruđa");
  return text;
}
// Säännöt kolmen kielen vertailusta (28.12.): englannille ja norjalle yhdessä, ennen muita sääntöjä
// Onko isolla alkava sana paikan nimi (Oslo, Norway), ei henkilön
function lauseNbPlace(w) {
  try { return all("SELECT 1 AS n FROM dictionary WHERE subtype = 'Prop' AND (sme_lemma = ? OR nob_translation = ? OR eng_translation = ?) LIMIT 1", [w, w, w]).length > 0 && !NBL_NAMEWORD.test(w) && !(typeof ENL_NAMEWORD !== "undefined" && ENL_NAMEWORD.test(w)); } catch (e) { return false; }
}
// Kiinteät sanonnat (29.12.): koko lauseke -> valmis saame (lähteet: sovelluksen Tervehdykset-lista, sanakirja, tekstit)
const NB_PH = [
  [/^(?:bare bra|helt fint|fint|veldig bra),? takk(?: skal du ha)?|^takk,? (?:bare )?bra|^jo,? takk,? (?:bare )?bra/iu, "Bures, giitu"],
  [/^ikke så (?:bra|godt)/iu, "Ii nu bures"],
  [/^ikke så (?:verst|ille|dårlig)/iu, "Ii nu headju"],
  [/^(?:takk,? )?i like måte|^takk,? (?:det )?samme(?: til deg)?|^takk,? detsamme|^takk,? det samme/iu, "Giitu, seammá"],
  [/^hils (?:til )?alle(?: sammen)?/iu, "Dearvvuođat buohkaide"],
  [/^det (?:synes|syns|tror|mener) jeg også/iu, "Mun jáhkán nu maiddái"],
  [/^hva er i veien/iu, "Mii lea boastut"],
  [/^sov godt og drøm søtt/iu, "Oađe bures ja čáppa nieguid"],
  [/^drøm søtt/iu, "Oađe njálgát"],
  [/^jeg bare (?:ser|kikker)/iu, "Mun geahčan dušše"],
  [/^behold (?:veksle)?pengene|^behold resten/iu, "Doala smávvaruđa"],
  [/^(?:det gjør (?:ingenting|ikke noe)|ingen årsak|det er ingenting)/iu, "Ii dat daga maidege"],
  [/^vær så god,? alle sammen|^vær så god/iu, "Leage buorre"],
  [/^jeg beklager(?: det)?|^jeg er lei for det/iu, "Mun šállošan dan"],
  [/^(?:jeg )?kondolerer/iu, "Válddán oasi morrašii"],
  [/^god bedring/iu, "Buorrán fargga"],
  [/^god app?etitt/iu, "Buorre borranmiella"],
  [/^skål/iu, "Skole"],
  [/^hils (?:alle )?(?:der )?hjem(?:me)?|^hilsen hjem/iu, "Dearvvuođat ruoktot"],
  [/^(?:det er )?(?:så )?lenge siden sist/iu, "Dat lea guhkes áigi"],
  [/^det var alt/iu, "Die buot"],
];
const EN_PH = [
  [/^(?:i['’]m |i am )?(?:fine|very well|good|great),? thanks?(?: you)?/iu, "Bures, giitu"],
  [/^not (?:so|too|very) (?:well|good|great)/iu, "Ii nu bures"],
  [/^not (?:so |too |that )bad/iu, "Ii nu headju"],
  [/^here (?:you (?:are|go)|it is)/iu, "Leage buorre"],
  [/^(?:thanks?(?: you)?,? )?(?:the )?same to you|^thanks?(?: you)?,? you too/iu, "Giitu, seammá"],
  [/^(?:never mind|it doesn['’]t matter|don['’]t mention it|no worries)/iu, "Ii dat daga maidege"],
  [/^i(?:['’]m| am) (?:so |very )?sorry about (?:that|it)/iu, "Mun šállošan dan"],
  [/^i apologi[sz]e/iu, "Mun bivddán ándagassii"],
  [/^(?:my|our) (?:deepest |sincere )?condolences/iu, "Válddán oasi morrašii"],
  [/^great(?=\s*[!.]?\s*$)/iu, "Fiinnis"],
  [/^(?:that['’]?s|that is) great(?=\s*[!.]?\s*$)/iu, "Dat lea fiinnis"],
  [/^(?:i['’]ll|i will) be (?:right (?:there|back|with you)|back in a (?:moment|minute))/iu, "Mun boađán dakkaviđe"],
  [/^at what time/iu, "Goas"],
  [/^well done/iu, "Buorre bargu"],
  [/^(?:sorry|excuse me) (?:to|for) (?:disturb|bother)(?:ing)?(?: you)?/iu, "Ándagassii hehttehus"],
  [/^sleep well and sweet dreams/iu, "Oađe bures ja čáppa nieguid"],
  [/^sweet dreams/iu, "Oađe njálgát"],
  [/^get well soon/iu, "Buorrán fargga"],
  [/^(?:cheers)/iu, "Skole"],
  [/^good afternoon/iu, "Buorre beaivi"],
  [/^long time no see/iu, "Dat lea guhkes áigi"],
  [/^that(?:['’]s| is| was) all/iu, "Die buot"],
  [/^welcome to (?:our (?:home|house|place)|us)/iu, "Buresboahtin midjiide"],
  [/^please(?=\s*[.!]?\s*$)/iu, "Leage nu buorre"],
  [/^sure(?=\s*[.!]?\s*$)/iu, "Dieđusge"],
  [/^yes,? (?:i|we|he|she|they|it) (?:do|does|did)/iu, "Juo"],
];
function nbPhrase(text, eng) {
  const m0 = /^\s*/.lex(text)[0], s = text.slice(m0.length);
  for (const [re, sme] of eng ? EN_PH : NB_PH) { const m = re.exec(s); if (!m || !/^\s*(?:[.!?,;–-]|$)/.ltx(s.slice(m[0].length))) continue; return m0 + sme.split(" ").map((w) => w.lrp(/^(\p{L}+)/u, "xxsme$1")).join(" ") + s.slice(m[0].length); }
  return text;
}
// "stuoris" šaddat-verbin jälkeen monikon subjektilla -> stuorrát
function nblAdjCell(w, cell) {
  try {
    const x = all("SELECT p.word_id AS id FROM paradigms p JOIN dictionary d ON d.id = p.word_id JOIN tags t ON t.id = p.tag_id WHERE p.surface = ? AND d.pos = 'A' AND t.tag = 'Sg+Nom' LIMIT 1", [w])[0], y = x && loadWord(x.id).paradigm.get(cell), f = Array.isArray(y) ? y[0] : y;
    return (typeof f === "string" ? f : f?.surface) || "";
  } catch (e) { return ""; }
}
// Aiheverbit (29.12.): verbi jäsennetään ostaa-verbinä (objektin sija säilyy) ja vaihdetaan tuloksessa (nblBothFix)
const NBX_DET = "(?:(?:den|det|de|en|ei|et|min|mitt|mine|sin|sitt|sine|din|ditt|vår|vårt|hans|hennes|to|tre|noen|alle|the|a|an|my|your|his|her|our|their|this|that|these|all|both|two|three|some|me|you|him|us|them|meg|deg|ham|henne|oss|dem)(?!\\p{L}))";
const NBX_S = "(?<=(?:^\\s*|(?<!\\p{L})(?:jeg|du|han|hun|vi|dere|de|må|kan|skal|vil|å|har|legen|mora|faren|sykepleieren)\\s))";
const NBX_CARE = "(?:(?:the |a |my |your |his |her |our |their |my own )?(?:\\p{L}+ )?)";
const NBX = [
  ["nob", /(?<!\p{L})(ha) på (?:deg|meg|seg|oss|dere)(?= \p{L}|\s*\?)/giu, "atnit"],
  ["nob", /(?<!\p{L})(passet|passer|passe)(?: på)? (?=(?:barna|barn|barnet|ungene|ungen|hunden|hundene|katta|katten|babyen|lillesøster\p{L}*|lillebror\p{L}*|barnebarn\p{L}*|huset|dyra|dyrene|reinen|kalven)(?!\p{L}))/giu, "geahččat"],
  ["nob", /(?<!\p{L})(brant|brenner|brenne) ned (?=(?:huset|husene|hytta|hytten|låven|skolen|kirka|kirken|byen|brua|naustet|gamma)(?!\p{L}))/giu, "boaldit"],
  ["nob", /(?<!\p{L})(dekk) (?=(?:på )?bordet(?!\p{L}))/giu, "láhčit"],
  ["nob", /(?<!\p{L})(?<!på å )(stryker|strøk|stryke|stryk) (?=(?:\p{L}+ )?(?:skjort|klær|bluse|buks|duk|kjole|gardin|tøy|drakt|\p{L}+skjort)\p{L}*)/giu, "liktet"],
  ["eng", /(?<!\p{L})(ironed|irons|ironing|iron) (?=(?:(?:my|your|his|her|our|their|the|a|some) )?(?:\p{L}+ )?(?:shirt|xxnkjole|clothe|blouse|trouser|pant|skirt|dress|tablecloth|curtain)\p{L}*)/giu, "liktet"],
  ["nob", /(?<!\p{L})(kvesser|kvesset|kvesste|kvesse|kvess) (?=\p{L})/giu, "čohkat"],
  ["nob", /(?<!\p{L})(pisker|pisket|piske|pisk) (?=(?:\p{L}+ )?(?:egg|fløte|krem|røre)\p{L}*)/giu, "fierrut"],
  ["nob", /(?<!\p{L})(hever|hevet) (?=(?:stemmen|armen|hånda|hånden|glasset|glassene)(?!\p{L}))/giu, "loktet"],
  ["nob", /(?<!\p{L})(hever|hevet|heve) (?=(?:penger|pengene|lønna)(?!\p{L}))/giu, "váldit"],
  ["eng", /(?<!\p{L})(beats|beat|whisked|whisks|whisk) (?=(?:the |two |three |some )?(?:eggs?|egg whites|cream|batter)(?!\p{L}))/giu, "fierrut"],
  ["eng", /(?<!\p{L})(caught|catches|catch) (?=(?:(?:a|an|the|some|two|three|many|no) )?(?:(?:big|small|nice|huge|large) )?(?:fish|pike|salmon|trout|char|perch|whitefish|cod|grayling)(?!\p{L}))/giu, "oažžut"],
  ["nob", /(?<!\p{L})(grer|gredde|gre) (?=\p{L})/giu, "čohkut"],
  ["nob", /(?<!\p{L})(følger|fulgte|følge) (?=(?:barna|barnet|sønnen|dattera|datteren|ungene|dem|ham|henne)(?: \p{L}+)? til(?!\p{L}))/giu, "doalvut"],
  ["nob", /(?<!\p{L})(når|nådde) (?=(?:toppen|målet|bussen|toget|fergen|ferga|flyet)(?!\p{L})\s*(?:[.!]|$))/giu, "olahit"],
  ["eng", /(?<!\p{L})(combed|combs|comb) (?=(?:my|your|his|her|our|their|the) )/giu, "čohkut"],
  ["eng", /(?<!\p{L})(returned|returns|return) (?=(?:it|them|this|that)(?!\p{L}))/giu, "máhcahit"],
  ["eng", /(?<!\p{L})(took|takes|take) out (?=(?:the )?(?:rubbish|trash|garbage|bins?)(?!\p{L}))/giu, "doalvut"],
  ["eng", /(?<!\p{L})(burned|burnt) down (?=(?:the|my|his|her|our|their|a) \p{L}+)/giu, "boaldit"],
  ["eng", /(?<!\p{L})(looked|looks|looking|look) after (?=\p{L})/giu, "geahččat"],
  ["eng", /(?<!\p{L})(set|sets|laid) (?=the table(?!\p{L}))/giu, "láhčit"],
  ["nob", /(?<!\p{L})(pumpet|pumper|pumpe)(?: opp)? (?=(?:dekk|dekket|dekkene|ballen|hjulet|hjulene|sykkelen|båten|madrassen)(?!\p{L}))/giu, "pumpet"],
  ["nob", new RegExp(`${NBX_S}(tauet|tauer|taue) (?!(?:er|var|blir|ble|har|ligger|henger|må|kan|skal|som|til|på|i|og|røk|ryker)(?!\\p{L}))(?=\\p{L}+)`, "giu"), "geasehit"],
  ["nob", /(?<!\p{L})(saget|sager|sage) av (?=\p{L})/giu, "sahát"],
  ["nob", /(?<!\p{L})(sveiset|sveiser|sveise) (?=\p{L})/giu, "áhcahit"],
  ["nob", /(?<!\p{L})(undertegnet|undertegner|undertegne) (?=\p{L})/giu, "vuolláičállit"],
  ["nob", new RegExp(`(?<!\\p{L})(pleide|pleier|pleie|pleid) (?!å(?!\\p{L}))(?=(?:${NBX_DET}|pasienten|pasientene|pasienter|mora|moren|faren|far|mor|barnet|kalven|reinen|dyret|dyrene|hesten|såret|syke|gamle|besteforeldre\\p{L}*|bestemor|bestefar))`, "giu"), "dikšut"],
  ["nob", /(?<!\p{L})(tok|tar|ta) av (?=(?:hjulet|hjulene|lokket|dekket|dekkene|døra|døren|tilhengeren|plasteret)(?!\p{L}))/giu, "gáidadit"],
  ["nob", /(?<!\p{L})(kuttet|kutter|kutte|kutt)(?: av)? (?=(?:tauet|snora|snoren|greina|grenen|greiner|tråden|ledningen|brødet|kjøttet|håret|gresset|repet|osten|båndet)(?!\p{L}))/giu, "čuohppat"],
  ["nob", /(?<!\p{L})(mistet|mister|miste) (?=(?:glasset|koppen|tallerkenen|fatet|vasen|flaska|flasken|egget|eggene)(?!\p{L}))/giu, "gahčahit"],
  ["nob", /(?<!\p{L})(pakket|pakker|pakke|pakk) ut (?=\p{L})/giu, "burgit"],
  ["nob", /(?<!\p{L})(fanget|fanger|fange|fikk tak i) (?=(?:ballen|baller|pucken)(?!\p{L}))/giu, "dohppet"],
  ["nob", /(?<!\p{L})(kjørte|kjører|kjøre) forbi (?=\p{L})/giu, "vuodjit"],
  ["eng", /(?<!\p{L})(overtook|overtakes|overtake|drove past|drives past) (?=\p{L})/giu, "vuodjit"],
  ["eng", /(?<!\p{L})(withdrew|withdraws|withdraw) (?=(?:the |some |all |my |his |her )?(?:money|cash|\d+))/giu, "loktet"],
  ["eng", new RegExp(`(?<!\\p{L})(?<!(?:was|were|is|are|be|been|the) )(accused|accuses|accuse) (?=${NBX_DET}|xxsme)`, "giu"), "sivahallat"],
  ["eng", /(?<!\p{L})(closed) (?=(?:the|all|my|his|her) (?:programs?|apps?|files?|browser)(?!\p{L}))/giu, "gokčat"],
  ["eng", /(?<!\p{L})(installed|installs) (?=(?:the|a|this|my|new) (?:new )?(?:programs?|apps?|software|game)(?!\p{L}))/giu, "installeret"],
  ["eng", /(?<!\p{L})(sawed|saws) off (?=\p{L})/giu, "sahát"],
  ["eng", /(?<!\p{L})(bandaged|bandages) (?=(?:the|my|his|her|a) )/giu, "čatnat"],
];
function nbxRewrite(text, eng) {
  for (const [l, re] of NBX) if ((l === "eng") === eng) text = text.lrp(re, (m, v, ...z) => {
    const low = v.toLowerCase().split(" ")[0], all = z[z.length - 1], off = z[z.length - 2], p = String(typeof all === "string" ? all : text).slice(0, typeof off === "number" ? off : 0);
    if (eng) return /(?<!\p{L})(?:did|didn['’]t|did not|to|must|can|could|will|would|should|don['’]t|not)\s*$|(?:do|does|did|can|could|will|would|shall|should|must) (?:i|you|he|she|we|they|it)\s*$|^\s*(?:please )?$/iu.ltx(p) ? "buy " : /^(?:whisked|caught|ironed|combed|returned|took|looked|burned|burnt|laid|set|overtook|drove|withdrew|accused|closed|installed|sawed|bandaged)$/.ltx(low) ? "bought " : /s$/.ltx(low) ? "buys " : "buy ";
    const im = /^\s*(?:ikke )?$/i.ltx(p), perf = /(?<!\p{L})(?:har|hadde)(?: (?:jeg|du|han|hun|vi|dere|de|ikke|nettopp|allerede))*\s*$/iu.ltx(p);
    const w = perf ? "kjøpt" : low === "kutt" ? "kjøpe" : /^(?:hevet|pisket|kvesset|kvesste|strøk|tok|fikk|brant)$/.ltx(low) || /t$/.ltx(low) || /^(?:pleide|kjørte|gredde|fulgte|nådde)$/.ltx(low) ? "kjøpte" : /r$/.ltx(low) ? "kjøper" : "kjøpe";
    return (im && w === "kjøpe" ? "Kjøp" : w) + " ";
  });
  return text;
}
const ENX_RE = /(?<!\p{L})((?:the|a|an|my|your|his|her|our|their|this|that|no|some|one|new|two|three|four) )?((?:new|old|good|bad|big|small|broken|rusty|red|long|short|own|front|rear|back|cheap|expensive|main|heavy|cracked|mild|severe|high|large|better) )?(file folder|hearing aid|steering wheel|pill|bandage|nail|tape|speaker|patient|brake|clutch|screwdriver|wrench|spanner|jack|chisel|windscreen|windshield|gear|pump|folder|menu|browser|fine|inflammation|depression|stress|headphone|board)s?(?!\p{L})/giu;
// Harvinaisten lauseiden kirjoitusasu ennen sääntöjä: To have a dog is nice = It is nice to have a dog; store fisk = store fiskene
// Kielto takaisin ensimmäiseen taipuneeseen verbiin (B170-365: No dogs are allowed = Beatnagat eai leat …)
function nblKielto(r) {
  const ws = String(r).split(/(\s+)/);
  for (let k = 0; k < ws.length; k++) {
    const w = (/^\p{L}+/u.exec(ws[k]) || [""])[0]; if (!w) continue;
    let v = null;
    try { v = all("SELECT d.id, d.sme_lemma AS lemma, t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ? AND d.pos = 'V' AND (t.tag LIKE 'Ind+Pr%' OR t.tag LIKE 'Cond+Prs%') AND t.tag NOT LIKE '%ConNeg' AND t.tag LIKE '%3'", [w.toLowerCase()])[0]; } catch (e) { return r; }
    const p = v && /(Sg|Du|Pl)3$/.exec(v.tag)?.[0]; if (!p || !NBL_NEG[p]) continue;
    const prt = /^Ind\+Prt/.test(v.tag), f = v.lemma === "leat" || /^(?:leat|ledje|lei)$/i.test(w) ? (prt ? "lean" : "leat") : nblForm(v.id, /^Cond/.test(v.tag) ? "Cond+Prs+ConNeg" : prt ? "PrfPrc" : "Ind+Prs+ConNeg");
    if (!f) continue;
    ws[k] = `${NBL_NEG[p]} ${f}${ws[k].slice(w.length)}`; return ws.join("");
  }
  return r;
}
function nblHarvinaiset(text, eng) {
  let s = String(text || "");
  // B170-363, -364: sanoja, jotka luettiin väärin (by, like, kind of, pretty, all alone; holde tyst, komme på festen, For et …!)
  if (eng) s = s.lrp(/(?<!\p{L})((?:act|smell|taste|sound|drive|grow|run|walk|talk|work|sing|sleep|eat|swim|live|behave|cry|fight)s?|acted|acting|driving|drove|grew|growing|ran|running|walked|walking|talked|talking|worked|working|sang|singing|slept|sleeping|ate|eating|swam|swimming|lived|behaved|cried|crying|fought) like (?=(?:an?|another) \p{L}+)/giu, "$1 xxsmedego ")
    .lrp(/^(\s*)(I|you|he|she|we|they) (?:got|was|were|am|is|are) bitten by ((?:an? |the )?\p{L}+)/iu, (m, a, p, x) => `${a}${x[0].toUpperCase()}${x.slice(1)} bit ${{ i: "me", you: "you", he: "him", she: "her", we: "us", they: "them" }[p.toLowerCase()]}`)
    .lrp(/(?<!\p{L})(?:frightened|scared) by(?!\p{L})/giu, "afraid of").lrp(/(?<!\p{L})by nature(?!\p{L})/giu, "xxsmeluonddus xxsmedáfus").lrp(/(?<!\p{L})(arrives?|arrived|comes?|came|travels?|travell?ed|goes|go|went) by sea(?!\p{L})/giu, "$1 xxsmemeara xxsmemielde")
    .lrp(/(?<!\p{L})(was|were|am|is|are|['’]m|['’]s|['’]re) kind of (?=\p{L}+)/giu, "$1 a little ").lrp(/(?<!\p{L})pretty (?=excited|nervous|interested|tired|angry|sure|busy)/giu, "quite ")
    .lrp(/(?<!\p{L})all alone(?!\p{L})/giu, "alone").lrp(/ after all(?=\s*[.!]*\s*$)/iu, " xxsmegoitge").lrp(/(?<!\p{L})lots to (?=\p{L}+)/giu, "a lot to ").lrp(/(?<!\p{L})I do (?=(?:sympathize|understand|know|like|love|believe|hope|remember)(?!\p{L}))/giu, "I ")
    .lrp(/^(\s*)(When|Where|How)['’]s (?=\p{L}+)/iu, "$1$2 is ").lrp(/(?<!\p{L})(felt) (?=(?:tired|sick)(?!\p{L}))/giu, "was ").lrp(/^(\s*)don['’]t freak out(?!\p{L})/iu, "$1Don't be afraid");
  else s = s.lrp(/(?<!\p{L})(f)or et år siden(?!\p{L})/giu, (m, f) => `xxsme${f === "F" ? "Jagi" : "jagi"} xxsmedassái`).lrp(/^(\s*)for (et|en|ei) (?=\p{L}+ \p{L}+\s*!)/iu, (m, a, x) => `${a}${x[0].toUpperCase()}${x.slice(1).toLowerCase()} `).lrp(/(?<!\p{L})holde tyst(?!\p{L})/giu, "være stille").lrp(/(?<!\p{L})(komme|kommer|kom|kommet) på (?=festen|møtet|kurset|konserten|besøket)/giu, "$1 til ").lrp(/(?<!\p{L})hvor mange personer(?!\p{L})/giu, (m) => `${m[0]}vor mange mennesker`).lrp(/(?<!\p{L})velstående(?!\p{L})/giu, "rik").lrp(/(?<!\p{L})(h)vem ødelagte(?!\p{L})/giu, "$1vem ødela");
  // B170-362: that / at puuttuu kielteisen sivulauseen edeltä (I'm glad it isn't raining, Hun sa hun ikke spiser kjøtt)
  if (eng) s = s.lrp(/((?:(?<!\p{L})(?:am|is|are|was|were)|['’](?:m|re|s)) (?:so |very |really |quite )?(?:glad|happy|sure|sorry|sad|afraid|certain|pleased)|(?<!\p{L})(?:said|says|say|heard|hear|told (?:me|you|him|her|us|them))) (?=(?:i|you|he|she|it|we|they|there|(?:the|my|your|his|her|our|their) \p{L}+) (?:\p{L}+n['’]t|cannot|(?:is|are|am|was|were|do|does|did|have|has|had|can|could|will|would|should|must) not)(?!\p{L}))/giu, "$1 that ")
    .lrp(/(?<!\p{L})(said|told (?:me|you|him|her|us|them)) (?:don['’]t|do not) (?=\p{L}+)/giu, "$1 that you must not ")
    .lrp(/(?<!\p{L})(I|you|we|they) no longer (?!am|are|is|was|were|have|has|had|can|could|will|would)(\p{L}+)([^.!?,]*)/giu, "$1 do not $2$3 any more");
  else s = s.lrp(/(?<!\p{L})(er (?:så |veldig )?(?:glad|trist)) (?=(?:jeg|du|han|hun|det|vi|dere|de) ikke \p{L}+)/giu, "$1 for at ")
    .lrp(/(?<!\p{L})(sa|sier|hørte|fortalte (?:meg|deg|ham|henne|oss|dem)|er sikker på) (?=(?:jeg|du|han|hun|det|vi|dere|de) ikke \p{L}+)/giu, (m, a, off, all) => (/\?\s*$/.test(all) || /(?:^|[,.!?:;]|(?:hva|hvem|hvorfor|når|og|men|så))\s*$/iu.test(all.slice(0, off)) ? m : `${a} at `))
    .lrp(/(?<!\p{L})(sa|sa til (?:meg|deg|ham|henne|oss|dem)) ikke (gjør|gå|kom|ta|dra|snakk|spis|drikk|rør|si)(?!\p{L})/giu, (m, a, v) => `${a} at du ikke må ${{ "gjør": "gjøre", "gå": "gå", kom: "komme", ta: "ta", dra: "dra", snakk: "snakke", spis: "spise", drikk: "drikke", "rør": "røre", si: "si" }[v.toLowerCase()]}`);
  // Arjen sanontoja (yötesti 1.1.): quite a few = many, can't help laughing = must laugh, dårlig tid = travelt
  // fant multer på myra = gávdnat + lokatiivi (ei finne på = hutkat); fryser på hendene = gieđat galbmojit
  if (eng) s = s.lrp(/^(\s*)what (does|do|did) ((?:the|my|your|his|her|our|their|this|that|these|those) [^?]+?|they|you|we|I) look like(?=\s*\?)/iu, (m, a, d, x) => `${a}What ${/^d(?:o|oes)$/i.ltx(d) ? (/^I$/.ltx(x) ? "am" : /^do$/i.ltx(d) ? "are" : "is") : /^(?:they|you|we|these|those)(?: |$)/i.ltx(x) ? "were" : "was"} ${x} like`)
    .lrp(/^(\s*)what (does|did) ((?:the|my|your|his|her|our|their|this|that) [^?]+?) taste like(?=\s*\?)/iu, "$1How $2 $3 taste");
  if (eng) s = s.lrp(/(?<!\p{L})(some|a few) of (us|you|them) (?=\p{L}+)/giu, (m, a, p, off) => off || /^s/i.ltx(a) ? m : `xxsmeMoattis xxsme${{ __proto__: null, us: "mis", you: "dis", them: "sis" }[p.toLowerCase()]} `);
  // I have a few good books = moadde buori girjji (oli "oažžut": norjan få)
  if (eng) s = s.lrp(/(?<!\p{L})(a few|a couple of) (?=(?:good|new|old|small|big|large|little|nice|young|great|other|red|white|black|blue|green|bad|important|beautiful|long|short|simple|easy|interesting|cheap|local|Finnish|Norwegian|S[aá]mi|Swedish|English) \p{L}+)/giu, (m, a) => `${a[0] === "A" ? "xxsmeMoadde" : "xxsmemoadde"} `);
  if (eng) s = s.lrp(/(?<=(?<!\p{L})I )(?:can['’]t|cannot) take (?:it|this) any ?more(?!\p{L})/giu, "xxsmein xxsmegille xxsmešat");
  if (!eng) s = s.lrp(/(?<!\p{L})(?:bortsett fra|unntatt) (\p{Lu}\p{Ll}+)(?=\s*(?:[.,!?]|$))/gu, (m, x) => `xxsmeearret xxsme${x}${/[aeiouyáæøå]$/i.ltx(x) ? "" : "a"}`);
  if (!eng) s = s.lrp(/(?<!\p{L})tilbring(er|e)(?!\p{L})/giu, (m, e) => (e === "er" ? "bruker" : "bruke")).lrp(/(?<!\p{L})tilbrakte(?!\p{L})/giu, "brukte").lrp(/(?<!\p{L})tilslutt(?!\p{L})/giu, "til slutt");
  if (eng) s = s.lrp(/(?<!\p{L})beside (?=(?:me|you|him|her|us|them|the|my|your|his|our|their)(?!\p{L}))/giu, "next to ").lrp(/(?<!\p{L})(?:(from|on|in) )?YouTube(?!\p{L})/gu, (m, p) => (p ? "xxsmeYouTubes" : "xxsmeYouTube"));
  if (eng) s = s.lrp(/(?<!\p{L})(to|must|should|always) (?:watch|look) out for (?=\p{L})/giu, "$1 beware of ").lrp(/^(\s*)(?:please )?(?:watch|look) out for (?=\p{L})/iu, "$1beware of ");
  if (!eng) s = s.lrp(/(?<!\p{L})de (to|tre|fire|fem) (?=gamle (?:\p{L}+e )+\p{L}+ne(?!\p{L}))/giu, (m, k) => (/^D/.test(m) ? k[0].toUpperCase() + k.slice(1) : k) + " ");
  // We are going to the cabin = mannat bartii (ei vuohttut)
  if (eng) s = s.lrp(/(?<!\p{L})(am|are|is|was|were) going to (?=(?:the|my|our|his|her|their|your|a) (?:\p{L}+ )?(?:cabin|hut|cottage)(?!\p{L}))/giu, (m, v) => ({ am: "go to ", are: "go to ", is: "goes to ", was: "went to ", were: "went to " })[v.toLowerCase()]);
  // I am hungry and thirsty = Mun lean nelgon ja mus lea goiku; Jeg må til legen, Jeg må hjem = ferten mannat
  if (eng) s = s.lrp(/(?<!\p{L})(I am|I['’]m|he is|she is|we are|they are|you are|I was|he was|she was|we were|they were|you were) hungry and thirsty(?!\p{L})/giu, (m, a) => `${a} hungry and ${/^I/.ltx(a) ? a : a.toLowerCase()} thirsty`);
  if (!eng) s = s.lrp(/^(\s*(?:nå |i dag |i morgen )?(?:jeg|du|han|hun|vi|dere|de|(?!De[nt] )\p{Lu}\p{Ll}+) (?:må|måtte|bør|burde|kan ikke|vil|ville) (?:også |nå |snart |ikke |bare )?)(?=(?:hjem|til (?:\p{L}+ ){0,1}\p{L}+|på (?:jobb|skolen|butikken))(?: nå| i dag| i morgen| snart)?\s*[.!?]*\s*$)/iu, "$1gå ");
  if (!eng) s = s.lrp(/(?<!\p{L})(r)ommet (mitt|ditt|sitt|vårt|hans|hennes|deres)(?!\p{L})(?! rom)/giu, (m, r, o) => `${r === "R" ? o[0].toUpperCase() + o.slice(1) : o} rom`).lrp(/^(\s*)(?:det )?rom(?:met)? (?=(?:i|på|ved|under|over|bak|med) [^.?!,]* (?:er|var|blir|ble|har|hadde) )/iu, "$1xxsmelatnja ").lrp(/(?<=^\s*(?:er|var) )rommet(?= )|(?<=(?:^|[\s,])(?:er|var|ligger) )(?:det )?rommet(?=\s*\?)/giu, "xxsmelatnja");
  if (eng) s = s.lrp(/(?<!\p{L})ha(?:s|ve) (?:already |now |just )?resigned(?!\p{L})/giu, "resigned");
  if (!eng) s = s.lrp(/(?<!\p{L})((?:bil|scooter|skuter|snøscooter|snøskuter|motor|båt|maskin)en(?: min| din| vår)?) (?:vil ikke starte|starter ikke)(?!\p{L})/giu, "$1 begynner ikke");
  if (!eng) s = s.lrp(/(?<!\p{L})(finne|finner|fant|funnet) ((?!på(?!\p{L}))(?:\p{L}+ ){1,3})på (?=(?:den |det |de |et |en |ei )?\p{L}+(?:en|et|a|ene|ne|na)(?!\p{L}))/giu, "$1 $2i ");
  if (eng) s = s.lrp(/(?<!\p{L})told (me|you|him|her|us|them) not to (?=\p{Ll})/giu, (m, o) => `said that ${{ me: "I", you: "you", him: "he", her: "she", us: "we", them: "they" }[o.toLowerCase()]} must not `).lrp(/(?<!\p{L})(l)et me know (?=(?:if|when)(?!\p{L}))/giu, (m, l) => (l === "L" ? "Tell me " : "tell me "));
  // B170-316: Friday evening, Prime Minister, Dad's sleeping
  if (eng) s = s.lrp(/(?<!\p{L})(should|must|have to|has to|need to|needs to|want to|wants to|ought to|had better|had to) see (?=(?:a|the) (?:doctor|dentist|nurse|vet)(?!\p{L}))/giu, "$1 go to ");
  if (eng) s = s.lrp(/(?<!\p{L})(I am|I['’]m|we are|we['’]re|they are|they['’]re) going (?:berry picking|to pick berries|picking berries)(?!\p{L})/giu, (m, x) => `${/^i/i.ltx(x) ? "I xxsmevuolggán" : /^w/i.ltx(x) ? (x[0] === "W" ? "We" : "we") + " xxsmevuolgit" : (x[0] === "T" ? "They" : "they") + " xxsmevulget"} xxsmemuorjái`);
  if (!eng) s = s.lrp(/(?<!\p{L})(jeg|vi|de) (?:skal|drar) på bærtur(?!\p{L})/giu, (m, x) => `${x} xxsme${{ jeg: "vuolggán", vi: "vuolgit", de: "vulget" }[x.toLowerCase()]} xxsmemuorjái`);
  if (eng) s = s.lrp(/(?<!\p{L})(i)t(?: (is|was)|['’]s) (?=(?:very )?hard work(?!\p{L}))/giu, (m, i, v) => `${i === "I" ? "That" : "that"} ${v || "is"} `);
  if (eng) s = s.lrp(/(?<=(?<!\p{L})(?:is|was|['’]s) )(?:very )?hard work(?!\p{L})/giu, "xxsmegarra xxsmebargu");
  if (!eng) s = s.lrp(/(?<!\p{L})(?:svært|meget) (interessert)(?!\p{L})/giu, "veldig $1");
  if (eng) s = s.lrp(/(?<!\p{L})(P)rime (M)inister(?!\p{L})/gu, "prime minister").lrp(/(?<!(?:on|last|next|this|every|each|one|until|till|by|since|from|for|the|a|of|and|to) )(?<=\p{L} )((?:mon|tues|wednes|thurs|fri|satur|sun)day) (morning|afternoon|evening|night)(?!\p{L})/giu, "on $1 $2")
    .lrp(/(?<!\p{L})(?!(?:it|he|she|that|there|here|what|who|where|when|how|why|let|this|one)['’])(\p{L}+)['’]s (\p{Ll}+ing)(?=\s*[.!?,]|\s*$| (?:in|on|at|with|to|for|now|today|again|outside|there|here|the|a|an|his|her|my|our|their)(?!\p{L}))(?! (?:room|bag|day|shoes))/giu, (m, a, v) => (/^(?:morning|evening|building|wedding|clothing|meeting|painting|drawing|feeling|thing|nothing|something|everything|ring|king|spring|string|wing|ceiling|greeting|being|blessing|offspring|sibling|darling)$/i.ltx(v) ? m : `${a} is ${v}`));
  if (eng) s = s.lrp(/(?<!\p{L})(like|likes|liked) (reading|swimming|cooking|waiting|skiing|running|writing|drawing|painting|travelling|traveling|singing|fishing|hunting|knitting|sewing|driving|learning|studying|working|sleeping|eating|talking|speaking)(?!\p{L})(?! (?:is|are|was|were|very much and|class|lessons?|suit|pool|trips?)(?!\p{L}))/giu, (m, a, v) => { const b = { __proto__: null, travelling: "travel", traveling: "travel" }[v.toLowerCase()] || (typeof enlIngPerus === "function" && enlIngPerus(v)); return b ? `${a} to ${b}` : m; })
    .lrp(/(?<!\p{L})(it) (?:will|['’]ll|is going to) be (?=(?:very |really |so |quite )?(?:cold|warm|hot|dark|light|cool)(?!\p{L}))/giu, "$1 becomes ").lrp(/(?<!\p{L})(it)['’]ll be (?=(?:very |really |so |quite )?(?:cold|warm|hot|dark|light|cool)(?!\p{L}))/giu, "$1 becomes ")
    .lrp(/(?<!\p{L})(turn (?:left|right)) at the (?=(?:church|school|shop|store|bank|hotel|bridge|station|library|hospital|post office)(?!\p{L}))/giu, "$1 next to the ")
    .lrp(/^(\s*)what are ((?:those|these|the|my|your|his|her|our|their) \p{Ll}+) doing(?!\p{L})/iu, "$1What do $2 do");
  if (eng) s = s.lrp(/(?<!\p{L})(q)uite a few (?=\p{Ll})/giu, (m, q) => (q === "Q" ? "Many " : "many "))
    .lrp(/(?<!\p{L})(?:can['’]?t|cannot|could(?:n['’]t| not)) help (\p{Ll}{3,}ing)(?!\p{L})/giu, (m, v) => { const b = typeof enlIngPerus === "function" && enlIngPerus(v); return b ? `${/^could/i.ltx(m) ? "had to" : "must"} ${b}` : m; })
    .lrp(/(?<!\p{L})(?:am|is|are|['’](?:m|s|re)) (?:just )?about to (?=(\p{Ll}+)(?!\p{L}))/giu, (m) => (/^['’]/.ltx(m) ? " " : "") + "will soon ")
    .lrp(/(?<!\p{L})the only ones (?=(?:i|you|we|they|he|she|who|that)(?!\p{L}))/giu, "the only people ")
    .lrp(/(?<=(?:know|knows|knew|sure|decide|decided) )whether or not (?=\p{L})/giu, "whether ")
    .lrp(/^(\s*)both of us (?=\p{Ll})/iu, "$1We both ").lrp(/^(\s*)both of you (?=\p{Ll})(?!are |were )/iu, "$1You both ");
  if (!eng) s = s.lrp(/^(\s*)(\p{L}+(?:et|en|a)) er ((?:skrevet|laget|malt|bygd|bygget|tegnet) av (?:mora|moren|faren|broren|søsteren|bestemora|bestemoren|bestefaren|kona|mannen) (?:mi|min))(?=\s*[.!]*\s*$)/iu, "$1$2 ble $3");
  if (!eng) s = s.lrp(/^(\s*)(huset|bilen|hunden|katten|hytta|båten|boka|rommet|jakka|telefonen|navnet|kofta) til (bestemor|bestefar|mor|far|mamma|pappa|onkel|tante) (?=(?:er|var|ligger|står|har|ble) )/iu, (m, a, n, p) => `${a}${p[0].toUpperCase()}${p.slice(1)}s ${{ huset: "hus", bilen: "bil", hunden: "hund", katten: "katt", hytta: "hytte", "båten": "båt", boka: "bok", rommet: "rom", jakka: "jakke", telefonen: "telefon", navnet: "navn", kofta: "kofte" }[n.toLowerCase()]} `);
  if (!eng) s = s.lrp(/^(\s*)(jeg|du|vi|dere|de) heter (\p{Lu}\p{L}+(?: \p{Lu}\p{L}+)?) og (?=(?:er|\p{Ll}{2,}er) (?!heter)\p{L})/iu, "$1$2 heter $3 og $2 ").lrp(/ og Jeg /gu, " og jeg ").lrp(/ og (Du|Vi|Dere|De) (?=\p{Ll}+er )/gu, (m) => m.toLowerCase());
  if (!eng) s = s.lrp(/(?<!\p{L})(f)ort(e|er|et|)(?= (?:meg|deg|seg|oss|dere)(?!\p{L}))/giu, (m, f, e) => (f === "F" ? "S" : "s") + "kynd" + (({ e: "e", er: "er", et: "te" })[e.toLowerCase()] || ""));
  if (eng) return s.lrp(/^(\s*)to have ((?:(?!is |was |to )[\p{L}'’]+ ){1,4})(is|was) ((?:very |so |really )?(?:nice|fun|good|great|important|difficult|easy|expensive|useful))(?=\s*[.!]*\s*$)/iu, (m, a, x, v, d) => `${a}It ${v} ${d} to have ${x.trim()}`);
  return s.lrp(/^(\s*)å ha ((?:(?!er |var |å )\p{L}+ ){1,4})(er|var) ((?:veldig |så )?(?:fint|bra|godt|gøy|viktig|vanskelig|lett|dyrt|nyttig|moro|deilig))(?=\s*[.!]*\s*$)/iu, (m, a, x, v, d) => `${a}Det ${v} ${d} å ha ${x.trim()}`)
    .lrp(/^(\s*)(?:de )?svarte og (hvite|grå|brune|røde|gule) (?=\p{Ll}+(?:er|ene|r|ne)(?!\p{L}))/iu, (m, a, b) => `${a}${b.charAt(0).toUpperCase()}${b.slice(1)} og svarte `)
    .lrp(/(?<!\p{L})(store|små|gode|ferske) fisk(?:er)?(?=\s*(?:[.,!?]|$)| (?:her|der|i|på|fra|og)(?!\p{L}))/giu, "$1 fiskene")
    .lrp(/((?:^|(?<!\p{L}))(?:det (?:finnes|fins|er)|finnes det|er det)(?: ikke)?) (ledige) rom(?!\p{L})/giu, "$1 $2 rommene")
    .lrp(/((?:^|(?<!\p{L}))(?:det (?:finnes|fins|er)|finnes det|er det)(?: ikke)? |^\s*)(gode) råd(?!\p{L})/giu, "$1$2 rådene");
}
function nblTriple(text, eng) {
  text = nblHarvinaiset(text, eng);
  const low = (x) => String(x || "").toLowerCase(), X = (w) => w.split(" ").map((q) => "xxsme" + q).join(" "), SUBJ = "i|you|he|she|we|they|jeg|du|han|hun|vi|dere|de|people|folk|everybody|everyone|alle", K = (p) => { const k = NBL_P[low(p)]; return k !== undefined ? k : /^(?:people|folk|everybody|everyone|alle)$/i.ltx(p) ? 5 : 2; }, cap = (m, w) => (/^\p{Lu}/u.ltx(m) ? w[0].toUpperCase() + w.slice(1) : w);
  const END = "(?=\\s*(?:[.,!?]|$))";
  // Kyltit (28.12.): gildojuvvon (tekstit 1 512), sisabeassan, má-be (rabasáiggit árggaid: má-be), várut
  text = text.lrp(/^(\s*)(?:no entry|no admittance|entry (?:is )?(?:forbidden|prohibited)|adgang (?:er )?forbudt|ingen adgang)(?!\p{L})/iu, "$1xxsmeSisabeassan xxsmegildojuvvon")
    .lrp(/^(\s*)(?:no (smoking|parking|fishing)|(smoking|parking|fishing) (?:is )?(?:forbidden|prohibited|not allowed))(?=\s*(?:[.,!?]|$)| (?:here|in|on|at)(?!\p{L}))/iu, (m, a, x, y) => `${a}xxsme${{ smoking: "Borgguheapmi", parking: "Parkeren", fishing: "Guolásteapmi" }[low(x || y)]} ${/ is /i.ltx(m) ? "xxsmelea " : ""}xxsmegildojuvvon`)
    .lrp(/(?<=^\s*)parkering(?= (?:er )?forbudt)/iu, "xxsmeParkeren").lrp(/(?<!\p{L})(?:forbudt|forbidden|prohibited)(?=\s*(?:[.,!?]|$)| (?:her|here|in|i|på|on|at|å|to)(?!\p{L}))/giu, (m) => `xxsme${cap(m, "gildojuvvon")}`)
    .lrp(/(?<!\p{L})(?:man\.?|mon\.?)[-–](?:fre|fri)\.?(?![\p{L}])/giu, "xxsmemá-be").lrp(/^(\s*)open (?=xxsmemá|daily|every|from|\d|(?:today|tomorrow|now|all day|on (?:\p{L}+days?|weekends?|weekdays|holidays))(?:\s*[.!]?\s*$| (?:and|from|until|till)(?!\p{L})))/iu, "$1xxsmeRabas ")
    .lrp(/^(\s*)(?:entrance|inngang)(?!\p{L})/iu, "$1xxsmeUskkádat").lrp(/(?<=xxsmeUskkádat )at the back(?!\p{L})/iu, "xxsmeduohken")
    .lrp(/^(\s*)closed (?=on|for|from|until|today|tomorrow|in)/iu, "$1xxsmeGiddejuvvon ").lrp(/(?<!\p{L})for sale(?!\p{L})/giu, (m) => `xxsme${cap(m, "vuovdimassii")}`)
    .lrp(/^(\s*)(?:se opp for|vokt deg for|pass opp for) (?:rein|reinen|reinsdyr)(?!\p{L})/iu, "$1xxsmeVárut xxsmebohccuin").lrp(/^(\s*)se opp for (?=\p{L})/iu, "$1xxsmeVárut fra ").lrp(/^(\s*)ikke mat (?=\p{L})/iu, "$1Ikke fôr ")
    // Viidestoista sarja (28.12.): NRK:s, tapahtumapaikka ja vaatteet
    .lrp(/^(\s*)(?:made in|laget i|produsert i)(?= \p{L})/iu, (m, x) => `${x}xxsmeRáhkaduvvon ${eng ? "in" : "i"}`)
    .lrp(/(?<!\p{L})(i|på|hos|fra|at|in|from|with|for|til|to|into|by|av|I|På|Hos|Fra|At|In|From|For|Til|To) (\p{Lu}{2,6})(?=\s*(?:[.,!?;)]|$)| (?:and|or|but|is|was|in|on|at|now|today|yesterday|every|since|for|as|og|eller|men|er|var|i|på|nå|som|siden|hver)(?!\p{L}))/gu, (m, a, w, off, all) => { const p = low(a); if (/^(USA|UK|EU|UN|FN|TV|DVD|CD|PC|II+|IV|VI*|XI*|AM|PM|OK|ID|WC)$/.ltx(w) || !/\p{Ll}{2}/u.ltx(all) || !eng && /^(in|at|to|by|with|from|into)$/.ltx(p) || eng && /^(i|på|hos|fra|til|av)$/.ltx(p)) return m; return /^(til|to|into)$/.ltx(p) ? `xxsme${w}xi` : /^(av|by)$/.ltx(p) || p === "for" && !eng ? `${a} xxsme${w}` : `xxsme${w}xs`; })
    .lrp(/(?<!\p{L})(ring|ringer|ringte|ringt|ringe|call|calls|called) (\p{Lu}{2,6})(?![\p{L}:])/gu, (m, v, w) => (/^(USA|TV)$/.ltx(w) ? m : `${v} xxsme${w}xi`)).lrp(/(?<![\p{L}:])NAV(?![\p{L}:])/gu, (m, off, all) => (/xxsme$/.ltx(all.slice(0, off)) ? m : "xxsmeNAV"))
    // Neljästoista sarja (28.12.): addit ándagassii, giitu buot ovddas, láhppon, nohkan
    .lrp(/^(\s*)(?:thank you|thanks|takk|tusen takk)(?: so much| very much)? for (?:everything|alt)(?!\p{L})/iu, (m, x) => `${x}xxsmeGiitu xxsmebuot${/ alt$/i.ltx(m) || 1 ? " xxsmeovddas" : ""}`)
    .lrp(/(?<!\p{L})(?:(i|you|he|she|we|they|jeg|du|han|hun|vi|dere|de) (?:(will|vil|skal|have|has|had|har|hadde) )?)?(please )?(forgives?|forgave|forgiven|forgiving|tilgir|tilgi|tilga|tilgav|tilgitt) (me|you|him|her|us|them|meg|deg|ham|han|henne|oss|dere|dem)(?!\p{L})/giu, (m, q, aux, pl, v, o, off, all) => {
      const d = "xxsme" + { me: "munnje", meg: "munnje", you: "dutnje", deg: "dutnje", him: "sutnje", ham: "sutnje", han: "sutnje", her: "sutnje", henne: "sutnje", us: "midjiide", oss: "midjiide", dere: "didjiide", them: "sidjiide", dem: "sidjiide" }[low(o)] + " xxsmeándagassii", w = low(v);
      if (!q) return /^(forgive|tilgi)$/.ltx(w) ? `${/^\p{Lu}/u.ltx(m) ? "xxsmeAtte" : "xxsmeaddit"} ${d}` : m;
      if (/^(forgiven|tilgitt)$/.ltx(w)) return `${q} ${aux || ""} xxsmeaddán ${d}`;
      if (!aux && /^(forgive|tilgi)$/.ltx(w) && /(?:can|could|will|would|can't|couldn't|won't|kan|vil|kunne|did|do|does|didn't|don't|doesn't) (?:ikke )?$/i.ltx(all.slice(0, off))) return `${q} xxsmeaddit ${d}`;
      const f = nblV("addit", K(q), /^(forgave|tilga|tilgav)$/.ltx(w)); return f ? `${q} xxsme${f} ${d}` : m; })
    .lrp(/(?<!\p{L})(har|hadde) gått (?:meg|deg|seg|oss|dere) (?:bort|vill)(?!\p{L})/giu, (m, v) => `${/ha[rd]/i.ltx(v) && low(v) === "hadde" ? "var" : "er"} xxsmeláhppon`)
    .lrp(/(?<!\p{L})(gikk|går) (?:meg|deg|seg|oss|dere) bort(?!\p{L})/giu, (m, v, off, all) => { const q = /(jeg|du|han|hun|vi|dere|de) $/iu.lex(all.slice(0, off)), f = q && nblV("láhppot", K(q[1]), /gikk/i.ltx(v)); return f ? `xxsme${f}` : m; })
    .lrp(/(?<!\p{L})(?:jeg|vi|du|dere|han|hun|de|i|we|you|he|she|they)(?: (?:er|var|am|are|is|was|were|have|has|had|har|ran|run))(?: (?:almost|nearly|nesten|completely|helt|gått|run))? (?:tomme?|out) (?:for|of) (petrol|gas|fuel|milk|food|money|time|coffee|tea|bread|water|sugar|salt|flour|wood|firewood|butter|meat|fish|beer|paper|eggs|batteries|bensin|melk|mat|penger|tid|kaffe|te|brød|vann|sukker|mel|ved|smør|kjøtt|fisk|øl|papir|egg|batterier)(?=\s*(?:[.,!?]|$)| (?:again|now|today|igjen|nå|i dag)(?!\p{L}))/giu, (m, w) => { const past = /(?<!\p{L})(var|was|were|had|ran)(?!\p{L})/iu.ltx(m), pl = /^(eggs|egg|batteries|batterier)$/i.ltx(w); const N = { petrol: "bensiidna", gas: "bensiidna", fuel: "boaldámuš", milk: "mielki", food: "biebmu", money: "ruhta", time: "áigi", coffee: "gáffe", tea: "deadja", bread: "láibi", water: "čáhci", sugar: "sohkar", salt: "sálti", flour: "jáffu", wood: "boaldinmuorra", firewood: "boaldinmuorra", butter: "vuodja", meat: "biergu", fish: "guolli", beer: "vuola", paper: "báhpir", eggs: "monit", batteries: "báhtterat", bensin: "bensiidna", melk: "mielki", mat: "biebmu", penger: "ruhta", tid: "áigi", kaffe: "gáffe", te: "deadja", "brød": "láibi", vann: "čáhci", sukker: "sohkar", mel: "jáffu", ved: "boaldinmuorra", "smør": "vuodja", "kjøtt": "biergu", fisk: "guolli", "øl": "vuola", papir: "báhpir", egg: "monit", batterier: "báhtterat" }[low(w)]; return `xxsme${cap(m, N)} xxsme${past ? pl ? "ledje" : "lei" : pl ? "leat" : "lea"} xxsmenohkan`; })
    // Kolmastoista sarja: mihin sattuu, du tar feil, svinger til venstre, frisk
    .lrp(/^(\s*)(?:where does it hurt|hvor gjør det vondt|where is the pain)(?=\s*(?:[?.!]|$))/iu, "$1xxsmeGos xxsmedus xxsmelea xxsmebávččas")
    .lrp(/^(\s*)(?:smør på brødet|butter on the bread)(?=\s*(?:[?.!]|$))/iu, "$1xxsmeVuodja xxsmeláibbi xxsmeala")
    .lrp(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (tar|tok|har|hadde) feil(?=\s*(?:[.,!?]|$)| (?:om|når|da|nå|igjen)(?!\p{L}))/giu, (m, q, v) => `${q} ${/tok|hadde/i.ltx(v) ? "var" : "er"} xxsmeboastut`)
    .lrp(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (svinger|svingte|snur) til (venstre|høyre)(?!\p{L})/giu, (m, q, v, d) => { const f = nblV("jorgalit", K(q), /svingte/i.ltx(v)); return f ? `${q} xxsme${f} xxsme${/v/i.ltx(d[0]) ? "gurut" : "olgeš"}beallái` : m; })
    .lrp(/(?<!\p{L})(jeg|du|han|hun) er frisk(?=\s*(?:[.,!?]|$)| (?:og|nå|igjen)(?!\p{L}))/giu, "$1 er xxsmedearvvas")
    .lrp(/(?<!\p{L})(legger|legge|legg|la|lagt) igjen (?=(?:en |ei |et )?(?:beskjed|melding|hilsen|kommentar|lapp)(?!\p{L}))/giu, (m, v) => `${cap(m, { legger: "etterlater", legge: "etterlate", legg: "etterlat", la: "etterlot", lagt: "etterlatt" }[low(v)])} `);
  // Kuudestoista sarja ja lauseparit (28.12.)
  const B = (re, f) => { text = text.lrp(re, f); };
  text = nblInfRules(nblVertailuRules(text, eng), eng);
  const VP = (lemma, q, past) => nblV(lemma, K(q) < 0 ? 2 : K(q), past), G6 = { __proto__: null, me: "mu", you: "du", him: "su", her: "su", us: "min", them: "sin", meg: "mu", deg: "du", ham: "su", han: "su", henne: "su", oss: "min", dere: "din", dem: "sin", mi: "mu", min: "mu", di: "du", din: "du", hans: "su", hennes: "su", "vår": "min", deres: "sin", my: "mu", your: "du", his: "su", our: "min", their: "sin" };
  if (eng) B(/(?<!\p{L})(changed|changes) (?=(?:(?:the|my|your|his|her|our|a|all) )?(?:\p{L}+ )?(?:tyres?|tires?|clutch|batter(?:y|ies)|wheels?|light ?bulbs?|bulbs?|brakes|oil|sheets|clothes|shoes|nappy|diaper)(?!\p{L}))/giu, (m, v, off, all) => { const q = all.slice(0, off).trim().split(/\s+/).pop() || "he"; return /(?<!\p{L})(?:has|have|was|were|is|be|had)$/iu.ltx(q) ? m : `xxsme${VP("molsut", /^(?:i|you|he|she|it|we|they)$/i.ltx(q) ? q : /s$/i.ltx(q) ? "they" : "he", /ed$/i.ltx(v))} `; });
  if (eng) { B(/(?<!\p{L})(need|needs|buy|bought|use|used|with|some) tape(?=\s*[.!?]|\s*$)/giu, "$1 xxsmeteaippa"); B(/(?<!\p{L})the glasses(?!\p{L})/giu, (m, off, all) => (/(?<!\p{L})(?:wine|beer|water|milk|juice|drink|drinks|table|wash|fill|filled|kitchen|cupboard|dishes|plates|cups|bottles?|empty|full|pour|poured|of)(?!\p{L})/iu.ltx(all) ? m : cap(m, "xxnzqspecs"))); B(/(?<!\p{L})(is|are) left(?=\s*\?)/giu, "$1 xxsmebáhcán"); }
  // the only one (that) I like / know = áidna geasa mun liikon / gean mun dovddan; the best (that) I have = buoremus maid mus lea,
  // the best I have seen = buoremus maid mun lean oaidnán (B170-213)
  {
    const LOPPU = "(?=\\s*(?:[.!?,]|$))", QE = "i|you|he|she|we|they", QN = "jeg|du|han|hun|vi|dere|de", LOC = { __proto__: null, i: "mus", you: "dus", he: "sus", she: "sus", we: "mis", they: "sis", jeg: "mus", du: "dus", han: "sus", hun: "sus", vi: "mis", dere: "dis", de: "sis" };
    B(new RegExp(eng ? `(?<!\\p{L})(the only (?:one|person)) (?:that |who |whom )?(${QE}) (likes?|liked|loves?|loved|knows?|knew)${LOPPU}` : `(?<!\\p{L})(den eneste) (?:som )?(${QN}) (liker|likte|elsker|elsket|kjenner|kjente)${LOPPU}`, "giu"), (m, a, q, v) => {
      const w = low(v), k = /^lik/.ltx(w) ? "liikot" : /^(lov|elsk)/.ltx(w) ? "ráhkistit" : "dovdat", f = VP(k, q, /^(liked|loved|knew|likte|elsket|kjente)$/.ltx(w)), P = { __proto__: null, i: "mun", you: "don", he: "son", she: "son", we: "mii", they: "sii", jeg: "mun", du: "don", han: "son", hun: "son", vi: "mii", dere: "dii", de: "sii" }[low(q)];
      return f ? `${a} xxsme${k === "liikot" ? "geasa" : "gean"} xxsme${P} xxsme${f}` : m; });
    B(new RegExp(eng ? `(?<!\\p{L})the (best|worst)(?: one| thing)? (?:that |which )?(${QE}) (have|has|had)${LOPPU}` : `(?<!\\p{L})de[tn]? (beste|verste) (?:som )?(${QN}) (har|hadde)${LOPPU}`, "giu"), (m, a, q, v) => `xxsme${/^b/i.ltx(a) ? "buoremus" : "fuonimus"} xxsmemaid xxsme${LOC[low(q)]} xxsme${/^had/i.ltx(v) ? "lei" : "lea"}`);
    B(new RegExp(eng ? `(?<!\\p{L})the (best|worst)(?: one| thing)? (?:that |which )?(?=(?:${QE})(?:['’]ve| have| has| had) (?:ever )?(?:seen|read|heard|eaten|tasted|done|bought)${LOPPU})` : `(?<!\\p{L})det (beste|verste) (?:som )?(?=(?:${QN}) (?:har|hadde) (?:noen gang |noensinne )?(?:sett|lest|hørt|spist|smakt|gjort|kjøpt)${LOPPU})`, "giu"), (m, a) => `xxsme${/^b/i.ltx(a) ? "buoremus" : "fuonimus"} xxsmemaid `);
    B(/^(\s*)(it|that|this|det|dette)(['’]s| is| was| er| var) (?=xxsme(?:buoremus|fuonimus) xxsmemaid)/iu, (m, a, d, v) => `${a}xxsme${/^(this|dette)$/i.ltx(d) ? "Dát" : "Dat"} xxsme${/w|var/.ltx(v) ? "lei" : "lea"} `);
  }
  // Hvor er såret / dekket / limet: määräinen substantiivi, ei partisiippi
  if (!eng) B(/^(\s*hvor (?:er|var|ligger|lå|henger) )(såret|dekket|limet|boret|fila|lønna|vitnet)(?=\s*[?.!]|\s*$)/iu, (m, a, w) => a + { "såret": "zqwound", dekket: "zqtyre", limet: "zqglue", boret: "zqdrill", fila: "zqfile", "lønna": "zqwage", vitnet: "zqwitness" }[low(w)]);
  else B(/^(\s*where (?:is|was) )the t[yi]re(?=\s*[?.!]|\s*$)/iu, "$1xxnzqtyre");
  if (eng) B(/(?<!\p{L})(?:(i|you|he|she|it|we|they)['’](?:ve|s)|((?:i|you|we|they|he|she|it|(?:the|my|your|his|her|our) (?:\p{L}+ )?\p{L}+)) (?:has|have)) become (a |an )?(?=(?:very |too |so |more |quite )?\p{L}+)/giu, (m, a, b, art) => { const q = a || b; return art || /^(?:we|they)$/i.ltx(q) || /^(?:the|my|your|his|her|our) .*(?:[^s]s|children|people|men|women)$/i.ltx(q) ? `${q} became ${art || ""}` : `${q} ${/^i$/i.ltx(q) ? "am" : /^(?:you|we|they)$/i.ltx(q) || /^the .*[^s]s$/i.ltx(q) ? "are" : "is"} xxsmešaddan `; });
  // Pienet viat (29.12.): jokainen sääntö kysyy ensin, onko lauseessa sen avainsana
  { const has = (w) => low(text).includes(w), G = { __proto__: null, illness: "dávdda", sickness: "dávdda", disease: "dávdda", accident: "lihkohisvuođa" };
    if (!eng) {
      if (has("høyere enn")) B(/^(\s*(\p{L}+)(?: (?:min|mi|din|di|vår|hans|hennes|deres))? (?:er|var) (?:mye |litt |enda )?)høyere enn (?!\d)/iu, (m, a, n) => (/^(?:jeg|du|han|hun|vi|dere|de|(?:storebror|lillebror|bror|søster|far|mor|pappa|mamma|sønn|datter|mann|kon|kone|venn|venninn|gutt|jent|lærer|sjef|nabo)(?:en|a)?)$/iu.test(n) ? `${a}xxsmeguhkit enn ` : m));
      if (has("heter ")) B(/(?<!\p{L})(heter|het) noe annet(?!\p{L})/giu, "$1 Zqannet");
      if (has("matte")) B(/(?<!\p{L})matte(?=(?:prøve|eksamen|time|lekse|bok|bøke|lærer|oppgave|test)\p{L}*)/giu, (m) => cap(m, "matematikk"));
      if (has("hva heter")) B(/^(\s*)hva heter (?:det|den|dette)(?=\s*[?.!]?\s*$)/iu, "$1xxsmeMii xxsmedan xxsmenamma xxsmelea");
      if (/ av (?:tre|stein|tømmer|snø|is)\s*(?:i fjor|i \d{4})?\s*[.!]?\s*$/iu.test(text)) B(/(?<!\p{L})(ble|blei|er|var) (?:bygget|bygd|bygde|oppført) av (tre|stein|tømmer|snø|is)(?=\s*(?:i fjor|i \d{4})?\s*[.!]?\s*$)/iu, (m, v, w) => `${/^bl/i.test(v) ? "xxsmehuksejuvvui" : `${v} xxsmehuksejuvvon`} xxsme${{ tre: "muoras", stein: "geađggis", "tømmer": "hirssain", "snø": "muohttagis", is: "jieŋas" }[low(w)]}`);
      if (has("senere enn")) B(/(?<!\p{L})senere enn (?=(?:meg|deg|ham|han|henne|oss|dere|dem|(?:\p{L}+)(?: min| mi| din| di| vår)?)\s*(?:[.!]|$))(?!vanlig|ventet|planlagt|forventet|normalt|før)/giu, "xxsmemaŋŋel enn ");
      if (has("hele året")) B(/(?<=(?<!\p{L})(?:åpen|åpent|åpne)(?: \p{L}+){0,2} )hele året(?: rundt)?(?!\p{L})/giu, "xxsmebirra xxsmejagi");
    } else {
      if (has(" birth")) B(/(?<!\p{L})(gives|gave|given|give|giving) birth(?! to(?!\p{L}))(?!\p{L})/giu, (m, v) => ({ gives: "xxsmeriegádahttá", gave: "xxnfødte", given: "xxsmeriegádahttán", give: "xxsmeriegádahttit", giving: "xxsmeriegádahttimin" }[low(v)]));
      if (has("later than")) B(/(?<!\p{L})(came|come|comes|arrived|arrive|arrives|left|leave|went|woke up|got up) (home |here |there )?later than (?=(?:me|you|him|her|us|them|i|he|she|we|they|my \p{L}+)(?: (?:did|do|does|was|were))?\s*(?:[.!]|$))/giu, "$1 $2xxsmemaŋŋel than ");
      if (has("one ")) { const T = { __proto__: null, day: "beaivve", evening: "eahkeda", morning: "iđida", night: "ija", winter: "dálvvi", summer: "geasi" };
        B(/^(\s*)one (day|evening|morning|night|winter|summer),? (?=(?:i|you|he|she|it|we|they|the|a|an|my|your|his|her|our|their|there|when)(?!\p{L}))/iu, (m, a, n) => `${a}xxsmeMuhtun xxsme${T[low(n)]} `);
        if (/(?<!\p{L})(?:will|would|hope|want|wants|might|could|can)(?!\p{L})|['’]ll /iu.test(text)) B(/(?<=(?:there|here|back|again|home|it|you|me|him|her|them|that|this) )one day(?=\s*(?:[.!]|$))/giu, "xxsmemuhtun xxsmebeaivve"); }
      if (has("licen")) B(/(?<=(?<!\p{L})(?:a|the|my|your|his|her|our|their|this|that|new|valid|no|any) )licen[cs]e(?=\s*(?:[.,!?]|$)| (?:is|was|for|to)(?!\p{L}))/giu, "xxnlisens");
      if (has("hits")) B(/(?<=(?<!\p{L})(?:new|old|latest|greatest|biggest|best|big) )hits(?=\s*(?:[.,!?]|$)| (?:is|are|were|from|of|by)(?!\p{L}))/giu, "popular songs");
      if (has("walk")) { B(/(?<!\p{L})(long|short|nice|evening|morning|daily) walk(s?)(?=\s*(?:[.,!?]|$)| (?:in|on|with|every|after|before|today|yesterday|together|and)(?!\p{L}))/giu, (m, a, s) => `${{ long: "xxsmeguhkes", short: "xxsmeoanehis" }[low(a)] || a} trip${s}`); }
      if (has(" play")) B(/(?<=(?<!\p{L})(?:a|the|this|that|these|those|my|your|his|her|our|their|two|three|some|many|several) (?:new|old|good|best|first|last|famous|funny|sámi|sami) )play(s?)(?=\s*(?:[.,!?]|$)| (?:is|are|was|were|by|at|in|starts?|begins?)(?!\p{L}))/giu, (m, s) => `xxnteaterstykke${s ? "ne" : "t"}`);
      if (has("train")) B(/(?<!\p{L})(trains|trained) (?=(?:(?:the|a|my|his|her|our|their|young|sled|sledge|hunting|police) )?(?:dogs?|horses?|puppy|puppies|reindeer)(?!\p{L}))/giu, (m, v, off, all) => (/(?<!\p{L})(?:by|the|a|two|of) $/iu.test(all.slice(0, off)) ? m : (/(?<!\p{L})(?:i|you|we|they) $/iu.test(all.slice(0, off)) ? m : `xxsme${/ed$/i.test(v) ? "hárjehii" : "hárjeha"} `)));
      if (has("because of ") || has("due to ")) B(/(?<!\p{L})(?:because of|due to) (?:(my|your|his|her|our|their)|an?|the) (?:serious )?(illness|sickness|disease|accident)(?=\s*(?:[.,!?]|$)| (?:i|you|he|she|we|they|the)(?!\p{L}))/giu, (m, q, w) => cap(m, `${q ? `xxsme${G6[low(q)]} ` : ""}xxsme${G[low(w)]} xxsmedihte`));
      if (has(" due")) { B(/(?<!\p{L})(?:is|are) due to (?=(?:arrive|start|begin|leave|come|open|close|finish|end|return|meet|depart|land)(?!\p{L}))/giu, "xxnskal ");
        B(/(?<=(?<!\p{L})(?:baby|child|she|calf) )(?:is|are) due(?= (?:in|on|next|this|tomorrow|any)(?!\p{L})|\s*[.!]?\s*$)/giu, "xxsmegalgá xxsmeriegádit"); B(/(?<=(?<!\p{L})(?:bus|train|plane|ferry|boat|taxi) )is due(?= (?:now|at|in|soon|tomorrow|today|any)(?!\p{L}))/giu, "xxsmegalgá xxsmeboahtit"); }
      if (has("all year")) B(/(?<=(?<!\p{L})(?:is|are|was|were|stays?|be) (?:\p{L}+ )?open )all year(?: round)?(?!\p{L})/giu, "xxsmebirra xxsmejagi");
      if (has("at night")) { B(/^(\s*)open at night(?=\s*[.!]?\s*$)/iu, "$1xxsmeRabas xxsmeihkku"); B(/^(\s*)closed at night(?=\s*[.!]?\s*$)/iu, "$1xxsmeGiddejuvvon xxsmeihkku"); }
      if (has("math")) B(/(?<!\p{L})(?:maths?|mathematics) (?=(?:tests?|exams?)(?!\p{L}))/giu, (m) => cap(m, "xxsmematematihka "));
      if (has("destroyed by") || has("burned by")) B(/^(\s*)(the|my|our|their|his|her) (\p{L}+) (?:was|were) (destroyed) by (?:the |a )?(fire|storm|flood)(?=\s*(?:[.!]|$))/iu, (m, a, d, n, v, w) => `${a}The ${w} destroyed ${low(d)} ${n}`);
    } }
  // Kyltit (29.12.): Stengt på søndager, Midlertidig stengt, Veien stengt, Reservert, Utsolgt
  B(/^(\s*)(?:reservert|opptatt|reserved)(?=\s*[.!]?\s*$|(?<=ser(?:vert|ved)) for (?!me\s|å ))/iu, "$1xxsmeVárrejuvvon"); B(/^(\s*)(?:utsolgt|sold out)(?=\s*[.!]?\s*$)/iu, "$1xxsmeVuvdon xxsmelohppii");
  if (!eng) {
    B(/^(\s*)(midlertidig )?(stengt|lukket)(?=\s*[.!]?\s*$| (?:på (?:\p{L}+dag(?:er|en)?|\p{L}*helg(?:en|er|a)?)|i (?:dag|morgen|kveld|jula|julen|påska|påsken|helga|helgen|ferien|sommer|vinter)|om (?:\p{L}+en|\p{L}+dagen)|hver|for|til|fra|nå|hele|på grunn av|pga\.?)(?!\p{L}))/iu, (m, b, a) => `${b}${a ? "xxsmeGaskaboddii xxsmegiddejuvvon" : "xxsmeGiddejuvvon"}`);
    B(/^(\s*)vei(?:en)? (midlertidig )?stengt(?!\p{L})/iu, (m, b, a) => `${b}xxsmeGeaidnu ${a ? "xxsmegaskaboddii " : ""}xxsmegiddejuvvon`);
  } else {
    B(/(?<!\p{L})due to (?!(?:be|arrive|start|begin|leave|come|go|open|close|finish|end|return|take|give|meet|depart|land|play|appear|retire|happen)(?!\p{L}))/giu, (m) => cap(m, "because of "));
    B(/(?<!\p{L})because of (?:the )?(illness|sickness|disease|traffic|snowstorm|blizzard|flood|flooding|war|darkness|strike|accident)(?=\s*(?:[.,!?]|$))/giu, (m, w) => { const G = { __proto__: null, traffic: "johtolaga", snowstorm: "borgga", blizzard: "borgga", flood: "dulvvi", flooding: "dulvvi", war: "soađi", darkness: "seavdnjadasa", strike: "streaikka", accident: "lihkohisvuođa" }; return cap(m, `xxsme${G[low(w)] || "dávdda"} xxsmedihte`); });
    B(/^(\s*)open all year(?: round)?(?=\s*[.!]?\s*$)/iu, "$1xxsmeRabas xxsmebirra xxsmejagi");
    B(/^(\s*)closed (?=because of |xxsme\p{L}+ xxsmedihte)/iu, "$1xxsmeGiddejuvvon ");
    B(/^(\s*)temporarily closed(?=\s*[.!]?\s*$| (?:on|for|until|till|due|because|from|today|now|in)(?!\p{L}))/iu, "$1xxsmeGaskaboddii xxsmegiddejuvvon");
    B(/^(\s*)road (temporarily )?closed(?=\s*[.!]?\s*$| (?:on|for|until|till|due|because|from|today|now|in|ahead)(?!\p{L}))/iu, (m, b, a) => `${b}xxsmeGeaidnu ${a ? "xxsmegaskaboddii " : ""}xxsmegiddejuvvon`);
  }
  // Yötestin löydöt (29.12.): alit esineestä, siirtää päivään, menddo unnán/ollu, mannat ovdal, riegádahttit, boastut, buohta, báhcit, geahpas, ráđđi
  { const R = (re, f) => B(new RegExp(`(?<!\\p{L})${re}`, "giu"), f), E = "(?=\\s*(?:[.,!?]|$))";
    const PERS = /^(?:jeg|du|han|hun|vi|dere|de|i|you|he|she|we|they)$|(?:bror|søster|broren|søsteren|far|faren|mor|moren|mora|sønn|datter|sønnen|datteren|dattera|mann|mannen|kona|kone|venn|vennen|venninna|venninnen|gutt|gutten|jente|jenta|barnet|læreren|læraren|sjefen|naboen|kusina|fetteren|eleven|studenten|pasienten|kollegaen|treneren|kunden|onkelen?|tanta|brother|sister|father|mother|dad|mum|mom|son|daughter|husband|wife|friend|boy|girl|child|kid|man|woman|teacher|boss|neighbou?r|cousin|uncle|aunt|pupil|student|patient|colleague|coach|customer)$/i;
    B(eng ? /^(\s*(?:the|this|that|our|my|your|his|her|their) (?:\p{L}+ )?(\p{L}+) (?:is|was) (?:much |a little |a bit |even )?)taller than (?=(?:me|you|him|her|us|them)(?!\p{L}))/iu : /^(\s*(?:(?:det|den|dette|denne) )?(?:\p{L}+ )?(\p{L}+(?:en|et|a|e)) (?:\p{Ll}+ )?(?:er|var) (?:mye |litt |enda )?)høyere enn (?=(?:meg|deg|han|ham|henne|oss|dere|dem)(?!\p{L}))/iu,
      (m, a, n) => (PERS.test(n) || /(?:min|mi|din|di|sin|si) (?:er|var)/i.test(a) && PERS.test(a.trim().split(" ")[0]) ? m : `${a}xxsmealit ${eng ? "than" : "enn"} `));
    if (!eng) {
      B(/^(\s*)det (er|var) (mye )?(mer|flere|færre|mindre) (\p{L}+) (?:(her|nå|i dag|i år) )?enn (i fjor|i går|i dag|i år|før|vanlig)(?=\s*(?:[.!]|$))/iu, (m, a, v, y, q, n, h, t) => { const C = { "i fjor": "diibmá", "i går": "ikte", "i dag": "odne", "i år": "dán jagi", "før": "ovdal", vanlig: "dábálaččat" }, H = { __proto__: null, her: "dáppe", "nå": "dál", "i dag": "odne", "i år": "dán jagi" };
        const N = { __proto__: null, "snø": "muohta", regn: "arvi", vann: "čáhci", is: "jiekŋa", mygg: "čuoika", folk: "olbmot", mennesker: "olbmot", turister: "turisttat", biler: "biillat", rein: "bohccot", barn: "mánát", elever: "oahppit", fisk: "guolli" }[low(n)];
        if (!N) return m; const pl = /t$/.test(N), be = /^var$/i.test(v) ? (pl ? "ledje" : "lei") : (pl ? "leat" : "lea"), w = `${h ? H[low(h)] : ""}`, X1 = (x) => x.split(" ").filter(Boolean).map((z) => "xxsme" + z).join(" "), s0 = `${w ? `${w} ${be}` : be} ${y ? "ollu " : ""}${/^(?:mer|flere)$/i.test(q) ? "eanet" : "unnit"} ${N} go ${C[low(t)]}`; return a + X1(s0.charAt(0).toUpperCase() + s0.slice(1)); });
      B(/^(\s*)det (er|var) (mye |litt )?(kaldere|varmere) (i dag|i går|i år|i fjor|nå|her|ute|inne) enn (i dag|i går|i år|i fjor|før|der|her|ute|inne)(?=\s*(?:[.!]|$))/iu, (m, a, v, y, q, t1, t2) => { const T = { "i dag": "odne", "i går": "ikte", "i år": "dán jagi", "i fjor": "diibmá", "nå": "dál", "før": "ovdal", her: "dáppe", der: "doppe", ute: "olgun", inne: "siste" };
        const s0 = `${T[low(t1)]} ${/^var$/i.test(v) ? "lei" : "lea"} ${y ? (/^mye/i.test(y) ? "ollu " : "veahá ") : ""}${/^k/i.test(q) ? "galbmasabbo" : "lieggasabbo"} go ${T[low(t2)]}`; return a + (s0.charAt(0).toUpperCase() + s0.slice(1)).split(" ").map((z) => "xxsme" + z).join(" "); });
      B(/(?<!\p{L})for (?=(?:tynn|tynt|tynne)(?!\p{L}))/giu, "altfor ");
      R("(jeg|du|han|hun|vi|dere|de) (reiste|drar|reiser) før (?=(?:meg|deg|ham|han|henne|oss|dere|dem)(?!\\p{L}))", (m, q, v) => `${q} ${/^reiste$/i.test(v) ? "dro" : "drar"} før `);
      R("(tar|tok|tatt|fikk|fått|får|har|hadde|kjøpte|kjøpt|valgte|valgt) feil (?=(?:jakke|sko|bil|genser|bukse|lue|veske|sekk|koffert|nøkler|votter|hansker|støvler|klær|frakk|skjerf|sykkel)(?!\\p{L}))", "$1 xxsmeboasttu ");
      // Huset ble bygget av faren min = Faren min bygde huset (saamen passiivi ei ota tekijää näin)
      { const P = { __proto__: null, bygget: "bygde", bygd: "bygde", skrevet: "skrev", hjulpet: "hjalp", bitt: "bet", sunget: "sang", knust: "knuste", laget: "lagde", spist: "spiste", drept: "drepte", funnet: "fant", sett: "så", malt: "malte", tatt: "tok", "stjålet": "stjal", vasket: "vasket", tegnet: "tegnet" };
        B(/^(\s*)((?:den |det |de |denne |dette )?\p{L}+(?:en|et|a|ene)(?: min| din| vår| mi)?|jeg|du|han|hun|vi|dere|de) ble (\p{L}+) av ((?:en|ei|et|noen|to|tre) (?:\p{Ll}+ )?\p{L}+|\p{L}+(?:en|et|a|ene)(?: min| mi| din| di| vår| hans| hennes)?|\p{Lu}\p{Ll}+)(?=\s*(?:[.!]|$)| (?:i går|i dag|i fjor)\s*(?:[.!]|$))/iu, (m, a, s1, v, g) => { const f = P[low(v)]; if (!f || !/ /.test(g) && /^\p{Ll}/u.test(g) && !/(?:en|et|a|ene)$/.test(g)) return m;
          const o = { __proto__: null, jeg: "meg", du: "deg", han: "ham", hun: "henne", vi: "oss", dere: "dere", de: "dem" }[low(s1)] || s1.charAt(0).toLowerCase() + s1.slice(1); return `${a}${g.charAt(0).toUpperCase() + g.slice(1)} ${f} ${o}`; }); }
      R("(skal|vil|kan|må) føde(?= i| på| snart| hjemme|\\s*(?:[.,!?]|$))", "$1 xxsmeriegádahttit");
      R("(svarer|svarte|svart|svare|skriver|skrev|skrevet|gjør|gjorde|gjort|gjøre|leser|leste|hører|hørte|hørt|husker|husket|regner|regnet|parkerte|parkert) (?:feil|galt)(?=\\s*(?:[.,!?]|$)| (?:på|igjen|i dag|i går)(?!\\p{L}))", "$1 xxsmeboastut");
      B(/(?<!\p{L})(?:rett|like) (?=overfor(?!\p{L}))/giu, "xxsmenjuolga "); B(/(?<!\p{L})isen (er|var) (altfor |veldig |ganske |så )?tynn(?!\p{L})/giu, (m, v, y) => cap(m, `isen ${v} ${y || ""}xxsmeasehaš`));
      B(/^(\s*)(?:vær så snill og )?ikke rør (hunden|katten|hesten|reinen|maten|bildet|bildene)(?!\p{L})/iu, (m, a, n) => `${a}xxsmeAle xxsmeguoskka xxsme${{ hunden: "beatnagii", katten: "gáhttui", hesten: "heastii", reinen: "bohccui", maten: "biepmui", bildet: "govvii", bildene: "govaide" }[low(n)]}`);
      B(/(?<!\p{L})for (?=(?:lite|mange) )/giu, "altfor ");
      R("(får ikke|må ikke|kan ikke|vil ikke|ikke) (?:røre|rør|ta på) (hunden|katten|hesten|reinen|maten|bildet|bildene)(?!\\p{L})", (m, a, n) => { const t = { hunden: "beatnagii", katten: "gáhttui", hesten: "heastii", reinen: "bohccui", maten: "biepmui", bildet: "govvii", bildene: "govaide" }[low(n)]; return !t ? m : `${a} ${/^ikke$/i.test(a) ? "xxsmeguoskka" : "xxsmeguoskat"} xxsme${t}`; });
      R("senere enn (?:de |alle )andre(?!\\p{L})", "xxsmemaŋŋel xxsmego xxsmeearát"); R("(?:før|tidligere enn) (?:de |alle )andre(?!\\p{L})", (m) => (/^før/i.test(m) ? "xxsmeovdal xxsmeeará xxsmeolbmuid" : "xxsmeárabut xxsmego xxsmeearát"));
      R("(er|var|være|vært) (ikke )?(?:til stede|tilstede)(?!\\p{L})", (m, v, n) => `${v} ${n || ""}xxsmebáikki xxsmealde`); B(/(?<!\p{L})(bare|kun) én gang(?!\p{L})/giu, "$1 xxsmeoktii"); B(/(?<!\p{L})(é|É)n (?=(?:gang|av)(?!\p{L}))/gu, (m, a) => (a === "É" ? "En " : "en ")); B(/(?<=(?<!\p{L})(?:har|hadde|er|var|finnes) (?:(?:jeg|du|han|hun|vi|dere|de) )?(?:bare |kun |også )?)én(?!\p{L})/giu, "xxsmeokta"); B(/^(\s*)én(?= \p{L})/iu, "$1xxsmeOkta"); B(/^(\s*bare )én(?= \p{L})/iu, "$1xxsmeokta"); B(/(?<!\p{L})én(?= \p{Ll})/gu, "xxsmeovtta");
    } else {
      R("later than (?:the others|everybody else|everyone else|all the others)(?!\\p{L})", "xxsmemaŋŋel xxsmego xxsmeearát"); R("earlier than (?:the others|everybody else|everyone else|all the others)(?!\\p{L})", "xxsmeárabut xxsmego xxsmeearát");
      B(/^(\s*)neither (\p{L}+)(?= (?:is|was) )/iu, (m, a, n) => (/^(?:of|the|one|he|she)$/i.test(n) ? m : `${a}none of the ${/^(?:answer|shop|book|car|house|room|key|bus|road|boy|girl|dog|word|picture)$/i.test(n) ? `${n}s` : n}`));
      B(/(?<!\p{L})(?:neither|none) of (?=(?:the|them|us|you|these|those|my|your|his|her|our|their)(?!\p{L})(?! business))/giu, (m) => cap(m, "xxningen xxnav "));
      B(/^(\s*)(?:nobody|no one) (?:but|except) (me|you|him|her|us|them) (\p{L}+)/iu, (m, a, q, v) => `${a}Nobody ${v}`);
      B(/(?<!\p{L})(i|you|we|they) no longer (\p{L}+)([^.,!?]*)/giu, (m, q, v, r) => (/^(?:am|are|were|have|can|could|will|\p{L}+ed)$/iu.test(v) ? m : `${q} don't ${v}${r} anymore`));
      B(/^(\s*)never (do|say|eat|touch|try|open|leave|go|come|drink|buy|use|call|write) (that|this|it|there|here|them|him|her)(?: again)?(?=\s*(?:[.!]|$))/iu, (m, a, v, o) => (/^say$/i.test(v) && !/again/i.test(m) ? m : `${a}don't ${v} ${/^(?:that|it)$/i.test(o) ? "xxsmedan" : /^this$/i.test(o) ? "xxsmedán" : o}${/again/i.test(m) ? " anymore" : " ever"}`));
      B(/^(\s*)(?:please )?(?:don['’]t|do not) (?:ever )?do (that|this|it) again(?=\s*(?:[.!]|$))/iu, (m, a, o) => `${a}don't do ${/^this$/i.test(o) ? "xxsmedán" : "xxsmedan"} anymore`);
      B(/(?<!\p{L})((?:don['’]t|do not|doesn['’]t|does not|didn['’]t) think) (?=(?:i|you|he|she|it|we|they|the|my|your|his|her|our|this) (?:\p{L}+ )?(?:is|are|was|were) \p{L}+ing(?!\p{L}))/giu, "$1 that "); B(/(?<=think that [^.,]* doing )that(?!\p{L})/giu, "xxsmedan");
      B(/^(\s*)(the|a|an|my|your|his|her|our|their) (\p{L}+) (?:was|were|got) (chased|bitten|attacked|stung|licked|kicked) by (the|a|an|my|your|his|her|our|their) (\p{L}+)(?=\s*(?:[.!]|$)| (?:yesterday|today|last))/iu, (m, a, d, n, v, d2, n2) => `${a}${cap("X", d2)} ${n2} ${{ bitten: "bit", stung: "stung" }[low(v)] || low(v)} ${low(d)} ${n}`);
      // The house was built by my father = My father built the house; by = tekijä, ei bálddas
      { const P = { __proto__: null, built: "built", written: "wrote", helped: "helped", bitten: "bit", sung: "sang", broken: "broke", made: "made", eaten: "ate", killed: "killed", caught: "caught", stopped: "stopped", arrested: "arrested", followed: "followed", sent: "sent", fixed: "fixed", repaired: "repaired", driven: "drove", found: "found", seen: "saw", painted: "painted", taken: "took", stolen: "stole", invited: "invited", baked: "baked", cooked: "cooked", drawn: "drew", opened: "opened", closed: "closed", washed: "washed", taught: "taught", saved: "saved", bought: "bought", sold: "sold", stung: "stung" };
        B(/^(\s*)((?:the|a|an|my|your|his|her|our|their|this|that|these|those) (?:\p{L}+ )?\p{L}+|\p{Lu}\p{Ll}+|i|you|he|she|it|we|they) (?:was|were) (\p{L}+) by ((?:the|a|an|my|your|his|her|our|their|some|two|three) (?:\p{L}+ )?(?!river|lake|road|sea|fire|window|door|side|end|time|way|mistake|accident)\p{L}+|\p{Lu}\p{Ll}+|him|her|me|us|them|you)(?=\s*(?:[.!]|$)| (?:yesterday|today|last (?:year|night|week|summer|winter))\s*(?:[.!]|$))/iu, (m, a, s1, v, g) => { const f = P[low(v)]; if (!f || / /.test(g) === false && /^\p{Ll}/u.test(g) && !/^(?:him|her|me|us|them|you)$/.test(g) || /^the \p{Lu}/u.test(g) || /^(?:car|train|bus|boat|plane|hand|noon|then|now|chance)$/i.test(g)) return m;
          const o = { __proto__: null, i: "me", you: "you", he: "him", she: "her", it: "it", we: "us", they: "them" }[low(s1)] || (/^(?:the|a|an|my|your|his|her|our|their|this|that|these|those) /i.test(s1) ? s1.charAt(0).toLowerCase() + s1.slice(1) : s1), ag = { __proto__: null, him: "he", her: "she", me: "I", us: "we", them: "they", you: "you" }[low(g)] || g; return `${a}${ag.charAt(0).toUpperCase() + ag.slice(1)} ${f} ${o}`; }); }
      B(/^(\s*(?:nobody|no one)(?: (?:but|except) \p{L}+)?) saw(?!\p{L})/iu, "$1 xxnså");
      B(/(?<!\p{L})(is|are|was|were)( (?:already|now|all))? reserved(?=\s*(?:[.,!?]|$)| (?:for|today|tonight|tomorrow)(?!\p{L}))/giu, (m, v, x) => `${v}${x || ""} xxsmevárrejuvvon`);
      B(/^(\s*)never (open) ((?:that|this|the|your|my) \p{L}+(?: (?:here|there|outside|alone|open))?)(?=\s*(?:[.!]|$))/iu, "$1don't $2 $3 ever");
      B(/(?<=(?:is|are) (?:so |too |very )?\p{L}+, (?:please )?)close (it|them|that)(?=\s*(?:[.!]|$))/giu, (m, o) => `xxsmegovčča xxsme${/^them$/i.test(o) ? "daid" : "dan"}`);
      B(/(?<!\p{L})(was|were|got|is|are|has been|have been) left (?:behind )?(in the|at the|on the|in my|in your|at|in) (\p{L}+)(?=\s*(?:[.,!?]|$)| (?:yesterday|today|last))/giu, (m, v, p, n) => { const be = low(v), past = /were/.test(be) ? "báhce" : /^(?:is|has been)$/.test(be) ? "lea báhcán" : /^(?:are|have been)$/.test(be) ? "leat báhcán" : "bázii"; return `${past.split(" ").map((z) => "xxsme" + z).join(" ")} ${/^home$/i.test(n) ? "xxsmeruoktot" : `${/^on/i.test(p) ? "onto" : "to"} ${low(p).replace(/^(?:in|at|on) ?/, "")}${/ /.test(p) ? " " : ""}${n}`}`; });
      B(/(?<!\p{L})lighter(?= than| to carry|\s*(?:[.,!?]|$))/giu, (m, off, all) => (/(?:bag|backpack|rucksack|suitcase|box|boat|bike|bicycle|skis?|tent|load|stone|shoes?|boots?|laptop|phone|package|parcel|jacket|coat|sledge|sled|car|canoe|kayak|knife|axe|table|chair)s? (?:is|are|was|were|feels?)(?: much| a lot| a bit| a little| even)? $/i.test(all.slice(0, off)) ? "xxsmegeahppasat" : m));
      B(/(^\s*)?(?<!\p{L})(i|you|he|she|we|they) (can['’]?t|cannot|can not|couldn['’]t|could not) afford (?:to buy )?(?!to )/giu, (m, a, q, v, off, all) => { const p = ["mus", "dus", "sus", "mis", "dis", "sis"][K(q)]; return `${a === undefined ? "" : a}xxsme${a === undefined ? p : p[0].toUpperCase() + p.slice(1)} xxsmeii xxsme${/^could/i.test(v) ? "lean" : "leat"} xxsmeráđđi to `; });
      B(/(?<=xxsmeráđđi to )it(?!\p{L})/giu, "xxsmedasa");
      B(/(?<!\p{L})(gets?|got|is getting|getting|gets? too) cold(?=\s*(?:[.,!?]|$))/giu, (m, v, off, all) => (/(?:food|soup|coffee|tea|dinner|meat|fish|porridge|water|bread|milk|pizza|meal) $/i.test(all.slice(0, off)) ? { gets: "xxsmečoasku", got: "xxsmečoaskkui", "is getting": "xxsmelea xxsmečoaskumin" }[low(v)] || m : m));
      B(/(?<!\p{L})(gives|gave|given|give) birth to (?=(?:a|an|the|her|two|three|\p{L}+) ?)/giu, (m, v) => ({ gives: "xxsmeriegádahttá", gave: "xxnfødte", given: "xxsmeriegádahttán", give: "xxsmeriegádahttit" }[low(v)] + " "));
      B(/(?<=(?:come in|please|now|here) and )take off your (shoes|boots|jacket|coat|hat|clothes)(?!\p{L})/giu, (m, n) => `xxsmenuola xxsmeiežat xxsme${{ shoes: "gápmagiid", boots: "stevveliid", jacket: "jáhka", coat: "jáhka", hat: "gahpira", clothes: "biktasiid" }[low(n)]}`);
      B(/(?<=(?:is|are) (?:so |too |very )?\p{L}+, (?:please )?)(wash|close|open|clean|dry|fix|take|eat|drink|sell|buy|read) (?=(?:it|them|that)(?=\s*(?:[.!]|$)))/giu, (m, v) => `xxvm${low(v)} `);
      B(/(?<!\p{L})(room|rooms|seat|seats|table|tables|place|places)( (?:is|are|was|were)(?: already| all)?) taken(?=\s*(?:[.,!?]|$))/giu, "$1$2 xxsmevárrejuvvon");
      B(/(?<!\p{L})(i|you|he|she|it|we|they|that) (makes?|made) (me|you|him|her|us|them) (laugh|cry|smile)(?!\p{L})/giu, (m, q, v, o, w) => { const f = VP("oažžut", /^(?:it|that)$/i.test(q) ? "he" : q, /made/i.test(v)); return f ? `${q} xxsme${f} xxsme${G6[low(o)]} xxsme${{ laugh: "boagustit", cry: "čierrut", smile: "modjut" }[low(w)]}` : m; });
    } }
  // ha / have toisen verbin jälkeen (29.12.): ruoka ja juoma = borrat, juhkat; omistus = lokatiivi + leat, ei "olla kahvia"
  { const D = "(?:kaffe|te|øl|vin|saft|brus|vann|melk|juice|kakao|coffee|tea|beer|wine|juice|soda|water|milk|cocoa)", F = "(?:kaker?|kake|boller?|vafler?|fisk|kjøtt|pizza|suppe|brød|mat|middag|frokost|lunsj|kveldsmat|is|egg|pannekaker|pølser?|laks|reinkjøtt|cakes?|buns?|waffles?|fish|meat|pizza|soup|bread|food|dinner|breakfast|lunch|supper|ice cream|eggs|pancakes|sausages?|salmon)",
      DT = "(?:(?:en kopp|en|ei|et|litt|noen|noe|mer|some|a cup of|a|an|more|the) )?", E = "(?!\\p{L})", R = (re, f) => B(new RegExp(`(?<!\\p{L})${re}`, "giu"), f);
    if (!eng) {
      // vain korjauksia (29.12.): ha det slik, må ha det = oažžut dan, håper å ha, prøve = geahččaleapmi
      B(/(?<!\p{L})ha det (slik|sånn)(?!\p{L})/giu, "gjøre det $1"); B(/(?<!\p{L})((?:må|kan|bør|får)(?: (?:jeg|du|vi|dere|han|hun|de))?(?: ikke)?) (?:få )?ha (det|den|dem|denne|dette|disse)(?=\s*(?:[.,!?]|$)| (?:nå|snart|i dag|i morgen|i kveld|før|innen|til|igjen)(?!\p{L}))/giu, "$1 få $2");
      B(/(?<!\p{L})(jeg|du|vi|dere|han|hun|de) (håper|håpet) å ha /giu, (m, q, v) => `${q} ${v} ${low(q)} ${/^håpet$/i.ltx(v) ? "hadde" : "har"} `); B(/(?<!\p{L})(ha|har|hadde) prøve(?= (?:i|på|om|neste)(?!\p{L})|\s*(?:[.,!?]|$))/giu, "$1 en prøve");
      B(/(?<!\p{L})((?:trenger|behøver|trengte|behøvde) ikke) (?:å )?ha (?!det |på |med |rett|\p{L}+(?:et|dd) )/giu, "$1 ");
      R(`(?<=^\\s*)skal vi ha (?=${DT}${D}${E})`, (m) => cap(m, "skal vi drikke ")); R(`(?<=^\\s*)skal vi ha (?=${DT}${F}${E})`, (m) => cap(m, "skal vi spise ")); R("hva skal (vi|dere|du) ha (?=til (?:middag|frokost|lunsj|kvelds|mat))", (m, q) => cap(m, `hva skal ${q} spise `));
      R(`skal (du|dere) ha (?=${DT}(?:${D}|${F}|sukker|salt|smør|ost)${E})`, (m, q) => cap(m, `vil ${q} ha `)); R("(?<=vil (?:du|dere) ha (?:\\p{L}+ )?(?:sukker|melk|fløte) )i kaffen", "xxsmegáffii"); R("(?<=vil (?:du|dere) ha (?:\\p{L}+ )?(?:sukker|melk|fløte) )i teen", "xxsmedidjii");
      R(`(jeg|vi) skal ha (?=(?:en|et|ei|to|litt) (?:${D}|${F})${E})`, "$1 tar ");
      R("(pleier|liker) å ha med (?:seg |meg |oss )?(?=\\p{L}+)", "$1 å ta med "); R("skal vi ha noe (?:godt )?å (drikke|spise)", (m, v) => cap(m, `skal vi ${v} noe`)); R("(skal (?:du|dere|vi|han|hun|de)) ha (?=(?:bilen|sykkelen|båten|scooteren)(?!\\p{L}))", "$1 bruke ");
      B(/^(\s*)(skal|må|bør|kan) (\p{L}+(?:a|en|ene|et)) ha (?!det |den |lyst |rett |råd |vært |blitt |gjort |glemt )(?=[^?]+\?)/iu, (m, a, v, q) => (/^(?:noen|den|det)$/i.ltx(q) ? m : `${a}${cap(v, q)} ${low(v)} ha `));
      B(/(?<!\p{L})burde ha (?=(\p{L}+))/giu, (m, w) => (/(?:et|dd|tt|ått)$/i.ltx(w) || /^(?:vært|sagt|gjort|blitt|kommet|lagt|solgt|kjøpt|spurt|lært|tenkt|visst|dratt|reist|spist|ikke|det|den|dem|på|med|mer|rett)$/i.ltx(w) ? m : "bør ha "));
      B(/(?<=\S ,?)(må|bør|skal|kan) (jeg|du|vi|dere|han|hun|de) (ikke )?ha (?!det |den |lyst |rett |råd |vært |blitt |gjort |glemt |på |med )(?=(\p{L}+))/giu, (m, v, q, n, w, off, all) => (/(?:hva|hvem|hvilk\p{L}*|og|men|eller)(?: \p{L}+)?\s*$/iu.ltx(all.slice(0, off)) || /[?.!:]\s*$/.ltx(all.slice(0, off)) || (/(?:et|dd|tt)$/i.ltx(w) && w.length > 5 && !/^billett$/i.ltx(w)) ? m : `${low(q)} ${v} ${n || ""}ha `));
      { const HL = (q) => ["mus", "dus", "sus", "mis", "dis", "sis"][K(q)], HV = (v) => (/^hadde$/i.ltx(v) ? "lei" : "lea");
        B(/^(\s*)hvordan (har|hadde) (du|dere|han|hun|de) hatt det(?: i det siste)?(?!\p{L})/iu, (m, a, v, q) => `${a}xxsmeMo xxsme${HL(q)} xxsme${HV(v)} xxsmemannan`); B(/^(\s*)(har|hadde) (du|dere|han|hun|de) hatt det (?:bra|fint|godt)(?!\p{L})/iu, (m, a, v, q) => `${a}xxsme${/^har$/i.ltx(v) ? "Leago" : "Leigo"} xxsme${HL(q)} xxsmemannan xxsmebures`);
        B(/(?<!\p{L})(jeg|du|vi|dere|han|hun|de) (har|hadde) hatt det (?:veldig )?(?:bra|fint|godt)(?!\p{L})/giu, (m, q, v) => cap(m, `xxsme${HL(q)} xxsme${HV(v)} xxsmemannan xxsmebures`)); }
      B(/(?<=(?:må|skal|kan|bør|vil|å)(?: (?:jeg|du|vi|dere|han|hun|de))? )ha det (?:bra|fint|godt)(?!\p{L})/giu, "trives");
      R("hva skal (du|dere) ha(?=\\s*\\?)", (m, q) => cap(m, `hva vil ${q} ha`)); R("hva skal (vi|dere) ha på (?=\\p{L}+(?:en|et|a)(?!\\p{L}))", (m, q) => cap(m, `xxsmemaid xxsme${G6[q] ? ["", "", "", "mis", "dis"][K(q)] : "mis"} xxsmegalgá xxsmeleat på `));
      R("(jeg|vi) skal ha (?=(?:det|den|dem|disse|denne)\\s*(?:[.!]|$))", "$1 tar "); R("ha det (gøy|moro)(?= |\\s*[?.!]|$)", "xxsmesuohtastallat"); R("(må|bør|skal) ha det (?:klart|ferdig) ", "$1 bli ferdig med det ");
      B(/^(\s*)xxsmesuohtastallat(?=\s*[.!]?\s*$)/iu, "$1xxsmeSuohtastala"); B(/^(\s*)ha (?:en )?(?:fin|god|riktig god|flott) (?:ferie|sommerferie|juleferie)(?!\p{L})/iu, "$1xxsmeBuorre xxsmeluopmu xxsmedutnje"); B(/^(\s*)ha det (?:fint|bra|godt) i ferien(?!\p{L})/iu, "$1xxsmeBuorre xxsmeluopmu xxsmedutnje");
      R("hva vil (du|dere) ha (?=til (?:middag|frokost|lunsj))", (m, q) => cap(m, `hva vil ${q} spise `));
      R("å ha det (varmt|stille|rolig|rent|kaldt|mørkt)", (m, a) => `når det er ${/^varmt$/i.ltx(a) ? "xxsmeliekkas" : a}`);
      R("(pleier) å ha (?!med |på |det |lyst )", (m) => "har vanligvis "); R("pleier å ha med(?: seg)? ", "tar vanligvis med ");
      R("(liker|elsker) (godt )?å ha (?!med |på |det )", (m, v, g, off, all) => { const q = /(jeg|du|han|hun|vi|dere|de) $/iu.lex(all.slice(0, off)); return q ? `${v} når ${low(q[1])} har ` : m; });
      R("har (?:veldig )?lyst til å ha ", "vil ha "); R("(drømmer|drømte) om å ha ", "$1 om "); R("(trenger|trengte) (ikke )?å ha (?!det |på )", (m, v, n) => `${v} ${n || ""}`);
      R("(det (?:er|var|må være|kan være|blir) (?:\\p{L}+ )?(?:fint|godt|bra|viktig|dyrt|kjekt|koselig|nyttig|deilig|flott|vanskelig|lett|trygt|gøy|morsomt)) å ha (?!det |på |med )", (m, a) => `${a.lrp(/fint$/i, "xxsmesomá")} når man har `);
      R("(kan (?:jeg|vi|dere|du|han|hun)) få ha (?=(?:den|det|dem|denne|dette)(?!\\p{L}))", "$1 få ");       R("(kan (?:jeg|vi)) få ha hunden med", "$1 xxsmeváldit xxsmebeatnaga xxsmemielde"); R("(kan (?:jeg|vi)) få ha (\\p{L}+(?:en|a|et)) med", "$1 få ta med $2");
      R("(kan (?:jeg|vi|man)) ha (?=(?:møtet?|festen?|selskapet?|kurset?)(?!\\p{L}))", "$1 holde "); R("(kan (?:jeg|vi)) ha (?=(?:en |ei |et )?(?:hund|katt|hest|kanin|husdyr|dyr|gjester|besøk)(?!\\p{L}))", "$1 få "); R("(kan du) ha (?=(?:det|den|dem) (?:på|i|under|ved))", "$1 legge ");
      B(/(?<!\p{L})ha hytte(?!\p{L})/giu, "ha ei hytte"); B(/(?<!\p{L})har hytte(?!\p{L})/giu, "har ei hytte");
      R("(skal|må|kan|bør) (jeg|du|vi|dere|han|hun|de) ha med (?:deg |meg |seg |oss |dere )?(?=\\p{L}+)", "$1 $2 ta med ");
      R("(jeg|du|han|hun|vi|dere|de) skal ha (?:barn|baby|et barn|en baby)(?!\\p{L})(?= i|\\s*[.!?]|\\s*$)", (m, q) => `${q} xxsme${VP("vuordit", q, false)} xxsmemáná`);
      B(/^(\s*)(skal|må|bør|kan) (vi|jeg|du|dere|han|hun|de) ha (?!det |den |på |lyst |rett |råd |vært |blitt |gjort |glemt |møte )(?!\p{L}+(?:et|t) (?:det|den|meg|deg))(?=[^?]+\?)/iu, (m, a, v, q) => `${a}${cap(v, q)} ${low(v)} ha `);
    } else {
      // don't have to have = ei tarvitse (ii dárbbaš), have it = oažžut dan, hope to have
      { const NP = /^(?:been|to|done|gone|seen|had|got|taken|made|known|come|left|lost|forgotten|broken|eaten|heard|said|told|slept|won|found)$/i, ok = (w) => !NP.test(w) && !/ed$/i.ltx(w);
        B(/(?<!\p{L})(don['’]t|doesn['’]t|didn['’]t|do not|does not|did not) (?:have|need) to have (?=(\p{L}+))/giu, (m, d, w) => (ok(w) ? `${d} need ` : m)); B(/(?<!\p{L})(i|you|he|she|we|they|\p{L}+) (?:needn['’]t|need not) have (?=(\p{L}+))/giu, (m, q, w) => (ok(w) ? `${q} ${/^(?:i|you|we|they)$/i.ltx(q) ? "don't" : "doesn't"} need ` : m));
        B(/(?<!\p{L})(need|needs|needed) to have (?=(\p{L}+))/giu, (m, v, w) => (ok(w) ? `${v} ` : m)); }
      R("does (he|she) have to have ", (m, q) => cap(m, `must ${q} have `));
      R("have it like (?:this|that)(?!\\p{L})", "do it xxsmenu"); R("(may|might|could|must) be right(?=\\s*(?:[.,!?]|$))", "$1 be xxsmevuoigadis"); B(/(?<!\p{L})((?:must|can|could|may|should|cannot|can['’]t|mustn['’]t|shouldn['’]t|have to|has to)(?: not)?) have (it|them|this|that|these|those)(?=\s*(?:[.,!?]|$)| (?:now|soon|today|tomorrow|tonight|back|by|before)(?!\p{L}))/giu, "$1 get $2");
      B(/(?<!\p{L})(i|you|he|she|we|they) (hope|hopes|hoped) to have (?!fun|\p{L}+ed )/giu, (m, q, v) => { const p = /^i$/i.ltx(q) ? "I" : low(q); return `${q} ${v} that ${p} ${/d$/i.ltx(v) ? "had" : /^(?:he|she)$/i.ltx(p) ? "has" : "have"} `; }); B(/(?<!\p{L})(hope|hopes|hoped) (?=(?:i|you|he|she|we|they) (?:have|has|had) (?!\p{L}+(?:ed|en) |been|done|got))/giu, "$1 that ");
      B(/(?<!\p{L})(when|where|why) (must|should) (i|you|he|she|we|they) have (?=\p{L}+)(?!been|it |to )/giu, (m, h, v, q) => `${h} ${/^i$/i.ltx(q) ? "I" : low(q)} ${/^must$/i.ltx(v) ? "xxnmå" : "xxnbør"} xxnha `);
      R(`shall we have (?=${DT}${D}${E})`, (m) => cap(m, "shall we drink ")); R(`shall we have (?=${DT}${F}${E})`, (m) => cap(m, "shall we eat ")); R("what (shall|should|will) we have (?=for (?:dinner|breakfast|lunch|supper))", (m, v) => cap(m, `what ${v} we eat `));
      R(`let['’]?s have (?=${DT}${D}${E})`, (m) => cap(m, "let's drink ")); R(`let['’]?s have (?=${DT}${F}${E})`, (m) => cap(m, "let's eat ")); R("let['’]?s have (?=(?:a|the) (?:\\p{L}+ )?part(?:y|ies)(?!\\p{L}))", (m) => cap(m, "let's arrange ")); R("let['’]?s have (?=a (?:short |little |quick )?(?:break|rest)(?!\\p{L}))", (m) => cap(m, "let's take ")); R("let['’]?s have a (?:quick |closer )?look(?!\\p{L})", (m) => cap(m, "let's look"));
      R("(?<=(?:shall we|let's) (?:drink|eat) )(?:some|a cup of) ", ""); R(`(i|we)(?: will|['’]ll) have (?=${DT}(?:${D}|${F})${E})`, (m, q) => `${q} take `);
      R("(like|likes|love|loves) to have fun", "$1 to xxsmesuohtastallat"); B(/^(\s*)let['’]?s have (?:some )?fun(?!\p{L})/iu, "$1xxsmeSuohtastallot"); B(/^(\s*)have (?:a lot of )?fun(?=\s*[.!]?\s*$)/iu, "$1xxsmeSuohtastala"); R("(?<=(?:should|must|to|can|could|gonna) )have (?:some |a lot of |lots of )?fun(?!\\p{L})", "xxsmesuohtastallat"); R("have a (?:short |little )?rest(?=\\s*(?:[.!?,]|$))", "rest"); B(/^(\s*)have a (?:nice|good|great|lovely) (?:holiday|vacation)(?!\p{L})/iu, "$1xxsmeBuorre xxsmeluopmu xxsmedutnje");
      R("shall we have it (?=here|there|today|tomorrow|now|on)", (m) => cap(m, "shall we arrange it ")); R("(want|wants|wanted) to have (?=(?:children|kids|money|time|friends|guests)(?!\\p{L}))", "$1 "); R(`will you have (?=${DT}(?:${D}|${F})${E})`, (m) => cap(m, "do you want "));
      R("(have|has|had) to have ", (m, v) => (/^had$/i.ltx(v) ? m : "must have ")); R("do (i|you|we|they) must have ", (m, q) => cap(m, `must ${q} have `));       { const PP = /^(?:been|to|done|gone|seen|had|got|taken|made|known|come|left|lost|forgotten|broken|eaten|heard|said|told|slept|won|found|fallen|bought|thought|written|given|met|put|read|cut|let|kept|run|sent|spent|paid|built|caught|taught|felt|held|led|sold|stood|understood|driven|grown|drunk|flown|begun|chosen|worn|stolen|spoken|become|not|just|already|never|ever|it|them|him|her|me|this|that|you|us)$/i;
        B(/(?<!\p{L})(must|should)( not|n['’]t)? have (?=(\p{L}+))/giu, (m, v, n, w) => (PP.test(w) || /ed$/i.ltx(w) ? m : `${/^must$/i.ltx(v) ? "xxnmå" : "xxnbør"} ${n ? "xxnikke " : ""}xxnha `)); }
      R("(want|wants|wanted) to have (?=(?:a|an|the|some|more|my|two) )", "$1 ");
      R("(like|love|likes|loves) to have ", (m, v, off, all) => { const q = /(i|you|he|she|we|they) $/iu.lex(all.slice(0, off)); return q ? `${v} when ${/^i$/i.ltx(q[1]) ? "I" : low(q[1])} ${/^(?:he|she)$/i.ltx(q[1]) ? "has" : "have"} ` : m; });
      R("(it (?:is|was|must be|would be) (?:\\p{L}+ )?(?:nice|good|great|important|expensive|useful|hard|easy|fun|safe|lovely)|it['’]s (?:nice|good|great|important|expensive|useful|hard|easy|fun)) to have (?!been |to |\\p{L}+ed )", "$1 when one has ");
      R("(i|you|he|she|we|they)(?: am| are| is|['’](?:m|re|s)) (?:going to have|having) a (?:baby|child)(?!\\p{L})", (m, q) => `${q} xxsme${VP("vuordit", q, false)} xxsmemáná`);
      R("(thank|thanks|thanked) (me|you|him|her|us|them|everyone) warmly", "$1 $2 xxsmeváimmolaččat"); R("warmly (thank|thanks|thanked) (me|you|him|her|us|them|everyone)", "$1 $2 xxsmeváimmolaččat");
      B(/^(\s*)(must|should) (i|we|you|he|she|they) have (?!been |to )(?!\p{L}+(?:ed|en) )(?=[^?]+\?)/iu, (m, a, v, q) => `${a}${cap(v, q)} ${/^must$/i.ltx(v) ? "xxnmå" : "xxnbør"} xxnha `);
    } }
  // Viimeiset avoimet (29.12.): anybody kysymyksessä, almmá muitalkeahttá, suvrut, fiskkodit, oanehis bottu, vuoitit
  { const LV = /(?<!\p{L})(?:leaves|leaf|bladene|bladet|løvet|birches|bjørkene)(?!\p{L})/iu.ltx(text), PL = !/(?<!\p{L})(?:leaf|bladet|løvet)(?!\p{L})/iu.ltx(text), M = "(?:milk|cream|beer|melka|melken|fløten|ølet)";
    B(new RegExp(`(?<!\\p{L})(${M}) (is turning|is going|turns|goes|turned|went|has turned|blir|ble) (?:sour|sur|surt)(?!\\p{L})`, "giu"), (m, s, v) => `${/^mel/i.ltx(s) ? cap(s, "xxsmemielki") : s} xxsme${/^(?:turned|went|has|ble)/i.ltx(v) ? "suvrrui" : "suvru"}`);
    if (LV && !eng) B(/(?<!\p{L})(bladene|bladet|løvet)(?= (?:blir|ble) (?:gul|gult|gule)(?!\p{L}))/giu, (m) => cap(m, /ene$/i.ltx(m) ? "xxsmelasttat" : "xxsmelasta"));
    if (LV) B(/(?<!\p{L})(are turning|is turning|turns?|turned|blir|ble) (?:yellow|gule?|gult)(?!\p{L})/giu, (m, v) => { const pl = PL, past = /^(?:turned|ble)$/i.ltx(v); return `xxsme${pl ? (past ? "fiskkodedje" : "fiskkodit") : (past ? "fiskkodii" : "fiskkoda")}`; });
    if (eng) {
      B(/(?<!\p{L})wait (?:for )?(?:just )?a (?:second|sec)(?!\p{L})/giu, "wait xxsmeoanehis xxsmebottu"); B(/(?<!\p{L})without telling (?:anyone|anybody)(?!\p{L})/giu, (m) => cap(m, "xxsmealmmá xxsmemuitalkeahttá xxsmegeasage"));
      if (/\?\s*$/.ltx(text)) B(/(?<=(?<!\p{L})(?:know|seen|see|meet|met) )(?:anyone|anybody)(?!\p{L})(?! (?:who|that))/giu, "xxsmeovttage");
      B(/(?<!\p{L})(dress|dressed|dresses|dressing) (?:up )?warmly(?!\p{L})/giu, "$1 xxsmebures"); B(/(?<=shin(?:e|es|ing) )brightly(?!\p{L})/giu, "xxsmečielgasit"); B(/(?<=shone )brightly(?!\p{L})/giu, "xxsmečielgasit");
      B(/(?<!\p{L})(i|you|he|she|we|they) (beat|beats) (me|you|him|her|us|them) (at|in) (?=(?:chess|tennis|football|cards|golf|hockey|badminton|darts|poker|the (?:race|game|final|match))(?!\p{L}))/giu, (m, q, v, o) => `${q} xxsme${VP("vuoitit", q, !/s$/i.ltx(v))} xxsme${G6[low(o)]} in `);
    } else {
      B(/(?<!\p{L})vent (?:litt|et (?:sekund|øyeblikk))(?=\s*(?:[.!,]|$))/giu, (m) => (/litt/i.ltx(m) ? m : `${m.slice(0, 4)} xxsmeoanehis xxsmebottu`)); B(/(?<!\p{L})uten å (?:si|fortelle) (?:det )?(?:til )?noen(?!\p{L})/giu, (m) => cap(m, "xxsmealmmá xxsmemuitalkeahttá xxsmegeasage"));
      B(/(?<!\p{L})(kle|kler|kledde) (deg|meg|seg|dere|oss) varmt(?!\p{L})/giu, "$1 $2 godt"); B(/(?<=(?:skinner|skinte|lyser|lyste) )klart(?!\p{L})/giu, "xxsmečielgasit");
      B(/(?<!\p{L})((?:vil|skal) (?:du|dere|han|hun|de|vi|jeg) ha) noen (?!å |som |av |andre)(?=\p{L}+)/giu, "$1 ");
      B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (slo|slår) (meg|deg|ham|han|henne|oss|dere|dem) i (?=(?:sjakk|tennis|fotball|kort|golf|hockey|badminton|finalen|kampen)(?!\p{L}))/giu, (m, q, v, o) => `${q} xxsme${VP("vuoitit", q, /slo/i.ltx(v))} xxsme${G6[low(o)]} i `);
    } }
  // Neljäsneljättä sarja (29.12.): noen kiellon jälkeen, silmälasit, second, turning, sovinto, taikina, vapaa huone
  if (!eng) {
    { const E = "(?=\\s*(?:[.,!?]|$)| (?:andre|her|der|inn|ut|hjemme|om|i dag|i går|enda|ennå)(?!\\p{L}))", ng = /(?<!\p{L})(?:ikke|aldri)(?!\p{L})/iu.ltx(text), qu = /\?\s*$/.ltx(text), G = (re, w) => B(new RegExp(`(?<!\\p{L})${re}${E}`, "giu"), w);
      if (ng || qu) { G("med noen", "xxsmegeainnage"); G("fra noen", "xxsmegeasge"); G("(?:til|hos) noen", "xxsmegeasage"); G("for noen", "xxsmegeange xxsmeovddas"); G("(?<=(?<!\\p{L})(?:forteller|fortelle|fortalt|gir|gi|gitt) (?:ikke |aldri )?)noen", "xxsmegeasage"); G("(?<=stoler (?:ikke |aldri )?)på noen", "xxsmegeasage"); G("(?<=(?:hører|hørte|venter|ventet) (?:ikke |aldri )?)på noen", "på xxsmeovttage"); B(/^(\s*)er det noen (?=hjemme|her|der)/iu, "$1er xxsmegiige "); }
      if (ng) { G("(?<=(?<!\\p{L})(?:bor|er|var|finnes|kom|sitter|står) (?:det )?(?:ikke|aldri) )noen", "xxsmeoktage"); G("noen", "xxsmeovttage"); B(/(?<=(?<!\p{L})(?:ikke|aldri) )noen (?=(?!andre|her|der|inn|ut|hjemme|om|enda|ennå|av|som|gang|ganger|få|si |gjøre |komme |hjelpe |ha |ta |være |i |på )\p{L}+)/giu, ""); }
      else if (!qu) G("(?<=(?:sa|fortalte|fortalt|sagt|ga|gitt) (?:det |den )?)til noen", "xxsmemuhtumii"); }
    B(/(?<!\p{L})(noen )?ledige? (?=(?:rom|plass|plasser|sete|seter|hytte|hytter|seng|senger|bord|stol|stoler)(?!\p{L}))/giu, "xxsmefriddja ");
    B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (?:hogde|hogget|hogg) ved(?!\p{L})/giu, (m, q) => `${q} xxsme${VP("čuohppat", q, true)} xxsmemuoraid`); B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (ble|er) uvenner(?!\p{L})/giu, (m, q, v) => `${q} ${/^er/i.ltx(v) ? "krangler" : "kranglet"}`);
    B(/(?<!\p{L})(?:i|på|til) fjæra(?!\p{L})/giu, () => (/(?<!\p{L})(?:gikk|går|gå|dro|drar|dra|kom|kommer|løp|løper|ned)(?!\p{L})/iu.ltx(text) ? "xxsmefiervái" : "xxsmefiervvás"));
    B(/(?<!\p{L})(deigen|brødet|bollene|gjærdeigen) (hever|hevet)(?: seg)?(?!\p{L})/giu, (m, s, v) => `${s} xxsme${VP("badjánit", low(s) === "bollene" ? "de" : "han", /t$/i.ltx(v))}`); B(/(?<!\p{L})(la (?:deigen|brødet|bollene|gjærdeigen|det|den)) heve(?: seg)?(?!\p{L})/giu, "$1 xxsmebadjánit");
    B(/(?<!\p{L})(?:må|skal|bør) kvesses(?!\p{L})/giu, "xxsmeferte xxsmečohkkojuvvot"); B(/(?<!\p{L})høyere enn (?=(?:meg|deg|ham|henne|han|hun|oss|dere|dem|(?:broren|søsteren|faren|moren|mora|sønnen|dattera|mannen|kona|vennen|læreren|alle)(?!\p{L}))|\p{Lu}\p{Ll}+\s*[.!?]?$)/gu, "xxsmeguhkit enn ");
  } else {
    const F = "(?=\\s*(?:[.,!?]|$)| (?:yesterday|today|again|last|this|in|at|and|but|now|before)(?!\\p{L}))", R = (re, f) => B(new RegExp(`(?<!\\p{L})${re}`, "giu"), f);
    R("(wear|wears|wearing) (?:his |her |my |your |their )?glasses(?!\\p{L})", (m, v) => `${{ wear: "use", wears: "uses", wearing: "using" }[low(v)]} xxsmečalbmelásiid`);
    R(`(came|comes|come|finished|finishes|finish) second${F}`, (m, v) => `${{ finished: "came", finishes: "comes", finish: "come" }[low(v)] || v} xxsmenubbin`);
    B(/(?<=(?<!\p{L})(?:he|she|i|you|we|they))['’](s|m|re) (?=turning )/giu, (m, a) => ({ s: " is ", m: " am ", re: " are " })[low(a)]);
    R("(?:is|am|are) turning (?=(?:\\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\\p{L}+teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:-\\p{L}+)?(?:\\s*[.!?]|$| (?:today|tomorrow|soon|next|this|in|on)))", (m) => (/s /i.ltx(m) ? "turns " : "turn "));
    R("(we|they|you|i|he|she) had (?:an|a big|a huge|a bad) (?:argument|row|quarrel|fight)(?!\\p{L})", "$1 argued"); R(`(we|they) (?:have )?made up${F}`, (m, q) => `${q} xxsme${VP("soabadit", q, true)}`);
    R("free (?=(?:rooms?|seats?|places?|tables?|beds?|cabins?|spots?|chairs?)(?!\\p{L}))", (m) => "xxsmefriddja "); R("(?<=xxsmefriddja )seats?(?!\\p{L})", (m) => (/s$/i.ltx(m) ? "places" : "place")); R("fishing (?:licence|license|permit)(?!\\p{L})", "xxsmebivdolohpi"); R(`in the (?:freezing |bitter )?cold${F}`, "xxsmebuollašis");
    R("because of (?:the )?bad weather(?!\\p{L})", (m) => cap(m, "xxsmefuones xxsmedálkki xxsmedihte")); R("the second one(?= (?:is|was|has|will|can))", (m) => cap(m, "xxsmenubbi")); R("(want|wants|wanted|take|took|like|liked|buy|bought|prefer|chose|choose|see|saw) the second one(?!\\p{L})", "$1 xxsmenuppi");
    R("because of (?:the )?(?:heavy |bad |thick |strong )?(snow|rain|wind|storm|fog|ice|cold|weather)(?!\\p{L})", (m, w) => cap(m, `xxsme${{ snow: "muohttaga", rain: "arvvi", wind: "biekka", storm: "stoarpma", fog: "mierkká", ice: "jieŋa", cold: "buollaša", weather: "dálkki" }[low(w)]} xxsmedihte`));
    R("a bit dry(?!\\p{L})", "a bit xxsmegoikkis"); R("(read|reads|reading) the paper(?!\\p{L})", "$1 the newspaper"); if (!/,/.ltx(text)) R("needs? to be (?=\\p{L}+(?:ed|en)(?!\\p{L}))", "must be "); R("taller than (?=(?:me|you|him|her|us|them|my|your|his|her|our|their|\\p{L}+\\s*[.!?]?$))", "xxsmeguhkit than ");
    R("(sitting|sits|sat|standing|stands|stood|lying|lies|lay)((?: there| here)?(?: (?:on|in|at|by|under) (?:the|a|my|his|her|their) \\p{L}+)?) (reading|writing|watching|drinking|eating|waiting|crying|singing|sleeping|talking|smoking|knitting|sewing)(?!\\p{L})", (m, v, x, g) => { const past = /^(?:sat|stood|lay)$/i.ltx(v) || /(?<!\p{L})(?:was|were) (?:sitting|standing|lying)/iu.ltx(text), q = (/(?<!\p{L})(i|you|he|she|we|they)(?!\p{L})/iu.lex(text) || [])[1] || "he", V = { reading: "lohkat", writing: "čállit", watching: "geahččat", drinking: "juhkat", eating: "borrat", waiting: "vuordit", crying: "čierrut", singing: "lávlut", sleeping: "oađđit", talking: "hupmat", smoking: "borgguhit", knitting: "gođđit", sewing: "goarrut" }[low(g)]; return `${v}${x} and xxsme${VP(V, q, past)}`; });
    R("how (is|are) ((?:your|his|her|their|my|the|this|that) (?:\\p{L}+ )?(?:name|surname|word|address)) (?:spelled|spelt|written)(?!\\p{L})", "how xxsmečállojuvvo $2"); R("(?<!(?:help|helps|helped|let|make|made|saw|watched) )(her) dress(?=\\s*(?:[.,!?]|$)| (?:in|at|on|for|yesterday|today|is|was|has|from|with|and)(?!\\p{L}))", "$1 xxnkjole");
    R("(speak|spoke|spoken|talk|talked|talking) (?:to|with) (?:anyone|anybody)(?!\\p{L})", "$1 xxsmegeainnage"); R("(they|we|he|she|i|you) (?:had|got) a baby (girl|boy)(?!\\p{L})", (m, q, w) => `xxsme${["Mus", "Dus", "Sus", "Mis", "Dis", "Sis"][K(q)]} xxsmeriegádii xxsme${/^g/i.ltx(w) ? "nieida" : "gánda"}`);
    R("two (decilitres|deciliters|litres|liters|kilos|grams) of", "two $1"); R("kept on a (?:leash|lead)(?!\\p{L})", "held xxsmebáttis"); R("on a leash(?!\\p{L})", "xxsmebáttis");
  }
  // Pahoinvointi (29.12.): moiddodit vain kolmannessa persoonassa, sairas olo on sydämen: mus moiddoda váibmu
  if (eng) B(/(?<!\p{L})(?:was|were) ironing(?!\p{L})/giu, "ironed"); if (eng) B(/(?: (?:am|is|are)|['’](?:m|s|re)) ironing(?!\p{L})/giu, (m) => (/(?:is|['’]s) /i.ltx(m) ? " irons" : " iron"));
  { const PO = ["mus", "dus", "sus", "mis", "dis", "sis"], Z = (m, q, v, past) => cap(m, `xxsme${PO[K(q)] || "sus"}`) + ` xxsme${past ? "moiddodii" : "moiddoda"} xxsmeváibmu`;
    if (eng) { B(/(?<!\p{L})(i|you|he|she|we|they)(?: (am|are|is|was|were|feel|feels|felt)|['’](?:m|re|s)(?: feeling)?)(?: feeling| very| so)? (?:nauseous|nauseated|queasy)(?!\p{L})/giu, (m, q, v) => Z(m, q, v, /^(?:was|were|felt)$/i.ltx(v || ""))); B(/(?<!\p{L})(i|you|we|they) (feel|felt) sick(?!\p{L}| (?:of|and|about))/giu, (m, q, v) => `${q} ${/^felt$/i.ltx(v) ? (/^i$/i.ltx(q) ? "was" : "were") : /^i$/i.ltx(q) ? "am" : "are"} sick`); }
    else { B(/^(\s*)er (jeg|du|han|hun|vi|dere|de) (?:veldig )?kvalme?(?!\p{L})/iu, (m, a, q) => `${a}xxsmeMoiddodago xxsme${PO[K(q)] || "sus"} xxsmeváibmu`); B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (er|var|føler meg|føler seg) (?:veldig |litt |så )?kvalme?(?!\p{L})/giu, (m, q, v) => Z(m, q, v, /^var$/i.ltx(v))); } }
  // Kolmasneljättä sarja (29.12.): sunny, lumityöt, gå tomt, nå, smake, isoäidin luo
  if (eng) {
    B(/(?<!\p{L})(?:very )?sunny(?!\p{L})/giu, (m) => cap(m, "xxsmebeaivvádat"));
    B(/^(\s*)shovell?ing (?:the )?snow(?!\p{L})/iu, "$1xxsmeMuohttaga xxsmegoaivun");
    B(/(?<!\p{L})(i|you|he|she|we|they) (shovel|shovels|shovell?ed) (?:the |some )?snow(?!\p{L})/giu, (m, q, v) => `${q} xxsme${VP("goaivut", q, /ed$/i.ltx(v))} xxsmemuohttaga`); B(/(?<!\p{L})shovel (?:the |some )?snow(?!\p{L})/giu, "xxsmegoaivut xxsmemuohttaga");
    B(/(?<!\p{L})knee-deep(?!\p{L})/giu, "xxsmebuolvvaid xxsmerádjái");
    B(/(?<!\p{L})(i|you|he|she|we|they)(?: am| are| is|['’]m|['’]re|['’]s) going to (?:my |our |his |her )?(grandma|grandmother|granny|grandpa|grandfather)['’]s(?!\p{L})/giu, (m, q, g) => `${q} xxsme${VP("mannat", q, false)} xxsme${/pa$|father$/i.ltx(g) ? "ádjá" : "áhku"} xxsmelusa`);
    B(/(?<!\p{L})(i|you|he|she|we|they) (went|go|goes) to (?:my |our |his |her )?(grandma|grandmother|granny|grandpa|grandfather)['’]s(?!\p{L})/giu, (m, q, v, g) => `${q} xxsme${VP("mannat", q, /^went$/i.ltx(v))} xxsme${/pa$|father$/i.ltx(g) ? "ádjá" : "áhku"} xxsmelusa`);
    B(/(?<!\p{L})(walk|walks|walked|walking) (?=(?:the|my|our|his|her|a) dogs?(?!\p{L}))/giu, "$1 with ");
    B(/(?<!\p{L})some medicine(?!\p{L})/giu, "medicine"); B(/(?<!\p{L})(took|takes|take) out (?:the )?(rubbish|trash|garbage|bins?)(?!\p{L})/giu, "$1 out the rubbish xxsmeolggos");
  } else {
    B(/^(\s*)snømåking(?:a|en)?(?!\p{L})/iu, "$1xxsmeMuohttaga xxsmegoaivun"); B(/(?<!\p{L})(gikk|går) tom(?:t|me)?(?=\s*(?:[.!]|$))/giu, (m, v) => (/^gikk/i.ltx(v) ? "xxsmenogai" : "xxsmenohká"));
    B(/(?<!\p{L})(han|hun|jeg|du|vi|dere|de) (grer|gredde) (?:seg|meg|deg|oss)(?!\p{L})/giu, (m, q, v) => `${q} xxsme${VP("čohkut", q, /dde$/i.ltx(v))} xxsmevuovttaid`);
    B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (smakte|smaker) (?=(?:bare |ikke )?litt(?!\p{L}))/giu, (m, q, v) => `${q} xxsme${VP("máistit", q, /te$/i.ltx(v))} `);
    B(/(?<!\p{L})(når|nådde) (?:meg |oss |ham |henne )?til (knærne|knea|livet|halsen)(?!\p{L})/giu, (m, v, w) => `xxsme${VP("olahit", "he", /^nådde/i.ltx(v))} xxsme${{ "knærne": "buolvvaid", knea: "buolvvaid", livet: "gasku", halsen: "čoddaga" }[low(w)]} xxsmerádjái`);
    B(/^(\s*(?:toget|bussen|flyet|båten|ferga|fergen|vi|jeg|de|han|hun)) (når|nådde) (?=\p{Lu}\p{L}+)/u, (m, a, v) => `${a} ${/^når/i.ltx(v) ? "kommer" : "kom"} til `);
    B(/(?<!\p{L})like i nærheten(?!\p{L})/giu, "xxsmehui xxsmelahka"); B(/(?<=(?<!\p{L})bål(?:et)? )på strand(?:a|en)(?!\p{L})/giu, "xxsmegáttis");
    B(/(?<=(?<!\p{L})(?:falt|faller) )(?:på|av) sykkel(?:en)?(?!\p{L})/giu, "xxsmesihkkeliin"); B(/(?<!\p{L})(sov|lo|kom|gikk) alle(?=\s*(?:[.!]|$))/giu, "alle $1");
    B(/(?<!\p{L})(?<!(?:ha|få|kjøpe|finne|trenger|vil) )en (mindre|større)(?=\s*(?:[.!?]|$))/giu, (m, w) => (/^m/i.ltx(w) ? "xxsmeunnit" : "xxsmestuorit"));
    B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (går|gikk) tur(?=(?: \p{L}+)? med(?!\p{L}))/giu, (m, q, v) => `${q} xxsme${VP("vázzit", q, /^gikk/i.ltx(v))}`);
    B(/(?<!\p{L})(?:det er|blir det) (?:sol|solskinn|solrikt)(?!\p{L})/giu, (m) => m.lrp(/\p{L}+$/u, "xxsmebeaivvádat"));
  }
  // Yhdesneljättä sarja (29.12.): kiinteät sanonnat, mikä on saameksi, toisella puolella, vierailu, laskeutua
  text = nbPhrase(text, !!eng);
  if (eng) { B(/^(\s*)at what time (?=(?:do|does|did|is|are|was|were|will|can|should)(?!\p{L}))/iu, "$1when ");
    B(/(?<!\p{L})(accus(?:es|ed|e)) (me|you|him|us|them|her)(?= (?:of|for)(?!\p{L}))/giu, (m, v, o) => `${v} xxsme${{ me: "mu", you: "du", him: "su", her: "su", us: "min", them: "sin" }[low(o)]}`); }
  { const A = { lying: "gielisteamis", "telling a lie": "gielisteamis", "telling lies": "gielisteamis", stealing: "suoládeamis", cheating: "beahttimis", killing: "goddimis", "å lyve": "gielisteamis", "å ha løyet": "gielisteamis", "å stjele": "suoládeamis", "å ha stjålet": "suoládeamis", "å jukse": "beahttimis", juks: "beahttimis" };
    B(/(?<=(?<!\p{L})(?:accus(?:e|es|ed|ing)|beskyld(?:er|te|t|e)|anklag(?:er|et|de|e))(?!\p{L})[^.!?,]*? )(?:of|for) (lying|telling a lie|telling lies|stealing|cheating|killing|å lyve|å ha løyet|å stjele|å ha stjålet|å jukse|juks)(?=\s*(?:[.!?,]|$))/giu, (m, w) => `xxsme${A[low(w)]}`); }
  if (eng) {
    B(/^(\s*)what (?:is|['’]s) (this|that|it) (?:called )?in (?=(?:north(?:ern)? )?(?:s[áa]mi|english|norwegian|finnish|swedish)(?!\p{L}))/iu, (m, a, w) => `${a}xxsmeMii xxsme${/this/i.ltx(w) ? "dát" : "dat"} xxsmelea in `);
    B(/(?<!\p{L})(is|are|am) looking after (?=\p{L})/giu, (m, v) => (/^is$/i.ltx(v) ? "looks after " : "look after "));
    B(/(?<!\p{L})(look(?:s|ed|ing)? after) (me|you|him|us|them|her(?=\s*(?:[.!?,]|$|(?:when|while|during|if|and|in|at|today|yesterday|for|well|now)(?!\p{L}))))(?!\p{L})(?! all)/giu, (m, v, o) => `${v} xxsme${{ me: "mu", you: "du", him: "su", her: "su", us: "min", them: "sin" }[low(o)]}`);
    B(/(?<!\p{L})(?:a |one )loaf of bread/giu, "a bread"); B(/(?<!\p{L})loaves of bread/giu, "breads"); B(/(?<!\p{L})on the peg(?!\p{L})/giu, "on the hook");
    B(/(?<!\p{L})(?:plane|aeroplane|airplane|helicopter) (is|are) landing(?!\p{L})/giu, (m) => m.lrp(/(is|are) landing/i, (x, v) => `xxsme${VP("njiedjat", /^is$/i.ltx(v) ? "he" : "they", false)}`));
    B(/(?<!\p{L})invited (me|us|you|him|her|them) (?:over|round|for a visit)(?!\p{L})/giu, "invited $1 xxsmeguossái");
    B(/(?<!\p{L})on the other side of (?=(?:the|a|this|that|our|my) \p{L}+)/giu, "behind ");
    B(/(?<!\p{L})(am|is|are|was|were|be) well again(?!\p{L})/giu, "$1 healthy again");
    B(/(?<!\p{L})this in a (bigger|larger|smaller) size(?!\p{L})/giu, (m, w) => `this xxsme${/^s/i.ltx(w) ? "unnibun" : "stuoribun"}`);
  } else {
    B(/^(\s*)hva heter (dette|det|den|denne) på (?=\p{L}+)/iu, (m, a, w) => `${a}xxsmeMii xxsme${/^de(?:tte|nne)$/i.ltx(w) ? "dát" : "dat"} xxsmelea på `);
    B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (bader|badet|badar) (?:i )?badstu(?!\p{L})/giu, (m, q, v) => `${q} xxsme${VP("sávdnut", q, /t$/i.ltx(v))}`); B(/(?<!\p{L})bade (?:i )?badstu(?!\p{L})/giu, "xxsmesávdnut");
    B(/^(\s*)hvem (?=pass(?:er|et) (?:på )?(?:barna|barnet|ungene|hunden|hundene|katta|katten|babyen|huset|dyra|dyrene)(?!\p{L}))/iu, "$1xxsmeGii ");
    B(/(?<!\p{L})(inviter(?:te|t|er|e) (?:\p{L}+ )?\p{L}+) på (?:besøk|gjesting)(?!\p{L})/giu, "$1 xxsmeguossái");
    B(/(?<!\p{L})på (?:den )?andre sid(?:a|en) av (?=\p{L})/giu, "bak ");
    B(/^(\s*)jeg bare ser meg (?:rundt|omkring)/iu, "$1jeg bare ser"); B(/(?<=har dere )(denne|dette|disse) (større|mindre)(?=\s*\?)/iu, (m, a, w) => `${a} xxsme${/^m/i.ltx(w) ? "unnibun" : "stuoribun"}`);
    B(/^(\s*)hilsen fra /iu, "$1xxsmeDearvvuođat fra ");
  }
  // Aiheverbit (29.12.): lihoa, laihtua, sairastua, suostua, ohittaa, polttaa kätensä
  { const L = (off, all) => { const q = all.slice(0, off).trim().split(/\s+/).pop() || "he"; return /^(?:i|you|he|she|it|we|they|jeg|du|han|hun|vi|dere|de)$/i.ltx(q) ? q : /(?:ene|[^s]s)$/i.ltx(q) ? "they" : "he"; }, V = (lemma, q, past) => `xxsme${VP(lemma, q, past)}`, AUX = (off, all) => /(?<!\p{L})(?:to|must|will|can|could|should|would|not|å|må|vil|skal|kan|ikke|didn['’]t|don['’]t)\s*$/iu.ltx(all.slice(0, off));
    if (/(?<!\p{L})(?:overtook|overtakes?|overtaken|drove past|drives past|kjør(?:te|er|e) forbi)(?!\p{L})/iu.ltx(text)) B(/((?:overtook|overtakes?|drove past|drives past|kjør(?:te|er|e) forbi) (?:(?:the|a|an|my|your|his|her|our|en|et|den|det) )?(?:(?!i |på |in |on |at )\p{L}+ )??\p{L}+)(?=\s*[.!?]|\s*$| (?:i|på|in|on|at|yesterday|today|da|when|før|before)(?!\p{L}))/iu, "$1 xxsmemeattá");
    if (eng) B(/(?<!\p{L})(overtook|overtakes?|drove past|drives past) (me|us|you|him|her|them) xxsmemeattá/giu, (m, v, o) => `${v} xxsme${{ me: "mu", us: "min", you: "du", him: "su", her: "su", them: "sin" }[low(o)]} xxsmemeattá`);
    text = nbxRewrite(text, !!eng);
    if (eng) {
      const WQ = (qn, s) => s + (!qn ? "" : /lot/i.ltx(qn) ? " xxsmeollu" : /too/i.ltx(qn) ? " xxsmemenddo xxsmeollu" : " xxsmeveaháš");
      B(/(?<!\p{L})(have|has) (you|they|we|he|she|i) (gained|put on|lost) (a lot of |some |too much |a little )?weight(?!\p{L})/giu, (m, h, q, v, qn) => cap(m, WQ(qn, `${/^i$/i.ltx(q) ? "am" : /^has$/i.ltx(h) ? "is" : "are"} ${q} xxsme${/^lost$/i.ltx(v) ? "ruoidnan" : "buidon"}`)));
      B(/(?<!\p{L})(?:(has|have|['’]ve|['’]s) )?(gained|put on|gains|gain) (a lot of |some |too much |a little )?weight(?!\p{L})/giu, (m, h, v, qn, off, all) => WQ(qn, h ? `${/^['’]/.ltx(h) ? "" : ""}${/ve/i.ltx(h) && !/^i/i.ltx(L(off, all)) ? "are" : /^i$/i.ltx(L(off, all)) ? "am" : "is"} xxsmebuidon` : AUX(off, all) ? "xxsmebuoidut" : V("buoidut", L(off, all), /ed$|^put/i.ltx(v))));
      B(/(?<!\p{L})(?:(has|have) )?(lost|loses|lose) (a lot of |some |too much |a little )?weight(?!\p{L})/giu, (m, h, v, qn, off, all) => WQ(qn, h ? `${/^i$/i.ltx(L(off, all)) ? "am" : /^has$/i.ltx(h) ? "is" : "are"} xxsmeruoidnan` : AUX(off, all) ? "xxsmeruoidnat" : V("ruoidnat", L(off, all), /^lost$/i.ltx(v))));
      B(/(?<!\p{L})(?:fell|falls|got|gets) (?:seriously |suddenly )?(?:ill|sick)(?!\p{L})(?! of)/giu, (m, off, all) => V("buohccát", L(off, all), /^(?:fell|got)/i.ltx(m))); B(/(?<!\p{L})(?<!don['’]t )(?:fall|get) (?:ill|sick)(?!\p{L})(?! of)/giu, (m, off, all) => (AUX(off, all) ? "xxsmebuohccát" : V("buohccát", L(off, all), false)));
      B(/(?<!\p{L})(is|are|am|['’](?:s|re|m)) (losing|gaining) weight(?!\p{L})/giu, (m, b, v, off, all) => ` ${V(/^l/i.ltx(v) ? "ruoidnat" : "buoidut", L(off, all), false)}`.slice(/^[’']/.ltx(b) ? 0 : 1));
    } else {
      const LP = "(?: (?:litt|mye|noen kilo|noen kilo|for mye))?";
      B(new RegExp(`(?<!\\p{L})(?:(har) )?(la|legger|lagt|legge) på (?:seg|meg|deg|oss|dere)${LP}(?=\\s*[.!?,]|\\s*$| (?:i|om|etter|de|siste|mens|når|da|litt|mye)(?!\\p{L}))`, "giu"), (m, h, v, off, all) => (h ? "er xxsmebuidon" : /^legge$/i.ltx(v) ? "xxsmebuoidut" : V("buoidut", L(off, all), /^la$/i.ltx(v))));
      B(/(?<!\p{L})(gikk|går|gå) med på (?=(?:det|dette|forslaget|planen|avtalen|kravet|kravene)(?!\p{L}))/giu, (m, v, off, all) => `${/^gå$/i.ltx(v) ? "xxsmemieđihit" : V("mieđihit", L(off, all), /^gikk$/i.ltx(v))} til `);
      B(/(?<!\p{L})(brant|brenner|brent) (seg|meg|deg|oss) på (handa|hånda|hånden|fingeren|fingrene|tunga|foten)(?!\p{L})/giu, (m, v, s, n, off, all) => `${V("boaldit", L(off, all), !/^brenner$/i.ltx(v))} xxsme${{ seg: "iežas", meg: "iežan", deg: "iežat", oss: "iežamet" }[low(s)]} xxsme${{ handa: "gieđa", "hånda": "gieđa", "hånden": "gieđa", fingeren: "suorpma", fingrene: "suorpmaid", tunga: "njuokčama", foten: "juolggi" }[low(n)]}`);
      B(/(?<!\p{L})(svarte|svarer|svare) på (?=(?:meldinga|meldingen|e-posten|brevet)(?!\p{L}))/giu, "$1 til ");
    }
  }
  // Aihesanat (29.12.): englannin sana, jonka ensimmäinen merkitys oli väärä (brake = goahcat, a fine = sáhkkohit)
  if (eng) {
    B(/(?<!\p{L})((?:file folder|hearing aid|steering wheel|tape|speaker|patient|brake|clutch|screwdriver|wrench|spanner|jack|chisel|windscreen|windshield|gear|pump|folder|menu|browser|board)) ?['’]s (?=(?:not|broken|stuck|cracked|too|very|so|really|gone|here|there|(?:work|leak|mak|open|clos|com|runn|slipp|gett|wait|sleep|turn|mov|stay|feel|look|go|do)ing)(?!\p{L}))/giu, "$1 is ");  // The brake's not working (B170-390)
    B(ENX_RE, (m, d, a, w, off, all) => { const sg = low(w), pl = /s$/i.ltx(m) && !/s$/i.ltx(w); if (pl && /^(?:headphone|fine)$/.ltx(sg)) return m; if (!d && !a && !pl) return m; if (!d && /(?<!\p{L})(?:he|she|it|that|who|which|to|don['’]t|didn['’]t|will|can)\s*$/iu.ltx(all.slice(0, off)) && !a) return m; const nx = all.slice(off + m.length); if (sg === "nail" && /^(?:my|your|his|her|our|their)\s*$/i.ltx(d || "")) return m; if (sg === "patient" && !/^\s*(?:[.!?,]|$|(?:is|was|has|had|will|needs?|died|sleeps|slept|got|are|were|in|at|with|and|to|from|can|must|asked|says|said)(?!\p{L}))/iu.ltx(nx)) return m; if (sg === "nail" && (/^\s*hammer/iu.ltx(all) || /^\s*(?:polish|file)/iu.ltx(nx) || /(?<!\p{L})(?:finger|toe|cut|bite|bites|biting|paint|painted|long nails|broke my|hand)(?!\p{L})/iu.ltx(all)) || sg === "speaker" && (!d || pl && !/^(?:the|my|two|new)\s*$/i.ltx(d)) || sg === "speaker" && /(?<!\p{L})(?:said|says|spoke|talked|speech|native|audience|conference|meeting|seminar|next|good|thanked)(?!\p{L})/iu.ltx(all) || sg === "tape" && (/^\s*(?:measure|recorder|record)/iu.ltx(nx) || /(?<!\p{L})(?:listen|play|played|rewind|record|recorded|hand|music|cassette|video|return)\p{L}*(?!\p{L})/iu.ltx(all))) return m; if (/^(?:fine|board|stress|depression|menu|page|folder|interest)$/.ltx(sg)) { if (sg === "fine" && /^\s*for speeding/iu.ltx(all.slice(off + m.length)) || sg === "fine" && !(/^(?:a|the|my|his|her)\s*$/i.ltx(d || "") && !a && /^\s*(?:[.!?,]|$|for|of|is|was|from)/iu.ltx(all.slice(off + m.length)))) return m; if (sg === "board" && !/(?<!\p{L})(?:saw|nail|hammer|drill|wood|wooden|plank|cut|paint|planks?|build|carpenter|screw)\p{L}*(?!\p{L})/iu.ltx(all)) return m; if (sg === "board") return m.lrp(/board/iu, "plank"); } if (sg === "brake" && pl && /^(?:the|my)\s*$/i.ltx(d || "") && !a) return m; const def = /^the\s*$/i.ltx(d || ""), key = `xxnzq${sg.lrp(/ /g, "")}${pl ? (def ? "d" : "c") : def ? "b" : "a"}`; return `${d || ""}${a || ""}${key}`; });
    B(/(?<!\p{L})(the )(?=(?:\p{L}+ )?xxnzq\p{L}+[bd](?!\p{L}))/giu, (m, d, off, all) => (/^the xxnzq/iu.ltx(all.slice(off)) ? "" : m)); B(/^(\s*)xxnzq/u, "$1xxnzq");
    B(/(?<!\p{L})(driving licen[cs]e|driver['’]s licen[cs]e)(?!\p{L})/giu, (m, x, off, all) => (/(?<!\p{L})the $/iu.ltx(all.slice(0, off)) ? "xxnførerkortet" : "xxnførerkort"));
    B(/(?<!\p{L})(interest) (?=on|rates? )/giu, (m, w, off, all) => (/^interest on/iu.ltx(all.slice(off)) ? "xxnrente " : m)); B(/(?<!\p{L})(is|was|got|has got|['’]s) (?:badly )?inflamed(?!\p{L})/giu, "$1 xxsmevuolšan");
  } else {
    B(/(?<!\p{L})((?:en|ny|nye|min|din|sin|vår|denne|den|hans|hennes|god|gammel) )(lader|laderen|ladere)(?!\p{L})/giu, (m, d, w) => `${d}${/^laderen$/i.ltx(w) ? "generatoren" : /re$/i.ltx(w) ? "generatorer" : "generator"}`); B(/(?<!\p{L})((?:en|min|din|vår)(?: ny| gammel)?|ny|to|nye) skriver(e?)(?=\s*[.!?,]|\s*$| (?:til|som|er|på|i)(?!\p{L}))/giu, (m, d, e) => `${d} printer${e}`); B(/^(\s*)laderen(?!\p{L})/iu, "$1Generatoren"); B(/(?<!\p{L})(?:glemte|mistet|trenger|kjøpte|fant) (?:laderen|lader)(?!\p{L})/giu, (m) => m.lrp(/lader(en)?$/iu, "generator$1"));
  }
  // Kolmaskymmenes sarja (29.12.): vero, oksentaa, ääni, sähkö, lomake, resepti, kirjautua, mutteri, laukaus, finaali
  { const VPX = (lemma, q, past) => `xxsme${VP(lemma, q, past)}`, QP = (q) => (/^(?:i|you|he|she|it|we|they|jeg|du|han|hun|vi|dere|de|den|det)$/i.ltx(q) ? q : /(?:ene|men|[^s]s)$/i.ltx(q) ? "they" : "he"), last = (off, all) => QP(all.slice(0, off).trim().split(/\s+/).pop() || "he");
    const FAT = (q) => `xxsme${["fatnalahtten", "fatnalahttet", "fatnalahtii", "fatnalahtiimet", "fatnalahttiidet", "fatnalahtte"][Math.max(0, K(q) < 0 ? 2 : K(q))]}`;
    const SND = "(?:lyden|volumet|musikken|the sound|the volume|the music|the radio|radioen|the speaker|the speakers|høyttaleren)", SN = (o) => (/speaker|taler/i.ltx(o) ? "skájana" : /musi/i.ltx(o) ? "musihka" : /radio/i.ltx(o) ? "rádio" : "jiena"), DN = { __proto__: null, ned: "Vuolit", down: "Vuolit", opp: "Lokte", up: "Lokte", av: "Jáddat", off: "Jáddat" }, DI = { __proto__: null, ned: "vuolidit", down: "vuolidit", opp: "loktet", up: "loktet", av: "jáddadit", off: "jáddadit" };
    const TVX = "(?: (?:på|on|of) (?:tv-en|tven|the tv|fjernsynet|radioen|the radio))?", TV = (m) => (/(?:på|on|of) (?:the )?(?:tv|fjernsyn)/i.ltx(m) ? "TV" : /(?:på|on|of) (?:the )?radio/i.ltx(m) ? "RADIO" : "");
    B(new RegExp(`^(\\s*)(?:please )?(?:skru|turn) (?:(ned|opp|av|down|up|off) (${SND})|(${SND}) (ned|opp|av|down|up|off))(${TVX})(?!\\p{L})`, "iu"), (m, a, d, o, o2, d2, x) => `${a}xxsme${DN[low(d || d2)]} ${TV(x) === "TV" ? "xxsmeTV " : ""}xxsme${SN(o || o2)}`);
    B(new RegExp(`(?<!\\p{L})(?:skru|turn) (?:(ned|opp|av|down|up|off) (${SND})|(${SND}) (ned|opp|av|down|up|off))(${TVX})(?!\\p{L})`, "giu"), (m, d, o, o2, d2, x) => `xxsme${DI[low(d || d2)]} ${TV(x) === "TV" ? "xxsmeTV " : ""}xxsme${SN(o || o2)}`);
    B(new RegExp(`(?<!\\p{L})(skrudde|skrur|turned|turns) (ned|opp|av|down|up|off) (${SND})(?!\\p{L})`, "giu"), (m, v, d, o, off, all) => `${VPX(DI[low(d)], last(off, all), /^(?:skrudde|turned)$/i.ltx(v))} xxsme${SN(o)}`);
    if (eng) {
      const NOOB = "(?=\\s*[.!?,]|\\s*$| (?:last|this|yesterday|today|every|all|in|on|at|after|before|again|twice|three|and|because|when|during|from|so)(?!\\p{L}))";
      B(new RegExp(`(?<!\\p{L})(threw|throws|throw) up${NOOB}`, "giu"), (m, v, off, all) => (/(?<!\p{L})(?:to|must|will|can|might|may|could|would|did|didn['’]t|don['’]t|doesn['’]t|not|should)\s*$/iu.ltx(all.slice(0, off)) ? (/(?:did|didn['’]t|don['’]t|doesn['’]t|not)\s*$/iu.ltx(all.slice(0, off)) ? m : "xxsmevuovssadit") : VPX("vuovssadit", last(off, all), /^threw$/i.ltx(v))));
      B(new RegExp(`(?<!\\p{L})(?:am|is|are) throwing up${NOOB}`, "giu"), (m, off, all) => VPX("vuovssadit", last(off, all), false)); B(new RegExp(`(?<!\\p{L})(?:was|were) throwing up${NOOB}`, "giu"), (m, off, all) => VPX("vuovssadit", last(off, all), true));
      B(/(?<!\p{L})the (?:power|electricity) (went out|went off|goes out|is out|is off|was out|has gone out|was cut|is gone)(?!\p{L})/giu, (m, v) => `${cap(m, "xxsmeelrávdnji")} xxsme${/^(?:went|was cut)/i.ltx(v) ? "boatkanii" : /^goes/i.ltx(v) ? "boatkana" : /^was/i.ltx(v) ? "lei boatkanan" : "lea boatkanan"}`.lrp(/ boatkanan/, " xxsmeboatkanan"));
      B(/(?<!\p{L})(fill|fills|filled|filling) (?:in|out) (?=(?:the|this|that|a|an|your|my|all|these|both|xxn))/giu, "$1 "); if (/(?<!\p{L})(?:fill|fills|filled|filling|sign|signed|send|sent|submit|submitted|return|returned|complete|completed|attach|application|print|printed)(?!\p{L})/iu.ltx(text)) B(/(?<!\p{L})(the |this |that )?form(s?)(?!\p{L})(?! of)/giu, (m, d, s) => `${/^th(?:is|at)/i.ltx(d || "") ? d : ""}${cap(m, /^the/i.ltx(d || "") ? (s ? "xxnskjemaene" : "xxnskjemaet") : s ? "xxnskjemaer" : "xxnskjema")}`);
      B(/(?<!\p{L})(the )?prescription(s?)(?!\p{L})/giu, (m, d, s) => cap(m, d ? (s ? "xxnreseptene" : "xxnresepten") : s ? "xxnresepter" : "xxnresept"));
      B(/^(\s*)(?:please )?log (in|out|on|off)(?: again)?(?!\p{L})/iu, (m, a, d) => `${a}xxsmeLogge xxsme${/in|on/i.ltx(d) ? "sisa" : "olggos"}${/again/i.ltx(m) ? " xxsmeođđasit" : ""}`); B(/(?<!\p{L})(log|logs|logged|logging) (in|out|on|off)(?!\p{L})/giu, (m, v, d, off, all) => { const p = all.slice(0, off), D = ` xxsme${/in|on/i.ltx(d) ? "sisa" : "olggos"}`; return (/(?<!\p{L})(?:did|do|does)(?:n['’]t| not)\s*$/iu.ltx(p) ? (/did/i.ltx(p) ? "xxsmeloggen" : "xxsmelogge") : /^logg(?:ed)$/i.ltx(v) && /(?<!\p{L})(?:am|is|are|was|were|have|has|['’]ve|['’]m)(?: (?:not|already|still))?\s*$/iu.ltx(p) ? "xxsmeloggen" : /^log$/i.ltx(v) && /(?<!\p{L})(?:to|must|can|cannot|can['’]t|could|will|should|not)\s*$/iu.ltx(p) || /^logging$/i.ltx(v) ? "xxsmelogget" : VPX("logget", last(off, all), /ed$/i.ltx(v))) + D; });
      if (/(?<!\p{L})(?:tighten|loosen|loose|bolts?|wrench|spanner|screws?|wheel|unscrew|rusty|tight)\p{L}*(?!\p{L})/iu.ltx(text)) { B(/(?<!\p{L})the nut(s?)(?!\p{L})/giu, (m, s) => cap(m, s ? "xxnmutterne" : "xxnmutteren")); B(/(?<!\p{L})nut(s?)(?!\p{L})/giu, (m, s) => (s ? "xxnmuttere" : "xxnmutter")); }
      B(/^(\s*)(?:tighten|fasten) (?=(?:the|this|all|every) (?:\p{L}+ )?(?:nuts?|screws?|bolts?|straps?|rope|belt|xxn\p{L}+)|xxn(?:mutter|skru|bolt))/iu, "$1Tighten ");
      B(/(?<!\p{L})(hear|hears|heard) (?:a|the|one) (?:gun)?shot(?!\p{L})/giu, "$1 xxsmeskuohta"); B(/(?<!(?<!\p{L})(?:it|this|that|me|him|her|take|took|have) )(?<!\p{L})(?:(a|one|the|another) shot|(the |two |three |four |many |some |several |more )?shots)(?= (?:was|were|rang)|\s*[.!?]|\s*$| (?:in|from|at) the)(?!\p{L})/giu, (m, a, b) => (a ? `${/^another$/i.ltx(a) ? "another " : /^one$/i.ltx(a) ? "one " : ""}${cap(m, /^the$/i.ltx(a) ? "xxnskuddet" : "xxnskudd")}` : /^the/i.ltx(b || "") ? cap(m, "xxnskuddene") : `${b || ""}${/^\s*shots/i.ltx(m) ? cap(m, "xxsmeskuohtaid") : "shots"}`));
      B(/(?<!\p{L})(the|a) final(?=\s*[.!?,]|\s*$| (?:is|was|starts?|started|begins?|began|will|on|in|at|against|between|and|ends?|ended)(?!\p{L}))/giu, (m, a) => cap(m, /^the/i.ltx(a) ? "xxnfinalen" : "xxnfinale")); B(/(?<!\p{L})(reached|reach|reaches|made it to|got to|made) (?:the )?xxnfinalen(?!\p{L})/giu, (m, v, off, all) => (/^(?:made|reach)$/i.ltx(v) ? (/^made$/i.ltx(v) ? `${VPX("beassat", last(off, all), true)} xxsmefinálii` : m) : `${VPX("beassat", last(off, all), !/es$/i.ltx(v))} xxsmefinálii`));
      B(/(?<!\p{L})(tests?|samples?|pictures?|photos?|x-rays?|exams?) (is|are|was|were) taken(?!\p{L})/giu, (m, n, v) => `${n} xxsme${{ is: "váldojuvvo", are: "váldojuvvojit", was: "váldojuvvui", were: "váldojuvvojedje" }[low(v)]}`);
      B(/(?<!\p{L})(i|you|he|she|we|they) agree on (?=(?:the|this|that|it|most|many|everything)(?!\p{L}))/giu, (m, q) => `${q} ${/^i$/i.ltx(q) ? "am" : /^s?he$/i.ltx(q) ? "is" : "are"} xxsmeovtta xxsmeoaivilis in `);
      B(/(?<!\p{L})resign(ed|s)?(?!\p{L})(?= from| yesterday| today| last|\s*[.!?]|\s*$)/giu, (m, e, off, all) => (/(?<!\p{L})(?:to|must|will|should|can|may)\s*$/iu.ltx(all.slice(0, off)) ? "xxsmeluohpat" : e ? VPX("luohpat", last(off, all), e === "ed") : m)); B(/(?<!\p{L})(has|have) resigned(?!\p{L}| to)/giu, "is xxsmeluohpan");
      B(/(?<!\p{L})(boat|ship|canoe|boats|ships) (?:(has|have) )?(?:capsized|overturned|tipped over)(?!\p{L})/giu, (m, n, h) => `${n} ${h ? "is xxsmegopmánan" : VPX("gopmánit", /s$/i.ltx(n) ? "they" : "he", true)}`);
      B(/(?<!\p{L})(is|are|was|were|has been|have been) sold out(?!\p{L})/giu, (m, v) => `${/^(?:is|has)/i.ltx(v) ? "is" : /^(?:are|have)/i.ltx(v) ? "are" : v} xxsmevuvdojuvvon xxsmelohppii`); B(/(?<!\p{L})sold out(?=\s*[.!?]|\s*$| in)/giu, (m, off, all) => (/xxsme\s*$/.ltx(all.slice(0, off)) ? m : `xxsmevuvdojuvvo${/s\s*$/i.ltx(all.slice(0, off)) ? "je" : "i"} xxsmelohppii`).replace("vuvdojuvvoi", "vuvdojuvvui"));
      B(/(?<!\p{L})(gave|gives|give|pronounced|announced) (?:its|his|her|their|the|a) (?:judge?ment|verdict|ruling)(?!\p{L})/giu, (m, v, off, all) => `${VPX(/^gi|^ga/i.ltx(v) ? "addit" : "cealkit", last(off, all), !/^give/i.ltx(v))} xxsmeduomu`);
      { const P = { my: "", your: "", his: "", her: "", our: "", their: "", the: "" }; B(/(?<!\p{L})(buried|moved|returned|came back|went back|travelled|went|move|go) (?:back )?(?:in|to) (my|your|his|her|our|their) home village(?!\p{L})/giu, (m, v) => `${v} xxsmeruovttugillái`); B(/(?<!\p{L})(?:in|from) (my|your|his|her|our|their) home village(?!\p{L})/giu, "xxsmeruovttugilis"); B(/(?<!\p{L})(my|your|his|her|our|their) home village(?= (?:is|was|has))/giu, (m, p) => cap(m, `xxsme${{ my: "mu", your: "du", his: "su", her: "su", our: "min", their: "sin" }[low(p)]} xxsmeruovttugilli`)); }
      B(/(?<!\p{L})(must|has to|have to|had to|needs to|need to|should) be stitched(?: up)?(?!\p{L})/giu, "$1 xxsmegorrojuvvot"); B(/(?<!\p{L})(is|was|were|are) stitched(?: up)?(?!\p{L})/giu, (m, v) => `xxsme${{ is: "gorrojuvvo", are: "gorrojuvvojit", was: "gorrojuvvui", were: "gorrojuvvojedje" }[low(v)]}`);
      B(/^(\s*)sand (?:down )?the (\p{L}+)( smooth)?(?=\s*[.!]|\s*$)/iu, (m, a, n, s) => (/^surface$/i.ltx(n) ? `${a}xxsmeŠliipe xxsmebajildusa${s ? " xxsmelivttisin" : ""}` : m));
      B(/(?<!\p{L})compos(es|ed|e|ing)(?= (?:the |a |many |some |new |his |her )?(?:music|songs?|tunes?|melod\p{L}+|symphon\p{L}+))/giu, (m, e, off, all) => (e === "ing" ? "making" : e === "e" ? "make" : VPX("ráhkadit", last(off, all), e === "ed")));
      B(/(?<!\p{L})(pulled|strained|tore) (?:a|my|his|her|the) (?:\p{L}+ )?muscle(?!\p{L})/giu, (m, v, off, all) => `${FAT(last(off, all))} xxsmedeahki`);
      B(/^(\s*)(?:please )?change the (?:flat )?t[yi]re(?!\p{L})/iu, "$1xxsmeMolsso xxsmedeahka"); B(/^(\s*)(?:please )?change (?:your|the) clothes(?!\p{L})/iu, "$1xxsmeMolsso xxsmebiktasiid"); B(/(?<!\p{L})(must|have to|has to|should|to|can|will) change (?:my|your|his|her|our|their|the) clothes(?!\p{L})/giu, "$1 xxsmemolsut xxsmebiktasiid"); B(/(?<!\p{L})changed (?:my|your|his|her|our|their|the) clothes(?!\p{L})/giu, (m, off, all) => `${VPX("molsut", last(off, all), true)} xxsmebiktasiid`);
      B(/(?<!\p{L})into force(?!\p{L})/giu, "xxsmefápmui"); B(/(?<!\p{L})(the |an )?employment contract(?!\p{L})/giu, (m, d) => cap(m, /^the/i.ltx(d || "") ? "xxnarbeidskontrakten" : "xxnarbeidskontrakt"));
      B(/(?<!\p{L})(jealous|envious) of (?:his|her) (brother|sister|friend)(?!\p{L})/giu, (m, a, n) => `${a} xxsmeiežas xxsme${{ brother: "villjii", sister: "oabbái", friend: "ustibii" }[low(n)]}`);
      B(/(?<!\p{L})(has|have) got (worse|better|bigger|smaller|colder|warmer|stronger|weaker)(?!\p{L})/giu, (m, h, c) => `${h} become ${c}`);
      B(/^(\s*(?:copy|paste|write|put) .*)(?<!\p{L})here(?=\s*[.!]|\s*$)/iu, "$1xxsmedása"); B(/^(\s*drill .*)(?<!\p{L})in the (wall|ceiling|board|ice)(?!\p{L})/iu, (m, a, n) => `${a}xxsme${{ wall: "seaidnái", ceiling: "dáhkkái", board: "fielločii", ice: "jikŋii" }[low(n)]}`.replace("xxsmefielločii", "in the board"));
      B(/^(\s*)how does (that|this|it) affect (you|me|us|him|her|them)(?=\s*\?)/iu, (m, a, d, o) => `${a}xxsmeMo xxsme${/^this$/i.ltx(d) ? "dát" : "dat"} xxsmečuohcá xxsme${{ you: "dutnje", me: "munnje", us: "midjiide", him: "sutnje", her: "sutnje", them: "sidjiide" }[low(o)]}`);
      B(/(?<!\p{L})(affects|affected|affect) (?=(?:the|my|your|his|her|our|their|this|all|everyone|us|me|them|reindeer|people|nature|children|animals)(?!\p{L}))/giu, "$1 to ");
      B(/(?<!\p{L})(is|are|was|were) (cut down|felled|started|launched)(?!\p{L})/giu, (m, v, p) => `xxsme${{ is: "PASSo", are: "PASSojit", was: "PASSui", were: "PASSojedje" }[low(v)].replace("PASS", /^(?:cut|fell)/i.ltx(p) ? "čuhppojuvv" : "álggahuvv")}`);
      B(/(?<!\p{L})(search|look|looking|searching|searched|looked) for (more )?information(?!\p{L})/giu, (m, v, x) => `${v} for ${x ? "xxsmeeanet " : ""}xxsmedieđuid`);
      B(/(?<!\p{L})the storm (knocked|blew) down(?!\p{L})/giu, "the storm xxsmenjeiddii"); B(/(?<!\p{L})(broke|breaks|has broken|beat|set) (?:the|a|a new|a world|the world|his|her) (world |norwegian |finnish )?record(?!\p{L})/giu, (m, v, w, off, all) => `${/^has/i.ltx(v) ? "is xxsmebidjan" : VPX("bidjat", last(off, all), !/^breaks$/i.ltx(v))} xxsmeođđa xxsme${/world/i.ltx(m) ? "máilmmiolahusa" : "olahusa"}`);
      B(/(?<!\p{L})(is|was) (?:on sick leave|off sick)(?!\p{L})/giu, "$1 xxsmebuohcanluomus"); B(/(?<!\p{L})(got|was|were) promoted(?!\p{L})/giu, (m, v, off, all) => `${VPX("oažžut", last(off, all), true)} xxsmealideami`);
      B(/(?<!\p{L})(i|he|she) (was|were) frightened by the (noise|sound)(?!\p{L})/giu, (m, q) => `${q} ${VPX("suorganit", q, true)} xxsmejiena`); B(/(?<!\p{L})a missing (?=man|woman|boy|girl|child|person)/giu, "a xxsmejávkan "); B(/(?<!\p{L})in danger of disappearing(?!\p{L})/giu, "in danger xxsmejávkat");
    } else {
      B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de|\p{L}+(?:et|en|a|ene)) (kastet|kaster|kasta) opp(?=\s*[.!?,]|\s*$| (?:i|hele|på|etter|igjen|to|tre|flere|hver|da|fordi|og|maten)(?!\p{L}))/giu, (m, q, v) => `${q} ${VPX("vuovssadit", QP(q), !/er$/i.ltx(v))}`); B(/(?<!\p{L})(må|skal|vil|kan|å|måtte) kaste opp(?=\s*[.!?,]|\s*$| (?:i|hele|etter|igjen|snart|nå)(?!\p{L}))/giu, "$1 xxsmevuovssadit"); B(/(?<!\p{L})har kastet opp(?=\s*[.!?,]|\s*$| (?:i|hele|etter|igjen))/giu, "er xxsmevuovssadan");
      B(/(?<!\p{L})strømmen (gikk|går|er borte|er gått|var borte|ble borte|forsvant|har gått)(?=\s*[.!?,]|\s*$| (?:i|på|hele|da|igjen|ofte|mens|under|om)(?!\p{L}))/giu, (m, v) => `${cap(m, "xxsmeelrávdnji")} ${/^(?:er|har)/i.ltx(v) ? "xxsmelea xxsmeboatkanan" : /^var/i.ltx(v) ? "xxsmelei xxsmeboatkanan" : /^går/i.ltx(v) ? "xxsmeboatkana" : "xxsmeboatkanii"}`);
      B(/^(\s*)rør (?:om )?(?:i )?(?=(?:malinga|malingen|deigen|røra|blandingen|blandinga|sausen|grøten)(?!\p{L}))/iu, "$1Rør i ");
      B(/^(\s*)logg (inn|ut|på|av)(?: igjen)?(?!\p{L})/iu, (m, a, d) => `${a}xxsmeLogge xxsme${/^(?:inn|på)$/i.ltx(d) ? "sisa" : "olggos"}${/igjen/i.ltx(m) ? " xxsmeođđasit" : ""}`); B(/(?<!\p{L})(?:(har|er) )?(logge|logger|logget|logga) (?:(?:meg|deg|seg|oss|dere) )?(inn|ut|på)(?!\p{L})/giu, (m, h, v, d, off, all) => `${h ? "er xxsmeloggen" : /^logge$/i.ltx(v) ? "xxsmelogget" : VPX("logget", last(off, all), !/er$/i.ltx(v))} xxsme${/^ut$/i.ltx(d) ? "olggos" : "sisa"}`);
      B(/(?<!\p{L})(båten|skipet|kanoen|båtene) (?:(har) )?(?:kantret|kantra|veltet)(?!\p{L})/giu, (m, n, h) => `${n} ${h ? "er xxsmegopmánan" : VPX("gopmánit", QP(n), true)}`); B(/(?<!\p{L})(er|ble|var|blir) (?:helt )?utsolgte?(?!\p{L})/giu, (m, v, off, all) => (/^(?:er|var)$/i.ltx(v) ? `${v} xxsmevuvdojuvvon xxsmelohppii` : `xxsmevuvdojuvv${last(off, all) === "they" ? (/^ble$/i.ltx(v) ? "oje" : "ojit") : /^ble$/i.ltx(v) ? "ui" : "o"} xxsmelohppii`));
      B(/(?<!\p{L})(er|var|ble|blir) sykmeldt(?!\p{L})/giu, (m, v) => `${/^ble$/i.ltx(v) ? "var" : /^blir$/i.ltx(v) ? "er" : v} xxsmebuohcanluomus`); B(/(?<!\p{L})(ble|blir|er blitt|har blitt) forfremmet(?!\p{L})/giu, (m, v, off, all) => `${/ blitt/i.ltx(v) ? "har fått" : VPX("oažžut", last(off, all), /^ble$/i.ltx(v))} xxsmealideami`);
      B(/(?<!\p{L})(vitnet|vitner) i retten(?!\p{L})/giu, "$1 for xxsmedikkis"); B(/(?<!\p{L})(vitnet|vitner)(?= (?:i|for|mot|om)(?!\p{L})|\s*[.!?]|\s*$)/giu, (m, v, off, all) => VPX("duođaštit", last(off, all), /et$/i.ltx(v))); B(/ for xxsmedikkis/gu, " xxsmedikkis"); B(/(?<!\p{L})(skal|må|vil|kan|å) vitne i retten(?!\p{L})/giu, "$1 xxsmeduođaštit xxsmedikkis");
      B(/(?<!\p{L})mistenkt for (tyveri|drap|mord|underslag)(?!\p{L})/giu, (m, n) => `xxsmegáddojuvvon ${/^tyveri$/i.ltx(n) ? "xxsmesuolavuođas" : /^(?:drap|mord)$/i.ltx(n) ? "xxsmegoddimis" : "for " + n}`); B(/(?<!\p{L})(en|et|den|det|ei) savn(?:et|ede) (?=(?:mannen|mann|kvinnen|kvinne|kvinna|gutten|gutt|jente|jenta|barnet|barn|personen|person)(?!\p{L}))/giu, (m, a) => (/^de/i.ltx(a) ? cap(m, "xxsmejávkan ") : `${a} xxsmejávkan `));
      B(/(?<!\p{L})(stormen|vinden) (?:veltet|velta) (?=\p{L})/giu, "$1 xxsmenjeiddii "); B(/(?<=xxsmenjeiddii )teltet(?!\p{L})/giu, "xxsmelávu"); B(/(?<!\p{L})(fant (?:\p{L}+ ){1,3})på nettet(?!\p{L})/giu, "$1xxsmeneahtas"); B(/(?<!\p{L})(må|skal) på (?:eu-kontroll|kontroll)(?!\p{L})/giu, (m, v) => (/^må$/i.ltx(v) ? "xxsmedárbbaša xxsmegeahču" : m)); B(/^(\s*)bor (?=(?:(?:et|ett|to|tre|fire|noen) )(?:\p{L}+ )?hull(?!\p{L}))/iu, "$1xxsmeBoga "); B(/(?<=^\s*xxsmeBoga .*)i veggen/iu, "xxsmeseaidnái"); B(/(?<=^\s*xxsmeBoga )e(?:t|tt) hull(?!\p{L})/iu, "xxsmeráiggi");
      B(/(?<!\p{L})(slo|satte|slår|setter|har slått|har satt) (?:den |en |ny |sin )?(?:ny |gamle )?(verdens|norges|norsk )?(?:rekorden|rekord)(?!\p{L})/giu, (m, v, w, off, all) => `${/^har/i.ltx(v) ? "har xxsmebidjan" : VPX("bidjat", last(off, all), /^(?:slo|satte)$/i.ltx(v))} xxsmeođđa xxsme${/verdens/i.ltx(m) ? "máilmmiolahusa" : "olahusa"}`); B(/(?<!\p{L})blåste av (?=kampen|spillet|matchen)/giu, "stoppet "); if (/^\s*dommeren(?!\p{L})/iu.ltx(text)) B(/(?<!\p{L})stoppet (?:kampen|matchen)(?!\p{L})/giu, "stoppet spillet");
      B(/(?<!\p{L})prisene (raser|raste|har rast)(?! (?:opp|i været|til værs))(?!\p{L})/giu, (m, v) => `${cap(m, "xxsmehattit")} xxsme${/^raser$/i.ltx(v) ? "gahččet" : /^raste$/i.ltx(v) ? "gahčče" : "leat xxsmegahččan"}`);
      B(/(?<!\p{L})(strakk|strakte|forstrakk) (?:en|ei|musk) ?(?:muskelen|muskel)?(?!\p{L})/giu, (m, v, off, all) => (/muskel/i.ltx(m) ? `${FAT(last(off, all))} xxsmedeahki` : m)); B(/(?<!\p{L})(sjalu|misunnelig) på (broren|søsteren|vennen) sin(?!\p{L})/giu, (m, a, n) => `${a} xxsmeiežas xxsme${{ broren: "villjii", "søsteren": "oabbái", vennen: "ustibii" }[low(n)]}`);
      B(/(?<!\p{L})skuffet over (?=(?:resultatet|resultatene|avgjørelsen|svaret|oss|deg|meg)(?!\p{L}))/giu, "skuffet til "); B(/^(\s*)puss (?:over)?flat[ae]n?( glatt)?(?=\s*[.!]|\s*$)/iu, (m, a, s) => `${a}xxsmeŠliipe xxsmebajildusa${s ? " xxsmelivttisin" : ""}`); B(/^(\s*)puss overflat[ae]n?( glatt)?(?=\s*[.!]|\s*$)/iu, (m, a, s) => `${a}xxsmeŠliipe xxsmebajildusa${s ? " xxsmelivttisin" : ""}`);
      B(/(?<!\p{L})i fare for å forsvinne(?!\p{L})/giu, "i fare xxsmejávkat"); B(/(?<!\p{L})ble brutt(?=\s*[.!?]|\s*$)/giu, (m, off, all) => (/forbindelsen\s*$/i.ltx(all.slice(0, off)) ? "xxsmeboatkanii" : m));
    }
    B(/(?<!\p{L})(brøt seg inn|bryter seg inn|broke|breaks|has broken|har brutt seg inn) (?:i|into) (?=(?:the|a|my|our|his|her|en|ei|et|huset|bilen|butikken|hytta|hytten|leiligheten|skolen|huset)(?!\p{L}))/giu, (m, v, off, all) => `${/^ha[sr]/i.ltx(v) ? "er xxsmegaikon" : VPX("gaikut", /(?:ar|er|ere|or)s\s*$|(?:ver|ene)\s*$/iu.ltx(all.slice(0, off)) ? "they" : last(off, all), !/^(?:bryter|breaks)$/i.ltx(v.split(" ")[0]))} xxsmesisa ${eng ? "to" : "til"} `);
  }
  // Yhdeksäskolmatta sarja (28.12.): de + adjektiivi, hva koster X, how much is X, delayed until ten
  if (eng) {
    B(/^(\s*)how much (is|are|was|were) (it|this|that|these|those|(?:the|a|an|one|this|that|these|those|your|my) [^?.!]+?)(?=\s*\?|\s*$)/iu, (m, a, v, n) => (/(?<!\p{L})(?:left|missing|enough|worth|plus|minus|times|too|to|of|due|owed|needed|gone|known|true|fare|price|rent|cost|bill|fee|salary|discount)(?!\p{L})/iu.ltx(n) || (/^(?:these|those)$/i.ltx(n) && !/^w/i.ltx(v)) ? m : `${a}${/^how/.ltx(m.trim()) ? "how" : "How"} much ${{ is: "does", are: "do", was: "did", were: "did" }[low(v)]} ${n} cost`));
    B(/(?<!\p{L})(is|are|was|were|has been) delayed (?:until|till) (one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)(?: o['’]clock)?(?=\s*[.!?,]|\s*$| (?:today|tomorrow|tonight))/giu, (m, v, n) => `${/^(?:is|has)/i.ltx(v) ? "is xxsmemaŋŋonan" : /^are$/i.ltx(v) ? "are xxsmemaŋŋonan" : `xxsme${VP("maŋŋonit", /^were/i.ltx(v) ? "they" : "he", true)}`} xxsmediibmu xxsme${{ one: "ovtta", two: "guovtti", three: "golmma", four: "njealji", five: "viđa", six: "guđa", seven: "čieža", eight: "gávcci", nine: "ovcci", ten: "logi", eleven: "oktanuppelogi", twelve: "guoktenuppelogi" }[low(n)]} xxsmerádjái`);
    B(/^(\s*)(?:were|are) you (?:hurt|offended) by (my|his|her|our|their) (?:words|remarks|comments)(?=\s*\?)/iu, (m, a, p) => `${a}xxsmeLoavkašuhtte${/^\s*were/i.ltx(m) ? "" : "t"}go xxsme${{ my: "mu", his: "su", her: "su", our: "min", their: "sin" }[low(p)]} xxsmesánit xxsmedu`);
    B(/(?<!\p{L})keep(s?) breaking(?!\p{L})/giu, "always break$1");
  } else {
    B(/^(\s*)hva (koster|kostet) (?!(?:den|det|dette|disse|de|dere|du)\s*\??\s*$|det å |disse |de )(?=\p{L})/iu, "$1Hvor mye $2 "); B(/^(\s*hvor mye (?:koster|kostet)) den (?=\p{L}+e \p{L})/iu, "$1 denne "); B(/^(\s*hvor mye (?:koster|kostet)) denne(?=\s*\??\s*$)/iu, "$1 xxsmedát");
    if (!/^\s*de(?: \p{L}+){2,3}[.!]?\s*$/iu.ltx(text) || /^\s*de(?: \p{L}+){2} \p{L}*(?:er|r)[.!]?\s*$/iu.ltx(text)) B(/(?<!(?<!\p{L})(?:av|blant) )(?<!(?<!\p{L})(?:skal|kan|bør|må|vil|får|tør|skulle|kunne|burde|måtte|ville|fikk|torde)(?: ikke)? (?=de (?:åpne|tørre|modne) ))(?<!\p{L})de ((?:(?:nye|gamle|små|store|\p{L}+e) )+)(?=(?:\p{L}+ne|klærne|barna|\p{L}{3,}a)(?!\p{L}))/giu, (m, a) => (a.trim().split(/\s+/).every((w) => /^(?:nye|gamle|små|store|røde|blå|grønne|gule|hvite|svarte|brune|grå|våte|tørre|skitne|rene|varme|kalde|billige|billigste|dyre|gode|beste|dårlige|fine|pene|vakre|unge|eldste|yngste|lange|korte|høye|lave|tunge|lette|første|siste|andre|to|tre|fire|fem|seks|sju|syke|friske|døde|ville|tamme|snille|slemme|modne|ferske|frosne|tykke|tynne|brede|smale|sterke|svake|raske|harde|myke|tomme|fulle|åpne|lukkede|ødelagte|viktige|vanskelige|samiske|norske|finske|svenske|lille|minste|største|hele|ekte|rare|hyggelige|flinke|glade|triste|sinte|nærmeste|neste|forrige|vanlige|spesielle|gravide)$/i.ltx(w)) && !/^(?:to|tre|fire|fem|seks|sju|andre|første|siste) $/i.ltx(a) ? cap(m, a) : m));
  }
  // Kahdeksaskolmatta sarja (28.12.): ensimmäistä kertaa, anteeksi, esiintyä, irtisanoa, vaihtaa rengas, sammuttaa tuli, irrota, romahtaa
  { const VPX = (lemma, q, past) => `xxsme${VP(lemma, q, past)}`, QP = (q) => (/^(?:i|you|he|she|it|we|they|jeg|du|han|hun|vi|dere|de|den|det)$/i.ltx(q) ? q : /(?:ene|men|[^s]s)$/i.ltx(q) ? "they" : "he");
    // loavkašuvvat taipuu vain 3. persoonassa: minä/sinä/me = X loavkašuhttit mu
    const OB = { __proto__: null, i: "mu", you: "du", we: "min", jeg: "mu", du: "du", vi: "min", dere: "din" }, LV = (q, past) => VPX("loavkašuvvat", q, past);
    const NP = "(?:(?:the|a|an|my|our|your|his|her|their|this|that) (?:\\p{L}+ )?)?\\p{L}+";
    B(/(?<!\p{L})(?:for the|for) (?:very )?(?:first time|første gang)(?!\p{L}| (?:i |in ))/giu, (m) => cap(m, "xxsmevuosttaš xxsmegeardde")); B(/(?<!\p{L})for the first time (?=in )/giu, "xxsmevuosttaš xxsmegeardde "); B(/(?<!\p{L})for første gang (?=i )/giu, "xxsmevuosttaš xxsmegeardde ");
    { const INK = { __proto__: null, ink: "bleahkka", blekk: "bleahkka", toner: "bleahkka", paper: "báber", papir: "báber", petrol: "bensiidna", gas: "bensiidna", fuel: "bensiidna", bensin: "bensiidna" }, IN = { __proto__: null, printer: "Čálánis", skriveren: "Čálánis", printeren: "Čálánis", car: "Biillas", bilen: "Biillas", boat: "Fatnasis", "båten": "Fatnasis", snowmobile: "Skohteris", skuteren: "Skohteris", "scooteren": "Skohteris" };
      B(/^(\s*)(?:(?:the|my|our) (printer|car|boat|snowmobile)|(skriveren|printeren|bilen|båten|skuteren|scooteren)) (is|was|er|var|has run|ran) (?:out of|tom for) (ink|toner|paper|petrol|gas|fuel|blekk|papir|bensin)(?!\p{L})/iu, (m, a, n1, n2, v, k) => `${a}xxsme${IN[low(n1 || n2)]} xxsme${/^(?:was|var)$/i.ltx(v) ? "lei" : /^ran$/i.ltx(v) ? "nogai" : "lea"} xxsme${INK[low(k)]}${/^ran$/i.ltx(v) ? "" : " xxsmenohkan"}`); }
    if (eng) {
      B(/(?<!\p{L})(change|changes|changed|changing) (?=(?:(?:the|my|your|his|her|our|a) )?(?:tyres?|tires?|batter(?:y|ies)|wheels?|light ?bulbs?|bulbs?)(?!\p{L}))/giu, (m, v, off, all) => (/^\s*$/.ltx(all.slice(0, off)) ? "Buy " : m)); if (/(?<!\p{L})(?:buy|chang\p{L}*) (?:(?:the|my|your|his|her|our|a) )?t[yi]res?(?!\p{L})/iu.ltx(text)) B(/(?<!\p{L})(the )?t[yi]re(s?)(?!\p{L})/giu, (m, d, s) => (s ? "xxndekkene" : "xxndekket"));
      B(new RegExp(`(?<!\\p{L})(to|must|can|could|should|will|would|did not|didn['’]t) put out (?:the|a) (fires?|flames?|blaze|candle)(?!\\p{L})`, "giu"), (m, a, o) => `${a} xxsme${/^(?:did)/i.ltx(a) ? "čáskadan" : "čáskadit"} xxsme${/candle/i.ltx(o) ? "gintala" : "dola"}`);
      B(/^(\s*(?:please )?)put out (?:the|that|your) (fire|candle)(?!\p{L})/iu, (m, a, o) => `${a.lrp(/please /i, "")}xxsmeČáskat xxsme${/candle/i.ltx(o) ? "gintala" : "dola"}`);
      B(new RegExp(`(?<!\\p{L})(${NP}) (?:have |has )?put(s)? out (?:the|a) (fires?|flames?|blaze|candle)(?!\\p{L})`, "giu"), (m, q, s, o) => `${q} ${VPX("čáskadit", QP(q.split(" ").pop()), !s)} xxsme${/candle/i.ltx(o) ? "gintala" : "dola"}`);
      if (/(?<!\p{L})(?:take|took|taking|takes|swallow\p{L}*|a day|pills?|daily|medicine|dose|chew)(?!\p{L})/iu.ltx(text)) B(/(?<!\p{L})tablet(s?)(?!\p{L})/giu, (m, s) => (s ? "xxntabletter" : "xxntablett"));
      if (!/(?<!\p{L})(?:cows?|cattle|bull|barn|milk|farm|leg|legs|muscle|my|moose|elk|whale)(?!\p{L})/iu.ltx(text)) { B(/(?<!\p{L})(the |our |their )calves(?!\p{L}|['’])/giu, (m) => cap(m, "xxnkalvene")); B(/(?<!\p{L})calves(?!\p{L}|['’])/giu, (m) => cap(m, "xxnkalver")); B(/(?<!\p{L})the calf(?!\p{L}|['’])/giu, (m) => cap(m, "xxnkalven")); B(/(?<!\p{L})calf(?!\p{L}|['’])/giu, "xxnkalv"); }
      B(/(?<!\p{L})(i|you|he|she|we|they|the (?:\p{L}+ )?\p{L}+|\p{Lu}\p{L}+) (performed|performs|perform|is performing|are performing|will perform)(?=\s*[.!?]|\s*$| (?:at|in|on|for|with|tonight|today|tomorrow|yesterday|last|well|together|every|live|there|here)(?!\p{L}))/giu, (m, q, v) => (/^will/i.ltx(v) ? `${q} ${VP("áigut", QP(q.split(" ").pop()), false).lrp(/^/, "xxsme")} xxsmeloaiddastit` : `${q} ${VPX("loaiddastit", QP(q.split(" ").pop()), /ed$/i.ltx(v))}`)); B(/(?<!\p{L})(to|must|can|should) perform(?=\s*[.!?]|\s*$| (?:at|in|on|for|with|tonight)(?!\p{L}))/giu, "$1 xxsmeloaiddastit");
      B(/(?<!\p{L})(i|you|he|she|they|we) (was|were|got) laid off(?!\p{L})/giu, (m, q) => `${q} xxsme${{ i: "celkojuvvojin", you: "celkojuvvojit", he: "celkojuvvui", she: "celkojuvvui", we: "celkojuvvuimet", they: "celkojuvvojedje" }[low(q)]} xxsmeeret xxsmebarggus`); B(/(?<!\p{L})(laid|lay|lays) off (?=(?:the|my|your|his|our|their|all|many|some|half|two|three|four|five|six|seven|eight|nine|ten|\d+|me|him|her|us|them|workers|employees|people|several)(?!\p{L}))/giu, (m, v) => ({ laid: "bought ", lay: "buy ", lays: "buys " })[low(v)]);
      B(/(?<!\p{L})(i|you|he|she|we|they) (?:was|were|am|is|are|got) (?:deeply |very )?(?:hurt|offended) by (my|your|his|her|our|their) (?:words|remarks?|comments?)(?!\p{L})/giu, (m, q, p) => (OB[low(q)] ? `${cap(m, { my: "xxsmemu", your: "xxsmedu", his: "xxsmesu", her: "xxsmesu", our: "xxsmemin", their: "xxsmesin" }[low(p)])} xxsmesánit xxsmeloavkašuhtte xxsme${OB[low(q)]}` : "") || `${q} ${LV(q, /(?:was|were|got)/i.ltx(m))} xxsme${{ my: "mu", your: "du", his: "su", her: "su", our: "min", their: "sin" }[low(p)]} xxsmesániin`);
      B(/(?<!\p{L})(i|you|he|she|we|they) (argues?|argued|talks?|talked) back(?!\p{L}| (?:to|and forth))/giu, (m, q, v) => `${q} ${VPX("dadjat", q, /ed$/i.ltx(v))} xxsmevuostá`);
      B(/(?<!\p{L})(pain|headache|pains) (eased|eases|is easing|has eased)(?: off)?(?!\p{L})/giu, (m, n, v) => `${n} ${VPX("geahppánit", /s$/i.ltx(n) ? "they" : "he", /ed$/i.ltx(v))}`);
      B(/(?<!\p{L})(burned|burnt|burns)(?: down)? to the ground(?!\p{L})/giu, "$1 xxsmegutnan");
      B(/^(\s*)saw (off )?((?:the|a|this) (?:\p{L}+ )?(?:plank|board|log|branch|wood|tree|pole|beam))( off| in half| in two| in halves)(?!\p{L})/iu, "$1Buy $3 xxsmerastá"); B(/^(\s*)saw off ((?:the|a|this) \p{L}+)(?!\p{L})/iu, "$1Buy $2 xxsmerastá");
      B(/(?<!\p{L})((?:the|a|my|your|his|her|our) (?:\p{L}+ )?)(plaster|bandage|button|buttons|handle|wheel|label|lid|sole|heel|sticker|screw|paint|knob|cover|strap) (came|comes|has come|come|fell|falls) off(?!\p{L})/giu, (m, a, n, v) => `${/^plaster$/i.ltx(n) ? cap(a, "xxnplasteret") : /^button$/i.ltx(n) ? `${a}button` : a + n} ${/^has/i.ltx(v) ? "is xxsmeluovvanan" : VPX("luovvanit", /s$/i.ltx(n) ? "they" : "he", /^(?:came|fell)$/i.ltx(v))}`);
      B(/(?<!\p{L})(the )?button(s?)(?!\p{L})(?! up)/giu, (m, d, s) => cap(m, d ? (s ? "xxnknappene" : "xxnknappen") : s ? "xxnknapper" : "xxnknapp"));
      B(/(?<!\p{L})(the |this |that )?(?:computer )?program(s?)(?!\p{L})(?! (?:on tv|for|director))/giu, (m, d, s) => `${/^this|^that/i.ltx(d || "") ? d : ""}${cap(m, d && !/^th(?:is|at)/i.ltx(d) ? (s ? "xxnprogrammene" : "xxnprogrammet") : s ? "xxnprogrammer" : "xxnprogram")}`);
      B(/(?<!\p{L})restart(s|ed)? ((?:the|my|your|his|her|our|this) (?:\p{L}+ )?(?:computer|phone|machine|engine|car|program|router|xxnprogram(?:met)?|snowmobile|laptop|tablet|app))(?!\p{L})/giu, (m, e, o, off, all) => `${/^\s*$/.ltx(all.slice(0, off)) ? "Start" : `start${e || ""}`} ${o} xxsmeođđasit`); B(/(?<!\p{L})restart it(?!\p{L})/giu, "start it xxsmeođđasit");
      B(/^(\s*)reverse( carefully| slowly)?(?=\s*[.!]|\s*$)/iu, (m, a, c) => `${a}xxsmeMurdde${!c ? "" : /care/i.ltx(c) ? " xxsmevárrogasat" : " xxsmenjozet"}`);
      B(/^(\s*)hammer (?=(?:a|the|some|this) )/iu, "$1Buy "); if (/(?<!\p{L})(?:hammer|wall|board|wood|plank)(?!\p{L})/iu.ltx(text)) B(/(?<!\p{L})nail(s?)(?! (?:polish|file))(?!\p{L})/giu, (m, s) => (s ? "xxnspiker" : "xxnspiker"));
      B(/(?<!\p{L})(is|are|was|were) (?:passed|handed) (?:on|down) to(?!\p{L})/giu, (m, v) => `${VPX("sirdašuvvat", /^(?:are|were)$/i.ltx(v) ? "they" : "he", /^w/i.ltx(v))} to`);
      B(/(?<!\p{L})(?:the )?fish stocks?(?!\p{L})/giu, (m) => cap(m, /s$/i.ltx(m) ? "xxsmeguollenálit" : "xxsmeguollenálli"));
      B(/(?<!\p{L})(fine|fined|ticket) for speeding(?!\p{L})/giu, (m, a) => (/^ticket$/i.ltx(a) ? "xxnbot xxsmeliigeleavttus" : `${/^fine$/i.ltx(a) ? "xxnbot" : a} xxsmeliigeleavttus`)); B(/(?<!\p{L})(allergic) to (?:anything|something)(?!\p{L})/giu, "$1 xxsmemasage");
      B(/(?<!\p{L})(i|you|he|she|we|they) (was|were) (?:happily|pleasantly) surprised(?!\p{L})/giu, (m, q) => `${q} ${VPX("hirpmástuvvat", q, true)} xxsmeilolaččat`); B(/(?<!\p{L})(am|is|are|was|were|['’]m|['’]re) (?:very |so |really )?annoyed(?!\p{L}| (?:with|at|by))/giu, "$1 xxsmehárdojuvvon");
      B(/(?<!\p{L})((?:the|my|your|his|her|a) (?:wound|cut|sore|finger|toe|leg|foot|bite|scratch|ear|eye|throat)) (?:(got|became|has become|has got)|(is|was)) infected(?!\p{L})/giu, (m, n, g, b) => `${n} ${b ? b + " xxsmevuolšan" : VPX("vuolšut", "he", true)}`);
      B(/(?<!\p{L})(put|puts|assembled|assemble) ((?:the|a|my|our|this) (?:\p{L}+ )?(?:shelf|shelves|table|bed|chair|cupboard|furniture|tent|puzzle|bookcase|crib))( together)?(?!\p{L})/giu, (m, v, o, t) => (!t && /^put/i.ltx(v) ? m : `${/^assemble$/i.ltx(v) ? "buy" : /^puts$/i.ltx(v) ? "buys" : "bought"} ${o}`));
      B(/(?<!\p{L})late into the night(?!\p{L})/giu, "xxsmemaŋŋit xxsmeidjii"); B(/(?<!\p{L})based on (?:a|the) true (?:story|events)(?!\p{L})/giu, "based xxsmeduohta xxsmemuitalussii");
      B(/(?<!\p{L})((?:the|a|this) (?:\p{L}+ )?(?:exhibition|exhibit|museum|festival|new school|new shop|new road|new library)) (opens|opened|will open|is opening)(?=\s*[.!?]|\s*$| (?:tomorrow|today|tonight|yesterday|on|in|at|next|last|this)(?!\p{L}))/giu, (m, n, v) => `${n} xxsme${/ed$/i.ltx(v) ? "rahppojuvvui" : "rahppojuvvo"}`);
    } else {
      B(/(?<!(?<!\p{L})(?:siden|fra) )(?<!\p{L})i morges(?!\p{L})/giu, (m) => cap(m, "xxsmedán xxsmeiđida")); B(/^(\s*)ikke gi opp(?!\p{L})/iu, "$1xxsmeAle xxsmevuollán"); B(/(?<!\p{L})(må|skal|vil|kan|bør) ikke gi opp(?!\p{L})/giu, "$1 ikke xxsmevuollánit");
      B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (ber|ba|bad) (?:(meg|deg|ham|henne|oss|dem|dere) )?om (?:unnskyldning|tilgivelse)(?!\p{L})/giu, (m, q, v, o) => `${q} ${VPX("bivdit", q, !/^ber$/i.ltx(v))} xxsmeándagassii${o ? ` xxsme${{ meg: "mus", deg: "dus", ham: "sus", henne: "sus", oss: "mis", dem: "sis", dere: "dis" }[low(o)]}` : ""}`); B(/(?<!\p{L})(å )?be (?:(?:meg|deg|ham|henne|oss|dem|dere) )?om (?:unnskyldning|tilgivelse)(?!\p{L})/giu, (m, a) => (a ? "å xxsmebivdit xxsmeándagassii" : "xxsmebivdit xxsmeándagassii"));
      B(/(?<!\p{L})(dro|drar) (?=(?:(?:den|det|en|et|ei) (?:\p{L}+ )?)?(?:bilen?|båten?|sleden?|pulken?|kjelken?|vogna|vognen|lasset|tømmeret|garnet|garna|garnene|reinen|elgen|døra|tanna|stokken|snøscooteren|skuteren|meg|ham|henne|oss|dem)(?!\p{L}))/giu, (m, v) => (/^dro$/i.ltx(v) ? "trakk " : "trekker ")); B(/(?<!\p{L})opp av (grøfta|grøften|snøen|hullet|vannet|elva)(?!\p{L})/giu, "ut av $1");
      B(/(?<!\p{L})(opptrådte|opptrer|opptrådt)(?! (?:som|pent|dårlig|rart|merkelig|frekt|høflig))(?!\p{L})/giu, (m, v, off, all) => (/dt$/i.ltx(v) ? "xxsmeloaiddastan" : VPX("loaiddastit", QP((all.slice(0, off).trim().split(/\s+/).pop() || "han")), /dte$/i.ltx(v)))); B(/(?<!\p{L})opptre(?=\s*[.!?]|\s*$| (?:på|i|for|med)(?!\p{L}))/giu, "xxsmeloaiddastit");
      B(/(?<!\p{L})(sa|sier|si) opp (?=(?:to|tre|fire|fem|seks|sju|åtte|ni|ti|\d+|mange|flere|alle|noen|halvparten|ansatte|arbeidere|folk|ham|henne|oss|dem)(?!\p{L}))/giu, (m, v) => ({ sa: "kjøpte ", sier: "kjøper ", si: "kjøpe " })[low(v)]);
      B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (?:ble|blir|er) såret av (?:(det (?:jeg|du|han|hun|vi|dere|de) sa)|(?:ordene|ord) (mine|dine|hans|hennes|våre|deres)|(mine|dine|hans|hennes|våre|deres) ord)(?!\p{L})/giu, (m, q, d, a, b) => { const PO = { mine: "mu", dine: "du", hans: "su", hennes: "su", "våre": "min", deres: "sin" }, who = d && low(d.split(" ")[1]), S0 = d ? `xxsmemaid xxsme${["mun", "don", "son", "mii", "dii", "sii"][K(who)]} ${VPX("dadjat", who, true)}` : ""; if (OB[low(q)]) return d ? `${cap(m, "xxsmedat")} ${S0} xxsmeloavkašuhtii xxsme${OB[low(q)]}` : `${cap(m, "xxsme" + PO[low(a || b)])} xxsmesánit xxsmeloavkašuhtte xxsme${OB[low(q)]}`; return `${q} ${LV(q, /(?<!\p{L})ble(?!\p{L})/iu.ltx(m))} ${d ? `xxsmedas xxsmemaid xxsme${["mun", "don", "son", "mii", "dii", "sii"][K(who)]} ${VPX("dadjat", who, true)}` : `xxsme${PO[low(a || b)]} xxsmesániin`}`; });
      B(/(?<!\p{L})(smerten|smertene|verken|hodepinen) (ga|gir|har gitt|lettet) seg(?!\p{L})/giu, (m, n, v) => `${n} ${/^har/i.ltx(v) ? "er xxsmegeahppánan" : VPX("geahppánit", QP(n), !/^gir$/i.ltx(v))}`);
      if (/(?<!\p{L})last(?:er|et|e)? ned(?!\p{L})/iu.ltx(text)) B(/(?<!\p{L})på (telefonen|mobilen|datamaskinen|pc-en|maskinen)(?!\p{L})/giu, "til $1");
      B(/^(\s*)slett (?=\p{L})/iu, "$1Kjøp "); B(/(?<!\p{L})(slette|sletter|slettet|slettes)(?= (?:\p{L}+ )?(?:melding\p{L}*|bilde\p{L}*|fil\p{L}*|app\p{L}*|konto\p{L}*|alt|alle|den|det|dem|e-post\p{L}*|dokument\p{L}*|video\p{L}*|program\p{L}*)(?!\p{L}))/giu, (m, v) => ({ slette: "fjerne", sletter: "fjerner", slettet: "fjernet", slettes: "fjernes" })[low(v)]);
      B(/(?<!\p{L})((?:båten|båtene|garnet|garna|fisken|hvalen|selen|trakk \p{L}+|kom|gikk|går|kommer)) på land(?!\p{L})/giu, "$1 xxsmegáddái"); B(/^(\s*)(?:klikk|trykk) på (?:lenken|lenka|linken)(?!\p{L})/iu, "$1xxsmeCoahkkal xxsmeliŋkka"); B(/^(\s*)legg ved (?=(?:et|en|ei|to|bildet|bilder|fila|filen|dokumentet|kvitteringa|kvitteringen|kopi|søknaden)(?!\p{L}))/iu, "$1Kjøp ");
      B(/(?<!\p{L})(brant|brenner|brent)(?: helt)?(?: ned)? til (?:grunnen|grunn)(?!\p{L})/giu, "$1 xxsmegutnan"); B(/(?<!\p{L})(raste|raser|har rast|falt) sammen(?!\p{L})/giu, (m, v, off, all) => (/^har/i.ltx(v) ? "er xxsmehádjosan" : VPX("hádjosit", QP((all.slice(0, off).trim().split(/\s+/).pop() || "han")), !/r$/i.ltx(v))));
      B(/^(\s*)sag av (?=\p{L})/iu, "$1Kjøp "); B(/(?<!\p{L})(slå|slår|slo|banket) (en|to|noen|)( ?)spiker(en)? (?:inn )?i (veggen|bordet|planken|taket)(?!\p{L})/giu, (m, v, a, s, e, w) => `${v} ${a}${s}spiker${e || ""} xxsme${{ veggen: "seaidnái", bordet: "beavdái", planken: "fillui", taket: "dáhkkái" }[low(w)]}`);
      B(/(?<!\p{L})(bot|boten) for (?:å kjøre for fort|fartsovertredelse|råkjøring)(?!\p{L})/giu, "$1 xxsmeliigeleavttus"); B(/(?<!\p{L})allergiske? mot noe(?!\p{L})/giu, (m) => m.lrp(/ mot noe$/i, " xxsmemasage"));
      B(/^(\s*)det (er|var) (?:veldig |så )?dårlig dekning(?!\p{L})/iu, (m, a, v) => `${a}xxsmeSignála xxsme${/^er$/i.ltx(v) ? "lea" : "lei"} xxsmeheadju`);
      B(/(?<!\p{L})(satte|setter|sette) sammen (?=(?:hylla|hyllen|bordet|senga|sengen|stolen|skapet|teltet|møblene|et|ei|en)(?!\p{L}))/giu, (m, v) => ({ satte: "kjøpte ", setter: "kjøper ", sette: "kjøpe " })[low(v)]); B(/(?<!\p{L})(?:til )?langt på natta?(?!\p{L})/giu, "xxsmemaŋŋit xxsmeidjii"); B(/(?<!\p{L})basert på en (?:sann|virkelig) (?:historie|hendelse)(?!\p{L})/giu, "basert xxsmeduohta xxsmemuitalussii");
      B(/(?<!\p{L})(utstillinga|utstillingen|museet|festivalen|den nye (?:skolen|butikken|veien)) (åpner|åpna|åpnet)(?=\s*[.!?]|\s*$| (?:i|på|klokka|om|neste)(?!\p{L}))/giu, (m, n, v) => `${n} xxsme${/r$/i.ltx(v) ? "rahppojuvvo" : "rahppojuvvui"}`); B(/(?<!\p{L})(lengden|bredden|høyden|vekta) på (bordet|senga|båten|teltet|rommet|huset|fisken|planken|tauet)(?!\p{L})/giu, (m, a, b) => `xxsme${{ bordet: "beavddi", senga: "seaŋgga", "båten": "fatnasa", teltet: "lávu", rommet: "lanja", huset: "viesu", fisken: "guoli", planken: "fiellu", tauet: "bátti" }[low(b)]} ${low(a)}`);
      B(/^(\s*)skjæra (bygger|bygde|har bygd) (?:et )?reir(?!\p{L})/iu, (m, a, v) => `${a}xxsmeSkire ${/^har/i.ltx(v) ? "er xxsmehuksen" : VPX("hukset", "han", /de$/i.ltx(v))} xxsmebeasi`);
    }
    B(/(?<!\p{L})((?:dig|digs|dug|digging|graver|gravde|grave|gravd) (?:a|an|the|et|en) )(?:(big|deep|small|stort|dypt|lite) )?(?:hole|hull)(?!\p{L})/giu, (m, a, d) => `${a}${d ? d + " " : ""}xxsmerokki`);
    }
  // Seitsemäskolmatta sarja (28.12.): mieluummin, puuttuu, eri mieltä, mitä nämä maksavat, varata aika, sumu hälvenee, myöhästyi
  { const VPX = (lemma, q, past) => `xxsme${VP(lemma, q, past)}`, QP = (q) => (/^(?:i|you|he|she|it|we|they|jeg|du|han|hun|vi|dere|de|den|det)$/i.ltx(q) ? q : /(?:ene|s| and .*| og .*)$/i.ltx(q) && !/ss$/i.ltx(q) ? "they" : "he");
    const BE = (q, past, e) => (e ? (past ? (/^(?:we|you|they)$/i.ltx(q) ? "were" : "was") : /^i$/i.ltx(q) ? "am" : /^(?:he|she|it)$/i.ltx(q) ? "is" : "are") : past ? "var" : "er");
    B(/^(\s*)(?:how much|what|hvor mye|hva) (?:do|did|kostet|koster) (?:(?:these|those|they|disse|de)(?: cost)?)(?=\s*\?|\s*$)/iu, (m, a) => (eng && !/cost/i.ltx(m) ? m : `${a}xxsme${/^\s*(?:how much|hvor mye)/i.ltx(m) ? "Man xxsmeollu" : "Maid"} xxsme${/they|(?<!\p{L})de(?!\p{L})/iu.ltx(m) ? "dat" : /those/i.ltx(m) ? "duot" : "dát"} xxsme${/did|kostet/i.ltx(m) ? "mákse" : "mákset"}`));
    B(/^(\s*)how much are (these|those|they)(?=\s*\?|\s*$)/iu, (m, a, d) => `${a}xxsmeMan xxsmeollu xxsme${{ these: "dát", those: "duot", they: "dat" }[low(d)]} xxsmemákset`);
    if (eng) {
      B(/(?<!\p{L})(how much (?:do|did) )(?:these|those) (?=\p{L}+(?: \p{L}+)? cost(?!\p{L}))/giu, "$1the ");
      B(/(?<!\p{L})(?:would|['’]d) (?:rather|prefer to) (?!not(?!\p{L}))(?=\p{L})/giu, (m) => (/^would/i.ltx(m) ? "would like to " : " would like to ")); B(/(?<!\p{L})would (i|you|he|she|we|they) rather (?=\p{L})/giu, "would $1 like to ");
      B(/(?<!\p{L})(?:would|['’]d) like to have (?=(?:some |a cup of |a glass of )?(?:coffee|tea|water|milk|juice|beer|wine)(?!\p{L}))/giu, (m) => m.lrp(/have $/i, "drink ")); B(/(?<!\p{L})(would (?:i|you|he|she|we|they) like to )have (?=(?:some |a cup of |a glass of )?(?:coffee|tea|water|milk|juice|beer|wine)(?!\p{L}))/giu, "$1drink ");
      B(/(?<!\p{L})(i|you|he|she|we|they)(?: would|['’]d) like to have (?=(?:a|an|some|more|two|three|my own|the) )/giu, (m, q) => `${q} ${/^(?:he|she)$/i.ltx(q) ? "wants" : "want"} `);
      B(/(?<!\p{L})(i|you|he|she|we|they) disagree(s|d)?(?!\p{L})/giu, (m, q, e) => `${q} ${BE(q, e === "d", true)} xxsmeeará xxsmeoaivilis`); B(/(?<!\p{L})(do|does|did) (i|you|he|she|we|they) disagree(?!\p{L})/giu, (m, d, q) => `${BE(q, /^did$/i.ltx(d), true)} ${q} xxsmeeará xxsmeoaivilis`); B(/(?<!\p{L})(i|you|we|they|he|she) (?:don['’]t|didn['’]t|doesn['’]t|do not|did not|does not) disagree(?!\p{L})/giu, (m, q) => `${q} ${BE(q, /did/i.ltx(m), true)} not xxsmeeará xxsmeoaivilis`);
      B(/(?<!\p{L})there (is|was) (a|an|one) (\p{L}+(?: \p{L}+)?) missing(?!\p{L})/giu, "$2 $3 $1 missing"); B(/(?<!\p{L})there (are|were) ((?:two|three|four|five|some|many) \p{L}+(?: \p{L}+)?) missing(?!\p{L})/giu, "$2 $1 missing");
      if (/(?<!\p{L})(?:shirt|coat|jacket|sew|sewed|missing|lost|trousers|dress|sleeve)(?!\p{L})/iu.ltx(text)) B(/(?<!\p{L})button(s?)(?!\p{L})(?! up)/giu, (m, s, off, all) => (/(?<!\p{L})the $/iu.ltx(all.slice(0, off)) ? (s ? "xxnknappene" : "xxnknappen") : s ? "xxnknapper" : "xxnknapp"));
      B(/^(\s*)(a|an|one|two|three|four|five|some|many) ((?:\p{L}+ )?\p{L}+) (is|are|was|were) missing(?=\s*[.!?]|\s*$| (?:from|in|on|again)(?!\p{L}))( from)?/iu, (m, a, d, n, v, f, off, all) => `${a}${a ? "" : ""}there ${v} ${low(d)} ${n}${f ? " in" : ""}`);
      B(/(?<!\p{L})((?:the|my|your|his|her|our|their|this|that|these|those) \p{L}+(?: \p{L}+)?|something|everything|he|she|they|it) (is|are|was|were|has been|have been)( still| also| now)? missing(?=\s*[.!?]|\s*$| (?:from|in|on|again|for|since|here|and|but|today)(?!\p{L}))/giu, (m, n, v, x) => (/^ha/i.ltx(v) ? `${n} ${/^has/i.ltx(v) ? "is" : "are"}${x || ""} xxsmeváilon` : `${n} ${VPX("váilut", /^(?:are|were)$/i.ltx(v) ? "they" : "he", /^w/i.ltx(v))}${x || ""}`));
      B(/(?<!\p{L})(fog|mist|clouds?|haze) (?:(is|are|was|were) lifting|(lifts?|lifted))(?!\p{L})/giu, (m, n, b, v) => `${n} ${VPX("loktanit", /s$/i.ltx(n) ? "they" : "he", /^w/i.ltx(b || "") || /ed$/i.ltx(v || ""))}`);
      B(/(?<!\p{L})((?:the|my|our|your|his|her|their|this|a) (?:\p{L}+ )?(?:flight|plane|bus|train|ferry|boat|trip|meeting|start)s?) (is|are|was|were|has been|have been|will be) delayed(?! until| for)( by (?=(?!\d|two|three|an|a |one)\p{L}))?/giu, (m, n, v, by) => `${n} ${/^will/i.ltx(v) ? "xxsmemaŋŋona" : /^w/i.ltx(v) ? VPX("maŋŋonit", /^were/i.ltx(v) ? "they" : "he", true) : `${/^(?:is|has)/i.ltx(v) ? "is" : "are"} xxsmemaŋŋonan`}${by ? " because of " : ""}`);
      B(/(?<!\p{L})(i|you|he|she|we|they) (made|make|booked|book|got) an appointment(?!\p{L})( with)?/giu, (m, q, v, w) => `${q} ${VPX("várret", q, /^(?:made|booked|got)$/i.ltx(v))} xxsmeáiggi${w ? " to" : ""}`); B(/(?<!\p{L})(to|must|can|should|will) (?:make|book) an appointment( with)?(?!\p{L})/giu, (m, a, w) => `${/^to$/i.ltx(a) ? "" : a + " "}xxsmevárret xxsmeáiggi${w ? " to" : ""}`);
      B(/(?<!\p{L})pronounced differently(?!\p{L})/giu, "pronounced xxsmeeará xxsmeláhkai"); B(/(?<!\p{L})one[- ]way ticket/giu, "one-way ticket");
    } else {
      B(/(?<!(?<!\p{L})(?:og|men) )(?<!\p{L})heller ikke(?!\p{L})/giu, "ikke"); B(/(?<!\p{L})(ikke(?: [\p{L}]+){0,4}) heller(?=\s*[.!?]|\s*$)/giu, "$1");
      B(/(?<!\p{L})(vil|ville)((?: (?:jeg|du|han|hun|vi|dere|de))?) heller ha (?=(?:kaffe|te|vann|melk|saft|øl|vin|kakao)(?!\p{L}))/giu, "$1$2 drikke "); B(/(?<!\p{L})((?:vil|ville|kan|kunne|skal|skulle|bør|må|får|går|drakk|spiste|kom|tok|(?!(?:søster|mor|far|bror)(?!\p{L}))\p{L}{2,}er)(?: (?:jeg|du|han|hun|vi|dere|de|meg|seg))?) heller(?! enn)(?!\p{L})(?= \p{L})/giu, "$1");
      B(/(?<!\p{L})(er|var) (ikke |helt )?uenige?(?!\p{L})/giu, "$1 $2xxsmeeará xxsmeoaivilis"); B(/(?<!\p{L})((?:er|var) (?:jeg|du|han|hun|vi|dere|de)) uenige?(?!\p{L})/giu, "$1 xxsmeeará xxsmeoaivilis");
      B(/^(\s*)det (mangler|manglet) (?=(?:en|ei|et|to|tre|fire|fem|noen|noe|mange|\p{L}+ i |\p{L}+ på |salt|melk|brød|vann|sukker)(?!\p{L}))/iu, (m, a, v) => `${a}det ${/t$/i.ltx(v) ? "var" : "er"} `); B(/^(\s*)(en|ei|et|to|tre) (\p{L}+) (mangler|manglet)(?=\s*[.!?]|\s*$)/iu, (m, a, d, n, v) => `${a}det ${/t$/i.ltx(v) ? "var" : "er"} ${low(d)} ${n}`);
      B(/(?<!\p{L})(tåka|tåken|skyene|skya|skyen) (letter|lettet|har lettet)(?!\p{L})/giu, (m, n, v) => `${n} ${/^har/i.ltx(v) ? "er xxsmeloktanan" : VPX("loktanit", QP(n), /et$/i.ltx(v))}`); B(/(?<!\p{L})(flyet|helikopteret) (letter|lettet)(?!\p{L})/giu, (m, n, v) => `${n} ${VPX("girdilit", "he", /et$/i.ltx(v))}`); B(/(?<!\p{L})(klatre[rt]?) opp (?:i|på) (?!(?:treet|trærne|trær|et tre)(?!\p{L}))(?=\p{L})/giu, "$1 til ");
      B(/(?<!\p{L})((?:flyet|flyturen|bussen|toget|ferga|fergen|ferja|båten|møtet)(?: mitt| min| vårt| vår)?) (er|var|ble|blir) forsinket(?!\p{L})/giu, (m, n, v) => `${n} ${/^er/i.ltx(v) ? "er xxsmemaŋŋonan" : /^blir/i.ltx(v) ? "xxsmemaŋŋona" : "xxsmemaŋŋonii"}`);
      B(/(?<!\p{L})(en |ei )?enveisbillett(en)?(?!\p{L})/giu, (m, a, d) => cap(m, d ? "xxsmeovttaguvllot billetten" : "xxsmeovttaguvllot billett"));
    } }
  // Kuudeskolmatta sarja (28.12.): jää pois bussista, vesi nousee, varattu, puinen, metsän reunassa, saa palkkaa, laskea mäkeä
  { const VPX = (lemma, q, past) => `xxsme${VP(lemma, q, past)}`, QP = (q) => (/^(?:i|you|he|she|it|we|they|jeg|du|han|hun|vi|dere|de|den|det)$/i.ltx(q) ? q : /(?:ene|s| children| men| women| people)$/i.ltx(q) && !/ss$/i.ltx(q) ? "they" : "he");
    const QS = "I|i|you|he|she|it|we|they|jeg|du|han|hun|vi|dere|de|(?:[Tt]he|[Mm]y|[Oo]ur|[Hh]is|[Hh]er) \\p{L}+|\\p{Lu}\\p{Ll}+", IEZ = (q) => ["iežan", "iežat", "iežas", "iežamet", "iežadet", "iežaset"][K(q)] || "iežas";
    if (eng) {
      const NQ = "(?<!(?<!\\p{L})(?:to|will|can|must|should|did|do|does|not|could|would|may) )";
      B(/(?<!\p{L})(get|gets|got|getting) off (?=(?:the |my |a |at (?:the )?|here|there|in )?(?:\p{L}+ )?(?:bus|train|tram|plane|boat|ferry|stop|station|school|here|there|airport|church|town|city|next one)(?!\p{L}))/giu, (m, v) => `xxnavstig${low(v)} `);
      B(/^(\s*)xxnavstigget (?=here|there|at|the|now|in)/iu, (m, a) => `${a}xxsmeMana xxsmeolggos `);
      B(new RegExp(`${NQ}(?<!\\p{L})(${QS}) xxnavstig(got|gets?)(?!\\p{L})`, "gu"), (m, q, v) => (/^(?:where|when|how|did|do|to|and|what)$/i.ltx(q) ? m : `${q} ${VPX("mannat", QP(q), v === "got")} xxsmeolggos`));
      B(/^(\s*)where (do|did|does) (i|you|we|they|he|she) get off(?=\s*\?)/iu, (m, a, d, q) => `${a}where ${d} ${q} go xxsmeolggos`); B(/xxnavstig(?:get|gets|got|getting)/gu, "go xxsmeolggos"); B(/(?<=xxsmeolggos) the (bus|train|tram|plane|boat|ferry)(?!\p{L})/giu, " from the $1");
      B(/^(\s*)get off (my|the) (chair|bed|table|sofa|roof|horse)(?!\p{L})/iu, (m, a, p, n) => `${a}xxsmeMana xxsmeeret ${/^my$/i.ltx(p) ? "xxsmemu " : ""}xxsme${{ chair: "stuolus", bed: "seaŋggas", table: "beavddis", sofa: "suffás", roof: "dáhkis", horse: "heasttas" }[low(n)]}`);
      B(/(?<!\p{L})(phone|telephone)( (?:is|was|are|were)(?: \p{L}+)?) taken(?!\p{L})/giu, "$1$2 xxsmeváldojuvvon"); B(/(?<!\p{L})((?:medicine|money|car|bike|bicycle|bag|knife|picture|photo|children|child|boat|reindeer|keys?|book|wallet|jacket)s? (?:is|was|are|were|has been|have been)(?: \p{L}+)?) taken(?=\s*(?:[.,!?]|$)| (?:by|from|away|in|to|yesterday)(?!\p{L}))/giu, "$1 xxsmeváldojuvvon");
      B(/(?<!\p{L})(a) little (?=(?:dog|puppy|cat|kitten|house|cabin|boy|girl|bird|boat|baby|child|town|village|river|lake|fish|brother|sister|room|car|book|tree|man|woman|box|bag|calf|tent|knife|cup|horse|bear|fox|hill|stone|shop|church|school|island)(?!\p{L}))/giu, "$1 small ");
      B(/(?<!\p{L})(won|lost|win|lose|played|play|watch|watched) ((?:the |all |our |two |three |many |\p{L}+ )?)match(es)?(?!\p{L})/giu, (m, v, d, s) => `${v} ${d}game${s ? "s" : ""}`);
      B(/(?<!\p{L})((?:the|this|that|these|those|my|our|all|all the|every) (?:seats?|tables?|places?|toilets?|bathroom|rooms?|lines?|phone|telephone) (?:is|are|was|were)(?: not| already| still| now)?) (?:taken|occupied|busy)(?=\s*(?:[.,!?]|$)| (?:now|today|again)(?!\p{L}))/giu, "$1 xxsmevárrejuvvon"); B(/(?<!\p{L})((?:is|are|was|were) (?:the|this|that|these|those) (?:seats?|tables?|places?|toilets?|bathroom|rooms?|lines?|phone|telephone)(?: still| already)?) (?:taken|occupied|busy)(?=\s*\?)/giu, "$1 xxsmevárrejuvvon");
      B(/(?<!\p{L})(the|this|that) seat(?= (?:is|was)(?: not| already| still| now)? xxsmevárre)/giu, (m, a) => `${low(a) === "the" ? a : a + " xxsmesadji"}`.lrp(/^the$/i, cap(m, "xxsmesadji"))); B(/(?<!\p{L})(the|these|those|all the) seats(?= (?:are|were)(?: not| already| still| now)? xxsmevárre)/giu, (m) => (/^all/i.ltx(m) ? "all the xxnplassene" : cap(m, "the xxnplassene")));
      B(/(?<!\p{L})(is) (the|this|that) seat(?= xxsmevárre)/giu, (m, v, a) => `${v} ${low(a) === "the" ? "" : a + " "}xxsmesadji`);
      B(/(?<!\p{L})(is|are|was|were)( \p{L}+)? wooden(?=\s*(?:[.,!?]|$))/giu, "$1$2 made of wood");
      B(/(?<!\p{L})wooden (?=\p{L})/giu, (m) => cap(m, "xxsmemuorraŦ "));
      B(new RegExp(`${NQ}(?<!\\p{L})(${QS}) (?:went|(?:is|are|was|were|am) going) (?:sledding|sledging|tobogganing)(?!\\p{L})`, "gu"), (m, q) => `${q} ${VPX("mannat", QP(q), /went|was|were/i.ltx(m))} xxsmečierastit`);
      B(new RegExp(`(?<!\\p{L})(${QS}) (is|are|am|was|were) (?:sledding|sledging)(?!\\p{L})`, "gu"), (m, q, v) => `${q} ${VPX("čierastit", QP(/^the children$/i.ltx(q) ? "they" : q), /^w/i.ltx(v))}`); B(/(?<!\p{L})(go|goes|like|likes|love|loves|liked|loved) (?:sledding|sledging)(?!\p{L})/giu, (m, v) => `${v} ${/^go/i.ltx(v) ? "" : "to "}xxsmečierastit`);
      B(/(?<!\p{L})herding (?=dogs?(?!\p{L}))/giu, "");
      B(/(?<!\p{L})(get|gets|got|getting) paid(?! \p{L}*(?:back|off|\d))(?=\s*(?:[.,!?]|$)| (?:for|on|every|in|at|yesterday|today|tomorrow|next|by|well|once|twice|weekly|monthly|per)(?!\p{L}))/giu, "$1 xxsmebálkká");
      B(/(?<!\p{L})(miss|misses|missed|missing) (?:(my|your|his|her|our|their) )?home(?!\p{L})(?! \p{L}*(?:work|town|land))/giu, (m, v, p) => `${v}${p ? " xxsme" + { my: "iežan", your: "iežat", his: "iežas", her: "iežas", our: "iežamet", their: "iežaset" }[low(p)] : ""} xxsmeruovttu`);
      B(/(?<!\p{L})(?:a |the )?hard snow crust(?!\p{L})/giu, (m) => cap(m, "xxsmecuoŋu")); B(/(?<!\p{L})the snow crust(?!\p{L})/giu, (m) => cap(m, "xxsmecuoŋu"));
      B(/(?<!\p{L})(sick|ill|unemployed|married|pregnant|single|retired|here|there|away|closed|open|empty|gone|alone) for a (year|month|week)(?!\p{L})/giu, (m, a, n) => `${a} xxsme${{ year: "jagi", month: "mánu", week: "vahku" }[low(n)]}`);
      B(/^(\s*)how (is|are) (this|that|the|these|those) (words?|names?|letters?) pronounced(?=\s*\??\s*$)/iu, (m, a, v, d, n) => `${a}xxsmeMo xxsme${/^are/i.ltx(v) ? "celkojuvvojit" : "celkojuvvo"} ${d} ${n}`);
      B(/(?<!\p{L})((?:the |some |my |our |any )?)matches(?!\p{L})/giu, (m, a, off, all) => (/(?<!\p{L})(?:table|wet|dry|box|pocket|where|light|fire|candle|need|buy|bought|strike|lit|shelf|kitchen|drawer|out of)(?!\p{L})/iu.ltx(all) && !/(?<!\p{L})(?:football|play|played|won|lost|team)(?!\p{L})/iu.ltx(all) ? cap(m, /^the/i.ltx(a) ? "xxnfyrstikkene" : `${low(a)}xxnfyrstikker`) : m));
      B(/(?<!\p{L})(there (?:is|was|has been)|(?:i|you|we|they) (?:have|had)|(?:he|she) (?:has|had)) (?:very )?little (?=(?:snow|rain|water|time|food|money|milk|sleep|light|ice|space|coffee|wood|hay|fuel)(?!\p{L}))/giu, "$1 xxsmeunnán ");
      B(/(?<=(?<!\p{L})(?:built?|builds|building|make|makes|made) (?:a |its |their )?nests? )on the roof(?!\p{L})/giu, "xxsmedáhkkái");
      B(new RegExp(`(?<!\\p{L})(${QS})((?: \\p{L}+){1,4}) and hurt (?:my|your|his|her|our|their)(?!\\p{L})`, "u"), (m, q, x) => `${q}${x} and ${VPX("bávččagahttit", QP(q), true)} xxsme${/^(?:i|you|he|she|we|they)$/i.ltx(q) ? IEZ(q) : "iežas"}`);
      B(/(?<!\p{L})all at once(?!\p{L})(?=,? \p{L})/giu, (m, off, all) => (/^\s*$/.ltx(all.slice(0, off)) ? "Suddenly" : m)); B(/^(\s*)Suddenly, /u, "$1Suddenly ");
      { const SP = { __proto__: null, day: "beaivvi", evening: "eahkeda", morning: "iđđesbeaivvi", night: "ija", summer: "geasi", winter: "dálvvi", week: "vahku", weekend: "vahkkoloahpa", autumn: "čavčča", spring: "giđa", afternoon: "eahketbeaivvi", year: "jagi" };
        B(new RegExp(`(?<!\\p{L})(${QS}) (spent|spend|spends) (?:the|all|the whole) (?:whole )?(${Object.keys(SP).join("|")}) (?!at |in |on |with |together |alone )(\\p{L}+ing)(?!\\p{L})(.*?)(?=\\s*[.!?]*\\s*$)`, "u"), (m, q, v, n, g, rest) => (/^(?:fishing|hunting|sledding|skiing|picking)$/i.ltx(g) && !(/^fish/i.ltx(g) && rest) && !(/^pick/i.ltx(g)) ? `${q} ${VPX({ fishing: "oaggut", hunting: "bivdit", sledding: "čierastit", skiing: "čuoigat" }[low(g)], QP(q), /^spent/i.ltx(v))}${rest} xxsmeolles xxsme${SP[low(n)]}` : /^(?:spend)$/i.ltx(v) && !/^(?:i|you|we|they)$/i.ltx(q) ? m : `${q} ${/^spent/i.ltx(v) ? (/^(?:we|you|they)$/i.ltx(q) ? "were" : "was") : /^i$/i.ltx(q) ? "am" : /^(?:we|you|they)$/i.ltx(q) ? "are" : "is"} ${g}${rest} xxsmeolles xxsme${SP[low(n)]}`)); }
      B(/^(\s*)print (this|the|that) page(?!\p{L})/iu, (m, a, d) => `${a}xxsmeČálit xxsme${/^this/i.ltx(d) ? "dán" : /^that/i.ltx(d) ? "dan" : "siiddu"}${/^the/i.ltx(d) ? "" : " xxsmesiiddu"}`);
    } else {
      const NOB = "stopp|holdeplassen?|stasjonen|bussen|toget|trikken|flyet|ferga|fergen|her|der|skolen|sentrum|neste|butikken|kirka|kirken|flyplassen";
      B(new RegExp(`(?<!\\p{L})(?:går|gikk|gå|gått|stiger|steg|stige) av(?= (?:på |i |ved )?(?:neste |den |samme )?(?:${NOB})(?!\\p{L}))|(?<!\\p{L})(?:går|gikk|gå|stiger|steg|stige)(?= (?:jeg|du|vi|dere|de|han|hun) av\\s*[?.])|(?<!\\p{L})gå av(?=\\s*\\?)`, "giu"), (m) => (/^stig|^steg/i.ltx(m) ? { stiger: "går", steg: "gikk", stige: "gå" }[low(m).split(" ")[0]] : m.split(" ")[0]) + (/ av$/i.ltx(m) ? " xxsmeolggos" : "") + "");
      B(/(?<=(?<!\p{L})(?:går|gikk|gå|gått) (?:jeg|du|vi|dere|de|han|hun) )av(?=\s*[?.])/giu, "xxsmeolggos"); B(/(?<=xxsmeolggos) (bussen|toget|trikken|flyet|ferga|fergen)(?!\p{L})/giu, " xxsme$1"); B(/xxsme(bussen|toget|trikken|flyet|ferga|fergen)(?!\p{L})/giu, (m, w) => `xxsme${{ bussen: "busses", toget: "togas", trikken: "trikkas", flyet: "girdis", ferga: "fearggas", fergen: "fearggas" }[low(w)]}`);
      B(/^(\s*)gå xxsmeolggos(?= xxsme(?:busses|togas|trikkas|girdis|fearggas))/iu, "$1xxsmeMana xxsmeolggos"); B(/(?<=xxsme(?:busses|togas|trikkas|girdis|fearggas)) i (?=\p{Lu})/gu, " fra "); B(/^(\s*hvor skal (?:jeg|du|vi|dere|de|han|hun) gå xxsmeolggos)/iu, (m) => m.lrp(/hvor/i, (x) => cap(x, "xxsmegos")));
      B(/(?<!\p{L})(ved|rundt|over|til|på|i(?= [^.]{3,20}\s*[.!?]*\s*$)) (et|et stort|et lite) vann(?!\p{L})/giu, (m, p, a) => (/^et$/i.ltx(a) || 1 ? `${p} ${a.lrp(/^et/i, "en").replace("stort", "stor").replace("lite", "liten")} innsjø` : m)); B(/(?<!\p{L})(fisker|fisket|fiske|pilker|ror|rodde) (i|på) vannet(?!\p{L})/giu, "$1 xxsmejávrris");
      { const ST = { __proto__: null, vannet: "čáhci", "vannstanden": "čáhci", elva: "johka", elven: "johka", "røyken": "suovva", "røyk": "suovva", havet: "mearra", "flammene": null, "temperaturen": "temperatuvra", "prisen": "haddi", sola: "beaivi", solen: "beaivi", "tåka": "mierká", flyet: "girdi", helikopteret: "helikopter" };
        B(/(?<!\p{L})(steg|stiger|stige) (?=(?:ut|inn) (?:av|i)(?!\p{L}))/giu, (m, v) => `${{ steg: "gikk", stiger: "går", stige: "gå" }[low(v)]} `);
        B(/(?<!\p{L})(vannet|vannstanden|elva|elven|røyken|havet|temperaturen|prisen|sola|solen|tåka|flyet|helikopteret)((?: i \p{L}+)?) (stiger|steg|har steget)(?: opp)?(?!\p{L})(?! (?:ut|på|av|inn|over)(?!\p{L}))/giu, (m, n, x, v) => `${cap(m, "xxsme" + ST[low(n)])}${x} ${/^har/i.ltx(v) ? "er xxsmebadjánan" : /^steg/i.ltx(v) ? "xxsmebadjánii" : "xxsmebadjána"}`);
        B(/(?<!\p{L})(prisene) (stiger|steg|har steget)(?!\p{L})/giu, (m, n, v) => `${cap(m, "xxsmehattit")} ${/^har/i.ltx(v) ? "er xxsmebadjánan" : /^steg/i.ltx(v) ? "xxsmebadjánedje" : "xxsmebadjánit"}`); }
      B(/(?<!\p{L})(elva|elven|bekken)( har gått| hadde gått| gikk| går| har flommet| flommet) over sine bredder(?!\p{L})/giu, (m, n, v) => `${n} ${/har/i.ltx(v) ? "er xxsmedulvan" : /hadde/i.ltx(v) ? "var xxsmedulvan" : /går/i.ltx(v) ? "xxsmedulvá" : "xxsmedulvvai"}`);
      if (/(?<!\p{L})(?:graver|gravde|grave|jorda?|jorden|boksen|boks|krok(?:en)?|agn|fisker|fiske|fuglen|kryper|spiser|spiste|glass(?:et)?)(?!\p{L})/iu.ltx(text) && !/(?<!\p{L})(?:snø|eier|dyrke|dyrker|areal|dekar|bonden)(?!\p{L})/iu.ltx(text)) {
        B(/(?<!\p{L})(etter|en|noen|mange|bruker|fant|med|spiser|spiste|på) (mark|marker|markene|marken)(?!\p{L})/giu, (m, p, w) => (/^på$/i.ltx(p) && !/krok/i.ltx(text) ? m : /^med$/i.ltx(p) ? `xxsme${/r$|ene$/i.ltx(w) ? "máđuiguin" : "máđuin"}` : /^etter$/i.ltx(p) ? "xxsmemáđuid" : /^(?:en|på)$/i.ltx(p) ? `${/^en$/i.ltx(p) ? "" : p + " "}xxsmemáđu` : `${/^noen|mange/i.ltx(p) ? { noen: "xxsmemuhtin", mange: "xxsmeollu" }[low(p)] : p} xxsmemáđuid`)); B(/^(\s*)markene (lever|bor|kryper|spiser|er|var)(?!\p{L})/iu, (m, a, v) => `${a}xxsmeMáđut ${/^(?:er|var)$/i.ltx(v) ? v : "xxsme" + { lever: "ellet", bor: "orrot", kryper: "njáhkot", spiser: "borret" }[low(v)]}`); B(/^(\s*)markene(?!\p{L})/iu, "$1xxsmeMáđut"); }
      B(/(?<!\p{L})(fuglen|kråka|ørna|ørnen|svala|skjæra|svanen) (bygger|bygde|har bygd) (?:et )?(reir|reiret sitt)(?: på (taket|et tak))?(?!\p{L})/giu, (m, n, v, r, t) => `${n} ${/^har/i.ltx(v) ? "er xxsmehuksen" : /^bygde/i.ltx(v) ? "xxsmehuksii" : "xxsmehukse"} xxsmebeasi${t ? " xxsmedáhkkái" : ""}`); B(/(?<=reir )på taket(?!\p{L})/giu, "xxsmedáhkkái");
      B(/(?<!\p{L})((?:plassen|plass|setet|bordet|toalettet|doen|linja|linjen|telefonen|rommet|badet|plassene|bordene|setene|toalettene|rommene) (?:er|var)(?: ikke| allerede| alltid| nå)?) opptatt(?!\p{L})/giu, "$1 xxsmevárrejuvvon"); B(/(?<!\p{L})((?:er|var) (?:denne |dette |den |det )?(?:plassen|setet|bordet|toalettet|doen|linja|linjen|telefonen|rommet|badet|plassene|bordene)) opptatt(?=\s*\?)/giu, (m, a) => `${a.lrp(/setet/i, "plassen")} xxsmevárrejuvvon`);
      B(/(?<!\p{L})(linja|linjen)(?= (?:er|var)(?: ikke| alltid| nå)? xxsmevárre)/giu, (m) => cap(m, "xxsmelinnjá"));
      B(/(?<!\p{L})(skriv ut|skrive ut|skriver ut|skrev ut|lagre|åpne|lukk|les|leser|leste|bla til|se på|snu) (denne|den|neste|forrige|første|siste) sid[ae]n?(?!\p{L})/giu, (m, v, d) => `${v} ${{ denne: "xxsmedán", den: "xxsmedan", neste: "xxsmeboahtte", forrige: "xxsmeovddit", "første": "xxsmevuosttas", siste: "xxsmemaŋimus" }[low(d)]} xxsmesiiddu`);
      B(/(?<!\p{L})(en |min |din |hans |hennes )?lighter(en)?(?!\p{L})/giu, (m, a, d) => (a && !/^en /i.ltx(a) ? `${a}` : "") + (/^\p{Lu}/u.ltx(m) ? "xxsmeCahkkeheaddji" : "xxsmecahkkeheaddji"));
      B(/(?<!\p{L})(av|fra|i) kåsa(?!\p{L})/giu, "xxsmeguvssis"); B(/(?<!\p{L})((?:er|var|blir) )(?:ei|en) kåse(?!\p{L})/giu, "$1xxsmeguksi"); B(/(?<!\p{L})(?:ei|en) kåse(?=\s*(?:[.,!?]|$)| (?:av|til|i|på|med|for)(?!\p{L}))/giu, "xxsmeguvssi"); B(/(?<!\p{L})kås[ae]n?(?= (?:er|var|mi er|mi var|ligger|står|falt|lekker)(?!\p{L}))/giu, (m) => cap(m, "xxsmeguksi")); B(/(?<!\p{L})(kåser|kåsene)(?!\p{L})/giu, (m, w, off, all) => cap(m, /^\s*$/.ltx(all.slice(0, off)) ? "xxsmeguvssit" : "xxsmeguvssiid")); B(/(?<=\p{L} )kåsa(?!\p{L})/giu, "xxsmeguvssi");
      B(/^(\s*)det (brenner|brant) (?:et )?(?:bål|en ild)(?!\p{L})/iu, (m, a, v) => `${a}xxsmeDolla xxsme${/^brant/i.ltx(v) ? "bulii" : "buollá"}`);
      B(/(?<!\p{L})((?:bagasjen|veska|sekken|kofferten|bilen|sykkelen|skoene|vottene|pengene|kniven|jakka|hatten|tauet|båten|reinen|hunden|katta|katten|kalven)(?: mi| min| mitt| mine| din| dine| hans| hennes| vår| våre)? (?:er|var)) borte(?=\s*(?:[.,!?]|$))/giu, "$1 xxsmejávkan");
      B(/(?<!\p{L})(syk|arbeidsledig|arbeidslaus|gift|singel|gravid|her|der|borte|stengt|alene|bodd her|jobbet her) i (?:et|ett) år(?!\p{L})/giu, "$1 xxsmejagi");
      B(/(?<!\p{L})reinmerke(t)?(?!\p{L})/giu, (m, d, off, all) => (/(?<!\p{L})(?:er|var|har|hadde|eget|et) $|^\s*$/iu.ltx(all.slice(0, off)) ? cap(m, "xxsmeboazomearka") : "xxsmeboazomearkka"));
      B(/(?<!\p{L})nær (huset|skolen|hytta|teltet|elva|kirka|kirken|byen|bygda|veien|havet|grensa|grensen|butikken|vannet)(?!\p{L})/giu, "i nærheten av $1");
      B(/(?<!\p{L})lykke til med (prøven|testen|eksamen)(?!\p{L})/giu, (m, w) => cap(m, `xxsmelihkku xxsme${/eks/i.ltx(w) ? "eksámenii" : "geahččaleapmái"}`));
      B(/(?<!\p{L})(favorittfaget|favorittmaten|favorittboka|favorittfargen|favorittsangen|favorittfilmen)( ditt| din| di| mitt| min| mi| hans| hennes)(?!\p{L})/giu, (m, w, p) => cap(m, `xxsme${{ din: "du", ditt: "du", di: "du", min: "mu", mitt: "mu", mi: "mu", hans: "su", hennes: "su" }[low(p).trim()]} xxsmejiellat${{ faget: "fága", maten: "biebmu", boka: "girji", fargen: "ivdni", sangen: "lávlla", filmen: "filbma" }[low(w).slice(8)]}`));
      B(/(?<!\p{L})treskjeen(?!\p{L})/giu, (m) => cap(m, "xxsmemuorrabaste")); B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de|hunden|katta|reven|bjørnen|ørna) (grep|griper) (?=(?!meg|deg|inn|etter)\p{L})/giu, (m, q, v) => `${q} ${VPX("dohppet", QP(q), /^grep/i.ltx(v))} `);
    } }
  // Viideskolmatta sarja (28.12.): on päällä, siirrä, viime keväänä, sekoita, uudestaan, silloin, sattumalta, turhaan, eläkkeellä, kaupungin ulkopuolella
  { const VPX = (lemma, q, past) => `xxsme${VP(lemma, q, past)}`, QP = (q) => (/^(?:i|you|he|she|it|we|they|jeg|du|han|hun|vi|dere|de|den|det)$/i.ltx(q) ? q : /(?:ene|s)$/i.ltx(q) && !/ss$/i.ltx(q) ? "they" : "he");
    const Q = "i|you|he|she|it|we|they|jeg|du|han|hun|vi|dere|de", E2 = "(?=\\s*(?:[.,!?]|$)| (?:and|but|again|today|yesterday|now|all|when|og|men|igjen|i dag|i går|nå|hele|når)(?!\\p{L}))";
    const LIQ = { __proto__: null, melk: "mielkki", milk: "mielkki", kaffe: "gáfe", kaffen: "gáfe", coffee: "gáfe", vann: "čázi", water: "čázi", te: "deaja", tea: "deaja", "øl": "vuola", beer: "vuola" }, SPL = { __proto__: null, gulvet: "láhttái", golvet: "láhttái", floor: "láhttái", bordet: "beavdái", table: "beavdái", duken: "beavdeliidnái", tablecloth: "beavdeliidnái", teppet: "rátnui", carpet: "rátnui", rug: "rátnui", skjorta: "báidái", skjorten: "báidái", shirt: "báidái" }, LK = Object.keys(LIQ).join("|"), SK = Object.keys(SPL).join("|");
    const STL = (q, past) => (past && /^(?:i|jeg)$/i.ltx(q) ? "xxsmestilččuhin" : VPX("stilččuhit", QP(q), past)), SG = { __proto__: null, spring: "giđa", summer: "geasi", autumn: "čavčča", winter: "dálvvi", "vår": "giđa", sommer: "geasi", "høst": "čavčča", vinter: "dálvvi" };
    if (eng) {
      // turn the light off -> turn off the light
      B(/(?<!\p{L})(turn|turns|turned|turning|switch|switched|put) ((?:the|my|your|his|her|our|their) (?:\p{L}+ )?(?:lights?|lamps?|tv|television|radio|oven|stove|heater|heating|engine|computer|machine|music|power|phone|fan)) (on|off)(?!\p{L})/giu, (m, v, n, o) => `${/^(?:switch|put)/i.ltx(v) ? (/^s/.ltx(v) ? "turn" : "Turn") + (/ed$/i.ltx(v) ? "ed" : "") : v} ${o} ${n}`);
    }
    // laite päälle = bidjat ala, pois = jáddadit
    { const DVA = { __proto__: null, tv: "TV", "tv-en": "TV", tven: "TV", tvn: "TV", fjernsynet: "televišuvnna", television: "televišuvnna", radio: "rádio", radioen: "rádio", ovnen: "ommana", oven: "ommana", stove: "ommana", komfyren: "ommana", varmen: "liggejeaddji", heating: "liggejeaddji", heater: "liggejeaddji", heat: "liggejeaddji", varmeovnen: "liggejeaddji", computer: "dihtora", datamaskinen: "dihtora", "pc-en": "dihtora", musikken: "musihka", music: "musihka", mobilen: "mobiilla", telefonen: "telefovnna", phone: "telefovnna", motoren: "mohtora", engine: "mohtora" };
      const DR = `(?:(?:the|my|our|your) )?(${Object.keys(DVA).join("|")})(?: min| vår)?(?![\\p{L}-])`, ON = (v) => (/^(?:på|on)$/i.ltx(v)), VB = "slår|slo|slå|skrur|skrudde|skru|setter|satte|sett|turned|turns|turn|switched|switches|switch";
      text = text.lrp(new RegExp(`^(\\s*(?:please |vær så snill og )?)(?:slå|skru|sett|turn|switch|put) (på|av|on|off) ${DR}`, "iu"), (m, a, o, n) => `${a}xxsme${a.trim() ? (ON(o) ? "bija" : "jáddat") : ON(o) ? "Bija" : "Jáddat"} xxsme${DVA[low(n)]}${ON(o) ? " xxsmeala" : ""}`)
        .lrp(new RegExp(`(?<!\\p{L})(${Q}) (?:(have|has|had|har|hadde) )?(${VB}|slått) (på|av|on|off) ${DR}`, "giu"), (m, q, h, v, o, n, off, all) => { if (!h && /^\s*(?:have|has|had|har|hadde) $/iu.ltx(all.slice(0, off))) return m; if (!h && /(?<!\p{L})(?:can|could|will|would|did|should|must|may|do|does|shall|har|hadde|have|has)(?: not)? $/iu.ltx(all.slice(0, off))) return /^slått$/i.ltx(v) ? `${q} xxsme${ON(o) ? "bidjan" : "jáddadan"} xxsme${DVA[low(n)]}${ON(o) ? " xxsmeala" : ""}` : m; const p = /^(?:slo|skrudde|satte|turned|switched)$/i.ltx(v), T = ` xxsme${DVA[low(n)]}${ON(o) ? " xxsmeala" : ""}`; if (h) return `${q} ${VPX("leat", QP(q), /^ha(?:d|dde)$/i.ltx(h)).replace("xxsmeleai", "xxsmelei")} xxsme${ON(o) ? "bidjan" : "jáddadan"}${T}`; if (/^(?:slå|skru|sett)$/i.ltx(v)) return `${q} xxsme${ON(o) ? "bidjat" : "jáddadit"}${T}`; return `${q} ${VPX(ON(o) ? "bidjat" : "jáddadit", QP(q), p)}${T}`; })
        .lrp(new RegExp(`(?<!\\p{L})(can|could|will|would|should|must|to|didn['’]t|don['’]t|did|å|kan|vil|må|skal|ikke)( (?:${Q}))? (?:slå|skru|sette|turn|switch) (på|av|on|off) ${DR}`, "giu"), (m, a, q, o, n) => { const T = ` xxsme${DVA[low(n)]}${ON(o) ? " xxsmeala" : ""}`; return /^d/i.ltx(a) ? m : `${/^(?:to|å)$/i.ltx(a) ? "" : a}${q || ""}${/^(?:to|å)$/i.ltx(a) ? "" : " "}xxsme${ON(o) ? "bidjat" : "jáddadit"}${T}`; })
        .lrp(new RegExp(`^(\\s*)(have|has|had|har|hadde) (i|you|he|she|we|they|jeg|du|han|hun|vi|de|dere) (?:slått|skrudd|satt|turned|switched|xxsmebidjan|xxsmejáddadan) (på|av|on|off) ${DR}`, "iu"), (m, a, h, q, o, n) => `${a}xxsme${(/^had/i.ltx(h) ? ["Ledjen", "Ledjet", "Lei", "Leimmet", "Leiddet", "Ledje"] : ["Lean", "Leat", "Lea", "Leat", "Lehpet", "Leat"])[K(q)]}go xxsme${["mun", "don", "son", "mii", "dii", "sii"][K(q)]} xxsme${ON(o) ? "bidjan" : "jáddadan"} xxsme${DVA[low(n)]}${ON(o) ? " xxsmeala" : ""}`)
        .lrp(new RegExp(`^(\\s*)(did|do|does) (i|you|he|she|we|they) (?:turn|switch) (on|off) ${DR}`, "iu"), (m, a, d, q, o, n) => `${a}xxsme${((w) => w[0].toUpperCase() + w.slice(1))(VP(ON(o) ? "bidjat" : "jáddadit", q, /^did$/i.ltx(d)))}go ${/^you$/i.ltx(q) ? "xxsmedon" : `xxsme${["mun", "don", "son", "mii", "dii", "sii"][K(q)]}`} xxsme${DVA[low(n)]}${ON(o) ? " xxsmeala" : ""}`); }
    if (eng) {
      B(/^(\s*)at (?:long )?last,? (?=\p{L})/iu, "$1xxsmeViimmat ");
      B(/(?<!\p{L})((?:(?<!\p{L})(?:the|this|that|my|our) \p{L}+|it) )(is|was|has been|have been|were|are|will be) moved (?=(?:to|from)(?!\p{L}))/giu, (m, a, v) => `${a}${/^wa/i.ltx(v) ? "xxsmesirdojuvvui" : /^were/i.ltx(v) ? "xxsmesirdojuvvojedje" : /^will/i.ltx(v) ? "xxsmesirdojuvvo" : /^(?:are|have)/i.ltx(v) ? "are xxsmesirdojuvvon" : "is xxsmesirdojuvvon"} `);
      B(new RegExp(`(?<!\\p{L})(?<!(?:can|did|will|must|should|to|do) )(${Q}) (turns?|turned|switche[sd]|switched) on the (lights?|lamps?)(?!\\p{L})`, "giu"), (m, q, v, n) => `${q} ${VPX("cahkkehit", QP(q), /ed$/i.ltx(v))} xxsme${{ light: "čuovgga", lights: "čuovggaid", lamp: "lámppu", lamps: "lámppuid" }[low(n)]}`);
      B(/(?<!\p{L})(does|did|will) the sun (?:come|go) up(?!\p{L})/giu, "$1 the sun rise"); B(/(?<!\p{L})(a|the|my|our|this) retired (?=\p{L})/giu, (m, a) => `${/^a$/i.ltx(a) ? "" : a + " "}xxsmeealáhagas xxsmeleahkki `);
      B(/(?<!\p{L})inside (?=(?:the|my|our|his|her|their|a) (?:house|tent|cabin|car|barn|church|school|room|box|bag|shop|boat|kitchen)(?!\p{L}))/giu, (m, off, all) => (/(?<!\p{L})(?:go|goes|went|gone|going|come|comes|came|run|runs|ran|walk|walked|get|got|look|looked|put|bring|brought|carry|carried|move|moved)(?: \p{L}+){0,3} $/iu.ltx(all.slice(0, off)) ? "into " : "in "));
      { const DV = "oven|stove|cooker|tv|television|radio|light|lamp|heater|heating|engine|motor|computer|machine|washing machine|dishwasher|phone|power|electricity|fan|music";
        B(new RegExp(`(?<!\\p{L})((?:the|my|our|your|his|her|their) (?:\\p{L}+ )?(?:${DV})s?(?: is| are| was| were)(?: not| still| always| already)?) (on|off)${E2}`, "giu"), (m, a, o) => `${a} xxsme${/^on$/i.ltx(o) ? "alde" : "jáddaduvvon"}`);
        B(new RegExp(`(?<!\\p{L})((?:is|are|was|were) (?:the|my|our|your|his|her|their) (?:\\p{L}+ )?(?:${DV})s?(?: still| already)?) (on|off)(?=\\s*\\?)`, "giu"), (m, a, o) => `${a} xxsme${/^on$/i.ltx(o) ? "alde" : "jáddaduvvon"}`); }
      B(new RegExp(`(?<!\\p{L})(${Q}|(?:the|my|our) \\p{L}+) (spilled|spilt|spills|spill) (?:some |the |his |her |my )?(${LK}) (?:on|onto|over) (?:the|my|his|her|our|your) (${SK})(?!\\p{L})`, "giu"), (m, q, v, l, p) => `${q} ${STL(q, /t$|ed$/i.ltx(v))} xxsme${LIQ[low(l)]} xxsme${SPL[low(p)]}`);
      B(/(?<!\p{L})(?:the )?lightning (?:struck|hit) the (tree|house|church|mountain|barn|ground|boat|cabin|roof)(?!\p{L})/giu, (m, n) => cap(m, `xxsmeálddagas xxsmečaskkii xxsme${{ tree: "murrii", house: "vissui", church: "girkui", mountain: "várrái", barn: "návehii", ground: "eatnamii", boat: "fatnasii", cabin: "bartii", roof: "dáhkkái" }[low(n)]}`));
      B(/(?<!\p{L})(the |a |an |my |our |two |three |many |reindeer |these |those |tan |tans |tanned |tanning )(hides?)(?!\p{L})(?! (?:in|under|behind|from|when|and|me|him|it)(?!\p{L}))/giu, (m, a, h) => (/^a /i.ltx(a) ? "a xxnskinn" : /^the /i.ltx(a) ? cap(m, /s$/i.ltx(h) ? "xxnskinnene" : "xxnskinnet") : `${a}${"xxnskinn"}`));
      B(new RegExp(`(?<!\\p{L})(${Q}|(?:the|my|our) \\p{L}+) (?:(am|is|are|was|were)|['’](m|s|re)) ice[- ]fishing(?!\\p{L})(?! (?:trip|rod|hole))`, "giu"), (m, q, v) => `${q} ${VPX("bilket", QP(q), /^w/i.ltx(v || ""))}`); B(/(?<!\p{L})(go|goes|went|going|gone) ice[- ]fishing(?!\p{L})/giu, "$1 xxsmebilket"); B(/(?<!\p{L})(like|likes|liked|love|loves) ice[- ]fishing(?!\p{L})/giu, "$1 to xxsmebilket");
      B(/(?<!\p{L})(last|next|this|every|each|previous) spring(?!\p{L})(?= (?:is|was|will|has|had)(?!\p{L}))/giu, (m, a) => cap(m, `xxsme${{ last: "mannan", next: "boahtte", this: "dát", every: "juohke", each: "juohke", previous: "ovddit" }[low(a)]} xxsmegiđđa`)); B(/(?<!\p{L})(last|next|this|every|each|previous) spring(?!\p{L})/giu, (m, a) => cap(m, `xxsme${{ last: "mannan", next: "boahtte", this: "dán", every: "juohke", each: "juohke", previous: "ovddit" }[low(a)]} xxsmegiđa`));
      B(/(?<!\p{L})((?<!\p{L})(?:is|are|am|was|were)|['’](?:m|s|re))( now| already| not)? retired(?!\p{L})(?! from)/giu, "$1$2 xxsmeealáhagas"); B(/(?<!\p{L})(is|are|was|were) (?:located|situated)(?!\p{L})/giu, "$1"); B(/^(\s*where (?:is|are|was|were) [^.?!]+?) (?:located|situated)(?=\s*[?.!]|$)/iu, "$1");
      B(/(?<!\p{L})(\p{L}+) (?:(don['’]t|do not|doesn['’]t|does not|didn['’]t|did not) )?(look|looks|looked) (?:exactly |almost |just )?the same(?!\p{L})(?! (?:way|age|size|direction|place))/giu, (m, q, n, v) => { const p = low(q), past = /ed$/i.ltx(v) || /^did/i.ltx(n || ""), sg = /^(?:it|he|she|that|this|i|you)$/.ltx(p) || /s$/i.ltx(v) || /^does/i.ltx(n || ""); return `${q} ${p === "i" ? (past ? "was" : "am") : p === "you" ? (past ? "were" : "are") : sg ? (past ? "was" : "is") : past ? "were" : "are"}${n ? " not" : ""} xxsme${sg ? "seammalágan" : "seammaláganat"}`; }); B(/(?<=xxsmeseammalágan(?:at)?) as (before|then|ever)(?!\p{L})/giu, " xxsmego xxsmeovdal");
      B(/(?<!\p{L})(is|are|was|were)( all| now| already| both)? grown[- ]?up(?!\p{L})(?! (?:man|woman|person|son|daughter))/giu, (m, v, x) => `${v}${x || ""} xxsme${/^(?:are|were)$/i.ltx(v) ? "rávisolbmot" : "rávisolmmoš"}`);
      { const CH = "(?=(?:(?:the|my|your|his|her|our|their|a) )?(?:\\p{L}+ )?(?:phones?|battery|batteries|computer|laptop|car|tablet|headphones|camera|it|them)(?!\\p{L}))";
        B(new RegExp(`(?<!\\p{L})(${Q}|(?:the|my) \\p{L}+) (looked|looks|look) (up|down)(?=\\s*(?:[.,!?]|$)| (?:at|and|into|towards)(?!\\p{L}))`, "giu"), (m, q, v, d) => `${q} ${VPX("geahččat", QP(q), /ed$/i.ltx(v))} xxsme${/^up$/i.ltx(d) ? "bajás" : "vulos"}`); B(/^(\s*)look (up|down)(?=\s*[.!]|\s*$| at(?!\p{L}))/iu, (m, s, d) => `${s}xxsmeGeahča xxsme${/^up$/i.ltx(d) ? "bajás" : "vulos"}`); B(/(?<=xxsme(?:bajás|vulos)) at the (sky|ground|stars|moon|sea|floor)(?!\p{L})/giu, (m, w) => ` xxsme${{ sky: "albmái", ground: "eatnamii", stars: "nástiide", moon: "mánnui", sea: "merrii", floor: "láhttái" }[low(w)]}`); B(/(?<=xxsme(?:bajás|vulos)) at (?=\p{L})/giu, " to ");
        B(new RegExp(`(?<!\\p{L})(to|must|can|will|should) charge ${CH}`, "giu"), "$1 xxnlade "); B(/(?<!\p{L})(phone|battery|computer|laptop|car) (?:is|was) charging(?!\p{L})/giu, "$1 xxsmeláddejuvvo"); B(/^(\s*)are you charging (?=(?:the|your)(?!\p{L}))/iu, "$1do you xxnlade "); }
      B(/(?<!\p{L})from flower to flower(?!\p{L})/giu, "xxsmelieđis xxsmelieđđái"); if (/(?<!\p{L})(?:ants?|pines?|spruces?|forest|trees?|christmas)(?!\p{L})/iu.ltx(text)) B(/(?<!\p{L})(?:(?:pine|spruce) )?needles(?!\p{L})/giu, (m) => cap(m, "xxnbarnåler"));
      B(/(?<!\p{L})(?:the |a |our )?female reindeer (has|had|have)(?= (?:a|an|no|two|big|small|antlers|horns|calves|\p{L}+ (?:calf|calves|antlers))(?!\p{L}))/giu, (m, v) => cap(m, `xxsme${/^have$/i.ltx(v) ? "álduin" : "álddus"} ${/^had$/i.ltx(v) ? "was" : /^have$/i.ltx(v) ? "are" : "is"}`));
      B(/(?<!\p{L})(the |a |our )?female reindeer(?= (?:is|has|was|had|calves|calved|runs|ran|eats|lost|gave|feeds|follows|protects|stands|lies)(?!\p{L}))/giu, (m) => cap(m, "xxsmeáldu")); B(/(?<!\p{L})female reindeer(?= (?:are|have|were|calve|keep|lose|need|eat|follow)(?!\p{L}))/giu, (m) => cap(m, "xxsmeálddut")); B(/(?<!\p{L})(?:the |a )female reindeer(?!\p{L})/giu, "xxsmeálddu");
      { const CG = { __proto__: null, net: "fierbmái", nets: "firpmiide", "fishing net": "fierbmái", fence: "áidái", trap: "giellái", rope: "báddái", lasso: "suohpanii", branches: "ovssiide" }; B(new RegExp(`(?<!\\p{L})((?:the |a |an |my |our |two |three |many |some )?(\\p{L}+)) (?:(got|was|were)|(gets?|is|are)|(?:has|have) (?:got|been)) (?:caught|stuck|tangled(?: up)?|entangled) in (?:the |a |our |my )?(${Object.keys(CG).join("|")})(?!\\p{L})`, "giu"), (m, a, n, p, pr, w) => { const pl = /^(?:two|three|many|some) /i.ltx(a) || /(?<!\p{L})(?:were|are|get|have) /iu.ltx(m) && !/^(?:i|you)$/i.ltx(n) || /s$/i.ltx(n) && !/ss$/i.ltx(n), q = /^(?:i|you|he|she|it|we|they)$/i.ltx(n) ? n : pl ? "they" : "he"; return `${a} ${p ? VPX("darvánit", q, true) : pr ? VPX("darvánit", q, false) : `${/^i$/i.ltx(n) ? "am" : pl ? "are" : "is"} xxsmedarvánan`} xxsme${CG[low(w)]}`; }); }
      { const TO = { __proto__: null, it: "xxsmedan", them: "xxsmedaid", this: "xxsmedán", that: "xxsmedan", these: "xxsmedáid" }; B(/^(\s*(?:please )?)try (it|them|this|that|these) on(?!\p{L})/iu, (m, s, o) => `${s}xxsmeGeahččal ${TO[low(o)]}`); B(/(?<!\p{L})(to|can|could|may|must|should) (?:(i|you|he|she|we|they) )?try (it|them|this|that|these) on(?!\p{L})/giu, (m, a, q, o) => `${a} ${q ? q + " " : ""}try ${TO[low(o)]}`); }
      B(/(?<!\p{L})(can|could|may) (i|you|he|she|we|they) try on (?=\p{L})/giu, "$1 $2 xxnprøve "); B(/(?<!\p{L})(try|tries|tried|trying) on (?=(?:these|those|this|that|the|a|my|your|his|her|some)(?!\p{L}))/giu, "$1 "); 
      B(/(?<!\p{L})outside (?=(?:the|our|my|your|his|her|their|this|a) \p{L})/giu, (m) => cap(m, "xxnutenfor "));
      B(/(?<!\p{L})since then(?!\p{L})/giu, (m) => cap(m, "xxsmedan xxsmerájes")); B(/^(\s*)then,? (?=(?:i|you|he|she|it|we|they|the|my)(?!\p{L}))/iu, "$1xxsmeDalle "); B(/^(\s*)see you then(?=\s*[.!]|\s*$)/iu, "$1xxsmeOaidnalit xxsmedalle"); if (!/^\s*(?:ok|okay|well|all right|goodbye|bye|come|go|so|until|till)(?!\p{L})/iu.ltx(text)) B(/(?<=\p{L}+ \p{L}+ )(?<!(?:until|till|by|back|now and|just|even|and|but|than) )then(?=\s*(?:[.!?]|$))/giu, "xxsmedalle");
      B(/(?<!(?<!\p{L})all )(?<!\p{L})at once(?!\p{L})/giu, (m, off, all) => (/(?<!\p{L})(?:people|things|two|three|four|five|six|seven|many|several|all|both|both of them|\d+)(?: \p{L}+)? $/iu.ltx(all.slice(0, off)) ? "xxsmeseammás" : cap(m, "immediately"))); B(/^(\s*)do (?:it|that) later(?!\p{L})/iu, "$1xxsmeDaga xxsmedan xxsmemaŋŋel"); B(/(?<!\p{L})(will|['’]ll|to|can|could|you|must|should) phone (?=(?:again|back|you|me|him|her|them|us|the|my|tomorrow|later|tonight)(?!\p{L}))/giu, "$1 call "); B(/(?<!\p{L})by (?:chance|accident)(?!\p{L})/giu, (m) => cap(m, "xxsmesoaittáhagas")); B(/(?<!\p{L})(?:off )?by heart(?!\p{L})/giu, "xxsmebajil"); B(/(?<!\p{L})in vain(?!\p{L})/giu, (m) => cap(m, "xxsmeduššás"));
      B(/(?<!\p{L})at (?:the )?most (?=(?:a|an|one|two|three|four|five|six|seven|eight|nine|ten|twenty|fifty|a hundred|\d+)(?!\p{L}))/giu, (m) => cap(m, "xxsmeeanemusat ")); B(/(?<!\p{L})on purpose(?!\p{L})/giu, "xxsmeiešmielat"); B(/(?<!\p{L})as soon as possible(?!\p{L})/giu, (m) => cap(m, X("nu fargga go vejolaš")));
      { const GV = { __proto__: null, go: "mannat", sit: "čohkkát", sleep: "oađđit", live: "orrut", stay: "orrut", park: "parkeret", stand: "čuožžut", run: "viehkat", put: "bidjat", eat: "borrat" }; B(/(?<=(?<!\p{L})(?:is|was|have|had|has) nowhere to )(go|sit|sleep|live|stay|park|stand|run|put|eat)(?!\p{L})/giu, (m) => "xxsme" + GV[low(m)]); }
      B(/(?<!\p{L})(there (?:is|was)|(?:i|you|we|they) (?:have|had)|(?:he|she) (?:has|had)) nowhere to (?=\p{L})/giu, (m, a) => { const p = /was|had/i.ltx(a), s = low(a.split(" ")[0]); return cap(m, `${s === "there" ? "" : `xxsme${{ i: "mus", you: "dus", he: "sus", she: "sus", we: "mis", they: "sis" }[s]} `}xxsmeii xxsme${p ? "lean" : "leat"} xxsmegosage `); }); B(new RegExp(`(?<!\\p{L})(${Q}) (?:(went)|(?:go|goes|(?:am |is |are )going)) nowhere(?!\\p{L})`, "giu"), (m, q, w) => `${q} ${w ? "didn't" : /^(?:he|she|it)$/i.ltx(q) ? "doesn't" : "don't"} go xxsmegosage`); B(/^(\s*)nowhere(?=\s*[.!]|\s*$)/iu, "$1xxsmeIi xxsmegosage");
      if (!/^\s*see you/iu.ltx(text)) B(/(?<!(?<!\p{L})(?:sooner or|a|the|my|his|her) )(?<!\p{L})later(?!\p{L})(?! (?:than|on(?!\p{L})))/giu, (m) => cap(m, "xxsmemaŋŋel"));
      B(/^(\s*)at first,? (?=\p{L})/iu, "$1xxsmeÁlggos "); B(/(?<=\p{L} )at first(?=\s*(?:[.,!?]|$))/giu, "xxsmeálggos"); B(/(?<=\p{L} )at (?:long )?last(?=\s*(?:[.,!?]|$))/giu, "xxsmeviimmat");
      B(/(?<!\p{L})(is|was|are|were|live|lives|lived)( not| very| too)? far (?=from(?!\p{L}))/giu, "$1$2 xxsmeguhkkin "); B(/(?<!\p{L})(is|was|are|were) (it|the \p{L}+) far(?=\s*\?)/giu, "$1 $2 xxsmeguhkkin");
      B(/(?<!\p{L})wonderful(?!\p{L})(?! to)/giu, "xxsmeovddolaš"); B(/(?<!\p{L})all the time(?!\p{L})/giu, "xxsmeolles xxsmeáigge");
      B(/(?<!\p{L})(?<!(?:battery|batteries|phone) )(is|are|was|were)( already| now| not)? dead(?=\s*(?:[.,!?]|$)| (?:and|but|when|now)(?!\p{L}))/giu, "$1$2 xxsmejápmán"); B(/^(\s*(?:is|are|was|were) (?:the |my |your |his |her )?\p{L}+) dead(?=\s*\?)/iu, "$1 xxsmejápmán");
      if (!/(?<!\p{L})(?:sun|moon|price|prices|temperature|cost|costs|lift|word|problems?|questions?|issues?|something|anything|idea|ideas|name|matter)(?!\p{L})/iu.ltx(text)) { B(/(?<!\p{L})(came|come|comes|coming|went|go|goes|going|gone|climbed|climbs|ran|walked) (up|down)(?=\s*(?:[.,!?]|$)| (?:and|at|to|from|again|into|towards)(?!\p{L}))/giu, (m, v, d) => `${v} xxsme${/^up$/i.ltx(d) ? "bajás" : "vulos"}`); }
      B(/(?<!\p{L})(came|come|comes|coming|went|go|goes|going|gone|ran|run|walked|climbed|moved|carried it|carry it) upstairs(?!\p{L})/giu, "$1 xxsmebajit xxsmegeardái"); B(/(?<!\p{L})(came|come|comes|coming|went|go|goes|going|gone|ran|run|walked) inside(?=\s*(?:[.,!?]|$)| (?:and|when|now|again|because)(?!\p{L}))/giu, "$1 xxsmesisa");
      B(/^(\s*(?:please )?(?:don['’]t|do not|never) touch) (it|that|this)(?=\s*(?:[.,!?]|$)| (?:again|now|with|because|when|please)(?!\p{L}))/iu, (m, a, w) => `${a} xxsme${/^this$/i.ltx(w) ? "dása" : "dasa"}`);
      B(/(?<!\p{L})(?:the |a |my |our )?hens?(?= (?:lay|lays|laid|is|are|has|have|was|were|eat|eats)(?!\p{L}))/giu, (m) => cap(m, /s$/i.ltx(m) ? "xxsmevuoncát" : "xxsmevuonccis")); B(/(?<!\p{L})(lays?|laid|laying) (?:an egg|eggs)(?!\p{L})/giu, (m, v, off, all) => `xxsme${{ lay: "monnejit", lays: "monne", laid: /(?:vuonccis|(?<!\p{L})(?:the|a|it|she|my|our) (?:\p{L}*[^s\s])?) $/iu.test(all.slice(0, off)) ? "monnii" : "monnejedje", laying: "monnemin" }[low(v)]}`);
      B(/^(\s*)sit down at the table(?!\p{L})/iu, "$1xxsmeČohkkedala xxsmebeavdái"); B(/(?<!(?<!\p{L})(?:have|has|had|i|we|he|she|they|you) )(?<!\p{L})lost (?=(?:reindeer|dog|cat|calf|child|sheep|horse|puppy|boy|girl|mitten|key|calves|dogs|children|keys|mittens)(?!\p{L}))/giu, (m) => cap(m, "xxsmejávkan "));
      B(/(?<!\p{L})(?:on|at) (?:the )?top of the (?:mountain|fell|hill)(?!\p{L})/giu, (m) => cap(m, "xxsmevári xxsmečohkas")); B(/(?<!\p{L})somewhere (?=in (?:the|a|\p{L}+)(?!\p{L}))/giu, (m, off, all) => (/(?<!\p{L})(?:go|goes|going|went|move|moved|travel|travelled) $/iu.ltx(all.slice(0, off)) ? m : "xxsmemuhtin xxsmebáikkis "));
    } else {
      B(/(?<!\p{L})(høna|ei høne|en høne|fuglen|hønene|fuglene) la (?:et egg|egg)(?!\p{L})/giu, (m, a) => `${a} xxsme${/ene$/i.ltx(a) ? "monnejedje" : "monnii"}`);
      B(/^(\s*)ja da(?=\s*[.!,]|\s*$)/iu, "$1xxsmeJuo"); B(/^(\s*(?:hvor|hva|hvem) (?:er|var) \p{L}+|\s*(?:kommer|går|ser|vil|kan|har|er) (?:du|dere|han|hun|de|vi)(?: \p{L}+){0,3}) da(?=\s*\?)/iu, "$1");
      B(/(?<!\p{L})(ble|blir|er|var) flyttet (?=(?:til|fra)(?!\p{L}))/giu, (m, v, off, all) => (/(?:et|en|a) $/iu.ltx(all.slice(0, off)) ? (/^(?:er|var)$/i.ltx(v) ? `${v} xxsmesirdojuvvon ` : `xxsme${/^ble$/i.ltx(v) ? "sirdojuvvui" : "sirdojuvvo"} `) : m));
      B(/^(\s*)regn ut (?:svaret|det|dette)(?!\p{L})/iu, (m, a) => `${a}xxsmeRehkenastte xxsme${/svaret/i.ltx(m) ? "vástádusa" : "dan"}`); B(/^(\s*)regn(?= (?:på|riktig|en gang|fort|igjen)(?!\p{L}))/iu, "$1xxsmeRehkenastte");
      B(/(?<!\p{L})sol[ae]n? (går|gikk|har gått) opp(?!\p{L})/giu, (m, v) => cap(m, `xxsmebeaivi ${/^har/i.ltx(v) ? "er " : ""}xxsme${/^går/i.ltx(v) ? "badjána" : /^gikk/i.ltx(v) ? "badjánii" : "badjánan"}`)); B(/(?<!\p{L})(går|gikk) sol[ae]n? opp(?!\p{L})/giu, (m, v) => `xxsme${/^går/i.ltx(v) ? "badjána" : "badjánii"} xxsmebeaivi`);
      { const DV = "ovnen|komfyren|tv-en|tven|fjernsynet|radioen|lyset|lysene|lampa|lampen|lampene|varmen|motoren|maskinen|vaskemaskinen|oppvaskmaskinen|datamaskinen|pc-en|telefonen|mobilen|kaffetrakteren|strømmen|vifta|musikken";
        B(new RegExp(`(?<!\\p{L})((?:${DV})(?: min| mi| vår| din)?) (er|var|står|sto)( ikke| fortsatt| fremdeles| alltid| ennå)? (på|av)${E2}`, "giu"), (m, a, v, x, o) => `${a} ${/^(?:var|sto)$/i.ltx(v) ? "var" : "er"}${x || ""} xxsme${/^på$/i.ltx(o) ? "alde" : "jáddaduvvon"}`);
        B(new RegExp(`(?<!\\p{L})((?:er|var|står) (?:${DV})(?: fortsatt| fremdeles| ennå)?) (på|av)(?=\\s*\\?)`, "giu"), (m, a, o) => `${a.lrp(/^står/i, "Er")} xxsme${/^på$/i.ltx(o) ? "alde" : "jáddaduvvon"}`); }
      B(/(?<!\p{L})i like måte(?!\p{L})/giu, (m) => cap(m, "xxsmeseammá xxsmedutnje")); B(/^(\s*)hell (?:i|oppi|på) (?=(?:litt |mer |nok )?(?:vann|melk|kaffe|te|saft|olje|fløte)(?!\p{L}))/iu, "$1Hell ");
      { const FD = "(?:deigen|gryta|gryten|suppa|suppen|sausen|kaffen|teen|grøten|røra|blandingen|maten|kjelen|koppen)", ST = (v) => (/^rør$/i.ltx(v) ? "bland" : /^rørte$/i.ltx(v) ? "blandet" : /^rører$/i.ltx(v) ? "blander" : "blande"); B(new RegExp(`(?<!\\p{L})(rører|rørte|røre|rør) (?:rundt )?(?:(?:godt )?(?:i|om) )?(${FD})(?!\\p{L})(?! (?:min|din|hans|hennes))`, "giu"), (m, v, o) => cap(m, `${ST(v)} ${low(o)}`)); B(/^(\s*)rør (?=(?:godt|forsiktig|om|rundt|sammen|inn)(?!\p{L}))(?:om |rundt )?/iu, "$1Bland "); }
      B(/(?<!\p{L})(kjøttet|maten|grøten|fisken|kaka|kaken|sausen|brødet|suppa|melka) (?:(svir|brenner)|(svidde|svei|brant)|har (?:svidd|brent)) seg(?!\p{L})/giu, (m, n, a, b) => `${n} ${a ? "xxsmebuollá" : b ? "xxsmebulii" : "er xxsmebuollán"}`); B(/(?<!\p{L})(kjøttet|maten|grøten|fisken|kaka|kaken|sausen|brødet) (er|var) (?:svidd|brent)(?!\p{L})/giu, "$1 $2 xxsmebuollán");
      B(new RegExp(`(?<!\\p{L})(${Q}|barnet|gutten|jenta|mannen|dama) (sølte|søler|har sølt) (?:litt |mye )?(${LK}) (?:på|over|utover) (${SK})(?!\\p{L})`, "giu"), (m, q, v, l, p) => `${q} ${/^har/i.ltx(v) ? "har xxsmestilččuhan" : STL(q, /te$/i.ltx(v))} xxsme${LIQ[low(l)]} xxsme${SPL[low(p)]}`);
      B(/(?<!\p{L})(legg|sett|putt|la|legger|legge|putter|putte)((?: \p{L}+){1,3}) i (?:dyp)?fryseren(?!\p{L})/giu, "$1$2 xxsmegalmmiheaddjái"); B(/(?<!\p{L})(?:ut av|fra) (?:dyp)?fryseren(?!\p{L})/giu, "xxsmegalmmiheaddjis"); B(/(?<!\p{L})i (?:dyp)?fryseren(?!\p{L})/giu, "xxsmegalmmiheaddjis"); B(/(?<!\p{L})(?:dyp)?fryseren (?=(?:er|var|virker|har)(?!\p{L}))/giu, (m) => cap(m, "xxsmegalmmiheaddji "));
      B(/(?<!\p{L})lynet (?:slo|har slått) ned i (treet|huset|kirka|kirken|fjellet|låven|bakken|båten|hytta|taket)(?!\p{L})/giu, (m, n) => cap(m, `xxsmeálddagas xxsmečaskkii xxsme${{ treet: "murrii", huset: "vissui", kirka: "girkui", kirken: "girkui", fjellet: "várrái", "låven": "návehii", bakken: "eatnamii", "båten": "fatnasii", hytta: "bartii", taket: "dáhkkái" }[low(n)]}`));
      B(/(?<!\p{L})bortkom(?:men|met|ne)(?!\p{L})/giu, (m) => cap(m, "xxsmejávkan")); B(new RegExp(`(?<!\\p{L})(${Q}) (garver|garvet) (skinnet|skinnene|skinn|huder|huden)(?!\\p{L})`, "giu"), (m, q, v, o) => `${q} ${VPX("bárket", q, /t$/i.ltx(v))} xxsme${/ene$|er$/i.ltx(o) ? "náhkiid" : "náhki"}`); B(/(?<!\p{L})garvet(?!\p{L})(?= skinn|\s*(?:[.,!?]|$))/giu, "xxsmebárkejuvvon");
      B(new RegExp(`(?<!\\p{L})(${Q}|mannen|gutten|far|bestefar) (pilker|pilket|pilka)(?!\\p{L})`, "giu"), (m, q, v) => `${q} ${VPX("bilket", QP(q), !/r$/i.ltx(v))}`); B(/(?<!\p{L})((?:å|skal|vil|kan|må) (?:(?:jeg|du|vi|de|han|hun) )?)pilke(?!\p{L})/giu, "$1xxsmebilket");
      B(/(?<!\p{L})(det (?:står|er|ligger|var|sto|lå)(?: (?:en|ei|et|to|tre|mange|noen))? (?:rein|reinsdyr|elg|bil|hund|ku|sau|sauer|traktor|lastebil|buss|rev|hest|hester|reinflokk|biler|elger|kyr)) i veien(?!\p{L})/giu, "$1 xxsmegeainnus");
      B(/(?<!\p{L})i fjor (vår|sommer|høst|vinter)(?!\p{L})(?! (?:var|ble) (?:\p{L}+\s*(?:[.!?]|$)))/giu, (m, s) => cap(m, `xxsmediibmá xxsme${SG[low(s)]}`));
      B(new RegExp(`(?<!\\p{L})(${Q}|(?:dattera|datteren|sønnen|broren|søstera)(?: mi| min)?|\\p{Lu}\\p{L}+) (?:(ble)|blir) uteksaminert(?!\\p{L})`, "gu"), (m, q, p) => `${q} ${VPX("geargat", QP(q), !!p)}`); B(/(?<!\p{L})(har blitt|er) uteksaminert(?=\s*(?:[.,!?]|$)| (?:fra|i|som)(?!\p{L}))/giu, "er xxsmegeargan");
      B(/(?<!\p{L})(hosten|forkjølelsen|feberen|smerten|smertene|vondten|uværet|stormen|sykdommen|kvalmen|influensaen|hodepinen|det) (?:(går)|(gikk)|(har gått)|(vil gå))( ikke| fort| snart)? over(?=\s*(?:[.,!?]|$)| (?:i|etter|av|snart|om)(?!\p{L}))/giu, (m, n, a, b, c, d, x) => { const g = /ikke/i.ltx(x || ""), pl = /ene$/i.ltx(n), y = g ? "" : x || ""; return `${n} ${a ? (g ? "xxsmeii xxsmemana" : pl ? "xxsmemannet" : "xxsmemanná") : b ? (g ? "xxsmeii xxsmemannan" : pl ? "xxsmemanne" : "xxsmemanai") : c ? "er xxsmemannan" : "xxsmemanná"}${y} xxsmebadjel`; });
      B(new RegExp(`(?<!\\p{L})(${Q}|elevene|barna|barnet|eleven|læreren) (regner|regnet)(?! (?:med|på|oss|dem|seg|for)(?!\\p{L}))`, "giu"), (m, q, v) => `${q} ${VPX("rehkenastit", QP(q), /t$/i.ltx(v))}`); B(/(?<=xxsmerehkenast\p{L}* )(ut|feil|riktig)(?!\p{L})/giu, (m) => (/^ut$/i.ltx(m) ? "" : /^feil$/i.ltx(m) ? "xxsmeboastut" : "xxsmeriekta"));
      B(/(?<=xxsmerehkenast\p{L}* +)svaret(?!\p{L})/giu, "xxsmevástádusa");
      if (/^\s*(?!kom |hva |hvor |hvorfor |hvem |ha |ja |nei |så |ok |greit |bra )\p{L}+ (?:\p{L}+ )?(?:var|hadde|kunne|ville|gikk|kom|fikk|så|sov|bodde|\p{L}+(?:te|de|et))(?!\p{L})/iu.ltx(text)) B(/(?<=\p{L} )(?<!(?:nå og|enda|hva) )da(?=\s*(?:[.!]|$))/giu, "xxsmedalle"); B(/^(\s*hva (?:gjør|gjorde|skjer|skjedde|sa) (?:(?:jeg|du|vi|de|han|hun|dere) )?)da(?=\s*\?)/iu, "$1xxsmedalle");
      B(/(?<!\p{L})på nytt(?!\p{L})(?! (?:hus|sted|kontor|år|språk))/giu, (m) => cap(m, "xxsmeođđasit")); B(/(?<!\p{L})(?:et )?sted (?=her(?!\p{L}))/giu, "xxsmemuhtin xxsmebáikkis "); B(/(?<!\p{L})et (?:eller annet )?sted (?=(?:i|på|ved|der) ?)/giu, (m, off, all) => (/(?<!\p{L})(?:til|dra|reise|gå|kjøre) $/iu.ltx(all.slice(0, off)) ? m : "xxsmemuhtin xxsmebáikkis "));
      B(/(?<!(?<!\p{L})(?:et|en|den|det|de|før eller|noe) )(?<!\p{L})(?:senere|seinere)(?!\p{L})(?! (?:enn|tid|år|gang))/giu, (m) => cap(m, "xxsmemaŋŋel")); B(/(?<!\p{L})(vi|de) snakkes(?!\p{L})/giu, "$1 snakker");
      B(/(?<!\p{L})(er|var)( ikke| fortsatt| litt| helt| ennå)? (rå|rått|råe)(?=\s*(?:[.,!?]|$)| (?:og|i|inni|ennå)(?!\p{L}))/giu, (m, v, x, w, off, all) => `${v}${x || ""} xxsme${/råe$/i.ltx(w) || /(?:ene|de|egga|bærene) $/iu.ltx(all.slice(0, off)) ? "njuoskasat" : "njuoskkas"}`); B(/^(\s*(?:er|var) \p{L}+) (?:rå|rått)(?=\s*\?)/iu, "$1 xxsmenjuoskkas"); B(/(?<!\p{L})rå (?=(?:fisk|egg|kjøtt|laks|løk|poteter|grønnsaker)(?!\p{L}))/giu, (m) => cap(m, "xxsmenjuoska "));
      B(/(?<!(?<!\p{L})(?:han|hun|jeg|du|vi|dere|gutten|jenta|mannen|kvinnen|dattera|sønnen|eleven) )(?<!\p{L})(er|var)( ikke| veldig| helt| allerede| nesten)? (?:moden|modent|modne)(?!\p{L})(?! (?:mann|kvinne|for|mennesk))/giu, "$1$2 xxsmeláddan"); B(/^(\s*(?:er|var) (?!han|hun|du)\p{L}+) (?:moden|modent|modne)(?=\s*\?)/iu, "$1 xxsmeláddan");
      B(/(?<!\p{L})(er|var|lå|ligger)( allerede| nå| ikke)? død(?:e|t)?(?=\s*(?:[.,!?]|$)| (?:og|men|nå|i|på|da|når|av)(?!\p{L}))/giu, "$1$2 xxsmejápmán"); B(/^(\s*(?:er|var) \p{L}+) død(?:e)?(?=\s*\?)/iu, "$1 xxsmejápmán");
      B(/(?<!(?<!\p{L})(?:han|hun|jeg|du|vi|dere) )(?<!\p{L})(er|var|blir|ble|smaker)( ikke| veldig| ganske| så| litt| for)? (dårlig|dårlige)(?=\s*(?:[.,!?]|$)| (?:og|men|i|på|når|her)(?!\p{L}))/giu, (m, v, x, w, off, all) => (/(?<!\p{L})(?:gutten|jenta|mannen|barnet|mor|far|bestemor|bestefar|kona|sikten|syn|hørsel|helse|hukommelse|synet|hørselen|hjertet|helsa|helsen|hukommelsen|ryggen|isen|samvittigheten|økonomien)(?: (?:min|mi|mitt|din|di|ditt|hans|hennes|vår|vårt|deres))? $/iu.ltx(all.slice(0, off)) ? m : `${v}${x || ""} xxsme${/e$/i.ltx(w) || /ene $/iu.ltx(all.slice(0, off)) ? "fuonit" : "fuotni"}`));
      B(/(?<!\p{L})(er|var)( alltid| veldig| litt| så| ganske)? (uheldig|uheldige)(?=\s*(?:[.,!?]|$)| (?:og|i|med|igjen|som)(?!\p{L}))/giu, (m, v, x, w, off, all) => (/(?<!\p{L})det $/iu.ltx(all.slice(0, off)) ? m : `${v}${x || ""} xxsme${/e$/i.ltx(w) ? "lihkuheamit" : "lihkuheapme"}`));
      B(/(?<!\p{L})(er|var|blir|ble)( veldig| litt| ganske| så| for| ikke)? (?:innviklet|innvikla)(?!\p{L})/giu, "$1$2 xxsmemohkkái"); B(/(?<!\p{L})(?:en |et )?(?:innviklet|innviklede) (?=\p{L})/giu, (m) => cap(m, "xxsmemohkkás ")); B(/(?<!\p{L})(den|det) (er|var)( veldig| ganske| litt| helt| så)? sløvt?(?=\s*(?:[.,!?]|$))/giu, "$1 $2$3 xxsmebasttoheapme");
      B(/(?<!\p{L})hele tid(?:a|en)(?!\p{L})/giu, (m) => cap(m, "xxsmeolles xxsmeáigge")); if (!/(?<!\p{L})(?:sola|solen|månen|priser?|prisene|temperaturen|trappa|det|laks|laksen|laksene|fisken|fiskene|ørreten|ørretene|røya|sjøørreten) /iu.ltx(text)) B(/(?<!\p{L})(gikk|går|gå|løp|løper|kom|ser|så) (opp)(?=\s*(?:[.,!?]|$)| (?:på|mot|i|og|dit)(?!\p{L}))/giu, "$1 xxsmebajás");
      B(new RegExp(`(?<!\\p{L})(${Q}) (ser|så) xxsmebajás`, "giu"), (m, q, v) => `${q} ${VPX("geahččat", q, !/r$/i.ltx(v))} xxsmebajás`); B(new RegExp(`(?<!\\p{L})(${Q}) (ser|så) framover(?!\\p{L})`, "giu"), (m, q, v) => `${q} ${VPX("geahččat", q, !/r$/i.ltx(v))} xxsmeovddosguvlui`); B(/(?<!\p{L})se fram(?:over)?(?=\s*(?:[.,!?]|$))/giu, "xxsmegeahččat xxsmeovddosguvlui");
      B(/(?<!(?<!\p{L})(?:helt|ganske|like|så|for|og|trygt|det er|det var) )(?<!\p{L})sikkert(?!\p{L})/giu, "xxsmesihkkarit"); B(/(?<!\p{L})(det (?:er|var)) sikkert (?=\p{L})/giu, "$1 xxsmesihkkarit "); B(/(?<!\p{L})(?:sannsynligvis|trolig|antakelig|antagelig)(?!\p{L})/giu, (m) => cap(m, "xxsmejáhkkimis"));
      B(/(?<!\p{L})(kom|kommer|kom alltid|begynner|begynte|starter|startet|går|gikk) presis(?=\s*(?:[.,!?]|$))/giu, "$1 xxsmeáiggil"); B(/(?<!\p{L})presis (?=(?:klokka|kl|klokken|ett|to|tre|fire|fem|seks|sju|åtte|ni|ti|elleve|tolv)(?!\p{L}))/giu, "xxsmejuste ");
      B(/(?<!\p{L})(han|hun|jeg|du|vi|dere|mannen|gutten|jenta|kvinnen|far|broren min|faren min|reinen|bjørnen|hesten|hunden) (er|var|ble|blir)( veldig| så| ganske| ikke)? (sterk|sterke)(?=\s*(?:[.,!?]|$)| (?:og|nok|som|men)(?!\p{L}))/giu, (m, q, v, x, w) => `${q} ${v}${x || ""} xxsme${/e$/i.ltx(w) ? "gievrrat" : "gievra"}`);
      B(/(?<!\p{L})(høna|hønene|høner|høns|ei høne) (legger|la) egg(?!\p{L})/giu, (m, n, v) => `${n} xxsme${/^la$/i.ltx(v) ? (/^(?:høna|ei)/i.ltx(n) ? "monnii" : "monnejedje") : /^(?:høna|ei)/i.ltx(n) ? "monne" : "monnejit"}`); B(/(?<!\p{L})((?:reinen|reinene|kalvene|flokken|kalven) (?:er|var|løper|står|sto|går|løp|beiter)) i gjerdet(?!\p{L})/giu, "$1 xxsmegárddis"); B(/(?<!\p{L})på toppen av (?:fjellet|åsen)(?!\p{L})/giu, (m) => cap(m, "xxsmevári xxsmečohkas"));
    }
  }
  // Neljäskolmatta sarja (28.12.): vielä kylmä, meni rikki, ajaa poroja, vietti yön, haukkuu vieraille, ei tarvitse mennä
  { const VPX = (lemma, q, past) => `xxsme${VP(lemma, q, past)}`, QP = (q) => (/^(?:i|you|he|she|it|we|they|jeg|du|han|hun|vi|dere|de|den|det)$/i.ltx(q) ? q : /(?:ene|s)$/i.ltx(q) && !/ss$/i.ltx(q) ? "they" : "he");
    const Q = "i|you|he|she|it|we|they|jeg|du|han|hun|vi|dere|de";
    if (eng) {
      B(/(?<!\p{L})still (?:very |quite )?cold(?!\p{L})/giu, (m, off, all) => (/(?<!\p{L})(?:clothes|hands|feet|fingers|rooms|houses|nights|mornings|toes|we|they|potatoes) (?:are|were) $/iu.ltx(all.slice(0, off)) ? "still xxsmegalbmasat" : "still xxsmegalmmas"));
      { const BR = { __proto__: null }; for (const w of ["cup", "glass", "plate", "bowl", "window", "mirror", "vase", "bottle", "mug", "jar", "dish", "screen", "egg"]) BR[w] = "cuovkan"; for (const w of ["line", "fishing line", "rope", "string", "thread", "chain", "cord", "wire", "strap", "lasso", "net"]) BR[w] = "boatkan"; for (const w of ["car", "phone", "computer", "machine", "washing machine", "tv", "engine", "snowmobile", "bike", "radio", "watch", "clock", "printer", "camera", "toy", "chair", "lamp"]) BR[w] = "billašuv";
        const N = Object.keys(BR).sort((a, b) => b.length - a.length).join("|"), P = (w, p) => (BR[w] === "billašuv" ? (p ? "billašuvve" : "billašuvai") : BR[w] + (p ? "edje" : "ii")), PP = (w) => (BR[w] === "billašuv" ? "billašuvvan" : BR[w] + "an");
        B(new RegExp(`(?<!\\p{L})((?:the|my|our|his|her|a|your|one|their) (?:\\p{L}+ )?(${N}))(s|es)?((?: fell(?: down| off the table| on the floor| to the floor)?)? (?:and )?)(broke|has broken|have broken)(?: down)?(?=\\s*(?:[.,!?]|$)| (?:yesterday|today|again|when|and|in|into|last)(?!\\p{L}))`, "giu"), (m, a, w, p, mid, v) => `${a}${p || ""}${mid}${/^broke$/i.ltx(v) ? "" : p ? "are " : "is "}xxsme${/^broke$/i.ltx(v) ? P(low(w), !!p) : PP(low(w))}`); }
      B(/(?<!\p{L})(fishing line)(?!\p{L})/giu, "line"); B(/(?<!\p{L})(?:the |my |our )?line (?=(?:is )?xxsmeboatkan)/giu, (m) => cap(m, "xxsmesiibma "));
      B(/(?<!\p{L})(my|his|her|the) (arm|leg|finger|hand|foot|nose) broke(?=\s*[.,!?]|$)/giu, "$1 $2 xxsmedoddjui");
      B(/(?<!\p{L})sea ?gulls(?!\p{L})/giu, (m) => cap(m, "eagles")); B(/(?<!\p{L})(?:the )?sea ?gull(?!\p{L})/giu, (m) => `${/^the/i.ltx(m) ? cap(m, "the ") : ""}xxnmåse`);
      B(/(?<!\p{L})(cat|dog|fox|owl|eagle|wolf|bear|hawk|lynx|wolverine) (?:has )?caught (?!a cold)/giu, "$1 xxsmedohppii "); B(/(?<=(?:have|has|had|['’]ve) )caught a cold(?!\p{L})/giu, "xxnfått a cold"); B(/(?<!\p{L})(caught|catch|catches|catching) a cold(?!\p{L})/giu, (m, v) => `${/^caught/i.ltx(v) ? "got" : /s$/i.ltx(v) ? "gets" : "get"} a cold`);
      B(new RegExp(`(?<!\\p{L})(${Q}|(?:the|my|our) \\p{L}+) (?:(drove)|(?:am |is |are )?(drive|drives|driving)) (?:the |our |their )?(reindeer(?: herd)?|herd)(?!\\p{L})`, "giu"), (m, q, a, b, o) => `${q} ${VPX("vuojehit", QP(q), !!a)} xxsme${/herd/i.ltx(o) ? "ealu" : "bohccuid"}`);
      B(/(?<!\p{L})(?:the )?salmon (enters|enter|entered|is entering|are entering|goes up|swims up|swam up|go up|went up) (?:the )?(?:rivers?)(?!\p{L})/giu, (m, v) => cap(m, `xxsmeluossa xxsme${/^(?:entered|swam|went)/i.ltx(v) ? "badjánii" : "badjána"} xxsmejohkii`)); B(/(?<!\p{L})(ship|boat|ferry) (enters|entered|is entering) the harbou?r(?!\p{L})/giu, (m, n, v) => `${n} ${/^entered/i.ltx(v) ? "xxsmebođii" : "xxsmeboahtá"} xxsmehápmanii`);
      B(/(?<!\p{L})(birch(?:es)?|trees?|grass|forest|woods|hills?|fields?|leaves|meadows?) (turns?|turned|becomes?|became|is turning|are turning) green(?!\p{L})/giu, (m, n, v) => { const p = /(?:es|s)$/i.ltx(n) && !/grass$/i.ltx(n); return `${n} xxsme${/ed$|became/i.ltx(v) ? (p ? "runiidedje" : "runiidii") : p ? "runiidit" : "runiida"}`; });
      B(/(?<!\p{L})(spent|spend|spends|spending) the night(?!\p{L})/giu, (m, v) => ({ spent: "xxnovernattet", spend: "xxnovernatte", spends: "xxnovernatter", spending: "xxnovernatter" }[low(v)]));
      B(new RegExp(`(?<!\\p{L})(${Q}|(?:the|my|our) \\p{L}+) spent (?=(?:the |a |an |all |two |three |four |five |ten |many |several |last |his |her |my |our |their |whole |most of |\\d+ )*(?:summer|winter|autumn|spring|weekend|evening|day|days|week|weeks|month|months|year|years|holiday|holidays|christmas|easter|hours?|childhood)(?!\\p{L}))(?![^.!?]*\\p{L}+ing(?!\\p{L}))`, "giu"), (m, q) => `${q} ${VPX("leat", QP(q), true).replace("leai", "lei")} `);
      B(/(?<!\p{L})(spent|spend|spends)(?= [^.!?]*(?:money|kroner|euros|dollars|salary))/giu, (m, v, off, all) => (/^spent/i.ltx(v) ? (/(?:have|has|had|['’](?:ve|d))(?: already| just)? $/iu.ltx(all.slice(0, off)) ? "used" : /(?<!\p{L})(?:i|you|he|she|we|they|who|(?:the|my|his|her|our) \p{L}+) $/iu.ltx(all.slice(0, off)) ? "xxnbrukte" : v) : { spend: "use", spends: "uses" }[low(v)]));
      B(/(?<!\p{L})(?:a |any )?(?:bigger|larger) size(?!\p{L})/giu, (m, off, all) => (/(?<!\p{L})(?:have|has|got|is there|there is) $/iu.ltx(all.slice(0, off)) || /have/i.ltx(all.slice(0, off)) ? "a xxsmestuorit xxsmesturrodat" : "xxsmestuorit xxsmesturrodaga")); B(/(?<!\p{L})(?:the )?reindeer herding district(?!\p{L})/giu, (m) => cap(m, "xxsmeorohat"));
      B(/(?<!\p{L})(sniffs?|sniffed|(?:is|are) sniffing) (?:at )?(?=\p{L})/giu, (m, v) => (/ed$/i.ltx(v) ? "xxnsnuste " : "xxnsnuser "));
      B(/(?<!\p{L})(mosquitoes|insects|flies|midges|bugs)( (?:are|were|always|really|often))? (bother|bothered|bothering)(?!\p{L})/giu, (m, n, x, v) => `${n} ${/ed$/i.ltx(v) || /were/i.ltx(x || "") ? "xxnplaget" : "xxnplager"}`);
      B(/(?<!\p{L})(don['’]t|do not) bother (?=(?:me|him|her|us|them|the)(?!\p{L}))/giu, (m) => cap(m, "xxsmeale xxsmemuosehuhte ")); B(/(?<!\p{L})(\p{L}+) (bothers|bothered) (?=(?:me|him|her|us|them|the)(?!\p{L}))/giu, (m, n, v) => (/^(?:it|that|what|nothing)$/i.ltx(n) ? m : `${n} ${/ed$/i.ltx(v) ? "xxsmemuosehuhtii" : "xxsmemuosehuhttá"} `));
      B(new RegExp(`(?<!\\p{L})(${Q}|(?:the|my|our) \\p{L}+) slipped(?=\\s*(?:[.,!?]|$)| (?:on|and|in|when|yesterday)(?!\\p{L}))`, "giu"), (m, q) => `${q} ${VPX("njaláhastit", QP(q), true)}`);
      B(/^(\s*)(?:please )?stop here(?!\p{L})/iu, "$1xxsmeBisán xxsmedása"); B(/(?<!\p{L})((?:has to|have to|must|should) )be (?:picked up|collected|fetched)(?!\p{L})/giu, "$1xxsmevižžojuvvot");
      B(/(?<!\p{L})(barks?|barked|barking) at (?=\p{L})/giu, "$1 to "); B(/(?<!\p{L})tired of (his|her|my|our|their|your) job(?!\p{L})/giu, (m, p) => `tired of xxsme${{ his: "iežas", her: "iežas", my: "iežan", our: "iežamet", their: "iežaset", your: "iežat" }[low(p)]} xxsmebargui`);
    } else {
      B(/(?<!\p{L})(slipper|slapp) å (?=\p{L})/giu, (m, v) => (/^slapp/i.ltx(v) ? "trengte ikke å " : "trenger ikke å ")); B(/(?<!\p{L})(slipper|slapp) (jeg|du|han|hun|vi|dere|de) å (?=\p{L})/giu, (m, v, q) => cap(m, `${/^slapp/i.ltx(v) ? "trengte" : "trenger"} ${q} ikke å `));
      B(/(?<!\p{L})(hunden|hundene|bikkja|bikkjene) gjør(?=\s*(?:[.!?]|$)| på(?!\p{L})| hele)/giu, "$1 bjeffer"); B(/(?<!\p{L})(bjeffer|bjeffet|bjeffe|gjødde) (?:på|mot) (?=\p{L})/giu, "$1 til "); B(/(?<=bjeff\p{L}+ til )fremmede(?=\s*(?:[.,!?]|$))/giu, "ukjente mennesker");
      B(/(?<!\p{L})(hvem|noen|han|hun|jeg|vi|de) (banker|banket|banka)(?: på)?(?=\s*(?:[.,!?]|$)| (?:på|nå|igjen|der)(?!\p{L}))/giu, (m, q, v) => `${q} ${VPX("skoalkalit", /^(?:hvem|noen)$/i.ltx(q) ? "han" : q, !/r$/i.ltx(v))}`);
      B(/(?<!\p{L})((?:rommet|huset|kjøkkenet|stua|leiligheten|hytta|kontoret|klasserommet|været|det)(?: \p{L}+)? (?:er|var|blir)[^.!?]*?(?:,? men|,? og| veldig| ganske| så| både)) lyst(?=\s*(?:[.,!?]|$)| og(?!\p{L}))/giu, "$1 xxsmečuovgat");
      B(new RegExp(`(?<!\\p{L})(${Q}|(?:gjeterne|folket)) (driver|drev) (?:(?:reinen|reinene|rein|reinsdyrene)|(reinflokken|flokken))(?: (inn i gjerdet|til gjerdet|inn i gjerde))?(?=\\s*(?:[.,!?]|$)| (?:til|mot|inn|ut|over|ned|opp|fra|i|om)(?!\\p{L}))`, "giu"), (m, q, v, fl, g) => `${q} ${VPX("vuojehit", QP(q), /^drev/i.ltx(v))} xxsme${fl ? "ealu" : "bohccuid"}${g ? " xxsmegárdái" : ""}`);
      B(/(?<!\p{L})(snøret|tauet|lina|linen|tråden|kjettingen|repet|strengen) (røk|ryker|har røket)(?!\p{L})/giu, (m, n, v) => `${n} ${/^røk/i.ltx(v) ? "xxsmeboatkanii" : /^ryker/i.ltx(v) ? "xxsmeboatkana" : "er xxsmeboatkanan"}`);
      { const G = "koppen|glasset|tallerkenen|vinduet|ruta|speilet|vasen|flaska|flasken|bollen|kruset", M = "bilen|telefonen|datamaskinen|maskinen|vaskemaskinen|tv-en|motoren|snøscooteren|skuteren|sykkelen|klokka|radioen|stolen"; B(new RegExp(`(?<!\\p{L})((?:${G}|${M})(?: min| mi| sin| vår| hans| hennes)?(?: falt(?: ned| på gulvet)?)?(?: og)?) (gikk|har gått|er) i stykker(?!\\p{L})`, "giu"), (m, a, v) => { const g = new RegExp(`(?<!\\p{L})(?:${G})(?!\\p{L})`, "iu").ltx(a); return /^gikk/i.ltx(v) ? `${a} xxsme${g ? "cuovkanii" : "billašuvai"}` : `${a} er xxsme${g ? "cuovkanan" : "billašuvvan"}`; }); }
      B(/(?<!\p{L})(snuser|snuste|snuse|lukter|ligger|lå|sitter|satt|sover|sov|falt|faller) på bakken(?!\p{L})/giu, (m, v) => (/^(?:snus|lukt)/i.ltx(v) ? `${v} på xxsmeeatnama` : /^fal/i.ltx(v) ? `${v} xxsmeeatnamii` : `${v} xxsmeeatnamis`));
      B(/(?<!(?<!\p{L})(?:jeg|du|han|hun|vi|dere|de|har|hadde|er|blir|ble|far|mor) )(?<!\p{L})tørket (kjøtt|fisk|reinkjøtt)(?=( er| var| smaker)?)/giu, (m, w, v, off, all) => { const ob = /(?<!\p{L})(?:spiser|spiste|spise|kjøpte|kjøper|liker|har spist|lager|laget|selger|solgte|med) $/iu.ltx(all.slice(0, off)); return cap(m, `xxsmegoike${/fisk/i.ltx(w) ? (ob ? "guoli" : "guolli") : ob ? "bierggu" : "biergu"}`); });
      B(/(?<!\p{L})med kontanter(?!\p{L})/giu, "xxsmereaidaruđain"); B(/(?<!\p{L})(betaler?|betalte|betalt) (?:du |jeg |vi )?kontant(?!\p{L})/giu, (m) => m.lrp(/kontant$/i, "xxsmereaidaruđain")); B(/(?<!\p{L})kontanter(?!\p{L})/giu, "xxsmereaidaruhta");
      B(/^(\s*)stopp her(?!\p{L})/iu, "$1xxsmeBisán xxsmedása"); B(/^(\s*)(?:fyll|hell) (?:bensin|diesel) på (?=\p{L})/iu, "$1xxsmeDáŋke "); B(/^(\s*xxsmeDáŋke) bilen(?!\p{L})/u, "$1 xxsmebiilla");
      { const PX = { __proto__: null, min: "iežan", mi: "iežan", mitt: "iežan", sin: "iežas", si: "iežas", sitt: "iežas", din: "iežat", ditt: "iežat", "vår": "iežamet" }; B(/(?<!\p{L})lei av jobben (min|sin|din|vår)(?!\p{L})/giu, (m, p) => `lei av xxsme${PX[low(p)]} xxsmebargui`); }
    }
  }
  // Kolmaskolmatta sarja (28.12.): loppui, saapui perille, pitää viedä, kylmenee, naulaan, odotti tunnin, lähtee talosta, väärin, rengas puhkesi, mutkainen
  { const VPX = (lemma, q, past) => `xxsme${VP(lemma, q, past)}`;
    if (eng) {
      B(/(?<!\p{L})tyre(s?)(?!\p{L})/giu, (m, s) => cap(m, `tire${s}`));
      const RO = "food|money|cash|time|coffee|milk|water|fuel|petrol|gas|diesel|battery|luck|firewood|wood|paper|sugar|bread|patience|butter|salt|beer|tea|medicine|oil|ammunition|supplies";
      B(new RegExp(`(?<!\\p{L})((?:the |our |my |his |her |their |your )?(${RO})) (ran|runs|is running|are running|has run|have run|had run|will run) out(?=\\s*(?:[.,!?]|$)| (?:yesterday|today|soon|quickly|before|after|in|on|at|again|and)(?!\\p{L}))`, "giu"), (m, a, n, v) => { const p = /^supplies$/i.ltx(n); return `${a} ${/^(?:has|have)/i.ltx(v) ? "is xxsmenohkan" : /^had/i.ltx(v) ? "was xxsmenohkan" : /^ran/i.ltx(v) ? (p ? "xxsmenohke" : "xxsmenogai") : p ? "xxsmenohket" : "xxsmenohká"}`; });
      { const PV = { __proto__: null, written: "čállojuvvot", washed: "bassojuvvot", done: "dahkkojuvvot", closed: "giddejuvvot", paid: "máksojuvvot", repaired: "divvojuvvot", fixed: "divvojuvvot", fed: "borahuvvot", painted: "málejuvvot", cooked: "vuššojuvvot", eaten: "borrojuvvot", cut: "čuhppojuvvot", opened: "rahppojuvvot", sent: "sáddejuvvot", sold: "vuvdojuvvot", bought: "ostojuvvot", moved: "sirdojuvvot", read: "lohkkojuvvot", counted: "lohkkojuvvot", marked: "merkejuvvot", built: "huksejuvvot", charged: "láddejuvvot", stopped: "bissehuvvot", changed: "rievdaduvvot", made: "ráhkaduvvot", dried: "goikaduvvot", returned: "máhcahuvvot" }, MOD = "(?<!\\p{L})(has to|have to|must|should|can|needs to|need to|had to) be ";
        B(new RegExp(`${MOD}(?:taken|given|brought) back(?!\\p{L})`, "giu"), "$1 xxsmemáhcahuvvot"); B(new RegExp(`${MOD}(?:taken|carried) out(?!\\p{L})`, "giu"), "$1 xxsmedolvojuvvot out");
        B(new RegExp(`${MOD}(${Object.keys(PV).join("|")})(?!\\p{L})(?! (?:with|up|off)(?!\\p{L}))`, "giu"), (m, v, p) => `${/^need/i.ltx(v) ? "must" : v} xxsme${PV[low(p)]}`); }
      { const CM = { __proto__: null, colder: "kaldere", warmer: "varmere", hotter: "varmere", longer: "lengre", shorter: "kortere", better: "bedre", worse: "verre", darker: "mørkere", lighter: "lysere", brighter: "lysere", older: "eldre", bigger: "større", larger: "større", smaller: "mindre", stronger: "xxsmegievrrat", weaker: "svakere", heavier: "tyngre", higher: "høyere", thinner: "tynnere", thicker: "tykkere", drier: "tørrere", wetter: "våtere", cheaper: "billigere", easier: "lettere", harder: "vanskeligere", taller: "høyere", richer: "rikere", younger: "yngre" };
        B(new RegExp(`(?<!\\p{L})(?:(is|are|am|was|were)( still| already| slowly)? getting|(gets?)|(got)|(becomes?)|(became)) (${Object.keys(CM).join("|")})(?! and \\p{L}+er(?!\\p{L}))(?=\\s*(?:[.,!?]|$)| (?:every|and|now|in|day|than|each|all|again|today|after)(?!\\p{L}))`, "giu"), (m, a, x, b, c, d, e, w) => /^stronger$/i.ltx(w) && /(?<!\p{L})wind(?!\p{L})/iu.ltx(text) ? m : `${/^(?:was|were)$/i.ltx(a || "") || c || e ? "xxnble" : "xxnblir"}${x || ""} ${/^xx/.ltx(CM[low(w)]) ? "" : "xxn"}${CM[low(w)]}`); }
      B(/(?<!\p{L})(waited|wait|waiting|waits) (?:for )?((?:an?|one|two|three|four|five|six|ten|fifteen|twenty|thirty|many|several|half an|\d+) (?:hours?|minutes?|days?|weeks?|months?|years?)) for ((?:(?:the|a|an|my|our|his|her|your) )?\p{L}+)(?=\s*(?:[.,!?]|$)| (?:yesterday|today|and|in|at|but)(?!\p{L}))/giu, "$1 for $3 $2");
      B(/(?<!\p{L})(i|you|he|she|we|they|(?:the|my|his|her|our) \p{L}+) (?:am |is |are )(?:just |now )?leaving (?=(?:the|my|our|his|her|your|this) (?:house|harbou?r|village|town|city|island|room|shop|school|hotel|cabin|country|office|station|airport|building|party|farm|car|camp|port)(?!\p{L}))/giu, (m, q) => `${q} ${VPX("guođđit", q, false)} `); B(/(?<!\p{L})(the \p{L}+) leaves (?=the (?:harbou?r|port|station|island))/giu, "$1 xxsmeguođđá ");
      B(/^(\s*)wrong(?=\s*[.,!])/iu, "$1xxsmeBoastut"); B(/(?<!\p{L})(?:the |a )?wrong answer(s?)(?!\p{L})/giu, (m, s) => cap(m, s ? "xxsmeboasttu xxnsvarene" : "xxsmeboasttu xxnsvar"));
      B(/(?<!\p{L})(died|die|dies|married|marry|started|left home|moved out) (very |too )?young(?=\s*(?:[.,!?]|$)| (?:and|in|of)(?!\p{L}))/giu, (m, v, h) => `${v} ${h || ""}xxsmenuorran`); B(/(?<!\p{L})out loud(?!\p{L})/giu, "loudly");
      B(/(?<!\p{L})(?:the )?tires? (?:has |have )?(?:went|gone|burst|blew|popped|blown)(?: flat| out)?(?=\s*(?:[.,!?]|$)| (?:yesterday|today|on|and|when|again|in)(?!\p{L}))/giu, (m) => cap(m, /ha(?:s|ve) /i.ltx(m) ? "xxsmedeahkka is xxsmeráigánan" : "xxsmedeahkka xxsmeráigánii")); B(/(?<!\p{L})(have|has|had|got|get|with) a flat(?: tire)?(?=\s*(?:[.,!?]|$)| (?:yesterday|today|on|and|when|again|in)(?!\p{L}))/giu, (m, v) => (/flat$/i.ltx(m) && !/(?<!\p{L})(?:car|bike|bicycle|bus|truck|tire)(?!\p{L})/iu.ltx(text) ? m : `${v} a xxsmeráigánan xxsmedeahkka`)); B(/(?<!\p{L})(become|becoming|became|be) a sailor(?!\p{L})/giu, "$1 xxsmemearraolmmožin");
      B(/(?<!\p{L})((?:road|river|path|trail|track|street|stream|stairs) (?:is|was)(?: very| quite| so| long and| narrow and)?) winding(?!\p{L})/giu, "$1 xxsmemoalkái"); B(/(?<!\p{L})winding (?=(?:road|river|path|trail|track|street|stream)(?!\p{L}))/giu, (m) => cap(m, "xxsmemoalkás ")); B(/(?<!\p{L})(road|river|path|trail|track) winds (?=\p{L})/giu, "$1 goes ");
      B(/(?<!\p{L})sledge(s?)(?!\p{L})(?! ?hammer)/giu, (m, s) => cap(m, s ? "xxnsledene" : "xxnsleden")); B(/(?<!\p{L})(is|are|was|were) full of (?:fire)?wood(?!\p{L})/giu, "$1 xxsmedievva xxsmemuoraid");
      B(/(?<!\p{L})(dig|digs|dug|digging) for (?=(?:lichen|roots|worms|food|gold|water|potatoes)(?!\p{L}))/giu, "$1 "); B(/(?<!\p{L})sailor(?!\p{L})/giu, "xxnsjømann");
      B(/(?<!\p{L})(?:could|can) be seen(?!\p{L})/giu, (m) => (/^could/i.ltx(m) ? "xxsmeoidnui" : "xxsmeoidno"));
      { const T3 = { __proto__: null, two: "guovtte", three: "golmma", four: "njealji", five: "viđa", ten: "logi" }; B(/(?<!\p{L})(two|three|four|five|ten) times (?=(?:better|bigger|larger|more|longer|faster|smaller|higher|cheaper|stronger|heavier|worse|older)(?!\p{L}))/giu, (m, n) => `xxsme${T3[low(n)]} xxsmegeardde `); }
      B(/(?<!\p{L})((?:the |a |my |our )?(?:company|boss|firm|factory|owner|manager|director|school|bank|shop|ceo|he|she|they|we|i)) fired (?=(?:(?:the|my|his|her|our|their|a|an|two|three|four|five|six|ten|twenty|many|some|several|all|\d+) )+(?:\p{L}+ )?(?:workers?|employees?|people|staff|teachers?|cooks?|drivers?|brothers?|sisters?|fathers?|mothers?|friends?|managers?|coach|coaches|secretary|assistants?|man|woman|men|women)(?!\p{L}))/giu, "$1 saw ");
      // Kolmen kielen vastausten vertailu
      B(/(?<!\p{L})((?:the|my|our|a|your|this) )?printer(?!\p{L})/giu, (m, d) => cap(m, `${/^(?:my|our|your)/i.ltx(d || "") ? d : ""}xxsmečálán`)); B(/(?<!\p{L})the principal (?=(?:spoke|speaks|said|says|is|was|has|came|comes|talked|told|called|wants|went|will|opened|welcomed)(?!\p{L}))/giu, (m) => cap(m, "xxnrektor "));
      B(/(?<!\p{L})(?:working day|workday)(s?)(?!\p{L})/giu, (m, s) => (s ? "xxnarbeidsdagene" : "xxnarbeidsdagen")); B(/(?<!\p{L})(is|was) full(?=\s*(?:[.,!?]|$)| (?:today|yesterday|again|now|and|already)(?!\p{L}))/giu, (m, v, off, all) => (/(?<!\p{L})(?:i|he|she|moon|it) $/iu.ltx(all.slice(0, off)) ? m : /(?<!\p{L})(?:boy|girl|cat|dog|man|woman|baby|child|puppy|kitten|calf) $/iu.ltx(all.slice(0, off)) ? `${v} xxsmegallás` : `${v} xxsmedievva`));
      B(/(?<!\p{L})change (?:buses|bus|trains|train) (?=(?:in|at)(?!\p{L}))/giu, (m) => (/bus/i.ltx(m) ? cap(m, "xxsmemolsso xxsmebusse ") : cap(m, "xxsmemolsso xxsmetoga "))); B(/(?<!\p{L})((?:tooth|teeth) (?:must|has to|have to|should)) be (?:removed|pulled(?: out)?|extracted|taken out)(?!\p{L})/giu, "$1 xxsmegessojuvvot");
      B(/(?<!\p{L})(climbs|climbed|climb|climbing) (?:up )?the tree(?!\p{L})/giu, "$1 xxsmemurrii"); B(/(?<!\p{L})(is|am|are|was|were) lying (?=(?:on|in) (?:the|my|his|her|a) (?:sofa|couch|bed|floor|grass|ground|beach|snow)(?!\p{L}))/giu, (m, v, off, all) => { const q = (all.slice(0, off).lmx(/(\p{L}+) $/u) || [])[1] || "he"; return `${VPX("veallát", v === "are" && !/^(?:we|you)$/i.ltx(q) ? "they" : q, /^w/i.ltx(v))} `; });
      B(/(?<!\p{L})bird['’]s nest(?!\p{L})/giu, "xxsmelottebeassi"); B(/(?<!\p{L})(is|was|are|were) full of (fish|mosquitoes|reindeer)(?!\p{L})/giu, (m, v, w) => `${v} xxsmedievva xxsme${{ fish: "guliid", mosquitoes: "čuoikkaid", reindeer: "bohccuid" }[low(w)]}`);
      B(/(?<!\p{L})(turn (?:right|left) at the )(?:crossing|crossroads|intersection|junction)(?!\p{L})/giu, "$1xxsmeluoddaearus"); B(/(?<!\p{L})(here)(?!\p{L})/giu, (m) => (/(?<!\p{L})(?:hang|put) (?:up )?(?:your|the|my|his|her) \p{L}+ here/iu.ltx(text) ? "xxsmedása" : m));
    } else {
      B(/(?<!\p{L})((?:den |det |de )?\p{L}+(?:ene|ne|a|en|et)|tida|tiden|tålmodigheten) (tok|tar|har tatt|hadde tatt) (?:brått |snart |plutselig )?slutt(?!\p{L})/giu, (m, a, v) => { const p = /(?:ene|pengene)$/i.ltx(a); return `${/^melka$/i.ltx(a) ? cap(a, "xxsmemielki") : a} ${/^tok/i.ltx(v) ? (p ? "xxsmenohke" : "xxsmenogai") : /^tar/i.ltx(v) ? (p ? "xxsmenohket" : "xxsmenohká") : /^hadde/i.ltx(v) ? "var xxsmenohkan" : "er xxsmenohkan"}`; });
      B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de|(?:den |det )?\p{L}+(?:en|a|et|ene)) (kom|kommer|har kommet|er kommet) fram(?!\p{L})(?! til at)(?: til(?= \p{L}))?/giu, (m, q, v) => { const p = /ene$/i.ltx(q) ? "de" : q, t = / til$/i.ltx(m) ? " til" : ""; return /^kom$/i.ltx(v) ? `${q} ${VPX("joavdat", p, true)}${t}` : /^kommer$/i.ltx(v) ? `${q} ${VPX("joavdat", p, false)}${t}` : `${q} er xxsmejoavdan${t}`; });
      B(/(?<=\p{L} )(kom|kommer) (jeg|du|han|hun|vi|dere|de) fram(?!\p{L})(?! til at)/giu, (m, v, q) => `${q} ${VPX("joavdat", q, /^kom$/i.ltx(v))}`); B(/(?<!\p{L})komme fram(?!\p{L})(?! (?:til at|fra|av|som|på|med))/giu, "xxsmejoavdat");
      B(/^(\s*)feil(?=\s*[.,!])/iu, "$1xxsmeBoastut"); B(/(?<!\p{L})(døde|dør|dø|giftet seg|gifta seg) (veldig |altfor |for )?ung(?=\s*(?:[.,!?]|$)| (?:og|i|av)(?!\p{L}))/giu, (m, v, h) => `${v} ${h || ""}xxsmenuorran`);
      B(/(?<!\p{L})(?:dekket|dekk) (?:har |er )?(punkterte|punktert|sprakk|eksploderte)(?!\p{L})/giu, (m) => cap(m, /(?:har|er) /i.ltx(m) ? "xxsmedeahkka er xxsmeráigánan" : "xxsmedeahkka xxsmeráigánii")); { const PL = { __proto__: null, bilen: "Biillas", sykkelen: "Sihkkelis", bussen: "Busses", vi: "Mis", jeg: "Mus", han: "Sus", hun: "Sus", de: "Sis" }; B(/^(\s*|.*[.!?] )(bilen|sykkelen|bussen|vi|jeg|han|hun|de) (har punktert|punkterte|punktert)(?!\p{L})/iu, (m, a, q, v) => `${a}xxsme${PL[low(q)]} ${/^har/i.ltx(v) ? "xxsmelea xxsmeráigánan" : "xxsmeráigánii"} xxsmedeahkka`); }
      B(/(?<!\p{L})((?:er|var)(?: (?:veldig|ganske|så|smal og|lang og))?) (?:svingete|kronglete)(?!\p{L})/giu, "$1 xxsmemoalkái"); B(/(?<!\p{L})svingete (?=(?:vei|veg|sti|elv|løype|gate)\p{L}*)/giu, "xxsmemoalkás ");
      B(/(?<!\p{L})(er|var|blir|ble) laget av (?!(?:tre|stein|plastikk|melk|ull|skinn|glass|metall|gull|sølv|papir|plast|is|snø|leire|tråd|meg|deg|ham|henne|oss|dem)(?!\p{L}))(?=\p{L})/giu, "$1 xxsmedahkkojuvvon av ");
      B(/(?<!\p{L})risen(?!\p{L})/giu, (m, off, all) => (/^\s*$/.ltx(all.slice(0, off)) ? cap(m, "xxsmerisen") : "xxsmerisena")); B(/(?<!\p{L})(koker|kokte|koke|kok|spiser|spiste|spise|kjøpte|kjøper|liker|serverer) ris(?!\p{L})/giu, "$1 xxsmerisena"); B(/(?<!\p{L})ferdig ?kokte?(?!\p{L})/giu, "xxsmevuššojuvvon");
      B(/(?<!\p{L})(var|er) å se (?=(?:på|i|fra|over|der|bak) )/giu, (m, v) => (/^var/i.ltx(v) ? "xxsmeoidnui " : "xxsmeoidno ")); B(/(?<!\p{L})(svømmer|svømte|svømme|svømming|flyter|fløt) på (vannet|sjøen|havet|elva|innsjøen|dammen|tjernet|fjorden)(?!\p{L})/giu, (m, v, w) => `${v} i ${/^vannet$/i.ltx(w) ? "innsjøen" : w}`);
      B(/(?<!\p{L})(leker?|lekte|lek) med garnet(?!\p{L})/giu, "$1 med tråden"); B(/(?<!\p{L})(graver|gravde|grave|leiter|leter|lette) etter (?=lav(?!\p{L}))/giu, (m, v) => (/^grav/i.ltx(v) ? `${v} ` : m)); B(/(?<!\p{L})(graver|gravde|grave|finner|fant|finne|spiser|spiste|spise|plukker|plukket|samler|samlet|beiter på|etter|mer|nok) lav(?=\s*(?:[.,!?]|$)| (?:under|på|i|om|og|til)(?!\p{L}))/giu, "$1 xxsmejeahkála");
      B(/(?<!\p{L})(er|var) (?:helt )?full(?:t|e)? av ved(?!\p{L})/giu, "$1 xxsmedievva xxsmemuoraid"); B(/(?<!\p{L})(er|var) (?:helt )?full(?:t|e)? av bær(?!\p{L})/giu, "$1 xxsmedievva xxsmemurjjiid");
      B(/(?<!\p{L})(såret|kuttet|sårene) (gror|grodde|har grodd|heles)(?!\p{L})/giu, (m, a, v) => `${cap(a, /ene$/i.ltx(a) ? "xxsmehávit" : "xxsmehávvi")} ${/^grodde/i.ltx(v) ? (/ene$/i.ltx(a) ? "xxsmesavvo" : "xxsmesavii") : /^har/i.ltx(v) ? "er xxsmesavván" : /ene$/i.ltx(a) ? "xxsmesavvet" : "xxsmesavvá"}`);
      B(/(?<!\p{L})overskyet(?!\p{L})/giu, (m) => cap(m, "xxsmebalvái")); B(/(?<!\p{L})(sitter|satt|sitte|står|sto|stå)( helt)? stille(?=\s*(?:[.,!?]|$)| (?:og|i|på|når|mens)(?!\p{L}))/giu, (m, v, h) => `${v}${h || ""} xxsmejaska`);
      // Kolmen kielen vastausten vertailu
      B(/(?<!\p{L})skriveren (?=(?:virker|fungerer|er (?:ødelagt|tom|ny|på|av|gammel)(?! mann| dame| kvinne)|trenger|mangler|skriver ut|har|sluttet)(?!\p{L}))/giu, (m) => cap(m, "xxsmečálán ")); B(/(?<!\p{L})(kjøttet|kjøtt|fisken|egget|deigen|poteten)( er| var) rått?(?!\p{L})/giu, "$1$2 xxsmenjuoskkas"); B(/(?<!\p{L})rått kjøtt(?!\p{L})/giu, "xxsmenjuoska kjøtt"); B(/(?<!\p{L})(liker?|likte) xxsmenjuoska kjøtt(?!\p{L})/giu, "$1 xxsmenjuoska xxsmebirgui"); B(/(?<!\p{L})sett deg her(?!\p{L})/giu, (m) => cap(m, "xxsmečohkkedala xxsmedása"));
      B(/(?<!\p{L})((?:nøkkelen|lommeboka|lommeboken|telefonen|boka|boken|passet|ringen|billetten|hansken|kniven|veska)(?: mi| min| mitt| mine| di| din| ditt| dine| hans| hennes)? (?:er|var)) borte(?!\p{L})/giu, "$1 xxsmeláhppon"); B(/(?<!\p{L})(er|var)( alltid| aldri)? (?:presis|punktlig)(?=\s*(?:[.,!?]|$))/giu, "$1$2 xxsmeáiggil");
      B(/(?<!\p{L})(edderkoppen|lampa|lampen|flua|fluen|lyset) (er|var|henger|hang|sitter|satt) i taket(?!\p{L})/giu, "$1 $2 xxsmerobis"); B(/(?<!\p{L})((?:er|var)(?: veldig| ganske)?) steinete(?!\p{L})/giu, "$1 xxsmegeađgái");
      B(/(?<!\p{L})(jeg|du|han|hun|vi|de|katten|hunden|barnet) (ligger|lå) (?=(?:på|i) (?:sofaen|senga|sengen|gulvet|gresset|bakken|stranda|snøen|sola)(?!\p{L}))/giu, (m, q, v) => `${q} ${VPX("veallát", q, /^lå$/i.ltx(v))} `); B(/(?<!\p{L})(gjemte|gjemmer|gjemt) seg i (busken|buskene)(?!\p{L})/giu, (m, v, w) => `${v} seg xxsme${/ene$/i.ltx(w) ? "miestagiin" : "miestagis"}`);
      B(/(?<!\p{L})(?:en )?ekte venn(?!\p{L})/giu, "xxsmeduohta xxsmeustit"); B(/(?<!\p{L})(en |den )?sterke? (mann|mannen|kvinne|jente|gutt)(?!\p{L})/giu, "xxsmegievrras $2");
      { const PL = { __proto__: null, fisk: "guliid", mygg: "čuoikkaid", rein: "bohccuid", sopp: "guobbariid", "blåbær": "sarridiid", multer: "luopmániid" }; B(/(?<!\p{L})(er|var) (?:helt )?full(?:t|e)? av (fisk|mygg|rein|sopp|multer|blåbær)(?!\p{L})/giu, (m, v, w) => `${v} xxsmedievva xxsme${PL[low(w)]}`); B(/(?<!\p{L})(plukker|plukket|plukke|samler|samlet|sanker|sanket) (sopp|blåbær)(?=\s*(?:[.,!?]|$)| (?:i|på|om|og|hver)(?!\p{L}))/giu, (m, v, w) => `${v} xxsme${PL[low(w)]}`); }
      B(/(?<!\p{L})(?:flokken|reinflokken) (er|var|beiter|står|gikk|går) (?=(?:på|i|over|til|mot) (?:fjellet|vidda|gjerdet|vinterbeite|sommerbeite|tundraen))/giu, (m, v) => cap(m, `xxsmeeallu ${v} `)); { const AL = { __proto__: null, "nøtter": "nihtiide", katter: "gáhtuide", hunder: "beatnagiidda", fisk: "guollái", melk: "mielkái", egg: "moniide", pollen: "polleniidda" }; B(/(?<!\p{L})allergisk (?:mot|for) (nøtter|katter|hunder|fisk|melk|egg)(?!\p{L})/giu, (m, w) => `allergisk xxsme${AL[low(w)]}`); }
      if (/(?<!\p{L})(?:heng|legg|sett) (?:opp )?\p{L}+(?: (?:di|din|ditt|dine))? her(?!\p{L})/iu.ltx(text)) B(/(?<!\p{L})her(?!\p{L})/giu, "xxsmedása");
      { const T3 = { __proto__: null, to: "guovtte", tre: "golmma", fire: "njealji", fem: "viđa", ti: "logi" }; B(/(?<!\p{L})(to|tre|fire|fem|ti) ganger (?=(?:bedre|større|mer|flere|lengre|raskere|mindre|høyere|billigere|sterkere|tyngre|verre|eldre)(?!\p{L}))/giu, (m, n) => `xxsme${T3[low(n)]} xxsmegeardde `); }
    }
  }
  // Kahdeskolmatta sarja (28.12.): on loppu, pääsi karkuun, vieraille ihmisille, heinä, aitaus, leiriytyä, loppui bensa, hiihti kilometrejä, tyyntyi, pyykki
  { const KM = { __proto__: null, to: "guokte", two: "guokte", tre: "golbma", three: "golbma", fire: "njeallje", four: "njeallje", fem: "vihtta", five: "vihtta", seks: "guhtta", six: "guhtta", sju: "čieža", seven: "čieža", "åtte": "gávcci", eight: "gávcci", ni: "ovcci", nine: "ovcci", ti: "logi", ten: "logi", tjue: "guoktelogi", twenty: "guoktelogi" };
    if (eng) {
      B(/(?<!\p{L})(i|you|he|she|we|they|(?:the|a|my|his|her|our|this|that) \p{L}+|who|nobody|everyone) (got|gets|get) away(?=\s*(?:[.,!?]|$)| (?:from|again|yesterday|with the|in|into)(?!\p{L}))/giu, (m, q, v) => `${q} xxsme${VP("beassat", q, /got/i.ltx(v))} xxsmeeret`); B(/(?<!\p{L})(to|can|could|can['’]t|couldn['’]t|will|must|cannot|didn['’]t|not) (?:get|escape) away(?!\p{L})(?! with (?:it|this|that))/giu, (m, v) => `${v} ${/didn/i.ltx(v) ? "xxsmebeassan" : "xxsmebeassat"} xxsmeeret`);
      if (/(?<!\p{L})(?:sheep|horses?|reindeer|cows?|dogs?|pigs?|cal(?:f|ves)|lambs?|goats?|animals?|bull|ponies|pony|herd|fence|gate)(?!\p{L})/iu.ltx(text)) B(/(?<!\p{L})(in|into|inside|from|out of|to|the|a|open|near|outside) (the |a |our |their )?pen(?!\p{L})(?! (?:and paper|on the (?:table|desk)))/giu, "$1 $2corral");
      B(/(?<!\p{L})(?:set|sets|setting|put|puts|pitch|pitched|made|make) (?:up )?camp(?!\p{L})/giu, (m, off, all) => { const q = /(?<!\p{L})(\p{L}+) $/u.lex(all.slice(0, off)); return q && /^(?:i|you|he|she|we|they)$/i.ltx(q[1]) ? `xxsme${VP("gohttet", q[1], !/^(?:sets|puts|pitch|make)(?!\p{L})/i.ltx(m))}` : m; });
      B(/(?<!\p{L})((?:the |a |that |this |all the )?(?:cold |strong |loud )?(?:wind|storm|breeze|gale)) (?:has |had )?(died|dies|calmed|calms) down/giu, (m, a, v) => `${a} xxsme${/s$/i.ltx(v) ? "golká" : "golkii"}`); B(/(?<!\p{L})((?:the |a |that )?(?:camp)?(?:fire|flames)) died down/giu, "$1 went out"); B(/(?<!\p{L})((?:the |that |all the )?(?:noise|sound|voices|music|applause|laughter)) died (?:down|away|out)/giu, "$1 xxsmejávkkai");
      B(/(?<!\p{L})((?:do|does|did|doing|done) )?(the |my |your |our |his |her |clean |dirty |wet |some )?laundry(?!\p{L})(?! (?:room|shop|service|basket|detergent|machine|powder|is closed|is open))/giu, (m, d, a) => (d || (!a && !/^\s*laundry/i.ltx(text)) ? m : cap(m, `${a || ""}clothes`))); B(/(?<!\p{L})(clothes) (is|was|has|needs|hangs)(?!\p{L})/giu, (m, a, v) => `${a} ${{ is: "are", was: "were", has: "have", needs: "need", hangs: "hang" }[low(v)]}`);
      B(/(?<!\p{L})((?:the|this|that|my|our|your) (?:\p{L}+ )?(?:film|movie|meeting|party|school|war|concert|game|match|holiday|vacation|lesson|class|course|festival|show|summer|winter|weekend|day)|school|summer|winter|it|everything|christmas|easter) (is|was|isn['’]t|wasn['’]t)( almost| already| finally| not| soon)? over(?=\s*(?:[.,!?]|$)| (?:now|yet|at|and|but|so)(?!\p{L}))/giu, "$1 $2$3 xxsmenohkan");
      
      B(/^([^.!?,]+, )did you sleep well(?!\p{L})/iu, "$1xxsmeođđetgo xxsmebures");
    } else {
      B(/(?<!\p{L})(?:det|nå) er (nå |snart |helt )?slutt på (\p{L}+)(?=\s*(?:[.,!?]|$))/giu, (m, a, x) => cap(m, `${x} er ${a || ""}xxsmenohkan`)); B(/(?<!dette )(?<!\p{L})((?:er|var|blir)(?: (?:nå|snart|allerede|ikke|endelig|nesten|helt|dessverre|\p{L}{4,}(?:en|et|a)))?) slutt(?=\s*(?:[.,!?]|$)| (?:nå|og|for|klokka|i dag|igjen)(?!\p{L}))/giu, "$1 xxsmenohkan"); B(/^(\s*er (?:skolen|møtet|filmen|festen|konserten|kampen|kaffen|melka|timen|ferien|maten)) slutt/iu, "$1 xxsmenohkan");
      B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de|(?:den |det )?\p{L}+(?:en|a|et|ene)|ingen|hvem) (slapp|slipper|kom seg|kommer seg|kom meg|kom oss) (?:unna|vekk)(?!\p{L})( (?!fra|med|i|på|da|når|igjen|og|uten|i går)\p{L}+(?:en|et|a|ene))?/giu, (m, q, v, o) => `${q} xxsme${VP("beassat", q, !/r/i.ltx(v))} xxsmeeret${o ? ` fra${o}` : ""}`); B(/(?<!\p{L})(kan|kunne|må|skal|vil|å) (?:slippe|komme (?:seg|meg|oss|deg)) unna(?!\p{L})/giu, "$1 xxsmebeassat xxsmeeret");
      B(/(?<!\p{L})(med|for|til|mot|av|fra) fremmede(?=\s*(?:[.,!?]|$)| (?:i|på|om|når|og|som)(?!\p{L}))/giu, "$1 ukjente mennesker"); B(/(?<!\p{L})(bjeffer|bjeffet|bjeffe|gjør|gjødde) på (?=\p{L})/giu, (m, v, off, all) => (/^gjør/i.ltx(v) && !/hund/i.ltx(all) ? m : `${v} `)); B(/(?<!\p{L})(bjeffer|bjeffet|bjeffe|møter|møtte|ser|så) fremmede(?=\s*(?:[.,!?]|$))/giu, "$1 ukjente mennesker");
      B(/(?<!\p{L})(spiser|spise|spiste|eter|kjører|kjørte|kjøre|samler|samlet|samle|tørker|tørket|slår|slo|lukter|kjøper|kjøpte|trenger|mer|med|av|i|gi (?:hesten|kua|sauene|geita|reinen|dyra|kyrne)|får|fikk|henter|hentet|hesjer|hesjet) høy(?=\s*(?:[.,!?]|$)| (?:til|om|og|i|på|fra|hver|for|hele)(?!\p{L}))/giu, (m, v) => `${v} ${/^(?:med|i)$/i.ltx(v) ? "høyet" : "xxsmesuoinni"}`);
      B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (slo|slår) leir(?!\p{L})/giu, (m, q, v) => `${q} xxsme${VP("gohttet", q, /slo/i.ltx(v))}`); B(/(?<!\p{L})(skal|vil|må|kan|å) slå leir(?!\p{L})/giu, "$1 xxsmegohttet");
      { const MT = { __proto__: null, bensin: "bensiidna", diesel: "diesel", mat: "biebmu", melk: "mielki", kaffe: "gáffe", ved: "boaldinmuorra", penger: "ruhta", vann: "čáhci", brød: "láibi", sukker: "sohkar", smør: "vuodja", salt: "sálti", "strøm": "el-rávdnji" }, W = Object.keys(MT).join("|"), L = { jeg: "mus", du: "dus", han: "sus", hun: "sus", vi: "mis", dere: "dis", de: "sis" };
        B(new RegExp(`^(\\s*)(jeg|du|han|hun|vi|dere|de|\\p{L}+(?:en|a|et)) (gikk|går|er|var|har gått) (?:snart |nesten |nå )?tom(?:me|t)? for (${W})(?!\\p{L})`, "iu"), (m, a, q, v, x) => { const pr = L[low(q)], n = MT[low(x)], f = /^gikk$/i.ltx(v) ? "nogai" : /^går$/i.ltx(v) ? "nohká" : /^var$/i.ltx(v) ? "lei nohkan" : "lea nohkan"; return pr ? `${a}xxsme${cap(q, pr)} ${f.split(" ").map((z) => `xxsme${z}`).join(" ")} xxsme${n}` : `${a}xxsme${cap(q, n)} ${f.split(" ").map((z) => `xxsme${z}`).join(" ")}`; }); }
      B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (gikk|går) (to|tre|fire|fem|seks|sju|åtte|ni|ti|tjue|\d+) (?:kilometer|km|mil) på ski(?!\p{L})/giu, (m, q, v, n) => `${q} xxsme${VP("čuoigat", q, /gikk/i.ltx(v))} ${KM[low(n)] ? `xxsme${KM[low(n)]}` : n} xxsme${/ mil /.ltx(m) ? "miilla" : "kilomehtera"}`);
      B(/(?<!\p{L})(er|var|ble|blir|blitt|bli) innstilte?(?!\p{L})(?! på)/giu, "$1 avlyst");
      B(/^(\s*)ta til (høyre|venstre)(?!\p{L})/iu, (m, a, s) => `${a}xxsmeJorgal xxsme${/^h/i.ltx(s) ? "olgešbeallái" : "gurutbeallái"}`); B(/(?<!\p{L})(og|så) ta til (høyre|venstre)(?!\p{L})/giu, (m, a, s) => `${a} xxsmejorgal xxsme${/^h/i.ltx(s) ? "olgešbeallái" : "gurutbeallái"}`);
      B(/(?<!\p{L})(vinden|stormen|blåsten|uværet) (la seg|legger seg|har lagt seg|stilnet|stilnet av)(?!\p{L})/giu, (m, a, v) => `${a} ${/^har/i.ltx(v) ? "er xxsmegolkan" : /legger/i.ltx(v) ? "xxsmegolká" : "xxsmegolkii"}`);
      B(/(?<!\p{L})klesvask(en)?(?= (?:er|var|henger|tørker|ligger)(?!\p{L}))/giu, (m) => cap(m, "klærne")); B(/(?<=klærne (?:er|var)(?: \p{L}+)? )(tørr|våt|ren|skitten)(?!\p{L})/giu, (m) => ({ "tørr": "tørre", "våt": "våte", ren: "rene", skitten: "skitne" }[low(m)]));
    }
  }
  // Monta merkitystä (28.12.): kevyt, kertaa, erotettu, ilkeä, sakko, kynsi, vaihtoraha, lammas, lupa, viikset, harakka, laivaan, käräjät
  { const IL = { __proto__: null, me: "munnje", meg: "munnje", you: "dutnje", deg: "dutnje", him: "sutnje", ham: "sutnje", han: "sutnje", her: "sutnje", henne: "sutnje", us: "midjiide", oss: "midjiide", dere: "didjiide", them: "sidjiide", dem: "sidjiide" };
    const E = "(?=\\s*(?:[.,!?]|$)", PS = ["celkojuvvojin", "celkojuvvojit", "celkojuvvui", "celkojuvvuimet", "celkojuvvuidet", "celkojuvvojedje"], KP = (q) => (/^(?:i|jeg)$/i.ltx(q) ? 0 : /^(?:you|du)$/i.ltx(q) ? 1 : /^(?:we|vi)$/i.ltx(q) ? 3 : /^dere$/i.ltx(q) ? 4 : /^(?:they|de)$/i.ltx(q) ? 5 : 2), NUM = { __proto__: null, three: "golmma", four: "njealji", five: "viđa", six: "guđa", seven: "čieža", eight: "gávcci", nine: "ovcci", ten: "logi" };
    if (eng) {
      const LW = "bags?|backpacks?|rucksacks?|suitcases?|box|boxes|sacks?|feathers?|packages?|parcels?|loads?|tents?|skis?|bicycles?|bikes?|laptops?|basket|baskets|boats?|sleds?|coats?|jackets?|shoes?";
      B(new RegExp(`(?<!\\p{L})((?:${LW}) (?:is|are|was|were|feels?|isn['’]t|aren['’]t)(?: (?:very|so|too|quite|not|really|surprisingly|not very))?) light${E}| (?:and|but|to|enough)(?!\\p{L}))`, "giu"), (m, a) => `${a} ${/s$/i.ltx(a.split(" ")[0]) ? "xxsmegeahppasat" : "xxsmegeahpas"}`);
      B(new RegExp(`(?<!\\p{L})light (?=(?:${LW})(?!\\p{L}))`, "giu"), (m) => cap(m, "xxsmegeahppa "));
      B(/(?<!\p{L})(buy|buys|bought|need|needs|change|changed|changing|sell|sells|sold|order|ordered|get) (new |four |two |winter |summer |the |my )?tires(?!\p{L})/giu, (m, v, a) => `${v} ${/^(?:winter|summer) $/i.ltx(a || "") ? `xxsme${/^w/i.ltx(a) ? "dálvedeahkaid" : "geassedeahkaid"}` : `${a || ""}xxsmedeahkaid`}`);
      B(/(?<!\p{L})spare (?:tire|wheel)s?(?!\p{L})/giu, "xxnreservehjul");
      B(/^(\s*)tires are(?!\p{L})/iu, "$1xxsmeDeahkat are"); B(/(?<!\p{L})(my|your|his|her) (?:finger)?nail (broke|snapped)(?=\s*(?:[.,!?]|$)| (?:yesterday|today|again|when)(?!\p{L}))/giu, (m, p) => `xxsme${cap(p, G6[{ my: "me", your: "you", his: "him", her: "her" }[low(p)]])} xxsmegazza xxsmedoddjui`);
      B(/(?<!\p{L})(three|four|five|six|seven|eight|nine|ten) times(?!\p{L})(?! (?:a|an|per|as|more|bigger|larger|better|the|\p{L}+er)(?!\p{L}))/giu, (m, n) => cap(m, `xxsme${NUM[low(n)]} xxsmegeardde`));
      B(/(?<!\p{L})(?!the (?:gun|guns|shot|shots|rocket|rockets|missile|cannon|bullet|rifle))(i|you|he|she|we|they|(?:my|his|her|the) \p{L}+) (?:was|were|got) fired(?!\p{L})(?! (?:up|at|on))/giu, (m, q) => `${q} xxsme${PS[KP(q)]} xxsmeeret xxsmebarggus`);
      B(/(?<!\p{L})(?:(have|has|had) been|(is|are)) fired(?!\p{L})(?! (?:up|at|on))/giu, (m, h) => `${/had/i.ltx(h || "") ? "was" : "is"} xxsmecelkojuvvon xxsmeeret xxsmebarggus`);
      B(/(?<!\p{L})(i|you|he|she|we|they|the \p{L}+|my \p{L}+) fired (me|you|him|her|us|them)(?=\s*(?:[.,!?]|$)| (?:yesterday|today|last|because|for|in|on)(?!\p{L}))/giu, (m, q, o) => `${q} xxsme${VP("cealkit", q, true)} xxsme${G6[low(o)]} xxsmeeret xxsmebarggus`);
      B(/(?<!\p{L})(will|can|must|should|might|may|to) fire (me|you|him|her|us|them)(?=\s*(?:[.,!?]|$)| (?:tomorrow|today|because|for|if)(?!\p{L}))/giu, (m, q, o) => `${q} xxsmecealkit xxsme${G6[low(o)]} xxsmeeret xxsmebarggus`); B(/(?<!\p{L})(i|you|he|she|we|they) will xxsmecealkit(?!\p{L})/giu, (m, q) => `${q} xxsme${VP("áigut", q, false)} xxsmecealkit`);
      B(/^(\s*)(?:don['’]t|do not) be (?:so )?mean(?!\p{L})/iu, "$1xxsmeAle xxsmeleat xxsmebahá");
      B(/(?<!\p{L})(i|you|he|she|we|they|it|who|people|the \p{L}+|my \p{L}+) (am|is|are|was|were|isn['’]t|wasn['’]t)( very| so| really| not| always| never| too)? mean(?=\s*(?:[.,!?]|$)| (?:to|and|but|person|when)(?!\p{L}))/giu, (m, q, v, x) => `${q} ${v}${x || ""} ${/^(?:are|were)$/i.ltx(v) && !/^you$/i.ltx(q) ? "xxsmebahát" : "xxsmebahá"}`);
      B(/(?<=xxsmebahát? )(?:to|towards) (me|you|him|her|us|them)(?!\p{L})/giu, (m, o) => `xxsme${IL[low(o)]}`); B(/(?<!\p{L})(a|the|that|such a|very) mean (?=(?:dog|man|woman|person|boy|girl|boss|teacher|old|cat|trick|people|kid|child)(?!\p{L}))/giu, "$1 xxsmebahás ");
      B(/(?<!\p{L})(am|is|are|was|were|['’]m|['’]s|['’]re) in charge(?: of(?= ))?(?!\p{L})/giu, (m, v) => (/^(?:was|were)$/i.ltx(v) ? "led" : /^(?:is|['’]s)$/i.ltx(v) ? "leads" : "lead").lrp(/^/, /^['’]/.ltx(v) ? " " : ""));
      B(/(?<!\p{L})how long (do|does|will) ([^.!?]+?) last(?=\s*(?:[.,!?]|$))/giu, (m, v, s) => (low(v) === "will" ? `${cap(m, "xxsmeman")} xxsmeguhká xxsmebistá ${/^it$/i.ltx(s) ? "xxsmedat" : s}` : `${cap(m, "xxsmeman")} xxsmeguhká ${/^do$/i.ltx(v) ? "xxsmebistet" : "xxsmebistá"} ${/^it$/i.ltx(s) ? "xxsmedat" : s}`));
      B(/(?<!\p{L})(stand|stands|stood|standing|sit|sits|sat|sitting|lie|lies|lay|lying|keep|kept|hold|stay|stayed) (?:perfectly |completely )?still(?=\s*(?:[.,!?]|$)| (?:and|for|when|until|while|in|on|please)(?!\p{L}))/giu, "$1 xxsmejaska");
      B(/(?<!\p{L})(a|the|another|his|her|big|small|heavy) fine(?=\s*(?:[.,!?]|$)| (?:for|of|from|today|yesterday|because|to|was|is|in)(?!\p{L}))/giu, "$1 xxnbot"); B(/(?<!\p{L})(pay|paid|pays|got|get) (many |several )?fines(?!\p{L})/giu, "$1 $2xxnbøter");
      B(/(?<!\p{L})(the |a |my |his |her |your |our |this |that |both |all |new |old |flat |summer |winter |car |bike )tire(s?)(?!\p{L})/giu, (m, a, s) => `${a}${s ? (/^(?:both|all|new|old|summer|winter|car|bike|flat) $/i.ltx(a) ? "xxndekk" : "xxndekkene") : /^(?:the|my|his|her|your|our|this|that) $/i.ltx(a) ? "xxndekket" : "xxndekk"}`);
      B(/(?<!\p{L})(broke|broken|break|breaks|cut|cuts|cutting|paint|painted|paints|polish|polished|clip|clipped|bite|bites|biting|bit|file|filed) (my|your|his|her|their|our|a) (long |own )?nails?(?!\p{L})/giu, (m, v, p, x) => `${v} ${p} ${x || ""}${/s$/i.ltx(m) ? "fingernails" : "fingernail"}`); B(/(?<!\p{L})(my|your|his|her) nails?(?= (?:is|are|broke|broken|was|were) ?(?:too |so |very )?(?:long|short|dirty|red|broken|painted|clean|\.|$)?)/giu, (m, p) => `${p} ${/s$/i.ltx(m) ? "fingernails" : "fingernail"}`);
      B(/(?<!\p{L})((?:do|does) (?:you|he|she|they|we|anyone|anybody) have|have you got|i (?:have|need)|is there) (?:any |some |small |loose )*change(?=\s*(?:[.,!?]|$)| for (?:the|a|this) (?:bus|coffee|parking|\p{L}*machine|twenty|hundred|note|bill))/giu, "$1 xxsmesmávvaruhta"); B(/(?<!\p{L})((?:don['’]t|doesn['’]t|didn['’]t) have) (?:any |small )*change(?=\s*(?:[.,!?]|$)| for)/giu, "$1 xxsmesmávvaruhta"); B(/(?<!\p{L})(keep|count|counted|kept) (?:the|your|my) change(?!\p{L})/giu, "$1 xxsmesmávvaruđa"); B(/(?<!\p{L})(small|loose) change(?!\p{L})/giu, "xxsmesmávvaruhta");
      B(/(?<!\p{L})((?:fire|light|lights|candle|lamp|stove|campfire) (?:is|was|are|were)(?: almost| already| now)?) out(?=\s*(?:[.,!?]|$)| (?:now|already|again)(?!\p{L}))/giu, "$1 xxsmejáddan");
      B(/(?<!\p{L})(?:river ?bank|bank of (?:the|a) river)(s?)(?!\p{L})/giu, (m, s) => (s ? "xxnelvebreddene" : "xxnelvebredden"));
      if (/(?<!\p{L})(?:water|drinks?|drank|drinking|thirsty)(?!\p{L})/iu.ltx(text)) B(/(?<!\p{L})(from|at|to|near|of) (a|the|this|that) (?:\p{L}+ )?spring(?!\p{L})(?! (?:and|until|when|break))/giu, (m, p, a) => `${p} ${/^a$/i.ltx(a) ? "xxnkilde" : "xxnkilden"}`); B(/(?<!\p{L})(cold|clear|mountain|natural|hot|holy) spring(?=\s*(?:[.,!?]|$)| (?:in|near|by|on) the)/giu, "$1 xxnkilde");
      B(/(?<!\p{L})(saw|sawed|sawing|saws|nail|nailed|nails|paint|painted|carry|carried|wooden|measured|cut) (the|a|this|that|some|two|three|\p{L}+ \p{L}+ )?(?: )?board(s?)(?!\p{L})(?! (?:member|meeting|of|games?))/giu, (m, v, a, s) => `${v} ${a ? `${a.trim()} ` : ""}plank${s}`);
      B(/(?<!\p{L})(i|you|he|she|we|they|(?:my|his|her) \p{L}+) (train|trains|trained) (?=(?:(?:the|a|my|his|her|their|our|your|young|many) )*(?:dogs?|horses?|reindeer|pupp(?:y|ies)|athletes?|skiers?|players?|children|soldiers?|him|them|her|me|us)(?!\p{L}))/giu, (m, q, v) => `${q} ${/ed$/i.ltx(v) ? "taught" : /s$/i.ltx(v) ? "teaches" : "teach"} `);
      B(/(?<!\p{L})(he|she|(?:my|his|her|the) (?!(?:new|old|big|small|long|good|bad|fast|slow|red|blue|green|black|white|yellow|first|last|next|same|other|two|three|four|many|few|empty|full|late|early|electric|modern|local|only|best|worst|fastest|slowest|oldest|newest|longest|nice|beautiful|broken|expensive|cheap) )\p{L}+) trains(?=\s*(?:[.,!?]|$)| (?:hard|every|at|in|with|for|a lot|twice|on|alone|daily)(?!\p{L}))/giu, (m, q) => `${q} xxsmehárjehallá`);
      { const CN = { __proto__: null, fish: ["guolli", "guoli"], meat: ["biergu", "bierggu"], beer: ["vuolla", "vuola"], milk: ["mielki", "mielkki"], paint: ["málla", "mála"] }; B(/(?<!\p{L})(?:a|the|one) can of (fish|meat|beer|milk)(?!\p{L})/giu, (m, w, off, all) => (/^\s*$/.ltx(all.slice(0, off)) ? cap(m, `xxsmeboksa xxsme${CN[low(w)][0]}`) : `xxsmebovssa xxsme${CN[low(w)][1]}`)); }
      B(/(?<!\p{L})(open|opened|opens|bring|buy|bought|need|recycle|throw|kicked|empty) (?:the|a|this|that|an empty|empty) can(?=\s*(?:[.,!?]|$)| (?:with|of|and|in|on|for|away)(?!\p{L}))/giu, "$1 xxsmebovssa"); B(/(?<!\p{L})(open|opened|opens|bring|buy|bought|need|recycle|collect|collects) (?:the |empty |these |some |two )?cans(?!\p{L})/giu, "$1 xxsmebovssaid"); B(/(?<!\p{L})(?:the|this|that) can (?=(?:is|was) )/giu, (m) => cap(m, "xxsmeboksa "));
      B(/(?<!\p{L})(can['’]t|cannot|can not|couldn['’]t|could not) (?:bear|stand) (?=(?:the|this|that|it|any|his|her|my|cold|heat|pain|more)(?!\p{L}))/giu, "$1 tolerate ");
      B(/^(\s*)([A-ZÁČĐŊŠŦŽÅÄÖØÆ]) is (?=(?:the|a|not) (?:\p{L}+ )?letter)/u, "$1xxsme$2 is "); if (/xxsme[A-ZÁČĐŊŠŦŽÅÄÖØÆ](?!\p{L})|alphabet|(?<!\p{L})letters? (?:of|in) (?:the|this|a|your|my) (?:word|name)|(?:capital|small|upper|lower|silent) (?:case )?letters?|s[aá]mi letters?/iu.ltx(text)) B(/(?<!\p{L})letter(s?)(?!\p{L})/giu, (m, s) => (s ? "xxnbokstaver" : "xxnbokstaven"));
      B(/(?<!\p{L})((?:phone|battery|laptop|computer|tablet|car|camera|headphones|torch)) (?:needs? (?:a charge|charging|to be charged|a recharge|recharging)|(?:must|has to) be (?:re)?charged)(?!\p{L})/giu, "$1 xxsmeferte xxsmeláddejuvvot");
      B(/(?<!\p{L})((?:do|does|did) (?:you|he|she|they|we|anyone|anybody) (?:still )?have|have you got) a match(?=\s*(?:[.,!?]|$)| for (?:the|a|my|this) (?:fire|candle|stove|cigarette|lamp))/giu, "$1 matches"); B(/(?<!\p{L})(light|lit|lights|lighting|strike|struck|strikes) (?:a|the) match(?!\p{L})/giu, "$1 xxsmeriša");
      B(/(?<!\p{L})((?:house|houses|cabin|cabins|flat|apartment|apartments|property|farm|land|building|plot) (?:is|are|was|were)(?: \p{L}+)?) (?:on|for) sale(?!\p{L})/giu, "$1 xxsmevuovdimassii"); B(/(?<!\p{L})(the|a|this|that) play (?=(?:was|is|lasts|lasted|starts|started|begins|began|ended|ends)(?!\p{L}))/giu, (m) => cap(m, "xxsmečájálmas ")); B(/(?<!\p{L})(am|is|are|was|were) cross with(?!\p{L})/giu, "$1 angry with"); B(/(?<!\p{L})(works?|worked|working) (at|in) (the|a) plant(?!\p{L})/giu, "$1 $2 $3 factory");
      B(/(?<!\p{L})(?:the |a )?(?:principal|main|primary|chief) reason(?= (?:is|was|for)(?!\p{L})|\s*(?:[.,!?]|$))/giu, (m, off, all) => (/^\s*$|(?:is|was|not) $/iu.ltx(all.slice(0, off)) ? cap(m, "xxsmeváldosivva") : m));
      B(/(?<!\p{L})(i|you|he|she|we|they|(?:my|his|her) \p{L}+) smoked (?:the |some |all the )?(meat|fish|salmon|reindeer meat|trout|ham|whitefish|grayling)(?!\p{L})/giu, "$1 smoked the $2");
      B(/(?<!\p{L})(get|gets|got) (?=(?:back )?(?:on board|aboard)(?!\p{L}))/giu, (m, v) => `${{ get: "go", gets: "goes", got: "went" }[low(v)]} `); B(/(?<!\p{L})(go|goes|going|went|get|got|climb|climbed|come|came|step|stepped|jump|jumped)( back)? (?:on board|aboard)(?=\s*(?:[.,!?]|$)| (?:yesterday|today|now|and|at|before|in the|with)(?!\p{L}))/giu, "$1$2 xxsmefatnasii"); B(/(?<!\p{L})(?!all aboard)(am|is|are|was|were|everyone|all|people)( already| still| not)? (?:on board|aboard)(?=\s*(?:[.,!?]|$)| (?:now|and|when|already)(?!\p{L}))/giu, "$1$2 xxsmefatnasis"); B(/(?<!\p{L})(go|goes|went|get|got|climbed|came|is|are|was|were) (?:on board|aboard) (?=(?:the|a|my|his) (?:ship|boat|plane|train|ferry|bus))/giu, (m, v) => `${v} ${/^(?:is|are|was|were)$/i.ltx(v) ? "in" : "into"} `);
      B(/(?<!\p{L})(has|have|had|grew|grows|with|shaved off|shaved) (?:a |an |his |the )?(?:big |long |black |small |thick |grey |gray |red )?(?:moustache|mustache)(?!\p{L})/giu, (m, v) => `${v} ${/^with/i.ltx(v) ? "xxsmesepmoniin" : /^ha/i.ltx(v) ? "xxsmesepmonat" : "xxsmesepmoniid"}`);
      B(/(?<!\p{L})(mow|mows|mowed|mowing)( the| our| my| his)? (?:grass|hay)(?!\p{L})/giu, (m, v, a) => `${/ing$/i.ltx(v) ? "cutting" : /ed$/i.ltx(v) ? "cut" : /s$/i.ltx(v) ? "cuts" : "cut"}${a || ""} grass`);
    } else {
      const LW = "bagen|veska|vesken|sekken|ryggsekken|kofferten|esken|kassa|kassen|fjæra|fjæren|posen|pakken|pakka|steinen|teltet|sykkelen|båten|jakka|jakken|kurven|lasset|pulken|datamaskinen|den", LWP = "bagene|skiene|sekkene|skoene|pakkene|eskene|kassene|fjærene|klærne";
      B(new RegExp(`(?<!\\p{L})((?:${LW})(?: (?:min|mi|mitt|din|di|hans|hennes))? (?:er|var|ble)(?: (?:veldig|så|ganske|ikke|for|altfor|svært|ikke så))?) lett${E}| (?:og|men|nok)(?!\\p{L}))(?! å)`, "giu"), (m, a) => (/^den /i.ltx(a) && !/(?<!\p{L})(?:bære|løfte|veier|kilo|sekk|veske)/iu.ltx(text) ? m : `${a} xxsmegeahpas`)); B(new RegExp(`(?<!\\p{L})((?:${LWP}) (?:er|var)(?: (?:veldig|så|ganske|ikke))?) lette${E}| (?:og|men)(?!\\p{L}))`, "giu"), "$1 xxsmegeahppasat"); B(/(?<!\p{L})lett(?:e)? (?=(?:sekk|veske|bag|ryggsekk|koffert|pakke|jakke|stein|båt|ski|telt|sykkel|kasse|eske|fjær)(?!\p{L}))/giu, (m) => cap(m, "xxsmegeahppa "));
      B(/(?<!\p{L})(har|hadde|eier|gjeter|passer|slakter|mange|noen|våre|mine|deres|teller|klipper|så|selger)( mange| noen| også| ikke| fem| ti| flere)? får(?=\s*(?:[.,!?]|$)| (?:og|eller) (?:geiter|geit|kyr|ku|kuer|hester|hest|rein|griser|høns|lam)(?!\p{L})| (?:på|i|ute|hjemme)(?!\p{L}))/giu, "$1$2 sauer");
      B(/(?<!\p{L})(brøt|bryter|bryte|brutt) (?=(?:(?:av )?(?:armen|beinet|foten|handa|hånda|hånden|fingeren|ryggen|nakken|låret|kragebeinet|ankelen|håndleddet|tåa|nesa))(?!\p{L}))/giu, (m, v) => `${{ "brøt": "brakk", bryter: "brekker", bryte: "brekke", brutt: "brukket" }[low(v)]} `);
      B(/(?<!\p{L})((?:få|får|fikk|fått|gi|gir|ga|gitt)(?: (?:jeg|du|han|hun|vi|dere|de|dem|meg|deg|oss|ham|henne|barna|ikke|aldri|endelig|vel)){0,2}) lov(?!\p{L})(?! om)/giu, "$1 xxsmelobi");
      B(/(?<!\p{L})((?:er|var|være|vært)(?: (?:jeg|du|han|hun|vi|dere|de|ikke|så|helt|godt|vel|nå|også|jo)){0,2}) vante? (?:til|med) (?!sl|at )/giu, "$1 xxsmehárjánan til ");
      B(/(?<!\p{L})målet( vårt| mitt| hans| hennes| deres| ditt)?(?= (?:er|var)(?: (?:så|også|alltid|et))? (?:samisk|nordsamisk|norsk|finsk|kvensk|svensk|vakkert|truet|utdødd|vanskelig å snakke|gammelt)(?!\p{L}))/giu, (m, p) => `${cap(m, "språket")}${p || ""}`); B(/(?<!\p{L})(snakker|snakket|snakke|taler) (et |det )?(\p{L}+ )?mål(et)?(?!\p{L})/giu, (m, v, a, x, e) => `${v} ${a || ""}${x || ""}språk${e || ""}`);
      B(/(?<!\p{L})(har|hadde|har ikke|fikk|får|med|barberte(?: av)?|barberer(?: av)?|uten) (?:en |ei |den )?(?:stor |svart |lang |liten |tykk |grå |rød |fin )?bart(?:en|a)?(?!\p{L})/giu, (m, v) => `${v} ${/^med/i.ltx(v) ? "xxsmesepmoniin" : /^ha/i.ltx(v) ? "xxsmesepmonat" : "xxsmesepmoniid"}`);
      B(/(?<!\p{L})(slår|slå|slo|slått) (?=(?:graset|gresset|gras|gress|høyet|høy|enga|plenen)(?!\p{L}))/giu, "$1 "); B(/(?<!\p{L})(slår|slå|slo|slått) (?:graset|gresset|gras|gress|høyet|høy|plenen)(?!\p{L})/giu, "$1 graset");
      if (/(?<!\p{L})(?:strikk\p{L}*|hekl\p{L}*|ull\p{L}*|nøste\p{L}*|genser\p{L}*|votter|vott|sokk\p{L}*|vev\p{L}*|skjerf\p{L}*|mykt|tykt|tynt|farg\p{L}*)(?!\p{L})/iu.ltx(text)) { B(/(?<!\p{L})garnet(?!\p{L})/giu, (m) => cap(m, "tråden")); B(/(?<!\p{L})garn(?!\p{L})/giu, (m) => cap(m, "tråd")); B(/(?<=tråden (?:er|var)(?: \p{L}+)? )(mykt|tykt|tynt|rødt|blått|grønt|hvitt)(?!\p{L})/giu, (m) => ({ mykt: "myk", tykt: "tykk", tynt: "tynn", "rødt": "rød", "blått": "blå", "grønt": "grønn", hvitt: "hvit" }[low(m)])); }
      B(/(?<!\p{L})saga(?= (?:er|var|ble) (?:\p{L}+ )?(?:skarp|sløv|rusten|ødelagt|ny|gammel|stor|liten|kvass)(?!\p{L})| (?:ligger|lå|henger|hang|virker|er borte|er i|er på)(?!\p{L}))/giu, (m) => cap(m, "xxsmesahá")); B(/(?<!\p{L})(hvor er|ta|hent|bruk|bruker|lånte|låne|trenger|finner ikke|kvesset?|slipte?) saga(?!\p{L})/giu, "$1 xxsmesahá"); B(/(?<!\p{L})med saga(?!\p{L})/giu, "xxsmesaháin");
      B(/(?<!\p{L})(?:den )?skjæra(?= (?:er|var|bygger|bygde|sitter|satt|tok|tar|stjal|stjeler|fløy|flyr|skriker|skrek|har|spiser|spiste|kom|ler|hopper)(?!\p{L}))/giu, (m) => cap(m, "xxsmeskire")); B(/(?<!\p{L})(så|ser|hørte|hører|jaget|matet|mater) skjæra(?!\p{L})/giu, "$1 xxsmeskire");
      B(/(?<!\p{L})(gikk|går|gå|gått|kom|kommer|komme|klatret|steg|stiger|hoppet)( \p{L}+)? om bord (?=(?:i|på) \p{L})/giu, "$1$2 "); B(/(?<!\p{L})om bord (?=(?:i|på) \p{L})/giu, ""); B(/(?<!\p{L})(gikk|går|gå|gått|kom|kommer|komme|klatret|steg|stiger|hoppet)( (?:jeg|vi|de|alle|han|hun|nå|straks|raskt))? om bord(?!\p{L})/giu, "$1$2 xxsmefatnasii"); B(/(?<!\p{L})om bord(?!\p{L})/giu, "xxsmefatnasis");
      B(/(?<!\p{L})((?:er|var|havnet|ligger|møtes|møttes|sitter|satt|vitnet|vitner)(?: (?:\p{L}+))?) i retten(?!\p{L})/giu, "$1 xxsmedikkis"); B(/(?<!\p{L})((?:må|skal|går|gikk|gå|møte|møter|kom|kommer|havner|dra|drar)(?: \p{L}+)?) (?:i|til|for) retten(?!\p{L})/giu, "$1 xxsmediggái"); B(/(?<!\p{L})retten(?= (?:dømte|dømmer|bestemte|bestemmer|avgjorde|avgjør|mente|mener|frikjente|sier|sa)(?!\p{L}))/giu, (m) => cap(m, "xxsmediggi"));
      B(/(?<!\p{L})(byr|bød) (meg|deg|ham|han|henne|oss|dere|dem) opp(?: til dans)?(?!\p{L})/giu, (m, v, o) => `${/bød/i.ltx(v) ? "inviterte" : "inviterer"} ${o} til dans`);
      B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (?:(til)?(bød|byr)) (meg|deg|ham|han|henne|oss|dere|dem)(?: på)? (?!å |opp |ned )/giu, (m, q, t, v, o) => `${q} xxsme${VP("fállat", q, /bød/i.ltx(v))} xxsme${IL[low(o)]} `); B(/(?<!\p{L})(kan|vil|må|skal|får)( jeg| vi| du| dere)? (?:til)?by (meg|deg|ham|han|henne|oss|dere|dem)(?: på)? (?!å )/giu, (m, a, q, o) => `${a}${q || ""} xxsmefállat xxsme${IL[low(o)]} `);
      B(/(?<!\p{L})(steg|stiger|stige|steget) opp (?=på (?:\p{L}*fjellet|toppen|haugen|bakken|taket|stolen|bordet|\p{L}*berget|åsen))/giu, (m, v) => `${{ steg: "klatret", stiger: "klatrer", stige: "klatre", steget: "klatret" }[low(v)]} opp `);
      B(/(?<!\p{L})((?:er|var|blir|ble)(?: (?:helt|ganske|nesten|ikke|også))?) rundt(?=\s*(?:[.,!?]|$)| (?:og|som) )/giu, "$1 xxsmejorbbas"); B(/(?<!\p{L})(et|det|lite|stort|dette|nytt|gammelt) rundt(?=(?: \p{L}+)? (?:bord|bordet|ansikt|ansiktet|hull|vindu|vinduet|hus|huset|rom|hode|speil|speilet|brød|teppe)(?!\p{L}))/giu, "$1 xxsmejorba");
      B(/(?<!\p{L})åra(?= (?:mi|di|hans|hennes)?\s?(?:er|var|ble|brakk|knakk|ligger|lå|falt|fløt)(?!\p{L}))/giu, (m) => cap(m, "xxsmeáiru"));
      B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (?:fikk sparken|ble sparket|ble oppsagt|ble sagt opp|fikk avskjed)(?!\p{L})(?! (?:på|i|av hesten|av en))/giu, (m, q) => `${q} xxsme${PS[KP(q)]} xxsmeeret xxsmebarggus`); B(/(?<!\p{L})(har|hadde) (?:fått sparken|blitt sparket|blitt oppsagt)(?!\p{L})(?! på)/giu, (m, h) => `${/hadde/i.ltx(h) ? "var" : "er"} xxsmecelkojuvvon xxsmeeret xxsmebarggus`); B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de|sjefen) (?:ga|gav) (meg|deg|ham|han|henne|oss|dere|dem) sparken(?!\p{L})/giu, (m, q, o) => `${q} xxsme${VP("cealkit", q, true)} xxsme${G6[low(o)]} xxsmeeret xxsmebarggus`);
      B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (leide|leier) (meg|deg|ham|han|henne|oss|dere|dem) (?:i|ved) (?:handa|hånda|hånden)(?!\p{L})/giu, (m, q, v, o) => `${q} xxsme${VP("láidet", q, /leide/i.ltx(v))} xxsme${G6[low(o)]} xxsmegieđas`);
      B(/(?<!\p{L})(knivens|sverdets|øksas|øksens) egg(?!\p{L})/giu, "$1 xxsmeávju"); B(/(?<!\p{L})(sitter|satt|står|sto|ligger|lå) i (en|ei) krok(?!\p{L})/giu, "$1 i et hjørne"); B(/^(\s*)hoppa (?=(?:er|har|var|hadde|fikk|får|beiter|løper)(?!\p{L}))/iu, "$1xxsmeDámmá "); B(/(?<!\p{L})(eier|eide|har|kjøpte|driver) et bruk(?!\p{L})/giu, "$1 et gårdsbruk"); B(/(?<!\p{L})(\d+|en|to|fem|ti|femti|tjue) øre(?=\s*(?:[.,!?]|$)| (?:per|for|mer|mindre))/giu, "$1 xxsmeevrre");
      B(/(?<!\p{L})(slem|slemt|slemme)( mot| med| imot) (meg|deg|ham|han|henne|oss|dere|dem)(?!\p{L})/giu, (m, a, p, o) => `${/me$/i.ltx(a) ? "xxsmebahát" : "xxsmebahá"} xxsme${IL[low(o)]}`); B(/(?<!\p{L})((?:er|var)(?: (?:så|veldig|ikke|du|han|hun|alltid))*) slem(?=\s*(?:[.,!?]|$)| (?:og|mot|når)(?!\p{L}))/giu, "$1 xxsmebahá"); B(/(?<!\p{L})ikke vær (?:så )?slem(?!\p{L})/giu, (m) => cap(m, "xxsmeale xxsmeleat xxsmebahá"));
      B(/(?<!\p{L})(har|trenger|finnes|fins)( (?:du|jeg|vi|dere|han|hun|det))?( ikke)?( noen| litt)? (?:vekslepenger|småpenger|vekslepeng)(?!\p{L})/giu, "$1$2$3 xxsmesmávvaruhta"); B(/(?<!\p{L})(behold|ta|tell|fikk) (?:vekslepengene|vekslepenger|småpenger)(?!\p{L})/giu, "$1 xxsmesmávvaruđa");
      B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (henger|hengte) (?=(?:kjøttet|klærne|klær|fisken|fisk|kjøtt|bildet|jakka|jakken|lampa|garnet|tøyet|dem|den|det)(?!\p{L}))/giu, "$1 $2 opp ");
    }
  }
  // Yhdeskolmatta sarja (28.12.): kaivos, hana, makea, ilmainen, toivottaa jollekin, kirjoittaa kirjaan, raaka marja, airot, istuutua
  { const IL = { __proto__: null, me: "munnje", meg: "munnje", you: "dutnje", deg: "dutnje", him: "sutnje", ham: "sutnje", han: "sutnje", her: "sutnje", henne: "sutnje", us: "midjiide", oss: "midjiide", dere: "didjiide", them: "sidjiide", dem: "sidjiide" }, BE = { is: "is", are: "are", was: "was", were: "were" };
    if (eng) {
      B(/(?<!\p{L})(i|you|he|she|we|they) (wish|wishes|wished) (me|you|him|her|us|them) (?=(?:a|an|all|good|every|much|happy|merry|the best|many|luck|success)(?!\p{L}))/giu, (m, q, v, o) => `${q} xxsme${VP("sávvat", q, /ed$/i.ltx(v))} xxsme${IL[low(o)]} `);
      B(/(?<=xxsmes[aá]v\p{L}+ xxsme\p{L}+ )(?:a |an |the )?(?:very )?(good|nice|great|happy|pleasant|safe|merry) (day|trip|journey|night|luck|evening|weekend|summer|birthday|christmas|easter|new year)(?!\p{L})/giu, (m, a, w) => ({ day: "xxsmebuori xxsmebeaivvi", trip: "xxsmebuori xxsmemátkki", journey: "xxsmebuori xxsmemátkki", night: "xxsmebuori xxsmeija", luck: "xxsmebuori xxsmelihku", evening: "xxsmebuori xxsmeeahkeda", summer: "xxsmebuori xxsmegeasi", christmas: "xxsmeburiid xxsmejuovllaid", easter: "xxsmeburiid xxsmebeassážiid" }[low(w)] || m)); B(/(?<=xxsmes[aá]v\p{L}+ xxsme\p{L}+ )(?:luck|success)(?!\p{L})/giu, "xxsmelihku");
      B(/(?<=(?<!\p{L})(?:gold|silver|iron|copper|coal|old|new|big|deep|abandoned|the|a|an|nickel|open|closed) )mine(?!\p{L})(?! and yours)/giu, "xxngruven"); B(/(?<!\p{L})(?:(in|at|from) )?(?:the |a |an )?gold xxngruven/giu, (m, p) => cap(m, p ? "xxsmegolleruvkkes" : "xxsmegolleruvke"));
      B(/^(\s*)(please )?pass me (?=\p{L})/iu, (m, a, p) => `${a}${p || ""}${p ? "give" : "Give"} me `); B(/(?<=(?:can|could|would|will) you (?:please )?)pass me (?=\p{L})/giu, "give me "); B(/(?<!\p{L})passed (me|you|him|her|us|them) (?=the |a |an |some |my |his |her )/giu, "gave $1 "); B(/^(\s*)(please )?pass (?=the (?:salt|bread|butter|milk|sugar|pepper|potatoes|water|sauce|meat|fish|coffee|cream|jam|ball)(?!\p{L}))/iu, (m, a, p) => `${a}${p || ""}${p ? "give" : "Give"} me `);
      B(/(?<!\p{L})sweet (?=(?:girl|boy|child|children|baby|babies|kid|kids|dog|puppy|cat|kitten|person|woman|man|lady|couple|old|little|smile)(?!\p{L}))/giu, "cute "); B(/(?<!\p{L})((?:tea|coffee|cake|berry|berries|juice|milk|apple|apples|sauce|jam|chocolate|food|soup|bread|cloudberry|cloudberries|cookies?|candy|water|drink|orange|oranges|grapes|ice cream|this|it) (?:is|are|was|were|tastes?|tasted)(?: \p{L}+)?) sweet(?!\p{L})(?! (?:of|girl|boy))/giu, (m, a) => `${a} ${/(?:are|were|taste)(?: \p{L}+)?$/iu.ltx(a) ? "xxsmenjálgadat" : "xxsmenjálggat"}`);
      B(/(?<!\p{L})(sweet) (?=(?:tea|coffee|cake|berry|berries|juice|milk|apple|apples|sauce|jam|chocolate|food|bread|cookies?|drinks?|oranges?|grapes)(?!\p{L}))/giu, (m) => cap(m, "xxsmenjálgga "));
      B(/(?<!\p{L})turn off the (?:tap|faucet)(?!\p{L})/giu, (m) => cap(m, "close the tap")); B(/(?<!\p{L})turn on the (?:tap|faucet)(?!\p{L})/giu, (m) => cap(m, "open the tap")); B(/(?<!\p{L})(?:the |a |this )(?:water )?(?:tap|faucet)(?!\p{L})(?! water)/giu, (m) => cap(m, "xxnvannkranen"));
      B(/(?<!\p{L})cold and dark(?!\p{L})/giu, "xxsmegalmmas xxsmeja xxsmeseavdnjat");
      B(/(?<!\p{L})(is|was|are|were)( \p{L}+)? blocked(?: (by|with) (snow|ice|trees|a tree|water))?(?=\s*(?:[.,!?]|$)| (?:today|now|by|because|after)(?!\p{L}))/giu, (m, v, x, b, w) => `${v}${x || ""} xxsmegiddejuvvon${w ? ` xxsme${{ snow: "muohttaga", ice: "jieŋa", trees: "muoraid", "a tree": "muora", water: "čázi" }[low(w)]} xxsmegeažil` : ""}`);
      { const FR = "museum|xxsmeuskkádat|entrance|entry|admission|tickets?|coffee|tea|food|wifi|wi-fi|internet|parking|lunch|breakfast|concert|course|service|app|bus|water|delivery|drinks?|samples?";
        B(new RegExp(`(?<!\\p{L})((?:${FR}|it|this|everything) (?:is|are|was|were|will be)(?: (?:completely|totally|also|all|always))?) free(?=\\s*(?:[.,!?]|$)| (?:on|for|today|every|in|if|to)(?!\\p{L}))`, "giu"), "$1 xxsmenuvttá"); B(new RegExp(`(?<!\\p{L})(is|are|was|were)( (?:the|this|your|these) (?:${FR})) free(?=\\s*(?:[.,!?]|$)| (?:on|for|today)(?!\\p{L}))`, "giu"), "$1$2 xxsmenuvttá"); B(new RegExp(`(?<!\\p{L})free (?=(?:${FR})(?!\\p{L}))`, "giu"), (m) => cap(m, "xxsmenuvttá ")); }
      if (/(?<!\p{L})(?:music|listen\p{L}*|play|plays|played|playing|buy|buys|bought|sell|sells|sold|collects?|collected|vinyl|jazz|rock|album|band|singer|shop|put on)(?!\p{L})/iu.ltx(text)) B(/(?<!\p{L})(?:(?:vinyl|music) )?record(s?)(?!\p{L})(?! (?:this|the|a|my|it|everything)(?!\p{L}))/giu, "disc$1");
      B(/^(\s*)handicrafts? takes? (?=time|a lot|much|long)/iu, "$1xxsmeDuodji xxsmeváldá "); B(/(?<=xxsmeváldá )(?:a lot of |much )?time/giu, (m) => (/lot|much/i.ltx(m) ? "xxsmeollu xxsmeáiggi" : "xxsmeáiggi")); B(/(?<=xxsmeváldá )(?:a )?long time/giu, "xxsmeguhkes xxsmeáiggi");
      B(/(?<!\p{L})in the lead(?!\p{L})/giu, "xxsmenjunnošis"); B(/(?<!\p{L})(glad|happy|pleased) (?=(?:you|he|she|they|we|it) (?:came|come|could|are|is|were|was|like|liked|made|got|have|has|found|called)(?!\p{L}))/giu, "happy that ");
      B(/(?<!\p{L})(is|are|was|were)( still| also)? unripe(?!\p{L})/giu, (m, v, x) => `${v} not ${/still/i.ltx(x || "") ? "xxsmevel " : ""}xxsmeláddan`);
      B(/(?<!\p{L})(drinks?|drank|drinking|take|takes|took|want|like|likes) (?:my |his |her |the |your )?coffee black(?!\p{L})/giu, "$1 black coffee");
    } else {
      B(/(?<!\p{L})(?!jeg \p{L}+ meg|vi \p{L}+ oss|du \p{L}+ deg)(jeg|du|han|hun|vi|dere|de) (ønsker|ønsket) (meg|deg|ham|han|henne|oss|dere|dem) (?=(?:en|et|ei|god|gode|godt|lykke|alt|alle|hell|riktig|mye)(?!\p{L}))/giu, (m, q, v, o) => `${q} xxsme${VP("sávvat", q, /et$/i.ltx(v))} xxsme${IL[low(o)]} `); B(/(?<=xxsmes[aá]v\p{L}+ xxsme\p{L}+ )lykke til(?!\p{L})/giu, "xxsmelihku"); B(/(?<=xxsmes[aá]v\p{L}+ xxsme\p{L}+ )(?:en |ei )?(?:riktig )?god (dag|tur|reise|helg|natt|jul|kveld|sommer|påske|bedring)(?!\p{L})/giu, (m, w) => ({ dag: "xxsmebuori xxsmebeaivvi", tur: "xxsmebuori xxsmemátkki", reise: "xxsmebuori xxsmemátkki", natt: "xxsmebuori xxsmeija", kveld: "xxsmebuori xxsmeeahkeda", sommer: "xxsmebuori xxsmegeasi", påske: "xxsmeburiid xxsmebeassážiid", jul: "xxsmeburiid xxsmejuovllaid" }[low(w)] || m));
      B(/^(\s*)sitt ned(?!\p{L})/iu, "$1xxsmeČohkkedala"); B(/(?<=^\s*(?:vær|kom)[^.!?]* )og sitt(?: ned)?(?=\s*(?:[.,!?]|$)| (?:her|der|på|i|ved)(?!\p{L}))/giu, "og xxsmečohkkedala");
      B(/(?<!\p{L})lita(?!\p{L})/giu, (m, off, all) => cap(m, /(?<!\p{L})(?:den|mi|di|si|denne) $/iu.ltx(all.slice(0, off)) ? "lille" : "liten"));
      B(/(?<!\p{L})(drikker|drikke|drakk|liker|tar|vil ha) kaffen? svart(?!\p{L})/giu, "$1 xxsmečáhppes kaffe"); B(/(?<!\p{L})svart (?=(?:kaffe|te|hund|katt|bil|jakke|hår|kjole|hest|himmel|genser|sekk|farge|hatt|lue|tråd|belte)(?!\p{L}))/giu, "xxsmečáhppes ");
      B(/^(\s*)panna (?=(?:er|var|ble|blir) (?:\p{L}+ )?(?:varm|het|kald|ren|skitten|tom|stor|liten|tung|ny|gammel|full)(?!\p{L}))/iu, "$1xxsmeBánno "); B(/^(\s*)panna (?=(?:står|ligger|henger)(?!\p{L}))/iu, "$1xxsmeBánno ");
      if (/(?<!\p{L})(?:ro|ror|rodde|rodd|båt\p{L}*)(?!\p{L})|^\s*hvor (?:er|ligger) årene/iu.ltx(text)) { B(/(?<!\p{L})med (?:to )?(?:årer|årene)(?!\p{L})/giu, (m) => (/ to /.ltx(m) ? "xxsmeguvttiin xxsmeáiruin" : "xxsmeáiruiguin")); B(/(?<!\p{L})årene(?! (?:mine|går|gikk|siden))(?!\p{L})/giu, (m, off, all) => (/^\s*$|(?:er|ligger|hvor er) $/iu.ltx(all.slice(0, off)) ? cap(m, "xxsmeáirrut") : "xxsmeáiruid")); }
      B(/(?<!\p{L})(laget (?:vårt|mitt|ditt|deres)|laget|norge|finland|sverige) (leder|ledet)(?=\s*(?:[.,!?]|$)| (?:nå|kampen|igjen)(?!\p{L}))/giu, (m, a, v) => `${a} ${/et$/i.ltx(v) ? "var" : "er"} xxsmenjunnošis`);
      B(/(?<!\p{L})skru av (?:vann)?krana(?!\p{L})/giu, (m) => cap(m, "lukk vannkrana")); B(/(?<!\p{L})skru på (?:vann)?krana(?!\p{L})/giu, (m) => cap(m, "åpne vannkrana")); B(/(?<!\p{L})kran(en|a)(?!\p{L})(?= (?:lekker|lakk|drypper|dryppet|på (?:badet|kjøkkenet)|i dusjen|er (?:åpen|stengt|ødelagt|gammel|ny|tett)))/giu, (m, e) => cap(m, `vannkran${e}`));
      B(/(?<!\p{L})(glad|glade) (?=(?:du|dere|han|hun|de|vi) (?:kom|er|var|kunne|liker|likte|fikk|har|ringte|fant)(?!\p{L}))/giu, "$1 for at ");
      B(/(?<!\p{L})(er|var)( fortsatt| ennå| enda| fremdeles)? umod(?:ne|ent|en)(?!\p{L})/giu, (m, v, x) => `${v} ikke ${x ? "xxsmevel " : ""}xxsmeláddan`);
    }
  }
  // Kahdeskymmenes sarja (28.12.): tylsä terä, jäätelö, maa, hinnat nousevat, vapaapäivä, laihtua, yllättää, samaa mieltä, katettu, savustettu
  { const PX = (q) => ["iežan", "iežat", "iežas", "iežamet", "iežadet", "iežaset"][K(q)], TOOL = "knife|knives|blade|axe|scissors|saw|razor|kniv(?:en|er|ene)?|øks(?:a|en|er)?|saks(?:a|en)?|sag(?:a|en)?|ljå(?:en)?|blad(?:et)?|barberblad(?:et)?";
    B(new RegExp(`(?<!\\p{L})(${TOOL}) (is|are|was|were|er|var|har blitt|ble|blir) ((?:very|too|so|quite|veldig|for|så|ganske|helt) )?(?:dull|blunt|sløve?|sløvt)(?!\\p{L})`, "giu"), (m, a, v, d) => `${a} ${v} ${d || ""}xxsmebasttoh${/^(?:are|were)$/i.ltx(v) || /^(?:knives|knivene|kniver|økser)$/i.ltx(a) ? "eamit" : "eapme"}`);
    B(new RegExp(`(?<!\\p{L})(?:dull|blunt|sløve?|sløvt) (?=(?:${TOOL})(?!\\p{L}))`, "giu"), (m) => cap(m, "xxsmebasttohis ")); 
    B(/(?<!\p{L})(on|på) (?:sale|salg)(?!\p{L})/giu, (m, p, off, all) => (/(?<!\p{L})(?:is|are|was|were|er|var)(?: \p{L}+)? $/iu.ltx(all.slice(0, off)) ? "xxsmefálaldagas" : m));
    if (eng) {
      B(/(?<!\p{L})(i|you|he|she|we|they) (?:quit|resigned from) (?:my|your|his|her|our|their|the) job(?!\p{L})/giu, (m, q) => `${q} xxsme${VP("cealkit", q, true)} xxsme${PX(q)} xxsmeeret xxsmebarggus`);
      B(/(?<!\p{L})(prices?|rents?|taxes|costs?|temperatures?|water|level|sea) (?:(have|has|had) )?(go|goes|went|gone|(?:am|is|are|was|were) going) (up|down)(?!\p{L})/giu, (m, a, h, v, d) => { const L = d.toLowerCase() === "up" ? "badjánit" : "njiedjat", pl = /s$/i.ltx(a), k = pl ? 5 : 2; return h ? `${a} ${low(h) === "had" ? (pl ? "were" : "was") : pl ? "are" : "is"} xxsme${{ badjánit: "badjánan", njiedjat: "njiedjan" }[L]}` : `${a} xxsme${nblV(L, k, /went|was|were/i.ltx(v))}`; });
      B(/(?<!\p{L})(have|has|had|having|get|got|take|took|need|want)( the| a| my| his| her| our)?( whole)? day off(?!\p{L})/giu, (m, v, d) => `${v} a xxnfridag`);
      B(/(?<!\p{L})(have|has|had|['’]ve)( (?:i|you|he|she|we|they))?( already| just| not| never)? had (breakfast|lunch|dinner|supper)(?!\p{L})/giu, "$1$2$3 eaten $4"); B(/(?<!\p{L})(i|you|he|she|we|they) had (breakfast|lunch|dinner|supper)(?! (?:ready|for|in|on the|with us|waiting))(?!\p{L})/giu, "$1 ate $2");
      B(/(?<!\p{L})(have|has|had|having|want|get|got|eat|eats|ate|make|made|cook|cooked) (?:some )?fish(?= (?:for|today|tonight|yesterday|every|on|with|and)(?!\p{L})|\s*(?:[.,!?]|$))/giu, "$1 xxnfisk");
      B(/(?<!\p{L})table (is|was|has been) (?:already )?(?:set|laid)(?!\p{L})/giu, (m, v) => `table ${/was/i.ltx(v) ? "was" : "is"} xxsmeláhččojuvvon`);
      B(/(?<!\p{L})(want|wants|wanted|need|needs|like|have) (?:some|any) more(?=\s*(?:[.,!?]|$))/giu, "$1 xxsmeeanet");
      B(/(?<!\p{L})(?:the|a|my|your|his|her)(?: (?:new|old|long|short|good|broken))? rod(?!\p{L})/giu, (m, off, all) => m.lrp(/rod$/i, /^\s*$/.ltx(all.slice(0, off)) || /(?<!\p{L})(?:is|was|where is|where's) $/iu.ltx(all.slice(0, off)) ? "xxsmestággu" : "fishing rod")); B(/(?<!\p{L})compass(?!\p{L})(?! (?:and|or) (?:a )?(?:ruler|pencil|protractor))/giu, "xxnkompass"); B(/(?<!\p{L})(school )?principal(?!\p{L})(?=\s*(?:[.,!?]|$)| (?:is|was|has|had|of|said|at|will|and|came|told|called|asked|wants|knows|speaks|works|does|can|must|called)(?!\p{L}))/giu, "xxnrektor");
      { const N = { two: "guovtte", three: "golmma", four: "njealje", five: "viđa", six: "guđa", seven: "čieža", eight: "gávcci", nine: "ovcci", ten: "logi" }, T = { two: "guokte", three: "golbma", four: "njeallje", five: "vihtta", six: "guhtta", seven: "čieža", eight: "gávcci", nine: "ovcci", ten: "logi", eleven: "oktanuppelot", twelve: "guoktenuppelot", thirteen: "golbmanuppelot", fourteen: "njealljenuppelot", fifteen: "vihttanuppelot", sixteen: "guhttanuppelot", seventeen: "čiežanuppelot", eighteen: "gávccinuppelot", nineteen: "ovccinuppelot", twenty: "guoktelogi", thirty: "golbmalogi", forty: "njealljelogi", fifty: "vihttalogi", sixty: "guhttalogi", seventy: "čiežalogi", eighty: "gávccilogi", ninety: "ovccilogi" };
        B(/(?<!\p{L})(when (?:i|you|he|she|we|they|\p{Lu}\p{Ll}+) (?:was|were|am|is|are|turned)|(?:i|you|he|she|we|they) (?:was|were) (?:only|just|about|almost|over)) (\p{L}+|\d+)(?=\s*(?:[.,!?]|$)| (?:we|i|he|she|they|you|my)(?!\p{L}))/giu, (m, a, n) => (T[low(n)] || /^\d{1,2}$/.ltx(n) ? `${a.lrp(/turned/i, "was")} ${X(`${T[low(n)] || n} jagi boaris`)}` : m)); }
    } else {
      B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (har|hadde) sagt opp(?: (jobben|stillingen))?(?: (?:min|sin|din|vår|deres))?(?=\s*(?:[.,!?]|$)| (?:i|fordi|på|nå)(?!\p{L}))/giu, (m, q, h, j) => `${q} ${/hadde/i.ltx(h) ? "var" : "er"} xxsmecealkán xxsme${PX(q)} xxsmeeret${j ? " xxsmebarggus" : ""}`);
      const ISV = "vil (?:du|dere|vi|jeg|han|hun|de) ha|vil ha|(?:har|hadde|får|fikk|fått|få|kjøper|kjøpte|kjøpt|kjøpe|kjøp|spiser|spiste|spist|spise|spis|elsker|liker|ha|bestilte|selger|solgte)(?: (?:du|dere|vi|jeg|han|hun|de))?(?: (?:en|to|ikke|mer|litt|noe))?";
      B(new RegExp(`(?<!\\p{L})(${ISV}) (is|isen)(?!\\p{L})(?= (?:til|i dag|i går|med|hver|og|på (?:kiosken|butikken|stranda|torget)|nå|etter|når|av)(?!\\p{L})|\\s*(?:[.,!?]|$))`, "giu"), (m, a) => `${a} ${/^vil (?:du|dere|vi|jeg|han|hun|de) /i.ltx(a) ? "xxsmelákcajieŋa" : "fløteisen"}`); B(/(?<!\p{L})(isen|is) (er|var|smaker|smakte) (god|kjempegod|søt|nydelig|deilig|godt|best|billig|dyr)(?!\p{L})/giu, (m, a, v, g) => `${cap(a, "fløteisen")} ${v} ${g}`);
      B(/(?<!\p{L})bakken (er|var|ble|blir) (?=(?:helt |veldig |fortsatt |alltid |nå |allerede )?(?:xxsmegokčo|dekket|dekt|våt|tørr|frossen|frosset|hard|myk|kald|hvit|snødekt|fuktig|gjørmete))/giu, (m, v) => `${cap(m, "xxsmeEana")} ${v} `); B(/^(\s*)xxsmeeana/iu, "$1xxsmeEana"); B(/(?<!^\s*)xxsmeEana/gu, "xxsmeeana");
      B(/(?<!\p{L})(faller|falle|falt|falt ned|ramlet|ramler|datt|detter|la seg|kaster|kastet|kastet det|treffer|traff|landet|lander) ((?:\p{L}+ ){0,3}?)på bakken(?!\p{L})/giu, "$1 $2xxsmeeatnamii"); B(/(?<!\p{L})(sitter|satt|sitte|ligger|lå|ligge|sover|sov|sove|står|sto|finnes|er|var)( \p{L}+){0,3}? på bakken(?!\p{L})/giu, (m) => m.lrp(/på bakken$/iu, "xxsmeeatnamis")); B(/(?<!\p{L})på bakken ligger(?!\p{L})/giu, (m) => cap(m, "xxsmeEatnamis ligger"));
      B(/(?<!\p{L})(renner|rant|renne|flyter|fløt|flyte) (?:ut )?i (havet|sjøen|fjorden|innsjøen|elva|vannet)(?!\p{L})/giu, (m, v, g) => `${v} xxsme${{ havet: "merrii", sjøen: "merrii", fjorden: "vutnii", innsjøen: "jávrái", elva: "johkii", vannet: "jávrái" }[low(g)]}`);
      B(/(?<!\p{L})(klatrer|klatre|klatret) opp i (treet|trærne|et tre|trær)(?!\p{L})/giu, (m, v, g) => `${v} xxsme${/trær/i.ltx(g) ? "muoraide" : "murrii"}`);
      B(/(?<!\p{L})(er|var)( (?:denne|dette|den|det|toalettet|doen|badet|bordet|rommet|disse|du|dere))? ledige?(?=\s*(?:[.,!?]|$)| (?:nå|i|på|her)(?!\p{L}))/giu, (m, v, s) => (/^ (?:du|dere)$/i.ltx(s || "") ? m : `${v}${s || ""} xxsmefriddja`));
      B(/(?<!\p{L})(pris(?:en|ene|er)) (?:vil|skal|kommer til å) (?:gå|stige) ?(opp|ned)?(?!\p{L})/giu, (m, a, d) => (!d && /gå$/i.ltx(m.trim()) ? m : `${a} går ${low(d) === "ned" ? "ned" : "opp"}`));
      B(/(?<!\p{L})(pris(?:en|ene|er)|leia|skatten|vannet|temperaturen) (?:(har|hadde) )?(gå|går|gikk|gått|steget|stiger|steg)( kraftig| mye| litt)? (opp|ned)(?!\p{L})/giu, (m, a, h, v, x, d) => { const L = low(d) === "opp" ? "badjánit" : "njiedjat", k = /(?:ene|er)$/i.ltx(a) ? 5 : 2; return h ? `${a} ${low(h) === "hadde" ? "var" : "er"} xxsme${L === "badjánit" ? "badjánan" : "njiedjan"}${x || ""}` : /^gå$/i.ltx(v) ? m : `${a} xxsme${nblV(L, k, /gikk|steg$/i.ltx(v))}${x || ""}`; });
      B(/(?<!\p{L})(har|hadde|får|fikk|ha|tar|tok|få)( (?:jeg|du|han|hun|vi|dere|de))?( ikke)? fri(?=\s*(?:[.,!?]|$)| (?:i dag|i morgen|i går|på \p{L}+dag|\p{L}+dag|nå|da|hele)(?!\p{L}))/giu, "$1$2$3 fridag");
      B(/(?<!\p{L})(har|hadde) (jeg|du|han|hun|vi|dere|de) gått (opp|ned)( \p{L}+ kilo)? i vekt(?!\p{L})/giu, (m, h, q, d) => `${cap(h, low(h) === "hadde" ? "var" : "er")} ${q} xxsme${low(d) === "ned" ? "ruoidnan" : "buidon"}`); B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de)( (?:har|hadde|vil|skal|må|kan|bør|prøver å|ønsker å))? (gå|går|gikk|gått) (opp|ned)( \p{L}+ kilo)? i vekt(?!\p{L})/giu, (m, q, x, v, d) => { const L = low(d) === "ned" ? "ruoidnat" : "buoidut"; return /gått/i.ltx(v) ? `${q} ${/hadde/i.ltx(x || "") ? "var" : "er"} xxsme${L === "ruoidnat" ? "ruoidnan" : "buidon"}` : low(v) === "gå" ? `${q}${x || ""} xxsme${L}` : `${q} xxsme${VP(L, q, /gikk/i.ltx(v))}`; });
      B(/(?<!\p{L})(det|dette) (overrasker|overrasket) (meg|deg|ham|han|henne|oss|dere|dem) (?:ikke|slett ikke)(?!\p{L})/giu, (m, a, v, o) => `${low(a) === "det" ? cap(m, "xxsmeii") : `${a} xxsmeii`} xxsmehirpmástuht${/et$/i.ltx(v) ? "tán" : "e"} xxsme${G6[low(o)]}`);
      B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de|det|dette|\p{L}+(?:en|et|a|ene|ne)) (overrasker|overrasket) (?=(?:meg|deg|ham|han|henne|oss|dere|dem|alle|min|mitt|mine|\p{Lu}\p{Ll}+)(?!\p{L}))/gu, (m, q, v) => `${q} xxsme${nblV("hirpmástuhttit", /^(?:jeg|du|han|hun|vi|dere|de)$/i.ltx(q) ? K(q) : /ene$|^de$/i.ltx(q) ? 5 : 2, /et$/.ltx(v))} `); B(/(?<=^\s*)(Jeg|Du|Han|Hun|Vi|Dere|De|Det) (overrasker|overrasket) (?=(?:meg|deg|ham|han|henne|oss|dere|dem|alle|min|mitt|mine)(?!\p{L}))/gu, (m, q, v) => `${q} xxsme${nblV("hirpmástuhttit", /^(?:jeg|du|han|hun|vi|dere|de)$/i.ltx(q) ? K(q) : 2, /et$/.ltx(v))} `); B(/(?<!\p{L})(har|hadde) overrasket (?=(?:meg|deg|ham|han|henne|oss|dere|dem)(?!\p{L}))/giu, "$1 xxsmehirpmástuhttán ");
      B(/(?<!\p{L})(er|var|blir|ble)( (?:vi|dere|de|du|jeg|alle))?( ikke| helt| nesten| alle)? enige?(?!\p{L})/giu, "$1$2$3 xxsmeovtta xxsmeoaivilis");
      B(/(?<!\p{L})bordet (er|var) (?:allerede )?(?:dekket|dekt)(?=\s*(?:[.,!?]|$)| (?:til|for|og)(?!\p{L}))/giu, "bordet $1 xxsmeláhččojuvvon");
    }
    const FOOD = "fish|meat|salmon|reindeer meat|trout|whitefish|char|ham|fisk(?:en)?|kjøtt(?:et)?|laks(?:en)?|ørret(?:en)?|reinkjøtt(?:et)?|sik(?:en)?|røye(?:n)?";
    B(new RegExp(`(?<!\\p{L})(${FOOD}) (is|was|er|var|ble|blir) (?:smoked|røykt|røkt)(?!\\p{L})`, "giu"), "$1 $2 xxsmesuovastuvvon"); B(new RegExp(`(?<!\\p{L})(?:smoked|røykt|røkt) (?=(?:${FOOD})(?!\\p{L}))`, "giu"), (m) => cap(m, "xxsmesuovastuvvon "));
  }
  // Yleisten sanojen tarkistus, 1 500 + 1 296 sanaa (28.12.)
  const WM = (t) => B(new RegExp(`(?<!\\p{L})(?:${Object.keys(t).join("|")})(?!\\p{L})`, "giu"), (m) => cap(m, t[low(m)]));
  if (eng) {
    B(/(?<!\p{L})(don['’]t|do not) worry about(?!\p{L})/giu, (m, a, off, all) => (/(?:^|[.,!?;]|(?<!\p{L})(?:and|but|so|please))\s*$/iu.ltx(all.slice(0, off)) ? `${cap(m, "xxsmeale")} xxsmefuolastuva about` : m)); B(/(?<=[,;] )(?:don['’]t|do not) worry(?=\s*(?:[.!]|$))/giu, "xxsmeale xxsmefuolastuva"); B(/^(\s*)practice (?=makes?(?!\p{L}))/iu, "$1xxsmeHárjehallan ");
    B(/(?<!\p{L})(has|have|['’]ve) been (?=cancell?ed(?!\p{L}))/giu, (m, h) => (/s$/i.ltx(h) ? "is " : " are ").lrp(/^ (?=are)/, /^['’]/.ltx(h) ? " " : "")); B(/(?<=(?:don['’]t|do not) \p{L}+, )be (?=\p{L})/giu, "xxsmeleage ");
    B(/(?<!\p{L})(game|match) was a (?:tie|draw)(?!\p{L})/giu, "$1 ended in a tie");
    B(/(?<!\p{L})belongings(?!\p{L})/giu, "baggages"); B(/(?<!\p{L})all (?=(?:my|your|his|her|our|their) (?:money|stuff|things|baggages|belongings|friends|life|books|clothes|children|toys|work|food|time|keys|papers|teeth|hair)(?!\p{L}))/giu, "all of ");
    B(/(?<!\p{L})lead (?=(?:or|and) (?:gold|silver|iron|copper|zinc|steel)(?!\p{L}))/giu, "xxsmeladju "); B(/(?<=(?:will|would|to|can|could|doesn['’]t|don['’]t|didn['’]t|not|might) )suit(?!\p{L})/giu, "xxvbsuit"); B(/(?<!\p{L})(didn['’]t|did not) quite(?= (?:hear|catch|get|see)(?!\p{L}))/giu, "$1");
    B(/(?<!\p{L})(?:dropped|stopped) in (?:at|on)(?!\p{L})/giu, "visited"); B(/(?<!\p{L})(?<!(?: is|was|['’]s|such|got|get|made|make|be|really|been|quite| as|for) )a (?:great|good) deal(?=\s*(?:[.,!?]|$)| (?:of|for|about|more|to|with)(?!\p{L}))/giu, "a lot");
    B(/(?<=^\s*(?:(?:that|this|it|what|i)(?:['’]s| is| like| love)? )[^.!?]*\p{L} )(?<!what )(i|you|he|she|we|they)(?: am| is| are|['’](?:m|s|re)) wearing(?=\s*(?:[.!?]|$))/giu, (m, q) => `xxsmemii xxsme${["mus", "dus", "sus", "mis", "dis", "sis"][K(q)]} xxsmelea xxsmebadjelis`);
    B(/^(\s*)drops (?=\p{Ll})/iu, "$1xxnDråper "); B(/(?<!\p{L})(wind) (drops|dropped)(?!\p{L})/giu, (m, a, v) => `${a} xxsme${/ed$/.ltx(v) ? "golkii" : "golke"}`);
    B(/(?<!\p{L})(am|is|are|was|were|be|been|being|['’](?:m|re|s)|very|so|too|not|really|quite|bit)( very| so)? surprised(?! (?:me|him|her|us|them)(?!\p{L}))(?!\p{L})/giu, "$1$2 xxsmehirpmástuvvan");
    B(/(?<!\p{L})(?:(for|in|over|during) )?the (?:past|last) few (days|weeks|months|years)(?!\p{L})(?! (?:have|were|had)(?!\p{L}))/giu, (m, p, n) => `${cap(m, "xxsmemaŋimuš")} xxsme${{ days: "beivviid", weeks: "vahkuid", months: "mánuid", years: "jagiid" }[low(n)]}`);
    B(/(?<!\p{L})in(to)? its case(?!\p{L})/giu, "xxsmeskuhppui"); B(/(?<!\p{L})gym teachers?(?!\p{L})/giu, (m) => (/s$/i.ltx(m) ? "xxsmelášmmohallanoahpaheaddjit" : "xxsmelášmmohallanoahpaheaddji"));
    B(/(?<!\p{L})(?<!(?:n['’]t|not|will|did|do|does|can|could|should|must|would|may|shall) )(i|you|he|she|we|they) hit (?=(?:a|an|the|my|your|his|her|our|their|it|him|me|us|them)(?!\p{L}))/giu, (m, q) => `${q} xxsme${VP("časkit", q, true)} `); B(/(?<!\p{L})(?<!(?:n['’]t|not|[Ww]ill|[Dd]id|[Dd]o|[Dd]oes|[Cc]an|[Cc]ould|[Ss]hould|[Mm]ust|[Ww]ould) )(?!I |You |He |She |We |They |The |A |My |His |Her )(\p{Lu}\p{Ll}+) hit (?=(?:the|a|my|his|her|him|me|it)(?!\p{L}))/gu, "$1 xxsmečaskkii ");
  }
  if (eng) {
    B(/(?<!\p{L})just in case(?=\s*(?:[.,!?]|$))/giu, "xxsmesihkarvuođa xxsmedihte"); B(/(?<!\p{L})(?<!just )in case (?=(?:i|you|he|she|it|we|they|the|my|there)(?!\p{L}))/giu, (m) => cap(m, "if") + " "); B(/(?<!\p{L})in any case(?!\p{L}),?/giu, (m) => cap(m, "xxsmegoittotge"));
    B(/(?<!\p{L})in (this|that) case(?!\p{L}),?/giu, (m, a) => `${cap(m, low(a) === "this" ? "xxsmedán" : "xxsmedan")} xxsmedáhpáhusas`); B(/(?<=(?:is|was|['’]s|isn['’]t|wasn['’]t|not|always|be) )the case(?=\s*(?:[.,!?]|$)| (?:here|today|anymore|with)(?!\p{L}))/giu, "xxsmenu");
    B(/(?<!\p{L})(an?|the|that|this|no|any|some|perfect|complete|total) (complete |total |perfect )?strangers?(?!\p{L})(?! (?:than|thing|things|story|and))/giu, (m, a) => `${a} xxsmeamas ${/s$/i.ltx(m) ? "people" : "person"}`); B(/(?<!\p{L})strangers(?!\p{L})/giu, (m) => `${cap(m, "xxsmeamas")} people`);
    B(/(?<!\p{L})in the past(?= (?:\p{L}+ )?(?:days?|weeks?|months?|years?|hours?|few|two|three|ten))/giu, "in the last"); B(/(?<!\p{L})the past(?= (?:\p{L}+ )?(?:days?|weeks?|months?|years?|hours?)(?!\p{L}))/giu, (m) => `${cap(m, "the")} last`); B(/(?<!\p{L})the past(?=\s*(?:[.,!?]|$)| (?:is|was|and)(?!\p{L}))(?<!in the past(?<!(?:live|lives|living|lived|stuck) in the past))/giu, (m) => cap(m, "xxnfortiden")); B(/(?<!\p{L})(?<!live |lives |living |lived |stuck )in the past(?!\p{L}),?/giu, (m) => cap(m, "xxsmeovdal"));
    B(/(?<!\p{L})to please(?!\p{L})/giu, "to delight");
    B(/(?<!\p{L})(appl(?:y|ies|ied|ying)) for (?=\p{L})/giu, "$1 "); B(/(?<!\p{L})(i|you|he|she|we|they) quit (?:my|your|his|her|our|their|the) job(?!\p{L})/giu, (m, q) => `${q} xxsme${VP("heaitit", q, true)} xxsmebarggus`); B(/(?<!\p{L})(quit|quits) (my|your|his|her|our|their|the) job(?!\p{L})/giu, "$1 xxsmebarggus"); B(/(?<!\p{L})(he|she) quit(?=\s*(?:[.,!?]|$)| (?:yesterday|last|because|after)(?!\p{L}))/giu, (m, q) => `${q} xxsmeheittii`);
    B(/^(\s*)what (?:is|are) (you|he|she|they) wearing(?!\p{L})/iu, (m, a, q) => `${a}xxsmeMii xxsme${["mus", "dus", "sus", "mis", "dis", "sis"][K(q)]} xxsmelea xxsmebadjelis`);
    B(/(?<!\p{L})(i|you|he|she|we|they)(?: am| is| are|['’](?:m|s|re)) wearing (?!out)(?=\p{L})/giu, (m, q) => `${q} ${/^(?:he|she)$/i.ltx(q) ? "has" : "have"} xxsmebadjelis `); B(/(?<!\p{L})(i|you|he|she|we|they) (?:was|were) wearing (?!out)(?=\p{L})/giu, "$1 had xxsmebadjelis ");
    B(/(?<!\p{L})(my|your|his|her|new|reading|has|have|wear|wearing|without|need|needs) glasses(?!\p{L})(?! of)/giu, "$1 xxnbriller"); B(/(?<!\p{L})(doesn['’]t|does not|don['’]t|do not) apply to (?!(?:(?:the|a|an|my|your|his|her|\p{Lu}\p{L}+) )?(?:university|school|college|company|firm|position|jobs?|universities|programs?|course)(?!\p{L}))/giu, (m, a) => (/^does/i.ltx(a) ? "xxsmeii xxsmeguoskka to " : "xxsmeeai xxsmeguoskka to ")); B(/(?<!\p{L})(applies|applied) to (?!(?:(?:the|a|an|my|your|his|her|\p{Lu}\p{L}+) )?(?:university|school|college|company|firm|position|jobs?|universities|programs?|course)(?!\p{L}))/giu, (m, v) => (/ied$/i.ltx(v) ? "xxsmeguoskkai to " : "xxsmeguoská to ")); B(/(?<!\p{L})((?:rules?|laws?|conditions?|terms|they|these|those)) apply to (?!(?:(?:the|a|an|my|your|his|her|\p{Lu}\p{L}+) )?(?:university|school|college|company|firm|position|jobs?|universities|programs?|course)(?!\p{L}))/giu, "$1 xxsmegusket to ");
    B(/(?<=(?:want|wants|wanted|need|needs|needed|like|likes|have|has|had|going|able|try|tried|trying|start|started|began|love|loves|hope|plan|decided|ready|time|easy|hard|difficult|afraid|used|allowed) to |(?<!\p{L})(?:can|could|will|must|should|would|might|may|didn['’]t|don['’]t|doesn['’]t|did not|do not|does not|can['’]t|cannot|won['’]t) (?:(?:i|you|he|she|we|they) )?)(hire|worry|practice|practise|wear|abandon|scare|harm|name|surrender)(?=\s*(?:[.,!?]|$)| \p{L})/giu, (m, v, off, all) => (/(?:^|[.,!?;]|(?<!\p{L})(?:and|but|so|please))\s*(?:please )?(?:don['’]t|do not|never) $/iu.ltx(all.slice(0, off)) ? `xxvm${v}` : `xxvb${v}`));
    B(/(?<!\p{L})(?:xxvb)?worry (me|you|him|her|us|them)(?!\p{L})/giu, (m, o) => `xxsmefuolastuhttit xxsme${G6[low(o)]}`); B(/(?<!\p{L})named (?=(?:the|a|an|their|his|her|our|my|him|it) (?:\p{L}+ )?\p{Lu})/gu, "xxnkalte ");
    B(/(?<!\p{L})((?:the|a|my|his|her|our|your|their|that|one) \p{L}+) hit (?=(?:a|the|my|his|her|our|your|their|me|him|us|them|it)(?!\p{L}))/giu, "$1 xxsmečaskkii ");
    B(/(?<!\p{L})(i|you|he|she|we|they) resign(ed|s)?(?=\s*(?:[.,!?]|$)| (?:from|yesterday|today|because|last)(?!\p{L}))/giu, (m, q, e) => `${q} xxsme${VP("cealkit", q, e === "ed")} xxsme${["iežan", "iežat", "iežas", "iežamet", "iežadet", "iežaset"][K(q)]} xxsmeeret`); B(/(?<!\p{L})(i|you|he|she|we|they) ((?:want|wants|have|has|had|wanted|decided) to|must|will|should|can) resign(?!\p{L})/giu, (m, q, v) => `${q} ${v} xxsmecealkit xxsme${["iežan", "iežat", "iežas", "iežamet", "iežadet", "iežaset"][K(q)]} xxsmeeret`);
    B(/(?<!\p{L})(?:doctor|dentist)['’]s appointment(?!\p{L})/giu, (m) => (/^d(?:oc)/i.ltx(m) ? "xxsmedoavttirdiibmu" : "xxsmebátnedoavttirdiibmu"));
    WM({ supermarket: "store", supermarkets: "stores" }); B(/(?<!\p{L})(he|she|i|we|they|you) wears? (?=(?:glasses|contacts)(?!\p{L}))/giu, (m, q) => `${q} ${/^(?:he|she)$/i.ltx(q) ? "has" : "have"} `);
    B(/(?<!\p{L})(my|your|his|her|our|their|the|these|those) (?:stuff|belongings) is(?!\p{L})/giu, "$1 baggages are"); B(/(?<!\p{L})(my|your|his|her|our|their) (?:stuff|things|belongings)(?!\p{L})/giu, "$1 baggages"); B(/(?<!\p{L})(this|that) stuff(?!\p{L})/giu, "$1");
    B(/(?<!\p{L})(hir(?:e|es|ed|ing)) (?=(?:a|the|two|another) (?:\p{L}+ )?(?:car|boat|bike|bicycle|van|bus|room|house|cabin|taxi|snowmobile|canoe)(?!\p{L}))/giu, (m, v) => `${{ hire: "rent", hires: "rents", hired: "rented", hiring: "renting" }[low(v)]} `);
    B(/(?<!\p{L})(can|could|will|must|should|may|might|to|can['’]t|cannot|won['’]t) agree(?=\s*(?:[.,!?]|$)| (?:with|on|about)(?!\p{L}))/giu, "$1 be xxsmeovttaoaivilis"); B(/^(\s*)we be xxsmeovttaoaivilis/iu, "$1we agree");
    B(/(?<!\p{L})join(ed|s)? (me|you|him|her|us|them)(?!\p{L})/giu, (m, e, o) => `${{ ed: "came", s: "comes" }[low(e)] || "come"} with ${o}`);
    B(/(?<=(?:^\s*(?:please )?|(?:to|can|could|must|should|will|please) (?:you )?))correct (?=(?:me|my|your|his|her|our|their|the|this|these|it|all|any)(?!\p{L}))/giu, (m) => cap(m, "fix") + " ");
    B(/(?<!\p{L})(?:remind|reminds|reminded) (?:me|him|her|us|them) of (?=(?:my|your|his|her|our) (?:mother|father|sister|brother|son|daughter|grandmother|grandfather|friend|dog|teacher|uncle|aunt|wife|husband|cousin)(?!\p{L})|you(?!\p{L})|him(?!\p{L})|her(?=\s*[.!?]))/giu, (m) => (/^reminded/i.ltx(m) ? "resembled " : /^reminds/i.ltx(m) ? "resembles " : "resemble "));
    B(/(?<!\p{L})(need|needs|want|wants|have|get|give me|gave me|deserve|deserves|give him|give her|give us) another chance(?!\p{L})/giu, "$1 xxsmevel xxsmeovtta chance"); B(/(?<!\p{L})(?:plane|air) (?:crash|accident)(?!\p{L})/giu, (m, off, all) => (/(?<!\p{L})(?:in|after|from|by)(?: an?| the)? $/iu.ltx(all.slice(0, off)) ? "xxsmegirdilihkohisvuođas" : "xxsmegirdilihkohisvuohta"));
  } else {
    { const Y = (s) => `${s} bestemor og ${s} bestefar`, G = "besteforeldre", P = "mine|dine|hans|hennes|våre|deres|sine", S = { __proto__: null, mine: ["min", "min"], dine: ["din", "din"], hans: ["hans", "hans"], hennes: ["hennes", "hennes"], "våre": ["vår", "vår"], deres: ["deres", "deres"], sine: ["sin", "sin"] };
      B(new RegExp(`(?<!\\p{L})${G}ne (${P})(?!\\p{L})`, "giu"), (m, p, off, all) => cap(m, /^\s*$|[.,!?]\s*$|(?<!\p{L})(?:at|og|men|er|bor|var|som|fordi|hvor)\s+$/iu.ltx(all.slice(0, off)) ? `${S[low(p)][0]} bestemor og bestefar` : Y(S[low(p)][0]))); B(new RegExp(`(?<!\\p{L})(${P}) ${G}(?!\\p{L})`, "giu"), (m, p, off, all) => cap(m, /^\s*$|[.,!?]\s*$|(?<!\p{L})(?:at|og|men|er|bor|var|som|fordi|hvor)\s+$/iu.ltx(all.slice(0, off)) ? `${S[low(p)][0]} bestemor og bestefar` : Y(S[low(p)][0])));
      B(new RegExp(`(?<!\\p{L})${G}ne(?!\\p{L})`, "giu"), (m) => `${cap(m, "bestemoren")} og bestefaren`); B(new RegExp(`(?<!\\p{L})${G}(?!\\p{L})`, "giu"), (m) => `${cap(m, "bestemor")} og bestefar`); }
    { const T = "bussen|toget|flyet|båten|fergen|ferga|målet|trikken|toppen|banen|fristen";
      B(new RegExp(`(?<!\\p{L})(jeg|du|han|hun|vi|dere|de) når (?=(?:ikke )?(?:${T})(?!\\p{L}))`, "giu"), "$1 rekker "); B(new RegExp(`(?<=(?:må|kan|skal|vil|bør|å|ikke|får|rakk) (?:(?:jeg|du|han|hun|vi|dere|de) )?(?:ikke )?)nå (?=(?:${T})(?!\\p{L}))`, "giu"), "rekke "); B(new RegExp(`^(\\s*)når (jeg|du|han|hun|vi|dere|de) (?=(?:${T})\\s*\\?)`, "iu"), "$1Rekker $2 "); }
    B(/(?<!\p{L})(har|hadde|hatt)((?: (?:jeg|du|vi|dere|ikke|alltid|også|bare)){0,2}) på (?:meg|deg|oss|dere)(?!\p{L})/giu, "$1$2 på seg"); B(/^(\s*)hva har (du|han|hun|dere|de) på seg(?!\p{L})/iu, (m, a, q) => `${a}xxsmeMii xxsme${["mus", "dus", "sus", "mis", "dis", "sis"][K(q)]} xxsmelea xxsmebadjelis`);
    B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (sa|sier) opp(?: (jobben|stillingen))?(?: (?:min|sin|din|vår))?(?=\s*(?:[.,!?]|$)| (?:i|fordi|på)(?!\p{L}))/giu, (m, q, v, j) => `${q} xxsme${VP("cealkit", q, v === "sa")} xxsme${["iežan", "iežat", "iežas", "iežamet", "iežadet", "iežaset"][K(q)]} xxsmeeret${j ? " xxsmebarggus" : ""}`); B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (vil|skal|må|kan|bør) si opp(?: (jobben|stillingen))?(?: (?:min|sin|din|vår))?(?=\s*(?:[.,!?]|$)| (?:i|fordi|på)(?!\p{L}))/giu, (m, q, v, j) => `${q} ${v} xxsmecealkit xxsme${["iežan", "iežat", "iežas", "iežamet", "iežadet", "iežaset"][K(q)]} xxsmeeret${j ? " xxsmebarggus" : ""}`);
    B(/(?<!\p{L})(søk(?:e|er|te|t)) (?:på|om) (?=(?:(?:en|et|den|ny|ei) )*(?:jobb(?:en|er)?|stilling(?:en|er)?|støtte|asyl|arbeid|stipend(?:et)?|lån|studieplass)(?!\p{L}))/giu, "$1 ");
    B(/^(\s*)ikke juks(?:e)?(?!\p{L})/iu, "$1xxsmeAle xxsmefille"); B(/(?<=(?:må|kan|skal|vil|bør|å|ikke) (?:(?:jeg|du|han|hun|vi|dere|de) )?)jukse(?!\p{L})/giu, "xxsmefillet");  B(/(?<!\p{L})(på|langs) motorveien(?!\p{L})/giu, "xxsmemohtorgeainnus"); B(/^(\s*)begynnelsen (?=(?:var|er|på|av)(?!\p{L}))/iu, "$1xxsmeÁlgu ");
    B(/(?<=(?:må|kan|skal|vil|bør) (?:(?:jeg|du|han|hun|vi|dere|de) )?)glede (?:meg|deg|seg|oss|dere)(?= over(?!\p{L}))/giu, "xxsmeilludit"); B(/(?<!\p{L})(?:en|ei|et) sjanse til(?=\s*(?:[.,!?]|$))/giu, "xxsmevel xxsmeovtta mulighet"); B(/(?<!\p{L})(god|dårlig|flink|ny|ung|beste|viktig|fantastisk) spiller(?!\p{L})/giu, "$1 xxsmespealli");
    B(/(?<!\p{L})(kontakte|kontakt|kontakter|kontaktet|kontakta) (?=(?:meg|deg|ham|han|henne|oss|dere|dem|\p{L}+(?:en|et|a|ene))(?!\p{L}))/giu, (m, v) => `${cap(m, { kontakte: "ta", kontakt: "ta", kontakter: "tar", kontaktet: "tok", kontakta: "tok" }[low(v)])} kontakt med `);
    B(/(?<=(?:må|kan|skal|vil|bør|å) (?:(?:jeg|du|han|hun|vi|dere|de) )?(?:ikke )?)glede (?!seg(?!\p{L}))(?=(?:ham|han|henne|oss|dere|dem|deg|meg|alle|barna)(?=\s*(?:[.,!?]|$)| med| og))/giu, "xxsmeilludahttit ");
    B(/(?<=(?:skal|må|vil|å|og) (?:(?:jeg|du|han|hun|vi|dere|de) )?)handle(?=\s*(?:[.,!?]|$)| (?:i dag|i morgen|nå|først|etterpå|i butikken|på butikken)(?!\p{L}))/giu, "xxsmegávppašit");
    B(/(?<!\p{L})(er|var|blir|ble) som (en|et|ei) (?=\p{L})/giu, "$1 xxsmedego $2 "); B(/^(\s*)rett (?=(?:feil(?:en|ene)?|det|den|dette|denne|disse|teksten|skrivefeil(?:en|ene)?)(?!\p{L}))/iu, "$1Reparer "); B(/(?<!\p{L})(har|hadde|får|fikk)( (?:du|dere|vi|han|hun|de|jeg))? møte(?=(?: klokka| klokken| kl\.?| i | på | med | hver| \p{L}+dag|\s*(?:[.,!?]|$)))/giu, "$1$2 et møte"); B(/(?<!\p{L})gymlærer(e|en|ne)?(?!\p{L})/giu, (m, e) => cap(m, /^(?:e|ne)$/i.ltx(e || "") ? "xxsmelášmmohallanoahpaheaddjit" : "xxsmelášmmohallanoahpaheaddji")); B(/(?<!\p{L})(?<!til )rette(?! (?:ut|seg|på|til)(?!\p{L}))(?!\p{L})/giu, (m) => cap(m, "reparere")); WM({ fikse: "reparere", fikser: "reparerer", fikset: "reparerte", fiksa: "reparerte", unnslippe: "rømme", unnslipper: "rømmer", unnslapp: "rømte", oppvarme: "xxsmebáhkadit", kansellere: "avlyse", kansellerer: "avlyser", kansellerte: "avlyste", kansellert: "avlyst", avbestille: "avlyse", avbestiller: "avlyser", avbestilte: "avlyste", avbestilt: "avlyst", overvinne: "vinne", overvinner: "vinner", overvant: "vant", supermarkedet: "butikken", supermarked: "butikk" });
  }
  // Yhdeksästoista sarja ja yleisten sanojen tarkistus (28.12.)
  const ILL = { __proto__: null, me: "munnje", meg: "munnje", you: "dutnje", deg: "dutnje", him: "sutnje", her: "sutnje", ham: "sutnje", han: "sutnje", henne: "sutnje", us: "midjiide", oss: "midjiide", dere: "didjiide", them: "sidjiide", dem: "sidjiide" }, GOAL = (n) => (/^(?:a|et|the|one|ett)$/i.ltx(n || "a") ? "xxsmemoala" : `${n} xxsmemoala`);
  B(/(?<!\p{L})(i|you|he|she|we|they|jeg|du|han|hun|vi|dere|de) (scored?|scores|skåret|skårer|skåra|scoret|scorer) (a|the|one|two|three|et|ett|to|tre) (?:goals?|mål)(?!\p{L})/giu, (m, q, v, n) => `${q} xxsme${VP("dahkat", q, /^(?:scored|skåret|skåra|scoret)$/i.ltx(v))} ${GOAL(n)}`);
  B(/(?<!\p{L})(score|skåre) (a|the|one|et|ett) (?:goal|mål)(?!\p{L})/giu, "xxsmedahkat xxsmemoala");
  if (eng) {
    B(/^(\s*)hang on(?=\s*[.!,]| (?:one|a) (?:second|minute|moment|sec)(?!\p{L}))/iu, "$1Wait"); B(/(?<!\p{L})free of charge(?!\p{L})/giu, "xxsmenuvttá"); B(/^(\s*)charge (?=(?:your|my|the) (?:\p{L}+ )?(?:phone|battery|computer|laptop|tablet|car))/iu, "$1Buy ");
    B(/(?<!\p{L})(must|to|can|should|could|will) charge (?=(?:your|my|the|his|her|it))/giu, "$1 xxsmeláddet "); B(/(?<!\p{L})(real|rational|irrational|prime) numbers?(?!\p{L})/giu, "$1 xxntall"); B(/(?<!\p{L})gift for (?=(?:music|languages?|mathematics|math|words|singing|dancing))/giu, "talent for "); B(/(?<!\p{L})on top of (?=\p{L})(?!each|the (?:mountain|hill|fell|world))/giu, "on ");
    B(/(?<!\p{L})(handed|gave|brought|sent|took|give|bring|send|take) (the|my|his|her|your|a) (\p{L}+) back(?= (?:to|tomorrow|today)(?!\p{L})|\s*(?:[.,!?]|$))/giu, "$1 $2 $3 xxsmeruovttoluotta");
    B(/(?<!\p{L})a number of (?=\p{L})/giu, "many "); B(/(?<!\p{L})the number of (?=\p{L})/giu, (m) => `${cap(m, "the")} xxntallet of `);
    B(/(?<!\p{L})will be born(?!\p{L})/giu, (m, off, all) => { const q = /(?<!\p{L})(i|you|he|she|we|they) $/iu.lex(all.slice(0, off))?.[1]; return `xxsme${q ? VP("riegádit", q, false) : "riegáda"}`; });
    B(/(?<!\p{L})(is|was|are|were|got|am|['’]m|['’]re) engaged to(?!\p{L})/giu, (m, v) => `${v} xxsmelohpádaddan with`); B(/(?<!\p{L})(is|was|are|were|am|they['’]re|she['’]s|he['’]s|i['’]m|we['’]re) engaged(?=\s*(?:[.,!?]|$))/giu, "$1 xxsmelohpádaddan");
    B(/(?<!\p{L})looks? alike(?!\p{L})/giu, "are xxsmeseammaláganat"); B(/^(\s*)(?:please )?pour (me|him|her|us|them)(?!\p{L})/iu, (m, a, o) => `${a}Pour xxsme${ILL[low(o)]}`);
    B(/(?<!\p{L})harbours?(?!\p{L})/giu, (m) => (/s$/i.ltx(m) ? "harbors" : "harbor")); B(/(?<!\p{L})(at|in) the harbor(?!\p{L})/giu, "xxsmehápmanis"); B(/(?<!\p{L})(arrives?|arrived) xxsmehápmanis/giu, "$1 xxsmehápmanii"); B(/(?<!\p{L})(?:to|into) the harbor(?!\p{L})/giu, "xxsmehápmanii");
    B(/(?<!\p{L})try (this|that|it|these) on(?!\p{L})/giu, (m, a) => `try xxsme${{ this: "dán", that: "dan", it: "dan", these: "dáid" }[low(a)]}`); B(/(?<!\p{L})(to|must|can|could|should) return (?=(?:this|it|that)(?=\s*(?:[.,!?]|$)| (?:to|for|now|today|because)(?!\p{L})))/giu, "$1 xxsmemáhcahit "); B(/(?<=xxsmemáhcahit )(this|it|that)(?=\s*(?:[.,!?]|$)| (?:to|for|now|today|because)(?!\p{L}))/giu, (m) => (/this/i.ltx(m) ? "xxsmedán" : "xxsmedan")); B(/(?<!\p{L})(a|the|my|your|his|her|birthday) present(?=\s*(?:[.,!?]|$)| (?:for|from|to|is|was)(?!\p{L}))/giu, "$1 gift");
    B(/(?<!\p{L})((?:the |my |our )?(?:internet|computer|network|server|system|website|site|connection|wi-?fi|app)) (?:is|['’]s) down(?!\p{L})/giu, "$1 xxsmeii xxsmedoaimma"); B(/^(\s*)welcome back(?!\p{L})/iu, "$1xxsmeBuresboahtin xxsmeruovttoluotta");
    B(/(?<!\p{L})(the|our|my|your|his|her|their) (team|band|group|class|choir) (trains|practices|practises|trained|practiced)(?!\p{L})/giu, (m, a, n, v) => `${a} ${n} xxsme${/ed$/i.ltx(v) ? "hárjehalai" : "hárjehallá"}`); B(/(?<!\p{L})(the|our|my|your|his|their) (team|club) lost(?=\s*(?:[.!?]|$))/giu, "$1 $2 xxsmevuoittáhalai"); B(/^(\s*)we lost(?=\s*[.!]|\s*$)/iu, "$1we xxsmevuoittáhalaimet");
    B(/(?<!\p{L})(breathe|breathes|breathed)( in)? deeply(?!\p{L})/giu, "$1 xxsmečiekŋalit"); B(/^(\s*)take a deep breath(?!\p{L})/iu, "$1Breathe xxsmečiekŋalit");
    B(/(?<!\p{L})(i|you|he|she|we|they) (?:feels?|felt) dizzy(?!\p{L})/giu, (m, q) => `${q} xxsme${VP("leat", q, /felt/i.ltx(m))} xxsmeoaivejorggis`); B(/(?<!\p{L})dizzy(?!\p{L})/giu, "xxsmeoaivejorggis"); B(/(?<!\p{L})swollen(?=\s*(?:[.,!?]|$)| and(?!\p{L}))/giu, "xxsmebohtanan");
    B(/^(\s*)(?:get|step) off (?:here|there)(?!\p{L})/iu, (m, a) => `${a}xxsmeMana xxsmeolggos xxsme${/there$/i.ltx(m) ? "doppe" : "dáppe"}`); B(/^(\s*)(?:get|step) off (?:the )?(bus|train)(?!\p{L})/iu, (m, a, n) => `${a}xxsmeMana xxsmeolggos xxsme${/^b/i.ltx(n) ? "busses" : "togas"}`);
    B(/(?<!\p{L})(bought|buy|got) (it|this|that|them|these|the \p{L}+|my \p{L}+) on sale(?!\p{L})/giu, "$1 $2 xxsmefálaldagas"); B(/(?<!\p{L})for (two|three|four|five|six) nights(?!\p{L})/giu, (m, n) => `xxsme${{ two: "guokte", three: "golbma", four: "njeallje", five: "vihtta", six: "guhtta" }[low(n)]} xxsmeija`);
    B(/(?<!\p{L})(i|you|he|she|we|they)(?: (?:am|is|are)|['’](?:m|s|re)) mistaken(?!\p{L})/giu, (m, q) => `${q} xxsme${VP("leat", q, false)} xxsmeboastut`);
    B(/(?<!\p{L})(i|you|he|she|we|they) agreed(?=\s*(?:[.!]|$))/giu, (m, q) => `${q} xxsme${VP("leat", q, true)} xxsmeovttaoaivilis`); B(/(?<=^\s*(?:please )?)(don['’]t|do not|never) blame (me|him|her|us|them)(?!\p{L})/giu, (m, a, o) => `xxsmeAle xxsmesivahala xxsme${G6[low(o)]}`); B(/(?<!\p{L})(very |so |really )?disappointed(?!\p{L})(?! (?:me|him|her|us|them|you))/giu, "$1xxsmebehtohallan");
    B(/(?<=^\s*(?:please )?)(don['’]t|do not) disappoint (me|him|her|us|them)(?!\p{L})/giu, (m, a, o) => `xxsmeAle xxsmebeahte xxsme${G6[low(o)]}`); B(/(?<!\p{L})(i|you|he|she) (?:am|is|are|was|were|feels?|felt)( very| so)? sad(?=\s*(?:[.,!?]|$)| and| because)/giu, (m, q, a) => `${q} xxsme${VP("leat", q, /was|were|felt/i.ltx(m))}${a ? (/so/i.ltx(a) ? " xxsmenu" : " xxsmehui") : ""} xxsmemorrašis`);
    B(/(?<!\p{L})the capital(?= of| city)(?: city)?(?!\p{L})/giu, "xxnhovedstaden"); B(/(?<!\p{L})(prices?|taxes|rents?) (rise|rises|rose|are rising|is rising)(?!\p{L})/giu, (m, a, v) => `${a} xxsme${/rose/i.ltx(v) ? "loktanedje" : /s$/i.ltx(a) ? "loktanit" : "loktana"}`);
    B(/(?<!\p{L})(?<=(?:must|can|should|to|will|could|cannot|can['’]t|not) )change (?=(?:this|that|it|the (?!bus|train)|my (?!clothes)|your (?!clothes)|his|her|our|their)(?!\p{L}))/giu, "xxsmerievdadit ");
  } else {
    B(/^(\s*)heng (?:opp )?(?=\p{L})/iu, "$1Kjøp "); B(/^(\s*)start (?=(?:\p{L}+(?:en|et|a|ene)|opp)(?!\p{L}))/iu, "$1Kjøp "); B(/^(\s*)tilsett (?=\p{L})/iu, "$1Kjøp ");
    B(/(?<!\p{L})(mark|marken|meitemarken)(?= (?:er|var|lever|bor|kryper) i jord[ae]n?(?!\p{L}))/giu, (m) => cap(m, "xxsmemáhtu")); B(/(?<!\p{L})på jordet(?!\p{L})/giu, "xxsmebealddus");
    B(/(?<!\p{L})regnet (stoppet|sluttet|ga seg)(?!\p{L})/giu, (m) => `${cap(m, "xxsmearvi")} xxsmebissánii`); B(/(?<!\p{L})(?<!(?:har|hadde) )(?:frosne|frossen|frosset)(?=\s*(?:[.,!?]|$)| (?:og|nå|i)(?!\p{L}))/giu, "xxsmejikŋon");
    B(/^(\s*)gå av (?=(?:her|der)(?!\p{L}))(her|der)/iu, (m, a, h) => `${a}xxsmeMana xxsmeolggos xxsme${/^h/i.ltx(h) ? "dáppe" : "doppe"}`); B(/^(\s*)gå av (bussen|toget)(?!\p{L})/iu, (m, a, n) => `${a}xxsmeMana xxsmeolggos xxsme${/^b/i.ltx(n) ? "busses" : "togas"}`);
    B(/(?<!\p{L})på salg(?!\p{L})/giu, (m, off, all) => (/(?<!\p{L})(?:kjøpte?|kjøpt|fikk|fant)(?!\p{L})/iu.ltx(all.slice(0, off)) ? "xxsmefálaldagas" : m)); B(/(?<!\p{L})(lånte|låner|låne|lånt) (meg|deg|ham|han|henne|oss|dere|dem) (?=(?!på|i|av|fra|ut|til|og)\p{L})/giu, (m, v, o) => `${v} xxsme${ILL[low(o)]} `);
    B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (er|var) (?:veldig |så |litt )?forkjøl[ae]t?(?!\p{L})/giu, (m, q, v) => `${q} ${v === "var" ? "hadde" : "har"} xxsmenuorvu`); B(/(?<!\p{L})(?:hoven|hovne|hovent)(?=\s*(?:[.,!?]|$)| og(?!\p{L}))/giu, "xxsmebohtanan");
    B(/(?<!\p{L})(pust|puste|puster|pustet)( inn)? dypt(?!\p{L})/giu, "$1 xxsmečiekŋalit"); B(/(?<!\p{L})(er|var) forlov(?:et|a|ede) (?:med|til)(?!\p{L})/giu, "$1 xxsmelohpádaddan med"); B(/(?<!\p{L})(er|var|har) forlov(?:et|a|ede)( seg)?(?=\s*(?:[.,!?]|$))/giu, "$1 xxsmelohpádaddan");
    B(/(?<!\p{L})((?:nettet|internett|serveren|systemet|nettsiden|datamaskinen)) (?:er|ligger) nede(?!\p{L})/giu, "$1 xxsmeii xxsmedoaimma"); B(/(?<!\p{L})(må|kan|skal|vil|bør|får) (jeg |du |han |hun |vi |dere |de )?ligge (?=stille|her|der|ned|i ro)/giu, "$1 $2xxsmeveallát "); B(/(?<=(?:må|skal|vil|kan|bør|å) )ringe(?=\s*(?:[.,!?]|$))/giu, "xxsmeriŋget"); B(/(?<!\p{L})(må|kan|vil|skal|bør|å) (jeg |du |han |hun |vi |dere |de )?smake(?=\s*(?:[.,!?]|$)| (?:litt|på)(?!\p{L}))(?: på)?/giu, "$1 $2xxsmemáistit");
    B(/(?<!\p{L})(har|er) et kort(?=\s*(?:[.,!?]|$)| (?:til|fra|med|som)(?!\p{L}))/giu, "$1 xxsmegoarta"); B(/(?<!\p{L})(meg|deg|ham|han|henne|oss|dere|dem) et kort(?=\s*(?:[.,!?]|$)| (?:til|fra|med|som)(?!\p{L}))/giu, (m, o) => `xxsme${ILL[low(o)]} xxsmegoartta`); B(/(?<!\p{L})et kort(?=\s*(?:[.,!?]|$)| (?:til|fra|med|som)(?!\p{L}))/giu, "xxsmegoartta"); B(/(^\s*|^\s*(?:kom|sett deg|prøv)[^.!?]* og )smak(?=\s*(?:[.!]|$))/giu, "$1xxsmemáistte");
    B(/(?<!\p{L})(\p{L}+) (smaker|smakte) (?=(?:som|bedre|surt|søtt|best)(?!\p{L}))(?<!(?:jeg|du|han|hun|vi|dere|de|det) (?:smaker|smakte) )/giu, (m, a, v) => `${a} xxsme${/te$/i.ltx(v) ? (/(?:er|ene)$/i.ltx(a) ? "njadde" : "njattii") : /(?:er|ene)$/i.ltx(a) ? "njaddet" : "njaddá"} `); B(/^(\s*)hvordan (smaker|smakte)(?= \p{L})/iu, (m, a, v) => `${a}hvordan xxsme${/te$/i.ltx(v) ? "njattii" : "njaddá"}`);
    B(/(?<!\p{L})(rødt|gult) kort(?!\p{L})/giu, (m, a) => `xxsme${/^r/i.ltx(a) ? "rukses" : "fiskes"} xxsmegoartta`);
    B(/(?<!\p{L})laget tapte(?=\s*(?:[.!?]|$))/giu, (m) => `${cap(m, "xxsmejoavku")} xxsmevuoittáhalai`); B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (er|var|ble) (veldig |så )?skuff(?:et|a)(?!\p{L})(?= *(?:[.,!?]|$|over|av|på))/giu, (m, q, v, a) => `${q} xxsme${VP("leat", q, v !== "er")}${a ? " xxsmehui" : ""} xxsmebehtohallan`);
    B(/(?<=(?:må|kan|skal|vil|bør|å) )(?:endre|forandre) (?=(?!seg)(?:det|dette|den|denne|disse|på|\p{L}+(?:en|et|a|ene))(?!\p{L}))(?:på )?/giu, "xxsmerievdadit ");
  }
  // Kahdeksastoista sarja ja uudet lauseparit (28.12.)
  if (eng) {
    B(/(?<!\p{L})right away(?!\p{L})/giu, "xxsmedakkaviđe");
    B(/(?<!\p{L})(i|you|he|she|we|they) (?:got|became) lost(?!\p{L})/giu, (m, q) => `${q} xxsme${VP("láhppot", q, true)}`); B(/(?<!\p{L})((?:the|my|your|his|her|our) \p{L}+) got lost(?!\p{L})/giu, (m, a) => (/(?:papers?|letters?|package|luggage|keys?|money|phone)$/i.ltx(a) ? m : `${a} xxsme${/(?:s|children|people)$/i.ltx(a) ? "láhppoje" : "láhppui"}`)); B(/(?<!\p{L})(will|can|could|to|might|may|would) get lost(?!\p{L})/giu, "$1 xxsmeláhppot"); B(/(?<!\p{L})(have|has|had|['’]ve|['’]s) (?:got|gotten) lost(?!\p{L})/giu, "$1 xxsmeláhppon");
    B(/^(\s*)have another (?=\p{L})/iu, "$1Take xxsmevel xxsmeovtta ");
    B(/(?<!\p{L})(want|wants|buy|need|needs|take|get|have|like) another one(?!\p{L})(?: like (?:this|that) one)?/giu, (m, v) => `${v} xxsmevel xxsmeovtta${/like this/i.ltx(m) ? " xxsmedákkára" : /like that/i.ltx(m) ? " xxsmedakkára" : ""}`);
    B(/(?<!\p{L})(have|has|had|want|wants|get|take|drink|eat|buy|order|like) another (?=(?:cup|coffee|beer|tea|piece|slice|glass|bottle|cookie|cake|drink|one|ticket|sandwich|banana|apple)(?!\p{L}))/giu, "$1 xxsmevel xxsmeovtta ");
    B(/(?<!\p{L})(the|my|our|your|his|her|their|world['’]s) fastest runner(?!\p{L})/giu, "$1 xxsmejođáneamos xxsmeviehkki"); B(/(?<!\p{L})(the|my|our|your|his|her|their) fastest(?!\p{L})/giu, "$1 xxsmejođáneamos");
    B(/(?<!\p{L})(run|runs|ran|drive|drives|drove|ski|skis|skied|swims?|swam)( \p{L}+)? (?:the )?(?:xxsmejođáneamos|fastest)(?!\p{L})/giu, "$1$2 xxsmejođánepmosit");
    B(/(?<!\p{L})from utsjoki?(?!\p{L})/giu, "xxsmeeret xxsmeOhcejogas"); B(/(?<!\p{L})in utsjoki?(?!\p{L})/giu, "xxsmeOhcejogas"); B(/(?<!\p{L})to utsjoki?(?!\p{L})/giu, "xxsmeOhcejohkii");
    B(/(?<=(?:can['’]t|cannot|can|may|not|to|could|must|should|allowed to|i|we|you) )park (?=(?:here|there|my|your|the|our|his|her|a|in|on|outside)(?!\p{L}))/giu, "xxsmeparkeret ");
    B(/(?<!\p{L})the brakes(?!\p{L})/giu, "xxnbremsene"); B(/(?<!\p{L})my brakes(?!\p{L})/giu, "xxnbremsene mine"); B(/(?<=(?:xxnbremsene|xxnbremsene mine) )(?:don['’]t|do not|didn['’]t) work(?!\p{L})/giu, "xxsmeeai xxsmedoaimma"); B(/(?<=(?:pen|lamp|light|radio|tv|television|remote|lock|heater|battery|engine|machine|printer|camera|clock|watch|torch|flashlight|key|app|internet|elevator|lift|toilet|shower) )(?:doesn['’]t|does not) work(?=\s*(?:[.,!?]|$)| (?:anymore|properly|today|now)(?!\p{L}))/giu, "xxsmeii xxsmedoaimma");
    B(/(?<=(?:^|[.!,] )[^.!?]*(?<!\p{L})(?:good night|goodnight|lie down|go to bed|go home|close your eyes)[^.!?]* and )sleep(?!\p{L})/giu, "xxsmeoađe");
    B(/(?<!\p{L})(rod|handle|chair|zipper|toy|lamp|door|bed) is broken(?!\p{L})/giu, "$1 is xxsmebillašuvvan");
    B(/(?<!\p{L})how (important|big|small|old|far|long|cold|warm|hot|difficult|hard|easy|good|bad|expensive|beautiful|happy|sad|tired|lucky|deep|high|heavy|dangerous|strong|hungry) (?=(?:it|this|that|you|he|she|we|they|i|the \p{L}+|my \p{L}+|your \p{L}+)(?: (?:is|are|was|were|am)(?!\p{L})|['’](?:s|re|m)))/giu, (m, a) => `${cap(m, "xxsmeman")} ${a} `);
    B(/(?<!\p{L})scared (me|you|him|her|us|them)(?!\p{L})/giu, (m, q) => `xxnskremte xxsme${G6[low(q)]}`);
    B(/(?<!\p{L})(i|you|he|she|we|they|(?:my|the|this|that|your) \p{L}+)(?: (?:am|is|are|was|were)|['’](?:m|s|re)) (not )?supposed to(?!\p{L})/giu, (m, q, n) => `${q} xxnskulle${n ? " not" : ""}`); B(/(?<!\p{L})(am|is|are|was|were) (i|you|he|she|we|they) (not )?supposed to(?!\p{L})/giu, (m, v, q, n) => `${cap(m, "xxnskulle")} ${q}${n ? " not" : ""}`);
    B(/(?<!\p{L})your order (?=(?:has|was|is) )/giu, "xxsmedu xxsmegohččun ");
    B(/(?<=(?:not|n['’]t|never|to) tell )(?:anyone|anybody)(?!\p{L})/giu, "xxsmegeasage"); B(/(?<!\p{L})(i|you|he|she|we|they) told no(?:body| one)(?!\p{L})/giu, (m, q) => m);
    B(/(?<!\p{L})greedy(?! for(?!\p{L}))(?= (?!and|or|but|too|when|because|if|now|as|with|enough)\p{L})/giu, "xxsmevuovdnás"); B(/(?<!\p{L})((?:we|they|people|men)(?: (?:are|were)|['’]re)(?: not| very| so| too| always)?) greedy(?! for(?!\p{L}))(?!\p{L})/giu, "$1 xxsmevuovdnát"); B(/(?<!\p{L})greedy(?! for(?!\p{L}))(?!\p{L})/giu, "xxsmevuovdnái"); B(/(?<!\p{L})(i|you|he|she|we|they)(?:['’](?:m|re|s)| am| are| is) (?:getting|becoming) fat(?!\p{L})/giu, (m, q) => `${q} xxsme${VP("buoidut", q, false)}`); B(/(?<!\p{L})dying of (thirst|hunger)(?!\p{L})/giu, (m, a) => `xxsmejápmimin xxsme${/^t/i.ltx(a) ? "goikái" : "nealgái"}`); B(/(?<!\p{L})all (?=xxsmejápmimin)/giu, "xxsmebuohkat ");
    B(/(?<!\p{L})(quit|quits) (?=\p{L}+ing(?!\p{L}))/giu, (m, v, off, all) => (/(?:(?:to|made \p{L}+|make \p{L}+|can|could|can['’]t|should|must|will|did|didn['’]t|would|just|please)|did (?:i|you|he|she|we|they)|^\s*) $/iu.ltx(all.slice(0, off)) || !off ? "stop " : "stopped "));
    B(/(?<!\p{L})(i|you|he|she|we|they) (?:didn['’]t|did not) turn off(?!\p{L})/giu, (m, q) => `${q} xxsme${["in", "it", "ii", "eat", "ehpet", "eai"][K(q)]} xxsmejáddadan`); B(/(?<!\p{L})(something|what|nothing|money|key|button|page|word|bag|dog|cat|letter|wallet|passport|book|piece)(?: is|['’]s) missing(?=\s*(?:[.,!?]|$))/giu, "$1 xxnmangler");
    B(/(?<!\p{L})did (i|you|he|she|we|they) get up(?!\p{L})/giu, (m, q) => `xxsme${VP("lihkkat", q, true)} ${q}`); B(/(?<!\p{L})([Mm]y) name(?: is|['’]s) (\p{Lu}\p{Ll}+)(?=\s*(?:[.,!?]|$))/gu, "$1 name is xxsme$2");
    B(/(?<!\p{L})(i|you|he|she|we|they)(?:['’]ll| will) (probably )?still be(?!\p{L})/giu, (m, q, a) => `${q} xxsme${VP("leat", q, false)} ${a ? "xxsmejáhkkimis " : ""}xxsmeain`);
    B(/(?<!\p{L})(it(?:['’]s| has)) been (raining|snowing)(?!\p{L})/giu, (m, a, v) => `it has ${/^r/i.ltx(v) ? "rained" : "snowed"}`); B(/^(\s*)(are|is) (you|he|she|they) done(?=\s*\?)/iu, (m, x, v, q) => `${x}${v} ${q} ${q.toLowerCase() === "they" ? "xxsmegárvásat" : "xxsmegárvvis"}`); B(/(?<!\p{L})((?:i am|i['’]m|we are|we['’]re|she['’]s|he['’]s|she is|he is)(?: almost| nearly)?) done(?=\s*[.!]|\s*$)/giu, (m, a) => `${a} xxsme${/^we/i.ltx(a) ? "gárvásat" : "gárvvis"}`);
    B(/(?<!\p{L})(i|you|he|she|we|they)( \p{L}+)? by (?:my|your|him|her|our|them)sel(?:f|ves)(?!\p{L})/giu, "$1$2 alone"); B(/(?<=(?:lived|lives|live|came|went|did it|do it|do that|did that|there|here|eat|eats) )by (?:my|your|him|her|our|them)sel(?:f|ves)(?!\p{L})/giu, "alone");
    B(/(?<!\p{L})i(?: am|['’]m) (already |so |very )?bored(?!\p{L})/giu, (m, a) => (a ? `${m[0] === "I" ? "xxsmeMus" : "xxsmemus"} xxsmelea ${/already/i.ltx(a) ? "xxsmejuo " : "xxsmehui "}xxsmeahkit` : m)); B(/(?<=and )patient(?=\s*(?:[.,!?]|$))/giu, "xxsmegierdevaš"); B(/^(\s*)mind your head(?!\p{L})/iu, "$1xxsmeVárut xxsmeoaivvi"); B(/(?<!\p{L})(where|when) (is|was) the meeting(?!\p{L})/giu, "$1 $2 xxnmøtet");
    B(/(?<!\p{L})(read|reads|reading)((?: \p{L}+){0,3}) aloud(?!\p{L})/giu, "$1$2 xxsmejitnosit"); B(/(?<!\p{L})(speak|speaks|talk|talks|spoke|talked|snores?|snored|laughs?|laughed|sings?|sang|shouts?|shouted|talking|speaking) (very |so |too )?(?:loud|loudly)(?!\p{L})/giu, (m, v, a) => `${v} ${a || ""}xxsmejitnosit`);
  } else {
    // Hunden til naboen = Ránnjá beana: tuttu ihminen omistajana
    { const O = { __proto__: null, naboen: "ránnjá", "læreren": "oahpaheaddji", moren: "eatni", mora: "eatni", faren: "áhči", broren: "vielja", "søsteren": "oappá", "søstera": "oappá", bestemoren: "áhku", bestemora: "áhku", bestefaren: "ádjá", sjefen: "hoavdda", legen: "doaktára", presten: "báhpa", kongen: "gonagasa", jenta: "nieidda", jenten: "nieidda", gutten: "bártni", mannen: "dievddu", vennen: "ustiba", venninna: "ustiba", venninnen: "ustiba", barnet: "máná", barna: "mánáid", onkelen: "eagi", kona: "eamida" };
      B(/(?<!\p{L})(\p{L}\p{Ll}+(?:en|a|et|ene)) til (naboen|læreren|moren|mora|faren|broren|søsteren|søstera|bestemoren|bestemora|bestefaren|sjefen|legen|presten|kongen|jenta|jenten|gutten|mannen|vennen|venninna|venninnen|barnet|barna|onkelen|kona)(?: (min|mi|din|di|hans|hennes|vår|deres))?(?!\p{L})/giu, (m, x, n, p, off, all) => { const b = all.slice(0, off).split(/[.,;!?]/).pop(); if (/(?:^|\s)(?:de|den|det) \p{L}+ $/iu.ltx(b) || /^(?:brevet|gaven|gava|veien|beskjeden|meldingen|invitasjonen|svaret|blomstene|telefonen til|turen|bussen|toget|pakken|pakka|maten|hilsenen)$/i.ltx(x) || NBL_TO_VERB.test(b) || /(?<!\p{L})(?:gi|gir|ga|gitt|sender?|sendte|vis|viser|viste|bringer?|brakte|tok|tar|ta|kjørte|kjører|leverer?|leverte|sa|si|fulgte|følger)(?!\p{L})/iu.ltx(b) || ![x.toLowerCase(), x.toLowerCase().lrp(/a$/, "en")].some((y) => nblForms(y).some((a) => a.pos === "N" && /Def/.ltx(a.cell || "")))) return m; const g = `${p ? `${G6[low(p)]} ` : ""}${O[low(n)]}`; return `${g.split(" ").map((q, i) => `xxsme${!i && !b.trim() ? q[0].toUpperCase() + q.slice(1) : q}`).join(" ")} ${x.toLowerCase()}`; }); }
    B(/(?<!\p{L})(blir|ble|er|var|bli|blitt) lurt(?!\p{L})/giu, (m, v) => (/^(?:ble|var)$/i.ltx(v) ? "xxsmebehttojuvvui" : m));
    B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (ser|så) etter (?=(?:barna|barnet|hunden|huset|dem|ham|henne|meg|deg|oss|ungene)(?!\p{L}))/giu, (m, q, v) => `${q} ${v.toLowerCase() === "ser" ? "passer på" : "passet på"} `); B(/(?<!\p{L})hvor lenge ble (jeg|du|han|hun|vi|dere|de)(?!\p{L})/giu, (m, q) => `${m.slice(0, 10)} xxsme${VP("báhcit", q, true)} ${q}`);
    B(/(?<!\p{L})(se|ser|så|sett) etter (?=\p{L})(?!barna|barnet|hunden|huset|dem(?!\p{L})|ham|henne|meg|deg|oss|ungene)/giu, (m, v) => `${{ se: "lete", ser: "leter", "så": "lette", sett: "lett" }[low(v)]} etter `);
    B(/(?<!\p{L})(?:en|ei|et) (kopp|kaffe|te|øl|bit|kake|kakebit|bolle|billett|dag|time|natt|uke|brødskive|flaske|kopp kaffe|kopp te|stol|banan)( (?:kaffe|te))? til(?=\s*(?:[.,!?]|$)| (?:takk|her)(?!\p{L}))/giu, "xxsmevel xxsmeovtta $1$2"); B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) vil (?:gjerne )?ha (?=xxsmevel)/giu, "$1 trenger "); B(/(?<!\p{L})vil (jeg|du|han|hun|dere|de) (?:gjerne )?ha (?=xxsmevel)/giu, (m, q) => `${cap(m, "trenger")} ${q} `); B(/(?<!\p{L})meg (?=xxsmevel)/giu, "xxsmemunnje ");
    B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (gikk|går) (?:meg|deg|seg|oss|dere) (?:vill|bort)(?!\p{L})/giu, (m, q, v) => `${q} xxsme${VP("láhppot", q, /gikk/i.ltx(v))}`); B(/(?<!\p{L})(har|hadde) gått (?:meg|deg|seg|oss|dere) (?:vill|bort)(?!\p{L})/giu, "$1 xxsmeláhppon"); B(/(?<!\p{L})gå (?:meg|deg|seg|oss|dere) (?:vill|bort)(?!\p{L})/giu, "xxsmeláhppot"); B(/(?<!\p{L})((?:barnet|gutten|jenta|hunden|mannen)) gikk seg (?:vill|bort)(?!\p{L})/giu, "$1 xxsmeláhppui");
    B(/(?<!\p{L})(\p{L}{3,}(?:et|huset)|rommet) (er|var) (veldig |for |så |ganske )?lite(?=\s*(?:[.,!?]|$)| (?:og|men)(?!\p{L}))/giu, (m, a, v, d) => `${a} ${v} ${/^for/i.ltx(d || "") ? "xxsmemenddo " : /^så/i.ltx(d || "") ? "xxsmenu " : d ? "xxsmehui " : ""}xxsmeunni`);
    B(/^(\s*)rekk opp (?:hånda|hånden|en hånd|handa)(?!\p{L})/iu, "$1xxsmeLokte xxsmegieđa"); B(/(?<!\p{L})i kor(?:et)?(?=\s*(?:[.,!?]|$)| (?:på|i|med|hver)(?!\p{L}))/giu, "xxsmekoaras");
    B(/(?<!\p{L})(les|leser|leste|lese|lest)((?: (?!høyt)\p{L}+){0,3}) høyt(?=\s*(?:[.,!?]|$)| (?:for|i)(?!\p{L}))/giu, "$1$2 xxsmejitnosit"); B(/(?<!\p{L})(snakk|snakker|snakket|snakke|prater?|pratet|snorker?|snorket|ler|lo|roper?|ropte|synger?|sang|skriker?|skrek)( (?:du|han|hun|dere|de|jeg|vi|ikke))?( (?:så|veldig|for|altfor))? høyt(?!\p{L})(?! (?:oppe|i))/giu, (m, v, a, b) => `${v}${a || ""}${/så/i.ltx(b || "") ? " xxsmenu" : b || ""} xxsmejitnosit`);
    B(/(?<!\p{L})(svarer|svarte|svare|svart)( (?:du|han|hun|dere|de|jeg|vi))?( ikke)? (?:på )?telefon(?:en)?(?!\p{L})/giu, "$1$2$3 xxsmetelefovdnii");
    B(/(?<=(?:god natt|legg deg|gå hjem|lukk øynene)[^.!?]* og )sov(?!\p{L})/giu, "xxsmeoađe");
    B(/(?<!\p{L})(glasset|vinduet|ruta|flaska|flasken|speilet|koppen|tallerkenen|vasen) (gikk|går) i stykker(?!\p{L})/giu, (m, a, v) => `${a} xxsme${/gikk/i.ltx(v) ? "cuovkanii" : "cuovkana"}`); B(/(?<!\p{L})(glasset|vinduet|ruta|flaska|flasken|speilet|koppen|tallerkenen|vasen) (har|er) gått i stykker(?!\p{L})/giu, "$1 har xxsmecuovkanan");
    B(/(?<!\p{L})(den )?klesvasken(?= (?:er|var|tørker|henger|ligger)(?!\p{L}))/giu, (m) => cap(m, "xxsmebassaladdan"));
    B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (gikk|går) av med pensjon(?!\p{L})/giu, (m, q, v) => `${q} xxsme${VP("báhcit", q, /gikk/i.ltx(v))} xxsmeealáhahkii`); B(/(?<!\p{L})(har|hadde|er) gått av med pensjon(?!\p{L})/giu, (m, v) => `${/^er$/i.ltx(v) ? "har" : v} xxsmebáhcán xxsmeealáhahkii`); B(/(?<!\p{L})gå av med pensjon(?!\p{L})/giu, "xxsmebáhcit xxsmeealáhahkii");
    B(/^(\s*)(?:sett dere|vær så god og sett dere) (?:til bords|til bordet)(?!\p{L})/iu, "$1xxsmeČohkkedehket xxsmebeavdái"); B(/^(\s*)sett deg (?:til bords|til bordet)(?!\p{L})/iu, "$1xxsmeČohkket xxsmebeavdái");
    B(/(?<!\p{L})hvor (viktig|stor|store|liten|gammel|langt|kald|kaldt|varmt|vanskelig|lett|god|bra|dyrt|vakker|vakkert|glad|trist|trøtt|sliten|heldig|dyp|høy|tung|farlig|sterk|sulten) (?=(?:det|den|du|han|hun|vi|dere|de|jeg|\p{L}+(?:en|et|a)) (?:er|var)(?!\p{L}))/giu, (m, a) => `${cap(m, "xxsmeman")} ${a} `); B(/^(\s*)så (viktig|stor|store|liten|gammel|kald|god|vakker|glad|trøtt|heldig|høy|tung|sterk|snill|flink) (?=(?:du|han|hun|dere|de|den) (?:er|var|har blitt)(?!\p{L}))/iu, "$1xxsmeMan $2 ");
    B(/(?<!\p{L})så grådig(?!\p{L})/giu, "xxsmenu xxsmevuovdnái"); B(/(?<!\p{L})(en|et|den|det) grådige? (?=(?!og|men|etter)\p{L})/giu, "$1 xxsmevuovdnás "); B(/(?<!\p{L})grådige (?=(?:mennesker|folk|menn|barn|menneskene)(?!\p{L}))/giu, "xxsmevuovdnás "); B(/(?<!\p{L})(grådige?)(?! etter)(?!\p{L})/giu, (m) => `xxsme${/e$/i.ltx(m) ? "vuovdnát" : "vuovdnái"}`); B(/(?<!\p{L})forsink[ae]t?(?!\p{L})/giu, "xxsmemaŋŋit");
    B(/(?<!\p{L})slo ikke av (?=lyset|lampa|lampen|tv|radio|motoren|ovnen|komfyren)/giu, "slukket ikke "); B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) slukket ikke (?=\p{L})/giu, (m, q) => `${q} xxsme${["in", "it", "ii", "eat", "ehpet", "eai"][K(q)]} xxsmejáddadan `); B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (?:slukket|slo av)(?= (?:lyset|lysene|lampa|lampen|tv-en|radioen|bålet|brannen|motoren))/giu, (m, q) => `${q} xxsme${VP("jáddadit", q, true)}`);
    B(/^(\s*)hvorfor så (jeg|du|han|hun|vi|dere|de) (?:ikke det|det ikke)(?!\p{L})/iu, (m, x, q) => `${x}xxsmeManne xxsme${["in", "it", "ii", "eat", "ehpet", "eai"][K(q)]} xxsmeoaidnán xxsmedan`);
    B(/^(\s*)hvorfor så (jeg|du|han|hun|vi|dere|de)(?! (?:snart|ofte|sint|trist))(?!\p{L})/iu, (m, x, q) => `${x}hvorfor xxsme${VP("oaidnit", q, true)} ${q}`); B(/^(\s*)reis dere(?: opp)?(?=\s*[.!]|\s*$)/iu, "$1xxsmeČuožžilehket"); B(/^(\s*)pass (?:på )?hodet(?!\p{L})/iu, "$1xxsmeVárut xxsmeoaivvi");
    B(/(?<!\p{L})(jeg|du|han|hun) (er|var)( veldig| så| ganske| litt)? lav(?=\s*(?:[.,!?]|$))/giu, "$1 $2$3 xxsmeoanehaš"); B(/(?<!\p{L})mannen (min|din|hennes|sin)(?!\p{L})/giu, (m, p) => cap(m, `ektemannen ${p}`)); B(/(?<!\p{L})la oss ta oppvasken(?!\p{L})/giu, (m) => `${cap(m, "xxsmebassot")} xxsmelihtiid`); B(/(?<!\p{L})(holdt på med|tatt|ta|tar|tok|tok seg av) oppvasken(?!\p{L})/giu, (m, v) => ({ "holdt på med": "vasket opp", tatt: "vasket opp", ta: "vaske opp", tar: "vasker opp", tok: "vasket opp", "tok seg av": "vasket opp" })[low(v)]);
    B(/(?<!\p{L})(jeg|du|han|hun) (er|var)( for| litt| veldig| så) full(?=\s*(?:[.!?]|$)| til å)/giu, (m, q, v, a) => `${q} ${v}${/for/i.ltx(a) ? " xxsmemenddo" : a} xxsmegárremiin`); B(/^(\s*)(greit)(?=\s*[.,!])/iu, "$1Bra"); B(/^(\s*)er det greit(?!\p{L})/iu, "$1er det bra"); B(/(?<!\p{L})er dekket (?:av|med) (?=\p{L})/giu, "er xxsmegokčojuvvon med ");
    B(/^(\s*)(kan|vil|kunne|vet|så|hørte|skal|må|bør) noen (?=(?:her |der )?(?!som)\p{L}+)/iu, (m, x, v, off, all) => { const w = /^\p{L}+/u.lex(all.slice(m.length).lrp(/^(?:her|der) /i, ""))?.[0]?.toLowerCase() || ""; return nblForms(w).some((a) => a.pos === "V") && !nblForms(w).some((a) => a.pos === "N" && /^Pl/.ltx(a.cell || "")) || /^(her|hva|hvor)$/.ltx(w) ? `${x}${v} xxsmegiige ` : m; });
    B(/(?<!\p{L})parkere(?!\p{L})/giu, "xxsmeparkeret");
    B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (er|var)( veldig| ganske| ikke)? (?:god|flink|bra) (til å |i (?!dag|går|kveld|morgen|natt|form))/giu, "$1 $2$3 flink $4");
    B(/(?<!\p{L})dør (jeg|du|han|hun|vi|dere|de)(?!\p{L})/giu, (m, q) => `xxsme${VP("jápmit", q, false)} ${q}`); B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) dør(?!\p{L})/giu, (m, q) => `${q} xxsme${VP("jápmit", q, false)}`); B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) kjente(?=\s*(?:[.,!?]|$)| pusten)/giu, (m, q) => `${q} xxsme${VP("dovdat", q, true)}`);
    B(/(?<!\p{L})(fant|finner|finne|funnet) sted(?!\p{L})/giu, (m, v) => ({ fant: "skjedde", finner: "skjer", finne: "skje", funnet: "skjedd" })[low(v)]); B(/(?<!\p{L})(det (?:var|er)) leit(?!\p{L})/giu, "$1 xxsmesurgat"); B(/(?<!\p{L})(er|var) (du|han|hun|dere|de) (veldig |så )?trist(?=\s*\?)/giu, "$1 $2 $3xxsmemorrašis");
    B(/(?<!\p{L})((?:er|var)(?: (?!(?:å|og)(?!\p{L}))\p{L}+){0,4}) redde(?=\s*(?:[.,!?]|$| (?:for|når|nå|og|men|fordi|hvis|i går|i dag|i natt|av|her|hjemme|alltid|ennå|fortsatt|lenger)(?!\p{L})))/giu, "$1 redd");
    B(/^(\s*)(er|var) ((?:(?:mine|dine|hans|hennes|våre|deres|de) )?(\p{Ll}+)(?: (?:mine|dine|hans|hennes|våre|deres))?) redd(?!\p{L})/iu, (m, x, v, np, n) => (nblForms(n.toLowerCase()).some((a) => a.pos === "N" && /^Pl/.ltx(a.cell || "")) ? `${x}xxsme${/^var/i.ltx(v) ? "Ballego" : "Balletgo"} ${np}` : m));
    B(/(?<!\p{L})(blir|ble) (jeg|du|han|hun|vi|dere|de) redde?(?=\s*(?:[.,!]|$| (?:for|når|da|og|men|av)(?!\p{L})))/giu, (m, v, q) => `xxsme${VP("suorganit", q, /^ble$/i.ltx(v))} ${q}`);
    B(/^(\s*)(er|var) (du|han|hun|vi|dere|de) redde?(?=\s*(?:\?|$))/iu, (m, x, v, q) => { const f = VP("ballat", q, /var/i.ltx(v)); return f ? `${x}xxsme${f[0].toUpperCase()}${f.slice(1)}go ${q}` : m; });
    B(/(?<!\p{L})(lure|lurer|lurte|lurt|lur) (meg|deg|ham|henne|oss|dere|dem)(?!\p{L})/giu, (m, v, o, off, all) => { const q = /(?<!\p{L})(jeg|du|han|hun|vi|dere|de)(?: ikke)? $/iu.lex(all.slice(0, off))?.[1], f = /^lurte$/i.ltx(v) ? VP("beahttit", q || "han", true) : /^lurer$/i.ltx(v) ? VP("beahttit", q || "han", false) : /^lurt$/i.ltx(v) ? "beahttán" : /^lur$/i.ltx(v) ? "" : "beahttit"; return f ? `xxsme${f} xxsme${G6[low(o)]}` : m; });
    B(/(?<!\p{L})(jeg|du|han|hun|vi|de|dere) virker (veldig |så )?sulten(?!\p{L})/giu, "$1 xxsmeorru $2xxsmenelgon");
    B(/(?<!\p{L})(?<!la (?:oss|meg|ham|henne|dem) )ringe (?=(?:til )?(?:politiet|legen|ham|han|henne|deg|meg|oss|dere|dem|mor|far|moren|faren|sjefen|noen|\p{Lu}\p{Ll}+)(?!\p{L}))/gu, "xxsmeriŋget til "); B(/(?<=xxsmeriŋget til )til /giu, "");
  }
  // Seitsemästoista sarja (28.12.)
  { const NE = ["in", "it", "ii", "eat", "ehpet", "eai"]; B(eng ? /(?<!\p{L})(i|he|she|they|we)(?: (?:am|is|are)|['’](?:m|s|re)) not (?:ok|okay|all right|alright)(?=\s*(?:[.,!]|$))/giu : /(?<!\p{L})(jeg|han|hun|vi|de) er ikke ok(?:ay)?(?=\s*(?:[.,!]|$))/giu, (m, q) => `${q} xxsme${NE[K(q)]} xxsmebirge xxsmebures`); }
  if (eng) {
    B(/(?<!\p{L})(have|has|had|need|needs|want|wants|got) (a|an|my) ((?:very |really )?\p{L}+) bed(?!\p{L})(?! (?:and breakfast|sheet|room))/giu, "$1 $2 $3 xxnseng");
    B(/(?<!\p{L})(the )?(new|old|big|small|long|good|bad|best|green|red|blue|white|black|empty|full|broken|torn|expensive|cheap|other|many|few|same|fishing|new fishing|old fishing) nets(?!\p{L})/giu, (m, d, a) => `${d || ""}${a.lrp(/ ?fishing$/i, "")}${/^fishing$/i.test(a) ? "" : " "}xxnzqfishnet${d ? "d" : "c"}`);
    B(/(?<!\p{L})the nets(?!\p{L})/giu, "the xxngarna"); B(/(?<!\p{L})nets(?!\p{L})/giu, "xxngarn");
    B(/^(\s*)(?:please )?don['’]t be (so |too )?sad(?!\p{L})/iu, (m, x, a) => `${x}xxsmeAle xxsmeleage ${a ? `xxsme${/so/i.ltx(a) ? "nu" : "menddo"} ` : ""}xxsmemorrašis`);
    B(/(?<!\p{L})(door|window|gate|lid|drawer|box|bag|suitcase|zip|zipper|shop) (?:won['’]t|doesn['’]t|does not|will not) (close|shut|open)(?=\s*(?:[.,!]|$)| (?:properly|anymore|any more)(?!\p{L}))/giu, (m, a, v) => `${a} xxsmeii xxsme${/open/i.ltx(v) ? "rahpas" : "giddan"}`);
    B(/(?<!\p{L})the (?:fitting|changing) rooms are(?!\p{L})/giu, (m) => cap(m, "xxsmegeahččaleapmilanjat xxsmeleat")); B(/^(\s*)where are the (?:fitting|changing) rooms(?!\p{L})/iu, "$1where xxsmeleat xxsmegeahččaleapmilanjat"); B(/(?<!\p{L})in (?:the|a) (?:fitting|changing) room(?!\p{L})/giu, "xxsmegeahččaleapmilanjas"); B(/(?<!\p{L})(?:the |a )(?:fitting|changing) room(?!\p{L})/giu, (m) => cap(m, "xxsmegeahččaleapmilatnja"));
    const OK = "(?:ok|okay|all right|alright)(?=\\s*(?:[.,!?]|$)| (?:now|today|again)(?!\\p{L}))", BI = ["birgen", "birget", "birge", "birget", "birgebehtet", "birgejit"];
    B(new RegExp(`^(\\s*)(?:are|is|am) (you|he|she|they|we|i|(?:your|his|her|the|my) \\p{L}+) ${OK}`, "iu"), (m, x, q) => { const pl = /(?:children|kids|parents|[^s]s)$/i.ltx(q), k = K(q), v = BI[k >= 0 ? k : pl ? 5 : 2]; return `${x}xxsme${v[0].toUpperCase() + v.slice(1)}go ${k === 1 ? "" : `${q} `}xxsmebures`; });
    B(new RegExp(`(?<!\\p{L})(i|he|she|they|we)(?: (?:am|is|are)|['’](?:m|s|re)) ${OK}`, "giu"), (m, q) => `${q} xxsme${BI[K(q)]} xxsmebures`);
    B(/(?<!\p{L})(?:the )?salmon (?:swims?|goes|go) up (?:the|this) river(?!\p{L})/giu, (m) => cap(m, "xxsmeluossa xxsmebadjána xxsmejohkii"));
    B(/^(\s*)say (?:hello|hi) to your (mother|mum|mom|father|dad)(?!\p{L})/iu, (m, x, a) => `${x}xxsmeDearvvuođat xxsme${/^m/i.ltx(a) ? "eadnásat" : "áhččásat"}`);
    B(/^(\s*)say (?:hello|hi) to (your|his|her) (mother|father|sister|brother|wife|husband|parents|family|friend)(?!\p{L})/iu, (m, x, a, b) => `${x}xxsmeDearvvuođat to ${a} ${b}`); B(/^(\s*)say (?:hello|hi) to (?!the class|everyone in)/iu, "$1xxsmeDearvvuođat to ");
  } else {
    if (!/(?<!\p{L})(?:slag|kyss|kysset|svette|rynke|rynker|kul|sår|skutt|vondt|hår|kald|truffet|traff|hånda|hånden|blod|kutt|merke|feber)(?!\p{L})/iu.ltx(text)) { B(/(?<!\p{L})i pann(?:a|en)(?=\s*(?:[.,!?]|$)| (?:og|med|på)(?!\p{L}))/giu, "i stekepanna"); B(/(?<!\p{L})(kjøpt?e?r?|vasker?|vask|trenger|skurer?|kjøpe|har|bruker?) (ei|en|den|ny|nye|ei ny|en ny|ei stor|en stor|ei gammel|en gammel) panne(?=\s*(?:[.,!?]|$))/giu, "$1 $2 stekepanne"); }
    B(/(?<!\p{L})(spiser?|beiter?|eter?|spiste|beitet) (på )?lav(?:en)?(?!\p{L})/giu, "$1 xxsmejeahkála"); B(/^(\s*)lav(?:en)? (?=vokser|er mat|er viktig|gror)/iu, "$1xxsmeJeagil ");
    const DIR = "(?=(?:ut |bort )?(?:sør|nord|øst|vest|mot|til|ned)\\p{L}*|bort(?!\\p{L}))";
    B(new RegExp(`(?<!\\p{L})((?:fugl|gjess|gås|svane|ende|trane|stork|svale)\\p{L}*) trekker ${DIR}`, "giu"), "$1 flytter "); B(/(?<!\p{L})(rein(?:en|flokken)) trekker (?=(?:sør|nord|øst|vest|mot|til|ned|opp)\p{L}*)/giu, "$1 xxsmejohtá "); B(/(?<!\p{L})(reins?(?:dyrene|ene)) trekker (?=(?:sør|nord|øst|vest|mot|til|ned|opp)\p{L}*)/giu, "$1 xxsmejohtet ");
    B(/(?<!\p{L})(himmelen|himmelen i dag) (er|var) (helt )?klar(?!\p{L})/giu, "$1 $2 $3xxsmečielggas");
    B(/(?<!\p{L})(laksen|ørreten|fisken|røya) (går|gikk|svømmer|vandrer) opp i (?:elva|elven)(?!\p{L})/giu, (m, a, v) => `${a} xxsme${/gikk/i.ltx(v) ? "badjánii" : "badjána"} xxsmejohkii`); B(/(?<!\p{L})(laksene) (?:går|svømmer|vandrer) opp i (elva|elven|elvene)(?!\p{L})/giu, (m, a, e) => `${a} xxsmebadjánit ${/ene$/i.ltx(e) ? "xxsmejogaide" : "xxsmejohkii"}`);
    B(/(?<!\p{L})(sov|sover|sovet|sove)( (?:du|han|hun|dere|de|jeg|vi))?( ganske| veldig| så)? dårlig(?!\p{L})/giu, "$1$2$3 xxsmefunet");
    B(/^(\s*)skriv under(?= (?:her|der|på)(?!\p{L})|\s*[.!]|\s*$)/iu, "$1xxsmeVuolláičále"); B(/(?<!\p{L})(skrive|skrev|skriver|skrevet) under(?=\s*(?:[.,!?]|$)| (?:her|der|på|kontrakten|avtalen|søknaden|skjemaet|dokumentet|brevet)(?!\p{L}))/giu, (m, v) => ({ skrive: "signere", skrev: "signerte", skriver: "signerer", skrevet: "signert" })[low(v)]);
    B(/(?<!\p{L})(Vuolláičále|signere|signerte|signerer|signert) på (?=det(?!\p{L})|dette(?!\p{L})|den(?!\p{L})|kontrakt|avtale|søknad|skjema|dokument|brev|papir)/giu, "$1 "); B(/(?<=Vuolláičále |signerer |signere |signerte |signert )her(?!\p{L})/gu, "xxsmedása");
    B(/^(\s*)vekker(?:klokka|klokken|uret)(?! (?:mi|di|si|hans|hennes|vår)(?!\p{L}))(?!\p{L})/iu, "$1xxsmeBoktindiibmu"); B(/(?<=xxsmeBoktindiibmu) (ringte|ringer) ikke(?!\p{L})/giu, (m, v) => ` xxsmeii xxsme${/te/i.ltx(v) ? "čuodjan" : "čuoja"}`); B(/(?<=xxsmeBoktindiibmu) (ringte|ringer)(?! ikke)(?!\p{L})/giu, (m, v) => ` xxsme${/te/i.ltx(v) ? "čuojai" : "čuodjá"}`); B(/(?<!\p{L})vekker(?:klokka|klokken|uret)(?! (?:mi|di|si|hans|hennes|vår)(?!\p{L}))(?!\p{L})/giu, "xxsmeboktindiimmu"); B(/(?<!\p{L})(ei|en|et|ny|gammel) vekker(?:klokke|ur)(?!\p{L})/giu, "$1 xxsmeboktindiimmu");
    B(/^(\s*)vekker(?:klokka|klokken|uret) (mi|di|si|hans|hennes|vår)(?!\p{L})/iu, (m, x, a) => `${x}xxsme${{ mi: "Mu", di: "Du", si: "Su", hans: "Su", hennes: "Su", "vår": "Min" }[low(a)]} xxsmeboktindiibmu`);
    B(/^(\s*)ett av (?=\p{L})/iu, "$1en av ");
    B(/^(\s*)(er|går det bra med) (du|dere|han|hun|de) ok(?:ay)?(?=\s*\?)/iu, (m, x, v, q) => { const f = ["", "Birget", "Birge", "", "Birgebehtet", "Birgejit"][K(q)]; return `${x}xxsme${f}go ${q === "du" ? "" : `${q} `}xxsmebures`; }); B(/(?<!\p{L})(jeg|han|hun|vi|de) er ok(?:ay)?(?=\s*(?:[.,!]|$))/giu, (m, q) => `${q} xxsme${["birgen", "birget", "birge", "birget", "birgebehtet", "birgejit"][K(q)]} xxsmebures`);
  }
  if (eng) {
    // Lauseparien toinen puolisko: Be patient = buohcci, dying = báidná, lay = gielistii, excuse me = bealušta
    B(/^(\s*)(?:please )?be patient(?=\s*(?:[.!]|$))/iu, "$1xxsmeLeage xxsmegierdevaš");
    B(/(?<=(?:be|is|are|was|were|am|['’]m|['’]re|more|very|so|not) )patient(?=\s*(?:[.,!?]|$)| with(?!\p{L}))/giu, "xxsmegierdevaš");
    B(/((?<!\p{L})(?:am|is|are|was|were)|['’]s|['’]m|['’]re) dying(?=\s*(?:[.,!?]|$)| (?:of|from|here|now)(?!\p{L}))/giu, "$1 xxsmejápmimin");
    B(/(?<!\p{L})(i|he|she|it|we|they|you) lay (?=on |in |down|there|under |beside |next to )/giu, "$1 xxnlå ");
    B(/^(\s*)excuse me(?=\s*[,.!?]|\s*$)/iu, "$1xxsmeÁndagassii"); B(/(?<=(?:nose) )is running(?!\p{L})/giu, "xxsmegolgá");
    B(/(?:(?<!\p{L})(am|is|are)|['’](m|s|re)) not going to (?=\p{Ll}+)(?!(?:the|a|an|my|your|his|her|our|their|this|that|any|school|work|bed|church|town|sleep|college|war|jail|prison)(?!\p{L}))/gu, (m, a, b) => `${a ? "" : " "}will not `);
    B(/(?<!\p{L})(how(?:['’]s| is) (?:your|his|her|their) \p{L}+) doing(?=\s*\?)/giu, "$1"); B(/(?<!\p{L})(?:rarely|seldom)(?!\p{L})/giu, (m) => cap(m, "xxnsjelden"));
    B(/(?<=(?:has|have|no|more|want|need) )milk(?=\s*(?:[.,!?]|$)| (?:and|in|for|or)(?!\p{L}))/giu, "xxnmelk"); B(/(?<!\p{L})if (?:anyone|anybody)(?!\p{L})/giu, (m) => `${m.slice(0, 2)} xxsmegiige`);
    B(/(?<!\p{L})(my|your|his|her|the|our|their) left (eye|hand|ear|arm|leg|foot|side|knee|wrist|shoulder|cheek|thumb)(?!\p{L})/giu, "$1 xxsmegurut $2"); B(/(?<=(?:right) )wrist/giu, "wrist");
    B(/(?<!\p{L})(is|are|was) close by(?=\s*(?:[.!?]|$))/giu, "$1 near"); B(/((?<!\p{L})(?:have|has)|['’]ve|['’]s) already got (?=a |an |the |my |your |two |some |his |her )/giu, (m, v) => (/^['’]/.ltx(v) ? (/v/i.ltx(v) ? " have already " : " has already ") : `${v} already `));
    B(/(?<!\p{L})(?<!who )(have|has)(?:n['’]t| not) got(?!\p{L})/giu, (m, v) => (/s$/i.ltx(v) ? "does not have" : "do not have"));
    B(/(?<!\p{L})(write|wrote|written) (that|it|this) down(?!\p{L})/giu, "$1 $2 xxsmemuitui"); B(/(?<=(?:is|are|was|were|be|very|so|seem|seems|always) )kind(?=\s*(?:[.,!?]|$)| (?:to|and)(?!\p{L}))/giu, "xxnsnill"); B(/(?<!\p{L})kind of (?=(?:like|liked|love|sad|tired|strange|cold|funny|hungry|boring|weird)(?!\p{L}))/giu, "");
    B(/(?<!\p{L})getting (?=(?:old|older|tired|nervous|angry|hungry|sick|better|worse|bigger|thirsty|thin|weak|strong|stronger|rich|drunk|bald)(?!\p{L}))/giu, "becoming "); B(/(?<!\p{L})turned (?=(?:red|white|pale|green|black|grey|gray)(?!\p{L}))/giu, "became ");
    B(/(?<!\p{L})how long ago (was|is)(?!\p{L})/giu, (m) => cap(m, "when was"));
    B(/(?<!\p{L})(are you|is he|is she|you are|you['’]re|he['’]s|she['’]s|they are) nuts(?!\p{L})/giu, "$1 crazy"); B(/(?<!\p{L})unfortunately(?!\p{L})/giu, (m) => cap(m, "xxsmedađibahábut"));
    B(/^(\s*)so (?:do|am|did|have|can|will) i(?=\s*[.!]|\s*$)/iu, "$1xxsmeMun xxsmemaid"); B(/((?<!\p{L})(?:am|is|are|was|were|be)|['’]m|['’]s|['’]re) (very |so |a bit )?worried(?!\p{L})/giu, "$1 $2xxnbekymret");
    B(/(?<!\p{L})an excellent(?!\p{L})/giu, "a very good"); B(/(?<!\p{L})excellent(?=\s*(?:[.,!?]|$))(?<!^\s*excellent)/giu, "very good");
    B(/(?:(?<!\p{L})(am|is|are)|['’](m|s|re)) not (?:a )?(?:big |huge )?fans? of(?= )/giu, (m, a, b) => `${a ? "" : " "}${/^(is|s)$/i.ltx(a || b) ? "does not" : "do not"} like`); B(/((?<!\p{L})(?:am|is|are)|['’]m|['’]s|['’]re) (?:very )?fond of(?!\p{L})/giu, (m, a) => `${/^['’]/.ltx(a) ? " " : ""}${/s$/i.ltx(a) ? "likes" : "like"}`);
    B(/^(\s*)get out(?=\s*(?:[.!]|$)| of (?!bed))/iu, (m, x) => `${x}${cap("A", "go")} out`); B(/(?<!\p{L})(i am|i['’]m|are you|we are|we['’]re) full(?=\s*(?:[.,!?]|$))/giu, "$1 xxnmett");
    B(/^(\s*)don['’]t scare (me|you|him|her|us|them)(?!\p{L})/iu, (m, x, q) => `${x}xxsmeAle xxsmebaldde xxsme${{ me: "mu", you: "du", him: "su", her: "su", us: "min", them: "sin" }[low(q)]}`); B(/^(\s*)don['’]t scare(?!\p{L})/iu, "$1xxsmeAle xxsmebaldde");
    B(/(?<=(?<!not )(?:to|can|will|could) )scare (me|you|him|her|us|them)(?!\p{L})/giu, (m, q) => `xxnskremme xxsme${{ me: "mu", you: "du", him: "su", her: "su", us: "min", them: "sin" }[low(q)]}`);
    B(/(?<!\p{L})(is|are)n['’]t dying(?!\p{L})/giu, "$1 not xxsmejápmimin");
    // Lauseparien yksittäiset erot: väärä merkitys (It's spring = luoitá, is called = riŋgejuvvon, right eye = rivttes)
    B(/(?<!\p{L})would probably(?!\p{L})/giu, "xxsmejáhkkimis would");
    B(/(?<!\p{L})(enjoying (?:your|my|our|his|her|their|the)) stay(?!\p{L})/giu, "$1 xxsmegalledeami"); B(/(?<!\p{L})(that['’]s|this is|is this|is that) (my|your|his|her|our) seat(?!\p{L})/giu, "$1 $2 xxsmesadji");
    B(/(?<!\p{L})(saw|see|sees|seen) (me|you|him|her|us|them|the \p{L}+|a \p{L}+) crossing (?=the |a )/giu, "$1 $2 cross ");
    B(/^(\s*)(i|you|he|she|we|they) used to (hate|smoke|believe|know|own|write|draw|teach|play|help|dance|cry|laugh|worry|travel|study|cook|buy|call|meet|dream)(?!\p{L})/iu, (m, x, q, v) => `${x}${q} xxnpleide to ${v}`);
    B(/(?<=(?:n['’]t|not|never)(?: \p{L}+){1,5}),? either(?=\s*(?:[.!?]|$))/giu, " xxsmege");
    B(/^(\s*)(am|are|is) (i|you|he|she|we|they) free (?=on |at |today|tonight|this |tomorrow|now|next )/iu, "$1$2 $3 xxsmefriddja ");
    B(/(?<!\p{L})(bus|train|taxi|plane|ferry) fare(?!\p{L})/giu, "$1 ticket"); B(/(?<!\p{L})(?<!(?:feel|feels|felt) )(like|likes|liked|love|loves|enjoy|enjoys|hate|hates) (taking|living|giving|having|making|doing)(?!\p{L})/giu, (m, a, v) => `${a} to ${{ taking: "take", living: "live", giving: "give", having: "have", making: "make", doing: "do" }[low(v)]}`);
    B(/(?<!\p{L})(the )?(trash|garbage)(?!\p{L})(?! (?:can|bin|bag|truck))/giu, "$1rubbish");
    B(/(?<!\p{L})(it(?:['’]s| is| was)) spring(?!\p{L})/giu, (m, a) => `${a} xxsmegiđđa`);
    B(/(?<!^\s*(?:the|my|your|his|her|our|their) \p{L}+ )(?<!\p{L})(is|are) called (?=\p{Lu})/giu, (m, v, off, all) => (/^\p{Lu}/u.ltx(all.slice(off + m.length)) ? `${v} xxsmenamas ` : m)); B(/^(\s*)what(?: is|['’]s) ((?:my|your|his|her|our|their|the|this|that)(?: \p{L}+){1,3}) called(?=\s*\?)/iu, "$1what is the name of $2");
    B(/^(\s*)don['’]t move(?=\s*(?:[.!]|$))/iu, "$1xxsmeAle xxsmelihka"); B(/(?<!\p{L})(?:(have|has)|['’](ve|s)) got (?=(?:so|too) (?:much|many)|lots|much|many)/giu, (m, a, b, off, all) => (a ? a : / (?:he|she|it)$/i.ltx(" " + all.slice(0, off).trim()) ? " has" : " have") + " ");
    B(/^(\s*how (?:was|is) )the play(?=\s*\?)/iu, "$1xxnskuespillet"); B(/(?<!\p{L})(do|does|did|doing) (?:(my|the|your|his|her|our|their) )?laundry(?!\p{L})/giu, (m, v, o) => `${{ do: "wash", does: "washes", did: "washed", doing: "washing" }[low(v)]} ${o || "the"} clothes`);
    B(/(?<!\p{L})(do|does|did|doing) the dishes(?!\p{L})/giu, (m, v) => `${{ do: "wash", does: "washes", did: "washed", doing: "washing" }[low(v)]} the dishes`); B(/(?<!\p{L})on the mat(?!\p{L})/giu, "on the xxnmatten");
    B(/(?<!\p{L})(my|your|his|her|the|our|their) right (eye|hand|ear|arm|leg|foot|side|knee|nostril|shoulder|cheek|thumb)(?!\p{L})/giu, "$1 xxsmeolgeš $2");
    B(/(?<=^\s*|(?:and|please|to) )relax(?=\s*(?:[.!]|$))/giu, (m, off, all) => (/to $/i.ltx(all.slice(0, off)) ? "xxsmevuoiŋŋastit" : cap(m, "xxsmevuoiŋŋas"))); B(/(?<!\p{L})(smil(?:e|es|ed)) back(?!\p{L})/giu, "$1 xxsmeruovttoluotta");
    B(/(?<!\p{L})ladies(?!\p{L})/giu, (m) => cap(m, "women")); B(/(?<!\p{L})(give|gives|gave|giving) up (?=(?:smok|drink|eat|sing|play|work|try|look|writ|read|study)ing(?!\p{L}))/giu, (m, v) => `${{ give: "stop", gives: "stops", gave: "stopped", giving: "stopping" }[low(v)]} `);
    B(/(?<!\p{L})(enter|enters|entered) (?=(?:the|this|that|my|your|his|her|a) (?:\p{L}+ )?(?:room|house|building|church|shop|school|kitchen|forest|garden|cave|city|town)(?!\p{L}))/giu, (m, v) => `${{ enter: "go", enters: "goes", entered: "went" }[low(v)]} into `);
    B(/(?<!\p{L})(is|are|was|were|it['’]s) rather (?=\p{L})(?!than|not)/giu, "$1 quite "); B(/(?<!\p{L})(a|the|my|our) vet(?!\p{L})/giu, "$1 xxnveterinær");
    B(/(?<=(?:is|are|was|were|not|always|very|be|so|it['’]s) )fair(?=\s*(?:[.,!?]|$))/giu, "xxnrettferdig"); B(/(?<!\p{L})cookies(?!\p{L})/giu, "xxnkjeks");
    B(/(?<!\p{L})probably (\p{L}+ing)(?!\p{L})/giu, "$1 xxsmejáhkkimis"); B(/(?<!\p{L})probably(?!\p{L})/giu, (m) => cap(m, "xxsmejáhkkimis")); B(/(?<!\p{L})(i|you|he|she|we|they) ordered (?=(?:the|his|her|my|me|him|us|them|you)(?: \p{L}+)? to \p{L})/giu, (m, q) => { const f = nblV("gohččut", K(q), true); return f ? `${q} xxsme${f} ` : m; });
    B(/(?<!\p{L})(serious|bad|rare|dangerous) illness(?!\p{L})/giu, "$1 disease"); B(/(?<!\p{L})(a|the|my|your|our|his|her|new|this|small|big) flat(?=\s*(?:[.,!?]|$)| (?:is|was|in|on|has|near|for)(?!\p{L}))/giu, "$1 apartment");
    B(/, (?:didn|don|doesn)['’]t (?:i|you|he|she|it|we|they)(?=\s*\?)/giu, ", xxsmeiigo xxsmenu");
    B(/(?<!\p{L})ran into (?=(?:an? )?(?:\p{L}+ )?(?:friend|teacher|neighbou?r|colleague)|him|her|them)/giu, "met "); B(/(?<=(?:know|knew) )(?:that )?(you|he|she|they|we|i) spoke (?=\p{Lu})/gu, (m, q) => `that ${q} xxsme${nblV("hállat", K(q), true)} `);
    B(/(?<!\p{L})go somewhere(?!\p{L})/giu, "go xxsmejuosat"); B(/(?<=^\s*(?:have|did) (?:you|he|she|they|we) (?:told|tell) )(?:anyone|anybody)(?=\s*(?:\?|$))/giu, "xxsmegeasage");
    B(/(?<!\p{L})in battle(?!\p{L})/giu, "xxsmedáistaleamis"); B(/(?<!\p{L})(a|the|this|your|every) fruit(?!\p{L})/giu, "$1 xxnfrukt");
    B(/(?<!\p{L})on (my|your|his|her|its|our|their) way(?!\p{L})/giu, "xxsmemátkkis");
    B(/(?<!\p{L})looking for you(?=\s*(?:[.,!?]|$))/giu, "looking for xxsmedu");
    B(/(?<!\p{L})onto (?=the |a |my |your |his |her )/giu, "into ");
    B(/(?<!\p{L})(fell|fallen|falls|fall|dropped|falling) on (?=the (?:floor|ground|carpet)(?!\p{L}))/giu, "$1 to ");
    B(/(?<!\p{L})(the (?:ice|rope|branch|stick|ski|oar|pole|chair|bridge|line)) broke(?=\s*(?:[.!?]|$)| (?:yesterday|today|and|when|under|in)(?!\p{L}))/giu, "$1 xxsmedoddjui");
    B(/(?<!\p{L})(the (?:glass|window|cup|plate|bottle|mirror|bowl)) broke(?=\s*(?:[.!?]|$)| (?:yesterday|today|and|when)(?!\p{L}))/giu, "$1 xxsmecuovkanii");
    B(/(?<!\p{L})(save|saves|saved) (?=(?:the|a|my|your|his|her|our|their|many|two|three|some) (?:\p{L}+ )?(?:boy|girl|man|woman|child|baby|kid|life|lives|people|person|dog|cat|puppy|reindeer|calf|horse|world|children|men|women|animals?|son|daughter|brother|sister|friend|family|crew|passengers?|soldiers?|victims?)(?!\p{L})|(?:me|him|her|us|them|you)\s*(?:[.!?]|$|from(?!\p{L})))/giu, (m, v) => `${{ save: "xxnredde", saves: "xxnredder", saved: "xxnreddet" }[low(v)]} `);
    B(/(?<!\p{L})(xxnredd(?:e|er|et)) (me|him|her|us|them|you)(?!\p{L})/giu, (m, v, o, off, all) => `${/(?:to|can|could|will|must|should) $/i.ltx(all.slice(0, off)) ? "xxsmegádjut" : v} xxsme${{ me: "mu", you: "du", him: "su", her: "su", us: "min", them: "sin" }[low(o)]}`);
    B(/(?<!\p{L})(xxnredd(?:e|er|et)) (my|your|his|her|our|their) (life|lives)(?!\p{L})/giu, "$1 $2 xxsmeheakka");
    B(/(?<!\p{L})(i|you|he|she|we|they) dried (?=\p{L})(?!up|off|out|and)/giu, "$1 xxntørket ");
    B(/(?<=^\s*(?:the|a|this|that|every|my|our|your) (?:\p{L}+ )?\p{L}+ (?:\p{L}+s|is \p{L}+ing|\p{L}+ed|ate|lost|found|saw|hid) (?:for |to |at |in |on |with )?)its (?!own)(?=\p{L}+)/giu, "xxsin ");
    B(/(?<!\p{L})(tied|tie|ties|tying|untied|untie) (?:(?:my|your|his|her|our|their|the) )?(?:shoelaces|shoe laces|laces)(?!\p{L})/giu, "$1 xxsmegámabáttiid");
    B(/(?<!\p{L})(was|is|were|are) (?:bapti[sz]ed|christened)(?!\p{L})/giu, (m, v) => `xxsme${{ was: "gásttašuvvui", is: "gásttašuvvo", were: "gásttašuvve", are: "gásttašuvvet" }[low(v)]}`);
    B(/(?<!\p{L})(?:(am|is|are|was|were)|['’](m|s|re)) (?:really |so |very much )?looking forward to (?=(?:the |my |our |your |this |next |it|that|christmas|summer|winter|spring|autumn|easter|\p{L}+\s*[.!?]))(?!\p{L}+ing(?!\p{L}))/giu, (m, v) => `${/^w/i.ltx(v || "") ? "xxngledet" : "xxngleder"} xxnseg to `);
    B(/(?<!\p{L})(music|sound|tv|television|radio|volume|noise)((?: \p{L}+)?) (is|was) (much )?too loud(?!\p{L})/giu, "$1$2 $3 xxsmemenddo xxsmegaras");
    B(/(?<!\p{L})online(?= *(?:[.,!?]|$)| (?:today|yesterday|now|and|every|because|from)(?!\p{L}))/giu, "xxsmeneahtas");
    B(/(?<=(?:one|two|three|four|five|six|seven|eight|nine|ten|\p{L}+teen|\p{L}+ty|\d) )plus(?= \p{L}|\s\d)/giu, "xxsmeplus");
    B(/(?<!\p{L})(math|maths|mathematics)(?!\p{L})/giu, (m) => cap(m, "xxnmatematikk"));
    B(/(?<!\p{L})(run|runs|ran|(?:am|is|are) running) (?=(?:the|a|an|my|his|her|our|their|your|this|that|two|three) (?:\p{L}+ )?(?:company|business|shop|store|restaurant|hotel|firm|farm|café|cafe|school|project|bank|organi[sz]ation|factory|newspaper|department)(?!\p{L}))/giu, (m, v) => `${{ run: "xxnlede", ran: "xxnledet" }[low(v)] || "xxnleder"} `);
    B(/^(\s*)there(?: is|['’]s) no (\p{L}+) left(?=\s*(?:[.!]|$))/iu, "$1The $2 is xxsmenohkan"); B(/^(\s*)there are no (\p{L}+) left(?=\s*(?:[.!]|$))/iu, "$1The $2 are xxsmenohkan");
    B(/(?<!\p{L})(?:have|took|take|takes|taking|having) a (?:quick |hot |cold )?shower(?!\p{L})/giu, (m) => `${/^took/i.ltx(m) ? "xxntok" : /^takes/i.ltx(m) ? "xxntar" : /ing/i.ltx(m) ? "taking" : "take"} xxsmerišu`);
    B(/(?<!rain )(?<!\p{L})shower(?!\p{L})(?!s)/giu, (m, off, all) => { const b = low(all.slice(0, off)); return /(?:in|have|had) (?:the |a |one |only one )$/.ltx(b) ? (/in (?:the|a) $/.ltx(b) ? "xxndusjen" : "xxndusj") : /(?:the|this|our|my|your) $/.ltx(b) ? "xxndusjen" : m; });
    B(/(?<!\p{L})the xxndusjen/giu, (m) => cap(m, "xxndusjen")); B(/(xxndusjen|xxnheisen) (?:doesn['’]t|does not) work(?!\p{L})/giu, "$1 xxsmeii xxsmedoaimma"); B(/(xxndusjen) (is|was) broken(?!\p{L})/giu, "$1 $2 xxsmebillašuvvan");
    B(/(?<!\p{L})(i|you|he|she|we|they|(?:my|your|his|her|the) \p{L}+) (?:(will|can) )?(get|gets|got) well(?= (?:soon|again|quickly)|\s*[.!?]|$)/giu, (m, q, will, v) => { const k = K(q), f = nblV("buorránit", k == null || k < 0 ? 2 : k, /got/i.ltx(v)); return f && !will ? `${q} xxsme${f}` : m; });
    B(/(?<!\p{L})(like|likes|liked|love|loves|loved|enjoy|enjoys|hate|hates) dancing(?!\p{L})/giu, "$1 to dance");
    B(/(?<!\p{L})(the )?(cabins?)(?!\p{L})(?! (?:crew|luggage|baggage|fever))/giu, (m, t, w, off, all) => (/(?:ship|plane|boat|ferry|lift)/i.ltx(all) ? m : cap(m, /s$/i.ltx(w) ? (t ? "xxnhyttene" : "xxnhytter") : t ? "xxnhytta" : "xxnhytte")));
    B(/(?<!\p{L})(?<!still )alive(?!\p{L})/giu, "xxsmeheakkas");
    B(/(?<!\p{L})(i|you|he|she|we|they) (owe|owes|owed) (me|you|him|her|us|them) (?=\p{L}|\d)/giu, (m, q, v, o) => { const k = K(q), f = nblV("leat", k, /owed/i.ltx(v)); return f ? `${q} xxsme${f} xxsme${k > 2 ? "velggolaččat" : "velggolaš"} xxsme${{ me: "munnje", you: "dutnje", him: "sutnje", her: "sutnje", us: "midjiide", them: "sidjiide" }[low(o)]} ` : m; });
    B(/(?<=(?:not|n['’]t|never) (?:(?!if |when |that |because )\p{L}+ ){0,3})(?:anyone|anybody)(?!\p{L})(?! (?:who|else|who['’]s))/giu, "xxsmeovttage");
    B(/^(\s*)(is|was|does|did|has|can|will) (?:anyone|anybody)(?= )/iu, (m, x, v) => `${x}${v} xxsmegiige`);
    B(/(?<=^\s*(?:have|has|did|do|does|can|could) (?:you|he|she|they|we|i) (?:\p{L}+ ){1,2})(?:anyone|anybody)(?=\s*(?:\?|$)| (?:there|here|today|yesterday))/giu, "xxsmegeange");
    B(/(?<!\p{L})upstairs(?=\s*(?:[.,!?]|$))/giu, (m, off, all) => (/(?:go|goes|went|going|come|came|run|ran|walk|walked)\s$/i.ltx(all.slice(0, off)) ? m : "xxsmebajit xxsmegearddis"));
    B(/(?<!\p{L})lately(?!\p{L})/giu, "xxsmemaŋimuš xxsmeáiggi"); B(/(?<!\p{L})several(?! times| other)(?= \p{L}+s(?!\p{L})| (?:people|children|men|women))/giu, (m) => cap(m, "xxnflere"));
    B(/(?<=(?:do|does|did|can|could|is|are|was|were|has|have|had|would|will)(?: not|n['’]t) )even (?=\p{L})(?!if|though)/giu, ""); B(/^(\s*(?:how |why )?(?:is|was) (?:this|that|it)) even(?= possible)/iu, "$1 xxsmeoba");
    B(/(?<!\p{L})even(?= (?:better|worse|more|bigger|smaller|colder|warmer|hotter|longer|shorter|faster|harder|easier|cheaper|higher|older|younger|stronger|happier)(?!\p{L}))/giu, (m) => cap(m, "xxnenda")); B(/(?<!\p{L})(?<!not )even(?= (?:i|you|he|she|we|they|the|my|a child|children|tom)(?!\p{L}))(?! (?:if|though))/giu, (m) => cap(m, "xxsmejuoba"));
    B(/(?<=(?:cheap|cheaper|free|good|better|best|any|empty|two|three|four) )seats(?!\p{L})/giu, "xxnplasser");
    B(/^(\s*)(check|(?:i|we|you|they|he|she)(?:['’]ll| will| can| must| should) check)(?= (?:this|that|it|the|my|your|again|if|his|her)(?!\p{L}))/iu, (m, x, a) => `${x}${/ check$/i.ltx(a) ? a.lrp(/(?:['’]ll| will)? check$/i, (c) => `${/^(?:['’]ll| will)/i.ltx(c) ? " will" : ""} xxnkontrollere`) : cap(a, "xxnkontroller")}`);
    B(/(?<!\p{L})(?:(the|my|our|your) )?(rent|bill|payment|invoice|tax) (?:is|was) due(?= (?:tomorrow|today|on|next|by|in|this)(?!\p{L}))/giu, (m, t, w) => `${/^rent$/i.ltx(w) ? (/my|our|your/i.ltx(t || "") ? `${t} xxsmeláigu` : cap(m, "xxsmeláigu")) : m.slice(0, m.toLowerCase().indexOf(w.toLowerCase()) + w.length)} xxsmegalgá xxsmemáksojuvvot`); B(/(?<!\p{L})(report|homework|essay|assignment|paper|work) is due(?= (?:tomorrow|today|on|next|by|in|this)(?!\p{L}))/giu, "$1 xxsmegalgá xxsmeleat xxsmegárvvis");
    B(/(?<!\p{L})(?:get|gets|getting)( \p{L}+)? cold(?=\s*(?:[.,!?]|$))/giu, (m, z, off, all) => (/(?:food|coffee|tea|soup|dinner|water|milk|it|weather|night)(?: is| was|['’]s)? $/i.ltx(all.slice(0, off)) && !z ? (/ing/i.ltx(m) ? "becoming cold" : m.lrp(/get/i, "become")) : m));
    B(/(?<!\p{L})it (gets|got) (?=(?:hot|cold|warm|dark|late|light|wet|windy|icy)(?!\p{L}))/giu, (m, v) => `${cap(m, "it")} ${/got/i.ltx(v) ? "became" : "becomes"} `);
    B(/(?<!\p{L})(are you|i['’]m|i am|we are|we['’]re|he is|she is|they are) lost(?=\s*(?:[.!?]|$))/giu, "$1 xxsmeláhppon");
    B(/(?<!\p{L})(ask|asks|asked|asking) (me|you|him|her|us|them) for (help|money|advice|food|water)(?!\p{L})/giu, (m, v, o, w, off, all) => { const q = /(?<!\p{L})(i|you|he|she|we|they) $/iu.lex(all.slice(0, off)); const f = q ? nblV("bivdit", K(q[1]), /ed$/i.ltx(v)) : ""; return f ? `xxsme${f} xxsme${{ me: "mus", you: "dus", him: "sus", her: "sus", us: "mis", them: "sis" }[low(o)]} xxsme${{ help: "veahki", money: "ruđa", advice: "ráđi", food: "biepmu", water: "čázi" }[low(w)]}` : m; });
    B(/(?<!\p{L})(i|you|he|she|we|they|father|mother|the \p{L}+) (hit|hits) (?=(?:me|you|him|her|us|them|the (?:boy|man|dog|girl|ball|nail))(?!\p{L}))/giu, (m, q, v) => `${q} ${/s$/i.ltx(v) ? "xxnslår" : "xxnslo"} `);
    B(/(?<!\p{L})(i|you|he|she|we|they) scared (?=(?:the|my|me|him|her|us|them)(?!\p{L}))/giu, "$1 xxnskremte ");
    B(/(?<=(?:n['’]t|not) known (?:\p{L}+ ){1,2})long(?=\s*(?:[.!?]|$))/giu, "for a long time"); B(/(?<!\p{L})known (?=each other)/giu, "xxnkjent ");
    B(/(?<!\p{L})(i|you|we|they|he|she) (?:(do not|don['’]t|does not|doesn['’]t) know|(know|knows)) (?=(?:finnish|norwegian|english|french|german|spanish|russian|swedish|danish|italian|japanese|chinese|(?:northern |north |inari )?s[aá]mi|latin|estonian|any (?:finnish|french|english|german))\s*(?:[.,!?]|$))/giu, (m, q, n) => { const k = K(q), f = nblV("máhttit", k, false); return n ? `${q} xxsme${["in", "it", "ii", "eat", "ehpet", "eai"][k]} xxsmemáhte ` : `${q} xxsme${f} `; });
    B(/(?<=(?:has|have|had|['’]ve) (?:never |always |not )?)trusted (?=\p{L})/giu, "xxsmeluohttán xxnpå ");
    B(/^(\s*)(don['’]t|do not|never) (?:ever )?trust /iu, (m, x, n) => `${x}xxsmeAle ${/never|ever/i.ltx(m) ? "xxsmegoassige " : ""}xxsmeluohte xxnpå `);
    B(/(?<!\p{L})(?<!would |n['’]t have |wouldn['’]t )(trust|trusts|trusted) (?=(?:me|you|him|her|us|them|a|the|my|his|your|politicians|people|god|\p{Lu}\p{L}+)(?!\p{L}))/gu, (m, v, off, all) => { const inf = /(?:n['’]t|not|never|to|can|could|will|must|should|you)\s$/i.ltx(all.slice(0, off)) || !/\p{L}/u.ltx(all.slice(0, off)), neg = /(?:don['’]t|do not|doesn['’]t|does not|didn['’]t|never|to|can|could|will|must|should|can['’]t|cannot)\s$/i.ltx(all.slice(0, off)); return `${/ed$/.ltx(v) ? "xxnstolte" : neg ? "xxnstole" : inf && !/you\s$/i.ltx(all.slice(0, off)) ? "xxnstol" : "xxnstoler"} xxnpå `; });
    B(/xxnpå (me|you|him|her|us|them)(?!\p{L})/giu, (m, o) => `xxsme${{ me: "munnje", you: "dutnje", him: "sutnje", her: "sutnje", us: "midjiide", them: "sidjiide" }[low(o)]}`);
    B(/(?<!\p{L})(expect|expects|expected) (?=(?:him|her|them|a|it|that|you|the)(?!\p{L}))/giu, (m, v) => `${{ expect: "xxnforventer", expects: "xxnforventer", expected: "xxnforventet" }[low(v)]} `);
    B(/(?<!\p{L})exercise(?= (?:more|every|often|daily|regularly))/giu, "xxntrene");
    B(/(?:(?<!\p{L})(is|are|am)|['’](s|re|m)) (?:a )?(?:big |huge |great )?fans? of(?= )/giu, (m, v0, v1) => { const v = v0 || { s: "is", re: "are", m: "am" }[low(v1)]; return (v0 ? "" : " ") + (/is/i.ltx(v) ? "likes" : "like"); });
    B(/(?<!\p{L})in the (?:cradle|crib)(?!\p{L})/giu, "xxsmegietkamis");
    B(/(?<!\p{L})(leav(?:e|es|ing)|left) for Rome(?!\p{L})/gu, "$1 to Rome"); B(/(?<!\p{L})(in|to|from) Rome(?!\p{L})/gu, (m, a) => ({ in: "xxsmeRomas", to: "xxsmeRomai", from: "xxsmeRomas" })[a]); B(/(?<!\p{L})Rome(?!\p{L})/gu, "xxsmeRoma");
    B(/(?<!\p{L})(?:at|in) the same place(?!\p{L})/giu, "xxsmeseammá xxsmebáikkis");
    B(/(?<=(?:like|likes|liked|love|loves|loved|hate|hates|enjoy|enjoys|fan of|to|of|with|about) )(Italian|German|French|Spanish|Japanese|Chinese|American|Mexican|Russian|Finnish|Norwegian|Swedish|Danish|Indian|Thai|Greek) (?=(?:food|opera|music|films?|movies|art|literature|books|culture|cheese|wine|beer|coffee|cars|songs|cooking|bread|chocolate)(?!\p{L}))/gu, (m, w) => `xxn${{ Italian: "italiensk", German: "tysk", French: "fransk", Spanish: "spansk", Japanese: "japansk", Chinese: "kinesisk", American: "amerikansk", Mexican: "meksikansk", Russian: "russisk", Finnish: "finsk", Norwegian: "norsk", Swedish: "svensk", Danish: "dansk", Indian: "indisk", Thai: "thailandsk", Greek: "gresk" }[w]} `);
    B(/^(\s*)can (children|kids|dogs|women|men|students|guests|cats|birds|reindeer) (?=\p{L})/iu, (m, x, q) => `${x}${cap("A", "can")} the ${low(q)} `);
    B(/(?<!\p{L})(has|have) expired(?!\p{L})/giu, (m, v) => `${/s$/i.ltx(v) ? "is" : "are"} xxsmeboarásmuvvan`);
    B(/(?<=^\s*(?:you|we|they|i|he|she)(?: are|['’]re| is|['’]s| am|['’]m)(?: not)? )lying(?=\s*(?:[.,!?]|$)| to (?:me|us|him|her|them|you|everyone)(?!\p{L}))/giu, "xxngielis");
    B(/^(\s*)(i|you|he|she|we|they)( am|['’]m| are|['’]re| is|['’]s)( not)? xxngielis/iu, (m, x, q, b, no) => { const k = K(q), f = nblV("gielistit", k, false); return no ? `${x}${q} xxsme${["in", "it", "ii", "eat", "ehpet", "eai"][k]} xxsmegielis` : f ? `${x}${q} xxsme${f}` : `${x}${q}${b} lying`; });
    B(/^(\s*)are you lying(?=\s*\?| to )/iu, "$1xxsmeGielistatgo you"); B(/(?<!\p{L})xxngielis(?!\p{L})/gu, "lying"); B(/(?<=(?:know|think|believe|sure|that) )(you|he|she|they)(?: are|['’]re| is|['’]s) (not )?lying(?=\s*(?:[.!?]|$))/giu, (m, q, no) => { const k = K(q), f = nblV("gielistit", k, false); return no ? `${q} xxsme${["in", "it", "ii", "eat", "ehpet", "eai"][k]} xxsmegielis` : f ? `${q} xxsme${f}` : m; });
    B(/(?<!\p{L})(enjoy (?:your|my|our|his|her|their|the)) stay(?!\p{L})/giu, "$1 xxsmegalledeami"); B(/(?<!\p{L})(during|after|before) (your|my|our|his|her|their|the) stay(?!\p{L})/giu, "$1 $2 visit"); B(/(?<!\p{L})(i|we|they|he|she|you)(?:['’]d| would) rather stay(?!\p{L})/giu, "$1 want rather to stay");
  } else {
    B(/(?<!\p{L})(er|var|blir|ble) (for )?(?:sen|sein)(?=\s*(?:[.,!?]|$)| (?:til|på)(?!\p{L}))/giu, "$1 xxsmemaŋŋit"); B(/(?<!\p{L})(er|var|blir|ble) (ikke|aldri|alltid|ofte) (?:for )?(?:sene?|seine?)(?=\s*(?:[.,!?]|$))/giu, "$1 $2 xxsmemaŋŋit"); B(/(?<!\p{L})(?:utmerket|utsøkt|glimrende)(?=\s*(?:[.,!?]|$)| \p{L})/giu, (m, off, all) => (/(?:en|er|var) $/i.ltx(all.slice(0, off)) ? "veldig god" : /et $/i.ltx(all.slice(0, off)) ? "veldig godt" : m));
    B(/(?<!\p{L})én(?=\s*[,.!?]| og )/giu, (m) => cap(m, "xxsmeokta")); B(/(?<!\p{L})er ikke (?:en )?(?:stor )?fan av(?!\p{L})/giu, "liker ikke");
    B(/, jeg heter (?=\p{L})/giu, ", jeg er xxsmenamas ");
    B(/^(\s*)slapp av(?!\p{L})/iu, "$1xxsmeVuoiŋŋas"); B(/, (?:ikke )?sant(?=\s*\?)/giu, ", xxsmeiigo xxsmenu");
    B(/(?<!\p{L})virker (?=(?:\p{L}+ )?(?:interessant|spennende|vanskelig|rar|merkelig|kjedelig|hyggelig|snill|trist|glad|sint|lett|enkel|god|bra|dyr|farlig|trygg|syk|sulten|redd)t?(?!\p{L}))/giu, "xxsmeorru "); B(/(?<!\p{L})(jeg|du|han|hun)( er| var) ((?:så|veldig|altfor|for|litt|ikke) )?(?:tykk|tjukk|feit)(?!\p{L})/giu, "$1$2 $3xxsmebuoidi");
    B(/(?<!\p{L})(er du|er han|er hun|jeg er|du er|han er|hun er) ledig(?!\p{L})/giu, "$1 xxsmefriddja"); B(/^(\s*)kutt (?=(?:kjøttet|brødet|osten|løken|tauet|gresset|fisken|kaka)(?!\p{L}))/iu, (m, x) => `${x}${cap("A", "skjær")} `);
    B(/(?<=ikke (?:se|ser|så|sett|møte|møtt|møtte|kjenner|kjente|treffe|truffet|høre|hørt) )noen(?=\s*(?:[.!?]|$)| (?:her|der)(?!\p{L}))/giu, "xxsmeovttage"); B(/(?<=har (?:du|dere|han|hun|de) fortalt (?:det til )?)noen(?=\s*(?:\?|$))/giu, "xxsmegeasage");
    B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) ble (?=(?:på (?:hotellet|jobb|skolen|sykehuset|hytta|rommet)|der|her|igjen)(?!\p{L}))/giu, (m, q) => { const f = nblV("báhcit", K(q), true); return f ? `${q} xxsme${f} ` : m; });
    B(/(?<!\p{L})blir (jeg|du|han|hun|vi|dere|de) (?=(?:her|der)(?!\p{L}))/giu, (m, q) => { const f = nblV("báhcit", K(q), false); return f ? `xxsme${f} ${q} ` : m; }); B(/(?<!\p{L})(\p{L}+s) vugge(?!\p{L})/giu, "$1 xxsmegietkka");
    B(/^(\s*)sjekk (?=\p{L})/iu, (m, x) => `${x}${cap("A", "kontroller")} `); B(/^(\s*)(\p{L}+) selges (?=her|der)/iu, "$1$2 er solgt ");
    B(/(?<!\p{L})(isen|tauet|greina|grenen|staven|broa|broen|åra|stokken) (?:brast|knakk|røk)(?!\p{L})/giu, "$1 xxsmedoddjui"); B(/(?<!\p{L})(i|til|ved) (?:brygga|bryggen|kaia|kaien)(?!\p{L}| (?:vår|min|din|sin|deres|hans|hennes))/giu, (m, a, off, all) => (/ved/i.ltx(a) || /(?:ligger|er|står|lå) $/i.ltx(all.slice(0, off)) ? "xxsmeruggus" : "xxsmeruggui"));
    B(/(?<!\p{L})passet (mitt|ditt|sitt|hans|hennes|vårt)(?!\p{L})/giu, (m, q) => cap(m, `${q} xxsmepássa`)); B(/(?<!\p{L})(mitt|ditt|sitt|hans|hennes) pass(?!\p{L})/giu, "$1 xxsmepássa"); B(/(?<!\p{L})(er|har) (?:gått ut|utgått|utløpt)(?!\p{L})/giu, "er xxsmeboarásmuvvan");
    B(/^(\s*)det er tomt for (\p{L}+)(?=\s*(?:[.!]|$))/iu, (m, x, w) => `${x}${cap("A", w)} er xxsmenohkan`); B(/(?<!\p{L})vi er tomme for (\p{L}+)(?=\s*(?:[.!]|$))/giu, "$1 er xxsmenohkan");
    B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (har )?ombestem(te|mer|t) (?:meg|deg|seg|oss|dere)(?!\p{L})/giu, (m, q, h, e) => { const k = K(q), f = nblV("rievdadit", k, /te/i.ltx(e)); return `${q} ${h ? "har xxsmerievdadan" : `xxsme${f}`} xxsme${["iežan", "iežat", "iežas", "iežamet", "iežadet", "iežaset"][k]} xxsmemiela`; });
    B(/(?<!\p{L})(i|til|fra|I|Til|Fra) (Helsinki|Roma)(?!\p{L})/gu, (m, a, w) => { const L = { Helsinki: ["Helssegis", "Helssegii"], Roma: ["Romas", "Romai"] }[w]; return `xxsme${L[/til/i.ltx(a) ? 1 : 0]}`; }); B(/(?<!\p{L})Helsinki(?!\p{L})/gu, "Helsingfors"); B(/(?<!\p{L})Roma(?!\p{L})/gu, "xxsmeRoma");
    B(/(?<!\p{L})på (?:det )?samme sted(?:et)?(?!\p{L})/giu, "xxsmeseammá xxsmebáikkis");
    B(/(?<!\p{L})(musikken|lyden|tv-en|radioen|volumet)((?: \p{L}+)?) (er|var) (for |altfor )?høyt?(?!\p{L})/giu, (m, w, z, v, f) => `${w}${z} ${v} ${f ? "xxsmemenddo " : ""}xxsmegaras`);
    B(/(?<!\p{L})ta med (?:deg|dere) (søpla|søppelet|bosset|avfallet)(?!\p{L})/giu, (m) => cap(m, "ta xxsmeruskkaid xxsmemielde"));
    B(/(?<!\p{L})(lik(?:er|te)|spis(?:er|te|e)|kok(?:er|te|e)|kjøp(?:er|te|e)|elsker|hater) (ikke )?bønner(?!\p{L})/giu, (m, v, n) => `${v} ${n || ""}xxsme${/^lik/i.ltx(v) ? "bábuide" : "bábuid"}`);
    B(/(?<!\p{L})i (?:vuggen|vugga|krybben)(?!\p{L})/giu, "xxsmegietkamis"); B(/(?<!\p{L})er (?:en )?(?:stor |kjempestor )?fan av(?!\p{L})/giu, "liker"); B(/(?<!\p{L})i live(?!\p{L})/giu, "xxsmeheakkas");
    B(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (skylder|skyldte) (meg|deg|ham|han|henne|oss|dere|dem) (?=\p{L}|\d)/giu, (m, q, v, o) => { const k = K(q), f = nblV("leat", k, /te$/i.ltx(v)); return f ? `${q} xxsme${f} xxsme${k > 2 ? "velggolaččat" : "velggolaš"} xxsme${{ meg: "munnje", deg: "dutnje", ham: "sutnje", han: "sutnje", henne: "sutnje", oss: "midjiide", dere: "didjiide", dem: "sidjiide" }[low(o)]} ` : m; });
    B(/(?<=^\s*har (?:du|dere|han|hun|de|vi) (?:sett|møtt|hørt|truffet|spurt) )noen(?=\s*(?:\?|$)| (?:der|her|i dag)(?!\p{L}))/giu, "xxsmegeange"); B(/(?<!\p{L})bevisstløse(?!\p{L})/giu, "xxsmedieđuheamet"); B(/(?<!\p{L})bevisstløs(?!\p{L})/giu, "xxsmedieđuheapme");
  }
  B(/^(\s*(?:tell|count)) (?:til|to) (to|two|tre|three|fem|five|ti|ten|tjue|twenty|hundre|hundred|a hundred|one hundred)(?!\p{L})/iu, (m, a, n) => `${a} xxsme${{ to: "guoktái", two: "guoktái", tre: "golbmii", three: "golbmii", fem: "vihttii", five: "vihttii", ti: "lohkái", ten: "lohkái", tjue: "guovttelohkái", twenty: "guovttelohkái" }[low(n)] || "čuohtái"}`);
  if (eng) text = text.lrp(/(?<!\p{L})open daily(?!\p{L})/giu, (m) => `${m.slice(0, 4)} every day`)
    .lrp(/^(\s*)buy (?=(?:\p{L}+ )?\p{L}+(?:, \p{L}+)*,? and \p{L}+)/iu, "$1xxnKjøp ")
    .lrp(/(?<!\p{L})(visit|visits|visited|visiting) (?=(?:the (?:museum|church|town|city|school|hospital|village|shop|library|castle|island|farm|exhibition|capital)|\p{Lu}\p{L}+)(?!\p{L}))/gu, (m, v, off, all) => { const w = /^\p{L}+/u.lex(all.slice(off + m.length))[0]; return low(w) === "the" || NBL_PLACE[low(w)] || lauseNbPlace(w) ? `${v} in ` : m; })
    .lrp(/^(\s*)(am|are|is) ((?:i|you|he|she|we|they)|(?:the|my|our|your) \p{L}+) (?:not )?allowed to(?= \p{L})/iu, (m, x, b, q) => `${x}${cap("A", "can")} ${q}`)
    .lrp(/^(\s*)are (children|kids|dogs|women|men|students|people|guests|pets|we|they) allowed to (?=\p{L})/iu, (m, x, q) => (/^(we|they)$/i.ltx(q) ? m : `${x}${cap("A", "can")} the ${low(q)} `))
    .lrp(/(?<!\p{L})(am|are|is|was|were) (not |n['’]t )?allowed to(?= \p{L})/giu, (m, b, no) => `${/^w/i.ltx(b) ? "could" : "can"}${no ? " not" : ""}`).lrp(/(?<!\p{L})(is|are)n['’]t allowed to(?= \p{L})/giu, "can not")
    .lrp(/(?<=(?:dogs|children|cars|cats|pets|animals|phones|bikes) )are not allowed(?= (?:here|in|on|inside)(?!\p{L}))/giu, "can not be")
    .lrp(/(?<!\p{L})(the sun|it) (?:doesn['’]t|does not|never) set(?!\p{L})/giu, (m, q) => (/sun/i.ltx(m) ? `${q} xxsmeii xxsmenjieja` : m)).lrp(/(?<!\p{L})the sun (has|had) (already )?set(?!\p{L})/giu, (m, v, al) => `${m.slice(0, 7)} xxsme${/had/i.ltx(v) ? "lei" : "lea"} ${al ? "xxsmejuo " : ""}xxsmenjiedjan`)
    .lrp(/(?<!\p{L})all (evening|morning)(?: long)?(?!\p{L})/giu, (m, w) => `xxsmeolles xxsme${/^e/i.ltx(w) ? "eahkeda" : "iđida"}`)
    .lrp(/(?<!\p{L})(how long) (does|did|will) (it|(?:the|this|your|our|my|a) (?:\p{L}+ )?\p{L}+) take(?=\s*(?:\?|$)| (?:to|from)(?!\p{L}))/giu, (m, h, d, x) => `${h} xxsme${/did/i.ltx(d) ? "bisttii" : "bistá"} ${/^it$/i.ltx(x) ? "xxsmedat" : x}`)
    .lrp(/(?<!\p{L})(my|your|his|her|our|their) grandparents(?!\p{L})/giu, "$1 grandmother and grandfather")
    .lrp(/(?<!\p{L})(i|you|he|she|we|they) cut (?:myself|yourself|himself|herself|ourselves|themselves)(?!\p{L})/giu, (m, q) => { const f = nblV("čuohpadit", K(q), true); return f ? `${q} xxsme${f}` : m; })
    .lrp(/(?<!\p{L})(?<!(?:did|to|can|will|must) )(i|you|we|they) cut (?=(?:my|your|our|their) (?:finger|hand|leg|foot|arm|knee|thumb|toe|face|head|hair)(?!\p{L}))/giu, (m, q, off, all) => (/(?<!\p{L})(every|always|often|usually|when|if)(?!\p{L})/i.ltx(all) ? m : `${q} xxnskar `));
  else text = text.lrp(/(?<!\p{L})(skal|vil|må)((?: (?:jeg|du|han|hun|vi|dere|de))?) (?:dra |reise )?på (?:en )?tur(?!en|\p{L})/giu, "$1$2 xxsmevuolgit xxsmemátkái").lrp(/(?<!(?<!\p{L})(?:min|din|sin|hans|hennes|vår|deres|ens|neste|i|for|en gangs|\p{L}+s) )(?<!\p{L})(tur|turen|turer|turene)(?![\p{L}-])(?! til å| nå| (?:min|din|hans|hennes) (?:å|til|nå|\s*[.!?]))/giu, (m, w, off, all) => (/^\s*god $|(?:ta|tar|tok|tatt) en (?:liten |rask |kort )?$/i.ltx(all.slice(0, off)) ? m : cap(m, { tur: "reise", turen: "reisen", turer: "reiser", turene: "reisene" }[low(w)])))
    .lrp(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (tar|tok) (bussen|toget|flyet|båten|ferga|ferja|taxi|drosje) (?=til |hjem)/giu, (m, q, v, w) => `${q} ${/tok/i.ltx(v) ? "dro" : "drar"} xxsme${{ bussen: "bussiin", toget: "togain", flyet: "girdiin", "båten": "fatnasiin", ferga: "fearggain", ferja: "fearggain", taxi: "taksiin", drosje: "taksiin" }[low(w)]} `)
    .lrp(/(?<!\p{L})(skar|skjærer|kuttet|kutta) (meg|deg|seg|oss|dere) i (fingeren|hånda|hånden|foten|armen|kneet|tommelen|beinet|ansiktet)(?!\p{L})/giu, (m, v, q, w) => `${v} ${w} ${{ meg: "min", deg: "din", seg: "sin", oss: "vår", dere: "deres" }[low(q)]}`)
    .lrp(/(?<!\p{L})i stormen(?!\p{L})/giu, "xxsmestoarpmas").lrp(/(?<=(?:blir|ble|er|var|kommer|en|full|sterk|kraftig) )storm(?!\p{L})/giu, "xxsmestoarbma").lrp(/^(\s*)stormen(?!\p{L})/iu, "$1xxsmeStoarbma")
    .lrp(/(?<!\p{L})(?:(jeg|du|han|hun|vi|dere|de) )?(går|gikk|gå) (?:tur )?i (skogen|parken|marka)(?!\p{L})/giu, (m, q, v, w, off, all) => { const L = { skogen: "meahcis", parken: "párkkas", marka: "meahcis" }[low(w)], f = /^gå$/i.ltx(v) ? "vázzit" : q && nblV("vázzit", K(q), /gikk/i.ltx(v)); return f ? `${q ? `${q} ` : ""}xxsme${f} xxsme${L}` : m; })
    .lrp(/^(\s*)reis deg(?: opp)?(?!\p{L})/iu, "$1xxsmeČuožžil").lrp(/^(\s*)hils (?:til )?(moren|mora|faren|far) (?:din|di)(?!\p{L})/iu, (m, x, w) => `${x}xxsmeDearvvuođat xxsme${/^m/i.ltx(w) ? "eadnásat" : "áhččásat"}`).lrp(/^(\s*)hils til (?=\p{L})/iu, "$1xxsmeDearvvuođat til ")
    .lrp(/^(\s*lykke til) på (?:reisen|turen|reise)(?!\p{L})/iu, "$1 xxsmemátkái");
  if (eng) text = text.lrp(/(?<!\p{L})(put|add|throw) (some )?more (?:wood|firewood) (?=in|on|into)/giu, "$1 more xxsmemuoraid ").lrp(/(?<=(?<!\p{L})(?:the|this|my|our|your) \p{L}{3,})['’]s (?=(?:very|too|so|really|not|quite|already) \p{L}+)/giu, " is ").lrp(/^(\s*)(?:do not|don['’]t) run away(?!\p{L})/iu, "$1xxsmeAle xxsmebáhtar")
    .lrp(/^(\s*(?:please )?)(give|bring|send|take|put) it back(?!\p{L})/iu, "$1$2 xxsmedan xxsmeruovttoluotta")
    .lrp(/(?<!\p{L})(told|tell|tells) (\p{Lu}\p{L}+) that (?=(?:something|somebody|someone|everything|everybody|everyone|nothing|nobody|the|he|she|it|they|we|i|you|there|his|her|my|our|their|\p{Lu}\p{L}+)(?!\p{L}))/gu, "$1 $2 xxat ")
    .lrp(/(?<!\p{L})(told|tell|tells) ((?:my|your|his|her|our|their|the) \p{L}+) that (?=(?!this|that|same|one)\p{L}+ (?:is|are|was|were)(?!\p{L}))/giu, "$1 $2 xxat ")
    .lrp(/(?<!\p{L})(give|gave) (me|him|her|us|them) back ((?:my|his|her|our|their|the) \p{L}+)(?!\p{L})/giu, "$1 $2 $3 back").lrp(/^(\s*)rent (?=is )/iu, "$1The rent ").lrp(/(?<!\p{L})(the|my|our|your|their) rent(?= (?:is|was|must|has|will)(?!\p{L}))/giu, (m, d) => (/^the$/i.ltx(d) ? `xxsme${cap(m, "láigu")}` : m)).lrp(/(?<!\p{L})(can|could|may) (i|we) have (my|our) (\p{L}+) back(?!\p{L})/giu, "$1 $2 get $3 $4 back")
    .lrp(/(?<!\p{L})(give|gives|gave|given|giving|get|gets|got|take|took|bring|brought|send|sent|pay|paid|want|have|call|called|need) ((?:\p{L}+ ){0,4}?)back(?=\s*(?:[.,!?]|$)| (?:to|tomorrow|today|now|soon|on|in|later|yesterday|at|when|tonight|me)(?!\p{L}))/giu, (m, v, o) => (/(?:^|\s)(?:my|your|his|her|our|their|the|a|sore|bad|straight|come|came|go|went|walk) $/i.ltx(` ${o}`) || /^(have|need|want|get|got|take|took)$/i.ltx(v) && !o ? m : `${v} ${o}xxsmeruovttoluotta`))
    .lrp(/(?<!\p{L})(give|gave) xxsmeruovttoluotta me /giu, "$1 me xxsmeruovttoluotta ")
    .lrp(/(?<!\p{L})(ran|runs|run|running) away(?!\p{L})/giu, (m, v) => `xxn${{ ran: "rømte", runs: "rømmer", run: "rømme", running: "rømmer" }[low(v)]}`).lrp(/(?<=(?:i|you|we|they|horses|dogs|boys|girls|children) )xxnrømme(?!\p{L})/giu, "xxnrømmer").lrp(/(?<=(?:^|[.!?,] ?)\s*(?:do not|don't|will|can|did|to) )xxnrømmer/giu, "xxnrømme").lrp(/(?<=(?:to|can|will|must|did|didn't|don't|not) (?:(?:he|she|it|you|they|we|i) )?)xxnrømmer?(?!\p{L})/giu, "xxsmebáhtarit").lrp(/^(\s*)knock (?=before|first|on|at)/iu, "$1xxsmeČoalkkut ").lrp(/(?:am|is|are) xxnrømmer/giu, "xxnrømmer").lrp(/(?<=xxnrøm\p{L}+) from home/giu, " xxsmeruovttus")
    .lrp(/(?<!\p{L})(?<!on )(?<!from )(the|a|two|three|our|my|his|their|new|old|this) (nets?)(?=\s*(?:[.,!?]|$)| (?:is|are|was|were|in|into|under|out|from|to|with|has|had|at)(?!\p{L}))/giu, (m, d, n) => (/^nets$/i.ltx(n) ? (/^(?:new|old)$/i.ltx(d) ? m : `${d} xxngarn`) : low(d) === "the" ? cap(d, "xxngarnet") : `${d} xxngarn`))
    .lrp(/(?<!\p{L})(the|my|our|your|his|her) (lavvu|tent|goahti) (is|was) (?:up|standing|pitched)(?=\s*[.,!?]|\s*$)/giu, (m, d, n, v) => `${d} ${n} xxsme${/was/i.ltx(v) ? "lei" : "lea"} xxsmeceggejuvvon`)
    .lrp(/(?<!\p{L})a (?:cut|gash) (on|in) (?:his|her|my|your|their|the) (?=knee|finger|hand|leg|arm|foot|head|thumb|toe|face)/giu, "a xxnsår $1 the ")
    .lrp(/(?<!\p{L})(the |a |new |my |our |your |old )?(?:fridge|refrigerator)(?!\p{L})/giu, (m, d) => (/^the $/i.ltx(d || "") ? cap(m, "xxnkjøleskapet") : `${d || ""}xxnkjøleskap`)).lrp(/(?<=xxnkjøleskap(?:et)? )broke(?: down)?(?=\s*(?:[.,!?]|$))/giu, () => `xxsme${nblV("billanit", 2, true) || "billánii"}`)
    .lrp(/(?<!\p{L})it (?:(will be|'ll be|is|was)|(’s|'s)) (?:below zero|below freezing|freezing cold)(?!\p{L})/giu, (m, v) => `xxsme${cap(m, /was/i.ltx(v || "") ? "lei" : "lea")} xxsmebuolaš`)
    .lrp(/(?<=(?<!\p{L})(?:the|this|that|my|our|your|his|her|their|all) (?:\p{L}+ )?\p{L}+ |^\s*(?:bread|sámi|sami|english|norwegian|finnish|swedish|coffee|food|meat|milk|rent|tax) )(is|are) (paid|baked|sold|spoken|cleaned|served|delivered|collected|washed|printed|published|taught|held|played|used|made|eaten)(?= (?:at the end|every|each|once|twice|here|there|daily|weekly|monthly|annually|on (?:mon|tues|wednes|thurs|fri|satur|sun)days|in (?:the (?:morning|evening|summer|winter|autumn|spring)|summer|winter|autumn|spring|finland|norway|sweden|many))(?!\p{L}))/giu, "xxnblir $2")
    .lrp(/(?<!\p{L})(end(?:s|ed)?) in a (?:draw|tie)(?!\p{L})/giu, "$1 xxsmedássálagaid")
    .lrp(/(?<=(?<!\p{L})at )the end of the month(?!\p{L})/giu, "xxsmemánu xxsmeloahpas").lrp(/(?<!\p{L})at (?=xxsmemánu xxsmeloahpas)/giu, "")
    .lrp(/(?<!\p{L})(are|were|is|got|get) divorced(?=\s*(?:[.,!?]|$))/giu, (m, v) => `${/^g/i.ltx(v) ? "are" : v} xxsmeearránan`)
    .lrp(/(?<!\p{L})(come|comes|came|coming) (?:to visit|and visit us|for a visit)(?=\s*(?:[.,!?]|$)| (?:tomorrow|today|yesterday|soon|on|in|next|every|me|us)(?!\p{L}))/giu, (m, v) => `${v} xxsmeguossái`).lrp(/(?<=xxsmeguossái) (?:me|us)(?=\s*(?:[.,!?]|$))/giu, "")
    .lrp(/(?<!\p{L})(a|one|two|three|four|half a) (met(?:re|er))s? of snow(?!\p{L})/giu, (m, n) => (/^(a|one)$/i.ltx(n) ? "xxsmemehter xxsmemuohta" : m))
    .lrp(/(?<!\p{L})(fail|fails|failed) (?=(?:the|my|his|her|an|a|our|their) (?:test|exam|driving test)(?!\p{L}))/giu, "$1 in ")
    .lrp(/(?<!\p{L})and that (?=(?:usually|often|always|never|really|also|probably|sometimes) \p{L}+(?:s|ed)(?!\p{L}))/giu, "and it ").lrp(/(?<!\p{L})and it (usually|often|always|never|really|sometimes) (help|work)(s|ed)(?=\s*(?:[.,!?]|$))/giu, (m, a, v, e) => (/never/i.ltx(a) ? m : `and xxsmedat xxsme${{ usually: "dábálaččat", often: "dávjá", always: "álo", really: "duođai", sometimes: "muhtumin" }[low(a)]} xxsme${nblV(/^h/i.ltx(v) ? "veahkehit" : "doaibmat", 2, e === "ed")}`))
    .lrp(/(?<!\p{L})tip(s|ped)? (\p{L}+) off that(?!\p{L})/giu, (m, e, n) => `${/ped/i.ltx(e || "") ? "told" : e ? "tells" : "tell"} xxsme${nblToIll(n) || n} xxat`);
  else text = text.lrp(/(?<!\p{L})(?:et ledig sete|en ledig plass)(?!\p{L})/giu, "xxsmefriddja xxsmesadji").lrp(/(?<!\p{L})(dette |det )?set(et|e|ene)(?= (?:er|var|ledig|opptatt|ved|i|på|bak|foran|her|der)(?!\p{L})|\s*(?:[.,!?]|$))/giu, (m, d, e, off, all) => (/(?:har|hadde) (?:ikke )?$/i.ltx(all.slice(0, off)) ? m : `${d || ""}${/^e$/i.ltx(e) ? "plass" : /ene/i.ltx(e) ? "plassene" : d ? "plassen" : "plassen"}`))
    .lrp(/(?<!\p{L})lån (meg|oss|ham|henne|dem)(?!\p{L})/giu, (m, o) => `${m.slice(0, 3)} xxsme${{ meg: "munnje", oss: "midjiide", ham: "sutnje", henne: "sutnje", dem: "sidjiide" }[low(o)]}`)
    .lrp(/(?<!\p{L})(legg|la|legge|legger) mer ved(?= (?:i|på|inn)(?!\p{L}))/giu, "$1 mer xxsmemuoraid").lrp(/^(\s*)håper vi (?:ses|sees)(?!\p{L})/iu, "$1Jeg håper vi xxsmeoaidnalit").lrp(/(?<=håper (?:at )?)vi (?:ses|sees)(?!\p{L})/giu, "vi xxsmeoaidnalit")
    .lrp(/(?<=(?<!\p{L})joik\p{L}* (?:så |veldig )?)(vakkert|fint|pent)(?!\p{L})/giu, "xxsmečábbát")
    .lrp(/(?<!\p{L})(strøk|stryker) på (prøven|prøva|eksamen|testen)(?!\p{L})/giu, (m, v, w, off, all) => { const q = /(jeg|du|han|hun|vi|dere|de) $/iu.lex(all.slice(0, off)), f = q && nblV("eahpelihkostuvvat", K(q[1]), /strøk/i.ltx(v)); return f ? `xxsme${f} xxsme${/^e/i.ltx(w) ? "eksámenis" : "geahččaleamis"}` : m; })
    .lrp(/(?<!\p{L})(ender|endte|slutta|sluttet) uavgjort(?!\p{L})/giu, "$1 xxsmedássálagaid");
  if (eng) text = text.lrp(/(?<!\p{L})(i|you|we|he|she|they) will (?=leave (?:(?:you|me|him|her|us|them) )?(?:a|the|your) (?:message|note))/giu, (m, q) => `${q} `).lrp(/(?<=(?<!\p{L})(?:he|she) )leave (?=(?:(?:you|me|him|her|us|them) )?(?:a|the|your) (?:message|note))/giu, "leaves ").lrp(/(?<=^\s*(?:i|you|we|they) )leave (you|me|him|her|us|them) (a|the) (message|note)(?!\p{L})/giu, (m, q, d, n) => `abandon ${d} ${n} xxsme${{ you: "dutnje", me: "munnje", him: "sutnje", her: "sutnje", us: "midjiide", them: "sidjiide" }[low(q)]}`)
    .lrp(/(?<!\p{L})(gave|give|sent|showed|bought|lent|sold) you (that|this|it)(?=\s*(?:[.,!?]|$))/giu, (m, v, d) => `${v} xxsmedutnje xxsme${/this/i.ltx(d) ? "dán" : "dan"}`)
    .lrp(/(?<=(?<!\p{L})(?:to|can|could|will|would|may|must|should|don't) (?:(?:i|you|we|he|she|they) )?)leave (?:(you|me|him|her|us|them) )?(?:a|the|your|any|another) (?:message|note)(?!\p{L})/giu, (m, q) => `forsake xxsmedieđu${q ? ` xxsme${{ you: "dutnje", me: "munnje", him: "sutnje", her: "sutnje", us: "midjiide", them: "sidjiide" }[low(q)]}` : ""}`)
    .lrp(/^(\s*)(?:please )?leave (?:a|your|the) (?:message|note)(?!\p{L})/iu, "$1xxsmeGuođe xxsmedieđu")
    .lrp(/(?<!\p{L})(left|leaves) (you|me|him|her|us|them) (a|the) (message|note)(?!\p{L})/giu, (m, v, q, d, n) => `${/left/i.ltx(v) ? "abandoned" : "abandons"} ${d} ${n} xxsme${{ you: "dutnje", me: "munnje", him: "sutnje", her: "sutnje", us: "midjiide", them: "sidjiide" }[low(q)]}`)
    .lrp(/^(\s*)does (work|school) (?:start|begin)(?!\p{L})/iu, (m, x, w) => `${x}xxsmeÁlgágo xxsme${/w/i.ltx(w) ? "bargu" : "skuvla"}`)
    .lrp(/^(\s*)what (?=\p{L}{3,}s (?:do|does|did) (?:you|he|she|they|we) (?:read|like|buy|see|watch|have|want|need|know|eat|wear|use|play)(?!\p{L}))/iu, "$1Which ");
  else text = text.lrp(/^(\s*hvilke \p{L}+) så (du|dere|han|hun|de|vi|jeg)(?=\s*\?)/iu, "$1 har $2 sett");
  if (eng) text = text.lrp(/(?<!\p{L})((?:the|a|this|my|your|our|that|which|next) bus) (stops) (?=here|there|at|in|on|outside|near|often|every|when)/giu, "$1 xxvb$2 ").lrp(/(?<!\p{L})((?:the|this|my|your|our|that|which) bus) (stops)(?=\s*[.?!]*\s*$)/giu, "$1 xxvb$2")
    .lrp(/^(\s*)work (?=(?:starts?|begins?|started|began|ends?|ended|stops)(?!\p{L}))/iu, "$1The work ").lrp(/(?<=when does |when did )work (?=start|begin|end)/giu, "the work ")
    .lrp(/(?<!\p{L})(sent|send|sends|gave|give|gives|given|showed|show|shows|brought|bring|brings|lent|lend|told|tell|sold|sell|wrote|write|offered|offered|offer|bought|buy) you (?!guys |(?<=told you )(?:that|this))(?=(?:a|an|the|my|our|his|her|their|some|this|that|these|those|two|three|many|another|all|\p{L}+s)(?!\p{L}))/giu, "$1 xxsmedutnje ")
    .lrp(/(?<!\p{L})(leave|leaves|left|leaving) (?=(?:a|the|your|any|me a|him a|her a|us a|no|another) (?:message|note|comment|letter|review)(?!\p{L}))/giu, (m, v, off, all) => /(?<!\p{L})(?:to|can|could|will|would|may|must|should|please|not|don't) (?:(?:i|you|we|he|she|they) )?$/iu.ltx(all.slice(0, off)) ? "xxvbabandon " : `${cap(m, { leave: "abandon", leaves: "abandons", left: "abandoned", leaving: "abandoning" }[low(v)])} `)
    .lrp(/(?<!\p{L})expecting (an?|her|his|my|your|their|our|another|twins|the|some)(?!\p{L})/giu, "waiting for $1").lrp(/^(\s*)put on (?=(?:warm|dry|clean|thick|good|new) )/iu, "$1Put on your ");
  // Kahdestoista sarja (28.12.): vapaa paikka, vaalit pidetään, hävisimme, täynnä kirjoja, vasan korva
  text = text.lrp(/(?<!\p{L})((?:er|is|var|was) (?:den |det |the )?(?:denne|dette|this|that|den|det|the)? ?(?:plassen|stolen|setet|bordet|rommet|sofaen|seat|chair|place|table|room|sofa)(?: here| der| her)?|(?:plassen|stolen|setet|bordet|rommet|seat|chair|place|table|room) (?:er|is|var|was)(?: ikke| not| still| fortsatt)?) (?:ledig|free)(?=\s*(?:[.,!?]|$))/giu, "$1 xxsmefriddja")
    .lrp(/(?<!\p{L})(\p{L}*)valget (holdes|ble holdt|blir holdt|skal holdes|vil bli holdt)(?!\p{L})/giu, (m, a, v) => `${a}${/^V/.ltx(m) || /\p{Lu}/u.ltx(m[0]) && !a ? "" : ""}${m.slice(a.length, a.length + 4)}ene ${v}`)
    .lrp(/(?<!\p{L})the election (?=(?:will|is|was|has|takes|took)(?!\p{L}))/giu, (m) => `${m[0]}he elections `).lrp(/(?<!\p{L})the elections (is|was|has|takes)(?!\p{L})/giu, (m, v) => `${m[0]}he elections ${{ is: "are", was: "were", has: "have", takes: "take" }[low(v)]}`)
    .lrp(/(?<!\p{L})(holdes|holdt|er|starter|begynner|kommer|blir) til (høsten|våren|sommeren|vinteren)(?!\p{L})/giu, (m, v, t) => `${v} xxsme${{ "høsten": "čakčat", "våren": "giđđat", sommeren: "geasset", vinteren: "dálvet" }[low(t)]}`)
    .lrp(/(?<!\p{L})(blir|ble|blitt|bli) borte(?=\s*(?:[.,!?]|$)| (?:i|på|igjen|da|når|for)(?!\p{L}))/giu, (m, v) => ({ blir: "forsvinner", ble: "forsvant", blitt: "forsvunnet", bli: "forsvinne" })[low(v)])
    .lrp(/(?<!\p{L})(?<!(?:gang|ganger) )i en (uke|måned|dag|time|halvtime)(?=\s*(?:[.,!?]|$)| (?:før|og|men|i|på|da)(?!\p{L}))/giu, (m, t) => `xxsme${{ uke: "vahku", "måned": "mánu", dag: "beaivvi", time: "diimmu", halvtime: "beal xxsmediimmu" }[low(t)]}`)
    .lrp(/(?<=^\s*|[.!?,;] |(?:and|but|that|because|if|when|og|men|at|fordi|hvis|når|da) )(i|you|he|she|we|they|jeg|du|han|hun|vi|dere|de) (lost|tapte|lose|loses|taper)(?=\s*(?:[.!?]|$)| (?:again|yesterday|igjen|i går|to|mot)(?!\p{L})| (?:the (?:game|match)|kampen))( the (?:game|match)| kampen)?/giu, (m, q, v) => { const f = nblV("vuoittáhallat", K(q), /^(?:lost|tapte)$/i.ltx(v)); return f ? `${q} xxsme${f}` : m; })
    .lrp(/(?<!\p{L})(øret|ørene) til (kalven|kalvene|reinkalven)(?!\p{L})/giu, (m, o, n) => `xxsme${/ene$/i.ltx(n) ? "misiid" : "miesi"} xxsme${/ene/i.ltx(o) ? "beljiid" : "bealji"}`);
  text = text.lrp(/(?<!\p{L})(vil|kan|kunne|skal|må|å|ville|bør) (veksle) (?:penger|pengene|noen penger|litt penger)(?!\p{L})/giu, "$1 xxsmelonuhit xxsmeruđa")
    .lrp(/(?<!\p{L})(jeg|du|han|hun|vi|de|i|you|he|she|we|they) (merket|merker|merka|marked|marks|mark) (?=(?:the (?:calf|reindeer|calves)['’]s? |øre|ørene |xxsmemiesi |xxsmemisiid ))/giu, (m, q, v) => { const f = nblV("merket", K(q), /^(?:merket|merka|marked)$/i.ltx(v)); return f ? `${q} xxsme${f} ` : m; });
  if (!eng && /(?<!\p{L})(?:film|filmen|bok|boka|boken|roman|spillet|serien|mystiske?|fiktive?|hovedkarakter|spille|spiller)(?!\p{L})/iu.ltx(text) || !eng && /karakter(?:en|ene) (?:er|var|heter|het) \p{Lu}/u.ltx(text)) text = text.lrp(/(?<!\p{L})karakter(en|er|ene)?(?!\p{L})/giu, "person$1");
  if (eng) text = text.lrp(/(?<!\p{L})the calf['’]s (?=\p{L})/giu, (m) => (m[0] === "T" ? "xxsmeMiesi " : "xxsmemiesi ")).lrp(/(?<!\p{L})the calves['’] (?=\p{L})/giu, (m) => (m[0] === "T" ? "xxsmeMisiid " : "xxsmemisiid "))
    .lrp(/(?<!\p{L})(how (?:far|old|big|long|much|tall|high|deep|cold))['’]s(?!\p{L})/giu, "$1 is")
    .lrp(/(?<!\p{L})(have|has|had|['’]ve)( (?:not|never|just|already))? left (?=(?:the|my|your|his|her|our|their) (?:husband|wife|job|work|family|girlfriend|boyfriend|children|kids|parents)(?!\p{L}))/giu, "$1$2 abandoned ")
    .lrp(/(?<!\p{L})(snowmobile|car|bus|truck|engine|boat|train|machine|washing machine|computer|tractor|van) broke down(?!\p{L})/giu, "$1 xxsmebieđganii").lrp(/(?<!\p{L})(have|has|had) broken down(?!\p{L})/giu, "$1 xxsmebieđganan")
    .lrp(/(?<!\p{L})change (?:some |my |our |the )?money(?!\p{L})/giu, "xxsmelonuhit xxsmeruđa")
    .lrp(/(?<=\p{L}['’]s |(?:my|your|his|her|our|their|the) )nose ring(?=\s*(?:[.,!?]|$)|( (?:is|was|looks)(?!\p{L})))/giu, (m, v, off, all) => (v || !/\p{L} \p{L}/u.ltx(all.slice(0, off).trim()) ? "xxsmenjunneriekkis" : "xxsmenjunnerieggá"))
    .lrp(/(?<=(?:is|was|are) (?:this|that|the) )seat(?= xxsmefriddja)/giu, "xxnplassen").lrp(/(?<!\p{L})seat(?= (?:is|was)(?: not| still)? xxsmefriddja)/giu, "xxnplassen")
    .lrp(/(?<!\p{L})(\p{L}+) (?:will|shall|is going to|are going to) be held(?!\p{L})/giu, (m, w) => `${w} xxsmedollojuvvo${/[^s]s$/i.ltx(w) ? "jit" : ""}`)
    .lrp(/(?<!\p{L})the sami(?=\s*(?:[.,!?]|$)| (?:are|were|live|lived|have|had|and|who|in|of)(?!\p{L}))/giu, (m) => (m[0] === "T" ? "xxsmeSápmelaččat" : "the Sámi")).lrp(/(?<!\p{L})(about|with|for|of|by|between|among) the (?:sámi|sami|sámis|samis)(?: people)?(?=\s*(?:[.,!?]|$)| (?:and|in|who|from)(?!\p{L}))/giu, "$1 xxnsamene")
    .lrp(/(?<!\p{L})(you|he|she|they|we|i)( (?:are|is|am|was|were)|['’](?:re|s|m))( (?:not|always|probably|quite))? right(?=\s*(?:[.,!?]|$)| (?:about|and|but|that)(?!\p{L}))/giu, "$1$2$3 xxsmevuoigadis")
    .lrp(/(?<!\p{L})(?:stay(s|ed)?|(?<=(?:am|is|are|was|were|been|['’](?:m|re|s)) )stay(?:ing)) (?=(?:(?:for )?(?:a|an|two|three|four|five|one|\d+) (?:nights?|weeks?|days?|months?) )?(?:in|at|with) (?!home|bed)\p{L})/giu, (m, e) => (/ing $/i.ltx(m) ? "living " : { s: "lives ", ed: "lived " }[low(e)] || "live "));
  // vihainen, kurkku kipeä, Kunpa osaisin: samat kuin suomesta
  text = text.lrp(/(?<!\p{L})(er|var|am|is|are|was|were|['’](?:m|s|re)|ble|blir|got|gets)( (?:ikke|not|så|so|veldig|very|ganske|pretty|quite|really|fortsatt|still|alltid|always))? (?:sint|angry|mad)(?=\s*(?:[.,!?]|$)| (?:på|at|with|fordi|because|når|when|nå|now|i dag|today)(?!\p{L}))/giu, (m, v, a) => (/^(?:ble|blir|got|gets)$/i.ltx(v) ? m : `${v}${/^ (?:pretty|quite)$/i.ltx(a || "") ? " xxsmeoalle" : a || ""} xxsmesuhttan`))
    .lrp(/^(\s*(?:are|is|were|was|er|var) (?:you|he|she|they|du|han|hun|de|dere)(?: still| fortsatt)?) (?:angry|mad|sint)(?=\s*\?| (?:at|with|på)(?!\p{L}))/giu, "$1 xxsmesuhttan").lrp(/^(\s*)(?:don['’]t (?:be|get) (?:angry|mad)|ikke (?:bli|vær) sint)(?!\p{L})/iu, "$1xxsmeAle xxsmesuhta")
    .lrp(/(?<!\p{L})(?:jeg har vondt i halsen|(?:my|i have a sore) throat(?: hurts| is sore)?|i have a sore throat)(?=\s*(?:[.,!?]|$))/giu, (m) => `${/^\p{Lu}/u.ltx(m) ? "xxsmeMu" : "xxsmemu"} xxsmečotta xxsmebávččasta`)
    .lrp(/(?<!\p{L})(i|you|he|she|we|they|jeg|du|han|hun|vi|de) (?:wish(?:es)?|skulle ønske)(?: that| at)? \1 (?:could|kunne) (\p{L}+)/giu, (m, p, v) => { const k = K(p), sk = /^(?:sing|swim|dance|speak|read|write|ski|play|cook|synge|svømme|danse|snakke|lese|skrive|spille|lage)$/i.ltx(v); if (/^(?:sing|synge)$/i.ltx(v)) v = "xxsmelávlut"; return `${/^\p{Lu}/u.ltx(m) ? "xxsmeVare" : "xxsmevare"} xxsme${sk ? "máht" : "sáht"}${["ášin", "ášit", "ášii", "ášeimmet", "ášeiddet", "áše"][k]} ${/^xx/.ltx(v) ? "" : eng ? "to " : "å "}${v}`; });
  if (eng) text = text.lrp(/(?<!\p{L})(turn|turned|turns|switch|switched) (the (?:lights?|tv|television|radio|engine|heating|music|water|computer|lamp)) (off)(?!\p{L})/giu, "$1 $3 $2").lrp(/(?<!\p{L})the New York Times(?!\p{L})/giu, X("New York Times"))
    .lrp(/^(\s*)(?:please )?ask (him|her|them) to (?=\p{L})/iu, (m, a, o) => `${a}xxsmeBivdde xxsme${NBL_ACC[low(o)]} to `).lrp(/^(\s*)do whatever you (?:want|like)(?!\p{L})/iu, "$1xxsmeDaga xxsmemaid xxsmebeare xxsmedon xxsmeháliidat").lrp(/^(\s*)do (?=whatever(?!\p{L}))/iu, "$1xxsmeDaga ").lrp(/^(\s*)(problem|mystery|case) solved(?!\p{L})/iu, "$1The $2 is solved")
    .lrp(/^(\s*)(did|does|do) (you|he|she|we|they) (?:turn|switch) off (?=(?:the |your |my )?(?:lights?|tv|television|radio|computer|engine|lamp)(?!\p{L}))/iu, (m, a, v, p) => { const f = nblV("jáddadit", K(p), /did/i.ltx(v)); return f ? `${a}xxsme${f[0].toUpperCase()}${f.slice(1)}${/go$/.ltx(f) ? "" : "go"} xxsme${["mun", "don", "son", "mii", "dii", "sii"][K(p)]} ` : m; }).lrp(/(?<!\p{L})whatever you like(?!\p{L})/giu, "whatever you want")
    .lrp(/^(\s*)(did|do|will|when did|when will) (you|he|she|we|they) get married(?! to)/iu, (m, a, v, p) => { const wh = /^when /i.ltx(v), w = /will/i.ltx(v), f = nblV(w ? "áigut" : "náitalit", K(p), /did/i.ltx(v)), S = ["mun", "don", "son", "mii", "dii", "sii"][K(p)]; return f ? `${a}${wh ? `xxsmeGoas xxsme${S} xxsme${f}` : `xxsme${f[0].toUpperCase()}${f.slice(1)}go xxsme${S}`}${w ? " xxsmenáitalit" : ""}` : m; })
    .lrp(new RegExp(`(?<!\\p{L})(want|wants|wanted|would like|hope|hopes) to be (?=an? (?:${NBL_JOB})${END})`, "giu"), "$1 to become ")
    .lrp(/^(\s*(?:is|are) there )(any |some )?((?:\p{L}+ ){1,2})left(?=\s*\?)/iu, "$1$3xxsmebáhcán").lrp(/(?<!\p{L})been to (?=(?:the )?\p{Lu})/gu, "been in ");
  const jobs = new RegExp(`(?<!\\p{L})((?:bli|blir|ble|blitt|become|becomes|became)) (?:en |ei |an? )?(${NBL_JOB})(?!\\p{L}| \\p{Ll}+er(?!\\p{L}))`, "giu");
  // New York, USA, Puola: paikka taipuu kuten muutkin paikat
  const pl = Object.keys(NBL_PLACE).sort((a, b) => b.length - a.length).join("|"), P = (w, i) => X(NBL_PLACE[low(w)][i]);
  text = text.lrp(new RegExp(`(?<!\\p{L})reis(er|te|e|t) til (?=(?:${pl})(?!\\p{L}))`, "giu"), (m, e) => `${{ er: "drar", te: "dro", e: "dra", t: "dratt" }[low(e)]} til `);
  text = text.lrp(new RegExp(`(?<!\\p{L})(from|fra) (${pl})(?!\\p{L}|['’]| (?:times|state|city)(?!\\p{L}))`, "giu"), (m, v, w) => `${X("eret")} ${P(w, 0)}`)
    .lrp(new RegExp(`(?<!\\p{L})(to|into|for|til) (${pl})(?!\\p{L}|['’]| (?:times|state)(?!\\p{L}))`, "giu"), (m, v, w) => P(w, 1))
    .lrp(new RegExp(`(?<!\\p{L})(in|i) (${pl})(?!\\p{L}|['’]| (?:times|state)(?!\\p{L}))`, "giu"), (m, v, w) => (/^\p{Lu}|^the \p{Lu}/u.ltx(w) ? (/^\p{Lu}/u.ltx(v) ? P(w, 0) : P(w, 0)) : m)).lrp(/(?<!\p{L})New York(?= (?:is|was|has|er|var|har)(?!\p{L}))/gu, X("New York")).lrp(/^(\s*)Canada(?= (?:is|was|has|er|var|har)(?!\p{L}))/u, "$1xxsmeKanada");
  // Puhun kiinaa = kiinnágiela
  text = text.lrp(new RegExp(`(?<!\\p{L})(speak|speaks|spoke|speaking|learn|learns|learning|learned|study|studies|studied|studying|teach|teaches|taught|understand|understands|understood|read|write|know|snakker|snakke|snakket|lærer|lære|lært|lærte|studerer|studere|studerte|forstår|forsto|forstå|kan|underviser i)((?: (?:jeg|du|han|hun|vi|dere|de|ikke|some|a little|a bit of|litt|både|both|good|godt|better|also|også))*) (${Object.keys(NBL_TONGUE).join("|")})(?!\\p{L}| (?:mat|food|history|historie|kultur|culture|people|folk|literature|litteratur|language|music|art|\\p{Ll}*(?:bok|musikk))(?!\\p{L}))`, "giu"), (m, v, a, l) => `${v}${a} xxsme${NBL_TONGUE[low(l)]}giela`);
  // kutsua Bobiksi = gohčodit su Bobin (gohčodit su 58)
  text = text.lrp(new RegExp(`(?<!\\p{L})(${SUBJ}|\\p{Lu}\\p{Ll}+) (call|calls|called|kaller|kalte) (me|you|him|her|us|them|meg|deg|ham|henne|oss|dem|dere) (?:for )?(\\p{Lu}\\p{Ll}+)${END}`, "gu"), (m, p, v, o, n) => { const f = nblV("gohčodit", K(p), /ed$|te$/i.ltx(v)); return f ? `${/^(?:people|folk|everybody|everyone|alle)$/i.ltx(p) ? cap(p, "xxsmesii").replace("Xxsmesii", "xxsmeSii") : p} xxsme${f} xxsme${NBL_ACC[low(o)]} xxsme${lauseNameId(n) && lauseNameForm(n, "Ess") || (/[aeiouyáæøåäö]$/i.ltx(n) ? `${n}n` : `${n}in`)}` : m; })
    .lrp(/^(\s*)(?:please )?(?:just )?(call|kall) (me|meg|him|ham|her|henne) (\p{Lu}\p{Ll}+)(?=\s*[.!]*\s*$)/iu, (m, a, v, o, n) => (/^\p{Lu}/u.ltx(n) ? `${a}xxsmeGohčot xxsme${NBL_ACC[low(o)]} xxsme${/[aeiouyáæøåäö]$/i.ltx(n) ? `${n}n` : `${n}in`}` : m));
  // pyytää tekemään = bivdit su veahkehit (jearrat on kysyä)
  text = text.lrp(new RegExp(`(?<!\\p{L})(${SUBJ}|\\p{Lu}\\p{Ll}+) (ask|asks|asked|ba|ber) (me|you|him|her|us|them|meg|deg|ham|henne|oss|dem|dere) (?:to|om å) (?!be(?!\\p{L}))(?=\\p{L})`, "giu"), (m, p, v, o) => { const f = !eng && !/^(?:not|and|who|but|og|som)$/i.ltx(p) && nblV("bivdit", K(p), /ed$|^ba$/i.ltx(v)); return f ? `${p} xxsme${f} xxsme${NBL_ACC[low(o)]} å ` : m; });
  // mennä naimisiin = náitalit
  text = text.lrp(new RegExp(`(?<!\\p{L})(${SUBJ}|\\p{Lu}\\p{Ll}+)(?: (?:just|finally|recently))? (got|get|gets|(?:are|is|am) getting) married(?! to)`, "giu"), (m, p, v) => { const f = !/^(?:to|not|never)$/i.ltx(p) && nblV("náitalit", K(p), /^got/i.ltx(v)); return f ? `${p} xxsme${f}` : m; })
    .lrp(/(?<!\p{L})(to|will|should|can|must|not|never|and) get married(?! to)/giu, (m, v) => `${v} ${/^to$/i.ltx(v) ? "" : ""}xxsmenáitalit`).lrp(/(?<!\p{L})(?:gifte (?:seg|oss|meg|deg|dere))(?! med)(?!\p{L})/giu, X("náitalit"));
  text = text.lrp(jobs, (m, v, w) => { const f = nblEss(w); return f ? `${v} ${X(f)}` : m; });
  // lámppu, TV: sammuta = jáddat, päälle = bija ala
  text = text.lrp(/(?<!\p{L})(slå|skru|slår|skrur|slo|skrudde|turn|turns|turned|switch|switched)( (?:jeg|du|han|hun|vi|de|dere|you))? (av|off) ((?:the |my )?(?:tv|tv-en|tven|fjernsynet|television|radio|radioen|telly|pc-en|computer|datamaskinen|mobilen|phone|lyset|lysene|lampa|lampen|lights?|lamp|motoren|engine))(?![\p{L}-])/giu, (m, v, s, x, o) => { const t = { __proto__: null, tv: "TV", "tv-en": "TV", tven: "TV", fjernsynet: "televišuvnna", television: "televišuvnna", telly: "televišuvnna", radio: "rádio", radioen: "rádio", "pc-en": "dihtora", computer: "dihtora", datamaskinen: "dihtora", mobilen: "mobiilla", phone: "telefovnna", lyset: "čuovgga", lysene: "čuovggaid", lampa: "lámppu", lampen: "lámppu", light: "čuovgga", lights: "čuovggaid", lamp: "lámppu", motoren: "mohtora", engine: "mohtora" }[low(o).lrp(/^(?:the|my) /, "")]; return `${/^(?:slå|skru|turn|switch)$/i.ltx(v) ? cap(v, "slukk") : /^(?:slo|skrudde|turned|switched)$/i.ltx(v) ? "slukket" : "slukker"}${s || ""} xxsme${t}`.lrp(/^slukk(et|er)?/i, (w) => (eng ? "xxn" + w : w)); })
    .lrp(/^(\s*)(?:please )?(?:slå|skru|sett|turn|switch|put) (?:på|on) (?:the |my )?(tv|tv-en|tven|fjernsynet|television|radio|radioen)(?![\p{L}-])/iu, (m, a, o) => `${a}xxsmeBija xxsme${/^tv/i.ltx(o) ? "TV" : /^radio/i.ltx(o) ? "rádio" : "televišuvnna"} xxsmeala`)
    .lrp(/(?<!\p{L})(slo|slår|skrur|skrudde) på (?=(?:lyse(?:t|ne)|lys|lampa|lampen|lampene)(?!\p{L}))/giu, (m, v) => (/^(?:slo|skrudde)$/i.ltx(v) ? "tente " : "tenner "));
  // korjautin autoni = divuhin biilla
  text = text.lrp(/(?<!\p{L})(i|you|he|she|we|they|jeg|du|han|hun|vi|de|dere|\p{Lu}\p{Ll}+) (?:(had|have|has) (?:my|your|his|her|our|their|the) (car|bike|bicycle|phone|computer|watch|clock|house|roof) (?:repaired|fixed|mended)|(fikk|får) (bilen|sykkelen|telefonen|mobilen|datamaskinen|klokka|taket|huset)(?: min| din| sin| vår)? (?:reparert|fikset))(?!\p{L})/giu, (m, p, v, o, v2, o2) => { const f = nblV("divuhit", K(p), /^(?:had|fikk)$/i.ltx(v || v2)); return f && !/^(?:not|to)$/i.ltx(p) ? `${p} xxsme${f} xxsme${{ __proto__: null, car: "biilla", bilen: "biilla", bike: "sihkkela", bicycle: "sihkkela", sykkelen: "sihkkela", phone: "telefovnna", telefonen: "telefovnna", mobilen: "mobiilla", computer: "dihtora", datamaskinen: "dihtora", watch: "diimmu", clock: "diimmu", klokka: "diimmu", house: "viesu", huset: "viesu", roof: "dáhki", taket: "dáhki" }[low(o || o2)]}` : m; });
  // Voi, onko sinulla: yhden sanan kysymys Maitoa? Sokeria?
  text = text.lrp(/^(\s*)(melk|milk|sukker|sugar|brød|bread|vann|water|ost|cheese|øl|beer)(?=\s*\?\s*$)/iu, (m, a, w) => `${a}xxsme${{ melk: "Mielki", milk: "Mielki", sukker: "Sohkar", sugar: "Sohkar", "brød": "Láibi", bread: "Láibi", vann: "Čáhci", water: "Čáhci", ost: "Vuostá", cheese: "Vuostá", "øl": "Vuola", beer: "Vuola" }[low(w)]}`);
  text = text.lrp(/^(\s*)(?:ha en (?:fin|god) helg|have a (?:nice|good|great) weekend)(?=\s*[.!]*\s*$)/iu, "$1xxsmeBuori xxsmevahkkoloahpa").lrp(/^(\s*)(?:ha en (?:fin|god) dag|have a (?:nice|good|great) day)(?=\s*[.!]*\s*$)/iu, "$1xxsmeBuorre xxsmebeaivi xxsmedutnje");
  if (eng) return text
    .lrp(/(?<!\p{L})(did|do|will|can|could|should|please|to|not|['’]ll) (you |i |we |he |she |they )?ring (?=(?:me|you|him|her|us|them|my|your|\p{Lu}\p{Ll}+)(?!\p{L}))/gu, "$1 $2call ").lrp(/(?<!\p{L})undefinedcall/g, "call")
    .lrp(/(?<!\p{L})right now(?!\p{L})/giu, (m) => cap(m, "now"))
    .lrp(/(?<!\p{L})(live|lives|lived) to be (?:a|one) hundred(?!\p{L})/giu, "$1 a hundred years")
    .lrp(/(?<!\p{L})the only ones (who|that)(?!\p{L})/giu, "the only people $1")
    .lrp(/^(\s*)get out of bed(?!\p{L})/iu, "$1xxsmeLihka xxsmeseaŋggas").lrp(new RegExp(`(?<!\\p{L})(i|you|he|she|we|they|\\p{Lu}\\p{Ll}+) (got|get|gets) out of bed(?!\\p{L})`, "giu"), (m, p, v) => { const f = nblV("lihkkat", K(p), /^got$/i.ltx(v)); return f && !/^(?:to|not)$/i.ltx(p) ? `${p} xxsme${f} xxsmeseaŋggas` : m; })
    .lrp(/(?<!\p{L})on (the|my|your|his|her) desk(?!\p{L})/giu, "on $1 table")
    .lrp(/(?<!\p{L})(?:absolutely|quite|totally|completely) right(?!\p{L})/giu, "xxsmeáibbas right")
    .lrp(/(?<!\p{L})(my|your|his|her|a|the|this|that|new|gold|old|expensive|our|their) (watch(?:es)?)(?!\p{L}| (?:dog|the|me|him|her|out|tv|a|it|over|and)(?!\p{L}))/giu, (m, a, w) => `${a} ${/es$/i.ltx(w) ? "clocks" : "clock"}`)
    .lrp(/(?<!\p{L})(enter|enters|entered)(?=\s*(?:[.,!?]|$)| (?:now|here|without|quietly|first|and)(?!\p{L}))/giu, (m, v) => ({ __proto__: null, enter: "come xxsmesisa", enters: "comes xxsmesisa", entered: "came xxsmesisa" })[low(v)])
    .lrp(/(?<!\p{L})fluent (?=\p{Lu})/giu, "xxsmenjuovžilis ")
    .lrp(/(?<!\p{L})(how many) times(?!\p{L})/giu, (m) => `xxsme${cap(m, "galle")} xxsmegeardde`).lrp(/(?<!\p{L})(?:several|many) times(?!\p{L})/giu, (m) => `xxsme${cap(m, "máŋgii")}`)
    .lrp(/(?<!\p{L})whatever(?= (?:you|he|she|we|they|i)(?!\p{L}))/giu, (m) => `xxsme${cap(m, "maid")} xxsmebeare`).lrp(/(?<!\p{L})wherever(?= (?:you|he|she|we|they|i) (go|goes|went|travel|move)?)/giu, (m, g) => `xxsme${cap(m, g ? "gosa" : "gos")} xxsmebeare`)
    .lrp(/(?<!\p{L})(not|don['’]t|doesn['’]t|didn['’]t) care for(?!\p{L})/giu, "$1 care about")
    .lrp(/^(\s*)(what|who) woke (you|him|her|them|me|us) up(?!\p{L})/iu, (m, a, w, o) => `${a}xxsme${/^what$/i.ltx(w) ? "Mii" : "Gii"} xxsmebovttii xxsme${NBL_ACC[low(o)]}`)
    .lrp(/^(\s*)how come(?!\p{L})/iu, "$1xxsmeManne")
    .lrp(/(?<!\p{L})(i am|i['’]m|you are|you['’]re|he is|he['’]s|she is|she['’]s|we are|we['’]re|they are|they['’]re|i was|he was|she was|we were|they were) (?:always )?in (?:a|such a) (?:big )?hurry(?!\p{L})/giu, (m, p) => `xxsme${cap(p, ["mus", "dus", "sus", "mis", "dis", "sis"][K(p.split(/[ '’]/)[0])])} xxsme${/w(?:as|ere)$/i.ltx(p) ? "lei" : "lea"} xxsmehoahppu`)
    .lrp(/^(\s*)(?:are|is|am) (you|he|she|they|we|i) in (?:a|such a) (?:big )?hurry(?!\p{L})/iu, (m, a, p) => `${a}xxsmeLeago xxsme${NBL_LOC[K(p)]} xxsmehoahppu`)
    .lrp(/(?<!\p{L})(have|has|had) ((?:my|your|his|her|our|their|the) (?:car|bike|phone|computer|watch|shoes|roof|house|bicycle|clock)) (?:repaired|fixed|mended)(?!\p{L})/giu, (m, v, o) => `${/^had$/i.ltx(v) ? "repaired" : /^has$/i.ltx(v) ? "repairs" : "repair"} ${o}`)
    .lrp(new RegExp(`(?<!\\p{L})(i|you|he|she|we|they|\\p{Lu}\\p{Ll}+) (had|have|has) (?:(?:my|your|his|her|our|their) )hair cut(?!\\p{L})`, "giu"), (m, p, v) => { const f = nblV("čuohpahit", K(p), /^had$/i.ltx(v)); return f ? `${p} xxsme${f} xxsmevuovttaid` : m; }).lrp(/(?<!\p{L})(to|need to|must|should) (?:have|get) (?:my|your|his|her|a) hair ?cut(?!\p{L})/giu, "$1 xxsmečuohpahit xxsmevuovttaid")
    .lrp(/(?<!\p{L})(looks?|looked) (?:just |a lot |exactly )?like (?=(?:my|your|his|her|their|our) (?:mother|father|sister|brother|mom|mum|dad|grandmother|grandfather|parents|son|daughter)(?!\p{L}))/giu, (m, v, o, all) => { const p = /(\p{L}+) $/u.lex(all.slice(0, o))?.[1] || ""; return `xxsme${nblV("sulastahttit", /^(?:not|do|does|did)$/i.ltx(p) ? 2 : K(p), /^looked$/i.ltx(v)) || "sulastahttá"} `; })
    .lrp(/(?<!\p{L})exciting(?!\p{L})/giu, "xxnspennende")
    .lrp(/(?<!\p{L})(have|has) (you|he|she|we|they|i) got (?=(?:an?|the|any|some|my|your|two|three|enough|time)(?!\p{L}))/giu, (m, v, p) => `${/^has$/i.ltx(v) ? cap(v, "does") : cap(v, "do")} ${p} have `);
  return text.lrp(/(?<!\p{L})sorte(?= \p{Ll})/giu, "svarte").lrp(/^(\s*)kom deg (?:ut av senga|opp av senga|ut av sengen)(?!\p{L})/iu, "$1xxsmeLihka xxsmeseaŋggas")
    .lrp(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (tror|trodde|vet|visste|håper|håpet) (?=(?:jeg|du|han|hun|vi|dere|de) (?!og(?!\p{L}))\p{L}+)/giu, "$1 $2 at ").lrp(/(?<!\p{L})(jeg|Jeg|du|Du|han|Han|hun|Hun|vi|Vi|de|De) (tror|trodde|håper|håpet) (?=\p{Lu}\p{Ll}+ (?:er|var|har|hadde|vil|kan|skal|må|kommer|liker)(?!\p{L}))/gu, "$1 $2 at ").lrp(/(?<!\p{L})(?:K|k)ampen mot (?=\p{Lu})/gu, (m) => `${m[0] === "K" ? "S" : "s"}pillet mot `)
    .lrp(/(?<!\p{L})hvor enn (?=(?:jeg|du|han|hun|vi|dere|de) (går|drar|reiser)?)/giu, (m, g) => `xxsme${cap(m, g ? "gosa" : "gos")} xxsmebeare `).lrp(/^(\s*)(\p{Lu}\p{Ll}+) sine (sko|klær|barn|bøker|venner|hunder|foreldre)(?= (?:er|var|har|ble|ligger|står)(?!\p{L}))/u, (m, a, n, w) => `${a}${{ sko: "Skoene", "klær": "Klærne", barn: "Barna", "bøker": "Bøkene", venner: "Vennene", hunder: "Hundene", foreldre: "Foreldrene" }[w]} til ${n}`).lrp(/^(\s*den) svarte (min|din|hans|hennes)(?=\s*(?:[.,!?]|$))/iu, "$1 xxsmečáhppat $2")
    .lrp(/^(\s*)(\p{Lu}\p{Ll}+) (?:sin|sine|sitt|si) (?=\p{Ll}+ (?:er|var|har|ble|ligger|står)(?!\p{L}))/u, (m, a, n) => (NBL_P[low(n)] === undefined && !/^(?:Hva|Hvem|Hvor|Når|Det|Den)$/.ltx(n) ? `${a}${n}s ` : m))
    .lrp(/(?<!\p{L})(den|det|de) svarte(?= (\p{Ll}.*))/giu, (m, a, x) => (nblSvarteNp(a, x) ? `${a} xxsmečáhppes` : m)).lrp(/(?<!\p{L})(min|mi|mine|din|di|dine|en|et|ei|to|tre|mange|noen|store?|små|lille|gamle?|nye?|hans|hennes|med|i|har|hadde|bruker|kjøpte|røde og|hvite og) svarte(?= \p{Ll})/giu, "$1 xxsmečáhppes").lrp(/(?<!\p{L})(den|det|de(?= svarte (?:er|var))) svarte(?=\s*(?:[.,!?]|$)| (?:er|var)(?!\p{L}))/giu, "$1 xxsmečáhppat")
    .lrp(/(?<!\p{L})(?:kledd|kledde seg|går|gikk) i s(?:v)?ort(?!\p{L})/giu, (m) => m.lrp(/i s\p{L}+$/iu, "i xxsmečáhppes xxsmebiktasiid")).lrp(/(?<!\p{L})(er|var|en|et|ei|helt) sort(?!\p{L}| (?:av|for))/giu, "$1 svart")
    .lrp(/(?<!\p{L})(har|hadde|liker|likte|i|lærer|hater|elsker|hatet|studerer|undervise i|leser) matte(?!\p{L})(?=\s*(?:[.,!?]|$)| (?:i dag|i morgen|og|på|er|best|nå|hver|ikke)(?!\p{L}))/giu, "$1 matematikk").lrp(/^(\s*)matte(?= er(?!\p{L}))/iu, "$1Matematikk")
    .lrp(/(?<!\p{L})(betal(?:e|er|t|te)|øke|økte|høyere|lavere|dyr|dyre) (?:hele )?leia(?!\p{L})/giu, (m) => m.lrp(/leia$/i, "xxsmeláiggu")).lrp(/^(\s*)leia(?= (?:er|var|ble|har))/iu, "$1xxsmeLáigu")
    .lrp(/(?<=(?<!\p{L})(?:fikk|kjøpte|kjøper|plukket|plukker|liker|likte|elsker|røde|hvite|gule|mange|noen|med|av|to|tre|fem|tolv|og|henne|meg|ga|gir|selger|ha) )roser(?!\p{L})/giu, (m, o, all) => (/(?:to|tre|fem|tolv) $/iu.ltx(all.slice(0, o)) ? "xxsmeruvssu" : /(?:liker|likte) (?:røde |hvite )?$/iu.ltx(all.slice(0, o)) ? "xxsmeruvssuide" : "xxsmeruvssuid")).lrp(/^(\s*)rosen(?:e)?(?= (?:er|var|blomstrer|lukter|dufter|visner))/iu, (m, a) => (/ene$/i.ltx(m) ? `${a}xxsmeRuvssut` : `${a}xxsmeRuvsu`))
    .lrp(/, far(?=\s*[!.?,]|$)/giu, ", xxsmeáhčči").lrp(/^(\s*)(hei|takk|god morgen|god natt) far(?=\s*[!.?,]|$)/iu, "$1$2, xxsmeáhčči")
    .lrp(/(?<!\p{L})(er|var|et hus|hus|bygd|ei ski|skål|båt) av tre(?!\p{L})(?! \p{L})/giu, "$1 xxsmemuoras")
    .lrp(/^(\s*)kampen(?= (?:er|var|begynner|begynte|starter|startet|slutter|sluttet|endte|ble|blir)(?!\p{L}| (?:mot|for|om)))/iu, "$1Spillet").lrp(/(?<!\p{L})(så på|ser på|se på|se|så|spille|spilte|etter|før|under) kampen(?!\p{L}| (?:mot|for|om))/giu, "$1 spillet")
    .lrp(/(?<!\p{L})landsby(en|er|ene)?(?!\p{L})/giu, (m, e) => `bygd${{ __proto__: null, en: "a", er: "er", ene: "ene" }[low(e)] || ""}`)
    .lrp(/(?<=(?<!\p{L})hund\p{L}*(?: \p{L}+){1,4} )(et )?bein(et|ene|a)?(?=\s*(?:[.,!?]|$))/giu, (m, e, d) => (/^(?:ene|a)$/i.ltx(d || "") || !e && !d ? "xxsmedávttiid" : "xxsmedávtti"))
    .lrp(/(?<!\p{L})(ta|tar|tok|tatt) (?:meg |deg |seg |oss )?(?:et |ett )(?:varmt |kaldt )?bad(?!\p{L})/giu, (m, v, o, all) => { const p = /(\p{L}+) $/u.lex(all.slice(0, o))?.[1] || "", f = /^(?:tar|tok)$/i.ltx(v) ? nblV("lávggodit", K(p), /^tok$/i.ltx(v)) : /^ta$/i.ltx(v) ? "lávggodit" : ""; return f ? `xxsme${f}` : m; })
    .lrp(/(?<!\p{L})(jeg|du|han|hun|vi|de|dere) bryr (?:meg|deg|seg|oss|dere) ikke om (hva|hvem|hvor)(?!\p{L})/giu, (m, p, q) => `${p} xxsme${["in", "it", "ii", "eat", "ehpet", "eai"][K(p)]} xxsmeberoš ${q}`)
    .lrp(new RegExp(`(?<!\\p{L})(jeg|du|han|hun|vi|de|dere|\\p{Lu}\\p{Ll}+) (ligner|lignet|likner|liknet) (?:mye |veldig )?på (?=\\p{L})`, "giu"), (m, p, v) => (/^(?:hvem|hva|som|og|ikke)$/i.ltx(p) ? m : `${p} xxsme${nblV("sulastahttit", K(p), /et$/i.ltx(v)) || "sulastahttá"} `))
    .lrp(/(?<!\p{L})sine (sko|barn|klær|ski|votter|hansker|bøker|venner|foreldre)(?!\p{L})/giu, (m, w) => `${{ sko: "skoene", barn: "barna", "klær": "klærne", ski: "skiene", votter: "vottene", hansker: "hanskene", "bøker": "bøkene", venner: "vennene", foreldre: "foreldrene" }[low(w)]} sine`)
    .lrp(/(?<!\p{L})(fikk|få|får) (bilen|sykkelen|telefonen|mobilen|datamaskinen|klokka|taket|skoene)( min| din| sin| vår)? (?:reparert|fikset)(?!\p{L})/giu, (m, v, o, q) => `${{ __proto__: null, fikk: "reparerte", "få": "reparere", "får": "reparerer" }[low(v)]} ${o}${q || ""}`)
    .lrp(/(?<!\p{L})((?:problemet|gåten|gåta|saken|mysteriet|oppgaven)) er løst(?!\p{L})/giu, "$1 er xxsmečovdojuvvon");
}
// Ammatti essiivissä: šaddat oahpaheaddjin, doavttirin
function nblEss(w) {
  const l = { __proto__: null, lege: "doavttirin", doktor: "doavttirin", doctor: "doavttirin", "lærer": "oahpaheaddjin", teacher: "oahpaheaddjin", sykepleier: "buohccedivššárin", nurse: "buohccedivššárin", politimann: "politiijan", policeman: "politiijan", "police officer": "politiijan", forfatter: "girječállin", writer: "girječállin", author: "girječállin", kunstner: "dáiddárin", artist: "dáiddárin", musiker: "musihkkárin", musician: "musihkkárin", sanger: "lávlun", singer: "lávlun", "ingeniør": "inšenevran", engineer: "inšenevran", advokat: "advokáhtan", lawyer: "advokáhtan", journalist: "journalistan", president: "presideantan", prest: "báhppan", priest: "báhppan", leder: "jođiheaddjin", leader: "jođiheaddjin", tolk: "dulkan", interpreter: "dulkan", skuespiller: "neavttárin", actor: "neavttárin" };
  return l[String(w || "").toLowerCase()] || "";
}
function nblBoth(text) {
  const END = "(?=\\s*(?:[.,!?]|$)| (?:og|and|men|but|i går|yesterday|i dag|today|igjen|again)(?!\\p{L}))", rx = (a, f = "giu") => new RegExp(a.lrp(/@END/g, END), f), low = (x) => String(x || "").toLowerCase();
  const isNm = (w) => /^\p{Lu}/u.ltx(w || "") && !!lauseNameId(w);
  text = text
    // maalata valkoiseksi = málet vielgadin (essiivi: muutoksen tulos)
    .lrp(rx(`(?<!\\p{L})(mal(?:er|te|t|e)|farg(?:er|et|e)|paint(?:s|ed|ing)?|dye(?:s|d|ing)?) ((?:\\p{L}+ ){1,3}?)(${Object.keys(NBL_HUE).join("|")})@END`), (m, v, o, h) => (/(?<!\p{L})(?:med|with|in|i|en|et|a|an) $/iu.ltx(o) ? m : `${v} ${o}xxsme${NBL_HUE[low(h)]}`))
    // asua maalla = boaittobealde, muuttaa maalle = boaittobeallái
    .lrp(rx("(?<!\\p{L})(bor|bodde|bo|bodd|vokste|vokser|vokst|live|lives|lived|living|grew|grow|grown)((?: (?:jeg|du|han|hun|vi|dere|de|opp|up|ikke|fortsatt|still|alltid|always))*) (?:på landet|(?:ute )?på bygda|(?:out )?in the country(?:side)?)@END"), "$1$2 xxsmeboaittobealde")
    .lrp(rx("(?<!\\p{L})(flytt(?:er|et|e|a)|mov(?:e|es|ed|ing))((?: (?:jeg|du|han|hun|vi|dere|de|ikke|out|ut))*) (?:på landet|til landet|ut på landet|to the country(?:side)?)@END"), "$1$2 xxsmeboaittobeallái")
    // unohtaa, jättää jonnekin = illatiivi
    .lrp(rx(`(?<!\\p{L})(glem(?:mer|te|t|me)|(?:la|lagt|legger|legge) igjen|forgot|forget|forgets|forgotten|left|leave|leaves|abandon) ((?:(?!(?:og|and|men|but|to|å|for|in|on|at|i|på|from|fra)(?!\\p{L}))\\p{L}+ ){1,3}?)(?:på|i|on|in|at) (?:the |my |our )?(${Object.keys(NBL_LEFT).join("|")})(?!\\p{L}| (?:min|din|vår|sin|stop|station))`), (m, v, o, w) => (/(?<!\p{L})(?:house|home|town|city|party|job|work|huset|byen|him|her|me|us|them|you|barnet|barna|children) $/iu.ltx(o) && /^le/i.ltx(v) ? m : `${{ __proto__: null, left: "xxnetterlot", leave: "xxnetterlater", leaves: "xxnetterlater" }[low(v)] || v} ${o}xxsme${NBL_LEFT[low(w)]}`))
    .lrp(/(?<!\p{L})(la|legger|legge) igjen(?= \p{L})/giu, (m, v) => (/^la$/i.ltx(v) ? "etterlot" : /r$/i.ltx(v) ? "etterlater" : "etterlate")).lrp(/(?<!\p{L})lagt igjen(?= \p{L})/giu, "etterlatt")
    // haluan sokeria kahviin = gáffii
    .lrp(rx(`(?<!\\p{L})(vil(?: (?:du|dere|han|hun|jeg|vi|de))? ha|(?:tar|bruker|trenger) (?:du|dere|jeg|vi|han|hun)|tar|bruker|want|wants|wanted|take|takes|need|needs|have|use) ((?:(?:litt|mer|mye|some|any|more|a little|a bit of) )?(?:sukker|melk|fløte|honning|salt|pepper|sitron|smør|sugar|milk|cream|honey|lemon|butter)) (?:i|in) (?:my |your |his |her |the |our )?(${Object.keys(NBL_FOODILL).join("|")})(?: (?:min|din|sin))?(?!\\p{L})`), (m, v, o, w) => `${v} ${o} xxsme${NBL_FOODILL[low(w)]}`)
    // Kumpi on parempi = Goabbá; Mikä näistä = Guhte; Minkä haluat = Guđe
    .lrp(/^(\s*)(?:hvilke[nt]|which(?: one)?)(?= (?:er|var|is|was) (?:den |det |the )?(?:bedre|større|mindre|eldre|yngre|billigere|dyrere|raskere|lengre|kortere|\p{L}+ere|better|\p{L}+er|worse)(?:\s*[.,!?]|\s*$))/iu, "$1xxsmeGoabbá")
    .lrp(/^(\s*)(?:hvilke[nt]|which(?: one)?)(?= (?:er|var|is|was)(?!\p{L}))/iu, "$1xxsmeGuhte")
    .lrp(/^(\s*)(?:hvilke[nt]|which(?: one)?) (?:av|of) (oss|dere|dem|disse|us|you|them|these|those)(?= (?:er|var|is|was)(?!\p{L}))/iu, (m, a, x) => `${a}xxsmeGuhte xxsme${{ __proto__: null, oss: "mis", us: "mis", dere: "dis", you: "dis", dem: "sis", them: "sis" }[low(x)] || "dáin"}`)
    .lrp(/^(\s*)(?:hvilke[nt]|which(?: one)?)(?= (?:vil|skal|liker|likte|tok|tar|valgte|velger|foretrekker|kjøpte|would|should|will) (?:du|dere|han|hun|vi|jeg|de|you|he|she|we|they|i)(?!\p{L}))/iu, (m, a) => (/(?<!\p{L})lik(?:er|te|e)(?!\p{L})|(?<!\p{L})like(?!\p{L})/iu.ltx(text) ? `${a}xxsmeGuđii` : `${a}xxsmeGuđe`))
    .lrp(/^(\s*)which(?: one)? do (?=(?:you|we|they|i) (?:want|need|prefer|choose|take|buy|mean)(?!\p{L}))/iu, "$1xxsmeGuđe ").lrp(/^(\s*)which(?: one)? do (?=(?:you|we|they|i) like(?!\p{L}))/iu, "$1xxsmeGuđii ")
    // Tule käymään = Boađe fitnat; Tule syömään = Boađe borrat
    .lrp(/(^\s*|, )(?:kom på besøk|kom og besøk (?:meg|oss)|come (?:and|to|for a) visit|come (?:and|to) (?:visit|see) (?:me|us)|come over(?: for a visit)?)(?=\s*(?:[.,!?]|$)| (?:i|til|på|snart|when|if|hvis|når|tomorrow|tonight|again|soon|this|next|on|en)(?!\p{L}))/giu, (m, a) => `${a}xxsme${a.trim() ? "b" : "B"}oađe xxsmefitnat`)
    .lrp(/(^\s*|, )(?:kom og|come and|come) (spis|eat|drikk|drink|dans|dance|lek|play|sitt|sit|hjelp|help)(?!\p{L})/giu, (m, a, v) => `${a}xxsme${a.trim() ? "b" : "B"}oađe xxsme${{ __proto__: null, spis: "borrat", eat: "borrat", drikk: "juhkat", drink: "juhkat", dans: "dánsut", dance: "dánsut", lek: "stoahkat", play: "stoahkat", sitt: "čohkkát", sit: "čohkkát", hjelp: "veahkehit", help: "veahkehit" }[low(v)]}`)
    .lrp(/^(\s*)(?:bli|bli med|come along|come with (?:me|us))(?: med)?(?=\s*[.!]*\s*$)/iu, (m, a) => (/bli$/i.ltx(m.trim().lrp(/[.!\s]+$/, "")) ? m : `${a}xxsmeBoađe xxsmemielde`))
    .lrp(/^(\s*)bli med (?=(?:oss|meg)(?!\p{L}))/iu, "$1xxsmeBoađe med ")
    // leikata paloiksi, viipaleiksi, kahteen osaan
    .lrp(/(?<!\p{L})i (skiver|biter|småbiter|stykker)(?=\s*(?:[.,!?]|$)| (?:og|med|før)(?!\p{L}))/giu, (m, w, off, all) => (/(?<!\p{L})(?:skjær|kutt|del|hakk|skar)\p{L}*(?!\p{L})/iu.ltx(all.slice(0, off)) ? `xxsme${/skiver/i.ltx(w) ? "vajahasaide" : "bihtáide"}` : m))
    .lrp(/(?<!\p{L})((?:skjær|skjærer|skar|kutt|kuttet|kutter|del|delte|cut|cuts|divide|divided) (?:\p{L}+ ){1,3}?)(?:i to|in half|in two|into two(?: (?:parts|pieces))?|i to deler)(?=\s*(?:[.,!?]|$))/giu, "$1xxsmeguovtti xxsmeoassái")
    // Hän kaatui ja häneltä murtui jalka = ja sus doddjui juolgi (sama kuin yksin: Sus doddjui juolgi)
    .lrp(rx("^(\\s*)(jeg|du|han|hun|vi|de|i|you|he|she|we|they|\\p{Lu}\\p{Ll}+)( [^.,;!?]+? )(og|and) (?:brakk|broke) (?:(?:my|your|his|her|the|an|a) )?(beinet|foten|armen|hånden|hånda|fingeren|leg|foot|arm|hand|finger)(?: (?:min|sin|sitt|mitt))?@END"), (m, a, p, mid, og, b) => { const k = NBL_P[low(p)], l = k !== undefined ? NBL_LOC[k] : isNm(p) ? "sus" : ""; return l && NBL_BONE[low(b)] ? `${a}${p}${mid}${og} xxsme${l} xxsmedoddjui xxsme${NBL_BONE[low(b)]}` : m; })
    // yhtä vanha kuin minä = seamma boaris go mun; ei niin vanha kuin = ii leat nu boaris go mun
    .lrp(/((?:(?<!\p{L})(?:not|ikke)|n['’]t)(?: \p{L}+)? )?(?<!\p{L})(like|så|as|so) (\p{Ll}+)((?: (?:today|now|here|i dag|nå|her))?) (som|as) (?=(\p{L}+))(\p{L}+(?=\s*(?:[.,!?]|$))|(?:that|this) one(?!\p{L}))?/giu, (m, neg, a, w, adv, b, nx, last, off, all) => {
      const en = /^(?:as|so)$/i.ltx(a);
      if (en !== /^as$/i.ltx(b) || /^s[åo]$/i.ltx(a) && !neg || /^(?:soon|well|long|far|possible|if|snart|lenge|langt|vel|mulig|far|though|ille|gjerne)$/i.ltx(w) || /^(?:possible|mulig|before|usual|vanlig|new|ny|nytt|always|alltid|ever|om|if|though)$/i.ltx(nx) || !neg && /^(?:a|an|en|et|ei)$/i.ltx(nx)) return m;
      // lause perässä (som jeg trodde, as she looks): kuin-sana enn / than osaa taivuttaa verbin
      const clause = !last && NBL_P[nx.toLowerCase()] !== undefined && !/^(?:his|her|hans|hennes)$/i.ltx(nx);
      const q = { __proto__: null, much: "olu", many: "olu", mye: "olu", mange: "olu" }[w.toLowerCase()];
      return `${neg || ""}${neg && !en && !q ? "så" : neg ? "xxsmenu" : "xxsmeseamma"} ${q ? `xxsme${q}` : /^cold$/i.ltx(w) ? "xxsmegalmmas" : w}${/today|dag/i.ltx(adv) ? " xxsmeodne" : adv} ${clause ? (en ? "than" : "enn") : "xxsmego"} ${last ? (/ one$/i.ltx(last) ? (/^that/i.ltx(last) ? "xxsmedat" : "xxsmedát") : NBL_THANP[last.toLowerCase()] ? `xxsme${NBL_THANP[last.toLowerCase()]}` : last) : ""}`; })
    // yhtä paljon rahaa kuin sinulla = seamma ollu ruhta go dus
    .lrp(/(?<!\p{L})(har|hadde|have|has|had) (?:like|as) (mye|mange|much|many) (\p{Ll}+) (?:som|as) (\p{L}+)(?=\s*(?:[.,!?]|$))/giu, (m, v, q, n, l) => { const k = NBL_P[{ __proto__: null, meg: "jeg", deg: "du", ham: "han", henne: "hun", oss: "vi", dem: "de", me: "i", him: "he", her: "she", us: "we", them: "they" }[l.toLowerCase()] || l.toLowerCase()], x = k !== undefined ? NBL_LOC[k] : /^\p{Lu}/u.ltx(l) && lauseNameId(l) && lauseNameForm(l, "Sg+Loc"); return x ? `${v} xxsmeseamma ${q} ${n} xxsmego xxsme${x}` : m; })
    .lrp(/(?<!\p{L})(?:like|as) (mye|mange|much|many) (\p{Ll}+) (?:som|as) (\p{L}+)(?=\s*(?:[.,!?]|$))/giu, (m, q, n, l) => `xxsmeseamma ${q} ${n} xxsmego ${NBL_THANP[l.toLowerCase()] ? `xxsme${NBL_THANP[l.toLowerCase()]}` : l}`)
    .lrp(/(?<!\p{L})flere (?!feil)(?=(?:\p{Ll}+ ){1,2}enn(?!\p{L}))/giu, (m) => (m[0] === "F" ? "Mer " : "mer "))
    // kuin + lause: verbi taipuu (enn jeg trodde = go mun jáhkken); sama sidesana kuin da
    .lrp(/(?<!\p{L})(enn|than) (?=(jeg|du|han|hun|vi|dere|de|det|i|you|he|she|it|we|they) (\p{L}+))/giu, (m, w, p, v, off, all) => (/^(?:og|and|or|eller|som|at|that|who|i|på|in|on|til|to|for)$/i.ltx(v) || /(?<!\p{L})(?:rather|other|heller|annet|andre) $/iu.ltx(all.slice(0, off)) ? m : `${w} xxengo `))
    .lrp(/(?<!\p{L})(enn|than) (?=(?:\p{Lu}\p{Ll}+|the \p{Ll}+) (?:gjør|gjorde|er|var|har|hadde|does|did|is|was|has|had|can|kan)(?!\p{L}))/gu, (m, w) => `${w} xxengo `)
    // joka toinen päivä = juohke nuppi beaivvi (tekstit 614)
    .lrp(/(?<!\p{L})(?:annenhver|annethvert|hver andre|hvert andre|every (?:other|second)) (dag|day|uke|week|måned|month|år|year)(?!\p{L})/giu, (m, w) => `xxsme${/^[AHE]/.ltx(m) ? "J" : "j"}uohke xxsmenuppi xxsme${{ __proto__: null, dag: "beaivvi", day: "beaivvi", uke: "vahku", week: "vahku", "måned": "mánu", month: "mánu", "år": "jagi", year: "jagi" }[w.toLowerCase()]}`)
    // kuka vain voi = gii beare sáhttá (tekstit 240)
    .lrp(/^(\s*)(?:anyone|anybody)(?= (?:kan|kunne|får|can|could|may|is allowed)(?!\p{L}))/iu, "$1xxsmeGii xxsmebeare")
    // Mitä mieltä olet = Maid don oaivvildat (tekstit 101)
    .lrp(/^(\s*)hva (synes|mener) (du|dere|han|hun|de)(?: om (?=\p{L}))?/iu, (m, a, v, p, off, all) => { const f = { __proto__: null, du: "don xxsmeoaivvildat", dere: "dii xxsmeoaivvildehpet", han: "son xxsmeoaivvilda", hun: "son xxsmeoaivvilda", de: "sii xxsmeoaivvildit" }[p.toLowerCase()]; return `${a}xxsmeMaid xxsme${f}${/ om $/i.ltx(m) ? " om " : ""}`; })
    .lrp(/^(\s*)what do (you|they) think(?= (?:about|of) |\s*\?)( of)?/iu, (m, a, p, o) => `${a}xxsmeMaid xxsme${/^you$/i.ltx(p) ? "don xxsmeoaivvildat" : "sii xxsmeoaivvildit"}${o ? " about" : ""}`)
    // valot päälle = cahkkehit čuovgga; kahvin keitto = vuoššat gáfe; tulessa = buollá
    .lrp(/(?<!\p{L})(slå|skru|sett|turn|switch|put) (?:på|on) (?=(?:the |a )?(?:lyse(?:t|ne)|lys|lampa|lampen|lampene|lights?|lamps?)(?!\p{L}))/giu, (m, v) => (/^(?:slå|skru|sett)$/i.ltx(v) ? `${v[0] === v[0].toUpperCase() ? "T" : "t"}enn ` : `${v[0] === v[0].toUpperCase() ? "L" : "l"}ight `))
    .lrp(/(?<!\p{L})(lager|laget|lage|lag) (?=(?:litt |mer )?(?:kaffe|te)(?!\p{L}))/giu, (m, v) => ({ __proto__: null, lager: "koker ", laget: "kokte ", lage: "koke ", lag: "kok " })[v.toLowerCase()].lrp(/^./u, (c) => (/^L/.ltx(v) ? c.toUpperCase() : c)))
    .lrp(/(?<!\p{L})(make|makes|making|made) (?=(?:some |more |us |me )?(?:coffee|tea)(?!\p{L}))/giu, (m, v) => ({ __proto__: null, make: "boil ", makes: "boils ", making: "boiling ", made: "boiled " })[v.toLowerCase()].lrp(/^./u, (c) => (/^M/.ltx(v) ? c.toUpperCase() : c)))
    .lrp(/(?<!\p{L})(?:står i (?:brann|full fyr)|er i brann)(?!\p{L})/giu, "brenner").lrp(/(?<!\p{L})(?:sto|stod) i brann(?!\p{L})/giu, "brant").lrp(/(?<!\p{L})(is|are|was|were) on fire(?!\p{L})/giu, (m, v) => ({ __proto__: null, is: "burns", are: "burn", was: "burned", were: "burned" })[v.toLowerCase()])
    .lrp(/(?<!\p{L})i orden(?!\p{L})/giu, "xxsmeortnegis")
    // rikki: laite lea billašuvvan, ikkuna lea cuovkkas
    .lrp(new RegExp(`(?<!\\p{L})(${NBL_DEVICE}(?:en|et|a|ene)?(?: (?:min|mi|mitt|din|di|ditt|hans|hennes|vår|vårt))?) (er|is|var|was) (ødelagt|broken|i stykker|i ustand|out of order)(?=\\s*(?:[.,!?]|$))`, "giu"), "$1 $2 xxsmebillašuvvan")
    .lrp(/(?<!\p{L})(er|is|var|was|are|were) (?:knust|broken|i stykker)(?=\s*(?:[.,!?]|$))/giu, (m, v, off, all) => (/(?:vindu\p{L}*|rut[ea]n?|glass\p{L}*|kopp\p{L}*|speil\p{L}*|flask\p{L}*|windows?|cups?|mirror|bottles?|plates?)(?: (?:min|mitt|din|ditt))? $/iu.ltx(all.slice(0, off)) ? `${v} xxsmecuovkkas` : m))
    // Viime talvi oli kylmä = Mannan dálvi lei (tekijä, ei aika)
    .lrp(/^(\s*)(?:forrige|last) (vinter|winter|sommer|summer|uke|week|år|year|måned|month|natt|night)(?= (?:var|was) (?!jeg|du|han|hun|vi|dere|de |det |min |my ))/iu, (m, a, w) => `${a}xxsmeMannan xxsme${{ __proto__: null, vinter: "dálvi", winter: "dálvi", sommer: "geassi", summer: "geassi", uke: "vahkku", week: "vahkku", "år": "jahki", year: "jahki", "måned": "mánnu", month: "mánnu", natt: "idja", night: "idja" }[w.toLowerCase()]}`)
    // saako täällä kalastaa = leago lohpi; ei haittaa; pidä kiinni = doala gitta
    .lrp(/^(\s*)is it (?:allowed|permitted|ok|okay) to(?!\p{L})/iu, "$1xxsmeLeago xxsmelohpi to").lrp(/^(\s*)it is (not )?(?:allowed|permitted) to(?!\p{L})/iu, (m, a, n) => `${a}${n ? "xxsmeIi xxsmeleat" : "xxsmeLea"} xxsmelohpi to`)
    .lrp(/^(\s*)(?:hold (?:deg )?fast|hold on(?: tight)?|hold tight)(?=\s*[!.]*\s*$)/iu, "$1xxsmeDoala xxsmegitta")
    .lrp(/(?<!\p{L})(smil(?:e|es|ed|ing)|wav(?:e|es|ed|ing)) at (?=\p{L})/giu, "$1 to ")
    .lrp(/(?<!\p{L})(ikke )bekymre deg(?!\p{L})/giu, "$1xxsmefuolas").lrp(/^(\s*)(?:ikke xxsmefuolas|(?:do not|don['’]t) worry)(?=\s*[!.]*\s*$)/iu, "$1xxsmeAle xxsmefuola")
    .lrp(/(?<!\p{L})(?:falt|faller) på isen(?!\p{L})/giu, (m) => `${m.split(" ")[0]} xxsmejieŋa xxsmealde`)
    .lrp(/(?<!\p{L})(tapte|taper|vant|vinner) kampen(?!\p{L})/giu, "$1 spillet").lrp(/(?<!\p{L})(har|hadde) hoste(?!\p{L})/giu, "$1 xxsmegosahat")
    .lrp(/(?<!\p{L})(am|is|are|was|were|be|['’](?:m|s|re)) in love(?!\p{L})(?! with)/giu, "$1 xxsmeráhkásmuvvan").lrp(/(?<!\p{L})(er|var) forelsket(?!\p{L})(?! i )/giu, "$1 xxsmeráhkásmuvvan")
    .lrp(/(?<!\p{L})(?:got|get|gets) divorced(?!\p{L})/giu, "xxsmeearránedje").lrp(/^(\s*)de skilte seg(?!\p{L})/iu, "$1de xxsmeearránedje")
    .lrp(/^(\s*)hopefully(?= )/iu, "$1xxsmeSávvamis").lrp(/^(\s*)(take|drink|eat) some (?=\p{L})/iu, "$1$2 ")
    .lrp(/(?<!\p{L})(er|am|is|are|var|was|were|be) (?:bekymret for|worried about) (\p{L}+)(?=\s*(?:[.,!?]|$))/giu, (m, v, w) => { const g = { __proto__: null, meg: "mu", me: "mu", deg: "du", you: "du", ham: "su", henne: "su", him: "su", her: "su", oss: "min", us: "min", dere: "din", dem: "sin", them: "sin", det: "dan", it: "dan", that: "dan", this: "dán" }[w.toLowerCase()]; return g ? `${v} xxsmefuolastuvvan xxsme${g} xxsmedihte` : m; })
    .lrp(/(?<!\p{L})etter hvert måltid(?!\p{L})/giu, "xxsmejuohke xxsmeborrama xxsmemaŋŋá")
    // harjata hampaat = guštet bániid; olla myöhässä = maŋŋit; rakastunut häneen = ráhkásmuvvan sutnje
    .lrp(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de|i|you|he|she|we|they) (pusser|pusset|pussa|brush|brushes|brushed) (?:tennene|tenner|(?:my|your|his|her|our|their) teeth)(?: (?:mine|dine|sine|våre))?(?!\p{L})/giu, (m, p, v) => { const k = NBL_P[p.toLowerCase()]; return `${p} xxsme${(/^puss(?:et|a)$|ed$/i.ltx(v) ? ["guštejin", "guštejit", "guštii", "guštiimet", "guštiidet", "guštejedje"] : ["gušten", "guštet", "gušte", "guštet", "guštebehtet", "guštejit"])[k]} xxsme${["iežan", "iežat", "iežas", "iežamet", "iežadet", "iežaset"][k]} xxsmebániid`; })
    .lrp(/^(\s*)(?:puss|brush) (?:tennene|your teeth)(?: dine)?(?!\p{L})/iu, "$1xxsmeGušte xxsmebániid").lrp(/(?<!\p{L})(pusse|brush) (?:tennene|tenner|(?:my|your|his|her|our|their) teeth)(?!\p{L})/giu, "xxsmeguštet xxsmebániid")
    .lrp(/(?<!\p{L})(er|var|kommer|kom)( (?:alltid|ofte|litt|for|så))? (?:sen|seine|sein|forsinket)(?=\s*(?:[.,!?]|$)| (?:til|i dag|igjen)(?!\p{L}))/giu, (m, v, a) => (/ for$/i.ltx(a || "") ? m : `${v}${a || ""} xxsmemaŋŋit`))
    .lrp(/(?<!\p{L})(am|is|are|was|were|['’](?:m|s|re)|er|var) (?:in love with|forelsket i) (me|you|him|her|us|them|meg|deg|ham|henne|oss|dem)(?!\p{L})/giu, (m, v, w) => `${v} xxsmeráhkásmuvvan xxsme${{ __proto__: null, me: "munnje", meg: "munnje", you: "dutnje", deg: "dutnje", him: "sutnje", her: "sutnje", ham: "sutnje", henne: "sutnje", us: "midjiide", oss: "midjiide", them: "sidjiide", dem: "sidjiide" }[w.toLowerCase()]}`)
    .lrp(/^(\s*)la (barna|barnet) (leke|sove|spise|gå|være|prøve)(?!\p{L})/iu, (m, a, b, v) => `${a}xxsmeDivtte xxsme${/na$/i.ltx(b) ? "mánáid" : "máná"} xxsme${{ leke: "stoahkat", sove: "oađđit", spise: "borrat", "gå": "mannat", "være": "leat", "prøve": "geahččalit" }[v.toLowerCase()]}`)
    .lrp(/^(\s*(?:please )?put )(?=(?:salt|milk|sugar|butter|water|meat|pepper|honey|wood) (?:in|on|into)(?!\p{L}))/iu, "$1the ")
    // Seis! Varo!
    .lrp(/^(\s*)(?:watch out|look out|se opp|pass deg)(?=\s*[!.]*\s*$)/iu, "$1xxsmeVárut").lrp(/^(\s*)stop(?=\s*[!.]*\s*$)/iu, "$1xxsmeBisán")
    // tuuli yltyy, voimistuu = lassána
    .lrp(/(?<!\p{L})((?:the wind|the storm|vinden|stormen)) (got|is getting|gets|became|grew|ble|blir) (?:much |mye |even )?(?:stronger|sterkere)(?!\p{L})/giu, (m, w, v) => `${w} xxsme${/^(got|became|grew|ble)$/i.ltx(v) ? "lassánii" : "lassána"}`);
  return text;
}
// Tulos samalla tavalla molemmista kielistä: nopeampi = jođáneabbo, yksi meistä = okta mis, uskoa johonkin = illatiivi
// Onko sana vain monikon nominatiivi (válggat), ei yksikkö (fálaldat)
function nblOnlyPlural(w) {
  try {
    const x = all("SELECT t.tag AS tag FROM paradigms p JOIN dictionary d ON d.id = p.word_id JOIN tags t ON t.id = p.tag_id WHERE p.surface = ? AND d.pos = 'N' AND t.tag IN ('Sg+Nom','Pl+Nom') LIMIT 6", [w.toLowerCase()]);
    return x.length > 0 && x.every((q) => q.tag === "Pl+Nom");
  } catch (e) { return false; }
}
// čázis, girjjiin = čázi, girjjiid (täynnä + akkusatiivi)
function nblToAcc(w, plur) {
  try {
    const x = all("SELECT p.word_id AS id, t.tag AS tag FROM paradigms p JOIN dictionary d ON d.id = p.word_id JOIN tags t ON t.id = p.tag_id WHERE p.surface = ? AND d.pos = 'N' AND t.tag IN ('Sg+Loc','Pl+Loc','Sg+Com') LIMIT 6", [w]);
    const q = x.find((y) => (plur ? y.tag === "Pl+Loc" : /^Sg/.ltx(y.tag))) || x[0], y = q && loadWord(q.id).paradigm.get(/^Pl/.ltx(q.tag) ? "Pl+Acc" : "Sg+Acc"), f = Array.isArray(y) ? y[0] : y;
    return typeof f === "string" ? f : f?.surface || "";
  } catch (e) { return ""; }
}
function nblPlurAcc(w) {
  try { const x = all("SELECT p.word_id AS id FROM paradigms p JOIN dictionary d ON d.id = p.word_id JOIN tags t ON t.id = p.tag_id WHERE p.surface = ? AND d.pos = 'N' AND t.tag IN ('Sg+Gen','Sg+Acc') LIMIT 1", [w])[0], y = x && loadWord(x.id).paradigm.get("Pl+Acc"), f = Array.isArray(y) ? y[0] : y; return typeof f === "string" ? f : f?.surface || ""; } catch (e) { return ""; }
}
// Substantiivin sija toiseksi (kahvin -> kahvista): from ja to ovat sijoja, luku säilyy
// Hun ga faren sin en bok = áhččásis / iežas áhččái girjji: vastaanottaja illatiivissa myös possessiivin kanssa (B170-290)
function nblSaaja(r, src) {
  if (!/(?<!\p{L})(?:ga|gav|gir|gi|gitt|sendte|sender|sende|sendt|viste|viser|vise|vist|fortalte|lånte) (?:ikke )?\p{L}+ (?:sin|si|sitt|sine|min|mi|mitt|mine|din|di|ditt|dine|vår|vårt|våre) (?!(?:til|i|på|bort|med|for|og|en gang)(?!\p{L}))\p{L}/iu.ltx(src)) return r;
  return r.lrp(/(?<!\p{L})(ieža\p{L}+) (\p{L}+)(?= \p{L})/u, (m, a, n) => { const f = nblRecase(n, ["Sg+Gen", "Sg+Acc", "Pl+Gen", "Pl+Acc"], "Ill"); return f ? `${a} ${f}` : m; });
}
// Yksikön 3. persoona monikoksi: bođii = bohte, lea = leat, ii = eai
function nblMonikko(w) {
  const l = w.toLowerCase(), V = { __proto__: null, lea: "leat", lei: "ledje", ii: "eai" }; let f = V[l];
  if (!f) try {
    const x = all("SELECT p.word_id AS id, t.tag AS tag FROM paradigms p JOIN dictionary d ON d.id = p.word_id JOIN tags t ON t.id = p.tag_id WHERE p.surface = ? AND d.pos = 'V' AND t.tag IN ('Ind+Prs+Sg3','Ind+Prt+Sg3') LIMIT 1", [l])[0], y = x && loadWord(x.id).paradigm.get(x.tag.replace("Sg3", "Pl3")), z = Array.isArray(y) ? y[0] : y;
    f = typeof z === "string" ? z : z?.surface;
  } catch (e) { /* sanakirja puuttuu */ }
  return f || w;
}
// Arkilauseet, yötesti 31.12. (B170-311 … 313)
// Partisiippi infinitiiviksi: guldalan = guldalit
function nblPartInf(w) {
  try { return all("SELECT d.sme_lemma AS l FROM paradigms p JOIN dictionary d ON d.id = p.word_id JOIN tags t ON t.id = p.tag_id WHERE p.surface = ? AND d.pos = 'V' AND t.tag = 'PrfPrc' ORDER BY d.id LIMIT 1", [w])[0]?.l || ""; } catch (e) { return ""; }
}
const NBL_ENKA = { __proto__: null, i: "In mun", you: "It don", he: "Ii son", she: "Ii son", it: "Ii dat", we: "Eat mii", they: "Eai sii", jeg: "In mun", du: "It don", han: "Ii son", hun: "Ii son", vi: "Eat mii", de: "Eai sii" };
// Olen kiinnostunut = beroštan (ei "lean berošteaddji"); kielto in beroš, kysymys beroštatgo
function nblBerostan(r, leat) {
  const PS = ["beroštan", "beroštat", "berošta", "beroštit", "beroštehpet", "beroštit"], PT = ["beroštin", "beroštit", "beroštii", "berošteimmet", "berošteiddet", "berošte"];
  const K = (v, q) => { const x = v.toLowerCase(), i = { __proto__: null, mun: 0, don: 1, son: 2, mii: 3, dii: 4, sii: 5 }[(q || "").trim().toLowerCase()] ?? ({ lean: 0, ledjen: 0, ledjet: 1, lea: 2, lei: 2, leimmet: 3, lehpet: 4, leiddet: 4, ledje: 5 })[x] ?? leat; return (/^le(?:dj|i)/.test(x) ? PT : PS)[i]; };
  const C = (m, w) => (/^\p{Lu}/u.test(m) ? w[0].toUpperCase() + w.slice(1) : w);
  return r.replace(/(?<!\p{L})(in|it|ii|eat|ehpet|eai) leat (?:hui )?berošt(?:eaddjit?|an)(?!\p{L})/giu, "$1 beroš")
    .replace(/(?<!\p{L})(le\p{L}+?)go( (?:mun|don|son|mii|dii|sii))? (?:hui )?berošt(?:eaddjit?|an)(?!\p{L})/giu, (m, v, q) => `${C(m, K(v, q))}go${q || ""}`)
    .replace(/(?<!\p{L})(?:(mun|don|son|mii|dii|sii) )?(lean|leat|lea|lehpet|ledjen|ledjet|lei|leimmet|leiddet|ledje) (?:hui |nu )?berošteaddjit?(?!\p{L})/giu, (m, q, v) => (q ? `${q} ${K(v, q)}` : C(m, K(v))));
}
function nblArki(r, src) {
  let k;
  const VALO = "light|lights|lamp|lamps|fire|candle|candles|power|electricity|flame|bulb|sun|star|stars|campfire|lantern";
  if (/(?<!\p{L})(?:go|goes|going|went|gone) out(?!\p{L})/iu.ltx(src) && !new RegExp(`(?<!\\p{L})(?:${VALO})(?!\\p{L})`, "iu").ltx(src)) r = r.lrp(/(?<!\p{L})(jáddat|jáddá|jáddet|játtai|jádde)(?!\p{L})(?: olggos)?/u, (m, a) => ({ jáddat: "mannat", jáddá: "manná", jáddet: "mannet", játtai: "manai", jádde: "manne" })[a] + " olggos");
  if (/(?<!\p{L})(?:lyset|lysene|lampa|lampen|lampene|ilden|bålet|strømmen|stearinlyset) (?:gikk|går|har gått) ut(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(manai|manne|manná|mannet) olggos(?!\p{L})/u, (m, a) => ({ manai: "játtai", manne: "jádde", manná: "jáddá", mannet: "jáddet" })[a]).lrp(/mannan olggos/u, "jáddan");
  if (/(?<!\p{L})(?:has|have|had) gone out(?!\p{L})/iu.ltx(src)) r = r.lrp(/((?<!\p{L})(?:lea|leat|lei|ledje) )jáddat(?!\p{L})/u, "$1jáddan");
  if (/^\s*(?:lampa|lampen|lyset|ilden|bålet|lysene) har slukket\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/jáddadan(?!\p{L})/u, "jáddan");
  if (/(?<!\p{L})(?:am|is|are|was|were|['’](?:m|s|re))(?: not| (?:he|she|they|you|\p{Lu}\p{Ll}+))? out\s*[.!?]*\s*$/u.ltx(src)) r = r.lrp(/(?<!\p{L})olggos(?=\s*[.!?]*\s*$)/u, "olgun");
  if (/^\s*pass på (?:barna|barnet|babyen|ungene|guttene|jentene)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*)Várut (?=\p{L})/u, "$1Geahča ");
  k = /^\s*neither (?:do|does|did|am|is|are|was|were|can|could|will|would|have|has|should) (i|you|he|she|it|we|they)\s*([.!]*)\s*$/iu.lex(src) || /^\s*(?:ikke )(jeg|du|han|hun|vi|de) heller\s*([.!]*)\s*$/iu.lex(src);
  if (k) return `${NBL_ENKA[k[1].toLowerCase()]} ge${k[2]}`;
  if (/^\s*me too\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/^(\s*)Mu maiddái/u, "$1Mun maiddái");
  if (/(?<!\p{L})by the way(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})([Vv])uogi bálddas(?!\p{L})/u, (m, a) => (a === "V" ? "Muđui" : "muđui"));
  // By the way, where do you live? = gos don orut (ei "dagat orrut")
  if ((k = /(?<!\p{L})(?:by the way|on the other hand|well|so|and|but|ok|okay|then|now),? (?:what|where|when|why|how|who|which)(?: \p{L}+)? (do|does|did) (?:i|you|he|she|we|they)(?!\p{L})/iu.lex(src))) r = r.lrp(/((?<!\p{L})(mun|don|son|mii|dii|sii)) (?:dagan|dagat|dahká|dahkat|dahkabehtet|dahket|dahken|dahket|dagai|dagaimet|dagaidet|dahke) (\p{L}+t)(?!\p{L})/u, (m, a, q, v) => { const f = nblV(v, ["mun", "don", "son", "mii", "dii", "sii"].indexOf(q), /did/i.ltx(k[1])); return f ? `${a} ${f}` : m; });
  if ((k = /^\s*by the way,? (when )?(do|does|did) (?:i|you|he|she|we|they)(?!\p{L})/iu.lex(src))) {
    r = r.lrp(/(?<!\p{L})(?:dagan|dagat|dahká|dahkat|dahkabehtet|dahket|dahken|dagai|dagaimet|dagaidet|dahke)go (mun|don|son|mii|dii|sii) (\p{L}+t)(?!\p{L})/u, (m, q, v) => { const f = nblV(v, ["mun", "don", "son", "mii", "dii", "sii"].indexOf(q), /did/i.ltx(k[2])); return !f ? m : k[1] ? `${q} ${f}` : `${f}go ${q}`; });
    if (k[1]) r = r.lrp(/(?<=^\s*Muđui, )go(?= )/u, "goas");
    if (/ have (?:an?|any|the) \p{L}+\s*\?\s*$/iu.ltx(src)) r = r.lrp(/ (leat|ledjet|lea|lei|lean|ledjen)go (mun|don|son|mii|dii|sii) (\p{L}+)(?=\s*\?)/u, (m, v, q, n) => { const x = nblRecase(n, ["Sg+Acc"], "Nom"); return x ? ` ${/^le(?:d|i)/.test(v) ? "lei" : "lea"}go ${{ mun: "mus", don: "dus", son: "sus", mii: "mis", dii: "dis", sii: "sis" }[q]} ${x}` : m; });
  }
  if (/^\s*forresten(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*)Forresten(?!\p{L})/u, "$1Muđui");
  if (/(?<!\p{L})on the other hand(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})([Ee])ará gieđa alde(?!\p{L})/u, (m, a) => (a === "E" ? "Nuppe dáfus" : "nuppe dáfus"));
  if (/^\s*på den andre siden,? (?:er|har|kan|vil|må|var|\p{Ll}+er|\p{Ll}+te) /iu.ltx(src)) r = r.lrp(/^(\s*)Nubbi bealis(?!\p{L})/u, "$1Nuppe dáfus");
  if (/(?<!\p{L})(?:grow|grows|growing|grew|grown) up(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})ša(?=(?:dd|tt)\p{L}*(?!\p{L}))/gu, "bajásša");
  if (/(?<!\p{L})find out (?:who|what|where|when|why|how|if|whether)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(?:Gávnna|gávnna) olggos(?!\p{L})/u, (m) => (m[0] === "G" ? "Gávnnat" : "gávnnat")).lrp(/(?<!\p{L})gávdnat olggos(?!\p{L})/u, "gávnnahit");
  if (/(?<!\p{L})(?:am|is|are|was|were|['’](?:m|s|re))(?: not)? used to (?:the )?cold\s*[.!?]*\s*$/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(?:oamis|hárjánan|geavahit) nurvui(?!\p{L})/u, "hárjánan buollašii");
  if (/(?<!\p{L})found out(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(gávdnen|gávdnet|gávnnai|gávnnaimet|gávdne) olggos(?!\p{L})/u, (m, a) => ({ gávdnen: "gávnnahin", gávdnet: "gávnnahit", gávnnai: "gávnnahii", gávnnaimet: "gávnnaheimmet", gávdne: "gávnnahedje" })[a]);
  if (/^\s*skriv (?:det|den|dem|dette) ned(?!\p{L})/iu.ltx(src)) r = r.lrp(/ vulos(?!\p{L})/u, " muitui");
  if (/^\s*alle sammen er(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*)Buohkat lea(?!\p{L})/u, "$1Buohkat leat");
  if (/(?<!\p{L})(?:is|['’]s|was) up to (?:me|you|him|her|us|them)\s*[.!]*\s*$|(?<!\p{L})(?:er|var) opp til (?:meg|deg|ham|han|henne|oss|dere|dem)\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/^(\s*)(?:Dat )?([Ll]ea|[Ll]ei) (munnje|dutnje|sutnje|midjiide|didjiide|sidjiide)(?!\p{L})/u, (m, a, v, p) => `${a}Dat ${v.toLowerCase()} ${{ munnje: "mu", dutnje: "du", sutnje: "su", midjiide: "min", didjiide: "din", sidjiide: "sin" }[p]} duohken`);
  if (/^\s*it (?:takes|took|will take) (?!off|care|part|place|a (?:look|break|picture))/iu.ltx(src) && /(?<!\p{L})(?:hours?|minutes?|days?|weeks?|months?|years?|seconds?|long|time)\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/^(\s*)(?:Dat )?([Vv]áldá|[Vv]áldii) /u, (m, a, v) => `${a}Dat ${/ii$/.ltx(v) ? "bisttii" : "bistá"} `);
  if (/^\s*hvor lang tid (?:tar|tok) det/iu.ltx(src)) r = r.lrp(/^(\s*Man guhká) (?:váldá|válddii)(?: dat)?(?!\p{L})/u, (m, a) => `${a} ${/ii$/.ltx(m) || /tok/i.ltx(src) ? "bisttii" : "bistá"} dat`);
  if (/^\s*(?:det (?:er|var)(?: ikke)? (?:noe |ingenting |ikke noe )?|there (?:is|['’]s) )?(?:ingenting nytt|ikke noe nytt|nothing new)\s*[.!]*\s*$/iu.ltx(src)) r = "Ii leat mihkkege ođđasiid" + (/([.!]*)\s*$/.lex(src)[1] || "");
  if (/(?<!\p{L})muskl/iu.ltx(src)) r = r.lrp(/(?<!\p{L})([Oo])aččit(?!\p{L})/gu, (m, o) => (o === "O" ? "Deahkit" : "deahkit"));
  if (/^\s*(?:jeg føler meg|i feel) (?:syk|sick|ill)\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/^(\s*)Mun dovddan buohcci/u, "$1Mun dovddan iežan buohccin");
  if (/^\s*let me know\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/^(\s*)Divtte mu diehtit/u, "$1Dieđit munnje");
  if (/^\s*help yourself\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/^(\s*)Veahket du(?!\p{L})/u, "$1Váldde ieš");
  if (/^\s*(?:all or nothing|alt eller ingenting)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*)(?:Buohkat|Visot|Buot) dahje maidege/u, "$1Buot dahje ii mihkkege");
  if (/^\s*what does it feel like/iu.ltx(src)) r = r.lrp(/^(\s*)Mii dovdá liikot/u, "$1Mo dat dovdo");
  if (/(?<!\p{L})whether to \p{L}+/iu.ltx(src) || /whether or not to/iu.ltx(src)) r = r.lrp(/ \[whether\] (?=\p{L}+t(?!\p{L}))/u, /^\s*i(?!\p{L})/iu.ltx(src) ? " galggango " : /^\s*we(?!\p{L})/iu.ltx(src) ? " galgatgo " : " galgágo ");
  if (/(?<!\p{L})(?:har|hadde) (?:veldig |så )?dårlig tid(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})heajos áigi(?!\p{L})/u, "hoahppu");
  if (/^\s*you are both right/iu.ltx(src) || /^\s*both of you are right/iu.ltx(src)) r = "Dii lehpet goappašagat vuoigadis" + (/([.!?]*)\s*$/.lex(src)[1] || "");
  if (/(?<!\p{L})(?:interested in|interessert i)(?!\p{L})/iu.ltx(src)) r = nblBerostan(r, /(?<!\p{L})(?:you|du)(?!\p{L})/iu.ltx(src) ? 1 : /(?<!\p{L})(?:we|vi)(?!\p{L})/iu.ltx(src) ? 3 : 5);
  if (/(?<!\p{L})(?:tired of|sick of|fed up with) waiting(?!\p{L})/iu.ltx(src)) r = r.lrp(/dolkan vuordámuššii/u, "dolkan vuordit");
  k = /^\s*(what do you do for a living|make up your mind|keep going|jeg er mørkredd|jeg er redd for mørket|kos deg)\s*([.!?]*)\s*$/iu.lex(src);
  if (k) return { "what do you do for a living": "Maid don barggat", "make up your mind": "Mearrit", "keep going": "Joatkke", "jeg er mørkredd": "Mun balan seavdnjadasas", "jeg er redd for mørket": "Mun balan seavdnjadasas", "kos deg": "Návddaš" }[k[1].toLowerCase()] + k[2];
  // báhcit + ruoktot (tekstit 51–0), mađi … dađi, telefonen ringte
  if (/(?<!\p{L})(?:stay|stays|stayed|staying|bli|blir|ble|blei) (?:at )?(?:home|hjemme)(?!\p{L})|(?<!\p{L})(?:blir|ble) (?:jeg|du|han|hun|vi|dere|de) hjemme/iu.ltx(src)) r = r.lrp(/((?<!\p{L})(?:báhc|báz|báze)\p{L}*(?: (?:mun|don|son|mii|dii|sii))?) ruovttus(?!\p{L})/giu, "$1 ruoktot");
  if (/^\s*(?:jo|the) \p{L}+ .*(?:, | )(?:jo|desto|dess|the) (?:mer|mere|more|\p{L}+ere|\p{L}+er|bedre|better)/iu.ltx(src)) r = r.lrp(/^(\s*)(?:Han )?(?:([Ee])anet) (.+?), (?:han |dađi )?(\p{Ll})/u, (m, a, e, x, c) => `${a}Mađi eanet ${x}, dađi ${c}`);
  if (/telefonen/iu.ltx(src)) r = r.lrp(/(?<!\p{L})riŋgii telefovdnii(?!\p{L})/u, "čuojai telefovdna").lrp(/(?<!\p{L})riŋge telefovdnii(?!\p{L})/u, "čuodjá telefovdna");
  if (/(?<!\p{L})skulle ha(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(galgen|galget|galggai|galggaimet|galggaidet|galge) leat (\p{L}+n|leamaš)(?!\p{L})/iu, (m, v, w) => {
    const L = { __proto__: null, galgen: "livččen", galget: "livččet", galggai: "livččii", galggaimet: "livččiimet", galggaidet: "livččiidet", galge: "livčče" }[v.toLowerCase()], b = w === "lohkan" && /(?<!\p{L})sagt(?!\p{L})/iu.ltx(src) ? "dadjat" : w === "leamaš" ? "leat" : nblPartInf(w); return b ? `${L} galgan ${b}` : m; });
  if (/^\s*(?:fort|skynd) deg\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/^(\s*Doama) du/u, "$1");
  if (/^\s*hva feiler det (?:deg|dere|ham|henne)\s*\?*\s*$/iu.ltx(src)) r = r.lrp(/^\s*Mii \[feiler\] dat (\p{L}+)/u, "Mii $1 váivvida");
  if (/^\s*hils (?:familien|mora|moren|faren|broren|søsteren|foreldrene|kona|mannen) din/iu.ltx(src)) r = r.lrp(/^(\s*)Dearvvat iežat (\p{L}+)/u, (m, a, w) => { const f = nblRecase(w, ["Sg+Acc", "Pl+Acc"], "Ill"); return f ? `${a}Dearvvuođat du ${f}` : m; });
  // et viktig dyr = ealli (ei divrras), hva han heter = mii su namma lea (ei báhkat), vente til bussen kommer
  if (/(?<!\p{L})et (?:\p{L}+ )+dyr(?!\p{L})/iu.ltx(src) && !/ealli/u.ltx(r)) r = r.lrp(/((?<!\p{L})\p{L}+) divrras(?=\s*(?:[.,!?]|$)| \p{L}+)/u, "$1 ealli");
  r = r.lrp(/(?<!\p{L})mii (son|sii|don|mun|dii|mii) báhkat(?!\p{L})/u, (m, p) => (/(?<!\p{L})hva (?:jeg|du|han|hun|vi|dere|de) (?:heter|het)(?!\p{L})/iu.ltx(src) ? `mii ${{ mun: "mu", don: "du", son: "su", mii: "min", dii: "din", sii: "sin" }[p]} namma ${/ het(?!\p{L})/iu.ltx(src) ? "lei" : "lea"}` : m));
  if (/(?<!\p{L})vent(?:e|er|et)? til \p{Ll}+(?:en|et|a) (?:kommer|kom)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(\p{Ll}+) boahtit(?!\p{L})/u, (m, w) => { const n = nblRecase(w, ["Sg+Ill"], "Nom"); return n ? `dassážii go ${n} ${/ kom(?!\p{L})/iu.ltx(src) ? "bođii" : "boahtá"}` : m; });
  if (/(?<!\p{L})years ago(?!\p{L})/iu.ltx(src)) r = r.lrp(/ \[ago\]/u, " áigi");
  if (/(?<!\p{L})married to an? Finn(?!\p{L})/iu.ltx(src)) r = r.lrp(/ Finn(?!\p{L})/u, " suopmelaččain");
  if (/(?<!\p{L})married to a (?:Norwegian|Swede)(?!\p{L})/iu.ltx(src)) r = r.lrp(/náitalan dážii/u, "náitalan dážain");
  if (/^\s*(?:there is|there['’]s) nothing \p{L}+\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/^(\s*)Dat ii leat maidege /u, "$1Ii leat mihkkege ");
  r = /nothing better|ikke noe bedre|ingenting bedre/iu.ltx(src) ? r.lrp(/(?<=(?:maidege|mihkkege) )buorebut(?!\p{L})/u, "buoret").lrp(/Ii gávdno maidege/u, "Ii gávdno mihkkege") : r;
  if (/^\s*how many (?:brothers and sisters|siblings)/iu.ltx(src)) r = r.lrp(/^(\s*)Galle vielja ja oappát (?:don )?(?:dagat )?leat/u, "$1Galle oarbinačča dus leat");
  if (/^\s*(?:let['’]s|la oss) .*(?:first and then|først og så)/iu.ltx(src)) r = r.lrp(/ vuosttas ja (?:go|de) (?:manná|mannat) /u, " vuos ja de mannot ").lrp(/ vuosttas ja de vázzit/u, " vuos ja de vázzot").lrp(/ vuosttas ja /u, " vuos ja ");
  if (/ (?:er|var) for \p{L}+ for /iu.ltx(src) && !/menddo|beare/u.ltx(r)) r = r.lrp(/(?<!\p{L})(lea|leat|lei|ledje) (?=\p{L}+ (?:munnje|dutnje|sutnje|midjiide|didjiide|sidjiide)(?!\p{L}))/u, "$1 menddo ");
  if (/snakker (?:ikke )?(?:så |veldig )?godt/iu.ltx(src)) r = r.lrp(/ buori (?=\p{L}*giela(?!\p{L}))/u, " bures ");
  if (/ der borte\s*\?/iu.ltx(src)) r = r.lrp(/ dat (\p{L}+) duo(?=\s*\?)/u, " duot $1 doppe");
  if (/^\s*(?:what are|hva er|hvilke er|hvordan er) /iu.ltx(src) && /\?/u.ltx(r)) r = r.lrp(/^(\s*)Mii leat (?=(?:du|su|din|sin|mu|min|dát|dat|duot) )/u, "$1Mat leat ");
  if (/^\s*what are (?:these|those)\s*\?/iu.ltx(src)) r = r.lrp(/^(\s*)Mii lea (dát|dat)(?=\s*\?)/u, "$1Mat $2 leat");
  if (/(?:will|['’]ll|going to) be (?:very |really |so |quite )?warm(?!\p{L})/iu.ltx(src)) r = r.lrp(/([Šš]addá (?:\p{L}+ )?)ligget(?!\p{L})/u, "$1liekkas");
  r = r.lrp(/(uvssa|poartta) (?:du duohken|du maŋŋá|du maŋis)(?!\p{L})/u, "$1 iežat maŋis");
  if (/^\s*what (?:are|do) (?:those|the) people do(?:ing)?\s*\?/iu.ltx(src)) r = r.lrp(/^(\s*)M\p{L}+ .*\?/u, "$1Maid dat olbmot barget?");
  if (/ (?:of|in) (?:my|your|his|her|our|their) life(?!\p{L})| i (?:mitt|ditt|sitt|vårt|livet) /iu.ltx(src + " ")) r = r.lrp(/^(\s*)L(ea|ei) (\p{L}+mus) (mu|du|su|min|din|sin) eallima (\p{L}+)/u, "$1Dat l$2 $4 eallima $3 $5").lrp(/^(\s*)L(ea|ei) (\p{L}+mus) (\p{L}+) (mu|du|su|min|din|sin) eallimis(?!\p{L})/u, "$1Dat l$2 $5 eallima $3 $4");
  r = r.lrp(/(?<!\p{L})(dievva) olbmo(?!\p{L})/u, "$1 olbmuid").lrp(/^(\s*)Jiellatbiebmu (mu|du|su|min|din|sin)(?= (?:lea|lei)(?!\p{L}))/u, (m, a, p) => `${a}${p[0].toUpperCase()}${p.slice(1)} jiellatbiebmu`);
  if (/ skriver man navnet /iu.ltx(src)) r = r.lrp(/^(\s*)Mo čállá (mu|du|su) nama(?!\p{L})/u, "$1Mo $2 namma čállojuvvo");
  if (/ (?:lære|lærer|lærte|kan) flere ord(?!\p{L})/iu.ltx(src)) r = r.lrp(/ máŋga sáni(?!\p{L})/u, " eanet sániid");
  if (/^\s*hva .*(?:finne|funnet) på\s*\?/iu.ltx(src)) r = r.lrp(/ gávdnat(?=\s*\?)/u, " hutkat").lrp(/ gávdnan(?=\s*\?)/u, " hutkan");
  { const m = /^(\s*)(jeg|du|han|hun|vi|dere|de) (fryser|frøs|er kald) på (hendene|fingrene|føttene|beina|ørene|nesa|nesen|tærne)\s*([.!]*)\s*$/iu.lex(src);
    if (m) { const t = `${{ jeg: "Mu", du: "Du", han: "Su", hun: "Su", vi: "Min", dere: "Din", de: "Sin" }[m[2].toLowerCase()]} ${{ hendene: "gieđat", fingrene: "suorpmat", "føttene": "juolggit", beina: "juolggit", "ørene": "bealjit", nesa: "njunni", nesen: "njunni", "tærne": "juolgesuorpmat" }[m[4].toLowerCase()]} ${/^nes/i.ltx(m[4]) ? (/frøs/i.ltx(m[3]) ? "galbmui" : "galbmo") : /frøs/i.ltx(m[3]) ? "galbmojedje" : "galbmojit"}`; r = `${m[1]}${t}${m[5]}`; } }
  if (/^\s*det (?:er|var) en \p{L}+ (?:idé|ide|tanke)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*)L(ea|ei) (?=\p{L}+ jurdda(?!\p{L}))/u, "$1Dat l$2 ");
  if (/(?:sit down|sett deg|sett dere)\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/(?<= ja )(?:čohkká|čohkán)(?=\s*[.!]*\s*$)/u, "čohkkedala");
  r = r.lrp(/^(\s*)Ándagassii (?=(?:mun|mii) (?:lean|leat|bohten|boađán) )/u, "$1Ándagassii ahte ");
  if (/(?:(?<!\p{L})(?:am|is|are|was|were)|['’](?:m|re|s)) (?:originally )?from \p{L}|(?<!\p{L})(?:er|var) (?:opprinnelig )?fra \p{L}/iu.ltx(src) && !/(?<!\p{L})eret(?!\p{L})/u.ltx(r)) r = r.lrp(/^(\s*(?:Mun|Don|Son|Mii|Dii|Sii) (?:lean|leat|lea|lehpet|ledjen|ledjet|lei|leimmet|ledje) )(?=\p{Lu}\p{L}+s(?:\s*[.!?,]|\s*$| ja ))/u, "$1eret ");
  if (/kjen(?:t|ner|te) hverandre|know(?:n|s)? each other|knew each other/iu.ltx(src)) r = r.lrp(/(?<!\p{L})diehtán(?= guhtet)/u, "dovdan").lrp(/(?<!\p{L})diehtit(?= guhtet)/u, "dovdat").lrp(/(?<!\p{L})dihtet(?= guhtet)/u, "dovdet");
  r = r.lrp(/(?<!\p{L})seammalágan boarrásat(?!\p{L})/u, "seamma boarrásat").lrp(/ divttistit(?=\s*[.!?]*\s*$)/u, " diktásat");
  r = r.lrp(/(?<!\p{L})(dađi) áđabuš(?!\p{L})/u, "$1 buoret");
  if (/^\s*alt (?:er|var) klart\s*[.!?]*\s*$/iu.ltx(src)) r = r.lrp(/ čielggas(?!\p{L})/u, " gárvvis");
  // B170-316
  r = r.lrp(/(?<!\p{L})(bistá|bisttii|bistit) diibmu(?!\p{L})/u, "$1 diimmu").lrp(/ jalgatšliippár(?!\p{L})/u, " ovttaahkásaččat").lrp(/(?<!\p{L})sahtedohkol(?:ági|áhki)(?!\p{L})/u, "soaittáhagas").lrp(/(?<!\p{L})diibmolágis(?!\p{L})/u, "diibmoviissaid")
    .lrp(/(?<!\p{L})([šŠ])állošahttiláhki(?!\p{L})/u, (m, q) => (q === "Š" ? "Dađibahábut" : "dađibahábut")).lrp(/(?<!\p{L})(duorastat|bearjadat|lávvordat|lávvardat)(iđđes|iđit)(?!\p{L})/giu, (m, d, t) => `${d.slice(0, -3)}daga ${t}`);
  if (/ room for (?:me|you|him|her|us|them|one more|everyone)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})latnja(?!\p{L})/u, "sadji");
  if (/independence day/iu.ltx(src)) r = r.lrp(/^(\s*)Ilolaš (?:\p{L}+-\p{L}+|iehčanasvuođabeaivi)(?=\s*[.!]*\s*$)/u, "$1Buori iehčanasvuođabeaivvi");
  if (/happy new year/iu.ltx(src)) r = r.lrp(/(?<!\p{L})ilolaš ođđajahki(?!\p{L})/u, "buori ođđa jagi").lrp(/^(\s*)Ilolaš ođđajahki(?!\p{L})/u, "$1Buori ođđa jagi");
  r = r.lrp(/^(\s*Leatgo (?:mu|du|su|min|din|sin)) latnja(?= )/u, "$1 lanjas");
  if (/ledig/i.ltx(src)) r = r.lrp(/(?<= latnja )rabas(?=\s*\?)/u, "friddja");
  if (/(?<!\p{L})(?:forg[eo]t|forgotten|gle(?:mte|mmer|mt))(?!\p{L}).*(?<!\p{L})(?:at home|hjemme)\s*[.!?]*\s*$/iu.ltx(src)) r = r.lrp(/(?<=(?<!\p{L})vajálduhtt\p{L}+ .*) ruovttus(?=\s*[.!?]*\s*$)/iu, " ruktui");
  if (/(?:herd|reindeer) (?:was|were|is|are|has been|have been) gathered/iu.ltx(src)) r = r.lrp(/(?<!\p{L})juksojuvvui(?!\p{L})/u, "čohkkejuvvui");
  if (/prime minister/iu.ltx(src)) r = r.lrp(/(?<!\p{L})([oO])aive(?=minist)/gu, (m, q) => (q === "O" ? "Stáhta" : "stáhta"));
  if (/leggetid/iu.ltx(src)) r = r.lrp(/(?<!\p{L})bidjatáigi(?!\p{L})/u, "nohkkanáigi");
  r = r.lrp(/(?<= šaddá) dan (?=beaivvádat(?!\p{L}))/u, " ").lrp(/^(\s*(?:Vuossárgga|Maŋŋebárgga|Gaskavahkku|Duorastaga|Bearjadaga|Lávvordaga|Sotnabeaivvi)) iđit(?= )/u, "$1 iđđes");
  // B170-318
  if (/new year|nytt ?år/iu.ltx(src)) r = r.lrp(/^(\s*)Buorre ođđa ?jahki(?=\s*[.!]*\s*$)/u, "$1Buori ođđa jagi").lrp(/(?<= ja )(?:ilolaš New-Year|bures ođđa jahki|buorre ođđa jahki)(?=\s*[.!]*\s*$)/u, "buori ođđa jagi").lrp(/^(\s*)Somá juovllat(?= ja )/u, "$1Buorit juovllat");
  if (/^\s*happy s[aá]mi national day/iu.ltx(src)) r = r.lrp(/^(\s*)Ilolaš sámi álbmotbeaivi/u, "$1Buori sámi álbmotbeaivvi");
  if (/(?<!\p{L})(?:speak|talk) (?:\p{L}+ )?slower(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})áddjái(?!\p{L})/u, "njoazebut");
  if (/(?<!\p{L})(?:speak|talk) (?:\p{L}+ )?louder(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})jidnii(?!\p{L})/u, "jitnoseabbot");
  if (/(?<!\p{L})snakke? (?:\p{L}+ )?høyere(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})allat(?!\p{L})/u, "jitnoseabbot");
  r = r.lrp(/(?<=(?<!\p{L})(?:čoaggit|čoaggá|čoakkán|čoakkát|čoggen|čogge|čokkii|čokket|čokkiimet|čoaggin|čoaggime) )muorjji(?!\p{L})/iu, "murjjiid");
  if (/(?:very|really|extremely|veldig|svært|kjempe|meget) ?interes/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(berošt(?:an|at|a|it|ehpet|in|et|ii|eimmet|eiddet|edje))(?!\p{L})(?! hui)/iu, "$1 hui ollu");
  // Barna går og legger seg = mannet oađđit; Vekk meg / Wake me up = Bovtte mu; me with my = mu ruovttubargguin (ei mu mu)
  if (/(?:^|\s)(?:går|gikk|gå) og (?:legger|la|legge) (?:seg|meg|deg|oss|dere)(?!\p{L})/iu.ltx(src)) r = r.lrp(/ ja (?:divttii|julggi\p{L}*|bija\p{L}*|bidj\p{L}*|livv\p{L}*)(?: iežas(?:et)?)?(?=\s*[.!?]*\s*$| )/u, " oađđit");
  if (/^\s*(?:please )?(?:vekk|wake) (?:me|meg|us|oss|him|ham|her|henne|them|dem)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*)(?:Eret|Boktá)(?= (?:mu|min|su|sin)(?!\p{L}))/u, "$1Bovtte");
  r = r.lrp(/(?<!\p{L})(mu|du|su) \1(?= \p{L}+)/u, "$1").lrp(/(?<!\p{L})([šŠ])attosborr/u, "$1addoborr");
  // Tie ja matka: rivttes geaidnu, guovtti kilomehtera duohken, várašupmi, boahtte busse
  if (/(?:right (?:way|road) to|rik?ti?g(?:e)? vei(?:en)? til)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})rivttes (?:luodda|vuohki)(?!\p{L})/u, "rivttes geaidnu");
  { const m = /^\s*(?:it['’]s|it is|det er) (?:about |ca\.? |omtrent )?(\p{L}+|\d+) (?:kilomet(?:re|er)s?|miles|meters?|metres?|mil)(?: \p{L}+)? ?(?:away|unna|borte)(?: from here| herfra)?\s*[.!]*\s*$/iu.lex(src);
    if (m) { const G = { __proto__: null, okta: "ovtta", guokte: "guovtti", golbma: "golmma", njeallje: "njealji", vihtta: "viđa", guhtta: "guđa" }; r = r.lrp(/^(\s*)L(?:ea|eat) (\p{L}+|\d+) (kilomehtera|mehtera|miilla) (?:eret|báhtui|eret dáppe|eret dás)(?=\s*[.!]*\s*$)/u, (q, a, n, u) => `${a}Dat lea ${G[n] || n} ${u} duohken`); } }
  if (/reserva(?:tion|sjon)/iu.ltx(src)) r = r.lrp(/(?<!\p{L})gittaváldin(?!\p{L})/u, "várašupmi");
  r = r.lrp(/(?<!\p{L})(busse|toga|girdi|fanas) boahtte(?= \p{L})/u, "boahtte $1");
  if (/(?:tyre|tire) (?:is|was|went) flat|flat (?:tyre|tire)/iu.ltx(src)) r = r.lrp(/(?<!\p{L})duolbbas(?!\p{L})/u, "ráigánan");
  // Jeg liker rødt / I like red = liikon ruoksadii (väri illatiivissa; generaattori); lempiväri; lemmikit
  { const m = /(?<!\p{L})(?:lik(?:er|te|e)|likes?|liked|loves?|elsker) (rødt|blått|grønt|gult|svart|hvitt|red|blue|green|yellow|black|white)(?=\s*(?:[.,!?]|$)| (?:best|better|og|and|a lot)(?!\p{L}))/iu.lex(src), I = { __proto__: null, "rødt": "ruoksadii", red: "ruoksadii", "blått": "alihii", blue: "alihii", "grønt": "ruonái", green: "ruonái", gult: "fiskadii", yellow: "fiskadii", svart: "čáhppadii", black: "čáhppadii", hvitt: "vielgadii", white: "vielgadii" };
    if (m) r = r.lrp(/(?<=(?<!\p{L})(?:liik\p{L}+|ráhkist\p{L}+) )(?:ruoksat|alit|ruotnasii|ruoná|fiskat|vástidan|čáhppat|vielgat)(?!\p{L})/u, I[m[1].toLowerCase()]); }
  r = r.lrp(/(?<!\p{L})(jiellat|Jiellat) ivdni(?!\p{L})/u, "$1ivdni");
  if (/(?<!\p{L})pets(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})šibihat(?!\p{L})/u, "biebmoeallit");
  if (/^\s*in my (?:free|spare) time(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*)Mu joavddus(?!\p{L})/u, "$1Astoáiggis");
  if (/^\s*I have a flat (?:tyre|tire)/iu.ltx(src)) r = r.lrp(/^(\s*)Mun lean (?=ráigánan)/u, "$1Mus lea ");
  // I have a few / a couple of books, et par bøker = moadde girjji (yksikön genetiivi); A hundred people came = Čuohti olbmo bohte
  if (/(?<!\p{L})(?:a few|a couple of|et par|noen få)(?!\p{L})/iu.ltx(src)) {
    const pair = /et par (?:\p{L}+e )?(?:\p{L}*(?:sko|hansker|votter|sokker|støvler|strømper|bukser|briller|ski|skaller))(?!\p{L})/iu.ltx(src);
    // noen få gode bøker = moadde buori girjji: adjektiivi välissä
    if (!pair) r = r.lrp(/(?<!\p{L})([Uu]nnán|[Mm]oadde) (\p{L}+) (\p{L}+(?:t|id))(?!\p{L})/u, (m0, q, x, y) => { const n = nblRecase(y, ["Pl+Nom", "Pl+Acc", "Pl+Gen"], "SGA"); return n && !nblRecase(x, ["Pl+Acc", "Pl+Gen"], "SGA") ? `${/^[UM]/.ltx(q) ? "M" : "m"}oadde ${/^buor/.ltx(x) ? "buori" : x} ${n}` : m0; });
    r = r.lrp(/(?<!\p{L})([Uu]nnán|[Mm]oadde) (?!buor(?:it|i|iid)(?!\p{L}))(\p{L}+)(?!\p{L})/u, (m0, q, x) => {
      const n = nblRecase(x, ["Pl+Nom", "Pl+Acc", "Pl+Gen", "Pl+Ill", ...(pair ? ["Sg+Acc", "Sg+Gen"] : [])], pair ? "PLA" : "SGA"); if (pair) return n ? `bára ${n}` : m0;
      return n ? `${/^[UM]/.ltx(q) ? "M" : "m"}oadde ${n}` : m0; });
    r = r.lrp(/(?<!\p{L})(\p{L}+) (?:moattis|moaddása)(?!\p{L})/u, (m0, x) => { const n = nblRecase(x, ["Pl+Acc", "Pl+Gen", "Sg+Acc", "Sg+Gen"], "SGA"); return n ? `moadde ${n}` : m0; });
    if (/ (?:ago|siden)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})([Mm]oadde \p{L}+) (?:áigi|bealli)(?!\p{L})/u, "$1 dassái").lrp(/(?<!\p{L})([Mm]oadde) jahkái beali(?!\p{L})/u, "$1 jagi dassái");
    // Om et par dager = Moatti beaivvi geahčen (kuten guovtti vahku geahčen)
    r = r.lrp(/^(\s*)(?:Moadde|Unnán) (\p{L}+)(?: birra)?(?= )/u, (m0, sp, x) => { if (!/^\s*(?:om et par|in a (?:few|couple of)) /iu.ltx(src)) return m0; const n = nblRecase(x, ["Sg+Acc", "Sg+Gen", "Pl+Loc"], "SGA"); return n ? `${sp}Moatti ${n} geahčen` : m0; });
  }
  if (/^\s*(?:a|one) hundred (?!and)|^\s*hundre /iu.ltx(src)) r = r.lrp(/^(\s*)Čuođi (?=\p{L}+ (?:bohte|leat|ledje|orrot|orro|serve|vulge|barget|barge|čoahkkanedje)(?!\p{L}))/u, "$1Čuohti ");
  // Samene har sitt eget flagg, The Sámi have their own flag = Sápmelaččain lea iežaset leavga; lage mat = ráhkadit biepmu
  r = r.lrp(/(?<!\p{L})(lea|leat|lei|ledje) sin (?=iežaset(?!\p{L}))/u, "$1 ");
  if (/(?<!\p{L})(?:lag(?:er|et|e|a)|lagde) (?:mat|maten)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(dagan|dagat|dahká|dahkat|dahken|dahket|dagai) biepmu(?!\p{L})/u, (m, a) => `${{ dagan: "ráhkadan", dagat: "ráhkadat", "dahká": "ráhkada", dahkat: "ráhkadit", dahken: "ráhkadin", dahket: "ráhkadit", dagai: "ráhkadii" }[a]} biepmu`);
  // Kalvene merkes, The calves are marked = Miesit merkejuvvojit; flytte reinen = sirdit bohccuid; The reindeer graze = Bohccot guhtot
  if (/(?<!\p{L})(?:kalv(?:en|ene|er)?|rein(?:en|ene|sdyr\p{L}*)?|calf|calves|reindeer)(?!\p{L}) (?:er |blir |is |are |was |were |ble )?(?:being )?(?:merk|mark)/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(?:lea|leat|lei|ledje) fuopmášahttit(?!\p{L})/u, (m) => (/^le(?:i|dje)/.ltx(m) ? "merkejuvvojedje" : "merkejuvvojit")).lrp(/(?<!\p{L})fuomášuvvojit(?!\p{L})/u, "merkejuvvojit").lrp(/(?<!\p{L})fuomášuvvo(?:jedje|je)(?!\p{L})/u, "merkejuvvojedje").lrp(/(?<!\p{L})fuomášuvvo(?!\p{L})/u, "merkejuvvo");
  if (/(?<!\p{L})(?:flytt|mov(?:e|es|ed|ing) )\p{L}*(?: ?(?:the|our|their|my))? ?(?:rein|herd|flokk)/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(?:johtit|fárret|sirdit) bohcco(?!\p{L})/u, "sirdit bohccuid").lrp(/(?<!\p{L})(?:johttet|johtet|fárrejit|sirdet) bohcco(?!\p{L})/u, "sirdet bohccuid").lrp(/(?<!\p{L})(?:johtán|fárren|sirddán) bohcco(?!\p{L})/u, "sirddán bohccuid");
  if (/^\s*(?:the )?reindeer (?:graze|eat|run|sleep|migrate|move|are)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*)Boazu guohtu(?!\p{L})/u, "$1Bohccot guhtot").lrp(/^(\s*)Boazu (?=(?:leat|borret|ohcet|vihket|ođđet|johttet)(?!\p{L}))/u, "$1Bohccot ");
  if (/(?:first|second|third|fourth|fifth|sixth) grade/iu.ltx(src)) r = r.lrp(/(?<!\p{L})árvosánis(?!\p{L})/u, "luohkás").lrp(/(?<!\p{L})nubbe luohkás/u, "nuppi luohkás");
  if (/half a met(?:re|er) of snow/iu.ltx(src)) r = r.lrp(/bealli muohttaga mehter/u, "bealle mehter muohta");
  if (/(?<!\p{L})e-?mail/iu.ltx(src)) r = r.lrp(/(?<!\p{L})e-mailla(?!\p{L})/u, "e-poastta");
  // sint på meg, angry with me = suhttat munnje; bekymra for henne = fuolastuvvan su dihte; savne hjemme = váillahit ruovttu
  if (/(?<!\p{L})(?:sint på|sinte på|angry (?:with|at)|mad at)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})((?:suht|suhtt|suđ)\p{L}*(?: (?:fas|šat|velá|dál))?) (mus|dus|sus|mis|dis|sis|muinna|duinna|suinna|minguin|dinguin|singuin)(?!\p{L})/iu, (m, v, p) => `${v} ${{ mus: "munnje", muinna: "munnje", dus: "dutnje", duinna: "dutnje", sus: "sutnje", suinna: "sutnje", mis: "midjiide", minguin: "midjiide", dis: "didjiide", dinguin: "didjiide", sis: "sidjiide", singuin: "sidjiide" }[p]}`);
  if (/(?<!\p{L})bekymr(?:et|a|ede) for (?:meg|deg|ham|han|henne|oss|dere|dem)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(fuolastuvvan) (munnje|dutnje|sutnje|midjiide|didjiide|sidjiide)(?!\p{L})/u, (m, v, p) => `${v} ${{ munnje: "mu", dutnje: "du", sutnje: "su", midjiide: "min", didjiide: "din", sidjiide: "sin" }[p]} dihte`);
  if (/(?<!\p{L})savn(?:er|et|et|e) hjemme(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(váilla\p{L}+) ruovttus(?!\p{L})/u, "$1 ruovttu");
  if (/ and (?:grandpa|grandma|dad|mom|mum|father|mother) read the(?!\p{L})/iu.ltx(src)) r = r.lrp(/ ja (á[dj]?d?já|áhkku|áhčči|eadni) lohkat (?=\p{L})/u, (m, x) => ` ja ${/^ád/.ltx(x) ? "áddjá" : x} logai `);
  // Flokken er i gjerdet = Eallu lea gárddis; going ptarmigan hunting = mannat rievssatbivdui
  if (/(?<!\p{L})flokken(?!\p{L}).*(?:gjerde|beite|fjell|vidda|kalv|rein)/iu.ltx(src)) r = r.lrp(/^(\s*)Joavku(?!\p{L})/u, "$1Eallu").lrp(/(?<!\p{L})joavkku(?!\p{L})/u, "ealu");
  if (/hunting(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})((?:mann|man|vuolg|vulg)\p{L}*) (\p{L}*)bivddu(?!\p{L})/iu, "$1 $2bivdui");
  // Oikolukija hylkäsi (yötesti 1.1.): bortsett fra meg = earret mu; tilslutt = loahpas; oppstanden = bajásčuožžilan; kjeller = geallir
  r = r.lrp(/(?<!\p{L})eretčoahkki (mus|dus|sus|mis|dis|sis)(?!\p{L})/u, (m, x) => `earret ${{ mus: "mu", dus: "du", sus: "su", mis: "min", dis: "din", sis: "sin" }[x]}`).lrp(/(?<!\p{L})eretčoahkki (\p{L}+)(?!\p{L})/u, (m, x) => { const n = nblRecase(x, ["Sg+Loc", "Pl+Loc"], "Gen"); return n ? `earret ${n}` : m; });
  r = r.lrp(/(?<!\p{L})rádjailoahpa(?!\p{L})/u, "loahpas").lrp(/(?<!\p{L})attii loahpas(?!\p{L})/u, "vuollánii loahpas").lrp(/(?<!\p{L})bajásseahtu(?!\p{L})/u, "bajásčuožžilan").lrp(/(?<!\p{L})imašgearddis(?!\p{L})/u, "gealláris").lrp(/(?<!\p{L})sahteládje(?!\p{L})/u, "soaittáhagas");
  if (/(?<!\p{L})(?:mor|far)(?:mor|far)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})eadniáhčči(?!\p{L})/u, "áddjá");
  r = r.lrp(/(?<!\p{L})buorebut, ovdanfuođar (\p{L}+)(?!\p{L})/u, (m, x) => { const n = nblRecase(x, ["Sg+Nom", "Sg+Acc", "Sg+Gen"], "Ill"); return n ? `buorebut go ${n}` : m; });
  if (/right track(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})olgešbealde luodda/u, "rivttes luottas");
  // Hvordan skrives dette? = Mo dát čállojuvvo? (subjekti, ei dán)
  { const m = /^\s*(?:hvordan|hvor|når|hvorfor) \p{L}+s (dette|det)(?: på \p{L}+)?\s*\?/iu.exec(src); if (m) r = r.lrp(/^(\s*(?:Mo|Gos|Goas|Manne|Manin|Gosa)) (\p{L}+(?:uvvo|uhvvo|ojuvvui|uvvui))(?: dán)?(?!\p{L})/u, `$1 ${/^dette$/i.test(m[1]) ? "dát" : "dat"} $2`); }
  // One ticket to Oslo, please = Okta bileahtta Osloi; Jeg har punktert = Mus lea ráigánan deahkka
  if (/^\s*one ticket /iu.ltx(src)) r = r.lrp(/^(\s*)(?:Sáhkkot|Bileahtta)(?!\p{L})/u, "$1Okta bileahtta");
  if (/^\s*jeg har punktert\s*[.!]?\s*$/iu.ltx(src)) r = r.lrp(/^(\s*)Mun lean ráigánan deahkka/u, "$1Mus lea ráigánan deahkka");
  // B170-363, -364: galt, lett, rett, mot, heller, heter; dego; kind of; after all; Áinnas
  if (/(?<!\p{L})galt(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})biškon(?!\p{L})/u, "boastut");
  if (/ lett\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/ ohcan(?=\s*[.!]*\s*$)/u, " álkit");
  if (/(?<!\p{L})rett (?:i|på|til|hjem|inn|ut|ned|opp|fram|frem)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})vuoigatvuođa(?!\p{L})/u, "njuolga");
  if (/går .{3,30} rett\s*\?/iu.ltx(src)) r = r.lrp(/ vuoigatvuođa(?=\s*\?)/u, " riekta");
  if (/(?<!\p{L})er (?:i)?mot (?!hverandre)/iu.ltx(src)) r = r.lrp(/ guvlui(?=\s*[.!?]*\s*$)/u, " vuostá");
  if (/ heller\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/ leaikut(?=\s*[.!]*\s*$)/u, " ge");
  if (/(?<!\p{L})(?:hva heter du)/iu.ltx(src)) r = r.lrp(/(?<!\p{L})mii báhkat don/u, "mii du namma lea");
  if (/(?<!\p{L})en hatt(?!\p{L})/iu.ltx(src)) r = r.lrp(/ (lea|leat) leat(?=\s*[.!?]*\s*$)/u, " $1 háhtta");
  if (/ønsker å /iu.ltx(src)) r = r.lrp(/(?<!\p{L})(Sii|sii) háliidus(?!\p{L})/u, "$1 háliidit");
  if (/(?:min|din|vår|deres) seier/iu.ltx(src)) r = r.lrp(/ dadjat(?=\s*[.!]*\s*$)/u, " vuoitu");
  if (/er en test\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/ iskat(?=\s*[.!]*\s*$)/u, " iskkus");
  if (/^\s*for (?:et|en|ei) \p{L}+ \p{L}+\s*!\s*$/iu.ltx(src) && !/^\s*(?:Man|Dus)/u.ltx(r)) r = r.lrp(/^(\s*)(\p{Lu})/u, (m, a, c) => `${a}Man ${c.toLowerCase()}`);
  if (/fremover\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/ boahtteáiggis(?=\s*[.!]*\s*$)/u, " ovddosguvlui");
  if (/^\s*hvem ødela(?:gte|gde)/iu.ltx(src)) r = r.lrp(/^(\s*Gii) billašuvvat dát/u, "$1 billistii dán");
  if (/^\s*jo mer,? (?:desto|jo) bedre/iu.ltx(src)) r = r.lrp(/^(\s*)Han eanet, dađi buoridit/u, "$1Mađi eanet, dađi buoret");
  if (/^\s*bedre sent enn aldri/iu.ltx(src)) r = r.lrp(/^(\s*)Buoridit maŋŋit go ii goassige/u, "$1Buoret maŋŋit go ii goassege");
  if (/^\s*mat koster penger/iu.ltx(src)) r = r.lrp(/^(\s*)Borat gušttaid ruđaid/u, "$1Biebmu máksá ruđa");
  if (/^\s*ta på deg /iu.ltx(src)) r = r.lrp(/^(\s*)Váldde dus juoga/u, "$1Coggal juoidá");
  if (/^\s*tilkall /iu.ltx(src)) r = r.lrp(/^(\s*)Čuorvvut/u, "$1Čuorvvo");
  if (/stukket av mygg/iu.ltx(src)) r = r.lrp(/^(\s*)Mun báhččojuvvojedjen čuoikkas/u, "$1Čuoikkat gáske mu");
  if (/^\s*hvor er alle (?:de )?andre/iu.ltx(src)) r = r.lrp(/^(\s*)Gos leat buohkaid sii eará/u, "$1Gos leat buot earát");
  if (/^\s*jeg bare tulla/iu.ltx(src)) r = r.lrp(/ duššit(?=\s*[.!]*\s*$)/u, " leaikkastallen");
  if (/^\s*I(?:['’]d| would) be (?:glad|happy) to\s*[.!]*\s*$/iu.ltx(src)) r = `Áinnas${(/[.!]+\s*$/.exec(r) || [""])[0]}`;
  if (/ like (?:an?|another) \p{L}+/iu.ltx(src)) r = r.lrp(/ dego (\p{L}+)(?=\s*[.!?]*\s*$)/u, (m, w) => ` dego ${nblRecase(w, ["Sg+Acc", "Sg+Gen"], "Nom") || w}`);
  if (/^\s*hvor (?:rik|velstående) er /iu.ltx(src)) r = r.lrp(/^(\s*)Gos /u, "$1Man ");
  if (/komm?e? på festen/iu.ltx(src)) r = r.lrp(/ (?:beassat|fihttet) ávvudeami/u, " boahtit ávvudeapmái");
  if (/allergic to milk/iu.ltx(src)) r = r.lrp(/ bahčit(?!\p{L})/u, " mielkái");
  if (/postponed/iu.ltx(src)) r = r.lrp(/ leamaš hearki(?!\p{L})/u, " maŋiduvvon");
  if (/good crops/iu.ltx(src)) r = r.lrp(/ buorre čuohppat(?!\p{L})/u, " buriid šattuid");
  if (/(?<!\p{L})fax(?!\p{L})/iu.ltx(src)) r = r.lrp(/ hárji(?!\p{L})/u, " telefáksa");
  if (/^\s*few /iu.ltx(src)) r = r.lrp(/^(\s*)Oaččo (?:Indians|\[?Indians\]?)/u, "$1Unnán indialaččat").lrp(/^(\s*)Oaččo /u, "$1Unnán ");
  if (/lukewarm/iu.ltx(src)) r = r.lrp(/ jaskat(?=\s*[.!]*\s*$)/u, " loikkas");
  if (/not getting up\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/ in oaččo(?=\s*[.!]*\s*$)/u, " in lihka");
  if (/at all clear|all clear\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/ rádjat(?=\s*[.!]*\s*$)/u, " čielggas");
  if (/ snille? mot (?:meg|deg|ham|henne|oss|dere|dem)(?!\p{L})/iu.ltx(src)) r = r.lrp(/ (mu|du|su|min|din|sin) guvlui(?!\p{L})/u, (m, p) => " " + { mu: "munnje", du: "dutnje", su: "sutnje", min: "midjiide", din: "didjiide", sin: "sidjiide" }[p]);
  { const m = /^\s*(jeg|han|hun|vi|dere|de) har (?:helt )?rett\s*[.!]*\s*$/iu.exec(src); if (m) r = r.lrp(/^(\s*)(?:Mus|Sus|Mis|Dis|Sis) lea riekta/u, `$1${{ jeg: "Mun lean", han: "Son lea", hun: "Son lea", vi: "Mii leat", dere: "Dii lehpet", de: "Sii leat" }[m[1].toLowerCase()]} vuoigadis`); }
  if (/for et år siden/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(j|J)ahkái bealli(?: (mun|don|son|mii|dii|sii) (\p{L}+))?/u, (m, c, p, v) => `${c}agi dassái${p ? ` ${v} ${p}` : ""}`);
  if (/kind by nature/iu.ltx(src)) r = r.lrp(/ siivui luonddus/u, " siivos luonddus");
  // B170-365: nobody, no one, no + substantiivi, nothing: kielto säilyy
  if (/^\s*(?:nobody|no one|ingen) /iu.ltx(src)) {
    if (/^\s*Giige (?!ii |eai |in )/u.ltx(r)) { const q = nblKielto(r); if (q !== r) r = q.replace(/^(\s*)Giige/u, "$1Oktage").replace(/ beroš mu birra/u, " beroš mus"); }
    r = r.lrp(/^(\s*)Sus (ii|eai) /u, "$1Geasge $2 ");
    if (/^\s*no one does that|^\s*nobody does that/iu.ltx(src)) r = r.lrp(/^(\s*Oktage ii daga)(?=\s*[.!]*\s*$)/u, "$1 dan");
    { const m = /^\s*ingen (bor|bodde) (her|der)\s*[.!]*\s*$/iu.exec(src); if (m) r = `Oktage ii ${/^bor$/i.test(m[1]) ? "oro" : "orron"} ${/^her$/i.test(m[2]) ? "dáppe" : "doppe"}${(/[.!]+\s*$/.exec(r) || [""])[0]}`; }
  }
  if (/^\s*no (?!doubt|wonder|problem|matter|way|thanks|thank|longer|more|sooner|one|later)\p{L}+ (?:\p{L}+ )?(?:are|is|was|were|has|have|had|can|could|will|live|lives|lived|came|come|comes|went|\p{L}+ed)(?!\p{L})/iu.ltx(src) && !/(?:^|\s)(?:ii|eai|eaba|in|it|eat|haga)(?:\s|$)/iu.test(r)) r = nblKielto(r);
  if (/^\s*(?:nothing|ingenting) /iu.ltx(src)) r = r.lrp(/^(\s*)Maidege (?=ii )/u, "$1Mihkkege ").lrp(/^(\s*Mihkkege ii) bargga(?=\s*[.!]*\s*$)/u, "$1 doaimma");
  if (/say no(?!\p{L})/iu.ltx(src)) r = r.lrp(/ dadjat eaiggáduššat/u, " dadjat ii");
  // B170-355, -356, -358: lære meg; bare ett barn; Hils faren din; lang tid; lue på hodet; føler seg bra; gruer meg; ut som regn; Who did you call; hard; fine weather; light is on
  if (/også lære meg \p{L}+/iu.ltx(src)) r = /^\s*(?:jeg|nå vil jeg|i dag vil jeg) /iu.ltx(src) ? r.lrp(/ (?:oahpahit|oahppat) munnje /u, " oahppat ") : r.lrp(/ oahppat munnje /u, " oahpahit munnje ");
  if (/^\s*jeg har bare (?:ett|én|en) /iu.ltx(src)) r = r.lrp(/^(\s*)Mun lean dušše okta máná/u, "$1Mus lea dušše okta mánná");
  if (/^\s*hils \p{L}+ (?:din|di|ditt|dine)\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/^(\s*)Dearvvuođat (?=\p{L}+sat|\p{L}+t(?:\s*[.!]*\s*$))/u, "$1Muital dearvvuođaid ");
  if (/^\s*det tar (?:veldig |så )?lang tid/iu.ltx(src)) r = r.lrp(/^(\s*)Váldá (?:hui |nu )?guhkes áiggi/u, "$1Dat bistá guhká");
  if (/(?:på hodet|on (?:his|her|my|your|the) head)\s*[.!?]*\s*$/iu.ltx(src)) r = r.lrp(/ (gahpir|gahpira|čiehka|liidni)((?: \p{L}+)?) oaivvi alde(?=\s*[.!?]*\s*$)/u, " $1 oaivvis");
  if (/(?:^| )ser (?:veldig |så )?bra ut\s*[.!]*\s*$|(?:^| )looks? (?:very |so )?good\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/ orru buorre(?=\s*[.!]*\s*$)/u, " orru leamen buorre");
  if (/^\s*jeg gruer meg\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/^(\s*)Mun uvnnat mu/u, "$1Mun balan");
  if (/^\s*who (?:did|do|will) (?:you|he|she|they|we|i) (?:call|phone|ring)/iu.ltx(src)) r = r.lrp(/^(\s*)Gean /u, "$1Geasa ");
  if (/(?:^| )(?:work|works|worked|working|train|trains|trained) (?:very )?hard(?: |\s*[.!?]*\s*$)/iu.ltx(src)) r = r.lrp(/ garas(?=\s*[.!?]*\s*$)/u, " garrasit");
  if (/^\s*it(?: is|'s|’s) (?:fine|nice|good|lovely|beautiful) weather\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/^(\s*)Lea buorádat/u, "$1Lea čáppa dálki");
  if (/^\s*the (?:light|lights|lamp) (?:is|are) on\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/ lea alde(?=\s*[.!]*\s*$)/u, " buollá").lrp(/ leat alde(?=\s*[.!]*\s*$)/u, " bullet");
  // free = friddja; hjemmet mitt er lite = unni; my home is small = ruoktu; erotus = rátkin; om morgenen = iđđes; One ticket; one shop
  if (/(?<!\p{L})(?:are|is|am) (?:you|he|she|we|they|i) free\s*[?]|(?<!\p{L})(?:am|are|is) free (?:today|tomorrow|tonight|on \p{L}+)\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/ beastit(?=\s*(?:[.!?]|$| \p{L}+))/u, " friddja");
  if (/when are you free/iu.ltx(src)) r = r.lrp(/ beastit(?=\s*[.!?]*\s*$)/u, " friddja");
  if (/(?:hjemmet|huset|rommet) \p{L}+ er (?:veldig )?lite/iu.ltx(src)) r = r.lrp(/ lea (hui )?unnán(?=\s*[.!]*\s*$)/u, " lea $1unni");
  if (/(?:my|your|his|her|our|their) home is /iu.ltx(src)) r = r.lrp(/ ruoktot lea /u, " ruoktu lea ");
  if (/^\s*the (?:reindeer )?separation (?:starts|begins|started|began)/iu.ltx(src)) r = r.lrp(/^(\s*)Čuolddašupmi/u, "$1Rátkin");
  if (/skillingen/iu.ltx(src)) r = r.lrp(/ iđđedis(?!\p{L})/u, " iđđes");
  if (/reindeer[- ]fur (?:shoes|boots)/iu.ltx(src)) r = r.lrp(/ođđasa \[reindeer-fur\] gápmagiid/iu, "ođđa nuvttohiid").lrp(/\[reindeer-fur\] gápmagiid/iu, "nuvttohiid").lrp(/\[reindeer-fur\] gápmagat/iu, "nuvttohat");
  if (/there is (?:only )?one \p{L}+ in /iu.ltx(src)) r = r.lrp(/^(\s*\p{L}+ lea) (?!okta|dušše)(\p{L}+)(?=\s*[.!]*\s*$)/u, "$1 okta $2");
  if (/^\s*one ticket,? please/iu.ltx(src)) r = r.lrp(/^(\s*)Sáhkkot/u, "$1Okta bileahtta");
  if (/^\s*(?:en|én) billett,? takk/iu.ltx(src)) r = r.lrp(/^(\s*)Bileahtta/u, "$1Okta bileahtta");
  // Jeg blir en uke = bázán; How long are you staying = Man guhká don bázát; besto prøven, passed the test = cevzen; åpent til seks; Du har rett
  if (/^\s*jeg blir (?:her )?(?:i )?(?:en|to|tre) (?:uker?|dag|dager|måned|måneder)/iu.ltx(src)) r = r.lrp(/(?<!\p{L})šattan(?= (?:dáppe )?(?:vahku|guokte|golbma|beaivvi|mánu))/u, "bázán");
  if (/^\s*how long (?:are|will) you (?:be )?stay/iu.ltx(src)) r = r.lrp(/Man guhká don leat báhcit/u, "Man guhká don bázát");
  if (/(?:pass(?:ed|es)? (?:the|my|his|her|an|a) (?:test|exam|driving test)|besto (?:prøven|eksamen|testen|førerprøven)|består? (?:prøven|eksamen|testen))/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(?:vássit|nagodin|čađahin|mannen) (?=iskosa|geahččaleami|eksámena)/u, "cevzen ").lrp(/(?<!\p{L})(?:nagodii|čađahii|vássá|vásii|manai) (?=iskosa|geahččaleami|eksámena)/u, "cevzzii ");
  if (/(?:åpen|åpent|open) (?:til|until|till) (?:klokka )?(?:\p{L}+|\d+)\s*[.!?]*\s*$/iu.ltx(src)) r = r.lrp(/ rabas (okta|guokte|golbma|njeallje|vihtta|guhtta|čieža|gávcci|ovcci|logi)(?=\s*[.!?]*\s*$)/u, (m, t) => ` rabas diibmu ${{ okta: "ovtta", guokte: "guovtti", golbma: "golmma", njeallje: "njealji", vihtta: "viđa", guhtta: "guđa", "čieža": "čieža", "gávcci": "gávcci", ovcci: "ovcci", logi: "logi" }[t]} rádjái`);
  if (/^\s*du har (?:helt )?rett\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/^(\s*)Dus lea riekta/u, "$1Don leat vuoigadis");
  if (/^\s*(?:det ordner seg|det går bra|everything will be (?:all right|fine|ok|okay))\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/^(\s*)(?:Njuolgá|Visot lea ortnegis|Buot lea ortnegis)/u, "$1Buot ordnašuvvá");
  if (/^\s*(?:fisken|the fish) (?:steker|is frying|fries)/iu.ltx(src)) r = r.lrp(/ (?:bassá|steike) /u, " bassoda ");
  if (/vegetarian food/iu.ltx(src)) r = r.lrp(/šaddoborri biebmu/u, "vegetárabiebmu");
  if (/^\s*add (?:some |the )?salt/iu.ltx(src)) r = r.lrp(/Lasiha sálti/u, "Lasit sáltti");
  if (/bøkene deres|bøkene dere har/iu.ltx(src) && /^\s*åpne/iu.ltx(src)) r = r.lrp(/^(\s*)Sin raba girjjiid/u, "$1Rahpet iežadet girjjiid");
  if (/ta med (?:en |deg )?paraply/iu.ltx(src)) r = r.lrp(/Váldde arvesujiin/u, "Váldde arvesuoji mielde");
  if (/(?:snowmobile|skuter|snøscooter)\s?(?:trail|track|route|løyp)/iu.ltx(src)) r = r.lrp(/Muohtaskohter luodda/u, "Skohterluodda").lrp(/muohtaskohter luodda/u, "skohterluodda");
  if (/chop(?:ped)? (?:fire)?wood|chopped firewood/iu.ltx(src)) r = r.lrp(/(čuola\p{L}+|čuohp\p{L}+) muora(?!\p{L})/u, "$1 muoraid");
  // setting the table = govččat; in the evenings = eahkediid; mending nets, reparerer garn = divvu firpmiid; språkkurs = giellakursa
  if (/(?:set|sets|setting) the table/iu.ltx(src)) r = r.lrp(/(?<!\p{L})evttoh(an|at|a|it|ehpet|in|ii) beavddi/u, (m, e) => ({ an: "govččan", at: "govččat", a: "govččá", it: "govččat", ehpet: "govččabehtet", in: "govččan", ii: "govččai" }[e]) + " beavddi");
  if (/in the evenings|om kveldene/iu.ltx(src)) r = r.lrp(/ eahkediin(?!\p{L})/u, " eahkediid");
  if (/(?:mend|repair|fix|reparer|bøt)\p{L}* (?:the |fishing )?(?:nets|garn|garna|garnene|fiskegarn)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})buorida fierpmi/u, "divvu firpmiid").lrp(/(?<!\p{L})(divvu\p{L}*|divun|divut) fierpmi(?!\p{L})/u, "$1 firpmiid");
  if (/språkkurs/iu.ltx(src) && !/samiskkurs|samisk/iu.ltx(src)) r = r.lrp(/Sámegielkursa/u, "Giellakursa").lrp(/sámegielkurs/u, "giellakurs");
  if (/(?:rubbish|garbage|trash) must be taken out|søpla må ut/iu.ltx(src)) r = r.lrp(/Ruska ferte (?:dolvojuvvot )?olggos/u, "Ruskkaid galgá doalvut olggos");
  // enn det der, than that one = go duot; Begge har rett = vuoigadis; Noen liker kaffe, andre te; over elva på brua; så gikk vi og la oss
  if (/(?:enn den der|enn det der|than that one|than that)\s*[.!?]*\s*$/iu.ltx(src)) r = r.lrp(/ go (?:diet|dat duot|dat)(?=\s*[.!?]*\s*$)/u, " go duot");
  if (/^\s*(?:begge (?:to )?har rett|both (?:of them )?are right|they are both right)/iu.ltx(src)) r = r.lrp(/^(\s*)(?:Guktot|Goappašagat|Soai) leat riekta/u, "$1Goappašagat leat vuoigadis");
  if (/^\s*(?:noen|some)(?: people)? likes? /iu.ltx(src) && /, (?:and )?(?:andre|others) (?:te|tea)\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/^(\s*)Muhtun liiko /u, "$1Muhtumat liikojit ").lrp(/, (?:eará|earis|earát) deadja/u, ", earát dedjii");
  if (/(?:på brua|on the bridge|across the bridge)\s*[.!]*\s*$/iu.ltx(src) && /(?:gikk|går|walk|walked|went)(?!\p{L})/iu.ltx(src) && / badjel /u.ltx(r)) r = r.lrp(/ (?:šaldái|šalddis)(?=\s*[.!]*\s*$)/u, " šalddi mielde");
  if (/(?:og la oss|and (?:then )?went to bed)\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/ ja(?: de| go)? (?:mii manaimet ja divttiimet|manai seŋgii|manaimet seŋgii|mii manaimet seŋgii)/u, " ja de manaimet seŋgii");
  if (/favou?rite food/iu.ltx(src)) r = r.lrp(/jiellat biebmu/u, "jiellatbiebmu");
  // B170-246: De gamle svarte hundene = Boares čáhppes beatnagat (ei Sii); B170-260: Det er samiske ord = Leat
  if (/(?<!\p{L})de (?:to |tre |fire )?gamle (?:\p{L}+e )+\p{L}+ne(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})Sii boares /u, "Boares ").lrp(/(?<!\p{L})sii boares /u, "boares ");
  if (/(?<!\p{L})gamle (?:samiske|norske|finske|svenske)(?!\p{L})/iu.ltx(src)) r = r.lrp(/Šliippár /u, "Boares ").lrp(/šliippár /u, "boares ").lrp(/ boarrásat (?=(?:sámi|norgga|suopmelaš|ruoŧa) )/u, " boares ");
  if (/^\s*(?:(?:er|var) )?(?:det|dette)(?: er| var)?(?: ikke| bare| også)? (?:\p{L}+e )?samiske \p{L}+\s*[.!?]*\s*$/iu.ltx(src) && /sámi \p{L}+(?:t)(?=\s*[.!?]*\s*$)/u.ltx(r)) r = r.lrp(/^(\s*)Lea(go)? /u, (m, a, g) => a + (g ? "Leatgo " : "Leat ")).lrp(/^(\s*)Lei(go)? /u, (m, a, g) => a + (g ? "Ledjego " : "Ledje ")).lrp(/^(\s*)Ii leat /u, "$1Eai leat ").lrp(/^(\s*)Ii lean /u, "$1Eai lean ").lrp(/^(\s*)(Dat|Dát) lea /u, "$1$2 leat ").lrp(/^(\s*)(Dat|Dát) lei /u, "$1$2 ledje ");
  if (/gamle samiske \p{L}+(?:ene|a) er /iu.ltx(src)) r = r.lrp(/^(\s*Boares sámi \p{L}+t) lea /u, "$1 leat ");
  // noe større, anything cheaper = mihkke(ge) stuorit, hálbbit; "hund" på samisk = "beana"; veden; oahpahit; filmma
  { const c = /(?<!\p{L})(?:noe|something|anything) (bigger|larger|større|smaller|mindre|cheaper|billigere|better|bedre)\s*[.!?]*\s*$/iu.lex(src); if (c) { const k = { bigger: "stuorit", larger: "stuorit", "større": "stuorit", smaller: "unnit", mindre: "unnit", cheaper: "hálbbit", billigere: "hálbbit", better: "buoret", bedre: "buoret" }[c[1].toLowerCase()]; r = r.lrp(/(?<!\p{L})(?:juogage|mihkkege|mihkke|juoga) \p{L}+(?=\s*[.!?]*\s*$)/u, (m) => (/\?/.ltx(src) ? "mihkkege " : "juoga ") + k); } }
  if (/^\s*(?:hvordan sier (?:man|du|vi)|hva heter|how do (?:you|we|i) say) ["“”«'‘]/iu.ltx(src)) r = r.lrp(/(["“”«»'‘’]) ?(\p{L}+) ?(["“”«»'‘’])/u, (m, a, x, b) => a + ({ beatnaga: "beana", viesu: "viessu", guoli: "guolli", bussá: "bussá", girjji: "girji", biilla: "biila", "čázi": "čáhci", bohcco: "boazu", "eatni": "eadni", "áhči": "áhčči", "máná": "mánná", nieidda: "nieida", gándda: "gánda", "láibbi": "láibi", ustiba: "ustit", "muohttaga": "muohta", "beaivvi": "beaivi", "giela": "giella" }[x] || x) + b);
  if (/(?<!\p{L})(?:veden|firewood)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})([Mm])uorra (lea|lei) (njuoskkas|goikkis|nohkan|lossat)/u, (m, a, v, x) => `${a}uorat ${v === "lea" ? "leat" : "ledje"} ${{ njuoskkas: "njuoskasat", goikkis: "goikásat", nohkan: "nohkan", lossat: "lossadat" }[x]}`);
  if (/(?:kan|kunne|vil|vi?l? ?du|skal|må) (?:\p{L}+ )?lære (?:meg|deg|oss|dere|dem|ham|henne|barna|barnet)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})oahppat(?= (?:mu|du|su|min|din|sin|munnje|dutnje|sutnje|midjiide|didjiide|sidjiide|mánáid|máná)(?!\p{L}))/u, "oahpahit");
  if (/^\s*la oss se /iu.ltx(src)) r = r.lrp(/^(\s*)Oidnot (?=\p{L})/u, "$1Gehččot ");
  if (/^\s*(?:the|my|his|her|our) work (?:is|was) hard\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/ garas(?=\s*[.!]*\s*$)/u, " lossat");
  if (/forsvunnet|forsvunne/iu.ltx(src)) r = r.lrp(/(?<!\p{L})jávkadan (?=\p{L}+a(?:\s*[.!?]|$| ))/u, "jávkan ");
  // Arkilauseita: lukter vondt, samme som deg, over natten, gift med en lærer, merker kalver, leken er brukket
  if (/(?:lukter|luktet|smells?|smelled) (?:vondt|dårlig|ille|bad|awful|terrible)/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(?:hakso|haksá) (?:bávččas|fuotni|heittot|bahás|issoras|hirbmat)(?!\p{L})/u, "hakso bahá");
  if (/(?:the same as|det samme som|samme som) (?:you|deg|du)\s*[.!?]*\s*$/iu.ltx(src)) { r = r.lrp(/dan seamma dunin/u, "seamma go don").lrp(/seammá mii don/u, "seamma go don"); if (/^\s*(?:i['’]ll have|i will have|i['’]ll take|can i have) /iu.ltx(src)) r = r.lrp(/^(\s*)Mus lea /u, "$1Mun válddán "); }
  if (/(?:stay|staying|stayed) the night|(?:over natt[ae]n?)/iu.ltx(src) && /(?:stay|blir|bli|ble|overnatt)/iu.ltx(src)) r = r.lrp(/(?<!\p{L})Šattatgo( \p{L}+)? ija badjel/u, "Bázátgo$1 idjii").lrp(/(Báz\p{L}+(?: \p{L}+)?) ija(?= |[.!?]|$)/u, "$1 idjii");
  if (/married to a? ?(?:teacher|doctor|sámi|sami|nurse|fisherman|farmer)/iu.ltx(src)) r = r.lrp(/náitalan (oahpaheaddjái|doaktárii|sápmelažžii|buohccedivššárii|guolásteaddjái)/u, (m, x) => "náitalan " + ({ "oahpaheaddjái": "oahpaheddjiin", "doaktárii": "doaktáriin", "sápmelažžii": "sápmelaččain", "buohccedivššárii": "buohccedivššáriin", "guolásteaddjái": "guolásteddjiin" })[x]);
  if (/(?:^|\s)marks? (?:reindeer )?(?:calves|calf)/iu.ltx(src)) r = r.lrp(/(?<!\p{L})merkot(?= misiid)/u, "merkejit");
  if (/(?:leg|arm|foot|finger|hand) is broken/iu.ltx(src)) r = r.lrp(/cuvkejuvvon/u, "doddjon");
  if (/(?:go out|gå ut|går ut) (?:and|og) (?:play|leke)/iu.ltx(src)) r = r.lrp(/olggos ja stohkosa/u, "olggos stoahkat");
  if (/^\s*good luck (?:on|with) (?:your|the) (?:trip|journey)/iu.ltx(src)) r = r.lrp(/^(\s*)[^!.?]+/u, "$1Lihkku mátkái");
  // B170-329: kiellon jälkeenkin omistaja on tekijä itse (In gávnna iežan girjji); ei postposition edellä eikä sivulauseessa
  r = r.lrp(/(?<!\p{L})(in|it|eat|ehpet)((?: (?!ahte|go|gos|gosa|goas|mo|gii|geat|mii|mat|maid|manne|jus|vai|ja|muhto|iige|inge)\p{L}+){1,3}) (mu|du|min|din) (?!(?:lusa|luhtte|haga|dihte|birra|ovddas|ovdii|mielde|maŋis|maŋŋái|bálddas|bokte|ektui|vuostá|badjel|duohkai|mielas|eadni|áhčči)(?!\p{L}))(?=\p{L}{3})/giu, (m, a, b, c) => (({ __proto__: null, in: "mu", it: "du", eat: "min", ehpet: "din" })[a.toLowerCase()] === c ? `${a}${b} ${{ mu: "iežan", du: "iežat", min: "iežamet", din: "iežadet" }[c]} ` : m));
  // B170-332: okta minuhta (objekti) = ovtta; B170-333: in livčče, juolggit bávččastit, Viessu ii leat unni
  r = r.lrp(/(?<!\p{L})okta (?=(?:minuhta|diimmu|vahku|beaivvi|jagi|mánu|sekundda|geardde)(?!\p{L}))/gu, "ovtta ");
  r = r.lrp(/(?<!\p{L})((?:in|it|ii|ean|eahppi|eaba|eat|ehpet|eai)(?: \p{L}+)?) livččii(?!\p{L})/giu, "$1 livčče");
  r = r.lrp(/(?<!\p{L})((?:juolggit|gieđat|čalmmit|bealjit|suorpmat|bánit) )(?:bávččasta|bávččasteaba)(?!\p{L})/gu, "$1bávččastit");
  if (/ ikke (?:så |veldig |særlig )?(?:lite|liten|små)\s*[.!?]?\s*$/iu.ltx(src) && /^\s*(?:\p{L}+(?:et|en|a)|det|den) (?:er|var) /iu.ltx(src) && !/^\s*det /iu.ltx(src)) r = r.lrp(/(?<!\p{L})unnán(?=\s*[.!?]?\s*$)/u, "unni");
  if (/^\s*(?:the )?seals /iu.ltx(src)) r = r.lrp(/(?<!\p{L})[Nn]jurjot borrá(?!\p{L})/u, (m) => m.slice(0, 8) + "borret");
  // B170-326: fant noe på veien = geainnus (ei ovddas); B170-324: Watch out for X = Várut + lokatiivi
  if (/ på veien\s*[.!?]*\s*$/iu.ltx(src)) r = r.lrp(/(?<!\p{L})ovddas(\s*[.!?]*\s*)$/u, "geainnus$1");
  // Is breakfast included? = Leago iđitborramuš mielde; Where can I park? = Gos mun sáhtán parkeret (ei puisto)
  if (/(?<!\p{L})(?:included|inkludert)\s*[.?!]/iu.ltx(src)) r = r.lrp(/ (?:fátmmastuvvon|sisttisdollojuvvon)(?=\s*[.?!]*\s*$)/u, " mielde");
  if (/(?<!\p{L})(?:can|could|may|to|cannot|can['’]t) (?:(?:i|we|you|he|she|they) )?park(?!\p{L})(?! is)/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(sáh\p{L}+|oaččo\p{L}*) párkka(?!\p{L})/u, "$1 parkeret");
  if (/hungry and .*thirsty/iu.ltx(src)) r = r.lrp(/ ja (mun|don|son|mii|sii|dii) (lean|leat|lea|lehpet|ledjen|ledjet|lei|leimmet|leidde|ledje) [^\s\p{L}]*thirsty[^\s\p{L}.!?]*/iu, (m, p, v) => ` ja ${{ mun: "mus", don: "dus", son: "sus", mii: "mis", dii: "dis", sii: "sis" }[p.toLowerCase()]} ${/^le[aeh]/.ltx(v) && !/^ledj/.ltx(v) ? "lea" : "lei"} goiku`);
  // B170-319: What does it look / taste / smell like; sää ja-sanan jälkeen; vanhempi
  { const m = /^\s*(?:and |but |so )?what (?:(?:does|do|did) (?=\S+ (?:look|taste|smell|sound|feel) )|(?:is|was|are) (?=\S+ like))(it|this|that|he|she|they) ?(look|taste|smell|sound|feel)? like\s*(?=\?)/iu.lex(src), n = /^\s*hvordan (ser|smaker|lukter|føles|høres) (det|dette|han|hun|den) ?(ut)?\s*(?=\?)/iu.lex(src);
    const v = m ? (m[2] || "").toLowerCase() : n ? { ser: "look", smaker: "taste", lukter: "smell", "føles": "feel", "høres": "sound" }[n[1].toLowerCase()] : null, who = (m ? m[1] : n ? n[2] : "").toLowerCase(), S = { __proto__: null, it: "dat", that: "dat", this: "dát", det: "dat", den: "dat", dette: "dát", he: "son", she: "son", han: "son", hun: "son" }[who], past = m && /^\s*(?:and |but |so )?what (?:did|was) /iu.ltx(src);
    if (S && !past && !(n && v === "look" && !n[3])) { const q = v === "look" ? `Makkár ${S} lea oaidnit?` : v === "taste" ? `Mo ${S} njaddá?` : v === "smell" ? `Mo ${S} hakso?` : v === "feel" ? `Mo ${S} orru?` : !v ? `Makkár ${S} lea?` : ""; if (q) return q; } }
  if (/(?:og|and) (?:det |it )?(?:blåser|snør|regner|is snowing|is raining|is windy|windy|snows|rains)(?!\p{L})/iu.ltx(src)) {
    const N = /og (?:det )?blåser|and (?:it is |it['’]s )?windy/iu.ltx(src) ? "bieggá" : "";
    r = r.lrp(/(?<= ja )(?:dan )?(?:bossut|bossu|biekkus)(?=\s*(?:[.,!?]|$)| )/u, N || "bieggá").lrp(/(?<= ja )(?:dan )?muohttit(?=\s*(?:[.,!?]|$)| )/u, "muohttá").lrp(/(?<= ja )(?:dan )?(?:rehkenastit|arvit)(?=\s*(?:[.,!?]|$)| )/u, "arvá");
  }
  if (/^\s*what (?:(?:is|are|was|were) .+|(?:does|do|did) .+ look) like\s*\?/iu.ltx(src)) r = r.lrp(/^(\s*)Mii ((?:\p{L}+ ){2,5})liikot(?=\s*\?)/u, (m0, sp, x) => {
    const a = x.trim().split(" "), k = a.findIndex((y) => /^(?:lea|leat|lei|ledje|lean|lehpet|leimmet|leidde|ledjen|ledjet)$/.ltx(y)); if (k < 0) return m0;
    const v = a.splice(k, 1)[0]; return `${sp}Makkár ${a.join(" ")} ${v}`; });
  // What does the house look like? = Makkár viessu lea oaidnit (nblHarvinaiset: What is the house like + merkki); … taste = Mo … njaddá
  if (/^\s*what (?:do|does|did) .+ look like\s*\?/iu.ltx(src) || /^\s*hvordan (?:ser|så) .+ ut\s*\?/iu.ltx(src)) r = r.lrp(/^(\s*Makkár(?: \p{L}+){1,4} (?:lea|leat|lei|ledje|lean|lehpet|ledjen|ledjet))(?=\s*\?)/u, "$1 oaidnit");
  if (/^\s*(?:hvordan smak(?:er|te)|how (?:does|did) .+ taste)(?!\p{L})/iu.ltx(src) || /^\s*what (?:does|did) .+ taste like/iu.ltx(src)) r = r.lrp(/^(\s*Mo) (?:njaddá|máistá|máisto) ([^?]+?)(?=\s*\?)/u, "$1 $2 njaddá").lrp(/^(\s*Mo [^?]+?) (?:máistá|máisto)(?=\s*\?)/u, "$1 njaddá");
  // Det var kaldt og det blåste / snødde, It was cold and it rained: mennyt aika (arvi on substantiivi)
  if (/(?:og|and) (?:det |it )?(?:blåste|snødde|regnet|rained|snowed)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<= ja )(?:dan )?(?:bossut|bossu)(?!\p{L})/u, "biekkai").lrp(/(?<= ja )(?:dan )?muohttit(?!\p{L})/u, "muhtii").lrp(/(?<= ja )(?:dan )?(?:rehkenastit|arvit|arvi)(?!\p{L})/u, "arvvii");
  if (/^\s*det blåser og (?:det )?(?:regner|snør)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*)Bossu(?= ja )/u, "$1Bieggá");
  r = r.lrp(/(?<!\p{L})boarrásabbo(?!\p{L})/u, "boarráseabbo");
  if (/^(?:the )?s[aá]mi people(?!\p{L})/iu.ltx(src.trim())) r = r.lrp(/^(\s*)Sápmelaččat olbmot(?= )/u, "$1Sápmelaččat");
  // Molemmat, kukin, useimmat
  if (/^\s*(?:both of them|begge(?: to)?) (?!of |barna|og )\p{L}+/iu.ltx(src)) r = r.lrp(/^(\s*)(?:Guktot sis|Goappašat(?: guokte)?) (\p{L}+)/u, (m, a, v) => `${a}Goappašagat ${nblMonikko(v)}`);
  if (/^\s*(?:hver av dere|each of you)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*)Juohke dus /u, "$1Juohke dis ").lrp(/^(\s*Juohke dis )oažžubehtet(?!\p{L})/u, "$1oažžu");
  if (/^\s*(?:each of (?:you|us|them)|hver av (?:oss|dere|dem)) (?:gets?|got|får|fikk) (?:one|en|ei|et)\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/(?<=(?:oažžu|oaččui) )okta(?!\p{L})/u, "ovtta");
  if (/^\s*most of the people(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*)Eatnat olbmuin(?!\p{L})/u, "$1Eanaš olbmot");
  if (/^\s*most of them \p{Ll}+/iu.ltx(src)) r = r.lrp(/^(\s*)Eatnat sis (\p{L}+)/u, (m, a, v) => `${a}Eatnašat sis ${nblMonikko(v)}`);
  if (/^\s*de fleste \p{Ll}+\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/^(\s*)(?:Eanas|Eatnasat|Eatnašat) (\p{L}+)/u, (m, a, v) => `${a}Eatnašat ${nblMonikko(v)}`);
  if (/(?<!\p{L})midt på natt[ae]n?(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})([Gg])uovdu idja(?!\p{L})/u, "$1uovdu ija");
  if (/(?<!\p{L})(?:ved midnatt|at midnight)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})([Gg])askaija(?:s| bálddas| báldii)(?!\p{L})/u, "$1askaija áigge");
  return r;
}
function nblRecase(w, from, to) {
  try {
    const x = all(`SELECT p.word_id AS id, t.tag AS tag FROM paradigms p JOIN dictionary d ON d.id = p.word_id JOIN tags t ON t.id = p.tag_id WHERE p.surface = ? AND d.pos = 'N' AND t.tag IN (${from.map(() => "?").join(",")})${/^SGA|^PLA/.ltx(to) ? " ORDER BY length(d.sme_lemma), d.sme_lemma LIKE '%e', d.id" : ""} LIMIT 6`, [w, ...from])[0];
    const y = x && loadWord(x.id).paradigm.get(to === "SG" ? "Sg+Gen" : to === "SGA" ? "Sg+Acc" : to === "PLA" ? "Pl+Acc" : x.tag.slice(0, 3) + to), f = Array.isArray(y) ? y[0] : y;
    return typeof f === "string" ? f : f?.surface || "";
  } catch (e) { return ""; }
}
const low9 = (x) => String(x || "").toLowerCase();
function nblBothFix(r, src) {
  // Derfor var Biret redd: nimi on tekijä, ei ballat-verbin kohde (B170-273)
  { const m = NBL_SRC !== "eng" && /(?<!\p{L})(?:er|var) (\p{Lu}\p{Ll}+)(?: ikke)? redd(?!\p{L})/u.lex(String(src || "")); if (m && lauseNameId(m[1])) r = String(r).lrp(/(?<!\p{L})(ballá|balai|bala|ballan) \p{Lu}\p{L}+/u, (x, v) => `${v} ${m[1]}`); }
  // gode vennene (illatiivi) = buriid ustibiidda
  r = r.lrp(/(?<!\p{L})(b|B)uorre (\p{L}+(?:ide|iidda|idda))(?!\p{L})/gu, (m, b, w) => (nblRecase(w, ["Pl+Ill"], "Nom") ? `${b}uriid ${w}` : m));
  { const q = /^\s*(some |the |these )?young people(?!\p{L})/iu.lex(src); if (q) r = r.lrp(/^Ollu nuorain(?!\p{L})/u, "Nuorain").lrp(/^Ollu nuorat(?!\p{L})/u, /some/i.ltx(q[1] || "") ? "Muhtun nuorat" : /these/i.ltx(q[1] || "") ? "Dát nuorat" : "Nuorat"); }
  r = nblSaaja(r, src);
  // My legs hurt = Mu juolggit bávččastit (ei loukkaavat; B170-296)
  if (/(?<!\p{L})(?:legs|feet|hands|eyes|ears|teeth|knees|arms|fingers|toes|shoulders|muscles) (?:really )?hurt(?=\s*[.!]?\s*$)/iu.ltx(src)) r = r.lrp(/bávččagahttet(?!\p{L})/u, "bávččastit").lrp(/bávččagahtte(?:ba)?(?!\p{L})/u, "bávččasteaba");
  // Takk for boka = Giitu girjji ovddas (tekstit: giitu + genetiivi + ovddas; ei illatiivi)
  if (/^\s*(?:(?:tusen |mange |hjertelig )?takk|thanks|thank you)(?: so much| very much| a lot)? for (?!at(?!\p{L})|\p{L}+ing \p{L})/iu.ltx(src)) r = r.lrp(/^((?:\p{L}+ )?[Gg]iitu )((?:\p{L}+ ){0,2}?)(\p{L}+)(?=\s*[.!]?\s*$)/u, (m, a, x, w) => { const f = nblRecase(w, ["Sg+Ill", "Pl+Ill"], "Gen"); return f ? `${a}${x}${f} ovddas` : m; });
  if (/^\s*(?:this|that|it) means (?:big|great|many|new|more|small|a|an|the)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^((?:(?:Dát|Dat) )?mearkkaša (?:\p{L}+ )*?)(\p{L}+)(?=\s*[.!]?\s*$)/iu, (m, a, w) => { const f = nblRecase(w, ["Sg+Nom", "Pl+Nom"], "Acc"); return f ? a + f : m; });
  // Hadde jeg visst det (yksin, toive): Livččen mun diehtán dan; heter noe annet = namma lea juoga eará
  if (/^\s*(?:hadde|had) (?:jeg|du|han|hun|vi|dere|de|i|you|he|she|we|they) (?!to )\p{L}[^,?]*$/iu.ltx(src)) r = r.lrp(/^(\s*)(Ledjen|Ledjet|Lei|Leimmet|Leiddet|Ledje)(?!\p{L})/u, (m, a, v) => a + { Ledjen: "Livččen", Ledjet: "Livččet", Lei: "Livččii", Leimmet: "Livččiimet", Leiddet: "Livččiidet", Ledje: "Livčče" }[v]);
  if (/ noe annet/iu.ltx(src)) r = r.lrp(/Zqannet/gu, "juoga eará");
  // Yötestin löydöt (29.12.): visst det = diehtán dan, siirtää päivään, X buohta, earret du
  if (/(?<!\p{L})hadde (?:(?:jeg|du|han|hun|vi|dere|de) )?visst (?:det|dette|at|hva|hvor|hvem|om)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})([mds])(us|is) (livččii|lei) vissa(?!\p{L})/giu, (m, a, b, v) => { const k = low9(a) + b.toLowerCase(), i = ["mus", "dus", "sus", "mis", "dis", "sis"].indexOf(k), q = ["mun", "don", "son", "mii", "dii", "sii"][i], f = (/^lei$/i.ltx(v) ? ["ledjen", "ledjet", "lei", "leimmet", "leiddet", "ledje"] : ["livččen", "livččet", "livččii", "livččiimet", "livččiidet", "livčče"])[i]; return `${/^\p{Lu}/u.test(a) ? q[0].toUpperCase() + q.slice(1) : q} ${f} diehtán`; });
  if (/(?<!\p{L})(?:flyttet|flytta|utsatt|utsettes|flyttes) til (?:man|tirs|ons|tors|fre|lør|søn)dag(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(vuossárgga|maŋŋebárgga|gaskavahku|duorastaga|bearjadaga|lávvordaga|sotnabeaivvi) rádjái(?!\p{L})/gu, (m, d) => ({ "vuossárgga": "vuossárgii", "maŋŋebárgga": "maŋŋebárgii", gaskavahku: "gaskavahkkui", duorastaga: "duorastahkii", bearjadaga: "bearjadahkii", "lávvordaga": "lávvordahkii", sotnabeaivvi: "sotnabeaivái" }[d]));
  if (/(?<!\p{L})overfor (?:\p{L}+ )?\p{L}+\s*(?:[.,!?]|$)/iu.ltx(src)) r = r.lrp(/(?<!\p{L})buohta ((?:(?:mu|du|su|min|din|sin|boares|ođđa) )?\p{L}+)(?=\s*(?:[.,!?]|$))/u, "$1 buohta");
  if (/^\s*never leave (?!\p{L}+s )/iu.ltx(src)) r = r.lrp(/^(\s*)Goass[ei]ge ii guođe(?!\p{L})/u, "$1Ale goassege guođe");
  if (/(?<!\p{L})for lite ved(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(lea|lei) menddo unnán(?=\s*(?:[.,!?]|$))/u, (m, v) => `${v === "lei" ? "ledje" : "leat"} menddo unnán muorat`);
  { const e9 = /^\s*(?:nobody|no one) (?:but|except) (me|you|him|her|us|them)(?!\p{L})/iu.lex(src); if (e9) r = r.lrp(/^(\s*)Oktage(?= ii)/u, `$1Oktage earret ${{ me: "mu", you: "du", him: "su", her: "su", us: "min", them: "sin" }[low9(e9[1])]}`); }
  if (/^\s*(?:(?:please|vær så snill og) )?(?:eat|spis) (?:before|før)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*)Borrá(?= ovdal)/u, "$1Bora");
  r = r.lrp(/(?<!\p{L})Kina birra(?!\p{L})/gu, "Kiinná birra");
  if (/(?<!\p{L})(?:both (?!of)[^.!?]+ and|både [^.!?]+ og)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(?:guktot|goappašat)(?= \p{L}+(?: \p{L}+)? ja )/u, "sihke");
  if (/(?<!\p{L})(?:how|hvor) \p{L}+ (?:it is|det er)(?!\p{L})/iu.ltx(src)) r = r.lrp(/((?<!\p{L})man \p{L}+) leat(?=\s*(?:[.,!?]|$))/u, "$1 lea");
  if (/(?:(?<!\p{L})(?:am|is|are) (?:not )?supposed|(?<!\p{L})(?:am|is|are) (?:i|you|he|she|we|they) (?:not )?supposed|['’](?:m|s|re) (?:not )?supposed) to/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(i[nt]|ii|eat|ehpet|eai)((?: \p{L}+)?) galgan(?!\p{L})/giu, "$1$2 galggaše").lrp(/(?<!\p{L})(g)(algen|alget|algai|algaimet|algaidet|alge|algga\p{L}*|algge\p{L}*)(?!\p{L})/giu, (m, g, e) => { const go = /go$/.ltx(m) ? "go" : "", w = String.prototype.toLowerCase.call(go ? m.slice(0, -2) : m), f = { galgen: "galggašin", galget: "galggašit", galggai: "galggašii", galggaimet: "galggašeimmet", galggaidet: "galggašeiddet", galge: "galggaše", galggaiga: "galggašeigga" }[w]; return f ? g + f.slice(1) + go : m; });
  if (/(?<!\p{L})vil (?:(?:jeg|du|han|hun|dere|de) )?(?:gjerne )?ha (?:en|ei|et) [^.!?]*til(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})([dD])árbbaš(?=(?:an|at|a|it|ehpet|eahppi)(?:go)?(?!\p{L}))/gu, (m, c) => (c === "D" ? "Háliid" : "háliid"));
  if (/\?\s*$/.ltx(src)) r = r.lrp(/^(\s*)(Sáhttá|Diehtá|Sáhtii|Háliida) giige(?!\p{L})/u, "$1$2go giige");
  if (/(?<!\p{L})who (?:you|he|she|they|we|i) (?:are|is|am|was|were)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})maid (?=(?:mun|don|son|mii|dii|sii) (?:lea|leat|lean|lei|ledjen|ledjet|ledje)(?!\p{L}))/gu, "gii ");
  { const im = /^\s*(heng|hang|start|tilsett|charge|slett|change(?= (?:(?:the|my|your|a) )?(?:tyre|tire|batter|wheel|light|bulb))|legg ved|sag av|saw|hammer)(?!\p{L})/iu.lex(src); if (im) r = r.lrp(/^(\s*)(?:Oastte|Oasttes|Heaŋgá|Heaŋggas)(?!\p{L})/u, `$1${{ heng: "Heŋge", hang: "Heŋge", start: "Vuolggat", tilsett: "Lasit", charge: "Ládde", slett: "Jávkat", change: "Molsso", "legg ved": "Lavtte", "sag av": "Sahá", saw: "Sahá", hammer: "Časkke" }[im[1].toLowerCase()]}`); }
  if (/^\s*start (?:the|my|your) (?:\p{L}+ )?(?:car|engine|motor|machine|computer|dishwasher|boat|snowmobile)/iu.ltx(src)) r = r.lrp(/^(\s*)Álggat(?!\p{L})/u, "$1Vuolggat");
  if (/(?<!\p{L})i (?:to|tre|fire|fem|seks|sju|åtte|ni|ti|\d+) netter(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})ijas(?!\p{L})/u, "ija");
  if (/(?<!\p{L})(?:går|gikk) det (?:bra|godt|fint)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(manná(?:go)?|manai(?:go)?) buorre(?!\p{L})/iu, "$1 bures");
  r = r.lrp(/(?<!\p{L})([Mm])aŋimus unnán (?=(?:jagit|beaivvit|vahkut|mánut)(?!\p{L}))/gu, "$1aŋimuš ");
  r = r.lrp(/(?<!\p{L})(lea|lei|leat|ledje) badjelis ((?:\p{L}+ )?)(\p{L}+iid)(?!\p{L})/gu, (m, v, a, w) => { const f = nblRecase(w, ["Pl+Acc"], "Nom"); return f ? `${/^l(?:ea|eat)$/.ltx(v) ? "leat" : "ledje"} badjelis ${a}${f}` : m; });
  if (/^\s*vil \p{L}+ ha (?:svart|is|mer svart)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<=^Háliid[^.!?]*) (?:leat|lea|lehpet)(?= čáhppes )/u, "");
  r = r.lrp(/(?<=^Háliid[^.!?]*) (?:leat|lean|lea|lehpet|leahppi|leaba) lákcajieŋa(?!\p{L})/u, " lákcajieŋa");
  if (/(?<!\p{L})(?:angry|mad|cross|sint|sinna|forbanna)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})bahá (?=(?:munnje|dutnje|sutnje)(?!\p{L}))/gu, "suhttan "); if (/(?<!\p{L})(?:keep|kept) (?:the|your|my) change/iu.ltx(src)) r = r.lrp(/^Bisut(?!\p{L})/u, "Doala"); if (/ to (?:his|her) /i.ltx(src)) r = r.lrp(/(?<= bahá )su (?=\p{L})/u, "iežas ");
  if (/(?<!\p{L})(?:hang|hangs|hung|heng|henge|hengte|hengt|hengi|jeg henger|du henger|han henger|hun henger|vi henger)(?!\p{L})[^.!?]* (?:on|på)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<=(?<!\p{L})[Hh]e[aŋ]*ŋ?g\p{L}*(?: \p{L}+){0,4} )(roahkis|seainnis|muoras|bátti|báttis|fakkis|návllis|spiikkáris|uvssas)(?!\p{L})/gu, (m, w, off, all) => (/(?<!\p{L})[Hh]eaŋg(?:á|át|ájit|ái|ájedje)(?!\p{L})/u.ltx(all.slice(0, off)) ? m : { roahkis: "roahkkái", seainnis: "seaidnái", muoras: "murrii", "báttis": "báddái", fakkis: "roahkkái", uvssas: "uksii" }[w] || m)); if (/(?<!\p{L})knagg/iu.ltx(src)) r = r.lrp(/(?<!\p{L})fakkis(?!\p{L})/gu, "roahkis");
  r = r.lrp(/(?<=(?<!\p{L})guođ\p{L}* )hápman(?!\p{L})/giu, "hápmana").lrp(/(?<=(?:guovtte|golmma|njealji|viđa|logi) geardde )(stuoris|guhkki|stuorra)(?!\p{L})/gu, (m) => (m === "guhkki" ? "guhkit" : "stuorát"));
  if (/ fired (?:the|my|his|her|our|their|an?|two|three|four|five|six|ten|twenty|many|some|several|all|\d+) /iu.ltx(src)) r = r.lrp(/(?<!\p{L})oi(?:dn|nn|n)\p{L}*/iu, (m, off, all) => { const w = nblSwapVerb(m, "oaidnit", "cealkit", all.slice(0, off)); return w || m; }).lrp(/(?<=celk\p{L}* [^.!?]*?)(?=\s*(?:[.!?]|$))/u, " eret barggus");
  r = r.lrp(/(?<!\p{L})((?:lea|lei)(?: (?:hui|nu|menddo|oalle|ain))?) ruivasat(?!\p{L})/gu, "$1 ruivvas");
  if (/(?<!\p{L})spent(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<=(?<!\p{L})(?:ledjen|ledjet|lei|leimmet|leimme|leidde|ledje|leiga)(?: \p{Ll}+){0,2} )(dálvi|geassi|čakča|giđđa|vahkkoloahppa|eahket|beaivi|luopmu|juovllat|vahkku)(?!\p{L})/gu, (m) => ({ "dálvi": "dálvvi", geassi: "geasi", "čakča": "čavčča", "giđđa": "giđa", vahkkoloahppa: "vahkkoloahpa", eahket: "eahkeda", beaivi: "beaivvi", luopmu: "luomu", juovllat: "juovllaid", vahkku: "vahku" })[m]);
  if (/(?<!\p{L})sea ?gulls(?!\p{L})/iu.ltx(src) && !/eagle/i.ltx(src)) r = r.lrp(/(?<!\p{L})goas(?:kin|kimat|kimiid|kima|kimiidda|kimiin)(?!\p{L})/giu, (m) => { const w = { goaskin: "skávli", goaskimat: "skávllit", goaskimiid: "skávlliid", goaskima: "skávlli", goaskimiidda: "skávlliide", goaskimiin: "skávlliin" }[m.toLowerCase()]; return /^G/.ltx(m) ? w.charAt(0).toUpperCase() + w.slice(1) : w; });
  { const SWP = (from, to, re) => { r = r.replace(re, (m, ...z) => { const all = z[z.length - 1], off = z[z.length - 2], w = nblSwapVerb(m, from, to, all.slice(0, off)); return w ? (/^\p{Lu}/u.ltx(m) ? w.charAt(0).toUpperCase() + w.slice(1) : w) : m; }); };
    if (/(?<!\p{L})sniff/iu.ltx(src)) SWP("haksit", "snuoggat", /(?<!\p{L})(?:haks|havss|havs)\p{L}*/giu);
    if (/(?<!\p{L})smok(?:e|es|ed|ing) (?:the |some |all the |our |his |her )?(?:meat|fish|salmon|reindeer meat|trout|ham|whitefish|grayling)(?!\p{L})|(?<!\p{L})røyk(?:er|te|t|e) (?:\p{L}+ )?(?:kjøtt\p{L}*|fisk\p{L}*|laks\p{L}*|reinkjøtt\p{L}*|sik\p{L}*|ørret\p{L}*|skinke\p{L}*)(?!\p{L})/iu.ltx(src)) SWP("borgguhit", "suovastit", /(?<!\p{L})borgguh\p{L}*/giu);
    if (/(?<!\p{L})(?:hang|hangs|hung) (?:up )?(?:the|my|a|our|his|her|their|clothes|meat|fish|them|it|washing|laundry)(?!\p{L})/iu.ltx(src)) SWP("heaŋgát", "heŋget", /(?<!\p{L})hea[nŋ]g\p{L}*/giu);
    if (/(?<!\p{L})(?:train|trains|trained) (?:(?:the|a|my|his|her|their|our|your|young|many) )*(?:dogs?|horses?|reindeer|pupp(?:y|ies)|athletes?|skiers?|players?|children|soldiers?|him|them|her|me|us)(?!\p{L})/iu.ltx(src)) SWP("oahpahit", "hárjehit", /(?<!\p{L})oahpa\p{L}*/giu);
    if (/(?<!\p{L})tren(?:er|te|e|t) (?:\p{L}+ )?(?:hund\p{L}*|hest\p{L}*|rein\p{L}*|valp\p{L}*|laget|barna|barn|spillere|dem|ham|henne)(?!\p{L})/iu.ltx(src)) SWP("hárjehallat", "hárjehit", /(?<!\p{L})hárjehal\p{L}*/giu);
    if (/(?<!\p{L})(?:slår|slå|slo|slått) (?:graset|gresset|gras|gress|høyet|høy|plenen)|(?<!\p{L})(?:mow\p{L}*) (?:the |our |my |his )?(?:grass|hay)/iu.ltx(src)) { SWP("časkit", "láddjet", /(?<!\p{L})ča(?:sk|šk)\p{L}*/giu); SWP("čuohppat", "láddjet", /(?<!\p{L})čuo(?:hp|hpp)\p{L}*/giu); r = r.lrp(/(?<!\p{L})(?:rási|rásiid)(?!\p{L})/gu, "suoinni"); }
    if (/(?<!\p{L})tål(?:er|te|e|t)(?!\p{L})/iu.ltx(src)) SWP("gillát", "gierdat", /(?<!\p{L})gill\p{L}*/giu);
    if (/(?<!\p{L})flytt(?:er|et|e|a)?(?: (?:jeg|du|vi|de|han|hun|dere))? (?!(?:til|fra|inn|ut|i|på|hit|dit|hjem|sammen|seg|meg|deg|oss|dere|jeg|du|vi|de|han|hun|sørover|nordover|opp|ned|snart|rundt|og|når|etter|for|ikke|tilbake|vekk|bort|langt|rein\p{L}*|flokken|neste|hver)(?!\p{L}))(?:(?:det|den|de|denne|dette|disse|en|ei|et|noen|to|tre|mange|møbler|stoler|ting|steiner|penger|alt)(?!\p{L})|\p{L}+(?:en|et|a|ene|ne)(?!\p{L}))/iu.ltx(src) || /(?<!\p{L})(?:move|moved|moves|moving) (?:the|my|your|his|her|our|their|this|that|these|it|a|some)(?!\p{L})(?! (?:reindeer|herd)(?!\p{L}))/iu.ltx(src)) { SWP("johtit", "sirdit", /(?<!\p{L})(?:joht|jođ)\p{L}*/giu); SWP("fárret", "sirdit", /(?<!\p{L})fárr\p{L}*/giu); if (/^\s*(?:please )?(?:move|flytt)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^Sirdá(?!\p{L})/u, "Sirdde"); r = r.lrp(/(?<=(?:Sáht|Galg|Fert|Máht|Veaj|Háliid)\p{L}*go \p{L}+ )sird\p{L}*/gu, "sirdit"); }
    if (/(?<!\p{L})charg(?:e|es|ed|ing) (?:(?:the|my|your|his|her|our|their|a) )?(?:\p{L}+ )?(?:phones?|battery|batteries|computer|laptop|car|tablet|headphones|camera|it|them)(?!\p{L})/iu.ltx(src)) SWP("mearrat", "láddet", /(?<!\p{L})me(?:a?rr|ar)\p{L}*/giu);
    if (!NBL_READ_FUT && /^\s*i read (?:it|a|an|the|that|this|about|two|three|your|his|her)(?!\p{L})/iu.ltx(src) && !/(?<!\p{L})(?:every|usually|always|often|sometimes|never|each|to|now|can|will|must|do|when)(?!\p{L})/iu.ltx(src) && !/juohke|dábálaččat|álo|dávjá|muhtumin/iu.ltx(r)) r = r.lrp(/^Mun logan(?!\p{L})/u, "Mun lohken");
    if (/(?<!\p{L})slo (?:kneet|armen|foten|hodet|albuen|fingeren|tåa|hånda|hånden|ryggen|leggen|skuldra)(?: mi| min| mitt| sin| sitt)?(?=\s*(?:[.,!?]|$)| (?:da|i går|i dag|på|mot|og)(?!\p{L}))/iu.ltx(src)) SWP("časkit", "bávččagahttit", /(?<!\p{L})čask\p{L}*/giu);
    if (/(?<!\p{L})(?:satte|setter|satt|sette|sett)(?: (?:jeg|du|han|hun|vi|dere|de))? opp (?:\p{L}+ ){0,3}(?:gjerdet?|telt(?:et)?|lavvo(?:en)?|lavvu(?:en)?|stolpen?|flaggstang|gamme(?:n)?|veggen|stillaset?)(?!\p{L})/iu.ltx(src)) { SWP("bidjat", "cegget", /(?<!\p{L})b(?:idj|ij)\p{L}*/giu); r = r.lrp(/(?<=(?<!\p{L})ce(?:gg|kk)\p{L}*(?: (?:mun|don|son|mii|dii|sii))?) badjin(?!\p{L})/giu, ""); }
    if (/(?<!\p{L})herding dogs?(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})([Bb])(eana|eatnag\p{L}*)(?!\p{L})/u, (m, b, x) => (b === "B" ? "Guođoheaddjib" : "guođoheaddjib") + x);
    if (/(?<!\p{L})(?:(?:get|gets|got|getting) off|(?:går|gikk|gå|gått|stiger|steg)(?: \p{L}+)? av)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<=(?<!\p{L})boahtte )(?:bisáneapmái|bissánat|bissánit|bisáneamis)(?!\p{L})/gu, "bisánansajis").lrp(/(?<=(?<!\p{L})boahtte )stašuvdnii(?!\p{L})/gu, "stašuvnnas");
    if (/(?<!\p{L})opptatt(?!\p{L})/iu.ltx(src) && !/(?<!\p{L})opptatt av(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})sisaváldojuvvon(?!\p{L})/gu, /(?<!\p{L})(?:vi|de|dere|foreldrene|barna|alle)(?!\p{L})/iu.ltx(src) ? "diliheamit" : "diliheapme");
    if (/(?<!\p{L})(?:spent|spends?|spending)(?!\p{L})/iu.ltx(src)) { SWP("spánderet", "geavahit", /(?<!\p{L})spánder\p{L}*/giu); if (/(?<!\p{L})spent all (?:his|her|my|our|their) money/iu.ltx(src)) r = r.lrp(/(?<=(?<!\p{L})buot )(su|mu|min|sin)(?= ruđa)/gu, (m) => ({ su: "iežas", mu: "iežan", min: "iežamet", sin: "iežaset" }[m])); }
    if (/^\s*where .*(?<!\p{L})get off(?!\p{L})/iu.ltx(src)) r = r.lrp(/^Gosa(?!\p{L})/u, "Gos");
    if (/(?<!\p{L})(?:i|you|we|they|he|she) hurt (?:my|your|our|their|his|her)(?!\p{L})/iu.ltx(src) && !/(?<!\p{L})(?:always|often|every|don['’]t|do|will|can)(?!\p{L})/iu.ltx(src)) { const H = { __proto__: null, "bávččagahtán": "bávččagahtten", "bávččagahtát": "bávččagahttet", "bávččagahttá": "bávččagahtii", "bávččagahttit": "bávččagahtiimet", "bávččagahttet": "bávččagahtte" }; r = r.lrp(/(?<=(?<!\p{L})(?:mun|don|son|mii|sii) )bávččagaht\p{L}+/iu, (m) => H[m] || m); }
    if (/^\s*print(?!\p{L})/iu.ltx(src)) r = r.lrp(/^Prente(?!\p{L})/u, "Čálit");
    if (/(?<!\p{L})grab/iu.ltx(src)) r = r.lrp(/(?<!\p{L})doabui(?!\p{L})/gu, "dohppii").lrp(/(?<!\p{L})Doabui(?!\p{L})/gu, "Dohppii");
    if (/(?<!\p{L})wooden(?!\p{L})/iu.ltx(src)) { const MC = { __proto__: null, gohppu: "guksi", gohpu: "guvssi", gohpus: "guvssis", gohpuin: "guvssiin", gohput: "guvssit", gohpuid: "guvssiid", muorrabaste: "muorrabaste" }; r = r.lrp(/([Mm]uorra)Ŧ (\p{L}+)/gu, (m, a, w) => (/^guollemuor/i.ltx(w) ? a + "baste" : a + (MC[w] || w))); }
    r = r.lrp(/(?<=(?<!\p{L})háliid\p{L}*(?: (?:mun|don|son|mii|dii|sii))?) leat(?= ovttaguvllot bileahta)/gu, "");
    if (/(?<!\p{L})delayed by (?:the |heavy )?snow(?!\p{L})/iu.ltx(src)) r = r.lrp(/danin go muohttit|danin go muohttagis|muohttaga bálddas/u, "muohttaga geažil");
    if (/(?<!\p{L})(?:would|['’]d) (?:\p{L}+ )?rather(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})háliid(?:in|eimmet|edje|ii)(?!\p{L})/u, (m) => ({ "háliidin": "háliidan", "háliideimmet": "háliidat", "háliidedje": "háliidit", "háliidii": "háliida" }[m]));
    if (/^\s*heller .+ enn /iu.ltx(src)) r = r.lrp(/^Leaiku (.+?) (?:ovdal )?go /u, "Ovdal $1 go ");
    if (/(?<!\p{L})chang(?:e|es|ed|ing) (?:(?:the|my|your|his|her|our|a) )?(?:tyres?|tires?|batter(?:y|ies)|wheels?|light ?bulbs?|bulbs?)/iu.ltx(src)) SWP("rievdadit", "molsut", /(?<!\p{L})rievda\p{L}*/giu);
    if (/(?<!\p{L})(?:laid|lay|lays) off (?!the ground)|(?<!\p{L})(?:sa|sier|si) opp (?:to|tre|fire|fem|seks|sju|åtte|ni|ti|\d+|mange|flere|alle|noen|halvparten|ansatte|arbeidere|folk|ham|henne|oss|dem)(?!\p{L})/iu.ltx(src) && /(?<!\p{L})o(?:as?|s)?s?t/iu.ltx(r)) { SWP("oastit", "cealkit", /(?<!\p{L})(?:oast|osst|ost|oastt)\p{L}*/giu); r = r.lrp(/(\s*[.!?]*\s*)$/u, " eret barggus$1"); }
    if (/(?<!\p{L})(?:put|puts) (?:\p{L}+ ){1,3}together|(?<!\p{L})assembled?(?!\p{L})|(?<!\p{L})s[ea]tte?r? sammen (?:hylla|hyllen|bordet|senga|sengen|stolen|skapet|teltet|møblene|et|ei|en)(?!\p{L})/iu.ltx(src)) SWP("oastit", "čohkket", /(?<!\p{L})(?:oast|osst|ost|oastt)\p{L}*/giu);
    if (/^\s*sag av/iu.ltx(src) && !/rastá/u.ltx(r)) r = r.lrp(/(\s*[.!?]*\s*)$/u, " rastá$1");
    if (/(?<!\p{L})(?:glue|glued|lim|lime|limte|limer)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})ovttas(?!\p{L})/u, "oktii").lrp(/(?<!\p{L})bihtát(?= oktii)/u, "bihtáid").lrp(/^Liibma(?!\p{L})/u, "Liibme");
    if (/(?<!\p{L})(?:is|are) held (?:in|on|at|every)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})leat dollojuvvon(?!\p{L})/u, "dollojuvvojit").lrp(/(?<!\p{L})lea dollojuvvon(?!\p{L})/u, "dollojuvvo");
    if (/(?<!\p{L})br(?:oke|eaks?|eaking|oken) (?:his|her|my|your|their|our|a|the) (?:promises?|word|agreement|contract|law|rules?)(?!\p{L})/iu.ltx(src)) SWP("cuvket", "rihkkut", /(?<!\p{L})cuv\p{L}*/giu);
    if (/(?<!\p{L})slett(?:e|er|et)(?!\p{L})/iu.ltx(src)) SWP("sirdit", "jávkadit", /(?<!\p{L})sir(?:di|dá|dd|dde)\p{L}*/giu);
    if (/(?<!\p{L})calf .*(?<!\p{L})its (?:mother|mum)/iu.ltx(src)) r = r.lrp(/(?<!\p{L})su (?=eatn)/u, "iežas ");
    if (/(?<!\p{L})condolences(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(?:mu|min) oasseváldin\p{L}*/iu, "[condolences]");
    if (/(?<!\p{L})agree(?:d|s)? to (?:it|this|that|the|my|your|his|her|our|their)(?!\p{L})/iu.ltx(src)) SWP("sojadit", "mieđihit", /(?<!\p{L})sojad\p{L}*/giu);
  if (/(?<!\p{L})(?:was|were) accused(?!\p{L})/iu.ltx(src)) r = r.lrp(/váidojuvvui/u, "sivahallui").lrp(/váidojuvvojedje/u, "sivahallojedje");
    // Skal vi ha fest? = käännetty väitelauseena (Mis galgá leat ávvudeapmi), kysymys alkuun
    if (/^\s*(?:(?:skal|må|bør|kan) \p{L}+(?:a|en|ene|et) ha|do(?:es)? (?:i|you|we|they|he|she) have to have|(?:skal|må|bør|kan|must|should) (?:vi|jeg|du|dere|han|hun|de|i|we|you|he|she|they) (?:ha|have)) /iu.ltx(src) && /\?\s*$/.ltx(src)) r = r.lrp(/^(\s*)(Mus|Dus|Sus|Mis|Dis|Sis|\p{L}+(?:s|in)) (galgá|galget|ferte|fertejit|berre|berrejit|sáhttá|sáhttet) leat /u, (m, a, q, v) => `${a}${{ galgá: "Galgágo", galget: "Galgetgo", ferte: "Fertego", fertejit: "Fertejitgo", berre: "Berrego", berrejit: "Berrejitgo", "sáhttá": "Sáhttágo", "sáhttet": "Sáhttetgo" }[v]} ${q.toLowerCase()} leat `);
    if (/(?<!\p{L})(?:alle|everyone|everybody) (?:\p{L}+ )?(?:ha|have) /iu.ltx(src)) r = r.lrp(/(?<!\p{L})([Bb])uot (?=(?:berre|ferte|galgá|sáhttá|fertejit|berrejit) leat )/u, "$1uohkain ");
    r = r.lrp(/(?<=(?:s|in) )(ferte|berre) leat ligget biktasiid(?!\p{L})/u, "$1jit leat liegga biktasat");
    r = r.lrp(/(?<=, )du (?=(?:ferte|berre|galgá|sáhttá) leat )/u, "dus ");
    if (/(?:(?:er|var|være|blir) (?:\p{L}+ )?\p{L}+ å ha|(?:is|was|be|['’]s) (?:\p{L}+ )?\p{L}+ to have) /iu.ltx(src)) r = r.lrp(/(?<= go )(?=(?:lea|leat) )/u, "olbmos ");
    if (/pleier å ha (?!med )/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(lea|leat) dábálaččat(?!\p{L})/u, (m, v) => (v === "lea" ? "láve leat" : "lávejit leat"));
    if (/^\s*(?:thanks|thank you)(?: very much| so much| a lot)? for last time\s*[.!]?\s*$/iu.ltx(src)) r = "[Thanks for last time]" + (/[.!]\s*$/.lex(src) || [""])[0].trim();
    if (/(?<!\p{L})ble (?:gode )?venner igjen/iu.ltx(src)) r = r.lrp(/báhc?e?iimet|báziimet/u, "šattaimet").lrp(/báhce(?!\p{L})/u, "šadde").lrp(/(?<!fas )(?<!\p{L})ustibiid(?! fas)/u, "fas ustibiid");
    if (/^\s*la (?:deigen|brødet|gjærdeigen) heve/iu.ltx(src)) r = r.lrp(/^Divttii dáigi/u, "Divtte dáiggi").lrp(/^Divttii láibi/u, "Divtte láibbi");
    if (/(?<!\p{L})trust (?:anyone|anybody)/iu.ltx(src)) r = r.lrp(/dorvvas ovttage/u, "luohte geasage");
    if (/(?<!\p{L})know (?:anyone|anybody)/iu.ltx(src)) r = r.lrp(/Dieđátgo/u, "Dovddatgo").lrp(/(?<!\p{L})dieđe(?!\p{L})/u, "dovdda").lrp(/(?<!\p{L})geange(?!\p{L})/u, "ovttage");
    if (/(?<!\p{L})kept on a (?:leash|lead)/iu.ltx(src)) r = r.lrp(/leat (?:dollojuvvon|dollon|bisuhuvvon) báttis/u, "dollojuvvot báttis");
    if (/than (?:his|her|their) \p{L}+/iu.ltx(src)) r = r.lrp(/ go (?:su|sin) (?=\p{L}+\s*[.!?]?$)/u, " go iežas ");
    if (/^\s*takk for sist\s*[.!]?\s*$/iu.ltx(src)) r = "[Takk for sist]" + (/[.!]\s*$/.lex(src) || [""])[0].trim();
    if (/(?<!\p{L})gå en tur(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})mannat mátkki(?!\p{L})/u, "vázzit");
    { for (const [, re, lemma] of NBX) if (src.lmx(re)) SWP("oastit", lemma, /(?<!\p{L})(?:oast|osst|ost|oastt)\p{L}*/giu); }
    if (/(?<!\p{L})(?:på (?:den )?andre sid(?:a|en) av|on the other side of)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(?:duohken|duohkin|duohkái|maŋábealde|maŋábealle|duogábealde)(?!\p{L})/u, "nuppi bealde");
    if (/(?<!\p{L})alt (?:er|går) (?:bare )?bra/iu.ltx(src)) r = r.lrp(/(?:dušše )?buorre(?=\s*[.!?]|\s*$)/u, "bures");
    if (/(?<!\p{L})(?:ha|få|kjøpe|finne|trenger) en (?:mindre|større)\s*(?:[.!?]|$)/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(?:stuoris|stuorrá)(?=\s*[.!?]|$)/u, "stuorit").lrp(/(?<!\p{L})(?:unni|unna)(?=\s*[.!?]|$)/u, "unnit");
    if (/(?<!\p{L})snømåking|shovell?ing (?:the )?snow/iu.ltx(src)) r = r.lrp(/válddii (\p{L}+ )?diibmu/u, (m, a) => `bisttii ${a || ""}diimmu`);
    if (/(?<!\p{L})(?:når|nådde) .*til (?:knærne|knea|livet|halsen)/iu.ltx(src)) r = r.lrp(/čáhccii(?= olah)/iu, (m) => (/^Č/.ltx(m) ? "Čáhci" : "čáhci"));
    if (/^\s*what book(?!\p{L})/iu.ltx(src)) r = r.lrp(/^Mii girji/u, "Makkár girji");
    if (/^\s*when do you (?:close|open)\s*\??\s*$/iu.ltx(src)) r = /open/i.ltx(src) ? r.lrp(/don \p{L}+/u, "dii rahpabehtet") : "Goas dii giddebehtet?";
    if (/(?<!\p{L})ser meg (?:rundt|omkring)/iu.ltx(src)) r = r.lrp(/dušše oainnán/u, "geahčan dušše");
    r = r.lrp(/((?<!\p{L})(?:šadde|leat šaddan|šaddet) (?:hui |menddo |nu )?)(\p{L}+)(?=\s*[.!?,]|\s*$)/u, (m, a, w) => { const p = /(?<!\p{L})[Mm]ánát|(?<!\p{L})(?:[Ss]ii|[Mm]ii|[Dd]ii)(?!\p{L})|(?<!\p{L})(?!(?:leat|eat|eai|it|ehpet)(?!\p{L}))\p{L}+t (?:šadd|leat)/u.ltx(r) && !/(?<!\p{L})[Dd]on (?:leat|šadd)/u.ltx(r) ? nblAdjCell(w, "Pl+Nom") : ""; return p ? a + p : m; });
    if (/(?<!\p{L})nektet for å/iu.ltx(src)) r = r.lrp(/(?<!\p{L})vai leat(?!\p{L})/u, "leat");
    if (/^\s*(?:hva|hvor mye) koste[rt] den \p{L}+e \p{L}/iu.ltx(src)) r = r.lrp(/(?<=^(?:Man ollu|Maid) má\p{L}+ )dát /u, "");
    if (/(?<!\p{L})tørre kl(?:ær|ærne|ede)/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(?:duostat|dustet|duosttat)(?= bikta)/u, /(?<!\p{L})(?:må|kan|skal|vil|å|bør)(?: (?:jeg|du|vi|dere|de|han|hun))? tørre/iu.ltx(src) ? "goikadit" : "goike");
    if (/^\s*hva koste[rt]/iu.ltx(src)) r = r.lrp(/^(\s*)Man ollu (?=má)/u, "$1Maid ");
    if (/(?<!\p{L})skuffet(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})beahtahallan(?!\p{L})/u, "behtohallan");
    if (/(?<!\p{L})(?:has|have) (?:got|become)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<=(?<!\p{L})(?:lea|leat|lean) )šaddat(?!\p{L})/u, "šaddan");
    if (/^\s*vil (?:du|dere) ha /iu.ltx(src)) r = r.lrp(/^(\s*)Si(?:đat|ħtabehtet|htabehtet|đabehtet) go (?:don |dii )?/u, /^\s*vil dere/iu.ltx(src) ? "$1Háliidehpetgo dii " : "$1Háliidatgo don ");
    // mieluummin = ovdal; en kala … heller = … ge
    if (/(?<!\p{L})(?:vil|ville|kan|kunne|skal|skulle|bør|må|får|går|drakk|spiste|kom|tok|(?!(?:søster|mor|far|bror)(?!\p{L}))\p{L}{2,}er)(?: (?:jeg|du|han|hun|vi|dere|de|meg|seg))? heller(?! ikke)(?! enn)(?!\p{L})/iu.ltx(src) && !/(?<!\p{L})(?:ikke|ingen|aldri|eller)(?!\p{L})/iu.ltx(src) || /(?<!\p{L})(?:would|['’]d) (?:(?:i|you|he|she|we|they) )?(?:rather|prefer to)(?! not)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})leaikut (?=\p{L})/gu, "").lrp(/^((?:(?:Mun|Don|Son|Mii|Dii|Sii|\p{Lu}\p{L}+) )?\p{L}+(?:go (?:mun|don|son|mii|dii|sii))?)(?= \p{L})/u, (m) => (/(?<!\p{L})ovdal(?!\p{L})/u.ltx(r) ? m : `${m} ovdal`));
    if (/(?<!\p{L})heller ikke(?!\p{L})|(?<!\p{L})ikke(?: \p{L}+){0,4} heller\s*[.!?]*\s*$/iu.ltx(src) && !/ ge(?!\p{L})/u.ltx(r)) { r = r.lrp(/(?<!\p{L})leaik(?:ut|ko) /gu, ""); if (!/(?<!\p{L})(?:in|it|ii|eat|ehpet|eai)ge(?!\p{L})/iu.ltx(r)) r = / (?:ahte|go|jus|danin|mii|maid|gos|goas) /u.ltx(r) ? r.lrp(/(?= (?:ahte|go|jus|danin|mii|maid|gos|goas) )/u, " ge") : r.lrp(/(\s*[.!?]*\s*)$/u, " ge$1"); }
    if (/(?<!\p{L})(?:bli|blir|ble|blitt|bodde) (?:\p{L}+ ){0,2}hjemme(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<=(?<!\p{L})b(?:áhc|áz|ác)\p{L}* (?:\p{L}+ ){0,2})ruoktot(?!\p{L})/gu, "ruovttus");
    if (/^\s*det mangle[rt]|^\s*(?:en|ei|et|to|tre) \p{L}+ mangle[rt]|^\s*(?:there (?:is|are|was|were) .*missing|(?:a|an|one|two|three|four|five|some|many) (?:\p{L}+ )?\p{L}+ (?:is|are|was|were) missing)(?!\p{L})/iu.ltx(src)) { const V = { __proto__: null, lea: "váilu", leat: "váilot", lei: "váillui", leai: "váillui", ledje: "váilo" }; let hit = false; r = r.lrp(/(?<!\p{L})(lea|leat|lei|leai|ledje)(?!\p{L})/iu, (m) => { hit = true; const w = V[m.toLowerCase()]; return /^\p{Lu}/u.ltx(m) ? w[0].toUpperCase() + w.slice(1) : w; }); if (hit) r = r.lrp(/(?<!\p{L})sálttis(?!\p{L})/u, "sálti"); }
    if (/^\s*how much (?:do|did) (these|those) \p{L}+(?: \p{L}+)? cost/iu.ltx(src)) r = r.lrp(/(?<=^Man ollu má\p{L}+ )(?!dát|duot)/u, /those/iu.ltx(src) ? "duot " : "dát ");
    if (/(?<!\p{L})(?:har|hadde|bestilte?|bestille|bestilt|få|fikk|fått)(?: (?:jeg|du|han|hun|vi|dere|de|meg|oss|seg))? time(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(diibmu|diimmu)(?!\p{L})/u, (m) => (m === "diibmu" ? "áigi" : "áiggi"));
    if (/(?<!\p{L})(?:have|has|had) an appointment(?!\p{L})|(?<!\p{L})do (?:you|we|they) have an appointment/iu.ltx(src)) r = r.lrp(/(?<!\p{L})deaivvadeapmi(?!\p{L})/u, "áigi");
    if (/(?<!\p{L})edge of(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})ovddimus boris(?!\p{L})/gu, /forest|wood/iu.ltx(src) ? "meahci ravddas" : "ravddas").lrp(/(?<!\p{L})boris(?!\p{L})/gu, "ravddas").lrp(/(?<!\p{L})(?:ovddimus )?borrái(?!\p{L})/gu, /forest|wood/iu.ltx(src) && /ovddimus/u.ltx(r) ? "meahci ravdii" : "ravdii");
    if (/(?<!\p{L})carv(?:e|es|ed|ing)(?!\p{L})/iu.ltx(src) && !/(?<!\p{L})(?:meat|turkey|name)(?!\p{L})/iu.ltx(src)) SWP("sárgut", "vuollat", /(?<!\p{L})sárg\p{L}*/giu);
    if (/(?<!\p{L})lights? (?:do|does|did)(?:n['’]t| not) work/iu.ltx(src)) SWP("bargat", "doaibmat", /(?<!\p{L})barg\p{L}*/giu);
    if (/^\s*(?:før eller se(?:i)?nere|sooner or later)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(?:Biebmá|Ovdal|Árabut) dahje maŋ\p{L}+(?: boahtit son)?/u, (m) => "Ovdal dahje maŋŋel" + (/son$/u.ltx(m) ? " boahtá son" : ""));
    if (/(?<!\p{L})hytt(?:a|en)(?: vår)?(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})[Vv]uohtui leat(?!\p{L})/gu, "barta lea").lrp(/(?<!\p{L})vuohtui(?!\p{L})/gu, "barta");
    if (/(?<!\p{L})ring(?:e|er|te|t)?(?: (?:jeg|du|vi|de|han|hun|dere))? (?:igjen|tilbake|senere|seinere|meg|deg|ham|henne|oss|dere|dem|snart)(?!\p{L})/iu.ltx(src)) SWP("čuojahit", "riŋget", /(?<!\p{L})čuoja\p{L}*/giu); r = r.lrp(/(?<=(?:Sáht|Galg|Fert|Máht|Veaj)\p{L}*go \p{L}+ )riŋgejit(?!\p{L})/gu, "riŋget");
    if (/(?<!\p{L})usually(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})eanas(?!\p{L})/gu, "dábálaččat").lrp(/^Eanas(?!\p{L})/u, "Dábálaččat");
    if (/(?<!\p{L})closed(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})gokčojuvvon(?!\p{L})/gu, "giddejuvvon");
    if (/(?<!\p{L})pilk\p{L}*|ice[- ]fishing/iu.ltx(src)) r = r.lrp(/(?<!\p{L})jieŋas(?!\p{L})/gu, "jieŋa alde");
    if (/^\s*begge er(?!\p{L})/iu.ltx(src)) r = r.lrp(/^Goappašat lea(?!\p{L})/u, "Goappašat leat");
    if (/(?<!\p{L})(?:try|tries|tried|trying) on (?:these|those|this|that|the|a|my|your|his|her|some)(?!\p{L})/iu.ltx(src)) { const TA = { __proto__: null, "dáin gápmagiin": "dáid gápmagiid", gápmagiin: "gápmagiid", čuvllas: "čuvlla", jáhkas: "jáhka", gávttis: "gávtti", báiddis: "báiddi", biktasiin: "biktasiid", buvssain: "buvssaid", gahpiris: "gahpira", dáin: "dáid" }; r = r.lrp(/(?<!\p{L})(?:dáin gápmagiin|gápmagiin|čuvllas|jáhkas|gávttis|báiddis|biktasiin|buvssain|gahpiris|dáin)(?!\p{L})/gu, (m) => TA[m]); }
    if (/(?<!\p{L})by heart|(?<!\p{L})utenat/iu.ltx(src)) SWP("diehtit", "máhttit", /(?<!\p{L})(?:dieđ|dieht|dihtt|diđ)\p{L}*/giu);
    if (/(?<!\p{L})next time|(?<!\p{L})neste gang/iu.ltx(src)) r = r.lrp(/(?<!\p{L})([Bb]oahtte) geardi(?!\p{L})/gu, "$1 geardde");
    if (/(?<!\p{L})gift(?:et|er|a|e) (?:oss|dere)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<=(?<!\p{L})náital\p{L}* )(?:min|din) ?/gu, "");
    if (/(?<!\p{L})sol(?:a|en)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})luoitáda(?!\p{L})/gu, "njiedjá").lrp(/(?<=(?<!\p{L})ii(?: \p{L}+)? )čuožžil(?!\p{L})/gu, "badján");
    if (/^\s*vær (?:\p{L}+ )?(?:forsiktige|snille|greie|rolige|ærlige|høflige|tålmodige|klare|modige)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^Leage(?!\p{L})/u, "Lehket");
    if (/(?<!\p{L})(?:has|have)(?: already| just)? been (?!.*(?<!\p{L})(?:for|since)(?!\p{L}))/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(lea|leat) leamaš (?=\p{L}+uvvon(?!\p{L}))/gu, "$1 ");
    if (/(?<!\p{L})(?:bart|moustache|mustache)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(lea|lei|ii leat|ii lean)( \p{L}+)? sepmonat(?!\p{L})/gu, (m, v, x) => `${{ lea: "leat", lei: "ledje", "ii leat": "eai leat", "ii lean": "eai lean" }[v]}${x || ""} sepmonat`);
  }
  if (/^\s*(?:vennligst |bare )?spør (?!du |dere |jeg |vi |han |hun |de |man )/iu.ltx(src)) r = r.lrp(/^Jearrá(?!\p{L})/u, "Jeara");
  if (/(?<!\p{L})(?:skriv|skrive|skriver|skrev|skrevet|write|writes|wrote|written|writing)(?!\p{L})[^.!?]* (?:i|på|in|on)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(girjjis|beaivegirjjis|gihppagis|báhpáris|listtus|skovis|távvalis|sreaŋggas)(?!\p{L})/gu, (m) => ({ girjjis: "girjái", beaivegirjjis: "beaivegirjái", gihppagis: "gihppagii", "báhpáris": "báhpárii", listtus: "listui", skovis: "skovvái", "távvalis": "távvalii" }[m] || m));
  if (/(?<!\p{L})svar(?:e|er|te|t)? på(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(gažaldagas|gažaldagain|reivves|reivviin|e-poasttas|dieđus|bivdagis)(?!\p{L})/gu, (m) => ({ gažaldagas: "gažaldahkii", gažaldagain: "gažaldagaide", reivves: "reivii", reivviin: "reivviide", "e-poasttas": "e-postii", dieđus: "dihtui", bivdagis: "bivdagii" }[m]));
  if (/(?<!\p{L})its owner/iu.ltx(src)) r = r.lrp(/(?<!\p{L})su (eaiggáda|eaiggádii|eaiggádis|eaiggádiin)(?!\p{L})/gu, "iežas $1");
  if (/carried out/iu.ltx(src)) r = r.lrp(/(?<!\p{L})lea leamaš čađahit(?!\p{L})/u, "lea čađahuvvon").lrp(/(?<!\p{L})leat leamaš čađahit(?!\p{L})/u, "leat čađahuvvon");
  if (/^\s*(?:please )?(?:don['’]t|do not) be(?!\p{L})/iu.ltx(src)) r = r.lrp(/^It leat(?!\p{L})/u, "Ale leage").lrp(/^Ale Leage/u, "Ale leage");
  if (/^\s*is it (?:ok|okay|all right|alright|fine) (?:if|to)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(?:Dat )?lea buorre(?!\p{L})/iu, "Leago buorre");
  if (/(?<!\p{L})cancel/iu.ltx(src)) r = r.lrp(/(?<!\p{L})lea(t?) leamaš sihkkojuvvon(?!\p{L})/gu, "lea$1 šluhttejuvvon").lrp(/(?<!\p{L})sihkkojuvvo(?=n(?!\p{L})|i|j)/gu, "šluhttejuvvo");
  if (/^\s*hvordan skriver (?:man|en) (?:det|dette)\s*(?:\?|$)/iu.ltx(src)) r = r.lrp(/^Mo čállá da(n|dán)?(?!\p{L})/u, "Mo dat čállojuvvo").lrp(/^Mo čállá dán(?!\p{L})/u, "Mo dát čállojuvvo");
  // En av guttene er syk: okta + monikon lokatiivi, verbi ja predikatiivi yksikössä
  if (/^\s*(?:en|ei|ett|one) (?:av|of)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^Okta (\p{L}+ )?(\p{L}+in) (\p{L}+)( \p{L}+)?/u, (m, a, n, v, w) => {
    const sg = (f, pos, from) => { try { for (const [t, u] of from) { const x = all("SELECT p.word_id AS id FROM paradigms p JOIN dictionary d ON d.id = p.word_id JOIN tags t ON t.id = p.tag_id WHERE p.surface = ? AND d.pos = ? AND t.tag = ? LIMIT 1", [f, pos, t])[0]?.id; if (x) { const y = loadWord(x).paradigm.get(u), z = Array.isArray(y) ? y[0] : y; const q = typeof z === "string" ? z : z?.surface; if (q) return q; } } } catch (e) { /* ei taivutusta */ } return ""; };
    if (v === "leat" || v === "ledje") return `Okta ${a || ""}${n} ${v === "leat" ? "lea" : "lei"}${w ? ` ${sg(w.trim(), "A", [["Pl+Nom", "Sg+Nom"]]) || w.trim()}` : ""}`;
    const s1 = sg(v, "V", [["Ind+Prs+Pl3", "Ind+Prs+Sg3"], ["Ind+Prt+Pl3", "Ind+Prt+Sg3"]]); return s1 ? `Okta ${a || ""}${n} ${s1}${w || ""}` : m; });
  { const A = String(src).split(/(?<=[.!?])\s+/u), Q = r.split(/(?<=[.!?])\s+/u);
    if (A.length === Q.length && /(?<!\p{L})even(?!\p{L})/iu.ltx(src)) r = Q.map((q, i) => (/(?:n['’]t|(?<!\p{L})not) even(?! if| though)(?= \p{L})/iu.ltx(A[i]) && !/(?<!\p{L})(?:oba|jalgat)(?!\p{L})/iu.ltx(q) ? q.lrp(/(?<!\p{L})(in|it|ii|eat|ehpet|eai)(?= \p{L})/iu, "$1 oba") : q)).join(" "); }
  if (/(?:(?:is|are) sold (?:here|there)|selges (?:her|der))(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})lea(t?) vuvdojuvvon(?= (?:dáppe|doppe))/u, (m, t) => (t ? "vuvdojuvvojit" : "vuvdojuvvo"));
  r = r.lrp(/(?<=velggol(?:aš|aččat) (?:munnje|dutnje|sutnje|midjiide|didjiide|sidjiide) )(\p{Ll}+)(?!\p{L})/gu, (w) => nblRecase(w, ["Sg+Nom", "Pl+Nom"], "Acc") || w);
  // Can children swim, are dogs allowed to come: monikollinen subjekti nominatiiviin
  if (/^\s*(?:can|are) (?:the )?(?:children|kids|dogs|women|men|students|guests|cats|birds|reindeer|people|pets)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(Sáhttá|Oažžu|Máhttá)go (\p{L}+id) (?=\p{L}+t(?!\p{L}))/u, (m, v, w) => { const n = nblRecase(w, ["Pl+Acc", "Pl+Gen"], "Nom"); return n ? `${{ "Sáhttá": "Sáhttet", "Oažžu": "Ožžot", "Máhttá": "Máhttet" }[v]}go ${n} ` : m; });
  // Yli kymmenen + monikko: vihttanuppelohkái minuhtaid = minuhta, gávccilogi jagiid = jagi
  r = r.lrp(/(?<=(?:nuppelohkái|(?<!\p{L})(?:guokte|golbma|njeallje|vihtta|guhtta|čieža|gávcci|ovcci)logi(?:guokte|okta|golbma|njeallje|vihtta|guhtta|čieža|gávcci|ovcci)?|(?<!\p{L})čuođi) )(\p{Ll}+(?:id|t))(?!\p{L})/giu, (w) => nblRecase(w, ["Pl+Acc", "Pl+Gen", "Pl+Nom"], "SG") || w);
  // I met an old friend = deiven boares ustiba, visit your grandmother = galledit
  if (/(?<!\p{L})(?:meet|meets|met|meeting) (?:(?:a|an|the|my|your|his|her|our|their|some|this|that|him|them|you|me|us|it|old|new|many|two|three)(?!\p{L})|\p{Lu}\p{L}+)/u.ltx(src)) r = /nice to meet/i.ltx(src) ? r : r.lrp(/(?<!\p{L})deaivvad\p{L}+/giu, (m, off, all) => (/^deaivvadit$/i.ltx(m) ? "deaivat" : nblSwapVerb(m, "deaivvadit", "deaivat", all.slice(0, off)) || m));
  if (/(?<!\p{L})allowed(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})sáht\p{L}*/giu, (m) => { const w = m.toLowerCase(), f = w === "sáhte" ? "oaččo" : w === "sáhttán" ? "ožžon" : nblSwapVerb(w, "sáhttit", "oažžut"); return f ? (/^S/.ltx(m) ? f.charAt(0).toUpperCase() + f.slice(1) : f) : m; });
  // Buy milk, bread and butter: luettelon jokainen sana akkusatiiviin
  if (/^\s*(?:buy|bring|kjøp|ta med)(?!\p{L})[^.!?]*,/iu.ltx(src)) r = r.lrp(/(?<=[ ,])(?!ja(?!\p{L}))\p{Ll}\p{L}+(?=,| ja |\s*[.!]|\s*$)/gu, (w) => nblRecase(w, ["Sg+Nom"], "Acc") || w);
  r = r.lrp(/(?<![\p{L}])(\p{Lu}{2,6})x([si])(?!\p{L})/gu, "$1:$2");
  if (/(?<!\p{L})(?:visit|visits|visited|visiting) (?=(?:an?|the|my|your|his|her|our|their|him|them|us|me|you|this|that|some|old|friends|relatives)(?!\p{L})|\p{Lu}\p{L}+)(?!the (?:museum|church|town|city|school|hospital|village|shop|library|castle|island|farm|exhibition|capital))/u.ltx(src) && !/(?:come|came|coming|comes) to visit/i.ltx(src)) r = r.lrp(/(?<!\p{L})(?:fitn|fitne|fina|finai|finne)\p{L}*(?= (?!\p{Lu}?\p{L}+s(?!\p{L})(?! \p{L}))\p{L})/giu, (m) => (/\p{Lu}\p{L}+/u.ltx(src.lrp(/^\s*\p{Lu}/u, "").lrp(/(?<!\p{L})(?:I|January|February|March|April|May|June|July|August|September|October|November|December)(?!\p{L})/gu, "")) && /(?:visit\p{L}*) (\p{Lu}\p{L}+)/u.ltx(src) && lauseNbPlace(/(?:visit\p{L}*) (\p{Lu}\p{L}+)/u.lex(src)[1]) ? m : /^fitnat$/i.ltx(m) ? "galledit" : nblSwapVerb(m, "fitnat", "galledit") || m));
  // told the teacher that = muitalii oahpaheaddjái ahte
  if (/(?<!\p{L})(?:tell|tells|told|fortell|forteller|fortalte|fortalt|sa til)(?: (?:the|my|your|his|her|our|their))? \p{L}+(?: (?:min|mi|din|di|sin|si|hans|hennes|vår|deres))? (?:that|at) /iu.ltx(src)) r = r.lrp(/(?<!\p{L})(muital\p{L}*(?: (?:mun|don|son|mii|dii|sii))? (?:(?:iežan|iežat|iežas|iežamet|iežaset|mu|du|su|min) )?)(\p{Ll}\p{L}+)(?= ahte(?!\p{L}))/iu, (m, a, w) => { const f = /^(munnje|dutnje|sutnje|midjiide|didjiide|sidjiide|dan|juoidá)$/.ltx(w) ? "" : nblRecase(w, ["Sg+Nom", "Sg+Gen", "Sg+Acc", "Pl+Gen", "Pl+Acc", "Pl+Nom"], "Ill"); return f ? a + f : m; });
  if (/(?<!\p{L})(?:knock|bank)/iu.ltx(src)) r = r.lrp(/(?<=(?:čoalkk|skoalk)\p{L}+ )uvssas(?!\p{L})/giu, "uksii");
  if ((src.lmx(/(?<!\p{L})(?:me|meg)(?!\p{L})/giu) || []).length === 1) r = r.lrp(/(?<!\p{L})munnje ([^.!?]+) munnje(?=\s*[.!?]|\s*$)/iu, (m, x) => `${m.slice(0, 6)} ${x}`);
  // don't care about coffee = in beroš gáfes; Hvilke sko bruker du = Makkár gápmagiid
  if (/(?<!\p{L})care about \p{L}+\s*[.!]*\s*$/iu.ltx(src) || /(?<!\p{L})care about \p{L}+[.!]*$/iu.ltx(src.trim())) r = r.lrp(/(?<=beroš )(\p{L}+) birra(?=\s*[.!]*\s*$)/u, (m, w) => nblRecase(w, ["Sg+Gen", "Pl+Gen"], "Loc") || m);
  { const q = /^\s*(?:hvilke|which|what) \p{L}+ (?:(\p{L}+) (?:du|dere|han|hun|de|vi|jeg)|(?:do|does|did) (?:you|he|she|they|we) (\p{L}+))\s*\?/iu.lex(src), v = q && (q[1] || q[2]);
    if (v && !/^(?:er|var|går|kommer|bor|reiser|drar|go|come|live|travel|belong|snakker|speak|talk|kan)$/i.ltx(v)) r = r.lrp(/^(\s*Makkár) (\p{L}+)(?= )/u, (m, a, w) => { const f = nblRecase(w, ["Pl+Nom"], /^lik/i.ltx(v) ? "Ill" : "Acc") || /^hvilke/i.ltx(src.trim()) && nblRecase(w, ["Sg+Gen", "Sg+Acc"], "Acc") && nblPlurAcc(w); return f ? `${a} ${f}` : m; }); }
  // täynnä kirjoja = dievva girjjiid (tekstit), ei girjjiid dievva
  if (/(?<!\p{L})(?:full|fulle|fullt) (?:av|of)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(lea|leat|lei|ledje|leago|ii leat|eai leat) ((?:\p{L}+ ){0,2}\p{L}+) diev(?:va|as|asat)(?=\s*(?:[.,!?]|$))/u, "$1 dievva $2").lrp(/(?<!\p{L})(?:dievas|dievvasat|dievasat)(?= \p{L})/u, "dievva").lrp(/(?<=dievva (?:\p{L}+ ){0,2})(\p{L}+(?:s|in))(?=\s*(?:[.,!?]|$))/u, (m) => nblToAcc(m, /(?:s|er)\s*[.,!?]*\s*$/iu.ltx(src)) || m);
  r = r.lrp(/(?<=[Ss]peallu \p{L}+ )guvlui(?!\p{L})/u, "vuostá").lrp(/^(\s*(?:Dat |Dát )?(?:\p{L}+t)(?: \p{Lu}?\p{L}+)?) (\p{L}+uvv)(o|ui)(?!\p{L})/u, (m, a, v, e) => (!nblOnlyPlural(a.trim().split(" ").find((q) => !/^(?:Dat|Dát)$/.ltx(q)) || "") ? m : `${a} ${v}${e === "o" ? "ojit" : "ojedje"}`));
  // walked along the river = joga mielde
  r = r.lrp(/(?<!\p{L})mielde (joga|geainnu|gátti|bálgá|bálgesa|fierrá|riddo|luotta|jávregátti|johkagátti|vári)(?!\p{L})/gu, "$1 mielde");
  if (/(?<!\p{L})(?:gikk|går|gå|gått|kjørte|kjører|syklet|løp|langs)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<=(?:joga|geainnu|bálgá|gátti|fierrá|luotta) )guora(?!\p{L})/gu, "mielde");
  if (/(?<!\p{L})(?:faster|quicker|raskere|hurtigere|fortere)(?!\p{L})/iu.ltx(src)) {
    const run = /(?<!\p{L})(?:run|runs|ran|running|walk|walks|walked|drive|drives|drove|swim|swims|swam|ski|skis|work|works|worked|speak|speaks|talk|talks|grow|grows|løper|løp|løpe|går|gikk|gå|kjører|kjørte|kjøre|svømmer|svømte|jobber|snakker|vokser|skriver)(?!\p{L})/iu.ltx(src);
    const be = /(?<!\p{L})(?:lea|leat|lean|leago|leatgo|leaba|lei|ledje|ledjen|leamaš|livčči|šaddá|šattai|šaddat)(?!\p{L})/iu.ltx(r);
    r = r.lrp(/(?<!\p{L})(?:valit|jođánabbo|jođánit|jođáneabbo|johtileabbo|johtilabbo)(?=(?: go(?!\p{L})|\s*(?:[.,!?]|$)))/gu, run || !be ? "jođáneappot" : "jođáneabbo");
  }
  r = r.lrp(/^(\s*)Div?ttii (?=(?:mu|su|min|sin|máná|mánáid)(?!\p{L}))/u, "$1Divtte ").lrp(/(?<!\p{L})(lean|leat|lea|lei|ledjen|ledjet|leimmet|leiddet|ledje|leat|leago|leatgo)((?: (?:álo|hui|menddo|fas|veaháš))?) maŋŋidis(?!\p{L})/gu, "$1$2 maŋŋit");
  if (/^\s*(?:please )?let (?:him|her|them|me|us) /iu.ltx(src)) r = r.lrp(/^(\s*)Atte (?=(?:mu|su|sin) \p{L})/u, "$1Divtte ").lrp(/^(\s*)Atte (munnje|sutnje|sidjiide|midjiide) (?=\p{L}+(?:t|it)(?!\p{L}))/u, (m, a, q) => `${a}Divtte ${{ munnje: "mu", sutnje: "su", sidjiide: "sin", midjiide: "min" }[q]} `);
  if (/^\s*(?:please )?put it (?:in|on|into|under|behind|back)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*Bija) (?!dan )/u, "$1 dan ");
  if (/(?<!\p{L})(?:in|into) (?:the |my |your |his |her )?soup(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})mállái(?!\p{L})/gu, "mállásii");
  if (/(?<!\p{L})help (?:me|you|him|her|us|them)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})veahki (?=(?:mu|du|su|min|din|sin)(?!\p{L}))/gu, "veahkehit ");
  if (/(?<!\p{L})(?:send|sends|sent) (?:him|her|them|me|us|you) home/iu.ltx(src)) r = r.lrp(/ruoktot (sutnje|sidjiide|munnje|midjiide|dutnje)(?!\p{L})/u, (m, q) => `${{ sutnje: "su", sidjiide: "sin", munnje: "mu", midjiide: "min", dutnje: "du" }[q]} ruoktot`);
  if (/(?<!\p{L})(?:betyr|betydde)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*)Mii mearkkaša(?= \p{L})/u, "$1Maid mearkkaša");
  // Onko sinulla lapsia = Leatgo dus mánát, Mus ii leat ruhta: any jää pois
  if (/(?<!\p{L})any (?!more|longer|of|time|one|body|further|minute|moment|way|kind|day)\p{L}/iu.ltx(src) && !/(?<!\p{L})some(?:one|body|thing)?(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<=\p{L} )(?:muhtun|mihkke) (?=\p{Ll})/u, "");
  r = r.lrp(/(?<!\p{L})(in|it|ii|eat|ehpet|eai|don it|livčče) fuola(?!\p{L})/gu, (m, v) => (/(?<!\p{L})car(?:e|es|ed|ing)(?!\p{L})/iu.ltx(src) ? `${v} beroš` : m));
  if (/(?<!\p{L})(?:gifte|married)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<=(?:háliid|háliit|galgga|áiggo|sáhte|dáhtto) )náital(?:ii|an)(?!\p{L})/gu, "náitalit");
  // I asked him to help me = Mun bivden su veahkehit mu
  { const q = /(?<!\p{L})ask(?:s|ed|ing)? (?:me|you|him|her|us|them|\p{Lu}\p{Ll}+) (?:not )?to \p{L}+( me)?/iu.lex(src); if (q) { r = r.lrp(/(?<!\p{L})(j[eá]r+\p{L}*|jear\p{L}*|jeara\p{L}*) (mus|dus|sus|mis|dis|sis)(?!\p{L})/u, (m, v, o) => { const f = nblSwapVerb(v, "jearrat", "bivdit"); return f ? `${f} ${{ mus: "mu", dus: "du", sus: "su", mis: "min", dis: "din", sis: "sin" }[o]}` : m; }); if (/help me$/i.ltx(q[0])) r = r.lrp(/veahkehit(?! \p{L}*mu(?!\p{L}))/u, "veahkehit mu"); } }
  if (/(?<!\p{L})asked (?:not )?to \p{L}/iu.ltx(src)) r = r.lrp(/(?<!\p{L})jerrojuvvo/gu, "bivdojuvvo");
  // Mitä te kutsutte tätä = gohčodit, ei riŋget; He called me a liar = gohčodii mu …n
  if (/(?<!\p{L})what (?:do|does|did) (?:you|they|we|people|he|she) call(?!\p{L})(?=.* \p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(riŋge\p{L}*|riŋgi\p{L}*|čuoj\p{L}*)/u, (m) => nblSwapVerb(m, "riŋget", "gohčodit") || m);
  { const q = /(?<!\p{L})call(?:s|ed)? (me|you|him|her|us|them) an? \p{L}+\s*[.!]*\s*$/iu.lex(src); if (q && !/a (?:taxi|cab|doctor|plumber|lift)/i.ltx(q[0])) r = r.lrp(/(?<!\p{L})(riŋg\p{L}*) (?:munnje|dutnje|sutnje|midjiide|didjiide|sidjiide) (\p{L}+)(?=\s*[.!]*\s*$)/u, (m, v, w) => { const f = nblSwapVerb(v, "riŋget", "gohčodit"); let e = ""; try { const x = all("SELECT p.word_id AS id FROM paradigms p JOIN dictionary d ON d.id = p.word_id JOIN tags t ON t.id = p.tag_id WHERE p.surface = ? AND d.pos IN ('N','A') AND t.tag IN ('Sg+Nom','Sg+Acc','Sg+Gen') LIMIT 1", [w])[0], y = x && loadWord(x.id).paradigm.get("Ess"); e = (Array.isArray(y) ? y[0] : y) || ""; e = typeof e === "string" ? e : e.surface || ""; } catch (err) { /* vanha aineisto */ } return f && e ? `${f} ${NBL_ACC[q[1].toLowerCase()]} ${e}` : m; }); }
  if (/(?<!\p{L})right now(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(?<!iddo )([Dd])ál(?!\p{L})/u, (m, c) => (c === "D" ? "Aiddo dál" : "aiddo dál"));
  if (/(?<!\p{L})(?:live|lives|lived) to be (?:a|one) hundred/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(orr\p{L}*)(?= čuođi)/u, (m) => nblSwapVerb(m, "orrut", "eallit") || m);
  // mitä hänelle tapahtui = dáhpáhuvai sutnje (tekstit), ei suinna
  r = r.lrp(/(?<!\p{L})(dáhpáhuv\p{L}*(?: \p{L}+)?) (suinna|muinna|duinna|singuin|minguin|dinguin)(?!\p{L})/gu, (m, v, p) => `${v} ${{ suinna: "sutnje", muinna: "munnje", duinna: "dutnje", singuin: "sidjiide", minguin: "midjiide", dinguin: "didjiide" }[p]}`).lrp(/(?<!\p{L})([Dd]áhpáhuvaigo) maidege(?!\p{L})/u, "$1 mihkkege");
  r = r.lrp(/(?<!\p{L})suhttan (mus|dus|sus|mis|dis|sis|muinna|duinna|suinna|singuin)(?!\p{L})/gu, (m, p) => `suhttan ${{ mus: "munnje", muinna: "munnje", dus: "dutnje", duinna: "dutnje", sus: "sutnje", suinna: "sutnje", mis: "midjiide", dis: "didjiide", sis: "sidjiide", singuin: "sidjiide" }[p]}`);
  if (/(?<!\p{L})shav\p{L}* (?:my|your|his) beard/iu.ltx(src)) r = r.lrp(/(ráhk\p{L}*) (?:iežan|iežat|iežas) sepmona/u, "$1");
  if (/(?<!\p{L})(?:right|rett)(?!\p{L})/iu.ltx(src)) r = r.lrp(/áibbas vuoigatvuohta/u, "áibbas riekta");
  // maid beare don háliidat: verbi taipuu beare-sanan jälkeen
  if (/(?<!\p{L})(?:whatever|wherever)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<=beare )(mun|don|son|mii|dii|sii) (\p{L}+t)(?!\p{L})/u, (m, p, v) => { const f = nblV(v, ["mun", "don", "son", "mii", "dii", "sii"].indexOf(p), /(?<!\p{L})(?:wanted|went|said|did)(?!\p{L})/iu.ltx(src)); return f ? `${p} ${f}` : m; });
  // lähettää, lainata sinulle jotain: datiivi (send you a message, låne meg penger)
  if (/(?<!\p{L})(?:send|sends|sent|sende|sender|sendte|lend|lent|lends|låne|låner|lånte|give|gives|gave|gi|gir|ga|show|vise) (?:me|you|meg|deg|him|ham|us|oss) (?!to |til |rundt|around)\p{L}/iu.ltx(src)) r = r.lrp(/(?<=(?:sádd|luoik|att|add|čáj)\p{L}* )(mu|du|su|min)(?= (?!ruoktot|eret|dan |dán |dasa|dohko|olggos|sisa|vuot)\p{Ll})/giu, (m) => ({ __proto__: null, mu: "munnje", du: "dutnje", su: "sutnje", min: "midjiide" })[m.toLowerCase()]);
  r = r.lrp(/(?<=\[[^\]]*)xx(?:sme|vb|n)(?=\p{L})/gu, "");
  r = r.lrp(/(?<!\p{L})go go(?!\p{L})/gu, "go"); if (!/leave|left|abandon|fors[ao]{1,2}k|forg[ia]v|forlo?a?t|etterlot|guođđ|guđ/iu.test(String(src || ""))) r = r.lrp(/^(\s*Guđii)go (?=(?:mun|don|son|mii|dii|sii) )/u, "$1 ");
  r = r.lrp(/(?<!\p{L})([Gg])ii feara(?!\p{L})/gu, "$1ii beare");
  if (/^\s*any(?:one|body) .*(?<!\p{L})do (?:it|that)\s*[.!?]*\s*$/iu.ltx(src)) r = r.lrp(/(dahkat)(?=\s*[.!?]*\s*$)/u, "$1 dan");
  if (/^\s*(?:he|she|\p{Lu}\p{Ll}+) (?:is |was |has )?(?:tak|took|put)\p{L}* (?:off|on) (?:his|her) /iu.ltx(src)) r = r.lrp(/ su (?=\p{Ll})/u, " iežas ");
  if (/^\s*who (?:am|are|is|was|were|do|does|did|can|will|should|would|have|has|had) .*(?:talk|speak|spoken|talked|liv|danc|work|play|travel|going|go|com|stay|eat)\p{L}* (?:to|with)\s*\?/iu.ltx(src)) r = r.lrp(/^(\s*)Gean(?= )/u, "$1Geainna");
  r = r.lrp(/(?<!\p{L})gáfii(?!\p{L})/gu, "gáffii").lrp(/(?<!\p{L})náitale(?!\p{L})/gu, "náitaledje");
  if (/(?<!\p{L})smaller(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})smávit(?!\p{L})/gu, "unnit");
  if (/(?<!\p{L})(?:jeg|du|han|hun|\p{Lu}\p{Ll}+) (?:er|var) (?:mye |litt )?sterkere(?!\p{L})/u.ltx(src) && !/vind|storm/i.ltx(src)) r = r.lrp(/(?<!\p{L})garrasabbo(?!\p{L})/gu, "gievrrat");
  if (/(?<!\p{L})(?:av (?:oss|dere|dem)|of (?:us|you|them))(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*(?:Okta|Guokte|Golbma|Ii oktage|Oktage)) (min|din|du|sin)(?= (?:lea|leat|leaba|ii|ferte|galgá|bohtá|manai|bođii|máhttá|sáhttá|háliida|orru|dovdá|diehtá|lei)(?!\p{L}))/u, (m, a, p) => `${a} ${{ min: "mis", din: "dis", du: "dis", sin: "sis" }[p]}`);
  if (/(?<!\p{L})(?:believes? in|believed in|tror? på|trodde på)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(jáh[kt]\p{L}*(?: (?:mun|don|son|mii|dii|sii|šat|goassige))?) (\p{L}+)(?!\p{L})/giu, (m, v, w) => { const f = nblToIll(w, false, true); return f === w ? m : `${v} ${f}`; });
  if (/^\s*(?:hvilken|hvilket|which)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*Guđii)go(?!\p{L})/u, "$1");
  if (/(?<!\p{L})(?:are|er)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*\p{Lu}\p{Ll}+ ja (?:su|iežas|mu|du) (?:eadni|áhčči|viellja|oabbá|eamit|isit|bárdni|nieida|ustit)) lea(?!\p{L})/u, "$1 leaba");
  { const c = /(?<!\p{L})(?:got|gets?|getting|became|becomes?|ble|blir|bli|blitt) (?:much |mye |even |a bit |a little |litt )?(?:stronger|weaker|bigger|smaller|older|younger|colder|warmer|longer|shorter|darker|richer|poorer|easier|harder|sterkere|svakere|kaldere|varmere|mørkere|rikere|fattigere|lettere)(?!\p{L})/iu.lex(src);
    if (c) r = r.lrp(/(?<!\p{L})([Šš]a(?:dda|ttai|dde|ttá)\p{L}*(?: hui)?) (\p{Ll}+)(?=\s*(?:[.,!?]|$)| (?:ja|ikte|odne|dál|juohke)(?!\p{L}))/gu, (m, v, w) => { const f = { __proto__: null, gievra: "gievrrat", headju: "heajut", garrasabbo: /vind|storm|wind/i.test(src) ? "garraset" : "gievrrat" }[w] || (/(?:at|et|it|ut|bbo)$/.ltx(w) && !/^(?:ruoksat|čáhppat|vielgat|alit|fiskat)$/.ltx(w) ? "" : nblComparative(w, "Comp", false)); return f ? `${v} ${f}` : m; }); }
  // Gi meg to kopper = Atte munnje guokte gohpu
  if (/(?<!\p{L})(?:gi|give|ga|gave|send|show|vis|bring) (?:meg|me|deg|you)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(mu|du)(?= (?:guokte|golbma|njeallje|vihtta|guhtta|moadde|eanet|veaháš) \p{L})/gu, (m) => (m === "mu" ? "munnje" : "dutnje"));
  if (/(?<!\p{L})kopp(?:er|en|ene)?(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})lihti(?!\p{L})/gu, "gohpu");
  // ga to barn mat = attii guovtti mánnái biepmu
  if (/(?<!\p{L})(?:ga|gir|gi|gave|give|gives|sendte|sent|viste|showed) (?:to|tre|fire|two|three|four) \p{Ll}+ \p{L}/iu.ltx(src) && NBL_SRC !== "eng") r = r.lrp(/(?<!\p{L})((?:add|att|sádd|čáj)\p{L}*) (guokte|golbma|njeallje) (máná|ustiba|oahppi|nieidda|bártni|olbmo|olbmá)(?= \p{L})/giu, (m, v, n, w) => { const f = nblToIll(w, true); return f === w ? m : `${v} ${NBL_NUMC[n.toLowerCase()][0]} ${f}`; });
  // Anna se Perille = Atte dan Perai
  if (/^\s*(?:please )?(?:give|send|show|bring|sell|gi|send|vis|selg) (?:it|det|den) (?:to|til)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*\p{L}+) (?!dan |dán )(?=\p{L})/u, "$1 dan ");
  if (/^\s*(?:please )?(?:give|send|show|gi|send|vis) (?:this|dette|denne) (?:to|til)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*\p{L}+) dát(?= )/u, "$1 dán");
  { const m = /(?<!\p{L})(?:to|til) (\p{Lu}\p{Ll}+)\s*[.!]*\s*$/u.lex(src), f = m && /(?<!\p{L})(?:give|gave|send|sent|show|showed|sell|sold|gi|ga|gir|sendte|viste|solgte|bring|brought|write|wrote|skrev)(?!\p{L})/iu.ltx(src) && lauseNameId(m[1]) && lauseNameForm(m[1], "Sg+Ill"); if (f) r = r.lrp(new RegExp(`(?<!\\p{L})${m[1]}(?=\\s*[.!]*\\s*$)`, "u"), f); }
  // jotain verbin kohteena = juoidá (tekstit 565 / 94)
  r = r.lrp(/(?<=\p{L} )juoga(?=\s*(?:[.,!?]|$)| (?:munnje|dutnje|sutnje|midjiide|borrat|juhkat|ođđa|dan birra)(?!\p{L}))/gu, (m, off, all) => (/(?:^|\s)(?:lea|lei|leat|leago|leigo|livčči|gávdno|dáhpáhuv\p{L}*|váilu|šaddá|šattai|go|ahte|jus|lean|leamaš)(?: \p{L}+)? $/iu.ltx(all.slice(0, off)) || /\p{L}+(?:go)? $/u.ltx(all.slice(0, off)) && !/\s\p{L}/u.ltx(all.slice(0, off).trim()) && !/go $/.ltx(all.slice(0, off)) && /^\s*(?:something|noe)/iu.ltx(src) ? m : "juoidá"));
  // lei av å lese, tired of reading = dolkan lohkat girjjiid
  if (/(?<!\p{L})(?:lei|trøtt) av |(?:tired|sick) of /iu.ltx(src)) {
    r = r.lrp(/(?<!\p{L})(lean|leat|lea|ledjen|ledjet|lei|leimmet|ledje) dolkat(?= )/gu, "$1 dolkan").lrp(/(?<!\p{L})dolkan retorihkkii/gu, "dolkan hállat").lrp(/(?<!\p{L})dolkan čoahkkimii (?:olbmot|olbmuid)/gu, "dolkan deaivvadit olbmuiguin");
    r = r.lrp(/(?<!\p{L})(dolkan \p{Ll}+t) (\p{Ll}+)(?=\s*(?:[.,!?]|$))/gu, (m, a, w) => { try { const q = all("SELECT p.word_id AS id, t.tag AS g FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ? AND d.pos = 'N' AND t.tag IN ('Pl+Nom','Sg+Nom') ORDER BY t.tag DESC LIMIT 1", [w])[0]; const pm = q && loadWord(q.id).paradigm, f = pm && (q.g === "Pl+Nom" ? pm.get("Pl+Acc") : pm.get("Sg+Acc") || pm.get("Sg+Gen"))?.[0]; return f ? `${a} ${f}` : m; } catch (e) { return m; } });
  }
  return r;
}
function nblPolish(r, text) {
  if (typeof r !== "string") return r;
  // Jeg har hatt hund, I have had a dog = Mus lea leamaš beana (omistus, ei "olen ollut koira")
  if (/(?<!\p{L})(?:(?:har|hadde) (?:\p{L}+ )?hatt|(?:have|has|had|['’](?:ve|s)) (?:\p{L}+ )?had)(?!\p{L})(?! (?:to|enough|nok|det(?! travelt))(?!\p{L}))/iu.ltx(String(text || "")) && !/(?<!\p{L})(?:har|have|has) (?:\p{L}+ )?(?:vært|been)(?!\p{L})/iu.ltx(String(text || ""))) r = r.lrp(/(?<!\p{L})(Mun|Don|Son|Mii|Dii|Sii|mun|don|son|mii|dii|sii) (lean|leat|lea|lehpet|ledjen|ledjet|lei|leimmet|leiddet|ledje)( álo)? leamaš(?= )/gu, (m, p, v, a) => { const c = { __proto__: null, mun: "mus", don: "dus", son: "sus", mii: "mis", dii: "dis", sii: "sis" }[p.toLowerCase()]; return `${p[0] === p[0].toUpperCase() ? c[0].toUpperCase() + c.slice(1) : c} ${/^le(?:dj|i)/.ltx(v) ? "lei" : "lea"}${a || ""} leamaš`; }).lrp(/(?<=(?:Mus|Dus|Sus|Mis|Dis|Sis) (?:lea|lei)(?: álo)? leamaš )dan(?=\s*[.,!?]|$| \p{Ll}*(?:guhká|jagi))/u, "dat");
  r = r.lrp(/(?<!\p{L})(mu|du|su|min|din|sin) birra ja (mu|du|su|min|din|sin)(?! birra)(?!\p{L})(?! \p{Ll}+ birra)/giu, "$1 ja $2 birra").lrp(/(\p{L}{2,}) jagit boaris(?!\p{L})/gu, "$1 jagi boaris");
  if (NBL_SKILL.ltx(String(text || ""))) r = r.lrp(/(?<!\p{L})([Ss])áh(?=(?:tán|tát|ttá|ttit|ttibehtet|ttet|tte|te|ttiba|ttibeahtti|ttime|ttán)(?:go)?(?!\p{L}))/gu, (m, c) => (c === "S" ? "M" : "m") + "áh");
  if (/^\s*(?:jeg|du|han|hun|vi|dere|de) har (?:ikke|ingen) (?:barn|dyr)\s*[.!]*\s*$/iu.ltx(String(text || ""))) r = r.lrp(/ ii leat mánná(?!\p{L})/u, " eai leat mánát").lrp(/ ii leat ealli(?!\p{L})/u, " eai leat eallit");
  const src = String(text || "");
  // før middag, before dinner = ovdal biepmu; før frokost = ovdal iđitborramuša (ei ovdal go mális)
  if (/(?<!\p{L})(?:før|before)(?!\p{L})/iu.ltx(src)) r = r.lrp(/ ovdal go (mális|iđitborramuš|beaivvášborramuš|gaskabeaiborramuš|eahketborramuš|lunša|lunsj)(?=\s*(?:[.,!?]|$))/gu, (m, n) => ` ovdal ${{ mális: "biepmu", "iđitborramuš": "iđitborramuša", "beaivvášborramuš": "beaivvášborramuša", "gaskabeaiborramuš": "gaskabeaiborramuša", eahketborramuš: "eahketborramuša" , "lunša": "lunšša", lunsj: "lunšša" }[n]}`);
  // Riŋgejitgo, Čilgejitgo: supistumaverbin lyhyt muoto (riŋgejit 164, riŋgejedjet 0)
  r = r.lrp(/(?<=\p{L}{2}[eáiou])jedjetgo(?!\p{L})/gu, "jitgo");
  // myöhästyä bussista = maŋŋonit busses (ei massit, váillahit)
  if (/(?<!\p{L})(?:mist(?:er|et|e|a)|miss(?:ed|es|ing)?|rakk ikke|kom(?:mer)? for (?:sent|seint) til|late for)(?!\p{L})/iu.ltx(src) && /(?<!\p{L})(?:buss\p{L}*|tog\p{L}*|fly\p{L}*|ferg\p{L}*|ferj\p{L}*|bus|train|flight|plane|ferry|boat|båten)(?!\p{L})/iu.ltx(src))
    r = r.lrp(/(?<!\p{L})((?:mas|váill)\p{L}*)((?: (?:mun|don|son|mii|dii|sii|\p{Lu}\p{Ll}+))?) ((?:(?:iežan|iežat|iežas|mu|du|su|min|sin|maŋimuš|dan) )?)(busse|toga|girdi|girdimátkki|girdimátki|feargga|fearga|fatnasa|ferjje)(?!\p{L})/giu, (m, v, p, o, n, off) => { const w = nblSwapVerb(v, /^mas/i.ltx(v) ? "massit" : "váillahit", "maŋŋonit", r.slice(0, off) + (p ? p : "")); return w ? `${w}${p} ${o}${{ busse: "busses", toga: "togas", girdi: "girddis", "girdimátkki": "girddis", "girdimátki": "girddis", feargga: "fearggas", fearga: "fearggas", fatnasa: "fatnasis", ferjje: "fearggas" }[n.toLowerCase()]}` : m; });
  // ble sint / got angry = suhtai, ble syk = buohccái, ble trøtt = váibbai
  if (/(?<!\p{L})(?:ble|blir|bli|blitt|got|gets?|gotten|getting|became|becomes?)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})((?:ša[dtđ]|oaž|oačč|ožž|oaččo)\p{L}*)((?: (?:mun|don|son|mii|dii|sii))?(?: (?:hui|nu|menddo))?) (bahá|suhtas|suhttan|buohcci|buohccit|váibbas|viessan|váibasat)(?!\p{L}| (?:olmmoš|beaivi))/giu, (m, v, p, a, off) => { const w = nblSwapVerb(v, /^š/i.ltx(v) ? "šaddat" : "oažžut", /^(bahá|suht)/.ltx(a) ? "suhttat" : /^buohc/.ltx(a) ? "buohccát" : "váibat", r.slice(0, off) + p); return w && (!/^bahá/.ltx(a) || /(?<!\p{L})(?:sint|sinna|angry|mad)(?!\p{L})/iu.ltx(src)) ? w + p : m; })
    .lrp(/(?<!\p{L})(suht\p{L}*)((?: (?:mun|don|son|mii|dii|sii|hui|nu))?) ((?:(?:mu|du|su|min|din|sin|iežan|iežat|iežas) )?)(\p{Ll}+)(?!\p{L})/giu, (m, v, x, o, p) => { const q = nblToIll(p); return q === p ? m : `${v}${x} ${o}${q}`; });
  r = r.lrp(/(?<!\p{L})(leat|lea|lean|leimmet|ledjen|lei|ledje)((?: (?:juo|ain|dál))?) mátkkis (doppe|dáppe)(?!\p{L})/gu, (m, a, b, c) => `${a}${b} mátkkis ${c === "doppe" ? "dohko" : "deike"}`);
  // lei av, tired of = dolkan + illatiivi
  if (/(?<!\p{L})(?:lei|trøtt) av |(?:tired|sick) of /iu.ltx(src)) r = r.lrp(/(?<!\p{L})(lean|leat|lea|ledjen|ledjet|lei|leimmet|ledje|leago|leatgo)((?: (?:mun|don|son|mii|dii|sii|hui|nu))*) (?:dolkat|dolkkas|dolkan|váiban) (?!(?:muitalit|borrat|lohkat)(?!\p{L}))((?:(?:mu|du|su|min|din|sin|dán|dan) )?)(\p{Ll}+)(?!\p{L})/giu, (m, v, x, o, p) => `${v}${x} dolkan ${o}${nblToIll(p)}`)
    .lrp(/(?<!\p{L})(lean|leat|lea|ledjen|ledjet|lei|leimmet|ledje) (?!hui |nu |oalle )(\p{Ll}+) dolkat(?!\p{L})/gu, (m, v, p) => `${v} dolkan ${nblToIll(p, true)}`)
    .lrp(/(?<!\p{L})(dolken|dolket|dolkkai|dolkkaimet|dolkkaidet|dolke) ((?:(?:mu|du|su|min|din|sin|dán|dan) )?)(\p{Ll}+)(?!\p{L})/gu, (m, v, o, p) => `${v} ${o}${nblToIll(p)}`)
    .lrp(/(?<!\p{L})(dolkan|dolke[nt]?|dolkkai(?:met|det)?|váiban) (\p{Ll}+mi[is])(?!\p{L})/gu, (m, v, p) => { let l = ""; try { for (const x of [p.slice(0, -3) + "t", p.slice(0, -2) + "t"]) if (!l && all("SELECT 1 FROM dictionary WHERE sme_lemma = ? AND pos = 'V' LIMIT 1", [x]).length) l = x; } catch (e) { /* vanha aineisto */ } return l ? `${v === "váiban" ? "dolkan" : v} ${l}` : m; });
  if (/(?:tired|sick) of /iu.ltx(src)) r = r.lrp(/(?<!\p{L})váiban (?=muitalit|\p{Ll}+i?t(?!\p{L}))/gu, "dolkan ")
  r = nblBothFix(r, src);
  r = nblNumCase(r);
  // kaksi vuotta sitten = guokte jagi áigi (ei yhteen)
  r = r.lrp(/(?<=(?:guokte|golbma|njeallje|vihtta|guhtta|čieža|gávcci|ovcci|logi|čuođi|duhát) )jagiáigi(?!\p{L})/giu, "jagi áigi");
  // darvánii muohttagii (illatiivi)
  r = r.lrp(/(?<!\p{L})([Dd]arván\p{L}*) (muohttagis|jieŋas|sáddos|jeakkis)(?!\p{L})/gu, (m, v, x) => `${v} ${{ muohttagis: "muohttagii", "jieŋas": "jikŋii", "sáddos": "sáddui", jeakkis: "jeaggái" }[x]}`);
  // keitto, kahvi kiehuu = duoldá (ei vuoššá = joku keittää)
  if (/(?<!\p{L})(?:suppa|suppen|kaffen|melka|melken|maten|gryta|kjelen|potetene|soup|coffee|milk|food|pot|kettle|potatoes|porridge|grøten) (?:§?(?:koker|kokte)|is boiling|are boiling|was boiling|were boiling|boils|boil|boiled)(?!\p{L})(?=\s*(?:[.,!?]|$)| (?:over|now|nå|already|allerede|snart|og|and)(?!\p{L}))/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(vuoššá|vuššet|vuoššai|vušše)(?!\p{L})/u, (m) => ({ "vuoššá": "duoldá", "vuššet": "duldet", "vuoššai": "duolddai", "vušše": "dulde" })[m]);
  // more beautiful, mer interessant = vertailuaste (čábbát, divraseabbo), ei eanet + adjektiivi
  if (/(?<!\p{L})(?:more|mer)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})([Ee])anet (\p{Ll}+)(?!\p{L})/gu, (m, c, w) => { const f = nblComparative(w, "Comp", /(?<!\p{L})(?:an?|en|et|ei|much|far|mye) (?:more|mer)(?!\p{L})/iu.ltx(src)); return f ? (c === "E" ? f.charAt(0).toUpperCase() + f.slice(1) : f) : m; });
  if (/(?<!\p{L})(?:most|mest)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})eatnat (\p{Ll}+)(?!\p{L})/gu, (m, w) => nblComparative(w, "Superl") || m);
  // Would you help me? = Veahkehivččetgo don mu?; goassige in = in goassige; Muital munnje maid dahkat
  if (/^\s*would (?:you|he|she|they|we|i)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*)(Mun|Don|Son|Mii|Dii|Sii) (\p{L}+(?:šin|šit|šii|šeimmet|šeiddet|še|čen|ččet|čii|ččii|ččiimet|ččiiddet|čče))(?!\p{L})/u, (m, a, p, v) => `${a}${v.charAt(0).toUpperCase() + v.slice(1)}go ${p.toLowerCase()}`);
  if (/^\s*would (?:it|that|this) be(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*)(?:Leigo|Háliidivččiigo leat)(?!\p{L})/u, "$1Livččiigo");
  r = r.lrp(/(?<!\p{L})goassige (in|it|ii|ean|eahppi|eaba|eat|ehpet|eai)(?= \p{Ll})/gu, "$1 goassige").lrp(/(?<!\p{L})((?:maid|gosa|gos|mo) \p{Ll}+t(?: dan| dán)?) (munnje|dutnje|sutnje|midjiide|sidjiide)(?!\p{L})/gu, "$2 $1");
  // You should have listened = Don livččet galgan guldalit (enlDaily teki siitä must-lauseen)
  if (/(?<!\p{L})should(?:n['’]t| not)? have (?!(?:a|an|the|to|some|more|no|any|my|your)(?!\p{L}))/iu.ltx(src)) {
    const we = /(?<!\p{L})we should/iu.ltx(src);
    r = r.lrp(/(?<!\p{L})(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai) (?:ferte|galgga)(?!\p{L})/giu, "$1 livčče galgan").lrp(/(?<!\p{L})(ferten|fertet|ferte|fertejit|fertebehtet)(?!\p{L})/gu, (m) => `${{ ferten: "livččen", fertet: we ? "livččiimet" : "livččet", ferte: "livččii", fertejit: "livčče", fertebehtet: "livččiidet" }[m]} galgan`);
  }
  if (/(?<!\p{L})(?:de andre|(?:the )?others|every(?:one|body) else)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})([Bb])uohkat earis(?!\p{L})/gu, "$1uohkat earát").lrp(/^Earis lea(?!\p{L})/u, "Earát leat");
  // lássa čázi: lasin sisältö genetiivissä
  r = r.lrp(/(?<!\p{L})([Ll]áss?[sa]a?) (ruksesviidni|čáhci|mielki|deadja|gáffe|viidni|vuolla)(?!\p{L})/gu, (m, l, x) => (!/^(lássa|lása)$/i.ltx(l) ? m : `${l} ${{ ruksesviidni: "ruksesviinni", čáhci: "čázi", mielki: "mielkki", deadja: "deaja", gáffe: "gáfe", viidni: "viinni", vuolla: "vuola" }[x]}`));
  if (/(?<!\p{L})søsken(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})vieljaž(at|iid|iin|iidda)(?!\p{L})/gu, (m, e) => "oarbinačč" + { at: "at", iid: "aid", iin: "ain", iidda: "aide" }[e]);  // sisarukset, ei vain veljet
  // Jeg står opp klokka sju = Mun lihkan (herätä ja nousta); čuožžilit = nousta seisomaan
  const up = /(?<!\p{L})(jeg|du|han|hun|vi|dere|de|\p{Lu}\p{Ll}+) (?:(?:har|hadde|må|måtte|skal|skulle|vil|ville|kan|kunne|bør|pleier å|liker å) )?(ikke )?(?:alltid |vanligvis |aldri )?(står|sto|stod|stå|stått) (ikke )?opp(?=\s*(?:[.,!?]|$|(?:klokka|klokken|kl|tidlig|sent|nå|snart|om|i|før|etter|hver|og)(?!\p{L})))/iu.lex(src.lrp(/(?<!\p{L})(står|sto|stod) (jeg|du|han|hun|vi|dere|de) (ikke )?opp(?!\p{L})/iu, "$2 $1 $3opp"));
  if (/^\s*(?:jeg|du|han|hun|vi|dere|de) har egg\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/ lea monni(?!\p{L})/u, " leat monit");
  if (NBL_SRC !== "eng" && up && !/^(sola|solen|månen)$/i.ltx(up[1])) {
    const P = { __proto__: null, jeg: 0, du: 1, han: 2, hun: 2, vi: 3, dere: 4, de: 5 }, k = P[up[1].toLowerCase()] ?? 2, neg = up[2] || up[4] || /aldri/i.ltx(up[0]), v = up[3].toLowerCase();
    const w = v === "stå" ? "lihkkat" : v === "stått" ? "lihkkan" : v === "står" ? (neg ? "lihka" : ["lihkan", "lihkat", "lihkká", "lihkkat", "lihkkabehtet", "lihkket"][k]) : neg ? "lihkkan" : ["lihkken", "lihkket", "lihkai", "lihkaimet", "lihkaidet", "lihkke"][k];
    r = r.lrp(/(?<!\p{L})čuožžil\p{L}*/u, w);
  }
  r = r.lrp(/(?<!\p{L})([Rr])áhkestan(?= (?:du|su|dan|din|sin|mu)(?!\p{L}))/gu, "$1áhkistan");
  if (/^\s*Tom /u.ltx(src)) r = r.lrp(/^(\s*Tom) lean(?= áidna)/u, "$1 lea");
  // Skynd deg = Doama! (pronomini pois), Skynd dere = Doabmet!
  if (/^\s*skynde? (?:deg|dere)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*)Doa(?:ma|pmat) (?:du|don)(?!\p{L})/u, "$1Doama").lrp(/^(\s*)Doa(?:ma|pmat) (?:din|dii)(?!\p{L})/u, "$1Doabmet");
  // Det kommer an på været, It depends on the weather = Dat lea dálkki duohken
  if (/^\s*(?:det (?:kommer (?:helt )?an på|avhenger av|er avhengig av|kom (?:helt )?an på|avhang av)|(?:it|that) (?:all )?(?:depends|depended) on) /iu.ltx(src)) r = r.lrp(/^(\s*)(?:Dat )?([Ll])(ea|ei) (.+) vuolde(?!\p{L})/u, "$1Dat l$3 $4 duohken").lrp(/^(\s*)Leat (.+) vuolde(?!\p{L})/u, "$1Dat lea $2 duohken")
    .lrp(/(dan duohken,?) jus (mun|don|son|mii|dii|sii|dat|moai|doai|soai) (\p{L}+)(?!\p{L})/u, "$1 $3go $2");
  if (/(?<!\p{L})regnet(?!\p{L})/iu.ltx(src) && /(?<!\p{L})det(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})([Rr])ehkenastán(?!\p{L})/gu, (m, c) => (c === "R" ? "Arván" : "arván"));
  if (/(?<!\p{L})travelt(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(?:dan )?asttuheapme(?!\p{L})/u, "hoahppu");
  if (/^\s*å gå på (?:ski|tur)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*)Čuoigga (?:leat|lea) /u, "$1Čuoigat lea ").lrp(/^(\s*)Čuoigga (?:ledje|lei) /u, "$1Čuoigat lei ");
  if (/(?<!\p{L})det (?:er|var|blir) (?:så |veldig |alltid )?(?:fint|godt|hyggelig|koselig|deilig) å(?!\p{L})|\bit (?:is|was|will be) (?:so |very |always |really )?(?:nice|good|lovely|great) to (?:be|see|meet|come|go|have)\b/iu.ltx(src)) r = r.lrp(/(?<=(?:^|\s)[Ll](?:ea|ei) (?:nu |hui |álo )?)(?:čáppat|šiega|buorre|hávski|stuoris)(?= \p{L})/u, "somá");
  if (/^\s*(?:hvordan|hva|åssen) sier man|^\s*how do you say/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(?:don dajat|dadjá)(?!\p{L})/u, "dadjat");
  if (/(?<!\p{L})(?:sulte?n|sultne)(?!\p{L})|\bhungry\b/iu.ltx(src)) r = r.lrp(/(?<=(?:^|\s)[Oo]r\p{L}+ (?:nu |hui |don |mun |son )?)(?:nealggas|nealggi|nealggit|\[hungry\])(?!\p{L})/u, "nelgon");
  if (/\bmissing\b|(?<!\p{L})mangl(?:er|et)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*Dušše (?:okta |guokte |golbma )?)(?:váillaha|váni|váilu)(?=\s*[.!]*\s*$)/u, (m, a) => (/okta |guokte |golbma /.ltx(a) ? a : /\bone\b/i.ltx(src) ? a + "okta " : a) + "váilu");
  if (/^\s*only one (?:came|left|knows)\b/iu.ltx(src)) r = r.lrp(/^(\s*Dušše) (?!okta)/u, "$1 okta ");
  // I am cooking (ilman kohdetta) = málestit, ei vuoššat
  if (/\bcook(?:s|ed|ing)?(?=\s*(?:[.,!?]|$)| (?:every|today|now|at|in|for|tonight|tomorrow|yesterday|with|on)\b)/iu.ltx(src) && !/\b(?:water|soup|coffee|the cook|a cook)\b/iu.ltx(src)) r = r.lrp(/(?<!\p{L})vuošš\p{L}+(?!\p{L})/u, (m) => ({ __proto__: null, vuoššan: "málestan", vuoššat: "málestat", "vuoššá": "málesta", vuoššabehtet: "málestehpet", vuoššet: "málestit", vuoššin: "málestin", vuoššii: "málestii", vuoššai: "málestii", vuoššaimet: "málesteimmet", vuošše: "málestedje", "vuoššán": "málestan" })[m] || m);
  // kala saadaan = goddit (ei duostut, ottaa koppi, eikä darvehit, tarttua)
  if (/\b(?:fish|salmon|trout)\b.*\bcaught\b|(?<!\p{L})(?:fisk|laks|ørret)\p{L}*.*fanget|fanget .*(?:fisk|laks|ørret)/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(?:duostt?\p{L}+|darveh\p{L}+)(?!\p{L})/u, (m) => { const w = r.lmx(/(?<!\p{L})(mun|don|son|mii|dii|sii)(?!\p{L})/iu)?.[1].toLowerCase(); return { __proto__: null, mun: "godden", don: "goddet", son: "gottii", mii: "gottiimet", dii: "gottiidet", sii: "godde" }[w] || m; });
  // Aurinko ja kuu nousevat = badjánit; osata kieliä = máhttit; ikä genetiivissä (guoktelogivihtta jagi boaris)
  if (/(?<!\p{L})(?:sola|sol|solen|månen|the sun|the moon|røyk\p{L}*|smoke)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(geavv|čuožžil)(á|a|at|it)(?!\p{L})|(?<!\p{L})(geavai|čuožžilii)(?!\p{L})/giu, (m, a, b, c) => (c ? "badjánii" : /t$/.ltx(b) ? "badjánit" : "badjána"));
  if (/(?:kan|kunne|xxnkan|xxnkunne|know|knows|knew) (?:ikke )?(?:(?:mange|flere|noen|to|tre|fire|fem|many|several|some|two|three|four|five|these|disse) )?(?:språk|languages)/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(s|S)áht(?=\p{L})/gu, (m, x) => (x === "S" ? "Máht" : "máht"));
  if (/(?:år gammel|år gamle|years old)/iu.ltx(src)) r = r.lrp(/ jahki boaris/u, " jagi boaris");
  // Ihminen makaa sängyssä, lattialla = veallát (ei pelkkä leat); esine: Boka ligger på gulvet = Girji lea láhttis
  if (/(?<!\p{L})(?:ligger|lå|lie|lies|lying|lay|ligge)(?!\p{L}) .*(?<!\p{L})(?:seng\p{L}*|bed|gulvet|floor|sofa\p{L}*|couch|bakken|ground|snøen|snow|grass|gresset)(?!\p{L})/iu.ltx(src)) {
    const V = { __proto__: null, lean: "veallán", leat: "veallát", lea: "veallá", ledjen: "veallájin", ledjet: "veallájit", lei: "veallái", leai: "veallái", leimmet: "vealláimet", ledje: "vealláje", leahkit: "veallát" }, prt = { __proto__: null, veallá: "veallái" };
    r = r.lrp(/^((?:Mun|Don|Son|Mii|Dii|Sii|Beana|Gáhttu|Mánná|\p{Lu}\p{L}+ (?:beana|gáhttu|mánná|eadni|áhčči|viellja|oabbá)) )(lean|leat|lea|ledjen|ledjet|lei|leai|leimmet|ledje) (?=seaŋgg|láhtt|soff|eatnam|muohttag|rásis)/u, (m, a, b) => a + (/^Sii /.ltx(a) && b === "leat" ? "veallájit" : V[b]) + " ");
    r = r.lrp(/^(Mun háliidan )(?:leahkit|leat) (?=seaŋgg|láhtt|soff)/u, "$1veallát ");
  }
  // decided to leave me = guođđit mu (ei munnje)
  if (/(?:leave|forlate) (?:me|us|him|her|them|you|meg|deg|oss|ham|henne|dem)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<=(?:guođđit|guođđá|guođán|guođe|guođát) )(munnje|dutnje|sutnje|midjiide|didjiide|sidjiide)(?!\p{L})/gu, (m) => ({ __proto__: null, munnje: "mu", dutnje: "du", sutnje: "su", midjiide: "min", didjiide: "din", sidjiide: "sin" })[m]);
  // ser bra ut = Dat orru buorre, høres bra ut = Dat gullo buorre (ei adverbi bures)
  if (/^\s*det (?:ser|så|høres|hørtes|virker|virket) .*|^\s*(?:it|that|this) (?:sounds?|sounded|looks?|looked|seems?|seemed) /iu.ltx(src)) r = r.lrp(/^(\s*)(Orru|Orui|Orojii|Gullo|Gullui) (?!go(?!\p{L}))/u, (m, a, v) => `${a}${/^\s*this/i.ltx(src) ? "Dát" : "Dat"} ${v.toLowerCase()} `).lrp(/ (orru|orui|orojii|gullo|gullui) (.*?)bures(?=\s*[.!]*\s*$)/u, " $1 $2buorre");
  if (/(?<!\p{L})(?:tired|trøtte?|slite?n|slitne)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<=(?:^|\s)[Oo](?:run|rut|rru|rro|rrot|rui|ro|rojit|rojedje)(?:go)? (?:\p{L}+ )?)(?:viessan|viesai|váibbas)(?!\p{L})/u, "váiban");
  if (/(?<!\p{L})(?:ser|så|virker|virket)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})nábár ii(?!\p{L})/u, "ii oro");
  if (/\b(?:he|she|it) (?:looks|seems)\b/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(son|dat) orrut(?= \p{L})/u, "$1 orru").lrp(/(?<=orru )viessan(?!\p{L})/u, "váiban");
  if (/(?<!\p{L})kan ikke (?:snakke|lese|skrive)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(in|it|ii|eat|ehpet|eai) sáhte (?=(?:hállat|lohkat|čállit)(?!\p{L}))/gu, "$1 máhte ");
  if (/\b(?:suits?|suited) (?:me|you|him|her|us|them)\b|(?<!\p{L})(?:kler|kledde|passer|passet) (?:meg|deg|ham|henne|oss|dere|dem)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(heiv\p{L}*) (mu|du|su|min|din|sin)(?=\s*(?:[.,!?]|$))/gu, (m, v, p) => `${v} ${{ mu: "munnje", du: "dutnje", su: "sutnje", min: "midjiide", din: "didjiide", sin: "sidjiide" }[p]}`);
  if (/\bago\b/iu.ltx(src)) r = r.lrp(/^(\s*)(\p{L}+) (\p{L}+) dan rájes go /u, "$1$2 $3 áigi ").lrp(/^(\s*)(Jahki|Vahkku|Mánnu|Diibmu|Beaivi) dan rájes go /u, (m, a, w) => `${a}${{ Jahki: "Jagi", Vahkku: "Vahku", Mánnu: "Mánu", Diibmu: "Diimmu", Beaivi: "Beaivvi" }[w]} áigi `);
  r = r.lrp(/(?<!\p{L})([Ii])i šatta goassige (?:seavdnjadas|seavdnjat)(?!\p{L})/gu, "$1i goassige šatta seavdnjat");
  if (/\b(?:got|gets|getting|get|turned|becomes?|became) (?:very |really |so )?cold\b/iu.ltx(src)) r = r.lrp(/(?<!\p{L})((?:Š|š)atta\p{L}*|(?:Š|š)add\p{L}*) ((?:hui |nu )?)nuorvu(?!\p{L})/u, "$1 $2galmmas");
  // The book you gave me is good = Girji maid don addet munnje lea buorre (munnje kuuluu relatiivilauseeseen)
  if (/^\s*(?:the|my|your|this|that|everything|all)\b.* (?:gave|sent|told|showed|bought|made|wrote|lent|brought) (?:me|you|him|her|us|them) (?:is|are|was|were) /iu.ltx(src)) r = r.lrp(/^(\s*\p{L}+(?: \p{L}+)? (?:maid|man|mat|mii|gean) \p{L}+ \p{L}+) (lea|leat|lei|ledje) (.+?) (munnje|dutnje|sutnje|midjiide|didjiide|sidjiide)(?=\s*[.!]*\s*$)/u, "$1 $4 $2 $3");
  if (/^\s*(?:everything|all) (?:that )?(?:i|you|he|she|we|they) /iu.ltx(src)) r = r.lrp(/^(\s*)(?:Visot|Buot) (?:dat |maid )?(?=(?:mun|don|son|mii|dii|sii) )/u, "$1Buot maid ").lrp(/ leat duohta(?!\p{L})/u, " lea duohta");
  // These are the books I need: monikon jälkeen "that" jäi konjunktioksi (ahte); Er dette … = Leago dát …
  if (/\b(?:are|were) (?:these |those |not )?(?:the|my|your|his|her|our|their) \p{L}+ (?:that )?(?:i|you|he|she|we|they) \p{L}+/iu.ltx(src)) { const hum = /\b(?:children|kids|people|men|women|friends|teachers|boys|girls)\b/iu.ltx(src); r = r.lrp(/(?<=(?:leat|ledje|leatgo) (?:dát |dat )?\p{L}+) ahte (?=(?:mun|don|son|mii|dii|sii) )/iu, hum ? " geaid " : " maid "); }
  if (/ (?:gave|sent|showed|told|lent) you(?=\s*[.!?]*\s*$)/iu.ltx(src)) r = r.lrp(/ don(?=\s*[.!?]*\s*$)/u, " dutnje");
  if (/ (?:he|she) sang(?=\s*[.!?]*\s*$)/iu.ltx(src)) r = r.lrp(/(?<= son) lávlut(?=\s*[.!?]*\s*$)/u, " lávllui");
  if (/^\s*(?:(?:er|var) (?:dette|det|den|denne|disse)|(?:is|are|was|were) (?:this|that|it|these|those))(?!\p{L}).*\?/iu.ltx(src)) r = r.lrp(/^(\s*)(Lea|Lei|Leat|Ledje) (?=(?:dát|dat|dán|dan)(?!\p{L}))/u, "$1$2go ");
  if (/^\s*(?:the|my|these|those) (?:children|kids|people|men|women) (?:that |who |whom )?(?:i|you|he|she|we|they) /iu.ltx(src)) { r = r.lrp(/^(\s*\p{Lu}\p{L}+) ahte (?=(?:mun|don|son|mii|dii|sii) )/u, "$1 geaid "); if (/ were /iu.ltx(src)) r = r.lrp(/^(\s*\p{L}+ geaid \p{L}+ \p{L}+) leat /u, "$1 ledje "); }
  if (/^\s*the \p{L}+s (?:that )?(?:i|you|he|she|we|they) /iu.ltx(src)) r = r.lrp(/^(\s*\p{Lu}\p{L}+t) ahte (?=(?:mun|don|son|mii|dii|sii) )/u, "$1 maid ").lrp(/ leat váttis(?=\s*[.!]*\s*$)/u, " leat váddásat");
  if (/^\s*if /iu.ltx(src)) r = r.lrp(/, du (sáhttá|ii)(?!\p{L})/u, (m, v) => (v === "ii" ? ", don it" : ", don sáhtát"));
  // de to siste ukene, the last two weeks = maŋimuš guovtti vahku áigge
  if (/(?<!\p{L})(?:de (?:siste (?:to|tre)|(?:to|tre) siste) (?:ukene|årene|månedene|dagene)|(?:the )?(?:last|past) (?:two|three) (?:weeks|years|months|days))(?!\p{L}| (?:were|are|have been|had been|var|er|har vært|hadde vært|ble|blir)(?!\p{L}))/iu.ltx(src)) {
    const T = { __proto__: null, vahk: "vahku", jag: "jagi", jah: "jagi", mán: "mánu", beai: "beaivvi", beaiv: "beaivvi" };
    r = r.lrp(/(?<!\p{L})(m|M|g|G)(?:aŋimu[sš](?:at)? (guokte|guovtti|golbma|golmma)|(uokte|uovtti|olbma|olmma) maŋimu[sš](?:at)?) (vahk|jag|jah|mán|beaiv|beai)\p{L}*(?: áigge)?(?!\p{L})/u, (m, c, a, b, n) => `${/[MG]/.ltx(c) ? "M" : "m"}aŋimuš ${/^(?:guo|uo)/.ltx(a || b) ? "guovtti" : "golmma"} ${T[n]} áigge`);
  }
  // Something is wrong with the car, Det er noe galt med bilen = Juoga lea boastut biillain
  if (/(?<!\p{L})(?:something(?: is|'s|’s) wrong|det er noe galt)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(?:(J|j)uoga lea|(L|l)ea juoga) (?:vearri|biškon|boastut)(?!\p{L})/u, (m, a, b) => `${/[JL]/.ltx(a || b) ? "J" : "j"}uoga lea boastut`);
  r = nblArki(r, src);
  // Harvinaiset lauseet 31.12.
  if (/^\s*(?:hvor|how) (?:godt|fort|raskt|dårlig|ofte|well|fast|quickly|badly)(?!\p{L})/iu.ltx(src)) r = r.lrp(/^(\s*)(?:Mo|Gosa?|Movt) (?=(?:bures|jođánit|jođáneappot|heajut|fuones)(?!\p{L}))/u, "$1Man ");
  if (/^\s*how hard (?:is|was) (?:it|this|that)/iu.ltx(src)) r = r.lrp(/^(\s*)M(?:o|an) garas (?=le)/u, "$1Man váttis ");
  if (/, (?:not (?:an?|the)|ikke (?:en|et|ei)) \p{L}+\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/^(\s*)(Mun|Don|Son|Mii|Dii|Sii) (?!lean |leat |lea |lehpet |le[id]\p{L}* )(.+), ale (?:okta |nubbi )?(?=\p{L}+\s*[.!]*\s*$)/u, (m, a, p, x) => `${a}${p} ${x}, ${{ __proto__: null, Mun: "in", Don: "it", Son: "ii", Mii: "eat", Dii: "ehpet", Sii: "eai" }[p]} `);
  if (/(?<!\p{L})only one (?!of|who|that|in|here|there|i|we|you)\p{L}+/iu.ltx(src)) r = r.lrp(/^(\s*(?:Mun|Don|Son|Mii|Dii|Sii) \p{L}+) dušše (?!ovtta|okta|ovttain|ovttas)(?=\p{L})/u, "$1 dušše ovtta ");
  if (/(?<!\p{L})(?:until next week|til neste uke)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})([Bb])oahtte vahku(?! rádjái)(?!\p{L})/u, "$1oahtte vahku rádjái");
  if (/(?<!\p{L})(?:hurts?|vondt)(?!\p{L}).* (?:a lot|so much|very much|badly)\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/(?<=(?:juolggit|gieđat|čalmmit|bánit|bealjit|čippit|suorpmat) )bávččagaht\p{L}+ /u, "bávččastit ").lrp(/(?<=bávččast\p{L}+ )ollu(?=\s*[.!]*\s*$)/u, "sakka");
  if (/^\s*(?:is|are|was|were) the (?:light|lights|tv|television|computer|phone|radio) (?:turned|switched) off/iu.ltx(src)) r = r.lrp(/(?<=^\s*Le\p{L}+ )čuovgat(?= )/u, "čuovga").lrp(/(?<!\p{L})(?:jorgaluvvon|jorggihuvvon|časkojuvvon)(?!\p{L})/u, "jáddaduvvon");
  if (/(?<!\p{L})lyset (?:er|var) (?:slått|skrudd) av|^\s*(?:er|var) lyset (?:slått|skrudd) av/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(?:časkojuvvon|jorgaluvvon)(?!\p{L})/u, "jáddaduvvon");
  if (/^\s*the only one who .* was \p{Lu}/iu.ltx(src)) r = r.lrp(/^(\s*Áidna gii .+?) leat (?=\p{Lu}\p{L}+\s*[.!]*\s*$)/u, "$1 lei ");
  if (/(?<!\p{L})navy blue(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})čohkkesalit alit(?!\p{L})/u, "sevdnjesalit");
  if (/ than that \p{L}+\s*[.!?]*\s*$/iu.ltx(src)) r = r.lrp(/ go (?!dat |duot |diet )(?=\p{L}+\s*[.!?]*\s*$)/u, " go dat ");
  if (/(?<!\p{L})good friends(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<=(?:leat|lea) )beavvit(?!\p{L})/u, "buorit ustibat");
  if (/^\s*er alle \p{L}+/iu.ltx(src)) r = r.lrp(/^(\s*)Lea(?:go buohkaid|tgo buot) /u, "$1Leatgo buohkat ");
  if (/svare på (?:det|dette|spørsmålet)\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/^(\s*)Das (lea|lei) (\p{L}+) vástidit/u, "$1Dasa $2 $3 vástidit");
  { const n = /^\s*nå (?:er|var) .*redd for (\p{Lu}\p{Ll}+)\s*[.!?]*\s*$/iu.lex(src), id = n && /^\p{Lu}/u.ltx(n[1]) && lauseNameId(n[1]), f = id && lauseNameForm(n[1], "Sg+Loc"); if (f && f !== n[1]) r = r.lrp(/((?<!\p{L})bal\p{L}+ (?:\p{Lu}\p{Ll}+ )?)\p{Lu}\p{Ll}+(?=\s*[.!?]*\s*$)/u, `$1${f}`); }
  if (/ gode råd/iu.ltx(" " + src)) r = r.lrp(/(?<!\p{L})([Bb])uorre (?=ráđit(?!\p{L}))/u, "$1uorit ").lrp(/(?<!\p{L})lea (?=buorit ráđit)/u, "leat ");
  if (/ledige rom/iu.ltx(src)) r = r.lrp(/(?<!\p{L})rabas (?=lanjat)/u, "friddja ");
  if (/gratis billetter/iu.ltx(src)) r = r.lrp(/((?<!\p{L})(?:guokte|golbma|njeallje|vihtta|guhtta) nuvttá bileaht)at(?!\p{L})/iu, "$1a");
  // Svaret er galt = boastut (ei hullu); Er noe galt? = Leago juoga boastut? (B170-301)
  if (/(?<!\p{L})(?:er|var|blir|ble|være|vært|gikk|går) (?:(?:noe|det|ikke|helt|veldig|litt|alltid|bare) )*(?:galt|feil)(?!\p{L})(?! (?:nummer|vei|dag|sted|hus))/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(?:mielaheapme|biškon)(?!\p{L})/gu, "boastut").lrp(/^(\s*)Leago (?:maidege|mihkke) (?:boastut|sivva)(?!\p{L})/u, "$1Leago juoga boastut").lrp(/^(\s*)Lei(?=go (?:maidege|mihkke) boastut)go (?:maidege|mihkke)/u, "$1Leigo juoga").lrp(/^(\s*)Lea boastut(?=\s*[.!]*\s*$)/u, "$1Dat lea boastut").lrp(/^(\s*)Lei boastut(?=\s*[.!]*\s*$)/u, "$1Dat lei boastut");
  if (/(?<!\p{L})galt nummer(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})mielahis nummar/u, "boasttu nummar");
  // Is something wrong? (oli verbitön tai väärä)
  if (/^\s*(?:is|was) (?:some|any)thing wrong\s*\?/iu.ltx(src)) r = /^\s*was/iu.ltx(src) ? "Leigo juoga boastut?" : "Leago juoga boastut?";
  // Where did you put it, Hvor la du skoene = Gosa (minne; B170-300)
  if (/^\s*(?:where (?:did|do|does|have|has|should|can|will|shall) .*(?<!\p{L})(?:put|lay|laid|place|placed)(?!\p{L})|hvor (?:(?:har|skal|kan|bør|må) .*(?<!\p{L})(?:legge|lagt|sette|satt|stille|stilt)|la|legger|satte|setter|stilte|stiller)(?!\p{L}))/iu.ltx(src)) r = r.lrp(/^(\s*)Gos(?= .*(?<!\p{L})bi(?:dj|j))/u, "$1Gosa");
  // Once upon a time there was a fox = Lei okte rieban (B170-302)
  if (/^\s*once upon a time/iu.ltx(src)) r = r.lrp(/^(\s*)Oktii \[upon\] áigi,? lei (?=\p{L})/u, "$1Lei okte ").lrp(/^(\s*)Oktii \[upon\] áigi,? ledje (?=\p{L})/u, "$1Ledje oktii ").lrp(/^(\s*)Oktii \[upon\] áigi/u, "$1Oktii");
  // I feel like sleeping = Mus lea miella oađđit; I feel tired = Mun dovddan iežan váiban (B170-303)
  if (/(?<!\p{L})feels? like \p{L}+ing(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<=(?<!\p{L})(?:lea|leat|leago dus|leago sus|leago dis) )hállu(?!\p{L})/iu, "miella");
  if (/(?<!\p{L})(?:feels?|felt|feeling) (?:so |very |a bit |really )?tired(?!\p{L})|(?<!\p{L})føl(?:er|te) (?:meg|deg|seg|oss|dere) (?:så |veldig |litt )?(?:trett|trøtt|sliten|slitne)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(dovd\p{L}+) ((?:nu|hui|veaháš) )?(?:viessan|váiban|váibamat)(?!\p{L})/iu, (m, v, a) => { const X = { __proto__: null, dovddan: "iežan", dovden: "iežan", dovddat: "iežat", dovdá: "iežas", dovddai: "iežas", dovdat: "iežamet", dovddaimet: "iežamet", dovdet: /they|(?:^| )de /iu.ltx(src) ? "iežaset" : "iežat" }[v.toLowerCase()]; return X ? `${v} ${X} ${a || ""}váiban` : m; });
  if (/\bwhat(?: is|'s|’s) wrong\b|(?<!\p{L})hva er galt(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})Mii lea (?:vearri|biškon|mielaheapme)(?!\p{L})/u, "Mii lea boastut");
  if (/\bthan (?:it|that)\s*[.!?]*\s*$/iu.ltx(src)) r = r.lrp(/ go (?:dan|das|duot)(?=\s*[.!?]*\s*$)/u, " go dat");
  if (/(?<!\p{L})de andre \p{Ll}+/iu.ltx(src)) r = r.lrp(/(?<!\p{L})(S|s)ii eará (?=\p{Ll}+t(?!\p{L}))/u, (m, c) => `${c === "S" ? "D" : "d"}at eará `);
  if (/ er mange\s*[.!]*\s*$/iu.ltx(src)) r = r.lrp(/ leat máŋggasiid(?=\s*[.!]*\s*$)/u, " leat ollu");
  // Hva koster det å bo her = Man ollu máksá orrut dáppe (oli Mii máksá dan orrut)
  if (/^\s*(?:hva|hvor mye) koster det å |^\s*(?:how much|what) does it cost to /iu.ltx(src)) r = r.lrp(/^(\s*)(?:Mii|Maid|Man ollu) (?:dat )?máksá (?:dan )?/u, "$1Man ollu máksá ");
  // Vesi kiehuu = duoldá (vuoššat = keittää)
  if (/(?<!\p{L})(?:vannet|the water|water) (?:er|is|was|koker|kokte|boils|boiled|kokar)(?!\p{L})/iu.ltx(src)) r = r.lrp(/(?<!\p{L})([Čč]áhci) vuoššá(?!\p{L})/u, "$1 duoldá").lrp(/(?<!\p{L})([Čč]áhci) vuoššai(?!\p{L})/u, "$1 duolddai");
  r = r.lrp(/^(\s*)Leago (\p{L}+) oarbinaččat(?!\p{L})/u, "$1Leatgo $2 oarbinaččat");
  if (/^\s*har (?:du|dere|de|han|hun) dyr\s*\??\s*$/iu.ltx(String(text || ""))) r = r.lrp(/^(\s*)Leago (\p{L}+) ealli(?!\p{L})/u, "$1Leatgo $2 eallit");
  return r;
}
// Norjan arkilauseita, jotka menivät väärään sanaan (28.12.): tar feil, turen tok to timer, babyen, søsken, det blåser, stå opp, butikken åpner
const nblTimesWord = (n) => { const w = { __proto__: null, en: "xxsmeoktii", to: "xxsmeguktii", tre: "xxsmegolbmii", fire: "xxsmenjelljii", fem: "xxsmevihttii", seks: "xxsmeguhttii" }[n.toLowerCase().split(" ")[0]]; return /^\p{Lu}/u.ltx(n) ? w.replace("xxsme", "Xxsme") : w; };
const nblTimesUnit = (p) => (/^uk/i.ltx(p) ? "xxsmevahkus" : /^dag/i.ltx(p) ? "xxsmebeaivvis" : /^må/i.ltx(p) ? "xxsmemánus" : "xxsmejagis");
// Norjan substantiivi, joka näyttää muulta sanalta tai jonka ensimmäinen vastine on väärä (sanatesti 28.12.). a = vain
// artikkelin tai omistajan (ja adjektiivin) jälkeen: et tre, ei skje, en kald vår; muut aina.
const NBL_NOUNS = { __proto__: null, a: { __proto__: null, linje: "linnjá", tre: "muorra", får: "sávza", gren: "oaksi", rede: "beassi", skje: "baste", skuffe: "lođá", vise: "viisa", bredd: "gáddi", åre: "áiru", bør: "noađđi", feil: "meattáhus", grunn: "sivva", "vår": "giđđa", helt: "sáŋgár", fisk: "guolli", glass: "lássa" },
  n: { __proto__: null, band: ["musihkkajoavku", "Sg+Indef"], bandet: ["musihkkajoavku", "Sg+Def"], bandene: ["musihkkajoavku", "Pl+Def"], "skatt": ["vearru", "Sg+Indef"], "skatten": ["vearru", "Sg+Def"], "skatter": ["vearru", "Pl+Indef"], "skattene": ["vearru", "Pl+Def"], "skudd": ["skuohtta", "Sg+Indef"], "skuddet": ["skuohtta", "Sg+Def"], "skuddene": ["skuohtta", "Pl+Def"], "breen": ["jiehkki", "Sg+Def"], "breene": ["jiehkki", "Pl+Def"], "kløtsj": ["lakti", "Sg+Indef"], "kløtsjen": ["lakti", "Sg+Def"], "clutch": ["lakti", "Sg+Indef"], "clutchen": ["lakti", "Sg+Def"], "gjenoppliving": ["jiellun", "Sg+Indef"], "gjenopplivinga": ["jiellun", "Sg+Def"], "gjenopplivingen": ["jiellun", "Sg+Def"], "lenka": ["liŋka", "Sg+Def"], "lenken": ["liŋka", "Sg+Def"], "lenke": ["liŋka", "Sg+Indef"], "lenker": ["liŋka", "Pl+Indef"], "lenkene": ["liŋka", "Pl+Def"], "linken": ["liŋka", "Sg+Def"], "link": ["liŋka", "Sg+Indef"], "informasjon": ["diehtu", "Pl+Indef"], "informasjonen": ["diehtu", "Pl+Def"], "finalen": ["finála", "Sg+Def"], "finale": ["finála", "Sg+Indef"], "skrutrekker": ["skruvvaruovdi", "Sg+Indef"], "skrutrekkeren": ["skruvvaruovdi", "Sg+Def"], "skrutrekkere": ["skruvvaruovdi", "Pl+Indef"], "skrutrekkerne": ["skruvvaruovdi", "Pl+Def"], "meisel": ["luovččan", "Sg+Indef"], "meiselen": ["luovččan", "Sg+Def"], "meisler": ["luovččan", "Pl+Indef"], "meislene": ["luovččan", "Pl+Def"], "jekk": ["fápmovinte", "Sg+Indef"], "jekken": ["fápmovinte", "Sg+Def"], "jekker": ["fápmovinte", "Pl+Indef"], "jekkene": ["fápmovinte", "Pl+Def"], "printer": ["čálán", "Sg+Indef"], "printere": ["čálán", "Pl+Indef"], "skriveren": ["čálán", "Sg+Def"], "skriverne": ["čálán", "Pl+Def"], "giret": ["gira", "Sg+Def"], "girene": ["gira", "Pl+Def"], laderen: ["generáhtor", "Sg+Def"], zqwound: ["hávvi", "Sg+Def"], zqtyre: ["deahkka", "Sg+Def"], zqglue: ["liibma", "Sg+Def"], zqdrill: ["bora", "Sg+Def"], zqfile: ["fiila", "Sg+Def"], zqwage: ["bálká", "Sg+Def"], zqwitness: ["vihtan", "Sg+Def"], zqspecs: ["čalbmeláset", "Pl+Def"], teip: ["teaipa", "Sg+Indef"], teipen: ["teaipa", "Sg+Def"], "støpsel": ["bunci", "Sg+Indef"], "støpselet": ["bunci", "Sg+Def"], pillen: ["tableahtta", "Sg+Def"], pille: ["tableahtta", "Sg+Indef"], piller: ["tableahtta", "Pl+Indef"], pillene: ["tableahtta", "Pl+Def"], tanga: ["basttat", "Pl+Indef"], app: ["heivehus", "Sg+Indef"], appen: ["heivehus", "Sg+Def"], apper: ["heivehus", "Pl+Indef"], appene: ["heivehus", "Pl+Def"], "snøras": ["uđas", "Sg+Indef"], "snøraset": ["uđas", "Sg+Def"], "snøskred": ["uđas", "Sg+Indef"], "snøskredet": ["uđas", "Sg+Def"], breddene: ["gáddi", "Pl+Def"], britene: ["brihttalaš", "Pl+Def"], fisker: ["guolli", "Pl+Indef"], fisk: ["guolli", "Sg+Indef"], glass: ["lássa", "Pl+Indef"], glasset: ["lássa", "Sg+Def"], glassene: ["lássa", "Pl+Def"], rein: ["boazu", "Pl+Indef"], planter: ["šaddu", "Pl+Indef"], bredden: ["gáddi", "Sg+Def"], same: ["sápmelaš", "Sg+Indef"], samen: ["sápmelaš", "Sg+Def"], svensker: ["ruoŧŧelaš", "Pl+Indef"], svenskene: ["ruoŧŧelaš", "Pl+Def"], pris: ["haddi", "Sg+Indef"], prisen: ["haddi", "Sg+Def"], priser: ["haddi", "Pl+Indef"], prisene: ["haddi", "Pl+Def"], flue: ["čuru", "Sg+Indef"], flua: ["čuru", "Sg+Def"], fluen: ["čuru", "Sg+Def"], fluer: ["čuru", "Pl+Indef"], fluene: ["čuru", "Pl+Def"], hule: ["bákteráigi", "Sg+Indef"], hula: ["bákteráigi", "Sg+Def"], hulen: ["bákteráigi", "Sg+Def"], huler: ["bákteráigi", "Pl+Indef"], hulene: ["bákteráigi", "Pl+Def"], slange: ["gearpmaš", "Sg+Indef"], slangen: ["gearpmaš", "Sg+Def"], slanger: ["gearpmaš", "Pl+Indef"], slangene: ["gearpmaš", "Pl+Def"], folkesang: ["álbmotlávlla", "Sg+Indef"], folkesangen: ["álbmotlávlla", "Sg+Def"], folkesanger: ["álbmotlávlla", "Pl+Indef"], folkesangene: ["álbmotlávlla", "Pl+Def"], hjerne: ["vuoigŋašat", "Pl+Def"], hjernen: ["vuoigŋašat", "Pl+Def"], blad: ["lasta", "Sg+Indef"], bladet: ["lasta", "Sg+Def"], blader: ["lasta", "Pl+Indef"], bladene: ["lasta", "Pl+Def"], blada: ["lasta", "Pl+Def"],
  "tanke": ["jurdda", "Sg+Indef"], "tanken": ["jurdda", "Sg+Def"], "tanker": ["jurdda", "Pl+Indef"], "tankene": ["jurdda", "Pl+Def"], "spilleren": ["spealli", "Sg+Def"], "spillerne": ["spealli", "Pl+Def"], "genser": ["buser", "Sg+Indef"], "genseren": ["buser", "Sg+Def"], "gensere": ["buser", "Pl+Indef"], "genserne": ["buser", "Pl+Def"], "vase": ["rásselihtti", "Sg+Indef"], "vasen": ["rásselihtti", "Sg+Def"], "vaser": ["rásselihtti", "Pl+Indef"], "vasene": ["rásselihtti", "Pl+Def"], "saldo": ["sáldo", "Sg+Indef"], "saldoen": ["sáldo", "Sg+Def"], "ferd": ["mátki", "Sg+Indef"], "ferden": ["mátki", "Sg+Def"], "motorvei": ["mohtorgeaidnu", "Sg+Indef"], "motorveien": ["mohtorgeaidnu", "Sg+Def"], "motorveier": ["mohtorgeaidnu", "Pl+Indef"], "motorveiene": ["mohtorgeaidnu", "Pl+Def"], "rundreise": ["birramátki", "Sg+Indef"], "rundreisen": ["birramátki", "Sg+Def"], "rundreiser": ["birramátki", "Pl+Indef"], "rundreisene": ["birramátki", "Pl+Def"], "energi": ["energiija", "Sg+Indef"], "energien": ["energiija", "Sg+Def"], "univers": ["máilmmiávus", "Sg+Indef"], "universet": ["máilmmiávus", "Sg+Def"], "hær": ["militeara", "Sg+Indef"], "hæren": ["militeara", "Sg+Def"], "gutta": ["bárdni", "Pl+Def"], "skriveblokk": ["čállingirji", "Sg+Indef"], "skriveblokken": ["čállingirji", "Sg+Def"], "skriveblokker": ["čállingirji", "Pl+Indef"], "skriveblokkene": ["čállingirji", "Pl+Def"], "notis": ["almmuhus", "Sg+Indef"], "notisen": ["almmuhus", "Sg+Def"], "notiser": ["almmuhus", "Pl+Indef"], "notisene": ["almmuhus", "Pl+Def"] } };
const ENX = { __proto__: null, "fishnet": "fierbmi", "brake": "goazan", "clutch": "lakti", "screwdriver": "skruvvaruovdi", "wrench": "molssačoavdda", "spanner": "molssačoavdda", "jack": "fápmovinte", "chisel": "luovččan", "windscreen": "ovdaláse", "windshield": "ovdaláse", "gear": "gira", "pill": "tableahtta", "bandage": "bandáša", "nail": "spiikkár", "tape": "teaipa", "speaker": "skájan", "hearing aid": "guldalanbierggas", "steering wheel": "stivrran", "patient": "buohcci", "pump": "pumpa", "file folder": "gihpa", "folder": "máhppa", "menu": "fállu", "browser": "neahttalohkki", "fine": "sáhkku", "inflammation": "vuolši", "depression": "šlundivuohta", "stress": "streassa", "headphone": "bealjus", "board": "fiellu" };
for (const [w, s] of Object.entries(ENX)) [["a", "Sg+Indef"], ["b", "Sg+Def"], ["c", "Pl+Indef"], ["d", "Pl+Def"]].forEach(([e, t]) => { NBL_NOUNS.n[`zq${w.lrp(/ /g, "")}${e}`] = [s, t]; });
function nblNouns(toks) {
  const all0 = toks.map((x) => x.w || "").join(" ");
  toks.forEach((t, i) => {
    if (t.w && /^tank/.ltx(t.w) && /(?<!\p{L})(?:tom|full|fyll\p{L}*|bensin|diesel|liter|vann|olje|soldat\p{L}*|kjør\p{L}*)(?!\p{L})/u.ltx(all0)) return;  // tanken er tom = táŋka
    if (!t.w || t.fixed || t.punct || NBL_SRC === "eng" && !/^(samen?|svensker|svenskene|glass|britene|zq[a-z]+|skudd(?:et|ene)?)$/.ltx(t.w)) return;
    if (t.w === "helt" && toks[i + 1]?.w && !toks[i + 1].punct && !/^(som|for|og|i|på|fra|er|var|blant|til|når|men|av|har|kan)$/.ltx(toks[i + 1].w)) return;  // en helt ny bil, en helt annen
    if (/^samen?$/.ltx(t.w) && /^(den|det|de|dei|dette|denne)$/.ltx(toks[i - 1]?.w || "")) return;  // nynorsk den same = den samme
    // same giella, i samen (huono teksti: samisk, Sápmi) ennallaan; vain ihminen
    if (/^samen?$/.ltx(t.w) && (/^(i|til|fra)$/.ltx(toks[i - 1]?.w || "") || toks[i + 1]?.w && !toks[i + 1].punct && nblForms(toks[i + 1].w).some((f) => f.pos === "N" || f.pos === "A") && !nblForms(toks[i + 1].w).some((f) => f.pos === "V" && /^(Prs|Prt)$/.ltx(f.cell)))) return;
    let hit = null, k = i - 1;
    const a = NBL_NOUNS.a[t.w];
    if (a) {
      while (k > 0 && toks[k].w && (nblForms(toks[k].w).some((f) => f.pos === "A") && !/^(en|ei|et|min|mitt|mi)$/.ltx(toks[k].w))) k--;
      const p = toks[k]?.w || "", art = /^(en|ei|et|ett)$/.ltx(p) && toks[k + 1]?.w !== "av", poss = /^(min|mi|mitt|din|di|ditt|hans|hennes|vår|vårt)$/.ltx(p) && !/^(vår|feil|får|tre)$/.ltx(t.w), nx = toks[i + 1];
      if ((art || poss) && !(t.w === "tre" && nx && !nx.punct && nblForms(nx.w || "").some((f) => f.pos === "N" && /^Pl/.ltx(f.cell || "")))
        || t.w === "vår" && /^(hver|neste|forrige|hele|denne|sen|tidlig)$/.ltx(p) && (!nx || nx.punct || !nblForms(nx.w || "").some((f) => f.pos === "N"))
        || t.w === "feil" && /^(mange|noen|ingen|flere|få|to|tre|fire|store|små)$/.ltx(toks[i - 1]?.w || "")) hit = [a, t.w === "feil" && !art ? "Pl+Indef" : "Sg+Indef"];
      if (hit && t.w === "åre" && /åre i (?:kroppen|armen|hånda|hånden|foten|beinet|halsen)/.ltx(all0)) hit[0] = "suotna";
    }
    if (!hit && NBL_NOUNS.n[t.w] && !(t.w === "hule" && toks[i + 1]?.w === "ut")) {
      hit = NBL_NOUNS.n[t.w];
      if (/^skatt/.ltx(t.w) && /(?:^| )(?:fant|finne|finner|funnet|skjult\S*|gjemt\S*|kiste\S*|gull|øya|øyen|pirat\S*|sjørøver\S*|leter|lette|lete|gravd\S*|grave|min|nedgravd\S*|kart|kartet|kjære|verdifull\S*|uerstattelig\S*|skattekiste\S*)(?: |$)/.ltx(all0)) hit = null;
      if (/^lenke/.ltx(t.w) && /(?:^| )(?:hund\S*|jern\S*|fange\S*|bundet|fast|låst)(?: |$)/.ltx(all0)) hit = null;
      if (/^pris/.ltx(t.w) && /(?:^| )(?:vant|vinne|vinner|vunnet|fikk|får|få|tildelt|deler|delte|nobel\S*|beste|fortjen\S*|opptjen\S*|mottok|mottar|hedre\S*)(?: |$)/.ltx(all0)) hit = null;
      const pw = toks[i - 1]?.w || "", nw = toks[i + 1]?.w || "", many = /^(to|tre|fire|fem|seks|sju|syv|åtte|ni|ti|mange|flere|noen|\d+|two|three|four|five|six|many|several|some)$/.ltx(pw) || toks[i - 1]?.kind === "num";
      if (/^(fisker|glass)$/.ltx(t.w) && !many) hit = null;
      if (hit && /^(fisker|glass)$/.ltx(t.w) && !/^(mange|flere|noen|many|several|some)$/.ltx(pw)) hit = [hit[0], "Sg+Indef"];
      if (/^glass/.ltx(t.w) && /(?:^| )(?:vindu\S*|ruter?|ruta|bil\S*|knust\S*|knuste|dør\S*|briller)(?: |$)/.ltx(all0)) hit = null;
      if (t.w === "fisk" && !(i === 0 && (!toks[i + 1] || toks[i + 1].punct))) hit = null;
      if (t.w === "rein" && !(/^(er|var|sto|står|går|gikk|ligger|lå|kommer|kom|løper|løp|har|hadde|ser|så|eter|spiser|eier|slakter|mange|noen)$/.ltx(pw) && /^(på|i|ved|her|der|langs|over|nær|fra|og)$/.ltx(nw) && /(?:^| )(?:det|vi|de|jeg|noen|mange) /.ltx(all0))) hit = null;
      if (t.w === "planter" && !(i === 0 && toks[i + 1]?.w && nblForms(nw).some((f) => f.pos === "V" && /^(Prs|Prt)$/.ltx(f.cell)) || many || /^(grønne|store|små|ville|noen)$/.ltx(pw))) hit = null;
      if (/^flue/.ltx(t.w) && /(?:^| )(?:fisk\S*|stang\S*|krok\S*|binde\S*|sluk\S*)(?: |$)/.ltx(all0)) hit = null;
      if (/^blad/.ltx(t.w) && !/(?:^| )(?:tre|treet|trær|trærne|trea|bjørk\S*|høst\S*|vår\S*|grein\S*|gren\S*|faller|falt|falle|gul|gule|grønne|grønt|grønn|brune|røde)(?: |$)/.ltx(all0)) hit = null;
    }
    if (!hit) return;
    const id = nblCandidatesSme(hit[0], "N"); if (!id) return;
    t.smeId = id; t.supN = { id, sme_lemma: hit[0], pos: "N" }; t.an = [{ base: hit[0], pos: "N", cell: hit[1] }]; t.smeNoun = true;
  });
}
// Kansallisuus ihmisestä on -laš (Hun er finsk = Son lea suopmelaš), ei kieli (suomagiella). Sanakirjan mukaan.
const NBL_NATION = { __proto__: null, norsk: "norgalaš", norwegian: "norgalaš", finsk: "suopmelaš", finnish: "suopmelaš", svensk: "ruoŧŧelaš", swedish: "ruoŧŧelaš", dansk: "dánskalaš", danish: "dánskalaš", samisk: "sápmelaš", sami: "sápmelaš", "sámi": "sápmelaš", saami: "sápmelaš", russisk: "ruoššalaš", russian: "ruoššalaš", tysk: "duiskalaš", german: "duiskalaš", fransk: "fránskalaš", french: "fránskalaš", spansk: "espánnjalaš", spanish: "espánnjalaš", japansk: "japánalaš", japanese: "japánalaš", amerikansk: "amerihkálaš", american: "amerihkálaš", kinesisk: "kiinnálaš", chinese: "kiinnálaš", italiensk: "itálialaš", italian: "itálialaš", koreaner: "korealaš", korean: "korealaš", koreansk: "korealaš", brite: "brihttalaš", british: "brihttalaš" };
const NBL_WHO = "(?:jeg|du|han|hun|vi|dere|de|i|you|he|she|we|they|who|hvem|(?:min|mi|din|hans|hennes|my|your|his|her) \\p{L}+|(?:far|mor|bror|søster|venn|kone|mann|kjæreste|lærer)(?:en|a)? (?:min|mi|din|hans|hennes)|(?:mannen|kvinnen|dama|jenta|gutten|læreren|the (?:man|woman|girl|boy|teacher))|\\p{L}+)";
function nblNation(text) {
  const keys = Object.keys(NBL_NATION).join("|"), end = "(?=\\s*(?:[.,!?]|$)|\\s+(?:og|men|and|but)(?!\\p{L}))", neg = "((?:ikke |not |også |also |helt )?)";
  const word = (who, adj) => { const b = NBL_NATION[adj.toLowerCase().lrp(/^((?:nor|fin|sven|dan|sami|russi|ty|fran|span|japan|amerikan|kinesi|italien)sk)e$/, "$1")]; return b && `xxsme${/^(?:vi|dere|de|we|they)$/i.ltx(who) ? b.lrp(/š$/, "ččat") : b}`; };
  const person = (w) => { const l = w.toLowerCase(); if (/ /.ltx(l)) return !/(?:bok|bil|mat|hus|avis|språk|navn|book|car|food|house|name|language|phone|telefon|musikk|music)/.ltx(l); if (/^(?:jeg|du|han|hun|vi|dere|de|i|you|he|she|we|they|who|hvem|mannen|kvinnen|dama|jenta|gutten|læreren)$/.ltx(l)) return true; return /^\p{Lu}/u.ltx(w) && typeof lauseNameId === "function" && !!lauseNameId(w); };
  return text
    .lrp(new RegExp(`(?<!\\p{L})(${NBL_WHO}) (er|var|am|is|are|was|were) ${neg}((?:${keys})e?)${end}`, "giu"), (m, w, v, n, a) => person(w) && word(w, a) ? `${w} ${v} ${n}${word(w, a)}` : m)
    .lrp(new RegExp(`(?<!\\p{L})(er|var|is|are|was|were) (jeg|du|han|hun|vi|dere|de|you|he|she|we|they) ${neg}((?:${keys})e?)${end}`, "giu"), (m, v, w, n, a) => `${v} ${w} ${n}${word(w, a) || a}`)
    .lrp(new RegExp(`(?<!\\p{L})(ser|så) ((?:jeg|du|han|hun|vi|dere|de) )?${neg}((?:${keys})e?) ut(?!\\p{L})`, "giu"), (m, v, w, n, a, o, s) => { const x = (w || (s.slice(0, o).lmx(/(\p{L}+)\s*$/u) || [])[1] || "").trim(); return `${v} ${w || ""}${n}${word(x, a) || a} ut`; });
}
// Hän mursi jalkansa: Sus doddjui juolgi (doddjot + omistaja lokatiivissa), ei cuvkii juolggi. Norja ja englanti
const NBL_BONE = { __proto__: null, beinet: "juolgi", foten: "juolgi", leg: "juolgi", foot: "juolgi", armen: "giehta", arm: "giehta", "hånden": "giehta", "hånda": "giehta", hand: "giehta", fingeren: "suorbma", finger: "suorbma", nesen: "njunni", nesa: "njunni", nose: "njunni" };
function nblBone(text) {
  const P = { __proto__: null, jeg: "Mus", i: "Mus", du: "Dus", you: "Dus", han: "Sus", hun: "Sus", he: "Sus", she: "Sus", vi: "Mis", we: "Mis", de: "Sis", they: "Sis" };
  // Brakk du foten? Did you break your leg? Have you broken your arm?
  text = text.lrp(/^(\s*)(?:(brakk|did)|(har|have|has)) (jeg|du|han|hun|vi|de|i|you|he|she|we|they) (?:break |broken |brukket )?(?:(?:my|your|his|her|the|an|a) )?(beinet|foten|armen|hånden|hånda|fingeren|nesen|nesa|leg|foot|arm|hand|finger|nose)(?: (?:min|mitt|din|ditt|sin|sitt))?(?=\s*\?)/iu, (m, a, p, h, s, b) => (h && !/broken|brukket/i.ltx(m) || /^did/i.ltx(p || "") && !/break/i.ltx(m) ? m : `${a}xxsme${p ? "Doddjuigo" : "Leago"} xxsme${P[s.toLowerCase()].toLowerCase()}${p ? "" : " xxsmedoddjon"} xxsme${NBL_BONE[b.toLowerCase()]}`));
  return text.lrp(/^(\s*)(jeg|du|han|hun|vi|de|i|you|he|she|we|they|\p{Lu}\p{Ll}+) (brakk|brakk av|broke|(?:har|hadde|has|have|had) (?:brukket|broken)) (?:(?:my|your|his|her|the|an|a) )?(beinet|foten|armen|hånden|hånda|fingeren|nesen|nesa|leg|foot|arm|hand|finger|nose)(?: (?:min|mitt|din|ditt|sin|sitt))?(?!\p{L})/iu, (m, a, s, v, b) => {
    const p = P[s.toLowerCase()] || (lauseNameId(s) ? lauseNameForm(s, "Sg+Loc") : null); if (!p) return m;
    return `${a}xxsme${p} ${/^(?:har|has|have)/i.ltx(v) ? "xxsmelea xxsmedoddjon" : /^had/i.ltx(v) ? "xxsmelei xxsmedoddjon" : "xxsmedoddjui"} xxsme${NBL_BONE[b.toLowerCase()]}`; });
}
const NBL_STUFF = "plast|plastikk|tre|stein|metall|jern|gull|sølv|skinn|ull|glass|leire|papir|bein|horn|stål|bomull|is|snø|mel|melk";
function nblEveryday(text) {
  text = nblBoth(nblTriple(text, false))
    // Ha salt i suppa = Bija (ei leage)
    .lrp(/^(\s*)(ikke )?(?:ha|putt) (?!(?:det|en|ei|et|deg|dere|meg|tid|tillit|tro)(?!\p{L}))(?=(?:(?:litt|mer|mye|noe) )?\p{Ll}+ (?:i|på|oppi|oppå)(?!\p{L}))/iu, (m, a, n) => `${a}${n ? "Ikke legg " : "Legg "}`)
    .lrp(/(?<!\p{L})(burde(?: ikke)?) hvile(?!\p{L})/giu, "$1 xxsmevuoiŋŋastit").lrp(/^(\s*når (?:er|var) \p{L}+) født(?!\p{L})/iu, "$1 xxsmeriegádan")
    .lrp(/(?<!\p{L})((?:av|blant) (?:oss|dere|dem)) (tar|tok)( ikke| aldri)? feil(?!\p{L})/giu, (m, a, v, n) => `${a} ${/r$/i.ltx(v) ? "er" : "var"}${n || ""} xxsmevearis`)
    .lrp(/(?<!\p{L})(tar|tok) aldri feil(?!\p{L})/giu, (m, v) => `${/r$/i.ltx(v) ? "er" : "var"} aldri xxsmevearis`)
    .lrp(/^(\s*(?:er|var|ble) (?:\p{Ll}+(?:en|et|a) )(?:(?:min|din|hans|hennes|deres|vår) )?)svart(?=\s*\?)/iu, "$1xxsmečáhppat")
    .lrp(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de|\p{Lu}\p{Ll}+) (reiste|reiser) (?=(?:med|alene|sammen|mye|ofte|rundt|i går|i fjor|i dag|i morgen)(?!\p{L}))/gu, (m, p, v) => { const k = NBL_P[p.toLowerCase()] ?? (lauseNameId(p) ? 2 : -1); return k < 0 ? m : `${p} xxsme${(v === "reiste" ? ["mátkkoštin", "mátkkoštit", "mátkkoštii", "mátkkošteimmet", "mátkkošteiddet", "mátkkoštedje"] : ["mátkkoštan", "mátkkoštat", "mátkkošta", "mátkkoštit", "mátkkoštehpet", "mátkkoštit"])[k]} `; });
  text = text.lrp(/(?<!\p{L})(bussen|toget|flyet|ferga|fergen|båten|trikken)( (?:min|din|vår))? går (?=om )/giu, "$1$2 drar ").lrp(/^håper (?=(?:at )?(?:jeg|du|han|hun|vi|dere|de|det)(?!\p{L})(?! å )[^?]*$)/iu, "Jeg håper ")
    .lrp(/(?<!\p{L})kom(mer)? for (?:sent|seint) til (toget|bussen|flyet|ferga)(?!\p{L})/giu, (m, a, b) => `mist${a ? "er" : "et"} ${b}`)
    .lrp(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de) (er|var) (?:så )?(?:lei|trøtt) av (?=\p{L})/giu, (m, p, v) => `${p} ${v} lei av `)
    // om en time = diimmu geahčen, om en halv time = beali diimmu geahčen (ei "tieto jostakin": vet, spør)
  text = text.lrp(/(?<!\p{L})om (?:en|et|ei) (halv time|time|times tid|uke|ukes tid|måned|dag|minutt|år|halvtime)(?=\s*(?:[.,!?]|$)| (?:eller|og|når|drar|kommer|går|skal|er|reiser)(?!\p{L}))/giu, (m, u) => ({ "halv time": "xxsmebeali xxsmediimmu", halvtime: "xxsmebeali xxsmediimmu", time: "xxsmediimmu", "times tid": "xxsmediimmu", uke: "xxsmevahku", "ukes tid": "xxsmevahku", "måned": "xxsmemánu", dag: "xxsmebeaivvi", minutt: "xxsmeminuhta", "år": "xxsmejagi" })[u.toLowerCase()] + " xxsmegeahčen")
    // på vei hjem = mátkkis ruoktot
    .lrp(/(?<!\p{L})((?:er|var|være|vært)(?: (?:jeg|du|han|hun|vi|dere|de))?(?: (?:ikke|allerede|nå|snart|også))*) på vei(?!\p{L}| til å )/giu, "$1 xxsmemátkkis")
    // bor ved siden av = orru ránnjás
    .lrp(/(?<!\p{L})(bor|bodde|bo|bodd) (?:(?:rett|like) )?ved siden av(?=\s*(?:[.,!?]|$)| er | var | har | og )/giu, "$1 xxsmeránnjás")
    // tom for strøm
    .lrp(/(?<!\p{L})(telefonen|mobilen)(?: (min|din|hans|hennes|vår|deres))? (er|var) (?:tom for strøm|tom|utladet|utlada|død|dau)(?!\p{L})/giu, (m, t, o, v) => { const p = { __proto__: null, min: "mu", din: "du", hans: "su", hennes: "su", "vår": "min", deres: "sin" }[(o || "").toLowerCase()] || ""; const w = p ? [p, "telefovnna"] : ["telefovnna"]; if (/^\p{Lu}/u.ltx(t)) w[0] = w[0].charAt(0).toUpperCase() + w[0].slice(1); return w.map((x) => "xxsme" + x).join(" ") + ` xxsmeakkumuláhtor xxsme${/er/i.ltx(v) ? "lea" : "lei"} xxsmeguorus`; })
    .lrp(/(?<!\p{L})(batteriet)((?: på \p{L}+)?(?: (?:min|mitt|din|ditt))?) (er|var) (?:dødt|flatt|tomt|utladet|tom for strøm)(?!\p{L})/giu, "$1$2 $3 tomt").lrp(/(?<=(?:er|var) )tomt? for (?:strøm|batteri)(?!\p{L})/giu, "xxsmeguorus")
    // et bord til fire = njealji olbmui
    .lrp(/(?<!\p{L})(bord|bordet|rom|hytte|billetter|mat|middag) (?:til|for) (to|tre|fire|fem|seks|sju|syv|åtte|ni|ti)(?: (?:personer|stykker|mennesker))?(?=\s*(?:[.,!?]|$)| (?:i|på|klokka|klokken|og|ved)(?!\p{L}))/giu, (m, b, n) => `${b} xxsme${NBL_FOLK[n.toLowerCase()]} xxsmeolbmui`)
    .lrp(/(?<!\p{L})(sving|svinger|svingte|svinge|snu|ta) til venstre(?!\p{L})/giu, (m, v) => `${{ __proto__: null, sving: "ta", svinger: "xxsmejorgala", svingte: "xxsmejorgalii", svinge: "xxsmejorgalit", snu: "ta", ta: "ta" }[v.toLowerCase()]} til venstre`.lrp(/^ta til venstre$/, "xxsmejorgal xxsmegurutbeallái").replace("til venstre", "xxsmegurutbeallái")).lrp(/(?<!\p{L})i (?:vei)?krysset(?!\p{L})/giu, "xxsmeluoddaearus")
    .lrp(/(?<!\p{L})(underviser|underviste|undervise|undervist)((?: ikke)?) i (?=(?:samisk|norsk|engelsk|finsk|svensk|tysk|matematikk|historie|musikk|duodji|kjemi|fysikk|biologi|geografi)(?!\p{L}))/giu, "$1$2 ")
    .lrp(/(?<!\p{L})(mer|mye|litt|nok) ved(?=\s*(?:[.,!?]|$)| (?:hjemme|til|i dag|nå|her|ute)(?!\p{L}))/giu, "$1 xxsmemuoraid")
    .lrp(/(?<!\p{L})(begynner|begynte|begynne|begynt|starter|startet) i (?:(?:en )?(ny) )?jobb(?!\p{L})/giu, (m, v, n) => `${v} ${n ? "xxsmeođđa " : ""}xxsmebargui`).lrp(/(?<!\p{L})(begynner|begynte|begynne|begynt) (?:på|i) skolen(?!\p{L})/giu, "$1 xxsmeskuvlii")
    // håper du har det bra = ahte veaját bures
    .lrp(/(?<!\p{L})(håper(?: at)?|håpet(?: at)?) (jeg|du|han|hun|vi|dere|de|alle) har det (?:bra|fint|godt)(?!\p{L})/giu, (m, v, p) => `${/ at$/i.ltx(v) ? v : v + " at"} ${p} xxsme${NBL_VEADJIT[p.toLowerCase()]} xxsmebures`);
  text = text.lrp(/(?<!\p{L})regnet varte (?=i |lenge|hele)/giu, (m) => `xxsme${m[0] === "R" ? "A" : "a"}rvi varte `).lrp(/(?<!\p{L})(er|var|blir|ble) (?:en )?(far|faren|mor|moren|mora) til (to|tre|fire|fem|seks) barn(?!\p{L})/giu, (m, v, f, n) => `${v} xxsme${NBL_FOLK[n.toLowerCase()]} xxsmemáná xxsme${/^f/i.ltx(f) ? "áhčči" : "eadni"}`);
  // skammer seg = heahpana, ble redd = suorganii
  const PRO = "(jeg|du|han|hun|vi|dere|de)", ENDS = "(?=\\s*(?:[.,!?]|$)| (?:og|men|da|når|i går|i dag|nå)(?!\\p{L}))";
  text = text.lrp(new RegExp(`(?<!\\p{L})((?:barna|\\p{L}+ene)|(?:mor|far|\\p{L}{2,}(?:en|et|a))) ble (?:veldig |så )?redde?${ENDS}`, "giu"), (m, s) => `${s} xxsme${/(?:^barna|ene)$/i.ltx(s) ? "suorganedje" : "suorganii"}`).lrp(/^(\s*)rom til (?=to|tre|fire|fem|seks)/iu, "$1Et rom til ").lrp(/^(\s*)et rom(?= til (?:to|tre|fire|fem|seks)|\s*[.!]?\s*$)/iu, "$1xxsmeLatnja")
    .lrp(new RegExp(`(?<!\\p{L})${PRO} ble (?:veldig |så )?(lei|trøtt) av (?=\\p{L})`, "giu"), (m, p) => `${p} xxsme${nblDolkai(p)} av `)
    .lrp(new RegExp(`(?<!\\p{L})${PRO} ble (?:veldig |så )?redd for (?=\\p{L})(?!å )`, "giu"), (m, p) => `${p} xxsme${nblItVerb(p, "suorgan", true)} av `);
  text = text.lrp(new RegExp(`(?<!\\p{L})${PRO} (skammer|skammet|skjemmes|skjemtes)(?: (?:meg|deg|seg|oss|dere))?(?: (veldig|så))?${ENDS}`, "giu"), (m, p, v, a) => `${p} xxsme${nblItVerb(p, "heahpan", /t(?:es)?$/i.ltx(v))}${a ? " " + a : ""}`)
    .lrp(new RegExp(`(?<!\\p{L})${PRO} ble (?:veldig |så )?redde?${ENDS}`, "giu"), (m, p) => `${p} xxsme${nblItVerb(p, "suorgan", true)}`)
    .lrp(new RegExp(`^(\\s*)ble ${PRO} (?:veldig |så )?redde?${ENDS}`, "iu"), (m, s, p) => { const f = nblItVerb(p, "suorgan", true); return `${s}xxsme${f[0].toUpperCase() + f.slice(1)}go ${p}`; });
  // Ring etter lege = riŋge doaktára; Hils moren din = Hils på; Hør nøye etter = Guldal dárkilit; lov = lohpi
  text = text.lrp(/(?<!\p{L})(ring|ringe|ringer|ringte|ringt) etter (?=(?:en |ei )?(?:ambulanse|ambulansen|lege|legen|hjelp|politi|politiet|taxi|drosje|brannvesen|brannvesenet|dyrlege)(?!\p{L}))/giu, "$1 ")
    .lrp(/^(\s*)hils (?!på |fra |til |at |hjem|så |fint|pent|alle\s*[.!]|meg |deg |oss )(?=\p{L})/iu, "$1Hils på ")
    .lrp(/^(\s*)hør etter(?!\p{L})/iu, "$1xxsmeGuldal").lrp(/^(\s*)(?:hør|lytt) (?:(nøye|godt) etter|(nøye))(?!\p{L})/iu, (m, a, x, y) => `${a}xxsmeGuldal xxsme${(x || y).toLowerCase() === "nøye" ? "dárkilit" : "bures"}`)
    .lrp(/(?<!\p{L})((?:er|var) det(?: ikke)?|det (?:er|var)(?: ikke)?) lov (?:til )?(?=å )/giu, "$1 xxsmelohpi ")
    .lrp(/^(\s*)stopp?(?=\s*[.!]*\s*$)/iu, "$1xxsmeBisán")
    // satt fast = darvánii, sitter fast = lea darvánan
    .lrp(/(?<!\p{L})(jeg|du|han|hun|vi|dere|de|det|den|\p{L}+) (?:satt|ble sittende|kjørte seg|satte seg) fast(?!\p{L})/giu, (m, s) => { const f = { __proto__: null, jeg: "darvánin", du: "darvánit", vi: "darváneimmet", dere: "darváneiddet", de: "darvánedje" }[s.toLowerCase()]; return `${s} ${f ? "xxsme" + f : /(ene|erne)$/i.ltx(s) ? "xxsmedarvánedje" : "xxsmedarvánii"}`; })
    .lrp(/(?<!\p{L})(sitter|står|sitte|er|var|har satt|hadde satt) fast(?=\s*(?:[.,!?]|$)| (?:i|på) (?:snø|is|gjørm|sand|myr|mudder|leire))/giu, (m, v) => `${/hadde|var/i.ltx(v) ? "var" : /sitte$/i.ltx(v) ? "være" : "er"} xxsmedarvánan`);
  // Det begynner å regne, I morgen skal det regne = arvit (det on sää, ei laskija)
  const RAIN = "(?=\\s*(?:[.,!?]|$)| (?:i|på|hele|snart|igjen|mer|mye|litt|nå|kraftig|før|når|og|hvis|om|ute|også|der|her|til)(?!\\p{L}))";
  text = text.lrp(new RegExp(`(?<!\\p{L})(det (?:har |hadde |vil |kan |skal )?(?:ikke |også |snart |allerede )*(?:begynner|begynte|begynt|begynne|slutter|sluttet|slutte|kommer til|kom til|skal|kan|kunne|vil|ville|må|pleier|pleide|ser ut til)(?: ikke| snart| fort)? (?:å )?)regne${RAIN}`, "giu"), "$1xxsmearvit")
    .lrp(new RegExp(`(?<!\\p{L})((?:skal|kan|vil|kommer|begynner|begynte|slutter|sluttet|pleier) det (?:ikke |snart |også )?(?:til )?(?:å )?)regne${RAIN}`, "giu"), "$1xxsmearvit");
  // er framme = leat ollen; blir vi inne = mii báhcit sisa
  text = text.lrp(/(?<!\p{L})(er|var|være|vært)((?: (?:jeg|du|han|hun|vi|dere|de))?(?: (?:ikke|nesten|snart|endelig|allerede|straks|nå|først|omtrent))*) (?:framme|fremme)(?!\p{L})/giu, "$1$2 xxsmeollen")
    .lrp(/(?<!\p{L})(blir|ble) (jeg|du|han|hun|vi|dere|de|barna) inne(?!\p{L})/giu, (m, b, s, off, all) => (off === 0 || /\?/.ltx(all) ? `${b} ${s} xxsmesisa` : `${s} ${b} xxsmesisa`)).lrp(/(?<!\p{L})(blir|ble|bli)((?: ikke)?) inne(?!\p{L}| i )/giu, "$1$2 xxsmesisa");
  // fra nord = davil (olla: davvin), til sør = máttás
  text = text.lrp(/(?<!\p{L})((?:er|var|vært)(?: (?:jeg|du|han|hun|vi|dere|de))?(?: ikke)? )?(fra|til) (nord|sør|øst|vest)(?=\s*(?:[.,!?]|$)| (?:til|og|i dag|nå) )/giu, (m, v, p, d, off, all) => {
    const i = ["nord", "sør", "øst", "vest"].indexOf(d.toLowerCase()), wind = /vind/i.ltx(all.slice(0, off));
    return `${v || ""}xxsme${(/til/i.ltx(p) ? ["davás", "máttás", "nuorttas", "oarjjás"] : v && !wind ? ["davvin xxsmeeret", "máddin xxsmeeret", "nuortan xxsmeeret", "oarjin xxsmeeret"] : ["davil", "máttil", "nuorttil", "oarjjil"])[i]}`;
  }).lrp(/^(\s*)det (blåser|blåste) (?=xxsme)/iu, (m, a, v) => `${a}xxsme${/r$/i.ltx(v) ? "Bieggá" : "Biekkai"} `)
    .lrp(/(?<!\p{L})(reiser|reiste|reise|reist)(?= (?:ikke )?xxsme(?:dav|mátt|nuortt|oarjj))/giu, (m) => ({ reiser: "drar", reiste: "dro", reise: "dra", reist: "dratt" })[m.toLowerCase()]);
  text = nblNation(nblBone(text))
    .lrp(/^(\s*)sitt deg ned(?!\p{L})/iu, "$1Sett deg ned").lrp(/^(\s*)(?:sett deg|sitt)(?: ned)? (?=(?:her|der|på|ved|i|hvor|foran|bak|nær)(?!\p{L}))/iu, "$1xxsmečohkket ")
    .lrp(/^(\s*xxsmečohkket )hvor (?=(?:du|dere) )/iu, "$1xxsmegosa ").lrp(/^(\s*xxsmečohkket )her(?!\p{L})/iu, "$1xxsmedása")
    .lrp(/(?<!\p{L})legge (?:meg|deg|oss|dere)(?=\s*(?:[.,!?]|$)| (?:nå|tidlig|sent|snart|og|igjen|litt)(?!\p{L}))/giu, "xxsmemannat xxsmenohkkat").lrp(/^(\s*)legg deg (?=(?:nå|og|snart|tidlig)(?!\p{L}))/iu, "$1xxsmemana xxsmenohkkat ")
    .lrp(/(?<!\p{L})(kan|kunne|vil|ville|må|måtte|skal|skulle|bør|får)((?: (?:jeg|du|vi|dere))?(?: ikke)?) sette (?:meg|deg|oss|dere)(?!\p{L}| i (?:fare|stand|gang|forbindelse))/giu, "$1$2 xxsmečohkkedit")
    .lrp(/^(\s*)ingen (\p{Ll}+) (her|der|i dag|nå|hjemme)(?=\s*[.!]*\s*$)/iu, "$1Det er ingen $2 $3")
    .lrp(new RegExp(`(?<!\\p{L})(er|var|ble|blir|være) (?:laget|lagd|lagde) av (?=(?:\\p{L}+ )?(?:${NBL_STUFF})(?!\\p{L}))`, "giu"), "$1 xxsmeráhkaduvvon av ").lrp(/(xxsmeráhkaduvvon) av tre(?!\p{L})/gu, "$1 xxsmemuoras")
    .lrp(/(?<!\p{L})(ta|tar|tok|tatt) (?:et )?bilde av (meg|deg|ham|henne|oss|dere|dem)(?!\p{L})/giu, (m, v, p) => `${v} xxsme${{ meg: "mu", deg: "du", ham: "su", henne: "su", oss: "min", dere: "din", dem: "sin" }[p.toLowerCase()]} xxsmegova`)
    .lrp(/(?<!\p{L})(ta|tar|tok|tatt) bilde av (?=\p{L})/giu, "$1 et bilde av ")
    .lrp(/^(\s*)hva er det (du|dere|han|hun|de|vi|jeg) (gjør|sa|spiser|leser|skriver|ser|sier|vil|lager|drikker|leter etter|tenker på|mener|trenger)(?!\p{L})/iu, "$1Hva $3 $2")
    .lrp(/^(\s*)(hva|hvem) (?:ser|leter) (du|dere|han|hun|de|vi|jeg) etter(?!\p{L})/iu, "$1$2 søker $3").lrp(/^(\s*)hva leter etter (du|dere|han|hun|de)(?!\p{L})/iu, "$1Hva søker $2")
    .lrp(/(?<!\p{L})(sett) (meg|deg|ham|han|henne|den|det|oss|dere|dem|\p{Lu}\p{Ll}+) på (?:(lenge|en stund)|(?:mange år|årevis|åresvis))(?!\p{L})/giu, (m, v, p, l) => `${v} ${p} ${l ? "xxsmeguhkes xxsmeáigái" : "xxsmemáŋgga xxsmejahkái"}`)
    .lrp(/^(\s*)det stemmer (ikke)?(?=\s*[.!]*\s*$)/iu, "$1Det er $2 xxsmeriekta").lrp(/^(\s*)det stemmer(?=\s*[.!,]|\s*$)/iu, "$1xxsmeDat xxsmelea xxsmeriekta").lrp(/^(\s*)stemmer det(?=\s*\?)/iu, "$1Er det xxsmeriekta")
    .lrp(/(?<!\p{L})(vi|dere|de)( (?:er|var) (?:(?:ikke|alltid|ofte|veldig|så|ganske|også|nesten) )*)opptatt(?=\s*(?:[.,!?]|$))/giu, "$1$2xxsmediliheamit").lrp(/(?<!\p{L})((?:er|var) (?:(?:ikke|alltid|ofte|veldig|så|ganske|også|nesten) )+)opptatt(?=\s*(?:[.,!?]|$))/giu, "$1xxsmediliheapme")
    .lrp(/^(\s*)vennligst (\p{L})/iu, (m, a, c) => a + c.toUpperCase()).lrp(/(?<!\p{L})(fyll|fylle|fyller|fylte|fylt) ut(?!\p{L})/giu, "$1")
    .lrp(/(?<=\p{L} (?:er|var) (?:ikke |helt )?)feil(?=\s*(?:[.,!?]|$)| (?:og|men)(?!\p{L}))/giu, "xxsmeboastut").lrp(/(?<!\p{L})feil (?=(?:nummer|buss|vei|sted|dag|svar|tog|rom|person|mann|dør|side|hus|knapp|bok|nøkkel|ord|navn|adresse|tid|måte|farge|størrelse|passord|retning)(?!\p{L}))/giu, "xxsmeboasttu ")
    .lrp(/((?:bær|bæret|bærene|multer?|multene|epler?|eplene|eplet|banan\p{L}*|tomat\p{L}*|frukt\p{L}*) (?:er|var) (?:ikke |nesten |snart )?)mod(?:en|ent|ne)(?!\p{L})/giu, "$1xxsmeláddan")
    // Alt jeg trenger er tid = Visot maid mun dárbbašan, lea áigi (pilkku erottaa relatiivilauseen)
    .lrp(/^(\s*alt) (?:som )?((?:jeg|du|han|hun|vi|dere|de) (?:(?:ikke|noen gang|noensinne) )?(?:vil(?: ha)?|ville(?: ha)?|gjør|gjorde|trenger|trengte|ønsker|ønsket|har|hadde|vet|spiser|sier|sa)) (er|var) /iu, "$1 som $2, $3 ")
    .lrp(/^(\s*alt som [^,]+, (?:er|var) )(deg|meg|ham|henne|oss|dem)(?=\s*[.!?]*\s*$)/iu, (m, a, p) => a + { __proto__: null, deg: "du", meg: "jeg", ham: "han", henne: "hun", oss: "vi", dem: "de" }[p.toLowerCase()])
    // Du ser bra ut = Don orut buorre, kuten Det ser bra ut (ei adverbi bures)
    .lrp(/(?<!\p{L})(ser|så) ((?:(?:jeg|du|han|hun|vi|dere|de|det) )?(?:(?:så|veldig|ikke|virkelig|kjempe) )*)(?:bra|flott|kjempebra) ut(?!\p{L})/giu, "$1 $2xxsmebuorre ut")
    // Det er feil = Lea boastut (ei sivva); langt unna = guhkkin; på isen = jieŋa alde; har to brødre og en søster = ja okta oabbá
    .lrp(/(?<!\p{L})(det|dette|svaret|det der|alt) (er|var) (ikke )?(?:helt )?feil(?=\s*(?:[.,!?]|$))/giu, "$1 $2 $3xxsmeboastut")
    .lrp(/(?<!\p{L})(er|var|ligger|lå|bor|bodde) (?:(?:veldig|ganske|så|for) )?langt (?:unna|borte|vekk)(?=\s*(?:[.,!?]|$))/giu, "$1 xxsmeguhkkin")
    .lrp(/(?<!\p{L})(fisk\p{L}*|pilk\p{L}*|sitter|satt|står|stod|sto|er|var|lek\p{L}*) på isen(?!\p{L})/giu, "$1 xxsmejieŋa xxsmealde")
    .lrp(/(?<!\p{L})((?:har|hadde) (?:to|tre|fire|fem|\d+) \p{L}+ og )(?:en|ei|et) (?=\p{L})/giu, "$1xxsmeokta ")
    .lrp(/(?<!\p{L})(jakt\p{L}*|jage\p{L}*) (på )?rype(?!\p{L})/giu, "$1 $2ryper").lrp(/(?<!\p{L})(jakter|jaktet|jakte|jakta) på (?=\p{L})/giu, "$1 ")
    .lrp(/(?<!\p{L})(i|på|fra|til) (?:Inari|Enare)(?!\p{L}| (?:sentrum|kommune))/gu, (m, p) => (p === "til" ? "xxsmeAnárii" : "xxsmeAnáris"))
    .lrp(/(?<!\p{L})(den|det|dei|de) same (?=\p{L})/giu, "$1 samme ")
    .lrp(/(?<!\p{L})(at (?:jeg|du|han|hun|vi|dere|de|\p{Lu}\p{Ll}+) (?:ikke|aldri)) så (?=(?:meg|deg|ham|henne|oss|dere|dem|det|noe|noen)(?!\p{L}))/gu, "$1 såg ")
    .lrp(/(?<!\p{L})(håper|håpet|tror|trodde) (?=det (?:ikke )?(?:regner|snør|blåser|er|blir|går|kommer|virker|smaker|skjer)(?!\p{L}))/giu, "$1 at ")
    // ser bedre ut = orru buorebut (buoridit on verbi)
    .lrp(/(?<!\p{L})(ser|så) ((?:(?:jeg|du|han|hun|vi|dere|de|det) )?(?:(?:mye|litt|enda|ikke) )*)(bedre|verre|eldre|yngre) ut(?!\p{L})/giu, (m, v, a, x) => `${v} ${a}xxsme${{ __proto__: null, bedre: "buorebut", verre: "heajut", eldre: "boarráset", yngre: "nuorat" }[x.toLowerCase()]} ut`);
  const up = (m, r) => (/^\s*\p{Lu}/u.ltx(m) ? r.lrp(/\p{L}/u, (c) => c.toUpperCase()) : r), xx = (m, r) => (/^\p{Lu}/u.ltx(m) ? "xxsme" + r[0].toUpperCase() + r.slice(1) : "xxsme" + r);
  const NUM = "(?:\\d+|en|ett|et|to|tre|fire|fem|seks|sju|syv|åtte|ni|ti|elleve|tolv|flere|mange|noen|over \\p{L}+|nesten \\p{L}+)";
  text = String(text || "")
    .lrp(/^(\s*)Tom (?=(?:bor|bodde|har|hadde|er|var|kommer|kom|går|gikk|liker|likte|sier|sa|så|ser|spiser|spiste|leser|leste|snakker|vil|ville|kan|kunne|må|skal|ble|fikk|får|vet|tror|kjøpte|jobber|sover|ga|gir)(?!\p{L}))/u, "$1xxsmeTom ")
    .lrp(/(?<!\p{L})((?:jeg|du|han|hun|vi|dere|de|det) (?:har|hadde|er|var)) visst(?= \p{L})(?! (?:at|hva|hvem|hvor|om)(?!\p{L}))/giu, "$1 xxsmevissa")
    .lrp(/(?<!\p{L})(er|var) (?:veldig )?kledelige?(?=\s*[.!]*\s*$)/iu, (m, v) => `xxsme${/^er$/i.ltx(v) ? "heive" : "heivii"} xxsmebures`)
    // Han ser like gammel ut som han er = Son orru seamma boaris go son lea (B170-213)
    .lrp(/(?<!\p{L})(ser|så) like (\p{L}+) ut som (?=(?:jeg|du|han|hun|vi|dere|de) (?:er|var)(?=\s*(?:[.!?,]|$)))/giu, (m, v, x) => `${/^så$/i.ltx(v) ? "bodde" : "bor"} xxsmeseamma ${/^gamle$/i.ltx(x) ? "gammel" : /^unge$/i.ltx(x) ? "ung" : x} xxsmego `)
    .lrp(/(?<!\p{L})bærbare? (?:data)?maskin(en|er|ene)?(?!\p{L})/giu, (m, e) => (/^B/.ltx(m) ? "Laptop" : "laptop") + (e || "").toLowerCase()).lrp(/(?<!\p{L})bærbare? pc(?!\p{L})/giu, "laptop")
    .lrp(/^(\s*)karakterene (?=(?:heter|het|bor|snakker|reiser|møter)(?!\p{L}))/iu, "$1Personene ")
    .lrp(/^(\s*)hv(?:a|or mye) koster det å ha (barn|unger|hund|hunder|katt|hest|rein)(?=\s*(?:[.!?,]|$))/iu, (m, s, x) => `${s}xxsmeMan xxsmeollu xxsmemáksá xxsmego xxsme${/^(?:barn|unger|hunder|rein)$/i.ltx(x) ? "leat" : "lea"} xxsme${{ __proto__: null, barn: "mánát", unger: "mánát", hund: "beana", hunder: "beatnagat", katt: "bussá", hest: "heasta", rein: "bohccot" }[x.toLowerCase()]}`)
    // Hun ser trøtt ut, Virker jeg trøtt? = orrut (bor + adjektiivi), Det høres bra ut = gullot; Boka du ga meg = Boka som
    .lrp(/(?<!\p{L})(ser|så) ((?:(?:jeg|du|han|hun|vi|dere|de|det) )?(?:(?:så|veldig|litt|ganske|svært|ikke) )*)(\p{L}+) ut(?!\p{L}| (?:av|på|i(?! dag| kveld| morges| går)|fra|gjennom|mot|over|til|om|som)(?!\p{L}))/giu, (m, v, a, x) => /^(?:rett|langt|seg|dem|den|det|ham|meg|deg|oss|dere|henne|alle|ikke|noen|folk)$/iu.ltx(x) ? m : up(m, `${/^så$/i.ltx(v) ? "bodde" : "bor"} ${a}${/^dyrt?$/i.ltx(x) ? "xxsmedivrras" : x}`))
    .lrp(/(?<!\p{L})(hvordan) (ser|så) (det|den|han|hun|de|du|jeg|\p{L}+(?:en|et|a|ene)) ut(?=\s*\?|\s*$)/giu, (m, h, v, x) => `${h} ${/^så$/i.ltx(v) ? "bodde" : "bor"} ${x}`)
    .lrp(/(?<!\p{L})(klærne|kjolen|buksa|buksene|jakka|jakken|fargen|genseren|lua|luen|hatten|skjorta|skjorten|skoene|kofta) (kler|kledde) (?=(?:meg|deg|ham|henne|oss|dere|dem)(?!\p{L}))/giu, (m, n, v) => `${n} ${/^kler$/i.ltx(v) ? "passer" : "passet"} `)
    .lrp(/(?<!\p{L})(virker|virket) (?=(?:(?:jeg|du|han|hun|vi|dere|de|det) )?(?:(?:så|veldig|litt|ganske|svært|ikke) )*(?:trøtte?|slitne?|sliten|glade?|triste?|gammelt?|gamle|syke?|bra|fine?|fint|sinte?|snille?|snill|nye?|nytt|god|godt|gode|vanskelige?|farlige?|redde?|sulten|sultne|rolige?)(?!\p{L}))/giu, (m, v) => up(m, /^virker$/i.ltx(v) ? "bor " : "bodde "))
    .lrp(/(?<!\p{L})(høres|hørtes) ((?:(?:så|veldig|litt|ganske|svært|ikke) )*\p{L}+) ut(?!\p{L}| (?:som|av|på|i)(?!\p{L}))/giu, "$1 $2")
    .lrp(/^(\s*(?!Det )\p{Lu}\p{L}*(?:a|en|et|ene|ne)) (?=(?:jeg|du|han|hun|vi|dere|de) (?:ga|gav|kjøpte|leste|skrev|lagde|laget|fikk|sendte|fant|tok|bor|bodde|liker|likte|spiste|viste|fortalte|solgte|mistet|så|eier|bruker|brukte|drakk|drikker|fanget|kjører|kjørte|møtte|leser|skriver|lager|hørte|kjenner|kjente|lånte|bakte|bygde|sang|elsker|trenger|savner|valgte|vil|har|hadde|spiser|jobber|jobbet)(?!\p{L}).* (?:er|var|ble|ligger|lå|står|sto|heter|smaker|smakte|koster|kostet|har|kommer|kom|bor|virker|ser|fungerer|gråt|lo|sov|satt|gikk|løp|forsvant|døde)(?!\p{L}))/u, "$1 som ")
    .lrp(/^(\s*(?:den )?(?:\p{L}+ )?(?:fisken|laksen|ørreten)) ((?:jeg|du|han|hun|vi|dere|de) fanget)(?!\p{L})/iu, "$1 som $2")
    .lrp(/(?<!\p{L})islagt(?!\p{L})/giu, "xxsmejikŋon").lrp(/^(\s*litt) til(?=\s*(?:[.,!?]|$))/iu, "$1 mer")
    .lrp(/(?<!\p{L})(bare|kun) én(?!\p{L})|(?<!\p{L})(bare|kun) (?:en|ett) (?=(?:mangler|kom|kommer|gikk|er igjen)(?!\p{L}))/giu, (m, a, b) => `${a || b} xxsmeokta${a ? "" : " "}`)
    // en gang i uka = oktii vahkus, to ganger om dagen = guktii beaivvis (myös englanti: once a week)
    .lrp(/(?<!\p{L})(en gang|to ganger|tre ganger|fire ganger|fem ganger|seks ganger) (?:i|om|per|pr) (uka|uken|uke|dagen|dag|måneden|måned|året|år)(?!\p{L})/giu, (m, n, p) => `${nblTimesWord(n)} ${nblTimesUnit(p)}`)
    // Dette er boka hun leser, Hvor er boka jeg kjøpte, Jeg liker maten du lager: som puuttuu lauseen lopusta
    .lrp(/((?<!\p{L})(?:er|var|liker|likte|elsker|elsket|husker|husket|trenger|savner|leser|leste|hater|kjenner|selger|solgte|fant|mistet|ødela|glemte) (?:ikke |ikke lenger )?(?:den |det |de )?(?:\p{L}+e )?\p{L}{2,}(?:a|en|et|ene)) (?=(?:jeg|du|han|hun|vi|dere|de) (?:ga|gav|kjøpte|kjøper|leste|leser|skrev|skriver|lagde|laget|lager|fikk|får|sendte|fant|tok|bor i|bodde i|liker|likte|spiste|spiser|viste|fortalte om|solgte|mistet|så|eier|bruker|brukte|drakk|drikker|kjører|kjørte|møtte|hørte|kjenner|kjente|lånte|bakte|baker|bygde|bygger|sang|synger|elsker|trenger|savner|savnet|valgte|vil ha|vil kjøpe|har|hadde|jobber med|leter etter|snakket om|snakker om)(?: (?:meg|deg|ham|henne|oss|dere|dem|i går|i dag|her|der|i byen|av \p{L}+|til \p{L}+))*\s*[.!?]*\s*$)/giu, "$1 som ")
    .lrp(/(?<!\p{L})(som (?:jeg|du|han|hun|vi|dere|de) så) (?=(?:gråt|sov|lo|løp|sang|satt|lekte)(?!\p{L}))/giu, "$1, ")
    // Boka som han leser: sanakirjan "som han" = sunin (hänenä) ei kuulu relatiivilauseeseen; han ja hun ovat saameksi sama son
    .lrp(/(?<!\p{L})som han (?=\p{L})(?!(?:og|eller|men|i|på|til|med|fra|der|her)(?!\p{L}))/giu, "som hun ")
    // du kan bli (her) = báhcit, ei šaddat
    .lrp(/(?<!\p{L})(blir?|ble)(?=(?: her| der| hos \p{L}+| i natt| lenger| litt til| litt lenger)+\s*(?:[.,!?]|$))(?<!(?:det|Det) blir?)/giu, "$1 igjen")
    .lrp(/(?<!(?:hva|hvem|som) (?:[^.?!]* )?)(?<=(?:(?:kan|vil|må|skal|får) (?:jeg|du|han|hun|vi|dere|de)|(?:jeg|du|han|hun|vi|dere|de) (?:kan|vil|må|skal|får)) (?:gjerne |ikke )?)bli(?=\s*(?:[.,!?]|$))/giu, "bli igjen")
    .lrp(/(?<!\p{L})(jeg (?:lærer|lærte)) meg (?=\p{L})/giu, "$1 ").lrp(/(?<!\p{L})(du (?:lærer|lærte)) deg (?=\p{L})/giu, "$1 ").lrp(/(?<!\p{L})(vi (?:lærer|lærte)) oss (?=\p{L})/giu, "$1 ").lrp(/(?<!\p{L})((?:han|hun|de|barna) (?:lærer|lærte)) seg (?=\p{L})/giu, "$1 ")
    // lærer barna samisk = oahpaha mánáide sámegiela; lærte meg å fiske
    .lrp(/(?<!\p{L})(lærer|lærte) (barna|elevene|barnet|eleven|oss|meg|deg|dem|henne|ham|studentene|sønnen \p{L}+|datteren \p{L}+|folk|ungene) (samisk|norsk|finsk|engelsk|svensk|matematikk|nordsamisk|språket|språk|musikk|historie)(?!\p{L})/giu, (m, v, p, l) => `${/^lærer$/i.ltx(v) ? "underviser" : "underviste"} ${l} til ${p}`)
    .lrp(/(?<!\p{L})(lærer|lærte) (barna|elevene|barnet|eleven|oss|meg|deg|dem|henne|ham|studentene|folk|ungene) å (?=\p{L})/giu, (m, v, p) => `${/^lærer$/i.ltx(v) ? "underviser" : "underviste"} ${p} i å `)
    .lrp(/(?<!\p{L})for (?=(?:små|smått|kaldt|varmt|mørkt|sent|tidlig|mange|mye|få)(?: å|\s*[.,!?]|\s*$))/giu, "altfor ")
    .lrp(/^(\s*(?:skriv|sett|legg|sitt|still)(?!\p{L}).*) her(?=\s*[.!]*\s*$)/iu, "$1 xxsmedása")
    // ... men kan ikke snakke: tekijä on sama kuin alussa
    .lrp(/^(\s*(jeg|du|han|hun|vi|dere|de) (?!vet |tror |sier |mener )[^,.;!?]+, men) (?!(?:jeg|du|han|hun|vi|dere|de|det|den|ingen|alle|noen)(?!\p{L}))(kan|vil|må|skal|har|er|\p{L}+er|\p{L}+år) ikke(?!\p{L})/iu, (m, a, p, v) => `${a} ${p.toLowerCase()} ${v} ikke`)
    .lrp(/^(\s*)det (tar|varer|tok|varte) (?=(?:\d+|en|ett|to|tre|fire|fem|seks|sju|syv|åtte|ni|ti|tolv) (?:sekund|minutt|time|dag|uke|måned|år)\p{L}*\s*[.!]*\s*$)/iu, (m, a, v) => `${a}xxsmeDat xxsme${/r$/i.ltx(v) ? "bistá" : "bisttii"} `)
    .lrp(/(?<!\p{L})(mange|to|tre|fire|fem|seks|sju|syv|åtte|ni|ti|\d+) får(?=\s*(?:[.,!?]|$|(?:og|på|i|ute)(?!\p{L})))/giu, "$1 sauer")
    .lrp(/^(\s*)de fleste (?=(?:er|var|har|hadde|kommer|kom|vil|kan|må|skal|bor|liker|tror|snakker)(?!\p{L}))/iu, "$1xxsmeEatnasat ")
    .lrp(/(?<!\p{L})(vil|skal|kan|må) få (?=(?:bøker|penger|brev|hjelp|svar|gaver)(?!\p{L}))/giu, "$1 motta ")
    .lrp(/(?<!\p{L})grader (varmt|kaldt)(?=\s*(?:[.,!?]|$|(?:i dag|nå|ute|her)(?!\p{L})))/giu, (m, x) => (/^v/i.ltx(x) ? "varmegrader" : "kuldegrader"))
    .lrp(/(?<!\p{L})babyens(?!\p{L})/giu, (m) => up(m, "spedbarnets"))
    .lrp(/^(\s*)Tom (sier|sa|tror|trodde|vet|visste) (?=(?:han|hun|jeg|de|vi|du) \p{L})/u, "$1xxsmeTom $2 at ").lrp(/^(\s*xxsmeTom (?:sier|sa|tror|trodde|vet|visste)) (?=(?:han|hun|jeg|de|vi|du) \p{L})/u, "$1 at ")
    .lrp(/(?<!\p{L})((?:gleder|gledet|glede) (?:meg|deg|seg|oss|dere) (?:veldig |mye )?til )turen(?!\p{L})/giu, "$1reisen")
    .lrp(/(?<!\p{L})(smaker|smakte)( ikke)? (?:(?:veldig|så|kjempe|utrolig) )?(?:godt|deilig|nydelig|himmelsk)(?=\s*(?:[.,!]|$|(?:og|i dag|sammen)(?!\p{L})))/giu, (m, v, n, o, s) => { const pl = /(?:^\s*de|\p{L}ene)\s+$/iu.ltx(s.slice(0, o)); return n ? m : `xxsme${/^smaker$/i.ltx(v) ? (pl ? "njaddet" : "njaddá") : pl ? "njadde" : "njattii"} xxsmenjálgát`; })
    .lrp(/^(\s*)smak(er|te) (det|dette|\p{L}+(?:en|et|a)) (?:godt|bra)(?=\s*\?)/iu, (m, a, v, x) => `${a}xxsme${/^er$/i.ltx(v) ? "Njaddágo" : "Njattiigo"} ${/^det$/i.ltx(x) ? "xxsmedat" : /^dette$/i.ltx(x) ? "xxsmedát" : x} xxsmenjálgát`)
    .lrp(/^(\s*)det smak(er|te) ikke (?:godt|bra)(?=\s*[.!]*\s*$)/iu, (m, a, v) => `${a}xxsmeDat xxsmeii xxsme${/^er$/i.ltx(v) ? "njatte" : "njaddán"} xxsmenjálgát`)
    .lrp(/(?<!\p{L})smak(er|te) ikke (?:godt|bra)(?=\s*(?:[.,!]|$))/giu, (m, v) => `xxsmeii xxsme${/^er$/i.ltx(v) ? "njatte" : "njaddán"} xxsmenjálgát`)
    .lrp(/(?<!\p{L})(syng|synger|synge|sang|sunget|skriver|skrev|danser|danset|snakker|snakket|spiller|spilte)( (?:veldig|så))? vakkert(?!\p{L})/giu, "$1$2 xxsmečábbát")
    .lrp(/^(\s*isen (?:er|var|ble)(?: ikke| for| veldig| så)?) (tynn|tykk)(?!\p{L})/iu, (m, a, x) => `${a} xxsme${/^tynn$/i.ltx(x) ? "asehaš" : "assái"}`)
    .lrp(/(?<!\p{L})(tar|tok|ta|tatt) (?:seg|meg|deg|oss) (godt )?av (?=(?:barn|baby|spedbarn|hund|katt|dyr|gjest|pasient|foreldre|mor|far|bestemor|bestefar|den|de|det|sin|sitt|sine|min|mitt|mine|ham|henne|dem)\p{L}*)/giu, "$1 vare på ")
    .lrp(/^(\s*det )(?:kommer (?:helt )?an på|avhenger av|er avhengig av) (?!hva|hvor|hvem|hvilk|om |når|å |at )/iu, "$1er under ").lrp(/^(\s*det )(?:kom (?:helt )?an på|avhang av) (?!hva|hvor|hvem|hvilk|om |når|å |at )/iu, "$1var under ")
    .lrp(/^(\s*)det (kommer (?:helt )?an på|avhenger av|er avhengig av|kom (?:helt )?an på|avhang av)(?= (?:hva|hvor|hvem|hvilk\p{L}*|om|når|hvordan)(?!\p{L})|\s*[.!]*\s*$)/iu, (m, a, v) => `${a}xxsmeDat xxsme${/^(kom |avhang)/i.ltx(v) ? "lei" : "lea"} xxsmedan xxsmeduohken`)
    .lrp(/(?<!\p{L})det smak(er|te) (?:veldig )?(vondt|dårlig|forferdelig|salt)(?=\s*(?:[.,!]|$))/giu, (m, v, x) => { const D = m[0] === "D" ? "Dat" : "dat", p = /^te$/i.ltx(v); return /^salt$/i.ltx(x) ? `xxsme${D} xxsme${p ? "lei" : "lea"} xxsmesálttis` : `xxsme${D} xxsmeii xxsme${p ? "njaddán" : "njatte"} xxsmenjálgát`; })
    .lrp(/(?<!\p{L})smak(er|te) (?:veldig )?salt(?=\s*(?:[.,!]|$))/giu, (m, v) => `${/^te$/i.ltx(v) ? "var" : "er"} xxsmesálttis`)
    .lrp(/(?<!\p{L})smak(er|te) (?:veldig )?(vondt|dårlig|forferdelig)(?=\s*(?:[.,!]|$))/giu, (m, v) => `xxsmeii xxsme${/^te$/i.ltx(v) ? "njaddán" : "njatte"} xxsmenjálgát`)
    .lrp(/^(\s*)(?:det|dette) (spiller|spilte) ingen (?:stor )?rolle(?=\s*[.!]*\s*$)/iu, (m, a, v) => `${a}Ii ${/r$/i.ltx(v) ? "daga" : "dahkan"} maidege`.lrp(/(\p{L}+)/gu, "xxsme$1"))
    .lrp(/^(\s*)(jeg|du|han|hun|vi|dere|de) (?:skulle|burde) (ikke )?ha ringt(?!\p{L})/iu, (m, a, p, n) => { const k = { jeg: 0, du: 1, han: 2, hun: 2, vi: 3, dere: 4, de: 5 }[p.toLowerCase()]; return `${a}xxsme${["Mun", "Don", "Son", "Mii", "Dii", "Sii"][k]} ${n ? `xxsme${["in", "it", "ii", "eat", "ehpet", "eai"][k]} xxsmelivčče` : `xxsme${["livččen", "livččet", "livččii", "livččiimet", "livččiidet", "livčče"][k]}`} xxsmegalgan xxsmeriŋget`; })
    .lrp(/(?<!\p{L})tundraen(?!\p{L})/giu, "vidda")
    .lrp(/^(\s*)bare hyggelig(?=\s*[.!]*\s*$)/iu, "$1xxsmeLeage xxsmebuorre")
    .lrp(/^(\s*(?:\p{L}+ )?\p{L}+) (?:tar|har)( ikke)? feil(?=\s*[.!]*\s*$)/iu, "$1 er$2 xxsmevearis").lrp(/^(\s*(?:\p{L}+ )?\p{L}+) (?:tok|hadde)( ikke)? feil(?=\s*[.!]*\s*$)/iu, "$1 var$2 xxsmevearis").lrp(/^(\s*)tar (\p{L}+) feil(?=\s*\?)/iu, "$1Er $2 xxsmevearis")
    .lrp(new RegExp(`(?<!\\p{L})(turen|reisen|kjøreturen|flyturen|møtet|filmen|kampen|konserten|kurset|forestillingen|arbeidet|operasjonen|timen) (tar|tok)( ikke)? (?=${NUM} (?:sekund|minutt|time|dag|uke|måned|år)\\p{L}*)`, "giu"), (m, s, v, n) => `${/^turen$/i.ltx(s) ? (s[0] === "T" ? "Reisen" : "reisen") : s} ${/^tar$/i.ltx(v) ? "varer" : "varte"}${n || ""} `)
    .lrp(/(?<!\p{L})(en |ei )?baby(en|er|ene)?(?!\p{L})/giu, (m, a, s) => up(m, `${a ? "et " : ""}spedbarn${{ en: "et", ene: "a" }[(s || "").toLowerCase()] || ""}`))
    .lrp(/(?<!\p{L})(to|tre|fire|fem|seks|sju|syv|åtte|ni|ti) søsken(?!\p{L})/giu, "$1 xxsmeoarbinačča").lrp(/^(\s*har (?:du|dere|han|hun|de) (?:noen )?)søsken(?=\s*\??\s*$)/iu, "$1xxsmeoarbinaččat")
    .lrp(/^(\s*)det blåser(?: (mye|veldig|kraftig|sterkt|hardt|veldig mye))?(?=\s*(?:[.!]*\s*$|(?:i dag|nå|ute|her)(?!\p{L})))/iu, (m, a, x) => `${a}xxsmeBieggá${x ? " xxsmegarrasit" : ""}`).lrp(/^(\s*)det blåste(?: (mye|veldig|kraftig|sterkt|hardt|veldig mye))?(?=\s*(?:[.!]*\s*$|(?:i går|ute|der)(?!\p{L})))/iu, (m, a, x) => `${a}xxsmeBiekkai${x ? " xxsmegarrasit" : ""}`)
    .lrp(/(?<!\p{L})(enn) (?:det|den)(?=\s*[.!?]*\s*$)/iu, "$1 xxsmedat")
    .lrp(/^(\s*)stå opp(?=\s*(?:[.!]*\s*$|nå(?!\p{L})))/iu, "$1xxsmeLihka")
    .lrp(/^(\s*(?:det (?:er|var) )?(?:veldig |så )?(?:hyggelig|fint|godt) å møte) (deg|dere|ham|henne|dem)(?!\p{L})/iu, (m, a, p) => `${a} xxsme${{ deg: "duinna", dere: "dinguin", ham: "suinna", henne: "suinna", dem: "singuin" }[p.toLowerCase()]}`)
    .lrp(/(?<!\p{L})((?:\p{L}*butikk|\p{L}*museum|museum|\p{L}*apotek|\p{L}*bank|\p{L}*bibliotek|kafe|\p{L}*kontor|restaurant|dør|port|\p{L}*senter|senter)(en|et|a|ene)) (åpner|åpnet|stenger|stengte|lukker|lukket)(?=\s*(?:[.!]*\s*$|(?:klokka|klokken|kl|i|om|på|snart|tidlig|sent|igjen|nå)(?!\p{L})))/giu, (m, s, e, v) => `${s} xxsme${/^åpn/i.ltx(v) ? (/er$/i.ltx(v) ? (e === "ene" ? "rahpasit" : "rahpasa") : e === "ene" ? "rahpasedje" : "rahpasii") : /er$/i.ltx(v) ? (e === "ene" ? "giddejuvvojit" : "giddejuvvo") : e === "ene" ? "giddejuvvojedje" : "giddejuvvui"}`)
    .lrp(/(?<!\p{L})(fortell|fortelle|forteller|fortalte|fortalt|hør|høre|hørte)((?: (?:meg|deg|oss|dem|ham|henne|barna|oss alle|jeg|du|han|hun|vi|de))?(?: (?:en|ei|den|denne))?(?: \p{L}+)?) histori(e|en|er|ene)(?!\p{L})/giu, (m, v, mid, s) => (/samisk|norsk|finsk/i.ltx(mid) || s.toLowerCase() === "e" && !/ (?:en|ei|den|denne)(?: |$)/i.ltx(mid) ? m : `${v}${mid} fortelling${{ e: "", en: "en", er: "er", ene: "ene" }[s.toLowerCase()]}`))
    .lrp(/^(\s*hvor) skal (jeg|du|han|hun|vi|dere|de)(?=\s*(?:\?|$|i (?:dag|morgen|kveld|helga|helgen)|nå|hen))/iu, "$1 går $2")
    .lrp(/(?<!\p{L})(som) så (meg|deg|ham|henne|oss|dere|dem)(?!\p{L})/giu, "$1 xxsmeoinnii $2")
    .lrp(/^(\s*har (?:du|dere|han|hun|vi|de) )((?:\p{L}+ )?(?:penger|mat|kaffe|melk|tid|brød)) igjen(?=\s*\?)/iu, "$1xxvel $2");
  return text;
}
// B170-368: Excuse me, … / Hei, … / But …? / …, mom / …, please? / … now?: loppuosa käännetään omana virkkeenään, jotta
// virkkeen alkuun tai loppuun sidotut säännöt toimivat (What time is it = Ollugo diibmu lea)
const NBL_ALKU = { __proto__: null, unnskyld: "Ándagassii", beklager: "Ándagassii", hei: "Bures", ja: "Juo", nei: "Ii", mamma: "Eadni", pappa: "Áhčči", "excuse me": "Ándagassii", sorry: "Ándagassii", hi: "Bures", hello: "Bures", yes: "Juo", no: "Ii", well: "Ná", mom: "Eadni", mum: "Eadni", dad: "Áhčči" };
// B170-369: etunimi, joka on myös sana (Liv bor …, Dawn lives …): vain ihmisen tekemisen edellä
const NBL_NIMI_NB = /^(\s*)(Ole|Karen|Liv|Bjørn|Stein|Sol|Dag|Storm|Siv|Lukas|Rose|Mark|Odd|Even|Sara|Ivan)(?= (?:bor|bodde|ringer|ringte|sier|sa|fortalte|jobber|arbeider|studerer|heter|elsker|leser|leste|skriver|skrev|snakker)(?!\p{L}))/u, NBL_NIMI_EN = /^(\s*)(Dag|Odd|Even|Storm|Helena|Hope|Will|May|Joy|Dawn|Amber|Rose|Mark|Karen|Liv|Siv)(?= (?:lives|lived|calls|called|says|said|told|works|worked|studies|studied|loves|reads|writes|wrote|speaks)(?!\p{L}))/u;
function nblAlku(text, en, tr) {
  const s = String(text || ""); if (s.length > 220 || /\n/.test(s)) return null;
  if (!en) { const h = /^(\s*)Jeg heter (\p{Lu}\p{L}+)(\s*[.!]*\s*)$/u.exec(s); if (h) return `${h[1]}Mu namma lea ${h[2]}${h[3]}`; }
  { const q = (en ? NBL_NIMI_EN : NBL_NIMI_NB).exec(s); if (q && q[2] !== "Anna" && !/(?<!\p{L})Anna(?!\p{L})/u.test(s)) { const r = tr(s.replace(q[2], "Anna")); if (typeof r === "string" && /^\s*Anna(?!\p{L})/u.test(r)) return r.replace("Anna", q[2]); } }
  const iso = (x) => x[0].toUpperCase() + x.slice(1), yksi = (x) => !/[.!?;:].*\p{L}/su.test(x);
  const jatko = (rest, r) => (/^\p{Lu}/u.test(rest) && !(en && /^I(?![\p{L}])/u.test(rest)) ? r : r[0].toLowerCase() + r.slice(1));
  let m = (en ? /^(\s*)(excuse me|sorry|hi|hello|yes|no|well|mom|mum|dad), (.+)$/isu : /^(\s*)(unnskyld|beklager|hei|ja|nei|mamma|pappa), (.+)$/isu).exec(s);
  if (m && yksi(m[3]) && !/,/.test(m[3]) && /^\S+ \S/.test(m[3]) && !/^\S+ (?:do|does|did|am|are|is|was|were|have|has|had|can|could|will|would|should|gjør|gjorde|er|var|har|hadde|kan|kunne|vil|ville|skal|skulle)(?:n't| not| ikke)?\s*[.!?]*\s*$/iu.test(m[3]) && !/(?:^|\P{L})(?:please|thanks|thank|takk|tusen|mr|mrs)(?!\p{L})/iu.test(m[3])) { const r = tr(iso(m[3])); if (typeof r === "string" && r && !/^\s*\[/.test(r)) return `${m[1]}${NBL_ALKU[m[2].toLowerCase()]}, ${jatko(m[3], r)}`; }
  m = (en ? /^(\s*)(but|and) ((?:what|where|when|who|how|why|do|does|did|are|is|can|will|have|has) .+\?\s*)$/isu : /^(\s*)(men|og) ((?:hva|hvor|når|hvem|hvordan|hvorfor|\p{L}+ (?:jeg|du|han|hun|vi|dere|de|det)) .+\?\s*)$/isu).exec(s);
  if (m && yksi(m[3])) { const r = tr(iso(m[3])); if (typeof r === "string" && r) return `${m[1]}${/^(?:men|but)$/i.test(m[2]) ? "Muhto" : "Ja"} ${jatko(m[3], r)}`; }
  m = en ? null : /^(\s*)(men|og) ((?:bussen|toget|trikken|båten|flyet|ferga|fergen|ferjen|ferja) går (?:snart|nå|klokka|klokken|kl\.?|om|i|fra|til|hver)(?!\p{L}).*)$/isu.exec(s);
  if (m && yksi(m[3]) && !/,/.test(m[3])) { const r = tr(iso(m[3])); if (typeof r === "string" && r) return `${m[1]}${/^men$/i.test(m[2]) ? "Muhto" : "Ja"} ${jatko(m[3], r)}`; }
  m = (en ? /^(.+\S), (mom|mum|dad)(\s*[.!?]*\s*)$/isu : /^(.+\S), (mamma|pappa)(\s*[.!?]*\s*)$/isu).exec(s);
  if (m && yksi(m[1]) && !/,/.test(m[1]) && /\S \S/.test(m[1])) { const r = tr(m[1] + m[3]); if (typeof r === "string" && r) return r.replace(/\s*[.!?]*\s*$/, "") + `, ${NBL_ALKU[m[2].toLowerCase()].toLowerCase()}${m[3]}`; }
  m = en ? /^((?:what|where|how|are|is|do|does) .+\S), please(\s*\?\s*)$/isu.exec(s) : null;
  if (m && yksi(m[1])) return tr(m[1] + m[2]) || null;
  m = (en ? /^((?:what|where|how|are|is) .+[^\s,]) now(\s*\?\s*)$/isu : /^((?:hva|hvor) .+[^\s,]) nå(\s*\?\s*)$/isu).exec(s);
  if (m && yksi(m[1]) && /\S \S+ \S/.test(m[1]) && !/ (?:right|until|till|just|by|from|for|even|akkurat|til|fra|helt|for)$/i.test(m[1])) { const r = tr(m[1] + m[2]); if (typeof r === "string" && r) return r.replace(/\s*\?\s*$/, "") + " dál" + m[2]; }
  return null;
}
function lauseNbTranslate(text, choice = {}) { return lauseQuotes(lauseNbTranslateK(text, choice), text); }
function lauseNbTranslateK(text, choice) {
  if (NBL_SRC !== "eng") { const k = lauseKeep(text, "nb"); if (k) { const x = lauseNbTranslateK(k[0], choice); return typeof x === "string" ? lauseUnkeep(x, k[1]) : x; } }
  if (NBL_SRC !== "eng") { const q = lauseQuoteParts(text, (s) => lauseNbTranslateK(s, choice)); if (q) return q; }
  if (NBL_SRC !== "eng") text = String(text || "").replace(/(?<![\p{L}\d.,-])[-−](\d+) grader(?!\p{L})/giu, "minus $1 grader");
  text = lauseUncaps(text, "nb");
  if (NBL_SRC !== "eng") { const x = nblAlku(text, false, (s) => lauseNbTranslate(s, choice)); if (x) return x; }
  const r = nblPolish(lauseNbTranslateN(text, choice), text); return NBL_SRC !== "eng" && /\p{Lu}/u.ltx(String(text || "").slice(1)) ? nblNameCaps(r, text) : r;
}
// Kellonajat lauseen sisällä (Jeg kommer halv to, at twenty to two = beal guokte, logi badjel beal guokte; kello.jsonin muodot),
// i forgårs / the day before yesterday = ovddit beaivi, i overmorgen / the day after tomorrow = don beaivve (testaus 26.12.)
const CLK_H = ["", "okta", "guokte", "golbma", "njeallje", "vihtta", "guhtta", "čieža", "gávcci", "ovcci", "logi", "oktanuppelohkái", "guoktenuppelohkái"];
const CLK_NB = ["", "ett", "to", "tre", "fire", "fem", "seks", "sju|syv", "åtte", "ni", "ti", "elleve", "tolv"], CLK_EN = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const clkNum = (L, w) => L.findIndex((x) => x && x.split("|").includes(String(w).toLowerCase()));
const clkNext = (h) => (h === 12 ? 1 : h + 1);
// Minuutit saameksi: h = kulunut tunti, m = 0, 5 … 55
function clkSme(h, m) {
  const n = CLK_H[clkNext(h)], M = { __proto__: null, 5: "vihtta", 10: "logi", 15: "kvárta" };
  return m === 0 ? CLK_H[h] : m <= 15 ? `${M[m]} badjel ${CLK_H[h]}` : m < 30 ? `${M[30 - m]} váile beal ${n}` : m === 30 ? `beal ${n}` : m < 45 ? `${M[m - 30]} badjel beal ${n}` : `${M[60 - m]} váile ${n}`;
}
const clkX = (s) => s.split(" ").map((w) => "xxsme" + w).join(" ");
function clkText(text, en) {
  let s = String(text || "");
  // It was half past one = Diibmu lei beal guokte
  { const w = /^\s*(?:klokka var|klokken var|it was) (.+?)\s*([.!]*)\s*$/iu.lex(s), x = w && clkText(w[1], en); if (x && /^(xxsme\S+\s*)+$/.ltx(x) && x.split(/\s+/).length > 1 && !/beaiv/.ltx(x)) return `xxsmeDiibmu xxsmelei ${x.lrp(/^xxsme(\p{Lu})/u, (m, c) => "xxsme" + c.toLowerCase())}${w[2]}`; }
  // trett = sliten (váiban), trette menn = slitne: sanakirjassa trette on vain riita (riidu)
  if (!en) s = s.lrp(/(?<!\p{L})trett(?!\p{L})/gu, "sliten").lrp(/(?<!(?:^|[^\p{L}])(?:en|ei|denne|å|vil|skal|kan|må) )(?<!\p{L})trette(?!\p{L})/gu, "slitne");
  // Jeg er for trøtt = menddo
  if (!en) s = s.lrp(/(?<!\p{L})((?:er|var|ble|blir)(?: (?:jeg|du|han|hun|vi|dere|de))?(?: ikke)?) for (?=(?:trøtte?|slit(?:en|ne)|syke?|sult(?:en|ne))(?!\p{L}))/giu, "$1 altfor ");
  if (!en) s = s.lrp(/(?<!\p{L})((?:er|var|ble|blir|være|vært|virker|smaker)(?: (?:jeg|du|han|hun|vi|dere|de|det|den))?(?: ikke| litt| nok)?) for (\p{Ll}+)(?=\s*(?:[.,!?]|$)| (?:til|nå|her|i|og|akkurat)(?!\p{L}))/giu, (m, a, w) => (nblForms(w).some((x) => x.pos === "A") && !/^(alltid|moro|det|den|dem|meg|seg|oss|alle|mange|mye|lite|fred|krig|lengst|øvrig|gammelt|godt)$/i.ltx(w) ? /^salte?$/i.ltx(w) ? `${a} xxsmemenddo xxsmesálttis` : `${a} altfor ${w}` : m));
  const day = (re, sme) => { s = s.replace(re, (m, c) => clkX(/^\p{Lu}/u.ltx(m) ? sme.charAt(0).toUpperCase() + sme.slice(1) : sme)); };
  const E = "(?!\\p{L}|[-–:.]\\d)", TAIL = "(?=\\s*(?:$|[.,;!?)]|(?:i|om|på|og|men|hver|så|for|når|fordi|eller|in|on|and|but|every|so|because|or|tomorrow|today|tonight|sharp)(?!\\p{L})))";
  if (en) {
    day(/(?<!\p{L})(?:the )?day before yesterday(?!\p{L})/giu, "ovddit beaivi"); day(/(?<!\p{L})(?:the )?day after tomorrow(?!\p{L})/giu, "don beaivve");
    const HH = CLK_EN.slice(1).join("|");
    s = s.lrp(new RegExp(`(?<!\\p{L})(at |by |until |till |before |after |around |about )?(half|a quarter|quarter|five|ten|twenty|twenty[- ]five)( past | to )(${HH})(?: o'clock)?${E}`, "giu"), (m, p, a, d, h, off) => {
      const A = a.toLowerCase(), H = clkNum(CLK_EN, h), n = /half/.ltx(A) ? 30 : /quarter/.ltx(A) ? 15 : A === "five" ? 5 : A === "ten" ? 10 : A === "twenty" ? 20 : 25, past = /past/i.ltx(d);
      if (/half/.ltx(A) && !past || !past && !p && !/quarter|twenty[- ]/.ltx(A) && (off || s.trim().lrp(/[.!?]+$/, "").length !== m.length)) return m;
      const sm = past ? clkSme(H, n) : clkSme(H === 1 ? 12 : H - 1, 60 - n);
      return !p && !off ? clkX(sm.charAt(0).toUpperCase() + sm.slice(1)) : `${p && !/^at /i.ltx(p) ? p : ""}${/^(until|till|by|before|after) /i.ltx(p || "") ? "" : "xxsmediibmu "}${clkX(sm)}`;
    });
    return s;
  }
  // Møtet er på torsdag, Kommer du på lørdag eller søndag? = aika genetiivissä (oli sekaisin duorastagas, disdahkii, duorastaga); ei vente/tenke på fredag
  if (!en) {
    const WD = { __proto__: null, mandag: "vuossárgga", tirsdag: "maŋŋebárgga", onsdag: "gaskavahku", torsdag: "duorastaga", fredag: "bearjadaga", lørdag: "lávvordaga", søndag: "sotnabeaivvi" }, DD = "(mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag)(?!\\p{L}| (?:kveld|morgen|natt|formiddag|ettermiddag))";
    if (!/(?<!\p{L})(vent|tenk|gled|håp|svar|skyld)\p{L}* (\p{L}+ ){0,2}på /iu.ltx(s)) s = s.lrp(new RegExp(`(?<!\\p{L})på ${DD}(?:( og | eller )(?:på )?${DD})?`, "giu"), (m, a, c, b) => `xxsme${WD[a.toLowerCase()]}${b ? `${c}xxsme${WD[b.toLowerCase()]}` : ""}`);
  }
  if (!en) {
    s = sinceSme(s, false);
    // fem grader under null, minus fem grader = vihtta buolašgráda; Julen er over = meattá (B170-164)
    s = s.lrp(/(?<![\p{L}\d])minus (\p{L}+|\d+) grad(?:er)?(?!\p{L})/giu, "$1 kuldegrader").lrp(/(?<![\p{L}\d])(\p{L}+|\d+) grad(?:er)? (?:(under null|minus)|over null|pluss)(?!\p{L})/giu, (m, n, u) => `${n} ${u ? "kuldegrader" : "varmegrader"}`).lrp(/(?<!\p{L})minusgrader(?!\p{L})/giu, "kuldegrader").lrp(/(?<!\p{L})plussgrader(?!\p{L})/giu, "varmegrader")
      .lrp(/(?<!\p{L})((?:er|var) (?:snart |nå |nesten |endelig )?)over(?=\s*(?:[.!?]|$))/iu, "$1forbi");
    // handler om: Boka handler om dyr = Girji lea elliid birra, Det handler om språk = Lea sáhka giela birra (rinnakkaistekstit; B170-160)
    s = s.lrp(/^(\s*)(det|dette) (?:(handler|er snakk)|(?:handlet|handla|var snakk))( ikke)? om (?=(at )?)(?!å |hva |hvordan |hvem |hvor)/iu, (m, b, d, pr, ne, at) => { const w = [...(at ? ["sáhka"] : []), ...(/tte/i.ltx(d) && !at ? ["dás"] : []), ...(ne ? ["ii", pr ? "leat" : "lean"] : [pr ? "lea" : "lei"]), at ? "das" : "sáhka"]; w[0] = w[0].lrp(/^./, (c) => (/^\p{Lu}/u.ltx(d) ? c.toUpperCase() : c)); return b + w.map((x) => "xxsme" + x).join(" ") + (at ? " " : " om "); })
      .lrp(/^(\s*hva) (handler|handlet|handla) ((?:\p{L}+ ){1,3})om(?=\s*\?)/iu, (m, h, v, x) => `${h} ${/er$/i.ltx(v) ? "er" : "var"} ${x}om`)
      .lrp(/(?<=\p{L}{2} )(handler|handlet|handla)( ikke| også)? om (?!å )/giu, (m, v, a) => `${/er$/i.ltx(v) ? "er" : "var"}${a || ""} om `).lrp(/(?<=\p{L}{2} )omhandler (?!å )/giu, "er om ")
      .lrp(/(?<!\p{L})handl(er|et|e|a) (?=(?:mat|klær|melk|brød|sko|gaver|julegaver|dagligvarer|varer|frukt|kjøtt|fisk)(?!\p{L}))/giu, (m, e) => (/^er$/i.ltx(e) ? "kjøper " : /^e$/i.ltx(e) ? "kjøpe " : "kjøpte "));
    // Neste tirsdag er en fridag: tekijä perusmuodossa (oli Boahtte disdaga lea); Det er en god dag = Dat lea buorre beaivi (oli "Lea bures"; testaus 26.12.)
    const NM = { __proto__: null, mandag: "vuossárga", tirsdag: "maŋŋebárga", onsdag: "gaskavahkku", torsdag: "duorastat", fredag: "bearjadat", lørdag: "lávvordat", søndag: "sotnabeaivi" };
    // Torsdag var Biret syk, Torsdag er møtet i byen: päivä ajan ilmauksena (duorastaga), kun er/var-sanan jälkeen tulee nimi tai
    // määräinen tekijä; Torsdag er en fridag ja Mandag er dagen etter søndag ennallaan (testaus 26.12.)
    s = s.lrp(/^(\s*)([Mm]andag|[Tt]irsdag|[Oo]nsdag|[Tt]orsdag|[Ff]redag|[Ll]ørdag|[Ss]øndag)(?= (?:er|var|blir|ble) (?:\p{Lu}\p{Ll}+|(?!(?:dagen|uka|uken|helga|helgen|høytiden|navnet|starten|slutten)(?!\p{L}))\p{Ll}{2,}(?:en|et|ene)) (?!(?:sin|sitt|sine|sin\p{L}*)(?!\p{L}))\p{L})/u, (m, b, d) => `${b}xxsme${{ __proto__: null, mandag: "Vuossárgga", tirsdag: "Maŋŋebárgga", onsdag: "Gaskavahku", torsdag: "Duorastaga", fredag: "Bearjadaga", lørdag: "Lávvordaga", søndag: "Sotnabeaivvi" }[d.toLowerCase()]}`);
    s = s.lrp(/^(\s*)(neste|forrige|denne) (mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag)(?= (?:er|var|blir) (?!det(?!\p{L})|jeg|du |han |hun |vi |dere |de ))/iu, (m, b, q, d) => `${b}xxsme${{ __proto__: null, neste: "Boahtte", forrige: "Mannan", denne: "Dát" }[q.toLowerCase()]} xxsme${NM[d.toLowerCase()]}`)
      .lrp(/^(\s*)det (er|var) en god dag(?=\s*(?:[.!?]|$))/iu, (m, b, v) => `${b}xxsmeDat xxsme${/er/i.ltx(v) ? "lea" : "lei"} xxsmebuorre xxsmebeaivi`)
      .lrp(/ (er|var) en god dag(?!\p{L})/iu, " $1 xxsmebuorre xxsmebeaivi")
      .lrp(/^(\s*(?:er|var) (?:det|i dag|i går|dette)) en god dag(?=\s*\?)/iu, "$1 xxsmebuorre xxsmebeaivi");
  }
  day(/(?<!\p{L})i ?forgårs(?!\p{L})/giu, "ovddit beaivi"); day(/(?<!\p{L})i ?overmorgen(?!\p{L})/giu, "don beaivve");
  const HH = CLK_NB.slice(1).join("|");
  s = s.lrp(new RegExp(`(?<!\\p{L})((?:klokka|klokken|kl\\.?) )?(?:(fem|ti|kvart|et kvarter)( over | på ))?(halv )?(${HH}|en)${E}(${TAIL}|)`, "giu"), (m, k, a, d, hv, h, t, off) => {
    const ends = new RegExp("^" + TAIL, "u").ltx(s.slice(off + m.length));
    if (!a && !hv || /^en$/i.ltx(h) && !(ends && (k || a && hv))) return m;
    if (!hv && !/^(kvart|et kvarter)$/i.ltx(a) && !k && !ends || !ends && !k && hv && !a) return m;
    const H = /^en$/i.ltx(h) ? 1 : clkNum(CLK_NB, h), P = H === 1 ? 12 : H - 1, n = !a ? 0 : /^fem$/i.ltx(a) ? 5 : /^ti$/i.ltx(a) ? 10 : 15, over = / over /i.ltx(d || "");
    if (hv && n === 15) return m;
    const sm = hv ? clkSme(P, n ? (over ? 30 + n : 30 - n) : 30) : over ? clkSme(H, n) : clkSme(P, 60 - n);
    return !off && !k ? clkX(sm.charAt(0).toUpperCase() + sm.slice(1)) : `${off && /(?<!\p{L})(til|før|etter|fra|rundt|innen) $/iu.ltx(s.slice(0, off)) && !k ? "" : off ? "xxsmediibmu " : "xxsmeDiibmu "}${clkX(sm)}`;
  });
  return s;
}
// since Monday / siden mandag = vuossárgga rájes (oli "beali vuossárgga"; testaus 26.12.). Muodot samat kuin suomesta (maanantaista lähtien)
const SINCE_SME = Object.assign(Object.create(null), { monday: "vuossárgga", mandag: "vuossárgga", tuesday: "maŋŋebárgga", tirsdag: "maŋŋebárgga", wednesday: "gaskavahku", onsdag: "gaskavahku", thursday: "duorastaga", torsdag: "duorastaga",
  friday: "bearjadaga", fredag: "bearjadaga", saturday: "lávvordaga", "lørdag": "lávvordaga", sunday: "sotnabeaivvi", "søndag": "sotnabeaivvi", yesterday: "ievttá", "i går": "ievttá", christmas: "juovllaid", jul: "juovllaid",
  "last year": "mannan jagi", "i fjor": "mannan jagi", "last week": "mannan vahku", "forrige uke": "mannan vahku", "the morning": "iđida", "this morning": "iđida", morning: "iđida", "i morges": "iđida", morgenen: "iđida",
  "last night": "mannan ija", "i sommer": "dán geasi", "this summer": "dán geasi", "last summer": "mannan geasi", "i fjor sommer": "mannan geasi", "forrige sommer": "mannan geasi", "the summer": "geasi", summer: "geasi", sommeren: "geasi", "last winter": "mannan dálvvi", "forrige vinter": "mannan dálvvi", "the winter": "dálvvi", vinteren: "dálvvi",
  "the spring": "giđa", spring: "giđa", "våren": "giđa", "last spring": "mannan giđa", "the autumn": "čavčča", autumn: "čavčča", "høsten": "čavčča", "last autumn": "mannan čavčča" });
function sinceSme(text, en) {
  const K = Object.keys(SINCE_SME).sort((a, b) => b.length - a.length).join("|");
  return String(text || "").lrp(new RegExp(`(?<!\\p{L})(${en ? "since" : "siden"}) (?:(last|sist|forrige) (?=\\p{L}+(?:day|dag)(?!\\p{L})))?(${K})(?=\\s*(?:[.,;!?]|$)|\\s+(?:i|we|he|she|they|you|it|the|my|har|hadde)(?!\\p{L}))`, "giu"), (m, a, l, d) => {
    const X = (w) => `xxsme${w}`, W = `${l ? "mannan " : ""}${SINCE_SME[d.toLowerCase()]} rájes`.split(" ");
    if (/^\p{Lu}/u.ltx(a)) W[0] = W[0].charAt(0).toUpperCase() + W[0].slice(1);
    return W.map(X).join(" ");
  });
}
const CLK_IS = /^\s*(?:klokka|klokken|kl\.?) er |^\s*(?:it(?:'s|’s| is)|the time is) /i;
function lauseNbTranslateN(text, choice = {}) {
  if (NBL_SRC !== "eng") text = nblEveryday(text);
  if (NBL_SRC !== "eng") text = String(text || "").lrp(/^(\s*)(Mandag|Tirsdag|Onsdag|Torsdag|Fredag|Lørdag|Søndag) (?=(?:er|var|blir) det )/u, (m, a, d) => `${a}På ${d.toLowerCase()} `);  // Lørdag er det fest = Lávvordaga (oli nominatiivi)
  if (NBL_SRC !== "eng") text = String(text || "").lrp(/(?<!\p{L})constructor(?!\p{L})/giu, "konstruktør");  // Objectin kenttä sanataulukoissa
  // Vi ses i overmorgen = Mii oaidnalit don beaivve (ei passiivi gehččojuvvo); pelkkä Vi ses, i morgen ja snart = Oaidnaleapmái
  if (NBL_SRC !== "eng") text = String(text || "").lrp(/^(\s*)vi se+s(?=\s+(?!(?:i morgen|snart|i kveld|i ettermiddag|ikke)(?!\p{L}))\p{L})/iu, "$1xxsmeMii xxsmeoaidnalit").lrp(/^(\s*)ses vi(?=\s+\p{L})/iu, "$1xxsmeOaidnalitgo xxsmemii");
  // Siden du er her, kan vi spise: preesensin kanssa siden = fordi (danin go), ei dan rájes go
  if (NBL_SRC !== "eng") text = String(text || "").lrp(/(^\s*|, | )siden (?=(?:jeg|du|han|hun|vi|dere|de|det|den|\p{L}+(?:en|et|a|ene)) (?:er|kan|må|vil|skal|regner|snør|blåser|bor|trenger|vet|har (?:en|et|ei|ikke|ingen|mye|så|vondt|feber|fri|ferie|tid|råd))(?!\p{L}))/giu, (m, a) => a + (/S/.ltx(m) ? "Fordi " : "fordi "));
  if (NBL_SRC !== "eng" && !CLK_IS.test(String(text || ""))) text = clkText(text, false);
  if (NBL_SRC !== "eng" && NBL_BEFORE.test(String(text || "")) && !/etter|\n/.ltx(text)) { const r = lauseNbTranslate(String(text).replace(NBL_BEFORE, "etter "), choice), b = nblBefore(r); if (b !== r) return b; }
  if (NBL_SRC !== "eng") {
    { const many = lauseEach(text, "nob", (s) => lauseNbTranslate(s, choice)); if (many != null) return many; }
    { const f = nblIfName(text, false, (s) => lauseNbTranslate(s, choice)); if (f) return f; }
    { const m = /^\s*(\p{Lu}\p{Ll}+) (så på .+)$/u.lex(String(text || "")); if (m && lauseNameId(m[1])) { const r = String(lauseNbTranslate(`Han ${m[2]}`, choice) || ""); if (/^Son /.ltx(r)) return r.lrp(/^Son/, m[1]); } }
    text = nblNamePre(nblWhich(lausePlaces(text, "nob"), false));
    // Hvilken tid går bussen = Når; herr Smith = hearrá Smith; Sett deg ved bordet = Čohkán (istuutua, ei bidjat)
    // herved, (vi gir) med dette = dákko bokte (Saamelaiskäräjien rinnakkaistekstit, 25.12.)
    text = text.lrp(/(?<!\p{L})(h)er(?:ved|med)(?!\p{L})/giu, (m, h) => `xxsme${h === "H" ? "D" : "d"}ákko xxsmebokte`)
      .lrp(/(?<!\p{L})((?:gir|erklærer|kunngjør|vedtar|meddeler|oversender|bekrefter|inviterer|legger|lyser)(?: (?:jeg|vi|han|hun|de))?) med dette(?!\p{L})/giu, "$1 xxsmedákko xxsmebokte");
    text = text.lrp(/^(\s*)hvilken tid (?=\p{L})/iu, "$1Når ")
      .lrp(/(?<!\p{L})(herr|fru)\.? (\p{Lu}\p{Ll}+)(?!\p{L})/giu, (m, h, n, off) => `xxsme${off ? "" : "§"}${/^h/i.ltx(h) ? "hearrá" : "roavvá"} xxsme${n}`).lrp(/§h/, "H").lrp(/§r/, "R")
      .lrp(/(^|[.!?,]\s+|(?<!\p{L})og )sett deg(?: ned)?(?=\s+(?:ved|her|der|og|i|på|hos|bak|foran)(?!\p{L}))(?! i gang)/giu, (m, a) => `${a}xxsme${/^$|[.!?]/.ltx(a) ? "Čohkán" : "čohkán"}`)
      .lrp(/((?<!\p{L})og )sett deg(?: ned)?(?=\s*(?:[.!]|$))/giu, "$1xxsmečohkán").lrp(/(?<!\p{L})å sette (?:deg|seg|meg|dere|oss)(?: ned)?(?=\s*(?:[.!?]|$))/giu, "xxsmečohkánit");
    const co = nblTwoMain(text, false, (s) => lauseNbTranslate(s, choice)) || nblCoord(text, false, (s) => lauseNbTranslate(s, choice)); if (co) return typeof smeGrammar === "function" ? smeGrammar(co) : co;
    // Det er ingen rein her = Dáppe eai leat bohccot: paikka ensin kuten suomessa ja englannissa
    const her = /^\s*det (er|var|finnes|fantes|fins) ((ingen|ikke noen|ikke|en|ei|et|noen|mange|to|tre|fire|fem)? ?([^,.;:!?]+?)) (her|der|ute)\s*([.!]*)\s*$/iu.lex(String(text || ""));
    if (her && !/(?<!\p{L})(som|for|å|at|så|igjen|mer|flere|bare|veldig|litt|mest|best)(?!\p{L})/iu.ltx(her[2])) {
      const w = her[4].toLowerCase(), an = nblForms(w), rein = /^(rein|reinsdyr)$/.ltx(w), noun = an.some((a) => a.pos === "N") && !an.some((a) => a.pos !== "N");
      if (rein || w === "ingen" || (her[3] && !/^ikke$/i.ltx(her[3])) || noun) {
        let r = lauseNbTranslate(`${her[5].charAt(0).toUpperCase() + her[5].slice(1).toLowerCase()} ${/^(var|fantes)$/i.ltx(her[1]) ? "var" : "er"} ${rein ? her[2].lrp(/rein$/i, "reinsdyr") : her[2]}${her[6]}`, choice);
        if (rein && !/^(en|ei|et)$/i.ltx(her[3] || "")) r = r.lrp(/(?<!\p{L})ii (leat|lean) boazu(?!\p{L})/u, "eai $1 bohccot").lrp(/(?<!\p{L})lea boazu(?!\p{L})/u, "leat bohccot").lrp(/(?<!\p{L})lei boazu(?!\p{L})/u, "ledje bohccot");
        return r;
      }
    }
    // Døra er lukket = giddejuvvon kuten suomessa ja englannissa
    text = String(text || "").lrp(/(?<!\p{L})((?:døra|døren|dørene|vinduet|vinduene|porten|butikken|butikkene|veien|skolen|grensa|grensen) (?:er|var|er ikke|var ikke)) lukk(?:et|a|ede)(?=\s*(?:[.,;!?]|$|i |på |nå|fra ))/giu, "$1 stengt");
  }
  // med bil eller buss = biillain vai bussiin; nær butikken = gávppi lahka, er nær = lea lahka (ei lagas = läheinen)
  text = String(text || "").lrp(/(?<!\p{L})(med (?:bil|buss|tog|båt|fly|drosje|taxi|sykkel|ferge|skuter|snøscooter|motorsykkel)) (eller|og) (?=(?:bil|buss|tog|båt|fly|drosje|taxi|sykkel|ferge|skuter|snøscooter|motorsykkel)(?!\p{L}))/giu, "$1 $2 med ");
  if (NBL_SRC !== "eng") text = text.lrp(/(?<!\p{L})((?:er|var|bor|bodde|ligger|lå|står|stod|sto|sitter|satt|sitt|stå|bo)(?: (?:jeg|du|han|hun|vi|dere|de|det))?(?: ikke)?(?: (?:veldig|ganske|så))?) nær(?= (?:meg|deg|ham|henne|oss|dere|dem|(?:min|mitt|mine|din|ditt|dine|vår|vårt|våre) \p{L}+|en |et |ei |\p{Lu}|\p{Ll}+(?:en|et|a|ene)(?!\p{L})))/giu, "$1 xxlahka")
    .lrp(/(?<!\p{L})((?:er|var|ligger|bor)(?: (?:ikke|veldig|ganske|så))?) nær(?=\s*(?:[.!?]|$))/giu, "$1 i nærheten");
  let r = nblDates(nblNegQ(nblSubjQ(nblVai(String(lauseNbTranslateRaw(text, choice) || ""))), text));
  // problemer som må løses = mat fertejit čovdojuvvot, myös luettelossa (kan vedlikeholdes, gjenbrukes og repareres; B170-253)
  if (/uvvo(?:jit)?(?!\p{L})/u.test(r)) for (let n = 0; n < 4; n++) r = r.replace(/(?<!\p{L})((?:sáhtt(?:á|et|e|án|át|it)|ferte(?:jit|n|t)?|galg(?:á|et|gat|an)|berre(?:jit)?)(?: \p{L}+uvvot(?:,| ja| dahje))?(?: (?!mat|mii|go|ahte|ja)\p{L}+)? \p{L}+)uvvo(?:jit)?(?!\p{L})/u, "$1uvvot").replace(/(\p{L}+uvvot(?:,| ja| dahje)(?: (?:ođđasit|maiddái|dasto|bures))? \p{L}+)uvvo(?:jit)?(?!\p{L})/u, "$1uvvot");
  if (NBL_SRC !== "eng" && nblChoiceQ(text, false) && (r.lmx(/ dahje /g) || []).length === 1) r = r.replace(" dahje ", " vai ");
  // Lapsille ja muille monelle: Barna, ikke løp! / Children, do not run! = Mánát, allet viega!
  if (/^\s*(barna?|gutter|jenter|venner|folkens|alle sammen|children|kids|boys|girls|friends|everyone|everybody|guys),\s*(ikke|not)\s/i.ltx(String(text || ""))) r = r.lrp(/, ale (?=\p{L})/u, ", allet ");
  if (NBL_SRC !== "eng") r = r.lrp(/(?<!\p{L})stuorit (?=go(?!\p{L}))/gu, "stuorát ");  // større enn = stuorát go, sama muoto kuin suomesta
  return typeof smeGrammar === "function" ? smeGrammar(r) : r; }
// til klokka 10, til mandag, til han kom (B170: "til" katosi: Mun barggan diibmu 10)
function nblUntil(text) {
  const N = "(\\d{1,2}(?:[.:]\\d{2})?|ett|to|tre|fire|fem|seks|sju|syv|åtte|ni|ti|elleve|tolv)", K = "(?:klokka|klokken|xxklokka)", E = "(?=\\s*(?:[.,;!?]|$|(?:hver|på|i|og|om|every|on|in|and|today|tomorrow)(?!\\p{L})))";
  const W = "(mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag)(?!\\p{L})", r = (a) => new RegExp("(?<!\\p{L})" + a, "giu");
  return text.replace(r(`(?:fra|xxfra) (?:${K} )?${N} (?:til|xxtil) (?:${K} )?${N}${E}`), "klokka $1 xxrajes klokka $2 xxradjai")
    .replace(r(`(?:helt )?(?:til|xxtil) ${K} ${N}(?![\\d])`), "klokka $1 xxradjai").replace(r(`fra ${K} ${N}(?![\\d])(?! xxrajes)`), "klokka $1 xxrajes")
    .replace(r(`(fra (?:mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag) )?(?:helt )?til ${W}`), (m0, f, d, off, all) => (f || /natt(?:a|en)? $/i.ltx(all.slice(0, off)) ? m0 : (/(?:utsatt|utsett\p{L}*|utsatte|flytt\p{L}*)(?: \p{L}+){0,3} $/iu.ltx(all.slice(0, off)) ? "xxiwd" : "xxuwd") + d.toLowerCase()))
    .replace(r("(?:helt )?til (?=(jeg|du|han|hun|vi|dere|de|det) (\\p{L}+))"), (m0, p, v) => (NBL_MODAL[v.toLowerCase()] || /^(er|var|har|hadde|blir|ble)$/i.ltx(v) || nblForms(v.toLowerCase()).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)) && !(/^det?$/i.ltx(p) && nblForms(v.toLowerCase()).some((a) => a.pos !== "V")) ? "xxdassago " : m0));
}
function lauseNbTranslateRaw(text, choice = {}) {
  // Numeroiden välinen piste (12.30, 1.5.2020, 12.50) ei katkaise virkettä eikä sanaa (yötyö 10.12.)
  const DOT = "\u2024";
  text = String(text || "").lrp(/\b(hold|holde|holder|holdt) ((?:døra|døren|vinduet|porten|lokket|munnen) )(lukket|igjen)\b/gi, "$1 $2xxgitta");
  { const ORD = { __proto__: null, første: 1, andre: 2, annen: 2, tredje: 3, fjerde: 4, femte: 5, "1.": 1, "2.": 2, "3.": 3, "4.": 4, "5.": 5 };
    text = text.lrp(/(?<!\p{L})(i|til|opp i|ned i|opp til|ned til) (første|andre|annen|tredje|fjerde|femte|[1-5]\.) (etasje|etg\.?)(?!\p{L})/giu, (m0, p, o) => (/til/i.ltx(p) ? "xxetgi" : "xxetg") + ORD[o.toLowerCase()]);
    // Käskymuoto: Pass deg for hunden = Várut beatnagis (várut = váruhit Imprt Sg2; korpuksessa várut + lokatiivi: Várut mastamis)
    text = text.lrp(/(^|[.!?:]\s+)(pass) (deg|dere) for(?!\p{L})/giu, (m0, pre, p) => pre + (/^P/.ltx(p) ? "Xxvarut" : "xxvarut") + " i");
    text = text.lrp(/(?<!\p{L})ute av drift(?!\p{L})/giu, "xxeahpeortnegis"); }
  text = text.lrp(/(?<!\p{L})(?:(?:på|om) )?(mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag)(?:er|ene)(?!\p{L})/giu, (m0, d) => (/^\p{Lu}/u.ltx(m0) ? "Xxwd" : "xxwd") + d.toLowerCase());
  text = String(text || "").lrp(/\b([Kk])l\. ?(?=\d)/g, "$1lokka ");  // kl. 9.00 = klokka 9.00
  if (NBL_SRC !== "eng") text = nblUntil(text);
  // Jeg fikk boka av Máhtte = Máhtes (antaja, ei omistaja; B170-032); et bilde av Biret ennallaan
  if (NBL_SRC !== "eng") text = text.lrp(/(?<!\p{L})((?:få|får|fikk|fått|låne|låner|lånte|lånt|kjøpe|kjøper|kjøpte|kjøpt|arve|arver|arvet|motta|mottar|mottok|mottatt)(?: (?!av )\p{Ll}+){1,5}) av (\p{Lu}\p{Ll}+)(?![\p{L}])/gu, (m0, a, n) => (/(bilde|bildet|bilder|foto|fotoet|portrett|film|filmen|tegning|maleri|sang|sangen|kopi)$/.ltx(a) || !lauseNameId(n) ? m0 : `${a} fra ${n}`));
  if (NBL_SRC !== "eng") text = text.lrp(/(?<!\p{L})hør(er?|te|t|)((?: (?:jeg|du|han|hun|vi|dere|de|ikke))*) på(?= )/giu, (m0, e, mid) => (/^H/.ltx(m0) ? "L" : "l") + "ytt" + ({ __proto__: null, er: "er", e: "e", te: "et", t: "et" }[e.toLowerCase()] || "") + mid).lrp(/(?<!\p{L})(lytt(?:er|e|et|)(?: (?:jeg|du|han|hun|vi|dere|de|ikke))*) til(?= )/giu, "$1").lrp(/(?<!\p{L})utsatt (?=(?:til )?xx[iu]wd|til )/giu, "xxutsatt ").lrp(/xxutsatt (?:til )?xxuwd/g, "xxutsatt xxiwd");  // høre på, lytte til = guldalit + akkusatiivi; utsatt til = maŋiduvvon
  if (/\d\.\d/.ltx(String(text || ""))) return String(lauseNbTranslate0(String(text).lrp(/(\d)\.(?=\d)/g, "$1" + DOT), choice) || "").lrp(/\u2024/g, ".");
  return lauseNbTranslate0(text, choice);
}
function lauseNbTranslate0(text, choice = {}) {
  // Useampi virke: jokainen erikseen (Klart jeg forstår! utbrøt bestemor.)
  // Järjestysluvun piste (5. mai, 12. i hver måned) ei katkaise virkettä
  const parts0 = String(text || "").lmx(/[^.!?]+[.!?]+["»”]?\s*|[^.!?]+$/g);
  const parts = parts0 && parts0.reduce((acc, p) => { const prev = acc[acc.length - 1]; if (prev && /\b\d{1,2}\.\s*$/.ltx(prev) && /^\s*\p{Ll}/u.ltx(p)) acc[acc.length - 1] = prev + p; else acc.push(p); return acc; }, []);
  if (parts && parts.length > 1) {
    NBL_CHOICE = choice || {};
    const words = []; const out = parts.map((p) => { const r = lauseNbTranslate1(p.trim()); words.push(...lauseNbLast); return r; }).join(" ");
    lauseNbLast = words; return out;
  }
  return lauseNbTranslate1(text, choice);
}
function lauseNbTranslate1(text, choice) {
  if (NBL_DEPTH++ === 0) NBL_COND = nblIsCond(String(text || ""));
  try {
    let r = lauseNbTranslate1x(NBL_COND && NBL_SRC !== "eng" ? nblPastCond(text) : text, choice);
    if (NBL_DEPTH === 1 && NBL_COND && r) {
      r = String(r).lrp(/(?<!\p{L})(\p{L}+)(?!\p{L})/gu, (w) => { const c = NBL_COND_LEAT[w.toLowerCase()]; return c ? (/^\p{Lu}/u.ltx(w) ? c.charAt(0).toUpperCase() + c.slice(1) : c) : w; });
      // ehtolauseen jälkeen päälause alkaa de-sanalla (Jus ..., de mun boađášin)
      r = r.lrp(/^((?:Jus|jus) [^,]+), (?!de )/u, "$1, de ");
      // de livččen mun boahtán = de mun livččen boahtán (subjekti ennen apuverbiä kuten de mun boađášin)
      r = r.lrp(/, de (livč\p{L}+) (mun|don|son|mii|dii|sii|moai|doai|soai) /u, ", de $2 $1 ");
      r = r.lrp(/, de (in|it|ii|eat|ehpet|eai|ean|eahppi|eaba) (livč\p{L}+) (mun|don|son|mii|dii|sii|moai|doai|soai) /u, ", de $3 $1 $2 ");
    }
    if (NBL_DEPTH === 1 && r && /^\s*kunne (jeg|du|vi|dere|han|hun|de) .*\?/i.ltx(String(text || ""))) r = nblPolite(String(r));  // Kunne du hjelpe meg? = Sáhtášitgo
    // giftet seg, ble gift: mennyt aika (moottori antoi perusmuodon náitalit)
    if (NBL_DEPTH === 1 && r && NBL_SRC !== "eng" && /(?<!\p{L})(giftet|gifta) (seg|meg|deg|oss|dere)(?!\p{L})|(?<!\p{L})(ble|blei) (?:\p{L}+ )?gift(?=\s*(?:[.,;!?]|$|i |på |for |med |da |og ))/iu.ltx(String(text || "")) && !/(?<!\p{L})(har|hadde|er|var)(?!\p{L})/iu.ltx(String(text)))
      r = String(r).lrp(/(?<!\p{L})náital(?:it|a|an|at)(?!\p{L})/u, (w, at, all0) => { const b = all0.slice(0, at).toLowerCase().lmx(/(?<!\p{L})(mun|don|son|moai|soai|mii|dii|sii)(?!\p{L})/gu), s = b && b[b.length - 1];
        return { __proto__: null, mun: "náitalin", don: "náitalit", mii: "náitaleimmet", dii: "náitaleiddet", sii: "náitale" }[s] || (!s && / ja /.ltx(all0.slice(0, at)) ? "náitale" : "náitalii"); });
    if (NBL_DEPTH === 1 && r && NBL_SRC !== "eng" && /(?<!\p{L})(blir|ble|bli) (?:(?:jeg|du|han|hun|vi|dere|de|barna|mor|far|\p{Lu}\p{Ll}+) )?hjemme(?!\p{L})/iu.ltx(String(text || "")) && /(?<!\p{L})b[áa][hz]\p{L}+/u.ltx(r)) r = String(r).lrp(/(?<!\p{L})ruovttus(?!\p{L})/u, "ruoktot");  // bli hjemme = báhcit ruoktot (sanakirjan esimerkki)
    return r;
  } finally { if (--NBL_DEPTH === 0) NBL_COND = false; }
}
// Vaatteet: ta på (seg) jakken = coggat, ta av (seg) skoene = nuollat, kle på seg = gárvodit, kle av seg = nuoladit (sanakirja).
// Ennen ta på deg = váldit eret dus eli päinvastoin (B170-163). ta på seg ansvaret ja ta på ovnen ennallaan
const NBL_WEAR = "(?:\\p{L}*jakk(?:e|en|a|er|ene)|\\p{L}*sko(?:en|a|ene)?|\\p{L}*klær(?:ne|ene)?|lu(?:e|en|a|er|ene)|\\p{L}*vott(?:en|er|ene)?|\\p{L}*hansk(?:e|en|er|ene)|\\p{L}*sokk(?:en|er|ene)?|\\p{L}*buks(?:e|en|a|er|ene)|\\p{L}*skjort(?:e|en|a|er|ene)|\\p{L}*genser(?:en|e|ne)?|\\p{L}*kjole(?:n|r|ne)?|skjerf(?:et|ene)?|\\p{L}*koft(?:e|en|a|er|ene)|\\p{L}*støvl(?:er|ene)|hatt(?:en|er|ene)?|briller?(?:ne|ene)?|belte(?:t|r)?|skjørt(?:et|ene)?|\\p{L}*frakk(?:en|er|ene)?|kåp(?:e|en|a|er|ene)|regntøy(?:et)?|\\p{L}*hjelm(?:en|er|ene)?)";
function nblWear(text) {
  const R = "(?:seg|meg|deg|oss|dere)", M = "((?: (?:jeg|du|han|hun|vi|dere|de|ikke|også|bare|alltid|barna|barnet|mamma|pappa|mor|far)){0,2})", AT = "((?:(?:min|mitt|mine|din|ditt|dine|sin|sitt|sine|en|ei|et|noen|denne|dette|disse|de|den|det|nye?|varme?|gamle|rene?|tørre?|våte?|andre) ){0,3})", TA = "(?<!\\p{L})(ta|tar|tok|tatt|kle|kler|kledde|kledd)", E = "(?!\\p{L})";
  const on = (p) => (/^på$/i.ltx(p) ? "o" : "f"), X = (v, k) => `xxv${k}${v}`;  // merkkisana: nblForms ja nblCandidates0 tuntevat, siru näyttää kirjoitetun sanan
  let s = text.lrp(new RegExp(`${TA}${M} (på|av)(?: ${R})? ${AT}(${NBL_WEAR})${E}`, "iu"), (m, v, mid, p, a, w) => `${X(v, on(p))}${mid} ${a}${w}`);
  if (s === text) s = text.lrp(new RegExp(`${TA}${M} ${AT}(${NBL_WEAR})( (?:min|mitt|mine|din|ditt|dine|sin|sitt|sine))? (på|av)(?: ${R})?(?=\\s*(?:[.,!?]|$))`, "iu"), (m, v, mid, a, w, q, p) => `${X(v, on(p))}${mid} ${a}${w}${q || ""}`);
  if (s === text) s = text.lrp(new RegExp(`(?<!\\p{L})(ta|tar|tok|tatt)${M} (på|av) ${R}(?=\\s*(?:[.,!?]|$))|(?<!\\p{L})(kle|kler|kledde|kledd)${M}(?: (på|av))? ${R}${E}`, "iu"), (m, v, mid, p, v2, mid2, p2) => X(v || v2, /^av$/i.ltx(p || p2 || "") ? "n" : "g") + (mid || mid2 || ""));
  return s;
}
function lauseNbTranslate1x(text, choice) {
  if (NBL_SRC !== "eng") {
    text = nblWear(String(text || ""));
    // Jeg har ingen penger igjen, Vi har ikke flere bøker = ii leat šat (kuten ikke mer; oli fas, máŋga)
    text = text.lrp(/(?<!\p{L})(ha|har|hadde)((?: (?:jeg|du|han|hun|vi|dere|de))?) (?:ingen flere|ingen mer|ikke flere) (?!enn(?!\p{L}))/iu, "$1$2 ikke mer ")
      .lrp(/(?<!\p{L})(har|hadde)((?: (?:jeg|du|han|hun|vi|dere|de))?) (?:ingen|ikke noen|ikke noe|ikke) ((?!mer |flere )\p{L}+) igjen(?=\s*(?:[.!?]|$))/iu, "$1$2 ikke mer $3");
  }
  if (choice) NBL_CHOICE = choice; lauseNbLast = [];
  if (NBL_SRC !== "eng") text = String(text || "").lrp(/[\p{L}]+/gu, (w) => { const n = NBL_NN[w.toLowerCase()]; return n && n !== w.toLowerCase() ? (/^\p{Lu}/u.ltx(w) ? n.charAt(0).toUpperCase() + n.slice(1) : n) : w; });
  if (NBL_SRC !== "eng") text = String(text || "").lrp(/\b(ble|blei|blir) (du|han|hun|jeg|vi|de|dere|den|det|hen) (født|fødd)\b/giu, "$2 $1 $3");
  text = String(text || "").lrp(/([^,\s]) og (det|den|dette|da|så|nå|derfor|her|der) (\S+) (jeg|du|han|hun|vi|dere|de)\b/giu, "$1, og $2 $3 $4");
  if (NBL_SRC !== "eng") text = text.lrp(/(^|, og )(det|dette) (?!(?:som|er|var|blir|ble|har|hadde|kan|kunne|skal|skulle|vil|ville|må|måtte|går|gikk|regner|regnet|snør|snødde|blåser|blåste|tordner|lyner|finnes|fins|står|sto|ligger|lå|kommer|kom|hender|skjer|skjedde|gjelder|handler|synes|syntes|mener|mente)\b)(\p{L}+) (jeg|du|han|hun|vi|dere|de)\b/giu, (m0, pre, d, v, p) => `${pre}${pre ? p : p.charAt(0).toUpperCase() + p.slice(1)} ${v} ${d.toLowerCase()}`);  // Det vet jeg = Jeg vet det = Mun dieđán dan  // Mange er glade og det vet jeg = …, ja dan dieđán  // Når ble du født = Goas don riegádit
  // Kielto käskyn perässä: Røyk ikke her! = Ikke røyk her! (Ale borggut dáppe), Ta det ikke! = Ikke ta det! (ennen kielto katosi; 25.12.)
  if (NBL_SRC !== "eng" && !/\?\s*["»”]?$/.ltx(text)) {
    const mk = String(text).lmx(/^(\s*["«“]?)(\p{L}+)( (?:det|den|dette|denne|disse|meg|deg|oss|ham|henne|dem))? ikk(?:e|je)(?= (\p{L}+)|[.! ]|$)(.*)$/iu);
    const ma = mk ? nblForms(mk[2].toLowerCase()).filter((a) => a.pos === "V") : [];
    if (mk && ma.some((a) => a.cell === "Imp") && !/^(jeg|du|han|hun|vi|dere|de|man|hen|noen|alle)$/i.ltx(mk[4] || "")
        && (/!/.ltx(text) || !ma.some((a) => /^(Prs|Prt)$/.ltx(a.cell))))
      text = `${mk[1]}Ikke ${mk[2].toLowerCase()}${mk[3] || ""}${mk[5]}`;
  }
  const raw = String(text || "").trim(), end = (raw.lmx(/[.!?]+$/) || [""])[0], body = raw.slice(0, raw.length - end.length).trim();
  // spille fotball / kort = speallat, spille gitar = čuojahit; englannin play ilman peliä tai soitinta = stoahkat (25.12.)
  const instr = /(?<!\p{L})(gitar|piano|fele|fiolin|\p{L}*salme|\p{L}*sanger?|vise|band|popgruppe?|orkester|melodi|trekkspill|tromme|fløyte|orgel|munnspill|musikk|sang|låt|plate|konsert|guitar|violin|fiddle|drum|flute|organ|music|song|accordion)/iu.ltx(body);
  NBL_VERB_PREF.spille = instr ? "čuojahit" : "speallat";
  if (NBL_SRC === "eng" && instr) NBL_VERB_PREF.spille = "čuojahit";
  NBL_VERB_PREF.gather = "čohkket";
  NBL_VERB_PREF.mean = /(?<!\p{L})(?:i|you|he|she|we|they|people)(?: (?:really|actually|never|xxnei|not))? mean(?:s|t)?(?!\p{L})/iu.ltx(body) ? "oaivvildit" : undefined;
  NBL_VERB_PREF.think = /(?<!\p{L})(?:xxvb)?(?:think|thinks|thinking|thought) (?:(?:a lot|so much|often|only|always) )?(?:about|of)(?!\p{L})/iu.ltx(body) ? "jurddašit" : undefined;  // think about = jurddašit (oli jáhkán; B170-045)
  NBL_VERB_PREF.play = instr ? "čuojahit" : /(?<!\p{L})(football|soccer|cards|\p{L}*koarttaid|chess|hockey|handball|basketball|tennis|volleyball|golf|bingo|games?)(?!\p{L})/iu.ltx(body) ? "speallat" : undefined;
  NBL_CARDS = /(?<!\p{L})(?:spil|play)\p{L}* (?:\p{L}+ )?(?:kort|cards)(?!\p{L})/iu.ltx(body);
  const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
  // Mamma baker brød, Far tegner et hus: sukulaisnimi alussa on subjekti ja -r-sana verbi (ennen "bađat", "Luoittit"; 25.12.)
  if (NBL_SRC !== "eng") {
    const kin = body.lmx(/^(far|mor|mamma|pappa|bestemor|bestefar) (\p{Ll}+(?:r|te|de|dde))(?= |$)/iu);
    if (kin && kin[2] !== "er" && nblForms(kin[2].toLowerCase()).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)))
      return lauseNbTranslate1({ __proto__: null, far: "Faren", pappa: "Faren", mor: "Moren", mamma: "Moren", bestemor: "Bestemoren", bestefar: "Bestefaren" }[kin[1].toLowerCase()] + body.slice(kin[1].length) + end, choice);
  }
  // La oss gå hjem = Mannot ruoktot (käskymuodon monikon 1. persoona kuten englannin let's; 25.12., ennen "Divttii min mannat")
  if (NBL_SRC !== "eng") {
    const lo = body.lmx(/^la oss (\p{L}+)(.*)$/iu);
    if (lo && lo[1].toLowerCase() !== "ikke") {
      const inf = lo[1].toLowerCase(), prs = { __proto__: null, "gjøre": "gjør", "være": "er", "vite": "vet", "si": "sier" }[inf] || inf + "r", tr = lauseNbTranslate1(`Vi ${prs}${lo[2]}${end || "."}`, choice);
      for (const c of nblCandidates(inf, "V").slice(0, 6)) {
        const pl = loadWord(c.id).paradigm.get("Ind+Prs+Pl1") || [], imp = nblForm(c.id, "Imprt+Pl1"), hit = pl.find((f) => tr.startsWith(`Mii ${f}`) && !/^\p{L}/u.ltx(tr.slice(4 + f.length)));
        if (hit && imp) return cap(imp + tr.slice(4 + hit.length).lrp(/[.!?]+$/, "")) + end;
      }
    }
    // Har du barn? = Leatgo dus mánát (monikko); ved universitetet / skolen = -s; er sen = maŋŋit; sola står opp = geavvá
    const b2 = body.lrp(/^((?!(?:jeg|du|han|hun|vi|dere|de|det|den|hvem|er|var) )(?:\p{L}+ ){1,3})(er|var)( ikke| veldig)? tørste?$/iu, (m0, n, v, x) => `${n}${/^er$/i.ltx(v) ? "har" : "hadde"}${/ikke/.ltx(x || "") ? x : ""} tørst`).lrp(/^(er|var) ((?!(?:jeg|du|han|hun|vi|dere|de|det|den) )(?:\p{L}+ ){1,3})tørste?$/iu, (m0, v, n) => `${/^er$/i.ltx(v) ? "Har" : "Hadde"} ${n}tørst`).lrp(/^(har (?:du|dere|de|han|hun)) barn$/i, "$1 mange barn").lrp(/\bved (?=(?:universitetet|høgskolen|høyskolen|skolen|videregående)\b)/gi, "på ")
      .lrp(/^(sola|solen|sol) står opp\b/i, "sola hever seg").lrp(/^((?:når|hvor ofte) )går ((?:den )?(?:neste |siste |første )?(?:bussen?|toget?|båten?|flyet?|ferjen?|ferja|fergen?|ferga))\b/i, "$1drar $2")
      .lrp(/^((?:neste |siste |første )?(?:bussen?|toget?|båten?|flyet?|ferjen?|ferja|fergen?|ferga)) går (?=(?:klokka|klokken|kl|snart|nå|om|i|tidlig|sent)\b)/i, "$1 drar ")
      .lrp(/\b(ikke .*?)ennå(?!\p{L})/iu, "$1xxvel").lrp(/\b(kommer|kom|komme) på (?=(?:man|tirs|ons|tors|fre|lør|søn)dag(?!e))/i, "$1 ").lrp(/^(er|var) (du|dere|han|hun|de) (sulten|sultne)$/i, (m0, v, p) => ({ __proto__: null, er: { du: "xxlgs2", dere: "xxlgp2", han: "xxlgs3", hun: "xxlgs3", de: "xxlgp3" } }[v.toLowerCase()] || {})[p.toLowerCase()] || m0)
      .lrp(/^kan (du|dere|han|hun|de) svømme\b/i, (m0, p) => ({ __proto__: null, du: "xxmhs2", dere: "xxmhp2", han: "xxmhs3", hun: "xxmhs3", de: "xxmhp3" })[p.toLowerCase()]).lrp(/^laget (?=(?:mitt |ditt |vårt )?(?:spiller|spilte|vant|vinner|tapte|taper|trener|trente|er|var|har|skal)\b)/i, "gruppa ");
    const se = body.lmx(/^((?:unnskyld|beklager),? )?(?:at )?(jeg|vi|du|han|hun|de|dere) (?:er|kommer) (?:for )?(?:sent?|sene|sent ute|forsinket)$/i);
    if (se && !/^(han|hun|de|dere|du|vi|jeg) kommer (?!for )/i.ltx(se[2] + " " + body.split(se[2]).pop().trim())) { const [p, l] = NBL_STATE_SUBJ[se[2].toLowerCase()]; return (se[1] ? `Ándagassii, ${p}` : cap(p)) + ` ${l} maŋŋit${end}`; }
    if (b2 !== body && !/mange barn$/.ltx(b2)) return lauseNbTranslate1(b2 + end, choice);
    if (b2 !== body && /mange barn$/.ltx(b2)) { const r = lauseNbTranslate1(b2 + end, choice); if (/^Leatgo|^Leago/.ltx(r)) return `${r.lrp(/^Leago/, "Leatgo").split(" ").slice(0, 2).join(" ")} mánát${end}`; }
  }
  // for fort / for sakte / for varm = altfor … (menddo), lauseen lopussa; ei "for alltid" tms.
  if (NBL_SRC !== "eng" && /(?<!alt|\p{L})for (fort|raskt|sakte|tidlig|sent|seint|mye|lite|varm|kald|stor|liten|dyr|vanskelig|tung|høy|lav|lang|kort|gammel|ung|varmt|kaldt|stort|lite|dyrt|langt|høyt)$/iu.ltx(body))
    return lauseNbTranslate1(body.lrp(/for (\p{L}+)$/iu, "altfor $1") + end, choice);
  // Nimi: hva heter du = mii du namma lea, jeg heter Ole = mu namma lea Ole
  let m = body.lmx(/^hva heter (du|han|hun|dere|de|vi)$/i);
  if (m) return `Mii ${NBL_SME_PRON[NBL_PRON[m[1].toLowerCase()][0]].Gen} namma lea${end || "?"}`;
  m = body.lmx(/^hva heter (.+)$/i);
  if (m && !/^(du|han|hun|dere|de|vi)$/i.ltx(m[1])) {
    const g = lauseNbTranslate1("om " + m[1], choice).lrp(/[.!?]+$/, "");
    if (/ birra$/.ltx(g)) return `Mii ${g.lrp(/ birra$/, "").lrp(/^./, (c) => c.toLowerCase())} namma lea${end || "?"}`;
  }
  m = body.lmx(/^(jeg|du|han|hun|vi|dere|de) heter (\S+(?: \p{Lu}\S*)*)(?:,? og (.+))$/iu);
  if (m) return `${cap(NBL_SME_PRON[NBL_PRON[m[1].toLowerCase()][0]].Gen)} namma lea ${m[2]} ja ${lauseNbTranslate1(m[3] + end, choice).lrp(/^./, (c) => c.toLowerCase())}`;
  // Gutten heter Ánte = Gándda namma lea Ánte
  m = body.lmx(/^((?:[\p{L}]+ ){0,2}[\p{L}]+) (heter|het) (\p{Lu}\S*?)(?:,? (og|men) (.+))?$/u);
  if (m && !/^(hva|jeg|du|han|hun|vi|dere|de|det|den|som)$/i.ltx(m[1]) && !/\b(som|hva)\b/i.ltx(m[1])) {
    const g = lauseNbTranslate1("om " + m[1].charAt(0).toLowerCase() + m[1].slice(1), choice).lrp(/[.!?]+$/, "");
    if (/ birra$/.ltx(g)) return `${cap(g.lrp(/ birra$/, ""))} namma ${m[2] === "het" ? "lei" : "lea"} ${m[3]}${m[4] ? ` ${m[4] === "og" ? "ja" : "muhto"} ${lauseNbTranslate1(m[5] + end, choice).lrp(/^./, (c) => c.toLowerCase())}` : end}`;
  }
  m = body.lmx(/^(jeg|du|han|hun|vi|dere|de) heter (.+)$/i);
  if (m) return `${cap(NBL_SME_PRON[NBL_PRON[m[1].toLowerCase()][0]].Gen)} namma lea ${m[2]}${end}`;
  m = body.lmx(/^navnet (?:til|på) (.+?) er (\p{Lu}[^,]*)$/iu);
  if (m && /^\p{Lu}/u.ltx(m[2])) return lauseNbTranslate1(`${cap(m[1])} heter ${m[2]}${end}`, choice);
  // Hunden vår heter Runne = Min beatnaga namma lea Runne (25.12.; ennen "báhkat"): omistajan genetiivi om-lauseen kautta
  m = body.lmx(/^((?!(?:jeg|du|han|hun|vi|dere|de|hva|hvem|den|det|dette|denne)\b)\p{L}+(?: \p{L}+){0,2}) (?:heter|het) (\p{Lu}[^,]*)$/iu);
  if (m && /^\p{Lu}/u.ltx(m[2])) {
    const g = lauseNbTranslate1("om " + m[1].lrp(/^./, (c) => c.toLowerCase()), choice).lrp(/[.!?]+$/, "");
    if (/ birra$/.ltx(g) && !/\[/.ltx(g)) return `${cap(g.lrp(/ birra$/, ""))} namma ${/ het /i.ltx(body) ? "lei" : "lea"} ${m[2]}${end}`;
  }
  // Puuttuva at sanomis- ja ajattelemisverbin jälkeen (Jeg trodde det var sant = Mun jáhkken ahte dat lei duohta)
  {
    const V = "tror|trodde|tenker|tenkte|mener|mente|vet|visste|sier|sa|håper|håpet|føler|følte|ser|hører|hørte|regner med|antar|trur|trudde";
    const P = "jeg|du|han|hun|vi|dere|de|det|den|man";
    const F = "er|var|har|hadde|kan|kunne|skal|skulle|vil|ville|må|måtte|blir|ble|får|fikk|kommer|kom|går|gikk";
    const b2 = body.lrp(new RegExp(`(^|\\s)(${V}) (${P}) (${F})(?=\\s|$)`, "i"), "$1$2 at $3 $4").lrp(new RegExp(`(^|\\s)(${V}) (${P}) (${P}) (${F})(?=\\s|$)`, "i"), "$1$2 $3 at $4 $5");
    if (b2 !== body) return lauseNbTranslate1(b2 + end, choice);
  }
  // Epäsuora kysymys om-sanalla: Jeg lurer på om han kommer = Mun imaštalan boahtágo son
  m = body.lmx(/^(.*?(?:lurer på|lurte på|spør|spurte|vet ikke|visste ikke|undrer meg på|lurer))\s+om\s+(jeg|du|han|hun|vi|dere|de|det|man)\s+(\S+)(.*)$/i);
  if (m) {
    const main = lauseNbTranslate1(m[1].lrp(/\s+på$/i, ""), choice).lrp(/[.!?]+$/, "");
    const sub = lauseNbTranslate1(`${m[3]} ${m[2]}${m[4]}?`, choice).lrp(/[.!?]+$/, "");
    return `${main} ${sub.charAt(0).toLowerCase()}${sub.slice(1)}${end}`;
  }
  // englannista: I do not know if he will come / She asked if I was tired (apuverbi eteen kuten kysymyksessä)
  if (NBL_SRC === "eng" && (m = body.lmx(/^(.*?\b(?:know|knows|knew|wonder|wonders|wondered|ask|asks|asked)(?: (?:me|him|her|us|them|xxdeg|you))?) xxom (i|you|he|she|it|we|they) (am|is|are|was|were|has|have|had|can|could|will|would)( .*)$/i))) {
    const main = lauseNbTranslate1(m[1], choice).lrp(/[.!?]+$/, "");
    const sub = lauseNbTranslate1(`${m[3]} ${m[2]}${m[4]}?`, choice).lrp(/[.!?]+$/, "");
    if (main && sub && /^\S*(go|gos)( |$)/i.ltx(sub)) return `${main} ${sub.charAt(0).toLowerCase()}${sub.slice(1)}${end}`;
  }
  // I do not know if he comes = In dieđe boahtágo son (päälauseen verbi ilman apuverbiä)
  if (NBL_SRC === "eng" && (m = body.lmx(/^(.*?(?:\b|xxvb)(?:know|knows|knew|wonder|wonders|wondered|ask|asks|asked)(?: not)?(?: (?:me|him|her|us|them|xxdeg|you))?) xxom ((?:i|you|he|she|it|we|they) .*)$/i))) {
    const main = lauseNbTranslate1(m[1], choice).lrp(/[.!?]+$/, ""), sub = /^(Mun|Don|Son|Dat|Mii|Dii|Sii) (\p{Ll}+)( .*)?$/u.lex(lauseNbTranslate1(`${m[2]}.`, choice).lrp(/[.!?]+$/, ""));
    if (main && sub && !/go$/.ltx(sub[2])) return `${main} ${sub[2]}go ${sub[1].toLowerCase()}${sub[3] || ""}${end}`;
  }
  // X har det bra = X:s manná bures (Jeg har det bra, takk = Mus manná bures, giitu)
  m = body.lmx(/^(jeg|du|han|hun|vi|dere|de) har det (bra|fint|godt)(.*)$/i);
  if (m) { const rest = m[3].lrp(/^,\s*/, ""); return `${cap(NBL_SME_PRON[NBL_PRON[m[1].toLowerCase()][0]].Loc)} manná bures${rest ? ", " + lauseNbTranslate1(rest + end, choice).lrp(/^./, (c) => c.toLowerCase()) : end}`; }
  // være opptatt av = beroštit (Han er opptatt av språket = Son berošta gielas)
  if (/\b(er|var) (svært |veldig |særlig )?opptatt av\b/i.ltx(body)) return lauseNbTranslate1(body.lrp(/\b(er|var) (svært |veldig |særlig )?opptatt av\b/i, (x, v) => v.toLowerCase() === "var" ? "brydde seg om" : "bryr seg om") + end, choice);
  // har som mål å = galgá (Organisasjonen har som mål å styrke … = … galgá nannet …)
  if (/\bhar som (mål|målsetting) å(?=\s|$)/i.ltx(body)) return lauseNbTranslate1(body.lrp(/\bhar som (mål|målsetting) å(?=\s|$)/i, "skal") + end, choice);
  // Alkeislauseet 25.12.: suunnat, matka, kotipaikka, valot
  m = body.lmx(/^(.*?)\s*(ta|sving|snu|gå|kjør) til (venstre|høyre)$/i);
  if (m && !m[1]) return `${/ta|sving|snu/i.ltx(m[2]) ? "Jorgal" : /gå/i.ltx(m[2]) ? "Mana" : "Vuoje"} ${/v/i.ltx(m[3]) ? "gurut" : "olgeš"}beallái${end}`;
  if (/^gå rett (fram|frem|framover)$/i.ltx(body)) return `Mana njuolga ovddosguvlui${end}`;
  m = body.lmx(/^(.+) (er|ligger|var|lå) (?:på|til) (venstre|høyre)(?: side)?$/i);
  if (m) { const g = lauseNbTranslate1(`${m[1]} ${/var|lå/i.ltx(m[2]) ? "var" : "er"} her`, choice).lrp(/[.!?]+$/, ""); if (/ dáppe$/.ltx(g)) return g.lrp(/^Lea dáppe$/, "Dat lea dáppe").lrp(/ dáppe$/, ` ${/^v/i.ltx(m[3]) ? "gurut" : "olgeš"}bealde`) + end; }
  m = body.lmx(/^hvor (?:langt|langt unna|langt borte) er (?:det )?(?:til )?(.*?)(?: unna| borte)?$/i);
  if (m && (/unna|borte/i.ltx(body) || !/ til /.ltx(body)) && /^(det)?$/i.ltx(m[1])) return `Man guhkkin dat lea${end}`;
  m = body.lmx(/^(jeg|du|han|hun|vi|dere|de) (er|var) fra ([A-ZÆØÅÁČĐŊŠŦŽ]\S+)$/i);
  if (m && /^\p{Lu}/u.ltx(m[3])) { const g = lauseNbTranslate1(`${m[1]} ${m[2]} i ${m[3]}${end}`, choice); return g.lrp(/ (\S+)$/, " eret $1"); }
  if (/^(slå|skru) av (lyset|lyset!)$/i.ltx(body) || /^slukk lyset$/i.ltx(body)) return `Jáddat čuovgga${end}`;
  m = body.lmx(/^(jeg|du|han|hun|vi|dere|de) kjører (barna|barnet) til (.+)$/i);
  if (m) return lauseNbTranslate1(`${m[1]} følger ${m[2]} til ${m[3]}${end}`, choice).lrp(/^(\S+) \S+ /, (x, p) => `${p} ${{ __proto__: null, Mun: "doalvvun", Don: "doalvvut", Son: "doalvu", Mii: "doalvut", Dii: "doalvubehtet", Sii: "dolvot" }[p] || "doalvu"} `).lrp(/mánáide|mánáin|mánáiguin/, "mánáid").lrp(/ mánnái | mánáin /, " máná ");
  // verdens beste = máilmmi buoremus (ei verdi "árvu"); bli hjemme = báhcit ruoktot (sanakirjan esimerkki)
  if (/(?<!\p{L})verdens(?!\p{L})/iu.ltx(body)) { const g = lauseNbTranslate1(body.lrp(/(?<!\p{L})verdens(?!\p{L})/iu, "landets") + end, choice); if (/(?<!\p{L})[Rr]iikka(?!\p{L})/u.ltx(g)) return g.lrp(/(?<!\p{L})([Rr])iikka(?!\p{L})/u, (x, c) => (c === "R" ? "Máilmmi" : "máilmmi")); }
  // laite virker (ikke) = toimii; virker + adjektiivi / å = vaikuttaa (váikkuhit)
  if (/(?<!\p{L})virke(r|t)?( ikke| igjen| bra| godt| dårlig)*$/iu.ltx(body)) return lauseNbTranslate1(body.lrp(/(?<!\p{L})virke(r|t)?(?=( ikke| igjen| bra| godt| dårlig)*$)/iu, (x, t) => (t === "t" ? "fungerte" : "fungere" + (t || ""))) + end, choice);
  // betale med kort = kortilla (goarttain), ei kort = lyhyt (25.12.)
  if (/\bbetal\p{L}* (.* )?med kort$/iu.ltx(body)) return lauseNbTranslate1(body.lrp(/kort$/i, "bankkort") + end, choice).lrp(/báŋkogoarttain|báŋkokoarttain/, "goarttain");
  // være glad i = liikot (Jeg er glad i deg = Mun liikon dutnje)
  { const g = body.lmx(/^(jeg|vi|han|hun|de) er (?:så |veldig )?glad i (deg|dere|ham|henne|dem|meg)$/i);  // ihmisestä = rakastaa (kuten saamesta norjaksi)
    if (g) return lauseNbTranslate1(`${g[1]} elsker ${g[2]}${end}`, choice); }
  if (/\b(er|var) (så )?glad i\b/i.ltx(body)) return lauseNbTranslate1(body.lrp(/\b(er|var) (så )?glad i\b/i, (x, v) => v.toLowerCase() === "var" ? "likte" : "liker") + end, choice);
  // Hodet mitt gjør vondt = Jeg har vondt i hodet
  m = body.lmx(/^(\p{L}+) (min|mi|mitt|din|di|ditt|hans|hennes|vår|vårt|deres) (gjør|gjorde) vondt$/iu);
  if (m) return lauseNbTranslate1(`${{ __proto__: null, m: "jeg", d: "du", hans: "han", hennes: "hun", v: "vi", deres: "de" }[m[2].toLowerCase()] || { __proto__: null, m: "jeg", d: "du", v: "vi" }[m[2][0].toLowerCase()]} ${/^gjorde$/i.ltx(m[3]) ? "hadde" : "har"} vondt i ${m[1].toLowerCase()}${end}`, choice);
  // X har vondt i hodet = Mu oaivi bávččasta
  m = body.lmx(/^(jeg|du|han|hun|vi|dere|de) (har|hadde) vondt i (\S+)$/i);
  if (m) { const g = lauseNbTranslate1("om " + m[3], choice).lrp(/[.!?]+$/, "").lrp(/ birra$/, ""); const n = lauseNbTranslate1(m[3], choice).lrp(/[.!?]+$/, ""); if (n) return `${cap(NBL_SME_PRON[NBL_PRON[m[1].toLowerCase()][0]].Gen)} ${n.charAt(0).toLowerCase() + n.slice(1)} ${m[2].toLowerCase() === "hadde" ? "bávččagii" : "bávččasta"}${end}`; }
  if (/^det (gjør|gjorde) vondt$/i.ltx(body)) return (/gjorde/i.ltx(body) ? "Bávččagii" : "Bávččasta") + end;  // oli Dahká bávččas
  // Ryggen gjør vondt = Sealgi bávččasta, Magen til Per gjør vondt / Per har vondt i magen = Pera čoavji bávččasta (oli "dahká bákčasa")
  { const g = body.lmx(/^(?:xxsme(\S+) )?(\p{L}+(?:e[nt]|a)) (gjør|gjorde) vondt$/iu) || (() => { const x = body.lmx(/^(\p{Lu}\p{Ll}+) (har|hadde) vondt i (\p{Ll}+)$/u), o = x && lauseNameId(x[1]) && lauseNameForm(x[1], "Sg+Gen"); return o ? [0, o, x[3], x[2]] : null; })();
    const n = g && nblForms(g[2].toLowerCase()).some((a) => a.pos === "N" && /^Sg.*Def/.ltx(a.cell || "")) ? lauseNbTranslate1(g[2].toLowerCase(), choice).lrp(/[.!?]+$/, "") : "";
    if (n && !/[\s\[]/.ltx(n)) return `${g[1] ? g[1] + " " + n.toLowerCase() : cap(n)} ${/^(gjorde|hadde)$/i.ltx(g[3]) ? "bávččagii" : "bávččasta"}${end}`; }
  // Mielipide: jeg synes (at) X = mu mielas X; det synes jeg = nu orru mu mielas
  m = body.lmx(/^det (synes|syntes) (jeg|du|han|hun|vi|dere|de)$/i);
  if (m) return `Nu orru ${NBL_SME_PRON[NBL_PRON[m[2].toLowerCase()][0]].Gen} mielas${end}`;
  m = body.lmx(/^(jeg|du|han|hun|vi|dere|de) (synes|syntes) (?:at )?(.{3,})$/i);
  if (m && !/^(om|seg|synd)\b/i.ltx(m[3])) {
    const rest = lauseNbTranslate1(m[3] + end, choice);
    return `${cap(NBL_SME_PRON[NBL_PRON[m[1].toLowerCase()][0]].Gen)} mielas ${rest.charAt(0).toLowerCase()}${rest.slice(1)}`;
  }
  // Det + olemassaoloverbi + … + paikan prepositiolauseke: paikka alkuun (Det er varmt i bilen = Biillas lea báhkas)
  m = body.lmx(/^(det) (er|var|står|sto|stod|ligger|lå|henger|hang|sitter|satt|finnes|fins|fantes|vokser|bor|bodde|blir|ble) (?!ikke\b|det\b|den\b|de\b|min\b|mitt\b|mine\b|din\b|ditt\b|hans\b|hennes\b|vår\b|som\b|at\b)([^,]+?) ((?:i|på|under|over|ved|bak|foran|hos|blant|inne i|ute på) [^,]+)$/i);
  if (m && !/\b(som|at|når|hvis|fordi|og)\b/i.ltx(m[3] + " " + m[4]) && m[3].split(" ").length <= 4 && !/\d|\b(prosent|kroner|ti|to|tre|fire|fem|hundre|tusen)\b/i.ltx(m[4])) {
    return lauseNbTranslate1(m[2].toLowerCase() === "er" || m[2].toLowerCase() === "var" ? `${m[4]} ${m[2]} det ${m[3]}${end}` : `${m[4]} ${m[2]} ${m[3]}${end}`, choice);
  }
  // Korostuslause: Det er de som tar … = Sii váldet … (som subjektina)
  m = body.lmx(/^det (er|var) ((?:jeg|du|han|hun|vi|dere|de|[\p{L}-]+(?: [\p{L}-]+)?)) som (\S+)(.*)$/iu);
  if (m && !/^(ikke|en|et|ei|mange|lite|mye|viktig|klart|sant|derfor|nettopp)$/i.ltx(m[2].split(" ")[0])) {
    const v = m[3].toLowerCase(), vf = NBL_MODAL[v] || /^(er|var|har|hadde|blir|ble)$/.ltx(v) || nblForms(v).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell));
    if (vf) { const subj = { __proto__: null, jeg: "jeg", du: "du", han: "han", hun: "hun", vi: "vi", dere: "dere", de: "de" }[m[2].toLowerCase()] || m[2]; return lauseNbTranslate1(`${subj} ${m[3]}${m[4]}${end}`, choice); }
  }
  // Kysymyssana + lopun prepositio (Hvem snakket du med? = Geainna don humat?)
  m = body.lmx(/^(hvem|hva) (.+) (med|om|til|fra|for|i|på)$/i);
  if (m) {
    const Q = { __proto__: null, hvem: { med: "geainna", om: "gean birra", til: "geasa", fra: "geas", for: "geasa", i: "geas", på: "gean" }, hva: { med: "mainna", om: "man birra", til: "masa", fra: "mas", for: "masa", i: "mas", på: "maid" } }[m[1].toLowerCase()][m[3].toLowerCase()];
    const r = lauseNbTranslate1(`${m[1]} ${m[2]}${end || "?"}`, choice);
    if (Q) return r.lrp(/^\S+/, Q.charAt(0).toUpperCase() + Q.slice(1));
  }
  // Vakiintuneet tervehdykset ja fraasit (koko lause) ennen sanakirjan esimerkkejä: esimerkeissä on murreasuja
  // (Hvordan går det? = Govt manná?; yötyö 09.12.)
  { const lp = NBL_SRC !== "eng" && typeof listPhraseSme === "function" && listPhraseSme(body, "nob"); if (lp) { lauseNbLast = []; return cap(lp) + end; } }  // sanastojen ilmaukset ensin
  const ph = NBL_PHRASE[body.toLowerCase()];
  if (ph) { lauseNbLast = []; return cap(ph) + end; }
  // Sanakirjan esimerkkilause sellaisenaan (ihmisen käännös): Oksen brøler. = Vuoksá muollá.
  if (NBL_USE_EXAMPLES && NBL_SRC !== "eng" && body.split(/\s+/).length >= 2) {
    const cap1 = body.charAt(0).toUpperCase() + body.slice(1), low1 = body.charAt(0).toLowerCase() + body.slice(1);
    const vs = [...new Set([cap1, low1].flatMap((b) => [b, b + ".", b + "?", b + "!", b + end]))];
    let ex = null; try { ex = all(`SELECT sme FROM examples WHERE lang = 'nob' AND translation IN (${vs.map(() => "?").join(",")}) ORDER BY rowid LIMIT 1`, vs)[0]?.sme; } catch (e) { /* vanha aineisto */ }
    if (ex) { lauseNbLast = []; const e2 = ex.trim(); return /[.!?]$/.ltx(e2) ? e2.charAt(0).toUpperCase() + e2.slice(1) : cap(e2) + end; }
  }
  // Velkommen til X = Bures boahtin X:ii
  m = body.lmx(/^velkommen til (.+)$/i);
  if (m) { let r = lauseNbTranslate1("til " + m[1], choice).lrp(/[.!?]+$/, ""); if (!/^[A-ZÆØÅ]/.ltx(m[1])) r = r.charAt(0).toLowerCase() + r.slice(1); return `Bures boahtin ${r}${end}`; }
  // Kellonaika: Klokka er halv tre = Diibmu lea beal golbma (kello.json)
  m = body.lmx(/^(?:klokka|klokken|kl\.?) er (.+)$/i);
  if (m && NBL_KELLO && NBL_KELLO[m[1].toLowerCase()]) return `Diibmu lea ${NBL_KELLO[m[1].toLowerCase()]}${end}`;
  // Koko lause sanakirjan ilmauksena (god morgen = buorre iđit, takk for maten)
  if (body.split(/\s+/).length >= 2) {
    const c = nblCandidates(body.toLowerCase(), null).find((r) => r.at === 0);
    if (c && !/^-/.ltx(c.sme_lemma)) { lauseNbLast = [{ w: body.toLowerCase(), raw: body, chosen: c, cands: nblCandidates(body.toLowerCase(), null) }]; return cap(c.sme_lemma) + end; }
  }
  return lauseNbJoin(text);
}
// Valikossa on aina myös lauseeseen valittu sana, jotta siihen pääsee takaisin (stanset = bissánit; B170-026)
// Alkuperäinen sana pysyy valikossa myös toisen valinnan jälkeen (ber om hjelp = bivdalit; se ei ole ber-sanan omissa vastineissa)
let nblNat = { key: "", m: {} };
function nblMenu(t) {
  // Vain valitun sanan sanaluokka (B170-070): drank ei ole juhkamuš eikä milk bahčit
  const c0 = t.cands || [], ps = (x) => String(x?.pos || "").toUpperCase(), only = /^(V|N)$/.ltx(ps(t.chosen)) ? c0.filter((x) => ps(x) === ps(t.chosen)) : c0, c = only.length ? only : c0;
  if (!c.length || !t.chosen) return c;
  const nat = NBL_CHOICE[t.w] ? t.nat || nblNat.m[t.w] : null, add = [nat, t.chosen].filter((x, i, a) => x && x.id && !c.some((y) => y.id === x.id) && a.findIndex((y) => y?.id === x.id) === i);
  return add.length ? [...add, ...c] : c;
}
let lauseNbLast = [];  // viimeisimmän käännöksen sanat siruiksi: [{ w, raw, chosen, cands }]
// Relatiivilause, jossa som omistaa jotain (som har en hund, som ikke hadde penger; ei har spist, har lyst)
function nblRelHave(bw) {
  const k = bw.findIndex((x) => x.kind !== "neg" && !/^(ikke|alltid|aldri|også|bare|allerede|fortsatt|ofte)$/.ltx(x.w || "")), h = bw[k];
  if (!h || h.kind !== "have" || !bw[k + 1]) return false;
  const rest = bw.slice(k + 1).filter((x) => !x.article), a = rest[0];
  if (!rest.some((x) => (x.an || []).some((q) => q.pos === "N") || /^§?\+?(home|hjem)$/.ltx(x.w || ""))) return false;
  return !rest.some((x, n) => (x.an || []).some((q) => q.pos === "V" && /PrfPrc/.ltx(q.cell || "")) && (n === 0 || !(x.an || []).some((q) => q.pos === "N" || q.pos === "A"))) && !/^(rett|lyst|vondt|det|vært|bodd|fått)$/.ltx(a.w || "");
}
function lauseNbJoin(text) {
  const toks = lauseNbParse(text), segs = [[]];
  // Kom hit, men ikke løp / Come here, but do not run = muhto ale viega: kielto käskyn jatkona
  { const isImp = (x) => (x?.an || []).some((a) => a.pos === "V" && a.cell === "Imp"), t0 = toks[0]?.kind === "neg" ? toks[1] : toks[0];
    if (!/\?\s*$/.ltx(text) && (isImp(t0) && !(t0.an || []).some((a) => /^(Prs|Prt)$/.ltx(a.cell)) || t0?.cmd0)) toks.forEach((t, i) => { if (i > 1 && t.kind === "neg" && /^(og|men|så)$/.ltx(toks[i - 1].w || "") && isImp(toks[i + 1])) t.negCmd = true; }); }
  toks.forEach((t, i) => {
    const prev = segs[segs.length - 1];
    const startsClause = !t.punct && !(t.w === "og" && !lauseNameId(toks[0]?.raw) && toks.indexOf(t) === 2 && /\?/.ltx(toks.map((x) => x.punct || "").join("")) && lauseNameId(prev[prev.length - 1]?.raw) && lauseNameId(toks[toks.indexOf(t) + 1]?.raw)) && (NBL_CLAUSE[t.w] !== undefined || (t.w === "om" && t.fixed === "jus") || t.relGos) && (prev.some((x) => !x.punct) || (segs.length > 1 && t.w === "som" && segs.slice(0, -1).some((sg) => sg.some((x) => !x.punct))))
      && (t.w !== "og" || (() => { const nx = toks.slice(i + 1).find((x) => !x.punct); return nx && (((/!\s*$/.ltx(text) || (toks[0].an || []).some((a) => a.cell === "Imp")) && (nx.an || []).some((a) => a.pos === "V" && a.cell === "Imp") && !(nx.an || []).some((a) => a.pos === "N")) || nx.kind === "pron" || nx.kind === "be" || nx.kind === "have" || nx.kind === "modal" || ((nx.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)) && (!(nx.an || []).some((a) => a.pos === "N") || (() => { const k2 = toks.indexOf(nx), n2 = toks[k2 + 1]; return !!n2 && !n2.punct && !n2.prep && ((n2.an || []).some((a) => a.pos === "N") || (!(n2.an || []).length && n2.w.length >= 7)); })()))); })());
    if ((t.punct && /^[,:;]$/.ltx(t.punct.trim())) || startsClause) { segs.push(t.punct ? [t] : [{ ...t, fixed: t.fixedWord && t.fixed ? t.fixed : NBL_CLAUSE[t.w], clauseWord: true }]); return; }
    prev.push(t);
  });
  // Relatiivilauseen jälkeen jatkuva päälause (Boka som jeg leste, var god): toinen finiittiverbi aloittaa uuden osan,
  // jonka subjekti on relatiivilauseen pääsana
  for (let k = 0; k < segs.length; k++) {
    const sg = segs[k];
    const isFin = (x) => { const n = sg.indexOf(x), p = sg[n - 1]; if (p?.w === "å") return false;
      if (NBL_SRC === "eng" && n > 1) {  // apuverbin jälkeen (to be promoted, is supposed, can swim) ja yksikön perään perusmuoto (made Tom do) ei ole uusi päälause
        const q = sg.slice(0, n).reverse().find((y) => y.kind !== "neg" && !/^(ikke|aldri|alltid|også|bare)$/.ltx(y.w || ""));
        if (q && (/^(be|have)$/.ltx(q.kind || "") || (q.an || []).some((a) => a.base === "bli")) && (x.an || []).some((a) => a.cell === "PrfPrc") && (x.an || []).some((a) => a.cell === "Prt")) { x.an = x.an.filter((a) => a.cell === "PrfPrc"); return false; }
        if (q && /^(be|have|modal)$/.ltx(q.kind || "") && !/^(be|have|modal)$/.ltx(x.kind || "")) return false;
        const a0 = (segs[k - 1] || []).slice().reverse().find((y) => !y.punct);
        if (!x.kind && p?.kind !== "neg" && sg[n + 1]?.kind !== "neg" && !(sg[n - 2]?.kind === "neg") && (x.an || []).some((a) => a.cell === "Inf") && sg.slice(1, n).some((y) => /^(be|have|modal)$/.ltx(y.kind || "") || (y.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell))) && a0 && !/^(alle|mange|de|folk|dem|vi|dere|oss|du|jeg)$/.ltx(a0.w || "") && !nblPlural(a0)) return false;
      }
      return !x.punct && (x.kind === "be" || x.kind === "have" || x.kind === "modal" || ((x.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)) && (!(x.an || []).some((a) => a.pos === "N") || (p && p.kind === "pron" && p.pcase === "Nom") || n === 1))); };
    if (!(sg[0] && sg[0].clauseWord && (sg[0].w === "som" || sg[0].relGos))) continue;
    const fins = sg.map((x, n) => (n > 0 && isFin(x) ? n : -1)).filter((n) => n >= 0);
    if (fins.length < 2) continue;
    // modaali + infinitiivi on yksi verbi: toinen finiitti on vasta seuraava finiitti modaalin jälkeen
    const cut = fins[1];
    const ant = (segs[k - 1] || []).slice().reverse().find((x) => (x.an || []).some((a) => a.pos === "N"));
    const cont = sg.splice(cut);
    const antW = (segs[k - 1] || []).slice().reverse().find((x) => !x.punct)?.w || "";
    cont.__antPerson = ant && (ant.forcePl || nblPlural(ant)) || /^(de|alle|dem|mange|noen|folk|flere|fleste)$/.ltx(antW) ? "Pl3" : "Sg3";  // De som har hund bor her = orrot
    segs.splice(k + 1, 0, [{ w: "", raw: "", fixed: "", clauseWord: true, cont: true }, ...cont]);
    segs[k + 1].__antPerson = cont.__antPerson;
  }
  segs.forEach((sg, k) => { if (sg[0]?.clauseWord && sg[0].w === "som") { const p = (segs[k - 1] || []).slice().reverse().find((x) => !x.punct); if (p?.w === "den" || p?.w === "det") p.beforeSom = true; } });
  let lastPerson = null, relPerson = null;
  const res = segs.map((sg, k) => {
    const lead = sg[0] && (sg[0].punct || sg[0].clauseWord) ? [sg[0]] : [];
    const body = sg.slice(lead.length);
    // jobber som lærer = bargá oahpaheaddjin (lærer substantiivina)
    if (lead[0] && lead[0].clauseWord && lead[0].w === "som") {
      const prevSeg = segs.slice(0, k).reverse().find((sg2) => sg2.some((x) => !x.punct)) || [], last = prevSeg.slice().reverse().find((x) => !x.punct);
      const b0 = body.find((x) => !x.punct && !x.article);
      if (last && /^(jobber|jobbet|jobbe|jobba|arbeider|arbeidet|arbeide|fungerer|fungerte|tilsatt|ansatt|ansettes)$/.ltx(last.w) && b0 && (b0.an || []).some((a) => a.pos === "N")) b0.an = b0.an.filter((a) => a.pos === "N");
    }
    // adjektiivi + som + substantiivi = vertaus (hvit som snø = vielgat dego muohta, glinser som et speil = dego speajal)
    if (lead[0] && lead[0].clauseWord && lead[0].w === "som" && body.length <= 4 && !body.some((x) => x.kind === "be" || x.kind === "have" || x.kind === "modal" || (x.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)) && !(x.an || []).some((a) => a.pos === "N"))) {
      const prevSeg = segs.slice(0, k).reverse().find((sg2) => sg2.some((x) => !x.punct)) || [], last = prevSeg.slice().reverse().find((x) => !x.punct);
      if (last && !last.punct && (last.an || []).some((a) => a.pos === "A") && !(last.an || []).some((a) => a.pos === "V" || a.pos === "N") && body.some((x) => (x.an || []).some((a) => a.pos === "N"))) {
        for (const x of body) { if (x.article) x.skip = true; if ((x.an || []).some((a) => a.pos === "N")) x.an = x.an.filter((a) => a.pos === "N"); }
        lead[0].fixed = "dego"; lead[0].fixedWord = true; lead[0].clauseWord = false; lead[0].kind = null;
        body.unshift(lead[0]); lead.length = 0;
      }
    }
    // som + substantiivilauseke ilman verbiä = essiivi (anser det som et problem = atnet dan váttisvuohtan)
    if (lead[0] && lead[0].clauseWord && lead[0].w === "som" && !body.some((x) => x.kind === "be" || x.kind === "have" || x.kind === "modal" || (x.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)))
        && body.some((x) => (x.an || []).some((a) => a.pos === "N"))) {
      for (const x of body) if ((x.an || []).some((a) => a.pos === "N")) x.prepCase = "Ess";
      lead.length = 0;
    }
    if (lead[0] && lead[0].clauseWord && lead[0].w === "som") {
      const prevSeg = segs.slice(0, k).reverse().find((sg) => sg.some((x) => !x.punct)) || [], last = prevSeg.slice().reverse().find((x) => !x.punct);
      const ant = prevSeg.slice().reverse().find((x) => x.chosen && x.chosen.pos === "N");
      const humWord = last && /^(noen|ingen|alle|mange|de|den|han|hun|folk|dem|jeg|du|vi|dere|meg|deg|oss)$/.ltx(last.w);
      const adj0 = last && !ant && nblRelHave(body.filter((x) => !x.punct)) && (last.an || []).some((a) => a.pos === "A") && prevSeg.some((x) => x.kind === "pron" && x.pcase === "Nom" && !/^(det|den)$/.ltx(x.w || ""));  // Du er heldig som har jobb
      const hum = humWord || adj0 || (ant && (NBL_HUMAN.test(ant.chosen.sme_lemma)));
      const pl = humWord ? /^(alle|mange|de|folk|dem|vi|dere|oss)$/.ltx(last.w) : ant && (ant.an || []).some((a) => /^Pl/.ltx(a.cell));
      // Relatiivipronominin sija: oma subjekti relatiivilauseessa = objekti (maid/gean); lopussa prepositio = sen sija (mainna)
      const bw = body.filter((x) => !x.punct), lastW = bw[bw.length - 1];
      const ownSubj = bw.length > 1 && bw[0] && (bw[0].kind === "pron" && bw[0].pcase === "Nom" || ((bw[0].an || []).some((a) => a.pos === "N") && !(bw[0].an || []).some((a) => a.pos === "V")));
      let rel = hum ? (pl ? "geat" : "gii") : (pl ? "mat" : "mii");
      if (lastW && lastW.prep && ["med", "i", "på", "om", "til"].includes(lastW.w) && bw.length > 1) {
        lastW.skip = true; lastW.prep = null;
        rel = { __proto__: null, med: hum ? (pl ? "geaiguin" : "geainna") : (pl ? "maiguin" : "mainna"), i: pl ? "main" : "mas", på: pl ? "main" : "mas", om: hum ? "gean birra" : "man birra", til: hum ? (pl ? "geaidda" : "geasa") : "masa" }[lastW.w] || rel;
      } else if (ownSubj) rel = hum ? (pl ? "geaid" : "gean") : "maid";
      else if (nblRelHave(bw) && (body.relHave = true)) rel = hum ? (pl ? "geain" : "geas") : (pl ? "main" : "mas");  // jenta som har en hund = nieida geas lea beana (ei gii lea = joka on koira)
      else sg.__antPerson = ({ __proto__: null, jeg: "Sg1", meg: "Sg1", du: "Sg2", deg: "Sg2", vi: "Pl1", oss: "Pl1", dere: "Pl2" })[last?.w] || (pl ? "Pl3" : "Sg3");  // som subjektina: verbi pääsanan mukaan (Barna som leker = Mánát geat stohket)
      lead[0] = { ...lead[0], fixed: rel };
      relPerson = pl ? "Pl3" : "Sg3";
    }
    // Jeg vet hvem du så / hvem du snakker om = gean don oidnet / gean birra don hálat: hvem ei ole oman subjektin lauseessa subjekti
    if (k > 0 && lead[0]?.clauseWord && lead[0].w === "hvem" && lead[0].fixed === "gii") {
      const bw = body.filter((x) => !x.punct), a = bw[0], L = bw[bw.length - 1], hasV = (x) => x.kind !== "be" && x.kind !== "modal" && x.kind !== "have" && !/^(heter|kalles)$/.ltx(x.w || "") && (x.an || []).some((q) => q.pos === "V");
      if (a && (a.kind === "pron" && a.pcase === "Nom" || lauseNameId(a.raw) || a.kind === "dem" || a.kind === "poss" || /^d[aá]t$/.ltx(a.fixed || "") || (a.an || []).some((q) => q.pos === "N") && !(a.an || []).some((q) => q.pos === "V")) && L.kind !== "be" && bw.slice(1).some(hasV)) {
        const p = L !== a && L.prep && { __proto__: null, med: "geainna", om: "gean birra", til: "geasa" }[L.w];
        if (p) { L.skip = true; L.prep = null; }
        lead[0] = { ...lead[0], fixed: p || "gean", whoObj: !p };
      }
    }
    if (lead[0]?.clauseWord && lead[0].fixed === "geas" && body.find((x) => !x.punct)?.kind === "have") body.relHave = true;  // Vet du hvem som har nøkkelen? = geas lea (ei leago)
    let leadTxt = lead.map((x) => x.punct ? x.punct.trim() : x.fixed).join(" ");
    // Pilkun jälkeinen päälause relatiivilauseen jälkeen (Alle som vil, kan komme = … sáhttet boahtit): pääsanan persoona
    const afterRel = lead[0]?.punct && relPerson && k > 0 && segs[k - 1][0]?.clauseWord && segs[k - 1][0]?.w === "som" && body[0] && (body[0].kind === "modal" || body[0].kind === "be" || (body[0].an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.ltx(a.cell)));
    const out = body.some((x) => !x.punct) ? lauseNbSentence(body, lead[0]?.w === "og" ? lastPerson : (lead[0]?.cont || lead[0]?.w === "som") ? sg.__antPerson : afterRel ? relPerson : null) : body.map((x) => x.punct || "").join("");
    if (lead[0]?.whoObj && body.some((x) => /^(jáhkkit|navdit|doaivut|gáddit|šaddat|dadjat|lohkat)$/.ltx(x.chosen?.sme_lemma || ""))) leadTxt = leadTxt.lrp(/gean$/, "gii");  // who he says he is
    else if (lead[0]?.whoObj) {  // hvem hun liker = geasa son liiko: verbin rektio
      const v = body.filter((x) => x.chosen?.pos === "V").pop()?.chosen.sme_lemma, g = v && ((typeof NOB_GOV !== "undefined" && NOB_GOV[v]) || NBL_GOV_EXTRA[v]);
      const q = g && { __proto__: null, Ill: "geasa", Loc: "geas", Com: "geainna", "Gen birra": "gean birra" }[g[0]]; if (q) leadTxt = leadTxt.lrp(/gean$/, q);
    }
    const subj = body.find((x) => x.kind === "pron" && x.pcase === "Nom"); if (subj) lastPerson = subj.person; else if (body.__person) lastPerson = body.__person;
    const keepCap = body.find((x) => !x.punct), o = k && !(keepCap && /^\p{Lu}\p{L}/u.ltx(keepCap.raw || "") && out.startsWith(keepCap.raw.slice(0, 3))) ? out.charAt(0).toLowerCase() + out.slice(1) : out;
    return (leadTxt && !/^[,.;:!?]$/.ltx(leadTxt) ? leadTxt + " " : leadTxt ? leadTxt + " " : "") + o;
  }).join(" ").lrp(/\s+([,.;:!?])/g, "$1").lrp(/\s+/g, " ").trim().lrp(/(?<!\p{L})(mii) mii(?!\p{L})/giu, (m, a) => (NBL_SRC !== "eng" && /(?<!\p{L})hva som(?!\p{L})/iu.ltx(text) ? a : m)).lrp(/^./, (c) => c.toUpperCase());
  { const key = `${NBL_SRC}|${toks.map((t) => t.raw || t.punct || "").join(" ")}`; if (key !== nblNat.key) nblNat = { key, m: {} };
    for (const t of toks) if (!t.punct && t.chosen && !NBL_CHOICE[t.w] && !nblNat.m[t.w]) nblNat.m[t.w] = t.chosen; }
  lauseNbLast = toks.filter((t) => !t.punct && t.chosen).map((t) => ({ w: t.w, raw: t.raw, chosen: t.chosen, mod: t.chosenMod || "", cands: nblMenu(t), prep: t.prepFrom || "" }));
  return res;
}
// Testiapu (harness_oracle.js): norjan sanan ehdokkaista saamen sanan id
function nblCandidatesAny(w, sme) { for (const a of nblForms(w).concat([{ base: w, pos: null }])) { const c = nblCandidates(a.base, a.pos).find((r) => r.sme_lemma === sme); if (c) return c.id; } return null; }
// Sanataulukot ilman prototyyppiä: haku "constructor" ja "__proto__" ei saa osua Objectin omiin kenttiin (testaus 26.12.)
for (const t of [NBL_PRON, NBL_SME_PRON, NBL_POSS, NBL_NEG, NBL_LEAT, NBL_FIXED, NBL_TIME, NBL_VERB_PREF, NBL_STATE_SUBJ, NBL_PHRASE, NBL_PREP_MW, NBL_NN, NBL_ALIAS, NBL_MODAL, NBL_NUM, NBL_PREP, NBL_FORM_BASE, NBL_FORM_NOUN, NBL_COND_LEAT, NBL_LEARNED, NBL_GOV_EXTRA, NBL_BLI_COMP, NBL_TRANS, NBL_PHRASAL_PREF, NBL_INTRANS, NBL_CLAUSE]) Object.setPrototypeOf(t, null);
