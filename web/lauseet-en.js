// Lause englanti -> saame (käyttäjä 08.12.: "When this is as good as Finnish to sámi or better, start working on English
// to sámi"; aloitettu 09.12., kun norja -> saame ohitti suomen yhteisillä testilauseilla). Kielioppi tulee norjan koneesta
// (lauseet-nb.js): englannin funktiosanat muutetaan norjan vastineiksi, sisältösanat analysoidaan englannin säännöillä ja
// saamen ehdokkaat haetaan sanakirjan ihmisten tekemistä englanninkielisistä merkityksistä (GiellaLT dict-sme-eng ja
// Wiktionary, taulu meanings lang = 'eng'). Konekäännöksiä (eng_mt) ei käytetä.

// Funktiosanat -> norja (sama sana voi olla useampi token: today = i dag)
const ENL_FW = {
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
  xxsovne: "sovne", xxsovner: "sovner", xxsovnet: "sovnet", xxhvem: "hvem", xxsin: "sin", xxslik: "slik", xxjakte: "jakte", xxarbeide: "arbeide", xxat: "at", xxgitta: "xxgitta", xxi: "i", xxettermiddag: "ettermiddag", xxtil: "til", xxklokka: "klokka", xxtidlig: "tidlig", xxkveld: "kveld", xxmorges: "morges", xxhjemme: "hjemme", xxhvor: "hvor", xxble: "ble", xxfodt: "født", xxute: "ute", xxinne: "inne", xxhit: "hit", xxdit: "dit", xxlitt: "litt", xxvelkommen: "velkommen", xxforrige: "forrige", xxdeg: "deg", xxdere: "dere", xxjeg: "jeg", 
  xxinf: "å", xxforan: "foran", xxtil: "til", xxskulle: "skulle", xxmaatte: "måtte", xxdet: "det", xxden: "den", xxat: "at", xxsom: "som", xxhvem: "hvem", xxhvilken: "hvilken", xxingen: "ingen", xxvokste: "vokste", xxom: "om", xxopp: "opp", xxnei: "nei", xxlest: "lest", xxsatt: "satt", xxkuttet: "kuttet", xxhaaper: "håper", xxsamenes: "samenes",
};
// Kokonaiset ilmaukset (ihmisen käännöksinä tunnetut tervehdykset)
let ENL_WHO = false;  // Who saw …: kysysana on tekijä (nblNames)
const ENL_PHRASE = { "no problem": "ii leat váttisvuohta", "good morning, how are you": "buorre iđit, mo manná", "what does this mean": "maid dát mearkkaša", "what does that mean": "maid dat mearkkaša", "what does it mean": "maid dat mearkkaša", "go straight ahead": "mana njuolga ovddosguvlui", "how far is it": "man guhkkin dat lea", "how far away is it": "man guhkkin dat lea", "turn off the light": "jáddat čuovgga", "turn off the lights": "jáddat čuovggaid", "i agree": "mun lean ovtta oaivilis", "i agree with you": "mun lean ovtta oaivilis duinna", "take off your shoes": "nuola gápmagiid", "how do you say this in sámi": "mo dán dadjá sámegillii", "how do you say this in sami": "mo dán dadjá sámegillii", "how do you say that in sámi": "mo dan dadjá sámegillii", "what is the weather like today": "makkár dálki lea odne", "what is the weather like": "makkár dálki lea", "i am full": "mun lean gallás", "i am going to bed": "mun manan oađđit", "speak more slowly, please": "hála njoazebut", "speak more slowly": "hála njoazebut", "speak slower": "hála njoazebut", "i am retired": "mun lean pensionista", "the bill, please": "rehket, giitu", "keep quiet": "jaska", "see you this afternoon": "oaidnaleapmái maŋŋelgaskabeaivvi", "see you tonight": "oaidnaleapmái odne eahkes", "have a good trip": "buorre mátki", "have a nice trip": "buorre mátki", "good trip": "buorre mátki", "can you swim": "máhtátgo don vuodjat", "are you hungry": "leatgo don nelgon", "quiet": "jaska", "quiet please": "jaska, giitu", "quiet, please": "jaska, giitu", "be quiet": "jaska", "open": "rabas", "closed": "giddejuvvon", "exit": "olgouksa", "emergency exit": "heahteuksa", "no smoking": "borgguheapmi buorggos", "smoking prohibited": "borgguheapmi buorggos",
  "no parking": "parkeren buorggos", "parking prohibited": "parkeren buorggos", "see you": "oaidnaleapmái", "see you later": "oaidnaleapmái", "see you tomorrow": "oaidnaleapmái ihttin", "welcome home": "buresboahtin ruoktot", "thank you for the help": "giitu veahkis", "thank you for your help": "giitu veahkis", "thanks for the help": "giitu veahkis", "thanks for your help": "giitu veahkis",
  "thank you very much for the help": "ollu giitu veahkis", "thank you very much for your help": "ollu giitu veahkis", "oh no": "vuoi ii", "what is the time": "ollugo diibmu lea", "no": "ii", "yes": "juo", "are you tired": "leat go váiban", "i am tired": "mun lean váiban", "i am hungry": "mun lean nelgon", "are you hungry": "leat go nelgon", "i am thirsty": "mus lea goiku", "you are thirsty": "dus lea goiku", "he is thirsty": "sus lea goiku", "she is thirsty": "sus lea goiku", "we are thirsty": "mis lea goiku", "they are thirsty": "sis lea goiku", "are you thirsty": "leago dus goiku", "is he thirsty": "leago sus goiku", "is she thirsty": "leago sus goiku", "are they thirsty": "leago sis goiku", "i am not thirsty": "mus ii leat goiku", "i was thirsty": "mus lei goiku", "i am cold": "mun galbmon", "thank you for the food": "giitu biepmus", "thanks for the food": "giitu biepmus", "thank you for the meal": "giitu biepmus", "get well soon": "buorrán fargga", "merry christmas": "buorit juovllat", "happy new year": "buorre ođđa jahki", "merry christmas and happy new year": "buorit juovllat ja buorre ođđa jahki", "i feel sick": "mun lean buohcci", "i am sick": "mun lean buohcci", "see you soon": "oaidnaleapmái fargga", "see you tomorrow": "oaidnaleapmái ihttin", "see you next week": "oaidnaleapmái boahtte vahkus", "see you later": "oaidnaleapmái", "don't be afraid": "ale bala", "do not be afraid": "ale bala", "be careful": "leage várrogas", "sit down": "čohkkedala", "please sit down": "čohkkedala", "nice to meet you": "somá deaivvadit", "how much does it cost": "man ollu dat máksá", "how much is it": "man ollu dat máksá", "how much does this cost": "man ollu dát máksá", "i am lost": "mun lean láhppon", "i'm lost": "mun lean láhppon", "we are lost": "mii leat láhppon", "have a nice day": "buorre beaivvi", "have a good day": "buorre beaivvi", "take care": "váldde vára", "what time is it": "ollugo diibmu lea", "what's the time": "ollugo diibmu lea", "let's go": "mannot", "let us go": "mannot", "you are welcome": "leage buorre", "you're welcome": "leage buorre", "no worries": "ii leat heahti", "how is it going": "mo manná", "how are you": "mo manná", "how are you doing": "mo manná", "what is your name": "mii du namma lea", "what's your name": "mii du namma lea", "see you": "oaidnaleapmái", "see you later": "oaidnaleapmái", "see you tomorrow": "oaidnaleapmái ihttin", "good morning": "buorre iđit", "good evening": "buorre eahket", "good night": "buorre idja", "good day": "buorre beaivi", "thank you very much": "ollu giitu", "thanks very much": "ollu giitu", "thanks a lot": "ollu giitu", "goodbye": "báze dearvan", "bye": "báze dearvan", "excuse me": "ándagassii", "sorry": "ándagassii", "i am sorry": "ándagassii", "i'm sorry": "ándagassii", "happy birthday": "lihkku beivviin", "merry christmas": "buorre juovllat", "happy new year": "buorre ođđa jahki", "good luck": "lihkku" };
// Saamelaisyhteiskunnan termit, joita englannin sanakirjassa ei ole: englanti -> norjan sana (norjan sanakirjasta saameksi)
const ENL_NB_TERMS = { "lavvu": "lavvo", "lavvo": "lavvo", "gákti": "kofte", "gakti": "kofte", "sámi parliament": "sametinget", "sami parliament": "sametinget", "saami parliament": "sametinget", "sámediggi": "sametinget", "reindeer herding": "reindrift", "reindeer husbandry": "reindrift", "reindeer herder": "reindriftsutøver", "reindeer herders": "reindriftsutøvere", "young people": "ungdom", "government": "regjeringen", "indigenous people": "urfolk", "indigenous peoples": "urfolk", "sámi language": "samisk", "north sámi": "nordsamisk", "inari sami": "enaresamisk", "inari sámi": "enaresamisk", "inari saami": "enaresamisk", "lule sami": "lulesamisk", "lule sámi": "lulesamisk", "lule saami": "lulesamisk", "south sami": "sørsamisk", "south sámi": "sørsamisk", "south saami": "sørsamisk", "skolt sami": "skoltesamisk", "skolt sámi": "skoltesamisk", "skolt saami": "skoltesamisk", "north sami": "nordsamisk" };
// Englannin sanan ensisijainen saamen vastine, kun sanakirjan järjestys antaa harvinaisemman merkityksen
const ENL_PRFPRC = new Set(["closed", "frozen", "broken", "finished"]);
const ENL_CTX = {}; for (const p of ["ham", "henne", "meg", "deg", "dem", "oss", "dere", "seg"]) { ENL_CTX[`know|>${p}`] = "dovdat"; ENL_CTX[`ring|>${p}`] = "riŋget"; }  // Do you know him = Dovdatgo don su
// bag = lávka (Mu lávka láhppui = I lost my bag; norjan bag ja suomen laukku ovat lávka), ei busse, joka on teksteissä lähes aina linja-auto (käyttäjä 25.12.)
const ENL_PREF = { bag: "lávka", handbag: "veasku", "paper bag": "báberseahkka", "school bag": "skuvlaseahkka", "garbage bag": "ruskaseahkka", "trash bag": "ruskaseahkka", "rubbish bag": "ruskaseahkka", discussion: "digaštallan", tool: "reaidu", convey: "doalvut", plane: "girdi", delicious: "njálggat", function: "doaibmat", love: "ráhkistit", order: "diŋgot", descend: "njiedjat", yard: "šillju", table: "beavdi", shop: "gávpi",  point: "čujuhit", hope: "doaivut", whisper: "savkalit", slaughter: "njuovvat", wake: "morihit", watch: "geahččat", bake: "láibut", weekend: "vahkkoloahppa", slower: "njoazebut", faster: "johtileappot", put: "bidjat", repeat: "geardduhit", borrow: "luoikat", graze: "guohtut", lay: "bidjat", sick: "buohcci", ill: "buohcci", queen: "dronnet", hat: "gahpir", abandon: "guođđit", bear: "guovža", release: "almmuhit", terrible: "issoras", noen: "muhtun", fish: "guolástit", dark: "seavdnjat", become: "šaddat", listen: "guldalit", phone: "telefovdna", ring: "čuodjat", start: "álgit", "wake up": "lihkkat", window: "láse", tall: "allat", happy: "ilolaš", cook: "vuoššat", freeze: "jiekŋut", close: "gokčat", miss: "váillahit", call: "riŋget", card: "goarta", police: "politiija", decide: "mearridit", fine: "buorre", search: "ohcat", invite: "bovdet", government: "ráđđehus", protect: "suodjalit", stay: "báhcit", need: "dárbbašit", support: "doarjut", tired: "váiban", cold: "galmmas", warm: "liekkas", hot: "báhkas", do: "dahkat", make: "dahkat", play: "stoahkat", work: "bargat", think: "jáhkkit", speak: "hupmat", talk: "hállat", like: "liikot", want: "háliidit", go: "mannat", come: "boahtit", live: "orrut", say: "dadjat", know: "diehtit", see: "oaidnit", look: "geahččat", eat: "borrat", drink: "juhkat", sleep: "oađđit", buy: "oastit", read: "lohkat", write: "čállit", cost: "máksit", shine: "báitit", rain: "arvit", snow: "muohttit" };
// Arkikieli ja kielten nimet norjan koneen sanoiksi
const ENL_ALIAS = { mom: "mother", mum: "mother", mommy: "mother", dad: "father", daddy: "father", kid: "child", kids: "children", guy: "man", guys: "men", ok: "good", okay: "good" };
const ENL_LANG = { english: "engelsk", norwegian: "norsk", finnish: "finsk", swedish: "svensk", russian: "russisk", german: "tysk", spanish: "spansk", french: "fransk", sami: "samisk", saami: "samisk", sámi: "samisk", "north sami": "nordsamisk" };
// Epäsäännölliset verbit: muoto -> [perusmuoto, solu]
const ENL_IRR = {}, ENL_PAST = {}, ENL_PPART = {};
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
const ENL_IRR_N = { men: "man", women: "woman", children: "child", feet: "foot", teeth: "tooth", mice: "mouse", geese: "goose", people: "person", words: "word", parents: "parent", knives: "knife", wives: "wife", lives: "life", leaves: "leaf", wolves: "wolf", calves: "calf", halves: "half" };
const ENL_IRR_A = { better: ["good", "Comp"], best: ["good", "Superl"], worse: ["bad", "Comp"], worst: ["bad", "Superl"], more: ["much", "Comp"], less: ["little", "Comp"] };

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
  const out = enlCandidates0(base, pos), b = String(base || "").replace(/^[§+^]+/, "").toLowerCase(), want = ENL_PREF[b];
  if (!want || enlNbBase(base) || out.some((c) => c.sme_lemma === want)) return out;
  return lauseCached(`enp\u0000${b}\u0000${pos}`, () => {
    let r = []; try { r = all("SELECT id, sme_lemma, pos, freq, sem FROM dictionary WHERE sme_lemma = ?" + (pos ? " AND pos = ?" : "") + " LIMIT 1", pos ? [want, pos] : [want]); } catch (e) { /* ei taulua */ }
    return r.length ? [{ ...r[0], at: 0, nr: 1 }, ...out].slice(0, 6) : out;
  });
}
// Google SMOLin sanat (smol_sanat.py), joiden merkitys on lauseeseen liian kapea: sivdnidit = luoda, siunata (uskonto),
// beavdegirji = kokouksen pöytäkirja (ten minutes), rihkkut = rikkoa sääntö, goassige = ei koskaan; čáppat taipuu oikein (čáppa)
const ENL_SMOL_SKIP = new Set(["own|eaiggáduššat", "create|sivdnidit", "minutes|beavdegirji", "break|rihkkut", "ever|goassige", "beautiful|čáppis", "pretty|čáppis", "light|čuvget", "mask|hápma"]);
function enlCandidates0(base, pos) {
  if (enlNbBase(base)) { const prev = NBL_SRC; NBL_SRC = "nob"; try { return nblCandidates(base, pos); } finally { NBL_SRC = prev; } }
  const b = String(base || "").replace(/^[§+^]+/, "").toLowerCase();
  return lauseCached(`en\u0000${b}\u0000${pos}`, () => {
    const hits = enlIndex().get(b) || [];
    const by = new Map(); for (const h of hits) { const o = by.get(h.id); if (!o || h.first < o.first || h.nr < o.nr) by.set(h.id, h); }
    const ids = [...by.keys()].slice(0, 60);
    let rows = [];
    if (ids.length) try { rows = all(`SELECT id, sme_lemma, pos, freq, sem, subtype FROM dictionary WHERE id IN (${ids.map(() => "?").join(",")})`, ids); } catch (e) { return []; }
    rows = rows.filter((r) => !(by.get(r.id).smol && ENL_SMOL_SKIP.has(`${b}|${r.sme_lemma}`)));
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
  if (/-/.test(w) && ((enlIndex().get(w.replace(/-/g, " ")) || []).length || enlWiktRows(w.replace(/-/g, " "), null).length)) { const ph = w.replace(/-/g, " "); const ps = new Set(enlCandidates(ph, null).map((c) => c.pos)); return [...ps].filter((p) => /^(N|V|A|Adv)$/.test(p)).flatMap((p) => p === "V" ? ["Prs", "Inf", "Imp"].map((cell) => ({ base: ph, pos: p, cell })) : [{ base: ph, pos: p, cell: p === "N" ? "Sg+Indef" : "Pos" }]); }
  return lauseCached(`enf\u0000${w0}`, () => {
    const pure0 = ENL_PURE; ENL_PURE = true; try {
    const out = [], add = (base, pos, cell) => { if (!out.some((a) => a.base === base && a.pos === pos && a.cell === cell)) out.push({ base, pos, cell }); };
    const nCell = (pl) => (pl ? "Pl" : "Sg") + (def ? "+Def" : "+Indef");
    const posOf = (b) => { const s = new Set(); for (const c of enlCandidates(b, null)) s.add(c.pos); if (!s.has("V") && enlCandidates(b, "V").some((c) => c.pos === "V") && (/(ing|ed)$/.test(w) || ENL_PREF[b])) s.add("V"); return s; };  // -ing/-ed: Wiktionaryn verbi (snowing = muohttit)
    const self = posOf(w);
    if (ENL_IRR[w] && ENL_IRR[w][1] !== "PrfPrc" || ENL_IRR[w] && !self.has("V")) { const [b, c] = ENL_IRR[w]; for (const cc of c.split("|")) add(b, "V", cc); }  // saw = see (preteriti)
    if (self.has("N") && !ENL_IRR_N[w]) add(w, "N", nCell(false));  // people = olbmot (ei álbmot)
    if (self.has("V") && !(ENL_IRR[w] && /Prt/.test(ENL_IRR[w][1]))) { add(w, "V", "Inf"); add(w, "V", "Prs"); add(w, "V", "Imp"); }
    if (self.has("A")) add(w, "A", "Pos");
    if (self.has("Adv")) add(w, "Adv", "Pos");
    if (ENL_IRR[w]) { const [b, c] = ENL_IRR[w]; for (const cc of c.split("|")) add(b, "V", cc); }
    if (ENL_IRR_N[w]) add(ENL_IRR_N[w], "N", nCell(true));
    if (ENL_IRR_A[w]) add(ENL_IRR_A[w][0], "A", ENL_IRR_A[w][1]);
    // -s: monikko tai preesens yksikön 3. persoona
    const sBases = /^(dies|lies|ties)$/.test(w) ? [w.slice(0, -1)] : /ies$/.test(w) ? [w.slice(0, -3) + "y"] : /(ss|sh|ch|x|zz|o)es$/.test(w) ? [w.slice(0, -2), w.slice(0, -1)] : /[^s]s$/.test(w) ? [w.slice(0, -1)] : [];
    for (const b of sBases) { const p = posOf(b); if (p.has("N")) add(b, "N", nCell(true)); if (p.has("V") && w !== "tools") add(b, "V", "Prs"); }
    // -ed: preteriti ja partisiippi
    const bestV = (bs) => { const ok = [...new Set(bs)].filter((b) => b !== w && b.length >= 2 && posOf(b).has("V")); return ok.find((b) => ENL_PREF[b]) || ok.find((b) => (enlIndex().get(b) || []).length) || ok[0]; };  // shining = shine (ei shin)
    if (/ed$/.test(w)) { const b = bestV([w.slice(0, -2), w.slice(0, -1), w.replace(/ied$/, "y"), w.replace(/([b-df-hj-np-tv-z])\1ed$/, "$1")]); if (b) { add(b, "V", "Prt"); add(b, "V", "PrfPrc"); } }
    // -ing: tekeminen (progressiivi muunnetaan jo tekstitasolla)
    if (/ing$/.test(w)) { const b = bestV([w.slice(0, -3), w.slice(0, -3) + "e", w.replace(/([b-df-hj-np-tv-z])\1ing$/, "$1")]); if (b) add(b, "V", "Inf"); }
    // -er/-est: vertailuasteet
    if (/er$/.test(w)) for (const b of [w.slice(0, -2), w.slice(0, -1), w.replace(/ier$/, "y"), w.replace(/([b-df-hj-np-tv-z])\1er$/, "$1")]) if (b !== w && posOf(b).has("A")) { add(b, "A", "Comp"); break; }
    if (/est$/.test(w)) for (const b of [w.slice(0, -3), w.slice(0, -2), w.replace(/iest$/, "y"), w.replace(/([b-df-hj-np-tv-z])\1est$/, "$1")]) if (b !== w && posOf(b).has("A")) { add(b, "A", "Superl"); break; }
    if (ENL_PRFPRC.has(w) && out.some((a) => a.cell === "PrfPrc")) return out.filter((a) => a.cell === "PrfPrc");  // closed = dahppon, frozen = jikŋon
    return def ? out.filter((a) => a.pos !== "V") : out;  // the + sana ei ole verbi
    } finally { ENL_PURE = pure0; }
  });
}
// Token englannin sanasta: funktiosana norjaksi (voi olla useampi), sisältösana "§sana" (+ = määräinen)
const ENL_CMD = "go|come|take|call|ask|wait|stop|drink|eat|sleep|sit|stay|help|tell|give|bring|put|close|open|turn|read|write|look|listen|say|try|use|remember|drive|run|walk|buy|wash|clean|send|pay|lock|be|check|talk|speak|get|find|show|keep|make|leave|play|dress|cook|forget|contact";  // yleiset käskyverbit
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
function enlCompounds(toks) {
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
    .replace(/\b(we|you|they|children|people)((?: [a-z]+){1,4}) each other\b/gi, (m, p, mid) => `${p}${mid} xxsmeguhtet xxsmeguimmiidea${/^we$/i.test(p) ? "met" : /^you$/i.test(p) ? "ttet" : "set"}`)
    .replace(/\b(said|say|says) it (?=(?:in|to|again|out|yesterday|today|loudly|quietly)\b)/gi, "$1 xxsmedan ").replace(/\b(starts?|started|begins?|began|begun) to work\b/gi, "$1 to xxarbeide")
    .replace(/\b(hundred|thousand|\d+|two|three|four|five|six|seven|eight|nine|ten|twenty|fifty|many) (?:kroner|kronor|NOK)\b/gi, "$1 crowns")
    .replace(/^(\s*what (?:(?:kind|sort|type) of )?(?!are|is|were|was)[a-z]+) (are|were) (you|they|we) (reading|watching|buying|eating|making|building|writing|learning|looking for|cooking|drinking|playing|selling)(?=\s*\?)/i, (m, a, b, p, v) => `${a} ${/^w/i.test(b) ? "did" : "do"} ${p} ${{ writing: "write", making: "make" }[v.toLowerCase()] || v.toLowerCase().replace(/ing(?= |$)/, "")}`)
    .replace(/^(\s*)after (work|school) (?=(?:i|you|he|she|we|they) )/i, (m, a, w) => `${a}After the ${w} `)
    .replace(/\bthe two of (us|you|them) (live|lived)\b/gi, (m, p, v) => `xxsme${m[0] === "T" ? "§" : ""}${{ us: "moai", you: "doai", them: "soai" }[p.toLowerCase()]} xxsme${{ us: ["orro", "oruime"], you: ["orrubeahtti", "oruide"], them: ["orruba", "oruiga"] }[p.toLowerCase()][/d$/i.test(v) ? 1 : 0]}`)
    .replace(/xxsme§(\p{L})/gu, (m, c) => "xxsme" + c.toUpperCase())
    .replace(/\bthe dishes\b/gi, (m, off, all) => (/\b(wash|washes|washed|washing|do|does|did|dry|dried)\s*$/i.test(all.slice(0, off)) ? "xxsmelihtiid" : m))
    .replace(/\b([Hh]e|[Ss]he|[Ii]|[Ww]e|[Tt]hey|[Yy]ou|[Ii]t|\p{Lu}\p{Ll}+) just (?=(?:came|ate|left|arrived|woke|got|saw|heard|said|called|went|finished|started|read|bought|met|told)\b)/gu, "$1 xxsmeaiddo ")
    .replace(/\bin front of (?=(?:the|my|your|his|her|our|their|a|an) )/gi, "xxforan ")
    .replace(/\b(give|gives|gave|send|sends|sent|show|shows|showed) this to (?=\p{L})/gu, "$1 xxsmedán xxtil ")
    .replace(/\b(want|wants|wanted) (me|you|him|her|us|them) to (?=[a-z])/gi, (m, v, o) => `${v} that ${{ me: "I", you: "you", him: "he", her: "she", us: "we", them: "they" }[o.toLowerCase()]} `)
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
    `xxsme${{ a: "ovtta", one: "ovtta", two: "guovtti", three: "golmma", four: "njealji", five: "viđa", six: "guđa", seven: "čieža", eight: "gávcci", nine: "ovcci", ten: "logi" }[n.toLowerCase()]} xxsme${{ minute: "minuhta", hour: "diimmu", day: "beaivvi", week: "vahku", month: "mánu", year: "jagi" }[u.toLowerCase()]} xxsmegeahčen`);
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
  s = s.replace(/\b(needs?|needed|wants?|wanted|have|has|had|likes?|liked|able|continue|continued) to work\b/gi, "$1 to xxarbeide");
  s = s.replace(/\bto book (?=(?:a|an|the|my|our|two|three)\b)/gi, "to order ").replace(/\b(want|wants|wanted|like|likes|need|have|has|going|went|go) to (shop|hunt)\b/gi, (m, v, x) => `${v} to ${/shop/i.test(x) ? "go to the shop" : "xxjakte"}`).replace(/\b(i|we|they|you) hope so\b/gi, "$1 hope that");
  // … so (that) we do not / he would not …: kielto kuuluu sivulauseeseen (Han skyndte seg slik at han ikke …)
  s = s.replace(/([a-z]{2,}) so (?:that )?(i|you|he|she|it|we|they) (do|does|did|would|will|should|can|could|must) (not|never) /gi, "$1 xxslik xxat $2 $3 $4 ");
  s = s.replace(/\b(got|get|gets|getting) married\b(?! to)/gi, (m, g) => (/got/i.test(g) ? "married" : m));
  s = s.replace(/\b(reindeer|people|children|men|women|fish|sheep|those|\w+s) that (?=(?:ran|run|came|come|went|go|live|lived|work|worked|are|were|have|had|can|speak|eat|ate|swim|fly|flew|walk|walked|stand|stood|grow|grew)\b)/gi, "$1 xxsom ");
  s = s.replace(/\bdid (i|you|he|she|we|they) grow up\b/gi, "xxvokste $1 xxopp");
  // have (you) (not/ever/never/already) read/put/cut = partisiippi (Have you read the book = Leatgo don lohkan girjji)
  s = s.replace(/\b(have|has|had|haven't|hasn't|hadn't|'ve)\b((?: (?:i|you|he|she|it|we|they|not|ever|never|already|just|also|always|often))*) (read|put|cut)\b/gi, (m, h, mid, v) => `${h}${mid} xx${{ read: "lest", put: "satt", cut: "kuttet" }[v.toLowerCase()]}`);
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
  s = s.replace(/\bit (snowed|rained|was snowing|was raining)\b/gi, (m0, v) => /snow/i.test(v) ? "xxndet xxnsnødde" : "xxndet xxnregnet").replace(/\ball (night|day|week|summer|winter)( long)?\b/gi, (m0, w) => "xxnhele " + ({ night: "xxnnatta", day: "xxndagen", week: "xxnuka", summer: "xxnsommeren", winter: "xxnvinteren" })[w.toLowerCase()]);
  // going to + nimi tai paikka = mennä jonnekin, ei futuuri (I am going to Biret = Mun manan Birehii; B170-020)
  s = s.replace(/\b([Aa]m|[Ii]s|[Aa]re|[Ww]as|[Ww]ere) (i|I|you|he|she|it|we|they) going to (?=\p{Lu}\p{Ll})/gu, (m0, be, su) => `${/^w/i.test(be) ? "did" : /^is$/i.test(be) ? "does" : "do"} ${su} go to `)
    .replace(/\b(am|is|are|was|were) going to (?=\p{Lu}\p{Ll})/gu, (m0, be) => ({ am: "go", are: "go", is: "goes" }[be] || "went") + " to ");
  // Who saw Biret? = kysysana on tekijä ja nimi objekti; Who did Biret see? toisin päin
  ENL_WHO = /^\s*who (?!do\b|does\b|did\b|is\b|are\b|was\b|were\b)/i.test(s);
  // at 9 o'clock = klokka 9 (oli "diimmu diibmu 9"; B170-021)
  s = s.replace(/\b(?:(?:at|xxklokka) )?(\d{1,2}(?:[.:]\d{2})?) o'clock\b/gi, (m0, h, off, all) => (/\b(?:it|time|clock) (?:is|was) $/i.test(all.slice(0, off)) ? m0 : `xxklokka ${h}`));
  // until 10 o'clock = diibmu 10 rádjái, from 8 to 10, until Monday = vuossárgga rádjái, moved to Monday = vuossárgii, until he came = dassážii go (25.12.)
  { const N = "(\\d{1,2}(?:[.:]\\d{2})?)", E = "(?=\\s*(?:[.,;!?]|$|(?:every|on|in|and|today|tomorrow|each)\\b))", D = "(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\\b";
    const wd = { M: "mandag", Tu: "tirsdag", W: "onsdag", Th: "torsdag", F: "fredag", Sa: "lørdag", Su: "søndag" }, w = (d) => wd[d.slice(0, 2)] || wd[d[0]];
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
  s = s.replace(/\b(know|knows|knew|known)(?= (him|her|me|them|us|you)\b(?! (are|is|was|were|will|can|have|has|had|do|did|would|should|must)\b))/gi, (m0) => ({ know: "recognise", knows: "recognises", knew: "recognised", known: "recognised" })[m0.toLowerCase()]);  // Do you know him = Dovdatgo don su
  s = s.replace(/\b(said|told \S+|thought|knew|promised|hoped|believed)( that)? (i|you|he|she|it|we|they) would (?!like\b)/gi, "$1$2 $3 will ");
  // If I had money, I would have bought a car = … de mun livččen oastán biilla (mennyt konditionaali kuten norjan
  // hadde jeg kjøpt; yötesti 11.12.)
  if (/\b(if|unless)\b/i.test(s)) s = s.replace(/\bwould( not)? have (?=[a-z]+\b)/gi, (m0, neg) => `had${neg || ""} `);  // She said that she would come = boahtá
  // Give me the knife = Give the knife to me = Atte niibbi munnje
  s = s.replace(/\b(give|gives|gave|giving|bring|brings|brought|bringing|tell|tells|told|telling|show|shows|showed|showing|send|sends|sent|sending|buy|buys|bought|teach|teaches|taught|hand|hands|handed|pass|lend|lends|lent|read|offer|offers|offered) (me|him|her|us|them)\b (?!(?:that|about|if|what|how|where|when|why|who|to|so|and|but|not)\b)((?:(?! (?:when|because|that|if|before|after|who|which|while|and|but|so)\b)[^,.;:!?])+)/gi, "$1 $3 to $2");
  s = s.replace(/\b(tell|tells|told|telling) (me|him|her|us|them) (that|about)\b/gi, "$1 to $2 $3").replace(/\b(listen|listens|listened|listening) to\b/gi, "$1");  // told him that = muitalii sutnje ahte; listen to me = guldal mu
  s = s.replace(/^(\s*)be (\w+)(?=\s*[.!]?\s*$)/i, "$1xxnvær $2");  // Be careful = Leage várrogas
  s = s.replace(/\b(get|gets|got|getting) (dark|cold|warm|late|light|better|worse|tired|hungry|old|older|bigger|colder|warmer|darker)\b/gi, (m0, v, a) => ({ get: "become", gets: "becomes", got: "became", getting: "becoming" })[v.toLowerCase()] + " " + a);  // It's getting dark = Šaddá seavdnjat
  s = s.replace(/\b(come|comes|came|coming|go|goes|went|going) in(?=\s*[.!?]?\s*$)/gi, "$1 xxninn");  // May I come in = boahtit sisa
  s = s.replace(/\bsome (water|coffee|tea|milk|bread|food|meat|fish|money|time|snow|wood|sugar|salt|butter|soup|juice|help|rest|sleep|air)\b/gi, "xxlitt $1");  // some water = veaháš čázi
  s = s.replace(/\b(leave|leaves|left|leaving) ((?:a|an|the|my|your|his|her|our|their) \w+|it|them|something) (?=(?:in|on|at|behind|with)\b)/gi, (m0, v, o) => ({ leave: "abandon", leaves: "abandons", left: "abandoned", leaving: "abandoning" })[v.toLowerCase()] + " " + o + " ");  // I left a bag in the car = guđđen
  s = s.replace(/\b(have|has) got to\b/gi, "must").replace(/\b(get|gets|got) (home|here|there)\b/gi, (m0, v, w) => ({ get: "come", gets: "comes", got: "came" })[v.toLowerCase()] + " " + w);
  s = s.replace(/(\d),(\d{3})\b/g, "$1 $2").replace(/\b((?:\d[\d ]*|a|an|one|two|three|four|five|six|seven|eight|nine|ten|many|a few|several) (?:years?|days?|weeks?|months?|hours?|minutes?)) ago\b/gi, "xxnfor $1 xxnsiden");  // ten years ago = logi jagi áigi
  // Suunnat: turn left = jorgal gurutbeallái, on the right = olgešbealde
  s = s.replace(/\b(turn|turns|turned|go|goes|went|drive|drives|drove|walk|walks|walked) (left|right)\b/gi, (m0, v, d) => `${v} xxsme${/left/i.test(d) ? "gurut" : "olgeš"}beallái`).replace(/\b(?:on|to) the (left|right)(?: side)?\b/gi, (m0, d) => `xxsme${/left/i.test(d) ? "gurut" : "olgeš"}bealde`);
  s = s.replace(/\bnext to\b/gi, "xxnved xxnsiden xxnav");
  // in five minutes (tuleva) = viđa minuhta geahčen
  if (/\b(will|'ll|going to|shall)\b/i.test(s) || /^\s*(?:i'll|we'll)/i.test(s)) s = s.replace(/\bin (\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty) (minutes?|hours?|days?|weeks?|months?|years?)\b/gi, (m0, n, u) => `xxnom ${n} xxn${({ minute: "minutt", minutes: "minutter", hour: "time", hours: "timer", day: "dag", days: "dager", week: "uke", weeks: "uker", month: "måned", months: "måneder", year: "år", years: "år" })[u.toLowerCase()]}`);
  // Viikonpäivät: on Saturday = lávvardaga, on Saturdays = lávvardagaid (generaattorin muodot)
  // Virkkeen alun On (On Saturdays the library is closed; yötyö 10.12.)
  s = s.replace(/\b(?:[Oo]n )?(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)(s)?\b/g, (m0, d, pl) => {
    const lem = { Monday: "vuossárga", Tuesday: "maŋŋebárga", Wednesday: "gaskavahkku", Thursday: "duorastat", Friday: "bearjadat", Saturday: "lávvordat", Sunday: "sotnabeaivi" }[d];
    let id = null; try { id = all("SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = 'N' LIMIT 1", [lem])[0]?.id; } catch (e) { /* ei taulua */ }
    // Generaattori antaa a-asun (lávvardaga); kaikki suunnat käyttävät o-asua kuten suomesta ja norjasta (käyttäjä 11.12.:
    // molemmat oikein, valitaan o)
    const f = id && nblForm(id, pl ? "Pl+Acc" : "Sg+Acc")?.replace(/^lávvardag/, "lávvordag");
    return f && /^on /i.test(m0) ? "xxsme" + f : m0;
  });
  s = s.replace(/\b(go|goes|went|going|gone) (fishing|hunting|skiing|swimming|berry picking)\b/gi, (m0, v, g) => `${v} to ${({ fishing: "fish", hunting: "hunt", skiing: "ski", swimming: "swim", "berry picking": "pick berries" })[g.toLowerCase()]}`);
  // on the second floor = nuppi etášas (floor = láhtti 'lattia'), out of order = eahpeortnegis, elevator = heis (heaisa); yötyö 10.12.
  { const ORD = { first: 1, "1st": 1, second: 2, "2nd": 2, third: 3, "3rd": 3, fourth: 4, "4th": 4, fifth: 5, "5th": 5 };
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
  s = s.replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/g, (m0, mo, off, all) => m0 === "May" && /^\s*$/.test(all.slice(0, off)) && /^ (?:I|you|he|she|we|they|it)\b/.test(all.slice(off + 3)) ? m0 : "xxn" + ({ January: "januar", February: "februar", March: "mars", April: "april", May: "mai", June: "juni", July: "juli", August: "august", September: "september", October: "oktober", November: "november", December: "desember" })[m0]);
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
  const HOW = { old: "xxngammel", much: "xxnmye", many: "xxnmange", long: "xxnlenge", far: "xxnlangt", big: "xxnstor", often: "xxnofte", tall: "xxnhøy", large: "xxnstor", small: "xxnliten", deep: "xxndyp", high: "xxnhøy", cold: "xxnkaldt", warm: "xxnvarmt" };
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
  s = s.replace(/\b([Ff])ires?\b(?! (?:alarm|brigade|fighter|station|truck|engine)s?\b)/g, (m0, f) => (f === "F" ? "Xxnild" : "xxnild"));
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
      if (((idx.get(key) || []).length || (dd && (dd.se || dd.nb)) || ENL_PREF[key]) && enlCandidates(key, null).length || / bags$/.test(key) && ENL_PREF[key.slice(0, -1)]) { const tail = (seg[n - 1].match(/[,.;:!?]+$/) || [""])[0]; words.splice(i, n, seg.map((x) => x.replace(/[,.;:!?]+$/, "")).join("-") + tail); }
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
    const TN = { year: "år", week: "uke", month: "måned", night: "natt", summer: "sommer", winter: "vinter", spring: "vår", autumn: "høst", fall: "høst", time: "gang", day: "dag", morning: "morgen", evening: "kveld" };
    if (/^(last|next|this|every)$/.test(w) && TN[nx]) { W[k] = keep(w === "last" && nx === "year" ? "xxni" : { last: "xxnforrige", next: "xxnneste", this: "xxndenne", every: "xxnhver" }[w]); W[k + 2] = W[k + 2].replace(/[\p{L}']+/u, w === "last" && nx === "year" ? "xxnfjor" : "xxn" + TN[nx]); continue; }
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
const ENL_RAW_RE = { til: "until|till|to", steng: "clos\\w*|shut", tilbake: "back", lenger: "any ?more|any longer|longer", lenge: "(?:for )?a long time|long", samene: "s[aá]a?mi(?: people)?", mai: "may", forrige: "last", fjor: "last year",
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
      const mon = { januar: "january", februar: "february", mars: "march", april: "april", juni: "june", juli: "july", august: "august", september: "september", oktober: "october", november: "november", desember: "december" }[key];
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
  if (NBL_SRC !== "eng") text = String(text || "").replace(/\bbefore (work|school)(?=\s*(?:[.,;!?]|$))/gi, "before the $1")
    .replace(/^(\s*who )(am|are|is|was|were) (i|you|he|she|we|they) (writing|talking|speaking|giving|sending)( .+)? to(?=\s*\?)/i, (m, a, b, p, v, o) => `${a}${/^w/i.test(b) ? "did" : /^is$/i.test(b) ? "does" : "do"} ${p} ${{ writing: "write", giving: "give" }[v.toLowerCase()] || v.toLowerCase().slice(0, -3)}${o || ""} to`);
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
      .replace(/\b(clos(?:e|es|ed|ing)) ((?:the|a|an|my|your|his|her|our|their|this|that) (?:meeting|account|shop|store|school|border|borders|road|office|factory|restaurant|cafe|case|library|museum|company|business))\b/gi, (m, v, o) => `${{ close: "xxvbstenge", closes: "xxnstenger", closed: "xxnstengte", closing: "closing" }[v.toLowerCase()]} ${o}`)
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
      .replace(/\b(take|takes|took|taking) ((?:the|my|your|his|her|our|their) (?:children|child|kids|kid|son|daughter|dog|mother|father|grandmother|grandfather)|him|her|them|me|us|you) to (school|kindergarten|(?:the |a )?(?:doctor|hospital|dentist|airport|station|shop|town))\b/gi, (m, v, o, p) => `${({ take: "convey", takes: "conveys", took: "conveyed", taking: "conveying" })[v.toLowerCase()]} ${o} to ${/^(school|kindergarten)/i.test(p) ? "the " + p : p}`)
      .replace(/\bmy (tooth|head|stomach|back|leg|arm|foot|ear|throat|knee|hand) hurts\b/i, (m, b) => `I have pain in the ${b}`)
      .replace(/\b(see|saw|seen|hear|heard|help|helped|meet|met|love|loved|know|knew|call|called|miss|missed|visit|visited|remember) you (?=(?:yesterday|today|tomorrow|now|again|soon|tonight|later|there|here|then|last|next|in the|at|on)\b)/gi, (m, v) => (/^see you /i.test(text.trim()) ? m : `${v} xxndeg `))
      .replace(/\b(glad|happy) that (?=(?:i|you|he|she|we|they|it)\b)/gi, "$1 when ")
      .replace(/\b(fly|flies|flew|flying|go|goes|went|going|drive|drives|drove|driving|travel|travels|travelled|travelling|move|moves|moved|moving|walk|walks|walked|ski|skis) (south|north|east|west)\b/gi, (m, v, d) => `${v} xxsme${{ south: "máttás", north: "davás", east: "nuorttas", west: "oarjjás" }[d.toLowerCase()]}`)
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
    const EN_N = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
    const cm = body.match(/^(?:it(?:'s| is) |the time is )(?:(half|a quarter|quarter|five|ten|twenty|twenty-five|twenty five) (past|to) )?(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d{1,2})( o'clock)?$/);
    if (cm && typeof NBL_KELLO === "object" && NBL_KELLO) {
      let h = EN_N[cm[3]] || +cm[3], mm = 0;
      if (cm[1]) { const n = /half/.test(cm[1]) ? 30 : /quarter/.test(cm[1]) ? 15 : cm[1] === "five" ? 5 : cm[1] === "ten" ? 10 : cm[1] === "twenty" ? 20 : 25; if (cm[2] === "past") mm = n; else { mm = 60 - n; h = h === 1 ? 12 : h - 1; } }
      const H = ["", "ett", "to", "tre", "fire", "fem", "seks", "sju", "åtte", "ni", "ti", "elleve", "tolv"], nx = H[h === 12 ? 1 : h + 1], hh = H[h];
      const key = { 0: hh, 5: `fem over ${hh}`, 10: `ti over ${hh}`, 15: `kvart over ${hh}`, 20: `ti på halv ${nx}`, 25: `fem på halv ${nx}`, 30: `halv ${nx}`, 35: `fem over halv ${nx}`, 40: `ti over halv ${nx}`, 45: `kvart på ${nx}`, 50: `ti på ${nx}`, 55: `fem på ${nx}` }[mm];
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
const SEN_PRON = { mun: ["I", "Sg1"], mon: ["I", "Sg1"], don: ["you", "Sg2"], son: ["he", "Sg3"], mii: ["we", "Pl1"], dii: ["you", "Pl2"], sii: ["they", "Pl3"], moai: ["we", "Du1"], doai: ["you", "Du2"], soai: ["they", "Du3"] };
const SEN_GEN = { mu: ["my", "me"], du: ["your", "you"], su: ["his", "him"], min: ["our", "us"], din: ["your", "you"], sin: ["their", "them"], munno: ["our", "us"], dudno: ["your", "you"], sudno: ["their", "them"] };
const SEN_ILL = { munnje: "to me", dutnje: "to you", sutnje: "to him", midjiide: "to us", didjiide: "to you", sidjiide: "to them", munnuide: "to us", dudnuide: "to you", sudnuide: "to them" };
const SEN_LOC = { mus: "Sg1", dus: "Sg2", sus: "Sg3", mis: "Pl1", dis: "Pl2", sis: "Pl3", munnos: "Du1", dudnos: "Du2", sudnos: "Du3" };
const SEN_SUBJ = { Sg1: "I", Sg2: "you", Sg3: "he", Pl1: "we", Pl2: "you", Pl3: "they", Du1: "we", Du2: "you", Du3: "they" };
const SEN_NEG = { in: "Sg1", it: "Sg2", ii: "Sg3", eat: "Pl1", ehpet: "Pl2", eai: "Pl3", ean: "Du1", eahppi: "Du2", eaba: "Du3" };
const SEN_LEAT = new Set(["lea", "leat", "lei", "ledje", "leaba", "leigga", "lean", "ledjen", "ledjet", "leimmet", "leidde", "lehpet", "leahkit"]);
const SEN_MOTION = new Set(["mannat", "boahtit", "vuolgit", "máhccat", "fitnat", "viehkat", "ruohttat", "mátkkoštit", "johtit"]);
const SEN_PHRASE = { "várut beatnagis": "Beware of the dog", "várut beanagis": "Beware of the dog", "makkár dálki lea odne": "What is the weather like today", "makkár dálki lea": "What is the weather like", "makkár dálki lei ikte": "What was the weather like yesterday", "juo": "Yes", "ii": "No", "juoba": "Yes", "movt manná": "How is it going", "galle jagi don leat": "How old are you", "galle jagi son lea": "How old is he/she", "galle jagi dii lehpet": "How old are you", "galle jagi sii leat": "How old are they", "galle jagi don ledjet": "How old were you", "galle jagi son lei": "How old was he/she", "galle jagi sii ledje": "How old were they", "galle jagi mun lean": "How old am I", "oaččut go veahkehit mu": "Can you help me", "oaččut go don veahkehit mu": "Can you help me", "man ollu dat máksá": "How much does it cost", "man ollu dát máksá": "How much does this cost", "man ollu dat mávssii": "How much did it cost", "giitu hui ollu": "Thank you very much", "giitu ollu": "Thank you very much", "mo manná": "How is it going", "oaidnaleapmái": "See you", "oaidnaleapmai": "See you", "giitu": "Thanks", "ollu giitu": "Thank you very much", "giitu eatnat": "Thank you very much", "giittos eatnat": "Thank you very much", "bures boahtin": "Welcome", "buorre beaivi": "Good day", "giitu veahkis": "Thanks for the help", "giittus veahkis": "Thanks for the help", "buorre iđit": "Good morning", "buorre eahket": "Good evening", "buorre idja": "Good night", "ii leat heahti": "No worries", "galle diibmu lea": "What time is it", "ollugo diibmu lea": "What time is it", "gallego diibmu lea": "What time is it", "ollu lea diibmu": "What time is it", "man ollu diibmu lea": "What time is it", "maid don dagat": "What are you doing", "mii dáhpáhuvai": "What happened", "leage buorre": "You are welcome", "leage nu buorre": "Please" };
// Man boaris + pronomini + leat = How old are you? (yötyö 10.12.)
for (const [p, e] of [["mun", "am I"], ["mon", "am I"], ["don", "are you"], ["son", "is he"], ["mii", "are we"], ["dii", "are you"], ["sii", "are they"]])
  for (const v of ["lean", "leat", "lea"]) SEN_PHRASE[`man boaris ${p} ${v}`] = `How old ${e}`;
for (const [p, e] of [["mu", "my"], ["du", "your"], ["su", "his"], ["min", "our"], ["din", "your"], ["sin", "their"]]) SEN_PHRASE[`mii ${p} namma lea`] = `What is ${e} name`;
// Mo/Movt + duinna/dutnje + manná = How are you doing? (yötyö 09.12.)
for (const [p, e] of [["muinna", "am I"], ["munnje", "am I"], ["duinna", "are you"], ["dutnje", "are you"], ["suinna", "is he"], ["sutnje", "is he"], ["minguin", "are we"], ["dinguin", "are you"], ["singuin", "are they"], ["sudnuin", "are they"], ["dudnuin", "are you"]])
  for (const m of ["mo", "movt"]) SEN_PHRASE[`${m} ${p} manná`] = `How ${e} doing`;
const SEN_MODAL = { máhttit: ["can", "could"], sáhttit: ["can", "could"], fertet: ["must", "had to"], galgat: ["should", "should"], berret: ["should", "should"], áigut: ["will", "would"] };
const SEN_CACHE = new Map();
function senTags(tok) {
  // Alkaa tehdä -johdos (borragođii): aikamuoto ja persoona álgit-verbin samasta muodosta (app.js sentInchoative)
  if (tok.inchAlg) tok = { ...tok, word: tok.inchAlg, clean: tok.inchAlg, lemma: "álgit" };
  const surf = String(tok.word || tok.clean || "").toLowerCase().replace(/(go|ge|son|han)$/, (m) => m).replace(/^stuorra$/, "stuora");
  const key = `${tok.lemma || ""}\u0000${surf}\u0000${tok.tg || ""}`;
  if (SEN_CACHE.has(key)) return SEN_CACHE.get(key);
  const res = (() => {
    const q = (s) => { try { return tok.lemma ? all("SELECT t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id JOIN dictionary d ON d.id = p.word_id WHERE d.sme_lemma = ? AND p.surface = ?", [tok.lemma, s]).map((r) => r.tag)
      : all("SELECT t.tag FROM paradigms p JOIN tags t ON t.id = p.tag_id WHERE p.surface = ? LIMIT 8", [s]).map((r) => r.tag); } catch (e) { return []; } };
    let tags = q(surf), clit = "";
    if (!tags.length) tags = q(surf.charAt(0).toUpperCase() + surf.slice(1));  // paikannimet isolla (Guovdageainnus)
    if (!tags.length && /(go|ge)$/.test(surf)) { tags = q(surf.slice(0, -2)); if (tags.length) clit = "go"; }
    if (!tags.length && tok.lemma && typeof smeVariantTags === "function") tags = smeVariantTags(surf, 0, tok.lemma);
    let pos = ""; if (tok.lemma) { try { pos = (all("SELECT pos FROM dictionary WHERE sme_lemma = ? LIMIT 1", [tok.lemma])[0] || {}).pos || ""; } catch (e) { /* vanha */ } }
    // Lausejäsentimen valinta (lauseet-tagi.js): sija, luku tai persoona rajataan siihen
    const m = tok.tg && /^(N|A|V|L|M)\.(.+)$/.exec(tok.tg), cn = m && m[2].split(".");
    if (m && tags.length > 1) {
      const f = /^[NAM]$/.test(m[1]) ? tags.filter((x) => m[2] === "Attr" ? /Attr$/.test(x) : m[2] === "Ess" ? /Ess$/.test(x) : x.includes(cn[0]) && (x.endsWith(cn[1]) || /^(Gen|Acc)$/.test(cn[1]) && /(Gen|Acc)$/.test(x)))
        : m[2] === "PrfPrc" ? tags.filter((x) => x === m[2]) : [];
      if (f.length) tags = f;
    }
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
  if (tense === "PrfPrc") return (ENL_PPART[w] || senPast(w)) + r;
  return (person === "Sg3" ? sen3sg(w) : w) + r;
}
const SEN_NO_PL = /^((every|some|any|no)(one|body|thing)|nothing|who|what|which|whom|whose|he|she|it|they|we|you|i|me|him|her|us|them|this|that|these|those|all|both|each|none)$/i;
const senPlural = (g) => { if (SEN_NO_PL.test(String(g).trim()) || /ly$/.test(String(g).trim())) return g; const [w, ...r] = String(g).split(" "); const last = r.length ? r.pop() : w; const pl = ({ man: "men", woman: "women", child: "children", person: "people", foot: "feet", tooth: "teeth", mouse: "mice", goose: "geese", reindeer: "reindeer", sheep: "sheep", fish: "fish", knife: "knives", wife: "wives", wolf: "wolves", life: "lives", leaf: "leaves" })[last] || (/(s|sh|ch|x|z)$/.test(last) ? last + "es" : /[^aeiou]y$/.test(last) ? last.slice(0, -1) + "ies" : last + "s"); return r.length || w !== last ? [w, ...r, pl].join(" ") : pl; };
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
// Tekijä verbin jälkeen (25.12.2026): Gos orrot du váhnemat? = Where do your parents live? / Hvor bor foreldrene dine? (oli
// Where do they live your parents? / Hvor bor de foreldrene dine?); Odne bohtet mu váhnemat = Today my parents come / I dag
// kommer foreldrene mine. Tekijän ja verbin kertoo jäsennin (lauseet-tagi.js: tg); ilman sitä ei muuteta mitään.
function sentInvert(T, words, lang) {
  if (!/^(eng|nob)$/.test(lang) || words.length !== T.length) return words;
  const w = (t) => String(t?.clean || "").toLowerCase(), en = lang === "eng", out = words.map((x) => [...x]), g = (k) => String(out[k][0] || "");
  const Q = /^(gos|goas|maid|manne|mo|gosa)$/, ADV = /^(doppe|dáppe|dieppe|duoppe|dál|odne|ikte|ihttin|dasto|dalle|diibmá|dovle|dávjá|muhtumin)$/;
  for (let a = 0; a < T.length; a++) {
    if (a && !/[.!?]/.test(T[a - 1].punct || "")) continue;
    let e = a; while (e < T.length - 1 && !T[e].punct) e++;
    const i = a + 1, V = /^([VL])\.(Prs|Prt)\.(Sg|Pl)3$/.exec(T[i]?.tg || ""), q = Q.test(w(T[a]));
    // Ikte leimmet mii doppe = Yesterday we were there / I går var vi der (oli we were we, var vi vi)
    if (/^[VL]\./.test(T[i]?.tg || "") && i < e && /^(mun|don|moai|doai|mii|dii)$/.test(w(T[i + 1])) && !T[i].swapPrev && !T[i + 1].swapPrev && !T[i + 1].moveBefore) {
      const pr = g(i + 1).toLowerCase().replace(/ (to|two)$/, ""), v = g(i).split(" "), k = v.findIndex((x) => x.toLowerCase() === pr);
      if (pr && k >= 0 && k < 2 && v.length > 1) { if (en) out[i + 1][0] = ""; else out[i][0] = v.filter((x, j) => j !== k).join(" "); }
      continue;
    }
    if (!V || i >= e || !q && !ADV.test(w(T[a])) && !/^N\.(Sg|Pl)\.Loc$/.test(T[a].tg || "")) continue;
    let h = i + 1, num = false; if (T[h]?.name && h < e && /^N\.(Sg|Pl)\.Nom$/.test(T[h + 1].tg || "")) h++;  // Máreha viessu
     while (h < e && /^(PP\.Gen|PD\..*|A\.Attr|M\..*|N\.(Sg|Pl)\.Gen)$/.test(T[h].tg || "")) { if (/^M\./.test(T[h].tg)) num = true; h++; }
    const N = h === i + 1 && /^(son|sii|soai)$/.test(w(T[h])) ? [0, w(T[h]) === "son" ? "Sg" : "Pl"] : T[h]?.name && h === i + 1 ? [0, "Sg"] : /^N\.(Sg|Pl)\.Nom$/.exec(T[h]?.tg || ""); if (!N) continue;
    // du eadni ja áhčči: koko luettelo on tekijä; pilkkuluettelossa verbi jää paikalleen
    let co = false; if (/^(ja|dahje)$/.test(w(T[h + 1])) && h < e) { let k = h + 2; while (k < e && T[k]?.tg === "PP.Gen") k++; if (/^N\.(Sg|Pl)\.Nom$/.test(T[k]?.tg || "") || T[k]?.name) { h = k; co = true; } }
    const list = T[h].punct === ",";
    if (!(N[1] === V[3] || (num || co || list) && V[3] === "Pl")) continue;
    if (T.slice(a, h + 1).some((t) => t.choice || t.fixed || t.swapPrev || t.moveBefore || t.ppBefore)) continue;
    const own = /^PP\./.test(T[i + 1].tg || "") || q && /^PD\./.test(T[i + 1].tg || "") || !!T[i + 1].name, prt = V[2] === "Prt", be = V[1] === "L", v0 = g(i);
    if (!en) {
      const P = "de|man|han\\/hun|han|hun|vi|dere", v = v0.replace(new RegExp(`^(?:${own ? P + "|det" : P}) (?=\\S)|(?<=^\\S+) (?:${own ? P + "|det" : P})(?= |$)`), "");
      if (v !== v0) out[i][0] = v; continue;
    }
    // Olla: Gos leat du váhnemat = Where are your parents; perfekti ja omistus (has) jätetään ennalleen
    if (be) {
      if (!own) continue;
      const all1 = `${g(a)} ${v0}`.trim(), rest = T.slice(h + 1, e + 1), pl = V[3] === "Pl";
      const pf = q && /^(.*?) (?:have|has|had)(?: (?:you|they|he|she|it|we))?$/i.exec(all1);  // Goas leat du váhnemat boahtán = When have your parents come
      if (pf) { out[a][0] = pf[1]; out[i][0] = prt ? "had" : pl ? "have" : "has"; continue; }
      if (rest.some((t) => /^V\./.test(t.tg || ""))) continue;
      const m = /^(.+?) (?:(?:there|you|they|he|she|it|we) )?(?:are|is|was|were)(?: (?:you|they|he|she|it|we))?$/i.exec(all1); if (!m) continue;
      const b = prt ? (pl ? "were" : "was") : pl ? "are" : "is"; out[a][0] = m[1]; out[i][0] = b;
      if (!q && !/^(doppe|dáppe|dieppe|duoppe)$/.test(w(T[a])) && !/^N\./.test(T[a].tg || "")) { const np = out.slice(i + 1, h + 1).map((x) => x[0]).filter(Boolean).join(" "); if (np) { for (let k = i + 1; k <= h; k++) out[k][0] = ""; out[i][0] = np; out[h][0] = b; } }  // Now my mother is at home
      continue;
    }
    let v = v0.replace(/^(they|we|you|he\/she|he|she|it|there) (?=\S)/, ""); const pr = v !== v0 ? v0.slice(0, v0.length - v.length - 1) : "";
    if (!v || /[\[(]/.test(v) || /^(the|a|an|my|your|his|her|its|our|their|this|that|these|those) /i.test(v) || /^(has|have|had|is|are|was|were)\b/.test(v)) continue;
    const np = out.slice(i + 1, h + 1).map((x) => x[0]).filter(Boolean).join(" ").replace(/^(The|A|An|My|Your|His|Her|Our|Their|Many|Some)\b/, (x) => x.toLowerCase());
    if (!np || /\[/.test(np)) continue;
    if (list && !q) { out[i][0] = v; continue; }
    if (/^orru|^orro|^oru/.test(w(T[i])) && /^(seem to be|seems to be|seemed to be)$/.test(v)) v = q && prt || !/^seem(s|ed)/.test(v) ? "live" : /^seems/.test(v) ? "lives" : "lived";
    const past = prt && (pr === "we" || pr === "you" || v0 === v && q);  // bohte: sama muoto kuin preesensin me kaksi (we come)
    if (q) {
      if (prt && v === "did") v = "do";
      const m = /^(.*) (do|does|did)$/i.exec(g(a)); if (!m) continue;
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
  const PLACE = { doppe: "there", dakko: "there", dokko: "there", "dáppe": "here", "dákko": "here", "dás": "here" };
  if (words.length !== T.length || T.length < 3 || T.some((t) => t.choice || t.swapPrev || t.moveBefore || t.fixed && !/\S/.test(t.clean || ""))) return words;
  const L = T.findIndex((t) => /^(lea|leat|lei|ledje)$/.test(w(t)) || /juvvo(jedje|t)?$|juvvui$/.test(w(t))); if (L < 0 || L > 2) return words;
  if (T.slice(0, L).some((t) => t.punct || t.name || tag(t).some((g) => /Nom$|^Sg\+Ill/.test(g)) && !PLACE[w(t)] && !/^(dál|odne|ikte|dakko|dákko)$/.test(w(t)))) return words;
  const be = /^(lea|leat|lei|ledje)$/.test(w(T[L])), past = /^(lei|ledje)$/.test(w(T[L])), pasv = be && /(uvvon|ovvon)$/.test(w(T[L + 1]));
  if (!be && !/juvvui$|juvvojedje$/.test(w(T[L]))) return words;
  // Dál leat mánát skuvllas = Now there are children in school (oli Now you are children)
  if (be && !pasv && L === 1 && /^(you|they) (are|were)$/i.test(String(words[L][0] || ""))) {
    const j = T.findIndex((t, k) => k > L && (tag(t).includes("Pl+Nom") || /^(máŋga|guokte|golbma|njeallje|vihtta)$/.test(w(T[k - 1]))) && senTags(t)?.pos === "N"), x = T.slice(L + 1, j);
    if (j > 0 && j <= L + 3 && x.every((t) => !t.punct && !/^(don|dii|sii)$/.test(w(t)) && senTags(t)?.pos !== "V")) words = words.map((y, k) => (k === L ? [y[0].replace(/^(you|they)/i, "there"), y[1]] : y));
  }
  const a = L + 1 + (pasv ? 1 : 0); let e = a; while (e < T.length && !T[e].punct) e++;
  if (e >= T.length || e !== T.length - 1 || e - a > 3 || !/^[.!]+$/.test(T[e].punct)) return words;
  const N = T[e], nt = tag(N), num = T.slice(a, e).some((t) => /^(guokte|golbma|njeallje|vihtta|guhtta|čieža|gávcci|ovcci|logi)$/.test(w(t))), plN = nt.includes("Pl+Nom") && !nt.includes("Sg+Nom") || num;
  if (!nt.some((g) => /^(Sg|Pl)\+Nom$/.test(g)) && !num || nt.some((g) => /^(Ind|Imprt|PrfPrc|Attr)/.test(g)) || T.slice(a, e).some((t) => { const x = senTags(t); return x?.pos === "V" || /^(CC|CS|Po|Pr|Adv)$/.test(x?.pos || "") && !/^(ollu|unnán|eanet|hui)$/.test(w(t)); })) return words;
  if (e === a && senIsAdj(w(N), senTags(N))) return words;  // Dáppe lea čoaskkis = Here it is cold
  const G = T.slice(a, e + 1).map((t, k) => String(words[a + k][0] || "")).filter(Boolean); if (!G.length || G.some((g) => /\[/.test(g))) return words;
  let np = G.join(" ").replace(/^(There|Here)\b/, ""); const own = /^(my|your|his|her|its|our|their|the|this|that|these|those)\b/i.test(np) || !!T[a].name;
  if (/\b(it|he|she|they|we|I|you)\b/.test(np)) return words;
  if (!own && !plN && !/^(a|an|one|some|many|much|a lot|no|more|little|few|another|two|three|four|five|six|seven|eight|nine|ten|\d+)\b/i.test(np) && (!SEN_MASS.test(np.split(" ").pop()) || /(school|church|town|home|bed)$/.test(np))) np = (/^[aeiou]/i.test(np) ? "an " : "a ") + np;
  const pl = plN || /^a lot of \w+s$/.test(np), place = L === 1 && PLACE[w(T[0])], out = words.map((x) => [...x]), put = (k, s) => { out[k] = [s, out[k][1]]; };
  const clear = (from) => { for (let k = from; k <= e; k++) put(k, ""); };
  if (pasv || !be) {
    const v = String(words[be ? L + 1 : L][0] || "").replace(/^(has|have|had) been |^(was|were|is|are) |^to /, "").trim(); if (!v || /^\[/.test(v) || / /.test(v)) return words;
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
  for (let k = 0; k < toks.length; k++) if (/[.!?]/.test(toks[k].punct || "") || k === toks.length - 1) { out.push(...smeEngRealize1(toks.slice(a, k + 1), words.slice(a, k + 1))); a = k + 1; }
  return out.length === words.length ? out : words;
}
// Vertailu- ja yliaste englanniksi (stuorát = bigger, buoret = better, stuorámus = biggest)
const SEN_COMP_IRR = { good: ["better", "best"], bad: ["worse", "worst"], much: ["more", "most"], many: ["more", "most"], little: ["less", "least"], far: ["farther", "farthest"], well: ["better", "best"] };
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
// Objektin artikkeli sanaparien mukaan (satni-eng-ngram): a car / the police / bread; muut sijat the
const SEN_ART_OBJ = (cs, g, prev) => {
  const q = typeof ngramLang !== "undefined" && ngramLang === "eng" ? ngramQ() : null; if (!q || cs !== "Acc" || (typeof window !== "undefined" && window.NO_ENG_MUOTO)) return "the ";
  const w = g.toLowerCase().split(" ")[0], h = String(prev || "").toLowerCase().split(" ").pop(), an = /^[aeiou]/.test(w) ? "an" : "a", U = 4e7;
  const p = (a, b) => { const u = q.uni(a), r = (q.uni(b) + .3) / U; return Math.log((q.bi(a, b) + 6 * r) / (u + 6) + r * .1); };
  if (!q.uni(w)) return "the ";
  const s0 = p(h, w), s1 = q.bi(an, w) / Math.max(8, q.uni(w)) < .03 ? -99 : p(h, an) + p(an, w), s2 = p(h, "the") + p("the", w);
  // Paljas muoto vain, kun sanapari on nähty (eat bread); harvinainen pari ei ole todiste ainesanasta (a letter)
  if (s0 > Math.max(s1, s2 + 1) && q.bi(h, w) > 0) return "";
  return s1 >= s2 || !q.bi("the", w) && !q.bi(an, w) ? an + " " : "the ";
};
const SEN_COLL = { guovttis: "two", golmmas: "three", njealjis: "four", viđas: "five", guđas: "six", čiežas: "seven", gávccis: "eight", ovccis: "nine", logis: "ten" };
const SEN_PO = { birra: "about", vuostá: "against", lusa: "to", lute: "to", guvlui: "towards", "maŋŋá": "after", "maŋis": "after", haga: "without", badjel: "over", vuolde: "under", "čađa": "through", gaskkas: "between", "bálddas": "next to", ovddas: "in front of", duohken: "behind", dihte: "because of", "geažil": "because of", mielde: "along", ovdal: "before", alde: "on", ala: "on" };
const SEN_PO_PRON = { mu: "me", du: "you", su: "him", min: "us", din: "you", sin: "them", munno: "us", dudno: "you", sudno: "them", munnje: "me" };
// Ainesanat ja abstraktit ilman artikkelia (I need help, I don't eat meat, Do you want coffee)
const SEN_MASS = /^(home|school|work|town|church|bed|time|help|meat|coffee|tea|water|milk|bread|food|money|snow|ice|rain|music|love|advice|information|news|weather|study|studies|abuse|sugar|salt|butter|wine|beer|juice|soup|rice|blood|fire|wood|grass|sand|gold|silver|paper|glass|work|homework|luck|peace|health|knowledge|language)$/;
function senIsAdj(surf, inf) {
  if ((inf?.tags || []).some((x) => /^(Attr|Comp|Superl)/.test(x))) return true;
  try { const ps = all("SELECT DISTINCT pos FROM dictionary WHERE sme_lemma = ?", [String(surf || "").toLowerCase()]).map((r) => r.pos); return ps.includes("A") && !ps.includes("N"); } catch (e) { return false; }
}
// Kiinteät rakenteet ennen muuta: goabbat guoimmisteame = from each other, geas lea viessu = who has a house, olles + N = the whole
function senFixed(toks, out, info) {
  const low = (t) => String(t?.clean || "").toLowerCase(), put = (i, x) => { out[i][0] = x; info[i] = null; toks[i] = { ...toks[i], unknown: false, fixed: true, senKeep: true }; };
  toks.forEach((t, i) => {
    const w = low(t), p = low(toks[i - 1]);
    // dakko bokte = through this, dakko bokte ahte = by the fact that, dákko bokte = hereby (ihmisten käännökset norjaksi:
    // gjennom dette / ved at / herved); bokte ei ole herättää-verbi
    if (/^d[aá]kko$/.test(w) && low(toks[i + 1]) === "bokte" && !t.fixed && !/[.,;:!?]/.test(t.punct || "")) {
      const a = w === "dakko" && low(toks[i + 2]) === "ahte" && !/[.;:!?]/.test(toks[i + 1].punct || ""), g = w === "dákko" ? "hereby" : a ? "by the fact that" : "through this";
      put(i, i ? g : g.charAt(0).toUpperCase() + g.slice(1)); put(i + 1, ""); if (a) put(i + 2, ""); return;
    }
    // geas lea X, mas lea X = who/that has X (omistus relatiivilauseessa)
    const nx = low(toks[i + 1]), nn = toks[i + 2];
    if (i > 0 && !t.fixed && /^(geas|geain|mas|main)$/.test(w) && /^(lea|leat|lei|ledje)$/.test(nx) && nn && /^(N|A|M)\..*(Nom|Attr)/.test(nn.tg || "") && !/[.,;!?]/.test(toks[i + 1].punct || "")) {
      const pl = /^(geain|main)$/.test(w), pt = /^(lei|ledje)$/.test(nx), human = /^gea/.test(w);
      put(i, human ? "who" : "that"); put(i + 1, pt ? "had" : pl ? "have" : "has"); return;
    }
    if (/^(olles|oppa)$/.test(w) && !t.fixed && /^N\.Sg/.test(toks[i + 1]?.tg || "") && /^whole$/i.test(String(out[i][0] || ""))) { out[i][0] = "the whole"; }
    if (i > 0 && !t.fixed && /^gu(o?immi?|o?ibm)[iá]?/.test(w) && /^(goabbat|guhtet|guhtege|guđet|goabbatge)$/.test(p)) {
      put(i - 1, ""); put(i, (/guin$|^gu(o)?immiin/.test(w) ? "with " : /ist/.test(w) ? "from " : /^guo?ibm/.test(w) ? "to " : "") + "each other");
    }
  });
}
const SEN_COMMON = { stoahkat: ["^to be noisy", "to play"], buohcci: ["^(the |a )?patient$", "sick"] };
function smeEngRealize1(toks, words) {
  words = words.map((x) => [...x]);
  toks = toks.map((t, k) => { if (!(t.unknown && !t.lemma && !t.name) || !/^\[/.test(String(words[k][0] || ""))) return t; const r = senLemmaOf(t.clean); if (!r) return t; words[k][0] = r.gloss; return { ...t, lemma: r.lemma, unknown: false }; });
  const out = words.map((x) => [...x]), info = toks.map((t) => { const sf = String(t.clean || "").toLowerCase(); if ((t.punct && !t.clean) || t.fixed || (t.name && typeof sentNameCase === "function" && sentNameCase(t))) return null; if ((t.unknown || (t.name && !t.lemma)) && !(t.unknown && t.lemma) && !(SEN_NEG[sf] !== undefined || SEN_PRON[sf] || SEN_GEN[sf] || SEN_LOC[sf] || /^(go|gal|de|das|dás|dan|dat|dát|dán|diet|dien|duot|daid|dáid|ieš|ieža|maid|(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai)ge)$/.test(sf))) return null; return senTags(t); });
  const tagOf = (i, re) => (info[i]?.tags || []).find((x) => re.test(x));
  if (!(typeof window !== "undefined" && window.NO_ENG_MUOTO)) senFixed(toks, out, info);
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
      out.forEach((x, k) => { x[0] = ""; }); out[0][0] = "Where " + ({ Sg1: "am I", Sg3: "is he", Pl1: "are we", Pl3: "are they", Du1: "are we", Du3: "are they" }[p] || "are you") + " from"; return out; }
  }
  for (let i = 0; i < toks.length; i++) {
    const inf = info[i]; if (!inf) continue;
    const lem = toks[i].lemma || "", n = nextC(i), ni = n >= 0 ? info[n] : null, g0 = String(out[i][0] || "");
    const adjEss = ni && (ni.pos === "A" || (ni.tags || []).some((g) => /(^|\+)Ess$/.test(g)) || /^dego$/i.test(String(toks[n].clean || "")));
    const fin = (inf.tags || []).some((g) => /^Ind\+(Prs|Prt)\+/.test(g));
    // Tavallisin merkitys ensin (mánát stohket = the children play, ei "are noisy"; buohcci = sick, ei "patient"; 25.12.)
    { const cm = SEN_COMMON[lem || inf.surf || ""]; if (cm && !toks[i].choice && !/^buohccit$/i.test(toks[i].clean || "") && new RegExp(cm[0]).test(g0)) out[i][0] = cm[1]; }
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
    if (SEN_PO[s] && i > 0 && !sentPoConj(toks, i) && !(nxt >= 0 && /^(ovdal|maŋŋá|maŋŋel|badjel|čađa|birra)$/.test(s) && (info[nxt]?.tags || []).some((x) => /^(Sg|Pl)\+Gen$/.test(x)))) {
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
    const DEM = { dát: "this", dán: "this", dat: i === 0 ? "that" : "it", dan: "it", diet: "that", dien: "that", duot: "that", duon: "that", dáid: "these", daid: "them", dáin: "these", dain: "those" };
    if (DEM[s] !== undefined) { const nN = nxt >= 0 && (info[nxt]?.tags || []).some((x) => /^(Sg|Pl)\+/.test(x)) && info[nxt]?.pos === "N"; out[i][0] = nN && s === "dan" ? "that" : nN && s === "dat" ? "that" : DEM[s]; if (i === 0) subjSeen = true; continue; }
    if (s === "ieš" || s === "ieža") { out[i][0] = ({ Sg1: "myself", Sg2: "yourself", Pl1: "ourselves", Pl2: "yourselves", Pl3: "themselves" })[subjPerson] || "himself"; continue; }
    if (s === "maid" && i === 0 && isQ) { out[i][0] = "what"; continue; }
    // Relatiivinen maid substantiivin jälkeen (Gávdnen gahpira maid ledjen láhppán = I found the cap that I had lost; yötyö 09.12.)
    if (s === "maid" && i > 1 && ["N", ""].includes(info[i - 1]?.pos ?? "x") && (info[i - 1].tags || []).some((g) => /^(Sg|Pl)\+(Nom|Acc|Gen)$/.test(g))) {
      const fin = (x) => x?.pos === "V" && (x.tags || []).some((g) => /(Sg|Du|Pl)[123]$/.test(g));
      const pron = (x) => x && x.pos !== "V" && (x.tags || []).includes("Nom") && !(x.tags || []).some((g) => /^(Sg|Pl)\+/.test(g));
      const before = info.slice(0, i - 1).some(fin), after = fin(info[i + 1]) || pron(info[i + 1]) && fin(info[i + 2]);
      if (before && after && !toks.slice(0, i).some((t) => /[,;:]/.test(t.punct || ""))) {
        // Pudonnut subjekti verbin persoonasta (ledjen = I had)
        const per = fin(info[i + 1]) ? ((info[i + 1].tags || []).join(" ").match(/(Sg1|Sg2|Du1|Du2|Pl1|Pl2|Pl3)\b/) || [])[1] : null;
        out[i][0] = "that" + (per ? " " + { Sg1: "I", Sg2: "you", Du1: "we", Du2: "you", Pl1: "we", Pl2: "you", Pl3: "they" }[per] : "");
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
      const own = { mu: "mine", du: "yours", su: "his", min: "ours", din: "yours", sin: "theirs", munno: "ours", dudno: "yours", sudno: "theirs" }[s];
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
      if (!art && i > 0 && num === "Sg" && inf.pos === "N" && !detBefore && !/^\p{Lu}/u.test(g) && /^(Acc|Ill|Loc|Com)$/.test(cs) && (!SEN_MASS.test(g) || cs === "Acc" && /^(school|town|church|bed)$/.test(g)) && !/\b(last|next|whole|such|no|any|what|which|whose|each|hundred|thousand)$/i.test(prevW) && !/ /.test(g)) g = SEN_ART_OBJ(cs, g, prevW) + g;
      // Adjektiivimäärite objektin edellä: artikkeli sen eteen (I saw a big dog, ennen "I saw big dog")
      else if (!art && i > 1 && num === "Sg" && cs === "Acc" && inf.pos === "N" && /^A\.Attr$/.test(toks[i - 1].tg || "") && !/^\p{Lu}/u.test(g) && /^[a-z]+$/.test(prevW) && !/^(my|your|his|her|our|their|the|a|an|this|that|these|those|its|many|all|every|some|much|more|most|other|another|same|such|no|any|last|next|whole|few|several|two|three|both|each|little)$/.test(prevW)
        && !/\b(my|your|his|her|our|their|the|a|an|this|that|these|those|its|some|any|no|two|three|four|five|six|one|every|each|[a-z]+'s)$/i.test(String(out[i - 2][0] || "")) && !/^(M|N\.Sg\.Gen|PP\.Gen)/.test(toks[i - 2].tg || "")) {
        const o = SEN_MASS.test(g) && !/^(school|town|church|bed)$/.test(g) ? "" : SEN_ART_OBJ("Acc", g, out[i - 2][0]) === "" ? "" : /^[aeiou]/.test(prevW) ? "an " : "a "; out[i - 1][0] = o + out[i - 1][0];
      }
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
  const ADVL = { fas: "again", deike: "here", dohko: "there", diehke: "there", ruoktot: "home", ruovttoluotta: "back" };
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
    const ordEn = { vuosttaš: "first", nubbi: "second", nuppi: "second", goalmmát: "third", njealját: "fourth", viđát: "fifth", guđát: "sixth", čihččet: "seventh", gávccát: "eighth", ovccát: "ninth", logát: "tenth" }[String(toks[i].clean || "").toLowerCase()];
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
    const STA = { váiban: "tired", nelgon: "hungry", goikkehan: "thirsty" };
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
    const EXP = { munnje: ["I", "am", "was"], dutnje: ["you", "are", "were"], sutnje: ["he/she", "is", "was"], midjiide: ["we", "are", "were"], didjiide: ["you", "are", "were"], sidjiide: ["they", "are", "were"] };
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
      const l2 = ws2.map((k) => String(toks[k].clean).toLowerCase()), PP = { mus: ["I", "do"], dus: ["you", "do"], sus: ["he/she", "does"], mis: ["we", "do"], dis: ["you", "do"], sis: ["they", "do"] };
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
    const ADV_NOT_ESS = { olgun: "outside", guhkkin: "far away" };
    if (/^as \S/.test(cw) && ADV_NOT_ESS[lw]) out[i][0] = ADV_NOT_ESS[lw];
    // Vuodenaika-adverbi lopussa (Mii mannat mearragáddái geassit = … in summer; ei "pull"; yötyö 10.12.)
    if (/^(geassit|čakčat|giđđat)$/.test(lw) && (i === toks.length - 1 || /[,.;:!?]/.test(toks[i].punct || "")) && toks.slice(0, i).some((x) => (senTags(x)?.tags || []).some((g) => /^Ind\+/.test(g)))) out[i][0] = { geassit: "in summer", čakčat: "in autumn", giđđat: "in spring" }[lw];
    // mannan + ajan substantiivi = last (mannan vahkku = last week; ei "to go week")
    if (lw === "mannan" && /^(vahkku|jagi|jahki|mánu|mánnu|geasi|dálvvi|čavčča|giđa|vahku|eahkeda|ija)$/.test(String(toks[i + 1]?.clean || "").toLowerCase())) { out[i][0] = "last"; out[i + 1][0] = String(out[i + 1][0] || "").replace(/^(a|an|the) /, ""); }
    // álgit + infinitiivi = begin to (Mun álggán bargat = I begin to work)
    if ((senTags(toks[i])?.tags || []).includes("Inf") && /^(álgit|álggán|álggát|álgá|álgiba|álgit|álgibehtet|álget|álggii|álgen|álget|álggiimet)$/i.test(String(toks[i - 1]?.clean || "")) && !/^to /.test(cw) && /^\p{Ll}/u.test(cw)) out[i][0] = "to " + cw;
    // bargat ilman objektia = work (Áhčči lea bargamin = … is working, Son bargá skuvllas = … works at school; ei "do"; yötyö 10.12.)
    const bgSlot = /^(bargat|bargamin|bargá|barggan|bargan|barge|bargga|bargui|barggai|bargen|bargiimet)$/.test(lw) ? [i, i - 1, i - 2].find((k) => k >= 0 && /\b(do|does|did|doing|done)\b/.test(String(out[k][0] || ""))) : undefined;
    if (bgSlot !== undefined) {
      const cw = String(out[bgSlot][0] || "");
      const objIdx = toks.findIndex((x, k) => k > i && k <= i + 3 && !(x.punct && !x.clean) && (senTags(x)?.tags || []).some((g) => /\+Acc$/.test(g)) && !(senTags(x)?.tags || []).some((g) => /\+(Loc|Ill|Nom)$/.test(g)));
      if (objIdx < 0 && !/[?]/.test(toks.map((x) => x.punct || "").join("")) ) out[bgSlot][0] = cw.replace(/\b(do|does|did|doing|done)\b/, (m) => ({ do: "work", does: "works", did: "worked", doing: "working", done: "worked" })[m]);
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
    const be = (k) => /^(lean|leat|lea|leaba|letne|leahppi|ledjen|ledjet|lei|leimmet|leiddet|ledje)(go)?$/.test(String(toks[k]?.clean || "").toLowerCase()), tgs = (k) => senTags(toks[k])?.tags || [];
    let objAt = 0, placeIng = false, askIng = false;
    // Paikka tai kysymyksen tekijä välissä: Mánát leat olgun stoahkamin = are outside playing, Leat go don girjji lohkamin? = Are you reading a book?
    if (tgs(i).includes("Actio+Ess") && !be(i - 1)) {
      let b = i - 1; while (b >= 0 && b > i - 7 && !be(b) && !/[,.;:!?]/.test(toks[b].punct || "")) b--;
      if (b >= 0 && be(b)) {
        const lo = (k) => String(toks[k]?.clean || "").toLowerCase(); let k = b + 1, q = false;
        if (lo(k) === "go") { k++; q = true; } if (/go$/.test(lo(b))) q = true; askIng = q;
        if (q && /^(mun|mon|don|son|mii|dii|sii|moai|doai|soai)$/.test(lo(k))) k++;
        const mid = []; for (let z = k; z < i; z++) mid.push(z);
        const place = (z) => /^(olgun|dáppe|doppe|dieppe|ruovttus|dál|odne|juo|ain|velá)$/.test(lo(z)) || tgs(z).some((g) => /^(Sg|Pl)\+Loc$/.test(g)) || info[z]?.pos === "Pron" && tgs(z).some((g) => /Gen$/.test(g)) && z + 1 < i && tgs(z + 1).some((g) => /Loc$/.test(g));
        if (mid.every(place)) placeIng = mid.length > 0 || q;
        else if (q && mid.length && info[i - 1]?.pos === "N" && tgs(i - 1).some((g) => /^(Sg|Pl)\+(Acc|Gen)$/.test(g)) && mid.slice(0, -1).every((z) => ["A", "Pron", "Num"].includes(info[z]?.pos))) objAt = k;
      }
    }
    if (!objAt && !placeIng && tgs(i).includes("Actio+Ess") && !be(i - 1)) for (let k = i - 1; k > 0 && k >= i - 3 && !/[,.;:!?]/.test(toks[k].punct || ""); k--) {
      if (be(k)) { if (k < i - 1 && String(out[i - 1][0] || "")) objAt = k + 1; break; }
      if (!(k === i - 1 ? info[k]?.pos === "N" && tgs(k).some((g) => /^(Sg|Pl)\+(Acc|Gen)$/.test(g)) : ["A", "Pron", "Num"].includes(info[k]?.pos) && !tgs(k).some((g) => /\+(Loc|Ill|Com)$/.test(g) && !/Pl\+Loc/.test(g)))) break;
    }
    if (objAt || placeIng || tgs(i).includes("Actio+Ess") && be(i - (/^(juo|velá|dál|ain|álo|aivve)$/i.test(toks[i - 1]?.clean || "") ? 2 : 1))) {
      const ING = (b) => /ie$/.test(b) ? b.slice(0, -2) + "ying" : /[^aeiouy]e$/.test(b) && !/^(be|see|flee)$/.test(b) ? b.slice(0, -1) + "ing" : /^(run|sit|swim|stop|get|put|cut|shop|begin|plan|set|win|hit|dig|chat)$/.test(b) ? b + b.slice(-1) + "ing" : b + "ing";
      const g = String(cw || "").replace(/^(to|as) /, "").split(" ");
      // bargat ilman objektia = working (Áhčči lea bargamin = The father is working)
      if (g[0] === "do" && /^barga/.test(lw) && !toks.slice(i + 1, i + 4).some((x) => (senTags(x)?.tags || []).some((t) => /\+Acc$/.test(t)) && !(senTags(x)?.tags || []).some((t) => /\+(Loc|Ill|Nom)$/.test(t)))) g[0] = "work";
      const b = g[0];
      if (b && /^\p{Ll}+$/u.test(b) && !/ing$/.test(b)) {
        out[i][0] = [ING(b), ...g.slice(1)].join(" ");
        const pv = String(out[i - 1][0] || "");
        if (!placeIng && (/\b(be|being)$/.test(pv) || pv === "")) out[i - 1][0] = pv.replace(/\bbe$/, "am");
        if (/^murje/.test(lw)) out[i][0] = "picking berries";
        if (objAt) { let o = String(out[objAt][0] || ""); if (askIng && objAt === i - 1 && /^\p{Ll}+$/u.test(o) && tgs(objAt).some((x) => /^Sg\+/.test(x)) && !SEN_MASS.test(o)) o = (/^[aeiou]/.test(o) ? "an " : "a ") + o; out[objAt][0] = out[i][0] + " " + (SEN_MASS.test(o.replace(/^an? /, "")) ? o.replace(/^an? /, "") : o); out[i][0] = ""; }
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
        out[k2][0] = { do: "work", does: "works", did: "worked" }[pv.toLowerCase()] || pv;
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
    const ST = { nelgon: "hungry", váiban: "tired", goikkehan: "thirsty" };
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
    if (/^bar(ggan|gat|gá|gaba|gabeahtti|ggat|get|gen|gai|ggai|ggaimet|ggaidet|ggaiga|ggaide|ggu|ggon)$/i.test(String(toks[k].clean || "")) && (senTags(toks[i])?.tags || []).some((g) => /\+Loc$/.test(g)) && /\b(do|does|did)$/.test(pw)) out[k][0] = pw.replace(/\b(do|does|did)$/, (m0) => ({ do: "work", does: "works", did: "worked" }[m0]));
  }
  toks.forEach((t, i) => { if (String(t.clean || "").toLowerCase() === "gokko") out[i][0] = String(out[i][0] || "").replace(/^(the )?way by which\b/i, i === 0 ? "Where" : "where"); });
  // Leago dus biila? = Do you have a car? (yötyö 10.12.)
  {
    const ws = toks.map((x, k) => k).filter((k) => toks[k].clean), lw0 = String(toks[ws[0]]?.clean || "").toLowerCase(), sep = String(toks[ws[1]]?.clean || "").toLowerCase() === "go" ? 1 : 0, lw1 = String(toks[ws[1 + sep]]?.clean || "").toLowerCase();  // myös Leat go dus … (yötesti 25.12.)
    const HAVE = { mus: "I", dus: "you", sus: "he", mis: "we", dis: "you", sis: "they", munnos: "we", dudnos: "you", sudnos: "they" };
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
  const FUNC = { buot: "all", buohkat: "everybody", oktage: negS ? "anyone" : "nobody", aktage: negS ? "anyone" : "nobody", maidege: negS ? "anything" : "something",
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
  if (!(typeof window !== "undefined" && window.NO_ENG_MUOTO)) { try { senSubjFix(toks, out); } catch (e) { console.warn("senSubjFix", e.message); } }
  return out;
}
// Englanti vaatii subjektin (Ferte mannat = You must go, go lea buorre dálki = when it is good weather, ahte lea buohcci =
// that he is sick) ja muutama kiinteä rakenne; vain, kun virkkeessä ei ole muuta mahdollista tekijää
const SEN_NL = new Map();
const VEH_EN = /(^|[a-záčđŋšŧž])(girdi|biila|busse|toga|skohter|mohtorgielká|sihkkel|fanas|taksi|vuojan|sihkal|áŋŋa|gielká)$/;
function senNounLemma(t) {  // substantiivin perusmuoto (merkillä on lemma vain verbeillä ja pronomineilla)
  const w = String(t?.clean || ""); if (/^L\./.test(t?.tg || "")) return "leat";
  if (!w || !/^[NAV]\./.test(t.tg || "N.") || /[^\p{L}-]/u.test(w)) return "";
  const p = /^V/.test(t.tg || "") ? "V" : /^A/.test(t.tg || "") ? "A" : "N", k = p + w; if (SEN_NL.has(k)) return SEN_NL.get(k);
  let r = ""; try { r = (all("SELECT d.sme_lemma AS l FROM paradigms p JOIN dictionary d ON d.id = p.word_id WHERE p.surface = ? AND d.pos = ? ORDER BY d.freq DESC LIMIT 1", [w.toLowerCase(), p])[0] || {}).l || ""; } catch (e) { /* vanha */ }
  if (SEN_NL.size > 3000) SEN_NL.clear(); SEN_NL.set(k, r); return r;
}
// Viimeisenä, sanajärjestyksen jälkeen: Gos leat don? = Where are you? (you kahdesti); busse = bus, ei bag (25.12.)
// jagi áigi ilman lukusanaa = a year ago (ei "years ago"; B170-023). Ei: dán jagi áigi, jagi áigi lei (aika tekijänä)
const SEN_AGO = { jagi: ["a year ago", "for et år siden", "vuosi sitten"], vahku: ["a week ago", "for en uke siden", "viikko sitten"], "mánu": ["a month ago", "for en måned siden", "kuukausi sitten"],
  diimmu: ["an hour ago", "for en time siden", "tunti sitten"], beaivvi: ["a day ago", "for en dag siden", "päivä sitten"], minuhta: ["a minute ago", "for et minutt siden", "minuutti sitten"] };
function senAgo(toks, i, lang) {
  const low = (t) => String(t?.clean || t?.raw || "").toLowerCase(), p = toks[i - 1], b = toks[i - 2], n = toks[i + 1];
  if (low(toks[i]) !== "áigi" || !SEN_AGO[low(p)] || /[,.;:!?]/.test(String(p.punct || ""))) return "";
  if (b && (b.ctx?.pos === "Num" || /^(M|PD|PI)\b/.test(b.tg || "") || /^(dán|dan|dien|duon|dá|okta|ovtta|moadde|máŋga|galle|gallis|muhtun|juohke|seamma|vuosttas|maŋimus|mannan|boahtte|nuppi|beal|bealle|guokte|guovtti|golbma|golmma|njeallje|njealji|vihtta|viđa|guhtta|guđa|čieža|gávcci|ovcci|logi|galli|\p{L}*(?:nuppelohkái|logi|čuođi))$/u.test(low(b)) || /^\d/.test(low(b)))) return "";
  if (n && /^(lea|lei|leat|ledje|ii|eai)$/.test(low(n))) return "";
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
const SEN_DURING = { jagi: ["during this year", "i løpet av dette året", "tämän vuoden aikana"], vahku: ["during this week", "i løpet av denne uken", "tämän viikon aikana"], "mánu": ["during this month", "i løpet av denne måneden", "tämän kuukauden aikana"],
  "geasi": ["during this summer", "i løpet av denne sommeren", "tämän kesän aikana"], "dálvvi": ["during this winter", "i løpet av denne vinteren", "tämän talven aikana"] };
const SEN_VOWEL = (b) => (/[aouáAOUÁ]/.test(b) ? "a" : "ä");
// Suomessa aina partitiivi: auttaa, purra, rakastaa, odottaa … (B170-065)
const SEN_PARV = /^(guldalit|veahkehit|vuordit|ráhkistit|jearrat|giitit|váillahit|gudnejahttit|čuovvut|liikot|ballat|geahččat|ohcat|gáskit|ciellat|cielahit|dearvvahit|cummát|navddašit|vašuhit|soaibmat|rámidit|bivdit)$/;
function senFinName(base, k) {  // Biret: Biretin, Biretiä, Biretille; Máhtte: Máhtten, Máhttea, Máhttelle
  // Niillas: Niillaksen, Niillasta (kuten Matias), ei Niillasin (B170-068)
  if (/[aeiouyäöá]s$/i.test(base) && base.length > 4) { const r = base.slice(0, -1) + "ks", h = SEN_VOWEL(base); return { Gen: r + "en", Par: `${base}t${h}`, All: r + "elle", Abl: `${r}elt${h}`, Ade: `${r}ell${h}` }[k]; }
  const v = /[aeiouyäöáå]$/i.test(base), b = v ? base : base + "i", a = SEN_VOWEL(base);
  return { Gen: b + "n", Par: b + a, All: b + "lle", Abl: `${b}lt${a}`, Ade: `${b}ll${a}` }[k];
}
// lusa = luokse, til, to; luhtte = luona tai luota (B170-028): boahtit, vuolgit ja eret -> luota, fra, from (Moses vulggii
// farao luhtte); fitnat -> luona, hos, visit; mannat, vázzit ... ilman eret-sanaa: tekstien käännöksissä käydä luona = til, to
// (mannat bátnedoaktára luhtte); muuten luona, hos, with. Lähin liikeverbi ratkaisee
const SEN_TRANS = /^(veahkehit|gáskit|ráhkistit|oaidnit|gullat|dovdat|deaivat|lohkat|čállit|oastit|vuovdit|borrat|juhkat|gávdnat|váldit|goddit|goarrut|ráhkadit|muitit|vajálduhttit|gutnalit|bealkit|rámidit|goccut|doalvut|viežžat|cummát|čuohppat|njuovvat|bassat|vuoitit|čuvvot|čuovvut|dárbbašit|jáhkkit|ipmirdit|áddet|háliidit|dahkat|bivdit|geahččat|guldalit|fuomášit|vuordit|láhppit|massit|gaikut|cuvket|nuollut|suoládit|bidjat|guoddit|vuojehit)$/;
function senObjectFirst(toks, lang, cur, set, { low, lem, tags, stop, names }) {
  // Muodon kaikki tulkinnat: ohjelman omat tunnisteet tai sanaston muodot (englannissa epäselvä sana on ilman tunnistetta)
  const T = (t) => { if (t.name || names.has(t)) return lem(t) && low(t) !== lem(t).toLowerCase() ? "Acc" : "Nom"; const a = t.name || names.has(t) || typeof segAn !== "function" ? [] : segAn(low(t)).filter((x) => x.pos === "N").map((x) => x.tag); return (a.length ? a : tags(t)).join("|") + "|" + (t.tg || ""); }, pre = (t) => /^(mu|du|su|min|din|sin|dan|dán|dat|dát)$/.test(low(t));
  const noun = (t) => !!t && (t.ctx?.pos === "N" || /^N\./.test(t.tg || "") || !!t.name || names.has(t) || !t.tg && !!t.lemma && /\|./.test("|" + T(t)) && /(Sg|Pl)\+/.test(T(t)) && !stop(t)), k0 = pre(toks[0]) && noun(toks[1]) ? 1 : 0, o = toks[k0];
  if (!o || o.fixed || stop(o)) return;
  const pron = /^(PP|PD)\.(Sg\.)?(Acc|Gen)/.test(o.tg || "") && k0 === 0;
  if (!pron && !noun(o) || !pron && (/Nom|Loc|Ill|Com|Ess/.test(T(o)) || !/Acc/.test(T(o)))) return;
  if (/^(beaivi|vahkku|mánnu|jahki|áigi|boddu|iđit|eahket|idja|diibmu|geardi|háve|dálvi|geassi|giđđa|čakča|maŋŋebárga|vuossárga|gaskavahkku|duorasdat|bearjadat|lávvardat|sotnabeaivi|kilomehter|mehter)$/.test(lem(o)) || /mánnu$|beaivi$|jahki$/.test(lem(o))) return;
  let k = k0 + 1; const v0 = k;
  while (toks[k] && !stop(toks[k]) && (/^[VL]\./.test(toks[k].tg || "") || /^(ii|eai|eaba)$/.test(low(toks[k])))) k++;
  const V = toks.slice(v0, k), last = V[V.length - 1];
  if (!V.length || V.some((x) => x.fixed) || !SEN_TRANS.test(lem(last)) || !/^V\.(Prs|Prt)\.(Sg3|Pl3)|^V\.(CN|ConNeg|PrfPrc)/.test(last.tg || "")) return;
  const s0 = k, s1 = pre(toks[k] || {}) && noun(toks[k + 1]) ? k + 1 : k, s = toks[s1];
  if (!s || s.fixed || !noun(s) && !(!s.tg && !s.lemma && s1 === s0 && /Sg\+Nom/.test(T(s))) || !/Nom/.test(T(s) + (s.name || names.has(s) ? "" : "")) || /Loc|Ill|Com|Ess/.test(T(s)) || /Acc|Gen/.test(T(s)) && !(low(s) === (lem(s) || low(s)).toLowerCase() && /Sg3$/.test(last.tg || "") && !pre(toks[s0]))) return;
  const rest = toks.slice(s1 + 1); if (rest.length && (stop(s) ? false : rest.some((x) => /^N\..*(Nom|Acc|Gen)|^PP\./.test(x.tg || "") || !!x.name))) return;
  const text = (t, own) => {
    let c = cur(t).trim(); if (!c) return "";
    if (t.name || names.has(t)) return lang === "nob" && lauseNameId(lem(t)) ? lem(t) : c;
    if (own) return c;
    c = c.replace(/^(the|a|an|en|et|ei) /i, "");
    if (/^\p{Lu}/u.test(c)) c = c[0].toLowerCase() + c.slice(1);
    if (lang === "eng") return `the ${c}`;
    const f = t.ctx?.f?.[/Pl/.test(T(t)) ? "Pl+Def" : "Sg+Def"]; return (Array.isArray(f) ? f[0] : f) || c;
  };
  const np = (a, b) => { const own = a !== b; const h = text(toks[b], own); return own ? `${cur(toks[a]).toLowerCase()} ${h.charAt(0).toLowerCase() + h.slice(1)}` : h; };
  const PR = { mu: ["me", "meg"], du: ["you", "deg"], su: ["him", "ham/henne"], min: ["us", "oss"], din: ["you", "dere"], sin: ["them", "dem"], dan: ["it", "det"], "dán": ["this", "dette"], daid: ["them", "dem"] };
  const O = pron ? PR[low(o)]?.[lang === "eng" ? 0 : 1] : np(0, k0), S = np(s0, s1); if (!O || !S) return;
  for (const t of [o, s]) if (t.name) t.name = false;
  const oOpts = [...(o.opts || [])], sOpts = [...(s.opts || [])];
  if (lang === "eng") set(V[0], cur(V[0]).replace(/^(he|she|it|they) (?=\S)/i, ""));
  for (let i = 0; i <= k0; i++) set(toks[i], ""); for (let i = s0; i <= s1; i++) set(toks[i], "");
  set(toks[k0], S.charAt(0).toUpperCase() + S.slice(1)); set(s, lang === "nob" && lem(last) === "vuordit" && !/ på$/.test(cur(last)) ? `på ${O}` : O);
  // Valikko seuraa sanaa uuteen paikkaan (B170-070): "Du" tarjoaa deg, din, du, ei "Máret"
  if (lang === "nob" && k0 === 0 && s0 === s1) { const own = (x, r) => [cur(x), ...r.filter((y) => y && y !== cur(x))]; o.opts = own(o, sOpts); s.opts = own(s, oOpts); o.menuOf = s; s.menuOf = o; }
}
function senLuhtte(toks, i, lem, low) {
  if (low(toks[i]) === "lusa") return "to";
  if (/^(galledit|fitnat|finadit|guossis|guossin|guossái)$/.test(lem(toks[i + 1]) || low(toks[i + 1]))) return "at";
  const v = toks.map((x, k) => [lem(x), k]).filter(([l, k]) => k !== i && /^(boahtit|mannat|vuolgit|fitnat|finadit|joavdat|vuodjit|viehkat|vázzit|johtit)$/.test(l)).sort((a, b) => (a[1] > i) - (b[1] > i) || Math.abs(a[1] - i) - Math.abs(b[1] - i))[0];
  if (toks.some((x) => low(x) === "eret") && v) return "from";
  return !v ? "at" : /^(boahtit|vuolgit)$/.test(v[0]) ? "from" : /^(fitnat|finadit)$/.test(v[0]) ? "visit" : "to";
}
function senTail(toks, lang, cur, set) {
  const L = { eng: 0, nob: 1, fin: 2 }[lang], low = (t) => String(t?.clean || "").toLowerCase(), stop = (t) => /[,.;:!?]/.test(String(t?.punct || "")), lem = (t) => String(t?.ctx?.lemma || t?.lemma || (t?.tg ? senNounLemma(t) : "") || ""),
    tags = (t) => { if (!t) return []; const x = t.ctx?.tags; if (x?.length) return x; try { return senTags(t)?.tags || []; } catch (e) { return []; } }, names = new Set(toks.filter((t) => t.name && /^\p{Lu}/u.test(t.clean || "")));
  const up = (i, x) => (i === 0 && x ? x.charAt(0).toUpperCase() + x.slice(1) : x), q = /\?/.test(String(toks[toks.length - 1]?.punct || ""));
  const put = (t, x) => { set(t, x); if (t.swapPrev) t.swapPrev = false; };
  const human = (t) => !!t?.ctx?.human || typeof NBL_HUMAN !== "undefined" && NBL_HUMAN.test(lem(t));
  const isN = (t) => t?.ctx?.pos === "N" || /^N\./.test(t?.tg || "") || !!t?.lemma && !t.tg && !t.ctx && !tags(t).length;
  // Omistusliite ennen postpositiota: eadnán = my mother, áhčis luhtte = with his father (lokatiivi ei käy luhtte-sanan eteen)
  const px = (t) => /PxSg1|PxSg2|PxSg3/.exec(tags(t).join())?.[0] || (names.has(t) || !lem(t) || low(t) === lem(t).toLowerCase() ? "" : tags(t).length ? (tags(t).every((x) => x === "Sg+Loc") && human(t) ? "PxSg3" : "") : { n: "PxSg1", t: "PxSg2", s: "PxSg3" }[low(t).slice(-1)] || "");
  toks.forEach((t, i) => {
    const w = low(t), p = toks[i - 1], b = toks[i - 2], n = toks[i + 1], c = cur(t);
    if (t.fixed) return;
    // dán jagi áigi = tämän vuoden aikana
    if (w === "áigi" && low(b) === "dán" && SEN_DURING[low(p)] && !stop(b) && !stop(p) && cur(t)) {
      const x = up(i - 2, SEN_DURING[low(p)][L]).split(" "); put(t, x.pop()); put(p, x.pop()); put(b, x.join(" "));
      if (lang === "nob" && i === 2 && !q && !stop(t)) {  // I løpet av dette året var jeg her
        const v = toks[4], m = /^(\p{Ll}+)( .*)?$/u.exec(cur(v)); if (/^PP\.Nom/.test(n?.tg || "") && !stop(n) && /^[VL]\.(Prs|Prt)/.test(v?.tg || "") && m && cur(n)) { set(n, `${m[1]} ${cur(n)}`); set(v, (m[2] || "").trim()); }
      }
      return;
    }
    // eadnán / mu eatni / Bireha luhtte, lusa: with my mother, hos moren min; boahtit + luhtte = to, til, luokse
    if (/^(luhtte|lusa)$/.test(w) && p && !stop(p) && (isN(p) || names.has(p)) && (cur(p) || names.has(p))) {
      const dir = senLuhtte(toks, i, lem, low), mo = dir === "to";
      if (lang === "eng" && (/^(with|to|at|in)$/.test(c) || !c)) {
        const pr = mo ? "to" : dir === "from" ? "from" : dir === "visit" ? "" : "with", own = b && !stop(b) && /^(my|your|his|her|our|their|the|a)( own)?$/.test(cur(b)) ? b : null, P = px(p) && { PxSg1: "my ", PxSg2: "your ", PxSg3: "his/her " }[px(p)];
        const x = cur(p).replace(/^(?:in|to|from|on) (?=the |my |his )/, "").replace(/^(?:the|a) (?=\p{L}+$)/u, P || "$&");
        put(t, ""); if (own) { set(own, `${pr} ${cur(own)}`.trim()); if (/^(to|with|from|in|at) /.test(cur(p)) || /^the /.test(cur(p))) set(p, x.replace(/^(the|a|an) /, "")); } else set(p, `${pr} ${P && !x.startsWith(P) ? P + x : x}`.trim());
      } else if (lang === "nob" && !names.has(p) && (/^(til|hos|fra)$/.test(c) || t.swapPrev)) {
        const pr = mo ? "til" : dir === "from" ? "fra" : "hos", ow = b && !stop(b) && /^(min|din|hans|hennes|vår|deres|sin)( egen)?$/.exec(cur(b)), x = cur(p).replace(/^(?:i|på|til|fra|hos) /, "");
        if (ow) { set(b, ""); const df = p.ctx?.f?.["Sg+Indef"], id = Array.isArray(df) ? df[0] : df;
          put(p, ow[2] && id ? `${pr} ${ow[1]} egen ${id}` : `${pr} ${x} ${ow[1]}`); put(t, ""); } else if (!t.swapPrev || px(p)) { put(p, `${pr} ${x}${px(p) === "PxSg3" && !/ (sin|hans|hennes)$/.test(x) ? (toks.slice(0, i).some((x) => /^(mun|don|mii|dii|moai|doai)$/.test(low(x))) ? " hans/hennes" : " sin") : ""}`); put(t, ""); }
      } else if (lang === "fin" && /^(luona|luokse|luota)$/.test(c)) {
        set(t, mo ? "luokse" : dir === "from" ? "luota" : "luona");
        if (px(p) === "PxSg3" && /(ss|st)[aä]$/.test(cur(p))) { const g = p.ctx?.f?.["Sg+Gen"]; const h = Array.isArray(g) ? g[0] : g; if (h) set(p, `${h.replace(/n$/, "")}nsa`.replace(/nsa$/, SEN_VOWEL(h.replace(/n$/, "")) === "a" ? "nsa" : "nsä")); }
      }
    }
    // mu luhtte = from me, with me, luotani; Bireha luhtte lauseen alussa: Fra Biret
    if (/^(luhtte|lusa)$/.test(w) && p && !stop(p) && !t.fixed) {
      const dir = senLuhtte(toks, i, lem, low);
      if (lang === "eng" && /^(me|you|him|her|him\/her|us|them)$/i.test(cur(p)) && /^(with|to|at|from)$/.test(c)) { const pr = { to: "to", from: "from", at: "with", visit: "" }[dir]; set(p, up(i - 1, `${pr} ${cur(p).toLowerCase()}`.trim())); set(t, ""); }
      if (lang === "fin" && dir === "from" && /^luona(ni|si|an|mme|nne)$/.test(c)) set(t, c.replace(/^luona/, "luota"));
      if (lang === "fin" && dir === "to" && w === "luhtte" && /^luona(ni|si|an|mme|nne)$/.test(c)) set(t, c.replace(/^luona(.*)$/, (m, s) => `luokse${s === "an" ? "en" : s}`));
      if (lang === "nob" && /^hos /i.test(cur(p)) && dir !== "at" && dir !== "visit") set(p, cur(p).replace(/^hos/i, (m) => (m[0] === "H" ? "Fra" : "fra")).replace(/^(f)ra/i, (m) => (dir === "to" ? (m[0] === "F" ? "Til" : "til") : m)));
    }
    // Dán jagi áigi lean leamaš dáppe = … I have been here (tekijä puuttui; B170-029)
    if (lang === "eng" && /^(lean|leat|leimmet|ledjen|leimme)$/.test(w) && i && /áigi$/.test(low(p)) && !toks.some((x) => /Nom/.test(x.tg || "") && x !== t) && /^(have|am|was|had)( |$)/.test(c)) { const s = { lean: "I", ledjen: "I", leimmet: "we", leimme: "we" }[w]; if (s) set(t, `${s} ${c}`); }
    // Guhte lea du biila? = Which is your car? / Hvilken … / Mikä … (ihmisestä Who, Hvem, Kuka)
    if (i === 0 && q && w === "guhte" && /^(lea|lei)$/.test(low(n))) {
      const o = toks.slice(2).find((x) => isN(x)), hu = !o || human(o);
      if (lang === "eng" && !hu) set(t, c.replace(/^who\b/i, i ? "which" : "Which"));
      if (lang === "nob" && !hu) set(t, c.replace(/^hvem\b/i, /(et|huset)( (?:mitt|ditt|sitt|vårt))?$/.test(cur(o)) ? "Hvilket" : "Hvilken"));
      if (lang === "fin") set(t, c.replace(/^(joka|kuka)\b/i, hu ? "Kuka" : "Mikä"));
    }
    // diibmu 9 rájes diibmu 17 rádjái
    if (lang === "fin" && /^(rájes|rádjái)$/.test(w) && toks.slice(Math.max(0, i - 3), i).some((x) => low(x) === "diibmu") && /^(asti|johonkin saakka|lähtien)$/.test(c)) set(t, w === "rájes" ? "alkaen" : "asti");
    if (lang === "eng" && i === 0 && w === "diibmu" && /^The hour$/.test(c) && /^from \d/.test(cur(n))) { set(t, ""); set(n, up(0, cur(n))); }
    // dassážii go = until, til, kunnes
    if (w === "go" && low(p) === "dassážii" && lang !== "fin") { set(p, up(i - 1, lang === "eng" ? "until" : "til")); set(t, c.replace(/^(when|da|når) ?/, "")); }
    if (lang === "eng" && /^(until|til)\b/.test(cur(n)) && !stop(t) && / for$/.test(c)) set(t, c.replace(/ for$/, ""));
    if (lang === "eng" && w === "eahkeda" && / for$/.test(cur(p))) set(p, cur(p).replace(/ for$/, ""));
    // bussebissehat = bus stop (oli "bag to stop")
    if (lang === "eng" && /^bussebisse(hat|hahkii|hagas|haga|hagat|hagaid|hagain)$/.test(w)) set(t, up(i, { hahkii: "to the bus stop", hagas: "at the bus stop", hagat: "the bus stops", hagaid: "the bus stops", hagain: "at the bus stops" }[w.slice(10)] || "the bus stop").replace(/^the /, (m) => (/^A\./.test(p?.tg || "") && !stop(p) || /^(lagamus|vuosttas|boahtte|ođđa|boares)$/.test(low(p)) ? "" : m)));
    // guldalit + nimi: listened to Biret, lyttet til Biret
    if (lem(t) === "guldalit" && names.has(n) && !stop(t)) { if (lang === "eng" && /\blisten(ed|s|ing)?$/.test(c)) set(t, `${c} to`); if (lang === "nob" && !/ til$/.test(c)) set(t, `${c} til`); }
    if (lang === "eng" && lem(p) === "guldalit" && /^\p{Ll}+$/u.test(c) && isN(t) && human(t) && /Acc/.test(tags(t).join() + (t.tg || "")) && !/Pl/.test(t.tg || tags(t)[0] || "") && / to$/.test(cur(p))) set(t, `the ${c}`);
    // vuordit + nimi: wait for Máhtte, venter på Máhtte; nimi omistajana: Birets bil
    if (lem(t) === "vuordit" && names.has(n) && !stop(t)) { if (lang === "eng" && /\bwait(ed|s|ing)?$/.test(c)) set(t, `${c} for`); if (lang === "nob" && /^vent(e|er|et)$/.test(c)) set(t, `${c} på`); }
    if (lang === "nob" && names.has(t) && isN(n) && !stop(t) && lem(t) && low(t) !== lem(t).toLowerCase() && /Gen/.test(tags(t).join()) && !/Loc|Ill|Com/.test(tags(t).join()) && cur(n) && lauseNameId(lem(t))) { t.name = false; t.unknown = false; set(t, lem(t) + (/[sxz]$/.test(lem(t)) ? "'" : "s")); }
    // Birehis lea biila = Biret has a car, Biret har en bil; ožžon girjji Birehis = from Biret; oidnen Bireha biilla = Biret's car
    if (names.has(t) && lem(t) && low(t) !== lem(t).toLowerCase() && lauseNameId(lem(t)) && lang !== "fin") {
      const T = tags(t).join(), nm = lem(t), en = lang === "eng";
      if (en && /Gen/.test(T) && !/Loc|Ill|Com/.test(T) && isN(n) && !(/^N\.Sg\.Loc/.test(n.tg || "") && /^(oaidnit|gullat|dovdat|deaivat|veahkehit)$/.test(lem(p))) && !stop(t) && /^\p{Lu}[\p{L}-]*$/u.test(c)) { t.name = false; set(t, `${c}'s`); set(n, cur(n).replace(/^(the|a|an) /, "")); }
      else if (/Sg\+Loc/.test(T) && !/Com/.test(T)) {
        const num = toks[i + 2]?.ctx?.pos === "Num" || /^M\./.test(toks[i + 2]?.tg || ""), o = toks[i + (num ? 3 : 2)], own = i === 0 && /^(lea|leat|lei|ledje)$/.test(low(n)) && isN(o) && (num || /Nom/.test(o.tg || tags(o).join()));
        if (own && /^(is|are|was|were|er det|var det|er|var)$/.test(cur(n))) {
          const past = /^le(i|dje)$/.test(low(n)), pl = /\.Pl\.|^Pl/.test(o.tg || tags(o)[0] || ""), x = cur(o);
          t.name = false; set(t, nm); set(n, en ? (past ? "had" : "has") : past ? "hadde" : "har");
          if (en && !pl && !num && /^\p{Ll}+$/u.test(x) && !SEN_MASS.test(x)) set(o, `${/^[aeiou]/.test(x) ? "an" : "a"} ${x}`);
        } else if (toks.some((x) => /^(oažžut|váldit|jearrat|gullat|oastit|luoikat|luoikkahit|bivdit)$/.test(lem(x)))) { t.name = false; set(t, toks.some((x) => lem(x) === "jearrat") ? nm : `${en ? "from" : "fra"} ${nm}`); }
      }
    }
    if (lang === "fin" && names.has(t) && /Com/.test(tags(t).join()) && low(t) !== lem(t).toLowerCase() && lauseNameId(lem(t))) { t.name = false; t.unknown = false; set(t, `${senFinName(lem(t), "Gen")} kanssa`); }
    // lagamus gávpi = the nearest store, den nærmeste butikken; ollu lauseen lopussa = a lot
    if (/^lagamu[sš]$/.test(w) && isN(n) && !stop(t) && !/^(mu|du|su|min|din|sin)$/.test(low(p)) && cur(n)) {
      const m = /^((?:in|to|from|at|on|i|på|til|fra) )?(?:the |a |an |det |den )?(.+)$/.exec(cur(n)), pr = m[1] || (/^(in|to|from|at|on|i|på|til|fra) /i.exec(c) || [""])[0].toLowerCase();
      if (lang === "nob" && / det$/.test(cur(p))) set(p, cur(p).slice(0, -4));
      if (lang === "eng") { set(t, up(i, `${pr}the nearest`)); set(n, m[2]); }
      if (lang === "nob" && !/nærmeste/.test(c)) { const d = n.ctx?.f?.["Sg+Def"], h = (Array.isArray(d) ? d[0] : d) || (/^bussebisseh/.test(low(n)) ? "busstoppen" : ""); if (h) { set(t, up(i, `${pr}${/et$/.test(h) ? "det" : "den"} nærmeste`)); set(n, h); } }
    }
    // bargat … rádjái = work until; eadnán gova = my mother's picture, bildet til moren min
    if (lang === "eng" && lem(t) === "bargat" && /^(rádjái|rájes)$/.test(low(toks[i + 2])) && !stop(t)) set(t, c.replace(/\bdo$/, "work").replace(/\bdoes$/, "works").replace(/\bdid$/, "worked"));
    const mine = /^(mu|du|su)$/.test(low(p)) && !stop(p) && (/^N\.Sg\.(Gen|Acc)/.test(t.tg || "") || tags(t).includes("Sg+Gen")) && !/'s$/.test(c);  // du eatni girjji
    if ((px(t) && !/i(id|dd?)(án|át|is|an|at)$/.test(w) || mine) && isN(t) && human(t) && isN(n) && !stop(t) && c && cur(n) && !/^(luhtte|lusa)$/.test(low(n)) && !(/Nom/.test(t.tg || "")) && (lang !== "nob" || /Acc|Nom/.test(n.tg || tags(n).join()))) {
      const P = mine ? "" : { PxSg1: "my ", PxSg2: "your ", PxSg3: "his/her " }[px(t)], bare = cur(n).replace(/^(the|a|an) /, "");
      if (lang === "eng" && /^(the |my |your )?\p{Ll}+$/u.test(c)) { set(t, up(i, `${P}${c.replace(/^(the|my|your) /, "")}'s`)); set(n, bare); }
      if (lang === "nob" && / (min|din|sin|hans|hennes|hans\/hennes)$/.test(c)) { const d = n.ctx?.f?.["Sg+Def"], h = Array.isArray(d) ? d[0] : d; if (h && /Sg/.test(n.tg || "")) { set(t, up(i, h)); set(n, `til ${c}`); } }
    }
    if (lang === "eng" && /^(ollu|olu)$/.test(w) && /^a lot of$/i.test(c) && (stop(t) || !n || /^(ja|muhto|dahje|go|ahte|dáppe|doppe|odne)$/.test(low(n)))) set(t, c.slice(0, -3));
    // iežan viesus = in my own house, i mitt eget hus
    if (/^ieža(n|t|s)$/.test(w) && isN(n) && !stop(t)) {
      const m = /^(in|to|from|at|on|with|i|på|til|fra|med) (.+)$/.exec(cur(n));
      if (m && lang === "eng" && / own$/.test(c)) { set(t, `${m[1]} ${c}`); set(n, m[2].replace(/^(the|a|an) /, "")); }
      if (m && lang === "nob" && /^(meg|deg|seg) selv$|^(min|din|sin)( egen)?$/.test(c)) {
        const pl = /Pl/.test(n.tg || tags(n)[0] || ""), F = (k) => { const x = n.ctx?.f?.[k]; return Array.isArray(x) ? x[0] : x; }, x = pl && /øynene$/.test(m[2]) ? "øyne" : F(pl ? "Pl+Indef" : "Sg+Indef"), et = /et$/.test(F("Sg+Def") || ""), P = { n: "m", t: "d", s: "s" }[w.slice(-1)];
        if (x) { set(t, `${m[1]} ${P}${pl ? "ine egne" : et ? "itt eget" : "in egen"}`); set(n, x); }
      }
    }
    if (lang === "eng" && w === "rabas" && /^an open$/.test(c) && !isN(n)) set(t, "open");
    // Nimi suomen sijassa: Mun oidnen Bireha = näin Biretin, veahkehin Bireha = autoin Biretiä, Birehii = Biretille
    if (lang === "fin" && names.has(t) && lem(t) && String(t.clean) !== lem(t) && lauseNameId(lem(t))) {
      const T = tags(t).join(), nm = lem(t), v = toks.slice(0, i).reverse().find((x) => x.ctx?.pos === "V");
      const PAR = SEN_PARV, neg = v && toks.slice(0, i).some((x) => /^(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai|ale|allet|igo|itgo|iigo|eaigo)$/.test(low(x)));
      const next = n && !stop(t) && (isN(n) || n.ctx?.pos === "A" || /^(luhtte|lusa|birra|haga|ovddas|mielde|maŋis|ovdal)$/.test(low(n)));
      const k = /Ill/.test(T) ? "All" : /Loc/.test(T) ? (toks.some((x) => /^(lea|lei|leat|ii|leago|leatgo|leigo)$/.test(low(x))) ? "Ade" : "Abl") : /Gen|Acc/.test(T) ? (!next && v && (neg || PAR.test(lem(v))) ? "Par" : "Gen") : "";
      if (k && !/Com/.test(T)) { t.name = false; t.unknown = false; set(t, senFinName(nm, k)); }
    }
  });
  // Bártni veahkeha áhčči = The father helps the boy, faren hjelper gutten: akkusatiivi ensin, tekijä verbin jälkeen
  // (B170-031). Vain kun sijat ovat yksiselitteiset ja verbi vaatii objektin; ajan sanat (dan beaivvi bođii) jäävät
  if (lang !== "fin" && !q) senObjectFirst(toks, lang, cur, set, { low, lem, tags, stop, names });
  // In mun boađe = I don't come (oli "I don't I come"), Ii son boađe. = He doesn't come. (B170-035)
  if (lang === "eng") toks.forEach((t, i) => {
    const n = toks[i + 1]; if (!n || t.fixed || n.fixed || stop(t) || !/^(in|it|ii|ean|ehpet|eai|eahpe|eaba|itgo|ehpetgo|eahppego|eaigo)$/.test(low(t)) || !/^PP\.Nom/.test(n.tg || "")) return;
    if (q && /^not$/i.test(cur(t)) && /^V\.(CN|ConNeg)/.test(toks[i + 2]?.tg || "")) { set(t, up(i, "don't")); return; }
    const c = cur(t), s = cur(n), m = /^(i|you|he|she|it|we|they) (.+)$/i.exec(c), d = /^(doesn't|don't|didn't|isn't|aren't|wasn't|weren't|haven't|hasn't) (i|you|he|she|it|we|they)$/i.exec(c);
    if (m && s.toLowerCase() === m[1].toLowerCase()) set(n, "");
    else if (!q && i === 0 && /^(doesn't|don't|didn't|isn't|aren't|wasn't|weren't|haven't|hasn't)$/i.test(c) && s) { set(t, up(0, s === "I" ? s : s.toLowerCase())); set(n, c.toLowerCase()); }
    else if (!q && i === 0 && d && !s) set(t, `${up(0, d[2].toLowerCase())} ${d[1].toLowerCase()}`);
  });
  // ballat + lokatiivi = afraid of: I feared the dog, pelkäsin koiraa; mannat skuvllas ruoktot = from school, koulusta (B170-034)
  toks.forEach((t, i) => {
    if (t.fixed || !/^N\.(Sg|Pl)\.Loc/.test(t.tg || "") && !(!t.tg && /iin$/.test(low(t)) && /^in |(ss|ll)[aä]$/.test(cur(t)) && toks.slice(Math.max(0, i - 3), i).some((x) => lem(x) === "ballat"))) return;
    const before = toks.slice(0, i), sg = /^N\.Sg/.test(t.tg || ""), F = (k) => { const x = t.ctx?.f?.[k]; return Array.isArray(x) ? x[0] : x; };
    if (before.slice(-3).some((x) => lem(x) === "ballat")) {
      if (lang === "eng") set(t, cur(t).replace(/^(in|at|on|from) /, ""));
      if (lang === "fin") { const f = F(sg ? "Sg+Par" : "Pl+Par"); if (f && /(ss|st|ll|lt)[aä]$/.test(cur(t))) set(t, f); }
    } else if (before.some((x) => lem(x) === "mannat") && /^(ruoktot|eret|olggos)$/.test(low(toks[i + 1])) && !stop(t)) {
      if (lang === "eng") set(t, cur(t).replace(/^(in|at|on) /, "from "));
      if (lang === "nob") set(t, cur(t).replace(/^(i|på) /, "fra "));
      if (lang === "fin") set(t, cur(t).replace(/ss([aä])$/, "st$1").replace(/ll([aä])$/, "lt$1"));
    }
  });
  const isPerson = (l) => { try { return !!l && all("SELECT 1 FROM dictionary WHERE sme_lemma = ? AND (nob_translation LIKE '%mannsnavn%' OR nob_translation LIKE '%kvinnenavn%') LIMIT 1", [l]).length > 0; } catch (e) { return false; } };
  // Mun jearan mii girji dat lea = I ask what book it is, hvilken bok det er
  toks.forEach((t, i) => {
    const n = toks[i + 1], s = toks[i + 2], v = toks[i + 3]; if (!i || low(t) !== "mii" || t.fixed || !n || n.fixed || stop(t) || stop(n) || !/^N\.Sg\.Nom/.test(n.tg || "") || !/^(PP\.Nom|PD\.Sg\.Nom)/.test(s?.tg || "") || !/^[VL]\.(Prs|Prt)\./.test(v?.tg || "") || !/^(jearrat|diehtit|muitalit|čilget|muitit|gažadit|dadjat)$/.test(lem(toks[i - 1]))) return;
    if (lang === "eng" && /^\p{Ll}+$/u.test(cur(n))) set(t, "what");
    if (lang === "nob" && /^(hva|vi|som)$/.test(cur(t))) { const d = n.ctx?.f?.["Sg+Def"], h = Array.isArray(d) ? d[0] : d; if (h) set(t, /et$/.test(h) ? "hvilket" : "hvilken"); }
  });
  // Mii viessu dat lea? = What house is it? / Hvilket hus er det? (ennen "What is house it?", "Hva hus det er?")
  if (q && low(toks[0]) === "mii" && /^N\.Sg\.Nom/.test(toks[1]?.tg || "") && !toks[0].fixed && !toks[1].fixed && !stop(toks[0]) && !stop(toks[1])) {
    const m = /^(what) (is|are|was|were|do|does|did) (\p{Ll}+)$/iu.exec(`${cur(toks[0])} ${cur(toks[1])}`), subj = /^(PP\.Nom|PD\.Sg\.Nom)/.test(toks[2]?.tg || ""), v = subj ? toks[3] : toks[2], vf = /^[VL]\.(Prs|Prt)\./.test(v?.tg || "");
    if (lang === "eng" && m && vf) { set(toks[0], m[1]); set(toks[1], `${m[3]} ${m[2]}`); }
    if (lang === "nob" && vf && /^(hva|vi)$/i.test(cur(toks[0])) && /^\p{Ll}+$/u.test(cur(toks[1]))) {
      const d = toks[1].ctx?.f?.["Sg+Def"], h = Array.isArray(d) ? d[0] : d;
      if (h) { const hv = /et$/.test(h) ? "hvilket" : "hvilken"; set(toks[0], /^\p{Lu}/u.test(cur(toks[0])) ? up(0, hv) : hv); if (subj && !v.fixed && /^\p{Ll}+$/u.test(cur(v)) && !toks[2].fixed) { set(toks[2], `${cur(v)} ${cur(toks[2])}`); set(v, ""); } }
    }
  }
  // Mun orun Biehtára viesus = I live in Peter's house, i Biehtárs hus (nimi ja paikan sija)
  if (lang !== "fin") toks.forEach((t, i) => {
    const n = toks[i + 1], c = cur(t); if (t.fixed || !n || n.fixed || stop(t) || !/^\p{Lu}/u.test(t.clean || "") || !/^\p{Lu}[\p{L}-]*(?:'s?)?$/u.test(c) || !/^N\.Sg\.(Loc|Ill|Com)/.test(n.tg || "") || !(/Sg\+Gen/.test(tags(t).join()) || low(t) !== lem(t).toLowerCase()) || /Loc|Ill|Com/.test(tags(t).join())) return;
    // Mun oidnen Bireha skuvllas = I saw Biret at school (kohde, ei omistaja)
    if (/Loc/.test(n.tg) && /^(oaidnit|gullat|dovdat|deaivat|veahkehit)$/.test(lem(toks[i - 1])) && isPerson(lem(t))) { const b = c.replace(/'s?$/, ""), nm = lang === "nob" ? lem(t) : b; if (nm !== c) { t.name = false; set(t, nm); } return; }
    if (!toks.some((x) => /^(orrut|leat|mannat|boahtit|bargat|čohkkát|oađđit|vuolgit|fitnat|vázzit|vuodjit|ássat)$/.test(lem(x))) || !isPerson(lem(t))) return;
    const m = /^(in|to|from|at|on|with|into|i|på|til|fra|med|hos) (?:the |a |an )?(.+)$/.exec(cur(n)); if (!m) return;
    if (lang === "eng") { t.name = false; set(t, up(i, `${m[1]} ${c.replace(/'s$/, "")}'s`)); set(n, m[2]); }
    else { const f = n.ctx?.f?.["Sg+Indef"], h = Array.isArray(f) ? f[0] : f, b = lem(t) + (/[sxz]$/.test(lem(t)) ? "'" : "s"); if (h) { t.name = false; set(t, up(i, `${m[1]} ${b}`)); set(n, h); } }
  });
  // Biehtára guollesálaš = Peter's … (henkilönimi omistajana yhdyssanan edellä)
  if (lang === "eng") toks.forEach((t, i) => {
    const n = toks[i + 1], c = cur(t); if (t.fixed || !n || stop(t) || !/^N\./.test(n.tg || "") || !/ \+ /.test(n.lemma || "") && !/Nom/.test(n.tg) && toks.some((x) => /^(oaidnit|gullat|dovdat|deaivat|vuordit|veahkehit|ráhkistit|dárbbašit|váldit|jearrat|bivdit)$/.test(lem(x))) || !/^\p{Lu}[\p{L}-]*$/u.test(c) || !/^\p{Lu}/u.test(t.clean || "") || !tags(t).includes("Sg+Gen")) return;
    if (isPerson(lem(t)) && !/'s$/.test(c)) { set(t, `${c}'s`); set(n, cur(n).replace(/^(the|a|an) /, "")); }
  });
  // Kysyvä perfekti: Leatgo mánát borran? = Have the children eaten?, Har barna spist?, Ovatko lapset syöneet?
  const w0 = low(toks[0]);
  if (q && /^(leago|leatgo|leabago)$/.test(w0) && !toks[0].fixed) {
    let e = 1; const nm = names.has(toks[1]) && low(toks[2]) === "ja" && names.has(toks[3]); if (nm) e = 3; else if (/^(mu|du|su|min|din|sin|iežan)$/.test(low(toks[1]))) e = 2;
    const s = toks[e], v = toks[e + 1], prf = v && !stop(s) && (/PrfPrc/.test(v.tg || "") || tags(v).includes("PrfPrc")) && (v.ctx?.pos === "V" || /^V\./.test(v.tg || ""));
    const pl = w0 !== "leago" || nm, subj = s && (names.has(s) || isN(s) && (/^N\.(Sg|Pl)\.Nom/.test(s.tg || "") || tags(s).some((x) => /^(Sg|Pl)\+Nom/.test(x))));
    if (subj && prf) {
      if (lang === "eng") {
        set(toks[0], pl ? "Have" : "Has"); const x = cur(v).replace(/^to /, ""); if (x !== cur(v)) set(v, senPP(x));
        if (e === 1 && isN(s) && !names.has(s)) set(s, `the ${cur(s).replace(/^(a|an|the|some) /, "")}`);
      } else if (lang === "nob") {
        set(toks[0], "Har"); set(v, cur(v).replace(/^har /, ""));
        if (e === 1 && isN(s) && !names.has(s)) { const d = s.ctx?.f?.[/^Pl/.test(tags(s)[0] || "") || /\.Pl\./.test(s.tg || "") ? "Pl+Def" : "Sg+Def"], h = Array.isArray(d) ? d[0] : d; if (h) set(s, h); }
      } else {
        set(toks[0], pl ? "Ovatko" : "Onko"); if (pl) set(v, cur(v).replace(/([nlrs])[uy]t(?= |$)/, "$1eet"));
      }
    } else if (subj && !names.has(s) && pl && !nm && (/\.Pl\.Nom/.test(s.tg || "") || tags(s).includes("Pl+Nom"))) {  // Leatgo mánát dáppe? = Are the children here?
      if (lang === "eng" && /^you /.test(cur(s))) { set(toks[0], "Are"); set(s, `the ${cur(s).slice(4)}`); }
      if (lang === "eng" && /^are you$/i.test(cur(toks[0]))) { set(toks[0], "Are"); if (e === 1 && !/^the /.test(cur(s))) set(s, `the ${cur(s)}`); }
      if (lang === "nob" && /^er du$/i.test(cur(toks[0]))) { set(toks[0], "Er"); const d = s.ctx?.f?.["Pl+Def"], h = Array.isArray(d) ? d[0] : d; if (h && e === 1) set(s, h); }  // omistaja säilyy: barna dine
      if (lang === "fin" && /^oletko$/i.test(cur(toks[0]))) set(toks[0], "Ovatko");
    } else if (lang === "fin" && prf && low(s) === "sii" && /^ovatko$/i.test(cur(toks[0]))) set(v, cur(v).replace(/([nlrs])[uy]t(?= |$)/, "$1eet"));
  }
  senTail3(toks, lang, cur, set, { low, lem, tags, stop, names, isN, human, up, q });
}
// Järjestelmällisen haun korjaukset saamesta (B170-037–050, testaus 25.12.): kukin sääntö vaatii oman rakenteensa, muu jää ennalleen
function senTail3(toks, lang, cur, set0, { low, lem, tags, stop, names, isN, human, up, q }) {
  // Tyhjäksi: suomen set ei ota tyhjää sanaa, joten vastineluettelon alkuun pannaan tyhjä
  const set = (t, x) => { if (x || lang !== "fin") set0(t, x); else if (!t.fixed) { t.opts = ["", ...(t.opts || [])]; t.choice = 0; t.ruleLock = true; } };
  const en = lang === "eng", nb = lang === "nob", fi = lang === "fin", tg = (t) => String(t?.tg || ""), T = (t) => { let a = tags(t); if (!a.length && !tg(t) && t && typeof segAn === "function" && !names.has(t)) a = segAn(low(t)).filter((x) => x.pos === "N").map((x) => x.tag); return a.join("|") + "|" + tg(t); };
  const F = (t, k) => { const x = t?.ctx?.f?.[k]; return Array.isArray(x) ? x[0] : x; }, nom = (t) => /^PP\.Nom/.test(tg(t)), prt = (t) => /\.Prt\./.test(tg(t));
  const acc = (t) => !!t && (isN(t) || /\bSg\+Acc/.test(T(t)) && !t.name) && /Acc/.test(T(t)) && !/Nom|Loc|Ill|Com/.test(T(t)), PL = (t) => /Pl[.+]/.test(T(t)), animal = (t) => /^(beana|bussá|gáhttu|heasta|boazu|gussa|sávza|loddi|vuovssát)$/.test(lem(t));
  const sub = (t, a, b) => { const c = cur(t), x = c.replace(a, b); if (x !== c) set(t, x); return x !== c; }, hasV = (r, k = toks.length) => toks.slice(0, k).some((x) => r.test(lem(x)));
  const base = (t) => cur(t).replace(/^(?:the|a|an|some|to the|to) /, "");
  toks.forEach((t, i) => {
    if (t.fixed) return;
    const w = low(t), p = toks[i - 1], n = toks[i + 1], n2 = toks[i + 2], n3 = toks[i + 3], first = i === 0 || stop(p), open = n && !stop(t);
    if (tg(t) === "V.I.Pl2" && first) { if (en) sub(t, /^they (?=\S)/i, ""); if (nb) sub(t, /^(du|dere|de) (?=\S)/i, ""); }
    // Máhtte orru Oslos = Máhtte bor i Oslo (nimi, ei verbi máhttet)
    if (nb && i === 0 && t.clean === "Máhtte" && /^man /.test(cur(t)) && lem(n) === "orrut") { t.name = false; t.unknown = false; set(t, "Máhtte"); sub(n, /^man /, ""); }
    // Testauksen erä 3 (B170-063 – -066)
    if (fi) {
      const neg = toks.slice(0, i).some((x) => /^(in|it|ii|ean|eahppi|eaba|eat|ehpet|eai|ale|allet|igo|itgo|iigo|eaigo)$/.test(low(x)));
      const v = toks.slice(0, i).reverse().find((x) => /^V\./.test(tg(x)) || x.ctx?.pos === "V"), PRO = { mu: ["minun", "minut", "minua"], du: ["sinun", "sinut", "sinua"], su: ["hänen", "hänet", "häntä"], min: ["meidän", "meidät", "meitä"], din: ["teidän", "teidät", "teitä"], sin: ["heidän", "heidät", "heitä"] }[w];
      // Kohde ensin, verbi ja tekijä perässä: Beatnaga veahkeha bárdni = Koiraa auttaa poika, Mu oinnii Biret = Minut näki Biret
      const V1 = first && open && /^V\.(Prs|Prt)\.|^V\.(Prs|Prt)/.test(tg(n)) && SEN_TRANS.test(lem(n)) ? n : null;
      if (V1 && !stop(V1) && n2 && (nom(n2) || names.has(n2) || isN(n2) && /Nom/.test(T(n2)) && (!/Acc|Gen/.test(T(n2)) || low(n2) === (lem(n2) || "").toLowerCase() && /Sg3$/.test(tg(V1))))) {
        const par = SEN_PARV.test(lem(V1));
        if (PRO) { if (cur(t).toLowerCase() === PRO[0]) set(t, up(i, PRO[par ? 2 : 1])); }
        else if (acc(t)) { const f = F(t, PL(t) ? (par ? "Pl+Par" : "Pl+Nom") : par ? "Sg+Par" : "Sg+Gen"); if (f) set(t, up(i, f)); }
      }
      // Beana ciellá olbmo = haukkuu ihmistä; kohde heti verbin perässä
      if (acc(t) && v === p && p && !stop(p) && !(open && (isN(n) || n.ctx?.pos === "Po" || n.ctx?.pos === "A")) && (/^(gáskit|ciellat|cielahit|dearvvahit|rámidit|soaibmat)$/.test(lem(p)) || lem(p) === "geahččat")) { const f = F(t, PL(t) ? "Pl+Par" : "Sg+Par"); if (f) set(t, f); }
      if (PRO && p === v && v && SEN_PARV.test(lem(v)) && !(open && isN(n)) && cur(t) === PRO[0]) set(t, PRO[2]);
      // nimi kieltolauseessa perusmuodon näköisenä: in dovdda Ántte = en tunne Ánttea
      if (neg && v === p && p && lauseNameId(t.clean || "") && /^\p{Lu}/u.test(t.clean || "") && !(open && isN(n)) && /^V\.(CN|ConNeg)/.test(tg(p)) && SEN_TRANS.test(lem(p)) && !/[aä]$/.test(cur(t).slice(t.clean.length))) { t.name = false; t.unknown = false; set(t, senFinName(lem(t) && lauseNameId(lem(t)) ? lem(t) : t.clean, "Par")); }
      // ennen + partitiivi: ovdal Máhte = ennen Máhttea
      if (/^ovdal$/.test(low(p)) && !stop(p) && !(open && isN(n)) && low(n) !== "go") { const nm = names.has(t) || lauseNameId(lem(t)) ? lem(t) : ""; if (nm && low(t) !== nm.toLowerCase()) { t.name = false; t.unknown = false; set(t, senFinName(nm, "Par")); } else if (acc(t) && lem(t) !== "juovllat") { const f = F(t, PL(t) ? "Pl+Par" : "Sg+Par"); if (f) set(t, f); } }
      // gáfe sohkkariin = kahvia sokerin kanssa
      if (/^(sohkkariin|honnegiin)$/.test(w) && /^(gáffe|deadja|láibi|suohkat|čáhci)$/.test(lem(p))) { const f = F(t, "Sg+Gen"); if (f) set(t, `${f} kanssa`); }
      // Galle olbmo bohte? = Kuinka monta ihmistä tuli?
      if (low(toks[i - 2]) === "galle" && /Pl3$/.test(tg(t)) && !stop(p)) { const c = cur(t), x = c.replace(/^(tuli|läht?i|meni|asu|asui|ol|o)vat$/, (m, a) => ({ ol: "oli", o: "on" }[a] || a)).replace(/^(\p{L}+i)vat$/u, "$1").replace(/^(\p{L}+)t$/u, (m, a) => (/^(\p{L}*[aeiouyäö])v[aä]$/u.test(a) ? m : m)); if (x !== c) set(t, x); }
      if (w === "geas" && first && toks.some((x) => /^(oažžut|gullat|oastit|luoikkahit|jearrat)$/.test(lem(x)))) sub(t, /^(k)enestä$/i, "$1eneltä");
      if (w === "dan" && lem(p) === "oažžut" && !neg) sub(t, /^sitä$/, "sen");
      if (/^oažžut$/.test(lem(toks[1])) ? false : w === "dan" && !neg && hasV(/^oažžut$/, i) && stop(t)) sub(t, /^sitä$/, "sen");
      // Girji lei buorre = hyvä (ei hyvää)
      if (w === "buorre" && /^(lea|lei)$/.test(low(p)) && (!open || !isN(n)) && toks.slice(0, i - 1).some((x) => isN(x) && /Sg\+?\.?Nom/.test(T(x)))) sub(t, /^hyvää$/, "hyvä");
    }
    // Testauksen erä 4 (B170-067, -068)
    const G = (l, k) => { let r = null; try { r = all(`SELECT ${k} AS g FROM dictionary WHERE sme_lemma = ? AND pos = 'A' AND ${k} != '' LIMIT 1`, [l])[0]; } catch (e) { /* ei tietokantaa */ } return String(r?.g || "").split(/[,;(]/)[0].trim(); };
    const SA = typeof segAn === "function" ? (x) => segAn(low(x)) : () => [];
    // hui bártái = erittäin huono-onninen (adjektiivi, ei illatiivi onnettomuuteen)
    if (/[áu]i$/.test(w) && /^(hui|viehka|oalle|áibbas|menddo|issoras|nu)$/.test(low(p)) && !stop(p) && /Ill/.test(T(t)) && toks.slice(0, i).some((x) => lem(x) === "leat") && SA(t).some((a) => a.pos === "A" && a.tag === "Sg+Nom" && a.lemma === w)) {
      const g = en ? String(senRevGloss(w) || "").split(/[,;(]/)[0].trim() : G(w, fi ? "finnish_translation" : "nob_translation"); if (g) set(t, g); if (en) sub(p, /^to /, ""); }
    // Uksa lea lásas = døren er låst (sanakirjan adjektiivi lásas), ei "i glasset"; Dat lea ipmašis = merkelig (B170-072)
    if (nb && /^(lásas|ipmašis)$/.test(w) && !stop(p) && (stop(t) || !n || /^(ja|muhto|dahje)$/.test(low(n))) && (p ? toks.slice(Math.max(0, i - 3), i).some((x) => lem(x) === "leat") : w === "ipmašis")) set(t, w === "lásas" ? "låst" : "merkelig");
    // Son lea ovddasteaddji = a representative (ei "to represent")
    if (en && w === "ovddasteaddji" && /^to represent$/.test(cur(t)) && toks.slice(Math.max(0, i - 4), i).some((x) => lem(x) === "leat")) {
      const adj = p && lem(p) !== "leat" && SA(p).some((x) => x.pos === "A") && /^[a-z-]+$/.test(cur(p));
      if (adj) set(p, (/^[aeiou]/.test(cur(p)) ? "an " : "a ") + cur(p));
      set(t, adj ? "representative" : "a representative");
    }
    // Leago dat movttet = Is that in a good mood (ei "Is in that a good mood"); of or from ilman artikkelia
    if (en && w === "dat" && i > 0 && i <= 2 && /^(leago|leigo|go)$/.test(low(p)) && n && !toks[i + 2]) { const m = /^(in|to) that$/.exec(cur(t)); if (m) { set(t, "that"); set(n, `${m[1]} ${cur(n)}`); } }
    if (en && /^(an? )?of or from /.test(cur(t)) && /^(is|was|an?)$|\ban?$/.test(cur(p))) { set(t, cur(t).replace(/^an? /, "")); }
    // Dat lea várálaš = dangerous (sanakirjan englanti "who is well off" on väärä; fi vaarallinen, nb farlig)
    if (en && /^várála(š|čč)/.test(w) && /who is well off/.test(cur(t))) set(t, cur(t).replace(/who is well off/, "dangerous"));
    if (en && w === "eallilan" && /^ageds$/.test(cur(t))) set(t, "aged");  // Vánhemat leat eallilan: adjektiivilla ei monikkoa
    // Leago báiki dovddus = well-known, Uksa lea oainnus = visible (ei "in the feeling", "in opinion")
    if (en && /^(dovddus|oainnus)$/.test(w) && /^(in (the |an? )?(feeling|opinion|view)|(a )?which can be seen .*)$/.test(cur(t)) && (stop(t) || !n) && toks.slice(Math.max(0, i - 4), i).some((x) => lem(x) === "leat")) set(t, w === "dovddus" ? "well-known" : "visible");
    // Dat lea oppa máilbmi = en hel verden (ei "en hele verdenen")
    if (nb && w === "oppa" && lem(p) === "leat" && low(n) === "máilbmi" && /^hele$/.test(cur(t)) && /^verdenen$/.test(cur(n))) { set(t, "hel"); set(n, "verden"); }
    // Son lea buozus = syk / sick (fi sairas); sanakirjassa vain suomen merkitys, joten tuli "på sykdommen", "in the disease"
    if ((nb || en) && w === "buozus" && !stop(p) && toks.slice(Math.max(0, i - 5), i).some((x) => lem(x) === "leat")) {
      const o = [t, p].find((x) => /disease|illness|sykdom/.test(cur(x)));  // ikte buozus: ajan sana on jo siirretty perään
      if (o) set(o, en ? "sick" : toks.slice(Math.max(0, i - 5), i).some((x) => /Pl\.Nom/.test(T(x)) || /^(mii|dii|sii|moai|doai|soai)$/.test(low(x))) ? "syke" : "syk");
    }
    // basai lihtiid = washed dishes; BETAn kahden reitin konekäännös antoi containers (B170-072)
    if (en && w === "lihtiid" && toks.slice(Math.max(0, i - 3), i).some((x) => lem(x) === "bassat")) set(t, "dishes");
    // …, čilge Balto = selittää (čilget), ei selvisivät (čielgat): tekijä yksikössä
    if (w === "čilge" && open && (names.has(n) || /^\p{Lu}/u.test(n.clean || "") || /Sg\+?\.?Nom/.test(T(n)))) set(t, fi ? "selittää" : nb ? "forklarer" : "explains");
    // gávdnasiid doalahallat = pidätellä: sanakirjan ilmaus ilman tekijää ja loppumerkkiä on infinitiivi
    if (!n && i && i < 4 && !stop(t) && /^\p{Ll}/u.test(toks[0].clean || "") && /Prs\.Pl1|Prs\+Pl1/.test(tg(t) + tags(t).join()) && SA(t).some((a) => a.tag === "Inf") && !toks.slice(0, i).some((x) => nom(x) || /^[VL]\./.test(tg(x)) || /^N\.\S*Nom/.test(tg(x)))) {
      let g = ""; if (en) g = String(senRevGloss(w) || "").split(/[,;(]/)[0].trim().replace(/^to /, ""); else try { const r = all(`SELECT ${fi ? "finnish_translation" : "nob_translation"} AS g FROM dictionary WHERE sme_lemma = ? AND pos = 'V' LIMIT 1`, [w])[0]; g = String(r?.g || "").split(/[,;(]/)[0].trim(); } catch (e) { /* ei tietokantaa */ }
      if (fi && g) set(t, g); if (nb) { if (g) set(t, `å ${g}`); else sub(t, /^vi (?=\p{Ll})/u, "å "); }
      if (en && /^we /i.test(cur(toks[0]))) { const v = cur(toks[0]).replace(/^we /i, ""); set(toks[0], up(0, `to ${v}`)); }
    }
    if (fi) {
      // tekijä on lauseessa: guddet = kantavat, ei kannetaan
      if (/^V\.Prs\.Pl3/.test(tg(t)) && /[aä]{2}n(?!\p{L})/u.test(cur(t)) && p && !stop(p) && (/^(sii|siihan)$/.test(low(p)) || /Sg\+?\.?Nom/.test(T(p)) && low(toks[i - 2]) === "ja")) { const f = { guoddit: "kantavat", "gávppašit": "käyvät kauppaa" }[lem(t)]; if (f) set(t, f); }
      if (/PxSg1/.test(tags(t).join()) && low(p) !== "mu") { const f = { "áhčči": ["isä", "isäni"], eadni: ["äiti", "äitini"], viellja: ["veli", "veljeni"], oabbá: ["sisko", "siskoni"] }[lem(t)]; if (f && cur(t).toLowerCase() === f[0]) set(t, up(i, f[1])); }
      if (w === "duohtan" && hasV(/^jáhkkit$/, i)) set(t, "totena");
      if (/^A\.Sg\.Nom/.test(tg(t))) sub(t, /n(yt|ut)t[aä]$/, "n$1");
      if (w === "dilis" && /^(buori|buoret|dán|dan|váttis|seamma|heajos)$/.test(low(p))) { if (sub(t, /^tilanteesta$/, "tilanteessa")) sub(p, /st([aä])$/, "ss$1"); }
      if (w === "gilkkas" && isN(p) && /Gen/.test(T(p))) set(t, "kilkatus");
      if (/eaddji$/.test(w) || w === "dahkki") if (open && /^N\.Sg\.Nom/.test(tg(n)) && !human(n) && (w !== "dahkki" || /Ess/.test(T(p)))) { if (w === "dahkki") set(t, "tekevä"); else sub(t, /v([aä])n$/, "v$1"); }
      if (w === "ruohtti" && open && /^(vuoján|bohccos|bohcco|heargi|heasta|boazu|beana)$/.test(low(n))) set(t, up(i, /Loc/.test(T(n)) ? "laukkaavassa" : "laukkaava"));
      if (w === "mađe" && low(p) === "dan") set(t, "verran");
      if (w === "áigi" && /^(juovllaid|beassážiid)$/.test(low(p)) && !toks.some((x) => /^[VL]\./.test(tg(x)))) { set(p, low(p)[0] === "j" ? "joulun" : "pääsiäisen"); set(t, "aika"); }
      if (w === "áigi" && /^(juovllaid|beassážiid)$/.test(low(p)) && !stop(p) && toks.some((x) => /^V\./.test(tg(x)))) { set(p, low(p)[0] === "j" ? "joulun" : "pääsiäisen"); set(t, "aikaan"); }
      if (w === "ovdalaš" && low(n) === "áiggiid") set(t, "aikaisempina");
      // Gii du oinnii? = Kuka sinut näki?
      { const P = { mu: ["minut", "minua"], du: ["sinut", "sinua"], su: ["hänet", "häntä"], min: ["meidät", "meitä"], din: ["teidät", "teitä"], sin: ["heidät", "heitä"] }[w]; if (P && low(p) === "gii" && open && /^V\.(Prs|Prt)\.Sg3/.test(tg(n)) && SEN_TRANS.test(lem(n))) set(t, P[SEN_PARV.test(lem(n)) ? 1 : 0]); }
      // Biergu lea beatnagis = koiralla; Son bođii meahcis = metsästä
      if (/^N\.Sg\.Loc/.test(tg(t)) && p && lem(p) === "leat" && !stop(p) && (!n || stop(t)) && (human(t) || animal(t)) && i > 1 && isN(toks[i - 2]) && !human(toks[i - 2])) { const f = F(t, "Sg+Ade"); if (f) set(t, f); }
      if (/Loc/.test(T(t)) && !/Com/.test(T(t)) && isN(t) && p && !stop(p) && /^(boahtit|vuolgit)$/.test(lem(p)) && /^[VL]\./.test(tg(p))) sub(t, /ss([aä])$/, "st$1");
      // hupmat Bireha birra = puhua Biretistä; maŋŋel Máhte = Máhtten jälkeen
      if (w === "birra" && p && lauseNameId(lem(p)) && toks.slice(0, i).some((x) => /^(hupmat|hállat|muitalit|čállit|lohkat|gullat|diehtit|lávlut|ságastallat)$/.test(lem(x))) && !hasV(/^(jurddašit|jearrat)$/, i)) { const b = lem(p); p.name = false; p.unknown = false; set(p, `${/[aeiouyäöá]$/.test(b) ? b : b + "i"}st${SEN_VOWEL(b)}`); set(t, ""); }
      if (/^maŋŋ(el|il)$/.test(w) && open && low(n) !== "go" && lem(n) && lauseNameId(lem(n)) && low(n) !== lem(n).toLowerCase() && (stop(n) || !n2)) { n.name = false; n.unknown = false; set(t, up(i, senFinName(lem(n), "Gen"))); set(n, "jälkeen"); }
    }
    if (!fi && /^N\.Sg\.Loc/.test(tg(t)) && p && /^(lea|lei)$/.test(low(p)) && !stop(p) && (!n || stop(t)) && (human(t) || animal(t)) && i > 1 && isN(toks[i - 2]) && !human(toks[i - 2])) sub(t, /^(i|på|in|on|from|fra) /, en ? "with " : "hos ");
    if (en && /^(sii|siihan|mii|dii)$/.test(low(p)) && /^(they|we|you)$/i.test(cur(p))) sub(t, /^(we|they|you) (?=\p{Ll})/u, "");
    if (en && /^(áhččán|eadnán|vielján|oappán)$/.test(w) && low(p) !== "mu") { const c = cur(t).toLowerCase(); if (/^(father|mother|brother|sister)$/.test(c)) set(t, up(i, `my ${c}${open && (/^A\./.test(tg(n)) || isN(n)) ? "'s" : ""}`)); }
    // juovllaid áigi = juletid / Christmas time (ei "for … siden")
    if (!fi && w === "áigi" && /^(juovllaid|beassážiid)$/.test(low(p)) && !stop(p) && p) { const j = low(p)[0] === "j", v = toks.some((x) => /^[VL]\./.test(tg(x))); set(p, up(i - 1, nb ? `${v ? "i " : ""}${j ? "jule" : "påske"}tid${v ? "en" : ""}` : `${v ? "at " : ""}${j ? "Christmas" : "Easter"}`)); set(t, nb ? "" : "time"); }
    // Girji lea mus = The book is with me (ei "is I")
    if (en && /^(mus|dus|sus|mis|dis|sis)$/.test(w) && p && /^(lea|lei|leat|ledje)$/.test(low(p)) && i > 1 && isN(toks[i - 2]) && (!n || stop(t)) && /^(I|you|he|she|we|they)$/i.test(cur(t))) set(t, `with ${{ mus: "me", dus: "you", sus: "him", mis: "us", dis: "you", sis: "them" }[w]}`);
    // Mun ballen Máhtes = pelkäsin Máhttea / var redd for Máhtte / was afraid of Máhtte
    if (p && lem(p) === "ballat" && !stop(p) && lem(t) && lauseNameId(lem(t)) && /Loc/.test(tags(t).join())) { t.name = false; t.unknown = false; set(t, fi ? senFinName(lem(t), "Par") : lem(t)); }
    // Gii du oinnii? = Hvem så deg? / Who saw you?
    if (!fi && first && w === "gii" && open && n2 && (stop(n2) || !n3 || /^Adv/.test(tg(n3))) && /^V\.(Prs|Prt)\.Sg3/.test(tg(n2)) && SEN_TRANS.test(lem(n2))) {
      const o = { mu: ["me", "meg"], du: ["you", "deg"], su: ["him", "ham/henne"], min: ["us", "oss"], din: ["you", "dere"], sin: ["them", "dem"] }[low(n)]?.[en ? 0 : 1], v = cur(n2); if (o && v) { set(n, v); set(n2, o); } }
    // juhkat (juoda), ei juohkit (jakaa), kun kohde on juotavaa
    if (/^(juhkot|juhke)$/.test(w) && lem(t) === "juohkit" && open && /^(gáffe|deadja|mielki|čáhci|vuola|vuolla|viidni|buolliviidni|sáfta|limonáda|kakao|sjokoláda)$/.test(lem(n))) {
      set(t, up(i, w === "juhkot" ? (fi ? "juokaamme" : nb ? "la oss drikke" : "let's drink") : fi ? "joivat" : nb ? "drakk" : "drank")); if (fi) for (const x of low(n2) === "ja" && !stop(n) ? [n, n3] : [n]) if (x && acc(x)) { const f = F(x, "Sg+Par"); if (f) set(x, f); } }
    // Man boaris lea Máhtte? = How old is Máhtte?
    if (en && w === "man" && first && open && n2 && /^(lea|lei|leat|ledje)$/.test(low(n2)) && n3 && cur(n3) && /^A\.Sg\.Nom/.test(tg(n)) && /^how (is|was)$/i.test(cur(t))) { const m = /^how (is|was)$/i.exec(cur(t)); set(t, up(i, "how")); sub(n, /^(the|a|an) /, ""); set(n2, m[1]); }
    if (en && lem(t) === "geahččat" && open && (acc(n) || /^(mu|du|su|min|din|sin)$/.test(low(n)) && (stop(n) || !n2)) && !/^(filbma|TV|televišuvdna|prográmma|bigá|čiekčan|čiekčančiekču|spábbačiekčan)$/.test(lem(n))) sub(t, /(^| )(look|looks|looked)$/, "$1$2 at");
    if (en) {
      if (/^(lea|lei)$/.test(w) && i === 1 && !stop(p) && /^\p{Lu}/u.test(p.clean || "") && /^\p{Lu}\p{L}+$/u.test(cur(p)) && /Prop|Nom/.test(tags(p).join() + SA(p).map((a) => a.sub).join())) sub(t, /^there (is|was)$/, "$1");
      if (/^(lea|lei)$/.test(w) && !stop(p) && /^N\.Ess/.test(tg(p))) sub(t, /^there (is|was)$/, "$1");  // eaktun lea = as condition is
      if (w === "ovddimus") { if (open && /^in the /.test(cur(n)) && /Loc/.test(T(n))) { set(t, up(i, "in the first")); sub(n, /^in the /, ""); } else sub(t, /^most previous$/i, () => up(i, "first")); }
      if (w === "investeren" && i && !toks.some((x) => nom(x))) set(t, "investment");
      if (w === "čielggadusbarggus") set(t, up(i, "in the clarification work"));
      if (/eaddji$/.test(w) && open && /^N\.Sg\.Nom/.test(tg(n)) && !human(n)) sub(t, /'s$/, "");
    }
    if (nb) {
      if (w === "fárrui" && p) { const o = { mu: "meg", du: "deg", su: "ham/henne", min: "oss", din: "dere", sin: "dem" }[low(p)]; if (o && /^med$/.test(cur(t)) && /^(min|din|hans\/hennes|hans|vår|deres|sin)$/.test(cur(p))) set(p, o); }
      if (w === "ii" && low(n) === "leat" && low(n2) === "leamaš" && /^ikke$/.test(cur(t)) && /^har vært$/.test(cur(n2))) { set(t, "har"); set(n, "ikke"); set(n2, "vært"); }
      if (isN(t) && open && n.ctx?.pos === "Po" && low(n) === "badjel") { const f = F(t, "Sg+Indef"), d = F(t, "Sg+Def"), c = cur(t); for (const x of [f, d]) if (x && c === x + "s") set(t, x); }
    }
    // Borrot guoli! = Syökäämme kalaa! / Let's eat fish! (ei borrot = tulla syödyksi)
    if (first && !q && /ot$/.test(w) && tags(t).some((x) => /I(mprt)?[+.](Pl1|.*Pl1)/.test(x)) || first && !q && w === "borrot") {
      if (fi && w === "borrot") { set(t, "syökäämme"); if (acc(n)) { const f = F(n, PL(n) ? "Pl+Par" : "Sg+Par"); if (f) set(n, f); } }
      if (en && lem(t) === "vuolgit" && /^(to|we) /i.test(cur(t))) set(t, up(i, "let's go")); else if (en) sub(t, /^(to|we) (?=\p{Ll})/iu, () => up(i, "let's "));
    }
    // Beatnagis ballá mánná = Koiraa pelkää lapsi / Barnet er redd for hunden / The child is afraid of the dog
    if (first && open && n && lem(n) === "ballat" && !stop(n) && /Loc/.test(tags(t).join()) && n2 && (stop(n2) || !n3)) {
      if (fi) { const nm = lauseNameId(lem(t)) ? lem(t) : ""; const f = nm ? senFinName(nm, "Par") : F(t, PL(t) ? "Pl+Par" : "Sg+Par"); if (f) set(t, up(i, f)); }
      else if (nom(n2) || isN(n2) || names.has(n2) || lauseNameId(n2.clean || "")) {
        const gl = (x) => String(senRevGloss(x) || "").split(/[,;(]/)[0].trim().replace(/^(a|an|the) /, ""), past = /Prt/.test(tg(n)), who = lauseNameId(n2.clean || "") ? n2.clean : en ? gl(low(n2)) : F(n2, "Sg+Def"), ob = lauseNameId(lem(t)) ? lem(t) : en ? `the ${gl(lem(t)) || cur(t).replace(/^(in|from|on|at) (the |a |an )?/i, "")}` : F(t, PL(t) ? "Pl+Def" : "Sg+Def");
        if (who && ob && (who === n2.clean || !PL(n2))) { n2.name = false; n2.unknown = false; t.name = false; t.unknown = false; set(t, up(i, en && who !== n2.clean ? `the ${who}` : who)); set(n, en ? (past ? "was afraid of" : "is afraid of") : past ? "var redd for" : "er redd for"); set(n2, ob); }
      }
    }
    if (fi && first && names.has(t) && low(t) !== lem(t).toLowerCase() && lauseNameId(lem(t)) && /Acc/.test(T(t)) && open && /^V\.(Prs|Prt)/.test(tg(n)) && SEN_TRANS.test(lem(n)) && SEN_PARV.test(lem(n)) && !stop(n) && n2 && (stop(n2) || !n3)) { t.name = false; t.unknown = false; set(t, senFinName(lem(t), "Par")); }
    // Gean veahkeha Biret? = Who does Biret help? (tekijä verbin perässä)
    if (en && w === "gean" && first && q && open && n2 && (stop(n2) || !n3) && /^V\.(Prs|Prt)\.Sg3/.test(tg(n)) && lauseNameId(n2.clean || "")) {
      const v = /Prt/.test(tg(n)) ? String(senRevGloss(lem(n)) || "").split(/[,;(]/)[0].trim().replace(/^to /, "") : cur(n);
      if (/^[a-z]+( for| at)?$/.test(v)) { n2.name = false; n2.unknown = false; set(t, up(i, "who")); set(n, `${/Prt/.test(tg(n)) ? "did" : "does"} ${n2.clean}`); set(n2, v); }
    }
    if (en && w === "oaččungo" && (low(n) === "mun" || tags(n).includes("Inf") || tg(n) === "V.Inf")) { if (low(n) === "mun") { set(n, ""); if (n2) sub(n2, /^to /, ""); } else sub(n, /^to /, ""); set(t, up(i, "may I")); }
    if (en && w === "maidege" && toks.slice(0, i).some((x) => /^(in|it|ii|ean|eat|ehpet|eai)$/.test(low(x)))) sub(t, /^nothing$/, "anything");
    if (en && /^(mo|movt|mot)$/.test(w) && low(n) === "don" && /^veaj[aá]t$/.test(low(n2))) { set(t, up(i, "how")); set(n, "are"); set(n2, "you"); }
    if (nb && w === "movt" && low(n) === "don" && /^veaját$/.test(low(n2))) { set(t, up(i, "hvordan")); set(n, "har"); set(n2, "du det"); }
    if (nb && !q && i === 2 && /^(maŋŋel|maŋŋil|ovdal)$/.test(low(toks[0])) && low(toks[1]) !== "go" && isN(p) && nom(t) && stop(t) === false && stop(p) === false && open && /^V\.(Prs|Prt)\./.test(tg(n)) && /^\p{Ll}+$/u.test(cur(n)) && /^\p{Ll}+$/u.test(cur(t))) { const v = cur(n); set(n, cur(t)); set(t, v); }
    // Makkár biilla don ostet? = ostit, kjøpte, bought (ostet on myös parkkia-verbi)
    if (/^ostet$/.test(w) && low(p) === "don" && !toks.some((x) => /^(duollji|náhkki|duollje|sisti)$/.test(lem(x)))) { if (nb && /^barker$/.test(cur(p))) { set(p, "kjøpte"); set(t, "du"); } else set(t, fi ? "ostit" : nb ? "kjøpte" : q ? "buy" : "bought"); }
    if (en && w === "makkár" && i === 0) { const m = /^(.+ of) (did|do|does)$/i.exec(cur(t)), k = toks.slice(1, 5).find((x) => nom(x) && cur(x)); if (m && k) { set(t, m[1]); set(k, `${m[2]} ${cur(k)}`); } }
    // Beasango boahtit? = Saanko tulla, Får jeg komme, Do I get to come
    if (w === "beasango" && tg(n) === "V.Inf") { if (fi) sub(t, /^(p)ääsenkö$/i, (m) => up(i, "saanko")); if (nb) set(t, up(i, "får jeg")); if (en) sub(t, /^am i get to$/i, () => up(i, "do I get to")); }
    // Girji, maid mun lohken, lei buorre = The book, which I read, was good / Boken, som jeg leste, var god
    if (en && /^(maid|man|mii)$/.test(w) && i && stop(p) && /^,/.test(String(p.punct || "").trim()) && isN(p) && !human(p)) sub(t, /^what$/, "which");
    if (!fi && /^(lea|lei)$/.test(w) && i > 2 && stop(p) && /^A\.Sg\.Nom/.test(tg(n)) && isN(toks[0]) && /Nom/.test(T(toks[0])) && stop(toks[0]) && /^(maid|man|mii|gii|gean)$/.test(low(toks[1]))) {
      sub(t, /^(it|det) (?=(is|was|er|var)$)/, ""); if (nb && low(n) === "buorre" && !/et$/.test(F(toks[0], "Sg+Def") || "et")) sub(n, /^godt$/, "god"); }
    // Son bođii easkka = Han kom nettopp
    if (nb && w === "easkka" && /^V\.Prt/.test(tg(p)) && !open) sub(t, /^først$/, "nettopp");
    // Eat mii vuolgge = We don't leave; Ii oktage galgga vuolgit = Nobody should leave
    if (en && /^(eat|in|ehpet|eai)$/.test(w) && nom(n) && n2) { const s = cur(n).toLowerCase(), m = /^(i|we|you|they) (don't|didn't|do not)$/i.exec(cur(t)); if (m && (!s || s === m[1].toLowerCase() || s === `${m[2]} ${m[1]}`.toLowerCase())) { set(n, ""); } if (/^(we|i|you|they) /i.test(cur(n2)) && m) set(n2, cur(n2).replace(/^\p{L}+ /u, "")); }
    if (en && w === "galgga" && low(p) === "oktage" && low(toks[i - 2]) === "ii" && !cur(t)) set(t, "should");
    // Om seks måneder kommer jeg (verbi toiseksi)
    if (nb && !q && i === 3 && low(p) === "geahčen" && nom(t) && !stop(p) && open && /^V\.(Prs|Prt)\./.test(tg(n)) && /^\p{Ll}+$/u.test(cur(n)) && /^\p{Ll}+$/iu.test(cur(t))) { const v = cur(n); set(n, cur(t)); set(t, v); }
    if (/^(sohkkariin|honnegiin)$/.test(w) && /^(gáffe|deadja|láibi|suohkat|čáhci)$/.test(lem(p))) { const f = { s: ["med sukker", "with sugar"], h: ["med honning", "with honey"] }[w[0]]; if (!fi) set(t, f[nb ? 0 : 1]); }
    if (nb && lem(p) === "geahččat" && lem(t) === "filbma" && acc(t)) sub(t, /^i /, "på ");
    if (!fi && lem(t) === "ciellat" && open && acc(n)) { if (nb) sub(t, /^(gjør|gjødde)$/, (m) => (m === "gjør" ? "bjeffer på" : "bjeffet på")); if (en) sub(t, /^(bark|barks|barked)$/, "$1 at"); }
    // jáhkkit ahte = believe that; ahte Máhtes lea biila = that Máhtte has a car
    if (en && w === "ahte") sub(t, /^in that$/, "that");
    if (!fi && low(p) === "ahte" && lem(t) && lauseNameId(lem(t)) && /Sg\+Loc/.test(tags(t).join()) && !/Com/.test(tags(t).join()) && /^(lea|lei|leat|ledje)$/.test(low(n)) && isN(n2) && /Nom/.test(T(n2))) {
      const past = /^le(i|dje)$/.test(low(n)), ob = base(n2).replace(/^(et|en|ei) /, ""); t.name = false; t.unknown = false; set(t, lem(t)); set(n, en ? (past ? "had" : "has") : past ? "hadde" : "har");
      if (en && !PL(n2) && /^\p{Ll}+$/u.test(ob) && !SEN_MASS.test(ob)) set(n2, `${/^[aeiou]/.test(ob) ? "an" : "a"} ${ob}`);
    }
    // oidnen Bireha eatni = Biret's mother; girjji Máhte vieljas = from Máhtte's brother, fra Máhttes bror
    if (!fi && lem(t) && lauseNameId(lem(t)) && low(t) !== lem(t).toLowerCase() && /Gen/.test(T(t)) && !/Loc|Ill|Com/.test(T(t)) && open && human(n) && (isN(n) || /^(eatni|áhči|vielja|oappá|vieljas|oappás|áhčis|eatnis)$/.test(low(n)))) {
      const nm = lem(t), g = en ? `${nm}'s` : nm + (/[sxz]$/.test(nm) ? "'" : "s"), from = /^(vieljas|oappás|áhčis|eatnis)$|Loc/.test(low(n) + (/\.Loc/.test(tg(n)) ? "Loc" : "")) && hasV(/^(oažžut|gullat|oastit|luoikkahit)$/, i), bare = cur(n).replace(/^(?:from |fra |in |i |hos )?(?:the )?/, "");
      const k = String(F(n, "Sg+Indef") || "");
      t.name = false; t.unknown = false; set(t, (from ? (en ? "from " : "fra ") : "") + g); set(n, en ? bare : k || bare);
    }
    // Geas don ožžot dan? = Who did you get it from? / Hvem fikk du den av?
    if (!fi && w === "geas" && first && q && toks.some((x) => lem(x) === "oažžut")) { const e = [...toks].reverse().find((x) => cur(x)); if (e && e !== t && !/ (from|av|fra)$/.test(cur(e)) && /^(who|hvem)( did| do| does)?$/i.test(cur(t))) set(e, `${cur(e)} ${en ? "from" : "av"}`); }
    // Dearvvahat Bireha mu bealis (tervehdi / tervehdit) = Kerro Biretille terveisiä minulta, Hils Biret fra meg, Say hello to Biret from me
    if (/^(dearvvat|dearvvahat)$/.test(w) && first && n && lauseNameId(lem(n)) && low(n2) === "mu" && low(n3) === "bealis") {
      n.name = false; n.unknown = false; const im = w === "dearvvat", nm = lem(n);
      if (fi) { set(t, up(i, im ? "tervehdi" : "tervehdit")); set(n, senFinName(nm, "Par")); set(n2, "minun"); set(n3, "puolestani"); }
      else { set(t, en ? (im ? up(i, "greet") : up(i, "you greet")) : up(i, im ? "hils" : "du hilser")); set(n, nm); set(n2, en ? "from me" : "fra meg"); set(n3, ""); }
    }
    // Mu veahkeha son = He helps me; Su veahkehan mun = I help him; nb Ham
    if (!fi && first && /^(mu|du|su|min|din|sin)$/.test(w) && open && /^V\.(Prs|Prt)/.test(tg(n)) && SEN_TRANS.test(lem(n)) && !stop(n) && nom(n2) && (stop(n2) || !n3)) {
      const o = { mu: ["me", "meg"], du: ["you", "deg"], su: ["him", "ham/henne"], min: ["us", "oss"], din: ["you", "dere"], sin: ["them", "dem"] }[w][en ? 0 : 1], sm = /^(i|he|she|we|you|they) /i.exec(cur(n)), s = cur(n2) || sm?.[1] || "", vb = cur(n).replace(/^(i|he|she|we|you|they) /i, "");
      if (s && vb && !/ /.test(vb)) { set(t, up(i, s)); set(n, vb); set(n2, o); }
    }
    // Mánáid veahkehit váhnemat = The parents help the children
    if (en && /^V\.(Prs|Prt)/.test(tg(t)) && p && cur(p) && /Acc/.test(T(p)) && !/Loc|Ill|Com|Nom/.test(T(p)) && n && !stop(t) && /Pl.?Nom/.test(T(n)) && !/Acc|Gen/.test(T(n)) && !cur(n).startsWith("they")) sub(t, /^(we|they) (?=\p{Ll})/u, "");
    // Gii veahkeha / Gean Biret veahkeha? (englannissa tekijä apuverbin perään: Who does Biret help?)
    if (en && w === "gean" && first && q && names.has(n) && n2 && /^V\.(Prs|Prt)\.Sg3/.test(tg(n2)) && /^does |^did /.test(cur(n)) === false && /^(does|did) (?!\p{Lu})/u.test(cur(n2))) { const m = /^(does|did) (.+)$/.exec(cur(n2)); n.name = false; set(n, `${m[1]} ${lem(n)}`); set(n2, m[2]); }
    // Galle biilla dus leat? (yksikön genetiivi)
    if (en && w === "galle" && n && /Acc/.test(T(n)) && /^V\.Prt/.test(tg(n2)) && /^come$/.test(cur(n2))) set(n2, "came");
    // Máhte biila: nimen perusmuoto on Máhtte
    if (i <= 1 && /^\p{Lu}/u.test(t.clean || "") && open && isN(n) && lem(t) && lem(t) !== t.clean && lauseNameId(lem(t)) && /Gen/.test(T(t)) && !/Loc|Ill|Com/.test(T(t))) { const g = lem(t); t.name = false; t.unknown = false; set(t, fi ? senFinName(g, "Gen") : g + (en ? "'s" : /[sxz]$/.test(g) ? "'" : "s")); }
    // Sanaparit eivät saa muuttaa näitä (B170-037, -060): leago = onko (ei olla), dáin viesuin = näissä taloissa, girji = kirja
    if (fi && /go$/.test(w) && /^V|^-?$/.test(tg(t)) && /^(?:olla|tulla|\p{Ll}+(?:da|dä|ta|tä|la|lä|na|nä|ra|rä|a|ä))$/iu.test(cur(t)) && !/k[oö]$/.test(cur(t))) { const o = (t.opts || []).find((x) => /^\p{L}+k[oö]$/u.test(x)); if (o) set(t, /^\p{Lu}/u.test(cur(t)) ? o.charAt(0).toUpperCase() + o.slice(1) : o); }
    if (fi && /^(dáin|dain)$/.test(low(p)) && /Pl\+Loc/.test(T(t)) && / kanssa$/.test(cur(t))) { const f = F(t, "Pl+Ine"); if (f) set(t, f); }
    if (fi && lem(t) === "girji") { if (/^kirje/i.test(cur(t))) { const f = (t.opts || []).find((x) => /^kirja/i.test(x)) || (/Acc/.test(T(t)) ? "kirjan" : null); if (f) set(t, f); } }
    if (fi && lem(t) === "olmmái") sub(t, /^(kaveri|ystävä)$/i, "mies");
    if (i === 0 && w === "bures" && toks.filter((x) => !x.fixed && /\p{L}/u.test(x.clean || "")).length === 1) set(t, en ? "hello" : "hei");
    // bargat ilman kohdetta = work (Olbmát barget = The men work)
    if (en && lem(t) === "bargat" && !(n && !stop(t) && (/Acc/.test(T(n)) || /^(maid|maidege|dan|dán|juoidá|buot)$/.test(low(n)))) && !toks.some((x) => lem(x) === "bargu") && low(n) !== "go" && !toks.slice(0, i).some((x) => /^(maid|maidege|in|it|ii|ean|eat|ehpet|eai)$/.test(low(x)))) sub(t, /\b(do|does|did|done|doing)$/, (m) => ({ do: "work", does: "works", did: "worked", done: "worked", doing: "working" }[m]));
    if (fi && lem(t) === "mánnu" && low(n) === "geahčen" && /^kuun$/.test(cur(t))) set(t, "kuukauden");
    // Nisu, geainna mun hállen = som jeg snakket med, who I spoke with
    if ((nb || en) && /^(geainna|geaiguin)$/.test(w) && i && stop(p) && nom(n) && /^V\.Pr[st]\./.test(tg(n2)) && /^(som|who|whom|that)$/.test(cur(t))) set(n2, cur(n2) + (nb ? " med" : " with"));
    // Testauksen haku, erä 2 (B170-051 – -059, 25.12.)
    if (en && lem(p) === "boahtit" && tags(t).concat(typeof segAn === "function" ? segAn(t.clean).map((x) => x.tag) : []).some((x) => /^Sg\+Loc$/.test(x)) && /^\p{Lu}/u.test(t.clean || "")) sub(t, /^in (?=\p{Lu})/u, "from ");
    if (en && low(n) === "ja" && low(n3) === "gaskkas" && /^between /.test(cur(n2))) { set(t, "between " + (/^\p{Lu}/u.test(cur(t)) ? cur(t) : "the " + base(t))); sub(n2, /^between /, ""); }
    if (en && lem(t) === "dovdat" && n && (/^(mu|du|su|min|din|sin|munno|dudno|sudno)$/.test(low(n)) || names.has(n) || human(n))) sub(t, /^(.*?)\b(feel|feels|felt)$/i, (m, a, v) => a + { feel: "know", feels: "knows", felt: "knew" }[v.toLowerCase()]);
    // málestit = keittää, lage, cook; kohde perässä: ei kahta ruokaa
    { const M = { málestan: ["", "cook"], málestat: ["", "cook"], málesta: ["", "cooks"], málestit: ["", "cook"], málestehpet: ["", "cook"], málestin: ["p", "cooked"], málestedjen: ["p", "cooked"], málestii: ["p", "cooked"], málesteimmet: ["p", "cooked"], málestedje: ["p", "cooked"] }[w];
      if (M && !toks.slice(0, i).some((x) => /^(in|it|ii|eat|ehpet|eai)$/.test(low(x)))) { if (en) set(t, up(i, M[1])); if (nb) sub(t, /^(lager|lagde|laget) .*$/, (m, v) => (n && !stop(t) && /Acc/.test(T(n)) ? v : m)); if (fi) sub(t, /^(kei\p{Ll}+) ruokaa$/u, (m, v) => (n && !stop(t) && /Acc/.test(T(n)) ? v : m)); }
      if (en && M && lem(n) === "borramuš") set(n, base(n)); if (fi && M && lem(n) === "borramuš") set(n, "ruokaa"); }
    // gullat + illatiivi = kuulua, belong to
    if (/^gull[aá]t$/.test(lem(t)) && toks.slice(i + 1).some((x) => /Ill/.test(T(x)) || /^(munnje|dutnje|sutnje|midjiide|didjiide|sidjiide)$/.test(low(x)) || names.has(x) && /i$/.test(low(x)))) { if (en) sub(t, /^(hear|hears|heard)$/, (m) => ({ hear: "belong", hears: "belongs", heard: "belonged" }[m])); if (fi && /^V\.Pr[st]\.(Sg|Pl)3/.test(tg(t))) sub(t, /^(?:alkaa|alkoi|alkavat|alkoivat) kuulla$/, (m) => ({ alkaa: "kuuluu", alkoi: "kuului", alkavat: "kuuluvat", alkoivat: "kuuluivat" }[m.split(" ")[0]])), sub(t, /^kuul(ee|evat|i|ivat)$/, (m, e) => "kuul" + { ee: "uu", evat: "uvat", i: "ui", ivat: "uivat" }[e]); }
    if (nb && lem(t) === "lihkkat" && toks.some((x) => /^(diibmu|árrat|iđđes|iđđesárrat|maŋŋit|dii|bajás|seaŋggas)$/.test(low(x)))) sub(t, /^beveg(er|et|de) (meg|deg|seg|oss|dere)$/, (m, e) => (e === "er" ? "står opp" : "sto opp"));
    if (fi && w === "gahčai") sub(t, /^putoa$/, "putosi");
    // easkka + verbi = juuri, nettopp, just
    if (/^easkka$/.test(w) && /^V\./.test(tg(n))) { if (fi && !/PrfPrc/.test(tg(n))) sub(t, /^vasta$/, "juuri"); if (en) sub(t, /^just now$/, "just"); if (nb && /^V\.Prt/.test(tg(n)) && /^først$/i.test(cur(t))) { set(t, cur(n)); set(n, "nettopp"); } else if (nb) sub(t, /^først$/, "nettopp"); }
    // Ánne eadni = Ánnen äiti, Ánnes mor; oidnen Ántte = näin Ántten
    if (i === 0 && !stop(t) && /^\p{Lu}\p{Ll}+[eáa]$/u.test(t.clean || "") && lauseNameId(t.clean) && /^(eadni|áhčči|viellja|oabbá|bárdni|nieida|áhkku|ádjá|ustit|viessu|biila|beana|girji|mánná|eamit)$/.test(low(n)) && n2 && !stop(n)) { t.name = false; t.unknown = false; const b0 = lem(t) && lauseNameId(lem(t)) ? lem(t) : t.clean; if (fi) set(t, senFinName(b0, "Gen")); else set(t, b0 + (nb ? (/[sxz]$/.test(b0) ? "'" : "s") : "'s")); }
    if (fi && i >= 2 && names.has(t) && t.clean === lem(t) && /^V\.Pr[st]\.(Sg|Pl)[123]$/.test(tg(p)) && nom(toks[i - 2]) && /[aeiouyäöá]$/.test(t.clean) && /^(oaidnit|dovdat|deaivat|veahkehit|gullat|ráhkistit|gávdnat|bovdet|vuordit)$/.test(lem(p)) && /^\p{Lu}/u.test(t.clean)) { t.name = false; t.unknown = false; set(t, senFinName(t.clean, /^(oaidnit|dovdat|deaivat|gullat|gávdnat|bovdet)$/.test(lem(p)) ? "Gen" : "Par")); }
    // englanti ei käännä nimiä: Jovnna, Risten (kuten suomi ja norja)
    if (en && /^(Jovnna|Risten)/.test(t.clean || "")) sub(t, /\b(John|Christina)\b/, (m) => (m === "John" ? "Jovnna" : "Risten"));
    if (en && /^(Jovnna|Risten)$/.test(t.clean || "") && /^(John|Christina)$/.test(cur(t))) { t.name = false; t.unknown = false; set(t, t.clean); }
    if (en && /^to this$/.test(cur(t)) && w === "dán" && n && lem(p) === "addit" && /^\p{Lu}/u.test(n.clean || "")) { set(t, "this"); set(n, "to " + cur(n).replace(/^to /, "")); }
    if (en && /^M\./.test(tg(p)) && /^the \p{Ll}/u.test(cur(t)) && low(p) !== "okta" && isN(t)) set(t, base(t));
    if (en && w === "álo") sub(t, /^always's$/, "always");
    if (en && w === "muohttá" && toks.filter((x) => !x.fixed).length === 1) set(t, "it is snowing");
    if (en && w === "dárbu" && low(p) === "leat" && low(toks[i - 2]) === "ii") { sub(toks[i - 2], /^(i)t (isn't|is not)$/i, (m, a) => (a === "I" ? "There" : "there") + " is no"); }
    if (en && lem(t) === "orrut" && /^(siste|olgun)$/.test(low(n))) sub(t, /^(live|lives|lived)$/, (m) => ({ live: "are", lives: "is", lived: "were" }[m]));
    if (en && w === "ovddas" && /^in front of a /.test(cur(p))) sub(p, /^in front of a /, "in front of the ");
    if (nb && w === "ovddas" && /^for$/.test(cur(t)) && /s$/.test(cur(p)) && /^N\.Sg\.Gen/.test(tg(p))) { const d = cur(p).slice(0, -1); set(p, "foran"); set(t, d); }
    // Barggu maŋŋel mun manan = After work I go / Etter arbeidet går jeg
    if (i === 1 && /^(maŋŋel|maŋŋá|maŋŋil)$/.test(w) && isN(p) && /^PP\.Nom/.test(tg(n))) {
      if (en && /^after$/i.test(cur(t))) { const b = cur(p); set(p, "after"); set(t, b.toLowerCase()); }
      if (nb && n2 && /^V\.Pr[st]\./.test(tg(n2)) && !/ /.test(cur(n2))) { const v = cur(n2); set(n2, cur(n)); set(n, v); }
    }
    if (i === 0 && w === "bures" && names.has(n) && toks.filter((x) => !x.fixed).length === 2) set(t, en ? "hello" : "hei");
    if (fi && lem(t) === "deadja" && /Acc/.test(T(t)) && toks.slice(0, i).some((x) => /^(in|it|ii|eat|ehpet|eai)$/.test(low(x)))) set(t, "teetä");
    // almmá mu haga = ilman minua, uten meg, without me (sana kahdesti)
    if (w === "almmá" && open && toks.slice(i + 1, i + 5).some((x) => low(x) === "haga") && /^(ilman|uten|without)$/i.test(cur(t))) set(t, "");
    // olmmái yksin = mies (ei "ystävä")
    if (fi && lem(t) === "olmmái" && /^ystäv/i.test(cur(t))) sub(t, /^(y)stäv(ä|än|ää|älle|ältä|ällä|ässä|ästä|ään|änä|ät|ien|iä|ille|iltä|illä)$/i, (m, y, e) => up(y === "Y" ? 0 : 1, { "ä": "mies", "än": "miehen", "ää": "miestä", "älle": "miehelle", "ältä": "mieheltä", "ällä": "miehellä", "ässä": "miehessä", "ästä": "miehestä", "ään": "mieheen", "änä": "miehenä", "ät": "miehet", ien: "miesten", "iä": "miehiä", ille: "miehille", "iltä": "miehiltä", "illä": "miehillä" }[e]));
    // Saaja: beatnagii = koiralle, Geasa = Kenelle; gave the dog food; gav hunden mat
    const giveV = hasV(/^(addit|muitalit|čájehit|sáddet|luoikat|skeŋket|fállat|oastit|vuovdit|dadjat|bárdnat)$/);
    if (fi && /\+Ill|\.Ill/.test(T(t)) && isN(t) && animal(t) && giveV) { const f = F(t, PL(t) ? "Pl+All" : "Sg+All"); if (f) set(t, f); }
    if (fi && w === "geasa") sub(t, /^(k)eneen$/i, "$1enelle");
    if (!fi && /\.Ill/.test(tg(t)) && isN(t) && (human(t) || animal(t)) && lem(p) === "addit" && open && acc(n)) { if (en) { sub(t, /^to (?=the )/, ""); if (PL(t)) sub(t, /^to (?!the )/, "the "); } else sub(t, /^til /, ""); }
    // Geasa don addet girjji? = Who did you give the book to?; Geainna don boađát? = Who do you come with?
    if (!fi && /^gea(sa|inna)$/.test(w) && first && q && nom(n) && /^V\.(Prs|Prt)\./.test(tg(n2)) && !toks.slice(i + 3).some((x) => /^[VL]\./.test(tg(x)))) {
      const pr = w === "geasa" ? (en ? "to" : "til") : en ? "with" : "med", o = acc(n3) ? n3 : null;
      if (en && /^who$/i.test(cur(t)) && /^(you|i|he|she|we|they)$/i.test(cur(n))) { const g = String(senRevGloss(lem(n2)) || "").replace(/^to /, "") || ({ gave: "give", came: "come", went: "go" }[cur(n2)] || cur(n2)); set(n, `${prt(n2) ? "did" : /Sg3/.test(tg(n2)) ? "does" : "do"} ${cur(n) === "i" ? "I" : cur(n)}`); set(n2, lem(n2) === "addit" ? "give" : lem(n2) === "boahtit" ? "come" : g); const e = o || n2; set(e, `${cur(e)} ${pr}`); }
      if (nb && /^hvem$/i.test(cur(t)) && /^\p{Ll}+$/u.test(cur(n2))) { if (o) { const d = F(o, PL(o) ? "Pl+Def" : "Sg+Def"); set(o, `${d || cur(o)} ${pr}`); } else set(n, `${cur(n)} ${pr}`); }
    }
    // Galle máná dus leat? = How many children do you have? (loppu katosi)
    if (en && w === "galle" && /^how many$/i.test(cur(t)) && n && (isN(n) || /Sg\+Acc/.test(T(n))) && !cur(n) && /^(mus|dus|sus|mis|dis|sis)$/.test(low(n2)) && /^(leat|lea|ledje|lei)$/.test(low(n3))) {
      const g = String(senRevGloss(lem(n)) || "").split(/[,;(]/)[0].trim().replace(/^(a|an|the) /, ""); if (/^\p{Ll}+$/u.test(g)) { const past = /^le(i|dje)$/.test(low(n3)); set(n, senPlural(g)); set(n2, { mus: "do I", dus: "do you", sus: "does he", mis: "do we", dis: "do you", sis: "do they" }[low(n2)].replace(/^do(es)?/, past ? "did" : "$&")); set(n3, "have"); }
    }
    // Ii oktage boahtán = Nobody came; Dáppe ii leat oktage = täällä ei ole ketään, her er ingen, there isn't anyone here
    if (w === "ii" && low(n) === "oktage" && en && !q && /^(V\.CNP|V\.CN)$/.test(tg(n2)) && /^anyone$/.test(cur(n))) { set(t, ""); set(n, up(first ? 0 : 1, "nobody")); set(n2, senVerb(cur(n2).replace(/^to /, ""), tg(n2) === "V.CNP" ? "Prt" : "Prs", "Sg3")); }
    if (w === "oktage" && !q && /^leat$/.test(low(p)) && low(toks[i - 2]) === "ii") {
      if (fi) sub(t, /^yksikään$/, "ketään");
      if (nb && /^(en eneste|noen)$/.test(cur(t))) { const k = toks.slice(0, i).find((x) => cur(x) === "ikke"); if (k) { set(k, ""); set(t, "ingen"); } }
      if (en && i === 3 && /^(dáppe|doppe)$/.test(low(toks[0])) && /^isn't$/.test(cur(toks[1]))) { set(toks[0], "There"); set(t, `${cur(t)} ${low(toks[0]) === "dáppe" ? "here" : "there"}`); }
    }
    // jus sáhtášin = if I could, hvis jeg kunne
    if (/^V\.C\./.test(tg(t)) && lem(t) === "sáhttit") { if (en) sub(t, /\bcan$/, "could"); if (nb) sub(t, /ville kunne$/, "kunne"); }
    // Viessu huksejuvvui = The house was built (sanamuoto ilman apuverbiä)
    if (en && /juvv(ui|o|ojedje|ojit)$/.test(w) && /^\p{Ll}+$/u.test(cur(t)) && p && !stop(p) && /Nom/.test(T(p) + (isN(p) && low(p) === lem(p) ? "Nom" : ""))) set(t, `${{ ui: "was", o: "is", ojedje: "were", ojit: "are" }[/juvv(ui|ojedje|ojit|o)$/.exec(w)[1]]} ${senPP(cur(t))}`);
    // lohká iežas girjji = leser sin egen bok
    if (nb && lem(t) === "lohkat" && open && /^ieža[nts]$/.test(low(n)) && /^(girji|reive|aviisa|bláđđi|teaksta|máinnas|divtta|dikta|bargu|leaksu)$/.test(lem(n2))) sub(t, /\b(sier|sa)$/, (m) => (m === "sier" ? "leser" : "leste"));
    // luoikkahit … Birehis = borrow … from, låne … fra; váldit beavddis = from the table, pöydältä; reivve áhčis = from father
    if (lem(t) === "luoikkahit" && !toks.some((x) => /Ill/.test(T(x)))) { if (en) { sub(t, /\blend(s?)$/, "borrow$1"); sub(t, /\blent$/, "borrowed"); } if (nb) sub(t, / av noen$/, ""); }
    if (/^N\.(Sg|Pl)\.Loc/.test(tg(t)) && (hasV(/^(váldit|luoikkahit)$/, i) || human(t) && hasV(/^(oažžut|oastit|gullat)$/, i)) && !names.has(t)) {
      if (en) sub(t, /^(?:in|on|at) (the )?/, (m, a) => (a || /^(beavdi|láhtti|hildu|stuollu|skáhppe)$/.test(lem(t)) ? "from the " : "from "));
      if (fi && /^(beavdi|láhtti|hildu|stuollu)$/.test(lem(t)) && /st[aä]$/.test(cur(t))) { const f = F(t, PL(t) ? "Pl+Abl" : "Sg+Abl"); if (f) set(t, f); }
    }
    // Dat máksá čuođi ruvnno = It costs a hundred kroner
    if (en && lem(t) === "máksit" && toks.slice(i + 1, i + 5).some((x) => /^ruv(dnu|dno)$/.test(lem(x)) || /^ruvnnu|^ruvnno/.test(low(x))) && p && !nom(p)) { sub(t, /\bpay(s?)$/, "cost$1"); sub(t, /\bpaid$/, "cost"); if (low(p) === "dat" && /^that$/i.test(cur(p))) set(p, up(i - 1, "it")); }
    if (en && /^(ruvnno|ruvnnu)$/.test(w) && p && (/^M\./.test(tg(p)) || /^\d/.test(cur(p)))) { sub(t, /^crowns?$/, "kroner"); if (/^(hundred|thousand)$/.test(cur(p)) && !/^M\./.test(tg(toks[i - 2]))) set(p, `a ${cur(p)}`); }
    // Gos don boađát? = Mistä tulet, Hvor kommer du fra; Gean don oidnet? = Kenet sinä näit?
    if (w === "gos" && open && toks.slice(i + 1, i + 3).some((x) => /^(boahtit)$/.test(lem(x)) && /^V\.(Prs|Prt)/.test(tg(x)))) {
      if (fi) sub(t, /^(m)issä$/i, "$1istä");
      if (nb && nom(n) && /^hvor$/i.test(cur(t)) && !toks.some((x) => /(^| )fra$/.test(cur(x)))) set(n, `${cur(n)} fra`);
    }
    if (fi && w === "gean" && open && (nom(n) || names.has(n)) && /^kenen$/i.test(cur(t))) { const v = toks.slice(i + 1).find((x) => /^V\./.test(tg(x)) || x.ctx?.pos === "V"); if (v && !toks.slice(i + 1).some((x) => acc(x))) sub(t, /enen$/, /^(ráhkistit|veahkehit|vuordit|jearrat|guldalit|ohcat|giitit|váillahit|geahččat)$/.test(lem(v)) ? "etä" : "enet"); }
    if (fi && w === "dat" && /Nom/.test(T(t)) && lem(n) === "máksit") sub(t, /^sitä$/, "se");
    // Disdaga mun barggan = På tirsdag arbeider jeg (verbi toiseksi)
    if (nb && !q && nom(t) && (i === 1 || i === 2) && !toks.slice(0, i).some(stop) && open && /^[VL]\.(Prs|Prt)\./.test(tg(n)) && !n.fixed && /^(jeg|du|han|hun|vi|dere|de|det)$/.test(cur(t)) && toks.slice(0, i).every((x) => /^(boahtte|dán|dan|mannan|ihttin|ikte|odne|dál)$/.test(low(x)) || /(beaivi|vahkku|mánnu|jahki|eahket|iđit|idja|dálvi|geassi|giđđa|čakča|árga|dat|disdat|duorastat)$/.test(lem(x)) && /Gen|Loc|Acc/.test(T(x)))) {
      const m = /^(\p{Ll}+)( .+)?$/u.exec(cur(n)); if (m) { set(t, `${m[1]} ${cur(t)}`); set(n, (m[2] || "").trim()); }
    }
    // Oidnetgo don mu? = Så du meg? (pronominien järjestys)
    if (nb && q && nom(p) && /^(mu|du|su|min|din|sin)$/.test(w) && t.swapPrev) t.swapPrev = false;
    // Dáin viesuin orrot olbmot = I disse husene bor mennesker, Näissä taloissa asuu ihmisiä, … live people
    if (nb && /^(dáin|dain)$/.test(w) && open && /\.Pl\.Loc/.test(tg(n)) && /^(dette|det|disse|de)$/.test(cur(t))) { const m = /^(i|på|fra) (.+)$/.exec(cur(n)); if (m) { set(t, `${m[1]} ${w === "dáin" ? "disse" : "de"}`); set(n, m[2]); } }
    if (lem(t) === "orrut" && /^V\.(Prs|Prt)\.(Sg|Pl)3/.test(tg(t))) {
      const place = open && (/^(dáppe|doppe|dakko|dákko)$/.test(low(n)) || /Loc/.test(T(n))), who = low(p) === "gii" || human(p) || names.has(p), pl = /Pl3/.test(tg(t));
      if (who && place) { if (fi) sub(t, /^(on|ovat|oli|olivat)$/, (m) => ({ on: "asuu", ovat: "asuvat", oli: "asui", olivat: "asuivat" }[m])); if (nb) sub(t, /^(er|var)$/, (m) => (m === "er" ? "bor" : "bodde")); }
      if (/Loc/.test(T(p)) && open && isN(n) && human(n) && /Nom/.test(T(n))) {
        if (en) { sub(t, /^seems? to be$/, pl ? "live" : "lives"); sub(t, /^seemed to be$/, "lived"); }
        if (fi) { const x = F(n, PL(n) ? "Pl+Par" : "Sg+Nom"); if (x && sub(t, /^(on|ovat|oli|olivat|asuvat|asuivat)$/, (m) => (/^(oli|asui)/.test(m) ? "asui" : "asuu"))) set(n, x); }
      }
    }
    // peannain = kynällä; busse mielde = bussilla, med buss, by bus
    if (fi && /\.Com/.test(tg(t)) && / kanssa$/.test(cur(t)) && /^(peanna|blyánta|niibi|veahčir|ákšu|áksu|sáhppi|dihtor|dihtora|telefovdna|giehta|bastu|gáffal)$/.test(lem(t))) { const f = F(t, PL(t) ? "Pl+Ade" : "Sg+Ade"); if (f) set(t, f); }
    if (w === "mielde" && p && !stop(p) && /^(busse|biila|toga|girdi|fanas|skohter|fearga|fearja|sihkkel|trihkka)$/.test(lem(p)) && low(p) !== lem(p) + "s") {
      const f = F(p, "Sg+Ade"), g = { busse: "bus", biila: "car", toga: "train", girdi: "plane", fanas: "boat", skohter: "snowmobile", fearga: "ferry", fearja: "ferry", sihkkel: "bike", trihkka: "bike" }[lem(p)];
      if (fi && f) { set(p, f); set(t, ""); } if (nb && /^(med|sammen med)$/.test(cur(t))) { set(p, `med ${F(p, "Sg+Indef") || cur(p)}`); set(t, ""); } if (en) { set(p, `by ${g}`); set(t, ""); }
    }
    // jurddašit X birra = ajatella X:ää, tenke på, think about; muitalit/hállat … birra = X:stä
    if (w === "birra" && p && !stop(p)) {
      const th = hasV(/^jurddašit$/, i), sp = hasV(/^(hállat|muitalit|hupmat|čállit|lohkat|gullat|diehtit|jearrat)$/, i);
      if (fi && (th || sp) && /^(ympärillä|ympäri|ympärille)$/.test(cur(t))) { const nm = names.has(p) || lauseNameId(lem(p)), x = nm ? senFinName(lem(p), th ? "Par" : "Ela") : F(p, `${PL(p) ? "Pl" : "Sg"}+${th ? "Par" : "Ela"}`); if (x) { p.name = false; p.unknown = false; set(p, x); set(t, ""); } }
      if (fi && th && !cur(t)) sub(p, /^(minu|sinu|häne|mei|tei|hei)st[aä]$/, (m, b) => ({ minu: "minua", sinu: "sinua", "häne": "häntä", mei: "meitä", tei: "teitä", hei: "heitä" }[b]));
      if (nb && th) sub(t, /^om$/, "på");
      if (en && /^(around|about)$/.test(cur(t)) && (th || sp)) { const v = toks.slice(0, i).find((x) => / about$/.test(cur(x))); if (v) set(t, ""); else { set(t, ""); p.name = false; set(p, `about ${cur(p)}`); } }
      if (en && / about$/.test(cur(toks[i - 2])) ) sub(p, /^about /, "");
    }
    // guovtti beaivvi geahčen = kahden päivän päästä, in two days; jagis 1990 = vuonna 1990, in 1990; boahtte vahkus = ensi viikolla, next week
    if (w === "geahčen" && p && toks[i - 2] && !stop(p) && /^(beaivi|vahkku|mánnu|jahki|diibmu|minuhtta)$/.test(lem(p))) { const k = toks[i - 2]; if (en && !/^in /.test(cur(k))) { set(k, `in ${cur(k)}`); set(t, ""); } if (fi) { const f = lem(p) === "mánnu" ? "kuukauden" : F(p, "Sg+Gen"); if (f) set(p, f); } }
    if (w === "jagis" && open && /^\d{3,4}/.test(low(n) || String(n.clean))) { if (fi) sub(t, /^(v)uodessa$/i, "$1uonna"); if (en) sub(t, /^(i)n the year$/i, "$1n"); if (nb) sub(t, /^(i) året$/i, "$1"); }
    if (w === "boahtte" && open && /^(vahkus|vahku|jagis|jagi|mánus|mánu)$/.test(low(n))) {
      if (fi && /^seuraava(ssa|n|na)?$/i.test(cur(t))) { set(t, up(i, "ensi")); set(n, { v: "viikolla", j: "vuonna", m: "kuussa" }[low(n)[0]]); }
      if (en) sub(t, /^(i)n the next$/i, (m, a) => up(i, "next"));
    }
    // Ulkona oli kylmä (säätila: ei partitiivi); lukemassa kirjaa; kättään -> kätensä, washed his hands, vasket hendene sine
    if (fi && /^A\.Sg\.Nom/.test(tg(t)) && i >= 2 && toks.slice(0, i).some((x) => /^(olgun|dáppe|doppe|odne|ikte)$/.test(low(x))) && !toks.slice(0, i).some((x) => /Nom/.test(tg(x))) && /^(lea|lei)$/.test(low(p)) && /[aä]$/.test(cur(t)) && F(t, "Sg+Nom") && F(t, "Sg+Par") === cur(t)) set(t, F(t, "Sg+Nom"));
    else if (fi && /^(čoaskkis|buolaš|báhkas|liekkas|seavdnjat)$/.test(w) && /^(lea|lei)$/.test(low(p)) && !toks.slice(0, i - 1).some((x) => /Nom/.test(tg(x)))) sub(t, /^(kylm|pime|kuum|lämmin|lämmint)(ää|aa|ä)$/, (m, s, e) => (s === "kylm" ? "kylmä" : s === "pime" ? "pimeä" : s === "kuum" ? "kuuma" : m));
    if (fi && tg(p) === "V.ActEss" && !stop(p) && acc(t)) { const f = F(t, PL(t) ? "Pl+Par" : "Sg+Par"); if (f && /massa$|mässä$/.test(cur(p))) set(t, f); }
    if (fi && acc(t) && /^V\.I\./.test(tg(toks.find((x) => lem(x) === "addit"))) && /^(čáhci|gáffe|láibi|mielki|deadja|biebmu|vuodja|sohkar|sálti|vuola|ruhta|suohkka|málli|guolli|biergu)$/.test(lem(t)) && !/^(dan|dán)$/.test(low(p))) { const f = F(t, "Sg+Par"); if (f) set(t, f); }
    if ((/Pl\+Acc\+PxSg3/.test(T(t)) || en && /idis$/.test(w)) && /^(giehta|juolgi|bátni|čalbmi|biktasat|gápmagat)$/.test(lem(t)) && !(open && isN(n) && /Nom/.test(T(n)))) {
      if (fi) { const e = F(t, "Sg+Ess"); if (e && /ns[aä]$/.test(cur(t))) set(t, `${e.slice(0, -2)}ns${/[aou]/.test(e) ? "a" : "ä"}`); }
      if (en && /^\p{Ll}+$/u.test(cur(t))) set(t, `${toks.some((x) => low(x) === "sii") ? "their" : "his"} ${senPlural(cur(t).replace(/s$/, (m) => (/(teeth|feet)$/.test(cur(t)) ? m : "")))}`);
      if (nb) { const d = F(t, "Pl+Def"); if (d && !/ sin(e)?$/.test(cur(t))) set(t, `${d} sine`); }
    }
    // Máret lea váiban = Máret is tired
    if (en && /^(lea|lei)$/.test(w) && p && !stop(p) && (names.has(p) || p.unknown && /^\p{Lu}/u.test(p.clean || "")) && low(toks[i - 2]) !== "ja") { sub(t, /^are$/, "is"); sub(t, /^were$/, "was"); }
    // Bođiigo Biret ikte? = Did Biret come yesterday?; Oaččungo boahtit? = May I come?
    if (en && first && q && /go$/.test(w) && n && (names.has(n) || isN(n) && /Nom/.test(T(n)))) { const m = /^(did|does|do) (\p{Ll}+)$/iu.exec(cur(t)); if (m && cur(n)) { set(t, m[1]); set(n, `${cur(n)} ${m[2]}`); n.name = false; } }
    if (en && lem(t) === "oažžut" && open && tg(n) === "V.Inf") { if (/^do (i|we) get$/i.test(cur(t))) sub(t, /^do (i|we) get$/i, (m, s) => up(i, `may ${/^i$/i.test(s) ? "I" : "we"}`)); else sub(t, /\bget$/, "may"); }
    // In dieđe boahtágo son = I don't know if he comes, Jeg vet ikke om han kommer
    if (!fi && i && open && /go$/.test(w) && w.length > 3 && w !== "go" && !stop(p) && /^(diehtit|jearrat|gažadit|muitit|fuomášit)$/.test(lem(p)) && (nom(n) || names.has(n) || isN(n) && /Nom/.test(T(n)))) {
      if (nb && /^\p{Ll}+$/u.test(cur(t))) { const v = cur(t), x = names.has(n) ? lem(n) || n.clean : cur(n); if (names.has(n)) n.name = false; set(t, `om ${x}`); set(n, v); }
      if (en) {
        const a = /^(does|do|did)(?: (\p{Ll}+))?$/iu.exec(cur(t)), s = /^(\S+?(?:'s)?)(?: (\p{Ll}+))?$/u.exec(cur(n)), vb = a && (a[2] || s?.[2]), sb = s?.[1];
        if (a && vb && sb) { set(t, "if"); set(n, `${sb} ${a[1] === "do" ? vb : senVerb(vb, a[1] === "did" ? "Prt" : "Prs", a[1] === "did" ? "Sg1" : "Sg3")}`); }
        else if (/^(is|are|was|were|am)$/.test(cur(t)) && sb && !s[2]) { const v = cur(t); set(t, "if"); set(n, `${sb} ${v}`); }
      }
    }
  });
}
function senLast(toks, words) {
  toks.forEach((t, i) => {
    const a = senAgo(toks, i, "eng"); if (!a || !words[i] || !words[i - 1]) return;
    words[i - 1][0] = i === 1 ? a.charAt(0).toUpperCase() + a.slice(1, -4) : a.slice(0, -4); words[i][0] = "ago";
    const o = { his: "him", her: "her", my: "me", your: "you", our: "us", their: "them" }[String(words[i - 2]?.[0] || "")]; if (o && i > 2) words[i - 2][0] = o;
  });
  const ws = toks.map((t) => String(t?.clean || "").toLowerCase()), bus = ws.some((w) => /^bus(se|set|siin|siid|siidda|siiguin|sii|ses)$/.test(w)) && !ws.some((w) => /seahkk|seahka|lávk|lávka|poas|boš/.test(w));
  let prev = "";
  words.forEach((x) => {
    let c = String(x[0] || "");
    if (c === "you" && /\byou$/.test(prev)) x[0] = c = "";
    if (bus) x[0] = c = c.replace(/\bbag\b/, "bus").replace(/\bbags\b/, "buses");
    if (c || x[1]) prev = x[1] ? "" : c;
  });
  { const at = new Map(toks.map((t, i) => [t, i])); senTail(toks, "eng", (t) => { const x = words[at.get(t)]; return x ? String(x[0] || "") : ""; }, (t, x) => { const k = at.get(t); if (words[k]) words[k][0] = x; }); }
  return words;
}
function senSubjFix(toks, out) {
  const low = (t) => String(t?.clean || "").toLowerCase(), g = (k) => String(out[k]?.[0] || ""), put = (k, x) => { out[k][0] = x; }, IN = new Map(toks.map((t) => { let x = null; try { x = senTags(t); } catch (e) { /* ei jäsennystä */ } return [t, x || {}]; })), pos = (t) => t?.ctx?.pos || IN.get(t)?.pos, tags = (t) => t?.ctx?.tags || IN.get(t)?.tags || [], lm = (t) => t?.ctx?.lemma || t?.lemma || (t?.tg === "V.Inf" ? String(t.clean || "").toLowerCase() : senNounLemma(t));
  const FINV = /^[VL]\.(Prs|Prt|C)\.((?:Sg|Du|Pl)[123])$/, stop = (t) => /[,.;:!?]/.test(t?.punct || ""), prt = (t) => /\.Prt\./.test(t?.tg || ""), q = /\?/.test(toks[toks.length - 1]?.punct || "");
  const up = (o, x) => (/^\p{Lu}/u.test(o) ? x.charAt(0).toUpperCase() + x.slice(1) : x);
  const PW = /(^|\s)(I|you|he|she|it|we|they|there|who|he\/she)(\s|$|')/i;
  const isS = (t) => !/^iež/.test(low(t)) && !/^(Adv|CC|CS|Po|Pcle)$|^PR\..*(Loc|Ill|Com|Gen|Acc)/.test(t.tg || "") && !(t.tg === undefined && /^(Pl|Sg)\+(Gen|Acc)$/.test(tags(t)[0] || "") && !tags(t).some((x) => /Nom$/.test(x))) && (t.unknown || t.name && !/Loc|Ill|Gen/.test(t.tg || "") || /^(N|PP|PI|PD|PF|M)\.(..\.)?Nom/.test(t.tg || "") || !/\.(Acc|Gen|Loc|Ill|Com)|Attr|Ess|^[VL]/.test(t.tg || "") && ["N", "Pron", "Num", "A"].includes(pos(t)) && tags(t).some((x) => /(^|\+)Nom$/.test(x))
    || pos(t) === "Num" || /^(buot|buohkat|ollu|olu|juoga|mihkkege|oktage|muhtin|muhtun|eanas|galle|guhte|máŋggas|soames)$|mat$/.test(low(t)));
  toks.forEach((t, i) => {
    const n = toks[i + 1], p = toks[i - 1]; if (t.fixed) return;
    if (low(t) === "ovttas" && /^in together$/i.test(g(i))) put(i, up(g(i), "together"));
    // de sivulauseen jälkeen ei ole "yes" (Go boađán, de málestan = When I come, I cook)
    if (low(t) === "de" && /^(yes|yeah)$/i.test(g(i)) && i > 0 && stop(p) && toks.slice(0, i).some((x) => /^(go|jus|goas)$/.test(low(x)))) put(i, "then");
    // Lea go dus áigi? = Do you have time?
    if (i === 0 && q && /^L\.Prs\.|^L\.Prt\./.test(t.tg || "")) {
      const k = low(n) === "go" ? 2 : 1, P = { mus: "I", dus: "you", sus: "he", mis: "we", dis: "you", sis: "they" }[low(toks[k])];
      if (P && (k === 2 || /go$/.test(low(t))) && toks[k + 1] && !/^[VL]\./.test(toks[k + 1].tg || "")) { put(0, prt(t) ? "Did" : P === "he" ? "Does" : "Do"); if (k === 2) put(1, ""); put(k, `${P} have`); }
    }
    // orru leamen = seems to be
    if (lm(t) === "orrut" && /^(leamen|leame)$/.test(low(n)) && FINV.test(t.tg || "")) {
      const sb = toks.slice(0, i).some(isS), pl = /(Pl|Du)\d|Sg[12]/.test(t.tg); put(i, sb ? (prt(t) ? "seemed" : pl ? "seem" : "seems") : /Sg3/.test(t.tg) ? up(g(i), prt(t) ? "it seemed" : "it seems") : g(i)); put(i + 1, "to be");
    }
    // lohká iežas boahtit = says that he comes
    if (low(t) === "iežas" && n?.tg === "V.Inf" && /^(lohkat|dadjat|navdit|jáhkkit|gáddit)$/.test(lm(p)) && FINV.test(p.tg || "")) {
      if (lm(p) === "lohkat") put(i - 1, g(i - 1).replace(/\b(read|reads)$/i, prt(p) ? "said" : /Sg3/.test(p.tg) ? "says" : "say"));
      const pl = /Pl3|Du3/.test(p.tg); put(i, pl ? "that they" : "that he"); put(i + 1, senVerb(g(i + 1).replace(/^to /, ""), prt(p) ? "Prt" : "Prs", pl ? "Pl3" : "Sg3"));
    }
    // ii leat lohpi borgguhit = it is not allowed to smoke
    if (low(t) === "lohpi" && n?.tg === "V.Inf" && toks.slice(0, i).some((x) => /^L\./.test(x.tg || "")) && !toks.slice(0, i).some((x) => /^PP\.Loc|^N\..*Loc/.test(x.tg || "")) && /^(a |the )?permission$/.test(g(i))) put(i, "allowed");
  });
  toks.forEach((t, i) => {
    const w = low(t), n = toks[i + 1], p = toks[i - 1], c = g(i); if (t.fixed) return;
    if (w === "danin" && low(n) === "go") { put(i, up(c, "because")); put(i + 1, ""); const m = /^as (.*)$/.exec(g(i - 1)); if (m) put(i - 1, m[1]); }
    if (w === "ovdal" && low(n) === "go") { put(i, up(c, "before")); put(i + 1, ""); }
    if (/^(jagiid|beivviid|vahkuid|mánuid|diimmuid|gerddiid)$/.test(w) && /^(olu|ollu|máŋga)$/.test(low(p))) { put(i - 1, w === "gerddiid" ? "many" : "for many"); put(i, { jagiid: "years", beivviid: "days", vahkuid: "weeks", "mánuid": "months", diimmuid: "hours", gerddiid: "times" }[w]); }
    if (/^(juovllaide|beassážiidda)$/.test(w)) put(i, w[0] === "j" ? "for Christmas" : "for Easter");
    if (w === "fápmui" && toks.slice(0, i).some((x) => lm(x) === "boahtit")) put(i, "into force");
    if (w === "sullii") put(i, up(c, "about"));
    if (/^(two|three|four|five|six|seven|eight|nine|ten|\d+)$/i.test(g(i - 1)) && /^thousands$/.test(c)) put(i, "thousand");
    if (w === "maid" && /^(also|that|which)$/i.test(c) && toks.slice(Math.max(0, i - 3), i).some((x) => /^(jearrat|jearahit|diehtit|muitit|ipmirdit)$/.test(lm(x))) && /Nom|^[VL]\./.test(n?.tg || "")) { put(i, "what"); if (/^in /.test(g(i - 1))) put(i - 1, g(i - 1).replace(/^in (the )?/, "the ")); }
    if (/^PP\.Com/.test(t.tg || "") && !/with/.test(c)) { const P = { muinna: "me", duinna: "you", suinna: "him", minguin: "us", dinguin: "you", singuin: "them", munnuin: "us", dudnuin: "you", sudnuin: "them" }[w]; if (P) put(i, `with ${P}`); }
    if (w === "buohkaide") put(i, up(c, "to everyone"));
    if (/^V\.(Prs|Prt)\.(Pl|Du)/.test(t.tg || "") && toks.slice(Math.max(0, i - 3), i).some((x) => /^PR\..*Nom/.test(x.tg || ""))) for (let k = i; k >= Math.max(0, i - 2); k--) { const m = /^to ([a-z]+)((?: [a-z]+)*)$/.exec(g(k)); if (m) { put(k, senVerb(m[1], prt(t) ? "Prt" : "Prs", "Pl3") + m[2]); break; } }
    // Infinitiivi modaaliverbin jälkeen perusmuotoon (must answer, ei "must answered")
    if ((t.tg === "V.Inf" || !t.tg && tags(t).includes("Inf")) && /ed$/.test(c) && /\b(must|can|could|should|will|would|to)$/.test(g(i - 1))) { const r = senRevGloss(lm(t)); if (r) put(i, String(r).replace(/^to /, "").split(/[,;]/)[0]); }
    if (/;/.test(c)) put(i, c.split(";")[0].trim());
    { const NG = { in: "I", it: "you", eat: "we", "ehpet": "you" }[w]; if (NG && /^(can't|couldn't|don't|didn't|haven't|hadn't|won't|shouldn't|aren't|weren't)\b/i.test(c) && !toks.slice(0, i).some((x, q) => /^PP\.Nom/.test(x.tg || "") && !toks.slice(q, i).some(stop)) && !toks.slice(i + 1, i + 3).some((x) => /^PP\.Nom/.test(x.tg || ""))) put(i, i ? `${NG} ${c}` : `${NG} ${c.toLowerCase()}`); }
    // Monikon subjekti: Bargit eai leat = Workers haven't, Nuorat geavahit = Young people use
    if (/^[NA]\.Pl\.Nom$/.test(t.tg || "") && n && low(n) !== "go" && /^(they|we|you) /.test(g(i + 1)) && !stop(t)) {
      put(i + 1, g(i + 1).replace(/^(they|we|you) /, "")); const b = c.replace(/^(the|a|an) /i, "").toLowerCase();
      if (/^[a-z -]+$/i.test(b)) { const pl = /^A/.test(t.tg) || w === "nuorat" ? `${b} people` : /s$|people$|children$|men$/.test(b) ? b : senPlural(b); put(i, up(c, pl)); } }
    // dán mánus = this month; diibmu guđa = at six o'clock; min + N.Loc = on our website
    if (/^N\.Sg\.(Loc|Gen|Acc)/.test(t.tg || "") && /^(mánnu|vahkku|jahki|geassi|dálvi|giđđa|čakča|eahket)$/.test(lm(t)) && /^(this|that)$/i.test(g(i - 1))) put(i, { "mánnu": "month", vahkku: "week", jahki: "year", geassi: "summer", "dálvi": "winter", "giđđa": "spring", "čakča": "autumn", eahket: "evening" }[lm(t)]);
    if (w === "neahttasiiddus" || w === "neahttasiidduin") { put(i, w === "neahttasiiddus" ? "website" : "websites"); const O = { mu: "my", du: "your", su: "his", min: "our", din: "your", sin: "their" }[low(p)]; if (O) put(i - 1, `on ${O}`); else put(i, `on the ${g(i)}`); }
    if (w === "gávdnamis") put(i, "to be found");
    if (w === "dieđut" || w === "dieđuid") put(i, up(c, "information"));
    if (w === "dieđut" && /^are$/.test(g(i + 1))) put(i + 1, "is");
    if (w === "árgabeaivvi") put(i, "weekday");
    // Sanayhteyksiä: many new members, how many crowns, after we, first time, in that river, to Sámi kindergartens, such a
    if (/^(ollu|olu)$/.test(w) && /^much$/i.test(c)) { let q = i + 1; while (/^A\./.test(toks[q]?.tg || "") && !stop(toks[q])) q++; if (/^N\.Pl\./.test(toks[q]?.tg || "") || /s$/.test(g(q)) && /^[NA]/.test(toks[q]?.tg || "")) put(i, up(c, "many")); else if (/^(buohccit|olbmot|olbmuid|mánát|mánáid)$/.test(low(toks[i + 1]))) put(i, up(c, "many")); }
    if (w === "buohccit" && /^patient$/.test(c)) put(i, "patients");
    if (w === "galle" && n && /^N/.test(n.tg || "N") && toks.some((x) => /\?/.test(x.punct || ""))) { put(i, i ? "how many" : "How many"); const N1 = g(i + 1).replace(/^does /, "").replace(/^(the|a|an) /, ""); if (/^[a-z]+$/.test(N1)) put(i + 1, `${/s$|people$|children$/.test(N1) ? N1 : senPlural(N1)}${/^does /.test(g(i + 1)) ? " does" : ""}`); }
    if (lm(t) === "máksit" && toks.some((x) => /^(galle|ruvdno|ruvnnu|euro)$/.test(low(x))) && !toks.some((x) => /^PP\.Nom/.test(x.tg || ""))) put(i, c.replace(/\bpays\b/, "costs").replace(/\bpaid\b/, "cost").replace(/\bpay\b/, "cost"));
    if (/ do$/.test(c) && /^PP\.Nom/.test(n?.tg || "") && /^will\b/.test(g(i + 2))) { put(i, c.replace(/ do$/, " will")); put(i + 2, g(i + 2).replace(/^will ?/, "")); }
    if (lm(t) === "arvit" || w === "arvá" || w === "arvvii" && /dared/.test(c)) { if (!toks.slice(0, i).some((x) => /Nom/.test(x.tg || "")) && !/Nom/.test(n?.tg || "") && /dare/.test(c)) { put(i, w === "arvá" ? "it is raining" : "it rained"); if (i && /^[A-Z]/.test(g(0)) === false) { /* ennallaan */ } } }
    if (/^(mu|du|su|min|din|sin)$/.test(w) && /^(my|your|his|our|their)$/.test(c) && (stop(t) || !n || /^(Adv|V\.|PP\.Nom|CS)/.test(n.tg || ""))) put(i, { mu: "me", du: "you", su: "him", min: "us", din: "you", sin: "them" }[w]);
    if (/^(son|su|sutnje|suinna)$/.test(w) && /\b(he|him|his)\b/i.test(c) && typeof nobFem === "function" && nobFem(toks, i)) put(i, g(i).replace(/\bhe\b/, "she").replace(/\bHe\b/, "She").replace(/\bhim\b/, "her").replace(/\bhis\b/, "her"));
    if (/^\.?N\.|^N\./.test(t.tg || "") && /^in /.test(c) && toks.slice(Math.max(0, i - 2), i).some((x) => lm(x) === "fitnat" && x.tg !== "V.PrfPrc" || lm(x) === "fitnat")) put(i, c.slice(3));
    if (/^N\..*Ill|^A\.Attr/.test(t.tg || "") && /^to /.test(c) && toks.slice(Math.max(0, i - 2), i).some((x) => lm(x) === "liikot")) put(i, c.slice(3));
    if (/^the (some|commonly|usually|often|many|most|all)$/i.test(c)) put(i, up(c, c.slice(4).replace(/^commonly$/, "usually")));
    if (w === "dábálaččat") put(i, up(c, "usually"));
    if (t.tg === "V.Inf" && /^[a-z]+$/.test(c) && /^(lohpidit|vajáldahttit|háliidit|geahččalit|plánet|álgit|muitit|figgat)$/.test(lm(p)) && !/\bto$/.test(g(i - 1))) put(i, `to ${c}`);
    if (/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)$/.test(c) && i && !/^(before|after|until|every|next|last|this|on|and|or)$/i.test(g(i - 1)) && /^N/.test(t.tg || "") && !/Nom/.test(t.tg)) put(i, `on ${c}`);
    if (/^(máŋga|galle)$/.test(low(p)) && /^(year|month|week|day|hour|time|person|child|car|house|book)$/.test(c)) { put(i, { person: "people", child: "children" }[c] || `${c}s`); if (low(p) === "máŋga" && /^(year|month|week|day|hour)$/.test(c)) put(i - 1, `for ${g(i - 1)}`); }
    if (w === "miehtá" && /^(the )?(winter|summer|autumn|spring|day|night|year|week)$/.test(g(i + 1))) { put(i, up(c, "all")); put(i + 1, g(i + 1).replace(/^the /, "")); }
    if (w === "maŋŋonan" && lm(p) === "boahtit") put(i, "late");
    if (w === "oaivái" && toks.slice(Math.max(0, i - 5), i).some((x) => /^(bidjat|coggat|coggalit)$/.test(lm(x)))) put(i, "on your head");
    if (w === "gitta" && /^L\./.test(p?.tg || "") && toks.slice(0, i).some((x) => /^(gávpi|buvda|girjerájus|kántuvra|uksa|skuvla|museum|musea|poasta|báŋku|geaidnu|luodda|rádjá|restauráŋŋa|gáffa|\S*guovddáš|apotehka|šaldi|parkeren\S*)$/.test(lm(x)))) put(i, "closed");
    if (/^(sotnabeivviid|lávvordagaid|lávvardagaid|vuossárggaid|bearjadagaid|duorastagaid|disdagaid|maŋŋebárggaid|mánnodagaid|gaskavahkuid)$/.test(w)) put(i, `on ${{ so: "Sundays", "lá": "Saturdays", vu: "Mondays", be: "Fridays", du: "Thursdays", di: "Tuesdays", "ma": "Tuesdays", "má": "Mondays", ga: "Wednesdays" }[w.slice(0, 2)]}`);
    if (/^nuoraiguin$|^nuoraide$|^nuoraid$/.test(w) && /young/.test(c)) put(i, w === "nuoraiguin" ? "with young people" : w === "nuoraide" ? "to young people" : "young people");
    if (w === "mii" && i > 0 && /^we$/.test(c) && /^[VL]\.(Prs|Prt)\.Sg3/.test(n?.tg || "") && (/^N\./.test(p?.tg || "") || pos(p) === "N")) put(i, "that");
    if (w === "mainna" && i > 0 && !stop(p) && /^N\./.test(p?.tg || "")) put(i, "with which");
    if (w === "áiggi" && low(p) === "dan") { put(i - 1, i > 1 ? "at that" : "At that"); put(i, "time"); }
    if (w === "oktage" && toks.some((x) => /\?/.test(x.punct || "")) && !toks.some((x) => /^(in|it|ii|ean|eat|ehpet|eai)$/.test(low(x)))) put(i, "anyone");
    if (w === "jo" && /^yes$/.test(c)) put(i, "");
    if (/^(ruđat|ruđaid)$/.test(w) && /moneys$/.test(c)) put(i, c.replace(/moneys$/, "money"));
    if (lm(t) === "vuordit" && /\bwait(ed|s|ing)?$/.test(c) && (/^(N|PP|PD|A)\..*(Acc|Gen|Attr)/.test(n?.tg || "")) && !stop(t)) put(i, `${c} for`);
    if (w === "okta" && !stop(t)) for (let k = 1; k <= 3; k++) { const x = toks[i + k]; if (!x || stop(toks[i + k - 1])) break; if ((/^N\.Pl\.Loc/.test(x.tg || "") || !x.tg && tags(x).includes("Pl+Loc") || /^N\./.test(x.tg || "N.") && /in$/.test(low(x))) && /^in /.test(g(i + k))) { put(i, "one of"); const nm = k > 1 && /^[A-Z]/.test(g(i + 1)); if (nm && !/s$/.test(g(i + 1))) put(i + 1, `${g(i + 1)}'s`); put(i + k, g(i + k).replace(/^in (the )?/, nm || k > 1 ? "" : "the ")); if (!nm && k > 1) put(i, "one of the"); break; } }
    if (/^N\.Sg\.Loc/.test(t.tg || "") && /mánnu$/.test(lm(t)) && /^L\./.test(n?.tg || "") && i === 0 && !/^in/i.test(c)) { put(i, `In ${c}`); if (/^(has|had)$/.test(g(i + 1))) put(i + 1, g(i + 1) === "has" ? "it is" : "it was"); }
    if (/^(this|that|it)$/.test(c) && lm(n) === "máksit" && low(toks[i - 2]) === "galle") { put(i, `${prt(n) ? "did" : "does"} ${c}`); put(i + 1, "cost"); }
    if (/m[ie]s$/.test(w) && lm(p) === "heaitit" && /^[a-z]+$/.test(c)) put(i, `to ${c}`);
    if (/^(maŋŋil|maŋŋel|maŋŋá)$/.test(w) && low(n) === "go") { put(i, up(c, "after")); put(i + 1, ""); }
    if (w === "geardi" && /^(vuosttaš|vuosttas|nuppi|maŋimuš)$/.test(low(p))) { put(i, "time"); put(i - 1, g(i - 1).replace(/^a /, "the ")); if (low(n) === "go") put(i + 1, "that"); }
    if (/^northern lightses$/.test(c)) put(i, "northern lights");
    if (/^(mus|dus|sus|mis|dis|sis)$/.test(w) && toks.slice(Math.max(0, i - 4), i).some((x) => /^(jearrat|gullat|oažžut|oastit)$/.test(lm(x)))) put(i, `${toks.slice(Math.max(0, i - 4), i).some((x) => lm(x) === "jearrat") ? "" : "from "}${{ mus: "me", dus: "you", sus: "him", mis: "us", dis: "you", sis: "them" }[w]}`);
    if (w === "oassi" && /^(stuorámus|stuorimus|eanaš)$/.test(low(p)) && /^in /.test(g(i + 1))) { put(i - 1, i > 1 ? "most" : "Most"); put(i, "of"); put(i + 1, g(i + 1).replace(/^in (the )?/, "the ")); }
    if (w === "skuvllas" && toks.slice(Math.max(0, i - 3), i).some((x) => lm(x) === "vázzit")) put(i, "school");
    if (lm(t) === "bivdit" && toks.some((x, q) => Math.abs(q - i) < 4 && /^(guolli|luossa|dápmot|rávdu|čuovža)$/.test(lm(x)))) put(i, c.replace(/\brequested\b/, "fished").replace(/\brequest\b/, "fish").replace(/\brequests\b/, "fishes"));
    if (lm(t) === "rievdat" && !toks.some((x) => /^N.*Ill$/.test(x.tg || ""))) put(i, c.replace(/^modifies$/, "changes").replace(/^modified$/, "changed").replace(/^modify$/, "change"));
    if (/^(eai|eaige)$/.test(w) && low(n) === "buohkat") { const m = /^(?:they )?(don't|didn't|haven't|aren't|weren't|can't)$/i.exec(c); if (m) { put(i, up(c, "not")); put(i + 1, "everyone"); const v = g(i + 2); if (/^[a-z]+$/.test(v) && /^(don't|didn't)$/i.test(m[1])) put(i + 2, senVerb(v, /^didn/i.test(m[1]) ? "Prt" : "Prs", "Sg3")); } }
    if (/^so$/.test(c) && /^a(n)? /.test(g(i + 1))) put(i, "such");
    if (w === "vuordimin" && /^to wait$/.test(c)) put(i, "waiting");
    if (/^when$/i.test(g(i - 1)) && /^do (you|we|they|I)$/.test(c) && /^will /.test(g(i + 1))) { put(i, c.replace(/^do /, "will ")); put(i + 1, g(i + 1).slice(5)); }
    if (w === "don" && /^do you$/.test(c) && /^will /.test(g(i + 1))) { put(i, "will you"); put(i + 1, g(i + 1).slice(5)); }
    if (w === "fitnat" && [1, 2].some((k) => /^to (us|me|them|him)$/.test(g(i - k))) && !/\b(us|me|them|him)$/.test(c)) { const q = /^to (us|me|them|him)$/.test(g(i - 1)) ? i - 1 : i - 2; put(i, `to visit ${g(q).slice(3)}`); put(q, ""); }
    // Prepositio määritteiden eteen: in that river, to Sámi kindergartens
    { const m = /^(in|to|from|on|at|with) (?:the )?([a-z].*)$/.exec(c); if (m && p && !stop(p) && /^(N|A)\./.test(t.tg || "") && (/^(PD\.|A\.Attr)/.test(p.tg || "") || /^(sámi|sámegiel|juohke|buot|muhtin|iežas)$/.test(low(p))) && /^[A-Za-zÁá]+$/.test(g(i - 1)) && !/^(is|are|was|were)$/.test(g(i - 1)) && toks[i - 2] && lm(toks[i - 2]) !== "liikot") { const d = /^(this|that|these|those)$/.test(g(i - 1)); put(i, m[2]); put(i - 1, `${m[1]} ${d || !/ the /.test(c) ? "" : "the "}${g(i - 1)}`); } }
    if (/^in in the /.test(c)) put(i, c.slice(3));
    if (/^L\./.test(p?.tg || "")) {
      if (w === "mátkkis") put(i, tags(n).some((x) => /Ill/.test(x)) || /Ill/.test(n?.tg || "") || /^to /.test(g(i + 1)) ? "on the way" : "on a trip"); else if (w === "kurssas") put(i, "on a course"); else if (w === "skuvllas") put(i, "at school"); else if (w === "ruovttus") put(i, "at home"); else if (w === "barggus") put(i, "at work");
      else if (w === "luomus" && toks.slice(0, i).some((x) => /^PP\.Nom/.test(x.tg || "") || x.ctx?.human)) put(i, "on holiday"); }
    if (/^(fárrui|fárus)$/.test(w)) { const O = { mu: "me", du: "you", su: "him", min: "us", din: "you", sin: "them" }[low(p)]; if (O) { put(i - 1, w === "fárrui" ? O : `with ${O}`); put(i, w === "fárrui" ? "along" : ""); } else put(i, "along"); }
    if (/^N\.Sg\.Ill/.test(t.tg || "") && /^to [a-z]/.test(c) && toks.slice(Math.max(0, i - 4), i).some((x) => /^(bidjat|guođđit|luoitit)$/.test(lm(x)))) put(i, `${/^(beavdi|láhtti|stuollu|hildu|eana|geađgi|geaidnu)$/.test(lm(t)) ? "on" : "in"} the ${c.slice(3).replace(/^(the|a|an) /, "")}`);
    if (w === "eatnasat") put(i, up(c, "most people").replace(/^m/, i ? "m" : "M"));
    // Vertailu: eanet go = more than; guhkit go = longer than
    if (w === "go" && /^when$/i.test(c) && p && (/^(eanet|eambbo|unnit|guhkit|buoret|stuorát|boarráset|nuorat|ovdal)$/.test(low(p)) || tags(p).some((x) => /^Comp/.test(x)) || /^(eanet|eambbo|buorebut)$/.test(low(toks[i - 2]))) && !toks.slice(i + 1, i + 5).some((x) => FINV.test(x.tg || ""))) { put(i, "than"); if (low(p) === "guhkit") put(i - 1, "longer"); }
    // Relatiivi: girji mii lei = a book that was; niibi mas lea nađđa = a knife which has a handle
    if (/^PR\..*Nom/.test(t.tg || "") && i > 0 && /^(we|what|who|which|mii)$/i.test(c) && w === "mii" && (pos(p) === "N" || /^N\./.test(p.tg || ""))) put(i, "that");
    if (w === "mas" && i > 0 && /^N\./.test(p?.tg || "") && /^L\./.test(n?.tg || "")) { put(i, "that"); put(i + 1, prt(n) ? "had" : "has"); }
    // iežas + substantiivi = own
    if (/^iež(as|an|at|aset|amet|adet|attet)$/.test(w) && n && !stop(t) && /^[NA]\./.test(n.tg || "")) { const O = { iežan: "my", iežat: "your", iežamet: "our", iežadet: "your", iežattet: "your" }[w] || (w === "iežaset" || toks.slice(0, i).some((x) => /Pl\.Nom|Pl3/.test(x.tg || "")) ? "their" : "his"); put(i, `${O} own`); if (/^(the|a|an) /.test(g(i + 1))) put(i + 1, g(i + 1).replace(/^(the|a|an) /, "")); if (/^in the /.test(g(i + 1)) && /^(oahppat|gullat|oažžut)$/.test(lm(toks.slice(0, i).reverse().find((x) => /^V\./.test(x.tg || ""))))) { put(i, `from ${O} own`); put(i + 1, g(i + 1).replace(/^in the /, "")); } }
    { const R = { alccesan: "myself", alccesat: "yourself", alccesis: "himself", alcceseamet: "ourselves", alcceseattet: "yourselves", alcceseaset: "themselves" }[w]; if (R) put(i, `for ${R}`); }
    // lea rabas = is open (ei perfekti)
    if ((/^A\./.test(t.tg || "") || w === "rabas") && /^L\.Prs/.test(p?.tg || "") && /(^| )(has|have)$/.test(g(i - 1)) && !toks.slice(0, i - 1).some((x) => /Loc/.test(x.tg || ""))) put(i - 1, g(i - 1).replace(/has$/, "is").replace(/have$/, /^I /.test(g(i - 1)) ? "am" : "are"));
    // Infinitiivi ei ole "we take": Muitte váldit = Remember to take
    if (t.tg === "V.Inf" && /^we [a-z]/.test(c)) put(i, `to ${c.slice(3)}`);
    if (t.tg === "V.Inf" && /^[a-z]+$/.test(c) && /^(mu|du|su|min|din|sin)$/.test(low(p)) && /^(bivdit|ávžžuhit|gohččut)$/.test(lm(toks[i - 2]))) put(i, `to ${c}`);
    // Postpositio substantiivin eteen: luotta rastá = across the track, láhtti vuollái = under the floor, jagi loahpas = at the end of
    const PO = { guoras: "by", alde: "on", ala: "onto", lahka: "near", "rastá": "across", "vuollái": "under", vuolde: "under", vuolábealde: "below", bokte: "by", "čađa": "through", badjel: "over", bajábealde: "above", "bálddas": "next to", "maŋábealde": "behind", ovddabealde: "in front of", "rádjái": "until", siste: "inside", sisa: "into", "geahčái": "to the end of", loahpas: "at the end of", "mielde": "along", "vuostá": "against", gaskkas: "between", "birrasis": "around" }[w];
    if (PO && p && !stop(p) && c && /^(N|M)\.(Sg|Pl)\.(Gen|Acc)/.test(p.tg || "") || PO && w === "rádjái" && /o'clock$/.test(g(i - 1)) || w === "loahpas" && /mánu$/.test(low(p))) {
      let k = i - 1; while (k > 0 && !stop(toks[k - 1]) && (/^(PD|PP)\..*Gen|^PD\.|^A\.Attr|^M\./.test(toks[k - 1].tg || "") || /^diibmu$/.test(low(toks[k - 1])))) k--;
      while (k < i - 1 && !g(k)) k++;
      if (/^at$/.test(g(k))) put(k, "");
      while (k < i - 1 && !g(k)) k++;
      const np = g(k).replace(/^(at|in|on) /, ""), art = k === i - 1 && /^[a-z]/.test(np) && !/^(the|a|an|my|your|his|her|our|their|this|that|six|five|four|three|two|one)\b|o'clock/.test(np) ? "the " : "";
      if (!new RegExp(`(^| )${PO.split(" ")[0]}( |$)`).test(g(k)) && !/^[(]/.test(np)) { put(k, `${PO} ${w === "bokte" ? "" : art}${np}`); put(i, ""); } }
    // Mennyt aika relatiivin jälkeen: bohcco mat manne = reindeer that went
    if (/^V\.Prt\./.test(t.tg || "") && /^PR\./.test(p?.tg || "")) { const b0 = String(senRevGloss(lm(t)) || "").replace(/^to /, "").split(/[,;]/)[0].trim(); if (b0 && c === b0) put(i, senVerb(`to ${b0}`, "Prt", "Pl3")); }
    // Toinen infinitiivi samassa lauseessa: leave with us to fish
    if (t.tg === "V.Inf" && /^[a-z]+$/.test(c) && p && !/^(ja|dahje)$/.test(low(p)) && !/^[VL]\./.test(p.tg || "") && !/\b(to|not)$/.test(g(i - 1))) { let k = i - 1; while (k >= 0 && !stop(toks[k]) && toks[k].tg !== "V.Inf" && !/^(ja|dahje|go|ahte)$/.test(low(toks[k]))) k--; if (k >= 0 && toks[k].tg === "V.Inf" && !stop(toks[k]) && !SEN_MODAL[lm(toks[k])]) put(i, `to ${c}`); }
    // In Kautokeino they live about 2000 people -> live
    if (/^they [a-z]+$/.test(c) && /\.Pl3$/.test(t.tg || "") && toks.slice(i + 1, i + 5).some((x, q) => pos(x) === "Num" && !toks.slice(i + 1, i + 2 + q).some(stop)) && i > 0) put(i, c.slice(5));
  });
  // Toinen kierros (25.12.2026): asked the children to clean, taught me, worked the whole day, how … is used, sits by the window
  toks.forEach((t, i) => {
    let c = g(i); const w = low(t), p = toks[i - 1], n = toks[i + 1], put = (k, x) => { out[k][0] = x; if (k === i) c = x; }; if (t.fixed || !c) return;
    const back = (re, d) => { for (let k = i - 1; k >= Math.max(0, i - d); k--) { if (stop(toks[k])) return -1; if (re.test(lm(toks[k]))) return k; } return -1; };
    if (t.tg === "V.Inf" && /^[a-z]+$/.test(c) && /^N\..*(Acc|Gen)|^PP\.(Acc|Gen)/.test(p?.tg || "") && !/\bto$/.test(g(i - 1))) { const k = back(/^(bivdit|ávžžuhit|gohččut|oahpahit|veahkehit|rávvet)$/, 4); if (k >= 0) { put(i, `to ${c}`); if (lm(toks[k]) === "bivdit") put(k, g(k).replace(/request(ed)?\b/, "ask$1").replace(/requests\b/, "asks")); } }
    if (/^to (me|you|him|her|us|them)$/.test(c) && back(/^(oahpahit|muitalit|čájehit|addit|fállat|sáddet|lohpidit)$/, 2) >= 0 && lm(p) !== "dadjat" && !/^(told|tell|tells|explain|explained|explains|says|said|say)$/.test(g(i - 1)) && n && !stop(t)) put(i, c.slice(3));
    if (/^to (me|you|him|her|us|them)$/.test(c) && /\b(told|tell|tells)$/.test(g(i - 1))) put(i, c.slice(3));
    if (lm(t) === "bargat" && /\b(done|do|does|did|doing)$/.test(c) && toks.slice(i + 1, i + 4).some((x, q) => /^(beaivi|idja|vahkku|jahki|diibmu|mánnu|geassi|dálvi)$/.test(lm(x)) && !toks.slice(i, i + 1 + q).some(stop))) put(i, c.replace(/(done|do|does|did|doing)$/, (m) => ({ done: "worked", do: "work", does: "works", did: "worked", doing: "working" }[m])));
    if (/uvvo$|uvvojit$|uvvui$|uvvojedje$/.test(w)) { const m = /^to ([a-z]+)$/.exec(c); if (m && i && !/^[VL]\./.test(p?.tg || "")) put(i, `${/uvvo$/.test(w) ? "is" : /uvvojit$/.test(w) ? "are" : /uvvui$/.test(w) ? "was" : "were"} ${senVerb(`to ${m[1]}`, "PrfPrc", "") || m[1]}`); if (i > 1 && /^[a-z]+$/.test(g(i - 1)) && /^N\.Sg\.Nom/.test(p?.tg || "")) put(i - 1, `the ${g(i - 1)}`); }
    if (/^whole$/.test(c) && w === "olles" && n && !stop(t) && !/^(the|a|my|your|his|her|our|their|this|that)$/i.test(g(i - 1))) put(i, "the whole");
    if (/^(Eadni|Áhčči|Áhkku|Áddjá)$/.test(t.clean || "") && i === 0 && /^The [a-z]+$/.test(c)) put(i, c.charAt(4).toUpperCase() + c.slice(5));
    if (w === "de" && /^(yes|yeah)$/i.test(c) && i > 0) put(i, "");
    if (/^\[mas\]$/.test(c) || w === "mas" && /^\[/.test(c)) put(i, "in which");
    if (w === "birra" && /^(around|about)$/.test(c) && p && !stop(p) && /\.(Gen|Acc|Loc)/.test(p.tg || "")) {
      let k = i - 1; while (k > 0 && !stop(toks[k - 1]) && (/^(PD|PP|PF)\..*Gen|^PD\.|^A\.Attr|^M\./.test(toks[k - 1].tg || "") || /^iež/.test(low(toks[k - 1])))) k--;
      const pr = toks.slice(0, k).some((x) => /^(muitalit|hállat|hupmat|čállit|lohkat|gullat|jearrat|jurddašit|digaštallat|ságastallat|diehtit|oahppat)$/.test(lm(x))) ? "about" : /^(dolla|beavdi|viessu|jávri)$/.test(lm(p)) ? "around" : c;
      if (!/^(around|about) /.test(g(k))) { put(k, `${pr} ${g(k).replace(/^(in|at|on) /, "")}`); put(i, ""); } }
    if (/^(eatnagat|eatnagiid)$/.test(w) && /man(y|ies)/.test(c)) put(i, i ? "many" : "Many");
    if (w === "fuolas" && /^L\./.test(p?.tg || "") && /care/.test(c)) put(i, "worried");
    if (w === "go" && /^than$/.test(c) && /^[VL]\.(Prs|Prt)/.test(n?.tg || "") && !tags(p).some((x) => /^Comp/.test(x))) put(i, "when");
    if (lm(t) === "šaddat" && low(n) === "stuorisin" && low(p) === "go" && /^(it )?bec(omes|ame|ome)$|^grows?$/.test(c)) { const s0 = toks.slice(0, i).find((x) => /Nom/.test(x.tg || "")), P = /^PP\.Nom\.Sg1/.test(s0?.tg || "") ? "I" : /^PP\.Nom\.Sg2/.test(s0?.tg || "") ? "you" : /Pl/.test(s0?.tg || "") ? "they" : typeof nobFem === "function" && nobFem(toks, i) ? "she" : "he"; put(i, `${P} ${prt(t) ? "grew" : /^(he|she)$/.test(P) ? "grows" : "grow"}`); put(i + 1, "up"); }
    if (/^(a|an) [a-z]+s$/.test(c) && /^N\.Pl/.test(t.tg || "")) put(i, c.replace(/^an? /, ""));
    if (w === "eahkediid" && /^evenings$/.test(c)) put(i, "in the evenings");
    if (w === "beaivet") put(i, up(c, "during the day"));
    if (w === "jagiid" && /^(maŋimuš|maŋemus|maŋimus)$/.test(low(p))) { put(i - 1, "in recent"); put(i, "years"); }
    if (w === "oaivái" && toks.slice(Math.max(0, i - 5), i).some((x) => /^(bidjat|coggat|coggalit|bija|bijai|bidjen)$/.test(low(x)))) put(i, "on your head");
    if (/^(muhtin|muhtun)$/.test(w) && /^(some|a certain)$/i.test(c) && /^[VL]\.(Prs|Prt)/.test(n?.tg || "")) put(i, up(c, "someone"));
    if (lm(t) === "vuokta" && /hairs$/.test(c)) put(i, c.replace(/hairs$/, "hair"));
    if (w === "boares" && /^(áigge|áiggi)$/.test(low(n))) { put(i, i ? "in the old" : "In the old"); put(i + 1, "days"); }
    if (w === "guldalit" || lm(t) === "guldalit") { if (/^(N|PP|PD|A|PI)\./.test(n?.tg || "") && !stop(t) && !/^to\b/.test(g(i + 1)) && /\blisten(ed|s)?$/.test(c)) put(i, `${c} to`); }
    if (lm(t) === "atnit" && low(n) === "ahte") put(i, c.replace(/\b(use|uses|used|have|has|had|keep|keeps|kept)$/, (m) => (/ed$|had|kept/.test(m) ? "thought" : /s$/.test(m) ? "thinks" : "think")));
    if (/^N\..*Ill/.test(t.tg || "") && /^[a-z]+$/.test(c) && back(/^(addit|juolludit|sáddet|lohpidit)$/, 4) >= 0) put(i, `to ${c}`);
    if ((lm(t) === "beassat" || low(t) === "beassat") && (n?.tg === "V.Inf" || toks[i + 2]?.tg === "V.Inf" && /^Adv/.test(n?.tg || ""))) { put(i, c.replace(/(are |is |were |was )?(released|release|releases|escape|escaped|get|gets|got|be released)$/, (m) => (prt(t) ? "got to" : /Sg3/.test(t.tg || "") ? "gets to" : "get to"))); put(i + 1, g(i + 1).replace(/^to /, "")); }
    if (w === "árgabeivviid") put(i, "on weekdays");
    if (t.tg === "V.Inf" && /^thought about$|^think about$/.test(g(i - 1)) && lm(p) === "jurddašit") put(i - 1, prt(p) || /PrfPrc/.test(p.tg || "") ? "planned to" : "plan to");
    if (lm(t) === "oassálastit" && /participants?$/.test(c)) { put(i, t.tg === "V.Inf" ? "to participate" : "participate"); if (/^to /.test(g(i + 1))) put(i + 1, g(i + 1).replace(/^to /, "in ")); }
    if (i === 0 && low(t) === "sii" && /^They$/.test(c) && /^PR\.Pl\.Nom/.test(n?.tg || "")) put(i, "Those");
    if (t.tg === "V.Inf" && /^[a-z]+$/.test(c) && /^L\./.test(p?.tg || "") && /^(ulbmil|áigumuš|bargu|mihttomearri|jurdda|dárbu)$/.test(low(toks[i - 2]))) { put(i, `to ${c}`); if (low(n) === "ja" && toks[i + 2]?.tg === "V.Inf") put(i + 2, g(i + 2).replace(/^to /, "")); }
    if (/^N\.Sg\.Com/.test(t.tg || "") && VEH_EN.test(lm(t)) && !/^(by|with|on) /.test(c)) put(i, `by ${c.replace(/^(the|a|an) /, "")}`);
    if (/^N\.Sg\.Com/.test(t.tg || "") && VEH_EN.test(lm(t)) && /^with (the |a |an )?/.test(c) && !/^A|^PP/.test(p?.tg || "")) put(i, c.replace(/^with (the |a |an )?/, "by "));
    if (lm(t) === "geahččat" && toks.slice(i + 1, i + 3).some((x) => /^(filbma|filma|TV|tv|telev.*|prográmma|čiekčan.*)$/.test(lm(x)) || /^(filmma|tv|telev\p{L}*)$/u.test(low(x)))) put(i, c.replace(/\blook(s|ed|ing)?\b/, "watch$1").replace("watchs", "watches"));
    { const m = /^(have|has|do|does) (you|I|we|they|he|she)$/.exec(c), k = /^(didn't|don't|doesn't|haven't) (.+)$/.exec(g(i + 1)); if (m && k && q) { put(i, `${k[1]} ${m[2]}`); put(i + 1, k[2]); } }
    if (lm(t) === "náitalit" && t.tg === "V.PrfPrc" && /^married$/.test(c) && /(^|\s)(I|you|he|she|we|they)$/.test(g(i - 1)) === true) put(i, `${/I$/.test(g(i - 1)) ? "am" : /(he|she)$/.test(g(i - 1)) ? "is" : "are"} married`);
    if (/^Sámi$/.test(g(i - 1)) && /^the /.test(c)) { put(i - 1, i - 1 ? "the Sámi" : "The Sámi"); put(i, c.slice(4)); }
    if (w === "áigi" && /^(jagi|vahku|mánu|diimmu|beaivvi|minuhta)$/.test(low(p)) && /time$/.test(c)) { put(i, "ago"); put(i - 1, { jagi: "years", vahku: "weeks", "mánu": "months", diimmu: "hours", beaivvi: "days", minuhta: "minutes" }[low(p)]); if (/^(one|a)$/.test(g(i - 2))) put(i - 1, g(i - 1).slice(0, -1)); }
    if (w === "ilus" && /happiness/.test(c)) { put(i, "happy"); for (let k = i - 1; k >= Math.max(0, i - 3); k--) if (/^in\b/.test(g(k))) { put(k, g(k).replace(/^in ?/, "")); break; } }
    if (w === "buolaš" && /^(a )?frost$/.test(c)) { put(i, /^(nu|hui|menddo)$/.test(low(p)) ? "cold" : c); if (/^That$/.test(g(0)) && /^(nu|hui|menddo)$/.test(low(p))) put(0, "It"); }
    if (w === "johtui" && /speed|motion|move/.test(c) && toks.slice(0, i).some((x) => lm(x) === "vuolgit" || /^(vuolgán|vuolgge|vulggii|vuolgá)$/.test(low(x)))) { put(i, ""); const k = toks.slice(0, i).findLastIndex((x) => /^(vuolgán|vuolgge|vulggii|vuolgá)$/.test(low(x))); if (k >= 0) put(k, g(k).replace(/leaves$/, "starts").replace(/leave$/, "start").replace(/left$/, "started")); }
    if (/(eabbo|ebbo)$/.test(w) && /^more /.test(c)) { const S = { oaneheabbo: "shorter", guhkkeabbo: "longer", "buoret": "better", stuoreabbo: "bigger", ođđaseabbo: "newer", boaráseabbo: "older", nuorabbo: "younger", unnibuš: "smaller" }[w]; if (S) put(i, S); }
    if (/^N\..*Loc/.test(t.tg || "") && /^in (the |a )?/.test(c) && low(p) === "ja" && /^from /.test(g(i - 2)) && /^N\..*Loc/.test(toks[i - 2]?.tg || "")) put(i, c.replace(/^in (the |a )?/, ""));
    if (w === "ahte" && i > 1 && /^(ii|lea|lei|galgá|sáhttá|áigu|háliida|ferte)$/.test(low(n)) && low(toks[0]) === "son" && !toks.slice(i + 1).some((x, q) => /Nom/.test(x.tg || "") && !toks.slice(i + 1, i + 1 + q).some(stop)) && !toks.slice(1, i).some((x) => /Nom/.test(x.tg || "")) && /^that$/.test(c) && !/^(he|she|it|there)\b/.test(g(i + 1))) put(i, typeof nobFem === "function" && nobFem(toks, i) ? "that she" : "that he");
    if (w === "buohccin" && /patient/.test(c)) { put(i, "sick"); }
    if (/^(vahku|jagi|mánu|diimmu|beaivvi)$/.test(w) && /^(two|three|four|five|six|seven|eight|nine|ten|twenty|\d+)$/.test(g(i - 1))) { const u = { vahku: "weeks", jagi: "years", "mánu": "months", diimmu: "hours", beaivvi: "days" }[w]; put(i, u); if (/^(sick|here|there|away|home|ill)$/.test(g(i - 2))) put(i - 1, `for ${g(i - 1)}`); if (low(toks[i - 2]) === "badjel" && /^above$/.test(g(i - 2))) put(i - 2, toks.slice(0, i - 2).some((x) => /^(bargat|orrut|ássat|leat|oahpahit)$/.test(lm(x))) ? "for over" : "over"); }
    if (w === "sáhttán" && /^caned$/.test(c)) put(i, "been able to");
    if (lm(t) === "riŋget") { const v = c.replace(/telephoned/, "called").replace(/telephone/, "call"); put(i, v); if (/^to (me|you|him|her|us|them)$/.test(g(i + 1))) put(i + 1, g(i + 1).slice(3)); if (/^calls$/.test(v) && /^(munnje|midjiide)$/.test(low(n)) && toks.slice(0, i).some((x) => /^(jus|jos)$/i.test(low(x)))) put(i, "call"); }
    if (w === "meaddel" && /^by$/.test(c)) put(i, "past");
    if (lm(t) === "lohkat" && low(n) === "ahte") put(i, c.replace(/\breads$/, "says").replace(/\bread$/, prt(t) || /PrfPrc/.test(t.tg || "") ? "said" : "say"));
    if (w === "giddejuvvui" && /^close$/.test(c)) { put(i, "was closed"); if (/^[a-z]+$/.test(g(i - 1)) && /^N\.Sg\.Nom/.test(p?.tg || "")) put(i - 1, `the ${g(i - 1)}`); }
    if (/^eará$/.test(low(p)) && /^other$/.test(g(i - 1))) { const m = /^(to|in|from|at) (.+)$/.exec(c); if (m && /^N\.Sg/.test(t.tg || "")) { put(i - 1, `${m[1]} another`); put(i, m[2].replace(/^(the|a|an) /, "")); } }
    if (/^N\.Pl\.Nom/.test(t.tg || "") && /^nuorat$/.test(w) && /^young$/i.test(c)) put(i, up(c, "young people"));
    if (/^they /.test(c) && /^PR\..*Nom/.test(p?.tg || "") && /^who$|^that$|^which$/.test(g(i - 1))) put(i, c.slice(5));
    if (lm(t) === "beassat" && /V\.CN/.test(t.tg || "") && /^be released$/.test(c)) put(i, "get to");
    if (/^you have$/.test(c) && /^L\.Prs\.Pl3$/.test(t.tg || "") && /^N\.Pl\.Nom/.test(p?.tg || "")) put(i, "have");
    if (/^Sápmelaččat$/.test(t.clean || "") && /^Sámi$/.test(c)) put(i, "The Sámi");
    if (lm(t) === "bivdit" && /requested$/.test(c) && toks.some((x) => lm(x) === "guolástit")) put(i, c.replace("requested", "hunted"));
    if (lm(t) === "guolástit") put(i, c.replace(/^(to )?catch fish$/, (m, a) => (/PrfPrc|\.Prt/.test(t.tg || "") ? "fished" : `${a || ""}fish`)));
    if (w === "ovddas" && p && /^N\..*(Gen|Acc)/.test(p.tg || "") && toks.slice(0, i).some((x) => /^(gáibidit|máksit|giitit|oažžut|buhtadit|buhtadus)$/.test(lm(x)))) { const j = /^PD/.test(toks[i - 2]?.tg || "") ? i - 2 : i - 1; for (let k = j; k <= i; k++) put(k, k === i ? "" : g(k).replace(/^the them/, "the").replace(/ ?in front of ?(the )?/, "").replace(/^the (them|those)$/, "the")); put(j, `for ${j === i - 2 ? "the" : g(j)}`); if (/^(too|also)$/.test(g(i + 1)) || low(n) === "maid") put(i + 1, "that"); }
    if (/^N\..*Loc/.test(t.tg || "") && /^from /.test(c) && /(gárdi|lávvu|skuvla|viessu|gávpi|gilli|gievkkan|latnja|girku|kantuvra)$/.test(lm(t)) && back(/^(boahtit|oažžut|vuolgit|oastit|váldit|gullat|jearrat|beassat|viežžat|suoládit|johtit|fárret|máhccat)$/, 6) < 0) put(i, `in ${c.slice(5)}`);
    if (/^N\..*Loc/.test(t.tg || "") && /^from /.test(c) && lm(t) === "mánáidgárdi") put(i, `in ${c.slice(5)}`);
    if (/^at [a-z]+ o'clock$/.test(g(i)) || /^[a-z]+ o'clock$/.test(g(i))) if (/s$/.test(w) && toks.slice(i + 1).some((x) => low(x) === "rádjái")) { if (/^at$/.test(g(i - 1))) put(i - 1, "from"); else put(i, g(i).replace(/^at /, "from ")); }
    if (/^(the )?polices$/i.test(c)) put(i, c.replace(/polices/, "police"));
    if (/^N\..*Loc/.test(t.tg || "") && /^in /.test(c) && back(/^jearrat$/, 3) >= 0) put(i, c.slice(3));
    if (w === "olggobealde" && p && !stop(p) && /^N\.Sg\.(Gen|Acc)/.test(p.tg || "")) { put(i - 1, `outside ${/^(the|my|your|his|her|our|their) /.test(g(i - 1)) ? "" : "the "}${g(i - 1)}`); put(i, ""); }
    if (lm(t) === "beaivi" && !/Gen|Acc|Loc|Ill/.test(t.tg || "") && /^(the )?day$/i.test(c) && toks.some((x, q) => Math.abs(q - i) < 4 && /^(báitit|luoitádit|badjánit)$/.test(lm(x)))) put(i, i ? "the sun" : "The sun");
    if (lm(t) === "luoitádit" && toks.slice(0, i).some((x) => lm(x) === "beaivi")) put(i, c.replace(/falls$/, "sets").replace(/fell$/, "set"));
    if (t.tg === "V.Inf" && (!n || stop(t)) && low(p) === "galgá" && toks.slice(0, i).some((x) => /^(mo|movt)$/.test(low(x))) && (/^N\.Sg\.(Acc|Gen)/.test(toks[i - 2]?.tg || "") || tags(toks[i - 2]).includes("Sg+Acc")) && /^[a-z]+$/.test(c)) put(i, `be ${senVerb(c, "PrfPrc", "")}`);
    if (/^his$/.test(c) && w === "su" && !(n && /^[NA]\./.test(n.tg || "") && !/^N\..*(Ess)/.test(n.tg)) || /^his$/.test(c) && w === "su" && /^(juohke|odne|ikte|dál|ihttin)$/.test(low(n))) put(i, "him");
    if (/^(him|his)$/.test(c) && w === "su" && typeof nobFem === "function" && nobFem(toks, i)) put(i, "her");
    // Prepositio osoittavan ja astemääreen eteen: in this lake, in a very hard house
    { const m = /^(in|to|from|on|at|with|into) (.+)$/.exec(g(i)), q = g(i - 1); if (m && p && !stop(p) && /^(this|that|these|those|very|quite|too|really)$/.test(q) && !/^(N|A)\..*Nom/.test(p.tg || "") && !/^[VL]\./.test(t.tg || "")) { put(i - 1, `${m[1]} ${q}`); put(i, m[2].replace(/^(the|a|an) /, "")); } }
  });
  // Objekti verbin edellä ilman tekijää: deaja jugan = I drink tea
  toks.forEach((t, i) => {
    const v = toks[i + 1], m = /^V\.(Prs|Prt)\.(Sg1|Sg2|Pl1|Pl2)$/.exec(v?.tg || ""), P = m && { Sg1: "I", Sg2: "you", Pl1: "we", Pl2: "you" }[m[2]]; if (!P || q || stop(t) || t.fixed || v.fixed) return;
    if (!/^(N\.(Sg|Pl)\.Acc|PD\.(Sg|Pl)\.Acc)$/.test(t.tg || "") && !(!t.tg && pos(t) === "N" && tags(t).every((x) => /Acc|Gen/.test(x)))) return;
    if (i > 0 && !stop(toks[i - 1]) && !/^(ja|muhto|dahje|go|ahte|jus)$/.test(low(toks[i - 1])) || /^(vahku|jagi|mánu|beaivvi|diimmu|iđida|eahkeda|geasi|dálvvi)$/.test(low(t))) return;
    const a = g(i), b = g(i + 1).replace(/^(I|you|we) /, ""); if (!a || !b || /^\[/.test(a + b) || /^(I|you|we) /.test(a)) return;
    if (/^PP\.Nom/.test(toks[i + 2]?.tg || "")) return;
    put(i, i === 0 ? `${P.charAt(0).toUpperCase()}${P.slice(1)} ${b}` : `${P} ${b}`); put(i + 1, i === 0 && !/^\p{Lu}\p{Lu}|^(Sámi|I)\b/u.test(a) ? a.charAt(0).toLowerCase() + a.slice(1) : a);
  });
  toks.forEach((t, i) => {  // viimeinen siistiminen
    let c = g(i); const w = low(t), p = toks[i - 1], n = toks[i + 1], put = (k, x) => { out[k][0] = x; if (k === i) c = x; };
    if (/^they$/i.test(c) && i === 0 && /^who\b/.test(g(i + 1))) put(i, up(c, "those"));
    if (/^why have$/i.test(c) && /^(you|we|they|I) (didn't|don't|haven't)$/.test(g(i + 1))) { const m1 = /^(\S+) (.+)$/.exec(g(i + 1)); put(i, up(c, "why")); put(i + 1, `${m1[2]} ${m1[1]}`); }
    // in large house -> in a large house (adjektiivi + laskettava paikan tai esineen nimi)
    if (/^N\.Sg\.Loc/.test(t.tg || "") && /^(house|room|town|city|village|place|forest|river|lake|boat|car|school|tent|hotel|country|area|building|kitchen|church|farm|shop|store|book|family|company)$/.test(c)) { let k = i - 1; while (k >= 0 && !stop(toks[k]) && /^A\.Attr/.test(toks[k].tg || "")) k--; k++; const m0 = /^in ([a-z]+)$/.exec(g(k)); if (k < i && m0 && !/^(the|a|an|this|that|my|your|his|her|our|their|every|all|many|some|own|good|bad)$/.test(m0[1])) put(k, `in ${/^[aeiou]/.test(m0[1]) ? "an" : "a"} ${m0[1]}`); }
    if (/ with$/.test(c) && /^with /.test(g(i + 1))) put(i, c.slice(0, -5));
    // vaikko arvá: sivulause ilman tekijää = sataa
    if (/^(arvá|arvvii)$/.test(w) && /dare/.test(c)) { const s0 = (() => { let k = i; while (k > 0 && !stop(toks[k - 1]) && !/^(CS|CC)/.test(toks[k - 1].tg || pos(toks[k - 1]) || "")) k--; return k; })(); if (!toks.slice(s0, i).some((x) => /Nom/.test(x.tg || "")) && !/Nom/.test(n?.tg || "") && n?.tg !== "V.Inf") put(i, w === "arvá" ? "it rains" : "it rained"); }
    if (/^(sus|sis)$/.test(w) && /^he$/.test(c) && typeof nobFem === "function" && nobFem(toks, i)) put(i, "she");
    if (w === "luhtte" && /^(visit|visits|visited|to visit)$/.test(g(i - 2)) || w === "luhtte" && /visit$/.test(g(i - 2))) { put(i, ""); if (/^the (grandmother|grandfather|mother|father)$/.test(g(i - 1))) put(i - 1, g(i - 1).slice(4)); }
    if (w === "luhtte" && /depend/.test(c)) put(i, "with");
    if (w === "go" && low(p) === "danin" && low(toks[0]) === "son" && /^(is|was|has|had)$/.test(g(i + 1)) && !toks.slice(i + 1).some((x) => /Nom$|Nom\.Sg3$/.test(x.tg || "") && !/^A/.test(x.tg))) put(i + 1, `${nobFem(toks, i) ? "she" : "he"} ${g(i + 1)}`);
    if (w === "vuostá" && /against|toward/.test(c) && toks.slice(Math.max(0, i - 2), i).some((x) => low(x) !== "" && (lm(x) === "váldit" || /^váld/.test(low(x)))) && !/^PP|^N\.(Sg|Pl)\.Gen/.test(p?.tg || "")) { const q0 = toks.findIndex((x, k) => k < i && k >= i - 2 && /^váld/.test(low(x))), v0 = g(q0); const v1 = v0.replace(/\btakes$/, "accepts").replace(/\b(took|taken)$/, "accepted").replace(/\btake$/, "accept"); if (v1 !== v0) { put(q0, v1); put(i, ""); } }
    if (/^vejolašvuo(hta|đa)$/.test(w) && n?.tg === "V.Inf") { put(i, c.replace(/possibility/, "opportunity")); if (/^(?!to )[a-z ]+$/.test(g(i + 1))) put(i + 1, `to ${g(i + 1)}`); }
    if (/^duddj/.test(w) && /manual work|handicraft/.test(c)) put(i, c.replace(/(do|does|did|done|make|makes|made)( some| a)? (manual work|handicrafts?)/, (m, v) => ({ do: "make", does: "makes", did: "made", done: "made" }[v] || v)));
    if (/^(munnje|dutnje|sutnje|midjiide|sidjiide)$/.test(w) && /^to (me|you|him|her|us|them)$/.test(c) && /\b(made|make|makes|gave|given|sent|bought|given|told)$/.test(g(i - 1)) && /^(A|N)\./.test(n?.tg || "") && !stop(t)) put(i, c.slice(3));
    if (/^luohk/.test(w) && /arched cross|cross-piece/.test(c)) put(i, i ? "the class" : "The class");
    if (/^beavddis$/.test(w) && /^in /.test(c)) put(i, c.replace(/^in/, "on"));
    if (lm(t) === "ávvudit" || /^ávvud/.test(w)) { if (/delight|rejoic/.test(c) && toks.slice(i + 1, i + 4).some((x) => /^N\.(Sg|Pl)\.(Acc|Gen)/.test(x.tg || "") || tags(x).includes("Sg+Acc"))) put(i, /was|were|ed$/.test(c) && !/^(is|are|am) /.test(c) ? "celebrated" : /^is /.test(c) ? "celebrates" : "celebrate"); }
    if (w === "čuoigi" && /ski/.test(c)) put(i, c.replace(/\bskis?\b|\bskiing\b/, "skier"));
    if (w === "nuorran" && /young|youth/.test(c)) { const e = toks.findIndex((x, k) => k > i && /[.,;!?]/.test(x.punct || "")), z = e < 0 ? toks.length - 1 : e; if (z > i && z < i + 5 && g(z)) { put(i, ""); put(z, `${g(z)} when young`); if (/^good /.test(g(i + 1)) || g(i + 1) === "good") put(i + 1, `a ${g(i + 1)}`); } else put(i, "when young"); }
    if (/^čuohtejagiid$/.test(w) && /centur/.test(c)) { put(i, "for centuries"); }
    if (w === "eallinvuođđu" && /bottom|ground|base/.test(c)) put(i, "basis of life");
    if (w === "beaivi" && /^N\.Sg\.Gen|^N/.test(toks[i - 2]?.tg || "") && /mánu$/.test(low(toks[i - 2])) && /^(first|second|third|\w+th)$/.test(g(i - 1))) { const M = g(i - 2).replace(/^(a|the) /, "").replace(/'s$/, ""); put(i - 2, `the ${g(i - 1)}`); put(i - 1, "of"); put(i, M.charAt(0).toUpperCase() + M.slice(1)); if (/^is a$/.test(g(i - 3))) put(i - 3, "is"); }
    if (w === "man" && /^how$/i.test(c) && /^guhk[áe]s?$/.test(low(n)) && /^(have|has|had)$/.test(g(i)) === false && /^(have|has|had|do|does|did)$/.test(g(i + 1).split(" ")[0]) && / long$/.test(g(i + 1))) put(i + 1, `long ${g(i + 1).replace(/ long$/, "")}`);
    // ii lean mis telefovdna = we didn't have a telephone
    if (/^(mus|dus|sus|mis|dis|sis)$/.test(w) && /^(there )?(wasn't|isn't|weren't|aren't|was not|is not|were not|are not)$/.test([g(i - 2), g(i - 1)].filter(Boolean).join(" ")) && /^N/.test(n?.tg || "")) { const past = /was|were/.test(g(i - 2) + g(i - 1)), S = { mus: "I", dus: "you", sus: "he", mis: "we", dis: "you", sis: "they" }[w]; if (g(i - 2)) put(i - 2, ""); put(i - 1, `${S} ${past ? "didn't" : S === "he" ? "doesn't" : "don't"} have`); put(i, ""); if (/^[a-z]+$/.test(g(i + 1)) && /^N\.Sg/.test(n.tg)) put(i + 1, `${/^[aeio]/.test(g(i + 1)) ? "an" : "a"} ${g(i + 1)}`); }
    if (/^bávččagaht/.test(w) && n) { const B = { gieđas: ["kätensä", "hånden", "hand"], juolggis: ["jalkansa", "foten", "foot"], juolggi: ["jalkansa", "foten", "foot"], oaivvis: ["päänsä", "hodet", "head"], "čielggis": ["selkänsä", "ryggen", "back"], suorpmas: ["sormensa", "fingeren", "finger"], "čippis": ["polvensa", "kneet", "knee"] }[low(n)]; if (B) { put(i, /Prt/.test(t.tg || "") ? "hurt" : "hurts"); put(i + 1, `${typeof nobFem === "function" && nobFem(toks, i) ? "her" : "his"} ${B[2]}`); } }
    if (/^in stallos?$/.test(c)) put(i, "with a stallo");
    if (/\bwash(es|ed)?$/.test(c) && toks.some((x) => /^(dola|guoli|guolli|biergu|bierggu|márffi|láibbi)$/.test(low(x)))) { put(i, c.replace(/wash(es|ed)?$/, (m, e) => ({ es: "fries", ed: "fried" }[e] || "fry"))); if (/^it$/.test(g(i - 1)) && low(p) === "dan" && /Sg3/.test(t.tg || "")) { put(i - 1, "it is"); put(i, "fried"); } }
    if (/^ándagassii$/.test(w) && /sorry|forgive/.test(c) && /\b(request|ask|asks|asked|requested|requests|beg|hunt|catch)$/.test(g(i - 1))) { put(i - 1, g(i - 1).replace(/\S+$/, (m) => (/ed$/.test(m) ? "apologized" : /s$/.test(m) ? "apologizes" : "apologize"))); put(i, ""); if (/^when$/.test(g(i + 1))) put(i + 1, "because"); }
    if (w === "geargan" && /on time|finished|ready/.test(c) && /\b(have|has|had)$/.test(g(i - 1)) && (stop(t) || !n)) { put(i - 1, g(i - 1).replace(/have$/, /Sg1/.test(p.tg || "") ? "am" : "are").replace(/has$/, "is").replace(/had$/, "was")); put(i, "ready"); }
    if (w === "gaskaija" && /^(áigge|áigái)$/.test(low(n))) { put(i, "around midnight"); put(i + 1, ""); if (/^just now$/.test(g(i - 1))) put(i - 1, "only"); }
    if (w === "seavdnjadis" && /^(in the )?dark$/.test(c)) put(i, toks.slice(0, i).some((x) => /^bal/.test(low(x))) ? "the dark" : "in the dark");
    if (/^šaddá$/.test(w) && /grows/.test(c) && toks.slice(i + 1, i + 3).some((x) => /^(dálki|dálkkit|borga|arvi|buolaš|bieggá|biegga)$/.test(low(x)))) put(i, "it will be");
    if (/^behind$/.test(c) && /^[a-z]+$/.test(g(i + 1)) && /^N\.Sg\.Gen/.test(p?.tg || "")) put(i + 1, `the ${g(i + 1)}`);
    if (/^N\.Sg\.Loc/.test(t.tg || "") && /^in (shop|store|garden|yard|kitchen|forest|village|car|boat|house|barn|lake|river)$/.test(c)) put(i, c.replace(/^in /, "in the "));
    if (w === "maidege" && /^at all$/.test(c) && toks.slice(0, i).some((x) => /^(in|it|ii|eat|eai|ehpet|ean)$/.test(low(x)))) put(i, "anything");
    if (/^riŋge/.test(w) && /riŋge/.test(c)) put(i, "call");
    if (/^why$/i.test(c) && i === 0 && /^(I|you|he|she|we|they) (didn't|don't|doesn't|can't|won't|haven't|hasn't)$/.test(g(i + 1))) { const [a1, b1] = g(i + 1).split(" "); put(i + 1, `${b1} ${a1}`); }
    if (w === "buohkat" && low(n) === "eai" && /^everyone$/i.test(c)) { put(i, up(c, "not everyone")); put(i + 1, { "can't": "can", "don't": "", "doesn't": "", "won't": "will", "haven't": "has", "aren't": "is" }[g(i + 1)] ?? g(i + 1)); }
    if (/^oaččo$/.test(w) && /^get$/.test(c) && n?.tg === "V.Inf" && !toks.slice(0, i).some((x) => /Nom/.test(x.tg || "")) && /^(doesn't|don't)$/.test(g(i - 1))) { put(i - 1, "you may not"); put(i, ""); }
    if (/^(need|needs)$/.test(c) && n?.tg === "V.Inf" && /^(?!to )[a-z ]+$/.test(g(i + 1))) put(i + 1, `to ${g(i + 1)}`);
    if (w === "unnit" && /^less$/.test(c) && toks.slice(0, i).some((x) => /^N\.Sg\.Nom/.test(x.tg || ""))) put(i, "smaller");
    if (w === "jikŋii" && /^(in)?to (the )?ice$/.test(c)) put(i, "onto the ice");
    if (/^to (the )?(mother|father|grandmother|grandfather)$/.test(c) && /\bcall$|\bcalled$|\bcalls$/.test(g(i - 1))) put(i, c.replace(/^to (the )?/, ""));
    if (/^(nealgi|goiku)$/.test(w)) { const z = toks.findIndex((x) => /^(mus|dus|sus|mis|dis|sis)$/.test(low(x))); if (z >= 0 && z <= 1 && z < i && i - z < 4 && !toks.slice(0, i).some(stop)) { const S = { mus: "I", dus: "you", sus: "he", mis: "we", dis: "you", sis: "they" }[low(toks[z])], q1 = /go$/.test(low(toks[0])), ng = toks.slice(0, i).some((x) => /^(ii|iigo)$/.test(low(x))), past = toks.slice(0, i).some((x) => /^(lei|leigo|lean)$/.test(low(x))), V = S === "I" ? (past ? "was" : "am") : S === "he" ? (past ? "was" : "is") : past ? "were" : "are"; for (let k = 0; k <= i; k++) put(k, ""); const A = w === "nealgi" ? "hungry" : "thirsty", X = q1 ? `${V}${ng ? "n't" : ""} ${S} ${A}`.replace("amn't I", "aren't I") : `${S} ${V}${ng ? " not" : ""} ${A}`; put(0, X.charAt(0).toUpperCase() + X.slice(1)); } }
    { const SEA = /^(geassit|čakčat|giđđat|dálvit)$/.test(w) && !stop(p || {}) && toks.some((x, k) => k !== i && /^[VL]\.(Prs|Prt)/.test(x.tg || "")) && !/^V\.(Prs|Prt)/.test(t.tg || "") && !(p && /^(galgat|sáhttit|háliidit|dáhttut|ferte|fertet|máhttit|álgit|viggat|oažžut|bivdit|geahččalit)$/.test(p.ctx?.lemma || "")) && !/^N\.(Sg|Pl)\.(Acc|Gen)/.test(n?.tg || ""), S0 = { geassit: "in the summer", čakčat: "in the autumn", giđđat: "in the spring", dálvit: "in the winter" }[w];
      if ((SEA || w === "dálvit") && S0 && !/ (summer|winter|spring|autumn)$/.test(c)) put(i, i === 0 ? up("X", S0) : S0); }
    // Mun livččen boahtán, jus mus livččii lean áigi = I would have come if I had had time
    if (/^L\.C\./.test(t.tg || "")) {
      const zi = toks.findIndex((x, k) => k > i && k < i + 5 && /^[VL]\.PrfPrc/.test(x.tg || "")), cs = (() => { let k = i; while (k > 0 && !stop(toks[k - 1]) && !/^CS/.test(toks[k].tg || "")) k--; return low(toks[k]); })();
      if (zi > 0) { const jus = /^(jus|jos)$/.test(cs), have = toks.slice(Math.max(0, i - 2), i).some((x) => /^(mus|dus|sus|mis|dis|sis)$/.test(low(x))); put(i, jus ? "had" : "would have");
        const zc = g(zi).replace(/^to /, ""); if (low(toks[zi]) === "lean") put(zi, have ? "had" : "been"); else if (/^to /.test(g(zi)) || zc === "come") put(zi, senVerb(zc, "PrfPrc", "") || zc); }
    }
    if (/^when (have|has)$/.test(c) && /^(were|was)$/.test(g(i + 2))) { put(i, `when ${g(i + 2)}`); put(i + 2, ""); }
    if (w === "bajásšaddan" && /^grown up$/.test(c) && /^PP\.Nom/.test(toks[i - 2]?.tg || "") && !g(i - 1) && low(toks[i - 3]) === "gos") { put(i - 2, `did ${g(i - 2)}`); put(i, "grow up"); }
    if (/^(maŋŋil|maŋŋel)$/.test(w) && low(n) === "go" && /^(has|had)$/.test(g(i + 2)) && /^L\.(Prs|Prt)\.Sg3/.test(toks[i + 2]?.tg || "")) { const s0 = toks.slice(0, i).reverse().find((x) => /^PP\.Nom\.Sg3/.test(x.tg || "")); if (s0) put(i + 2, `${g(toks.indexOf(s0)).toLowerCase()} ${g(i + 2)}`); }
    if (/^stoahkan$/.test(w) && /noisy/.test(c)) put(i, "played");
    if (/^(boahtte|mannan)$/.test(w) && /^in (next|last)$/.test(c)) put(i, c.slice(3));
    if (w === "bargan" && /^done$/.test(c) && /^N\.Ess/.test(n?.tg || "")) put(i, "worked");
    if (/^as (fisherman|teacher|doctor|nurse|driver|leader|farmer|reindeer herder|carpenter|cook|student|artist|author|journalist)$/.test(c)) put(i, c.replace(/^as /, /^as a/.test(c) ? "as an " : "as a "));
    if (/^(the )?whole$/.test(c) && /^life$/.test(g(i + 1)) && /^PP\.Gen\.?(Sg|Pl)?/.test(toks[0].tg || "") && /^(mu|su|min)$/.test(low(toks[0]))) put(i, "his whole");
    if (/^to (students|children|pupils|people)$/.test(c) && /^(told|tells|tell)$/.test(g(i - 1))) put(i, `the ${c.slice(3)}`);
    if (w === "sámiid" && /^(Sami|Sámi) person$/.test(c) && /^N\.Sg\.Gen/.test(n?.tg || "") && /^about the /.test(g(i + 1))) { put(i, g(i + 1).replace(/^about the /, "about the ") + " of the Sámi"); put(i + 1, ""); }
    if (/^V\.Inf/.test(n?.tg || "") && /^manage$/.test(c) && w === "nagat" && /^(?!to )\w/.test(g(i + 1))) { put(i, "have the strength"); put(i + 1, `to ${g(i + 1)}`); }
    if (/^who$/.test(c) && /^everyone$/i.test(g(i - 1)) && /^(want|have|need|come|live|work|speak|know|are)$/.test(g(i + 1))) put(i + 1, { have: "has", are: "is" }[g(i + 1)] || g(i + 1) + "s");
    if (/^leave$|^leaves$|^left$/.test(c) && /^to \p{Lu}/u.test(g(i + 1))) put(i, { leave: "go", leaves: "goes", left: "went" }[c]);
    if (/^Sámi Parliament$/.test(c)) put(i, i === 0 ? "The Sámi Parliament" : "the Sámi Parliament");
    if (w === "gitta" && /^(solidly|firmly|fast|again|stuck)$/.test(c) && /^L\./.test(p?.tg || "") && (!n || stop(t) || /^(basiid|odne|ihttin|sotnabeaivvi|lávvordaga|juovllaid|geasi|dálvvi|dál|vuossárgga)$/.test(low(n)))) put(i, "closed");
    if (/^(áigge|áigái)$/.test(w) && /^basiid$/.test(low(p))) { put(i - 1, "during the holidays"); put(i, ""); }
    if (w === "oktavuođa" && /connection$|contact$/.test(c) && /^(take|takes|took|taken|to take|get|have taken)$/.test(g(i - 1)) && /^(muinna|duinna|suinna|minguin|dinguin|singuin)$/.test(low(n))) { put(i - 1, g(i - 1).replace(/taken/, "contacted").replace(/takes/, "contacts").replace(/took/, "contacted").replace(/take|get/, "contact")); put(i, { muinna: "me", duinna: "you", suinna: "him", minguin: "us", dinguin: "you", singuin: "them" }[low(n)]); put(i + 1, ""); }
    if (/^(šattai|šadden|šaddet|šadde|šaddá|šaddat)$/.test(w)) { const z = toks.slice(i + 1, i + 4).findIndex((x) => x.tg === "V.Inf"); if (z >= 0 && !toks.slice(i, i + 1 + z).some(stop) && g(i + 1 + z)) { put(i, `${/Prs/.test(t.tg || "") ? (/Sg3/.test(t.tg || "") ? "has to" : "have to") : "had to"} ${g(i + 1 + z).replace(/^to /, "")}`); put(i + 1 + z, ""); } }
    if (w === "guhkás" && low(n) === "eret" && low(toks[i + 2]) === "ruovttus") { put(i, "far away from home"); put(i + 1, ""); put(i + 2, ""); }
    if (/^N\.Pl\.Ill/.test(t.tg || "") && i === 0 && /^to /i.test(c) && n && /^is /.test(g(i + 1))) { put(i, `The ${c.slice(3)}`); put(i + 1, g(i + 1).replace(/^is /, "are ")); }
    if (/^gáhk(ku|u)$/.test(w) && /^(the )?Sámi cake$/.test(c)) put(i, "cake");
    if (/^álggahuvvui$/.test(w) && /^(begin|start|begins)$/.test(c)) put(i, "was started");
    if (w === "dárbu" && low(n) === "eanet" && /^to /.test(g(i + 2))) { put(i, "a need for"); put(i + 2, g(i + 2).slice(3)); }
    if (w === "eanet" && low(p) === "dárbu" && /^to /.test(c)) put(i, c.replace(/^to /, "for "));
    if (/^oažžu$/.test(w) && /^gets?$|^you gets?$/.test(c) && /^V\.Inf/.test(n?.tg || "") && !toks.slice(0, i).some((x) => /Nom/.test(x.tg || ""))) put(i, "you can");
    if (w === "duoji" && /duodji$/.test(c)) put(i, "handicraft");
    if (/^mearkkaša$/.test(w) && /note/.test(c)) put(i, "means");
    if (/^means$/.test(g(i)) && /^A\.Attr/.test(n?.tg || "") && /^N\.Sg\.Nom/.test(toks[i + 2]?.tg || "") && /^[a-z]+$/.test(g(i + 1))) put(i + 1, `${/^[aeiou]/.test(g(i + 1)) ? "an" : "a"} ${g(i + 1)}`);
    if (w === "buorrin" && /good$/.test(c) && /^(mánáid|olbmuid|álbmoga|servodaga|sámiid)$/.test(low(p))) { put(i - 1, `for the good of the ${{ mánáid: "children", olbmuid: "people", álbmoga: "people", servodaga: "society", sámiid: "Sámi" }[low(p)]}`); put(i, ""); }
    if (/^(riekti|vuoigatvuohta|lohpi)$/.test(w) && /^V\.Inf/.test(n?.tg || "") && /^(?!to )[a-z]/.test(g(i + 1))) put(i + 1, `to ${g(i + 1)}`);
    if (/^guđat$|^guđát$|^(vuosttaš|nubbi|goalmmát|njealját|viđát|čihččet|gávccát|ovccát|logát)$/.test(w) && /^(beaivi|beaivvi)$/.test(low(n)) && /^(ođđajagimánu|guovvamánu|njukčamánu|cuoŋománu|miessemánu|geassemánu|suoidnemánu|borgemánu|čakčamánu|golggotmánu|skábmamánu|juovlamánu)$/.test(low(p))) { put(i - 1, `the ${c} of ${g(i - 1).replace(/^(a|an|the) /, "").replace(/^./, (x) => x.toUpperCase())}`); put(i, ""); put(i + 1, ""); }
    { const K = { vielljan: ["veljeni", "broren min", "my brother"], oabbán: ["siskoni", "søsteren min", "my sister"], eadnán: ["äitini", "moren min", "my mother"], "áhččán": ["isäni", "faren min", "my father"], nieidan: ["tyttäreni", "datteren min", "my daughter"], bártnán: ["poikani", "sønnen min", "my son"], "áhkkun": ["isoäitini", "bestemoren min", "my grandmother"], "áddján": ["isoisäni", "bestefaren min", "my grandfather"] }[w]; if (K && !toks.slice(0, i).some((x) => /^(N|PP)\..*Nom/.test(x.tg || "")) && /^(N\.Ess|N\.Sg\.(Gen|Acc)|)$/.test(t.tg || "") && /^[VL]\.(Prs|Prt)\.Sg3/.test(n?.tg || "")) { t.tg = "N.Sg.Nom"; put(i, i === 0 ? up("X", K[2]) : K[2]); put(i + 1, g(i + 1).replace(/^(he|she|it) /, "")); } }
    // Dál galgat mii vázzit = now we have to walk
    if (/^(we|I|you|they) (have to|must|can|want to|should|shall|will)$/.test(c) && /^PP\.Nom/.test(n?.tg || "") && g(i + 1).toLowerCase() === c.split(" ")[0].toLowerCase()) put(i + 1, "");
    if (/^have to$|^must$/.test(c.replace(/^\S+ /, "")) && toks[i + 2]?.ctx?.pos !== "X" && /^(we|I) /.test(g(i + 2))) put(i + 2, g(i + 2).replace(/^(we|I) /, ""));
    if (w === "ala" && /^(šillju|šilju)$/.test(low(p))) { put(i - 1, "into the yard"); put(i, ""); }
    if (w === "luoitádii" && toks.slice(0, i).some((x) => low(x) === "beaivváš")) put(i, "set");
    if (/^(beaivváš|beaivi)$/.test(w) && /^sun$/.test(c)) put(i, "the sun");
    if (w === "siidii" && /village|siida/i.test(c)) put(i, "home");
    if (/^(máidnasiid|muitalusaid)$/.test(w) && /adventure|tale|story|stories/.test(c)) { put(i, "stories"); if (/^a lot of$/.test(g(i - 1))) put(i - 1, "many"); }
    if (w === "dilli" && (stop(t) || !n || /^(ja|muhto)$/.test(low(n)) || n.tg === "V.Inf") && /situation$/.test(c) && /^(buorre|ollu|unnán|lea|leat|lei|lean|leamaš)$/.test(low(p)) && toks.slice(0, i).some((x) => /^(mus|dus|sus|mis|dis|sis)$/.test(low(x)))) { put(i, "time"); const q = { buorre: "plenty of", ollu: "a lot of", "unnán": "little" }[low(p)]; if (q) put(i - 1, q); }
    if (w === "nieidasis") put(i, /goarru|goarui|gođđá|ráhkad|oast/.test(toks.slice(0, i).map(low).join(" ")) ? "for her daughter" : "to her daughter");
    if (/^(gávtti)$/.test(w) && /coat$/.test(c)) put(i, "a gákti");
    if (/^sevnnjodeamen$/.test(w)) { put(i, "getting dark"); if (/^(there is|is|it is)$/.test(g(i - 1))) { put(i - 1, "it is"); if (low(toks[i - 2]) === "dasgo") put(i - 2, "because"); } }
    if (w === "buolaš" && /^(frost|cold)$/.test(c) && low(n) === "dálvi") { put(i, "cold"); if (/^very$/.test(g(i - 1))) put(i - 1, "a very"); if (/^was$|^is$/.test(g(i - 2))) put(i - 2, `it ${g(i - 2)}`); }
    if (w === "das" && low(n) === "maid" && /^there$/.test(c)) { put(i, "what"); put(i + 1, ""); if (/^care about$/.test(g(i - 1)) === false && /^(don't|doesn't)$/.test(g(i - 1))) put(i, "about what"); if (/^earát$/.test(low(toks[i + 2])) && /^other$/.test(g(i + 2))) put(i + 2, "others"); }
    if (w === "juoidá" && /^V\.Inf/.test(n?.tg || "") && /^(?!to )[a-z]/.test(g(i + 1))) put(i + 1, `to ${g(i + 1)}`);
    if (w === "vuolgit" && /^leave$/.test(c) && low(p) === "go") { const P = /tgo$/.test(low(toks[0])) ? "you" : { Sg1: "I", Sg2: "you", Pl1: "we", Pl2: "you" }[(toks.slice(0, i).find((x) => /^[VL]\.(Prs|Prt)\.(Sg|Pl)[12]/.test(x.tg || ""))?.tg || "").slice(-3)]; if (P) put(i, `${P} leave`); }
    if (/^V\.PrfPrc/.test(t.tg || "") && / yet$/.test(c) && /^(it|him|her|them|us|me|you)$/.test(g(i + 1))) { put(i, c.replace(/ yet$/, "")); put(i + 1, `${g(i + 1)} yet`); }
    if (/^V\.(Prt)\.Pl3/.test(t.tg || "") && /^run$/.test(c)) put(i, "ran");
    if (/^over the (way|road)$/.test(c)) put(i, "across the road");
    // Kyltit
    if (w === "rájes" && /right from/.test(c)) { const M = /mánu$/.test(low(p || {})); if (M) { put(i - 1, `${toks.slice(0, i).some((x, k) => /PrfPrc/.test(x.tg || "") || k > 0 && /^(lea|leat|lean|leat|lei)$/.test(low(toks[k - 1])) && ((x.ctx?.tags || []).includes("PrfPrc") || /^V\.Act(Ess|Nom)/.test(x.tg || ""))) ? "since" : "from"} ${g(i - 1)}`); put(i, ""); } else if (/^at (.+ o'clock|\d.*)$/.test(g(i - 1)) || g(i - 2) === "at") { if (g(i - 2) === "at") put(i - 2, "from"); else put(i - 1, g(i - 1).replace(/^at /, "from ")); put(i, ""); } else { put(i - 1, `from ${g(i - 1)}`); put(i, ""); } }
    if (w === "árgabeivviid" && /shy day/.test(c)) put(i, "on weekdays");
    if (/^(sámegillii|dárogillii|suomagillii|eaŋgalasgillii|davvisámegillii)$/.test(w) && toks.slice(0, i).some((x) => /^(bálvalit|hállat|hupmat|čállit|vástidit|lohkat|dadjat|oažžut|gávdnot|almmuhit)$/.test(lm(x)))) { const G = { "sámegillii": "Sámi", "davvisámegillii": "North Sámi", "dárogillii": "Norwegian", suomagillii: "Finnish", "eaŋgalasgillii": "English" }[w], co = /^(ja|dahje)$/.test(low(p)) && /gillii$/.test(low(toks[i - 2])); put(i, co ? G : `in ${G}`); if (low(p) === "du" && /your$/.test(g(i - 1))) put(i - 1, "you"); }
    if (w === "vuollel" && /miracle/.test(c)) { put(i, "under"); if (i === 1) put(0, up(g(0), g(0).replace(/^the /i, "").replace(/^./, (x) => (i === 1 ? x.toUpperCase() : x)))); }
    if (w === "besset" && /released/.test(c) && toks.slice(i + 1, i + 3).some((x) => low(x) === "sisa")) { put(i, "get"); const k = toks.findIndex((x, q) => q > i && low(x) === "sisa"); put(k, k === i + 2 ? "" : "in"); if (k === i + 2) put(i + 1, `in ${g(i + 1)}`); }
    if (/^báttis$/.test(w) && /in the tape/.test(c)) put(i, "on a leash");
    if (w === "ruskkaid" && /rubbishes/.test(c)) { put(i, "rubbish"); if (low(n || {}) === "lundui") put(i + 1, "in nature"); }
    if (w === "neahtas" && /network/.test(c)) put(i, "online");
    if (w === "uvssas" && /^in the door$/.test(c)) put(i, "at the door");
    if (/^niestt[ii]$/.test(w) && /bait/.test(c)) put(i, "a packed lunch");
    if (/^(ođđajage|guovva|njukča|cuoŋo|miesse|geasse|suoidne|borge|čakča|golggot|skábma|juovla)mánus$/.test(w) && /^in the /.test(c)) put(i, c.replace(/^in the ([a-z])/, (m, x) => `in ${x.toUpperCase()}`));
    if (/mánus$/.test(w) && low(p) === "beaivi" && low(toks[i - 2]) === "vuosttaš") { put(i - 2, "the first"); put(i, c.replace(/^in (the )?([a-z])/i, (m, a, x) => `of ${x.toUpperCase()}`)); }
    if (w === "lohpi" && /permission$|allowed$/.test(c) && low(toks[i - 2]) === "ii" && low(p) === "leat" && /[aiu]t$/.test(low(n || {}))) { const d = /^(dás|dáppe|doppe)$/.test(low(toks[0])) && i === 3; if (d) { put(0, "It is"); put(1, "not allowed"); put(2, ""); put(3, /^to /.test(g(4)) ? "" : "to"); const e = toks.findIndex((x, q) => q >= 4 && (stop(x) || q === toks.length - 1)); if (e >= 4) put(e, `${g(e)} ${low(toks[0]) === "doppe" ? "there" : "here"}`); } }
    if (/mohtorgielkkáin$/.test(w)) put(i, / (here|there)$/.test(c) ? `a snowmobile ${c.split(" ").pop()}` : "a snowmobile");
    // dán mánus = this month, mannan mánus = last month (ei moon)
    if (/^mánus$/.test(w) && /moon/.test(c)) { const M = { "dán": "this month", mannan: "last month", boahtte: "next month", "maŋimus": "last month" }[low(p)]; if (M) { put(i, i === 1 ? up("X", M) : M); put(i - 1, ""); if (n && /^L\.(Prs|Prt)\.Sg3/.test(n.tg || "") && !/^it /.test(g(i + 1)) && /^(buolaš|galmmas|báhkka|čoaskkis|seavdnjat)$/.test(low(toks[i + 2]))) put(i + 1, `it ${g(i + 1).replace(/^it /, "")}`); } else put(i, c.replace(/moon/, "month")); }
    if (w === "diimmu" && /^the hour$/.test(c) && toks.slice(0, i).some((x) => x.ctx?.lemma === "vuordit")) { if (/^already$/.test(g(i - 1))) { put(i - 1, "for an hour"); put(i, "already"); } else put(i, "for an hour"); }
    if (/^(busse|toga|girdi)$/.test(w) && /^(for )?(bus|train|plane|airplane)$/.test(c) && toks.slice(0, i).some((x) => x.ctx?.lemma === "vuordit")) put(i, c.replace(/(bus|train|plane|airplane)$/, "the $1"));
    if (/^(nuorra|boaris)$/.test(w) && /^a (young|old)$/.test(c) && (!n || t.tg === "A.Sg.Nom")) put(i, c.slice(2));
    if (/fabrihkas$/.test(w) && /^(\S+ )?factory$/.test(c)) put(i, `in a ${c}`);
    if (w === "háliidango" && /^do I want$/i.test(c) && toks.slice(0, i).some((x) => x.ctx?.lemma === "jearrat")) put(i, "if I want");
    if (/^vuolgit$/.test(w) && low(n) === "fárrui") { put(i, /\bto /.test(c) ? "to come" : "come"); put(i + 1, "along"); }
    if (w === "geasset" && /^summer$/.test(c)) put(i, "in summer");
    if (/^guhtot$/.test(w) && /browse/.test(c)) put(i, c.replace("browse", "graze"));
    if (/^(joga|jávrri|mearra)$/.test(w) && low(n) === "gáddái") { put(i, { joga: "by the river", "jávrri": "by the lake", mearra: "by the sea" }[w]); put(i + 1, ""); }
    if (/^(náitalii|náitalin)$/.test(w) && /^married$/.test(c) && !/Acc|Com/.test(n?.tg || "")) put(i, "got married");
    if (w === "idjadit" && /stayed the night/.test(c)) put(i, /^to /.test(c) ? "to stay the night" : "to stay the night");
    if (w === "nu" && /^so$/.test(c) && /^(lei|lea|ledjen|lean)$/.test(low(p)) && /^got (angry|mad)$/.test(g(i + 1))) { put(i - 1, { lei: "was", lea: "is", ledjen: "was", lean: "am" }[low(p)]); put(i + 1, g(i + 1).slice(4)); }
    if (/^(lei|lea)$/.test(w) && low(p) === "go" && low(toks[i - 2]) === "danin" && /^(had|has|was|is)$/.test(c) && /PrfPrc/.test(n?.tg || "") && !/^(N|PP)\..*Nom/.test(toks[i + 2]?.tg || "")) { const s = toks.slice(0, i).findIndex((x) => /^(N\.Sg\.Nom|PP\.Nom\.Sg3)/.test(x.tg || "")); if (s >= 0) { const q = low(toks[s]); put(i, `${q === "son" ? g(s).toLowerCase() : /^(eadni|nieida|áhkku|oabbá)$/.test(q) ? "she" : /^(áhčči|gánda|bárdni|áddjá|viellja|mánná|olmmái)$/.test(q) ? "he" : "it"} ${c}`); } }
    if (w === "juolggis" && low(p) === "bávččagahttán") put(i, "his foot");
    if (w === "olggos" && /^(to )?out$/.test(c) && /\b(get to|gets to|got to)$/.test(g(i - 1))) put(i, "go out");
    if (/^(vuoiŋŋastit|oađđit|borrat|juhkat)$/.test(w) && t.tg === "V.Inf" && /sit down$|lie down$|stop$/.test(g(i - 1)) && !/^to /.test(c)) put(i, `to ${c}`);
    if (/^vuoššan|^vuoššá|^vuoššat|^vuoššai|^vuššen/.test(w) && low(n) === "gáfe") put(i, c.replace(/boils/, "makes").replace(/boiled/, "made").replace(/boil/, "make"));
    if (/^oaggu/.test(w) && /angle/.test(c)) put(i, /\bgo$/.test(g(i - 1)) ? "fishing" : c.replace(/angled/, "fished").replace(/angles/, "fishes").replace(/angle/, "fish"));
    if (w === "garra" && low(n) === "dálki" && /^(a )?hard$/.test(c)) { put(i, "bad"); if (/^so$/.test(g(i - 1))) put(i - 1, "such"); }
    if (/^(ii|eai)$/.test(low(toks[1])) && i === 2 && /^N\.Sg\.Loc/.test(toks[0].tg || "") && /^have$/.test(c) && /^šat$/.test(low(n)) && /^N\.(Sg|Pl)\.Nom/.test(toks[3 + 1]?.tg || "")) { const pl = /Pl/.test(toks[4].tg); put(0, /^in the /i.test(g(0)) ? g(0) : g(0).replace(/^(the )?/i, "In the ")); put(1, w === "lean" ? (pl ? "there were" : "there was") : (pl ? "there are" : "there is")); put(2, "no more"); put(3, ""); }
    // Dáppe eai leat bohccot = There are no reindeer here; Ii leat gávpi gilis = There is no shop in the village
    if (i === 0 && toks.length === 4 && toks.some((x) => /^(ii|eai)$/.test(low(x)))) {
      const pl = (x) => /^(dáppe|doppe|dieppe|olgun)$/.test(low(x)) || /^N\.(Sg|Pl)\.Loc/.test(x.tg || "") && /^(in|at|on) /i.test(g(toks.indexOf(x))), nom = (x) => /^N\.(Sg|Pl)\.Nom/.test(x.tg || "");
      const a = /^(ii|eai)$/.test(low(toks[0])) && nom(toks[2]) && pl(toks[3]) ? [0, 1, 2, 3] : /^(ii|eai)$/.test(low(toks[1])) && pl(toks[0]) && nom(toks[3]) ? [1, 2, 3, 0] : null;
      if (a && /^(leat|lean)$/.test(low(toks[a[1]])) && !toks.slice(0, 3).some((x) => stop(x))) {
        const many = low(toks[a[0]]) === "eai", past = low(toks[a[1]]) === "lean", noun = g(a[2]).replace(/^(a|an|the) /i, ""), at = g(a[3]).charAt(0).toLowerCase() + g(a[3]).slice(1);
        [`There ${past ? (many ? "were" : "was") : many ? "are" : "is"} no`, noun, "", at].forEach((x, k) => put(k, x)); return; } }
    if (w === "dihtii" && /because of/.test(c) && /^N\./.test(p?.tg || "") && g(i - 1)) { put(i - 1, `because of ${g(i - 1).replace(/^(a|an) /, "")}`); put(i, ""); }
    if (w === "orru" && /^seems?$/.test(c) && /^(olgun|dáppe|doppe|ruovttus|siste)$/.test(low(n)) || /^orru$/.test(w) && /^seems$/.test(c) && /^N\.Sg\.Loc/.test(n?.tg || "")) put(i, "lives");
    if (/^(mo|goas|gosa|manne|movt|ja)$/.test(low(p)) && i > 1 && /^(N\.Sg\.Nom)?$/.test(t.tg || "") && t.ctx?.pos !== "V" && /^[VL]\.(Prs|Prt)\.Sg3/.test(n?.tg || "") && /^(dog|cat|airplane|plane|bus|train|boat|car|teacher|doctor|sun|child|boy|girl|man|woman|reindeer|road|school|meeting)$/.test(c)) put(i, `the ${c.replace("airplane", "plane")}`);
    if (w === "geidnui" && /^to the (way|road)$/.test(c)) put(i, toks.slice(0, i).some((x) => /^gahč/.test(low(x))) ? "onto the road" : "to the road");
    if (w === "šaddá" && /^grows$/.test(c) && low(p) === "dálki" && low(toks[i - 2]) === "makkár") put(i, "there will be");
    if (w === "go" && /^(ovdal|maŋŋel|maŋŋil)$/.test(low(p)) && /^V\.(Prs|Prt)\.Sg3/.test(n?.tg || "") && !/^(N|P[PDI])\..*Nom/.test(toks[i + 2]?.tg || "") && !/^(arvá|arvvii|muohttá|muohtii|šaddá|šattai|álgá|álggii)$/.test(low(n))) { const SB = (() => { const s = toks.slice(0, i).reverse().find((x) => /^(N\.Sg\.Nom|PP\.Nom\.Sg3)/.test(x.tg || "")); const l = low(s); return !s ? null : /^(áhčči|gánda|bárdni|áddjá|olmmái|viellja|eahki|Ánte)$/.test(l) ? "m" : /^(eadni|nieida|áhkku|oabbá|nisu|nisson|siessá|muoŧŧá)$/.test(l) ? "f" : l === "son" ? "s" : null; })(); if (SB && !/^(he|she|it) /.test(g(i + 1)) && g(i + 1)) { const sp = toks.findIndex((x) => low(x) === "son"); put(i + 1, `${SB === "f" || SB === "s" && sp >= 0 && /^she$/i.test(g(sp)) ? "she" : "he"} ${g(i + 1)}`); } }
    if (/^mannan$/.test(w) && /^to go$/.test(c) && /^(čoahkkimis|čoahkkima|čoahkkimii|válggain|dilálašvuođas)$/.test(low(n))) { put(i, "in the last"); put(i + 1, "meeting"); }
    if (/^oassálast/.test(w) && /participants?$/.test(c)) put(i, /^V\.Inf/.test(t.tg || "") ? "to participate" : "participate");
    if (/^(decided|decide|promised|agreed|planned|wants|hopes|hoped)$/.test(c) && /^V\.Inf/.test(n?.tg || "") && /^(?!to )[a-z]/.test(g(i + 1))) put(i + 1, `to ${g(i + 1)}`);
    if (/^to \p{Lu}/u.test(c) && toks.slice(0, i).some((x) => /^(hukse|hukset|huksejuvvo|huksejuvvui|huksejuvvon|huksejit|huksii)$/.test(low(x)))) put(i, c.replace(/^to /, "in "));
    if (/^vuosttaš$/.test(w) && low(n) === "beaivvi" && /^(ođđajagimánu|guovvamánu|njukčamánu|cuoŋománu|miessemánu|geassemánu|suoidnemánu|borgemánu|čakčamánu|golggotmánu|skábmamánu|juovlamánu)$/.test(low(p))) { const m = g(i - 1), pre = low(toks[i - 2]) === "ovdal" ? "" : "on "; put(i - 1, `${pre}the first of ${m}`); put(i, ""); put(i + 1, ""); }
    if (/^vuorjašuvvan$/.test(w) && /^\[|worr/.test(c)) { put(i, "worried"); if (/\bhave$/.test(g(i - 1))) put(i - 1, g(i - 1).replace(/have$/, /Sg1/.test(p?.tg || "") ? "am" : "are")); else if (/\bhas$/.test(g(i - 1))) put(i - 1, g(i - 1).replace(/has$/, "is")); if (/^when$/.test(g(i + 1))) put(i + 1, "because"); }
    if (/^M\.Sg\.Loc/.test(t.tg || "") && low(p) === "diibmu" && /^M\.Sg\.Ill/.test(n?.tg || "")) { put(i - 1, "from"); put(i, c.replace(/ o'clock$/, "").replace(/^(at|from) /, "")); if (!/^to /.test(g(i + 1))) put(i + 1, `to ${g(i + 1)}`); }
    if (/^doarjaga$/.test(w) && /support$/.test(c) && toks.slice(i + 1, i + 5).some((x) => /^N\.Sg\.Ill/.test(x.tg || ""))) put(i, "support");
    if (w === "sámi" && low(n) === "giela" && /^to /.test(g(i + 2)) && /^N\.Sg\.Ill/.test(toks[i + 2]?.tg || "")) { const h0 = g(i + 2).replace(/^to (the )?/, ""); put(i, `${/^doarjag/.test(low(p)) ? "for" : "to"} the ${h0} of the Sámi language`); put(i + 1, ""); put(i + 2, ""); }
    if (w === "sápmái" && /sami/i.test(c)) put(i, "to Sápmi");
    if (/^V\.(Prs|Prt)\.Pl3/.test(t.tg || "") && /^they (do|work|did|worked|begin|began|live|lived|come|came)$/.test(c) && i > 0) {
      if (/^M\./.test(n?.tg || "")) put(i, { "they do": "there work", "they work": "there work", "they did": "there worked", "they worked": "there worked", "they live": "there live", "they lived": "there lived", "they come": "there come", "they came": "there came" }[c] || c);
      else if (/^N\.Pl\.Nom/.test(n?.tg || "") && g(i + 1) && (!toks[i + 2] || stop(n))) { const v = c.slice(5); let q = g(i + 1); if (/holiday$/.test(q)) q += "s"; put(i, /^the /.test(q) ? q : `the ${q}`); put(i + 1, v); } }
    if (/^váikkuh/.test(w) && /^influence/.test(c) && /^(garrasit|sakka|ollu)$/.test(low(n)) && toks[i + 2] && /^N\./.test(toks[i + 2].tg || "")) { put(i, c.replace("influence", "affect")); let q = g(i + 2).replace(/^(to )?(the )?/, ""); if (/Pl/.test(toks[i + 2].tg) && /region$|area$/.test(q)) q += "s"; put(i + 1, `the ${q}`); put(i + 2, "strongly"); }
    if (w === "festivála" && i === 0 && /^festival$/i.test(c)) put(i, "The festival");
    if (/^(fertejit|galget|sáhttet)$/.test(w) && /^they /.test(c) && /,/.test(p?.punct || "") && /^(buohkat|sii)$/.test(low(toks[0])) && /^(geat)$/.test(low(toks[1]))) put(i, c.slice(5));
    if (/^gielda$/.test(w) && /community$/.test(c)) put(i, c.replace("community", "municipality"));
    { const h = /^how (have|has|had|do|does|did|are|is|were|was)$/i.exec(c); if (h && /^(long|often|far|old|much|many)$/.test(g(i + 1))) { put(i, up(c, `how ${g(i + 1)}`)); put(i + 1, h[1]); } }
    if (/^garments?$/.test(c)) put(i, "clothes");
    if (w === "garrasit" && /^hardly$/.test(c)) put(i, "hard");
    if (w === "sámegillii" && /^to S[áa]mi$/.test(c)) put(i, "in Sámi");
    if (/^learns?$|^learned$/.test(c) && /^[a-z]+$/.test(g(i + 1)) && n?.tg === "V.Inf") put(i + 1, `to ${g(i + 1)}`);
    if (/\bforget$/.test(c) && /^[a-z]+( [a-z]+)*$/.test(g(i + 1)) && !/^to /.test(g(i + 1)) && n?.tg === "V.Inf") put(i + 1, `to ${g(i + 1)}`);
    if (w === "odne" && /^today$/.test(c) && /^(eahkes|eahkedis)$/.test(low(n)) && !stop(t)) { put(i, "this evening"); put(i + 1, ""); }
    if (/^(vulos|bajás)$/.test(w) && /^(vári|duoddara|gáissá|luohká)$/.test(low(p)) && !stop(p)) { put(i - 1, `${w === "vulos" ? "down" : "up"} the ${g(i - 1).replace(/^(the|a|an) /, "")}`); put(i, ""); }
    if (w === "man" && /^how$/.test(c) && /^N\./.test(p?.tg || "") && !stop(p) && /^L\./.test(n?.tg || "") && !/^(I|you|he|she|we|they) /.test(g(i + 1))) { const P = { Sg1: "I", Sg2: "you", Pl1: "we", Pl2: "you", Pl3: "they" }[/(Sg|Pl)[123]$/.exec(n.tg)?.[0]]; if (P) { put(i, `that ${P}`); if (/^(goassege|goasige)$/.test(low(toks[i + 2]))) put(i + 2, "ever"); } }
    if (/a (wo)?man's grandchild/.test(c)) put(i, c.replace(/a (wo)?man's grandchilds?/, /^N\.Pl|^$/.test(t.tg || "") || /s$/.test(c) || /^many/.test(g(i - 1)) ? "grandchildren" : "grandchild"));
    if (/^(áigge|áigái)$/.test(w) && /time of|time$/.test(c) && /^(soađi|málmmisoađi|juovllaid|beassážiid|geasi|dálvvi)$/.test(low(p))) { put(i - 1, `during ${/^the /.test(g(i - 1)) || /^(juovllaid|beassážiid)$/.test(low(p)) ? "" : "the "}${g(i - 1)}`); put(i, ""); }
    if (/^N\.Sg\.Nom/.test(t.tg || "") && /^ahte$/.test(low(p)) && /^(door|window|house|car|boat|weather|road|shop|store|school|church|food|dog|snow|ice|sun|boy|girl|teacher|meeting|train|bus|bridge|river|water|coffee)$/.test(c)) put(i, `the ${c}`);
    if (lm(t) === "bossut" && /^in the (sea|north|east|west|south|mountains?)$/.test(g(i + 1))) put(i + 1, g(i + 1).replace(/^in/, "from"));
    if (/^to (can|must|should|will|may)$/.test(c)) put(i, c.slice(3));
    if (/^(he|she|we|they|you|I|it) /.test(c) && g(i - 1).split(" ").pop() === c.split(" ")[0]) put(i, c.replace(/^\S+ /, ""));
    if (/^(ollu|olu)$/.test(w) && /^(a )?much$/.test(c) && !toks.some((x) => /^(in|it|ii|eat|ean|eai|eahpet)$/.test(low(x)))) put(i, "a lot of");
    if (w === "áigi" && /time$/.test(c) && n?.tg === "V.Inf" && /^(?!to )[a-z ]+$/.test(g(i + 1))) put(i + 1, `to ${g(i + 1)}`);
    if (/^(are|were)$/.test(c) && i > 1 && /^(jagi|beaivvi|vahku|mánu)$/.test(low(p)) && /^more$/.test(g(i + 1)) && /^N\.Pl/.test(toks[i + 2]?.tg || "")) put(i, `there ${c}`);
    if (w === "vai" && /^or$/.test(c) && i > 1 && !toks.some((x) => /\?/.test(x.punct || "")) && tags(n).some((x) => x === "Inf") && /^[a-z]+$/.test(g(i + 1))) { put(i, "to"); }
    if (w === "dassái" && /^(jagi|vahku|mánu|diimmu|beaivvi)$/.test(low(p))) put(i, "ago");
    if (w === "jietna" && /sound/.test(c) && /^(mus|dus|sus|mis|dis|sis)$/.test(low(toks[0]))) put(i, "voice");
    if (/^good$/.test(c) && /^A/.test(t.tg || "") && /^voice$|^sound$/.test(g(i + 1)) && /^(has|have|had)$/.test(g(i - 1))) put(i, "a good");
    if (/^amas$/.test(w) && /supine|verb/.test(c)) put(i, "strange");
    if (/^N\.(Sg|Pl)\.(Acc|Gen)/.test(t.tg || "") && /'s$/.test(c) && !(n && !stop(t) && /^(N|A)\./.test(n.tg || "N."))) put(i, c.slice(0, -2));
    if (/^letter's$/.test(c) && /^(máŋga|guokte|\d+)$/.test(low(n))) put(i, "letter");
    if (/^dat$/i.test(w) && low(n) === "mii" && /^(that|it)$/i.test(c) && /^V\..*Sg3/.test(toks[i + 2]?.tg || "")) { put(i, up(c, "what")); put(i + 1, ""); }
    if (w === "mielas" && /opinion/.test(c) && /^PP\.Gen/.test(p?.tg || "")) { const O = { mu: "my", du: "your", su: "his", min: "our", din: "your", sin: "their" }[low(p)]; if (O) { put(i - 1, i > 1 ? `in ${O}` : `In ${O}`); put(i, "opinion"); if (/^of /.test(g(i + 1))) put(i + 1, g(i + 1).slice(3)); } }
    if (w === "leamaš" && /^be(en)?$/.test(c) && /^(mus|dus|sus|mis|dis|sis)$/.test(low(toks[0]))) put(i, "had");
    if (w === "somá" && /^fun$/.test(c) && /^very$/.test(g(i - 1)) && toks.slice(0, i).some((x) => low(x) === "leamaš")) { put(i - 1, "a lot of"); }
    if (w === "gáttis" && p && !stop(p) && /^N\.Sg\.(Gen|Acc)/.test(p.tg || "")) { put(i - 1, `by the ${g(i - 1).replace(/^(the|a|an|large|big) /, "").replace(/^large /, "")}`); put(i, ""); }
    if (w === "vuosttaš" && i === 0 && /^First$/.test(c) && /^N\..*Nom/.test(n?.tg || "")) put(i, "The first");
    if (w === "stoahkat" || lm(t) === "stoahkat") put(i, c.replace(/(are|is|be) noisy/, "play"));
    if (t.tg === "V.Inf" && /^[a-z]+$/.test(c)) {
      const ing = /[^aeiou][aeiou][bdgmnpt]$/.test(c) && c.length < 5 ? `${c}${c.slice(-1)}ing` : `${c.replace(/([^e])e$/, "$1")}ing`;
      if (/^čeah?p(pi|es|pit)$/.test(low(toks[i - 1]))) { put(i - 1, g(i - 1).replace(/skill?ful|clever|skilled|good/, "good at")); put(i, ing); if (low(toks[i + 2]) === "ja" && toks[i + 3]?.tg === "V.Inf" && /^[a-z]+$/.test(g(i + 3))) put(i + 3, `${g(i + 3).replace(/([^e])e$/, "$1")}ing`); }
      else if (!/\bto$/.test(g(i - 1)) && !/^(ja|dahje)$/.test(low(toks[i - 1])) && toks.slice(Math.max(0, i - 4), i).some((x, q, a) => /^(boahtit|mannat|vuolgit|vuodjit)$/.test(lm(x)) && FINV.test(x.tg || "") && !a.slice(q).some(stop))) put(i, `to ${c}`); }
    if (/^doal(ut|uid)$/.test(w) && /keeps$/.test(c)) put(i, c.replace(/keeps$/, "events"));
    if (/^in (my|your|his|her|our|their)$/.test(c) && /^part$/.test(g(i - 1)) && low(toks[i - 1]) === "oassi") put(i, c.replace("in", "of"));
    if (/^married$/.test(c) && lm(t) === "náitalit" && /^PP\.Nom/.test(toks[i - 2]?.tg || "") && !g(i - 1)) put(i - 1, /^I$/.test(g(i - 2)) ? "am" : /^(he|she)$/.test(g(i - 2)) ? "is" : "are");
    // This week there are a lot of events: paikka tai aika ensin, sitten leat + epämääräinen tekijä
    if (/^(is|are|was|were)$/.test(c) && /^L\./.test(t.tg || "") && i > 0 && !q && !toks.slice(0, i).some((x) => /Nom/.test(x.tg || "") || stop(x) || isS(x)) && /^(a|an|a lot of|many|some|two|three|four|five|several|no|new)\b/.test(g(i + 1)) && toks.slice(i + 1).some((x) => /^N\..*Nom/.test(x.tg || ""))) put(i, `there ${c}`);
    if (w === "guhká" && /^(a )?long$/.test(c) && !/^(nu|man|mo)$/.test(low(toks[i - 1]))) put(i, "for a long time");
    const m = /^(have|has|do|does) (you|I|we|they|he|she) (didn't|don't|doesn't|haven't)\b(.*)$/.exec(c); if (m) put(i, `${m[3]} ${m[2]}${m[4]}`);
    if (/^a (long|more|less|many|few)$/.test(c) && /^(in|on|at)\b/.test(g(i + 1))) put(i, c.slice(2));
  });
  toks.forEach((t, i) => {  // infinitiivi adjektiivin perässä: difficult to find
    const p = toks[i - 1]; if (t.tg !== "V.Inf" || t.fixed || !p || stop(p) || !/^(A|N)\.Sg\.Nom$/.test(p.tg || "") || !/^[a-z]+$/.test(g(i)) || /\b(to|not)$/.test(g(i - 1)) || !g(i - 1) || !toks.slice(0, i).some((x) => /^L\./.test(x.tg || ""))) return;
    put(i, `to ${g(i)}`);
  });
  const isCS = (t) => (pos(t) === "CS" || /^CS/.test(t.tg || "") || /^(ahte|go|jus|vaikko|dasgo|ovdalgo|vai)$/.test(low(t))) && low(t) !== "de";
  const st = [0]; toks.forEach((t, i) => { if (i && (stop(toks[i - 1]) || isCS(t) || /^PR\./.test(t.tg || "") && pos(toks[i - 1]) !== "Po" || low(t) === "de" && i > 2 && /^[VL]\./.test(toks[i + 1]?.tg || "") && /^(go|jus)$/.test(low(toks[st[st.length - 1]])))) st.push(i); });
  const NEG = { in: "I", it: "you", ii: "", eat: "we", ehpet: "you", eai: "they", ean: "we", eahppi: "you", eaba: "they" }, SB = { Sg1: "I", Sg2: "you", Pl1: "we", Pl2: "you", Pl3: "they", Du1: "we", Du2: "you", Du3: "they" };
  st.forEach((a, k) => {
    const b = st[k + 1] ?? toks.length, C = toks.slice(a, b); if (C.length < 2 || q && k === 0 || /!/.test(toks[toks.length - 1].punct || "") && a === 0) return;
    const vi = C.findIndex((t) => FINV.test(t.tg || "") || NEG[low(t)] !== undefined); if (vi < 0) return;
    const v = C[vi], x = a + vi, neg = NEG[low(v)] !== undefined && !FINV.test(v.tg || ""), per = neg ? NEG[low(v)] : SB[FINV.exec(v.tg)[2]] || "";
    if (v.fixed || !g(x) || /^\[/.test(g(x)) || /^PR/.test(C[0].tg || "") && (/Nom/.test(C[0].tg) || a > 0 && !(/^mas$/.test(low(C[0])) && vi === 1 && !C.some((x) => /Nom/.test(x.tg || "")))) || /^guđ/.test(low(C[0]))) return;
    const c1 = C.findIndex((t, j) => j > vi && pos(t) === "CC"), C2 = c1 > 0 ? C.slice(0, c1) : C;
    if (C2.some((t, j) => PW.test(g(a + j)) && !(j === 0 && isCS(t)) && !(j > vi && /\.(Acc|Gen|Ill|Loc|Com)/.test(t.tg || ""))) || C.slice(0, vi).some((t) => isS(t) || !(/^(Adv|Po|Pr|Pcle|CS)/.test(t.tg || "") || /\.(Loc|Ill|Com|Gen|Acc)|^N\.Ess|^A\.Attr/.test(t.tg || "") || isCS(t) || low(t) === "de" || !t.tg && /^(Adv|Po|Pr|Pcle|CS)$/.test(pos(t) || "")))) return;
    const after = C2.slice(vi + 1), isL = /^L\./.test(v.tg || "") || neg && after.some((t) => /^L\.CN/.test(t.tg || "")), lem = lm(v), HUM = /^(buohcci|váiban|nuorra|boaris|nealgut|lihkolaš|suhttan|jápmán|gárrema)$/, one = (t) => /^[AN]\.Sg\.Nom$/.test(t.tg || "") || !t.tg && HUM.test(low(t));
    if (/^(has|have|had|there|let)\b/i.test(g(x)) && !after.some((t) => /PrfPrc/.test(t.tg || ""))) return;
    let p = per;
    if (!p) {
      const inf = after.find((t) => /^[VL]\.Inf$/.test(t.tg || "")), A = after.find((t) => t.tg === "A.Sg.Nom"), an = after.find(one), possN = after.some((t, j) => /^N\.Sg\.Nom/.test(t.tg || "") && /^PP\.Gen/.test(after[j - 1]?.tg || ""));
      const nn = after.find((t) => t.tg === "N.Sg.Nom"), human = HUM.test(low(an)), loc = C.slice(0, vi).some((t) => /Loc/.test(t.tg || ""));
      if (possN || after.some((t) => /^(PP|PD)\.Nom/.test(t.tg || "") || t.name)) return;
      if (isL && an && human) p = "he";
      else if (isL && an) p = nn && (loc || pos(C[0]) === "Adv" || /^Adv/.test(C[0].tg || "")) && !/^(lohpi|buolaš|dálki|áigi|eahket|iđit|beaivi|idja)$/.test(low(nn)) && !/^(odne|dál|ikte|ihttin)$/.test(low(C[0])) ? "there" : "it";
      else if (lem === "sáhttit" && inf && /^L/.test(inf.tg) && an) p = "it";
      else if (lem === "sáhttit" && low(C[0]) === "de" && k > 0 && !C.some(isS) && !toks.slice(0, a).some((t) => /^(PP\.Nom\.Sg3|[NP].*Sg\.Nom)/.test(t.tg || ""))) p = "you";
      else if (lem === "šaddat" && after.some((t) => t.tg === "A.Ess" || !t.tg && tags(t).length && tags(t).every((x) => x === "Ess") || t.tg === "A.Sg.Nom") && low(C[0]) === "de") p = "it";
      else if ((isCS(C[0]) || /^(danin|dainna|dannego|danne)$/.test(low(C[0]))) && a > 0 && low(toks[0]) === "son" && !C.some(isS) && !toks.slice(1, a).some(isS) && !/^(arvit|borgat|muohttit|bieggat|šaddat|leat)$/.test(lem)) p = typeof nobFem === "function" && nobFem(toks, a) ? "she" : "he";
      else if (after.some(isS) || toks.some(isS)) return;
      else if (/^(sáhttit|galgat|fertet|oažžut|berret|máhttit)$/.test(lem) && !prt(v)) p = "you";
      else if (/^(arvit|borgat|muohttit|bieggat|gánnehit|gánnáhit|muohttigoahtit|arvigoahtit)$/.test(lem)) p = "it";
      else if (isL && !after.length) return;
      else p = "he";
    } else if (/^(they)$/.test(p) && (after.some(isS) || toks.slice(0, a).some(isS) && pos(C[0]) === "CC")) return;
    if (/^(it|there)$/.test(p) && vi > 0 && /Loc/.test(C[0].tg || "") && /^the /i.test(g(a))) put(a, `${/^T/.test(g(a)) ? "In" : "in"} the ${g(a).slice(4)}`);
    if (pos(C[0]) === "CC" && k > 0 && p !== "it") return;
    if (x > 0 && g(x - 1).split(" ").pop() === p) return;  // that he + can't: tekijä on jo edellisessä sanassa
    // de lei viessu áibbas galmmas: substantiivi on tekijä (the house was quite cold)
    { const s1 = after.findIndex((t) => t.tg === "N.Sg.Nom"), a1 = after.findIndex((t, j) => j > s1 && t.tg === "A.Sg.Nom");
      if (isL && /^(it|there)$/.test(p) && s1 === 0 && a1 > 0 && !C.slice(0, vi).some((t) => /Loc/.test(t.tg || "")) && after.slice(1, a1).every((t) => /^Adv/.test(t.tg || "") && !stop(t)) && !/^N/.test(after[a1 + 1]?.tg || "") && !stop(after[0]) && toks[x + 1] === after[0]) { const c0 = g(x); put(x, g(x + 1).replace(/^(a|an) /, "the ")); put(x + 1, c0); return; } }
    put(x, vi === 0 && a === 0 ? up(g(x), `${p === "I" ? "I" : p} ${g(x).charAt(0).toLowerCase()}${g(x).slice(1)}`) : `${p} ${g(x)}`);
  });
  // Testilauseiden viat 25.12.: Gos leat don? (you kahdesti), veadját, hatt/had, monikon this, busse, guđe + paikka
  if (toks.some((t) => /^ve(aj|adj)/.test(low(t))) && /^mo$/.test(low(toks[0])) && /^how (do|does|did)$/i.test(g(0))) {
    const v = toks.findIndex((t) => /^ve(aj|adj)/.test(low(t))), s = g(v - 1);
    const pl = /^(you|we|they)$/i.test(s) || /^N\.Pl\.Nom/.test(toks[v - 1]?.tg || "");
    put(0, `How ${/did$/.test(g(0)) ? (pl ? "were" : "was") : /^I$/.test(s) ? "am" : pl ? "are" : "is"}`); put(v, "doing");
  }
  toks.forEach((t, i) => {
    const w = low(t), c = g(i), n = toks[i + 1], p = toks[i - 1];
    if (/^ve(aján|adjá|ajat|adjit|adjat)$/.test(w) && /\bthings?$/.test(c)) put(i, c.replace(/things?$/, !/^how\b/i.test(g(0)) && !/^(bures|buorebut|heajut|funet)$/.test(low(n || {})) ? "can" : w === "veadjá" ? "is" : w === "veaján" ? "am" : "are"));
    if (w === "leamaš" && c === "had" && /^have$/.test(g(i - 1)) && /\b(do|does) not$|\b(don't|doesn't)$/.test(g(i - 2))) { put(i - 2, g(i - 2).replace(/\bdo not$/, "have not").replace(/\bdoes not$/, "has not").replace(/don't$/, "haven't").replace(/doesn't$/, "hasn't")); put(i - 1, ""); }
    if (/^(dát|dat)$/.test(w) && /^(this|that)$/i.test(c) && !stop(t)) { let k = i + 1; while (/^A\.Attr/.test(toks[k]?.tg || "") && !stop(toks[k])) k++; if (/^N\.Pl\.Nom/.test(toks[k]?.tg || "")) put(i, up(c, /^this$/i.test(c) ? "these" : "those")); }
    if (w === "unnán" && /^little$/.test(c) && /^N\.Pl/.test(n?.tg || "") && /s$|people|children/.test(g(i + 1)) && !/^(ruđat)$/.test(low(n))) put(i, "few");
    if (/^čuohpaduvvon$/.test(w) && /^\[|skj/.test(c)) put(i, "cut");
    if (/^gipsejuvvon$/.test(w) && /^\[/.test(c)) put(i, "in a cast");
    if (w === "áigi" && /time$/.test(c) && /^guhká$/.test(low(p)) && toks.length === 2) { put(i - 1, up(g(i - 1), "a long time")); put(i, ""); }
  });
  // Guđe viesus don orut? = Which house do you live in?
  if (q && /^guđe$/.test(low(toks[0])) && /^who$/i.test(g(0)) && /^N\.Sg\.Loc/.test(toks[1]?.tg || "") && toks[2]) {
    const s = toks.findIndex((t, i) => i > 1 && /^PP\.Nom/.test(t.tg || "")), m = /^V\.(Prs|Prt)\.(..\d)/.exec(toks.find((t) => /^V\.(Prs|Prt)/.test(t.tg || ""))?.tg || "");
    put(0, "In which"); put(1, g(1).replace(/^(in|at|on) /, "").replace(/^(the|a|an) /, ""));
    if (s > 0 && m && !/^(do|does|did)\b/.test(g(s))) put(s, `${m[1] === "Prt" ? "did" : m[2] === "Sg3" ? "does" : "do"} ${g(s)}`);
  }
}

