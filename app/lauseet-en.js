// Lause englanti -> saame (käyttäjä 08.12.;
// aloitettu 09.12., kun norja -> saame ohitti suomen yhteisillä testilauseilla). Kielioppi tulee norjan koneesta
// (lauseet-nb.js): englannin funktiosanat muutetaan norjan vastineiksi, sisältösanat analysoidaan englannin säännöillä ja
// saamen ehdokkaat haetaan sanakirjan ihmisten tekemistä englanninkielisistä merkityksistä (GiellaLT dict-sme-eng ja
// Wiktionary, taulu meanings lang = 'eng'). Konekäännöksiä (eng_mt) ei käytetä.

// Funktiosanat -> norja (sama sana voi olla useampi token: today = i dag)
const ENL_FW = { __proto__: null,
  i: "jeg", you: "du", he: "han", she: "hun", it: "det", we: "vi", they: "de", me: "meg", him: "ham", us: "oss", them: "dem",
  my: "min", your: "din", his: "hans", our: "vår", their: "deres", its: "hans", mine: "min", yours: "din", myself: "meg", yourself: "deg", himself: "seg", herself: "seg", themselves: "seg", ourselves: "oss",
  am: "er", is: "er", are: "er", was: "var", were: "var", be: "være", been: "vært",
  have: "har", has: "har", had: "hadde",
  can: "kan", could: "kunne", must: "må", should: "bør", shall: "skal", may: "kan", might: "kunne", would: "ville", will: "vil",
  not: "ikke", never: "aldri",
  and: "og", or: "eller", but: "men", if: "hvis", when: "når", because: "fordi", while: "mens", although: "skjønt", though: "skjønt", so: "så", than: "enn", as: "som",
  what: "hva", where: "hvor", why: "hvorfor", how: "hvordan",
  in: "i", on: "på", at: "på", from: "fra", with: "med", without: "uten", about: "om", for: "for", of: "av", under: "under", over: "over", after: "etter",
  before: "før", between: "mellom", among: "blant", through: "gjennom", behind: "bak", near: "xxlahka", xxlahka: "xxlahka", around: "rundt", into: "til", across: "over", against: "imot",
  towards: "mot", toward: "mot", during: "under", since: "siden", outside: "utenfor", inside: "innenfor", above: "over", below: "under", by: "ved", until: "til", till: "til",
  up: "opp", down: "ned", out: "ut", off: "av", away: "bort",
  here: "her", there: "der", now: "nå", today: "i dag", tomorrow: "i morgen", yesterday: "i går", tonight: "i kveld", then: "da",
  very: "veldig", also: "også", too: "også", only: "bare", just: "bare", always: "alltid", often: "ofte", sometimes: "iblant", soon: "snart", already: "allerede",
  still: "fortsatt", again: "igjen", together: "sammen", home: "hjem", perhaps: "kanskje", maybe: "kanskje", really: "virkelig", almost: "nesten", quickly: "fort", slowly: "sakte",
  this: "dette", these: "disse", those: "de", a: "en", an: "en", the: "",
  some: "noen", many: "mange", much: "mye", all: "alle", every: "hver", each: "hver", other: "andre", another: "en annen", any: "noen", more: "mer", most: "mest", few: "få",
  yes: "ja", well: "godt", fast: "fort", hello: "hei", hi: "hei", thanks: "takk", please: "",
  once: "xxokte", one: "en", two: "to", three: "tre", four: "fire", five: "fem", six: "seks", seven: "sju", eight: "åtte", nine: "ni", ten: "ti", eleven: "elleve", twelve: "tolv",
  twenty: "tjue", hundred: "hundre", thousand: "tusen", first: "første", last: "siste", next: "neste",
  nothing: "ingenting", something: "noe", someone: "noen", somebody: "noen", everyone: "alle", everybody: "alle", everything: "alt", nobody: "ingen",
  // esikäsittelyn merkit (enlPrep)
  xxutsatt: "xxutsatt", xxradjai: "xxradjai", xxrajes: "xxrajes", xxdassago: "xxdassago", xxengo: "xxengo", xxuwdmandag: "xxuwdmandag", xxiwdmandag: "xxiwdmandag", xxuwdtirsdag: "xxuwdtirsdag", xxiwdtirsdag: "xxiwdtirsdag", xxuwdonsdag: "xxuwdonsdag", xxiwdonsdag: "xxiwdonsdag", xxuwdtorsdag: "xxuwdtorsdag", xxiwdtorsdag: "xxiwdtorsdag", xxuwdfredag: "xxuwdfredag", xxiwdfredag: "xxiwdfredag", xxuwdlørdag: "xxuwdlørdag", xxiwdlørdag: "xxiwdlørdag", xxuwdsøndag: "xxuwdsøndag", xxiwdsøndag: "xxiwdsøndag", xxkommet: "kommet", xxløpt: "løpt",
  xxtorst: "tørst", xxfylle: "fylle", xxfyller: "fyller", xxfylte: "fylte", xxsovne: "sovne", xxsovner: "sovner", xxsovnet: "sovnet", xxhvem: "hvem", xxsin: "sin", xxslik: "slik", xxjakte: "jakte", xxarbeide: "arbeide", xxat: "at", xxgitta: "xxgitta", xxi: "i", xxettermiddag: "ettermiddag", xxtil: "til", xxklokka: "klokka", xxtidlig: "tidlig", xxkveld: "kveld", xxmorges: "morges", xxhjemme: "hjemme", xxhvor: "hvor", xxble: "ble", xxfodt: "født", xxute: "ute", xxinne: "inne", xxhit: "hit", xxdit: "dit", xxlitt: "litt", xxvelkommen: "velkommen", xxforrige: "forrige", xxdeg: "deg", xxdere: "dere", xxjeg: "jeg", 
  xxinf: "å", xxforan: "foran", xxteaterstykke: "teaterstykke", xxteaterstykker: "teaterstykker", xxtil: "til", xxskulle: "skulle", xxmaatte: "måtte", xxdet: "det", xxden: "den", xxat: "at", xxsom: "som", xxhvem: "hvem", xxhvilken: "hvilken", xxingen: "ingen", xxvokste: "vokste", xxom: "om", xxopp: "opp", xxnei: "nei", xxlest: "lest", xxsatt: "satt", xxkuttet: "kuttet", xxhaaper: "håper", xxsamenes: "samenes",
};
// Kokonaiset ilmaukset (ihmisen käännöksinä tunnetut tervehdykset)
let ENL_WHO = false;  // Who saw …: kysysana on tekijä (nblNames)
const ENL_PHRASE = { __proto__: null, "take care of yourself": "áimmahuša iežat", "get dressed": "gárvot", "boxing day": "nubbi juovlabeaivi", "no problem": "ii leat váttisvuohta", "good morning, how are you": "buorre iđit, mo manná", "what does this mean": "maid dát mearkkaša", "what does that mean": "maid dat mearkkaša", "what does it mean": "maid dat mearkkaša", "go straight ahead": "mana njuolga ovddosguvlui", "how far is it": "man guhkkin dat lea", "how far away is it": "man guhkkin dat lea", "turn off the light": "jáddat čuovgga", "turn off the lights": "jáddat čuovggaid", "i agree": "mun lean ovtta oaivilis", "i agree with you": "mun lean ovtta oaivilis duinna", "take off your shoes": "nuola gápmagiid", "how do you say this in sámi": "mo dán dadjá sámegillii", "how do you say this in sami": "mo dán dadjá sámegillii", "how do you say that in sámi": "mo dan dadjá sámegillii", "what is the weather like today": "makkár dálki lea odne", "what is the weather like": "makkár dálki lea", "i am full": "mun lean gallás", "i am going to bed": "mun manan oađđit", "speak more slowly, please": "hála njoazebut", "speak more slowly": "hála njoazebut", "speak slower": "hála njoazebut", "i am retired": "mun lean pensionista", "the bill, please": "rehket, giitu", "keep quiet": "jaska", "see you this afternoon": "oaidnaleapmái maŋŋelgaskabeaivvi", "see you tonight": "oaidnaleapmái odne eahkes", "have a good trip": "buorre mátki", "have a nice trip": "buorre mátki", "good trip": "buorre mátki", "can you swim": "máhtátgo don vuodjat", "are you hungry": "leatgo don nelgon", "quiet": "jaska", "quiet please": "jaska, giitu", "quiet, please": "jaska, giitu", "be quiet": "jaska", "open": "rabas", "closed": "giddejuvvon", "exit": "olgouksa", "emergency exit": "heahteuksa", "no smoking": "borgguheapmi buorggos", "smoking prohibited": "borgguheapmi buorggos",
  "no parking": "parkeren buorggos", "parking prohibited": "parkeren buorggos", "see you": "oaidnaleapmái", "see you later": "oaidnaleapmái", "see you tomorrow": "oaidnaleapmái ihttin", "welcome home": "buresboahtin ruoktot", "thank you for the help": "giitu veahkis", "thank you for your help": "giitu veahkis", "thanks for the help": "giitu veahkis", "thanks for your help": "giitu veahkis",
  "thank you very much for the help": "ollu giitu veahkis", "thank you very much for your help": "ollu giitu veahkis", "i couldn't care less": "mun in beroš das maidege", "i could not care less": "mun in beroš das maidege", "i could care less": "mun in beroš das maidege", "you couldn't care less": "don it beroš das maidege", "you could not care less": "don it beroš das maidege", "you could care less": "don it beroš das maidege", "he couldn't care less": "son ii beroš das maidege", "he could not care less": "son ii beroš das maidege", "he could care less": "son ii beroš das maidege", "she couldn't care less": "son ii beroš das maidege", "she could not care less": "son ii beroš das maidege", "she could care less": "son ii beroš das maidege", "we couldn't care less": "mii eat beroš das maidege", "we could not care less": "mii eat beroš das maidege", "we could care less": "mii eat beroš das maidege", "they couldn't care less": "sii eai beroš das maidege", "they could not care less": "sii eai beroš das maidege", "they could care less": "sii eai beroš das maidege", "oh no": "vuoi ii", "what is the time": "ollugo diibmu lea", "no": "ii", "yes": "juo", "are you tired": "leat go váiban", "i am tired": "mun lean váiban", "i am hungry": "mun lean nelgon", "are you hungry": "leat go nelgon", "i am thirsty": "mus lea goiku", "you are thirsty": "dus lea goiku", "he is thirsty": "sus lea goiku", "she is thirsty": "sus lea goiku", "we are thirsty": "mis lea goiku", "they are thirsty": "sis lea goiku", "are you thirsty": "leago dus goiku", "is he thirsty": "leago sus goiku", "is she thirsty": "leago sus goiku", "are they thirsty": "leago sis goiku", "i am not thirsty": "mus ii leat goiku", "i was thirsty": "mus lei goiku", "i am cold": "mun galbmon", "thank you for the food": "giitu biepmus", "thanks for the food": "giitu biepmus", "thank you for the meal": "giitu biepmus", "get well soon": "buorrán fargga", "merry christmas": "buorit juovllat", "happy new year": "buorre ođđa jahki", "merry christmas and happy new year": "buorit juovllat ja buorre ođđa jahki", "i feel sick": "mun lean buohcci", "i am sick": "mun lean buohcci", "see you soon": "oaidnaleapmái fargga", "see you tomorrow": "oaidnaleapmái ihttin", "see you next week": "oaidnaleapmái boahtte vahkus", "see you later": "oaidnaleapmái", "don't be afraid": "ale bala", "do not be afraid": "ale bala", "be careful": "leage várrogas", "sit down": "čohkkedala", "please sit down": "čohkkedala", "nice to meet you": "somá deaivvadit", "how much does it cost": "man ollu dat máksá", "how much is it": "man ollu dat máksá", "how much does this cost": "man ollu dát máksá", "i am lost": "mun lean láhppon", "i'm lost": "mun lean láhppon", "we are lost": "mii leat láhppon", "have a nice day": "buorre beaivvi", "have a good day": "buorre beaivvi", "take care": "váldde vára", "what time is it": "ollugo diibmu lea", "what's the time": "ollugo diibmu lea", "let's go": "mannot", "let us go": "mannot", "you are welcome": "leage buorre", "you're welcome": "leage buorre", "no worries": "ii leat heahti", "how is it going": "mo manná", "how are you": "mo manná", "how are you doing": "mo manná", "what is your name": "mii du namma lea", "what's your name": "mii du namma lea", "see you": "oaidnaleapmái", "see you later": "oaidnaleapmái", "see you tomorrow": "oaidnaleapmái ihttin", "good morning": "buorre iđit", "good evening": "buorre eahket", "good night": "buorre idja", "good day": "buorre beaivi", "thank you very much": "ollu giitu", "thanks very much": "ollu giitu", "thanks a lot": "ollu giitu", "goodbye": "báze dearvan", "bye": "báze dearvan", "excuse me": "ándagassii", "sorry": "ándagassii", "i am sorry": "ándagassii", "i'm sorry": "ándagassii", "happy birthday": "lihkku beivviin", "merry christmas": "buorit juovllat", "happy new year": "buorre ođđa jahki", "good luck": "lihkku" };
// Saamelaisyhteiskunnan termit, joita englannin sanakirjassa ei ole: englanti -> norjan sana (norjan sanakirjasta saameksi)
const ENL_NB_TERMS = { "lavvu": "lavvo", "lavvo": "lavvo", "gákti": "kofte", "gakti": "kofte", "sámi parliament": "sametinget", "sami parliament": "sametinget", "saami parliament": "sametinget", "sámediggi": "sametinget", "reindeer herding": "reindrift", "reindeer husbandry": "reindrift", "reindeer herder": "reindriftsutøver", "reindeer herders": "reindriftsutøvere", "young people": "ungdom", "government": "regjeringen", "indigenous people": "urfolk", "indigenous peoples": "urfolk", "sámi language": "samisk", "north sámi": "nordsamisk", "inari sami": "enaresamisk", "inari sámi": "enaresamisk", "inari saami": "enaresamisk", "lule sami": "lulesamisk", "lule sámi": "lulesamisk", "lule saami": "lulesamisk", "south sami": "sørsamisk", "south sámi": "sørsamisk", "south saami": "sørsamisk", "skolt sami": "skoltesamisk", "skolt sámi": "skoltesamisk", "skolt saami": "skoltesamisk", "north sami": "nordsamisk" };
// Englannin sanan ensisijainen saamen vastine, kun sanakirjan järjestys antaa harvinaisemman merkityksen
const ENL_PRFPRC = new Set(["closed", "frozen", "broken", "finished"]);
const ENL_CTX = { __proto__: null }; for (const p of ["ham", "henne", "meg", "deg", "dem", "oss", "dere", "seg"]) { ENL_CTX[`know|>${p}`] = "dovdat"; ENL_CTX[`ring|>${p}`] = "riŋget"; }  // Do you know him = Dovdatgo don su
// bag = lávka (Mu lávka láhppui = I lost my bag; norjan bag ja suomen laukku ovat lávka), ei busse, joka on teksteissä lähes aina linja-auto (käyttäjä 25.12.)
ENL_CTX["number|>of"] = "lohku";
const ENL_PREF = { __proto__: null, trumpet: "trumpehta", fruit: "šaddu", photo: "govva", photograph: "govva", tie: "šlipsa", harbor: "hápman", desert: "sáttomeahcci", capital: "oaivegávpot", expect: "vuordit", battle: "dáistaleapmi", trip: "mátki", fault: "sivva", soup: "mális", task: "bargobihttá", boss: "hoavda", army: "militeara", mat: "ránu", knock: "čoalkkuhit", solve: "čoavdit", argue: "riidalit", clock: "diibmu", game: "speallu", mouse: "sáhpán", horn: "čoarvi", receive: "oažžut", grain: "gordni", box: "kássa", tent: "tealtá", team: "joavku", swing: "suhkat", tree: "muorra", experience: "vásihus", patch: "duokŋas", sin: "suddu", suddu: "suddu", dolla: "dolla", adult: "ollesolmmoš", loud: "jidnii", spectacles: "čalbmeláset", short: "oanehaš", strange: "ártet", clever: "čeahppi", bag: "lávka", dish: "lihtti", handbag: "veasku", "paper bag": "báberseahkka", "school bag": "skuvlaseahkka", "garbage bag": "ruskaseahkka", "trash bag": "ruskaseahkka", "rubbish bag": "ruskaseahkka", discussion: "digaštallan", tool: "reaidu", convey: "doalvut", plane: "girdi", delicious: "njálggat", function: "doaibmat", love: "ráhkistit", order: "diŋgot", descend: "njiedjat", yard: "šillju", table: "beavdi", shop: "gávpi",  point: "čujuhit", hope: "doaivut", whisper: "savkalit", slaughter: "njuovvat", wake: "morihit", watch: "geahččat", bake: "láibut", weekend: "vahkkoloahppa", slower: "njoazebut", faster: "johtileappot", put: "bidjat", repeat: "geardduhit", borrow: "luoikat", graze: "guohtut", lay: "bidjat", sick: "buohcci", ill: "buohcci", queen: "dronnet", hat: "gahpir", abandon: "guođđit", bear: "guovža", release: "almmuhit", terrible: "issoras", noen: "muhtun", fish: "guolástit", dark: "seavdnjat", become: "šaddat", listen: "guldalit", phone: "telefovdna", ring: "čuodjat", start: "álgit", "wake up": "lihkkat", window: "láse", tall: "allat", happy: "ilolaš", cook: "vuoššat", freeze: "jiekŋut", close: "gokčat", miss: "váillahit", call: "riŋget", card: "goarta", police: "politiija", decide: "mearridit", fine: "buorre", search: "ohcat", invite: "bovdet", government: "ráđđehus", protect: "suodjalit", stay: "báhcit", need: "dárbbašit", support: "doarjut", tired: "váiban", cold: "galmmas", warm: "liekkas", hot: "báhkas", do: "dahkat", make: "dahkat", play: "stoahkat", work: "bargat", think: "jáhkkit", speak: "hupmat", talk: "hállat", like: "liikot", want: "háliidit", go: "mannat", come: "boahtit", live: "orrut", say: "dadjat", know: "diehtit", see: "oaidnit", look: "geahččat", eat: "borrat", drink: "juhkat", sleep: "oađđit", buy: "oastit", read: "lohkat", write: "čállit", cost: "máksit", shine: "báitit", rain: "arvit", snow: "muohttit" };
// Arkikieli ja kielten nimet norjan koneen sanoiksi
const ENL_ALIAS = { __proto__: null, mom: "mother", mum: "mother", mommy: "mother", dad: "father", daddy: "father", kid: "child", kids: "children", guy: "man", guys: "men", ok: "good", okay: "good" };
const ENL_LANG = { __proto__: null, english: "engelsk", norwegian: "norsk", finnish: "finsk", swedish: "svensk", russian: "russisk", german: "tysk", spanish: "spansk", french: "fransk", dutch: "nederlandsk", sami: "samisk", saami: "samisk", sámi: "samisk", "north sami": "nordsamisk" };
// Epäsäännölliset verbit: muoto -> [perusmuoto, solu]
const ENL_IRR = { __proto__: null }, ENL_PAST = { __proto__: null }, ENL_PPART = { __proto__: null };
for (const row of ("be was been,go went gone,come came come,see saw seen,eat ate eaten,take took taken,give gave given,get got got,make made made,know knew known,"
  + "think thought thought,say said said,tell told told,find found found,buy bought bought,bring brought brought,write wrote written,read read read,run ran run,"
  + "sit sat sat,stand stood stood,speak spoke spoken,sleep slept slept,leave left left,meet met met,feel felt felt,keep kept kept,hold held held,become became become,"
  + "begin began begun,drink drank drunk,swim swam swum,sing sang sung,fly flew flown,drive drove driven,ride rode ridden,fall fell fallen,forget forgot forgotten,"
  + "lose lost lost,send sent sent,spend spent spent,build built built,put put put,cut cut cut,let let let,hit hit hit,set set set,sell sold sold,teach taught taught,"
  + "catch caught caught,fight fought fought,understand understood understood,win won won,choose chose chosen,break broke broken,wear wore worn,throw threw thrown,"
  + "grow grew grown,draw drew drawn,show showed shown,hear heard heard,pay paid paid,lay laid laid,lie lay lain,rise rose risen,wake woke woken,hide hid hidden,"
  + "bite bit bitten,shake shook shaken,freeze froze frozen,steal stole stolen,do did done,have had had,lead led led,feed fed fed,shoot shot shot,light lit lit,"
  + "hang hung hung,dig dug dug,stick stuck stuck,swing swung swung,spin spun spun,bend bent bent,lend lent lent,burn burnt burnt,learn learnt learnt,dream dreamt dreamt,"
  + "sink sank sunk,ring rang rung,shine shone shone,slide slid slid,tear tore torn,blow blew blown,mean meant meant,bleed bled bled,breed bred bred,flee fled fled,"
  + "forgive forgave forgiven,hurt hurt hurt,cost cost cost,quit quit quit,shut shut shut,spread spread spread,beat beat beaten,bind bound bound,seek sought sought,"
  + "forbid forbade forbidden,bear bore borne,bet bet bet,burst burst burst,cling clung clung,creep crept crept,deal dealt dealt,grind ground ground,kneel knelt knelt,"
  + "shrink shrank shrunk,spit spat spat,split split split,spring sprang sprung,sting stung stung,stink stank stunk,strike struck struck,swear swore sworn,"
  + "sweep swept swept,swell swelled swollen,tread trod trodden,weave wove woven,weep wept wept,wind wound wound,wring wrung wrung").split(",")) {
  const [b, p, pp] = row.split(" ");
  ENL_PAST[b] = p; ENL_PPART[b] = pp;
  if (p !== b) ENL_IRR[p] = [b, "Prt"];
  if (pp !== b) ENL_IRR[pp] = ENL_IRR[pp] && ENL_IRR[pp][1] === "Prt" ? [b, "Prt|PrfPrc"] : [b, "PrfPrc"];
}
// Vastine vain tässä sanaluokassa: generals = kenraalit (generála), mutta general meeting = almmolaš čoahkkin
const ENL_PREF_POS = { __proto__: null, N: { __proto__: null, jacket: "jáhkka", meeting: "čoahkkin", company: "fitnodat", rubbish: "ruska", trash: "ruska", garbage: "ruska", problem: "váttisvuohta", moose: "ealga", homework: "ruovttubargu", garden: "gilvvagárdi", airport: "girdingieddi", bathroom: "basadanlatnja", bog: "jeaggi", rope: "báddi", promise: "lohpádus", rule: "njuolggadus", truck: "guorbmebiila", nurse: "buohccedivššár", woman: "nisu", accident: "lihkohisvuohta", tradition: "árbevierru", feeling: "dovdu", helmet: "jealbma", comment: "kommeanta", climate: "dálkkádat", citizen: "riikkavuloš", application: "ohcan", matter: "ášši", minute: "minuhtta", forest: "meahcci", number: "nummir", present: "skeaŋka", gift: "skeaŋka", arm: "giehta", top: "čohkka", general: "generála", current: "rávdnji",
  // Yleisten sanojen tarkistus (28.12.)
  case: "ášši", crowd: "olmmošjoavku", suit: "dreassa", band: "musihkkajoavku", apology: "ándagassiiátnun", property: "opmodat", pilot: "pilohta", toe: "juolgesuorbma", bell: "biellu", character: "luondu", record: "rekorda", lady: "nisu", cab: "tákse", illness: "dávda", excuse: "ágga", gym: "álšasále", deal: "soahpamuš", request: "bivdda", note: "notáhta", copy: "kopiija", crash: "lihkohisvuohta", sink: "lihttebassangárri", woods: "meahcci", scholar: "dutki", stay: "orrun", cop: "politiija", policeman: "politiija", bookstore: "girjegávpi", bookshop: "girjegávpi", baggage: "gálvu", farmer: "eanandoalli", appointment: "deaivvadeapmi" },
  V: { __proto__: null, keep: "doallat", yoik: "juoigat", rise: "badjánit", throw: "bálkestit", smile: "mojohallat", light: "cahkkehit", repair: "divodit", hire: "bálkáhit", scare: "baldit", worry: "fuolastuvvat", abandon: "guođđit", awaken: "boktit", forsake: "guođđit", hunt: "bivdit", hug: "salastit", thwack: "časkit", practice: "hárjehallat", practise: "hárjehallat", exercise: "hárjehallat", decline: "hilgut", drop: "gahčahit", surrender: "vuollánit", quit: "heaitit", join: "searvat", cancel: "šluhttet", apply: "ohcat", hit: "časkit", celebrate: "ávvudit", reply: "vástidit", adjust: "heivehit", surprise: "hirpmástuhttit", lead: "jođihit", cheat: "fillet", recover: "dearvvasmuvvat", fulfill: "ollašuhttit", fulfil: "ollašuhttit", wear: "geavahit", record: "báddet", control: "stivret", harm: "vahágahttit", disappoint: "beahttit", delight: "illudahttit", resemble: "sulastahttit" }, A: { __proto__: null, early: "árrat" } };
const ENL_IRR_N = { __proto__: null, experiences: "experience", patches: "patch", generals: "general", currents: "current", men: "man", policemen: "policeman", toes: "toe", women: "woman", children: "child", feet: "foot", teeth: "tooth", mice: "mouse", geese: "goose", buses: "bus", news: "news", people: "person", words: "word", parents: "parent", knives: "knife", wives: "wife", lives: "life", leaves: "leaf", wolves: "wolf", calves: "calf", halves: "half", criteria: "criterion", phenomena: "phenomenon", bacteria: "bacterium", antennae: "antenna", fungi: "fungus", radii: "radius", uteri: "uterus", referenda: "referendum", lice: "louse", oxen: "ox", minutes: "minute", cards: "card", brothers: "brother", points: "point", fires: "fire", waves: "wave", clubs: "club", boards: "board", bowls: "bowl", hearts: "heart", statues: "statue", twins: "twin", instructions: "instruction", masses: "mass", diamonds: "diamond", aborigines: "aborigine", studies: "study", works: "work" };  // minutes = minuhtat, ei referáhta (B170-132)
const ENL_IRR_A = { __proto__: null, better: ["good", "Comp"], best: ["good", "Superl"], worse: ["bad", "Comp"], worst: ["bad", "Superl"], more: ["much", "Comp"], less: ["little", "Comp"] };

// Englanninkielisten merkitysten hakemisto: kohde -> [{ id, nr, first }]
let ENL_INDEX = null, ENL_IDX = null, ENL_IDX_AT = 0, ENL_IDX_END = 0;
function enlIndex() { while (!ENL_INDEX) enlIndexStep(1e9); return ENL_INDEX; }
// Lause-näkymän auettua hakemisto kootaan paloina (enlIndexWarm), ettei ensimmäinen lause jää odottamaan sitä hitaalla puhelimella
// YSO-, Lapponica- ja LAJISTO-sanat (30.12.2026): lauseeseen vain, kun muuta vastinetta ei ole (safe = oadjebas, ei kássaskáhppe)
const ENL_UUSI = new Set(["YSO", "Lapponica", "LAJISTO"]);
function enlIndexWarm() { if (ENL_INDEX || typeof db === "undefined" || !db) return; enlIndexStep(4000); if (!ENL_INDEX) setTimeout(enlIndexWarm, 25); }
function enlIndexStep(count) {
  let rows = [];
  if (!ENL_IDX) { ENL_IDX = new Map(); ENL_IDX_AT = 0; try { ENL_IDX_END = all("SELECT max(rowid) AS m FROM meanings")[0]?.m || 0; } catch (e) { ENL_INDEX = ENL_IDX; return; } }
  const to = Math.min(ENL_IDX_AT + count, ENL_IDX_END);
  try { rows = all("SELECT word_id, nr, translations, labels FROM meanings WHERE rowid > ? AND rowid <= ? AND lang = 'eng' ORDER BY rowid", [ENL_IDX_AT, to]); } catch (e) { ENL_INDEX = ENL_IDX; return; }
  ENL_IDX_AT = to;
  for (const r of rows) {
    String(r.translations || "").split(/[,;](?![^()]*\))/).forEach((it, k) => {
      // 50 000 merkitystä: lauseke vain, kun merkki on mukana (hidas puhelin)
      let x = it; if (x.includes("(")) x = x.replace(/\([^)]*\)/g, " "); if (x.includes("[")) x = x.replace(/\[[^\]]*\]/g, " ");
      x = x.toLowerCase(); if (x.includes("  ") || /[^ \S]/.test(x)) x = x.replace(/\s+/g, " "); x = x.trim();
      if (x.startsWith("to ")) x = x.slice(3); else if (x[0] === "a" || x[0] === "t") x = x.replace(/^(a|an|the) /, "");
      const e = x.charCodeAt(x.length - 1); if (e === 46 || e === 33 || e === 63) x = x.replace(/[.!?]+$/, ""); x = x.trim();
      if (!x || x.length > 40) return;
      if (!ENL_IDX.has(x)) ENL_IDX.set(x, []);
      ENL_IDX.get(x).push({ id: r.word_id, nr: r.nr || 9, first: k === 0 ? 0 : 1, smol: r.labels === "Google SMOL", uusi: ENL_UUSI.has(r.labels) });
    });
  }
  if (ENL_IDX_AT >= ENL_IDX_END) ENL_INDEX = ENL_IDX;
}
// Englannin Wiktionaryn käännöstaulukot (kaikki.org, CC BY-SA 4.0; lauseet-en-dict.json): "sana|pos" -> { se: [...], nb: [...] }
let ENL_DICT = null;
function enlDict() { return ENL_DICT || (typeof window !== "undefined" && window.__ENL_DICT) || {}; }
// Lataus kerran; kesken olevan latauksen aikana pyytäjät jonoon (09.12.: Nothing-puhelimella toinen pyyntö hukkui, kun
// ensimmäinen lataus oli vielä kesken, eikä norjannosehdotus näkynyt). Epäonnistunut lataus voidaan yrittää uudelleen.
let ENL_WAIT = null;
function enlLoadDict(then) {
  if (ENL_DICT || (typeof window !== "undefined" && window.__ENL_DICT)) { if (then && ENL_WAIT) ENL_WAIT.push(then); return; }
  ENL_DICT = {}; ENL_WAIT = then ? [then] : [];
  try {
    // Jumiin jäänyt lataus (hidas puhelin, service worker vaihtumassa) ei saa estää uusia yrityksiä: 30 s raja
    const ac = typeof AbortController === "function" ? new AbortController() : null, to = ac && setTimeout(() => ac.abort(), 30000);
    fetch("lauseet-en-dict.json", ac ? { signal: ac.signal } : {}).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((j) => {
      if (to) clearTimeout(to);
      ENL_DICT = j; if (typeof lauseCache !== "undefined") lauseCache.clear?.(); const w = ENL_WAIT || []; ENL_WAIT = null; for (const f of w) { try { f(); } catch (e) { /* ohitetaan */ } }
      setTimeout(senRevWarm, 0);
    }).catch(() => { ENL_DICT = null; ENL_WAIT = null; });
  } catch (e) { ENL_DICT = null; ENL_WAIT = null; }
}
const ENL_WPOS = { noun: "N", verb: "V", adj: "A", adv: "Adv", name: "N", prep: "Po", pron: "Pron", num: "Num" };
function enlWiktRows(b, pos) {
  const d = enlDict(), out = [], seen = new Set();
  for (const [k, v] of Object.entries({ noun: 0, verb: 0, adj: 0, adv: 0, name: 0 })) {
    const e = d[`${b}|${k}`]; if (!e) continue;
    const wp = ENL_WPOS[k];
    if (pos && wp !== pos && !(pos === "N" && k === "name")) continue;
    (e.se || []).forEach((x, n) => { try { for (const r of all("SELECT id, sme_lemma, pos, freq, sem FROM dictionary WHERE sme_lemma = ? LIMIT 3", [x])) if (!seen.has(r.id)) { seen.add(r.id); out.push({ ...r, nr: 5 + n, at: 1 }); } } catch (er) { /* */ } });
    (e.fi || []).forEach((x, n) => {  // suomen kautta (suomen sanakirja on laajin)
      if (n > 2) return;
      try { for (const r of all(`SELECT d.id, d.sme_lemma, d.pos, d.freq, d.sem, MIN(COALESCE(i.nr, 9)) AS nr, MIN(i.first) AS at FROM fin_items i JOIN dictionary d ON d.id = i.word_id WHERE i.item = ? GROUP BY d.id`, [x.toLowerCase()])) if (!seen.has(r.id)) { seen.add(r.id); out.push({ ...r, nr: 12 + n * 3 + (r.nr || 0), at: 4 + n + (r.at || 0) }); } } catch (er) { /* */ }
    });
    (e.nb || []).forEach((x, n) => {
      if (n > 3) return;
      try { for (const r of all(`SELECT d.id, d.sme_lemma, d.pos, d.freq, d.sem, MIN(COALESCE(i.nr, 9)) AS nr, MIN(i.first) AS at FROM nob_items i JOIN dictionary d ON d.id = i.word_id WHERE i.item = ? GROUP BY d.id`, [fold(x.toLowerCase())])) if (!seen.has(r.id)) { seen.add(r.id); out.push({ ...r, nr: 10 + n * 3 + (r.nr || 0), at: 2 + n + (r.at || 0) }); } } catch (er) { /* */ }
    });
  }
  for (let k = 0; k < out.length - 1; k++) {  // Mus lea miella = I want (to)
    if (/^(have|has|had|do not have|does not have|did not have)$/.ltx(String(out[k][0])) && /^(a )?mind$/.ltx(String(out[k + 1][0]))) { out[k][0] = String(out[k][0]).lrp(/have$/, "want").lrp(/^has$/, "wants").lrp(/^had$/, "wanted"); out[k + 1][0] = "to"; }
  }
  return out;
}
// Ensisijainen vastine (ENL_PREF) mukaan ehdokkaisiin, vaikka hakemisto ei sitä löytäisi (miss = váillahit, card = goarta)
// Sanakirjan englanninnos, jonka merkitys on toinen: lobby = harmaahylje, impress = leimata, please = kaksi (28.12.)
const ENL_BAD = new Set(["please|guovttis", "please|guoktá", "rise|geavvat", "hall|luosti"]);
function enlCandidates(base, pos) {
  const b0 = String(base || "").lrp(/^[§+^]+/, "").toLowerCase(), out = /^(?:lobby|lobbies|impress|unripe|logos)$/.ltx(b0) ? [] : enlCandidates0(base, pos).filter((c) => !ENL_BAD.has(`${b0}|${c.sme_lemma}`)), b = String(base || "").lrp(/^[§+^]+/, "").toLowerCase(), want = ENL_PREF[b] || (pos && ENL_PREF_POS[pos]?.[b]);
  if (want && !ENL_PREF[b]) { const k = out.findIndex((c) => c.sme_lemma === want); if (k > 0) return [out[k], ...out.slice(0, k), ...out.slice(k + 1)]; }
  if (!want || enlNbBase(base) || out.some((c) => c.sme_lemma === want)) return out;
  return lauseCached(`enp\u0000${b}\u0000${pos}`, () => {
    let r = []; try { r = all("SELECT id, sme_lemma, pos, freq, sem FROM dictionary WHERE sme_lemma = ?" + (pos ? " AND pos = ?" : "") + " LIMIT 1", pos ? [want, pos] : [want]); } catch (e) { /* ei taulua */ }
    return r.length ? [{ ...r[0], at: 0, nr: 1 }, ...out].slice(0, 6) : out;
  });
}
// Google SMOLin sanat (smol_sanat.py), joiden merkitys on lauseeseen liian kapea: sivdnidit = luoda, siunata (uskonto),
// beavdegirji = kokouksen pöytäkirja (ten minutes), rihkkut = rikkoa sääntö, goassige = ei koskaan; čáppat taipuu oikein (čáppa).
// Sanastojen lisäyksistä (lista_sanat.py): feaskkir = eteinen, mális = ateria, čáhceloddi = vesilintu, juohkit = jakaa osiin
const ENL_SMOL_SKIP = new Set(["own|eaiggáduššat", "create|sivdnidit", "minutes|beavdegirji", "break|rihkkut", "ever|goassige", "beautiful|čáppis", "pretty|čáppis", "light|čuvget", "mask|hápma",
  "hall|feaskkir", "soup|mális", "duck|čáhceloddi", "share|juohkit"]);
// helping, listening: verbin -ing-muoto (help, listen) ohittaa uuden teonnimen
function enlIngVerbi(b) {
  const m = b.lmx(/^(\p{L}{2,})ing$/u); if (!m) return false;
  const v = [m[1], m[1] + "e", m[1].lrp(/(.)\1$/, "$1")]; return v.some((x) => enlCandidates0(x, "V").some((c) => c.pos === "V"));
}
// Sana, jonka suomennos ja englanti ovat uutta asiasanastoa eikä sitä siis löytynyt ennen suomen kautta (láibun, marigiella; ei lávlun)
const enlUusiSana = (id) => { try { return all("SELECT DISTINCT lang FROM meanings WHERE word_id = ? AND lang IN ('fin', 'eng') AND labels IN ('YSO', 'Lapponica', 'LAJISTO', 'Wikidata')", [id]).length === 2; } catch (e) { return false; } };
const enlOnNimi = (b) => { try { return all("SELECT 1 FROM dictionary WHERE sme_lemma = ? AND subtype = 'Prop' LIMIT 1", [b[0].toUpperCase() + b.slice(1)]).length > 0; } catch (e) { return false; } };
// Monikon yksikkö, jolla on vanha vastine: lungs -> lung, companies -> company, wolves -> wolf
function enlYksikko(b) {
  if (b.length < 4 || !b.endsWith("s") || b.endsWith("ss")) return false;
  const t = [b.slice(0, -1), b.endsWith("es") ? b.slice(0, -2) : "", b.endsWith("ies") ? b.slice(0, -3) + "y" : "", b.endsWith("ves") ? b.slice(0, -3) + "f" : "", b.endsWith("ves") ? b.slice(0, -3) + "fe" : ""];
  return t.some((x) => x.length > 2 && ((enlIndex().get(x) || []).some((h) => !h.uusi) || enlWiktRows(x, "N").length));
}
function enlCandidates0(base, pos) {
  if (enlNbBase(base)) { const prev = NBL_SRC; NBL_SRC = "nob"; try { return nblCandidates(base, pos); } finally { NBL_SRC = prev; } }
  const b = String(base || "").lrp(/^[§+^]+/, "").toLowerCase();
  return lauseCached(`en\u0000${b}\u0000${pos}`, () => {
    const hits = enlIndex().get(b) || [];
    const by = new Map(); for (const h of hits) { const o = by.get(h.id); if (!o || h.first < o.first || h.nr < o.nr) by.set(h.id, h); }
    const ids = [...by.keys()].slice(0, 60);
    let rows = [];
    if (ids.length) try { rows = all(`SELECT id, sme_lemma, pos, freq, sem, subtype FROM dictionary WHERE id IN (${ids.map(() => "?").join(",")})`, ids); } catch (e) { return []; }
    rows = rows.filter((r) => !ENL_SMOL_SKIP.has(`${b}|${r.sme_lemma}`));
    // Uusi monikollinen hakusana (deahkit = muscles) tai "new farm" ei ohita yksikön vastinetta: muscles = deahkki monikossa (B170-223)
    if (rows.length && rows.every((r) => by.get(r.id).uusi) && (/^new /.ltx(b) || enlYksikko(b))) return [];
    if (rows.some((r) => by.get(r.id).uusi) && (!rows.every((r) => by.get(r.id).uusi) || enlWiktRows(b, pos).length || pos && enlWiktRows(b, null).length || enlIngVerbi(b))) rows = rows.filter((r) => !by.get(r.id).uusi);
    if (!rows.length) {
      // Uusi sana ei syrjäytä vanhaa vastinetta eikä verbin -ing-muotoa eikä nimeä suomen tai norjan kautta (Japanese students, baking, Mari; B170-226, -228)
      let wr = enlWiktRows(b, pos); const vanha = wr.filter((r) => !enlUusiSana(r.id));
      if (vanha.length || enlIngVerbi(b) || wr.length && !hits.length && enlOnNimi(b)) wr = vanha.length === wr.length && !hits.length && b === "hamburg" ? [] : vanha;
      const lower = wr.some((r) => !/^\p{Lu}/u.ltx(r.sme_lemma));
      return wr.filter((r) => !r.sme_lemma.includes(" ") && (!lower || !/^\p{Lu}/u.ltx(r.sme_lemma)) && !/^-|-$/.ltx(r.sme_lemma))
        .sort((a, c) => ((pos && a.pos !== pos) - (pos && c.pos !== pos)) || (a.at - c.at) || NBL_RANK(a, c)).slice(0, 6);
    }
    // Pelkkä SMOL-osuma ei peitä muiden sanaluokkien sanoja (risk = riska, mutta we risk = várret)
    const onlySmol = rows.every((r) => by.get(r.id).smol), have = new Set(rows.map((r) => r.pos));
    for (const r of rows) { const h = by.get(r.id); r.nr = h.nr; r.at = h.first; }
    if (pos && pos !== "N" && !rows.some((r) => r.pos === pos)) for (const r of enlWiktRows(b, pos)) if (!rows.some((x) => x.id === r.id)) rows.push({ ...r, at: r.at + 2 });  // Wiktionary täydentää (snow = muohttit)
    if (onlySmol) for (const p of ["N", "V", "A", "Adv"]) if (!have.has(p)) for (const r of enlWiktRows(b, p)) if (r.pos === p && !rows.some((x) => x.id === r.id)) rows.push({ ...r, at: r.at + 2 });
    // Pienellä alkava saamen sana ohittaa erisnimen, paitsi kun erisnimi on suora vastine eikä mikään pienellä alkava ole
    // (Inari = Anár, ei anárašgiella "Inari Sami language, Inari"; yötyö 10.12.)
    const propExact = rows.some((r) => r.subtype === "Prop" && r.at === 0) && !rows.some((r) => !/^\p{Lu}/u.ltx(r.sme_lemma) && r.at === 0);
    const lower = !propExact && rows.some((r) => !/^\p{Lu}/u.ltx(r.sme_lemma));
    return rows.filter((r) => !r.sme_lemma.includes(" ") && (!lower || !/^\p{Lu}/u.ltx(r.sme_lemma)) && !/^-|-$/.ltx(r.sme_lemma))
      .sort((a, c) => ((pos && a.pos !== pos) - (pos && c.pos !== pos)) || (a.at - c.at) || NBL_RANK(a, c)).slice(0, 6);
  });
}
// Englannin iso-alkukirjaiminen sana on henkilön nimi: sen saamen vastineet ovat vain etunimiä (miehen/naisen nimi)
// tai sanaa ei ole englannin sanakirjassa pienellä kirjoitettuna sanana (Maria)
const ENL_PN_CACHE = new Map();
function enlPersonName(lw) {
  if (!ENL_PN_CACHE.has(lw)) { if (ENL_PN_CACHE.size > 2000) ENL_PN_CACHE.clear(); ENL_PN_CACHE.set(lw, enlPersonName0(lw)); }
  return ENL_PN_CACHE.get(lw);
}
function enlPersonName0(lw) {
  return (() => {
    const hits = enlIndex().get(lw) || [];
    if (!hits.length) return "unknown";
    const ids = [...new Set(hits.map((h) => h.id))].slice(0, 30);
    let rows = []; try { rows = all(`SELECT sme_lemma, subtype, finnish_translation AS f FROM dictionary WHERE id IN (${ids.map(() => "?").join(",")})`, ids); } catch (e) { return false; }
    return rows.length > 0 && rows.every((r) => r.subtype === "Prop" && /(miehen|naisen) nimi/.ltx(r.f || ""));
  })();
}
const enlHas = (w, pos) => (enlIndex().get(w) || []).length > 0 && (!pos || enlCandidates(w, pos).some((c) => c.pos === pos));
// apple trees = apple tree (sanakirjassa vain yksikkönä)
const enlPluralPhrase = (w) => { const b = / [a-z]+[^s]s$/.ltx(w) && w.slice(0, -1), i = enlIndex(), d = enlDict(), has = (k) => (i.get(k) || []).length || (d[`${k}|noun`]?.se || d[`${k}|noun`]?.nb); return b && !has(w) && has(b) && enlCandidates(b, "N").some((c) => c.pos === "N") ? b : ""; };
// Englannin sanan tulkinnat norjan koneen muodossa: { base, pos, cell }
function enlForms(w0) {
  let w = String(w0 || ""), def = false;
  if (!w.startsWith("§")) { const f = translationFormsOf(w, "nob"); for (const a of f) ENL_NB_DYN.add(a.base); return f; }  // norjaksi muutettu sana (født, vært)
  w = w.slice(1);
  if (w.startsWith("+")) { def = true; w = w.slice(1); }
  if (w.startsWith("^") && /-/.ltx(w) && enlCandidates(w.slice(1).lrp(/-/g, " "), null).length) w = w.slice(1);  // Sámi music = sámemusihkka: sanakirjan ilmaus, ei nimi (B170-319)
  if (w.startsWith("^")) { w = w.slice(1); const cs = enlCandidates(w, "N"); return cs.some((c) => /^\p{Lu}/u.ltx(c.sme_lemma)) ? [{ base: w, pos: "N", cell: def ? "Sg+Def" : "Sg+Indef" }] : []; }  // erisnimi
  if (!w || /^\d/.ltx(w)) return [];
  { const pm = w.lmx(/^(.+)-xx(prt|prs|ing)$/); if (pm) { const ph = pm[1].lrp(/-/g, " "); return enlCandidates(ph, "V").length ? [{ base: ph, pos: "V", cell: pm[2] === "prt" ? "Prt" : pm[2] === "prs" ? "Prs" : "Inf" }] : []; } }  // got up = get-up-xxprt (lihkkat)
  { const cb = / bags?$/.ltx(w.lrp(/-/g, " ")) && w.lrp(/-/g, " ").lrp(/s$/, ""); if (cb && ENL_PREF[cb]) return [{ base: cb, pos: "N", cell: (/s$/.test(w) ? "Pl" : "Sg") + (def ? "+Def" : "+Indef") }]; }  // paper bags = báberseahkat
  { const pb = /-/.ltx(w) && enlPluralPhrase(w.lrp(/-/g, " ")); if (pb) return [{ base: pb, pos: "N", cell: def ? "Pl+Def" : "Pl+Indef" }]; }
  if (/-/.ltx(w) && ((enlIndex().get(w.lrp(/-/g, " ")) || []).length || enlWiktRows(w.lrp(/-/g, " "), null).length)) { const ph = w.lrp(/-/g, " "); const ps = new Set(enlCandidates(ph, null).map((c) => c.pos)); return [...ps].filter((p) => /^(N|V|A|Adv)$/.ltx(p)).flatMap((p) => p === "V" ? ["Prs", "Inf", "Imp"].map((cell) => ({ base: ph, pos: p, cell })) : [{ base: ph, pos: p, cell: p === "N" ? "Sg+Indef" : "Pos" }]); }
  return lauseCached(`enf\u0000${w0}`, () => {
    const pure0 = ENL_PURE; ENL_PURE = true; try {
    const out = [], add = (base, pos, cell) => { if (!out.some((a) => a.base === base && a.pos === pos && a.cell === cell)) out.push({ base, pos, cell }); };
    const nCell = (pl) => (pl ? "Pl" : "Sg") + (def ? "+Def" : "+Indef");
    const posOf = (b) => { const s = new Set(); for (const c of enlCandidates(b, null)) s.add(c.pos); if (!s.has("V") && enlCandidates(b, "V").some((c) => c.pos === "V") && (/(ing|ed)$/.ltx(w) || ENL_PREF[b])) s.add("V"); for (const p of ["N", "V"]) if (ENL_PREF_POS[p][b]) s.add(p); return s; };  // -ing/-ed: Wiktionaryn verbi (snowing = muohttit)
    const self = posOf(w);
    if (ENL_IRR[w] && ENL_IRR[w][1] !== "PrfPrc" || ENL_IRR[w] && !self.has("V")) { const [b, c] = ENL_IRR[w]; for (const cc of c.split("|")) add(b, "V", cc); }  // saw = see (preteriti)
    if (self.has("N") && !ENL_IRR_N[w]) add(w, "N", nCell(/^(trousers|pants|jeans|authorities|spectacles)$/.ltx(w)));  // people = olbmot (ei álbmot); new trousers = ođđa buvssat (B170-106)
    if (self.has("V") && !(ENL_IRR[w] && /Prt/.ltx(ENL_IRR[w][1]))) { add(w, "V", "Inf"); add(w, "V", "Prs"); add(w, "V", "Imp"); }
    if (self.has("A")) add(w, "A", "Pos");
    if (self.has("Adv")) add(w, "Adv", "Pos");
    if (ENL_IRR[w]) { const [b, c] = ENL_IRR[w]; for (const cc of c.split("|")) add(b, "V", cc); }
    if (ENL_IRR_N[w]) add(ENL_IRR_N[w], "N", nCell(true));
    if (ENL_IRR_A[w]) add(ENL_IRR_A[w][0], "A", ENL_IRR_A[w][1]);
    // -s: monikko tai preesens yksikön 3. persoona
    const sBases = /^(dies|lies|ties)$/.ltx(w) ? [w.slice(0, -1)] : /ies$/.ltx(w) ? [w.slice(0, -3) + "y"] : /(ss|sh|ch|x|zz|o)es$/.ltx(w) ? [w.slice(0, -2), w.slice(0, -1)] : /[^s]s$/.ltx(w) ? [w.slice(0, -1)] : [];
    // Epäsäännölliset monikot (movies, analyses, thieves, fishermen, grandchildren, sisters-in-law, buses; B170-132)
    if (!self.has("N") && !ENL_IRR_N[w] && !sBases.some((b) => posOf(b).has("N"))) for (const [r, x] of [[/ies$/, "ie"], [/yses$/, "ysis"], [/([ae])ses$/, "$1sis"], [/ises$/, "isis"], [/ves$/, "f"], [/ves$/, "fe"], [/men$/, "man"], [/children$/, "child"], [/s-in-law$/, "-in-law"], [/ses$/, "s"], [/zes$/, "z"]])
      if (r.test(w)) { const b = w.replace(r, x), h = b.lrp(/-/g, " "); if (b.length > 2 && posOf(b).has("N")) { add(b, "N", nCell(true)); break; } if (h !== b && posOf(h).has("N")) { add(h, "N", nCell(true)); break; } }
    for (const b of sBases) { const p = posOf(b); if (p.has("N")) add(b, "N", nCell(true)); if (p.has("V") && w !== "tools") add(b, "V", "Prs"); }
    // -ed: preteriti ja partisiippi
    const bestV = (bs) => { const ok = [...new Set(bs)].filter((b) => b !== w && b.length >= 2 && posOf(b).has("V")); return ok.find((b) => ENL_PREF[b] || ENL_PREF_POS.V[b]) || ok.find((b) => (enlIndex().get(b) || []).length) || ok[0]; };  // shining = shine (ei shin)
    if (/ed$/.ltx(w)) { const b = bestV([w.slice(0, -2), w.slice(0, -1), w.lrp(/ied$/, "y"), w.lrp(/([b-df-hj-np-tv-z])\1ed$/, "$1")]); if (b) { add(b, "V", "Prt"); add(b, "V", "PrfPrc"); } }
    // -ing: tekeminen (progressiivi muunnetaan jo tekstitasolla)
    if (/ing$/.ltx(w)) { const b = bestV([w.slice(0, -3), w.slice(0, -3) + "e", w.lrp(/([b-df-hj-np-tv-z])\1ing$/, "$1")]); if (b) add(b, "V", "Inf"); }
    // -er/-est: vertailuasteet
    if (/er$/.ltx(w)) for (const b of [w.slice(0, -2), w.slice(0, -1), w.lrp(/ier$/, "y"), w.lrp(/([b-df-hj-np-tv-z])\1er$/, "$1")]) if (b !== w && posOf(b).has("A")) { add(b, "A", "Comp"); break; }
    if (/est$/.ltx(w)) for (const b of [w.slice(0, -3), w.slice(0, -2), w.lrp(/iest$/, "y"), w.lrp(/([b-df-hj-np-tv-z])\1est$/, "$1")]) if (b !== w && (posOf(b).has("A") || ENL_PREF_POS.A[b])) { add(b, "A", "Superl"); break; }
    if (w === "telling" && out.some((a) => a.pos === "V")) return out.filter((a) => a.pos === "V");  // I like telling stories = muitalit (ei adjektiivi govvideaddji)
    if (ENL_PRFPRC.has(w) && out.some((a) => a.cell === "PrfPrc")) return out.filter((a) => a.cell === "PrfPrc");  // closed = dahppon, frozen = jikŋon
    return def ? out.filter((a) => a.pos !== "V") : out;  // the + sana ei ole verbi
    } finally { ENL_PURE = pure0; }
  });
}
// Token englannin sanasta: funktiosana norjaksi (voi olla useampi), sisältösana "§sana" (+ = määräinen)
const ENL_CMD = "go|come|take|call|ask|wait|stop|drink|eat|sleep|sit|stay|help|tell|give|bring|put|close|open|turn|read|write|look|listen|say|try|use|remember|drive|run|walk|buy|wash|clean|send|pay|lock|be|check|talk|speak|get|find|show|keep|make|leave|play|dress|cook|forget|contact";  // yleiset käskyverbit
let ENL_SUP_SG = false;  // The oldest is sleeping: is, was ja -s katoavat ennen jäsennystä, joten yksikkö talteen (lauseet-nb.js nblSupNoun)
let ENL_DEF_NEXT = false, ENL_POS = 0, ENL_A_NEXT = false;
// Virkkeen omat lisäykset erikseen (B170-015, 25.12.): ennen ne jäivät joukkoon, ja myöhemmän virkkeen englannin sana
// luettiin norjaksi (art = šládja). Englannin sanan omat muodot (enlForms, välimuistissa) eivät katso niitä.
const ENL_NB_DYN = new Set();
let ENL_PURE = false;
const enlNbBase = (b) => ENL_NB_BASES.has(b) || !ENL_PURE && ENL_NB_DYN.has(b);
const ENL_NB_BASES = new Set(Object.values(ENL_FW).flatMap((v) => String(v).split(" ")).filter(Boolean));  // norjaksi muutettujen sanojen perusmuodot: ehdokkaat norjan sanakirjasta
function enlToken(w, lw) {
  const r = enlToken0(w, lw); ENL_POS++; return r;
}
function enlToken0(w, lw) {
  if (/^xxvb/.ltx(lw)) { const t = enlToken0(w.slice(4), lw.slice(4)); if (t) t.forceV = true; return t; }
  if (/^xxvi/.ltx(lw)) { const t = enlToken0(w.slice(4), lw.slice(4)); if (t) t.forceVImp = true; return t; }  // käsky lauseen alussa (Keep calm)
  if (/^xxvm/.ltx(lw)) { const t = enlToken0(w.slice(4), lw.slice(4)); if (t) { t.impCand = true; t.cmd = true; } return t; }
  if (lw === "xxsmeleage") return { raw: "be", w: lw, fixed: "Leage", fixedWord: true, cmd0: true, an: [{ base: "være", pos: "V", cell: "Imp" }] };  // käsky lauseen keskellä (If you are tired, go …)
  if (/^xxsme/.ltx(lw)) { ENL_DEF_NEXT = false; return { raw: w, w: lw, fixed: w.slice(5), fixedWord: true }; }  // esikäsittelyn saamen sana sellaisenaan (xxsmegurutbeallái)
  if (/^xxn/.ltx(lw)) { ENL_DEF_NEXT = false; ENL_NB_DYN.add(lw.slice(3)); return { raw: w, w: lw.slice(3) }; }  // esikäsittelyn norjan sana (xxngammel = gammel)
  if (lw === "the") { ENL_DEF_NEXT = true; return null; }
  if (lw === "hennes" || lw === "henne") { ENL_DEF_NEXT = false; return { raw: w, w: lw }; }
  if (/^\d/.ltx(lw)) { ENL_DEF_NEXT = false; return { raw: w, w: lw }; }  // luvut sellaisenaan
  if (ENL_LANG[lw]) { ENL_DEF_NEXT = false; return { raw: w, w: ENL_LANG[lw] }; }
  if (ENL_ALIAS[lw]) lw = ENL_ALIAS[lw];
  const fw = ENL_FW[lw];
  if (fw !== undefined && lw !== "i" || w === "I") {
    ENL_DEF_NEXT = false; ENL_A_NEXT = /^(a|an|my|your|his|her|our|their|this|that|these|those|every|each|no|am|is|are|was|were|be|been)$/.ltx(lw);
    const parts = String(fw).split(" ").filter(Boolean);
    if (!parts.length) return null;
    if (parts.length === 1 && (/^(den|denne|disse)$/.ltx(parts[0]) || lw === "those")) ENL_DEF_NEXT = true;  // that man = den mannen = dat olmmái
    if (parts.length === 1) return { raw: w, w: parts[0] };
    return { raw: w, w: parts[0], enMulti: parts.slice(1) };
  }
  let gen = false;
  if (/['’]s$/.ltx(lw)) { gen = true; lw = lw.lrp(/['’]s$/, ""); }
  // Iso alkukirjain lauseen keskellä: erisnimi (säilytetään iso kirjain, enlForms hyväksyy vain saamen erisnimet)
  const cap = ENL_POS > 0 && /^\p{Lu}/u.ltx(w) && w !== "I";
  // Henkilön nimi säilyy kirjoitetussa muodossa (My name is Anna = Mu namma lea Anna, ei Ánná; Maria ei "eadniákta"),
  // kuten norjan Lausessa; paikannimet käännetään yhä (England = Englánda; yötyö 10.12.)
  if (/^\p{Lu}\p{Ll}+$/u.ltx(w) && w !== "I" && !gen && (cap || ENL_POS === 0) && ((pn) => pn === true || pn === "unknown" && cap && !enlWiktRows(lw, null).length && !ENL_FW?.[lw] && !ENL_IRR?.[lw])(enlPersonName(lw))) return { raw: w, w, fixed: w, fixedWord: true, name: true };
  const t = { raw: w.replace(/['’]s$/, ""), w: "§" + (ENL_DEF_NEXT ? "+" : "") + (cap ? "^" : "") + lw };
  if (ENL_A_NEXT || ENL_DEF_NEXT) t.noV = true;
  ENL_A_NEXT = false;
  if (ENL_POS === 0) t.impCand = true;  // lauseen alun verbi ilman subjektia = käsky (Give it to me)
  ENL_DEF_NEXT = false;
  if (gen) t.genEn = true;
  return t;
}
// Kaksi substantiivia peräkkäin = saamen yhdyssana (fish factory = guollefabrihkka, discussion tools = digaštallanreaiddut):
// vain kun kumpikaan ei voi tässä olla verbi eikä alkuosa adjektiivi (25.12.)
// dogs and cats, Cats and dogs: s-päätteinen sana monikkosubstantiivin parina on substantiivi, ei verbi (B170-154);
// verbi vaatisi yksikön 3. persoonan subjektin ja verbiparin (The dog barks and runs jää ennalleen)
function enlPluralPairs(toks) {
  const fs = (t) => t && !t.punct && !t.fixed && /^§/.ltx(t.w || "") ? enlForms(t.w) : [], pl = (t) => fs(t).some((a) => a.pos === "N" && /^Pl/.ltx(a.cell));
  for (let i = 1; i + 1 < toks.length; i++) {
    if (!/^(og|eller)$/.ltx(toks[i].w || "")) continue;
    const x = toks[i - 1], y = toks[i + 1], n = toks[i + 2];
    if (!pl(x) || !/s$/i.ltx(x.raw || "")) continue;
    let a = i - 1; while (a > 0 && !toks[a - 1].punct) a--;
    if (a < i - 1 && !toks.slice(a, i - 1).some((t, k, l) => /^(har|hadde|er|var)$/.ltx(t.w || "") || fs(t).some((f) => f.pos === "V") && (!fs(t).some((f) => f.pos === "N") || /^(jeg|du|han|hun|vi|dere|de|det)$/.ltx(l[k - 1]?.w || "")) || /^xxvb/.ltx(t.w || ""))) continue;
    if (/s$/i.ltx(y.raw || "") && pl(y)) { x.noV = true; y.noV = true; }
    else if (/^(fish|sheep)$/i.ltx(y.raw || "") && (!n || n.punct)) y.noV = true;
  }
}
function enlCompounds(toks) {
  enlPluralPairs(toks);
  const isW = (t) => t && !t.punct && !t.fixed && !t.genEn && !t.forceV && !t.forceVImp && !t.cmd && /^§\+?\p{Ll}{3,}$/u.ltx(t.w || "");
  const has = (t, p) => enlForms(t.w).some((a) => a.pos === p);
  for (let i = 0; i + 1 < toks.length; i++) {
    const x = toks[i], y = toks[i + 1], p = toks[i - 1];
    if (!isW(x) || !isW(y) || /^§\+/.ltx(y.w)) continue;
    const ax = enlForms(x.w), ay = enlForms(y.w).filter((a) => a.pos === "N"), nx = ax.find((a) => a.pos === "N" && /^Sg/.ltx(a.cell));
    if (!nx || !ay.length || has(x, "A") || has(x, "Adv") || p && /^(jeg|du|han|hun|vi|dere|de|det|å|ikke)$/.ltx(p.w)) continue;
    if (has(x, "V") && !/^§\+/.ltx(x.w) && !x.noV && p) continue;
    // Is the dog sick? Was the teacher sick yesterday? = tekijä ja adjektiivi, ei yhdyssana (beanabuohcci)
    if (has(y, "A") && !(toks[i + 2] && !toks[i + 2].punct && enlForms(toks[i + 2].w || "").some((a) => a.pos === "N") && !enlForms(toks[i + 2].w).some((a) => a.pos === "Adv")) && toks.slice(Math.max(0, i - 3), i).some((t, k, l) => /^(er|var)$/.ltx(t.w || "") && (i - l.length + k === 0 || toks[i - l.length + k - 1].punct))) continue;
    // gave the dog meat, showed the teacher pictures: saaja ja kohde, ei yhdyssana
    if ((/^§\+/.ltx(x.w) || x.noV) && toks.slice(Math.max(0, i - 2), i).some((t) => /^(?:xxvb)?§?(give|gives|gave|given|giving|show|shows|showed|shown|tell|tells|told|send|sends|sent|teach|teaches|taught|offer|offers|offered|lend|lends|lent|bring|brings|brought|ask|asks|asked|buy|buys|bought|feed|feeds|fed|read|reads|wish)$/.ltx(t.w || ""))) {
      const sx = all("SELECT sem, human FROM dictionary WHERE id = ?", [enlCmpCands(nx.base)[0]?.id])[0];
      const giv = toks.slice(Math.max(0, i - 2), i).some((t) => /^(?:xxvb)?§?(give|gives|gave|given|show|shows|showed|shown|tell|tells|told|send|sends|sent|teach|teaches|taught|feed|feeds|fed)$/.ltx(t.w || ""));
      if (sx?.human || giv && !smeCompound(enlCmpCands(nx.base), enlCmpCands(ay[0].base))?.known) continue;
    }
    if (has(y, "V") || i === 0 && has(x, "V")) {  // The bus stops here, The man starts playing: samassa lauseessa pitää olla muu persoonamuoto
      let a0 = i, b0 = i + 1; const cut = (t) => !t || t.punct || /^(og|men|eller|som|at|hvis|når|fordi)$/.ltx(t.w);
      while (!cut(toks[a0 - 1])) a0--; while (!cut(toks[b0 + 1])) b0++;
      const fin = (t) => /^(er|var|har|hadde|kan|vil|må|skal|kunne|ville|skulle|bør)$/.ltx(t.w) || /^(?:xxvb)?§/.ltx(t.w || "") && !has(t, "N") && enlForms(t.w).some((f) => f.pos === "V" && /^(Prs|Prt)$/.ltx(f.cell));
      if (!toks.slice(a0, b0 + 1).some((t, k) => a0 + k !== i && a0 + k !== i + 1 && fin(t) && toks[a0 + k - 1]?.w !== "å")) continue;
    }
    const c = smeCompound(enlCmpCands(nx.base), enlCmpCands(ay[0].base));
    if (!c) continue;
    toks.splice(i, 2, { ...y, raw: `${x.raw} ${y.raw}`, w: x.w.startsWith("§+") ? "§+" + y.w.slice(1) : y.w, noV: true, impCand: false, cmp: c });
  }
}
function enlCmpCands(b) {
  const c = enlCandidates(b, "N"), w = ENL_PREF[String(b).lrp(/^[§+^]+/, "")];
  return w ? [...c.filter((x) => x.sme_lemma === w), ...c.filter((x) => x.sme_lemma !== w)] : c;
}
// Englannin tekstin esikäsittely: supistumat, do-apuverbi, progressiivi, will, to-infinitiivi
// Did he save me? = xxnredde -> xxnreddet: esikäsittelyn norjan verbi taipuu Norsk ordbankin mukaan, ei englannin -ed-päätteellä (B170-412)
function enlNbVerb(v, past) {
  const w = v.slice(3).toLowerCase(), r = all("SELECT forms FROM nob_forms WHERE pos = 'V' AND word IN (?, ?, ?)", [w, w.replace(/r$/, ""), `${w}e`])[0], m = r && new RegExp(`(?:^|;)${past ? "Prt" : "Prs"}=([^;/]+)`).exec(r.forms || "");
  return m ? "xxn" + m[1] : "";
}
function enlVerbForm(v, past) { return /^xxsme/i.test(v) ? v : /^xxn/i.test(v) && enlNbVerb(v, past) || "xxvb" + enlVerbForm0(v, past); }  // xxvb = verbi (ei substantiivi)
function enlVerbForm0(v, past) {
  const b = v.toLowerCase();
  if (!past) return b;
  for (const [f, [base, c]] of Object.entries(ENL_IRR)) if (base === b && /Prt/.ltx(c)) return f;
  if (/e$/.ltx(b)) return b + "d";
  if (/[^aeiou]y$/.ltx(b)) return b.slice(0, -1) + "ied";
  return b + "ed";
}
const ENL_GEN_PRON = wordMap({ me: "mu", you: "du", him: "su", her: "su", us: "min", them: "sin" });
function enlPrep(text) {
  let s = " " + String(text || "").lrp(/[’]/g, "'") + " ";
  s = s.lrp(/\bcan't\b/gi, "can not").lrp(/\bwon't\b/gi, "will not").lrp(/\bshan't\b/gi, "shall not").lrp(/n't\b/gi, " not")
    .lrp(/'m\b/gi, " am").lrp(/'re\b/gi, " are").lrp(/'ve\b/gi, " have").lrp(/'ll\b/gi, " will").lrp(/'d\b/gi, " would")
    .lrp(/\b(it|that|what|where|who|there|here|he|she|how)'s\b/gi, "$1 is");
  s = s.lrp(/^(\s*)((?!what\b|who\b|which\b|i\b|you\b|he\b|she\b|we\b|they\b|to\b)(?:[a-z']+ ){1,4}?)(interests?|interested) (me|you|him|her|us|them)(?=\s*[.!]*\s*$)/i, (m, a, x, v, p) => (/ (?:is|are|was|were|not|get|got|be|been|has|have) $/i.ltx(" " + x) ? m : `${a}${(/ed$/i.ltx(v) ? { me: "I was", you: "You were", him: "He was", her: "She was", us: "We were", them: "They were" } : { me: "I am", you: "You are", him: "He is", her: "She is", us: "We are", them: "They are" })[p.toLowerCase()]} interested in ${x.trim().lrp(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())}`))
    .lrp(/^(\s*)not at all(?=\s*[.!,]*\s*$)/i, "$1xxsmeIi xxsmeoppanassiige");
  s = s.lrp(/^(\s*)((?!what|who|which|it\b|that\b|this\b)(?:[a-z']+ ){1,2}?)(?:does|do) not interest (me|you|him|her|us|them)\b/i, (m, a, x, p) => `${a}${{ __proto__: null, me: "I am", you: "You are", him: "He is", her: "She is", us: "We are", them: "They are" }[p.toLowerCase()]} not interested in ${x.trim().lrp(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())}`)
    .lrp(/^(\s*)(it|that|this) does not interest (me|you|him|her|us|them)\b/i, (m, a, x, p) => `${a}${{ __proto__: null, me: "I am", you: "You are", him: "He is", her: "She is", us: "We are", them: "They are" }[p.toLowerCase()]} not interested in ${x.toLowerCase()}`);
  s = s.lrp(/\b(?:quite|pretty|rather|fairly) interesting\b/gi, "xxnganske xxninteressant").lrp(/\binteresting\b/gi, "xxninteressant");  // = miellagiddevaš (oli verbi beroštit)
  // ei … ollenkaan = oppanassiige (oli buohkain); couldn't care less = sama
  s = s.lrp(/\b(?:could|can) not care(?: any)? less\b/gi, "do not care at all").lrp(/\b(he|she|it) do not care at all\b/gi, "$1 does not care at all")
    .lrp(/(\S[^.!?;]*?\b(?:not|never|no|nothing|nobody|no one)\b[^.!?;]*?) at all\b(?! (?:times|costs|hours|levels|the|of|my|our|these|those)\b)/gi, "$1 xxsmeoppanassiige");
  // Järjestelmällisen haun korjaukset (B170-041, -045)
  s = s.lrp(/^(\s*)whom\b/i, "$1Who").lrp(/\b(man|woman|boy|girl|person|people|child|children|friend|teacher|one|dog) whom (?=(?:i|you|he|she|it|we|they|the|my|your)\b)/gi, "$1 that ")
    .lrp(/\b(wait|waits|waited|waiting) for (?=[a-z])(?!(?:(?:a|an|one|two|three|four|five|six|ten|several|many|some|half|the whole|a few|a long|a short) )?(?:[a-z]+ )?(?:minutes?|hours?|days?|weeks?|months?|years?|seconds?|while|time|long|ever|ages)\b)/gi, (m, v, off, all) => (/\p{Lu}/u.ltx(all[off + m.length] || "") ? m : `${v} `))
    .lrp(/\b(wait|waits|waited|waiting) you\b/gi, "$1 xxsmedu").lrp(/\bafter (?=(?:i|you|he|she|it|we|they) [a-z])/gi, (m) => (/^A/.ltx(m) ? "xxsmeMaŋŋel" : "xxsmemaŋŋel") + " when ")
    // Ystävänpäivä = ustitvuođabeaivi (SIKOR); Happy Father's Day = Buori áhčibeaivvi (oli Ilolaš áhčči beaivi)
    .lrp(/\bhappy (valentine|father|mother|women)['’]?s['’]? day\b/gi, (m, x) => `xxsme${m[0] === "H" ? "Buori" : "buori"} xxsme${{ __proto__: null, valentine: "ustitvuođabeaivvi", father: "áhčibeaivvi", mother: "etniidbeaivvi", women: "nissonbeaivvi" }[x.toLowerCase()]}`)
    .lrp(/\bvalentine['’]?s day\b/gi, (m, off) => (off < 2 ? "xxsmeUstitvuođabeaivi" : m))
    // caught a salmon = godden luosa (pallon kiinni ottaminen on duostut); She turns five = deavdá vihtta jagi
    .lrp(/\b(caught|catch|catches|catching)(?=(?: (?!the ball)[\p{L}'\d]+){0,4}? (?:fish|salmon|trout|perch|pike|char|whitefish|grayling|cod)\b)/giu, (m) => ({ __proto__: null, caught: "killed", catch: "kill", catches: "kills", catching: "killing" })[m.toLowerCase()])
    .lrp(/\b(turn|turns|turned) (\d{1,3}|(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:-\w+)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|(?:thir|four|fif|six|seven|eigh|nine)teen)(?: years old)?(?=\s*(?:[.,!?]|$)| (?:on|in|today|tomorrow|yesterday|next|last|this|soon)\b)/gi, (m, v, n) => `${{ __proto__: null, turn: "xxfylle", turns: "xxfyller", turned: "xxfylte" }[v.toLowerCase()]} ${n} years`)
    // talk to / with each other = guhtet guimmiideasetguin, to each other = guimmiidasaset
    .lrp(/\b(with|to) each other\b/gi, (m, p, off, all) => { const b = all.slice(0, off), k = /\bwe\b/i.ltx(b) ? ["met", "met"] : /\byou\b/i.ltx(b) ? ["ttet", "det"] : ["set", "set"]; return `xxsmeguhtet xxsmeguimmii${/^with$/i.ltx(p) || /\b(?:talk|speak|spoke|chat)\w*\b/i.ltx(b) ? `dea${k[0]}guin` : `dasa${k[1]}`}`; })
    // long / strong / my arms = käsivarret (arms oli vearju, aseet)
    .lrp(/\b(long|short|strong|thin|my|your|his|her|our|their|both) arms\b/gi, "$1 hands").lrp(/\b(is|are|was|were|am|(?:are|were) you|(?:is|was) (?:he|she)) awake(?=\s*(?:[.,!?]|$))/gi, "$1 xxsmegozuid xxsmealde")
    .lrp(/\b((?:is|are|was|were) (?:very |so |quite |too )?)fast(?=\s*(?:[.,!?]|$))/gi, "$1quick")
    .lrp(/\b(we|you|they|children|people)((?: [a-z]+){1,4}) each other\b/gi, (m, p, mid) => `${p}${mid} xxsmeguhtet xxsmeguimmiidea${/^we$/i.ltx(p) ? "met" : /^you$/i.ltx(p) ? "ttet" : "set"}`)
    .lrp(/\b(said|say|says) it (?=(?:in|to|again|out|yesterday|today|loudly|quietly)\b)/gi, "$1 xxsmedan ").lrp(/\b(starts?|started|begins?|began|begun) to work\b/gi, "$1 to xxarbeide")
    .lrp(/\b(hundred|thousand|\d+|two|three|four|five|six|seven|eight|nine|ten|twenty|fifty|many) (?:kroner|kronor|NOK)\b/gi, "$1 crowns")
    .lrp(/^(\s*what (?:(?:kind|sort|type) of )?(?!are|is|were|was)[a-z]+) (are|were) (you|they|we) (reading|watching|buying|eating|making|building|writing|learning|looking for|cooking|drinking|playing|selling)(?=\s*\?)/i, (m, a, b, p, v) => `${a} ${/^w/i.ltx(b) ? "did" : "do"} ${p} ${{ __proto__: null, writing: "write", making: "make" }[v.toLowerCase()] || v.toLowerCase().lrp(/ing(?= |$)/, "")}`)
    .lrp(/^(\s*)after (work|school) (?=(?:i|you|he|she|we|they) )/i, (m, a, w) => `${a}After the ${w} `)
    .lrp(/\bthe two of (us|you|them) (live|lived)\b/gi, (m, p, v) => `xxsme${m[0] === "T" ? "§" : ""}${{ __proto__: null, us: "moai", you: "doai", them: "soai" }[p.toLowerCase()]} xxsme${{ __proto__: null, us: ["orro", "oruime"], you: ["orrubeahtti", "oruide"], them: ["orruba", "oruiga"] }[p.toLowerCase()][/d$/i.ltx(v) ? 1 : 0]}`)
    .lrp(/xxsme§(\p{L})/gu, (m, c) => "xxsme" + c.toUpperCase())
    .lrp(/\b(write|writes|wrote|written|writing|approve|approved|approves|take|takes|took|taking|keep|kept) (?:the |a )?minutes\b(?! (?:to|off|for|out|of break))/gi, "$1 xxsmereferáhta")  // kokouksen pöytäkirja
    .lrp(/\bportable (computers?)\b/gi, (m, c) => (m[0] === "P" ? "L" : "l") + "aptop" + (/s$/i.ltx(c) ? "s" : ""))
    // What does it cost to have children = Man ollu máksá go leat mánát
    .lrp(/^(\s*)(?:how much|what) does it cost to have (children|kids|a dog|dogs|a cat|a horse|reindeer)(?=\s*(?:[.!?,]|$))/i, (m, s, x) => `${s}xxsmeMan xxsmeollu xxsmemáksá xxsmego xxsmeolbmos xxsme${/^a /i.ltx(x) ? "lea" : "leat"} xxsme${{ __proto__: null, children: "mánát", kids: "mánát", "a dog": "beana", dogs: "beatnagat", "a cat": "bussá", "a horse": "heasta", reindeer: "bohccot" }[x.toLowerCase()]}`)
    // They are ours / theirs / hers = Sii leat min / sin / su
    .lrp(/\b(am|are|is|was|were|be|been|isn['’]t|aren['’]t|wasn['’]t|weren['’]t|not) ((?:the |this |that |these |those |my |your )?(?:[a-z]+ )?)(ours|theirs|hers)(?=\s*(?:[.,;!?]|$| (?:and|but|too|now|or)\b))/gi, (m, v, x, p) => `${v} ${x}xxsme${{ __proto__: null, ours: "min", theirs: "sin", hers: "su" }[p.toLowerCase()]}`)
    // by mail / post = poastta mielde, by e-mail = e-poasttain
    .lrp(/\bby e-?mail\b/gi, "xxsmee-poasttain").lrp(/\bby (?:mail|post)\b(?! (?:office|box))/gi, (m) => (m[0] === "B" ? "xxsmePoastta" : "xxsmepoastta") + " xxsmemielde")
    .lrp(/\b(is|are|was|were) due out\b/gi, (m, v) => ({ __proto__: null, is: "comes", are: "come", was: "came", were: "came" })[v.toLowerCase()] + " out")
    // forgive sins = addit suttuid ándagassii
    .lrp(/((?:^|\s)[Ff]orgive us|ándagassii) our (?:sins|trespasses)\b/g, "$1 xxsmemin xxsmesuttuid")
    .lrp(/\b(God|Jesus|(?!He |She |You |We |They |I |Please |Will |Can |Did )\p{Lu}\p{Ll}+) (forgives|forgave) (me|you|him|her|us|them)(?=\s*(?:[.,;!?]|$| (?:for|and|but|today|yesterday)\b))/gu, (m, q, v, o) => `${q} ${v === "forgave" ? "gave" : "gives"} ${o} xxsmeándagassii`)
    // a friend of ours = our friend
    .lrp(/\ban? ((?:good |old |close |dear )*(?:friend|relative|colleague|neighbou?r|cousin)) of (mine|yours|ours|theirs|hers|his)\b/gi, (m, n, p) => `${{ __proto__: null, mine: "my", yours: "your", ours: "our", theirs: "their", hers: "her", his: "his" }[p.toLowerCase()].lrp(/^./, (c) => (m[0] === "A" ? c.toUpperCase() : c))} ${n}`)
    .lrp(/\b(forgive|forgives|forgave|forgiven|forgiving) (?=(?:us |me |you |him |her |them )?(?:my |your |his |her |our |their |the |all )*sins?\b)/gi, (m, v) => ({ __proto__: null, forgive: "give", forgives: "gives", forgave: "gave", forgiven: "given", forgiving: "giving" })[v.toLowerCase()].lrp(/^g/, v[0] === "F" ? "G" : "g") + " xxsmeándagassii ")
    // näytelmä (teáhterbihttá): the play, two plays, children's plays; play verbinä ennallaan
    .lrp(/\b((?:the|this|that|a|my|his|her|your|our|their|new|school|first|last|whole|good|long|\p{L}+['’]s) )play(?=\s*(?:[.,;!?]|$| (?:is|was|in|at|on|about|by|starts|started|begins|began|ends|ended|yesterday|today|tomorrow|and|has|had|will|written|tonight)\b)(?! on words))/giu, "$1xxteaterstykke")
    .lrp(/\b((?:the|these|those|some|many|few|several|all|two|three|four|five|six|ten|\d+|my|his|her|your|our|their|new|good|old|\p{L}+['’]s?|write|writes|wrote|written|reads?) )plays(?=\s*(?:[.,;!?]|$| (?:are|were|in|at|on|about|by|and|have|had|will|written)\b))/giu, "$1xxteaterstykker")
    .lrp(/\bthe dishes\b/gi, (m, off, all) => (/\b(wash|washes|washed|washing|do|does|did|dry|dried)\s*$/i.ltx(all.slice(0, off)) ? "xxsmelihtiid" : m))
    .lrp(/\b([Hh]e|[Ss]he|[Ii]|[Ww]e|[Tt]hey|[Yy]ou|[Ii]t|\p{Lu}\p{Ll}+) just (?=(?:came|ate|left|arrived|woke|got|saw|heard|said|called|went|finished|started|read|bought|met|told)\b)/gu, "$1 xxsmeaiddo ")
    .lrp(/\bin front of (?=(?:the|my|your|his|her|our|their|a|an) )/gi, "xxforan ")
    .lrp(/\b(give|gives|gave|send|sends|sent|show|shows|showed) this to (?=\p{L})/gu, "$1 xxsmedán xxtil ")
    .lrp(/\b(want|wants|wanted) (me|you|him|her|us|them) to (?=[a-z])/gi, (m, v, o) => `${v} that ${{ __proto__: null, me: "I", you: "you", him: "he", her: "she", us: "we", them: "they" }[o.toLowerCase()]} `)
    .lrp(/\bwhat (?:kind|sort|type) of (?!have|has|do|does|did)(?=[a-z])/gi, (m) => (m[0] === "W" ? "What " : "what "))
    .lrp(/\b(give|gives|gave|given|feed|feeds|fed) ((?:the|my|your|our|his|her|their) (?:dogs?|cats?|horses?|cows?|sheep|reindeer|birds?|puppy|puppies)) ((?:a |an |the |some |much |more |a little )?[a-z]+)(?=\s*(?:[.,;!?]|$| (?:and|in|on|today|yesterday|every|now)\b))/gi, "$1 $3 to $2");
  // left the church / Oslo = lähti jostakin (girkus), left grandmother = áhku luhtte; after Máhtte; afraid of Máhtte (B170-068)
  s = s.lrp(/\b(left|leaves) (?=(?:the |my |our |his |her |their |your )?(?:church|house|city|town|village|school|shop|store|office|hospital|building|country|meeting|party|hotel|cabin|room)(?:\s*[.!?]*\s*$| (?:yesterday|today|early|late|now|at|before|after)\b))/gi, "$1 from ")
    .lrp(/\b(left|leaves) (?=(?:the |my |our |his |her |their |your )?(?:grandmother|grandfather|mother|father|mum|dad|mom|sister|brother|uncle|aunt|wife|husband|friend|friends|teacher|doctor|neighbour|neighbor|son|daughter|parents|family)(?:\s*[.!?]*\s*$| (?:yesterday|today|early|now)\b))/gi, "$1 from ")
    .lrp(/\b(left|leaves) (?=(\p{Lu}\p{Ll}+)\s*[.!?]*\s*$)/u, (m, v, x) => (lauseNameId(x) || /^(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day$/.ltx(x) ? m : `${v} from `))
    .lrp(/(?<=[a-z] )after (\p{Lu}\p{Ll}+)(?=\s*[.!?]*\s*$)/u, (m, x) => { const g = lauseNameId(x) && lauseNameForm(x, "Sg+Gen"); return g ? `xxsmemaŋŋel xxsme${g}` : m; })
    .lrp(/\bafraid of (\p{Lu}\p{Ll}+)(?!\p{L}|'s)/u, (m, x) => { const g = lauseNameId(x) && lauseNameForm(x, "Sg+Loc"); return g ? `afraid of xxsme${g}` : m; });
  // Testauksen erä 3 (B170-062 – -064)
  s = s.lrp(/^(\s*)speak (finnish|norwegian)\b/i, (m, a, l) => `${a}xxsmeHuma xxsme${/^f/i.ltx(l) ? "suomagiela" : "dárogiela"}`)
    .lrp(/\b(find|finds|found|listen to|listens to|listened to|listening to) you(?=\s*(?:[.,!?]|$))/gi, "$1 xxsmedu")
    .lrp(/\b((?:buy|bought|buys|drink|drinks|drank|eat|eats|ate|want|wants|wanted|need|needs|needed|have|has|had|get|got|sell|sells|sold|like|likes)\b[^.,;!?]*? (?:and|or)) milk(?=\s*(?:[.,;!?]|$))/gi, "$1 the milk")
    .lrp(/\bbefore (me|you|him|her|us|them|\p{Lu}\p{Ll}+)(?=\s*[.!?]*\s*$)/u, (m, x) => { const g = ENL_GEN_PRON[x] || lauseNameId(x) && lauseNameForm(x, "Sg+Gen"); return g ? `before xxsme${g}` : m; })
    .lrp(/\b(left|leaves|has left|have left) (me|you|him|her|us|them|\p{Lu}\p{Ll}+)(?=\s*[.!?]*\s*$)/u, (m, v, x) => { const g = ENL_GEN_PRON[x] || lauseNameId(x) && lauseNameForm(x, "Sg+Gen"); return g ? `${v} xxsme${g} xxsmeluhtte` : m; })
    .lrp(/\b(woman|man|boy|girl|person|teacher|friend|child|doctor) (?=(?:i|you|he|she|we|they) (?:speak|speaks|spoke|talk|talks|talked|live|lives|lived|work|works|worked|play|plays|played) with\b)/gi, "$1 that ");
  if (/\b(?:come|comes|coming|came|leave|leaves|leaving|go|goes|going|back|return|returns|returning|start|starts|starting|meet|meeting|begins?|will)\b/i.ltx(s)) s = s.lrp(/\bin (a|one|two|three|four|five|six|seven|eight|nine|ten) (minute|hour|day|week|month|year)s?(?=\s*(?:[.,;!?]|$))/gi, (m, n, u) =>
    `xxsme${{ __proto__: null, a: "ovtta", one: "ovtta", two: "guovtti", three: "golmma", four: "njealji", five: "viđa", six: "guđa", seven: "čieža", eight: "gávcci", nine: "ovcci", ten: "logi" }[n.toLowerCase()]} xxsme${{ __proto__: null, minute: "minuhta", hour: "diimmu", day: "beaivvi", week: "vahku", month: "mánu", year: "jagi" }[u.toLowerCase()]} xxsmegeahčen`);
  { const m = /^(\s*)(are|is) not (you|they|we|he|she) ([a-z]+ing)\b/i.lex(s), f = m && enlForms("§" + m[4].toLowerCase()).find((a) => a.pos === "V");  // Aren't you coming? = Itgo don boađe?
    if (f && !/^(going)$/i.ltx(m[4])) s = s.replace(m[0], `${m[1]}${/^is$/i.ltx(m[2]) ? "Does" : "Do"} not ${m[3]} ${String(f.base).lrp(/^(?:§|nb:)/, "")}`); }
  // my own house = mitt eget hus (iežan viesus), nearest = nærmeste (lagamus): norjan koneen sana, jotta sijapääte tulee (25.12.)
  s = s.lrp(/\b((?:my|your|his|her|its|our|their) )own (?!(?:is|are|was|were|and|or|but|in|on|at|to|with|from|for|by|now|today|here|there)\b)(?=[a-z])/gi, "$1xxnegen ").lrp(/\bthe (?:nearest|closest)(?=\s*[.!?]?\s*$)/gi, "xxsmelagamus").lrp(/\bthe (?:nearest|closest)\b/gi, (m) => (/^T/.ltx(m) ? "The" : "the") + " xxnnærmeste");
  // at + kellonaika = klokka (The bus leaves at 12.30 = … diibmu 12.30, ei "alde"; yötyö 10.12.)
  s = s.lrp(/\bat (?=\d{1,2}(?:[.:]\d{2})?(?:\s*(?:am|pm|a\.m\.|p\.m\.|o'clock))?\b)/gi, "xxklokka ");
  // this afternoon / in the afternoon = i ettermiddag = maŋŋelgaskabeaivvi (Vi ses i ettermiddag = Mii oaidnalit maŋŋelgaskabeaivvi; yötyö 10.12.)
  s = s.lrp(/\btomorrow afternoon\b/gi, "tomorrow xxettermiddag").lrp(/\b(this|in the) afternoon\b/gi, "xxi xxettermiddag");
  // Lauseen alun keep = käsky (Keep calm = doala, ei substantiivi doallu); keep/hold X closed/shut = doala X gitta (yötyö 10.12.)
  s = s.lrp(/^(\s*)(keep|hold) ((?:the |your |my |this |that )?\w+) (closed|shut)\b/i, "$1$2 $3 xxgitta").lrp(/^(\s*)keep (?=(the|your|my|his|her|our|their|this|that|these|those|it|them|him|me|us)\b)/i, "$1xxvihold ");  // sanakirjassa doallat = to hold, to keep back
  // tomorrow morning = i morgen tidlig = ihttin iđđes, yesterday evening = i går kveld = ikte eahkes (yötyö 10.12.)
  s = s.lrp(/\b(tomorrow|yesterday) (morning|evening)\b/gi, (m, d, t) => `${d} ${/^m/i.ltx(t) ? (/^y/i.ltx(d) ? "xxmorges" : "xxtidlig") : "xxkveld"}`);
  // fall asleep = sovne (nohkkat); Never forget = Ale … goassige
  s = s.lrp(/\bfalls asleep\b/gi, "xxsovner").lrp(/\b(fell|fallen) asleep\b/gi, "xxsovnet").lrp(/\bfall asleep\b/gi, "xxsovne");
  s = s.lrp(/^(\s*)never (forget|give|leave|let|drink|eat|drive|go|tell|trust|stop|say)\b/i, "$1Do not $2 ever");
  // Why did you not call = Why did not you call (kielto apuverbin viereen; did muuten "mean")
  s = s.lrp(/\b(do|does|did|can|could|will|would|should|have|has|had|is|are|was|were) (I|you|he|she|it|we|they) not\b/gi, "$1 not $2");
  s = s.lrp(/\bno one\b/gi, (m) => (m[0] === "N" ? "Nobody" : "nobody"));
  // I do not know if he will come = In dieđe boahtágo son (kysyvä sivulause kuten norjan om)
  s = s.lrp(/\b(know|knows|knew|wonder|wonders|wondered|ask|asks|asked|asked (?:me|him|her|us|them|you)|unsure|sure|remember|check|checked) (?:if|whether) (?=(?:i|you|he|she|it|we|they)\b)/gi, "$1 xxom ");
  s = s.lrp(/\b(please |then |, )?contact (me|you|him|her|us|them)\b/gi, (m, a, b) => `${a || ""}take contact with ${b}`);
  s = s.lrp(/\b(take|bring) (?!contact|care|part|place)((?:\w+ ){1,4}?)with (you|me|us|him|her|them)\b(?= *[.!,?]|$)/gi, "$1 along $2").lrp(/ +([.,!?])/g, "$1");
  // She called her mother = … iežas eadnái: omistaja on lauseen subjekti (sama persoona), omistettu verbin jälkeen
  s = s.lrp(/(^ *|[.!?;,] *|\b(?:and|but|that|because|when|if) )((?:the |a |an |my |your |our )?)(he|she|they|man|father|boy|grandfather|brother|son|uncle|woman|mother|girl|grandmother|sister|daughter|aunt|children|parents|people) ([^.,;:!?]*?)\b(his|her|their) (?!(?:in|on|at|to|with|from|for|by|and|or|but|when|if|because|that|about|again|there|here|today|yesterday|tomorrow|after|before|out|up|down|home|a|an|the|not|very|so|as|into|over)\b)(?=[a-z])/gi, (m, a, b, sb, mid, ps) => {
    const S = sb.toLowerCase(), g = /^(he|man|father|boy|grandfather|brother|son|uncle)$/.ltx(S) ? "his" : /^(they|children|parents|people)$/.ltx(S) ? "their" : "her";
    return g !== ps.toLowerCase() || !mid.trim() || /\b(and|that|if|because|when|who|which|but|said|says|think|thinks|thought|is|was|are|were)\b/i.ltx(mid) ? m : `${a}${b}${sb} ${mid}xxsin `; });
  s = s.lrp(/\b(give|gives|gave|send|sends|sent|show|shows|showed|buy|buys|bought|tell|tells|told|read|reads) ((?:xxsin|my|your|our|his|her|their|the) (?:son|daughter|mother|father|brother|sister|grandmother|grandfather|friend|children|teacher|wife|husband|aunt|uncle|neighbour|boy|girl|students)) ((?:a|an|the|some|many|two|three|new|this) [^.,;:!?]+?)(?=[.,;:!?]| (?:when|because|that|if|before|after|and|but)\b| *$)/gi, "$1 $3 to $2");
  s = s.lrp(/\b(do|does|did) not have to(?= [a-z])/gi, "$1 not need to");  // don't have to = ii dárbbaš (ei "ii galgga" = ei saa)
  // my glasses = silmälasit, two glasses of water = juomalasit; loud voice = alla; The dog is thirsty = Beatnagis lea goiku
  if (!/\b(wine|beer|drink|drinks|drank|drinking|water|milk|juice|fill|filled|empty|full|wash|washed|pour|poured|clean|dish|dishes|cups?|plates?|kitchen)\b/i.ltx(s)) s = s.lrp(/\b((?:(?:my|your|his|her|their|our|new|reading|wears?|wore|wearing|need|needs|without|with|broke|lost|find|found) (?:new |old |reading |black |red |blue )?))glasses\b(?! of\b)/gi, "$1spectacles");
  s = s.lrp(/\bloud (?=voices?\b)/gi, "high ").lrp(/\b(voices? (?:is|are|was|were) (?:very |so |too )?)loud\b/gi, "$1high").lrp(/\b((?:the|my|your|his|her|our|their) (?:[a-z]+ )?[a-z]+) (is|are|was|were) thirsty\b/gi, (m, n, v) => `${n} ${/^w/i.ltx(v) ? "had" : "has"} xxtorst`);
  s = s.lrp(/\b(needs?|needed|wants?|wanted|have|has|had|likes?|liked|able|continue|continued) to work\b/gi, "$1 to xxarbeide");
  s = s.lrp(/\bto book (?=(?:a|an|the|my|our|two|three)\b)/gi, "to order ").lrp(/\b(want|wants|wanted|like|likes|need|have|has|going|went|go) to (shop|hunt)\b/gi, (m, v, x) => `${v} to ${/shop/i.ltx(x) ? "go to the shop" : "xxjakte"}`).lrp(/\b(i|we|they|you) hope so\b/gi, "$1 hope that");
  // … so (that) we do not / he would not …: kielto kuuluu sivulauseeseen (Han skyndte seg slik at han ikke …)
  s = s.lrp(/([a-z]{2,}) so (?:that )?(i|you|he|she|it|we|they) (do|does|did|would|will|should|can|could|must) (not|never) /gi, "$1 xxslik xxat $2 $3 $4 ");
  s = s.lrp(/\b(got|get|gets|getting) married\b(?! to)/gi, (m, g) => (/got/i.ltx(g) ? "married" : m));
  s = s.lrp(/\b(reindeer|people|children|men|women|fish|sheep|those|\w+s) that (?=(?:ran|run|came|come|went|go|live|lived|work|worked|are|were|have|had|can|speak|eat|ate|swim|fly|flew|walk|walked|stand|stood|grow|grew)\b)/gi, "$1 xxsom ");
  s = s.lrp(/\bdid (i|you|he|she|we|they) grow up\b/gi, "xxvokste $1 xxopp");
  // have (you) (not/ever/never/already) read/put/cut = partisiippi (Have you read the book = Leatgo don lohkan girjji)
  s = s.lrp(/\b(have|has|had|haven't|hasn't|hadn't|'ve)\b((?: (?:i|you|he|she|it|we|they|not|ever|never|already|just|also|always|often))*) (read|put|cut)\b/gi, (m, h, mid, v) => `${h}${mid} xx${{ __proto__: null, read: "lest", put: "satt", cut: "kuttet" }[v.toLowerCase()]}`);
  s = s.lrp(/\b(i|we|they|you) hope\b(?! for| to)/gi, "$1 xxhaaper");
  s = s.lrp(/\bthe (history|culture|rights|language|languages|music|clothes|traditions) of the (s[aá]mi|saami)( people)?\b/gi, "xxsamenes $1").lrp(/\ball (?:of )?(his|her|my|your|our|their) life\b/gi, "the whole life").lrp(/\b(?:his|her|my|your|our|their) whole life\b/gi, "the whole life");
  s = s.lrp(/\b(help|helps|helped|see|sees|saw|love|loves|loved|call|calls|called|know|knows|knew|miss|missed|meet|met|believe|visit|visited|hear|heard) you\b(?! (?:are|were|will|can|have|had|do|did|would|should|must|may)\b)/gi, "$1 xxdeg");
  // Have Máhtte and Biret come? = boahtán (come/run ovat myös partisiippeja)
  s = s.lrp(/\b(have|has|had|haven't|hasn't|hadn't)((?: (?!to\b|a\b|an\b|and i\b)[\p{L}']+){0,5}?) (come|run)\b(?! of\b)/giu, (m, h, mid, v) => (/ (?:to|must|will|can|should|would|could|did|do|does|when|if|and then)(?= |$)/i.ltx(mid) || / and(?! \p{Lu})/u.ltx(mid) ? m : `${h}${mid} ${/come/i.ltx(v) ? "xxkommet" : "xxløpt"}`));
  // I book flights, She books a hotel, He booked = tilata, varata (oli girji, girjjit)
  s = s.lrp(/\b(i|we|you|they|will|can|could|must|should|please|to|cannot|not) book (?!(?:is|are|was|were|has|had|about|of|in|on|and|or)\b)(?=[a-z])/gi, "$1 order ").lrp(/\b(he|she) books (?=(?:a|an|the|our|my|his|her|their|two|three|[a-z]+s)\b)/gi, "$1 orders ").lrp(/^(\s*)book (?=(?:a|an|the|our|my|your|two|three) )/i, "$1order ");
  // whose N = hvem sin N (Whose book is this? = Gean girji lea dát?; yötyö 10.12.)
  s = s.lrp(/\bwhose\b/gi, (m) => (m[0] === "W" ? "Xxhvem" : "xxhvem") + " xxsin");
  s = s.lrp(/\bname's\b/gi, "name is").lrp(/\bat home\b/gi, "xxhjemme").lrp(/\b(a little|a bit)\b/gi, "xxlitt").lrp(/\bas well\b/gi, "too").lrp(/\bwelcome to\b/gi, "xxvelkommen xxtil");
  s = s.lrp(/\b(will|shall) be back\b/gi, "$1 come back");
  s = s.lrp(/\bit (snowed|rained|was snowing|was raining)\b/gi, (m0, v) => /snow/i.ltx(v) ? "xxndet xxnsnødde" : "xxndet xxnregnet").lrp(/\ball (night|day|week|summer|winter)( long)?\b/gi, (m0, w) => "xxnhele " + ({ __proto__: null, night: "xxnnatta", day: "xxndagen", week: "xxnuka", summer: "xxnsommeren", winter: "xxnvinteren" })[w.toLowerCase()]);
  // Are you going to the shop / to school? = Manatgo don gávpái (verbi puuttui: Don gávpi?); Are you going to eat? = Boratgo don (testaus 26.12.)
  s = s.lrp(/^(\s*)(is|are|was|were) (you|he|she|it|we|they|(?:the|my|your|his|her|our|their) \p{L}+) going to (?=(?:the|a|an|my|your|his|her|our|their|this|that|these|those|school|church|work|bed|town)(?!\p{L}))/iu, (m0, b, be, su) => `${b}${/^w/i.ltx(be) ? "Did" : /^is$/i.ltx(be) ? "Does" : "Do"} ${su} go to `)
    .lrp(/^(\s*)(is|are) (you|he|she|it|we|they) going to (?=\p{Ll}[^?]*\?)/iu, (m0, b, be, su) => `${b}${/^is$/i.ltx(be) ? "Does" : "Do"} ${su} `);
  // going to + nimi tai paikka = mennä jonnekin, ei futuuri (I am going to Biret = Mun manan Birehii; B170-020)
  s = s.lrp(/\b([Aa]m|[Ii]s|[Aa]re|[Ww]as|[Ww]ere) (i|I|you|he|she|it|we|they) going to (?=\p{Lu}\p{Ll})/gu, (m0, be, su) => `${/^w/i.ltx(be) ? "did" : /^is$/i.ltx(be) ? "does" : "do"} ${su} go to `)
    .lrp(/\b(am|is|are|was|were) going to (?=\p{Lu}\p{Ll})/gu, (m0, be) => ({ __proto__: null, am: "go", are: "go", is: "goes" }[be] || "went") + " to ");
  // Who saw Biret? = kysysana on tekijä ja nimi objekti; Who did Biret see? toisin päin
  ENL_WHO = /^\s*who (?!do\b|does\b|did\b|is\b|are\b|was\b|were\b)/i.ltx(s);
  // at 9 o'clock = klokka 9 (oli "diimmu diibmu 9"; B170-021)
  s = s.lrp(/\b(?:(?:at|xxklokka) )?(\d{1,2}(?:[.:]\d{2})?) o'clock\b/gi, (m0, h, off, all) => (/\b(?:it|time|clock) (?:is|was) $/i.ltx(all.slice(0, off)) ? m0 : `xxklokka ${h}`));
  // until 10 o'clock = diibmu 10 rádjái, from 8 to 10, until Monday = vuossárgga rádjái, moved to Monday = vuossárgii, until he came = dassážii go (25.12.)
  { const N = "(\\d{1,2}(?:[.:]\\d{2})?)", E = "(?=\\s*(?:[.,;!?]|$|(?:every|on|in|and|today|tomorrow|each)\\b))", D = "(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\\b";
    const wd = { __proto__: null, M: "mandag", Tu: "tirsdag", W: "onsdag", Th: "torsdag", F: "fredag", Sa: "lørdag", Su: "søndag" }, w = (d) => wd[d.slice(0, 2)] || wd[d[0]];
    s = s.lrp(new RegExp(`\\bfrom (?:xxklokka )?${N} (?:to|until|till) (?:xxklokka )?${N}${E}`, "gi"), "xxklokka $1 xxrajes xxklokka $2 xxradjai")
      .lrp(new RegExp(`\\b(?:until|till|to) xxklokka ${N}(?!\\d)`, "gi"), "xxklokka $1 xxradjai").lrp(new RegExp(`\\b(?:until|till) ${N}${E}`, "gi"), "xxklokka $1 xxradjai")
      .lrp(new RegExp(`\\b(from ${D} )?(?:[Uu]ntil|[Tt]ill) ${D}`, "g"), (m0, f, d0, d) => (f ? m0 : `xxuwd${w(d)}`))
      .lrp(new RegExp(`\\b((?:moved|postponed|changed|delayed|move|postpone|change)(?: [a-z]+){0,3}) (?:to|until|till) ${D}`, "g"), (m0, v, d) => `${v} xxiwd${w(d)}`)
      .lrp(/\b(?:until|till) (?=(?:i|you|he|she|it|we|they) [a-z])/gi, "xxdassago ").lrp(/\b(?:until|till) (?=(?:the|my|your|his|her|our|their) [a-z]+ (?:is|are|was|were|has|have|had|comes?|came|goes|went|leaves?|left|starts?|started|ends?|ended|opens?|opened|closes?|closed|arrives?|arrived)\b)/gi, "xxdassago ")
      .lrp(/\b(?:until|till) (?=(?:the )?(?:evening|night|morning|noon|midnight|summer|winter|spring|autumn|christmas|easter)\b)/gi, "xxgitta until "); }
  s = s.lrp(/\b(is|are|was|were|been) (?:postponed|put off) (?:to |until |till )?(?=xx[iu]wd)/gi, "$1 xxutsatt ").lrp(/xxutsatt xxuwd/g, "xxutsatt xxiwd");
  // know + henkilön nimi = tuntea
  s = s.lrp(/\b(know|knows|knew|known)(?= (\p{Lu}\p{Ll}+))/gu, (m0, k, nm) => (typeof lauseNameId === "function" && lauseNameId(nm) ? { know: "recognise", knows: "recognises", knew: "recognised", known: "recognised" }[k] : m0));
  s = s.lrp(/\b(?:am|is|are) (i|you|he|she|it|we|they) going to (\w+)/gi, "will $1 $2");
  s = s.lrp(/\bcannot\b/gi, "can not").lrp(/\bgonna\b/gi, "going to").lrp(/\bwanna\b/gi, "want to");
  s = s.lrp(/\b(a lot of|lots of)\b/gi, "much").lrp(/\bthank you very much\b/gi, "thanks very much").lrp(/\bthank you\b/gi, "thanks");
  s = s.lrp(/\bwould (you|he|she|they|we) like (?:some |a |an )?(?=\S)/gi, "do $1 want ").lrp(/\bwhere (am|are|is|was|were) (i|you|he|she|it|we|they) from\b/gi, (m0, v, p) => `where ${/^(is|was)$/i.ltx(v) ? "does" : "do"} ${p} come from`);
  s = s.lrp(/\b(go|goes|going|went|gone|come|comes|coming|came|drive|drove|driving|run|ran|walk|walked|walking|fly|flew|flying|move|moves|moved|moving|travel|travels|travelled|travelling|return|returned) back\b/gi, "$1 xxntilbake");
  s = s.lrp(/\b(know|knows|knew|known)(?= (him|her|me|them|us|you)\b(?! (are|is|was|were|will|can|have|has|had|do|did|would|should|must)\b))/gi, (m0) => ({ __proto__: null, know: "recognise", knows: "recognises", knew: "recognised", known: "recognised" })[m0.toLowerCase()]);  // Do you know him = Dovdatgo don su
  s = s.lrp(/\b(said|told \S+|thought|knew|promised|hoped|believed)( that)? (i|you|he|she|it|we|they) would (?!like\b)/gi, "$1$2 $3 will ");
  // If I had money, I would have bought a car = … de mun livččen oastán biilla (mennyt konditionaali kuten norjan
  // hadde jeg kjøpt; yötesti 11.12.)
  if (/\b(if|unless)\b/i.ltx(s)) s = s.lrp(/\bwould( not)? have (?=[a-z]+\b)/gi, (m0, neg) => `had${neg || ""} `);  // She said that she would come = boahtá
  // Give me the knife = Give the knife to me = Atte niibbi munnje
  s = s.lrp(/\bthe (?=(?:red|blue|green|yellow|black|white|brown|big|large|small|little|new|old) ones?\b)/gi, (m) => (m[0] === "T" ? "Xxnden " : "xxnden ")).lrp(/\b(this|that) one\b(?!['’])(?! (?:is|was|day|time|who|that|thing|person|man|woman|more|bit|of|the|best|better|can|could|should|must|may|might|would|will|way|has|never|[a-z]+s)\b)/gi, (m, d, p, all) => (/^that/.ltx(d) && !/^ coming/i.ltx(all.slice(p + m.length)) && !/(?:\bis|\bwas|'s) $/i.ltx(all.slice(0, p)) ? "xxnden" : d)).lrp(/\b(who (?:i|you|he|she|we|they|\p{Lu}\p{Ll}+) [^,.;:!?]*?[a-z]) to(?=\s*[.!?]?\s*$)/giu, "$1 xxtil").lrp(/\b(give|show|send|bring) (me|him|her|us|them) (this|that|xxnden)(?=\s*[.!?]*\s*$)/gi, "$1 $3 to $2");  // I want the red one = Háliidan dan ruoksada; that one = dan
  s = s.lrp(/\b(who|that) (has|have|had) no (?=[a-z])/gi, (m, w, h) => `${w} ${/^has$/i.ltx(h) ? "does" : /^had$/i.ltx(h) ? "did" : "do"} not have `);  // who has no money = geas ii leat ruhta
  // Thank you for coming / helping me = Giitu go don bohtet / veahkehit mu (go + persoonamuoto on tekstien tapa, ei ahte eikä teonnimi)
  s = s.lrp(/\b(thank you|thanks)((?: very| so) much| a lot)? for (coming|telling|helping|calling|listening|waiting|visiting|inviting|teaching|bringing|sending|asking|answering|joining|being)\b/gi, (m, a, b, v) =>
    `${a}${b || ""} when you ${{ __proto__: null, coming: "came", telling: "told", teaching: "taught", bringing: "brought", sending: "sent", inviting: "invited", being: "are" }[v.toLowerCase()] || v.toLowerCase().lrp(/ing$/, "ed")}`);
  // The one who reads books knows = Dat gii lohká girjjiid, diehtá (B170-140): rakenne kuin norjan "den som leser bøker, vet"
  s = s.lrp(/^(\s*)the one (?=(?:i|you|he|she|we|they) [a-z]+ (?:is|are|was|were) )/i, "$1xxndet xxsom ").lrp(/^(\s*(?:i|you|he|she|we|they|\p{Lu}\p{Ll}+)\b(?:[^,.;]*\b(?:is|are|am|was|were)|'?\w*)(?: not)?) the one that (?!(?:i|you|he|she|we|they)\b)/iu, (m, a) => (/^\s*(?:the|that|this|it|my|our|a|an)\b/i.ltx(a) ? m : `${a} xxnden xxsom `)).lrp(/\bthe one that\b/gi, "xxndet xxsom").lrp(/\b(?:the one|anyone|(?<=^\s*)he) who\b/gi, "xxnden xxsom").lrp(/(?<!\bthat )\b(?:everyone|everybody|all) who\b/gi, "xxnalle xxsom").lrp(/\b(?:the ones|those|(?<=^\s*)they) who\b/gi, "xxnde xxsom");
  // Alkava relatiivilause päättyy päälauseen verbiin: pilkku sen eteen, jottei verbiä lueta substantiiviksi (children who play outside, laugh)
  s = s.lrp(/^(\s*(?:xxnden|xxndet|xxnde|xxnalle|(?:the |my |our |his |her |their )?(?!(?:every|any|some|no)(?:one|body)\b|i\b|you\b|we\b|all\b)[a-z-]+) (?:who|xxsom) )([^,.;:!?]+)(?=\s*[.!]?\s*$)/i, (m, a, body) => {
    const w = body.trim().split(/\s+/), f = w.map((x) => (/^(?:is|are|was|were|has|have|had|can|could|will|would|must|should|do|does|did|may|might|cannot|sins?|xxnsynder)$/i.ltx(x) ? "V" : /^(?:best|last|first|well|most|better|worst|worse|long|hard|still)$/i.ltx(x) || ENL_FW[x.toLowerCase()] !== undefined || /^xx/.ltx(x) || !/^[a-z]+$/.ltx(x) ? "" : (enlForms("§" + x).some((y) => y.pos === "V" && /^(Prs|Prt)$/.ltx(y.cell)) || enlHas(x, "V") ? "V" : "") + (enlForms("§" + x).some((y) => y.pos === "N" || y.pos === "A") ? "N" : "")));
    const ok = (k) => k > 0 && f.slice(0, k).some((x) => x.startsWith("V")) && f[k].startsWith("V") && !/^(?:to|want|wants|wanted|need|needs|needed|try|tries|tried|like|likes|liked|love|loves|help|helps|helped|let|make|makes|made|and|or|not|be|been|being|may|might|cannot|can|could|will|would|must|should|do|does|did|is|are|was|were|has|have|had|the|a|an|my|your|his|her|our|their|this|that|these|those|xxsom|who|which|what|when|where|how|if|because|never|always|often|i|you|he|she|it|we|they)$/i.ltx(w[k - 1]);
    let k = w.findIndex((x, n) => ok(n) && f[n] === "V"); if (k < 0) k = w.findLastIndex((x, n) => ok(n));
    return k > 0 && !w.slice(0, k).some((x) => /^(?:that|because|if|when)$/i.ltx(x)) ? `${a}${w.slice(0, k).join(" ")}, ${w.slice(k).join(" ")}` : m;
  });
  s = s.lrp(/\b(a|very|most|more) telling (?=[a-z])/gi, "$1 descriptive ");  // a telling example: ainoa adjektiivikäyttö
  s = s.lrp(/\b(give|gives|gave|giving|bring|brings|brought|bringing|tell|tells|told|telling|show|shows|showed|showing|send|sends|sent|sending|buy|buys|bought|teach|teaches|taught|hand|hands|handed|pass|lend|lends|lent|read|offer|offers|offered) (me|him|her|us|them)\b (?!(?:that|about|if|what|how|where|when|why|who|to|so|and|but|not)\b)((?:(?! (?:when|because|that|if|before|after|who|which|while|and|but|so)\b)[^,.;:!?])+)/gi, "$1 $3 to $2");
  s = s.lrp(/\bthe (\p{Lu}\p{Ll}+) language\b/giu, (m, a) => (enlHas(a.toLowerCase() + " language", "N") ? `${a} language` : m));  // The Dutch language = hollánddagiella (ei Dutch-language)
  s = s.lrp(/\b(?<=(?:it's|it is|it was|what) a )(pity|shame) (?=(?:i|you|he|she|it|we|they)\b)/gi, "$1 that ");  // It's a pity you cannot come = ahte
  s = s.lrp(/\b(tell|tells|told|telling) (me|him|her|us|them) (that|about)\b/gi, "$1 to $2 $3").lrp(/\b(listen|listens|listened|listening) to\b/gi, "$1");  // told him that = muitalii sutnje ahte; listen to me = guldal mu
  s = s.lrp(/\b(the (?:\w+(?:est|[^h]er)|best|worst)) one(?= (?!of\b)|\s*[.,!?]|\s*$)/gi, "$1");  // to the oldest one = boarrásamosii
  s = s.lrp(/^(\s*)be (\w+)(?=\s*[.!]?\s*$)/i, "$1xxnvær $2");  // Be careful = Leage várrogas
  s = s.lrp(/\b(get|gets|got|getting) (dark|cold|warm|late|light|better|worse|tired|hungry|old|older|bigger|colder|warmer|darker)\b/gi, (m0, v, a) => ({ __proto__: null, get: "become", gets: "becomes", got: "became", getting: "becoming" })[v.toLowerCase()] + " " + a);  // It's getting dark = Šaddá seavdnjat
  s = s.lrp(/\b(come|comes|came|coming|go|goes|went|going) in(?=\s*[.!?]?\s*$)/gi, "$1 xxninn");  // May I come in = boahtit sisa
  s = s.lrp(/\bsome (water|coffee|tea|milk|bread|food|meat|fish|money|time|snow|wood|sugar|salt|butter|soup|juice|help|rest|sleep|air)\b/gi, "xxlitt $1");  // some water = veaháš čázi
  s = s.lrp(/\b(leave|leaves|left|leaving) ((?:a|an|the|my|your|his|her|our|their) \w+|it|them|something) (?=(?:in|on|at|behind|with)\b)/gi, (m0, v, o) => ({ __proto__: null, leave: "abandon", leaves: "abandons", left: "abandoned", leaving: "abandoning" })[v.toLowerCase()] + " " + o + " ");  // I left a bag in the car = guđđen
  s = s.lrp(/\b(have|has) got to\b/gi, "must").lrp(/\b(get|gets|got) (home|here|there)\b/gi, (m0, v, w) => ({ __proto__: null, get: "come", gets: "comes", got: "came" })[v.toLowerCase()] + " " + w);
  s = s.lrp(/(\d),(\d{3})\b/g, "$1 $2").lrp(/\b((?:\d[\d ]*|a|an|one|two|three|four|five|six|seven|eight|nine|ten|many|a few|several) (?:years?|days?|weeks?|months?|hours?|minutes?)) ago\b/gi, "xxnfor $1 xxnsiden");  // ten years ago = logi jagi áigi
  // Suunnat: turn left = jorgal gurutbeallái, on the right = olgešbealde
  s = s.lrp(/\b(turn|turns|turned|go|goes|went|drive|drives|drove|walk|walks|walked) (left|right)\b/gi, (m0, v, d) => `${v} xxsme${/left/i.ltx(d) ? "gurut" : "olgeš"}beallái`).lrp(/\b(?:on|to) the (left|right)(?: side)?\b/gi, (m0, d) => `xxsme${/left/i.ltx(d) ? "gurut" : "olgeš"}bealde`);
  s = s.lrp(/\bnext to\b/gi, "xxnved xxnsiden xxnav").lrp(/\binstead of\b/gi, "xxni xxnstedet xxnfor")
    // in our house: ei "i vår" = tänä keväänä; hiukset vuokta, eläimen karva guolga; come to me = mu lusa; I think my dog is = I think that … (B170-084, -086)
    .lrp(/\bin our(?= [a-z])/gi, "xxni xxnvårt").lrp(/\blong hair\b/gi, "xxnlangt hair").lrp(/\b(have|has|had|with) long (?=[a-z]+s\b)/gi, "$1 xxnlange ")
    .lrp(/\bhair\b/gi, (m, o, all) => (/\b(dogs?|cats?|animals?|reindeer|horses?|cows?|sheep|fox(?:es)?|bears?|fur)\b/i.ltx(all) ? m : "xxnhår"))
    .lrp(/\b(come|comes|came|coming) to (me|you|him|her|us|them)(?=\s*(?:[.,!?]|$| (?:tomorrow|today|now|soon|again|on|at|and)\b))/gi, (m, v, p) => `${v} xxsme${{ __proto__: null, me: "mu", you: "du", him: "su", her: "su", us: "min", them: "sin" }[p.toLowerCase()]} xxsmelusa`)
    .lrp(/\b(I|you|we|they|he|she) (think|know|believe|hope|say|said|knew|thought|thinks|knows|says|hopes) (?=(?:my|your|his|her|our|their|the) (?:[a-z]+ )?[a-z]+ (?:is|was|are|were|has|had|will|can|comes|came|lives|likes)\b)/gi, "$1 $2 that ");
  // in five minutes (tuleva) = viđa minuhta geahčen
  if (/\b(will|'ll|going to|shall)\b/i.ltx(s) || /^\s*(?:i'll|we'll)/i.ltx(s)) s = s.lrp(/\bin (\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty) (minutes?|hours?|days?|weeks?|months?|years?)\b/gi, (m0, n, u) => `xxnom ${n} xxn${({ __proto__: null, minute: "minutt", minutes: "minutter", hour: "time", hours: "timer", day: "dag", days: "dager", week: "uke", weeks: "uker", month: "måned", months: "måneder", year: "år", years: "år" })[u.toLowerCase()]}`);
  // Viikonpäivät: on Saturday = lávvardaga, on Saturdays = lávvardagaid (generaattorin muodot)
  // Virkkeen alun On (On Saturdays the library is closed; yötyö 10.12.)
  // Since you are here, we can eat: preesensin kanssa since = because (danin go), ei dan rájes go
  s = s.lrp(/(^\s*|, | )since (?=(?:(?:i|you|we|they|he|she|it|there)(?:'m|'re|'s|’m|’re|’s)|(?:i|you|we|they|he|she|it|there|this|that|(?:the|my|your|our|his|her|their) \p{L}+|\p{Lu}\p{L}+) (?:am|is|are|can|cannot|can't|must|will|want|wants|need|needs|know|knows|live|lives|do not|does not|don't|doesn't|have (?:to|a|an|no)|has (?:to|a|an|no)))(?!\p{L}))/giu, (m, a) => a + (/S/.ltx(m) ? "Because " : "because "));
  if (typeof sinceSme === "function") s = sinceSme(s, true);
  s = s.lrp(/\b(?:[Oo]n )?(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)(s)?\b/g, (m0, d, pl) => {
    const lem = { __proto__: null, Monday: "vuossárga", Tuesday: "maŋŋebárga", Wednesday: "gaskavahkku", Thursday: "duorastat", Friday: "bearjadat", Saturday: "lávvordat", Sunday: "sotnabeaivi" }[d];
    let id = null; try { id = all("SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = 'N' LIMIT 1", [lem])[0]?.id; } catch (e) { /* ei taulua */ }
    // Generaattori antaa a-asun (lávvardaga); kaikki suunnat käyttävät o-asua kuten suomesta ja norjasta (käyttäjä 11.12.:
    // molemmat oikein, valitaan o)
    const f = id && nblForm(id, pl ? "Pl+Acc" : "Sg+Acc")?.lrp(/^lávvardag/, "lávvordag");
    return f && /^on /i.ltx(m0) ? "xxsme" + f : m0;
  });
  // On Monday morning = Vuossárgga iđđes (oli "Vuossárgga iđit"; testaus 26.12.)
  s = s.lrp(/(?<![\p{L}\p{N}])(xxsme(?:vuossárgga|maŋŋebárgga|gaskavahku|duorastaga|bearjadaga|lávvordaga|sotnabeaivvi)) (morning|evening|afternoon|night)(?!\p{L})/giu, (m, d, p) => `${d} xxsme${{ __proto__: null, morning: "iđđes", evening: "eahkes", afternoon: "maŋŋelgaskabeaivvi", night: "ihkku" }[p.toLowerCase()]}`);
  // Next Friday I will go = Boahtte bearjadaga mun manan (oli perusmuoto bearjadat; testaus 26.12.). Next Friday is a holiday = tekijä, ei muutosta
  s = s.lrp(/(\p{L}+ )?\b(next|last|this|every) (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b(?! (?:is|was|will be|isn't|wasn't)\b|')/giu, (m0, pre, q, d, at, all0) => {
    if (/^(until|till|before|after|since|from|by|for|to|about|of|and|or|the) $/i.ltx(pre || "")) return m0;
    // The meeting is next Tuesday = Čoahkkin lea boahtte maŋŋebárgga; It was last Friday jää perusmuotoon
    if (/^(is|was) $/i.ltx(pre || "") && !/^\s*(the|my|your|his|her|our|their) (?!day|date)\p{L}+ $/iu.ltx(all0.slice(0, at))) return m0;
    const f = { __proto__: null, monday: "vuossárgga", tuesday: "maŋŋebárgga", wednesday: "gaskavahku", thursday: "duorastaga", friday: "bearjadaga", saturday: "lávvordaga", sunday: "sotnabeaivvi" }[d.toLowerCase()];
    const x = { __proto__: null, next: "boahtte", last: "mannan", this: "dán", every: "juohke" }[q.toLowerCase()], on = /^on $/i.ltx(pre || "");
    return `${on ? "" : pre || ""}xxsme${x} xxsme${f}`;
  });
  s = s.lrp(/\b(go|goes|went|going|gone) (fishing|hunting|skiing|swimming|berry picking)\b/gi, (m0, v, g) => `${v} to ${({ __proto__: null, fishing: "fish", hunting: "hunt", skiing: "ski", swimming: "swim", "berry picking": "pick berries" })[g.toLowerCase()]}`);
  // on the second floor = nuppi etášas (floor = láhtti 'lattia'), out of order = eahpeortnegis, elevator = heis (heaisa); yötyö 10.12.
  { const ORD = { __proto__: null, first: 1, "1st": 1, second: 2, "2nd": 2, third: 3, "3rd": 3, fourth: 4, "4th": 4, fifth: 5, "5th": 5 };
    s = s.lrp(/\b(on|to|up to|down to) the (first|1st|second|2nd|third|3rd|fourth|4th|fifth|5th) floor\b/gi, (m0, p, o) => `xxsme${["", "vuosttaš", "nuppi", "goalmmát", "njealját", "viđát"][ORD[o.toLowerCase()]]} xxsmeetáš${/to/i.ltx(p) ? "ii" : "as"}`)
      .lrp(/\bout of order\b/gi, "xxsmeeahpeortnegis").lrp(/\b(elevators?|lifts?)\b(?= (?:is|are|was|were)\b)/gi, (m0) => (/^[EL]/.ltx(m0) ? "Xxnheisen" : "xxnheisen")); }
  // be open = rabas (aukiolo; sanakirja rabas = open; ennen almmus 'julkinen'; yötyö 10.12.)
  // Is the shop open? = Leago gávpi rabas? (oli rahpat 'avata')
  s = s.lrp(/^(\s*(?:why |when |where )?(?:is|are|was|were)(?:n['’]t)?(?: not)? (?:(?:the|my|your|his|her|our|their|this|that) (?:[a-z]+ )?[a-z]+|it|they|you)(?: not| still| already| now)*) open(?=\s*[?.]|\s*$| (?:today|tomorrow|now|yet|on|at|in|until|after|every|all)\b)/i, "$1 xxsmerabas");
  s = s.lrp(/\b(is|are|was|were|be|been|'s|'re|stays?|stayed|remains?|remained) open\b(?! (?:to|for) (?:the )?public)/gi, "$1 xxsmerabas");
  s = s.lrp(/\b(?:the )?s[aá]a?mi national day\b/gi, "xxsmesámi xxsmeálbmotbeaivi");
  s = s.lrp(/\b(think|hope|believe|guess) so\b/gi, "$1 xxsmenu").lrp(/\b(many|several|two|three|four|five|six|seven|eight|nine|ten|\d+) (reindeer|sheep|deer)\b/gi, "$1 $2s");
  // Päiväys kuten norjassa (12. mai = miessemánu 12. beaivvi): on 12 May, May 12, the 12th of May (B170-019, 25.12.)
  s = s.lrp(/(?<![\p{L}\d.,:])(?:[Oo]n )?(?:[Tt]he )?(3[01]|[12]\d|0?[1-9])(?:st|nd|rd|th)?(?: of)? (January|February|March|April|May|June|July|August|September|October|November|December)(?!\p{L})/gu, "$1. $2")
    .lrp(/(?<![\p{L}\d.,:])(?<!\b[Ii]n )(?<!\d\. )(?:[Oo]n )?(January|February|March|April|May|June|July|August|September|October|November|December) (?:the )?(3[01]|[12]\d|0?[1-9])(?:st|nd|rd|th)?(?![\p{L}\d]|[.:,]\d)(?:,(?= \d{4}(?!\d)))?/gu, "$2. $1");
  // Kuukaudet isolla (in May = miessemánus; may = modaaliverbi)
  s = s.lrp(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/g, (m0, mo, off, all) => m0 === "May" && /^\s*$/.ltx(all.slice(0, off)) && /^ (?:I|you|he|she|we|they|it)\b/.ltx(all.slice(off + 3)) ? m0 : "xxn" + ({ __proto__: null, January: "januar", February: "februar", March: "mars", April: "april", May: "mai", June: "juni", July: "juli", August: "august", September: "september", October: "oktober", November: "november", December: "desember" })[m0]);
  // Tiheysadverbi verbin jälkeen (I never eat meat = Jeg spiser aldri kjøtt)
  s = s.lrp(/\b(i|you|he|she|it|we|they) (never|always|often|sometimes|usually|seldom|rarely|still|already|also) (?!(?:am|is|are|was|were|have|has|had|will|would|can|could|should|must|do|does|did|not|xx\S*)\b)([a-z]+)\b(?! (?:up|down|out|off|away|back|on)\b)/gi, "$1 $3 $2");
  s = s.lrp(/\b(any ?more|any longer)\b/gi, "xxnlenger").lrp(/\b(?:for )?a long time\b/gi, "xxnlenge").lrp(/\b(around|about|approximately) (?=\d)/gi, "xxnomtrent ");
  s = s.lrp(/\b(?:the )?s[aá]a?mi(?= (live|lived|are|were|have|had|say|said|speak|spoke|people)\b)/gi, "xxnsamene").lrp(/\bsámi people\b/gi, "xxnsamene");  // The Sami live = Sápmelaččat orrot
  s = s.lrp(/\bas (\w+) as\b/gi, "$1 as");  // as strong as a bear = gievra dego guovža
  s = s.lrp(/\b(reindeer|sheep|deer)(?= (are|were|have|eat|ate|run|ran|live)\b)/gi, "$1s");  // The reindeer are = Bohccot leat
  s = s.lrp(/\b(have|has|had)( not| never)? had\b/gi, "$1$2 xxnhatt");  // has had a dog = lea leamaš beana
  s = s.lrp(/\b(have|has) to\b/gi, "must").lrp(/\bhad to\b/gi, "xxmaatte");
  // Saamelaistermit norjaksi (Sámi Parliament = sametinget = Sámediggi)
  for (const [en, nb] of Object.entries(ENL_NB_TERMS).sort((a, b) => b[0].length - a[0].length)) s = s.lrp(new RegExp(`(^|[\\s(])(?:the )?${en.lrp(/ /g, "\\s+")}(?=[\\s,.;:!?)]|$)`, "giu"), (m0, pre) => `${pre}xxn${nb}`);
  // in Sámi = på samisk (sámegillii); I'm sorry lauseen sisällä
  s = s.lrp(/\bin (sámi|sami|saami|english|norwegian|finnish|swedish|north sámi|north sami|(?:inari|lule|south|skolt) (?:sámi|sami|saami))\b/gi, "xxnpå $1").lrp(/\b(i am|i'm) sorry\b/gi, "xxnunnskyld");
  // please pois, too + adjektiivi = altfor, fast = fort, o'clock, look for = search, have been V-ing = have V-ed
  // Lopun ", please" = ", giitu" kuten suomen kiitos ja norjan takk (Two coffees, please = Guokte gáfe, giitu; yötyö 10.12.)
  s = s.lrp(/,\s*please\s*([.!]*)\s*$/i, ", thanks$1");
  s = s.lrp(/,?\s*\bplease\b,?/gi, " ").lrp(/\btoo (\w+)/gi, (m0, a) => (enlHas(a.toLowerCase(), "A") ? `xxnaltfor ${a}` : m0))
    // way = road (geaidnu) reitin merkityksessä: long way, the way home/to, know/find/show the way, on the way (ennen vuohki 'tapa'; yötyö 10.12.)
    .lrp(/\b(long|short) way\b/gi, "$1 road").lrp(/\bthe way (?=(home|to|back|there|here|out|in)\b)/gi, "the road ")
    .lrp(/\b(know|knows|knew|find|finds|found|show|shows|showed|lose|loses|lost|ask|asked) the way\b/gi, "$1 the road").lrp(/\bon the way\b/gi, "on the road")
    // pretty/quite + adjektiivi = ganske = oalle (pretty good = oalle buorre, ei "čáppat buorre"; yötyö 10.12.)
    .lrp(/\b(pretty|quite|fairly|rather) (\w+)/gi, (m0, q, a) => (enlHas(a.toLowerCase(), "A") && !/^(a|an|the|some|many|much|well)$/i.ltx(a) ? `xxnganske ${a}` : m0)).lrp(/\bit is (\w+) o'clock\b/gi, "xxnklokka xxner $1").lrp(/\b(\w+) o'clock\b/gi, "xxnklokka $1");
  s = s.lrp(/\blook(s|ed|ing)? for\b/gi, (m0, e) => "search" + (e === "s" ? "es" : e || "")).lrp(/\b(have|has|had) been (\w+)ing\b/gi, (m0, h, st) => { const f = enlForms("§" + st.toLowerCase() + "ing").filter((a) => a.pos === "V"); return f.length ? `${h} ${enlVerbForm(f[0].base, true)}` : m0; });
  s = s.lrp(/\bfor (an|a|one) (hour|day|week|month|year|minute)\b/gi, "xxnen $2");
  // Kielteinen käsky: Don't go! = ikke gå
  // (Do you not understand? = Itgo ádde: do not you … on kysymys, ei käsky)
  s = s.lrp(/^(\s*)do not (?!(?:you|they|we|i)\b[^?]*\?)(\w+)/i, "$1not $2");
  // I have neither a car nor a bike = har verken bil eller sykkel = Mus ii leat biila iige sihkkel
  s = s.lrp(/(\w+ )neither ([^,.;:!?]+?) nor (?=\w)/gi, "$1xxnverken $2 xxneller ");
  // Do not eat or drink here = Ale bora dahje juga: kielteisen käskyn toinen verbi (ei coffee or milk)
  s = s.lrp(/^(\s*(?:please,? )?not (\w+) or )(\w+)\b/i, (m0, a, v, w) => (enlHas(w.toLowerCase(), "V") ? `${a}xxvm${w}` : m0));
  // Sama sivulauseen jäljessä: If you are tired, do not drive = Jus …, ale vuoje (tekijä puuttuu, joten käsky, ei "ii vuoje")
  s = s.lrp(/^(\s*(?:if|when|before|after|while|because|since|until|unless)\b[^,]*,\s*(?:please,? )?)do not (?=\w+)/i, "$1not ");
  // Käsky lauseen keskellä: It is raining, do not go out; Children, do not run; Come here, but do not run; If …, call me; Take the book and read
  if (!/\?\s*$/.ltx(s)) {
    s = s.lrp(/^(\s*(?:please,? )?)be (quiet|silent)\b/i, "$1xxsmeLeage xxsmejaska").lrp(/^(\s*(?:please,? )?)be careful\b/i, "$1xxsmeLeage xxsmevárrogas");
    s = s.lrp(/^((?:(?!\b(?:who|which|that|xxsom)\b)[^,])*,\s*(?:please,? )?)do not (?=\w+)/i, "$1not ");
    s = s.lrp(new RegExp(`^(\\s*(?:if|when|before|after|while|because|since|until|unless)\\b[^,]*,\\s*(?:please,? |then )?)(${ENL_CMD})\\b(?! (?:is|are|was|were|will|can|has|had|have|must|should|would|could|may)\\b)`, "i"), "$1xxvm$2");
    if (new RegExp(`^\\s*(?:please,? )?(?:not )?(?:xxsmeLeage|${ENL_CMD})\\b(?! (?:is|are|was|were|will|can|has|had|have|must|should|would|could|may)\\b)`, "i").ltx(s)) {
      s = s.lrp(/(,? (?:and|but|so) )(?:please )?do not (?=\w+)/gi, "$1not ")
        .lrp(new RegExp(`( and )(${ENL_CMD})\\b(?! (?:is|are|was|were|will|can|has|had|have|must|should|would|could|may)\\b)`, "gi"), "$1xxvm$2");
    }
  }
  // how + adjektiivi = hvor (How old = Man boaris)
  const HOW = { __proto__: null, old: "xxngammel", much: "xxnmye", many: "xxnmange", long: "xxnlenge", far: "xxnlangt", big: "xxnstor", often: "xxnofte", tall: "xxnhøy", large: "xxnstor", small: "xxnliten", deep: "xxndyp", high: "xxnhøy", cold: "xxnkaldt", warm: "xxnvarmt" };
  s = s.lrp(/\bhow much (does|do|did|is) (it|this|that) cost\b/gi, "xxhvor xxnmye xxnkoster xxdet");
  s = s.lrp(/\bhow (old|much|many|long|far|big|often|tall|large|small|deep|high|cold|warm)\b/gi, (m0, a) => `xxhvor ${HOW[a.toLowerCase()]}`);
  // been to = been in; ajattelu/sanominen ilman that-sanaa
  s = s.lrp(/\bbeen to\b/gi, "been in").lrp(/\b(think|thinks|thought|believe|believes|believed|know|knows|knew|hope|hopes|hoped|say|says|said|guess|feel|felt) (i|you|he|she|it|we|they) /gi, "$1 that $2 ");
  // was/were + partisiippi = tapahtumapassiivi (was sent = ble sendt = sáddejuvvui)
  s = s.lrp(/\b(was|were) (\w+(?:ed|en|t))\b/gi, (m0, be, v) => { const f = enlForms("§" + v.toLowerCase()); return f.some((a) => a.pos === "V" && a.cell === "PrfPrc") && !f.some((a) => a.pos === "A") ? `xxble ${v}` : m0; });
  // for + luku + aika = kesto (for ten years = logi jagi)
  s = s.lrp(/\bfor ((?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|many|several|a few) (?:years?|days?|weeks?|months?|hours?|minutes?))\b/gi, "$1");
  // on time = áiggil (ei áiggis)
  s = s.lrp(/\b(?:just )?(?:on|in) time(?= *(?:[.,!?]|$|for\b))/gi, "xxsmeáiggil");
  // of course = dieđusge (oli Kurssas mun boađán); the house in which I live = the house where I live (oli maid)
  s = s.lrp(/^([^.!?]*?\b(?:do|does|did|is|are|was|were|will|would|can|could|have|has|had)(?: not|n['’]t)) of course\b/i, "of course $1")
    .lrp(/\bof course\b(?! (?:work|materials?|contents?|fees?|literature|books?|certificates?)\b)/gi, (m0) => (/^O/.ltx(m0) ? "Xxsmedieđusge" : "xxsmedieđusge"))
    .lrp(/(?<=\b(?:year|month|week|day|time|period|century|summer|winter|spring|autumn)s? )in which(?= )/gi, "when")
    .lrp(/(?<=[a-z] )in which(?= (?:i|you|he|she|it|we|they|the|my|your|his|her|our|their|there|people)\b)/gi, "where").lrp(/(?<=[a-z] )in which (were|was|are|is)\b/gi, "where there $1");
  // can I have = kan jeg få; would like = want; let's go
  // go out = mennä ulos (mannat olggos), ei tulen sammuminen (čáskat); vain ihmissubjektilla (testi 11.12.: we would not have
  // gone out = de mis ii livčče čáskat). had/have not come: partisiippi kuten norjan kommet (ennen omistuslause "Mis ii lean boahtit")
  // fire = dolla, ei norjan fire (neljä; testi 11.12.: The fire went out = Njealjis čáskkai)
  s = s.lrp(/\b([Ff])ires?\b(?! (?:alarm|brigade|fighter|station|truck|engine)s?\b)/g, (m0, f) => (/s$/i.ltx(m0) ? (f === "F" ? "Dollas" : "dollas") : f === "F" ? "Xxnild" : "xxnild"))
    .lrp(/\b(he|she|who|xxsom|everyone|everybody|somebody|someone|nobody|it) (never |always |often )?sins\b/gi, "$1 $2xxnsynder").lrp(/\b(i|you|we|they|who|xxsom) (never |always |often |(?:do |did |does |can |must |will )?not )?sin\b/gi, (m, a, b) => `${a} ${b || ""}${/not $/i.ltx(b || "") ? "xxnsynde" : "xxnsynder"}`)
    .lrp(/\b([Ss])ins\b/g, (m0, f) => (f === "S" ? "Suddus" : "suddus"));  // ei norjan sin (iežas)
  s = s.lrp(/\b(i|you|he|she|we|they)\b((?: \S+){0,3}? (?:go|goes|went|gone|going)) out\b/gi, "$1$2 xxnut")
    .lrp(/\b(had|has|have)( not|n't)? come\b/gi, (m0, h, n) => `${h}${n || ""} xxnkommet`);
  s = s.lrp(/\b(can|could|may) (i|we) have\b/gi, "$1 $2 xxnfå").lrp(/\bwould like\b/gi, "want").lrp(/^\s*let's go\b/i, "xxnla xxnoss xxngå");
  // there is no X = det er ikke X; is there = er det; will be + partisiippi = blir
  // There are no reindeer here = Dáppe eai leat bohccot: paikka ensin kuten myöntölauseessa ja norjassa
  s = s.lrp(/\b(there (?:are|were) no )(reindeer|sheep|deer|fish)\b/gi, (m0, a, n) => `${a}${n === "fish" ? n : n + "s"}`)
    .lrp(/^(\s*)there (is|are|was|were) (?:no|not any) ([^,.;:!?]+?) (here|(?:in|on|at|under|behind|near) [^,.;:!?]+?)(\s*[.!]?\s*)$/i, (m0, sp, v, x, loc, end) => (/\b(that|who|which|when|if|more|one|to|for)\b/i.ltx(x) ? m0 : `${sp}${loc} ${v} not ${x}${end}`));
  s = s.lrp(/\bthere (is|are|was|were) no\b/gi, (m0, v) => `xxdet ${v} not`).lrp(/^(\s*)(is|are|was|were) there\b/i, "$1$2 xxdet");
  s = s.lrp(/\bwill be (\w+(?:ed|en|t))\b/gi, (m0, v) => (enlForms("§" + v.toLowerCase()).some((a) => a.pos === "V" && a.cell === "PrfPrc") ? `xxnblir ${v}` : m0));
  // My brother is called Aslak / Our dog's name is Runne = the name of …; What is your dog called? (25.12.)
  s = s.lrp(/^(\s*)what (?:is|'s) ((?:my|your|his|her|our|their|the) \w+) called\b/i, "$1what is the name of $2")
    .lrp(/^(\s*)what (?:is|'s) ((?:my|your|his|her|our|their|the) \w+)'s name\b/i, "$1what is the name of $2")
    .lrp(/^(\s*)((?:my|your|his|her|our|their|the) \w+) is called (?=\p{Lu})/iu, "$1the name of $2 is ")
    .lrp(/^(\s*)((?:my|your|his|her|our|their|the) \w+)'s name is (?=\p{Lu})/iu, "$1the name of $2 is ");
  // was born = ble født
  s = s.lrp(/\b(was|were) (you|he|she|i|it|we|they) born\b/gi, "$2 xxble xxfodt");  // When were you born = Goas don riegádit
  s = s.lrp(/\b(am|is|are|was|were) born\b/gi, "xxble xxfodt");
  // Kysymykset do-apuverbillä: Do you speak? = speak you?; Where do you live? = where live you?
  s = s.lrp(/^(\s*)(what|where|when|why|how|who|which|xxhvor \w+)((?: \w+)?) (do|does|did) (not )?((?:(?:the|a|an|my|your|his|her|our|their|this|that) )?[\p{L}\w]+) ([\p{L}\w]+)/iu, (m0, sp, q, q2, d, neg, subj, v) => `${sp}${q}${q2} ${enlVerbForm(v, /did/i.ltx(d))} ${subj}${neg ? " not" : ""}`);
  s = s.lrp(/^(\s*)([Dd]o|[Dd]oes|[Dd]id) (not )?(\p{Lu}\p{Ll}+ and \p{Lu}\p{Ll}+) (\w+)/u, (m0, sp, d, neg, subj, v) => `${sp}${enlVerbForm(v, /did/i.ltx(d))} ${subj}${neg ? " not" : ""}`);  // Did Máhtte and Biret come?
  s = s.lrp(/^(\s*)(do|does|did) (not )?((?:(?:the|a|an|my|your|his|her|our|their|this|that) )?[\p{L}\w]+) ([\p{L}\w]+)/iu, (m0, sp, d, neg, subj, v) => `${sp}${enlVerbForm(v, /did/i.ltx(d))} ${subj}${neg ? " not" : ""}`);
  // Kielto do-apuverbillä: I do not know = I know not (norjan järjestys: vet ikke)
  s = s.lrp(/\b(do|does|did) not ([\p{L}\w]+)/giu, (m0, d, v) => `${enlVerbForm(v, /did/i.ltx(d))} not`);
  // Kysymys: What are we going to eat? = what eat we; are asleep = sleep (25.12.)
  s = s.lrp(/^(\s*(?:what|where|when|why|how|who)\s+)(am|is|are) (i|you|he|she|it|we|they) going to (?!(?:the|a|an|my|your|his|her|our|their|this|that|school|church|work|bed|town)\b)(\w+)/i, (m, q, be, su, v) => `${q}${/^(he|she|it)$/i.ltx(su) ? enlVerbForm(v, false) : v} ${su}`);
  s = s.lrp(/\b(am|is|are|was|were) ((?:not |already |still |now )*)asleep\b/gi, (m, be, x) => `${x}${/was|were/i.ltx(be) ? "slept" : /is/i.ltx(be) ? "sleeps" : "sleep"}`);
  // Käänteinen progressiivi kysymyksessä: When are you going back? = when go you back?
  s = s.lrp(/^(\s*(?:what|where|when|why|how|who|which)?\s*)(am|is|are|was|were) (\w+) (\w+)ing\b(?! bags?\b)/i, (m0, q, be, subj, st) => { const forms = enlForms("§" + st.toLowerCase() + "ing").filter((a) => a.pos === "V"); return forms.length ? `${q}${enlVerbForm(forms[0].base, /was|were/i.ltx(be))} ${subj}` : m0; });
  // Progressiivi ja going to: am reading = read, was reading = read (preteriti)
  s = s.lrp(/\b(am|is|are) going to (?=(?:the|a|an|my|your|his|her|our|their|this|that|these|those|school|church|work|bed|town)\b)/gi, (m, be) => (/is/i.ltx(be) ? "goes to " : "go to ")).lrp(/\b(am|is|are) going to (\w+)/gi, "$2").lrp(/\b(was|were) going to (\w+)/gi, "xxskulle $2");
  s = s.lrp(/\bat (?=(?:a|the|my|your|his|her|our|their) table\b)/gi, "xxnved ").lrp(/\bin order to\b/gi, "to").lrp(/^excuse me\b/i, "Sorry").lrp(/\b(?:on|to) the board\b/gi, "on the blackboard").lrp(/\b(sun) (sets|set|is setting)\b/gi, (m0, a, v) => `${a} ${v === "set" ? "descended" : "descends"}`).lrp(/\bin (?:the )?winter\b/gi, "xxsmedálvet").lrp(/\bin (?:the )?summer\b/gi, "xxsmegeassit").lrp(/\bin (?:the )?(?:autumn|fall)\b/gi, "xxsmečakčat").lrp(/\bin (?:the )?spring\b/gi, "xxsmegiđđat");
  s = s.lrp(/\b(play\w*) cards\b/gi, "$1 xxsmekoarttaid");  // spellet koarttaid (ei kárra = karsta; 25.12.)
  s = s.lrp(/\blies (?=(?:on|in|under|at|by|next|near|behind|here|there|between)\b)/gi, "is ").lrp(/\blying (?=(?:on|in|under|at|by|next|near|behind|here|there|between)\b)/gi, "").lrp(/\b(point|points|pointed|pointing) at\b/gi, "$1 to");
  s = s.lrp(/\b(more slowly|(?<!\b(?:is|are|am|was|were) )slower)(?=(?:,? please)?[.,!?\s]*$)/gi, "xxnsaktere").lrp(/(?<!\b(?:is|are|am|was|were) )\b(faster|quicker|more quickly)(?=[.!?]*\s*$)/gi, "xxnfortere").lrp(/\bmore slowly\b/gi, "slower").lrp(/\b(quicker|more quickly)\b/gi, "faster").lrp(/\b(cup|glass|bottle|bag|piece|kilo|litre) of (?=(?:coffee|tea|water|milk|juice|beer|wine|bread|cake|meat|cheese|sugar)\b)/gi, "$1 ");
  s = s.lrp(/\b(am|is|are|was|were) (already|still|now|just|always|also) (\w+)ing\b/gi, (m0, be, adv, st) => (enlForms("§" + st.toLowerCase() + "ing").some((a) => a.pos === "V") ? `${be} ${st}ing ${adv}` : m0));
  s = s.lrp(/\b(am|is|are|was|were) (not )?(\w+)ing\b/gi, (m0, be, neg, st) => {
    const ing = st.toLowerCase() + "ing";
    const forms = enlForms("§" + ing).filter((a) => a.pos === "V");
    if (!forms.length) return m0;
    return `${enlVerbForm(forms[0].base, /was|were/i.ltx(be))}${neg ? " not" : ""}`;
  });
  // will + verbi = preesens (tulevaisuus): will not go = go not
  s = s.lrp(/\bwill (not )?([\p{L}\w]+)/giu, (m0, neg, v) => (ENL_FW[v.toLowerCase()] === "være" ? `is${neg ? " not" : ""}` : `${v}${neg ? " not" : ""}`));
  // to + verbi = å, muuten til
  s = s.lrp(/\bto (?=xxsme\p{L}*[iau]t(?!\p{L}))/giu, "xxinf ").lrp(/\bto (\w+)/gi, (m0, w) => ((/^xxvb/i.ltx(w) || ENL_PREF_POS.V[w.toLowerCase()] || enlHas(w.toLowerCase(), "V")) && !/^(school|work|bed|church|town|sea|the|a|an|my|your|his|her|our|their|me|him|us|them|you)$/i.ltx(w) ? `xxinf ${w}` : `xxtil ${w}`));
  // there is/are = det er
  // There are many lakes in Finnmark = In Finnmark are many lakes = Finnmárkkus leat ollu jávrrit
  s = s.lrp(/^(\s*)there (is|are|was|were) ((?:(?!\b(?:in|on|at|under|behind|near)\b)[^,.;:!?])+?) ((?:in|on|at|under|behind|near) [^,.;:!?]+?)(\s*[.!]?\s*)$/i, (m0, sp, v, x, loc, end) => /\b(not|no|that|who|which|when|if)\b/i.ltx(x) ? m0 : `${sp}${loc} ${v} ${x}${end}`);
  s = s.lrp(/^(\s*)there (is|are|was|were) ((?:a|an|some|many|two|three|\w+)(?: [^,.;:!?]+?)?) here(\s*[.!]?\s*)$/i, (m0, sp, v, x, end) => /\b(not|no)\b/i.ltx(x) ? m0 : `${sp}here ${v} ${x}${end}`);  // There is a shop here = Dáppe lea buvda
  s = s.lrp(/\bthere (is|are|was|were)\b/gi, "xxdet $1");
  // Partikkeliverbit taivutettuina (got up = lihkkii, wakes up): sanakirjan perusmuodon mukaan
  s = s.lrp(/\b(?:xxvb)?([a-z]+) (up|down|out|off|away)\b/gi, (m0, v, p) => {
    const lv = v.toLowerCase(), pl = p.toLowerCase();
    const irr = ENL_IRR[lv];
    let b = lv, cell = "";
    if (irr && irr[0] !== lv) { b = irr[0]; cell = /Prt/.ltx(irr[1]) ? "prt" : ""; }
    else if (/ing$/.ltx(lv)) { b = [lv.slice(0, -3), lv.slice(0, -3) + "e", lv.lrp(/([b-df-hj-np-tv-z])\1ing$/, "$1")].find((x) => (enlIndex().get(x + " " + pl) || []).length) || ""; cell = "ing"; }
    else if (/ed$/.ltx(lv)) { b = [lv.slice(0, -2), lv.slice(0, -1), lv.lrp(/ied$/, "y")].find((x) => (enlIndex().get(x + " " + pl) || []).length) || ""; cell = "prt"; }
    else if (/[^s]s$/.ltx(lv) && !(enlIndex().get(lv + " " + pl) || []).length) { b = [lv.slice(0, -1), lv.lrp(/ies$/, "y"), lv.lrp(/es$/, "")].find((x) => (enlIndex().get(x + " " + pl) || []).length) || ""; cell = "prs"; }
    if (!b || !(enlIndex().get(b + " " + pl) || []).length || !enlCandidates(b + " " + pl, "V").length) return m0;
    return `${b}-${pl}` + (cell ? "-xx" + cell : "");
  });
  // Sanakirjan monisanaiset ilmaukset yhdeksi sanaksi (Sámi Parliament = Sámediggi, reindeer herding = boazodoallu)
  { const idx = enlIndex(), d = enlDict();
    const words = s.trim().split(/\s+/);
    for (let n = 3; n >= 2; n--) for (let i = 0; i + n <= words.length; i++) {
      const seg = words.slice(i, i + n), key = seg.map((x) => x.toLowerCase().lrp(/[^\p{L}'-]/gu, "")).join(" ");
      if (seg.slice(0, -1).some((x) => /[,.;:!?]$/.ltx(x)) || seg.some((x) => /^xx/.ltx(x) || ENL_FW[x.toLowerCase().lrp(/[^\p{L}']/gu, "")] !== undefined)) continue;
      if (/^(the|a|an|to|of|in|on|at|and|or|is|are|was|were|i|you|he|she|it|we|they) /.ltx(key) || / (the|a|an|of|to|and|or|in|that|this|these|those)$/.ltx(key)) continue;
      // I like reading books, He started rowing boats: verbi ja objekti, ei lukukirja eikä soutuvene (B170-236)
      if (/^(?:reading books|rowing boats|teaching (?:groups|languages))$/.ltx(key) && (/^(?:lik|lov|enjoy|hat|prefer|start|stop|began|begin|begun|continu|keep|kept|finish|dislik|avoid|practi[sc]|quit|mind|remember|before$|after$|by$|without$|about$|of$|at$|from$|for$|when$|while$|than$)/.ltx((words[i - 1] || "").toLowerCase()) || /^(?:xxvb)?(?:like|love|enjoy|hate)$/.ltx((words[i - 2] || "").toLowerCase()) && /^(?:you|he|she|they|we|i)$/.ltx(words[i - 1].toLowerCase()))) continue;
      const dd = d[`${key}|noun`] || d[`${key}|verb`];
      if (((idx.get(key) || []).length || (dd && (dd.se || dd.nb)) || ENL_PREF[key]) && enlCandidates(key, null).length || / bags$/.ltx(key) && ENL_PREF[key.slice(0, -1)] || enlPluralPhrase(key)) { const tail = (seg[n - 1].lmx(/[,.;:!?]+$/) || [""])[0]; words.splice(i, n, seg.map((x) => x.lrp(/[,.;:!?]+$/, "")).join("-") + tail); }
    }
    s = " " + words.join(" ") + " "; }
  // that/who/which/no/her yhteyden mukaan
  const W = s.split(/(\s+)/);
  const word = (k) => (W[k] || "").lrp(/[^\p{L}']/gu, "").toLowerCase();
  for (let k = 0; k < W.length; k += 2) {
    const w = word(k), pv = word(k - 2), nx = word(k + 2);
    if (!w) continue;
    const nxN = nx && (enlHas(nx, "N") || enlHas(nx, "A") || /^(children|men|women|feet|teeth|people|mice|wives|knives|lives|shoes|own|\w+-in-law|grandchildren|parents|grandparents)$/.ltx(nx)) && !ENL_FW[nx];  // her children = hennes barn (25.12.)
    const pvN = pv && enlHas(pv, "N") && !ENL_FW[pv];
    const keep = (x) => W[k].lrp(/[\p{L}']+/u, x);
    const q = /\?\s*$/.ltx(s);
    if (w === "you" && pv && (/^(xxtil|in|on|at|with|for|about|from|to|of|without|behind|near|than)$/.ltx(pv) || (!q && enlHas(pv, "V") && !ENL_FW[pv]))) { W[k] = keep("xxdeg"); continue; }
    if ((w === "outside" || w === "inside") && (!nxN || /,$/.ltx(W[k]))) { W[k] = keep(w === "outside" ? "xxute" : "xxinne"); continue; }
    if ((w === "here" || w === "there") && (/^(xxvb)?(come|comes|came|go|goes|went|bring|brings|brought|run|runs|ran|move|moves|moved|walk|walks|walked|drive|drives|drove|fly|flies|flew|travel|travels|travelled|traveled)$/.ltx(pv) || (/^(i|you|he|she|it|we|they)$/.ltx(pv) && /^(xxvb)?(come|came|go|went|run|ran|move|moved|drive|drove|fly|flew|travel|travelled|walk|walked)$/.ltx(word(k - 4))))) { W[k] = keep(w === "here" ? "xxhit" : "xxdit"); continue; }
    const TN = { __proto__: null, year: "år", week: "uke", month: "måned", night: "natt", summer: "sommer", winter: "vinter", spring: "vår", autumn: "høst", fall: "høst", time: "gang", day: "dag", morning: "morgen", evening: "kveld" };
    if (/^(last|next|this|every)$/.ltx(w) && TN[nx]) { W[k] = keep(w === "last" && nx === "year" ? "xxni" : { __proto__: null, last: "xxnforrige", next: "xxnneste", this: "xxndenne", every: "xxnhver" }[w]); W[k + 2] = W[k + 2].lrp(/[\p{L}']+/u, w === "last" && nx === "year" ? "xxnfjor" : "xxn" + TN[nx]); continue; }
    if (w === "last" && /^(year|week|month|night|summer|winter|spring|autumn|fall|time|monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/.ltx(nx)) { W[k] = keep("xxforrige"); continue; }
    if (w === "that" && /^(me|him|her|us|them|you)$/.ltx(pv) && (/^(tell|tells|told|telling|show|showed|shows|teach|taught|promise|promised|remind|reminded|warn|warned|inform|informed)$/.ltx(word(k - 4)) || /^(to|xxtil)$/.ltx(word(k - 4)) && /^(tell|tells|told|telling)$/.ltx(word(k - 6)))) { W[k] = keep("xxat"); continue; }  // told him that = ahte
    // Virkkeen alun That is / That's / That was + määre = Dat lea (det er -> pelkkä lea pudotti sen; yötesti 11.12.)
    if (w === "that" && !pv && /^(is|was|'s)$/.ltx(nx)) { W[k] = keep("xxsmedat"); continue; }
    // It is a pity / shame / fact that you are ill = ahte (ei relatiivinen maid; B170-226)
    if (w === "that" && nx && (/^(pity|shame|wonder|miracle|relief)$/.ltx(pv) && word(k - 4) !== "the" || pv === "fact")) { W[k] = keep("xxat"); continue; }
    if (w === "that" && (!nx || /^[.!?,;:]/.ltx((W[k] || "").lrp(/^[\p{L}']+/u, "")))) { W[k] = keep("xxdet"); continue; }  // Everybody knows that = Buohkat dihtet dan
    if (w === "that") W[k] = keep(nxN ? "xxden" : /^(say|says|said|think|thinks|thought|know|knows|knew|hope|hopes|hoped|xxhaaper|believe|believes|believed|see|sees|saw|hear|heard|feel|felt|mean|means|meant|show|shows|showed)$/.ltx(pv) ? "xxat" : !pvN && pv && !ENL_FW[pv] && /^(i|you|he|she|it|we|they|the|my|your|his|her|our|their|there|nobody|everyone|everybody|someone|no|this|these)$/.ltx(nx || "") || /^(so|such)$/.ltx(word(k - 4)) && nx ? "xxat" : pvN ? "xxsom" : "xxdet");  // so tired that he cannot: sivulause, kielto pysyy siinä
    else if (w === "who" && /^(know|knows|knew|wonder|wonders|wondered|ask|asks|asked|remember|remembers|remembered|forgot|forget|guess|understand|see)$/i.ltx(pv) && /^(|i|you|he|she|we|they|not|to|don't|didn't|doesn't|never)$/i.ltx(word(k - 4)) && !/^(someone|somebody|people|man|woman|one|everyone|everybody|person)$/i.ltx(word(k - 6)))  // I know who has the key = geas lea; who reads = gii lohká
      W[k] = keep(/^(has|have|had|is|are|was|were|will|would|i|you|he|she|it|we|they|the|this|that|these|those|my|your|his|her|our|their|to|)$/.ltx(nx || "") || /^\p{Lu}\p{Ll}/u.ltx(W[k + 2] || "") ? "xxhvem" : "xxhvem xxsom");
    else if (w === "who" && !pv && nx && !/^(do|does|did|is|are|am|was|were|has|have|had|will|would|can|could|shall|should|must|may|might|to|else|not|i|you|he|she|it|we|they|knows|cares)$/.ltx(nx) && ENL_FW[nx] === undefined && /^[a-z]+$/.ltx(nx) && enlForms("§" + nx).some((y) => y.pos === "V" && /^(Prs|Prt)$/.ltx(y.cell))) {
      // Who wrote this report? = Gii čálii dán raportta (ei gean); Who gave you this? = Gii attii dutnje dán. Muu lause ennallaan
      const rest = W.slice(k + 3).join("").trim(), r2 = rest.lrp(/\b(?:for|to|about|with|than|like) (?:you|me|him|us|them)\b/gi, "");
      if (/^you\b/i.ltx(rest)) { W[k] = keep("xxhvem"); W[k + 4] = String(W[k + 4]).lrp(/^you/i, /^(gave|gives|told|tells|taught|teaches|sent|sends|bought|buys|brought|brings|showed|shows|lent|lends|sold|sells|wrote|writes|offered|offers)$/.ltx(nx) ? "xxsmedutnje" : "xxndeg"); }
      else W[k] = keep(/\b(?:i|you|he|she|it|we|they|me|him|them|us|is|are|was|were|has|have|had|can|could|will|would|did|does|do|should|that|who|which|what|how|if|when|while)\b|,|\b(?:on|in)[.!?]*$/i.ltx(r2.lrp(/\bthat (?=(?!i\b|he\b|she\b|it\b|we\b|they\b|you\b)[a-z]+)/gi, "")) || /^(?:her[.!?]*$|\p{Lu}\p{Ll}+ )/u.ltx(rest) || enlForms("§" + (rest.lmx(/^[a-z]+(?=[.!?]*$)/) || [""])[0]).some((y) => y.cell === "PrfPrc") ? "xxhvem" : "xxhvem xxsom");
    }
    else if (w === "who") W[k] = keep(!pv || /^[,;:]$/.ltx(pv) || /^(sure|certain|exactly|clear|unclear)$/i.ltx(pv) ? "xxhvem" : pvN || ENL_FW[pv] === undefined ? "xxsom" : "xxhvem");
    else if (w === "which") W[k] = keep(!pv || nxN ? "xxhvilken" : "xxsom");
    else if (w === "no") W[k] = keep(nxN || pv && nx && !ENL_FW[nx] && /^no$/i.ltx(W[k] || "") ? "xxingen" : "xxnei");  // I see no birds: monikkoa ei ole sanakirjassa
    else if (w === "her") W[k] = keep(nxN && !/,$/.ltx(W[k]) ? "hennes" : "henne");
  }
  s = W.join("");
  // I don't understand you. = in ádde du (ennen "don"); Don't you …? pysyy
  s = s.lrp(/(\s(?:I|he|she|we|they|mum|dad|mother|father|people)\s+(?!(?:do|does|did|are|is|am|was|were|have|has|can|will)\s)\S+ not) you(?=\s*[.!?]*\s*$| (?:at all|today|now|any ?more|yet)\b)/gi, "$1 xxndeg");
  return s.trim();
}
// Englannin lause saameksi: sama kone kuin norjalla
// Verbit, joiden mennyt aika on sama kuin perusmuoto: He put, She cut, I read it yesterday = mennyt aika (25.12.; ennen aina preesens)
const ENL_SAME_PAST = "put|cut|hit|set|read|let|shut|hurt|cost|spread|split";
const ENL_WEAR = "hats?|caps?|coats?|jackets?|shoes?|boots?|gloves?|mittens?|socks?|trousers|pants|jeans|shirts?|sweaters?|dress|skirts?|scarf|clothes|glasses|belt|gakti|gákti";
function enlSamePast(text) {
  // We have no more milk = Mis ii leat šat mielki (oli eanet mielki eli päinvastoin; B170-163). There is no more ja no more than ennallaan
  text = text.lrp(/(?<!\p{L})(have|has|had|want|wants|wanted|need|needs|needed|get|gets|got|buy|buys|bought|see|sees|saw|eat|eats|ate|drink|drinks|drank) no more (?!than(?!\p{L}))(?=\p{L})/giu, (m, v) => {
    const w = v.toLowerCase(), B = { __proto__: null, had: "have", wanted: "want", needed: "need", got: "get", bought: "buy", saw: "see", ate: "eat", drank: "drink" }[w];
    return B ? `did not ${B} more ` : w === "has" ? "does not have more " : /s$/.ltx(w) ? `does not ${w.slice(0, -1)} more ` : `do not ${w} more `; })
    .lrp(/^(\s*)no more(?! than(?!\p{L}))(?=\s*[.,!]|\s+\p{L}+(?:\s*,|\s*[.!]|\s*$| (?:please|thanks|thank|for)(?!\p{L})))/iu, "$1Not any more");
  // five degrees below zero, minus five degrees = vihtta buolašgráda; Christmas is over = meattá (sana katosi; B170-164)
  text = text.lrp(/(?<![\p{L}\d])minus ([\p{L}-]+|\d+) (?:degrees?|celsius)(?: celsius)?(?!\p{L})/giu, "$1 xxnkuldegrader").lrp(/(?<![\p{L}\d])([\p{L}-]+|\d+) degrees?(?: celsius)? (?:(below) (?:zero|freezing)|above (?:zero|freezing))(?!\p{L})/giu, (m, n, b) => `${n} ${b ? "xxnkuldegrader" : "xxnvarmegrader"}`)
    .lrp(/(?<!\p{L})((?:is|are|was|were) (?:almost |now |already |finally )?)over(?=\s*(?:[.!?]|$))/iu, "$1xxnforbi");
  // He no longer has money = Sus ii leat šat ruhta (oli ovttage guhkki); no longer lives = does not live any more
  text = text.lrp(/(?<!\p{L})no longer (has|have|had|\p{Ll}+s)(?!\p{L})(?! (?:than|be|been)(?!\p{L}))([^.,!?]*)/iu, (m, v, rest) => { const w = v.toLowerCase(); if (/ss$|^(is|was|does|this|his|as|us|yes)$/.ltx(w)) return m;
    const b = /^ha/.ltx(w) ? "have" : /ies$/.ltx(w) ? w.slice(0, -3) + "y" : /(?:ch|sh|x|ss|o)es$/.ltx(w) ? w.slice(0, -2) : w.slice(0, -1); if (b === "have") return `${w === "had" ? "did" : w === "have" ? "do" : "does"} not have more${rest}`; return `${w === "had" ? "did" : w === "have" ? "do" : "does"} not ${b}${rest} any more`; });
  // take off / put on vaatteesta, myös sana välissä: Take your shoes off = Nuola, Put your jacket on = Cokka (B170-163)
  { const D = `((?:(?:my|your|his|her|our|their|the|a|an|some|this|that|these|those|new|warm|wet|old|dirty) ){0,3})(${ENL_WEAR})(?!\\p{L})`, U = { __proto__: null, take: "undress", takes: "undresses", took: "undressed", taken: "undressed", taking: "undressing" }, K = (a, b) => (/^\p{Lu}/u.ltx(a) ? b.charAt(0).toUpperCase() + b.slice(1) : b);
    text = text.lrp(new RegExp(`(?<!\\p{L})(put|puts|putting) ${D} on(?=\\s*(?:[.,!?]|$|(?:and|now|again|before|please|when)(?!\\p{L})))`, "giu"), "$1 on $2$3")
      .lrp(new RegExp(`(?<!\\p{L})(take|takes|took|taken|taking) off ${D}`, "giu"), (m, v, d, w) => `${K(v, U[v.toLowerCase()])} ${d}${w}`)
      .lrp(new RegExp(`(?<!\\p{L})(take|takes|took|taken|taking) ${D} off(?!\\p{L})`, "giu"), (m, v, d, w) => `${K(v, U[v.toLowerCase()])} ${d}${w}`); }
  // put on one's hat = coggat (cram: coggat + akkusatiivi), ei bidjat gahpirii
  text = text.lrp(new RegExp(`(?<!\\p{L})put(ting|s)? on (?=(?:(?:my|your|his|her|our|their|the|a|an|some|new|warm|old) ){0,3}(?:${ENL_WEAR})(?!\\p{L}))`, "giu"), (m, e, off, all) => {
    const past = !e && /(?<!\p{L})(he|she|it|have|has|had|having) (?:\p{L}+ly |just |already )?$/iu.ltx(all.slice(0, off)) || !e && /(?<!\p{L})(yesterday|ago|last (?:night|week|year|month|summer|winter))(?!\p{L})/iu.ltx(all);
    const w = e === "ting" ? "cramming" : e === "s" ? "crams" : past ? "crammed" : "cram"; return (/^P/.ltx(m) ? w.charAt(0).toUpperCase() + w.slice(1) : w) + " "; });
  // He closed the door = giddii/dahpai: closed on mennyt aika, kun tekijä on edellä eikä apuverbiä ole (oli preesens)
  text = text.lrp(/(?<!\p{L})((?:\p{L}+ )?)((?:i|you|he|she|it|we|they)|(?:the|my|your|his|her|our|their) \p{L}+) closed(?=\s*(?:[.,;!?]|$|(?:the|a|an|my|your|his|her|our|their|it|them|at|in|on|yesterday|last|early|late|again|and|because|when)(?!\p{L})))/giu, (m, a, s1) => (/^(have|has|had|is|are|was|were|be|been|get|got|keep|kept|leave|left) $/i.ltx(a) || /(?:^| )(have|has|had|is|are|was|were|be|been)$/i.ltx(s1) ? m : `${a}${s1} close-xxprt`));
  const when = /(?<!\p{L})(yesterday|ago|last (?:night|week|year|month|summer|winter|time))(?!\p{L})/iu.ltx(text) && !/(?<!\p{L})(did|didn't|do|does|don't|have|has|had|to|will|can|could|must|should|was|were|is|are|be|been)(?!\p{L})/iu.ltx(text);
  return text.lrp(new RegExp(`(?<!\\p{L})((?:he|she|it) |(?:the|my|your|his|her|our|their) \\p{L}+[a-rt-z] |${when ? "(?:i|you|we|they) " : "(?!)"})(${ENL_SAME_PAST})(?![\\p{L}-])`, "giu"), (m, p, v, off, all) => /(?<!\p{L})(did|does|didn't|doesn't|will|can|could|must|should|would|may|might|has|had|have|let|make|makes|made|if)(?:n't| not)? $/iu.ltx(all.slice(0, off)) ? m : `${p}${v.toLowerCase()}-xxprt`);
}
// Sanan siru näyttää käyttäjän kirjoittaman sanan, ei esikäsittelyn merkkiä (closes, ei xxnstenger; B170-018, 25.12.).
// Merkin sana etsitään alkuperäisestä lauseesta: taulukko, sanaston termit tai verbin perusmuoto; viimeisenä ainoa vapaa
// sana naapureiden välissä. Muuten valitun saamen sanan englanti sanakirjasta.
const ENL_RAW_RE = { __proto__: null, til: "until|till|to", steng: "clos\\w*|shut", tilbake: "back", lenger: "any ?more|any longer|longer", lenge: "(?:for )?a long time|long", samene: "s[aá]a?mi(?: people)?", mai: "may", forrige: "last", fjor: "last year",
  neste: "next", denne: "this", hver: "every", altfor: "too", gang: "time", ganger: "times", dag: "day", dager: "days", dagen: "day", natt: "night", natta: "night", morgen: "morning", kveld: "evening|tonight", ettermiddag: "afternoon",
  morges: "morning", uke: "week", uka: "week", uker: "weeks", "måned": "month", "måneder": "months", "år": "years?", time: "hour", timer: "hours", minutt: "minute", minutter: "minutes", sommer: "summer", sommeren: "summer", vinter: "winter",
  vinteren: "winter", "vår": "spring", "høst": "autumn|fall", ild: "fire", "gå": "go", la: "let's|let us", "få": "have|get", inn: "in", inne: "in|inside", ut: "out", ute: "out|outside", opp: "up", hjemme: "home", hit: "here", dit: "there",
  velkommen: "welcome", mye: "much|a lot", mange: "many|a lot", stor: "big|large|tall", liten: "small|little", gammel: "old", "høy": "tall|high", dyp: "deep", omtrent: "about|around|approximately", ofte: "often", ganske: "quite|pretty|rather",
  hele: "all|whole", fortere: "faster|quicker|more quickly", saktere: "slower|more slowly", unnskyld: "excuse me|sorry", tidlig: "early", litt: "a little|a bit|little", nei: "no", "vær": "weather", varmt: "warm|hot", kaldt: "cold",
  regnet: "rain\\w*", "snødde": "snow\\w*", koster: "costs?|how much", heisen: "lift|elevator", kommet: "come|arrived", jakte: "hunt\\w*", arbeide: "work\\w*", vokste: "grew", sovnet: "fell asleep|asleep", sovner: "falls? asleep|asleep",
  sovne: "fall asleep|asleep", lest: "read", satt: "put|sat", kuttet: "cut", fodt: "born", skulle: "should|would|was going to|were going to", "måtte": "had to", maatte: "had to", slik: "like that|like this|so|such", siden: "ago|since",
  langt: "far|long", klokka: "clock|o'clock|time|watch", om: "in|about|if", hvem: "who", hvor: "where|how", hvilken: "which|what", det: "that|it", deg: "you", som: "who|that|which" };
function enlRawWords(text, list) {
  // polar-bear siruun niin kuin käyttäjä sen kirjoitti (polar bear)
  list.forEach((x) => { const r = String(x.raw || ""); if (/\p{L}-\p{L}/u.ltx(r) && !/xx[a-z]/.ltx(r)) { const k = text.toLowerCase().indexOf(r.lrp(/-/g, " ").toLowerCase()); if (k >= 0) x.raw = text.slice(k, k + r.length); } });
  if (!list.some((x) => /xx[a-z]/.ltx(x.raw || ""))) return;
  const S = String(text || "").lrp(/’/g, "'"), W = [...S.matchAll(/[\p{L}\d][\p{L}\d'-]*/gu)].map((m) => ({ w: m[0], l: m[0].toLowerCase(), a: m.index, b: m.index + m[0].length, used: false }));
  const pos = list.map((x) => {
    if (/xx[a-z]/.ltx(x.raw || "")) return -1;
    const k = W.findIndex((w) => !w.used && w.l === String(x.raw || "").toLowerCase().lrp(/’/g, "'"));
    if (k >= 0) W[k].used = true; return k;
  });
  const take = (src, prev) => {  // ensimmäinen vapaa osuma, mieluiten edellisen sanan jälkeen
    const hits = [...S.matchAll(new RegExp(`(?<![\\p{L}\\d'])(?:${src})(?![\\p{L}\\d'])`, "giu"))].map((m) => ({ t: m[0], ws: W.filter((w) => w.a >= m.index && w.b <= m.index + m[0].length) })).filter((h) => h.ws.length && !h.ws.some((w) => w.used));
    const h = hits.find((x) => W.indexOf(x.ws[0]) > prev) || hits[0];
    if (!h) return null;
    h.ws.forEach((w) => { w.used = true; }); return [h.t, W.indexOf(h.ws[h.ws.length - 1])];
  };
  const rx = (w) => w.lrp(/[.*+?^${}()|[\]\\]/g, "\\$&"), base = (w, b) => w === b || enlForms("§" + w).some((f) => f.base === b);
  list.forEach((x, i) => {
    const raw = String(x.raw || ""); if (!/xx[a-z]/.ltx(raw)) return;
    let prev = -1; for (let k = i - 1; k >= 0; k--) if (pos[k] >= 0) { prev = pos[k]; break; }
    let r = null; const m = /^(.+)-xx(?:prt|prs|ing)$/.lex(raw), key = raw.toLowerCase().lrp(/^xx(?:vb|vi|vm)?(?:sme|n)?/, "");
    if (m) {  // grow-up-xxprt = grew up
      const st = m[1].toLowerCase().split("-"), k = W.findIndex((w, j) => !w.used && base(w.l, st[0]) && st.slice(1).every((q, n) => W[j + 1 + n]?.l === q));
      if (k >= 0) { const g = W.slice(k, k + st.length); g.forEach((w) => { w.used = true; }); r = [g.map((w) => w.w).join(" "), k + st.length - 1]; }
    } else {
      const terms = Object.entries(ENL_NB_TERMS).filter(([, nb]) => String(nb).toLowerCase() === key).map(([en]) => rx(en).lrp(/ /g, "\\s+")).sort((a, b) => b.length - a.length);
      const mon = { __proto__: null, januar: "january", februar: "february", mars: "march", april: "april", juni: "june", juli: "july", august: "august", september: "september", oktober: "october", november: "november", desember: "december" }[key];
      const tab = mon || ENL_RAW_RE[key] || (/^steng/.ltx(key) ? ENL_RAW_RE.steng : null);
      if (terms.length) r = take(terms.join("|"), prev);
      if (!r && tab) r = take(tab, prev);
      if (!r) {
        let b = W.length; for (let k = i + 1; k < list.length; k++) if (pos[k] > prev) { b = pos[k]; break; }
        const c = W.slice(prev + 1, b).filter((w) => !w.used && ENL_FW[w.l] === undefined && w.l !== "the");
        if (c.length === 1) { c[0].used = true; r = [c[0].w, W.indexOf(c[0])]; }
      }
    }
    if (r) { x.raw = r[0]; pos[i] = r[1]; return; }
    let g = ""; try { g = splitList((all("SELECT translations AS t FROM meanings WHERE word_id = ? AND lang = 'eng' ORDER BY nr LIMIT 1", [x.chosen.id])[0] || {}).t || "")[0] || ""; } catch (e) { /* vanha aineisto */ }
    g = g.lrp(/\s*\([^)]*\)\s*/g, " ").trim();  // (postp.) (quite) to (locally …) = to
    x.raw = m ? m[1].lrp(/-/g, " ") : g || key;
  });
}
// Englannin arkilauseita (28.12.): Spring is coming, wrote her a letter, I am fine, on the ice, hunt, took off
// something that didn't exist, I suspect that Tom isn't …: that aloittaa sivulauseen (mii, ahte), kielto jää siihen.
// Muuten kielto siirtyi päälauseen verbille ja merkitys kääntyi (Mun in ohcan …; pääkanava 28.12.)
const ENL_SAYV = "say|says|said|think|thinks|thought|know|knows|knew|hope|hopes|hoped|believes?|believed|suspects?|suspected|suggests?|suggested|suggesting|insists?|insisted|admits?|admitted|agrees?|agreed|assumes?|assumed|claims?|claimed|complains?|complained|decides?|decided|denies|denied|deny|doubts?|doubted|expects?|expected|explains?|explained|fears?|feared|forgets?|forgot|forgotten|guess|guessed|hears?|heard|imagines?|imagined|learns?|learned|learnt|means?|meant|mentions?|mentioned|notices?|noticed|proves?|proved|promises?|promised|realizes?|realized|realises?|realised|remembers?|remembered|replies|replied|reports?|reported|seems?|seemed|shows?|showed|understands?|understood|wish|wishes|wished|worries|worried|finds?|found|sees?|saw|feels?|felt|sure|certain|afraid|glad|happy|sad|sorry|surprised|worried|proud|aware|true|possible|clear|obvious|likely|lucky|strange|funny";
const ENL_TELLV = "tell|tells|told|telling|promises?|promised|inform|informed|remind|reminded|assure|assured|warn|warned|convince|convinced|show|showed|teach|taught";
const ENL_SUBJ = "(?:i|you|he|she|it|we|they|there|nobody|everyone|everybody|someone|my|your|his|her|our|their|the|this|these|those|\\p{Lu}\\p{Ll}+)";
// Give me that book = Give that book to me (that = tuo, ei että; B170-299); I feel like sleeping = haluttaa (B170-303)
function enlAntaa(text) {
  const V = "give|gives|gave|given|giving|send|sends|sent|show|shows|showed|shown|tell|tells|told|bring|brings|brought|lend|lent|hand|handed|read";
  return String(text || "")
    .lrp(new RegExp(`(?<!\\p{L})(${V}) (me|you|him|her|us|them) that ((?!one |some |all |not |it |is |was )\\p{Ll}{3,})(?=\\s*(?:[.,!?]|$)| (?:again|now|today|tomorrow|yesterday|back|please)(?!\\p{L}))`, "giu"), "$1 that $3 to $2")
    .lrp(new RegExp(`(?<!\\p{L})(${V}) (me|him|her|us|them) that(?=\\s*(?:[.,!?]|$)| (?:again|now|today|tomorrow|yesterday|back|please)(?!\\p{L}))`, "giu"), "$1 xxsmedan to $2")
    .lrp(/(?<!\p{L})feel like (?:having )?(?=(?:an? |some |another )?(?:cold |hot |cup of |glass of |nice )*(?:beer|coffee|tea|wine|juice|water|milk|cocoa|pizza|cake|chocolate|ice cream|soup|fish|meat|bread|food|breakfast|lunch|dinner)(?!\p{L}))/giu, "want ")
    .lrp(/(?<!\p{L})feel like (?:having )?(?:a|another) drink(?=\s*(?:[.,!?]|$))/giu, "have a desire to drink")
    .lrp(/(?<!\p{L})feel like (?=(\p{Ll}{2,}ing)(?!\p{L}))(\p{Ll}+)(?! (?:is|was)(?!\p{L}))/giu, (m, a, v) => { const b = enlIngPerus(v); return b ? `have a desire to ${b}` : m; })
    .lrp(/(?<!\p{L})feels like (\p{Ll}{2,}ing)(?!\p{L})/giu, (m, v, off, all) => { const b = /(?:^|\s)(?:he|she|\p{Lu}\p{Ll}+) $/u.ltx(all.slice(0, off)) && !/(?:^|\s)it $/iu.ltx(all.slice(0, off)) && enlIngPerus(v); return b ? `has a desire to ${b}` : m; });
}
// sleeping = sleep, dancing = dance, swimming = swim (vain tunnettu verbi)
function enlIngPerus(w) {
  const m = String(w || "").toLowerCase().lmx(/^(\p{L}{2,})ing$/u); if (!m) return "";
  const s = m[1], k = [/(\p{L})\1$/u.ltx(s) && !/(ll|ss|zz)$/.ltx(s) ? s.slice(0, -1) : s, s + "e", /ll$/.ltx(s) ? s.slice(0, -1) : s]; return k.find((x) => { try { return enlForms("§" + x).some((a) => a.pos === "V" && a.base === x); } catch (e) { return false; } }) || "";
}
function enlThat(text) {
  const next = `(?=(?:I|${ENL_SUBJ.slice(3)}(?:['’]\\p{L}+)? )`;
  return text
    .lrp(/(?<=\p{L} )that (?=\p{Lu}\p{Ll}+ (?:has|had) (?:an?|no|two|three|four|five|many|some|my|your|his|her) )/gu, "xxthat ")
    .lrp(/\b(something|anything|everything|nothing) that (?=(?:did|does|do|is|are|was|were|has|had|have|can|could|will|would|should|must)(?:n['’]t| not|n['’]t)?\b|\p{Ll}+(?:s|ed)\b)/giu, "$1 xxsom ")
    .lrp(/\b(something|anything|everything) that(?= (?:i|you|he|she|it|we|they|\p{Lu}\p{Ll}+)(?:['’]\p{L}+)? )/gu, "$1 xxsom")
    .lrp(new RegExp(`\\b(${ENL_SAYV})((?: (?:all along|all the time|now|already|then|too|to (?:me|you|him|her|us|them)))?) that ${next}`, "gu"), "$1$2 xxat ")
    .lrp(new RegExp(`\\b(${ENL_TELLV}) (me|you|him|her|us|them|everyone|everybody|people|(?:my|your|his|her|our|their|the) \\p{Ll}+|\\p{Lu}\\p{Ll}+) that ${next}`, "gu"), (m, v, p) => `${v} ${{ __proto__: null, me: "xxsmemunnje", you: "xxsmedutnje", him: "xxsmesutnje", her: "xxsmesutnje", us: "xxsmemidjiide", them: "xxsmesidjiide" }[/^(tell|promis|show)/i.ltx(v) || v === "told" ? p : ""] || p} xxat `)
    .lrp(/\b(hope|hopes|hoped) (?=(?:it|there) (?:does|did|do|is|was|will|won|has|snows|rains)(?:n['’]t| not)?\b)/giu, "$1 xxat ").lrp(/xxthat /g, "that ");
}
// Arkisanoja ja rakenteita, joissa yleinen vastine on väärä (kolmen kielen vertailu 28.12.)
const ENL_US = { __proto__: null, neighbor: "neighbour", neighbors: "neighbours", favorite: "favourite", color: "colour", colors: "colours", honor: "honour" };
const ENL_NOTADJ = "great|worse|worst|fantastic|wonderful|amazing|lovely|\\p{L}+er|\\p{L}+est|at|for|like|after|up|out|around|into|forward|back|over|down|through|here|there|away|outside|inside|again|now|first|carefully|closely|everywhere|left|right|alike|me|you|him|her|us|them|it|this|that|what|who|how|where|as|in|on|to|under|behind|good|better|best|well|and|or|so|very|really|ahead|upon|within|beyond|elsewhere|\\p{L}+ly";
const enlBaseOfPP = (w) => { const l = w.toLowerCase(); for (const b in ENL_PPART) if (ENL_PPART[b] === l) return b; const T = [l.lrp(/d$/, ""), l.lrp(/ed$/, ""), l.lrp(/ied$/, "y"), l.lrp(/(\p{L})\1ed$/u, "$1")]; return /ed$/.ltx(l) ? T.find((b) => b !== l && enlForms("§" + b).some((a) => a.pos === "V" && a.base === b)) : null; };
function enlDaily(text) {
  const WD = "do|say|eat|buy|write|think|make|read|drink|believe|choose|cook", WS = { do: "dahkat", say: "dadjat", eat: "borrat", buy: "oastit", write: "čállit", think: "jurddašit", make: "ráhkadit", read: "lohkat", drink: "juhkat", believe: "jáhkkit", choose: "válljet", cook: "málestit", go: "mannat", sit: "čohkkát", start: "álgit", swim: "vuodjat", sing: "lávlut", dance: "dánsut", drive: "vuodjit", fish: "bivdit", knit: "gođđit", ski: "čuoigat", yoik: "juoigat" };
  const ING = { __proto__: null, telling: "tell", closing: "close", opening: "open", helping: "help", waiting: "wait", giving: "give", showing: "show", repeating: "repeat", coming: "come", sitting: "sit", speaking: "speak", turning: "turn", reading: "read", writing: "write" };
  const TU = { __proto__: null, "half an hour": "xxsmebeali xxsmediimmu", "a half hour": "xxsmebeali xxsmediimmu", "an hour": "xxsmediimmu", "a week": "xxsmevahku", "a month": "xxsmemánu", "a day": "xxsmebeaivvi", "a minute": "xxsmeminuhta", "a year": "xxsmejagi" };
  const COMP = "(?:much |even |a bit |a little )?(?:stronger|weaker|better|worse|bigger|smaller|older|younger|colder|warmer|faster|longer|shorter|darker|richer|poorer|easier|harder)";
  // his/her = iežas, kun omistaja on tekijä: Anna helps her mother; He is washing his hands; She fell and lost her keys
  text = text.lrp(/^(\s*(?:please )?let (?:him|her|them|me|us) )(sleep|rest|talk|play|drink)(?!\p{L})/iu, "$1xxvb$2");
  const own = (x) => x.lrp(/^(\s*)(((?:the|a|my|your|our) (?:boy|girl|man|woman|son|daughter|brother|sister|father|mother|teacher|grandfather|grandmother|uncle|aunt)|he|she|\p{Lu}\p{Ll}+) )([^.,;:!?]*?)(?<!\p{L})(his|her) (?=(?!(?:in|on|at|to|with|from|for|by|and|or|but|when|if|because|that|about|again|there|here|today|yesterday|tomorrow|after|before|out|up|down|home|a|an|the|not|very|so|as|into|over|arm|leg|foot|hand|finger|nose)(?!\p{L}))\p{Ll})/iu, (m, a, sb, s0, mid, ps, off, all) => {
      const rest = all.slice(off + m.length), oldRule = /^own(?!\p{L})/iu.ltx(rest) || /(?<!\p{L})(?:all|some|most|best|many|one) of $/iu.ltx(mid) || /(?<!\p{L})(?:telling|giving|showing|sending|teaching|reading|buying) $/iu.ltx(mid) && /^(?:\p{Ll}+ )?(?:children|kids|son|daughter|wife|husband|mother|father|parents|pupils|students|friends?|brothers?|sisters?|dog|neighbours?|boss|teacher|grandmother|grandfather)(?!\p{L})/iu.ltx(rest);
      if (oldRule || /(?<!\p{L})(?:took|takes|take|taking|put|puts|putting) (?:off|on) $/iu.ltx(mid)) return m;
      const l = s0.toLowerCase(), g = l === "he" || /(?:boy|man|son|brother|father|uncle)$/.ltx(l) && !/woman/.ltx(l) ? "his" : l === "she" || /(?:girl|woman|daughter|sister|mother|aunt)$/.ltx(l) ? "her" : /teacher$/.ltx(l) || lauseNameId(sb.trim()) ? ps.toLowerCase() : "";
      const v = ` ${mid}`.lrp(/^ (?:is|was) (?=\p{L}+ing )/iu, " ");
      return g !== ps.toLowerCase() || !v.trim() || /(?<!\p{L})(?:that|if|because|when|who|which|but|said|says|think|thinks|thought|is|was|are|were|him|she|he|\p{Lu}\p{Ll}+|and \p{Ll}+ (?:is|was|has))(?!\p{L})/u.ltx(v) || /(?<!\p{L})and(?!\p{L})/iu.ltx(v) && !/(?<!\p{L})and \p{Ll}+(?:ed|lost|broke|took|left|sold|found|hurt|forgot|called|put|ate|drank|washed)? $/iu.ltx(v) ? m : `${a}${sb}${mid.lrp(/^left $/i, "xxnetterlot ")}xxsin `; });
  text = text.lrp(/(?<!\p{L})(he|she|\p{Lu}\p{Ll}+) is (taking off|putting on) (?=(?:his|her|the) )/giu, (m, p, v) => `${p} ${/^t/i.ltx(v) ? "takes off" : "puts on"} `);
  text = own(own(nblBoth(text)))
    .lrp(new RegExp(`(?<!\\p{L})(got|gets|get|getting|gotten) (?=${COMP}(?=\\s*(?:[.,!?]|$)| (?:and|every|now|than|today)(?!\\p{L})))`, "giu"), (m, v) => ({ __proto__: null, got: "became ", gets: "becomes ", get: "become ", getting: "becoming ", gotten: "become " })[v.toLowerCase()])
    // Who did you talk to = Geainna; think of someone = birra; wake up = morihit; nets are put in the lake
    .lrp(/(?<!\p{L})(think|thinks|thinking|thought) of (?=(?:me|you|him|us|them|her|my|your|his|our|their|the|home|\p{Lu}\p{Ll}+)(?!\p{L}))/gu, "$1 about ")
    .lrp(/(?<!\p{L})(wake|wakes|woke|woken|waking) up(?! (?:me|you|him|her|us|them|the|my|your|his|our|their|\p{Lu}))/gu, (m, v, off, all) => /^wak/.ltx(v) && /(?<!\p{L})(?:did|do|does|don['’]t|didn['’]t|to|can|could|will|would|should|must|not|may|never|is|are|am|was|were|have|has)(?!\p{L})[^.!?]*$|^\s*$/iu.ltx(all.slice(0, off)) ? m : ({ __proto__: null, wake: "xxnvåkner", wakes: "xxnvåkner", woke: "xxnvåknet", woken: "xxnvåknet", waking: "xxnvåkner" })[v])
    .lrp(/(?<!\p{L})set (?:the |our |my )?(?:fishing )?nets? (?=(?:in|into) )/giu, (m) => `${m[0] === "S" ? "Put" : "put"} xxsme${/nets/i.ltx(m) ? "firpmiid" : "fierpmi"} `)
    .lrp(/(?<!\p{L})who left (?=(?:this|these|my|your|a|an) )/giu, (m) => `${m[0] === "W" ? "Who" : "who"} xxnetterlot `)
    // at night = ihkku (tekstit 1 303); have got = have; I'm home = ruovttus; Tom's awake = Tom is
    .lrp(/(?<!\p{L}|last )at night(?=\s*(?:[.,!?]|$)| (?:and|in|when|because|but)(?!\p{L}))/giu, "xxsmeihkku")
    .lrp(/(?<!\p{L})(i|you|we|they)(?:['’]ve| have) got (?=(?:a|an|the|no|some|two|three|four|five|many|my|your|his|her)(?!\p{L}))/giu, "$1 have ").lrp(/(?<!\p{L})(he|she|it|\p{Lu}\p{Ll}+)(?:['’]s| has) got (?=(?:a|an|the|no|some|two|three|four|five|many|my|your|his|her)(?!\p{L}))/gu, "$1 has ")
    .lrp(/(?<!\p{L})((?:i['’]m|(?:you|we|they)['’]re|(?:he|she)['’]s|(?:am|is|are|was|were)(?: not)?)) home(?=\s*(?:[.,!?]|$)| (?:now|today|alone|again)(?!\p{L}))/giu, "$1 at home")
    .lrp(/^(\s*\p{Lu}\p{Ll}+)['’]s (?=(?:awake|asleep|deaf|blind|here|there|not|ill|sick|tired|dead|hungry|happy|sad|angry|busy|late|ready|right|wrong|at|in|a|an|the)(?!\p{L}))/u, (m, n) => (/^\s*(?:Let|That|It|What|Where|Who|Here|There|How|He|She|When)$/.ltx(n) ? m : `${n} is `))
    .lrp(/(?<!\p{L})(if|when|as|than) ((?:you|he|she|we|they|i) want(?:s|ed)?) to(?=\s*(?:[.,!?]|$))/giu, "$1 $2")
    .lrp(/^(\s*)do it(?: right)? now(?=\s*[.!]*\s*$)/iu, "$1xxsmeDaga xxsmedan xxsmedál")
    .lrp(/(?<!\p{L})happy easter(?!\p{L})/giu, (m) => `xxsme${m[0] === "H" ? "Buorit" : "buorit"} xxsmebeassážat`)
    .lrp(/(?<!\p{L})(i|you|he|she|we|they) seldom (?=\p{L})/giu, "$1 xxsmehárve ")
    // fish for salmon = bivdit luosa
    .lrp(/(?<!\p{L})(am|is|are|['’]m|['’]re|was|were) fishing for (?=\p{L})/giu, (m, v) => ` ${/^w/i.ltx(v) ? "xxnfisket" : "xxnfisker"} `).lrp(/ {2,}/g, " ")
    .lrp(/(?<!\p{L})(fish|fishes|fishing|fished) for (?=\p{L})/giu, (m, v) => ({ __proto__: null, fish: "xxnfisker ", fishes: "xxnfisker ", fishing: "xxvbfiske ", fished: "xxnfisket " })[v.toLowerCase()])
    // What are you talking about = Man birra don hálat
    .lrp(/^(\s*)what (?:am|are|is) (i|you|he|she|we|they) thinking about(?=\s*\?)/iu, (m, a, p) => `${a}xxsmeMaid ${p} xxsme${["jurddašan", "jurddašat", "jurddaša", "jurddašit", "jurddašehpet", "jurddašit"][NBL_P[p.toLowerCase()]]}`)
    .lrp(/^(\s*)(what|who) (am|are|is|was|were|do|does|did) (i|you|he|she|we|they|\p{Lu}\p{Ll}+|the \p{L}+) (talk|speak|sing|write|tell)(ing)?( to \p{L}+)? about(?=\s*\?)/iu, (m, a, q, x, p, v, ing, to) => { const past = /^(was|were|did)$/i.ltx(x), third = /^(?:he|she|\p{Lu}\p{Ll}+|the )/iu.ltx(p) && !/^(?:you|we|they|i)$/i.ltx(p); return `${a}xxsme${/^who$/i.ltx(q) ? "Gean" : "Man"} xxsmebirra ${p} ${past ? { __proto__: null, talk: "talked", speak: "spoke", sing: "sang", write: "wrote", tell: "told" }[v.toLowerCase()] : v + (third ? "s" : "")}${to || ""}`; })
    .lrp(/^(\s*)what (is|was) (the|this|that|your|his|her) (book|film|movie|song|story|meeting|poem|article|play) about(?=\s*\?)/iu, (m, a, x, d, n) => `${a}xxsmeMan xxsmebirra ${/^is$/i.ltx(x) ? "is" : "was"} ${d} ${n}`)
    .lrp(/(?<!\p{L})(live|lives|lived|living|born|was|were|is|are|been|am) (?:in|to) (Hungary|America)(?!\p{L})/gu, (m, v, c) => `${v} xxsme${c === "Hungary" ? "Ungáras" : "Amerihkás"}`).lrp(/(?<!\p{L})(to) (Hungary|America)(?!\p{L})/gu, (m, t, c) => `xxsme${c === "Hungary" ? "Ungárii" : "Amerihkái"}`)
    .lrp(/(?<!\p{L})(?<!(?:built|build|done|made|finished|written|read|times|once|twice|learn|learned)(?: \p{L}+)? )in (half an hour|a half hour|an hour|a week|a month|a day|a minute|a year)(?=\s*(?:[.,!?]|$)| (?:or|and|when|we|i|he|she|they|you)(?!\p{L}))/giu, (m, u) => `${TU[u.toLowerCase()]} xxsmegeahčen`)
    .lrp(/(?<!\p{L})((?:am|is|are|was|were|be|been|['’]m|['’]s|['’]re)(?: (?:i|you|he|she|we|they))?(?: (?:not|already|now|still|also))*) on (?:my|your|his|her|our|their|the) way(?=\s*(?:[.,!?]|$)| (?:home|to|there|here|back|now)(?!\p{L}))/giu, "$1 xxsmemátkkis")
    .lrp(/(?<!\p{L})(miss(?:ed|es)? the (?:bus|train|flight|plane|ferry)) by (?=\p{L}+ (?:minutes?|hours?|seconds?)(?!\p{L}))/giu, "$1 ")
    .lrp(/(?<!\p{L})(live|lives|lived|living) next door(?! to)(?!\p{L})/giu, "$1 xxsmeránnjás").lrp(/(?<!\p{L})the (house|girl|boy|man|woman|family|people|children|dog) next door(?! to)(?!\p{L})/giu, "the $1 xxsmeránnjás")
    .lrp(/(?<!\p{L})(my|your|his|her|our|their|the) phone(?:['’]s)?( battery)? (is|was) (?:dead|empty|out of battery)(?!\p{L})/giu, (m, o, b, v) => { const p = { __proto__: null, my: "mu", your: "du", his: "su", her: "su", our: "min", their: "sin" }[o.toLowerCase()] || "", w = p ? [p, "telefovnna"] : ["telefovnna"]; if (/^\p{Lu}/u.ltx(o)) w[0] = w[0].charAt(0).toUpperCase() + w[0].slice(1); return w.map((x) => "xxsme" + x).join(" ") + ` xxsmeakkumuláhtor xxsme${/is/i.ltx(v) ? "lea" : "lei"} xxsmeguorus`; })
    .lrp(/(?<!\p{L})(i|you|he|she|we|they)(?: (am|is|are|was|were)|['’](?:m|s|re)) (?:so |very )?ashamed(?=\s*(?:[.,!?]|$)| (?:and|but|now)(?!\p{L}))/giu, (m, p, v) => `${p} xxsme${nblItVerb(p, "heahpan", /^was|^were/i.ltx(v || ""))}`)
    .lrp(/(?<!\p{L})(i|you|he|she|we|they) (?:got|became) (?:so |very )?(?:scared|frightened|afraid)(?=\s*(?:[.,!?]|$)| (?:and|but|when|yesterday)(?!\p{L}))/giu, (m, p) => `${p} xxsme${nblItVerb(p, "suorgan", true)}`)
    .lrp(/(?<!\p{L})(i|you|he|she|we|they) (?:got|became|grew) (?:so |very )?(?:tired|sick) of (?=\p{L})/giu, (m, p) => `${p} xxsme${nblDolkai(p)} of `)
    .lrp(/(?<!\p{L})(i|you|he|she|we|they) (?:got|became) (?:so |very )?(?:scared|frightened|afraid) of (?=\p{L})/giu, (m, p) => `${p} xxsme${nblItVerb(p, "suorgan", true)} of `)
    .lrp(/(?<!\p{L})(is|was|am|are|became|become) (?:the |a )?(father|mother) (?:of|to) (two|three|four|five|six) (?:children|kids)(?!\p{L})/giu, (m, v, f, n) => `${v} xxsme${NBL_FOLK[n.toLowerCase()]} xxsmemáná xxsme${/^f/i.ltx(f) ? "áhčči" : "eadni"}`)
    .lrp(/(?<!\p{L})(seems?|seemed) (?=an? \p{Ll}+)(?!a (?:bit|little|lot)(?!\p{L}))/giu, "$1 to be ")
    .lrp(/^(\s*)did (i|you|he|she|we|they) get (?:scared|frightened)(?=\s*\?)/iu, (m, s, p) => { const f = nblItVerb(p, "suorgan", true); return `${s}xxsme${f[0].toUpperCase() + f.slice(1)}go ${p}`; })
    .lrp(/^(\s*)(i|you|he|she|we|they)(?: (am|is|are|was|were)|['’](?:m|s|re)) bored(?=\s*(?:[.,!?]|$))/iu, (m, s, p, v) => { const l = NBL_LOC[NBL_P[p.toLowerCase()]]; return `${s}xxsme${l[0].toUpperCase() + l.slice(1)} xxsme${/^was|^were/i.ltx(v || "") ? "lei" : "lea"} xxsmeahkit`; })
    .lrp(/(?<!\p{L})(?:am|was|['’]m) late for the (train|bus|flight|plane|ferry)(?!\p{L})/giu, (m, b) => (/was/i.ltx(m) ? "missed" : "miss") + " the " + b)
    .lrp(/(?<!\p{L})(i|you|he|she|we|they) (?:am|is|are) not (?:doing )?(?:well|very well)(?=\s*(?:[.,!?]|$)| (?:today|now|and|but)(?!\p{L}))/giu, (m, p) => `${p} xxsme${["in", "it", "ii", "eat", "ehpet", "eai"][NBL_P[p.toLowerCase()]]} xxsmeveaje xxsmebures`)
    .lrp(/(?<!\p{L})the (children|people|\p{L}+) got (?:so |very )?(?:scared|frightened)(?=\s*(?:[.,!?]|$)| (?:and|but|when)(?!\p{L}))/giu, (m, s) => `the ${s} xxsme${/(?:children|people|[^s]s)$/i.ltx(s) ? "suorganedje" : "suorganii"}`)
    .lrp(/(?<!\p{L})(batter(?:y|ies)) (is|are|was|were) (?:dead|flat)(?!\p{L})/giu, "$1 $2 empty")
    .lrp(/(?<!\p{L})(table|room|cabin|dinner|food|tickets) for (two|three|four|five|six|seven|eight|nine|ten)(?: people| persons)?(?=\s*(?:[.,!?]|$)| (?:at|in|on|by|and|please|tonight|tomorrow)(?!\p{L}))/giu, (m, b, n) => `${b} xxsme${NBL_FOLK[n.toLowerCase()]} xxsmeolbmui`)
    .lrp(/(?<!\p{L})straight (?:ahead|on|forward)(?!\p{L}| (?:the|a) )/giu, "xxsmenjuolga xxsmeovddosguvlui")
    .lrp(/(?<!\p{L})at the (?:next )?(?:crossroads?|intersection|junction)(?!\p{L})/giu, "xxsmeluoddaearus")
    .lrp(/(?<!\p{L})(more|some|enough|much) firewood(?!\p{L})/giu, "$1 xxsmemuoraid")
    .lrp(/(?<!\p{L})(hope|hoped)( that)? (i|you|he|she|we|they|everyone|everybody)(?: (?:am|is|are|was|were)|['’](?:m|s|re)) (?:well|doing well|fine|doing fine)(?=\s*(?:[.,!?]|$)| (?:and|now|today)(?!\p{L}))/giu, (m, v, t, p) => `${v} xxat ${p} xxsme${NBL_VEADJIT[p.toLowerCase()]} xxsmebures`)
    .lrp(/(?<=(?:am|is|are|was|were|be|['’]m|['’]s|['’]re|tastes?|seems?|looks?)(?: not)? )too (\p{Ll}+)(?=\s*(?:[.,!?]|$)| (?:to|for|and|now|here|today)(?!\p{L}))/giu, (m, w) => (/^salty$/i.ltx(w) ? "xxsmemenddo xxsmesálttis" : m))
    .lrp(/^(\s*)(?:please )?be quiet(?=\s*(?:[.,!]|$))/iu, "$1xxsmeOro xxsmejaska")
    .lrp(/^(\s*)listen carefully(?!\p{L})/iu, "$1Listen xxsmedárkilit")
    // Is smoking allowed here? = Is it allowed to smoke here?
    .lrp(/^(\s*)is (smoking|fishing|swimming|parking) (?:allowed|permitted)(?!\p{L})([^.!?]*)/iu, (m, a, v, x) => `${a}xxsmeLeago xxsmelohpi xxsme${{ smoking: "borgguhit", fishing: "guolástit", swimming: "vuodjat", parking: "parkeret" }[v.toLowerCase()]}${x}`)
    .lrp(/^(\s*)(smoking|fishing|swimming|parking) is not (?:allowed|permitted)(?!\p{L})([^.!?]*)/iu, (m, a, v, x) => `${a}xxsmeIi xxsmeleat xxsmelohpi xxsme${{ smoking: "borgguhit", fishing: "guolástit", swimming: "vuodjat", parking: "parkeret" }[v.toLowerCase()]}${x}`)
    // The car got stuck = darvánii; is stuck = lea darvánan
    .lrp(/(?<!\p{L})(i|you|he|she|it|we|they|\p{L}+) (?:got|became) stuck(?!\p{L})/giu, (m, s) => { const f = { __proto__: null, i: "darvánin", you: "darvánit", we: "darváneimmet", they: "darvánedje" }[s.toLowerCase()]; return `${s} ${f ? "xxsme" + f : /[^s]s$/i.ltx(s) && !/^(?:bus|this|his)$/i.ltx(s) ? "xxsmedarvánedje" : "xxsmedarvánii"}`; })
    .lrp(/(?<!\p{L})stuck(?=\s*(?:[.,!?]|$)| (?:in|on) (?:the |a )?(?:snow|ice|mud|sand|bog|elevator|lift|traffic))/giu, "xxsmedarvánan")
    .lrp(/(?<=(?:is|are|was|were) (?:very |so )?\p{L}+(?:, \p{L}+)? and (?:very )?)cold(?!\p{L})/giu, "xxnkald")
    .lrp(/(?<=(?<!\p{L})(?:is|are|been|be) (?:not |already )?)written(?!\p{L})/giu, "xxsmečállojuvvon")
    .lrp(/(?<=(?<!\p{L})(?:repairs?|repaired|repairing|mends?|mended|mending|sets?|setting|lays?|laid|empties|emptied|empty|checks?|checked) (?:the |a |his |her |my |our |their )?(?:fishing )?)net(s?)(?!\p{L})/giu, (m, s) => (s ? "xxngarnene" : "xxngarnet"))
    // Would you mind closing the window = Can you close; you'd better go = should go; who'd done = had done
    .lrp(/^(\s*)would you mind (\p{Ll}+ing)(?!\p{L})/iu, (m, a, v) => (ING[v.toLowerCase()] ? `${a}Can you ${ING[v.toLowerCase()]}` : m))
    .lrp(/(?<=\p{L})(?:['’]d| had) better (not )?(?=\p{Ll}{2,}(?!\p{L}))(?!than |in |at |for )/giu, (m, n) => ` should ${n || ""}`)
    .lrp(/(?<=\p{L})['’]d (?=(?:never |already |just |not |always )?(\p{Ll}+)(?!\p{L}))/giu, (m, w) => (!/^(come|become|run|let|put|cut|read|set|hit|hurt|cost|shut|bet|beat|spread|quit)$/i.ltx(w) && Object.values(ENL_PPART).includes(w.toLowerCase()) ? " had " : m))
    // I don't know what to do = maid dahkat, where to go = gosa mannat, how to swim = mo vuodjat
    .lrp(new RegExp(`(?<!\\p{L})what to (${WD})(?=\\s*(?:[.,!?]|$)| (?:now|next|today|tomorrow|to|about|for|when|if|and|with)(?!\\p{L}))`, "giu"), (m, v) => `xxsmemaid xxsme${WS[v.toLowerCase()]}`)
    .lrp(/(?<!\p{L})(where|how) to (go|sit|start|swim|sing|dance|drive|fish|knit|ski|yoik|read|write|cook|do)(?!\p{L})/giu, (m, q, v) => (/^where$/i.ltx(q) !== /^(go|sit)$/i.ltx(v) ? m : `xxsme${/^how$/i.ltx(q) ? "mo" : /go/i.ltx(v) ? "gosa" : "gos"} xxsme${WS[v.toLowerCase()]}`))
    // olla kotona = ruovttus, mennä kotiin = ruoktot
    .lrp(/(?<!\p{L})((?<!(?:this|that|it) )(?<!(?:this|that|it)(?=['’]))(?:am|is|are|was|were|be|been|['’]m|['’]s|['’]re)(?: (?:not|never|always|already|still|usually|alone))*(?:(?<=(?:am|is|are|was|were)) (?:i|you|he|she|we|they|\p{Lu}\p{Ll}+|(?:your|my|his|her) \p{Ll}+))?|(?:is|was|are|were)n['’]t(?: (?:you|he|she|we|they))?) home(?=\s*(?:[.,!?]|$)| (?:now|today|yesterday|tonight|tomorrow|alone|yet|and|all|when|at|with|on|in|by)(?!\p{L}))/giu, (m, a) => { const l = a.split(" ").pop(); return / /.ltx(a) && !/^(?:not|never|always|already|still|usually|alone|i|you|he|she|we|they)$/i.ltx(l) && !/^\p{Lu}/u.ltx(l) && !/ (?:your|my|his|her) \p{Ll}+$/iu.ltx(a) ? m : `${a} at home`; })
    .lrp(/(?<!\p{L})(am|is|are|was|were|['’]re|['’]m)((?: we| not)?) (almost|nearly) there(?=\s*(?:[.,!?]|$))/giu, "$1$2 $3 xxsmeollen")
    .lrp(/(?<!\p{L})((?:am|is|are|was|were|be|['’]m|['’]s|['’]re)(?: (?:it|that|this|you|he|she|everything|we|they|not))?) (?:all right|alright)(?=\s*(?:[.,!?]|$)| (?:now|with)(?!\p{L}))/giu, "$1 xxsmeortnegis")
    // smaller one = unnit, a smaller size = unnit sturrodat
    .lrp(/(?<!\p{L})an? (smaller|bigger|larger|better|cheaper) one(?!\p{L}|['’])/giu, (m, a, off, all) => `xxsme${{ smaller: ["unnit", "unnibu"], bigger: ["stuorát", "stuorábu"], larger: ["stuorát", "stuorábu"], better: ["buoret", "buorebu"], cheaper: ["hálbbit", "hálbbibu"] }[a.toLowerCase()][/(?<!\p{L})(?:need|needs|needed|want|wants|wanted|buy|bought|find|found|take|took|get|got|choose|chose|see|saw|make|made|order|like) $/iu.ltx(all.slice(0, off)) ? 1 : 0]}`)
    .lrp(/(?<!\p{L})smaller (?=sizes?(?!\p{L}))/giu, "xxsmeunnit ")
    .lrp(/(?<!\p{L})the top of (?=(?:the|a|that|this) (?:\p{Ll}+ )?(?:mountain|hill|fell|peak|summit)(?!\p{L}))/giu, "the xxntoppen of ")
    .lrp(/(?<=(?<!\p{L})(?:coffee|tea|food|dinner|lunch|breakfast|supper|soup|meat|fish|bread|sauna|meal|cake|porridge)(?: is| was|['’]s)(?: not| almost| already| now)? )ready(?!\p{L})/giu, "xxsmegárvvis").lrp(/^(\s*is (?:the )?(?:coffee|tea|food|dinner|lunch|breakfast|supper|soup|meat|fish|bread|sauna|meal|cake|porridge) )ready(?!\p{L})/iu, "$1xxsmegárvvis")
    // knew that they wouldn't win = eai vuoitte (tulevaisuus, ei háliidit)
    .lrp(/(?<!\p{L})(said|thought|knew|promised|hoped|believed|(?:was|were) sure|told (?:me|you|him|her|us|them|\p{Lu}\p{Ll}+))( that)? (i|you|he|she|it|we|they|\p{Lu}\p{Ll}+|(?:my|your|his|her|our|the) \p{Ll}+)(?: would|['’]d)(n['’]t| not| never)? (?!like|love|rather|better|have|be\s*[.!?]|been|had|you|\p{Ll}+ed(?!\p{L}))/giu, (m, v, th, s, n) => `${v}${th || ""} ${s} will${n ? (/never/i.ltx(n) ? " never" : " not") : ""} `).lrp(/(?<= will(?: not)? )laugh(?!\p{L})/giu, "xxvblaugh");
  return nblBone(text)
    .lrp(/(?<!\p{L})(neighbors?|favorite|colors?|honor)(?!\p{L})/giu, (m) => { const r = ENL_US[m.toLowerCase()]; return /^\p{Lu}/u.ltx(m) ? r.charAt(0).toUpperCase() + r.slice(1) : r; }).lrp(/(?<!\p{L})per cent(?!\p{L})/giu, "percent")
    // vastaus No: ii (ei eaiggádušša)
    .lrp(/(?<=(?:said|say|says) )no(?=\s*(?:[.!,]|$))/giu, "xxsmeii").lrp(/^(\s*)no (\p{Ll}+) (here|there|today|now|yet|at home)(?=\s*[.!]*\s*$)/iu, (m, a, n, w) => `${a}There ${/s$/.ltx(n) ? "are" : "is"} no ${n} ${w}`)
    .lrp(/^(\s*)there (is|was) something wrong(?!\p{L})/iu, "$1Something $2 wrong").lrp(/(?<!\p{L})(am|is|are|was|were)( still| not)? alive(?!\p{L})/giu, (m, b, s, off, all) => (s === " not" || /both\s*$/i.ltx(all.slice(0, off)) ? m : `${/^w/i.ltx(b) ? "xxnlevde" : "xxnlever"}${s || ""}`))
    .lrp(/(?<=(?:am|is|are|was|were|['’]m|['’]re|['’]s) (?:not |very |so )?)afraid (?:that )?(?=(?:i|you|he|she|it|we|they) \p{L})/giu, "xxnredd xxnfor xxat ")
    .lrp(/^(\s*)no(?=\s*(?:[,!.]|$))/iu, "$1xxsmeIi").lrp(/(?<=, )no(?=\s*[!.?]|\s*$)/giu, "xxsmeii").lrp(/(?<=(?:yes|xxja) or )no(?!\p{L})/giu, "xxsmeii").lrp(/^(\s*)no idea(?=\s*[.!]*\s*$)/iu, "$1I do not know")
    .lrp(/(?<!\p{L})(it['’]s|it is|that['’]s|that is|this is) none of (your|my|his|her|our|their) business/giu, (m, a, p) => `xxsmeDat xxsmeii xxsmegula xxsme${{ your: "dutnje", my: "munnje", his: "sutnje", her: "sutnje", our: "midjiide", their: "sidjiide" }[p.toLowerCase()]}`)
    // look + laatusana = seem
    .lrp(new RegExp(`(?<!\\p{L})look(s|ed)? ((?:(?:really|very|so|quite|a bit|a little|pretty|too|rather) )?)(?!(?:${ENL_NOTADJ})(?!\\p{L}))(\\p{Ll}+)(?=\\s*(?:[.,!?]|$)| (?:and|today|to me|in that|but|when|because|now)(?!\\p{L}))`, "gu"), (m, s, a, w) => (enlForms("§" + w).some((x) => x.pos === "A") ? `seem${s || ""} ${a}${w}` : m))
    .lrp(/(?<=\p{L} )pale(?=\s*(?:[.,!?]|$)| (?:and|today|face)(?!\p{L}))/giu, "xxnbleik")
    // She made me a cake = for me
    .lrp(/(?<!\p{L})(made|make|makes|making|baked?|brought|brings?|bringing|cooked?|knitted|sewed|built|poured|fetched|ordered) (me|you|him|her|us|them) ((?:an?|some|the|this|that|two|three|four) (?:\p{Ll}+ ){0,2}?\p{Ll}+)(?=\s*(?:[.,!?]|$)| (?:yesterday|today|last|for|from|this|when|and)(?!\p{L}))/giu, (m, v, p, o) => (/(?:man|woman|person|father|mother|star|fool|offer|promise|happier|better|wish)$/.ltx(o) ? m : `${v} ${o} for ${p}`))
    // should have listened: ks. nblPolish
    .lrp(/(?<!\p{L})should(n['’]t| not)? have (\p{Ll}+)(?!\p{L})/giu, (m, n, pp) => { const b = !/^(an?|the|to|some|more|no|any|my|your|had)$/.ltx(pp) && enlBaseOfPP(pp); return b ? `must ${n ? "not " : ""}${b}` : m; })
    // agree
    .lrp(/(?<!\p{L})(i|you|we|they) (?:do not|don['’]t) agree(?!\p{L})(?! to)/giu, (m, p) => `${p} ${/^i$/i.ltx(p) ? "am" : "are"} not xxsmeovtta xxsmeoaivilis`).lrp(/(?<!\p{L})(he|she) (?:does not|doesn['’]t) agree(?!\p{L})(?! to)/giu, "$1 is not xxsmeovtta xxsmeoaivilis").lrp(/(?<!\p{L})do (you|they|we) agree(?!\p{L})(?! to)/giu, (m, p, o) => `${o ? "a" : "A"}re ${p} xxsmeovtta xxsmeoaivilis`).lrp(/(?<!\p{L})(he|she) agrees(?!\p{L})(?! to)/giu, "$1 is xxsmeovtta xxsmeoaivilis").lrp(/(?<!\p{L})(you|we|they) agree(?=\s*(?:[.,!?]|$)| with)/giu, "$1 are xxsmeovtta xxsmeoaivilis")
    // live = elää
    .lrp(/(?<!\p{L})(to|can|cannot|can['’]t|not|could|couldn['’]t|will|must|let me|let us) live(?= without|\s*(?:[.,!?]|$)| (?:forever|long|longer|happily)(?!\p{L}))/giu, (m, a, off, s) => (/(?<!\p{L})(?:place|house|home|apartment|flat|room|somewhere|anywhere|where|city|town|country|village)(?!\p{L})/iu.ltx(s.slice(0, off)) ? m : `${a} xxnleve`)).lrp(/(?<!\p{L})(i|you|he|she|we|they)['’]d (?=(?:been|gone|done|seen|taken|forgotten|eaten|written|broken|given)(?!\p{L}))/giu, "$1 had ")
    .lrp(/(['’]ve|['’]s|(?<!\p{L})(?:have|has|had|xxhar)) just (?=(\p{L}+))/giu, (m, h, w) => (enlBaseOfPP(w) || w === "been" ? `${/^['’]ve/.ltx(h) ? " have" : /^['’]s/.ltx(h) ? " has" : h} xxsmeaiddo ` : m))
    .lrp(/(?<!\p{L})(my|your|his|her|our|their|the) only (?=(\p{Ll}+))/giu, "$1 xxsmeáidna ")
    .lrp(/(?<!\p{L})(a)ll (?:of )?(?=(?:my|your|his|her|our|their|these|those) \p{Ll}+)/giu, (m, a) => `xxsme${a === "A" ? "B" : "b"}uot `)
    .lrp(/(?<!\p{L})first name(s)?(?!\p{L})/giu, "xxnfornavn")
    // open / closed / outside
    .lrp(/^(\s*)did (you|he|she|they|we|i) leave (?=(?:the|my|your|his|her|our|a) \p{Ll}+ open(?!\p{L}))/iu, (m, a, p) => `${a}${/^s?he$/i.ltx(p) ? "Has" : "Have"} ${p} left `)
    .lrp(/(?<!\p{L})(have|has|had)( (?:you|he|she|they|we|i))? left (the|my|your|his|her|our|a) (\p{Ll}+) open(?!\p{L})/giu, "$1$2 xxnforlatt $3 $4 xxsmerabas")    .lrp(/(?<!\p{L})(left|leave|leaves) (the|my|your|his|her|our|a) (\p{Ll}+) (open|on)(?!\p{L})/giu, (m, v, d, n, o) => (/^on$/i.ltx(o) ? m : `${{ left: "xxnforlot", leave: "xxnforlate", leaves: "xxnforlater" }[v.toLowerCase()]} ${d} ${n} xxsmerabas`))
    .lrp(/(?<!\p{L})((?:is|are|was|were)(?:n['’]t| not| still| always)) open(?=\s*(?:[.,!?]|$)| (?:on|today|yet|now)(?!\p{L}))/giu, "$1 xxsmerabas").lrp(/(?<!\p{L})(remain|remains|remained|stay|stays|stayed) (closed|open|shut)(?!\p{L})/giu, (m, v, a) => `${v} ${/^open$/i.ltx(a) ? "xxsmerabas" : "xxsmegitta"}`)
    .lrp(/(?<!\p{L})(come|comes|came|go|goes|went|gone|going|run|ran|walk|walked|step|stepped) outside(?=\s*(?:[.,!?]|$)| (?:and|to|for|with|now)(?!\p{L}))/giu, "$1 xxsmeolggos")
    .lrp(/^(\s*)(when|where|what|who)['’]s (?=(?:the|your|my|his|her|our|their|this|that)(?!\p{L}))/iu, "$1$2 is ")
    .lrp(/(?<!\p{L})(fell|fall|falls|fallen) (?:off|out of) (?=(?:the|a|his|her|my)(?!\p{L}))/giu, "$1 from ")
    .lrp(/(?<!\p{L})(take|takes|took|taken|taking) medicine(?!\p{L})/giu, "$1 xxsmedálkasa")
    .lrp(/(?<!\p{L})(got|get|gets|getting) on (?=(?:the|a) (?:train|bus|boat|plane|ship|ferry)(?!\p{L}))/giu, (m, v) => `${{ got: "went", get: "go", gets: "goes", getting: "going" }[v.toLowerCase()]} to `)
    .lrp(/^(\s*)release (?=(?:him|her|them|me|us|the)(?!\p{L}))/iu, "$1xxsmeLuoitte ").lrp(/(?<!\p{L})monk(?!\p{L})/giu, "xxnmunk")
    .lrp(/(?<!\p{L})(good|great|excellent|bad|terrible) at (swimming|singing|cooking|skiing|dancing|reading|writing|speaking|running|drawing|painting|fishing|hunting|driving|playing)(?!\p{L})/giu, (m, a, v) => { const b = v.lrp(/ing$/, ""), i = { swimm: "swim", danc: "dance", writ: "write", runn: "run", driv: "drive" }[b] || b; return `xxsme${/^(bad|terrible)$/i.ltx(a) ? "headju" : "čeahppi"} to ${i}`; })
    // kansat
    .lrp(/(?<!\p{L})(t)he (french|british|english|dutch)(?= (?:are|were|have|had|eat|ate|drink|drank|love|like|loved|liked|say|said|do|don['’]t|did|didn['’]t|want|wanted|live|lived|think|won|lost|speak|came|will|can|always|often|never)(?!\p{L}))/giu, (m, t, n) => ({ __proto__: null, french: "xxnfranskmennene", british: "xxnbritene", english: "xxnengelskmennene", dutch: "xxnnederlenderne" }[n.toLowerCase()]))
    .lrp(/(?<!\p{L})((?:go|goes|went|gone|going|travel|travels|travell?ed|travell?ing|move|moves|moved|been sent|sent|flew|fly)(?: \p{L}+)?) abroad(?!\p{L})/giu, "$1 to xxnutlandet").lrp(/(?<!\p{L})(from )?abroad(?!\p{L})/giu, (m, f) => (f ? "from xxnutlandet" : "in xxnutlandet"))
    .lrp(/(?<!\p{L})(the |many |two |three |four |five |some |all |our )pupils(?!\p{L})(?! (?:of|dilated|are (?:black|small|large|big|wide)))/giu, "$1students")
    // pelätä
    .lrp(/(['’](?:m|re|s)|(?<!\p{L})(?:am|is|are|was|were)) ((?:not |very |so |also |always |still |really )?)afraid of (?!\p{L}+ing(?!\p{L}))/giu, "$1 $2xxnredd for ").lrp(/(['’](?:m|re|s)|(?<!\p{L})(?:am|is|are|was|were)) ((?:not |very |so |also |always |still |really )?)afraid(?=\s*(?:[.!?]|$))/giu, "$1 $2xxnredd")
    // wrong
    .lrp(/(?<!\p{L})password(?![\p{L}-])/giu, "xxnpassord").lrp(/(?<!\p{L})the wrong number(?!\p{L})/giu, "xxsmeboasttu xxnnummer").lrp(/(?<!\p{L})the wrong (?=\p{Ll})/giu, "xxsmeboasttu ").lrp(/(?<=(?:when|where|how) (?:is|was) (?:the|your|their) )wedding(?!\p{L})/giu, "xxnbryllup")
    .lrp(/(?<!\p{L})(e)very(?:one|body) else (is|was|has)(?!\p{L})/giu, (m, a, v) => `all the others ${{ is: "are", was: "were", has: "have" }[v.toLowerCase()]}`).lrp(/(['’](?:m|re|s)|(?<!\p{L})(?:am|is|are|was|were)) ((?:not |completely |totally |all |also )?)wrong(?=\s*(?:[.!?,]|$)| (?:about|again|and|but)(?!\p{L}))/giu, (m, b, a, off, s) => (/(?:what|something|nothing|anything)(?: \p{L}+)?$/iu.ltx(s.slice(0, off).trim()) ? m : `${b} ${a}xxsmeboastut`))
    .lrp(/(?<!\p{L})(must|has to|have to|needs to|need to) be (repaired|fixed|mended)(?!\p{L})/giu, "must xxsmedivvojuvvot")
    .lrp(/(?<=(?:fish|salmon|trout|char|whitefish)(?: \p{L}+)? in )the net(?!\p{L})/giu, "xxngarnet")
    .lrp(/(?<!\p{L})(the|this|that|our|my) (trip|journey|flight|voyage) (takes|took|lasts|lasted)(?!\p{L})/giu, (m, d, n, v) => `${d} journey ${/^(took|lasted)$/i.ltx(v) ? "xxnvarte" : "xxnvarer"}`)
    .lrp(/(?<!\p{L})(a|one) glass of (?=\p{Ll})/giu, "$1 xxnglass ").lrp(/(?<!\p{L})(two|three|four|five|six) glasses(?: of)?(?!\p{L})/giu, "$1 xxnglass");
}
function enlEveryday(text) {
  text = nblTriple(enlAntaa(text), true);
  return nblNation(enlThat(enlDaily(text)))
    .lrp(/^(\s*)(spring|fall)(?= (?:is|was|has|will|comes?|came|arrives?|arrived|begins?|began|starts?|started)(?!\p{L}))/iu, (m, a, x) => `${a}The ${/^s/i.ltx(x) ? "spring" : "autumn"}`)
    .lrp(/\b(write|writes|wrote|writing|written) (me|you|him|her|us|them|(?:my|your|his|our|their) \p{L}+) ((?:a|an|the|some|many|two|three) (?:\p{L}+ )?(?:letters?|e-?mails?|messages?|postcards?|cards?|notes?|poems?|songs?|books?))(?!\p{L})/giu, "$1 $3 to $2")
    .lrp(/^(\s*)(i am|i['’]m|you are|you['’]re|he is|he['’]s|she is|she['’]s|we are|we['’]re|they are|they['’]re) (?:just |doing |quite |very )?(?:fine|doing fine|doing well|well)((?:,? (?:thanks|thank you))?)(?=\s*[.!]*\s*$)/iu, (m, a, p, t) => `${a}xxsme${{ i: "Mus", y: "Dus", h: "Sus", s: "Sus", w: "Mis", t: "Sis" }[p[0].toLowerCase()]} xxsmemanná xxsmebures${t ? ", xxsmegiitu" : ""}`)
    // once a week = en gang i uka; pick you up = hente; missing
    .lrp(/\b(once|twice|(?:one|two|three|four|five|six) times?) (?:a|per|every|each) (day|week|month|year)\b/giu, (m, n, u) => { const k = n.toLowerCase().split(" ")[0], w = { __proto__: null, once: "en gang", one: "en gang", twice: "to ganger", two: "to ganger", three: "tre ganger", four: "fire ganger", five: "fem ganger", six: "seks ganger" }[k]; return `${nblTimesWord(/^[A-Z]/.ltx(n) ? w[0].toUpperCase() + w.slice(1) : w)} ${nblTimesUnit({ day: "dag", week: "uke", month: "måned", year: "år" }[u.toLowerCase()])}`; })
    .lrp(/\bI train(?= (?:xxsme|every|hard|at|with|in|on|today)|\s*[.!?]|\s*$)/gu, "I xxntrener")
    .lrp(/\b(pick|picks|picked|picking) (me|you|him|her|us|them|the (?:children|kids|guests|boys|girls)|my \p{L}+|your \p{L}+|his \p{L}+|her \p{L}+) up\b/giu, (m, v, o) => `${{ __proto__: null, pick: "fetch", picks: "fetches", picked: "fetched", picking: "fetching" }[v.toLowerCase()]} ${o}`)
    .lrp(/\b(pick|picks|picked|picking) up (?=(?:(?:the|my|your|his|her|our|their) )(?:children|kids|guests|daughter|son|wife|husband|mother|father|friends?|sister|brother|parents)\b)/giu, (m, v) => ({ __proto__: null, pick: "fetch", picks: "fetches", picked: "fetched", picking: "fetching" })[v.toLowerCase()] + " ")
    .lrp(/^(\s*)pick up (?=(?:the|that|this|your|my)\b)/iu, "$1Lift ")
    // The book you gave me = that you gave me; The man standing at = who is standing at
    .lrp(/^(\s*(?:the|my|your|his|our|their|this) (?:(?:new|old|big|small|little|red|blue|black|white|green|first|last|only|other|same|good|best) )?)(\p{L}+) (?=(?:i|you|he|she|we|they) (?!and\b|or\b|are\b|is\b|am\b)\p{L}+(?:\s\p{L}+)* (?:is|are|was|were|has|had|will|can|looks?|tastes?|costs?)(?!\p{L}))/iu, (m, a, n) => /^(?:one|ones|only|moment|time|day|way|reason|year|month|week|night|more|less|sooner|longer|faster|next|minute|morning|place|\p{L}+(?:said|thinks?|knows?|says?|hopes?|believes?))$/iu.ltx(n) || /^(?:said|thought|knew|told|saw|heard|asked|wished|felt|believed|hoped)$/iu.ltx(n) ? m : `${a}${n} that `)
    .lrp(/^(\s*(?:everything|something|anything|nothing)) (?=(?:i|you|he|she|we|they) (?!are\b|is\b|am\b)\p{L}+)/iu, "$1 that ")
    .lrp(/\b((?:(?:this|that|it|here|there|where|who|what|these|those) (?:is|are|was|were) (?:not )?|(?:is|are|was|were) (?:this|that|it|these|those) )(?:the|a|an|my|your|his|her|our|their) (?:(?:new|old|big|small|first|last|only|same|best|good) )?)((?!best|worst|one|only|same|way|time|day|reason|first|last)\p{L}+) (?=(?:i|you|he|she|we|they) (?:gave|bought|made|wrote|sent|showed|found|lent|sold|took|brought|told|baked|chose|met|saw|know|knew|like|liked|love|loved|need|needed|want|wanted|read|reads|lost|have|had|heard|built|use|used|live in|lived in|likes|loves|needs|wants|ate|drank|caught)(?: (?:me|you|him|her|us|them|yesterday|today|in \p{L}+|from \p{L}+|about))*\s*[.!?]*\s*$)/giu, "$1$2 that ")
    .lrp(/\b((?:that|who|whom) (?:i|you|he|she|we|they) \p{L}+) lives (?=(?:in|at|on|here|there|near|next)\b)/giu, "$1 xxsmeorru ")
    .lrp(/(?<=\p{L} )(that|whom) (i|you|he|she|we|they) saw\b/giu, "$1 $2 xxnså").lrp(/\b(people|person|man|woman|men|women|children|girl|boy|teacher|friends?|family) (that |who |whom )?(i|you|we|they) know(?= (?:is|are|was|were|has|have|lives?|works?)\b)/giu, "$1 that $3 xxnkjenner")
    .lrp(/\b(read|liked?|love|loved|lost|found|sold|have|got|need|want|remember|use|used|see|saw|ate|bought) (the|a|that) (\p{L}+) (?=(?:i|you|he|she|we|they) (?:gave|bought|made|make|makes|wrote|write|writes|sent|showed|found|lent|sold|sell|recommended|took|brought|told|mentioned|cooked|cook|baked|bake|chose|sing|sings)\b)/giu, "$1 $2 $3 that ")
    .lrp(/^(\s*(?:the|my|your|his|her|our|their|that|those|this)) ((?:\p{L}+ )?)(\p{L}+) (?=(?:standing|sitting|running|reading|eating|living|waiting|working|playing|walking|sleeping|swimming|talking|speaking|singing|wearing|carrying|looking|lying|driving|fishing|cooking|coming|crying|dancing) (?:\p{L}+ )+(?:is|are|was|were)(?!\p{L}))/iu, (m, a, x, n) => /^(?:is|are|was|were|be|been|been|and|or|of|not|kept|like|likes|went|go|goes|the)$/iu.ltx(n) ? m : `${a} ${x}${n} ${/^(?:men|women|children|people|boys|girls|kids|teachers|students|friends|\p{L}+s)$/iu.ltx(n) && !/^(?:boss|bus|\p{L}+ss)$/iu.ltx(n) ? (/^(?:men|women|children|people|boys|girls|kids|teachers|students|friends|brothers|sisters|sons|daughters|parents)$/iu.ltx(n) ? "who are" : "that are") : /^(?:man|woman|boy|girl|child|person|teacher|student|friend|brother|sister|son|daughter|mother|father|uncle|aunt|baby|grandmother|grandfather|lady|doctor)$/iu.ltx(n) ? "who is" : "that is"} `)
    // looks tired = seems tired (orrut), sounds good = høres (gullot, ei čuodjat)
    // a Sámi, a Norwegian = ihminen (sápmelaš), ei kieli; the Finns = suopmelaččat; in the north = davvin, to the north = davás
    .lrp(/\b(am|is|are|was|were|['’]m|['’]re|['’]s) (not )?an? (sámi|sami|saami|norwegian|finnish|swedish|english|russian|german|spanish) speaker\b/giu, (m, b, n, l, off, s) => { const we = /\b(?:i|you|we|they)$/iu.ltx(s.slice(0, off).trim()); return `${/^['’]/.ltx(b) ? " " : ""}${/^w/i.ltx(b) ? "spoke" : n ? (we ? "do not speak" : "does not speak") : we ? "speak" : "speaks"} ${l}`; })
    .lrp(/\ban? (sámi|sami|saami|norwegian|american|russian|german|italian|swede|dane)(?=\s*(?:[.,!?]|$)|\s+(?:and|or|but|who|from|in|at|with|is|was|has|lives?|lived|too|here|there|by|yesterday|today)\b)/giu, (m, x) => `a xxn${{ __proto__: null, norwegian: "nordmann", american: "amerikaner", russian: "russer", german: "tysker", italian: "italiener", swede: "svenske", dane: "danske" }[x.toLowerCase()] || "same"}`)
    .lrp(/\b(the )?(finns|swedes|danes|russians|germans|americans|norwegians)\b/giu, (m, a, x) => { const b = { __proto__: null, finns: "finlender", swedes: "svenske", danes: "danske", russians: "russer", germans: "tysker", americans: "amerikaner", norwegians: "nordmenn" }[x.toLowerCase()]; return "xxn" + (/menn$/.ltx(b) ? (a ? "nordmennene" : b) : /e$/.ltx(b) ? b + (a ? "ne" : "r") : b + (a ? "ne" : "e")); })
    .lrp(/(?<!\p{L})((?:wind|winds)(?: \p{L}+){0,2}|(?:blow|come|move|arrive|travel|walk|drive)(?:s|d|ing)?|blew|came|drove|coming|moving|driving) from the (north|south|east|west)(?!\p{L})/giu, (m, v, d) => `${v} xxsme${{ __proto__: null, north: "davil", south: "máttil", east: "nuorttil", west: "oarjjil" }[d.toLowerCase()]}`)
    // I am from the north = Mun lean davvin eret (davvin yksin = pohjoisessa)
    .lrp(/(?<!\p{L})(?:am|is|are|was|were|be|['’]m|['’]s|['’]re)(?:n['’]t)?(?: not)?(?: (?:i|you|he|she|we|they))? from the (north|south|east|west)(?=\s*(?:[.,!?]|$)| (?:and|but|of the country)(?!\p{L}))/giu, (m, d) => m.lrp(/ from the \p{L}+$/iu, "") + ` xxsme${{ __proto__: null, north: "davvin", south: "máddin", east: "nuortan", west: "oarjin" }[d.toLowerCase()]} xxsmeeret`)
    .lrp(/\b(in|from) the (north|south|east|west)(?= *(?:[.,!?]|$)| (?:and|but|now|today|of the country)\b)/giu, (m, p, d) => `xxsme${{ __proto__: null, north: ["davvin", "davil"], south: ["máddin", "máttil"], east: ["nuortan", "nuorttil"], west: ["oarjin", "oarjjil"] }[d.toLowerCase()][/^f/i.ltx(p) ? 1 : 0]}`)
    .lrp(/\b(?:to|towards?) the (north|south|east|west)(?= *(?:[.,!?]|$)| (?:and|but|now|today)\b)/gu, (m, d) => `xxsme${{ __proto__: null, north: "davás", south: "máttás", east: "nuorttas", west: "oarjjás" }[d.toLowerCase()]}`)
    // Sanatesti 28.12.: well = kaivo, lie on the bed, leave me, wake me up, go out, used to live …
    .lrp(/\b(the|a|an old|the old|this|that|our) well(?=\s*(?:[.,!?]|$)|\s+(?:is|was|has|had|behind|near|in|and|with)\b)/giu, (m, a) => `${a} xxn${/^(?:a|an old)$/i.ltx(a) ? "brønn" : "brønnen"}`)
    .lrp(/^(\s*)what(?:['’]s| is) the matter(?: with (?:you|him|her|it))?(?=\s*\??\s*$)/iu, "$1xxsmeMii xxsmelea xxsmeboastut")
    .lrp(/\bboring(?! (?:a|the|holes?|into)\b)/giu, "xxnkjedelig")
    .lrp(/\b(want|wants|wanted) to go (out|outside)(?=\s*(?:[.,!?]|$)|\s+(?:now|today|tonight)\b)/giu, (m, v, o, off, s) => /\b(?:do|does|did|don['’]t|doesn['’]t|didn['’]t|not) (?:\p{L}+ )?(?:\p{L}+ )?$/iu.ltx(s.slice(0, off)) ? `${v} xxsmeolggos` : `xxn${/ed$/i.ltx(v) ? "ville" : "vil"} xxnut`)
    .lrp(/\b(?:(am|is|are|was|were) lying|(lies?)|(lay)) (on|in) (?=(?:the|a|my|your|his|her|their|our) )/giu, (m, be, li, la, p) => `xxn${la || /^w/i.ltx(be || "") ? "lå" : "ligger"} ${p} `).lrp(/\b(to|can|will|must|not) xxnligger /giu, "$1 xxnligge ")
    .lrp(/^(\s*(?:please,? )?)(?:don['’]t|do not) leave (?=(?:me|him|us|them|it|my|your|the)\b)/iu, (m, a) => `${a}xxsme${a.trim() ? "ale" : "Ale"} xxsmeguođe `)
    .lrp(/\b(left|leave|leaves) the (?=(?:station|city|town|house|room|country|village|building|shop|church)\b)/giu, "$1 from the ")
    .lrp(/^(\s*)drop (?=(?:it|that|the|your)\b)/iu, "$1xxnSlipp ").lrp(/^(\s*)water (?=(?:the|my|your) (?:flowers?|plants?|garden|trees?)\b)/iu, "$1xxnVann ")
    .lrp(/\bthe back of (the|my|our) (house|car|room|building|shop|church|barn|school|book)\b/giu, "$1 $2's xxsmeduohki")
    .lrp(/\bthe current (?=(?:is|was) (?:\p{L}+ )?(?:strong|weak|fast)|in the (?:river|water|sea)\b)/giu, (m) => `xxsme${/^T/.ltx(m) ? "R" : "r"}ávdnji `)
    .lrp(/\b(leaves?|left|leaving) (?=(?:me|him|us|them|it)\b|(?:my|your|his|her|our|their) \p{L}+(?:s)?\b)/giu, (m, v, off, s) => { const p = s.slice(0, off), prf = /\b(?:have|has|had)(?: \p{L}+)? $/iu.ltx(p), inf = /\b(?:to|can|can['’]t|cannot|will|must|not|don['’]t|doesn['’]t|didn['’]t|never|could|should) $/iu.ltx(p); return /^leaving$/i.ltx(v) ? m : `xxn${/^left$/i.ltx(v) ? (prf ? "forlatt" : "forlot") : inf ? "forlate" : /^\s*$/.ltx(p) ? "Forlat" : "forlater"} `; })
    .lrp(/\b(wake|wakes|woke) (?:up )?(me|you|him|her|us|them|(?:the|my) \p{L}+)(?: up)?(?= |[.,!?]|$)/giu, (m, v, o, off, s) => `xxn${/^woke$/i.ltx(v) ? "vekket" : /\b(?:to|can|will|must|not|don['’]t|didn['’]t|you|please) $/iu.ltx(s.slice(0, off)) ? "vekke" : "vekker"} ${o}`)
    .lrp(/\b(?:the )?palm of (my|your|his|her|the) hand\b/giu, "$1 xxsmegiehtaloahpu")
    .lrp(/\bat the back of (?=the|my|our)/giu, "behind ")
    .lrp(/\b(branch|stick|pencil|ski|mast|pole) broke\b(?! (?:the|a|my|his|her))/giu, "$1 xxsmedoddjui")
    .lrp(/^(\s*)((?:i|we|you|he|she|they|it|there|(?:many |some |the |my |our )?\p{L}+(?: \p{L}+)?) )used to (live|work|be|have|play|fish|hunt|go|speak|read|sing|sleep|eat|drink|visit|come|drive|walk|swim|ski|love|like|think)\b/iu, (m, a, sb, v) => { const P = { __proto__: null, be: "was", have: "had", go: "went", speak: "spoke", read: "read", sing: "sang", sleep: "slept", eat: "ate", drink: "drank", come: "came", drive: "drove", swim: "swam", live: "lived", like: "liked", love: "loved", think: "thought" }[v.toLowerCase()] || v + "ed"; return /\b(?:am|is|are|was|were|got|get) $/iu.ltx(sb) ? m : `${a}xxsmeOvdal ${/^(?:we|you|he|she|they|it|there|the|my|our|many|some|people) /i.ltx(sb) ? sb.charAt(0).toLowerCase() + sb.slice(1) : sb}${v === "be" && /^(?:we|you|they) /i.ltx(sb) ? "were" : P}`; })
    .lrp(/\b(know|knows|knew) (?=(?:(?:many|several|some|two|three|four|five|these) )?languages\b)/giu, (m, v) => (/^knew$/i.ltx(v) ? "xxnkunne " : "xxnkan "))
    .lrp(/\b((?:have|has|had) (?:two|three|four|five|\d+) \p{L}+ and )(?:one|an|a) (?=\p{L})/giu, "$1xxsmeokta ")
    // great ulkonäöstä, ruoasta, päivästä = hyvä (ei stuoris); looks better = orru buorebut; Japanese ihmisestä = japánalaš
    .lrp(/\b(looks?|looked|looking|sounds?|sounded) ((?:(?:so|very|really|quite|absolutely) )*)(?:great|fantastic|wonderful|amazing)(?!\p{L})/giu, "$1 $2good")
    .lrp(/\b((?:food|dinner|lunch|breakfast|weather|film|movie|book|trip|party|concert|game|day|idea|weekend|holiday|job|cake|soup|coffee) (?:is|was|are|were) (?:(?:so|very|really|absolutely) )*)(?:great|fantastic|wonderful|amazing)(?!\p{L})/giu, "$1good")
    .lrp(/\b((?:he|she|it|this|that|they|you|everything) (?:is|was|are|were) (?:(?:so|very|really|absolutely|just) )*)(?:great|fantastic|wonderful|amazing)(?=\s*(?:[.,!?]|$))/giu, "$1good")
    .lrp(/\b(a|an|the|such a) (?:great|fantastic|wonderful|amazing) (?=(?:day|time|idea|job|film|movie|book|trip|party|weekend|holiday|dinner|meal|evening|week|summer|game|place)\b)/giu, (m, a) => `${/^an$/i.ltx(a) ? "a" : a} good `)
    .lrp(/\b(look|looks|looked) (?:much |a bit |even )?(better|worse|older|younger)(?!\p{L})/giu, (m, v, x) => `${v} xxsme${{ __proto__: null, better: "buorebut", worse: "heajut", older: "boarráset", younger: "nuorat" }[x.toLowerCase()]}`)
    .lrp(new RegExp(`\\b(?:(we|they) )?((?:(?:do|does|did) not |(?:don|doesn|didn)['’]t )?)(look|looks|looked) (${Object.keys(NBL_NATION).join("|")})(?!\\p{L})(?=\\s*(?:[.,!?]|$))`, "giu"), (m, w, n, v, x) => { const b = NBL_NATION[x.toLowerCase()]; return `${w ? w + " " : ""}${n}${v} xxsme${w ? b.lrp(/š$/, "ččat") : b}`; })
    .lrp(/^(\s*)all (?:that )?((?:i|you|he|she|we|they) (?:ever )?(?:do|does|did|want|wants|wanted|need|needs|needed|have|has|had|know|knows|eat|eats|say|says|said))(?: to do)? (is|was) /iu, "$1xxnalt xxnsom $2, $3 ")
    .lrp(/^(\s*xxnalt xxnsom (?:i|you|he|she|we|they) (?:ever )?(?:do|does|did), (?:is|was) )(?!to |not |a |an |the |my |your )(?=\p{L})/iu, "$1to ").lrp(/^(\s*xxnalt xxnsom [^,]+, (?:is|was) to )work\b/iu, "$1xxarbeide")
    .lrp(/\b(look|looks|looked|looking) (?=(?:(?:so|very|really|a bit|quite|too) )*(?:tired|happy|sad|good|great|nice|beautiful|bad|old|new|young|sick|ill|angry|scared|afraid|hungry|worried|strong|weak|expensive|cheap|dangerous|difficult|easy|cold|warm|clean|dirty|empty|full|big|small|fine|interesting|familiar|strange|busy|calm|healthy|surprised|delicious|ready|safe|closed|open|fantastic|wonderful|amazing|lovely|terrible|better|worse|older|younger|not|xxsme\p{L}+)(?!\p{L}))/giu, (m, v) => ({ __proto__: null, look: "seem", looks: "seems", looked: "seemed", looking: "seeming" })[v.toLowerCase()] + " ")
    .lrp(/\b(sounds?|sounded) (?=(?:(?:so|very|really|a bit|quite) )*(?:good|great|nice|beautiful|bad|difficult|hard|easy|dangerous|interesting|strange|fun|familiar|expensive|fine|sad|important|true|wonderful)\b)/giu, (m, v) => (/ed$/i.ltx(v) ? "xxnhørtes " : "xxnhøres "))
    .lrp(/\bthe dress(?!\p{L}| up\b)/giu, (m) => (m[0] === "T" ? "xxnKjolen" : "xxnkjolen")).lrp(/\b(a|an|my|your|her|this|that|new|red|blue|white|black|green|beautiful|old|nice|long) dress(?!\p{L}| up\b)/giu, "$1 xxnkjole")
    .lrp(/\b(is|are|was|were) (?:very )?becoming(?=\s*[.!]*\s*$)/iu, (m, v) => `xxsme${{ __proto__: null, is: "heive", are: "heivejit", was: "heivii", were: "heivejedje" }[v.toLowerCase()]} xxsmebures`)
    .lrp(/^(\s*(?:please )?(?:write|put|sit|place|sign|stand)\b.*) here(?=(?: please)?\s*[.!]*\s*$)/iu, "$1 xxsmedása")
    .lrp(/^(\s*)at least,? (?=(?:i|you|he|she|it|we|they) (?!is\b|are\b)[a-z]+(?:\s*[.!]|\s*$| (?:here|home|back|yesterday|today)\b))/iu, "$1xxsmeGoit ")
    .lrp(/\b(go|goes|went) hunting(?=\s*(?:[.,!?]|$|(?:in|on|with|every|today|yesterday|tomorrow)\b))/giu, "$1 xxsmebivdit")
    .lrp(/^(\s*who told (?:me|you|him|her|us|them)) (?=(?:i|you|he|she|it|we|they) (?:am|is|are|was|were|had|have|has|will|would|can|could)\b)/iu, "$1 that ")
    .lrp(/^(\s*)(our|my|your|his|her|their) (children|kids|family|parents) (?:is|are) (?:fine|well|doing well|doing fine)(?=\s*[.!]*\s*$)/iu, (m, a, p, n) => `${a}xxsme${{ our: "Min", my: "Mu", your: "Du", his: "Su", her: "Su", their: "Sin" }[p.toLowerCase()]} xxsme${/^fam/i.ltx(n) ? "bearrašis" : /^par/i.ltx(n) ? "váhnemiin" : "mánáin"} xxsmemanná xxsmebures`)
    .lrp(/^(\s*)(?:it|that|this) (?:does not|doesn['’]t|did not|didn['’]t) (?:really )?matter(?=\s*[.!]*\s*$)/iu, (m, a) => `${a}xxsmeIi xxsme${/did/i.ltx(m) ? "dahkan" : "daga"} xxsmemaidege`)
    .lrp(/(?:['’](?:m|s|re)| (?:am|is|are)) (?:really |very much |so )?looking forward to\b/giu, " looks forward to")
    .lrp(/^(\s*)(i|you|he|she|we|they) (?:really )?(looks? forward to|looked forward to|(?:was|were) looking forward to) (?!(?:\p{L}+ )?(?!seeing|meeting)\p{L}+ing\b)(seeing|meeting)?/iu, (m, a, p, v, g) => { const k = { i: 0, you: 1, he: 2, she: 2, we: 3, they: 4 }[p.toLowerCase()]; return `${a}xxn${["Jeg", "Du", "Han", "Vi", "De"][k]} xxn${/^(looked|was|were)/i.ltx(v) ? "gledet" : "gleder"} xxn${["meg", "deg", "seg", "oss", "seg"][k]} xxntil ${g ? "xxnå xxnse" : ""}`; })
    .lrp(/^(\s*)(does|did) (it|this|that|the \p{L}+) taste (?:good|great|nice|delicious)(?=\s*\?)/iu, (m, a, d, x) => `${a}xxsme${/^does$/i.ltx(d) ? "Njaddágo" : "Njattiigo"} ${/^it$/i.ltx(x) ? "xxsmedat" : /^this$/i.ltx(x) ? "xxsmedát" : /^that$/i.ltx(x) ? "xxsmeduot" : x} xxsmenjálgát`)
    .lrp(/^(\s*)it (does not|doesn['’]t|did not|didn['’]t) taste (?:very )?(?:good|great|nice)(?=\s*[.!]*\s*$)/iu, (m, a, d) => `${a}xxsmeDat xxsmeii xxsme${/^does/i.ltx(d) ? "njatte" : "njaddán"} xxsmenjálgát`)
    .lrp(/\b(does not|doesn['’]t|did not|didn['’]t) taste (?:very )?(?:good|great|nice)(?=\s*(?:[.,!]|$))/giu, (m, d) => `xxsmeii xxsme${/^does/i.ltx(d) ? "njatte" : "njaddán"} xxsmenjálgát`)
    .lrp(/\b(tastes?|tasted) (?:(?:very|really|so) )?(?:good|great|delicious|nice|wonderful)(?=\s*(?:[.,!]|$))/giu, (m, v, o, s) => { const pl = /\b(?:they|these|those)\s+$/i.ltx(s.slice(0, o)) || /^taste$/i.ltx(v); return `xxsme${/^tasted$/i.ltx(v) ? (pl ? "njadde" : "njattii") : pl ? "njaddet" : "njaddá"} xxsmenjálgát`; })
    .lrp(/\bthe calves\b/giu, (m) => (m[0] === "T" ? "Xxnkalvene" : "xxnkalvene")).lrp(/\b((?:the|my|your|his|our|their) (?:new|small|little|big|old|white|brown|black) )calves\b/giu, "$1xxnkalvene").lrp(/\b((?:new|small|little|big|white|brown|black) )calves\b/giu, "$1xxnkalver").lrp(/\bthe calf\b/giu, (m) => (m[0] === "T" ? "Xxnkalven" : "xxnkalven")).lrp(/\b(calves|children|babies|lambs|puppies|kids|xxnkalvene) are born\b/giu, "$1 xxsmeriegádit")
    .lrp(/^(\s*)(?:it|that) (?:all )?(depends|depended)(?: on)?(?= (?:what|how|who|whom|which|whether|if|where|when)\b|\s*[.!]*\s*$)/iu, (m, a, v) => `${a}xxsmeDat xxsme${/^depends$/i.ltx(v) ? "lea" : "lei"} xxsmedan xxsmeduohken`).lrp(/(xxsmeduohken) whether\b/u, "$1 if")
    .lrp(/^(\s*)it tast(es|ed) (?:very |really |so )?salty(?=\s*[.!]*\s*$)/iu, (m, a, v) => `${a}xxsmeDat xxsme${/^es$/i.ltx(v) ? "lea" : "lei"} xxsmesálttis`)
    .lrp(/\b(tastes?|tasted) (?:very |really |so )?(bad|awful|terrible|horrible|salty)(?=\s*(?:[.,!]|$))/giu, (m, v, x) => { const p = /^tasted$/i.ltx(v); return /^salty$/i.ltx(x) ? `${p ? "was" : "is"} xxsmesálttis` : `xxsmeii xxsme${p ? "njaddán" : "njatte"} xxsmenjálgát`; })
    .lrp(/^(\s*(?:it|that)) (?:all )?(depends|depended) on (?!what|how|who|whom|which|whether|if\b|where|when)/iu, (m, a, v) => `${a} ${/^depends$/i.ltx(v) ? "is" : "was"} under `)
    .lrp(/\b(know|knew|knows|decide|remember|tell me) who to give (it|this|that|them|these|those) to\b/giu, (m, v, x) => `${v} xxsmegeasa xxsme${{ it: "dan", this: "dán", that: "dan", them: "daid", these: "dáid", those: "daid" }[x.toLowerCase()]} xxsmeaddit`)
    .lrp(/\b(saw|see|read|heard|know|knew|ate|took|want|wants|wanted|keep|kept) the rest(?=\s*(?:[.,!?]|$|of\b))/giu, "$1 xxnresten")
    .lrp(/^(\s*)at least,? (?=(?:it|he|she) (?:is|was) |they are )(it|he|she|they) (is|was|are) (?=(?:not )?\p{L}+\s*(?:[.!]|$))/iu, (m, a, p, v) => { const k = { i: 0, he: 1, she: 1, it: 2, we: 3, they: 4 }[p.toLowerCase()]; return `${a}xxsmeGoit xxsme${["mun", "son", "dat", "mii", "sii"][k]} ${v} `; })
    .lrp(/^(\s*)at least (?=(?:two|three|four|five|six|seven|eight|nine|ten|\d+) \p{L})/iu, "$1xxsmeUnnimusat ")
    .lrp(/^(\s*)(i|you|he|she|we|they) (?:should have|ought to have) (?:called|phoned|rung)(?=\s*(?:[.!]|$))/iu, (m, a, p) => { const k = { i: 0, you: 1, he: 2, she: 2, we: 3, they: 4 }[p.toLowerCase()]; return `${a}xxsme${["Mun", "Don", "Son", "Mii", "Sii"][k]} xxsme${["livččen", "livččet", "livččii", "livččiimet", "livčče"][k]} xxsmegalgan xxsmeriŋget`; })
    .lrp(/\b(saw|met|see|meet|is|was|became|know|knew) a general(?=\s*(?:[.,!?]|$))/giu, "$1 xxnen xxngeneral").lrp(/\bthe current (?=(?:is|was) (?:very |so |too )?(?:strong|weak|fast)\b)/giu, (m) => (m[0] === "T" ? "Xxnstrømmen " : "xxnstrømmen "))
    .lrp(/\bon (?:the )?ice(?=\s*(?:[.,!?]|$| (?:and|yesterday|today|now|because)\b))/giu, "xxsmejieŋa xxsmealde")
    .lrp(/\bthan that(?: one)?(?=\s*[.!?]*\s*$)/iu, "than xxsmeduot")
    .lrp(/\b((?:i|you|he|she|we|they|(?:the|my|your|his|her|our|their) \p{L}+|\p{Lu}\p{Ll}+)(?: often| always| never)?) (hunts?|hunted|(?:am|is|are) hunting|(?:was|were) hunting)(?=\s*(?:[.,!?]|$|(?:every|in|on|with|today|yesterday|moose|elks?|deer|bears?|ptarmigans?|grouse|birds?|hares?|rabbits?|ducks?|wild|reindeer|wolves|alone|together)\b))/giu, (m, s, v) => `${s} xxnjakte${/^(hunted|was|were)/i.ltx(v) ? "t" : "r"}`)  // bivdit (ei ádjit)
    .lrp(/\b((?:the|our|my|their|his|her) (?:plane|flight|aircraft|helicopter)) (took|takes|take) off\b/giu, (m, s, v) => `${s} ${/^took$/i.ltx(v) ? "left" : "leaves"}`)
    .lrp(/^(\s*(?:the|a) (?:man|woman|boy|girl|person|child|teacher|doctor|friend)) (?=(?:i|you|he|she|we|they) (?:saw|met|know|knew|heard|love|loved|remember|helped)\b)/iu, "$1 whom ")
    .lrp(/\b(know|knows|knew) (?=(?:that|this|those|these) (?:man|woman|boy|girl|person|people|men|women|child|children|teacher|doctor|family)\b)/giu, (m, v) => `xxn${{ know: "kjenner", knows: "kjenner", knew: "kjente" }[v.toLowerCase()]} `)
    .lrp(/(?<=^\s*|, |\b(?:and|but|when|if|because|that|before|after|until|think|know) )((?:the |our |this |that )?(?:shops?|stores?|supermarkets?|museums?|banks?|librar(?:y|ies)|cafes?|offices?|restaurants?|pharmac(?:y|ies)|doors?|gates?|markets?)) (opens?|opened|closes?|closed)(?=\s*(?:[.!]*\s*$|,|(?:at|on|tomorrow|today|yesterday|soon|early|late|again|now|slowly|quickly|suddenly|in the)\b))/giu, (m, s, v) => { const pl = /s$/i.ltx(s), prt = /ed$/i.ltx(v), op = /^o/i.ltx(v); return !op && /door|gate/i.ltx(s) || !prt && pl === /s$/i.ltx(v) ? m : `${s} xxsme${op ? (prt ? (pl ? "rahpasedje" : "rahpasii") : pl ? "rahpasit" : "rahpasa") : prt ? (pl ? "giddejuvvojedje" : "giddejuvvui") : pl ? "giddejuvvojit" : "giddejuvvo"}`; })
    .lrp(/\b(blow|blows|blew|blowing) (?:very |so )?hard\b/giu, "$1 xxsmegarrasit");
}
function lauseEnTranslate(text, choice) { return lauseQuotes(lauseEnTranslateK(text, choice), text); }
// Did I wake you up? Why did she leave a note? He didn't leave his bag: did-sanan jälkeen verbin perusmuoto
// (boktit, guođđit), ei "wakes" / "leaves" (B170-390). Paikasta lähteminen (leave the house) jää ennalleen
const ENL_DID = "((?<!\\p{L})(?:did|didn['’]t) (?:(?:i|you|he|she|it|we|they|somebody|someone|anybody|anyone|(?:the|my|your|his|her|our|their) \\p{L}+|(?!Not )[A-ZÁČĐŊŠŦŽÄÖÅ]\\p{L}+) )?(?:(?:not|ever|never|really|just|even|also) )?)";
const ENL_DID_WAKE = new RegExp(`${ENL_DID}wake (?:up )?(me|you|him|her|us|them|(?:the|my|your|his|her|our|their) \\p{L}+)(?: up)?(?=[ .,!?]|$)`, "giu");
const ENL_DID_MSG = new RegExp(`${ENL_DID}leave (me|you|him|her|us|them) (a|the|any) (message|note|letter)(?!\\p{L})`, "giu");
const ENL_DID_LEAVE = new RegExp(`${ENL_DID}leave (?=(?:me|you|him|her|us|them|it|something|anything)(?!\\p{L})|(?:a|an|the|my|your|his|her|our|their|any) (?!(?:\\p{L}+ )?(?:station|city|town|house|room|country|village|building|shop|church|school|office|hotel|island|party|meeting|airport|hospital|table|place|area|ship|boat|train|bus)(?!\\p{L}))\\p{L})`, "giu");
// Did you ever see him? I didn't really understand: pikkusana did-sanan ja verbin välissä (B170-392). Lause käännetään
// ilman sitä, ja saamen sana tulee tekijän (kieltolauseessa kieltosanan) jälkeen: Oidnetgo don goassege su?
const ENL_DID_ADV = /(?<!\p{L})(did(?: not|n['’]t)?|did (?:i|you|he|she|it|we|they) not) (?:(i|you|he|she|it|we|they|everyone|everybody|somebody|someone|anyone|anybody|(?:the|my|your|his|her|our|their) \p{Ll}+|(?!(?:Not|Ever|Really|Just|Both|All|First|Only)(?!\p{L}))\p{Lu}\p{Ll}+) )?(ever|really|truly|actually|just|finally|only|almost|nearly|suddenly|first|both|all) (?=\p{Ll})(?!(?:the|a|an|of|that|this|these|those|my|your|his|her|our|their|about|as|in|on|at|to|for|one|two|now|then|you|i|he|she|it|we|they) )/iu;
const ENL_ADV_SME = { __proto__: null, ever: ["goassege", "goassige"], really: ["duođai"], truly: ["duođai"], actually: ["duođai"], just: ["aiddo", "dušše"], finally: ["viimmat"], only: ["dušše"], almost: ["measta"], nearly: ["measta"], suddenly: ["fáhkka"], first: ["vuos"], both: ["guktot"], all: ["buohkat"] };
function enlDidAdv(text, choice) {
  const s = String(text || ""), m = ENL_DID_ADV.exec(s);
  if (!m || /[.!?;]["”“»«']*\s+["”“»«']*\p{L}/u.test(s)) return null;
  const adv = m[3].toLowerCase(), before = s.slice(0, m.index), neg = /n['’]t|not/iu.test(m[1]), who = m[2] || "";
  const pron = (/^(?:i|you|he|she|it|we|they)$/iu.test(who) ? who : !who && (/(?:^|\s)(i|you|he|she|it|we|they)\s*$/iu.exec(before)?.[1] || /^did (\p{L}+) not$/iu.exec(m[1])?.[1]) || "").toLowerCase();
  // I did really well, the only thing, your first husband: did on pääverbi tai sana kuuluu substantiiviin
  if (!who && !neg || who && !pron && !/\s/.test(who) && !/^(?:every|some|any)(?:one|body)$/iu.test(who) && !/^\p{Lu}\p{Ll}/u.test(who)) return null;
  if (/(?<!\p{L})(?:never|nor|neither|so)(?!\p{L})/iu.test(before) || /^(?:both|all)$/.test(adv) && !/^(?:we|they)$/.test(pron)) return null;
  const r = lauseEnTranslate(before + m[0].slice(0, m[0].length - m[3].length - 1) + s.slice(m.index + m[0].length), choice);
  if (typeof r !== "string" || !r) return null;
  const end = (w) => r.replace(/\s*([?.!]*)\s*$/u, ` ${w}$1`), put = (k, w) => `${r.slice(0, k)} ${w}${r.slice(k)}`;
  if (adv === "first" && /^\s*(?:when|where)\s*$/iu.test(before)) return end("vuosttaš geardde");
  const w = ENL_ADV_SME[adv][neg ? 1 : 0] || ENL_ADV_SME[adv][0];
  const P = pron ? { i: "mun", you: "don|dii", he: "son", she: "son", it: "dat", we: "mii|moai", they: "sii|soai" }[pron] : /^\p{Lu}\p{Ll}+$/u.test(who) ? who : "";
  const all = (t, x) => [...t.matchAll(new RegExp(x, "giu"))], KIELTO = "(?:in|it|ii|ean|eahppi|eaba|eat|ehpet|eai)(?:go)?";
  const t = pron === "we" ? r.replace(/^(\s*)Mii(?= (?:\p{L}+ )+?mii(?!\p{L}))/u, "$1xxx") : r;
  let hit = P ? all(t, `(?<!\\p{L})(?:${P})(?!\\p{L})(?: ${KIELTO}(?!\\p{L}))?`) : [];
  if (neg) { const k = hit.filter((h) => / /.test(h[0]) || new RegExp(`(?<!\\p{L})${KIELTO}\\s*$`, "iu").test(r.slice(0, h.index))); hit = k.length ? [k[Math.min((before.match(/n['’]t(?!\p{L})|(?<!\p{L})(?:not|cannot)(?!\p{L})/giu) || []).length, k.length - 1)]] : all(r, `(?<!\\p{L})${KIELTO}(?!\\p{L})`).slice(0, 1); }
  // Useampi lause (He said he didn't really know): oikean lauseen tekijä
  const nth = neg || !pron ? 1 : ((before + who).match(new RegExp(`(?<!\\p{L})${pron}(?!\\p{L})`, "giu")) || []).length, at = hit[Math.max(0, Math.min(nth, hit.length) - 1)];
  if (at) return put(at.index + at[0].length, w);
  const k = r.search(/(?:,|\s(?:ahte|maid|mii|go|mo|gos|gosa|jus|danin|goas|manne|gii)(?!\p{L}))/u);
  return k > 0 && /\s\p{L}/u.test(r.slice(0, k)) ? put(k, w) : end(w);
}
// Apuverbin jälkeen (will, going to, did, do + tekijä) nämä verbit menevät koneelle englanniksi, jolloin nobody, not ja you
// säilyvät oikein (hit = thwack, časkit; leave = forsake, guođđit: abandon on myös substantiivi); wake + kohde = awaken, boktit (B170-393, -395, -396, -400, -410)
const ENL_SI_V = { __proto__: null, xxnforlate: "forsake", xxnforlater: "forsake", xxnvekke: "awaken", xxnvekker: "awaken", xxnleve: "live", xxnjakte: "hunt", xxnjakter: "hunt", hit: "thwack", xxnslo: "thwack", "xxsmečaskkii": "thwack" };
const ENL_SI_S = "(?:I|you|he|she|it|we|they|nobody|no one|everybody|everyone|somebody|someone|anybody|anyone|(?:the|my|your|his|her|our|their|this|that|these|those) (?:\\p{L}+ )?\\p{L}+|[A-ZÁČĐŊŠŦŽÄÖÅ]\\p{L}+(?: [A-ZÁČĐŊŠŦŽÄÖÅ]\\p{L}+| and \\p{L}+)?)";
const ENL_SI = new RegExp(`(?<!\\p{L})((?:(?:[Ww]ill|[Ww]on['’]t|[Dd]id|[Dd]idn['’]t|[Dd]o|[Dd]oes|[Dd]on['’]t|[Dd]oesn['’]t|[Cc]an|[Cc]ould|[Ss]hould|[Mm]ust|may|[Ww]ould|[Ss]hall|[Cc]an['’]t|[Cc]annot|[Cc]ouldn['’]t|[Ss]houldn['’]t|[Mm]ustn['’]t|[Ww]ouldn['’]t)(?: ${ENL_SI_S})?|going to)(?: (?:not|never|ever|also|just|really))?) (xxnforlater?|xxnvekker?|xxnleve|xxnjakter?|xxnslo|xxsmečaskkii|hit)(?!\\p{L})(?: (you)(?=\\s*(?:[.,;!?]|$)| (?:up|alone|here|there|in|at|on|with|now|today|tomorrow|tonight|again|all|and|if|when|because|for)(?!\\p{L})))?`, "gu");
// Did the children hit my brother: käännetään tekijällä they ja vaihdetaan sii oikeaksi tekijäksi, jottei tekijä muutu kohteeksi (B170-405)
const ENL_PL_Q = /^(\s*(?:(?:why|when|where|how) )?(?:will|did)) ((?:the|my|your|his|her|our|their|these|those) (?:children|kids|people|men|women|boys|girls|friends|parents|brothers|sisters|dogs|teachers|students|pupils|neighbou?rs|workers|others)) ((?:ever |really |just )?(?:hit|hug)(?!\p{L})[^.!?;]*[?]?\s*)$/iu;
function enlPluralQ(text, choice) {
  const m = ENL_PL_Q.exec(String(text || "")); if (!m) return null;
  const r = lauseEnTranslate(`${m[1]} they ${m[3]}`, choice), t = lauseEnTranslate(`${m[2][0].toUpperCase()}${m[2].slice(1)} sleep.`, choice);
  const q = typeof t === "string" && /^(.+) (?:ođđet|oađđiba)\.?$/u.exec(t);
  if (!q || typeof r !== "string" || !/(?<!\p{L})sii(?!\p{L})/u.test(r)) return null;
  return r.replace(/(?<!\p{L})sii(?!\p{L})/u, q[1][0].toLowerCase() + q[1].slice(1));
}
function enlStandIn(text) {
  // the woman that I love will leave me: sivulauseen jälkeen yksikön 3. persoona
  text = text.replace(/((?<!\p{L})(?:that|whom?) (?:I|you|he|she|we|they) \p{L}+) (?:will|is going to|are going to) (xxnforlate|xxnvekke)r?(?!\p{L})/gu, (m, a, v) => `${a} ${v === "xxnvekke" ? "awakens" : "xxnforlater"}`);
  text = text.replace(/xxnvekke(r|t)?(?!\p{L})/gu, (m, k, at, all) => k === "t" ? "awakened" : k === "r" && /(?:(?<!\p{L})(?:he|she|it|someone|somebody|everyone|everybody|nobody|no one)|\p{Lu}\p{L}+) $/u.test(all.slice(0, at)) && !/(?:(?<!\p{L})(?:will|did|do|does|can|could|should|must|would|may|not)|['’]t) (?:\p{L}+ ){1,2}$/iu.test(all.slice(0, at)) ? "awakens" : "awaken")
    .replace(/(?<!\p{L})(awakens?|awakened) you(?=\s*(?:[.,;!?]|$)| (?:up|at|in|now|today|tomorrow|tonight|again|when|if|because)(?!\p{L}))/giu, "$1 xxsmedu");
  if (!/xxn(?:forlat|vekke|leve|jakte|slo)|abandon|xxsmečaskkii|(?<!\p{L})(?:hit|hug|awaken)(?!\p{L})/u.test(text)) return text;
  text = text.replace(/(?<!\p{L})(?:am|is|are|['’]m|['’]s|['’]re) (not )?going to (?=xxnjakte)/gu, (m, n) => ` will ${n || ""}`).replace(/ {2,}/g, " ");
  text = text.replace(/(?<!\p{L})abandon(?= (?:an?|the|my|your|his|her|our|their|this|that|these|those|any|some|me|you|him|us|them|it)(?!\p{L})| xxsme)/gu, "forsake")
    .replace(/((?<!\p{L})(?:nobody|no one) (?:wants?|wanted) to) (hug|hit|awaken|xxnslo|xxsmečaskkii)(?: (you)(?=\s*(?:[.,;!?]|$)))?(?!\p{L})/giu, (m, a, v, you) => `${a} xxsme${v.toLowerCase() === "hug" ? "salastit" : /^aw/i.test(v) ? "boktit" : "časkit"}${you ? " xxsmedu" : ""}`);
  return text.replace(ENL_SI, (m, a, v, you) => /^(?:can|could|should|must|may|would|shall)/iu.test(a) && !/^(?:hit|xxnslo)$/i.test(v) ? m : `${a} ${ENL_SI_V[v.toLowerCase()]}${you ? " xxsmedu" : ""}`);
}
function enlDidLeave(text) {
  if (!/(?<!\p{L})did(?:n['’]t)?(?!\p{L})/iu.test(text) || !/(?<!\p{L})(?:wake|leave)(?!\p{L})/iu.test(text)) return text;
  return text.replace(ENL_DID_WAKE, (m, a, o) => `${a}xxvbawaken ${/^you$/i.test(o) ? "xxsmedu" : o}`)
    .replace(ENL_DID_MSG, (m, a, q, d, n) => `${a}abandon ${d} ${n} xxsme${{ you: "dutnje", me: "munnje", him: "sutnje", her: "sutnje", us: "midjiide", them: "sidjiide" }[q.toLowerCase()]}`)
    .replace(ENL_DID_LEAVE, "$1abandon ").replace(/(?<=(?<!\p{L})abandon )you(?!\p{L})/giu, "xxsmedu").replace(/(?<!\p{L})(abandon (?:the|my|your|his|her|our|a) \p{Ll}+) open(?!\p{L})/giu, "$1 xxsmerabas");
}
function lauseEnTranslateK(text, choice) {
  { const k = lauseKeep(text, "en"); if (k) { const x = lauseEnTranslateK(k[0], choice); return typeof x === "string" ? lauseUnkeep(x, k[1]) : x; } }
  { const q = lauseQuoteParts(text, (s) => lauseEnTranslateK(s, choice)); if (q) return q; }
  // I'm happy it's over / it works: väliin that; It's over = Dat lea nohkan; trash can on roskakori (B170-364)
  { const o = /^(\s*)it(?:['’]s| is) (?:all )?over(\s*[.!]*\s*)$/iu.exec(String(text || "")); if (o) return `${o[1]}Dat lea nohkan${o[2]}`;
    const g = /^(\s*)I(?:['’]m| am) (?:so |very |really |just )?(?:glad|happy) (?:that )?it was(?:n['’]t| not) me(\s*[.!]*\s*)$/iu.exec(String(text || "")); if (g) return `${g[1]}Mun lean ilus go dat in lean mun${g[2]}`; }
  text = String(text || "").replace(/(?<!\p{L})(trash|garbage) (can|bin)(s?)(?!\p{L})(?= (?:is|was|are|were|in|on|by|near|next|behind|outside)(?!\p{L})|\s*[.,!?]|\s*$)/giu, "rubbish bin$3")
    .replace(/^(\s*I(?:['’]m| am) (?:so |very |really |just )?(?:glad|happy)) (?:it['’]s|it is) (?=\p{L})/iu, "$1 that it is ").replace(/^(\s*I(?:['’]m| am) (?:so |very |really |just )?(?:glad|happy)) (?=(?:it|he|she|we|you|they) (?!(?:is|are|was|were)(?:n['’]t| not)?(?!\p{L}))\p{L}+)/iu, "$1 that ");
  // at 2:30 pm = diibmu 14:30
  text = String(text || "").replace(/(?<=(?:^|\P{L})(?:at|by|until|till|before|after|from|to|around|about) )(1[0-2]|[1-9])(:[0-5]\d)? ?([ap])\.?m\b(?:\.(?=\s+\p{Ll}))?/giu, (m, h, mi, x) => `${(Number(h) % 12) + (/p/i.test(x) ? 12 : 0)}${mi || ":00"}`);
  text = lauseUncaps(text, "en");
  // Who did this to you? = Gii dagai dán dutnje?
  { const q = /^(\s*)who did (this|that|it) to (me|you|him|her|us|them)(\s*[?!.]*\s*)$/iu.exec(text);
    if (q) return `${q[1]}Gii dagai ${/^this$/i.test(q[2]) ? "dán" : "dan"} ${{ me: "munnje", you: "dutnje", him: "sutnje", her: "sutnje", us: "midjiide", them: "sidjiide" }[q[3].toLowerCase()]}${q[4]}`; }
  { const x = nblAlku(text, true, (s) => lauseEnTranslate(s, choice)); if (x) return x; }
  // B170-371: lyhyet vastaukset; And then he left = Ja de son vulggii
  { const s = String(text || ""), k = /^(\s*)(no thanks|yes and no|hope and faith|(but )?it (?:doesn't|does not|doesn’t) matter)(\s*[.!]*\s*)$/iu.exec(s);
    if (k) return k[1] + (k[3] ? "Muhto ii daga maidege" : /^it/i.test(k[2]) ? "Ii daga maidege" : /^no/i.test(k[2]) ? "Ii giitu" : /^yes/i.test(k[2]) ? "Juo ja ii" : "Doaivva ja osku") + k[4];
    const t = /^(\s*)and then ((?:I|you|he|she|we|they) \p{L}+(?: [^,.!?;:]+)?[.!]*\s*)$/iu.exec(s), r = t ? lauseEnTranslate(t[2][0].toUpperCase() + t[2].slice(1), choice) : "";
    if (typeof r === "string" && r) return `${t[1]}Ja de ${r[0].toLowerCase()}${r.slice(1)}`; }
  text = enlDidLeave(text);
  { const x = enlPluralQ(text, choice) || enlDidAdv(text, choice); if (x) return x; }
  // At least we were warm = Goit mii leimmet lieggasat: loppulause käännetään itsenäisenä
  const al = /^(\s*)at least,? ((?:we|they|you|i) (?:am|are|was|were|have|had|can|could|know|knew|got|tried) .+)$/isu.lex(String(text || ""));
  if (al && !/[.!?].*\p{L}/su.ltx(al[2])) { const x = lauseEnTranslate(al[2][0].toUpperCase() + al[2].slice(1), choice); if (typeof x === "string" && x) return `${al[1]}Goit ${x[0].toLowerCase()}${x.slice(1)}`; }
  const fut = NBL_READ_FUT;
  NBL_READ_FUT = /(?<!\p{L})i(?:['’]ll| will| shall| can| could| may| might| must| should| would|(?: am|['’]m)(?: \p{L}+)? (?:going to|gonna))(?: \p{L}+)? read(?!\p{L})/iu.test(String(text || ""));
  let r; try { r = nblPolish(lauseEnTranslateE(enlStandIn(enlEveryday(text)), choice), text); } finally { NBL_READ_FUT = fut; }
  if (typeof r !== "string") return r;
  // We are late = Mii leat maŋŋit: adverbi myös monikossa, kuten suomessa ja norjassa (ei maŋŋidat)
  if (/\blate\b/i.ltx(String(text))) r = r.lrp(/(?<!\p{L})(m|M)aŋŋidat(?=\s*(?:[.,;!?]|$)| (?:odne|ihttin|ikte|fas|dál)(?!\p{L}))/gu, "$1aŋŋit");
  // Give me back my keys: vastaanottaja vain kerran; open daily = rabas juohke beaivvi
  if ((String(text).lmx(/(?<!\p{L})(?:me|you|him|her|us|them)(?!\p{L})/giu) || []).length !== 1) return r.lrp(/(?<!\p{L})(rabas) beaivválaš(?!\p{L})/iu, "$1 juohke beaivvi");
  return r.lrp(/(?<!\p{L})(munnje|dutnje|sutnje|midjiide|sidjiide) ([^.!?]+?) \1(?=\s*[.!?]|\s*$)/iu, "$1 $2").lrp(/(?<!\p{L})(rabas) beaivválaš(?!\p{L})/iu, "$1 juohke beaivvi");
}
function lauseEnTranslateE(text, choice) {
  { const many = lauseEach(text, "eng", (s) => lauseEnTranslate(s, choice)); if (many != null) return many; }
  if (typeof clkText === "function" && !CLK_IS.test(String(text || ""))) text = clkText(text, true);
  // My head hurts = Mu oaivi bávččasta (sama kuin suomen päätäni särkee); Is the house cold = galmmas (ei nuorvu, nuha); fish soup = guollemálli
  { const B = { __proto__: null, head: "oaivi", stomach: "čoavji", tummy: "čoavji", back: "čielgi", tooth: "bátni", leg: "juolgi", foot: "juolgi", ear: "beallji", hand: "giehta", arm: "giehta", knee: "čibbi" };
    const m = /^(\s*)(my|your|his|her) (\p{L}+) (hurts?|aches?)(?: (?:a lot|now|today))?(\s*[.!?]*\s*)$/iu.lex(String(text || "")), o = m && Object.prototype.hasOwnProperty.call(B, m[3].toLowerCase()) && B[m[3].toLowerCase()];
    if (o && m[0].trim().split(/\s+/).length === 3) return `${m[1]}${{ __proto__: null, my: "Mu", your: "Du", his: "Su", her: "Su" }[m[2].toLowerCase()]} ${o} bávččasta${m[5]}`; }
  // We close at five = Mii giddet (kauppa, toimisto; ovi ja ikkuna = gokčat)
  text = String(text || "").lrp(/^(\s*(?:we|they) )close(?= (?:at|on|early|late|now|today|tomorrow|soon)(?!\p{L}))/iu, "$1xxsmegiddet");
  text = String(text || "").lrp(/^(\s*(?:is|are|was|were) (?:the|my|your|his|her|our|their|it|this|that) ?(?:\p{L}+ )?)cold(?=\s*\?)/iu, "$1xxnkald").lrp(/^(\s*(?:is (?:it|this|that)|(?:it|this|that) is|it's) )fish soup(?=\s*[.!?]*\s*$)/iu, "$1xxsmeguollemálli");
  text = text.lrp(/(?<!\p{L})((?:like|likes|liked|love|loves|loved) )?((?:eat|eats|ate|eating|make|makes|made|making|cook|cooks|cooked|cooking|want|wants|buy|bought) )?((?:the|some|a) )?fish soup(?!\p{L})/giu, (m, l, v, d) => `${l || ""}${v || ""}${l || v ? "" : d || ""}xxsmeguollem${l && !v ? "állái" : v ? "áli" : "álli"}`);  // I like fish soup = Mun liikon guollemállái (oli guollái máli)
  // Happy New Year to everyone! = Buorre ođđa jahki buohkaide! (oli Ilolaš New-Year; kuten norjassa ja suomessa)
  { const g = /^(\s*)(happy new year|merry christmas)(?: to (everyone|everybody|all|you all|all of you|you))(\s*[.!]*\s*)$/iu.lex(text); if (g) return `${g[1]}${/^m/i.ltx(g[2]) ? "Buorit juovllat" : "Buori ođđa jagi"} ${/^you$/i.ltx(g[3]) ? "dutnje" : "buohkaide"}${g[4]}`; }
  // See you on Friday! = Oaidnalit bearjadaga (kuten Nähdään; ei "näin sinut")
  text = String(text || "").lrp(/^(\s*)see you(?=\s+(?:on|at|in|next|the day after|this|there|here|xxsme))/iu, "$1xxsmeOaidnalit");
  // It costs five euros = Máksá vihtta euro (tekijä it, ei viisi euroa: oli mákset); This costs = Dát máksá
  text = String(text || "").lrp(/^(\s*)(it|this|that) (costs?|takes|took) (?=(?:\d|(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|hundred)(?!\p{L})))/iu, (m, b, it, v) => {
    const sm = { __proto__: null, costs: "máksá", cost: "mávssii", takes: "váldá", took: "válddii" }[v.toLowerCase()], d = { __proto__: null, this: "Dát", that: "Dat" }[it.toLowerCase()];
    return `${b}${d ? `xxsme${d} xxsme${sm}` : `xxsme${sm.charAt(0).toUpperCase()}${sm.slice(1)}`} `;
  });
  if (NBL_SRC !== "eng") text = String(text || "").lrp(/\bbefore (work|school)(?=\s*(?:[.,;!?]|$))/gi, "before the $1")
    .lrp(/^(\s*who )(am|are|is|was|were) (i|you|he|she|we|they) (writing|talking|speaking|giving|sending)( .+)? to(?=\s*\?)/i, (m, a, b, p, v, o) => `${a}${/^w/i.ltx(b) ? "did" : /^is$/i.ltx(b) ? "does" : "do"} ${p} ${{ __proto__: null, writing: "write", giving: "give" }[v.toLowerCase()] || v.toLowerCase().slice(0, -3)}${o || ""} to`);
  if (NBL_SRC !== "eng" && ENL_BEFORE.test(String(text || "")) && !/\bafter\b|\n/i.ltx(text)) { const r = lauseEnTranslate(String(text).replace(ENL_BEFORE, "after "), choice), b = nblBefore(r); if (b !== r) return b; }
  // Who waits for Máhtte? = Gii vuordá Máhte?; Whom does Máhtte wait for? = Gean vuordá Máhtte? (B170-068)
  { const m = /^\s*who (waits|waited|is waiting|was waiting) for (.+?)\s*\?\s*$/i.lex(String(text || "")), w = m && !/^(?:me|you|him|her|us|them)$/i.ltx(m[2]) && String(lauseEnTranslate(`He ${/ed$|^was/i.ltx(m[1]) ? "waited" : "waits"} for ${m[2]}.`, choice) || "");
    if (w && /^Son vu/.ltx(w)) return w.lrp(/^Son/, "Gii").lrp(/\.$/, "?");
    const o = /^\s*whom? (does|did|is|was) ((?:the |my |your |his |her |our |their )?\p{L}+) (wait|waiting) for\s*\?\s*$/iu.lex(String(text || ""));
    if (o && !/^(?:i|you|he|she|it|we|they)$/i.ltx(o[2])) { const r = /^(.+) (vuordá|vurddii|vuordiba|vurddiiga|vurdet|vurde) su\.$/.lex(String(lauseEnTranslate(`${o[2].charAt(0).toUpperCase() + o[2].slice(1)} ${/^(did|was)$/i.ltx(o[1]) ? "waited" : "waits"} for him.`, choice) || "")); if (r) return `Gean ${r[2]} ${/^\p{Lu}/u.ltx(o[2]) ? r[1] : r[1].charAt(0).toLowerCase() + r[1].slice(1)}?`; } }
  // Who did you give the book to? = Geasa …; What kind of car = Makkár biila; jumped under = vuollái (B170-041, -045)
  const toWho = /^\s*who(?:m)? (?:did|do|does|will|can|could|should|must) .+ (?:give|send|tell|show|write|sell|lend|say) (?:.+ )?to\s*\?\s*$/i.ltx(String(text || ""));
  // Who did you get it from? = Geas …; He asked if Biret is coming. = jearai boahtágo Biret (nimi son-sanan paikalle; B170-064)
  const fromWho = /^\s*who(?:m)? (?:did|do|does|will|can|could) .+ (?:get|buy|hear|borrow|receive|learn|have) (?:.+ )?from\s*\?\s*$/i.ltx(String(text || ""));
  if (NBL_SRC !== "eng") { const f = nblIfName(text, true, (s) => lauseEnTranslate(s, choice)); if (f) return f; }
  let r = lauseEnTranslate1(/^\s*who(?:m)? .*\b(?:talk|speak|talking|speaking) to\s*\?\s*$/i.ltx(text) ? String(text).lrp(/ to(?=\s*\?\s*$)/i, " with") : toWho || fromWho ? String(text).lrp(/ (?:to|from)(?=\s*\?\s*$)/i, "") : text, choice);
  if (fromWho) r = String(r || "").lrp(/^Gean(?!\p{L})/u, "Geas");
  // Who did Máhtte see? = Gean oinnii Máhtte? (nimi on tekijä)
  if (/^\s*who(?:m)? (?:did|does) \p{Lu}\p{Ll}+ (?:see|help|love|know|meet|call|hear|find|invite|visit|marry|kiss|hug|hit|follow|like|hate|remember|wake)\s*\?\s*$/iu.ltx(String(text || "")) && /(?:did|does) \p{Lu}/u.ltx(text)) r = String(r || "").lrp(/^Gii(?!\p{L})/u, "Gean");
  r = String(r || "").lrp(/(?<!\p{L})stuorit (?=go(?!\p{L}))/gu, "stuorát ");
  if (toWho) r = String(r || "").lrp(/^Gean(?!\p{L})/u, "Geasa");
  if (/^\s*what (?:kind|sort|type) of /i.ltx(String(text || ""))) r = String(r || "").lrp(/^Mii(?= \p{Ll})/u, "Makkár"), typeof smeGrammar === "function" && (r = smeGrammar(r));
  if (/\b(?:jump(?:s|ed)?|ran|runs?|crawl(?:s|ed)?|fell|falls?|slid|dived?|rolled|went|goes) (?:right |straight )?under\b/i.ltx(String(text || ""))) r = String(r || "").lrp(/(?<!\p{L})vuolde(?!\p{L})/u, "vuollái");
  if (NBL_SRC !== "eng") enlRawWords(text, lauseNbLast);
  return r;
}
function lauseEnTranslate1(text, choice) {
  if (NBL_SRC !== "eng") ENL_SUP_SG = /\bthe (?:\w+est|best|worst) (?:is|was|has|does|\w+[^s]s)\b/i.ltx(String(text || ""));
  const prev = NBL_SRC;
  NBL_SRC = "eng";
  try {
    if (prev !== "eng") ENL_NB_DYN.clear();  // uusi virke
    text = nblWhich(lausePlaces(text, "eng"), true);
    if (text.q) return String(lauseEnTranslate1(text.q, choice)).lrp(/^Gosa?(?!\p{L})/u, text.w);
    // What time does the store close? = When …; Mr. Smith = hearrá Smith (ei rávdi "seppä"; 25.12.)
    text = text.lrp(/^(\s*)what time (?=(?:do|does|did|will|can|could|should|is|are|was|were) (?!it\b))/i, "$1When ")
      .lrp(/(?<!\p{L})(Mr|Mister|Mrs)\.? (\p{Lu}\p{Ll}+)(?!\p{L})/gu, (m, h, n, off) => `xxsme${off ? "" : "§"}${h === "Mrs" ? "roavvá" : "hearrá"} xxsme${n}`).lrp(/§h/, "H").lrp(/§r/, "R");
    NBL_ENQ = /^\s*(?:do|does|did|is|are|was|were|has|have|had|can|could|will|would|should)(?:n['’]t)? /i.ltx(String(text || "")) && (/^\s*[a-z]+n['’]t (?:the|my|your|his|her|our|their) /i.ltx(text) ? 2 : 1);
    // Is the teacher coming? = Does the teacher come? = Boahtágo oahpaheaddji? (oli Leago … boahtin); the new building old ei ole verbi
    text = String(text || "").lrp(/^(\s*(?:what |where |when |why |how )?)(is|are|was|were)(n['’]t| not)? ((?:the|my|your|his|her|our|their) (?:(?!not )[a-z]+ )?((?!not )[a-z]+)) (not )?([a-z]+)ing\b(?=([^?]*)\?)/i, (m0, q, be, n1, subj, last, n2, st, after) => {
      if (/^(build|meet|ceil|even|morn|wedd|paint|cloth|feel|open|liv|stay)$/i.ltx(st) || /^go$/i.ltx(st) && !/^\s*(?:home|today|tomorrow|now|there)?\s*$/i.ltx(after) || !enlForms("§" + last.toLowerCase()).some((a) => a.pos === "N")) return m0;
      const f = enlForms("§" + st.toLowerCase() + "ing").find((a) => a.pos === "V"); if (!f) return m0;
      const d = /^w/i.ltx(be) ? "did" : /^is$/i.ltx(be) ? "does" : "do";
      return `${q}${/^\p{Lu}/u.ltx(be) ? d.charAt(0).toUpperCase() + d.slice(1) : d}${n1 && n1 !== " not" ? "n't" : ""} ${subj} ${n2 || n1 === " not" ? "not " : ""}${f.base}`; });
    NBL_ENT = text;
    // by car / by bus = biillain, bussiin (ei biilla bálddas = auton vieressä)
    text = String(text || "").lrp(/(?<!\p{L})by (car|bus|train|boat|plane|taxi|bike|bicycle|ferry|ship|snowmobile|motorbike|motorcycle|helicopter|tram)(?:( or | and )(?:by )?(car|bus|train|boat|plane|taxi|bike|bicycle|ferry|ship|snowmobile|motorbike|motorcycle|helicopter|tram))?(?!\p{L})/giu, (m, a, c, b) => `with ${a}${c ? `${c}with ${b}` : ""}`)
      // near, close to, nearby = lahka
      .lrp(/(?<!\p{L})((?:live|lives|lived|stay|stays|stayed|sit|sits|sat|stand|stands|stood|work|works|worked)(?: very| so| quite)?) close to(?!\p{L})/giu, "$1 near")
      .lrp(/(?<!\p{L})near(?:by)?(?=\s*(?:[.,;!?]|$))/giu, "xxsmelahka")
      .lrp(/(?<!\p{L})football player(s?)(?!\p{L})/giu, (m, s) => `xxnfotballspiller${s ? "e" : ""}`)  // spábbačiekči
      // hereby = dákko bokte (Saamelaiskäräjien rinnakkaistekstit: med dette, herved; 25.12.)
      .lrp(/(?<!\p{L})(h)ereby(?!\p{L})/giu, (m, h) => `xxsme${h === "H" ? "D" : "d"}ákko xxsmebokte`);
    { const co = nblTwoMain(text, true, (s) => lauseEnTranslate(s, choice)) || nblCoord(text, true, (s) => lauseEnTranslate(s, choice)); if (co) return typeof smeGrammar === "function" ? smeGrammar(co) : co; }
    text = String(text || "").lrp(/\b(there (?:are|were) )reindeer\b/gi, "$1reindeers");
    // close: ovi, ikkuna, silmät = gokčat (govčča uvssa, tekstiaineisto); kauppa, tie, raja, kokous = giddet
    text = text.lrp(/\b(is|are|was|were|isn't|aren't|wasn't|weren't)( not| now| still)? closed(?=\s*(?:[.,;!?]|$|(?:today|tomorrow|yesterday|last|early|again|now|on|in|at|for|from|until|because|and|when)\b))/gi, "$1$2 xxnstengt")
      .lrp(/(^|[.!?,] *)((?:is|are|was|were|isn't|aren't|wasn't|weren't) (?:(?:the|a|an|my|your|his|her|our|their|this|that|these|those) )?\p{L}+(?: \p{L}+)?) closed(?=\s*(?:\?|$|(?:today|tomorrow|yesterday|last|now|on|in|at|for|from|until|because|and|when)\b))/giu, "$1$2 xxnstengt")  // Is the school closed? = Leago skuvla giddejuvvon?
      .lrp(/\b(clos(?:e|es|ed|ing)) ((?:the|a|an|my|your|his|her|our|their|this|that) (?:meeting|account|shop|store|school|border|borders|road|office|factory|restaurant|cafe|case|library|museum|company|business))\b/gi, (m, v, o) => `${{ __proto__: null, close: "xxvbstenge", closes: "xxnstenger", closed: "xxnstengte", closing: "closing" }[v.toLowerCase()]} ${o}`)
      .lrp(/\b((?:shop|store|school|border|road|office|factory|restaurant|cafe|library|museum|bank|pharmacy|market|it|shops|stores|schools|roads|offices|banks|they)) (closes?|closed)(?=\s*(?:[.,;!?]|$|(?:at|on|in|yesterday|today|early|late|for|last|tomorrow|soon|when|because|now)\b))/gi, (m, s, v) => `${s} ${/ed$/i.ltx(v) ? "xxnstengte" : "xxnstenger"}`);
    // Will he come? = Boahtágo son? (oli toteamus Son boahtá?)
    text = text.lrp(/^(\s*)will (i|you|we|they|he|she|it) be (?=[^.!?]*\?\s*$)/i, (m, sp, x) => `${sp}${/^i$/i.ltx(x) ? "Am" : /^(you|we|they)$/i.ltx(x) ? "Are" : "Is"} ${x} `);
    text = text.lrp(/^(\s*)will (i|you|we|they|he|she|(?:the|my|your|his|her|our|their) \p{L}+|\p{Lu}\p{L}+) (?!be\b|have\b|not\b)(?=\p{L}[^.!?]*\?\s*$)/iu, (m, sp, x) => `${sp}${/^(i|you|we|they)$/i.ltx(x) || /s$/.ltx(x) && !/^\p{Lu}/u.ltx(x) ? "Do" : "Does"} ${x} `);
    // The bank is close (to the shop) = lahka, ei suohkadit (tukkoinen)
    text = text.lrp(/\b(is|are|was|were|am|'s|'re)( very| so| quite| not)? close(?= to\b|\s*(?:[.,;!?]|$))( to)?/gi, (m, v, a, t) => `${v}${a || ""} ${t ? "near" : "xxsmelahka"}`);
    text = enlSamePast(String(text || ""));
    // My phone doesn't work = ii doaimma (laite toimii, ei tee työtä); by card = kortilla; wake up at seven = diibmu čieža (25.12.)
    text = text.lrp(/\b((?:phone|telephone|mobile|computer|car|machine|television|tv|radio|internet|app|heating|toilet|lamp|light|clock|watch|camera|printer|battery|snowmobile|boat|engine|motor)) (doesn't |does not |didn't |did not )?work(s|ed)?(?=[ .!?]|$)/gi, (m, n, neg, s) => `${n} ${neg || ""}function${s || ""}`)
      .lrp(/\b(pay(?:ing|s)?(?: \p{L}+){0,2}) (?:by|with) card\b/giu, "$1 with the card")
      .lrp(/\b(take|takes|took|taking) ((?:the|my|your|his|her|our|their) (?:children|child|kids|kid|son|daughter|dog|mother|father|grandmother|grandfather)|him|her|them|me|us|you) to (school|kindergarten|(?:the |a )?(?:doctor|hospital|dentist|airport|station|shop|town))\b/gi, (m, v, o, p) => `${({ __proto__: null, take: "convey", takes: "conveys", took: "conveyed", taking: "conveying" })[v.toLowerCase()]} ${o} to ${/^(school|kindergarten)/i.ltx(p) ? "the " + p : p}`)
      .lrp(/\bmy (tooth|head|stomach|back|leg|arm|foot|ear|throat|knee|hand) hurts\b/i, (m, b) => `I have pain in the ${b}`)
      .lrp(/\b(see|saw|seen|hear|heard|help|helped|meet|met|love|loved|know|knew|call|called|miss|missed|visit|visited|remember) you (?=(?:yesterday|today|tomorrow|now|again|soon|tonight|later|there|here|then|last|next|in the|at|on)\b)/gi, (m, v) => (/^see you /i.ltx(text.trim()) ? m : `${v} xxndeg `))
      .lrp(/\b(glad|happy) that (?=(?:i|you|he|she|we|they|it)\b)/gi, "$1 when ")
      .lrp(/\b(fly|flies|flew|flying|go|goes|went|going|drive|drives|drove|driving|travel|travels|travelled|travelling|move|moves|moved|moving|walk|walks|walked|ski|skis) (south|north|east|west)\b/gi, (m, v, d) => `${v} xxsme${{ __proto__: null, south: "máttás", north: "davás", east: "nuorttas", west: "oarjjás" }[d.toLowerCase()]}`)
      .lrp(/\bborn free\b/i, "born xxsmefriddjan")
      // Käsky: Do not go out! = Ale mana olggos, ei tulen sammuminen (jáddat)
      .lrp(/(^|[.!?,;:]\s*)((?:please,? )?(?:(?:do not|don['’]t) )?(?:please )?)go out(?!\p{L})/giu, "$1$2go xxnut")
      .lrp(/\bat (one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)(?=[.!?]*$)/i, "at $1 o'clock");
    const raw = String(text || "").trim(), end = (raw.lmx(/[.!?]+$/) || [""])[0], body = raw.slice(0, raw.length - end.length).trim().toLowerCase().lrp(/[’]/g, "'");
    // Käyttäjän tarkistamat sanastojen ilmaukset ensin (Merry Christmas = Buorit juovllat!), sitten vanha fraasitaulukko
    { const lp = typeof listPhraseSme === "function" && listPhraseSme(body, "eng"); if (lp) { if (typeof lauseNbLast !== "undefined") lauseNbLast = []; return lp.charAt(0).toUpperCase() + lp.slice(1) + end; } }
    { const full = body.lrp(/\bi'm\b/g, "i am").lrp(/\b(you|we|they)'re\b/g, "$1 are").lrp(/\b(he|she|it)'s\b/g, "$1 is");  // I'm thirsty = I am thirsty
      if (!ENL_PHRASE[body] && full !== body && ENL_PHRASE[full]) { const p = ENL_PHRASE[full]; return p.charAt(0).toUpperCase() + p.slice(1) + end; } }
    if (ENL_PHRASE[body]) { const p = ENL_PHRASE[body]; return p.charAt(0).toUpperCase() + p.slice(1) + end; }
    // What does "goahti" mean? = Maid "goahti" mearkkaša?
    const wm = raw.lmx(/^what does ["“'](.+?)["”'] mean\s*\??$/i);
    if (wm) return `Maid "${wm[1]}" mearkkaša?`;
    // Kellonajat kello.jsonista: It's half past three = Diibmu lea beal njeallje
    const EN_N = { __proto__: null, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
    const cm = body.lmx(/^(?:it(?:'s| is) |the time is )(?:(half|a quarter|quarter|five|ten|twenty|twenty-five|twenty five) (past|to) )?(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d{1,2})( o'clock)?$/);
    if (cm && typeof NBL_KELLO === "object" && NBL_KELLO) {
      let h = EN_N[cm[3]] || +cm[3], mm = 0;
      if (cm[1]) { const n = /half/.ltx(cm[1]) ? 30 : /quarter/.ltx(cm[1]) ? 15 : cm[1] === "five" ? 5 : cm[1] === "ten" ? 10 : cm[1] === "twenty" ? 20 : 25; if (cm[2] === "past") mm = n; else { mm = 60 - n; h = h === 1 ? 12 : h - 1; } }
      const H = ["", "ett", "to", "tre", "fire", "fem", "seks", "sju", "åtte", "ni", "ti", "elleve", "tolv"], nx = H[h === 12 ? 1 : h + 1], hh = H[h];
      const key = { __proto__: null, 0: hh, 5: `fem over ${hh}`, 10: `ti over ${hh}`, 15: `kvart over ${hh}`, 20: `ti på halv ${nx}`, 25: `fem på halv ${nx}`, 30: `halv ${nx}`, 35: `fem over halv ${nx}`, 40: `ti over halv ${nx}`, 45: `kvart på ${nx}`, 50: `ti på ${nx}`, 55: `fem på ${nx}` }[mm];
      const sme = h >= 1 && h <= 12 && key && NBL_KELLO[key];
      if (sme) return `Diibmu lea ${sme}${end || "."}`;
    }
    // Let's eat = Borrot (käskymuodon monikon 1. persoona)
    const lm = body.lmx(/^let(?:'s| us) ([a-z]+)(.*)$/);
    if (lm && lm[1] !== "not") {
      const v = lm[1] === "go" && /^ (fishing|hunting|skiing|swimming)\b/.ltx(lm[2]) ? null : lm[1];
      const rest = v ? lm[2] : lm[2].lrp(/^ (fishing|hunting|skiing|swimming)/, (m0, g) => " to " + g.lrp(/ing$/, "").lrp(/^(swimm)$/, "swim").lrp(/^ski$/, "ski"));
      const verb = v || "go";
      const tr = lauseNbTranslate(enlPrep(`We ${verb}${rest}${end || "."}`), choice);
      for (const c of enlCandidates(verb, "V").filter((c) => c.pos === "V").slice(0, 3)) {
        const pl1 = nblForm(c.id, "Ind+Prs+Pl1"), imp = nblForm(c.id, "Imprt+Pl1");
        if (pl1 && imp && tr.startsWith("Mii " + pl1)) { const r = imp + tr.slice(4 + pl1.length); return r.charAt(0).toUpperCase() + r.slice(1); }
      }
    }
    // I made it myself = Mun ieš dahken dan
    const selfM = raw.lmx(/\s+(myself|yourself|himself|herself|ourselves|yourselves|themselves)(?=[.!?]*$)/i);
    const text2 = selfM && /^(i|you|he|she|we|they)\b/i.ltx(raw) ? raw.replace(selfM[0], "") : text;
    let out = lauseNbTranslate(enlPrep(text2), choice);
    if (text2 !== text) out = out.lrp(/^(\S+)/, `$1 ${/selves$/i.ltx(selfM[1]) ? "ieža" : "ieš"}`);
    // Englannin substantiiviliitto saamen yhdyssanaksi, jos yhdistelmä on sanakirjan substantiivin taivutusmuoto
    // (reindeer meat = bohcco bierggu -> bohccobierggu; yötyö 10.12.)
    try {
      const ws = out.split(" ");
      for (let k = 0; k + 1 < ws.length; k++) {
        const a = ws[k], m = /^(\p{Ll}{3,})([.,!?]*)$/u.lex(ws[k + 1]);
        if (!/^\p{Ll}{3,}$/u.ltx(a) || !m || /\bof\b/i.ltx(raw)) continue;
        // Alkuosa on substantiivin genetiivi eikä adjektiivi, luku tai verbin muoto (smávva gávpot, logi jagi, mannan vahku)
        const pos = new Set(all("SELECT d.pos AS p, t.tag AS g FROM paradigms p JOIN dictionary d ON d.id = p.word_id JOIN tags t ON t.id = p.tag_id WHERE p.surface = ?", [a]).map((r) => r.p === "N" && /Gen$/.ltx(r.g) ? "NGen" : r.p));
        if (!pos.has("NGen") || ["A", "Num", "V", "Pron"].some((x) => pos.has(x))) continue;
        if (all("SELECT 1 FROM paradigms p JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ? AND d.pos = 'N' AND d.sme_lemma LIKE ? LIMIT 1", [a + m[1], a + "%"]).length) ws.splice(k, 2, a + ws[k + 1]);
      }
      out = ws.join(" ");
    } catch (e) { /* vanha aineisto */ }
    if (/\b(children|kids) (?:to|from|at|in) (the )?school\b/i.ltx(raw)) out = out.lrp(/\bmánáidskuvl(ii|las)\b/, "mánáid skuvl$1");  // ei yhdyssana mánáidskuvla (25.12.)
    if (/^could /i.ltx(raw) && typeof nblPolite === "function") out = nblPolite(out);  // Could you close the door? = Sáhtášitgo
    // I am from Finland = Mun lean eret Suomas (sanakirjan esimerkkien järjestys, sama kuin suomesta ja norjasta)
    if (/\b(am|is|are|was|were) from\b/i.ltx(raw) && !/\beret\b/.ltx(out)) out = out.lrp(/\b((?:lean|leat|lea|leabá|leimmet|ledjen|ledjet|lei|ledje|leahkit|leaba|lehpet))\s+(\S+?s)(?=[\s.,!?]|$)/, "$1 eret $2");
    // Where are you going = Gosa don manat (liikkeen suunta)
    if (/^where\b(?:\s+\S+){1,3}\s+(going|go|goes|went|travelling|traveling|driving|moving|flying|running)\b/i.ltx(raw) && !/\b(from|go to school|goes to school)\b/i.ltx(raw)) out = out.lrp(/^Gos\b/, "Gosa");
    if (nblChoiceQ(raw, true) && (out.lmx(/ dahje /g) || []).length === 1) out = out.replace(" dahje ", " vai ");  // coffee or tea? = gáfe vai deaja?
    return out;
  } finally { NBL_SRC = prev; }
}

// ---------------------------------------------------------------------------
// Saame -> englanti: sanoittain kootun käännöksen englannin kielioppi (verbin persoona ja aikamuoto, kielto,
// persoonapronominien sijat, omistusrakenne Mus lea = I have, monikko, sijojen prepositiot). Analyysi sanan
// taivutustaulukosta (paradigms), englannin sana käyttäjän valitsemasta vaihtoehdosta.
const SEN_PRON = { __proto__: null, mun: ["I", "Sg1"], mon: ["I", "Sg1"], don: ["you", "Sg2"], son: ["he", "Sg3"], mii: ["we", "Pl1"], dii: ["you", "Pl2"], sii: ["they", "Pl3"], moai: ["we", "Du1"], doai: ["you", "Du2"], soai: ["they", "Du3"] };
const SEN_GEN = { __proto__: null, mu: ["my", "me"], du: ["your", "you"], su: ["his", "him"], min: ["our", "us"], din: ["your", "you"], sin: ["their", "them"], munno: ["our", "us"], dudno: ["your", "you"], sudno: ["their", "them"] };
const SEN_ILL = { __proto__: null, munnje: "to me", dutnje: "to you", sutnje: "to him", midjiide: "to us", didjiide: "to you", sidjiide: "to them", munnuide: "to us", dudnuide: "to you", sudnuide: "to them" };
const SEN_LOC = { __proto__: null, mus: "Sg1", dus: "Sg2", sus: "Sg3", mis: "Pl1", dis: "Pl2", sis: "Pl3", munnos: "Du1", dudnos: "Du2", sudnos: "Du3" };
const SEN_SUBJ = { __proto__: null, Sg1: "I", Sg2: "you", Sg3: "he", Pl1: "we", Pl2: "you", Pl3: "they", Du1: "we", Du2: "you", Du3: "they" };
const SEN_NEG = { __proto__: null, in: "Sg1", it: "Sg2", ii: "Sg3", eat: "Pl1", ehpet: "Pl2", eai: "Pl3", ean: "Du1", eahppi: "Du2", eaba: "Du3" };
const SEN_LEAT = new Set(["lea", "leat", "lei", "ledje", "leaba", "leigga", "lean", "ledjen", "ledjet", "leimmet", "leidde", "lehpet", "leahkit"]);
const SEN_MOTION = new Set(["mannat", "boahtit", "vuolgit", "máhccat", "fitnat", "viehkat", "ruohttat", "mátkkoštit", "johtit"]);
const SEN_PHRASE = { __proto__: null, "várut beatnagis": "Beware of the dog", "várut beanagis": "Beware of the dog", "makkár dálki lea odne": "What is the weather like today", "makkár dálki lea": "What is the weather like", "makkár dálki lei ikte": "What was the weather like yesterday", "juo": "Yes", "ii": "No", "juoba": "Yes", "movt manná": "How is it going", "galle jagi don leat": "How old are you", "galle jagi son lea": "How old is he/she", "galle jagi dii lehpet": "How old are you", "galle jagi sii leat": "How old are they", "galle jagi don ledjet": "How old were you", "galle jagi son lei": "How old was he/she", "galle jagi sii ledje": "How old were they", "galle jagi mun lean": "How old am I", "oaččut go veahkehit mu": "Can you help me", "oaččut go don veahkehit mu": "Can you help me", "man ollu dat máksá": "How much does it cost", "man ollu dát máksá": "How much does this cost", "man ollu dat mávssii": "How much did it cost", "giitu hui ollu": "Thank you very much", "giitu ollu": "Thank you very much", "mo manná": "How is it going", "oaidnaleapmái": "See you", "oaidnaleapmai": "See you", "giitu": "Thanks", "ollu giitu": "Thank you very much", "giitu eatnat": "Thank you very much", "giittos eatnat": "Thank you very much", "bures boahtin": "Welcome", "buorre beaivi": "Good day", "giitu veahkis": "Thanks for the help", "giittus veahkis": "Thanks for the help", "buorre iđit": "Good morning", "buorre eahket": "Good evening", "buorre idja": "Good night", "ii leat heahti": "No worries", "galle diibmu lea": "What time is it", "ollugo diibmu lea": "What time is it", "gallego diibmu lea": "What time is it", "ollu lea diibmu": "What time is it", "man ollu diibmu lea": "What time is it", "maid don dagat": "What are you doing", "mii dáhpáhuvai": "What happened", "leage buorre": "You are welcome", "leage nu buorre": "Please" };
// Man boaris + pronomini + leat = How old are you? (yötyö 10.12.)
for (const [p, e] of [["mun", "am I"], ["mon", "am I"], ["don", "are you"], ["son", "is he"], ["mii", "are we"], ["dii", "are you"], ["sii", "are they"]])
  for (const v of ["lean", "leat", "lea"]) SEN_PHRASE[`man boaris ${p} ${v}`] = `How old ${e}`;
for (const [p, e] of [["mu", "my"], ["du", "your"], ["su", "his"], ["min", "our"], ["din", "your"], ["sin", "their"]]) SEN_PHRASE[`mii ${p} namma lea`] = `What is ${e} name`;
// Mo/Movt + duinna/dutnje + manná = How are you doing? (yötyö 09.12.)
for (const [p, e] of [["muinna", "am I"], ["munnje", "am I"], ["duinna", "are you"], ["dutnje", "are you"], ["suinna", "is he"], ["sutnje", "is he"], ["minguin", "are we"], ["dinguin", "are you"], ["singuin", "are they"], ["sudnuin", "are they"], ["dudnuin", "are you"]])
  for (const m of ["mo", "movt"]) SEN_PHRASE[`${m} ${p} manná`] = `How ${e} doing`;
const SEN_MODAL = { __proto__: null, máhttit: ["can", "could"], sáhttit: ["can", "could"], fertet: ["must", "had to"], galgat: ["should", "should"], berret: ["should", "should"], áigut: ["will", "would"] };
const SEN_CACHE = new Map();
function senTags(tok) {
  // Alkaa tehdä -johdos (borragođii): aikamuoto ja persoona álgit-verbin samasta muodosta (app.js sentInchoative)
  if (tok.inchAlg) tok = { ...tok, word: tok.inchAlg, clean: tok.inchAlg, lemma: "álgit" };
  const surf = String(tok.word || tok.clean || "").toLowerCase().lrp(/(go|ge|son|han)$/, (m) => m).lrp(/^stuorra$/, "stuora");
  const key = `${tok.lemma || ""}\u0000${surf}\u0000${tok.tg || ""}`;
  if (SEN_CACHE.has(key)) return SEN_CACHE.get(key);
  const res = (() => {
    const q = (s) => { try { return tok.lemma ? all("SELECT t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id WHERE d.sme_lemma = ? AND p.surface = ?", [tok.lemma, s]).map((r) => r.tag)
      : all("SELECT t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id WHERE p.surface = ? LIMIT 8", [s]).map((r) => r.tag); } catch (e) { return []; } };
    let tags = q(surf), clit = "";
    if (!tags.length) tags = q(surf.charAt(0).toUpperCase() + surf.slice(1));  // paikannimet isolla (Guovdageainnus)
    if (!tags.length && /(go|ge)$/.ltx(surf)) { tags = q(surf.slice(0, -2)); if (tags.length) clit = "go"; }
    if (!tags.length && tok.lemma && typeof smeVariantTags === "function") tags = smeVariantTags(surf, 0, tok.lemma);
    let pos = ""; if (tok.lemma) { try { pos = (all("SELECT pos FROM dictionary WHERE sme_lemma = ? LIMIT 1", [tok.lemma])[0] || {}).pos || ""; } catch (e) { /* vanha */ } }
    // Lausejäsentimen valinta (lauseet-tagi.js): sija, luku tai persoona rajataan siihen
    const m = tok.tg && /^(N|A|V|L|M)\.(.+)$/.lex(tok.tg), cn = m && m[2].split(".");
    if (m && tags.length > 1) {
      const f = /^[NAM]$/.ltx(m[1]) ? tags.filter((x) => m[2] === "Attr" ? /Attr$/.ltx(x) : m[2] === "Ess" ? /Ess$/.ltx(x) : x.includes(cn[0]) && (x.endsWith(cn[1]) || /^(Gen|Acc)$/.ltx(cn[1]) && /(Gen|Acc)$/.ltx(x)))
        : m[2] === "PrfPrc" ? tags.filter((x) => x === m[2]) : [];
      if (f.length) tags = f;
    }
    return { tags, clit, pos, surf: clit ? surf.slice(0, -2) : surf };
  })();
  if (SEN_CACHE.size > 5000) SEN_CACHE.clear();
  SEN_CACHE.set(key, res); return res;
}
const sen3sg = (w) => /^(have)$/.ltx(w) ? "has" : /^(be)$/.ltx(w) ? "is" : /^(do|go)$/.ltx(w) ? w + "es" : /(s|sh|ch|x|z|o)$/.ltx(w) ? w + "es" : /[^aeiou]y$/.ltx(w) ? w.slice(0, -1) + "ies" : w + "s";
const SEN_KAHDENNA = /^(stop|plan|ski[dp]|hug|drop|chat|slip|drag|chop|nod|fit|trap|wrap|rub|beg|clap|grab|step|tap|trip|rob|pat|pin|plug|shop|snap|spot|stir|strip|sip|hop|jog|knit|scrub|whip|zip|admit|regret|permit|occur|prefer|refer|equip|control|commit)$/;
const senPast = (w) => /^\[/.ltx(w) ? w : ENL_PAST[w] || ({ __proto__: null, awake: "awoke", arise: "arose" })[w] || (SEN_KAHDENNA.ltx(w) ? w + w[w.length - 1] + "ed" : /e$/.ltx(w) ? w + "d" : /[^aeiou]y$/.ltx(w) ? w.slice(0, -1) + "ied" : w + "ed");
const senPP = (w) => /^\[/.ltx(w) ? w : ENL_PPART[w] || senPast(w);
function senVerb(gloss, tense, person) {
  const g = String(gloss || "").lrp(/^to /, "").trim(), [w, ...rest] = g.split(" "), r = rest.length ? " " + rest.join(" ") : "";
  if (!w) return g;
  if (w === "be") return (tense === "Prt" ? (person === "Sg1" || person === "Sg3" ? "was" : "were") : person === "Sg1" ? "am" : person === "Sg3" ? "is" : "are") + r;
  // Tapaa kuvaava adverbi ensin (physically move): aikamuoto verbille, ei adverbille (physicallied move; 09.12.)
  if (/^\p{L}+ly$/u.ltx(w) && rest.length && !/ly$/.ltx(rest[0])) { const [v, ...r2] = rest; return w + " " + senVerb([v, ...r2].join(" "), tense, person); }
  if (tense === "Prt") return senPast(w) + r;
  if (tense === "PrfPrc") return (ENL_PPART[w] || senPast(w)) + r;
  return (person === "Sg3" ? sen3sg(w) : w) + r;
}
const SEN_NO_PL = /^((every|some|any|no)(one|body|thing)|nothing|who|what|which|whom|whose|he|she|it|they|we|you|i|me|him|her|us|them|this|that|these|those|all|both|each|none)$/i;
const SEN_ON_PL = /(?:^|[ -])(?:parents|siblings|twins|clothes|bedclothes|trousers|pants|jeans|tights|(?:sun|eye)?glasses|scissors|muscles|lungs|kidneys|intestines|genitals|festivities|memoirs|measles|sports|salts|grasses|openings|morals|alms|people|children|men|women|feet|teeth)$/i;  // valmiiksi monikossa (vánhemat = parents; B170-227)
const senPlural = (g) => { if (/(?:relatives|meetings|goods|stairs|statistics|friends|countries|barracks|data|smallpox|only|quite|always|either|often|together|instead|of|may|sth|underwear)$/.ltx(String(g).trim())) return g; if (/^(many|most|plenty)$/.ltx(String(g).trim())) return g;
  { const c = /^(.*?)(child|[^hr]man|half|grown|young)$/.lex(String(g).trim()); if (c && !/(shaman|ottoman)$/.ltx(g)) return c[1] + ({ child: "children", half: "halves", grown: "grown-ups", young: "young people" }[c[2]] || c[2].slice(0, 1) + "men"); }
  if (SEN_NO_PL.test(String(g).trim()) || SEN_ON_PL.test(String(g).trim()) || /ly$/.ltx(String(g).trim())) return g; const [w, ...r] = String(g).split(" "); const last = r.length ? r.pop() : w; const pl = ({ __proto__: null, man: "men", woman: "women", child: "children", person: "people", foot: "feet", tooth: "teeth", mouse: "mice", goose: "geese", reindeer: "reindeer", sheep: "sheep", fish: "fish", knife: "knives", wife: "wives", wolf: "wolves", life: "lives", leaf: "leaves" })[last] || (/(s|sh|ch|x|z)$/.ltx(last) ? last + "es" : /[^aeiou]y$/.ltx(last) ? last.slice(0, -1) + "ies" : last + "s"); return r.length || w !== last ? [w, ...r, pl].join(" ") : pl; };
// Saamen sanalle, jolla ei ole englanninkielistä merkitystä: englannin Wiktionaryn käännöstaulukot takaperin,
// suoraan (se) tai sanakirjan norjankielisen merkityksen kautta (nb); molemmat ihmisten tekemiä
let SEN_REV = null;
// Karkea sana ei kelpaa suomen tai norjan kautta löytyneeksi (bijadit "panna" -> they fucked home); suora saamen osuma (se) kelpaa
const SEN_RUDE = /^(?:(?:fuck\p{L}*|shit|crap|piss|cunt|dick|cock|prick|bitch|whore|slut|arse|bugger|wank)(?!\p{L})|(?:shag|screw|bang|ball)\|verb)/iu;
// Adjektiivit, joiden englanti tuli käänteishaulla väärin (guoibmái = porky): sanakirjan suomen ja norjan mukaan
const SEN_ADJ = { __proto__: null, hutkái: "creative", gollái: "golden", girjái: "spotted", guoibmái: "sociable", jierbmái: "sensible", illui: "joyful", ivdnái: "colourful", ráđđái: "resourceful",
  valljái: "wealthy", vuoddjái: "fatty", váibmui: "brave", álbmái: "strong", ávjui: "sharp", ávvui: "joyful", čallái: "cheerful", durdái: "dirty", sidnái: "vindictive", riđđui: "stormy", deahkkái: "muscular",
  čoarvái: "big-horned", gávrái: "curved", ráigái: "full of holes", vuorbái: "fateful", munnái: "powerful", muossái: "easygoing", viibmái: "energetic", skievvái: "nervous", buldui: "plump",
  hoavrái: "stubborn", duskái: "irritable", dáktái: "bony", gobmái: "eerie", vaššái: "angry", vearrái: "bad", njolvái: "depressed", sáhppái: "juicy", snárkái: "tangled", stuibmái: "", ruivái: "", guossái: "", čillái: "chubby", vuovdái: "greedy", bossái: "cross", ráiskui: "wild", čoavjái: "big-bellied", geavrái: "curved", váivái: "difficult", jollái: "in good shape", ullui: "woolly", neavrái: "naughty", joaibmái: "wrinkled" };
// Käänteinen sanasto (merkitys -> englannin sana, noin 74 500 riviä) kootaan palasina heti sanaston latauduttua: yhdellä
// kertaa se jumitti ensimmäisen lauseen hitaalla puhelimella 0,6–0,8 s (OnePlus, yötesti 26.12.). Kesken jäänyt tehdään loppuun.
let senRevWork = null;
function senRevBuild(ms) {
  if (SEN_REV) return true;
  const d = enlDict();
  if (senRevWork?.d !== d) senRevWork = { d, keys: Object.keys(d), i: 0, r: { se: new Map(), nb: new Map(), fi: new Map() } };
  const { keys, r } = senRevWork, end = performance.now() + ms;
  while (senRevWork.i < keys.length) {
    const k = keys[senRevWork.i++], v = d[k];
    for (const x of v.se || []) if (!r.se.has(x)) r.se.set(x, k);
    if (!SEN_RUDE.test(k)) {
      for (const x of v.nb || []) if (!r.nb.has(x)) r.nb.set(x, k);
      for (const x of v.fi || []) if (!r.fi.has(x)) r.fi.set(x, k);
    }
    if (!(senRevWork.i & 255) && performance.now() > end) return false;
  }
  SEN_REV = r; senRevWork = null;
  return true;
}
function senRevWarm() {
  if (settings.lang !== "eng" || SEN_REV) return;
  if (!senRevBuild(12)) setTimeout(senRevWarm, 30);
}
function senRevGloss(lemma) {
  if (lemma === "bijadit") return "to set off";  // bijadit: lähteä, sette av gårde
  const d = enlDict(); if (!d || !Object.keys(d).length || !lemma) return null;
  senRevBuild(Infinity);
  const fmt = (k) => { const [w, pos] = k.split("|"); return pos === "verb" ? "to " + w : w; };
  if (SEN_REV.se.has(lemma)) return fmt(SEN_REV.se.get(lemma));
  let nb = []; try { nb = all("SELECT m.translations FROM meanings m JOIN dictionary d ON d.id = m.word_id WHERE d.sme_lemma = ? AND m.lang = 'nob' ORDER BY m.nr LIMIT 2", [lemma]).flatMap((r) => String(r.translations || "").split(/[,;]\s*/)); } catch (e) { /* ei taulua */ }
  for (const x of nb) { const k = SEN_REV.nb.get(x.trim().lrp(/^(å|en|ei|et) /, "")); if (k) return fmt(k); }
  // suomen merkityksen kautta (sanakirjan suomi + Wiktionaryn englanti–suomi-taulukot, molemmat ihmisten tekemiä; 09.12.)
  let fi = []; try { fi = all("SELECT m.translations FROM meanings m JOIN dictionary d ON d.id = m.word_id WHERE d.sme_lemma = ? AND m.lang = 'fin' ORDER BY m.nr LIMIT 2", [lemma]).flatMap((r) => String(r.translations || "").split(/[,;]\s*/)); } catch (e) { /* ei taulua */ }
  for (const x of fi) { const k = SEN_REV.fi.get(x.trim()); if (k) return fmt(k); }
  return null;
}
// Tekijä verbin jälkeen (25.12.2026): Gos orrot du váhnemat? = Where do your parents live? / Hvor bor foreldrene dine? (oli
// Where do they live your parents? / Hvor bor de foreldrene dine?); Odne bohtet mu váhnemat = Today my parents come / I dag
// kommer foreldrene mine. Tekijän ja verbin kertoo jäsennin (lauseet-tagi.js: tg); ilman sitä ei muuteta mitään.
function sentInvert(T, words, lang) {
  if (!/^(eng|nob)$/.ltx(lang) || words.length !== T.length) return words;
  const w = (t) => String(t?.clean || "").toLowerCase(), en = lang === "eng", out = words.map((x) => [...x]), g = (k) => String(out[k][0] || "");
  const Q = /^(gos|goas|maid|manne|mo|gosa)$/, ADV = /^(doppe|dáppe|dieppe|duoppe|dál|odne|ikte|ihttin|dasto|dalle|diibmá|dovle|dávjá|muhtumin)$/;
  for (let a = 0; a < T.length; a++) {
    if (a && !/[.!?]/.ltx(T[a - 1].punct || "")) continue;
    let e = a; while (e < T.length - 1 && !T[e].punct) e++;
    const i = a + 1, V = /^([VL])\.(Prs|Prt)\.(Sg|Pl)3$/.lex(T[i]?.tg || ""), q = Q.test(w(T[a]));
    // Ikte leimmet mii doppe = Yesterday we were there / I går var vi der (oli we were we, var vi vi)
    if (/^[VL]\./.ltx(T[i]?.tg || "") && i < e && /^(mun|don|moai|doai|mii|dii)$/.ltx(w(T[i + 1])) && !T[i].swapPrev && !T[i + 1].swapPrev && !T[i + 1].moveBefore) {
      const pr = g(i + 1).toLowerCase().lrp(/ (to|two)$/, ""), v = g(i).split(" "), k = v.findIndex((x) => x.toLowerCase() === pr);
      if (pr && k >= 0 && k < 2 && v.length > 1) { if (en) out[i + 1][0] = ""; else out[i][0] = v.filter((x, j) => j !== k).join(" "); }
      continue;
    }
    if (!V || i >= e || !q && !ADV.test(w(T[a])) && !/^N\.(Sg|Pl)\.Loc$/.ltx(T[a].tg || "")) continue;
    let h = i + 1, num = false; if (T[h]?.name && h < e && /^N\.(Sg|Pl)\.Nom$/.ltx(T[h + 1].tg || "")) h++;  // Máreha viessu
     while (h < e && /^(PP\.Gen|PD\..*|A\.Attr|M\..*|N\.(Sg|Pl)\.Gen)$/.ltx(T[h].tg || "")) { if (/^M\./.ltx(T[h].tg)) num = true; h++; }
    const N = h === i + 1 && /^(son|sii|soai)$/.ltx(w(T[h])) ? [0, w(T[h]) === "son" ? "Sg" : "Pl"] : T[h]?.name && h === i + 1 ? [0, "Sg"] : /^N\.(Sg|Pl)\.Nom$/.lex(T[h]?.tg || ""); if (!N) continue;
    // du eadni ja áhčči: koko luettelo on tekijä; pilkkuluettelossa verbi jää paikalleen
    let co = false; if (/^(ja|dahje)$/.ltx(w(T[h + 1])) && h < e) { let k = h + 2; while (k < e && T[k]?.tg === "PP.Gen") k++; if (/^N\.(Sg|Pl)\.Nom$/.ltx(T[k]?.tg || "") || T[k]?.name) { h = k; co = true; } }
    const list = T[h].punct === ",";
    if (!(N[1] === V[3] || (num || co || list) && V[3] === "Pl")) continue;
    if (T.slice(a, h + 1).some((t) => t.choice || t.fixed || t.swapPrev || t.moveBefore || t.ppBefore)) continue;
    const own = /^PP\./.ltx(T[i + 1].tg || "") || q && /^PD\./.ltx(T[i + 1].tg || "") || !!T[i + 1].name, prt = V[2] === "Prt", be = V[1] === "L", v0 = g(i);
    if (!en) {
      const P = "de|man|han\\/hun|han|hun|vi|dere", v = v0.lrp(new RegExp(`^(?:${own ? P + "|det" : P}) (?=\\S)|(?<=^\\S+) (?:${own ? P + "|det" : P})(?= |$)`), "");
      if (v !== v0) out[i][0] = v; continue;
    }
    // Olla: Gos leat du váhnemat = Where are your parents; perfekti ja omistus (has) jätetään ennalleen
    if (be) {
      if (!own) continue;
      const all1 = `${g(a)} ${v0}`.trim(), rest = T.slice(h + 1, e + 1), pl = V[3] === "Pl";
      const pf = q && /^(.*?) (?:have|has|had)(?: (?:you|they|he|she|it|we))?$/i.lex(all1);  // Goas leat du váhnemat boahtán = When have your parents come
      if (pf) { out[a][0] = pf[1]; out[i][0] = prt ? "had" : pl ? "have" : "has"; continue; }
      if (rest.some((t) => /^V\./.ltx(t.tg || ""))) continue;
      const m = /^(.+?) (?:(?:there|you|they|he|she|it|we) )?(?:are|is|was|were)(?: (?:you|they|he|she|it|we))?$/i.lex(all1); if (!m) continue;
      const b = prt ? (pl ? "were" : "was") : pl ? "are" : "is"; out[a][0] = m[1]; out[i][0] = b;
      if (!q && !/^(doppe|dáppe|dieppe|duoppe)$/.ltx(w(T[a])) && !/^N\./.ltx(T[a].tg || "")) { const np = out.slice(i + 1, h + 1).map((x) => x[0]).filter(Boolean).join(" "); if (np) { for (let k = i + 1; k <= h; k++) out[k][0] = ""; out[i][0] = np; out[h][0] = b; } }  // Now my mother is at home
      continue;
    }
    let v = v0.lrp(/^(they|we|you|he\/she|he|she|it|there) (?=\S)/, ""); const pr = v !== v0 ? v0.slice(0, v0.length - v.length - 1) : "";
    if (!v || /[\[(]/.ltx(v) || /^(the|a|an|my|your|his|her|its|our|their|this|that|these|those) /i.ltx(v) || /^(has|have|had|is|are|was|were)\b/.ltx(v)) continue;
    const np = out.slice(i + 1, h + 1).map((x) => x[0]).filter(Boolean).join(" ").lrp(/^(The|A|An|My|Your|His|Her|Our|Their|Many|Some)\b/, (x) => x.toLowerCase());
    if (!np || /\[/.ltx(np)) continue;
    if (list && !q) { out[i][0] = v; continue; }
    if (/^orru|^orro|^oru/.ltx(w(T[i])) && /^(seem to be|seems to be|seemed to be)$/.ltx(v)) v = q && prt || !/^seem(s|ed)/.ltx(v) ? "live" : /^seems/.ltx(v) ? "lives" : "lived";
    const past = prt && (pr === "we" || pr === "you" || v0 === v && q);  // bohte: sama muoto kuin preesensin me kaksi (we come)
    if (q) {
      if (prt && v === "did") v = "do";
      const m = /^(.*) (do|does|did)$/i.lex(g(a)); if (!m) continue;
      out[a][0] = `${m[1]} ${prt ? "did" : V[3] === "Pl" ? "do" : "does"}`;
    } else if (past) v = senVerb(`to ${v}`, "Prt", "Pl3");
    for (let k = i + 1; k <= h; k++) out[k][0] = "";
    out[i][0] = np; out[h][0] = v;
  }
  return out;
}
// Dál lea huksejuvvon ođđa skuvla = Now a new school has been built; Doppe lea viessu = There is a house there;
// Dás lea girji = There is a book here (oli Now has been built new school, There there is a house, It has a book)
function senExist(T, words) {
  const w = (t) => String(t?.clean || "").toLowerCase(), set = (k, s) => { words[k] = [s, words[k][1]]; }, tag = (t) => senTags(t)?.tags || [];
  const PLACE = { __proto__: null, doppe: "there", dakko: "there", dokko: "there", "dáppe": "here", "dákko": "here", "dás": "here" };
  if (words.length !== T.length || T.length < 3 || T.some((t) => t.choice || t.swapPrev || t.moveBefore || t.fixed && !/\S/.ltx(t.clean || ""))) return words;
  const L = T.findIndex((t) => /^(lea|leat|lei|ledje)$/.ltx(w(t)) || /juvvo(jedje|t)?$|juvvui$/.ltx(w(t))); if (L < 0 || L > 2) return words;
  if (T.slice(0, L).some((t) => t.punct || t.name || tag(t).some((g) => /Nom$|^Sg\+Ill/.ltx(g)) && !PLACE[w(t)] && !/^(dál|odne|ikte|dakko|dákko)$/.ltx(w(t)))) return words;
  const be = /^(lea|leat|lei|ledje)$/.ltx(w(T[L])), past = /^(lei|ledje)$/.ltx(w(T[L])), pasv = be && /(uvvon|ovvon)$/.ltx(w(T[L + 1]));
  if (!be && !/juvvui$|juvvojedje$/.ltx(w(T[L]))) return words;
  // Dál leat mánát skuvllas = Now there are children in school (oli Now you are children)
  if (be && !pasv && L === 1 && /^(you|they) (are|were)$/i.ltx(String(words[L][0] || ""))) {
    const j = T.findIndex((t, k) => k > L && (tag(t).includes("Pl+Nom") || /^(máŋga|guokte|golbma|njeallje|vihtta)$/.ltx(w(T[k - 1]))) && senTags(t)?.pos === "N"), x = T.slice(L + 1, j);
    if (j > 0 && j <= L + 3 && x.every((t) => !t.punct && !/^(don|dii|sii)$/.ltx(w(t)) && senTags(t)?.pos !== "V")) words = words.map((y, k) => (k === L ? [y[0].lrp(/^(you|they)/i, "there"), y[1]] : y));
  }
  const a = L + 1 + (pasv ? 1 : 0); let e = a; while (e < T.length && !T[e].punct) e++;
  if (e >= T.length || e !== T.length - 1 || e - a > 3 || !/^[.!]+$/.ltx(T[e].punct)) return words;
  const N = T[e], nt = tag(N), num = T.slice(a, e).some((t) => /^(guokte|golbma|njeallje|vihtta|guhtta|čieža|gávcci|ovcci|logi)$/.ltx(w(t))), plN = nt.includes("Pl+Nom") && !nt.includes("Sg+Nom") || num;
  if (!nt.some((g) => /^(Sg|Pl)\+Nom$/.ltx(g)) && !num || nt.some((g) => /^(Ind|Imprt|PrfPrc|Attr)/.ltx(g)) || T.slice(a, e).some((t) => { const x = senTags(t); return x?.pos === "V" || /^(CC|CS|Po|Pr|Adv)$/.ltx(x?.pos || "") && !/^(ollu|unnán|eanet|hui)$/.ltx(w(t)); })) return words;
  if (e === a && senIsAdj(w(N), senTags(N))) return words;  // Dáppe lea čoaskkis = Here it is cold
  const G = T.slice(a, e + 1).map((t, k) => String(words[a + k][0] || "")).filter(Boolean); if (!G.length || G.some((g) => /\[/.ltx(g))) return words;
  let np = G.join(" ").lrp(/^(There|Here)\b/, ""); const own = /^(my|your|his|her|its|our|their|the|this|that|these|those)\b/i.ltx(np) || !!T[a].name;
  if (/\b(it|he|she|they|we|I|you)\b/.ltx(np)) return words;
  if (!own && !plN && !/^(a|an|one|some|many|much|a lot|no|more|little|few|another|two|three|four|five|six|seven|eight|nine|ten|\d+)\b/i.ltx(np) && (!SEN_MASS.test(np.split(" ").pop()) || /(school|church|town|home|bed)$/.ltx(np))) np = (/^[aeiou]/i.ltx(np) ? "an " : "a ") + np;
  const pl = plN || /^a lot of \w+s$/.ltx(np), place = L === 1 && PLACE[w(T[0])], out = words.map((x) => [...x]), put = (k, s) => { out[k] = [s, out[k][1]]; };
  const clear = (from) => { for (let k = from; k <= e; k++) put(k, ""); };
  if (pasv || !be) {
    const v = String(words[be ? L + 1 : L][0] || "").lrp(/^(has|have|had) been |^(was|were|is|are) |^to /, "").trim(); if (!v || /^\[/.ltx(v) || / /.ltx(v)) return words;
    const pp = be ? ENL_PPART[v] || v : senPP(v), aux = be ? (past ? "had been" : pl ? "have been" : "has been") : pl ? "were" : "was";
    clear(L); if (place) put(0, ""); put(L, `${np} ${aux}`); put(e, `${pp}${place ? " " + place : ""}`); return out;
  }
  if (!place) return words;
  if (own && place === "here" && w(T[0]) === "dás") { put(0, "Here"); put(L, past ? (pl ? "were" : "was") : pl ? "are" : "is"); return out; }
  if (own) return words;
  clear(L); put(0, `There ${past ? (pl ? "were" : "was") : pl ? "are" : "is"}`); put(L, np); put(e, place); return out;
}
function smeEngRealize(toks, words) {  // virkkeittäin: kysymys ja subjekti kunkin virkkeen omia
  const out = []; let a = 0;
  for (let k = 0; k < toks.length; k++) if (/[.!?]/.ltx(toks[k].punct || "") || k === toks.length - 1) { out.push(...smeEngRealize1(toks.slice(a, k + 1), words.slice(a, k + 1))); a = k + 1; }
  return out.length === words.length ? out : words;
}
// Vertailu- ja yliaste englanniksi (stuorát = bigger, buoret = better, stuorámus = biggest)
const SEN_COMP_IRR = { __proto__: null, good: ["better", "best"], bad: ["worse", "worst"], much: ["more", "most"], many: ["more", "most"], little: ["less", "least"], far: ["farther", "farthest"], well: ["better", "best"] };
function senDegree(g, sup) {
  const w = String(g || "").lrp(/^(a|an|the) /, "").trim();
  if (!w || /^\[/.ltx(w)) return g;
  if (SEN_COMP_IRR[w]) return SEN_COMP_IRR[w][sup ? 1 : 0];
  if (/ /.ltx(w) || /(ful|ous|ive|ing|ed|less|ic|al|ble)$/.ltx(w) || (w.lmx(/[aeiouy]+/g) || []).length > 2) return (sup ? "most " : "more ") + w;
  if (/[^aeiou]y$/.ltx(w)) return w.slice(0, -1) + (sup ? "iest" : "ier");
  if (/e$/.ltx(w)) return w + (sup ? "st" : "r");
  if (/^[^aeiou]*[aeiou][^aeiouwxy]$/.ltx(w)) return w + w.slice(-1) + (sup ? "est" : "er");  // big -> bigger
  return w + (sup ? "est" : "er");
}
function senLemmaOf(surf) {  // tuntemattomaksi jääneen sanan perusmuoto taivutustaulukoista (oma kopio, alkuperäinen token ennallaan)
  const w = String(surf || "").toLowerCase(); if (!w || /[^\p{L}-]/u.ltx(w)) return null;
  let ls = []; try { ls = all("SELECT DISTINCT d.sme_lemma AS l FROM paradigms p JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ? LIMIT 4", [w]).map((r) => r.l); } catch (e) { /* vanha */ }
  if (!ls.includes(w)) ls.push(w);
  for (const l of ls) { const g = senRevGloss(l); if (g) return { lemma: l, gloss: g }; }
  return null;
}
// Taivutetun saamen sanan englanti perusmuodon kautta, monikon nominatiivi monikkona (bargit = workers; 09.12.)
function senSurfaceGloss(w) {
  const r = senLemmaOf(w); if (!r) return null;
  const g = r.gloss.lrp(/^to /, "");
  let pl = false; try { pl = r.lemma !== String(w).toLowerCase() && all("SELECT 1 FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ? AND d.sme_lemma = ? AND t.tag = 'Pl+Nom' LIMIT 1", [String(w).toLowerCase(), r.lemma]).length > 0; } catch (e) { /* vanha */ }
  return pl && !/ /.ltx(g) ? senPlural(g) : g;
}
// Adjektiivi ilman analyysin sanaluokkaa: attribuuttimuoto tai sanakirjassa vain adjektiivina (váttis, ođas): ei artikkelia
// predikatiivin eteen (Sámi giella lea váttis = … is difficult, ei "is a difficult"; 09.12.)
// Objektin artikkeli sanaparien mukaan (satni-eng-ngram): a car / the police / bread; muut sijat the
const SEN_ART_OBJ = (cs, g, prev) => {
  const q = typeof ngramLang !== "undefined" && ngramLang === "eng" ? ngramQ() : null; if (!q || cs !== "Acc" || (typeof window !== "undefined" && window.NO_ENG_MUOTO)) return "the ";
  const w = g.toLowerCase().split(" ")[0], h = String(prev || "").toLowerCase().split(" ").pop(), an = /^[aeiou]/.ltx(w) ? "an" : "a", U = 4e7;
  const p = (a, b) => { const u = q.uni(a), r = (q.uni(b) + .3) / U; return Math.log((q.bi(a, b) + 6 * r) / (u + 6) + r * .1); };
  if (!q.uni(w)) return "the ";
  const s0 = p(h, w), s1 = q.bi(an, w) / Math.max(8, q.uni(w)) < .03 ? -99 : p(h, an) + p(an, w), s2 = p(h, "the") + p("the", w);
  // Paljas muoto vain, kun sanapari on nähty (eat bread); harvinainen pari ei ole todiste ainesanasta (a letter)
  if (s0 > Math.max(s1, s2 + 1) && q.bi(h, w) > 0) return "";
  return s1 >= s2 || !q.bi("the", w) && !q.bi(an, w) ? an + " " : "the ";
};
const SEN_COLL = { __proto__: null, guovttis: "two", golmmas: "three", njealjis: "four", viđas: "five", guđas: "six", čiežas: "seven", gávccis: "eight", ovccis: "nine", logis: "ten" };
const SEN_PO = { __proto__: null, birra: "about", vuostá: "against", lusa: "to", lute: "to", guvlui: "towards", "maŋŋá": "after", "maŋis": "after", haga: "without", badjel: "over", vuolde: "under", "čađa": "through", gaskkas: "between", "bálddas": "next to", ovddas: "in front of", duohken: "behind", dihte: "because of", "geažil": "because of", mielde: "along", ovdal: "before", alde: "on", ala: "on" };
const SEN_PO_PRON = { __proto__: null, mu: "me", du: "you", su: "him", min: "us", din: "you", sin: "them", munno: "us", dudno: "you", sudno: "them", munnje: "me" };
// Ainesanat ja abstraktit ilman artikkelia (I need help, I don't eat meat, Do you want coffee)
const SEN_MASS = /^(home|school|work|town|church|bed|time|help|meat|coffee|tea|water|milk|bread|food|money|snow|ice|rain|music|love|advice|information|news|weather|study|studies|abuse|sugar|salt|butter|wine|beer|juice|soup|rice|blood|fire|wood|grass|sand|gold|silver|paper|glass|work|homework|luck|peace|health|knowledge|language)$/;
function senIsAdj(surf, inf) {
  if ((inf?.tags || []).some((x) => /^(Attr|Comp|Superl)/.ltx(x))) return true;
  try { const ps = all("SELECT DISTINCT pos FROM dictionary WHERE sme_lemma = ?", [String(surf || "").toLowerCase()]).map((r) => r.pos); return ps.includes("A") && !ps.includes("N"); } catch (e) { return false; }
}
// Kiinteät rakenteet ennen muuta: goabbat guoimmisteame = from each other, geas lea viessu = who has a house, olles + N = the whole
function senFixed(toks, out, info) {
  const low = (t) => String(t?.clean || "").toLowerCase(), put = (i, x) => { out[i][0] = x; info[i] = null; toks[i] = { ...toks[i], unknown: false, fixed: true, senKeep: true }; };
  toks.forEach((t, i) => {
    const w = low(t), p = low(toks[i - 1]);
    // dakko bokte = through this, dakko bokte ahte = by the fact that, dákko bokte = hereby (ihmisten käännökset norjaksi:
    // gjennom dette / ved at / herved); bokte ei ole herättää-verbi
    if (/^d[aá]kko$/.ltx(w) && low(toks[i + 1]) === "bokte" && !t.fixed && !/[.,;:!?]/.ltx(t.punct || "")) {
      const a = w === "dakko" && low(toks[i + 2]) === "ahte" && !/[.;:!?]/.ltx(toks[i + 1].punct || ""), g = w === "dákko" ? "hereby" : a ? "by the fact that" : "through this";
      put(i, i ? g : g.charAt(0).toUpperCase() + g.slice(1)); put(i + 1, ""); if (a) put(i + 2, ""); return;
    }
    // geas lea X, mas lea X = who/that has X (omistus relatiivilauseessa)
    const nx = low(toks[i + 1]), nn = toks[i + 2];
    if (i > 0 && !t.fixed && /^(geas|geain|mas|main)$/.ltx(w) && /^(lea|leat|lei|ledje)$/.ltx(nx) && nn && /^(N|A|M)\..*(Nom|Attr)/.ltx(nn.tg || "") && !/[.,;!?]/.ltx(toks[i + 1].punct || "")) {
      const pl = /^(geain|main)$/.ltx(w), pt = /^(lei|ledje)$/.ltx(nx), human = /^gea/.ltx(w);
      put(i, human ? "who" : "that"); put(i + 1, pt ? "had" : pl ? "have" : "has"); return;
    }
    if (/^(olles|oppa)$/.ltx(w) && !t.fixed && /^N\.Sg/.ltx(toks[i + 1]?.tg || "") && /^whole$/i.ltx(String(out[i][0] || ""))) { out[i][0] = "the whole"; }
    if (i > 0 && !t.fixed && /^gu(o?immi?|o?ibm)[iá]?/.ltx(w) && /^(goabbat|guhtet|guhtege|guđet|goabbatge)$/.ltx(p)) {
      put(i - 1, ""); put(i, (/guin$|^gu(o)?immiin/.ltx(w) ? "with " : /ist/.ltx(w) ? "from " : /^guo?ibm/.ltx(w) ? "to " : "") + "each other");
    }
  });
}
const SEN_COMMON = { __proto__: null, lávka: ["^(the |a )?backpack$", "bag"], lihtti: ["^(the |a )?container$", "dish"], stoahkat: ["^to be noisy", "to play"], buohcci: ["^(the |a )?patient$", "sick"], "lássa": ["^(the |a )?lock$", "glass"] };
function smeEngRealize1(toks, words) {
  words = words.map((x) => [...x]);
  toks = toks.map((t, k) => { if (!(t.unknown && !t.lemma && !t.name) || !/^\[/.ltx(String(words[k][0] || ""))) return t; const r = senLemmaOf(t.clean); if (!r) return t; words[k][0] = r.gloss; return { ...t, lemma: r.lemma, unknown: false }; });
  const out = words.map((x) => [...x]), info = toks.map((t) => { const sf = String(t.clean || "").toLowerCase(); if ((t.punct && !t.clean) || t.fixed || (t.name && typeof sentNameCase === "function" && sentNameCase(t))) return null; if ((t.unknown || (t.name && !t.lemma)) && !(t.unknown && t.lemma) && !(SEN_NEG[sf] !== undefined || SEN_PRON[sf] || SEN_GEN[sf] || SEN_LOC[sf] || /^(go|gal|de|das|dás|dan|dat|dát|dán|diet|dien|duot|daid|dáid|ieš|ieža|maid|(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai)ge)$/.ltx(sf))) return null; return senTags(t); });
  const tagOf = (i, re) => (info[i]?.tags || []).find((x) => re.test(x));
  if (!(typeof window !== "undefined" && window.NO_ENG_MUOTO)) senFixed(toks, out, info);
  const isQ = toks.some((t) => /\?/.ltx(t.punct || ""));
  const whole = toks.map((t) => t.clean || "").filter(Boolean).join(" ").toLowerCase();
  if (SEN_PHRASE[whole]) { out.forEach((x, k) => { x[0] = k === 0 ? SEN_PHRASE[whole] : ""; }); return out; }
  // Kyltti: <tekeminen> buorggos = No smoking / No parking (ennen "The smoking prohibited"; testi 10.12.)
  if (toks.length === 2 && String(toks[1].clean || "").toLowerCase() === "buorggos") {
    const g = String(out[0][0] || "").lrp(/^(the|a|an)\s+/i, "").trim();
    if (/^[a-z]+ing$/i.ltx(g)) { out[0][0] = "No " + g.toLowerCase(); out[1][0] = ""; return out; }
    if (g) { out[0][0] = g.charAt(0).toUpperCase() + g.slice(1); out[1][0] = "prohibited"; return out; }
  }
  // Passiivin partisiippi yksinään (kyltti): Giddejuvvon = Closed, Čállojuvvon = Written (yötyö 10.12.)
  { const w1 = toks.map((t, k) => k).filter((k) => /\p{L}/u.ltx(toks[k].clean || ""));
    if (w1.length === 1 && /(juvvon|uvvon|ovvon)$/i.ltx(toks[w1[0]].clean || "") && /t$/.ltx(toks[w1[0]].lemma || "")) {
      const g = String(out[w1[0]][0] || "").lrp(/^to /, "").split(/[,;]\s*/)[0];
      if (g && /^[a-z]+$/.ltx(g)) out[w1[0]][0] = senPP(g);
    } }
  // Merkitys yhteydestä: valitaan sanakirjan englanninkielisistä merkityksistä se, jota rakenne vaatii (09.12.)
  const nextC = (i) => toks.findIndex((x, k) => k > i && !(x.punct && !x.clean));
  if (isQ && /^gos$/i.ltx(String(toks[0]?.clean || "")) && toks.filter((x) => x.clean).length <= 3) {  // Gos (don) boađát? = Where are you from?
    const b = toks.findIndex((x, k) => k > 0 && x.lemma === "boahtit" && (info[k]?.tags || []).some((g) => /^Ind\+Prs\+/.ltx(g)));
    if (b > 0) { const fin0 = (info[b].tags || []).find((g) => /^Ind\+Prs\+(Sg2|Pl2|Du2)$/.ltx(g)) || (info[b].tags || []).find((g) => /^Ind\+Prs\+/.ltx(g)); const p = fin0.split("+")[2];
      out.forEach((x, k) => { x[0] = ""; }); out[0][0] = "Where " + ({ __proto__: null, Sg1: "am I", Sg3: "is he", Pl1: "are we", Pl3: "are they", Du1: "are we", Du3: "are they" }[p] || "are you") + " from"; return out; }
  }
  for (let i = 0; i < toks.length; i++) {
    const inf = info[i]; if (!inf) continue;
    const lem = toks[i].lemma || "", n = nextC(i), ni = n >= 0 ? info[n] : null, g0 = String(out[i][0] || "");
    const adjEss = ni && (ni.pos === "A" || (ni.tags || []).some((g) => /(^|\+)Ess$/.ltx(g)) || /^dego$/i.ltx(String(toks[n].clean || "")));
    const fin = (inf.tags || []).some((g) => /^Ind\+(Prs|Prt)\+/.ltx(g));
    // Tavallisin merkitys ensin (mánát stohket = the children play, ei "are noisy"; buohcci = sick, ei "patient"; 25.12.)
    { const cm = SEN_COMMON[lem || inf.surf || ""]; if (cm && !toks[i].choice && !/^buohccit$/i.ltx(toks[i].clean || "") && new RegExp(cm[0]).ltx(g0)) out[i][0] = cm[1]; }
    if (lem === "šaddat" && fin && adjEss) out[i][0] = "to become";
    else if (lem === "šaddat" && fin && ni && (ni.tags || []).includes("Inf")) { out[i][0] = "to have"; out[n][0] = "to " + String(out[n][0] || "").lrp(/^to /, ""); info[n] = null; }
    // ei kun adjektiivin/järjestysluvun jälkeen tulee paikka (orun nuppi etášas = I live on the second floor; testi 10.12.)
    else if (lem === "orrut" && fin && adjEss && !(info[nextC(n)]?.tags || []).some((g) => /(Loc|Ill)$/.ltx(g))) out[i][0] = "to seem";
    else if (lem === "lohkat" && fin && i > 0 && /,/.ltx(String(toks[i - 1].punct || "")) && n >= 0 && (SEN_PRON[ni?.surf || ""] || toks[n].name)) {  // ..., lohká son = he says
      const prt = (inf.tags || []).some((g) => /^Ind\+Prt/.ltx(g)), sj = SEN_PRON[ni?.surf || ""] ? (SEN_PRON[ni.surf][0] === "he" && /she/i.ltx(String(out[n][0])) ? "she" : SEN_PRON[ni.surf][0]) : out[n][0];
      out[i][0] = sj + " " + (prt ? "said" : SEN_PRON[ni?.surf || ""] && !/^(he|she)$/.ltx(sj) ? "say" : "says"); out[n][0] = ""; info[i] = null; info[n] = null; continue;
    }
    const comp = (inf.tags || []).some((g) => /^Comp\+/.ltx(g)), sup = (inf.tags || []).some((g) => /^Superl\+/.ltx(g));
    // Mii leat váibasat = We are tired, ei "more tired": sama muoto on monikon nominatiivi; vertailu vain, kun go seuraa (25.12.)
    const plPred = comp && !sup && (inf.tags || []).includes("Pl+Nom") && i > 0 && /^(leat|leatgo|leaba|letne|leahppi|leigga|leimme|leidde|ledje|ledjego|leimmet|leiddet|lehpet|eai|eat|ehpet)$/i.ltx(String(toks[i - 1]?.clean || "")) && !/^go$/i.ltx(String(toks[i + 1]?.clean || ""))
      && !toks.slice(0, i).some((x) => /^(vel|ain|olu|ollu|veaháš|mađe|dađe)$/i.ltx(x.clean || ""));
    if (plPred && inf.pos === "A" && g0 && !/^\[/.ltx(g0)) { out[i][0] = g0.lrp(/^(to|a|an|the) /, "").split(/,\s*/)[0]; info[i] = { ...inf, pos: "Adeg" }; }
    if ((comp || sup) && !plPred && inf.pos === "A" && g0 && !/^\[/.ltx(g0)) { out[i][0] = senDegree(g0.lrp(/^to /, "").split(/,\s*/)[0], sup); if (sup && !(i > 0 && (info[i - 1]?.tags || []).some((x) => /Gen$/.ltx(x)))) out[i][0] = "the " + out[i][0]; info[i] = { ...inf, pos: "Adeg" }; }
  }
  { const m = toks.findIndex((x) => /^mađe$/i.ltx(String(x.clean || ""))), d = toks.findIndex((x) => /^dađe$/i.ltx(String(x.clean || "")));  // mađe stuorát, dađe buoret = the bigger, the better
    if (m >= 0 && d > m) { out[m][0] = m === 0 ? "The" : "the"; out[d][0] = "the"; info[m] = null; info[d] = null; } }
  let finRec = null;
  let subjPerson = null, subjSeen = false;
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i]; let inf = info[i];
    // Kielteinen käsky: Ále mana = Don't go, Allet = Don't (09.12.); ále jää usein ilman analyysia
    if (/^(ále|ale|alli|allet|allot|allo)$/i.ltx(String(t.clean || ""))) {
      const nv = toks.findIndex((x, k) => k > i && !(x.punct && !x.clean));
      if (nv > 0) { out[i][0] = "don't"; const g = String(out[nv][0] || "").lrp(/^to /, "").lrp(/\/.*$/, ""); out[nv][0] = g; info[nv] = null; subjSeen = true; continue; }
    }
    // Kääntämättä jäänyt saamen sana (Hivsset: englannin merkitys "(earth)-closet" hylättiin): Wiktionary-reitti kuten
    // tuntemattomalle (yötesti 11.12.); erisnimet (iso alkukirjain perusmuodossa) jäävät
    if (!t.inchAlg && String(out[i][0] || "") && String(out[i][0] || "").toLowerCase() === String(t.clean || "").toLowerCase()) {
      // Virkkeen alussa isolla (Hivsset): vain jos pienellä kirjoitettu sana on sanakirjan substantiivi eikä iso asu ole nimi
      // (Biret, Máhtte jäävät)
      const low = String(t.clean).toLowerCase();
      let commonN = false;
      try { commonN = i === 0 && !t.lemma && all("SELECT pos FROM dictionary WHERE sme_lemma = ? LIMIT 1", [low])[0]?.pos === "N" && !all("SELECT 1 FROM dictionary WHERE sme_lemma = ? LIMIT 1", [t.clean]).length; } catch (e) { /* vanha */ }
      const rg = t.lemma && !/^\p{Lu}/u.ltx(t.lemma) ? senRevGloss(t.lemma) : commonN ? senRevGloss(low) : null;
      if (rg) out[i][0] = commonN && !SEN_MASS.test(rg) ? "The " + rg : rg.lrp(/^to /, "");
    }
    if (!inf) { if (!(t.punct && !t.clean) && !subjSeen && i === 0) subjSeen = true; continue; }
    const s = inf.surf, nxt = toks.findIndex((x, k) => k > i && !(x.punct && !x.clean));
    // Sámi substantiivin edellä = Sámi (Sámi giella = Sámi language, ei "Sami person language"; 09.12.)
    if (s === "sámi" && nxt >= 0 && (info[nxt]?.tags || []).some((x) => /^(Sg|Pl)\+/.ltx(x)) && info[nxt]?.pos !== "V") { out[i][0] = "Sámi"; continue; }
    // Kollektiivinen lukusana subjektina (Gávccis jienastedje = Eight voted, ei "Eight they voted"; 09.12.)
    if (!subjSeen && /^(guovttis|golmmas|njealjis|viđas|guđas|čiežas|gávccis|ovccis|logis)$/.ltx(s)) { subjSeen = true; out[i][0] = SEN_COLL[s]; continue; }
    // Yksinään tervehdyksenä: Bures! = Hello!
    if (s === "bures" && toks.filter((x) => !(x.punct && !x.clean)).length === 1) { out[i][0] = "hello"; continue; }
    if (/^(veahá|veaháš|veahás)$/.ltx(s)) { out[i][0] = "a little"; continue; }
    // hui = very (ei porojen ajohuuto); hui/nu ollu + substantiivi = a lot of / so much (yötyö 09.12.)
    if (s === "hui" && nxt >= 0 && toks[nxt].clean) { out[i][0] = String(toks[nxt].clean).toLowerCase() === "ollu" ? "" : "very"; continue; }
    if (/^(ollu|ollut)$/.ltx(s) && nxt >= 0 && /^(N|)$/.ltx(info[nxt]?.pos ?? "x") && (info[nxt]?.tags || []).some((g) => /^(Sg|Pl)\+(Gen|Acc|Nom)$/.ltx(g)) && !SEN_PO[String(toks[nxt].clean || "").toLowerCase()]) {
      const plN = (info[nxt].tags || []).some((g) => /^Pl\+/.ltx(g)) && !(info[nxt].tags || []).some((g) => /^Sg\+/.ltx(g));
      out[i][0] = s === "ollut" ? "many" : "a lot of"; continue;  // ollut girjjit = many books
    }
    if (s === "ollu" && i > 0 && String(toks[i - 1].clean || "").toLowerCase() === "hui") { out[i][0] = "very much"; continue; }
    // Jälkiasema: substantiivi/pronomini + birra = about X (Son hupmá mu birra = He speaks about me; evttohusa vuostá = against the proposal)
    if (SEN_PO[s] && i > 0 && !sentPoConj(toks, i) && !(nxt >= 0 && /^(ovdal|maŋŋá|maŋŋel|badjel|čađa|birra)$/.ltx(s) && (info[nxt]?.tags || []).some((x) => /^(Sg|Pl)\+Gen$/.ltx(x)))) {
      const p = (() => { for (let k = i - 1; k >= 0; k--) if (!(toks[k].punct && !toks[k].clean)) return k; return -1; })();
      const ps = p >= 0 ? String(toks[p].clean || "").toLowerCase() : "", pt = p >= 0 ? info[p]?.tags || [] : [];
      const objOk = p >= 0 && out[p][0] && (SEN_PO_PRON[ps] || pt.some((x) => /\+(Gen|Acc)$/.ltx(x)));
      if (objOk && !/^(in|to|with|from|as|about|against) /.ltx(String(out[p][0]))) {
        const motion = toks.slice(0, p).some((x) => /^(vázzit|čuoigat|viehkat|ruohttat|vuodjit|girdit|mannat|johtit|vázzašit)$/.ltx(x.lemma || ""));
        const prep = s === "birra" && motion ? "around" : SEN_PO[s];
        let o = SEN_PO_PRON[ps] || String(out[p][0]);
        if (!SEN_PO_PRON[ps] && (info[p]?.pos === "N" || (!info[p]?.pos && !senIsAdj(ps, info[p]))) && !/^(the|a|an|my|your|his|her|our|their|this|that|these|those) /i.ltx(o) && !/^\p{Lu}/u.ltx(o) && !SEN_MASS.test(o)) o = "the " + o;
        // Määrite edellä (10 000 jagi ovdal, gaskavahku ija mielde): prepositio koko lausekkeen eteen, ei artikkelia
        let k0 = p;
        while (k0 > 0 && !(toks[k0 - 1].punct && !toks[k0 - 1].clean) && (/^\d[\d\s]*$/.ltx(String(toks[k0 - 1].clean || "")) || (info[k0 - 1]?.tags || []).some((x) => x === "Attr" || x === "Num") || ((info[k0 - 1]?.tags || []).some((x) => /^(Sg|Pl)\+Gen$/.ltx(x)) && !(info[k0 - 1]?.tags || []).some((x) => /\+Acc$/.ltx(x))) || info[k0 - 1]?.pos === "Num")) k0--;
        if (k0 < p) { out[k0][0] = prep + " " + out[k0][0]; out[i][0] = ""; continue; }
        out[p][0] = prep + " " + o; out[i][0] = ""; continue;
      }
    }
    if (s === "go" && isQ && i > 0) { out[i][0] = ""; continue; }
    if (s === "go" && i > 0) { out[i][0] = /(er|more)$/.ltx(String(out[i - 1][0] || "")) ? "than" : "when"; continue; }
    const DEM = { __proto__: null, dát: "this", dán: "this", dat: i === 0 ? "that" : "it", dan: "it", diet: "that", dien: "that", duot: "that", duon: "that", dáid: "these", daid: "them", dáin: "these", dain: "those" };
    if (DEM[s] !== undefined) { const nN = nxt >= 0 && (info[nxt]?.tags || []).some((x) => /^(Sg|Pl)\+/.ltx(x)) && info[nxt]?.pos === "N"; out[i][0] = nN && s === "dan" ? "that" : nN && s === "dat" ? "that" : DEM[s]; if (i === 0) subjSeen = true; continue; }
    if (s === "ieš" || s === "ieža") { out[i][0] = ({ __proto__: null, Sg1: "myself", Sg2: "yourself", Pl1: "ourselves", Pl2: "yourselves", Pl3: "themselves" })[subjPerson] || "himself"; continue; }
    if (s === "maid" && i === 0 && isQ) { out[i][0] = "what"; continue; }
    // Relatiivinen maid substantiivin jälkeen (Gávdnen gahpira maid ledjen láhppán = I found the cap that I had lost; yötyö 09.12.)
    if (s === "maid" && i > 1 && ["N", ""].includes(info[i - 1]?.pos ?? "x") && (info[i - 1].tags || []).some((g) => /^(Sg|Pl)\+(Nom|Acc|Gen)$/.ltx(g))) {
      const fin = (x) => x?.pos === "V" && (x.tags || []).some((g) => /(Sg|Du|Pl)[123]$/.ltx(g));
      const pron = (x) => x && x.pos !== "V" && (x.tags || []).includes("Nom") && !(x.tags || []).some((g) => /^(Sg|Pl)\+/.ltx(g));
      const before = info.slice(0, i - 1).some(fin), after = fin(info[i + 1]) || pron(info[i + 1]) && fin(info[i + 2]);
      if (before && after && !toks.slice(0, i).some((t) => /[,;:]/.ltx(t.punct || ""))) {
        // Pudonnut subjekti verbin persoonasta (ledjen = I had)
        const per = fin(info[i + 1]) ? ((info[i + 1].tags || []).join(" ").lmx(/(Sg1|Sg2|Du1|Du2|Pl1|Pl2|Pl3)\b/) || [])[1] : null;
        out[i][0] = "that" + (per ? " " + { __proto__: null, Sg1: "I", Sg2: "you", Du1: "we", Du2: "you", Pl1: "we", Pl2: "you", Pl3: "they" }[per] : "");
        continue;
      }
    }
    if (s === "bures" && String(toks[nxt]?.clean || "").toLowerCase() === "boahtin") { out[i][0] = "Welcome"; out[nxt][0] = ""; info[nxt] = null; continue; }
    if (s === "bures") { out[i][0] = "well"; continue; }
    if (s === "mannan" && nxt >= 0 && /^(jagi|vahku|mánu|geasi|dálvvi|giđa|čavčča|ija|eahkeda|vuossárgga|maŋŋebárgga|gaskavahku|duorastaga|bearjadaga|lávvardaga|lávvordaga|sotnabeaivvi|mánnodaga)$/.ltx(String(toks[nxt].clean || "").toLowerCase())) { out[i][0] = "last"; continue; }
    if (s === "gal") { out[i][0] = ""; continue; }
    if (s === "de" && i === 0) { out[i][0] = "then"; continue; }
    if (nxt >= 0 && isQ && String(toks[nxt].clean || "").toLowerCase() === "go") { inf = { ...inf, clit: "go" }; info[i] = inf; }  // kopio: senTags-välimuistin oliota ei saa muuttaa (25.12.)
    if ((/^\[/.ltx(String(out[i][0] || "")) || String(out[i][0] || "").split(" ").length > 3) && t.lemma && !t.inchAlg) { const rg = senRevGloss(t.lemma); if (rg) out[i][0] = rg; }
    // Yhdyssanan osa hakasulkeissa (Hotel [bargit]): osan perusmuoto taivutustaulukoista, sitten sama Wiktionary-reitti (09.12.)
    if (/\S \[[\p{L}-]+\]|\[[\p{L}-]+\] \S/u.ltx(String(out[i][0] || ""))) out[i][0] = String(out[i][0]).lrp(/\[([\p{L}-]+)\]/gu, (m, w) => senSurfaceGloss(w) || m);
    out[i][0] = String(out[i][0] || "").lrp(/^(?:a |the )?(?:north )?s[aá]a?mi language$/i, "Sámi").lrp(/^(\p{Lu}\p{Ll}+) language$/u, "$1");  // Norwegian language = Norwegian
    let glossNow = out[i][0];
    if (toks[i].command && !toks[i].choice && /^to \p{Ll}/u.ltx(glossNow)) { out[i][0] = glossNow.lrp(/^to /, ""); subjSeen = true; continue; }  // Riŋge doaktárii! = Call (25.12.)
    // Persoonapronominit
    if (SEN_PRON[s] && !(s === "mii" && isQ && i === 0 && !tagOf(nxt, /Pl1$/))) { const [e, p] = SEN_PRON[s]; out[i][0] = s === "son" && /she/i.ltx(glossNow) ? "she" : e; subjPerson = p; subjSeen = true; continue; }
    if (s === "mii" && isQ) { out[i][0] = "what"; continue; }
    // leat + genetiivipronomini lauseen lopussa = mine/yours (Dát girji lea mu = This book is mine; yötyö 09.12.)
    if (SEN_GEN[s] && i > 0 && (/[.!?]/.ltx(t.punct || "") || nxt < 0) && SEN_LEAT.has(String(toks[i - 1].clean || "").toLowerCase())) {
      const own = { __proto__: null, mu: "mine", du: "yours", su: "his", min: "ours", din: "yours", sin: "theirs", munno: "ours", dudno: "yours", sudno: "theirs" }[s];
      if (own) { out[i][0] = own; continue; }
    }
    if (/^(guhte|guđet)$/.ltx(s) && nxt >= 0 && (info[nxt]?.pos === "N" || /^(Sg|Pl)\+Nom$/.ltx((info[nxt]?.tags || [])[0] || ""))) { out[i][0] = "which"; continue; }
    if (SEN_GEN[s] && (t.lemma === "" || /^(mun|mon|don|son|mii|dii|sii|moai|doai|soai)$/.ltx(t.lemma))) { const n = nxt >= 0 ? info[nxt] : null; out[i][0] = n && (n.tags || []).some((x) => /^(Sg|Pl|Comp|Superl)\+|^Attr$/.ltx(x)) && !(n.tags || []).some((x) => /^(Ind|Inf|PrfPrc)/.ltx(x)) ? SEN_GEN[s][0] : SEN_GEN[s][1]; continue; }  // + mu buoremus ustit = my best friend
    if (SEN_ILL[s]) { out[i][0] = SEN_ILL[s]; continue; }
    if (/^(das|dás)$/.ltx(s) && i === 0 && nxt >= 0 && SEN_LEAT.has(info[nxt]?.surf || "")) { out[i][0] = "It"; out[nxt][0] = tagOf(nxt, /Prt/) ? "had" : "has"; info[nxt] = null; subjSeen = true; continue; }
    // Nieiddas lea heasta = The girl has a horse; Galbarihcis eai leat bánit = Turtles do not have teeth
    if (!SEN_LOC[s] && (inf.tags || []).some((g) => /^(Sg|Pl)\+Loc$/.ltx(g)) && !subjSeen && nxt >= 0 && (SEN_LEAT.has(info[nxt]?.surf || "") || SEN_NEG[info[nxt]?.surf || ""] !== undefined) && !/^\[/.ltx(glossNow)) {
      const pl = (inf.tags || []).some((g) => g === "Pl+Loc") && !(inf.tags || []).some((g) => g === "Sg+Loc");
      const subj = (i === 0 && !/^\p{Lu}/u.ltx(glossNow) ? "The " : "") + (pl ? senPlural(glossNow) : glossNow);
      const aft = toks.findIndex((x, k) => k > nxt && !(x.punct && !x.clean)), aftPos = aft > 0 ? info[aft]?.pos || "" : "";
      const aftNP = aftPos === "A" && (info[aft].tags || []).includes("Attr") && !(info[aft].tags || []).some((g) => /\+Nom$/.ltx(g));  // Nieiddas lea vilges heasta = The girl has a white horse
      if (SEN_LEAT.has(info[nxt].surf) && /^(A|V)$/.ltx(aftPos) && !aftNP) { out[i][0] = "in " + String(glossNow).lrp(/^in /, ""); out[nxt][0] = tagOf(nxt, /Prt/) ? "it was" : "it is"; info[nxt] = null; subjSeen = true; continue; }  // Beaivečuovggas lea buorre bargat = In daylight it is good to work
      if (SEN_LEAT.has(info[nxt].surf)) { const prt = !!tagOf(nxt, /Prt/); out[i][0] = subj; out[nxt][0] = prt ? "had" : pl ? "have" : "has"; info[nxt] = null; subjSeen = true; continue; }
      const v = toks.findIndex((x, k) => k > nxt && SEN_LEAT.has(info[k]?.surf || ""));
      if (v > 0) { const prt = !!tagOf(v, /Prt/) || (info[v].tags || []).includes("PrfPrc"); out[i][0] = subj; out[nxt][0] = prt ? "did not" : pl ? "do not" : "does not"; out[v][0] = "have"; info[nxt] = null; info[v] = null; subjSeen = true; continue; }
    }
    if (/^(dás|dáppe|deike)$/.ltx(s)) { out[i][0] = "here"; continue; }
    if (s === "dohko") { out[i][0] = "there"; continue; }
    if (/^(das|doppe)$/.ltx(s)) { out[i][0] = s === "das" && i > 0 && (info[i - 1]?.tags || []).some((g) => /^Ind\+/.ltx(g)) ? "it" : "there"; continue; }
    if (s === "ruovttus") { out[i][0] = "at home"; continue; }
    if (s === "ruoktot" || s === "ruoktut") { out[i][0] = "home"; continue; }
    if (s === "eret" && i > 0 && (info[i - 1]?.tags || []).some((g) => /Loc$/.ltx(g))) { out[i - 1][0] = "from " + String(out[i - 1][0]).lrp(/^in /, ""); out[i][0] = ""; continue; }
    // Omistus: Mus lea X = I have X
    if (SEN_LOC[s] && nxt >= 0 && (SEN_LEAT.has(info[nxt]?.surf || "") || /^(leat|leahkit)$/.ltx(toks[nxt].lemma || ""))) {
      const p = SEN_LOC[s], prt = !!tagOf(nxt, /Prt/);
      out[i][0] = SEN_SUBJ[p]; out[nxt][0] = prt ? "had" : p === "Sg3" ? "has" : "have"; info[nxt] = null; subjSeen = true; continue;
    }
    if (SEN_LOC[s] && nxt >= 0 && SEN_NEG[info[nxt]?.surf || ""] !== undefined) {
      const p = SEN_LOC[s], v = toks.findIndex((x, k) => k > nxt && (SEN_LEAT.has(info[k]?.surf || "") || /^(leat|leahkit)$/.ltx(x.lemma || "")));
      if (v > 0) { const prt = !!tagOf(v, /Prt/); out[i][0] = SEN_SUBJ[p]; out[nxt][0] = prt ? "did not" : p === "Sg3" ? "does not" : "do not"; out[v][0] = "have"; info[nxt] = null; info[v] = null; subjSeen = true; continue; }
    }
    // Kieltoverbi + pääverbi
    // Kielto + -ge rinnastuksessa (eat máhte lohkat eatge čállit = can't read or write; ii boađe iige čuojat = doesn't come or play)
    if (/^(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai)ge$/.ltx(s) && i > 0 && toks.slice(0, i).some((x) => SEN_NEG[String(x.clean || "").toLowerCase()] !== undefined)) { out[i][0] = "or"; continue; }
    const geNeg = /^(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai)ge$/.ltx(s), sN = geNeg ? s.slice(0, -2) : s;  // Mun inge dieđe = I don't know either
    if (SEN_NEG[sN] !== undefined && (geNeg || !t.lemma || /^(ii|ean)$/.ltx(t.lemma || "") || t.lemma === s)) {  // in = in (Mun in bora = I don't eat)
      const p = SEN_NEG[sN], v = toks.findIndex((x, k) => k > i && info[k] && (info[k].tags || []).some((g) => /ConNeg|PrfPrc/.ltx(g)));
      if (v > 0) {
        const vt = info[v].tags, past = vt.some((g) => /Prt\+ConNeg/.ltx(g)) || vt.some((g) => g === "PrfPrc") && !vt.some((g) => /ConNeg/.ltx(g));
        const g0 = String(out[v][0] || "").lrp(/^to /, "");
        // Oktage ii boahtán = Nobody came (ei "Anyone didn't come"): kielto siirtyy subjektiin, verbi myöntömuotoon
        const pk = i > 0 ? String(toks[i - 1].clean || "").toLowerCase() : "";
        if (/^(oktage|aktage)$/.ltx(pk) && p === "Sg3" && g0 && !/^\[/.ltx(g0) && !SEN_MODAL[toks[v].lemma]) {
          const be = /^(leat|leahkit)$/.ltx(toks[v].lemma || "") || SEN_LEAT.has(info[v].surf);
          out[i - 1][0] = /^\p{Lu}/u.ltx(String(toks[i - 1].clean || "")) ? "Nobody" : "nobody";
          out[i][0] = ""; out[v][0] = be ? (past ? "was" : "is") : senVerb(g0, past ? "Prt" : "Prs", "Sg3");
          info[v] = null; info[i - 1] = null; subjSeen = true; continue;
        }
        // Kielteinen perfekti: in leat boahtán = I haven't come, it lean diehtán = you hadn't known (yötyö 09.12.)
        const isLeatV = /^(leat|leahkit)$/.ltx(toks[v].lemma || "") || SEN_LEAT.has(info[v].surf);
        const ppN = isLeatV ? toks.findIndex((x, k) => k > v && k <= v + 3 && info[k] && (info[k].tags || []).includes("PrfPrc") && !(x.punct && !x.clean)) : -1;
        if (ppN > 0 && !toks.slice(v, ppN).some((x) => /[,.;:!?]/.ltx(x.punct || ""))) {
          out[i][0] = past || /^lean$/i.ltx(String(toks[v].clean || "")) && p !== "Sg1" ? "hadn't" : p === "Sg3" ? "hasn't" : "haven't";
          out[v][0] = "";
          const pw = String(out[ppN][0] || "").lrp(/^to /, ""), first = pw.split(" ")[0], rest = pw.split(" ").slice(1).map((x) => " " + x).join("");
          out[ppN][0] = /^(leat|leahkit)$/.ltx(toks[ppN].lemma || "") || /^leamaš$/i.ltx(String(toks[ppN].clean || "")) ? "been" : senPP(first) + rest;
          info[ppN] = null;
          // Välissä vel = yet lopussa (Son ii leat vel boahtán = He hasn't come yet), goasge = never (I have never been)
          for (let k = v + 1; k < ppN; k++) {
            const kw = String(toks[k].clean || "").toLowerCase();
            if (kw === "vel") { out[k][0] = ""; out[ppN][0] += " yet"; info[k] = null; }
            if (kw === "goasge" || kw === "goassege" || kw === "goassige") { out[k][0] = "never"; out[i][0] = out[i][0].lrp(/n't$/, ""); info[k] = null; }
          }
        } else if (isLeatV) { out[i][0] = past ? (p === "Sg1" || p === "Sg3" ? "was not" : "were not") : p === "Sg1" ? "am not" : p === "Sg3" ? "is not" : "are not"; out[v][0] = ""; }
        else if (SEN_MODAL[toks[v].lemma]) { out[i][0] = SEN_MODAL[toks[v].lemma][past ? 1 : 0] + " not"; out[v][0] = ""; }
        else if (toks.slice(i + 1, v).some((x) => /^(goasge|goassege|goassige)$/i.ltx(String(x.clean || ""))) && g0 && !/ /.ltx(g0)) {
          // in goassege juga = I never drink, ii goassege boađe = he never comes (yötyö 10.12.)
          out[i][0] = "never"; out[v][0] = senVerb(g0, past ? "Prt" : "Prs", p);
          for (let k = i + 1; k < v; k++) if (/^(goasge|goassege|goassige)$/i.ltx(String(toks[k].clean || ""))) { out[k][0] = ""; info[k] = null; }
        }
        else { out[i][0] = past ? "did not" : p === "Sg3" ? "does not" : "do not"; out[v][0] = g0; }
        info[v] = null;
        // Arkikielen lyhenne kuten viitekäännöksissä (I don't eat meat, can't, won't; yötyö 09.12.: held +0,15, dev +0,6)
        out[i][0] = String(out[i][0]).lrp(/\b(do|does|did|is|are|was|were|could|should|would|must|have|has|had) not\b/, "$1n't").lrp(/\bcan not\b/, "can't").lrp(/\bwill not\b/, "won't");
        if (geNeg) { if (String(out[v][0] || "")) out[v][0] += " either"; else out[i][0] += " either"; }
        if (!subjSeen && /^(Sg1|Sg2|Pl1|Pl2|Du1|Du2|Pl3|Du3)$/.ltx(p)) out[i][0] = SEN_SUBJ[p] + " " + out[i][0];
        subjSeen = true; continue;
      }
    }
    const fins = (inf.tags || []).filter((g) => /^Ind\+(Prs|Prt)\+(Sg|Pl|Du)\d$/.ltx(g)), fin = (subjPerson && fins.find((g) => g.endsWith(subjPerson))) || (inf.clit === "go" && !subjSeen && fins.find((g) => g.endsWith("Sg2"))) || (subjSeen && !subjPerson && fins.find((g) => /\+(Sg3|Pl3)$/.ltx(g))) || fins[0];
    if (fin && t.lemma === "lávet") { const [, tense, person] = fin.lmx(/^Ind\+(Prs|Prt)\+(\w+)$/); const nI = toks.findIndex((x, k) => k > i && k <= i + 3 && info[k] && (info[k].tags || []).includes("Inf")); if (nI > 0) { out[i][0] = (!subjSeen && person !== "Sg3" ? SEN_SUBJ[person] + " " : "") + (tense === "Prt" ? "used to" : "usually"); out[nI][0] = tense === "Prt" ? String(out[nI][0]).lrp(/^to /, "") : senVerb(out[nI][0], "Prs", person); info[nI] = null; subjSeen = true; continue; } }  // láve biškut = usually screams }
    if (fin && (/^to /.ltx(glossNow) || (inf.pos === "V" && glossNow && !/^\[/.ltx(glossNow) && !/^\p{Lu}/u.ltx(glossNow)) || SEN_MODAL[t.lemma || ""] || /^(leat|leahkit)$/.ltx(t.lemma || "") || SEN_LEAT.has(s))) {
      const [, tense, person] = fin.lmx(/^Ind\+(Prs|Prt)\+(\w+)$/);
      const lem = t.lemma || (SEN_LEAT.has(s) ? "leat" : "");
      if (lem === "gullat" && nxt >= 0 && (info[nxt]?.tags || []).some((x) => /\+Ill$/.ltx(x))) glossNow = "to belong";  // gullá Jovnnii = belongs to Jovnna
      let v = SEN_MODAL[lem] ? SEN_MODAL[lem][tense === "Prt" ? 1 : 0] : /^(leat|leahkit)$/.ltx(lem) ? senVerb("be", tense, person) : senVerb(glossNow, tense, person);
      // leat + partisiippi = perfekti (lean boahtán = have come)
      const pasv = (k) => /(uvvon|ovvon)$/.ltx(String(toks[k].clean || "").toLowerCase()) && (info[k].pos === "V" || /^to /.ltx(String(out[k][0] || "")));  // lea čájehuvvon = has been shown
      // Ei pilkun yli (Go mun ledjen mánná, mun orron = When I was a child, I lived; yötyö 10.12.)
      const pp = toks.findIndex((x, k) => k > i && k <= i + (String(toks[i + 1]?.clean || "").toLowerCase() === "go" ? 4 : 3) && info[k] && !toks.slice(i, k).some((y) => /[,.;:!?]/.ltx(y.punct || "")) && ((info[k].tags || []).includes("PrfPrc") || pasv(k)));
      if (/^(leat|leahkit)$/.ltx(lem) && pp > 0) { v = (tense === "Prt" ? "had" : person === "Sg3" ? "has" : "have") + (pasv(pp) ? " been" : ""); out[pp][0] = senPP(String(out[pp][0] || "").lrp(/^to /, "").split(" ")[0]) + String(out[pp][0] || "").lrp(/^to /, "").split(" ").slice(1).map((x) => " " + x).join(""); info[pp] = null; }
      // modaalin jälkeen perusmuoto ilman to-sanaa
      if (SEN_MODAL[lem] || /^(háliidit|liikot|ádjánit)$/.ltx(lem)) { const inf2 = toks.findIndex((x, k) => k > i && k <= i + 3 && info[k] && (info[k].tags || []).includes("Inf")); if (inf2 > 0 && SEN_MODAL[lem]) { out[inf2][0] = String(out[inf2][0] || "").lrp(/^to /, ""); info[inf2] = null; } }
      const pron = SEN_SUBJ[person];
      finRec = { i, v, tense, person, base: SEN_MODAL[lem] || /^(leat|leahkit)$/.test(lem) ? null : String(glossNow).replace(/^to /, ""), inserted: !subjSeen && person !== "Sg3", clit: inf.clit === "go" };
      if (inf.clit === "go") {  // kysymys: Leatgo don = Are you, Borratgo = Do you eat
        const nx2 = nxt >= 0 && String(toks[nxt].clean || "").toLowerCase() === "go" ? toks.findIndex((x, k) => k > nxt && !(x.punct && !x.clean)) : nxt;
        const sNext = nx2 >= 0 && SEN_PRON[info[nx2]?.surf || ""] ? nx2 : -1;
        const subj = sNext >= 0 ? "" : (person !== "Sg3" ? pron : "");
        if (/^(am|is|are|was|were|can|could|must|should|will|would|has|have|had)\b/.ltx(v)) { const [a, ...r] = v.split(" "); out[i][0] = a + (subj ? " " + subj : "") + (r.length ? " " + r.join(" ") : ""); if (sNext >= 0 && r.length) { out[i][0] = a; out[sNext][0] = out[sNext][0] + " " + r.join(" "); } }
        else { const aux = tense === "Prt" ? "did" : person === "Sg3" ? "does" : "do"; const base = String(glossNow).lrp(/^to /, ""); if (sNext >= 0) { out[i][0] = aux; out[sNext][0] = (SEN_PRON[info[sNext].surf] || [""])[0] + " " + base; info[sNext] = null; } else out[i][0] = aux + (subj ? " " + subj : "") + " " + base; }
      } else out[i][0] = (!subjSeen && person !== "Sg3" ? pron + " " : "") + v;
      subjSeen = true; continue;
    }
    if ((inf.tags || []).some((g) => /^Imprt\+(Sg2|Pl2|Du2)$/.ltx(g)) && /^to /.ltx(glossNow) && (i === 0 && !isQ || !(inf.tags || []).some((g) => /^Ind\+(Prs|Prt)\+(Sg|Pl|Du)/.ltx(g)))) { out[i][0] = glossNow.lrp(/^to /, ""); continue; }  // Mana = Go
    if ((inf.tags || []).includes("Inf") && /^to /.ltx(glossNow) === false && glossNow && !/^(be|have)$/.ltx(glossNow)) { out[i][0] = glossNow; continue; }
    // Substantiivit: monikko ja sijan prepositio
    const nts = (inf.tags || []).filter((g) => /^(Sg|Pl)\+(Nom|Acc|Gen|Loc|Ill|Com|Ess)$/.ltx(g)), nt = (["Sg+Nom", "Pl+Nom", "Sg+Acc", "Pl+Acc", "Sg+Loc", "Sg+Ill", "Pl+Loc", "Pl+Ill", "Sg+Com", "Pl+Com", "Sg+Gen", "Pl+Gen"].find((x) => nts.includes(x))) || nts[0] || ((inf.tags || []).includes("Ess") ? "Sg+Ess" : null);
    if (nt && glossNow && !/^\[/.ltx(glossNow) && !(inf.pos && !/^(N|Prop)$/.ltx(inf.pos))) {
      const [num, cs] = nt.split("+"); let g = glossNow;
      const numBefore = i > 0 && /^(guokte|golbma|njeallje|vihtta|guhtta|čieža|gávcci|ovcci|logi|čuohti|duhát|guovtti|golmma|njealji|viđa|guđa|\d+)$/.ltx(String(toks[i - 1].clean || "").toLowerCase()) && !/^1$/.ltx(String(toks[i - 1].clean || ""));
      if ((num === "Pl" || numBefore) && !/^\p{Lu}/u.ltx(g)) g = senPlural(g);
      const nextN = nxt >= 0 && (info[nxt]?.tags || []).some((x) => /^(Sg|Pl)\+/.ltx(x));
      const prevW = i > 0 ? String(out[i - 1][0] || "") : "", detBefore = /\b(my|your|his|her|our|their|the|a|an|this|that|these|those|its|\w+'s|\d+|two|three|four|five|many|all|every|some)$/i.ltx(prevW) || (i > 0 && (info[i - 1]?.tags || []).some((x) => /^(Sg|Pl)\+Gen$/.ltx(x) || x === "Attr"));
      const art = (inf.pos === "N" || (!inf.pos && !senIsAdj(s, inf) && !/(ble|ful|ous|ive|al|ic|less|y)$/.ltx(g))) && !/^\p{Lu}/u.ltx(g) && !detBefore && num === "Sg" && /^(Nom|Acc)$/.ltx(cs) && /\b(am|is|are|was|were|have|has|had)$/i.ltx(prevW) ? (/^[aeiou]/i.ltx(g) ? "an " : "a ") : "";
      if (!art && i > 1 && num === "Sg" && /^(Nom|Acc)$/.ltx(cs) && (inf.pos === "N" || !inf.pos) && info[i - 1]?.pos === "A" && /\b(am|is|are|was|were|have|has|had)$/i.ltx(String(out[i - 2][0] || "")) && !/^(a|an) /.ltx(String(out[i - 1][0]))) out[i - 1][0] = (/^[aeiou]/i.ltx(String(out[i - 1][0])) ? "an " : "a ") + out[i - 1][0];
      // Artikkeli yksikön substantiivin objektin ja sijaprepositioiden eteen (Oidnen beatnaga = I saw the dog, biilii = to the car; 09.12.)
      if (!art && i > 0 && num === "Sg" && inf.pos === "N" && !detBefore && !/^\p{Lu}/u.ltx(g) && /^(Acc|Ill|Loc|Com)$/.ltx(cs) && (!SEN_MASS.test(g) || cs === "Acc" && /^(school|town|church|bed)$/.ltx(g)) && !/\b(last|next|whole|such|no|any|what|which|whose|each|hundred|thousand)$/i.ltx(prevW) && !/ /.ltx(g)) g = SEN_ART_OBJ(cs, g, prevW) + g;
      // Adjektiivimäärite objektin edellä: artikkeli sen eteen (I saw a big dog, ennen "I saw big dog")
      else if (!art && i > 1 && num === "Sg" && cs === "Acc" && inf.pos === "N" && /^A\.Attr$/.ltx(toks[i - 1].tg || "") && !/^\p{Lu}/u.ltx(g) && /^[a-z]+$/.ltx(prevW) && !/^(my|your|his|her|our|their|the|a|an|this|that|these|those|its|many|all|every|some|much|more|most|other|another|same|such|no|any|last|next|whole|few|several|two|three|both|each|little)$/.ltx(prevW)
        && !/\b(my|your|his|her|our|their|the|a|an|this|that|these|those|its|some|any|no|two|three|four|five|six|one|every|each|[a-z]+'s)$/i.ltx(String(out[i - 2][0] || "")) && !/^(M|N\.Sg\.Gen|PP\.Gen)/.ltx(toks[i - 2].tg || "")) {
        const o = SEN_MASS.test(g) && !/^(school|town|church|bed)$/.ltx(g) ? "" : SEN_ART_OBJ("Acc", g, out[i - 2][0]) === "" ? "" : /^[aeiou]/.ltx(prevW) ? "an " : "a "; out[i - 1][0] = o + out[i - 1][0];
      }
      // Aikaväli: viikonpäivä/kuukausi Loc + seuraava Ill = from … to (mánnodagas bearjadahkii = from Monday to Friday; yötyö 10.12.)
      const span = cs === "Loc" && typeof SME_DAYS !== "undefined" && [toks[i], toks[i + 1]].every((x) => SME_DAYS.includes(x?.lemma || "") || SME_MONTHS.includes(x?.lemma || ""))
        && (info[i + 1]?.tags || []).some((x) => /(^|\+)Ill$/.ltx(x));
      g = cs === "Loc" ? (span || toks.slice(0, i).some((x) => /^(boahtit|vuolgit|máhccat|fárret|beassat|johtit)$/.ltx(x.lemma || "")) ? "from " : "in ") + g : cs === "Ill" ? "to " + g : cs === "Com" ? "with " + g : cs === "Ess" ? "as " + g : cs === "Gen" && nextN && !nts.includes(num + "+Acc") ? g + "'s" : art + g;
      // Ei yhden sanan tekstille (kyltti: Skuvla = School, ei "The school"; yötyö 10.12.)
      if (i === 0 && toks.filter((x) => /\p{L}/u.ltx(x.clean || "")).length > 1 && /^(Nom)$/.ltx(cs) && !/^\p{Lu}/u.ltx(g) && (inf.pos === "N" || !inf.pos) && !SEN_NO_PL.test(g.split(" ")[0]) && !/^(one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|\d)/i.ltx(g) && !/^(okta|guokte|golbma|njeallje|vihtta|guhtta|čieža|gávcci|ovcci|logi)$/.ltx(s)) g = "The " + g;  // ei "The who"
      { const pm = g.lmx(/^(in|to|with|from|as) (.+)$/); if (pm && i > 0 && /^(my|your|his|her|our|their)$/.ltx(String(out[i - 1][0] || ""))) { out[i - 1][0] = pm[1] + " " + out[i - 1][0]; g = pm[2]; } }  // mu beljiide = to my ears
      out[i][0] = g; if (cs === "Nom") subjSeen = true; continue;
    }
  }
  // Mus (ii) leat miella borrat = I (do not) want to eat; Mun lean ilus = I am happy
  for (let i = 1; i < toks.length; i++) {
    const sf = String(toks[i].clean || "").toLowerCase();
    if (sf === "miella" && /^(have|has|had)$/.ltx(String(out[i - 1][0] || "").split(" ").pop())) {
      const n = nextC(i); if (n > 0 && (senTags(toks[n]).tags || []).includes("Inf")) { out[i - 1][0] = String(out[i - 1][0]).lrp(/(have|has|had)$/, (m) => m === "had" ? "wanted" : m === "has" ? "wants" : "want").lrp(/(did|does|do) not wants?$/, "$1 not want"); out[i][0] = /^to /.ltx(String(out[n][0])) ? "" : "to"; }
    }
    if (sf === "ilus" && /\b(am|is|are|was|were|be)$/.ltx(String(out[i - 1][0] || ""))) out[i][0] = "happy";
  }
  // Kysymyssana: Gii don leat = Who are you, Gos don ohppet = Where did you learn
  const WH = /^(gii|mii|maid|gos|gosa|gokko|goas|movt|mo|manne|manin|man|makkár|galle|gean|geas)$/;
  if (isQ && finRec && !finRec.clit && WH.test(info[0]?.surf || String(toks[0]?.clean || "").toLowerCase()) && finRec.i > 0) {
    const fi = finRec.i, vtxt = String(out[fi][0] || "");
    const nAfter = toks.findIndex((x, k) => k > fi && !(x.punct && !x.clean));
    const subjAfter = nAfter > 0 && (info[nAfter]?.tags || []).some((x) => /^(Sg|Pl)\+Nom$/.ltx(x)) && !finRec.inserted ? nAfter : -1;
    if (finRec.inserted && /^(I|you|we|they) (am|is|are|was|were|can|could|must|should|will|would|has|have|had)\b/.ltx(vtxt)) { const [pr, a, ...r] = vtxt.split(" "); out[0][0] = out[0][0] + " " + a + " " + pr; out[fi][0] = r.join(" "); }
    else if (/^(am|is|are|was|were|can|could|must|should|will|would|has|have|had)\b/.ltx(vtxt) && fi > 1 && !finRec.inserted) { const [a, ...r] = vtxt.split(" "); out[fi][0] = r.join(" "); out[0][0] = out[0][0] + " " + a; }
    else if (subjAfter > 0 && finRec.base) { const aux = finRec.tense === "Prt" ? "did" : "does"; out[0][0] = out[0][0] + " " + aux; const sj = String(out[subjAfter][0]).lrp(/^The /, "the "); out[fi][0] = (/^\p{Lu}/u.ltx(sj) || /^the /.ltx(sj) ? sj : "the " + sj) + " " + finRec.base; out[subjAfter][0] = ""; finRec.base = null; }
    // Kysymyssana itse subjektina (Gii bovdii du = Who invited you): ei do/did-apuverbiä
    else if (/^(gii|mii)$/.ltx(info[0]?.surf || String(toks[0]?.clean || "").toLowerCase()) && finRec.person === "Sg3" && !finRec.inserted) { /* sanajärjestys jo oikein */ }
    else if (finRec.base && !/^(am|is|are|was|were|can|could|must|should|will|would|has|have|had)\b/.ltx(vtxt.lrp(/^(I|you|we|they) /, ""))) {
      const aux = finRec.tense === "Prt" ? "did" : finRec.person === "Sg3" ? "does" : "do";
      out[0][0] = out[0][0] + " " + aux; out[fi][0] = (finRec.inserted ? SEN_SUBJ[finRec.person] + " " : "") + finRec.base;
    }
  }
  // Paikan ja toiston adverbi verbin jälkeen (Goas don fas boađát = When do you come again; Manne leat deike boahtán =
  // Why have you come here; 09.12.)
  const ADVL = { __proto__: null, fas: "again", deike: "here", dohko: "there", diehke: "there", ruoktot: "home", ruovttoluotta: "back" };
  for (let i = 0; i < toks.length - 1; i++) {
    const a = String(toks[i].clean || "").toLowerCase();
    if (!ADVL[a] || toks[i].punct) continue;
    const k = toks.findIndex((x, j) => j > i && !(x.punct && !x.clean));
    if (k < 0) continue;
    const kt = senTags(toks[k]), ov = String(out[k][0] || "");
    if (kt.pos !== "V" || !(kt.tags || []).some((x) => /^(Ind\+|PrfPrc|Inf$)/.ltx(x)) || !ov || /\s/.ltx(ov.lrp(/^(I|you|he|she|it|we|they) /, ""))) continue;
    out[i][0] = ov; out[k][0] = ADVL[a];
  }
  // vázzit skuvlla = go to school (ei "walk school"); maiddái/maid verbin jälkeen = too lauseen lopussa (Oidnen maiddái
  // Niillasa = I saw Niillas too; yötyö 09.12.)
  for (let i = 0; i < toks.length - 1; i++) {
    const n = toks.findIndex((x, j) => j > i && !(x.punct && !x.clean));
    if (n < 0) break;
    const ow = String(out[i][0] || ""), nl = String(toks[n].lemma || "").toLowerCase() + " " + String(toks[n].clean || "").toLowerCase();
    // järjestysluku + etášas = on the second floor (Mun orun nuppi etášas = I live on the second floor; ennen "second in floor";
    // testi 10.12.)
    const ordEn = { __proto__: null, vuosttaš: "first", nubbi: "second", nuppi: "second", goalmmát: "third", njealját: "fourth", viđát: "fifth", guđát: "sixth", čihččet: "seventh", gávccát: "eighth", ovccát: "ninth", logát: "tenth" }[String(toks[i].clean || "").toLowerCase()];
    if (ordEn && /^etáš(a)?$/.ltx(toks[n].lemma || "") && (senTags(toks[n])?.tags || []).some((g) => /^Sg\+Loc$/.ltx(g)) && !/[,.;:!?]/.ltx(toks[i].punct || "")) {
      out[i][0] = (/^\p{Lu}/u.ltx(toks[i].clean || "") ? "On the " : "on the ") + ordEn; out[n][0] = "floor"; continue;
    }
    // orrut + nominatiivi (ei paikkaa) = seem to be (Son orru buorre olmmoš = He seems to be a good person)
    if (toks[i].lemma === "orrut" && /\blive(s|d)?\b/.ltx(ow) && !/[,.;:!?]/.ltx(toks[i].punct || "")) {
      const nt = senTags(toks[n]), tg = nt?.tags || [];
      // järjestysluku tai adjektiivi paikan edessä (nuppi etášas, stuorra viesus) ei ole "seem": seuraava sana paikallissijassa
      const n2 = toks[n + 1], placeNext = n2 && (senTags(n2)?.tags || []).some((g) => /(Loc|Ill)$/.ltx(g));
      if (!placeNext && (tg.includes("Attr") || tg.some((g) => /^(Sg|Pl)\+Nom$/.ltx(g))) && !tg.some((g) => /(Loc|Ill|Com)$/.ltx(g)) && !SEN_LOC[String(toks[n].clean || "").toLowerCase()])
        out[i][0] = ow.lrp(/\blive(s|d)?\b/, (m0, e) => (e === "s" ? "seems to be" : e === "d" ? "seemed to be" : "seem to be"));
    }
    if (toks[i].lemma === "vázzit" && /(skuvla|skuvlla|universitehta|kursa|kurssa|gymnása)\b/.ltx(nl) && /\bwalk(s|ed)?\b/.ltx(ow)) {
      out[i][0] = ow.lrp(/\bwalk(s|ed)?\b/, (m0, e) => (e === "s" ? "goes to" : e === "ed" ? "went to" : "go to"));
      out[n][0] = String(out[n][0] || "").lrp(/^the /, "");
    }
  }
  for (let i = 1; i < toks.length; i++) {
    const w = String(toks[i].clean || "").toLowerCase();
    if (!/^(maiddái|maid)$/.ltx(w) || String(out[i][0] || "") !== "also" || /[,.;:!?]/.ltx(toks[i].punct || "")) continue;
    const pv = senTags(toks[i - 1]);
    if (!(pv?.pos === "V" || !pv?.pos && (pv?.tags || []).some((g) => /^Ind\+/.ltx(g)))) continue;
    // Modaali + maiddái + verbi: also paikallaan (sáhttá maiddái oidnot = can also be seen)
    const nv = senTags(toks[i + 1]);
    if (nv && (nv.pos === "V" || !nv.pos) && (nv.tags || []).some((g) => /^(Inf|PrfPrc)$/.ltx(g)) || /^to \p{Ll}/u.ltx(String(out[i + 1]?.[0] || ""))) continue;
    let e = i + 1; while (e < toks.length && !/[,.;:!?]/.ltx(toks[e].punct || "")) e++;
    if (e >= toks.length) e = toks.length - 1;
    if (e === i) continue;
    let k = e; while (k > i && !String(out[k][0] || "")) k--;
    if (k <= i) continue;
    out[i][0] = ""; out[k][0] = String(out[k][0]) + " too";
  }
  // Yötyö 10.12.: oma silmukka alusta (Diibmu lea njeallje = It is four o'clock, Giitu = Thanks)
  for (let i = 0; i < out.length; i++) {
    const cw = String(out[i][0] || ""), lw = String(toks[i].clean || "").toLowerCase();
    // Yötyö 10.12.: kello, vuos … de, kokija datiivissa, jagi boaris, giitu alussa
    const isNum = (n) => toks[n] && (toks[n].num || /^\d+$/.ltx(String(toks[n].clean || "")) || /^(?:a |an |the )?(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\w+teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)\b/i.ltx(String(out[n]?.[0] || "")));
    const numW = (n) => String(out[n][0] || toks[n].clean).lrp(/^(a|an|the) /i, "");
    const lw1 = String(toks[i + 1]?.clean || "").toLowerCase(), noP = !/[,.;:!?]/.ltx(toks[i].punct || "");
    if (lw === "diibmu" && noP && /^(lea|lei)$/.ltx(lw1) && isNum(i + 2) && !/[,.;:!?]/.ltx(toks[i + 1].punct || "")) {
      out[i][0] = /^\p{Lu}/u.ltx(String(toks[i].clean || "")) ? "It" : "it"; out[i + 1][0] = lw1 === "lei" ? "was" : "is"; out[i + 2][0] = numW(i + 2) + " o'clock";
    } else if (lw === "diibmu" && noP && isNum(i + 1) && i > 0) { out[i][0] = "at"; out[i + 1][0] = numW(i + 1) + " o'clock"; }
    // Leat go don váiban? = Are you tired? (ei perfekti "have you become tired")
    const STA = { __proto__: null, váiban: "tired", nelgon: "hungry", goikkehan: "thirsty" };
    // Dát guokte beatnaga = these two dogs
    if (/^(dát|dat|diet)$/.ltx(lw) && noP && toks[i + 2] && /^(two|three|four|five|six|seven|eight|nine|ten)$/i.ltx(numW(i + 1)) && /^(this|that|it|the)$/i.ltx(cw)) out[i][0] = lw === "dát" ? "these" : "those";
    if (STA[lw] && cw) {
      let a = i - 1; while (a >= 0 && !/^((you|we|they|I) )?(have|has|had|haven't|hasn't|hadn't)( |$)/i.ltx(String(out[a][0] || ""))) a--;
      if (a >= 0 && i - a <= 3) {
        const full = String(out[a][0]), who = /^((?:you|we|they|I) )(?=ha)/i.lex(full)?.[1] || "", aux = full.slice(who.length), neg = /n't\b/.ltx(aux.split(" ")[0]), rest = aux.lrp(/^\S+ ?/, "");
        const subj = [...out.slice(Math.max(0, a - 2), a).map((o) => String(o[0] || "")), rest, who, ...out.slice(a + 1, i).map((o) => String(o[0] || ""))].join(" "), past = /^had/i.ltx(aux);
        const vc = String(toks[a].clean || "").toLowerCase(), one = /^(lea|leago|lei|leigo|ii|iigo)$/.ltx(vc) && !/\bI\b/.ltx(subj);
        const be0 = one ? (past ? "was" : "is") : past ? (/\b(I|he\/she|he|she|it)\b/.ltx(subj) ? "was" : "were") : /\bI\b/.ltx(subj) ? "am" : /\b(he\/she|he|she|it)\b/.ltx(subj) ? "is" : "are";
        const be = be0 + (neg ? (be0 === "am" ? " not" : "n't") : "");
        out[a][0] = who ? who + be : (/^\p{Lu}/u.ltx(aux) || a === 0 ? be[0].toUpperCase() + be.slice(1) : be) + (rest ? " " + rest : ""); out[i][0] = STA[lw];
      }
    }
    if (lw === "de" && /,/.ltx(toks[i - 1]?.punct || "") && toks.slice(0, i).some((t) => String(t.clean || "").toLowerCase() === "vuos")) out[i][0] = "then";
    const EXP = { __proto__: null, munnje: ["I", "am", "was"], dutnje: ["you", "are", "were"], sutnje: ["he/she", "is", "was"], midjiide: ["we", "are", "were"], didjiide: ["you", "are", "were"], sidjiide: ["they", "are", "were"] };
    const adj2 = String(toks[i + 2]?.clean || "").toLowerCase();
    if (EXP[lw] && /^(lea|lei)$/.ltx(lw1) && /^(čoaskkis|galmmas|čoaskkas|liekkas|báhkas)$/.ltx(adj2)) {
      const e = EXP[lw]; out[i][0] = /^\p{Lu}/u.ltx(String(toks[i].clean || "")) && e[0] !== "I" ? e[0][0].toUpperCase() + e[0].slice(1) : e[0];
      out[i + 1][0] = lw1 === "lei" ? e[2] : e[1]; out[i + 2][0] = /^(liekkas|báhkas)$/.ltx(adj2) ? "hot" : "cold";
    }
    // Demonstratiivi substantiivin edellä: Gii lea dat olmmoš? = Who is that person? (ei "it person"; yötyö 10.12.)
    if (/^(dat|dát)$/.ltx(lw) && /^(it|this)$/i.ltx(cw) && noP && toks[i + 1]?.clean) {
      const nt = senTags(toks[i + 1]), tg = nt?.tags || [];
      if ((nt?.pos === "N" || !nt?.pos && tg.length) && tg.some((g) => /^Sg\+Nom$/.ltx(g)) && !tg.some((g) => /^(Ind|Inf|Imprt|PrfPrc|Attr)/.ltx(g)) && /^[a-z]/.ltx(String(out[i + 1][0] || "")))
        out[i][0] = ((x) => (/^\p{Lu}/u.ltx(cw) ? x[0].toUpperCase() + x.slice(1) : x))(toks[i + 2] && /^(two|three|four|five|six|seven|eight|nine|ten)$/i.ltx(numW(i + 1)) ? (lw === "dat" ? "those" : "these") : lw === "dat" ? "that" : "this");
    }
    // Objekti adjektiivin kanssa: a/an (Mun osten ođđa biilla = I bought a new car, Son oinnii stuora guoli = He saw a large fish; yötyö 10.12.)
    if (i > 0 && lw && /^\p{Ll}+$/u.ltx(cw) && toks[i + 1]?.clean && !/[,.;:!?]/.ltx(toks[i].punct || "") && /^(ođđa|stuora|stuorra|unna|boares|buorre|buori|čáppa|nuorra|ruoksat|rukses|alit|ruoná|fiskes|čáhppes|vilges|guhkes|oanehis|galbma|liekkas|issoras|hirbmat|smávva)$/.ltx(lw)) {
      const nt = senTags(toks[i + 1]), ntg = nt?.tags || [], nw = String(out[i + 1][0] || "");
      const prevO = out.slice(0, i).map((o) => o[0]).filter(Boolean).pop() || "";
      const pv = senTags(toks[i - 1]);
      if (ntg.includes("Sg+Acc") && !ntg.some((g) => /^(Pl|Ind|Inf|PrfPrc)/.ltx(g)) && /^\p{Ll}+$/u.ltx(nw) && !SEN_MASS.test(nw)
        && ((pv?.tags || []).some((g) => /^(Ind|Inf|Cond|Imprt)/.ltx(g)) || /^(buy|bought|see|saw|have|had|want|need|get|got|make|made|find|found|take|took)$/.ltx(prevO))
        && !/^(a|an|the|my|your|his|her|our|their|this|that)$/i.ltx(prevO)) out[i][0] = (/^[aeiou]/.ltx(cw) ? "an " : "a ") + cw;
    }
    // Predikatiivinen substantiivi adjektiivin kanssa: a/an (Don leat buorre olmmoš = You are a good person; yötyö 10.12.)
    if (i > 0 && lw && /^\p{Ll}+$/u.ltx(cw) && toks[i + 1]?.clean && !/[,.;:!?]/.ltx(toks[i].punct || "")) {
      const at = senTags(toks[i]), nt = senTags(toks[i + 1]), ntg = nt?.tags || [], nw = String(out[i + 1][0] || "");
      const prevO = out.slice(0, i).map((o) => o[0]).filter(Boolean).pop() || "";
      if (/^(is|was|are|am|were)$/.ltx(prevO) && out.slice(0, i).map((o) => o[0]).filter(Boolean).length >= 2 && senIsAdj(toks[i].clean, at) && ntg.includes("Sg+Nom") && !ntg.some((g) => /^(Pl|Ind|Inf|PrfPrc|Attr)/.ltx(g))
        && /^\p{Ll}+$/u.ltx(nw) && !SEN_MASS.test(nw) && !/^(a|an|the|my|your|his|her|our|their)$/.ltx(nw)) out[i][0] = (/^[aeiou]/.ltx(cw) ? "an " : "a ") + cw;
    }
    // Predikatiivi, jolla on adjektiivin tulkinta: ei artikkelia (Gáffe lea liekkas = The coffee is warm, ei "a warm"; yötyö 10.12.)
    if (i > 0 && /^(a|an) \p{Ll}+$/u.ltx(cw) && /[.!?]/.ltx(toks[i + 1]?.punct || "") || i > 0 && /^(a|an) \p{Ll}+$/u.ltx(cw) && !toks[i + 1]) {
      let k3 = i - 1; while (k3 > 0 && !String(out[k3][0] || "")) k3--;
      if (/^(is|was|are|were)$/i.ltx(String(out[k3][0] || "")) && lw) {
        let isA = false;
        try { isA = all("SELECT 1 FROM paradigms p JOIN dictionary d ON d.id = p.word_id JOIN tags t ON t.id = p.tag_id WHERE p.surface = ? AND d.pos = 'A' AND t.tag = 'Sg+Nom' LIMIT 1", [lw]).length > 0; } catch (e) { isA = false; }
        if (isA) out[i][0] = cw.lrp(/^(a|an) /, "");
      }
    }
    // máksit + summa esinesubjektilla = cost (Dat máksá 20 ruvnnu = That costs 20 crowns; Son mávssii = He paid; yötyö 10.12.)
    if (/^(pays|paid)$/i.ltx(cw) && /^\d/.ltx(String(toks[i + 1]?.clean || ""))) {
      let k4 = i - 1; while (k4 > 0 && !toks[k4].clean) k4--;
      const sb = String(toks[k4]?.clean || "").toLowerCase(), so = String(out[k4]?.[0] || "").toLowerCase(), tg = senTags(toks[k4])?.tags || [];
      const thing = /^(dat|dát|diet|dien|duot)$/.ltx(sb) || !/^(mun|mon|don|son|mii|dii|sii|moai|doai|soai)$/.ltx(sb) && tg.some((g) => /^(Sg|Pl)\+Nom$/.ltx(g))
        && !/\b(man|men|woman|women|father|mother|child|children|boy|girl|friend|teacher|brother|sister|grandfather|grandmother|uncle|aunt|son|daughter|people|customer|boss|person|he|she|they)\b/.ltx(so);
      if (thing) out[i][0] = cw.toLowerCase() === "pays" ? "costs" : "cost";
    }
    // leat + riegádan = was born (Mun lean riegádan 1980 = I was born in 1980; Goas don leat riegádan = When were you born)
    if (lw === "riegádan" && cw === "been born") {
      const prevSlot = (k) => { k--; while (k >= 0 && !String(out[k][0] || "")) k--; return k; };
      const born = /^\d{4}$/.ltx(String(toks[i + 1]?.clean || "")) ? "born in" : "born";
      const be = (sbj) => /^(you|we|they)$/i.ltx(sbj) || / and /.ltx(sbj) ? "were" : "was";
      const k5 = prevSlot(i), t5 = String(out[k5]?.[0] || "");
      if (/^(have|has)$/i.ltx(t5)) { const k6 = prevSlot(k5); out[k5][0] = be(String(out[k6]?.[0] || "")); out[i][0] = born; }
      else if (k5 >= 0) { const k6 = prevSlot(k5), t6 = String(out[k6]?.[0] || "");
        if (/\b(have|has)$/i.ltx(t6)) { out[k6][0] = t6.lrp(/\b(have|has)$/i, be(t5)); out[i][0] = born; } }
    }
    // Konditionaali (yötyö 10.12.): Mun boađášin = I would come; jos/jus-sivulauseessa mennyt aika (Jos mus livččii áigi = If I had time)
    {
      const tg = senTags(toks[i])?.tags || [];
      const cs = toks.findIndex((t) => t.clean), inJos = (() => { if (!/^(jos|jus)$/i.ltx(String(toks[cs]?.clean || ""))) return false; for (let k = cs; k < i; k++) if (/[,;:]/.ltx(toks[k].punct || "")) return false; return true; })();
      if (/^(jos|jus)$/.ltx(lw) && i === cs) out[i][0] = /^\p{Lu}/u.ltx(toks[i].clean) ? "If" : "if";
      if (lw === "de" && i > cs && /^(jos|jus)$/i.ltx(String(toks[cs]?.clean || "")) && /,/.ltx(toks[i - 1]?.punct || "") && /^(yes|then|so)$/i.ltx(cw)) out[i][0] = "";
      const cm = tg.length && tg.every((g) => /^Cond\+Prs\+/.ltx(g)) && /^(to \S+|be|have|has)$/i.ltx(cw) ? tg[0].split("+")[2] : null;
      if (cm) {
        const base = cw.lrp(/^to /, "").lrp(/^has$/, "have");
        if (inJos) out[i][0] = base === "be" ? (/^(Sg1|Sg3)$/.ltx(cm) ? "were" : "were") : base === "have" ? "had" : (typeof senVerb === "function" ? senVerb(base, "Prt", cm) : base);
        else out[i][0] = "would " + (base === "want" ? "like" : base);
      }
      if (/^a time$/i.ltx(cw) && /^(have|has|had|would have)$/i.ltx(String(out[i - 1]?.[0] || ""))) out[i][0] = "time";
    }
    // Galle máná dus leat? = How many children do you have? (omistus; yötyö 10.12.)
    if (i === 0 && /^(galle|gallis|makkár)$/.ltx(lw)) {
      const ws2 = toks.map((t, k) => k).filter((k) => toks[k].clean);
      const l2 = ws2.map((k) => String(toks[k].clean).toLowerCase()), PP = { __proto__: null, mus: ["I", "do"], dus: ["you", "do"], sus: ["he/she", "does"], mis: ["we", "do"], dis: ["you", "do"], sis: ["they", "do"] };
      if (ws2.length === 4 && PP[l2[2]] && /^(leat|lea|ledje|lei)$/.ltx(l2[3])) {
        const nn = String(out[ws2[1]][0] || "").lrp(/^(a|an|the) /i, "").lrp(/'s$/, "");
        if (nn && /^[a-z]+$/.ltx(nn)) {
          const past = /^(ledje|lei)$/.ltx(l2[3]);
          out[ws2[0]][0] = `${lw === "makkár" ? "What kind of " + nn : "How many " + senPlural(nn)} ${past ? "did" : PP[l2[2]][1]} ${PP[l2[2]][0]} have`;
          for (const k of ws2.slice(1)) out[k][0] = "";
        }
      }
    }
    // Essiivi "as …" väistyy adverbille (olgun = outside, ei olgu-sanan essiivi "as outside"; guhkkin = far away; yötyö 10.12.).
    // Kiinteä lista: tietokantakysely tässä vaiheessa rikkoi englannin kerroksen (harness)
    const ADV_NOT_ESS = { __proto__: null, olgun: "outside", guhkkin: "far away" };
    if (/^as \S/.ltx(cw) && ADV_NOT_ESS[lw]) out[i][0] = ADV_NOT_ESS[lw];
    // Vuodenaika-adverbi lopussa (Mii mannat mearragáddái geassit = … in summer; ei "pull"; yötyö 10.12.)
    if (/^(geassit|čakčat|giđđat)$/.ltx(lw) && (i === toks.length - 1 || /[,.;:!?]/.ltx(toks[i].punct || "")) && toks.slice(0, i).some((x) => (senTags(x)?.tags || []).some((g) => /^Ind\+/.ltx(g)))) out[i][0] = { __proto__: null, geassit: "in summer", čakčat: "in autumn", giđđat: "in spring" }[lw];
    // mannan + ajan substantiivi = last (mannan vahkku = last week; ei "to go week")
    if (lw === "mannan" && /^(vahkku|jagi|jahki|mánu|mánnu|geasi|dálvvi|čavčča|giđa|vahku|eahkeda|ija)$/.ltx(String(toks[i + 1]?.clean || "").toLowerCase())) { out[i][0] = "last"; out[i + 1][0] = String(out[i + 1][0] || "").lrp(/^(a|an|the) /, ""); }
    // álgit + infinitiivi = begin to (Mun álggán bargat = I begin to work)
    if ((senTags(toks[i])?.tags || []).includes("Inf") && /^(álgit|álggán|álggát|álgá|álgiba|álgit|álgibehtet|álget|álggii|álgen|álget|álggiimet)$/i.ltx(String(toks[i - 1]?.clean || "")) && !/^to /.ltx(cw) && /^\p{Ll}/u.ltx(cw)) out[i][0] = "to " + cw;
    // bargat ilman objektia = work (Áhčči lea bargamin = … is working, Son bargá skuvllas = … works at school; ei "do"; yötyö 10.12.)
    const bgSlot = /^(bargat|bargamin|bargá|barggan|bargan|barge|bargga|bargui|barggai|bargen|bargiimet)$/.ltx(lw) ? [i, i - 1, i - 2].find((k) => k >= 0 && /\b(do|does|did|doing|done)\b/.ltx(String(out[k][0] || ""))) : undefined;
    if (bgSlot !== undefined) {
      const cw = String(out[bgSlot][0] || "");
      const objIdx = toks.findIndex((x, k) => k > i && k <= i + 3 && !(x.punct && !x.clean) && (senTags(x)?.tags || []).some((g) => /\+Acc$/.ltx(g)) && !(senTags(x)?.tags || []).some((g) => /\+(Loc|Ill|Nom)$/.ltx(g)));
      if (objIdx < 0 && !/[?]/.ltx(toks.map((x) => x.punct || "").join("")) ) out[bgSlot][0] = cw.lrp(/\b(do|does|did|doing|done)\b/, (m) => ({ __proto__: null, do: "work", does: "works", did: "worked", doing: "working", done: "worked" })[m]);
    }
    // Relatiivinen maid: substantiivi + maid + pronomini + verbi = that (Biila maid mun osten lea ruoksat = The car that I bought is red)
    if (lw === "maid" && i > 0 && /^also$/i.ltx(cw) && /^(mun|don|son|mii|dii|sii|moai|doai|soai)$/i.ltx(String(toks[i + 1]?.clean || "")) && toks[i + 2]?.clean) {
      const pt = senTags(toks[i - 1]), nt = senTags(toks[i + 1]), vt = senTags(toks[i + 2]);
      const isV = (t) => (t?.tags || []).some((g) => /^(Ind|Cond|Pot)\+/.ltx(g));
      if ((pt?.tags || []).some((g) => /^(Sg|Pl)\+(Nom|Acc|Gen)$/.ltx(g)) && pt?.pos !== "Pron" && (nt?.tags || []).some((g) => /Nom/.ltx(g)) && /^(mun|don|son|mii|dii|sii|moai|doai|soai)$/i.ltx(String(toks[i + 1]?.clean || "")) && isV(vt)
        && !/[,.;:!?]/.ltx(toks[i - 1].punct || "")) out[i][0] = "that";
    }
    // iđđes/eahkes = in the morning/evening; ihttin/ikte edellä = tomorrow morning, yesterday evening (yötyö 10.12.)
    if (/^(iđđes|eahkes)$/.ltx(lw)) {
      const pw = String(toks[i - 1]?.clean || "").toLowerCase(), part = lw === "iđđes" ? "morning" : "evening";
      if (/^(ihttin|ikte)$/.ltx(pw) && out[i - 1]) { out[i - 1][0] = (pw === "ihttin" ? "tomorrow " : "yesterday ") + part; out[i][0] = ""; }
      else out[i][0] = "in the " + part;
    }
    // Juo, … = Yes, … (vastaus; yötyö 10.12.)
    if (lw === "juo" && (i === 0 || /[.!?]/.ltx(toks[i - 1].punct || "")) && /^,/.ltx(toks[i].punct || "")) out[i][0] = "Yes";
    // It go don diehtán? = Didn't you know? (ei "You didn't you know")
    if (i === 2 && String(toks[1]?.clean || "").toLowerCase() === "go" && /^(mun|don|son|mii|dii|sii|moai|doai|soai)$/i.ltx(String(toks[2].clean || "")) && /^(I|you|he|she|he\/she|we|they) (\S.*)$/i.ltx(String(out[0][0] || ""))) out[0][0] = String(out[0][0]).lrp(/^\S+ /, "");
    // Gos lea + substantiivi? = Where is the toilet? (ei "a toilet"; yötyö 10.12.)
    if (i === 2 && toks.length === 3 && /^(gos|gosa)$/i.ltx(String(toks[0].clean || "")) && /^(lea|leat)$/i.ltx(String(toks[1].clean || "")) && /^an? \S/.ltx(cw) && /\?/.ltx(toks[2].punct || "")) out[i][0] = cw.lrp(/^an? /, "the ");
    // Gos leat mánát? = Where are the children? (ei "are you children": leat = myös Sg2; yötyö 10.12.)
    if (i === 2 && toks.length === 3 && /^(gos|gosa)$/i.ltx(String(toks[0].clean || "")) && String(toks[1].clean || "").toLowerCase() === "leat" && (senTags(toks[2])?.tags || []).includes("Pl+Nom") && /\?/.ltx(toks[2].punct || "")) {
      out[0][0] = /^gosa$/i.ltx(String(toks[0].clean)) ? "Where to" : "Where"; out[1][0] = "are"; if (!/^the /.ltx(cw)) out[i][0] = "the " + cw.lrp(/^(you|your) /, "");
    }
    // Man guhkki lea X:ään? = How far is it to X? (yötyö 10.12.)
    if (lw === "guhkki" && i === 1 && String(toks[0].clean || "").toLowerCase() === "man" && String(toks[2]?.clean || "").toLowerCase() === "lea" && toks.length === 4 && /^to \S/.ltx(String(out[3]?.[0] || ""))) {
      out[0][0] = "How far"; out[1][0] = "is"; out[2][0] = "it";
    }
    // Tuntematon paikannimi lokatiivissa (Oslos = in Oslo, Bergenis = in Bergen; ei "been Oslos"; yötyö 10.12.)
    if (cw === toks[i].clean && /^\p{Lu}/u.ltx(cw) && (senTags(toks[i])?.tags || []).length && (senTags(toks[i]).tags || []).every((x) => x === "Sg+Loc")) {
      // Saamelaisissa nimissä astevaihtelu (Máttá-Várjjagis = Máttá-Várjjat): vain vieraat nimet ilman saamen kirjaimia
      const base = /[áčđŋšŧž]/i.ltx(cw) ? null : /[aeouy]s$/i.ltx(cw) ? cw.slice(0, -1) : /[^aeiouy]is$/i.ltx(cw) ? cw.slice(0, -2) : null;
      if (base && base.length >= 3) { const pv = String(out.slice(0, i).map((o) => o[0]).filter(Boolean).pop() || ""); out[i][0] = (/\b(in|at|from)$/.ltx(pv) ? "" : "in ") + base; }
    }
    // Kieli máhttit-verbin jälkeen: Mun in máhte sámegiela = I can't speak Sámi (ei "I can't Sámi"; yötyö 10.12.)
    if (/^(Sámi|North Sámi|Finnish|Norwegian|English|Swedish|Russian|German|Spanish)$/.ltx(cw) && /\b(can|can't|cannot|could|couldn't)$/.ltx(String(out.slice(0, i).map((o) => o[0]).filter(Boolean).pop() || ""))) out[i][0] = "speak " + cw;
    // leat + áigi + infinitiivi = it is time to (Dál lea áigi vuolgit = Now it is time to leave; yötyö 10.12.)
    if (lw === "áigi" && /^(lea|lei)$/.ltx(String(toks[i - 1]?.clean || "").toLowerCase()) && /^(to )?\p{Ll}+$/u.ltx(String(out[i + 1]?.[0] || "")) && (senTags(toks[i + 1])?.tags || []).includes("Inf")) {
      out[i + 1][0] = "to " + String(out[i + 1][0]).lrp(/^to /, "");
      const past = String(toks[i - 1].clean).toLowerCase() === "lei";
      out[i - 1][0] = /^\p{Lu}/u.ltx(String(out[i - 1][0] || "")) ? (past ? "It was" : "It is") : (past ? "it was" : "it is"); out[i][0] = "time";
    }
    // leat + Actio+Ess = kestomuoto (Mun lean bargame = I am working; ei "I am to do"; yötyö 10.12.)
    // Myös objekti välissä (Mun lean girjji lohkamin = I am reading a book, ei "I am a book to read"; yötesti 25.12.)
    const be = (k) => /^(lean|leat|lea|leaba|letne|leahppi|ledjen|ledjet|lei|leimmet|leiddet|ledje)(go)?$/.ltx(String(toks[k]?.clean || "").toLowerCase()), tgs = (k) => senTags(toks[k])?.tags || [];
    let objAt = 0, placeIng = false, askIng = false;
    // Paikka tai kysymyksen tekijä välissä: Mánát leat olgun stoahkamin = are outside playing, Leat go don girjji lohkamin? = Are you reading a book?
    if (tgs(i).includes("Actio+Ess") && !be(i - 1)) {
      let b = i - 1; while (b >= 0 && b > i - 7 && !be(b) && !/[,.;:!?]/.ltx(toks[b].punct || "")) b--;
      if (b >= 0 && be(b)) {
        const lo = (k) => String(toks[k]?.clean || "").toLowerCase(); let k = b + 1, q = false;
        if (lo(k) === "go") { k++; q = true; } if (/go$/.ltx(lo(b))) q = true; askIng = q;
        if (q && /^(mun|mon|don|son|mii|dii|sii|moai|doai|soai)$/.ltx(lo(k))) k++;
        const mid = []; for (let z = k; z < i; z++) mid.push(z);
        const place = (z) => /^(olgun|dáppe|doppe|dieppe|ruovttus|dál|odne|juo|ain|velá)$/.ltx(lo(z)) || tgs(z).some((g) => /^(Sg|Pl)\+Loc$/.ltx(g)) || info[z]?.pos === "Pron" && tgs(z).some((g) => /Gen$/.ltx(g)) && z + 1 < i && tgs(z + 1).some((g) => /Loc$/.ltx(g));
        if (mid.every(place)) placeIng = mid.length > 0 || q;
        else if (q && mid.length && info[i - 1]?.pos === "N" && tgs(i - 1).some((g) => /^(Sg|Pl)\+(Acc|Gen)$/.ltx(g)) && mid.slice(0, -1).every((z) => ["A", "Pron", "Num"].includes(info[z]?.pos))) objAt = k;
      }
    }
    if (!objAt && !placeIng && tgs(i).includes("Actio+Ess") && !be(i - 1)) for (let k = i - 1; k > 0 && k >= i - 3 && !/[,.;:!?]/.ltx(toks[k].punct || ""); k--) {
      if (be(k)) { if (k < i - 1 && String(out[i - 1][0] || "")) objAt = k + 1; break; }
      if (!(k === i - 1 ? info[k]?.pos === "N" && tgs(k).some((g) => /^(Sg|Pl)\+(Acc|Gen)$/.ltx(g)) : ["A", "Pron", "Num"].includes(info[k]?.pos) && !tgs(k).some((g) => /\+(Loc|Ill|Com)$/.ltx(g) && !/Pl\+Loc/.ltx(g)))) break;
    }
    if (objAt || placeIng || tgs(i).includes("Actio+Ess") && be(i - (/^(juo|velá|dál|ain|álo|aivve)$/i.ltx(toks[i - 1]?.clean || "") ? 2 : 1))) {
      const ING = (b) => /ie$/.ltx(b) ? b.slice(0, -2) + "ying" : /[^aeiouy]e$/.ltx(b) && !/^(be|see|flee)$/.ltx(b) ? b.slice(0, -1) + "ing" : /^(run|sit|swim|stop|get|put|cut|shop|begin|plan|set|win|hit|dig|chat)$/.ltx(b) ? b + b.slice(-1) + "ing" : b + "ing";
      const g = String(cw || "").lrp(/^(to|as) /, "").split(" ");
      // bargat ilman objektia = working (Áhčči lea bargamin = The father is working)
      if (g[0] === "do" && /^barga/.ltx(lw) && !toks.slice(i + 1, i + 4).some((x) => (senTags(x)?.tags || []).some((t) => /\+Acc$/.ltx(t)) && !(senTags(x)?.tags || []).some((t) => /\+(Loc|Ill|Nom)$/.ltx(t)))) g[0] = "work";
      const b = g[0];
      if (b && /^\p{Ll}+$/u.ltx(b) && !/ing$/.ltx(b)) {
        out[i][0] = [ING(b), ...g.slice(1)].join(" ");
        const pv = String(out[i - 1][0] || "");
        if (!placeIng && (/\b(be|being)$/.ltx(pv) || pv === "")) out[i - 1][0] = pv.lrp(/\bbe$/, "am");
        if (/^murje/.ltx(lw)) out[i][0] = "picking berries";
        if (objAt) { let o = String(out[objAt][0] || ""); if (askIng && objAt === i - 1 && /^\p{Ll}+$/u.ltx(o) && tgs(objAt).some((x) => /^Sg\+/.ltx(x)) && !SEN_MASS.test(o)) o = (/^[aeiou]/.ltx(o) ? "an " : "a ") + o; out[objAt][0] = out[i][0] + " " + (SEN_MASS.test(o.lrp(/^an? /, "")) ? o.lrp(/^an? /, "") : o); out[i][0] = ""; }
      }
    }
    // Sää: lea/lei (hui) buolaš = it is/was (very) cold (sanakirjan esimerkit: Nå er det kaldt; yötyö 10.12.)
    if (lw === "buolaš" && (i === toks.length - 1 || /[,.;:!?]/.ltx(toks[i].punct || ""))) {
      const h = String(toks[i - 1]?.clean || "").toLowerCase() === "hui", vi = i - (h ? 2 : 1), vs = String(toks[vi]?.clean || "").toLowerCase();
      if (vi >= 0 && /^(lea|lei)$/.ltx(vs)) {
        const past = vs === "lei", prevOut = String(out[vi - 1]?.[0] || "");
        out[i][0] = "cold";
        if (!/^(it|he|she|they|I|you|we)$/i.ltx(prevOut.split(" ").pop() || "")) out[vi][0] = /^\p{Lu}/u.ltx(String(out[vi][0] || "")) ? (past ? "It was" : "It is") : (past ? "it was" : "it is");
      }
    }
    // Suunta-adverbi lauseen lopussa ilman kohdetta: Boađe sisa! = Come in! (ei "Come into"; yötyö 10.12.)
    if (/^(into|in to)$/i.ltx(cw) && /^(sisa|sisa\.)$/.ltx(lw) && (i === toks.length - 1 || /[,.;:!?]/.ltx(toks[i].punct || ""))) out[i][0] = "in";
    // bargat + essiivi = work as a …: Son bargá báhpan = He works as a priest (ei "does as priest")
    if (/^as \p{Ll}+$/u.ltx(cw) && i > 0) {
      let k2 = i - 1; while (k2 > 0 && !String(out[k2][0] || "")) k2--;
      const pv = String(out[k2][0] || "");
      if (/^barg/i.ltx(String(toks[k2].clean || "")) && /^(do|does|did|work|works|worked)$/i.ltx(pv)) {
        out[k2][0] = { __proto__: null, do: "work", does: "works", did: "worked" }[pv.toLowerCase()] || pv;
        const nn = cw.slice(3); if (!/^(a|an|the)$/.ltx(nn)) out[i][0] = "as " + (/^[aeiou]/.ltx(nn) ? "an " : "a ") + nn;
      }
    }
    if (lw === "jagi" && String(toks[i + 1]?.clean || "").toLowerCase() === "boaris" && isNum(i - 1)) out[i][0] = "years";
    if (lw === "giitu" && (i === 0 || /[.!?]/.ltx(toks[i - 1]?.punct || "")) && /^the thanks?$/i.ltx(cw)) out[i][0] = "thanks";
  }
  // Yötyö 10.12.: want/like + to-infinitiivi, leat + buohcci = sick, leat + nealgon/váiban = hungry/tired, a + luku pois
  for (let i = 1; i < out.length; i++) {
    let k = i - 1; while (k > 0 && !String(out[k][0] || "")) k--;
    const pw = String(out[k][0] || ""), cw = String(out[i][0] || ""), lw = String(toks[i].clean || "").toLowerCase(), pl = String(toks[k].clean || "").toLowerCase();
    if (/\b(want|wants|wanted|like|likes|liked|would like|plan|plans|planned|intend|intends|intended|try|tries|tried|hope|hopes|hoped)$/.ltx(pw) && (info[i]?.tags || []).includes("Inf") && cw && !/^to /.ltx(cw) && /^[a-z]/.ltx(cw)) out[i][0] = "to " + cw;
    // Liikeverbi + infinitiivi = tarkoitus: manan borrat = I go to eat, bohte geahččat = they came to look (yötyö 10.12.)
    let km = k; if (km > 0 && /^(dál|fal|de|ain|dalán|easka)$/.ltx(pl) && !/[,.;:!?]/.ltx(toks[km].punct || "")) { km--; while (km > 0 && !String(out[km][0] || "")) km--; }
    if ((SEN_MOTION.has(toks[km].lemma || toks[km].ctx?.lemma || info[km]?.lemma) || !toks[km].lemma && /^(go|goes|went|come|comes|came|leave|leaves|left)$/.ltx(String(out[km][0] || ""))) && (info[km]?.tags || []).some((g) => /^(Ind|Imprt|Cond|Pot)\+/.ltx(g)) && (info[i]?.tags || []).includes("Inf") && cw && !/^to /.ltx(cw) && /^[a-z]/.ltx(cw)) {
      out[i][0] = "to " + cw.lrp(/^(we|you|they|i) /, "");
      if (/^fall asleep$/.ltx(cw)) out[i][0] = "to sleep";
    }
    if (lw === "buohcci" && /\b(am|is|are|was|were)$/.ltx(pw)) out[i][0] = "sick";
    if (lw === "bargguin" && /\b(am|is|are|was|were)$/.ltx(pw)) out[i][0] = "at work";
    const pl2 = /^(mun|don|son|mii|dii|sii|moai|doai|soai)$/.ltx(pl) ? String(toks[i - 2]?.clean || "").toLowerCase().lrp(/go$/, "") : "";
    if ((/^(liikon|liikot|liiko|liikojit|liikojedje|liikojin|liikui|liikojit|liikojeimmet)$/.ltx(pl) || /^(liikon|liikot|liiko|liikobehtet|liikojit|liikojedje|liikojin|liikui)$/.ltx(pl2)) && /^to (me|you|him|her|it|us|them|the |a |an )?/.ltx(cw) && /^to /.ltx(cw)) out[i][0] = cw.slice(3).lrp(/^(the|a|an) /, "");  // I like you
    const ST = { __proto__: null, nelgon: "hungry", váiban: "tired", goikkehan: "thirsty" };
    // Myös kysymyksessä: Leat go don váiban? = Are you tired?
    const leatQ = /^(leat|lea|lean|leatgo|leago|leango)$/.ltx(String(toks[Math.max(0, i - 3)]?.clean || "").toLowerCase()) && toks.slice(i - 2, i).some((t) => /^(go|don|son|dii|sii|mii|mun)$/i.ltx(String(t.clean || "")));
    if (ST[lw] && (/^(lean|leat|lea|ledjen|ledjet|lei|leimmet|leiddet|ledje)$/.ltx(pl) || leatQ)) {
      out[i][0] = ST[lw];
      out[k][0] = pw.lrp(/\b(have|has|had)$/, (m0) => (m0 === "has" ? "is" : m0 === "had" ? (/\b(I|he|she|it)\s+had$/i.ltx(pw) || /^(ledjen|lei)$/.ltx(pl) ? "was" : "were") : /\bI\s+have$/.ltx(pw) || pl === "lean" ? "am" : pl === "lea" ? "is" : "are"));
    }
    if (/^(a|an) (one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|hundred|\d)/i.ltx(cw)) out[i][0] = cw.lrp(/^(a|an) /i, "");
    if (/\b(a|an)$/.ltx(pw) && /^(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|hundred|\d)/i.ltx(cw)) out[k][0] = pw.lrp(/\s*\b(a|an)$/, "");
    if (/^Name$/.ltx(cw) && !/^\p{Lu}/u.ltx(String(toks[i].clean || ""))) out[i][0] = "name";
    // have + massasana ilman artikkelia (Mus ii leat áigi = I don't have time)
    if (/\b(have|has|had)$/.ltx(pw) && /^(a|an) /.ltx(cw) && SEN_MASS.test(cw.lrp(/^(a|an) /, ""))) out[i][0] = cw.lrp(/^(a|an) /, "");
    // deike/dohko = here/there (ei "to here"); gokko = where; barggat + paikka = work
    if (/^to (here|there)$/.ltx(cw)) out[i][0] = cw.slice(3);
    if (lw === "gokko") out[i][0] = cw.lrp(/^(the )?way by which\b/i, (m0) => (/^T|^W/.ltx(m0) ? "Where" : "where"));
    if (/^bar(ggan|gat|gá|gaba|gabeahtti|ggat|get|gen|gai|ggai|ggaimet|ggaidet|ggaiga|ggaide|ggu|ggon)$/i.ltx(String(toks[k].clean || "")) && (senTags(toks[i])?.tags || []).some((g) => /\+Loc$/.ltx(g)) && /\b(do|does|did)$/.ltx(pw)) out[k][0] = pw.lrp(/\b(do|does|did)$/, (m0) => ({ __proto__: null, do: "work", does: "works", did: "worked" }[m0]));
  }
  toks.forEach((t, i) => { if (String(t.clean || "").toLowerCase() === "gokko") out[i][0] = String(out[i][0] || "").lrp(/^(the )?way by which\b/i, i === 0 ? "Where" : "where"); });
  // Leago dus biila? = Do you have a car? (yötyö 10.12.)
  {
    const ws = toks.map((x, k) => k).filter((k) => toks[k].clean), lw0 = String(toks[ws[0]]?.clean || "").toLowerCase(), sep = String(toks[ws[1]]?.clean || "").toLowerCase() === "go" ? 1 : 0, lw1 = String(toks[ws[1 + sep]]?.clean || "").toLowerCase();  // myös Leat go dus … (yötesti 25.12.)
    const HAVE = { __proto__: null, mus: "I", dus: "you", sus: "he", mis: "we", dis: "you", sis: "they", munnos: "we", dudnos: "you", sudnos: "they" };
    if ((sep ? /^(lea|leat|lei|ledje)$/ : /^(leago|leatgo|leaigo|leigo)$/).test(lw0) && HAVE[lw1] && ws.length >= 3 + sep && !/^lea(maš|n)$/i.ltx(toks[ws[2 + sep]].clean)) {
      const past = /^(le(a)?igo|lei|ledje)$/.ltx(lw0), sg3 = HAVE[lw1] === "he";
      out[ws[0]][0] = (past ? "Did" : sg3 ? "Does" : "Do") + " " + HAVE[lw1] + " have"; out[ws[1]][0] = ""; out[ws[1 + sep]][0] = "";
      const n = ws[2 + sep]; if (/^dilli$/i.ltx(toks[n].clean)) out[n][0] = "time";  // kuten fi aikaa, nb tid
      const nw = String(out[n][0] || "");
      if (nw && !/^(a|an|the|any|some|\d|one|two|three|this|that|these|those|my|your|his|her|our|their|time)\b/i.ltx(nw) && !SEN_MASS.test(nw) && (info[n]?.tags || []).some((g) => g === "Sg+Nom")) out[n][0] = (/^[aeiou]/i.ltx(nw) ? "an " : "a ") + nw;
    }
  }
  // Subjektiton sää-/olotila: (Dál) lea čoaskkis = (Now) it is cold, Odne lei liekkas = Today it was warm
  {
    const ws = toks.map((x, k) => k).filter((k) => toks[k].clean);
    const vi = ws.findIndex((k) => /^(lea|lei)$/i.ltx(toks[k].clean));
    if (vi >= 0 && vi <= 1 && ws.length === vi + 2 && (vi === 0 || /^(dál|odne|ikte|ihttin|dalle|otne|ikto)$/i.ltx(toks[ws[0]].clean))) {
      const a = ws[vi + 1], at = info[a];
      if (at && (at.pos === "A" || (at.tags || []).includes("Attr") || (at.tags || []).some((g) => /^(Sg\+Nom|Pred)$/.ltx(g)) && /(is|as)$/.ltx(toks[a].clean)) && /^(is|was)$/i.ltx(String(out[ws[vi]][0] || "")))
      { out[ws[vi]][0] = (vi === 0 ? "It " : "it ") + String(out[ws[vi]][0]).toLowerCase(); out[a][0] = String(out[a][0] || "").lrp(/^(a|an) /, ""); }
      // Vuodenaika: Dál lea dálvi = Now it is winter (ei "there is a winter"; yötyö 10.12.)
      else if (/^(dálvi|geassi|giđđa|čakča|giđđadálvi|čakčadálvi|giđđageassi|čakčageassi|dálveseasti|juovllat|beassážat)$/i.ltx(toks[a].clean || "") && /^(is|was)$/i.ltx(String(out[ws[vi]][0] || "")))
      { out[ws[vi]][0] = (vi === 0 ? "It " : "it ") + String(out[ws[vi]][0]).toLowerCase(); out[a][0] = String(out[a][0] || "").lrp(/^(a|an|the) /, ""); }
      // Dál lea biila = Now there is a car (eksistentiaali)
      else if (at && (at.pos === "N" || !at.pos && (at.tags || []).includes("Sg+Nom")) && /^(is|was)$/i.ltx(String(out[ws[vi]][0] || "")) && /^(a|an) /.ltx(String(out[a][0] || "")))
        out[ws[vi]][0] = (vi === 0 ? "There " : "there ") + String(out[ws[vi]][0]).toLowerCase();
    }
  }
  // which/whose + artikkeli pois (Guđet fáhcat = Which mittens, ei "Which a mittens")
  for (let i = 1; i < out.length; i++) {
    let k = i - 1; while (k > 0 && !String(out[k][0] || "")) k--;
    if (/^(which|whose)$/i.ltx(String(out[k][0] || "")) && /^(a|an|the) /.ltx(String(out[i][0] || ""))) out[i][0] = String(out[i][0]).lrp(/^(a|an|the) /, "");
  }
  // Yleiset funktiosanat ilman englanninnosta (jäivät hakasulkeisiin; yötyö 09.12.): kiellon kanssa any-, muuten no/all
  const negS = toks.some((x) => SEN_NEG[String(x.clean || "").toLowerCase().lrp(/ge$/, "")] !== undefined);
  const FUNC = { __proto__: null, buot: "all", buohkat: "everybody", oktage: negS ? "anyone" : "nobody", aktage: negS ? "anyone" : "nobody", maidege: negS ? "anything" : "something",
    maidige: negS ? "anything" : "something", goasge: negS ? "ever" : "never", gosge: negS ? "anywhere" : "nowhere", goabbatge: negS ? "either" : "neither", juohke: "every", mat: "that", makkár: "what kind of", makkáraš: "what kind of" };
  for (let i = 0; i < toks.length; i++) {
    const w = String(toks[i].clean || "").toLowerCase(), o = String(out[i][0] || "");
    // Lauseen alun oktage + kielto jää ennalleen (Oktage ii boahtán = Nobody came vaatisi verbin muutoksen)
    if (!FUNC[w] || !(/^\[.*\]$/.ltx(o) || o.toLowerCase() === w) || /^(oktage|aktage)$/.ltx(w) && negS && i === 0) continue;
    out[i][0] = /^\[?\p{Lu}/u.ltx(o) ? FUNC[w].charAt(0).toUpperCase() + FUNC[w].slice(1) : FUNC[w];
  }
  // Saamen objekti + lauseen lopun infinitiivi = infinitiivi objektin eteen (Mun háliidan ođđa biilla oastit = I want to buy
  // new car, in sáhte dan dahkat = can't do it); modaaliverbin jälkeen ilman to-sanaa (yötyö 09.12.)
  const OBJ_PRON = /^(dan|dien|duon|dáid|daid|dieid|mu|du|su|min|din|sin|munno|dudno|sudno|dán|juoidá|maidege|maidige)$/;
  const MOD_EN = /\b(can|can't|could|couldn't|must|mustn't|should|shouldn't|will|won't|would|wouldn't|may|might|shall|let's|do|don't|does|doesn't|did|didn't)$/i;
  const stopT = (k) => /[,.;:!?]/.ltx(toks[k]?.punct || "");
  for (let i = 1; i < toks.length; i++) {
    if (!(stopT(i) || i === toks.length - 1) || !toks[i].clean) continue;
    const vt = senTags(toks[i]), vw = String(out[i][0] || "");
    const isV = (x) => !!x && (x.pos === "V" || !x.pos && (x.tags || []).some((g) => /^(Ind\+|Imprt|Inf$|PrfPrc)/.ltx(g)));
    if (!isV(vt) || !(vt.tags || []).includes("Inf") || !vw || /^\[/.ltx(vw) || /^\p{Lu}/u.ltx(vw)) continue;
    let a = i - 1;
    if (stopT(a) || !toks[a].clean) continue;
    const pt = senTags(toks[a]), low = String(toks[a].clean).toLowerCase();
    const nObj = ["N", ""].includes(pt?.pos ?? "x") && (pt.tags || []).length && (pt.tags || []).every((g) => /(Acc|Gen)$/.ltx(g));
    if (!nObj && !OBJ_PRON.test(low)) continue;
    if (nObj) while (a - 1 >= 0 && !stopT(a - 1) && toks[a - 1].clean && ((senTags(toks[a - 1])?.tags || []).includes("Attr") || senTags(toks[a - 1])?.pos === "Num" || /^(dán|dan|dien|duon|eará|buot|mu|du|su|min|din|sin)$/.ltx(String(toks[a - 1].clean).toLowerCase()))) a--;
    let b = a - 1;
    while (b >= 0 && !stopT(b) && !isV(senTags(toks[b]))) b--;
    if (b < 0 || stopT(b) || !isV(senTags(toks[b]))) continue;
    // Teettämis- ja havaintoverbit: objekti on infinitiivin tekijä (bidjá olbmo jurddahit = makes the person think)
    if (/^(bidjat|diktit|bivdit|gohččut|ávžžuhit|oaidnit|gullat|veahkehit|oahpahit|bággehit|geahččat|dovdat)$/.ltx(toks[b].lemma || "") || /^(bij|bidj|divt|bivd|gohč|ávžž|oainn|oidn|geahč|gull|veahk|oahpah|bágge)/.ltx(String(toks[b].clean || "").toLowerCase())) continue;
    let bb = b; while (bb >= 0 && !String(out[bb][0] || "") && !stopT(bb)) bb--;  // in sáhte: modaali kieltosanassa (I can't)
    if (bb < 0 || !String(out[bb][0] || "")) continue;
    const verb = vw.lrp(/^to /, ""), bare = MOD_EN.test(String(out[bb][0]).trim());
    let k0 = a; while (k0 < i && !String(out[k0][0] || "")) k0++;
    if (k0 >= i) continue;
    out[k0][0] = (bare ? "" : "to ") + verb + " " + out[k0][0]; out[i][0] = "";
  }
  // busse = bus (suomeksi ja norjaksi jo linja-auto / buss); kysymyksen substantiivisubjekti määräisenä (When does the bus leave? Where is the car?)
  out.forEach((x, k) => { if (/^(busse|bussa|bussat|bussi|bussiid|bussiin|bussis|bussiide|bussiin)$/i.ltx(toks[k]?.clean || "")) x[0] = String(x[0] || "").lrp(/\bbags\b/, "buses").lrp(/\bbag\b/, "bus"); });
  if (out.length >= 3 && /\?/.ltx(toks[toks.length - 1]?.punct || "") && /^(when|where|why|how) (does|did|is|was|will|can)$/i.ltx(String(out[0][0] || "").trim()) && /^[a-z]+$/.ltx(String(out[1][0] || "").trim()) && !/^(i|you|he|she|it|we|they|this|that|there|here)$/.ltx(String(out[1][0]).trim()) && (senTags(toks[1])?.tags || []).some((g) => /^(Sg|Pl)\+Nom$/.ltx(g)) && !/^\p{Lu}/u.ltx(toks[1]?.clean || "") && !/^(mother|father|mom|dad|grandmother|grandfather|granny|grandpa)$/.ltx(String(out[1][0]).trim())) out[1][0] = "the " + String(out[1][0]).trim();
  // Genetiivi + substantiivi = 's (mu áhči viessu = my father's house, Ánne girji = Ánne's book, gávpoga stuorámus viessu = the town's largest house; yötyö 10.12.)
  for (let k = 0; k < out.length - 1; k++) {
    const g = senTags(toks[k])?.tags || [], w0 = String(out[k][0] || "").trim();
    if (!g.some((x) => /^(Sg|Pl)\+Gen$/.ltx(x)) || /[,.;:!?]/.ltx(toks[k].punct || "") || !/^(?:(?:a|an|the) )?[\p{L}-]+$/u.ltx(w0)) continue;
    const name = toks[k].name || /^\p{Lu}/u.ltx(toks[k].clean || "") && k > 0;
    if (!name && g.some((x) => /Nom$/.ltx(x))) continue;
    if (/^(sámi|man|dan|dán|duon|dien|buot|olles|miehtá|juohke|guhte|mii|gean|maid|jagi|jahki|diimmu)$/i.ltx(toks[k].clean || "") || /^(it|this|that|what|which|whole|all|every|sámi|years?|hours?)$/i.ltx(w0.lrp(/^(a|an|the) /, ""))) continue;
    if (k > 0 && ((senTags(toks[k - 1])?.tags || []).some((x) => /^Num/.ltx(x)) || /^\d/.ltx(toks[k - 1].clean || ""))) continue;
    const pw0 = String(out[k - 1]?.[0] || "").trim().toLowerCase(), pl0 = String(toks[k - 1]?.clean || "").toLowerCase();
    const ok = /\b(my|your|his|her|its|our|their)$/.ltx(pw0) || name && !/[?]/.ltx(toks[toks.length - 1]?.punct || "") || /^(lea|leat|lean|leat|lei|ledje|ledjen)$/.ltx(pl0) || k === 0 && !/[?]/.ltx(toks[toks.length - 1]?.punct || "");
    if (!ok || /\b(whole|a|an)$/.ltx(pw0)) continue;
    let n = k + 1;
    while (n < out.length && !/[,.;:!?]/.ltx(toks[n - 1].punct || "") && (senTags(toks[n])?.tags || []).some((x) => /(Attr|^Num)/.ltx(x)) && !(senTags(toks[n])?.tags || []).some((x) => /^(Sg|Pl)\+Nom$/.ltx(x) && false)) n++;
    if (n >= out.length || /[,.;:!?]/.ltx(toks[n - 1].punct || "")) continue;
    const ng = senTags(toks[n])?.tags || [], nw = String(out[n][0] || "").trim();
    if (!ng.some((x) => /^(Sg|Pl)\+Nom$/.ltx(x)) || !/^[\p{Ll}-]+$/u.ltx(nw) || /^\p{Lu}/u.ltx(toks[n].clean || "")) continue;
    if (n === k + 1 && /^(gávpot|gávpoga|gielda|suohkan|gilli|fylka|leahki|jávri|johka|vuotna|sullo)$/i.ltx(toks[n].clean || "") && /^\p{Lu}/u.ltx(toks[k].clean || "")) continue;  // Romssa gávpot = Tromsø town, ei Tromsø's
    const prevW = String(out[k - 1]?.[0] || "").trim().toLowerCase();
    const det = /^(a|an|the) /.ltx(w0) || /^(my|your|his|her|its|our|their|this|that|these|those)$/.ltx(prevW.split(" ").pop() || "");
    const plural = g.includes("Pl+Gen") && !g.includes("Sg+Gen");
    out[k][0] = (name || det || /^\p{Lu}/u.ltx(w0) ? "" : "the ") + w0 + (plural && /s$/.ltx(w0) ? "'" : "'s");
  }
  // Henkilö: ustibiin (Sg+Com = Pl+Loc) = with the friend, ei "in the friends" (25.12.)
  for (let i = 0; i < out.length; i++) {
    const m = /^in ((?:the |my |your |his |her |our |their )?)(friend|mother|father|brother|sister|teacher|grandmother|grandfather|neighbour|neighbor|girl|boy|man|woman|doctor|aunt|uncle|cousin|colleague)s?$/.lex(String(out[i][0] || "").trim());
    if (m && !toks[i].fixed && (senTags(toks[i])?.tags || []).includes("Sg+Com")) out[i][0] = `with ${m[1] || (toks[i - 1] && /^(my|your|his|her|our|their|a|the)$|^(my|your|his|her|our|their) /.ltx(String(out[i - 1]?.[0] || "").trim()) || senIsAdj(toks[i - 1]?.clean, senTags(toks[i - 1] || {})) ? "" : "a ")}${m[2]}`;
  }
  // Adjektiivi + paikallissijainen substantiivi: prepositio adjektiivin eteen (Mun orun ođđa viesus = I live in a new house,
  // ei "live new in house"; 25.12.). Vain, kun adjektiivi on yksi pelkkä sana ja sijamuoto ei ole myös nominatiivi
  const moved = new Set();
  for (let i = out.length - 2; i >= 0; i--) {
    const aw = String(out[i][0] || "").trim(), nw = String(out[i + 1][0] || "").trim(), ai = senTags(toks[i]), ni = senTags(toks[i + 1]);
    if (!/^[a-z-]+$/.ltx(aw) || !nw || /[,.;:!?]/.ltx(toks[i].punct || "") || toks[i].fixed || toks[i + 1].fixed) continue;
    const m = /^(in|on|at|to|from|with|by) ((?:the|a|an) )?([a-z][a-z -]*)$/.lex(nw); if (!m) continue;
    const at = ai?.tags || [], nt = ni?.tags || [];
    if (!(at.includes("Attr") || (ai?.pos === "A" || senIsAdj(toks[i].clean, ai)) && (!at.length || at.some((g) => /^Sg\+(Gen|Acc|Nom)$/.ltx(g)))) || at.some((g) => /^(Ind|Inf|Imprt|PrfPrc)/.ltx(g))) continue;
    if (/^(if|when|that|and|or|so|as|than|because|but|who|which|where|not)\b/.ltx(m[3])) continue;
    if (/^(become|becomes|became|get|gets|got)$/.ltx(String(out[i - 1]?.[0] || "").trim()) || /^(so|too|well|not|also|just|only|now|then|as|enough|quite)$/.ltx(aw)) continue;
    if (/^(more|most|less|very|all|every|this|that|these|those|my|your|his|her|its|our|their|some|many|few|much|home|back|away)$/.ltx(aw)) continue;
    if (!moved.has(i + 1) && (!nt.some((g) => /^(Sg|Pl)\+(Loc|Ill|Com)$/.ltx(g)) || nt.some((g) => /^(Sg|Pl)\+Nom$/.ltx(g)))) continue;
    const pv = String(out[i - 1]?.[0] || "").trim().toLowerCase().lrp(/\beach other$/, ""), det = /(?:^| )(my|your|his|her|its|our|their|this|that|these|those|the|a|an|\w+'s|\d+|two|three|four|five|many|all|every|some|same|other)$/.ltx(pv);
    const pl = nt.some((g) => /^Pl\+/.ltx(g)) && !nt.some((g) => /^Sg\+/.ltx(g)) || /[^s]s$/.ltx(m[3]) && !/(bus|gas|class)$/.ltx(m[3]);
    if (det) {  // mu ođđa viesus: prepositio määritteen eteen
      let k = i - 1; const w0 = String(out[k][0]).trim(), wm = /^(.*?)\b((?:my|your|his|her|its|our|their|this|that|these|those|the|a|an|\w+'s|\d+|two|three|four|five|many|all|every|some|same|other))$/i.lex(w0);
      if (!wm || wm[1].trim()) continue;
      out[k][0] = `${m[1]} ${wm[2]}`; out[i + 1][0] = m[3]; continue;
    }
    const mass = SEN_MASS.test(m[3]) && !/^(school|work|town|church|bed)\b/.ltx(m[3]);
    out[i][0] = `${m[1]} ${m[2] || (pl || mass ? "" : /^(same|first|last|only|next|whole|right|surest|best|largest|biggest|worst)$/.ltx(aw) ? "the " : /^(?!uni|use|usu|euro)[aeiou]/.ltx(aw) ? "an " : "a ")}${aw}`; out[i + 1][0] = m[3]; moved.add(i);
    if (i > 0 && /^(seem|seems|seemed)$/.ltx(String(out[i - 1][0] || "").trim()) && /^orr|^oru/i.ltx(toks[i - 1].clean || "")) out[i - 1][0] = String(out[i - 1][0]).trim().lrp(/^seem/, "live").replace("liveed", "lived");
  }
  // Kysymyssana + subjekti + kielto: Why you don't come? = Why don't you come? (yötyö 10.12.)
  {
    const nz = out.map((x, k) => k).filter((k) => String(out[k][0] || "").trim());
    if (nz.length >= 3 && /\?/.ltx(toks[toks.length - 1]?.punct || "")) {
      const [q, sj, ng] = nz.map((k) => out[k][0]);
      const m = /^(\S+)\s+(.*)$/.lex(String(out[nz[2]][0]));
      if (/^(why|when|where|how|what)$/i.ltx(String(q).trim()) && /^(I|you|he|she|it|we|they|he\/she)$/.ltx(String(sj).trim()) && !/[,.;:!?]/.ltx(toks[nz[0]].punct || "") && !/[,.;:!?]/.ltx(toks[nz[1]].punct || "")) {
        const neg = /^(don't|doesn't|didn't|can't|won't|couldn't|wouldn't|isn't|aren't|wasn't|weren't|haven't|hasn't|hadn't)$/.lex(m ? m[1] : String(ng).trim());
        if (neg) { out[nz[1]][0] = neg[1] + " " + sj; out[nz[2]][0] = m ? m[2] : ""; }
      }
    }
  }
  if (!(typeof window !== "undefined" && window.NO_ENG_MUOTO)) { try { senSubjFix(toks, out); } catch (e) { console.warn("senSubjFix", e.message); } }
  return out;
}
// Englanti vaatii subjektin (Ferte mannat = You must go, go lea buorre dálki = when it is good weather, ahte lea buohcci =
// that he is sick) ja muutama kiinteä rakenne; vain, kun virkkeessä ei ole muuta mahdollista tekijää
const SEN_NL = new Map();
const VEH_EN = /(^|[a-záčđŋšŧž])(girdi|biila|busse|toga|skohter|mohtorgielká|sihkkel|fanas|taksi|vuojan|sihkal|áŋŋa|gielká)$/;
function senNounLemma(t) {  // substantiivin perusmuoto (merkillä on lemma vain verbeillä ja pronomineilla)
  const w = String(t?.clean || ""); if (/^L\./.ltx(t?.tg || "")) return "leat";
  if (!w || !/^[NAV]\./.ltx(t.tg || "N.") || /[^\p{L}-]/u.ltx(w)) return "";
  const p = /^V/.ltx(t.tg || "") ? "V" : /^A/.ltx(t.tg || "") ? "A" : "N", k = p + w; if (SEN_NL.has(k)) return SEN_NL.get(k);
  let r = ""; try { r = (all("SELECT d.sme_lemma AS l FROM paradigms p JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ? AND d.pos = ? ORDER BY d.freq DESC LIMIT 1", [w.toLowerCase(), p])[0] || {}).l || ""; } catch (e) { /* vanha */ }
  if (SEN_NL.size > 3000) SEN_NL.clear(); SEN_NL.set(k, r); return r;
}
// Viimeisenä, sanajärjestyksen jälkeen: Gos leat don? = Where are you? (you kahdesti); busse = bus, ei bag (25.12.)
// jagi áigi ilman lukusanaa = a year ago (ei "years ago"; B170-023). Ei: dán jagi áigi, jagi áigi lei (aika tekijänä)
const SEN_AGO = { __proto__: null, jagi: ["a year ago", "for et år siden", "vuosi sitten"], vahku: ["a week ago", "for en uke siden", "viikko sitten"], "mánu": ["a month ago", "for en måned siden", "kuukausi sitten"],
  diimmu: ["an hour ago", "for en time siden", "tunti sitten"], beaivvi: ["a day ago", "for en dag siden", "päivä sitten"], minuhta: ["a minute ago", "for et minutt siden", "minuutti sitten"] };
function senAgo(toks, i, lang) {
  const low = (t) => String(t?.clean || t?.raw || "").toLowerCase(), p = toks[i - 1], b = toks[i - 2], n = toks[i + 1];
  if (low(toks[i]) !== "áigi" || !SEN_AGO[low(p)] || /[,.;:!?]/.ltx(String(p.punct || ""))) return "";
  if (b && (b.ctx?.pos === "Num" || /^(M|PD|PI)\b/.ltx(b.tg || "") || /^(dán|dan|dien|duon|dá|okta|ovtta|moadde|máŋga|galle|gallis|muhtun|juohke|seamma|vuosttas|maŋimus|mannan|boahtte|nuppi|beal|bealle|guokte|guovtti|golbma|golmma|njeallje|njealji|vihtta|viđa|guhtta|guđa|čieža|gávcci|ovcci|logi|galli|\p{L}*(?:nuppelohkái|logi|čuođi))$/u.ltx(low(b)) || /^\d/.ltx(low(b)))) return "";
  if (n && /^(lea|lei|leat|ledje|ii|eai)$/.ltx(low(n))) return "";
  return SEN_AGO[low(p)][{ eng: 0, nob: 1, fin: 2 }[lang]];
}
// Norja ja suomi: teksti kahteen sanaan, isolla lauseen alussa; su/mu ennen ajanilmausta on objekti (Mun oidnen su mánu áigi)
function senAgoSet(toks, lang, cur, set) {
  const OBJ = lang === "nob" ? { mu: "meg", du: "deg", su: "ham/henne", min: "oss", din: "dere", sin: "dem" } : { mu: "minut", du: "sinut", su: "hänet", min: "meidät", din: "teidät", sin: "heidät" };
  toks.forEach((t, i) => {
    const a = senAgo(toks, i, lang); if (!a) return;
    const k = a.lastIndexOf(" "), h = a.slice(0, k); set(toks[i - 1], i === 1 ? h.charAt(0).toUpperCase() + h.slice(1) : h); set(t, a.slice(k + 1));
    const o = i > 2 && OBJ[String(toks[i - 2].clean || "").toLowerCase()]; if (o) set(toks[i - 2], o);
  });
}
// Viimeinen siistiminen kaikille kolmelle kielelle (testilauseiden viat 25.12.): dán jagi áigi, eadnán luhtte, guhte lea,
// Leatgo mánát borran?, guldalit + nimi, kellonajan rájes/rádjái, bussebissehat, nimet suomen sijoissa
const SEN_DURING = { __proto__: null, jagi: ["during this year", "i løpet av dette året", "tämän vuoden aikana"], vahku: ["during this week", "i løpet av denne uken", "tämän viikon aikana"], "mánu": ["during this month", "i løpet av denne måneden", "tämän kuukauden aikana"],
  "geasi": ["during this summer", "i løpet av denne sommeren", "tämän kesän aikana"], "dálvvi": ["during this winter", "i løpet av denne vinteren", "tämän talven aikana"] };
const SEN_VOWEL = (b) => (/[aouáAOUÁ]/.ltx(b) ? "a" : "ä");
// Suomessa aina partitiivi: auttaa, purra, rakastaa, odottaa … (B170-065)
const SEN_PARV = /^(guldalit|veahkehit|vuordit|ráhkistit|jearrat|giitit|váillahit|gudnejahttit|čuovvut|liikot|ballat|geahččat|ohcat|gáskit|ciellat|cielahit|dearvvahit|cummát|navddašit|vašuhit|soaibmat|rámidit|bivdit)$/;
function senFinName(base, k) {  // Biret: Biretin, Biretiä, Biretille; Máhtte: Máhtten, Máhttea, Máhttelle
  // Niillas: Niillaksen, Niillasta (kuten Matias), ei Niillasin (B170-068)
  if (/[aeiouyäöá]s$/i.ltx(base) && base.length > 4) { const r = base.slice(0, -1) + "ks", h = SEN_VOWEL(base); return { Gen: r + "en", Par: `${base}t${h}`, All: r + "elle", Abl: `${r}elt${h}`, Ade: `${r}ell${h}` }[k]; }
  const v = /[aeiouyäöáå]$/i.ltx(base), b = v ? base : base + "i", a = SEN_VOWEL(base);
  return { Gen: b + "n", Par: b + a, All: b + "lle", Abl: `${b}lt${a}`, Ade: `${b}ll${a}` }[k];
}
// lusa = luokse, til, to; luhtte = luona tai luota (B170-028): boahtit, vuolgit ja eret -> luota, fra, from (Moses vulggii
// farao luhtte); fitnat -> luona, hos, visit; mannat, vázzit ... ilman eret-sanaa: tekstien käännöksissä käydä luona = til, to
// (mannat bátnedoaktára luhtte); muuten luona, hos, with. Lähin liikeverbi ratkaisee
const SEN_TRANS = /^(veahkehit|gáskit|ráhkistit|oaidnit|gullat|dovdat|deaivat|lohkat|čállit|oastit|vuovdit|borrat|juhkat|gávdnat|váldit|goddit|goarrut|ráhkadit|muitit|vajálduhttit|gutnalit|bealkit|rámidit|goccut|doalvut|viežžat|cummát|čuohppat|njuovvat|bassat|vuoitit|čuvvot|čuovvut|dárbbašit|jáhkkit|ipmirdit|áddet|háliidit|dahkat|bivdit|geahččat|guldalit|fuomášit|vuordit|láhppit|massit|gaikut|cuvket|nuollut|suoládit|bidjat|guoddit|vuojehit)$/;
function senObjectFirst(toks, lang, cur, set, { low, lem, tags, stop, names }) {
  // Muodon kaikki tulkinnat: ohjelman omat tunnisteet tai sanaston muodot (englannissa epäselvä sana on ilman tunnistetta)
  const T = (t) => { if (t.name || names.has(t)) return lem(t) && low(t) !== lem(t).toLowerCase() ? "Acc" : "Nom"; const a = t.name || names.has(t) || typeof segAn !== "function" ? [] : segAn(low(t)).filter((x) => x.pos === "N").map((x) => x.tag); return (a.length ? a : tags(t)).join("|") + "|" + (t.tg || ""); }, pre = (t) => /^(mu|du|su|min|din|sin|dan|dán|dat|dát)$/.ltx(low(t));
  const noun = (t) => !!t && (t.ctx?.pos === "N" || /^N\./.ltx(t.tg || "") || !!t.name || names.has(t) || !t.tg && !!t.lemma && /\|./.ltx("|" + T(t)) && /(Sg|Pl)\+/.ltx(T(t)) && !stop(t)), k0 = pre(toks[0]) && noun(toks[1]) ? 1 : 0, o = toks[k0];
  if (!o || o.fixed || stop(o)) return;
  const pron = /^(PP|PD)\.(Sg\.)?(Acc|Gen)/.ltx(o.tg || "") && k0 === 0;
  if (!pron && !noun(o) || !pron && (/Nom|Loc|Ill|Com|Ess/.ltx(T(o)) || !/Acc/.ltx(T(o)))) return;
  if (/^(beaivi|vahkku|mánnu|jahki|áigi|boddu|iđit|eahket|idja|diibmu|geardi|háve|dálvi|geassi|giđđa|čakča|maŋŋebárga|vuossárga|gaskavahkku|duorasdat|bearjadat|lávvardat|sotnabeaivi|kilomehter|mehter)$/.ltx(lem(o)) || /mánnu$|beaivi$|jahki$/.ltx(lem(o))) return;
  let k = k0 + 1; const v0 = k;
  while (toks[k] && !stop(toks[k]) && (/^[VL]\./.ltx(toks[k].tg || "") || /^(ii|eai|eaba)$/.ltx(low(toks[k])))) k++;
  const V = toks.slice(v0, k), last = V[V.length - 1];
  if (!V.length || V.some((x) => x.fixed) || !SEN_TRANS.test(lem(last)) || !/^V\.(Prs|Prt)\.(Sg3|Pl3)|^V\.(CN|ConNeg|PrfPrc)/.ltx(last.tg || "")) return;
  const s0 = k, s1 = pre(toks[k] || {}) && noun(toks[k + 1]) ? k + 1 : k, s = toks[s1];
  if (!s || s.fixed || !noun(s) && !(!s.tg && !s.lemma && s1 === s0 && /Sg\+Nom/.ltx(T(s))) || !/Nom/.ltx(T(s) + (s.name || names.has(s) ? "" : "")) || /Loc|Ill|Com|Ess/.ltx(T(s)) || /Acc|Gen/.ltx(T(s)) && !(low(s) === (lem(s) || low(s)).toLowerCase() && /Sg3$/.ltx(last.tg || "") && !pre(toks[s0]))) return;
  const rest = toks.slice(s1 + 1); if (rest.length && (stop(s) ? false : rest.some((x) => /^N\..*(Nom|Acc|Gen)|^PP\./.ltx(x.tg || "") || !!x.name))) return;
  const text = (t, own) => {
    let c = cur(t).trim(); if (!c) return "";
    if (t.name || names.has(t)) return lang === "nob" && lauseNameId(lem(t)) ? lem(t) : c;
    if (own) return c;
    c = c.lrp(/^(the|a|an|en|et|ei) /i, "");
    if (/^\p{Lu}/u.ltx(c)) c = c[0].toLowerCase() + c.slice(1);
    if (lang === "eng") return `the ${c}`;
    const f = t.ctx?.f?.[/Pl/.ltx(T(t)) ? "Pl+Def" : "Sg+Def"]; return (Array.isArray(f) ? f[0] : f) || c;
  };
  const np = (a, b) => { const own = a !== b; const h = text(toks[b], own); return own ? `${cur(toks[a]).toLowerCase()} ${h.charAt(0).toLowerCase() + h.slice(1)}` : h; };
  const PR = { __proto__: null, mu: ["me", "meg"], du: ["you", "deg"], su: ["him", "ham/henne"], min: ["us", "oss"], din: ["you", "dere"], sin: ["them", "dem"], dan: ["it", "det"], "dán": ["this", "dette"], daid: ["them", "dem"] };
  const O = pron ? PR[low(o)]?.[lang === "eng" ? 0 : 1] : np(0, k0), S = np(s0, s1); if (!O || !S) return;
  for (const t of [o, s]) if (t.name) t.name = false;
  const oOpts = [...(o.opts || [])], sOpts = [...(s.opts || [])];
  if (lang === "eng") set(V[0], cur(V[0]).lrp(/^(he|she|it|they) (?=\S)/i, ""));
  for (let i = 0; i <= k0; i++) set(toks[i], ""); for (let i = s0; i <= s1; i++) set(toks[i], "");
  set(toks[k0], S.charAt(0).toUpperCase() + S.slice(1)); set(s, lang === "nob" && lem(last) === "vuordit" && !/ på$/.ltx(cur(last)) ? `på ${O}` : O);
  // Valikko seuraa sanaa uuteen paikkaan (B170-070): "Du" tarjoaa deg, din, du, ei "Máret"
  if (lang === "nob" && k0 === 0 && s0 === s1) { const own = (x, r) => [cur(x), ...r.filter((y) => y && y !== cur(x))]; o.opts = own(o, sOpts); s.opts = own(s, oOpts); o.menuOf = s; s.menuOf = o; }
}
function senLuhtte(toks, i, lem, low) {
  if (low(toks[i]) === "lusa") return "to";
  if (/^(galledit|fitnat|finadit|guossis|guossin|guossái)$/.ltx(lem(toks[i + 1]) || low(toks[i + 1]))) return "at";
  const v = toks.map((x, k) => [lem(x), k]).filter(([l, k]) => k !== i && /^(boahtit|mannat|vuolgit|fitnat|finadit|joavdat|vuodjit|viehkat|vázzit|johtit)$/.ltx(l)).sort((a, b) => (a[1] > i) - (b[1] > i) || Math.abs(a[1] - i) - Math.abs(b[1] - i))[0];
  if (toks.some((x) => low(x) === "eret") && v) return "from";
  return !v ? "at" : /^(boahtit|vuolgit)$/.ltx(v[0]) ? "from" : /^(fitnat|finadit)$/.ltx(v[0]) ? "visit" : "to";
}
// Arkilauseiden viat 27.12. (suomi ja norja): Mun ja Kari boahtit = tulemme, Son han = Hänhän, orun … luhtte = asun … luona,
// iežan váhnemiid = omien vanhempieni / mine egne foreldre, guhtet guimmiideaset = toisiaan, du ustibiin = ystäväsi kanssa
const SEN_EACH = { __proto__: null, idea: ["toisia", "an", "mme", "nne", "hverandre"], iidasa: ["toisille", "en", "mme", "nne", "til hverandre"], iinea: ["toisista", "an", "mme", "nne", "fra hverandre"], ideag: ["toiste", "nsa kanssa", "mme kanssa", "nne kanssa", "med hverandre"] };
const SEN_WITHV = /^(bargat|hupmat|hállat|háleštit|ságastallat|stohkat|speallat|čohkkát|mannat|boahtit|vuolgit|orrut|ássat|borrat|oaidnalit)$/;
// 27.12.: goddit luosa = saada lohi, fange, catch (ei tappaa); deavdit vihtta jagi = fyller fem år, turns five;
// Buori áhčibeaivvi! = Hyvää isänpäivää!; ustitvuođabeaivi = ystävänpäivä, valentinsdag
const SEN_KALA = /^(luossa|guolli|dápmot|rávdu|čuovža|hávga|vuskon|soavvil|dorski|sáidi)$/;
const SEN_DAY = { __proto__: null, "ustitvuođa": ["ystävänpäivä", "valentinsdag", "Valentine's Day"], "áhči": ["isänpäivä", "farsdag", "Father's Day"], "etniid": ["äitienpäivä", "morsdag", "Mother's Day"], nisson: ["naistenpäivä", "kvinnedag", "Women's Day"], "iehčanasvuođa": ["itsenäisyyspäivä", "uavhengighetsdag", "Independence Day"] };
function senKala(toks, lang, cur, set, { low, lem, stop }) {
  const L = { fin: 0, nob: 1, eng: 2 }[lang], cap = (t, x) => (/^\p{Lu}/u.ltx(cur(t)) ? x.charAt(0).toUpperCase() + x.slice(1) : x);
  const g = /^(\p{L}+)beaivvi$/u.lex(low(toks[1])), d = g && SEN_DAY[g[1]];
  if (d && /^buor(i|re)$/.ltx(low(toks[0])) && stop(toks[1]) && !toks[0].fixed) { if (toks[1].ctx) toks[1].ctx = { ...toks[1].ctx, nobPrefix: "" }; set(toks[0], ["Hyvää", "God", "Happy"][L]); set(toks[1], L ? d[L] : d[0] + "ä"); return; }
  // nubbi nubbái = toisilleen, nubbi nuppiin = toistensa kanssa, nubbi nuppi = toisiaan (B170-103); guimmiidasaset = to each other
  const empty = (t) => { if (lang === "eng") set(t, ""); t.opts = ["", ...(t.opts || []).filter(Boolean)]; t.choice = 0; t.unknown = false; t.name = false; t.ruleLock = true; };
  toks.forEach((t, i) => {
    const n = toks[i + 1], a = toks[i + 2]; if (!n || t.fixed || n.fixed || stop(t)) return;
    const o = low(t) === "nubbi" && { __proto__: null, "nubbái": 1, nuppis: 2, nuppiin: 3, nuppi: 0, nuppiid: 0 }[low(n)], before = toks.slice(0, i).map(low);
    const to = /^(guhtet|guhte)$/.ltx(low(t)) && /^guimmiidasa(set|met|det)$/.ltx(low(n)); if ((o === undefined || o === false) && !to) return;
    const pp = !o && !to && a && !stop(n) && !a.fixed && { __proto__: null, "maŋis": ["peräkkäin", "etter hverandre", "one after another"], "maŋŋá": ["peräkkäin", "etter hverandre", "one after another"], "bálddas": ["vierekkäin", "ved siden av hverandre", "side by side"], "vuostá": ["toisiaan vastaan", "mot hverandre", "against each other"] }[low(a)];
    if (pp) { empty(n); empty(a); set(t, cap(t, pp[L])); t.unknown = false; t.name = false; return; }
    if (!o && !to && a && !stop(n) && /^(lahka|lagabui|ektui|birra|haga)$/.ltx(low(a))) return;
    const own = !o && a && !stop(n) && /^N\./.ltx(a.tg || ""), P = before.some((x) => /^(mii|moai)$/.ltx(x)) ? 1 : before.some((x) => /^(dii|doai)$/.ltx(x)) ? 2 : 0;
    const px = ["an", "mme", "nne"][P], x = own ? [`toiste${P ? px : "nsa"}`, "hverandres", "each other's"] : (o === 1 || to) && toks.slice(0, i).some((x) => lem(x) === "liikot") ? [`toisista${px}`, "hverandre", "each other"] : (o === 1 || to) && toks.slice(0, i).some((x) => lem(x) === "geahččat") ? [`toisia${px}`, "på hverandre", "at each other"]
      : (o === 1 || to) && L && toks.slice(Math.max(0, i - 1), i).some((x) => (L === 2 ? /^(riŋget|muitalit|addit|čájehit|jearrat)$/ : /^(muitalit|addit|čájehit)$/).test(lem(x))) ? ["", "hverandre", "each other"] : [[`toisia${px}`, "hverandre", "each other"], [`toisille${P ? px : "en"}`, "til hverandre", "to each other"], [`toisista${px}`, "fra hverandre", "from each other"], [`toiste${P ? px : "nsa"} kanssa`, "med hverandre", "with each other"]][to ? 1 : o];
    empty(n); set(t, cap(t, x[L])); t.unknown = false; t.name = false;
  });
  toks.forEach((t, i) => {
    if (t.fixed) return;
    const m = /^ustitvuođabeai(vi|vvi|vvis|vái)$/.lex(low(t));
    if (m) { if (t.ctx) t.ctx = { ...t.ctx, nobPrefix: "" }; set(t, cap(t, L ? (m[1] === "vvis" ? ["", "på ", "on "][L] : "") + SEN_DAY["ustitvuođa"][L] : { __proto__: null, vi: "ystävänpäivä", vvi: "ystävänpäivän", vvis: "ystävänpäivänä", "vái": "ystävänpäivään" }[m[1]])); t.unknown = false; }
    const end = toks.findIndex((x, k) => k >= i && stop(x)), rest = toks.slice(i + 1, end < 0 ? undefined : end + 1);
    if (lem(t) === "goddit" && rest.some((x) => SEN_KALA.test(lem(x)) && !/iin?$|as$|is$/.ltx(low(x)))) {
      const c = cur(t);
      if (L === 0) { const A = finMuotoForms("tappaa", "V"), B = finMuotoForms("saada", "V"), k = A && Object.keys(A).find((x) => (Array.isArray(A[x]) ? A[x] : [A[x]]).includes(c.toLowerCase())); if (k && B?.[k]) set(t, cap(t, String(Array.isArray(B[k]) ? B[k][0] : B[k]).split(" / ")[0])); }
      else if (L === 1) set(t, c.lrp(/\bdrep(te|t|er|e)\b/i, (x, e) => ({ __proto__: null, te: "fanget", t: "fanget", er: "fanger", e: "fange" })[e.toLowerCase()]));
      else set(t, c.lrp(/\bkill(ed|s|ing)?\b/i, (x, e) => ({ __proto__: null, ed: "caught", s: "catches", ing: "catching" })[e] || "catch"));
    }
    if (lem(t) === "deavdit") {
      const j = rest.findIndex((x) => /^(jagi|jagiid)$/.ltx(low(x))); if (j < 1 || /^jagiid$/.ltx(low(rest[j]))) return;
      const c = cur(t);
      if (L === 1) set(t, c.lrp(/fyllet/i, "fylte"));
const on = L && /^(on|på) /.ltx(cur(rest[0])) ? cur(rest[0]) : "";  // turns five on Monday
      if (L === 2) { set(t, c.lrp(/\bfill(ed|s|ing)?\b/i, (x, e) => `turn${e || ""}`)); const y = rest.slice(0, j + 1).find((x) => /^(the |a )?years?$/.ltx(cur(x))); if (y) { set(y, ""); y.unknown = false; y.ruleLock = true; } }
      if (on) { for (let k = 0; k < j; k++) set(rest[k], cur(rest[k + 1])); set(rest[j], on); }
      if (L === 0) for (const x of rest.slice(0, j)) if (/^(vuossár|maŋŋebár|disdaga|gaskavahku|duorastaga|bearjadaga|lávvordaga|sotnabeaivvi)/.ltx(low(x)) && /tain$|kon$/.ltx(cur(x))) set(x, `${cur(x).slice(0, -1)}na`);
    }
  });
}
function senArki(toks, lang, cur, set, { low, lem, stop, human }) {
  if (lang === "eng") return;
  const fin = lang === "fin", q = (sql, args) => { try { return all(sql, args); } catch (e) { return []; } }, one = (x) => String((Array.isArray(x) ? x[0] : x) || "").split(" / ")[0], forms = (r) => Object.fromEntries(String(r || "").split(";").map((x) => { const i = x.indexOf("="); return [x.slice(0, i), x.slice(i + 1).split("/")]; }));
  const cap = (t, x) => (/^\p{Lu}/u.ltx(cur(t)) && x ? x.charAt(0).toUpperCase() + x.slice(1) : x), an = (t) => (typeof segAn === "function" ? segAn(low(t)) : []);
  const blank = (t) => { t.opts = ["", ...(t.opts || []).filter(Boolean)]; t.choice = 0; t.unknown = false; t.ruleLock = true; };
  // Mun ja Kari boahtit (duaalin 1. persoona näyttää infinitiiviltä tai monikon 3:lta) = tulemme, kommer
  if (/^(mun|mon)$/.ltx(low(toks[0])) && low(toks[1]) === "ja" && !toks[0].fixed) {
    const e = /^(mu|du|su)$/.ltx(low(toks[2])) ? 4 : 3, v = toks[e], c = v ? cur(v) : "", a = v && !v.fixed && !toks.slice(0, e).some(stop) && ((A) => A.find((x) => x.lemma === lem(v)) || A[0])(an(v).filter((x) => x.pos === "V" && /^(Ind\+Pr[st]|Cond\+Prs)\+(Du1|Pl1)$/.ltx(x.tag)));
    if (a && fin && /^\p{Ll}+$/u.ltx(c)) {
      const k = a.tag.replace("Ind+", "").replace("Cond+Prs", "Cond").replace("Du1", "Pl1"), B = a.lemma === "orrut" ? ["asua"] : a.lemma === "leat" ? ["olla"] : q("SELECT finnish_translation AS x FROM dictionary WHERE sme_lemma = ? AND pos = 'V'", [a.lemma]).flatMap((r) => String(r.x || "").split(", "));
      for (const b of B) { const f = finMuotoForms(b, "V"); if (f?.[k] && (a.lemma === "orrut" || Object.values(f).some((y) => y.includes(c)))) { set(v, f[k][0]); break; } }
    } else if (a && !fin && /^å \p{Ll}+/u.ltx(c)) {
      const [, w, rest = ""] = /^å (\p{Ll}+)(.*)$/u.lex(c), f = forms(q("SELECT forms FROM nob_forms WHERE word = ? AND pos = 'V'", [w])[0]?.forms), x = f[/Prt/.ltx(a.tag) ? "Prt" : "Prs"]; if (x) set(v, x[0] + rest);
    }
  }
  toks.forEach((t, i) => {
    const w = low(t), n = toks[i + 1], p = toks[i - 1]; if (t.fixed) return;
    // Son han boahtá = Hänhän tulee, Dat han lea = Sehän on
    if (fin && w === "han" && i === 1 && !p.fixed && !stop(p) && /^\p{L}+$/u.ltx(cur(p))) { set(p, cur(p) + (/[aou]/i.ltx(cur(p)) ? "han" : "hän")); blank(t); return; }
    // orrut jonkun luona = asua, bo (ei olla)
    if (lem(t) === "orrut") {
      const j = toks.findIndex((x, k) => k > i && low(x) === "luhtte"), near = j > 0 && !toks.slice(i, j).some(stop);
      if (near && fin) { const O = finMuotoForms("olla", "V"), A = finMuotoForms("asua", "V"), k = O && Object.keys(O).find((x) => /^(Prs|Prt|Cond)\+/.ltx(x) && O[x].includes(cur(t).toLowerCase())); if (k && A?.[k]) set(t, cap(t, A[k][0])); }
      if (near && !fin) set(t, cur(t).lrp(/(^|\s)(er|var)(?=\s|$)/i, (m, a, v) => a + { __proto__: null, er: "bor", var: "bodde", Er: "Bor", Var: "Bodde" }[v]));
    }
    // iežan váhnemiid (luhtte) = omien vanhempieni (luona), hos mine egne foreldre; Gos lea iežat girji? = oma kirjasi, din egen bok
    const P = { __proto__: null, "iežan": "PxSg1", "iežat": "PxSg2", "iežas": "PxSg3", "iežamet": "PxPl1", "iežadet": "PxPl2", "iežaset": "PxPl3" }[w];
    if (P && n && !n.fixed && !stop(t) && !n.name && n.ctx?.pos === "N") {
      const f = n.ctx.f || {}, c = cur(n);
      if (fin && /^om\p{Ll}+$/iu.ltx(cur(t)) && /^\p{L}+$/u.ltx(c)) {
        if (i === 0 && /3$/.ltx(P) && an(n).some((x) => /^(Sg|Pl)\+Nom$/.ltx(x.tag))) return;  // Iežas bargu lea … = oma työ on …
        const nm = an(n).some((x) => /^(Sg|Pl)\+Nom$/.ltx(x.tag)) && toks.slice(0, i).some((x) => lem(x) === "leat"), keys = Object.keys(f).filter((k) => k !== "__word" && String(f[k] || "").split(" / ").includes(c)), key = keys.find((k) => (nm ? /Nom$/ : /./).test(k));
        const base = key && finPxBase(f, key), y = key && ((typeof pxFin === "function" && pxFin(f.__word, "N", P)?.[key]) || (base ? finPx(one(base), P) : "")); if (y) set(n, one(y));
      }
      const m = !fin && /^(hos|til|fra|i|på|med) (.+)$/.lex(c), eg = !fin && /^(min|mitt|mine|din|ditt|dine|sin|sitt|sine|vårt?|våre|deres) (egen|eget|egne)$/i.lex(cur(t));
      if (m && eg) { const id = one(f[/egne/.ltx(eg[2]) ? "Pl+Indef" : "Sg+Indef"]) || m[2]; set(t, `${m[1]} ${cur(t)}`); set(n, id); }
      if (eg && p && /^det( er| var)?$/.ltx(cur(p))) set(p, cur(p).slice(3).trim());
      if (eg && p && / det$/.ltx(cur(p)) && low(toks[0]) === "gos") set(p, cur(p).slice(0, -4));
    }
    // guhtet guimmiideaset = toisiaan, hverandre
    const g = /^(?:guhtet|guhte)$/.ltx(w) && n && !n.fixed && !stop(t) && /^guimm(idea|iidasa|iinea|iida)(set|met|ttet|det)(guin)?$/.lex(low(n).lrp(/^guimmiidea/, "guimmidea"));
    if (g) {
      // guimmiineaset = toistensa kanssa (komitatiivi); ballat, fuolahit, sierranit … = toisistaan
      const e = SEN_EACH[g[3] || g[1] === "iinea" && !toks.slice(0, i).some((x) => /^(ballat|fuolahit|beroštit|sierranit|earránit|gáidat|sorjjasit|dárbbašit|gulámuttos|fuolla|beroštupmi)$/.ltx(lem(x)) || /^(gulámuttos|fuola)$/.ltx(low(x))) ? "ideag" : g[1] === "iinea" && toks.slice(0, i).some((x) => lem(x) === "ballat" || !fin && /^(fuolahit|beroštit)$/.ltx(lem(x))) ? "idea" : g[1] === "iida" ? "idea" : g[1]], x = fin ? e[0] + e[{ __proto__: null, set: 1, met: 2, ttet: 3, det: 3 }[g[2]]] : e[4]; blank(t); n.unknown = false; set(n, i ? x : x.charAt(0).toUpperCase() + x.slice(1));
    }
    // Don barggat du ustibiin = ystäväsi kanssa, med vennen din (yksikön komitatiivi näyttää monikon lokatiivilta)
    if (t.ctx?.pos === "N" && human(t) && /iin$/.ltx(w) && toks.slice(0, i).some((x) => SEN_WITHV.test(lem(x))) && an(t).some((x) => x.tag === "Sg+Com") && an(t).some((x) => x.tag === "Pl+Loc")) {
      const f = t.ctx.f || {}, k = { __proto__: null, mu: "PxSg1", du: "PxSg2", su: "PxSg3", min: "PxPl1", din: "PxPl2", sin: "PxPl3" }[low(p)], c = cur(t);
      if (fin && /(ss|st)[aä](ni|si|an|än|mme|nne|nsa|nsä)?$/.ltx(c)) { const b = k ? finPxBase(f, "Sg+Gen") : f["Sg+Gen"]; if (b) set(t, `${k ? finPx(one(b), k) : one(b)} kanssa`); }
      if (!fin && /^(i|på|hos|fra) /.ltx(c)) { const d = one(f["Sg+Def"]), D = one(f["Pl+Def"]); if (d) set(t, `med ${c.lrp(/^(i|på|hos|fra) /, "").replace(D, d).lrp(/ mine$/, " min").lrp(/ dine$/, " din").lrp(/ våre$/, " vår")}`); }
    }
  });
}
function senNameOf(w) {  // Máhtes -> Máhtte (vain henkilönnimet, sijamuoto lokatiivi)
  const k = "P" + w; if (SEN_NL.has(k)) return SEN_NL.get(k);
  let r = ""; try { r = (all("SELECT DISTINCT d.sme_lemma AS l FROM paradigms p JOIN dictionary d ON d.id = p.word_id WHERE p.surface IN (?, ?) AND d.pos = 'N' AND d.subtype = 'Prop'", [w, w.toLowerCase()]).find((x) => x.l !== w && lauseNameId(x.l)) || {}).l || ""; } catch (e) { /* vanha */ }
  SEN_NL.set(k, r); return r;
}
function senFinAde(n) { return n + (/[aouáâ]/i.ltx(n) ? "lla" : "llä"); }  // Máhtte: Máhttella
const SEN_ANIMAL = /^(beana|bussá|gáhttu|heasta|boazu|gussa|sávza|loddi|vuovssát|guovža|gumpe|rieban|njoammil|ealga|gáica|spiidni|vuonccis|čivga|miessi|áldu|heargi|vuoksá|ealli)$/;
const SEN_PAIR = /^(čalbmi|čalbmeláset|giehta|juolgi|beallji|bátni|gáma|gápmagat|vánhen|váhnen|vuovttat|buvssat|fáhcat|fáhcca|skárrit|suorbma|soadji|sabet|skuovat|skuovva)$/;
// Omistuslauseen osat: omistaja (ihminen, eläin tai nimi lokatiivissa), leat-verbi ja omistettu nominatiivissa. Täit ym. ovat koirassa, eivät koiralla.
function senOwner(toks, i) {
  const low = (t) => (t?.clean || "").toLowerCase(), stop = (t) => /[.!?;:,]/.ltx(t?.punct || ""), o = toks[i], T = (t) => `${(t?.ctx?.tags || []).join("|")}|${t?.tg || ""}`;
  // englanniksi merkeillä ei ole ctx:ää: perusmuoto taulukoista
  const P = (t) => t?.ctx?.pos || (/^N\./.ltx(t?.tg || "") ? "N" : /^A\./.ltx(t?.tg || "") ? "A" : ""), L = (t) => t?.ctx?.lemma || (t && !t.ctx ? senNounLemma(t) : ""), w0 = low(o), pr = /^(mus|dus|sus|mis|dis|sis)$/.ltx(w0);
  if (!o || !/[sn]$/.ltx(w0) || stop(o)) return null;
  const lo = pr ? "" : !o.ctx && /^\p{Lu}/u.ltx(o.clean || "") && senNameOf(o.clean) || L(o), person = !pr && (o.ctx?.human || NBL_HUMAN.test(lo) || /^\p{Lu}/u.ltx(o.clean || "") && !!lo && /^\p{Lu}/u.ltx(lo) && !!lauseNameId(lo));
  if (!pr && (P(o) !== "N" && !person || !/(Sg|Pl)[+.]Loc/.ltx(T(o)) && !person || !(person || SEN_ANIMAL.test(lo)))) return null;
  let a = i; while (a > 0 && !stop(toks[a - 1]) && /Gen|^\|?A\|/.ltx(T(toks[a - 1])) && !/^le/.ltx(low(toks[a - 1]))) a--;
  if (a === i && i > 0 && person && !stop(toks[i - 1]) && /^\p{Lu}/u.ltx(toks[i - 1].clean || "") && /^\p{Lu}/u.ltx(o.clean || "") && lauseNameId(toks[i - 1].clean)) a--;  // Biret Ánnes
  const first = (k) => k === 0 || stop(toks[k - 1]) || /^(go|jus|ja|muhto|ahte|dasgo|danin|de)$/.ltx(low(toks[k - 1]));
  let v, th, q = false, neg = false;
  if (a > 0 && /^(leago|leatgo|leigo|ledjego)$/.ltx(low(toks[a - 1])) && first(a - 1)) { v = a - 1; q = true; th = i + 1; }
  else if (first(a) && /^(lea|leat|lei|ledje)$/.ltx(low(toks[i + 1]))) { v = i + 1; th = i + 2; }
  else if (first(a) && /^(ii|eai)$/.ltx(low(toks[i + 1])) && /^(leat|lean)$/.ltx(low(toks[i + 2]))) { v = i + 2; th = i + 3; neg = true; }
  else return null;
  if (stop(toks[v]) && !q) return null;
  while (th < toks.length - 1 && !stop(toks[th]) && (/^(A|Num)$/.ltx(P(toks[th])) || toks[th].num || /^(buozus|ođđa|boares|stuorra|unna|guhkes|čáppa)$/.ltx(low(toks[th])) || /^(olu|ollu|okta|guokte|golbma|máŋga|unnán)$/.ltx(low(toks[th])))) th++;
  const t = toks[th]; if (!t || P(t) !== "N" || !/Nom|(Sg|Pl)[+.](Gen|Acc)/.ltx(T(t)) || !stop(t) && th < toks.length - 1) return null;
  if (!person && !pr && /^(dihkki|čuoika|láhppu|máhttu|dávda|vihki)$/.ltx(L(t))) return null;
  return { v, th, q, neg, a, pr, name: person && /^\p{Lu}/u.test(lo) ? lo : "" };
}
// Pienet korjaukset valmiiseen lauseeseen: jokainen ehto katsoo saamen sanat ja koskee vain yhtä rakennetta. Jos käyttäjä on
// vaihtanut sanan, teksti ei täsmää eikä mikään muutu.
// Saamesta: relatiivilause ennen pääverbiä, muohttii verbinä, vuosiluku, buot + superlatiivi … (B170-305–309)
function sentLoppu(text) {
  const K = (sent?.toks || []).filter((t) => t.clean || t.punct), L = settings.lang; if (settings.ocrFrom !== "sme" || !K.length || !/^(fin|nob|eng)$/.ltx(L) || K.some((t) => t.fixed)) return text;
  const w = K.map((t) => String(t.clean || "").toLowerCase()), tg = (k) => String(K[k]?.tg || ""), pun = (k) => String(K[k]?.punct || ""), fi = L === "fin", nb = L === "nob", en = L === "eng", B = "(?<!\\p{L})", E = "(?!\\p{L})";
  const F = (k, c) => { const x = K[k]?.ctx?.f?.[c]; return String((Array.isArray(x) ? x[0] : x) || "").split(/ ?\/ ?/)[0]; };
  const up = (a, b) => (/^\p{Lu}/u.ltx(a) ? b.charAt(0).toUpperCase() + b.slice(1) : b);
  const R = (re, to) => { text = text.lrp(new RegExp(re, "iu"), (...a) => up(a[0], typeof to === "function" ? to(...a) : to.lrp(/\$(\d)/g, (m, d) => a[+d] || ""))); };
  // Viessu, mas mun orun, lea boaris = Talo, jossa minä asun, on vanha
  const c1 = K.findIndex((t, k) => pun(k) === ","), c2 = c1 < 0 ? -1 : K.findIndex((t, k) => k > c1 && pun(k) === ",");
  if (c1 >= 0 && c1 < 3 && c2 > c1 && /^PR\./.ltx(tg(c1 + 1)) | /^(gos|gosa|mas|man|mii|gii|guhte|geat|mat|geas|mainna)$/.ltx(w[c1 + 1]) && /^N\.(Sg|Pl)\.Nom/.ltx(tg(c1)) && /^(lea|lei|leat|ledje|ii|eai)$/.ltx(w[c2 + 1] || "")) {
    const p = text.split(", ");
    if (p.length === 3) {
      const loc = /^(mas|gos)$/.ltx(w[c1 + 1]), orr = K.slice(c1 + 2, c2 + 1).some((t) => (t.ctx?.lemma || t.lemma) === "orrut"), sg = /^N\.Sg/.ltx(tg(c1)), last = K.length - 1, adj = /^A\.Sg\.Nom/.ltx(tg(last)) && last === c2 + 2;
      if (fi) {
        p[1] = p[1].lrp(/^kuka(?!\p{L})/u, "joka").lrp(/^ketkä(?!\p{L})/u, "jotka");
        if (loc) p[1] = p[1].lrp(/^missä(?!\p{L})/u, "jossa");
        if ((loc || w.slice(c1, c2 + 1).some((x) => /^(dáppe|doppe)$/.ltx(x))) && orr) p[1] = p[1].lrp(/(?<!\p{L})ole(n|t|mme|tte)(?!\p{L})/u, "asu$1").lrp(/(?<!\p{L})on(?=\s*$| täällä| siellä)/u, "asuu").lrp(/(?<!\p{L})ovat(?=\s*$| täällä| siellä)/u, "asuvat").lrp(/(?<!\p{L})oli(n|t|mme|tte|vat)?(?=\s*$| täällä| siellä)/u, (m, e) => `asui${e || ""}`);
        const a = F(last, "Sg+Par"), n = F(last, "Sg+Nom"); if (sg && adj && a && n) p[2] = p[2].lrp(new RegExp(`(?<= )${a}(?=\\s*[.!?]*\\s*$)`, "u"), n);
      } else if (nb) {
        if (c1 === 0) { const d = F(0, sg ? "Sg+Def" : "Pl+Def"), i = F(0, sg ? "Sg+Indef" : "Pl+Indef"); if (d && i && p[0].toLowerCase() === i.toLowerCase()) p[0] = up(p[0], d); }
        if (loc) p[1] = p[1].lrp(/^(?:som|hvor|der) /u, "der "); if (orr) p[1] = p[1].lrp(/(?<!\p{L})er(?=\s*$| her| der)/u, "bor").lrp(/(?<!\p{L})var(?=\s*$| her| der)/u, "bodde");
        p[2] = p[2].lrp(/^(?:det|han|hun|de) (er|var)(?!\p{L})/u, "$1");
        if (sg && (adj || /^A\.Sg\.Nom/.ltx(tg(last)) && last === c2 + 3 && w[c2 + 1] === "ii")) { const neu = /et$/.ltx(F(c1, "Sg+Def")), a = F(last, neu ? "Neu" : "Pos"), o = F(last, neu ? "Pos" : "Neu"); if (a && o) p[2] = p[2].lrp(new RegExp(`(?<= )${o}(?=\\s*[.!?]*\\s*$)`, "u"), a); }
      } else {
        if (loc) p[1] = p[1].lrp(/^(?:what|which|where|that) /u, "where "); else p[1] = p[1].lrp(/^what /u, "which ");
        p[2] = p[2].lrp(/^(?:he|she|it|they) (is|was|are|were|isn't|wasn't|aren't|weren't)(?!\p{L})/u, "$1");
      }
      text = p.join(", ");
    }
  }
  // Ikte muohttii = Eilen satoi lunta (ei muohtti-sanan illatiivi, kun lauseessa ei ole muuta verbiä)
  { const k = w.indexOf("muohttii"); if (k >= 0) { let a = k, b = k; while (a > 0 && !pun(a - 1) && !/^(ja|muhto|dahje|ahte|go|jus)$/.ltx(w[a - 1])) a--; while (b < K.length - 1 && !pun(b) && !/^(ja|muhto|dahje)$/.ltx(w[b + 1])) b++;
    if (!K.some((t, q) => q !== k && q >= a && q <= b && /^[VL]\./.ltx(tg(q))) && !/^A\./.ltx(tg(k - 1))) {
      const sub = /^(go|jus|ahte|dasgo|vaikko|maŋŋel)$/.ltx(w[a]) || a > 0 && /^(go|jus|ahte)$/.ltx(w[a - 1]);
      if (fi) { R(`${B}lumipyryyn${E}`, "satoi lunta"); R(`${B}satoi lunta (paljon|vähän)${E}`, "satoi $1 lunta"); }
      else if (nb) R(`${B}(?:til|i|på) snøværet${E}`, sub || a === k ? "det snødde" : "snødde det");
      else { R(`${B}to that snowy weather${E}`, "that it snowed"); R(`${B}(?:to|into|in) (?:the )?snowy weather${E}`, "it snowed"); R(`${B}it snowed a lot of (?=yesterday|today)`, "it snowed a lot "); }
    } } }
  // riegádin jagi 1975 = synnyin vuonna 1975; jagi 1995 rájes = vuodesta 1995 lähtien
  w.forEach((x, k) => {
    if (x !== "jagi" || !/^(1[0-9]|20)\d\d$/.ltx(w[k + 1] || "")) return;
    const y = w[k + 1], n = K[k + 2];
    if (n && !pun(k + 1) && w[k + 2] === "rájes") { if (fi) R(`${B}vuoden ${y} asti${E}`, `vuodesta ${y} lähtien`); else if (nb) R(`${B}år ${y} fra${E}`, `siden ${y}`); else R(`${B}(?:the )?year (?:from )?${y}(?: from)?`, `since ${y}`), R(`from ${y}`, `since ${y}`), R(`(?:the )?year (?=since ${y})`, ""); return; }
    if (n && !pun(k + 1) && /^(N|A|Po|PD|PR)\b/.ltx(tg(k + 2)) && !/^N\.(Sg|Pl)\.(Loc|Ill|Com|Ess)/.ltx(tg(k + 2)) || n && !pun(k + 1) && n.ctx?.pos === "Po") return;
    if (fi) R(`${B}vuoden ${y}(?!\\d)`, `vuonna ${y}`); else if (nb) { R(`${B}år ${y}(?!\\d)`, `i ${y}`); if (!k) R(`^i ${y} (jeg|du|han|hun|vi|dere|de) (\\p{Ll}+)`, (m, s, v) => `i ${y} ${v} ${s}`); } else R(`${B}(?:the )?year ${y}(?!\\d)`, `in ${y}`);
  });
  if (nb && w.some((x) => /^riegád(in|it|ii|eimmet|eiddet|edje)$/.ltx(x))) R(`${B}fødtes${E}`, "ble født");
  // buot nuoramus = kaikkein nuorin, aller yngst, the youngest of all
  w.forEach((x, k) => { if (x !== "buot" || !/(mus|musat|moš)$/.ltx(w[k + 1] || "") || !/^A\./.ltx(tg(k + 1))) return;
    if (fi) R(`${B}kaikki (?=\\p{Ll}+(?:in|immat|as|haat)${E})`, "kaikkein "); else if (nb) R(`${B}all(?:e|t)? (?=\\p{Ll}+st)`, "aller "); else if (k + 1 === K.length - 1 || pun(k + 1)) R(`${B}all the (\\p{Ll}+(?:st|most \\p{Ll}+))${E}`, "the $1 of all"); else R(`${B}all the (?=\\p{Ll}+st )`, "the very "); });
  // Son šattai oahpaheaddjin = ble lærer, became a teacher
  { const k = w.findIndex((x, q) => /^N\.Ess/.ltx(tg(q)) && (K[q - 1]?.ctx?.lemma || K[q - 1]?.lemma) === "šaddat"); if (k > 0) { if (nb) R(`${B}(ble|blir|blitt) som ${E}`.lrp(/\(\?!\\p\{L\}\)$/, ""), "$1 "); if (en) R(`${B}(became|become|becomes) as (?=an? )`, "$1 "); } }
  // Geas lea čoavdda? = Kenellä on avain? / Hvem har nøkkelen? / Who has the key?
  if (w[0] === "geas" && /^(lea|lei|leat|ledje)$/.ltx(w[1] || "") && /^N\.(Sg|Pl)\.Nom/.ltx(tg(2)) && K.length === 3) {
    if (fi) R("^kenessä ", "kenellä "); else if (en) R("^the who (has|have|had) (?:an? )?(?=\\p{Ll})", (m, v) => `who ${/had/i.ltx(v) ? "had" : "has"} ${w[2] === "čoavdda" ? "the " : /^N\.Pl/.ltx(tg(2)) || SEN_MASS.test(F(2, "Sg") || "") ? "" : m.lmx(/ an? $/i) ? m.lmx(/ (an?) $/i)[1] + " " : "a "}`);
    else R("^hvem (er|var) (?:det )?(\\p{Ll}+)", (m, v, n) => `hvem ${v === "er" ? "har" : "hadde"} ${/^N\.Sg/.ltx(tg(2)) ? (F(2, "Sg+Def") || n) : n}`);
  }
  if (w[0] === "man" && /^guhkk/.ltx(w[1] || "") && K.length <= 4 && w.some((x) => /^(don|son|dii)$/.ltx(x))) { if (en) R("^how long (?=(are|is|were|was) (?:you|he|she|they))", "how tall "); if (nb) R("^hvor lang (du|han|hun) (er|var)", "hvor høy $2 $1"); }
  // Gávccis bohte = Kahdeksan ihmistä tuli (kokoava lukusana)
  { const N = { __proto__: null, golmmas: "kolme", njealjis: "neljä", "viđas": "viisi", "guđas": "kuusi", "čiežas": "seitsemän", "gávccis": "kahdeksan", ovccis: "yhdeksän", logis: "kymmenen" }[w[0]];
    if (N && /^V\.(Prs|Prt)\.Pl3/.ltx(tg(1))) { if (fi) R("^\\p{L}+ss[aä] (\\p{Ll}+)v[aä]t" + E, (m, v) => `${N} ihmistä ${/Prt/.ltx(tg(1)) ? v : senPltFi(v + "vat", true)}`); if (nb) R("^i (\\p{Ll}+) de (\\p{Ll}+)", "$1 personer $2"); if (en) R("^(\\p{Ll}+) they (\\p{Ll}+)", "$1 people $2"); } }
  return sentArki(text, K, w, tg, F, fi, nb, en);
}
// odottaa = odottamaan, juoda = juomaan (vain varmat tyypit)
function sentMaan(v) {
  const X = { __proto__: null, "tehdä": "tekemään", "työskennellä": "työskentelemään", kuunnella: "kuuntelemaan", juosta: "juoksemaan", "nähdä": "näkemään", "mennä": "menemään", tulla: "tulemaan", olla: "olemaan" }; if (X[v]) return X[v];
  const m = /^(\p{L}+[aeiouyäö])([aä])$/u.exec(v) || /^(\p{L}*[aeiouyäö]{2})d([aä])$/u.exec(v); return m ? `${m[1]}m${m[2]}${m[2]}n` : "";
}
const sentIng = (b) => (/ie$/.ltx(b) ? b.slice(0, -2) + "ying" : /[^aeiouy]e$/.ltx(b) && !/^(be|see|flee)$/.ltx(b) ? b.slice(0, -1) + "ing" : /^(run|sit|swim|stop|get|put|cut|shop|begin|plan|set|win|hit|dig|chat)$/.ltx(b) ? b + b.slice(-1) + "ing" : b + "ing");
const k0 = (w) => { const k = w.findIndex((x) => /^(mus|dus|sus|mis|dis|sis)$/.ltx(x)); return k > 0 && k < 4 && /^(lea|lei|ii)$/.ltx(w[k + 1] || "") ? k : -1; };
// Saamesta: arkilauseita, joissa sanasta sanaan -käännös oli väärä (yötesti 1.1.)
const SENT_PP = { __proto__: null, come: "come", become: "become", go: "gone", do: "done", be: "been", have: "had", get: "got", take: "taken", give: "given", see: "seen", eat: "eaten", drink: "drunk", buy: "bought", bring: "brought", think: "thought", say: "said", tell: "told", make: "made", leave: "left", read: "read", write: "written", speak: "spoken", know: "known", find: "found", sell: "sold", sleep: "slept", drive: "driven", run: "run", sit: "sat", stand: "stood", hear: "heard", meet: "met", pay: "paid", sing: "sung", swim: "swum", win: "won", lose: "lost", forget: "forgotten", begin: "begun", break: "broken", choose: "chosen", fall: "fallen", keep: "kept", put: "put", send: "sent", spend: "spent", understand: "understood", wear: "worn", build: "built", catch: "caught", cut: "cut", fly: "flown", hold: "held", feel: "felt", lie: "lain", sew: "sewn" };
const sentPp = (v) => SENT_PP[v] || (/e$/.ltx(v) ? v + "d" : /[^aeiou]y$/.ltx(v) ? v.slice(0, -1) + "ied" : SEN_KAHDENNA.ltx(v) ? v + v[v.length - 1] + "ed" : v + "ed");
function sentArki(text, K, w, tg, F, fi, nb, en) {
  const B = "(?<!\\p{L})", E = "(?!\\p{L})", lem = (k) => K[k]?.ctx?.lemma || K[k]?.lemma || "", pun = (k) => String(K[k]?.punct || ""), n = K.length;
  const up = (a, b) => (/^\p{Lu}/u.ltx(a) ? b.charAt(0).toUpperCase() + b.slice(1) : b);
  const R = (re, to) => { text = text.lrp(new RegExp(re, "iu"), (...a) => up(a[0], typeof to === "function" ? to(...a) : to.lrp(/\$(\d)/g, (m, d) => a[+d] || ""))); };
  const P3 = { __proto__: null, mu: 0, du: 1, su: 2, min: 3, din: 4, sin: 5 }, NE = { __proto__: null, in: 0, it: 1, ii: 2, eat: 3, ehpet: 4, eai: 5 };
  // In mun ge = En minäkään / Me neither
  if (n === 3 && w[2] === "ge" && w[0] in NE && /^(mun|don|son|mii|dii|sii)$/.ltx(w[1])) {
    const k = NE[w[0]], z = /[.!?]*\s*$/.lex(text)[0];
    if (fi) return ["En minäkään", "Et sinäkään", "Ei hänkään", "Emme mekään", "Ette tekään", "Eivät hekään"][k] + z;
    if (en) return ["Me neither", "Neither do you", "Neither does he", "Neither do we", "Neither do you", "Neither do they"][k] + z;
  }
  // B170-317: arkisanontoja saamesta
  const whole = w.join(" "), end = /\s*[.!?]*\s*$/.lex(text)[0];
  if (n === 1 && /^čohkkán$/.ltx(whole) && /!/.ltx(end)) return (fi ? "Istu" : nb ? "Sitt" : "Sit down") + end;
  if (en && /^(in|it|ii|eat|ehpet|eai) goassege$/.ltx(whole)) return "Never" + end;
  if (en && whole === "ii mihkkege") return "Nothing" + end;
  if (nb && whole === "ii mihkkege") return "Ingenting" + end;
  if (en && /^mat (dat|dát|dan|dat) leat$/.ltx(whole)) return (w[1] === "dát" ? "What are these" : "What are they") + end;
  if (en && /^geat (sii|dat) leat$/.ltx(whole)) return "Who are they" + end;
  if (en && /^geat dát leat$/.ltx(whole)) return "Who are these" + end;
  if (en && w[0] === "dat" && w[1] === "leat" && /\.Pl\.Nom/.ltx(tg(n - 1))) R("^that are ", "They are ");
  if (en && w[0] === "dát" && w[1] === "leat" && /\.Pl\.Nom/.ltx(tg(n - 1))) R("^this are ", "These are ");
  if (en && /^(ale|allet|ii|in|it|eat|eai|ehpet|alde|allot)$/.ltx(w[0]) && w[n - 1] === "vel") R(`${B}still(?=\\s*[.!?]*\\s*$)`, "yet");
  // Dat máksá guhtta kruvnnu = It costs six kroner
  if (en && w.some((x) => /^(máksá|mávssii|mákset)$/.ltx(x)) && w.some((x) => /^(kruvnnu|kruvdnu|euro|ruvnnu)/.ltx(x)) && !/^(mun|don|son|mii|dii|sii)$/.ltx(w[0])) { R(`${B}pays${E}`, "costs"); R(`${B}paid${E}`, "cost"); R(`(?<=\\p{L} )crowns?(?=\\s*[.!?]*\\s*$)`, w.includes("okta") ? "krone" : "kroner"); if (w[0] === "dat") R("^that (?=cost)", "It "); }
  if (nb || en) w.forEach((x, k) => {
    // Bija uvssa gitta = Lukk døra / Close the door
    if (/^gitta$/.ltx(x) && /^(bija|bidjet|bidjat|dagat|daga|dahkat)$/.ltx(w[k - 2] || "") && /^(uvssa|láse|uvssaid|lásiid)$/.ltx(w[k - 1])) {
      const o = { uvssa: ["døra", "the door"], "láse": ["vinduet", "the window"], uvssaid: ["dørene", "the doors"], "lásiid": ["vinduene", "the windows"] }[w[k - 1]];
      if (nb) R(`(?<v>sett|lag|gjør|å sette|sette|å gjøre) (?:døren?|dør|døra|dørene|dører|glass(?:et|ene)?|vindu(?:et|ene|er)?) (?:fast|stengt)${E}`, (...a) => (/^å /i.ltx(a[0]) ? "å lukke " : /^sette/i.ltx(a[0]) ? "lukke " : "lukk ") + o[0]);
      if (en) R(`${B}(?:put|make|do) (?:the )?(?:doors?|glass(?:es)?|windows?) solidly${E}`, "close " + o[1]);
    }
  });
  // Mu áhkku lea jápmán = er død
  if (nb && w.includes("jápmán")) { R(`${B}har dødd${E}`, "er død"); R(`${B}hadde dødd${E}`, "var død"); }
  if (nb) R(`${B}dradd${E}`, "dratt");
  // Oasttášin = I would buy
  if (en && w.some((x) => /^oasttáš/.ltx(x))) R(`${B}(I|you|he|she|it|we|they) buy${E}`, "$1 would buy");
  // Livččetgo (don) boahtán = Ville du ha kommet / Would you have come
  if ((nb || en) && /^livčč\p{L}+go$/u.ltx(w[0])) {
    const j = /^PP\.Nom/.ltx(tg(1)) ? 2 : 1, S = { n: ["jeg", "I"], t: ["du", "you"], i: ["han", "he"], m: ["vi", "we"], d: ["dere", "you"], e: ["de", "they"] }[/^livččen/.ltx(w[0]) ? "n" : /^livččet/.ltx(w[0]) ? "t" : /^livččii/.ltx(w[0]) ? "i" : /eimmet/.ltx(w[0]) ? "m" : /eiddet/.ltx(w[0]) ? "d" : "e"];
    if (/^V\.PrfPrc/.ltx(tg(j)) || !tg(j) && /[áoe]n$/.ltx(w[j] || "")) {
      if (nb) R(`^(?:har|hadde|er|ville)(?: (jeg|du|han|hun|vi|dere|de|dere to|vi to|de to))? (?!ha )(?=\\p{L})`, (m, p) => `Ville ${p || S[0]} ha `);
      if (en) R(`^would be(?: (I|you|he|she|we|they))? to (\\p{L}+)`, (m, p, v) => `Would ${p || S[1]} have ${sentPp(v)}`);
    }
  }
  // Boađášitgo = Would you come
  if (en && /(?:šit|ššit|vččet)go$/.ltx(w[0]) && !/^PP\./.ltx(tg(1))) R("^would (?=(?!I |you |he |she |we |they |have |not )\\p{L})", "Would you ");
  if ((fi || en) && w.includes("ovttage")) { R(`[\\uE000\\uE001\\[]*ovttage[\\uE000\\uE001\\]]*`, fi ? "yhtäkään" : "anyone"); if (en) R(`^((?:I|you|he|she|we|they) did(?:n't| not) \\p{L}+) anyone${E}`, "$1 anyone"); }
  // Vielljan / Áhččán lea stuoris: tekijä, ei essiivi eikä genetiivi
  if (n >= 3 && /^(lea|lei)$/.ltx(w[1]) && /^(áhčči|eadni|oabbá|viellja|áhkku|áddjá|bárdni|nieida|ustit)$/.ltx(lem(0)) && w[0] !== lem(0)) {
    const ad = /^A\.Sg\.Nom/.ltx(tg(2)) && n === 3;
    if (nb) { R(`^(\\p{L}+ (?:min|din|hans|hennes|mitt|ditt)) (er|var) det (?=\\p{L})`, "$1 $2 "); const a = F(2, "Neu"), b = F(2, "Pos"); if (ad && a && b && a !== b) R(`${B}${a}(?=\\s*[.!?]*\\s*$)`, b); }
    if (fi && ad) { const a = F(2, "Sg+Par"), b = F(2, "Sg+Nom"); if (a && b && a !== b) R(`${B}${a}(?=\\s*[.!?]*\\s*$)`, b); }
    if (en && /[tš]t$|[áa]t$/.ltx(w[0])) R("^(?!your |my |his |her )(father|mother|sister|brother|grandmother|grandfather|son|daughter|friend) (?=is |was )", "Your $1 ");
  }
  // Boađášiigo Biret = Would Biret come / Ville Biret komme; Oasttášitgo don = Would you buy / Ville du kjøpe
  if (/(?:š|včč)(?:in|en|it|et|ii|eimmet|eiddet|edje)go$/.ltx(w[0])) {
    const SU = "(\\p{Lu}\\p{Ll}+|I|you|he|she|we|they|jeg|du|han|hun|vi|dere|de)";
    const RC = (re, to) => { text = text.lrp(new RegExp(re, "u"), to); };
    if (en) { R("^buy (I|you|he|she|we|they)(?!\\p{L})", "Would $1 buy"); R("^would like (I|you|he|she|we|they)(?!\\p{L})", (m, x) => `Would ${x} like${/^V\.Inf/.ltx(tg(2)) ? " to" : ""}`); RC(`^([Ww])ould (?!be )(\\p{Ll}+) ${SU}(?!\\p{L})`, (m, q, v, x) => (/^(I|you|he|she|we|they|have|not)$/.ltx(v) ? m : `${q}ould ${x} ${v}`)); }
    if (nb) { R("^vil gjerne (du|han|hun|dere|de)(?: ha)?(?!\\p{L})", (m, x) => `Vil ${x} gjerne${/^V\.Inf/.ltx(tg(2)) ? "" : " ha"}`); RC(`^([Vv])ille (\\p{Ll}+) ${SU}(?!\\p{L})`, (m, q, v, x) => (/^(jeg|du|han|hun|vi|dere|de|det|ha|ikke)$/.ltx(v) ? m : `${q}ille ${x} ${v}`)); }
  }
  if (/^livččiigo (?:dat )?(vejolaš|buorre)$/.ltx(whole)) { const v = w[n - 1] === "vejolaš"; return (fi ? `Olisiko ${v ? "mahdollista" : "hyvä"}` : nb ? `Ville det være ${v ? "mulig" : "bra"}` : `Would it be ${v ? "possible" : "good"}`) + end; }
  // …, jus mus livččii áigi = if I had time (ei if I would have)
  if (en) w.forEach((x, k) => { if (/^(jus|jos)$/.ltx(x) && /^(mus|dus|sus|mis|dis|sis)$/.ltx(w[k + 1] || "") && w[k + 2] === "livččii" && !/^V\.PrfPrc/.ltx(tg(k + 3)) && w[k + 3] !== "lean" && w[k + 3] !== "leamaš") R(`${B}if (I|you|he|she|we|they) would have${E}`, "if $1 had"); });
  // Yötesti 1.1.: Mu váibada = Minua väsyttää / Jeg er trøtt / I am tired; Bovtte mu; Makkár dat lea oaidnit; Mo dat njaddá
  const PX = { mu: ["minua", "jeg er", "I am", "minut", "meg", "me"], du: ["sinua", "du er", "you are", "sinut", "deg", "you"], su: ["häntä", "han er", "he is", "hänet", "ham", "him"], min: ["meitä", "vi er", "we are", "meidät", "oss", "us"], din: ["teitä", "dere er", "you are", "teidät", "dere", "you"], sin: ["heitä", "de er", "they are", "heidät", "dem", "them"] };
  const Cp = (x) => x.charAt(0).toUpperCase() + x.slice(1);
  if (n === 2 && /^váibada$/.ltx(w[1]) && PX[w[0]]) return Cp(fi ? `${PX[w[0]][0]} väsyttää` : nb ? `${PX[w[0]][1]} trøtt${/^(min|din|sin)$/.ltx(w[0]) ? "e" : ""}` : `${PX[w[0]][2]} tired`) + end;
  if (/^(bovtte|boktet)$/.ltx(w[0]) && PX[w[1]]) {
    if (fi) R(`^(herät\\p{L}+) (?:minun|sinun|hänen|meidän|teidän|heidän)${E}`, `$1 ${PX[w[1]][3]}`);
    if (nb) R(`^vekk(?: (?:meg|deg|ham|hans|henne|min|mitt|oss|dere|dem))?${E}`, `vekk ${PX[w[1]][4]}`);
    if (en) R(`^wake (?:up )?(?:my|me|your|you|his|him|our|us|their|them)${E}`, `wake ${PX[w[1]][5]} up`);
  }
  { const m = /^makkár (dat|dát|son|sii) (lea|leat|lei|ledje) oaidnit$/.lex(whole), S = m && { dat: ["se", "det", "it"], "dát": ["tämä", "dette", "this"], son: ["hän", "han", "he"], sii: ["he", "de", "they"] }[m[1]], pt = m && /^lei|^ledje/.ltx(m[2]), pl = m && m[1] === "sii";
    if (m) return (fi ? `Miltä ${S[0]} ${pt ? (pl ? "näyttivät" : "näytti") : pl ? "näyttävät" : "näyttää"}` : nb ? `Hvordan ${pt ? "så" : "ser"} ${S[1]} ut` : `What ${pt ? "did" : pl ? "do" : "does"} ${S[2]} look like`) + end; }
  { const m = /^mo (dat|dát|biebmu|gáfe|guolli|biergu) njaddá$/.lex(whole); if (m) {
    const S = { dat: ["se", "det", "it"], "dát": ["tämä", "dette", "this"], biebmu: ["ruoka", "maten", "the food"], "gáfe": ["kahvi", "kaffen", "the coffee"], guolli: ["kala", "fisken", "the fish"], biergu: ["liha", "kjøttet", "the meat"] }[m[1]];
    return (fi ? `Miltä ${S[0]} maistuu` : nb ? `Hvordan smaker ${S[1]}` : `What does ${S[2]} taste like`) + end; } }
  // Lean čeavlái dus = ylpeä sinusta / stolt av deg / proud of you (nimen tai pronominin lokatiivi)
  { const k = w.findIndex((x) => /^(čeavlái|čeavlát)$/.ltx(x)), L = { __proto__: null, mus: ["minusta", "meg", "me"], dus: ["sinusta", "deg", "you"], sus: ["hänestä", "ham", "him"], mis: ["meistä", "oss", "us"], dis: ["teistä", "dere", "you"], sis: ["heistä", "dem", "them"] }[w[k + 1] || ""];
    if (k >= 0 && L) { if (fi) R(`${B}(?:ylimieliset|ylimielinen|ylpeät|ylpeä) (?:minulla|sinulla|hänellä|meillä|teillä|heillä)${E}`, `ylpe${w[k] === "čeavlát" ? "itä" : "ä"} ${L[0]}`); if (nb) R(`${B}stolte? hos (?:meg|deg|ham|henne|oss|dere|dem)${E}`, (m) => m.lrp(/ hos .+/, ` av ${L[1]}`)); if (en) R(`${B}proud (?:of )?(?:at |in |on )?(?:me|you|him|her|us|them)${E}`, `proud of ${L[2]}`); } }
  // Lea galmmas ja bieggá = On kylmä ja tuulee / og det blåser / cold and windy
  if (w.some((x) => /^(bieggá|biekkai)$/.ltx(x))) { if (fi) { R(`${B}puhaltaa(?=\\s*[.!?]*\\s*$)`, "tuulee"); R(`${B}puhalsi(?=\\s*[.!?]*\\s*$)`, "tuuli"); } if (nb) R(` og (blåser|blåste) det${E}`, " og det $1"); if (en) { R(`^it (is|was) (?:a )?(\\p{L}+) and (?:blows|blew)(?=\\s*[.!?]*\\s*$)`, "it $1 $2 and windy"); R(`${B}rained and blew(?=\\s*[.!?]*\\s*$)`, "rained and the wind blew"); } }
  if (nb) R(` og (regnet|snødde|regner|snør) det${E}(?! ikke)`, " og det $1");
  // liikot + väri (illatiivi): pidän punaisesta
  if (fi && w.some((x) => /^liik/.ltx(x))) R(`${B}(pun|sin|kelt|valk)aiseen(?=\\s*[.!?,]| )`, "$1aisesta"), R(`${B}(vihreä|musta)[äa]n${E}`, "$1$2"), R(`${B}(siniseen|vihreään|keltaiseen|mustaan|valkoiseen|harmaaseen|ruskeaan)${E}`, (m, x) => ({ siniseen: "sinisestä", "vihreään": "vihreästä", keltaiseen: "keltaisesta", mustaan: "mustasta", valkoiseen: "valkoisesta", harmaaseen: "harmaasta", ruskeaan: "ruskeasta" })[x.toLowerCase()]);
  if (w.some((x) => /^jiellativdn/.ltx(x))) { if (fi) R(`${B}lemmikkiväri`, "lempiväri"); if (nb) R(`(?:hva er )?(?:din |ditt )?yndling(?:s)? ?farge(?:n)?`, (m) => (/hva/i.ltx(m) ? "hva er yndlingsfargen din" : "yndlingsfarge")); if (en) R("^what is you favou?rite", "what is your favourite"); }
  // Skohter ii álgge, biila ii álgge = ei käynnisty / starter ikke / won't start
  if (/^(skohter|gielká|biila|busse|mohtor|muohtaskohter|vanas|traktor)$/.ltx(lem(0) || w[0]) && w.some((x) => /^(álgge|álgán)$/.ltx(x)) && n <= 4) { if (fi) R(`${B}(ei|eivät) ala${E}`, "$1 käynnisty"); if (nb) R(`${B}begynner ikke${E}`, "starter ikke"); if (en) R(`${B}(?:does not|doesn't) (?:begin|start)${E}`, "won't start"); }
  // beare/menddo + adjektiivi = liian: for tynn, too thin
  if (w.some((x, k) => x === "beare" && /^A\./.ltx(tg(k + 1)))) { if (nb) R(`(?<=${B}(?:er|var|blir) )bare (?=\\p{L}+)`, "for "); if (en) R(`${B}only(?:'s)? (?=\\p{L}+)`, "too "); }
  if (en && w.some((x) => /^buolašgrád/.ltx(x))) R("^(?:he|she|it|there) (?:is|are) (\\p{L}+) frost degrees?", "It is $1 degrees below zero");
  if (fi && /^man ollu (dát|dat) máksá$/.ltx(whole)) R(`${B}(?:tätä|sitä) maksaa`, w[2] === "dát" ? "tämä maksaa" : "se maksaa");
  if (fi && w.some((x) => /^viežž|^vieččan/.ltx(x)) && w.includes("mánáid")) R(`(?<=${B}hae\\p{L}* )lasten${E}`, "lapset");
  if (en && w.some((x) => /^viežž|^vieččan/.ltx(x)) && w.includes("skuvllas")) R(`${B}(?:in|at) (?:the )?school${E}`, "from school");
  // Don leat vuoigadis = olet oikeassa (käyttäjän hyväksymä muoto)
  if (n <= 3 && w[n - 1] === "vuoigadis" && /^(lean|leat|lea)$/.ltx(w[n - 2])) { if (nb) R("^(jeg|du|han|hun|vi|dere|de) er \\p{L}+", "$1 har rett"); if (en) R(`${B}(am|is|are) \\p{L}+(?=\\s*[.!?]*\\s*$)`, "$1 right"); }
  if (en && w.includes("oaivilis")) R(`^(I|you|he|she|we|they) (am|is|are) (?:one|the same)(?: in)? opinion with (\\p{L}+)`, (m, p, v, o) => `${p} agree${v === "is" ? "s" : ""} with ${o}`);
  if (en && /^(mun |don |son )?(in|it|ii) dieđe maid dadjat$/.ltx(whole)) R("know to say also", "know what to say");
  if (en && w.some((x) => /^suhta\p{L}*$|^suhtt/u.ltx(x))) R(`${B}((?:get|got|gets) angry) to (me|you|him|her|us|them)${E}`, "$1 with $2");
  if (nb && w[0] === "ale" && /^suhta$/.ltx(w[1] || "")) R("^blir? sint ikke", "ikke bli sint");
  if (nb) R(`(?<=${B}flytt\\p{L}* .*)i vinterbeitet${E}`, "til vinterbeitet");
  if (nb) R("[\\uE000\\uE001\\[]*parkeret[\\uE000\\uE001\\]]*", "parkere");
  if (nb && w.some((x) => /^liik/.ltx(x))) R(`(?<=${B}lik(?:er|te|e) (?:ikke )?)(rød|blå|grønn|gul|svart|hvit)(?=\\s*[.!?]*\\s*$)`, (m, x) => ({ "rød": "rødt", "blå": "blått", "grønn": "grønt", gul: "gult", svart: "svart", hvit: "hvitt" })[x.toLowerCase()]);
  if (nb && / dieđe maid dadjat$/.ltx(whole)) R(`^(jeg|du) vet ikke hva å si`, "$1 vet ikke hva $1 skal si");
  if (nb) R(`^(for (?:et par|noen|to|tre|fire|fem|seks|ti|en|ett) (?:dager|dag|uker|uke|måneder|måned|år|timer|time) siden) (jeg|du|han|hun|vi|dere|de) (\\p{L}+)(?= )`, "$1 $3 $2");
  if (en) R(`${B}reindeer calfs${E}`, "reindeer calves");
  // Mii diibmu lea = Paljonko kello on; Leatgo náitalan = Oletko naimisissa; Mo dat daddjo X:ii; Ale bala
  if (/^mii (?:diibmu lea|lea diibmu)$/.ltx(whole)) return (fi ? "Paljonko kello on" : nb ? "Hva er klokka" : "What time is it") + end;
  if (/^leage buorre$/.ltx(whole)) return (fi ? "Ole hyvä" : nb ? "Vær så god" : "You are welcome") + end;
  if (/^(ale|ále) (bala|balla)$/.ltx(whole)) return (fi ? "Älä pelkää" : nb ? "Ikke vær redd" : "Don't be afraid") + end;
  if (w.includes("náitalan") && n <= 4) {
    if (fi) R(`${B}(?:mennyt|menneet) naimisiin${E}`, "naimisissa"); if (nb) R(`${B}gifte? seg${E}`, "gift");
    if (en) { R("^have (you|they|we|I) are married", (m, p) => `${/^I$/.ltx(p) ? "am" : "are"} ${p} married`); R(`${B}(?:has|have) (?:got )?married(?=\\s*[.!?]*\\s*$)`, (m) => (/^has/i.ltx(m) ? "is married" : "are married")); R(`${B}I are married`, "I am married"); }
  }
  { const m = /^mo (?:dat|dát|dan) (?:daddjo|gohčoduvvo) (sáme|suoma|dáro|eŋgelas|ruoŧa|davvisáme|anáraš|nuortalaš)gillii$/.lex(whole), G = m && { "sáme": ["saameksi", "samisk", "Sámi"], suoma: ["suomeksi", "finsk", "Finnish"], "dáro": ["norjaksi", "norsk", "Norwegian"], "eŋgelas": ["englanniksi", "engelsk", "English"], "ruoŧa": ["ruotsiksi", "svensk", "Swedish"], "davvisáme": ["pohjoissaameksi", "nordsamisk", "North Sámi"], "anáraš": ["inarinsaameksi", "enaresamisk", "Inari Sámi"], "nuortalaš": ["koltansaameksi", "skoltesamisk", "Skolt Sámi"] }[m[1]];
    if (G) return (fi ? `Miten se sanotaan ${G[0]}` : nb ? `Hvordan sier man det på ${G[1]}` : `How do you say it in ${G[2]}`) + end; }
  if (en && /^(giitu|giittán|olu giitu)/.ltx(whole) && w.includes("ovddas")) R(`${B}in front of${E}`, "for");
  if (en && w[n - 1] === "ođđasit" && w.some((x) => /^(dadjat|daja|dajat|muitalit|čállit|geahččalit|geahččal|dahkat|álgit)$/.ltx(x))) R(`${B}(say|write|tell|try|do|start)( it)? (?:newer|anew|again)${E}`, (m, v) => `${v}${/^start$/i.ltx(v) ? "" : " it"} again`);
  if (nb && w.some((x) => /^(háliidan|háliidat|háliida|háliidit|háliidehpet|háliidatgo|háliidivččen)$/.ltx(x)) && !w.some((x, k) => /^V\.(Inf|Prf)/.ltx(tg(k)))) R(`^((?:jeg|du|han|hun|vi|dere|de) vil|vil (?:jeg|du|han|hun|vi|dere|de))( ikke)? (?=(?:en |et |ei |litt |mer |noe |den |det )?(?:kaffe|te|vann|mat|melk|brød|fisk|kjøtt|øl|is|sukker|hjelp|penger|smør|ost|suppe|noe|den|det|dette|bok|bil|båt|hund|reinkjøtt)(?:en|et|a)?(?:\\s*[.!?]|\\s*$))`, "$1$2 ha ");
  if (fi && /^(dán|dan)$/.ltx(w[n - 1]) && !w.some((x) => /^(in|it|ii|eat|eai|ehpet|ale|váillahan|ráhkistan|liikon)$/.ltx(x)) && w.some((x) => /^(oast|váld|viežž|vuovdd?|bora|dagan|attan|attá|sádde)/.ltx(x))) R(`${B}(tätä|sitä)(?=\\s*[.!?]*\\s*$)`, (m) => (/^t/i.ltx(m) ? "tämän" : "sen"));
  if (en && w.includes("náitalan")) R(`${B}(I|you|he|she|we|they) (?:haven't|hasn't|have not|has not) married`, (m, p) => `${p} ${/^I$/i.ltx(p) ? "am" : /^(he|she)$/i.ltx(p) ? "is" : "are"} not married`);
  if (/^mannot$/.ltx(whole)) return (fi ? "Mennään" : nb ? "La oss gå" : "Let's go") + end;
  if (w.includes("guollebivdui")) { if (fi) R(`${B}kalastukseen${E}`, "kalaan"); if (nb) R(`${B}(går|gikk|drar|dro|å gå|å dra|gå|dra) (?:til|på) fisket${E}`, "$1 på fisketur"); if (en) R(`${B}(go|goes|went|going|left|leave|leaves) (?:to|for) (?:the )?fishing${E}`, (m, v) => `${/^left$/i.ltx(v) ? "went" : /^leaves?$/i.ltx(v) ? "go" + v.slice(5).lrp(/s/, "es") : v} fishing`); }
  // Eatgo vuolgge = Drar vi ikke / Aren't we leaving: tekijä päätteestä
  if (n === 2 && /^(?:in|it|ii|eat|ehpet|eai)go$/.ltx(w[0])) { const k = NE[w[0].slice(0, -2)], S = ["jeg", "du", "han", "vi", "dere", "de"][k]; if (nb) R("^(\\p{L}+) ikke(?=\\s*\\?)", (m, v) => `${v} ${S} ikke`), R("^\\p{L}+ ikke/\\p{L}+ (\\p{L}+)(?=\\s*\\?)", (m, v) => `${v} ${S} ikke`); if (en && k !== 2) R("^(don't (?:I|you|we|they) \\p{L}+?[^s])s(?=\\s*\\?)", "$1"); if (en) R("^not (\\p{L}+)(?=\\s*\\?)", (m, v) => `${k === 2 ? "Doesn't" : "Don't"} ${["I", "you", "he", "we", "you", "they"][k]} ${v}`); }
  // Bivdit + eläin = pyydystää / jakte på, fiske / hunt, fish for (ei pyytää, be om)
  { const EL = /^(rievssah|rievsak|gumpe|gumpp|ealg|njoammil|njoammel|rievan|riebaniid|riebana|loddi|lott|sáhpán|biep?mol|čeavrá|guovžža|guovžž|bohcco|goddi|gott)/, GU = /^(guoli|guliid|luosa|luosaid|dápmoha|dápmohiid|čuovžža|háhka|háhkiid|vuskon|rávddu|rávdduid|hávgga)/;
    const k = w.findIndex((x, i) => /^bivd/.ltx(x) && !/^bivdu/.ltx(x) && (EL.ltx(w[i + 1] || "") || GU.ltx(w[i + 1] || "")));
    if (k >= 0) { const g = GU.ltx(w[k + 1]);
      if (fi) R(`${B}(?:pyys(in|it|i|imme|itte|ivät)|pyydä(n|t|mme|tte)|pyytä(ä|vät)|(pyytäneet|pyytänyt))${E}`, (m, a1, b1, c1, d1) => a1 !== undefined ? `pyydyst${a1}` : b1 !== undefined ? `pyydystä${b1}` : c1 !== undefined ? `pyydystä${c1}` : d1.lrp(/pyytä/i, "pyydystä"));
      if (nb) R(`${B}(ber|bad|bedt|be)(?: om)? `, (m, v) => `${{ ber: g ? "fisker" : "jakter på", bad: g ? "fisket" : "jaktet på", bedt: g ? "fisket" : "jaktet på", be: g ? "fiske" : "jakte på" }[v.toLowerCase()]} `);
      if (en) R(`${B}(request|ask|beg)(ed|s|ing)?(?: for)? `, (m, v, e) => `${g ? "fish" : "hunt"}${e === "s" && g ? "es" : e || ""}${g ? " for" : ""} `); } }
  // Mii merket misiid geassemánus = merkitsemme vasoja (monikon akkusatiivi, ei genetiivi "vasojen kesäkuussa")
  if (fi) w.forEach((x, k) => { if (k && /(?:iid|id)$/.ltx(x) && /^(?:N|Adv)/.ltx(tg(k + 1) || "") && !/\.Nom|\.Acc/.ltx(tg(k + 1)) && /^(?:merke|viež|vieččan|gávdn|oidn|oain|borr?|oast|osten|čoagg|čogg|bivd|dahk|dagan|ráhkad|fuopm)/.ltx(w[k - 1])) { const g = F(k, "Pl+Gen"), p = F(k, "Pl+Par"); if (g && p && g !== p) R(`${B}${g}(?= \\p{L}+(?:ssa|ssä|sta|stä|lla|llä|lta|ltä|lle|n)?${E})`, p); } });
  if (w.includes("johtán") && fi) R(`(?<=${B}(?:on|ovat|oli|olivat|olen|olemme) )jutaa${E}`, "jutanut");
  if (en) R("^the an? (?!few|little|lot|couple)", "the ");
  if (en) R(`${B}(was|is) reindeer S[aá]mi${E}`, "$1 a reindeer-herding Sámi");
  // gahččat: sanakirjan suomennoksen ensimmäinen muoto on "putoa" (ei pudota), joten taivutus tästä
  if (fi) w.forEach((x, k) => { const f = { __proto__: null, "gahččan": "putoan", "gahččat": "putoat", "gahčču": "putoamme", "gahččabehtet": "putoatte", "gahččet": w[k - 1] === "don" ? "putosit" : "putoavat", "gahččen": "putosin", "gahčaimet": "putosimme", "gahčaidet": "putositte", "gahčče": "putosivat" }[x]; if (f && (w[k - 1] === "don" || !/^V\.Inf/.ltx(tg(k)))) R(`${B}putoa${E}`, f); else if (x === "gahččat") R(`${B}putoa${E}`, "pudota"); });
  if (fi && /^beaiv(?:i|váš) (?:báitá|báittii)/.ltx(whole)) { R(`${B}kiiltää${E}`, "paistaa"); R(`${B}kiilsi${E}`, "paistoi"); }
  if (en) R(`${B}is day around 24 hours`, "it is light around the clock");
  if (en && w.includes("dola") && w.includes("ala")) R(`${B}on fire${E}`, "on the fire");
  // Jorgal olgeš beallai = Käänny oikealle / Ta til høyre / Turn right
  { const m = /^(?:jorgal|jorgalehkket|jorgalahte|jorgit) (olgeš|gurut) ?(?:beallai|beallái|guvlui)$/.lex(whole); if (m) { const o = m[1] === "olgeš", pl = w[0] === "jorgalehkket"; return (fi ? `Käänny${pl ? "kää" : ""} ${o ? "oikealle" : "vasemmalle"}` : nb ? `Ta til ${o ? "høyre" : "venstre"}` : `Turn ${o ? "right" : "left"}`) + end; } }
  if (nb) R("^(jeg|du|vi|dere)( har| hadde)? gått seg vill", (m, p, h) => `${p}${h || " har"} gått ${{ jeg: "meg", du: "deg", vi: "oss", dere: "dere" }[p.toLowerCase()]} vill`);
  if (fi && /^(dat|dát|gávpi|dohko|gilli) (ii leat|lea) guhkkin$/.ltx(whole)) R(`${B}pitkällä${E}`, "kaukana");
  // Girji maid don addet, lei buorre = Boken som du ga, var god / The book that you gave was good
  if (en) R("^(the [^,]+ (?:that|who|which) [^,]+), (?:it|he|she) (was|is|were|are) ", "$1 $2 ");
  if (nb) { const ad = F(n - 1, "Neu"), b = F(n - 1, "Pos"); if (/^A\./.ltx(tg(n - 1)) && ad && b) R(`^([^,]+ som [^,]+), det (var|er) ((?:veldig |svært |så )?)${ad}(?=\\s*[.!?]*\\s*$)`, (m, x, v, z) => `${x}, ${v} ${z}${b}`); }
  if (en && w.some((x, k) => /^ruoktot$/.ltx(x) && /^(báhc|bázi|báziimet|báhcán|báze)/.ltx(w[k - 1] || ""))) R(`${B}(remain|stay|remained|stayed|remains|stays) home${E}`, (m, v) => `${v.lrp(/remain/i, "stay")} at home`);
  if (en) R("^if it is raining,", "if it rains,");
  // duddjot niibbi = valmistaa veitsi (ompelu vain vaatteille)
  if (w.some((x, k) => /^duddj/.ltx(x) && /^(niibbi|niibi|niibbiid|náhpi|gukšši|guvssi|guksi|čiŋa|čiŋaid|giisá|giiá)/.ltx(w[k + 1] || ""))) { if (fi) R(`${B}ompel(en|et|ee|emme|ette|evat|in|it|i)${E}`, (m, e) => ({ en: "valmistan", et: "valmistat", ee: "valmistaa", emme: "valmistamme", ette: "valmistatte", evat: "valmistavat", in: "valmistin", it: "valmistit", i: "valmisti" })[e]); if (en) R(`${B}sew(s|ed)?${E}`, (m, e) => (e === "ed" ? "made" : e ? "makes" : "make")); }
  // Son bivddii mus veahki = pyysi minulta apua / ba meg om hjelp / asked me for help
  if (w.includes("veahki") && w.some((x) => /^bivd/.ltx(x))) {
    const L = { __proto__: null, mus: ["meg", "me"], dus: ["deg", "you"], sus: ["ham", "him"], mis: ["oss", "us"], dis: ["dere", "you"], sis: ["dem", "them"] }[w.find((x) => /^(mus|dus|sus|mis|dis|sis)$/.ltx(x)) || ""];
    if (fi) R(`${B}avun(?=\\s*[.!?]*\\s*$)`, "apua");
    if (nb) R(`${B}(ber|bad|ba|bedt|be)(?: hos (?:meg|deg|ham|oss|dere|dem))? hjelp${E}`, (m, v) => `${v.lrp(/^bad$/i, "ba")}${L ? ` ${L[0]}` : ""} om hjelp`);
    if (en) R(`${B}(request)(ed|s)?(?: (?:me|you|him|us|them|I|he|we|they))? help${E}`, (m, v, e) => `ask${e || ""}${L ? ` ${L[1]}` : ""} for help`);
  }
  if (nb) R(`${B}(fisker|fisket|fiske) fisker${E}`, "$1 fisk");
  if (en) { R(`${B}(fish|fished|fishes|fishing) (?:for )?fish${E}`, "$1"); R(`${B}mooses${E}`, "moose"); }
  { const T = { __proto__: null,
      "somá deaivvadit": ["Hauska tavata", "Hyggelig å møte deg", "Nice to meet you"], "somá oaidnit du": ["Mukava nähdä sinua", "Hyggelig å se deg", "Nice to see you"], "hávski deaivvadit": ["Hauska tavata", "Hyggelig å møte deg", "Nice to meet you"],
      "mo dus manná": ["Miten sinulla menee", "Hvordan går det med deg", "How are you"], "mo bat dus manná": ["Miten sinulla menee", "Hvordan går det med deg", "How are you"], "mo dis manná": ["Miten teillä menee", "Hvordan går det med dere", "How are you"], "mo dat manná": ["Miten menee", "Hvordan går det", "How is it going"],
      "leago duohta": ["Onko se totta", "Er det sant", "Is it true"], "leago dat duohta": ["Onko se totta", "Er det sant", "Is it true"], "gean dát lea": ["Kenen tämä on", "Hvem sin er dette", "Whose is this"], "gean dat lea": ["Kenen se on", "Hvem sin er det", "Whose is that"] }[whole];
    if (T) return T[fi ? 0 : nb ? 1 : 2] + end; }
  if (/^bures manná giitu$/.ltx(whole)) return (fi ? "Hyvin menee, kiitos" : nb ? "Det går bra, takk" : "It is going well, thanks") + end;
  if (/^bures manná$/.ltx(whole)) return (fi ? "Hyvin menee" : nb ? "Det går bra" : "It is going well") + end;
  if (/^in in sáhte$/.ltx(whole)) return (fi ? "Ei, en voi" : nb ? "Nei, jeg kan ikke" : "No, I can't") + end;
  if (en && n <= 3 && /^várra$/.ltx(w[0])) R("^I suppose ", "maybe ");
  if (en && n <= 2 && /!/.ltx(end) && /^A\./.ltx(tg(0) || "")) R("^the (?=good|great|nice|bad|beautiful)", "");
  if (en && /^(lei|lea) hui /.ltx(whole) && n === 3) R("^(was|is) (?=very )", "it $1 ");
  if (en) R("^yes, I come(?=\\s*[.!]*\\s*$)", "yes, I will come");
  if (w[0] === "gula" && pun(0) === ",") { if (nb) R("^hør!?, ", "hør, "); if (en) R("^hear, ", "listen, "); }
  if (w.includes("sturrodat") || w.includes("sturrodaga")) { if (fi) R(`${B}vähemmän suuruutta`, "pienempää kokoa"); if (en) R(`${B}less size`, "a smaller size"); }
  if (en && w.some((x) => /^(bávččagahtten|doddjen|bassen)$/.ltx(x))) R(`(?<=${B}(?:hurt|broke|wash|washed|burned) )(?:his|her|the) (?=foot|leg|hand|arm|finger|knee|back|head)`, "my ");
  if (en && w.some((x) => /^(čielgi|čielggi)$/.ltx(x))) R(`${B}spine${E}`, "back");
  // Vuolgit go? = Lähdemmekö?
  if (fi && w[1] === "go" && /\?/.ltx(end)) R("^(\\p{L}+) kun(?= |\\s*\\?)", (m, v) => v + (/[aou]/i.ltx(v) ? "ko" : "kö"));
  // Arjen lauseita 1.1. (02:50): kysymysten sanajärjestys, liukas tie, hukassa oleva tavara, murtunut käsi, valot, tiskit
  if (/^(mo|gos|goas|manne) (dát|dat) \p{L}+uvvo$/u.ltx(whole)) { if (nb) R(`^(hvordan|hvor|når|hvorfor) (dette|det|den|denne) blir (?=\\p{L})`, "$1 blir $2 "); if (en) R("^(how|where|when|why) (this|it|that) is (?=\\p{L})", "$1 is $2 "); }
  if (nb && /^maid (dát|dat) sátni mearkkaša$/.ltx(whole)) R("^hva (dette|det) ordet betyr", "hva betyr $1 ordet");
  if (w.some((x) => /^(oahpan|oahppá|oahppen|oahpai|oahppat|oahppe)$/.ltx(x)) && w.some((x) => /^(áhkus|ádjás|eatnis|áhčis|ádjáin|vánhemiin)$/.ltx(x))) { if (nb) R(`${B}i (bestemor|bestefar|mor|far)en${E}`, "av $1"); if (en) R(`${B}in (?:the )?(grandmother|grandfather|mother|father|parents)${E}`, "from $1"); }
  if (en && /^(boratgo|boarátgo|borabehtetgo) guoli$/.ltx(whole)) R("eat the fish", "eat fish");
  if (fi && w.includes("gallás") && w.some((x) => /^(lean|leat|lea|leango|leatgo)$/.ltx(x))) R(`${B}kylliksi${E}`, "kylläinen");
  if (w.some((x) => x === "láhppon") && w.some((x) => /^(čoavdda|pássa|telefovdna|ruhtaburssa|girji|niibi|bileahtta|lávka|seahkka|fáhcca|gahpir)$/.ltx(x)) && !w.includes("lean")) { if (fi) R(`${B}on eksynyt${E}`, "on hukassa"); if (nb) R(`${B}har gått seg vill${E}`, "er borte"); if (en) R(`${B}has (?:become|got) lost${E}`, "is lost"); }
  if (whole === "gosa bidjet čoavdagiid") return (fi ? "Mihin laitoit avaimet" : nb ? "Hvor la du nøklene" : "Where did you put the keys") + end;
  if (nb && w.includes("njoazebut")) R("[\\uE000\\uE001\\[]*njoazebut\\]?[\\uE000-\\uE001]*", "saktere");
  if (en && w.includes("njalkkas")) { R(`${B}hiccuping${E}`, "slippery"); if (w.includes("geaidnu")) R(`${B}way${E}`, "road"); }
  if (/^(busse|toga|girdi|son|mun) (lea|lean|lei|ledjen) maŋŋit$/.ltx(whole)) { if (fi) R(`${B}myöhäinen${E}`, "myöhässä"); if (nb) R(`${B}sen${E}`, /^(busse|toga|girdi)/.ltx(whole) ? "forsinket" : "sent ute"); }
  if (/^(leago|lea) (dát|dat) (sadji|báiki) friddja$/.ltx(whole)) { if (fi) R(`${B}vapaana${E}`, "vapaa"); if (nb) { R(`${B}fri${E}`, "ledig"); if (w[2] === "sadji") R(`(dette|det) stedet`, (m, x) => (x === "dette" ? "denne plassen" : "den plassen")); } if (en && w[2] === "sadji") R(`${B}place${E}`, "seat"); }
  { const m = /^(mus|dus|sus) (?:doddjui|lea doddjon) (giehta|juolgi|suorbma)$/.exec(whole);
    if (m) { const k = ["mus", "dus", "sus"].indexOf(m[1]), o = ["giehta", "juolgi", "suorbma"].indexOf(m[2]);
      return (fi ? ["Minulta", "Sinulta", "Häneltä"][k] + " murtui " + ["käsi", "jalka", "sormi"][o] : nb ? ["Jeg", "Du", "Han"][k] + " brakk " + ["armen", "beinet", "fingeren"][o] : ["I broke my", "You broke your", "He broke his"][k] + " " + ["arm", "leg", "finger"][o]) + end; } }
  if (w.some((x) => /^bátnebávč?čas$/.ltx(x))) { if (fi) R(`${B}hammaskipu`, "hammassärky"); if (nb) R(`${B}tannsmerte${E}`, "tannpine"); if (en) { R(`${B}(?:a )?tooth pain${E}`, "a toothache"); } }
  if (w[0] === "lásse" && n <= 3) { if (fi) R("^lukitsee ", "lukitse "); if (nb) { R("^man låser ", "lås "); R(`${B}dør${E}`, "døra"); } if (en) { R("^locks ", "lock "); } }
  if (w[0] === "jáddat" && /^čuov(ggaid|gga)$/.ltx(w[1] || "")) return (fi ? "Sammuta " + (w[1] === "čuovgga" ? "valo" : "valot") : nb ? "Slå av " + (w[1] === "čuovgga" ? "lyset" : "lysene") : "Turn off the " + (w[1] === "čuovgga" ? "light" : "lights")) + end;
  if (/(?:^| )bass\p{L}* lihtiid(?: |$)/u.test(whole)) { if (fi) { R(`${B}pesee astioita`, "tiskaa"); R(`${B}pesen astioita`, "tiskaan"); R(`${B}pestä astioita`, "tiskata"); } if (nb) R(`${B}vasker karer`, "tar oppvasken"); if (en) { R(`${B}washes dishes`, "does the dishes"); R(`${B}wash dishes`, "do the dishes"); } }
  if (fi && w.includes("feber") && w.some((x) => /^(mus|dus|sus|mánás)$/.ltx(x))) R(`${B}on kuume${E}`, "on kuumetta");
  if (en && /^(gáffe|mielki|láibi|borramuš|ruhta) lea nohkan$/.ltx(whole)) R("has come to an end", "is finished");
  if (en && /^vuošša gáfe$/.ltx(whole)) R("^boil ", "make ");
  if (en && w[0] === "váldde" && w[n - 1] === "mielde") R("^take along (.+?)(?=\\s*[.!]*\\s*$)", "take $1 with you");
  if (/^cuoŋu guoddá$/.ltx(whole) && en) return "The snow crust holds" + end;
  // Arjen lauseita 1.1. (03:00): dahkat + esine = lager/makes, merenranta, tutustua, kiitokset
  if (w.some((x) => /^(niibbi|niibbiid|gáhku|gáhkuid|láibbi|biepmu|borramuša|gákti|gávtti|duoji|suohpana|gielaid|gápmagiid)$/.ltx(x)) && w.some((x) => /^(dahká|dagan|dagat|dagai|dahken|dahket|dahkat|dahke|dahkan)$/.ltx(x))) { if (nb) { R(`${B}gjør${E}`, "lager"); R(`${B}gjorde${E}`, "lagde"); R(`${B}gjøre${E}`, "lage"); R(`${B}gjort${E}`, "laget"); } if (en) { R(`${B}does${E}`, "makes"); R(`${B}do${E}(?! not)`, "make"); R(`${B}did${E}(?! not)`, "made"); R(`${B}done${E}`, "made"); } }
  if (w.includes("mearragáttis")) { if (nb) R(`${B}i kysten${E}`, "ved kysten"); if (en) R(`${B}(?:in|on|at) the seashore${E}`, "by the sea"); }
  if (w.some((x) => x === "oahpásmuvvan")) { if (fi) R(`${B}(olen|olet|on|olemme|olette|ovat) tutustuminen${E}`, (m, v) => v + (/^(olemme|olette|ovat)$/.ltx(v) ? " tutustuneet" : " tutustunut")), R(`${B}(minu|sinu|häne|meidä|teidä|heidä)lle${E}`, (m, v) => ({ minu: "minuun", sinu: "sinuun", "häne": "häneen", "meidä": "meihin", "teidä": "teihin", "heidä": "heihin" })[v]); if (nb) R(`${B}blitt kjent til${E}`, "blitt kjent med"); if (en) R(`${B}acquainted with to${E}`, "acquainted with"); }
  if (en) R("^(tomorrow|yesterday|today) it (is|was) (?=(?:mon|tues|wednes|thurs|fri|satur|sun)day\\s*[.!?]*\\s*$)", "$1 $2 ");
  if (/^juo giitu$/.ltx(whole)) return (fi ? "Kyllä kiitos" : nb ? "Ja takk" : "Yes, please") + end;
  if (en && /^(buori|buorre) (idja|ija)$/.ltx(whole)) return "Good night" + end;
  if (/^(somá|hávski|buorre) go bohtet$/.ltx(whole)) return (fi ? "Mukavaa, että tulit" : nb ? "Så hyggelig at du kom" : "Nice that you came") + end;
  if (en && /^lei ?go suohtas$/.ltx(whole)) return "Was it fun" + end;
  if (en && /^in háliit giitu$/.ltx(whole)) return "No, thank you" + end;
  if (en && (w.includes("bohccot") || w.includes("eallu") || w.includes("bohccuid"))) { R(`${B}in the fence${E}`, "in the corral"); if (w.includes("eallu")) R(`${B}the flock${E}`, "the herd"); }
  if (w.includes("galbmasii") && w.some((x) => /^li(iko|ikon|ikot|ikogohten)$/.ltx(x))) { if (nb) R(`${B}kald${E}`, "kulde"); if (en) R(`${B}like cold${E}`, "like the cold"); }
  if (en && /^(mii|sii|mun|son|moai) (leat|lea|lean|letne|leimmet|ledje|lei|ledjen) bivddus$/.ltx(whole)) R(`${B}in hunting and fishing${E}`, "hunting");
  // Arjen lauseita 1.1. (03:10): lohkat ahte = sanoa, leat riekta = olla oikeassa, ranta, täysikuu, naimisissa + aika
  if (w.includes("ahte") && w.some((x) => /^(logai|lohká|logan|lohken|lohket|logahit|lohke|logaimet)$/.ltx(x))) { if (fi) { R(`${B}luki${E}`, "sanoi"); R(`${B}lukee${E}`, "sanoo"); R(`${B}luin${E}`, "sanoin"); R(`${B}lukivat${E}`, "sanoivat"); R(`${B}luen${E}`, "sanon"); } if (en) { R(`${B}reads? to (me|you|him|her|us|them) that${E}`, "told $1 that"); R(`${B}read that${E}`, "said that"); } }
  if (/(?:^| )(lean|leat|lea|lei|ledjet|leango|leatgo|leago) riekta$/.ltx(whole) && w.some((x) => /^(mun|don|son|dus|leatgo|leango)$/.ltx(x))) { if (fi) R(`${B}oikea(?=\\s*[.!?]*\\s*$)`, "oikeassa"); if (nb) { R(`${B}(?:er) riktig(?=\\s*[.!?]*\\s*$)`, "har rett"); R(`${B}(?:var) riktig(?=\\s*[.!?]*\\s*$)`, "hadde rett"); } }
  if (en) R(`${B}(hopes?|hoped) for that${E}`, "$1 that");
  if (w.includes("rastá") && w.includes("joga")) { if (fi) R(`${B}poikki joen${E}`, "joen yli"); if (nb) R(`${B}over elv${E}`, "over elva"); }
  if (w.includes("gáttis")) { if (nb) R(`${B}i stranden${E}`, "ved stranden"); if (en) R(`${B}in the shore${E}`, "on the shore"); }
  if (fi && w[n - 1] === "buolaš") R(`${B}on pakkanen(?=\\s*[.!?]*\\s*$)`, "on pakkasta");
  if (/^mánnu lea ollis$/.ltx(whole)) return (fi ? "Kuu on täysi" : nb ? "Det er fullmåne" : "The moon is full") + end;
  if (fi && w.some((x) => /^násti|^násttit/.ltx(x))) R(`${B}kiilt(ävät|ää)${E}`, (m, x) => (x === "ää" ? "loistaa" : "loistavat"));
  if (nb) R("[\\uE000\\uE001\\[]*studere\\]?[\\uE000-\\uE001]*(?=\\s|[.,!?]|$)", "studerer");
  if (w.includes("náitalan") && w.some((x) => /^(jagi|jagiid|mánu|guhká|guhkes)$/.ltx(x))) { if (fi) R(`${B}(olen|olet|on|olemme|olette|ovat) menn(?:yt|eet) naimisiin${E}`, (m, v) => `${v} oll${/^(olemme|olette|ovat)$/i.test(v) ? "eet" : "ut"} naimisissa`); if (nb) { R(`${B}er gift(?= \\S+ (?:år|måned))`, "har vært gift i"); } if (en) R(`${B}(have|has) (?:got )?married(?= )`, "$1 been married for"); }
  if (en && /^ihttin (arvá|muohttá)$/.ltx(whole)) return "It will " + (w[1] === "arvá" ? "rain" : "snow") + " tomorrow" + end;
  // B170-345 … -348: väärät sanamuodot (relativeses, only's, obtaininged) ja sanakirjan lyhenteet tekstissä
  if (en) {
    const W = { __proto__: null, personses: "people", halfs: "halves", manies: "many", morest: "most", mosts: "most", inventioned: "invented", datas: "data", statisticses: "statistics", stairses: "stairs", friendses: "friends", goodses: "goods", relativeses: "relatives", meetingses: "meetings", countrieses: "countries", barrackses: "barracks", youngs: "young people", growns: "grown-ups", togethers: "together", oftens: "often", smallpoxes: "smallpox", awaked: "awoke", arised: "arose", connecteded: "connected", obtaininged: "obtained", insteads: "instead", swimmings: "swimming", skiings: "skiing", explainings: "explanations", wealths: "riches", difficults: "difficult", burnts: "burnt", underwears: "underwear", plenties: "plenty of", mays: "may", noded: "nodded", fited: "fitted", sth: "something" };
    R(`${B}(only|of|quite|always|either|often|very|too)['’]s${E}`, "$1"); R(`${B}the manies${E}`, "many"); R(`${B}(${Object.keys(W).join("|")})${E}`, (m) => W[m.toLowerCase()]); R(`${B}quite a addicted${E}`, "quite addicted");
    R(`${B}(want|wants|wanted|must|can|could|will|would|should|may|might|need to|have to|has to) (to )?(helped|went|bought|ate|saw|came|took|gave|made)${E}`, (m, a, t, v) => `${a} ${t || ""}${{ helped: "help", went: "go", bought: "buy", ate: "eat", saw: "see", came: "come", took: "take", gave: "give", made: "make" }[v.toLowerCase()]}`);
    R(`${B}abet${E}`, "help"); R("≈ two", "and another person"); R("≈ ", "");
  }
  if (fi) { R(`${B}(?:jnk|jkn|jkta|jkta) `, ""); R(`(nime|miehe|siite|ääne|veljie)nsa${E}`, "$1nsä"); R("joka moniahta vuoden", "joka toinen vuosi"); }
  if (nb) { R(`${B}farmannsnavn${E}`, "av faren min"); R(`${B}mormannsnavn${E}`, "av moren min"); R("av (faren|moren) min fått (\\p{L}+)", "fått $2 av $1 min"); R(`${B}samisks${E}`, "samisk"); R(`${B}julenes${E}`, "julens"); R("≈ ", ""); }
  // B170-342: Leat guokte viesu doppe = There are two houses there
  if (w[0] === "leat" && /^(guokte|golbma|njeallje|vihtta|guhtta|čieža|gávcci|ovcci|logi|ollu|máŋga|eanet|moadde)$/.ltx(w[1] || "") && !/\?/.ltx(end)) { if (en) R("^(?:you|they|we) are ", "there are "); if (nb) R("^(?:du|dere|de|vi) er ", "det er "); if (fi) R("^(?:olet|olemme|olette|ovat) ", "on "); }
  // B170-350: ballat + Com = pelätä, være redd for, be afraid of
  if (K.some((t, k) => lem(k) === "ballat") && w.some((x, k) => /Com/.ltx(tg(k)) || /(iin|uin|ain|ein|iguin)$/.ltx(x))) {
    if (en) { R(`${B}(I|you|we|they) (?:don't|do not) fear with (?:the |an? )?`, "$1 am not afraid of ~"); R(`${B}(he|she|it) (?:doesn't|does not) fear with (?:the |an? )?`, "$1 is not afraid of ~"); R(`${B}(I|you|he|she|it|we|they) fears? with (?:the |an? )?`, (m, p) => `${p} ${/^i$/i.ltx(p) ? "am" : /^(he|she|it)$/i.ltx(p) ? "is" : "are"} afraid of ~`); R(`${B}(I|you|he|she|it|we|they) feared with (?:the |an? )?`, (m, p) => `${p} ${/^(i|he|she|it)$/i.ltx(p) ? "was" : "were"} afraid of ~`);
      text = text.lrp(/(?<!\p{L})(you|we|they) am not afraid/iu, "$1 are not afraid").lrp(/~(\p{L}+)/u, (m, x) => { const k = w.findIndex((y, j) => /Com/.ltx(tg(j)) || /iin$/.ltx(y)); return /^(him|her|me|you|us|them|it|this|that|my|your|his|their|our)$/i.ltx(x) || /^\p{Lu}/u.ltx(x) || /^Pron/.ltx(tg(k)) ? x : /^(darkness|death|water|fire|thunder|snow)$/.ltx(x) ? x : (/s$/.ltx(x) ? x : senPlural(x)); }); }
    if (nb) { R(`${B}frykter( jeg| du| han| vi| dere| de)?( ikke)? med `, "er$1$2 redd for "); R(`${B}fryktet( jeg| du| han| vi| dere| de)?( ikke)? med `, "var$1$2 redd for "); R("redd for (hunden|bjørnen|ulven|edderkoppen|slangen|musa|musen)", (m, x) => "redd for " + { hunden: "hunder", "bjørnen": "bjørner", ulven: "ulver", edderkoppen: "edderkopper", slangen: "slanger", musa: "mus", musen: "mus" }[x]); }
    if (fi) { const k = w.findIndex((y, j) => /Com/.ltx(tg(j)) || /iin$/.ltx(y)), x = k >= 0 ? F(k, "Sg+Par") : "", g = k >= 0 ? F(k, "Sg+Gen") : ""; R(`(?<=(?:pelkää|pelkäsi|pelä)\\p{L}* )(\\p{L}+n) kanssa${E}`, (m, a) => (x && x !== a && /^N\./.ltx(tg(k)) ? F(k, "Pl+Par") || x : ({ minun: "minua", sinun: "sinua", "hänen": "häntä", "meidän": "meitä", "teidän": "teitä", "heidän": "heitä", "sen": "sitä" })[a] || (/n$/.ltx(a) ? (x || a.lrp(/n$/, /[aou]/.ltx(a) ? "a" : "ä")) : a))); }
  }
  // ballat + lokatiivi (sus, guovžžain) samoin
  { const b = K.findIndex((t, k) => lem(k) === "ballat"), q = b >= 0 && b + 1 < n ? w[b + 1] : "", i = ["mus", "dus", "sus", "mis", "dis", "sis"].indexOf(q);
    if (i >= 0) { if (fi) R(`${B}(?:minulla|sinulla|hänellä|meillä|teillä|heillä|minusta|sinusta|hänestä|meistä|teistä|heistä)${E}`, ["minua", "sinua", "häntä", "meitä", "teitä", "heitä"][i]); if (en) R(`${B}(I|you|he|she|it|we|they) (fear|fears|feared) (?:I|you|he|she|we|they|me|him|her|him/her|us|them)${E}`, (m, p, v) => `${p} ${v === "feared" ? (/^(i|he|she|it)$/i.ltx(p) ? "was" : "were") : /^i$/i.ltx(p) ? "am" : /^(he|she|it)$/i.ltx(p) ? "is" : "are"} afraid of ${["me", "you", "him", "us", "you", "them"][i]}`); if (nb) { R("frykter (?=\\p{L}+)", "er redd for "); R("fryktet (?=\\p{L}+)", "var redd for "); } }
    else if (b >= 0 && /(iin|ain|uin)$/.ltx(q) && b + 2 === n) { const x = F(b + 1, "Pl+Par"); if (fi && x) R(`(pelk\\p{L}+|pelkää) \\p{L}+(?=\\s*[.!?]*\\s*$)`, (m, a) => `${a} ${x}`); if (en) R(`${B}(I|you|he|she|it|we|they) (fears?|feared) in (?:the )?(?=\\p{L}+s${E})`, (m, p, v) => `${p} ${v === "feared" ? (/^(i|he|she|it)$/i.ltx(p) ? "was" : "were") : /^i$/i.ltx(p) ? "am" : /^(he|she|it)$/i.ltx(p) ? "is" : "are"} afraid of `); if (nb) { const y = F(b + 1, "Pl+Indef"); R("frykter \\p{L}+(?=\\s*[.!?]*\\s*$)", (m) => (y ? `er redd for ${y}` : m)); } } }
  // ahte: ei pilkkua norjassa eikä englannissa
  if (w.includes("ahte")) { if (nb) R(", at (?=\\p{L})", " at "); if (en) R(", that (?=\\p{L})", " that "); }
  // Gean biila lea dát? = Whose car is this?; Gii duot olmmái lea? = Hvem er den mannen?; Giige ii boahtán = Nobody came
  if (w[0] === "gean") { if (nb) R("^hvem (?!sin|sitt|sine|som|er)(\\p{L}+) er", "hvem sin $1 er"); if (en) R("^who is (\\p{L}+) (this|that)", "whose $1 is $2"); }
  if (nb && w[0] === "gii" && /^(duot|dat|dát|dot)$/.ltx(w[1] || "") && /^(lea|lei)$/.ltx(w[3] || "") && n === 4) { const d = F(2, "Sg+Def"); if (d) return `Hvem ${w[3] === "lei" ? "var" : "er"} ${/et$/.ltx(d) ? (w[1] === "dát" ? "dette" : "det") : w[1] === "dát" ? "denne" : "den"} ${d}${end}`; }
  if (/^(giige|gii ge|oktage|ii oktage|ii giige)$/.ltx(w[0]) || w[0] === "giige") { if (nb) R("^ingen (\\p{L}+) (?:han/hun|han)", "ingen $1"); if (en) { R("^(?:none|no one|nobody) didn't come", "nobody came"); R("^(?:none|no one|nobody) doesn't come", "nobody comes"); R("^none (?=\\p{L}+(?:ed|s) )", "nobody "); } }
  // Girji maid mun osten lea buorre = Kirja, jonka minä ostin, on hyvä
  if (/^N\.(Sg|Pl)\.Nom/.ltx(tg(0)) && /^(maid|man|gii|mii|geat|mat|gean|geaid)$/.ltx(w[1] || "")) {
    if (en) { R("^(the \\p{L}+), (?:which|that|who), ?", "$1, which "); R("^(the \\p{L}+ (?:that|who|which) (?:[^,.?!]{2,60})), (?:it |he |they )?(?=(?:is|was|are|were) )", "$1 ");
      const p = { __proto__: null, 1: "I", 2: "you", 3: "he" }, f = K.findIndex((t, k) => k > 1 && /^V\.(?:Ind\.)?(Prt|Prs)\.Sg[12]/.ltx(tg(k))); if (f === 2 && /^(maid|man)$/.ltx(w[1])) R("^(the \\p{L}+), which (?=\\p{L}+)([^,]+), ", (m, a, b) => `${a} that ${/Sg1/.ltx(tg(2)) ? "I" : "you"} ${b} `); }
    if (nb) R("^(\\p{L}+), som ", "$1 som ");
    if (fi) R("^(\\p{L}+, (?:jonka|joka|jotka|jotka|jota) (?:[^,.?!]{2,60}?)) (?=(?:on|oli|ovat|olivat) (?:\\p{L}+)[.!]?\\s*$)", (m, a) => (/ (?:on|oli|ovat|olivat)$/.ltx(a) ? m : a + ", "));
    if (fi && w[0] === "olmmái") R("^ystävä, joka", "mies, joka");
  }
  // orrut + aika tai boaittobealde = asua, bo, live
  if (K.some((t, k) => lem(k) === "orrut") && w.some((x) => /^(jagi|jagiid|mánu|vahku|boaittobealde|gávpogis|gilis|dáppe|doppe)$/.ltx(x)) && !w.includes("leamen")) {
    if (fi) { R(`${B}(ole(?:n|t|mme|tte)|on|ovat|olin|olit|oli|olimme|olitte|olivat) ollut${E}`, "$1 asunut"); R(`${B}olleet${E}`, "asuneet"); if (!w.some((x) => /^(lean|leat|lea|lei|ledjen|ledje)$/.ltx(x))) R(`${B}ol(in|it|i|imme|itte|ivat)${E}`, "asu$1"); R(", ollut ", ", asuin "); R(", (minä )?olin (minä )?(?=maalla|syrjäseudulla)", ", $1asuin $2"); R("syrjäseudulla", "maalla"); }
    if (fi && /\bGo\b|^go$/i.ltx(w[0]) && w.includes("ledjen")) R("^kun (minä )?asuin lapsi", "kun $1olin lapsi");
    if (nb) { R(`${B}(har|hadde) vært (?=her |der |\\[|i )`, "$1 bodd "); R(`, var (jeg|du|han|vi|dere|de) `, ", bodde $1 "); R(", har (?:bodd|vært) ", ", bodde jeg "); }
    if (en) R(", lived (?:I )?", ", I lived ");
  }
  if (w.includes("boaittobealde")) { if (nb) R("[\\uE000-\\uE002\\[]*boaittobealde\\]?[\\uE000-\\uE002]*", "på landet"); if (en) R("[\\uE000-\\uE002\\[]*boaittobealde\\]?[\\uE000-\\uE002]*", "in the countryside"); }
  if (nb && w[0] === "go") R("^da var (jeg|du|han|vi|dere|de) ", "da $1 var ");
  if (nb && /^gos( don)? boađát$/.ltx(whole)) return "Hvor kommer du fra" + end;
  if (nb && /^(in|it|ii|eat|eai)$/.ltx(w[0]) && /^(goassege|goassige)$/.ltx(w[1] || "")) R("^(\\p{L}+r|\\p{L}+te|\\p{L}+) aldri ", (m, v) => (/^(jeg|du|han|vi|de)$/i.ltx(v) ? m : `${{ in: "jeg", it: "du", ii: "han", eat: "vi", eai: "de" }[w[0]]} ${v} aldri `));
  // liikot: nb og en uten til/bestemt form
  if (nb && K.some((t, k) => lem(k) === "liikot")) { R(`${B}(liker|likte)( ikke)? til `, "$1$2 "); R(`(?<=${B}(?:liker|likte)(?: ikke)? )(kaffen|teen|fisken|melken|ølet|snøen|musikken|maten|kjøttet)(?=\\s*(?:[.,!?]|$))`, (m) => ({ kaffen: "kaffe", teen: "te", fisken: "fisk", melken: "melk", "ølet": "øl", "snøen": "snø", musikken: "musikk", maten: "mat", "kjøttet": "kjøtt" })[m.toLowerCase()]); }
  if (/^ovttage$/.ltx(w[w.length - 1]) && /^(in|it|ii|eat|ehpet|eai)$/.ltx(w.find((x) => /^(in|it|ii|eat|ehpet|eai)$/.ltx(x)) || "")) { if (fi) R(`${B}yhtäkään(?=\\s*[.!]*\\s*$)`, "ketään"); if (nb) R("ikke en eneste(?=\\s*[.!]*\\s*$)", "ingen"); }
  // Jođán Helssegii = Matkustan Helsinkiin
  if (/^jođán$/.ltx(w[0]) && n === 2 && /^\p{Lu}/u.ltx(String(K[1]?.clean || "")) && /ii$/.ltx(w[1])) { if (fi) R("^nopea\\p{L}* ", "matkustan "); if (nb) R("^(?:rask|hurtig) til ", "jeg reiser til "); if (en) R("^(?:the )?(?:quick|fast) to ", "I travel to "); }
  if (/^juohke diehtá( dan)?$/.ltx(whole)) return (fi ? "Jokainen tietää" + (n > 2 ? " sen" : "") : nb ? "Alle vet det" : "Everybody knows" + (n > 2 ? " it" : "")) + end;
  if (en) R(`${B}every ?one (know|want|need|like|see|go|come|eat|think|say)${E}`, (m, v) => `everyone ${v}${/^go$/i.ltx(v) ? "es" : "s"}`);
  if (fi && w.includes("dan") && K.some((t, k) => lem(k) === "diehtit") && !/^(in|it|ii|eat|ehpet|eai)$/.ltx(w.find((x) => /^(in|it|ii|eat|ehpet|eai)$/.ltx(x)) || "")) R("(?<=tie\\p{L}+ )sitä(?=\\s*[.!?]*\\s*$)", "sen");
  if (en && w.includes("olggos")) R(`${B}(leave|leaves) out${E}`, (m, v) => (/s$/.ltx(v) ? "goes out" : "go out"));
  // Lean du boarráseabbo = Olen sinua vanhempi = I am older than you
  { const k = w.findIndex((x, j) => j > 0 && /^(boarráseabbo|boarrásit|guhkit|alit|stuorát|nuorat|nuorabu|gievrrat|buoret|unnit|čeahpit|jođánit|ráfálaččat|ráfálaš)$/.ltx(x) && /^(mu|du|su|min|din|sin)$/.ltx(w[j - 1]) && j === n - 1 && K.slice(0, j).some((t, q) => /^(lean|leat|lea|lei|ledjen|ledjet|ledje)$/.ltx(w[q])));
    if (k > 0) { const i = P3[w[k - 1]], c = w[k];
      if (fi) R(`${B}(minun|sinun|hänen|meidän|teidän|heidän) (?=\\p{L}+(?:mpi|mpia|mmät)\\s*[.!?]*\\s*$)`, () => ["minua", "sinua", "häntä", "meitä", "teitä", "heitä"][i] + " ");
      const A = { __proto__: null, "boarráseabbo": ["eldre", "older"], "boarrásit": ["eldre", "older"], guhkit: ["høyere", "taller"], "stuorát": ["større", "bigger"], nuorat: ["yngre", "younger"], nuorabu: ["yngre", "younger"], gievrrat: ["sterkere", "stronger"], buoret: ["bedre", "better"], unnit: ["mindre", "smaller"], "čeahpit": ["flinkere", "more skilful"], "jođánit": ["raskere", "faster"] }[c];
      if (A && nb) R(`(${B}(?:er|var)) .*$`, (m, v) => `${v} ${A[0]} enn ${["meg", "deg", "ham/henne", "oss", "dere", "dem"][i]}${end}`); if (A && en) R(`(${B}(?:am|is|are|was|were)) .*$`, (m, v) => `${v} ${A[1]} than ${["me", "you", "him/her", "us", "you", "them"][i]}${end}`); } }
  if (nb && w.includes("biekkus")) R("[\\uE000-\\uE002\\[]*biekkus\\]?[\\uE000-\\uE002]*", "vindfullt");
  // Leat go nelgon / váiban?
  if (/^leat ?go (don )?(nelgon|váiban)$/.ltx(whole) || /^leatgo (don )?(nelgon|váiban)$/.ltx(whole)) { const a = /nelgon$/.ltx(whole); if (fi && a) return "Onko sinulla nälkä" + end; if (nb) return (a ? "Er du sulten" : "Er du trøtt") + end; }
  if (nb) { R("i gårdsplassen", "på gårdsplassen"); R("i (legen|tannlegen)", "hos $1"); R(`${B}tok en tur( \\p{L}+)? hos (legen|tannlegen)`, "var$1 hos $2"); R(`${B}tar en tur( ofte| alltid| noen ganger| sjelden)? (?=i |hos |på )`, "går$1 "); R(`${B}går( ofte| alltid| noen ganger| sjelden)? i (?=(?!kirke)(?:\\p{Lu}\\p{Ll}+)\\s*[.!?])`, (m, a) => (w.some((x, k) => lem(k) === "fitnat") ? `er${a || ""} i ` : m)); }
  // bivdit jogas = kalastaa joessa
  if (/^(jogas|jávrris|mearas|čázis|deanus|ábis)$/.ltx(w[n - 1]) && w.some((x) => /^bivd/.ltx(x))) { if (fi) { R(`${B}pyy(dän|dät|tää|dämme|dätte|tävät)${E}`, (m, x) => ({ "dän": "kalastan", "dät": "kalastat", "tää": "kalastaa", "dämme": "kalastamme", "dätte": "kalastatte", "tävät": "kalastavat" })[x.toLowerCase()]); R("joesta", "joessa"); R("järvestä", "järvessä"); R("merestä", "meressä"); } if (nb) { R(`${B}ber( jeg| du| han| vi| dere| de)?( ikke)? fra `, "fisker$1$2 i "); R(`${B}ba( jeg| du| han| vi| dere| de)?( ikke)? fra `, "fisket$1$2 i "); } if (en) R(`${B}(?:request|ask for|catch|hunt)(s|ed)?${E}`, (m, x) => `fish${x ? (x === "s" ? "es" : "ed") : ""}`); }
  if (/^(muhtun|okta|giinu) lea uvssas$/.ltx(whole)) { if (fi) R("ovessa", "ovella"); if (nb) R("i døren", "ved døren"); }
  if (en) { R(`${B}(behind|under|next to|in front of|near|beside) an? (?=(?:house|table|door|church|school|car|tree|bed|window|shop|river|lake|boat|building|hotel|hospital)${E})`, "$1 the "); R(`${B}don't drink ever `, "never drink "); R(`${B}(I|you|we|they) don't (\\p{L}+) ever `, "$1 never $2 "); R(`${B}visit(s|ed)? often in `, (m, e) => `${e ? "was" : "am"} often in `); text = text.lrp(/(?<!\p{L})(we|you|they) am often in/iu, "$1 are often in").lrp(/(?<!\p{L})(he|she) am often in/iu, "$1 is often in"); text = text.lrp(/childrenren/gu, "children"); R("in the doctor(?! that| who)(?= |[.!?]|$)", "at the doctor's"); R("(?:with|at|next to) a doctor(?= |[.!?]|$)", "at the doctor's"); R(`${B}(go|goes|went) (often|always|never|sometimes) to `, "$2 $1 to "); R(`${B}visit(s?) often (the )?church`, (m, x) => `often go${x ? "es" : ""} to church`); R("(?<=\\p{L} )Outside", "outside"); R(`${B}at this time of(?= )`, "at this time"); R("stripped the bark off on two opposite sides of a log in order that the wood may dry", "got"); R("^today there is (?=(?:mon|tues|wednes|thurs|fri|satur|sun)day)", "today is "); text = text.lrp(/(?<=\p{Ll} )Outside(?!\p{L})/u, "outside"); R("^the (winter|summer|spring|autumn) (is|was) (\\p{L}+) than", "$1 $2 $3 than"); R(`${B}eat(s?) the (breakfast|lunch|dinner)`, "eat$1 $2"); R(`${B}ate the (breakfast|lunch|dinner)`, "ate $1"); }
  if (nb) { R("^(vinteren|sommeren|våren|høsten) er (\\p{L}+) enn (vinter|sommer|vår|høst)(?=\\s*[.!]*\\s*$)", (m, a, b, c) => `${a} er ${b} enn ${{ vinter: "vinteren", sommer: "sommeren", "vår": "våren", "høst": "høsten" }[c.toLowerCase()]}`); R(`${B}(gå|går|gikk|gått)( jeg| du| han| vi| dere| de)?( ikke)? til (?=(?:Helsingfors|Oslo|Stockholm|Tromsø|Norge|Sverige|Finland|Russland|Kautokeino|Karasjok|Alta|Rovaniemi|København|Tana|Enare|Utsjoki)${E})`, (m, v, p, k) => `${{ "gå": "dra", "går": "drar", gikk: "dro", "gått": "dratt" }[v.toLowerCase()]}${p || ""}${k || ""} til `); }
  // Dát lea boarráseamos girku = Dette er den eldste kirken
  if (nb) { const k = w.findIndex((x, j) => /(eamos|amos|mus)$/.ltx(x) && /^A/.ltx(tg(j)) && /^N\.Sg\.Nom/.ltx(tg(j + 1))); if (k > 0) { const d = F(k + 1, "Sg+Def"); if (d) R(`(?<=${B}(?:er|var) )(?:en|et|ei) (\\p{L}+ste) \\p{L}+`, (m, a) => `${/et$/.ltx(d) ? "det" : "den"} ${a} ${d}`); } }
  if (fi) R("on kylmästi kun ", "on kylmempi kuin ");
  // iežan eamidii = vaimolleni, my wife
  if (/^(iežan|iežat|iežas|iežamet|iežaset)$/.ltx(w.find((x) => /^iež/.ltx(x)) || "")) { if (en) { R(`${B}(my|your|his|her|our|their|his/her) own (wife|husband|mother|father|sister|brother|son|daughter|friend|child|children|parents)${E}`, "$1 $2"); R(`${B}(?:me|you|him|her|us|them) (my|your|his|her|our|their) own${E}`, "$1 own"); R(`(bought \\p{L}+) to (?=(?:my|your|his|her|our|their) )`, "$1 for "); } if (fi) { R(`${B}(minua|sinua|häntä|meitä|teitä|heitä) (?=oma)`, (m, p) => ({ minua: "minun", sinua: "sinun", "häntä": "hänen", "meitä": "meidän", "teitä": "teidän", "heitä": "heidän" })[p.toLowerCase()] + " "); if (!/ (mu|du|su|min|din|sin) iež/.ltx(" " + whole)) R(`${B}oma(?:n|a|lle|lta|ssa|sta|an|t|ksi)? (?=(?:vaimo|miehe|äiti|äidi|isä|sisare|sisko|velje|lapse|laps|lasten|ystäv|tyttäre|poja|poika|vanhem)\\p{L}*(?:ni|si|nsa|nsä|mme|nne)${E})`, ""); } }
  // veadjit bures = voida hyvin
  if (w.includes("bures") && K.some((t, k) => lem(k) === "veadjit")) { if (fi) R(`${B}jaks(an|at|aa|amme|atte|avat) hyvin`, (m, x) => ({ an: "voin", at: "voit", aa: "voi", amme: "voimme", atte: "voitte", avat: "voivat" })[x.toLowerCase()] + " hyvin"); if (nb) R("orker godt", "har det bra"); if (en) R(`${B}(I|you|he|she|we|they) things? well`, (m, p) => `${p} ${/^i$/i.ltx(p) ? "am" : /^(he|she)$/i.ltx(p) ? "is" : "are"} well`); }
  if (w.includes("ahte") && K.some((t, k) => lem(k) === "sávvat")) { if (nb) R(`${B}ønsker at`, "håper at"); if (en) R(`${B}(wish|wishes|wished) that`, (m, v) => ({ wish: "hope", wishes: "hopes", wished: "hoped" })[v.toLowerCase()] + " that"); }
  if (/^šaddá (galmmas|liekkas|čáppa dálki|buolaš|bieggá)( ihttin| odne)?$/.ltx(whole) && /^šaddá (galmmas|liekkas)/.ltx(whole)) { const c = w[1] === "galmmas", h = w[2]; return (fi ? `${h ? (h === "ihttin" ? "Huomenna tulee " : "Tänään tulee ") : "Tulee "}${c ? "kylmä" : "lämmin"}` : nb ? `Det blir ${c ? "kaldt" : "varmt"}${h ? (h === "ihttin" ? " i morgen" : " i dag") : ""}` : `It will be ${c ? "cold" : "warm"}${h ? (h === "ihttin" ? " tomorrow" : " today") : ""}`) + end; }
  // Nuola (iežat) fráhka = Riisu takki(si)
  if (w[0] === "nuola" && /^(jáhka|fráhka|gávtti|jáhkka)$/.ltx(w[n - 1]) && n <= 3) { const o = n === 3; return (w[n - 1] === "gávtti" ? (fi ? "Riisu saamenpuku" : nb ? "Ta av kofta" : "Take off the gákti") : fi ? (o ? "Riisu takkisi" : "Riisu takki") : nb ? `Ta av ${/^f/.ltx(w[n - 1]) ? "frakken" : "jakken"}${o ? " din" : ""}` : `Take off ${o ? "your" : "the"} ${/^f/.ltx(w[n - 1]) ? "coat" : "jacket"}`) + end; }
  // menddo ollu, liiggi, maŋŋidis, vahkku dassái
  if (en) { R("(speaks?|talks?) always (?:too a lot|surfeit)", "always $1 too much"); R("too a lot", "too much"); } if (w[w.length - 1] === "liiggi") { if (fi) R("liian(?=\\s*[.!]*\\s*$)", "liikaa"); if (nb) R("noe ekstra(?=\\s*[.!]*\\s*$)", "for mye"); }
  if (w.includes("maŋŋidis")) { if (fi) R("myöhäinen", "myöhässä"); if (nb) R(`${B}sen(?=\\s*[.!]*\\s*$)`, "for sent"); }
  if (/ (vahkku|jahki|mánnu|guokte vahku|guokte jagi|golbma jagi|diibmu) dassái$/.ltx(whole)) { const X = { __proto__: null, vahkku: ["viikko", "en uke", "a week"], jahki: ["vuosi", "et år", "a year"], "mánnu": ["kuukausi", "en måned", "a month"], "guokte vahku": ["kaksi viikkoa", "to uker", "two weeks"], "guokte jagi": ["kaksi vuotta", "to år", "two years"], "golbma jagi": ["kolme vuotta", "tre år", "three years"], diibmu: ["tunti", "en time", "an hour"] }[/ (vahkku|jahki|mánnu|guokte vahku|guokte jagi|golbma jagi|diibmu) dassái$/.lex(whole)[1]];
    if (fi) R("(?:viikon|vuoden|kuukauden|tunnin|kahden viikon|kahden vuoden|kolmen vuoden|kaksi viikkoa|kaksi vuotta|kolme vuotta) siihen(?=\\s*[.!]*\\s*$)", X[0] + " sitten"); if (nb) R("(?:(?:en|et|to|tre) )?(?:uke|år|måned|time|uker) til(?=\\s*[.!]*\\s*$)", `for ${X[1]} siden`); if (en) R("(?:(?:a|an|two|three|the) )?(?:weeks?|years?|months?|hours?) up to(?=\\s*[.!]*\\s*$)", X[2] + " ago"); }
  // gáhttu + oađđit, borrat … = katt (ei katto)
  if (nb && w.includes("gáhttu") && K.some((t, k) => /^(oađđit|borrat|juhkat|viehkat|bivdit|njágadit|stoahkat|vázzit|boahtit)$/.ltx(lem(k)))) R(`${B}(?:hus)?taket${E}`, "katten");
  // Čájet gova, Adden girjji, bálkesta spáppa: norjassa määräinen muoto
  if (nb) { const l = w.findIndex((x, k) => /^N\.Sg\.(Acc|Gen)/.ltx(tg(k)) && /^(girjji|gova|spáppa|reivve|čoavdaga|biilla|niibbi|uvssa|láse)$/.ltx(x) && !/^(mu|du|su|min|din|sin|dan|dán|duon|ovtta|okta|iežan|iežat|iežas)$/.ltx(w[k - 1] || "") && !/^A/.ltx(tg(k - 1))); if (l > 0 && K.some((t, k) => /^(addit|čájehit|bálkestit|njeaidit)$/.ltx(lem(k)))) { const d = F(l, "Sg+Def"), i = F(l, "Sg+Indef"); if (d && i && d !== i) R(`(?<!(?:en|et|ei) )${B}${i}(?= til |\\s*[.,!?]|\\s*$)`, d); } }
  R("(?<=\\p{L})!(?=\\.)", "");
  // Arkilauseita saamesta (1.1.)
  { const P = { __proto__: null,
    "buresboahtin ruoktot": ["Tervetuloa kotiin", "Velkommen hjem", "Welcome home"], "lihkku mátkái": ["Onnea matkaan", "Lykke til på turen", "Good luck on your trip"], "buorre lihkku du mátkkis": ["Onnea matkaan", "Lykke til på turen", "Good luck on your trip"],
    "ale fuola": ["Älä huoli", "Ikke bry deg om det", "Don't worry"], "ale fuolastuva": ["Älä huolestu", "Ikke bekymre deg", "Don't worry"], "áimmahuša iežat": ["Pidä huolta itsestäsi", "Ta vare på deg selv", "Take care of yourself"], "ii dat daga maidege": ["Ei se haittaa", "Det gjør ikke noe", "It doesn't matter"], "dat ii daga maidege": ["Ei se haittaa", "Det gjør ikke noe", "It doesn't matter"], "dat ii hehtte": ["Se ei haittaa", "Det gjør ikke noe", "It doesn't matter"],
    "lean eará oaivilis": ["Olen eri mieltä", "Jeg er uenig", "I disagree"], "mun lean eará oaivilis": ["Minä olen eri mieltä", "Jeg er uenig", "I disagree"], "leat vuoigadis": ["Olet oikeassa", "Du har rett", "You are right"], "rehket, giitu": ["Lasku, kiitos", "Regningen, takk", "The bill, please"], "rehket giitu": ["Lasku, kiitos", "Regningen, takk", "The bill, please"],
    "riŋge ambulánsii": ["Soita ambulanssi", "Ring etter ambulanse", "Call an ambulance"], "bázátgo idjii": ["Jäätkö yöksi", "Blir du over natten", "Will you stay the night"], "bázátgo don idjii": ["Jäätkö sinä yöksi", "Blir du over natten", "Will you stay the night"], "mannot olggos stoahkat": ["Mennään ulos leikkimään", "La oss gå ut og leke", "Let's go out to play"], "oaidnalit boahtte vahku": ["Nähdään ensi viikolla", "Vi ses neste uke", "See you next week"], "mii oaidnalit boahtte vahku": ["Me näemme ensi viikolla", "Vi ses neste uke", "We will see each other next week"] }[whole];
    if (P) return (fi ? P[0] : nb ? P[1] : P[2]) + end; }
  // 1.6.6:sta huonontuneet (B170-384): manin, man + adjektiivi, jikŋon, njuolgga, leage, dasa, birra, gávtti, iežas speadjalis
  { const has = (x) => w.includes(x), at = (x) => w.indexOf(x);
    if (has("manin") && at("manin") > 0) { const k = at("manin"), ess = /^(lea|leat|lei|ledje|šaddat|šattai|bargat|bargá|doaibmá)$/.ltx(w[k + 1] || "") && k + 2 >= n; if (!ess && !/(?<!\p{L})(?:miksi|hvorfor|why)(?!\p{L})/iu.test(text)) { if (fi) R("(?<=^|[ ,])mikä(?= |[.,?]|$)", "miksi"); if (nb) R("(?<=^|[ ,])hva(?= |[.,?]|$)", "hvorfor"); if (en) R("(?<=^|[ ,])(?:the )?what(?= |[.,?]|$)", "why"); } }
    { const k = w.findIndex((x, i) => x === "man" && /^A\b/.ltx(tg(i + 1)) && !/^N\./.ltx(tg(i + 1)) && !/^(stuora|boares|buori|boahtte)$/.ltx(w[i + 1])); if (k >= 0) { if (fi) R(`${B}(?:minkä|mikä)(?= \\p{L}+)`, "kuinka"); if (nb) R(`${B}hva(?= \\p{L}+)`, "hvor"); if (en) R(`${B}what(?= \\p{L}+)`, "how"); if (w[k + 1] === "buorit" && /^dat leat$/.ltx(w.slice(k + 2).join(" "))) { if (fi) R("kuinka hyvät ne ovat", "kuinka hyviä ne ovat"); if (nb) R("gode det er", "gode de er"); if (en) R("good it are", "good they are"); } } }
    { const o = w[0] === "mun" ? 0 : w[0] === "don" ? 1 : w[0] === "son" ? 2 : -1, t = /^(mun|don|son) dat (lean|leat|lea|ledjen|ledjet|lei)$/.lex(whole); if (t) { const pr = /^(ledjen|ledjet|lei)$/.ltx(t[2]); return (fi ? (pr ? ["Minä se olin", "Sinä se olit", "Hän se oli"] : ["Minä se olen", "Sinä se olet", "Hän se on"])[o] : nb ? `Det ${pr ? "var" : "er"} ${["meg", "deg", "ham"][o]}` : `It ${pr ? "was" : "is"} ${["me", "you", "him"][o]}`) + end; } }
    if (nb) R(`${B}for framheving (?=er|var|har|hadde)`, "");
    if (fi && w[0] === "nuorran") R("^nuoreksi", "nuorena");
    const kielt = w.some((x) => /^(ale|allet|alli|alde|allos|allot|allon|in|it|ii|eat|ehpet|eai|ean|eahppi|eaba)(go|ge|gis|nai|son|han|ba)?$/.ltx(x));
    if (has("leage") && !kielt && !w.includes("don") && !w.includes("dii") && at("leage") > 0 && !/[,;:.!?]/.test(K[at("leage") - 1].punct || "") && !/^(ja|de|dál|muhto)$/.ltx(w[at("leage") - 1])) {
      const mon = /^N.*Pl/.ltx(tg(at("leage") - 1)) || /(?:eamit|ut|at)$/.ltx(w[at("leage") - 1]) && /^N/.ltx(tg(at("leage") - 1));
      if (fi) R(`${B}(?:\\(älä\\) )?ole${E}`, mon ? "ovat" : "on"); if (nb) R(`${B}(?:ikke )?vær${E}`, "er"); if (en) { R("^that, please", "That is good"); R(`${B}(?:don't )?be${E}`, mon ? "are" : "is"); }
    }
    // Bures! Mo dus manná? = Hei! Hvordan går det med deg? / Hi! How are you?
    if (w[0] === "bures" && (/[!]/.test(K[0].punct || "") || /^(mo|movt|mot|got|goit|mun|mu|mii|moai)$/.ltx(w[1] || ""))) { if (fi) R("^hyvin(?=[!,.])", "hei"); if (nb) R("^godt(?=[!,.])", "hei"); if (en) R("^(?:in bure|well|hello)(?=[!,.])", "hi"); }
    { const t = /(?:^| )(?:mo|movt|mot|got|goit) (dus|dis|dudnos|sus|sis) (?:bat |dál |odne )?(manná|mannet|manai)( barggus| skuvllas)?$/.lex(whole);
      const H = { mus: ["meg", "I"], mis: ["oss", "we"], dus: ["deg", "you"], dis: ["dere", "you"], dudnos: ["dere", "you"], sus: ["ham/henne", "he/she"], sis: ["dem", "they"] };
      if (t) { const pr = t[2] !== "manná", o = H[t[1]], jl = (t[3] || "").trim(), nn = /(^| )dál /.test(whole) ? " nå" : "";
        if (nb && /hvordan hos /i.test(text)) R("hvordan hos [^?.!]*", `hvordan ${pr ? "gikk" : "går"} det${nn} med ${o[0]}${jl === "barggus" ? " på jobben" : jl ? " på skolen" : ""}`);
        if (en && /^(dus|dis|dudnos)$/.ltx(t[1])) R("how (?:do|does|is|are|did|you) [^?.!]*", pr ? `how did it go for you${jl === "barggus" ? " at work" : jl ? " at school" : ""}` : jl ? `how is it going at ${jl === "barggus" ? "work" : "school"}` : "how are you"); }
      const m = /^(mus|mis|dus|dis|sus|sis) manná (bures|hui bures|heajut)$/.lex(whole);  // Mus manná bures = Det går bra med meg
      if (m) { const o = H[m[1]], hj = m[2] === "heajut", hb = m[2] === "hui bures";
        if (nb) R("^[^?.!]*", `Det går ${hj ? "dårlig" : hb ? "veldig bra" : "bra"} med ${o[0]}`);
        if (en && m[1] !== "sus") R("^[^?.!]*", `${o[1][0].toUpperCase() + o[1].slice(1)} ${o[1] === "I" ? "am" : "are"} doing ${hj ? "badly" : hb ? "very well" : "well"}`); }
      if (/(?:^| )(mo|movt) (manná|manai)$/.ltx(whole)) { if (nb) { R("hvordan går (?:man|han/hun)(?=\\s*[?.!])", "hvordan går det"); R("hvordan gikk (?:man|han/hun)(?=\\s*[?.!])", "hvordan gikk det"); } if (en) R("how did go", "how did it go"); } }
    if (nb && has("uhccán")) R(`${B}reduseres${E}`, "lite");
    // náitalan … nissonolbmuin = naimisissa … naisen kanssa (komitatiivi, ei monikon lokatiivi)
    if (w.some((x) => /^náital(an|ii|in|it|edje|a|ehpet)$/.ltx(x)) && w.some((x) => /^(nissonolbmuin|almmáiolbmuin)$/.ltx(x))) {
      const f = has("nissonolbmuin");
      if (fi) R(f ? "naisissa(?!\\p{L})" : "(?:miehissä|miehillä)(?!\\p{L})", f ? "naisen kanssa" : "miehen kanssa");
      const o = f ? "kvinne" : "mann", eo = f ? "woman" : "man";
      if (nb) { R(`gift nordmann i (?:kvinnene|mennene)`, `gift med en norsk ${o}`); R(`gift i (?:kvinnene|mennene)`, `gift med en ${o}`); text = text.replace(/gift (\p{Lu}\p{L}+) i (?:kvinnene|mennene)/u, `gift med en ${o} fra $1`); }
      if (en) { R("have married (?=.*in (?:the )?(?:women|men)(?!\\p{L}))", "am married to a "); R("has married (?=.*in (?:the )?(?:women|men)(?!\\p{L}))", "is married to a "); if (w.some((x) => /^(don|mii|dii|sii|moai|doai|soai)$/.ltx(x))) R("am married", "are married"); R("got married in (?:the )?(?:women|men)(?!\\p{L})", `got married to a ${eo}`); R("in (?:the )?(?:women|men)(?!\\p{L})", eo); }
    }
    // náitalan Máreha = naimisissa Máretin kanssa
    { const k = at("náitalan") + 1, K1 = k && K[k] ? K[k].clean : ""; if (k && k === n - 1 && /^\p{Lu}\p{L}+a$/u.test(K1)) { if (fi) R("(naimisissa \\p{L}+n)(?=\\s*[.!?]*$)", "$1 kanssa"); if (nb) R("gift (?!med )(?=\\p{L}+\\s*[.!?]*$)", "gift med "); if (en) { R("have married (?=\\p{L}+\\s*[.!?]*$)", w[0] === "mun" ? "am married to " : "are married to "); R("has married (?=\\p{L}+\\s*[.!?]*$)", "is married to "); } } }
    if (en && has("vuosttaš")) R("(after|before) a first", "$1 the first");
    // Lauseessa ei ole kieltosanaa: kieltomuodon lukutapa on väärä
    if (fi && !kielt && /\((?:ei|älä)\)/.test(text)) {
      if (has("uhccán")) R("\\(ei\\) vähenny", "vähän");
      if (has("lean")) R("\\(ei\\) ollut", "olen");
      if (w.some((x) => /^livč/.ltx(x))) R("\\(ei\\) olisi", "olisi");
    }
    if (en) { R(`${B}I are${E}`, "I am"); R("(have|has|had|haven't|hasn't) well slept", "$1 slept well"); R("I am worse slept", "I have slept worse"); R("^(?:what|how) are long you", "how tall are you"); }
    if (nb) R("(har|hadde) godt sovet", "$1 sovet godt");
    if (fi && has("heittohit") && has("oađđán")) R("heikompi nukkunut", "nukkunut huonommin"); if (fi && has("bures") && has("oađđán")) R("hyvin nukkunut", "nukkunut hyvin");
    if (has("boađus") && /^(lei|lea)$/.ltx(w[at("boađus") - 1] || "")) { if (fi) R("tulossa", "tulos"); if (nb) R("(?:det )?i inntekten", "resultatet"); if (en) R("in the income", "the result"); }
    if (has("njuolgga")) { if (fi) R(`${B}(?:oikene|suora)${E}`, "suoraan"); if (nb) { R(`${B}blir bein (\\p{L}+) ikke`, "$1 ikke direkte"); R(`${B}bli bein${E}`, "direkte"); } if (en) { R("straight find", "find straight away"); } }
    if (has("jikŋon")) { const k = at("jikŋon"), name = /^(ii|ll|iii)(-filbma|-filmma)?$/.ltx(w[k + 1] || ""), attr = !name && w[k - 1] !== "čáhci" && /^N\./.ltx(tg(k + 1)) && !/^(lea|leat|lei|ledje|lean)$/.ltx(w[k - 1] || "");
      if (name) { if (fi) R("jäätynyt (?=II|ll)", "Jikŋon "); if (nb) R("(?:la meg fryse til is|har frosset til|jeg fryste til) (?=II|ll)", "Jikŋon "); if (en) R("(?:I frozen|get covered with ice|frozen|I froze) (?=II|ll)", "Jikŋon "); if (k === 0 && w[2] === "lea") { if (nb) R("II er det (god|ny|fin) film", "II er en $1 film"); if (nb) R("II er det ", "II er "); if (en) R("II there is ", "II is "); } }
      else if (attr) { if (nb) R("(?:har frosset til|frosset til|jeg fryste til|la meg fryse til is)", "frosset"); if (en) { R("(?:get covered with ice|I frozen) the", "the frozen"); R("(?:get covered with ice|I frozen)", "frozen"); } } else if (en) R("(?:get covered with ice)", "frozen"); }
    if (fi) R(`${B}(en|et|ei|emme|ette|eivät|eikä|enkä)((?: [^,.;!?()]+)?) \\(ei\\) `, "$1$2 ");
    // muitala Javo, lohká Somby: nimi, ei verbi; lohká = sanoo
    if (n > 2 && /^(muitala|lohká|dadjá|čilge)$/.ltx(w[n - 2]) && /,/.ltx(pun(n - 3) || String(K[n - 3]?.text || "")) && /^\p{Lu}/u.ltx(K[n - 1]?.clean || "")) { const nm = K[n - 1].clean; if (fi) { R(", lukee (?=\\p{L}+\\s*[.!]*\\s*$)", ", sanoo "); R("(?<=, (?:kertoo|sanoo|selittää) )\\p{L}+(?=\\s*[.!]*\\s*$)", () => nm); } if (en) R(", reads (?=\\p{L}+\\s*[.!]*\\s*$)", ", says "); }
    if (/^(de )?ohcot$/.ltx(w.slice(0, w[0] === "de" ? 2 : 1).join(" "))) { const de = w[0] === "de"; if (fi) { R("^kyllä ", "no niin, "); R("(?:rauhoitutaan|rauhoittukaamme|rauhoittukaa|rauhoitumme)", "etsitään"); } if (nb) { R("^så (?=beroliges|la oss)", "så "); R("beroliges", "la oss lete etter"); } if (en) R("^then to seek", "then let's look for"); if (en) R("^let's seek", "let's look for"); if (en) R("^to seek", "let's look for"); }
    if (w[0] === "oastu") { if (fi) { R("^ostos", "ostetaan"); R("(leivän|ruoan|maidon|lihan|kalan)", (m, a) => ({ "leivän": "leipää", ruoan: "ruokaa", maidon: "maitoa", lihan: "lihaa", kalan: "kalaa" })[a]); } if (en) R("^buy", "let's buy"); }
    if (has("birra")) { if (en) { text = text.replace(/(\p{Lu}\p{L}+)'s about the/u, "about $1's"); R("(his|her|my|your|their|our) own about the", "about $1 own"); R("about about", "about"); R("(?:the )?(book|story|article) (?=young people|the young|old people)", "a $1 about "); } if (nb) { text = text.replace(/(?<= )(\p{Lu}\p{L}+s) om (?=\p{L})/u, "om $1 "); R("sin egen om bestemoren", "om sin egen bestemor"); R("sin egen om (moren|faren|broren|søsteren|sønnen|datteren)", (m, a) => `om sin egen ${{ moren: "mor", faren: "far", broren: "bror", "søsteren": "søster", "sønnen": "sønn", datteren: "datter" }[a]}`); if (/^maid (don |dii )?jurddaš/.ltx(whole)) R("^hva tenker (du|dere) på", "hva synes $1 om"); } }
    if (has("speadjalis") && /^(iežan|iežat|iežas)$/.ltx(w[at("speadjalis") - 1]) && w.some((x) => /^geahč/.ltx(x))) { if (fi) R("omassa peilissä(ni|si|än)", (m, a) => ({ ni: "itseäni", si: "itseäsi", "än": "itseään" })[a] + " peilistä"); if (nb) R("i (?:mitt|ditt|sitt) eget speil", `på ${{ n: "meg", t: "deg", s: "seg" }[w[at("speadjalis") - 1].slice(-1)]} selv i speilet`); if (en) { const f = w.some((x) => /^(áhkku|eadni|oabbá|nieida|máret|biret|sunná|nisu)$/.ltx(x)); R("in (my|your|his|her) own mirror", (m, a) => `at ${a === "my" ? "myself" : a === "your" ? "yourself" : f || a === "her" ? "herself" : "himself"} in the mirror`); } }
    { const P = { __proto__: null, beljiin: ["korvissa", "ørene", "ears"], "čalmmiin": ["silmissä", "øynene", "eyes"], "váimmuin": ["sydämissä", "hjertene", "hearts"], julggiin: ["jaloissa", "beina", "legs"], "gieđain": ["käsissä", "hendene", "hands"] }, k = w.findIndex((x) => x in P), q = k > 0 && P[w[k]];
      if (q && (w.slice(0, k).some((x) => /^(bávččas|bákčasat|bávččagat)$/.ltx(x)) || /^(mis|dis|sis|mus|dus|sus)$/.ltx(w[0]) || w.some((x) => /^(mis|dis|sis)$/.ltx(x)))) { if (fi) R("(?:korvan|silmän|sydämen|jalan|käden|sydämesi|sydämenne) kanssa", q[0]); if (nb) R("med (?:øret|øren|øyet|hjertet|beinet|benet|foten|hånden|hånda)", "i " + q[1]); if (en) R("with (?:the |(your|my|his|her|our|their) )?(?:ear|eye|heart|leg|hand|foot)" + E, (m, a) => `in ${a || "the"} ${q[2]}`); } }
    if (nb) { R("^hvor (\\p{L}+ (?:din|min|hans)) er(?: han/hun)?(?=\\s*\\?)", "hvor er $1"); if (/^manne ii leat \S+ \S+$/u.ltx(whole)) { R("^hvorfor ikke (?:det )?(\\p{L}+) har (\\p{L}+)", "hvorfor har ikke $1 $2"); R("^hvorfor ikke (\\p{Ll}+) (\\p{L}+)", "hvorfor har ikke $2 $1"); } }
    if (en && /^manne ii leat \S+ \S+$/u.ltx(whole) && /^\p{Lu}/u.ltx(K[3]?.clean || "")) R(`^why hasn't (\\p{L}+) ${K[3].clean}`, `why hasn't ${K[3].clean} $1`);
    if (nb && has("dasa")) { R("^((?:en |den )?(?:grunn|årsak))(?:en)? det er", "$1 til det er"); R("^hva er det som (grunn|årsak)", "hva er $1en til det"); R("^hva til det er som (grunn|årsak)", "hva er $1en til det"); }
    if (en && has("dasa") && has("sivva")) { R("^(?:the )?cause (?:push )?is that", "the reason is that"); R("^one (?:cause|reason) (?:push )?(?:it )?is it that", "one reason is that"); R("^(?:the )?reason it is that", "the reason is that"); } if (en && has("dasa") && has("sivvan")) R("^what is (?:push|it) as (?:cause|reason)", "what is the reason for that");
  }
  // Dáinna don berret vuodjit = You should drive this (B170-371)
  if (en) text = text.replace(/^(this|that|it) (?:your|you) (should|must|can|have to|will) (\p{L}+)(?=[.,!]|$)/iu, (m, a, v, x) => `You ${v} ${x} ${a.toLowerCase()}`);
  // B170-353, -354 ja muita: dassái; veajátgo bures; pois jäänyt subjekti; sää
  { const P = { __proto__: null,
    "veajátgo bures": ["Voitko hyvin", "Har du det bra", "Are you well"], "veajátgo don bures": ["Voitko sinä hyvin", "Har du det bra", "Are you well"], "mun veajan bures": ["Minä voin hyvin", "Jeg har det bra", "I am well"], "veajan bures": ["Voin hyvin", "Jeg har det bra", "I am well"],
    "šattai seavdnjat": ["Tuli pimeä", "Det ble mørkt", "It got dark"], "šaddá seavdnjat": ["Tulee pimeä", "Det blir mørkt", "It is getting dark"], "šattai galmmas": ["Tuli kylmä", "Det ble kaldt", "It got cold"], "šaddá galmmas": ["Tulee kylmä", "Det blir kaldt", "It is getting cold"], "ihttin šaddá buolaš": ["Huomenna tulee pakkanen", "I morgen blir det kaldt", "Tomorrow it will be freezing"], "dat lea buolaš": ["On pakkasta", "Det er kaldt", "It is freezing"], "lea buolaš": ["On pakkasta", "Det er kaldt", "It is freezing"], "lea buolaš olgun": ["Ulkona on pakkasta", "Det er kaldt ute", "It is freezing outside"], "olgun lea buolaš": ["Ulkona on pakkasta", "Det er kaldt ute", "It is freezing outside"],
    "eaba boađe": ["He eivät tule", "De kommer ikke", "They don't come"], "eai boađe": ["He eivät tule", "De kommer ikke", "They don't come"], "ehpet go boađe": ["Ettekö tule", "Kommer dere ikke", "Aren't you coming"], "ehpetgo boađe": ["Ettekö tule", "Kommer dere ikke", "Aren't you coming"], "ean mana": ["Emme mene", "Vi går ikke", "We don't go"] }[whole];
    if (P) return (fi ? P[0] : nb ? P[1] : P[2]) + end; }
  { const m = /^(mun lean|don leat|son lea) (áhčis|eatnis) (guhkit|stuorit|unnit|boarráseabbo|boarrásit|nuorat)$/.lex(whole); if (m) { const o = m[1][0] === "m" ? 0 : m[1][0] === "d" ? 1 : 2, f = m[2] === "áhčis", a = { guhkit: ["pidempi", "høyere", "taller"], stuorit: ["isompi", "større", "bigger"], unnit: ["pienempi", "mindre", "smaller"], "boarráseabbo": ["vanhempi", "eldre", "older"], "boarrásit": ["vanhempi", "eldre", "older"], nuorat: ["nuorempi", "yngre", "younger"] }[m[3]];
    return (fi ? `${["Minä olen", "Sinä olet", "Hän on"][o]} ${a[0]} kuin ${f ? "isä" : "äiti"}` : nb ? `${["Jeg er", "Du er", "Han er"][o]} ${a[1]} enn ${f ? "faren" : "moren"}` : `${["I am", "You are", "He is"][o]} ${a[2]} than ${["my", "your", "his"][o]} ${f ? "father" : "mother"}`) + end; } }
  if (fi) R(`${B}(kahden|kolmen|neljän|viiden|kuuden|seitsemän|kahdeksan|yhdeksän|kymmenen) (päivää|viikkoa|kuukautta|vuotta|tuntia|minuuttia) sitten${E}`, (m, a, b) => `${{ kahden: "kaksi", kolmen: "kolme", "neljän": "neljä", viiden: "viisi", kuuden: "kuusi" }[a.toLowerCase()] || a} ${b} sitten`);
  if (/^gean lea dát \p{L}+$/u.ltx(whole)) { if (nb) R("^hvem er denne", "hvem sin er denne"); if (en) R("^who is this", "whose is this"); }
  if (en) { R("(two|three|four|five|six|seven|eight|nine|ten)'s (days|weeks|months|years) ago", "$1 $2 ago"); R("^who are (children|parents)", "whose $1 are"); R("can't helped the", "can't help the"); R("^who you are(?=\\s*\\?)", "who are you"); if (/^oidnojit ?go /.ltx(whole)) R("^did you appear (\\p{L}+)", "are the $1 visible"); R("^(two|three|four|five|six|seven|eight|nine|ten) (days|weeks|months|years) ago (lived|came|went|left|was|bought|saw|worked)(?= |\\s*[.!])", "$1 $2 ago I $3"); if (!w.includes("mun") && /n$/.ltx(w[w.length - 1]) && /^go .*, /.ltx(whole)) R(", (left|came|went|lived|worked|bought|saw)(?= |\\s*[.!])", ", I $1"); if (/, (arvvii|muohttii|arvá|muohttá)$/.ltx(whole)) R(", (rained|snowed|rains|snows|is raining|is snowing)(?=\\s*[.!])", ", it $1"); R("^in this house are ((?:\\p{L}+) rooms)", "there are $1 in this house"); if (/got saturated/.ltx(text)) text = text.replace(/(?<!\p{L})I have got saturated/u, "I am fed up").replace(/(?<!\p{L})(has|have) got saturated/u, (m, a) => (a === "has" ? "is fed up" : "are fed up")); }
  if (nb) { if (/^oidnojit ?go /.ltx(whole)) R("^synes de (\\p{L}+)", "synes $1"); R("gjør han/hun vondt", "gjør vondt"); R("^i dette huset er (\\p{L}+ rom)", "i dette huset er det $1"); R("^for (\\p{L}+) (dager|uker|måneder|år) siden jeg (\\p{L}+)", "for $1 $2 siden $3 jeg"); if (!/siden \p{L}+ jeg/iu.ltx(text)) R("^for (\\p{L}+) (dager|uker|måneder|år) siden (bodde|kom|dro|gikk|var|kjøpte|så)(?= )", "for $1 $2 siden $3 jeg"); }
  // Arkilauseita, seitsemäs erä (1.1.)
  { const P = { __proto__: null,
    "man ollu diibmu lea": ["Paljonko kello on", "Hva er klokka", "What time is it"], "okta bileahtta, giitu": ["Yksi lippu, kiitos", "En billett, takk", "One ticket, please"], "bileahtta, giitu": ["Lippu, kiitos", "En billett, takk", "A ticket, please"], "vuoi váivi": ["Voi ikävä", "Så leit", "How sad"], "šállošan dan": ["Olen pahoillani", "Jeg beklager", "I am sorry"], "mun šállošan dan": ["Olen pahoillani", "Jeg beklager", "I am sorry"], "ándagassii": ["Anteeksi", "Unnskyld", "Sorry"],
    "goas leat friddja": ["Milloin olet vapaa", "Når har du fri", "When are you free"], "goas don leat friddja": ["Milloin sinä olet vapaa", "Når har du fri", "When are you free"], "goas dus lea friddjabeaivi": ["Milloin sinulla on vapaapäivä", "Når har du fri", "When do you have a day off"], "luohtán dutnje": ["Luotan sinuun", "Jeg stoler på deg", "I trust you"], "mun luohtán dutnje": ["Minä luotan sinuun", "Jeg stoler på deg", "I trust you"],
    "son gielistii": ["Hän valehteli", "Han løy", "He lied"], "lea duohta": ["Se on totta", "Det er sant", "It is true"], "vástit gažaldahkii": ["Vastaa kysymykseen", "Svar på spørsmålet", "Answer the question"], "gahččen jieŋa alde": ["Kaaduin jäällä", "Jeg falt på isen", "I fell on the ice"], "mun gahččen jieŋa alde": ["Minä kaaduin jäällä", "Jeg falt på isen", "I fell on the ice"], "poasta boahtá iđđes": ["Posti tulee aamulla", "Posten kommer om morgenen", "The mail comes in the morning"], "poasta boahtá iđitbeaivvis": ["Posti tulee aamupäivällä", "Posten kommer om formiddagen", "The mail comes in the morning"], "rátkin álgá iđđes": ["Erotus alkaa aamulla", "Skillingen begynner om morgenen", "The separation starts in the morning"] }[whole];
    if (P) return (fi ? P[0] : nb ? P[1] : P[2]) + end; }
  if (/^ale (leage )?(morrašis|surgat|váivi)$/.ltx(whole)) return (fi ? "Älä ole surullinen" : nb ? "Ikke vær trist" : "Don't be sad") + end;
  { const m = /^(mii|makkár) beaivi (?:lea ihttin|ihttin lea)$/.lex(whole); if (m) return (fi ? "Mikä päivä huomenna on" : nb ? "Hvilken dag er det i morgen" : "What day is it tomorrow") + end; }
  { const m = /^(mun )?(háliidivččen|háliidan)( áinnas)? (?:ovtta )?gohpu (gáfe|deaja)$/.lex(whole); if (m) { const c = m[2] === "háliidivččen" || m[3], k = m[4] === "gáfe"; return (fi ? (m[1] ? "Minä halua" : "Halua") + (c ? "isin" : "n") + " kupin " + (k ? "kahvia" : "teetä") : nb ? `Jeg vil ${c ? "gjerne " : ""}ha en kopp ${k ? "kaffe" : "te"}` : `I ${c ? "would like" : "want"} a cup of ${k ? "coffee" : "tea"}`) + end; } }
  if (w.some((x) => /^njiedja|^njieja/.ltx(x))) { if (fi) R("laskeudu rinnettä tms\\.?\\.?(?: päivä)?", "laske"); if (fi) R("kesällä päivä ei laske|kesällä ei laske", "kesällä aurinko ei laske"); if (/^(geasset|geassit|geassái) (beaivi|beaivváš) ii njieja$|^(geasset|geassit) ii njieja (beaivi|beaivváš)$/.ltx(whole)) return (fi ? "Kesällä aurinko ei laske" : nb ? "Om sommeren går ikke solen ned" : "In summer the sun does not set") + end.replace(/^\.\./, "."); }
  if (fi) { R("älä \\(älä\\) ole", "älä ole"); R("täytyykö sinun sinä", "täytyykö sinun"); R("iloinen, kun tulevat", "iloinen, että tulit"); R("kiiltä(ä|vät) taivaassa", (m, e) => (e === "ä" ? "loistaa taivaalla" : "loistavat taivaalla")); R("revontuli loistaa", "revontulet loistavat"); R("äitinsä (perässä|jälkeen)", /^(miessi|vuoskkusmiessi|čearpmat)/.ltx(w[0]) ? "emänsä $1" : "äitinsä $1"); R("teen käsitöiden", "teen käsitöitä"); R("teen käsityön (illalla|iltaisin)", "teen käsitöitä $1"); R("^kotiin on pikkuista|kotini on vähän", "kotini on pieni"); R("ompelin uusia nutukkaita", "ompelin uudet nutukkaat"); }
  if (nb) { R("går ned ikke", "går ikke ned"); R("på på", "på"); R("jeg er glad, når de kommer", "jeg er glad for at du kom"); R("i himmelen", /^guovssah/.ltx(w[0]) ? "på himmelen" : "i himmelen"); R("(reinkalven|kalven) løper sin egen etter moren", "$1 løper etter moren sin"); R("vet du svar(?=\\s*\\?)", "vet du svaret"); R("i utmarken er det mange trær", "det er mange trær i skogen"); R("ha(?:r)? ikke \\[oarbinaččat\\]", "har ikke søsken"); R("(lager|gjør) håndverk om", "lager håndarbeid om"); R("renner til havet", "renner ut i havet"); R("fødselsdagen min", "bursdagen min"); R("svarer? spørsmålet", "svar på spørsmålet"); R("^min hjem er det lite", "hjemmet mitt er lite"); if (/^mu ránnjá lea (hávski|somá)$/.ltx(whole)) R("morsom", "hyggelig"); }
  if (en) { R("as one who separates his reindeer from someone else's herd", "the separation"); R("the northern lights shines", "the northern lights shine"); R("run his own after the mother", "runs after its mother"); R("I am happy, when they come", "I am glad that you came"); R("handicraft in the evening|duodjis in the evenings", "handicrafts in the evenings"); R("flows to the sea", "flows into the sea"); R("got the letter(?=\\s*[.!])", "got a letter"); R("have tooth pain", "have a toothache"); R("a long hair of the head", "long hair"); R("^I freeze(?=\\s*[.!])", "I am cold"); R("can I get (water|a little water|some water)", (m, x) => `can I have ${x === "water" ? "some water" : x}`); R("^the forest has (a lot of|many) trees", "there are $1 trees in the forest"); R("finger bleeds", "finger is bleeding"); R("the village has (?:a|one) (?:store|shop)", w.includes("okta") ? "there is one shop in the village" : "there is a shop in the village"); R("^me is it home small", "my home is small"); R("home is (?:a )?little", "home is small"); R("moccasins", "reindeer-fur shoes"); if (/^mu ránnjá lea (hávski|somá)$/.ltx(whole)) R("fun(?:ny)?(?=\\s*[.!])", "nice"); R("answers? to the question", "answer the question"); R("^he answer the", "answer the"); }
  // Arkilauseita, kuudes erä (1.1.)
  { const P = { __proto__: null,
    "buot ordnašuvvá": ["Kaikki järjestyy", "Det ordner seg", "Everything will be all right"], "visot lea ortnegis": ["Kaikki on kunnossa", "Alt er i orden", "Everything is all right"], "buot lea ortnegis": ["Kaikki on kunnossa", "Alt er i orden", "Everything is all right"], "hui buorre": ["Erittäin hyvä", "Veldig bra", "Very good"], "válddán oasi morrašii": ["Otan osaa", "Jeg kondolerer", "My condolences"],
    "dat ii leat mu sivva": ["Se ei ole minun vikani", "Det er ikke min feil", "It is not my fault"], "ii leat mu sivva": ["Ei ole minun vikani", "Det er ikke min feil", "It is not my fault"], "lokte gieđa": ["Nosta käsi ylös", "Rekk opp hånden", "Raise your hand"], "lokte du gieđa": ["Nosta kätesi", "Rekk opp hånden", "Raise your hand"], "lokte du gieđa bajás": ["Nosta kätesi ylös", "Rekk opp hånden", "Raise your hand"], "raba du girjjiid": ["Avaa kirjasi", "Åpne bøkene dine", "Open your books"], "raba du girjji": ["Avaa kirjasi", "Åpne boken din", "Open your book"], "rahpet din girjjiid": ["Avatkaa kirjanne", "Åpne bøkene deres", "Open your books"], "lokte iežat gieđa": ["Nosta kätesi", "Rekk opp hånden", "Raise your hand"], "lokte iežat gieđa bajás": ["Nosta kätesi ylös", "Rekk opp hånden", "Raise your hand"],
    "raba iežat girjjiid": ["Avaa kirjasi", "Åpne bøkene dine", "Open your books"], "raba iežat girjji": ["Avaa kirjasi", "Åpne boken din", "Open your book"], "rahpet iežadet girjjiid": ["Avatkaa kirjanne", "Åpne bøkene deres", "Open your books"], "gearddut mu maŋŋá": ["Toista minun jälkeeni", "Gjenta etter meg", "Repeat after me"], "geardduhehket mu maŋŋá": ["Toistakaa minun jälkeeni", "Gjenta etter meg", "Repeat after me"],
    "váldde arvesuoji mielde": ["Ota sateenvarjo mukaan", "Ta med paraply", "Take an umbrella with you"], "váldde mielde arvesuoji": ["Ota sateenvarjo mukaan", "Ta med paraply", "Take an umbrella with you"], "ale vajálduhte čoavdagiid": ["Älä unohda avaimia", "Ikke glem nøklene", "Don't forget the keys"],
    "maid dahket ikte eahkes": ["Mitä teit eilen illalla", "Hva gjorde du i går kveld", "What did you do last night"], "maid don dahket ikte eahkes": ["Mitä sinä teit eilen illalla", "Hva gjorde du i går kveld", "What did you do last night"], "oaččungo čohkkát dása": ["Saanko istua tähän", "Kan jeg sitte her", "May I sit here"], "oaččungo mun čohkkát dása": ["Saanko minä istua tähän", "Kan jeg sitte her", "May I sit here"], "sáhtángo mun čohkkát dáppe": ["Voinko minä istua täällä", "Kan jeg sitte her", "Can I sit here"],
    "bija sáltti mállásii": ["Laita suolaa keittoon", "Ha salt i suppen", "Put salt in the soup"], "lasit sáltti mállásii": ["Lisää suolaa keittoon", "Ha mer salt i suppen", "Add salt to the soup"], "suohpan lea reagas": ["Suopunki on reessä", "Lassoen er i sleden", "The lasso is in the sledge"], "jiekŋa ii guotte vel": ["Jää ei kanna vielä", "Isen bærer ikke ennå", "The ice doesn't hold yet"], "jiekŋa ii doala vel": ["Jää ei kestä vielä", "Isen holder ikke ennå", "The ice doesn't hold yet"], "jiekŋa ii doala vuos": ["Jää ei kestä vielä", "Isen holder ikke ennå", "The ice doesn't hold yet"] }[whole];
    if (P) return (fi ? P[0] : nb ? P[1] : P[2]) + end; }
  { const m = /^man guhká (?:don (bázát|orut|leat) dáppe|(bázát|orut|leat) (don )?dáppe)$/.lex(whole); if (m) { const d = m[3] || / don /.ltx(whole) ? " sinä" : ""; return (fi ? ((m[1] || m[2]) === "leat" ? `Kuinka kauan${d} olet täällä` : `Kuinka kauan${d} viivyt täällä`) : nb ? "Hvor lenge blir du her" : "How long are you staying here") + end; } }
  { const m = /^(mun )?(bázán|ádjánan|orun) (?:dáppe )?(vahku|beaivvi|mánu)$/.lex(whole); if (m) { const k = { vahku: 0, beaivvi: 1, "mánu": 2 }[m[3]]; return (fi ? (m[1] ? "Minä viivyn " : "Viivyn ") + ["viikon", "päivän", "kuukauden"][k] : nb ? "Jeg blir " + ["en uke", "en dag", "en måned"][k] : "I am staying for " + ["a week", "a day", "a month"][k]) + end; } }
  { const m = /^(lei|leat) (?:hui )?(?:somá|hávski) deaivvadit( du| duinna| dinguin)?$/.lex(whole); if (m && m[1] === "lei") return (fi ? "Oli mukava tavata" + (m[2] ? (/dingu/.ltx(m[2]) ? " teidät" : " sinut") : "") : nb ? "Det var hyggelig å møte " + (/dingu/.ltx(m[2] || "") ? "dere" : "deg") : "It was nice to meet you") + end; }
  if (w.includes("cevzen") || w.includes("cevzzii") || w.includes("ceavzán") || w.includes("čađahin")) { if (/ (geahččaleami|iskosa|eksámena)$/.ltx(whole)) { const s1 = /cevzen|čađahin/.ltx(whole); if (/^(mun )?(cevzen|čađahin) (geahččaleami|iskosa|eksámena)$/.ltx(whole)) return (fi ? (w[0] === "mun" ? "Minä läpäisin " : "Läpäisin ") + (/eksám/.ltx(whole) ? "tentin" : "kokeen") : nb ? "Jeg besto " + (/eksám/.ltx(whole) ? "eksamen" : "prøven") : "I passed the " + (/eksám/.ltx(whole) ? "exam" : "test")) + end; if (!s1 && /^son cevzzii (geahččaleami|iskosa|eksámena)$/.ltx(whole)) return (fi ? "Hän läpäisi " + (/eksám/.ltx(whole) ? "tentin" : "kokeen") : nb ? "Han besto " + (/eksám/.ltx(whole) ? "eksamen" : "prøven") : "He passed the " + (/eksám/.ltx(whole) ? "exam" : "test")) + end; } }
  if (fi) { R("(\\p{L}+) minuuttia kuluttua", (m, a) => `${a} minuutin kuluttua`); R("ei pidä kiinni vielä", "ei kestä vielä"); R("kauan aikaan", "pitkään aikaan"); if (/ guhkes áigái$/.ltx(whole)) R("hänen pitkään aikaansa", "häntä pitkään aikaan"); R("leikkaa leipä(?=\\s*[.!])", "leikkaa leipää"); if (/bánnos$/.ltx(whole)) R("kala (?:pesee|paistaa|paistuu) pannussa", "kala paistuu pannulla"); R("kasvissyöjä ruoka(?=\\s*\\?)", "kasvisruokaa"); R("onko (teillä|sinulla) kasvisruoka(?=\\s*\\?)", "onko $1 kasvisruokaa"); R("\\[vegetárabiebmu\\]", "kasvisruokaa"); R("leikkasimme puiden|hakkasimme puuta", "hakkasimme puita"); R("kaasimme puiden", "kaadoimme puita"); R("koko päivää(?=\\s*[.!])", "koko päivän"); R("kirjastossa on auki", "kirjasto on auki"); R("moottorikelkkametsätie|lumikelkka jälki|moottorikelkkajälki", "moottorikelkkareitti"); R("opettaa matematiikan", "opettaa matematiikkaa"); if (/^(mun )?máhcahin girjjiid$/.ltx(whole)) R("kirjoja", "kirjat"); R("poro karkasi aidaksen", "poro karkasi aidasta"); R("selvisin kokeilun", "läpäisin kokeen"); }
  if (nb) { R("(\\p{L}+) minutter om(?=\\s*[.!])", "$1 minutter"); R("kommer (fem|to|tre|ti) minutter(?=\\s*[.!])", "kommer om $1 minutter"); R("sett ham/henne lenge(?: i løpet av)?|sett hans/hennes lange", "sett ham/henne på lenge"); R("vinter i fjor", "i fjor vinter"); R("sommer i fjor", "i fjor sommer"); R("naturligvis du kan", "naturligvis kan du"); R("i biblioteket er det åpen", "biblioteket er åpent"); R("biblioteket er åpen(?= )", "biblioteket er åpent"); if (/matematihk/.ltx(whole)) R("lærer matematikk", "underviser i matematikk"); R("\\[(?:bassoda|steike)\\]", "steker"); R("^fisk steker", "fisken steker"); R("dere vekst mat", "dere vegetarmat"); R("planteeter mat", "vegetarmat"); R("tilbakeførte bøker", "leverte tilbake bøkene"); R("klaret forsøk", "besto prøven"); R("skar trærnes|hogde tre(?= hele)", "hogde ved"); R("veltet trærnes", "felte trær"); R("fikk spedbarn", "fikk en baby"); R("hadde spedbarn", "hadde en baby"); R("snøskuter spor er", "skuterløypen er"); R("henter barn fra skolen", "henter barna på skolen"); }
  if (en) { R("come (\\p{L}+)'s minutes in|come in (\\p{L}+)'s minutes", (m, a, b) => `come in ${a || b} minutes`); R("the winter last year", "last winter"); R("the summer last year", "last summer"); R("one in opinion", "in agreement"); R("I am in agreement", "I agree"); R("the whole week(?=\\s*[.!])", "all week"); R("the whole day(?=\\s*[.!])", "all day"); R("escaped in the fence|ran away \\[áidása\\]", "escaped from the fence"); R("a long time at the time of", "a long time"); R("seen his long time", "seen him for a long time"); R("^the of course you can|^in knowledge you can", "of course you can"); R("library is an open|library has open", "library is open"); R("fish fries in the pan", "fish is frying in the pan"); R("a vegetarian (?:dish|food)(?=\\s*\\?)", "vegetarian food"); R("plant a mountain formation food", "vegetarian food"); R("refrigerator", "fridge"); R("cut trees(?= all day)|chopped the tree(?= all day)", "chopped firewood"); R("they got the baby", "they had a baby"); R("they had baby", "they had a baby"); R("snowmobile (?:forest road|track) is", "the snowmobile trail is"); R("the the snowmobile", "the snowmobile"); R("teaches the mathematics", "teaches mathematics"); R("returned books(?=\\s*[.!])", "returned the books"); R("fetch children from school", "pick up the children from school"); R("the water boils", "the water is boiling"); R("^I come in", "I will come in"); }
  // Arkilauseita, viides erä (1.1.)
  { const P = { __proto__: null,
    "leat láhpposis": ["Olemme eksyksissä", "Vi har gått oss vill", "We are lost"], "mii leat láhppon": ["Olemme eksyneet", "Vi har gått oss vill", "We are lost"], "mánná lea jávkan": ["Lapsi on kadonnut", "Barnet er forsvunnet", "The child is missing"], "mánná váilu": ["Lapsi on kateissa", "Barnet er savnet", "The child is missing"], "viessu buollá": ["Talo palaa", "Huset brenner", "The house is on fire"],
    "mii gávpoga namma lea": ["Mikä kaupungin nimi on", "Hva heter byen", "What is the name of the town"], "mii lea gávpoga namma": ["Mikä on kaupungin nimi", "Hva heter byen", "What is the name of the town"], "mii lea beassansátni": ["Mikä on salasana", "Hva er passordet", "What is the password"], "goas joavdá toga": ["Milloin juna saapuu", "Når kommer toget", "When does the train arrive"],
    "ruskkaid galgá doalvut olggos": ["Roskat pitää viedä ulos", "Søpla må ut", "The rubbish must be taken out"], "giitu buohkaide": ["Kiitos kaikille", "Takk til alle", "Thank you, everyone"], "giitu, buohkat": ["Kiitos, kaikki", "Takk, alle sammen", "Thank you, everyone"], "várut bohccos": ["Varo poroa", "Pass deg for reinen", "Watch out for reindeer"], "várut bohccuid": ["Varo poroja", "Pass deg for reinen", "Watch out for reindeer"] }[whole];
    if (P) return (fi ? P[0] : nb ? P[1] : P[2]) + end; }
  // gáhttu (murteellinen gáhttu/gáhtu) kiipeää = kissa; spábbačiekčan; álbmotbeaivi; govččat beavddi
  if (/^gáhttu (goarkŋu|borrá|oađđá|njuike|viega|lea nelgon|gullo)/.ltx(whole)) { if (fi) R("^katto (nousi|nousee|kiipesi)", "kissa kiipesi"); if (fi) R("^katto", "kissa"); if (nb) R("^hustaket|^taket", "katten"); if (en) R("^the (?:roof|ceiling)", "the cat"); }
  if (/^(mun )?spealat?(go|n|t)?|spealat/.ltx(whole) && w.some((x) => /^spábbačiekčam/.ltx(x))) { if (fi) { R("soitatko (sinä )?jalkapallo-ottelun", "pelaatko $1jalkapalloa"); R("soitan jalkapallo-ottelun", "pelaan jalkapalloa"); } if (en) R("play the football", "play football"); }
  if (w.includes("beavddi") && /^govčč/.ltx(w.find((x) => /^govčč/.ltx(x)) || "")) { if (fi) R("peitän pöydän", "katan pöydän"); if (nb) R("dekker bord(?=\\s*[.!])", "dekker bordet"); if (en) R("I cover the table", "I am setting the table"); }
  if (/álbmotbeaiv/.ltx(whole)) { if (fi) R("vietämme juhlaa saamelaisten kansallispäivä(?=\\s*[.!])", "vietämme saamelaisten kansallispäivää"); if (nb) R("samer nasjonaldag", "samenes nasjonaldag"); if (nb) R("feirer samisk nasjonaldag", "feirer samenes nasjonaldag"); if (en) { R("(?:the )?Sami person national day|(?<=celebrated? )Sámi national day", "the Sámi National Day"); if (/^(mii )?(ávvudit|ávvudat)/.ltx(whole)) R("we celebrated", "we celebrate"); text = text.replace(/(celebrated? )The Sámi/u, "$1the Sámi"); } }
  if (fi) { R("auto ajoi lähteeseen|auto ajoi kuoppaan", "auto ajoi ojaan"); R("sen kartassa", "sen kartalla"); if (/vielgadin$/.ltx(whole)) R("maalasin seinän valkoisena", "maalasin seinän valkoiseksi"); if (/^(mun )?(čuoigat|geahččat) /.ltx(whole)) { R("^hiihtää joka", "hiihdämme joka"); R("^katsoa television", "katsomme televisiota"); } R("TV illoissa|katsomme TV iltaisin", (m) => (/^k/i.test(m) ? "katsomme TV:tä iltaisin" : "TV:tä iltaisin")); R("leivän(?=\\s*[.!])", /láibu|láibo/.ltx(whole) ? "leipää" : "leivän"); R("haluan mielellään tilata", "haluaisin varata"); R("haluan tilata huoneen", "haluan varata huoneen"); R("roska täytyy viedä ulos|roskan täytyy ulos", "roskat pitää viedä ulos"); R("\\[wifi\\] ilmaiseksi", "wifi ilmainen"); R("(minä )?ehdotan pöydän", "$1ehdotan pöytää"); R("lakat ovat kypsyneet", "hillat ovat kypsiä"); R("tytön lukee", "tyttö lukee"); if (/^(nieida|bárdni|gánda|mánná|son|mun) (lohká|logan) girjji$/.ltx(whole)) R("kirjan(?=\\s*[.!])", "kirjaa"); R("rakentavat uuden koulun", "rakentavat uutta koulua"); if (/^(mun )?bassen lihtiid$/.ltx(whole)) R("pesin astioita", "pesin astiat"); if (/^heasta borrá suoinni$/.ltx(whole)) R("heinän", "heinää"); }
  if (nb) { R("kaster stein", "kaster en stein"); R("kjørte til (?:kilden|gropen)", "kjørte i grøfta"); R("vasket karer", "vasket opp"); R("^å gå på ski hver", "vi går på ski hver"); R("^å se TV om", "vi ser på TV om"); R("ser TV i kveldene", "ser på TV om kveldene"); R("ser TV om kvelden", "ser på TV om kvelden"); R("(ryddet|vasket) kjøkken(?=\\s*[.!])", "$1 kjøkkenet"); R("klatret til treet", "klatret opp i treet"); R("vant spill(?=\\s*[.!])", "vant kampen"); R("malte vegg hvit", "malte veggen hvit"); R("sette av rom|bestille rom", "bestille et rom"); R("vise i det kartet", "vise det på kartet"); R("hesten spiser gress", "hesten spiser høy"); R("^det er \\[wifi\\] gratis", "er wifi gratis"); R("moltene har modnes", "moltene er modne"); R("har ny telefon", "har en ny telefon"); R("leser bok(?=\\s*[.!])", "leser en bok"); R("i ranselen", w.includes("lávkkas") ? "i sekken" : "i ranselen"); R("rusken må (?:bringe bort )?ut", "søpla må ut"); R("lærte å kjøre med bil", "lærte å kjøre bil"); R("^barnet er bort(?=\\s*[.!])", "barnet er borte"); R("foreslår bord(?=\\s*[.!])", "foreslår et bord"); R("lytter til musikken(?=\\s*[.!])", "lytter til musikk"); R("reparerer fiskegarn", "reparerer garn"); R("fiskegarn(?=\\s*[.!])", "fiskegarnet"); }
  if (en) { R("throws the stone to (?:the )?water", "throws a stone into the water"); R("^the son throws", "the boy throws"); R("drove to the (?:spring|depression)", "drove into the ditch"); R("moose run across", "moose ran across"); R("climbed to the tree", "climbed the tree"); R("^Sami coat is", "the gákti is"); R("^ski every weekend", "we ski every weekend"); R("(?:look|watch) the television", "watch television"); R("in evenings(?=\\s*[.!])", "in the evenings"); R("would like to you reserve the room", "I would like to book a room"); R("want gladly order a room", "would like to book a room"); R("want to order a room", "want to book a room"); R("is \\[wifi\\] free", "is the wifi free"); R("have riped", "are ripe"); R("ground the wall white", "painted the wall white"); R("won kind of card-game", "won the game"); R("my purse had been stolen", "my wallet had been stolen"); R("my the purse was stolen", "my wallet was stolen"); R("washed dishes(?=\\s*[.!])", "washed the dishes"); R("show in that map", "show it on the map"); R("the rubbish must (?:to export )?out|rubbish you should export out", "the rubbish must be taken out"); R("^Sami-language course", "the Sámi course"); R("they build a new school", "they are building a new school"); R("learnt drive (?:the|a) car", "learned to drive a car"); if (/^bassen|^mun bassen/.ltx(whole)) R("the dishes", "the dishes"); if (/^(nieida|bárdni|gánda|mánná|son) lohká girjji$/.ltx(whole)) R("reads the book", "is reading a book"); R("(?<=Father )(?:fixes|improves) (?:the net|nets)", (m) => (/nets/.ltx(m) ? "mends nets" : "mends the net")); R("gets together tomorrow", "meets tomorrow"); }
  // Arkilauseita, neljäs erä (1.1.)
  { const P = { __proto__: null,
    "giige ii dieđe": ["Kukaan ei tiedä", "Ingen vet det", "Nobody knows"], "oktage ii dieđe": ["Kukaan ei tiedä", "Ingen vet det", "Nobody knows"], "oktage ii dieđe dan": ["Kukaan ei tiedä sitä", "Ingen vet det", "Nobody knows it"], "bija dan beavddi ala": ["Laita se pöydälle", "Legg det på bordet", "Put it on the table"], "fertengo mun boahtit": ["Täytyykö minun tulla", "Må jeg komme", "Do I have to come"], "fertengo boahtit": ["Täytyykö minun tulla", "Må jeg komme", "Do I have to come"],
    "dáppe ii oaččo guolástit": ["Täällä ei saa kalastaa", "Her er det ikke lov å fiske", "Fishing is not allowed here"], "dáppe ii leat lohpi bivdit": ["Täällä ei saa kalastaa", "Her er det ikke lov å fiske", "Fishing is not allowed here"], "guolásteapmi lea gildojuvvon dáppe": ["Kalastus on kielletty täällä", "Fiske er forbudt her", "Fishing is forbidden here"], "oažžugo dáppe borgguhit": ["Saako täällä tupakoida", "Er det lov å røyke her", "Is smoking allowed here"], "sáhttágo borgguhit dáppe": ["Voiko täällä tupakoida", "Kan man røyke her", "Can you smoke here"] }[whole];
    if (P) return (fi ? P[0] : nb ? P[1] : P[2]) + end; }
  if (/^(goappašagat|guktot|soai) leat vuoigadis$/.ltx(whole)) return (fi ? "Molemmat ovat oikeassa" : nb ? "Begge har rett" : "Both are right") + end;
  if (fi) { if (/^(mun )?(geahččalan|geahččalin|geahččalat|geahččala) /.ltx(whole)) { R("^(minä )?kokeilen (?=\\p{L}+(?:a|ä|da|dä|ta|tä)(?=[ .!?]))", "$1yritän "); R("^(minä )?kokeilin (?=\\p{L}+(?:a|ä|da|dä|ta|tä)(?=[ .!?]))", "$1yritin "); } R("voitti kilpaa", "voitti kilpailun"); if (w.includes("borgguhit") || w.includes("borgguheami")) { R("lakkasin polttaa", "lopetin tupakoinnin"); R("pysäytin tupakoinnin", "lopetin tupakoinnin"); R("(saako|voitko(?: sinä)?|voiko|voi|saa) (täällä )?polttaa", "$1 $2tupakoida"); } R("ennen kuin", "ennen kuin"); R("isompi kuin se duot", "isompi kuin tuo"); R("isoäidin paikka(?=\\s*[.!])", "isoäidin luo"); R("me käymme isoäidin(?=\\s*[.!])", "me käymme isoäidin luona"); R("joka kesä mennä isoäidin", "joka kesä menemme isoäidin"); if (/^(borrat|borran|borrá|boran|borai|boraimet)$/.ltx(w.find((x) => /^bor/.ltx(x)) || "")) { R("syönyt (?:valassa|tarjoaa)", "syönyt valasta"); } R("joku pitää (\\p{L}+), (?:muu|kiintiössä) tee", "toinen pitää $1, toinen teestä"); R("(jotkut pitävät \\p{L}+), toisessa teessä", "$1, toiset teestä"); if (/^juohke(haš)? oaččui/.ltx(whole)) R("^joka(inen)? sai", "jokainen sai"); R("joen yli sillassa|joen ylitse siltaan|joen yli sillan mukana", "joen yli siltaa pitkin"); R("oli kylmää, menimme me sisään", "oli kylmä, menimme sisään"); R("oli kylmää, menimme", "oli kylmä, menimme"); R("syntyisin iloinen", "tulisin iloiseksi"); R("ja silloin menimme nukkumaan", "ja sitten menimme nukkumaan"); R("puhua äänekkäämmin", "puhua kovempaa"); if (w.includes("lea") && w.includes("bálddas")) R("^on kahvilan (\\p{L}+) vieressä", "$1 vieressä on kahvila"); }
  if (nb) { R("han(?:/hun)? er eldre enn jeg(?=\\s*[.!])", (m) => m.replace(/jeg$/, "meg")); R("større enn det det der borte", "større enn det der"); R("(\\p{L}+ere|større|mindre|bedre|eldre|yngre|lengre) enn det der borte", "$1 enn det der"); R("vant konkurranse(?=\\s*[.!?])", "vant konkurransen"); R("gikk vi vi inn", "gikk vi inn"); R("gledelig(?=,? hvis)", "glad"); R("avrundet røyking", "sluttet å røyke"); R("stoppet røyking", "sluttet å røyke"); R("gikk vi for å sove", "gikk vi og la oss"); R("^da kom (jeg|vi|han|hun|de) hjem, (mor|far|broren|søsteren) var i kjøkkenet", "da $1 kom hjem, var $2 på kjøkkenet"); R("^da kom (jeg|vi|han|hun|de) hjem, var det (mor|far) i kjøkkenet", "da $1 kom hjem, var $2 på kjøkkenet"); R("i kjøkkenet", "på kjøkkenet"); R("alle sammen kom til (?:festivalene|festen|feiringen)", "alle kom på festen"); R("alle sammen fikk gave", "alle fikk en gave"); R("hver fikk han/hun gave", "alle fikk en gave"); R("^begge er riktig", "begge har rett"); R("spist (?:i eden|tilbyr)", "spist hval"); R("tok bok fra", "tok boken fra"); R("(snakke|snakk) \\[jitnoseabbot\\]", "$1 høyere"); R("fra mandag til fredag jeg er", "fra mandag til fredag er jeg"); R("(\\p{L}+), det er lege", "$1, er lege"); R("hvis i morgen regner", "hvis det regner i morgen"); R("kjører (?:bare|altfor) hardt", "kjører for fort"); R("noen liker kaffe, (?:annen i teen|en annen te|i kvoten te)", "noen liker kaffe, andre te"); R("gikk (?:elven over i bruen|elven over bru med|elv over til bruen)", "gikk over elven på broen"); R("det er kafé(?= ved|\\s*[.!])", "det er en kafé"); R("^hver sommer tar vi en tur bestemor|^hver sommer å gå bestemors sted", "hver sommer besøker vi bestemor"); R("^har noensinne tatt en tur", "har du noen gang vært"); R("har du noensinne vært", "har du noen gang vært"); R("før du drar, spiser man noe", "før du drar, spis noe"); }
  if (en) { R("be glad, if you would come", "be happy if you came"); R("be glad if you would come|grow glad if you would come", "be happy if you came"); R("clamped down on the smoking|stopped the smoking|ceased smoke", "stopped smoking"); R("forgot (buy|take|call|eat|write|say|tell|bring|lock|close) ", "forgot to $1 "); R("the celebrations?(?=\\s*[.!])|a celebration(?=\\s*[.!])", (m) => (/^(festii|ávvudeapmái|riemuide)$/.ltx(w[n - 1]) ? "the party" : m)); R("came to celebrations(?=\\s*[.!])", "came to the party"); R("everyone got the present", "everyone got a present"); R("^every got the present", "everyone got a present"); R("^none doesn't know", "nobody knows"); R("because it was a cold, went we in", "because it was cold, we went in"); R("because it was a cold", "because it was cold"); R("larger than that that", "bigger than that one"); R("larger than that(?=\\s*[.!?])", "bigger than that one"); R("won the contest", "won the competition"); R("drives only hard", "drives too fast"); R("eaten (?:in the oath|offers)", "eaten whale"); R("^(before you leave), he eats something", "$1, eat something"); R("know, where", "know where"); R("home, it was a mother in the kitchen", "home, mother was in the kitchen"); R("walked over the river (?:in|along) the bridge|went over the river to the bridge", "walked across the river on the bridge"); R("^he is a café next to", "there is a café next to"); R("children learn fast", "children learn quickly"); R("he is older than I(?=\\s*[.!])", "he is older than me"); R("some(?:one)?(?: they)? likes? coffee, (?:other tea|in another tea|another in tea)", "some like coffee, others tea"); R("every summer we go the grandmother place|every summer we visit the grandmother", "every summer we visit grandmother"); R("have you ever (?:been in|visited in) ", "have you ever been to "); R("we ate and when he went to bed|we ate, and we went and allowed", "we ate and then went to bed"); R("^two years ago was in", "two years ago I was in"); if (/boarráseabbo|nuorat|stuorát/.ltx(whole)) R("than that that", "than that one"); R("he said that he comes tomorrow", "he said that he is coming tomorrow"); if (/^leat orron /.ltx(whole)) R("^you have lived", "we have lived"); }
  if (/ gáffii,? (earát|nuppit) dedjii$/.ltx(whole)) { if (fi) R("muuhun teehen", "toiset teestä"); if (nb) R("andre til teen", "andre te"); if (en) R("^someone they like coffee, other to tea", "some like coffee, others tea"); }
  if (nb) R("gikk elven over bruens med", "gikk over elven på broen");
  if (en) { R("went over the river along the bridge", "walked across the river on the bridge"); R("^if it is raining tomorrow", "if it rains tomorrow"); R("ate,? and went to bed", "ate and then went to bed"); }
  if (/ ja de (mii )?manaimet seŋgii$/.ltx(whole)) { if (fi) R("ja kyllä (me )?menimme sänkyyn", "ja sitten menimme nukkumaan"); if (nb) R("så gikk vi til sengen", "så gikk vi og la oss"); }
  if (/^leat (orron|ássan) /.ltx(whole)) { if (fi) R("^ovat asuneet", "olemme asuneet"); if (nb) R("^har bodd", "vi har bodd"); }
  // Arkilauseita, kolmas erä (1.1.)
  { const P = { __proto__: null,
    "ale čiero": ["Älä itke", "Ikke gråt", "Don't cry"], "nuola gápmagiid": ["Riisu kengät", "Ta av deg skoene", "Take off your shoes"], "nuola du gápmagiid": ["Riisu kenkäsi", "Ta av deg skoene", "Take off your shoes"], "nuola iežat gápmagiid": ["Riisu kenkäsi", "Ta av deg skoene", "Take off your shoes"], "vuordde bottu": ["Odota hetki", "Vent litt", "Wait a moment"], "vuordde veaháš": ["Odota vähän", "Vent litt", "Wait a little"],
    "oččošingo rehkega": ["Saisinko laskun", "Kan jeg få regningen", "Could I have the bill"], "sáhtángo mun oažžut rehkega": ["Voinko minä saada laskun", "Kan jeg få regningen", "Can I have the bill"], "sáhtášingo mun oažžut rehkega": ["Voisinko minä saada laskun", "Kunne jeg få regningen", "Could I have the bill"],
    "čále dása": ["Kirjoita tähän", "Skriv her", "Write here"], "čále dan dása": ["Kirjoita se tähän", "Skriv det her", "Write it here"], "ođđetgo bures": ["Nukuitko hyvin", "Sov du godt", "Did you sleep well"], "buorre mátki": ["Hyvää matkaa", "God tur", "Have a good trip"],
    "maid barggat": ["Mitä teet", "Hva gjør du", "What do you do"], "mainna don barggat": ["Mitä sinä teet työksesi", "Hva jobber du med", "What do you do for a living"], "mainna barggat": ["Mitä teet työksesi", "Hva jobber du med", "What do you do for a living"], "goas leat riegádan": ["Milloin olet syntynyt", "Når er du født", "When were you born"], "goas don riegádit": ["Milloin sinä synnyit", "Når ble du født", "When were you born"] }[whole];
    if (P) return (fi ? P[0] : nb ? P[1] : P[2]) + end; }
  if (/^riŋge munnje,? go (don )?leat (ruovttus|barggus|gávppis|skuvllas)$/.ltx(whole)) { const k = w[n - 1]; return (fi ? `Soita minulle, kun olet ${{ ruovttus: "kotona", barggus: "töissä", "gávppis": "kaupassa", skuvllas: "koulussa" }[k]}` : nb ? `Ring meg når du er ${{ ruovttus: "hjemme", barggus: "på jobb", "gávppis": "på butikken", skuvllas: "på skolen" }[k]}` : `Call me when you are ${{ ruovttus: "at home", barggus: "at work", "gávppis": "at the shop", skuvllas: "at school" }[k]}`) + end; }
  if (fi) { R("(kertoi|kerroin|kertoivat|kerro) (meille|minulle|sinulle|hänelle|teille|heille|lapsille) kertomuksia", "$1 $2 tarinoita"); R("(kertoi|kerroin|kertoivat|kerro) kertomuksia", "$1 tarinoita"); R("puhaltaa kovasti(?=\\s*[.!]*\\s*$)", "tuulee kovasti"); R("lemmikkisi ruoka|lemmikkiruoka", "lempiruokasi"); R("sinun lempiruokasi", "lempiruokasi"); R("sinun puhelinnumero(?=\\s*[.!?])", "sinun puhelinnumerosi"); R("minun puhelinnumero(?=\\s*[.!?])", "minun puhelinnumeroni"); if (w.includes("álo") || n <= 4) { R("havahdun (aina )?ajoissa", "herään $1aikaisin"); R("aina havahdun ajoissa", "herään aina aikaisin"); R("havahdun aina aikaisin", "herään aina aikaisin"); } R("auto(ni|si|nsa|mme|nne) on pilaantunut", "auto$1 on rikki"); R("^minä en tehnyt minun läksyäni", "minä en tehnyt läksyjäni"); R("olen ollut potilas (?=\\p{L}+ (?:päivää|viikkoa|kuukautta))", "olen ollut sairaana "); if (/^(mun )?lean studeanta$/.ltx(whole)) R("ylioppilas", "opiskelija"); R("uneksin sinun ympärilläsi", "näin unta sinusta"); R("lumi on sulattanut", "lumi on sulanut"); R("jää on sulattanut", "jää on sulanut"); R("pääkipu(?=\\s*[.!])", "päänsärky"); R("unen sinulla(?=\\s*[.!])|unen sinun ympärilläsi", "unta sinusta"); if (w.includes("sádde")) { R("lähetä minulle tieto(?=\\s*[.!])", "lähetä minulle viesti"); R("lähetä tieto minulle", "lähetä viesti minulle"); } R("lääke kahdesti päivästä", "lääke kaksi kertaa päivässä"); R("lääkettä kahdesti päivästä", "lääkettä kaksi kertaa päivässä"); R("kello kymmenen(?=\\s*[.!]*\\s*$)", /^(manan|livun|livvon|manna)$/.ltx(w.find((x) => /^(manan|livun|manná)$/.ltx(x)) || "") ? "kello kymmeneltä" : "kello kymmenen"); R("\\[livun\\]", "menen makuulle"); R("^aurinko paistaa", "aurinko paistaa"); }
  if (nb) { R("fortalte til (oss|meg|deg|ham|henne|dere|dem) fortellinger", "fortalte $1 historier"); R("fortalte fortellinger til (oss|meg|deg|dere|dem)", "fortalte historier til $1"); R("^(jeg|han|hun) hører ikke (meg|deg|oss|dere|dem)(?=\\s*[.!])", "$1 hører $2 ikke"); R("liker du fisken(?=\\s*\\?)", "liker du fisk"); R("går for å sove klokka", "legger meg klokka"); R("går til sengen klokka", "legger meg klokka"); R("yndlingen din mat|din yndling mat", "favorittmaten din"); R("det er varm(?= i dag)", "det er varmt"); R("drømte rundt (deg|meg|oss|dere|dem)", "drømte om $1"); R("så drøm (?:hos|rundt) (deg|meg|dere|dem)", "drømte om $1"); R("send informasjon til meg", "send meg en melding"); R("få faktura", "få regningen"); R("sender? informasjon til meg", "send meg en melding"); R("send meg (?:informasjon|melding)(?=\\s*[.!])", "send meg en melding"); R("medisin to ganger fra dagen", "medisinen to ganger om dagen"); R("medisin tre ganger fra dagen", "medisinen tre ganger om dagen"); R("gjorde ikke lekser(?=\\s*[.!])", "gjorde ikke leksene"); R("jeg er glad i deg(?=\\s*[.!]*\\s*$)", "jeg elsker deg"); R("butikken er lukket", "butikken er stengt"); R("snøen er \\[loškkas\\]", "snøen er myk"); }
  if (en) { R("told stories to (us|me|you|him|her|them)", "told $1 stories"); R("^the sun shines(?=\\s*[.!])", "the sun is shining"); R("^it blows hard", "it is very windy"); R("speak slower", "speak more slowly"); R("like the fish(?=\\s*\\?)", "like fish"); R("is you ", "is your "); R("suddenly wakes? always earl(?:y|ier)", "always wake up early"); R("always suddenly wake early", "always wake up early"); R("was Sámi reindeer herder", "was a Sámi reindeer herder"); R("has spoiled(?=\\s*[.!])", /^(biila|mu|du)$/.ltx(w[0]) ? "is broken" : "has spoiled"); R("it snows tomorrow", "it will snow tomorrow"); R("do lessons(?=\\s*[.!])", "do my homework"); R("what you work(?=\\s*\\?)", "what do you do for a living"); R("sends? (?:me knowledge|knowledge to me)", "send me a message"); R("send me the announcement", "send me a message"); R("medicine twice from the day", "medicine twice a day"); R("saw the dream(?: about)? you", "dreamed about you"); R("the store has been closed", "the shop is closed"); R("the store is closed", "the shop is closed"); R("would get the bill", "could I have the bill"); R("(he|she) cries(?=\\s*[.!]*\\s*$)", "$1 is crying"); R("^I don't hear you", "I can't hear you"); }
  // B170-e: arkilauseita, toinen erä (1.1.)
  { const P = { __proto__: null,
    "gárvot bures": ["Pue lämpimästi", "Kle deg godt", "Dress warmly"], "cahkket dola": ["Sytytä tuli", "Tenn bålet", "Light the fire"], "dearvvuođat eadnásat": ["Terveisiä äidillesi", "Hils moren din", "Say hello to your mother"], "muital dearvvuođaid du eadnái": ["Kerro terveisiä äidillesi", "Hils moren din", "Say hello to your mother"], "muital dearvvuođaid iežat eadnái": ["Kerro terveisiä äidillesi", "Hils moren din", "Say hello to your mother"],
    "lea lahka": ["Se on lähellä", "Det er i nærheten", "It is nearby"], "dat lea lahka": ["Se on lähellä", "Det er i nærheten", "It is nearby"], "lea menddo divrras": ["Se on liian kallis", "Det er for dyrt", "It is too expensive"], "dat lea beare divrras": ["Se on liian kallis", "Det er for dyrt", "It is too expensive"], "dat lea menddo divrras": ["Se on liian kallis", "Det er for dyrt", "It is too expensive"],
    "háliidatgo lasi": ["Haluatko lisää", "Vil du ha mer", "Do you want more"], "háliidatgo don lasi": ["Haluatko sinä lisää", "Vil du ha mer", "Do you want more"], "háliidatgo don eanet": ["Haluatko sinä lisää", "Vil du ha mer", "Do you want more"], "háliidatgo eanet": ["Haluatko lisää", "Vil du ha mer", "Do you want more"],
    "njaddágo dat njálgát": ["Maistuuko se hyvältä", "Smaker det godt", "Does it taste good"], "njaddá njálgát": ["Maistuu hyvältä", "Det smaker godt", "It tastes good"], "máistogo buorre": ["Maistuuko hyvältä", "Smaker det godt", "Does it taste good"],
    "guolástallatgo dávjá": ["Kalasteletko usein", "Fisker du ofte", "Do you fish often"], "guolástatgo don dávjá": ["Kalastatko sinä usein", "Fisker du ofte", "Do you fish often"], "bivddátgo don dávjá": ["Kalastatko sinä usein", "Fisker du ofte", "Do you fish often"],
    "gehččot filmma": ["Katsotaan elokuva", "La oss se en film", "Let's watch a film"], "oidnot filmma": ["Katsotaan elokuva", "La oss se en film", "Let's watch a film"], "biebmu lea gárvvis": ["Ruoka on valmista", "Maten er ferdig", "The food is ready"], "maid don oaivvildat": ["Mitä mieltä sinä olet", "Hva mener du", "What do you think"],
    "leat guoktelogi buolašgráda olgun": ["Ulkona on kaksikymmentä astetta pakkasta", "Det er tjue minusgrader ute", "It is twenty degrees below zero outside"], "olgun lea guoktelogi buolašgráda": ["Ulkona on kaksikymmentä astetta pakkasta", "Det er tjue minusgrader ute", "It is twenty degrees below zero outside"], "min giella lea dehálaš": ["Kielemme on tärkeä", "Språket vårt er viktig", "Our language is important"] }[whole];
    if (P) return (fi ? P[0] : nb ? P[1] : P[2]) + end; }
  { const m = /^mo manná (du|din) (bearrašiin|etniin|áhčiin|váhnemiiguin|mánáiguin|vieljain|oappáin)$/.lex(whole); if (m) { const k = m[2], d = m[1] === "din"; const X = { __proto__: null, "bearrašiin": ["perhee", "familien", "family"], etniin: ["äidi", "moren", "mother"], "áhčiin": ["isä", "faren", "father"], "váhnemiiguin": ["vanhemmi", "foreldrene", "parents"], "mánáiguin": ["lapsi", "barna", "children"], vieljain: ["velje", "broren", "brother"], "oappáin": ["sisko", "søsteren", "sister"] }[k], pl = /iguin$/.ltx(k);
      return (fi ? `Mitä kuuluu ${X[0]}llesi`.lrp(/si$/, d ? "nne" : "si") : nb ? `Hvordan går det med ${X[1]} ${pl ? (d ? "deres" : "dine") : d ? "deres" : "din"}` : `How ${pl ? "are" : "is"} your ${X[2]}`) + end; } }
  // ovdal + sana lauseen lopussa on prepositio: Basa gieđaid ovdal biepmu = Pese kätesi ennen ruokaa
  { const k = w.lastIndexOf("ovdal"); if (k > 0 && k === n - 2 && /^N\./.ltx(tg(k - 1)) && /(iid|id|a|u|i)$/.ltx(w[k - 1])) { if (fi) R("sinun ennen ", "ennen "); if (fi) R("ennen (\\p{L}+) (\\p{L}+)(?=\\s*[.!?]*\\s*$)", "$1 ennen $2"); if (nb) R("før (\\p{L}+(?: (?:min|din|sin|mine|dine|sine|våre|deres))?) (?!(?:min|din|sin|mine|dine|sine|våre|deres)(?!\\p{L}))(\\p{L}+)(?=\\s*[.!?]*\\s*$)", "$1 før $2"); } }
  if (fi) { R("käsiäsi", "kätesi"); R(`^(pese|kerro|ota|muista) käsiä ennen`, "$1 kädet ennen"); if (w.includes("iežat") && !w.includes("du")) R(`${B}sinun (?=\\p{L}+si${E})`, ""); R(`(minuutin|tunnin|päivän|viikon|kuukauden|vuoden) luona${E}`, "$1 päästä"); R("myöhäinen(?=\\s*[.!?]*\\s*$)", w.includes("maŋŋit") ? "myöhässä" : "myöhäinen"); R("^(\\p{L}+ ?\\p{L}*) viisivuotinen", "$1 viisivuotias"); R("on viisivuotinen", "on viisivuotias"); R("viikonlopusta(?=\\s*[.!]*\\s*$)", "viikonloppuna"); R("perheissäsi", "perheelläsi"); R("halvat(?=\\s*\\?)", "halvempaa"); R("mitään halpa(?=\\s*\\?)", "mitään halvempaa"); R("häivyttänyt koiran|kadonnut koiran", "kadonnutta koiraa"); R("lumikelkka ei ala", "moottorikelkka ei käynnisty"); R("aja varovaiset", "aja varovasti"); R(`(opet\\p{L}+(?: sinä)?(?: minulle)?) saamen${E}`, "$1 saamea"); R("oppia minulle", "opettaa minulle"); if (w.includes("suhttan")) R(`${B}(olen|olet|on|olemme|olette|ovat) suuttu(?:nut|neet)${E}`, (m, v) => `${v} ${/^(olemme|olette|ovat)$/i.ltx(v) ? "vihaisia" : "vihainen"}`); R("mennä mökkiin", "menemme mökille"); R("mökkiin", "mökille"); R("viikonlopuksi(?=\\s*[.!]*\\s*$)", "viikonloppuna"); }
  if (fi) R("(?:sinun )?ennen (kätesi|käsiäsi|hampaasi) (ruokaa|nukkumista)", "$1 ennen $2"); if (nb) R("før (hendene dine|tennene dine) (mat|maten|søvn)", "$1 før $2");
  if (fi) { R(`${B}(?:minä |sinä |me |te )?täydy(n|t|mme|tte)(kö)?${E}`, (m, e, q) => `${{ n: "minun", t: "sinun", mme: "meidän", tte: "teidän" }[e]} täytyy${q || ""}`); R(`${B}(minun|sinun|meidän|teidän) täytyykö${E}`, "täytyykö $1"); R(`${B}(minä|sinä|me|te) (myös|vielä|nyt|kyllä) (minun|sinun|meidän|teidän) täytyy`, "$3 $2 täytyy"); R(`${B}ennenvanhaan${E}`, "ennen vanhaan"); R(`${B}omaa uuttaan${E}`, "omaa uutta"); }
  // mu nieida, mu bárdni = datter, sønn
  if (/^(mu|du|su|min|din|sin)$/.ltx(w[w.findIndex((x) => /^(nieida|bárdni|nieiddat|bártnit)$/.ltx(x)) - 1] || "")) { if (nb) { R("jenta (min|din|hans|hennes|vår|deres|hans/hennes)", "datteren $1"); R("gutten (min|din|hans|hennes|vår|deres|hans/hennes)", "sønnen $1"); R("jentene (mine|dine|hans|hennes|våre|deres)", "døtrene $1"); R("guttene (mine|dine|hans|hennes|våre|deres)", "sønnene $1"); } if (en) { R(`${B}(my|your|his|her|our|their|his/her) girl(s?)${E}`, "$1 daughter$2"); R(`${B}(my|your|his|her|our|their|his/her) boy(s?)${E}`, "$1 son$2"); } if (fi) { R("tyttöni", "tyttäreni"); R("tyttösi", "tyttäresi"); R("tyttönsä", "tyttärensä"); } }
  { const a = { __proto__: null, oktajahkásaš: 1, "guovttejahkásaš": 2, "guoktejahkásaš": 2, "golmmajahkásaš": 3, "njealjejahkásaš": 4, "viđajahkásaš": 5, "guđajahkásaš": 6, "čiežajahkásaš": 7, "gávccijahkásaš": 8, "ovccijahkásaš": 9, "logijahkásaš": 10 }[w[n - 1]];
    if (a && w.some((x) => /^(lea|lei|lean|leat|ledjen)$/.ltx(x))) { if (nb) R("(er|var) (?:\\p{L}+ )?(?:\\p{L}*årsgammel|\\p{L}+årig|årsgammel)(?=\\s*[.!?]*\\s*$)", (m, v) => `${v} ${["", "ett", "to", "tre", "fire", "fem", "seks", "sju", "åtte", "ni", "ti"][a]} år gammel`); if (en) R("(is|was|am|are|were) (?:[^.!?]*annual|\\p{L}+[- ]year[- ]old)(?=\\s*[.!?]*\\s*$)", (m, v) => `${v} ${["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][a]} year${a > 1 ? "s" : ""} old`); } }
  // álgit: gielká, skuter, biila = käynnistyä / starte / start
  if (/^(gielká|skuter|biila|mohtor|muohtaskohter|skohter|mohtorgielká|mášiidna)$/.ltx(w[0]) && K.some((t, k) => lem(k) === "álgit")) { if (fi) { R(`${B}ala(?=\\s*[.!?])`, "käynnisty"); R("^(\\p{L}+) alkaa(?=\\s*[.!?])", "$1 käynnistyy"); } if (nb) R("begynner", "starter"); if (en) R("(doesn't|won't) (?:begin|start)", "doesn't start"); }
  // ohcat = etsiä, lete etter, look for
  if (w.some((x) => /^(ohcat|ozan|ozat|ohcá|ohcet|ohcabehtet)$/.ltx(x))) { if (en) { R("seek to (?:remove|disappear) the (\\p{L}+)", "are looking for a lost $1"); R(`${B}(I|you|he|she|we|they) seeks? (?=\\p{L})`, (m, p) => `${p} ${/^i$/i.ltx(p) ? "am" : /^(he|she)$/i.ltx(p) ? "is" : "are"} looking for `); } if (nb) { R("leiter har forsvunnet (\\p{L}+)|leiter har fjernet (\\p{L}+)", (m, a, b) => `leter etter en forsvunnet ${a || b}`); R("leiter etter", "leter etter"); } }
  if (nb) { R(`${B}hvem er det der borte (kvinne|mann|jente|gutt)(?=\\s*\\?)`, (m, x) => "hvem er den " + { kvinne: "kvinnen", mann: "mannen", jente: "jenta", gutt: "gutten" }[x.toLowerCase()]); R("når kommer (lege|buss|tog)(?=\\s*\\?)", (m, x) => "når kommer " + { lege: "legen", buss: "bussen", tog: "toget" }[x.toLowerCase()]); R("klesplaggene", "klærne"); R("klærne tørker i (?:bånd|linjen)", "klærne tørker på snora"); R("(?:et bare|en bare) (dyr|stor|liten|kald|varm|tung)(?=\\s*[.!?]*\\s*$)", (m, x) => "for " + { dyr: "dyrt", stor: "stort", liten: "lite", kald: "kaldt", varm: "varmt", tung: "tungt" }[x.toLowerCase()]); if (/^mális$/.ltx(w[0])) R("^kokt mat", "suppen"); R("veien er lukket", "veien er stengt"); R("noe billige(?=\\s*\\?)", "noe billigere"); R("leter etter arbeider(?=\\s*[.!?])", "leter etter arbeid"); R("(har|har du|har dere) billige(?=\\s*\\?)", "$1 noe billigere"); R("noe billig(?=\\s*\\?)", w.includes("hálbbit") ? "noe billigere" : "noe billig"); R(`er blitt sint${E}`, "er sint"); R("får i gang nytt arbeid", "begynner i ny jobb"); R("begynner til det nye arbeidet", "begynner i ny jobb"); R("fra helgen", "i helgen"); R("underviser du meg samisk|underviser du samisk til meg", "lærer du meg samisk"); R("lære til meg", "lære meg"); R("barn allerede sover", "barna sover allerede"); R("det god (tanke|idé)", "det en god $1"); R("det er god (tanke|idé)", "det er en god $1"); R("bensinen har tatt slutt", "det er tomt for bensin"); R("å gå til hytten som helg", "vi drar på hytta i helga"); R("til hytten(?= |[.!?])", "på hytta"); R("hvor dyp er det innsjø", "hvor dyp er innsjøen"); R("stor laks(?=\\s*[.!?])", (m, ...a) => (/en stor laks/.ltx(text) ? "stor laks" : "en stor laks")); R("skuteren begynner ikke", "skuteren starter ikke"); }
  if (en) { R("the (?:garments|clothes) dry in the (?:rope|line)", "the clothes are drying on the line"); R("garments", "clothes"); R("(?:the )?(?:way|road) has been closed", "the road is closed"); R("(?:only|in too|in only) (?:in )?salt(?=\\s*[.!?])", "too salty"); text = text.replace(/(?:the )?Finnish living-rooms?/giu, (m, o) => (o === 0 ? "The cabin" : "the cabin") + (/^barttat\b|(?<!\p{L})barttat(?!\p{L})/u.test(whole) ? "s" : "")); R("the cabins? are full along finland", "the cabins are full across Finland"); R("^to go to the cabin as weekend", "we go to the cabin at the weekend"); R("(?:a )?nothing cheaper", "anything cheaper"); R("looking for works(?=\\s*[.!?])", "looking for work"); R("I have got angry", "I am angry"); R("(he|she) has got angry", "$1 is angry"); R(`${B}start new work`, "start a new job"); R("begin to a new work", "start a new job"); R("have holiday in", "have a holiday in"); R("it is good (idea|thought)", "it is a good $1"); R("drive (?:more careful|cautiouses|careful)(?=\\s*[.!]*\\s*$)", "drive carefully"); R("an anything cheap(?=\\s*\\?)", w.includes("hálbbit") ? "anything cheaper" : "anything cheap"); R("(do you have) cheaper(?=\\s*\\?)", "$1 anything cheaper"); R("learn to me s", "teach me S"); R("do you teach me sámi|do you teach sámi to me", "will you teach me Sámi"); R("the petrol has come to an end", "we are out of petrol"); R("the children already sleep|the children sleep already", "the children are already asleep"); R("how deep is a lake", "how deep is the lake"); R("the scooter doesn't (?:begin|start)", "the snowmobile doesn't start"); R("We huted", "We went to the cabin"); }
  if (/^(mo|movt) (dát sátni|dat sátni) čállojuvvo$|^(mo|movt) čállojuvvo (dát|dat) sátni$/.ltx(whole)) { const d = w.includes("dát"); return (fi ? `Miten ${d ? "tämä" : "se"} sana kirjoitetaan` : nb ? `Hvordan skrives ${d ? "dette" : "det"} ordet` : `How is ${d ? "this" : "that"} word written`) + end; }
  if (/^(mii|makkár) beaivi (lea odne|odne lea)$/.ltx(whole)) return (fi ? "Mikä päivä tänään on" : nb ? "Hvilken dag er det i dag" : "What day is it today") + end;
  if (K.some((t, k) => /^(haksot|haksit)$/.ltx(lem(k))) && w[n - 1] === "bahá") { if (fi) R("haisee paha", "haisee pahalta"); if (nb) R("stinker sint", "lukter vondt"); if (en) R("smells evil", "smells bad"); }
  // Gii vuodjá min girdišilljui = Kuka ajaa meidät lentokentälle (min objektina, ei omistajana)
  if (/^(gii )?vuodj\p{L}+$|^vuodj/u.ltx(w[1] || "") && /^(mu|du|su|min|din|sin)$/.ltx(w[2] || "") && /(ii|ái|ái|ui)$/.ltx(w[3] || "") && n === 4) { const i = P3[w[2]], g = /^girdi/.ltx(w[3]); if (fi) R(`${B}(minun|sinun|hänen|meidän|teidän|heidän) (\\p{L}+?)(?:ni|si|nsa|nsä|mme|nne)(?=\\s*[.!?])`, () => `${["minut", "sinut", "hänet", "meidät", "teidät", "heidät"][i]} ${F(3, g ? "Sg+All" : "Sg+Ill") || F(3, "Sg+Ill")}`); const d = F(3, "Sg+Def"); if (nb && d) R("(kjører|kjørte) til .*$", (m, v) => `${v} ${["meg", "deg", "ham/henne", "oss", "dere", "dem"][i]} til ${d}${end}`); if (en) R(`(drives?|drove) to (?:my|your|his/her|his|our|their) `, (m, v) => `${v} ${["me", "you", "him/her", "us", "you", "them"][i]} to the `); }
  if (/^goas (gidde|rahpasa|raba|dahppasaddá|giddejuvvo) gávpi$|^goas gávpi (gidde|raba|rahpasa|dahppasaddá|giddejuvvo)$/.ltx(whole)) { const o = /rahpasa|raba/.ltx(whole); return (fi ? `Milloin kauppa ${o ? "aukeaa" : "sulkeutuu"}` : nb ? `Når ${o ? "åpner" : "stenger"} butikken` : `What time does the shop ${o ? "open" : "close"}`) + end; }
  // náitalan + Com = naimisissa jonkun kanssa, gift med, married to; oahpaheaddjái samoin
  if (w.includes("náitalan")) { if (en) { R(`${B}(?:has|have) married (?:with|to) (?!Karasjok)`, (m) => (/^have/i.ltx(m) ? "are married to " : "is married to ")); text = text.lrp(/(?<!\p{L})i are married/iu, "I am married"); R("married to (?=(?:teacher|doctor|nurse|farmer|fisherman|friend)\\s*[.!?])", "married to a "); } if (nb) R("gift til ", "gift med "); }
  if (en) { R("^the (?=welcome |good luck|luck )", ""); R("^(?:the the|the) dark time begins", "the polar night begins"); R("(?<=I have )been born(?= in)", "been born"); R("^I have been born in", "I was born in"); R(`${B}the the${E}`, "the"); R("mark to in summer reindeer calves in the summer", "mark reindeer calves in summer"); R(`${B}mark reindeer calves in the summer`, "mark reindeer calves in summer"); R("what kind of is day today", "what day is it today"); R("accumulator", "battery"); R("the northern lights is ", "the northern lights are "); R("whitefishes", "whitefish"); R("Uncle|the (?:paternal|maternal) uncle", "uncle"); R("the paternal aunt", "aunt"); R("am to allergic hazelnuts", "am allergic to nuts"); R("(?<=the train )has missed(?=\\s*[.!?])", "is late"); R("(?<=(?:foot|leg|hand|arm|finger) )has (?:been )?(?:snapped|broken)(?=\\s*[.!?])", "is broken"); R("fell in his own bicycle", "fell off his bicycle"); R("fell by bicycle", "fell off his bicycle"); R("the door is in the lock", "the door is locked"); R("(purse|wallet) to home", "$1 at home"); R("pay in cards", "pay by card"); R("do you boil coffee", "are you making coffee"); R("lend to me (pen|book|car|money|knife|boat)", (m, x) => `lend me ${x === "money" ? "" : "a "}${x}`); R("lend (pen|book|car|knife|boat) to me", "lend a $1 to me"); R("^when you have (birthday)", "when is your $1"); R("^who drives us to", "who will drive us to"); R("loudly(?=\\s*[.!]*\\s*$)", "aloud"); R("I fill ten tomorrow", "I turn ten tomorrow"); R("speak together(?=\\s*[.!?])", "talk"); R("too little(?=\\s*[.!]*\\s*$)", /^(gápmagat|biktasat|buvssat|gahpirat|fáhcat)$/.ltx(w[0]) ? "too small" : "too little"); }
  if (nb) { R("vill til utmarken", "vill i utmarken"); R("til hjemmet(?=\\s*[.!]*\\s*$)", "hjemme"); R("i kortene(?=\\s*[.!?])", "med kort"); R("allergisk til nøttene", "allergisk mot nøtter"); R("låne bort til meg (penn|bok|bil|kniv|båt)", (m, x) => `låne meg en ${x}`); R("låne bort (penn|bok|bil|kniv|båt) til meg", "låne meg en $1"); R("^når har du fødselsdag", "når har du bursdag"); R("når lukker butikk(?=\\s*\\?)", "når stenger butikken"); R("i båten er det hull", "det er hull i båten"); R("foten er knust|beinet er knust|beinet har brekket", "beinet er brukket"); R("døren er i låsen", "døren er låst"); R("barnet frykter mørket", "barnet er redd for mørket"); R("^elven har frosset til", "elven er frosset til"); R("trenger snakke", "trenger å snakke"); R("fra sin egen sykkel|med sykkelen(?=\\s*[.!]*\\s*$)", (m) => (/falt/.ltx(text) ? "av sykkelen" : m)); R("telefonen min batteri er tom", "batteriet på telefonen min er tomt"); R("^batteri på telefonen", "batteriet på telefonen"); R("til hjemmet", "hjem"); }
  if (fi) { R("maksaa korteissa", "maksaa kortilla"); R("allergisiin pähkinöihin", "allerginen pähkinöille"); R("taittunut(?=\\s*[.!]*\\s*$)", /^(juolgi|giehta|suorbma|dákti)$/.ltx(w[0]) ? "murtunut" : "taittunut"); R("jalka on särjetty", "jalka on murtunut"); R("putosi omasta polkupyörästään", "kaatui pyörällään"); R("putosi polkupyörällä", "kaatui polkupyörällä"); R("isän sisar tai naispuolinen serkku", "täti"); R("lentokenttäämme", "lentokentälle"); R("pelkää pimentoa", "pelkää pimeää"); R("me tarvitsemme puhua", "meidän täytyy puhua"); R("naimisissa opettajaan", "naimisissa opettajan kanssa"); }
  // mun dajan kysymyslauseessa: maid = mitä
  if (/^(áddet|ipmirdat)go( don)? maid /.ltx(whole)) { const sg = /(dajan|logan)$/.ltx(w[n - 1]); if (sg && n <= 5) return (fi ? "Ymmärrätkö" + (w.includes("don") ? " sinä" : "") + ", mitä sanon" : nb ? "Forstår du hva jeg sier" : "Do you understand what I say") + end; }
  if (/^(mun )?válddán (dan )?seamma go don$/.ltx(whole)) return (fi ? (n === 5 ? "Minä otan" : "Otan") + " saman kuin sinä" : nb ? "Jeg tar det samme som deg" : "I will have the same as you") + end;
  // B170-351: sivulauseen tekijä päätteestä: ahte leat váiban = at du er trøtt, that you are tired
  w.forEach((x, k) => { if (!/^(ahte|jus|go|dannego)$/.ltx(x)) return; const v = w[k + 1] || "", z = w[k + 2] || "";
    const q = v in NE ? NE[v] : ({ __proto__: null, lean: 0, ledjen: 0, ledjet: 1, leimmet: 3, lehpet: 4, leiddet: 4, ledje: 5 })[v] ?? (v === "leat" && (/PrfPrc|^A\.Sg|^A\.Attr/.ltx(tg(k + 2)) || /(an|on|is|as)$/.ltx(z)) && !/(at|ččat)$/.ltx(z) ? 1 : /^V\.(?:Ind\.)?(?:Prs|Prt)\.(Sg[123]|Pl[123])/.ltx(tg(k + 1)) ? { Sg1: 0, Sg2: 1, Sg3: 2, Pl1: 3, Pl2: 4, Pl3: 5 }[/(Sg[123]|Pl[123])/.lex(tg(k + 1))[1]] : -1);
    if (!(v in NE) && !/^le/.ltx(v) && !/^(boahtit|mannat|vuolgit|oaidnit|gullat|borrat|háliidit|diehtit|oažžut|dahkat|juhkat|bargat|orrut|liikot|ballat|dárbbašit|máhttit|sáhttit|oastit)$/.ltx(lem(k + 1)) || v === "orru" || /^(buot|buohkat|oktage|giige)$/.ltx(z)) return;
    if (v === "leat" && (w.slice(0, k).some((y, j) => /^(sii|mii|dii|buohkat|máŋgasat|ollugat)$/.ltx(y) || /Pl\.Nom/.ltx(tg(j))))) return;
    if (q === undefined || q < 0 || /^(mun|don|son|mii|dii|sii|moai|doai|soai)$/.ltx(z)) return; if (q === 2 && /^(lea|lei|ii|arvá|arvvii|muohtá|muohttá|borgá|bieggá|šaddá|šattai|galgá|ferte|sáhttá)$/.ltx(v)) return; if (w.slice(k + 2, k + 5).some((y, j) => /\.Nom$/.ltx(tg(k + 2 + j)) && /^N/.ltx(tg(k + 2 + j)))) return;
    const S = ["jeg", "du", "han", "vi", "dere", "de"][q], EN = ["I", "you", "he", "we", "you", "they"][q];
    if (nb) { R(`${B}(at|hvis|når|da|fordi|om|som) (?=(?:er|var|har|hadde|kommer|kom|går|gikk|drar|dro|ser|så|vil|ville|kan|kunne|må|måtte|skal|skulle|spiser|spiste|får|fikk|blir|ble|gjør|gjorde|ikke) )`, `$1 ${S} `); R(`${B}(at ${S}) ikke (\\p{L}+)`, "$1 ikke $2"); }
    if (en) R(`${B}(that|if|when|because|where) (?=(?:are|am|were|was|have|had|come|came|go|went|don't|doesn't|didn't|wasn't|weren't|aren't|haven't|hadn't|see|saw|eat|ate|know|knew|get|got|leave|left|want|wanted) )`, `$1 ${EN} `);
    if (fi && v === "leat" && q === 1) { R("(että|kun|jos) ovat (\\p{L}+)neet", "$1 olet $2nyt"); R("(että|kun|jos) ovat ", "$1 olet "); R("olet (\\p{L}+(l|r|s))\\2eet", (m, a, c) => `olet ${a}${c}${/[aou]/.ltx(a) ? "ut" : "yt"}`); R("olet (\\p{L}+[ou])nyt", "olet $1nut"); }
  });
  // B170-335: berret = pitäisi: Mun berren vuolgit = Minun pitäisi lähteä
  if (fi && w.some((x) => /^(berren|berret|berre|berrá|berrebehtet|berrejit|berrešin|berrešit|berrešii)$/.ltx(x))) {
    R(`${B}(minä|sinä|hän|me|te|he) (?:pidän|pidät|pitää|pidämme|pidätte|pitävät)${E}`, (m, p) => ({ "minä": "minun", "sinä": "sinun", "hän": "hänen", me: "meidän", te: "teidän", he: "heidän" })[p.toLowerCase()] + " pitäisi");
    R(`${B}(minä|sinä|hän|me|te|he) (?:en|et|ei|emme|ette|eivät) pidä${E}`, (m, p) => ({ "minä": "minun", "sinä": "sinun", "hän": "hänen", me: "meidän", te: "teidän", he: "heidän" })[p.toLowerCase()] + " ei pitäisi");
    R(`${B}pitäisi (sitä|tätä) (\\p{L}+(?:da|dä|ta|tä|a|ä))${E}`, (m, a, v) => `pitäisi ${v} ${a === "sitä" ? "se" : "tämä"}`);
  }
  if (fi && w.some((x) => /^(berren|berret|berre|berrebehtet|berrejit)$/.ltx(x))) R(`${B}((?:minu|sinu|häne|meidä|teidä|heidä)n(?: ei)?) pitä(?:ä|isi)${E}`, "$1 pitäisi");
  // B170-336: boahtit + (adjektiivi +) paikan lokatiivi = komme fra / come from; ei ajan lokatiivi
  { const v = w.findIndex((x) => /^(boađán|boađát|boahtá|bohten|bohtet|bođii|boahtit|boahtibehtet|bohte|bođiimet|boahtán|boađe|boahtiba)$/.ltx(x)), l = w.length - 1;
    if (v >= 0 && l > v && l - v <= 3 && !/^(eahkedis|iđđedis|vahkus|jagis|mánus|beaivvis|áiggis|diimmus|vahkuin|geasis|dálvvis|girjjis|aviissas)$/.ltx(w[l]) && /is$|as$|os$|us$|es$/.ltx(w[l]) && /Loc/.ltx(tg(l))) {
      if (nb) R(`${B}(kommer|kom|kommet|komme)((?: jeg| du| han| vi| dere| de)?) (?:i|på) `, "$1$2 fra "); if (en) R(`${B}(come|comes|came) (?:in|on|at) `, "$1 from "); } }
  // B170-337: Dat unna viessu = Det lille huset
  if (nb) w.forEach((x, k) => { if (!/^(dat|dát)$/.ltx(x) || !/^(unna|stuorra|boares|ođđa|čáppa|nuorra|alla|guhkes)$/.ltx(w[k + 1] || "") || !/^N\.Sg/.ltx(tg(k + 2))) return;
    const d = F(k + 2, "Sg+Def"), et = /et$/.ltx(d), A = { __proto__: null, unna: "lille", stuorra: "store", boares: "gamle", "ođđa": "nye", "čáppa": "vakre", nuorra: "unge", alla: "høye", guhkes: "lange" }[w[k + 1]]; if (!d) return;
    R(`${B}(den|det|denne|dette) (?:lite|liten|lille|små|stor|stort|store|gammelt?|gamle|nye?|nytt|vakkert?|vakre|ung|unge?|ungt|høyt?|høye|lang|langt|lange) \\p{L}+${E}(?= (?:er|var|ser|har|ble|blir))`, (m, a) => (/^denne|^dette/i.ltx(a) ? (et ? "dette" : "denne") : et ? "det" : "den") + " " + A + " " + d);
    if (!et) R(`${B}er (rødt|blått|hvitt|svart|grønt|gult|stort|fint|gammelt|nytt)(?=\\s*[.!?]*\\s*$)`, (m, c) => "er " + ({ "rødt": "rød", "blått": "blå", hvitt: "hvit", "grønt": "grønn", gult: "gul", stort: "stor", fint: "fin", gammelt: "gammel", nytt: "ny" }[c.toLowerCase()] || c)); });
  // B170-338: Mun oainnán stuorra viesu = Jeg ser et stort hus
  if (nb) w.forEach((x, k) => { if (!k || !/^(unna|stuorra|stuora|boares|ođđa|čáppa|nuorra|alla|guhkes|buori|buorre)$/.ltx(x) || !/^N\.Sg\.(Acc|Gen)/.ltx(tg(k + 1)) || /^(dán|dan|duon|mu|du|su|min|din|sin|iežan|iežat|iežas|moadde|guokte|golbma|okta|ovtta)$/.ltx(w[k - 1]) || /^(gáfe|biepmu|bierggu|čázi|muohttaga|mielkki|dálkki|láibbi|ruđa|barggu|dieđu|musihka)$/.ltx(w[k + 1])) return;
    const d = F(k + 1, "Sg+Def"), i = F(k + 1, "Sg+Indef"); if (!d || !i) return;
    R(`${B}(ser|så|sett|kjøper|kjøpte|kjøpt|har|hadde|hatt|finner|fant|funnet|får|fikk|fått|bygger|bygde|bygd|selger|solgte|solgt|lager|lagde|laget|eier|trenger|se|kjøpe|ha|finne|få|bygge|selge|lage|leser|leste) ((?:lite|liten|stort?|gammelt?|nytt|ny|vakkert?|ungt?|høyt?|langt?|godt?) ${i.lrp(/[^\p{L}]/gu, ".")})${E}`, (m, v, o) => `${v} ${/et$/.ltx(d) ? "et" : "en"} ${o}`); });
  // B170-339: Ingo mun oastte dan = Don't I buy it; Iigo son boađe = Doesn't he come; Goas mii oastit = When do we buy
  if (en && /\?/.ltx(end)) {
    const V = { __proto__: null, buys: "buy", goes: "go", does: "do", has: "have" }, base = (v) => V[v] || v.lrp(/([^aeiou])ies$/, "$1y").lrp(/(ss|sh|ch|x|zz)es$/, "$1").lrp(/([^s])s$/, "$1"), AUX = /^(am|are|is|was|were|have|has|had|can|could|will|would|shall|should|may|must|do|did|does|be|not)$/;
    R("^(?:[\\uE000\\uE001\\[]*ingo\\]?[\\uE000-\\uE001]*|not) (I|he|she|he/she|it|we|they|you) (\\p{L}+)", (m, p, v) => (AUX.ltx(v) ? m : `${/^(he|she|he\/she|it)$/i.ltx(p) ? "doesn't" : "don't"} ${p} ${base(v)}`));
    if (!K.some((t) => /\.Prt\./.ltx(t.tg || "")) && !w.some((x) => /^(livččii|lei|ledje|lean|leat|lea)$/.ltx(x))) R("^(when|where|why|how) (I|he|she|he/she|we|they|you) (\\p{L}+)", (m, q, p, v) => (AUX.ltx(v) ? m : `${q} ${/^(he|she|he\/she)$/i.ltx(p) ? "does" : "do"} ${p} ${base(v)}`));
  }
  // Eatgo mii bora = Spiser vi ikke / Don't we eat (mii sulautettu kieltosanaan, ks. lauseSmeBuild)
  if (w[0] === "eatgo" && / mii$/iu.ltx(String(K[0]?.t || K[0]?.raw || "")) || w[0] === "eatgo" && !w.includes("mii") && /\?/.ltx(end)) { if (nb) { R("^ikke (?:de|du|dere|vi) har (?=\\p{L})", "har vi ikke "); R(`^(\\p{L}+) ikke(?! vi)`, "$1 vi ikke"); } if (en) { R("^not (?:have )?(?=(?:been|eaten|bought|read|seen|gone|helped|made|done|got|taken)(?!\\p{L}))", "haven't we "); R("^not (?:you|they|we) have (?=\\p{L})", "haven't we "); R("^not (?!we |I |you |he |she |they )", "don't we "); } }
  // Mun lean ilolaš = Jeg er glad (ei gledelig); Mun oainnán viesu = Jeg ser et hus; ihttin/jus + tulla = will come
  if (nb && w.some((x) => /^(ilolaš|ilolaččat)$/.ltx(x))) R(`${B}(jeg|du|han|hun|han/hun|vi|dere|de) (er|var|blir|ble|har vært) gledelig(e?)${E}`, (m, p, v) => `${p} ${v} ${/^(vi|dere|de)$/i.ltx(p) ? "glade" : "glad"}`);
  if (nb) { const l = w.length - 1; if (/^N\.Sg\.(Acc|Gen)/.ltx(tg(l)) && w.some((x, k) => k < l && /^(oaidnit|gávdnat)$/.ltx(lem(k))) && !/^(gáfe|biepmu|bierggu|čázi|muohttaga|mielkki|dálkki|láibbi|ruđa|barggu|guoli|ealu|jieŋa|máilmmi|beaivvi|mánu|áhči|eatni|áddjá|áhku)$/.ltx(w[l]) && !/^(A|Num|Pron|PP|PR)\b/.ltx(tg(l - 1)) && !/^(mu|du|su|min|din|sin|dan|dán|duon|ovtta|okta|iežan|iežat|iežas)$/.ltx(w[l - 1])) {
    const d = F(l, "Sg+Def"), i = F(l, "Sg+Indef"); if (d && i && d !== i) R(`(?<=${B}(?:se|ser|så|sett|finne|finner|fant|funnet)(?: jeg| du| han| hun| vi| dere| de)?( ikke)? )${i.lrp(/[^\p{L}]/gu, ".")}(?=\\s*(?:[.,!?]|$))`, () => (/ ikke /.ltx(text) ? d : `${/et$/.ltx(d) ? "et" : "en"} ${i}`)); } }
  if (en && w.includes("ihttin") && !K.some((t) => /\.Prt\./.ltx(t.tg || "")) && !/\?/.ltx(end)) R(`${B}(I|you|he|she|we|they) (come|go|leave)s? (?=(?:home |here |there )?tomorrow)`, "$1 will $2 ");
  if (en && w[0] === "jus" && /\./.ltx(end)) R(`, (I|you|he|she|we|they) (come|go|leave)s?(?=\\s*[.!]*\\s*$)`, ", $1 will $2");
  // Mus lea čotta bávččas = Kurkkuni on kipeä / vondt i halsen / a sore throat
  if (/^mus lea čotta bávččas$/.ltx(whole)) return (fi ? "Kurkkuni on kipeä" : nb ? "Jeg har vondt i halsen" : "I have a sore throat") + end;
  if (en && w.includes("moadde")) { R(`${B}(?:the )?a few (book|day|year|week|minute|hour|month|reindeer|friend|question|time|word|kilometre|euro)(?!s|\\p{L})`, (m, x) => `a few ${x}${x === "reindeer" ? "" : "s"}`); }
  if (/^leago \p{L}*(?:borramuš|biebmu) mielde$/u.ltx(whole)) { if (en) R(`${B}along(?=\\s*\\?)`, "included"); if (nb) R(`${B}med(?=\\s*\\?)`, "inkludert"); }
  if (en && /^dat leat (mu|du|su|min|din|sin)$/.ltx(whole)) R("^that are ", "They are ");
  if (en && /^dát leat (mu|du|su|min|din|sin)$/.ltx(whole)) R("^this are ", "These are ");
  if (en) { R(`(?<=${B}(?:costs?|pays?) )hundred (?=kroner|euros)`, "a hundred "); }
  if (nb && w.includes("hivsset")) R(`${B}er det do(?=\\s*\\?)`, "er toalettet");
  if (nb) R(`^(hver (?:dag|kveld|natt|uke|måned|år|sommer|vinter|høst|vår|morgen)) (jeg|du|han|hun|vi|dere|de) (\\p{L}+)(?= (?!å )|[.!?])`, "$1 $3 $2");
  if (nb && w.some((x) => /^gápmag/.ltx(x))) { R(`${B}fottøyene${E}`, "skoene"); R(`${B}fottøyet${E}`, "skoen"); R(`${B}fottøy(?:er)?${E}`, "sko"); }
  // Dus lea riekta = Olet oikeassa / Du har rett / You are right
  if (/^(mus|dus|sus|mis|dis|sis) (lea|lei) riekta$/.ltx(whole)) { const k = { mus: 0, dus: 1, sus: 2, mis: 3, dis: 4, sis: 5 }[w[0]], pt = w[1] === "lei";
    return (fi ? (pt ? ["Olin", "Olit", "Hän oli", "Olimme", "Olitte", "He olivat"] : ["Olen", "Olet", "Hän on", "Olemme", "Olette", "He ovat"])[k] + " oikeassa" : nb ? `${["Jeg", "Du", "Han", "Vi", "Dere", "De"][k]} ha${pt ? "dde" : "r"} rett` : `${pt ? ["I was", "You were", "He was", "We were", "You were", "They were"][k] : ["I am", "You are", "He is", "We are", "You are", "They are"][k]} right`) + end; }
  // Háliidivččetgo vuolgit = Vil du gjerne dra / Would you like to leave; finaimet Anáris = visited Inari
  if (/^háliidivčč\p{L}+go$/u.ltx(w[0])) { if (nb) R("^ville (jeg|du|han|hun|vi|dere|de) ville ", "Vil $1 gjerne "); if (en) R("(?<=^would (?:I|you|he|she|we|they) like to )(?:I|you|he|she|we|they) ", ""); }
  if (lem(1) === "finadit" || lem(0) === "finadit" || w.some((x) => /^fina(din|dit|dii|imet|det|de|n)$/.ltx(x))) { if (en) { R(`${B}visited (?:in|at|on) (?=\\p{L})`, "visited "); R(`^(I|you|he|she|we|they) to visit${E}`, "$1 visited"); } if (nb) R(`${B}tok en tur i `, "var en tur i "); }
  if (en && w.includes("fargga") && /^V\.Prs/.ltx(tg(1))) R("^(I|we|you|they) (come|leave|return) (?=(?:\\p{L}+ )?soon)", "$1 will $2 ");
  // …, leage buorre = ole hyvä / vær så snill / please
  if (n > 2 && w[n - 2] === "leage" && w[n - 1] === "buorre") { if (nb) R(",? vær god(?=\\s*[.!?]*\\s*$)", ", vær så snill"); if (en) R(",? be good(?=\\s*[.!?]*\\s*$)", ", please"); }
  if (/^mo dan lohká /.ltx(whole)) { if (nb) R("^hvordan leser det ", "Hvordan sier man det "); if (en) R("^how does (?:it|he) read ", "How do you say it "); if (fi) R("^miten sen lukee ", "Miten se sanotaan "); }
  // Dat lea du duohken = Se riippuu sinusta / Det er opp til deg / It is up to you
  if (n === 4 && w[0] === "dat" && /^(lea|lei)$/.ltx(w[1]) && w[3] === "duohken") {
    const z = /[.!?]*\s*$/.lex(text)[0], pt = w[1] === "lei", k = P3[w[2]];
    if (k !== undefined) return (fi ? `Se riippu${pt ? "i" : "u"} ${["minusta", "sinusta", "hänestä", "meistä", "teistä", "heistä"][k]}` : nb ? `Det ${pt ? "var" : "er"} opp til ${["meg", "deg", "ham", "oss", "dere", "dem"][k]}` : `It ${pt ? "was" : "is"} up to ${["me", "you", "him", "us", "you", "them"][k]}`) + z;
    if (/^(dálkki|ruđa|áiggi|dili)$/.ltx(w[2])) { const f = F(2, fi ? "Sg+Ela" : "Sg+Def"); if (fi && f) return `Se riippu${pt ? "i" : "u"} ${f}${z}`; if (nb && f) return `Det k${pt ? "o" : "omme"}${pt ? "m" : "r"} an på ${f}${z}`; if (en) return `It depend${pt ? "ed" : "s"} on the ${{ dálkki: "weather", ruđa: "money", "áiggi": "time", dili: "situation" }[w[2]]}${z}`; }
  }
  // Mađi … dađi
  if (w[0] === "mađi" && w.includes("dađi")) { if (fi) R("^verran (?=\\p{L})", "mitä "); if (en) R("^mađi (?=\\p{L})", "the "); }
  w.forEach((x, k) => {
    // vuosttaš geardde = ensimmäistä kertaa, for første gang, for the first time
    if (x === "vuosttaš" && /^(geardde|gearddi)$/.ltx(w[k + 1] || "")) {
      const nom = /^(go|ahte)$/.ltx(w[k + 2] || "") && (!k || /^(lea|lei|leat|lean)$/.ltx(w[k - 1])), EN = "(?:(?:the|a) )?first (?:storey|time)(?:['’]s)?";
      if (fi) R(`${B}ensimmäisen kerran${E}`, nom ? "ensimmäinen kerta" : "ensimmäistä kertaa");
      if (nb) R(`${B}første gangens${E}`, nom ? "første gang" : "for første gang");
      if (en) { if (nom) { R(`^is ${EN}${E}`, "it is the first time"); R(`^was ${EN}${E}`, "it was the first time"); } R(`${B}${EN}${E}`, nom ? "the first time" : "for the first time"); }
    }
    // beroštit + lokatiivi: historiasta, ei historiassa
    if (lem(k) === "beroštit") {
      const q = [k + 1, k + 2, k + 3].find((i) => /^N\.(Sg|Pl)\.Loc/.ltx(tg(i)));
      if (fi) {
        const ela = (i) => { const c = /^N\.Pl/.ltx(tg(i)) ? "Pl" : "Sg", a = F(i, c + "+Ine"), b = F(i, c + "+Ela"); if (a && b) R(`${B}((?:\\p{Ll}+ss[aä] )?)${a}${E}`, (m, e) => e.lrp(/ss([aä]) $/u, "st$1 ") + b); };
        if (q) { ela(q); if (w[q + 1] === "ja") { const z = [q + 2, q + 3].find((i) => /^N\.(Sg|Pl)\.Loc/.ltx(tg(i))); if (z) ela(z); } } else if (w.includes("das")) R(`${B}siinä${E}`, "siitä");
      }
      if (en) { R("care(s|d)? about (?:in|on|at) (?:the )?", "care$1 about "); R("care(s|d)? about there" + E, "care$1 about it"); }
      if (nb) R(`(bry(?:r|dde) (?:meg|deg|seg|oss|dere)(?: ikke)?) (det|dette)${E}`, "$1 om $2");
    }
    if (nb && /^cie?ll/.ltx(x) && /^V\./.ltx(tg(k))) R(`${B}gjør${E}`, "bjeffer");
    // vuolgit ruoktot = lähteä kotiin: go home, ei leave home
    if (en && lem(k) === "vuolgit" && w.includes("ruoktot")) { R(`${B}left home${E}`, "went home"); R(`${B}leaves home${E}`, "goes home"); R(`${B}leave home${E}`, "go home"); }
    if (en && lem(k) === "báhcit" && w.includes("ruoktot")) R(`${B}remain(s|ed|ing)? home${E}`, (m, e) => ({ s: "stays", ed: "stayed", ing: "staying" }[e] || "stay") + " at home");
    // dievva guolis = täynnä kalaa, full av fisk, full of fish
    if (x === "dievva" && w[k - 1] !== "bahkka" && /^N\.(Sg|Pl)\.Loc/.ltx(tg(k + 1))) { const c = /^N\.Pl/.ltx(tg(k + 1)) ? "Pl" : "Sg";
      if (fi) { const a = F(k + 1, c + "+Ine"), b = F(k + 1, c + "+Par"); if (a && b) R(`täynnä ${a}${E}`, `täynnä ${b}`); } else if (nb) { const i = F(k + 1, c + "+Indef"); if (i) R(`fullt? (?:i|på) \\p{Ll}+`, `full av ${i}`); } else R("in (?:a |the )?full (\\p{Ll}+)", "full of $1"); }
    // dolkan vuordit = kyllästynyt odottamaan, lei av å vente, tired of waiting
    if (x === "dolkan" && tg(k + 1) === "V.Inf") { if (fi) R("kyllästynyt (\\p{Ll}+)", (m, v) => { const f = sentMaan(v); return f ? `kyllästynyt ${f}` : m; }); else if (nb) { R("har blitt lei å ", "er lei av å "); R("hadde blitt lei å ", "var lei av å "); } else R("(have|has|had) got saturated (\\p{Ll}+)", (m, h, v) => `${h === "had" ? "was" : h === "has" ? "is" : w[0] === "mun" ? "am" : "are"} tired of ${sentIng(v)}`); }
    // seamma boaris go = yhtä vanha kuin, like gammel som, as old as
    if (x === "seamma" && /^A\./.ltx(tg(k + 1)) && w[k + 2] === "go") { if (fi) R("sama (\\p{Ll}+) kuin", "yhtä $1 kuin"); else if (nb) R("samme (\\p{Ll}+) (?:når|enn|som)", "like $1 som"); else R("(?:an |the )?(?:as|same) (\\p{Ll}+) (?:when|than|as)", "as $1 as"); }
    if (en && x === "maid" && /^N\.(Sg|Pl)\.Nom/.ltx(tg(k - 1))) R("(\\p{Ll}) what (?=(?:i|you|he|she|we|they) )", "$1 that ");
    if (fi && x === "arvá" && (!k || /^(ahte|jus|go|odne|ihttin|olgun)$/.ltx(w[k - 1])) && tg(k + 1) !== "V.Inf") R(`${B}uskaltaa${E}`, "sataa");
    if (fi && x === "ealli" && /^(lea|lei)$/.ltx(w[k - 2] || "")) { const a = F(k - 1, "Sg+Nom"), g = F(k - 1, "Sg+Gen"); if (a && g) R(`${B}${g} eläimen${E}`, `${a} eläin`); else R(`${B}tärkeän eläimen${E}`, "tärkeä eläin"); }
    if (/^(sápmelaččaide|sámiide)$/.ltx(x) && w.includes("dehálaš")) { if (nb) { R("(er|var) viktig dyr", "$1 et viktig dyr"); R("(viktig(?: \\p{Ll}+)?) til (?=same)", "$1 for "); } if (en) R("(important(?: \\p{Ll}+)?) (?:to (?:the )?)?Sámi" + E, "$1 for the Sámi"); }
    // Mus lea galmmas = minulla on kylmä, jeg fryser, I am cold
    if (/^(mus|dus|sus|mis|dis|sis)$/.ltx(w[k - 2] || "") && w[k - 1] === "lea" && /^(galmmas|buolaš)$/.ltx(x) && k === n - 1) { if (fi) R("on kylmää" + E, "on kylmä"); if (nb) R("har (?:det )?kaldt?" + E, "fryser"); if (en) R("(have|has) a cold" + E, (m, h) => `${h === "has" ? "is" : w[0] === "mus" ? "am" : "are"} cold`); }
    if (/^(mus|dus|sus|mis|dis|sis)$/.ltx(w[0]) && x === "somá" && k === n - 1 && nb) R(`(har|hadde)( ikke)? morsom${E}`, (m, v, e) => `${v} det${e || ""} morsomt`);
    if (x === "náitalan" && /^(suopmelaččain|dážain)$/.ltx(w[k + 1] || "")) { const s = w[k + 1][0] === "s"; if (fi) R(`${B}on mennyt naimisiin${E}`, "on naimisissa"); if (nb) R("gift (?:med )?(?:finsk|norsk|finne|nordmann)" + E, `gift med en ${s ? "finne" : "nordmann"}`); if (en) R("(?:has|is) married (?:to )?(?:an? )?(?:Finn|Finnish|Norwegian)" + E, `is married to a ${s ? "Finn" : "Norwegian"}`); }
    if (x === "bávččas" && w[k + 1] === "čoavjjis") { if (fi) R("kipu tiine" + E, "vatsa kipeä"); if (nb) R("smerte drektig" + E, "vondt i magen"); }
  });
  // On valoisaa, det er lyst, it is light
  if (/^(olgun|geassit|lanjas|dáppe|doppe|dálvit)$/.ltx(w[0]) && w[1] === "lea" && /^(čuvges|čuovgat)$/.ltx(w[2] || "") && (n === 3 || pun(2) || /^(olles|odne|dál|miehtá|gaskaijabeaivvi)$/.ltx(w[3]))) { if (fi) R(`${B}on valoisa${E}`, "on valoisaa"); if (nb) R("er det lys" + E, "er det lyst"); if (en) { R("(outside|here|there) (?:he|it) is light", "$1 it is light"); R("^(in (?:the )?\\p{Ll}+) (?:he |it )?is light", "$1 it is light"); } }
  // Manin don it boahtán? = Why didn't you come? (manin on myös "the why")
  if (en && w[0] === "manin") { R("^the why ", "why "); R("^why (i|you|he|she|it|we|they) (didn['’]t|don['’]t|doesn['’]t|haven['’]t|hasn['’]t|aren['’]t|isn['’]t|can['’]t|won['’]t) ", "why $2 $1 "); }
  w.forEach((x, k) => {
    // du várás = sinua varten, for deg, for you
    if (x === "várás" && k) {
      const pr = P3[w[k - 1]], g = P3[w[k - 2]];
      if (pr !== undefined) {
        if (fi) R(`(?:${B}(?:minun|sinun|hänen|meidän|teidän|heidän) )?${B}takia(?:ni|si|an|nsa|mme|nne)${E}`, `${["minua", "sinua", "häntä", "meitä", "teitä", "heitä"][pr]} varten`);
        if (nb) R(`${B}(?:min|mitt|din|ditt|hans/hennes|hans|hennes|vår|vårt|deres) for${E}`, `for ${["meg", "deg", "ham/henne", "oss", "dere", "dem"][pr]}`);
        if (en) R(`${B}in (?:my|your|his/her|his|her|our|their) for${E}`, `for ${["me", "you", "him/her", "us", "you", "them"][pr]}`);
      } else if (/^N\.(Sg|Pl)\.(Gen|Acc)/.ltx(tg(k - 1))) {
        const c = /^N\.Pl/.ltx(tg(k - 1)) ? "Pl" : "Sg", n0 = F(k - 1, "Sg+Nom"), a = F(k - 1, c + "+Par");
        const co = /^(ja|dahje)$/.ltx(w[k - 2] || "") && /^N\./.ltx(tg(k - 3)), at = /^A\.|^N\.\w+\.Gen/.ltx(tg(k - 2)) && !co && g === undefined, all = w[k - 2] === "buot" || w[k - 2] === "buohkaid";
        const g3 = co ? F(k - 3, (/^N\.Pl/.ltx(tg(k - 3)) ? "Pl" : "Sg") + "+Gen") : "", p3 = co ? F(k - 3, (/^N\.Pl/.ltx(tg(k - 3)) ? "Pl" : "Sg") + "+Par") : "";
        if (!(fi && (co && !(g3 && p3) || /^A\./.ltx(tg(k - 2))))) {
          if (fi && a) R(`${B}(\\p{Ll}+?)(ni|si|nsa|nsä|mme|nne)? takia${E}`, (m, b, sf) => `${a}${g !== undefined && c === "Sg" ? ["ni", "si", /[äöy]/u.ltx(n0) || !/[aou]/u.ltx(n0) ? "nsä" : "nsa", "mme", "nne", /[äöy]/u.ltx(n0) || !/[aou]/u.ltx(n0) ? "nsä" : "nsa"][g] : ""} varten`);
          if (fi && co) R(`${B}${g3} (ja|tai) (?=${a} varten)`, `${p3} $1 `);
          if (fi && all) R(`${B}kaikkien (?=\\p{Ll}+ varten)`, "kaikkia ");
        }
        if (nb) {
          for (const d of [F(k - 1, c + "+Def"), F(k - 1, c + "+Indef")]) if (d) R(`${B}${d}s? for${E}`, `for ${d}`);
          R(`${B}(\\p{L}+(?: (?:min|mitt|mine|din|ditt|dine|hans|hennes|vår|vårt|våre|deres))?) for(?=\\s*[.!?,]|\\s*$)`, "for $1");
          if (co) R(`${B}(\\p{L}+) (og|eller) for (?=\\p{L})`, "for $1 $2 "); if (at) R(`${B}(\\p{Ll}+) for (?=\\p{Ll})`, "for $1 "); if (all) R(`${B}alle? for ${E}`.replace(E, ""), "for alle ");
          R("videregående for skole", "for videregående skole");
        }
        if (en) R(`${B}(${co ? "(?:\\p{L}+) (?:and|or) " : ""}(?:(?:my|your|his|her|our|their|the|a|an|all) )?(?:(?:young|upper secondary|school|next|Sami) )*${at ? "(?:(?!is|are|was|were|and|or)\\p{L}[\\p{L}-]+ )?" : ""}\\p{L}+) in for${E}`, "for $1");
      }
    }
    if (en && /^(munnje|dutnje|sutnje|midjiide|didjiide|sidjiide)$/.ltx(x) && k === n - 1 && /^(lea|leat|lei|ledje)$/.ltx(w[k - 1] || "")) R(`${B}(is|are|was|were) to (me|you|him|her|us|them)${E}`, "$1 for $2");
    if (/^(mus|dus|sus|mis|dis|sis)$/.ltx(w[k - 2] || "") && w[k - 1] === "lea" && x === "čoaskkis" && k === n - 1) { if (nb) R("har kjølig" + E, "fryser"); if (en) R("(have|has) (?:a )?cold" + E, (m, h) => `${h === "has" ? "is" : w[k - 2] === "mus" ? "am" : "are"} cold`); }
    if (nb && lem(k) === "báhcit" && w.includes("ruoktot")) { R(`(blir|ble) ((?:jeg|du|han|hun|vi|dere|de) )?igjen hjem${E}`, "$1 $2hjemme"); }
    if (x === "oastán" && (w[k - 1] === "mun" || !k)) { if (fi) R(`${B}ostanut${E}`, "ostan"); if (nb) R(`${B}har kjøpt${E}`, "kjøper"); }
    if (x === "stohkame" && /^(lea|lean|leat|lei|ledje|ledjen)$/.ltx(w[k - 1] || "")) { if (fi) R(`${B}pökkelöityä${E}`, "leikkimässä"); if (nb) R("(er|var) [\\[\\uE000\\uE001]*stohkk?ame[\\]\\uE000\\uE001]*", (m, v) => (v === "er" ? "leker" : "lekte")); if (en) R(`${B}roting${E}`, "playing"); }
    if (lem(k) === "guldalit" && /^V\./.ltx(tg(k)) && /^N\.(Sg|Pl)\.(Acc|Gen)/.ltx(tg(k + 1))) { if (nb) R(`${B}lytte(r|t)? (?!(?:til|på|etter|du|jeg|han|hun|vi|dere|de|også|og|heller|ikke|hva)${E})(?=\\p{L})`, "lytte$1 på "); if (en) { R(`${B}listen(s|ed|ing)? (?!to${E})(?=\\p{L})`, "listen$1 to "); R("listen(s|ed|ing)? to radio" + E, "listen$1 to the radio"); } }
    if (nb && x === "cuovkanan") R(`${B}er knuses${E}`, "er knust");
    if (x === "náitalan" && k === n - 1 && /^(leaba|leat|letne|lea|lean)$/.ltx(w[k - 1] || "")) { if (fi) R(`${B}(olen|olet|on|olemme|olette|ovat) men(?:nyt|neet) naimisiin${E}`, "$1 naimisissa"); if (en) R(`${B}(have|has) married${E}`, (m, h) => `${h === "has" ? "is" : w[k - 1] === "lean" ? "am" : "are"} married`); }
    if (x === "jábmán") { if (fi) R(`${B}(on|oli|ovat|olivat) kuolla${E}`, (m, v) => `${v} ${/t$/.ltx(v) ? "kuolleet" : "kuollut"}`); if (nb) R(`${B}(er|var) dø${E}`, "$1 død"); }
    if (fi && x === "jikŋon" && !/^(ii|ll|iii)(-|$)/.ltx(w[w.indexOf("jikŋon") + 1] || "")) R("[\\[\\uE000\\uE001]*jikŋon[\\]\\uE000\\uE001]*", "jäätynyt"), R("ovat jäätynyt" + E, "ovat jäätyneet");
    if (/^čeah?p(pi|es|pit)$/.ltx(x) && tg(k + 1) === "V.Inf") { if (fi) R("taitava (\\p{Ll}+)", (m, v) => { const f = sentMaan(v); return f ? `taitava ${f}` : m; }); if (en) R("good at to (?=\\p{Ll}+ing)", "good at "); }
    // mu sivva = min skyld, my fault
    if (x === "sivva" && P3[w[k - 1]] !== undefined && /^(lea|leat|lei|lean)$/.ltx(w[k - 2] || "") && k === n - 1) { const q = P3[w[k - 1]]; if (nb) R(`${B}grunnen (?:min|din|hans/hennes|hans|hennes|vår|deres)${E}`, `${["min", "din", "hans/hennes", "vår", "deres", "deres"][q]} skyld`); if (en) R(`${B}(my|your|his/her|his|her|our|their) (?:reason|cause)${E}`, "$1 fault"); }
    if (/^šálloš(an|at|a|it)$/.ltx(x) && n <= 3) { if (fi && x === "šállošan") R(`${B}säälin${E}`, "olen pahoillani"); if (en && x === "šállošan") R("^I pity" + E, "I am sorry"); }
    // in leat vuos borran = I haven't eaten yet
    if (en && x === "vuos" && /^(leat|lean)$/.ltx(w[k - 1] || "") && tg(k + 1) === "V.PrfPrc" && k + 1 === n - 1) R("((?:have|has|had)n['’]t) first (\\p{Ll}+)", "$1 $2 yet");
    if (x === "orru" && w[k + 1] === "leamen") {
      if (w[k + 2] === "nu" && w[k + 3] === "ahte") { if (fi) R("vaikuttaa olevan joten ", "näyttää siltä, että "); if (nb) R("det ser ut til å være slik at ", "det ser ut til at "); if (en) R("it seems to be so that ", "it seems that "); }
      else if (w[k + 2] === "váiban") { if (nb) R("være blitt trøtt", "være trøtt"); if (en) R("to be to become tired", "to be tired"); }
    }
    if (en && x === "suhttan") R("angry to (me|you|him|her|us|them)" + E, "angry with $1");
    // Mu bárdni lea vihtta jagi = on viisi vuotta vanha
    if (x === "jagi" && k === n - 1 && k >= 3 && /^(lea|lean|leat|lei)$/.ltx(w[k - 2] || "") && (/^(mun|don|son)$/.ltx(w[k - 3]) || /^(bárdni|nieida|mánná|oabbá|viellja|áddjá|áhkku|áhčči|eadni|beana|bussá)$/.ltx(lem(k - 3) || w[k - 3]))) { if (fi) R("vuotta(?=\\s*[.!?]*\\s*$)", "vuotta vanha"); if (nb) R(`${B}år(?=\\s*[.!?]*\\s*$)`, "år gammel"); if (en) R("years?(?=\\s*[.!?]*\\s*$)", (m) => `${m} old`); }
    // Eahkedis mii geahčat TV = me katsomme, ser vi
    if (x === "mii" && k === 1 && /^(eahkedis|iđđes|iđđedis|odne|ihttin|ikte|dál|dalle|geassit|dálvit|čakčat|giđđat|vahkkoloahpas)$/.ltx(w[0]) && /[aiue]t$/.ltx(w[2] || "") && /^V\./.ltx(tg(2)) && w[2] !== "leat") { if (fi) R(`${B}mikä (\\p{Ll}*[aeiouyäö])t${E}`, "me $1mme"); if (nb) R(`${B}hva (\\p{Ll}+)${E}`, "$1 vi"); }
    if (nb && x === "livččen" && w[k - 1] === "jus") R("hvis hadde ", "hvis jeg hadde ");
  });
  // Mii borat bierggu = Me syömme (ei mikä)
  if (fi && w[0] === "mii" && /[aiue]t$/.ltx(w[1] || "") && /^V\./.ltx(tg(1)) && w[1] !== "leat") R("^mikä (\\p{Ll}*[aeiouyäö])t(?!\\p{L})", "me $1mme");
  // Ihttin mus lea riegádanbeaivi = I morgen har jeg bursdag
  if (nb && k0(w) > 0) {
    R("^(.{2,30}?) hos (?:meg|deg|ham/henne|ham|henne|oss|dere|dem) (er|var) det (ikke )?", (m, t, v, e) => `${t} ${v === "er" ? "har" : "hadde"} ${["jeg", "du", "han/hun", "vi", "dere", "de"][{ mus: 0, dus: 1, sus: 2, mis: 3, dis: 4, sis: 5 }[w[k0(w)]]]} ${e || ""}`);
    R("(har|hadde) (jeg|du|han/hun|vi|dere|de) hast" + E, "$1 $2 det travelt");
  }
  if (w[0] === "ándagassii") { if (nb) { R("^unnskyldning" + E, "unnskyld"); R("^unnskyld (?:da|når) ", "unnskyld at "); } if (en) R("^sorry when ", "sorry that "); if (fi) R("^anteeksi kun ", "anteeksi, että "); }
  if (nb) { R("^hvor mye (dette|det) koster", "hvor mye koster $1"); R(`${B}(han|hun|de) \\1${E}`, "$1"); }
  if (en) R(`${B}(potato|tomato)s${E}`, "$1es");
  if (nb) R("^((?:i|om) \\p{L}+) (er|var) ((?:veldig |ganske |svært )?(?:kaldt|varmt|mørkt|lyst)(?=\\s*[.!?]*\\s*$))", "$1 $2 det $3");
  if (en) R(`${B}(left|leave|leaves) from together${E}`, "$1 together");
  if (nb && w.includes("gáfe")) R(`${B}kaffebønner${E}`, "kaffe");
  if (nb && /^ollugo diibmu lea$/.ltx(w.join(" "))) R("^hva er timen", "hva er klokka");
  // Atte munnje dan girjji = Anna minulle se kirja (käskyn objekti nominatiivissa myös se-sanassa); Ale váldde dan girjji = Älä ota sitä kirjaa (B170-391)
  if (fi && w.includes("dan")) {
    const reg = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), neg = w.some((x) => /^([aá]le|[aá]llet|[aá]lli|in|it|ii|eat|ehpet|eai)$/.test(x)), imp = !neg && /^V\.I\./.test(tg(0));
    const d = w.indexOf("dan");
    for (let j = d + 1; j < Math.min(n, d + 3); j++) {
      if (j === d + 2 && !/^A(?:\.|$)/.test(tg(d + 1))) break;  // dan girjji namma = sen kirjan nimi
      if (j === d + 1 && j + 1 < n && /^A(?:\.|$)/.test(tg(j)) && !/[.,;:!?]/.test(pun(j))) continue;
      const nom = F(j, "Sg+Nom"), par = F(j, "Sg+Par");
      if (imp && nom && nom !== F(j, "Sg+Gen")) R(`${B}sen (?=${j === d + 2 ? "\\p{L}+ " : ""}${reg(nom)}${E})`, "se ");
      if ((neg || imp) && par) R(`${B}sen (?=${reg(par)}${E})`, "sitä ");
      if (neg && nom && par && j === d + 2 && F(j - 1, "Sg+Par")) R(`${B}sen (?:\\p{L}+ ${reg(nom)}|${reg(F(j - 1, "Sg+Par"))} ${reg(par)})${E}`, `sitä ${F(j - 1, "Sg+Par")} ${par}`);
    }
  }
  return text;
}
function sentPikku(text) {
  const K = sent?.toks || [], L = settings.lang; if (settings.ocrFrom !== "sme" || !K.length || !/^(fin|nob|eng)$/.ltx(L)) return text;
  const w = K.map((t) => String(t.clean || "").toLowerCase()), stop = (t) => /[.!?;:,]/.ltx(t?.punct || ""), B = "(?<!\\p{L})", E = "(?!\\p{L})";
  const N = (k, c = "Nom|Acc|Gen") => { const t = K[k]; if (!t) return false; if (t.tg) return new RegExp(`^N\\.(Sg|Pl)\\.(${c})`).ltx(t.tg); return t.ctx?.pos === "N" && (t.ctx.tags || []).some((x) => new RegExp(`^(Sg|Pl)\\+(${c})$`).ltx(x)); };
  const sg = (k) => N(k) && (K[k].tg ? /^N\.Sg/.ltx(K[k].tg) : /^Sg/.ltx((K[k].ctx?.tags || [])[0] || "")), A = (k) => /^A\.Attr/.ltx(K[k]?.tg || "") || !K[k]?.tg && (K[k]?.ctx?.tags || []).includes("Attr"), lem = (k) => K[k]?.ctx?.lemma || K[k]?.lemma || (K[k]?.tg ? senNounLemma(K[k]) : "") || "";
  const f1 = (k, c) => { const x = K[k]?.ctx?.f?.[c]; return String((Array.isArray(x) ? x[0] : x) || "").split(/ ?\/ ?/)[0]; }, neu = (k) => /et$/.ltx(f1(k, "Sg+Def"));
  const R = (re, to) => { text = text.lrp(new RegExp(B + re, "iu"), (...a) => { const s = typeof to === "function" ? to(...a) : to.lrp(/\$(\d)/g, (m, d) => a[+d] || ""); return /^\p{Lu}/u.ltx(a[0]) ? s.charAt(0).toUpperCase() + s.slice(1) : s; }); };
  const an = (x) => (/^[aeiou]/i.ltx(x) && !/^(uni|eu|one\b)/i.ltx(x) ? "an" : /^(unin|unim)/i.ltx(x) ? "an" : "a"), mass = (n) => SEN_MASS.test(n) && !/^(church|school|town|glass|bed)$/.ltx(n) || /s$/.ltx(n) && !/(ss|us)$/.ltx(n) || /^(hair|fur|feet|teeth|men|women|children|people|mice|lice)$/.ltx(n);
  const LOC = /^(mus|dus|sus|mis|dis|sis)$/, NUM = /^(guokte|golbma|njeallje|vihtta|guhtta|čieža|gávcci|ovcci|logi|[2-9]|\d\d)$/;
  const pair = (a, b) => { for (let k = 0; k < K.length - 1; k++) if (a(k) && !stop(K[k]) && b(k + 1)) return k; return -1; };
  let k;
  // bávččas juolgi = kipeä jalka, et vondt bein, a sore foot (bávččas on myös kipu)
  if ((k = pair((i) => w[i] === "bávččas", (i) => N(i))) >= 0) {
    if (L === "fin") R("kipu (?=\\p{Ll})", "kipeä ");
    else if (L === "eng" && /^mu$/.ltx(w[k - 1] || "")) R("(?:me|my) (?:a |the )?pain (\\p{Ll}+)", "my sore $1");
    else if (L === "eng") R("(?:a |the )?pain (\\p{Ll}+)", (m, n) => (/^(me|a) /i.ltx(m) || !/^(my|your|his|her|our|their)$/i.ltx(text.split(/\s+/)[0]) ? "a " : "") + "sore " + n);
    else if (f1(k + 1, "Sg+Def") && sg(k + 1)) R("(har|hadde) (?:en |et )?(?:smerte|vondt|vond) (\\p{Ll}+)" + E, (m, v, n) => `${v} ${neu(k + 1) ? "et vondt" : "en vond"} ${n}`);
  }
  // ballán guovžžas = pelästynyt karhusta, blitt redd for bjørnen, scared of the bear
  if (w.includes("ballán") && K.some((t, i) => N(i, "Loc"))) {
    if (L === "fin") R("pelästynyt (\\p{L}+)ss([aä])" + E, "pelästynyt $1st$2");
    else if (L === "nob") { R("(?:har|er) (?:på|i|fra|hos) (\\p{L}+) blitt redd" + E, "har blitt redd for $1"); R("(?:har|er) blitt redd (?:på|i|fra|hos) ", "har blitt redd for "); }
    else { R("(has|have|had) (?:in|from|on|at) ((?:the |a )?\\p{L}+) become scared" + E, "$1 become scared of $2"); R("become scared (?:in|from|on|at) ", "become scared of "); }
  }
  // Mun gehččen ođđasiid = I looked at the news, ei something new (B170-135)
  if (L === "eng" && w.includes("ođđasiid")) R("(look(?:ed|s|ing)? at|watch(?:ed|es|ing)?|read(?:s|ing)?|listen(?:ed|s|ing)? to|hear(?:d|s|ing)?|saw|see[sn]?|seeing) something new" + E, "$1 the news");
  // Máhtes lea buohcci mánná = Máhtte has a sick child
  if ((k = pair((i) => w[i] === "buohcci", (i) => N(i) && !/\.Pl\./.ltx(K[i].tg || ""))) >= 0) {
    if (L === "eng") R("(has|have|had) (sick|ill|patient) (\\p{Ll}+)" + E, "$1 a sick $3"); else if (L === "nob") R("(har|hadde) (syk\\p{Ll}*) (\\p{Ll}+)" + E, (m, v, x, n) => (x === "syke" ? m : `${v} ${x === "sykt" ? "et" : "en"} ${x} ${n}`));
  }
  // Bireha vieljas lea biila = Biret's brother has a car; Bireha gávpogis lea skuvla = In Biret's town there is a school
  if (L !== "fin" && /^(lea|leat|lei|ledje)$/.ltx(w[2] || "") && w.length > 3 && K[1]?.lemma && !stop(K[0]) && !stop(K[1]) && /s$/.ltx(w[1]) && /^\p{Lu}/u.ltx(K[0].lemma || "") && N(1, "Loc")) {
    const own = /^(viellja|oabbá|eadni|áhčči|mánná|bárdni|nieida|ustit|isit|eamit|áddjá|áhkku|siessá|eahki|čeahci|muoŧŧá|goaski|vielbealli|oambealli|ránnjá|oahpaheaddji|beana|bussá)$/.ltx(K[1].lemma), past = /^le(i|dje)$/.ltx(w[2]);
    if (L === "eng") R("(\\p{Lu}[\\p{L}-]*['’]s \\p{Ll}+) (?:there )?(is|are|was|were) ", (m, x, v) => (own ? `${x} ${past ? "had" : "has"} ` : `In ${x} there ${v} `));
    else R("(\\p{Lu}[\\p{L}-]*(?:s|') \\p{Ll}+) (er|var) ", (m, x, v) => (own ? `${x} ${past ? "hadde" : "har"} ` : `I ${x} ${v} det `));
  }
  // buohcci vuoigatvuođat = potilaan oikeudet
  if ((k = pair((i) => w[i] === "buohcci", (i) => /^vuoigatvuo/.ltx(w[i]))) >= 0) {
    if (L === "fin") R("(?:kipe|saira)\\p{L}+ (?=oike)", "potilaan "); else if (L === "nob") R("syke? (?=rettighet)", "pasientens "); else R("(?:sick|ill) (?=rights?)", "patient's ");
  }
  // eará biila = another car, en annen bil
  if (L !== "fin" && (k = pair((i) => w[i] === "eará", (i) => sg(i) && N(i, "Nom|Acc"))) >= 0 && !/^(earret|áibbas|oalle|hui|measta|maid|gii|mii|juoga|mihkkege|buot|juohke)$/.ltx(w[k - 1] || "") && !(N(k + 2) && !stop(K[k + 1]))) {  // earret eará = blant annet
    if (L === "eng") R("(?<!\\b(?:the|my|your|his|her|our|their|an|no|any|some|each|every|all|many|one|or|'s) )other (\\p{Ll}+)" + E, (m, n) => (mass(n) ? m : `another ${n}`));
    else if (f1(k + 1, "Sg+Def")) R("(?<!(?:^|[^\\p{L}])(?:en|et|ei|noe|noen|ingen|den|det|min|mitt|din|ditt|hans|hennes|vår|vårt|deres|hver|hvert|eller) )(?:annen|annet|andre) (\\p{Ll}+)" + E, (m, n) => (n === f1(k + 1, "Sg+Indef").toLowerCase() ? `${neu(k + 1) ? "et annet" : "en annen"} ${n}` : m));
  }
  // dan guokte beatnaga = ne kaksi koiraa, de to hundene, those two dogs
  if ((k = pair((i) => /^(dan|dán|dat|dát)$/.ltx(w[i]), (i) => NUM.test(w[i]))) >= 0 && N(k + 2) && !stop(K[k + 1])) {
    const near = /^dá/.ltx(w[k]);
    if (L === "fin") R(`(?:se|sen|tämä|tämän|ne|nämä) (?=${String(K[k + 1].opts?.[0] || "kaksi").split(" ")[0]}${E})`, near ? "nämä " : "ne ");
    else if (L === "eng") R("(?:it|this|that) (?=(?:two|three|four|five|six|seven|eight|nine|ten|\\d+) )", near ? "these " : "those ");
    else R("(?:den|det|dette|denne|de|disse) (to|tre|fire|fem|seks|sju|åtte|ni|ti|\\d+) (\\p{Ll}+)" + E, (m, n, x) => `${near ? "disse" : "de"} ${n} ${x === f1(k + 2, "Pl+Indef").toLowerCase() && f1(k + 2, "Pl+Def") || x}`);
  }
  // stuorra goiku ilman omistajaa = kuivuus (Dán jagi lei stuorra goiku); omistajan kanssa jano
  if (pair((i) => w[i] === "stuorra", (i) => w[i] === "goiku") >= 0 && w.some((x) => /^(lea|lei)$/.ltx(x)) && !w.some((x) => LOC.test(x)) && !K.some((t, i) => senOwner(K, i))) { if (L === "fin") R("(?:iso|suuri) jano" + E, "suuri kuivuus"); else if (L === "nob") R("(?:en )?stor tørst" + E, "stor tørke"); }
  // Mánás lea stuorra goiku = The child is very thirsty
  else if (L !== "fin" && w.includes("stuorra") && w[w.length - 1] === "goiku") { if (L === "eng") { R("(has|had) a (?:large|big|great) (?:drought|thirst)" + E, (m, v) => (/^had/i.ltx(v) ? "was" : "is") + " very thirsty"); R("have a (?:large|big|great) (?:drought|thirst)" + E, "are very thirsty"); } else R("(har|hadde) (?:en )?stor tørst" + E, (m, v) => (/^had/i.ltx(v) ? "var" : "er") + " veldig tørst"); }
  // Unna mánná lauseen alussa = pieni lapsi (Unna on myös nimi)
  if (w[0] === "unna" && !stop(K[0]) && /^(mánná|mánáš|gánda|beana|bussá|viessu|biila|girji|loddi)$/.ltx(w[1])) {
    if (L === "fin") R("^Unnan ", "Pieni "); else if (L === "eng") R("^Unna's ", "The small "); else if (f1(1, "Sg+Def")) R("^Unnas \\p{Ll}+", () => `${neu(1) ? "Det" : "Den"} lille ${f1(1, "Sg+Def")}`);
  }
  // čivga yksin = pentu, ei lapsi
  if (L === "eng" && w.some((x) => /^čivg/.ltx(x)) && !w.some((x) => /^m[aá]n(ná|á)/.ltx(x))) { R("children" + E, "pups"); R("child" + E, "pup"); }
  // juhkat lásas = juoda lasista
  if (w.includes("lásas") && w.some((x) => /^(juhkat|jugan|juhká|jugat|jugai|juhken|juhket)$/.ltx(x))) { if (L === "fin") R("lasissa" + E, "lasista"); else if (L === "eng") R("in (?:a |the )?glass" + E, "from a glass"); else R("i (?:et )?glasset?" + E, "av glasset"); }
  if (L === "eng") {
    text = text.lrp(/(?<!\p{L})([Ss])cissorses(?!\p{L})/gu, "$1cissors");
    if (w.includes("nealgi") && w.includes("goiku")) { R("hungry and (?:a )?(?:drought|thirst)" + E, "hungry and thirsty"); R("thirsty and (?:a )?hunger" + E, "thirsty and hungry"); }
    if (w.some((x) => /^(vánhen|váhnen)$/.ltx(x))) R("(?:a |the )?(?:(\\p{Ll}+) )?one of the two parents" + E, (m, a) => { const d = /^(the|a)$/i.ltx(a || "") ? "" : a; return /^(either|neither|both|each)$/.ltx(d) ? m : d && !/^(is|are|was|has|have|had)$/.ltx(d) ? `${an(d)} ${d} parent` : `${d ? d + " " : ""}a parent`; });
    if (w.some((x) => /^skávž/.ltx(x))) { const g = w.some((x) => /^guhk/.ltx(x)); R("(?:a )?(?:long )+beards?" + E, g ? "a long beard" : "a beard"); }
    // Máhtes lea ođđa biila = Máhtte has a new car; Kárášjogas lea girku = Karasjok has a church
    const o = K.map((t, i) => senOwner(K, i)).find((x) => x && !x.pr && x.name);
    if (o && !o.q) { const H = /^le(i|dj)/.ltx(w[o.v]) ? "had" : "has";
      if (o.neg) R("^(?:(\\p{Lu}\\p{L}+) )?in (\\p{Lu}\\p{L}+) (?:is|are|was|were)(?:n't| not) (?:a |an )?(\\p{Ll}+)" + E, (m, p, n, x) => `${p ? p + " " : ""}${n} ${/^lean$/.ltx(w[o.v]) ? "didn't" : "doesn't"} have ${mass(x) ? x : `${an(x)} ${x}`}`);
      else R("^(?:(\\p{Lu}\\p{L}+) )?in (\\p{Lu}\\p{L}+) (?:is|are|was|were) ", (m, p, n) => `${p ? p + " " : ""}${n} ${H} `); }
    else if (/s$/.ltx(w[0]) && !/^(jus|gos|das|dás|dás|mus|dus|sus|mis|dis|sis)$/.ltx(w[0]) && /^\p{Lu}/u.ltx(K[0].clean || "") && /^(lea|lei)$/.ltx(w[1] || "")) {
      R("^(\\p{Lu}\\p{L}+) there (is|was) (?=an? )", "In $1 there $2 ");
      if (K.length === 3 && N(2, "Nom") && sg(2)) R("^(\\p{Lu}\\p{L}+) (has|had) (\\p{Ll}+)(?=[.!]?$)", (m, p, v, n) => (mass(n) ? m : `${p} ${v} ${/^uni/.ltx(n) ? "a" : an(n)} ${n}`));
    }
    // Ođđa biila lea ruoksat = The new car is red
    if (K.length <= 6 && A(0) && !stop(K[0]) && N(1, "Nom") && sg(1) && !stop(K[1]) && /^(V|L)\./.ltx(K[2]?.tg || "") && !/^(eará|boahtte|mannan|iešguđet|seamma|vuosttaš|maŋimuš)$/.ltx(w[0]))
      R("^(\\p{Lu}\\p{Ll}+) (\\p{Ll}+) (?=\\p{Ll})", (m, a, n) => (/^(The|A|An|My|Your|His|Her|Our|Their|This|That|These|Those|Some|All|Every|Each|Many|Much|Next|Last|Other|Another|In|On|At|There|It|He|She|We|You|They|I|To|For|From|With)$/i.ltx(a) || mass(n) || a.toLowerCase() !== String(K[0].opts?.[0] || "").toLowerCase() ? m : `The ${/^(Sámi|Finnish|Norwegian|Swedish|English|Russian|German)$/.ltx(a) ? a : a.toLowerCase()} ${n} `));
    // Lea eahpevirggálaš čoahkkin = It is an unofficial meeting
    if (/^(lea|lei)$/.ltx(w[0]) && A(1) && N(2, "Nom") && sg(2) && K.length === 3) R("^(it|there) (is|was) (\\p{Ll}+) (\\p{Ll}+)(?=[.!]?$)", (m, s, v, a, n) => (mass(n) || /^(a|an|the)$/.ltx(a) ? m : `${s} ${v} ${an(a)} ${a} ${n}`));
  }
  if (L === "fin" && w.some((x) => /^skárri/.ltx(x))) R("saksien kanssa" + E, "saksilla");
  if (L === "fin" && w.some((x) => /^skávžžát$/.ltx(x))) R("pitkät parrat" + E, "pitkä parta");
  if (L === "nob") {
    if (w.some((x) => /^skávž/.ltx(x))) { R("helskjegg" + E, "skjegg"); R("lange skjegg" + E, "langt skjegg"); }
    if (w.some((x) => /^eall(i|is|iin|it|iid)$/.ltx(x))) R("(?:et )?levende vesen" + E, w.includes("eallis") ? "dyret" : "dyr");
    // Eallis lea namma = Dyret har navn; Su vieljas lea biila = Broren hans har bil
    const j = K.findIndex((t, i) => { const o = senOwner(K, i); return o && !o.pr; }), o = j >= 0 && senOwner(K, j), H = o && (/^le(i|dj)/.ltx(w[o.v]) ? "hadde" : "har");
    if (o && lem(j) === "ealli") { if (o.q) R("(?:er|var) det (?:et |en )?(\\p{Ll}+) dyret" + E, `${H} dyret $1`); else R("^(?:på |i )?dyret (?:er|var) det ", `dyret ${H} `); }
    if (o && w[0] === "su" && j === 1) R("^(?:i|på|hos|fra) (\\p{L}+) (?:sin|hans|hennes|hans\\/hennes) (?:er|var) (?:det )?", `$1 hans ${H} `);
    // Mus lea buohcci mánná = Jeg har et sykt barn: yksi laskettava asia saa artikkelin
    if (LOC.test(w[0]) && /^(lea|lei)$/.ltx(w[1] || "") && (A(2) || K[2]?.ctx?.pos === "A") && sg(3) && N(3, "Nom") && K.length === 4 && (K[3].ctx?.human || SEN_ANIMAL.test(lem(3)) || /^(viellja|oabbá|vánhen|váhnen|juolgi|giehta|čalbmi|beallji|bátni|oaivi|čoavji|biila|viessu|girji|fanas|sihkkel|ustit|mánná)$/.ltx(lem(3))) && f1(3, "Sg+Def"))
      R("(har|hadde) (?!(?:en|et|ei|ikke|den|det) )(\\p{Ll}+) (\\p{Ll}+)(?=[.!]?$)", (m, v, a, n) => (n === f1(3, "Sg+Indef").toLowerCase() ? `${v} ${neu(3) ? "et" : "en"} ${a} ${n}` : m));
  }
  return text;
}
function senTail(toks, lang, cur, set) {
  const L = { eng: 0, nob: 1, fin: 2 }[lang], low = (t) => String(t?.clean || "").toLowerCase(), stop = (t) => /[,.;:!?]/.ltx(String(t?.punct || "")), lem = (t) => String(t?.ctx?.lemma || t?.lemma || (t?.tg ? senNounLemma(t) : "") || ""),
    tags = (t) => { if (!t) return []; const x = t.ctx?.tags; if (x?.length) return x; try { return senTags(t)?.tags || []; } catch (e) { return []; } }, names = new Set(toks.filter((t) => t.name && /^\p{Lu}/u.ltx(t.clean || "")));
  const up = (i, x) => (i === 0 && x ? x.charAt(0).toUpperCase() + x.slice(1) : x), q = /\?/.ltx(String(toks[toks.length - 1]?.punct || ""));
  const put = (t, x) => { set(t, x); if (t.swapPrev) t.swapPrev = false; };
  const human = (t) => !!t?.ctx?.human || typeof NBL_HUMAN !== "undefined" && NBL_HUMAN.test(lem(t));
  const isN = (t) => t?.ctx?.pos === "N" || /^N\./.ltx(t?.tg || "") || !!t?.lemma && !t.tg && !t.ctx && !tags(t).length;
  // Omistusliite ennen postpositiota: eadnán = my mother, áhčis luhtte = with his father (lokatiivi ei käy luhtte-sanan eteen)
  const px = (t) => /PxSg1|PxSg2|PxSg3/.lex(tags(t).join())?.[0] || (names.has(t) || !lem(t) || low(t) === lem(t).toLowerCase() ? "" : tags(t).length ? (tags(t).every((x) => x === "Sg+Loc") && human(t) ? "PxSg3" : "") : { __proto__: null, n: "PxSg1", t: "PxSg2", s: "PxSg3" }[low(t).slice(-1)] || "");
  toks.forEach((t, i) => {
    const w = low(t), p = toks[i - 1], b = toks[i - 2], n = toks[i + 1], c = cur(t);
    if (t.fixed) return;
    // dán jagi áigi = tämän vuoden aikana
    if (w === "áigi" && low(b) === "dán" && SEN_DURING[low(p)] && !stop(b) && !stop(p) && cur(t)) {
      const x = up(i - 2, SEN_DURING[low(p)][L]).split(" "); put(t, x.pop()); put(p, x.pop()); put(b, x.join(" "));
      if (lang === "nob" && i === 2 && !q && !stop(t)) {  // I løpet av dette året var jeg her
        const v = toks[4], m = /^(\p{Ll}+)( .*)?$/u.lex(cur(v)); if (/^PP\.Nom/.ltx(n?.tg || "") && !stop(n) && /^[VL]\.(Prs|Prt)/.ltx(v?.tg || "") && m && cur(n)) { set(n, `${m[1]} ${cur(n)}`); set(v, (m[2] || "").trim()); }
      }
      return;
    }
    // eadnán / mu eatni / Bireha luhtte, lusa: with my mother, hos moren min; boahtit + luhtte = to, til, luokse
    if (/^(luhtte|lusa)$/.ltx(w) && p && !stop(p) && (isN(p) || names.has(p)) && (cur(p) || names.has(p))) {
      const dir = senLuhtte(toks, i, lem, low), mo = dir === "to";
      if (lang === "eng" && (/^(with|to|at|in)$/.ltx(c) || !c)) {
        const pr = mo ? "to" : dir === "from" ? "from" : dir === "visit" ? "" : "with", own = b && !stop(b) && /^(my|your|his|her|our|their|the|a)( own)?$/.ltx(cur(b)) ? b : null, P = px(p) && { __proto__: null, PxSg1: "my ", PxSg2: "your ", PxSg3: "his/her " }[px(p)];
        const x = cur(p).lrp(/^(?:in|to|from|on) (?=the |my |his )/, "").lrp(/^(?:the|a) (?=\p{L}+$)/u, P || "$&");
        put(t, ""); if (own) { set(own, `${pr} ${cur(own)}`.trim()); if (/^(to|with|from|in|at) /.ltx(cur(p)) || /^the /.ltx(cur(p))) set(p, x.lrp(/^(the|a|an) /, "")); } else set(p, `${pr} ${P && !x.startsWith(P) ? P + x : x}`.trim());
      } else if (lang === "nob" && !names.has(p) && (/^(til|hos|fra)$/.ltx(c) || t.swapPrev)) {
        const pr = mo ? "til" : dir === "from" ? "fra" : "hos", ow = b && !stop(b) && /^(min|din|hans|hennes|vår|deres|sin)( egen)?$/.lex(cur(b)), x = cur(p).lrp(/^(?:i|på|til|fra|hos) /, "");
        if (ow) { set(b, ""); const df = p.ctx?.f?.["Sg+Indef"], id = Array.isArray(df) ? df[0] : df;
          put(p, ow[2] && id ? `${pr} ${ow[1]} egen ${id}` : `${pr} ${x} ${ow[1]}`); put(t, ""); } else if (!t.swapPrev || px(p)) { put(p, `${pr} ${x}${px(p) === "PxSg3" && !/ (sin|hans|hennes)$/.ltx(x) ? (toks.slice(0, i).some((x) => /^(mun|don|mii|dii|moai|doai)$/.ltx(low(x))) ? " hans/hennes" : " sin") : ""}`); put(t, ""); }
      } else if (lang === "fin" && /^(luona|luokse|luota)$/.ltx(c)) {
        set(t, mo ? "luokse" : dir === "from" ? "luota" : "luona");
        if (px(p) === "PxSg3" && /(ss|st)[aä]$/.ltx(cur(p))) { const g = p.ctx?.f?.["Sg+Gen"]; const h = Array.isArray(g) ? g[0] : g; if (h) set(p, `${h.lrp(/n$/, "")}nsa`.lrp(/nsa$/, SEN_VOWEL(h.lrp(/n$/, "")) === "a" ? "nsa" : "nsä")); }
      }
    }
    // mu luhtte = from me, with me, luotani; Bireha luhtte lauseen alussa: Fra Biret
    if (/^(luhtte|lusa)$/.ltx(w) && p && !stop(p) && !t.fixed) {
      const dir = senLuhtte(toks, i, lem, low);
      if (lang === "eng" && /^(me|you|him|her|him\/her|us|them)$/i.ltx(cur(p)) && /^(with|to|at|from)$/.ltx(c)) { const pr = { __proto__: null, to: "to", from: "from", at: "with", visit: "" }[dir]; set(p, up(i - 1, `${pr} ${cur(p).toLowerCase()}`.trim())); set(t, ""); }
      if (lang === "fin" && dir === "from" && /^luona(ni|si|an|mme|nne)$/.ltx(c)) set(t, c.lrp(/^luona/, "luota"));
      if (lang === "fin" && dir === "to" && w === "luhtte" && /^luona(ni|si|an|mme|nne)$/.ltx(c)) set(t, c.lrp(/^luona(.*)$/, (m, s) => `luokse${s === "an" ? "en" : s}`));
      if (lang === "nob" && /^hos /i.ltx(cur(p)) && dir !== "at" && dir !== "visit") set(p, cur(p).lrp(/^hos/i, (m) => (m[0] === "H" ? "Fra" : "fra")).lrp(/^(f)ra/i, (m) => (dir === "to" ? (m[0] === "F" ? "Til" : "til") : m)));
    }
    // Dán jagi áigi lean leamaš dáppe = … I have been here (tekijä puuttui; B170-029)
    if (lang === "eng" && /^(lean|leat|leimmet|ledjen|leimme)$/.ltx(w) && i && /áigi$/.ltx(low(p)) && !toks.some((x) => /Nom/.ltx(x.tg || "") && x !== t) && /^(have|am|was|had)( |$)/.ltx(c)) { const s = { __proto__: null, lean: "I", ledjen: "I", leimmet: "we", leimme: "we" }[w]; if (s) set(t, `${s} ${c}`); }
    // Guhte lea du biila? = Which is your car? / Hvilken … / Mikä … (ihmisestä Who, Hvem, Kuka)
    if (i === 0 && q && w === "guhte" && /^(lea|lei)$/.ltx(low(n))) {
      const o = toks.slice(2).find((x) => isN(x)), hu = !o || human(o);
      if (lang === "eng" && !hu) set(t, c.lrp(/^who\b/i, i ? "which" : "Which"));
      if (lang === "nob" && !hu) set(t, c.lrp(/^hvem\b/i, /(et|huset)( (?:mitt|ditt|sitt|vårt))?$/.ltx(cur(o)) ? "Hvilket" : "Hvilken"));
      if (lang === "fin") set(t, c.lrp(/^(joka|kuka)\b/i, hu ? "Kuka" : "Mikä"));
    }
    // diibmu 9 rájes diibmu 17 rádjái
    if (lang === "fin" && /^(rájes|rádjái)$/.ltx(w) && toks.slice(Math.max(0, i - 3), i).some((x) => low(x) === "diibmu") && /^(asti|johonkin saakka|lähtien)$/.ltx(c)) set(t, w === "rájes" ? "alkaen" : "asti");
    if (lang === "eng" && i === 0 && w === "diibmu" && /^The hour$/.ltx(c) && /^from \d/.ltx(cur(n))) { set(t, ""); set(n, up(0, cur(n))); }
    // dassážii go = until, til, kunnes
    if (w === "go" && low(p) === "dassážii" && lang !== "fin") { set(p, up(i - 1, lang === "eng" ? "until" : "til")); set(t, c.lrp(/^(when|da|når) ?/, "")); }
    if (lang === "eng" && /^(until|til)\b/.ltx(cur(n)) && !stop(t) && / for$/.ltx(c)) set(t, c.lrp(/ for$/, ""));
    if (lang === "eng" && w === "eahkeda" && / for$/.ltx(cur(p))) set(p, cur(p).lrp(/ for$/, ""));
    // bussebissehat = bus stop (oli "bag to stop")
    if (lang === "eng" && /^bussebisse(hat|hahkii|hagas|haga|hagat|hagaid|hagain)$/.ltx(w)) set(t, up(i, { __proto__: null, hahkii: "to the bus stop", hagas: "at the bus stop", hagat: "the bus stops", hagaid: "the bus stops", hagain: "at the bus stops" }[w.slice(10)] || "the bus stop").lrp(/^the /, (m) => (/^A\./.ltx(p?.tg || "") && !stop(p) || /^(lagamus|vuosttas|boahtte|ođđa|boares)$/.ltx(low(p)) ? "" : m)));
    // guldalit + nimi: listened to Biret, lyttet til Biret
    if (lem(t) === "guldalit" && names.has(n) && !stop(t)) { if (lang === "eng" && /\blisten(ed|s|ing)?$/.ltx(c)) set(t, `${c} to`); if (lang === "nob" && !/ til$/.ltx(c)) set(t, `${c} til`); }
    if (lang === "eng" && lem(p) === "guldalit" && /^\p{Ll}+$/u.ltx(c) && isN(t) && human(t) && /Acc/.ltx(tags(t).join() + (t.tg || "")) && !/Pl/.ltx(t.tg || tags(t)[0] || "") && / to$/.ltx(cur(p))) set(t, `the ${c}`);
    // vuordit + nimi: wait for Máhtte, venter på Máhtte; nimi omistajana: Birets bil
    if (lem(t) === "vuordit" && names.has(n) && !stop(t)) { if (lang === "eng" && /\bwait(ed|s|ing)?$/.ltx(c)) set(t, `${c} for`); if (lang === "nob" && /^vent(e|er|et)$/.ltx(c)) set(t, `${c} på`); }
    if (lang === "nob" && names.has(t) && isN(n) && !stop(t) && lem(t) && low(t) !== lem(t).toLowerCase() && /Gen/.ltx(tags(t).join()) && !/Loc|Ill|Com/.ltx(tags(t).join()) && cur(n) && lauseNameId(lem(t))) { t.name = false; t.unknown = false; set(t, lem(t) + (/[sxz]$/.ltx(lem(t)) ? "'" : "s")); }
    // Birehis lea biila = Biret has a car, Biret har en bil; ožžon girjji Birehis = from Biret; oidnen Bireha biilla = Biret's car
    if (names.has(t) && lem(t) && low(t) !== lem(t).toLowerCase() && lauseNameId(lem(t)) && lang !== "fin") {
      const T = tags(t).join(), nm = lem(t), en = lang === "eng";
      if (en && /Gen/.ltx(T) && !/Loc|Ill|Com/.ltx(T) && isN(n) && !(/^N\.Sg\.Loc/.ltx(n.tg || "") && /^(oaidnit|gullat|dovdat|deaivat|veahkehit)$/.ltx(lem(p))) && !stop(t) && /^\p{Lu}[\p{L}-]*$/u.ltx(c)) { t.name = false; set(t, `${c}'s`); set(n, cur(n).lrp(/^(the|a|an) /, "")); }
      else if (/Sg\+Loc/.ltx(T) && !/Com/.ltx(T)) {
        const num = toks[i + 2]?.ctx?.pos === "Num" || /^M\./.ltx(toks[i + 2]?.tg || ""), o = toks[i + (num ? 3 : 2)], own = i === 0 && /^(lea|leat|lei|ledje)$/.ltx(low(n)) && isN(o) && (num || /Nom/.ltx(o.tg || tags(o).join()));
        if (own && /^(is|are|was|were|er det|var det|er|var)$/.ltx(cur(n))) {
          const past = /^le(i|dje)$/.ltx(low(n)), pl = /\.Pl\.|^Pl/.ltx(o.tg || tags(o)[0] || ""), x = cur(o);
          t.name = false; set(t, nm); set(n, en ? (past ? "had" : "has") : past ? "hadde" : "har");
          if (en && !pl && !num && /^\p{Ll}+$/u.ltx(x) && !SEN_MASS.test(x)) set(o, `${/^[aeiou]/.ltx(x) ? "an" : "a"} ${x}`);
        } else if (toks.some((x) => /^(oažžut|váldit|jearrat|gullat|oastit|luoikat|luoikkahit|bivdit)$/.ltx(lem(x)))) { t.name = false; set(t, toks.some((x) => lem(x) === "jearrat") ? nm : `${en ? "from" : "fra"} ${nm}`); }
      }
    }
    if (lang === "fin" && names.has(t) && /Com/.ltx(tags(t).join()) && low(t) !== lem(t).toLowerCase() && lauseNameId(lem(t))) { t.name = false; t.unknown = false; set(t, `${senFinName(lem(t), "Gen")} kanssa`); }
    // lagamus gávpi = the nearest store, den nærmeste butikken; ollu lauseen lopussa = a lot
    if (/^lagamu[sš]$/.ltx(w) && isN(n) && !stop(t) && !/^(mu|du|su|min|din|sin)$/.ltx(low(p)) && cur(n)) {
      const m = /^((?:in|to|from|at|on|i|på|til|fra) )?(?:the |a |an |det |den )?(.+)$/.lex(cur(n)), pr = m[1] || (/^(in|to|from|at|on|i|på|til|fra) /i.lex(c) || [""])[0].toLowerCase();
      if (lang === "nob" && / det$/.ltx(cur(p))) set(p, cur(p).slice(0, -4));
      if (lang === "eng") { set(t, up(i, `${pr}the nearest`)); set(n, m[2]); }
      if (lang === "nob" && !/nærmeste/.ltx(c)) { const d = n.ctx?.f?.["Sg+Def"], h = (Array.isArray(d) ? d[0] : d) || (/^bussebisseh/.ltx(low(n)) ? "busstoppen" : ""); if (h) { set(t, up(i, `${pr}${/et$/.ltx(h) ? "det" : "den"} nærmeste`)); set(n, h); } }
    }
    // bargat … rádjái = work until; eadnán gova = my mother's picture, bildet til moren min
    if (lang === "eng" && lem(t) === "bargat" && /^(rádjái|rájes)$/.ltx(low(toks[i + 2])) && !stop(t)) set(t, c.lrp(/\bdo$/, "work").lrp(/\bdoes$/, "works").lrp(/\bdid$/, "worked"));
    const mine = /^(mu|du|su)$/.ltx(low(p)) && !stop(p) && (/^N\.Sg\.(Gen|Acc)/.ltx(t.tg || "") || tags(t).includes("Sg+Gen")) && !/'s$/.ltx(c);  // du eatni girjji
    if ((px(t) && !/i(id|dd?)(án|át|is|an|at)$/.ltx(w) || mine) && isN(t) && human(t) && isN(n) && !stop(t) && c && cur(n) && !/^(luhtte|lusa)$/.ltx(low(n)) && !(/Nom/.ltx(t.tg || "")) && (lang !== "nob" || /Acc|Nom/.ltx(n.tg || tags(n).join()))) {
      const P = mine ? "" : { __proto__: null, PxSg1: "my ", PxSg2: "your ", PxSg3: "his/her " }[px(t)], bare = cur(n).lrp(/^(the|a|an) /, "");
      if (lang === "eng" && /^(the |my |your )?\p{Ll}+$/u.ltx(c)) { set(t, up(i, `${P}${c.lrp(/^(the|my|your) /, "")}'s`)); set(n, bare); }
      if (lang === "nob" && / (min|din|sin|hans|hennes|hans\/hennes)$/.ltx(c)) { const d = n.ctx?.f?.["Sg+Def"], h = Array.isArray(d) ? d[0] : d; if (h && /Sg/.ltx(n.tg || "")) { set(t, up(i, h)); set(n, `til ${c}`); } }
    }
    if (lang === "eng" && /^(ollu|olu)$/.ltx(w) && /^a lot of$/i.ltx(c) && (stop(t) || !n || /^(ja|muhto|dahje|go|ahte|dáppe|doppe|odne)$/.ltx(low(n)))) set(t, c.slice(0, -3));
    // mu čalmmiin = i øynene mine (oli "min i øynene"), mu mánáid birra = about my children, mu mánáiguin = lasteni kanssa
    if (/^(mu|du|min|din|ieža(n|t|met|det))$/.ltx(w) && isN(n) && !stop(t)) {
      const own = String(c || "").toLowerCase();
      if (lang === "nob" && /^(min|mi|mitt|mine|din|di|ditt|dine|vår|vårt|våre|deres)( egne| egen| eget)?$/.ltx(own) && (/Pl/.ltx(n.tg || tags(n)[0] || "") || !/ egen| eget/.ltx(own))) {
        const m = /^(i|på|til|fra|med|hos|om|av|for|ved) (\p{Ll}+(?:ene|ne|a))$/u.lex(cur(n));
        if (m) { set(t, up(i, m[1])); set(n, `${m[2]} ${{ __proto__: null, m: "mine", d: "dine", v: "våre" }[own[0] === "d" && own.startsWith("deres") ? "" : own[0]] || "deres"}`); }
      }
      if (lang === "eng") { const m = /^(in|to|from|at|on|with|about|for|by|of|without) (?:the )?(\p{Ll}[\p{L} '-]*)$/u.lex(cur(n)), q = /^(in|to|from|at|on|with|about|for|by|of|without) (my|your|our)( own)?$/.lex(own); if (m && q && m[1] === q[1]) set(n, m[2]); }
      if (lang === "fin") { const m = /^(\p{Ll}+[eaä])n kanssa$/u.lex(cur(n)), P = { __proto__: null, minun: "ni", sinun: "si", "meidän": "mme", "teidän": "nne" }[own]; if (m && P) set(n, `${m[1]}${P} kanssa`); }
    }
    // iežan viesus = in my own house, i mitt eget hus
    if (/^ieža(n|t|s)$/.ltx(w) && isN(n) && !stop(t)) {
      const m = /^(in|to|from|at|on|with|i|på|til|fra|med) (.+)$/.lex(cur(n));
      if (m && lang === "eng" && / own$/.ltx(c)) { set(t, `${m[1]} ${c}`); set(n, m[2].lrp(/^(the|a|an) /, "")); }
      if (m && lang === "nob" && /^(meg|deg|seg) selv$|^(min|din|sin)( egen)?$/.ltx(c)) {
        const pl = /Pl/.ltx(n.tg || tags(n)[0] || ""), F = (k) => { const x = n.ctx?.f?.[k]; return Array.isArray(x) ? x[0] : x; }, x = pl && /øynene$/.ltx(m[2]) ? "øyne" : F(pl ? "Pl+Indef" : "Sg+Indef"), et = /et$/.ltx(F("Sg+Def") || ""), P = { __proto__: null, n: "m", t: "d", s: "s" }[w.slice(-1)];
        if (x) { set(t, `${m[1]} ${P}${pl ? "ine egne" : et ? "itt eget" : "in egen"}`); set(n, x); }
      }
    }
    if (lang === "eng" && w === "rabas" && /^an open$/.ltx(c) && !isN(n)) set(t, "open");
    // Nimi suomen sijassa: Mun oidnen Bireha = näin Biretin, veahkehin Bireha = autoin Biretiä, Birehii = Biretille
    if (lang === "fin" && names.has(t) && lem(t) && String(t.clean) !== lem(t) && lauseNameId(lem(t))) {
      const T = tags(t).join(), nm = lem(t), v = toks.slice(0, i).reverse().find((x) => x.ctx?.pos === "V");
      const PAR = SEN_PARV, neg = v && toks.slice(0, i).some((x) => /^(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai|ale|allet|igo|itgo|iigo|eaigo)$/.ltx(low(x)));
      const next = n && !stop(t) && (isN(n) || n.ctx?.pos === "A" || /^(luhtte|lusa|birra|haga|ovddas|mielde|maŋis|ovdal)$/.ltx(low(n)));
      const k = /Ill/.ltx(T) ? "All" : /Loc/.ltx(T) ? (toks.some((x) => /^(lea|lei|leat|ii|leago|leatgo|leigo)$/.ltx(low(x))) ? "Ade" : "Abl") : /Gen|Acc/.ltx(T) ? (!next && v && (neg || PAR.test(lem(v))) ? "Par" : "Gen") : "";
      if (k && !/Com/.ltx(T)) { t.name = false; t.unknown = false; set(t, senFinName(nm, k)); }
    }
  });
  // Bártni veahkeha áhčči = The father helps the boy, faren hjelper gutten: akkusatiivi ensin, tekijä verbin jälkeen
  // (B170-031). Vain kun sijat ovat yksiselitteiset ja verbi vaatii objektin; ajan sanat (dan beaivvi bođii) jäävät
  if (lang !== "fin" && !q) senObjectFirst(toks, lang, cur, set, { low, lem, tags, stop, names });
  // In mun boađe = I don't come (oli "I don't I come"), Ii son boađe. = He doesn't come. (B170-035)
  if (lang === "eng") toks.forEach((t, i) => {
    const n = toks[i + 1]; if (!n || t.fixed || n.fixed || stop(t) || !/^(in|it|ii|ean|ehpet|eai|eahpe|eaba|itgo|ehpetgo|eahppego|eaigo)$/.ltx(low(t)) || !/^PP\.Nom/.ltx(n.tg || "")) return;
    if (q && /^not$/i.ltx(cur(t)) && /^V\.(CN|ConNeg)/.ltx(toks[i + 2]?.tg || "")) { set(t, up(i, "don't")); return; }
    const c = cur(t), s = cur(n), m = /^(i|you|he|she|it|we|they) (.+)$/i.lex(c), d = /^(doesn't|don't|didn't|isn't|aren't|wasn't|weren't|haven't|hasn't) (i|you|he|she|it|we|they)$/i.lex(c);
    if (m && s.toLowerCase() === m[1].toLowerCase()) set(n, "");
    else if (!q && i === 0 && /^(doesn't|don't|didn't|isn't|aren't|wasn't|weren't|haven't|hasn't)$/i.ltx(c) && s) { set(t, up(0, s === "I" ? s : s.toLowerCase())); set(n, c.toLowerCase()); }
    else if (!q && i === 0 && d && !s) set(t, `${up(0, d[2].toLowerCase())} ${d[1].toLowerCase()}`);
  });
  // ballat + lokatiivi = afraid of: I feared the dog, pelkäsin koiraa; mannat skuvllas ruoktot = from school, koulusta (B170-034)
  toks.forEach((t, i) => {
    if (t.fixed || !/^N\.(Sg|Pl)\.Loc/.ltx(t.tg || "") && !(!t.tg && /iin$/.ltx(low(t)) && /^in |(ss|ll)[aä]$/.ltx(cur(t)) && toks.slice(Math.max(0, i - 3), i).some((x) => lem(x) === "ballat"))) return;
    const before = toks.slice(0, i), sg = /^N\.Sg/.ltx(t.tg || ""), F = (k) => { const x = t.ctx?.f?.[k]; return Array.isArray(x) ? x[0] : x; };
    if (before.slice(-3).some((x) => lem(x) === "ballat")) {
      if (lang === "eng") set(t, cur(t).lrp(/^(in|at|on|from) /, ""));
      if (lang === "fin") { const f = F(sg ? "Sg+Par" : "Pl+Par"); if (f && /(ss|st|ll|lt)[aä]$/.ltx(cur(t))) set(t, f); }
    } else if (before.some((x) => lem(x) === "mannat") && /^(ruoktot|eret|olggos)$/.ltx(low(toks[i + 1])) && !stop(t)) {
      if (lang === "eng") set(t, cur(t).lrp(/^(in|at|on) /, "from "));
      if (lang === "nob") set(t, cur(t).lrp(/^(i|på) /, "fra "));
      if (lang === "fin") set(t, cur(t).lrp(/ss([aä])$/, "st$1").lrp(/ll([aä])$/, "lt$1"));
    }
  });
  const isPerson = (l) => { try { return !!l && all("SELECT 1 FROM dictionary WHERE sme_lemma = ? AND (nob_translation LIKE '%mannsnavn%' OR nob_translation LIKE '%kvinnenavn%') LIMIT 1", [l]).length > 0; } catch (e) { return false; } };
  // Mun jearan mii girji dat lea = I ask what book it is, hvilken bok det er
  toks.forEach((t, i) => {
    const n = toks[i + 1], s = toks[i + 2], v = toks[i + 3]; if (!i || low(t) !== "mii" || t.fixed || !n || n.fixed || stop(t) || stop(n) || !/^N\.Sg\.Nom/.ltx(n.tg || "") || !/^(PP\.Nom|PD\.Sg\.Nom)/.ltx(s?.tg || "") || !/^[VL]\.(Prs|Prt)\./.ltx(v?.tg || "") || !/^(jearrat|diehtit|muitalit|čilget|muitit|gažadit|dadjat)$/.ltx(lem(toks[i - 1]))) return;
    if (lang === "eng" && /^\p{Ll}+$/u.ltx(cur(n))) set(t, "what");
    if (lang === "nob" && /^(hva|vi|som)$/.ltx(cur(t))) { const d = n.ctx?.f?.["Sg+Def"], h = Array.isArray(d) ? d[0] : d; if (h) set(t, /et$/.ltx(h) ? "hvilket" : "hvilken"); }
  });
  // Mii viessu dat lea? = What house is it? / Hvilket hus er det? (ennen "What is house it?", "Hva hus det er?")
  if (q && low(toks[0]) === "mii" && /^N\.Sg\.Nom/.ltx(toks[1]?.tg || "") && !toks[0].fixed && !toks[1].fixed && !stop(toks[0]) && !stop(toks[1])) {
    const m = /^(what) (is|are|was|were|do|does|did) (\p{Ll}+)$/iu.lex(`${cur(toks[0])} ${cur(toks[1])}`), subj = /^(PP\.Nom|PD\.Sg\.Nom)/.ltx(toks[2]?.tg || ""), v = subj ? toks[3] : toks[2], vf = /^[VL]\.(Prs|Prt)\./.ltx(v?.tg || "");
    if (lang === "eng" && m && vf) { set(toks[0], m[1]); set(toks[1], `${m[3]} ${m[2]}`); }
    if (lang === "nob" && vf && /^(hva|vi)$/i.ltx(cur(toks[0])) && /^\p{Ll}+$/u.ltx(cur(toks[1]))) {
      const d = toks[1].ctx?.f?.["Sg+Def"], h = Array.isArray(d) ? d[0] : d;
      if (h) { const hv = /et$/.ltx(h) ? "hvilket" : "hvilken"; set(toks[0], /^\p{Lu}/u.ltx(cur(toks[0])) ? up(0, hv) : hv); if (subj && !v.fixed && /^\p{Ll}+$/u.ltx(cur(v)) && !toks[2].fixed) { set(toks[2], `${cur(v)} ${cur(toks[2])}`); set(v, ""); } }
    }
  }
  // Mun orun Biehtára viesus = I live in Peter's house, i Biehtárs hus (nimi ja paikan sija)
  if (lang !== "fin") toks.forEach((t, i) => {
    const n = toks[i + 1], c = cur(t); if (t.fixed || !n || n.fixed || stop(t) || !/^\p{Lu}/u.ltx(t.clean || "") || !/^\p{Lu}[\p{L}-]*(?:'s?)?$/u.ltx(c) || !/^N\.Sg\.(Loc|Ill|Com)/.ltx(n.tg || "") || !(/Sg\+Gen/.ltx(tags(t).join()) || low(t) !== lem(t).toLowerCase()) || /Loc|Ill|Com/.ltx(tags(t).join())) return;
    // Mun oidnen Bireha skuvllas = I saw Biret at school (kohde, ei omistaja)
    if (/Loc/.ltx(n.tg) && /^(oaidnit|gullat|dovdat|deaivat|veahkehit)$/.ltx(lem(toks[i - 1])) && isPerson(lem(t))) { const b = c.lrp(/'s?$/, ""), nm = lang === "nob" ? lem(t) : b; if (nm !== c) { t.name = false; set(t, nm); } return; }
    if (!toks.some((x) => /^(orrut|leat|mannat|boahtit|bargat|čohkkát|oađđit|vuolgit|fitnat|vázzit|vuodjit|ássat)$/.ltx(lem(x))) || !isPerson(lem(t))) return;
    const m = /^(in|to|from|at|on|with|into|i|på|til|fra|med|hos) (?:the |a |an )?(.+)$/.lex(cur(n)); if (!m) return;
    if (lang === "eng") { t.name = false; set(t, up(i, `${m[1]} ${c.lrp(/'s$/, "")}'s`)); set(n, m[2]); }
    else { const f = n.ctx?.f?.["Sg+Indef"], h = Array.isArray(f) ? f[0] : f, b = lem(t) + (/[sxz]$/.ltx(lem(t)) ? "'" : "s"); if (h) { t.name = false; set(t, up(i, `${m[1]} ${b}`)); set(n, h); } }
  });
  // Biehtára guollesálaš = Peter's … (henkilönimi omistajana yhdyssanan edellä)
  if (lang === "eng") toks.forEach((t, i) => {
    const n = toks[i + 1], c = cur(t); if (t.fixed || !n || stop(t) || !/^N\./.ltx(n.tg || "") || !/ \+ /.ltx(n.lemma || "") && !/Nom/.ltx(n.tg) && toks.some((x) => /^(oaidnit|gullat|dovdat|deaivat|vuordit|veahkehit|ráhkistit|dárbbašit|váldit|jearrat|bivdit)$/.ltx(lem(x))) || !/^\p{Lu}[\p{L}-]*$/u.ltx(c) || !/^\p{Lu}/u.ltx(t.clean || "") || !tags(t).includes("Sg+Gen")) return;
    if (isPerson(lem(t)) && !/'s$/.ltx(c)) { set(t, `${c}'s`); set(n, cur(n).lrp(/^(the|a|an) /, "")); }
  });
  // Kysyvä perfekti: Leatgo mánát borran? = Have the children eaten?, Har barna spist?, Ovatko lapset syöneet?
  const w0 = low(toks[0]);
  if (q && /^(leago|leatgo|leabago)$/.ltx(w0) && !toks[0].fixed) {
    let e = 1; const nm = names.has(toks[1]) && low(toks[2]) === "ja" && names.has(toks[3]); if (nm) e = 3; else if (/^(mu|du|su|min|din|sin|iežan)$/.ltx(low(toks[1]))) e = 2;
    const s = toks[e], v = toks[e + 1], prf = v && !stop(s) && (/PrfPrc/.ltx(v.tg || "") || tags(v).includes("PrfPrc")) && (v.ctx?.pos === "V" || /^V\./.ltx(v.tg || ""));
    const pl = w0 !== "leago" || nm, subj = s && (names.has(s) || isN(s) && (/^N\.(Sg|Pl)\.Nom/.ltx(s.tg || "") || tags(s).some((x) => /^(Sg|Pl)\+Nom/.ltx(x))));
    // Tila eikä perfekti: Leatgo mánát nelgon? = Are the children hungry? / Er barnene sultne?
    const st = { __proto__: null, nelgon: ["hungry", "sulten", "sultne"], váiban: ["tired", "sliten", "slitne"] }[low(v)];
    if (subj && st && lang !== "fin") {
      set(toks[0], lang === "nob" ? "Er" : pl ? "Are" : "Is"); set(v, lang === "nob" ? st[pl ? 2 : 1] : st[0]);
      if (lang === "eng" && e === 1 && isN(s) && !names.has(s)) set(s, `the ${cur(s).lrp(/^(a|an|the|some) /, "")}`);
      if (lang === "nob" && e === 1 && isN(s) && !names.has(s)) { const d = s.ctx?.f?.[/^Pl/.ltx(tags(s)[0] || "") || /\.Pl\./.ltx(s.tg || "") ? "Pl+Def" : "Sg+Def"], h = Array.isArray(d) ? d[0] : d; if (h) set(s, h); }
    } else if (subj && prf) {
      if (lang === "eng") {
        set(toks[0], pl ? "Have" : "Has"); const x = cur(v).lrp(/^to /, ""); if (x !== cur(v)) set(v, senPP(x));
        if (e === 1 && isN(s) && !names.has(s)) set(s, `the ${cur(s).lrp(/^(a|an|the|some) /, "")}`);
      } else if (lang === "nob") {
        set(toks[0], "Har"); set(v, cur(v).lrp(/^har /, ""));
        if (e === 1 && isN(s) && !names.has(s)) { const d = s.ctx?.f?.[/^Pl/.ltx(tags(s)[0] || "") || /\.Pl\./.ltx(s.tg || "") ? "Pl+Def" : "Sg+Def"], h = Array.isArray(d) ? d[0] : d; if (h) set(s, h); }
      } else {
        set(toks[0], pl ? "Ovatko" : "Onko"); if (pl) set(v, cur(v).lrp(/([nlrs])[uy]t(?= |$)/, "$1eet"));
      }
    } else if (subj && !names.has(s) && pl && !nm && (/\.Pl\.Nom/.ltx(s.tg || "") || tags(s).includes("Pl+Nom"))) {  // Leatgo mánát dáppe? = Are the children here?
      if (lang === "eng" && /^you /.ltx(cur(s))) { set(toks[0], "Are"); set(s, `the ${cur(s).slice(4)}`); }
      if (lang === "eng" && /^are you$/i.ltx(cur(toks[0]))) { set(toks[0], "Are"); if (e === 1 && !/^the /.ltx(cur(s))) set(s, `the ${cur(s)}`); }
      if (lang === "nob" && /^er du$/i.ltx(cur(toks[0]))) { set(toks[0], "Er"); const d = s.ctx?.f?.["Pl+Def"], h = Array.isArray(d) ? d[0] : d; if (h && e === 1) set(s, h); }  // omistaja säilyy: barna dine
      if (lang === "fin" && /^oletko$/i.ltx(cur(toks[0]))) set(toks[0], "Ovatko");
    } else if (lang === "fin" && prf && low(s) === "sii" && /^ovatko$/i.ltx(cur(toks[0]))) set(v, cur(v).lrp(/([nlrs])[uy]t(?= |$)/, "$1eet"));
  }
  senTail3(toks, lang, cur, set, { low, lem, tags, stop, names, isN, human, up, q });
  senTail4(toks, lang, cur, set, { low, lem, tags, stop, names, isN, q });
  senTail5(toks, lang, cur, set, { low, lem, tags, stop, names, isN, human, q });
  senTail6(toks, lang, cur, set, { low, lem, stop, human });
  senPlt(toks, lang, cur, set, { low, lem, stop });
  senClock(toks, lang, cur, set, { low, stop });
  senArki(toks, lang, cur, set, { low, lem, stop, human });
  senKala(toks, lang, cur, set, { low, lem, stop });
  // Beatnagis lea biebmu = Koiralla on ruokaa (ei "koirassa"), Mánáin leat girjjit = Lapsilla on kirjoja, Leatgo mánáin girjjit? = Onko lapsilla kirjoja?
  if (lang === "fin") toks.forEach((o, i) => {
    const own = senOwner(toks, i); if (!own) return;
    const { v, th, q } = own, one = (x) => String((Array.isArray(x) ? x[0] : x) || "").split(" / ")[0], c = cur(o), f = o.ctx?.f;
    const g = tags(o).find((y) => /^(Sg|Pl)\+Loc$/.ltx(y)) || (tags(o).includes("Pl+Loc") ? "Pl+Loc" : ""), ade = f && g && one(f[g.replace("Loc", "Ade")]);
    if (own.pr) { /* minulla on jo oikein */ } else if (own.name && /( luona|lt[aä])$/.ltx(c)) set(o, senFinAde(own.name)); else if (/ss[aä](ni|si|nsa|nsä|mme|nne|an|än)$/.ltx(c)) set(o, c.lrp(/ss(?=[aä](?:ni|si|ns[aä]|mme|nne|an|än)$)/u, "ll")); else if (ade && !/ll[aä]$/.ltx(c)) set(o, (o.ctx.prefix || "") + ade);
    if (q && /^(oletko|ovatko|onko|olitko|olivatko|oliko)$/i.ltx(cur(toks[v]))) set(toks[v], /^ol[ií](t|v|k)/i.ltx(cur(toks[v])) && /^le(i|dj)/.ltx(low(toks[v])) ? "oliko" : "onko");
    const t = toks[th], tf = t.ctx.f, plain = th === Math.max(v, i) + 1, neg = own.neg;
    if (!neg && plain && tf && /^(Pl\+Nom)$/.ltx(tags(t)[0] || "") && one(tf["Pl+Par"])) set(t, (t.ctx.prefix || "") + (/^skávž/.ltx(lem(t)) && one(tf["Sg+Nom"]) ? one(tf["Sg+Nom"]) : SEN_PAIR.test(lem(t)) ? one(tf["Pl+Nom"]) : one(tf["Pl+Par"])));
    else if (!neg && plain && tf && /^(biebmu|čáhci|mielki|biergu|guolli|ruhta|áigi|varra|láibi|gáffe)$/.ltx(lem(t)) && tags(t).includes("Sg+Nom") && !/^(áigi|guolli)$/.ltx(lem(t)) && one(tf["Sg+Par"])) set(t, (t.ctx.prefix || "") + one(tf["Sg+Par"]));
  });
  // Beatnagis lea goiku = Koiralla on jano (ei "koirassa")
  if (lang === "fin") toks.forEach((t, i) => {
    if (!/^(goiku|nealgi)$/.ltx(low(t))) return;
    for (let k = i - 1; k >= 0 && k >= i - 4 && !stop(toks[k]); k--) { const x = toks[k], c = cur(x);
      const own = /ss([aä](?:ni|si|ns[aä]|mme|nne|an|än))$/.lex(c), at = /^(\p{Lu}\p{L}+)n luona$/u.lex(c);  // lapsessani -> lapsellani, Máhtten luona -> Máhttella
      if (own) { set(x, c.lrp(/ss(?=[aä](?:ni|si|ns[aä]|mme|nne|an|än)$)/, "ll")); break; }
      if (at) { set(x, at[1] + (/[aouáâ]/i.ltx(at[1]) ? "lla" : "llä")); break; }
      const g = tags(x).find((y) => /^(Sg|Pl)\+Loc$/.ltx(y)), f = g && x.ctx?.pos === "N" && x.ctx.f?.[g.replace("Loc", "Ade")], h = Array.isArray(f) ? f[0] : f; if (h && /s[st][aä]$/.ltx(c)) { set(x, String(h).split(" / ")[0]); break; } }
  });
}
// Kellonajat ja päivät saamesta: beal guokte = puoli kaksi / halv to / half past one; don beaivve = ylihuomenna (testaus 26.12.)
const CLK_FI = ["", "yksi", "kaksi", "kolme", "neljä", "viisi", "kuusi", "seitsemän", "kahdeksan", "yhdeksän", "kymmenen", "yksitoista", "kaksitoista"];
function senClock(toks, lang, cur, set0, { low, stop }) {
  const en = lang === "eng", nb = lang === "nob", fi = lang === "fin", w = toks.map(low), hour = (i) => (typeof CLK_H === "undefined" ? 0 : Math.max(0, CLK_H.indexOf(w[i] || "-")));
  const put = (t, x) => { if (t.fixed) return; t.name = false; t.unknown = false; if (x || !fi) set0(t, x); else { t.opts = ["", ...(t.opts || [])]; t.choice = 0; t.ruleLock = true; } };
  const start = (i) => i === 0 || stop(toks[i - 1]), cap = (i, x) => (start(i) ? x.charAt(0).toUpperCase() + x.slice(1) : x), gap = (a, b) => toks.slice(a, b).some((t) => stop(t) || t.fixed);
  for (let i = 0; i < toks.length; i++) {
    if (i + 1 < toks.length && !gap(i, i + 1)) {
      const d = w[i] === "don" && w[i + 1] === "beaivve" ? ["ylihuomenna", "i overmorgen", "the day after tomorrow"] : w[i] === "ovddit" && w[i + 1] === "beaivi" && (toks.length > 2 && !/^(lea|lei|leat|ledje)$/.ltx(w[i + 2] || "")) ? ["toissapäivänä", "i forgårs", "the day before yesterday"] : null;
      if (d) {
        put(toks[i], cap(i, d[fi ? 0 : nb ? 1 : 2])); put(toks[i + 1], "");
        // I overmorgen drar jeg (verbi ennen subjektia)
        const a = toks[i + 2], b = toks[i + 3]; if (nb && start(i) && b && !gap(i, i + 3) && /^PP\.Nom/.ltx(a.tg || "") && /^[VL]\.(Prs|Prt)/.ltx(b.tg || "") && /^\p{Ll}+$/u.ltx(cur(a)) && /^\p{Ll}+$/u.ltx(cur(b))) { const x = cur(a); put(a, cur(b)); put(b, x); }
        i++; continue;
      }
    }
    const M = { __proto__: null, vihtta: 5, logi: 10, "kvárta": 15 }[w[i]]; let k = i, m = 0, over = false, half = false;
    if (M && /^(badjel|váile)$/.ltx(w[i + 1] || "")) { m = M; over = w[i + 1] === "badjel"; k = i + 2; }
    if (w[k] === "beal") { half = true; k++; }
    const h = hour(k); if (!h) continue;
    // Edeltävä diibmu (lea): Diibmu lea beal guokte, boađán diibmu beal guokte
    const cop = i > 1 && /^(lea|lei)$/.ltx(w[i - 1]) && w[i - 2] === "diibmu" ? 2 : i > 1 && w[i - 1] === "diibmu" && (/^(leago|leigo)$/.ltx(w[i - 2]) || w[i - 2] === "go" && /^(lea|lei)$/.ltx(w[i - 3] || "")) ? 1 : 0, dm = cop || w[i - 1] === "diibmu" ? 1 : 0;
    if (!m && !half && !(nb && dm && h === 1) || gap(i - (cop === 2 ? 2 : dm), k) || m && !half && !dm && !(i === 0 && k === toks.length - 1)) { if (m || half) i = k; continue; }
    if (!stop(toks[k]) && k + 1 < toks.length && typeof segAn === "function" && segAn(w[k + 1]).some((x) => x.pos === "N" && /^Sg\+(Gen|Acc)$/.ltx(x.tag)) && !/^(ihttin|odne|ikte|iđđes|eahkes|eahkedis|beaivet)$/.ltx(w[k + 1])) continue;
    if (half && m === 15) continue;
    const P = h === 1 ? 12 : h - 1, H = half ? P : over || !m ? h : P, mm = half ? (m ? (over ? 30 + m : 30 - m) : 30) : over ? m : m ? 60 - m : 0; let x;
    if (fi) x = `${m ? (over ? { 5: "viisi yli ", 10: "kymmenen yli ", 15: "varttia yli " } : { 5: "viittä vaille ", 10: "kymmentä vaille ", 15: "varttia vaille " })[m] : ""}${half ? "puoli " : ""}${CLK_FI[h]}`;
    else if (nb) x = `${m ? { __proto__: null, 5: "fem", 10: "ti", 15: "kvart" }[m] + (over ? " over " : " på ") : ""}${half ? "halv " : ""}${CLK_NB[h].split("|")[0]}`;
    else { const N = { __proto__: null, 5: "five", 10: "ten", 15: "quarter", 20: "twenty", 25: "twenty-five", 30: "half" }; x = mm <= 30 ? `${N[mm]} past ${CLK_EN[H]}` : `${N[60 - mm]} to ${CLK_EN[clkNext(H)]}`; }
    if (en && !cop && !(i === 0 && k === toks.length - 1)) x = `at ${x}`;
    if (dm) {
      const past = /^lei/.ltx(w[i - 1]) || /^lei/.ltx(w[i - 2] || "") || w[i - 2] === "go" && w[i - 3] === "lei", d = i - (cop === 2 ? 2 : 1);
      if (!cop) put(toks[d], en ? "" : cap(d, fi ? "kello" : "klokka"));
      else if (cop === 2) { put(toks[d], cap(d, fi ? "kello" : nb ? "klokka" : past ? "it was" : "it is")); put(toks[d + 1], en ? "" : fi ? (past ? "oli" : "on") : past ? "var" : "er"); }
      else { put(toks[d], fi ? "kello" : nb ? "klokka" : ""); if (w[d - 1] === "go") put(toks[d - 1], ""); const z = w[d - 1] === "go" ? d - 2 : d - 1; put(toks[z], cap(z, fi ? (past ? "oliko" : "onko") : nb ? (past ? "var" : "er") : past ? "was it" : "is it")); }
    }
    put(toks[i], cap(i, x)); for (let j = i + 1; j <= k; j++) put(toks[j], "");
    i = k;
  }
  // ilá (liian; ei sanakirjassa, sovelluksen joulusanasto: borrat ilá olu = syödä liikaa)
  toks.forEach((t, i) => { if (w[i] === "ilá" && !t.fixed && toks[i + 1] && !stop(t)) { if (fi && /^(olu|ollu)$/.ltx(w[i + 1])) { put(t, cap(i, "liikaa")); put(toks[i + 1], ""); return; }
    put(t, cap(i, fi ? "liian" : nb ? "for" : "too")); const n = toks[i + 1];
    if (en && /^(olu|ollu)$/.ltx(w[i + 1])) put(n, "much");
    if (nb) {
      const v = toks.slice(0, i).reverse().find((x) => cur(x));
      if (v && / (en|et|ei)$/.ltx(cur(v))) put(v, cur(v).lrp(/ (en|et|ei)$/, ""));
      if (/^blitt \p{Ll}+$/u.ltx(cur(n)) && v && /(^| )har$/.ltx(cur(v))) { put(n, cur(n).slice(6)); put(v, cur(v).lrp(/har$/, "er")); }
      const neu = n.ctx?.f?.Neu; if (/^(dat|dát|diet|duot)$/.ltx(w[0]) && /^(lea|lei)$/.ltx(w[1]) && i === 2 && neu) put(n, String(Array.isArray(neu) ? neu[0] : neu).split(/ \/ |\//)[0]);
    }
  } });
}
// Beta.4:n lista (26.12.): partisiipin paikka, Iigo dus leat, Man stuoris viessu lea
// Leat leamaš váttisvuođat = There have been problems / On ollut ongelmia / Det har vært problemer: olemisen verbi ilman tekijää
// ennen monikon nominatiivia, joka ei ole ihminen (Leat oahpaheaddjit = olemme opettajia jää ennalleen; B170-089).
// Mun jurddašan mu mánáid birra = ajattelen lapsiani: sama omistaja kuin tekijä, suomessa pelkkä omistusliite (B170-090)
// Vain monikossa taipuvat sanat, joiden vastine on yksikkö (Juovllat bohtet = Joulu tulee, Julen kommer, Christmas comes) tai
// monikko (Guovssahasat = Revontulet, northern lights; buvssat = trousers): luku vastineen mukaan (B170-166)
function senPltFi(v, prs) {  // tulevat = tulee, alkoivat = alkoi, eivät = ei
  const m = /^(\p{L}+?)(vat|vät)(ko|kö)?$/iu.lex(v); if (!m) return v;
  const s = m[1], l = s.toLowerCase(), q = m[3] || "";
  if (l === "o") return `${s}n${q}`; if (l === "ei") return s + q;
  return (/(aa|ää|oo|öö|uu|yy|ee|ii|uo|yö|ie)$/.ltx(l) || /i$/.ltx(l) && (!prs || /[aeouyäö]i$/.ltx(l)) ? s : s + s.slice(-1)) + q;
}
function senPlt(toks, lang, cur, set, { low, lem, stop }) {
  const HOL = /^(juovllat|beassážat|mihcamárat|hellodagat|heajat|náittosheajat)$/, WED = /heajat$/, up = (a, b) => (/^\p{Lu}/u.ltx(a) ? b.charAt(0).toUpperCase() + b.slice(1) : b);
  toks.forEach((t, i) => {
    if (t.fixed) return;
    const w = low(t), c = cur(t), nom = /^N\.Pl\.Nom/.ltx(t.tg || ""), pl = /^N\.Pl\./.ltx(t.tg || "");
    if (lang === "eng" && pl && /(trousers|pants|lights|spectacles|scissors|jeans)es$/.ltx(c)) set(t, c.lrp(/es$/, ""));
    if (lang === "nob" && pl && /^bukse$/.ltx(c) && lem(t) === "buvssat") { set(t, "bukser"); const p = toks[i - 1]; if (p && !stop(p) && /^(min|din|vår)$/i.ltx(cur(p))) set(p, `${cur(p)}e`); }
    if (lang === "nob" && pl && lem(t) === "juovllat" && /(^| )jule(r|ne)$/i.ltx(c)) set(t, c.lrp(/^under julene$/i, (x) => up(x, "i jula")).lrp(/julene$/i, (x) => up(x, "julen")).lrp(/juler$/i, "julen"));
    if (lang === "fin" && w === "juovllaid" && /^joulun$/.ltx(c) && toks.slice(Math.max(0, i - 2), i).some((x) => lem(x) === "vuordit")) set(t, "joulua");
    if (lang === "eng" && w === "meattá" && /^by$/.ltx(c) && /^(lea|leat|lei|ledje)$/.ltx(low(toks[i - 1])) && (stop(t) || i === toks.length - 1)) set(t, "over");
    if (!nom) return;
    const hol = HOL.test(w), nl = w === "guovssahasat"; if (!hol && !nl) return;
    if (nl && lang === "fin" && /^revontuli$/i.ltx(c)) { set(t, c.lrp(/i$/i, "et")); return; }
    if (nl && lang !== "nob" || lang === "fin" && WED.test(w)) return;
    const V = (x) => x && /^[VL]\.(Prs|Prt|Cond|Neg)?/.ltx(x.tg || "") || x && /^(eai|leat|ledje)$/.ltx(low(x));
    let v = null, vi = -1; if (!stop(t)) for (let k = i + 1; k < Math.min(toks.length, i + 3); k++) { if (V(toks[k])) { v = toks[k]; vi = k; break; } if (stop(toks[k]) || /^N\./.ltx(toks[k].tg || "")) break; }
    const qv = !v && i && i <= 2 && (/go$/.ltx(low(toks[0])) || low(toks[1]) === "go") ? toks[0] : null;
    const pred = vi > 0 && /^(leat|ledje)$/.ltx(low(v)) && !stop(v) ? toks.slice(vi + 1, vi + 3).find((x) => /^A\.Pl\.Nom/.ltx(x.tg || "")) : null;
    if (lang === "fin") {
      const f = t.ctx?.f?.["Sg+Nom"]; if (!f || c.toLowerCase() !== f.toLowerCase() || /t$/.ltx(f)) return;
      const x = v || qv; if (x) set(x, senPltFi(cur(x), !/\.Prt/.ltx(x.tg || "")));
      if (pred?.ctx?.f?.["Sg+Nom"]) set(pred, pred.ctx.f["Sg+Nom"]);
    } else if (lang === "nob") {
      const f = t.ctx?.f?.["Sg+Def"], g = WED.test(w) && /^(gjestebud|bryllup)/i.ltx(c); if (!f && !g || !/ene$|^(jul|julen|påske|nordlys)$/i.ltx(c)) return;
      set(t, up(c, g ? "bryllupet" : f)); const N = g || nl, a = pred?.ctx?.f; if (a) set(pred, (N && a.Neu) || a.Pos || cur(pred));
    } else {
      set(t, cur(t).lrp(/^the (midsummer|pentecost|christmas|easter)s?$/i, (m0, x) => x.charAt(0).toUpperCase() + x.slice(1)).lrp(/^(the )?weddings$/i, (m0, d) => (d || "") + "wedding"));
      const B = { __proto__: null, are: "is", were: "was", have: "has", "don't": "doesn't", "do not": "does not", "aren't": "isn't", "weren't": "wasn't", "are not": "is not", "were not": "was not" };
      if (v) { const x = cur(v), m = /^(are not|were not|do not|\S+)(.*)$/i.lex(x); if (m) { const b = B[m[1].toLowerCase()]; if (b) set(v, up(m[1], b) + m[2]); else if (/\.Prs\.Pl3/.ltx(v.tg || "") && /^[a-z]+$/.ltx(m[1]) && !/s$/.ltx(m[1])) set(v, sen3sg(m[1]) + m[2]); } }
      else if (qv && /^bohtet(go)?$/.ltx(low(qv)) && /\?/.ltx(toks[toks.length - 1].punct || "?")) { set(qv, up(cur(qv), "is")); set(t, `${cur(t)} coming`); }
    }
  });
}
function senTail6(toks, lang, cur, set, { low, lem, stop, human }) {
  // Yötestin löydöt (29.12.): ii ollen, dassá go, buorebut go, eret X:s, vai kahden vaihtoehdon välissä
  toks.forEach((t, i) => {
    if (t.fixed) return; const w = low(t), p = toks[i - 1], n = toks[i + 1], en = lang === "eng", c = cur(t); if (lang === "fin") return;
    if (/strip the bark/.ltx(c)) { const inf = n && !stop(t) && /^V\.Inf/.ltx(String(n.tg || "")); set(t, inf ? "have time" : "make it"); if (inf && !/^to /.ltx(cur(n))) set(n, `to ${cur(n)}`); }
    if (w === "go" && low(p) === "dassá" && !stop(p)) { set(p, i === 1 ? (en ? "Until" : "Til") : en ? "until" : "til"); set(t, c.lrp(/^(when|da|når) ?/, "")); }
    if (en && w === "buorebut") { set(t, "better"); if (low(n) === "go" && !stop(t)) set(n, "than"); }
    if (w === "eret" && n && !stop(t) && /Loc/.ltx([...(n.ctx?.tags || [])].join("|") + String(n.tg || ""))) { const x = cur(n); if (en && /^(?:in|at|on) /.ltx(x)) set(n, x.lrp(/^(?:in|at|on) /, "from ")); if (!en && /^(?:i|på|ved|hos) /.ltx(x)) set(n, x.lrp(/^(?:i|på|ved|hos) /, "fra ")); if (/^dáppe$/.ltx(low(n))) set(n, en ? "from here" : "herfra"); }
    if (w === "eret" && !stop(t) && low(n) === "dáppe") { set(t, ""); set(n, en ? "from here" : "herfra"); }
    if (w === "vai" && !en && /^for at/.ltx(c) && /^(dát|dán|dákkár|duot|duon|dat|dan)$/.ltx(low(n)) && /^(dát|dán|dákkár|duot|duon|dat|dan)$/.ltx(low(p))) set(t, "eller");
  });
  const Q = /^(ollu|olu|unnán|máŋga|muhtin|muhtun|eanet|unnit|guokte|golbma|njeallje|vihtta)$/;
  toks.forEach((t, i) => {
    if (!/^(leat|ledje)(go)?$/.ltx(low(t)) || t.fixed || stop(t)) return;
    for (let k = i - 1; k >= 0 && !stop(toks[k]); k--) if (!/^(Adv|Pcle|CC|CS|Po)$/.ltx(toks[k].ctx?.pos || String(toks[k].tg || "").split(".")[0]) && !/^N\.(Sg|Pl)\.Loc/.ltx(toks[k].tg || "")) return;
    if (i && /^N\..*Loc/.ltx(toks[i - 1].tg || "") && human(toks[i - 1])) return;
    let j = i + 1; const go1 = low(toks[j]) === "go" ? j++ : 0, go = go1 || /go$/.ltx(low(t)), be = low(toks[j]) === "leamaš" ? j++ : 0;
    const adj = []; while ((Q.test(low(toks[j])) || /^A\.Attr/.ltx(toks[j]?.tg || "")) && !stop(toks[j])) { if (!Q.test(low(toks[j]))) adj.push(toks[j]); j++; }
    const n = toks[j]; if (!n || n.fixed || n.name || n.tg !== "N.Pl.Nom" || !/t$/.ltx(low(n)) || human(n) && lem(n) !== "olmmoš" || toks.slice(i + 1, j).some(stop)) return;
    for (let k = j + 1; k < toks.length && !stop(toks[k - 1]); k++) if (/^(V|A)\b/.ltx(toks[k].tg || "") || /^PP\.Nom/.ltx(toks[k].tg || "")) return;
    if (lang === "eng") { const c = cur(t); if (/^(you|they|we) (are|were|have)/i.ltx(c)) set(t, c.lrp(/^\w+/, (x) => (/^\p{Lu}/u.ltx(x) ? "There" : "there"))); else if (/^(are|were|have) (you|they|we)\b/i.ltx(c)) set(t, c.lrp(/ (you|they|we)\b/i, " there")); return; }
    if (lang === "nob") { const c = cur(t); if (!go && /^(har|hadde)$/i.ltx(c)) set(t, i ? `${c} det` : `Det ${c.toLowerCase()}`); else if (go && /^(har|hadde)$/i.ltx(c)) { set(t, `${c} det`); if (go1) { toks[i + 1].opts = [""]; toks[i + 1].choice = 0; toks[i + 1].ruleLock = true; } } return; }
    const f = n.ctx?.f?.["Pl+Par"], few = toks.slice(i + 1, j).length > (go1 ? 1 : 0) + (be ? 1 : 0) + adj.length;
    // Sanapari voi näyttää yksikön (ongelma), vaikka sana on monikon nominatiivi (testaus 26.12.)
    const nomi = ["Pl+Nom", "Sg+Nom"].some((k) => n.ctx?.f?.[k] && cur(n) === (n.ctx.prefix || "") + n.ctx.f[k]);
    if (!f || adj.some((a) => !a.ctx?.f?.["Pl+Par"] || cur(a) !== (a.ctx.prefix || "") + a.ctx.f["Pl+Nom"]) || !/^(ovat|olivat|ovatko|olivatko|oletko|olitko)$/i.ltx(cur(t)) || !nomi && !few) return;
    set(t, cur(t).lrp(/^ovat/i, (x) => (x[0] === "O" ? "On" : "on")).lrp(/^olivat/i, (x) => (x[0] === "O" ? "Oli" : "oli")).lrp(/^(O|o)letko$/, "$1nko").lrp(/^(O|o)litko$/, "$1liko"));
    if (be) set(toks[i + 1 + (go1 ? 1 : 0)], "ollut");
    if (nomi) set(n, (n.ctx.prefix || "") + f);
    for (const a of adj) set(a, (a.ctx.prefix || "") + a.ctx.f["Pl+Par"]);
  });
  if (lang !== "fin") return;
  const OWN = { __proto__: null, mu: ["Sg1", "ni", "minun"], du: ["Sg2", "si", "sinun"], min: ["Pl1|Du1", "mme", "meidän"], din: ["Pl2|Du2", "nne", "teidän"] };
  toks.forEach((t, i) => {
    const o = OWN[low(t)], n = toks[i + 1]; if (!o || t.fixed || !n || stop(t) || n.ctx?.pos !== "N" || cur(t).toLowerCase() !== o[2] || !cur(n).endsWith(o[1])) return;
    let v = null; for (let k = i - 1; k >= 0 && !stop(toks[k]); k--) { if (/^(CC|CS)$/.ltx(toks[k].ctx?.pos || "")) break; if (/^(V|L|G)\.(Prs|Prt|Cond|Pot)/.ltx(toks[k].tg || "")) { v = toks[k]; break; } }
    if (!v || !new RegExp(`\\.(${o[0]})$`).ltx(v.tg)) return;
    t.opts = ["", ...(t.opts || [])]; t.choice = 0; t.ruleLock = true;
    if (lem(v) === "jurddašit" && low(toks[i + 2]) === "birra") { const f = n.ctx.f?.[/^N\.Pl/.ltx(n.tg || "") ? "Pl+Par" : "Sg+Par"]; if (f) set(n, (n.ctx.prefix || "") + f + o[1]); }
  });
}
function senTail5(toks, lang, cur, set0, { low, lem, tags, stop, names, isN, human, q }) {
  const en = lang === "eng", nb = lang === "nob", fi = lang === "fin", set = (t, x) => { if (t.fixed) return; if (x || !fi) set0(t, x); else { t.opts = ["", ...(t.opts || [])]; t.choice = 0; t.ruleLock = true; } };
  const F = (t, k) => { const x = t?.ctx?.f?.[k]; return Array.isArray(x) ? x[0] : x; }, T = (t) => `${tags(t).join("|")}|${t?.tg || ""}`, PL = (t) => /Pl[.+]Nom/.ltx(T(t));
  const nm = (t) => names.has(t) || !!t?.name, NOM = (t) => t && !t.fixed && !nm(t) && isN(t) && /(Sg|Pl)[.+]Nom/.ltx(T(t)), PRF = (t) => /PrfPrc/.ltx(T(t));
  const the = (t) => { const c = cur(t).lrp(/^(?:you |they |we |he |she |it )?(?:the |a |an |some )?/, ""); if (c && !/^(my|your|his|her|our|their|this|that|these|those|to|in|from|with|of) /.ltx(c)) set(t, `the ${c}`); };
  const den = (t) => { const d = F(t, PL(t) ? "Pl+Def" : "Sg+Def"); if (d && cur(t) !== d && !/ (min|mitt|mine|din|ditt|dine|hans|hennes|hans\/hennes|vår|vårt|våre|deres)$/.ltx(cur(t))) set(t, d); };
  const L = toks.length, w = toks.map(low), POSS = /^(mu|du|su|min|din|sin)$/, one = !toks.slice(0, -1).some(stop) && !toks.some((t) => t.fixed);
  const AUX = /^(lean|leat|lea|leago|leatgo|leango|ledjen|ledjet|lei|leigo|leimmet|leiddet|ledje|ledjego|leimme|leigga|leahppi|leaba|letne)$/;
  const an = (t) => (typeof segAn === "function" && t?.clean ? segAn(low(t)) : []);
  // Viikonpäivä ajan ilmauksena norjaksi ja suomeksi (testaus 26.12.)
  if (!en) toks.forEach((t, i) => {
    if (!/^(vuossárgga|maŋŋebárgga|disdaga|gaskavahk?ku|duorastaga|bearjadaga|láv[vo]+rdaga|lávvardaga|sotnabeaiv(vi|ve))$/.ltx(w[i])) return;
    const p = i && !stop(toks[i - 1]) ? w[i - 1] : "", n = stop(t) ? "" : w[i + 1] || "", c = cur(t);
    const DAY = nb ? { v: "mandag", m: "tirsdag", d: "tirsdag", g: "onsdag", du: "torsdag", b: "fredag", l: "lørdag", s: "søndag" } : { v: "maanantaina", m: "tiistaina", d: "tiistaina", g: "keskiviikkona", du: "torstaina", b: "perjantaina", l: "lauantaina", s: "sunnuntaina" };
    const day = DAY[/^du/.ltx(w[i]) ? "du" : w[i][0]];
    // Mun oidnen su disdaga = näin hänet tiistaina / så ham/henne på tirsdag (ei hänen tiistainaan)
    if (POSS.test(p) && i > 1 && (/^(V|L)/.ltx(toks[i - 2].tg || "") || q && /go$/.ltx(w[i - 2])) && (!n || stop(t))) {
      const k = { __proto__: null, mu: 0, du: 1, su: 2, min: 3, din: 4, sin: 5 }[p];
      set(toks[i - 1], nb ? ["meg", "deg", "ham/henne", "oss", "dere", "dem"][k] : ["minut", "sinut", "hänet", "meidät", "teidät", "heidät"][k]);
      if (nb && / på$/.ltx(cur(toks[i - 2]))) set(toks[i - 2], cur(toks[i - 2]).lrp(/ på$/, ""));
      set(t, nb ? `på ${day}` : day); return;
    }
    // vuossárgga rájes = fra mandag (har + partisiippi: siden mandag); Bearjadaga aviisa = Fredagens avis
    if (nb && n === "rájes" && /^siden /.ltx(c) && !toks.slice(0, i).some(PRF)) set(t, `fra ${day}`);
    const x = stop(t) ? null : toks[i + 1];
    if (nb && x && new RegExp(`^(?:en |et |ei )?${day}$`, "i").ltx(c) && NOM(x) && !/^(boahtte|mannan|juohke|dán|dan)$/.ltx(p) && (stop(x) || i + 2 >= L || AUX.test(w[i + 2])) && !toks.slice(0, i).some((y) => /^V\./.ltx(y.tg || ""))) { set(t, `${day}ens ${cur(x).lrp(/^(en|et|ei) /, "")}`); set(x, ""); }
    if (fi && n === "diibmu" && c === day.lrp(/na$/, "n")) set(t, day);  // torstaina kello viisi
    // Boahtte sotnabeaivvi Máhtte boahtá = Tulevana sunnuntaina Máhtte tulee (ei "tulevan sunnuntain Máhtte")
    if (fi && n && nm(toks[i + 1]) && (/^(V|L)\./.ltx(toks[i + 2]?.tg || "") || AUX.test(w[i + 2] || "") || /^(ii|eai|eaba)$/.ltx(w[i + 2] || "")) && c === day.lrp(/na$/, "n")) { set(t, day); if (/^(tulevan|seuraavan|ensi)$/i.ltx(cur(toks[i - 1] || t))) set(toks[i - 1], cur(toks[i - 1]).lrp(/van$/, "vana")); }
    // Boahtte / juohke / mannan bearjadaga = neste / hver / forrige fredag (ei "på kommende", "på hver")
    if (nb && /^(boahtte|juohke|mannan)$/.ltx(p) && new RegExp(`${day}$`).ltx(c)) { set(toks[i - 1], { __proto__: null, boahtte: "neste", juohke: "hver", mannan: "forrige" }[p]); set(t, day); }
  });
  // Sotnabeaivi lea buorre beaivi = Søndagen er en god dag (artikkeli puuttui ajan sanalta)
  if (nb) toks.forEach((t, i) => {
    if (w[i] === "beaivi" && i > 1 && cur(t) === "dag" && (/^A/.ltx(toks[i - 1].tg || "") || an(toks[i - 1]).some((x) => x.pos === "A")) && /^\p{Ll}+$/u.ltx(cur(toks[i - 1])) && !/^(hver|neste|forrige|samme|hele|en|god)$/.ltx(cur(toks[i - 1])) | (w[i - 1] === "buorre" && cur(toks[i - 1]) === "god") && /^(lea|lei|leago|leigo)$/.ltx(w[i - 2])) set(toks[i - 1], `en ${cur(toks[i - 1])}`);
  });
  // Norjan V2, kun virke alkaa ajan ilmauksella: Vuossárgga iđđes mun barggan = På mandag om morgenen arbeider jeg
  if (nb && one && !q && /^(vuossárgga|maŋŋebárgga|disdaga|gaskavahk?ku|duorastaga|bearjadaga|láv[vo]+rdaga|lávvardaga|sotnabeaiv(vi|ve)|boahtte|juohke|mannan|dán)$/.ltx(w[0])) {
    const WD = /^(vuossárgga|maŋŋebárgga|disdaga|gaskavahk?ku|duorastaga|bearjadaga|láv[vo]+rdaga|lávvardaga|sotnabeaiv(vi|ve))$/;
    let k = /^(boahtte|juohke|mannan|dán)$/.ltx(w[0]) ? 1 : 0;
    if (WD.test(w[k])) {
      k++; if (/^(iđđes|eahkes|iđit|eahket)$/.ltx(w[k])) k++; else if (/^(ja|dahje)$/.ltx(w[k]) && WD.test(w[k + 1])) k += 2;
      if (POSS.test(w[k]) && !cur(toks[k]) && /^N\.Sg\.Nom/.ltx(toks[k + 1]?.tg || "")) k++;  // mu eadni = moren min
      const neg = /^(in|it|ii|eat|ehpet|eai|ean|eahppi|eaba)$/.ltx(w[k + 1]) && cur(toks[k + 1]) === "ikke";
      const sj = toks[k], own = /^N\.Sg\.Nom/.ltx(sj?.tg || "") && POSS.test(w[k - 1]), v = toks[k + (neg ? 2 : 1)], V = v ? cur(v) : "";
      const m = /^(\p{Ll}+)(?: (.+))?$/u.lex(V), name = nm(sj);
      if (sj && v && m && (/^(mun|don|son|mii|dii|sii|moai|doai|soai)$/.ltx(w[k]) || name || own) && /^(V|L)\./.ltx(v.tg || "") && !/Inf|PrfPrc/.ltx(v.tg) && cur(sj) && (name || own || !/ /.ltx(cur(sj))) && !v.fixed && !toks[k - 1].fixed) {
        if (k === 1 && new RegExp("^(man|tirs|ons|tors|fre|lør|søn)dag$", "i").ltx(cur(toks[0]))) set(toks[0], `på ${cur(toks[0]).toLowerCase()}`);
        // Nimen teksti ei vaihdu (kiinteä): verbi viikonpäivän perään
        if (name) set(toks[k - 1], `${cur(toks[k - 1])} ${m[1]}`); else set(sj, `${m[1]} ${cur(sj)}`);
        set(v, m[2] || "");
      }
    }
  }
  // Mannan duorastaga borggai = Last Thursday it blizzarded; Mannan vahku arvvii = Last week it rained (subjekti puuttui)
  if (en) toks.forEach((t, i) => {
    if (i && /^(borgá|borggai|arvá|arvvii|muohttá|muohttii|bieggá|bieggai)$/.ltx(w[i]) && /^(blizzard|rain|snow|blow|will )/.ltx(cur(t)) && !/\bit\b/.ltx(cur(t)) && toks.slice(0, i).every((x, k) => !stop(x) && (/^Adv/.ltx(x.tg || "") || /^(mannan|boahtte|dán|ikte|odne|ihttin|ihkku)$/.ltx(w[k]) || /^N\.Sg\.(Gen|Acc)/.ltx(x.tg || "") && /^(?:on |in the )?(?:\w+day|week|year|month|night|winter|summer|autumn|spring|morning|evening)$/i.ltx(cur(x))))) set(t, `it ${cur(t)}`);
    // Mun lean bargan vuossárgga rájes = I have worked since Monday (ei "have done from")
    if (w[i] === "rájes" && i && toks.slice(0, i).some((x) => /PrfPrc/.ltx(x.tg || ""))) { const y = toks.slice(0, i).find((x) => /^from\b/.ltx(cur(x))); if (y) set(y, cur(y).lrp(/^from (on )?/, "since ")); const b = w.indexOf("bargan"); if (y && b >= 0 && b < i && cur(toks[b]) === "done" && toks[b + 1] === y) set(toks[b], "worked"); }
  });
  // Mun boađán maŋŋebárgga = I come on Tuesday; Sotnabeaivvi mii leat = On Sunday we are (oli "Sunday's we"; testaus 26.12.). Bearjadaga aviisa = Friday's newspaper
  if (en && L > 1) toks.forEach((t, i) => {
    if (w[i + 1] === "rájes" && /\bon \w+day$/.ltx(cur(t))) set(t, cur(t).lrp(/\bon (?=\w+day$)/, ""));  // vuossárgga rájes = from Monday
    if (!/^(vuossárgga|maŋŋebárgga|disdaga|gaskavahk?ku|duorastaga|bearjadaga|láv[vo]+rdaga|lávvardaga|sotnabeaiv(vi|ve))$/.ltx(w[i])) return;
    const m = /^((?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day)('s)?$/.lex(cur(t)), n = stop(t) ? null : toks[i + 1];
    if (!m || i && !stop(toks[i - 1]) && /^(boahtte|mannan|ovddit|maŋit|dán|dan|dien|duon|juohke|ovdal|maŋŋel|maŋŋil|gitta|ja|dahje|vai|earret)$/.ltx(w[i - 1]) || i && stop(toks[i - 1]) && (i === L - 1 || stop(t))) return;
    // Oidnetgo mu vuossárgga? = Did you see me on Monday? (oli my)
    if (i && POSS.test(w[i - 1]) && /^(my|your|his|her|our|their)$/.ltx(cur(toks[i - 1])) && (!n || !(NOM(n) || isN(n)))) set(toks[i - 1], { __proto__: null, mu: "me", du: "you", su: "him", min: "us", din: "you", sin: "them" }[w[i - 1]]);
    if (m[2] && n && !(/^(PP\.Nom|V|L|NEG|Adv|CS)/.ltx(n.tg || "") || AUX.test(w[i + 1]) || /^(mun|don|son|mii|dii|sii|moai|doai|soai|in|it|ii|eat|ehpet|eai)$/.ltx(w[i + 1]) || nm(n))) return;
    if (n && /^(rájes|rádjai|maŋŋel|maŋŋil|ovdal)$/.ltx(w[i + 1])) return;
    set(t, `on ${m[1]}`);
    // Sotnabeaivvi ii leat skuvla = On Sunday there is no school
    if (n && w[i + 1] === "ii" && w[i + 2] === "leat" && L === i + 4 && NOM(toks[i + 3])) { set(n, "there is"); set(toks[i + 2], "no"); set(toks[i + 3], cur(toks[i + 3]).lrp(/^(a|an|the) /, "")); }
    if (n && /^(iđđes|eahkes)$/.ltx(w[i + 1]) && /^in the (morning|evening)$/.ltx(cur(n))) set(n, cur(n).slice(7));
  });
  if (one && !fi) toks.forEach((t, p) => {
    // Máhtte lea meahccái mannan = Máhtte has gone to the forest / har gått til utmarka: partisiippi ennen määritteitä
    const sure = /^[VL]\.PrfPrc/.ltx(t.tg || "");
    if (/^(nelgon|váiban)$/.ltx(low(t)) && /^(hungry|tired|sulten|sultne|sliten|slitne)$/.ltx(cur(t))) return;  // tila eikä perfekti
    if (!(p === L - 1 || stop(t)) || !(sure || !t.tg && (en || t.ctx?.pos === "V") && an(t).some((x) => x.tag === "PrfPrc"))) return;
    let a = p - 1; while (a >= 0 && !AUX.test(w[a])) a--;
    if (a < 0 || toks.slice(a + 1, p).some((x, i) => /^(V|L|NEG|CC|CS)\b/.ltx(x.tg || "") && !(i === 0 && w[a + 1] === "go") || /^(ahte|go|gos|goas|gii|mii|maid|ja|dahje|muhto)$/.ltx(w[a + 1 + i]) && !(i === 0 && w[a + 1] === "go"))) return;
    const go = w[a + 1] === "go", ask = go || /go$/.ltx(w[a]);
    let k = a + 1 + (go ? 1 : 0), sj = null;
    if (ask) { const ps = POSS.test(w[k]) && NOM(toks[k + 1]) ? 1 : 0; const x = toks[k + ps]; if (!x || !(nm(x) || NOM(x) || /^PP\.Nom/.ltx(x.tg || ""))) return; sj = ps ? null : x; k += ps + 1; }
    while (k < p && /^Adv/.ltx(toks[k].tg || "") && !/^(ikte|odne|ihttin|ihkku|dál|dan|doppe|dáppe|dohko|deike|ruoktot|olggos|sisa|olgun|siste|guhká|ovttas|okto|máŋgii)$/.ltx(w[k])) k++;
    const mid = toks.slice(k, p); let f = mid.find((x) => cur(x) && !/^Adv/.ltx(x.tg || "")) || mid.find((x) => cur(x)); let v = cur(t).lrp(/^(?:have|has|had|har|hadde|har vært) (?!to$)/, "");
    // Tulkinta puuttuu (tg): vain, kun välissä on kohde tai määrite taivutetussa muodossa
    if (mid.some((x) => !(/^(N|PP|PD|A|Num|M|Po|Pr|Adv|Pron|D)\b/.ltx(x.tg || "") || !x.tg && (nm(x) || isN(x) || an(x).some((y) => y.pos !== "V"))) || /^(N|PP|PD)\.((Sg|Pl|Du)\.)?Nom/.ltx(x.tg || "") || !x.tg && !/^(máŋga|moadde|guokte|golbma|njeallje|vihtta|guhtta|čieža|gávcci|ovcci|logi)$/.ltx(low(x)) && an(x).length && an(x).every((y) => /Nom$/.ltx(y.tag)))) return;
    if (!sure && !f || !f && !go && sj && /^PP/.ltx(sj.tg || "") || /^kanskje$/.ltx(v) || /^(were|was|weren't|wasn't) .*born$/i.ltx(toks.map(cur).filter(Boolean).join(" "))) return;
    if (en && /^to \p{Ll}+$/u.ltx(v)) v = (typeof engForms === "function" && engForms(v.slice(3), "V")?.PrfPrc) || v;
    if (nb && v === "dradd") v = "dratt";
    if (en && lem(t) === "bargat" && mid.length === 1 && /^(dan|dán|dien|duon|maid|dakkára)$/.ltx(low(mid[0]))) v = "done";
    // Jälkisana näkyy ennen pääsanaansa (váimmu vuolde = under hjertet): partisiippi sen eteen
    if (nb && f) { const g = mid[mid.indexOf(f) + 1]; if (g && cur(g) && (/^Po/.ltx(g.tg || "") || g.ctx?.pos === "Po")) f = g; }
    if (en && f && /^(deike|dohko|ikte|odne|dál|ihttin)$/.ltx(low(f))) return;
    if (!/^\p{Ll}+$/u.ltx(v) || en && /^(be|do|go|see|eat|take|give)$/.ltx(v)) return;
    const past = /^l(ed|ei)/.ltx(w[a]), neg = toks.slice(0, a).find((x) => /^(in|it|ii|ean|eat|eai|ehpet)$/.ltx(low(x)));
    if (f) {
      if (en && v === "left" && /^to /.ltx(cur(f))) set(f, `for ${cur(f).slice(3)}`);
      // Viessu lea mu áhči huksen = isäni rakentama (tekijä genetiivissä): jää ennalleen
      if (!ask && toks[a - 1] && NOM(toks[a - 1]) && !human(toks[a - 1]) && mid.length && human(mid[mid.length - 1]) && !/(Ill|Loc|Com)/.ltx(T(mid[mid.length - 1]))) return;
      // Biret lea sutnje reivve čállán = has written the letter to him
      const full = mid.filter((x) => cur(x)), nam = nm(f) || f.unknown;
      if (nam) { let z = toks.indexOf(f) - 1; while (z > 0 && !cur(toks[z])) z--; const h = toks[z]; if (z < 0 || nm(h) || !cur(h)) return; const c = cur(h); set(h, `${c} ${v}`); if (cur(h) !== `${c} ${v}`) return; }
      else {
        if (full.length === 2 && f === full[0] && !nm(full[1]) && /Ill/.ltx(T(f)) && /^(to|til) /.ltx(cur(f)) && /Acc/.ltx(T(full[1])) && !/^(to|til) /.ltx(cur(full[1]))) { const x = cur(f); set(f, cur(full[1])); set(full[1], x); }
        const c = cur(f); set(f, `${v} ${c}`);
        if (cur(f) !== `${v} ${c}`) return;
      }
      set(t, "");
      const HV = en ? { is: "has", are: "have", am: "have", was: "had", were: "had" } : { er: "har", var: "hadde" };
      for (const x of toks.slice(0, a + 1)) { const c = cur(x), m = (en ? /^(.* )?(is|are|am|was|were)$/i : /^(.* )?(er|var)$/i).exec(c); if (m && (x === toks[a] || lem(x) === "leat")) set(x, `${m[1] || ""}${HV[m[2].toLowerCase()]}`); }
      if (nb && neg && /^ikke$/i.ltx(cur(neg)) && !toks.slice(0, a + 1).some((x) => /\bha(r|dde)\b/i.ltx(cur(x)))) set(neg, `${past || w[a] === "lean" ? "hadde" : "har"} ikke`);
    }
    if (ask && a === 0) {
      if (nb) { set(toks[0], past ? "Hadde" : "Har"); if (go) set(toks[1], ""); if (!f) set(t, v); if (sj && NOM(sj)) den(sj); }
      if (en && sj) { if (!/^PP/.ltx(sj.tg || "")) set(toks[0], past ? "Had" : PL(sj) && !nm(sj) ? "Have" : "Has"); else if (/^(are|is|were|was) /i.ltx(cur(toks[0]) + " ")) set(toks[0], past ? "Had" : /Sg3/.ltx(sj.tg) ? "Has" : "Have"); if (go) set(toks[1], ""); if (!f) set(t, v); if (NOM(sj)) the(sj); }
    }
  });
  // Leahppigo doai ruovttus? = Er dere to hjemme? (pronomini jäi myös verbiin); Ledjego doai = Olitteko te
  if (q && toks[1] && /go$/.ltx(w[0]) && /^(moai|doai|soai)$/.ltx(w[1])) {
    if (nb) { const c = cur(toks[0]), x = c.lrp(/^\(2\) (?:vi|dere|de) /i, "").lrp(/^(\p{L}+) (?:vi|dere|de)$/iu, "$1"); if (x !== c) set(toks[0], x); }
    if (fi && w[1] === "doai" && /^olivatko$/i.ltx(cur(toks[0]))) set(toks[0], "olitteko");
  }
  toks.forEach((t, i) => {
    const c = cur(t), p = toks.slice(0, i).reverse().find((x) => cur(x));
    const NEG = /^(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai|ale|allet)(go)?$/, neg = w.some((x) => NEG.test(x));
    // Mun gulan du = kuulen sinut; Son gullá mu = kuulee (ei alkaa kuulla). Kielto ja kysymys: partitiivi
    if (fi && w[i] === "gullá" && /^alkaa kuulla$/i.ltx(c)) set(t, "kuulee");
    if (fi && POSS.test(w[i]) && !neg && !q && i > 0 && (i === L - 1 || stop(t)) && /^(gulan|gulat|gullá|gullen|gulai|gulaimet|gullat|gullet)$/.ltx(w[i - 1])) { const A = { __proto__: null, minua: "minut", sinua: "sinut", "häntä": "hänet", "meitä": "meidät", "teitä": "teidät", "heitä": "heidät" }[c.toLowerCase()]; if (A) set(t, A); }
    // váldit mu fárrui = ottaa minut mukaan; boahtit / vuolgit mu fárrui = tulla mukaani / come with me / bli med meg
    if (w[i] === "fárrui" && i > 0 && POSS.test(w[i - 1])) {
      const k = { __proto__: null, mu: 0, du: 1, su: 2, min: 3, din: 4, sin: 5 }[w[i - 1]], take = w.slice(0, i - 1).some((x) => /^(vál(dd|d)|doalv|dolv|viež)/.ltx(x)), come = w.slice(0, i - 1).some((x) => /^(boa[đh]|bođ|boht|bohte|vuolg|vulg|vuljii)/.ltx(x));
      if (fi && take) { set(toks[i - 1], (neg ? ["minua", "sinua", "häntä", "meitä", "teitä", "heitä"] : ["minut", "sinut", "hänet", "meidät", "teidät", "heidät"])[k]); set(t, "mukaan"); }
      if (fi && come && !take) { set(toks[i - 1], ["minun", "sinun", "hänen", "meidän", "teidän", "heidän"][k]); set(t, ["mukaani", "mukaasi", "mukaansa", "mukaamme", "mukaanne", "mukaansa"][k]); }
      if ((en || nb) && come && !take) { set(toks[i - 1], en ? "with" : "med"); set(t, (en ? ["me", "you", "him", "us", "you", "them"] : ["meg", "deg", "ham/henne", "oss", "dere", "dem"])[k]); }
    }
    // Áhčči lea vuolgán meahccái bivdit = metsästämään / for å jakte / to hunt; mearas, jávrris = kalastamaan
    if (w[i] === "bivdit" && !t.fixed && (i === L - 1 || stop(t)) && !toks.some((x) => /Acc/.ltx(x.tg || ""))) {
      const at = w.slice(0, i), sea = at.some((x) => /^(merrii|mearas|jávrái|jávrris|johkii|jogas)$/.ltx(x));
      if (sea || at.some((x) => /^(meahccái|meahcis|vuovdái|vuovddis|duoddarii|duoddaris)$/.ltx(x))) set(t, sea ? (en ? "to fish" : nb ? "for å fiske" : "kalastamaan") : en ? "to hunt" : nb ? "for å jakte" : "metsästämään");
    }
    // Dat han lea buorre! (sävypartikkeli): ei "skua" eikä "vel"
    if (w[i] === "han" && i > 0 && !stop(toks[i - 1]) && (en || nb)) set(t, "");
    // Son ii leat boahtán vel = He hasn't come yet
    if (en && w[i] === "vel" && c === "still" && (i === L - 1 || stop(t)) && w.slice(0, i).some((x) => /^(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai)$/.ltx(x))) set(t, "yet");
    if (en && p && / in$/.ltx(cur(p)) && /^to (the|a|my|your|his|her|our|their) /.ltx(c)) set(t, c.slice(3));
    // In mun máhttán dan = I couldn't do it (kuten Mun in máhttán dan)
    if (en && /didn't begin to know$/.ltx(c)) { set(t, c.replace("didn't begin to know", "couldn't do")); }
  });
  if (!q || !one) return;
  // Borrágo beana? = Does the dog eat? / Spiser hunden?
  if (!fi && /go$/.ltx(w[0]) && w[0].length > 4 && !AUX.test(w[0]) && /^(V\.|$)/.ltx(toks[0].tg || "") && !/^(ii|eai|in|it)go$/.ltx(w[0]) && NOM(toks[1])) { if (nb && !/^det /i.ltx(cur(toks[0]))) den(toks[1]); if (en && /^(do|does|did)$/i.ltx(cur(toks[0]))) the(toks[1]); }
  // Boahtágo mu áhčči / dát busse / dat? = Does my father come? / Kommer faren min?; Bargágo son? = Does he work?
  if (!fi && /go$/.ltx(w[0]) && w[0].length > 4 && !AUX.test(w[0]) && typeof segAn === "function" && segAn(w[0].slice(0, -2)).some((x) => /^Ind\+(Prs|Prt)\+(Sg|Du|Pl)3$/.ltx(x.tag))) {
    const e = POSS.test(w[1]) && NOM(toks[2]) || /^(dat|dát)$/.ltx(w[1]) && NOM(toks[2]) ? 2 : /^(dat|dát)$/.ltx(w[1]) ? 1 : 0, c = cur(toks[0]), m = /^(does|do|did) (\p{L}+)$/iu.lex(c);
    const work = /^barg/.ltx(w[0]) && !toks.slice(1).some((t) => /Acc/.ltx(t.tg || "") || /^(maid|dan|dán)$/.ltx(low(t)));
    if (nb && e && /^man \p{L}/iu.ltx(c)) set(toks[0], c.slice(4));
    if (en && e && m) { set(toks[0], m[1]); set(toks[e], `${cur(toks[e])} ${work && m[2] === "do" ? "work" : m[2]}`); }
    if (en && work && /^works$/i.ltx(c) && / do$/.ltx(cur(toks[1]))) { set(toks[0], "does"); set(toks[1], cur(toks[1]).lrp(/ do$/, " work")); }
  }
  // Leago mu girjjis govva? = Is there a picture in my book? / Er det et bilde i boken min?
  { const a0 = /^(lea|lei)(go)?$/.lex(w[0]), k = w[1] === "go" ? 2 : 1, ps = POSS.test(w[k]) ? 1 : 0, l = toks[k + ps], n = toks[k + ps + 1];
    if (!fi && a0 && (a0[2] ? k === 1 : k === 2) && L === k + ps + 2 && l && !nm(l) && /(Sg|Pl)[.+]Loc/.ltx(T(l)) && !human(l) && NOM(n) && !PL(n)) {
      const c = cur(n).lrp(/^(?:a|an|the|en|ei|et) /, ""), lc = toks.slice(k, k + ps + 1).map(cur).filter(Boolean).join(" "), neu = nb && F(n, "Sg+Def") && /et$/.ltx(F(n, "Sg+Def")), fem = nb && /a$/.ltx(F(n, "Sg+Def") || "");
      if (/^\p{Ll}+$/u.ltx(c) && lc) {
        const mass = /^(bread|butter|meat|water|milk|money|coffee|tea|food|snow|room|time|vann|melk|penger|kaffe|te|mat|snø|plass|tid)$/.ltx(c);
        set(toks[0], en ? `${a0[1] === "lei" ? "was" : "is"} there` : `${a0[1] === "lei" ? "var" : "er"} det`); if (k === 2) set(toks[1], "");
        set(toks[k], `${mass ? "" : en ? (/^[aeiou]/.ltx(c) ? "an " : "a ") : neu ? "et " : fem ? "ei " : "en "}${c}`); if (ps) set(l, ""); set(n, lc);
      }
    } }
  // Iigo dus leat ruhta? = Don't you have money? / Har du ikke penger? / Eikö sinulla ole rahaa?
  const g = w[1] === "go" ? 2 : 1, P = { __proto__: null, mus: ["I", "jeg"], dus: ["you", "du"], sus: ["he", "han/hun"], mis: ["we", "vi"], dis: ["you", "dere"], sis: ["they", "de"] }[w[g]];
  if (P && /^(ii|eai|iigo|eaigo)$/.ltx(w[0]) && /go$/.ltx(w[g - 1]) && /^(leat|lean)$/.ltx(w[g + 1]) && L === g + 3 && NOM(toks[g + 2])) {
    const n = toks[g + 2], past = w[g + 1] === "lean", W = (x, i) => { for (let j = 0; j < g; j++) set(toks[j], j ? "" : x); set(toks[g], P[i]); set(toks[g + 1], i ? "ikke" : "have"); };
    if (en) W(past ? "Didn't" : P[0] === "he" ? "Doesn't" : "Don't", 0);
    if (nb) W(past ? "Hadde" : "Har", 1);
    if (fi) { set(toks[0], "Eikö"); set(toks[g + 1], past ? "ollut" : "ole"); const f = F(n, PL(n) ? "Pl+Par" : "Sg+Par"); if (f) set(n, String(f).split(" / ")[0]); }
  }
  // Man stuoris viessu lea? = How big is the house? / Hvor stort er huset?
  if (!fi && w[0] === "man" && toks[1] && /^A\./.ltx(toks[1].tg || "") && /^(lea|leat|lei|ledje)$/.ltx(w[L - 1])) {
    const ps = POSS.test(w[2]) ? 1 : 0, x = toks[2 + ps], dat = L === 4 && /^(dat|dát|diet|duot)$/.ltx(w[2]);
    if (L === 4 + ps && x && (dat || NOM(x) || !ps && nm(x))) {
      const lu = { __proto__: null, lea: ["is", "er"], leat: ["are", "er"], lei: ["was", "var"], ledje: ["were", "var"] }[w[L - 1]], neu = dat && F(toks[1], "Neu");
      const adj = neu ? String(neu).split(/ \/ |\//)[0] : cur(toks[1]).lrp(/^(?:the|a|an|is|are|was|were) (?:the |a |an )?/, "");
      set(toks[0], en ? "How" : "Hvor"); set(toks[1], `${adj} ${lu[en ? 0 : 1]}`); set(toks[L - 1], "");
      if (!dat && !ps && NOM(x)) (en ? the : den)(x);
    }
  }
  // Lea go olmmái oahpaheaddji? = Is the man a teacher? / Er mannen lærer?
  const b = /^(lea|lei)(go)?$/.lex(w[0]), s = w[1] === "go" ? 2 : 1;
  if (!fi && b && (b[2] ? s === 1 : s === 2) && L === s + 2 && (NOM(toks[s]) || nm(toks[s])) && NOM(toks[s + 1]) && !PL(toks[s + 1]) && human(toks[s + 1])) {
    if (nb) { set(toks[0], b[1] === "lei" ? "Var" : "Er"); if (s === 2) set(toks[1], ""); if (NOM(toks[s])) den(toks[s]); }
    if (en) { set(toks[0], b[1] === "lei" ? "Was" : "Is"); if (s === 2) set(toks[1], ""); if (NOM(toks[s])) the(toks[s]); const c = cur(toks[s + 1]); if (/^\p{Ll}+$/u.ltx(c)) set(toks[s + 1], `${/^[aeiou]/.ltx(c) ? "an" : "a"} ${c}`); }
  }
}
// Beta.4:n lista (25.12.): kysymykset, joissa liite on erillään tai verbi on ledjego / eaigo / gos ledje
function senTail4(toks, lang, cur, set0, { low, lem, tags, stop, names, isN, q }) {
  const en = lang === "eng", nb = lang === "nob", fi = lang === "fin", set = (t, x) => { if (t.fixed) return; if (x || !fi) set0(t, x); else { t.opts = ["", ...(t.opts || [])]; t.choice = 0; t.ruleLock = true; } };
  const F = (t, k) => { const x = t?.ctx?.f?.[k]; return Array.isArray(x) ? x[0] : x; }, T = (t) => `${tags(t).join("|")}|${t?.tg || ""}`, PL = (t) => /Pl[.+]Nom/.ltx(T(t));
  const NOM = (t) => t && !t.fixed && !t.name && !names.has(t) && isN(t) && /(Sg|Pl)[.+]Nom/.ltx(T(t)), PRF = (t) => /PrfPrc/.ltx(T(t));
  const the = (t) => { const c = cur(t).lrp(/^(?:you |they |we |he |she |it )?(?:the |a |an |some )?/, ""); if (c && !/^(my|your|his|her|our|their|this|that|these|those|to|in|from|with|of) /.ltx(c)) set(t, `the ${c}`); };
  const den = (t) => { const d = F(t, PL(t) ? "Pl+Def" : "Sg+Def"); if (d && cur(t) !== d && !/ (min|mitt|mine|din|ditt|dine|hans|hennes|vår|vårt|våre|deres)$/.ltx(cur(t))) set(t, d); };
  const L = toks.length, w = toks.map(low), go = w[1] === "go" && !stop(toks[0]);
  // Ikte ii muohttán = Yesterday it didn't snow / I går snødde det ikke (ei he, det puuttui); Iigo arván ikte? = Didn't it rain yesterday?
  if (!fi) toks.forEach((t, i) => {
    const v = toks[i + 1], VB = { __proto__: null, "muohttán": ["snow", "snødde"], muohte: ["snow", "snør"], "arván": ["rain", "regnet"], arvve: ["rain", "regner"] }[w[i + 1]], qu = w[i] === "iigo";
    if (!VB || !(w[i] === "ii" || qu && !i) || t.fixed || v.fixed || w.slice(0, i).includes("son")) return;
    const past = /n$/.ltx(w[i + 1]), k = past ? "didn't" : "doesn't", inv = qu || i > 0;
    set(t, en ? (qu ? `${past ? "Didn't" : "Doesn't"} it` : `${i ? "it" : "It"} ${k}`) : inv ? (i ? "" : VB[1][0].toUpperCase() + VB[1].slice(1)) : "ikke"); set(v, en ? VB[0] : inv ? (i ? `${VB[1]} det ikke` : "det ikke") : `Det ${VB[1]}`);
  });
  // Jugat go gáfe? = Juotko kahvia?; Borat go guoli? = Syötkö kalaa?
  if (fi) toks.forEach((t, i) => { const v = toks[i - 2]; if (!v || w[i - 1] !== "go" || !/^(juhkat|borrat)$/.ltx(lem(v)) || t.fixed || !/^(gáfe|deaja|čázi|mielkki|vuola|viinni|kakao|láibbi|guoli|bierggu|suohkada|borramuša|biepmu|mállása|vuoja)$/.ltx(w[i])) return; const f = F(t, "Sg+Par"); if (f) set(t, f); });
  if (en) toks.forEach((t, i) => { if (w[i] === "ođđasat" && /^something new$/.ltx(cur(t))) { set(t, "news"); if (i && /^are there$/i.ltx(cur(toks[0]) + (i > 1 && cur(toks[1]) ? " " + cur(toks[1]) : ""))) { set(toks[0], "Is there"); if (i > 1) set(toks[1], ""); set(t, "any news"); } } });
  // Ođđasat leat buorit = The news is good / Nyhetene er gode / Uutiset ovat hyvät (ei uudet; B170-212)
  if (w[0] === "ođđasat" && L > 2 && /^(leat|ledje|eai|bohtet|bohte|čájehit|muitalit|muitaledje|gullojit|gullojedje)$/.ltx(w[1] || "")) {
    set(toks[0], fi ? "Uutiset" : nb ? "Nyhetene" : "The news");
    if (nb) { const c = cur(toks[1]); if (/ det$/.ltx(c)) set(toks[1], c.slice(0, -4)); else if (/^de /.ltx(c)) set(toks[1], c.slice(3)); }
    if (en) for (const x of toks.slice(1, 3)) { const c = cur(x), v = { __proto__: null, are: "is", were: "was", "aren't": "isn't", "weren't": "wasn't", "are not": "is not", "were not": "was not", come: "comes" }[c]; if (v) set(x, v); }
  }
  if (q && !toks.slice(0, -1).some(stop) && !toks[0].fixed) {
    const b = /^(lea|leat|lei|ledje)(go)?$/.lex(w[0]), s = go ? 2 : 1, x = toks[s];
    // Leat go biillat boarrásat? = Are the cars old? / Er bilene gamle?; Ledjego mánát skuvllas? = Were the children at school?
    if (b && (b[2] ? !go : go) && NOM(x) && L > s + 1 && !toks.slice(s + 1).some((t) => PRF(t) || /^(V|L|NEG)/.ltx(t.tg || "") || t.ctx?.pos === "V" || NOM(t))) {
      if (en) { set(toks[0], { __proto__: null, lea: "Is", leat: "Are", lei: "Was", ledje: "Were" }[b[1]]); if (go) set(toks[1], ""); the(x); }
      if (nb) { set(toks[0], /^le(a|at)$/.ltx(b[1]) ? "Er" : "Var"); if (go) set(toks[1], ""); den(x); }
    }
    // Gos ledje mánát? = Where were the children? / Hvor var barna?; Gos leat guokte máná? = Where are the two children?
    if (w[0] === "gos" && /^(leat|ledje)$/.ltx(w[1])) {
      const num = L === 4 && /^M\./.ltx(toks[2].tg || "") && isN(toks[3]);
      if (L === 3 && NOM(toks[2]) && PL(toks[2]) || num) {
        if (en && /^where (are|were)( you| they)?$/i.ltx(cur(toks[0]))) { set(toks[0], w[1] === "leat" ? "where are" : "where were"); set(toks[1], ""); the(toks[2]); }
        if (nb && !num) { set(toks[1], w[1] === "leat" ? "er" : "var"); den(toks[2]); }
      }
      // Gos leat dat girjjit? = Missä ovat ne kirjat? (oli "ne kirja")
      if (fi && L === 4 && /^(dat|dát|diet|duot)$/.ltx(w[2]) && isN(toks[3]) && /Pl[.+]Nom/.ltx(T(toks[3])) && /^(ne|nämä|nuo)$/.ltx(cur(toks[2]))) { const m = typeof finMuotoForms === "function" && finMuotoForms(cur(toks[3]), "N")?.["Pl+Nom"]; if (m?.[0]) set(toks[3], m[0]); }
    }
    // Lea go du biila ođas? = Er bilen din ny? (ei "Er det bilen din nytt")
    if (nb && b && L === s + 3 && /^(mu|du|su|min|din|sin)$/.ltx(w[s]) && NOM(toks[s + 1]) && !PL(toks[s + 1]) && toks[s + 2].ctx?.pos === "A" && / (min|mitt|din|ditt|hans|hennes|hans\/hennes|vår|vårt|deres)$/.ltx(cur(toks[s + 1]))) {
      const f = toks[s + 2].ctx.f, one = (x) => String(Array.isArray(x) ? x[0] : x || "").split(/ \/ |\//)[0], neu = /et$/.ltx(one(F(toks[s + 1], "Sg+Def"))), v = one(neu ? f?.Neu : f?.Pos);
      set(toks[0], /^le(a|at)$/.ltx(b[1]) ? "er" : "var"); if (go) set(toks[1], ""); if (v && [one(f.Pos), one(f.Neu)].includes(cur(toks[s + 2]))) set(toks[s + 2], v);
    }
    // Eaigo biillat leat ođđasat? = Aren't the cars new? / Er ikke bilene nye?
    if (/^(iigo|eaigo)$/.ltx(w[0]) && NOM(toks[1]) && /^(leat|lean)$/.ltx(w[2]) && L === 4 && /^(A\.|N\.(Sg|Pl)\.Loc)/.ltx(toks[3].tg || "")) {
      if (en) { set(toks[0], { __proto__: null, iigoleat: "Isn't", iigolean: "Wasn't", eaigoleat: "Aren't", eaigolean: "Weren't" }[w[0] + w[2]]); the(toks[1]); set(toks[2], ""); }
      if (nb) den(toks[1]);
      if (fi && w[0] === "eaigo" && PL(toks[1])) for (const [x, ps] of [[toks[1], "N"], [toks[3], "A"]]) { const m = typeof finMuotoForms === "function" && finMuotoForms(cur(x), ps)?.["Pl+Nom"]; if (m?.[0]) set(x, m[0]); }
    }
    // Leat go mánát boahtán? = Have the children come? / Ovatko lapset tulleet? (liite erillään)
    if (go && /^(leat|ledje)$/.ltx(w[0]) && NOM(toks[2]) && PL(toks[2]) && toks[3] && (PRF(toks[3]) || toks[3].ctx?.pos === "V" || /^V/.ltx(toks[3].tg || "") || /^(come|gone|eaten|slept|[a-z]+ed)$/.ltx(cur(toks[3])))) {
      if (en && /^(have|had) (you|they)$/i.ltx(cur(toks[0]))) { set(toks[0], w[0] === "leat" ? "have" : "had"); the(toks[2]); }
      if (fi && /^(ovatko|olivatko)$/i.ltx(cur(toks[0]))) set(toks[3], cur(toks[3]).lrp(/([nlrs])[uy]t(?= |$)/, "$1eet"));
    }
    // Galggatgo don boahtit? = Pitääkö sinun tulla? (ei "Pidätkö sinä tulla")
    const pr = toks[go ? 2 : 1], G = { __proto__: null, don: "sinun", dii: "teidän", sii: "heidän", son: "hänen", mii: "meidän", mun: "minun" }[low(pr)];
    if (fi && G && lem(toks[0]) === "galgat" && /^(pidätkö|pidättekö|pitävätkö|pidämmekö|pidänkö)$/i.ltx(cur(toks[0]))) { set(toks[0], "Pitääkö"); set(pr, G); }
    // Lea go dat jápmán? = Har det dødd? (ei "Har har det")
    if (nb && go && /^ledje$|^lei$/.ltx(w[0]) && /^hadde$/i.ltx(cur(toks[0])) && /^hadde$/i.ltx(cur(toks[1]))) set(toks[1], "");
    // Leat go du mánát skuvllas? = Are your children …? / Er barna dine …?
    if (b && (b[2] ? !go : go) && /^(mu|du|su|min|din|sin)$/.ltx(w[s]) && isN(toks[s + 1]) && /Nom/.ltx(T(toks[s + 1])) && L > s + 2 && !toks.slice(s + 2).some((t) => PRF(t) || /^(V|L|NEG)/.ltx(t.tg || "") || t.ctx?.pos === "V")) {
      if (en && /^(are|were) (you|they)$/i.ltx(cur(toks[0]))) set(toks[0], cur(toks[0]).split(" ")[0]);
      if (nb && /^((er|var) det|det (er|var))$/i.ltx(cur(toks[0]))) set(toks[0], /var/i.ltx(cur(toks[0])) ? "var" : "er");  // Leago mu girji dáppe = Er boken min her
    }
    if (nb && go && w[2] === "dat") { const a = cur(toks[0]).toLowerCase(), c = toks.slice(1, 4).map(cur).join(" ").trim().toLowerCase(); const m = /^(har|hadde|er|var)( det)?$/.lex(a); if (m && new RegExp(`^${m[1]} det `).ltx(c)) set(toks[0], ""); else if (m?.[2] && /^(det|den)$/.ltx(cur(toks[2])) && L === 4 && !isN(toks[3])) set(toks[2], ""); }
  }
  toks.forEach((t, i) => {
    if (t.fixed) return;
    // Uksa lea lásas = Ovi on lukossa, The door is locked (nb låst; lássa = lukko)
    if (w[i] === "lásas" && !nb && (stop(t) || i === L - 1) && toks.slice(0, i).some((x) => /^(uksa|poarta|viessu|dállu|skáhppa|garáša|biila|gávpi|skuvla|girku)$/.ltx(lem(x)) && /Nom/.ltx(T(x))) && toks.slice(0, i).some((x) => lem(x) === "leat")) set(t, fi ? "lukossa" : "locked");
    // In máhttán dan = I couldn't do it
    if (en && w[i] === "dan" && /^it$/.ltx(cur(t)) && (stop(t) || i === L - 1) && /^(máhttán|máhte|sáhttán|sáhte)$/.ltx(w[i - 1]) && /(can|could|can't|couldn't|cannot)$/.ltx(toks.slice(0, i).map(cur).join(" ").trim())) set(t, "do it");
  });
}
// Järjestelmällisen haun korjaukset saamesta (B170-037–050, testaus 25.12.): kukin sääntö vaatii oman rakenteensa, muu jää ennalleen
function senTail3(toks, lang, cur, set0, { low, lem, tags, stop, names, isN, human, up, q }) {
  // Tyhjäksi: suomen set ei ota tyhjää sanaa, joten vastineluettelon alkuun pannaan tyhjä
  const set = (t, x) => { if (x || lang !== "fin") set0(t, x); else if (!t.fixed) { t.opts = ["", ...(t.opts || [])]; t.choice = 0; t.ruleLock = true; } };
  const en = lang === "eng", nb = lang === "nob", fi = lang === "fin", tg = (t) => String(t?.tg || ""), T = (t) => { let a = tags(t); if (!a.length && !tg(t) && t && typeof segAn === "function" && !names.has(t)) a = segAn(low(t)).filter((x) => x.pos === "N").map((x) => x.tag); return a.join("|") + "|" + tg(t); };
  const F = (t, k) => { const x = t?.ctx?.f?.[k]; return Array.isArray(x) ? x[0] : x; }, nom = (t) => /^PP\.Nom/.ltx(tg(t)), prt = (t) => /\.Prt\./.ltx(tg(t));
  const acc = (t) => !!t && (isN(t) || /\bSg\+Acc/.ltx(T(t)) && !t.name) && /Acc/.ltx(T(t)) && !/Nom|Loc|Ill|Com/.ltx(T(t)), PL = (t) => /Pl[.+]/.ltx(T(t)), animal = (t) => /^(beana|bussá|gáhttu|heasta|boazu|gussa|sávza|loddi|vuovssát)$/.ltx(lem(t));
  const sub = (t, a, b) => { const c = cur(t), x = c.replace(a, b); if (x !== c) set(t, x); return x !== c; }, hasV = (r, k = toks.length) => toks.slice(0, k).some((x) => r.test(lem(x)));
  const base = (t) => cur(t).lrp(/^(?:the|a|an|some|to the|to) /, "");
  toks.forEach((t, i) => {
    if (t.fixed) return;
    const w = low(t), p = toks[i - 1], n = toks[i + 1], n2 = toks[i + 2], n3 = toks[i + 3], first = i === 0 || stop(p), open = n && !stop(t);
    if (tg(t) === "V.I.Pl2" && first) { if (en) sub(t, /^they (?=\S)/i, ""); if (nb) sub(t, /^(du|dere|de) (?=\S)/i, ""); }
    // Máhtte orru Oslos = Máhtte bor i Oslo (nimi, ei verbi máhttet)
    if (nb && i === 0 && t.clean === "Máhtte" && /^man /.ltx(cur(t)) && lem(n) === "orrut") { t.name = false; t.unknown = false; set(t, "Máhtte"); sub(n, /^man /, ""); }
    // Testauksen erä 3 (B170-063 – -066)
    if (fi) {
      const neg = toks.slice(0, i).some((x) => /^(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai|ale|allet|igo|itgo|iigo|eaigo)$/.ltx(low(x)));
      const v = toks.slice(0, i).reverse().find((x) => /^V\./.ltx(tg(x)) || x.ctx?.pos === "V"), PRO = { __proto__: null, mu: ["minun", "minut", "minua"], du: ["sinun", "sinut", "sinua"], su: ["hänen", "hänet", "häntä"], min: ["meidän", "meidät", "meitä"], din: ["teidän", "teidät", "teitä"], sin: ["heidän", "heidät", "heitä"] }[w];
      // Kohde ensin, verbi ja tekijä perässä: Beatnaga veahkeha bárdni = Koiraa auttaa poika, Mu oinnii Biret = Minut näki Biret
      const V1 = first && open && /^V\.(Prs|Prt)\.|^V\.(Prs|Prt)/.ltx(tg(n)) && SEN_TRANS.test(lem(n)) ? n : null;
      if (V1 && !stop(V1) && n2 && (nom(n2) || names.has(n2) || isN(n2) && /Nom/.ltx(T(n2)) && (!/Acc|Gen/.ltx(T(n2)) || low(n2) === (lem(n2) || "").toLowerCase() && /Sg3$/.ltx(tg(V1))))) {
        const par = SEN_PARV.test(lem(V1));
        if (PRO) { if (cur(t).toLowerCase() === PRO[0]) set(t, up(i, PRO[par ? 2 : 1])); }
        else if (acc(t)) { const f = F(t, PL(t) ? (par ? "Pl+Par" : "Pl+Nom") : par ? "Sg+Par" : "Sg+Gen"); if (f) set(t, up(i, f)); }
      }
      // Beana ciellá olbmo = haukkuu ihmistä; kohde heti verbin perässä
      if (acc(t) && v === p && p && !stop(p) && !(open && (isN(n) || n.ctx?.pos === "Po" || n.ctx?.pos === "A")) && (/^(gáskit|ciellat|cielahit|dearvvahit|rámidit|soaibmat)$/.ltx(lem(p)) || lem(p) === "geahččat")) { const f = F(t, PL(t) ? "Pl+Par" : "Sg+Par"); if (f) set(t, f); }
      if (PRO && p === v && v && SEN_PARV.test(lem(v)) && !(open && isN(n)) && cur(t) === PRO[0]) set(t, PRO[2]);
      // nimi kieltolauseessa perusmuodon näköisenä: in dovdda Ántte = en tunne Ánttea
      if (neg && v === p && p && lauseNameId(t.clean || "") && /^\p{Lu}/u.ltx(t.clean || "") && !(open && isN(n)) && /^V\.(CN|ConNeg)/.ltx(tg(p)) && SEN_TRANS.test(lem(p)) && !/[aä]$/.ltx(cur(t).slice(t.clean.length))) { t.name = false; t.unknown = false; set(t, senFinName(lem(t) && lauseNameId(lem(t)) ? lem(t) : t.clean, "Par")); }
      // ennen + partitiivi: ovdal Máhte = ennen Máhttea
      if (/^ovdal$/.ltx(low(p)) && !stop(p) && !(open && isN(n)) && low(n) !== "go") { const nm = names.has(t) || lauseNameId(lem(t)) ? lem(t) : ""; if (nm && low(t) !== nm.toLowerCase()) { t.name = false; t.unknown = false; set(t, senFinName(nm, "Par")); } else if (acc(t) && lem(t) !== "juovllat") { const f = F(t, PL(t) ? "Pl+Par" : "Sg+Par"); if (f) set(t, f); } }
      // gáfe sohkkariin = kahvia sokerin kanssa
      if (/^(sohkkariin|honnegiin)$/.ltx(w) && /^(gáffe|deadja|láibi|suohkat|čáhci)$/.ltx(lem(p))) { const f = F(t, "Sg+Gen"); if (f) set(t, `${f} kanssa`); }
      // Galle olbmo bohte? = Kuinka monta ihmistä tuli?
      if (low(toks[i - 2]) === "galle" && /Pl3$/.ltx(tg(t)) && !stop(p)) { const c = cur(t), x = c.lrp(/^(tuli|läht?i|meni|asu|asui|ol|o)vat$/, (m, a) => ({ __proto__: null, ol: "oli", o: "on" }[a] || a)).lrp(/^(\p{L}+i)vat$/u, "$1").lrp(/^(\p{L}+)t$/u, (m, a) => (/^(\p{L}*[aeiouyäö])v[aä]$/u.ltx(a) ? m : m)); if (x !== c) set(t, x); }
      if (w === "geas" && first && toks.some((x) => /^(oažžut|gullat|oastit|luoikkahit|jearrat)$/.ltx(lem(x)))) sub(t, /^(k)enestä$/i, "$1eneltä");
      if (w === "dan" && lem(p) === "oažžut" && !neg) sub(t, /^sitä$/, "sen");
      if (/^oažžut$/.ltx(lem(toks[1])) ? false : w === "dan" && !neg && hasV(/^oažžut$/, i) && stop(t)) sub(t, /^sitä$/, "sen");
      // Girji lei buorre = hyvä (ei hyvää)
      if (w === "buorre" && /^(lea|lei)$/.ltx(low(p)) && (!open || !isN(n)) && toks.slice(0, i - 1).some((x) => isN(x) && /Sg\+?\.?Nom/.ltx(T(x)))) sub(t, /^hyvää$/, "hyvä");
    }
    // Testauksen erä 4 (B170-067, -068)
    const G = (l, k) => { let r = null; try { r = all(`SELECT ${k} AS g FROM dictionary WHERE sme_lemma = ? AND pos = 'A' AND ${k} != '' LIMIT 1`, [l])[0]; } catch (e) { /* ei tietokantaa */ } return String(r?.g || "").split(/[,;(]/)[0].trim(); };
    const SA = typeof segAn === "function" ? (x) => segAn(low(x)) : () => [];
    // hui bártái = erittäin huono-onninen (adjektiivi, ei illatiivi onnettomuuteen)
    // Son lea hutkái = kekseliäs, kreativ, creative (ei "to the device"): 325 adjektiivia on samannäköisiä kuin substantiivin
    // illatiivi. Vain lauseen lopussa (tai ja/muhto edellä): lea meahccái mannan on oikea illatiivi. Merkitys sanakirjasta.
    if (/[áu]i$/.ltx(w) && SA(t).some((a) => a.pos === "N" && a.tag === "Sg+Ill") && SA(t).some((a) => a.pos === "A" && a.tag === "Sg+Nom" && a.lemma === w)) {
      const adv = /^(hui|viehka|oalle|áibbas|menddo|issoras|nu)$/.ltx(low(p)) && !stop(p) && toks.slice(0, i).some((x) => lem(x) === "leat");
      const p2 = toks[i - 2], who = (x) => x && (names.has(x) || /^(mun|don|son|moai|doai|soai|mii|dii|sii)$/.ltx(low(x)));
      const np = n && !stop(t) && lem(p) === "leat" && SA(n).some((a) => a.pos === "N" && a.tag === "Sg+Nom") && (stop(n) || !toks[i + 2]);  // a creative person
      const place = /^(meahccái|jávrái|virgái|várrái|geassái|báktái|luohkkái)$/.ltx(w) && toks.slice(0, i).some(who);  // Son lea meahccái: metsään
      const end = !place && (stop(t) || !n || /^(ja|muhto|dahje)$/.ltx(low(n)) || en && np);
      const be = end && p && !stop(p) && (lem(p) === "leat" || p2 && !stop(p2) && (/Nom/.ltx(tg(p)) || names.has(p)) && (lem(p2) === "leat" || low(p2) === "go" && toks[i - 3] && lem(toks[i - 3]) === "leat" || /^(mu|du|su|min|din|sin)$/.ltx(low(p2)) && toks[i - 3] && !stop(toks[i - 3]) && lem(toks[i - 3]) === "leat"));
      if (adv || be) {
        const pick = (x) => String(x || "").split(/[,;(]/).map((y) => y.trim()).find((y) => y && !/^(jo(ku|lla|ssa|sta)|besøke|to |who |with |full |very |which |runsas .* suhteen|to$)|\be\. ?g|[)]/i.ltx(y)) || "";
        const row = (() => { try { return all("SELECT finnish_translation AS fi, nob_translation AS nb, eng_translation AS en FROM dictionary WHERE sme_lemma = ? AND pos = 'A' LIMIT 1", [w])[0] || {}; } catch (e) { return {}; } })();
        const g = fi ? pick(row.fi) : nb ? pick(row.nb) : SEN_ADJ[w] ?? (pick(row.en) || pick(senRevGloss(w)));
        const has = !(en && (SEN_ADJ[w] || /^(who|which|with|to) /.ltx(cur(t)))) && String((fi ? row.fi : nb ? row.nb : row.en) || "").split(/[,;]/).some((y) => y.trim() && y.trim() === cur(t).trim());  // oikea merkitys jo valittu
        if (g && nb && g !== cur(t) && t.ctx?.pos === "A" && cur(t) && [t.ctx.f?.Neu].flat().includes(cur(t))) return;  // Dat lea hutkái = Det er kreativt (neutri valmiina)
        if (g && !has) { set(t, en && be && np ? `${/^[aeiou]/.ltx(g) ? "an" : "a"} ${g}` : g); if (en) sub(p, /^to /, ""); }
      }
    }
    // Uksa lea lásas = døren er låst (sanakirjan adjektiivi lásas), ei "i glasset"; Dat lea ipmašis = merkelig (B170-072)
    if (nb && /^(lásas|ipmašis)$/.ltx(w) && !stop(p) && (stop(t) || !n || /^(ja|muhto|dahje)$/.ltx(low(n))) && (p ? toks.slice(Math.max(0, i - 3), i).some((x) => lem(x) === "leat") : w === "ipmašis")) set(t, w === "lásas" ? "låst" : "merkelig");
    // Son lea ovddasteaddji = a representative (ei "to represent")
    if (en && w === "ovddasteaddji" && /^to represent$/.ltx(cur(t)) && toks.slice(Math.max(0, i - 4), i).some((x) => lem(x) === "leat")) {
      const adj = p && lem(p) !== "leat" && SA(p).some((x) => x.pos === "A") && /^[a-z-]+$/.ltx(cur(p));
      if (adj) set(p, (/^[aeiou]/.ltx(cur(p)) ? "an " : "a ") + cur(p));
      set(t, adj ? "representative" : "a representative");
    }
    // Leago dat movttet = Is that in a good mood (ei "Is in that a good mood"); of or from ilman artikkelia
    if (en && w === "dat" && i > 0 && i <= 2 && /^(leago|leigo|go)$/.ltx(low(p)) && n && !toks[i + 2]) { const m = /^(in|to) that$/.lex(cur(t)); if (m) { set(t, "that"); set(n, `${m[1]} ${cur(n)}`); } }
    if (en && /^(an? )?of or from /.ltx(cur(t)) && /^(is|was|an?)$|\ban?$/.ltx(cur(p))) { set(t, cur(t).lrp(/^an? /, "")); }
    // Dat lea várálaš = dangerous (sanakirjan englanti "who is well off" on väärä; fi vaarallinen, nb farlig)
    if (en && /^várála(š|čč)/.ltx(w) && /who is well off/.ltx(cur(t))) set(t, cur(t).lrp(/who is well off/, "dangerous"));
    if (en && w === "eallilan" && /^ageds$/.ltx(cur(t))) set(t, "aged");  // Vánhemat leat eallilan: adjektiivilla ei monikkoa
    // Leago báiki dovddus = well-known, Uksa lea oainnus = visible (ei "in the feeling", "in opinion")
    if (en && /^(dovddus|oainnus)$/.ltx(w) && /^(in (the |an? )?(feeling|opinion|view)|(a )?which can be seen .*)$/.ltx(cur(t)) && (stop(t) || !n) && toks.slice(Math.max(0, i - 4), i).some((x) => lem(x) === "leat")) set(t, w === "dovddus" ? "well-known" : "visible");
    // Dat lea oppa máilbmi = en hel verden (ei "en hele verdenen")
    if (nb && w === "oppa" && lem(p) === "leat" && low(n) === "máilbmi" && /^hele$/.ltx(cur(t)) && /^verdenen$/.ltx(cur(n))) { set(t, "hel"); set(n, "verden"); }
    // Son lea buozus = syk / sick (fi sairas); sanakirjassa vain suomen merkitys, joten tuli "på sykdommen", "in the disease"
    if ((nb || en) && w === "buozus" && !stop(p) && toks.slice(Math.max(0, i - 5), i).some((x) => lem(x) === "leat")) {
      const o = [t, p].find((x) => /disease|illness|sykdom/.ltx(cur(x)));  // ikte buozus: ajan sana on jo siirretty perään
      if (o) set(o, en ? "sick" : toks.slice(Math.max(0, i - 5), i).some((x) => /Pl\.Nom/.ltx(T(x)) || /^(mii|dii|sii|moai|doai|soai)$/.ltx(low(x))) ? "syke" : "syk");
    }
    // cuovkkas = rikki (Adv, sanakirjassa vain suomennos), ei cuovka "murtoluku": i stykker, broken; meni rikki = broke
    if ((nb || en) && w === "cuovkkas" && !toks.some((x) => x !== t && /^(cuovka|cuovkalohku|nimmár|nimmejeaddji|lohkki|dássedit|rehkenastit)$/.ltx(lem(x)))) {
      const v = p && !stop(p) && /^(goes|go|went|gone)$/.ltx(base(p).lrp(/^(?:I|you|he|she|it|we|they) /, "")) ? base(p).lmx(/\S+$/)[0] : "";
      if (en && v) { sub(p, new RegExp(`${v}$`), { __proto__: null, goes: "breaks", go: "break", went: "broke", gone: "broken" }[v]); set(t, ""); }
      else set(t, nb ? "i stykker" : toks.slice(Math.max(0, i - 4), i).some((x) => lem(x) === "leat") ? "broken" : "to pieces");
    }
    // basai lihtiid = washed dishes; BETAn kahden reitin konekäännös antoi containers (B170-072)
    if (en && w === "lihtiid" && toks.slice(Math.max(0, i - 3), i).some((x) => lem(x) === "bassat")) set(t, "dishes");
    // …, čilge Balto = selittää (čilget), ei selvisivät (čielgat): tekijä yksikössä
    if (w === "čilge" && open && (names.has(n) || /^\p{Lu}/u.ltx(n.clean || "") || /Sg\+?\.?Nom/.ltx(T(n)))) set(t, fi ? "selittää" : nb ? "forklarer" : "explains");
    // gávdnasiid doalahallat = pidätellä: sanakirjan ilmaus ilman tekijää ja loppumerkkiä on infinitiivi
    if (!n && i && i < 4 && !stop(t) && /^\p{Ll}/u.ltx(toks[0].clean || "") && /Prs\.Pl1|Prs\+Pl1/.ltx(tg(t) + tags(t).join()) && SA(t).some((a) => a.tag === "Inf") && !toks.slice(0, i).some((x) => nom(x) || /^[VL]\./.ltx(tg(x)) || /^N\.\S*Nom/.ltx(tg(x)))) {
      let g = ""; if (en) g = String(senRevGloss(w) || "").split(/[,;(]/)[0].trim().lrp(/^to /, ""); else try { const r = all(`SELECT ${fi ? "finnish_translation" : "nob_translation"} AS g FROM dictionary WHERE sme_lemma = ? AND pos = 'V' LIMIT 1`, [w])[0]; g = String(r?.g || "").split(/[,;(]/)[0].trim(); } catch (e) { /* ei tietokantaa */ }
      if (fi && g) set(t, g); if (nb) { if (g) set(t, `å ${g}`); else sub(t, /^vi (?=\p{Ll})/u, "å "); }
      if (en && /^we /i.ltx(cur(toks[0]))) { const v = cur(toks[0]).lrp(/^we /i, ""); set(toks[0], up(0, `to ${v}`)); }
    }
    if (fi) {
      // tekijä on lauseessa: guddet = kantavat, ei kannetaan
      if (/^V\.Prs\.Pl3/.ltx(tg(t)) && /[aä]{2}n(?!\p{L})/u.ltx(cur(t)) && p && !stop(p) && (/^(sii|siihan)$/.ltx(low(p)) || /Sg\+?\.?Nom/.ltx(T(p)) && low(toks[i - 2]) === "ja")) { const f = { __proto__: null, guoddit: "kantavat", "gávppašit": "käyvät kauppaa" }[lem(t)]; if (f) set(t, f); }
      if (/PxSg1/.ltx(tags(t).join()) && low(p) !== "mu") { const f = { __proto__: null, "áhčči": ["isä", "isäni"], eadni: ["äiti", "äitini"], viellja: ["veli", "veljeni"], oabbá: ["sisko", "siskoni"] }[lem(t)]; if (f && cur(t).toLowerCase() === f[0]) set(t, up(i, f[1])); }
      if (w === "duohtan" && hasV(/^jáhkkit$/, i)) set(t, "totena");
      if (/^A\.Sg\.Nom/.ltx(tg(t))) sub(t, /n(yt|ut)t[aä]$/, "n$1");
      if (w === "dilis" && /^(buori|buoret|dán|dan|váttis|seamma|heajos)$/.ltx(low(p))) { if (sub(t, /^tilanteesta$/, "tilanteessa")) sub(p, /st([aä])$/, "ss$1"); }
      if (w === "gilkkas" && isN(p) && /Gen/.ltx(T(p))) set(t, "kilkatus");
      if (/eaddji$/.ltx(w) || w === "dahkki") if (open && /^N\.Sg\.Nom/.ltx(tg(n)) && !human(n) && (w !== "dahkki" || /Ess/.ltx(T(p)))) { if (w === "dahkki") set(t, "tekevä"); else sub(t, /v([aä])n$/, "v$1"); }
      if (w === "ruohtti" && open && /^(vuoján|bohccos|bohcco|heargi|heasta|boazu|beana)$/.ltx(low(n))) set(t, up(i, /Loc/.ltx(T(n)) ? "laukkaavassa" : "laukkaava"));
      if (w === "mađe" && low(p) === "dan") set(t, "verran");
      if (w === "áigi" && /^(juovllaid|beassážiid)$/.ltx(low(p)) && !toks.some((x) => /^[VL]\./.ltx(tg(x)))) { set(p, low(p)[0] === "j" ? "joulun" : "pääsiäisen"); set(t, "aika"); }
      if (w === "áigi" && /^(juovllaid|beassážiid)$/.ltx(low(p)) && !stop(p) && toks.some((x) => /^V\./.ltx(tg(x)))) { set(p, low(p)[0] === "j" ? "joulun" : "pääsiäisen"); set(t, "aikaan"); }
      if (w === "ovdalaš" && low(n) === "áiggiid") set(t, "aikaisempina");
      // Gii du oinnii? = Kuka sinut näki?
      { const P = { __proto__: null, mu: ["minut", "minua"], du: ["sinut", "sinua"], su: ["hänet", "häntä"], min: ["meidät", "meitä"], din: ["teidät", "teitä"], sin: ["heidät", "heitä"] }[w]; if (P && low(p) === "gii" && open && /^V\.(Prs|Prt)\.Sg3/.ltx(tg(n)) && SEN_TRANS.test(lem(n))) set(t, P[SEN_PARV.test(lem(n)) ? 1 : 0]); }
      // Biergu lea beatnagis = koiralla; Son bođii meahcis = metsästä
      if (/^N\.Sg\.Loc/.ltx(tg(t)) && p && lem(p) === "leat" && !stop(p) && (!n || stop(t)) && (human(t) || animal(t)) && i > 1 && isN(toks[i - 2]) && !human(toks[i - 2])) { const f = F(t, "Sg+Ade"); if (f) set(t, f); }
      if (/Loc/.ltx(T(t)) && !/Com/.ltx(T(t)) && isN(t) && p && !stop(p) && /^(boahtit|vuolgit)$/.ltx(lem(p)) && /^[VL]\./.ltx(tg(p))) sub(t, /ss([aä])$/, "st$1");
      // hupmat Bireha birra = puhua Biretistä; maŋŋel Máhte = Máhtten jälkeen
      if (w === "birra" && p && lauseNameId(lem(p)) && toks.slice(0, i).some((x) => /^(hupmat|hállat|muitalit|čállit|lohkat|gullat|diehtit|lávlut|ságastallat)$/.ltx(lem(x))) && !hasV(/^(jurddašit|jearrat)$/, i)) { const b = lem(p); p.name = false; p.unknown = false; set(p, `${/[aeiouyäöá]$/.ltx(b) ? b : b + "i"}st${SEN_VOWEL(b)}`); set(t, ""); }
      if (/^maŋŋ(el|il)$/.ltx(w) && open && low(n) !== "go" && lem(n) && lauseNameId(lem(n)) && low(n) !== lem(n).toLowerCase() && (stop(n) || !n2)) { n.name = false; n.unknown = false; set(t, up(i, senFinName(lem(n), "Gen"))); set(n, "jälkeen"); }
    }
    if (!fi && /^N\.Sg\.Loc/.ltx(tg(t)) && p && /^(lea|lei)$/.ltx(low(p)) && !stop(p) && (!n || stop(t)) && (human(t) || animal(t)) && i > 1 && isN(toks[i - 2]) && !human(toks[i - 2])) sub(t, /^(i|på|in|on|from|fra) /, en ? "with " : "hos ");
    if (en && /^(sii|siihan|mii|dii)$/.ltx(low(p)) && /^(they|we|you)$/i.ltx(cur(p))) sub(t, /^(we|they|you) (?=\p{Ll})/u, "");
    if (en && /^(áhččán|eadnán|vielján|oappán)$/.ltx(w) && low(p) !== "mu") { const c = cur(t).toLowerCase(); if (/^(father|mother|brother|sister)$/.ltx(c)) set(t, up(i, `my ${c}${open && (/^A\./.ltx(tg(n)) || isN(n)) ? "'s" : ""}`)); }
    // juovllaid áigi = juletid / Christmas time (ei "for … siden")
    if (!fi && w === "áigi" && /^(juovllaid|beassážiid)$/.ltx(low(p)) && !stop(p) && p) { const j = low(p)[0] === "j", v = toks.some((x) => /^[VL]\./.ltx(tg(x))); set(p, up(i - 1, nb ? `${v ? "i " : ""}${j ? "jule" : "påske"}tid${v ? "en" : ""}` : `${v ? "at " : ""}${j ? "Christmas" : "Easter"}`)); set(t, nb ? "" : "time"); }
    // Girji lea mus = The book is with me (ei "is I")
    if (en && /^(mus|dus|sus|mis|dis|sis)$/.ltx(w) && p && /^(lea|lei|leat|ledje)$/.ltx(low(p)) && i > 1 && isN(toks[i - 2]) && (!n || stop(t)) && /^(I|you|he|she|we|they)$/i.ltx(cur(t))) set(t, `with ${{ __proto__: null, mus: "me", dus: "you", sus: "him", mis: "us", dis: "you", sis: "them" }[w]}`);
    // Mun ballen Máhtes = pelkäsin Máhttea / var redd for Máhtte / was afraid of Máhtte
    if (p && lem(p) === "ballat" && !stop(p) && lem(t) && lauseNameId(lem(t)) && /Loc/.ltx(tags(t).join())) { t.name = false; t.unknown = false; set(t, fi ? senFinName(lem(t), "Par") : lem(t)); }
    // Gii du oinnii? = Hvem så deg? / Who saw you?
    if (!fi && first && w === "gii" && open && n2 && (stop(n2) || !n3 || /^Adv/.ltx(tg(n3))) && /^V\.(Prs|Prt)\.Sg3/.ltx(tg(n2)) && SEN_TRANS.test(lem(n2))) {
      const o = { __proto__: null, mu: ["me", "meg"], du: ["you", "deg"], su: ["him", "ham/henne"], min: ["us", "oss"], din: ["you", "dere"], sin: ["them", "dem"] }[low(n)]?.[en ? 0 : 1], v = cur(n2); if (o && v) { set(n, v); set(n2, o); } }
    // juhkat (juoda), ei juohkit (jakaa), kun kohde on juotavaa
    if (/^(juhkot|juhke)$/.ltx(w) && lem(t) === "juohkit" && open && /^(gáffe|deadja|mielki|čáhci|vuola|vuolla|viidni|buolliviidni|sáfta|limonáda|kakao|sjokoláda)$/.ltx(lem(n))) {
      set(t, up(i, w === "juhkot" ? (fi ? "juokaamme" : nb ? "la oss drikke" : "let's drink") : fi ? "joivat" : nb ? "drakk" : "drank")); if (fi) for (const x of low(n2) === "ja" && !stop(n) ? [n, n3] : [n]) if (x && acc(x)) { const f = F(x, "Sg+Par"); if (f) set(x, f); } }
    // Man boaris lea Máhtte? = How old is Máhtte?
    if (en && w === "man" && first && open && n2 && /^(lea|lei|leat|ledje)$/.ltx(low(n2)) && n3 && cur(n3) && /^A\.Sg\.Nom/.ltx(tg(n)) && /^how (is|was)$/i.ltx(cur(t))) { const m = /^how (is|was)$/i.lex(cur(t)); set(t, up(i, "how")); sub(n, /^(the|a|an) /, ""); set(n2, m[1]); }
    if (en && lem(t) === "geahččat" && open && (acc(n) || /^(mu|du|su|min|din|sin)$/.ltx(low(n)) && (stop(n) || !n2)) && !/^(filbma|TV|televišuvdna|prográmma|bigá|čiekčan|čiekčančiekču|spábbačiekčan)$/.ltx(lem(n))) sub(t, /(^| )(look|looks|looked)$/, "$1$2 at");
    if (en) {
      if (/^(lea|lei)$/.ltx(w) && i === 1 && !stop(p) && /^\p{Lu}/u.ltx(p.clean || "") && /^\p{Lu}\p{L}+$/u.ltx(cur(p)) && /Prop|Nom/.ltx(tags(p).join() + SA(p).map((a) => a.sub).join())) sub(t, /^there (is|was)$/, "$1");
      if (/^(lea|lei)$/.ltx(w) && !stop(p) && /^N\.Ess/.ltx(tg(p))) sub(t, /^there (is|was)$/, "$1");  // eaktun lea = as condition is
      if (w === "ovddimus") { if (open && /^in the /.ltx(cur(n)) && /Loc/.ltx(T(n))) { set(t, up(i, "in the first")); sub(n, /^in the /, ""); } else sub(t, /^most previous$/i, () => up(i, "first")); }
      if (w === "investeren" && i && !toks.some((x) => nom(x))) set(t, "investment");
      if (w === "čielggadusbarggus") set(t, up(i, "in the clarification work"));
      if (/eaddji$/.ltx(w) && open && /^N\.Sg\.Nom/.ltx(tg(n)) && !human(n)) sub(t, /'s$/, "");
    }
    if (nb) {
      if (w === "fárrui" && p) { const o = { __proto__: null, mu: "meg", du: "deg", su: "ham/henne", min: "oss", din: "dere", sin: "dem" }[low(p)]; if (o && /^med$/.ltx(cur(t)) && /^(min|din|hans\/hennes|hans|vår|deres|sin)$/.ltx(cur(p))) set(p, o); }
      if (w === "ii" && low(n) === "leat" && low(n2) === "leamaš" && /^ikke$/.ltx(cur(t)) && /^har vært$/.ltx(cur(n2))) { set(t, "har"); set(n, "ikke"); set(n2, "vært"); }
      if (isN(t) && open && n.ctx?.pos === "Po" && low(n) === "badjel") { const f = F(t, "Sg+Indef"), d = F(t, "Sg+Def"), c = cur(t); for (const x of [f, d]) if (x && c === x + "s") set(t, x); }
    }
    // Borrot guoli! = Syökäämme kalaa! / Let's eat fish! (ei borrot = tulla syödyksi)
    if (first && !q && /ot$/.ltx(w) && tags(t).some((x) => /I(mprt)?[+.](Pl1|.*Pl1)/.ltx(x)) || first && !q && w === "borrot") {
      if (fi && w === "borrot") { set(t, "syökäämme"); if (acc(n)) { const f = F(n, PL(n) ? "Pl+Par" : "Sg+Par"); if (f) set(n, f); } }
      if (en && lem(t) === "vuolgit" && /^(to|we) /i.ltx(cur(t))) set(t, up(i, "let's go")); else if (en) sub(t, /^(to|we) (?=\p{Ll})/iu, () => up(i, "let's "));
    }
    // Beatnagis ballá mánná = Koiraa pelkää lapsi / Barnet er redd for hunden / The child is afraid of the dog
    if (first && open && n && lem(n) === "ballat" && !stop(n) && /Loc/.ltx(tags(t).join()) && n2 && (stop(n2) || !n3)) {
      if (fi) { const nm = lauseNameId(lem(t)) ? lem(t) : ""; const f = nm ? senFinName(nm, "Par") : F(t, PL(t) ? "Pl+Par" : "Sg+Par"); if (f) set(t, up(i, f)); }
      else if (nom(n2) || isN(n2) || names.has(n2) || lauseNameId(n2.clean || "")) {
        const gl = (x) => String(senRevGloss(x) || "").split(/[,;(]/)[0].trim().lrp(/^(a|an|the) /, ""), past = /Prt/.ltx(tg(n)), who = lauseNameId(n2.clean || "") ? n2.clean : en ? gl(low(n2)) : F(n2, "Sg+Def"), ob = lauseNameId(lem(t)) ? lem(t) : en ? `the ${gl(lem(t)) || cur(t).lrp(/^(in|from|on|at) (the |a |an )?/i, "")}` : F(t, PL(t) ? "Pl+Def" : "Sg+Def");
        if (who && ob && (who === n2.clean || !PL(n2))) { n2.name = false; n2.unknown = false; t.name = false; t.unknown = false; set(t, up(i, en && who !== n2.clean ? `the ${who}` : who)); set(n, en ? (past ? "was afraid of" : "is afraid of") : past ? "var redd for" : "er redd for"); set(n2, ob); }
      }
    }
    if (fi && first && names.has(t) && low(t) !== lem(t).toLowerCase() && lauseNameId(lem(t)) && /Acc/.ltx(T(t)) && open && /^V\.(Prs|Prt)/.ltx(tg(n)) && SEN_TRANS.test(lem(n)) && SEN_PARV.test(lem(n)) && !stop(n) && n2 && (stop(n2) || !n3)) { t.name = false; t.unknown = false; set(t, senFinName(lem(t), "Par")); }
    // Gean veahkeha Biret? = Who does Biret help? (tekijä verbin perässä)
    if (en && w === "gean" && first && q && open && n2 && (stop(n2) || !n3) && /^V\.(Prs|Prt)\.Sg3/.ltx(tg(n)) && lauseNameId(n2.clean || "")) {
      const v = /Prt/.ltx(tg(n)) ? String(senRevGloss(lem(n)) || "").split(/[,;(]/)[0].trim().lrp(/^to /, "") : cur(n);
      if (/^[a-z]+( for| at)?$/.ltx(v)) { n2.name = false; n2.unknown = false; set(t, up(i, "who")); set(n, `${/Prt/.ltx(tg(n)) ? "did" : "does"} ${n2.clean}`); set(n2, v); }
    }
    if (en && w === "oaččungo" && (low(n) === "mun" || tags(n).includes("Inf") || tg(n) === "V.Inf")) { if (low(n) === "mun") { set(n, ""); if (n2) sub(n2, /^to /, ""); } else sub(n, /^to /, ""); set(t, up(i, "may I")); }
    if (en && w === "maidege" && toks.slice(0, i).some((x) => /^(in|it|ii|ean|eat|ehpet|eai)$/.ltx(low(x)))) sub(t, /^nothing$/, "anything");
    if (en && /^(mo|movt|mot)$/.ltx(w) && low(n) === "don" && /^veaj[aá]t$/.ltx(low(n2))) { set(t, up(i, "how")); set(n, "are"); set(n2, "you"); }
    if (nb && w === "movt" && low(n) === "don" && /^veaját$/.ltx(low(n2))) { set(t, up(i, "hvordan")); set(n, "har"); set(n2, "du det"); }
    if (nb && !q && i === 2 && /^(maŋŋel|maŋŋil|ovdal)$/.ltx(low(toks[0])) && low(toks[1]) !== "go" && isN(p) && nom(t) && stop(t) === false && stop(p) === false && open && /^V\.(Prs|Prt)\./.ltx(tg(n)) && /^\p{Ll}+$/u.ltx(cur(n)) && /^\p{Ll}+$/u.ltx(cur(t))) { const v = cur(n); set(n, cur(t)); set(t, v); }
    // Makkár biilla don ostet? = ostit, kjøpte, bought (ostet on myös parkkia-verbi)
    if (/^ostet$/.ltx(w) && low(p) === "don" && !toks.some((x) => /^(duollji|náhkki|duollje|sisti)$/.ltx(lem(x)))) { if (nb && /^barker$/.ltx(cur(p))) { set(p, "kjøpte"); set(t, "du"); } else set(t, fi ? "ostit" : nb ? "kjøpte" : q ? "buy" : "bought"); }
    if (en && w === "makkár" && i === 0) { const m = /^(.+ of) (did|do|does)$/i.lex(cur(t)), k = toks.slice(1, 5).find((x) => nom(x) && cur(x)); if (m && k) { set(t, m[1]); set(k, `${m[2]} ${cur(k)}`); } }
    // Beasango boahtit? = Saanko tulla, Får jeg komme, Do I get to come
    if (w === "beasango" && tg(n) === "V.Inf") { if (fi) sub(t, /^(p)ääsenkö$/i, (m) => up(i, "saanko")); if (nb) set(t, up(i, "får jeg")); if (en) sub(t, /^am i get to$/i, () => up(i, "do I get to")); }
    // Girji, maid mun lohken, lei buorre = The book, which I read, was good / Boken, som jeg leste, var god
    if (en && /^(maid|man|mii)$/.ltx(w) && i && stop(p) && /^,/.ltx(String(p.punct || "").trim()) && isN(p) && !human(p)) sub(t, /^what$/, "which");
    if (!fi && /^(lea|lei)$/.ltx(w) && i > 2 && stop(p) && /^A\.Sg\.Nom/.ltx(tg(n)) && isN(toks[0]) && /Nom/.ltx(T(toks[0])) && stop(toks[0]) && /^(maid|man|mii|gii|gean)$/.ltx(low(toks[1]))) {
      sub(t, /^(it|det) (?=(is|was|er|var)$)/, ""); if (nb && low(n) === "buorre" && !/et$/.ltx(F(toks[0], "Sg+Def") || "et")) sub(n, /^godt$/, "god"); }
    // Son bođii easkka = Han kom nettopp
    if (nb && w === "easkka" && /^V\.Prt/.ltx(tg(p)) && !open) sub(t, /^først$/, "nettopp");
    // Eat mii vuolgge = We don't leave; Ii oktage galgga vuolgit = Nobody should leave
    if (en && /^(eat|in|ehpet|eai)$/.ltx(w) && nom(n) && n2) { const s = cur(n).toLowerCase(), m = /^(i|we|you|they) (don't|didn't|do not)$/i.lex(cur(t)); if (m && (!s || s === m[1].toLowerCase() || s === `${m[2]} ${m[1]}`.toLowerCase())) { set(n, ""); } if (/^(we|i|you|they) /i.ltx(cur(n2)) && m) set(n2, cur(n2).lrp(/^\p{L}+ /u, "")); }
    if (en && w === "galgga" && low(p) === "oktage" && low(toks[i - 2]) === "ii" && !cur(t)) set(t, "should");
    // Om seks måneder kommer jeg (verbi toiseksi)
    if (nb && !q && i === 3 && low(p) === "geahčen" && nom(t) && !stop(p) && open && /^V\.(Prs|Prt)\./.ltx(tg(n)) && /^\p{Ll}+$/u.ltx(cur(n)) && /^\p{Ll}+$/iu.ltx(cur(t))) { const v = cur(n); set(n, cur(t)); set(t, v); }
    if (/^(sohkkariin|honnegiin)$/.ltx(w) && /^(gáffe|deadja|láibi|suohkat|čáhci)$/.ltx(lem(p))) { const f = { __proto__: null, s: ["med sukker", "with sugar"], h: ["med honning", "with honey"] }[w[0]]; if (!fi) set(t, f[nb ? 0 : 1]); }
    if (nb && lem(p) === "geahččat" && lem(t) === "filbma" && acc(t)) sub(t, /^i /, "på ");
    if (!fi && lem(t) === "ciellat" && open && acc(n)) { if (nb) sub(t, /^(gjør|gjødde)$/, (m) => (m === "gjør" ? "bjeffer på" : "bjeffet på")); if (en) sub(t, /^(bark|barks|barked)$/, "$1 at"); }
    // jáhkkit ahte = believe that; ahte Máhtes lea biila = that Máhtte has a car
    if (en && w === "ahte") sub(t, /^in that$/, "that");
    if (!fi && low(p) === "ahte" && lem(t) && lauseNameId(lem(t)) && /Sg\+Loc/.ltx(tags(t).join()) && !/Com/.ltx(tags(t).join()) && /^(lea|lei|leat|ledje)$/.ltx(low(n)) && isN(n2) && /Nom/.ltx(T(n2))) {
      const past = /^le(i|dje)$/.ltx(low(n)), ob = base(n2).lrp(/^(et|en|ei) /, ""); t.name = false; t.unknown = false; set(t, lem(t)); set(n, en ? (past ? "had" : "has") : past ? "hadde" : "har");
      if (en && !PL(n2) && /^\p{Ll}+$/u.ltx(ob) && !SEN_MASS.test(ob)) set(n2, `${/^[aeiou]/.ltx(ob) ? "an" : "a"} ${ob}`);
    }
    // oidnen Bireha eatni = Biret's mother; girjji Máhte vieljas = from Máhtte's brother, fra Máhttes bror
    if (!fi && lem(t) && lauseNameId(lem(t)) && low(t) !== lem(t).toLowerCase() && /Gen/.ltx(T(t)) && !/Loc|Ill|Com/.ltx(T(t)) && open && human(n) && (isN(n) || /^(eatni|áhči|vielja|oappá|vieljas|oappás|áhčis|eatnis)$/.ltx(low(n)))) {
      const nm = lem(t), g = en ? `${nm}'s` : nm + (/[sxz]$/.ltx(nm) ? "'" : "s"), from = /^(vieljas|oappás|áhčis|eatnis)$|Loc/.ltx(low(n) + (/\.Loc/.ltx(tg(n)) ? "Loc" : "")) && hasV(/^(oažžut|gullat|oastit|luoikkahit)$/, i), bare = cur(n).lrp(/^(?:from |fra |in |i |hos )?(?:the )?/, "");
      const k = String(F(n, "Sg+Indef") || "");
      t.name = false; t.unknown = false; set(t, (from ? (en ? "from " : "fra ") : "") + g); set(n, en ? bare : k || bare);
    }
    // Geas don ožžot dan? = Who did you get it from? / Hvem fikk du den av?
    if (!fi && w === "geas" && first && q && toks.some((x) => lem(x) === "oažžut")) { const e = [...toks].reverse().find((x) => cur(x)); if (e && e !== t && !/ (from|av|fra)$/.ltx(cur(e)) && /^(who|hvem)( did| do| does)?$/i.ltx(cur(t))) set(e, `${cur(e)} ${en ? "from" : "av"}`); }
    // Dearvvahat Bireha mu bealis (tervehdi / tervehdit) = Kerro Biretille terveisiä minulta, Hils Biret fra meg, Say hello to Biret from me
    if (/^(dearvvat|dearvvahat)$/.ltx(w) && first && n && lauseNameId(lem(n)) && low(n2) === "mu" && low(n3) === "bealis") {
      n.name = false; n.unknown = false; const im = w === "dearvvat", nm = lem(n);
      if (fi) { set(t, up(i, im ? "tervehdi" : "tervehdit")); set(n, senFinName(nm, "Par")); set(n2, "minun"); set(n3, "puolestani"); }
      else { set(t, en ? (im ? up(i, "greet") : up(i, "you greet")) : up(i, im ? "hils" : "du hilser")); set(n, nm); set(n2, en ? "from me" : "fra meg"); set(n3, ""); }
    }
    // Mu veahkeha son = He helps me; Su veahkehan mun = I help him; nb Ham
    if (!fi && first && /^(mu|du|su|min|din|sin)$/.ltx(w) && open && /^V\.(Prs|Prt)/.ltx(tg(n)) && SEN_TRANS.test(lem(n)) && !stop(n) && nom(n2) && (stop(n2) || !n3)) {
      const o = { __proto__: null, mu: ["me", "meg"], du: ["you", "deg"], su: ["him", "ham/henne"], min: ["us", "oss"], din: ["you", "dere"], sin: ["them", "dem"] }[w][en ? 0 : 1], sm = /^(i|he|she|we|you|they) /i.lex(cur(n)), s = cur(n2) || sm?.[1] || "", vb = cur(n).lrp(/^(i|he|she|we|you|they) /i, "");
      if (s && vb && !/ /.ltx(vb)) { set(t, up(i, s)); set(n, vb); set(n2, o); }
    }
    // Mánáid veahkehit váhnemat = The parents help the children
    if (en && /^V\.(Prs|Prt)/.ltx(tg(t)) && p && cur(p) && /Acc/.ltx(T(p)) && !/Loc|Ill|Com|Nom/.ltx(T(p)) && n && !stop(t) && /Pl.?Nom/.ltx(T(n)) && !/Acc|Gen/.ltx(T(n)) && !cur(n).startsWith("they")) sub(t, /^(we|they) (?=\p{Ll})/u, "");
    // Gii veahkeha / Gean Biret veahkeha? (englannissa tekijä apuverbin perään: Who does Biret help?)
    if (en && w === "gean" && first && q && names.has(n) && n2 && /^V\.(Prs|Prt)\.Sg3/.ltx(tg(n2)) && /^does |^did /.ltx(cur(n)) === false && /^(does|did) (?!\p{Lu})/u.ltx(cur(n2))) { const m = /^(does|did) (.+)$/.lex(cur(n2)); n.name = false; set(n, `${m[1]} ${lem(n)}`); set(n2, m[2]); }
    // Galle biilla dus leat? (yksikön genetiivi)
    if (en && w === "galle" && n && /Acc/.ltx(T(n)) && /^V\.Prt/.ltx(tg(n2)) && /^come$/.ltx(cur(n2))) set(n2, "came");
    // Máhte biila: nimen perusmuoto on Máhtte
    if (i <= 1 && /^\p{Lu}/u.ltx(t.clean || "") && open && isN(n) && lem(t) && lem(t) !== t.clean && lauseNameId(lem(t)) && /Gen/.ltx(T(t)) && !/Loc|Ill|Com/.ltx(T(t))) { const g = lem(t); t.name = false; t.unknown = false; set(t, fi ? senFinName(g, "Gen") : g + (en ? "'s" : /[sxz]$/.ltx(g) ? "'" : "s")); }
    // Sanaparit eivät saa muuttaa näitä (B170-037, -060): leago = onko (ei olla), dáin viesuin = näissä taloissa, girji = kirja
    if (fi && /go$/.ltx(w) && /^V|^-?$/.ltx(tg(t)) && /^(?:olla|tulla|\p{Ll}+(?:da|dä|ta|tä|la|lä|na|nä|ra|rä|a|ä))$/iu.ltx(cur(t)) && !/k[oö]$/.ltx(cur(t))) { const o = (t.opts || []).find((x) => /^\p{L}+k[oö]$/u.ltx(x)); if (o) set(t, /^\p{Lu}/u.ltx(cur(t)) ? o.charAt(0).toUpperCase() + o.slice(1) : o); }
    if (fi && /^(dáin|dain)$/.ltx(low(p)) && /Pl\+Loc/.ltx(T(t)) && / kanssa$/.ltx(cur(t))) { const f = F(t, "Pl+Ine"); if (f) set(t, f); }
    if (fi && lem(t) === "girji") { if (/^kirje/i.ltx(cur(t))) { const f = (t.opts || []).find((x) => /^kirja/i.ltx(x)) || (/Acc/.ltx(T(t)) ? "kirjan" : null); if (f) set(t, f); } }
    if (fi && lem(t) === "olmmái") sub(t, /^(kaveri|ystävä)$/i, "mies");
    if (i === 0 && w === "bures" && toks.filter((x) => !x.fixed && /\p{L}/u.ltx(x.clean || "")).length === 1) set(t, en ? "hello" : "hei");
    // bargat ilman kohdetta = work (Olbmát barget = The men work)
    if (en && lem(t) === "bargat" && !(n && !stop(t) && (/Acc/.ltx(T(n)) || /^(maid|maidege|dan|dán|juoidá|buot)$/.ltx(low(n)))) && !toks.some((x) => lem(x) === "bargu") && low(n) !== "go" && !toks.slice(0, i).some((x) => /^(maid|maidege|in|it|ii|ean|eat|ehpet|eai)$/.ltx(low(x)))) sub(t, /\b(do|does|did|done|doing)$/, (m) => ({ __proto__: null, do: "work", does: "works", did: "worked", done: "worked", doing: "working" }[m]));
    if (fi && lem(t) === "mánnu" && low(n) === "geahčen" && /^kuun$/.ltx(cur(t))) set(t, "kuukauden");
    // Nisu, geainna mun hállen = som jeg snakket med, who I spoke with
    if ((nb || en) && /^(geainna|geaiguin)$/.ltx(w) && i && stop(p) && nom(n) && /^V\.Pr[st]\./.ltx(tg(n2)) && /^(som|who|whom|that)$/.ltx(cur(t))) set(n2, cur(n2) + (nb ? " med" : " with"));
    // Testauksen haku, erä 2 (B170-051 – -059, 25.12.)
    if (en && lem(p) === "boahtit" && tags(t).concat(typeof segAn === "function" ? segAn(t.clean).map((x) => x.tag) : []).some((x) => /^Sg\+Loc$/.ltx(x)) && /^\p{Lu}/u.ltx(t.clean || "")) sub(t, /^in (?=\p{Lu})/u, "from ");
    if (en && low(n) === "ja" && low(n3) === "gaskkas" && /^between /.ltx(cur(n2))) { set(t, "between " + (/^\p{Lu}/u.ltx(cur(t)) ? cur(t) : "the " + base(t))); sub(n2, /^between /, ""); }
    if (en && lem(t) === "dovdat" && n && (/^(mu|du|su|min|din|sin|munno|dudno|sudno)$/.ltx(low(n)) || names.has(n) || human(n))) sub(t, /^(.*?)\b(feel|feels|felt)$/i, (m, a, v) => a + { __proto__: null, feel: "know", feels: "knows", felt: "knew" }[v.toLowerCase()]);
    // málestit = keittää, lage, cook; kohde perässä: ei kahta ruokaa
    { const M = { __proto__: null, málestan: ["", "cook"], málestat: ["", "cook"], málesta: ["", "cooks"], málestit: ["", "cook"], málestehpet: ["", "cook"], málestin: ["p", "cooked"], málestedjen: ["p", "cooked"], málestii: ["p", "cooked"], málesteimmet: ["p", "cooked"], málestedje: ["p", "cooked"] }[w];
      if (M && !toks.slice(0, i).some((x) => /^(in|it|ii|eat|ehpet|eai)$/.ltx(low(x)))) { if (en) set(t, up(i, M[1])); if (nb) sub(t, /^(lager|lagde|laget) .*$/, (m, v) => (n && !stop(t) && /Acc/.ltx(T(n)) ? v : m)); if (fi) sub(t, /^(kei\p{Ll}+) ruokaa$/u, (m, v) => (n && !stop(t) && /Acc/.ltx(T(n)) ? v : m)); }
      if (en && M && lem(n) === "borramuš") set(n, base(n)); if (fi && M && lem(n) === "borramuš") set(n, "ruokaa"); }
    // gullat + illatiivi = kuulua, belong to
    if (/^gull[aá]t$/.ltx(lem(t)) && toks.slice(i + 1).some((x) => /Ill/.ltx(T(x)) || /^(munnje|dutnje|sutnje|midjiide|didjiide|sidjiide)$/.ltx(low(x)) || names.has(x) && /i$/.ltx(low(x)))) { if (en) sub(t, /^(hear|hears|heard)$/, (m) => ({ __proto__: null, hear: "belong", hears: "belongs", heard: "belonged" }[m])); if (fi && /^V\.Pr[st]\.(Sg|Pl)3/.ltx(tg(t))) sub(t, /^(?:alkaa|alkoi|alkavat|alkoivat) kuulla$/, (m) => ({ __proto__: null, alkaa: "kuuluu", alkoi: "kuului", alkavat: "kuuluvat", alkoivat: "kuuluivat" }[m.split(" ")[0]])), sub(t, /^kuul(ee|evat|i|ivat)$/, (m, e) => "kuul" + { __proto__: null, ee: "uu", evat: "uvat", i: "ui", ivat: "uivat" }[e]); }
    if (nb && lem(t) === "lihkkat" && toks.some((x) => /^(diibmu|árrat|iđđes|iđđesárrat|maŋŋit|dii|bajás|seaŋggas)$/.ltx(low(x)))) sub(t, /^beveg(er|et|de) (meg|deg|seg|oss|dere)$/, (m, e) => (e === "er" ? "står opp" : "sto opp"));
    if (fi && w === "gahčai") sub(t, /^putoa$/, "putosi");
    // easkka + verbi = juuri, nettopp, just
    if (/^easkka$/.ltx(w) && /^V\./.ltx(tg(n))) { if (fi && !/PrfPrc/.ltx(tg(n))) sub(t, /^vasta$/, "juuri"); if (en) sub(t, /^just now$/, "just"); if (nb && /^V\.Prt/.ltx(tg(n)) && /^først$/i.ltx(cur(t))) { set(t, cur(n)); set(n, "nettopp"); } else if (nb) sub(t, /^først$/, "nettopp"); }
    // Ánne eadni = Ánnen äiti, Ánnes mor; oidnen Ántte = näin Ántten
    if (i === 0 && !stop(t) && /^\p{Lu}\p{Ll}+[eáa]$/u.ltx(t.clean || "") && lauseNameId(t.clean) && /^(eadni|áhčči|viellja|oabbá|bárdni|nieida|áhkku|ádjá|ustit|viessu|biila|beana|girji|mánná|eamit)$/.ltx(low(n)) && n2 && !stop(n)) { t.name = false; t.unknown = false; const b0 = lem(t) && lauseNameId(lem(t)) ? lem(t) : t.clean; if (fi) set(t, senFinName(b0, "Gen")); else set(t, b0 + (nb ? (/[sxz]$/.ltx(b0) ? "'" : "s") : "'s")); }
    if (fi && i >= 2 && names.has(t) && t.clean === lem(t) && /^V\.Pr[st]\.(Sg|Pl)[123]$/.ltx(tg(p)) && nom(toks[i - 2]) && /[aeiouyäöá]$/.ltx(t.clean) && /^(oaidnit|dovdat|deaivat|veahkehit|gullat|ráhkistit|gávdnat|bovdet|vuordit)$/.ltx(lem(p)) && /^\p{Lu}/u.ltx(t.clean)) { t.name = false; t.unknown = false; set(t, senFinName(t.clean, /^(oaidnit|dovdat|deaivat|gullat|gávdnat|bovdet)$/.ltx(lem(p)) ? "Gen" : "Par")); }
    // englanti ei käännä nimiä: Jovnna, Risten (kuten suomi ja norja)
    if (en && /^(Jovnna|Risten)/.ltx(t.clean || "")) sub(t, /\b(John|Christina)\b/, (m) => (m === "John" ? "Jovnna" : "Risten"));
    if (en && /^(Jovnna|Risten)$/.ltx(t.clean || "") && /^(John|Christina)$/.ltx(cur(t))) { t.name = false; t.unknown = false; set(t, t.clean); }
    if (en && /^to this$/.ltx(cur(t)) && w === "dán" && n && lem(p) === "addit" && /^\p{Lu}/u.ltx(n.clean || "")) { set(t, "this"); set(n, "to " + cur(n).lrp(/^to /, "")); }
    if (en && /^M\./.ltx(tg(p)) && /^the \p{Ll}/u.ltx(cur(t)) && low(p) !== "okta" && isN(t)) set(t, base(t));
    if (en && w === "álo") sub(t, /^always's$/, "always");
    if (en && w === "muohttá" && toks.filter((x) => !x.fixed).length === 1) set(t, "it is snowing");
    if (en && w === "dárbu" && low(p) === "leat" && low(toks[i - 2]) === "ii") { sub(toks[i - 2], /^(i)t (isn't|is not)$/i, (m, a) => (a === "I" ? "There" : "there") + " is no"); }
    if (en && lem(t) === "orrut" && /^(siste|olgun)$/.ltx(low(n))) sub(t, /^(live|lives|lived)$/, (m) => ({ __proto__: null, live: "are", lives: "is", lived: "were" }[m]));
    if (en && w === "ovddas" && /^in front of a /.ltx(cur(p))) sub(p, /^in front of a /, "in front of the ");
    if (nb && w === "ovddas" && /^for$/.ltx(cur(t)) && /s$/.ltx(cur(p)) && /^N\.Sg\.Gen/.ltx(tg(p))) { const d = cur(p).slice(0, -1); set(p, "foran"); set(t, d); }
    // Barggu maŋŋel mun manan = After work I go / Etter arbeidet går jeg
    if (i === 1 && /^(maŋŋel|maŋŋá|maŋŋil)$/.ltx(w) && isN(p) && /^PP\.Nom/.ltx(tg(n))) {
      if (en && /^after$/i.ltx(cur(t))) { const b = cur(p); set(p, "after"); set(t, b.toLowerCase()); }
      if (nb && n2 && /^V\.Pr[st]\./.ltx(tg(n2)) && !/ /.ltx(cur(n2))) { const v = cur(n2); set(n2, cur(n)); set(n, v); }
    }
    if (i === 0 && w === "bures" && names.has(n) && toks.filter((x) => !x.fixed).length === 2) set(t, en ? "hello" : "hei");
    if (fi && lem(t) === "deadja" && /Acc/.ltx(T(t)) && toks.slice(0, i).some((x) => /^(in|it|ii|eat|ehpet|eai)$/.ltx(low(x)))) set(t, "teetä");
    // almmá mu haga = ilman minua, uten meg, without me (sana kahdesti)
    if (w === "almmá" && open && toks.slice(i + 1, i + 5).some((x) => low(x) === "haga") && /^(ilman|uten|without)$/i.ltx(cur(t))) set(t, "");
    // olmmái yksin = mies (ei "ystävä")
    if (fi && lem(t) === "olmmái" && /^ystäv/i.ltx(cur(t))) sub(t, /^(y)stäv(ä|än|ää|älle|ältä|ällä|ässä|ästä|ään|änä|ät|ien|iä|ille|iltä|illä)$/i, (m, y, e) => up(y === "Y" ? 0 : 1, { __proto__: null, "ä": "mies", "än": "miehen", "ää": "miestä", "älle": "miehelle", "ältä": "mieheltä", "ällä": "miehellä", "ässä": "miehessä", "ästä": "miehestä", "ään": "mieheen", "änä": "miehenä", "ät": "miehet", ien: "miesten", "iä": "miehiä", ille: "miehille", "iltä": "miehiltä", "illä": "miehillä" }[e]));
    // Saaja: beatnagii = koiralle, Geasa = Kenelle; gave the dog food; gav hunden mat
    const giveV = hasV(/^(addit|muitalit|čájehit|sáddet|luoikat|skeŋket|fállat|oastit|vuovdit|dadjat|bárdnat)$/);
    if (fi && /\+Ill|\.Ill/.ltx(T(t)) && isN(t) && animal(t) && giveV) { const f = F(t, PL(t) ? "Pl+All" : "Sg+All"); if (f) set(t, f); }
    if (fi && w === "geasa") sub(t, /^(k)eneen$/i, "$1enelle");
    if (!fi && /\.Ill/.ltx(tg(t)) && isN(t) && (human(t) || animal(t)) && lem(p) === "addit" && open && acc(n)) { if (en) { sub(t, /^to (?=the )/, ""); if (PL(t)) sub(t, /^to (?!the )/, "the "); } else sub(t, /^til /, ""); }
    // Geasa don addet girjji? = Who did you give the book to?; Geainna don boađát? = Who do you come with?
    if (!fi && /^gea(sa|inna)$/.ltx(w) && first && q && nom(n) && /^V\.(Prs|Prt)\./.ltx(tg(n2)) && !toks.slice(i + 3).some((x) => /^[VL]\./.ltx(tg(x)))) {
      const pr = w === "geasa" ? (en ? "to" : "til") : en ? "with" : "med", o = acc(n3) ? n3 : null;
      if (en && /^who$/i.ltx(cur(t)) && /^(you|i|he|she|we|they)$/i.ltx(cur(n))) { const g = String(senRevGloss(lem(n2)) || "").lrp(/^to /, "") || ({ __proto__: null, gave: "give", came: "come", went: "go" }[cur(n2)] || cur(n2)); set(n, `${prt(n2) ? "did" : /Sg3/.ltx(tg(n2)) ? "does" : "do"} ${cur(n) === "i" ? "I" : cur(n)}`); set(n2, lem(n2) === "addit" ? "give" : lem(n2) === "boahtit" ? "come" : g); const e = o || n2; set(e, `${cur(e)} ${pr}`); }
      if (nb && /^hvem$/i.ltx(cur(t)) && /^\p{Ll}+$/u.ltx(cur(n2))) { if (o) { const d = F(o, PL(o) ? "Pl+Def" : "Sg+Def"); set(o, `${d || cur(o)} ${pr}`); } else set(n, `${cur(n)} ${pr}`); }
    }
    // Galle máná dus leat? = How many children do you have? (loppu katosi)
    if (en && w === "galle" && /^how many$/i.ltx(cur(t)) && n && (isN(n) || /Sg\+Acc/.ltx(T(n))) && !cur(n) && /^(mus|dus|sus|mis|dis|sis)$/.ltx(low(n2)) && /^(leat|lea|ledje|lei)$/.ltx(low(n3))) {
      const g = String(senRevGloss(lem(n)) || "").split(/[,;(]/)[0].trim().lrp(/^(a|an|the) /, ""); if (/^\p{Ll}+$/u.ltx(g)) { const past = /^le(i|dje)$/.ltx(low(n3)); set(n, senPlural(g)); set(n2, { __proto__: null, mus: "do I", dus: "do you", sus: "does he", mis: "do we", dis: "do you", sis: "do they" }[low(n2)].lrp(/^do(es)?/, past ? "did" : "$&")); set(n3, "have"); }
    }
    // Ii oktage boahtán = Nobody came; Dáppe ii leat oktage = täällä ei ole ketään, her er ingen, there isn't anyone here
    if (w === "ii" && low(n) === "oktage" && en && !q && /^(V\.CNP|V\.CN)$/.ltx(tg(n2)) && /^anyone$/.ltx(cur(n))) { set(t, ""); set(n, up(first ? 0 : 1, "nobody")); set(n2, senVerb(cur(n2).lrp(/^to /, ""), tg(n2) === "V.CNP" ? "Prt" : "Prs", "Sg3")); }
    if (w === "oktage" && !q && /^leat$/.ltx(low(p)) && low(toks[i - 2]) === "ii") {
      if (fi) sub(t, /^yksikään$/, "ketään");
      if (nb && /^(en eneste|noen)$/.ltx(cur(t))) { const k = toks.slice(0, i).find((x) => cur(x) === "ikke"); if (k) { set(k, ""); set(t, "ingen"); } }
      if (en && i === 3 && /^(dáppe|doppe)$/.ltx(low(toks[0])) && /^isn't$/.ltx(cur(toks[1]))) { set(toks[0], "There"); set(t, `${cur(t)} ${low(toks[0]) === "dáppe" ? "here" : "there"}`); }
    }
    // jus sáhtášin = if I could, hvis jeg kunne
    if (/^V\.C\./.ltx(tg(t)) && lem(t) === "sáhttit") { if (en) sub(t, /\bcan$/, "could"); if (nb) sub(t, /ville kunne$/, "kunne"); }
    // Viessu huksejuvvui = The house was built (sanamuoto ilman apuverbiä)
    if (en && /juvv(ui|o|ojedje|ojit)$/.ltx(w) && /^\p{Ll}+$/u.ltx(cur(t)) && p && !stop(p) && /Nom/.ltx(T(p) + (isN(p) && low(p) === lem(p) ? "Nom" : ""))) set(t, `${{ __proto__: null, ui: "was", o: "is", ojedje: "were", ojit: "are" }[/juvv(ui|ojedje|ojit|o)$/.lex(w)[1]]} ${senPP(cur(t))}`);
    // lohká iežas girjji = leser sin egen bok
    if (nb && lem(t) === "lohkat" && open && /^ieža[nts]$/.ltx(low(n)) && /^(girji|reive|aviisa|bláđđi|teaksta|máinnas|divtta|dikta|bargu|leaksu)$/.ltx(lem(n2))) sub(t, /\b(sier|sa)$/, (m) => (m === "sier" ? "leser" : "leste"));
    // luoikkahit … Birehis = borrow … from, låne … fra; váldit beavddis = from the table, pöydältä; reivve áhčis = from father
    if (lem(t) === "luoikkahit" && !toks.some((x) => /Ill/.ltx(T(x)))) { if (en) { sub(t, /\blend(s?)$/, "borrow$1"); sub(t, /\blent$/, "borrowed"); } if (nb) sub(t, / av noen$/, ""); }
    if (/^N\.(Sg|Pl)\.Loc/.ltx(tg(t)) && (hasV(/^(váldit|luoikkahit)$/, i) || human(t) && hasV(/^(oažžut|oastit|gullat)$/, i)) && !names.has(t)) {
      if (en) sub(t, /^(?:in|on|at) (the )?/, (m, a) => (a || /^(beavdi|láhtti|hildu|stuollu|skáhppe)$/.ltx(lem(t)) ? "from the " : "from "));
      if (fi && /^(beavdi|láhtti|hildu|stuollu)$/.ltx(lem(t)) && /st[aä]$/.ltx(cur(t))) { const f = F(t, PL(t) ? "Pl+Abl" : "Sg+Abl"); if (f) set(t, f); }
    }
    // Dat máksá čuođi ruvnno = It costs a hundred kroner
    if (en && lem(t) === "máksit" && toks.slice(i + 1, i + 5).some((x) => /^ruv(dnu|dno)$/.ltx(lem(x)) || /^ruvnnu|^ruvnno/.ltx(low(x))) && p && !nom(p)) { sub(t, /\bpay(s?)$/, "cost$1"); sub(t, /\bpaid$/, "cost"); if (low(p) === "dat" && /^that$/i.ltx(cur(p))) set(p, up(i - 1, "it")); }
    if (en && /^(ruvnno|ruvnnu)$/.ltx(w) && p && (/^M\./.ltx(tg(p)) || /^\d/.ltx(cur(p)))) { sub(t, /^crowns?$/, "kroner"); if (/^(hundred|thousand)$/.ltx(cur(p)) && !/^M\./.ltx(tg(toks[i - 2]))) set(p, `a ${cur(p)}`); }
    // Gos don boađát? = Mistä tulet, Hvor kommer du fra; Gean don oidnet? = Kenet sinä näit?
    if (w === "gos" && open && toks.slice(i + 1, i + 3).some((x) => /^(boahtit)$/.ltx(lem(x)) && /^V\.(Prs|Prt)/.ltx(tg(x)))) {
      if (fi) sub(t, /^(m)issä$/i, "$1istä");
      if (nb && nom(n) && /^hvor$/i.ltx(cur(t)) && !toks.some((x) => /(^| )fra$/.ltx(cur(x)))) set(n, `${cur(n)} fra`);
    }
    if (fi && w === "gean" && open && (nom(n) || names.has(n)) && /^kenen$/i.ltx(cur(t))) { const v = toks.slice(i + 1).find((x) => /^V\./.ltx(tg(x)) || x.ctx?.pos === "V"); if (v && !toks.slice(i + 1).some((x) => acc(x))) sub(t, /enen$/, /^(ráhkistit|veahkehit|vuordit|jearrat|guldalit|ohcat|giitit|váillahit|geahččat)$/.ltx(lem(v)) ? "etä" : "enet"); }
    if (fi && w === "dat" && /Nom/.ltx(T(t)) && lem(n) === "máksit") sub(t, /^sitä$/, "se");
    // Disdaga mun barggan = På tirsdag arbeider jeg (verbi toiseksi)
    if (nb && !q && nom(t) && (i === 1 || i === 2) && !toks.slice(0, i).some(stop) && open && /^[VL]\.(Prs|Prt)\./.ltx(tg(n)) && !n.fixed && /^(jeg|du|han|hun|vi|dere|de|det)$/.ltx(cur(t)) && toks.slice(0, i).every((x) => /^(boahtte|dán|dan|mannan|ihttin|ikte|odne|dál)$/.ltx(low(x)) || /(beaivi|vahkku|mánnu|jahki|eahket|iđit|idja|dálvi|geassi|giđđa|čakča|árga|dat|disdat|duorastat)$/.ltx(lem(x)) && /Gen|Loc|Acc/.ltx(T(x)))) {
      const m = /^(\p{Ll}+)( .+)?$/u.lex(cur(n)); if (m) { set(t, `${m[1]} ${cur(t)}`); set(n, (m[2] || "").trim()); }
    }
    // Oidnetgo don mu? = Så du meg? (pronominien järjestys)
    if (nb && q && nom(p) && /^(mu|du|su|min|din|sin)$/.ltx(w) && t.swapPrev) t.swapPrev = false;
    // Dáin viesuin orrot olbmot = I disse husene bor mennesker, Näissä taloissa asuu ihmisiä, … live people
    if (nb && /^(dáin|dain)$/.ltx(w) && open && /\.Pl\.Loc/.ltx(tg(n)) && /^(dette|det|disse|de)$/.ltx(cur(t))) { const m = /^(i|på|fra) (.+)$/.lex(cur(n)); if (m) { set(t, `${m[1]} ${w === "dáin" ? "disse" : "de"}`); set(n, m[2]); } }
    if (lem(t) === "orrut" && /^V\.(Prs|Prt)\.(Sg|Pl)3/.ltx(tg(t))) {
      const place = open && (/^(dáppe|doppe|dakko|dákko)$/.ltx(low(n)) || /Loc/.ltx(T(n))), who = low(p) === "gii" || human(p) || names.has(p), pl = /Pl3/.ltx(tg(t));
      if (who && place) { if (fi) sub(t, /^(on|ovat|oli|olivat)$/, (m) => ({ __proto__: null, on: "asuu", ovat: "asuvat", oli: "asui", olivat: "asuivat" }[m])); if (nb) sub(t, /^(er|var)$/, (m) => (m === "er" ? "bor" : "bodde")); }
      if (/Loc/.ltx(T(p)) && open && isN(n) && human(n) && /Nom/.ltx(T(n))) {
        if (en) { sub(t, /^seems? to be$/, pl ? "live" : "lives"); sub(t, /^seemed to be$/, "lived"); }
        if (fi) { const x = F(n, PL(n) ? "Pl+Par" : "Sg+Nom"); if (x && sub(t, /^(on|ovat|oli|olivat|asuvat|asuivat)$/, (m) => (/^(oli|asui)/.ltx(m) ? "asui" : "asuu"))) set(n, x); }
      }
    }
    // peannain = kynällä; busse mielde = bussilla, med buss, by bus
    if (fi && /\.Com/.ltx(tg(t)) && / kanssa$/.ltx(cur(t)) && /^(peanna|blyánta|niibi|veahčir|ákšu|áksu|sáhppi|dihtor|dihtora|telefovdna|giehta|bastu|gáffal)$/.ltx(lem(t))) { const f = F(t, PL(t) ? "Pl+Ade" : "Sg+Ade"); if (f) set(t, f); }
    if (w === "mielde" && p && !stop(p) && /^(busse|biila|toga|girdi|fanas|skohter|fearga|fearja|sihkkel|trihkka)$/.ltx(lem(p)) && low(p) !== lem(p) + "s") {
      const f = F(p, "Sg+Ade"), g = { __proto__: null, busse: "bus", biila: "car", toga: "train", girdi: "plane", fanas: "boat", skohter: "snowmobile", fearga: "ferry", fearja: "ferry", sihkkel: "bike", trihkka: "bike" }[lem(p)];
      if (fi && f) { set(p, f); set(t, ""); } if (nb && /^(med|sammen med)$/.ltx(cur(t))) { set(p, `med ${F(p, "Sg+Indef") || cur(p)}`); set(t, ""); } if (en) { set(p, `by ${g}`); set(t, ""); }
    }
    // jurddašit X birra = ajatella X:ää, tenke på, think about; muitalit/hállat … birra = X:stä
    if (w === "birra" && p && !stop(p)) {
      const th = hasV(/^jurddašit$/, i), sp = hasV(/^(hállat|muitalit|hupmat|čállit|lohkat|gullat|diehtit|jearrat)$/, i);
      if (fi && (th || sp) && /^(ympärillä|ympäri|ympärille)$/.ltx(cur(t))) { const nm = names.has(p) || lauseNameId(lem(p)), x = nm ? senFinName(lem(p), th ? "Par" : "Ela") : F(p, `${PL(p) ? "Pl" : "Sg"}+${th ? "Par" : "Ela"}`); if (x) { p.name = false; p.unknown = false; set(p, x); set(t, ""); } }
      if (fi && th && !cur(t)) sub(p, /^(minu|sinu|häne|mei|tei|hei)st[aä]$/, (m, b) => ({ __proto__: null, minu: "minua", sinu: "sinua", "häne": "häntä", mei: "meitä", tei: "teitä", hei: "heitä" }[b]));
      if (nb && th) sub(t, /^om$/, "på");
      if (en && /^(around|about)$/.ltx(cur(t)) && (th || sp)) { const v = toks.slice(0, i).find((x) => / about$/.ltx(cur(x))); if (v) set(t, ""); else { set(t, ""); p.name = false; set(p, `about ${cur(p)}`); } }
      if (en && / about$/.ltx(cur(toks[i - 2])) ) sub(p, /^about /, "");
    }
    // guovtti beaivvi geahčen = kahden päivän päästä, in two days; jagis 1990 = vuonna 1990, in 1990; boahtte vahkus = ensi viikolla, next week
    if (w === "geahčen" && p && toks[i - 2] && !stop(p) && /^(beaivi|vahkku|mánnu|jahki|diibmu|minuhtta)$/.ltx(lem(p))) { const k = toks[i - 2]; if (en && !/^in /.ltx(cur(k))) { set(k, `in ${cur(k)}`); set(t, ""); } if (fi) { const f = lem(p) === "mánnu" ? "kuukauden" : F(p, "Sg+Gen"); if (f) set(p, f); } }
    if (w === "jagis" && open && /^\d{3,4}/.ltx(low(n) || String(n.clean))) { if (fi) sub(t, /^(v)uodessa$/i, "$1uonna"); if (en) sub(t, /^(i)n the year$/i, "$1n"); if (nb) sub(t, /^(i) året$/i, "$1"); }
    if (w === "boahtte" && open && /^(vahkus|vahku|jagis|jagi|mánus|mánu)$/.ltx(low(n))) {
      if (fi && /^seuraava(ssa|n|na)?$/i.ltx(cur(t))) { set(t, up(i, "ensi")); set(n, { __proto__: null, v: "viikolla", j: "vuonna", m: "kuussa" }[low(n)[0]]); }
      if (en) sub(t, /^(i)n the next$/i, (m, a) => up(i, "next"));
    }
    // Ulkona oli kylmä (säätila: ei partitiivi); lukemassa kirjaa; kättään -> kätensä, washed his hands, vasket hendene sine
    if (fi && /^A\.Sg\.Nom/.ltx(tg(t)) && i >= 2 && toks.slice(0, i).some((x) => /^(olgun|dáppe|doppe|odne|ikte)$/.ltx(low(x))) && !toks.slice(0, i).some((x) => /Nom/.ltx(tg(x))) && /^(lea|lei)$/.ltx(low(p)) && /[aä]$/.ltx(cur(t)) && F(t, "Sg+Nom") && F(t, "Sg+Par") === cur(t)) set(t, F(t, "Sg+Nom"));
    else if (fi && /^(čoaskkis|buolaš|báhkas|liekkas|seavdnjat)$/.ltx(w) && /^(lea|lei)$/.ltx(low(p)) && !toks.slice(0, i - 1).some((x) => /Nom/.ltx(tg(x)))) sub(t, /^(kylm|pime|kuum|lämmin|lämmint)(ää|aa|ä)$/, (m, s, e) => (s === "kylm" ? "kylmä" : s === "pime" ? "pimeä" : s === "kuum" ? "kuuma" : m));
    if (fi && tg(p) === "V.ActEss" && !stop(p) && acc(t)) { const f = F(t, PL(t) ? "Pl+Par" : "Sg+Par"); if (f && /massa$|mässä$/.ltx(cur(p))) set(t, f); }
    if (fi && acc(t) && /^V\.I\./.ltx(tg(toks.find((x) => lem(x) === "addit"))) && /^(čáhci|gáffe|láibi|mielki|deadja|biebmu|vuodja|sohkar|sálti|vuola|ruhta|suohkka|málli|guolli|biergu)$/.ltx(lem(t)) && !/^(dan|dán)$/.ltx(low(p))) { const f = F(t, "Sg+Par"); if (f) set(t, f); }
    if ((/Pl\+Acc\+PxSg3/.ltx(T(t)) || en && /idis$/.ltx(w)) && /^(giehta|juolgi|bátni|čalbmi|biktasat|gápmagat)$/.ltx(lem(t)) && !(open && isN(n) && /Nom/.ltx(T(n)))) {
      if (fi) { const e = F(t, "Sg+Ess"); if (e && /ns[aä]$/.ltx(cur(t))) set(t, `${e.slice(0, -2)}ns${/[aou]/.ltx(e) ? "a" : "ä"}`); }
      if (en && /^\p{Ll}+$/u.ltx(cur(t))) set(t, `${toks.some((x) => low(x) === "sii") ? "their" : "his"} ${senPlural(cur(t).lrp(/s$/, (m) => (/(teeth|feet)$/.ltx(cur(t)) ? m : "")))}`);
      if (nb) { const d = F(t, "Pl+Def"); if (d && !/ sin(e)?$/.ltx(cur(t))) set(t, `${d} sine`); }
    }
    // Máret lea váiban = Máret is tired
    if (en && /^(lea|lei)$/.ltx(w) && p && !stop(p) && (names.has(p) || p.unknown && /^\p{Lu}/u.ltx(p.clean || "")) && low(toks[i - 2]) !== "ja") { sub(t, /^are$/, "is"); sub(t, /^were$/, "was"); }
    // Bođiigo Biret ikte? = Did Biret come yesterday?; Oaččungo boahtit? = May I come?
    if (en && first && q && /go$/.ltx(w) && n && (names.has(n) || isN(n) && /Nom/.ltx(T(n)))) { const m = /^(did|does|do) (\p{Ll}+)$/iu.lex(cur(t)); if (m && cur(n)) { set(t, m[1]); set(n, `${cur(n)} ${m[2]}`); n.name = false; } }
    if (en && lem(t) === "oažžut" && open && tg(n) === "V.Inf") { if (/^do (i|we) get$/i.ltx(cur(t))) sub(t, /^do (i|we) get$/i, (m, s) => up(i, `may ${/^i$/i.ltx(s) ? "I" : "we"}`)); else sub(t, /\bget$/, "may"); }
    // In dieđe boahtágo son = I don't know if he comes, Jeg vet ikke om han kommer
    if (!fi && i && open && /go$/.ltx(w) && w.length > 3 && w !== "go" && !stop(p) && /^(diehtit|jearrat|gažadit|muitit|fuomášit)$/.ltx(lem(p)) && (nom(n) || names.has(n) || isN(n) && /Nom/.ltx(T(n)))) {
      if (nb && /^\p{Ll}+$/u.ltx(cur(t))) { const v = cur(t), x = names.has(n) ? lem(n) || n.clean : cur(n); if (names.has(n)) n.name = false; set(t, `om ${x}`); set(n, v); }
      if (en) {
        const a = /^(does|do|did)(?: (\p{Ll}+))?$/iu.lex(cur(t)), s = /^(\S+?(?:'s)?)(?: (\p{Ll}+))?$/u.lex(cur(n)), vb = a && (a[2] || s?.[2]), sb = s?.[1];
        if (a && vb && sb) { set(t, "if"); set(n, `${sb} ${a[1] === "do" ? vb : senVerb(vb, a[1] === "did" ? "Prt" : "Prs", a[1] === "did" ? "Sg1" : "Sg3")}`); }
        else if (/^(is|are|was|were|am)$/.ltx(cur(t)) && sb && !s[2]) { const v = cur(t); set(t, "if"); set(n, `${sb} ${v}`); }
      }
    }
  });
}
function senLast(toks, words) {
  toks.forEach((t, i) => {
    const a = senAgo(toks, i, "eng"); if (!a || !words[i] || !words[i - 1]) return;
    words[i - 1][0] = i === 1 ? a.charAt(0).toUpperCase() + a.slice(1, -4) : a.slice(0, -4); words[i][0] = "ago";
    const o = { __proto__: null, his: "him", her: "her", my: "me", your: "you", our: "us", their: "them" }[String(words[i - 2]?.[0] || "")]; if (o && i > 2) words[i - 2][0] = o;
  });
  const ws = toks.map((t) => String(t?.clean || "").toLowerCase()), bus = ws.some((w) => /^bus(se|set|siin|siid|siidda|siiguin|sii|ses)$/.ltx(w)) && !ws.some((w) => /seahkk|seahka|lávk|lávka|poas|boš/.ltx(w));
  let prev = "";
  words.forEach((x) => {
    let c = String(x[0] || "");
    if (c === "you" && /\byou$/.ltx(prev)) x[0] = c = "";
    if (bus) x[0] = c = c.lrp(/\bbag\b/, "bus").lrp(/\bbags\b/, "buses");
    if (c || x[1]) prev = x[1] ? "" : c;
  });
  { const at = new Map(toks.map((t, i) => [t, i])); senTail(toks, "eng", (t) => { const x = words[at.get(t)]; return x ? String(x[0] || "") : ""; }, (t, x) => { const k = at.get(t); if (words[k]) words[k][0] = x; }); }
  return words;
}
function senSubjFix(toks, out) {
  const low = (t) => String(t?.clean || "").toLowerCase(), g = (k) => String(out[k]?.[0] || ""), put = (k, x) => { out[k][0] = x; }, IN = new Map(toks.map((t) => { let x = null; try { x = senTags(t); } catch (e) { /* ei jäsennystä */ } return [t, x || {}]; })), pos = (t) => t?.ctx?.pos || IN.get(t)?.pos, tags = (t) => t?.ctx?.tags || IN.get(t)?.tags || [], lm = (t) => t?.ctx?.lemma || t?.lemma || (t?.tg === "V.Inf" ? String(t.clean || "").toLowerCase() : senNounLemma(t));
  const FINV = /^[VL]\.(Prs|Prt|C)\.((?:Sg|Du|Pl)[123])$/, stop = (t) => /[,.;:!?]/.ltx(t?.punct || ""), prt = (t) => /\.Prt\./.ltx(t?.tg || ""), q = /\?/.ltx(toks[toks.length - 1]?.punct || "");
  const up = (o, x) => (/^\p{Lu}/u.ltx(o) ? x.charAt(0).toUpperCase() + x.slice(1) : x);
  const PW = /(^|\s)(I|you|he|she|it|we|they|there|who|he\/she)(\s|$|')/i;
  const isS = (t) => !/^iež/.ltx(low(t)) && !/^(Adv|CC|CS|Po|Pcle)$|^PR\..*(Loc|Ill|Com|Gen|Acc)/.ltx(t.tg || "") && !(t.tg === undefined && /^(Pl|Sg)\+(Gen|Acc)$/.ltx(tags(t)[0] || "") && !tags(t).some((x) => /Nom$/.ltx(x))) && (t.unknown || t.name && !/Loc|Ill|Gen/.ltx(t.tg || "") || /^(N|PP|PI|PD|PF|M)\.(..\.)?Nom/.ltx(t.tg || "") || !/\.(Acc|Gen|Loc|Ill|Com)|Attr|Ess|^[VL]/.ltx(t.tg || "") && ["N", "Pron", "Num", "A"].includes(pos(t)) && tags(t).some((x) => /(^|\+)Nom$/.ltx(x))
    || pos(t) === "Num" || /^(buot|buohkat|ollu|olu|juoga|mihkkege|oktage|muhtin|muhtun|eanas|galle|guhte|máŋggas|soames)$|mat$/.ltx(low(t)));
  toks.forEach((t, i) => {
    const n = toks[i + 1], p = toks[i - 1]; if (t.fixed) return;
    if (low(t) === "ovttas" && /^in together$/i.ltx(g(i))) put(i, up(g(i), "together"));
    // de sivulauseen jälkeen ei ole "yes" (Go boađán, de málestan = When I come, I cook)
    if (low(t) === "de" && /^(yes|yeah)$/i.ltx(g(i)) && i > 0 && stop(p) && toks.slice(0, i).some((x) => /^(go|jus|goas)$/.ltx(low(x)))) put(i, "then");
    // Lea go dus áigi? = Do you have time?
    if (i === 0 && q && /^L\.Prs\.|^L\.Prt\./.ltx(t.tg || "")) {
      const k = low(n) === "go" ? 2 : 1, P = { __proto__: null, mus: "I", dus: "you", sus: "he", mis: "we", dis: "you", sis: "they" }[low(toks[k])];
      if (P && (k === 2 || /go$/.ltx(low(t))) && toks[k + 1] && !/^[VL]\./.ltx(toks[k + 1].tg || "")) { put(0, prt(t) ? "Did" : P === "he" ? "Does" : "Do"); if (k === 2) put(1, ""); put(k, `${P} have`); }
    }
    // orru leamen = seems to be
    if (lm(t) === "orrut" && /^(leamen|leame)$/.ltx(low(n)) && FINV.test(t.tg || "")) {
      const sb = toks.slice(0, i).some(isS), pl = /(Pl|Du)\d|Sg[12]/.ltx(t.tg); put(i, sb ? (prt(t) ? "seemed" : pl ? "seem" : "seems") : /Sg3/.ltx(t.tg) ? up(g(i), prt(t) ? "it seemed" : "it seems") : g(i)); put(i + 1, "to be");
    }
    // lohká iežas boahtit = says that he comes
    if (low(t) === "iežas" && n?.tg === "V.Inf" && /^(lohkat|dadjat|navdit|jáhkkit|gáddit)$/.ltx(lm(p)) && FINV.test(p.tg || "")) {
      if (lm(p) === "lohkat") put(i - 1, g(i - 1).lrp(/\b(read|reads)$/i, prt(p) ? "said" : /Sg3/.ltx(p.tg) ? "says" : "say"));
      const pl = /Pl3|Du3/.ltx(p.tg); put(i, pl ? "that they" : "that he"); put(i + 1, senVerb(g(i + 1).lrp(/^to /, ""), prt(p) ? "Prt" : "Prs", pl ? "Pl3" : "Sg3"));
    }
    // ii leat lohpi borgguhit = it is not allowed to smoke
    if (low(t) === "lohpi" && n?.tg === "V.Inf" && toks.slice(0, i).some((x) => /^L\./.ltx(x.tg || "")) && !toks.slice(0, i).some((x) => /^PP\.Loc|^N\..*Loc/.ltx(x.tg || "")) && /^(a |the )?permission$/.ltx(g(i))) put(i, "allowed");
  });
  toks.forEach((t, i) => {
    const w = low(t), n = toks[i + 1], p = toks[i - 1], c = g(i); if (t.fixed) return;
    if (w === "danin" && low(n) === "go") { put(i, up(c, "because")); put(i + 1, ""); const m = /^as (.*)$/.lex(g(i - 1)); if (m) put(i - 1, m[1]); }
    if (w === "ovdal" && low(n) === "go") { put(i, up(c, "before")); put(i + 1, ""); }
    if (/^(jagiid|beivviid|vahkuid|mánuid|diimmuid|gerddiid)$/.ltx(w) && /^(olu|ollu|máŋga)$/.ltx(low(p))) { put(i - 1, w === "gerddiid" ? "many" : "for many"); put(i, { __proto__: null, jagiid: "years", beivviid: "days", vahkuid: "weeks", "mánuid": "months", diimmuid: "hours", gerddiid: "times" }[w]); }
    if (/^(juovllaide|beassážiidda)$/.ltx(w)) put(i, w[0] === "j" ? "for Christmas" : "for Easter");
    if (w === "fápmui" && toks.slice(0, i).some((x) => lm(x) === "boahtit")) put(i, "into force");
    if (w === "sullii") put(i, up(c, "about"));
    if (/^(two|three|four|five|six|seven|eight|nine|ten|\d+)$/i.ltx(g(i - 1)) && /^thousands$/.ltx(c)) put(i, "thousand");
    if (w === "maid" && /^(also|that|which)$/i.ltx(c) && toks.slice(Math.max(0, i - 3), i).some((x) => /^(jearrat|jearahit|diehtit|muitit|ipmirdit)$/.ltx(lm(x))) && /Nom|^[VL]\./.ltx(n?.tg || "")) { put(i, "what"); if (/^in /.ltx(g(i - 1))) put(i - 1, g(i - 1).lrp(/^in (the )?/, "the ")); }
    if (/^PP\.Com/.ltx(t.tg || "") && !/with/.ltx(c)) { const P = { __proto__: null, muinna: "me", duinna: "you", suinna: "him", minguin: "us", dinguin: "you", singuin: "them", munnuin: "us", dudnuin: "you", sudnuin: "them" }[w]; if (P) put(i, `with ${P}`); }
    if (w === "buohkaide") put(i, up(c, "to everyone"));
    if (/^V\.(Prs|Prt)\.(Pl|Du)/.ltx(t.tg || "") && toks.slice(Math.max(0, i - 3), i).some((x) => /^PR\..*Nom/.ltx(x.tg || ""))) for (let k = i; k >= Math.max(0, i - 2); k--) { const m = /^to ([a-z]+)((?: [a-z]+)*)$/.lex(g(k)); if (m) { put(k, senVerb(m[1], prt(t) ? "Prt" : "Prs", "Pl3") + m[2]); break; } }
    // Infinitiivi modaaliverbin jälkeen perusmuotoon (must answer, ei "must answered")
    if ((t.tg === "V.Inf" || !t.tg && tags(t).includes("Inf")) && /ed$/.ltx(c) && /\b(must|can|could|should|will|would|to)$/.ltx(g(i - 1))) { const r = senRevGloss(lm(t)); if (r) put(i, String(r).lrp(/^to /, "").split(/[,;]/)[0]); }
    if (/;/.ltx(c)) put(i, c.split(";")[0].trim());
    { const NG = { __proto__: null, in: "I", it: "you", eat: "we", "ehpet": "you" }[w]; if (NG && /^(can't|couldn't|don't|didn't|haven't|hadn't|won't|shouldn't|aren't|weren't)\b/i.ltx(c) && !toks.slice(0, i).some((x, q) => /^PP\.Nom/.ltx(x.tg || "") && !toks.slice(q, i).some(stop)) && !toks.slice(i + 1, i + 3).some((x) => /^PP\.Nom/.ltx(x.tg || ""))) put(i, i ? `${NG} ${c}` : `${NG} ${c.toLowerCase()}`); }
    // Monikon subjekti: Bargit eai leat = Workers haven't, Nuorat geavahit = Young people use
    if (/^[NA]\.Pl\.Nom$/.ltx(t.tg || "") && n && low(n) !== "go" && /^(they|we|you) /.ltx(g(i + 1)) && !stop(t)) {
      put(i + 1, g(i + 1).lrp(/^(they|we|you) /, "")); const b = c.lrp(/^(the|a|an) /i, "").toLowerCase();
      if (/^[a-z -]+$/i.ltx(b)) { const pl = /^A/.ltx(t.tg) || w === "nuorat" ? `${b} people` : /s$|people$|children$|men$/.ltx(b) ? b : senPlural(b); put(i, up(c, pl)); } }
    // dán mánus = this month; diibmu guđa = at six o'clock; min + N.Loc = on our website
    if (/^N\.Sg\.(Loc|Gen|Acc)/.ltx(t.tg || "") && /^(mánnu|vahkku|jahki|geassi|dálvi|giđđa|čakča|eahket)$/.ltx(lm(t)) && /^(this|that)$/i.ltx(g(i - 1))) put(i, { __proto__: null, "mánnu": "month", vahkku: "week", jahki: "year", geassi: "summer", "dálvi": "winter", "giđđa": "spring", "čakča": "autumn", eahket: "evening" }[lm(t)]);
    if (w === "neahttasiiddus" || w === "neahttasiidduin") { put(i, w === "neahttasiiddus" ? "website" : "websites"); const O = { __proto__: null, mu: "my", du: "your", su: "his", min: "our", din: "your", sin: "their" }[low(p)]; if (O) put(i - 1, `on ${O}`); else put(i, `on the ${g(i)}`); }
    if (w === "gávdnamis") put(i, "to be found");
    if (w === "dieđut" || w === "dieđuid") put(i, up(c, "information"));
    if (w === "dieđut" && /^are$/.ltx(g(i + 1))) put(i + 1, "is");
    if (w === "árgabeaivvi") put(i, "weekday");
    // Sanayhteyksiä: many new members, how many crowns, after we, first time, in that river, to Sámi kindergartens, such a
    if (/^(ollu|olu)$/.ltx(w) && /^much$/i.ltx(c)) { let q = i + 1; while (/^A\./.ltx(toks[q]?.tg || "") && !stop(toks[q])) q++; if (/^N\.Pl\./.ltx(toks[q]?.tg || "") || /s$/.ltx(g(q)) && /^[NA]/.ltx(toks[q]?.tg || "")) put(i, up(c, "many")); else if (/^(buohccit|olbmot|olbmuid|mánát|mánáid)$/.ltx(low(toks[i + 1]))) put(i, up(c, "many")); }
    if (w === "buohccit" && /^patient$/.ltx(c)) put(i, "patients");
    if (w === "galle" && n && /^N/.ltx(n.tg || "N") && toks.some((x) => /\?/.ltx(x.punct || ""))) { put(i, i ? "how many" : "How many"); const N1 = g(i + 1).lrp(/^does /, "").lrp(/^(the|a|an) /, ""); if (/^[a-z]+$/.ltx(N1)) put(i + 1, `${/s$|people$|children$/.ltx(N1) ? N1 : senPlural(N1)}${/^does /.ltx(g(i + 1)) ? " does" : ""}`); }
    if (lm(t) === "máksit" && toks.some((x) => /^(galle|ruvdno|ruvnnu|euro)$/.ltx(low(x))) && !toks.some((x) => /^PP\.Nom/.ltx(x.tg || ""))) put(i, c.lrp(/\bpays\b/, "costs").lrp(/\bpaid\b/, "cost").lrp(/\bpay\b/, "cost"));
    if (/ do$/.ltx(c) && /^PP\.Nom/.ltx(n?.tg || "") && /^will\b/.ltx(g(i + 2))) { put(i, c.lrp(/ do$/, " will")); put(i + 2, g(i + 2).lrp(/^will ?/, "")); }
    if (lm(t) === "arvit" || w === "arvá" || w === "arvvii" && /dared/.ltx(c)) { if (!toks.slice(0, i).some((x) => /Nom/.ltx(x.tg || "")) && !/Nom/.ltx(n?.tg || "") && /dare/.ltx(c)) { put(i, w === "arvá" ? "it is raining" : "it rained"); if (i && /^[A-Z]/.ltx(g(0)) === false) { /* ennallaan */ } } }
    if (/^(mu|du|su|min|din|sin)$/.ltx(w) && /^(my|your|his|our|their)$/.ltx(c) && (stop(t) || !n || /^(Adv|V\.|PP\.Nom|CS)/.ltx(n.tg || ""))) put(i, { __proto__: null, mu: "me", du: "you", su: "him", min: "us", din: "you", sin: "them" }[w]);
    if (/^(son|su|sutnje|suinna)$/.ltx(w) && /\b(he|him|his)\b/i.ltx(c) && typeof nobFem === "function" && nobFem(toks, i)) put(i, g(i).lrp(/\bhe\b/, "she").lrp(/\bHe\b/, "She").lrp(/\bhim\b/, "her").lrp(/\bhis\b/, "her"));
    if (/^\.?N\.|^N\./.ltx(t.tg || "") && /^in /.ltx(c) && toks.slice(Math.max(0, i - 2), i).some((x) => lm(x) === "fitnat" && x.tg !== "V.PrfPrc" || lm(x) === "fitnat")) put(i, c.slice(3));
    if (/^N\..*Ill|^A\.Attr/.ltx(t.tg || "") && /^to /.ltx(c) && toks.slice(Math.max(0, i - 2), i).some((x) => lm(x) === "liikot")) put(i, c.slice(3));
    if (/^the (some|commonly|usually|often|many|most|all)$/i.ltx(c)) put(i, up(c, c.slice(4).lrp(/^commonly$/, "usually")));
    if (w === "dábálaččat") put(i, up(c, "usually"));
    if (t.tg === "V.Inf" && /^[a-z]+$/.ltx(c) && /^(lohpidit|vajáldahttit|háliidit|geahččalit|plánet|álgit|muitit|figgat)$/.ltx(lm(p)) && !/\bto$/.ltx(g(i - 1))) put(i, `to ${c}`);
    if (/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)$/.ltx(c) && i && !/^(before|after|until|every|next|last|this|on|and|or)$/i.ltx(g(i - 1)) && /^N/.ltx(t.tg || "") && !/Nom/.ltx(t.tg)) put(i, `on ${c}`);
    if (/^(máŋga|galle)$/.ltx(low(p)) && /^(year|month|week|day|hour|time|person|child|car|house|book)$/.ltx(c)) { put(i, { __proto__: null, person: "people", child: "children" }[c] || `${c}s`); if (low(p) === "máŋga" && /^(year|month|week|day|hour)$/.ltx(c)) put(i - 1, `for ${g(i - 1)}`); }
    if (w === "miehtá" && /^(the )?(winter|summer|autumn|spring|day|night|year|week)$/.ltx(g(i + 1))) { put(i, up(c, "all")); put(i + 1, g(i + 1).lrp(/^the /, "")); }
    if (w === "maŋŋonan" && lm(p) === "boahtit") put(i, "late");
    if (w === "oaivái" && toks.slice(Math.max(0, i - 5), i).some((x) => /^(bidjat|coggat|coggalit)$/.ltx(lm(x)))) put(i, "on your head");
    if (w === "gitta" && /^L\./.ltx(p?.tg || "") && toks.slice(0, i).some((x) => /^(gávpi|buvda|girjerájus|kántuvra|uksa|skuvla|museum|musea|poasta|báŋku|geaidnu|luodda|rádjá|restauráŋŋa|gáffa|\S*guovddáš|apotehka|šaldi|parkeren\S*)$/.ltx(lm(x)))) put(i, "closed");
    if (/^(sotnabeivviid|lávvordagaid|lávvardagaid|vuossárggaid|bearjadagaid|duorastagaid|disdagaid|maŋŋebárggaid|mánnodagaid|gaskavahkuid)$/.ltx(w)) put(i, `on ${{ __proto__: null, so: "Sundays", "lá": "Saturdays", vu: "Mondays", be: "Fridays", du: "Thursdays", di: "Tuesdays", "ma": "Tuesdays", "má": "Mondays", ga: "Wednesdays" }[w.slice(0, 2)]}`);
    if (/^nuoraiguin$|^nuoraide$|^nuoraid$/.ltx(w) && /young/.ltx(c)) put(i, w === "nuoraiguin" ? "with young people" : w === "nuoraide" ? "to young people" : "young people");
    if (w === "mii" && i > 0 && /^we$/.ltx(c) && /^[VL]\.(Prs|Prt)\.Sg3/.ltx(n?.tg || "") && (/^N\./.ltx(p?.tg || "") || pos(p) === "N")) put(i, "that");
    if (w === "mainna" && i > 0 && !stop(p) && /^N\./.ltx(p?.tg || "")) put(i, "with which");
    if (w === "áiggi" && low(p) === "dan") { put(i - 1, i > 1 ? "at that" : "At that"); put(i, "time"); }
    if (w === "oktage" && toks.some((x) => /\?/.ltx(x.punct || "")) && !toks.some((x) => /^(in|it|ii|ean|eat|ehpet|eai)$/.ltx(low(x)))) put(i, "anyone");
    if (w === "jo" && /^yes$/.ltx(c)) put(i, "");
    if (/^(ruđat|ruđaid)$/.ltx(w) && /moneys$/.ltx(c)) put(i, c.lrp(/moneys$/, "money"));
    if (lm(t) === "vuordit" && /\bwait(ed|s|ing)?$/.ltx(c) && (/^(N|PP|PD|A)\..*(Acc|Gen|Attr)/.ltx(n?.tg || "")) && !stop(t)) put(i, `${c} for`);
    if (w === "okta" && !stop(t)) for (let k = 1; k <= 3; k++) { const x = toks[i + k]; if (!x || stop(toks[i + k - 1])) break; if ((/^N\.Pl\.Loc/.ltx(x.tg || "") || !x.tg && tags(x).includes("Pl+Loc") || /^N\./.ltx(x.tg || "N.") && /in$/.ltx(low(x))) && /^in /.ltx(g(i + k))) { put(i, "one of"); const nm = k > 1 && /^[A-Z]/.ltx(g(i + 1)); if (nm && !/s$/.ltx(g(i + 1))) put(i + 1, `${g(i + 1)}'s`); put(i + k, g(i + k).lrp(/^in (the )?/, nm || k > 1 ? "" : "the ")); if (!nm && k > 1) put(i, "one of the"); break; } }
    if (/^N\.Sg\.Loc/.ltx(t.tg || "") && /mánnu$/.ltx(lm(t)) && /^L\./.ltx(n?.tg || "") && i === 0 && !/^in/i.ltx(c)) { put(i, `In ${c}`); if (/^(has|had)$/.ltx(g(i + 1))) put(i + 1, g(i + 1) === "has" ? "it is" : "it was"); }
    if (/^(this|that|it)$/.ltx(c) && lm(n) === "máksit" && low(toks[i - 2]) === "galle") { put(i, `${prt(n) ? "did" : "does"} ${c}`); put(i + 1, "cost"); }
    if (/m[ie]s$/.ltx(w) && lm(p) === "heaitit" && /^[a-z]+$/.ltx(c)) put(i, `to ${c}`);
    if (/^(maŋŋil|maŋŋel|maŋŋá)$/.ltx(w) && low(n) === "go") { put(i, up(c, "after")); put(i + 1, ""); }
    if (w === "geardi" && /^(vuosttaš|vuosttas|nuppi|maŋimuš)$/.ltx(low(p))) { put(i, "time"); put(i - 1, g(i - 1).lrp(/^a /, "the ")); if (low(n) === "go") put(i + 1, "that"); }
    if (/^northern lightses$/.ltx(c)) put(i, "northern lights");
    if (/^(mus|dus|sus|mis|dis|sis)$/.ltx(w) && toks.slice(Math.max(0, i - 4), i).some((x) => /^(jearrat|gullat|oažžut|oastit)$/.ltx(lm(x)))) put(i, `${toks.slice(Math.max(0, i - 4), i).some((x) => lm(x) === "jearrat") ? "" : "from "}${{ __proto__: null, mus: "me", dus: "you", sus: "him", mis: "us", dis: "you", sis: "them" }[w]}`);
    if (w === "oassi" && /^(stuorámus|stuorimus|eanaš)$/.ltx(low(p)) && /^in /.ltx(g(i + 1))) { put(i - 1, i > 1 ? "most" : "Most"); put(i, "of"); put(i + 1, g(i + 1).lrp(/^in (the )?/, "the ")); }
    if (w === "skuvllas" && toks.slice(Math.max(0, i - 3), i).some((x) => lm(x) === "vázzit")) put(i, "school");
    if (lm(t) === "bivdit" && toks.some((x, q) => Math.abs(q - i) < 4 && /^(guolli|luossa|dápmot|rávdu|čuovža)$/.ltx(lm(x)))) put(i, c.lrp(/\brequested\b/, "fished").lrp(/\brequest\b/, "fish").lrp(/\brequests\b/, "fishes"));
    if (lm(t) === "rievdat" && !toks.some((x) => /^N.*Ill$/.ltx(x.tg || ""))) put(i, c.lrp(/^modifies$/, "changes").lrp(/^modified$/, "changed").lrp(/^modify$/, "change"));
    if (/^(eai|eaige)$/.ltx(w) && low(n) === "buohkat") { const m = /^(?:they )?(don't|didn't|haven't|aren't|weren't|can't)$/i.lex(c); if (m) { put(i, up(c, "not")); put(i + 1, "everyone"); const v = g(i + 2); if (/^[a-z]+$/.ltx(v) && /^(don't|didn't)$/i.ltx(m[1])) put(i + 2, senVerb(v, /^didn/i.ltx(m[1]) ? "Prt" : "Prs", "Sg3")); } }
    if (/^so$/.ltx(c) && /^a(n)? /.ltx(g(i + 1))) put(i, "such");
    if (w === "vuordimin" && /^to wait$/.ltx(c)) put(i, "waiting");
    if (/^when$/i.ltx(g(i - 1)) && /^do (you|we|they|I)$/.ltx(c) && /^will /.ltx(g(i + 1))) { put(i, c.lrp(/^do /, "will ")); put(i + 1, g(i + 1).slice(5)); }
    if (w === "don" && /^do you$/.ltx(c) && /^will /.ltx(g(i + 1))) { put(i, "will you"); put(i + 1, g(i + 1).slice(5)); }
    if (w === "fitnat" && [1, 2].some((k) => /^to (us|me|them|him)$/.ltx(g(i - k))) && !/\b(us|me|them|him)$/.ltx(c)) { const q = /^to (us|me|them|him)$/.ltx(g(i - 1)) ? i - 1 : i - 2; put(i, `to visit ${g(q).slice(3)}`); put(q, ""); }
    // Prepositio määritteiden eteen: in that river, to Sámi kindergartens
    { const m = /^(in|to|from|on|at|with) (?:the )?([a-z].*)$/.lex(c); if (m && p && !stop(p) && /^(N|A)\./.ltx(t.tg || "") && (/^(PD\.|A\.Attr)/.ltx(p.tg || "") || /^(sámi|sámegiel|juohke|buot|muhtin|iežas)$/.ltx(low(p))) && /^[A-Za-zÁá]+$/.ltx(g(i - 1)) && !/^(is|are|was|were)$/.ltx(g(i - 1)) && toks[i - 2] && lm(toks[i - 2]) !== "liikot") { const d = /^(this|that|these|those)$/.ltx(g(i - 1)); put(i, m[2]); put(i - 1, `${m[1]} ${d || !/ the /.ltx(c) ? "" : "the "}${g(i - 1)}`); } }
    if (/^in in the /.ltx(c)) put(i, c.slice(3));
    if (/^L\./.ltx(p?.tg || "")) {
      if (w === "mátkkis") put(i, tags(n).some((x) => /Ill/.ltx(x)) || /Ill/.ltx(n?.tg || "") || /^to /.ltx(g(i + 1)) ? "on the way" : "on a trip"); else if (w === "kurssas") put(i, "on a course"); else if (w === "skuvllas") put(i, "at school"); else if (w === "ruovttus") put(i, "at home"); else if (w === "barggus") put(i, "at work");
      else if (w === "luomus" && toks.slice(0, i).some((x) => /^PP\.Nom/.ltx(x.tg || "") || x.ctx?.human)) put(i, "on holiday"); }
    if (/^(fárrui|fárus)$/.ltx(w)) { const O = { __proto__: null, mu: "me", du: "you", su: "him", min: "us", din: "you", sin: "them" }[low(p)]; if (O) { put(i - 1, w === "fárrui" ? O : `with ${O}`); put(i, w === "fárrui" ? "along" : ""); } else put(i, "along"); }
    if (/^N\.Sg\.Ill/.ltx(t.tg || "") && /^to [a-z]/.ltx(c) && toks.slice(Math.max(0, i - 4), i).some((x) => /^(bidjat|guođđit|luoitit)$/.ltx(lm(x)))) put(i, `${/^(beavdi|láhtti|stuollu|hildu|eana|geađgi|geaidnu)$/.ltx(lm(t)) ? "on" : "in"} the ${c.slice(3).lrp(/^(the|a|an) /, "")}`);
    if (w === "eatnasat") put(i, up(c, "most people").lrp(/^m/, i ? "m" : "M"));
    // Vertailu: eanet go = more than; guhkit go = longer than
    if (w === "go" && /^when$/i.ltx(c) && p && (/^(eanet|eambbo|unnit|guhkit|buoret|stuorát|boarráset|nuorat|ovdal)$/.ltx(low(p)) || tags(p).some((x) => /^Comp/.ltx(x)) || /^(eanet|eambbo|buorebut)$/.ltx(low(toks[i - 2]))) && !toks.slice(i + 1, i + 5).some((x) => FINV.test(x.tg || ""))) { put(i, "than"); if (low(p) === "guhkit") put(i - 1, "longer"); }
    // Relatiivi: girji mii lei = a book that was; niibi mas lea nađđa = a knife which has a handle
    if (/^PR\..*Nom/.ltx(t.tg || "") && i > 0 && /^(we|what|who|which|mii)$/i.ltx(c) && w === "mii" && (pos(p) === "N" || /^N\./.ltx(p.tg || ""))) put(i, "that");
    if (w === "mas" && i > 0 && /^N\./.ltx(p?.tg || "") && /^L\./.ltx(n?.tg || "")) { put(i, "that"); put(i + 1, prt(n) ? "had" : "has"); }
    // iežas + substantiivi = own
    if (/^iež(as|an|at|aset|amet|adet|attet)$/.ltx(w) && n && !stop(t) && /^[NA]\./.ltx(n.tg || "")) { const O = { __proto__: null, iežan: "my", iežat: "your", iežamet: "our", iežadet: "your", iežattet: "your" }[w] || (w === "iežaset" || toks.slice(0, i).some((x) => /Pl\.Nom|Pl3/.ltx(x.tg || "")) ? "their" : "his"); put(i, `${O} own`); if (/^(the|a|an) /.ltx(g(i + 1))) put(i + 1, g(i + 1).lrp(/^(the|a|an) /, "")); if (/^in the /.ltx(g(i + 1)) && /^(oahppat|gullat|oažžut)$/.ltx(lm(toks.slice(0, i).reverse().find((x) => /^V\./.ltx(x.tg || ""))))) { put(i, `from ${O} own`); put(i + 1, g(i + 1).lrp(/^in the /, "")); } }
    { const R = { __proto__: null, alccesan: "myself", alccesat: "yourself", alccesis: "himself", alcceseamet: "ourselves", alcceseattet: "yourselves", alcceseaset: "themselves" }[w]; if (R) put(i, `for ${R}`); }
    // lea rabas = is open (ei perfekti)
    if ((/^A\./.ltx(t.tg || "") || w === "rabas") && /^L\.Prs/.ltx(p?.tg || "") && /(^| )(has|have)$/.ltx(g(i - 1)) && !toks.slice(0, i - 1).some((x) => /Loc/.ltx(x.tg || ""))) put(i - 1, g(i - 1).lrp(/has$/, "is").lrp(/have$/, /^I /.ltx(g(i - 1)) ? "am" : "are"));
    // Infinitiivi ei ole "we take": Muitte váldit = Remember to take
    if (t.tg === "V.Inf" && /^we [a-z]/.ltx(c)) put(i, `to ${c.slice(3)}`);
    if (t.tg === "V.Inf" && /^[a-z]+$/.ltx(c) && /^(mu|du|su|min|din|sin)$/.ltx(low(p)) && /^(bivdit|ávžžuhit|gohččut)$/.ltx(lm(toks[i - 2]))) put(i, `to ${c}`);
    // Postpositio substantiivin eteen: luotta rastá = across the track, láhtti vuollái = under the floor, jagi loahpas = at the end of
    const PO = { __proto__: null, guoras: "by", alde: "on", ala: "onto", lahka: "near", "rastá": "across", "vuollái": "under", vuolde: "under", vuolábealde: "below", bokte: "by", "čađa": "through", badjel: "over", bajábealde: "above", "bálddas": "next to", "maŋábealde": "behind", ovddabealde: "in front of", "rádjái": "until", siste: "inside", sisa: "into", "geahčái": "to the end of", loahpas: "at the end of", "mielde": "along", "vuostá": "against", gaskkas: "between", "birrasis": "around" }[w];
    if (PO && p && !stop(p) && c && /^(N|M)\.(Sg|Pl)\.(Gen|Acc)/.ltx(p.tg || "") || PO && w === "rádjái" && /o'clock$/.ltx(g(i - 1)) || w === "loahpas" && /mánu$/.ltx(low(p))) {
      let k = i - 1; while (k > 0 && !stop(toks[k - 1]) && (/^(PD|PP)\..*Gen|^PD\.|^A\.Attr|^M\./.ltx(toks[k - 1].tg || "") || /^diibmu$/.ltx(low(toks[k - 1])))) k--;
      while (k < i - 1 && !g(k)) k++;
      if (/^at$/.ltx(g(k))) put(k, "");
      while (k < i - 1 && !g(k)) k++;
      const np = g(k).lrp(/^(at|in|on) /, ""), art = k === i - 1 && /^[a-z]/.ltx(np) && !/^(the|a|an|my|your|his|her|our|their|this|that|six|five|four|three|two|one)\b|o'clock/.ltx(np) ? "the " : "";
      if (!new RegExp(`(^| )${PO.split(" ")[0]}( |$)`).ltx(g(k)) && !/^[(]/.ltx(np)) { put(k, `${PO} ${w === "bokte" ? "" : art}${np}`); put(i, ""); } }
    // Mennyt aika relatiivin jälkeen: bohcco mat manne = reindeer that went
    if (/^V\.Prt\./.ltx(t.tg || "") && /^PR\./.ltx(p?.tg || "")) { const b0 = String(senRevGloss(lm(t)) || "").lrp(/^to /, "").split(/[,;]/)[0].trim(); if (b0 && c === b0) put(i, senVerb(`to ${b0}`, "Prt", "Pl3")); }
    // Toinen infinitiivi samassa lauseessa: leave with us to fish
    if (t.tg === "V.Inf" && /^[a-z]+$/.ltx(c) && p && !/^(ja|dahje)$/.ltx(low(p)) && !/^[VL]\./.ltx(p.tg || "") && !/\b(to|not)$/.ltx(g(i - 1))) { let k = i - 1; while (k >= 0 && !stop(toks[k]) && toks[k].tg !== "V.Inf" && !/^(ja|dahje|go|ahte)$/.ltx(low(toks[k]))) k--; if (k >= 0 && toks[k].tg === "V.Inf" && !stop(toks[k]) && !SEN_MODAL[lm(toks[k])]) put(i, `to ${c}`); }
    // In Kautokeino they live about 2000 people -> live
    if (/^they [a-z]+$/.ltx(c) && /\.Pl3$/.ltx(t.tg || "") && toks.slice(i + 1, i + 5).some((x, q) => pos(x) === "Num" && !toks.slice(i + 1, i + 2 + q).some(stop)) && i > 0) put(i, c.slice(5));
  });
  // Toinen kierros (25.12.2026): asked the children to clean, taught me, worked the whole day, how … is used, sits by the window
  toks.forEach((t, i) => {
    let c = g(i); const w = low(t), p = toks[i - 1], n = toks[i + 1], put = (k, x) => { out[k][0] = x; if (k === i) c = x; }; if (t.fixed || !c) return;
    const back = (re, d) => { for (let k = i - 1; k >= Math.max(0, i - d); k--) { if (stop(toks[k])) return -1; if (re.test(lm(toks[k]))) return k; } return -1; };
    if (t.tg === "V.Inf" && /^[a-z]+$/.ltx(c) && /^N\..*(Acc|Gen)|^PP\.(Acc|Gen)/.ltx(p?.tg || "") && !/\bto$/.ltx(g(i - 1))) { const k = back(/^(bivdit|ávžžuhit|gohččut|oahpahit|veahkehit|rávvet)$/, 4); if (k >= 0) { put(i, `to ${c}`); if (lm(toks[k]) === "bivdit") put(k, g(k).lrp(/request(ed)?\b/, "ask$1").lrp(/requests\b/, "asks")); } }
    if (/^to (me|you|him|her|us|them)$/.ltx(c) && back(/^(oahpahit|muitalit|čájehit|addit|fállat|sáddet|lohpidit)$/, 2) >= 0 && lm(p) !== "dadjat" && !/^(told|tell|tells|explain|explained|explains|says|said|say)$/.ltx(g(i - 1)) && n && !stop(t)) put(i, c.slice(3));
    if (/^to (me|you|him|her|us|them)$/.ltx(c) && /\b(told|tell|tells)$/.ltx(g(i - 1))) put(i, c.slice(3));
    if (lm(t) === "bargat" && /\b(done|do|does|did|doing)$/.ltx(c) && toks.slice(i + 1, i + 4).some((x, q) => /^(beaivi|idja|vahkku|jahki|diibmu|mánnu|geassi|dálvi)$/.ltx(lm(x)) && !toks.slice(i, i + 1 + q).some(stop))) put(i, c.lrp(/(done|do|does|did|doing)$/, (m) => ({ __proto__: null, done: "worked", do: "work", does: "works", did: "worked", doing: "working" }[m])));
    if (/uvvo$|uvvojit$|uvvui$|uvvojedje$/.ltx(w)) { const m = /^to ([a-z]+)$/.lex(c); if (m && i && !/^[VL]\./.ltx(p?.tg || "")) put(i, `${/uvvo$/.ltx(w) ? "is" : /uvvojit$/.ltx(w) ? "are" : /uvvui$/.ltx(w) ? "was" : "were"} ${senVerb(`to ${m[1]}`, "PrfPrc", "") || m[1]}`); if (i > 1 && /^[a-z]+$/.ltx(g(i - 1)) && /^N\.Sg\.Nom/.ltx(p?.tg || "")) put(i - 1, `the ${g(i - 1)}`); }
    if (/^whole$/.ltx(c) && w === "olles" && n && !stop(t) && !/^(the|a|my|your|his|her|our|their|this|that)$/i.ltx(g(i - 1))) put(i, "the whole");
    if (/^(Eadni|Áhčči|Áhkku|Áddjá)$/.ltx(t.clean || "") && i === 0 && /^The [a-z]+$/.ltx(c)) put(i, c.charAt(4).toUpperCase() + c.slice(5));
    if (w === "de" && /^(yes|yeah)$/i.ltx(c) && i > 0) put(i, "");
    if (/^\[mas\]$/.ltx(c) || w === "mas" && /^\[/.ltx(c)) put(i, "in which");
    if (w === "birra" && /^(around|about)$/.ltx(c) && p && !stop(p) && /\.(Gen|Acc|Loc)/.ltx(p.tg || "")) {
      let k = i - 1; while (k > 0 && !stop(toks[k - 1]) && (/^(PD|PP|PF)\..*Gen|^PD\.|^A\.Attr|^M\./.ltx(toks[k - 1].tg || "") || /^iež/.ltx(low(toks[k - 1])))) k--;
      const pr = toks.slice(0, k).some((x) => /^(muitalit|hállat|hupmat|čállit|lohkat|gullat|jearrat|jurddašit|digaštallat|ságastallat|diehtit|oahppat)$/.ltx(lm(x))) ? "about" : /^(dolla|beavdi|viessu|jávri)$/.ltx(lm(p)) ? "around" : c;
      if (!/^(around|about) /.ltx(g(k))) { put(k, `${pr} ${g(k).lrp(/^(in|at|on) /, "")}`); put(i, ""); } }
    if (/^(eatnagat|eatnagiid)$/.ltx(w) && /man(y|ies)/.ltx(c)) put(i, i ? "many" : "Many");
    if (w === "fuolas" && /^L\./.ltx(p?.tg || "") && /care/.ltx(c)) put(i, "worried");
    if (w === "go" && /^than$/.ltx(c) && /^[VL]\.(Prs|Prt)/.ltx(n?.tg || "") && !tags(p).some((x) => /^Comp/.ltx(x))) put(i, "when");
    if (lm(t) === "šaddat" && low(n) === "stuorisin" && low(p) === "go" && /^(it )?bec(omes|ame|ome)$|^grows?$/.ltx(c)) { const s0 = toks.slice(0, i).find((x) => /Nom/.ltx(x.tg || "")), P = /^PP\.Nom\.Sg1/.ltx(s0?.tg || "") ? "I" : /^PP\.Nom\.Sg2/.ltx(s0?.tg || "") ? "you" : /Pl/.ltx(s0?.tg || "") ? "they" : typeof nobFem === "function" && nobFem(toks, i) ? "she" : "he"; put(i, `${P} ${prt(t) ? "grew" : /^(he|she)$/.ltx(P) ? "grows" : "grow"}`); put(i + 1, "up"); }
    if (/^(a|an) [a-z]+s$/.ltx(c) && /^N\.Pl/.ltx(t.tg || "")) put(i, c.lrp(/^an? /, ""));
    if (w === "eahkediid" && /^evenings$/.ltx(c)) put(i, "in the evenings");
    if (w === "beaivet") put(i, up(c, "during the day"));
    if (w === "jagiid" && /^(maŋimuš|maŋemus|maŋimus)$/.ltx(low(p))) { put(i - 1, "in recent"); put(i, "years"); }
    if (w === "oaivái" && toks.slice(Math.max(0, i - 5), i).some((x) => /^(bidjat|coggat|coggalit|bija|bijai|bidjen)$/.ltx(low(x)))) put(i, "on your head");
    if (/^(muhtin|muhtun)$/.ltx(w) && /^(some|a certain)$/i.ltx(c) && /^[VL]\.(Prs|Prt)/.ltx(n?.tg || "")) put(i, up(c, "someone"));
    if (lm(t) === "vuokta" && /hairs$/.ltx(c)) put(i, c.lrp(/hairs$/, "hair"));
    if (w === "boares" && /^(áigge|áiggi)$/.ltx(low(n))) { put(i, i ? "in the old" : "In the old"); put(i + 1, "days"); }
    if (w === "guldalit" || lm(t) === "guldalit") { if (/^(N|PP|PD|A|PI)\./.ltx(n?.tg || "") && !stop(t) && !/^to\b/.ltx(g(i + 1)) && /\blisten(ed|s)?$/.ltx(c)) put(i, `${c} to`); }
    if (lm(t) === "atnit" && low(n) === "ahte") put(i, c.lrp(/\b(use|uses|used|have|has|had|keep|keeps|kept)$/, (m) => (/ed$|had|kept/.ltx(m) ? "thought" : /s$/.ltx(m) ? "thinks" : "think")));
    if (/^N\..*Ill/.ltx(t.tg || "") && /^[a-z]+$/.ltx(c) && back(/^(addit|juolludit|sáddet|lohpidit)$/, 4) >= 0) put(i, `to ${c}`);
    if ((lm(t) === "beassat" || low(t) === "beassat") && (n?.tg === "V.Inf" || toks[i + 2]?.tg === "V.Inf" && /^Adv/.ltx(n?.tg || ""))) { put(i, c.lrp(/(are |is |were |was )?(released|release|releases|escape|escaped|get|gets|got|be released)$/, (m) => (prt(t) ? "got to" : /Sg3/.ltx(t.tg || "") ? "gets to" : "get to"))); put(i + 1, g(i + 1).lrp(/^to /, "")); }
    if (w === "árgabeivviid") put(i, "on weekdays");
    if (t.tg === "V.Inf" && /^thought about$|^think about$/.ltx(g(i - 1)) && lm(p) === "jurddašit") put(i - 1, prt(p) || /PrfPrc/.ltx(p.tg || "") ? "planned to" : "plan to");
    if (lm(t) === "oassálastit" && /participants?$/.ltx(c)) { put(i, t.tg === "V.Inf" ? "to participate" : "participate"); if (/^to /.ltx(g(i + 1))) put(i + 1, g(i + 1).lrp(/^to /, "in ")); }
    if (i === 0 && low(t) === "sii" && /^They$/.ltx(c) && /^PR\.Pl\.Nom/.ltx(n?.tg || "")) put(i, "Those");
    if (t.tg === "V.Inf" && /^[a-z]+$/.ltx(c) && /^L\./.ltx(p?.tg || "") && /^(ulbmil|áigumuš|bargu|mihttomearri|jurdda|dárbu)$/.ltx(low(toks[i - 2]))) { put(i, `to ${c}`); if (low(n) === "ja" && toks[i + 2]?.tg === "V.Inf") put(i + 2, g(i + 2).lrp(/^to /, "")); }
    if (/^N\.Sg\.Com/.ltx(t.tg || "") && VEH_EN.test(lm(t)) && !/^(by|with|on) /.ltx(c)) put(i, `by ${c.lrp(/^(the|a|an) /, "")}`);
    if (/^N\.Sg\.Com/.ltx(t.tg || "") && VEH_EN.test(lm(t)) && /^with (the |a |an )?/.ltx(c) && !/^A|^PP/.ltx(p?.tg || "")) put(i, c.lrp(/^with (the |a |an )?/, "by "));
    if (lm(t) === "geahččat" && toks.slice(i + 1, i + 3).some((x) => /^(filbma|filma|TV|tv|telev.*|prográmma|čiekčan.*)$/.ltx(lm(x)) || /^(filmma|tv|telev\p{L}*)$/u.ltx(low(x)))) put(i, c.lrp(/\blook(s|ed|ing)?\b/, "watch$1").replace("watchs", "watches"));
    { const m = /^(have|has|do|does) (you|I|we|they|he|she)$/.lex(c), k = /^(didn't|don't|doesn't|haven't) (.+)$/.lex(g(i + 1)); if (m && k && q) { put(i, `${k[1]} ${m[2]}`); put(i + 1, k[2]); } }
    if (lm(t) === "náitalit" && t.tg === "V.PrfPrc" && /^married$/.ltx(c) && /(^|\s)(I|you|he|she|we|they)$/.ltx(g(i - 1)) === true) put(i, `${/I$/.ltx(g(i - 1)) ? "am" : /(he|she)$/.ltx(g(i - 1)) ? "is" : "are"} married`);
    if (/^Sámi$/.ltx(g(i - 1)) && /^the /.ltx(c)) { put(i - 1, i - 1 ? "the Sámi" : "The Sámi"); put(i, c.slice(4)); }
    if (w === "áigi" && /^(jagi|vahku|mánu|diimmu|beaivvi|minuhta)$/.ltx(low(p)) && /time$/.ltx(c)) { put(i, "ago"); put(i - 1, { __proto__: null, jagi: "years", vahku: "weeks", "mánu": "months", diimmu: "hours", beaivvi: "days", minuhta: "minutes" }[low(p)]); if (/^(one|a)$/.ltx(g(i - 2))) put(i - 1, g(i - 1).slice(0, -1)); }
    if (w === "ilus" && /happiness/.ltx(c)) { put(i, "happy"); for (let k = i - 1; k >= Math.max(0, i - 3); k--) if (/^in\b/.ltx(g(k))) { put(k, g(k).lrp(/^in ?/, "")); break; } }
    if (w === "buolaš" && /^(a )?frost$/.ltx(c)) { put(i, /^(nu|hui|menddo)$/.ltx(low(p)) ? "cold" : c); if (/^That$/.ltx(g(0)) && /^(nu|hui|menddo)$/.ltx(low(p))) put(0, "It"); }
    if (w === "johtui" && /speed|motion|move/.ltx(c) && toks.slice(0, i).some((x) => lm(x) === "vuolgit" || /^(vuolgán|vuolgge|vulggii|vuolgá)$/.ltx(low(x)))) { put(i, ""); const k = toks.slice(0, i).findLastIndex((x) => /^(vuolgán|vuolgge|vulggii|vuolgá)$/.ltx(low(x))); if (k >= 0) put(k, g(k).lrp(/leaves$/, "starts").lrp(/leave$/, "start").lrp(/left$/, "started")); }
    if (/(eabbo|ebbo)$/.ltx(w) && /^more /.ltx(c)) { const S = { __proto__: null, oaneheabbo: "shorter", guhkkeabbo: "longer", "buoret": "better", stuoreabbo: "bigger", ođđaseabbo: "newer", boaráseabbo: "older", nuorabbo: "younger", unnibuš: "smaller" }[w]; if (S) put(i, S); }
    if (/^N\..*Loc/.ltx(t.tg || "") && /^in (the |a )?/.ltx(c) && low(p) === "ja" && /^from /.ltx(g(i - 2)) && /^N\..*Loc/.ltx(toks[i - 2]?.tg || "")) put(i, c.lrp(/^in (the |a )?/, ""));
    if (w === "ahte" && i > 1 && /^(ii|lea|lei|galgá|sáhttá|áigu|háliida|ferte)$/.ltx(low(n)) && low(toks[0]) === "son" && !toks.slice(i + 1).some((x, q) => /Nom/.ltx(x.tg || "") && !toks.slice(i + 1, i + 1 + q).some(stop)) && !toks.slice(1, i).some((x) => /Nom/.ltx(x.tg || "")) && /^that$/.ltx(c) && !/^(he|she|it|there)\b/.ltx(g(i + 1))) put(i, typeof nobFem === "function" && nobFem(toks, i) ? "that she" : "that he");
    if (w === "buohccin" && /patient/.ltx(c)) { put(i, "sick"); }
    // Sus lea buohcci (nuorra) mánná = He has a sick child: artikkeli myös, kun sanakirjan muoto ei sitä tuonut
    if (t.tg === "A.Attr" && /^N\.Sg\.Nom/.ltx(n?.tg || "") && /^[a-z]+$/.ltx(c) && !/^(a|an|the|no|any|some|many|much|other|same|only|own|enough|little|few|my|your|his|her|its|our|their)$/.ltx(c) && /^[a-z]+$/.ltx(g(i + 1)) && !SEN_MASS.test(g(i + 1)) && /\b(has|have|had)$/.ltx(g(i - 1))) put(i, (/^(?!uni|use|usu|euro)[aeiou]/.ltx(c) ? "an " : "a ") + c);
    if (/^(vahku|jagi|mánu|diimmu|beaivvi)$/.ltx(w) && /^(two|three|four|five|six|seven|eight|nine|ten|twenty|\d+)$/.ltx(g(i - 1))) { const u = { __proto__: null, vahku: "weeks", jagi: "years", "mánu": "months", diimmu: "hours", beaivvi: "days" }[w]; put(i, u); if (/^(sick|here|there|away|home|ill)$/.ltx(g(i - 2))) put(i - 1, `for ${g(i - 1)}`); if (low(toks[i - 2]) === "badjel" && /^above$/.ltx(g(i - 2))) put(i - 2, toks.slice(0, i - 2).some((x) => /^(bargat|orrut|ássat|leat|oahpahit)$/.ltx(lm(x))) ? "for over" : "over"); }
    if (w === "sáhttán" && /^caned$/.ltx(c)) put(i, "been able to");
    if (lm(t) === "riŋget") { const v = c.lrp(/telephoned/, "called").lrp(/telephone/, "call"); put(i, v); if (/^to (me|you|him|her|us|them)$/.ltx(g(i + 1))) put(i + 1, g(i + 1).slice(3)); if (/^calls$/.ltx(v) && /^(munnje|midjiide)$/.ltx(low(n)) && toks.slice(0, i).some((x) => /^(jus|jos)$/i.ltx(low(x)))) put(i, "call"); }
    if (w === "meaddel" && /^by$/.ltx(c)) put(i, "past");
    if (lm(t) === "lohkat" && low(n) === "ahte") put(i, c.lrp(/\breads$/, "says").lrp(/\bread$/, prt(t) || /PrfPrc/.ltx(t.tg || "") ? "said" : "say"));
    if (w === "giddejuvvui" && /^close$/.ltx(c)) { put(i, "was closed"); if (/^[a-z]+$/.ltx(g(i - 1)) && /^N\.Sg\.Nom/.ltx(p?.tg || "")) put(i - 1, `the ${g(i - 1)}`); }
    if (/^eará$/.ltx(low(p)) && /^other$/.ltx(g(i - 1))) { const m = /^(to|in|from|at) (.+)$/.lex(c); if (m && /^N\.Sg/.ltx(t.tg || "")) { put(i - 1, `${m[1]} another`); put(i, m[2].lrp(/^(the|a|an) /, "")); } }
    if (/^N\.Pl\.Nom/.ltx(t.tg || "") && /^nuorat$/.ltx(w) && /^young$/i.ltx(c)) put(i, up(c, "young people"));
    if (/^they /.ltx(c) && /^PR\..*Nom/.ltx(p?.tg || "") && /^who$|^that$|^which$/.ltx(g(i - 1))) put(i, c.slice(5));
    if (lm(t) === "beassat" && /V\.CN/.ltx(t.tg || "") && /^be released$/.ltx(c)) put(i, "get to");
    if (/^you have$/.ltx(c) && /^L\.Prs\.Pl3$/.ltx(t.tg || "") && /^N\.Pl\.Nom/.ltx(p?.tg || "")) put(i, "have");
    if (/^Sápmelaččat$/.ltx(t.clean || "") && /^Sámi$/.ltx(c)) put(i, "The Sámi");
    if (lm(t) === "bivdit" && /requested$/.ltx(c) && toks.some((x) => lm(x) === "guolástit")) put(i, c.replace("requested", "hunted"));
    if (lm(t) === "guolástit") put(i, c.lrp(/^(to )?catch fish$/, (m, a) => (/PrfPrc|\.Prt/.ltx(t.tg || "") ? "fished" : `${a || ""}fish`)));
    if (w === "ovddas" && p && /^N\..*(Gen|Acc)/.ltx(p.tg || "") && toks.slice(0, i).some((x) => /^(gáibidit|máksit|giitit|oažžut|buhtadit|buhtadus)$/.ltx(lm(x)))) { const j = /^PD/.ltx(toks[i - 2]?.tg || "") ? i - 2 : i - 1; for (let k = j; k <= i; k++) put(k, k === i ? "" : g(k).lrp(/^the them/, "the").lrp(/ ?in front of ?(the )?/, "").lrp(/^the (them|those)$/, "the")); put(j, `for ${j === i - 2 ? "the" : g(j)}`); if (/^(too|also)$/.ltx(g(i + 1)) || low(n) === "maid") put(i + 1, "that"); }
    if (/^N\..*Loc/.ltx(t.tg || "") && /^from /.ltx(c) && /(gárdi|lávvu|skuvla|viessu|gávpi|gilli|gievkkan|latnja|girku|kantuvra)$/.ltx(lm(t)) && back(/^(boahtit|oažžut|vuolgit|oastit|váldit|gullat|jearrat|beassat|viežžat|suoládit|johtit|fárret|máhccat)$/, 6) < 0) put(i, `in ${c.slice(5)}`);
    if (/^N\..*Loc/.ltx(t.tg || "") && /^from /.ltx(c) && lm(t) === "mánáidgárdi") put(i, `in ${c.slice(5)}`);
    if (/^at [a-z]+ o'clock$/.ltx(g(i)) || /^[a-z]+ o'clock$/.ltx(g(i))) if (/s$/.ltx(w) && toks.slice(i + 1).some((x) => low(x) === "rádjái")) { if (/^at$/.ltx(g(i - 1))) put(i - 1, "from"); else put(i, g(i).lrp(/^at /, "from ")); }
    if (/^(the )?polices$/i.ltx(c)) put(i, c.lrp(/polices/, "police"));
    if (/^N\..*Loc/.ltx(t.tg || "") && /^in /.ltx(c) && back(/^jearrat$/, 3) >= 0) put(i, c.slice(3));
    if (w === "olggobealde" && p && !stop(p) && /^N\.Sg\.(Gen|Acc)/.ltx(p.tg || "")) { put(i - 1, `outside ${/^(the|my|your|his|her|our|their) /.ltx(g(i - 1)) ? "" : "the "}${g(i - 1)}`); put(i, ""); }
    if (lm(t) === "beaivi" && !/Gen|Acc|Loc|Ill/.ltx(t.tg || "") && /^(the )?day$/i.ltx(c) && toks.some((x, q) => Math.abs(q - i) < 4 && /^(báitit|luoitádit|badjánit)$/.ltx(lm(x)))) put(i, i ? "the sun" : "The sun");
    if (lm(t) === "luoitádit" && toks.slice(0, i).some((x) => lm(x) === "beaivi")) put(i, c.lrp(/falls$/, "sets").lrp(/fell$/, "set"));
    if (t.tg === "V.Inf" && (!n || stop(t)) && low(p) === "galgá" && toks.slice(0, i).some((x) => /^(mo|movt)$/.ltx(low(x))) && (/^N\.Sg\.(Acc|Gen)/.ltx(toks[i - 2]?.tg || "") || tags(toks[i - 2]).includes("Sg+Acc")) && /^[a-z]+$/.ltx(c)) put(i, `be ${senVerb(c, "PrfPrc", "")}`);
    if (/^his$/.ltx(c) && w === "su" && !(n && /^[NA]\./.ltx(n.tg || "") && !/^N\..*(Ess)/.ltx(n.tg)) || /^his$/.ltx(c) && w === "su" && /^(juohke|odne|ikte|dál|ihttin)$/.ltx(low(n))) put(i, "him");
    if (/^(him|his)$/.ltx(c) && w === "su" && typeof nobFem === "function" && nobFem(toks, i)) put(i, "her");
    // Prepositio osoittavan ja astemääreen eteen: in this lake, in a very hard house
    { const m = /^(in|to|from|on|at|with|into) (.+)$/.lex(g(i)), q = g(i - 1); if (m && p && !stop(p) && /^(this|that|these|those|very|quite|too|really)$/.ltx(q) && !/^(N|A)\..*Nom/.ltx(p.tg || "") && !/^[VL]\./.ltx(t.tg || "")) { put(i - 1, `${m[1]} ${q}`); put(i, m[2].lrp(/^(the|a|an) /, "")); } }
  });
  // Objekti verbin edellä ilman tekijää: deaja jugan = I drink tea
  toks.forEach((t, i) => {
    const v = toks[i + 1], m = /^V\.(Prs|Prt)\.(Sg1|Sg2|Pl1|Pl2)$/.lex(v?.tg || ""), P = m && { __proto__: null, Sg1: "I", Sg2: "you", Pl1: "we", Pl2: "you" }[m[2]]; if (!P || q || stop(t) || t.fixed || v.fixed) return;
    if (!/^(N\.(Sg|Pl)\.Acc|PD\.(Sg|Pl)\.Acc)$/.ltx(t.tg || "") && !(!t.tg && pos(t) === "N" && tags(t).every((x) => /Acc|Gen/.ltx(x)))) return;
    if (i > 0 && !stop(toks[i - 1]) && !/^(ja|muhto|dahje|go|ahte|jus)$/.ltx(low(toks[i - 1])) || /^(vahku|jagi|mánu|beaivvi|diimmu|iđida|eahkeda|geasi|dálvvi)$/.ltx(low(t))) return;
    const a = g(i), b = g(i + 1).lrp(/^(I|you|we) /, ""); if (!a || !b || /^\[/.ltx(a + b) || /^(I|you|we) /.ltx(a)) return;
    if (/^PP\.Nom/.ltx(toks[i + 2]?.tg || "")) return;
    put(i, i === 0 ? `${P.charAt(0).toUpperCase()}${P.slice(1)} ${b}` : `${P} ${b}`); put(i + 1, i === 0 && !/^\p{Lu}\p{Lu}|^(Sámi|I)\b/u.ltx(a) ? a.charAt(0).toLowerCase() + a.slice(1) : a);
  });
  toks.forEach((t, i) => {  // viimeinen siistiminen
    let c = g(i); const w = low(t), p = toks[i - 1], n = toks[i + 1], put = (k, x) => { out[k][0] = x; if (k === i) c = x; };
    if (/^they$/i.ltx(c) && i === 0 && /^who\b/.ltx(g(i + 1))) put(i, up(c, "those"));
    if (/^why have$/i.ltx(c) && /^(you|we|they|I) (didn't|don't|haven't)$/.ltx(g(i + 1))) { const m1 = /^(\S+) (.+)$/.lex(g(i + 1)); put(i, up(c, "why")); put(i + 1, `${m1[2]} ${m1[1]}`); }
    // in large house -> in a large house (adjektiivi + laskettava paikan tai esineen nimi)
    if (/^N\.Sg\.Loc/.ltx(t.tg || "") && /^(house|room|town|city|village|place|forest|river|lake|boat|car|school|tent|hotel|country|area|building|kitchen|church|farm|shop|store|book|family|company)$/.ltx(c)) { let k = i - 1; while (k >= 0 && !stop(toks[k]) && /^A\.Attr/.ltx(toks[k].tg || "")) k--; k++; const m0 = /^in ([a-z]+)$/.lex(g(k)); if (k < i && m0 && !/^(the|a|an|this|that|my|your|his|her|our|their|every|all|many|some|own|good|bad)$/.ltx(m0[1])) put(k, `in ${/^[aeiou]/.ltx(m0[1]) ? "an" : "a"} ${m0[1]}`); }
    if (/ with$/.ltx(c) && /^with /.ltx(g(i + 1))) put(i, c.slice(0, -5));
    // vaikko arvá: sivulause ilman tekijää = sataa
    if (/^(arvá|arvvii)$/.ltx(w) && /dare/.ltx(c)) { const s0 = (() => { let k = i; while (k > 0 && !stop(toks[k - 1]) && !/^(CS|CC)/.ltx(toks[k - 1].tg || pos(toks[k - 1]) || "")) k--; return k; })(); if (!toks.slice(s0, i).some((x) => /Nom/.ltx(x.tg || "")) && !/Nom/.ltx(n?.tg || "") && n?.tg !== "V.Inf") put(i, w === "arvá" ? "it rains" : "it rained"); }
    if (/^(sus|sis)$/.ltx(w) && /^he$/.ltx(c) && typeof nobFem === "function" && nobFem(toks, i)) put(i, "she");
    if (w === "luhtte" && /^(visit|visits|visited|to visit)$/.ltx(g(i - 2)) || w === "luhtte" && /visit$/.ltx(g(i - 2))) { put(i, ""); if (/^the (grandmother|grandfather|mother|father)$/.ltx(g(i - 1))) put(i - 1, g(i - 1).slice(4)); }
    if (w === "luhtte" && /depend/.ltx(c)) put(i, "with");
    if (w === "go" && low(p) === "danin" && low(toks[0]) === "son" && /^(is|was|has|had)$/.ltx(g(i + 1)) && !toks.slice(i + 1).some((x) => /Nom$|Nom\.Sg3$/.ltx(x.tg || "") && !/^A/.ltx(x.tg))) put(i + 1, `${nobFem(toks, i) ? "she" : "he"} ${g(i + 1)}`);
    if (w === "vuostá" && /against|toward/.ltx(c) && toks.slice(Math.max(0, i - 2), i).some((x) => low(x) !== "" && (lm(x) === "váldit" || /^váld/.ltx(low(x)))) && !/^PP|^N\.(Sg|Pl)\.Gen/.ltx(p?.tg || "")) { const q0 = toks.findIndex((x, k) => k < i && k >= i - 2 && /^váld/.ltx(low(x))), v0 = g(q0); const v1 = v0.lrp(/\btakes$/, "accepts").lrp(/\b(took|taken)$/, "accepted").lrp(/\btake$/, "accept"); if (v1 !== v0) { put(q0, v1); put(i, ""); } }
    if (/^vejolašvuo(hta|đa)$/.ltx(w) && n?.tg === "V.Inf") { put(i, c.lrp(/possibility/, "opportunity")); if (/^(?!to )[a-z ]+$/.ltx(g(i + 1))) put(i + 1, `to ${g(i + 1)}`); }
    if (/^duddj/.ltx(w) && /manual work|handicraft/.ltx(c)) put(i, c.lrp(/(do|does|did|done|make|makes|made)( some| a)? (manual work|handicrafts?)/, (m, v) => ({ __proto__: null, do: "make", does: "makes", did: "made", done: "made" }[v] || v)));
    if (/^(munnje|dutnje|sutnje|midjiide|sidjiide)$/.ltx(w) && /^to (me|you|him|her|us|them)$/.ltx(c) && /\b(made|make|makes|gave|given|sent|bought|given|told)$/.ltx(g(i - 1)) && /^(A|N)\./.ltx(n?.tg || "") && !stop(t)) put(i, c.slice(3));
    if (/^luohk/.ltx(w) && /arched cross|cross-piece/.ltx(c)) put(i, i ? "the class" : "The class");
    if (/^beavddis$/.ltx(w) && /^in /.ltx(c)) put(i, c.lrp(/^in/, "on"));
    if (lm(t) === "ávvudit" || /^ávvud/.ltx(w)) { if (/delight|rejoic/.ltx(c) && toks.slice(i + 1, i + 4).some((x) => /^N\.(Sg|Pl)\.(Acc|Gen)/.ltx(x.tg || "") || tags(x).includes("Sg+Acc"))) put(i, /was|were|ed$/.ltx(c) && !/^(is|are|am) /.ltx(c) ? "celebrated" : /^is /.ltx(c) ? "celebrates" : "celebrate"); }
    if (w === "čuoigi" && /ski/.ltx(c)) put(i, c.lrp(/\bskis?\b|\bskiing\b/, "skier"));
    if (w === "nuorran" && /young|youth/.ltx(c)) { const e = toks.findIndex((x, k) => k > i && /[.,;!?]/.ltx(x.punct || "")), z = e < 0 ? toks.length - 1 : e; if (z > i && z < i + 5 && g(z)) { put(i, ""); put(z, `${g(z)} when young`); if (/^good /.ltx(g(i + 1)) || g(i + 1) === "good") put(i + 1, `a ${g(i + 1)}`); } else put(i, "when young"); }
    if (/^čuohtejagiid$/.ltx(w) && /centur/.ltx(c)) { put(i, "for centuries"); }
    if (w === "eallinvuođđu" && /bottom|ground|base/.ltx(c)) put(i, "basis of life");
    if (w === "beaivi" && /^N\.Sg\.Gen|^N/.ltx(toks[i - 2]?.tg || "") && /mánu$/.ltx(low(toks[i - 2])) && /^(first|second|third|\w+th)$/.ltx(g(i - 1))) { const M = g(i - 2).lrp(/^(a|the) /, "").lrp(/'s$/, ""); put(i - 2, `the ${g(i - 1)}`); put(i - 1, "of"); put(i, M.charAt(0).toUpperCase() + M.slice(1)); if (/^is a$/.ltx(g(i - 3))) put(i - 3, "is"); }
    if (w === "man" && /^how$/i.ltx(c) && /^guhk[áe]s?$/.ltx(low(n)) && /^(have|has|had)$/.ltx(g(i)) === false && /^(have|has|had|do|does|did)$/.ltx(g(i + 1).split(" ")[0]) && / long$/.ltx(g(i + 1))) put(i + 1, `long ${g(i + 1).lrp(/ long$/, "")}`);
    // ii lean mis telefovdna = we didn't have a telephone
    if (/^(mus|dus|sus|mis|dis|sis)$/.ltx(w) && /^(there )?(wasn't|isn't|weren't|aren't|was not|is not|were not|are not)$/.ltx([g(i - 2), g(i - 1)].filter(Boolean).join(" ")) && /^N/.ltx(n?.tg || "")) { const past = /was|were/.ltx(g(i - 2) + g(i - 1)), S = { __proto__: null, mus: "I", dus: "you", sus: "he", mis: "we", dis: "you", sis: "they" }[w]; if (g(i - 2)) put(i - 2, ""); put(i - 1, `${S} ${past ? "didn't" : S === "he" ? "doesn't" : "don't"} have`); put(i, ""); if (/^[a-z]+$/.ltx(g(i + 1)) && /^N\.Sg/.ltx(n.tg)) put(i + 1, `${/^[aeio]/.ltx(g(i + 1)) ? "an" : "a"} ${g(i + 1)}`); }
    if (/^bávččagaht/.ltx(w) && n) { const B = { __proto__: null, gieđas: ["kätensä", "hånden", "hand"], juolggis: ["jalkansa", "foten", "foot"], juolggi: ["jalkansa", "foten", "foot"], oaivvis: ["päänsä", "hodet", "head"], "čielggis": ["selkänsä", "ryggen", "back"], suorpmas: ["sormensa", "fingeren", "finger"], "čippis": ["polvensa", "kneet", "knee"] }[low(n)]; if (B) { put(i, /Prt/.ltx(t.tg || "") ? "hurt" : "hurts"); put(i + 1, `${typeof nobFem === "function" && nobFem(toks, i) ? "her" : "his"} ${B[2]}`); } }
    if (/^in stallos?$/.ltx(c)) put(i, "with a stallo");
    if (/\bwash(es|ed)?$/.ltx(c) && toks.some((x) => /^(dola|guoli|guolli|biergu|bierggu|márffi|láibbi)$/.ltx(low(x)))) { put(i, c.lrp(/wash(es|ed)?$/, (m, e) => ({ __proto__: null, es: "fries", ed: "fried" }[e] || "fry"))); if (/^it$/.ltx(g(i - 1)) && low(p) === "dan" && /Sg3/.ltx(t.tg || "")) { put(i - 1, "it is"); put(i, "fried"); } }
    if (/^ándagassii$/.ltx(w) && /sorry|forgive/.ltx(c) && /\b(request|ask|asks|asked|requested|requests|beg|hunt|catch)$/.ltx(g(i - 1))) { put(i - 1, g(i - 1).lrp(/\S+$/, (m) => (/ed$/.ltx(m) ? "apologized" : /s$/.ltx(m) ? "apologizes" : "apologize"))); put(i, ""); if (/^when$/.ltx(g(i + 1))) put(i + 1, "because"); }
    if (w === "geargan" && /on time|finished|ready/.ltx(c) && /\b(have|has|had)$/.ltx(g(i - 1)) && (stop(t) || !n)) { put(i - 1, g(i - 1).lrp(/have$/, /Sg1/.ltx(p.tg || "") ? "am" : "are").lrp(/has$/, "is").lrp(/had$/, "was")); put(i, "ready"); }
    if (w === "gaskaija" && /^(áigge|áigái)$/.ltx(low(n))) { put(i, "around midnight"); put(i + 1, ""); if (/^just now$/.ltx(g(i - 1))) put(i - 1, "only"); }
    if (w === "seavdnjadis" && /^(in the )?dark$/.ltx(c)) put(i, toks.slice(0, i).some((x) => /^bal/.ltx(low(x))) ? "the dark" : "in the dark");
    if (/^šaddá$/.ltx(w) && /grows/.ltx(c) && toks.slice(i + 1, i + 3).some((x) => /^(dálki|dálkkit|borga|arvi|buolaš|bieggá|biegga)$/.ltx(low(x)))) put(i, "it will be");
    if (/^behind$/.ltx(c) && /^[a-z]+$/.ltx(g(i + 1)) && /^N\.Sg\.Gen/.ltx(p?.tg || "")) put(i + 1, `the ${g(i + 1)}`);
    if (/^N\.Sg\.Loc/.ltx(t.tg || "") && /^in (shop|store|garden|yard|kitchen|forest|village|car|boat|house|barn|lake|river)$/.ltx(c)) put(i, c.lrp(/^in /, "in the "));
    if (w === "maidege" && /^at all$/.ltx(c) && toks.slice(0, i).some((x) => /^(in|it|ii|eat|eai|ehpet|ean)$/.ltx(low(x)))) put(i, "anything");
    if (/^riŋge/.ltx(w) && /riŋge/.ltx(c)) put(i, "call");
    if (/^why$/i.ltx(c) && i === 0 && /^(I|you|he|she|we|they) (didn't|don't|doesn't|can't|won't|haven't|hasn't)$/.ltx(g(i + 1))) { const [a1, b1] = g(i + 1).split(" "); put(i + 1, `${b1} ${a1}`); }
    if (w === "buohkat" && low(n) === "eai" && /^everyone$/i.ltx(c)) { put(i, up(c, "not everyone")); put(i + 1, { __proto__: null, "can't": "can", "don't": "", "doesn't": "", "won't": "will", "haven't": "has", "aren't": "is" }[g(i + 1)] ?? g(i + 1)); }
    if (/^oaččo$/.ltx(w) && /^get$/.ltx(c) && n?.tg === "V.Inf" && !toks.slice(0, i).some((x) => /Nom/.ltx(x.tg || "")) && /^(doesn't|don't)$/.ltx(g(i - 1))) { put(i - 1, "you may not"); put(i, ""); }
    if (/^(need|needs)$/.ltx(c) && n?.tg === "V.Inf" && /^(?!to )[a-z ]+$/.ltx(g(i + 1))) put(i + 1, `to ${g(i + 1)}`);
    if (w === "unnit" && /^less$/.ltx(c) && toks.slice(0, i).some((x) => /^N\.Sg\.Nom/.ltx(x.tg || ""))) put(i, "smaller");
    if (w === "jikŋii" && /^(in)?to (the )?ice$/.ltx(c)) put(i, "onto the ice");
    if (/^to (the )?(mother|father|grandmother|grandfather)$/.ltx(c) && /\bcall$|\bcalled$|\bcalls$/.ltx(g(i - 1))) put(i, c.lrp(/^to (the )?/, ""));
    if (/^(nealgi|goiku)$/.ltx(w)) { const z = toks.findIndex((x) => /^(mus|dus|sus|mis|dis|sis)$/.ltx(low(x))); if (z >= 0 && z <= 1 && z < i && i - z < 4 && !toks.slice(0, i).some(stop)) { const S = { __proto__: null, mus: "I", dus: "you", sus: "he", mis: "we", dis: "you", sis: "they" }[low(toks[z])], q1 = /go$/.ltx(low(toks[0])), ng = toks.slice(0, i).some((x) => /^(ii|iigo)$/.ltx(low(x))), past = toks.slice(0, i).some((x) => /^(lei|leigo|lean)$/.ltx(low(x))), V = S === "I" ? (past ? "was" : "am") : S === "he" ? (past ? "was" : "is") : past ? "were" : "are"; for (let k = 0; k <= i; k++) put(k, ""); const A = w === "nealgi" ? "hungry" : "thirsty", X = q1 ? `${V}${ng ? "n't" : ""} ${S} ${A}`.replace("amn't I", "aren't I") : `${S} ${V}${ng ? " not" : ""} ${A}`; put(0, X.charAt(0).toUpperCase() + X.slice(1)); } }
    { const SEA = /^(geassit|čakčat|giđđat|dálvit)$/.ltx(w) && !stop(p || {}) && toks.some((x, k) => k !== i && /^[VL]\.(Prs|Prt)/.ltx(x.tg || "")) && !/^V\.(Prs|Prt)/.ltx(t.tg || "") && !(p && /^(galgat|sáhttit|háliidit|dáhttut|ferte|fertet|máhttit|álgit|viggat|oažžut|bivdit|geahččalit)$/.ltx(p.ctx?.lemma || "")) && !/^N\.(Sg|Pl)\.(Acc|Gen)/.ltx(n?.tg || ""), S0 = { __proto__: null, geassit: "in the summer", čakčat: "in the autumn", giđđat: "in the spring", dálvit: "in the winter" }[w];
      if ((SEA || w === "dálvit") && S0 && !/ (summer|winter|spring|autumn)$/.ltx(c)) put(i, i === 0 ? up("X", S0) : S0); }
    // Mun livččen boahtán, jus mus livččii lean áigi = I would have come if I had had time
    if (/^L\.C\./.ltx(t.tg || "")) {
      const zi = toks.findIndex((x, k) => k > i && k < i + 5 && /^[VL]\.PrfPrc/.ltx(x.tg || "")), cs = (() => { let k = i; while (k > 0 && !stop(toks[k - 1]) && !/^CS/.ltx(toks[k].tg || "")) k--; return low(toks[k]); })();
      if (zi > 0) { const jus = /^(jus|jos)$/.ltx(cs), have = toks.slice(Math.max(0, i - 2), i).some((x) => /^(mus|dus|sus|mis|dis|sis)$/.ltx(low(x))); put(i, jus ? "had" : "would have");
        const zc = g(zi).lrp(/^to /, ""); if (low(toks[zi]) === "lean") put(zi, have ? "had" : "been"); else if (/^to /.ltx(g(zi)) || zc === "come") put(zi, senVerb(zc, "PrfPrc", "") || zc); }
    }
    if (/^when (have|has)$/.ltx(c) && /^(were|was)$/.ltx(g(i + 2))) { put(i, `when ${g(i + 2)}`); put(i + 2, ""); }
    if (w === "bajásšaddan" && /^grown up$/.ltx(c) && /^PP\.Nom/.ltx(toks[i - 2]?.tg || "") && !g(i - 1) && low(toks[i - 3]) === "gos") { put(i - 2, `did ${g(i - 2)}`); put(i, "grow up"); }
    if (/^(maŋŋil|maŋŋel)$/.ltx(w) && low(n) === "go" && /^(has|had)$/.ltx(g(i + 2)) && /^L\.(Prs|Prt)\.Sg3/.ltx(toks[i + 2]?.tg || "")) { const s0 = toks.slice(0, i).reverse().find((x) => /^PP\.Nom\.Sg3/.ltx(x.tg || "")); if (s0) put(i + 2, `${g(toks.indexOf(s0)).toLowerCase()} ${g(i + 2)}`); }
    if (/^stoahkan$/.ltx(w) && /noisy/.ltx(c)) put(i, "played");
    if (/^(boahtte|mannan)$/.ltx(w) && /^in (next|last)$/.ltx(c)) put(i, c.slice(3));
    if (w === "bargan" && /^done$/.ltx(c) && /^N\.Ess/.ltx(n?.tg || "")) put(i, "worked");
    if (/^as (fisherman|teacher|doctor|nurse|driver|leader|farmer|reindeer herder|carpenter|cook|student|artist|author|journalist)$/.ltx(c)) put(i, c.lrp(/^as /, /^as a/.ltx(c) ? "as an " : "as a "));
    if (/^(the )?whole$/.ltx(c) && /^life$/.ltx(g(i + 1)) && /^PP\.Gen\.?(Sg|Pl)?/.ltx(toks[0].tg || "") && /^(mu|su|min)$/.ltx(low(toks[0]))) put(i, "his whole");
    if (/^to (students|children|pupils|people)$/.ltx(c) && /^(told|tells|tell)$/.ltx(g(i - 1))) put(i, `the ${c.slice(3)}`);
    if (w === "sámiid" && /^(Sami|Sámi) person$/.ltx(c) && /^N\.Sg\.Gen/.ltx(n?.tg || "") && /^about the /.ltx(g(i + 1))) { put(i, g(i + 1).lrp(/^about the /, "about the ") + " of the Sámi"); put(i + 1, ""); }
    if (/^V\.Inf/.ltx(n?.tg || "") && /^manage$/.ltx(c) && w === "nagat" && /^(?!to )\w/.ltx(g(i + 1))) { put(i, "have the strength"); put(i + 1, `to ${g(i + 1)}`); }
    if (/^who$/.ltx(c) && /^everyone$/i.ltx(g(i - 1)) && /^(want|have|need|come|live|work|speak|know|are)$/.ltx(g(i + 1))) put(i + 1, { __proto__: null, have: "has", are: "is" }[g(i + 1)] || g(i + 1) + "s");
    if (/^leave$|^leaves$|^left$/.ltx(c) && /^to \p{Lu}/u.ltx(g(i + 1))) put(i, { __proto__: null, leave: "go", leaves: "goes", left: "went" }[c]);
    if (/^Sámi Parliament$/.ltx(c)) put(i, i === 0 ? "The Sámi Parliament" : "the Sámi Parliament");
    if (w === "gitta" && /^(solidly|firmly|fast|again|stuck)$/.ltx(c) && /^L\./.ltx(p?.tg || "") && (!n || stop(t) || /^(basiid|odne|ihttin|sotnabeaivvi|lávvordaga|juovllaid|geasi|dálvvi|dál|vuossárgga)$/.ltx(low(n)))) put(i, "closed");
    if (/^(áigge|áigái)$/.ltx(w) && /^basiid$/.ltx(low(p))) { put(i - 1, "during the holidays"); put(i, ""); }
    if (w === "oktavuođa" && /connection$|contact$/.ltx(c) && /^(take|takes|took|taken|to take|get|have taken)$/.ltx(g(i - 1)) && /^(muinna|duinna|suinna|minguin|dinguin|singuin)$/.ltx(low(n))) { put(i - 1, g(i - 1).lrp(/taken/, "contacted").lrp(/takes/, "contacts").lrp(/took/, "contacted").lrp(/take|get/, "contact")); put(i, { __proto__: null, muinna: "me", duinna: "you", suinna: "him", minguin: "us", dinguin: "you", singuin: "them" }[low(n)]); put(i + 1, ""); }
    if (/^(šattai|šadden|šaddet|šadde|šaddá|šaddat)$/.ltx(w)) { const z = toks.slice(i + 1, i + 4).findIndex((x) => x.tg === "V.Inf"); if (z >= 0 && !toks.slice(i, i + 1 + z).some(stop) && g(i + 1 + z)) { put(i, `${/Prs/.ltx(t.tg || "") ? (/Sg3/.ltx(t.tg || "") ? "has to" : "have to") : "had to"} ${g(i + 1 + z).lrp(/^to /, "")}`); put(i + 1 + z, ""); } }
    if (w === "guhkás" && low(n) === "eret" && low(toks[i + 2]) === "ruovttus") { put(i, "far away from home"); put(i + 1, ""); put(i + 2, ""); }
    if (/^N\.Pl\.Ill/.ltx(t.tg || "") && i === 0 && /^to /i.ltx(c) && n && /^is /.ltx(g(i + 1))) { put(i, `The ${c.slice(3)}`); put(i + 1, g(i + 1).lrp(/^is /, "are ")); }
    if (/^gáhk(ku|u)$/.ltx(w) && /^(the )?Sámi cake$/.ltx(c)) put(i, "cake");
    if (/^álggahuvvui$/.ltx(w) && /^(begin|start|begins)$/.ltx(c)) put(i, "was started");
    if (w === "dárbu" && low(n) === "eanet" && /^to /.ltx(g(i + 2))) { put(i, "a need for"); put(i + 2, g(i + 2).slice(3)); }
    if (w === "eanet" && low(p) === "dárbu" && /^to /.ltx(c)) put(i, c.lrp(/^to /, "for "));
    if (/^oažžu$/.ltx(w) && /^gets?$|^you gets?$/.ltx(c) && /^V\.Inf/.ltx(n?.tg || "") && !toks.slice(0, i).some((x) => /Nom/.ltx(x.tg || ""))) put(i, "you can");
    if (w === "duoji" && /duodji$/.ltx(c)) put(i, "handicraft");
    if (/^mearkkaša$/.ltx(w) && /note/.ltx(c)) put(i, "means");
    if (/^means$/.ltx(g(i)) && /^A\.Attr/.ltx(n?.tg || "") && /^N\.Sg\.Nom/.ltx(toks[i + 2]?.tg || "") && /^[a-z]+$/.ltx(g(i + 1))) put(i + 1, `${/^[aeiou]/.ltx(g(i + 1)) ? "an" : "a"} ${g(i + 1)}`);
    if (w === "buorrin" && /good$/.ltx(c) && /^(mánáid|olbmuid|álbmoga|servodaga|sámiid)$/.ltx(low(p))) { put(i - 1, `for the good of the ${{ __proto__: null, mánáid: "children", olbmuid: "people", álbmoga: "people", servodaga: "society", sámiid: "Sámi" }[low(p)]}`); put(i, ""); }
    if (/^(riekti|vuoigatvuohta|lohpi)$/.ltx(w) && /^V\.Inf/.ltx(n?.tg || "") && /^(?!to )[a-z]/.ltx(g(i + 1))) put(i + 1, `to ${g(i + 1)}`);
    if (/^guđat$|^guđát$|^(vuosttaš|nubbi|goalmmát|njealját|viđát|čihččet|gávccát|ovccát|logát)$/.ltx(w) && /^(beaivi|beaivvi)$/.ltx(low(n)) && /^(ođđajagimánu|guovvamánu|njukčamánu|cuoŋománu|miessemánu|geassemánu|suoidnemánu|borgemánu|čakčamánu|golggotmánu|skábmamánu|juovlamánu)$/.ltx(low(p))) { put(i - 1, `the ${c} of ${g(i - 1).lrp(/^(a|an|the) /, "").lrp(/^./, (x) => x.toUpperCase())}`); put(i, ""); put(i + 1, ""); }
    { const K = { __proto__: null, vielljan: ["veljeni", "broren min", "my brother"], oabbán: ["siskoni", "søsteren min", "my sister"], eadnán: ["äitini", "moren min", "my mother"], "áhččán": ["isäni", "faren min", "my father"], nieidan: ["tyttäreni", "datteren min", "my daughter"], bártnán: ["poikani", "sønnen min", "my son"], "áhkkun": ["isoäitini", "bestemoren min", "my grandmother"], "áddján": ["isoisäni", "bestefaren min", "my grandfather"] }[w]; if (K && !toks.slice(0, i).some((x) => /^(N|PP)\..*Nom/.ltx(x.tg || "")) && /^(N\.Ess|N\.Sg\.(Gen|Acc)|)$/.ltx(t.tg || "") && /^[VL]\.(Prs|Prt)\.Sg3/.ltx(n?.tg || "")) { t.tg = "N.Sg.Nom"; put(i, i === 0 ? up("X", K[2]) : K[2]); put(i + 1, g(i + 1).lrp(/^(he|she|it) /, "")); } }
    // Dál galgat mii vázzit = now we have to walk
    if (/^(we|I|you|they) (have to|must|can|want to|should|shall|will)$/.ltx(c) && /^PP\.Nom/.ltx(n?.tg || "") && g(i + 1).toLowerCase() === c.split(" ")[0].toLowerCase()) put(i + 1, "");
    if (/^have to$|^must$/.ltx(c.lrp(/^\S+ /, "")) && toks[i + 2]?.ctx?.pos !== "X" && /^(we|I) /.ltx(g(i + 2))) put(i + 2, g(i + 2).lrp(/^(we|I) /, ""));
    if (w === "ala" && /^(šillju|šilju)$/.ltx(low(p))) { put(i - 1, "into the yard"); put(i, ""); }
    if (w === "luoitádii" && toks.slice(0, i).some((x) => low(x) === "beaivváš")) put(i, "set");
    if (/^(beaivváš|beaivi)$/.ltx(w) && /^sun$/.ltx(c)) put(i, "the sun");
    if (w === "siidii" && /village|siida/i.ltx(c)) put(i, "home");
    if (/^(máidnasiid|muitalusaid)$/.ltx(w) && /adventure|tale|story|stories/.ltx(c)) { put(i, "stories"); if (/^a lot of$/.ltx(g(i - 1))) put(i - 1, "many"); }
    if (w === "dilli" && (stop(t) || !n || /^(ja|muhto)$/.ltx(low(n)) || n.tg === "V.Inf") && /situation$/.ltx(c) && /^(buorre|ollu|unnán|lea|leat|lei|lean|leamaš)$/.ltx(low(p)) && toks.slice(0, i).some((x) => /^(mus|dus|sus|mis|dis|sis)$/.ltx(low(x)))) { put(i, "time"); const q = { __proto__: null, buorre: "plenty of", ollu: "a lot of", "unnán": "little" }[low(p)]; if (q) put(i - 1, q); }
    if (w === "nieidasis") put(i, /goarru|goarui|gođđá|ráhkad|oast/.ltx(toks.slice(0, i).map(low).join(" ")) ? "for her daughter" : "to her daughter");
    if (/^(gávtti)$/.ltx(w) && /coat$/.ltx(c)) put(i, c.lrp(/(?:(?:the|a|an) )?(?:(?:traditional|s[aá]mi) )*coat$/iu, "a gákti"));
    if (/^sevnnjodeamen$/.ltx(w)) { put(i, "getting dark"); if (/^(there is|is|it is)$/.ltx(g(i - 1))) { put(i - 1, "it is"); if (low(toks[i - 2]) === "dasgo") put(i - 2, "because"); } }
    if (w === "buolaš" && /^(frost|cold)$/.ltx(c) && low(n) === "dálvi") { put(i, "cold"); if (/^very$/.ltx(g(i - 1))) put(i - 1, "a very"); if (/^was$|^is$/.ltx(g(i - 2))) put(i - 2, `it ${g(i - 2)}`); }
    if (w === "das" && low(n) === "maid" && /^there$/.ltx(c)) { put(i, "what"); put(i + 1, ""); if (/^care about$/.ltx(g(i - 1)) === false && /^(don't|doesn't)$/.ltx(g(i - 1))) put(i, "about what"); if (/^earát$/.ltx(low(toks[i + 2])) && /^other$/.ltx(g(i + 2))) put(i + 2, "others"); }
    if (w === "juoidá" && /^V\.Inf/.ltx(n?.tg || "") && /^(?!to )[a-z]/.ltx(g(i + 1))) put(i + 1, `to ${g(i + 1)}`);
    if (w === "vuolgit" && /^leave$/.ltx(c) && low(p) === "go") { const P = /tgo$/.ltx(low(toks[0])) ? "you" : { __proto__: null, Sg1: "I", Sg2: "you", Pl1: "we", Pl2: "you" }[(toks.slice(0, i).find((x) => /^[VL]\.(Prs|Prt)\.(Sg|Pl)[12]/.ltx(x.tg || ""))?.tg || "").slice(-3)]; if (P) put(i, `${P} leave`); }
    if (/^V\.PrfPrc/.ltx(t.tg || "") && / yet$/.ltx(c) && /^(it|him|her|them|us|me|you)$/.ltx(g(i + 1))) { put(i, c.lrp(/ yet$/, "")); put(i + 1, `${g(i + 1)} yet`); }
    if (/^V\.(Prt)\.Pl3/.ltx(t.tg || "") && /^run$/.ltx(c)) put(i, "ran");
    if (/^over the (way|road)$/.ltx(c)) put(i, "across the road");
    // Kyltit
    if (w === "rájes" && /right from/.ltx(c)) { const M = /mánu$/.ltx(low(p || {})); if (M) { put(i - 1, `${toks.slice(0, i).some((x, k) => /PrfPrc/.ltx(x.tg || "") || k > 0 && /^(lea|leat|lean|leat|lei)$/.ltx(low(toks[k - 1])) && ((x.ctx?.tags || []).includes("PrfPrc") || /^V\.Act(Ess|Nom)/.ltx(x.tg || ""))) ? "since" : "from"} ${g(i - 1)}`); put(i, ""); } else if (/^at (.+ o'clock|\d.*)$/.ltx(g(i - 1)) || g(i - 2) === "at") { if (g(i - 2) === "at") put(i - 2, "from"); else put(i - 1, g(i - 1).lrp(/^at /, "from ")); put(i, ""); } else { put(i - 1, `from ${g(i - 1)}`); put(i, ""); } }
    if (w === "árgabeivviid" && /shy day/.ltx(c)) put(i, "on weekdays");
    if (/^(sámegillii|dárogillii|suomagillii|eaŋgalasgillii|davvisámegillii)$/.ltx(w) && toks.slice(0, i).some((x) => /^(bálvalit|hállat|hupmat|čállit|vástidit|lohkat|dadjat|oažžut|gávdnot|almmuhit)$/.ltx(lm(x)))) { const G = { __proto__: null, "sámegillii": "Sámi", "davvisámegillii": "North Sámi", "dárogillii": "Norwegian", suomagillii: "Finnish", "eaŋgalasgillii": "English" }[w], co = /^(ja|dahje)$/.ltx(low(p)) && /gillii$/.ltx(low(toks[i - 2])); put(i, co ? G : `in ${G}`); if (low(p) === "du" && /your$/.ltx(g(i - 1))) put(i - 1, "you"); }
    if (w === "vuollel" && /miracle/.ltx(c)) { put(i, "under"); if (i === 1) put(0, up(g(0), g(0).lrp(/^the /i, "").lrp(/^./, (x) => (i === 1 ? x.toUpperCase() : x)))); }
    if (w === "besset" && /released/.ltx(c) && toks.slice(i + 1, i + 3).some((x) => low(x) === "sisa")) { put(i, "get"); const k = toks.findIndex((x, q) => q > i && low(x) === "sisa"); put(k, k === i + 2 ? "" : "in"); if (k === i + 2) put(i + 1, `in ${g(i + 1)}`); }
    if (/^báttis$/.ltx(w) && /in the tape/.ltx(c)) put(i, "on a leash");
    if (w === "ruskkaid" && /rubbishes/.ltx(c)) { put(i, "rubbish"); if (low(n || {}) === "lundui") put(i + 1, "in nature"); }
    if (w === "neahtas" && /network/.ltx(c)) put(i, "online");
    if (w === "uvssas" && /^in the door$/.ltx(c)) put(i, "at the door");
    if (/^niestt[ii]$/.ltx(w) && /bait/.ltx(c)) put(i, "a packed lunch");
    if (/^(ođđajage|guovva|njukča|cuoŋo|miesse|geasse|suoidne|borge|čakča|golggot|skábma|juovla)mánus$/.ltx(w) && /^in the /.ltx(c)) put(i, c.lrp(/^in the ([a-z])/, (m, x) => `in ${x.toUpperCase()}`));
    if (/mánus$/.ltx(w) && low(p) === "beaivi" && low(toks[i - 2]) === "vuosttaš") { put(i - 2, "the first"); put(i, c.lrp(/^in (the )?([a-z])/i, (m, a, x) => `of ${x.toUpperCase()}`)); }
    if (w === "lohpi" && /permission$|allowed$/.ltx(c) && low(toks[i - 2]) === "ii" && low(p) === "leat" && /[aiu]t$/.ltx(low(n || {}))) { const d = /^(dás|dáppe|doppe)$/.ltx(low(toks[0])) && i === 3; if (d) { put(0, "It is"); put(1, "not allowed"); put(2, ""); put(3, /^to /.ltx(g(4)) ? "" : "to"); const e = toks.findIndex((x, q) => q >= 4 && (stop(x) || q === toks.length - 1)); if (e >= 4) put(e, `${g(e)} ${low(toks[0]) === "doppe" ? "there" : "here"}`); } }
    if (/mohtorgielkkáin$/.ltx(w)) put(i, / (here|there)$/.ltx(c) ? `a snowmobile ${c.split(" ").pop()}` : "a snowmobile");
    // dán mánus = this month, mannan mánus = last month (ei moon)
    if (/^mánus$/.ltx(w) && /moon/.ltx(c)) { const M = { __proto__: null, "dán": "this month", mannan: "last month", boahtte: "next month", "maŋimus": "last month" }[low(p)]; if (M) { put(i, i === 1 ? up("X", M) : M); put(i - 1, ""); if (n && /^L\.(Prs|Prt)\.Sg3/.ltx(n.tg || "") && !/^it /.ltx(g(i + 1)) && /^(buolaš|galmmas|báhkka|čoaskkis|seavdnjat)$/.ltx(low(toks[i + 2]))) put(i + 1, `it ${g(i + 1).lrp(/^it /, "")}`); } else put(i, c.lrp(/moon/, "month")); }
    if (w === "diimmu" && /^the hour$/.ltx(c) && toks.slice(0, i).some((x) => x.ctx?.lemma === "vuordit")) { if (/^already$/.ltx(g(i - 1))) { put(i - 1, "for an hour"); put(i, "already"); } else put(i, "for an hour"); }
    if (/^(busse|toga|girdi)$/.ltx(w) && /^(for )?(bus|train|plane|airplane)$/.ltx(c) && toks.slice(0, i).some((x) => x.ctx?.lemma === "vuordit")) put(i, c.lrp(/(bus|train|plane|airplane)$/, "the $1"));
    if (/^(nuorra|boaris)$/.ltx(w) && /^a (young|old)$/.ltx(c) && (!n || t.tg === "A.Sg.Nom")) put(i, c.slice(2));
    if (/fabrihkas$/.ltx(w) && /^(\S+ )?factory$/.ltx(c)) put(i, `in a ${c}`);
    if (w === "háliidango" && /^do I want$/i.ltx(c) && toks.slice(0, i).some((x) => x.ctx?.lemma === "jearrat")) put(i, "if I want");
    if (/^vuolgit$/.ltx(w) && low(n) === "fárrui") { put(i, /\bto /.ltx(c) ? "to come" : "come"); put(i + 1, "along"); }
    if (w === "geasset" && /^summer$/.ltx(c)) put(i, "in summer");
    if (/^guhtot$/.ltx(w) && /browse/.ltx(c)) put(i, c.replace("browse", "graze"));
    if (/^(joga|jávrri|mearra)$/.ltx(w) && low(n) === "gáddái") { put(i, { __proto__: null, joga: "by the river", "jávrri": "by the lake", mearra: "by the sea" }[w]); put(i + 1, ""); }
    if (/^(náitalii|náitalin)$/.ltx(w) && /^married$/.ltx(c) && !/Acc|Com/.ltx(n?.tg || "")) put(i, "got married");
    if (w === "idjadit" && /stayed the night/.ltx(c)) put(i, /^to /.ltx(c) ? "to stay the night" : "to stay the night");
    if (w === "nu" && /^so$/.ltx(c) && /^(lei|lea|ledjen|lean)$/.ltx(low(p)) && /^got (angry|mad)$/.ltx(g(i + 1))) { put(i - 1, { __proto__: null, lei: "was", lea: "is", ledjen: "was", lean: "am" }[low(p)]); put(i + 1, g(i + 1).slice(4)); }
    if (/^(lei|lea)$/.ltx(w) && low(p) === "go" && low(toks[i - 2]) === "danin" && /^(had|has|was|is)$/.ltx(c) && /PrfPrc/.ltx(n?.tg || "") && !/^(N|PP)\..*Nom/.ltx(toks[i + 2]?.tg || "")) { const s = toks.slice(0, i).findIndex((x) => /^(N\.Sg\.Nom|PP\.Nom\.Sg3)/.ltx(x.tg || "")); if (s >= 0) { const q = low(toks[s]); put(i, `${q === "son" ? g(s).toLowerCase() : /^(eadni|nieida|áhkku|oabbá)$/.ltx(q) ? "she" : /^(áhčči|gánda|bárdni|áddjá|viellja|mánná|olmmái)$/.ltx(q) ? "he" : "it"} ${c}`); } }
    if (w === "juolggis" && low(p) === "bávččagahttán") put(i, "his foot");
    if (w === "olggos" && /^(to )?out$/.ltx(c) && /\b(get to|gets to|got to)$/.ltx(g(i - 1))) put(i, "go out");
    if (/^(vuoiŋŋastit|oađđit|borrat|juhkat)$/.ltx(w) && t.tg === "V.Inf" && /sit down$|lie down$|stop$/.ltx(g(i - 1)) && !/^to /.ltx(c)) put(i, `to ${c}`);
    if (/^vuoššan|^vuoššá|^vuoššat|^vuoššai|^vuššen/.ltx(w) && low(n) === "gáfe") put(i, c.lrp(/boils/, "makes").lrp(/boiled/, "made").lrp(/boil/, "make"));
    if (/^oaggu/.ltx(w) && /angle/.ltx(c)) put(i, /\bgo$/.ltx(g(i - 1)) ? "fishing" : c.lrp(/angled/, "fished").lrp(/angles/, "fishes").lrp(/angle/, "fish"));
    if (w === "garra" && low(n) === "dálki" && /^(a )?hard$/.ltx(c)) { put(i, "bad"); if (/^so$/.ltx(g(i - 1))) put(i - 1, "such"); }
    if (/^(ii|eai)$/.ltx(low(toks[1])) && i === 2 && /^N\.Sg\.Loc/.ltx(toks[0].tg || "") && /^have$/.ltx(c) && /^šat$/.ltx(low(n)) && /^N\.(Sg|Pl)\.Nom/.ltx(toks[3 + 1]?.tg || "")) { const pl = /Pl/.ltx(toks[4].tg); put(0, /^in the /i.ltx(g(0)) ? g(0) : g(0).lrp(/^(the )?/i, "In the ")); put(1, w === "lean" ? (pl ? "there were" : "there was") : (pl ? "there are" : "there is")); put(2, "no more"); put(3, ""); }
    // Dáppe eai leat bohccot = There are no reindeer here; Ii leat gávpi gilis = There is no shop in the village
    if (i === 0 && toks.length === 4 && toks.some((x) => /^(ii|eai)$/.ltx(low(x)))) {
      const pl = (x) => /^(dáppe|doppe|dieppe|olgun)$/.ltx(low(x)) || /^N\.(Sg|Pl)\.Loc/.ltx(x.tg || "") && /^(in|at|on) /i.ltx(g(toks.indexOf(x))), nom = (x) => /^N\.(Sg|Pl)\.Nom/.ltx(x.tg || "");
      const a = /^(ii|eai)$/.ltx(low(toks[0])) && nom(toks[2]) && pl(toks[3]) ? [0, 1, 2, 3] : /^(ii|eai)$/.ltx(low(toks[1])) && pl(toks[0]) && nom(toks[3]) ? [1, 2, 3, 0] : null;
      if (a && /^(leat|lean)$/.ltx(low(toks[a[1]])) && !toks.slice(0, 3).some((x) => stop(x))) {
        const many = low(toks[a[0]]) === "eai", past = low(toks[a[1]]) === "lean", noun = g(a[2]).lrp(/^(a|an|the) /i, ""), at = g(a[3]).charAt(0).toLowerCase() + g(a[3]).slice(1);
        [`There ${past ? (many ? "were" : "was") : many ? "are" : "is"} no`, noun, "", at].forEach((x, k) => put(k, x)); return; } }
    if (w === "dihtii" && /because of/.ltx(c) && /^N\./.ltx(p?.tg || "") && g(i - 1)) { put(i - 1, `because of ${g(i - 1).lrp(/^(a|an) /, "")}`); put(i, ""); }
    if (w === "orru" && /^seems?$/.ltx(c) && /^(olgun|dáppe|doppe|ruovttus|siste)$/.ltx(low(n)) || /^orru$/.ltx(w) && /^seems$/.ltx(c) && /^N\.Sg\.Loc/.ltx(n?.tg || "")) put(i, "lives");
    if (/^(mo|goas|gosa|manne|movt|ja)$/.ltx(low(p)) && i > 1 && /^(N\.Sg\.Nom)?$/.ltx(t.tg || "") && t.ctx?.pos !== "V" && /^[VL]\.(Prs|Prt)\.Sg3/.ltx(n?.tg || "") && /^(dog|cat|airplane|plane|bus|train|boat|car|teacher|doctor|sun|child|boy|girl|man|woman|reindeer|road|school|meeting)$/.ltx(c)) put(i, `the ${c.replace("airplane", "plane")}`);
    if (w === "geidnui" && /^to the (way|road)$/.ltx(c)) put(i, toks.slice(0, i).some((x) => /^gahč/.ltx(low(x))) ? "onto the road" : "to the road");
    if (w === "šaddá" && /^grows$/.ltx(c) && low(p) === "dálki" && low(toks[i - 2]) === "makkár") put(i, "there will be");
    if (w === "go" && /^(ovdal|maŋŋel|maŋŋil)$/.ltx(low(p)) && /^V\.(Prs|Prt)\.Sg3/.ltx(n?.tg || "") && !/^(N|P[PDI])\..*Nom/.ltx(toks[i + 2]?.tg || "") && !/^(arvá|arvvii|muohttá|muohtii|šaddá|šattai|álgá|álggii)$/.ltx(low(n))) { const SB = (() => { const s = toks.slice(0, i).reverse().find((x) => /^(N\.Sg\.Nom|PP\.Nom\.Sg3)/.ltx(x.tg || "")); const l = low(s); return !s ? null : /^(áhčči|gánda|bárdni|áddjá|olmmái|viellja|eahki|Ánte)$/.ltx(l) ? "m" : /^(eadni|nieida|áhkku|oabbá|nisu|nisson|siessá|muoŧŧá)$/.ltx(l) ? "f" : l === "son" ? "s" : null; })(); if (SB && !/^(he|she|it) /.ltx(g(i + 1)) && g(i + 1)) { const sp = toks.findIndex((x) => low(x) === "son"); put(i + 1, `${SB === "f" || SB === "s" && sp >= 0 && /^she$/i.ltx(g(sp)) ? "she" : "he"} ${g(i + 1)}`); } }
    if (/^mannan$/.ltx(w) && /^to go$/.ltx(c) && /^(čoahkkimis|čoahkkima|čoahkkimii|válggain|dilálašvuođas)$/.ltx(low(n))) { put(i, "in the last"); put(i + 1, "meeting"); }
    if (/^oassálast/.ltx(w) && /participants?$/.ltx(c)) put(i, /^V\.Inf/.ltx(t.tg || "") ? "to participate" : "participate");
    if (/^(decided|decide|promised|agreed|planned|wants|hopes|hoped)$/.ltx(c) && /^V\.Inf/.ltx(n?.tg || "") && /^(?!to )[a-z]/.ltx(g(i + 1))) put(i + 1, `to ${g(i + 1)}`);
    if (/^to \p{Lu}/u.ltx(c) && toks.slice(0, i).some((x) => /^(hukse|hukset|huksejuvvo|huksejuvvui|huksejuvvon|huksejit|huksii)$/.ltx(low(x)))) put(i, c.lrp(/^to /, "in "));
    if (/^vuosttaš$/.ltx(w) && low(n) === "beaivvi" && /^(ođđajagimánu|guovvamánu|njukčamánu|cuoŋománu|miessemánu|geassemánu|suoidnemánu|borgemánu|čakčamánu|golggotmánu|skábmamánu|juovlamánu)$/.ltx(low(p))) { const m = g(i - 1), pre = low(toks[i - 2]) === "ovdal" ? "" : "on "; put(i - 1, `${pre}the first of ${m}`); put(i, ""); put(i + 1, ""); }
    if (/^vuorjašuvvan$/.ltx(w) && /^\[|worr/.ltx(c)) { put(i, "worried"); if (/\bhave$/.ltx(g(i - 1))) put(i - 1, g(i - 1).lrp(/have$/, /Sg1/.ltx(p?.tg || "") ? "am" : "are")); else if (/\bhas$/.ltx(g(i - 1))) put(i - 1, g(i - 1).lrp(/has$/, "is")); if (/^when$/.ltx(g(i + 1))) put(i + 1, "because"); }
    if (/^M\.Sg\.Loc/.ltx(t.tg || "") && low(p) === "diibmu" && /^M\.Sg\.Ill/.ltx(n?.tg || "")) { put(i - 1, "from"); put(i, c.lrp(/ o'clock$/, "").lrp(/^(at|from) /, "")); if (!/^to /.ltx(g(i + 1))) put(i + 1, `to ${g(i + 1)}`); }
    if (/^doarjaga$/.ltx(w) && /support$/.ltx(c) && toks.slice(i + 1, i + 5).some((x) => /^N\.Sg\.Ill/.ltx(x.tg || ""))) put(i, "support");
    if (w === "sámi" && low(n) === "giela" && /^to /.ltx(g(i + 2)) && /^N\.Sg\.Ill/.ltx(toks[i + 2]?.tg || "")) { const h0 = g(i + 2).lrp(/^to (the )?/, ""); put(i, `${/^doarjag/.ltx(low(p)) ? "for" : "to"} the ${h0} of the Sámi language`); put(i + 1, ""); put(i + 2, ""); }
    if (w === "sápmái" && /sami/i.ltx(c)) put(i, "to Sápmi");
    if (/^V\.(Prs|Prt)\.Pl3/.ltx(t.tg || "") && /^they (do|work|did|worked|begin|began|live|lived|come|came)$/.ltx(c) && i > 0) {
      if (/^M\./.ltx(n?.tg || "")) put(i, { __proto__: null, "they do": "there work", "they work": "there work", "they did": "there worked", "they worked": "there worked", "they live": "there live", "they lived": "there lived", "they come": "there come", "they came": "there came" }[c] || c);
      else if (/^N\.Pl\.Nom/.ltx(n?.tg || "") && g(i + 1) && (!toks[i + 2] || stop(n))) { const v = c.slice(5); let q = g(i + 1); if (/holiday$/.ltx(q)) q += "s"; put(i, /^the /.ltx(q) ? q : `the ${q}`); put(i + 1, v); } }
    if (/^váikkuh/.ltx(w) && /^influence/.ltx(c) && /^(garrasit|sakka|ollu)$/.ltx(low(n)) && toks[i + 2] && /^N\./.ltx(toks[i + 2].tg || "")) { put(i, c.replace("influence", "affect")); let q = g(i + 2).lrp(/^(to )?(the )?/, ""); if (/Pl/.ltx(toks[i + 2].tg) && /region$|area$/.ltx(q)) q += "s"; put(i + 1, `the ${q}`); put(i + 2, "strongly"); }
    if (w === "festivála" && i === 0 && /^festival$/i.ltx(c)) put(i, "The festival");
    if (/^(fertejit|galget|sáhttet)$/.ltx(w) && /^they /.ltx(c) && /,/.ltx(p?.punct || "") && /^(buohkat|sii)$/.ltx(low(toks[0])) && /^(geat)$/.ltx(low(toks[1]))) put(i, c.slice(5));
    if (/^gielda$/.ltx(w) && /community$/.ltx(c)) put(i, c.replace("community", "municipality"));
    { const h = /^how (have|has|had|do|does|did|are|is|were|was)$/i.lex(c); if (h && /^(long|often|far|old|much|many)$/.ltx(g(i + 1))) { put(i, up(c, `how ${g(i + 1)}`)); put(i + 1, h[1]); } }
    if (/^garments?$/.ltx(c)) put(i, "clothes");
    if (w === "garrasit" && /^hardly$/.ltx(c)) put(i, "hard");
    if (w === "sámegillii" && /^to S[áa]mi$/.ltx(c)) put(i, "in Sámi");
    if (/^learns?$|^learned$/.ltx(c) && /^[a-z]+$/.ltx(g(i + 1)) && n?.tg === "V.Inf") put(i + 1, `to ${g(i + 1)}`);
    if (/\bforget$/.ltx(c) && /^[a-z]+( [a-z]+)*$/.ltx(g(i + 1)) && !/^to /.ltx(g(i + 1)) && n?.tg === "V.Inf") put(i + 1, `to ${g(i + 1)}`);
    if (w === "odne" && /^today$/.ltx(c) && /^(eahkes|eahkedis)$/.ltx(low(n)) && !stop(t)) { put(i, "this evening"); put(i + 1, ""); }
    if (/^(vulos|bajás)$/.ltx(w) && /^(vári|duoddara|gáissá|luohká)$/.ltx(low(p)) && !stop(p)) { put(i - 1, `${w === "vulos" ? "down" : "up"} the ${g(i - 1).lrp(/^(the|a|an) /, "")}`); put(i, ""); }
    if (w === "man" && /^how$/.ltx(c) && /^N\./.ltx(p?.tg || "") && !stop(p) && /^L\./.ltx(n?.tg || "") && !/^(I|you|he|she|we|they) /.ltx(g(i + 1))) { const P = { __proto__: null, Sg1: "I", Sg2: "you", Pl1: "we", Pl2: "you", Pl3: "they" }[/(Sg|Pl)[123]$/.lex(n.tg)?.[0]]; if (P) { put(i, `that ${P}`); if (/^(goassege|goasige)$/.ltx(low(toks[i + 2]))) put(i + 2, "ever"); } }
    if (/a (wo)?man's grandchild/.ltx(c)) put(i, c.lrp(/a (wo)?man's grandchilds?/, /^N\.Pl|^$/.ltx(t.tg || "") || /s$/.ltx(c) || /^many/.ltx(g(i - 1)) ? "grandchildren" : "grandchild"));
    if (/^(áigge|áigái)$/.ltx(w) && /time of|time$/.ltx(c) && /^(soađi|málmmisoađi|juovllaid|beassážiid|geasi|dálvvi)$/.ltx(low(p))) { put(i - 1, `during ${/^the /.ltx(g(i - 1)) || /^(juovllaid|beassážiid)$/.ltx(low(p)) ? "" : "the "}${g(i - 1)}`); put(i, ""); }
    if (/^N\.Sg\.Nom/.ltx(t.tg || "") && /^ahte$/.ltx(low(p)) && /^(door|window|house|car|boat|weather|road|shop|store|school|church|food|dog|snow|ice|sun|boy|girl|teacher|meeting|train|bus|bridge|river|water|coffee)$/.ltx(c)) put(i, `the ${c}`);
    if (lm(t) === "bossut" && /^in the (sea|north|east|west|south|mountains?)$/.ltx(g(i + 1))) put(i + 1, g(i + 1).lrp(/^in/, "from"));
    if (/^to (can|must|should|will|may)$/.ltx(c)) put(i, c.slice(3));
    if (/^(he|she|we|they|you|I|it) /.ltx(c) && g(i - 1).split(" ").pop() === c.split(" ")[0]) put(i, c.lrp(/^\S+ /, ""));
    if (/^(ollu|olu)$/.ltx(w) && /^(a )?much$/.ltx(c) && !toks.some((x) => /^(in|it|ii|eat|ean|eai|eahpet)$/.ltx(low(x)))) put(i, "a lot of");
    if (w === "áigi" && /time$/.ltx(c) && n?.tg === "V.Inf" && /^(?!to )[a-z ]+$/.ltx(g(i + 1))) put(i + 1, `to ${g(i + 1)}`);
    if (/^(are|were)$/.ltx(c) && i > 1 && /^(jagi|beaivvi|vahku|mánu)$/.ltx(low(p)) && /^more$/.ltx(g(i + 1)) && /^N\.Pl/.ltx(toks[i + 2]?.tg || "")) put(i, `there ${c}`);
    if (w === "vai" && /^or$/.ltx(c) && i > 1 && !toks.some((x) => /\?/.ltx(x.punct || "")) && tags(n).some((x) => x === "Inf") && /^[a-z]+$/.ltx(g(i + 1))) { put(i, "to"); }
    if (w === "dassái" && /^(jagi|vahku|mánu|diimmu|beaivvi)$/.ltx(low(p))) put(i, "ago");
    if (w === "jietna" && /sound/.ltx(c) && /^(mus|dus|sus|mis|dis|sis)$/.ltx(low(toks[0]))) put(i, "voice");
    if (/^good$/.ltx(c) && /^A/.ltx(t.tg || "") && /^voice$|^sound$/.ltx(g(i + 1)) && /^(has|have|had)$/.ltx(g(i - 1))) put(i, "a good");
    if (/^amas$/.ltx(w) && /supine|verb/.ltx(c)) put(i, "strange");
    if (/^N\.(Sg|Pl)\.(Acc|Gen)/.ltx(t.tg || "") && /'s$/.ltx(c) && !(n && !stop(t) && /^(N|A)\./.ltx(n.tg || "N."))) put(i, c.slice(0, -2));
    if (/^letter's$/.ltx(c) && /^(máŋga|guokte|\d+)$/.ltx(low(n))) put(i, "letter");
    if (/^dat$/i.ltx(w) && low(n) === "mii" && /^(that|it)$/i.ltx(c) && /^V\..*Sg3/.ltx(toks[i + 2]?.tg || "")) { put(i, up(c, "what")); put(i + 1, ""); }
    if (w === "mielas" && /opinion/.ltx(c) && /^PP\.Gen/.ltx(p?.tg || "")) { const O = { __proto__: null, mu: "my", du: "your", su: "his", min: "our", din: "your", sin: "their" }[low(p)]; if (O) { put(i - 1, i > 1 ? `in ${O}` : `In ${O}`); put(i, "opinion"); if (/^of /.ltx(g(i + 1))) put(i + 1, g(i + 1).slice(3)); } }
    if (w === "leamaš" && /^be(en)?$/.ltx(c) && /^(mus|dus|sus|mis|dis|sis)$/.ltx(low(toks[0]))) put(i, "had");
    if (w === "somá" && /^fun$/.ltx(c) && /^very$/.ltx(g(i - 1)) && toks.slice(0, i).some((x) => low(x) === "leamaš")) { put(i - 1, "a lot of"); }
    if (w === "gáttis" && p && !stop(p) && /^N\.Sg\.(Gen|Acc)/.ltx(p.tg || "")) { put(i - 1, `by the ${g(i - 1).lrp(/^(the|a|an|large|big) /, "").lrp(/^large /, "")}`); put(i, ""); }
    if (w === "vuosttaš" && i === 0 && /^First$/.ltx(c) && /^N\..*Nom/.ltx(n?.tg || "")) put(i, "The first");
    if (w === "stoahkat" || lm(t) === "stoahkat") put(i, c.lrp(/(are|is|be) noisy/, "play"));
    if (t.tg === "V.Inf" && /^[a-z]+$/.ltx(c)) {
      const ing = /[^aeiou][aeiou][bdgmnpt]$/.ltx(c) && c.length < 5 ? `${c}${c.slice(-1)}ing` : `${c.lrp(/([^e])e$/, "$1")}ing`;
      if (/^čeah?p(pi|es|pit)$/.ltx(low(toks[i - 1]))) { put(i - 1, g(i - 1).lrp(/skill?ful|clever|skilled|good/, "good at")); put(i, ing); if (low(toks[i + 2]) === "ja" && toks[i + 3]?.tg === "V.Inf" && /^[a-z]+$/.ltx(g(i + 3))) put(i + 3, `${g(i + 3).lrp(/([^e])e$/, "$1")}ing`); }
      else if (!/\bto$/.ltx(g(i - 1)) && !/^(ja|dahje)$/.ltx(low(toks[i - 1])) && toks.slice(Math.max(0, i - 4), i).some((x, q, a) => /^(boahtit|mannat|vuolgit|vuodjit)$/.ltx(lm(x)) && FINV.test(x.tg || "") && !a.slice(q).some(stop))) put(i, `to ${c}`); }
    if (/^doal(ut|uid)$/.ltx(w) && /keeps$/.ltx(c)) put(i, c.lrp(/keeps$/, "events"));
    if (/^in (my|your|his|her|our|their)$/.ltx(c) && /^part$/.ltx(g(i - 1)) && low(toks[i - 1]) === "oassi") put(i, c.replace("in", "of"));
    if (/^married$/.ltx(c) && lm(t) === "náitalit" && /^PP\.Nom/.ltx(toks[i - 2]?.tg || "") && !g(i - 1)) put(i - 1, /^I$/.ltx(g(i - 2)) ? "am" : /^(he|she)$/.ltx(g(i - 2)) ? "is" : "are");
    // This week there are a lot of events: paikka tai aika ensin, sitten leat + epämääräinen tekijä
    if (/^(is|are|was|were)$/.ltx(c) && /^L\./.ltx(t.tg || "") && i > 0 && !q && !toks.slice(0, i).some((x) => /Nom/.ltx(x.tg || "") || stop(x) || isS(x)) && /^(a|an|a lot of|many|some|two|three|four|five|several|no|new)\b/.ltx(g(i + 1)) && toks.slice(i + 1).some((x) => /^N\..*Nom/.ltx(x.tg || ""))) put(i, `there ${c}`);
    if (w === "guhká" && /^(a )?long$/.ltx(c) && !/^(nu|man|mo)$/.ltx(low(toks[i - 1]))) put(i, "for a long time");
    const m = /^(have|has|do|does) (you|I|we|they|he|she) (didn't|don't|doesn't|haven't)\b(.*)$/.lex(c); if (m) put(i, `${m[3]} ${m[2]}${m[4]}`);
    if (/^a (long|more|less|many|few)$/.ltx(c) && /^(in|on|at)\b/.ltx(g(i + 1))) put(i, c.slice(2));
  });
  toks.forEach((t, i) => {  // infinitiivi adjektiivin perässä: difficult to find
    const p = toks[i - 1]; if (t.tg !== "V.Inf" || t.fixed || !p || stop(p) || !/^(A|N)\.Sg\.Nom$/.ltx(p.tg || "") || !/^[a-z]+$/.ltx(g(i)) || /\b(to|not)$/.ltx(g(i - 1)) || !g(i - 1) || !toks.slice(0, i).some((x) => /^L\./.ltx(x.tg || ""))) return;
    put(i, `to ${g(i)}`);
  });
  const isCS = (t) => (pos(t) === "CS" || /^CS/.ltx(t.tg || "") || /^(ahte|go|jus|vaikko|dasgo|ovdalgo|vai)$/.ltx(low(t))) && low(t) !== "de";
  const st = [0]; toks.forEach((t, i) => { if (i && (stop(toks[i - 1]) || isCS(t) || /^PR\./.ltx(t.tg || "") && pos(toks[i - 1]) !== "Po" || low(t) === "de" && i > 2 && /^[VL]\./.ltx(toks[i + 1]?.tg || "") && /^(go|jus)$/.ltx(low(toks[st[st.length - 1]])))) st.push(i); });
  const NEG = { __proto__: null, in: "I", it: "you", ii: "", eat: "we", ehpet: "you", eai: "they", ean: "we", eahppi: "you", eaba: "they" }, SB = { __proto__: null, Sg1: "I", Sg2: "you", Pl1: "we", Pl2: "you", Pl3: "they", Du1: "we", Du2: "you", Du3: "they" };
  st.forEach((a, k) => {
    const b = st[k + 1] ?? toks.length, C = toks.slice(a, b); if (C.length < 2 || q && k === 0 || /!/.ltx(toks[toks.length - 1].punct || "") && a === 0) return;
    const vi = C.findIndex((t) => FINV.test(t.tg || "") || NEG[low(t)] !== undefined); if (vi < 0) return;
    const v = C[vi], x = a + vi, neg = NEG[low(v)] !== undefined && !FINV.test(v.tg || ""), per = neg ? NEG[low(v)] : SB[FINV.exec(v.tg)[2]] || "";
    if (v.fixed || !g(x) || /^\[/.ltx(g(x)) || /^PR/.ltx(C[0].tg || "") && (/Nom/.ltx(C[0].tg) || a > 0 && !(/^mas$/.ltx(low(C[0])) && vi === 1 && !C.some((x) => /Nom/.ltx(x.tg || "")))) || /^guđ/.ltx(low(C[0]))) return;
    const c1 = C.findIndex((t, j) => j > vi && pos(t) === "CC"), C2 = c1 > 0 ? C.slice(0, c1) : C;
    if (C2.some((t, j) => PW.test(g(a + j)) && !(j === 0 && isCS(t)) && !(j > vi && /\.(Acc|Gen|Ill|Loc|Com)/.ltx(t.tg || ""))) || C.slice(0, vi).some((t) => isS(t) || !(/^(Adv|Po|Pr|Pcle|CS)/.ltx(t.tg || "") || /\.(Loc|Ill|Com|Gen|Acc)|^N\.Ess|^A\.Attr/.ltx(t.tg || "") || isCS(t) || low(t) === "de" || !t.tg && /^(Adv|Po|Pr|Pcle|CS)$/.ltx(pos(t) || "")))) return;
    const after = C2.slice(vi + 1), isL = /^L\./.ltx(v.tg || "") || neg && after.some((t) => /^L\.CN/.ltx(t.tg || "")), lem = lm(v), HUM = /^(buohcci|váiban|nuorra|boaris|nealgut|lihkolaš|suhttan|jápmán|gárrema)$/, one = (t) => /^[AN]\.Sg\.Nom$/.ltx(t.tg || "") || !t.tg && HUM.test(low(t));
    if (/^(has|have|had|there|let)\b/i.ltx(g(x)) && !after.some((t) => /PrfPrc/.ltx(t.tg || ""))) return;
    let p = per;
    if (!p) {
      const inf = after.find((t) => /^[VL]\.Inf$/.ltx(t.tg || "")), A = after.find((t) => t.tg === "A.Sg.Nom"), an = after.find(one), possN = after.some((t, j) => /^N\.Sg\.Nom/.ltx(t.tg || "") && /^PP\.Gen/.ltx(after[j - 1]?.tg || ""));
      const nn = after.find((t) => t.tg === "N.Sg.Nom"), human = HUM.test(low(an)), loc = C.slice(0, vi).some((t) => /Loc/.ltx(t.tg || ""));
      if (possN || after.some((t) => /^(PP|PD)\.Nom/.ltx(t.tg || "") || t.name)) return;
      if (isL && an && human) p = "he";
      else if (isL && an) p = nn && (loc || pos(C[0]) === "Adv" || /^Adv/.ltx(C[0].tg || "")) && !/^(lohpi|buolaš|dálki|áigi|eahket|iđit|beaivi|idja)$/.ltx(low(nn)) && !/^(odne|dál|ikte|ihttin)$/.ltx(low(C[0])) ? "there" : "it";
      else if (lem === "sáhttit" && inf && /^L/.ltx(inf.tg) && an) p = "it";
      else if (lem === "sáhttit" && low(C[0]) === "de" && k > 0 && !C.some(isS) && !toks.slice(0, a).some((t) => /^(PP\.Nom\.Sg3|[NP].*Sg\.Nom)/.ltx(t.tg || ""))) p = "you";
      else if (lem === "šaddat" && after.some((t) => t.tg === "A.Ess" || !t.tg && tags(t).length && tags(t).every((x) => x === "Ess") || t.tg === "A.Sg.Nom") && low(C[0]) === "de") p = "it";
      else if ((isCS(C[0]) || /^(danin|dainna|dannego|danne)$/.ltx(low(C[0]))) && a > 0 && low(toks[0]) === "son" && !C.some(isS) && !toks.slice(1, a).some(isS) && !/^(arvit|borgat|muohttit|bieggat|šaddat|leat)$/.ltx(lem)) p = typeof nobFem === "function" && nobFem(toks, a) ? "she" : "he";
      else if (after.some(isS) || toks.some(isS)) return;
      else if (/^(sáhttit|galgat|fertet|oažžut|berret|máhttit)$/.ltx(lem) && !prt(v)) p = "you";
      else if (/^(arvit|borgat|muohttit|bieggat|gánnehit|gánnáhit|muohttigoahtit|arvigoahtit)$/.ltx(lem)) p = "it";
      else if (isL && !after.length) return;
      else p = "he";
    } else if (/^(they)$/.ltx(p) && (after.some(isS) || toks.slice(0, a).some(isS) && pos(C[0]) === "CC")) return;
    if (/^(it|there)$/.ltx(p) && vi > 0 && /Loc/.ltx(C[0].tg || "") && /^the /i.ltx(g(a))) put(a, `${/^T/.ltx(g(a)) ? "In" : "in"} the ${g(a).slice(4)}`);
    if (pos(C[0]) === "CC" && k > 0 && p !== "it") return;
    if (x > 0 && g(x - 1).split(" ").pop() === p) return;  // that he + can't: tekijä on jo edellisessä sanassa
    // de lei viessu áibbas galmmas: substantiivi on tekijä (the house was quite cold)
    { const s1 = after.findIndex((t) => t.tg === "N.Sg.Nom"), a1 = after.findIndex((t, j) => j > s1 && t.tg === "A.Sg.Nom");
      if (isL && /^(it|there)$/.ltx(p) && s1 === 0 && a1 > 0 && !C.slice(0, vi).some((t) => /Loc/.ltx(t.tg || "")) && after.slice(1, a1).every((t) => /^Adv/.ltx(t.tg || "") && !stop(t)) && !/^N/.ltx(after[a1 + 1]?.tg || "") && !stop(after[0]) && toks[x + 1] === after[0]) { const c0 = g(x); put(x, g(x + 1).lrp(/^(a|an) /, "the ")); put(x + 1, c0); return; } }
    put(x, vi === 0 && a === 0 ? up(g(x), `${p === "I" ? "I" : p} ${g(x).charAt(0).toLowerCase()}${g(x).slice(1)}`) : `${p} ${g(x)}`);
  });
  // Testilauseiden viat 25.12.: Gos leat don? (you kahdesti), veadját, hatt/had, monikon this, busse, guđe + paikka
  if (toks.some((t) => /^ve(aj|adj)/.ltx(low(t))) && /^mo$/.ltx(low(toks[0])) && /^how (do|does|did)$/i.ltx(g(0))) {
    const v = toks.findIndex((t) => /^ve(aj|adj)/.ltx(low(t))), s = g(v - 1);
    const pl = /^(you|we|they)$/i.ltx(s) || /^N\.Pl\.Nom/.ltx(toks[v - 1]?.tg || "");
    put(0, `How ${/did$/.ltx(g(0)) ? (pl ? "were" : "was") : /^I$/.ltx(s) ? "am" : pl ? "are" : "is"}`); put(v, "doing");
  }
  toks.forEach((t, i) => {
    const w = low(t), c = g(i), n = toks[i + 1], p = toks[i - 1];
    if (/^ve(aján|adjá|ajat|adjit|adjat)$/.ltx(w) && /\bthings?$/.ltx(c)) put(i, c.lrp(/things?$/, !/^how\b/i.ltx(g(0)) && !/^(bures|buorebut|heajut|funet)$/.ltx(low(n || {})) ? "can" : w === "veadjá" ? "is" : w === "veaján" ? "am" : "are"));
    if (w === "leamaš" && c === "had" && /^have$/.ltx(g(i - 1)) && /\b(do|does) not$|\b(don't|doesn't)$/.ltx(g(i - 2))) { put(i - 2, g(i - 2).lrp(/\bdo not$/, "have not").lrp(/\bdoes not$/, "has not").lrp(/don't$/, "haven't").lrp(/doesn't$/, "hasn't")); put(i - 1, ""); }
    if (/^(dát|dat)$/.ltx(w) && /^(this|that)$/i.ltx(c) && !stop(t)) { let k = i + 1; while (/^A\.Attr/.ltx(toks[k]?.tg || "") && !stop(toks[k])) k++; if (/^N\.Pl\.Nom/.ltx(toks[k]?.tg || "")) put(i, up(c, /^this$/i.ltx(c) ? "these" : "those")); }
    if (w === "unnán" && /^little$/.ltx(c) && /^N\.Pl/.ltx(n?.tg || "") && /s$|people|children/.ltx(g(i + 1)) && !/^(ruđat)$/.ltx(low(n))) put(i, "few");
    if (/^čuohpaduvvon$/.ltx(w) && /^\[|skj/.ltx(c)) put(i, "cut");
    if (/^gipsejuvvon$/.ltx(w) && /^\[/.ltx(c)) put(i, "in a cast");
    if (w === "áigi" && /time$/.ltx(c) && /^guhká$/.ltx(low(p)) && toks.length === 2) { put(i - 1, up(g(i - 1), "a long time")); put(i, ""); }
  });
  // Guđe viesus don orut? = Which house do you live in?
  if (q && /^guđe$/.ltx(low(toks[0])) && /^who$/i.ltx(g(0)) && /^N\.Sg\.Loc/.ltx(toks[1]?.tg || "") && toks[2]) {
    const s = toks.findIndex((t, i) => i > 1 && /^PP\.Nom/.ltx(t.tg || "")), m = /^V\.(Prs|Prt)\.(..\d)/.lex(toks.find((t) => /^V\.(Prs|Prt)/.ltx(t.tg || ""))?.tg || "");
    put(0, "In which"); put(1, g(1).lrp(/^(in|at|on) /, "").lrp(/^(the|a|an) /, ""));
    if (s > 0 && m && !/^(do|does|did)\b/.ltx(g(s))) put(s, `${m[1] === "Prt" ? "did" : m[2] === "Sg3" ? "does" : "do"} ${g(s)}`);
  }
}
// Sanataulukot ilman prototyyppiä: haku "constructor" ja "__proto__" ei saa osua Objectin omiin kenttiin (testaus 26.12.)
for (const t of [ENL_FW, ENL_PHRASE, ENL_NB_TERMS, ENL_CTX, ENL_PREF, ENL_ALIAS, ENL_LANG, ENL_IRR, ENL_IRR_N, ENL_IRR_A, ENL_WPOS, ENL_RAW_RE, SEN_PRON, SEN_GEN, SEN_ILL, SEN_LOC, SEN_SUBJ, SEN_NEG, SEN_PHRASE, SEN_MODAL, SEN_ADJ, SEN_COMP_IRR, SEN_COLL, SEN_PO, SEN_PO_PRON, SEN_COMMON, SEN_AGO, SEN_DURING, ENL_PAST, ENL_PPART]) Object.setPrototypeOf(t, null);
