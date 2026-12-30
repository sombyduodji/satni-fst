/* Kuvapelin kuvat ja aiheet (käyttäjä 26.12.2026: oma Kuvat-osio Peleihin, malli hyväksytty).
   Kuvat web/kuvat/peli/*.webp (Z-Image-Turbo). Käyttäjä hyväksyy jokaisen kuvan ennen kuin se tulee tänne.
   Rivi: [saame, tiedosto, suomi, norja, englanti]; tyhjä käännös = sana jää siinä kielessä pois. */
"use strict";
const PELI_PIC_TOPICS = {
  "pictures": [
    ["boazu", "boazu", "poro", "rein", "reindeer"],
    ["beana", "beana", "koira", "hund", "dog"],
    ["njoammil", "njoammil", "jänis", "hare", "hare"],
    ["guovža", "guovza", "karhu", "bjørn", "bear"],
    ["gumpe", "gumpe", "susi", "ulv", "wolf"],
    ["albbas", "albbas", "ilves", "gaupe", "lynx"],
    ["rieban", "rieban", "kettu", "rev", "fox"],
    ["oarri", "oarri", "orava", "ekorn", "squirrel"],
    ["cuoppu", "cuoppu", "sammakko", "frosk", "frog"],
    ["sávza", "savza", "lammas", "sau", "sheep"],
    ["njukča", "njukca", "joutsen", "svane", "swan"],
    ["jievjaskuolfi", "jievjaskuolfi", "tunturipöllö", "snøugle", "snowy owl"],
    ["geatki", "geatki", "ahma", "jerv", "wolverine"],
    ["njálla", "njalla", "naali", "fjellrev", "Arctic fox"],
    ["ealga", "ealga", "hirvi", "elg", "moose, elk"],
    ["čeavrris", "ceavrris", "saukko", "oter", "otter"],
    ["morša", "morsa", "mursu", "hvalross", "walrus"],
    ["jiekŋaguovža", "jieknaguovza", "jääkarhu", "isbjørn", "polar bear"],
    ["buoidda", "buoidda", "kärppä", "røyskatt", "stoat"],
    ["mievri", "mievri", "mäyrä", "grevling", "badger"],
    ["biikagoašku", "biikagoasku", "siili", "piggsvin", "hedgehog"],
    ["sáhpán", "sahpan", "hiiri", "mus", "mouse"],
    ["gáhttu", "gahttu", "kissa", "katt", "cat"],
    ["gussa", "gussa", "lehmä", "ku", "cow"],
    ["spiidni", "spiidni", "sika", "gris", "pig"],
    ["goahppil", "goahppil", "koppelo", "røy", "capercaillie hen"],
    ["beahceloddi", "beahceloddi", "metso", "storfugl", "capercaillie"],
    ["beaiveloddi", "beaiveloddi", "perhonen", "sommerfugl", "butterfly"],
    ["meahccespiidni", "meahccespiidni", "villisika", "villsvin", "wild boar"],
    ["goddesáhpán", "goddesahpan", "sopuli", "lemen", "lemming"],
    ["girdisáhpán", "girdisahpan", "lepakko", "flaggermus", "bat"],
    ["njuorju", "njuorju", "hylje", "sel", "seal"],
    ["fáhkan", "fahkan", "miekkavalas", "spekkhogger", "killer whale"],
    ["skire", "skire", "harakka", "skjære", "magpie"],
    ["gáranas", "garanas", "korppi", "ravn", "raven"],
    ["rievssat", "rievssat", "riekko", "lirype", "willow ptarmigan"],
    ["bovttáš", "bovttas", "lunni", "lundefugl", "puffin"],
    ["guovssat", "guovssat", "kuukkeli", "lavskrike", "Siberian jay"],
    ["goaskin", "goaskin", "kotka", "ørn", "eagle"],
    ["čáihni", "caihni", "tikka", "hakkespett", "woodpecker"],
    ["ruksesruoivil", "ruksesruoivil", "punatulkku", "dompap", "bullfinch"],
    ["guorga", "guorga", "kurki", "trane", "crane"],
    ["cagan", "cagan", "meriharakka", "tjeld", "oystercatcher"],
    ["hurri", "hurri", "teeri", "orrfugl", "black grouse"],
    ["luossa", "luossa", "lohi", "laks", "salmon"],
    ["hávga", "havga", "hauki", "gjedde", "pike"],
    ["vuoskku", "vuoskku", "ahven", "abbor", "perch"],
    ["ággaras", "aggaras", "ankerias", "ål", "eel"]],
  "picFood": [
    ["sarrit", "sarrit", "mustikka", "blåbær", "bilberry, blueberry"],
    ["jokŋa", "jokna", "puolukka", "tyttebær", "lingonberry"],
    ["jieret", "jieret", "punaherukka", "rips", "redcurrant"],
    ["gáiccamuorji", "gaiccamuorji", "vadelma", "bringebær", "raspberry"],
    ["eanamuorji", "eanamuorji", "mansikka", "jordbær", "strawberry"],
    ["eappel", "eappel", "omena", "eple", "apple"],
    ["banána", "banana", "banaani", "banan", "banana"],
    ["appelsiidna", "appelsiidna", "appelsiini", "appelsin", "orange"],
    ["sitrovdna", "sitrovdna", "sitruuna", "sitron", "lemon"],
    ["viidnemuorji", "viidnemuorji", "viinirypäle", "drue", "grape"],
    ["čirsa", "cirsa", "kirsikka", "kirsebær", "cherry"],
    ["lupmu", "lupmu", "luumu", "plomme", "plum"],
    ["buđet", "budet", "peruna", "potet", "potato"],
    ["lávki", "lavki", "sipuli", "løk", "onion"],
    ["rušpi", "ruspi", "porkkana", "gulrot", "carrot"],
    ["kálla", "kalla", "kaali", "kål", "cabbage"],
    ["ruksesruohtas", "ruksesruohtas", "punajuuri", "rødbete", "beetroot"],
    ["earta", "earta", "herne", "ert", "pea"],
    ["gurká", "gurka", "kurkku", "agurk", "cucumber"],
    ["tomáhtta", "tomahtta", "tomaatti", "tomat", "tomato"],
    ["láibi", "laibi", "leipä", "brød", "bread"],
    ["gáhkku", "gahkku", "kakku", "kake", "cake"],
    ["keaksa", "keaksa", "keksi", "kjeks", "biscuit"],
    ["buvru", "buvru", "puuro", "grøt", "porridge"],
    ["márfi", "marfi", "makkara", "pølse", "sausage"],
    ["mális", "malis", "keitto", "suppe", "soup"],
    ["vuodjaláibi", "vuodjalaibi", "voileipä", "smørbrød", "sandwich"],
    ["pizza", "pizza", "pizza", "pizza", "pizza"],
    ["mielki", "mielki", "maito", "melk", "milk"],
    ["vuodja", "vuodja", "voi", "smør", "butter"],
    ["vuostá", "vuosta", "juusto", "ost", "cheese"],
    ["monni", "monni", "muna", "egg", "egg"],
    ["honnet", "honnet", "hunaja", "honning", "honey"],
    ["šuhkoláda", "suhkolada", "suklaa", "sjokolade", "chocolate"],
    ["gáffe", "gaffe", "kahvi", "kaffe", "coffee"],
    ["luomi", "luomi", "hilla, lakka", "molte", "cloudberry"]],
  "picHome": [
    ["viessu", "viessu", "talo", "hus", "house"],
    ["uksa", "uksa", "ovi", "dør", "door"],
    ["láse", "lase", "ikkuna", "vindusrute", "window"],
    ["boardda", "boardda", "portaat", "trapp", "stairs"],
    ["áidi", "aidi", "aita", "gjerde", "fence"],
    ["stuollu", "stuollu", "tuoli", "stol", "chair"],
    ["soffá", "soffa", "sohva", "sofa", "sofa"],
    ["beaŋka", "beanka", "penkki", "benk", "bench"],
    ["seaŋga", "seanga", "sänky", "seng", "bed"],
    ["geaŧŧu", "geattu", "kehto", "vogge", "cradle"],
    ["beavdi", "beavdi", "pöytä", "bord", "table"],
    ["skábe", "skabe", "kaappi", "skap", "cupboard"],
    ["girjehildu", "girjehildu", "kirjahylly", "bokhylle", "bookshelf"],
    ["lámpá", "lampa", "lamppu", "lampe", "lamp"],
    ["speajal", "speajal", "peili", "speil", "mirror"],
    ["láseliidni", "laseliidni", "verho", "gardin", "curtain"],
    ["omman", "omman", "uuni", "stekeovn", "oven"],
    ["bánno", "banno", "pannu", "steikepanne", "frying pan"],
    ["málesruitu", "malesruitu", "kattila", "middagsgryte", "pot"],
    ["bohtal", "bohtal", "pullo", "flaske", "bottle"],
    ["mugga", "mugga", "muki", "mugge", "mug"],
    ["bassaladdanmašiidna", "bassaladdanmasiidna", "pesukone", "vaskemaskin", "washing machine"],
    ["giehtatelefovdna", "giehtatelefovdna", "kännykkä", "mobiltelefon", "mobile phone"],
    ["dihtor", "dihtor", "tietokone", "datamaskin", "computer"],
    ["boallobeavdi", "boallobeavdi", "näppäimistö", "tastatur", "keyboard"],
    ["rádio", "radio", "radio", "radio", "radio"],
    ["sáibu", "saibu", "saippua", "såpe", "soap"],
    ["sihkaldat", "sihkaldat", "pyyhe", "håndkle", "towel"],
    ["bátnegusta", "batnegusta", "hammasharja", "tannbørste", "toothbrush"],
    ["čohkun", "cohkun", "kampa", "kam", "comb"],
    ["hivsset", "hivsset", "vessa", "toalett", "toilet"],
    ["suohpal", "suohpal", "luuta", "sopelime", "broom"],
    ["sahá", "saha", "saha", "sag", "saw"],
    ["ákšu", "aksu", "kirves", "øks", "axe"],
    ["spiikkár", "spiikkar", "naula", "spiker", "nail"],
    ["skruva", "skruva", "ruuvi", "skrue", "screw"],
    ["basttat", "basttat", "pihdit", "tang", "pliers"],
    ["skárrit", "skarrit", "sakset", "saks", "scissors"],
    ["goaivu", "goaivu", "lapio", "spade", "spade"],
    ["girji", "girji", "kirja", "bok", "book"],
    ["bliánta", "blianta", "lyijykynä", "blyant", "pencil"]],
  "picClothes": [
    ["jáhkka", "jahkka", "takki", "jakke", "jacket"],
    ["báidi", "baidi", "paita", "skjorte", "shirt"],
    ["ullobáidi", "ullobaidi", "villapaita", "ullgenser", "wool sweater"],
    ["buvssat", "buvssat", "housut", "bukse", "trousers"],
    ["skuovva", "skuovva", "kenkä", "sko", "shoe"],
    ["fáhcca", "fahcca", "tumppu", "vott", "mitten"],
    ["gahpir", "gahpir", "lakki", "lue", "cap"],
    ["háhtta", "hahtta", "hattu", "hatt", "hat"],
    ["čeabetliidni", "ceabetliidni", "kaulahuivi", "skjerf", "scarf"],
    ["suohkku", "suohkku", "sukka", "strømpe", "sock"],
    ["suorbmafáhcca", "suorbmafahcca", "sormikas", "hanske", "glove"],
    ["gummestevvel", "gummestevvel", "kumisaapas", "gummistøvel", "rubber boot"]]
};
// mugga voi olla muki, kannu tai tuoppi (käyttäjä 26.12.), joten se ei ole muiden juoma- ja kaatoastioiden kanssa.
// Samannäköiset kuvat eivät ole koskaan samassa kysymyksessä eivätkä samalla muistipelilaudalla (sana voi olla monessa ryhmässä)
const PELI_PIC_ALIKE = [["sáhpán", "goddesáhpán"], ["spiidni", "meahccespiidni"], ["gáhttu", "albbas"], ["goahppil", "beahceloddi"], ["goahppil", "rievssat"], ["gumpe", "beana"], ["gáranas", "hurri"], ["buoidda", "čeavrris"], ["guovža", "geatki"], ["njuorju", "morša"], ["luossa", "hávga", "ággaras"],
  ["jokŋa", "jieret"], ["luomi", "gáiccamuorji"], ["eappel", "tomáhtta"], ["buvru", "mális"], ["láibi", "vuodjaláibi"], ["vuodja", "vuostá"], ["appelsiidna", "sitrovdna"], ["ruksesruohtas", "rušpi"],
  ["stuollu", "beaŋka", "soffá"], ["skábe", "uksa"], ["láse", "láseliidni"], ["omman", "bassaladdanmašiidna"], ["seaŋga", "geaŧŧu"], ["dihtor", "boallobeavdi"],
  ["viessu", "uksa"], ["viessu", "láse"], ["viessu", "boardda"], ["girji", "girjehildu"],  // talossa näkyy ovi, ikkunat ja portaat, hyllyssä kirjoja
  ["spiikkár", "skruva"], ["basttat", "skárrit"], ["goaivu", "suohpal"], ["mugga", "gáffe", "mielki", "bohtal", "gohppu"], ["gahpir", "háhtta"], ["jáhkka", "báidi", "ullobáidi"], ["fáhcca", "suorbmafáhcca"], ["skuovva", "gummestevvel"]];
const peliPicAlike = Object.create(null);  // sana -> samannäköiset sanat
for (const g of PELI_PIC_ALIKE) for (const w of g) peliPicAlike[w] = (peliPicAlike[w] || []).concat(g.filter((x) => x !== w));
const peliPicClash = (a, b) => !!peliPicAlike[a] && peliPicAlike[a].includes(b);
const PELI_PIC_FILE = Object.assign(Object.create(null), Object.fromEntries(Object.values(PELI_PIC_TOPICS).flat().map((r) => [r[0], r[1]])));
const peliPicSrc = (sme) => (PELI_PIC_FILE[sme] ? `kuvat/peli/${PELI_PIC_FILE[sme]}.webp` : "");
// Čále (käyttäjä 29.12.2026): kuvan muut oikeat nimet sanakirjasta (sama merkitys kuin kuvan sanalla) ja toisena yleisemmät tai
// lähellä olevat nimet, joista saa pisteen vähemmän ja näkee kuvan sanan. Vain nämä: käännöksen mukaan kelpaisi kurkun kuvalle myös nielu
const PELI_PIC_ALSO = { __proto__: null,
  "guovža": ["bierdna áddjá muoddááddjá"], "gumpe": ["návdi ruomas"], "cuoppu": ["rihcit rihccecuoppu"], "jievjaskuolfi": ["vilgesskuolfi", "skuolfi"],
  "ealga": ["sarvva"], "biikagoašku": ["sággespiidni"], "sáhpán": ["sábin", "njierrá šnjierrá"], "gáhttu": ["bussá busegáhttu gissi"],
  "beaiveloddi": ["beaivelottáš"], "meahccespiidni": ["villaspiidni"], "girdisáhpán": ["soadjesáhpán soadjasáhpán náhkkesoadji"], "fáhkan": ["fahkon"],
  "skire": ["ruoššaskire ruoššagáranas"], "gáranas": ["bulddogas buldugas ruŋka ruŋku goarpa"], "luossa": ["luossaguolli"], "beahceloddi": ["čukčá"],
  "vuoskku": ["vuskkon"], "boazu": ["", "heargi sarvvis"], "beana": ["", "ráhkká"], "sarrit": ["", "alitmuorji"],
  "jieret": ["jeret"], "gáiccamuorji": ["váran gahpermuorji"], "eanamuorji": ["eatnanmuorji eananmuorji"], "eappel": ["ebel eahppel eppel"],
  "appelsiidna": ["ebelsiidna"], "čirsa": ["kirsamuorji"], "buđet": ["bohtás buđeita bohtehtos botehtos buhtat buđeahtta"], "rušpi": ["fiskesruohtas golleruohtas"],
  "earta": ["hearta"], "gurká": ["agurka"], "tomáhtta": ["tomáhta"], "láibi": ["", "stumpa"],
  "buvru": ["suohkat"], "mális": ["málli"], "monni": ["manni"], "honnet": ["miehta"],
  "šuhkoláda": ["šuhkoláde šukkoláda šukkoláde"], "gáffe": ["káffe gáfet káfet"], "luomi": ["láttat"], "viessu": ["dállu", "visti stohpu"],
  "láse": ["glássa láseráigi", "lássa"], "boardda": ["tráhppa ráhppa", "ráidalas"], "áidi": ["", "gárdi"], "stuollu": ["", "stovla"],
  "soffá": ["suffá"], "geaŧŧu": ["geahttu geaktu geŧo"], "beavdi": ["bordi"], "skábe": ["skáhppe skáhppa gábe"],
  "girjehildu": ["girjeildu"], "lámpá": ["lámpu", "goallu"], "speajal": ["speadjal"], "láseliidni": ["lássaliidni glássaliidni gardiidna"],
  "omman": ["oapman uvdna"], "bánno": ["", "gieđbmi"], "málesruitu": ["ruitu vuoššanruitu kástarulla gieđbmi", "máleslihtti"], "bohtal": ["boahtal flásku lásku"],
  "giehtatelefovdna": ["mobiilatelefovdna mátketelefovdna mobiila"], "boallobeavdi": ["tastatuvra"], "sáibu": ["sovppá sáibbo"], "bátnegusta": ["bátnekusta"],
  "čohkun": ["gálggan gálgan čogu"], "suohpal": ["luvdá"], "spiikkár": ["spigir spihkár", "návli"], "skruva": ["sruva"],
  "basttat": ["doaŋggat táŋggat"], "skárrit": ["skierat"], "goaivu": ["spáđđa spoađđu"], "bliánta": ["liánta blyánta"],
  "jáhkka": ["readdju"], "báidi": ["skirtu"], "buvssat": ["buksa"], "skuovva": ["", "gáma"],
  "fáhcca": ["fáhccabealli váhcca"], "gahpir": ["spupma", "šávká"], "čeabetliidni": ["kuššát šearfa"], "suorbmafáhcca": ["suorpmahat suorpmat"],
  "gummestevvel": ["gummesáppat gummisáppat gummistevvel gummegáma"] };
const PELI_PIC_MIN = 8;  // aihe näkyy vasta, kun kuvia on tarpeeksi vaihteleviin vääriin vaihtoehtoihin
const peliIsPic = (mode) => mode === "picAll" || mode in PELI_PIC_TOPICS;
const peliPicLang = () => ({ fi: 2, en: 4 }[sanastoLang()] || 3);
// Aiheen rivit pelin muodossa: [saame, suomi, norja tai englanti, aihe, järjestysnumero]
function peliPicRows(topic) {
  const L = peliPicLang();
  return PELI_PIC_TOPICS[topic].map((r, i) => [r[0], r[2], r[L === 2 ? 3 : L], topic, i]).filter((w, i) => PELI_PIC_TOPICS[topic][i][L]);
}
const peliPicTopicsOn = () => Object.keys(PELI_PIC_TOPICS).filter((k) => peliPicRows(k).length >= PELI_PIC_MIN);
const peliPicPool = (mode) => (mode === "picAll" ? peliPicTopicsOn().flatMap(peliPicRows) : peliPicRows(mode));
const peliPicOk = (mode) => (mode === "picAll" ? peliPicTopicsOn().length > 1 : peliPicTopicsOn().includes(mode));
// Laatan kuvat: aiheesta kolme, kaikista kuusi eri aiheista vuorotellen
function peliPicArt(mode) {
  const tops = mode === "picAll" ? peliPicTopicsOn() : [mode], n = mode === "picAll" ? 6 : 3, out = [];
  for (let i = 0; out.length < n && i < 20; i++) for (const k of tops) { const r = PELI_PIC_TOPICS[k][i]; if (r && out.length < n) out.push(r[0]); }
  return `<span class="pt-pics" aria-hidden="true">${out.map((w) => `<img src="${peliPicSrc(w)}" alt="" width="420" height="420" draggable="false" loading="lazy">`).join("")}</span>`;
}
// Samannäköisistä vain yksi samalle muistipelilaudalle
const peliPicOnePerLook = (rows) => { const out = []; for (const w of rows) if (!out.some((o) => peliPicClash(o[0], w[0]))) out.push(w); return out; };
