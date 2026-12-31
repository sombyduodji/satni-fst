"""Sanastot: aihekohtaiset sanalistat (luvut, viikonpäivät, kuukaudet, vuodenajat ...) tiedostoon web/data/sanastot.json.

Lista määritellään tässä tiedostossa saamen perusmuotoina; sanakirjasta (satni.db) haetaan sanan tunniste (sanakortin
avaamiseen), suomen- ja norjankielinen käännös sekä taivutusmuodot (paradigms: vuossárga -> vuossárgga "maanantaina").
Luvut ja järjestysluvut tehdään GiellaLT lang-sme -generaattorilla ja tarkistetaan analysaattorilla (src/fst).
Jokainen saamen sana tarkistetaan Divvunin oikoluvulla (libvoikko "se"); hylätyt näkyvät ajon lopussa.

Murremerkinnät (it = itäinen, lä = läntinen) ovat käyttäjän ja sanakirjan tiedoista (dictionary.dialect).

Aja: python3 sanastot.py   (tarvitsee satni.db:n ja src/fst/-mallit)
"""
import collections
import json
import os
import re
import sqlite3
import subprocess

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DB_FILE = os.path.join(SCRIPT_DIR, "satni.db")
OUT = os.path.join(SCRIPT_DIR, "web", "data", "sanastot.json")
GEN = os.path.join(SCRIPT_DIR, "src", "fst", "generator-gt-norm.hfst")
ANA = os.path.join(SCRIPT_DIR, "src", "fst", "analyser-gt-norm.hfst")

db = sqlite3.connect(DB_FILE)
problems = []

# Esimerkkilauseiden sanojen yleisyys: rinnakkaismuodoista yleisin (gaskavahku eikä gaskavahkko)
SEEN = collections.Counter(w.lower() for (s,) in db.execute("SELECT sme FROM examples WHERE sme IS NOT NULL")
                           for w in re.findall(r"[\wáčđŋšŧžÁČĐŊŠŦŽ]+", s))


def entry(lemma, pos=None):
    q = "SELECT id, sme_lemma, pos, finnish_translation, nob_translation FROM dictionary WHERE sme_lemma = ?"
    rows = db.execute(q + (" AND pos = ?" if pos else "") + " ORDER BY COALESCE(freq, 0) DESC", (lemma, pos) if pos else (lemma,)).fetchall()
    if not rows:
        # Saman sanan toinen kirjoitusasu (kirjoitusasut.tsv, dialects.py): deike -> kortti deikke ("Myös: deike")
        q2 = "SELECT id, sme_lemma, pos, finnish_translation, nob_translation FROM dictionary WHERE dial_same = ?"
        rows = db.execute(q2 + (" AND pos = ?" if pos else "") + " ORDER BY COALESCE(freq, 0) DESC", (lemma, pos) if pos else (lemma,)).fetchall()
    if not rows:
        problems.append(f"ei sanakirjassa: {lemma} {pos or ''}")
        return None
    return rows[0]


def form(word_id, tag):
    forms = [r[0] for r in db.execute("SELECT surface FROM paradigms WHERE word_id = ? AND tag = ?", (word_id, tag))]
    if not forms:
        return None
    # Perusmuodon näköinen rinnakkaismuoto viimeiseksi (gaskavahku eikä gaskavahkku), sitten esimerkeissä yleisin
    lemma = db.execute("SELECT sme_lemma FROM dictionary WHERE id = ?", (word_id,)).fetchone()[0]
    return sorted(forms, key=lambda f: (f == lemma and len(forms) > 1, -SEEN[f.lower()]))[0]


# Muodot, joita lang-fin ei tuota (fin_forms puuttuu); Voikon analyysi vahvistaa sanan ja sijan (yötesti 2026-11-26)
FIN_FORM_EXTRA = {("syystalvi", "Sg+Ade"): "syystalvella"}


def fin_form(word, cell):
    if (word, cell) in FIN_FORM_EXTRA:
        return FIN_FORM_EXTRA[(word, cell)]
    row = db.execute("SELECT forms FROM fin_forms WHERE word = ?", (word,)).fetchone()
    if not row:
        return None
    for c in row[0].split(";"):
        k, _, v = c.partition("=")
        if k == cell:
            return v.split("/")[0]
    return None


def first(trans):
    return (trans or "").split(",")[0].strip()


def sme(lemma, pos=None, tags=(), dial=None, fi=None, nb=None):
    """Saamen sana muotoineen: {"w": [perusmuoto, muoto, ...], "id": .., "dial": .., "fi": .., "nb": ..}"""
    e = entry(lemma, pos)
    words = [lemma]
    for tag in tags:
        if tag.startswith("="):           # valmis muoto (adverbi tms.)
            words.append(tag[1:])
            continue
        f = form(e[0], tag) if e else None
        if f:
            words.append(f)
        else:
            problems.append(f"ei muotoa {tag}: {lemma}")
    out = {"w": words, "id": e[0] if e else None}
    if dial:
        out["dial"] = dial
    out["fi"] = fi if fi is not None else (first(e[3]) if e else "")
    out["nb"] = nb if nb is not None else (first(e[4]) if e else "")
    return out


# Tervehdykset (käyttäjä 07.12.): (osio, saame, suomi, norja, vastaus (saame, suomi, norja) tai None). Englanti: sanastot_en.
TERV_SECTIONS = [("Tervehdys", "Hilsen", "Greetings"), ("Tavatessa", "Når man møtes", "Meeting"),
                 ("Kiitos ja anteeksi", "Takk og unnskyld", "Thanks and sorry"), ("Hyvästit", "Avskjed", "Goodbyes"),
                 ("Terveiset", "Hilsener", "Regards"), ("Juhlapäivät", "Høytider", "Holidays"),
                 ("Onnittelut", "Gratulasjoner", "Congratulations"), ("Surussa", "I sorg", "Condolences")]
# Käyttöhuomautus (oppikirja "Dearvvaheapmi", käyttäjä 07.12.): englanti sanastot_en.NOTES
TERV_NOTES = {"Bures!": ("kun ei ole nähty vähään aikaan; kädestä tervehtien", "når man ikke har sett hverandre på en stund; med håndhilsen")}
# Suomen itsenäisyyspäivä vain suomenkielisessä käyttöliittymässä (käyttäjä 07.12.)
TERV_UI_ONLY = {"Buori iehčanasvuođabeaivvi!": "fi"}
_IPMEL = ("Ipmel atti!", "samoin, sinullekin (sanatarkasti: Jumala antakoon)", "i like måte, du også (ordrett: Gud gi)")


def tervehdykset_data():
    return [
        (0, "Bures!", "hei, terve", "hei", ("Bures bures!", "hei hei", "hei hei")),
        (0, "Dearvva!", "terve, moi", "hei", ("Dearvva dearvva!", "terve terve", "hei hei")),
        (0, "Buorre iđit", "hyvää huomenta", "god morgen", _IPMEL),
        (0, "Buorre beaivi", "hyvää päivää", "god dag", _IPMEL),
        (0, "Buorre eahket", "hyvää iltaa", "god kveld", _IPMEL),
        (0, "Buorre idja", "hyvää yötä", "god natt", ("Buorre idja", "hyvää yötä", "god natt")),
        (1, "Bures boahtin", "tervetuloa", "velkommen", ("Giitu", "kiitos", "takk")),
        (1, "Mo manná?", "miten menee?", "hvordan går det?", ("Bures dat manná", "hyvin menee", "det går bra")),
        (1, "Veaján bures", "voin hyvin", "jeg har det bra", None),
        (1, "Mu namma lea …", "nimeni on …", "jeg heter …", None),
        (2, "Giitu", "kiitos", "takk", None),
        (2, "Ollu giitu", "paljon kiitoksia", "tusen takk", None),
        (2, "Leage buorre", "ole hyvä", "vær så god", None),
        (2, "Buresboahtin beavdái!", "tervetuloa pöytään, ole hyvä (ruoka)", "velkommen til bords", None),
        (2, "Ándagassii", "anteeksi", "unnskyld", None),
        (2, "Bivddán ándagassii", "pyydän anteeksi", "jeg ber om unnskyldning", None),
        (3, "Mana dearvan", "näkemiin (yhdelle lähtijälle)", "ha det (til én som går)", None),
        (3, "Manni dearvan", "näkemiin (kahdelle lähtijälle)", "ha det (til to som går)", None),
        (3, "Mannet dearvan", "näkemiin (useammalle lähtijälle)", "ha det (til flere som går)", None),
        (3, "Báze dearvan", "näkemiin (yhdelle jäävälle)", "ha det (til én som blir)", None),
        (3, "Báhcci dearvan", "näkemiin (kahdelle jäävälle)", "ha det (til to som blir)", None),
        (3, "Báhccet dearvan", "näkemiin (useammalle jäävälle)", "ha det (til flere som blir)", None),
        (3, "Oaidnaleapmái", "näkemiin, nähdään", "på gjensyn", None),
        (3, "Oaidnalit ihttin!", "nähdään huomenna", "vi ses i morgen", None),
        (4, "Dearvvuođat", "terveisiä", "hilsener", None),
        (4, "Dearvvuođat ruoktot!", "terveisiä kotiin", "hilsen hjem", None),
        (4, "Dearvvuođaiguin", "terveisin (kirjeen lopussa)", "med hilsen (i slutten av brev)", None),
        (5, "Buorit juovllat!", "hyvää joulua", "god jul", None),
        (5, "Lihkolaš ođđa jahki!", "onnellista uutta vuotta", "godt nytt år", None),
        # Saamelaiskäräjien Tervehdyksiä saamen kielillä -sivu (käyttäjä 07.12.): kansallispäivä, ystävänpäivä, itsenäisyyspäivä
        (5, "Buori sámi álbmotbeaivvi!", "hyvää saamelaisten kansallispäivää", "god samefolkets dag", None),
        (5, "Buori ustibabeaivvi!", "hyvää ystävänpäivää", "god valentinsdag", None),
        (5, "Buorit beassážat!", "hyvää pääsiäistä", "god påske", None),
        (5, "Buriid mihcamáraid!", "hyvää juhannusta", "god sankthans", None),
        (5, "Buori geasi!", "hyvää kesää", "god sommer", None),
        (5, "Buori iehčanasvuođabeaivvi!", "hyvää itsenäisyyspäivää", "god uavhengighetsdag", None),
        (6, "Lihkku beivviin!", "onnea päivän johdosta", "gratulerer med dagen", ("Ollu giitu", "paljon kiitoksia", "tusen takk")),
        (6, "Buori šaddanbeaivvi!", "hyvää syntymäpäivää", "god fødselsdag", ("Ollu giitu", "paljon kiitoksia", "tusen takk")),
        (6, "Lihku dutnje!", "onnea sinulle", "gratulerer (til deg)", None),
        (7, "Válddán oasi morrašii", "otan osaa suruunne", "jeg kondolerer", None),
        (7, "Vuoiŋŋas ráfis", "lepää rauhassa", "hvil i fred", None),
    ]


def row(fi, nb, smes, note=None):
    r = {"fi": fi, "nb": nb, "sme": smes}
    if note:
        r["note"] = note
    return r


# --- Luvut ja järjestysluvut (GiellaLT) ---

def look(fst, queries):
    out = subprocess.run(["hfst-lookup", "-q", fst], input="\n".join(queries) + "\n", capture_output=True, text=True).stdout
    d = collections.defaultdict(list)
    for line in out.splitlines():
        p = line.split("\t")
        if len(p) >= 2 and "+?" not in p[1] and p[1] not in d[p[0]]:
            d[p[0]].append(p[1])
    return d


UNITS = ["", "okta", "guokte", "golbma", "njeallje", "vihtta", "guhtta", "čieža", "gávcci", "ovcci"]
TENS = {1: "logi", 2: "guoktelogi", 3: "golbmalogi", 4: "njealljelogi", 5: "vihttalogi", 6: "guhttalogi", 7: "čiežalogi",
        8: "gávccilogi", 9: "ovccilogi"}
ORD_UNITS = ["", "vuosttaš", "nubbi", "goalmmát", "njealját", "viđát", "guđát", "čihččet", "gávccát", "ovccát"]
ORD_TENS = {1: "logát", 2: "guoktelogát", 3: "golbmalogát", 4: "njealljelogát", 5: "vihttalogát", 6: "guhttalogát",
            7: "čiežalogát", 8: "gávccilogát", 9: "ovccilogát"}
FI_UNITS = ["", "ensimmäinen", "toinen", "kolmas", "neljäs", "viides", "kuudes", "seitsemäs", "kahdeksas", "yhdeksäs"]
FI_UNITS_C = ["", "yhdes", "kahdes", "kolmas", "neljäs", "viides", "kuudes", "seitsemäs", "kahdeksas", "yhdeksäs"]
NB_UNITS = ["", "første", "andre", "tredje", "fjerde", "femte", "sjette", "sjuende", "åttende", "niende", "tiende", "ellevte",
            "tolvte", "trettende", "fjortende", "femtende", "sekstende", "syttende", "attende", "nittende"]
NB_TENS = ["", "", "tjue", "tretti", "førti", "femti", "seksti", "sytti", "åtti", "nitti"]


def nb_ord(n):
    if n < 20:
        return NB_UNITS[n]
    if n < 100:
        return ("tjuende" if n == 20 else NB_TENS[n // 10] + "ende") if n % 10 == 0 else NB_TENS[n // 10] + NB_UNITS[n % 10]
    if n < 200:
        return "hundrede" if n == 100 else "hundreog" + nb_ord(n - 100)
    return "tusende"


def card(n):
    if n < 10:
        return UNITS[n]
    if n == 10:
        return "logi"
    if n < 20:
        return UNITS[n - 10] + "nuppelohkái"
    if n < 100:
        return TENS[n // 10] + UNITS[n % 10]
    if n == 100:
        return "čuođi"
    if n < 200:
        return "čuođi" + card(n - 100)
    return "duhát"


def ord_candidates(n):
    if n < 10:
        return [ORD_UNITS[n]]
    if n == 10:
        return ["logát"]
    if n < 20:
        return [UNITS[n - 10] + "nuppelogát"]
    if n < 100:
        return [ORD_TENS[n // 10]] if n % 10 == 0 else [TENS[n // 10] + ORD_UNITS[n % 10]]
    if n == 100:
        return ["čuođát"]
    if n < 200:
        return ["čuođi" + x for x in ord_candidates(n - 100)]
    return ["duháhat"]


def fi_ord(n):
    if n < 10:
        return FI_UNITS[n]
    if n == 10:
        return "kymmenes"
    if n < 20:
        return FI_UNITS_C[n - 10] + "toista"
    if n < 100:
        t = FI_UNITS_C[n // 10] + "kymmenes"
        return t if n % 10 == 0 else t + FI_UNITS[n % 10]
    if n == 100:
        return "sadas"
    if n < 200:
        return "sadas" + fi_ord(n - 100)
    return "tuhannes"


def numbers():
    nums = list(range(1, 30)) + [30, 40, 50, 60, 70, 80, 90, 100] + list(range(101, 131)) + [1000]
    gen = look(GEN, [card(n) + "+Num+Sg+Nom" for n in nums])
    cands = {n: ord_candidates(n) for n in nums}
    ana = look(ANA, sorted({c for v in cands.values() for c in v}))
    rows = []
    for n in nums:
        c = card(n)
        if c not in gen.get(c + "+Num+Sg+Nom", []):
            problems.append(f"luku {n}: generaattori ei anna muotoa {c} ({gen.get(c + '+Num+Sg+Nom')})")
        o = next((x for x in cands[n] if any("+Ord" in a for a in ana.get(x, []))), None)
        if not o:
            problems.append(f"järjestysluku {n}: {cands[n]} ei vahvistunut")
        e, oe = entry(c, "Num"), entry(o, "A") if o else None
        rows.append({"n": n, "card": c, "card_id": e[0] if e else None, "ord": o, "ord_id": oe[0] if oe else None,
                     "fi_ord": fi_ord(n), "nb_ord": nb_ord(n)})
    return rows


# --- Listat ---

def lists():
    L = []
    L.append({"id": "luvut", "icon": "numbers", "title": {"fi": "Luvut ja järjestysluvut", "nb": "Tall og ordenstall"},
              "kind": "numbers", "rows": numbers()})

    days = [("maanantai", "mandag", [("vuossárga", "it"), ("mánnodat", "lä")]),
            ("tiistai", "tirsdag", [("maŋŋebárga", "it"), ("disdat", "lä")]),
            ("keskiviikko", "onsdag", [("gaskavahkku", None)]),
            ("torstai", "torsdag", [("duorastat", None)]),
            ("perjantai", "fredag", [("bearjadat", None)]),
            ("lauantai", "lørdag", [("lávvordat", None)]),
            ("sunnuntai", "søndag", [("sotnabeaivi", None)])]
    L.append({"id": "viikonpaivat", "icon": "week", "title": {"fi": "Viikonpäivät", "nb": "Ukedager"},
              "hint": {"fi": "vuossárga = maanantai · vuossárgga = maanantaina", "nb": "vuossárga = mandag · vuossárgga = på mandag"},
              "rows": [row([fi, fin_form(fi, "Sg+Ess")], [nb, "på " + nb], [sme(s, "N", ["Sg+Gen"], d) for s, d in sm])
                       for fi, nb, sm in days]})

    months = [("tammikuu", "januar", "ođđajagemánnu"), ("helmikuu", "februar", "guovvamánnu"), ("maaliskuu", "mars", "njukčamánnu"),
              ("huhtikuu", "april", "cuoŋománnu"), ("toukokuu", "mai", "miessemánnu"), ("kesäkuu", "juni", "geassemánnu"),
              ("heinäkuu", "juli", "suoidnemánnu"), ("elokuu", "august", "borgemánnu"), ("syyskuu", "september", "čakčamánnu"),
              ("lokakuu", "oktober", "golggotmánnu"), ("marraskuu", "november", "skábmamánnu"), ("joulukuu", "desember", "juovlamánnu")]
    L.append({"id": "kuukaudet", "icon": "month", "title": {"fi": "Kuukaudet", "nb": "Måneder"},
              "hint": {"fi": "ođđajagemánnu = tammikuu · ođđajagemánu = tammikuun · ođđajagemánus = tammikuussa",
                       "nb": "ođđajagemánnu = januar · ođđajagemánu = januars · ođđajagemánus = i januar"},
              "rows": [row([fi, fin_form(fi, "Sg+Gen"), fin_form(fi, "Sg+Ine")], [nb, "i " + nb], [sme(s, "N", ["Sg+Gen", "Sg+Loc"])])
                       for fi, nb, s in months]})

    # Norjaksi "milloin?"-muoto ja kuukausihuomautus (suomeksi ne tulevat taivuttimesta ja listasta)
    NB_WHEN = {"vårvinter": "på vårvinteren", "vår": "om våren", "forsommer": "på forsommeren", "sommer": "om sommeren",
               "ettersommer": "på ettersommeren", "høst": "om høsten", "høstvinter": "på høstvinteren", "vinter": "om vinteren",
               "morgen": "om morgenen", "dag": "om dagen", "ettermiddag": "om ettermiddagen", "kveld": "om kvelden", "natt": "om natten"}
    NB_MONTHS = {"maalis–huhtikuu": "mars–april", "kesäkuu": "juni", "elo–syyskuu": "august–september", "loka–marraskuu": "oktober–november"}
    seasons = [("kevättalvi", "vårvinter", "giđđadálvi", ["Sg+Loc"], "maalis–huhtikuu"),
               ("kevät", "vår", "giđđa", ["=giđđat"], None),
               ("alkukesä", "forsommer", "giđđageassi", ["Sg+Loc"], "kesäkuu"),
               ("kesä", "sommer", "geassi", ["=geassit"], None),
               ("syyskesä", "ettersommer", "čakčageassi", ["Sg+Loc"], "elo–syyskuu"),
               ("syksy", "høst", "čakča", ["=čakčat"], None),
               ("syystalvi", "høstvinter", "čakčadálvi", ["Sg+Loc"], "loka–marraskuu"),
               ("talvi", "vinter", "dálvi", ["=dálvet"], None)]
    L.append({"id": "vuodenajat", "icon": "season", "title": {"fi": "Vuodenajat", "nb": "Årstider"},
              "hint": {"fi": "saamelaisessa vuodessa kahdeksan vuodenaikaa · giđđadálvi = kevättalvi · giđđadálvvis = kevättalvella", "nb": "åtte årstider i det samiske året · giđđadálvi = vårvinter · giđđadálvvis = på vårvinteren"},
              "rows": [row([fi, fin_form(fi, "Sg+Ade")], [nb, NB_WHEN[nb]], [sme(s, "N", tags, fi=fi, nb=nb)],
                           {"fi": note, "nb": NB_MONTHS[note]} if note else None)
                       for fi, nb, s, tags, note in seasons]})

    time = [("aamu", "morgen", "iđit", ["=iđđes"]), ("päivä", "dag", "beaivi", ["=beaivet"]),
            ("keskipäivä", "middag", "gaskabeaivi", ["Sg+Loc"]), ("iltapäivä", "ettermiddag", "maŋŋelgaskabeaivi", ["Sg+Loc"]),
            ("ilta", "kveld", "eahket", ["=eahkes"]), ("yö", "natt", "idja", ["=ihkku"]),
            ("keskiyö", "midnatt", "gaskaidja", ["Sg+Loc"]), ("tänään", "i dag", "odne", []), ("huomenna", "i morgen", "ihttin", []),
            ("eilen", "i går", "ikte", []), ("nyt", "nå", "dál", []), ("viikko", "uke", "vahkku", []),
            ("kello, tunti", "klokke, time", "diibmu", []), ("minuutti", "minutt", "minuhtta", []),
            ("monelta?", "hva tid?", "galles", []),
            # Lisäsanat 2026-11-22 (käyttäjä): kaikki sanakirjassa, SIKOR-yleisyys suluissa
            ("vuorokausi", "døgn", "jándor", []), ("sekunti", "sekund", "sekunda", []),  # 1072, 397
            ("puoli tuntia", "halvtime", "diibmobealli", []), ("vartti", "kvarter", "kvárta", []),  # 223, 109
            ("aikaisin", "tidlig", "árrat", []), ("myöhään", "sent", "maŋŋit", []),  # 1334, 384
            # Käyttäjä 2026-11-30: toissapäivänä ja ylihuomenna (sanakirja: ovddit beaivi Adv = i forgårs, don beaivve Adv = ylihuomenna)
            ("toissapäivänä", "i forgårs", "ovddit beaivi", []), ("ylihuomenna", "i overmorgen", "don beaivve", []),
            ("kohta, pian", "snart", "fargga", []), ("äsken, vasta", "nettopp", "easkka", [])]  # 2471, 931
    L.append({"id": "aika", "icon": "clock", "title": {"fi": "Vuorokausi", "nb": "Døgnet"},
              "hint": {"fi": "iđit = aamu · iđđes = aamulla · eahket = ilta · eahkes = illalla", "nb": "iđit = morgen · iđđes = om morgenen · eahket = kveld · eahkes = om kvelden"},
              "rows": [row([fi] + ([fin_form(fi, "Sg+Ade")] if tags and fin_form(fi, "Sg+Ade") and fi not in ("keskipäivä", "keskiyö") else []),
                           [nb] + ([NB_WHEN[nb]] if nb in NB_WHEN else []), [sme(s, None, tags, fi=fi, nb=nb)]) for fi, nb, s, tags in time]})

    dirs = [("pohjoinen", "nord", "davvi", ["=davvin", "=davás"]), ("etelä", "sør", "lulli", ["=lulde", "=lulás"]),
            ("itä", "øst", "nuorta", ["=nuortan", "=nuorttas"]), ("länsi", "vest", "oarji", ["=oarjin", "=oarjjás"])]
    L.append({"id": "suunnat", "icon": "compass", "title": {"fi": "Ilmansuunnat", "nb": "Himmelretninger"},
              "hint": {"fi": "davvi = pohjoinen · davvin = pohjoisessa · davás = pohjoiseen", "nb": "davvi = nord · davvin = i nord · davás = nordover"},
              "rows": [row([fi, fin_form(fi, "Sg+Ine"), fin_form(fi, "Sg+Ill")], [nb], [sme(s, "N", tags, fi=fi, nb=nb)])
                       for fi, nb, s, tags in dirs]})

    KIN_NB = {"siessá": "fars søster", "goaski": "mors eldre søster", "muoŧŧá": "mors yngre søster",
              "eahki": "fars eldre bror", "čeahci": "fars yngre bror", "eanu": "mors bror"}
    kin = ["eadni", "áhčči", "áhkku", "áddjá", "mánná", "nieida", "bárdni", "oabbá", "unnaoappáš", "viellja", "unnavieljaš",
           "siessá", "goaski", "muoŧŧá", "eahki", "čeahci", "eanu", "mánáidmánná"]
    kin_rows = []
    for s in kin:
        e = entry(s, "N")
        # Selitys vain sisarussanoille (eahki = isän vanhempi veli); muiden selitykset ovat toisista merkityksistä
        expl = db.execute("SELECT explanations FROM meanings WHERE word_id = ? AND lang = 'fin' AND COALESCE(explanations, '') <> ''",
                          (e[0],)).fetchone() if e and s in ("goaski", "muoŧŧá", "eahki", "čeahci") else None
        fi = first(e[3]) if e else ""
        if s == "siessá":
            fi, expl = "täti", ("isän sisar",)
        if s == "nieida":
            fi = "tytär, tyttö"
        nb = first(e[4]) if e else ""
        if s == "nieida":
            nb = "datter, jente"
        if s == "eanu" and not expl:
            expl = ("äidin veli",)
        note = {"fi": expl[0]} if expl else {}
        if s in KIN_NB:  # norjaksi muuten vain "tante" / "onkel" ilman eroa
            note["nb"] = KIN_NB[s]
        kin_rows.append(row([fi], [nb], [sme(s, "N", [])], note or None))
    L.append({"id": "suku", "icon": "family", "title": {"fi": "Perhe ja suku", "nb": "Familie og slekt"},
              "hint": {"fi": "saamessa eri sana isän ja äidin sisaruksille", "nb": "på samisk egne ord for fars og mors søsken"},
              "rows": kin_rows})

    # Esimerkki attribuuttimuodosta (sanat oikoluettu Divvunilla, substantiivien merkitys tarkistettu sanakirjasta)
    COLOUR_EX = {
        "vielgat": ("vilges muohta", "valkoinen lumi", "kvit snø"), "čáhppat": ("čáhppes beana", "musta koira", "svart hund"),
        "ruoksat": ("rukses dállu", "punainen talo", "rødt hus"), "alit": ("alit albmi", "sininen taivas", "blå himmel"),
        "ruoná": ("ruoná rássi", "vihreä ruoho", "grønt gress"), "fiskat": ("fiskes lieđđi", "keltainen kukka", "gul blomst"),
        "ruškat": ("ruškes boazu", "ruskea poro", "brun rein"), "ránis": ("ránes gáhttu", "harmaa kissa", "grå katt"),
        "oránša": ("oránša biila", "oranssi auto", "oransje bil")}
    COLOUR_EX = {k: {"sme": a, "fi": b, "nb": c} for k, (a, b, c) in COLOUR_EX.items()}
    colours = ["vielgat", "čáhppat", "ruoksat", "alit", "ruoná", "fiskat", "ruškat", "ránis", "oránša"]
    L.append({"id": "varit", "icon": "palette", "title": {"fi": "Värit", "nb": "Farger"},
              "hint": {"fi": "adjektiivilla oma muoto substantiivin edessä · vielgat = valkoinen · vilges muohta = valkoinen lumi", "nb": "adjektivet har egen form foran substantivet · vielgat = kvit · vilges muohta = kvit snø"},
              "rows": [dict(row([first(entry(s, "A")[3])], [first(entry(s, "A")[4])], [sme(s, "A", ["Attr"])]), ex=COLOUR_EX[s]) for s in colours]})

    deer = [("boazu", None), ("eallu", "tokka, porokarja"), ("áldu", None), ("sarvvis", "hirvas, kuohitsematon urosporo"),
            ("heargi", "ajoporo, kuohittu urosporo"), ("miessi", "vasa"), ("čearpmat", "vasa ensimmäisenä talvenaan"),
            ("vuonjal", "vuonelo, naarasporo toisella ikävuodella"), ("varit", "urakka, urosporo toisella ikävuodella"), ("rotnu", "maho vaadin"),
            ("gárdi", "aitaus, poroerotusaita")]
    L.append({"id": "porot", "icon": "deer", "title": {"fi": "Porot", "nb": "Rein"},
              "hint": {"fi": "poroille omat sanat iän ja sukupuolen mukaan · áldu = vaadin · vuonjal = vuonelo (toinen ikävuosi)", "nb": "egne ord for rein etter alder og kjønn · áldu = simle · vuonjal = simle i toårsalderen"},
              "rows": [row([fi or first(entry(s, "N")[3])], [first(entry(s, "N")[4])], [sme(s, "N", [])]) for s, fi in deer]})

    weather = [("dálki", "sää"), ("muohta", "lumi"), ("vahca", "vitilumi, uusi lumi"), ("cuoŋu", "hanki"), ("oppas", "umpilumi"),
               ("seaŋáš", "rakeinen pohjalumi"), ("njáhcu", "suojasää"), ("arvi", "sade"), ("biegga", "tuuli"), ("buolaš", "pakkanen"),
               ("liekkas", "lämmin"), ("galmmas", "kylmä"), ("beaivváš", "aurinko"), ("balva", "pilvi"), ("mierká", "sumu"),
               ("jiekŋa", "jää"), ("stoarbma", "myrsky"), ("baján", "ukkonen"),
               # Lumi ja jää laajennettu (käyttäjä 06.12.): sanakirjan omat suomen ja norjan merkitykset
               ("čearga", "kinos"), ("šlahtti", "räntä"), ("bihci", "kuura"), ("ritni", "huurre, tykkylumi"), ("bievla", "pälvi"), ("girse", "routa"), ("jiehkki", "jäätikkö"), ("jieŋas", "jäätie"), ("muohtačalbmi", "lumihiutale"), ("láhttu", "latu"), ("sabet", "suksi"), ("gielká", "kelkka"), ("geres", "ahkio"), ("muohtaskohter", "moottorikelkka"), ("muohttit", "sataa lunta"), ("čuoigat", "hiihtää")]
    WEATHER_NB = {"seaŋáš": "sukkersnø", "čearga": "snøskavl", "šlahtti": "sludd", "bihci": "rimfrost", "ritni": "rim", "bievla": "barmark", "girse": "tele", "jiehkki": "isbre", "jieŋas": "isvei", "muohtačalbmi": "snøfnugg", "láhttu": "løype", "sabet": "ski", "gielká": "kjelke", "geres": "pulk", "muohtaskohter": "snøskuter", "muohttit": "snø", "čuoigat": "gå på ski"}  # sanakirjassa ei norjaa tai ensimmäinen norja on toinen merkitys
    # Lumi ja jää omana aiheenaan (käyttäjä 28.12.); "saa" pitää tunnisteensa (linkit, harjoituksen edistyminen: harjoitus.js harjLumi)
    WEATHER = ["dálki", "beaivváš", "balva", "arvi", "biegga", "stoarbma", "baján", "mierká", "njáhcu", "buolaš",
            "liekkas", "galmmas"]
    SNOW = ["muohta", "vahca", "cuoŋu", "oppas", "seaŋáš", "čearga", "muohtačalbmi", "šlahtti", "bihci", "ritni",
            "bievla", "jiekŋa", "jiehkki", "jieŋas", "girse", "muohttit", "láhttu", "sabet", "čuoigat",
            "gielká", "geres", "muohtaskohter"]
    fi_of = dict(weather)
    for id_, icon, title, words in (("saa", "sun", {"fi": "Sää", "nb": "Vær"}, WEATHER), ("lumi", "snow", {"fi": "Lumi ja jää", "nb": "Snø og is"}, SNOW)):
        L.append({"id": id_, "icon": icon, "title": title,
                  "rows": [row([fi_of[s]], [WEATHER_NB.get(s) or (first(entry(s)[4]) if entry(s) else "")], [sme(s, None, [], fi=fi_of[s])]) for s in words]})
    if set(WEATHER + SNOW) != set(fi_of):
        problems.append("saa/lumi: sanoja puuttuu")

    # Kalastus ja metsästys (käyttäjä 06.12.): kalat, kalastus ja metsästys; sanakirjan merkitykset, joista väärät
    # ensimmäiset (hávga, vuoskku: "uer") korjattu
    fishing = [("guolli", "N", "kala", "fisk"),
               ("luossa", "N", "lohi", "laks"),
               ("čuovža", "N", "siika", "sik"),
               ("hávga", "N", "hauki", "gjedde"),
               ("rávdu", "N", "rautu, nieriä", "røye"),
               ("dápmot", "N", "tammukka, purotaimen", "ørret"),
               ("vuoskku", "N", "ahven", "abbor"),
               ("njáhká", "N", "made, matikka", "lake"),
               ("soavvil", "N", "harjus", "harr"),
               ("dorski", "N", "turska", "torsk"),
               ("sallit", "N", "silli", "sild"),
               ("fierbmi", "N", "verkko", "fiskegarn"),
               ("nuohtti", "N", "nuotta", "not"),
               ("vuogga", "N", "viehe, onki", "sluk, fiskekrok"),
               ("stággu", "N", "vapa", "stang"),
               ("duorgu", "N", "siima", "fiskesnøre"),
               ("seakti", "N", "syötti", "agn"),
               ("giehtaváđđu", "N", "pilkki", "jukse"),
               ("bivddus", "N", "pyydys", "fangstredskap"),
               ("fanas", "N", "vene", "båt"),
               ("áiru", "N", "airo", "åre"),
               ("suhkat", "V", "soutaa", "ro"),
               ("oaggut", "V", "onkia", "fiske"),
               ("guolástit", "V", "kalastaa", "fiske"),
               ("guolásteaddji", "N", "kalastaja", "fisker"),
               ("sálaš", "N", "saalis", "fangst"),
               ("luossajohka", "N", "lohijoki", "lakseelv"),
               ("suovastit", "V", "savustaa", "røyke"),
               ("bivdi", "N", "metsästäjä", "jeger"),
               ("bissu", "N", "pyssy", "gevær"),
               ("báhčit", "V", "ampua", "skyte"),
               ("dávgi", "N", "jousi", "bue"),
               ("njuolla", "N", "nuoli", "pil"),
               ("fuođđu", "N", "riista", "vilt"),
               ("bivdolohpi", "N", "kalastuslupa, pyyntilupa", "fiskekort, jaktkort"),
               ("ealga", "N", "hirvi", "elg"),
               ("hurri", "N", "teeri", "orrfugl"),
               ("čáhceloddi", "N", "sorsa", "and"),
               ("čuonjá", "N", "hanhi", "gås"),
               ("neahti", "N", "näätä", "mår"),
               ("mádjit", "N", "majava", "bever"),
               ("čeavrris", "N", "saukko", "oter")]
    L.append({"id": "kalastus", "icon": "fish", "title": {"fi": "Kalastus ja metsästys", "nb": "Fiske og jakt"},
              "rows": [row([fi], [nb], [sme(s_, pos, [], fi=fi, nb=nb)]) for s_, pos, fi, nb in fishing]})

    # Genetiivi = akkusatiivi (mu = minun, minut; käyttäjän oppikirjan mukaan 2026-11-29). Komitatiivi (käyttäjä 2026-11-23: muinna, minguin …; sama kuin lang-sme-generaattori mun+Pron+Pers+Sg1+Com)
    prons = [("minä · minun, minut · minulle · minulla · minun kanssani", "jeg · min, meg · til meg · hos meg · med meg", "mun"),
             ("sinä · sinun, sinut · sinulle · sinulla · sinun kanssasi", "du · din, deg · til deg · hos deg · med deg", "don"),
             ("hän · hänen, hänet · hänelle · hänellä · hänen kanssaan", "han/hun · hans/hennes, ham/henne · til ham/henne · hos ham/henne · med ham/henne", "son"),
             ("me kaksi · meidän kahden, meidät kaksi · meille kahdelle · meillä kahdella · meidän kahden kanssa", "vi to · vår (to), oss to · til oss to · hos oss to · med oss to", "moai"),
             ("te kaksi · teidän kahden, teidät kaksi · teille kahdelle · teillä kahdella · teidän kahden kanssa", "dere to · deres (to), dere to · til dere to · hos dere to · med dere to", "doai"),
             ("he kaksi · heidän kahden, heidät kaksi · heille kahdelle · heillä kahdella · heidän kahden kanssa", "de to · deres (to), dem to · til dem to · hos dem to · med dem to", "soai"),
             ("me · meidän, meidät · meille · meillä · meidän kanssamme", "vi · vår, oss · til oss · hos oss · med oss", "mii"),
             ("te · teidän, teidät · teille · teillä · teidän kanssanne", "dere · deres, dere · til dere · hos dere · med dere", "dii"),
             ("he · heidän, heidät · heille · heillä · heidän kanssaan", "de · deres, dem · til dem · hos dem · med dem", "sii")]
    prow = []
    for fi, nb, s in prons:
        e = db.execute("SELECT id FROM dictionary WHERE sme_lemma = ? AND subtype = 'Pers'", (s,)).fetchone()
        words = [s] + [form(e[0], t) for t in ("Gen", "Ill", "Loc", "Com")] if e else [s]
        prow.append(row([fi], [nb], [{"w": [w for w in words if w], "id": e[0] if e else None, "fi": "", "nb": ""}]))
    L.append({"id": "pronominit", "icon": "person", "title": {"fi": "Pronominit", "nb": "Pronomen"},
              "hint": {"fi": "saamessa oma muoto kahdelle · moai = me kaksi · mii = me (kolme tai useampi)",
                       "nb": "samisk har egen form for to · moai = vi to · mii = vi (tre eller flere)"},
              "rows": prow})

    questions = [("gii", "kuka"), ("mii", "mikä", "Rel"), ("gos", "missä, mistä"), ("gosa", "mihin"), ("goas", "milloin"),
                 ("manne", "miksi"), ("mo", "miten, kuinka"), ("galle", "montako"), ("galles", "monelta"), ("goabbá", "kumpi"),
                 ("makkár", "millainen")]
    qrows = []
    for q in questions:
        s, fi = q[0], q[1]
        if len(q) > 2:
            e = db.execute("SELECT id, nob_translation FROM dictionary WHERE sme_lemma = ? AND subtype = ?", (s, q[2])).fetchone()
            qrows.append(row([fi], [first(e[1])], [{"w": [s], "id": e[0], "fi": fi, "nb": first(e[1])}]))
        else:
            qrows.append(row([fi], [first(entry(s)[4]) if entry(s) else ""], [sme(s, None, [], fi=fi)]))
    # Esimerkkikysymys jokaiselle (verbimuodot GiellaLT-generaattorilla, sanat Divvunin oikoluvulla tarkistettu)
    QEX = {"gii": ("Gii don leat?", "Kuka sinä olet?", "Hvem er du?"), "mii": ("Mii dát lea?", "Mikä tämä on?", "Hva er dette?"),
           "goabbá": ("Goabbá lea du?", "Kumpi on sinun?", "Hvilken er din?"),
           "makkár": ("Makkár dálki lea?", "Millainen sää on?", "Hva slags vær er det?"),
           "gos": ("Gos don orut?", "Missä sinä asut?", "Hvor bor du?"), "gosa": ("Gosa don manat?", "Mihin sinä menet?", "Hvor skal du?"),
           "goas": ("Goas don boađát?", "Milloin sinä tulet?", "Når kommer du?"),
           "galles": ("Galles don boađát?", "Monelta sinä tulet?", "Hva tid kommer du?"),
           "manne": ("Manne don leat dáppe?", "Miksi sinä olet täällä?", "Hvorfor er du her?"),
           "mo": ("Mo manná?", "Miten menee?", "Hvordan går det?"), "galle": ("Galle jagi don leat?", "Kuinka vanha sinä olet?", "Hvor gammel er du?")}
    for r in qrows:
        e = QEX.get(r["sme"][0]["w"][0])
        if e:
            r["ex"] = {"sme": e[0], "fi": e[1], "nb": e[2]}
        if r["sme"][0]["w"][0] == "galles" and not r["nb"][0]:
            r["nb"] = ["hva tid"]
    # Taivutusmuodot kuten Pronominit-listassa (käyttäjä 2026-11-22; GiellaLT lang-sme: gii Gen/Ill/Loc, mii Acc/Ill/Loc)
    # Komitatiivi (2026-11-24): gii+Pron+Interr+Sg+Com = geainna, mii = mainna (lang-sme-generaattori ja paradigms)
    QFORMS = {"gii": (["gii", "gean", "geasa", "geas", "geainna"], "kuka · kenen · kenelle · keneltä, kenellä · kenen kanssa",
                      "hvem · hvem sin · til hvem · hos hvem, fra hvem · med hvem"),
              "mii": (["mii", "maid", "masa", "mas", "mainna"], "mikä · mitä · mihin · mistä, missä · minkä kanssa, millä",
                      "hva · hva (objekt) · til hva · i hva, fra hva · med hva")}
    for r in qrows:
        f = QFORMS.get(r["sme"][0]["w"][0])
        if f:
            r["sme"][0]["w"], r["fi"], r["nb"] = f[0], [f[1]], [f[2]]
    L.append({"id": "kysymykset", "icon": "question", "title": {"fi": "Kysymyssanat", "nb": "Spørreord"},
              "hint": {"fi": "kysymyssana taipuu · gii = kuka · gean = kenen · geasa = kenelle", "nb": "spørreordet bøyes · gii = hvem · gean = hvem sin · geasa = til hvem"},
              "rows": qrows})

    # Tervehdykset uudistettu (käyttäjä 07.12.): ei keskustelua; osiot tervehdyksistä surunvalitteluun, vastaukset rivillä.
    # Lähteet: sanakirja ja sen esimerkit (Ipmel atti = vastaus huomenta/päivää/iltaa -tervehdyksiin), äidinkielisen puhujan
    # vastaukset 4.12. (Veaján bures, Oaidnalit ihttin, Dearvvuođat ruoktot), käyttäjä (Dearvva dearvva, Buorre idja -vastaus,
    # Ollu giitu onnitteluun, Mu namma lea), GiellaLT-analysaattori ja oikoluku (Manni/Mannet, Báhcci/Báhccet/Báhcet dearvan),
    # Roavvenjárgga sámesearvi ja juovllat.wordpress (juhlapäivät, onnittelut, suru), Kárášjoga gielda, regjeringen.no.
    GREET = tervehdykset_data()
    grows = []
    for sec, s, fi, nb, reply in GREET:
        lemma = s.rstrip("!?").lower()
        e = db.execute("SELECT id FROM dictionary WHERE lower(sme_lemma) = ?", (lemma,)).fetchone()
        r = row([fi], [nb], [{"w": [s], "id": e[0] if e else None, "fi": fi, "nb": nb}])
        if reply:
            r["reply"] = {"w": [reply[0]], "fi": reply[1], "nb": reply[2]}
        if s in TERV_UI_ONLY:  # vain tällä käyttöliittymän kielellä (sanastot.js, haku), ei peleihin (minipeli.LIST_GAME_SKIP)
            r["ui"] = TERV_UI_ONLY[s]
        if s in TERV_NOTES:
            r["note"] = {"fi": TERV_NOTES[s][0], "nb": TERV_NOTES[s][1]}
        grows.append(r)
    L.append({"id": "tervehdykset", "icon": "greet", "title": {"fi": "Tervehdykset", "nb": "Hilsener"}, "rows": grows})
    # Eläimet (elaimet.py, käyttäjä 2026-11-23): samat sanat kuin minipelissä, nyt myös sanastona
    import elaimet
    # layout "alpha" (käyttäjä 2026-11-24): yksi taulukko saame | suomi aakkosjärjestyksessä ilman osioita (vähemmän
    # tilaa); rivien järjestys datassa ennallaan (harjoituksen äänitiedostot ovat rivinumeron mukaan)
    L.append({"id": "elaimet", "icon": "paw", "layout": "alpha", "title": {"fi": "Eläimet", "nb": "Dyr"},
              "rows": [row([fi], [nb], [sme(s_, "N", [], fi=fi, nb=nb)]) for s_, fi, nb in elaimet.ANIMALS]})
    # Marjat, hedelmät ja kasvikset (marjat.py, käyttäjä 2026-11-23): sanakirjan sanat, Sápmin omat osion alussa
    import marjat
    L.append({"id": "marjat", "icon": "berry", "title": {"fi": "Marjat, hedelmät ja kasvikset", "nb": "Bær, frukt og grønnsaker"},
              "rows": [row([fi], [nb], [sme(s_, "N", [], fi=fi, nb=nb)]) for s_, fi, nb in marjat.WORDS]})
    # Arki (arki.py, käyttäjä 2026-11-26): kauppa, pankki, liikkuminen, syöminen; aluksi vain sanoja
    import arki
    import kasvit

    # Sama sana voi olla sanakirjassa kahdesti (beassi = pesä ja tuohi): sanakortti sille, jonka suomi täsmää
    def sme_fi(s_, pos, fi, nb):
        out = sme(s_, pos, [], fi=fi, nb=nb)
        for wid, fis in db.execute("SELECT id, finnish_translation FROM dictionary WHERE sme_lemma = ? AND pos = ?", (s_, pos)):
            if fi.lower() in [x.strip().lower() for x in re.split(r"[,;]", fis or "")]:
                out["id"] = wid
                break
        return out
    for lst in arki.LISTS:
        rows = [row([fi], [nb], [sme_fi(s_, pos, fi, nb)]) for s_, pos, fi, nb, _en in arki.words(lst)]
        for r in rows:
            e = arki.EX.get(r["sme"][0]["w"][0])
            if e:
                r["ex"] = {"sme": e[0], "fi": e[1], "nb": e[2]}
        lst_d = {"id": lst[0], "icon": lst[1], "title": {"fi": lst[2][0], "nb": lst[2][1]}, "rows": rows}
        if lst[0] in arki.HINTS:
            lst_d["hint"] = {"fi": arki.HINTS[lst[0]][0], "nb": arki.HINTS[lst[0]][1]}
        # Esimerkkilauseellinen lista apusanojen tapaan: sana ja merkitys, alla esimerkki (sanastot.js: layout "ex")
        if any(r.get("ex") for r in rows):
            lst_d["layout"] = "ex"
        L.append(lst_d)
    # Puut ja kasvit (kasvit.py, 2026-11-26), Luonto-ryhmään
    import luontolistat
    for lst in kasvit.LISTS + luontolistat.LISTS:
        rows = [row([fi], [nb], [sme_fi(s_, pos, fi, nb)]) for s_, pos, fi, nb, _en in kasvit.words(lst)]
        for r in rows:
            e = kasvit.EX.get(r["sme"][0]["w"][0])
            if e:
                r["ex"] = {"sme": e[0], "fi": e[1], "nb": e[2]}
        lst_d = {"id": lst[0], "icon": lst[1], "title": {"fi": lst[2][0], "nb": lst[2][1]}, "rows": rows}
        if lst[0] in kasvit.HINTS:
            lst_d["hint"] = {"fi": kasvit.HINTS[lst[0]][0], "nb": kasvit.HINTS[lst[0]][1]}
        if any(r.get("ex") for r in rows):
            lst_d["layout"] = "ex"
        L.append(lst_d)
    # Koti ja Ruoka (koti.py, ruoka.py, 1.4.0): vain varmat sanat, rakenne kuten kasvit
    # Verbit, Keho, Vaatteet ja Tunteet (verbit.py, keho.py, tunteet.py, 1.4.0): samoin
    # Porot ja poronhoito, Koulu (poronhoito.py, koulu.py, 2026-12-15): samoin
    import koti, ruoka, verbit, keho, tunteet, poronhoito, koulu, sapmi
    for mod in (koti, ruoka, verbit, keho, tunteet, poronhoito, koulu, sapmi):
        for lst in mod.LISTS:
            rows = [row([fi], [nb], [sme_fi(s_, pos, fi, nb)]) for s_, pos, fi, nb, _en in mod.words(lst)]
            lst_d = {"id": lst[0], "icon": lst[1], "title": {"fi": lst[2][0], "nb": lst[2][1]}, "rows": rows}
            if lst[0] in mod.HINTS:
                lst_d["hint"] = {"fi": mod.HINTS[lst[0]][0], "nb": mod.HINTS[lst[0]][1]}
            L.append(lst_d)
    # Joulu (joulu.py, opettajan lista, käyttäjä 2026-12-09): saame ja suomi listasta sellaisinaan; synonyymit samalle
    # riville (juovlaáddjá, juovlastállu ...); monikon ja fraasin sanakortti perusmuodosta (EXTRA lemma)
    import joulu
    for lst in joulu.LISTS:
        rows = []
        for s_, pos, fi, nb, _en in joulu.words(lst):
            x = joulu.EXTRA.get(s_, {})
            smes = []
            for w in [s_] + x.get("alt", []):
                lem, lpos = (x.get("lemma", w), x.get("pos", pos)) if w == s_ else (joulu.ALT_LEMMA.get(w, w), pos)
                # Toivotuksilla ja alkuosilla (golle-) ei sanakorttia
                e = entry(lem, lpos if lpos in ("N", "V", "A", "Adv") else None) if lpos not in ("Phr", "Pref") or w != lem else None
                smes.append({"w": [w], "id": e[0] if e else None, "fi": fi, "nb": nb})
            r = row([fi], [nb], smes)
            if x.get("dial"):
                r["note"] = {"fi": x["dial"], "nb": x["dial"]}
            rows.append(r)
        L.append({"id": lst[0], "icon": lst[1], "title": {"fi": lst[2][0], "nb": lst[2][1]}, "rows": rows})
    # Juhlat (juhlat.py, käyttäjä 28.12.): sanakortti yksittäisille sanoille
    import juhlat
    for lst in juhlat.LISTS:
        rows = []
        for s_, pos, fi, nb, _en in juhlat.words(lst):
            e = entry(s_, pos) if pos != "Phr" else None
            rows.append(row([fi], [nb], [{"w": [s_], "id": e[0] if e else None, "fi": fi, "nb": nb}]))
        L.append({"id": lst[0], "icon": lst[1], "title": {"fi": lst[2][0], "nb": lst[2][1]}, "rows": rows})
    # Kulkuneuvot, Rakennukset, Kirjat ja lehdet, Soittimet (aiheet.py, käyttäjä 30.12.)
    import aiheet
    for lst in aiheet.LISTS:
        rows = []
        for s_, pos, fi, nb, _en in aiheet.words(lst):
            e = entry(s_, pos)
            rows.append(row([fi], [nb], [{"w": [s_], "id": e[0] if e else None, "fi": fi, "nb": nb}]))
        L.append({"id": lst[0], "icon": lst[1], "title": {"fi": lst[2][0], "nb": lst[2][1]}, "rows": rows})
    # Olla: leat ja kieltoverbi (leat.py, käyttäjä 2026-11-28), Ihmiset-ryhmään pronominien perään. Napautus avaa
    # leat-verbin sanakortin (kielteisissä kieltoverbin ii)
    import leat
    lid = {}
    for v in ("leat", "ii"):
        e = db.execute("SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = 'V'", (v,)).fetchone()
        lid[v] = e[0] if e else None
    for lst in leat.LISTS:
        rows = [row([fi], [nb], [{"w": [s_], "id": lid["ii" if len(s_.split()) == 3 else "leat"], "fi": fi, "nb": nb}])
                for s_, pos, fi, nb, _en in leat.words(lst)]
        L.append({"id": lst[0], "icon": lst[1], "title": {"fi": lst[2][0], "nb": lst[2][1]}, "rows": rows,
                  "hint": {"fi": leat.HINTS[lst[0]][0], "nb": leat.HINTS[lst[0]][1]}})
    # Omistusliitteet (omistus.py, käyttäjä 2026-11-30): perhesanat omistusliitteellä; napautus avaa perusmuodon
    # sanakortin (eadnán -> eadni), jonka omistusliitetaulukossa muoto näkyy
    import omistus
    for lst in omistus.LISTS:
        rows = []
        for s_, pos, fi, nb, _en in omistus.words(lst):
            e = entry(omistus.BASE[s_], "N")
            rows.append(row([fi], [nb], [{"w": [s_], "id": e[0] if e else None, "fi": fi, "nb": nb}]))
        L.append({"id": lst[0], "icon": lst[1], "title": {"fi": lst[2][0], "nb": lst[2][1]}, "rows": rows,
                  "hint": {"fi": omistus.HINTS[lst[0]][0], "nb": omistus.HINTS[lst[0]][1]}})
    # Kellonajat (kello.py ja kello.json, käyttäjä 2026-11-23): kello, saame ja suomi; samoin norjaksi (kvart over ett)
    # ja englanniksi (sanastot_en.py; 25.12., ennen digitaalinen aika). Napautus soittaa Biretin lauseen (audio/w/kello-<i>-sme.ogg)
    clock = json.load(open(os.path.join(SCRIPT_DIR, "kello.json"), encoding="utf-8"))["rows"]
    L.append({"id": "kellonajat", "icon": "alarm", "kind": "clock", "title": {"fi": "Kellonajat", "nb": "Klokkeslett"},
              "hint": {"fi": "beal njeallje = puoli neljä · minuutit 20–40 lasketaan puolesta tunnista: logi váile beal njeallje = kymmentä vaille puoli neljä (3.20)",
                       "nb": "beal njeallje = halv fire · fra 20 til 40 over teller man fra halv: logi váile beal njeallje = ti på halv fire (3.20)"},
              "rows": [dict(row([c["fiShort"]], [c["nb"][len("Klokka er "):-1]], [{"w": [c["sme"]], "id": None, "fi": c["fiShort"], "nb": ""}]),
                            clock=[c["h"], c["m"]], ci=i, sec=c["level"], d=c.get("d", [0, 0])[1]) for i, c in enumerate(clock)],
              "sections": [{"fi": "Tasan", "nb": "Hel time"}, {"fi": "Puoli", "nb": "Halv"}, {"fi": "Vartit", "nb": "Kvarter"},
                           {"fi": "Viiden minuutin välein", "nb": "Hvert femte minutt"}]})
    # Apusanat (apusanat.py, käyttäjä 2026-11-22): neljä listaa, esimerkit sanakirjoista
    import apusanat
    for spec in apusanat.LISTS:
        rows = []
        for _sec, words in spec["sections"]:
            for lemma, pos, forms, fi, nb, _en, ex in words:
                base = lemma.split(" (")[0]  # "dát (pl.)" = dát monikossa (oma rivi, avain r["key"])
                e = entry(base, pos)
                r = row([fi], [nb], [{"w": forms or [lemma], "id": e[0] if e else None, "fi": fi, "nb": nb}])
                if base != lemma:
                    r["key"] = lemma
                if ex:
                    r["ex"] = {"sme": ex[0], "fi": ex[1], "nb": ex[2]}
                rows.append(r)
        lst = {"id": spec["id"], "icon": spec["icon"], "title": {"fi": spec["title"][0], "nb": spec["title"][1]}, "rows": rows}
        # Taulukkolista (Lähellä ja kaukana): sarakeotsikot kolmella kielellä; rivin sarake = sanan paikka osiossa
        if spec.get("layout"):
            lst["layout"] = spec["layout"]
            lst["cols"] = {"fi": spec["cols"][0], "nb": spec["cols"][1], "en": spec["cols"][2]}
            col = {w[0]: k for _t, ws in spec["sections"] for k, w in enumerate(ws)}
            for r in rows:
                r["col"] = col[r.get("key") or r["sme"][0]["w"][0]]
        if spec.get("hint"):
            lst["hint"] = {"fi": spec["hint"][0], "nb": spec["hint"][1]}
        L.append(lst)
    return L


# Listan sisäiset osiot (sanastot.js näyttää ne omina korttinaan otsikkoineen). Avain on rivin ensimmäinen saamen sana;
# rivit järjestetään osioiden järjestykseen, ja osiota vailla jäävä rivi menee viimeiseen osioon.
SECTIONS = {
    "vuodenajat": [("Kevät", "Vår", ["giđđadálvi", "giđđa"]), ("Kesä", "Sommer", ["giđđageassi", "geassi"]),
                   ("Syksy", "Høst", ["čakčageassi", "čakča"]), ("Talvi", "Vinter", ["čakčadálvi", "dálvi"])],
    "aika": [("Vuorokauden ajat", "Tider på døgnet", ["iđit", "beaivi", "gaskabeaivi", "maŋŋelgaskabeaivi", "eahket", "idja", "gaskaidja"]),
             ("Päivät", "Dager", ["odne", "ihttin", "ikte", "ovddit beaivi", "don beaivve", "dál", "fargga", "easkka"]),
             ("Aikaisin ja myöhään", "Tidlig og sent", ["árrat", "maŋŋit"]),
             ("Kello ja aika", "Klokke og tid", ["jándor", "vahkku", "diibmu", "diibmobealli", "kvárta", "minuhtta", "sekunda", "galles"])],
    # Lähiperhe pareittain rinnakkain: äiti | isä, sisar | veli, pikkusisko | pikkuveli, tytär | poika, lapsi
    "suku": [("Lähiperhe", "Nærmeste familie", ["eadni", "áhčči", "oabbá", "viellja", "unnaoappáš", "unnavieljaš", "nieida", "bárdni", "mánná"]),
             # Suku pareittain: isoäiti | isoisä, äidin sisaret (vanhempi | nuorempi), isän sisar | äidin veli,
             # isän veljet (vanhempi | nuorempi), lapsenlapsi
             ("Suku", "Slekt", ["áhkku", "áddjá", "goaski", "muoŧŧá", "siessá", "eanu", "eahki", "čeahci", "mánáidmánná"])],
    "porot": [("Porot ja tokka", "Rein og flokk", ["boazu", "eallu", "gárdi"]),
              ("Urokset, naaraat ja vasat", "Bukker, simler og kalver",
               ["áldu", "rotnu", "sarvvis", "heargi", "miessi", "čearpmat", "vuonjal", "varit"])],
    "kalastus": [("Kalat", "Fisk", ["guolli", "luossa", "čuovža", "hávga", "rávdu", "dápmot", "vuoskku", "njáhká", "soavvil", "dorski", "sallit"]),
                 ("Kalastus", "Fiske", ["fierbmi", "nuohtti", "vuogga", "stággu", "duorgu", "seakti", "giehtaváđđu", "bivddus", "fanas", "áiru", "suhkat", "oaggut", "guolástit", "guolásteaddji", "sálaš", "luossajohka", "suovastit"]),
                 ("Metsästys", "Jakt", ["bivdi", "bissu", "báhčit", "dávgi", "njuolla", "fuođđu", "bivdolohpi", "ealga", "hurri", "čáhceloddi", "čuonjá", "neahti", "mádjit", "čeavrris"])],
    "pronominit": [("Yksikkö", "Entall", ["mun", "don", "son"]), ("Kaksikko", "Totall", ["moai", "doai", "soai"]),
                   ("Monikko", "Flertall", ["mii", "dii", "sii"])],
    "kysymykset": [("Kuka, mikä, millainen", "Hvem, hva, hvordan", ["gii", "mii", "goabbá", "makkár"]),
                   ("Missä, mihin, milloin", "Hvor, hvorhen, når", ["gos", "gosa", "goas", "galles"]),
                   ("Miksi, miten, montako", "Hvorfor, hvordan, hvor mange", ["manne", "mo", "galle"])],
    "tervehdykset": [(t[0], t[1], [g[1] for g in tervehdykset_data() if g[0] == k]) for k, t in enumerate(TERV_SECTIONS)],
}

# Eläinten osiot (elaimet.py)
import elaimet as _ela
SECTIONS["elaimet"] = [(t[0], t[1], t[3]) for t in _ela.SECTIONS]
# Marjojen, hedelmien ja kasvisten osiot (marjat.py)
import marjat as _mar
SECTIONS["marjat"] = [(t[0], t[1], t[3]) for t in _mar.SECTIONS]
# Arjen sanastojen osiot (arki.py)
import arki as _arki
import kasvit as _kasvit
import luontolistat as _luonto
import leat as _leat
import omistus as _omistus
import koti as _koti
import ruoka as _ruoka
import verbit as _verbit
import keho as _keho
import tunteet as _tunteet
import joulu as _joulu
import juhlat as _juhlat
import poronhoito as _poronhoito
import koulu as _koulu
import aiheet as _aiheet
import sapmi as _sapmi
for _l in _arki.LISTS + _kasvit.LISTS + [x for x in _luonto.LISTS if x[3][0][0]] + _leat.LISTS + _omistus.LISTS + _koti.LISTS + _ruoka.LISTS + _verbit.LISTS + _keho.LISTS + _tunteet.LISTS + _joulu.LISTS + _juhlat.LISTS + _poronhoito.LISTS + _koulu.LISTS + _sapmi.LISTS + _aiheet.LISTS:
    SECTIONS[_l[0]] = [(sec[0], sec[1], [w[0] for w in sec[3]]) for sec in _l[3]]
# Apusanojen osiot samasta tiedostosta (apusanat.py)
import apusanat as _apu
for _spec in _apu.LISTS:
    SECTIONS[_spec["id"]] = [(t[0], t[1], [w[0] for w in ws]) for t, ws in _spec["sections"]]


def add_sections(L):
    for lst in L:
        secs = SECTIONS.get(lst["id"])
        if not secs:
            continue
        where = {w: i for i, (_, _, ws) in enumerate(secs) for w in ws}
        for r in lst["rows"]:
            key = r.get("key") or r["sme"][0]["w"][0]
            if key not in where:
                problems.append(f"{lst['id']}: ei osiota sanalle {key}")
            r["sec"] = where.get(key, len(secs) - 1)
        order = {w: k for _, _, ws in secs for k, w in enumerate(ws)}
        lst["rows"].sort(key=lambda r: (r["sec"], order.get(r.get("key") or r["sme"][0]["w"][0], 99)))
        lst["sections"] = [{"fi": fi, "nb": nb} for fi, nb, _ in secs]
        for k, (_, _, ws) in enumerate(secs):
            missing = set(ws) - {r.get("key") or r["sme"][0]["w"][0] for r in lst["rows"]}
            if missing:
                problems.append(f"{lst['id']}: osion sanoja puuttuu listasta: {', '.join(sorted(missing))}")


def check_spelling(L):
    try:
        import libvoikko
        spell = libvoikko.Voikko("se").spell
    except Exception:
        problems.append("Divvunin oikolukua ei voitu ladata")
        return
    words = set()
    for lst in L:
        for r in lst["rows"]:
            if lst.get("kind") == "numbers":
                words |= {r["card"], r["ord"] or ""}
            else:
                for s in r["sme"]:
                    for w in s["w"]:
                        words |= set(re.findall(r"[\wáčđŋšŧžÁČĐŊŠŦŽ]+", w))
                if r.get("ex"):
                    words |= set(re.findall(r"[\wáčđŋšŧžÁČĐŊŠŦŽ]+", r["ex"]["sme"]))
    for w in sorted(w for w in words if w):
        if not spell(w):
            problems.append(f"oikoluku hylkää: {w}")


def ogg_seconds(path):
    """Ogg Opus -tiedoston kesto: viimeisen sivun granule-sijainti miinus OpusHeadin pre-skip, 48 kHz."""
    with open(path, "rb") as f:
        data = f.read()
    head = data.find(b"OpusHead")
    pre_skip = int.from_bytes(data[head + 10:head + 12], "little") if head >= 0 else 0
    last = data.rfind(b"OggS")
    granule = int.from_bytes(data[last + 6:last + 14], "little")
    return round((granule - pre_skip) / 48000, 2)


def add_inari(L):
    """Inarinsaame (kokeellinen, asetuksista): listan jokaiselle sanalle smn = inarinsaamen perusmuoto, kun kaksi lähdettä
    vahvistaa sen (smn_words.py, sama sääntö kuin minipelissä). Vain perusmuoto: inarinsaamen generaattoria ei ole, joten
    taivutusmuodot, esimerkkilauseet ja murremuodot jäävät pois. Lukulistaa ei käännetä (yhdysluvut). Jos sama inarin sana
    tulisi listassa kahdelle sanalle (täti: goaski ja siessá), se jää vain sille, jonka oma inarin käännös se on."""
    import smn_words
    picker = smn_words.InariPicker(db, os.path.join(SCRIPT_DIR, "sanastot_smn_tarkistus.tsv"), "sanastojen sanat")
    if not picker.available:
        print("Inarinsaame: dict-smn-fin puuttuu, sanastot vain pohjoissaameksi")
        return
    total = 0
    for lst in L:
        if lst.get("kind") in ("numbers", "clock"):
            continue
        got = {}
        for r in lst["rows"]:
            x = r["sme"][0]
            fi = ((r.get("fi") or [""])[0] or "").split(" · ")[0]
            nb = ((r.get("nb") or [""])[0] or "").split(" · ")[0]
            pos = None
            if x.get("id"):
                p = db.execute("SELECT pos FROM dictionary WHERE id = ?", (x["id"],)).fetchone()
                pos = p[0] if p else None
            word, why, piv = picker.pick(x["w"][0], fi, pos, nb)
            if word:
                got.setdefault(word, []).append((x, fi, nb, piv))
        for word, hits in got.items():
            own = [h for h in hits if h[3] == word]
            keep = own[:1] if len(hits) > 1 and own else hits[:1]
            for h in hits:
                if h in keep:
                    h[0]["smn"] = word
                    total += 1
                else:
                    picker.unpick(h[0]["w"][0], h[1], h[2], h[3], f"sama inarin sana {word} kuin sanalla {keep[0][0]['w'][0]}")
    picker.save()
    print(f"Sanastot inarinsaameksi: {total} sanaa; " + picker.summary())


if __name__ == "__main__":
    L = lists()
    add_sections(L)
    import sanastot_en  # englanti (2026-11-21)
    sanastot_en.apply(L, problems)
    # Valmiit äänilistat (suomi + saame, Ogg Opus, web/audio/, fi-tts): listan yläreunan kaiutin soittaa
    # <id>.ogg:n; lukutaulukon osioilla omat painikkeet perus- ja järjestysluvuille (luvut-N.ogg, jarjestysluvut-N.ogg)
    audio = lambda name: f"audio/{name}.ogg" if os.path.exists(os.path.join(os.path.dirname(OUT), "..", "audio", name + ".ogg")) else None
    # 2026-11-19: koko listan äänitteet poistettu (kuunteluharjoitus ja sanojen omat äänet korvaavat ne); jäljellä vain
    # tervehdysten keskustelu saameksi (Máhtte ja Biret), sama kummassakin käyttöliittymässä. Sanojen napautus soittaa
    # paketoidun äänen (web/audio/s/, kolme ääntä).
    for lst in L:
        if lst["id"] == "luvut":
            lst["numSections"] = [{"label": lab, "playLabel": pl, "from": start, "card": None, "ord": None}
                                  for lab, pl, start in [("1–29", "1–29", 1), ("30–100", "30–100", 30), ("101–1000", "100–120", 101)]]
    check_spelling(L)
    add_inari(L)
    # Äänilistojen kestot (s): Android WebView ilmoittaa sovelluksen omien Ogg-tiedostojen keston äärettömäksi, joten
    # soittimen edistymiskehä käyttää näitä
    adir = os.path.join(os.path.dirname(OUT), "..", "audio")
    dur = {f"audio/{n}": ogg_seconds(os.path.join(adir, n)) for n in sorted(os.listdir(adir)) if n.endswith(".ogg")} if os.path.isdir(adir) else {}
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump({"lists": L, "audioDur": dur}, f, ensure_ascii=False, separators=(",", ":"))
    print(f"{OUT}: {len(L)} listaa, {sum(len(x['rows']) for x in L)} riviä, {os.path.getsize(OUT)} tavua")
    for p in problems:
        print("  HUOM:", p)
