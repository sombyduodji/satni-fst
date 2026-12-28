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
  xxutsatt: "xxutsatt", xxradjai: "xxradjai", xxrajes: "xxrajes", xxdassago: "xxdassago", xxuwdmandag: "xxuwdmandag", xxiwdmandag: "xxiwdmandag", xxuwdtirsdag: "xxuwdtirsdag", xxiwdtirsdag: "xxiwdtirsdag", xxuwdonsdag: "xxuwdonsdag", xxiwdonsdag: "xxiwdonsdag", xxuwdtorsdag: "xxuwdtorsdag", xxiwdtorsdag: "xxiwdtorsdag", xxuwdfredag: "xxuwdfredag", xxiwdfredag: "xxiwdfredag", xxuwdlørdag: "xxuwdlørdag", xxiwdlørdag: "xxiwdlørdag", xxuwdsøndag: "xxuwdsøndag", xxiwdsøndag: "xxiwdsøndag", xxkommet: "kommet", xxløpt: "løpt",
  xxtorst: "tørst", xxfylle: "fylle", xxfyller: "fyller", xxfylte: "fylte", xxsovne: "sovne", xxsovner: "sovner", xxsovnet: "sovnet", xxhvem: "hvem", xxsin: "sin", xxslik: "slik", xxjakte: "jakte", xxarbeide: "arbeide", xxat: "at", xxgitta: "xxgitta", xxi: "i", xxettermiddag: "ettermiddag", xxtil: "til", xxklokka: "klokka", xxtidlig: "tidlig", xxkveld: "kveld", xxmorges: "morges", xxhjemme: "hjemme", xxhvor: "hvor", xxble: "ble", xxfodt: "født", xxute: "ute", xxinne: "inne", xxhit: "hit", xxdit: "dit", xxlitt: "litt", xxvelkommen: "velkommen", xxforrige: "forrige", xxdeg: "deg", xxdere: "dere", xxjeg: "jeg", 
  xxinf: "å", xxforan: "foran", xxtil: "til", xxskulle: "skulle", xxmaatte: "måtte", xxdet: "det", xxden: "den", xxat: "at", xxsom: "som", xxhvem: "hvem", xxhvilken: "hvilken", xxingen: "ingen", xxvokste: "vokste", xxom: "om", xxopp: "opp", xxnei: "nei", xxlest: "lest", xxsatt: "satt", xxkuttet: "kuttet", xxhaaper: "håper", xxsamenes: "samenes",
};
// Kokonaiset ilmaukset (ihmisen käännöksinä tunnetut tervehdykset)
let ENL_WHO = false;  // Who saw …: kysysana on tekijä (nblNames)
const ENL_PHRASE = { __proto__: null, "boxing day": "nubbi juovlabeaivi", "no problem": "ii leat váttisvuohta", "good morning, how are you": "buorre iđit, mo manná", "what does this mean": "maid dát mearkkaša", "what does that mean": "maid dat mearkkaša", "what does it mean": "maid dat mearkkaša", "go straight ahead": "mana njuolga ovddosguvlui", "how far is it": "man guhkkin dat lea", "how far away is it": "man guhkkin dat lea", "turn off the light": "jáddat čuovgga", "turn off the lights": "jáddat čuovggaid", "i agree": "mun lean ovtta oaivilis", "i agree with you": "mun lean ovtta oaivilis duinna", "take off your shoes": "nuola gápmagiid", "how do you say this in sámi": "mo dán dadjá sámegillii", "how do you say this in sami": "mo dán dadjá sámegillii", "how do you say that in sámi": "mo dan dadjá sámegillii", "what is the weather like today": "makkár dálki lea odne", "what is the weather like": "makkár dálki lea", "i am full": "mun lean gallás", "i am going to bed": "mun manan oađđit", "speak more slowly, please": "hála njoazebut", "speak more slowly": "hála njoazebut", "speak slower": "hála njoazebut", "i am retired": "mun lean pensionista", "the bill, please": "rehket, giitu", "keep quiet": "jaska", "see you this afternoon": "oaidnaleapmái maŋŋelgaskabeaivvi", "see you tonight": "oaidnaleapmái odne eahkes", "have a good trip": "buorre mátki", "have a nice trip": "buorre mátki", "good trip": "buorre mátki", "can you swim": "máhtátgo don vuodjat", "are you hungry": "leatgo don nelgon", "quiet": "jaska", "quiet please": "jaska, giitu", "quiet, please": "jaska, giitu", "be quiet": "jaska", "open": "rabas", "closed": "giddejuvvon", "exit": "olgouksa", "emergency exit": "heahteuksa", "no smoking": "borgguheapmi buorggos", "smoking prohibited": "borgguheapmi buorggos",
  "no parking": "parkeren buorggos", "parking prohibited": "parkeren buorggos", "see you": "oaidnaleapmái", "see you later": "oaidnaleapmái", "see you tomorrow": "oaidnaleapmái ihttin", "welcome home": "buresboahtin ruoktot", "thank you for the help": "giitu veahkis", "thank you for your help": "giitu veahkis", "thanks for the help": "giitu veahkis", "thanks for your help": "giitu veahkis",
  "thank you very much for the help": "ollu giitu veahkis", "thank you very much for your help": "ollu giitu veahkis", "oh no": "vuoi ii", "what is the time": "ollugo diibmu lea", "no": "ii", "yes": "juo", "are you tired": "leat go váiban", "i am tired": "mun lean váiban", "i am hungry": "mun lean nelgon", "are you hungry": "leat go nelgon", "i am thirsty": "mus lea goiku", "you are thirsty": "dus lea goiku", "he is thirsty": "sus lea goiku", "she is thirsty": "sus lea goiku", "we are thirsty": "mis lea goiku", "they are thirsty": "sis lea goiku", "are you thirsty": "leago dus goiku", "is he thirsty": "leago sus goiku", "is she thirsty": "leago sus goiku", "are they thirsty": "leago sis goiku", "i am not thirsty": "mus ii leat goiku", "i was thirsty": "mus lei goiku", "i am cold": "mun galbmon", "thank you for the food": "giitu biepmus", "thanks for the food": "giitu biepmus", "thank you for the meal": "giitu biepmus", "get well soon": "buorrán fargga", "merry christmas": "buorit juovllat", "happy new year": "buorre ođđa jahki", "merry christmas and happy new year": "buorit juovllat ja buorre ođđa jahki", "i feel sick": "mun lean buohcci", "i am sick": "mun lean buohcci", "see you soon": "oaidnaleapmái fargga", "see you tomorrow": "oaidnaleapmái ihttin", "see you next week": "oaidnaleapmái boahtte vahkus", "see you later": "oaidnaleapmái", "don't be afraid": "ale bala", "do not be afraid": "ale bala", "be careful": "leage várrogas", "sit down": "čohkkedala", "please sit down": "čohkkedala", "nice to meet you": "somá deaivvadit", "how much does it cost": "man ollu dat máksá", "how much is it": "man ollu dat máksá", "how much does this cost": "man ollu dát máksá", "i am lost": "mun lean láhppon", "i'm lost": "mun lean láhppon", "we are lost": "mii leat láhppon", "have a nice day": "buorre beaivvi", "have a good day": "buorre beaivvi", "take care": "váldde vára", "what time is it": "ollugo diibmu lea", "what's the time": "ollugo diibmu lea", "let's go": "mannot", "let us go": "mannot", "you are welcome": "leage buorre", "you're welcome": "leage buorre", "no worries": "ii leat heahti", "how is it going": "mo manná", "how are you": "mo manná", "how are you doing": "mo manná", "what is your name": "mii du namma lea", "what's your name": "mii du namma lea", "see you": "oaidnaleapmái", "see you later": "oaidnaleapmái", "see you tomorrow": "oaidnaleapmái ihttin", "good morning": "buorre iđit", "good evening": "buorre eahket", "good night": "buorre idja", "good day": "buorre beaivi", "thank you very much": "ollu giitu", "thanks very much": "ollu giitu", "thanks a lot": "ollu giitu", "goodbye": "báze dearvan", "bye": "báze dearvan", "excuse me": "ándagassii", "sorry": "ándagassii", "i am sorry": "ándagassii", "i'm sorry": "ándagassii", "happy birthday": "lihkku beivviin", "merry christmas": "buorre juovllat", "happy new year": "buorre ođđa jahki", "good luck": "lihkku" };
// Saamelaisyhteiskunnan termit, joita englannin sanakirjassa ei ole: englanti -> norjan sana (norjan sanakirjasta saameksi)
const ENL_NB_TERMS = { "lavvu": "lavvo", "lavvo": "lavvo", "gákti": "kofte", "gakti": "kofte", "sámi parliament": "sametinget", "sami parliament": "sametinget", "saami parliament": "sametinget", "sámediggi": "sametinget", "reindeer herding": "reindrift", "reindeer husbandry": "reindrift", "reindeer herder": "reindriftsutøver", "reindeer herders": "reindriftsutøvere", "young people": "ungdom", "government": "regjeringen", "indigenous people": "urfolk", "indigenous peoples": "urfolk", "sámi language": "samisk", "north sámi": "nordsamisk", "inari sami": "enaresamisk", "inari sámi": "enaresamisk", "inari saami": "enaresamisk", "lule sami": "lulesamisk", "lule sámi": "lulesamisk", "lule saami": "lulesamisk", "south sami": "sørsamisk", "south sámi": "sørsamisk", "south saami": "sørsamisk", "skolt sami": "skoltesamisk", "skolt sámi": "skoltesamisk", "skolt saami": "skoltesamisk", "north sami": "nordsamisk" };
// Englannin sanan ensisijainen saamen vastine, kun sanakirjan järjestys antaa harvinaisemman merkityksen
const ENL_PRFPRC = new Set(["closed", "frozen", "broken", "finished"]);
const ENL_CTX = { __proto__: null }; for (const p of ["ham", "henne", "meg", "deg", "dem", "oss", "dere", "seg"]) { ENL_CTX[`know|>${p}`] = "dovdat"; ENL_CTX[`ring|>${p}`] = "riŋget"; }  // Do you know him = Dovdatgo don su
// bag = lávka (Mu lávka láhppui = I lost my bag; norjan bag ja suomen laukku ovat lávka), ei busse, joka on teksteissä lähes aina linja-auto (käyttäjä 25.12.)
const ENL_PREF = { __proto__: null, jacket: "jáhkka", experience: "vásihus", patch: "duokŋas", sin: "suddu", suddu: "suddu", dolla: "dolla", adult: "ollesolmmoš", loud: "jidnii", spectacles: "čalbmeláset", short: "oanehaš", strange: "ártet", clever: "čeahppi", bag: "lávka", dish: "lihtti", handbag: "veasku", "paper bag": "báberseahkka", "school bag": "skuvlaseahkka", "garbage bag": "ruskaseahkka", "trash bag": "ruskaseahkka", "rubbish bag": "ruskaseahkka", discussion: "digaštallan", tool: "reaidu", convey: "doalvut", plane: "girdi", delicious: "njálggat", function: "doaibmat", love: "ráhkistit", order: "diŋgot", descend: "njiedjat", yard: "šillju", table: "beavdi", shop: "gávpi",  point: "čujuhit", hope: "doaivut", whisper: "savkalit", slaughter: "njuovvat", wake: "morihit", watch: "geahččat", bake: "láibut", weekend: "vahkkoloahppa", slower: "njoazebut", faster: "johtileappot", put: "bidjat", repeat: "geardduhit", borrow: "luoikat", graze: "guohtut", lay: "bidjat", sick: "buohcci", ill: "buohcci", queen: "dronnet", hat: "gahpir", abandon: "guođđit", bear: "guovža", release: "almmuhit", terrible: "issoras", noen: "muhtun", fish: "guolástit", dark: "seavdnjat", become: "šaddat", listen: "guldalit", phone: "telefovdna", ring: "čuodjat", start: "álgit", "wake up": "lihkkat", window: "láse", tall: "allat", happy: "ilolaš", cook: "vuoššat", freeze: "jiekŋut", close: "gokčat", miss: "váillahit", call: "riŋget", card: "goarta", police: "politiija", decide: "mearridit", fine: "buorre", search: "ohcat", invite: "bovdet", government: "ráđđehus", protect: "suodjalit", stay: "báhcit", need: "dárbbašit", support: "doarjut", tired: "váiban", cold: "galmmas", warm: "liekkas", hot: "báhkas", do: "dahkat", make: "dahkat", play: "stoahkat", work: "bargat", think: "jáhkkit", speak: "hupmat", talk: "hállat", like: "liikot", want: "háliidit", go: "mannat", come: "boahtit", live: "orrut", say: "dadjat", know: "diehtit", see: "oaidnit", look: "geahččat", eat: "borrat", drink: "juhkat", sleep: "oađđit", buy: "oastit", read: "lohkat", write: "čállit", cost: "máksit", shine: "báitit", rain: "arvit", snow: "muohttit" };
// Arkikieli ja kielten nimet norjan koneen sanoiksi
const ENL_ALIAS = { __proto__: null, mom: "mother", mum: "mother", mommy: "mother", dad: "father", daddy: "father", kid: "child", kids: "children", guy: "man", guys: "men", ok: "good", okay: "good" };
const ENL_LANG = { __proto__: null, english: "engelsk", norwegian: "norsk", finnish: "finsk", swedish: "svensk", russian: "russisk", german: "tysk", spanish: "spansk", french: "fransk", sami: "samisk", saami: "samisk", sámi: "samisk", "north sami": "nordsamisk" };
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
const ENL_PREF_POS = { __proto__: null, N: { __proto__: null, general: "generála", current: "rávdnji" }, A: { __proto__: null, early: "árrat" } };
const ENL_IRR_N = { __proto__: null, experiences: "experience", patches: "patch", generals: "general", currents: "current", men: "man", women: "woman", children: "child", feet: "foot", teeth: "tooth", mice: "mouse", geese: "goose", buses: "bus", news: "news", people: "person", words: "word", parents: "parent", knives: "knife", wives: "wife", lives: "life", leaves: "leaf", wolves: "wolf", calves: "calf", halves: "half", criteria: "criterion", phenomena: "phenomenon", bacteria: "bacterium", antennae: "antenna", fungi: "fungus", radii: "radius", uteri: "uterus", referenda: "referendum", lice: "louse", oxen: "ox", minutes: "minute", cards: "card", brothers: "brother", points: "point", fires: "fire", waves: "wave", clubs: "club", boards: "board", bowls: "bowl", hearts: "heart", statues: "statue", twins: "twin", instructions: "instruction", masses: "mass", diamonds: "diamond", aborigines: "aborigine", studies: "study", works: "work" };  // minutes = minuhtat, ei referáhta (B170-132)
const ENL_IRR_A = { __proto__: null, better: ["good", "Comp"], best: ["good", "Superl"], worse: ["bad", "Comp"], worst: ["bad", "Superl"], more: ["much", "Comp"], less: ["little", "Comp"] };

// Englanninkielisten merkitysten hakemisto: kohde -> [{ id, nr, first }]
let ENL_INDEX = null;
function enlIndex() {
  if (ENL_INDEX) return ENL_INDEX;
  ENL_INDEX = new Map();
  let rows = [];
  try { rows = all("SELECT word_id, nr, translations, labels FROM meanings WHERE lang = 'eng'"); } catch (e) { return ENL_INDEX; }
  for (const r of rows) {
    String(r.translations || "").split(/[,;](?![^()]*\))/).forEach((it, k) => {
      let x = it.replace(/\([^)]*\)/g, " ").replace(/\[[^\]]*\]/g, " ").toLowerCase().replace(/\s+/g, " ").trim();
      x = x.replace(/^(to|a|an|the) /, "").replace(/[.!?]+$/, "").trim();
      if (!x || x.length > 40) return;
      if (!ENL_INDEX.has(x)) ENL_INDEX.set(x, []);
      ENL_INDEX.get(x).push({ id: r.word_id, nr: r.nr || 9, first: k === 0 ? 0 : 1, smol: r.labels === "Google SMOL" });
    });
  }
  return ENL_INDEX;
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
      if (typeof senRevWarm === "function") setTimeout(senRevWarm, 0);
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
    if (/^(have|has|had|do not have|does not have|did not have)$/.test(String(out[k][0])) && /^(a )?mind$/.test(String(out[k + 1][0]))) { out[k][0] = String(out[k][0]).replace(/have$/, "want").replace(/^has$/, "wants").replace(/^had$/, "wanted"); out[k + 1][0] = "to"; }
  }
  return out;
}
// Ensisijainen vastine (ENL_PREF) mukaan ehdokkaisiin, vaikka hakemisto ei sitä löytäisi (miss = váillahit, card = goarta)
function enlCandidates(base, pos) {
  const out = enlCandidates0(base, pos), b = String(base || "").replace(/^[§+^]+/, "").toLowerCase(), want = ENL_PREF[b] || (pos && ENL_PREF_POS[pos]?.[b]);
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
function enlCandidates0(base, pos) {
  if (enlNbBase(base)) { const prev = NBL_SRC; NBL_SRC = "nob"; try { return nblCandidates(base, pos); } finally { NBL_SRC = prev; } }
  const b = String(base || "").replace(/^[§+^]+/, "").toLowerCase();
  return lauseCached(`en\u0000${b}\u0000${pos}`, () => {
    const hits = enlIndex().get(b) || [];
    const by = new Map(); for (const h of hits) { const o = by.get(h.id); if (!o || h.first < o.first || h.nr < o.nr) by.set(h.id, h); }
    const ids = [...by.keys()].slice(0, 60);
    let rows = [];
    if (ids.length) try { rows = all(`SELECT id, sme_lemma, pos, freq, sem, subtype FROM dictionary WHERE id IN (${ids.map(() => "?").join(",")})`, ids); } catch (e) { return []; }
    rows = rows.filter((r) => !ENL_SMOL_SKIP.has(`${b}|${r.sme_lemma}`));
    if (!rows.length) {
      const wr = enlWiktRows(b, pos);
      const lower = wr.some((r) => !/^\p{Lu}/u.test(r.sme_lemma));
      return wr.filter((r) => !r.sme_lemma.includes(" ") && (!lower || !/^\p{Lu}/u.test(r.sme_lemma)) && !/^-|-$/.test(r.sme_lemma))
        .sort((a, c) => ((pos && a.pos !== pos) - (pos && c.pos !== pos)) || (a.at - c.at) || NBL_RANK(a, c)).slice(0, 6);
    }
    // Pelkkä SMOL-osuma ei peitä muiden sanaluokkien sanoja (risk = riska, mutta we risk = várret)
    const onlySmol = rows.every((r) => by.get(r.id).smol), have = new Set(rows.map((r) => r.pos));
    for (const r of rows) { const h = by.get(r.id); r.nr = h.nr; r.at = h.first; }
    if (pos && pos !== "N" && !rows.some((r) => r.pos === pos)) for (const r of enlWiktRows(b, pos)) if (!rows.some((x) => x.id === r.id)) rows.push({ ...r, at: r.at + 2 });  // Wiktionary täydentää (snow = muohttit)
    if (onlySmol) for (const p of ["N", "V", "A", "Adv"]) if (!have.has(p)) for (const r of enlWiktRows(b, p)) if (r.pos === p && !rows.some((x) => x.id === r.id)) rows.push({ ...r, at: r.at + 2 });
    // Pienellä alkava saamen sana ohittaa erisnimen, paitsi kun erisnimi on suora vastine eikä mikään pienellä alkava ole
    // (Inari = Anár, ei anárašgiella "Inari Sami language, Inari"; yötyö 10.12.)
    const propExact = rows.some((r) => r.subtype === "Prop" && r.at === 0) && !rows.some((r) => !/^\p{Lu}/u.test(r.sme_lemma) && r.at === 0);
    const lower = !propExact && rows.some((r) => !/^\p{Lu}/u.test(r.sme_lemma));
    return rows.filter((r) => !r.sme_lemma.includes(" ") && (!lower || !/^\p{Lu}/u.test(r.sme_lemma)) && !/^-|-$/.test(r.sme_lemma))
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
    return rows.length > 0 && rows.every((r) => r.subtype === "Prop" && /(miehen|naisen) nimi/.test(r.f || ""));
  })();
}
const enlHas = (w, pos) => (enlIndex().get(w) || []).length > 0 && (!pos || enlCandidates(w, pos).some((c) => c.pos === pos));
// apple trees = apple tree (sanakirjassa vain yksikkönä)
const enlPluralPhrase = (w) => { const b = / [a-z]+[^s]s$/.test(w) && w.slice(0, -1), i = enlIndex(), d = enlDict(), has = (k) => (i.get(k) || []).length || (d[`${k}|noun`]?.se || d[`${k}|noun`]?.nb); return b && !has(w) && has(b) && enlCandidates(b, "N").some((c) => c.pos === "N") ? b : ""; };
// Englannin sanan tulkinnat norjan koneen muodossa: { base, pos, cell }
function enlForms(w0) {
  let w = String(w0 || ""), def = false;
  if (!w.startsWith("§")) { const f = translationFormsOf(w, "nob"); for (const a of f) ENL_NB_DYN.add(a.base); return f; }  // norjaksi muutettu sana (født, vært)
  w = w.slice(1);
  if (w.startsWith("+")) { def = true; w = w.slice(1); }
  if (w.startsWith("^")) { w = w.slice(1); const cs = enlCandidates(w, "N"); return cs.some((c) => /^\p{Lu}/u.test(c.sme_lemma)) ? [{ base: w, pos: "N", cell: def ? "Sg+Def" : "Sg+Indef" }] : []; }  // erisnimi
  if (!w || /^\d/.test(w)) return [];
  { const pm = w.match(/^(.+)-xx(prt|prs|ing)$/); if (pm) { const ph = pm[1].replace(/-/g, " "); return enlCandidates(ph, "V").length ? [{ base: ph, pos: "V", cell: pm[2] === "prt" ? "Prt" : pm[2] === "prs" ? "Prs" : "Inf" }] : []; } }  // got up = get-up-xxprt (lihkkat)
  { const cb = / bags?$/.test(w.replace(/-/g, " ")) && w.replace(/-/g, " ").replace(/s$/, ""); if (cb && ENL_PREF[cb]) return [{ base: cb, pos: "N", cell: (/s$/.test(w) ? "Pl" : "Sg") + (def ? "+Def" : "+Indef") }]; }  // paper bags = báberseahkat
  { const pb = /-/.test(w) && enlPluralPhrase(w.replace(/-/g, " ")); if (pb) return [{ base: pb, pos: "N", cell: def ? "Pl+Def" : "Pl+Indef" }]; }
  if (/-/.test(w) && ((enlIndex().get(w.replace(/-/g, " ")) || []).length || enlWiktRows(w.replace(/-/g, " "), null).length)) { const ph = w.replace(/-/g, " "); const ps = new Set(enlCandidates(ph, null).map((c) => c.pos)); return [...ps].filter((p) => /^(N|V|A|Adv)$/.test(p)).flatMap((p) => p === "V" ? ["Prs", "Inf", "Imp"].map((cell) => ({ base: ph, pos: p, cell })) : [{ base: ph, pos: p, cell: p === "N" ? "Sg+Indef" : "Pos" }]); }
  return lauseCached(`enf\u0000${w0}`, () => {
    const pure0 = ENL_PURE; ENL_PURE = true; try {
    const out = [], add = (base, pos, cell) => { if (!out.some((a) => a.base === base && a.pos === pos && a.cell === cell)) out.push({ base, pos, cell }); };
    const nCell = (pl) => (pl ? "Pl" : "Sg") + (def ? "+Def" : "+Indef");
    const posOf = (b) => { const s = new Set(); for (const c of enlCandidates(b, null)) s.add(c.pos); if (!s.has("V") && enlCandidates(b, "V").some((c) => c.pos === "V") && (/(ing|ed)$/.test(w) || ENL_PREF[b])) s.add("V"); return s; };  // -ing/-ed: Wiktionaryn verbi (snowing = muohttit)
    const self = posOf(w);
    if (ENL_IRR[w] && ENL_IRR[w][1] !== "PrfPrc" || ENL_IRR[w] && !self.has("V")) { const [b, c] = ENL_IRR[w]; for (const cc of c.split("|")) add(b, "V", cc); }  // saw = see (preteriti)
    if (self.has("N") && !ENL_IRR_N[w]) add(w, "N", nCell(/^(trousers|pants|jeans|authorities|spectacles)$/.test(w)));  // people = olbmot (ei álbmot); new trousers = ođđa buvssat (B170-106)
    if (self.has("V") && !(ENL_IRR[w] && /Prt/.test(ENL_IRR[w][1]))) { add(w, "V", "Inf"); add(w, "V", "Prs"); add(w, "V", "Imp"); }
    if (self.has("A")) add(w, "A", "Pos");
    if (self.has("Adv")) add(w, "Adv", "Pos");
    if (ENL_IRR[w]) { const [b, c] = ENL_IRR[w]; for (const cc of c.split("|")) add(b, "V", cc); }
    if (ENL_IRR_N[w]) add(ENL_IRR_N[w], "N", nCell(true));
    if (ENL_IRR_A[w]) add(ENL_IRR_A[w][0], "A", ENL_IRR_A[w][1]);
    // -s: monikko tai preesens yksikön 3. persoona
    const sBases = /^(dies|lies|ties)$/.test(w) ? [w.slice(0, -1)] : /ies$/.test(w) ? [w.slice(0, -3) + "y"] : /(ss|sh|ch|x|zz|o)es$/.test(w) ? [w.slice(0, -2), w.slice(0, -1)] : /[^s]s$/.test(w) ? [w.slice(0, -1)] : [];
    // Epäsäännölliset monikot (movies, analyses, thieves, fishermen, grandchildren, sisters-in-law, buses; B170-132)
    if (!self.has("N") && !ENL_IRR_N[w] && !sBases.some((b) => posOf(b).has("N"))) for (const [r, x] of [[/ies$/, "ie"], [/yses$/, "ysis"], [/([ae])ses$/, "$1sis"], [/ises$/, "isis"], [/ves$/, "f"], [/ves$/, "fe"], [/men$/, "man"], [/children$/, "child"], [/s-in-law$/, "-in-law"], [/ses$/, "s"], [/zes$/, "z"]])
      if (r.test(w)) { const b = w.replace(r, x), h = b.replace(/-/g, " "); if (b.length > 2 && posOf(b).has("N")) { add(b, "N", nCell(true)); break; } if (h !== b && posOf(h).has("N")) { add(h, "N", nCell(true)); break; } }
    for (const b of sBases) { const p = posOf(b); if (p.has("N")) add(b, "N", nCell(true)); if (p.has("V") && w !== "tools") add(b, "V", "Prs"); }
    // -ed: preteriti ja partisiippi
    const bestV = (bs) => { const ok = [...new Set(bs)].filter((b) => b !== w && b.length >= 2 && posOf(b).has("V")); return ok.find((b) => ENL_PREF[b]) || ok.find((b) => (enlIndex().get(b) || []).length) || ok[0]; };  // shining = shine (ei shin)
    if (/ed$/.test(w)) { const b = bestV([w.slice(0, -2), w.slice(0, -1), w.replace(/ied$/, "y"), w.replace(/([b-df-hj-np-tv-z])\1ed$/, "$1")]); if (b) { add(b, "V", "Prt"); add(b, "V", "PrfPrc"); } }
    // -ing: tekeminen (progressiivi muunnetaan jo tekstitasolla)
    if (/ing$/.test(w)) { const b = bestV([w.slice(0, -3), w.slice(0, -3) + "e", w.replace(/([b-df-hj-np-tv-z])\1ing$/, "$1")]); if (b) add(b, "V", "Inf"); }
    // -er/-est: vertailuasteet
    if (/er$/.test(w)) for (const b of [w.slice(0, -2), w.slice(0, -1), w.replace(/ier$/, "y"), w.replace(/([b-df-hj-np-tv-z])\1er$/, "$1")]) if (b !== w && posOf(b).has("A")) { add(b, "A", "Comp"); break; }
    if (/est$/.test(w)) for (const b of [w.slice(0, -3), w.slice(0, -2), w.replace(/iest$/, "y"), w.replace(/([b-df-hj-np-tv-z])\1est$/, "$1")]) if (b !== w && (posOf(b).has("A") || ENL_PREF_POS.A[b])) { add(b, "A", "Superl"); break; }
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
  if (/^xxvb/.test(lw)) { const t = enlToken0(w.slice(4), lw.slice(4)); if (t) t.forceV = true; return t; }
  if (/^xxvi/.test(lw)) { const t = enlToken0(w.slice(4), lw.slice(4)); if (t) t.forceVImp = true; return t; }  // käsky lauseen alussa (Keep calm)
  if (/^xxvm/.test(lw)) { const t = enlToken0(w.slice(4), lw.slice(4)); if (t) { t.impCand = true; t.cmd = true; } return t; }
  if (lw === "xxsmeleage") return { raw: "be", w: lw, fixed: "Leage", fixedWord: true, cmd0: true, an: [{ base: "være", pos: "V", cell: "Imp" }] };  // käsky lauseen keskellä (If you are tired, go …)
  if (/^xxsme/.test(lw)) { ENL_DEF_NEXT = false; return { raw: w, w: lw, fixed: w.slice(5), fixedWord: true }; }  // esikäsittelyn saamen sana sellaisenaan (xxsmegurutbeallái)
  if (/^xxn/.test(lw)) { ENL_DEF_NEXT = false; ENL_NB_DYN.add(lw.slice(3)); return { raw: w, w: lw.slice(3) }; }  // esikäsittelyn norjan sana (xxngammel = gammel)
  if (lw === "the") { ENL_DEF_NEXT = true; return null; }
  if (lw === "hennes" || lw === "henne") { ENL_DEF_NEXT = false; return { raw: w, w: lw }; }
  if (/^\d/.test(lw)) { ENL_DEF_NEXT = false; return { raw: w, w: lw }; }  // luvut sellaisenaan
  if (ENL_LANG[lw]) { ENL_DEF_NEXT = false; return { raw: w, w: ENL_LANG[lw] }; }
  if (ENL_ALIAS[lw]) lw = ENL_ALIAS[lw];
  const fw = ENL_FW[lw];
  if (fw !== undefined && lw !== "i" || w === "I") {
    ENL_DEF_NEXT = false; ENL_A_NEXT = /^(a|an|my|your|his|her|our|their|this|that|these|those|every|each|no|am|is|are|was|were|be|been)$/.test(lw);
    const parts = String(fw).split(" ").filter(Boolean);
    if (!parts.length) return null;
    if (parts.length === 1 && (/^(den|denne|disse)$/.test(parts[0]) || lw === "those")) ENL_DEF_NEXT = true;  // that man = den mannen = dat olmmái
    if (parts.length === 1) return { raw: w, w: parts[0] };
    return { raw: w, w: parts[0], enMulti: parts.slice(1) };
  }
  let gen = false;
  if (/['’]s$/.test(lw)) { gen = true; lw = lw.replace(/['’]s$/, ""); }
  // Iso alkukirjain lauseen keskellä: erisnimi (säilytetään iso kirjain, enlForms hyväksyy vain saamen erisnimet)
  const cap = ENL_POS > 0 && /^\p{Lu}/u.test(w) && w !== "I";
  // Henkilön nimi säilyy kirjoitetussa muodossa (My name is Anna = Mu namma lea Anna, ei Ánná; Maria ei "eadniákta"),
  // kuten norjan Lausessa; paikannimet käännetään yhä (England = Englánda; yötyö 10.12.)
  if (/^\p{Lu}\p{Ll}+$/u.test(w) && w !== "I" && !gen && (cap || ENL_POS === 0) && ((pn) => pn === true || pn === "unknown" && cap && !enlWiktRows(lw, null).length && !ENL_FW?.[lw] && !ENL_IRR?.[lw])(enlPersonName(lw))) return { raw: w, w, fixed: w, fixedWord: true, name: true };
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
  const fs = (t) => t && !t.punct && !t.fixed && /^§/.test(t.w || "") ? enlForms(t.w) : [], pl = (t) => fs(t).some((a) => a.pos === "N" && /^Pl/.test(a.cell));
  for (let i = 1; i + 1 < toks.length; i++) {
    if (!/^(og|eller)$/.test(toks[i].w || "")) continue;
    const x = toks[i - 1], y = toks[i + 1], n = toks[i + 2];
    if (!pl(x) || !/s$/i.test(x.raw || "")) continue;
    let a = i - 1; while (a > 0 && !toks[a - 1].punct) a--;
    if (a < i - 1 && !toks.slice(a, i - 1).some((t, k, l) => /^(har|hadde|er|var)$/.test(t.w || "") || fs(t).some((f) => f.pos === "V") && (!fs(t).some((f) => f.pos === "N") || /^(jeg|du|han|hun|vi|dere|de|det)$/.test(l[k - 1]?.w || "")) || /^xxvb/.test(t.w || ""))) continue;
    if (/s$/i.test(y.raw || "") && pl(y)) { x.noV = true; y.noV = true; }
    else if (/^(fish|sheep)$/i.test(y.raw || "") && (!n || n.punct)) y.noV = true;
  }
}
function enlCompounds(toks) {
  enlPluralPairs(toks);
  const isW = (t) => t && !t.punct && !t.fixed && !t.genEn && !t.forceV && !t.forceVImp && !t.cmd && /^§\+?\p{Ll}{3,}$/u.test(t.w || "");
  const has = (t, p) => enlForms(t.w).some((a) => a.pos === p);
  for (let i = 0; i + 1 < toks.length; i++) {
    const x = toks[i], y = toks[i + 1], p = toks[i - 1];
    if (!isW(x) || !isW(y) || /^§\+/.test(y.w)) continue;
    const ax = enlForms(x.w), ay = enlForms(y.w).filter((a) => a.pos === "N"), nx = ax.find((a) => a.pos === "N" && /^Sg/.test(a.cell));
    if (!nx || !ay.length || has(x, "A") || has(x, "Adv") || p && /^(jeg|du|han|hun|vi|dere|de|det|å|ikke)$/.test(p.w)) continue;
    if (has(x, "V") && !/^§\+/.test(x.w) && !x.noV && p) continue;
    // Is the dog sick? Was the teacher sick yesterday? = tekijä ja adjektiivi, ei yhdyssana (beanabuohcci)
    if (has(y, "A") && !(toks[i + 2] && !toks[i + 2].punct && enlForms(toks[i + 2].w || "").some((a) => a.pos === "N") && !enlForms(toks[i + 2].w).some((a) => a.pos === "Adv")) && toks.slice(Math.max(0, i - 3), i).some((t, k, l) => /^(er|var)$/.test(t.w || "") && (i - l.length + k === 0 || toks[i - l.length + k - 1].punct))) continue;
    // gave the dog meat, showed the teacher pictures: saaja ja kohde, ei yhdyssana
    if ((/^§\+/.test(x.w) || x.noV) && toks.slice(Math.max(0, i - 2), i).some((t) => /^(?:xxvb)?§?(give|gives|gave|given|giving|show|shows|showed|shown|tell|tells|told|send|sends|sent|teach|teaches|taught|offer|offers|offered|lend|lends|lent|bring|brings|brought|ask|asks|asked|buy|buys|bought|feed|feeds|fed|read|reads|wish)$/.test(t.w || ""))) {
      const sx = all("SELECT sem, human FROM dictionary WHERE id = ?", [enlCmpCands(nx.base)[0]?.id])[0];
      const giv = toks.slice(Math.max(0, i - 2), i).some((t) => /^(?:xxvb)?§?(give|gives|gave|given|show|shows|showed|shown|tell|tells|told|send|sends|sent|teach|teaches|taught|feed|feeds|fed)$/.test(t.w || ""));
      if (sx?.human || giv && !smeCompound(enlCmpCands(nx.base), enlCmpCands(ay[0].base))?.known) continue;
    }
    if (has(y, "V") || i === 0 && has(x, "V")) {  // The bus stops here, The man starts playing: samassa lauseessa pitää olla muu persoonamuoto
      let a0 = i, b0 = i + 1; const cut = (t) => !t || t.punct || /^(og|men|eller|som|at|hvis|når|fordi)$/.test(t.w);
      while (!cut(toks[a0 - 1])) a0--; while (!cut(toks[b0 + 1])) b0++;
      const fin = (t) => /^(er|var|har|hadde|kan|vil|må|skal|kunne|ville|skulle|bør)$/.test(t.w) || /^(?:xxvb)?§/.test(t.w || "") && !has(t, "N") && enlForms(t.w).some((f) => f.pos === "V" && /^(Prs|Prt)$/.test(f.cell));
      if (!toks.slice(a0, b0 + 1).some((t, k) => a0 + k !== i && a0 + k !== i + 1 && fin(t) && toks[a0 + k - 1]?.w !== "å")) continue;
    }
    const c = smeCompound(enlCmpCands(nx.base), enlCmpCands(ay[0].base));
    if (!c) continue;
    toks.splice(i, 2, { ...y, raw: `${x.raw} ${y.raw}`, w: x.w.startsWith("§+") ? "§+" + y.w.slice(1) : y.w, noV: true, impCand: false, cmp: c });
  }
}
function enlCmpCands(b) {
  const c = enlCandidates(b, "N"), w = ENL_PREF[String(b).replace(/^[§+^]+/, "")];
  return w ? [...c.filter((x) => x.sme_lemma === w), ...c.filter((x) => x.sme_lemma !== w)] : c;
}
// Englannin tekstin esikäsittely: supistumat, do-apuverbi, progressiivi, will, to-infinitiivi
function enlVerbForm(v, past) { return "xxvb" + enlVerbForm0(v, past); }  // xxvb = verbi (ei substantiivi)
function enlVerbForm0(v, past) {
  const b = v.toLowerCase();
  if (!past) return b;
  for (const [f, [base, c]] of Object.entries(ENL_IRR)) if (base === b && /Prt/.test(c)) return f;
  if (/e$/.test(b)) return b + "d";
  if (/[^aeiou]y$/.test(b)) return b.slice(0, -1) + "ied";
  return b + "ed";
}
const ENL_GEN_PRON = wordMap({ me: "mu", you: "du", him: "su", her: "su", us: "min", them: "sin" });
function enlPrep(text) {
  let s = " " + String(text || "").replace(/[’]/g, "'") + " ";
  s = s.replace(/\bcan't\b/gi, "can not").replace(/\bwon't\b/gi, "will not").replace(/\bshan't\b/gi, "shall not").replace(/n't\b/gi, " not")
    .replace(/'m\b/gi, " am").replace(/'re\b/gi, " are").replace(/'ve\b/gi, " have").replace(/'ll\b/gi, " will").replace(/'d\b/gi, " would")
    .replace(/\b(it|that|what|where|who|there|here|he|she|how)'s\b/gi, "$1 is");
  // Järjestelmällisen haun korjaukset (B170-041, -045)
  s = s.replace(/^(\s*)whom\b/i, "$1Who").replace(/\b(man|woman|boy|girl|person|people|child|children|friend|teacher|one|dog) whom (?=(?:i|you|he|she|it|we|they|the|my|your)\b)/gi, "$1 that ")
    .replace(/\b(wait|waits|waited|waiting) for (?=[a-z])(?!(?:(?:a|an|one|two|three|four|five|six|ten|several|many|some|half|the whole|a few|a long|a short) )?(?:[a-z]+ )?(?:minutes?|hours?|days?|weeks?|months?|years?|seconds?|while|time|long|ever|ages)\b)/gi, (m, v, off, all) => (/\p{Lu}/u.test(all[off + m.length] || "") ? m : `${v} `))
    .replace(/\b(wait|waits|waited|waiting) you\b/gi, "$1 xxsmedu").replace(/\bafter (?=(?:i|you|he|she|it|we|they) [a-z])/gi, (m) => (/^A/.test(m) ? "xxsmeMaŋŋel" : "xxsmemaŋŋel") + " when ")
    // Ystävänpäivä = ustitvuođabeaivi (SIKOR); Happy Father's Day = Buori áhčibeaivvi (oli Ilolaš áhčči beaivi)
    .replace(/\bhappy (valentine|father|mother|women)['’]?s['’]? day\b/gi, (m, x) => `xxsme${m[0] === "H" ? "Buori" : "buori"} xxsme${{ __proto__: null, valentine: "ustitvuođabeaivvi", father: "áhčibeaivvi", mother: "etniidbeaivvi", women: "nissonbeaivvi" }[x.toLowerCase()]}`)
    .replace(/\bvalentine['’]?s day\b/gi, (m, off) => (off < 2 ? "xxsmeUstitvuođabeaivi" : m))
    // caught a salmon = godden luosa (pallon kiinni ottaminen on duostut); She turns five = deavdá vihtta jagi
    .replace(/\b(caught|catch|catches|catching)(?=(?: (?!the ball)[\p{L}'\d]+){0,4}? (?:fish|salmon|trout|perch|pike|char|whitefish|grayling|cod)\b)/giu, (m) => ({ __proto__: null, caught: "killed", catch: "kill", catches: "kills", catching: "killing" })[m.toLowerCase()])
    .replace(/\b(turn|turns|turned) (\d{1,3}|(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:-\w+)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|(?:thir|four|fif|six|seven|eigh|nine)teen)(?: years old)?(?=\s*(?:[.,!?]|$)| (?:on|in|today|tomorrow|yesterday|next|last|this|soon)\b)/gi, (m, v, n) => `${{ __proto__: null, turn: "xxfylle", turns: "xxfyller", turned: "xxfylte" }[v.toLowerCase()]} ${n} years`)
    // talk to / with each other = guhtet guimmiideasetguin, to each other = guimmiidasaset
    .replace(/\b(with|to) each other\b/gi, (m, p, off, all) => { const b = all.slice(0, off), k = /\bwe\b/i.test(b) ? ["met", "met"] : /\byou\b/i.test(b) ? ["ttet", "det"] : ["set", "set"]; return `xxsmeguhtet xxsmeguimmii${/^with$/i.test(p) || /\b(?:talk|speak|spoke|chat)\w*\b/i.test(b) ? `dea${k[0]}guin` : `dasa${k[1]}`}`; })
    // long / strong / my arms = käsivarret (arms oli vearju, aseet)
    .replace(/\b(long|short|strong|thin|my|your|his|her|our|their|both) arms\b/gi, "$1 hands").replace(/\b(is|are|was|were|am|(?:are|were) you|(?:is|was) (?:he|she)) awake(?=\s*(?:[.,!?]|$))/gi, "$1 xxsmegozuid xxsmealde")
    .replace(/\b((?:is|are|was|were) (?:very |so |quite |too )?)fast(?=\s*(?:[.,!?]|$))/gi, "$1quick")
    .replace(/\b(we|you|they|children|people)((?: [a-z]+){1,4}) each other\b/gi, (m, p, mid) => `${p}${mid} xxsmeguhtet xxsmeguimmiidea${/^we$/i.test(p) ? "met" : /^you$/i.test(p) ? "ttet" : "set"}`)
    .replace(/\b(said|say|says) it (?=(?:in|to|again|out|yesterday|today|loudly|quietly)\b)/gi, "$1 xxsmedan ").replace(/\b(starts?|started|begins?|began|begun) to work\b/gi, "$1 to xxarbeide")
    .replace(/\b(hundred|thousand|\d+|two|three|four|five|six|seven|eight|nine|ten|twenty|fifty|many) (?:kroner|kronor|NOK)\b/gi, "$1 crowns")
    .replace(/^(\s*what (?:(?:kind|sort|type) of )?(?!are|is|were|was)[a-z]+) (are|were) (you|they|we) (reading|watching|buying|eating|making|building|writing|learning|looking for|cooking|drinking|playing|selling)(?=\s*\?)/i, (m, a, b, p, v) => `${a} ${/^w/i.test(b) ? "did" : "do"} ${p} ${{ __proto__: null, writing: "write", making: "make" }[v.toLowerCase()] || v.toLowerCase().replace(/ing(?= |$)/, "")}`)
    .replace(/^(\s*)after (work|school) (?=(?:i|you|he|she|we|they) )/i, (m, a, w) => `${a}After the ${w} `)
    .replace(/\bthe two of (us|you|them) (live|lived)\b/gi, (m, p, v) => `xxsme${m[0] === "T" ? "§" : ""}${{ __proto__: null, us: "moai", you: "doai", them: "soai" }[p.toLowerCase()]} xxsme${{ __proto__: null, us: ["orro", "oruime"], you: ["orrubeahtti", "oruide"], them: ["orruba", "oruiga"] }[p.toLowerCase()][/d$/i.test(v) ? 1 : 0]}`)
    .replace(/xxsme§(\p{L})/gu, (m, c) => "xxsme" + c.toUpperCase())
    .replace(/\b(write|writes|wrote|written|writing|approve|approved|approves|take|takes|took|taking|keep|kept) (?:the |a )?minutes\b(?! (?:to|off|for|out|of break))/gi, "$1 xxsmereferáhta")  // kokouksen pöytäkirja
    .replace(/\bthe dishes\b/gi, (m, off, all) => (/\b(wash|washes|washed|washing|do|does|did|dry|dried)\s*$/i.test(all.slice(0, off)) ? "xxsmelihtiid" : m))
    .replace(/\b([Hh]e|[Ss]he|[Ii]|[Ww]e|[Tt]hey|[Yy]ou|[Ii]t|\p{Lu}\p{Ll}+) just (?=(?:came|ate|left|arrived|woke|got|saw|heard|said|called|went|finished|started|read|bought|met|told)\b)/gu, "$1 xxsmeaiddo ")
    .replace(/\bin front of (?=(?:the|my|your|his|her|our|their|a|an) )/gi, "xxforan ")
    .replace(/\b(give|gives|gave|send|sends|sent|show|shows|showed) this to (?=\p{L})/gu, "$1 xxsmedán xxtil ")
    .replace(/\b(want|wants|wanted) (me|you|him|her|us|them) to (?=[a-z])/gi, (m, v, o) => `${v} that ${{ __proto__: null, me: "I", you: "you", him: "he", her: "she", us: "we", them: "they" }[o.toLowerCase()]} `)
    .replace(/\bwhat (?:kind|sort|type) of (?!have|has|do|does|did)(?=[a-z])/gi, (m) => (m[0] === "W" ? "What " : "what "))
    .replace(/\b(give|gives|gave|given|feed|feeds|fed) ((?:the|my|your|our|his|her|their) (?:dogs?|cats?|horses?|cows?|sheep|reindeer|birds?|puppy|puppies)) ((?:a |an |the |some |much |more |a little )?[a-z]+)(?=\s*(?:[.,;!?]|$| (?:and|in|on|today|yesterday|every|now)\b))/gi, "$1 $3 to $2");
  // left the church / Oslo = lähti jostakin (girkus), left grandmother = áhku luhtte; after Máhtte; afraid of Máhtte (B170-068)
  s = s.replace(/\b(left|leaves) (?=(?:the |my |our |his |her |their |your )?(?:church|house|city|town|village|school|shop|store|office|hospital|building|country|meeting|party|hotel|cabin|room)(?:\s*[.!?]*\s*$| (?:yesterday|today|early|late|now|at|before|after)\b))/gi, "$1 from ")
    .replace(/\b(left|leaves) (?=(?:the |my |our |his |her |their |your )?(?:grandmother|grandfather|mother|father|mum|dad|mom|sister|brother|uncle|aunt|wife|husband|friend|friends|teacher|doctor|neighbour|neighbor|son|daughter|parents|family)(?:\s*[.!?]*\s*$| (?:yesterday|today|early|now)\b))/gi, "$1 from ")
    .replace(/\b(left|leaves) (?=(\p{Lu}\p{Ll}+)\s*[.!?]*\s*$)/u, (m, v, x) => (lauseNameId(x) || /^(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day$/.test(x) ? m : `${v} from `))
    .replace(/(?<=[a-z] )after (\p{Lu}\p{Ll}+)(?=\s*[.!?]*\s*$)/u, (m, x) => { const g = lauseNameId(x) && lauseNameForm(x, "Sg+Gen"); return g ? `xxsmemaŋŋel xxsme${g}` : m; })
    .replace(/\bafraid of (\p{Lu}\p{Ll}+)(?!\p{L}|'s)/u, (m, x) => { const g = lauseNameId(x) && lauseNameForm(x, "Sg+Loc"); return g ? `afraid of xxsme${g}` : m; });
  // Testauksen erä 3 (B170-062 – -064)
  s = s.replace(/^(\s*)speak (finnish|norwegian)\b/i, (m, a, l) => `${a}xxsmeHuma xxsme${/^f/i.test(l) ? "suomagiela" : "dárogiela"}`)
    .replace(/\b(find|finds|found|listen to|listens to|listened to|listening to) you(?=\s*(?:[.,!?]|$))/gi, "$1 xxsmedu")
    .replace(/\b((?:buy|bought|buys|drink|drinks|drank|eat|eats|ate|want|wants|wanted|need|needs|needed|have|has|had|get|got|sell|sells|sold|like|likes)\b[^.,;!?]*? (?:and|or)) milk(?=\s*(?:[.,;!?]|$))/gi, "$1 the milk")
    .replace(/\bbefore (me|you|him|her|us|them|\p{Lu}\p{Ll}+)(?=\s*[.!?]*\s*$)/u, (m, x) => { const g = ENL_GEN_PRON[x] || lauseNameId(x) && lauseNameForm(x, "Sg+Gen"); return g ? `before xxsme${g}` : m; })
    .replace(/\b(left|leaves|has left|have left) (me|you|him|her|us|them|\p{Lu}\p{Ll}+)(?=\s*[.!?]*\s*$)/u, (m, v, x) => { const g = ENL_GEN_PRON[x] || lauseNameId(x) && lauseNameForm(x, "Sg+Gen"); return g ? `${v} xxsme${g} xxsmeluhtte` : m; })
    .replace(/\b(woman|man|boy|girl|person|teacher|friend|child|doctor) (?=(?:i|you|he|she|we|they) (?:speak|speaks|spoke|talk|talks|talked|live|lives|lived|work|works|worked|play|plays|played) with\b)/gi, "$1 that ");
  if (/\b(?:come|comes|coming|came|leave|leaves|leaving|go|goes|going|back|return|returns|returning|start|starts|starting|meet|meeting|begins?|will)\b/i.test(s)) s = s.replace(/\bin (a|one|two|three|four|five|six|seven|eight|nine|ten) (minute|hour|day|week|month|year)s?(?=\s*(?:[.,;!?]|$))/gi, (m, n, u) =>
    `xxsme${{ __proto__: null, a: "ovtta", one: "ovtta", two: "guovtti", three: "golmma", four: "njealji", five: "viđa", six: "guđa", seven: "čieža", eight: "gávcci", nine: "ovcci", ten: "logi" }[n.toLowerCase()]} xxsme${{ __proto__: null, minute: "minuhta", hour: "diimmu", day: "beaivvi", week: "vahku", month: "mánu", year: "jagi" }[u.toLowerCase()]} xxsmegeahčen`);
  { const m = /^(\s*)(are|is) not (you|they|we|he|she) ([a-z]+ing)\b/i.exec(s), f = m && enlForms("§" + m[4].toLowerCase()).find((a) => a.pos === "V");  // Aren't you coming? = Itgo don boađe?
    if (f && !/^(going)$/i.test(m[4])) s = s.replace(m[0], `${m[1]}${/^is$/i.test(m[2]) ? "Does" : "Do"} not ${m[3]} ${String(f.base).replace(/^(?:§|nb:)/, "")}`); }
  // my own house = mitt eget hus (iežan viesus), nearest = nærmeste (lagamus): norjan koneen sana, jotta sijapääte tulee (25.12.)
  s = s.replace(/\b((?:my|your|his|her|its|our|their) )own (?!(?:is|are|was|were|and|or|but|in|on|at|to|with|from|for|by|now|today|here|there)\b)(?=[a-z])/gi, "$1xxnegen ").replace(/\bthe (?:nearest|closest)(?=\s*[.!?]?\s*$)/gi, "xxsmelagamus").replace(/\bthe (?:nearest|closest)\b/gi, (m) => (/^T/.test(m) ? "The" : "the") + " xxnnærmeste");
  // at + kellonaika = klokka (The bus leaves at 12.30 = … diibmu 12.30, ei "alde"; yötyö 10.12.)
  s = s.replace(/\bat (?=\d{1,2}(?:[.:]\d{2})?(?:\s*(?:am|pm|a\.m\.|p\.m\.|o'clock))?\b)/gi, "xxklokka ");
  // this afternoon / in the afternoon = i ettermiddag = maŋŋelgaskabeaivvi (Vi ses i ettermiddag = Mii oaidnalit maŋŋelgaskabeaivvi; yötyö 10.12.)
  s = s.replace(/\btomorrow afternoon\b/gi, "tomorrow xxettermiddag").replace(/\b(this|in the) afternoon\b/gi, "xxi xxettermiddag");
  // Lauseen alun keep = käsky (Keep calm = doala, ei substantiivi doallu); keep/hold X closed/shut = doala X gitta (yötyö 10.12.)
  s = s.replace(/^(\s*)(keep|hold) ((?:the |your |my |this |that )?\w+) (closed|shut)\b/i, "$1$2 $3 xxgitta").replace(/^(\s*)keep (?=(the|your|my|his|her|our|their|this|that|these|those|it|them|him|me|us)\b)/i, "$1xxvihold ");  // sanakirjassa doallat = to hold, to keep back
  // tomorrow morning = i morgen tidlig = ihttin iđđes, yesterday evening = i går kveld = ikte eahkes (yötyö 10.12.)
  s = s.replace(/\b(tomorrow|yesterday) (morning|evening)\b/gi, (m, d, t) => `${d} ${/^m/i.test(t) ? (/^y/i.test(d) ? "xxmorges" : "xxtidlig") : "xxkveld"}`);
  // fall asleep = sovne (nohkkat); Never forget = Ale … goassige
  s = s.replace(/\bfalls asleep\b/gi, "xxsovner").replace(/\b(fell|fallen) asleep\b/gi, "xxsovnet").replace(/\bfall asleep\b/gi, "xxsovne");
  s = s.replace(/^(\s*)never (forget|give|leave|let|drink|eat|drive|go|tell|trust|stop|say)\b/i, "$1Do not $2 ever");
  // Why did you not call = Why did not you call (kielto apuverbin viereen; did muuten "mean")
  s = s.replace(/\b(do|does|did|can|could|will|would|should|have|has|had|is|are|was|were) (I|you|he|she|it|we|they) not\b/gi, "$1 not $2");
  s = s.replace(/\bno one\b/gi, (m) => (m[0] === "N" ? "Nobody" : "nobody"));
  // I do not know if he will come = In dieđe boahtágo son (kysyvä sivulause kuten norjan om)
  s = s.replace(/\b(know|knows|knew|wonder|wonders|wondered|ask|asks|asked|asked (?:me|him|her|us|them|you)|unsure|sure|remember|check|checked) (?:if|whether) (?=(?:i|you|he|she|it|we|they)\b)/gi, "$1 xxom ");
  s = s.replace(/\b(please |then |, )?contact (me|you|him|her|us|them)\b/gi, (m, a, b) => `${a || ""}take contact with ${b}`);
  s = s.replace(/\b(take|bring) (?!contact|care|part|place)((?:\w+ ){1,4}?)with (you|me|us|him|her|them)\b(?= *[.!,?]|$)/gi, "$1 along $2").replace(/ +([.,!?])/g, "$1");
  // She called her mother = … iežas eadnái: omistaja on lauseen subjekti (sama persoona), omistettu verbin jälkeen
  s = s.replace(/(^ *|[.!?;,] *|\b(?:and|but|that|because|when|if) )((?:the |a |an |my |your |our )?)(he|she|they|man|father|boy|grandfather|brother|son|uncle|woman|mother|girl|grandmother|sister|daughter|aunt|children|parents|people) ([^.,;:!?]*?)\b(his|her|their) (?!(?:in|on|at|to|with|from|for|by|and|or|but|when|if|because|that|about|again|there|here|today|yesterday|tomorrow|after|before|out|up|down|home|a|an|the|not|very|so|as|into|over)\b)(?=[a-z])/gi, (m, a, b, sb, mid, ps) => {
    const S = sb.toLowerCase(), g = /^(he|man|father|boy|grandfather|brother|son|uncle)$/.test(S) ? "his" : /^(they|children|parents|people)$/.test(S) ? "their" : "her";
    return g !== ps.toLowerCase() || !mid.trim() || /\b(and|that|if|because|when|who|which|but|said|says|think|thinks|thought|is|was|are|were)\b/i.test(mid) ? m : `${a}${b}${sb} ${mid}xxsin `; });
  s = s.replace(/\b(give|gives|gave|send|sends|sent|show|shows|showed|buy|buys|bought|tell|tells|told|read|reads) ((?:xxsin|my|your|our|his|her|their|the) (?:son|daughter|mother|father|brother|sister|grandmother|grandfather|friend|children|teacher|wife|husband|aunt|uncle|neighbour|boy|girl|students)) ((?:a|an|the|some|many|two|three|new|this) [^.,;:!?]+?)(?=[.,;:!?]| (?:when|because|that|if|before|after|and|but)\b| *$)/gi, "$1 $3 to $2");
  s = s.replace(/\b(do|does|did) not have to(?= [a-z])/gi, "$1 not need to");  // don't have to = ii dárbbaš (ei "ii galgga" = ei saa)
  // my glasses = silmälasit, two glasses of water = juomalasit; loud voice = alla; The dog is thirsty = Beatnagis lea goiku
  if (!/\b(wine|beer|drink|drinks|drank|drinking|water|milk|juice|fill|filled|empty|full|wash|washed|pour|poured|clean|dish|dishes|cups?|plates?|kitchen)\b/i.test(s)) s = s.replace(/\b((?:(?:my|your|his|her|their|our|new|reading|wears?|wore|wearing|need|needs|without|with|broke|lost|find|found) (?:new |old |reading |black |red |blue )?))glasses\b(?! of\b)/gi, "$1spectacles");
  s = s.replace(/\bloud (?=voices?\b)/gi, "high ").replace(/\b(voices? (?:is|are|was|were) (?:very |so |too )?)loud\b/gi, "$1high").replace(/\b((?:the|my|your|his|her|our|their) (?:[a-z]+ )?[a-z]+) (is|are|was|were) thirsty\b/gi, (m, n, v) => `${n} ${/^w/i.test(v) ? "had" : "has"} xxtorst`);
  s = s.replace(/\b(needs?|needed|wants?|wanted|have|has|had|likes?|liked|able|continue|continued) to work\b/gi, "$1 to xxarbeide");
  s = s.replace(/\bto book (?=(?:a|an|the|my|our|two|three)\b)/gi, "to order ").replace(/\b(want|wants|wanted|like|likes|need|have|has|going|went|go) to (shop|hunt)\b/gi, (m, v, x) => `${v} to ${/shop/i.test(x) ? "go to the shop" : "xxjakte"}`).replace(/\b(i|we|they|you) hope so\b/gi, "$1 hope that");
  // … so (that) we do not / he would not …: kielto kuuluu sivulauseeseen (Han skyndte seg slik at han ikke …)
  s = s.replace(/([a-z]{2,}) so (?:that )?(i|you|he|she|it|we|they) (do|does|did|would|will|should|can|could|must) (not|never) /gi, "$1 xxslik xxat $2 $3 $4 ");
  s = s.replace(/\b(got|get|gets|getting) married\b(?! to)/gi, (m, g) => (/got/i.test(g) ? "married" : m));
  s = s.replace(/\b(reindeer|people|children|men|women|fish|sheep|those|\w+s) that (?=(?:ran|run|came|come|went|go|live|lived|work|worked|are|were|have|had|can|speak|eat|ate|swim|fly|flew|walk|walked|stand|stood|grow|grew)\b)/gi, "$1 xxsom ");
  s = s.replace(/\bdid (i|you|he|she|we|they) grow up\b/gi, "xxvokste $1 xxopp");
  // have (you) (not/ever/never/already) read/put/cut = partisiippi (Have you read the book = Leatgo don lohkan girjji)
  s = s.replace(/\b(have|has|had|haven't|hasn't|hadn't|'ve)\b((?: (?:i|you|he|she|it|we|they|not|ever|never|already|just|also|always|often))*) (read|put|cut)\b/gi, (m, h, mid, v) => `${h}${mid} xx${{ __proto__: null, read: "lest", put: "satt", cut: "kuttet" }[v.toLowerCase()]}`);
  s = s.replace(/\b(i|we|they|you) hope\b(?! for| to)/gi, "$1 xxhaaper");
  s = s.replace(/\bthe (history|culture|rights|language|languages|music|clothes|traditions) of the (s[aá]mi|saami)( people)?\b/gi, "xxsamenes $1").replace(/\ball (?:of )?(his|her|my|your|our|their) life\b/gi, "the whole life").replace(/\b(?:his|her|my|your|our|their) whole life\b/gi, "the whole life");
  s = s.replace(/\b(help|helps|helped|see|sees|saw|love|loves|loved|call|calls|called|know|knows|knew|miss|missed|meet|met|believe|visit|visited|hear|heard) you\b(?! (?:are|were|will|can|have|had|do|did|would|should|must|may)\b)/gi, "$1 xxdeg");
  // Have Máhtte and Biret come? = boahtán (come/run ovat myös partisiippeja)
  s = s.replace(/\b(have|has|had|haven't|hasn't|hadn't)((?: (?!to\b|a\b|an\b|and i\b)[\p{L}']+){0,5}?) (come|run)\b(?! of\b)/giu, (m, h, mid, v) => (/ (?:to|must|will|can|should|would|could|did|do|does|when|if|and then)(?= |$)/i.test(mid) || / and(?! \p{Lu})/u.test(mid) ? m : `${h}${mid} ${/come/i.test(v) ? "xxkommet" : "xxløpt"}`));
  // I book flights, She books a hotel, He booked = tilata, varata (oli girji, girjjit)
  s = s.replace(/\b(i|we|you|they|will|can|could|must|should|please|to|cannot|not) book (?!(?:is|are|was|were|has|had|about|of|in|on|and|or)\b)(?=[a-z])/gi, "$1 order ").replace(/\b(he|she) books (?=(?:a|an|the|our|my|his|her|their|two|three|[a-z]+s)\b)/gi, "$1 orders ").replace(/^(\s*)book (?=(?:a|an|the|our|my|your|two|three) )/i, "$1order ");
  // whose N = hvem sin N (Whose book is this? = Gean girji lea dát?; yötyö 10.12.)
  s = s.replace(/\bwhose\b/gi, (m) => (m[0] === "W" ? "Xxhvem" : "xxhvem") + " xxsin");
  s = s.replace(/\bname's\b/gi, "name is").replace(/\bat home\b/gi, "xxhjemme").replace(/\b(a little|a bit)\b/gi, "xxlitt").replace(/\bas well\b/gi, "too").replace(/\bwelcome to\b/gi, "xxvelkommen xxtil");
  s = s.replace(/\b(will|shall) be back\b/gi, "$1 come back");
  s = s.replace(/\bit (snowed|rained|was snowing|was raining)\b/gi, (m0, v) => /snow/i.test(v) ? "xxndet xxnsnødde" : "xxndet xxnregnet").replace(/\ball (night|day|week|summer|winter)( long)?\b/gi, (m0, w) => "xxnhele " + ({ __proto__: null, night: "xxnnatta", day: "xxndagen", week: "xxnuka", summer: "xxnsommeren", winter: "xxnvinteren" })[w.toLowerCase()]);
  // Are you going to the shop / to school? = Manatgo don gávpái (verbi puuttui: Don gávpi?); Are you going to eat? = Boratgo don (testaus 26.12.)
  s = s.replace(/^(\s*)(is|are|was|were) (you|he|she|it|we|they|(?:the|my|your|his|her|our|their) \p{L}+) going to (?=(?:the|a|an|my|your|his|her|our|their|this|that|these|those|school|church|work|bed|town)(?!\p{L}))/iu, (m0, b, be, su) => `${b}${/^w/i.test(be) ? "Did" : /^is$/i.test(be) ? "Does" : "Do"} ${su} go to `)
    .replace(/^(\s*)(is|are) (you|he|she|it|we|they) going to (?=\p{Ll}[^?]*\?)/iu, (m0, b, be, su) => `${b}${/^is$/i.test(be) ? "Does" : "Do"} ${su} `);
  // going to + nimi tai paikka = mennä jonnekin, ei futuuri (I am going to Biret = Mun manan Birehii; B170-020)
  s = s.replace(/\b([Aa]m|[Ii]s|[Aa]re|[Ww]as|[Ww]ere) (i|I|you|he|she|it|we|they) going to (?=\p{Lu}\p{Ll})/gu, (m0, be, su) => `${/^w/i.test(be) ? "did" : /^is$/i.test(be) ? "does" : "do"} ${su} go to `)
    .replace(/\b(am|is|are|was|were) going to (?=\p{Lu}\p{Ll})/gu, (m0, be) => ({ __proto__: null, am: "go", are: "go", is: "goes" }[be] || "went") + " to ");
  // Who saw Biret? = kysysana on tekijä ja nimi objekti; Who did Biret see? toisin päin
  ENL_WHO = /^\s*who (?!do\b|does\b|did\b|is\b|are\b|was\b|were\b)/i.test(s);
  // at 9 o'clock = klokka 9 (oli "diimmu diibmu 9"; B170-021)
  s = s.replace(/\b(?:(?:at|xxklokka) )?(\d{1,2}(?:[.:]\d{2})?) o'clock\b/gi, (m0, h, off, all) => (/\b(?:it|time|clock) (?:is|was) $/i.test(all.slice(0, off)) ? m0 : `xxklokka ${h}`));
  // until 10 o'clock = diibmu 10 rádjái, from 8 to 10, until Monday = vuossárgga rádjái, moved to Monday = vuossárgii, until he came = dassážii go (25.12.)
  { const N = "(\\d{1,2}(?:[.:]\\d{2})?)", E = "(?=\\s*(?:[.,;!?]|$|(?:every|on|in|and|today|tomorrow|each)\\b))", D = "(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\\b";
    const wd = { __proto__: null, M: "mandag", Tu: "tirsdag", W: "onsdag", Th: "torsdag", F: "fredag", Sa: "lørdag", Su: "søndag" }, w = (d) => wd[d.slice(0, 2)] || wd[d[0]];
    s = s.replace(new RegExp(`\\bfrom (?:xxklokka )?${N} (?:to|until|till) (?:xxklokka )?${N}${E}`, "gi"), "xxklokka $1 xxrajes xxklokka $2 xxradjai")
      .replace(new RegExp(`\\b(?:until|till|to) xxklokka ${N}(?!\\d)`, "gi"), "xxklokka $1 xxradjai").replace(new RegExp(`\\b(?:until|till) ${N}${E}`, "gi"), "xxklokka $1 xxradjai")
      .replace(new RegExp(`\\b(from ${D} )?(?:[Uu]ntil|[Tt]ill) ${D}`, "g"), (m0, f, d0, d) => (f ? m0 : `xxuwd${w(d)}`))
      .replace(new RegExp(`\\b((?:moved|postponed|changed|delayed|move|postpone|change)(?: [a-z]+){0,3}) (?:to|until|till) ${D}`, "g"), (m0, v, d) => `${v} xxiwd${w(d)}`)
      .replace(/\b(?:until|till) (?=(?:i|you|he|she|it|we|they) [a-z])/gi, "xxdassago ").replace(/\b(?:until|till) (?=(?:the|my|your|his|her|our|their) [a-z]+ (?:is|are|was|were|has|have|had|comes?|came|goes|went|leaves?|left|starts?|started|ends?|ended|opens?|opened|closes?|closed|arrives?|arrived)\b)/gi, "xxdassago ")
      .replace(/\b(?:until|till) (?=(?:the )?(?:evening|night|morning|noon|midnight|summer|winter|spring|autumn|christmas|easter)\b)/gi, "xxgitta until "); }
  s = s.replace(/\b(is|are|was|were|been) (?:postponed|put off) (?:to |until |till )?(?=xx[iu]wd)/gi, "$1 xxutsatt ").replace(/xxutsatt xxuwd/g, "xxutsatt xxiwd");
  // know + henkilön nimi = tuntea
  s = s.replace(/\b(know|knows|knew|known)(?= (\p{Lu}\p{Ll}+))/gu, (m0, k, nm) => (typeof lauseNameId === "function" && lauseNameId(nm) ? { know: "recognise", knows: "recognises", knew: "recognised", known: "recognised" }[k] : m0));
  s = s.replace(/\b(?:am|is|are) (i|you|he|she|it|we|they) going to (\w+)/gi, "will $1 $2");
  s = s.replace(/\bcannot\b/gi, "can not").replace(/\bgonna\b/gi, "going to").replace(/\bwanna\b/gi, "want to");
  s = s.replace(/\b(a lot of|lots of)\b/gi, "much").replace(/\bthank you very much\b/gi, "thanks very much").replace(/\bthank you\b/gi, "thanks");
  s = s.replace(/\bwould (you|he|she|they|we) like (?:some |a |an )?(?=\S)/gi, "do $1 want ").replace(/\bwhere (am|are|is|was|were) (i|you|he|she|it|we|they) from\b/gi, (m0, v, p) => `where ${/^(is|was)$/i.test(v) ? "does" : "do"} ${p} come from`);
  s = s.replace(/\b(go|goes|going|went|gone|come|comes|coming|came|drive|drove|driving|run|ran|walk|walked|walking|fly|flew|flying|move|moves|moved|moving|travel|travels|travelled|travelling|return|returned) back\b/gi, "$1 xxntilbake");
  s = s.replace(/\b(know|knows|knew|known)(?= (him|her|me|them|us|you)\b(?! (are|is|was|were|will|can|have|has|had|do|did|would|should|must)\b))/gi, (m0) => ({ __proto__: null, know: "recognise", knows: "recognises", knew: "recognised", known: "recognised" })[m0.toLowerCase()]);  // Do you know him = Dovdatgo don su
  s = s.replace(/\b(said|told \S+|thought|knew|promised|hoped|believed)( that)? (i|you|he|she|it|we|they) would (?!like\b)/gi, "$1$2 $3 will ");
  // If I had money, I would have bought a car = … de mun livččen oastán biilla (mennyt konditionaali kuten norjan
  // hadde jeg kjøpt; yötesti 11.12.)
  if (/\b(if|unless)\b/i.test(s)) s = s.replace(/\bwould( not)? have (?=[a-z]+\b)/gi, (m0, neg) => `had${neg || ""} `);  // She said that she would come = boahtá
  // Give me the knife = Give the knife to me = Atte niibbi munnje
  s = s.replace(/\b(a|very|most|more) telling (?=[a-z])/gi, "$1 descriptive ");  // a telling example: ainoa adjektiivikäyttö
  s = s.replace(/\b(give|gives|gave|giving|bring|brings|brought|bringing|tell|tells|told|telling|show|shows|showed|showing|send|sends|sent|sending|buy|buys|bought|teach|teaches|taught|hand|hands|handed|pass|lend|lends|lent|read|offer|offers|offered) (me|him|her|us|them)\b (?!(?:that|about|if|what|how|where|when|why|who|to|so|and|but|not)\b)((?:(?! (?:when|because|that|if|before|after|who|which|while|and|but|so)\b)[^,.;:!?])+)/gi, "$1 $3 to $2");
  s = s.replace(/\b(tell|tells|told|telling) (me|him|her|us|them) (that|about)\b/gi, "$1 to $2 $3").replace(/\b(listen|listens|listened|listening) to\b/gi, "$1");  // told him that = muitalii sutnje ahte; listen to me = guldal mu
  s = s.replace(/^(\s*)be (\w+)(?=\s*[.!]?\s*$)/i, "$1xxnvær $2");  // Be careful = Leage várrogas
  s = s.replace(/\b(get|gets|got|getting) (dark|cold|warm|late|light|better|worse|tired|hungry|old|older|bigger|colder|warmer|darker)\b/gi, (m0, v, a) => ({ __proto__: null, get: "become", gets: "becomes", got: "became", getting: "becoming" })[v.toLowerCase()] + " " + a);  // It's getting dark = Šaddá seavdnjat
  s = s.replace(/\b(come|comes|came|coming|go|goes|went|going) in(?=\s*[.!?]?\s*$)/gi, "$1 xxninn");  // May I come in = boahtit sisa
  s = s.replace(/\bsome (water|coffee|tea|milk|bread|food|meat|fish|money|time|snow|wood|sugar|salt|butter|soup|juice|help|rest|sleep|air)\b/gi, "xxlitt $1");  // some water = veaháš čázi
  s = s.replace(/\b(leave|leaves|left|leaving) ((?:a|an|the|my|your|his|her|our|their) \w+|it|them|something) (?=(?:in|on|at|behind|with)\b)/gi, (m0, v, o) => ({ __proto__: null, leave: "abandon", leaves: "abandons", left: "abandoned", leaving: "abandoning" })[v.toLowerCase()] + " " + o + " ");  // I left a bag in the car = guđđen
  s = s.replace(/\b(have|has) got to\b/gi, "must").replace(/\b(get|gets|got) (home|here|there)\b/gi, (m0, v, w) => ({ __proto__: null, get: "come", gets: "comes", got: "came" })[v.toLowerCase()] + " " + w);
  s = s.replace(/(\d),(\d{3})\b/g, "$1 $2").replace(/\b((?:\d[\d ]*|a|an|one|two|three|four|five|six|seven|eight|nine|ten|many|a few|several) (?:years?|days?|weeks?|months?|hours?|minutes?)) ago\b/gi, "xxnfor $1 xxnsiden");  // ten years ago = logi jagi áigi
  // Suunnat: turn left = jorgal gurutbeallái, on the right = olgešbealde
  s = s.replace(/\b(turn|turns|turned|go|goes|went|drive|drives|drove|walk|walks|walked) (left|right)\b/gi, (m0, v, d) => `${v} xxsme${/left/i.test(d) ? "gurut" : "olgeš"}beallái`).replace(/\b(?:on|to) the (left|right)(?: side)?\b/gi, (m0, d) => `xxsme${/left/i.test(d) ? "gurut" : "olgeš"}bealde`);
  s = s.replace(/\bnext to\b/gi, "xxnved xxnsiden xxnav").replace(/\binstead of\b/gi, "xxni xxnstedet xxnfor")
    // in our house: ei "i vår" = tänä keväänä; hiukset vuokta, eläimen karva guolga; come to me = mu lusa; I think my dog is = I think that … (B170-084, -086)
    .replace(/\bin our(?= [a-z])/gi, "xxni xxnvårt").replace(/\blong hair\b/gi, "xxnlangt hair").replace(/\b(have|has|had|with) long (?=[a-z]+s\b)/gi, "$1 xxnlange ")
    .replace(/\bhair\b/gi, (m, o, all) => (/\b(dogs?|cats?|animals?|reindeer|horses?|cows?|sheep|fox(?:es)?|bears?|fur)\b/i.test(all) ? m : "xxnhår"))
    .replace(/\b(come|comes|came|coming) to (me|you|him|her|us|them)(?=\s*(?:[.,!?]|$| (?:tomorrow|today|now|soon|again|on|at|and)\b))/gi, (m, v, p) => `${v} xxsme${{ __proto__: null, me: "mu", you: "du", him: "su", her: "su", us: "min", them: "sin" }[p.toLowerCase()]} xxsmelusa`)
    .replace(/\b(I|you|we|they|he|she) (think|know|believe|hope|say|said|knew|thought|thinks|knows|says|hopes) (?=(?:my|your|his|her|our|their|the) (?:[a-z]+ )?[a-z]+ (?:is|was|are|were|has|had|will|can|comes|came|lives|likes)\b)/gi, "$1 $2 that ");
  // in five minutes (tuleva) = viđa minuhta geahčen
  if (/\b(will|'ll|going to|shall)\b/i.test(s) || /^\s*(?:i'll|we'll)/i.test(s)) s = s.replace(/\bin (\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty) (minutes?|hours?|days?|weeks?|months?|years?)\b/gi, (m0, n, u) => `xxnom ${n} xxn${({ __proto__: null, minute: "minutt", minutes: "minutter", hour: "time", hours: "timer", day: "dag", days: "dager", week: "uke", weeks: "uker", month: "måned", months: "måneder", year: "år", years: "år" })[u.toLowerCase()]}`);
  // Viikonpäivät: on Saturday = lávvardaga, on Saturdays = lávvardagaid (generaattorin muodot)
  // Virkkeen alun On (On Saturdays the library is closed; yötyö 10.12.)
  // Since you are here, we can eat: preesensin kanssa since = because (danin go), ei dan rájes go
  s = s.replace(/(^\s*|, | )since (?=(?:(?:i|you|we|they|he|she|it|there)(?:'m|'re|'s|’m|’re|’s)|(?:i|you|we|they|he|she|it|there|this|that|(?:the|my|your|our|his|her|their) \p{L}+|\p{Lu}\p{L}+) (?:am|is|are|can|cannot|can't|must|will|want|wants|need|needs|know|knows|live|lives|do not|does not|don't|doesn't|have (?:to|a|an|no)|has (?:to|a|an|no)))(?!\p{L}))/giu, (m, a) => a + (/S/.test(m) ? "Because " : "because "));
  if (typeof sinceSme === "function") s = sinceSme(s, true);
  s = s.replace(/\b(?:[Oo]n )?(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)(s)?\b/g, (m0, d, pl) => {
    const lem = { __proto__: null, Monday: "vuossárga", Tuesday: "maŋŋebárga", Wednesday: "gaskavahkku", Thursday: "duorastat", Friday: "bearjadat", Saturday: "lávvordat", Sunday: "sotnabeaivi" }[d];
    let id = null; try { id = all("SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = 'N' LIMIT 1", [lem])[0]?.id; } catch (e) { /* ei taulua */ }
    // Generaattori antaa a-asun (lávvardaga); kaikki suunnat käyttävät o-asua kuten suomesta ja norjasta (käyttäjä 11.12.:
    // molemmat oikein, valitaan o)
    const f = id && nblForm(id, pl ? "Pl+Acc" : "Sg+Acc")?.replace(/^lávvardag/, "lávvordag");
    return f && /^on /i.test(m0) ? "xxsme" + f : m0;
  });
  // On Monday morning = Vuossárgga iđđes (oli "Vuossárgga iđit"; testaus 26.12.)
  s = s.replace(/(?<![\p{L}\p{N}])(xxsme(?:vuossárgga|maŋŋebárgga|gaskavahku|duorastaga|bearjadaga|lávvordaga|sotnabeaivvi)) (morning|evening|afternoon|night)(?!\p{L})/giu, (m, d, p) => `${d} xxsme${{ __proto__: null, morning: "iđđes", evening: "eahkes", afternoon: "maŋŋelgaskabeaivvi", night: "ihkku" }[p.toLowerCase()]}`);
  // Next Friday I will go = Boahtte bearjadaga mun manan (oli perusmuoto bearjadat; testaus 26.12.). Next Friday is a holiday = tekijä, ei muutosta
  s = s.replace(/(\p{L}+ )?\b(next|last|this|every) (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b(?! (?:is|was|will be|isn't|wasn't)\b|')/giu, (m0, pre, q, d, at, all0) => {
    if (/^(until|till|before|after|since|from|by|for|to|about|of|and|or|the) $/i.test(pre || "")) return m0;
    // The meeting is next Tuesday = Čoahkkin lea boahtte maŋŋebárgga; It was last Friday jää perusmuotoon
    if (/^(is|was) $/i.test(pre || "") && !/^\s*(the|my|your|his|her|our|their) (?!day|date)\p{L}+ $/iu.test(all0.slice(0, at))) return m0;
    const f = { __proto__: null, monday: "vuossárgga", tuesday: "maŋŋebárgga", wednesday: "gaskavahku", thursday: "duorastaga", friday: "bearjadaga", saturday: "lávvordaga", sunday: "sotnabeaivvi" }[d.toLowerCase()];
    const x = { __proto__: null, next: "boahtte", last: "mannan", this: "dán", every: "juohke" }[q.toLowerCase()], on = /^on $/i.test(pre || "");
    return `${on ? "" : pre || ""}xxsme${x} xxsme${f}`;
  });
  s = s.replace(/\b(go|goes|went|going|gone) (fishing|hunting|skiing|swimming|berry picking)\b/gi, (m0, v, g) => `${v} to ${({ __proto__: null, fishing: "fish", hunting: "hunt", skiing: "ski", swimming: "swim", "berry picking": "pick berries" })[g.toLowerCase()]}`);
  // on the second floor = nuppi etášas (floor = láhtti 'lattia'), out of order = eahpeortnegis, elevator = heis (heaisa); yötyö 10.12.
  { const ORD = { __proto__: null, first: 1, "1st": 1, second: 2, "2nd": 2, third: 3, "3rd": 3, fourth: 4, "4th": 4, fifth: 5, "5th": 5 };
    s = s.replace(/\b(on|to|up to|down to) the (first|1st|second|2nd|third|3rd|fourth|4th|fifth|5th) floor\b/gi, (m0, p, o) => `xxsme${["", "vuosttaš", "nuppi", "goalmmát", "njealját", "viđát"][ORD[o.toLowerCase()]]} xxsmeetáš${/to/i.test(p) ? "ii" : "as"}`)
      .replace(/\bout of order\b/gi, "xxsmeeahpeortnegis").replace(/\b(elevators?|lifts?)\b(?= (?:is|are|was|were)\b)/gi, (m0) => (/^[EL]/.test(m0) ? "Xxnheisen" : "xxnheisen")); }
  // be open = rabas (aukiolo; sanakirja rabas = open; ennen almmus 'julkinen'; yötyö 10.12.)
  // Is the shop open? = Leago gávpi rabas? (oli rahpat 'avata')
  s = s.replace(/^(\s*(?:why |when |where )?(?:is|are|was|were)(?:n['’]t)?(?: not)? (?:(?:the|my|your|his|her|our|their|this|that) (?:[a-z]+ )?[a-z]+|it|they|you)(?: not| still| already| now)*) open(?=\s*[?.]|\s*$| (?:today|tomorrow|now|yet|on|at|in|until|after|every|all)\b)/i, "$1 xxsmerabas");
  s = s.replace(/\b(is|are|was|were|be|been|'s|'re|stays?|stayed|remains?|remained) open\b(?! (?:to|for) (?:the )?public)/gi, "$1 xxsmerabas");
  s = s.replace(/\b(?:the )?s[aá]a?mi national day\b/gi, "xxsmesámi xxsmeálbmotbeaivi");
  s = s.replace(/\b(think|hope|believe|guess) so\b/gi, "$1 xxsmenu").replace(/\b(many|several|two|three|four|five|six|seven|eight|nine|ten|\d+) (reindeer|sheep|deer)\b/gi, "$1 $2s");
  // Päiväys kuten norjassa (12. mai = miessemánu 12. beaivvi): on 12 May, May 12, the 12th of May (B170-019, 25.12.)
  s = s.replace(/(?<![\p{L}\d.,:])(?:[Oo]n )?(?:[Tt]he )?(3[01]|[12]\d|0?[1-9])(?:st|nd|rd|th)?(?: of)? (January|February|March|April|May|June|July|August|September|October|November|December)(?!\p{L})/gu, "$1. $2")
    .replace(/(?<![\p{L}\d.,:])(?<!\b[Ii]n )(?<!\d\. )(?:[Oo]n )?(January|February|March|April|May|June|July|August|September|October|November|December) (?:the )?(3[01]|[12]\d|0?[1-9])(?:st|nd|rd|th)?(?![\p{L}\d]|[.:,]\d)(?:,(?= \d{4}(?!\d)))?/gu, "$2. $1");
  // Kuukaudet isolla (in May = miessemánus; may = modaaliverbi)
  s = s.replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/g, (m0, mo, off, all) => m0 === "May" && /^\s*$/.test(all.slice(0, off)) && /^ (?:I|you|he|she|we|they|it)\b/.test(all.slice(off + 3)) ? m0 : "xxn" + ({ __proto__: null, January: "januar", February: "februar", March: "mars", April: "april", May: "mai", June: "juni", July: "juli", August: "august", September: "september", October: "oktober", November: "november", December: "desember" })[m0]);
  // Tiheysadverbi verbin jälkeen (I never eat meat = Jeg spiser aldri kjøtt)
  s = s.replace(/\b(i|you|he|she|it|we|they) (never|always|often|sometimes|usually|seldom|rarely|still|already|also) (?!(?:am|is|are|was|were|have|has|had|will|would|can|could|should|must|do|does|did|not|xx\S*)\b)([a-z]+)\b(?! (?:up|down|out|off|away|back|on)\b)/gi, "$1 $3 $2");
  s = s.replace(/\b(any ?more|any longer)\b/gi, "xxnlenger").replace(/\b(?:for )?a long time\b/gi, "xxnlenge").replace(/\b(around|about|approximately) (?=\d)/gi, "xxnomtrent ");
  s = s.replace(/\b(?:the )?s[aá]a?mi(?= (live|lived|are|were|have|had|say|said|speak|spoke|people)\b)/gi, "xxnsamene").replace(/\bsámi people\b/gi, "xxnsamene");  // The Sami live = Sápmelaččat orrot
  s = s.replace(/\bas (\w+) as\b/gi, "$1 as");  // as strong as a bear = gievra dego guovža
  s = s.replace(/\b(reindeer|sheep|deer)(?= (are|were|have|eat|ate|run|ran|live)\b)/gi, "$1s");  // The reindeer are = Bohccot leat
  s = s.replace(/\b(have|has|had)( not| never)? had\b/gi, "$1$2 xxnhatt");  // has had a dog = lea leamaš beana
  s = s.replace(/\b(have|has) to\b/gi, "must").replace(/\bhad to\b/gi, "xxmaatte");
  // Saamelaistermit norjaksi (Sámi Parliament = sametinget = Sámediggi)
  for (const [en, nb] of Object.entries(ENL_NB_TERMS).sort((a, b) => b[0].length - a[0].length)) s = s.replace(new RegExp(`(^|[\\s(])(?:the )?${en.replace(/ /g, "\\s+")}(?=[\\s,.;:!?)]|$)`, "giu"), (m0, pre) => `${pre}xxn${nb}`);
  // in Sámi = på samisk (sámegillii); I'm sorry lauseen sisällä
  s = s.replace(/\bin (sámi|sami|saami|english|norwegian|finnish|swedish|north sámi|north sami|(?:inari|lule|south|skolt) (?:sámi|sami|saami))\b/gi, "xxnpå $1").replace(/\b(i am|i'm) sorry\b/gi, "xxnunnskyld");
  // please pois, too + adjektiivi = altfor, fast = fort, o'clock, look for = search, have been V-ing = have V-ed
  // Lopun ", please" = ", giitu" kuten suomen kiitos ja norjan takk (Two coffees, please = Guokte gáfe, giitu; yötyö 10.12.)
  s = s.replace(/,\s*please\s*([.!]*)\s*$/i, ", thanks$1");
  s = s.replace(/,?\s*\bplease\b,?/gi, " ").replace(/\btoo (\w+)/gi, (m0, a) => (enlHas(a.toLowerCase(), "A") ? `xxnaltfor ${a}` : m0))
    // way = road (geaidnu) reitin merkityksessä: long way, the way home/to, know/find/show the way, on the way (ennen vuohki 'tapa'; yötyö 10.12.)
    .replace(/\b(long|short) way\b/gi, "$1 road").replace(/\bthe way (?=(home|to|back|there|here|out|in)\b)/gi, "the road ")
    .replace(/\b(know|knows|knew|find|finds|found|show|shows|showed|lose|loses|lost|ask|asked) the way\b/gi, "$1 the road").replace(/\bon the way\b/gi, "on the road")
    // pretty/quite + adjektiivi = ganske = oalle (pretty good = oalle buorre, ei "čáppat buorre"; yötyö 10.12.)
    .replace(/\b(pretty|quite|fairly|rather) (\w+)/gi, (m0, q, a) => (enlHas(a.toLowerCase(), "A") && !/^(a|an|the|some|many|much|well)$/i.test(a) ? `xxnganske ${a}` : m0)).replace(/\bit is (\w+) o'clock\b/gi, "xxnklokka xxner $1").replace(/\b(\w+) o'clock\b/gi, "xxnklokka $1");
  s = s.replace(/\blook(s|ed|ing)? for\b/gi, (m0, e) => "search" + (e === "s" ? "es" : e || "")).replace(/\b(have|has|had) been (\w+)ing\b/gi, (m0, h, st) => { const f = enlForms("§" + st.toLowerCase() + "ing").filter((a) => a.pos === "V"); return f.length ? `${h} ${enlVerbForm(f[0].base, true)}` : m0; });
  s = s.replace(/\bfor (an|a|one) (hour|day|week|month|year|minute)\b/gi, "xxnen $2");
  // Kielteinen käsky: Don't go! = ikke gå
  // (Do you not understand? = Itgo ádde: do not you … on kysymys, ei käsky)
  s = s.replace(/^(\s*)do not (?!(?:you|they|we|i)\b[^?]*\?)(\w+)/i, "$1not $2");
  // I have neither a car nor a bike = har verken bil eller sykkel = Mus ii leat biila iige sihkkel
  s = s.replace(/(\w+ )neither ([^,.;:!?]+?) nor (?=\w)/gi, "$1xxnverken $2 xxneller ");
  // Do not eat or drink here = Ale bora dahje juga: kielteisen käskyn toinen verbi (ei coffee or milk)
  s = s.replace(/^(\s*(?:please,? )?not (\w+) or )(\w+)\b/i, (m0, a, v, w) => (enlHas(w.toLowerCase(), "V") ? `${a}xxvm${w}` : m0));
  // Sama sivulauseen jäljessä: If you are tired, do not drive = Jus …, ale vuoje (tekijä puuttuu, joten käsky, ei "ii vuoje")
  s = s.replace(/^(\s*(?:if|when|before|after|while|because|since|until|unless)\b[^,]*,\s*(?:please,? )?)do not (?=\w+)/i, "$1not ");
  // Käsky lauseen keskellä: It is raining, do not go out; Children, do not run; Come here, but do not run; If …, call me; Take the book and read
  if (!/\?\s*$/.test(s)) {
    s = s.replace(/^(\s*(?:please,? )?)be (quiet|silent)\b/i, "$1xxsmeLeage xxsmejaska").replace(/^(\s*(?:please,? )?)be careful\b/i, "$1xxsmeLeage xxsmevárrogas");
    s = s.replace(/^((?:(?!\b(?:who|which|that)\b)[^,])*,\s*(?:please,? )?)do not (?=\w+)/i, "$1not ");
    s = s.replace(new RegExp(`^(\\s*(?:if|when|before|after|while|because|since|until|unless)\\b[^,]*,\\s*(?:please,? |then )?)(${ENL_CMD})\\b(?! (?:is|are|was|were|will|can|has|had|have|must|should|would|could|may)\\b)`, "i"), "$1xxvm$2");
    if (new RegExp(`^\\s*(?:please,? )?(?:not )?(?:xxsmeLeage|${ENL_CMD})\\b(?! (?:is|are|was|were|will|can|has|had|have|must|should|would|could|may)\\b)`, "i").test(s)) {
      s = s.replace(/(,? (?:and|but|so) )(?:please )?do not (?=\w+)/gi, "$1not ")
        .replace(new RegExp(`( and )(${ENL_CMD})\\b(?! (?:is|are|was|were|will|can|has|had|have|must|should|would|could|may)\\b)`, "gi"), "$1xxvm$2");
    }
  }
  // how + adjektiivi = hvor (How old = Man boaris)
  const HOW = { __proto__: null, old: "xxngammel", much: "xxnmye", many: "xxnmange", long: "xxnlenge", far: "xxnlangt", big: "xxnstor", often: "xxnofte", tall: "xxnhøy", large: "xxnstor", small: "xxnliten", deep: "xxndyp", high: "xxnhøy", cold: "xxnkaldt", warm: "xxnvarmt" };
  s = s.replace(/\bhow much (does|do|did|is) (it|this|that) cost\b/gi, "xxhvor xxnmye xxnkoster xxdet");
  s = s.replace(/\bhow (old|much|many|long|far|big|often|tall|large|small|deep|high|cold|warm)\b/gi, (m0, a) => `xxhvor ${HOW[a.toLowerCase()]}`);
  // been to = been in; ajattelu/sanominen ilman that-sanaa
  s = s.replace(/\bbeen to\b/gi, "been in").replace(/\b(think|thinks|thought|believe|believes|believed|know|knows|knew|hope|hopes|hoped|say|says|said|guess|feel|felt) (i|you|he|she|it|we|they) /gi, "$1 that $2 ");
  // was/were + partisiippi = tapahtumapassiivi (was sent = ble sendt = sáddejuvvui)
  s = s.replace(/\b(was|were) (\w+(?:ed|en|t))\b/gi, (m0, be, v) => { const f = enlForms("§" + v.toLowerCase()); return f.some((a) => a.pos === "V" && a.cell === "PrfPrc") && !f.some((a) => a.pos === "A") ? `xxble ${v}` : m0; });
  // for + luku + aika = kesto (for ten years = logi jagi)
  s = s.replace(/\bfor ((?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|many|several|a few) (?:years?|days?|weeks?|months?|hours?|minutes?))\b/gi, "$1");
  // on time = áiggil (ei áiggis)
  s = s.replace(/\b(?:just )?(?:on|in) time(?= *(?:[.,!?]|$|for\b))/gi, "xxsmeáiggil");
  // of course = dieđusge (oli Kurssas mun boađán); the house in which I live = the house where I live (oli maid)
  s = s.replace(/^([^.!?]*?\b(?:do|does|did|is|are|was|were|will|would|can|could|have|has|had)(?: not|n['’]t)) of course\b/i, "of course $1")
    .replace(/\bof course\b(?! (?:work|materials?|contents?|fees?|literature|books?|certificates?)\b)/gi, (m0) => (/^O/.test(m0) ? "Xxsmedieđusge" : "xxsmedieđusge"))
    .replace(/(?<=\b(?:year|month|week|day|time|period|century|summer|winter|spring|autumn)s? )in which(?= )/gi, "when")
    .replace(/(?<=[a-z] )in which(?= (?:i|you|he|she|it|we|they|the|my|your|his|her|our|their|there|people)\b)/gi, "where").replace(/(?<=[a-z] )in which (were|was|are|is)\b/gi, "where there $1");
  // can I have = kan jeg få; would like = want; let's go
  // go out = mennä ulos (mannat olggos), ei tulen sammuminen (čáskat); vain ihmissubjektilla (testi 11.12.: we would not have
  // gone out = de mis ii livčče čáskat). had/have not come: partisiippi kuten norjan kommet (ennen omistuslause "Mis ii lean boahtit")
  // fire = dolla, ei norjan fire (neljä; testi 11.12.: The fire went out = Njealjis čáskkai)
  s = s.replace(/\b([Ff])ires?\b(?! (?:alarm|brigade|fighter|station|truck|engine)s?\b)/g, (m0, f) => (/s$/i.test(m0) ? (f === "F" ? "Dollas" : "dollas") : f === "F" ? "Xxnild" : "xxnild"))
    .replace(/\b([Ss])ins\b/g, (m0, f) => (f === "S" ? "Suddus" : "suddus"));  // ei norjan sin (iežas)
  s = s.replace(/\b(i|you|he|she|we|they)\b((?: \S+){0,3}? (?:go|goes|went|gone|going)) out\b/gi, "$1$2 xxnut")
    .replace(/\b(had|has|have)( not|n't)? come\b/gi, (m0, h, n) => `${h}${n || ""} xxnkommet`);
  s = s.replace(/\b(can|could|may) (i|we) have\b/gi, "$1 $2 xxnfå").replace(/\bwould like\b/gi, "want").replace(/^\s*let's go\b/i, "xxnla xxnoss xxngå");
  // there is no X = det er ikke X; is there = er det; will be + partisiippi = blir
  // There are no reindeer here = Dáppe eai leat bohccot: paikka ensin kuten myöntölauseessa ja norjassa
  s = s.replace(/\b(there (?:are|were) no )(reindeer|sheep|deer|fish)\b/gi, (m0, a, n) => `${a}${n === "fish" ? n : n + "s"}`)
    .replace(/^(\s*)there (is|are|was|were) (?:no|not any) ([^,.;:!?]+?) (here|(?:in|on|at|under|behind|near) [^,.;:!?]+?)(\s*[.!]?\s*)$/i, (m0, sp, v, x, loc, end) => (/\b(that|who|which|when|if|more|one|to|for)\b/i.test(x) ? m0 : `${sp}${loc} ${v} not ${x}${end}`));
  s = s.replace(/\bthere (is|are|was|were) no\b/gi, (m0, v) => `xxdet ${v} not`).replace(/^(\s*)(is|are|was|were) there\b/i, "$1$2 xxdet");
  s = s.replace(/\bwill be (\w+(?:ed|en|t))\b/gi, (m0, v) => (enlForms("§" + v.toLowerCase()).some((a) => a.pos === "V" && a.cell === "PrfPrc") ? `xxnblir ${v}` : m0));
  // My brother is called Aslak / Our dog's name is Runne = the name of …; What is your dog called? (25.12.)
  s = s.replace(/^(\s*)what (?:is|'s) ((?:my|your|his|her|our|their|the) \w+) called\b/i, "$1what is the name of $2")
    .replace(/^(\s*)what (?:is|'s) ((?:my|your|his|her|our|their|the) \w+)'s name\b/i, "$1what is the name of $2")
    .replace(/^(\s*)((?:my|your|his|her|our|their|the) \w+) is called (?=\p{Lu})/iu, "$1the name of $2 is ")
    .replace(/^(\s*)((?:my|your|his|her|our|their|the) \w+)'s name is (?=\p{Lu})/iu, "$1the name of $2 is ");
  // was born = ble født
  s = s.replace(/\b(was|were) (you|he|she|i|it|we|they) born\b/gi, "$2 xxble xxfodt");  // When were you born = Goas don riegádit
  s = s.replace(/\b(am|is|are|was|were) born\b/gi, "xxble xxfodt");
  // Kysymykset do-apuverbillä: Do you speak? = speak you?; Where do you live? = where live you?
  s = s.replace(/^(\s*)(what|where|when|why|how|who|which|xxhvor \w+)((?: \w+)?) (do|does|did) (not )?((?:(?:the|a|an|my|your|his|her|our|their|this|that) )?[\p{L}\w]+) (\w+)/iu, (m0, sp, q, q2, d, neg, subj, v) => `${sp}${q}${q2} ${enlVerbForm(v, /did/i.test(d))} ${subj}${neg ? " not" : ""}`);
  s = s.replace(/^(\s*)([Dd]o|[Dd]oes|[Dd]id) (not )?(\p{Lu}\p{Ll}+ and \p{Lu}\p{Ll}+) (\w+)/u, (m0, sp, d, neg, subj, v) => `${sp}${enlVerbForm(v, /did/i.test(d))} ${subj}${neg ? " not" : ""}`);  // Did Máhtte and Biret come?
  s = s.replace(/^(\s*)(do|does|did) (not )?((?:(?:the|a|an|my|your|his|her|our|their|this|that) )?[\p{L}\w]+) (\w+)/iu, (m0, sp, d, neg, subj, v) => `${sp}${enlVerbForm(v, /did/i.test(d))} ${subj}${neg ? " not" : ""}`);
  // Kielto do-apuverbillä: I do not know = I know not (norjan järjestys: vet ikke)
  s = s.replace(/\b(do|does|did) not (\w+)/gi, (m0, d, v) => `${enlVerbForm(v, /did/i.test(d))} not`);
  // Kysymys: What are we going to eat? = what eat we; are asleep = sleep (25.12.)
  s = s.replace(/^(\s*(?:what|where|when|why|how|who)\s+)(am|is|are) (i|you|he|she|it|we|they) going to (?!(?:the|a|an|my|your|his|her|our|their|this|that|school|church|work|bed|town)\b)(\w+)/i, (m, q, be, su, v) => `${q}${/^(he|she|it)$/i.test(su) ? enlVerbForm(v, false) : v} ${su}`);
  s = s.replace(/\b(am|is|are|was|were) ((?:not |already |still |now )*)asleep\b/gi, (m, be, x) => `${x}${/was|were/i.test(be) ? "slept" : /is/i.test(be) ? "sleeps" : "sleep"}`);
  // Käänteinen progressiivi kysymyksessä: When are you going back? = when go you back?
  s = s.replace(/^(\s*(?:what|where|when|why|how|who|which)?\s*)(am|is|are|was|were) (\w+) (\w+)ing\b(?! bags?\b)/i, (m0, q, be, subj, st) => { const forms = enlForms("§" + st.toLowerCase() + "ing").filter((a) => a.pos === "V"); return forms.length ? `${q}${enlVerbForm(forms[0].base, /was|were/i.test(be))} ${subj}` : m0; });
  // Progressiivi ja going to: am reading = read, was reading = read (preteriti)
  s = s.replace(/\b(am|is|are) going to (?=(?:the|a|an|my|your|his|her|our|their|this|that|these|those|school|church|work|bed|town)\b)/gi, (m, be) => (/is/i.test(be) ? "goes to " : "go to ")).replace(/\b(am|is|are) going to (\w+)/gi, "$2").replace(/\b(was|were) going to (\w+)/gi, "xxskulle $2");
  s = s.replace(/\bat (?=(?:a|the|my|your|his|her|our|their) table\b)/gi, "xxnved ").replace(/\bin order to\b/gi, "to").replace(/^excuse me\b/i, "Sorry").replace(/\b(?:on|to) the board\b/gi, "on the blackboard").replace(/\b(sun) (sets|set|is setting)\b/gi, (m0, a, v) => `${a} ${v === "set" ? "descended" : "descends"}`).replace(/\bin (?:the )?winter\b/gi, "xxsmedálvet").replace(/\bin (?:the )?summer\b/gi, "xxsmegeassit").replace(/\bin (?:the )?(?:autumn|fall)\b/gi, "xxsmečakčat").replace(/\bin (?:the )?spring\b/gi, "xxsmegiđđat");
  s = s.replace(/\b(play\w*) cards\b/gi, "$1 xxsmekoarttaid");  // spellet koarttaid (ei kárra = karsta; 25.12.)
  s = s.replace(/\blies (?=(?:on|in|under|at|by|next|near|behind|here|there|between)\b)/gi, "is ").replace(/\blying (?=(?:on|in|under|at|by|next|near|behind|here|there|between)\b)/gi, "").replace(/\b(point|points|pointed|pointing) at\b/gi, "$1 to");
  s = s.replace(/\b(more slowly|(?<!\b(?:is|are|am|was|were) )slower)(?=(?:,? please)?[.,!?\s]*$)/gi, "xxnsaktere").replace(/(?<!\b(?:is|are|am|was|were) )\b(faster|quicker|more quickly)(?=[.!?]*\s*$)/gi, "xxnfortere").replace(/\bmore slowly\b/gi, "slower").replace(/\b(quicker|more quickly)\b/gi, "faster").replace(/\b(cup|glass|bottle|bag|piece|kilo|litre) of (?=(?:coffee|tea|water|milk|juice|beer|wine|bread|cake|meat|cheese|sugar)\b)/gi, "$1 ");
  s = s.replace(/\b(am|is|are|was|were) (already|still|now|just|always|also) (\w+)ing\b/gi, (m0, be, adv, st) => (enlForms("§" + st.toLowerCase() + "ing").some((a) => a.pos === "V") ? `${be} ${st}ing ${adv}` : m0));
  s = s.replace(/\b(am|is|are|was|were) (not )?(\w+)ing\b/gi, (m0, be, neg, st) => {
    const ing = st.toLowerCase() + "ing";
    const forms = enlForms("§" + ing).filter((a) => a.pos === "V");
    if (!forms.length) return m0;
    return `${enlVerbForm(forms[0].base, /was|were/i.test(be))}${neg ? " not" : ""}`;
  });
  // will + verbi = preesens (tulevaisuus): will not go = go not
  s = s.replace(/\bwill (not )?(\w+)/gi, (m0, neg, v) => (ENL_FW[v.toLowerCase()] === "være" ? `is${neg ? " not" : ""}` : `${v}${neg ? " not" : ""}`));
  // to + verbi = å, muuten til
  s = s.replace(/\bto (\w+)/gi, (m0, w) => (enlHas(w.toLowerCase(), "V") && !/^(school|work|bed|church|town|sea|the|a|an|my|your|his|her|our|their|me|him|us|them|you)$/i.test(w) ? `xxinf ${w}` : `xxtil ${w}`));
  // there is/are = det er
  // There are many lakes in Finnmark = In Finnmark are many lakes = Finnmárkkus leat ollu jávrrit
  s = s.replace(/^(\s*)there (is|are|was|were) ((?:(?!\b(?:in|on|at|under|behind|near)\b)[^,.;:!?])+?) ((?:in|on|at|under|behind|near) [^,.;:!?]+?)(\s*[.!]?\s*)$/i, (m0, sp, v, x, loc, end) => /\b(not|no|that|who|which|when|if)\b/i.test(x) ? m0 : `${sp}${loc} ${v} ${x}${end}`);
  s = s.replace(/^(\s*)there (is|are|was|were) ((?:a|an|some|many|two|three|\w+)(?: [^,.;:!?]+?)?) here(\s*[.!]?\s*)$/i, (m0, sp, v, x, end) => /\b(not|no)\b/i.test(x) ? m0 : `${sp}here ${v} ${x}${end}`);  // There is a shop here = Dáppe lea buvda
  s = s.replace(/\bthere (is|are|was|were)\b/gi, "xxdet $1");
  // Partikkeliverbit taivutettuina (got up = lihkkii, wakes up): sanakirjan perusmuodon mukaan
  s = s.replace(/\b(?:xxvb)?([a-z]+) (up|down|out|off|away)\b/gi, (m0, v, p) => {
    const lv = v.toLowerCase(), pl = p.toLowerCase();
    const irr = ENL_IRR[lv];
    let b = lv, cell = "";
    if (irr && irr[0] !== lv) { b = irr[0]; cell = /Prt/.test(irr[1]) ? "prt" : ""; }
    else if (/ing$/.test(lv)) { b = [lv.slice(0, -3), lv.slice(0, -3) + "e", lv.replace(/([b-df-hj-np-tv-z])\1ing$/, "$1")].find((x) => (enlIndex().get(x + " " + pl) || []).length) || ""; cell = "ing"; }
    else if (/ed$/.test(lv)) { b = [lv.slice(0, -2), lv.slice(0, -1), lv.replace(/ied$/, "y")].find((x) => (enlIndex().get(x + " " + pl) || []).length) || ""; cell = "prt"; }
    else if (/[^s]s$/.test(lv) && !(enlIndex().get(lv + " " + pl) || []).length) { b = [lv.slice(0, -1), lv.replace(/ies$/, "y"), lv.replace(/es$/, "")].find((x) => (enlIndex().get(x + " " + pl) || []).length) || ""; cell = "prs"; }
    if (!b || !(enlIndex().get(b + " " + pl) || []).length || !enlCandidates(b + " " + pl, "V").length) return m0;
    return `${b}-${pl}` + (cell ? "-xx" + cell : "");
  });
  // Sanakirjan monisanaiset ilmaukset yhdeksi sanaksi (Sámi Parliament = Sámediggi, reindeer herding = boazodoallu)
  { const idx = enlIndex(), d = enlDict();
    const words = s.trim().split(/\s+/);
    for (let n = 3; n >= 2; n--) for (let i = 0; i + n <= words.length; i++) {
      const seg = words.slice(i, i + n), key = seg.map((x) => x.toLowerCase().replace(/[^\p{L}'-]/gu, "")).join(" ");
      if (seg.slice(0, -1).some((x) => /[,.;:!?]$/.test(x)) || seg.some((x) => /^xx/.test(x) || ENL_FW[x.toLowerCase().replace(/[^\p{L}']/gu, "")] !== undefined)) continue;
      if (/^(the|a|an|to|of|in|on|at|and|or|is|are|was|were|i|you|he|she|it|we|they) /.test(key) || / (the|a|an|of|to|and|or|in|that|this|these|those)$/.test(key)) continue;
      const dd = d[`${key}|noun`] || d[`${key}|verb`];
      if (((idx.get(key) || []).length || (dd && (dd.se || dd.nb)) || ENL_PREF[key]) && enlCandidates(key, null).length || / bags$/.test(key) && ENL_PREF[key.slice(0, -1)] || enlPluralPhrase(key)) { const tail = (seg[n - 1].match(/[,.;:!?]+$/) || [""])[0]; words.splice(i, n, seg.map((x) => x.replace(/[,.;:!?]+$/, "")).join("-") + tail); }
    }
    s = " " + words.join(" ") + " "; }
  // that/who/which/no/her yhteyden mukaan
  const W = s.split(/(\s+)/);
  const word = (k) => (W[k] || "").replace(/[^\p{L}']/gu, "").toLowerCase();
  for (let k = 0; k < W.length; k += 2) {
    const w = word(k), pv = word(k - 2), nx = word(k + 2);
    if (!w) continue;
    const nxN = nx && (enlHas(nx, "N") || enlHas(nx, "A") || /^(children|men|women|feet|teeth|people|mice|wives|knives|lives|shoes|own|\w+-in-law|grandchildren|parents|grandparents)$/.test(nx)) && !ENL_FW[nx];  // her children = hennes barn (25.12.)
    const pvN = pv && enlHas(pv, "N") && !ENL_FW[pv];
    const keep = (x) => W[k].replace(/[\p{L}']+/u, x);
    const q = /\?\s*$/.test(s);
    if (w === "you" && pv && (/^(xxtil|in|on|at|with|for|about|from|to|of|without|behind|near|than)$/.test(pv) || (!q && enlHas(pv, "V") && !ENL_FW[pv]))) { W[k] = keep("xxdeg"); continue; }
    if ((w === "outside" || w === "inside") && !nxN) { W[k] = keep(w === "outside" ? "xxute" : "xxinne"); continue; }
    if ((w === "here" || w === "there") && (/^(xxvb)?(come|comes|came|go|goes|went|bring|brings|brought|run|runs|ran|move|moves|moved|walk|walks|walked|drive|drives|drove|fly|flies|flew|travel|travels|travelled|traveled)$/.test(pv) || (/^(i|you|he|she|it|we|they)$/.test(pv) && /^(xxvb)?(come|came|go|went|run|ran|move|moved|drive|drove|fly|flew|travel|travelled|walk|walked)$/.test(word(k - 4))))) { W[k] = keep(w === "here" ? "xxhit" : "xxdit"); continue; }
    const TN = { __proto__: null, year: "år", week: "uke", month: "måned", night: "natt", summer: "sommer", winter: "vinter", spring: "vår", autumn: "høst", fall: "høst", time: "gang", day: "dag", morning: "morgen", evening: "kveld" };
    if (/^(last|next|this|every)$/.test(w) && TN[nx]) { W[k] = keep(w === "last" && nx === "year" ? "xxni" : { __proto__: null, last: "xxnforrige", next: "xxnneste", this: "xxndenne", every: "xxnhver" }[w]); W[k + 2] = W[k + 2].replace(/[\p{L}']+/u, w === "last" && nx === "year" ? "xxnfjor" : "xxn" + TN[nx]); continue; }
    if (w === "last" && /^(year|week|month|night|summer|winter|spring|autumn|fall|time|monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/.test(nx)) { W[k] = keep("xxforrige"); continue; }
    if (w === "that" && /^(me|him|her|us|them|you)$/.test(pv) && (/^(tell|tells|told|telling|show|showed|shows|teach|taught|promise|promised|remind|reminded|warn|warned|inform|informed)$/.test(word(k - 4)) || /^(to|xxtil)$/.test(word(k - 4)) && /^(tell|tells|told|telling)$/.test(word(k - 6)))) { W[k] = keep("xxat"); continue; }  // told him that = ahte
    // Virkkeen alun That is / That's / That was + määre = Dat lea (det er -> pelkkä lea pudotti sen; yötesti 11.12.)
    if (w === "that" && !pv && /^(is|was|'s)$/.test(nx)) { W[k] = keep("xxsmedat"); continue; }
    if (w === "that" && (!nx || /^[.!?,;:]/.test((W[k] || "").replace(/^[\p{L}']+/u, "")))) { W[k] = keep("xxdet"); continue; }  // Everybody knows that = Buohkat dihtet dan
    if (w === "that") W[k] = keep(nxN ? "xxden" : /^(say|says|said|think|thinks|thought|know|knows|knew|hope|hopes|hoped|xxhaaper|believe|believes|believed|see|sees|saw|hear|heard|feel|felt|mean|means|meant|show|shows|showed)$/.test(pv) ? "xxat" : !pvN && pv && !ENL_FW[pv] && /^(i|you|he|she|it|we|they|the|my|your|his|her|our|their|there|nobody|everyone|everybody|someone|no|this|these)$/.test(nx || "") || /^(so|such)$/.test(word(k - 4)) && nx ? "xxat" : pvN ? "xxsom" : "xxdet");  // so tired that he cannot: sivulause, kielto pysyy siinä
    else if (w === "who") W[k] = keep(!pv || /^[,;:]$/.test(pv) ? "xxhvem" : pvN || ENL_FW[pv] === undefined ? "xxsom" : "xxhvem");
    else if (w === "which") W[k] = keep(!pv || nxN ? "xxhvilken" : "xxsom");
    else if (w === "no") W[k] = keep(nxN || pv && nx && !ENL_FW[nx] && /^no$/i.test(W[k] || "") ? "xxingen" : "xxnei");  // I see no birds: monikkoa ei ole sanakirjassa
    else if (w === "her") W[k] = keep(nxN ? "hennes" : "henne");
  }
  s = W.join("");
  // I don't understand you. = in ádde du (ennen "don"); Don't you …? pysyy
  s = s.replace(/(\s(?:I|he|she|we|they|mum|dad|mother|father|people)\s+(?!(?:do|does|did|are|is|am|was|were|have|has|can|will)\s)\S+ not) you(?=\s*[.!?]*\s*$| (?:at all|today|now|any ?more|yet)\b)/gi, "$1 xxndeg");
  return s.trim();
}
// Englannin lause saameksi: sama kone kuin norjalla
// Verbit, joiden mennyt aika on sama kuin perusmuoto: He put, She cut, I read it yesterday = mennyt aika (25.12.; ennen aina preesens)
const ENL_SAME_PAST = "put|cut|hit|set|read|let|shut|hurt|cost|spread|split";
const ENL_WEAR = "hats?|caps?|coats?|jackets?|shoes?|boots?|gloves?|mittens?|socks?|trousers|pants|jeans|shirts?|sweaters?|dress|skirts?|scarf|clothes|glasses|belt|gakti|gákti";
function enlSamePast(text) {
  // We have no more milk = Mis ii leat šat mielki (oli eanet mielki eli päinvastoin; B170-163). There is no more ja no more than ennallaan
  text = text.replace(/(?<!\p{L})(have|has|had|want|wants|wanted|need|needs|needed|get|gets|got|buy|buys|bought|see|sees|saw|eat|eats|ate|drink|drinks|drank) no more (?!than(?!\p{L}))(?=\p{L})/giu, (m, v) => {
    const w = v.toLowerCase(), B = { __proto__: null, had: "have", wanted: "want", needed: "need", got: "get", bought: "buy", saw: "see", ate: "eat", drank: "drink" }[w];
    return B ? `did not ${B} more ` : w === "has" ? "does not have more " : /s$/.test(w) ? `does not ${w.slice(0, -1)} more ` : `do not ${w} more `; })
    .replace(/^(\s*)no more(?! than(?!\p{L}))(?=\s*[.,!]|\s+\p{L}+(?:\s*,|\s*[.!]|\s*$| (?:please|thanks|thank|for)(?!\p{L})))/iu, "$1Not any more");
  // five degrees below zero, minus five degrees = vihtta buolašgráda; Christmas is over = meattá (sana katosi; B170-164)
  text = text.replace(/(?<![\p{L}\d])minus ([\p{L}-]+|\d+) (?:degrees?|celsius)(?: celsius)?(?!\p{L})/giu, "$1 xxnkuldegrader").replace(/(?<![\p{L}\d])([\p{L}-]+|\d+) degrees?(?: celsius)? (?:(below) (?:zero|freezing)|above (?:zero|freezing))(?!\p{L})/giu, (m, n, b) => `${n} ${b ? "xxnkuldegrader" : "xxnvarmegrader"}`)
    .replace(/(?<!\p{L})((?:is|are|was|were) (?:almost |now |already |finally )?)over(?=\s*(?:[.!?]|$))/iu, "$1xxnforbi");
  // He no longer has money = Sus ii leat šat ruhta (oli ovttage guhkki); no longer lives = does not live any more
  text = text.replace(/(?<!\p{L})no longer (has|have|had|\p{Ll}+s)(?!\p{L})(?! (?:than|be|been)(?!\p{L}))([^.,!?]*)/iu, (m, v, rest) => { const w = v.toLowerCase(); if (/ss$|^(is|was|does|this|his|as|us|yes)$/.test(w)) return m;
    const b = /^ha/.test(w) ? "have" : /ies$/.test(w) ? w.slice(0, -3) + "y" : /(?:ch|sh|x|ss|o)es$/.test(w) ? w.slice(0, -2) : w.slice(0, -1); if (b === "have") return `${w === "had" ? "did" : w === "have" ? "do" : "does"} not have more${rest}`; return `${w === "had" ? "did" : w === "have" ? "do" : "does"} not ${b}${rest} any more`; });
  // take off / put on vaatteesta, myös sana välissä: Take your shoes off = Nuola, Put your jacket on = Cokka (B170-163)
  { const D = `((?:(?:my|your|his|her|our|their|the|a|an|some|this|that|these|those|new|warm|wet|old|dirty) ){0,3})(${ENL_WEAR})(?!\\p{L})`, U = { __proto__: null, take: "undress", takes: "undresses", took: "undressed", taken: "undressed", taking: "undressing" }, K = (a, b) => (/^\p{Lu}/u.test(a) ? b.charAt(0).toUpperCase() + b.slice(1) : b);
    text = text.replace(new RegExp(`(?<!\\p{L})(put|puts|putting) ${D} on(?=\\s*(?:[.,!?]|$|(?:and|now|again|before|please|when)(?!\\p{L})))`, "giu"), "$1 on $2$3")
      .replace(new RegExp(`(?<!\\p{L})(take|takes|took|taken|taking) off ${D}`, "giu"), (m, v, d, w) => `${K(v, U[v.toLowerCase()])} ${d}${w}`)
      .replace(new RegExp(`(?<!\\p{L})(take|takes|took|taken|taking) ${D} off(?!\\p{L})`, "giu"), (m, v, d, w) => `${K(v, U[v.toLowerCase()])} ${d}${w}`); }
  // put on one's hat = coggat (cram: coggat + akkusatiivi), ei bidjat gahpirii
  text = text.replace(new RegExp(`(?<!\\p{L})put(ting|s)? on (?=(?:(?:my|your|his|her|our|their|the|a|an|some|new|warm|old) ){0,3}(?:${ENL_WEAR})(?!\\p{L}))`, "giu"), (m, e, off, all) => {
    const past = !e && /(?<!\p{L})(he|she|it|have|has|had|having) (?:\p{L}+ly |just |already )?$/iu.test(all.slice(0, off)) || !e && /(?<!\p{L})(yesterday|ago|last (?:night|week|year|month|summer|winter))(?!\p{L})/iu.test(all);
    const w = e === "ting" ? "cramming" : e === "s" ? "crams" : past ? "crammed" : "cram"; return (/^P/.test(m) ? w.charAt(0).toUpperCase() + w.slice(1) : w) + " "; });
  // He closed the door = giddii/dahpai: closed on mennyt aika, kun tekijä on edellä eikä apuverbiä ole (oli preesens)
  text = text.replace(/(?<!\p{L})((?:\p{L}+ )?)((?:i|you|he|she|it|we|they)|(?:the|my|your|his|her|our|their) \p{L}+) closed(?=\s*(?:[.,;!?]|$|(?:the|a|an|my|your|his|her|our|their|it|them|at|in|on|yesterday|last|early|late|again|and|because|when)(?!\p{L})))/giu, (m, a, s1) => (/^(have|has|had|is|are|was|were|be|been|get|got|keep|kept|leave|left) $/i.test(a) || /(?:^| )(have|has|had|is|are|was|were|be|been)$/i.test(s1) ? m : `${a}${s1} close-xxprt`));
  const when = /(?<!\p{L})(yesterday|ago|last (?:night|week|year|month|summer|winter|time))(?!\p{L})/iu.test(text) && !/(?<!\p{L})(did|didn't|do|does|don't|have|has|had|to|will|can|could|must|should|was|were|is|are|be|been)(?!\p{L})/iu.test(text);
  return text.replace(new RegExp(`(?<!\\p{L})((?:he|she|it) |(?:the|my|your|his|her|our|their) \\p{L}+[a-rt-z] |${when ? "(?:i|you|we|they) " : "(?!)"})(${ENL_SAME_PAST})(?![\\p{L}-])`, "giu"), (m, p, v, off, all) => /(?<!\p{L})(did|does|didn't|doesn't|will|can|could|must|should|would|may|might|has|had|have|let|make|makes|made|if)(?:n't| not)? $/iu.test(all.slice(0, off)) ? m : `${p}${v.toLowerCase()}-xxprt`);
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
  list.forEach((x) => { const r = String(x.raw || ""); if (/\p{L}-\p{L}/u.test(r) && !/xx[a-z]/.test(r)) { const k = text.toLowerCase().indexOf(r.replace(/-/g, " ").toLowerCase()); if (k >= 0) x.raw = text.slice(k, k + r.length); } });
  if (!list.some((x) => /xx[a-z]/.test(x.raw || ""))) return;
  const S = String(text || "").replace(/’/g, "'"), W = [...S.matchAll(/[\p{L}\d][\p{L}\d'-]*/gu)].map((m) => ({ w: m[0], l: m[0].toLowerCase(), a: m.index, b: m.index + m[0].length, used: false }));
  const pos = list.map((x) => {
    if (/xx[a-z]/.test(x.raw || "")) return -1;
    const k = W.findIndex((w) => !w.used && w.l === String(x.raw || "").toLowerCase().replace(/’/g, "'"));
    if (k >= 0) W[k].used = true; return k;
  });
  const take = (src, prev) => {  // ensimmäinen vapaa osuma, mieluiten edellisen sanan jälkeen
    const hits = [...S.matchAll(new RegExp(`(?<![\\p{L}\\d'])(?:${src})(?![\\p{L}\\d'])`, "giu"))].map((m) => ({ t: m[0], ws: W.filter((w) => w.a >= m.index && w.b <= m.index + m[0].length) })).filter((h) => h.ws.length && !h.ws.some((w) => w.used));
    const h = hits.find((x) => W.indexOf(x.ws[0]) > prev) || hits[0];
    if (!h) return null;
    h.ws.forEach((w) => { w.used = true; }); return [h.t, W.indexOf(h.ws[h.ws.length - 1])];
  };
  const rx = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), base = (w, b) => w === b || enlForms("§" + w).some((f) => f.base === b);
  list.forEach((x, i) => {
    const raw = String(x.raw || ""); if (!/xx[a-z]/.test(raw)) return;
    let prev = -1; for (let k = i - 1; k >= 0; k--) if (pos[k] >= 0) { prev = pos[k]; break; }
    let r = null; const m = /^(.+)-xx(?:prt|prs|ing)$/.exec(raw), key = raw.toLowerCase().replace(/^xx(?:vb|vi|vm)?(?:sme|n)?/, "");
    if (m) {  // grow-up-xxprt = grew up
      const st = m[1].toLowerCase().split("-"), k = W.findIndex((w, j) => !w.used && base(w.l, st[0]) && st.slice(1).every((q, n) => W[j + 1 + n]?.l === q));
      if (k >= 0) { const g = W.slice(k, k + st.length); g.forEach((w) => { w.used = true; }); r = [g.map((w) => w.w).join(" "), k + st.length - 1]; }
    } else {
      const terms = Object.entries(ENL_NB_TERMS).filter(([, nb]) => String(nb).toLowerCase() === key).map(([en]) => rx(en).replace(/ /g, "\\s+")).sort((a, b) => b.length - a.length);
      const mon = { __proto__: null, januar: "january", februar: "february", mars: "march", april: "april", juni: "june", juli: "july", august: "august", september: "september", oktober: "october", november: "november", desember: "december" }[key];
      const tab = mon || ENL_RAW_RE[key] || (/^steng/.test(key) ? ENL_RAW_RE.steng : null);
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
    g = g.replace(/\s*\([^)]*\)\s*/g, " ").trim();  // (postp.) (quite) to (locally …) = to
    x.raw = m ? m[1].replace(/-/g, " ") : g || key;
  });
}
function lauseEnTranslate(text, choice) {
  { const many = lauseEach(text, "eng", (s) => lauseEnTranslate(s, choice)); if (many != null) return many; }
  if (typeof clkText === "function" && !CLK_IS.test(String(text || ""))) text = clkText(text, true);
  // My head hurts = Mu oaivi bávččasta (sama kuin suomen päätäni särkee); Is the house cold = galmmas (ei nuorvu, nuha); fish soup = guollemálli
  { const B = { __proto__: null, head: "oaivi", stomach: "čoavji", tummy: "čoavji", back: "čielgi", tooth: "bátni", leg: "juolgi", foot: "juolgi", ear: "beallji", hand: "giehta", arm: "giehta", knee: "čibbi" };
    const m = /^(\s*)(my|your|his|her) (\p{L}+) (hurts?|aches?)(?: (?:a lot|now|today))?(\s*[.!?]*\s*)$/iu.exec(String(text || "")), o = m && Object.prototype.hasOwnProperty.call(B, m[3].toLowerCase()) && B[m[3].toLowerCase()];
    if (o && m[0].trim().split(/\s+/).length === 3) return `${m[1]}${{ __proto__: null, my: "Mu", your: "Du", his: "Su", her: "Su" }[m[2].toLowerCase()]} ${o} bávččasta${m[5]}`; }
  // We close at five = Mii giddet (kauppa, toimisto; ovi ja ikkuna = gokčat)
  text = String(text || "").replace(/^(\s*(?:we|they) )close(?= (?:at|on|early|late|now|today|tomorrow|soon)(?!\p{L}))/iu, "$1xxsmegiddet");
  text = String(text || "").replace(/^(\s*(?:is|are|was|were) (?:the|my|your|his|her|our|their|it|this|that) ?(?:\p{L}+ )?)cold(?=\s*\?)/iu, "$1xxnkald").replace(/^(\s*(?:is (?:it|this|that)|(?:it|this|that) is|it's) )fish soup(?=\s*[.!?]*\s*$)/iu, "$1xxsmeguollemálli");
  text = text.replace(/(?<!\p{L})((?:like|likes|liked|love|loves|loved) )?((?:eat|eats|ate|eating|make|makes|made|making|cook|cooks|cooked|cooking|want|wants|buy|bought) )?((?:the|some|a) )?fish soup(?!\p{L})/giu, (m, l, v, d) => `${l || ""}${v || ""}${l || v ? "" : d || ""}xxsmeguollem${l && !v ? "állái" : v ? "áli" : "álli"}`);  // I like fish soup = Mun liikon guollemállái (oli guollái máli)
  // Happy New Year to everyone! = Buorre ođđa jahki buohkaide! (oli Ilolaš New-Year; kuten norjassa ja suomessa)
  { const g = /^(\s*)(happy new year|merry christmas)(?: to (everyone|everybody|all|you all|all of you|you))(\s*[.!]*\s*)$/iu.exec(text); if (g) return `${g[1]}${/^m/i.test(g[2]) ? "Buorit juovllat" : "Buorre ođđa jahki"} ${/^you$/i.test(g[3]) ? "dutnje" : "buohkaide"}${g[4]}`; }
  // See you on Friday! = Oaidnalit bearjadaga (kuten Nähdään; ei "näin sinut")
  text = String(text || "").replace(/^(\s*)see you(?=\s+(?:on|at|in|next|the day after|this|there|here|xxsme))/iu, "$1xxsmeOaidnalit");
  // It costs five euros = Máksá vihtta euro (tekijä it, ei viisi euroa: oli mákset); This costs = Dát máksá
  text = String(text || "").replace(/^(\s*)(it|this|that) (costs?|takes|took) (?=(?:\d|(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|hundred)(?!\p{L})))/iu, (m, b, it, v) => {
    const sm = { __proto__: null, costs: "máksá", cost: "mávssii", takes: "váldá", took: "válddii" }[v.toLowerCase()], d = { __proto__: null, this: "Dát", that: "Dat" }[it.toLowerCase()];
    return `${b}${d ? `xxsme${d} xxsme${sm}` : `xxsme${sm.charAt(0).toUpperCase()}${sm.slice(1)}`} `;
  });
  if (NBL_SRC !== "eng") text = String(text || "").replace(/\bbefore (work|school)(?=\s*(?:[.,;!?]|$))/gi, "before the $1")
    .replace(/^(\s*who )(am|are|is|was|were) (i|you|he|she|we|they) (writing|talking|speaking|giving|sending)( .+)? to(?=\s*\?)/i, (m, a, b, p, v, o) => `${a}${/^w/i.test(b) ? "did" : /^is$/i.test(b) ? "does" : "do"} ${p} ${{ __proto__: null, writing: "write", giving: "give" }[v.toLowerCase()] || v.toLowerCase().slice(0, -3)}${o || ""} to`);
  if (NBL_SRC !== "eng" && ENL_BEFORE.test(String(text || "")) && !/\bafter\b|\n/i.test(text)) { const r = lauseEnTranslate(String(text).replace(ENL_BEFORE, "after "), choice), b = nblBefore(r); if (b !== r) return b; }
  // Who waits for Máhtte? = Gii vuordá Máhte?; Whom does Máhtte wait for? = Gean vuordá Máhtte? (B170-068)
  { const m = /^\s*who (waits|waited|is waiting|was waiting) for (.+?)\s*\?\s*$/i.exec(String(text || "")), w = m && !/^(?:me|you|him|her|us|them)$/i.test(m[2]) && String(lauseEnTranslate(`He ${/ed$|^was/i.test(m[1]) ? "waited" : "waits"} for ${m[2]}.`, choice) || "");
    if (w && /^Son vu/.test(w)) return w.replace(/^Son/, "Gii").replace(/\.$/, "?");
    const o = /^\s*whom? (does|did|is|was) ((?:the |my |your |his |her |our |their )?\p{L}+) (wait|waiting) for\s*\?\s*$/iu.exec(String(text || ""));
    if (o && !/^(?:i|you|he|she|it|we|they)$/i.test(o[2])) { const r = /^(.+) (vuordá|vurddii|vuordiba|vurddiiga|vurdet|vurde) su\.$/.exec(String(lauseEnTranslate(`${o[2].charAt(0).toUpperCase() + o[2].slice(1)} ${/^(did|was)$/i.test(o[1]) ? "waited" : "waits"} for him.`, choice) || "")); if (r) return `Gean ${r[2]} ${/^\p{Lu}/u.test(o[2]) ? r[1] : r[1].charAt(0).toLowerCase() + r[1].slice(1)}?`; } }
  // Who did you give the book to? = Geasa …; What kind of car = Makkár biila; jumped under = vuollái (B170-041, -045)
  const toWho = /^\s*who(?:m)? (?:did|do|does|will|can|could|should|must) .+ (?:give|send|tell|show|write|sell|lend|say) (?:.+ )?to\s*\?\s*$/i.test(String(text || ""));
  // Who did you get it from? = Geas …; He asked if Biret is coming. = jearai boahtágo Biret (nimi son-sanan paikalle; B170-064)
  const fromWho = /^\s*who(?:m)? (?:did|do|does|will|can|could) .+ (?:get|buy|hear|borrow|receive|learn|have) (?:.+ )?from\s*\?\s*$/i.test(String(text || ""));
  if (NBL_SRC !== "eng") { const f = nblIfName(text, true, (s) => lauseEnTranslate(s, choice)); if (f) return f; }
  let r = lauseEnTranslate1(/^\s*who(?:m)? .*\b(?:talk|speak|talking|speaking) to\s*\?\s*$/i.test(text) ? String(text).replace(/ to(?=\s*\?\s*$)/i, " with") : toWho || fromWho ? String(text).replace(/ (?:to|from)(?=\s*\?\s*$)/i, "") : text, choice);
  if (fromWho) r = String(r || "").replace(/^Gean(?!\p{L})/u, "Geas");
  // Who did Máhtte see? = Gean oinnii Máhtte? (nimi on tekijä)
  if (/^\s*who(?:m)? (?:did|does) \p{Lu}\p{Ll}+ (?:see|help|love|know|meet|call|hear|find|invite|visit|marry|kiss|hug|hit|follow|like|hate|remember|wake)\s*\?\s*$/iu.test(String(text || "")) && /(?:did|does) \p{Lu}/u.test(text)) r = String(r || "").replace(/^Gii(?!\p{L})/u, "Gean");
  r = String(r || "").replace(/(?<!\p{L})stuorit (?=go(?!\p{L}))/gu, "stuorát ");
  if (toWho) r = String(r || "").replace(/^Gean(?!\p{L})/u, "Geasa");
  if (/^\s*what (?:kind|sort|type) of /i.test(String(text || ""))) r = String(r || "").replace(/^Mii(?= \p{Ll})/u, "Makkár"), typeof smeGrammar === "function" && (r = smeGrammar(r));
  if (/\b(?:jump(?:s|ed)?|ran|runs?|crawl(?:s|ed)?|fell|falls?|slid|dived?|rolled|went|goes) (?:right |straight )?under\b/i.test(String(text || ""))) r = String(r || "").replace(/(?<!\p{L})vuolde(?!\p{L})/u, "vuollái");
  if (NBL_SRC !== "eng") enlRawWords(text, lauseNbLast);
  return r;
}
function lauseEnTranslate1(text, choice) {
  if (NBL_SRC !== "eng") ENL_SUP_SG = /\bthe (?:\w+est|best|worst) (?:is|was|has|does|\w+[^s]s)\b/i.test(String(text || ""));
  const prev = NBL_SRC;
  NBL_SRC = "eng";
  try {
    if (prev !== "eng") ENL_NB_DYN.clear();  // uusi virke
    text = nblWhich(lausePlaces(text, "eng"), true);
    if (text.q) return String(lauseEnTranslate1(text.q, choice)).replace(/^Gosa?(?!\p{L})/u, text.w);
    // What time does the store close? = When …; Mr. Smith = hearrá Smith (ei rávdi "seppä"; 25.12.)
    text = text.replace(/^(\s*)what time (?=(?:do|does|did|will|can|could|should|is|are|was|were) (?!it\b))/i, "$1When ")
      .replace(/(?<!\p{L})(Mr|Mister|Mrs)\.? (\p{Lu}\p{Ll}+)(?!\p{L})/gu, (m, h, n, off) => `xxsme${off ? "" : "§"}${h === "Mrs" ? "roavvá" : "hearrá"} xxsme${n}`).replace(/§h/, "H").replace(/§r/, "R");
    NBL_ENQ = /^\s*(?:do|does|did|is|are|was|were|has|have|had|can|could|will|would|should)(?:n['’]t)? /i.test(String(text || "")) && (/^\s*[a-z]+n['’]t (?:the|my|your|his|her|our|their) /i.test(text) ? 2 : 1);
    // Is the teacher coming? = Does the teacher come? = Boahtágo oahpaheaddji? (oli Leago … boahtin); the new building old ei ole verbi
    text = String(text || "").replace(/^(\s*(?:what |where |when |why |how )?)(is|are|was|were)(n['’]t| not)? ((?:the|my|your|his|her|our|their) (?:(?!not )[a-z]+ )?((?!not )[a-z]+)) (not )?([a-z]+)ing\b(?=([^?]*)\?)/i, (m0, q, be, n1, subj, last, n2, st, after) => {
      if (/^(build|meet|ceil|even|morn|wedd|paint|cloth|feel|open|liv|stay)$/i.test(st) || /^go$/i.test(st) && !/^\s*(?:home|today|tomorrow|now|there)?\s*$/i.test(after) || !enlForms("§" + last.toLowerCase()).some((a) => a.pos === "N")) return m0;
      const f = enlForms("§" + st.toLowerCase() + "ing").find((a) => a.pos === "V"); if (!f) return m0;
      const d = /^w/i.test(be) ? "did" : /^is$/i.test(be) ? "does" : "do";
      return `${q}${/^\p{Lu}/u.test(be) ? d.charAt(0).toUpperCase() + d.slice(1) : d}${n1 && n1 !== " not" ? "n't" : ""} ${subj} ${n2 || n1 === " not" ? "not " : ""}${f.base}`; });
    NBL_ENT = text;
    // by car / by bus = biillain, bussiin (ei biilla bálddas = auton vieressä)
    text = String(text || "").replace(/(?<!\p{L})by (car|bus|train|boat|plane|taxi|bike|bicycle|ferry|ship|snowmobile|motorbike|motorcycle|helicopter|tram)(?:( or | and )(?:by )?(car|bus|train|boat|plane|taxi|bike|bicycle|ferry|ship|snowmobile|motorbike|motorcycle|helicopter|tram))?(?!\p{L})/giu, (m, a, c, b) => `with ${a}${c ? `${c}with ${b}` : ""}`)
      // near, close to, nearby = lahka
      .replace(/(?<!\p{L})((?:live|lives|lived|stay|stays|stayed|sit|sits|sat|stand|stands|stood|work|works|worked)(?: very| so| quite)?) close to(?!\p{L})/giu, "$1 near")
      .replace(/(?<!\p{L})near(?:by)?(?=\s*(?:[.,;!?]|$))/giu, "xxsmelahka")
      .replace(/(?<!\p{L})football player(s?)(?!\p{L})/giu, (m, s) => `xxnfotballspiller${s ? "e" : ""}`)  // spábbačiekči
      // hereby = dákko bokte (Saamelaiskäräjien rinnakkaistekstit: med dette, herved; 25.12.)
      .replace(/(?<!\p{L})(h)ereby(?!\p{L})/giu, (m, h) => `xxsme${h === "H" ? "D" : "d"}ákko xxsmebokte`);
    { const co = nblTwoMain(text, true, (s) => lauseEnTranslate(s, choice)) || nblCoord(text, true, (s) => lauseEnTranslate(s, choice)); if (co) return typeof smeGrammar === "function" ? smeGrammar(co) : co; }
    text = String(text || "").replace(/\b(there (?:are|were) )reindeer\b/gi, "$1reindeers");
    // close: ovi, ikkuna, silmät = gokčat (govčča uvssa, tekstiaineisto); kauppa, tie, raja, kokous = giddet
    text = text.replace(/\b(is|are|was|were|isn't|aren't|wasn't|weren't)( not| now| still)? closed(?=\s*(?:[.,;!?]|$|(?:today|tomorrow|yesterday|last|early|again|now|on|in|at|for|from|until|because|and|when)\b))/gi, "$1$2 xxnstengt")
      .replace(/(^|[.!?,] *)((?:is|are|was|were|isn't|aren't|wasn't|weren't) (?:(?:the|a|an|my|your|his|her|our|their|this|that|these|those) )?\p{L}+(?: \p{L}+)?) closed(?=\s*(?:\?|$|(?:today|tomorrow|yesterday|last|now|on|in|at|for|from|until|because|and|when)\b))/giu, "$1$2 xxnstengt")  // Is the school closed? = Leago skuvla giddejuvvon?
      .replace(/\b(clos(?:e|es|ed|ing)) ((?:the|a|an|my|your|his|her|our|their|this|that) (?:meeting|account|shop|store|school|border|borders|road|office|factory|restaurant|cafe|case|library|museum|company|business))\b/gi, (m, v, o) => `${{ __proto__: null, close: "xxvbstenge", closes: "xxnstenger", closed: "xxnstengte", closing: "closing" }[v.toLowerCase()]} ${o}`)
      .replace(/\b((?:shop|store|school|border|road|office|factory|restaurant|cafe|library|museum|bank|pharmacy|market|it|shops|stores|schools|roads|offices|banks|they)) (closes?|closed)(?=\s*(?:[.,;!?]|$|(?:at|on|in|yesterday|today|early|late|for|last|tomorrow|soon|when|because|now)\b))/gi, (m, s, v) => `${s} ${/ed$/i.test(v) ? "xxnstengte" : "xxnstenger"}`);
    // Will he come? = Boahtágo son? (oli toteamus Son boahtá?)
    text = text.replace(/^(\s*)will (i|you|we|they|he|she|it) be (?=[^.!?]*\?\s*$)/i, (m, sp, x) => `${sp}${/^i$/i.test(x) ? "Am" : /^(you|we|they)$/i.test(x) ? "Are" : "Is"} ${x} `);
    text = text.replace(/^(\s*)will (i|you|we|they|he|she|(?:the|my|your|his|her|our|their) \p{L}+|\p{Lu}\p{L}+) (?!be\b|have\b|not\b)(?=\p{L}[^.!?]*\?\s*$)/iu, (m, sp, x) => `${sp}${/^(i|you|we|they)$/i.test(x) || /s$/.test(x) && !/^\p{Lu}/u.test(x) ? "Do" : "Does"} ${x} `);
    // The bank is close (to the shop) = lahka, ei suohkadit (tukkoinen)
    text = text.replace(/\b(is|are|was|were|am|'s|'re)( very| so| quite| not)? close(?= to\b|\s*(?:[.,;!?]|$))( to)?/gi, (m, v, a, t) => `${v}${a || ""} ${t ? "near" : "xxsmelahka"}`);
    text = enlSamePast(String(text || ""));
    // My phone doesn't work = ii doaimma (laite toimii, ei tee työtä); by card = kortilla; wake up at seven = diibmu čieža (25.12.)
    text = text.replace(/\b((?:phone|telephone|mobile|computer|car|machine|television|tv|radio|internet|app|heating|toilet|lamp|light|clock|watch|camera|printer|battery|snowmobile|boat|engine|motor)) (doesn't |does not |didn't |did not )?work(s|ed)?(?=[ .!?]|$)/gi, (m, n, neg, s) => `${n} ${neg || ""}function${s || ""}`)
      .replace(/\b(pay(?:ing|s)?(?: \p{L}+){0,2}) (?:by|with) card\b/giu, "$1 with the card")
      .replace(/\b(take|takes|took|taking) ((?:the|my|your|his|her|our|their) (?:children|child|kids|kid|son|daughter|dog|mother|father|grandmother|grandfather)|him|her|them|me|us|you) to (school|kindergarten|(?:the |a )?(?:doctor|hospital|dentist|airport|station|shop|town))\b/gi, (m, v, o, p) => `${({ __proto__: null, take: "convey", takes: "conveys", took: "conveyed", taking: "conveying" })[v.toLowerCase()]} ${o} to ${/^(school|kindergarten)/i.test(p) ? "the " + p : p}`)
      .replace(/\bmy (tooth|head|stomach|back|leg|arm|foot|ear|throat|knee|hand) hurts\b/i, (m, b) => `I have pain in the ${b}`)
      .replace(/\b(see|saw|seen|hear|heard|help|helped|meet|met|love|loved|know|knew|call|called|miss|missed|visit|visited|remember) you (?=(?:yesterday|today|tomorrow|now|again|soon|tonight|later|there|here|then|last|next|in the|at|on)\b)/gi, (m, v) => (/^see you /i.test(text.trim()) ? m : `${v} xxndeg `))
      .replace(/\b(glad|happy) that (?=(?:i|you|he|she|we|they|it)\b)/gi, "$1 when ")
      .replace(/\b(fly|flies|flew|flying|go|goes|went|going|drive|drives|drove|driving|travel|travels|travelled|travelling|move|moves|moved|moving|walk|walks|walked|ski|skis) (south|north|east|west)\b/gi, (m, v, d) => `${v} xxsme${{ __proto__: null, south: "máttás", north: "davás", east: "nuorttas", west: "oarjjás" }[d.toLowerCase()]}`)
      .replace(/\bborn free\b/i, "born xxsmefriddjan")
      // Käsky: Do not go out! = Ale mana olggos, ei tulen sammuminen (jáddat)
      .replace(/(^|[.!?,;:]\s*)((?:please,? )?(?:(?:do not|don['’]t) )?(?:please )?)go out(?!\p{L})/giu, "$1$2go xxnut")
      .replace(/\bat (one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)(?=[.!?]*$)/i, "at $1 o'clock");
    const raw = String(text || "").trim(), end = (raw.match(/[.!?]+$/) || [""])[0], body = raw.slice(0, raw.length - end.length).trim().toLowerCase().replace(/[’]/g, "'");
    // Käyttäjän tarkistamat sanastojen ilmaukset ensin (Merry Christmas = Buorit juovllat!), sitten vanha fraasitaulukko
    { const lp = typeof listPhraseSme === "function" && listPhraseSme(body, "eng"); if (lp) { if (typeof lauseNbLast !== "undefined") lauseNbLast = []; return lp.charAt(0).toUpperCase() + lp.slice(1) + end; } }
    { const full = body.replace(/\bi'm\b/g, "i am").replace(/\b(you|we|they)'re\b/g, "$1 are").replace(/\b(he|she|it)'s\b/g, "$1 is");  // I'm thirsty = I am thirsty
      if (!ENL_PHRASE[body] && full !== body && ENL_PHRASE[full]) { const p = ENL_PHRASE[full]; return p.charAt(0).toUpperCase() + p.slice(1) + end; } }
    if (ENL_PHRASE[body]) { const p = ENL_PHRASE[body]; return p.charAt(0).toUpperCase() + p.slice(1) + end; }
    // What does "goahti" mean? = Maid "goahti" mearkkaša?
    const wm = raw.match(/^what does ["“'](.+?)["”'] mean\s*\??$/i);
    if (wm) return `Maid "${wm[1]}" mearkkaša?`;
    // Kellonajat kello.jsonista: It's half past three = Diibmu lea beal njeallje
    const EN_N = { __proto__: null, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
    const cm = body.match(/^(?:it(?:'s| is) |the time is )(?:(half|a quarter|quarter|five|ten|twenty|twenty-five|twenty five) (past|to) )?(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d{1,2})( o'clock)?$/);
    if (cm && typeof NBL_KELLO === "object" && NBL_KELLO) {
      let h = EN_N[cm[3]] || +cm[3], mm = 0;
      if (cm[1]) { const n = /half/.test(cm[1]) ? 30 : /quarter/.test(cm[1]) ? 15 : cm[1] === "five" ? 5 : cm[1] === "ten" ? 10 : cm[1] === "twenty" ? 20 : 25; if (cm[2] === "past") mm = n; else { mm = 60 - n; h = h === 1 ? 12 : h - 1; } }
      const H = ["", "ett", "to", "tre", "fire", "fem", "seks", "sju", "åtte", "ni", "ti", "elleve", "tolv"], nx = H[h === 12 ? 1 : h + 1], hh = H[h];
      const key = { __proto__: null, 0: hh, 5: `fem over ${hh}`, 10: `ti over ${hh}`, 15: `kvart over ${hh}`, 20: `ti på halv ${nx}`, 25: `fem på halv ${nx}`, 30: `halv ${nx}`, 35: `fem over halv ${nx}`, 40: `ti over halv ${nx}`, 45: `kvart på ${nx}`, 50: `ti på ${nx}`, 55: `fem på ${nx}` }[mm];
      const sme = h >= 1 && h <= 12 && key && NBL_KELLO[key];
      if (sme) return `Diibmu lea ${sme}${end || "."}`;
    }
    // Let's eat = Borrot (käskymuodon monikon 1. persoona)
    const lm = body.match(/^let(?:'s| us) ([a-z]+)(.*)$/);
    if (lm && lm[1] !== "not") {
      const v = lm[1] === "go" && /^ (fishing|hunting|skiing|swimming)\b/.test(lm[2]) ? null : lm[1];
      const rest = v ? lm[2] : lm[2].replace(/^ (fishing|hunting|skiing|swimming)/, (m0, g) => " to " + g.replace(/ing$/, "").replace(/^(swimm)$/, "swim").replace(/^ski$/, "ski"));
      const verb = v || "go";
      const tr = lauseNbTranslate(enlPrep(`We ${verb}${rest}${end || "."}`), choice);
      for (const c of enlCandidates(verb, "V").filter((c) => c.pos === "V").slice(0, 3)) {
        const pl1 = nblForm(c.id, "Ind+Prs+Pl1"), imp = nblForm(c.id, "Imprt+Pl1");
        if (pl1 && imp && tr.startsWith("Mii " + pl1)) { const r = imp + tr.slice(4 + pl1.length); return r.charAt(0).toUpperCase() + r.slice(1); }
      }
    }
    // I made it myself = Mun ieš dahken dan
    const selfM = raw.match(/\s+(myself|yourself|himself|herself|ourselves|yourselves|themselves)(?=[.!?]*$)/i);
    const text2 = selfM && /^(i|you|he|she|we|they)\b/i.test(raw) ? raw.replace(selfM[0], "") : text;
    let out = lauseNbTranslate(enlPrep(text2), choice);
    if (text2 !== text) out = out.replace(/^(\S+)/, `$1 ${/selves$/i.test(selfM[1]) ? "ieža" : "ieš"}`);
    // Englannin substantiiviliitto saamen yhdyssanaksi, jos yhdistelmä on sanakirjan substantiivin taivutusmuoto
    // (reindeer meat = bohcco bierggu -> bohccobierggu; yötyö 10.12.)
    try {
      const ws = out.split(" ");
      for (let k = 0; k + 1 < ws.length; k++) {
        const a = ws[k], m = /^(\p{Ll}{3,})([.,!?]*)$/u.exec(ws[k + 1]);
        if (!/^\p{Ll}{3,}$/u.test(a) || !m || /\bof\b/i.test(raw)) continue;
        // Alkuosa on substantiivin genetiivi eikä adjektiivi, luku tai verbin muoto (smávva gávpot, logi jagi, mannan vahku)
        const pos = new Set(all("SELECT d.pos AS p, t.tag AS g FROM paradigms p JOIN dictionary d ON d.id = p.word_id JOIN tags t ON t.id = p.tag_id WHERE p.surface = ?", [a]).map((r) => r.p === "N" && /Gen$/.test(r.g) ? "NGen" : r.p));
        if (!pos.has("NGen") || ["A", "Num", "V", "Pron"].some((x) => pos.has(x))) continue;
        if (all("SELECT 1 FROM paradigms p JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ? AND d.pos = 'N' AND d.sme_lemma LIKE ? LIMIT 1", [a + m[1], a + "%"]).length) ws.splice(k, 2, a + ws[k + 1]);
      }
      out = ws.join(" ");
    } catch (e) { /* vanha aineisto */ }
    if (/\b(children|kids) to (the )?school\b/i.test(raw)) out = out.replace(/\bmánáidskuvlii\b/, "mánáid skuvlii");  // ei yhdyssana mánáidskuvla (25.12.)
    if (/^could /i.test(raw) && typeof nblPolite === "function") out = nblPolite(out);  // Could you close the door? = Sáhtášitgo
    // I am from Finland = Mun lean eret Suomas (sanakirjan esimerkkien järjestys, sama kuin suomesta ja norjasta)
    if (/\b(am|is|are|was|were) from\b/i.test(raw) && !/\beret\b/.test(out)) out = out.replace(/\b((?:lean|leat|lea|leabá|leimmet|ledjen|ledjet|lei|ledje|leahkit|leaba|lehpet))\s+(\S+?s)(?=[\s.,!?]|$)/, "$1 eret $2");
    // Where are you going = Gosa don manat (liikkeen suunta)
    if (/^where\b(?:\s+\S+){1,3}\s+(going|go|goes|went|travelling|traveling|driving|moving|flying|running)\b/i.test(raw) && !/\b(from|go to school|goes to school)\b/i.test(raw)) out = out.replace(/^Gos\b/, "Gosa");
    if (nblChoiceQ(raw, true) && (out.match(/ dahje /g) || []).length === 1) out = out.replace(" dahje ", " vai ");  // coffee or tea? = gáfe vai deaja?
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
  const surf = String(tok.word || tok.clean || "").toLowerCase().replace(/(go|ge|son|han)$/, (m) => m).replace(/^stuorra$/, "stuora");
  const key = `${tok.lemma || ""}\u0000${surf}`;
  if (SEN_CACHE.has(key)) return SEN_CACHE.get(key);
  const res = (() => {
    const q = (s) => { try { return tok.lemma ? all("SELECT t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id WHERE d.sme_lemma = ? AND p.surface = ?", [tok.lemma, s]).map((r) => r.tag)
      : all("SELECT t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id WHERE p.surface = ? LIMIT 8", [s]).map((r) => r.tag); } catch (e) { return []; } };
    let tags = q(surf), clit = "";
    if (!tags.length) tags = q(surf.charAt(0).toUpperCase() + surf.slice(1));  // paikannimet isolla (Guovdageainnus)
    if (!tags.length && /(go|ge)$/.test(surf)) { tags = q(surf.slice(0, -2)); if (tags.length) clit = "go"; }
    let pos = ""; if (tok.lemma) { try { pos = (all("SELECT pos FROM dictionary WHERE sme_lemma = ? LIMIT 1", [tok.lemma])[0] || {}).pos || ""; } catch (e) { /* vanha */ } }
    return { tags, clit, pos, surf: clit ? surf.slice(0, -2) : surf };
  })();
  if (SEN_CACHE.size > 5000) SEN_CACHE.clear();
  SEN_CACHE.set(key, res); return res;
}
const sen3sg = (w) => /^(have)$/.test(w) ? "has" : /^(be)$/.test(w) ? "is" : /^(do|go)$/.test(w) ? w + "es" : /(s|sh|ch|x|z|o)$/.test(w) ? w + "es" : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ies" : w + "s";
const senPast = (w) => /^\[/.test(w) ? w : ENL_PAST[w] || (/e$/.test(w) ? w + "d" : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ied" : w + "ed");
const senPP = (w) => /^\[/.test(w) ? w : ENL_PPART[w] || senPast(w);
function senVerb(gloss, tense, person) {
  const g = String(gloss || "").replace(/^to /, "").trim(), [w, ...rest] = g.split(" "), r = rest.length ? " " + rest.join(" ") : "";
  if (!w) return g;
  if (w === "be") return (tense === "Prt" ? (person === "Sg1" || person === "Sg3" ? "was" : "were") : person === "Sg1" ? "am" : person === "Sg3" ? "is" : "are") + r;
  // Tapaa kuvaava adverbi ensin (physically move): aikamuoto verbille, ei adverbille (physicallied move; 09.12.)
  if (/^\p{L}+ly$/u.test(w) && rest.length && !/ly$/.test(rest[0])) { const [v, ...r2] = rest; return w + " " + senVerb([v, ...r2].join(" "), tense, person); }
  if (tense === "Prt") return senPast(w) + r;
  return (person === "Sg3" ? sen3sg(w) : w) + r;
}
const SEN_NO_PL = /^((every|some|any|no)(one|body|thing)|nothing|who|what|which|whom|whose|he|she|it|they|we|you|i|me|him|her|us|them|this|that|these|those|all|both|each|none)$/i;
const senPlural = (g) => { if (SEN_NO_PL.test(String(g).trim()) || /ly$/.test(String(g).trim())) return g; const [w, ...r] = String(g).split(" "); const last = r.length ? r.pop() : w; const pl = ({ __proto__: null, man: "men", woman: "women", child: "children", person: "people", foot: "feet", tooth: "teeth", mouse: "mice", goose: "geese", reindeer: "reindeer", sheep: "sheep", fish: "fish", knife: "knives", wife: "wives", wolf: "wolves", life: "lives", leaf: "leaves" })[last] || (/(s|sh|ch|x|z)$/.test(last) ? last + "es" : /[^aeiou]y$/.test(last) ? last.slice(0, -1) + "ies" : last + "s"); return r.length || w !== last ? [w, ...r, pl].join(" ") : pl; };
// Saamen sanalle, jolla ei ole englanninkielistä merkitystä: englannin Wiktionaryn käännöstaulukot takaperin,
// suoraan (se) tai sanakirjan norjankielisen merkityksen kautta (nb); molemmat ihmisten tekemiä
let SEN_REV = null;
// Karkea sana ei kelpaa suomen tai norjan kautta löytyneeksi (bijadit "panna" -> they fucked home); suora saamen osuma (se) kelpaa
const SEN_RUDE = /^(?:(?:fuck\p{L}*|shit|crap|piss|cunt|dick|cock|prick|bitch|whore|slut|arse|bugger|wank)(?!\p{L})|(?:shag|screw|bang|ball)\|verb)/iu;
function senRevGloss(lemma) {
  if (lemma === "bijadit") return "to set off";  // bijadit: lähteä, sette av gårde
  const d = enlDict(); if (!d || !Object.keys(d).length || !lemma) return null;
  if (!SEN_REV) { SEN_REV = { se: new Map(), nb: new Map(), fi: new Map() }; for (const [k, v] of Object.entries(d)) { for (const x of v.se || []) if (!SEN_REV.se.has(x)) SEN_REV.se.set(x, k); if (SEN_RUDE.test(k)) continue; for (const x of v.nb || []) if (!SEN_REV.nb.has(x)) SEN_REV.nb.set(x, k); for (const x of v.fi || []) if (!SEN_REV.fi.has(x)) SEN_REV.fi.set(x, k); } }
  const fmt = (k) => { const [w, pos] = k.split("|"); return pos === "verb" ? "to " + w : w; };
  if (SEN_REV.se.has(lemma)) return fmt(SEN_REV.se.get(lemma));
  let nb = []; try { nb = all("SELECT m.translations FROM meanings m JOIN dictionary d ON d.id = m.word_id WHERE d.sme_lemma = ? AND m.lang = 'nob' ORDER BY m.nr LIMIT 2", [lemma]).flatMap((r) => String(r.translations || "").split(/[,;]\s*/)); } catch (e) { /* ei taulua */ }
  for (const x of nb) { const k = SEN_REV.nb.get(x.trim().replace(/^(å|en|ei|et) /, "")); if (k) return fmt(k); }
  // suomen merkityksen kautta (sanakirjan suomi + Wiktionaryn englanti–suomi-taulukot, molemmat ihmisten tekemiä; 09.12.)
  let fi = []; try { fi = all("SELECT m.translations FROM meanings m JOIN dictionary d ON d.id = m.word_id WHERE d.sme_lemma = ? AND m.lang = 'fin' ORDER BY m.nr LIMIT 2", [lemma]).flatMap((r) => String(r.translations || "").split(/[,;]\s*/)); } catch (e) { /* ei taulua */ }
  for (const x of fi) { const k = SEN_REV.fi.get(x.trim()); if (k) return fmt(k); }
  return null;
}
function smeEngRealize(toks, words) {  // virkkeittäin: kysymys ja subjekti kunkin virkkeen omia
  const out = []; let a = 0;
  for (let k = 0; k < toks.length; k++) if (/[.!?]/.test(toks[k].punct || "") || k === toks.length - 1) { out.push(...smeEngRealize1(toks.slice(a, k + 1), words.slice(a, k + 1))); a = k + 1; }
  return out.length === words.length ? out : words;
}
// Vertailu- ja yliaste englanniksi (stuorát = bigger, buoret = better, stuorámus = biggest)
const SEN_COMP_IRR = { __proto__: null, good: ["better", "best"], bad: ["worse", "worst"], much: ["more", "most"], many: ["more", "most"], little: ["less", "least"], far: ["farther", "farthest"], well: ["better", "best"] };
function senDegree(g, sup) {
  const w = String(g || "").replace(/^(a|an|the) /, "").trim();
  if (!w || /^\[/.test(w)) return g;
  if (SEN_COMP_IRR[w]) return SEN_COMP_IRR[w][sup ? 1 : 0];
  if (/ /.test(w) || /(ful|ous|ive|ing|ed|less|ic|al|ble)$/.test(w) || (w.match(/[aeiouy]+/g) || []).length > 2) return (sup ? "most " : "more ") + w;
  if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + (sup ? "iest" : "ier");
  if (/e$/.test(w)) return w + (sup ? "st" : "r");
  if (/^[^aeiou]*[aeiou][^aeiouwxy]$/.test(w)) return w + w.slice(-1) + (sup ? "est" : "er");  // big -> bigger
  return w + (sup ? "est" : "er");
}
function senLemmaOf(surf) {  // tuntemattomaksi jääneen sanan perusmuoto taivutustaulukoista (oma kopio, alkuperäinen token ennallaan)
  const w = String(surf || "").toLowerCase(); if (!w || /[^\p{L}-]/u.test(w)) return null;
  let ls = []; try { ls = all("SELECT DISTINCT d.sme_lemma AS l FROM paradigms p JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ? LIMIT 4", [w]).map((r) => r.l); } catch (e) { /* vanha */ }
  if (!ls.includes(w)) ls.push(w);
  for (const l of ls) { const g = senRevGloss(l); if (g) return { lemma: l, gloss: g }; }
  return null;
}
// Taivutetun saamen sanan englanti perusmuodon kautta, monikon nominatiivi monikkona (bargit = workers; 09.12.)
function senSurfaceGloss(w) {
  const r = senLemmaOf(w); if (!r) return null;
  const g = r.gloss.replace(/^to /, "");
  let pl = false; try { pl = r.lemma !== String(w).toLowerCase() && all("SELECT 1 FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ? AND d.sme_lemma = ? AND t.tag = 'Pl+Nom' LIMIT 1", [String(w).toLowerCase(), r.lemma]).length > 0; } catch (e) { /* vanha */ }
  return pl && !/ /.test(g) ? senPlural(g) : g;
}
// Adjektiivi ilman analyysin sanaluokkaa: attribuuttimuoto tai sanakirjassa vain adjektiivina (váttis, ođas): ei artikkelia
// predikatiivin eteen (Sámi giella lea váttis = … is difficult, ei "is a difficult"; 09.12.)
const SEN_ART_OBJ = (cs, g) => "the ";
const SEN_COLL = { __proto__: null, guovttis: "two", golmmas: "three", njealjis: "four", viđas: "five", guđas: "six", čiežas: "seven", gávccis: "eight", ovccis: "nine", logis: "ten" };
const SEN_PO = { __proto__: null, birra: "about", vuostá: "against", lusa: "to", lute: "to", guvlui: "towards", "maŋŋá": "after", "maŋis": "after", haga: "without", badjel: "over", vuolde: "under", "čađa": "through", gaskkas: "between", "bálddas": "next to", ovddas: "in front of", duohken: "behind", dihte: "because of", "geažil": "because of", mielde: "along", ovdal: "before", alde: "on", ala: "on" };
const SEN_PO_PRON = { __proto__: null, mu: "me", du: "you", su: "him", min: "us", din: "you", sin: "them", munno: "us", dudno: "you", sudno: "them", munnje: "me" };
// Ainesanat ja abstraktit ilman artikkelia (I need help, I don't eat meat, Do you want coffee)
const SEN_MASS = /^(home|school|work|town|church|bed|time|help|meat|coffee|tea|water|milk|bread|food|money|snow|ice|rain|music|love|advice|information|news|weather|study|studies|abuse|sugar|salt|butter|wine|beer|juice|soup|rice|blood|fire|wood|grass|sand|gold|silver|paper|glass|work|homework|luck|peace|health|knowledge|language)$/;
function senIsAdj(surf, inf) {
  if ((inf?.tags || []).some((x) => /^(Attr|Comp|Superl)/.test(x))) return true;
  try { const ps = all("SELECT DISTINCT pos FROM dictionary WHERE sme_lemma = ?", [String(surf || "").toLowerCase()]).map((r) => r.pos); return ps.includes("A") && !ps.includes("N"); } catch (e) { return false; }
}
const SEN_COMMON = { __proto__: null, stoahkat: ["^to be noisy", "to play"], buohcci: ["^(the |a )?patient", "sick"] };
function smeEngRealize1(toks, words) {
  words = words.map((x) => [...x]);
  toks = toks.map((t, k) => { if (!(t.unknown && !t.lemma && !t.name) || !/^\[/.test(String(words[k][0] || ""))) return t; const r = senLemmaOf(t.clean); if (!r) return t; words[k][0] = r.gloss; return { ...t, lemma: r.lemma, unknown: false }; });
  const out = words.map((x) => [...x]), info = toks.map((t) => { const sf = String(t.clean || "").toLowerCase(); if ((t.punct && !t.clean) || t.fixed || (t.name && typeof sentNameCase === "function" && sentNameCase(t))) return null; if ((t.unknown || (t.name && !t.lemma)) && !(t.unknown && t.lemma) && !(SEN_NEG[sf] !== undefined || SEN_PRON[sf] || SEN_GEN[sf] || SEN_LOC[sf] || /^(go|gal|de|das|dás|dan|dat|dát|dán|diet|dien|duot|daid|dáid|ieš|ieža|maid|(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai)ge)$/.test(sf))) return null; return senTags(t); });
  const tagOf = (i, re) => (info[i]?.tags || []).find((x) => re.test(x));
  const isQ = toks.some((t) => /\?/.test(t.punct || ""));
  const whole = toks.map((t) => t.clean || "").filter(Boolean).join(" ").toLowerCase();
  if (SEN_PHRASE[whole]) { out.forEach((x, k) => { x[0] = k === 0 ? SEN_PHRASE[whole] : ""; }); return out; }
  // Kyltti: <tekeminen> buorggos = No smoking / No parking (ennen "The smoking prohibited"; testi 10.12.)
  if (toks.length === 2 && String(toks[1].clean || "").toLowerCase() === "buorggos") {
    const g = String(out[0][0] || "").replace(/^(the|a|an)\s+/i, "").trim();
    if (/^[a-z]+ing$/i.test(g)) { out[0][0] = "No " + g.toLowerCase(); out[1][0] = ""; return out; }
    if (g) { out[0][0] = g.charAt(0).toUpperCase() + g.slice(1); out[1][0] = "prohibited"; return out; }
  }
  // Passiivin partisiippi yksinään (kyltti): Giddejuvvon = Closed, Čállojuvvon = Written (yötyö 10.12.)
  { const w1 = toks.map((t, k) => k).filter((k) => /\p{L}/u.test(toks[k].clean || ""));
    if (w1.length === 1 && /(juvvon|uvvon|ovvon)$/i.test(toks[w1[0]].clean || "") && /t$/.test(toks[w1[0]].lemma || "")) {
      const g = String(out[w1[0]][0] || "").replace(/^to /, "").split(/[,;]\s*/)[0];
      if (g && /^[a-z]+$/.test(g)) out[w1[0]][0] = senPP(g);
    } }
  // Merkitys yhteydestä: valitaan sanakirjan englanninkielisistä merkityksistä se, jota rakenne vaatii (09.12.)
  const nextC = (i) => toks.findIndex((x, k) => k > i && !(x.punct && !x.clean));
  if (isQ && /^gos$/i.test(String(toks[0]?.clean || "")) && toks.filter((x) => x.clean).length <= 3) {  // Gos (don) boađát? = Where are you from?
    const b = toks.findIndex((x, k) => k > 0 && x.lemma === "boahtit" && (info[k]?.tags || []).some((g) => /^Ind\+Prs\+/.test(g)));
    if (b > 0) { const fin0 = (info[b].tags || []).find((g) => /^Ind\+Prs\+(Sg2|Pl2|Du2)$/.test(g)) || (info[b].tags || []).find((g) => /^Ind\+Prs\+/.test(g)); const p = fin0.split("+")[2];
      out.forEach((x, k) => { x[0] = ""; }); out[0][0] = "Where " + ({ __proto__: null, Sg1: "am I", Sg3: "is he", Pl1: "are we", Pl3: "are they", Du1: "are we", Du3: "are they" }[p] || "are you") + " from"; return out; }
  }
  for (let i = 0; i < toks.length; i++) {
    const inf = info[i]; if (!inf) continue;
    const lem = toks[i].lemma || "", n = nextC(i), ni = n >= 0 ? info[n] : null, g0 = String(out[i][0] || "");
    const adjEss = ni && (ni.pos === "A" || (ni.tags || []).some((g) => /(^|\+)Ess$/.test(g)) || /^dego$/i.test(String(toks[n].clean || "")));
    const fin = (inf.tags || []).some((g) => /^Ind\+(Prs|Prt)\+/.test(g));
    // Tavallisin merkitys ensin (mánát stohket = the children play, ei "are noisy"; buohcci = sick, ei "patient"; 25.12.)
    { const cm = SEN_COMMON[lem || inf.surf || ""]; if (cm && !toks[i].choice && new RegExp(cm[0]).test(g0)) out[i][0] = cm[1]; }
    if (lem === "šaddat" && fin && adjEss) out[i][0] = "to become";
    else if (lem === "šaddat" && fin && ni && (ni.tags || []).includes("Inf")) { out[i][0] = "to have"; out[n][0] = "to " + String(out[n][0] || "").replace(/^to /, ""); info[n] = null; }
    // ei kun adjektiivin/järjestysluvun jälkeen tulee paikka (orun nuppi etášas = I live on the second floor; testi 10.12.)
    else if (lem === "orrut" && fin && adjEss && !(info[nextC(n)]?.tags || []).some((g) => /(Loc|Ill)$/.test(g))) out[i][0] = "to seem";
    else if (lem === "lohkat" && fin && i > 0 && /,/.test(String(toks[i - 1].punct || "")) && n >= 0 && (SEN_PRON[ni?.surf || ""] || toks[n].name)) {  // ..., lohká son = he says
      const prt = (inf.tags || []).some((g) => /^Ind\+Prt/.test(g)), sj = SEN_PRON[ni?.surf || ""] ? (SEN_PRON[ni.surf][0] === "he" && /she/i.test(String(out[n][0])) ? "she" : SEN_PRON[ni.surf][0]) : out[n][0];
      out[i][0] = sj + " " + (prt ? "said" : SEN_PRON[ni?.surf || ""] && !/^(he|she)$/.test(sj) ? "say" : "says"); out[n][0] = ""; info[i] = null; info[n] = null; continue;
    }
    const comp = (inf.tags || []).some((g) => /^Comp\+/.test(g)), sup = (inf.tags || []).some((g) => /^Superl\+/.test(g));
    // Mii leat váibasat = We are tired, ei "more tired": sama muoto on monikon nominatiivi; vertailu vain, kun go seuraa (25.12.)
    const plPred = comp && !sup && (inf.tags || []).includes("Pl+Nom") && i > 0 && /^(leat|leatgo|leaba|letne|leahppi|leigga|leimme|leidde|ledje|ledjego|leimmet|leiddet|lehpet|eai|eat|ehpet)$/i.test(String(toks[i - 1]?.clean || "")) && !/^go$/i.test(String(toks[i + 1]?.clean || ""))
      && !toks.slice(0, i).some((x) => /^(vel|ain|olu|ollu|veaháš|mađe|dađe)$/i.test(x.clean || ""));
    if (plPred && inf.pos === "A" && g0 && !/^\[/.test(g0)) { out[i][0] = g0.replace(/^(to|a|an|the) /, "").split(/,\s*/)[0]; info[i] = { ...inf, pos: "Adeg" }; }
    if ((comp || sup) && !plPred && inf.pos === "A" && g0 && !/^\[/.test(g0)) { out[i][0] = senDegree(g0.replace(/^to /, "").split(/,\s*/)[0], sup); if (sup && !(i > 0 && (info[i - 1]?.tags || []).some((x) => /Gen$/.test(x)))) out[i][0] = "the " + out[i][0]; info[i] = { ...inf, pos: "Adeg" }; }
  }
  { const m = toks.findIndex((x) => /^mađe$/i.test(String(x.clean || ""))), d = toks.findIndex((x) => /^dađe$/i.test(String(x.clean || "")));  // mađe stuorát, dađe buoret = the bigger, the better
    if (m >= 0 && d > m) { out[m][0] = m === 0 ? "The" : "the"; out[d][0] = "the"; info[m] = null; info[d] = null; } }
  let finRec = null;
  let subjPerson = null, subjSeen = false;
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i]; let inf = info[i];
    // Kielteinen käsky: Ále mana = Don't go, Allet = Don't (09.12.); ále jää usein ilman analyysia
    if (/^(ále|ale|alli|allet|allot|allo)$/i.test(String(t.clean || ""))) {
      const nv = toks.findIndex((x, k) => k > i && !(x.punct && !x.clean));
      if (nv > 0) { out[i][0] = "don't"; const g = String(out[nv][0] || "").replace(/^to /, "").replace(/\/.*$/, ""); out[nv][0] = g; info[nv] = null; subjSeen = true; continue; }
    }
    // Kääntämättä jäänyt saamen sana (Hivsset: englannin merkitys "(earth)-closet" hylättiin): Wiktionary-reitti kuten
    // tuntemattomalle (yötesti 11.12.); erisnimet (iso alkukirjain perusmuodossa) jäävät
    if (!t.inchAlg && String(out[i][0] || "") && String(out[i][0] || "").toLowerCase() === String(t.clean || "").toLowerCase()) {
      // Virkkeen alussa isolla (Hivsset): vain jos pienellä kirjoitettu sana on sanakirjan substantiivi eikä iso asu ole nimi
      // (Biret, Máhtte jäävät)
      const low = String(t.clean).toLowerCase();
      let commonN = false;
      try { commonN = i === 0 && !t.lemma && all("SELECT pos FROM dictionary WHERE sme_lemma = ? LIMIT 1", [low])[0]?.pos === "N" && !all("SELECT 1 FROM dictionary WHERE sme_lemma = ? LIMIT 1", [t.clean]).length; } catch (e) { /* vanha */ }
      const rg = t.lemma && !/^\p{Lu}/u.test(t.lemma) ? senRevGloss(t.lemma) : commonN ? senRevGloss(low) : null;
      if (rg) out[i][0] = commonN && !SEN_MASS.test(rg) ? "The " + rg : rg.replace(/^to /, "");
    }
    if (!inf) { if (!(t.punct && !t.clean) && !subjSeen && i === 0) subjSeen = true; continue; }
    const s = inf.surf, nxt = toks.findIndex((x, k) => k > i && !(x.punct && !x.clean));
    // Sámi substantiivin edellä = Sámi (Sámi giella = Sámi language, ei "Sami person language"; 09.12.)
    if (s === "sámi" && nxt >= 0 && (info[nxt]?.tags || []).some((x) => /^(Sg|Pl)\+/.test(x)) && info[nxt]?.pos !== "V") { out[i][0] = "Sámi"; continue; }
    // Kollektiivinen lukusana subjektina (Gávccis jienastedje = Eight voted, ei "Eight they voted"; 09.12.)
    if (!subjSeen && /^(guovttis|golmmas|njealjis|viđas|guđas|čiežas|gávccis|ovccis|logis)$/.test(s)) { subjSeen = true; out[i][0] = SEN_COLL[s]; continue; }
    // Yksinään tervehdyksenä: Bures! = Hello!
    if (s === "bures" && toks.filter((x) => !(x.punct && !x.clean)).length === 1) { out[i][0] = "hello"; continue; }
    if (/^(veahá|veaháš|veahás)$/.test(s)) { out[i][0] = "a little"; continue; }
    // hui = very (ei porojen ajohuuto); hui/nu ollu + substantiivi = a lot of / so much (yötyö 09.12.)
    if (s === "hui" && nxt >= 0 && toks[nxt].clean) { out[i][0] = String(toks[nxt].clean).toLowerCase() === "ollu" ? "" : "very"; continue; }
    if (/^(ollu|ollut)$/.test(s) && nxt >= 0 && /^(N|)$/.test(info[nxt]?.pos ?? "x") && (info[nxt]?.tags || []).some((g) => /^(Sg|Pl)\+(Gen|Acc|Nom)$/.test(g)) && !SEN_PO[String(toks[nxt].clean || "").toLowerCase()]) {
      const plN = (info[nxt].tags || []).some((g) => /^Pl\+/.test(g)) && !(info[nxt].tags || []).some((g) => /^Sg\+/.test(g));
      out[i][0] = s === "ollut" ? "many" : "a lot of"; continue;  // ollut girjjit = many books
    }
    if (s === "ollu" && i > 0 && String(toks[i - 1].clean || "").toLowerCase() === "hui") { out[i][0] = "very much"; continue; }
    // Jälkiasema: substantiivi/pronomini + birra = about X (Son hupmá mu birra = He speaks about me; evttohusa vuostá = against the proposal)
    if (SEN_PO[s] && i > 0 && !(nxt >= 0 && /^(ovdal|maŋŋá|maŋŋel|badjel|čađa|birra)$/.test(s) && (info[nxt]?.tags || []).some((x) => /^(Sg|Pl)\+Gen$/.test(x)))) {
      const p = (() => { for (let k = i - 1; k >= 0; k--) if (!(toks[k].punct && !toks[k].clean)) return k; return -1; })();
      const ps = p >= 0 ? String(toks[p].clean || "").toLowerCase() : "", pt = p >= 0 ? info[p]?.tags || [] : [];
      const objOk = p >= 0 && out[p][0] && (SEN_PO_PRON[ps] || pt.some((x) => /\+(Gen|Acc)$/.test(x)));
      if (objOk && !/^(in|to|with|from|as|about|against) /.test(String(out[p][0]))) {
        const motion = toks.slice(0, p).some((x) => /^(vázzit|čuoigat|viehkat|ruohttat|vuodjit|girdit|mannat|johtit|vázzašit)$/.test(x.lemma || ""));
        const prep = s === "birra" && motion ? "around" : SEN_PO[s];
        let o = SEN_PO_PRON[ps] || String(out[p][0]);
        if (!SEN_PO_PRON[ps] && (info[p]?.pos === "N" || (!info[p]?.pos && !senIsAdj(ps, info[p]))) && !/^(the|a|an|my|your|his|her|our|their|this|that|these|those) /i.test(o) && !/^\p{Lu}/u.test(o) && !SEN_MASS.test(o)) o = "the " + o;
        // Määrite edellä (10 000 jagi ovdal, gaskavahku ija mielde): prepositio koko lausekkeen eteen, ei artikkelia
        let k0 = p;
        while (k0 > 0 && !(toks[k0 - 1].punct && !toks[k0 - 1].clean) && (/^\d[\d\s]*$/.test(String(toks[k0 - 1].clean || "")) || (info[k0 - 1]?.tags || []).some((x) => x === "Attr" || x === "Num") || ((info[k0 - 1]?.tags || []).some((x) => /^(Sg|Pl)\+Gen$/.test(x)) && !(info[k0 - 1]?.tags || []).some((x) => /\+Acc$/.test(x))) || info[k0 - 1]?.pos === "Num")) k0--;
        if (k0 < p) { out[k0][0] = prep + " " + out[k0][0]; out[i][0] = ""; continue; }
        out[p][0] = prep + " " + o; out[i][0] = ""; continue;
      }
    }
    if (s === "go" && isQ && i > 0) { out[i][0] = ""; continue; }
    if (s === "go" && i > 0) { out[i][0] = /(er|more)$/.test(String(out[i - 1][0] || "")) ? "than" : "when"; continue; }
    const DEM = { __proto__: null, dát: "this", dán: "this", dat: i === 0 ? "that" : "it", dan: "it", diet: "that", dien: "that", duot: "that", duon: "that", dáid: "these", daid: "them", dáin: "these", dain: "those" };
    if (DEM[s] !== undefined) { const nN = nxt >= 0 && (info[nxt]?.tags || []).some((x) => /^(Sg|Pl)\+/.test(x)) && info[nxt]?.pos === "N"; out[i][0] = nN && s === "dan" ? "that" : nN && s === "dat" ? "that" : DEM[s]; if (i === 0) subjSeen = true; continue; }
    if (s === "ieš" || s === "ieža") { out[i][0] = ({ __proto__: null, Sg1: "myself", Sg2: "yourself", Pl1: "ourselves", Pl2: "yourselves", Pl3: "themselves" })[subjPerson] || "himself"; continue; }
    if (s === "maid" && i === 0 && isQ) { out[i][0] = "what"; continue; }
    // Relatiivinen maid substantiivin jälkeen (Gávdnen gahpira maid ledjen láhppán = I found the cap that I had lost; yötyö 09.12.)
    if (s === "maid" && i > 1 && ["N", ""].includes(info[i - 1]?.pos ?? "x") && (info[i - 1].tags || []).some((g) => /^(Sg|Pl)\+(Nom|Acc|Gen)$/.test(g))) {
      const fin = (x) => x?.pos === "V" && (x.tags || []).some((g) => /(Sg|Du|Pl)[123]$/.test(g));
      const pron = (x) => x && x.pos !== "V" && (x.tags || []).includes("Nom") && !(x.tags || []).some((g) => /^(Sg|Pl)\+/.test(g));
      const before = info.slice(0, i - 1).some(fin), after = fin(info[i + 1]) || pron(info[i + 1]) && fin(info[i + 2]);
      if (before && after && !toks.slice(0, i).some((t) => /[,;:]/.test(t.punct || ""))) {
        // Pudonnut subjekti verbin persoonasta (ledjen = I had)
        const per = fin(info[i + 1]) ? ((info[i + 1].tags || []).join(" ").match(/(Sg1|Sg2|Du1|Du2|Pl1|Pl2|Pl3)\b/) || [])[1] : null;
        out[i][0] = "that" + (per ? " " + { __proto__: null, Sg1: "I", Sg2: "you", Du1: "we", Du2: "you", Pl1: "we", Pl2: "you", Pl3: "they" }[per] : "");
        continue;
      }
    }
    if (s === "bures" && String(toks[nxt]?.clean || "").toLowerCase() === "boahtin") { out[i][0] = "Welcome"; out[nxt][0] = ""; info[nxt] = null; continue; }
    if (s === "bures") { out[i][0] = "well"; continue; }
    if (s === "mannan" && nxt >= 0 && /^(jagi|vahku|mánu|geasi|dálvvi|giđa|čavčča|ija|eahkeda|vuossárgga|maŋŋebárgga|gaskavahku|duorastaga|bearjadaga|lávvardaga|lávvordaga|sotnabeaivvi|mánnodaga)$/.test(String(toks[nxt].clean || "").toLowerCase())) { out[i][0] = "last"; continue; }
    if (s === "gal") { out[i][0] = ""; continue; }
    if (s === "de" && i === 0) { out[i][0] = "then"; continue; }
    if (nxt >= 0 && isQ && String(toks[nxt].clean || "").toLowerCase() === "go") { inf = { ...inf, clit: "go" }; info[i] = inf; }  // kopio: senTags-välimuistin oliota ei saa muuttaa (25.12.)
    if ((/^\[/.test(String(out[i][0] || "")) || String(out[i][0] || "").split(" ").length > 3) && t.lemma && !t.inchAlg) { const rg = senRevGloss(t.lemma); if (rg) out[i][0] = rg; }
    // Yhdyssanan osa hakasulkeissa (Hotel [bargit]): osan perusmuoto taivutustaulukoista, sitten sama Wiktionary-reitti (09.12.)
    if (/\S \[[\p{L}-]+\]|\[[\p{L}-]+\] \S/u.test(String(out[i][0] || ""))) out[i][0] = String(out[i][0]).replace(/\[([\p{L}-]+)\]/gu, (m, w) => senSurfaceGloss(w) || m);
    out[i][0] = String(out[i][0] || "").replace(/^(?:a |the )?(?:north )?s[aá]a?mi language$/i, "Sámi").replace(/^(\p{Lu}\p{Ll}+) language$/u, "$1");  // Norwegian language = Norwegian
    let glossNow = out[i][0];
    if (toks[i].command && !toks[i].choice && /^to \p{Ll}/u.test(glossNow)) { out[i][0] = glossNow.replace(/^to /, ""); subjSeen = true; continue; }  // Riŋge doaktárii! = Call (25.12.)
    // Persoonapronominit
    if (SEN_PRON[s] && !(s === "mii" && isQ && i === 0 && !tagOf(nxt, /Pl1$/))) { const [e, p] = SEN_PRON[s]; out[i][0] = s === "son" && /she/i.test(glossNow) ? "she" : e; subjPerson = p; subjSeen = true; continue; }
    if (s === "mii" && isQ) { out[i][0] = "what"; continue; }
    // leat + genetiivipronomini lauseen lopussa = mine/yours (Dát girji lea mu = This book is mine; yötyö 09.12.)
    if (SEN_GEN[s] && i > 0 && (/[.!?]/.test(t.punct || "") || nxt < 0) && SEN_LEAT.has(String(toks[i - 1].clean || "").toLowerCase())) {
      const own = { __proto__: null, mu: "mine", du: "yours", su: "his", min: "ours", din: "yours", sin: "theirs", munno: "ours", dudno: "yours", sudno: "theirs" }[s];
      if (own) { out[i][0] = own; continue; }
    }
    if (/^(guhte|guđet)$/.test(s) && nxt >= 0 && (info[nxt]?.pos === "N" || /^(Sg|Pl)\+Nom$/.test((info[nxt]?.tags || [])[0] || ""))) { out[i][0] = "which"; continue; }
    if (SEN_GEN[s] && (t.lemma === "" || /^(mun|mon|don|son|mii|dii|sii|moai|doai|soai)$/.test(t.lemma))) { const n = nxt >= 0 ? info[nxt] : null; out[i][0] = n && (n.tags || []).some((x) => /^(Sg|Pl|Comp|Superl)\+|^Attr$/.test(x)) && !(n.tags || []).some((x) => /^(Ind|Inf|PrfPrc)/.test(x)) ? SEN_GEN[s][0] : SEN_GEN[s][1]; continue; }  // + mu buoremus ustit = my best friend
    if (SEN_ILL[s]) { out[i][0] = SEN_ILL[s]; continue; }
    if (/^(das|dás)$/.test(s) && i === 0 && nxt >= 0 && SEN_LEAT.has(info[nxt]?.surf || "")) { out[i][0] = "It"; out[nxt][0] = tagOf(nxt, /Prt/) ? "had" : "has"; info[nxt] = null; subjSeen = true; continue; }
    // Nieiddas lea heasta = The girl has a horse; Galbarihcis eai leat bánit = Turtles do not have teeth
    if (!SEN_LOC[s] && (inf.tags || []).some((g) => /^(Sg|Pl)\+Loc$/.test(g)) && !subjSeen && nxt >= 0 && (SEN_LEAT.has(info[nxt]?.surf || "") || SEN_NEG[info[nxt]?.surf || ""] !== undefined) && !/^\[/.test(glossNow)) {
      const pl = (inf.tags || []).some((g) => g === "Pl+Loc") && !(inf.tags || []).some((g) => g === "Sg+Loc");
      const subj = (i === 0 && !/^\p{Lu}/u.test(glossNow) ? "The " : "") + (pl ? senPlural(glossNow) : glossNow);
      const aft = toks.findIndex((x, k) => k > nxt && !(x.punct && !x.clean)), aftPos = aft > 0 ? info[aft]?.pos || "" : "";
      const aftNP = aftPos === "A" && (info[aft].tags || []).includes("Attr") && !(info[aft].tags || []).some((g) => /\+Nom$/.test(g));  // Nieiddas lea vilges heasta = The girl has a white horse
      if (SEN_LEAT.has(info[nxt].surf) && /^(A|V)$/.test(aftPos) && !aftNP) { out[i][0] = "in " + String(glossNow).replace(/^in /, ""); out[nxt][0] = tagOf(nxt, /Prt/) ? "it was" : "it is"; info[nxt] = null; subjSeen = true; continue; }  // Beaivečuovggas lea buorre bargat = In daylight it is good to work
      if (SEN_LEAT.has(info[nxt].surf)) { const prt = !!tagOf(nxt, /Prt/); out[i][0] = subj; out[nxt][0] = prt ? "had" : pl ? "have" : "has"; info[nxt] = null; subjSeen = true; continue; }
      const v = toks.findIndex((x, k) => k > nxt && SEN_LEAT.has(info[k]?.surf || ""));
      if (v > 0) { const prt = !!tagOf(v, /Prt/) || (info[v].tags || []).includes("PrfPrc"); out[i][0] = subj; out[nxt][0] = prt ? "did not" : pl ? "do not" : "does not"; out[v][0] = "have"; info[nxt] = null; info[v] = null; subjSeen = true; continue; }
    }
    if (/^(dás|dáppe|deike)$/.test(s)) { out[i][0] = "here"; continue; }
    if (s === "dohko") { out[i][0] = "there"; continue; }
    if (/^(das|doppe)$/.test(s)) { out[i][0] = s === "das" && i > 0 && (info[i - 1]?.tags || []).some((g) => /^Ind\+/.test(g)) ? "it" : "there"; continue; }
    if (s === "ruovttus") { out[i][0] = "at home"; continue; }
    if (s === "ruoktot" || s === "ruoktut") { out[i][0] = "home"; continue; }
    if (s === "eret" && i > 0 && (info[i - 1]?.tags || []).some((g) => /Loc$/.test(g))) { out[i - 1][0] = "from " + String(out[i - 1][0]).replace(/^in /, ""); out[i][0] = ""; continue; }
    // Omistus: Mus lea X = I have X
    if (SEN_LOC[s] && nxt >= 0 && (SEN_LEAT.has(info[nxt]?.surf || "") || /^(leat|leahkit)$/.test(toks[nxt].lemma || ""))) {
      const p = SEN_LOC[s], prt = !!tagOf(nxt, /Prt/);
      out[i][0] = SEN_SUBJ[p]; out[nxt][0] = prt ? "had" : p === "Sg3" ? "has" : "have"; info[nxt] = null; subjSeen = true; continue;
    }
    if (SEN_LOC[s] && nxt >= 0 && SEN_NEG[info[nxt]?.surf || ""] !== undefined) {
      const p = SEN_LOC[s], v = toks.findIndex((x, k) => k > nxt && (SEN_LEAT.has(info[k]?.surf || "") || /^(leat|leahkit)$/.test(x.lemma || "")));
      if (v > 0) { const prt = !!tagOf(v, /Prt/); out[i][0] = SEN_SUBJ[p]; out[nxt][0] = prt ? "did not" : p === "Sg3" ? "does not" : "do not"; out[v][0] = "have"; info[nxt] = null; info[v] = null; subjSeen = true; continue; }
    }
    // Kieltoverbi + pääverbi
    // Kielto + -ge rinnastuksessa (eat máhte lohkat eatge čállit = can't read or write; ii boađe iige čuojat = doesn't come or play)
    if (/^(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai)ge$/.test(s) && i > 0 && toks.slice(0, i).some((x) => SEN_NEG[String(x.clean || "").toLowerCase()] !== undefined)) { out[i][0] = "or"; continue; }
    const geNeg = /^(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai)ge$/.test(s), sN = geNeg ? s.slice(0, -2) : s;  // Mun inge dieđe = I don't know either
    if (SEN_NEG[sN] !== undefined && (geNeg || !t.lemma || /^(ii|ean)$/.test(t.lemma || "") || t.lemma === s)) {  // in = in (Mun in bora = I don't eat)
      const p = SEN_NEG[sN], v = toks.findIndex((x, k) => k > i && info[k] && (info[k].tags || []).some((g) => /ConNeg|PrfPrc/.test(g)));
      if (v > 0) {
        const vt = info[v].tags, past = vt.some((g) => /Prt\+ConNeg/.test(g)) || vt.some((g) => g === "PrfPrc") && !vt.some((g) => /ConNeg/.test(g));
        const g0 = String(out[v][0] || "").replace(/^to /, "");
        // Oktage ii boahtán = Nobody came (ei "Anyone didn't come"): kielto siirtyy subjektiin, verbi myöntömuotoon
        const pk = i > 0 ? String(toks[i - 1].clean || "").toLowerCase() : "";
        if (/^(oktage|aktage)$/.test(pk) && p === "Sg3" && g0 && !/^\[/.test(g0) && !SEN_MODAL[toks[v].lemma]) {
          const be = /^(leat|leahkit)$/.test(toks[v].lemma || "") || SEN_LEAT.has(info[v].surf);
          out[i - 1][0] = /^\p{Lu}/u.test(String(toks[i - 1].clean || "")) ? "Nobody" : "nobody";
          out[i][0] = ""; out[v][0] = be ? (past ? "was" : "is") : senVerb(g0, past ? "Prt" : "Prs", "Sg3");
          info[v] = null; info[i - 1] = null; subjSeen = true; continue;
        }
        // Kielteinen perfekti: in leat boahtán = I haven't come, it lean diehtán = you hadn't known (yötyö 09.12.)
        const isLeatV = /^(leat|leahkit)$/.test(toks[v].lemma || "") || SEN_LEAT.has(info[v].surf);
        const ppN = isLeatV ? toks.findIndex((x, k) => k > v && k <= v + 3 && info[k] && (info[k].tags || []).includes("PrfPrc") && !(x.punct && !x.clean)) : -1;
        if (ppN > 0 && !toks.slice(v, ppN).some((x) => /[,.;:!?]/.test(x.punct || ""))) {
          out[i][0] = past || /^lean$/i.test(String(toks[v].clean || "")) && p !== "Sg1" ? "hadn't" : p === "Sg3" ? "hasn't" : "haven't";
          out[v][0] = "";
          const pw = String(out[ppN][0] || "").replace(/^to /, ""), first = pw.split(" ")[0], rest = pw.split(" ").slice(1).map((x) => " " + x).join("");
          out[ppN][0] = /^(leat|leahkit)$/.test(toks[ppN].lemma || "") || /^leamaš$/i.test(String(toks[ppN].clean || "")) ? "been" : senPP(first) + rest;
          info[ppN] = null;
          // Välissä vel = yet lopussa (Son ii leat vel boahtán = He hasn't come yet), goasge = never (I have never been)
          for (let k = v + 1; k < ppN; k++) {
            const kw = String(toks[k].clean || "").toLowerCase();
            if (kw === "vel") { out[k][0] = ""; out[ppN][0] += " yet"; info[k] = null; }
            if (kw === "goasge" || kw === "goassege" || kw === "goassige") { out[k][0] = "never"; out[i][0] = out[i][0].replace(/n't$/, ""); info[k] = null; }
          }
        } else if (isLeatV) { out[i][0] = past ? (p === "Sg1" || p === "Sg3" ? "was not" : "were not") : p === "Sg1" ? "am not" : p === "Sg3" ? "is not" : "are not"; out[v][0] = ""; }
        else if (SEN_MODAL[toks[v].lemma]) { out[i][0] = SEN_MODAL[toks[v].lemma][past ? 1 : 0] + " not"; out[v][0] = ""; }
        else if (toks.slice(i + 1, v).some((x) => /^(goasge|goassege|goassige)$/i.test(String(x.clean || ""))) && g0 && !/ /.test(g0)) {
          // in goassege juga = I never drink, ii goassege boađe = he never comes (yötyö 10.12.)
          out[i][0] = "never"; out[v][0] = senVerb(g0, past ? "Prt" : "Prs", p);
          for (let k = i + 1; k < v; k++) if (/^(goasge|goassege|goassige)$/i.test(String(toks[k].clean || ""))) { out[k][0] = ""; info[k] = null; }
        }
        else { out[i][0] = past ? "did not" : p === "Sg3" ? "does not" : "do not"; out[v][0] = g0; }
        info[v] = null;
        // Arkikielen lyhenne kuten viitekäännöksissä (I don't eat meat, can't, won't; yötyö 09.12.: held +0,15, dev +0,6)
        out[i][0] = String(out[i][0]).replace(/\b(do|does|did|is|are|was|were|could|should|would|must|have|has|had) not\b/, "$1n't").replace(/\bcan not\b/, "can't").replace(/\bwill not\b/, "won't");
        if (geNeg) { if (String(out[v][0] || "")) out[v][0] += " either"; else out[i][0] += " either"; }
        if (!subjSeen && /^(Sg1|Sg2|Pl1|Pl2|Du1|Du2|Pl3|Du3)$/.test(p)) out[i][0] = SEN_SUBJ[p] + " " + out[i][0];
        subjSeen = true; continue;
      }
    }
    const fins = (inf.tags || []).filter((g) => /^Ind\+(Prs|Prt)\+(Sg|Pl|Du)\d$/.test(g)), fin = (subjPerson && fins.find((g) => g.endsWith(subjPerson))) || (inf.clit === "go" && !subjSeen && fins.find((g) => g.endsWith("Sg2"))) || (subjSeen && !subjPerson && fins.find((g) => /\+(Sg3|Pl3)$/.test(g))) || fins[0];
    if (fin && t.lemma === "lávet") { const [, tense, person] = fin.match(/^Ind\+(Prs|Prt)\+(\w+)$/); const nI = toks.findIndex((x, k) => k > i && k <= i + 3 && info[k] && (info[k].tags || []).includes("Inf")); if (nI > 0) { out[i][0] = (!subjSeen && person !== "Sg3" ? SEN_SUBJ[person] + " " : "") + (tense === "Prt" ? "used to" : "usually"); out[nI][0] = tense === "Prt" ? String(out[nI][0]).replace(/^to /, "") : senVerb(out[nI][0], "Prs", person); info[nI] = null; subjSeen = true; continue; } }  // láve biškut = usually screams }
    if (fin && (/^to /.test(glossNow) || (inf.pos === "V" && glossNow && !/^\[/.test(glossNow) && !/^\p{Lu}/u.test(glossNow)) || SEN_MODAL[t.lemma || ""] || /^(leat|leahkit)$/.test(t.lemma || "") || SEN_LEAT.has(s))) {
      const [, tense, person] = fin.match(/^Ind\+(Prs|Prt)\+(\w+)$/);
      const lem = t.lemma || (SEN_LEAT.has(s) ? "leat" : "");
      if (lem === "gullat" && nxt >= 0 && (info[nxt]?.tags || []).some((x) => /\+Ill$/.test(x))) glossNow = "to belong";  // gullá Jovnnii = belongs to Jovnna
      let v = SEN_MODAL[lem] ? SEN_MODAL[lem][tense === "Prt" ? 1 : 0] : /^(leat|leahkit)$/.test(lem) ? senVerb("be", tense, person) : senVerb(glossNow, tense, person);
      // leat + partisiippi = perfekti (lean boahtán = have come)
      const pasv = (k) => /(uvvon|ovvon)$/.test(String(toks[k].clean || "").toLowerCase()) && (info[k].pos === "V" || /^to /.test(String(out[k][0] || "")));  // lea čájehuvvon = has been shown
      // Ei pilkun yli (Go mun ledjen mánná, mun orron = When I was a child, I lived; yötyö 10.12.)
      const pp = toks.findIndex((x, k) => k > i && k <= i + (String(toks[i + 1]?.clean || "").toLowerCase() === "go" ? 4 : 3) && info[k] && !toks.slice(i, k).some((y) => /[,.;:!?]/.test(y.punct || "")) && ((info[k].tags || []).includes("PrfPrc") || pasv(k)));
      if (/^(leat|leahkit)$/.test(lem) && pp > 0) { v = (tense === "Prt" ? "had" : person === "Sg3" ? "has" : "have") + (pasv(pp) ? " been" : ""); out[pp][0] = senPP(String(out[pp][0] || "").replace(/^to /, "").split(" ")[0]) + String(out[pp][0] || "").replace(/^to /, "").split(" ").slice(1).map((x) => " " + x).join(""); info[pp] = null; }
      // modaalin jälkeen perusmuoto ilman to-sanaa
      if (SEN_MODAL[lem] || /^(háliidit|liikot|ádjánit)$/.test(lem)) { const inf2 = toks.findIndex((x, k) => k > i && k <= i + 3 && info[k] && (info[k].tags || []).includes("Inf")); if (inf2 > 0 && SEN_MODAL[lem]) { out[inf2][0] = String(out[inf2][0] || "").replace(/^to /, ""); info[inf2] = null; } }
      const pron = SEN_SUBJ[person];
      finRec = { i, v, tense, person, base: SEN_MODAL[lem] || /^(leat|leahkit)$/.test(lem) ? null : String(glossNow).replace(/^to /, ""), inserted: !subjSeen && person !== "Sg3", clit: inf.clit === "go" };
      if (inf.clit === "go") {  // kysymys: Leatgo don = Are you, Borratgo = Do you eat
        const nx2 = nxt >= 0 && String(toks[nxt].clean || "").toLowerCase() === "go" ? toks.findIndex((x, k) => k > nxt && !(x.punct && !x.clean)) : nxt;
        const sNext = nx2 >= 0 && SEN_PRON[info[nx2]?.surf || ""] ? nx2 : -1;
        const subj = sNext >= 0 ? "" : (person !== "Sg3" ? pron : "");
        if (/^(am|is|are|was|were|can|could|must|should|will|would|has|have|had)\b/.test(v)) { const [a, ...r] = v.split(" "); out[i][0] = a + (subj ? " " + subj : "") + (r.length ? " " + r.join(" ") : ""); if (sNext >= 0 && r.length) { out[i][0] = a; out[sNext][0] = out[sNext][0] + " " + r.join(" "); } }
        else { const aux = tense === "Prt" ? "did" : person === "Sg3" ? "does" : "do"; const base = String(glossNow).replace(/^to /, ""); if (sNext >= 0) { out[i][0] = aux; out[sNext][0] = (SEN_PRON[info[sNext].surf] || [""])[0] + " " + base; info[sNext] = null; } else out[i][0] = aux + (subj ? " " + subj : "") + " " + base; }
      } else out[i][0] = (!subjSeen && person !== "Sg3" ? pron + " " : "") + v;
      subjSeen = true; continue;
    }
    if ((inf.tags || []).some((g) => /^Imprt\+(Sg2|Pl2|Du2)$/.test(g)) && /^to /.test(glossNow) && (i === 0 && !isQ || !(inf.tags || []).some((g) => /^Ind\+(Prs|Prt)\+(Sg|Pl|Du)/.test(g)))) { out[i][0] = glossNow.replace(/^to /, ""); continue; }  // Mana = Go
    if ((inf.tags || []).includes("Inf") && /^to /.test(glossNow) === false && glossNow && !/^(be|have)$/.test(glossNow)) { out[i][0] = glossNow; continue; }
    // Substantiivit: monikko ja sijan prepositio
    const nts = (inf.tags || []).filter((g) => /^(Sg|Pl)\+(Nom|Acc|Gen|Loc|Ill|Com|Ess)$/.test(g)), nt = (["Sg+Nom", "Pl+Nom", "Sg+Acc", "Pl+Acc", "Sg+Loc", "Sg+Ill", "Pl+Loc", "Pl+Ill", "Sg+Com", "Pl+Com", "Sg+Gen", "Pl+Gen"].find((x) => nts.includes(x))) || nts[0] || ((inf.tags || []).includes("Ess") ? "Sg+Ess" : null);
    if (nt && glossNow && !/^\[/.test(glossNow) && !(inf.pos && !/^(N|Prop)$/.test(inf.pos))) {
      const [num, cs] = nt.split("+"); let g = glossNow;
      const numBefore = i > 0 && /^(guokte|golbma|njeallje|vihtta|guhtta|čieža|gávcci|ovcci|logi|čuohti|duhát|guovtti|golmma|njealji|viđa|guđa|\d+)$/.test(String(toks[i - 1].clean || "").toLowerCase()) && !/^1$/.test(String(toks[i - 1].clean || ""));
      if ((num === "Pl" || numBefore) && !/^\p{Lu}/u.test(g)) g = senPlural(g);
      const nextN = nxt >= 0 && (info[nxt]?.tags || []).some((x) => /^(Sg|Pl)\+/.test(x));
      const prevW = i > 0 ? String(out[i - 1][0] || "") : "", detBefore = /\b(my|your|his|her|our|their|the|a|an|this|that|these|those|its|\w+'s|\d+|two|three|four|five|many|all|every|some)$/i.test(prevW) || (i > 0 && (info[i - 1]?.tags || []).some((x) => /^(Sg|Pl)\+Gen$/.test(x) || x === "Attr"));
      const art = (inf.pos === "N" || (!inf.pos && !senIsAdj(s, inf) && !/(ble|ful|ous|ive|al|ic|less|y)$/.test(g))) && !/^\p{Lu}/u.test(g) && !detBefore && num === "Sg" && /^(Nom|Acc)$/.test(cs) && /\b(am|is|are|was|were|have|has|had)$/i.test(prevW) ? (/^[aeiou]/i.test(g) ? "an " : "a ") : "";
      if (!art && i > 1 && num === "Sg" && /^(Nom|Acc)$/.test(cs) && (inf.pos === "N" || !inf.pos) && info[i - 1]?.pos === "A" && /\b(am|is|are|was|were|have|has|had)$/i.test(String(out[i - 2][0] || "")) && !/^(a|an) /.test(String(out[i - 1][0]))) out[i - 1][0] = (/^[aeiou]/i.test(String(out[i - 1][0])) ? "an " : "a ") + out[i - 1][0];
      // Artikkeli yksikön substantiivin objektin ja sijaprepositioiden eteen (Oidnen beatnaga = I saw the dog, biilii = to the car; 09.12.)
      if (!art && i > 0 && num === "Sg" && inf.pos === "N" && !detBefore && !/^\p{Lu}/u.test(g) && /^(Acc|Ill|Loc|Com)$/.test(cs) && !SEN_MASS.test(g) && !/\b(last|next|whole|such|no|any|what|which|whose|each|hundred|thousand)$/i.test(prevW) && !/ /.test(g)) g = SEN_ART_OBJ(cs, g) + g;
      // Aikaväli: viikonpäivä/kuukausi Loc + seuraava Ill = from … to (mánnodagas bearjadahkii = from Monday to Friday; yötyö 10.12.)
      const span = cs === "Loc" && typeof SME_DAYS !== "undefined" && [toks[i], toks[i + 1]].every((x) => SME_DAYS.includes(x?.lemma || "") || SME_MONTHS.includes(x?.lemma || ""))
        && (info[i + 1]?.tags || []).some((x) => /(^|\+)Ill$/.test(x));
      g = cs === "Loc" ? (span || toks.slice(0, i).some((x) => /^(boahtit|vuolgit|máhccat|fárret|beassat|johtit)$/.test(x.lemma || "")) ? "from " : "in ") + g : cs === "Ill" ? "to " + g : cs === "Com" ? "with " + g : cs === "Ess" ? "as " + g : cs === "Gen" && nextN && !nts.includes(num + "+Acc") ? g + "'s" : art + g;
      // Ei yhden sanan tekstille (kyltti: Skuvla = School, ei "The school"; yötyö 10.12.)
      if (i === 0 && toks.filter((x) => /\p{L}/u.test(x.clean || "")).length > 1 && /^(Nom)$/.test(cs) && !/^\p{Lu}/u.test(g) && (inf.pos === "N" || !inf.pos) && !SEN_NO_PL.test(g.split(" ")[0]) && !/^(one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|\d)/i.test(g) && !/^(okta|guokte|golbma|njeallje|vihtta|guhtta|čieža|gávcci|ovcci|logi)$/.test(s)) g = "The " + g;  // ei "The who"
      { const pm = g.match(/^(in|to|with|from|as) (.+)$/); if (pm && i > 0 && /^(my|your|his|her|our|their)$/.test(String(out[i - 1][0] || ""))) { out[i - 1][0] = pm[1] + " " + out[i - 1][0]; g = pm[2]; } }  // mu beljiide = to my ears
      out[i][0] = g; if (cs === "Nom") subjSeen = true; continue;
    }
  }
  // Mus (ii) leat miella borrat = I (do not) want to eat; Mun lean ilus = I am happy
  for (let i = 1; i < toks.length; i++) {
    const sf = String(toks[i].clean || "").toLowerCase();
    if (sf === "miella" && /^(have|has|had)$/.test(String(out[i - 1][0] || "").split(" ").pop())) {
      const n = nextC(i); if (n > 0 && (senTags(toks[n]).tags || []).includes("Inf")) { out[i - 1][0] = String(out[i - 1][0]).replace(/(have|has|had)$/, (m) => m === "had" ? "wanted" : m === "has" ? "wants" : "want").replace(/(did|does|do) not wants?$/, "$1 not want"); out[i][0] = /^to /.test(String(out[n][0])) ? "" : "to"; }
    }
    if (sf === "ilus" && /\b(am|is|are|was|were|be)$/.test(String(out[i - 1][0] || ""))) out[i][0] = "happy";
  }
  // Kysymyssana: Gii don leat = Who are you, Gos don ohppet = Where did you learn
  const WH = /^(gii|mii|maid|gos|gosa|gokko|goas|movt|mo|manne|manin|man|makkár|galle|gean|geas)$/;
  if (isQ && finRec && !finRec.clit && WH.test(info[0]?.surf || String(toks[0]?.clean || "").toLowerCase()) && finRec.i > 0) {
    const fi = finRec.i, vtxt = String(out[fi][0] || "");
    const nAfter = toks.findIndex((x, k) => k > fi && !(x.punct && !x.clean));
    const subjAfter = nAfter > 0 && (info[nAfter]?.tags || []).some((x) => /^(Sg|Pl)\+Nom$/.test(x)) && !finRec.inserted ? nAfter : -1;
    if (finRec.inserted && /^(I|you|we|they) (am|is|are|was|were|can|could|must|should|will|would|has|have|had)\b/.test(vtxt)) { const [pr, a, ...r] = vtxt.split(" "); out[0][0] = out[0][0] + " " + a + " " + pr; out[fi][0] = r.join(" "); }
    else if (/^(am|is|are|was|were|can|could|must|should|will|would|has|have|had)\b/.test(vtxt) && fi > 1 && !finRec.inserted) { const [a, ...r] = vtxt.split(" "); out[fi][0] = r.join(" "); out[0][0] = out[0][0] + " " + a; }
    else if (subjAfter > 0 && finRec.base) { const aux = finRec.tense === "Prt" ? "did" : "does"; out[0][0] = out[0][0] + " " + aux; const sj = String(out[subjAfter][0]).replace(/^The /, "the "); out[fi][0] = (/^\p{Lu}/u.test(sj) || /^the /.test(sj) ? sj : "the " + sj) + " " + finRec.base; out[subjAfter][0] = ""; finRec.base = null; }
    // Kysymyssana itse subjektina (Gii bovdii du = Who invited you): ei do/did-apuverbiä
    else if (/^(gii|mii)$/.test(info[0]?.surf || String(toks[0]?.clean || "").toLowerCase()) && finRec.person === "Sg3" && !finRec.inserted) { /* sanajärjestys jo oikein */ }
    else if (finRec.base && !/^(am|is|are|was|were|can|could|must|should|will|would|has|have|had)\b/.test(vtxt.replace(/^(I|you|we|they) /, ""))) {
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
    if (kt.pos !== "V" || !(kt.tags || []).some((x) => /^(Ind\+|PrfPrc|Inf$)/.test(x)) || !ov || /\s/.test(ov.replace(/^(I|you|he|she|it|we|they) /, ""))) continue;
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
    if (ordEn && /^etáš(a)?$/.test(toks[n].lemma || "") && (senTags(toks[n])?.tags || []).some((g) => /^Sg\+Loc$/.test(g)) && !/[,.;:!?]/.test(toks[i].punct || "")) {
      out[i][0] = (/^\p{Lu}/u.test(toks[i].clean || "") ? "On the " : "on the ") + ordEn; out[n][0] = "floor"; continue;
    }
    // orrut + nominatiivi (ei paikkaa) = seem to be (Son orru buorre olmmoš = He seems to be a good person)
    if (toks[i].lemma === "orrut" && /\blive(s|d)?\b/.test(ow) && !/[,.;:!?]/.test(toks[i].punct || "")) {
      const nt = senTags(toks[n]), tg = nt?.tags || [];
      // järjestysluku tai adjektiivi paikan edessä (nuppi etášas, stuorra viesus) ei ole "seem": seuraava sana paikallissijassa
      const n2 = toks[n + 1], placeNext = n2 && (senTags(n2)?.tags || []).some((g) => /(Loc|Ill)$/.test(g));
      if (!placeNext && (tg.includes("Attr") || tg.some((g) => /^(Sg|Pl)\+Nom$/.test(g))) && !tg.some((g) => /(Loc|Ill|Com)$/.test(g)) && !SEN_LOC[String(toks[n].clean || "").toLowerCase()])
        out[i][0] = ow.replace(/\blive(s|d)?\b/, (m0, e) => (e === "s" ? "seems to be" : e === "d" ? "seemed to be" : "seem to be"));
    }
    if (toks[i].lemma === "vázzit" && /(skuvla|skuvlla|universitehta|kursa|kurssa|gymnása)\b/.test(nl) && /\bwalk(s|ed)?\b/.test(ow)) {
      out[i][0] = ow.replace(/\bwalk(s|ed)?\b/, (m0, e) => (e === "s" ? "goes to" : e === "ed" ? "went to" : "go to"));
      out[n][0] = String(out[n][0] || "").replace(/^the /, "");
    }
  }
  for (let i = 1; i < toks.length; i++) {
    const w = String(toks[i].clean || "").toLowerCase();
    if (!/^(maiddái|maid)$/.test(w) || String(out[i][0] || "") !== "also" || /[,.;:!?]/.test(toks[i].punct || "")) continue;
    const pv = senTags(toks[i - 1]);
    if (!(pv?.pos === "V" || !pv?.pos && (pv?.tags || []).some((g) => /^Ind\+/.test(g)))) continue;
    // Modaali + maiddái + verbi: also paikallaan (sáhttá maiddái oidnot = can also be seen)
    const nv = senTags(toks[i + 1]);
    if (nv && (nv.pos === "V" || !nv.pos) && (nv.tags || []).some((g) => /^(Inf|PrfPrc)$/.test(g)) || /^to \p{Ll}/u.test(String(out[i + 1]?.[0] || ""))) continue;
    let e = i + 1; while (e < toks.length && !/[,.;:!?]/.test(toks[e].punct || "")) e++;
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
    const isNum = (n) => toks[n] && (toks[n].num || /^\d+$/.test(String(toks[n].clean || "")) || /^(?:a |an |the )?(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\w+teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)\b/i.test(String(out[n]?.[0] || "")));
    const numW = (n) => String(out[n][0] || toks[n].clean).replace(/^(a|an|the) /i, "");
    const lw1 = String(toks[i + 1]?.clean || "").toLowerCase(), noP = !/[,.;:!?]/.test(toks[i].punct || "");
    if (lw === "diibmu" && noP && /^(lea|lei)$/.test(lw1) && isNum(i + 2) && !/[,.;:!?]/.test(toks[i + 1].punct || "")) {
      out[i][0] = /^\p{Lu}/u.test(String(toks[i].clean || "")) ? "It" : "it"; out[i + 1][0] = lw1 === "lei" ? "was" : "is"; out[i + 2][0] = numW(i + 2) + " o'clock";
    } else if (lw === "diibmu" && noP && isNum(i + 1) && i > 0) { out[i][0] = "at"; out[i + 1][0] = numW(i + 1) + " o'clock"; }
    // Leat go don váiban? = Are you tired? (ei perfekti "have you become tired")
    const STA = { __proto__: null, váiban: "tired", nelgon: "hungry", goikkehan: "thirsty" };
    if (STA[lw] && cw) {
      let a = i - 1; while (a >= 0 && !/^(have|has|had|haven't|hasn't|hadn't)( |$)/i.test(String(out[a][0] || ""))) a--;
      if (a >= 0 && i - a <= 3) {
        const aux = String(out[a][0]), neg = /n't\b/.test(aux.split(" ")[0]), rest = aux.replace(/^\S+ ?/, "");
        const subj = [...out.slice(Math.max(0, a - 2), a).map((o) => String(o[0] || "")), rest, ...out.slice(a + 1, i).map((o) => String(o[0] || ""))].join(" "), past = /^had/i.test(aux);
        const be0 = past ? (/\b(I|he\/she|he|she|it)\b/.test(subj) ? "was" : "were") : /\bI\b/.test(subj) ? "am" : /\b(he\/she|he|she|it)\b/.test(subj) ? "is" : "are";
        const be = be0 + (neg ? (be0 === "am" ? " not" : "n't") : "");
        out[a][0] = (/^\p{Lu}/u.test(aux) || a === 0 ? be[0].toUpperCase() + be.slice(1) : be) + (rest ? " " + rest : ""); out[i][0] = STA[lw];
      }
    }
    if (lw === "de" && /,/.test(toks[i - 1]?.punct || "") && toks.slice(0, i).some((t) => String(t.clean || "").toLowerCase() === "vuos")) out[i][0] = "then";
    const EXP = { __proto__: null, munnje: ["I", "am", "was"], dutnje: ["you", "are", "were"], sutnje: ["he/she", "is", "was"], midjiide: ["we", "are", "were"], didjiide: ["you", "are", "were"], sidjiide: ["they", "are", "were"] };
    const adj2 = String(toks[i + 2]?.clean || "").toLowerCase();
    if (EXP[lw] && /^(lea|lei)$/.test(lw1) && /^(čoaskkis|galmmas|čoaskkas|liekkas|báhkas)$/.test(adj2)) {
      const e = EXP[lw]; out[i][0] = /^\p{Lu}/u.test(String(toks[i].clean || "")) && e[0] !== "I" ? e[0][0].toUpperCase() + e[0].slice(1) : e[0];
      out[i + 1][0] = lw1 === "lei" ? e[2] : e[1]; out[i + 2][0] = /^(liekkas|báhkas)$/.test(adj2) ? "hot" : "cold";
    }
    // Demonstratiivi substantiivin edellä: Gii lea dat olmmoš? = Who is that person? (ei "it person"; yötyö 10.12.)
    if (/^(dat|dát)$/.test(lw) && /^(it|this)$/i.test(cw) && noP && toks[i + 1]?.clean) {
      const nt = senTags(toks[i + 1]), tg = nt?.tags || [];
      if ((nt?.pos === "N" || !nt?.pos && tg.length) && tg.some((g) => /^Sg\+Nom$/.test(g)) && !tg.some((g) => /^(Ind|Inf|Imprt|PrfPrc|Attr)/.test(g)) && /^[a-z]/.test(String(out[i + 1][0] || "")))
        out[i][0] = (/^\p{Lu}/u.test(cw) ? (lw === "dat" ? "That" : "This") : (lw === "dat" ? "that" : "this"));
    }
    // Objekti adjektiivin kanssa: a/an (Mun osten ođđa biilla = I bought a new car, Son oinnii stuora guoli = He saw a large fish; yötyö 10.12.)
    if (i > 0 && lw && /^\p{Ll}+$/u.test(cw) && toks[i + 1]?.clean && !/[,.;:!?]/.test(toks[i].punct || "") && /^(ođđa|stuora|stuorra|unna|boares|buorre|buori|čáppa|nuorra|ruoksat|rukses|alit|ruoná|fiskes|čáhppes|vilges|guhkes|oanehis|galbma|liekkas|issoras|hirbmat|smávva)$/.test(lw)) {
      const nt = senTags(toks[i + 1]), ntg = nt?.tags || [], nw = String(out[i + 1][0] || "");
      const prevO = out.slice(0, i).map((o) => o[0]).filter(Boolean).pop() || "";
      const pv = senTags(toks[i - 1]);
      if (ntg.includes("Sg+Acc") && !ntg.some((g) => /^(Pl|Ind|Inf|PrfPrc)/.test(g)) && /^\p{Ll}+$/u.test(nw) && !SEN_MASS.test(nw)
        && ((pv?.tags || []).some((g) => /^(Ind|Inf|Cond|Imprt)/.test(g)) || /^(buy|bought|see|saw|have|had|want|need|get|got|make|made|find|found|take|took)$/.test(prevO))
        && !/^(a|an|the|my|your|his|her|our|their|this|that)$/i.test(prevO)) out[i][0] = (/^[aeiou]/.test(cw) ? "an " : "a ") + cw;
    }
    // Predikatiivinen substantiivi adjektiivin kanssa: a/an (Don leat buorre olmmoš = You are a good person; yötyö 10.12.)
    if (i > 0 && lw && /^\p{Ll}+$/u.test(cw) && toks[i + 1]?.clean && !/[,.;:!?]/.test(toks[i].punct || "")) {
      const at = senTags(toks[i]), nt = senTags(toks[i + 1]), ntg = nt?.tags || [], nw = String(out[i + 1][0] || "");
      const prevO = out.slice(0, i).map((o) => o[0]).filter(Boolean).pop() || "";
      if (/^(is|was|are|am|were)$/.test(prevO) && out.slice(0, i).map((o) => o[0]).filter(Boolean).length >= 2 && senIsAdj(toks[i].clean, at) && ntg.includes("Sg+Nom") && !ntg.some((g) => /^(Pl|Ind|Inf|PrfPrc|Attr)/.test(g))
        && /^\p{Ll}+$/u.test(nw) && !SEN_MASS.test(nw) && !/^(a|an|the|my|your|his|her|our|their)$/.test(nw)) out[i][0] = (/^[aeiou]/.test(cw) ? "an " : "a ") + cw;
    }
    // Predikatiivi, jolla on adjektiivin tulkinta: ei artikkelia (Gáffe lea liekkas = The coffee is warm, ei "a warm"; yötyö 10.12.)
    if (i > 0 && /^(a|an) \p{Ll}+$/u.test(cw) && /[.!?]/.test(toks[i + 1]?.punct || "") || i > 0 && /^(a|an) \p{Ll}+$/u.test(cw) && !toks[i + 1]) {
      let k3 = i - 1; while (k3 > 0 && !String(out[k3][0] || "")) k3--;
      if (/^(is|was|are|were)$/i.test(String(out[k3][0] || "")) && lw) {
        let isA = false;
        try { isA = all("SELECT 1 FROM paradigms p JOIN dictionary d ON d.id = p.word_id JOIN tags t ON t.id = p.tag_id WHERE p.surface = ? AND d.pos = 'A' AND t.tag = 'Sg+Nom' LIMIT 1", [lw]).length > 0; } catch (e) { isA = false; }
        if (isA) out[i][0] = cw.replace(/^(a|an) /, "");
      }
    }
    // máksit + summa esinesubjektilla = cost (Dat máksá 20 ruvnnu = That costs 20 crowns; Son mávssii = He paid; yötyö 10.12.)
    if (/^(pays|paid)$/i.test(cw) && /^\d/.test(String(toks[i + 1]?.clean || ""))) {
      let k4 = i - 1; while (k4 > 0 && !toks[k4].clean) k4--;
      const sb = String(toks[k4]?.clean || "").toLowerCase(), so = String(out[k4]?.[0] || "").toLowerCase(), tg = senTags(toks[k4])?.tags || [];
      const thing = /^(dat|dát|diet|dien|duot)$/.test(sb) || !/^(mun|mon|don|son|mii|dii|sii|moai|doai|soai)$/.test(sb) && tg.some((g) => /^(Sg|Pl)\+Nom$/.test(g))
        && !/\b(man|men|woman|women|father|mother|child|children|boy|girl|friend|teacher|brother|sister|grandfather|grandmother|uncle|aunt|son|daughter|people|customer|boss|person|he|she|they)\b/.test(so);
      if (thing) out[i][0] = cw.toLowerCase() === "pays" ? "costs" : "cost";
    }
    // leat + riegádan = was born (Mun lean riegádan 1980 = I was born in 1980; Goas don leat riegádan = When were you born)
    if (lw === "riegádan" && cw === "been born") {
      const prevSlot = (k) => { k--; while (k >= 0 && !String(out[k][0] || "")) k--; return k; };
      const born = /^\d{4}$/.test(String(toks[i + 1]?.clean || "")) ? "born in" : "born";
      const be = (sbj) => /^(you|we|they)$/i.test(sbj) || / and /.test(sbj) ? "were" : "was";
      const k5 = prevSlot(i), t5 = String(out[k5]?.[0] || "");
      if (/^(have|has)$/i.test(t5)) { const k6 = prevSlot(k5); out[k5][0] = be(String(out[k6]?.[0] || "")); out[i][0] = born; }
      else if (k5 >= 0) { const k6 = prevSlot(k5), t6 = String(out[k6]?.[0] || "");
        if (/\b(have|has)$/i.test(t6)) { out[k6][0] = t6.replace(/\b(have|has)$/i, be(t5)); out[i][0] = born; } }
    }
    // Konditionaali (yötyö 10.12.): Mun boađášin = I would come; jos/jus-sivulauseessa mennyt aika (Jos mus livččii áigi = If I had time)
    {
      const tg = senTags(toks[i])?.tags || [];
      const cs = toks.findIndex((t) => t.clean), inJos = (() => { if (!/^(jos|jus)$/i.test(String(toks[cs]?.clean || ""))) return false; for (let k = cs; k < i; k++) if (/[,;:]/.test(toks[k].punct || "")) return false; return true; })();
      if (/^(jos|jus)$/.test(lw) && i === cs) out[i][0] = /^\p{Lu}/u.test(toks[i].clean) ? "If" : "if";
      if (lw === "de" && i > cs && /^(jos|jus)$/i.test(String(toks[cs]?.clean || "")) && /,/.test(toks[i - 1]?.punct || "") && /^(yes|then|so)$/i.test(cw)) out[i][0] = "";
      const cm = tg.length && tg.every((g) => /^Cond\+Prs\+/.test(g)) && /^(to \S+|be|have|has)$/i.test(cw) ? tg[0].split("+")[2] : null;
      if (cm) {
        const base = cw.replace(/^to /, "").replace(/^has$/, "have");
        if (inJos) out[i][0] = base === "be" ? (/^(Sg1|Sg3)$/.test(cm) ? "were" : "were") : base === "have" ? "had" : (typeof senVerb === "function" ? senVerb(base, "Prt", cm) : base);
        else out[i][0] = "would " + (base === "want" ? "like" : base);
      }
      if (/^a time$/i.test(cw) && /^(have|has|had|would have)$/i.test(String(out[i - 1]?.[0] || ""))) out[i][0] = "time";
    }
    // Galle máná dus leat? = How many children do you have? (omistus; yötyö 10.12.)
    if (i === 0 && /^(galle|gallis|makkár)$/.test(lw)) {
      const ws2 = toks.map((t, k) => k).filter((k) => toks[k].clean);
      const l2 = ws2.map((k) => String(toks[k].clean).toLowerCase()), PP = { __proto__: null, mus: ["I", "do"], dus: ["you", "do"], sus: ["he/she", "does"], mis: ["we", "do"], dis: ["you", "do"], sis: ["they", "do"] };
      if (ws2.length === 4 && PP[l2[2]] && /^(leat|lea|ledje|lei)$/.test(l2[3])) {
        const nn = String(out[ws2[1]][0] || "").replace(/^(a|an|the) /i, "").replace(/'s$/, "");
        if (nn && /^[a-z]+$/.test(nn)) {
          const past = /^(ledje|lei)$/.test(l2[3]);
          out[ws2[0]][0] = `${lw === "makkár" ? "What kind of " + nn : "How many " + senPlural(nn)} ${past ? "did" : PP[l2[2]][1]} ${PP[l2[2]][0]} have`;
          for (const k of ws2.slice(1)) out[k][0] = "";
        }
      }
    }
    // Essiivi "as …" väistyy adverbille (olgun = outside, ei olgu-sanan essiivi "as outside"; guhkkin = far away; yötyö 10.12.).
    // Kiinteä lista: tietokantakysely tässä vaiheessa rikkoi englannin kerroksen (harness)
    const ADV_NOT_ESS = { __proto__: null, olgun: "outside", guhkkin: "far away" };
    if (/^as \S/.test(cw) && ADV_NOT_ESS[lw]) out[i][0] = ADV_NOT_ESS[lw];
    // Vuodenaika-adverbi lopussa (Mii mannat mearragáddái geassit = … in summer; ei "pull"; yötyö 10.12.)
    if (/^(geassit|čakčat|giđđat)$/.test(lw) && (i === toks.length - 1 || /[,.;:!?]/.test(toks[i].punct || "")) && toks.slice(0, i).some((x) => (senTags(x)?.tags || []).some((g) => /^Ind\+/.test(g)))) out[i][0] = { __proto__: null, geassit: "in summer", čakčat: "in autumn", giđđat: "in spring" }[lw];
    // mannan + ajan substantiivi = last (mannan vahkku = last week; ei "to go week")
    if (lw === "mannan" && /^(vahkku|jagi|jahki|mánu|mánnu|geasi|dálvvi|čavčča|giđa|vahku|eahkeda|ija)$/.test(String(toks[i + 1]?.clean || "").toLowerCase())) { out[i][0] = "last"; out[i + 1][0] = String(out[i + 1][0] || "").replace(/^(a|an|the) /, ""); }
    // álgit + infinitiivi = begin to (Mun álggán bargat = I begin to work)
    if ((senTags(toks[i])?.tags || []).includes("Inf") && /^(álgit|álggán|álggát|álgá|álgiba|álgit|álgibehtet|álget|álggii|álgen|álget|álggiimet)$/i.test(String(toks[i - 1]?.clean || "")) && !/^to /.test(cw) && /^\p{Ll}/u.test(cw)) out[i][0] = "to " + cw;
    // bargat ilman objektia = work (Áhčči lea bargamin = … is working, Son bargá skuvllas = … works at school; ei "do"; yötyö 10.12.)
    const bgSlot = /^(bargat|bargamin|bargá|barggan|bargan|barge|bargga|bargui|barggai|bargen|bargiimet)$/.test(lw) ? [i, i - 1, i - 2].find((k) => k >= 0 && /\b(do|does|did|doing|done)\b/.test(String(out[k][0] || ""))) : undefined;
    if (bgSlot !== undefined) {
      const cw = String(out[bgSlot][0] || "");
      const objIdx = toks.findIndex((x, k) => k > i && k <= i + 3 && !(x.punct && !x.clean) && (senTags(x)?.tags || []).some((g) => /\+Acc$/.test(g)) && !(senTags(x)?.tags || []).some((g) => /\+(Loc|Ill|Nom)$/.test(g)));
      if (objIdx < 0 && !/[?]/.test(toks.map((x) => x.punct || "").join("")) ) out[bgSlot][0] = cw.replace(/\b(do|does|did|doing|done)\b/, (m) => ({ __proto__: null, do: "work", does: "works", did: "worked", doing: "working", done: "worked" })[m]);
    }
    // Relatiivinen maid: substantiivi + maid + pronomini + verbi = that (Biila maid mun osten lea ruoksat = The car that I bought is red)
    if (lw === "maid" && i > 0 && /^also$/i.test(cw) && /^(mun|don|son|mii|dii|sii|moai|doai|soai)$/i.test(String(toks[i + 1]?.clean || "")) && toks[i + 2]?.clean) {
      const pt = senTags(toks[i - 1]), nt = senTags(toks[i + 1]), vt = senTags(toks[i + 2]);
      const isV = (t) => (t?.tags || []).some((g) => /^(Ind|Cond|Pot)\+/.test(g));
      if ((pt?.tags || []).some((g) => /^(Sg|Pl)\+(Nom|Acc|Gen)$/.test(g)) && pt?.pos !== "Pron" && (nt?.tags || []).some((g) => /Nom/.test(g)) && /^(mun|don|son|mii|dii|sii|moai|doai|soai)$/i.test(String(toks[i + 1]?.clean || "")) && isV(vt)
        && !/[,.;:!?]/.test(toks[i - 1].punct || "")) out[i][0] = "that";
    }
    // iđđes/eahkes = in the morning/evening; ihttin/ikte edellä = tomorrow morning, yesterday evening (yötyö 10.12.)
    if (/^(iđđes|eahkes)$/.test(lw)) {
      const pw = String(toks[i - 1]?.clean || "").toLowerCase(), part = lw === "iđđes" ? "morning" : "evening";
      if (/^(ihttin|ikte)$/.test(pw) && out[i - 1]) { out[i - 1][0] = (pw === "ihttin" ? "tomorrow " : "yesterday ") + part; out[i][0] = ""; }
      else out[i][0] = "in the " + part;
    }
    // Juo, … = Yes, … (vastaus; yötyö 10.12.)
    if (lw === "juo" && (i === 0 || /[.!?]/.test(toks[i - 1].punct || "")) && /^,/.test(toks[i].punct || "")) out[i][0] = "Yes";
    // It go don diehtán? = Didn't you know? (ei "You didn't you know")
    if (i === 2 && String(toks[1]?.clean || "").toLowerCase() === "go" && /^(mun|don|son|mii|dii|sii|moai|doai|soai)$/i.test(String(toks[2].clean || "")) && /^(I|you|he|she|he\/she|we|they) (\S.*)$/i.test(String(out[0][0] || ""))) out[0][0] = String(out[0][0]).replace(/^\S+ /, "");
    // Gos lea + substantiivi? = Where is the toilet? (ei "a toilet"; yötyö 10.12.)
    if (i === 2 && toks.length === 3 && /^(gos|gosa)$/i.test(String(toks[0].clean || "")) && /^(lea|leat)$/i.test(String(toks[1].clean || "")) && /^an? \S/.test(cw) && /\?/.test(toks[2].punct || "")) out[i][0] = cw.replace(/^an? /, "the ");
    // Gos leat mánát? = Where are the children? (ei "are you children": leat = myös Sg2; yötyö 10.12.)
    if (i === 2 && toks.length === 3 && /^(gos|gosa)$/i.test(String(toks[0].clean || "")) && String(toks[1].clean || "").toLowerCase() === "leat" && (senTags(toks[2])?.tags || []).includes("Pl+Nom") && /\?/.test(toks[2].punct || "")) {
      out[0][0] = /^gosa$/i.test(String(toks[0].clean)) ? "Where to" : "Where"; out[1][0] = "are"; if (!/^the /.test(cw)) out[i][0] = "the " + cw.replace(/^(you|your) /, "");
    }
    // Man guhkki lea X:ään? = How far is it to X? (yötyö 10.12.)
    if (lw === "guhkki" && i === 1 && String(toks[0].clean || "").toLowerCase() === "man" && String(toks[2]?.clean || "").toLowerCase() === "lea" && toks.length === 4 && /^to \S/.test(String(out[3]?.[0] || ""))) {
      out[0][0] = "How far"; out[1][0] = "is"; out[2][0] = "it";
    }
    // Tuntematon paikannimi lokatiivissa (Oslos = in Oslo, Bergenis = in Bergen; ei "been Oslos"; yötyö 10.12.)
    if (cw === toks[i].clean && /^\p{Lu}/u.test(cw) && (senTags(toks[i])?.tags || []).length && (senTags(toks[i]).tags || []).every((x) => x === "Sg+Loc")) {
      // Saamelaisissa nimissä astevaihtelu (Máttá-Várjjagis = Máttá-Várjjat): vain vieraat nimet ilman saamen kirjaimia
      const base = /[áčđŋšŧž]/i.test(cw) ? null : /[aeouy]s$/i.test(cw) ? cw.slice(0, -1) : /[^aeiouy]is$/i.test(cw) ? cw.slice(0, -2) : null;
      if (base && base.length >= 3) { const pv = String(out.slice(0, i).map((o) => o[0]).filter(Boolean).pop() || ""); out[i][0] = (/\b(in|at|from)$/.test(pv) ? "" : "in ") + base; }
    }
    // Kieli máhttit-verbin jälkeen: Mun in máhte sámegiela = I can't speak Sámi (ei "I can't Sámi"; yötyö 10.12.)
    if (/^(Sámi|North Sámi|Finnish|Norwegian|English|Swedish|Russian|German|Spanish)$/.test(cw) && /\b(can|can't|cannot|could|couldn't)$/.test(String(out.slice(0, i).map((o) => o[0]).filter(Boolean).pop() || ""))) out[i][0] = "speak " + cw;
    // leat + áigi + infinitiivi = it is time to (Dál lea áigi vuolgit = Now it is time to leave; yötyö 10.12.)
    if (lw === "áigi" && /^(lea|lei)$/.test(String(toks[i - 1]?.clean || "").toLowerCase()) && /^(to )?\p{Ll}+$/u.test(String(out[i + 1]?.[0] || "")) && (senTags(toks[i + 1])?.tags || []).includes("Inf")) {
      out[i + 1][0] = "to " + String(out[i + 1][0]).replace(/^to /, "");
      const past = String(toks[i - 1].clean).toLowerCase() === "lei";
      out[i - 1][0] = /^\p{Lu}/u.test(String(out[i - 1][0] || "")) ? (past ? "It was" : "It is") : (past ? "it was" : "it is"); out[i][0] = "time";
    }
    // leat + Actio+Ess = kestomuoto (Mun lean bargame = I am working; ei "I am to do"; yötyö 10.12.)
    // Myös objekti välissä (Mun lean girjji lohkamin = I am reading a book, ei "I am a book to read"; yötesti 25.12.)
    const be = (k) => /^(lean|leat|lea|leaba|letne|leahppi|ledjen|ledjet|lei|leimmet|leiddet|ledje)$/.test(String(toks[k]?.clean || "").toLowerCase()), tgs = (k) => senTags(toks[k])?.tags || [];
    let objAt = 0;
    if (tgs(i).includes("Actio+Ess") && !be(i - 1)) for (let k = i - 1; k > 0 && k >= i - 3 && !/[,.;:!?]/.test(toks[k].punct || ""); k--) {
      if (be(k)) { if (k < i - 1 && String(out[i - 1][0] || "")) objAt = k + 1; break; }
      if (!(k === i - 1 ? info[k]?.pos === "N" && tgs(k).some((g) => /^(Sg|Pl)\+(Acc|Gen)$/.test(g)) : ["A", "Pron", "Num"].includes(info[k]?.pos) && !tgs(k).some((g) => /\+(Loc|Ill|Com)$/.test(g) && !/Pl\+Loc/.test(g)))) break;
    }
    if (objAt || tgs(i).includes("Actio+Ess") && be(i - (/^(juo|velá|dál|ain|álo|aivve)$/i.test(toks[i - 1]?.clean || "") ? 2 : 1))) {
      const ING = (b) => /ie$/.test(b) ? b.slice(0, -2) + "ying" : /[^aeiouy]e$/.test(b) && !/^(be|see|flee)$/.test(b) ? b.slice(0, -1) + "ing" : /^(run|sit|swim|stop|get|put|cut|shop|begin|plan|set|win|hit|dig|chat)$/.test(b) ? b + b.slice(-1) + "ing" : b + "ing";
      const g = String(cw || "").replace(/^(to|as) /, "").split(" ");
      // bargat ilman objektia = working (Áhčči lea bargamin = The father is working)
      if (g[0] === "do" && /^barga/.test(lw) && !toks.slice(i + 1, i + 4).some((x) => (senTags(x)?.tags || []).some((t) => /\+Acc$/.test(t)) && !(senTags(x)?.tags || []).some((t) => /\+(Loc|Ill|Nom)$/.test(t)))) g[0] = "work";
      const b = g[0];
      if (b && /^\p{Ll}+$/u.test(b) && !/ing$/.test(b)) {
        out[i][0] = [ING(b), ...g.slice(1)].join(" ");
        const pv = String(out[i - 1][0] || "");
        if (/\b(be|being)$/.test(pv) || pv === "") out[i - 1][0] = pv.replace(/\bbe$/, "am");
        if (objAt) { const o = String(out[objAt][0] || ""); out[objAt][0] = out[i][0] + " " + (SEN_MASS.test(o.replace(/^an? /, "")) ? o.replace(/^an? /, "") : o); out[i][0] = ""; }
      }
    }
    // Sää: lea/lei (hui) buolaš = it is/was (very) cold (sanakirjan esimerkit: Nå er det kaldt; yötyö 10.12.)
    if (lw === "buolaš" && (i === toks.length - 1 || /[,.;:!?]/.test(toks[i].punct || ""))) {
      const h = String(toks[i - 1]?.clean || "").toLowerCase() === "hui", vi = i - (h ? 2 : 1), vs = String(toks[vi]?.clean || "").toLowerCase();
      if (vi >= 0 && /^(lea|lei)$/.test(vs)) {
        const past = vs === "lei", prevOut = String(out[vi - 1]?.[0] || "");
        out[i][0] = "cold";
        if (!/^(it|he|she|they|I|you|we)$/i.test(prevOut.split(" ").pop() || "")) out[vi][0] = /^\p{Lu}/u.test(String(out[vi][0] || "")) ? (past ? "It was" : "It is") : (past ? "it was" : "it is");
      }
    }
    // Suunta-adverbi lauseen lopussa ilman kohdetta: Boađe sisa! = Come in! (ei "Come into"; yötyö 10.12.)
    if (/^(into|in to)$/i.test(cw) && /^(sisa|sisa\.)$/.test(lw) && (i === toks.length - 1 || /[,.;:!?]/.test(toks[i].punct || ""))) out[i][0] = "in";
    // bargat + essiivi = work as a …: Son bargá báhpan = He works as a priest (ei "does as priest")
    if (/^as \p{Ll}+$/u.test(cw) && i > 0) {
      let k2 = i - 1; while (k2 > 0 && !String(out[k2][0] || "")) k2--;
      const pv = String(out[k2][0] || "");
      if (/^barg/i.test(String(toks[k2].clean || "")) && /^(do|does|did|work|works|worked)$/i.test(pv)) {
        out[k2][0] = { __proto__: null, do: "work", does: "works", did: "worked" }[pv.toLowerCase()] || pv;
        const nn = cw.slice(3); if (!/^(a|an|the)$/.test(nn)) out[i][0] = "as " + (/^[aeiou]/.test(nn) ? "an " : "a ") + nn;
      }
    }
    if (lw === "jagi" && String(toks[i + 1]?.clean || "").toLowerCase() === "boaris" && isNum(i - 1)) out[i][0] = "years";
    if (lw === "giitu" && (i === 0 || /[.!?]/.test(toks[i - 1]?.punct || "")) && /^the thanks?$/i.test(cw)) out[i][0] = "thanks";
  }
  // Yötyö 10.12.: want/like + to-infinitiivi, leat + buohcci = sick, leat + nealgon/váiban = hungry/tired, a + luku pois
  for (let i = 1; i < out.length; i++) {
    let k = i - 1; while (k > 0 && !String(out[k][0] || "")) k--;
    const pw = String(out[k][0] || ""), cw = String(out[i][0] || ""), lw = String(toks[i].clean || "").toLowerCase(), pl = String(toks[k].clean || "").toLowerCase();
    if (/\b(want|wants|wanted|like|likes|liked|would like|plan|plans|planned|intend|intends|intended|try|tries|tried|hope|hopes|hoped)$/.test(pw) && (info[i]?.tags || []).includes("Inf") && cw && !/^to /.test(cw) && /^[a-z]/.test(cw)) out[i][0] = "to " + cw;
    // Liikeverbi + infinitiivi = tarkoitus: manan borrat = I go to eat, bohte geahččat = they came to look (yötyö 10.12.)
    let km = k; if (km > 0 && /^(dál|fal|de|ain|dalán|easka)$/.test(pl) && !/[,.;:!?]/.test(toks[km].punct || "")) { km--; while (km > 0 && !String(out[km][0] || "")) km--; }
    if ((SEN_MOTION.has(toks[km].lemma || toks[km].ctx?.lemma || info[km]?.lemma) || !toks[km].lemma && /^(go|goes|went|come|comes|came|leave|leaves|left)$/.test(String(out[km][0] || ""))) && (info[km]?.tags || []).some((g) => /^(Ind|Imprt|Cond|Pot)\+/.test(g)) && (info[i]?.tags || []).includes("Inf") && cw && !/^to /.test(cw) && /^[a-z]/.test(cw)) {
      out[i][0] = "to " + cw.replace(/^(we|you|they|i) /, "");
      if (/^fall asleep$/.test(cw)) out[i][0] = "to sleep";
    }
    if (lw === "buohcci" && /\b(am|is|are|was|were)$/.test(pw)) out[i][0] = "sick";
    if (lw === "bargguin" && /\b(am|is|are|was|were)$/.test(pw)) out[i][0] = "at work";
    const pl2 = /^(mun|don|son|mii|dii|sii|moai|doai|soai)$/.test(pl) ? String(toks[i - 2]?.clean || "").toLowerCase().replace(/go$/, "") : "";
    if ((/^(liikon|liikot|liiko|liikojit|liikojedje|liikojin|liikui|liikojit|liikojeimmet)$/.test(pl) || /^(liikon|liikot|liiko|liikobehtet|liikojit|liikojedje|liikojin|liikui)$/.test(pl2)) && /^to (me|you|him|her|it|us|them|the |a |an )?/.test(cw) && /^to /.test(cw)) out[i][0] = cw.slice(3).replace(/^(the|a|an) /, "");  // I like you
    const ST = { __proto__: null, nelgon: "hungry", váiban: "tired", goikkehan: "thirsty" };
    // Myös kysymyksessä: Leat go don váiban? = Are you tired?
    const leatQ = /^(leat|lea|lean|leatgo|leago|leango)$/.test(String(toks[Math.max(0, i - 3)]?.clean || "").toLowerCase()) && toks.slice(i - 2, i).some((t) => /^(go|don|son|dii|sii|mii|mun)$/i.test(String(t.clean || "")));
    if (ST[lw] && (/^(lean|leat|lea|ledjen|ledjet|lei|leimmet|leiddet|ledje)$/.test(pl) || leatQ)) {
      out[i][0] = ST[lw];
      out[k][0] = pw.replace(/\b(have|has|had)$/, (m0) => (m0 === "has" ? "is" : m0 === "had" ? (/\b(I|he|she|it)\s+had$/i.test(pw) || /^(ledjen|lei)$/.test(pl) ? "was" : "were") : /\bI\s+have$/.test(pw) || pl === "lean" ? "am" : "are"));
    }
    if (/^(a|an) (one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|hundred|\d)/i.test(cw)) out[i][0] = cw.replace(/^(a|an) /i, "");
    if (/\b(a|an)$/.test(pw) && /^(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|hundred|\d)/i.test(cw)) out[k][0] = pw.replace(/\s*\b(a|an)$/, "");
    if (/^Name$/.test(cw) && !/^\p{Lu}/u.test(String(toks[i].clean || ""))) out[i][0] = "name";
    // have + massasana ilman artikkelia (Mus ii leat áigi = I don't have time)
    if (/\b(have|has|had)$/.test(pw) && /^(a|an) /.test(cw) && SEN_MASS.test(cw.replace(/^(a|an) /, ""))) out[i][0] = cw.replace(/^(a|an) /, "");
    // deike/dohko = here/there (ei "to here"); gokko = where; barggat + paikka = work
    if (/^to (here|there)$/.test(cw)) out[i][0] = cw.slice(3);
    if (lw === "gokko") out[i][0] = cw.replace(/^(the )?way by which\b/i, (m0) => (/^T|^W/.test(m0) ? "Where" : "where"));
    if (/^bar(ggan|gat|gá|gaba|gabeahtti|ggat|get|gen|gai|ggai|ggaimet|ggaidet|ggaiga|ggaide|ggu|ggon)$/i.test(String(toks[k].clean || "")) && (senTags(toks[i])?.tags || []).some((g) => /\+Loc$/.test(g)) && /\b(do|does|did)$/.test(pw)) out[k][0] = pw.replace(/\b(do|does|did)$/, (m0) => ({ __proto__: null, do: "work", does: "works", did: "worked" }[m0]));
  }
  toks.forEach((t, i) => { if (String(t.clean || "").toLowerCase() === "gokko") out[i][0] = String(out[i][0] || "").replace(/^(the )?way by which\b/i, i === 0 ? "Where" : "where"); });
  // Leago dus biila? = Do you have a car? (yötyö 10.12.)
  {
    const ws = toks.map((x, k) => k).filter((k) => toks[k].clean), lw0 = String(toks[ws[0]]?.clean || "").toLowerCase(), sep = String(toks[ws[1]]?.clean || "").toLowerCase() === "go" ? 1 : 0, lw1 = String(toks[ws[1 + sep]]?.clean || "").toLowerCase();  // myös Leat go dus … (yötesti 25.12.)
    const HAVE = { __proto__: null, mus: "I", dus: "you", sus: "he", mis: "we", dis: "you", sis: "they", munnos: "we", dudnos: "you", sudnos: "they" };
    if ((sep ? /^(lea|leat|lei|ledje)$/ : /^(leago|leatgo|leaigo|leigo)$/).test(lw0) && HAVE[lw1] && ws.length >= 3 + sep && !/^lea(maš|n)$/i.test(toks[ws[2 + sep]].clean)) {
      const past = /^(le(a)?igo|lei|ledje)$/.test(lw0), sg3 = HAVE[lw1] === "he";
      out[ws[0]][0] = (past ? "Did" : sg3 ? "Does" : "Do") + " " + HAVE[lw1] + " have"; out[ws[1]][0] = ""; out[ws[1 + sep]][0] = "";
      const n = ws[2 + sep]; if (/^dilli$/i.test(toks[n].clean)) out[n][0] = "time";  // kuten fi aikaa, nb tid
      const nw = String(out[n][0] || "");
      if (nw && !/^(a|an|the|any|some|\d|one|two|three|this|that|these|those|my|your|his|her|our|their|time)\b/i.test(nw) && !SEN_MASS.test(nw) && (info[n]?.tags || []).some((g) => g === "Sg+Nom")) out[n][0] = (/^[aeiou]/i.test(nw) ? "an " : "a ") + nw;
    }
  }
  // Subjektiton sää-/olotila: (Dál) lea čoaskkis = (Now) it is cold, Odne lei liekkas = Today it was warm
  {
    const ws = toks.map((x, k) => k).filter((k) => toks[k].clean);
    const vi = ws.findIndex((k) => /^(lea|lei)$/i.test(toks[k].clean));
    if (vi >= 0 && vi <= 1 && ws.length === vi + 2 && (vi === 0 || /^(dál|odne|ikte|ihttin|dalle|otne|ikto)$/i.test(toks[ws[0]].clean))) {
      const a = ws[vi + 1], at = info[a];
      if (at && (at.pos === "A" || (at.tags || []).includes("Attr") || (at.tags || []).some((g) => /^(Sg\+Nom|Pred)$/.test(g)) && /(is|as)$/.test(toks[a].clean)) && /^(is|was)$/i.test(String(out[ws[vi]][0] || "")))
      { out[ws[vi]][0] = (vi === 0 ? "It " : "it ") + String(out[ws[vi]][0]).toLowerCase(); out[a][0] = String(out[a][0] || "").replace(/^(a|an) /, ""); }
      // Vuodenaika: Dál lea dálvi = Now it is winter (ei "there is a winter"; yötyö 10.12.)
      else if (/^(dálvi|geassi|giđđa|čakča|giđđadálvi|čakčadálvi|giđđageassi|čakčageassi|dálveseasti|juovllat|beassážat)$/i.test(toks[a].clean || "") && /^(is|was)$/i.test(String(out[ws[vi]][0] || "")))
      { out[ws[vi]][0] = (vi === 0 ? "It " : "it ") + String(out[ws[vi]][0]).toLowerCase(); out[a][0] = String(out[a][0] || "").replace(/^(a|an|the) /, ""); }
      // Dál lea biila = Now there is a car (eksistentiaali)
      else if (at && (at.pos === "N" || !at.pos && (at.tags || []).includes("Sg+Nom")) && /^(is|was)$/i.test(String(out[ws[vi]][0] || "")) && /^(a|an) /.test(String(out[a][0] || "")))
        out[ws[vi]][0] = (vi === 0 ? "There " : "there ") + String(out[ws[vi]][0]).toLowerCase();
    }
  }
  // which/whose + artikkeli pois (Guđet fáhcat = Which mittens, ei "Which a mittens")
  for (let i = 1; i < out.length; i++) {
    let k = i - 1; while (k > 0 && !String(out[k][0] || "")) k--;
    if (/^(which|whose)$/i.test(String(out[k][0] || "")) && /^(a|an|the) /.test(String(out[i][0] || ""))) out[i][0] = String(out[i][0]).replace(/^(a|an|the) /, "");
  }
  // Yleiset funktiosanat ilman englanninnosta (jäivät hakasulkeisiin; yötyö 09.12.): kiellon kanssa any-, muuten no/all
  const negS = toks.some((x) => SEN_NEG[String(x.clean || "").toLowerCase().replace(/ge$/, "")] !== undefined);
  const FUNC = { __proto__: null, buot: "all", buohkat: "everybody", oktage: negS ? "anyone" : "nobody", aktage: negS ? "anyone" : "nobody", maidege: negS ? "anything" : "something",
    maidige: negS ? "anything" : "something", goasge: negS ? "ever" : "never", gosge: negS ? "anywhere" : "nowhere", goabbatge: negS ? "either" : "neither", juohke: "every", mat: "that", makkár: "what kind of", makkáraš: "what kind of" };
  for (let i = 0; i < toks.length; i++) {
    const w = String(toks[i].clean || "").toLowerCase(), o = String(out[i][0] || "");
    // Lauseen alun oktage + kielto jää ennalleen (Oktage ii boahtán = Nobody came vaatisi verbin muutoksen)
    if (!FUNC[w] || !(/^\[.*\]$/.test(o) || o.toLowerCase() === w) || /^(oktage|aktage)$/.test(w) && negS && i === 0) continue;
    out[i][0] = /^\[?\p{Lu}/u.test(o) ? FUNC[w].charAt(0).toUpperCase() + FUNC[w].slice(1) : FUNC[w];
  }
  // Saamen objekti + lauseen lopun infinitiivi = infinitiivi objektin eteen (Mun háliidan ođđa biilla oastit = I want to buy
  // new car, in sáhte dan dahkat = can't do it); modaaliverbin jälkeen ilman to-sanaa (yötyö 09.12.)
  const OBJ_PRON = /^(dan|dien|duon|dáid|daid|dieid|mu|du|su|min|din|sin|munno|dudno|sudno|dán|juoidá|maidege|maidige)$/;
  const MOD_EN = /\b(can|can't|could|couldn't|must|mustn't|should|shouldn't|will|won't|would|wouldn't|may|might|shall|let's|do|don't|does|doesn't|did|didn't)$/i;
  const stopT = (k) => /[,.;:!?]/.test(toks[k]?.punct || "");
  for (let i = 1; i < toks.length; i++) {
    if (!(stopT(i) || i === toks.length - 1) || !toks[i].clean) continue;
    const vt = senTags(toks[i]), vw = String(out[i][0] || "");
    const isV = (x) => !!x && (x.pos === "V" || !x.pos && (x.tags || []).some((g) => /^(Ind\+|Imprt|Inf$|PrfPrc)/.test(g)));
    if (!isV(vt) || !(vt.tags || []).includes("Inf") || !vw || /^\[/.test(vw) || /^\p{Lu}/u.test(vw)) continue;
    let a = i - 1;
    if (stopT(a) || !toks[a].clean) continue;
    const pt = senTags(toks[a]), low = String(toks[a].clean).toLowerCase();
    const nObj = ["N", ""].includes(pt?.pos ?? "x") && (pt.tags || []).length && (pt.tags || []).every((g) => /(Acc|Gen)$/.test(g));
    if (!nObj && !OBJ_PRON.test(low)) continue;
    if (nObj) while (a - 1 >= 0 && !stopT(a - 1) && toks[a - 1].clean && ((senTags(toks[a - 1])?.tags || []).includes("Attr") || senTags(toks[a - 1])?.pos === "Num" || /^(dán|dan|dien|duon|eará|buot|mu|du|su|min|din|sin)$/.test(String(toks[a - 1].clean).toLowerCase()))) a--;
    let b = a - 1;
    while (b >= 0 && !stopT(b) && !isV(senTags(toks[b]))) b--;
    if (b < 0 || stopT(b) || !isV(senTags(toks[b]))) continue;
    // Teettämis- ja havaintoverbit: objekti on infinitiivin tekijä (bidjá olbmo jurddahit = makes the person think)
    if (/^(bidjat|diktit|bivdit|gohččut|ávžžuhit|oaidnit|gullat|veahkehit|oahpahit|bággehit|geahččat|dovdat)$/.test(toks[b].lemma || "") || /^(bij|bidj|divt|bivd|gohč|ávžž|oainn|oidn|geahč|gull|veahk|oahpah|bágge)/.test(String(toks[b].clean || "").toLowerCase())) continue;
    let bb = b; while (bb >= 0 && !String(out[bb][0] || "") && !stopT(bb)) bb--;  // in sáhte: modaali kieltosanassa (I can't)
    if (bb < 0 || !String(out[bb][0] || "")) continue;
    const verb = vw.replace(/^to /, ""), bare = MOD_EN.test(String(out[bb][0]).trim());
    let k0 = a; while (k0 < i && !String(out[k0][0] || "")) k0++;
    if (k0 >= i) continue;
    out[k0][0] = (bare ? "" : "to ") + verb + " " + out[k0][0]; out[i][0] = "";
  }
  // busse = bus (suomeksi ja norjaksi jo linja-auto / buss); kysymyksen substantiivisubjekti määräisenä (When does the bus leave? Where is the car?)
  out.forEach((x, k) => { if (/^(busse|bussa|bussat|bussi|bussiid|bussiin|bussis|bussiide|bussiin)$/i.test(toks[k]?.clean || "")) x[0] = String(x[0] || "").replace(/\bbags\b/, "buses").replace(/\bbag\b/, "bus"); });
  if (out.length >= 3 && /\?/.test(toks[toks.length - 1]?.punct || "") && /^(when|where|why|how) (does|did|is|was|will|can)$/i.test(String(out[0][0] || "").trim()) && /^[a-z]+$/.test(String(out[1][0] || "").trim()) && !/^(i|you|he|she|it|we|they|this|that|there|here)$/.test(String(out[1][0]).trim()) && (senTags(toks[1])?.tags || []).some((g) => /^(Sg|Pl)\+Nom$/.test(g)) && !/^\p{Lu}/u.test(toks[1]?.clean || "") && !/^(mother|father|mom|dad|grandmother|grandfather|granny|grandpa)$/.test(String(out[1][0]).trim())) out[1][0] = "the " + String(out[1][0]).trim();
  // Genetiivi + substantiivi = 's (mu áhči viessu = my father's house, Ánne girji = Ánne's book, gávpoga stuorámus viessu = the town's largest house; yötyö 10.12.)
  for (let k = 0; k < out.length - 1; k++) {
    const g = senTags(toks[k])?.tags || [], w0 = String(out[k][0] || "").trim();
    if (!g.some((x) => /^(Sg|Pl)\+Gen$/.test(x)) || /[,.;:!?]/.test(toks[k].punct || "") || !/^(?:(?:a|an|the) )?[\p{L}-]+$/u.test(w0)) continue;
    const name = toks[k].name || /^\p{Lu}/u.test(toks[k].clean || "") && k > 0;
    if (!name && g.some((x) => /Nom$/.test(x))) continue;
    if (/^(sámi|man|dan|dán|duon|dien|buot|olles|miehtá|juohke|guhte|mii|gean|maid|jagi|jahki|diimmu)$/i.test(toks[k].clean || "") || /^(it|this|that|what|which|whole|all|every|sámi|years?|hours?)$/i.test(w0.replace(/^(a|an|the) /, ""))) continue;
    if (k > 0 && ((senTags(toks[k - 1])?.tags || []).some((x) => /^Num/.test(x)) || /^\d/.test(toks[k - 1].clean || ""))) continue;
    const pw0 = String(out[k - 1]?.[0] || "").trim().toLowerCase(), pl0 = String(toks[k - 1]?.clean || "").toLowerCase();
    const ok = /\b(my|your|his|her|its|our|their)$/.test(pw0) || name && !/[?]/.test(toks[toks.length - 1]?.punct || "") || /^(lea|leat|lean|leat|lei|ledje|ledjen)$/.test(pl0) || k === 0 && !/[?]/.test(toks[toks.length - 1]?.punct || "");
    if (!ok || /\b(whole|a|an)$/.test(pw0)) continue;
    let n = k + 1;
    while (n < out.length && !/[,.;:!?]/.test(toks[n - 1].punct || "") && (senTags(toks[n])?.tags || []).some((x) => /(Attr|^Num)/.test(x)) && !(senTags(toks[n])?.tags || []).some((x) => /^(Sg|Pl)\+Nom$/.test(x) && false)) n++;
    if (n >= out.length || /[,.;:!?]/.test(toks[n - 1].punct || "")) continue;
    const ng = senTags(toks[n])?.tags || [], nw = String(out[n][0] || "").trim();
    if (!ng.some((x) => /^(Sg|Pl)\+Nom$/.test(x)) || !/^[\p{Ll}-]+$/u.test(nw) || /^\p{Lu}/u.test(toks[n].clean || "")) continue;
    if (n === k + 1 && /^(gávpot|gávpoga|gielda|suohkan|gilli|fylka|leahki|jávri|johka|vuotna|sullo)$/i.test(toks[n].clean || "") && /^\p{Lu}/u.test(toks[k].clean || "")) continue;  // Romssa gávpot = Tromsø town, ei Tromsø's
    const prevW = String(out[k - 1]?.[0] || "").trim().toLowerCase();
    const det = /^(a|an|the) /.test(w0) || /^(my|your|his|her|its|our|their|this|that|these|those)$/.test(prevW.split(" ").pop() || "");
    const plural = g.includes("Pl+Gen") && !g.includes("Sg+Gen");
    out[k][0] = (name || det || /^\p{Lu}/u.test(w0) ? "" : "the ") + w0 + (plural && /s$/.test(w0) ? "'" : "'s");
  }
  // Henkilö: ustibiin (Sg+Com = Pl+Loc) = with the friend, ei "in the friends" (25.12.)
  for (let i = 0; i < out.length; i++) {
    const m = /^in ((?:the |my |your |his |her |our |their )?)(friend|mother|father|brother|sister|teacher|grandmother|grandfather|neighbour|neighbor|girl|boy|man|woman|doctor|aunt|uncle|cousin|colleague)s?$/.exec(String(out[i][0] || "").trim());
    if (m && !toks[i].fixed && (senTags(toks[i])?.tags || []).includes("Sg+Com")) out[i][0] = `with ${m[1] || (toks[i - 1] && /^(my|your|his|her|our|their|a|the)$|^(my|your|his|her|our|their) /.test(String(out[i - 1]?.[0] || "").trim()) || senIsAdj(toks[i - 1]?.clean, senTags(toks[i - 1] || {})) ? "" : "a ")}${m[2]}`;
  }
  // Adjektiivi + paikallissijainen substantiivi: prepositio adjektiivin eteen (Mun orun ođđa viesus = I live in a new house,
  // ei "live new in house"; 25.12.). Vain, kun adjektiivi on yksi pelkkä sana ja sijamuoto ei ole myös nominatiivi
  const moved = new Set();
  for (let i = out.length - 2; i >= 0; i--) {
    const aw = String(out[i][0] || "").trim(), nw = String(out[i + 1][0] || "").trim(), ai = senTags(toks[i]), ni = senTags(toks[i + 1]);
    if (!/^[a-z-]+$/.test(aw) || !nw || /[,.;:!?]/.test(toks[i].punct || "") || toks[i].fixed || toks[i + 1].fixed) continue;
    const m = /^(in|on|at|to|from|with|by) ((?:the|a|an) )?([a-z][a-z -]*)$/.exec(nw); if (!m) continue;
    const at = ai?.tags || [], nt = ni?.tags || [];
    if (!(at.includes("Attr") || (ai?.pos === "A" || senIsAdj(toks[i].clean, ai)) && (!at.length || at.some((g) => /^Sg\+(Gen|Acc|Nom)$/.test(g)))) || at.some((g) => /^(Ind|Inf|Imprt|PrfPrc)/.test(g))) continue;
    if (/^(if|when|that|and|or|so|as|than|because|but|who|which|where|not)\b/.test(m[3])) continue;
    if (/^(become|becomes|became|get|gets|got)$/.test(String(out[i - 1]?.[0] || "").trim()) || /^(so|too|well|not|also|just|only|now|then|as|enough|quite)$/.test(aw)) continue;
    if (/^(more|most|less|very|all|every|this|that|these|those|my|your|his|her|its|our|their|some|many|few|much|home|back|away)$/.test(aw)) continue;
    if (!moved.has(i + 1) && (!nt.some((g) => /^(Sg|Pl)\+(Loc|Ill|Com)$/.test(g)) || nt.some((g) => /^(Sg|Pl)\+Nom$/.test(g)))) continue;
    const pv = String(out[i - 1]?.[0] || "").trim().toLowerCase().replace(/\beach other$/, ""), det = /(?:^| )(my|your|his|her|its|our|their|this|that|these|those|the|a|an|\w+'s|\d+|two|three|four|five|many|all|every|some|same|other)$/.test(pv);
    const pl = nt.some((g) => /^Pl\+/.test(g)) && !nt.some((g) => /^Sg\+/.test(g)) || /[^s]s$/.test(m[3]) && !/(bus|gas|class)$/.test(m[3]);
    if (det) {  // mu ođđa viesus: prepositio määritteen eteen
      let k = i - 1; const w0 = String(out[k][0]).trim(), wm = /^(.*?)\b((?:my|your|his|her|its|our|their|this|that|these|those|the|a|an|\w+'s|\d+|two|three|four|five|many|all|every|some|same|other))$/i.exec(w0);
      if (!wm || wm[1].trim()) continue;
      out[k][0] = `${m[1]} ${wm[2]}`; out[i + 1][0] = m[3]; continue;
    }
    const mass = SEN_MASS.test(m[3]) && !/^(school|work|town|church|bed)\b/.test(m[3]);
    out[i][0] = `${m[1]} ${m[2] || (pl || mass ? "" : /^(same|first|last|only|next|whole|right|surest|best|largest|biggest|worst)$/.test(aw) ? "the " : /^(?!uni|use|usu|euro)[aeiou]/.test(aw) ? "an " : "a ")}${aw}`; out[i + 1][0] = m[3]; moved.add(i);
    if (i > 0 && /^(seem|seems|seemed)$/.test(String(out[i - 1][0] || "").trim()) && /^orr|^oru/i.test(toks[i - 1].clean || "")) out[i - 1][0] = String(out[i - 1][0]).trim().replace(/^seem/, "live").replace("liveed", "lived");
  }
  // Kysymyssana + subjekti + kielto: Why you don't come? = Why don't you come? (yötyö 10.12.)
  {
    const nz = out.map((x, k) => k).filter((k) => String(out[k][0] || "").trim());
    if (nz.length >= 3 && /\?/.test(toks[toks.length - 1]?.punct || "")) {
      const [q, sj, ng] = nz.map((k) => out[k][0]);
      const m = /^(\S+)\s+(.*)$/.exec(String(out[nz[2]][0]));
      if (/^(why|when|where|how|what)$/i.test(String(q).trim()) && /^(I|you|he|she|it|we|they|he\/she)$/.test(String(sj).trim()) && !/[,.;:!?]/.test(toks[nz[0]].punct || "") && !/[,.;:!?]/.test(toks[nz[1]].punct || "")) {
        const neg = /^(don't|doesn't|didn't|can't|won't|couldn't|wouldn't|isn't|aren't|wasn't|weren't|haven't|hasn't|hadn't)$/.exec(m ? m[1] : String(ng).trim());
        if (neg) { out[nz[1]][0] = neg[1] + " " + sj; out[nz[2]][0] = m ? m[2] : ""; }
      }
    }
  }
  return out;
}
for (const t of [ENL_FW, ENL_PHRASE, ENL_NB_TERMS, ENL_CTX, ENL_PREF, ENL_ALIAS, ENL_LANG, ENL_IRR, ENL_IRR_N, ENL_IRR_A, ENL_WPOS, ENL_RAW_RE, SEN_PRON, SEN_GEN, SEN_ILL, SEN_LOC, SEN_SUBJ, SEN_NEG, SEN_PHRASE, SEN_MODAL, SEN_COMP_IRR, SEN_COLL, SEN_PO, SEN_PO_PRON, SEN_COMMON, ENL_PAST, ENL_PPART]) Object.setPrototypeOf(t, null);
