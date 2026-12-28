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
const NBL_VERB_PREF = { __proto__: null, trenge: "dárbbašit", ringe: "riŋget", sitte: "čohkkát", gjelde: "guoskat", si: "dadjat", regne: "arvit", snø: "muohttit", blåse: "bossut", røyke: "borgguhit", bake: "láibut", snakke: "hállat", steke: "bassit", våkne: "morihit", fungere: "doaibmat" };
let NBL_CARDS = false;  // spille kort / play cards: kort = koarttat, ei "lyhyt"
const NBL_PARTICLES = new Set(["seg", "opp", "ut", "inn", "ned", "på", "av", "igjen", "fram", "tilbake", "bort", "med", "til", "om", "etter", "over"]);
// Ihmistä tarkoittavat saamen sanat (relatiivipronomini gii/geat eikä mii/mat)
const NBL_HUMAN = /^(olmmoš|olmmái|dievdu|nisu|nisson|nieida|bárdni|mánná|eadni|áhčči|áhkku|ádjá|ustit|oahppi|vánhen|váhnen|vieljaš|oabbá|viellja|oarbbis|guossi|bárbmu|reivttar|doavttir|bargi|eaiggát)$|eaddji$|olmmoš$|olbmo$|lačča$|laš$/;
// Esineet, joiden päällä ollaan (på bordet = beavddi alde): pinnat ja huonekalut; paikat (på fjellet, på hytta) jäävät lokatiiviin
const NBL_ON_TOP = /^(beavdi|stuollu|seaŋga|láhtti|dáhkki|beallji|oaivi|gieđa|giehta|soffá|hilla|bávti|geađgi|muorra|fanas|reahka|skáhppu|uksa|láse|ráidu|gierdu|lávdi|jiekŋa|muohta)$/;
// Esimerkkilauseiden haku päälle sovelluksessa; vertailuajoissa pois (harness asettaa false), jotta vertailu suomeen on reilu
let NBL_USE_EXAMPLES = true;
// er sulten/sliten = lean nealgon/váiban (pronominin mukaan; yötyö 10.12.)
const NBL_STATE_SUBJ = { __proto__: null, jeg: ["mun", "lean", "ledjen"], du: ["don", "leat", "ledjet"], han: ["son", "lea", "lei"], hun: ["son", "lea", "lei"], vi: ["mii", "leat", "leimmet"], dere: ["dii", "lehpet", "leiddet"], de: ["sii", "leat", "ledje"] };
const NBL_PHRASE = { __proto__: null, "andre juledag": "nubbi juovlabeaivi", "2. juledag": "nubbi juovlabeaivi", "å nei": "vuoi ii", "ingen problem": "ii leat váttisvuohta", "ingen fare": "ii leat váttisvuohta", "vi ses i ettermiddag": "mii oaidnalit maŋŋelgaskabeaivvi", "vi ses i kveld": "mii oaidnalit odne eahkes", "stengt": "giddejuvvon", "parkering forbudt": "parkeren buorggos", "takk for hjelpen": "giitu veahkis", "takk for hjelpa": "giitu veahkis", "mange takk for hjelpen": "ollu giitu veahkis", "hvor mye er klokka": "ollugo diibmu lea", "hvor mye er klokken": "ollugo diibmu lea", "nei": "ii", "hvor mye koster det": "man ollu dat máksá", "hvor mye koster dette": "man ollu dát máksá", "hvor mye kostet det": "man ollu dat mávssii", "hvor mye kostet dette": "man ollu dát mávssii", "jeg heter": "mu namma lea", "du heter": "du namma lea", "han heter": "su namma lea", "hun heter": "su namma lea", "hvem er du": "gii don leat", "sett deg": "čohkká", "sett deg her": "čohkká dása", "sett deg ned": "čohkká", "sett dere": "čohkkájehket", "sett dere her": "čohkkájehket dása", "jeg har gått meg vill": "mun lean láhppon", "vi har gått oss vill": "mii leat láhppon", "det tordner": "baján čeargu", "det tordnet": "baján čearggui", "det lyner": "álddagastá", "det lynte": "álddagasttii", "det er greit": "dat lea buorre", "ikke noe problem": "ii leat váttisvuohta", "ikke jeg heller": "iige mun", "ikke jeg også": "iige mun", "hvorfor ikke": "manne ii", "det gleder meg": "dat illudahttá mu", "så synd": "mii vahát", "det var synd": "dat lei vahát", "vær så snill": "leage nu buorre", "la oss gå": "mannot", "la oss dra": "vuolgut", "aldri igjen": "ii goassige šat", "ikke vær redd": "ale bala", "vær ikke redd": "ale bala", "vi ses snart": "oaidnaleapmái fargga", "sett deg": "čohkkedala", "sett deg ned": "čohkkedala", "kom hit": "boađe deike", "kom inn": "boađe sisa", "hva er klokka": "ollugo diibmu lea", "hva er klokken": "ollugo diibmu lea", "tusen takk": "ollu giitu", "mange takk": "ollu giitu", "vi ses": "oaidnaleapmái", "vi ses i morgen": "oaidnaleapmái ihttin", "vi snakkes": "hállat fas", "hva koster det": "man ollu dat máksá", "hva koster den": "man ollu dat máksá", "jeg forstår ikke": "in ipmir", "jeg vet ikke": "in dieđe", "unnskyld meg": "ándagassii", "ha en fin dag": "buorre beaivvi", "god helg": "buorre vahkkoloahpa", "god tur": "buorre mátki", "lykke til": "lihkku", "hjertelig takk": "váimmolaš giitu", "god dag": "buorre beaivi", "god kveld": "buorre eahket", "god morgen": "buorre iđit", "god natt": "buorre idja", "på gjensyn": "oaidnaleapmái", "ingenting å takke for": "ii leat giitámuš", "ingen årsak": "ii leat giitámuš", "takk for maten": "giitu biepmus", "god jul": "buorre juovllat", "godt nytt år": "buorre ođđa jahki", "gratulerer med dagen": "lihkku beivviin", "velkommen": "bures boahtin", "hvordan går det": "mo manná", "hvordan har du det": "mo dus manná", "unnskyld": "ándagassii", "takk skal du ha": "giitu" };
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
  try { fetch("data/kello.json").then((r) => r.json()).then((j) => { const m = { __proto__: null }; for (const r of j.rows || []) if (r.nb && r.sme) m[r.nb.replace(/^Klokka er /i, "").replace(/[.]$/, "").toLowerCase()] = r.sme; NBL_KELLO = m; lauseCache.clear?.(); if (then) then(); }).catch(() => {}); } catch (e) { /* ei verkkoa */ }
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
  if (/^xxv[ofgn]/.test(w)) { const f = w.slice(4); return ({ __proto__: null, ta: ["Inf", "Imp"], kle: ["Inf", "Imp"], tar: ["Prs"], kler: ["Prs"], tok: ["Prt"], kledde: ["Prt"], tatt: ["PrfPrc"], kledd: ["PrfPrc"] }[f] || []).map((cell) => ({ base: w.slice(0, 4), cell, pos: "V" })); }
  if (NBL_SRC !== "eng" && NBL_FORM_NOUN[w]) return [{ base: NBL_FORM_NOUN[w], cell: "Pl+Def", pos: "N" }];
  const a = NBL_SRC === "eng" ? (typeof enlForms === "function" ? enlForms(w) : []) : translationFormsOf(w, "nob"), b = NBL_SRC !== "eng" && NBL_FORM_BASE[w];
  if (NBL_SRC !== "eng" && /^(bake|baker|bakte|bakt)$/.test(w)) return [{ base: "bake", cell: { __proto__: null, bake: "Inf", baker: "Prs", bakte: "Prt", bakt: "PrfPrc" }[w], pos: "V" }];  // ei bak (takapuoli) monikossa
  return b && a.some((x) => x.pos === "V" && x.base === b) ? a.filter((x) => x.pos !== "V" || x.base === b) : a;
}
function nblCandidates(base, pos) {
  const rows = nblCandidates0(base, pos), want = pos === "V" && /^(nb:)?(spille|play)$/.test(base) && NBL_VERB_PREF[base.replace("nb:", "")], id = want && nblCandidatesSme(want);
  if (pos !== "V" && /^(familie|family)$/.test(base)) return rows.slice().sort((a, b) => (b.sme_lemma === "bearaš") - (a.sme_lemma === "bearaš"));  // familie = bearaš, ei joavku
  // pose = seahkka (plastpose = plástaseahkka, sovepose = oađđenseahkka), ei busse, joka on teksteissä lähes aina bussi (käyttäjä 25.12.)
  if (base === "pose" && pos !== "V") { const s = nblCandidatesSme("seahkka", "N"); return s ? [{ ...(rows.find((x) => x.id === s) || {}), id: s, sme_lemma: "seahkka", pos: "N" }, ...rows.filter((x) => x.id !== s)] : rows; }
  if (pos === "V" && /^(nb:)?bite$/.test(base)) { const g = rows.find((x) => x.sme_lemma === "gáskit"); return g ? [g, ...rows.filter((x) => x !== g)] : rows; }  // Hunden bet Máhtte = Beana gáskkii Máhte (oli borai = söi; B170-030)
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
    const lower = rows.some((r) => !/^\p{Lu}/u.test(r.sme_lemma));
    // Yksittäinen kirjain ei ole paikannimi (s = Bártnatvuonvággi: lyhenne paikannimiaineistossa; yötesti 09.12.)
    if (String(base).length <= 1) rows = rows.filter((r) => !/^\p{Lu}/u.test(r.sme_lemma));
    return rows.filter((r) => !r.sme_lemma.includes(" ") && (!lower || !/^\p{Lu}/u.test(r.sme_lemma)) && !/^-|-$/.test(r.sme_lemma))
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
  if (!v || v.punct || v.kind || !(v.an || []).some((a) => a.pos === "V" && /^(Prs|Prt|Inf)$/.test(a.cell))) return false;
  if (pron) return true;
  return (neg || words[n].w === "disse") && k > 0;
}
function nblIsCond(text) { return /(?<!\p{L})(hvis|dersom|if)(?!\p{L})/iu.test(text) && (/(?<!\p{L})(ville|would)(?!\p{L})|\p{L}'d(?!\p{L})/iu.test(text) || /, *(?:(?:i|you|he|she|we|they|xx\S+) )?(?:hadde|had)(?!\p{L})/iu.test(text))
  // päälause ensin: Jeg ville ha kommet hvis jeg hadde hatt tid / Jeg hadde kommet hvis jeg hadde visst (ei kysyä/miettiä if)
  || /(?<!\p{L})(hadde|had)(?!\p{L})[^,.!?]*,? (hvis|dersom|if) [^,.!?]*(?<!\p{L})(hadde|had|visste|knew|var|were)(?!\p{L})/iu.test(text) && !/(?<!\p{L})(asked|ask|wondered|wonder|spurte|lurte|know|checked)(?!\p{L})/iu.test(text)
  || /(?<!\p{L})ville(?: (?:jeg|du|han|hun|vi|dere|de|man|det))?(?: ikke)? ha (?:\p{L}+(?:et|t|dd))(?!\p{L})/iu.test(text) && !/(?<!\p{L})ha (?:det|godt|litt|mye|rett|vondt|et|mat)(?!\p{L})/iu.test(text); }
// Mennyt konditionaali (yötesti 11.12.): ville (jeg) kommet / ville ha kommet = hadde jeg kommet = de mun livččen boahtán
// (ennen "de háliidivččen mun boahtán"). Partisiippi: -et, -t, -dd (kommet, kjøpt, gjort, sett, bodd), ei infinitiivi.
const NBL_PRF_PRC = /^(?:\p{L}+(?:et|t|dd)|vært|hatt|gått|sett|blitt)$/iu;
function nblPastCond(text) {
  // vain päälauseen alussa ehtolauseen jälkeen (Hvis …, ville jeg kommet); sivulauseen ville jää (at jeg ville klart det)
  text = String(text).replace(/(?<!\p{L})ville( (?:jeg|du|han|hun|vi|dere|de|man|det))?( ikke)? ha (\p{L}+)(?!\p{L})/gu, (m, p, neg, w) => NBL_PRF_PRC.test(w) && !/^(det|godt|litt|mye|ut|vondt|rett|mat|et)$/i.test(w) ? `hadde${p || ""}${neg || ""} ${w}` : m);
  return String(text).replace(/(, *)([Vv])ille( (?:jeg|du|han|hun|vi|dere|de|man|det))?( ikke)?(?: ha)? (\p{L}+)(?!\p{L})/gu,
    (m, c, v, p, neg, w) => NBL_PRF_PRC.test(w) && !/^(det|godt|litt|mye|ut|vondt|rett)$/i.test(w) ? `${c}hadde${p || ""}${neg || ""} ${w}` : m);
}
const nblPolite = (g) => g.replace(/^Sáhtt(engo|etgo)(?!\p{L})|^Sáht(iigo|iimetgo|iidetgo|tegoson)(?!\p{L})/u, (m) => ({ __proto__: null, Sáhttengo: "Sáhtášingo", Sáhttetgo: "Sáhtášitgo", Sáhtiigo: "Sáhtášiigo", Sáhtiimetgo: "Sáhtášeimmetgo", Sáhtiidetgo: "Sáhtášeiddetgo" })[m] || m);
function nblForm(id, tag) {
  // burde = berrešit (konditionaali kuten sanakirjan esimerkeissä: Soai berrešeigga vuolgit), ei imperfekti berrejedjet (25.12.)
  if (/^Ind\+Prt\+|^PrfPrc$/.test(tag) && loadWord(id).word?.sme_lemma === "berret") { const c = loadWord(id).paradigm.get(tag === "PrfPrc" ? "Cond+Prs+ConNeg" : tag.replace("Ind+Prt+", "Cond+Prs+")), k = c && c.find((f) => f.includes("š")); if (k) return k; }
  // konditionaalin -š-/-čč- muoto ennen murteellista -l-muotoa (boađášin, ei boađálin)
  if (NBL_COND && /^(Ind\+Prt\+|Cond\+)/.test(tag)) { const c = loadWord(id).paradigm.get(tag.replace("Ind+Prt+", "Cond+Prs+")); if (c && c.length) return c.find((f) => { const k = f.lastIndexOf("š"); return k >= 0 && c.includes(f.slice(0, k) + "l" + f.slice(k + 1)); }) || c[0]; }
  const p = loadWord(id).paradigm, f = p.get(tag);
  return f && f.length ? f[0] : null;
}

// Yliaste ilman substantiivia taipuu kuin substantiivi: De eldste sover = Boarrásamosat ođđet, Jeg så de eldste = boarrásamosiid
// (B170-152). Muodot sanakirjan omasta hakusanasta (buoremus, boarráseamos); muut -mus-sanat taipuvat kuin buoremus (nuoramusat).
function nblSupNoun(t, toks) {
  const k = toks.indexOf(t), eng = NBL_SRC === "eng", w = t.w || "", ds = [];
  if (!eng && /^(første|siste|neste|fleste|meste|minste|nærmeste|eneste)$/.test(w) || !(eng ? /^§\+?\p{Ll}+st$/u : /ste$/).test(w) || eng && /^§\+?(first|last|next|most|least|past|just)$/.test(w)) return false;
  if (!/^§?\+?(best|beste|verste|worst)$/.test(w) && nblForms(w).some((x) => x.pos === "N")) return false;  // the forest, the guest
  const a = !eng && { __proto__: null, beste: { base: "god" }, verste: { base: "dårlig" } }[w] || nblForms(w).find((x) => x.pos === "A" && /^Superl/.test(x.cell || ""))
    || !eng && ((e) => e && e[1] === "A" && e[2] === "Pl" && !/st$/.test(e[0]) ? { base: e[0] } : null)(nblExtra()[w]);
  if (!a) return false;
  let j = k - 1; const num = (x) => x && !x.punct && (x.kind === "num" || /^(to|tre|fire|fem|seks|sju|syv|åtte|ni|ti|\d+)$/.test(x.w || "") || !!NBL_NUM[x.w]);
  let n = null; if (num(toks[j])) n = toks[j--];
  const d = toks[j], art = !eng && d && !d.punct && /^(de|den|det)$/.test(d.w || "") ? d : null;
  if (eng ? !/^§\+/.test(w) && !n : !art) return false;
  if (!eng && art.w === "det" && /^(i|på)$/.test(toks[j - 1]?.w || "")) return false;  // på det beste
  const n1 = toks[k + 1], n2 = toks[k + 2], f1 = n1 && !n1.punct ? nblForms(n1.w || "") : [], f2 = n1 && !n1.punct && n2 && !n2.punct ? nblForms(n2.w || "") : [];
  const isN = (f, x) => f.some((y) => y.pos === "N" && (/Def/.test(y.cell || "") || eng)) || f.length > 0 && f.every((y) => y.pos === "N");
  const isV = f1.some((y) => y.pos === "V" && /^(Prs|Prt|Inf)$/.test(y.cell || ""));
  if (n1 && !n1.punct && (!f1.length && !n1.kind && !n1.prep && NBL_PREP[n1.w] === undefined && !/^(er|var|har|hadde|kan|vil|må|skal|kunne|ville|skulle|bør|ble|blir|og|eller|men|som|ikke|i|nå|her|der|a[vt]|å)$/.test(n1.w || "")
    || isN(f1) && !(eng && isV && (!n2 || n2.punct)) || f1.some((y) => y.pos === "A") && (isN(f2) || !isV))) return false;
  if (eng && !n && isV && toks.slice(0, k).some((x) => x.kind === "be")) return false;  // What's the worst tattoo: substantiivi, vaikka sanakirjassa on vain verbi
  const pk = nblPick({ ...t, w: a.base, an: [{ base: a.base, pos: "A", cell: "Pos" }] }, "A");
  if (!pk) return false;
  const L = (loadWord(pk.c.id).paradigm.get("Superl+Sg+Nom") || []).map((x) => x.replace(/ .*/, ""));
  let c = L.length && all(`SELECT id, sme_lemma FROM dictionary WHERE pos = 'A' AND sme_lemma IN (${L.map(() => "?").join(",")})`, L).find((r) => loadWord(r.id).paradigm.has("Pl+Nom"));
  if (!c && /mus$/.test(L[0] || "")) { const id = nblCandidatesSme("buoremus", "A"); if (id) { c = { id, sme_lemma: "buoremus" }; t.supStem = L[0]; } }
  if (!c) return false;
  const verb = (n1?.raw || "").toLowerCase(), pl = !!n || (eng ? !ENL_SUP_SG && isV && f1.some((y) => y.pos === "V" && y.cell !== "Prt") && !/s$/.test(verb) : art.w === "de");
  if (art) { art.article = true; art.fixed = ""; art.fixedWord = true; art.kind = null; }
  t.smeId = c.id; t.supN = pk.c; t.forcePl = pl; t.an = [{ base: c.sme_lemma, pos: "N", cell: pl ? "Pl+Def" : "Sg+Def" }];
  return true;
}
// Jäsennys: sanat ja välimerkit, sanan tulkinnat ja saamen sana
function lauseNbParse(text) {
  text = String(text || "").replace(/(\p{Ll}{2,}(?:er|te|de|et)|kan|vil|må|skal|er|var|har) da (ikke|ikkje)\b/giu, "$1 $2");  // trenger da ikke: da on täytesana, ei go
  // I går så jeg to reinsdyr: så = näki (adverbiaalin jälkeen, pronominin perässä ei toista persoonamuotoa)
  text = String(text || "").replace(/^((?:i|på|der|her|da|plutselig|om|en|den|ved|under|utenfor|ute)(?: [^\s,.;:!?]+){0,4}) så (jeg|du|han|hun|vi|dere|de|man) (\p{L}+)/iu, (m, a, p, w) => (nblForms(w.toLowerCase()).some((q) => q.pos === "V" && /^(Prs|Prt)$/.test(q.cell)) && !nblForms(w.toLowerCase()).some((q) => q.pos === "N") || /^(er|var|har|hadde|kan|vil|skal|må|ikke|ble|blir)$/i.test(w) || a.replace(/^i går/i, "").split(" ").filter(Boolean).some((x) => nblForms(x.toLowerCase()).some((q) => q.pos === "V" && /^(Prs|Prt)$/.test(q.cell)) && !nblForms(x.toLowerCase()).some((q) => q.pos !== "V")) ? m : `${a} såg ${p} ${w}`));
  text = text.replace(/(?<!\p{L})(bryr|brydde|bry) (meg|deg|seg|oss|dere)( ikke)? om hva (andre|folk|de|du|han|hun) (sier|sa|gjør|mener|tenker) om (meg|deg|ham|henne|oss|dem)/giu, "$1 $2$3 om det som $4 $5 om $6");
  // … så vi ikke behøver = slik at vi ikke (kielto kuuluu sivulauseeseen)
  // så vi ikke så noe = de mii eat oaidnán: jälkimmäinen så on se-verbin imperfekti
  text = text.replace(/(\p{L}{2,}),? så (jeg|du|han|hun|vi|dere|de|det|den) (ikke|aldri) så (?=(?:noe|noen|noe som helst|deg|meg|ham|henne|oss|dem|den|det)(?!\p{L}))/giu, "$1, så $2 så $3 ");
  text = text.replace(/(\p{L}{2,}),? så (jeg|du|han|hun|vi|dere|de|det|den) (ikke|aldri) (?=\p{L})/giu, "$1 slik at $2 $3 ");
  if (NBL_SRC !== "eng") text = text.replace(/^(\s*)barn, (ikke )(?=\p{L})/iu, "$1Barna, $2");
  text = text.replace(/(?<!\p{L})(gå|dra) og legg (deg|dere)(?!\p{L})/giu, "$1 for å sove");  // = mana oađđit
  if (NBL_SRC !== "eng") {
    // Når det regner, blir vi hjemme = mii báhcit ruoktot (jälkijärjestyksessä oli šaddat); Blir du hjemme?
    text = text.replace(/(?<!\p{L})(blir|ble) ((?:jeg|du|han|hun|vi|dere|de|barna|mor|far|\p{Lu}\p{Ll}+)) hjemme(?!\p{L})/giu, (m, b, s, off, all) => (off === 0 || /\?/.test(all) ? m : `${s} ${b} hjemme`));
    // ingen rein = ei poroja (rein = puhdas vain adjektiivina)
    text = text.replace(/^(det (?:er|var|finnes|fantes) (?:ingen|ikke) )rein(?=$)/iu, "$1reinsdyr").replace(/^((?:i|på|ved) [^.,;:!?]+? (?:er|var|finnes|fantes) (?:det )?(?:ingen|ikke) )rein(?=\s*[.!]?\s*$)/iu, "$1reinsdyr");
    text = text.replace(/(?<!\p{L})(er|var|finnes|fantes|har|hadde|så|ser) ingen rein(?=\s*(?:[.,;!?]|$|her|der|i|på|ute|igjen)(?!\p{L}))/giu, "$1 ingen reinsdyr");
  }
  // ble gift = giftet seg (ei gift = mirkko)
  text = text.replace(/(?<!\p{L})(ble|blir|bli) gift(?=\s*(?:[.,;!?]|$|i |på |for |med |da |og ))/giu, (m, b) => ({ __proto__: null, ble: "giftet seg", blir: "gifter seg", bli: "gifte seg" })[b.toLowerCase()]);
  // trer/trår i kraft = kommer i kraft; trenger flere X = trenger mer X (eanet, ei máŋga)
  text = String(text || "").replace(/(?<!\p{L})(trer|trår|trådte|tre) i kraft(?!\p{L})/giu, (m, v) => `${/dt/.test(v) ? "kom" : v === "tre" ? "komme" : "kommer"} i kraft`);
  text = String(text || "").replace(/(?<!\p{L})(et|mitt|ditt|sitt|vårt|hennes|hans|deres) nytt (?=\p{L}{2,})/giu, "$1 ny ");  // et nytt hus: ny, ei nyte
  if (NBL_SRC === "eng" && typeof ENL_POS !== "undefined") { ENL_POS = 0; ENL_DEF_NEXT = false; if (typeof ENL_A_NEXT !== "undefined") ENL_A_NEXT = false; }
  const toks = [];
  // på tide å = tid å (Det er på tide å dra = Lea áigi vuolgit; yötyö 10.12.)
  const raw = text.replace(/\s+/g, " ").trim().replace(/\b([Pp])å tide (?=å )/g, (m, p) => NBL_SRC === "eng" ? m : "tid ")
    // Hvem sitt/sine N = Hvem sin N (Gean viessu; ennen "Gii iežas viessu"; yötyö 10.12.)
    .replace(/\b([Hh]vem) (sitt|sine|si)\b/g, "$1 sin");
  // Kellonaika yhtenä sanana (klokka 12.30 = diibmu 12.30, ei "12. 30."; yötyö 10.12.)
  // Lukuväli yhtenä (kl. 10–18; ennen "10 – 18"; yötyö 10.12.)
  for (const m of raw.matchAll(/\d+(?:[\u2024:]\d+)*[–-]\d+(?:[\u2024:]\d+)*|\d+(?:[\u2024:]\d+)+|[\p{L}\p{N}'’-]+|[^\s\p{L}\p{N}]+/gu)) {
    const w = m[0];
    if (!/[\p{L}\p{N}]/u.test(w)) { toks.push({ punct: w }); continue; }
    const lw = w.toLowerCase();
    if (NBL_SRC === "eng") { const tk = enlToken(w, lw); if (tk) { toks.push(tk); for (const p of tk.enMulti || []) toks.push({ raw: "", w: p }); } continue; }
    if (/^xxsme/.test(lw)) { toks.push({ raw: w.slice(5), w: lw, fixed: w.slice(5), fixedWord: true, ...(lw === "xxsmečohkán" ? { cmd0: true, an: [{ base: "sette", pos: "V", cell: "Imp" }] } : {}) }); continue; }  // esikäsittelyn saamen sana sellaisenaan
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
      if (/^(?:til (den|det|denne|dette|de|disse)|(?:i|på|fra|med) (?:denne|dette|disse))$/.test(key) && toks[i + n] && !toks[i + n].punct) continue;  // til den store butikken = stuora gávpái (oli "dasa stuora gávppi")
      if (NBL_TIME[key]) continue;
      if (/^(hvem|hva) (har|hadde)\b/.test(key)) continue;  // Hvem har gjort dette? = Gii lea dahkan dán (ei "hvem (har)" = geain; 25.12.)
      if (/^(jeg|du|han|hun|vi|dere|de)( selv)$/.test(key)) continue;  // de selv = sii ieža (ei alddeset)
      if (/ (en|ei|et|ett|to|tre|fire|fem|seks|sju|syv|åtte|ni|ti)$/.test(key) && toks[i + n] && !toks[i + n].punct) continue;  // i to år = guokte jagi (ei i to = guovdat)
      if (NBL_PREP[sl[0].w] !== undefined && sl[1] && /^\p{Lu}/u.test(sl[1].raw || "")) continue;  // fra Kautokeino = Guovdageainnus (ei guovdageaidnulaš)
      if (NBL_PREP_MW[key] && i + n < toks.length && !toks[i + n].punct) { const pv = / /.test(NBL_PREP_MW[key]) ? NBL_PREP_MW[key] : `Gen ${NBL_PREP_MW[key]}`; NBL_PREP[key] = [pv, pv]; toks.splice(i, n, { raw: sl.map((x) => x.raw).join(" "), w: key, prep: key, an: [] }); continue; }
      const c = nblCandidates(key, null).find((r) => r.at === 0 && r.pos !== "V" && r.pos !== "N" && !/^-/.test(r.sme_lemma));
      if (c && (c.pos === "Po" || (/(bealde|beallái|bealle)$/.test(c.sme_lemma) && toks[i + n] && toks[i + n].w === "av"))) { NBL_PREP[key] = [`Gen ${c.sme_lemma}`, `Gen ${c.sme_lemma}`]; toks.splice(i, n, { raw: sl.map((x) => x.raw).join(" "), w: key, prep: key, an: [] }); if (toks[i + 1] && toks[i + 1].w === "av") { toks[i + 1].skip = true; toks[i + 1].fixed = ""; toks[i + 1].fixedWord = true; } }
      else if (c) {
        // substantiivi + for å + verbi = pelkkä infinitiivi (frist for å sende = áigemearri sáddet)
        const pv = toks[i - 1], nounBefore = key === "for å" && pv && !pv.punct && (nblForms(pv.w).some((a) => a.pos === "N") || nblCandidates(pv.w, "N").some((c) => c.pos === "N")) && !nblForms(pv.w).some((a) => a.pos === "V" && /^(Prs|Prt|Inf)$/.test(a.cell));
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
    if (NBL_TIME[three]) { toks[i] = { raw: toks.slice(i, i + 3).map((x) => x.raw).join(" "), w: three, fixed: NBL_TIME[three] }; toks.splice(i + 1, 2); if (/ av de$/.test(three)) toks[i].ofThe = true; }
  }
  for (let i = 0; i < toks.length - 1; i++) {
    const two = toks[i].w && toks[i + 1].w ? `${toks[i].w} ${toks[i + 1].w}` : "";
    if (NBL_TIME[two]) { toks[i] = { raw: toks[i].raw + " " + toks[i + 1].raw, w: two, fixed: NBL_TIME[two] }; toks.splice(i + 1, 1); if (/^(en|et|ei) av$/.test(two)) toks[i].ofThe = true; }
  }
  for (const t of toks) {
    if (t.punct || t.fixed) continue;
    // Määräinen artikkeli adjektiivin edellä (de aktive guttene, den lille bygda): saamessa ei sanaa
    if (/^(de|den|det)$/.test(t.w)) {
      const k = toks.indexOf(t), a1 = toks[k + 1], n1 = toks[k + 2];
      const fa = a1 && !a1.punct ? nblForms(a1.w) : [], fn = n1 && !n1.punct ? nblForms(n1.w) : [];
      if ((fa.some((a) => a.pos === "A") || /^(lille|små|gamle|unge|store|østlige|vestlige|nordlige|sørlige|østligste|vestligste|nordligste|sørligste)$/.test(a1?.w || "")) && (/^(lille|små|gamle|unge|store|nye|beste|første|siste|østlige|vestlige|nordlige|sørlige|østligste|vestligste|nordligste|sørligste)$/.test(a1?.w || "") || !fa.some((a) => a.pos === "N" || a.pos === "V" && a.cell !== "PrfPrc")) && fn.some((a) => a.pos === "N" && /Def/.test(a.cell || ""))) { t.article = true; t.fixed = ""; t.fixedWord = true; continue; }
    }
    // Artikkeli myös yliasteen ja lukusanan edellä, kun määräinen substantiivi seuraa (de største husene, de tre barna, de fem første
    // bilene): de ei ole silloin "he" (B170-143). Ilman substantiivia ennallaan (de tre kommer).
    if (/^(de|den|det)$/.test(t.w)) {
      const k = toks.indexOf(t), num = (x) => x && !x.punct && (/^(to|tre|fire|fem|seks|sju|syv|åtte|ni|ti|\d+)$/.test(x.w) || !!NBL_NUM[x.w]);
      const adj = (x) => x && !x.punct && (/^(første|siste|neste|store|små|gamle|nye|unge)$/.test(x.w) || /ste$/.test(x.w) && nblForms(x.w).concat(nblForms(x.w.slice(0, -1))).some((a) => a.pos === "A" && /Superl/.test(a.cell || "")));
      let j = k + 1; while (j < k + 4 && (num(toks[j]) || adj(toks[j]))) j++;
      const n1 = toks[j];
      if (j > k + 1 && n1 && !n1.punct && nblForms(n1.w).some((a) => a.pos === "N" && /Def/.test(a.cell || ""))) { t.article = true; t.fixed = ""; t.fixedWord = true; continue; }
    }
    if (nblSupNoun(t, toks)) continue;
    // Osoittava de/den/det määräisen substantiivin edellä (de opplysningene = daid dieđuid)
    if (/^(de|den|det)$/.test(t.w)) {
      const k = toks.indexOf(t), n1 = toks[k + 1];
      const fn = n1 && !n1.punct ? nblForms(n1.w) : [];
      if (fn.length && fn.every((a) => a.pos === "N") && fn.some((a) => /Def/.test(a.cell || ""))) { t.demAttr = true; t.kind = "dem"; continue; }
    }
    if (NBL_PRON[t.w]) { [t.person, t.pcase] = NBL_PRON[t.w]; t.kind = "pron"; continue; }
    if (NBL_POSS[t.w]) { t.kind = "poss"; t.person = NBL_POSS[t.w]; continue; }
    if (NBL_MODAL[t.w]) { t.kind = "modal"; [t.modal, t.tense] = NBL_MODAL[t.w]; continue; }
    if (t.w === "ikke" || t.w === "ikkje") { t.kind = "neg"; continue; }
    {
      const k = toks.indexOf(t), nx = toks.slice(k + 1).find((x) => !x.punct);
      const nxN = nx && !/^(veldig|godt|bra|litt|ganske|også|ikke|helt|flytende|dårlig|nå|lenger|enda)$/.test(nx.w) && (nblForms(nx.w).some((a) => a.pos === "N") || (nblExtra()[nx.w] || [])[1] === "N");
      if (/^samisk(e)?$/.test(t.w)) {
        if (nxN) { t.fixed = "sámi"; t.fixedWord = true; if (t.w === "samiske" && (/^(de|disse)$/.test(toks[k - 1]?.w || "") || !nblForms(nx.w).some((a) => a.cell === "Sg+Def"))) nx.forcePl = true; continue; }  // det samiske språket = sámi giella (yksikkö)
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
    if (/^(ingen|intet|inga)$/.test(t.w)) {
      const k = toks.indexOf(t), nx = toks.slice(k + 1).find((x) => !x.punct);
      // Verbi + ingen + substantiivi kieltää verbin: Hun hadde ingen venner = Sus eai lean ustibat (ennen: ledje giige ustibat, kielto katosi)
      { let a = k - 1, v = null; while (a >= 0 && !toks[a].punct && !/^(og|men|eller|at|som|fordi|når|da|hvis)$/.test(toks[a].w)) { if (/^(be|have|modal)$/.test(toks[a].kind || "") || nblForms(toks[a].w).some((q) => q.pos === "V" && (/^(Prs|Prt)$/.test(q.cell) || NBL_SRC === "eng"))) v = toks[a]; a--; }
        // Ingen mennesker kom = Olbmot eai boahtán: verbi tulee substantiivin jälkeen
        if (!v && (k === 0 || toks[k - 1].punct || /^(at|fordi|og|men)$/.test(toks[k - 1].w))) v = toks.slice(k + 2, k + 6).find((x) => !x.punct && (/^(be|have|modal)$/.test(x.kind || "") || /^(er|var|har|hadde|kan|vil|skal|må)$/.test(x.w) || nblForms(x.w).some((q) => q.pos === "V" && /^(Prs|Prt)$/.test(q.cell)))) || null;
        const N1 = nx && nblForms(nx.w).some((q) => q.pos === "N" || q.pos === "A") && !nx.prep && !/^(på|i|av|til|for|med|om|som|der|her|andre|annen)$/.test(nx.w);
        if (v && N1 && !toks.some((x) => x !== t && (x.w === "ikke" || x.kind === "neg"))) { t.kind = "neg"; t.w = "ikke"; t.fromIngen = true; continue; } }
      if (!(nx && nblForms(nx.w).some((a) => a.pos === "N"))) { t.kind = "pron"; t.person = "Sg3"; t.pcase = "Nom"; t.ingen = true; continue; }
    }
    if (t.w === "slik" || t.w === "sånn" || t.w === "sånt") {
      const k = toks.indexOf(t), nx = toks.slice(k + 1).find((x) => !x.punct);
      t.fixed = nx && nblForms(nx.w).some((a) => a.pos === "N") ? "dakkár" : "nu"; t.fixedWord = true; continue;
    }
    if (t.w === "når" && (!/\?/.test(text) || toks.indexOf(t) > 0)) { t.fixed = "go"; t.fixedWord = true; continue; }
    if (t.w === "såg") { t.w = "så"; t.an = nblForms("så").filter((a) => a.pos === "V" && a.base === "se"); continue; }
    if (t.w === "så" && toks[toks.indexOf(t) - 1]?.punct === ",") { t.fixed = "de"; t.fixedWord = true; continue; }  // Hvis …, så … = Jus …, de …
    if (t.w === "så") {
      const k = toks.indexOf(t), pv = toks.slice(0, k).reverse().find((x) => !x.punct), nx = toks.slice(k + 1).find((x) => !x.punct);
      const pva = pv ? nblForms(pv.w) : [];
      // Så du bilen? = Oidnetgo don biilla?: kysymyksen alussa se-verbin imperfekti, kun muuta verbiä ei ole (Så du kommer? = de)
      if (!pv && nx && toks.some((x) => /\?/.test(x.punct || "")) && (NBL_PRON[nx.w]?.[1] === "Nom" || nx.w === "ikke" || /^\p{L}{2,}(en|et|a|ene)$/u.test(nx.w) || nx.name)
        && !toks.slice(k + 2).some((x) => !x.punct && nblForms(x.w).some((a) => a.pos === "V" && /^(Prs|Prt|Inf)/.test(a.cell || "")) && !nblForms(x.w).some((a) => a.pos !== "V"))) {
        const f = nblForms("så").filter((a) => a.pos === "V" && a.base === "se"); if (f.length) { t.an = f; continue; }
      }
      if (nx && /^(fort|mye|lenge|godt|bra|langt|mange|ofte|sakte|lite|dårlig|vakkert|pent|varmt|kaldt)$/.test(nx.w) && toks[k + 2] && (toks[k + 2].punct || toks[k + 2] === toks[toks.length - 1])) { t.fixed = "nu"; t.fixedWord = true; continue; }  // snakker samisk så godt = nu bures
      // jeg var så trøtt at …, var jeg så trøtt: så + adjektiivi = nu (ei verbi så = gilvit)
      if (nx && nblForms(nx.w).some((x) => x.pos === "A" && !/V/.test(x.cell || "")) && toks.slice(0, k).some((x) => /^(er|var|blir|ble|være|vært)$/.test(x.w || ""))) { t.fixed = "nu"; t.fixedWord = true; continue; }
      if (!(pv && (NBL_PRON[pv.w]?.[1] === "Nom" || /^(hva|hvem|hvor|når|hvorfor|hvordan|hvilken|hvilke|hvilket)$/.test(pv.w) || /^(alle|ingen|man|mange|noen|begge)$/.test(pv.w) || (pva.some((a) => a.pos === "N") && !pva.some((a) => a.pos === "V"))))) {
        t.fixed = nx && nblForms(nx.w).some((a) => a.pos === "A" || a.cell === "PrfPrc") || /^(fort|mye|lenge|godt|bra|langt|mange)$/.test(nx?.w || "") || /^(er|var|blir|ble|være|vært)$/.test(pv?.w || "") ? "nu" : "de"; t.fixedWord = true; continue;
      }
    }
    if (/^(denne|dette|disse)$/.test(t.w)) {
      const k = toks.indexOf(t), nx = toks[k + 1];
      const looksN = (w) => nblForms(w).some((a) => a.pos === "N") || nblCandidates(w, "N").some((c) => c.pos === "N") || [w.replace(/(ene|en|et|a)$/, ""), w.replace(/(ene|en|et|a)$/, "e")].some((b) => b !== w && b.length >= 3 && nblCandidates(b, "N").some((c) => c.pos === "N"));
      if (nx && !nx.punct && (looksN(nx.w) || (nx.w.length >= 7 && nblCompound(nx.w)))) { t.demAttr = true; t.kind = "dem"; continue; }
    }
    // hvem sin/sitt/sine N = gean N (Whose book is this? = Gean girji lea dát?; yötyö 10.12.)
    if (t.w === "hvem") {
      const k = toks.indexOf(t), sn = toks[k + 1];
      if (sn && !sn.punct && /^(sin|sitt|sine|si)$/.test(sn.w) && toks[k + 2] && !toks[k + 2].punct) { t.fixed = "gean"; t.fixedWord = true; sn.skip = true; sn.an = []; sn.fixed = ""; sn.fixedWord = true; continue; }
    }
    // Hvem har skrevet boka? = Gii lea čállán girjji; Hvem har bil? = Geas lea biila (25.12.); Hvem har du sett? = Gean alla
    if (t.w === "hvem" && /^(har|hadde)$/.test(toks[toks.indexOf(t) + 1]?.w || "")) {
      const r = toks.slice(toks.indexOf(t) + 2).filter((x) => !x.punct && !/^ikk(e|je)$/.test(x.w)), sb = r[0];
      if (sb && NBL_PRON[sb.w]?.[1] !== "Nom" || /^(det|den)$/.test(sb?.w || "")) {
        const prf = r.slice(0, 3).some((x) => nblForms(x.w).some((a) => a.pos === "V" && a.cell === "PrfPrc"));
        if (prf) { t.fixed = "gii"; t.fixedWord = true; continue; }
        if (r.some((x) => nblForms(x.w).some((a) => a.pos === "N"))) { t.fixed = "geas"; t.fixedWord = true; continue; }
      }
    }
    // hva/hvem objektina: Hva mener du = Maid don oaivvildat, Hvem så du = Gean don oidnet
    if (t.w === "hva" || t.w === "hvem") {
      const k = toks.indexOf(t), v = toks[k + 1], sb = toks[k + 2];
      const vf = v && !v.punct && (NBL_MODAL[v.w] || nblForms(v.w).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell))) && !/^(er|var|blir|ble|heter|het|skjer|skjedde|betyr|gjelder|finnes|fins|står|kommer|hender)$/.test(v.w);
      const v3 = toks[k + 2], sb2 = toks[k + 1];
      if (t.w === "hva" && sb2 && (NBL_PRON[sb2.w]?.[1] === "Nom" || /^(den|det)$/.test(sb2.w)) && v3 && !v3.punct && (NBL_MODAL[v3.w] || nblForms(v3.w).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell))) && !/^(er|var|blir|ble|heter|het)$/.test(v3.w)) { t.fixed = "maid"; t.fixedWord = true; continue; }
      if (vf && sb && !sb.punct && (NBL_PRON[sb.w]?.[1] === "Nom" && sb.w !== "det" || (/^(dette|denne|disse|den|det|de)$/.test(sb.w) && toks[k + 3] && nblForms(toks[k + 3].w).some((a) => a.pos === "N")) || nblForms(sb.w).some((a) => a.pos === "N"))) { t.fixed = t.w === "hva" ? "maid" : "gean"; t.fixedWord = true; continue; }
    }
    // vil (du) ha = háliidit: ha pois lauseen lopusta
    if (t.w === "ha") { const k = toks.indexOf(t), k1 = /^ikk(e|je)$/.test(toks[k - 1]?.w || "") ? k - 1 : k, p1 = toks[k1 - 1], p2 = toks[k1 - 2], nx = toks[k + 1]; if ((!nx || nx.punct || nx.article || /^(den|det|dette|denne|disse|deg|ham|henne|dem|en|ei|et|mer|noe|litt|egen|eget|egne|mange|flere|nye|ny|nytt)$/.test(nx.w) || nblForms(nx.w).some((a) => a.pos === "N")) && (/^(vil|ville)$/.test(p1?.w || "") || (/^(vil|ville)$/.test(p2?.w || "") && (NBL_PRON[p1?.w || ""] || p1?.w === "gjerne")))) { t.fixed = ""; t.fixedWord = true; continue; } }
    if ((t.w === "der" || t.w === "hvor") && toks.indexOf(t) > 0) { const k = toks.indexOf(t), pv = toks[k - 1], nx = toks[k + 1];
      if (pv && !pv.punct && (nblForms(pv.w).some((a) => a.pos === "N" && /Def/.test(a.cell || "")) || pv.w === "stedet") && nx && !nx.punct && (NBL_PRON[nx.w]?.[1] === "Nom" || nblForms(nx.w).some((a) => a.pos === "N"))) { t.fixed = "gos"; t.fixedWord = true; t.relGos = true; continue; } }
    if (t.w === "at") { const k = toks.indexOf(t); if (toks.slice(Math.max(0, k - 3), k).some((x) => /^(fornøyd|glad|glade|positivt|positiv|bra|fint|godt|trist|lei|stolt|stolte|takknemlig|heldig|heldige|overrasket|redd|synd)$/.test(x.w))) { t.fixed = "go"; t.fixedWord = true; continue; } }  // glad for at = ilolaš go
    if (t.w === "om" && toks.indexOf(t) > 0) { const k = toks.indexOf(t), nx = toks[k + 1], v = toks[k + 2], pv = toks.slice(0, k).reverse().find((x) => !x.punct);
      if (nx && NBL_PRON[nx.w]?.[1] === "Nom" && v && !v.punct && (NBL_MODAL[v.w] || /^(er|var|har|hadde)$/.test(v.w) || nblForms(v.w).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell))) && !(pv && /^(spør|spurte|spørre|lurer|lurte|vet|visste|på|undrer|sjekke|se)$/.test(pv.w)) && !(NBL_SRC === "eng" && t.w === "om" && pv && /^(know|knows|knew|wonder|wonders|wondered|ask|asks|asked|sure|unsure|remember|check|checked|me|him|her|us|them|you|meg|deg|ham|henne|oss|dem)$/.test(pv.w))) { t.fixed = "jus"; t.fixedWord = true; continue; } }
    if (t.w === "om" && toks.indexOf(t) === 0) { const nx = toks[1]; if (nx && !nx.punct && (NBL_PRON[nx.w]?.[1] === "Nom" || /^(man|noen|alle|det)$/.test(nx.w))) { t.fixed = "jus"; t.fixedWord = true; continue; } }  // Om du vil … = Jus don háliidat …
    if (toks.indexOf(t) === 0 && /^(før|mens|fordi|da)$/.test(t.w)) { const nx = toks[1]; if (nx && !nx.punct && (NBL_PRON[nx.w]?.[1] === "Nom" || ((nblForms(nx.w).some((a) => a.pos === "N")) && toks.slice(2).some((x) => x.punct === ",")))) { t.fixed = { __proto__: null, før: "ovdal go", mens: "dan botta go", fordi: "danin go", da: "go" }[t.w]; t.fixedWord = true; continue; } }
    if (t.w === "før" && toks.indexOf(t) === 0) { const nx = toks[1]; if (nx && !nx.punct && (nx.w === "var" || nx.w === "hadde" || nx.w === "var" || NBL_MODAL[nx.w] || nblForms(nx.w).some((a) => a.pos === "V" && a.cell === "Prt"))) { t.fixed = "ovdal"; t.fixedWord = true; continue; } }
    if (/^(klokka|klokken|kl)$/.test(t.w)) { const nx = toks[toks.indexOf(t) + 1]; if (nx && !nx.punct && (NBL_NUM[nx.w] || /^\d/.test(nx.w) || /^(fem|seks|sju|syv|åtte|ni|ti|ett|to|tre|fire)$/.test(nx.w))) { t.fixed = "diibmu"; t.fixedWord = true; t.clock = true; continue; } }
    if (t.w === "i") { const nx = toks[toks.indexOf(t) + 1]; if (nx && /^(1[0-9]{3}|20[0-9]{2})$/.test(nx.w)) { t.fixed = "jagi"; t.fixedWord = true; continue; } }  // i 2000 = jagi 2000
    if (t.w === "enda") { const nx = toks[toks.indexOf(t) + 1]; if (nx && !nx.punct && nblForms(nx.w).some((a) => a.cell === "Comp")) { t.fixed = "vel"; t.fixedWord = true; continue; } }
    if (t.w === "hvorhen" || (t.w === "hvor" && toks.indexOf(t) === 0 && /\?\s*$/.test(text) && !/\b(fra|fram|frem)\b/i.test(text) && toks.slice(1, 5).some((x) => /^(skal|går|gikk|drar|dro|reiser|reiste|kjører|kjørte|flytter|flyttet|løper|løp|sender|sendte|fløy|flyr)$/.test(x.w)) && !toks.slice(1, 5).some((x) => /^(bor|er|var|ligger|jobber)$/.test(x.w)))) { t.fixed = "gosa"; t.fixedWord = true; continue; }  // Hvor skal du = Gosa don manat
    // har/hadde (nå) forbudt = perfekti (Skolen har nå forbudt = Skuvla lea dál gieldán), muuten forbudt = buorggos
    if (t.w === "forbudt" && toks.slice(Math.max(0, toks.indexOf(t) - 3), toks.indexOf(t)).some((x) => /^(har|hadde|ha|å ha)$/.test(x.w || ""))) { /* verbin muoto */ }
    else if (NBL_CARDS && /^\W*(kort|cards?)$/.test(t.w)) { t.fixed = "koarttaid"; t.fixedWord = true; continue; }
    else if (NBL_FIXED[t.w] !== undefined && NBL_FIXED[t.w] !== null) { t.fixed = NBL_FIXED[t.w]; t.fixedWord = true; continue; }
    if (NBL_PREP[t.w] !== undefined && !(t.w === "om" && false)) t.prep = t.w;
    if (NBL_NUM[t.w]) { t.kind = "num"; t.num = NBL_NUM[t.w]; t.count = t.w === "en" || t.w === "ett" ? 1 : 2; }
    if (/^(en|ei|et)$/.test(t.w)) { const k = toks.indexOf(t), nx = toks[k + 1]; if (nx && !nx.punct && nx.w !== "av") { t.article = true; t.kind = null; } }
    // Saamenkielinen sana norjan lauseessa (goahti, gálojeatni) tai numeroväli / lainausmerkeissä: sellaisenaan
    if (/^\d+[-–]\d+$/.test(t.w)) { t.kind = "num"; t.num = t.raw; t.count = 2; continue; }
    if (/[áčđŋšŧž]/i.test(t.w) && !/^['"«]/.test(t.raw)) {
      let id = null; try { id = all("SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = 'N' LIMIT 1", [t.raw])[0]?.id; } catch (e) { /* vanha aineisto */ }
      if (id) { t.smeId = id; t.an = [{ base: t.raw, cell: "Sg+Indef", pos: "N" }]; continue; }
    }
    if (/[áčđŋšŧž]/i.test(t.w) || /^['"«]/.test(t.raw)) { t.fixed = t.raw; t.fixedWord = true; continue; }
    if (/^\d+([\u2024:]\d+)+$|^\d+([\u2024:]\d+)*[–-]\d+([\u2024:]\d+)*$/.test(t.w)) { t.fixed = t.raw; continue; }  // kellonaika, päivämäärä, hinta (12.30, 1.5.2020)
    if (/^\d+([.,]\d+)?$/.test(t.w)) { if (/^\d+$/.test(t.w) && t.w !== "1") { t.kind = "num"; t.num = t.raw; t.count = 2; } else t.fixed = t.raw; continue; }  // luku sellaisenaan
    if (t.w === "satt") { t.an = [{ base: "sitte", cell: "Prt", pos: "V" }, { base: "sette", cell: "PrfPrc", pos: "V" }]; continue; }  // satt = sitte (preteriti), sette (partisiippi)
    t.an = nblForms(NBL_SRC === "eng" ? t.w : NBL_ALIAS[t.w] || t.w);
    if (t.noV && t.an.some((a) => a.pos !== "V")) t.an = t.an.filter((a) => a.pos !== "V");  // a bear = guovža (ei verbi)
    // Lauseen alun isolla kirjoitettu sana, jolla vain verbitulkinta, ja perässä finiittiverbi = nimi (Ane har holdt ut)
    if (toks.indexOf(t) === 0 && /^\p{Lu}/u.test(t.raw) && t.an.length && t.an.every((a) => a.pos === "V") && toks[1] && !toks[1].punct && (/^(er|var|har|hadde|kan|skal|vil|må|kom|kommer|bor|bodde)$/.test(toks[1].w))) { t.an = []; t.nameLike = true; }
    // Iso alkukirjain lauseen keskellä ja sanakirjassa saamen erisnimi (til Alta = Áltái): erisnimi
    if (toks.indexOf(t) > 0 && /^\p{Lu}/u.test(t.raw) && nblCandidates(t.w, null).some((c) => /^\p{Lu}/u.test(c.sme_lemma))) t.an = [{ base: t.w, pos: "N", cell: "Sg+Indef" }];
    // Huutomerkkilauseen alussa imperatiivi (Kom hit! = Boađe deike!)
    // Jeg la boka på bordet = legge (bijai), ei la (divttii); La oss gå, kan la ja ikke la ennallaan (25.12.)
    if (t.w === "la" && NBL_SRC !== "eng") { const pv = toks[toks.indexOf(t) - 1]; if (pv && !pv.punct && !NBL_MODAL[pv.w] && (!/^(å|ikke|ikkje|og|eller|så|men|da)$/.test(pv.w) || (/^(så|da)$/.test(pv.w) && NBL_PRON[toks[toks.indexOf(t) + 1]?.w]?.[1] === "Nom"))) t.an = t.an.filter((a) => a.base !== "la"); }
    // Kom hit. / Sitt og spis = käsky ilman huutomerkkiäkin (ei kom = tuli, sitt = oma), kun subjektia ei seuraa
    if (NBL_SRC !== "eng" && toks.indexOf(t) === 0 && !/\?\s*$/.test(text) && (/^(gå|stå)$/.test(t.w) && t.an.some((a) => a.cell === "Imp") || t.w === "kom" && /^(hit|inn|ut|hjem|tilbake|og|ned|opp|nærmere|igjen|uten|med|til|i|på|nå|snart)(?!\p{L})/u.test(toks[1]?.w || "") || t.w === "kom" && (/^(man|tirs|ons|tors|fre|lør|søn)dag$/.test(toks[1]?.w || "") || toks[1]?.prep || toks[1]?.prepCase) || t.w === "sittimp" && (!toks[1] || toks[1].punct || /^(ned|her|der|stille|og|ikke|ved|på|xxlahka|i|hos|bak|foran)$/.test(toks[1].w)))) { t.kind = undefined; t.an = [{ base: { __proto__: null, kom: "komme", sittimp: "sitte" }[t.w] || t.w, pos: "V", cell: "Imp" }]; }
    // Vi to leser = moai lohke (verbi), ei "kaksi lukijaa": vi/dere/de to + verbi
    { const k = toks.indexOf(t); if (k > 1 && toks[k - 1].w === "to" && /^(vi|dere|de|begge)$/.test(toks[k - 2].w || "") && t.an.some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)) && !toks.slice(k + 1).some((x) => !x.punct && /^(er|var|har|hadde|blir|ble)$/.test(x.w || ""))) t.an = t.an.filter((a) => a.pos === "V"); }
    // Barna spiser og snakker ikke: og + verbi + ikke = verbi, ei substantiivi (snakker, drikker; ennen kielto siirtyi ensimmäiseen verbiin)
    { const k = toks.indexOf(t); if (k > 1 && toks[k - 1].w === "og" && toks[k + 1]?.w === "ikke" && t.an.some((a) => a.pos === "N") && t.an.some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)) && toks.slice(1, k - 1).some((x) => /^(be|have|modal)$/.test(x.kind || "") || (x.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)))) t.an = t.an.filter((a) => a.pos === "V"); }
    // Hva vil du spise eller drikke? = borrat dahje juhkat: eller-sanan jälkeen toinen infinitiivi (ei juomaa)
    { const k = toks.indexOf(t); if (k > 2 && toks[k - 1].w === "eller" && t.an.some((a) => a.pos === "V" && a.cell === "Inf") && (toks[k - 2].an || []).some((a) => a.pos === "V" && a.cell === "Inf") && toks.slice(0, k - 2).some((x) => /^(kan|kunne|vil|ville|skal|skulle|må|måtte|bør|burde|å|får|xxinf)$/.test(x.w || "") || x.modal)) t.an = t.an.filter((a) => a.pos === "V" && a.cell === "Inf"); }
    // Hvis du ikke forstår, spør læreren = jeara: du-sivulauseen jälkeen verbi ilman tekijää on käsky (ei jearrá)
    { const k = toks.indexOf(t); if (NBL_SRC !== "eng" && k > 2 && toks[k - 1].punct === "," && /^(hvis|når|om|dersom)$/.test(toks[0].w || "") && /^(du|dere)$/.test(toks[1].w || "") && !toks.slice(0, k - 1).some((x) => x.punct) && !/\?\s*$/.test(text) && t.an.some((a) => a.pos === "V" && a.cell === "Imp") && !toks.slice(k + 1).some((x) => NBL_PRON[x.w]?.[1] === "Nom" && !/^(det|den|dere)$/.test(x.w))) t.an = t.an.filter((a) => a.pos === "V" && a.cell === "Imp"); }
    // Ikke spis eller drikk her = Ale bora dahje juga: toinen verbi heti ensimmäisen perässä (ei kaffe eller melk)
    { const k = toks.indexOf(t); if (k === 3 && toks[0].kind === "neg" && toks[2].w === "eller" && (toks[1].an || []).some((a) => a.pos === "V" && a.cell === "Imp") && t.an.some((a) => a.pos === "V" && a.cell === "Imp")) { t.an = t.an.filter((a) => a.pos === "V" && a.cell === "Imp"); t.cmd = true; t.negOr = true; } }
    // Kjøp, spis, les …: käskyn jälkeinen og/men (ikke) + käskymuoto on käsky (Gå til butikken og kjøp melk; Sitt og spis, og ikke snakk)
    { const k = toks.indexOf(t), pw = toks[k - 1], p2 = toks[k - 2];
      if (NBL_SRC !== "eng" && k > 1 && !/\?\s*$/.test(text) && (/^(og|men)$/.test(pw.w) || pw.w === "ikke" && /^(og|men)$/.test(p2.w)) && (toks[0].an || []).length && toks[0].an.every((a) => a.pos === "V" && a.cell === "Imp") && t.an.some((a) => a.pos === "V" && a.cell === "Imp") && !toks.slice(1, k).some((x) => NBL_PRON[x.w]?.[1] === "Nom" && !/^(det|den)$/.test(x.w))) { t.an = t.an.filter((a) => a.pos === "V" && a.cell === "Imp"); t.cmd = true; } }
    if (toks.indexOf(t) === 0 && /!\s*$/.test(text) && t.an.some((a) => a.pos === "V" && a.cell === "Imp")) t.an = t.an.filter((a) => !(a.pos === "V" && a.cell !== "Imp"));
    // Imperatiivi + og/and + verbi = myös toinen imperatiivina (Come and eat! = Boađe ja bora!; yötyö 10.12.)
    { const k = toks.indexOf(t);
      if (k === 2 && /!\s*$/.test(text) && toks[1]?.w === "og" && (toks[0].an || []).length && toks[0].an.every((a) => a.pos === "V" && a.cell === "Imp") && t.an.some((a) => a.pos === "V" && a.cell === "Imp")) t.an = t.an.filter((a) => a.pos === "V" && a.cell === "Imp"); }
    // Alussa substantiivi tai infinitiivi ja perässä artikkeliton substantiivi = verbi + objekti (drikke kaffe = juhkat gáfe,
    // ei juhkamuš; 09.12.)
    if (toks.indexOf(t) === 0 && NBL_SRC !== "eng" && t.an.some((a) => a.pos === "V" && a.cell === "Inf") && t.an.some((a) => a.pos === "N") && toks[1] && !toks[1].punct && !toks[1].article) {
      const a1 = nblForms(toks[1].w);
      if (a1.some((a) => a.pos === "N") && !a1.some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell))) t.an = t.an.filter((a) => a.pos === "V" && a.cell === "Inf");
    }
    // Englanti: alun to + verbi = infinitiivi (to eat fish = borrat guoli, ei Borrá guolli; yötyö 09.12.)
    // far/mor + finiittiverbi = substantiivi (Far er på jobb = Áhčči lea bargguin, ei verbi "fare"; yötyö 10.12.)
    if (NBL_SRC !== "eng" && t.w === "far" && t.an.some((a) => a.pos === "N")) {
      const k = toks.indexOf(t), nx = toks[k + 1];
      if (nx && !nx.punct && /^(er|var|har|hadde|kommer|kom|går|gikk|bor|sier|sa|skal|vil|kan|må|ble|blir|liker|arbeider|jobber|reiser|reiste|dro|drar|sitter|satt|står|sto|spiser|ser|så)$/.test(nx.w)) t.an = t.an.filter((a) => a.pos === "N");
    }
    if (NBL_SRC === "eng" && toks.indexOf(t) === 1 && toks[0].w === "å" && t.an.some((a) => a.pos === "V" && a.cell === "Inf")) t.an = t.an.filter((a) => a.pos === "V" && a.cell === "Inf");
    if (NBL_SRC === "eng" && toks.indexOf(t) === 2 && toks[0].w === "å" && (toks[1].an || []).length && toks[1].an.every((a) => a.pos === "V" && a.cell === "Inf") && t.an.some((a) => a.pos === "N")) t.an = t.an.filter((a) => a.pos !== "V");  // to eat fish: fish = kala
    // Pelkkä substantiivitulkinta subjektipronominin jälkeen tai V2-paikalla: kokeile verbiä (Jeg gleder meg = Mun illudan, … starter sametinget = … álggaha sámediggi)
    { const k0 = toks.indexOf(t), pw = toks[k0 - 1], nw = toks[k0 + 1];
      const v2 = pw && !pw.punct && (nblForms(pw.w).some((a) => a.pos === "N" && /Def/.test(a.cell || "")) || (/(en|et|a)$/.test(pw.w) && nblCandidates(pw.w.replace(/(en|et|a)$/, ""), "N").some((c) => c.pos === "N")) || NBL_TIME[pw.w] || /^(nå|da|så|her|der|i dag|i går|i morgen)$/.test(pw.w)) && nw && !nw.punct && (NBL_PRON[nw.w]?.[1] === "Nom" || nblForms(nw.w).some((a) => a.pos === "N" && /Def/.test(a.cell || "")));
      if (pw && (NBL_PRON[pw.w]?.[1] === "Nom" && pw.w !== "det" || v2) && t.an.length && !t.an.some((a) => a.pos === "V")) {
        const m = t.w.match(/^(.+?)(e?r|et|te|de)$/);
        if (m) { const base = /r$/.test(m[2]) ? t.w.slice(0, -1) : m[1] + "e"; const cs = nblCandidates(base, "V"); if (cs.some((c) => c.pos === "V")) t.an = [{ base, pos: "V", cell: /r$/.test(m[2]) ? "Prs" : "Prt" }, ...t.an]; }
      } }
    // Kysymyssanan jälkeinen infinitiivi on verbi (hvordan styrke = mo nannet)
    { const k0 = toks.indexOf(t), pw = toks[k0 - 1]; if (pw && /^(hvordan|hvorfor|hva|hvor)$/.test(pw.w) && t.an.some((a) => a.pos === "V" && a.cell === "Inf") && !t.an.some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell))) t.an = t.an.filter((a) => a.pos === "V"); }
    if (t.article) t.an = t.an.filter((a) => a.pos !== "V");  // et = artikkeli, ei ete-verbin imperatiivi
    // Mannen som har bil bor her, Tom bor i Tana = orru (ei nábár = pora): substantiivi vain määritteen perässä
    if (t.w === "bor" && NBL_SRC !== "eng" && t.an) {
      const k = toks.indexOf(t), p = toks[k - 1], f = p && !p.punct ? nblForms(p.w || "") : [];
      if (p && !p.punct && !/^(et|en|ett|med|av|og|eller|to|tre|fire|flere|noen|min|mitt|mine|din|ditt|dine|sin|sitt|sine|hans|hennes|vårt|deres|dette|det|disse|hvilket|ny|nytt|nye|gammelt|stort|lite|uten|for|til)$/.test(p.w || "")
        && !(f.length && f.every((x) => x.pos === "A")) && (!f.some((x) => x.pos === "V") || f.some((x) => x.pos === "N" && !/^Imp/.test(x.cell || "")) || toks.slice(0, k).some((x) => x.w === "som"))) t.forceV = true;
    }
    if (t.forceV && t.an.some((a) => a.pos === "V")) t.an = t.an.filter((a) => a.pos === "V" && a.cell !== "Imp");  // englannin esikäsittelyn verbi
    if (t.forceVImp && t.an.some((a) => a.pos === "V")) t.an = t.an.filter((a) => a.pos === "V");
    if (t.impCand && !/\?\s*$/.test(text) && t.an.some((a) => a.pos === "V" && a.cell === "Imp")) { const nx = toks[toks.indexOf(t) + 1]; const nf = nx && !nx.punct && (/^(er|var|har|hadde|kan|vil|skal|må)$/.test(nx.w) || nblForms(nx.w).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell))); if (!nf || t.cmd) t.an = t.an.filter((a) => a.pos === "V" && a.cell === "Imp"); }  // englannin käsky
    if (t.genEn && t.an.some((a) => a.pos === "N")) { t.gen = true; t.an = t.an.filter((a) => a.pos === "N"); continue; }  // englannin genetiivi: John's = Johna
    // Klærne er tørre/åpne/løse = goikásat … : er-verbin jälkeen adjektiivi, ei samannäköinen infinitiivi (duostat, rahpat, čoavdit; yötesti 27.12.)
    if (NBL_SRC !== "eng" && t.an.some((a) => a.pos === "A") && t.an.some((a) => a.pos === "V" && a.cell === "Inf")) {
      const k = toks.indexOf(t); let j = k - 1;
      const last = !toks[k + 1] || !!toks[k + 1].punct;  // er åpne og tørre; mutta: være så snill og åpne døra
      while (j > 0 && (/^(ikke|veldig|svært|ganske|så|for|helt|litt|også|alltid|fortsatt|nesten|altfor|nå|ofte|både)$/.test(toks[j].w || "") || last && !/^(snill|grei|vennlig)$/.test(toks[j].w || "") && (toks[j].w === "og" || toks[j + 1]?.w === "og" && (toks[j].an || []).some((a) => a.pos === "A")))) j--;
      const be = (x) => x && (x.kind === "be" || /^(er|var|blir|ble|bli|være|vært|blitt)$/.test(x.w || ""));
      if (be(toks[j]) || be(toks[0]) && !/å$/.test(toks[k - 1]?.w || "") && /\?\s*$/.test(text) && !toks.slice(k + 1).some((x) => !x.punct)) t.an = t.an.filter((a) => a.pos !== "V");
    }
    if (t.w === "været" || t.w === "væra") t.an = t.an.filter((a) => a.pos === "N");  // været = dálki, ei være-verbi
    if (/^(klær|penger|foreldre|søsken|briller|bukser|høns|nyheter)$/.test(t.w)) t.an = [{ base: { __proto__: null, bukser: "bukse", høns: "høne", nyheter: "nyhet", foreldre: "forelder" }[t.w] || t.w, pos: "N", cell: "Pl+Indef" }];  // monikkosanat
    // har lyst (til å) = mus lea miella (ei lyse-verbin partisiippi)
    if (t.w === "lyst" && toks.slice(Math.max(0, toks.indexOf(t) - 2), toks.indexOf(t)).some((x) => /^(har|hadde|ha|hatt)$/.test(x.w))) {
      let id = null; try { id = all("SELECT id FROM dictionary WHERE sme_lemma = 'miella' AND pos = 'N' LIMIT 1")[0]?.id; } catch (e) { /* vanha aineisto */ }
      if (id) { t.smeId = id; t.raw = "miella"; t.an = [{ base: "miella", cell: "Sg+Indef", pos: "N" }]; const k0 = toks.indexOf(t); if (toks[k0 + 1] && /^(til|på)$/.test(toks[k0 + 1].w)) { toks[k0 + 1].skip = true; toks[k0 + 1].prep = null; toks[k0 + 1].fixed = ""; toks[k0 + 1].fixedWord = true; const n2 = toks[k0 + 2]; if (n2 && n2.w !== "å" && !n2.punct) { n2.prepCase = "Ill"; n2.lockCase = true; } } continue; }
    }
    // Kielen nimi ilman substantiivia (snakker finsk = hállá suomagiela): saamen kielen nimi taipuvana substantiivina
    { const LANG = { __proto__: null, samisk: "sámegiella", finsk: "suomagiella", norsk: "dárogiella", engelsk: "eŋgelasgiella", svensk: "ruoŧagiella", russisk: "ruoššagiella", tysk: "duiskkagiella", nordsamisk: "davvisámegiella", lulesamisk: "julevsámegiella", sørsamisk: "lullisámegiella", skoltesamisk: "nuortalašgiella", enaresamisk: "anárašgiella", inaresamisk: "anárašgiella", kvensk: "kveanagiella", spansk: "spánskkagiella", fransk: "fránskkagiella" };
      const k0 = toks.indexOf(t), nx = toks[k0 + 1];
      const ATTR = { __proto__: null, finsk: "suoma", norsk: "norgga", svensk: "ruoŧa", engelsk: "eaŋgalas", russisk: "ruošša", tysk: "duiska" };
      if (ATTR[t.w] && nx && !nx.punct && nblForms(nx.w).some((a) => a.pos === "N") && !/^(språk|språket|tekst|teksten|ord|ordbok|kurs)$/.test(nx.w)) { t.fixed = ATTR[t.w]; t.fixedWord = true; continue; }
      if (LANG[t.w] && !(nx && !nx.punct && !/^(veldig|godt|bra|litt|ganske|også|ikke|helt|flytende|dårlig|nå|lenger|enda)$/.test(nx.w) && nblForms(nx.w).some((a) => a.pos === "N"))) {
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
    if (!t.an.length && /[^e]a$/.test(t.w) && nblCandidates(t.w, null)[0]?.pos === "N") t.an = [{ base: t.w, pos: "N", cell: "Sg+Indef" }];
    if (!t.an.length && /[^e]a$/.test(t.w)) { const a2 = nblForms(t.w.slice(0, -1) + "en").filter((a) => a.pos === "N"); if (a2.length) t.an = a2; }
    if (!t.an.length && nblExtra()[t.w]) {
      const [lem, pos, cell0] = nblExtra()[t.w];
      const cell = pos === "A" && cell0 === "Pl" && /ste$/.test(t.w) && !/st$/.test(lem) ? "Superl" : cell0;  // største = superlatiivi
      t.an = [{ base: lem, pos, cell: cell === "Pass" ? "Prs" : cell }];
      if (pos === "V" && cell === "Prt" && /et$/.test(t.w)) t.an.push({ base: lem, pos, cell: "PrfPrc" });  // benyttet = preteriti ja partisiippi
      if (cell === "Pass") t.passive = true;
    }
    // Passiivi -s (brukes = geavahuvvo) ja genetiivi -s (fars = áhči): vartalo taulukosta
    if (!t.an.length && /[^s]s$/.test(t.w) && NBL_SRC !== "eng") {
      const st = t.w.slice(0, -1), sa = nblForms(st);
      const n = sa.filter((a) => a.pos === "N"), v = sa.filter((a) => a.pos === "V" && /^(Inf|Prs)$/.test(a.cell));
      const ex = nblExtra()[st];
      if (n.length) { t.an = n; t.gen = true; }
      else if (ex && ex[1] === "N") { t.an = [{ base: ex[0], pos: "N", cell: ex[2] }]; t.gen = true; }
      else if (!v.length && nblCandidates(st, null).some((c) => c.pos === "N")) { t.an = [{ base: st, pos: "N", cell: "Sg+Indef" }]; t.gen = true; }
      else if (v.length) { t.an = [{ ...v[0], cell: /e$/.test(st) ? "Prs" : "Prt" }]; t.passive = true; }
    }
    // Määräinen monikko -ne (klærne = klær), jos muotoa ei tunneta
    if (!t.an.length && /[^e]ne$/.test(t.w) && !nblCandidates(t.w, null).length) {
      const st = t.w.slice(0, -2);
      if (nblCandidates(st, null).some((c) => c.pos === "N")) t.an = [{ base: st, pos: "N", cell: "Pl+Def" }];
    }
    if (/^(er|var|være|vært)$/.test(t.w)) { t.kind = "be"; t.tense = t.w === "var" ? "Prt" : t.w === "er" ? "Prs" : t.w === "være" ? "Inf" : "PrfPrc"; continue; }
    if (/^(har|hadde|ha|hatt)$/.test(t.w)) { t.kind = "have"; t.tense = t.w === "hadde" ? "Prt" : t.w === "har" ? "Prs" : "Inf"; continue; }
  }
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
    if (toks.slice(0, k).some((x) => (x.an || []).some((a) => a.pos === "V" && /^(lære|låne|kjøpe|høre|få|motta|arve)$/.test(a.base))) && toks.slice(k + 1, k + 4).some((x) => /^(mor|moren|far|faren|bestemor|bestemoren|bestefar|bestefaren|foreldrene|besteforeldrene|søsteren|broren|læreren|naboen|vennen|venninnen|onkelen|tanten|sønnen|datteren|mora|bestemora|søstera)$/.test(x.w))) continue;
    const head = toks[k - 1];
    if (!head || head.punct || head.kind || !(head.an || []).some((a) => a.pos === "N")) continue;
    let e = k + 1;
    while (e < toks.length && !toks[e].punct && (toks[e].article || toks[e].kind === "poss" || /^(neste|forrige|siste|første|den|det|de)$/.test(toks[e].w) || (toks[e].an || []).some((a) => a.pos === "A") && !(toks[e].an || []).some((a) => a.pos === "N"))) e++;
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
    if (!p || p.punct || !/^(neste|forrige|hver|hvert|denne|dette|sist|siste|hele|samme)$/.test(p.w)) return;
    if (!/^(dag|dagen|uke|uka|uken|måned|måneden|år|året|høst|høsten|vinter|vinteren|vår|våren|sommer|sommeren|morgen|morgenen|kveld|kvelden|natt|natta|natten|helg|helga|helgen|time|timen|time|stund|periode|perioden|tid|tiden|mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag)$/.test(t.w)) return;
    const pp = toks[k - 2];
    if (pp && !pp.punct && (pp.prep || NBL_PREP[pp.w])) return;
    t.prepCase = "Acc"; t.lockCase = true; t.timeAcc = true;
    if (/^(sist|forrige)$/.test(p.w)) { p.fixed = "mannan"; p.fixedWord = true; p.an = []; }
  });
  // Jälkiasemainen sin/sitt/sine (tankene sine = iežas jurdagiidda): siirto substantiivilausekkeen alkuun
  for (let k = 1; k < toks.length; k++) {
    const t = toks[k];
    if (!/^(sin|sitt|sine|si)$/.test(t.w) || t.punct) continue;
    const p = toks[k - 1];
    if (!p || p.punct || !(p.an || []).some((a) => a.pos === "N" && /Def/.test(a.cell || ""))) continue;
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
    if (/^\d{1,2}$/.test(a.w || "") && d.punct === "." && mo.w && /^(januar|februar|mars|april|mai|juni|juli|august|september|oktober|november|desember)$/.test(mo.w)) {
      const c = nblCandidates(mo.w, "N")[0], gen = c ? c.sme_lemma.replace(/mánnu$/, "mánu").replace("ođđajagemánu", "ođđajagimánu") : mo.raw;
      toks.splice(k, 3, { raw: `${a.raw}. ${mo.raw}`, w: `${a.w}. ${mo.w}`, fixed: `${gen} ${a.raw}. beaivvi`, fixedWord: true });
    }
  }
  // for tre dager siden = golbma beaivvi áigi; siden 2010 = 2010 rájes
  toks.forEach((t, k) => {
    if (t.w !== "siden") return;
    const n = toks[k + 1];
    if (n && /^(1[0-9]{3}|20[0-9]{2})$/.test(n.w || "")) { t.fixed = ""; t.fixedWord = true; t.prep = null; n.fixed = `${n.raw} rájes`; n.fixedWord = true; return; }
    const f = toks[k - 3], num = toks[k - 2], nn = toks[k - 1];
    if (f && f.w === "for" && num && (num.kind === "num" || NBL_NUM[num.w] || /^\d+$/.test(num.w || "")) && nn && (nn.an || []).some((a) => a.pos === "N")) { f.skip = true; f.prep = null; t.fixed = "áigi"; t.fixedWord = true; t.prep = null; }
  });
  // Hun er 30 år = Son lea 30 jagi boaris (ikä ilman gammel-sanaa)
  toks.forEach((t, k) => { if (t.w !== "år") return; const n = toks[k - 1], b = toks[k - 2], nx = toks[k + 1]; if (n && b && b.kind === "be" && (n.kind === "num" || /^\d+$/.test(n.w || "")) && (!nx || nx.punct)) { t.fixed = "jagi boaris"; t.fixedWord = true; } });
  // verken X eller Y = ii X iige Y
  { const vk = toks.findIndex((t) => t.w === "verken"); if (vk >= 0) { toks[vk].kind = "neg"; toks[vk].fixed = undefined; toks[vk].fixedWord = false; const el = toks.findIndex((t, k) => k > vk && t.w === "eller"); if (el > 0) { toks[el].fixed = "iige"; toks[el].fixedWord = true; } } }
  // å / for å + sana: verbi (for å styrke = vai nannet, ei givrodat)
  toks.forEach((t, k) => { if (!(t.w === "å" || t.w === "for å")) return; const n = toks[k + 1]; if (n && !n.punct && (n.an || []).some((a) => a.pos === "V" && a.cell === "Inf")) n.an = n.an.filter((a) => a.pos === "V"); });
  // voksne, unge, gamle, eldre ilman substantiivia = ihmiset monikossa: Barn og voksne leker = Mánát ja rávisolbmot stohket (B170-159)
  if (NBL_SRC !== "eng") toks.forEach((t, k) => {
    const L = { __proto__: null, voksne: ["rávisolmmoš", "N"], unge: ["nuorra", "N"], gamle: ["boaris", "A"], eldre: ["vuorasolmmoš", "N"] }[t.w]; if (!L || t.fixed || t.smeId || t.skip) return;
    const p = toks[k - 1], n = toks[k + 1], V = (x) => /^(be|have|modal)$/.test(x?.kind || "") || (x?.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell || ""));
    if (p && !p.punct && (p.kind === "be" || p.article || /^(poss|num)$/.test(p.kind || "") || /^(bli|blir|ble|blitt|så|veldig|ganske|svært|for|mange|noen|flere|disse|enda|mye|litt|eller|som|føler|virker)$/.test(p.w || ""))) return;
    if (p?.w === "og" && toks.slice(0, k - 1).some((x) => x.kind === "be" || /^(blir|ble)$/.test(x.w || ""))) return;  // Vi er syke og gamle
    if (n && !n.punct && !V(n) && !n.prep && !/^(og|som|ikke)$/.test(n.w || "")) return;
    if (n?.w === "og" && !["voksne", "unge", "gamle", "eldre", "barn", "barna", "ungdom", "ungdommer"].includes(toks[k + 2]?.w) && !V(toks[k + 2])) return;  // gamle og nye hus
    const id = nblCandidatesSme(L[0], L[1]); if (!id) return;
    if (p?.w === "de" && !p.fixed) p.skip = true;
    Object.assign(t, { smeId: id, raw: L[0], kind: null, forcePl: true, an: [{ base: L[0], cell: "Pl+Def", pos: "N" }] });
  });
  // Hunder er dyr, Er hunder dyr? = eallit (kallis olisi monikossa dyre); Er bilen dyr? = divrras (B170-162)
  if (NBL_SRC !== "eng") toks.forEach((t, k) => {
    if (!/^(dyr|husdyr|rovdyr)$/.test(t.w || "") || t.fixed || toks[k + 1] && !toks[k + 1].punct || toks.slice(0, k).some((x) => x.punct || x.prep || x.w === "som")) return;
    const b = toks.findIndex((x) => x.kind === "be"); if (b < 0 || b >= k) return;
    const sj = b === 0 ? toks.slice(1, k) : toks.slice(0, b), mid = b === 0 ? [] : toks.slice(b + 1, k); if (!sj.length || mid.some((x) => !/^(ikke|også|jo|bare)$/.test(x.w || ""))) return;
    const l = sj[sj.length - 1], N = (l.an || []).filter((a) => a.pos === "N"), many = sj.some((x) => x.w === "og") || /^(de|vi|dere|disse)$/.test(l.w || "") || N.length && N.every((a) => /^Pl/.test(a.cell || ""));
    if (many) { t.an = t.an.filter((a) => a.pos === "N"); t.kind = null; t.forcePl = true; if (t.an.length) t.an = [{ ...t.an[0], cell: "Pl+Indef" }]; }
    else if (b === 0 && t.w === "dyr" && N.length && N.every((a) => a.cell === "Sg+Def") && t.an.some((a) => a.pos === "A")) t.an = t.an.filter((a) => a.pos === "A");
  });
  // Hva spiser dyr og planter?, Hva gjør de voksne? = Maid borret eallit ja šattut: hva on kohde, monikko on tekijä (B170-161)
  if (NBL_SRC !== "eng" && /\?\s*$/.test(text) && toks[0]?.w === "hva") {
    const T = toks.filter((x) => !x.skip), P = (x) => x && !x.punct && !x.prep && !x.fixed && ((x.an || []).find((a) => a.pos === "N" && /^Pl/.test(a.cell || "")) || /^(dyr|barn|reinsdyr)$/.test(x.w || "") && (x.an || []).find((a) => a.pos === "N"));
    const og = T[3]?.w === "og", e = T[og ? 5 : 3], S = og ? [T[2], T[4]] : [T[2]];
    if ((!e || e.punct || e.prep) && S.every(P) && !/^(be|have|modal)$/.test(T[1]?.kind || "") && (T[1].an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell || ""))) {
      for (const x of S) { x.an = [{ ...P(x), cell: "Pl+Def" }]; x.kind = null; x.forcePl = x.subjQ = true; } T[1].an = T[1].an.filter((a) => a.pos === "V");
    }
  }
  // dyr og planter, bøker og leker: monikkosubstantiivin pari on substantiivi, ei verbi (B170-155). planter on verbi vain, kun sillä on
  // kohde (dyrker blomster og planter trær); muilla ratkaisee pääverbi tai om (kjøper bøker og leker), muuten verbi jää (leser bøker og leker)
  if (NBL_SRC !== "eng") toks.forEach((t, k) => {
    const P = (x) => !!x && !x.punct && !x.article && (x.an || []).some((a) => a.pos === "N" && a.cell === "Pl+Indef"), V = (x) => (x?.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell || ""));
    const noun = (x) => { x.an = x.an.filter((a) => a.pos === "N" && a.cell === "Pl+Indef"); x.kind = null; }, n = toks[k + 1], b = toks[k - 2];
    if (k === 0 && P(t) && V(t) && n?.w === "og" && P(toks[2]) && (V(toks[3]) || /^(be|have|modal)$/.test(toks[3]?.kind || ""))) { noun(t); return; }
    // Dyr og planter lever her: lauseen alun pari on subjekti, seuraava sana verbi (ei maksa)
    if (k === 2 && toks[1].w === "og" && P(toks[0]) && P(t) && V(t) && V(n) && !V(toks[0])) { noun(t); noun(toks[0]); n.an = n.an.filter((a) => a.pos === "V"); toks[0].forcePl = true; return; }
    if (toks[k - 1]?.w !== "og" || t.punct || !P(t) || !V(t) || !P(b) || V(b) && k > 2 && !/^(om|mellom)$/.test(toks[k - 3].w || "")) return;
    if (n && !n.punct && ((n.an || []).some((a) => a.pos === "N") || n.kind === "pron" || n.kind === "num" || n.article || n.w === "ikke" || t.w !== "planter" && !n.prep)) return;
    let j = k - 3; while (j > 0 && !toks[j].punct && !toks[j].prep && !V(toks[j]) && ((toks[j].an || []).some((a) => a.pos === "A") || toks[j].kind === "num" || toks[j].kind === "pron" && j === 1 || /^(mange|noen|både|flere|få|ulike|alle|også|ikke)$/.test(toks[j].w || ""))) j--;
    if (j > 0 && toks[j].w === "på" && (toks[j - 1].an || []).some((a) => a.base === "se")) j--;
    const h = toks[j], OBJ = /^(ha|kjøpe|selge|se|like|elske|trenge|få|ønske|finne|vise|samle|gi|eie|bruke|studere)$/;
    if (t.w !== "planter" && !(h && (/^(om|mellom)$/.test(h.w || "") || h.kind === "have" || (h.an || []).some((a) => a.pos === "V" && OBJ.test(a.base))))) return;
    noun(t); b.an = b.an.filter((a) => a.pos === "N"); if (!b.prepCase) b.forcePl = true;
  });
  // ... og arbeider på / og bor i: rinnasteinen persoonamuoto, ei substantiivi (arbeider = bargá, ei bargi), kun edellä on
  // jo persoonamuoto ja jäljessä prepositio tai lauseen loppu
  toks.forEach((t, k) => { const c = toks[k - 1], n = toks[k + 1]; if (!c || c.w !== "og" || t.punct || !(t.an || []).some((a) => a.pos === "V" && /Prs|Prt/.test(a.cell || "")) || !(t.an || []).some((a) => a.pos === "N")) return; if (n && !n.punct && !n.prep) return; if (!toks.slice(0, k - 1).some((x) => (x.an || []).some((a) => a.pos === "V" && /Prs|Prt/.test(a.cell || "")) || x.kind === "be")) return; const b = toks[k - 2]; if (b && b.article) return; t.an = t.an.filter((a) => a.pos === "V"); });
  // de gamle/nye (ilman substantiivia) var = boarrásat, ođđasat
  toks.forEach((t, k) => { const n = toks[k + 1], m = toks[k + 2]; const S = { __proto__: null, gamle: "boarrásat", nye: "ođđasat", unge: "nuorat" }[n?.w]; if (t.w === "de" && S && !t.fixed && m && /^(er|var|har|hadde|ble|blir|kan|må|skal)$/.test(m.w || "")) { t.skip = true; n.fixed = S; n.fixedWord = true; } });
  // Bry deg ikke om det = Ale beroš das (kielto katosi)
  if (toks[0]?.w === "bry" && toks[1]?.w === "deg" && toks[2]?.w === "ikke") { const id = nblCandidatesSme("beroštit"), f = id && nblForm(id, "Imprt+ConNeg"); if (f) { toks[0].fixed = "ale"; toks[1].fixed = f; toks[0].fixedWord = toks[1].fixedWord = true; toks[2].skip = true; if (toks[3]?.w === "om") { toks[3].skip = true; toks[3].prep = null; if (/^(det|dette)$/.test(toks[4]?.w || "")) { toks[4].fixed = toks[4].w === "det" ? "das" : "dás"; toks[4].fixedWord = true; } } } }
  // for varm til å drikke = menddo báhkas juhkat (liian; ei prepositio for)
  toks.forEach((t, k) => { if (t.w !== "for") return; const n = toks[k + 1]; if (n && !n.punct && (n.an || []).some((a) => a.pos === "A") && toks.slice(k + 2, k + 4).some((x) => /^til( å)?$/.test(x.w || ""))) { t.fixed = "menddo"; t.fixedWord = true; t.prep = null; } });
  // siden + subjekti + verbi = siitä asti kun (siden hun var barn = dan rájes go son lei mánná; ei "beali")
  toks.forEach((t, k) => { if (t.w !== "siden") return; const n = toks[k + 1], m = toks[k + 2]; if (n && m && !n.punct && !m.punct && (n.kind === "pron" || NBL_PRON[n.w]) && (m.kind === "be" || (m.an || []).some((a) => a.pos === "V"))) { t.fixed = "dan rájes go"; t.fixedWord = true; t.prep = null; } });
  // Prepositio, jolla myös verbitulkinta (for = fare, preteriti): substantiivin edellä prepositio
  toks.forEach((t, k) => { const n = toks[k + 1]; if (t.prep && (t.an || []).some((a) => a.pos === "V") && n && !n.punct && (n.article || n.kind === "pron" || n.kind === "poss" || n.kind === "dem" || (n.an || []).some((a) => a.pos === "N" || a.pos === "A"))) t.an = (t.an || []).filter((a) => a.pos !== "V"); });
  // mange + substantiivi monikossa (mange reinsdyr = ollu bohccot)
  // nye sko, varme klær: monikon adjektiivi ilman artikkelia + samanmuotoinen substantiivi = monikko
  toks.forEach((t, k) => { if (!/^(nye|gode|store|små|varme|gamle|fine|kalde|våte|tørre|dyre|billige|nye)$/.test(t.w)) return; const p = toks[k - 1], n = toks[k + 1]; if (n && !n.punct && (n.an || []).some((a) => a.pos === "N") && !(p && /^(den|det|de|denne|dette|disse|min|mitt|din|ditt|sin|sitt|vår|vårt|hans|hennes|deres)$/.test(p.w)) && !(n.an || []).some((a) => a.pos === "N" && /Def/.test(a.cell || "")) && (n.an || []).some((a) => a.pos === "N" && a.cell === "Pl+Indef" || a.pos === "N" && /^(sko|ski|klær|ting|dyr|hus|barn|ord|år|skjørt|glass|kort|egg|fjell|vann|sverd|spill|språk|fly|tog|bær|bein|bilder)$/.test(n.w))) n.forcePl = true; });
  // trenger/vil ha flere lærere = eanet oahpaheddjiid (vertailu), ei máŋga
  toks.forEach((t, k) => { if (t.w !== "flere" || t.fixedWord || !toks.slice(Math.max(0, k - 3), k).some((x) => /^(trenger|trenge|trengte|behov|ønsker|mangler)$/.test(x.w))) return; const n = toks.slice(k + 1, k + 3).find((x) => !x.punct && (x.an || []).some((a) => a.pos === "N")); if (n) { t.fixed = "eanet"; t.fixedWord = true; n.forcePl = true; } });
  toks.forEach((t, k) => { if (t.w !== "mange") return; const n = toks.slice(k + 1, k + 3).find((x) => !x.punct && (x.an || []).some((a) => a.pos === "N")); if (n) n.forcePl = true; });
  // en av de beste spillerne = okta dain buoremus čuojaheddjiin (paikallissija, monikko)
  toks.forEach((t, k) => { if (!t.ofThe) return; const n = toks.slice(k + 1, k + 4).find((x) => !x.punct && !x.gen && (x.an || []).some((a) => a.pos === "N")); if (n) { n.prepCase = "Loc"; n.forcePl = true; n.lockCase = true; } });
  // vil/ville tulevaisuutena elottomalla subjektilla (Dette vil skje = Dát dáhpáhuvvá): modaali pois, infinitiivi finiittiseksi
  {
    const ws0 = toks.filter((x) => !x.punct && x.fixed !== "" && !(x.fixedWord && x.w !== "dette" && x.w !== "det" && x.w !== "denne"));
    const vi = ws0.findIndex((x) => x.kind === "modal" && /^(vil|ville)$/.test(x.w));
    const inf = vi > 0 && ws0[vi + 1] && (ws0[vi + 1].an || []).some((a) => a.pos === "V" && a.cell === "Inf") ? ws0[vi + 1] : null;
    const between = vi > 0 ? toks.slice(toks.indexOf(ws0[vi - 1]) + 1, toks.indexOf(ws0[vi])) : [];
    // Tekijä samassa lauseessa: (Han var i Oslo), men ville reise ei ole Oslon tahto (25.12.)
    const sb = vi > 0 && !between.some((x) => x.punct || /^(men|but)$/.test(x.w || "")) ? ws0[vi - 1] : null;
    const inanimate = sb && (/^(dette|det|den|denne)$/.test(sb.w) || (sb.kind !== "pron" && (sb.an || []).some((a) => a.pos === "N") && (() => { const c = nblCandidates((sb.an.find((a) => a.pos === "N") || {}).base || sb.w, "N")[0]; return c && !NBL_HUMAN.test(c.sme_lemma) && c.sem !== "place" && !/^(Hum|Org)/.test(c.sem || ""); })()));
    const bliPass = inf && inf.w === "bli" && ws0.slice(vi + 2, vi + 5).some((x) => (x.an || []).some((a) => a.pos === "V" && a.cell === "PrfPrc") && !(x.an || []).some((a) => a.pos === "A" || a.pos === "N"));
    if (inf && (inanimate && vi === ws0.indexOf(sb) + 1 || bliPass) && (inf.w !== "ha") && (inf.w !== "være" || (inanimate && !/^(dette|det|den|denne)$/.test(sb.w)) || /^(dette|det|den|denne)$/.test(sb.w))) {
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
      if (!inf || inf.w === "ha" || ws0.slice(vi + 1, ws0.indexOf(inf)).some((x) => !(x.kind === "pron" || /^(ikke|aldri|også|gjerne|da|så)$/.test(x.w)))) return;
      m.kind = null; m.fixed = ""; m.fixedWord = true;
      inf.an = (inf.an || []).map((a) => a.pos === "V" && a.cell === "Inf" ? { ...a, cell: "Prt" } : a);
      if (inf.kind === "be") inf.tense = "Prt";
    });
  }
  const ws = toks.filter((x) => !x.punct);
  nblNames(toks);
  ws.forEach((x, k) => { x.prevW = ws[k - 1]?.w || ""; x.nextW = /^(blir|ble)$/.test(x.w) && ws[k + 2]?.w === "hjemme" ? "hjemme" : ws[k + 1]?.w || ""; });
  return toks;
}

// Sanan valinta (sanaluokka lauseen kohdasta)
// Yhdyssana, jota taulukoissa ei ole (reinbeiteområdet = rein + beite + området): pisin tunnettu loppuosa ja sen
// edellä tunnettu alkuosa (yhdysvokaali s/e pois). Saameksi alkuosan perusmuoto + loppuosa taivutettuna yhteen kirjoitettuna.
// Henkilön nimi sijamuotoon sanakirjan taivutuksesta: til/to Biret = Birehii, med/with Máhtte = Máhtiin (25.12.)
const NBL_OBJ_ACC = /^(se|see|høre|hear|kjenne|know|recognise|elske|love|hjelpe|help|vekke|wake|finne|find|huske|remember|savne|miss|besøke|visit|kysse|kiss|invitere|invite|lytte|listen|takke|thank|følge|follow|forstå|understand|greet|bite)$/, NBL_OBJ_ILL = /^(ringe|call|phone|like|fortelle|tell|gi|give|sende|send|vise|show)$/;
function nblNames(toks) {
  const T = toks.filter((t) => !t.punct && !t.skip), q = toks.some((t) => /\?/.test(t.punct || ""));
  const verb = (t, re) => (t?.an || []).some((a) => a.pos === "V" && re.test(a.base));
  T.forEach((t, i) => {
    let w = t.raw || "";
    const p = T[i - 1], n = T[i + 1];
    // Birets bok, Biret's book = Bireha girji; at Biret's = Bireha luhtte
    if (t.genEn || NBL_SRC !== "eng" && !t.fixed && /s$/.test(w) && !lauseNameId(w) && lauseNameId(w.slice(0, -1)) && n && !n.prep && !nblForms(w.toLowerCase()).some((x) => x.pos === "N") || NBL_SRC !== "eng" && t.fixed === w && /es$/.test(w) && !lauseNameId(w) && lauseNameId(w.slice(0, -1)) && n && !n.prep && (n.an || []).some((a) => a.pos === "N" || a.pos === "A")) {
      if (!t.genEn) w = w.slice(0, -1);
      const f = lauseNameForm(w, "Sg+Gen"), alone = !n || n.prep || toks[toks.indexOf(t) + 1]?.punct;
      if (f && (!alone || p?.prep)) { t.fixed = alone ? `${f} luhtte` : f; t.fixedWord = true; if (alone) { p.skip = true; p.prep = null; } }
      return;
    }
    if (!p || !lauseNameId(w) || t.fixed && !t.name && t.fixed !== w) return;
    const put = (tag, post = "") => { const f = lauseNameForm(w, tag); if (!f) return false; t.fixed = f + post; t.fixedWord = true; t.nameCase = tag; t.prep = null; return true; };
    if (p.w === "og" && T[i - 2]?.nameCase && !/ /.test(T[i - 2].fixed)) { put(T[i - 2].nameCase); return; }
    if (p.w === "og" && T[i - 3]?.w === "om" && !T[i - 2].name && (!n || toks[toks.indexOf(t) + 1]?.punct) && put("Sg+Gen")) return;  // om ham og Biret = su ja Bireha birra
    const P = { __proto__: null, til: ["Sg+Ill"], for: ["Sg+Ill"], med: ["Sg+Com"], fra: ["Sg+Loc"], om: ["Sg+Gen", " birra"], hos: ["Sg+Gen", " luhtte"], uten: ["Sg+Gen", " haga"], "på": null }[p.w];
    if (P !== undefined && p.prep) {
      const pre = T.slice(Math.max(0, i - 5), i - 1);
      if (/^(for|på)$/.test(p.w) && pre.some((x) => verb(x, /^(vente|wait|lete|look|search)$/))) { if (put("Sg+Acc")) { p.skip = true; p.prep = null; } return; }
      if (!P) return;
      if (p.w === "til" && pre.some((x) => verb(x, /^(lytte|listen)$/))) { if (put("Sg+Acc")) { p.skip = true; p.prep = null; } return; }
      if (p.w === "til" && pre.some((x) => verb(x, /^(snakke|prate|talk|speak|chat)$/))) { if (put("Sg+Com")) { p.skip = true; p.prep = null; } return; }
      if (put(...P)) { p.skip = true; p.prep = null; if (p.w === "fra" && T[i - 2]?.fixed === "eret") T[i - 2].fixed = ""; }
      return;
    }
    const fv = (x) => (x?.an || []).some((a) => a.pos === "V") || /^(be|have|modal|do)$/.test(x?.kind || "");
    // Kysymys: Kom Máhtte? = nimi on tekijä; Så du (ikke) Biret?, Did you see Máhtte? = objekti tekijän jälkeen (B170-022)
    // Har Biret hund?, Does Biret have a dog? = Leago Birehis beana? (omistaja lokatiivissa; Har Biret kommet? ennallaan)
    if (q && i === 1 && (p.kind === "have" || /^(har|hadde|§?ha[sd]|§?have)$/.test(p.w)) && n && (/^(en|et|ei|noen|noe|ingen|mange|to|tre)$/.test(n.w) || (n.an || []).length && !(n.an || []).some((a) => a.pos === "V")) && put("Sg+Loc")) return;
    if (q && i === 1 && fv(p)) { t.fixed = w; t.fixedWord = true; return; }
    if (q) {
      const s0 = p.kind === "neg" || p.w === "ikke" ? i - 2 : i - 1, sb = T[s0], v0 = T[s0 - 1];
      const who = i === 2 && /^(hvem|§?who)$/.test(T[0].w) && (NBL_SRC !== "eng" || typeof ENL_WHO !== "undefined" && ENL_WHO);  // Hvem så Biret? = Gii oinnii Bireha?
      if (who || sb && v0 && fv(v0) && s0 <= 2 && (sb.pcase === "Nom" || sb.kind === "pron" || lauseNameId(sb.raw))) {
        const vb = who ? p : v0;
        if (verb(vb, NBL_OBJ_ILL)) put("Sg+Ill"); else if (verb(vb, /^(spørre|ask)$/)) put("Sg+Loc"); else if (verb(vb, NBL_OBJ_ACC)) put("Sg+Acc");
        if (t.nameCase) return;
      }
    }
    // Objekti: tekijä on jo ennen verbiä, tai verbi on infinitiivi tai käsky
    const v = p.kind === "neg" ? T[i - 2] : p, vi = T.indexOf(v), subj = vi > 0 && (T[vi - 1].pcase === "Nom" || T[vi - 1].kind === "pron" || lauseNameId(T[vi - 1].raw) || /^(å|vil|kan|må|skal|ville|kunne|skulle)$/.test(T[vi - 1].w) || nblNounSubj(T, vi, q));
    if (!subj && !(vi === 0 && !q && (v.an || []).some((a) => a.pos === "V" && a.cell === "Imp"))) return;
    if (verb(v, NBL_OBJ_ILL)) put("Sg+Ill"); else if (verb(v, /^(spørre|ask)$/)) put("Sg+Loc");
    else if (verb(v, NBL_OBJ_ACC)) put("Sg+Acc");
  });
}
// The boy helps Biret, Hunden bet Biret: lauseen alussa oleva ihminen tai eläin on tekijä, nimi objekti (B170-033). Norjan
// "Boka leste Biret" jää ennalleen: elottomasta sanasta ei tiedä, onko se tekijä vai objekti
function nblNounSubj(T, vi, q) {
  const s = T[vi - 1]; if (q || !s || vi > 4 || !(s.an || []).some((a) => a.pos === "N") || T.slice(0, vi - 1).some((x) => x.prep || (x.an || []).some((a) => a.pos === "V" && !(x.an || []).some((b) => b.pos === "A")) || x.pcase === "Nom")) return false;
  if (!(T[vi].an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)) && !/^(har|hadde|§?has|§?had|§?have)$/.test(T[vi - 1].w)) return false;
  const b = (s.an || []).find((a) => a.pos === "N").base, c = (NBL_SRC === "eng" ? enlCandidates(b, "N") : nblCandidates(b, "N"))[0]?.sme_lemma || "";
  return NBL_HUMAN.test(c) || /^(gánda|beana|bussá|gáhttu|heasta|boazu|guovža|gumpe|návdi|ealli|eatni|loddi|gussa|sávza)$/.test(c);
}
// Kysymys paikasta: I hvilket hus bor du / Which house do you live in = Guđe viesus don orut (guđe, ei makkár "millainen")
function nblWhich(text, eng) {
  const s = String(text || "");
  const m = eng ? /^(\s*)(?:in |at )?(?:which|what) (\p{Ll}+) ((?:do|does|did) .+? (?:live|stay|work|study))(?: in| at)?(\s*\?\s*)$/iu.exec(s)
    : /^(\s*)(?:i |på )?hvil(?:ken|ket) (\p{Ll}+) ((?:bor|bodde|jobber|jobbet|arbeider|arbeidet|studerer|går|gikk) .+?)(?: i| på)?(\s*\?\s*)$/iu.exec(s);
  if (!m || !(eng ? /^(?:\s*)(?:in|at) /i.test(s) || / (?:in|at)\s*\?\s*$/i.test(s) : /^(?:\s*)(?:i|på) /i.test(s) || / (?:i|på)\s*\?\s*$/i.test(s))) return text;
  if (/^(way|grade|time|language|måte|tid|språk|klasse|trinn|retning)$/i.test(m[2])) return text;
  const c = eng ? enlCandidates(m[2].toLowerCase(), "N")[0] : nblCandidates(m[2].toLowerCase(), "N")[0], f = c && nblForm(c.id, "Sg+Loc");
  if (f && eng) return { q: `Where ${m[3]}?`, w: `Guđe ${f}` };
  return f ? `${m[1]}xxsmeGuđe xxsme${f} ${m[3]}${m[4]}` : text;
}
// Valmiin saamen lauseen päiväykset: from 1 June to 5 July = geassemánu 1. beaivvi rájes suoidnemánu 5. beaivvi rádjái
// (oli "1. beaivvi rádjai suoidnemánu 5. beaivvi"); Odne lea juovlamánu 25. beaivi (predikatiivi)
function nblDates(r) {
  const D = "\\p{L}+mánu \\d{1,2}\\. beaivvi";
  return String(r || "").replace(new RegExp(`(${D}) r[aá]djai (${D})(?! r[aá]j)`, "gu"), "$1 rájes $2 rádjái")
    .replace(new RegExp(`(?<!\\p{L})r[aá]djai (${D})(?! r[aá]j)`, "gu"), "$1 rádjái")
    .replace(/(?<!\p{L})((?:odne|ihttin|ikte|dál|dat) (?:lea|lei) \p{L}+mánu \d{1,2}\. )beaivvi(?=\s*(?:[.,;!?]|$))/giu, "$1beaivi");
}
// Saamen yhdyssana kahdesta substantiivista (guolli + fabrihkka = guollefabrihkka). Alkuosan muoto sanakirjan omista
// yhdyssanoista: perusmuoto, loppuvokaali i -> e / u -> o tai yksikön genetiivi, se jota sanakirja käyttää (25.12.).
const SME_CMP_STEM = new Map();
function smeCmpStem(c) {
  if (!SME_CMP_STEM.has(c.id)) SME_CMP_STEM.set(c.id, (() => {
    const l = c.sme_lemma, S = new Set([l]); if (/i$/.test(l)) S.add(l.slice(0, -1) + "e"); if (/u$/.test(l)) S.add(l.slice(0, -1) + "o");
    const g = nblForm(c.id, "Sg+Gen"); if (g) S.add(g);
    const n = [...S].filter((s) => /^\p{Ll}{2,}$/u.test(s)).map((s) => { let k = 0; try { k = all("SELECT COUNT(DISTINCT d.sme_lemma) AS n FROM dictionary d JOIN dictionary e ON e.sme_lemma = substr(d.sme_lemma, ?) AND e.pos = 'N' WHERE d.pos = 'N' AND d.sme_lemma > ? AND d.sme_lemma < ? AND length(d.sme_lemma) > ?", [s.length + 1, s, s + "\uffff", s.length + 2])[0].n; } catch (e) { /* vanha aineisto */ } return [s, k]; }).sort((a, b) => b[1] - a[1]);
    const sum = n.reduce((a, x) => a + x[1], 0);
    return { all: n.map((x) => x[0]), best: n[0] && n[0][1] >= 5 && n[0][1] >= .8 * sum ? n[0][0] : null };
  })());
  return SME_CMP_STEM.get(c.id);
}
// A, B = saamen ehdokkaat; sanakirjan yhdyssana ensin, muuten ensimmäinen pari, jos alkuosan muoto on varma
function smeCompound(A, B, far = 1) {  // far = montako sijaa ensimmäisistä vastineista saa poiketa
  const ok = (c) => c && c.id && c.pos === "N" && /^\p{Ll}{3,}$/u.test(c.sme_lemma);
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
      if (pre.length < 3 || (pre !== w.slice(0, k) && !/[se]$/.test(w.slice(0, k)))) continue;
      const ms = nblCandidates(pre, "N"), m = ms[0] || nblCompound(pre)?.mod;
      if (m) return { mod: typeof m === "string" ? m : m.sme_lemma, ms0: ms, ms: pre === w.slice(0, k) && /[se]$/.test(pre) && pre.length > 3 ? ((q) => [...q.slice(0, 1), ...ms.slice(0, 1)])(nblCandidates(pre.slice(0, -1), "N").filter((x) => !ms.some((y) => y.id === x.id))) : ms, an };
    }
  }
  return null;
}
// Sanavalinnat ihmisen kääntämistä lauseista (08.12.): sanakirjan esimerkit ja GiellaLT:n rinnakkaistekstit (valittu yhdellä
// ja tarkistettu toisella testijoukolla); vain sanavalintoja, ei lauseita. norjan sanamuoto -> saamen sana
const NBL_LEARNED = { __proto__: null, "narvik": "Áhkánjárga", "slike": "dakkár", "venn": "ustit", "gjør": "dahkat", "gjorde": "dahkat", "jobb": "bargu", "jobben": "bargu", "penger": "ruđat", "flere": "eanet", "retning": "guvlui", "siste": "maŋimuš", "høyt": "allat", "noen": "muhtun", "kjenner": "dovdat", "slikt": "dakkár", "varmt": "báhkas", "snakke": "hállat", "kaffe": "gáfet", "altfor": "menddo", "begynnelsen": "álggos", "drar": "vuolgit", "bruk": "geavaheapmi", "bodd": "ássat", "par": "moadde", "gjøre": "dahkat", "mellom": "gaskkas", "andre": "eará", "hele": "ollis", "veien": "geaidnu", "lite": "unnán", "dermed": "dasto", "dra": "vuolgit", "bra": "buorre", "skinner": "báitit", "flyttet": "fárret", "virkelig": "duođai", "samtidig": "seammás", "sofaen": "suffá", "jorda": "eatnan", "full": "dievva", "informasjon": "dieđuidjuohkin", "tørker": "goikat", "tirsdag": "disdat", "kommunen": "suohkan", "små": "smávis", "lov": "láhka", "mannen": "dievdu", "beste": "buoremusat", "reiste": "čuoččáldahttit", "best": "buoremusat", "ganske": "oalle", "spille": "speallat", "selvfølgelig": "dieđusge", "fullt": "dievva", "gidder": "gillet", "lage": "ráhkadit", "snakker": "sámástit", "tørket": "goikat", "stille": "jaskat", "snudde": "jorggihit", "land": "riika", "lei": "dolkat", "vegen": "geaidnu", "kort": "oanehaš", "fører": "dagahit", "finsk": "suomagielat", "finner": "gávdnat", "måte": "vuohki", "morgenen": "iđit", "gammel": "boaris", "øya": "suolu", "kampanjer": "kampánja", "kampanjene": "kampánja", "fugler": "loddi", "dyp": "čieŋal", "dypt": "čieŋal", "dype": "čieŋal", "stolt": "čeavlái", "stolte": "čeavlái", "lav": "vuollegaš", "lavt": "vuollegaš", "lave": "vuollegaš", "stund": "oanebodda", "ferdig": "geargat", "begge": "goappašat", "gjort": "dahkat", "råd": "ráđđi", "sider": "siidu", "tilbake": "ruovttoluotta", "kvinner": "nissonolmmoš", "tidlig": "árrat", "vennen": "ustit", "ferdige": "geargat", "mandag": "vuossárga", "venner": "ustit", "tider": "áigi", "sier": "dadjat", "utvikling": "ovddideapmi", "ønsker": "háliidus", "kommune": "suohkan", "kunnskap": "máhttu", "samer": "sápmelaš", "folk": "álbmot", "særlig": "erenoamážit", "utdanning": "oahppu", "samme": "seamma", "januar": "ođđajagimánnu", "arkiv": "arkiiva", "sørsamisk": "lullisámegiella", "nordsamisk": "davvisámegiella", "mål": "mihttomearri", "deltar": "oassálastit", "konsultasjoner": "konsultašuvdna", "vold": "veahkaválddálašvuohta", "søknad": "doarjjaohcan", "målet": "mihttomearri", "oppgaver": "bargobihttá", "høyere": "allat", "bedre": "buoridit", "side": "bealde", "styrke": "givrodat", "består": "seailut", "tale": "sáhkavuorru", "gjøres": "dahkat", "tilgjengelig": "olámuttos", "følge": "čuovvut", "skaper": "bohciidahttit", "rolle": "rolla", "næringsliv": "ealáhuseallin", "ordningen": "ortnet", "saksbehandling": "áššemeannudeapmi", "regionale": "regionála", "gjeldende": "gustovaš", "fiskeri": "guolástus", "levende": "ealli", "senere": "maŋŋit", "deler": "juogadit", "valgmanntallet": "jienastuslohku", "sterke": "gievra", "voksne": "rávisolmmoš", "omfatter": "siskkildit", "glad": "ilolaš", "hensyn": "vuhtiiváldit", "landet": "riika", "åpningen": "rahpan", "areal": "areála", "sørsamiske": "lullisámegiella", "menn": "almmáiolmmoš", "dialog": "gulahallan", "næringsutvikling": "ealáhusovddideapmi", "taler": "sárdnidit", "overordnede": "bajimuš", "positivt": "buorremielalaš", "praksis": "geavat", "kompetanse": "gelbbolašvuohta", "deltakere": "oassálasti", "heller": "leaikut", "overordnet": "bajimuš", "handler": "gávppašit", "bevilgningen": "juolludus", "næringslivet": "ealáhuseallin", "enige": "soahpat", "skriftlig": "čálalaččat", "utmark": "meahccegeavaheapmi", "myndighet": "váldi", "prosess": "proseassa", "status": "stáhtus", "mangfold": "máŋggabealatvuohta", "talen": "sárdni", "kunnskapen": "máhttu", "fisket": "guolástus", "lære": "oahppat", "sikrer": "dáhkidit", "organisering": "organiseren", "medier": "dieđihangaskaoapmi", "evne": "attáldat", "kommende": "boahttevaš", "flest": "eanet", "produksjon": "buvttadeapmi", "utkast": "álgoevttohus", "grunner": "sivva", "risiko": "riska", "klar": "gárvvis", "solidaritet": "solidaritehta", "adgang": "beassanlohpi", "uttaler": "cealkit", "stolthet": "čeavláivuohta", "engasjement": "áŋgiruššan", "nett": "neahtta", "snarest": "johtil", "matdepartementet": "biebmodepartemeanta", "oppmerksomhet": "fuomášupmi", "driver": "doaimmahit", "tilgang": "fidnen", "fremtidig": "boahtteáigásaš", "design": "design", "ivaretas": "vuhtiiváldit", "synes": "oidnot", "vei": "luodda", "reinbeiteområder": "boazoguohtonguovlu", "organer": "orgána", "bekrefter": "duođaštit", "fakta": "duohtadieđut", "institusjonsutvikling": "ásahusovddideapmi", "lenger": "dalvat", "synlig": "oinnolaš", "høy": "allat", "prosessen": "proseassa", "regionalt": "regionálalaš", "kvalitet": "kvalitehta", "reindriftsnæringen": "boazodoalloealáhus", "oppgave": "bargobihttá", "regional": "regiovnnalaš", "kvaliteten": "kvalitehta", "likeverdig": "dásseárvosaš", "føres": "doalvut", "grunnen": "sivva", "fullstendig": "dievas", "tillegg": "lasáhus", "måten": "láhki", "forsiktig": "várrogas", "nettopp": "aiddo", "trolig": "jáhkkimis", "forstår": "ipmirdit", "skriker": "riehčut", "interesser": "beroštus", "redskap": "gaskaoapmi", "innovasjon": "innovašuvdna", "rettslige": "rievttalaš", "fiskeriene": "guolástus", "holdninger": "miellaguoddu", "energi": "energiija", "visuell": "visuála", "utstyr": "bierggas", "kampanje": "kampánja", "folket": "álbmot", "vilje": "dáhttu", "dokumenter": "dokumeanta", "markerer": "čalmmustahttit", "fritt": "friija", "ordninger": "ortnet", "ledelse": "jođihangoddi", "kompetansen": "gelbbolašvuohta", "prosesser": "proseassa", "kommunens": "suohkan", "mandat": "mandáhta", "praktisk": "geavatlaš", "få": "oažžut", "samene": "sápmelaš", "kommuner": "suohkan", "generasjoner": "sohkabuolva", "organ": "orgána", "bibliotek": "girjerádju", "berørte": "guoskkahallat", "avdelingsdirektør": "ossodatdirektevra", "startet": "álggahit", "aktivitet": "aktivitehta", "likeverdige": "ovttaárvosaš", "sikres": "sihkkarastit", "innstilling": "árvalusevttohus", "seksjon": "juogus", "landene": "riika", "ansvarlig": "vásttolaš", "tradisjonskunnskap": "árbevierromáhttu", "mest": "eatnat", "positiv": "positiivvalaš", "lettere": "álkit", "starte": "álggahit", "kampen": "rahčamuš", "enhver": "juohkehaš", "glade": "ilolaš", "utvikles": "ovdánahttit", "åpning": "rahpan", "skoltesamisk": "nuortalašgiella", "seksjonen": "juogus", "rutiner": "rutiidna", "produksjonen": "buvttadeapmi", "ordning": "ortnet", "familier": "bearaš", "medfører": "mielddisbuktit", "dekker": "gokčat", "fordeling": "juogadeapmi", "registrering": "sisačáliheapmi", "media": "dieđihangaskaoapmi", "alvor": "duođalašvuohta", "gleder": "illudit", "økes": "lasihit", "undersøkelser": "iskkadeapmi", "tilstrekkelig": "doarvái", "oppstart": "álggaheapmi", "distriktene": "doaresbealli", "trygge": "oadjebas", "ordningene": "ortnet", "generasjon": "buolva", "fordel": "ovdamunni", "engasjementet": "áŋgiruššan", "ses": "geahččat", "vise": "čájehit", "regelverket": "njuolggadusmearrádus", "fysisk": "fysalaččat", "selskapet": "fitnodat", "kommentarer": "kommentára", "kraftig": "veagalaš", "fysiske": "fysihkalaš", "negative": "negatiiva", "kjente": "dovdat", "fellesskapet": "searvevuohta", "høye": "allat", "landets": "riika", "arealer": "areála", "familiens": "bearaš", "tilsvarende": "vástideaddji", "veiledning": "bagadallan", "kunnskaper": "máhttu", "kulturtiltak": "kulturdoaibmabidju", "styret": "stivra", "omsorg": "fuolahus", "valgmanntall": "válgajienastuslohku", "østsamisk": "nuortasámegiella", "språktiltak": "gielladoaibmabidju", "slutten": "loahpas", "medvirkning": "mielváikkuheapmi", "næringsutøvelse": "ealáhusdoaimmaheapmi", "tildeles": "juohkit", "svenske": "ruoŧa", "jordbruk": "eanandoallu", "muntlig": "njálmmálaččat", "språkkurs": "giellakursa", "attraktive": "geasuheaddji", "utover": "lassin", "selvsagt": "dieđusge", "produkter": "buvtta", "innsigelse": "vuosttaldeapmi", "oppbygging": "huksejupmi", "kampanjen": "kampánja", "ekstra": "liigi", "parter": "áššeoasálaš", "læreplanverket": "oahppoplánabuvttus", "kvalifikasjoner": "gelbbolašvuohta", "fylkeskommunene": "fylkkasuohkan", "miljødepartementet": "birasdepartemeanta", "undersøkelse": "guorahallan", "region": "regiovdna", "dagsorden": "áššelistu", "ilo-konvensjon": "ILO-soahpamuš", "tydelig": "čielgasit", "aktivt": "árjjalaš", "tilknytning": "čatnaseapmi", "deltok": "oassálastit", "mandatet": "mandáhta", "forholdet": "gaskavuohta", "pasienter": "pasieanta", "videreføres": "fievrridit", "veksten": "lassáneapmi", "vedlikehold": "bajásdoallan", "færre": "unnit", "beskriver": "válddahit", "kamp": "rahčamuš", "fordeler": "ovdamunni", "samfunnsfag": "servodatfága", "kulturkompetanse": "kulturgelbbolašvuohta", "dokument": "dokumeanta", "skinte": "báitit", "skinne": "báitit", "verdiskaping": "árvoráhkadeapmi", "bevaring": "suodjaleapmi", "studien": "dutkkus", "kvener": "kvena", "grundig": "vuđolaččat", "opptak": "bádden", "styring": "stivren", "ansvarlige": "vásttolaš", "strid": "vuostálat", "valglister": "válgalista", "fullmakt": "fápmudus", "familie": "bearaš", "religion": "osku", "rapporterer": "raporteret", "foredrag": "logaldallan", "reduksjon": "geahpideapmi", "ombygging": "ođasmahttindoaibma", "rådgivning": "rávven", "initiativ": "álgga", "forrige": "mannan", "trondheim": "Troanddin", "undersøkelsen": "guorahallan", "sikre": "sihkkarastit", "oversetting": "jorgalanbargu", "bevilgningene": "juolludus", "mangel": "váilevašvuohta", "praktiske": "geavatlaš", "omsetning": "gálvojohtu", "øke": "lasihit", "problemstillinger": "áššečuolbma", "omfang": "viidodat", "oppmerksomheten": "fuomášupmi", "kommunenes": "suohkan", "konsultasjonene": "konsultašuvdna", "anbefaler": "ávžžuhit", "indre": "siskkit", "mediene": "dieđihangaskaoapmi", "oppgavene": "bargobihttá", "påpeker": "čujuhit", "domstolene": "duopmostuollu", "saksbehandlingen": "áššemeannudeapmi", "situasjoner": "dilálašvuohta", "negativ": "negatiivvalaš", "rettslig": "rievttálaš", "friluftsliv": "olgoáibmoeallin", "synliggjør": "oainnusmahttit", "samlinger": "čoagganeapmi", "profil": "profiila", "hensikten": "ulbmil", "trygg": "oadjebas", "komitéen": "lávdegoddi", "initiativet": "álgga", "revidert": "revideret", "ledelsen": "jođihangoddi", "fordelingen": "juohkin", "arbeidskraft": "bargofápmu", "informasjonen": "dieđuidjuohkin", "vennene": "ustit", "veiene": "geaidnu", "vegene": "geaidnu", "veier": "geaidnu", "veger": "geaidnu", "prosessene": "proseassa", "mandater": "mandáhta", "mandatene": "mandáhta", "engasjementene": "áŋgiruššan", "engasjementer": "áŋgiruššan", "fellesskapene": "searvevuohta", "grunnene": "sivva", "hensiktene": "ulbmil", "hensikter": "ulbmil", "initiativene": "álgga", "initiativer": "álgga", "kompetansene": "gelbbolašvuohta", "kompetanser": "gelbbolašvuohta", "ledelsene": "jođihangoddi", "ledelser": "jođihangoddi", "oppmerksomhetene": "fuomášupmi", "produksjoner": "buvttadeapmi", "produksjonene": "buvttadeapmi", "regelverkene": "njuolggadusmearrádus", "saksbehandlingene": "áššemeannudeapmi", "seksjoner": "juogus", "seksjonene": "juogus", "selskapene": "fitnodat", "selskaper": "fitnodat", "åpninger": "rahpan", "åpningene": "rahpan", "fiskerier": "guolástus" };
// Sanavalinta naapurisanan mukaan (sama menetelmä): "sana|<edellinen" tai "sana|>seuraava" -> saamen sana
// Preposition sija saamen substantiivin mukaan (sama menetelmä): "på|beavdi" -> "Gen alde", "i|gávpot" -> "Loc"
let NBL_PREP_NOUN = { __proto__: null,"på|sámegiella": "Ill", "på|davvisámegiella": "Ill", "på|dárogiella": "Ill", "på|suomagiella": "Ill", "på|eaŋgalsgiella": "Ill", "i|doarjja": "Ess"};
let NBL_CTX = { __proto__: null, "handle|>i": "gávppašit", "handlet|>i": "gávppašit", "handle|>på": "gávppašit", "handlet|>på": "gávppašit","blir|>hjemme": "báhcit", "bli|>hjemme": "báhcit", "ble|>hjemme": "báhcit", "tid|<har": "dilli", "tid|<ikke": "dilli", "tid|<hadde": "dilli", "tid|<du": "dilli", "rett|>ved": "njuolga", "rett|>i": "njuolga", "rett|>på": "njuolga", "rett|>inn": "njuolga", "rett|>ut": "njuolga", "rett|>fram": "njuolga", "rett|>frem": "njuolga", "rett|>bak": "njuolga", "folk|<mange": "olmmoš", "folk|<alle": "olmmoš", "folk|<noen": "olmmoš", "ferdig|<er": "gárvvis", "ferdig|<var": "gárvvis", "ferdig|<du": "gárvvis", "ferdig|<dere": "gárvvis", "ferdig|<han": "gárvvis", "ferdig|<hun": "gárvvis", "ferdige|<er": "gárvvis", "reiste|>du": "mannat", "reiste|>jeg": "mannat", "reiste|>vi": "mannat", "reiste|>han": "mannat", "reiste|>hun": "mannat", "reiste|>de": "mannat", "best|<liker": "eanemusat", "best|<du": "eanemusat", "vannet|<ved": "jávri", "vannet|<på": "jávri", "vannet|<over": "jávri", "vannet|<langs": "jávri", "rett|>til": "vuoigatvuohta", "rett|>på": "vuoigatvuohta", "rett|<har": "riekta", "rett|<ha": "riekta", "rett|<hadde": "riekta", "reiste|>fra": "mannat", "reiste|>til": "mannat", "reiste|>hjem": "mannat", "reiste|>tilbake": "mannat", "reiste|>": "mannat", "reiste|>i": "mannat", "medlem|>i": "miellahttu", "bidra|>med": "dagahit", "grunn|<til": "vuođđu", "marine|>næringer": "mariidna", "vold|>i": "veahkaváldi", "svensk|<på": "ruoŧa", "omhandler|<som": "sáhka", "grunn|>for": "vuođđu", "særlig|<er": "erenoamáš", "land|>og": "eana", "kulturtiltak|>": "kulturdoaibmabidju", "møter|>": "čoahkkinastit", "sikrer|<som": "sihkkarastit", "vare|>på": "áimmahuššat", "foreslår|>regjeringen": "árvalit", "ønsker|<jeg": "sávvat", "synes|>det": "orrut", "synes|>å": "orrut", "syntes|>det": "orrut", "syntes|>å": "orrut"};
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
  const ep = eng && typeof ENL_PREF !== "undefined" && ((typeof ENL_CTX !== "undefined" && ENL_CTX[`${String(r.a.base || "")}|>${t.nextW || ""}`]) || ENL_PREF[String(r.a.base || "").replace(/^nb:/, "")]);
  const pl = r.a.pos === "V" && /^(?:nb:)?(spille|play)$/.exec(String(r.a.base || "")), plw = pl && NBL_VERB_PREF[pl[1]];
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
  if (!ng || out.some((o) => o.text && (NBL_NEG_OUT.test(o.text) || /( |^)(haga|ii|eai)( |$)/.test(o.text)))) return;
  const at = Math.min(ng.outAt ?? out.length, out.length);
  const read = (o) => { if (!o?.text || o.noun || o.role === "subj" || / |^\[/.test(o.text)) return null;
    try { return all("SELECT d.id, d.sme_lemma AS lemma, t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ? AND d.pos = 'V' AND (t.tag LIKE 'Ind+Pr%' OR t.tag LIKE 'Cond+Prs%') AND t.tag NOT LIKE '%ConNeg'", [o.text.toLowerCase()])[0] || null; } catch (e) { return null; } };
  const order = [...out.keys()].sort((a, b) => (a < at ? at - a : 100 + a - at) - (b < at ? at - b : 100 + b - at));
  for (const k of order) {
    if (!toks.some((t) => (t.an || []).some((a) => a.pos === "V") || /^(be|have|modal)$/.test(t.kind || ""))) break;  // verbitön lause: ikke om sommeren
    const v = read(out[k]); let p = v && /(Sg|Du|Pl)[123]$/.exec(v.tag)?.[0]; if (!p || !NBL_NEG[p]) continue;
    let prt = /^Ind\+Prt/.test(v.tag);
    // perusmuodon näköinen (viššat = Pl1 tai Inf): persoona ja aika norjan lauseesta (Han giddet ikke = Son ii viššan)
    if (NBL_NEG[toks.__person] && toks.__person !== p && p === "Pl1") { p = toks.__person; prt = toks.some((t) => (t.an || []).some((a) => a.pos === "V" && a.cell === "Prt")); }
    const f = v.lemma === "leat" ? (prt ? "lean" : "leat") : nblForm(v.id, /^Cond/.test(v.tag) ? "Cond+Prs+ConNeg" : prt ? "PrfPrc" : "Ind+Prs+ConNeg");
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
  return !((prev.an || []).some((a) => a.pos === "A") || /^(samiske|samisk|norske|et|ett|eget|vårt|hvert|alle|forskjellige|ulike|andre)$/.test(prev.w) || prev.kind === "poss" || prev.kind === "dem" || prev.kind === "num" || prev.article);
}
function lauseNbSentence(toks, inherit = null) {
  const words = toks.filter((t) => !t.punct);
  // Adjektiivi substantiivin edellä, ei samannäköinen verbi (Jeg kjøpte tørre klær, I bought dry clothes; B170-134). Verbi jää apuverbin ja å:n jälkeen
  words.forEach((x, n) => {
    const nx = words[n + 1], pv = words[n - 1]; if (!nx || !(x.an || []).some((a) => a.pos === "V" || a.pos === "N") || !(nx.an || []).some((a) => a.pos === "N") || !/clothes$/.test(nx.w) && (nx.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)) || nx.article) return;
    const ad = x.an.filter((a) => a.pos === "A" && !/^Sup|^Comp/.test(a.cell || "")); if (!ad.length || x.fixed || x.kind) return;
    // has left the station, telling the truth, har visst sannheten: määräisen substantiivin edessä verbi, ei adjektiivi
    if (NBL_SRC === "eng" ? /^§\+/.test(nx.w) : pv && pv.kind === "have" && x.an.some((a) => a.cell === "PrfPrc") && nx.an.every((a) => a.pos !== "N" || /Def/.test(a.cell || "") && !/Indef/.test(a.cell || ""))) return;
    const fin = (y) => y.kind === "be" || y.kind === "have" || (y.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)) && (!(y.an || []).some((a) => a.pos === "N") || words[words.indexOf(y) - 1]?.kind === "pron");  // I saw tired men
    if (!pv || pv.w === "å" || pv.kind === "modal" || pv.kind === "neg" || words.slice(0, n).some((y) => y.kind === "modal")) return;
    if (fin(pv) || pv.kind === "num" || pv.article || pv.kind === "dem" || pv.kind === "poss" || pv.prep) x.an = x.an.filter((a) => a.pos === "A" || a.pos !== "V" && !(NBL_SRC !== "eng" && a.pos === "N" && /e$/.test(x.w) && ad.some((d) => d.base !== x.w)));
  });
  if (NBL_SRC === "eng") for (const x of words) if (/^§?\+?clothes$/.test(x.w)) x.forcePl = true;
  // Ilman artikkelia yksikkö ja monikko ovat samannäköiset: om barn, med barn, liker dyr, bøker og barn = monikko (B170-149)
  if (NBL_SRC !== "eng") words.forEach((x, n) => {
    const w1 = words[n - 1]?.w || "", w2 = words[n - 2], many = /^(barn|barnebarn)$/.test(x.w || ""), an = /^(dyr|husdyr|rovdyr|reinsdyr|ord|hus|fjell|spørsmål)$/.test(x.w || "");
    // Artikkeliton subjekti on aina monikko (Barn leker, at barn leker, Dyr spiser gress); yksikössä olisi artikkeli tai -et
    const fin = (y) => y && !y.punct && (y.kind === "modal" || y.kind === "have" || (y.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)));
    if (!x.fixed && (many || an || /^(egg|sko|ting|lam)$/.test(x.w || "")) && (!n || /^(at|når|fordi|hvis|dersom|mens|siden|men)$/.test(w1)) && fin(words[n + 1])) {
      x.forcePl = true; if ((x.an || []).some((a) => a.pos === "N")) x.an = x.an.filter((a) => a.pos === "N");  // Lam beiter: karitsat, ei lame
      return;
    }
    // Kysymys: Leker barn ute? = Stohketgo mánát olgun (subjekti kuten Leker barna ute?)
    if (/^(barn|barnebarn|dyr|husdyr|rovdyr|reinsdyr)$/.test(x.w || "") && !x.fixed && n === 1 && fin(words[0]) && !/^(har|hadde|få|får|fikk)$/.test(words[0].w) && toks.some((y) => y.punct && y.punct.includes("?"))) {
      const a = (x.an || []).find((y) => y.pos === "N"); if (a) { x.an = [{ ...a, cell: "Pl+Def" }]; x.forcePl = true; return; }
    }
    if (x.w === "dyr" && /^(blir|ble|bli|så|altfor|veldig|svært|ganske|virker)$/.test(w1) && (x.an || []).some((a) => a.pos === "A")) { x.an = x.an.filter((a) => a.pos === "A"); return; }  // Bilen blir dyr = divrras
    if (many && !x.fixed && n && fin(words[n - 1]) && words[n - 1].kind !== "be" && !/^(er|var|blir|ble|får|fikk|venter|ventet|adopterer|adopterte)$/.test(w1)
      || /^(dyr|husdyr|rovdyr|reinsdyr)$/.test(x.w || "") && /^(ser|liker|elsker|hater|spiser|jakter|har|hadde|sover|sov|lever|bor|finnes|beiter)$/.test(w1)) { x.forcePl = true; return; }
    if (!many && !an || x.fixed) return;
    if (/^(om|mellom|blant)$/.test(w1) || many && /^(for|med|av|til|fra|hos|på|uten|mot|liker|elsker|hater|lærer|underviser|hjelper)$/.test(w1) && !/^gravid$/.test(w2?.w || "")
      || w1 === "og" && w2 && ((w2.an || []).some((a) => a.pos === "N") && nblPlural(w2) || w2.forcePl) || !n && (words[1]?.w === "og" && (many || nblPlural(words[2] || {})) || many && words[1]?.smeId && words[1].forcePl)
      || !n && words[1]?.kind === "be" && /[^t]e$/.test(words[2]?.w || "") && !words[3] && (words[2].an || []).some((a) => a.pos === "A")) x.forcePl = true;
  });
  words.forEach((x, n) => { if (nblFolk(words, n)) x.forcePl = true;
    if (x.w === "barn" && n > 1 && /^(har|hadde|så|ser|møtte|kjenner)$/.test(words[n - 2].w) && /e$/.test(words[n - 1].w) && (words[n - 1].an || []).some((a) => a.pos === "A")) x.forcePl = true;  // Jeg har syke barn
    // Her bor det barn, Ute leker barn, Jeg har barn: pelkkä barn verbin perässä on monikko (var barn = mánná)
    else if (x.w === "barn" && n > 0 && /^(bor|bodde|leker|lekte|har|hadde|sitter|satt|kommer|kom|gråter|gråt|er det|finnes)$/.test(words[n - 1].w)) x.forcePl = true; });
  const question = toks.some((t) => t.punct && t.punct.includes("?"));
  // Subjektin persoona: ensimmäinen subjektipronomini, muuten substantiivi (yksikkö 3 / monikko 3)
  // Infinitiivimerkin jälkeinen verbi ei ole finiittiverbi (englanti: Remember to read the books = Muitte lohkat girjjiid;
  // read on myös preesens, ja objekti luettiin subjektiksi "girjjit"; käyttäjä 10.12.)
  const fin1 = words.findIndex((x, n) => !(n > 0 && words[n - 1].w === "å") && (x.kind === "be" || x.kind === "have" || x.kind === "modal" || (x.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell))));
  let subj = words.find((t, n) => t.kind === "pron" && t.pcase === "Nom" && !(t.allPron && fin1 >= 0 && n > fin1));
  let person = subj ? subj.person : null;
  // Snakker vi to? = Hállego moai?: lauseen lopussa "vi to" on yksi sana, joten persoona luetaan sen saamen sanasta
  if (!person) { const d = words.find((x) => /^(moai|doai|soai)$/.test(x.fixed || "")); if (d) person = { __proto__: null, moai: "Du1", doai: "Du2", soai: "Du3" }[d.fixed]; }
  // Kaksi nimeä subjektina (Máret og Jovnna spiste = Máret ja Jovnna boradeigga): duaali
  if (!person && fin1 === 3 && /^\p{Lu}/u.test(words[0].raw || "") && words[1].w === "og" && /^\p{Lu}/u.test(words[2].raw || "") && !NBL_PRON[words[0].w]) person = "Du3";
  // Käänteinen järjestys substantiivisubjektilla (I dag kom bussen = Odne bođii busse): verbiä ennen ei substantiivia
  // eikä pronominia, ensimmäinen substantiivi verbin jälkeen on subjekti (nominatiivi) ja verbi taipuu sen mukaan
  if (!person && (fin1 > 0 || (fin1 === 0 && !question && !inherit)) && !words.slice(words[0]?.prep ? fin1 : 0, fin1).some((x) => (x.an || []).some((a) => a.pos === "N") && !x.prep && !NBL_PREP[x.w] || x.kind === "pron")
      && words[fin1].kind !== "be" && words[fin1].kind !== "have" && !(fin1 === 1 && words[0].kind === "neg" && !question)) {  // Ikke glem / Don't forget = kielteinen käsky, ei käänteinen järjestys
    const sn = words.slice(fin1 + 1).find((x) => !x.prep && (x.an || []).some((a) => a.pos === "N"));
    const prevOf = sn && words[words.indexOf(sn) - 1];
    if (sn && !(prevOf && prevOf.prep) && !(words[0] && /^(gii|geat)$/.test(words[0].fixed || "") && words[0] !== sn && fin1 === 1)) { sn.subjAfter = true; person = sn.forcePl || nblPlural(sn) ? "Pl3" : "Sg3"; }
  }
  // Har barna spist? = Leatgo mánát borran? (oli "Leago mánáid borran"), Har Máhtte og Biret kommet? = Leabago … (duaali)
  if (NBL_SRC !== "eng" && !person && question && fin1 === 0 && !/^(be|have)$/.test(words[0].kind || "") && words[1]?.forcePl && /^(barn|barnebarn|dyr|husdyr|rovdyr|reinsdyr)$/.test(words[1].w)) { words[1].subjAfter = true; person = "Pl3"; }
  if (words.some((x) => x.subjQ)) { for (const x of words) if (x.subjQ) x.subjAfter = true; person = "Pl3"; }
  const nm2 = question && fin1 === 0 && lauseNameId(words[1]?.raw) && words[2]?.w === "og" && lauseNameId(words[3]?.raw);
  if (!person && nm2 && words[0].kind !== "have") person = "Du3";  // Kom Máhtte og Biret? = Bođiigago …
  if (!person && question && words[0]?.kind === "have") {
    const pr = words.findIndex((x, n) => n > 0 && (x.an || []).some((a) => a.pos === "V" && a.cell === "PrfPrc")), sn = words.slice(1, 5).find((x) => !x.prep && !x.fixed && (x.an || []).some((a) => a.pos === "N")), k = words.indexOf(sn);
    if (nm2 && pr > 3) person = "Du3";
    // Har barna hund? = Leago mánáin beana? (omistaja lokatiivissa; oli "Leatgo mánát beana")
    else if (sn && k <= 2 && pr < 0 && words[1] !== undefined && !words.slice(1, k).some((x) => x.prep || x.article || x.kind) && (words[k - 1]?.w === "§the" || words[k - 1]?.kind === "poss" || words[k + 1]?.kind === "poss" || (sn.an || []).some((a) => a.pos === "N" && /Def/.test(a.cell || "")) && !(sn.an || []).some((a) => a.pos === "N" && !/Def/.test(a.cell || ""))) && words.slice(k + 1, k + 5).some((x) => !x.prep && (x.an || []).some((a) => a.pos === "N"))) { sn.haveOwner = true; sn.prepCase = "Loc"; }
    else if (sn && pr > k && !words.slice(1, k).some((x) => x.prep || x.kind === "num" || x.kind === "pron" || x.kind === "neg") && !words[pr].prep) { sn.subjAfter = true; person = sn.forcePl || nblPlural(sn) ? "Pl3" : "Sg3"; }
  }
  // Det finnes mange X = Gávdnojit máŋga X (olemassaolo: verbin jälkeinen substantiivi on subjekti)
  if (words[0] && words[0].w === "det" && words[1] && /^(finnes|fins|fantes|fantest|eksisterer)$/.test(words[1].w)) {
    const sn = words.slice(2).find((x) => !x.prep && !x.fixedWord && !x.fixed && ((x.an || []).some((a) => a.pos === "N") || (!(x.an || []).length && x.w.length >= 7)));
    if (sn) { sn.subjAfter = true; person = sn.forcePl || nblPlural(sn) || /(er|ene|ar|ane)$/.test(sn.w) && !(sn.an || []).length || words.slice(2, words.indexOf(sn)).some((x) => /^(mange|flere|noen|to|tre|fire|fem)\b/.test(x.w) || (x.kind === "num" && x.count > 1)) ? "Pl3" : "Sg3"; if (person === "Pl3") sn.forcePl = true; }
  }
  // Etualalle siirretty objekti (Denne uttalelsen vil vi sende = Dán cealkámuša mii …): NP + finiittiverbi + subjektipronomini
  if (fin1 > 0 && words[fin1 + 1] && words[fin1 + 1].kind === "pron" && words[fin1 + 1].pcase === "Nom" && !question && words.slice(0, fin1).every((x) => x.kind === "dem" || x.article || x.kind === "poss" || (x.an || []).some((a) => a.pos === "N" || a.pos === "A")) && !words.slice(0, fin1).some((x) => x.prep || x.timeAcc || x.fixed)) {
    const on = words.slice(0, fin1).reverse().find((x) => (x.an || []).some((a) => a.pos === "N"));
    if (on && !/^(dag|uke|år|kveld|morgen|natt|tid|gang|sommer|vinter|høst|vår)/.test(on.w)) { on.govCase = "Acc"; on.topObj = true; }
  }
  // mange/flere pronominina subjektina: monikko (Mange har flyttet = Máŋggas leat fárren)
  if (words[0]?.w === "disse" && !words[0].demAttr && fin1 === 1) person = "Pl3";  // Disse er mine = Dát leat mu
  if (!person) { const mp = words.find((x) => /^(mange|flere)$/.test(x.w) && !(words[words.indexOf(x) + 1] && ((words[words.indexOf(x) + 1].an || []).some((a) => a.pos === "N" || a.pos === "A") || /^(av|andre|slags)$/.test(words[words.indexOf(x) + 1].w)))); if (mp && (words.indexOf(mp) < fin1 || (words.indexOf(mp) === fin1 + 1 && !words.slice(0, fin1).some((y) => (y.an || []).some((a) => a.pos === "N") && !y.prep && !y.prepCase && !NBL_PREP[y.w] && !y.timeAcc && !y.fixed)))) person = "Pl3"; }
  // Kiinteä monikkosubjekti (barn og unge = mánát ja nuorat): verbi monikossa
  if ((!person || person === "Sg3") && fin1 > 0 && words.slice(0, fin1).some((x) => /^(barn og unge|barn og ungdom|mange unge|unge samer|de unge)$/.test(x.w))) person = "Pl3";
  // Substantiivisubjekti ennen finiittiverbiä: monikko -> Pl3 (Barna leker = Mánát stohket)
  if (!person) {
    for (const x of words) {
      const xn = words[words.indexOf(x) + 1];
      const amb = (x.an || []).some((a) => a.pos === "N") && xn && (xn.kind === "be" || xn.kind === "modal" || ((xn.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)) && !(xn.an || []).some((a) => a.pos === "N")));
      if (!amb && (x.kind === "be" || x.kind === "have" || x.kind === "modal" || (x.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)))) break;
      const n = (x.an || []).find((a) => a.pos === "N") || !(x.an || []).length && !x.kind && !x.fixed && !x.prep && x.w?.length >= 7 && NBL_SRC !== "eng" && nblCompound(x.w)?.an.find((a) => a.pos === "N");  // Epletrærne er = Eappelmuorat leat
      if (x.kind === "num" || x.article || ((x.an || []).some((a) => a.pos === "A") && xn && (xn.an || []).some((a) => a.pos === "N") && !(xn.an || []).some((a) => a.pos === "V"))) continue;  // De gamle reinsdyrene: adjektiivi ei ole subjekti
      if (n && !x.prep && !NBL_PREP[x.w] && !x.gen) {
        const k = words.indexOf(x), og = words[k + 1];
        const pn = words[k - 1] && (words[k - 1].kind === "num" && words[k - 1].count > 1 || (words[k - 2] && words[k - 2].kind === "num" && words[k - 2].count > 1 && (words[k - 1].an || []).some((a) => a.pos === "A")));
        person = x.forcePl || pn || /^Pl/.test(n.cell) || (og && og.w === "og" && (words[k + 2]?.an || []).some((a) => a.pos === "N")) ? "Pl3" : "Sg3"; break;
      }
    }
  }
  if (/^(vi|dere|de)$/.test(subj?.w || "")) {
    const i = words.indexOf(subj), nx = words[i + 1];
    if (nx && nx.w === "to") { person = { __proto__: null, vi: "Du1", dere: "Du2", de: "Du3" }[subj.w]; nx.skip = true; }
  }
  const out = [];
  let verbSeen = false, motion = false, negPending = false, haveIdx = -1, firstVerb = null;
  const neg = words.some((t) => t.kind === "neg" || t.w === "ingenting" || t.ingen);
  // Kontekstisanat: noe = juoga (kielteisessä / kysymyksessä mihkke), mer kiellossa = šat, bra verbin jälkeen = bures
  for (let n = 0; n < words.length; n++) {
    const x = words[n], prev = words[n - 1];
    if (x.fixed && !(/^(dette|denne|disse)$/.test(x.w) && !x.demAttr) && !/^(mange|flere)$/.test(x.w)) continue;
    if (x.w === "noe" || x.w === "noen" && !(words[n + 1]?.an || []).some((a) => a.pos === "N")) { x.fixed = (neg || question) && x.w === "noe" && prev && ((prev.an || []).some((a) => a.pos === "V") || prev.kind === "neg") ? "maidege" : neg || question ? "mihkke" : x.w === "noen" ? ((words[n + 1]?.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)) && !words.slice(0, n).some((y) => (y.an || []).some((a) => a.pos === "V")) ? "muhtimat" : "muhtun") : "juoga"; x.fixedWord = true; }
    else if (x.kind === "pron" && x.pcase === "Acc" && prev && (prev.an || []).some((a) => a.pos === "V" && /^(fortelle|gi|si|vise|sende|love|skrive|forklare|lære)$/.test(a.base)) && (!words[n + 1] && prev.an.some((a) => /^(fortelle|forklare|vise)$/.test(a.base)) || words[n + 1] && !words[n + 1].punct && (/^(hvordan|hva|hvor|hvorfor|når|at|om|en|et|ei|noe|det|den|mange|mye|litt|alt|flere)$/.test(words[n + 1].w) || (words[n + 1].an || []).some((a) => a.pos === "N")))) { x.prepCase = "Ill"; }
    else if (x.kind === "pron" && x.pcase === "Acc" && prev && prev.w === "enn") { x.pcase = "Nom"; x.notSubj = true; }  // enn meg = go mun
    else if (x.w === "få" && words[n + 1] && (words[n + 1].an || []).some((a) => a.pos === "N" && /^Pl/.test(a.cell || "")) && !(words[n + 1].an || []).some((a) => a.pos === "V")) { x.fixed = "unnán"; x.fixedWord = true; }
    else if (/^(lite|liten)$/.test(x.w) && prev && /^(en|ei|et|den|det|min|mitt|din|ditt|sin|sitt|hans|hennes|vår|vårt|deres|denne|dette)$/.test(prev.w) && words[n + 1] && (words[n + 1].an || []).some((a) => a.pos === "N") && !(words[n + 1].an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell))) { x.fixed = "unna"; x.fixedWord = true; }
    else if (/^(nytt|nyheter)$/.test(x.w) && prev && (prev.an || []).some((a) => a.pos === "V" && a.base === "fortelle") && (!words[n + 1] || /^(om|fra|til|på|i|nå|igjen|ikke)$/.test(words[n + 1].w) || words[n + 1].prep)) { x.fixed = "ođđasiid"; x.fixedWord = true; }  // Han forteller nytt = Son muitala ođđasiid
    else if (x.w === "godt" && words[n + 1] && /^(fornøyd|fornøgd|kjent|egnet|mulig|forberedt|likt|voksen|synlig)$/.test(words[n + 1].w)) { x.fixed = "hui"; x.fixedWord = true; x.an = []; }  // godt fornøyd = hui duhtavaš
    else if (x.w === "godt" && prev && !(words[n + 1] && (words[n + 1].an || []).some((a) => a.pos === "N")) && prev.kind !== "be" && !/^(er|var|blir|ble|være)$/.test(prev.w) && !(words[n - 2] && words[n - 2].kind === "be")) { x.fixed = "bures"; x.fixedWord = true; }
    else if (/^(kraftig|sterkt)$/.test(x.w) && prev && (prev.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)) && !(words[n + 1] && (words[n + 1].an || []).some((a) => a.pos === "N"))) { x.fixed = "garrasit"; x.fixedWord = true; }
    else if (x.w === "forsiktig" && prev && (prev.an || []).some((a) => a.pos === "V") && prev.kind !== "be" && !/^(være|vær|er|var|bli|blir)$/.test(prev.w)) { x.fixed = "várrogasat"; x.fixedWord = true; }
    else if (x.w === "rett" && words[n + 1] && !(prev && /^(har|ha|hadde|hatt|en|sin|sitt|deres|vår|min|din|samenes|folkets)$/.test(prev.w)) && !(prev && (prev.an || []).some((a) => a.pos === "N")) && (/^(ved|ved siden av|bak|foran|under|over|inn|ut|fram|frem|hjem|opp|ned|bort|gjennom|mot)$/.test(words[n + 1].w))) { x.fixed = "njuolga"; x.fixedWord = true; }
    else if (x.w === "selv" && prev && prev.kind === "pron" && prev.pcase === "Nom") { x.fixed = /^(Pl|Du)/.test(prev.person) ? "ieža" : "ieš"; x.fixedWord = true; }  // de selv = sii ieža
    else if (x.w === "noe" && neg && prev && ((prev.an || []).some((a) => a.pos === "V") || prev.kind === "neg")) { x.fixed = "maidege"; x.fixedWord = true; }
    else if (/^(egen|eget|egne)$/.test(x.w) && prev && /^(sin|sitt|sine|si)$/.test(prev.w)) { x.skip = true; x.an = []; }  // sitt eget hus = iežas viessu
    else if (/^(egen|eget|egne)$/.test(x.w)) { x.fixed = prev && (prev.kind === "poss" || /^(sin|sitt|sine|si)$/.test(prev.w) || prev.fixed === "iežas") ? "iežas" : "sierra"; x.fixedWord = true; x.an = []; }  // et eget møte = sierra čoahkkin, mitt eget = mu iežas
    else if (/^(dette|denne|disse)$/.test(x.w) && !x.demAttr && (!words[n + 1] || words[n + 1].punct) && nblObjAfterNeg(words, n)) { x.fixed = x.w === "disse" ? "dáid" : "dán"; x.fixedWord = true; }  // Jeg forstår ikke dette = In ipmir dán (25.12.)
    else if (/^(dette|denne)$/.test(x.w) && !x.demAttr && prev && ((prev.an || []).some((a) => a.pos === "V") || (NBL_PARTICLES.has(prev.w) && words[n - 2] && (words[n - 2].an || []).some((a) => a.pos === "V"))) && !prev.kind && (!words[n + 1] || words[n + 1].punct || (words[n + 1].an || []).some((a) => a.pos === "Adv") || words[n + 1].fixedWord)) { x.fixed = "dán"; x.fixedWord = true; }  // følge opp dette = čuovvulit dán
    else if (/^(mange|flere)$/.test(x.w) && !(words[n + 1] && ((words[n + 1].an || []).some((a) => a.pos === "N" || a.pos === "A") || words[n + 1].kind === "num" || words[n + 1].fixed || (!(words[n + 1].an || []).length && words[n + 1].w.length >= 6) || /^(av|andre|slags|enn)$/.test(words[n + 1].w)))) { const vb = words.slice(0, n).some((y) => (y.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)) || y.kind === "be" || y.kind === "have" || y.kind === "modal"); const sb = words.slice(0, n).some((y) => (y.kind === "pron" && y.pcase === "Nom") || ((y.an || []).some((a) => a.pos === "N") && !y.prep && !y.prepCase && !NBL_PREP[y.w])); x.fixed = vb && sb ? "máŋggasiid" : "máŋggas"; x.fixedWord = true; x.manyPron = !(vb && sb); }  // Mange flyttet = Máŋggas fárre
    else if (nblFolk(words, n)) {
      let id = null; try { id = all("SELECT id FROM dictionary WHERE sme_lemma = 'olmmoš' AND pos = 'N' LIMIT 1")[0]?.id; } catch (e) { /* vanha aineisto */ }
      if (id) { x.smeId = id; x.raw = "olmmoš"; x.an = [{ base: "olmmoš", cell: "Pl+Indef", pos: "N" }]; x.forcePl = true; }  // folk = olbmot (ihmiset), samiske folk = álbmot
    }
    // Barna er sultne = Mánát leat nelgon (nealgi = nälkä, nealggas = aina nälkäinen), De sultne barna = nealggasis; Musikken er høylytt = jidnii
    else if (/^§?(sulten|sultne|sultent|hungry|høylytt|høylytte)$/.test(x.w) && !(words[n + 1] && ((words[n + 1].an || []).some((a) => a.pos === "N") || words[n + 1].w === "på")) && words.slice(0, n).some((y) => y.kind === "be" || /^(er|var|være|vært)$/.test(y.w))) { x.fixed = !/^høy/.test(x.w) ? "nelgon" : /^(Pl|Du)/.test(person || "") ? "jidnet" : "jidnii"; x.fixedWord = true; x.an = []; }
    else if (/^(sultne|sulten|sultent)$/.test(x.w) && (words[n + 1]?.an || []).some((a) => a.pos === "N") && nblCandidatesSme("nealggas", "A")) { x.smeId = nblCandidatesSme("nealggas", "A"); x.raw = "nealggas"; x.an = [{ base: "nealggas", cell: (x.an || []).find((a) => a.pos === "A")?.cell || "Pos", pos: "A" }]; }
    else if (x.w === "lenger" && neg) { x.fixed = "šat"; x.fixedWord = true; x.an = []; }
    else if (x.w === "mer" && neg) { x.fixed = "šat"; x.fixedWord = true; }
    else if (x.w === "bra" && prev && (prev.an || []).some((a) => a.pos === "V" && /^(Prs|Prt|Inf|Imp)$/.test(a.cell)) && prev.kind !== "be") { x.fixed = "bures"; x.fixedWord = true; }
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
    if (t.fixed === "iežas" && /^(Pl3|Du3)$/.test(personOf())) { out.push({ text: personOf() === "Pl3" ? "iežaset" : "iežaska" }); continue; }  // De solgte bilen sin = Sii vuvde iežaset biilla
    if (t.fixed) { out.push({ text: t.fixed }); continue; }
    const nxw = toks.slice(i + 1).find((x) => !x.punct && !(x.fixedWord && x.fixed === "" && x.kind !== "modal" && x.w !== "seg"));
    if (t.nameLike) { out.push({ text: t.raw, role: "subj" }); continue; }
    // Yhdistymätön partikkeli opp/ned ei-liikeverbin jälkeen pois (hovnet opp = bohtanii, spiste opp = borai)
    if (/^(opp|ned)$/.test(t.w) && !t.prep) { const pv = toks.slice(0, i).reverse().find((x) => !x.punct && !x.skip && x.kind !== "neg" && !(x.kind === "pron")); if (pv && (pv.an || []).some((a) => a.pos === "V") && !(pv.an || []).some((a) => NBL_MOTION.has(a.base)) && !/^(sette|legge|ta|gå|komme|stå|sitte|reise|dra)$/.test((pv.an || [])[0]?.base || "")) continue; }
    if (t.kind === "pron" && t.w === "man") continue;  // man sier = dadjet
    if (t.ingen) { out.push({ text: t === subj ? "oktage" : "ovttage", role: t === subj ? "subj" : "obj" }); continue; }
    if (t.allPron) { out.push({ text: t.prepCase === "Ill" ? "buohkaide" : t.prepCase === "Loc" ? "buohkain" : t.prepCase === "Com" ? "buohkaiguin" : t.pcase === "Acc" || (verbSeen && !t.prepCase) ? "buohkaid" : "buohkat", role: t === subj ? "subj" : "obj" }); continue; }
    if (t.kind === "pron" && t.pcase === "Acc" && (!t.prepCase || t.govPron) && verbSeen && person && t.person === person && /^(meg|deg|oss|dere)$/.test(t.w)) continue;  // oppføre deg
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
      if (k >= 0 && !toks[k].punct && (toks[k].an || []).some((a) => a.pos === "N" && /Def/.test(a.cell || "")) && toks[k].outStart !== undefined && toks[k].outStart < out.length) {
        while (k > 0 && !toks[k - 1].punct && (toks[k - 1].an || []).some((a) => a.pos === "A") && toks[k - 1].outStart !== undefined) k--;
        out.splice(toks[k].outStart, 0, { text: NBL_SME_PRON[t.person].Gen });
        continue;
      }
      out.push({ text: NBL_SME_PRON[t.person].Gen }); continue;
    }
    if (t.kind === "dem") { const far = /^(de|den|det)$/.test(t.w); out.push({ text: far ? "dat" : "dát", dem: true, far }); continue; }  // sija substantiivin mukaan alla
    if (t.kind === "neg" && (t.negCmd || !verbSeen && out.every((o) => o.punct) || (toks.slice(0, i).some((x) => x.imperative) && !subj)) && (nxw?.an || []).some((a) => a.pos === "V" && a.cell === "Imp")) {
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
      return r0 && (r0.kind === "poss" || r0.kind === "dem" || (/^\p{Lu}/u.test(r0.raw || "") && !(r0.an || []).length) || (r0.an || []).some((a) => a.pos === "N" && /Def/.test(a.cell || ""))) && !rest.some((x) => x.prep || x.w === "som" || x.w === "at" || x.w === "å");
    })()) { out.push({ text: "dat", role: "subj" }); continue; }
    if (t.w === "det" && prevwIsBe(toks, i) && (!nxw || toks[i + 1]?.punct) && /^(hvem|hva)$/.test(words[0]?.w || "") && words.length === 3) { out.push({ text: "dat" }); continue; }  // Hvem er det? = Gii dat lea?
    if (t.w === "det" && nxw && (nxw.kind === "be")) continue;  // det er = lea
    if (t.w === "det" && prevwIsBe(toks, i) && words[0] && (words[0].prep || NBL_PREP[words[0].w] !== undefined) && words.indexOf(t) > 1) continue;  // På norsk side er det = Norgga bealde leat
    if (t.w === "det" && prevwIsBe(toks, i) && question && words[0] !== t && /^(makkár|mii|gii|gos|goas|man|galle|manne|mo)/.test(words[0]?.fixed || "")) continue;  // Hvilken dag er det i dag? = Makkár beaivi lea odne?
    if (t.w === "den" && !verbSeen && nxw && (nxw.kind === "have" || nxw.kind === "modal" || (nxw.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)))) { out.push({ text: "dat", role: "subj" }); continue; }
    if (t.w === "det" && prevwIsBe(toks, i) && (!nxw || toks[i + 1]?.punct)) continue;  // Hvor mange er det?
    if (/^(det|den)$/.test(t.w) && verbSeen && !subj && !t.prepCase && !t.govCase && (!nxw || toks[i + 1]?.punct) && (out.some((o) => o.text === "ale") || toks.slice(0, i).some((x) => x.imperative) || (words[0]?.fixed === "gii" && toks.slice(0, i).some((x) => (x.an || []).some((a) => a.pos === "V" && !/^(være|bli)$/.test(a.base)))))) { out.push({ text: "dan" }); continue; }  // Ikke gjør det! = Ale daga dan!, Hvem har gjort det? = Gii lea dahkan dan?
    if (t.w === "det" && verbSeen && !subj && !words.slice(0, words.indexOf(t)).some((x) => (x.an || []).some((a) => a.pos === "N") && !x.prep && !x.gen && !x.prepCase)) continue;  // Hvordan går det?
    if (t.w === "det" && verbSeen && (!subj || subj === t) && !nxw && (() => { const pw = toks.slice(0, i).reverse().find((x) => !x.punct); return pw && (pw.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)); })()) continue;  // Hele dagen regnet det
    if (t.w === "det" && verbSeen && nxw && nxw.w === "seg") continue;  // lønner det seg = gánnáha
    if ((t.w === "det" || t.w === "den") && verbSeen && (!nxw || !(nxw.an || []).some((a) => a.pos === "N" || a.pos === "A"))) { const pc = t.prepCase || t.govCase; out.push({ text: (pc === "Loc" ? "das" : pc === "Ill" ? "dasa" : pc === "Com" ? "dainna" : "dan") + (t.post ? " " + t.post : "") }); continue; }
    const finiteTok = (x) => x && (((x.kind === "be" || x.kind === "have") && /^(Prs|Prt)$/.test(x.tense)) || x.kind === "modal" || (x.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)));
    const prevw = toks.slice(0, i).reverse().find((x) => !x.punct);
    if (t.w === "det" && (finiteTok(nxw) || (finiteTok(prevw) && verbSeen && out.filter((o) => !o.punct).length >= 2 && (!subj || subj === t)))) continue;  // Det regner / Nå regner det
    if (t.prep && t.govDrop) continue;
    if (t.prep) {
      // Prepositio: seuraavan nominin sija; liikeverbin jälkeen illatiivi
      const tgt0 = toks.slice(i + 1).find((x) => !x.punct);
      const timeN = tgt0 && /^(januar|februar|mars|april|mai|juni|juli|august|september|oktober|november|desember|morgen|kveld|natt|natta|uke|uka|år|sommer|vinter|høst|vår|helga|helgen|jula|påska)$/.test(tgt0.w);
      // løper i skogen, svømmer i elva = -s (paikassa); til/inn i ja på pysyvät ennallaan (25.12.)
      const stay = t.prep === "i" && !timeN && toks.slice(0, i).some((x) => /^(løpe|løper|løp|løpt|svømme|svømmer|svømte|svømt|sykle|sykler|syklet|vandre|vandrer|vandret)$/.test(x.w || "")) && !toks.slice(0, i).some((x) => /^(inn|ut|ned|opp)$/.test(x.w || ""));
      const k = t.prepOverride || NBL_PREP[t.prep][motion && !timeN && !stay ? 1 : 0];
      // Prepositio + dette/det (med dette = dáinna, om det = dan birra)
      { const nx0 = toks[i + 1];
        const nx1 = toks[i + 2];
        if (nx0 && !nx0.punct && /^(dette|denne|det|den)$/.test(nx0.w) && !nx0.demAttr && (!nx1 || nx1.punct || NBL_CLAUSE[nx1.w] !== undefined || nx1.prep || ((nx1.an || []).some((a) => a.pos === "V") && !(nx1.an || []).some((a) => a.pos === "N" || a.pos === "A")))) {
          const near = /^(dette|denne)$/.test(nx0.w), [cs0, post0] = k.split(" ");
          const F = near ? { Loc: "dás", Ill: "dása", Com: "dáinna", Gen: "dán", Acc: "dán", Ess: "dánin", Nom: "dát" } : { Loc: "das", Ill: "dasa", Com: "dainna", Gen: "dan", Acc: "dan", Ess: "dannin", Nom: "dat" };
          nx0.fixed = (F[cs0] || nx0.fixed || "dat") + (post0 ? " " + post0 : ""); nx0.fixedWord = true; nx0.kind = null; nx0.demAttr = false; continue;
        } }
      const j = toks.findIndex((x, n) => n > i && !x.punct && !x.fixed && !x.skip && !x.fixedWord && !x.genMod && !((x.an || []).some((a) => a.pos === "A") && toks[n + 1] && !toks[n + 1].punct && (toks[n + 1].an || []).some((a) => a.pos === "N")) && !(x.gen && toks[n + 1] && !toks[n + 1].punct) && !(/^(neste|forrige|første|siste)$/.test(x.w) && toks[n + 1] && !toks[n + 1].punct) && (x.kind === "pron" || (x.an || []).some((a) => a.pos === "N") || (/^\p{Lu}/u.test(x.raw) && !x.an?.length) || (!x.an?.length && x.w.length >= 7 && !x.kind && !!nblCompound(x.w)) || (!x.an?.length && !x.kind && !x.fixed && nblCandidates(x.w, "N").length > 0)));
      if (j > 0) {
        const [cs, post] = k.split(" ");
        toks[j].prepCase = cs; toks[j].post = post || ""; toks[j].prepFrom = t.prep;
        // Rinnastus: i huset og hagen = viesus ja gárddis (sama sija molemmille)
        const og = toks[j + 1], j2 = j + 2;
        if (og && og.w === "og" && toks[j2] && !toks[j2].punct && (!toks[j2 + 1] || toks[j2 + 1].punct) && (toks[j2].an || []).some((a) => a.pos === "N" && !/Def/.test(a.cell || "")) && toks[j2].an.some((a) => a.pos === "V")) { toks[j2].an = toks[j2].an.filter((a) => a.pos === "N"); toks[j2].kind = null; }
        if (og && og.w === "og" && toks[j2] && !toks[j2].punct && ((toks[j2].an || []).some((a) => a.pos === "N") || toks[j2].kind === "pron")) {
          if (post) { toks[j].post = ""; }
          toks[j2].prepCase = cs; toks[j2].post = post || ""; if (toks[j2].kind === "pron") toks[j2].pcase = "Acc";
        }
        if (toks[j].kind === "pron") toks[j].pcase = "Acc";
        continue;
      }
      if (!/^\d/.test(nxw?.w || "")) continue;  // til å, i ferd med: ei saamen vastinetta
    }
    if (t.kind === "num" && t.numGen) { const NG = { __proto__: null, guokte: "guovtti", golbma: "golmma", njeallje: "njealji", vihtta: "viđa", guhtta: "guđa", čieža: "čieža", gávcci: "gávcci", ovcci: "ovcci", logi: "logi" }; out.push({ text: NG[t.num] || t.num }); continue; }
    if (t.kind === "num") {
      const nx = toks[i + 1];
      if (nx && !nx.punct && (nx.an || []).some((a) => a.pos === "N")) { nx.countGen = t.count > 1; out.push({ text: t.num }); continue; }
      const nx2 = toks[i + 2];  // to små barn = guokte smávva máná
      if (nx && !nx.punct && ((nx.an || []).some((a) => a.pos === "A") || nx.fixedWord || nx.w === "første") && nx2 && !nx2.punct && (nx2.an || []).some((a) => a.pos === "N")) { nx2.countGen = t.count > 1; out.push({ text: t.num }); continue; }
      if (t.count > 1 || !nx || nx.punct) { out.push({ text: t.num }); continue; }  // klokka åtte = diibmu gávcci
    }
    // Verbit
    const finite = (x) => ((x.kind === "be" || x.kind === "have") && /^(Prs|Prt)$/.test(x.tense)) || x.kind === "modal" || (x.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell));
    const nxFin = nxw && (nxw.kind === "be" || nxw.kind === "have" || nxw.kind === "modal" || ((nxw.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)) && !(nxw.an || []).some((a) => a.pos === "N")));
    if ((!verbSeen || t.kind === "modal") && finite(t) && !(t.an || []).some((a) => a.pos === "N" && t.prep) && !((t.an || []).some((a) => a.pos === "N") && prevwIsBe(toks, i)) && !((t.an || []).some((a) => a.pos === "N") && ((nblNounSlot(toks, i) && !(nxw?.kind === "pron" && nxw.pcase === "Nom" && (t.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)))) || nxFin))) {
      verbSeen = true; firstVerb = out.length;
      const tense = t.tense || (t.an.find((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)) || {}).cell || "Prs";
      const p = personOf();
      // har + partisiippi = perfekti; har + substantiivi = omistus
      if (t.kind === "have") {
        const rest = toks.slice(i + 1).filter((x) => !x.punct && x.kind !== "neg");
        const prf = rest.find((x) => (x.an || []).some((a) => a.pos === "V" && (a.cell === "PrfPrc" || (a.cell === "Prt" && /(et|a)$/.test(x.w)))));
        if (prf && !(prf.an || []).some((a) => a.cell === "PrfPrc")) prf.an = prf.an.map((a) => a.pos === "V" && a.cell === "Prt" ? { ...a, cell: "PrfPrc" } : a);
        const pi = prf ? rest.indexOf(prf) : -1;
        // har hatt + substantiivi = omistuksen perfekti (Han har hatt en hund = Sus lea leamaš beana)
        if (prf && /^(hatt|had)$/.test(prf.w) && pi <= 2 && rest.slice(pi + 1).some((x) => (x.an || []).some((a) => a.pos === "N")) && !rest.slice(pi + 1).some((x) => (x.an || []).some((a) => a.pos === "V" && a.cell === "PrfPrc") && !(x.an || []).some((a) => a.pos === "N" || a.pos === "A"))) {
          const subjOut = out.findLast((o) => o.role === "subj");
          if (subjOut && subj) subjOut.text = subjOut.text === "buohkat" ? "buohkain" : NBL_SME_PRON[person].Loc;
          else if (out.length) { const n = out.findLast((o) => o.noun); if (n && n.id) n.text = nblForm(n.id, n.num + "+Loc") || n.text; }
          const firstN = rest.slice(pi + 1).find((x) => (x.an || []).some((a) => a.pos === "N"));
          const pl = rest.some((x) => x.kind === "num" && x.count > 1) || (!!firstN && nblPlural(firstN));
          if (neg) out.push({ text: "ii", neghave: true }, { text: "leat" }); else out.push({ text: NBL_LEAT[tense][pl ? "Pl3" : "Sg3"] });
          out.push({ text: "leamaš" }); prf.skip = true; prf.an = []; prf.fixed = ""; prf.fixedWord = true;
          if (subj && toks.indexOf(subj) > i) subj.habitive = true;
          t.haveRole = true; haveIdx = i; continue;
        }
        const advStart = rest[0] && (rest[0].prep || rest[0].fixedWord || (rest[0].fixed && !rest[0].kind)) && !rest[0].article && rest[0].kind !== "num";
        if (prf && (pi <= 2 || pi === 3 && nm2 || (pi <= 7 && advStart && !rest.slice(0, pi).some((x) => x.w === "som" || NBL_CLAUSE[x.w] !== undefined || (x.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)) && !(x.an || []).some((a) => a.pos === "N"))))) {
          if (neg) out.push({ text: NBL_NEG[p] }, { text: tense === "Prt" ? (NBL_COND ? "livčče" : "lean") : "leat", dropped: true });
          else out.push({ text: NBL_LEAT[tense][p] });
          prf.prfOnly = true; continue;
        }
        // Omistus: subjekti lokatiiviin, leat yksikkö/monikko omistettavan mukaan
        const subjOut = out.findLast((o) => o.role === "subj");
        if (subjOut && subj) subjOut.text = subjOut.text === "buohkat" ? "buohkain" : NBL_SME_PRON[person][ "Loc"];
        else if (out.length && !(subj && toks.indexOf(subj) > i && question) && !toks.slice(0, i).some((x) => x.fixed && /^(galle|man ollu|mii|maid|gii|gos)$/.test(x.fixed) || /^(hva|hvem|hvor|hvor mange|hvor mye)$/.test(x.w))) { const n = out.findLast((o) => o.noun); if (n && n.id) n.text = nblForm(n.id, n.num + "+Loc") || n.text; }
        const firstN = rest.find((x) => !x.haveOwner && (x.an || []).some((a) => a.pos === "N"));
        const pl = rest.some((x) => x.kind === "num" && x.count > 1) || (!!firstN && (nblPlural(firstN) || !!firstN.forcePl));  // Jeg har dyr = Mus leat eallit
        if (neg) out.push({ text: "ii", neghave: true }, { text: tense === "Prt" ? (NBL_COND ? "livčče" : "lean") : "leat" }); else out.push({ text: NBL_LEAT[tense][pl ? "Pl3" : "Sg3"] });
        if (subj && toks.indexOf(subj) > i) subj.habitive = true;  // Har du ...? = Leago dus ...?
        t.haveRole = true; haveIdx = i; continue;
      }
      if (t.kind === "be" && !subj && p === "Sg3" && (() => { const a1 = toks.slice(i + 1).find((x) => !x.punct && x.kind !== "neg" && !x.fixedWord); if (a1 && (a1.an || []).some((a) => a.pos === "A") && !(a1.an || []).some((a) => a.pos === "N") && !(toks[toks.indexOf(a1) + 1] && (toks[toks.indexOf(a1) + 1].an || []).some((a) => a.pos === "N"))) return false; const n = toks.slice(i + 1).find((x) => !x.punct && (x.prep || (x.an || []).some((a) => a.pos === "N"))); return !!n && !n.prep && nblPlural(n); })()
          && words.slice(0, words.indexOf(t)).every((x) => /^(dette|det|dét|disse|her|der)$/.test(x.w))) { out.push({ text: neg ? NBL_NEG.Pl3 : NBL_LEAT[tense].Pl3 }); if (neg) out.push({ text: "leat" }); continue; }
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
      if (t.kind === "be" && nxw && nxw.w === "redd") {
        const id = nblCandidatesSme("ballat"); nxw.skip = true;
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
        const predA = nx0 && nx0.w !== "det" && (nx0.an || []).some((a) => a.pos === "A") && !(nx0.an || []).some((a) => a.pos === "N") && !(toks[i + 2 + k0] && (toks[i + 2 + k0].an || []).some((a) => a.pos === "N"));
        if (after && !predA) {
          const n = after.find((x) => !x.punct && ((x.an || []).some((a) => a.pos === "N") || (!x.an?.length && x.w.length >= 7)) && !x.prep && !(toks[toks.indexOf(x) - 1] && toks[toks.indexOf(x) - 1].prep));
          const cpN = n && !n.an?.length ? nblCompound(n.w) : null;
          const idx = n ? after.indexOf(n) : -1;
          const coord = n && after[idx + 1]?.w === "og" && (after[idx + 2]?.an || []).some((a) => a.pos === "N");
          if (n && (nblPlural(cpN ? { an: cpN.an } : n) || coord || n.forcePl)) { out.push({ text: neg ? NBL_NEG.Pl3 : NBL_LEAT[tense].Pl3 }); if (neg) out.push({ text: "leat" }); continue; }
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
          const ha = r[0] && r[0].kind === "have" && r[0].w === "ha" ? r[0] : null;
          if (ha && !r.slice(1, 4).some((x) => (x.an || []).some((a) => a.pos === "V" && a.cell === "PrfPrc")) && r[1] && !r[1].punct && !/^(lyst|det|råd|vondt|godt|travelt)$/.test(r[1].w) && t.modal !== "háliidit") {
            const subjOut = out.findLast((o) => o.role === "subj");
            const firstN = r.slice(1).find((x) => (x.an || []).some((a) => a.pos === "N"));
            const pl = r.slice(1).some((x) => x.kind === "num" && x.count > 1) || (!!firstN && nblPlural(firstN));
            if (subjOut && subj && toks.indexOf(subj) < i) { subjOut.text = subjOut.text === "buohkat" ? "buohkain" : NBL_SME_PRON[person].Loc; pm = pl ? "Pl3" : "Sg3"; habit = true; }
            else if (!subj) { for (const n of out.filter((o) => o.noun && o.id && o.text === nblForm(o.id, o.num + "+Nom"))) { n.text = nblForm(n.id, n.num + "+Loc") || n.text; pm = pl ? "Pl3" : "Sg3"; habit = true; } }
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
        const c2 = nx2 && nx2.w === "lei" && !toks[toks.indexOf(nx2) + 1]?.w?.match(/^(deg|meg|seg)$/) ? { id: nblCandidatesSme("dolkat"), sme_lemma: "dolkat", pos: "V" } : nx2 && nx2.w === "født" ? { id: nblCandidatesSme("riegádit"), sme_lemma: "riegádit", pos: "V" } : nx2 && (/^ferdige?$/.test(nx2.w) || (!(nx2.an || []).some((a) => a.pos === "V" && a.cell === "PrfPrc") && !(nx2.an || []).some((a) => a.pos === "N" || a.pos === "A"))) && nblCandidates(nx2.w, null)[0];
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
        const xw = REFL[x.w] && /^(sette|legge|glede|vaske|forundre|skynde|kle|barbere|gifte|kjede|bekymre|hvile|lene|gjemme|snu|bøye|strekke)$/.test(pk.a.base) && (sbjW === REFL[x.w] || toks.slice(i + 1, k).some((y) => y.w === REFL[x.w])) ? "seg" : x.w;
        if (!NBL_PARTICLES.has(xw)) continue;
        const x2 = toks[k + 1] && !toks[k + 1].punct ? toks[k + 1] : null;
        // Kommer du på søndag? = aika, ei ilmaus (komme på = fihttet, muistaa)
        if (xw === "på" && x2 && /^(man|tirs|ons|tors|fre|lør|søn)dag(er|en)?$|^(kvelden|morgenen|ettermiddagen|formiddagen|natta|natten|dagen|vinteren|sommeren|våren|høsten|julaften|nyttårsaften)$/.test(x2.w)) break;
        // komme til møtet, komme på skolen = boahtit + illatiivi (ei beassat, fihttet)
        if (pk.a.base === "komme" && x2 && (xw === "til" && x2.w !== "å" || xw === "på" && /^(skolen|skole|jobb|jobben|arbeid|arbeidet|besøk|møtet|møte|kafe|kafeen|festen|fest|kurset|kurs|butikken)$/.test(x2.w))) { const id = nblCandidatesSme("boahtit"); if (id) pk = { a: pk.a, c: { id, sme_lemma: "boahtit", pos: "V" } }; break; }
        const c3 = x2 && nblCandidates(`${pk.a.base} ${xw} ${x2.w}`, "V")[0];
        if (c3) { pk = { a: pk.a, c: c3 }; x.skip = true; x2.skip = true; x2.prepCase = null; break; }
        const c = nblCandidates(`${pk.a.base} ${xw}`, "V")[0];
        if (c) { pk = { a: pk.a, c }; x.skip = true; if (x.prep) { const j = toks.findIndex((y, m) => m > k && y.prepCase); if (j > 0) { toks[j].prepCase = null; toks[j].post = ""; } } }
        break;
      }
      if (pk.a.base === "bruke" && toks[i + 1]?.w === "å") { const id = nblCandidatesSme("lávet"); if (id) { pk = { a: pk.a, c: { id, sme_lemma: "lávet", pos: "V" } }; t.chosen = pk.c; } }
      if (NBL_VERB_PREF[pk.a.base] && !nblOwnPick(t, pk) && !(pk.a.base === "trenge" && toks.slice(i + 1, i + 4).some((x) => /^(seg|gjennom|inn|fram|frem|igjennom)$/.test(x.w || "")))) {
        const sbj = toks.slice(0, i).reverse().find((x) => !x.punct && (x.an || []).some((a) => a.pos === "N"));
        const want = pk.a.base === "ringe" && sbj && /^(mobil|telefon|klokk|bjell|kirkeklokk|vekkerklokk)/.test(sbj.w) ? "čuodjat" : NBL_VERB_PREF[pk.a.base], c = nblCandidates(pk.a.base, "V").find((r) => r.sme_lemma === want) || (nblCandidatesSme(want) ? { id: nblCandidatesSme(want), sme_lemma: want, pos: "V" } : null);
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
        form = pf || nblForm(pk.c.id, `Ind+${tense}+Pl3`);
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
    let vAn = (t.an || []).find((a) => a.pos === "V" && /^(Inf|PrfPrc)$/.test(a.cell));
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
        if (!t.phrasal3) { const x = toks.slice(i + 1).find((y) => !y.punct && !(y.kind === "pron" && y.pcase === "Acc" && /^(deg|dere)$/.test(y.w)));
          if (x && NBL_PARTICLES.has(x.w)) { const c = nblCandidates(`${imp.base} ${x.w}`, "V").find((r) => r.pos === "V"); if (c) { pk = { a: imp, c }; x.skip = true; x.prep = null; t.chosen = c; const rf = toks.slice(i + 1, toks.indexOf(x)).find((y) => y.kind === "pron" && /^(deg|dere)$/.test(y.w)); if (rf) rf.skip = true; } } } }
      if (pk) { pk = nblOwn(t, nblTransFix(pk, toks, i, false)); t.chosen = pk.c; nblGovern(pk.c.sme_lemma, toks, i); motion = NBL_MOTION.has(pk.a.base) || pk.c.sme_lemma === "bidjat"; t.imperative = true;
        // Kieltävä käsky: Glem ikke å ringe, Kjør ikke så fort, Bry deg ikke = Ale vajálduhte, Ale vuoje (kielto katosi ennen 25.12.)
        const ng = toks.slice(i + 1, i + 3).find((y, q) => y.kind === "neg" && !y.fixed && !y.skip && (q === 0 || /^(deg|dere|meg|den|det)$/.test(toks[i + 1].w)));
        if (ng) { ng.skip = true; out.push({ text: "ale" }); }
        out.push({ text: ng && nblForm(pk.c.id, "Imprt+ConNeg") || nblForm(pk.c.id, "Imprt+Sg2") || pk.c.sme_lemma }); continue; }
    }
    // Nominit
    const predicative = prevwIsBe(toks, i) || (i >= 2 && toks[i - 1].kind === "pron" && toks[i - 1].pcase === "Nom" && toks[i - 2].kind === "be") || (i >= 2 && toks[i - 1].w === "det" && toks[i - 2].kind === "be") || (/^(blir|ble|bli|blitt)$/.test(toks.slice(0, i).reverse().find((x) => !x.punct)?.w || "") && (t.an || []).some((a) => a.pos === "A" && a.cell === "Comp")) || (toks.slice(0, i).reverse().find((x) => !x.punct)?.w === "ikke" && toks.slice(0, i).some((x) => x.kind === "be"));
    const nxN = toks[i + 1] && !toks[i + 1].punct && (toks[i + 1].an || []).some((a) => a.pos === "N");
    // Hakasulkeisiin jäävä tuntematon sana on useimmiten substantiivi (ny kvadrokopter = ođđa [kvadrokopter])
    const nu = toks[i + 1], nxU = !!nu && !predicative && !nu.punct && !nu.kind && !nu.fixed && !nu.skip && !(nu.an || []).length && /^\p{L}{3,}$/u.test(nu.raw || "") && !nblCandidates(nu.w).length;
    const nAn = ((predicative || nxN || nxU) && (t.an || []).find((a) => a.pos === "A")) || (t.an || []).find((a) => a.pos === "N" && a.base === t.w) || (t.an || []).find((a) => a.pos === "N") || (t.an || []).find((a) => a.pos === "A");
    if (nAn || !t.an?.length) {
      const nx = toks[i + 1];
      const attr = nAn && nAn.pos === "A" && nx && !nx.punct && ((nx.an || []).some((a) => a.pos === "N") || (!(nx.an || []).length && nx.w.length >= 7 && !!nblCompound(nx.w)) || nxU);
      // Komparatiivi ja superlatiivi (bedre = buoret, største = stuorámus)
      const cmp = (t.an || []).find((a) => a.pos === "A" && /^(Comp|Sup)/.test(a.cell || "")) || (attr && { __proto__: null, beste: { base: "god", pos: "A", cell: "Superl" }, verste: { base: "dårlig", pos: "A", cell: "Superl" } }[t.w]);
      const pw = toks.slice(0, i).filter((x) => !x.punct).slice(-2), denSup = cmp && /^Sup/.test(cmp.cell) && !attr && pw.length === 2 && /^(den|det|de|§?\+?the)$/.test(pw[1].w) && pw[0].kind === "be";  // Hun er den eldste = boarrásamos
      if (cmp && (predicative || attr || denSup || nx?.w === "enn" || /^(enda|mye|litt|stadig|aller)$/.test(toks[i - 1]?.w || ""))) {
        const pk2 = nblPick({ ...t, w: cmp.base, an: [{ ...cmp, cell: "Pos" }] }, "A");
        const f = pk2 && nblForm(pk2.c.id, (/^Sup/.test(cmp.cell) ? "Superl" : "Comp") + (attr ? "+Attr" : "+Sg+Nom"));
        if (f) { t.cands = pk2.c ? [pk2.c] : []; t.chosen = pk2.c; out.push({ text: f }); continue; }
      }
      const tt = nAn && nAn.pos === "N" && nAn.base === t.w && (t.an || []).length > 1 ? { ...t, an: [nAn] } : t;
      const pk = nblPick(tt, nAn ? nAn.pos : null);
      if (tt !== t) { t.cands = tt.cands; t.chosen = tt.chosen; }
      if (!pk && /^\p{Lu}/u.test(t.raw)) {
        const nm = nblCandidates(t.raw, "N")[0];
        const f = nm && t.prepCase && nblForm(nm.id, "Sg+" + t.prepCase);
        out.push({ text: (f || (nm ? nm.sme_lemma : t.raw)) + (t.post ? " " + t.post : ""), noun: true }); continue;
      }
      if (!pk) { out.push({ text: `[${t.raw}]` }); continue; }
      if (attr) { out.push({ text: nblForm(pk.c.id, "Attr") || LAUSE_ATTR[pk.c.sme_lemma] || pk.c.sme_lemma }); continue; }
      if (pk.c.pos !== "N" && pk.c.pos !== "A") { if (pk.c.pos === "V" || ((t.an || []).length && (t.an || []).every((a) => a.pos === "V"))) t.infOut = true; out.push({ text: pk.c.sme_lemma }); continue; }
      const pnum = toks.slice(0, i).reverse().find((x) => !x.punct && !x.skip);
      const num = pnum && pnum.kind === "num" && pnum.count > 1 ? "Sg" : t.forcePl || /^Pl/.test(pk.a.cell || "") ? "Pl" : "Sg";
      const pn = t.prepFrom && NBL_PREP_NOUN[`${t.prepFrom}|${pk.c.sme_lemma}`];
      if (!pn && t.prepFrom === "på" && /giella$/.test(pk.c.sme_lemma) && !t.lockCase) { t.prepCase = "Ill"; t.post = ""; t.pnDone = true; }
      if (pn && !t.lockCase) { const [c2, p2] = pn.split(" "); t.prepCase = c2; t.post = p2 || ""; t.pnDone = true; }
      if (!t.pnDone && t.prepFrom === "på" && (t.prepCase === "Loc" || t.prepCase === "Ill") && !t.post && !/place/.test(pk.c.sem || "") && NBL_ON_TOP.test(pk.c.sme_lemma)) { t.post = t.prepCase === "Ill" ? "ala" : "alde"; t.prepCase = "Gen"; }
      const lastV = toks.slice(0, i).reverse().find((x) => !x.punct && (x.kind === "be" || x.kind === "have" || (x.an || []).some((a) => a.pos === "V") && !x.fixed && x.kind !== "modal" && !x.article && !x.skip && !(x.prepCase || x.gen)));
      const afterBe = !!lastV && lastV.kind === "be";
      let cs = t.subjQ ? "Nom" : t.gen ? "Gen" : t.prepCase || t.govCase || (t.subjAfter ? "Nom" : null) || (!verbSeen && toks.slice(0, i).some((x) => x.infOut) ? "Acc" : null) || (toks.slice(0, i).some((x) => x.progV) ? "Acc" : null) || (verbSeen && lastV && !afterBe && !t.haveRole && (haveIdx < 0 || (toks.indexOf(lastV) > haveIdx && lastV.kind !== "have" && lastV.kind !== "modal")) ? "Acc" : null) || (verbSeen && !t.haveRole && haveIdx < 0 && !toks.slice(0, i).some((x) => x.kind === "be") ? "Acc" : "Nom");
      if (t.countGen && (cs === "Nom" || cs === "Acc")) { out.push({ text: (nblForm(pk.c.id, "Sg+Gen") || pk.c.sme_lemma).replace(/^buoremus/, t.supStem || "buoremus"), noun: true, id: pk.c.id, num: "Sg" }); continue; }
      if (pk.c.pos === "A" && cs === "Acc") cs = "Nom";
      // Predikatiivi monikollisen subjektin kanssa: Barna er store = Mánát leat stuorrát
      const plSubj = /^(Pl|Du)/.test(person || "");
      if (pk.c.pos === "A" && predicative && plSubj && cs === "Nom") {
        // Barna er små / tunge = smávvát, lossadat (ei vertailumuodon sana smávit, losit); trætte, tired = váiban (ei taivu)
        const po = { __proto__: null, "smávit": "smávis", losit: "lossat" }[pk.c.sme_lemma], pi = po && all("SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = 'A'", [po])[0]?.id;
        const f2 = pk.c.sme_lemma === "váiban" ? "váiban" : nblForm(pi || pk.c.id, "Pl+Nom"); if (f2) { out.push({ text: f2, noun: true, id: pk.c.id, num: "Pl" }); continue; } }
      const f = (pk.mod ? pk.mod.toLowerCase() : "") + ((cs === "Ess" && nblForm(pk.c.id, "Ess")) || nblForm(pk.c.id, `${num}+${cs}`) || nblForm(pk.c.id, `Sg+${cs}`) || nblForm(pk.c.id, `Pl+${cs}`) || pk.c.sme_lemma);
      out.push({ text: (t.supStem ? f.replace(/^buoremus/, t.supStem) : f) + (t.post ? " " + t.post : ""), noun: true, id: pk.c.id, num, sem: pk.c.sem });
      for (let q = out.length - 2; q >= 0 && q >= out.length - 3; q--) if (out[q].dem) {
        out[q].text = num === "Pl" ? ({ __proto__: null, Nom: "dát", Acc: "dáid", Gen: "dáid", Loc: "dáin", Com: "dáiguin", Ill: "dáidda" }[cs] || "dát")
          : (cs === "Nom" ? "dát" : "dán");
        if (out[q].far) out[q].text = num === "Pl" ? ({ __proto__: null, Nom: "dat", Acc: "daid", Gen: "daid", Loc: "dain", Com: "daiguin", Ill: "daidda" }[cs] || "dat")
          : (cs === "Nom" ? "dat" : "dan");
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
  if (question && firstVerb === 0 && out[0] && !out[0].punct) out[0].text += "go";
  let s = "";
  for (const o of out) {
    if (o.punct) { s += /^[.,;:!?)]/.test(o.punct) ? o.punct : " " + o.punct; continue; }
    if (o.text) s += (s ? " " : "") + o.text;
  }
  s = s.replace(/\s+/g, " ").trim().replace(/(?<!\p{L})([Bb])uorre (?=ođđasa?(at|iid)(?!\p{L}))/gu, (m, b, e) => `${b}${e === "at" ? "uorit" : "uriid"} `);  // good news = buorit ođđasat
  return s.charAt(0).toUpperCase() + s.slice(1);
}
const nblPlural = (x) => { const n = (x.an || []).filter((a) => a.pos === "N"); return n.length > 0 && n.every((a) => /^Pl/.test(a.cell)); };
// Edeltävä sana estää verbitulkinnan: luvun, preposition, omistus- tai osoittavan pronominin tai artikkelin jälkeen substantiivi
function nblNounSlot(toks, i) {
  const p = toks.slice(0, i).reverse().find((x) => !x.punct);
  const pp = p && toks[toks.indexOf(p) - 1];
  if (p && p.kind === "poss" && pp && !pp.punct && (pp.an || []).some((a) => a.pos === "N" && /Def/.test(a.cell || ""))) return false;  // Mora mi bor: ei substantiivipaikka
  if (p && !p.punct && (p.an || []).some((a) => a.pos === "A") && !(p.an || []).some((a) => a.pos === "V" || a.pos === "N")) return true;  // månedlige møter: adjektiivin jälkeen substantiivi
  return !!p && (p.kind === "num" || !!p.prep || p.kind === "poss" || p.kind === "dem" || p.article || /^(en|ei|et|dette|denne|disse|mange|noen|hver|hvert|siste|første|neste|forrige|ny|nye|god|gode|stor|store)$/.test(p.w) && !p.kind);
}
function prevwIsBe(toks, i) { const p = toks.slice(0, i).reverse().find((x) => !x.punct && !/^(veldig|svært|ganske|så|godt|for|altfor|helt|ikke|også|nok|litt)$/.test(x.w)); return !!p && p.kind === "be"; }  // Vi er veldig glade = Mii leat hui ilolaččat
// Lisärektiot Lauseeseen: ro båten = sugadit fatnasiin, kjøre bil = vuodjit biillain
const NBL_GOV_EXTRA = { __proto__: null, geahččat: ["Ill", /^(se|ser|så|sett|sjå)$/, "på", "P", true], geahčastit: ["Ill", /^(se|ser|så|sett|sjå|kikke|kikket|kikker)$/, "på", "P", true], deaivvadit: ["Com", /^møt/, "", "", true], riŋget: ["Ill", null, ""], jurddašit: ["Gen birra", null, "på"], sugadit: ["Com", null, "", "N"], suhkat: ["Com", null, "", "N"], vuodjit: ["Com", null, "", "N"], jápmit: ["Ill", null, "av"], ballat: ["Loc", null, "for"], dolkat: ["Loc", null, "av"], illudit: ["Ill", null, "til"], beroštit: ["Loc", null, "om"] };
// Verbin rektio (app.js NOB_GOV: liikot + illatiivi, vuordit + akkusatiivi; norjan oma prepositio pois)
function nblGovern(lemma, toks, i) {
  const ex = NBL_GOV_EXTRA[lemma];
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
    if (x.kind === "pron" && k === i + 1 && (x.w === "seg" || (/^(meg|deg|oss|dere)$/.test(x.w) && toks.slice(0, i).some((y) => y.kind === "pron" && y.pcase === "Nom" && y.person === x.person)))) continue;  // refleksiivi
    if ((x.kind === "pron" && x.pcase === "Acc") || x.allPron) { x.prepCase = cs; x.govPron = true; if (gpost) x.post = gpost; return; }
    { const F = x.fixedWord && !x.demAttr && !gpost && ({ __proto__: null, dán: { Ill: "dása", Loc: "dás", Com: "dáinna" }, dáid: { Ill: "dáidda", Loc: "dáin", Com: "dáiguin" } })[x.fixed]; if (F && F[cs]) { x.fixed = F[cs]; return; } }  // liker ikke dette = in liiko dása
    if (/^(det|den|dette)$/.test(x.w)) { x.govCase = cs; if (gpost) x.post = gpost; return; }
    if (x.gen) continue;  // genetiiviattribuutti: rektio pääsanalle
    if ((x.an || []).some((a) => a.pos === "A") && toks[k + 1] && !toks[k + 1].punct && (toks[k + 1].an || []).some((a) => a.pos === "N")) continue;  // attribuutti
    if ((x.an || []).some((a) => a.pos === "N") || (!x.an?.length && x.w.length >= 7)) {
      if (lemma === "jearrat" && /^(§\+?)?(spørsmål|spørsmålet|spørsmålene|question|questions)$/.test(x.w)) return;  // jearai gažaldaga (kysymys objektina, ei lokatiivi)
      if (!x.prepCase || x.govDropTarget || (gpost && x.prepFrom === prep)) { x.govCase = cs; if (gpost) { x.prepCase = cs; x.post = gpost; } }
      const og = toks[k + 1], y = toks[k + 2];  // rinnastus: kaffe og te = gáfii ja deajii
      if (og && /^(og|eller)$/.test(og.w) && y && !y.punct && (y.an || []).some((a) => a.pos === "N") && !y.prepCase) { y.govCase = cs; if (gpost && x.post) { x.post = ""; y.prepCase = cs; y.post = gpost; } }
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
    const k2 = `${b} ${r[0].w} ${r[1].w}`, lem = FORCE[k2], id = lem && !/ /.test(lem) && nblCandidatesSme(lem);
    if (id) { r.forEach((x) => { x.skip = true; x.prep = null; x.fixed = ""; x.fixedWord = true; }); t.phrasal3 = true; const nx = toks[toks.indexOf(r[1]) + 1]; if (nx && /^(for|med)$/.test(nx.w)) { nx.skip = true; nx.prep = null; nx.fixed = ""; nx.fixedWord = true; const n2 = toks[toks.indexOf(nx) + 1]; if (n2 && lem === "láhčit") { n2.prepCase = "Ill"; n2.lockCase = true; } }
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
    const obj = rest.some((x) => !/^(klokka|klokken|kl)$/.test(x.w || "") && !x.subjAfter && !x.prepCase && !x.prep && !x.fixedWord && ((x.an || []).some((a) => a.pos === "N") || (!(x.an || []).length && x.w.length >= 6) || (x.kind === "pron" && x.pcase === "Acc") || x.kind === "dem" || /^(det|den|dem|dette|denne)$/.test(x.w) || x.w === "å"));
    const afterPrep = rest.some((x, n) => n > 0 && rest[n - 1].prep);
    if (!obj || (rest.length && rest.every((x) => x.subjAfter || x.prep || x.fixedWord || (rest[rest.indexOf(x) - 1] || {}).prep))) { const id = nblCandidatesSme(il); if (id && !afterPrep || id && !obj) return { ...pk, c: { id, sme_lemma: il, pos: "V" } }; }
    return pk;
  }
  if (pk && pk.c.sme_lemma === "čuojahit" && /^ring/.test(toks[i]?.w || "")) {  // ringte mora si = riŋgii iežas etnii
    const nx = toks.slice(i + 1).find((x) => !x.punct && x.kind !== "neg" && !(x.kind === "pron" && x.pcase === "Nom"));
    const hum = nx && ((nx.kind === "pron" && nx.pcase === "Acc") || nx.kind === "poss" || nx.fixed === "iežas" || (() => { const c = (nx.an || []).find((a) => a.pos === "N"); const cc = c && nblCandidates(c.base, "N")[0]; return cc && NBL_HUMAN.test(cc.sme_lemma); })());
    if (hum) { const id = nblCandidatesSme("riŋget"); if (id) return { ...pk, c: { id, sme_lemma: "riŋget", pos: "V" } }; }
    return pk;
  }
  if (pk && pk.c.sme_lemma === "sámástit") {  // snakker svensk = hállat ruoŧagiela (sámástit = puhua saamea)
    const nx = toks.slice(i + 1).find((x) => !x.punct && x.kind !== "neg" && !(x.kind === "pron" && x.pcase === "Nom") && !x.fixedWord);
    if (nx && ((!nx.prep && ((nx.an || []).some((a) => a.pos === "N") || nx.smeId)) || /^(med|om|til)( |$)/.test(nx.w) || (nx.kind === "pron" && nx.pcase === "Acc"))) { const id = nblCandidatesSme("hállat"); if (id) return { ...pk, c: { id, sme_lemma: "hállat", pos: "V" } }; }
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
const NBL_CLAUSE = { __proto__: null, "selv om": "vaikko", "slik at": "nu ahte", "for at": "vai", "etter at": "maŋŋelgo", "så snart": "nu jođánit go", "på grunn av at": "danin go", hva: "mii", hvem: "gii", hvor: "gos", hvordan: "mo", hvorfor: "manne", hvilken: "guhte", men: "muhto", fordi: "danin go", at: "ahte", som: "mii", når: "go", hvis: "jus", xxdassago: "dassážii go", da: "go", mens: "dan botta go", før: "ovdal go", og: "ja" };
// Rinnasteiset verbit ja tekijät: kumpikin osa käännetään omana lauseenaan ja liitetään (25.12.2026). Käytössä norjassa ja
// englannissa. Spiser eller drikker du? = Boratgo don vai jugatgo?; Hun spiser eller drikker ikke = Son ii bora iige juga;
// Verken han eller jeg kom = Ii son inge mun boahtán (suomen moottorin tulos samasta lauseesta)
const NBL_NPX = "(?:jeg|du|han|hun|vi|dere|de|(?:min|mitt|mine|din|ditt|dine|hans|hennes|vår|vårt|våre|deres) \\p{L}+|\\p{Lu}\\p{L}+|\\p{L}+(?:en|et|a|ene))";
const NBL_NPE = "(?:i|you|he|she|it|we|they|(?:the|my|your|his|her|our|their) \\p{L}+|\\p{Lu}\\p{L}+)";
const NBL_NEGW = "in|it|ii|ean|eahppi|eaba|eat|ehpet|eai", NBL_PRW = "mun|don|son|mii|dii|sii|moai|doai|soai";
// Kaksi päälausetta nimisin tekijöin ja sivulause, jonka tekijä on nimi (B170-051, -036): Far lagde mat og mor vasket opp = Áhčči
// dagai biepmu ja eadni basai lihtiid; Jeg vet at Máhtte er syk = … ahte Máhtte lea … Osat käännetään erikseen
function nblTwoMain(text, eng, T) {
  const m = /^\s*([^.!?]+?)\s*(\.|!)?\s*$/u.exec(String(text || "")); if (!m || /[,;:–]/.test(m[1])) return null;
  const forms = (w) => (eng ? enlForms("§" + w.toLowerCase()) : nblForms(w.toLowerCase())), fin = (w) => /^(er|var|har|hadde|is|was|has|had|kan|can|vil|will)$/i.test(w || "") || forms(w || "").some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell));
  const run = (a, b, link) => { const A = String(T(a) || ""), wa = lauseNbLast, B = String(T(b) || ""); if (!A || !B || /\[/.test(A + B)) return null; lauseNbLast = [...wa, ...lauseNbLast];
    const keep = /^\p{Lu}/u.test(b) && lauseNameId(b.split(" ")[0]); return `${A.replace(/[.!?]+$/, "")} ${link} ${keep ? B.replace(/[.!?]+$/, "") : B.charAt(0).toLowerCase() + B.slice(1).replace(/[.!?]+$/, "")}${m[2] || ""}`; };
  let k = (eng ? /^(.*(?:know|knows|knew|think|thinks|thought|believe|believes|said|say|says|heard|hear|hope|see|saw)) that (\p{Lu}\p{Ll}+) (.+)$/u : /^(.*(?<!\p{L})(?:vet|visste|tror|trodde|sier|sa|hører|hørte|håper|ser|så|mener|synes)(?: ikke)?) at (\p{Lu}\p{Ll}+) (.+)$/u).exec(m[1]);
  if (k && lauseNameId(k[2]) && fin(k[3].split(" ")[0])) return run(k[1], `${k[2]} ${k[3]}`, "ahte");
  const KIN = eng ? "(?:(?:the|my|your|his|her|our|their) )?(?:mother|father|brother|sister|grandmother|grandfather|son|daughter|boy|girl|man|woman|child|children|dog|cat|teacher)" : "(?:mor|far|bror|søster|bestemor|bestefar|sønnen|dattera|gutten|jenta|mannen|kvinnen|kona|barnet|barna|hunden|katten|læreren)(?: (?:min|din|hans|hennes|vår))?";
  k = new RegExp(`^(\\p{L}+(?: \\p{L}+){1,7}) ${eng ? "and" : "og"} (${KIN}|\\p{Lu}\\p{Ll}+) (\\p{Ll}+)( .+)?$`, "u").exec(m[1]);
  if (k && fin(k[3]) && !/(?<!\p{L})(at|som|hvis|når|om|fordi|mens|da|that|if|when|who|which|because|while|see|saw|hear|heard|let|between|mellom|both|både)(?!\p{L})/iu.test(eng ? m[1].replace(/\bat\b/g, "") : m[1]) && k[1].split(" ").slice(1, 4).some(fin) && (/^\p{Ll}/u.test(k[2]) || lauseNameId(k[2]))) return run(k[1], `${k[2]} ${k[3]}${k[4] || ""}`, "ja");
  return null;
}
function nblCoord(text, eng, T) {
  const m = /^\s*([^.!?]+?)\s*([.!?]*)\s*$/u.exec(String(text || "")); if (!m || !(eng ? /\b(or|nor)\b/i : /(?<!\p{L})eller(?!\p{L})/iu).test(m[1])) return null;
  const b = m[1].replace(/[’]/g, "'").replace(/\bdon't\b/gi, "do not").replace(/\bdoesn't\b/gi, "does not").replace(/\bdidn't\b/gi, "did not"), end = m[2], q = /\?/.test(end);
  const X = (s) => new RegExp("^" + s + "$", "iu").exec(b), N = eng ? NBL_NPE : NBL_NPX, words = [];
  const tr = (s) => { const r = String(T(s) || ""); words.push(...lauseNbLast); return r; }, done = (s) => { lauseNbLast = words; return s.charAt(0).toUpperCase() + s.slice(1) + (end || ""); };
  const verb = (w, re) => (eng ? enlForms("§" + w.toLowerCase()) : nblForms(w.toLowerCase())).some((a) => a.pos === "V" && re.test(a.cell)), V = eng ? /^(Inf|Prs|Imp)/ : /^(Prs|Prt)$/;
  const bare = (s) => s.replace(/[.!?]+\s*$/, ""), ok = (...a) => a.every((s) => s && !/\[/.test(s));
  let k;
  if (q) {
    k = eng ? X(`(do|does|did|will) (${N}) (\\p{L}+) or (\\p{L}+)( .+)?`) || X(`(are|is|am|were|was) (${N}) (\\p{L}+ing) or (\\p{L}+ing)( .+)?`) : X(`(\\p{L}+) eller (\\p{L}+) (${N})( .+)?`);
    if (!k) return null;
    const [v1, v2, s, rest] = eng ? [k[3], k[4], k[2], k[5] || ""] : [k[1], k[2], k[3], k[4] || ""];
    if (!(eng && /ing$/.test(v1) && /ing$/.test(v2)) && (!verb(v1, V) || !verb(v2, V))) return null;
    const A = bare(tr(eng ? `${k[1]} ${s} ${v1}?` : `${v1} ${s}?`)), B = bare(tr(eng ? `${k[1]} ${s} ${v2}${rest}?` : `${v2} ${s}${rest}?`));
    const pa = A.split(" "), pb = B.split(" ");
    if (!ok(A, B) || !/go$/.test(pa[0]) || !/go$/.test(pb[0]) || pa.length > 3 || pa.slice(1).join(" ") !== pb.slice(1, pa.length).join(" ")) return null;
    return done(`${A} vai ${[pb[0].toLowerCase(), ...pb.slice(pa.length)].join(" ")}`);
  }
  // Verken X eller Y V = Ii X iige Y
  const VOK = (w) => (eng && /^(is|are|am|was|were|has|have|had|can|could|will)$/i.test(w) || verb(w, eng ? /^(Inf|Prs|Prt|Imp)/ : V)), LNP = eng ? "(?:the|a|an|my|your|his|her|our|their)" : "(?:min|mitt|mine|din|ditt|dine|hans|hennes|vår|vårt|våre|deres|den|det|de)";
  for (const [n1, n2] of [["", ""], [" \\p{L}+", ""], ["", " \\p{L}+"], [" \\p{L}+", " \\p{L}+"]]) {
    const n = (x) => (x ? `${LNP}${x} \\p{L}+` : N);
    k = eng ? X(`neither (${n(n1)}) nor (${n(n2)}) (\\p{L}+)( .+)?`) : X(`h?verken (${n(n1)}) eller (${n(n2)}) (\\p{L}+)( .+)?`);
    if (k && VOK(k[3])) break; k = null;
  }
  if (k && (eng && /^(is|are|am|was|were|has|have|had|can|could|will)$/i.test(k[3]) || verb(k[3], eng ? /^(Inf|Prs|Prt|Imp)/ : V))) {
    const one = (s) => { const n = /^(i|jeg)$/i.test(s) ? s.toUpperCase().replace("JEG", "Jeg") : s, r = bare(tr(eng ? `${n} ${/^(is|are|am|was|were|has|have|had|can|could|will)$/i.test(k[3]) ? `${k[3]} not` : `${verb(k[3], /^Prt/) && !verb(k[3], /^Inf/) ? "did" : "does"} not ${enlForms("§" + k[3].toLowerCase()).find((a) => a.pos === "V")?.base || k[3]}`}${k[4] || ""}.` : `${n} ${k[3]} ikke${k[4] || ""}.`));
      const z = new RegExp(`^(.+?) (${NBL_NEGW}) (.+)$`, "u").exec(r); return z && [new RegExp(`^(${NBL_PRW})$`, "i").test(z[1]) || !/^\p{Lu}/u.test(s) ? z[1].charAt(0).toLowerCase() + z[1].slice(1) : z[1], z[2], z[3]]; };
    const A = one(k[1]), B = one(k[2]);
    if (A && B && ok(A[0], B[0], B[2])) return done(`${A[1]} ${A[0]} ${B[1]}ge ${B[0]} ${B[2]}`);
    return null;
  }
  // S V1 eller V2 ikke / verken V1 eller V2 / can neither V1 nor V2
  let s, pre = "", v1, v2, rest;
  if (eng && (k = X(`(${N}) (do|does|did) not (\\p{L}+) or (\\p{L}+)( .+)?`))) [, s, pre, v1, v2, rest] = k;
  else if (eng && (k = X(`(${N}) (can|could|will) neither (\\p{L}+) nor (\\p{L}+)( .+)?`))) [, s, pre, v1, v2, rest] = k;
  else if (eng && (k = X(`(${N}) neither (\\p{L}+) nor (\\p{L}+)( .+)?`))) { [, s, v1, v2, rest] = k; const pt = verb(v1, /^Prt/) && !verb(v1, /^Inf/); pre = pt ? "did" : /^(i|you|we|they)$/i.test(s) ? "do" : "does"; const base = (w) => enlForms("§" + w.toLowerCase()).find((a) => a.pos === "V")?.base || w; if (verb(v1, /./) && verb(v2, /./)) { v1 = base(v1); v2 = base(v2); } }
  else if (!eng && (k = X(`(${N}) (\\p{L}+) eller (\\p{L}+) ikke( .+)?`) || X(`(${N}) h?verken (\\p{L}+) eller (\\p{L}+)( .+)?`))) [, s, v1, v2, rest] = k;
  else if (!eng && (k = X(`(${N}) (kan|kunne|vil|ville|skal|skulle|må|måtte) h?verken (\\p{L}+) eller (\\p{L}+)( .+)?`))) [, s, pre, v1, v2, rest] = k;
  else if (eng && (k = X(`(${N}) (am|is|are|was|were) neither (\\p{L}+) nor (\\p{L}+)( .+)?`))) [, s, pre, v1, v2, rest] = k;
  if (!k) return null;
  const be = /^(am|is|are|was|were)$/i.test(pre);
  const VV = eng || pre ? (eng ? V : /^Inf$/) : V;
  if (!be && (!verb(v1, VV) || !verb(v2, VV))) return null;
  const mk = (v, r) => bare(tr(eng ? `${s} ${pre} not ${v}${r || ""}.` : pre ? `${s} ${pre} ikke ${v}${r || ""}.` : `${s} ${v} ikke${r || ""}.`));
  let A = mk(v1, ""), B = mk(v2, rest); const z = new RegExp(`^(.*?)(?<!\\p{L})(${NBL_NEGW}) (.+)$`, "iu"), a = z.exec(A), c = z.exec(B);
  if (!a || !c || !ok(A, B) || a[1] !== c[1] || a[2] !== c[2]) return null;
  let t = c[3]; const w0 = a[3].split(" "), w1 = t.split(" ");
  if (w0.length > 1 && w1.length > 1 && w0[0] === w1[0]) t = w1.slice(1).join(" ");
  // osata lukea = máhttit lohkat (sanakirjan esimerkki Mii eat máhte lohkat eatge čállit), ei sáhttit
  if (/^(kan|can)$/i.test(pre) && /^(lese|read|skrive|write|svømme|swim)$/i.test(v1)) A = A.replace(/(?<!\p{L})sáhte(?!\p{L})/u, "máhte");
  return done(`${A} ${a[2].toLowerCase()}ge ${t}`);
}
// Does my mother come? = Boahtágo mu eadni?: norjassa ja englannissa tekijä on aina sanottu, joten yksikön 3. persoonan
// kysymyksessä ilman muuta tekijää mu + substantiivi on se (oli genetiivi tai illatiivi: Boahtágo mu eatni?)
function nblSubjQ(r) {
  const m = /^(ii(?=go \p{L}+ )|\p{L}+)go((?<=^iigo) (?!mu |du |su |min |din |sin )\p{L}+|) (mu|du|su|min|din|sin) (\p{L}+)((?: [^?]*)?\?\s*)$/iu.exec(r); if (!m) return r;
  const an = (w) => all("SELECT d.pos AS p, d.sme_lemma AS l, t.tag AS g FROM paradigms p JOIN dictionary d ON d.id = p.word_id JOIN tags t ON t.id = p.tag_id WHERE p.surface = ?", [w]);
  try {
    if (!/^ii$/i.test(m[1]) && !/^(lea|lei)$/i.test(m[1]) && !an(m[1].toLowerCase()).some((a) => a.p === "V" && /^Ind\+Pr[st]\+Sg3$/.test(a.g))) return r;
    const rest = m[5].match(/\p{L}+/gu) || []; if (rest.some((w) => /^(mun|don|son|mii|dii|sii|moai|doai|soai|dat|dát|diet|gii)$/.test(w) || an(w).some((a) => /^(N|Pron)$/.test(a.p) && /Nom$/.test(a.g)))) return r;
    const n = an(m[4]).filter((a) => a.p === "N"), h = n.some((a) => /^Sg\+Nom$/.test(a.g)) ? null : n.find((a) => /^Sg\+(Gen|Acc|Ill)$/.test(a.g));
    return h ? `${m[1]}go${m[2]} ${m[3]} ${h.l}${m[5]}` : r;
  } catch (e) { return r; }
}
// Kieltokysymys: tekijä ennen pääverbiä (Iigo mu eadni boađe?, kuten SIKORin Iigo dát dohkkešii, Iigo suopmelaš kultuvra fála);
// oli Iigo boađe mu eadni?, Iigo oađe mánáid? ja englannista väitelauseena Mu eadni ii boađe?
let NBL_ENQ = false, NBL_ENT = "";  // englannin lause alkaa apuverbillä: kysymys eikä väite (lauseet-en.js)
function nblNegQ(r, text) {
  if (!/\?\s*$/.test(r) || /[,;:.]/.test(r)) return r;
  const an = (w) => all("SELECT d.id AS id, d.pos AS p, d.sme_lemma AS l, t.tag AS g FROM paradigms p JOIN dictionary d ON d.id = p.word_id JOIN tags t ON t.id = p.tag_id WHERE p.surface = ?", [w.toLowerCase()]);
  const PX = /^(mu|du|su|min|din|sin|dat|dát|diet)$/i, PRON = /^(mun|don|son|mii|dii|sii|moai|doai|soai|mus|dus|sus|mis|dis|sis)$/i, conneg = (w) => /^(leat|lean)$/i.test(w) || an(w).some((a) => a.p === "V" && /ConNeg$|^PrfPrc$/.test(a.g));
  const plural = (n) => n.some((a) => a.p === "N" && a.g === "Pl+Nom") && !n.some((a) => a.p === "N" && a.g === "Sg+Nom");
  try {
    // Sover barna? = Ođđetgo mánát?, Did the child sleep? = Ođiigo mánná? (oli Oađđágo mánáid?, Ođiigo máná?): tekijä on heti verbin perässä
    const q = /^(\p{L}+)go (\p{L}+)(?: (\p{L}+))?/u.exec(r);
    if (q && !/^(ii|eai|lea|lei|in|it)$/i.test(q[1]) && (NBL_SRC === "eng" ? NBL_ENQ && /^\s*(?:do|does|did) (?:the|a) /i.test(NBL_ENT) : /^\s*\p{L}+ (?:barna|\p{L}{2,}(?:r?ne|en|et|a))(?!\p{L})/iu.test(text))) {
      const v = an(q[1]).find((a) => a.p === "V" && /^Ind\+Pr[st]\+Sg3$/.test(a.g)), s = an(q[2]), x = q[3] ? an(q[3]) : [];
      if (v && s.length && s.every((a) => a.p === "N" && !/Nom$/.test(a.g)) && !PRON.test(q[3] || "") && !x.some((a) => /Nom$/.test(a.g) || a.p === "Po")) {
        const a = s.find((y) => /^(Sg|Pl)\+Acc$/.test(y.g)) || s.find((y) => /^(Sg|Pl)\+Ill$/.test(y.g)), pl2 = a && a.g[0] === "P", f = a && segForm(a.id, pl2 ? "Pl+Nom" : "Sg+Nom"), vf = pl2 ? segForm(v.id, v.g.replace("Sg3", "Pl3")) : q[1];
        if (f && vf) return (/^\p{Lu}/u.test(q[1]) ? vf.charAt(0).toUpperCase() + vf.slice(1) : vf) + "go " + f + (() => {  // liikot vaatii illatiivin: Liikojitgo mánát skuvlii?
          const rest = r.slice(q[1].length + 3 + q[2].length), o = /Ill$/.test(a.g) && x.find((y) => y.p === "N" && /^(Sg|Pl)\+Acc$/.test(y.g)), of = o && segForm(o.id, o.g.replace("Acc", "Ill"));
          return of ? rest.replace(q[3], of) : rest; })();
      }
    }
    let m = /^(.+?) (ii|eai) (\p{L}+(?: .*)?\?\s*)$/u.exec(r);
    if (m && NBL_SRC === "eng" && NBL_ENQ && m[1].split(" ").length <= 3 && conneg(m[3].match(/^\p{L}+/u)[0])) {
      const w0 = m[1].match(/^[^ ]+/)[0], s = an(w0).length || PX.test(w0) || PRON.test(w0) ? m[1].charAt(0).toLowerCase() + m[1].slice(1) : m[1];
      return `${m[2] === "ii" ? "Ii" : "Eai"}go ${s} ${m[3]}`;
    }
    m = /^(In|It|Ii|Ean|Eahppi|Eaba|Eat|Ehpet|Eai)go (\p{L}+) (.+?)(\?\s*)$/u.exec(r); if (!m || !conneg(m[2])) return r;
    const w = m[3].split(" "); let j = 0, n = null;
    if (PRON.test(w[0])) j = 1;
    else {
      while (j < 2 && w[j + 1] && (PX.test(w[j]) || an(w[j]).some((a) => a.p === "A" && /Attr$/.test(a.g)) && !an(w[j]).some((a) => a.p === "N"))) j++;
      n = an(w[j]);
      if (n.some((a) => a.p === "N" && /^(Sg|Pl)\+Nom$/.test(a.g))) j++;
      // Sover ikke barna? = Eaigo mánát oađe?: ainoa nomini on tekijä
      else if (/^Ii$/.test(m[1]) && n.some((a) => a.p === "N" && a.g === "Pl+Acc") && (NBL_SRC === "eng" ? NBL_ENQ === 2 : /^\s*\p{L}+ ikke (?:barna|\p{L}+r?ne)(?!\p{L})/iu.test(text))) { const f = segForm(n.find((a) => a.p === "N" && a.g === "Pl+Acc").id, "Pl+Nom"); if (!f) return r; w[0] = f; n = an(f); j = 1; }
      else if (/^\p{Lu}/u.test(w[j]) && !n.length && w[j].length > 1) j++;
      else return r;
    }
    if (w[j] === "ja" || !w[j] && /^(leat|lean)$/.test(m[2]) && !PRON.test(w[0])) return r;  // Iigo leat galmmas?
    const pl = n && plural(n);
    return `${pl && m[1] === "Ii" ? "Eai" : m[1]}go ${w.slice(0, j).join(" ")} ${[m[2]].concat(w.slice(j)).join(" ")}${m[4]}`;
  } catch (e) { return r; }
}
// Tänään vai huomenna? = odne vai ihttin (vaihtoehtokysymys, kuten suomen moottorissa)
const nblVai = (r) => (/\?\s*$/.test(r) ? r.replace(/(?<!\p{L})(ruovttus|odne|ihttin|dál|maŋŋel|iđđes|eahkes|dáppe|doppe) dahje (?=(ruovttus|\p{L}+s(?=\?)|odne|ihttin|dál|maŋŋel|iđđes|eahkes|dáppe|doppe)(?!\p{L}))/gu, "$1 vai ") : r);
// Vil du ha kaffe eller te? = Siđat go gáfe vai deaja? (sanakirjan esimerkki): valinta kahdesta lyhyessä kysymyksessä.
// Har du bror eller søster? jää dahje-sanaksi (kyllä vai ei; tekstiaineisto: Leago dis áhčči dahje viellja?)
const nblChoiceQ = (text, eng) => { const s = String(text || "").trim(); return s.split(/\s+/).length <= 11 && !/[,;:.]/.test(s) && (eng
  ? /^(?:(?:do|does|would|will) (?:you|he|she|they|we|i) (?:want|like|prefer|drink|eat|take|choose|come|go|travel|drive)|(?:is|are|was|were|am) \p{L}+) (?!there\b).* or (?!not\b).*\?$/iu
  : /^(?:(?:vil|ønsker|foretrekker|drikker|spiser|tar|velger|kommer|reiser|kjører|drar|går) (?:du|dere|han|hun|de|vi)|(?:er|var) (?!det (?:noen|en feil|mulig))\p{L}+) .*(?<!\p{L})eller (?!ikke).*\?$/iu).test(s); };
// Nimi omistajana, saajana ja ajatuksen kohteena (B170-041, -042): boka til Máhtte = Máhte girji, ga hunden mat = attii biepmu
// beatnagii, tenker på Biret = Bireha birra. Suuntaa ja antamista ilmaisevat verbit jäävät: sendte boka til Biret = Birehii
const NBL_TO_VERB = /(?<!\p{L})(gi|gir|ga|gav|gitt|send|skriv|skrev|skrevet|selg|solgt|lever|bring|brakt|kast|vis|fortell|fortalt|kjør|gå|går|gikk|gått|dro|dra|drar|dratt|reis|flytt|kom|bær|bar|båret|ta|tar|tok|tatt|ring|følg|fulgt|si|sier|sa|sagt|lån|overlat|rekk|rakk|legg|la|lagt|invit|kjøp|løp|fly|lest høyt|rop|snakk|hils|ønsk)\p{Ll}{0,4}(?!\p{L})/iu;
// Han spurte om Biret kommer = Son jearai boahtágo Biret: käännetään pronominilla ja nimi son-sanan paikalle (B170-064)
function nblIfName(text, eng, T) {
  const m = (eng ? /^(.*\b(?:asks?|asked|knows?|knew|wonders?|wondered)(?: (?:me|him|her|us|them|you))?) (?:if|whether) (\p{Lu}\p{Ll}+) (\p{Ll}.*)$/u : /^(.*(?<!\p{L})(?:spør|spurte|spurt|vet|visste|lurer|lurte)(?: (?:meg|deg|ham|henne|oss|dere|dem|ikke|på))*) om (\p{Lu}\p{Ll}+) (\p{Ll}.*)$/u).exec(String(text || ""));
  if (!m || !lauseNameId(m[2]) || !eng && !(/^(er|var|har|hadde|kan|vil|skal|må)(?!\p{L})/u.test(m[3]) || nblForms(m[3].split(/[ .?!]/)[0]).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)))) return null;
  // Biret så på TV = Han så på TV, nimi tekijäksi
  const r = String(T(`${m[1]} ${eng ? "if he" : "om han"} ${m[3]}`) || ""), x = r.replace(/(go) son(?!\p{L})/u, `$1 ${m[2]}`);
  return x !== r ? x : null;
}
// Nimi, joka oli syötteessä isolla, isolla myös saameksi (dajai ahte máhtte ii boađe)
function nblNameCaps(out, text) {
  let r = String(out || "");
  for (const m of String(text || "").matchAll(/(?<=\p{Ll}[ ,]+)\p{Lu}\p{Ll}{3,}/gu)) if (lauseNameId(m[0])) r = r.replace(new RegExp(`(?<=\\p{L} )${m[0].toLowerCase()}(?!\\p{L})`, "u"), m[0]);
  return r;
}
function nblNamePre(text) {
  let s = String(text || "");
  // Testauksen erä 3 (B170-064): Biret så Máhtte = oinnii (ei de); Hvem så Biret på = Gean Biret geahčai; Hvem fikk du det av = Geas
  const NM = (n, k = "Sg+Gen") => (lauseNameId(n) ? lauseNameForm(n, k) : null), GP = wordMap({ meg: "mu", deg: "du", ham: "su", henne: "su", oss: "min", dere: "din", dem: "sin" });
  s = s.replace(/^(\s*)Far (?=vent(?:et|er) )/, "$1Faren ");  // ei verbi fare (B170-068)
  s = s.replace(/^(\s*\p{Lu}\p{Ll}+) så (?=(?:\p{Lu}\p{Ll}+|meg|deg|ham|henne|oss|dere|dem|en|ei|et|den|det|min|mitt|mi|mine|din|ditt|dine|at|\p{Ll}{2,}(?:en|et|a)(?=\s*[.!?]*\s*$))(?!\p{L})(?! (?:jeg|du|han|hun|vi|dere|de)(?!\p{L})))/u, (m, a) => (lauseNameId(a.trim()) ? `${a} xxsmeoinnii ` : m))
    .replace(/^(\s*\p{Lu}\p{Ll}+) så ikke(?= \p{L})/u, (m, a) => (lauseNameId(a.trim()) ? `${a} xxsmeii xxsmeoaidnán` : m))
    .replace(/(xxsmeoinnii|xxsmeoaidnán) (\p{Lu}\p{Ll}+)(?!\p{L})/u, (m, a, n) => { const g = NM(n, "Sg+Acc") || NM(n); return g ? `${a} xxsme${g}` : m; })
    .replace(/^(\s*)hvem (ser|så|venter|ventet) (jeg|du|han|hun|vi|dere|de|\p{Lu}\p{Ll}+) på(?=\s*\?)/iu, (m, a, v, p) => {
      const k = { __proto__: null, jeg: ["mun", "Sg1"], du: ["don", "Sg2"], han: ["son", "Sg3"], hun: ["son", "Sg3"], vi: ["mii", "Pl1"], dere: ["dii", "Pl2"], de: ["sii", "Pl3"] }[p] || (lauseNameId(p) ? [p, "Sg3"] : null), L = /^v/i.test(v) ? "vuordit" : "geahččat", id = typeof segAn === "function" && segAn(L).find((x) => x.lemma === L && x.tag === "Inf")?.id;
      const f = k && id && segForm(id, `Ind+${/^(så|ventet)$/i.test(v) ? "Prt" : "Prs"}+${k[1]}`); return f ? `${a}xxsmeGean xxsme${k[0]} xxsme${f}` : m; })
    .replace(/^(\s*hvem (?:fikk|får|kjøpte|kjøper|lånte|låner|hørte|arvet) .+) av(?=\s*\?)/iu, "$1 fra")
    .replace(/(?<!\p{L})([Hh])vor mange mennesker(?!\p{L})(?! (?:er|var|finnes)(?!\p{L}))/gu, "$1vor mange folk")
    .replace(/(?<!\p{L})før (meg|deg|ham|henne|oss|dere|dem|\p{Lu}\p{Ll}+)(?=\s*[.!?]*\s*$)/u, (m, x) => { const g = GP[x] || NM(x); return g ? `før xxsme${g}` : m; })
    .replace(/^(\s*)hils (\p{Lu}\p{Ll}+) fra (meg|oss)(?=\s*[.!]*\s*$)/iu, (m, a, n, p) => { const g = NM(n, "Sg+Acc") || NM(n); return g ? `${a}xxsmeDearvvat xxsme${g} xxsme${GP[p.toLowerCase()]} xxsmebealis` : m; });
  s = s.replace(/(?<!\p{L})(tenk(?:er|te|t|e)?(?: (?:jeg|du|han|hun|vi|dere|de|ikke|ofte|mye|alltid|bare)){0,2}) på (?=(\p{Lu}\p{Ll}+))/gu, (m, a, n) => (lauseNameId(n) ? `${a} om ` : m));
  s = s.replace(/(?<!\p{L})(\p{L}\p{Ll}+(?:en|a|et|ene)) til (\p{Lu}\p{Ll}+)(?!\p{L})/gu, (m, x, n, off, all) => {
    const before = all.slice(0, off).split(/[.,;!?]/).pop();
    if (!lauseNameId(n) || NBL_TO_VERB.test(before) || off && /^\p{Lu}/u.test(x) || !nblForms(x.toLowerCase()).some((a) => a.pos === "N" && /Def/.test(a.cell || ""))) return m;
    const g = lauseNameForm(n, "Sg+Gen"); return g ? `xxsme${g} ${x.toLowerCase()}` : m;
  });
  s = s.replace(/(?<!\p{L})(gi|gir|ga|gav|gitt) ((?:hund|katt|hest|ku|sau|rein|fugl|lam|reinsdyr|valp)(?:en|a|et|ene|ene)|kua|kyrne) ((?:en |et |ei |litt |mye |mer )?\p{Ll}+)(?=\s*(?:[.,;!?]|$| i | på | og ))/giu, "$1 $3 til $2");
  // I disse husene bor det mennesker = Olbmot orrot dáin viesuin
  s = s.replace(/^(\s*)((?:I|På) (?!hvilke)(?:\p{Ll}+ ){1,3}?)(bor|bodde) det (?!ikke)(\p{Ll}[^.,;!?]*)/u, (m, a, pl, v, n) => `${a}${n.charAt(0).toUpperCase()}${n.slice(1).trimEnd()} ${v} ${pl.charAt(0).toLowerCase()}${pl.slice(1).trimEnd()}`);
  // Her bor det mange folk = Dáppe orrot ollu olbmot: muodollinen det pois epämääräisen tekijän edestä (oli "orrot dat ollu", "orru dan olmmái")
  s = s.replace(/(^|, | og | at )((?:(?:Her|Der|Hjemme|her|der|hjemme)|(?:I|På|Ved|Under|Bak|Foran|Utenfor|i|på|ved) (?!hvilke)(?:\p{L}+ ){0,2}?\p{L}+) (?:bor|bodde|sitter|satt|står|sto|stod|ligger|lå|kommer|kom|går|gikk|lever|levde|jobber|jobbet|leker|lekte)) det (?=(?:en|ei|et|mange|flere|noen|få|to|tre|fire|fem|seks|sju|åtte|ni|ti|folk) \p{L}|(?:folk|barn)(?!\p{L}))/u, "$1$2 ");
  s = s.replace(/^(\s*)Utenfor (?=(?:er|var|står|sto|stod|sitter|satt|ligger|lå|venter|ventet|leker|lekte|snør|regner|går) )/u, "$1Ute ");  // Utenfor står bilen: paikka eikä prepositio (oli biilla)
  s = s.replace(/(?<!\p{L})((?:er|var|ligger|lå|står|sto|stod|sitter|satt|bor|bodde) )på siden av(?!\p{L})/giu, "$1ved siden av");  // = bálddas (oli viesu beale)
  s = s.replace(/^(\s*(?:\p{L}+ )?)(Barn|barn) (?=(?:leker|lekte|gråter|gråt|ler|lo|sover|sov|liker|likte|trenger|trengte|lærer|lærte|snakker|snakket|spiser|spiste|må|kan|skal|bør|er|vokser|elsker) (?!barn))/u, (m, a, b) => (a.trim() ? m : `${a}Barna `));  // Barn leker ute: monikko
  // med hverandre = guhtet guimmiideasetguin, til hverandre = guimmiidasaset (oli sama muoto kuin kohteella)
  s = s.replace(/(?<!\p{L})(med|til) hverandre(?!\p{L})/giu, (m, p, off, all) => { const b = all.slice(0, off), k = /(?<!\p{L})vi(?!\p{L})/iu.test(b) ? ["met", "met"] : /(?<!\p{L})dere(?!\p{L})/iu.test(b) ? ["ttet", "det"] : ["set", "set"]; return `xxsmeguhtet xxsmeguimmii${/^med$/i.test(p) ? `dea${k[0]}guin` : `dasa${k[1]}`}`; });
  // God valentinsdag = Buori ustitvuođabeaivvi (SIKOR), God farsdag = Buori áhčibeaivvi kuten suomesta
  s = s.replace(/(?<!\p{L})god (valentin|fars|mors|kvinne)s?dag(?!\p{L})/giu, (m, x) => `xxsme${m[0] === "G" ? "Buori" : "buori"} xxsme${{ __proto__: null, valentin: "ustitvuođabeaivvi", fars: "áhčibeaivvi", mors: "etniidbeaivvi", kvinne: "nissonbeaivvi" }[x.toLowerCase()]}`)
    .replace(/^(\s*)Valentinsdag(?:en)?(?= (?:er|var|feires)(?!\p{L}))/u, "$1xxsmeUstitvuođabeaivi")
  // fange laks = goddit luosa (ei darvehit, spáppa jää ennalleen); fyller fem på mandag = deavdá vihtta jagi
    .replace(/(?<!\p{L})(fanget|fanger|fange)(?=(?: (?!ballen)[\p{L}\d]+){0,4}? (?:\p{L}*fisk(?:en|er|ene)?|laks(?:en|er|ene)?|ørret(?:en|er)?|røye(?:n|r)?|abbor(?:en|er)?|gjedd(?:e|a|er)|sik(?:en|er)?|harr(?:en|er)?|torsk(?:en|er)?)(?!\p{L}))/gu, (m) => ({ __proto__: null, fanget: "drepte", fanger: "dreper", fange: "drepe" })[m])
    .replace(/(?<!\p{L})(fyller|fylte|fylle) (\d{1,3}|ett|to|tre|fire|fem|seks|sju|syv|åtte|ni|ti|elleve|tolv|tjue\p{L}*|tretti\p{L}*|førti\p{L}*|femti\p{L}*|seksti\p{L}*|sytti\p{L}*|åtti\p{L}*|nitti\p{L}*|\p{L}+ten)(?=\s*(?:[.,!?]|$)| (?:xxsme|(?:på|i|neste|snart|om)(?!\p{L})))/gu, "$1 $2 år");
  // Kom på mandag. = Boađe vuossárgga (käsky, kun tekijää ei ole; oli Bođii)
  s = s.replace(/^(\s*)Kom (?=(?:på )?(?:(?:man|tirs|ons|tors|fre|lør|søn)dag|xxsme\p{Ll}+(?:árgga|bárgga|vahku|rastaga|rjadaga|vvordaga|beaivvi))\s*[.!]?\s*$)/u, "$1xxsmeBoađe ")
    .replace(/(?<!\p{L})(jeg|du|han|hun) (er|var) opptatt(?=\s*(?:[.,!?]|$))/giu, "$1 $2 xxsmediliheapme").replace(/(?<!\p{L})(er|var) (jeg|du|han|hun|vi|dere|de) (?:våken|våkne)(?=\s*(?:[.,!?]|$))/giu, "$1 $2 xxsmegozuid xxsmealde");
  // Han er våken = gozuid alde (oli áicil, tarkkaavainen); Folket er sterkt = predikatiivi, ei adverbi
  s = s.replace(/(?<!\p{L})(er|var) (?:våken|våkne|våkent)(?=\s*(?:[.,!?]|$))/giu, "$1 xxsmegozuid xxsmealde").replace(/(?<!\p{L})((?:er|var|blir|ble) (?:veldig |svært |ganske |så )?)(sterk|rask|svak|klok|snill)t(?=\s*(?:[.,!?]|$))/giu, "$1$2");
  // hverandre tekijän mukaan: vi = guimmiideamet, dere = guimmiideattet
  s = s.replace(/(?<!\p{L})(vi|dere)((?: \p{Ll}+){1,4}) hverandre(?!\p{L})/giu, (m, p, mid) => `${p}${mid} xxsmeguhtet xxsmeguimmiidea${(/^vi$/i.test(p) ? "me" : "tte") + (/^ (to|begge)(?!\p{L})/.test(mid) ? "" : "t")}`);
  s = s.replace(/^(\s*)Etter (arbeid|jobb) (?=\p{Ll}+ (?:jeg|du|han|hun|vi|dere|de)(?!\p{L}))/u, "$1Etter arbeidet ")
    .replace(/(?<!\p{L})laget (?=(?:mat(?:en)?|middag(?:en)?|frokost(?:en)?|kaffen?)(?!\p{L}))/gu, (m, off, all) => (/(?<!\p{L})(har|hadde|ha|er|var|ble|blir|skulle|vil|kan)(?!\p{L})[^.,;]*$/u.test(all.slice(0, off)) ? m : "lagde "))
    // De to bor = Soai orruba (duaali); vasket opp = basai lihtiid; Den tilhører meg = Dat gullá munnje
    .replace(/(?<!\p{L})(vi|dere|de) (to|begge) (bor|bodde)(?!\p{L})/giu, (m, p, t, v) => `${p} ${t} xxsme${{ __proto__: null, vi: ["orro", "oruime"], dere: ["orrubeahtti", "oruide"], de: ["orruba", "oruiga"] }[p.toLowerCase()][/^bodde$/i.test(v) ? 1 : 0]}`)
    .replace(/(?<!\p{L})(i) stedet(?=\s*(?:[.,!?]|$| (?:drikker|spiser|tar|går|kommer|vil|skal|kan|har|kjøpte|tok|drakk|spiste|gikk|kom|ble|ringte|ringer)(?!\p{L})))/giu, (m, i) => `xxsme${i === "I" ? "Dan" : "dan"} xxsmesadjái`)
    // i vår leilighet: omistus eikä "tänä keväänä"; kom til meg = mu lusa; jeg tror hunden min er = … at hunden min er (B170-086)
    .replace(/(?<!\p{L})(i) vår (\p{Ll}+)(?!\p{L})/giu, (m, i, w) => { const f = nblForms(w); return f.some((a) => a.pos === "N" || a.pos === "A") && !f.some((a) => a.pos === "V") ? `${i} vårt ${w}` : m; })
    .replace(/(?<!\p{L})(kom|kommer|komme|kommet) til (meg|deg|ham|henne|oss|dere|dem)(?=\s*(?:[.,!?]|$| (?:i|på|og|nå|snart|igjen|klokka)(?!\p{L})))/giu, (m, v, x, o, all) => `${/^kom$/i.test(v) && !all.slice(0, o).trim() ? "xxsmeBoađe" : v} xxsme${GP[x.toLowerCase()]} xxsmelusa`)
    .replace(/(?<!\p{L})(jeg|du|vi|dere|de|han|hun) (tror|vet|håper|mener|sier|sa|trodde|visste) (?=(?:\p{Ll}+(?:en|et|a|ene|ne) (?:min|mitt|mine|din|ditt|dine|sin|sitt|sine|vår|vårt|våre|hans|hennes|deres)|(?:min|mitt|mine|din|ditt|dine|vår|vårt|våre|hans|hennes) \p{Ll}+|(?!(?:noen|ingen|den|denne|en|men)(?!\p{L}))\p{Ll}+(?:en|et|ene)) (?:er|var|har|hadde|kommer|kom|blir|ble|skal|vil|kan|må|bor|liker)(?!\p{L}))/giu, "$1 $2 at ")
    // Mandag begynner skolen = skolen begynner på mandag: viikonpäivä ei ole tekijä (B170-085)
    .replace(/^(\s*)((?:hver )?)(mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag) (begynner|begynte|starter|startet|slutter|sluttet|åpner|åpnet|stenger|stengte) (\p{Ll}+(?:en|et|a|ene)(?: (?:min|mitt|mine|din|ditt|dine|vår|vårt|våre|hans|hennes|deres))?)(?!\p{L})/iu, (m, b, h, d, v, n) => `${b}${n.charAt(0).toUpperCase() + n.slice(1)} ${v.toLowerCase()} ${h ? `hver ${d.toLowerCase()}` : `xxsme${{ __proto__: null, mandag: "vuossárgga", tirsdag: "maŋŋebárgga", onsdag: "gaskavahku", torsdag: "duorastaga", fredag: "bearjadaga", lørdag: "lávvordaga", søndag: "sotnabeaivvi" }[d.toLowerCase()]}`}`)
    // Møtet starter på fredag = begynner (starter oli luettu substantiivin start monikoksi)
    .replace(/(?<!\p{L})((?:møte|skole|kurs|film|time|kamp|konsert|festival|program|undervisning|forestilling|fest|samling|konferanse|semest|ferie|sesong|arbeid|seremoni|reise|tur|bil|motor|maskin|traktor|skuter|snøskuter|snøscooter|båt)\p{Ll}*) starte(r|t)(?!\p{L})/giu, (m, a, b) => `${a} begyn${b === "r" ? "ner" : "te"}`)
    .replace(/(?<!\p{L})(vasker|vasket) opp(?=\s*(?:[.,!?]|$| etter| og| hver| i))/gu, "$1 xxsmelihtiid")
    .replace(/(?<!\p{L})tilhør(er|te|e) (?=meg|deg|ham|henne|oss|dere|dem|\p{Lu}|(?:min|din|vår|hans|hennes) )/gu, "hør$1 til ")
    .replace(/(?<!\p{L})(gir|ga|gav|sender|sendte|viser|viste) dette til (?=\p{L})/gu, "$1 xxsmedán til ");
  return s;
}
// før møtet = ovdal čoahkkima (kuten etter møtet = čoahkkima maŋŋá; oli "ovdal go čoahkkin")
const NBL_BEFORE = /(?<!\p{L})før (?=(?!jul|påske|pinse)\p{Ll}+(?:en|et|a)\s*[.!?]*\s*$)/u, ENL_BEFORE = /\bbefore (?=(?:the|my|your|our) [a-z]+\s*[.!?]*\s*$)/i;
const nblBefore = (r) => String(r || "").replace(/ ((?:(?:mu|du|min) )?\p{Ll}+) maŋŋ(?:á|el)(?=\s*[.!?]*\s*$)/u, " ovdal $1");
function lauseNbTranslate(text, choice = {}) {
  const r = lauseNbTranslateN(text, choice); return NBL_SRC !== "eng" && /\p{Lu}/u.test(String(text || "").slice(1)) ? nblNameCaps(r, text) : r;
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
  { const w = /^\s*(?:klokka var|klokken var|it was) (.+?)\s*([.!]*)\s*$/iu.exec(s), x = w && clkText(w[1], en); if (x && /^(xxsme\S+\s*)+$/.test(x) && x.split(/\s+/).length > 1 && !/beaiv/.test(x)) return `xxsmeDiibmu xxsmelei ${x.replace(/^xxsme(\p{Lu})/u, (m, c) => "xxsme" + c.toLowerCase())}${w[2]}`; }
  // trett = sliten (váiban), trette menn = slitne: sanakirjassa trette on vain riita (riidu)
  if (!en) s = s.replace(/(?<!\p{L})trett(?!\p{L})/gu, "sliten").replace(/(?<!(?:^|[^\p{L}])(?:en|ei|denne|å|vil|skal|kan|må) )(?<!\p{L})trette(?!\p{L})/gu, "slitne");
  // Jeg er for trøtt = menddo
  if (!en) s = s.replace(/(?<!\p{L})((?:er|var|ble|blir)(?: (?:jeg|du|han|hun|vi|dere|de))?(?: ikke)?) for (?=(?:trøtte?|slit(?:en|ne)|syke?|sult(?:en|ne))(?!\p{L}))/giu, "$1 altfor ");
  const day = (re, sme) => { s = s.replace(re, (m, c) => clkX(/^\p{Lu}/u.test(m) ? sme.charAt(0).toUpperCase() + sme.slice(1) : sme)); };
  const E = "(?!\\p{L}|[-–:.]\\d)", TAIL = "(?=\\s*(?:$|[.,;!?)]|(?:i|om|på|og|men|hver|så|for|når|fordi|eller|in|on|and|but|every|so|because|or|tomorrow|today|tonight|sharp)(?!\\p{L})))";
  if (en) {
    day(/(?<!\p{L})(?:the )?day before yesterday(?!\p{L})/giu, "ovddit beaivi"); day(/(?<!\p{L})(?:the )?day after tomorrow(?!\p{L})/giu, "don beaivve");
    const HH = CLK_EN.slice(1).join("|");
    s = s.replace(new RegExp(`(?<!\\p{L})(at |by |until |till |before |after |around |about )?(half|a quarter|quarter|five|ten|twenty|twenty[- ]five)( past | to )(${HH})(?: o'clock)?${E}`, "giu"), (m, p, a, d, h, off) => {
      const A = a.toLowerCase(), H = clkNum(CLK_EN, h), n = /half/.test(A) ? 30 : /quarter/.test(A) ? 15 : A === "five" ? 5 : A === "ten" ? 10 : A === "twenty" ? 20 : 25, past = /past/i.test(d);
      if (/half/.test(A) && !past || !past && !p && !/quarter|twenty[- ]/.test(A) && (off || s.trim().replace(/[.!?]+$/, "").length !== m.length)) return m;
      const sm = past ? clkSme(H, n) : clkSme(H === 1 ? 12 : H - 1, 60 - n);
      return !p && !off ? clkX(sm.charAt(0).toUpperCase() + sm.slice(1)) : `${p && !/^at /i.test(p) ? p : ""}${/^(until|till|by|before|after) /i.test(p || "") ? "" : "xxsmediibmu "}${clkX(sm)}`;
    });
    return s;
  }
  // Møtet er på torsdag, Kommer du på lørdag eller søndag? = aika genetiivissä (oli sekaisin duorastagas, disdahkii, duorastaga); ei vente/tenke på fredag
  if (!en) {
    const WD = { __proto__: null, mandag: "vuossárgga", tirsdag: "maŋŋebárgga", onsdag: "gaskavahku", torsdag: "duorastaga", fredag: "bearjadaga", lørdag: "lávvordaga", søndag: "sotnabeaivvi" }, DD = "(mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag)(?!\\p{L}| (?:kveld|morgen|natt|formiddag|ettermiddag))";
    if (!/(?<!\p{L})(vent|tenk|gled|håp|svar|skyld)\p{L}* (\p{L}+ ){0,2}på /iu.test(s)) s = s.replace(new RegExp(`(?<!\\p{L})på ${DD}(?:( og | eller )(?:på )?${DD})?`, "giu"), (m, a, c, b) => `xxsme${WD[a.toLowerCase()]}${b ? `${c}xxsme${WD[b.toLowerCase()]}` : ""}`);
  }
  if (!en) {
    s = sinceSme(s, false);
    // fem grader under null, minus fem grader = vihtta buolašgráda; Julen er over = meattá (B170-164)
    s = s.replace(/(?<![\p{L}\d])minus (\p{L}+|\d+) grad(?:er)?(?!\p{L})/giu, "$1 kuldegrader").replace(/(?<![\p{L}\d])(\p{L}+|\d+) grad(?:er)? (?:(under null|minus)|over null|pluss)(?!\p{L})/giu, (m, n, u) => `${n} ${u ? "kuldegrader" : "varmegrader"}`).replace(/(?<!\p{L})minusgrader(?!\p{L})/giu, "kuldegrader").replace(/(?<!\p{L})plussgrader(?!\p{L})/giu, "varmegrader")
      .replace(/(?<!\p{L})((?:er|var) (?:snart |nå |nesten |endelig )?)over(?=\s*(?:[.!?]|$))/iu, "$1forbi");
    // handler om: Boka handler om dyr = Girji lea elliid birra, Det handler om språk = Lea sáhka giela birra (rinnakkaistekstit; B170-160)
    s = s.replace(/^(\s*)(det|dette) (?:(handler|er snakk)|(?:handlet|handla|var snakk))( ikke)? om (?=(at )?)(?!å |hva |hvordan |hvem |hvor)/iu, (m, b, d, pr, ne, at) => { const w = [...(at ? ["sáhka"] : []), ...(/tte/i.test(d) && !at ? ["dás"] : []), ...(ne ? ["ii", pr ? "leat" : "lean"] : [pr ? "lea" : "lei"]), at ? "das" : "sáhka"]; w[0] = w[0].replace(/^./, (c) => (/^\p{Lu}/u.test(d) ? c.toUpperCase() : c)); return b + w.map((x) => "xxsme" + x).join(" ") + (at ? " " : " om "); })
      .replace(/^(\s*hva) (handler|handlet|handla) ((?:\p{L}+ ){1,3})om(?=\s*\?)/iu, (m, h, v, x) => `${h} ${/er$/i.test(v) ? "er" : "var"} ${x}om`)
      .replace(/(?<=\p{L}{2} )(handler|handlet|handla)( ikke| også)? om (?!å )/giu, (m, v, a) => `${/er$/i.test(v) ? "er" : "var"}${a || ""} om `).replace(/(?<=\p{L}{2} )omhandler (?!å )/giu, "er om ")
      .replace(/(?<!\p{L})handl(er|et|e|a) (?=(?:mat|klær|melk|brød|sko|gaver|julegaver|dagligvarer|varer|frukt|kjøtt|fisk)(?!\p{L}))/giu, (m, e) => (/^er$/i.test(e) ? "kjøper " : /^e$/i.test(e) ? "kjøpe " : "kjøpte "));
    // Neste tirsdag er en fridag: tekijä perusmuodossa (oli Boahtte disdaga lea); Det er en god dag = Dat lea buorre beaivi (oli "Lea bures"; testaus 26.12.)
    const NM = { __proto__: null, mandag: "vuossárga", tirsdag: "maŋŋebárga", onsdag: "gaskavahkku", torsdag: "duorastat", fredag: "bearjadat", lørdag: "lávvordat", søndag: "sotnabeaivi" };
    // Torsdag var Biret syk, Torsdag er møtet i byen: päivä ajan ilmauksena (duorastaga), kun er/var-sanan jälkeen tulee nimi tai
    // määräinen tekijä; Torsdag er en fridag ja Mandag er dagen etter søndag ennallaan (testaus 26.12.)
    s = s.replace(/^(\s*)([Mm]andag|[Tt]irsdag|[Oo]nsdag|[Tt]orsdag|[Ff]redag|[Ll]ørdag|[Ss]øndag)(?= (?:er|var|blir|ble) (?:\p{Lu}\p{Ll}+|(?!(?:dagen|uka|uken|helga|helgen|høytiden|navnet|starten|slutten)(?!\p{L}))\p{Ll}{2,}(?:en|et|ene)) (?!(?:sin|sitt|sine|sin\p{L}*)(?!\p{L}))\p{L})/u, (m, b, d) => `${b}xxsme${{ __proto__: null, mandag: "Vuossárgga", tirsdag: "Maŋŋebárgga", onsdag: "Gaskavahku", torsdag: "Duorastaga", fredag: "Bearjadaga", lørdag: "Lávvordaga", søndag: "Sotnabeaivvi" }[d.toLowerCase()]}`);
    s = s.replace(/^(\s*)(neste|forrige|denne) (mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag)(?= (?:er|var|blir) (?!det(?!\p{L})|jeg|du |han |hun |vi |dere |de ))/iu, (m, b, q, d) => `${b}xxsme${{ __proto__: null, neste: "Boahtte", forrige: "Mannan", denne: "Dát" }[q.toLowerCase()]} xxsme${NM[d.toLowerCase()]}`)
      .replace(/^(\s*)det (er|var) en god dag(?=\s*(?:[.!?]|$))/iu, (m, b, v) => `${b}xxsmeDat xxsme${/er/i.test(v) ? "lea" : "lei"} xxsmebuorre xxsmebeaivi`)
      .replace(/ (er|var) en god dag(?!\p{L})/iu, " $1 xxsmebuorre xxsmebeaivi")
      .replace(/^(\s*(?:er|var) (?:det|i dag|i går|dette)) en god dag(?=\s*\?)/iu, "$1 xxsmebuorre xxsmebeaivi");
  }
  day(/(?<!\p{L})i ?forgårs(?!\p{L})/giu, "ovddit beaivi"); day(/(?<!\p{L})i ?overmorgen(?!\p{L})/giu, "don beaivve");
  const HH = CLK_NB.slice(1).join("|");
  s = s.replace(new RegExp(`(?<!\\p{L})((?:klokka|klokken|kl\\.?) )?(?:(fem|ti|kvart|et kvarter)( over | på ))?(halv )?(${HH}|en)${E}(${TAIL}|)`, "giu"), (m, k, a, d, hv, h, t, off) => {
    const ends = new RegExp("^" + TAIL, "u").test(s.slice(off + m.length));
    if (!a && !hv || /^en$/i.test(h) && !(ends && (k || a && hv))) return m;
    if (!hv && !/^(kvart|et kvarter)$/i.test(a) && !k && !ends || !ends && !k && hv && !a) return m;
    const H = /^en$/i.test(h) ? 1 : clkNum(CLK_NB, h), P = H === 1 ? 12 : H - 1, n = !a ? 0 : /^fem$/i.test(a) ? 5 : /^ti$/i.test(a) ? 10 : 15, over = / over /i.test(d || "");
    if (hv && n === 15) return m;
    const sm = hv ? clkSme(P, n ? (over ? 30 + n : 30 - n) : 30) : over ? clkSme(H, n) : clkSme(P, 60 - n);
    return !off && !k ? clkX(sm.charAt(0).toUpperCase() + sm.slice(1)) : `${off && /(?<!\p{L})(til|før|etter|fra|rundt|innen) $/iu.test(s.slice(0, off)) && !k ? "" : off ? "xxsmediibmu " : "xxsmeDiibmu "}${clkX(sm)}`;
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
  return String(text || "").replace(new RegExp(`(?<!\\p{L})(${en ? "since" : "siden"}) (?:(last|sist|forrige) (?=\\p{L}+(?:day|dag)(?!\\p{L})))?(${K})(?=\\s*(?:[.,;!?]|$)|\\s+(?:i|we|he|she|they|you|it|the|my|har|hadde)(?!\\p{L}))`, "giu"), (m, a, l, d) => {
    const X = (w) => `xxsme${w}`, W = `${l ? "mannan " : ""}${SINCE_SME[d.toLowerCase()]} rájes`.split(" ");
    if (/^\p{Lu}/u.test(a)) W[0] = W[0].charAt(0).toUpperCase() + W[0].slice(1);
    return W.map(X).join(" ");
  });
}
const CLK_IS = /^\s*(?:klokka|klokken|kl\.?) er |^\s*(?:it(?:'s|’s| is)|the time is) /i;
function lauseNbTranslateN(text, choice = {}) {
  if (NBL_SRC !== "eng") text = String(text || "").replace(/^(\s*)(Mandag|Tirsdag|Onsdag|Torsdag|Fredag|Lørdag|Søndag) (?=(?:er|var|blir) det )/u, (m, a, d) => `${a}På ${d.toLowerCase()} `);  // Lørdag er det fest = Lávvordaga (oli nominatiivi)
  if (NBL_SRC !== "eng") text = String(text || "").replace(/(?<!\p{L})constructor(?!\p{L})/giu, "konstruktør");  // Objectin kenttä sanataulukoissa
  // Vi ses i overmorgen = Mii oaidnalit don beaivve (ei passiivi gehččojuvvo); pelkkä Vi ses, i morgen ja snart = Oaidnaleapmái
  if (NBL_SRC !== "eng") text = String(text || "").replace(/^(\s*)vi se+s(?=\s+(?!(?:i morgen|snart|i kveld|i ettermiddag|ikke)(?!\p{L}))\p{L})/iu, "$1xxsmeMii xxsmeoaidnalit").replace(/^(\s*)ses vi(?=\s+\p{L})/iu, "$1xxsmeOaidnalitgo xxsmemii");
  // Siden du er her, kan vi spise: preesensin kanssa siden = fordi (danin go), ei dan rájes go
  if (NBL_SRC !== "eng") text = String(text || "").replace(/(^\s*|, | )siden (?=(?:jeg|du|han|hun|vi|dere|de|det|den|\p{L}+(?:en|et|a|ene)) (?:er|kan|må|vil|skal|regner|snør|blåser|bor|trenger|vet|har (?:en|et|ei|ikke|ingen|mye|så|vondt|feber|fri|ferie|tid|råd))(?!\p{L}))/giu, (m, a) => a + (/S/.test(m) ? "Fordi " : "fordi "));
  if (NBL_SRC !== "eng" && !CLK_IS.test(String(text || ""))) text = clkText(text, false);
  if (NBL_SRC !== "eng" && NBL_BEFORE.test(String(text || "")) && !/etter|\n/.test(text)) { const r = lauseNbTranslate(String(text).replace(NBL_BEFORE, "etter "), choice), b = nblBefore(r); if (b !== r) return b; }
  if (NBL_SRC !== "eng") {
    { const many = lauseEach(text, "nob", (s) => lauseNbTranslate(s, choice)); if (many != null) return many; }
    { const f = nblIfName(text, false, (s) => lauseNbTranslate(s, choice)); if (f) return f; }
    { const m = /^\s*(\p{Lu}\p{Ll}+) (så på .+)$/u.exec(String(text || "")); if (m && lauseNameId(m[1])) { const r = String(lauseNbTranslate(`Han ${m[2]}`, choice) || ""); if (/^Son /.test(r)) return r.replace(/^Son/, m[1]); } }
    text = nblNamePre(nblWhich(lausePlaces(text, "nob"), false));
    // Hvilken tid går bussen = Når; herr Smith = hearrá Smith; Sett deg ved bordet = Čohkán (istuutua, ei bidjat)
    // herved, (vi gir) med dette = dákko bokte (Saamelaiskäräjien rinnakkaistekstit, 25.12.)
    text = text.replace(/(?<!\p{L})(h)er(?:ved|med)(?!\p{L})/giu, (m, h) => `xxsme${h === "H" ? "D" : "d"}ákko xxsmebokte`)
      .replace(/(?<!\p{L})((?:gir|erklærer|kunngjør|vedtar|meddeler|oversender|bekrefter|inviterer|legger|lyser)(?: (?:jeg|vi|han|hun|de))?) med dette(?!\p{L})/giu, "$1 xxsmedákko xxsmebokte");
    text = text.replace(/^(\s*)hvilken tid (?=\p{L})/iu, "$1Når ")
      .replace(/(?<!\p{L})(herr|fru)\.? (\p{Lu}\p{Ll}+)(?!\p{L})/giu, (m, h, n, off) => `xxsme${off ? "" : "§"}${/^h/i.test(h) ? "hearrá" : "roavvá"} xxsme${n}`).replace(/§h/, "H").replace(/§r/, "R")
      .replace(/(^|[.!?,]\s+|(?<!\p{L})og )sett deg(?: ned)?(?=\s+(?:ved|her|der|og|i|på|hos|bak|foran)(?!\p{L}))(?! i gang)/giu, (m, a) => `${a}xxsme${/^$|[.!?]/.test(a) ? "Čohkán" : "čohkán"}`)
      .replace(/((?<!\p{L})og )sett deg(?: ned)?(?=\s*(?:[.!]|$))/giu, "$1xxsmečohkán").replace(/(?<!\p{L})å sette (?:deg|seg|meg|dere|oss)(?: ned)?(?=\s*(?:[.!?]|$))/giu, "xxsmečohkánit");
    const co = nblTwoMain(text, false, (s) => lauseNbTranslate(s, choice)) || nblCoord(text, false, (s) => lauseNbTranslate(s, choice)); if (co) return typeof smeGrammar === "function" ? smeGrammar(co) : co;
    // Det er ingen rein her = Dáppe eai leat bohccot: paikka ensin kuten suomessa ja englannissa
    const her = /^\s*det (er|var|finnes|fantes|fins) ((ingen|ikke noen|ikke|en|ei|et|noen|mange|to|tre|fire|fem)? ?([^,.;:!?]+?)) (her|der|ute)\s*([.!]*)\s*$/iu.exec(String(text || ""));
    if (her && !/(?<!\p{L})(som|for|å|at|så|igjen|mer|flere|bare|veldig|litt|mest|best)(?!\p{L})/iu.test(her[2])) {
      const w = her[4].toLowerCase(), an = nblForms(w), rein = /^(rein|reinsdyr)$/.test(w), noun = an.some((a) => a.pos === "N") && !an.some((a) => a.pos !== "N");
      if (rein || w === "ingen" || (her[3] && !/^ikke$/i.test(her[3])) || noun) {
        let r = lauseNbTranslate(`${her[5].charAt(0).toUpperCase() + her[5].slice(1).toLowerCase()} ${/^(var|fantes)$/i.test(her[1]) ? "var" : "er"} ${rein ? her[2].replace(/rein$/i, "reinsdyr") : her[2]}${her[6]}`, choice);
        if (rein && !/^(en|ei|et)$/i.test(her[3] || "")) r = r.replace(/(?<!\p{L})ii (leat|lean) boazu(?!\p{L})/u, "eai $1 bohccot").replace(/(?<!\p{L})lea boazu(?!\p{L})/u, "leat bohccot").replace(/(?<!\p{L})lei boazu(?!\p{L})/u, "ledje bohccot");
        return r;
      }
    }
    // Døra er lukket = giddejuvvon kuten suomessa ja englannissa
    text = String(text || "").replace(/(?<!\p{L})((?:døra|døren|dørene|vinduet|vinduene|porten|butikken|butikkene|veien|skolen|grensa|grensen) (?:er|var|er ikke|var ikke)) lukk(?:et|a|ede)(?=\s*(?:[.,;!?]|$|i |på |nå|fra ))/giu, "$1 stengt");
  }
  // med bil eller buss = biillain vai bussiin; nær butikken = gávppi lahka, er nær = lea lahka (ei lagas = läheinen)
  text = String(text || "").replace(/(?<!\p{L})(med (?:bil|buss|tog|båt|fly|drosje|taxi|sykkel|ferge|skuter|snøscooter|motorsykkel)) (eller|og) (?=(?:bil|buss|tog|båt|fly|drosje|taxi|sykkel|ferge|skuter|snøscooter|motorsykkel)(?!\p{L}))/giu, "$1 $2 med ");
  if (NBL_SRC !== "eng") text = text.replace(/(?<!\p{L})((?:er|var|bor|bodde|ligger|lå|står|stod|sto|sitter|satt|sitt|stå|bo)(?: (?:jeg|du|han|hun|vi|dere|de|det))?(?: ikke)?(?: (?:veldig|ganske|så))?) nær(?= (?:meg|deg|ham|henne|oss|dere|dem|(?:min|mitt|mine|din|ditt|dine|vår|vårt|våre) \p{L}+|en |et |ei |\p{Lu}|\p{Ll}+(?:en|et|a|ene)(?!\p{L})))/giu, "$1 xxlahka")
    .replace(/(?<!\p{L})((?:er|var|ligger|bor)(?: (?:ikke|veldig|ganske|så))?) nær(?=\s*(?:[.!?]|$))/giu, "$1 i nærheten");
  let r = nblDates(nblNegQ(nblSubjQ(nblVai(String(lauseNbTranslateRaw(text, choice) || ""))), text));
  if (NBL_SRC !== "eng" && nblChoiceQ(text, false) && (r.match(/ dahje /g) || []).length === 1) r = r.replace(" dahje ", " vai ");
  // Lapsille ja muille monelle: Barna, ikke løp! / Children, do not run! = Mánát, allet viega!
  if (/^\s*(barna?|gutter|jenter|venner|folkens|alle sammen|children|kids|boys|girls|friends|everyone|everybody|guys),\s*(ikke|not)\s/i.test(String(text || ""))) r = r.replace(/, ale (?=\p{L})/u, ", allet ");
  if (NBL_SRC !== "eng") r = r.replace(/(?<!\p{L})stuorit (?=go(?!\p{L}))/gu, "stuorát ");  // større enn = stuorát go, sama muoto kuin suomesta
  return typeof smeGrammar === "function" ? smeGrammar(r) : r; }
// til klokka 10, til mandag, til han kom (B170: "til" katosi: Mun barggan diibmu 10)
function nblUntil(text) {
  const N = "(\\d{1,2}(?:[.:]\\d{2})?|ett|to|tre|fire|fem|seks|sju|syv|åtte|ni|ti|elleve|tolv)", K = "(?:klokka|klokken|xxklokka)", E = "(?=\\s*(?:[.,;!?]|$|(?:hver|på|i|og|om|every|on|in|and|today|tomorrow)(?!\\p{L})))";
  const W = "(mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag)(?!\\p{L})", r = (a) => new RegExp("(?<!\\p{L})" + a, "giu");
  return text.replace(r(`(?:fra|xxfra) (?:${K} )?${N} (?:til|xxtil) (?:${K} )?${N}${E}`), "klokka $1 xxrajes klokka $2 xxradjai")
    .replace(r(`(?:helt )?(?:til|xxtil) ${K} ${N}(?![\\d])`), "klokka $1 xxradjai").replace(r(`fra ${K} ${N}(?![\\d])(?! xxrajes)`), "klokka $1 xxrajes")
    .replace(r(`(fra (?:mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag) )?(?:helt )?til ${W}`), (m0, f, d, off, all) => (f || /natt(?:a|en)? $/i.test(all.slice(0, off)) ? m0 : (/(?:utsatt|utsett\p{L}*|utsatte|flytt\p{L}*)(?: \p{L}+){0,3} $/iu.test(all.slice(0, off)) ? "xxiwd" : "xxuwd") + d.toLowerCase()))
    .replace(r("(?:helt )?til (?=(jeg|du|han|hun|vi|dere|de|det) (\\p{L}+))"), (m0, p, v) => (NBL_MODAL[v.toLowerCase()] || /^(er|var|har|hadde|blir|ble)$/i.test(v) || nblForms(v.toLowerCase()).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)) && !(/^det?$/i.test(p) && nblForms(v.toLowerCase()).some((a) => a.pos !== "V")) ? "xxdassago " : m0));
}
function lauseNbTranslateRaw(text, choice = {}) {
  // Numeroiden välinen piste (12.30, 1.5.2020, 12.50) ei katkaise virkettä eikä sanaa (yötyö 10.12.)
  const DOT = "\u2024";
  text = String(text || "").replace(/\b(hold|holde|holder|holdt) ((?:døra|døren|vinduet|porten|lokket|munnen) )(lukket|igjen)\b/gi, "$1 $2xxgitta");
  { const ORD = { __proto__: null, første: 1, andre: 2, annen: 2, tredje: 3, fjerde: 4, femte: 5, "1.": 1, "2.": 2, "3.": 3, "4.": 4, "5.": 5 };
    text = text.replace(/(?<!\p{L})(i|til|opp i|ned i|opp til|ned til) (første|andre|annen|tredje|fjerde|femte|[1-5]\.) (etasje|etg\.?)(?!\p{L})/giu, (m0, p, o) => (/til/i.test(p) ? "xxetgi" : "xxetg") + ORD[o.toLowerCase()]);
    // Käskymuoto: Pass deg for hunden = Várut beatnagis (várut = váruhit Imprt Sg2; korpuksessa várut + lokatiivi: Várut mastamis)
    text = text.replace(/(^|[.!?:]\s+)(pass) (deg|dere) for(?!\p{L})/giu, (m0, pre, p) => pre + (/^P/.test(p) ? "Xxvarut" : "xxvarut") + " i");
    text = text.replace(/(?<!\p{L})ute av drift(?!\p{L})/giu, "xxeahpeortnegis"); }
  text = text.replace(/(?<!\p{L})(?:(?:på|om) )?(mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag)(?:er|ene)(?!\p{L})/giu, (m0, d) => (/^\p{Lu}/u.test(m0) ? "Xxwd" : "xxwd") + d.toLowerCase());
  text = String(text || "").replace(/\b([Kk])l\. ?(?=\d)/g, "$1lokka ");  // kl. 9.00 = klokka 9.00
  if (NBL_SRC !== "eng") text = nblUntil(text);
  // Jeg fikk boka av Máhtte = Máhtes (antaja, ei omistaja; B170-032); et bilde av Biret ennallaan
  if (NBL_SRC !== "eng") text = text.replace(/(?<!\p{L})((?:få|får|fikk|fått|låne|låner|lånte|lånt|kjøpe|kjøper|kjøpte|kjøpt|arve|arver|arvet|motta|mottar|mottok|mottatt)(?: (?!av )\p{Ll}+){1,5}) av (\p{Lu}\p{Ll}+)(?![\p{L}])/gu, (m0, a, n) => (/(bilde|bildet|bilder|foto|fotoet|portrett|film|filmen|tegning|maleri|sang|sangen|kopi)$/.test(a) || !lauseNameId(n) ? m0 : `${a} fra ${n}`));
  if (NBL_SRC !== "eng") text = text.replace(/(?<!\p{L})hør(er?|te|t|)((?: (?:jeg|du|han|hun|vi|dere|de|ikke))*) på(?= )/giu, (m0, e, mid) => (/^H/.test(m0) ? "L" : "l") + "ytt" + ({ __proto__: null, er: "er", e: "e", te: "et", t: "et" }[e.toLowerCase()] || "") + mid).replace(/(?<!\p{L})(lytt(?:er|e|et|)(?: (?:jeg|du|han|hun|vi|dere|de|ikke))*) til(?= )/giu, "$1").replace(/(?<!\p{L})utsatt (?=(?:til )?xx[iu]wd|til )/giu, "xxutsatt ").replace(/xxutsatt (?:til )?xxuwd/g, "xxutsatt xxiwd");  // høre på, lytte til = guldalit + akkusatiivi; utsatt til = maŋiduvvon
  if (/\d\.\d/.test(String(text || ""))) return String(lauseNbTranslate0(String(text).replace(/(\d)\.(?=\d)/g, "$1" + DOT), choice) || "").replace(/\u2024/g, ".");
  return lauseNbTranslate0(text, choice);
}
function lauseNbTranslate0(text, choice = {}) {
  // Useampi virke: jokainen erikseen (Klart jeg forstår! utbrøt bestemor.)
  // Järjestysluvun piste (5. mai, 12. i hver måned) ei katkaise virkettä
  const parts0 = String(text || "").match(/[^.!?]+[.!?]+["»”]?\s*|[^.!?]+$/g);
  const parts = parts0 && parts0.reduce((acc, p) => { const prev = acc[acc.length - 1]; if (prev && /\b\d{1,2}\.\s*$/.test(prev) && /^\s*\p{Ll}/u.test(p)) acc[acc.length - 1] = prev + p; else acc.push(p); return acc; }, []);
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
      r = String(r).replace(/(?<!\p{L})(\p{L}+)(?!\p{L})/gu, (w) => { const c = NBL_COND_LEAT[w.toLowerCase()]; return c ? (/^\p{Lu}/u.test(w) ? c.charAt(0).toUpperCase() + c.slice(1) : c) : w; });
      // ehtolauseen jälkeen päälause alkaa de-sanalla (Jus ..., de mun boađášin)
      r = r.replace(/^((?:Jus|jus) [^,]+), (?!de )/u, "$1, de ");
      // de livččen mun boahtán = de mun livččen boahtán (subjekti ennen apuverbiä kuten de mun boađášin)
      r = r.replace(/, de (livč\p{L}+) (mun|don|son|mii|dii|sii|moai|doai|soai) /u, ", de $2 $1 ");
      r = r.replace(/, de (in|it|ii|eat|ehpet|eai|ean|eahppi|eaba) (livč\p{L}+) (mun|don|son|mii|dii|sii|moai|doai|soai) /u, ", de $3 $1 $2 ");
    }
    if (NBL_DEPTH === 1 && r && /^\s*kunne (jeg|du|vi|dere|han|hun|de) .*\?/i.test(String(text || ""))) r = nblPolite(String(r));  // Kunne du hjelpe meg? = Sáhtášitgo
    // giftet seg, ble gift: mennyt aika (moottori antoi perusmuodon náitalit)
    if (NBL_DEPTH === 1 && r && NBL_SRC !== "eng" && /(?<!\p{L})(giftet|gifta) (seg|meg|deg|oss|dere)(?!\p{L})|(?<!\p{L})(ble|blei) (?:\p{L}+ )?gift(?=\s*(?:[.,;!?]|$|i |på |for |med |da |og ))/iu.test(String(text || "")) && !/(?<!\p{L})(har|hadde|er|var)(?!\p{L})/iu.test(String(text)))
      r = String(r).replace(/(?<!\p{L})náital(?:it|a|an|at)(?!\p{L})/u, (w, at, all0) => { const b = all0.slice(0, at).toLowerCase().match(/(?<!\p{L})(mun|don|son|moai|soai|mii|dii|sii)(?!\p{L})/gu), s = b && b[b.length - 1];
        return { __proto__: null, mun: "náitalin", don: "náitalit", mii: "náitaleimmet", dii: "náitaleiddet", sii: "náitale" }[s] || (!s && / ja /.test(all0.slice(0, at)) ? "náitale" : "náitalii"); });
    if (NBL_DEPTH === 1 && r && NBL_SRC !== "eng" && /(?<!\p{L})(blir|ble|bli) (?:(?:jeg|du|han|hun|vi|dere|de|barna|mor|far|\p{Lu}\p{Ll}+) )?hjemme(?!\p{L})/iu.test(String(text || "")) && /(?<!\p{L})b[áa][hz]\p{L}+/u.test(r)) r = String(r).replace(/(?<!\p{L})ruovttus(?!\p{L})/u, "ruoktot");  // bli hjemme = báhcit ruoktot (sanakirjan esimerkki)
    return r;
  } finally { if (--NBL_DEPTH === 0) NBL_COND = false; }
}
// Vaatteet: ta på (seg) jakken = coggat, ta av (seg) skoene = nuollat, kle på seg = gárvodit, kle av seg = nuoladit (sanakirja).
// Ennen ta på deg = váldit eret dus eli päinvastoin (B170-163). ta på seg ansvaret ja ta på ovnen ennallaan
const NBL_WEAR = "(?:\\p{L}*jakk(?:e|en|a|er|ene)|\\p{L}*sko(?:en|a|ene)?|\\p{L}*klær(?:ne|ene)?|lu(?:e|en|a|er|ene)|\\p{L}*vott(?:en|er|ene)?|\\p{L}*hansk(?:e|en|er|ene)|\\p{L}*sokk(?:en|er|ene)?|\\p{L}*buks(?:e|en|a|er|ene)|\\p{L}*skjort(?:e|en|a|er|ene)|\\p{L}*genser(?:en|e|ne)?|\\p{L}*kjole(?:n|r|ne)?|skjerf(?:et|ene)?|\\p{L}*koft(?:e|en|a|er|ene)|\\p{L}*støvl(?:er|ene)|hatt(?:en|er|ene)?|briller?(?:ne|ene)?|belte(?:t|r)?|skjørt(?:et|ene)?|\\p{L}*frakk(?:en|er|ene)?|kåp(?:e|en|a|er|ene)|regntøy(?:et)?|\\p{L}*hjelm(?:en|er|ene)?)";
function nblWear(text) {
  const R = "(?:seg|meg|deg|oss|dere)", M = "((?: (?:jeg|du|han|hun|vi|dere|de|ikke|også|bare|alltid|barna|barnet|mamma|pappa|mor|far)){0,2})", AT = "((?:(?:min|mitt|mine|din|ditt|dine|sin|sitt|sine|en|ei|et|noen|de|den|det|nye?|varme?|gamle|rene?|tørre?|våte?|andre) ){0,3})", TA = "(?<!\\p{L})(ta|tar|tok|tatt|kle|kler|kledde|kledd)", E = "(?!\\p{L})";
  const on = (p) => (/^på$/i.test(p) ? "o" : "f"), X = (v, k) => `xxv${k}${v}`;  // merkkisana: nblForms ja nblCandidates0 tuntevat, siru näyttää kirjoitetun sanan
  let s = text.replace(new RegExp(`${TA}${M} (på|av)(?: ${R})? ${AT}(${NBL_WEAR})${E}`, "iu"), (m, v, mid, p, a, w) => `${X(v, on(p))}${mid} ${a}${w}`);
  if (s === text) s = text.replace(new RegExp(`${TA}${M} ${AT}(${NBL_WEAR})( (?:min|mitt|mine|din|ditt|dine|sin|sitt|sine))? (på|av)(?: ${R})?(?=\\s*(?:[.,!?]|$))`, "iu"), (m, v, mid, a, w, q, p) => `${X(v, on(p))}${mid} ${a}${w}${q || ""}`);
  if (s === text) s = text.replace(new RegExp(`(?<!\\p{L})(ta|tar|tok|tatt)${M} (på|av) ${R}(?=\\s*(?:[.,!?]|$))|(?<!\\p{L})(kle|kler|kledde|kledd)${M}(?: (på|av))? ${R}${E}`, "iu"), (m, v, mid, p, v2, mid2, p2) => X(v || v2, /^av$/i.test(p || p2 || "") ? "n" : "g") + (mid || mid2 || ""));
  return s;
}
function lauseNbTranslate1x(text, choice) {
  if (NBL_SRC !== "eng") {
    text = nblWear(String(text || ""));
    // Jeg har ingen penger igjen, Vi har ikke flere bøker = ii leat šat (kuten ikke mer; oli fas, máŋga)
    text = text.replace(/(?<!\p{L})(ha|har|hadde)((?: (?:jeg|du|han|hun|vi|dere|de))?) (?:ingen flere|ingen mer|ikke flere) (?!enn(?!\p{L}))/iu, "$1$2 ikke mer ")
      .replace(/(?<!\p{L})(har|hadde)((?: (?:jeg|du|han|hun|vi|dere|de))?) (?:ingen|ikke noen|ikke noe|ikke) ((?!mer |flere )\p{L}+) igjen(?=\s*(?:[.!?]|$))/iu, "$1$2 ikke mer $3");
  }
  if (choice) NBL_CHOICE = choice; lauseNbLast = [];
  if (NBL_SRC !== "eng") text = String(text || "").replace(/[\p{L}]+/gu, (w) => { const n = NBL_NN[w.toLowerCase()]; return n && n !== w.toLowerCase() ? (/^\p{Lu}/u.test(w) ? n.charAt(0).toUpperCase() + n.slice(1) : n) : w; });
  if (NBL_SRC !== "eng") text = String(text || "").replace(/\b(ble|blei|blir) (du|han|hun|jeg|vi|de|dere|den|det|hen) (født|fødd)\b/giu, "$2 $1 $3");
  text = String(text || "").replace(/([^,\s]) og (det|den|dette|da|så|nå|derfor|her|der) (\S+) (jeg|du|han|hun|vi|dere|de)\b/giu, "$1, og $2 $3 $4");
  if (NBL_SRC !== "eng") text = text.replace(/(^|, og )(det|dette) (?!(?:er|var|blir|ble|har|hadde|kan|kunne|skal|skulle|vil|ville|må|måtte|går|gikk|regner|regnet|snør|snødde|blåser|blåste|tordner|lyner|finnes|fins|står|sto|ligger|lå|kommer|kom|hender|skjer|skjedde|gjelder|handler|synes|syntes|mener|mente)\b)(\p{L}+) (jeg|du|han|hun|vi|dere|de)\b/giu, (m0, pre, d, v, p) => `${pre}${pre ? p : p.charAt(0).toUpperCase() + p.slice(1)} ${v} ${d.toLowerCase()}`);  // Det vet jeg = Jeg vet det = Mun dieđán dan  // Mange er glade og det vet jeg = …, ja dan dieđán  // Når ble du født = Goas don riegádit
  // Kielto käskyn perässä: Røyk ikke her! = Ikke røyk her! (Ale borggut dáppe), Ta det ikke! = Ikke ta det! (ennen kielto katosi; 25.12.)
  if (NBL_SRC !== "eng" && !/\?\s*["»”]?$/.test(text)) {
    const mk = String(text).match(/^(\s*["«“]?)(\p{L}+)( (?:det|den|dette|denne|disse|meg|deg|oss|ham|henne|dem))? ikk(?:e|je)(?= (\p{L}+)|[.! ]|$)(.*)$/iu);
    const ma = mk ? nblForms(mk[2].toLowerCase()).filter((a) => a.pos === "V") : [];
    if (mk && ma.some((a) => a.cell === "Imp") && !/^(jeg|du|han|hun|vi|dere|de|man|hen|noen|alle)$/i.test(mk[4] || "")
        && (/!/.test(text) || !ma.some((a) => /^(Prs|Prt)$/.test(a.cell))))
      text = `${mk[1]}Ikke ${mk[2].toLowerCase()}${mk[3] || ""}${mk[5]}`;
  }
  const raw = String(text || "").trim(), end = (raw.match(/[.!?]+$/) || [""])[0], body = raw.slice(0, raw.length - end.length).trim();
  // spille fotball / kort = speallat, spille gitar = čuojahit; englannin play ilman peliä tai soitinta = stoahkat (25.12.)
  const instr = /(?<!\p{L})(gitar|piano|fele|fiolin|\p{L}*salme|\p{L}*sanger?|vise|band|popgruppe?|orkester|melodi|trekkspill|tromme|fløyte|orgel|munnspill|musikk|sang|låt|plate|konsert|guitar|violin|fiddle|drum|flute|organ|music|song|accordion)/iu.test(body);
  NBL_VERB_PREF.spille = instr ? "čuojahit" : "speallat";
  if (NBL_SRC === "eng" && instr) NBL_VERB_PREF.spille = "čuojahit";
  NBL_VERB_PREF.gather = "čohkket";
  NBL_VERB_PREF.think = /(?<!\p{L})(?:xxvb)?(?:think|thinks|thinking|thought) (?:(?:a lot|so much|often|only|always) )?(?:about|of)(?!\p{L})/iu.test(body) ? "jurddašit" : undefined;  // think about = jurddašit (oli jáhkán; B170-045)
  NBL_VERB_PREF.play = instr ? "čuojahit" : /(?<!\p{L})(football|soccer|cards|\p{L}*koarttaid|chess|hockey|handball|basketball|tennis|volleyball|golf|bingo)(?!\p{L})/iu.test(body) ? "speallat" : undefined;
  NBL_CARDS = /(?<!\p{L})(?:spil|play)\p{L}* (?:\p{L}+ )?(?:kort|cards)(?!\p{L})/iu.test(body);
  const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
  // Mamma baker brød, Far tegner et hus: sukulaisnimi alussa on subjekti ja -r-sana verbi (ennen "bađat", "Luoittit"; 25.12.)
  if (NBL_SRC !== "eng") {
    const kin = body.match(/^(far|mor|mamma|pappa|bestemor|bestefar) (\p{Ll}+(?:r|te|de|dde))(?= |$)/iu);
    if (kin && kin[2] !== "er" && nblForms(kin[2].toLowerCase()).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)))
      return lauseNbTranslate1({ __proto__: null, far: "Faren", pappa: "Faren", mor: "Moren", mamma: "Moren", bestemor: "Bestemoren", bestefar: "Bestefaren" }[kin[1].toLowerCase()] + body.slice(kin[1].length) + end, choice);
  }
  // La oss gå hjem = Mannot ruoktot (käskymuodon monikon 1. persoona kuten englannin let's; 25.12., ennen "Divttii min mannat")
  if (NBL_SRC !== "eng") {
    const lo = body.match(/^la oss (\p{L}+)(.*)$/iu);
    if (lo && lo[1].toLowerCase() !== "ikke") {
      const inf = lo[1].toLowerCase(), prs = { __proto__: null, "gjøre": "gjør", "være": "er", "vite": "vet", "si": "sier" }[inf] || inf + "r", tr = lauseNbTranslate1(`Vi ${prs}${lo[2]}${end || "."}`, choice);
      for (const c of nblCandidates(inf, "V").slice(0, 6)) {
        const pl = loadWord(c.id).paradigm.get("Ind+Prs+Pl1") || [], imp = nblForm(c.id, "Imprt+Pl1"), hit = pl.find((f) => tr.startsWith(`Mii ${f}`) && !/^\p{L}/u.test(tr.slice(4 + f.length)));
        if (hit && imp) return cap(imp + tr.slice(4 + hit.length).replace(/[.!?]+$/, "")) + end;
      }
    }
    // Har du barn? = Leatgo dus mánát (monikko); ved universitetet / skolen = -s; er sen = maŋŋit; sola står opp = geavvá
    const b2 = body.replace(/^((?!(?:jeg|du|han|hun|vi|dere|de|det|den|hvem|er|var) )(?:\p{L}+ ){1,3})(er|var)( ikke| veldig)? tørste?$/iu, (m0, n, v, x) => `${n}${/^er$/i.test(v) ? "har" : "hadde"}${/ikke/.test(x || "") ? x : ""} tørst`).replace(/^(er|var) ((?!(?:jeg|du|han|hun|vi|dere|de|det|den) )(?:\p{L}+ ){1,3})tørste?$/iu, (m0, v, n) => `${/^er$/i.test(v) ? "Har" : "Hadde"} ${n}tørst`).replace(/^(har (?:du|dere|de|han|hun)) barn$/i, "$1 mange barn").replace(/\bved (?=(?:universitetet|høgskolen|høyskolen|skolen|videregående)\b)/gi, "på ")
      .replace(/^(sola|solen|sol) står opp\b/i, "sola hever seg").replace(/^((?:når|hvor ofte) )går ((?:den )?(?:neste |siste |første )?(?:bussen?|toget?|båten?|flyet?|ferjen?|ferja|fergen?|ferga))\b/i, "$1drar $2")
      .replace(/^((?:neste |siste |første )?(?:bussen?|toget?|båten?|flyet?|ferjen?|ferja|fergen?|ferga)) går (?=(?:klokka|klokken|kl|snart|nå|om|i|tidlig|sent)\b)/i, "$1 drar ")
      .replace(/\b(ikke .*?)ennå(?!\p{L})/iu, "$1xxvel").replace(/\b(kommer|kom|komme) på (?=(?:man|tirs|ons|tors|fre|lør|søn)dag(?!e))/i, "$1 ").replace(/^(er|var) (du|dere|han|hun|de) (sulten|sultne)$/i, (m0, v, p) => ({ __proto__: null, er: { du: "xxlgs2", dere: "xxlgp2", han: "xxlgs3", hun: "xxlgs3", de: "xxlgp3" } }[v.toLowerCase()] || {})[p.toLowerCase()] || m0)
      .replace(/^kan (du|dere|han|hun|de) svømme\b/i, (m0, p) => ({ __proto__: null, du: "xxmhs2", dere: "xxmhp2", han: "xxmhs3", hun: "xxmhs3", de: "xxmhp3" })[p.toLowerCase()]).replace(/^laget (?=(?:mitt |ditt |vårt )?(?:spiller|spilte|vant|vinner|tapte|taper|trener|trente|er|var|har|skal)\b)/i, "gruppa ");
    const se = body.match(/^((?:unnskyld|beklager),? )?(?:at )?(jeg|vi|du|han|hun|de|dere) (?:er|kommer) (?:for )?(?:sent?|sene|sent ute|forsinket)$/i);
    if (se && !/^(han|hun|de|dere|du|vi|jeg) kommer (?!for )/i.test(se[2] + " " + body.split(se[2]).pop().trim())) { const [p, l] = NBL_STATE_SUBJ[se[2].toLowerCase()]; return (se[1] ? `Ándagassii, ${p}` : cap(p)) + ` ${l} maŋŋit${end}`; }
    if (b2 !== body && !/mange barn$/.test(b2)) return lauseNbTranslate1(b2 + end, choice);
    if (b2 !== body && /mange barn$/.test(b2)) { const r = lauseNbTranslate1(b2 + end, choice); if (/^Leatgo|^Leago/.test(r)) return `${r.replace(/^Leago/, "Leatgo").split(" ").slice(0, 2).join(" ")} mánát${end}`; }
  }
  // for fort / for sakte / for varm = altfor … (menddo), lauseen lopussa; ei "for alltid" tms.
  if (NBL_SRC !== "eng" && /(?<!alt|\p{L})for (fort|raskt|sakte|tidlig|sent|seint|mye|lite|varm|kald|stor|liten|dyr|vanskelig|tung|høy|lav|lang|kort|gammel|ung|varmt|kaldt|stort|lite|dyrt|langt|høyt)$/iu.test(body))
    return lauseNbTranslate1(body.replace(/for (\p{L}+)$/iu, "altfor $1") + end, choice);
  // Nimi: hva heter du = mii du namma lea, jeg heter Ole = mu namma lea Ole
  let m = body.match(/^hva heter (du|han|hun|dere|de|vi)$/i);
  if (m) return `Mii ${NBL_SME_PRON[NBL_PRON[m[1].toLowerCase()][0]].Gen} namma lea${end || "?"}`;
  m = body.match(/^hva heter (.+)$/i);
  if (m && !/^(du|han|hun|dere|de|vi)$/i.test(m[1])) {
    const g = lauseNbTranslate1("om " + m[1], choice).replace(/[.!?]+$/, "");
    if (/ birra$/.test(g)) return `Mii ${g.replace(/ birra$/, "").replace(/^./, (c) => c.toLowerCase())} namma lea${end || "?"}`;
  }
  m = body.match(/^(jeg|du|han|hun|vi|dere|de) heter (\S+(?: \p{Lu}\S*)*)(?:,? og (.+))$/iu);
  if (m) return `${cap(NBL_SME_PRON[NBL_PRON[m[1].toLowerCase()][0]].Gen)} namma lea ${m[2]} ja ${lauseNbTranslate1(m[3] + end, choice).replace(/^./, (c) => c.toLowerCase())}`;
  // Gutten heter Ánte = Gándda namma lea Ánte
  m = body.match(/^((?:[\p{L}]+ ){0,2}[\p{L}]+) (heter|het) (\p{Lu}\S*?)(?:,? (og|men) (.+))?$/u);
  if (m && !/^(hva|jeg|du|han|hun|vi|dere|de|det|den|som)$/i.test(m[1]) && !/\b(som|hva)\b/i.test(m[1])) {
    const g = lauseNbTranslate1("om " + m[1].charAt(0).toLowerCase() + m[1].slice(1), choice).replace(/[.!?]+$/, "");
    if (/ birra$/.test(g)) return `${cap(g.replace(/ birra$/, ""))} namma ${m[2] === "het" ? "lei" : "lea"} ${m[3]}${m[4] ? ` ${m[4] === "og" ? "ja" : "muhto"} ${lauseNbTranslate1(m[5] + end, choice).replace(/^./, (c) => c.toLowerCase())}` : end}`;
  }
  m = body.match(/^(jeg|du|han|hun|vi|dere|de) heter (.+)$/i);
  if (m) return `${cap(NBL_SME_PRON[NBL_PRON[m[1].toLowerCase()][0]].Gen)} namma lea ${m[2]}${end}`;
  m = body.match(/^navnet (?:til|på) (.+?) er (\p{Lu}[^,]*)$/iu);
  if (m && /^\p{Lu}/u.test(m[2])) return lauseNbTranslate1(`${cap(m[1])} heter ${m[2]}${end}`, choice);
  // Hunden vår heter Runne = Min beatnaga namma lea Runne (25.12.; ennen "báhkat"): omistajan genetiivi om-lauseen kautta
  m = body.match(/^((?!(?:jeg|du|han|hun|vi|dere|de|hva|hvem|den|det|dette|denne)\b)\p{L}+(?: \p{L}+){0,2}) (?:heter|het) (\p{Lu}[^,]*)$/iu);
  if (m && /^\p{Lu}/u.test(m[2])) {
    const g = lauseNbTranslate1("om " + m[1].replace(/^./, (c) => c.toLowerCase()), choice).replace(/[.!?]+$/, "");
    if (/ birra$/.test(g) && !/\[/.test(g)) return `${cap(g.replace(/ birra$/, ""))} namma ${/ het /i.test(body) ? "lei" : "lea"} ${m[2]}${end}`;
  }
  // Puuttuva at sanomis- ja ajattelemisverbin jälkeen (Jeg trodde det var sant = Mun jáhkken ahte dat lei duohta)
  {
    const V = "tror|trodde|tenker|tenkte|mener|mente|vet|visste|sier|sa|håper|håpet|føler|følte|ser|hører|hørte|regner med|antar|trur|trudde";
    const P = "jeg|du|han|hun|vi|dere|de|det|den|man";
    const F = "er|var|har|hadde|kan|kunne|skal|skulle|vil|ville|må|måtte|blir|ble|får|fikk|kommer|kom|går|gikk";
    const b2 = body.replace(new RegExp(`(^|\\s)(${V}) (${P}) (${F})(?=\\s|$)`, "i"), "$1$2 at $3 $4").replace(new RegExp(`(^|\\s)(${V}) (${P}) (${P}) (${F})(?=\\s|$)`, "i"), "$1$2 $3 at $4 $5");
    if (b2 !== body) return lauseNbTranslate1(b2 + end, choice);
  }
  // Epäsuora kysymys om-sanalla: Jeg lurer på om han kommer = Mun imaštalan boahtágo son
  m = body.match(/^(.*?(?:lurer på|lurte på|spør|spurte|vet ikke|visste ikke|undrer meg på|lurer))\s+om\s+(jeg|du|han|hun|vi|dere|de|det|man)\s+(\S+)(.*)$/i);
  if (m) {
    const main = lauseNbTranslate1(m[1].replace(/\s+på$/i, ""), choice).replace(/[.!?]+$/, "");
    const sub = lauseNbTranslate1(`${m[3]} ${m[2]}${m[4]}?`, choice).replace(/[.!?]+$/, "");
    return `${main} ${sub.charAt(0).toLowerCase()}${sub.slice(1)}${end}`;
  }
  // englannista: I do not know if he will come / She asked if I was tired (apuverbi eteen kuten kysymyksessä)
  if (NBL_SRC === "eng" && (m = body.match(/^(.*?\b(?:know|knows|knew|wonder|wonders|wondered|ask|asks|asked)(?: (?:me|him|her|us|them|xxdeg|you))?) xxom (i|you|he|she|it|we|they) (am|is|are|was|were|has|have|had|can|could|will|would)( .*)$/i))) {
    const main = lauseNbTranslate1(m[1], choice).replace(/[.!?]+$/, "");
    const sub = lauseNbTranslate1(`${m[3]} ${m[2]}${m[4]}?`, choice).replace(/[.!?]+$/, "");
    if (main && sub && /^\S*(go|gos)( |$)/i.test(sub)) return `${main} ${sub.charAt(0).toLowerCase()}${sub.slice(1)}${end}`;
  }
  // I do not know if he comes = In dieđe boahtágo son (päälauseen verbi ilman apuverbiä)
  if (NBL_SRC === "eng" && (m = body.match(/^(.*?(?:\b|xxvb)(?:know|knows|knew|wonder|wonders|wondered|ask|asks|asked)(?: not)?(?: (?:me|him|her|us|them|xxdeg|you))?) xxom ((?:i|you|he|she|it|we|they) .*)$/i))) {
    const main = lauseNbTranslate1(m[1], choice).replace(/[.!?]+$/, ""), sub = /^(Mun|Don|Son|Dat|Mii|Dii|Sii) (\p{Ll}+)( .*)?$/u.exec(lauseNbTranslate1(`${m[2]}.`, choice).replace(/[.!?]+$/, ""));
    if (main && sub && !/go$/.test(sub[2])) return `${main} ${sub[2]}go ${sub[1].toLowerCase()}${sub[3] || ""}${end}`;
  }
  // X har det bra = X:s manná bures (Jeg har det bra, takk = Mus manná bures, giitu)
  m = body.match(/^(jeg|du|han|hun|vi|dere|de) har det (bra|fint|godt)(.*)$/i);
  if (m) { const rest = m[3].replace(/^,\s*/, ""); return `${cap(NBL_SME_PRON[NBL_PRON[m[1].toLowerCase()][0]].Loc)} manná bures${rest ? ", " + lauseNbTranslate1(rest + end, choice).replace(/^./, (c) => c.toLowerCase()) : end}`; }
  // være opptatt av = beroštit (Han er opptatt av språket = Son berošta gielas)
  if (/\b(er|var) (svært |veldig |særlig )?opptatt av\b/i.test(body)) return lauseNbTranslate1(body.replace(/\b(er|var) (svært |veldig |særlig )?opptatt av\b/i, (x, v) => v.toLowerCase() === "var" ? "brydde seg om" : "bryr seg om") + end, choice);
  // har som mål å = galgá (Organisasjonen har som mål å styrke … = … galgá nannet …)
  if (/\bhar som (mål|målsetting) å(?=\s|$)/i.test(body)) return lauseNbTranslate1(body.replace(/\bhar som (mål|målsetting) å(?=\s|$)/i, "skal") + end, choice);
  // Alkeislauseet 25.12.: suunnat, matka, kotipaikka, valot
  m = body.match(/^(.*?)\s*(ta|sving|snu|gå|kjør) til (venstre|høyre)$/i);
  if (m && !m[1]) return `${/ta|sving|snu/i.test(m[2]) ? "Jorgal" : /gå/i.test(m[2]) ? "Mana" : "Vuoje"} ${/v/i.test(m[3]) ? "gurut" : "olgeš"}beallái${end}`;
  if (/^gå rett (fram|frem|framover)$/i.test(body)) return `Mana njuolga ovddosguvlui${end}`;
  m = body.match(/^(.+) (er|ligger|var|lå) (?:på|til) (venstre|høyre)(?: side)?$/i);
  if (m) { const g = lauseNbTranslate1(`${m[1]} ${/var|lå/i.test(m[2]) ? "var" : "er"} her`, choice).replace(/[.!?]+$/, ""); if (/ dáppe$/.test(g)) return g.replace(/^Lea dáppe$/, "Dat lea dáppe").replace(/ dáppe$/, ` ${/^v/i.test(m[3]) ? "gurut" : "olgeš"}bealde`) + end; }
  m = body.match(/^hvor (?:langt|langt unna|langt borte) er (?:det )?(?:til )?(.*?)(?: unna| borte)?$/i);
  if (m && (/unna|borte/i.test(body) || !/ til /.test(body)) && /^(det)?$/i.test(m[1])) return `Man guhkkin dat lea${end}`;
  m = body.match(/^(jeg|du|han|hun|vi|dere|de) (er|var) fra ([A-ZÆØÅÁČĐŊŠŦŽ]\S+)$/i);
  if (m && /^\p{Lu}/u.test(m[3])) { const g = lauseNbTranslate1(`${m[1]} ${m[2]} i ${m[3]}${end}`, choice); return g.replace(/ (\S+)$/, " eret $1"); }
  if (/^(slå|skru) av (lyset|lyset!)$/i.test(body) || /^slukk lyset$/i.test(body)) return `Jáddat čuovgga${end}`;
  m = body.match(/^(jeg|du|han|hun|vi|dere|de) kjører (barna|barnet) til (.+)$/i);
  if (m) return lauseNbTranslate1(`${m[1]} følger ${m[2]} til ${m[3]}${end}`, choice).replace(/^(\S+) \S+ /, (x, p) => `${p} ${{ __proto__: null, Mun: "doalvvun", Don: "doalvvut", Son: "doalvu", Mii: "doalvut", Dii: "doalvubehtet", Sii: "dolvot" }[p] || "doalvu"} `).replace(/mánáide|mánáin|mánáiguin/, "mánáid").replace(/ mánnái | mánáin /, " máná ");
  // verdens beste = máilmmi buoremus (ei verdi "árvu"); bli hjemme = báhcit ruoktot (sanakirjan esimerkki)
  if (/(?<!\p{L})verdens(?!\p{L})/iu.test(body)) { const g = lauseNbTranslate1(body.replace(/(?<!\p{L})verdens(?!\p{L})/iu, "landets") + end, choice); if (/(?<!\p{L})[Rr]iikka(?!\p{L})/u.test(g)) return g.replace(/(?<!\p{L})([Rr])iikka(?!\p{L})/u, (x, c) => (c === "R" ? "Máilmmi" : "máilmmi")); }
  // laite virker (ikke) = toimii; virker + adjektiivi / å = vaikuttaa (váikkuhit)
  if (/(?<!\p{L})virke(r|t)?( ikke| igjen| bra| godt| dårlig)*$/iu.test(body)) return lauseNbTranslate1(body.replace(/(?<!\p{L})virke(r|t)?(?=( ikke| igjen| bra| godt| dårlig)*$)/iu, (x, t) => (t === "t" ? "fungerte" : "fungere" + (t || ""))) + end, choice);
  // betale med kort = kortilla (goarttain), ei kort = lyhyt (25.12.)
  if (/\bbetal\p{L}* (.* )?med kort$/iu.test(body)) return lauseNbTranslate1(body.replace(/kort$/i, "bankkort") + end, choice).replace(/báŋkogoarttain|báŋkokoarttain/, "goarttain");
  // være glad i = liikot (Jeg er glad i deg = Mun liikon dutnje)
  { const g = body.match(/^(jeg|vi|han|hun|de) er (?:så |veldig )?glad i (deg|dere|ham|henne|dem|meg)$/i);  // ihmisestä = rakastaa (kuten saamesta norjaksi)
    if (g) return lauseNbTranslate1(`${g[1]} elsker ${g[2]}${end}`, choice); }
  if (/\b(er|var) (så )?glad i\b/i.test(body)) return lauseNbTranslate1(body.replace(/\b(er|var) (så )?glad i\b/i, (x, v) => v.toLowerCase() === "var" ? "likte" : "liker") + end, choice);
  // Hodet mitt gjør vondt = Jeg har vondt i hodet
  m = body.match(/^(\p{L}+) (min|mi|mitt|din|di|ditt|hans|hennes|vår|vårt|deres) (gjør|gjorde) vondt$/iu);
  if (m) return lauseNbTranslate1(`${{ __proto__: null, m: "jeg", d: "du", hans: "han", hennes: "hun", v: "vi", deres: "de" }[m[2].toLowerCase()] || { __proto__: null, m: "jeg", d: "du", v: "vi" }[m[2][0].toLowerCase()]} ${/^gjorde$/i.test(m[3]) ? "hadde" : "har"} vondt i ${m[1].toLowerCase()}${end}`, choice);
  // X har vondt i hodet = Mu oaivi bávččasta
  m = body.match(/^(jeg|du|han|hun|vi|dere|de) (har|hadde) vondt i (\S+)$/i);
  if (m) { const g = lauseNbTranslate1("om " + m[3], choice).replace(/[.!?]+$/, "").replace(/ birra$/, ""); const n = lauseNbTranslate1(m[3], choice).replace(/[.!?]+$/, ""); if (n) return `${cap(NBL_SME_PRON[NBL_PRON[m[1].toLowerCase()][0]].Gen)} ${n.charAt(0).toLowerCase() + n.slice(1)} ${m[2].toLowerCase() === "hadde" ? "bávččagii" : "bávččasta"}${end}`; }
  if (/^det (gjør|gjorde) vondt$/i.test(body)) return (/gjorde/i.test(body) ? "Bávččagii" : "Bávččasta") + end;  // oli Dahká bávččas
  // Ryggen gjør vondt = Sealgi bávččasta, Magen til Per gjør vondt / Per har vondt i magen = Pera čoavji bávččasta (oli "dahká bákčasa")
  { const g = body.match(/^(?:xxsme(\S+) )?(\p{L}+(?:e[nt]|a)) (gjør|gjorde) vondt$/iu) || (() => { const x = body.match(/^(\p{Lu}\p{Ll}+) (har|hadde) vondt i (\p{Ll}+)$/u), o = x && lauseNameId(x[1]) && lauseNameForm(x[1], "Sg+Gen"); return o ? [0, o, x[3], x[2]] : null; })();
    const n = g && nblForms(g[2].toLowerCase()).some((a) => a.pos === "N" && /^Sg.*Def/.test(a.cell || "")) ? lauseNbTranslate1(g[2].toLowerCase(), choice).replace(/[.!?]+$/, "") : "";
    if (n && !/[\s\[]/.test(n)) return `${g[1] ? g[1] + " " + n.toLowerCase() : cap(n)} ${/^(gjorde|hadde)$/i.test(g[3]) ? "bávččagii" : "bávččasta"}${end}`; }
  // Mielipide: jeg synes (at) X = mu mielas X; det synes jeg = nu orru mu mielas
  m = body.match(/^det (synes|syntes) (jeg|du|han|hun|vi|dere|de)$/i);
  if (m) return `Nu orru ${NBL_SME_PRON[NBL_PRON[m[2].toLowerCase()][0]].Gen} mielas${end}`;
  m = body.match(/^(jeg|du|han|hun|vi|dere|de) (synes|syntes) (?:at )?(.{3,})$/i);
  if (m && !/^(om|seg|synd)\b/i.test(m[3])) {
    const rest = lauseNbTranslate1(m[3] + end, choice);
    return `${cap(NBL_SME_PRON[NBL_PRON[m[1].toLowerCase()][0]].Gen)} mielas ${rest.charAt(0).toLowerCase()}${rest.slice(1)}`;
  }
  // Det + olemassaoloverbi + … + paikan prepositiolauseke: paikka alkuun (Det er varmt i bilen = Biillas lea báhkas)
  m = body.match(/^(det) (er|var|står|sto|stod|ligger|lå|henger|hang|sitter|satt|finnes|fins|fantes|vokser|bor|bodde|blir|ble) (?!ikke\b|det\b|den\b|de\b|min\b|mitt\b|mine\b|din\b|ditt\b|hans\b|hennes\b|vår\b|som\b|at\b)([^,]+?) ((?:i|på|under|over|ved|bak|foran|hos|blant|inne i|ute på) [^,]+)$/i);
  if (m && !/\b(som|at|når|hvis|fordi|og)\b/i.test(m[3] + " " + m[4]) && m[3].split(" ").length <= 4 && !/\d|\b(prosent|kroner|ti|to|tre|fire|fem|hundre|tusen)\b/i.test(m[4])) {
    return lauseNbTranslate1(m[2].toLowerCase() === "er" || m[2].toLowerCase() === "var" ? `${m[4]} ${m[2]} det ${m[3]}${end}` : `${m[4]} ${m[2]} ${m[3]}${end}`, choice);
  }
  // Korostuslause: Det er de som tar … = Sii váldet … (som subjektina)
  m = body.match(/^det (er|var) ((?:jeg|du|han|hun|vi|dere|de|[\p{L}-]+(?: [\p{L}-]+)?)) som (\S+)(.*)$/iu);
  if (m && !/^(ikke|en|et|ei|mange|lite|mye|viktig|klart|sant|derfor|nettopp)$/i.test(m[2].split(" ")[0])) {
    const v = m[3].toLowerCase(), vf = NBL_MODAL[v] || /^(er|var|har|hadde|blir|ble)$/.test(v) || nblForms(v).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell));
    if (vf) { const subj = { __proto__: null, jeg: "jeg", du: "du", han: "han", hun: "hun", vi: "vi", dere: "dere", de: "de" }[m[2].toLowerCase()] || m[2]; return lauseNbTranslate1(`${subj} ${m[3]}${m[4]}${end}`, choice); }
  }
  // Kysymyssana + lopun prepositio (Hvem snakket du med? = Geainna don humat?)
  m = body.match(/^(hvem|hva) (.+) (med|om|til|fra|for|i|på)$/i);
  if (m) {
    const Q = { __proto__: null, hvem: { med: "geainna", om: "gean birra", til: "geasa", fra: "geas", for: "geasa", i: "geas", på: "gean" }, hva: { med: "mainna", om: "man birra", til: "masa", fra: "mas", for: "masa", i: "mas", på: "maid" } }[m[1].toLowerCase()][m[3].toLowerCase()];
    const r = lauseNbTranslate1(`${m[1]} ${m[2]}${end || "?"}`, choice);
    if (Q) return r.replace(/^\S+/, Q.charAt(0).toUpperCase() + Q.slice(1));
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
    if (ex) { lauseNbLast = []; const e2 = ex.trim(); return /[.!?]$/.test(e2) ? e2.charAt(0).toUpperCase() + e2.slice(1) : cap(e2) + end; }
  }
  // Velkommen til X = Bures boahtin X:ii
  m = body.match(/^velkommen til (.+)$/i);
  if (m) { let r = lauseNbTranslate1("til " + m[1], choice).replace(/[.!?]+$/, ""); if (!/^[A-ZÆØÅ]/.test(m[1])) r = r.charAt(0).toLowerCase() + r.slice(1); return `Bures boahtin ${r}${end}`; }
  // Kellonaika: Klokka er halv tre = Diibmu lea beal golbma (kello.json)
  m = body.match(/^(?:klokka|klokken|kl\.?) er (.+)$/i);
  if (m && NBL_KELLO && NBL_KELLO[m[1].toLowerCase()]) return `Diibmu lea ${NBL_KELLO[m[1].toLowerCase()]}${end}`;
  // Koko lause sanakirjan ilmauksena (god morgen = buorre iđit, takk for maten)
  if (body.split(/\s+/).length >= 2) {
    const c = nblCandidates(body.toLowerCase(), null).find((r) => r.at === 0);
    if (c && !/^-/.test(c.sme_lemma)) { lauseNbLast = [{ w: body.toLowerCase(), raw: body, chosen: c, cands: nblCandidates(body.toLowerCase(), null) }]; return cap(c.sme_lemma) + end; }
  }
  return lauseNbJoin(text);
}
// Valikossa on aina myös lauseeseen valittu sana, jotta siihen pääsee takaisin (stanset = bissánit; B170-026)
// Alkuperäinen sana pysyy valikossa myös toisen valinnan jälkeen (ber om hjelp = bivdalit; se ei ole ber-sanan omissa vastineissa)
let nblNat = { key: "", m: {} };
function nblMenu(t) {
  // Vain valitun sanan sanaluokka (B170-070): drank ei ole juhkamuš eikä milk bahčit
  const c0 = t.cands || [], ps = (x) => String(x?.pos || "").toUpperCase(), only = /^(V|N)$/.test(ps(t.chosen)) ? c0.filter((x) => ps(x) === ps(t.chosen)) : c0, c = only.length ? only : c0;
  if (!c.length || !t.chosen) return c;
  const nat = NBL_CHOICE[t.w] ? t.nat || nblNat.m[t.w] : null, add = [nat, t.chosen].filter((x, i, a) => x && x.id && !c.some((y) => y.id === x.id) && a.findIndex((y) => y?.id === x.id) === i);
  return add.length ? [...add, ...c] : c;
}
let lauseNbLast = [];  // viimeisimmän käännöksen sanat siruiksi: [{ w, raw, chosen, cands }]
function lauseNbJoin(text) {
  const toks = lauseNbParse(text), segs = [[]];
  // Kom hit, men ikke løp / Come here, but do not run = muhto ale viega: kielto käskyn jatkona
  { const isImp = (x) => (x?.an || []).some((a) => a.pos === "V" && a.cell === "Imp"), t0 = toks[0]?.kind === "neg" ? toks[1] : toks[0];
    if (!/\?\s*$/.test(text) && (isImp(t0) && !(t0.an || []).some((a) => /^(Prs|Prt)$/.test(a.cell)) || t0?.cmd0)) toks.forEach((t, i) => { if (i > 1 && t.kind === "neg" && /^(og|men|så)$/.test(toks[i - 1].w || "") && isImp(toks[i + 1])) t.negCmd = true; }); }
  toks.forEach((t, i) => {
    const prev = segs[segs.length - 1];
    const startsClause = !t.punct && !(t.w === "og" && !lauseNameId(toks[0]?.raw) && toks.indexOf(t) === 2 && /\?/.test(toks.map((x) => x.punct || "").join("")) && lauseNameId(prev[prev.length - 1]?.raw) && lauseNameId(toks[toks.indexOf(t) + 1]?.raw)) && (NBL_CLAUSE[t.w] !== undefined || (t.w === "om" && t.fixed === "jus") || t.relGos) && (prev.some((x) => !x.punct) || (segs.length > 1 && t.w === "som" && segs.slice(0, -1).some((sg) => sg.some((x) => !x.punct))))
      && (t.w !== "og" || (() => { const nx = toks.slice(i + 1).find((x) => !x.punct); return nx && (((/!\s*$/.test(text) || (toks[0].an || []).some((a) => a.cell === "Imp")) && (nx.an || []).some((a) => a.pos === "V" && a.cell === "Imp") && !(nx.an || []).some((a) => a.pos === "N")) || nx.kind === "pron" || nx.kind === "be" || nx.kind === "have" || nx.kind === "modal" || ((nx.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)) && (!(nx.an || []).some((a) => a.pos === "N") || (() => { const k2 = toks.indexOf(nx), n2 = toks[k2 + 1]; return !!n2 && !n2.punct && !n2.prep && ((n2.an || []).some((a) => a.pos === "N") || (!(n2.an || []).length && n2.w.length >= 7)); })()))); })());
    if ((t.punct && /^[,:;]$/.test(t.punct.trim())) || startsClause) { segs.push(t.punct ? [t] : [{ ...t, fixed: t.fixedWord && t.fixed ? t.fixed : NBL_CLAUSE[t.w], clauseWord: true }]); return; }
    prev.push(t);
  });
  // Relatiivilauseen jälkeen jatkuva päälause (Boka som jeg leste, var god): toinen finiittiverbi aloittaa uuden osan,
  // jonka subjekti on relatiivilauseen pääsana
  for (let k = 0; k < segs.length; k++) {
    const sg = segs[k];
    const isFin = (x) => { const n = sg.indexOf(x), p = sg[n - 1]; return !x.punct && (x.kind === "be" || x.kind === "have" || x.kind === "modal" || ((x.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)) && (!(x.an || []).some((a) => a.pos === "N") || (p && p.kind === "pron" && p.pcase === "Nom") || n === 1))); };
    if (!(sg[0] && sg[0].clauseWord && (sg[0].w === "som" || sg[0].relGos))) continue;
    const fins = sg.map((x, n) => (n > 0 && isFin(x) ? n : -1)).filter((n) => n >= 0);
    if (fins.length < 2) continue;
    // modaali + infinitiivi on yksi verbi: toinen finiitti on vasta seuraava finiitti modaalin jälkeen
    const cut = fins[1];
    const ant = (segs[k - 1] || []).slice().reverse().find((x) => (x.an || []).some((a) => a.pos === "N"));
    const cont = sg.splice(cut);
    const antW = (segs[k - 1] || []).slice().reverse().find((x) => !x.punct)?.w || "";
    cont.__antPerson = ant && (ant.forcePl || nblPlural(ant)) || cont[0].w === "bor" && /^(de|alle|dem|mange|noen|folk|flere|fleste)$/.test(antW) ? "Pl3" : "Sg3";  // De som har hund bor her = orrot
    segs.splice(k + 1, 0, [{ w: "", raw: "", fixed: "", clauseWord: true, cont: true }, ...cont]);
    segs[k + 1].__antPerson = cont.__antPerson;
  }
  let lastPerson = null, relPerson = null;
  const res = segs.map((sg, k) => {
    const lead = sg[0] && (sg[0].punct || sg[0].clauseWord) ? [sg[0]] : [];
    const body = sg.slice(lead.length);
    // jobber som lærer = bargá oahpaheaddjin (lærer substantiivina)
    if (lead[0] && lead[0].clauseWord && lead[0].w === "som") {
      const prevSeg = segs.slice(0, k).reverse().find((sg2) => sg2.some((x) => !x.punct)) || [], last = prevSeg.slice().reverse().find((x) => !x.punct);
      const b0 = body.find((x) => !x.punct && !x.article);
      if (last && /^(jobber|jobbet|jobbe|jobba|arbeider|arbeidet|arbeide|fungerer|fungerte|tilsatt|ansatt|ansettes)$/.test(last.w) && b0 && (b0.an || []).some((a) => a.pos === "N")) b0.an = b0.an.filter((a) => a.pos === "N");
    }
    // adjektiivi + som + substantiivi = vertaus (hvit som snø = vielgat dego muohta, glinser som et speil = dego speajal)
    if (lead[0] && lead[0].clauseWord && lead[0].w === "som" && body.length <= 4 && !body.some((x) => x.kind === "be" || x.kind === "have" || x.kind === "modal" || (x.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)) && !(x.an || []).some((a) => a.pos === "N"))) {
      const prevSeg = segs.slice(0, k).reverse().find((sg2) => sg2.some((x) => !x.punct)) || [], last = prevSeg.slice().reverse().find((x) => !x.punct);
      if (last && !last.punct && (last.an || []).some((a) => a.pos === "A") && !(last.an || []).some((a) => a.pos === "V" || a.pos === "N") && body.some((x) => (x.an || []).some((a) => a.pos === "N"))) {
        for (const x of body) { if (x.article) x.skip = true; if ((x.an || []).some((a) => a.pos === "N")) x.an = x.an.filter((a) => a.pos === "N"); }
        lead[0].fixed = "dego"; lead[0].fixedWord = true; lead[0].clauseWord = false; lead[0].kind = null;
        body.unshift(lead[0]); lead.length = 0;
      }
    }
    // som + substantiivilauseke ilman verbiä = essiivi (anser det som et problem = atnet dan váttisvuohtan)
    if (lead[0] && lead[0].clauseWord && lead[0].w === "som" && !body.some((x) => x.kind === "be" || x.kind === "have" || x.kind === "modal" || (x.an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)))
        && body.some((x) => (x.an || []).some((a) => a.pos === "N"))) {
      for (const x of body) if ((x.an || []).some((a) => a.pos === "N")) x.prepCase = "Ess";
      lead.length = 0;
    }
    if (lead[0] && lead[0].clauseWord && lead[0].w === "som") {
      const prevSeg = segs.slice(0, k).reverse().find((sg) => sg.some((x) => !x.punct)) || [], last = prevSeg.slice().reverse().find((x) => !x.punct);
      const ant = prevSeg.slice().reverse().find((x) => x.chosen && x.chosen.pos === "N");
      const humWord = last && /^(noen|ingen|alle|mange|de|den|han|hun|folk|dem|jeg|du|vi|dere|meg|deg|oss)$/.test(last.w);
      const hum = humWord || (ant && (NBL_HUMAN.test(ant.chosen.sme_lemma)));
      const pl = humWord ? /^(alle|mange|de|folk|dem|vi|dere|oss)$/.test(last.w) : ant && (ant.an || []).some((a) => /^Pl/.test(a.cell));
      // Relatiivipronominin sija: oma subjekti relatiivilauseessa = objekti (maid/gean); lopussa prepositio = sen sija (mainna)
      const bw = body.filter((x) => !x.punct), lastW = bw[bw.length - 1];
      const ownSubj = bw.length > 1 && bw[0] && (bw[0].kind === "pron" && bw[0].pcase === "Nom" || ((bw[0].an || []).some((a) => a.pos === "N") && !(bw[0].an || []).some((a) => a.pos === "V")));
      let rel = hum ? (pl ? "geat" : "gii") : (pl ? "mat" : "mii");
      if (lastW && lastW.prep && ["med", "i", "på", "om", "til"].includes(lastW.w) && bw.length > 1) {
        lastW.skip = true; lastW.prep = null;
        rel = { __proto__: null, med: hum ? (pl ? "geaiguin" : "geainna") : (pl ? "maiguin" : "mainna"), i: pl ? "main" : "mas", på: pl ? "main" : "mas", om: hum ? "gean birra" : "man birra", til: hum ? (pl ? "geaidda" : "geasa") : "masa" }[lastW.w] || rel;
      } else if (ownSubj) rel = hum ? (pl ? "geaid" : "gean") : "maid";
      else sg.__antPerson = ({ __proto__: null, jeg: "Sg1", meg: "Sg1", du: "Sg2", deg: "Sg2", vi: "Pl1", oss: "Pl1", dere: "Pl2" })[last?.w] || (pl ? "Pl3" : "Sg3");  // som subjektina: verbi pääsanan mukaan (Barna som leker = Mánát geat stohket)
      lead[0] = { ...lead[0], fixed: rel };
      relPerson = pl ? "Pl3" : "Sg3";
    }
    const leadTxt = lead.map((x) => x.punct ? x.punct.trim() : x.fixed).join(" ");
    // Pilkun jälkeinen päälause relatiivilauseen jälkeen (Alle som vil, kan komme = … sáhttet boahtit): pääsanan persoona
    const afterRel = lead[0]?.punct && relPerson && k > 0 && segs[k - 1][0]?.clauseWord && segs[k - 1][0]?.w === "som" && body[0] && (body[0].kind === "modal" || body[0].kind === "be" || (body[0].an || []).some((a) => a.pos === "V" && /^(Prs|Prt)$/.test(a.cell)));
    const out = body.some((x) => !x.punct) ? lauseNbSentence(body, lead[0]?.w === "og" ? lastPerson : (lead[0]?.cont || lead[0]?.w === "som") ? sg.__antPerson : afterRel ? relPerson : null) : body.map((x) => x.punct || "").join("");
    const subj = body.find((x) => x.kind === "pron" && x.pcase === "Nom"); if (subj) lastPerson = subj.person; else if (body.__person) lastPerson = body.__person;
    const o = k ? out.charAt(0).toLowerCase() + out.slice(1) : out;
    return (leadTxt && !/^[,.;:!?]$/.test(leadTxt) ? leadTxt + " " : leadTxt ? leadTxt + " " : "") + o;
  }).join(" ").replace(/\s+([,.;:!?])/g, "$1").replace(/\s+/g, " ").trim().replace(/^./, (c) => c.toUpperCase());
  { const key = `${NBL_SRC}|${toks.map((t) => t.raw || t.punct || "").join(" ")}`; if (key !== nblNat.key) nblNat = { key, m: {} };
    for (const t of toks) if (!t.punct && t.chosen && !NBL_CHOICE[t.w] && !nblNat.m[t.w]) nblNat.m[t.w] = t.chosen; }
  lauseNbLast = toks.filter((t) => !t.punct && t.chosen).map((t) => ({ w: t.w, raw: t.raw, chosen: t.chosen, mod: t.chosenMod || "", cands: nblMenu(t), prep: t.prepFrom || "" }));
  return res;
}
// Testiapu (harness_oracle.js): norjan sanan ehdokkaista saamen sanan id
function nblCandidatesAny(w, sme) { for (const a of nblForms(w).concat([{ base: w, pos: null }])) { const c = nblCandidates(a.base, a.pos).find((r) => r.sme_lemma === sme); if (c) return c.id; } return null; }
// Sanataulukot ilman prototyyppiä: haku "constructor" ja "__proto__" ei saa osua Objectin omiin kenttiin (testaus 26.12.)
for (const t of [NBL_PRON, NBL_SME_PRON, NBL_POSS, NBL_NEG, NBL_LEAT, NBL_FIXED, NBL_TIME, NBL_VERB_PREF, NBL_STATE_SUBJ, NBL_PHRASE, NBL_PREP_MW, NBL_NN, NBL_ALIAS, NBL_MODAL, NBL_NUM, NBL_PREP, NBL_FORM_BASE, NBL_FORM_NOUN, NBL_COND_LEAT, NBL_LEARNED, NBL_GOV_EXTRA, NBL_BLI_COMP, NBL_TRANS, NBL_PHRASAL_PREF, NBL_INTRANS, NBL_CLAUSE]) Object.setPrototypeOf(t, null);
