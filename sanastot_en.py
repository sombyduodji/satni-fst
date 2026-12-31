"""Sanastojen englanti (2026-11-21): otsikot, ohjeet, osiot ja rivien englanninkieliset vastineet.

Avaimena listan tunniste ja rivin ensimmäinen saamen sana (kuten SECTIONS sanastot.py:ssä). sanastot.py lisää
jokaiselle riville kentän "en" (ja otsikoille, ohjeille, huomautuksille ja esimerkeille). Puuttuva sana näkyy ajon
lopussa ongelmana. Käännökset on kirjoitettu käsin sanakirjan suomen- ja norjankielisten vastineiden mukaan.
"""

TITLES = {"luvut": "Numbers and ordinals", "viikonpaivat": "Days of the week", "kuukaudet": "Months",
          "vuodenajat": "Seasons", "aika": "Times of day", "suunnat": "Points of the compass", "suku": "Family and relatives",
          "varit": "Colours", "porot": "Reindeer", "saa": "Weather", "lumi": "Snow and ice", "pronominit": "Pronouns",
          "kysymykset": "Question words", "tervehdykset": "Greetings", "kalastus": "Fishing and hunting"}

HINTS = {"viikonpaivat": "vuossárga = Monday · vuossárgga = on Monday",
         "kuukaudet": "ođđajagemánnu = January · ođđajagemánu = January's · ođđajagemánus = in January",
         "suunnat": "davvi = north · davvin = in the north · davás = northwards",
         "suku": "Sámi has different words for the father's and the mother's siblings",
         "pronominit": "Sámi has its own form for two · moai = we two · mii = we (three or more)",
         "vuodenajat": "the Sámi year has eight seasons · giđđadálvi = late winter · giđđadálvvis = in late winter",
         "aika": "iđit = morning · iđđes = in the morning · eahket = evening · eahkes = in the evening",
         "porot": "reindeer have their own words by age and sex · áldu = doe · vuonjal = doe in its second year",
         "kysymykset": "the question word inflects · gii = who · gean = whose · geasa = to whom",
         "varit": "adjectives have their own form before a noun · vielgat = white · vilges muohta = white snow"}

SECTIONS = {
    "vuodenajat": ["Spring", "Summer", "Autumn", "Winter"],
    "aika": ["Times of the day", "Days", "Early and late", "Clock and time"],
    "suku": ["Close family", "Relatives"],
    "porot": ["Reindeer and herd", "Bulls, does and calves"],
    "kalastus": ["Fish", "Fishing", "Hunting"],
    "pronominit": ["Singular", "Dual", "Plural"],
    "kysymykset": ["Who, what, what kind", "Where, where to, when", "Why, how, how many"],
    "tervehdykset": ["Greetings", "Meeting", "Thanks and sorry", "Goodbyes", "Regards", "Holidays", "Congratulations", "Condolences"],
}

# Rivi: saamen ensimmäinen sana -> [englanti, muoto, ...] (sama järjestys kuin suomen ja norjan muodoilla)
ROWS = {
    "viikonpaivat": {"vuossárga": ["Monday", "on Monday"], "mánnodat": ["Monday", "on Monday"],
                     "maŋŋebárga": ["Tuesday", "on Tuesday"], "disdat": ["Tuesday", "on Tuesday"],
                     "gaskavahkku": ["Wednesday", "on Wednesday"], "duorastat": ["Thursday", "on Thursday"],
                     "bearjadat": ["Friday", "on Friday"], "lávvordat": ["Saturday", "on Saturday"],
                     "sotnabeaivi": ["Sunday", "on Sunday"]},
    "kuukaudet": {"ođđajagemánnu": ["January", "in January"], "guovvamánnu": ["February", "in February"],
                  "njukčamánnu": ["March", "in March"], "cuoŋománnu": ["April", "in April"], "miessemánnu": ["May", "in May"],
                  "geassemánnu": ["June", "in June"], "suoidnemánnu": ["July", "in July"], "borgemánnu": ["August", "in August"],
                  "čakčamánnu": ["September", "in September"], "golggotmánnu": ["October", "in October"],
                  "skábmamánnu": ["November", "in November"], "juovlamánnu": ["December", "in December"]},
    "vuodenajat": {"giđđadálvi": ["late winter", "in late winter"], "giđđa": ["spring", "in spring"],
                   "giđđageassi": ["early summer", "in early summer"], "geassi": ["summer", "in summer"],
                   "čakčageassi": ["late summer", "in late summer"], "čakča": ["autumn", "in autumn"],
                   "čakčadálvi": ["early winter", "in early winter"], "dálvi": ["winter", "in winter"]},
    "aika": {"ovddit beaivi": ["the day before yesterday"], "don beaivve": ["the day after tomorrow"], "iđit": ["morning", "in the morning"], "beaivi": ["day", "during the day"], "gaskabeaivi": ["noon, midday"],
             "maŋŋelgaskabeaivi": ["afternoon", "in the afternoon"], "eahket": ["evening", "in the evening"],
             "idja": ["night", "at night"], "gaskaidja": ["midnight"], "odne": ["today"], "ihttin": ["tomorrow"],
             "ikte": ["yesterday"], "dál": ["now"], "vahkku": ["week"], "diibmu": ["clock, hour"], "minuhtta": ["minute"],
             "galles": ["at what time?"],
             # 2026-11-22: sanakirjan englanti (sekunda, árrat, maŋŋit, fargga) tai suomen ja norjan mukaan
             "jándor": ["day (24 hours)"], "sekunda": ["second"], "diibmobealli": ["half an hour"],
             "kvárta": ["quarter of an hour"], "árrat": ["early"], "maŋŋit": ["late"], "fargga": ["soon"],
             "easkka": ["just now, only just"]},
    "suunnat": {"davvi": ["north", "in the north", "northwards"], "lulli": ["south", "in the south", "southwards"],
                "nuorta": ["east", "in the east", "eastwards"], "oarji": ["west", "in the west", "westwards"]},
    "suku": {"eadni": ["mother"], "áhčči": ["father"], "áhkku": ["grandmother"], "áddjá": ["grandfather"], "mánná": ["child"],
             "nieida": ["daughter, girl"], "bárdni": ["son, boy"], "oabbá": ["sister"], "unnaoappáš": ["little sister"],
             "viellja": ["brother"], "unnavieljaš": ["little brother"], "siessá": ["aunt"], "goaski": ["aunt"], "muoŧŧá": ["aunt"],
             "eahki": ["uncle"], "čeahci": ["uncle"], "eanu": ["uncle"], "mánáidmánná": ["grandchild"]},
    "varit": {"vielgat": ["white"], "čáhppat": ["black"], "ruoksat": ["red"], "alit": ["blue"], "ruoná": ["green"],
              "fiskat": ["yellow"], "ruškat": ["brown"], "ránis": ["grey"], "oránša": ["orange"]},
    "porot": {"boazu": ["reindeer"], "eallu": ["herd of reindeer"], "áldu": ["female reindeer, doe"],
              "sarvvis": ["bull, uncastrated male reindeer"], "heargi": ["draught reindeer, castrated male"],
              "miessi": ["reindeer calf"], "čearpmat": ["calf in its first winter"],
              "vuonjal": ["female reindeer in its second year"], "varit": ["male reindeer in its second year"],
              "rotnu": ["barren doe"], "gárdi": ["corral, fence for separating reindeer"]},
    "saa": {"dálki": ["weather"], "muohta": ["snow"], "vahca": ["fresh snow"], "cuoŋu": ["snow crust"],
            "oppas": ["deep untrodden snow"], "seaŋáš": ["granular snow at the bottom of the snow cover"],
            "njáhcu": ["thaw"], "arvi": ["rain"], "biegga": ["wind"], "buolaš": ["frost, freezing cold"], "liekkas": ["warm"],
            "galmmas": ["cold"], "beaivváš": ["sun"], "balva": ["cloud"], "mierká": ["fog"], "jiekŋa": ["ice"],
            "stoarbma": ["storm"], "baján": ["thunder"],
            "čearga": ["snowdrift"], "šlahtti": ["sleet"], "bihci": ["hoarfrost"], "ritni": ["rime on trees"], "bievla": ["bare ground (snow melted)"], "girse": ["ground frost"], "jiehkki": ["glacier"], "jieŋas": ["ice road"], "muohtačalbmi": ["snowflake"], "láhttu": ["ski track"], "sabet": ["ski"], "gielká": ["sledge"], "geres": ["pulka (sled)"], "muohtaskohter": ["snowmobile"], "muohttit": ["to snow"], "čuoigat": ["to ski"]},
    "kalastus": {"guolli": ["fish"], "luossa": ["salmon"], "čuovža": ["whitefish"], "hávga": ["pike"], "rávdu": ["Arctic char"], "dápmot": ["trout"], "vuoskku": ["perch"], "njáhká": ["burbot"], "soavvil": ["grayling"], "dorski": ["cod"], "sallit": ["herring"], "fierbmi": ["net"], "nuohtti": ["seine net"], "vuogga": ["fishhook, lure"], "stággu": ["fishing rod"], "duorgu": ["fishing line"], "seakti": ["bait"], "giehtaváđđu": ["jig (ice fishing)"], "bivddus": ["trap, fishing gear"], "fanas": ["boat"], "áiru": ["oar"], "suhkat": ["to row"], "oaggut": ["to angle"], "guolástit": ["to fish"], "guolásteaddji": ["fisherman"], "sálaš": ["catch"], "luossajohka": ["salmon river"], "suovastit": ["to smoke (fish, meat)"], "bivdi": ["hunter"], "bissu": ["gun"], "báhčit": ["to shoot"], "dávgi": ["bow"], "njuolla": ["arrow"], "fuođđu": ["game (animals)"], "bivdolohpi": ["fishing or hunting licence"], "ealga": ["elk"], "hurri": ["black grouse"], "čáhceloddi": ["duck"], "čuonjá": ["goose"], "neahti": ["pine marten"], "mádjit": ["beaver"], "čeavrris": ["otter"]},
    "pronominit": {"mun": ["I · my, me · to me · with me · together with me"], "don": ["you · your, you · to you · with you · together with you"],
                   "son": ["he/she · his/her, him/her · to him/her · with him/her · together with him/her"],
                   "moai": ["we two · our (two), us two · to us two · with us two · together with us two"],
                   "doai": ["you two · your (two), you two · to you two · with you two · together with you two"],
                   "soai": ["they two · their (two), them two · to them two · with them two · together with them two"],
                   "mii": ["we · our, us · to us · with us · together with us"], "dii": ["you (all) · your, you (all) · to you · with you · together with you"],
                   "sii": ["they · their, them · to them · with them · together with them"]},
    "kysymykset": {"gii": ["who · whose · to whom · from whom · with whom"], "mii": ["what · what (object) · to what · from what, in what · with what"], "gos": ["where, from where"], "gosa": ["where to"], "goas": ["when"],
                   "manne": ["why"], "mo": ["how"], "galle": ["how many"], "galles": ["at what time"],
                   "goabbá": ["which (of two)"], "makkár": ["what kind of"]},
    "tervehdykset": {"Bures!": ["hi, hello"], "Dearvva!": ["hi"], "Buorre iđit": ["good morning"], "Buorre beaivi": ["good day"],
                     "Buorre eahket": ["good evening"], "Buorre idja": ["good night"], "Bures boahtin": ["welcome"],
                     "Mo manná?": ["how are you?"], "Veaján bures": ["I'm well"], "Mu namma lea …": ["my name is …"],
                     "Giitu": ["thanks"], "Ollu giitu": ["thank you very much"], "Leage buorre": ["here you are, you're welcome"],
                     "Buresboahtin beavdái!": ["welcome to the table, help yourself"], "Ándagassii": ["sorry, excuse me"],
                     "Bivddán ándagassii": ["I apologise"],
                     "Mana dearvan": ["goodbye (to one who leaves)"], "Manni dearvan": ["goodbye (to two who leave)"],
                     "Mannet dearvan": ["goodbye (to several who leave)"], "Báze dearvan": ["goodbye (to one who stays)"],
                     "Báhcci dearvan": ["goodbye (to two who stay)"], "Báhccet dearvan": ["goodbye (to several who stay)"],
                     "Oaidnaleapmái": ["see you"], "Oaidnalit ihttin!": ["see you tomorrow"],
                     "Dearvvuođat": ["greetings, regards"], "Dearvvuođat ruoktot!": ["greetings to everyone at home"],
                     "Dearvvuođaiguin": ["best regards (at the end of a letter)"],
                     "Buorit juovllat!": ["merry Christmas"], "Lihkolaš ođđa jahki!": ["happy New Year"],
                     "Buorit beassážat!": ["happy Easter"], "Buriid mihcamáraid!": ["happy Midsummer"], "Buori geasi!": ["have a nice summer"],
                     "Buori sámi álbmotbeaivvi!": ["happy Sámi National Day"], "Buori ustibabeaivvi!": ["happy Valentine's Day (Friends' Day)"],
                     "Buori iehčanasvuođabeaivvi!": ["happy Independence Day (Finland)"],
                     "Lihkku beivviin!": ["congratulations on your day"], "Buori šaddanbeaivvi!": ["happy birthday"],
                     "Lihku dutnje!": ["congratulations"], "Válddán oasi morrašii": ["my condolences"], "Vuoiŋŋas ráfis": ["rest in peace"]},
}

# Tervehdysten vastaukset englanniksi (sanastot.py tervehdykset_data)
REPLY_EN = {"Bures bures!": "hi, hi", "Dearvva dearvva!": "hi, hi", "Ipmel atti!": "same to you (literally: God grant)", "Buorre idja": "good night",
            "Giitu": "thanks", "Bures dat manná": "I'm fine", "Ollu giitu": "thank you very much"}

# Rivin huomautus (suomeksi ja norjaksi jo listassa): sama avain
NOTES = {"tervehdykset": {"Bures!": "when you haven't seen each other for a while; with a handshake"}, "vuodenajat": {"giđđadálvi": "March–April", "giđđageassi": "June", "čakčageassi": "August–September",
                        "čakčadálvi": "October–November"},
         "suku": {"siessá": "father's sister", "goaski": "mother's older sister", "muoŧŧá": "mother's younger sister",
                  "eahki": "father's older brother", "čeahci": "father's younger brother", "eanu": "mother's brother"}}

# Esimerkit (värit ja kysymykset): saamen esimerkki -> englanti
EXAMPLES = {"vilges muohta": "white snow", "čáhppes beana": "black dog", "rukses dállu": "red house", "alit albmi": "blue sky",
            "ruoná rássi": "green grass", "fiskes lieđđi": "yellow flower", "ruškes boazu": "brown reindeer",
            "ránes gáhttu": "grey cat", "oránša biila": "orange car",
            "Gii don leat?": "Who are you?", "Mii dát lea?": "What is this?", "Goabbá lea du?": "Which one is yours?",
            "Makkár dálki lea?": "What is the weather like?", "Gos don orut?": "Where do you live?",
            "Gosa don manat?": "Where are you going?", "Goas don boađát?": "When are you coming?",
            "Galles don boađát?": "At what time are you coming?", "Manne don leat dáppe?": "Why are you here?",
            "Mo manná?": "How are you?", "Galle jagi don leat?": "How old are you?"}

EN_ORD = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh",
          "twelfth", "thirteenth", "fourteenth", "fifteenth", "sixteenth", "seventeenth", "eighteenth", "nineteenth"]
EN_TENS = {2: "twenty", 3: "thirty", 4: "forty", 5: "fifty", 6: "sixty", 7: "seventy", 8: "eighty", 9: "ninety"}


def en_ord(n):
    if n < 20:
        return EN_ORD[n]
    if n < 100:
        return EN_TENS[n // 10][:-1] + "ieth" if n % 10 == 0 else EN_TENS[n // 10] + "-" + EN_ORD[n % 10]
    if n == 100:
        return "hundredth"
    if n < 200:
        return "hundred and " + en_ord(n - 100)
    return "thousandth"
# Lumi ja jää erotettiin Säästä (28.12.): englanti samasta taulukosta
ROWS["lumi"] = ROWS["saa"]


def apply(L, problems):
    """Lisää englannin kentät sanastot.py:n listoihin (L muuttuu paikallaan)."""
    for lst in L:
        lid = lst["id"]
        lst["title"]["en"] = TITLES[lid]
        if lst.get("hint"):
            if lid in HINTS:
                lst["hint"]["en"] = HINTS[lid]
            else:
                problems.append(f"en: ohje puuttuu listalta {lid}")
        if lst.get("kind") == "clock":  # Kellonajat: englanniksi sanoin (half past three, kello.py)
            from kello import EN, ENM
            for k, sec in enumerate(lst.get("sections", [])):
                sec["en"] = ["O'clock", "Half past", "Quarters", "Every five minutes"][k]
            for r in lst["rows"]:
                r["en"] = [ENM[r["clock"][1]].format(h=EN[r["clock"][0]], n=EN[r["clock"][0] % 12 + 1])]
                for x in r["sme"]:
                    x["en"] = r["en"][0]
            continue
        if lst.get("kind") == "numbers":
            for r in lst["rows"]:
                r["en_ord"] = en_ord(r["n"])
            continue
        for k, sec in enumerate(lst.get("sections", [])):
            sec["en"] = SECTIONS[lid][k]
        for r in lst["rows"]:
            key = r.get("key") or r["sme"][0]["w"][0]
            en = ROWS.get(lid, {}).get(key)
            if not en:
                problems.append(f"en: puuttuu {lid}: {key}")
                en = [""]
            r["en"] = en
            if r.get("reply"):  # tervehdysten vastaukset (07.12.)
                r["reply"]["en"] = REPLY_EN.get(r["reply"]["w"][0], "")
                if not r["reply"]["en"]:
                    problems.append(f"en: vastaus puuttuu {lid}: {r['reply']['w'][0]}")
            for s in r["sme"]:
                s["en"] = en[0]
            if r.get("note"):
                note = NOTES.get(lid, {}).get(key)
                if note:
                    r["note"]["en"] = note
                else:
                    problems.append(f"en: huomautus puuttuu {lid}: {key}")
            if r.get("ex"):
                ex = EXAMPLES.get(r["ex"]["sme"])
                if ex:
                    r["ex"]["en"] = ex
                else:
                    problems.append(f"en: esimerkki puuttuu {r['ex']['sme']}")


# Apusanat (apusanat.py, 2026-11-22): otsikot, ohjeet, osiot, rivit ja esimerkit samasta tiedostosta
import apusanat as _apu
for _spec in _apu.LISTS:
    TITLES[_spec["id"]] = _spec["title"][2]
    if _spec.get("hint"):
        HINTS[_spec["id"]] = _spec["hint"][2]
    SECTIONS[_spec["id"]] = [t[2] for t, _ws in _spec["sections"]]
    ROWS[_spec["id"]] = {w[0]: [w[5]] for _t, ws in _spec["sections"] for w in ws}
    for _t, ws in _spec["sections"]:
        for w in ws:
            if w[6]:
                EXAMPLES[w[6][0]] = w[6][3]


# Eläimet ja kellonajat (2026-11-23)
import elaimet as _ela
TITLES["elaimet"] = "Animals"
SECTIONS["elaimet"] = [t[2] for t in _ela.SECTIONS]
ROWS["elaimet"] = {a[0]: [_ela.ANIMALS_EN[a[0]]] for a in _ela.ANIMALS}
TITLES["kellonajat"] = "Clock times"
HINTS["kellonajat"] = "beal njeallje = half past three · from 20 to 40 past you count from the half hour: logi váile beal njeallje = ten to half past three, or twenty past three (3:20)"

# Marjat, hedelmät ja kasvikset (2026-11-24)
import marjat as _mar
TITLES["marjat"] = "Berries, fruit and vegetables"
SECTIONS["marjat"] = [t[2] for t in _mar.SECTIONS]
ROWS["marjat"] = {a[0]: [_mar.EN[a[0]]] for a in _mar.WORDS}

# Arki (arki.py, 2026-11-26): englanti käsin listan omista tiedoista
import arki as _arki
for _k, _h in _arki.HINTS.items():
    HINTS[_k] = _h[2]
import kasvit as _kasvit
import luontolistat as _luonto
import koti as _koti
import ruoka as _ruoka
import verbit as _verbit
import keho as _keho
import tunteet as _tunteet
for _k, _h in list(_kasvit.HINTS.items()) + list(_koti.HINTS.items()):
    HINTS[_k] = _h[2]
import aiheet as _aiheet  # Kulkuneuvot, Rakennukset, Kirjat ja lehdet, Soittimet (30.12.)
import joulu as _joulu  # Joulu (opettajan lista, 2026-12-09)
import juhlat as _juhlat  # Juhlat (28.12.)
import poronhoito as _poronhoito, koulu as _koulu, sapmi as _sapmi  # Porot ja poronhoito, Koulu, Sápmi (2026-12-15)
for _k, _h in list(_poronhoito.HINTS.items()) + list(_koulu.HINTS.items()) + list(_sapmi.HINTS.items()):
    HINTS[_k] = _h[2]
for _l in _arki.LISTS + _kasvit.LISTS + _luonto.LISTS + _koti.LISTS + _ruoka.LISTS + _verbit.LISTS + _keho.LISTS + _tunteet.LISTS + _joulu.LISTS + _juhlat.LISTS + _poronhoito.LISTS + _koulu.LISTS + _sapmi.LISTS + _aiheet.LISTS:
    _w = lambda l: [w for sec in l[3] for w in sec[3]]
    TITLES[_l[0]] = _l[2][2]
    SECTIONS[_l[0]] = [sec[2] for sec in _l[3]]
    ROWS[_l[0]] = {w[0]: [w[4]] for w in _w(_l)}
# Arjen sanastojen esimerkit (arki.EX)
for _e in _arki.EX.values():
    EXAMPLES[_e[0]] = _e[3]
for _e in _kasvit.EX.values():
    EXAMPLES[_e[0]] = _e[3]
# Olla: leat (leat.py, 2026-11-28)
import leat as _leat
for _l in _leat.LISTS:
    TITLES[_l[0]] = _l[2][2]
    SECTIONS[_l[0]] = [sec[2] for sec in _l[3]]
    ROWS[_l[0]] = {w[0]: [w[4]] for w in _leat.words(_l)}
    HINTS[_l[0]] = _leat.HINTS[_l[0]][2]
# Omistusliitteet (omistus.py, 2026-11-30)
import omistus as _omistus
for _l in _omistus.LISTS:
    TITLES[_l[0]] = _l[2][2]
    SECTIONS[_l[0]] = [sec[2] for sec in _l[3]]
    ROWS[_l[0]] = {w[0]: [w[4]] for w in _omistus.words(_l)}
    HINTS[_l[0]] = _omistus.HINTS[_l[0]][2]
# Joulu (joulu.py): alueelliset muodot
NOTES["joulu"] = {k: v["dial"] for k, v in _joulu.EXTRA.items() if v.get("dial")}
