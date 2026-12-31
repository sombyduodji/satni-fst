"""Rakentaa sovelluksen tietokannan satni.db GiellaLT:n sanakirjoista ja FST-malleista.

LÄHTEET (ks. CREDITS.md):
  - Sanakirjat: GiellaLT / Divvun / Giellatekno, UiT Norjan arktinen yliopisto, lisenssi CC BY 4.0:
    dict-sme-fin, dict-sme-nob, dict-sme-eng, dict-sme-smn, dict-sme-smj, dict-sme-sma (käännökset)
    sekä dict-fin-sme ja dict-nob-sme (haku suomeksi ja norjaksi) ja dict-smn-sme, dict-smj-sme ja
    dict-sma-sme (puuttuvat inarin-, luulajan- ja eteläsaamen käännökset). https://github.com/giellalt
  - Espanja: GiellaLT dict-sme-spa ja dict-spa-sme (Ángel, CC BY 4.0), Excel-tiedostot (spa_data.py).
  - Englanti, kun GiellaLT:n dict-sme-eng:ssä sitä ei ole: Wiktionary (CC BY-SA 4.0) kaikki.org:sta (wiktionary_eng.py).
  - Taivutus: GiellaLT lang-sme -analysaattori ja -generaattori (src/fst/), lisenssi GPL-3.0.
CC BY 4.0 edellyttää muutosten mainitsemista: sanakirjat yhdistetään, niihin lisätään FST:llä
generoidut taivutusmuodot ja astevaihtelu, korjaukset.tsv:n korjaukset sovelletaan ja suomennosten
norjalaiset kirjaimet korjataan (ks. CREDITS.md: "Changes made to the dictionary data").
"""
import sqlite3
import subprocess
import os
import shutil
import re
import glob
import sys
import concurrent.futures
import functools
import xml.etree.ElementTree as ET

import dedupe
import dialects
import taipumattomat
import gradation
import inflection_class
import semantics
import sikor_freq
import algu_related
import kartverket_names
import fin_forms
import sme_passive
import sme_extra
import sme_variant
import termikorjaukset
import sme_dominant
import eng_forms
import nob_forms
import spa_data
import wiktionary_eng
import rinnakkais_sanat
import omat_sanat
import smol_sanat
import lista_sanat
import uudet_lajit
import uudet_sanat
import northeuralex
import vuohta_sanat
import auta_vastaukset
import samannimiset
import suomikorjaukset

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
GENERATOR = os.path.join(SCRIPT_DIR, "src", "fst", "generator-gt-norm.hfst")
ANALYSER = os.path.join(SCRIPT_DIR, "src", "fst", "analyser-gt-norm.hfst")
DB_FILE = os.path.join(SCRIPT_DIR, "satni.db")
# Käännöskielet ja niiden GiellaLT-sanakirjat. Suomi luetaan ensin: muiden kielten sanat liitetään
# suomenkielisen sanakirjan sanoihin, ja vain saamen FST:n tuntemat uudet sanat otetaan mukaan.
LANGUAGES = ["fin", "nob", "eng", "smn", "smj", "sma"]
XML_DIRS = {lang: os.path.join(SCRIPT_DIR, f"dict-sme-{lang}", "src") for lang in LANGUAGES}
# Käänteiset sanakirjat (suomi/norja -> saame): parantavat hakua suomen- ja norjankielisillä sanoilla
REVERSE_DIRS = {lang: os.path.join(SCRIPT_DIR, f"dict-{lang}-sme", "src") for lang in ("fin", "nob")}
# Käänteisen sanakirjan väärä sanaluokka, joka vie hakusanan väärälle saamen sanalle: (kieli, hakusana, saamennos) ->
# oikea sanaluokka. dict-fin-sme: mitä (Adv) -> maid (Adv) on esimerkin (maid don doppe oidnet?) mukaan pronomini
# maid (mii-sanan akkusatiivi), ei adverbi maid "myös" (tarkistettu 2026-11-08)
REVERSE_POS_FIXES = {("fin", "mitä", "maid"): "Pron"}
# Muiden saamenkielten sanakirjat (inari/luulaja/etelä -> pohjoissaame): täydentävät vain puuttuvia käännöksiä
# (sanakirjat dict-sme-smn/smj/sma ovat jo lähes samat, ks. fill_sami_translations)
SAMI_REVERSE_DIRS = {lang: os.path.join(SCRIPT_DIR, f"dict-{lang}-sme", "src") for lang in ("smn", "smj", "sma")}
# Espanja luetaan Excel-tiedostoista (spa_data.py), muut GiellaLT:n XML-sanakirjoista
TRANSLATION_LANGS = LANGUAGES + ["spa"]
TRANSLATION_COLUMNS = {lang: "finnish_translation" if lang == "fin" else f"{lang}_translation" for lang in TRANSLATION_LANGS}
CORRECTIONS_FILE = os.path.join(SCRIPT_DIR, "korjaukset.tsv")
# <t t_type="..."> -viittaukset kielioppisivuille (oahpa.no), eivät käännöksiä eivätkä saamen sanoja
GRAMMAR_POINTERS = ("grammar", "grammarexpl")

# Montako hfst-lookup-prosessia ajetaan rinnakkain (SATNI_WORKERS) ja montako kyselyä kukin saa kerrallaan:
# 5 000 kyselyä vie generaattorilla noin 300 Mt (mitattu 2026-11-06), joten kahdeksan prosessia noin 2,5 Gt
WORKERS = int(os.environ.get("SATNI_WORKERS") or max(1, min(8, os.cpu_count() or 1)))
LOOKUP_BATCH = 5000
# Aikaraja sekunteina yhdelle syötteelle: muutama muiden kielten sanakirjojen sana jumittaa analysaattorin
# loputtomiin (tavallinen sana vie ~30 ms)
LOOKUP_TIME_CUTOFF = "2"

# XML:n pos-attribuutti -> FST:n sanaluokkatagi
POS_MAP = {
    "N": "N", "V": "V", "A": "A", "ADV": "Adv", "NUM": "Num", "PRON": "Pron",
    "PCLE": "Pcle", "CC": "CC", "CS": "CS", "INTERJ": "Interj", "PO": "Po",
    "PR": "Pr", "CMP": "Cmp", "MWE": "MWE",
}
FST_POS_TAGS = set(POS_MAP.values())
NOMINALS = {"N", "A", "Num", "Pron"}

# Tiedostonimen perusteella arvattu sanaluokka, jos <l>-elementiltä puuttuu pos
FILE_POS = [
    ("n_prop", "N"), ("pronpers", "Pron"), ("prondem", "Pron"), ("pronindef", "Pron"),
    ("proninterr", "Pron"), ("pronrefl", "Pron"), ("pronrel", "Pron"),
    ("adv_", "Adv"), ("num_", "Num"), ("pcle_", "Pcle"), ("interj_", "Interj"),
    ("cc_", "CC"), ("cs_", "CS"), ("po_", "Po"), ("pr_", "Pr"), ("cmp_", "Cmp"),
    ("mwe_", "MWE"), ("v_", "V"), ("a_", "A"), ("n_", "N"),
]

PERSONS = ["Sg1", "Sg2", "Sg3", "Du1", "Du2", "Du3", "Pl1", "Pl2", "Pl3"]
CASES = ["Nom", "Gen", "Acc", "Ill", "Loc", "Com"]

# Taivutusmuodot: (tallennettava tagi, FST-pääte joka lisätään sanan FST-etuliitteeseen)
VERB_FORMS = (
    [(f"Ind+Prs+{p}", f"+Ind+Prs+{p}") for p in PERSONS] + [("Ind+Prs+ConNeg", "+Ind+Prs+ConNeg")] +
    [(f"Ind+Prt+{p}", f"+Ind+Prt+{p}") for p in PERSONS] + [("Ind+Prt+ConNeg", "+Ind+Prt+ConNeg")] +
    [(f"Cond+Prs+{p}", f"+Cond+Prs+{p}") for p in PERSONS] + [("Cond+Prs+ConNeg", "+Cond+Prs+ConNeg")] +
    [(f"Pot+Prs+{p}", f"+Pot+Prs+{p}") for p in PERSONS] + [("Pot+Prs+ConNeg", "+Pot+Prs+ConNeg")] +
    [(f"Imprt+{p}", f"+Imprt+{p}") for p in PERSONS] + [("Imprt+ConNeg", "+Imprt+ConNeg")] +
    [(t, f"+{t}") for t in ["Inf", "PrfPrc", "PrsPrc", "Ger", "VGen", "VAbess", "Sup",
                            "Actio+Nom", "Actio+Loc", "Actio+Com", "Actio+Ess"]]
)

NOMINAL_FORMS = (
    [(f"Sg+{c}", f"+Sg+{c}") for c in CASES] +
    [(f"Pl+{c}", f"+Pl+{c}") for c in CASES] +
    [("Ess", "+Ess")]
)

# Numeraaleilla ja pronomineilla voi olla erillinen attribuuttimuoto (esim. juohke)
NUM_PRON_FORMS = [("Attr", "+Attr")] + NOMINAL_FORMS

ADJECTIVE_FORMS = (
    [("Attr", "+Attr")] + NOMINAL_FORMS +
    [("Comp+Attr", "+Der/Comp+A+Attr"), ("Comp+Sg+Nom", "+Der/Comp+A+Sg+Nom"),
     ("Superl+Attr", "+Der/Superl+A+Attr"), ("Superl+Sg+Nom", "+Der/Superl+A+Sg+Nom")]
)

# Persoonapronominit ja refleksiivit: luku/persoona on jo etuliitteessä (mun+Pron+Pers+Sg1)
PERSONAL_PRONOUN_FORMS = [(c, f"+{c}") for c in CASES + ["Ess"]]

# Taivutustagit, joista FST-analyysin taivutusosa alkaa (kaikki ennen tätä on etuliitettä)
INFLECTION_START = {"Sg", "Pl", "Nom", "Attr", "Inf", "Ess"}


# Suomennoksissa on paikoin norjalaiset kirjaimet suomalaisten tilalla (esim. "viisikymmentæ")
# Päivätesti 2026-11-14: huurṛe (r ja alapiste), T˸n (U+02F8 kaksoispisteen sijaan), nauˈunta (painomerkki heittomerkin sijaan)
FINNISH_LETTER_FIXES = str.maketrans({"æ": "ä", "Æ": "Ä", "ø": "ö", "Ø": "Ö", "ṛ": "r", "˸": ":", "ˈ": "’"})
# Päivätesti 2026-11-14: rakennevirheet suomennoksissa (tupla pilkku, tyhjät sulut, sulkematon sulku, vanhalla
# oikeinkirjoituksella kirjoitettu saamenkielinen esimerkki suomennoksen sisällä: skádjat)
FINNISH_TEXT_FIXES = [
    (re.compile(r",\s*,"), ","),
    (re.compile(r"\s*,\s*$"), ""),
    (re.compile(r"\s*\(\s*=\s*\)"), ""),
    (re.compile(r"^(pistää \(nopeasti, usein t\. useita esineitä)$"), r"\1)"),
    (re.compile(r"\s*\(oppa várrẹvielti skádjá beatnagiid ciellamis = koko vaaranrinne raikuu koirien haukunnasta\.\)"), ""),
]


# FST:n tuottamat muodot, joita ei oteta tietokantaan: lang-sme 6b1ae1cb40 tuottaa nämä lyhenteille EMRIP ja
# Radisson-SAS perusmuodon lisäksi, eivätkä ne ole käytössä (päätös 2026-11-02).
REJECTED_FORMS = {"EMRIPa", "Radisson-SASa"} | {f"info:{ending}" for ending in ("i", "s", "in", "t", "id", "ide", "iguin", "n")}
# Lyhenteistä vain perusmuodot: lang-sme taivuttaisi ne (NATO:s, TV:t, NATOs), mutta niitä ei haluta sanakirjaan
# (päätös 2026-11-03). Yhdyssanat, joiden alkuosa on lyhenne (tv-fállejohkalaš), taipuvat normaalisti.
ACRONYM_TAGS = {"Sg+Nom", "Sg+Gen", "Sg+Acc"}


# Suomennosten kirjoitusvirheet ja vanhentuneet kirjoitusasut (tarkistettu 2026-11-06): kumpikaan oikoluin (Voikko,
# lang-fin) ei tunne vanhaa sanaa, molemmat tuntevat korjatun, ja korjaus on yhden kirjaimen päässä (tai valittu
# käsin, kun Voikon ehdotus oli väärä: kaivosyitys -> kaivosyritys); käyty käsin läpi, harvinaiset ja murresanat säilyvät
FINNISH_TYPOS = {
 "viimeistää": "viimeistään",  # maŋimustá, maŋimuštá (dict-sme-fin; käyttäjän lause 12.12., Voikko hylkää)
 "arkelologi": "arkeologi", "arkkitehtooninen": "arkkitehtoninen", "aurinkopaneli": "aurinkopaneeli",
 "ekspisiittisesti": "eksplisiittisesti", "fäärsaarelainen": "färsaarelainen", "haastellinen": "haasteellinen",
 "harmooninen": "harmoninen", "ideolooginen": "ideologinen", "irroittautua": "irrottautua", "kaivosyitys": "kaivosyritys",
 "kallionjykänne": "kallionjyrkänne", "kaulalihkakset": "kaulalihakset", "kovääninen": "kovaääninen",
 "kultuurihistoriallinen": "kulttuurihistoriallinen", "käprisyneenä": "käpristyneenä", "käyttätyä": "käyttäytyä",
 "legitiimys": "legitiimiys", "limonaadi": "limonadi", "lutherilainen": "luterilainen", "lyhykalloinen": "lyhytkalloinen",
 "mietittyttää": "mietityttää", "monikulkio": "monikulmio", "muinaisimuistojen": "muinaismuistojen", "näköoala": "näköala",
 "osaanottaja": "osanottaja", "petrooli": "petroli", "ponttooni": "ponttoni", "pylvägrafiikka": "pylväsgrafiikka",
 "reiitin": "reititin", "renesanssi": "renessanssi", "selvityminen": "selviytyminen", "selvityä": "selviytyä",
 "smirkeli": "smirgeli", "standarisoida": "standardisoida", "synagooga": "synagoga", "taitelija": "taiteilija",
 "tendessi": "tendenssi", "teorema": "teoreema", "tietokonenohjelma": "tietokoneohjelma", "tiibettiläinen": "tiibetiläinen",
 "toisijaisesti": "toissijaisesti", "topograafinen": "topografinen", "tulisase": "tuliase", "vaihtehtoinen": "vaihtoehtoinen",
 "yleieurooppalainen": "yleiseurooppalainen", "biograafinen": "biografinen", "kliniikka": "klinikka", "kamina": "kamiina",
 "jystää": "jyystää", "loidommas": "loitommas", "loidompana": "loitompana", "röhistely": "röyhistely", "neljittäin": "nelittäin",
 "nykyäys": "nykäys", "ylimistö": "ylimystö", "vähintäinkin": "vähintäänkin", "pöllyyttää": "pöllyttää",
 "suolisolbmu": "suolisolmu", "kurenuohtta": "kurenuotta", "interrogatiiviprononomini": "interrogatiivipronomini",
 "vistous": "viistous", "virtava": "virtaava",
 # yötesti 2026-11-12 (5 000 yleisintä sanaa, Voikko tuntee vain korjatun): hávális, leansmánnekantuvra, rohttet,
 # fidnofágalaš, otná, dassá/dassái, fágasuorgi
 "kerrallaa": "kerrallaan", "nimesmiestoimisto": "nimismiestoimisto", "vetaista": "vetäistä",
 "yrtysammatillinen": "yritysammatillinen", "tämänpäivinen": "tämänpäiväinen", "siihen astinen": "siihenastinen",
 "ammatti-alue": "ammattialue",
 # täystesti 2026-11-12 (3 000 yleisimmän sanan suomennokset, Voikko): gilvit = kylvää, čielgat = selkiytyä
 "kylvätä": "kylvää", "selkeentyä": "selkiytyä",
 # päivätesti 2026-11-14 (árvofápmu): saamen á suomennoksessa
 "árvovalta": "arvovalta", "ráju": "raju",
}
_FINNISH_TYPO_RE = re.compile(r"\b(" + "|".join(sorted(FINNISH_TYPOS, key=len, reverse=True)) + r")\b")


def fix_finnish_text(text):
    text = _FINNISH_TYPO_RE.sub(lambda m: FINNISH_TYPOS[m.group(1)], text.translate(FINNISH_LETTER_FIXES))
    for pattern, repl in FINNISH_TEXT_FIXES:
        text = pattern.sub(repl, text)
    return text


# Muiden kielten kirjoitusvirheet: offline-tarkistus 2026-11-10 (Hunspell nb/nn/en/es, Norsk ordbank, yhdyssanojen
# jako tunnettuihin osiin, Divvunin oikolukijat), jokainen luettu käsin. Englannissa myös
# Nielsenin vanhat kirjoitusasut rince ja trambled.
OTHER_TYPOS = {
    "nob": {"utjevningsmadat": "utjevningsmandat", "stemmeseddelkonvoutt": "stemmeseddelkonvolutt",
            "statsmetereolog": "statsmeteorolog", "dokumetasjonsarbeid": "dokumentasjonsarbeid",
            "hodebeskyttelsse": "hodebeskyttelse", "førskolelærerudanning": "førskolelærerutdanning",
            "koorderingsansvar": "koordineringsansvar", "avgresningsproblem": "avgrensningsproblem",
            "uoverenstemmelse": "uoverensstemmelse", "stipendiatstillling": "stipendiatstilling",
            "strukturmeldning": "strukturmelding", "rehabilieringsstipend": "rehabiliteringsstipend",
            "semuljegryn": "semulegryn", "ultraviolett": "ultrafiolett",
            "kulturminneregistreingsprosjekt": "kulturminneregistreringsprosjekt"},
    "eng": {"lenght": "length", "rince": "rinse", "wich": "which", "trambled": "trampled"},
    "sma": {"paramentarihkere": "parlamentarihkere"},
}
_OTHER_TYPO_RE = {lang: re.compile(r"\b(" + "|".join(sorted(t, key=len, reverse=True)) + r")\b") for lang, t in OTHER_TYPOS.items()}
# Lähteen homonyyminumero käännöksen perässä (dict-sme-smj: bårråt¹, dict-sme-smn: kuullâđ¹)
_HOMONYM_NUMBER_RE = re.compile(r"(?<=\w)[¹²³⁴⁵⁶⁷⁸⁹⁰]+")


def fix_text(lang, text):
    """Käännöstekstin korjaukset kielen mukaan (suomi: fix_finnish_text, muut: OTHER_TYPOS) ja homonyyminumerot pois."""
    if lang == "fin":
        text = fix_finnish_text(text)
    elif lang in OTHER_TYPOS:
        text = _OTHER_TYPO_RE[lang].sub(lambda m: OTHER_TYPOS[lang][m.group(1)], text)
    return _HOMONYM_NUMBER_RE.sub("", text)


# Sanaluokka puuttuu (dict-sme-eng: pos="Xxx"): päätellään toisesta sanakirjasta tai FST:stä
UNKNOWN_POS = "?"


def detect_pos(raw_pos, filename):
    if raw_pos:
        if raw_pos.strip().upper() == "XXX":
            return UNKNOWN_POS
        return POS_MAP.get(raw_pos.strip().upper(), raw_pos.strip())
    file_lower = filename.lower()
    for prefix, pos in FILE_POS:
        if file_lower.startswith(prefix):
            return pos
    return "N"


XML_LANG = '{http://www.w3.org/XML/1998/namespace}lang'


def _clean(text):
    """Välilyönnit siistiksi ja työmerkinnät XXX, XXXX ja _XXX pois (dict-sme-fin njavki: "päällä vita
    korvamerkissä XXX", dict-sme-nob: "om enkeltindivid_XXX"); pelkästä merkinnästä tulee tyhjä."""
    if not text:
        return ""
    words = [re.sub(r"_XXX+$", "", w) for w in text.split()]
    return " ".join(w for w in words if w and not re.fullmatch(r"X{3,}", w))


# Työmerkinnät, jotka ovat sanakirjassa käännöksen paikalla: dict-sme-eng:n X_smeeng.xml:ssä "(ei LpDict)"
# (74 sanaa, Kotuksen aineistosta 2013) eli englantia ei löytynyt lähteestä
# "attr." on dict-sme-fin:ssä kolmen adjektiivin käännöksenä (<t>attr.</t>: ollu, olu, bealleálás), ei suomen sana
NOT_TRANSLATIONS = {"(ei LpDict)", "attr."}


def _placeholder(text):
    """Täyttämätön käännöspaikka, esim. "_FIN_" tai "_NOB_", tai työmerkintä (NOT_TRANSLATIONS)."""
    return (len(text) > 2 and text.startswith("_") and text.endswith("_") and text[1:-1].isupper()) or text in NOT_TRANSLATIONS


# dict-sme-eng:n X_smeeng.xml on Konrad Nielsenin sanakirjasta, ja siinä on johdinten kielioppimerkintöjä
# ("continuative of njuol’got", "caus. of rok’čit") ja viittauksia saamen sanoihin Nielsenin vanhalla
# kirjoitusasulla (gâs’kâlâmŏs, vǣnʒâs). Ne eivät ole englantia (tarkistettu Hunspellilla 2026-11-06).
# Vanhat kirjaimet ja Nielsenin heittomerkki sanan sisällä (vai’det, saw’re, cieg’gât); englannin one’s, don’t,
# you’re, we’ll ja I’ve eivät ole merkintöjä
NIELSEN_OLD = re.compile(r"[âêîôûǣæʒǥǯāēīōūŏĕǡ¹²³]")
_APOSTROPHE = re.compile(r"([^\W\d_]+)’([^\W\d_]+)")
_ENGLISH_APOSTROPHE = {"s", "t", "ll", "ve", "d", "m"}


def _nielsen(text):
    """Vanha kirjain tai Nielsenin heittomerkki sanan sisällä; englannin one’s, don’t, you’re ja we’ll eivät ole."""
    if NIELSEN_OLD.search(text):
        return True
    return any(after.lower() not in _ENGLISH_APOSTROPHE and not (after.lower() == "re" and before.lower() in ("you", "we", "they"))
               for before, after in _APOSTROPHE.findall(text))


NIELSEN_GRAMMAR = re.compile(r"^=|\b(continuative|freq\.?|frequentative|caus\.?|causative|mom\.?|momentaneous|subit\.?|"
                             r"subitive|diminutive|deminutive|dimin\.(-\w+)?|inchoative|reflexive|(shorter |longer )?passive|"
                             r"a stronger form)\s+(of|to|from|corresponding)\b", re.I)


# Saksaa (Nielsenin sanakirja oli saame-saksa), ruotsia, suomea ja norjaa X_smeeng.xml:n englannin paikalla;
# löydetty Hunspellilla (en_GB, en_US) ja saksan funktiosanoilla, käyty läpi käsin 2026-11-06
NOT_ENGLISH = {
    "Brücke", "Dame im Kartenspiel", "Drüse", "Fell am Unterleib des Rens", "Fett zwischen Bug und Hals des Rentiers",
    "Gras (kurz und dünn", "wächst auf Wiesen)", "Gras (kurz und dünn, wächst auf Wiesen)",
    "Halsblock des Hundes (hindert den Hund daran wegzulaufen)", "Kante des Kragens des lappischen Pelzmantels",
    "Larve der Rachenbremse", "Männchen", "Nähnadel", "Riefe (der Büchse)", "Stange im Heuschober", "Sünde",
    "Türseite (der Lappenhütte od. Stube)", "Zelttuch für den Unterstand (meistens aus Sackleinwand)",
    "auf einem Pfahl / vier Pfählen stehender Speicher", "den Schlucken haben",
    # 2026-11-10: saksaa sanoilla, joilla on jo englanti (viellja: Bruder, brother; ákšu: Axt, axe; náskál: Ahle, awl;
    # nábár: Bohrer, drill ...)
    "Bruder", "Axt", "Ahle", "Bohrer",
    "dunkle Pelzeinfassung an der Wintermütze der Männer", "dünn werden", "dürre Föhre", "eine offene Stelle (im Eis)",
    "einen Schnitt od. Riß machen", "kalt (von Wasser)", "krächzen", "kurz- und glatthaarig", "männlich", "fremd",
    "nicht verwandt", "nicht zur Sache gehörig", "schmale Pelzeinfassung an der Öffnung des ledernen Fausthandschuhs",
    "schmächtig", "sich an etw. heranschleichen", "sich die Hosen herauf- od. herunterziehen", "säugen", "träumen",
    "winseln (von Hunden und jungen Hündchen)", "wünschen", "aussen-", "brauner Tonkrug", "damit", "dann", "dass",
    "denn", "drohen", "geneigt (z.B. Baum)", "gezimmerte Ecke", "jung", "schlank", "sie zwei", "weibliches Renkalb",
    "beröm", "säga", "storsåte", "minuutti", "spekefisk"}
ENGLISH_TYPOS = {"motherlesss": "motherless", "selfrighteous": "self-righteous",
                 # 2026-11-10: Nielsenin saksa ainoana englantina (vársá, áisá, spižá, olgo-) ja latinan suku (boska)
                 "Fohlen": "foal", "Deichsel": "shaft (of a sledge or cart)", "Pferdepeitsche": "whip",
                 "Aussenluft": "outside, outer", "Archangelica": "angelica (Angelica archangelica)"}


def clean_nielsen_english(text):
    """Englannin käännös ilman Nielsenin merkintöjä: "middlemost (= gâs’kâlâmŏs)" -> "middlemost";
    kielioppimerkintä, vanhaa saamea sisältävä selitys ("become njar’bâd") tai muu kieli kuin englanti
    (NOT_ENGLISH: "den Schlucken haben") -> "" (jätetään pois)."""
    if NIELSEN_GRAMMAR.search(text) or text in NOT_ENGLISH:
        return ""
    text = ENGLISH_TYPOS.get(text, text)
    # Sisimmät sulkeet ensin, jotta myös sisäkkäiset poistuvat: "hiccup (= njâk(kâ)kâs’tet)" -> "hiccup"
    while True:
        new = re.sub(r"\s*\([^()]*\)", lambda m: "" if _nielsen(m.group(0)) else m.group(0), text).strip()
        if new == text:
            break
        text = new
    return "" if _nielsen(text) else text


def parse_meaning(mg, lang="fin"):
    """Yksi merkitysryhmä <mg> kielellä lang: käännökset, selitykset, käyttörajoitus (<re>), tunnisteet (<gramm>),
    alue (<geo>: N = Norja, S = Suomi, R = Ruotsi) ja esimerkkilauseet (<xg>)."""
    fix = functools.partial(fix_text, lang)
    meaning = new_meaning(lang)
    for tg in mg.findall('tg'):
        tg_lang = tg.get(XML_LANG)
        if tg_lang and tg_lang != lang:
            continue
        for t_elem in tg.findall('t'):
            text = fix(_clean(t_elem.text))
            if lang == "eng":
                text = clean_nielsen_english(text)
            # t_type="grammar"/"grammarexpl" on viittaus kielioppisivulle ("Les om lokativ"), ei käännös
            if not text or _placeholder(text) or t_elem.get('t_type') in GRAMMAR_POINTERS:
                continue
            # t_type="expl" on selitys (esim. "naisen nimi"), ei varsinainen käännös
            target = meaning["explanations"] if t_elem.get('t_type') == "expl" else meaning["translations"]
            if t_elem.get('dial'):
                text += f" ({t_elem.get('dial')})"
            if text not in target:
                target.append(text)
        for re_elem in tg.findall('re'):
            text = fix(_clean(re_elem.text))
            if text and text not in meaning["restrictions"]:
                meaning["restrictions"].append(text)
        for gramm in tg.findall('gramm'):
            text = _clean(gramm.text)
            # gramm-kentässä toistuu usein aluekoodi (N/S/R) tai pelkkä "-"
            if text and text not in ("-", "N", "S", "R") and text not in meaning["labels"]:
                meaning["labels"].append(text)
        for geo in tg.findall('geo'):
            text = _clean(geo.text)
            if text and text not in meaning["geo"]:
                meaning["geo"].append(text)
        for xg in tg.findall('xg'):
            sme = _clean(xg.findtext('x'))
            trans = fix(_clean(xg.findtext('xt')))
            if _placeholder(trans):
                trans = ""
            src = _clean((xg.find('x').get('src') if xg.find('x') is not None else "") or "")
            if sme:
                meaning["examples"].append((sme, trans, src))
    return meaning


def new_meaning(lang, translations=()):
    return {"lang": lang, "translations": list(translations), "explanations": [], "restrictions": [],
            "labels": [], "geo": [], "examples": []}


def find_entry(entries, by_lemma, lemma, pos, subtype):
    """Toisen kielen sanakirjan sana liitetään olemassa olevaan, jos lemma ja sanaluokka täsmäävät
    (alaluokka voi puuttua tai erota, esim. NomAg vain toisessa). Palauttaa avaimen tai None."""
    if (lemma, pos, subtype) in entries:
        return (lemma, pos, subtype)
    keys = by_lemma.get(lemma, [])
    same_pos = [k for k in keys if k[1] == pos]
    if len(same_pos) == 1:
        return same_pos[0]
    if pos == UNKNOWN_POS and len(keys) == 1:
        return keys[0]
    return None


def existing_lemma_entry(by_lemma, lemma, pos):
    """Käänteisen sanakirjan saamennos, jonka lemma on jo olemassa toisella sanaluokalla: liitetään
    olemassa olevaan sanaan eikä lisätä uutta. Käänteisissä sanakirjoissa sanaluokka on usein väärin
    (esim. dict-fin-sme: isä (A) -> áhčči (A)), mikä tuotti satoja kaksoissanoja. None, jos lemma on uusi."""
    keys = by_lemma.get(lemma, [])
    same_pos = [k for k in keys if k[1] == pos]
    return (same_pos or keys or [None])[0]


def sibling_with_translation(entries, by_lemma, lemma, pos, lang, headword):
    """Saman lemman ja sanaluokan sanoista se, jolla hakusana jo on käännöksenä (dikšu "hoitaja" kuuluu
    tekijännimelle dikšu NomAg eikä sanalle dikšu "hoito"). None, jos sellaista ei ole tai sanoja on vain yksi."""
    keys = [k for k in by_lemma.get(lemma, []) if k[1] == pos]
    if len(keys) < 2:
        return None
    return next((k for k in keys if headword in entries[k]["translations"].get(lang, [])), None)


# Väärin kirjoitettu asu -> oikea asu (samat suomen- ja norjankieliset käännökset; vain oikea asu GiellaLT-analysaattorissa)
TYPO_DUPLICATES = [("áigalii", "áigálii", "Adv"), ("cullat", "cullát", "V"), ("hádjanit", "hádjánit", "V"),
                   ("imašmánná", "imášmánná", "N"), ("ojá", "oja", "Interj"), ("snogastahkii", "snogástahkii", "Adv"),
                   # Divvunin oikoluku hyväksyy vain jälkimmäisen, käännökset samat (kaksoiskappaletarkistus 2026-11-28)
                   ("veasttamus", "veasttamuš", "A"), ("mieđđamánas", "mieđamánas", "A"), ("surrolaš", "surolaš", "A"),
                   ("fuolameahttumit", "fuollameahttumit", "Adv"), ("heaŋggasis", "heaŋgasis", "Adv"),
                   ("šiehpunassii", "šiehppunassii", "Adv"), ("fránskaláibi", "fránskkaláibi", "N"), ("mielaráfi", "miellaráfi", "N"),
                   ("mánogaska", "mánnogaska", "N"), ("árramuddu", "áramuddu", "N"), ("solát", "sollat", "V")]


def merge_duplicate_entries(entries, by_lemma):
    """Yhdistää saman lemman ja sanaluokan rinnakkaiset sanat, kun toinen ei tuo mitään omaa:
      - tyhjä kuori ilman suomen- ja norjankielisiä käännöksiä (addi, jábmi: vain muiden kielten sanakirjasta)
      - sana, jonka suomen- ja norjankieliset käännökset sisältyvät toisen käännöksiin (mii Interr "mikä"
        = mii Rel "mikä, hva"; juohkehaš "jokainen" = juohkehaš Indef)
      - alaluokaton sekoitus, jonka suomennokset kuuluvat eri rinnakkaissanoille (mii "me, mikä": me = Pers,
        mikä = Rel) tai jolla ei ole suomennosta lainkaan; sen käännökset jaetaan niille ja ylijäävät sille,
        jolla on eniten yhteisiä (tasatilanteessa aakkosissa viimeinen alaluokka: Rel ennen Pers)
    Sanaluokaton sana (?, dict-sme-eng) yhdistetään ensin mihin tahansa saman lemman sanaan, koska sen
    sanaluokka päätellään vasta FST:llä (muuten addi ? -> addi N olisi toinen addi N).
    Oikeat homografit säilyvät (dikšu "hoito" ja dikšu NomAg "hoitaja"). Kohteeksi valitaan yleisin sana."""
    main = ("fin", "nob")
    tr = lambda k, lang: set(entries[k]["translations"].get(lang, []))
    merged = 0
    for lemma, keys in list(by_lemma.items()):
        # Sanaluokaton sana (dict-sme-eng) sille saman lemman sanalle, jonka käännökset sen kattavat; useasta
        # yleisin tai käännöksiltään laajin (manni ? "(bird's) egg" -> manni N NomAg "muna", ei manni A "menevä")
        for a in [k for k in keys if k[1] == UNKNOWN_POS]:
            known = sorted((b for b in by_lemma[lemma] if b[1] != UNKNOWN_POS),
                           key=lambda b: (-(entries[b]["freq"] or 0), -sum(len(tr(b, l)) for l in main)))
            target = next((b for b in known if all(tr(a, l) <= tr(b, l) for l in main)), None)
            if target:
                _merge_entry(entries[target], entries.pop(a))
                by_lemma[lemma].remove(a)
                merged += 1
        for pos in {k[1] for k in by_lemma[lemma]}:
            changed = True
            while changed:
                changed = False
                group = [k for k in by_lemma[lemma] if k[1] == pos]
                if len(group) < 2:
                    break
                for a in group:
                    others = sorted((b for b in group if b != a),
                                    key=lambda b: (-(entries[b]["freq"] or 0), -sum(len(tr(b, l)) for l in main)))
                    target = next((b for b in others if all(tr(a, l) <= tr(b, l) for l in main)), None)
                    if target is None and not a[2] and not entries[a]["freq"]:
                        union = {l: set().union(*(tr(b, l) for b in others)) for l in main}
                        if tr(a, "fin") <= union["fin"]:
                            # Jaetaan: kukin käännös sille, jolla se jo on; ylijäävät eniten yhteisiä omaavalle
                            target = max(others, key=lambda b: (sum(len(tr(a, l) & tr(b, l)) for l in main), b[2]))
                            for lang, items in entries[a]["translations"].items():
                                for item in items:
                                    if not any(item in entries[b]["translations"].get(lang, []) for b in others):
                                        entries[target]["translations"].setdefault(lang, []).append(item)
                            entries[a]["translations"] = {}
                    if target is None:
                        continue
                    _merge_entry(entries[target], entries.pop(a))
                    by_lemma[lemma].remove(a)
                    merged += 1
                    changed = True
                    break
    # Kirjoitusvirheellinen kaksoiskappale (tarke puuttuu) samoilla käännöksillä: GiellaLT:n analysaattori tuntee vain
    # oikean asun (kieliajo 2026-11-28: Lause käänsi "kolmen aikaan" sanalla áigalii). Yhdistetään oikeaan.
    for bad, good, pos in TYPO_DUPLICATES:
        a_keys = [k for k in by_lemma.get(bad, []) if k[1] == pos]
        g_keys = [k for k in by_lemma.get(good, []) if k[1] == pos]
        if a_keys and g_keys:
            for k in a_keys:
                _merge_entry(entries[g_keys[0]], entries.pop(k))
                by_lemma[bad].remove(k)
                merged += 1
    print(f"Yhdistettiin {merged} rinnakkaista sanaa (saman sanan kaksoiskappaleet)")


# Hakusanan lopussa sulkeissa rakenne tai tyyli (bahkket (gosa nu), suostut (soapmásii), molla (mus.)): päivätesti
# 2026-11-14, 34 sanaa. Sulkeinen ei kuulu sanaan, joten sanalle ei syntynyt taivutustaulukkoa eikä "bahkket" löytänyt
# sitä. Merkintä siirretään käännöksen perään ("vängätä, ängetä (gosa nu)"), ja sana yhdistetään saman sanaluokan
# perussanaan; jos sellaista ei ole, sana saa hakusanaksi pelkän perusmuodon. Keskellä olevat sulkeet (bidjat (bargi)
# bággolupmui) ovat fraasin osa ja jäävät; haku löytää ne ilman sulkeita (export_web_data.py: variant_fold).
_BRACKET_LEMMA_RE = re.compile(r"^(.+?)\s*\(([^()]+)\)$")
_BRACKETS_RE = re.compile(r"\s*\([^()]*\)")


def resolve_bracket_lemmas(entries, by_lemma):
    merged = renamed = 0
    for key in [k for k in entries if _BRACKET_LEMMA_RE.match(k[0])]:
        lemma, pos, subtype = key
        base, note = (x.strip() for x in _BRACKET_LEMMA_RE.match(lemma).groups())
        if not base or "(" in base:
            continue
        data = entries.pop(key)
        by_lemma[lemma].remove(key)
        if not by_lemma[lemma]:
            del by_lemma[lemma]
        # Merkintä kunkin kielen viimeisen käännöksen ja kunkin merkityksen perään (yksi kerta kieltä kohden)
        for items in data["translations"].values():
            if items and not items[-1].endswith(f"({note})"):
                items[-1] = f"{items[-1]} ({note})"
        for m in data["meanings"]:
            target = m["translations"] or m["explanations"]
            if target and not target[-1].endswith(f"({note})"):
                target[-1] = f"{target[-1]} ({note})"
        dst = find_entry(entries, by_lemma, base, pos, subtype)
        # Käänteisen sanakirjan sanaluokka tulee suomen hakusanasta (nyrkinisku N -> čorpmahallat (soapmásii)), joten
        # perussana kelpaa myös toisella sanaluokalla (čorpmahallat V, Neahttadigisánit ja lang-sme: verbi)
        if not dst and str(data.get("new_from", "")).endswith("-sme") and by_lemma.get(base):
            dst = existing_lemma_entry(by_lemma, base, pos)
        if dst:
            # Perussanalla jo sama käännös (molla: "molli" ja "molli (mus.)"; garastallat: "kovistella (jkta)" ja
            # "kovistella (soapmásiin)"; čorpmahallat: "saada nyrkinisku (jklta)" kattaa "nyrkinisku"): kaksoiskappale pois
            bare = lambda text: _BRACKETS_RE.sub("", text).strip()
            covered = lambda text, have: any(bare(text) == bare(h) or re.search(r"(?<!\w)" + re.escape(bare(text)) + r"(?!\w)", h)
                                             for h in have) if bare(text) else False
            for lang, items in data["translations"].items():
                have = entries[dst]["translations"].get(lang, [])
                data["translations"][lang] = [i for i in items if not covered(i, have)]
            for m in data["meanings"]:
                have = [t for d in entries[dst]["meanings"] if d["lang"] == m["lang"] for t in d["translations"] + d["explanations"]]
                m["translations"] = [t for t in m["translations"] if not covered(t, have)]
                m["explanations"] = [t for t in m["explanations"] if not covered(t, have)]
            data["meanings"] = [m for m in data["meanings"] if m["translations"] or m["explanations"] or m["examples"]]
            _merge_entry(entries[dst], data)
            merged += 1
        else:
            entries[(base, pos, subtype)] = data
            by_lemma.setdefault(base, []).append((base, pos, subtype))
            renamed += 1
    print(f"Sulkeisiin päättyvät hakusanat: {merged} yhdistettiin perussanaan, {renamed} sai hakusanaksi perusmuodon")


def _merge_entry(dst, src):
    for lang, items in src["translations"].items():
        target = dst["translations"].setdefault(lang, [])
        target.extend(i for i in items if i not in target)
    known = {(m["lang"], tuple(m["translations"]), tuple(m["explanations"])) for m in dst["meanings"]}
    dst["meanings"].extend(m for m in src["meanings"]
                           if (m["lang"], tuple(m["translations"]), tuple(m["explanations"])) not in known)
    dst.setdefault("reverse", []).extend(r for r in src.get("reverse", []) if r not in dst.get("reverse", []))
    dst["freq"] = max(dst["freq"] or 0, src["freq"] or 0) or None
    dst["notes"].extend(n for n in src["notes"] if n not in dst["notes"])
    dst["sem_type"] = dst["sem_type"] or src["sem_type"]


def parse_xml_dictionaries():
    """Palauttaa (sanat, lisätiedot). Sama lemma + sanaluokka + alaluokka yhdistetään yhdeksi riviksi,
    käännökset kerätään kielittäin: sana = (lemma, pos, alaluokka, sem_type, {kieli: "käännös, ..."}).
    Lisätiedot: {(lemma, pos, alaluokka): {"meanings": [...], "freq": n, "notes": [...], "new_from": kieli}}.
    new_from on muu kuin "fin", jos sana löytyi vain muun kielen sanakirjasta (tarkistetaan FST:llä)."""
    entries = {}
    by_lemma = {}

    for lang in LANGUAGES:
        xml_files = sorted(glob.glob(os.path.join(XML_DIRS[lang], "*.xml")))
        if not xml_files:
            print(f"Sanakirjaa dict-sme-{lang} ei löydy, ohitetaan (hae: ./hae_sanakirjat.sh).")
        merged = added = 0
        for filepath in xml_files:
            filename = os.path.basename(filepath)
            if filename == "meta.xml":
                continue
            print(f"Luetaan tiedostoa: dict-sme-{lang}/{filename}...")
            try:
                root = ET.parse(filepath).getroot()
            except ET.ParseError as e:
                print(f"Virhe XML-tiedoston {filename} käsittelyssä: {e}")
                continue

            for entry in root.iter('e'):
                lemma_elem = entry.find('lg/l')
                if lemma_elem is None or not lemma_elem.text or not lemma_elem.text.strip():
                    continue
                lemma = " ".join(lemma_elem.text.split())
                pos = detect_pos(lemma_elem.get('pos'), filename)
                subtype = lemma_elem.get('type') or ""
                if pos == "Prop":  # dict-sme-smj/smn/sma: pos="Prop"
                    pos, subtype = "N", "Prop"
                sem_type = lemma_elem.get('sem_type') or ""

                key = (lemma, pos, subtype)
                if lang != "fin":
                    key = find_entry(entries, by_lemma, lemma, pos, subtype) or key
                if key not in entries:
                    entries[key] = {"sem_type": sem_type, "translations": {}, "meanings": [], "freq": None,
                                    "notes": [], "new_from": lang}
                    by_lemma.setdefault(lemma, []).append(key)
                    added += lang != "fin"
                else:
                    merged += lang != "fin"
                data = entries[key]
                if not data["sem_type"]:
                    data["sem_type"] = sem_type

                for mg in entry.findall('mg'):
                    meaning = parse_meaning(mg, lang)
                    if any(meaning[k] for k in ("translations", "explanations", "examples")):
                        data["meanings"].append(meaning)
                    trans = data["translations"].setdefault(lang, [])
                    for text in meaning["translations"] + meaning["explanations"]:
                        if text not in trans:
                            trans.append(text)

                # Sanatason tiedot: yleisyys, murre, johdos, monikkosana
                freq = entry.find('lg').get('freq')
                if freq and freq.isdigit():
                    data["freq"] = max(int(freq), data["freq"] or 0)
                notes = []
                if lemma_elem.get('dial'):
                    notes.append(f"murre: {lemma_elem.get('dial')}")
                if lemma_elem.get('ader'):
                    notes.append(f"johdettu sanasta {lemma_elem.get('ader')}")
                if lemma_elem.get('nr') == "Pl":
                    notes.append("monikkosana")
                for note in notes:
                    if note not in data["notes"]:
                        data["notes"].append(note)
        if lang != "fin" and xml_files:
            print(f"  dict-sme-{lang}: {merged} käännöstä olemassa oleviin sanoihin, {added} uutta sanaehdokasta")

    parse_reverse_dictionaries(entries, by_lemma)
    # Rinnakkaistekstien yhdyssanat ja norjannokset (käyttäjän päätös 2026-11-28; rinnakkais_sanat.py)
    rinnakkais_sanat.add(entries, by_lemma, new_meaning)
    # Käyttäjän vahvistamat sanat (omat_sanat.py, 2026-11-28)
    omat_sanat.add(entries, by_lemma, new_meaning)
    # Korpuksen -vuohta-johdokset (vuohta_sanat.py, käyttäjä 12.12.); suomennos der_fin.py:llä pohjasanasta
    vuohta_sanat.add(entries, by_lemma, new_meaning)
    fill_sami_translations(entries, by_lemma)
    fill_spanish(entries, by_lemma)
    resolve_bracket_lemmas(entries, by_lemma)
    merge_duplicate_entries(entries, by_lemma)
    # Vasta yhdistämisen jälkeen: muuten Wiktionaryn englanti voisi täyttää rinnakkaisen sanan, joka sitten yhdistetään
    # sanaan, jolla GiellaLT:n englanti jo on (37 sanaa 2026-11-06)
    wiktionary_eng.fill_english(entries, by_lemma, find_entry)
    # Google SMOL, vahvistetut parit (smol_sanat.py, käyttäjä 25.12.2026)
    smol_sanat.add(entries, by_lemma, new_meaning)
    # Sanastojen käännökset, vahvistetut (lista_sanat.py, käyttäjä 26.12.2026)
    lista_sanat.add(entries, by_lemma, new_meaning)
    # Lajien nimet uusina hakusanoina (uudet_lajit.py, käyttäjä 26.12.2026)
    uudet_lajit.add(entries, by_lemma, new_meaning)
    # YSOn ja Lapponican sanat uusina hakusanoina (uudet_sanat.py, käyttäjä 30.12.2026)
    uudet_sanat.add(entries, by_lemma, new_meaning)
    # Espanjaa NorthEuraLexista sanoille, joilta se puuttui (northeuralex.py, käyttäjä 26.12.2026)
    northeuralex.add(entries, by_lemma, new_meaning)

    words = [
        (lemma, pos, subtype, data["sem_type"], {l: ", ".join(t) for l, t in data["translations"].items() if t})
        for (lemma, pos, subtype), data in entries.items()
    ]
    details = {key: {k: data.get(k, []) if k == "reverse" else data[k]
                     for k in ("meanings", "freq", "notes", "new_from", "reverse")} for key, data in entries.items()}
    return words, details


def parse_reverse_dictionaries(entries, by_lemma):
    """dict-fin-sme ja dict-nob-sme: hakusana (suomi/norja) -> saamen sanat. Parit tallennetaan sanalle
    kenttään "reverse" [(kieli, hakusana, järjestys)], 0 = sanakirjan ensimmäinen saamennos. Saamen sana,
    jota muissa sanakirjoissa ei ole, lisätään uutena (tarkistetaan FST:llä kuten muutkin uudet sanat)."""
    for lang, xml_dir in REVERSE_DIRS.items():
        xml_files = sorted(glob.glob(os.path.join(xml_dir, "*.xml")))
        if not xml_files:
            print(f"Sanakirjaa dict-{lang}-sme ei löydy, ohitetaan (hae: ./hae_sanakirjat.sh).")
            continue
        fix = functools.partial(fix_text, lang)
        pairs = added = 0
        for filepath in xml_files:
            filename = os.path.basename(filepath)
            if filename == "meta.xml":
                continue
            try:
                root = ET.parse(filepath).getroot()
            except ET.ParseError as e:
                print(f"Virhe XML-tiedoston {filename} käsittelyssä: {e}")
                continue
            for entry in root.iter('e'):
                head_elem = entry.find('lg/l')
                headword = fix(_clean(head_elem.text)) if head_elem is not None else ""
                if not headword:
                    continue
                order = 0
                for tg in entry.iter('tg'):
                    if tg.get(XML_LANG) not in (None, "sme"):
                        continue
                    for t_elem in tg.findall('t'):
                        lemma = _clean(t_elem.text)
                        # Kielioppiviittaus ("Les om lokativ") ja selitys ("bruk verb som beskriver handlinga")
                        # eivät ole saamen sanoja
                        if (not lemma or _placeholder(lemma) or t_elem.get('t_type') in GRAMMAR_POINTERS
                                or t_elem.get('t_type') == "expl"):
                            continue
                        pos = detect_pos(t_elem.get('pos') or head_elem.get('pos'), filename)
                        pos = REVERSE_POS_FIXES.get((lang, headword, lemma), pos)
                        subtype = ""
                        if pos == "Prop":
                            pos, subtype = "N", "Prop"
                        key = (sibling_with_translation(entries, by_lemma, lemma, pos, lang, headword)
                               or find_entry(entries, by_lemma, lemma, pos, subtype)
                               or existing_lemma_entry(by_lemma, lemma, pos) or (lemma, pos, subtype))
                        if key not in entries:
                            entries[key] = {"sem_type": "", "translations": {}, "meanings": [],
                                            "freq": None, "notes": [], "new_from": f"{lang}-sme"}
                            by_lemma.setdefault(lemma, []).append(key)
                            added += 1
                        data = entries[key]
                        data.setdefault("reverse", []).append((lang, headword, order))
                        # Hakusanat tulevat käännöksiksi, jos sanalla ei ole tämän kielen käännöstä muista
                        # sanakirjoista (esim. vain dict-sme-nob:ssa ollut sana saa suomennoksen dict-fin-sme:stä)
                        filled = data.setdefault("reverse_langs", set())
                        if not data["translations"].get(lang):
                            filled.add(lang)
                        if lang in filled:
                            trans = data["translations"].setdefault(lang, [])
                            if headword not in trans:
                                trans.append(headword)
                                meaning = next((m for m in data["meanings"] if m["lang"] == lang), None)
                                if meaning is None:
                                    meaning = new_meaning(lang)
                                    data["meanings"].append(meaning)
                                meaning["translations"].append(headword)
                        order += 1
                        pairs += 1
        print(f"  dict-{lang}-sme: {pairs} hakusana-saamennos-paria, {added} uutta sanaehdokasta")


def fill_sami_translations(entries, by_lemma):
    """dict-smn-sme, dict-smj-sme ja dict-sma-sme: hakusana (inari/luulaja/etelä) tulee käännökseksi sanalle,
    jolla ei ole tämän kielen käännöstä dict-sme-smn/smj/sma:sta (esim. mii -> inari mij). Uusia sanoja ei
    lisätä, eikä hakusanoja lisätä hakuun. Saamen sana liitetään vain, jos lemma ja sanaluokka osoittavat
    yhteen sanaan, jottei käännös mene väärälle homonyymille."""
    for lang, xml_dir in SAMI_REVERSE_DIRS.items():
        xml_files = sorted(glob.glob(os.path.join(xml_dir, "*.xml")))
        if not xml_files:
            print(f"Sanakirjaa dict-{lang}-sme ei löydy, ohitetaan (hae: ./hae_sanakirjat.sh).")
            continue
        filled_words = set()
        for filepath in xml_files:
            filename = os.path.basename(filepath)
            if filename == "meta.xml":
                continue
            try:
                root = ET.parse(filepath).getroot()
            except ET.ParseError as e:
                print(f"Virhe XML-tiedoston {filename} käsittelyssä: {e}")
                continue
            for entry in root.iter('e'):
                head_elem = entry.find('lg/l')
                headword = _clean(head_elem.text) if head_elem is not None else ""
                if not headword:
                    continue
                for tg in entry.iter('tg'):
                    if tg.get(XML_LANG) not in (None, "sme"):
                        continue
                    for t_elem in tg.findall('t'):
                        lemma = _clean(t_elem.text)
                        if (not lemma or _placeholder(lemma) or t_elem.get('t_type') in GRAMMAR_POINTERS
                                or t_elem.get('t_type') == "expl"):
                            continue
                        pos = detect_pos(t_elem.get('pos') or head_elem.get('pos'), filename)
                        subtype = ""
                        if pos == "Prop":
                            pos, subtype = "N", "Prop"
                        keys = by_lemma.get(lemma, [])
                        key = find_entry(entries, by_lemma, lemma, pos, subtype) or (keys[0] if len(keys) == 1 else None)
                        if key is None:
                            continue
                        data = entries[key]
                        if data["translations"].get(lang) and key not in filled_words:
                            continue
                        filled_words.add(key)
                        trans = data["translations"].setdefault(lang, [])
                        if headword not in trans:
                            trans.append(headword)
                            meaning = next((m for m in data["meanings"] if m["lang"] == lang), None)
                            if meaning is None:
                                meaning = new_meaning(lang)
                                data["meanings"].append(meaning)
                            meaning["translations"].append(headword)
        print(f"  dict-{lang}-sme: käännös {len(filled_words)} sanalle, jolta se puuttui")


def _spanish_pos(raw):
    """dict-sme-spa:n sanaluokka (VLc, "A, N", Attr) -> FST:n tagi; Lc-pääte ja toinen vaihtoehto jätetään pois."""
    first = (raw or "").split(",")[0].strip()
    if first.endswith("Lc"):
        first = first[:-2]
    return "A" if first == "Attr" else detect_pos(first, "") if first else UNKNOWN_POS


def _spanish_entry(entries, by_lemma, lemma, pos, subtype=""):
    keys = by_lemma.get(lemma, [])
    return find_entry(entries, by_lemma, lemma, pos, subtype) or (keys[0] if len(keys) == 1 else None)


def fill_spanish(entries, by_lemma):
    """Espanjankieliset käännökset (spa_data.py): dict-sme-spa:n merkitykset sanoille, jotka jo ovat sanakirjassa,
    ja dict-spa-sme:n hakusanat sanoille, joilla espanjaa ei vielä ole. Uusia sanoja ei lisätä, eikä espanjan
    sanoja lisätä hakuun. Peräkkäiset rivit, joilla ei ole käyttörajoitusta, selitystä, kielioppitietoa eikä
    esimerkkiä, ovat synonyymejä ja yhdistetään yhdeksi merkitykseksi."""
    meanings = spa_data.sme_spa_meanings()
    if not meanings:
        print("Espanjan sanakirjaa dict-sme-spa ei löydy, ohitetaan (hae: ./hae_sanakirjat.sh).")
        return
    words = set()
    previous = None
    for lemma, raw_pos, subtype, m in meanings:
        key = _spanish_entry(entries, by_lemma, lemma, _spanish_pos(raw_pos), subtype)
        if key is None:
            previous = None
            continue
        data = entries[key]
        trans = data["translations"].setdefault("spa", [])
        plain = not (m["restrictions"] or m["explanations"] or m["labels"] or m["examples"])
        if plain and previous and previous[0] == key:
            meaning = previous[1]
            meaning["translations"] += [t for t in m["translations"] if t not in meaning["translations"]]
        else:
            meaning = new_meaning("spa", m["translations"])
            meaning.update(restrictions=m["restrictions"], explanations=m["explanations"], labels=m["labels"],
                           examples=[(sme, spa, "") for sme, spa in m["examples"]])
            data["meanings"].append(meaning)
        previous = (key, meaning) if plain else None
        for text in m["translations"]:
            if text not in trans:
                trans.append(text)
        words.add(key)
    # Selitys sanakortin käännösriville vain, jos sanalla ei ole yhtään varsinaista käännöstä
    for key in words:
        data = entries[key]
        if not data["translations"].get("spa"):
            data["translations"]["spa"] = [e for m in data["meanings"] if m["lang"] == "spa" for e in m["explanations"]][:1]
    filled = set()
    for head, lemma, raw_pos in spa_data.spa_sme_pairs():
        key = _spanish_entry(entries, by_lemma, lemma, _spanish_pos(raw_pos))
        if key is None or (key in words and key not in filled):
            continue
        data = entries[key]
        if data["translations"].get("spa") and key not in filled:
            continue
        filled.add(key)
        trans = data["translations"].setdefault("spa", [])
        if head not in trans:
            trans.append(head)
            meaning = next((m for m in data["meanings"] if m["lang"] == "spa"), None)
            if meaning is None:
                meaning = new_meaning("spa")
                data["meanings"].append(meaning)
            meaning["translations"].append(head)
    print(f"  espanja: dict-sme-spa {len(words)} sanalle, dict-spa-sme {len(filled)} sanalle, jolta se puuttui")


def apply_corrections(words, details):
    """Soveltaa korjaukset.tsv-tiedoston käsin tehdyt korjaukset XML:stä luettuihin sanoihin."""
    if not os.path.exists(CORRECTIONS_FILE):
        return words

    corrections = {}
    eng_corrections = {}  # valinnainen 4. sarake: englannin käännökset (korvaavat esim. Wiktionaryn englannin)
    nob_corrections = {}  # valinnainen 5. sarake: norjan käännökset (ministeriija = departement, ei ministeri)
    sister_corrections = {}  # valinnaiset 6.–8. sarake: inarin, luulajan ja eteläsaamen käännökset (dict-sme-smj: viikonpäivät)
    with open(CORRECTIONS_FILE, encoding="utf-8") as f:
        for line_no, line in enumerate(f, 1):
            line = line.rstrip("\n")
            if not line.strip() or line.lstrip().startswith("#"):
                continue
            parts = [p.strip() for p in line.split("\t")]
            if not 3 <= len(parts) <= 8 or not parts[0] or not parts[1]:
                print(f"  korjaukset.tsv rivi {line_no}: odotettiin 3-8 sarkaimella erotettua saraketta, ohitetaan")
                continue
            lemma, pos, trans = parts[:3]
            key = (lemma, POS_MAP.get(pos.upper(), pos))
            if len(parts) >= 4 and parts[3]:
                eng_corrections[key] = parts[3]
            if len(parts) >= 5 and parts[4]:
                nob_corrections[key] = parts[4]
            for lang, value in zip(("smn", "smj", "sma"), parts[5:8]):
                if value:
                    sister_corrections.setdefault(key, {})[lang] = value
            if trans:  # tyhjä suomennossarake: suomennos säilyy, vain englanti korjataan
                corrections[key] = fix_finnish_text(trans)

    result = []
    applied = set()
    by_lemma_key = {}
    for d in (corrections, eng_corrections, nob_corrections, sister_corrections):
        for k in d:
            by_lemma_key.setdefault(k[0], k)
    for lemma, pos, subtype, sem_type, trans in words:
        key = (lemma, pos)
        # Sanaluokaton sana (dict-sme-eng X_smeeng.xml: nuortta-) saa sanaluokan vasta FST:ltä: korjaus hakusanan mukaan
        if pos == UNKNOWN_POS and lemma in by_lemma_key:
            key = by_lemma_key[lemma]
        if key in nob_corrections:
            trans = {**trans, "nob": nob_corrections[key]}
            info = details.setdefault((lemma, pos, subtype), {"freq": None, "notes": [], "meanings": [], "reverse": []})
            info["meanings"] = [m for m in info["meanings"] if m["lang"] != "nob"] + [new_meaning("nob", [nob_corrections[key]])]
        if key in sister_corrections:
            trans = {**trans, **sister_corrections[key]}
            info = details.setdefault((lemma, pos, subtype), {"freq": None, "notes": [], "meanings": [], "reverse": []})
            info["meanings"] = [m for m in info["meanings"] if m["lang"] not in sister_corrections[key]] + [
                new_meaning(lang, [v]) for lang, v in sister_corrections[key].items()]
        if key in eng_corrections:
            trans = {**trans, "eng": eng_corrections[key]}
            info = details.setdefault((lemma, pos, subtype), {"freq": None, "notes": [], "meanings": [], "reverse": []})
            info["meanings"] = [m for m in info["meanings"] if m["lang"] != "eng"] + [new_meaning("eng", [eng_corrections[key]])]
        if key in corrections:
            applied.add(key)
            if corrections[key] == "-":
                continue
            trans = {**trans, "fin": corrections[key]}
            # Korjattu suomennos korvaa XML:n suomenkieliset merkitykset (muut kielet säilyvät)
            info = details.setdefault((lemma, pos, subtype), {"freq": None, "notes": [], "meanings": [], "reverse": []})
            # Vanhojen merkitysten esimerkkilauseet siirtyvät korjattuun merkitykseen (ennen ne katosivat: 35
            # esimerkkiä, esim. oalát, váili; 2026-11-20)
            # " | " erottaa merkitykset (giella: kieli | ansa; järjestyksen korjaus 2026-11-26)
            segs = [x.strip() for x in corrections[key].split("|") if x.strip()]
            trans = {**trans, "fin": ", ".join(segs)}
            new = [new_meaning("fin", [x]) for x in segs]
            # Esimerkit seuraavat merkitystään: sama sanamuoto uudessa merkityksessä (olmmái: ystävä-esimerkki ystävä-
            # merkitykseen), muuten ensimmäiseen
            norm = lambda x: re.sub(r"\s+", " ", x.lower()).strip()
            for m in info["meanings"]:
                if m["lang"] == "fin":
                    old = norm(", ".join(m["translations"]))
                    target = next((n for n, x in zip(new, segs) if norm(x) == old), new[0])
                    target["examples"] += [e for e in m["examples"] if e not in target["examples"]]
            info["meanings"] = new + [m for m in info["meanings"] if m["lang"] != "fin"]
            info["new_from"] = "fin"
        result.append((lemma, pos, subtype, sem_type, trans))

    # Korjaustiedoston sanat, joita XML:ssä ei ollut, lisätään uusina
    for (lemma, pos), trans in corrections.items():
        if (lemma, pos) not in applied and trans != "-":
            result.append((lemma, pos, "", "", {"fin": trans}))
            details[(lemma, pos, "")] = {"freq": None, "notes": [], "new_from": "fin", "reverse": [],
                                         "meanings": [new_meaning("fin", [trans])]}
    print(f"Sovellettiin {len(corrections)} suomennoksen, {len(eng_corrections)} englannin, {len(nob_corrections)} norjan ja "
          f"{len(sister_corrections)} muun saamen kielen korjausta tiedostosta korjaukset.tsv.")
    return result


def run_hfst_lookup(fst_path, queries):
    """Ajaa kyselyt hfst-lookupilla rinnakkaisissa prosesseissa.
    Palauttaa {kysely: [tulos, ...]} vain onnistuneille kyselyille."""
    queries = list(dict.fromkeys(q for q in queries if "\t" not in q and "\n" not in q))
    if not queries:
        return {}

    # Pienet erät jaetaan prosesseille sitä mukaa kuin ne vapautuvat: hfst-lookupin muisti kasvaa syötteen mukana
    # (generaattorilla ~36 kt kyselyä kohti, 200 000 kyselyä ~5 Gt), ja vaikeat sanat jakautuvat tasaisemmin
    chunks = [queries[i:i + LOOKUP_BATCH] for i in range(0, len(queries), LOOKUP_BATCH)]
    outputs = [None] * len(chunks)
    errors = []

    def worker(idx, chunk):
        try:
            proc = subprocess.run(
                ["hfst-lookup", "-q", "-t", LOOKUP_TIME_CUTOFF, fst_path],
                input="\n".join(chunk) + "\n",
                capture_output=True,
                text=True,
                encoding="utf-8",
            )
            if proc.returncode != 0:
                errors.append(proc.stderr.strip() or f"paluuarvo {proc.returncode}")
            outputs[idx] = proc.stdout
        except OSError as e:
            errors.append(str(e))
            outputs[idx] = ""

    with concurrent.futures.ThreadPoolExecutor(max_workers=WORKERS) as pool:
        list(pool.map(worker, range(len(chunks)), chunks))

    # Kaatunut erä (esim. muisti loppui) jättäisi sanoilta taivutukset pois, joten tuonti keskeytetään
    if errors:
        raise RuntimeError(f"hfst-lookup epäonnistui {len(errors)} erässä: {errors[0] or 'ei virheilmoitusta (tapettu?)'}")

    results = {}
    for out in outputs:
        for line in out.splitlines():
            parts = line.split("\t")
            if len(parts) < 2:
                continue
            inp, surf = parts[0], parts[1].strip()
            if not surf or surf.endswith("+?") or (len(parts) > 2 and parts[2].strip() == "inf"):
                continue
            lst = results.setdefault(inp, [])
            if surf not in lst:
                lst.append(surf)
    return results


def split_analysis(analysis):
    """'buorránit+V+IV+Der/NomAct+N+Sg+Nom' -> ('buorránit+V+IV+Der/NomAct+N', '+Sg+Nom').
    Persoonapronominien luku (Sg1 jne.) jää etuliitteeseen."""
    parts = analysis.split("+")
    for i in range(1, len(parts)):
        if parts[i] in INFLECTION_START:
            return "+".join(parts[:i]), "+" + "+".join(parts[i:])
    return analysis, ""


def last_pos_tag(prefix):
    for tag in reversed(prefix.split("+")[1:]):
        if tag in FST_POS_TAGS:
            return tag
    return None


def base_form_pos(analyses):
    """Analyysien perusmuodon sanaluokka (esim. 'viessu+N+Sg+Nom' -> 'N'), tai None."""
    for analysis in analyses:
        prefix, tail = split_analysis(analysis)
        fst_pos = last_pos_tag(prefix)
        if fst_pos and "#" not in prefix and tail in ("", "+Inf", "+Sg+Nom", "+Pl+Nom", "+Nom", "+Attr"):
            return fst_pos
    return None


def filter_new_words(words, details, analyses):
    """Muiden kielten sanakirjoista tulleet uudet sanat otetaan mukaan vain, jos saamen analysaattori
    tuntee ne (karsii esim. dict-sme-smj:n luulajansaamenkieliset lemmat). Puuttuva sanaluokka
    päätellään analyysistä. Monisanaiset ilmaukset hyväksytään sellaisenaan."""
    result = {}
    dropped = {}
    for lemma, pos, subtype, sem_type, trans in words:
        info = details[(lemma, pos, subtype)]
        if info["new_from"] != "fin":
            if " " in lemma:
                pos = "MWE" if pos == UNKNOWN_POS else pos
            elif not analyses.get(lemma):
                dropped[info["new_from"]] = dropped.get(info["new_from"], 0) + 1
                continue
            elif pos == UNKNOWN_POS:
                # Vain taivutetun muodon analyysi (esim. diimmážii: diimmáš+A+Sg+Ill) = taipumaton sana
                pos = base_form_pos(analyses[lemma]) or "Adv"
        key = (lemma, pos, subtype)
        if key in result:  # sanaluokan päättely toi saman sanan kahdesti: yhdistetään
            old = result[key]
            for lang, text in trans.items():
                old[4][lang] = ", ".join(filter(None, [old[4].get(lang), text]))
            details[key]["meanings"] += info["meanings"]
            details[key]["reverse"] += info["reverse"]
            continue
        result[key] = (lemma, pos, subtype, sem_type, dict(trans))
        details[key] = info
    for lang, n in dropped.items():
        source = f"dict-{lang}" if lang.endswith("-sme") else f"dict-sme-{lang}"
        print(f"  {source}: {n} sanaa ohitettiin, koska saamen FST ei tunne niitä")
    return list(result.values())


def find_fst_prefixes(words, analyses):
    """Etsii analysaattorilla jokaiselle sanalle sen FST-etuliitteen, esim.
    mannat -> mannat+V+IV, Ánte -> Ánte+N+Prop+Sem/Mal, mun -> mun+Pron+Pers+Sg1."""
    prefixes = {}

    for lemma, pos, subtype, sem_type, _ in words:
        if pos == "MWE":
            continue
        candidates = []
        for analysis in analyses.get(lemma, []):
            prefix, tail = split_analysis(analysis)
            fst_pos = last_pos_tag(prefix)
            # Nominien välillä sallitaan sanaluokkaero (esim. galle: XML Num, FST Pron), mutta heikompana
            if fst_pos != pos and not (pos in NOMINALS and fst_pos in NOMINALS):
                continue
            # Hyväksytään vain perusmuodon analyysit (ei esim. omistusliitteellisiä)
            if pos == "V":
                ok = tail == "+Inf"
            elif pos in NOMINALS:
                ok = tail in ("+Sg+Nom", "+Pl+Nom", "+Nom", "+Attr")
            else:
                ok = tail == ""
            if not ok:
                continue
            tags = prefix.split("+")
            score = (
                0 if fst_pos == pos else 1,
                0 if not subtype or subtype in tags else 1,
                0 if not sem_type or f"Sem/{sem_type}" in tags else 1,
                prefix.count("#"),
                prefix.count("Der/"),
                0 if tail != "+Pl+Nom" else 1,
            )
            candidates.append((score, prefix))

        if candidates:
            best = min(c[0] for c in candidates)
            prefixes[(lemma, pos, subtype)] = list(dict.fromkeys(p for s, p in candidates if s == best))
        elif pos in NOMINALS or pos == "V":
            # Analysaattori ei tunne sanaa: kokeillaan silti suoraa muotoa
            extra = f"+{subtype}" if subtype and pos != "V" else ""
            prefixes[(lemma, pos, subtype)] = [f"{lemma}+{pos}{extra}"]
    return prefixes


KNOWN_ACC_FORMS = [("Sg+Acc", "+Sg+Acc+Known")]


def forms_for(pos, prefix):
    if pos == "V":
        return VERB_FORMS
    if pos == "A":
        return ADJECTIVE_FORMS
    if pos == "Pron" and any(p in prefix.split("+") for p in PERSONS):
        return PERSONAL_PRONOUN_FORMS
    if pos == "Pron" and any(p in prefix.split("+") for p in ("Interr", "Rel")):
        # mii: akkusatiivi máid / maid ja tunnetusta joukosta man (+Known, Oahpa: "Man don siđat?"); käyttäjä 2026-12-03
        return NUM_PRON_FORMS + KNOWN_ACC_FORMS
    if pos in ("Num", "Pron"):
        return NUM_PRON_FORMS
    if pos == "N":
        return NOMINAL_FORMS
    return []


def numberless_forms(pos, prefix):
    """Luvuton pronomini (goabbat = kumpikin: goabbat+Pron+Indef+Gen = goappat, guhtet = kukin): sijat ilman Sg/Pl-merkintää.
    Käytetään vain, jos lukumerkinnällä ei synny yhtään muotoa (käyttäjä 2026-11-30: goappat beale ei löytynyt)."""
    if pos == "Pron" and not any(p in prefix.split("+") for p in PERSONS):
        return PERSONAL_PRONOUN_FORMS
    return []


def paradigm_rows(lemma, pos, word_prefixes, generated):
    """Sanan taulukko [(tagi, muoto)] generaattorin tuloksista."""
    rows = []
    # Useasta analyysista vain ne, joiden muodoissa on itse hakusana: yhdyssanan alkuosan toinen tulkinta toi
    # vääriä muotoja (sarvvačuru: sarva + čuru -> sarvagačuru, sarvatčuru; kieliajo 2026-11-28, Divvunin
    # oikoluku hylkäsi). Jos mikään analyysi ei tuota hakusanaa, käytetään kaikkia kuten ennen.
    if len(word_prefixes) > 1:
        own = [pf for pf in word_prefixes
               if any(lemma in generated.get(pf + sx, []) for _, sx in forms_for(pos, pf))]
        if own:
            word_prefixes = own
    for prefix in word_prefixes:
        head = ""
        if "#" in prefix:
            last = prefix.rsplit("#", 1)[1].split("+")[0]
            if last and lemma.lower().endswith(last.lower()) and len(lemma) > len(last):
                head = lemma[:-len(last)].lower()
        fl = forms_for(pos, prefix)
        if not any(generated.get(prefix + sx) for _, sx in fl):
            fl = fl + numberless_forms(pos, prefix)
        for tag, suffix in fl:
            if "+ACR" in prefix.rsplit("#", 1)[-1] and tag not in ACRONYM_TAGS:
                continue
            for surf in generated.get(prefix + suffix, []):
                if surf in REJECTED_FORMS:
                    continue
                # Yhdyssanan alkuosa pysyy samana kuin hakusanassa: sarvva + čuru antoi myös sarvagačuru ja
                # sarvatčuru (alkuosan genetiivin muunnelmat; Divvunin oikoluku hylkäsi, kieliajo 2026-11-28)
                if head and not surf.lower().startswith(head):
                    continue
                if (tag, surf) not in rows:
                    rows.append((tag, surf))
    return rows


def add_gradation(cursor):
    """Päättelee astevaihtelun (GD/HD) jokaiselle sanalle ja muodolle, ks. gradation.py."""
    print("Päätellään astevaihtelu (GD/HD)...")
    cols = [r[1] for r in cursor.execute("PRAGMA table_info(dictionary)")]
    cols_dict_has_dial = "dial_same" in cols
    for col in ("gradation", "gd_cluster", "hd_cluster", "gradation_group", "gradation_row"):
        if col not in cols:
            cursor.execute(f"ALTER TABLE dictionary ADD COLUMN {col} TEXT")
    cols = [r[1] for r in cursor.execute("PRAGMA table_info(paradigms)")]
    if "grade" not in cols:
        cursor.execute("ALTER TABLE paradigms ADD COLUMN grade TEXT")

    forms = {}
    for rowid, word_id, tag, surface in cursor.execute("SELECT rowid, word_id, tag, surface FROM paradigms"):
        forms.setdefault(word_id, []).append((rowid, tag, surface))

    word_updates, form_updates = [], []
    # Yhdistetyillä kirjoitusasuilla (dialects.py) on kummankin omat asteet, joita ei voi päätellä yhdessä
    merged = cols_dict_has_dial and {r[0] for r in cursor.execute("SELECT id FROM dictionary WHERE dial_same IS NOT NULL")}
    for word_id, lemma in cursor.execute("SELECT id, sme_lemma FROM dictionary").fetchall():
        rows = forms.get(word_id)
        if not rows or (merged and word_id in merged):
            continue
        info, grades = gradation.analyse(lemma, [(tag, surf) for _, tag, surf in rows])
        info = info or {}
        word_updates.append((info.get("summary"), info.get("strong"), info.get("weak"),
                             info.get("group"), info.get("row"), word_id))
        for rowid, tag, surf in rows:
            grade = grades.get((tag, surf))
            form_updates.append((grade[0] if grade else None, rowid))

    cursor.executemany(
        "UPDATE dictionary SET gradation = ?, gd_cluster = ?, hd_cluster = ?, gradation_group = ?, gradation_row = ? WHERE id = ?",
        word_updates
    )
    cursor.executemany("UPDATE paradigms SET grade = ? WHERE rowid = ?", form_updates)
    print(f"  astevaihtelu tunnistettiin {sum(1 for u in word_updates if u[0])} sanalle")


def main():
    for path in (GENERATOR, ANALYSER):
        if not os.path.exists(path):
            print(f"FST-tiedostoa ei löydy: {path}")
            return

    words_list, details = parse_xml_dictionaries()
    words_list = apply_corrections(words_list, details)
    print(f"Löytyi yhteensä {len(words_list)} uniikkia sanaa XML-tiedostoista.")
    if not words_list:
        return

    print("Analysoidaan perusmuodot FST-analysaattorilla...")
    analyses = run_hfst_lookup(ANALYSER, [w[0] for w in words_list])
    words_list = filter_new_words(words_list, details, analyses)
    print(f"Mukaan otetaan {len(words_list)} sanaa.")
    prefixes = find_fst_prefixes(words_list, analyses)

    print("Ajetaan FST-generointi...")
    queries = []
    for lemma, pos, subtype, _, _ in words_list:
        for prefix in prefixes.get((lemma, pos, subtype), []):
            for _, suffix in forms_for(pos, prefix) + numberless_forms(pos, prefix):
                queries.append(prefix + suffix)
    print(f"  {len(queries)} generointikyselyä, {WORKERS} rinnakkaista prosessia")
    generated = run_hfst_lookup(GENERATOR, queries)

    # Uusi tietokanta kirjoitetaan ensin väliaikaiseen tiedostoon, joka korvaa satni.db:n vasta valmiina:
    # keskeytynyt ajo (esim. muisti loppuu) ei jätä sovellusta ilman tietokantaa
    tmp_db = DB_FILE + ".uusi"
    if os.path.exists(tmp_db):
        os.remove(tmp_db)
    conn = sqlite3.connect(tmp_db)
    cursor = conn.cursor()

    cursor.execute('''
        CREATE TABLE dictionary (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sme_lemma TEXT,
            pos TEXT,
            subtype TEXT,
            fst_tags TEXT,
            finnish_translation TEXT,
            nob_translation TEXT,
            eng_translation TEXT,
            smn_translation TEXT,
            smj_translation TEXT,
            sma_translation TEXT,
            spa_translation TEXT,
            freq INTEGER,
            notes TEXT
        )
    ''')
    # Merkitysryhmät (<mg>) ja niiden esimerkkilauseet (<xg>) kielittäin; nr juoksee kielen sisällä
    cursor.execute('''
        CREATE TABLE meanings (
            word_id INTEGER,
            lang TEXT,
            nr INTEGER,
            translations TEXT,
            explanations TEXT,
            restrictions TEXT,
            labels TEXT,
            geo TEXT,
            FOREIGN KEY(word_id) REFERENCES dictionary(id)
        )
    ''')
    cursor.execute('''
        CREATE TABLE examples (
            word_id INTEGER,
            lang TEXT,
            meaning_nr INTEGER,
            sme TEXT,
            translation TEXT,
            source TEXT,
            FOREIGN KEY(word_id) REFERENCES dictionary(id)
        )
    ''')
    # Käänteisten sanakirjojen hakusanat: nr 0 = sanakirjan ensisijainen saamennos hakusanalle
    cursor.execute('''
        CREATE TABLE reverse_index (
            word_id INTEGER,
            lang TEXT,
            headword TEXT,
            nr INTEGER,
            FOREIGN KEY(word_id) REFERENCES dictionary(id)
        )
    ''')
    cursor.execute('''
        CREATE TABLE paradigms (
            word_id INTEGER,
            tag TEXT,
            surface TEXT,
            grade TEXT,
            FOREIGN KEY(word_id) REFERENCES dictionary(id)
        )
    ''')

    # Esimerkkilauseiden varmat kirjoitusvirheet (esimerkkikorjaukset.tsv, kieliajo 2026-11-28)
    example_fixes = []
    if os.path.exists(os.path.join(SCRIPT_DIR, "esimerkkikorjaukset.tsv")):
        for line in open(os.path.join(SCRIPT_DIR, "esimerkkikorjaukset.tsv"), encoding="utf-8"):
            c = line.rstrip("\n").split("\t")
            if not line.startswith("#") and len(c) == 4: example_fixes.append(c)
    swapped = {(l, t) for f, l, t, _ in example_fixes if f == "vaihda"}
    dropped = {(l, t) for f, l, t, _ in example_fixes if f == "pois"}

    def fix_examples(lang, examples):
        """Vaihtuneet kielet oikein päin ja vieraskieliset esimerkit pois (esimerkkikorjaukset.tsv), välilyönti pisteen edestä pois."""
        for sme, t, src in examples:
            if (lang, sme) in dropped:
                continue
            if (lang, sme) in swapped:
                sme, t = t, sme
            yield fix_example("sme", lang, re.sub(r"\s+\.$", ".", sme or "")), fix_example("tr", lang, t), src

    def fix_example(field, lang, text):
        for f, l, wrong, right in example_fixes:
            if f != field or l not in (lang, "*") or not text or wrong not in text:
                continue
            # Saamen teksti: vain kokonainen sana (ommoš -> olmmoš ei osu toiseen sanaan); "*" = kaikki kielet
            text = re.sub(rf"(?<!\w){re.escape(wrong)}(?!\w)", right, text) if l == "*" else text.replace(wrong, right)
        return text

    print("Tallennetaan sanat ja taivutusmuodot tietokantaan...")
    stats = {}
    for lemma, pos, subtype, _, trans in sorted(words_list):
        word_prefixes = prefixes.get((lemma, pos, subtype), [])
        info = details.get((lemma, pos, subtype), {})
        cursor.execute(
            "INSERT INTO dictionary (sme_lemma, pos, subtype, fst_tags, " +
            ", ".join(TRANSLATION_COLUMNS.values()) + ", freq, notes) VALUES (?, ?, ?, ?, " +
            "?, " * len(TRANSLATION_COLUMNS) + "?, ?)",
            (lemma, pos, subtype, " | ".join(word_prefixes), *(trans.get(l, "") for l in TRANSLATION_COLUMNS),
             info.get("freq"), "; ".join(info.get("notes", [])))
        )
        w_id = cursor.lastrowid

        numbers = {}
        for meaning in info.get("meanings", []):
            lang = meaning["lang"]
            nr = numbers[lang] = numbers.get(lang, 0) + 1
            cursor.execute(
                "INSERT INTO meanings (word_id, lang, nr, translations, explanations, restrictions, labels, geo) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                (w_id, lang, nr, ", ".join(meaning["translations"]), ", ".join(meaning["explanations"]),
                 "; ".join(meaning["restrictions"]), ", ".join(meaning["labels"]), ",".join(meaning["geo"]))
            )
            cursor.executemany(
                "INSERT INTO examples (word_id, lang, meaning_nr, sme, translation, source) VALUES (?, ?, ?, ?, ?, ?)",
                [(w_id, lang, nr, sme, t, src) for sme, t, src in fix_examples(lang, meaning["examples"])]
            )

        cursor.executemany(
            "INSERT INTO reverse_index (word_id, lang, headword, nr) VALUES (?, ?, ?, ?)",
            [(w_id, lang, head, nr) for lang, head, nr in dict.fromkeys(info.get("reverse", []))]
        )

        rows = paradigm_rows(lemma, pos, word_prefixes, generated)
        cursor.executemany(
            "INSERT INTO paradigms (word_id, tag, surface) VALUES (?, ?, ?)",
            [(w_id, tag, surf) for tag, surf in rows]
        )

        s = stats.setdefault(pos, [0, 0])
        s[0] += 1
        if rows:
            s[1] += 1

    # Käyttäjän vahvistamat yhdyssanat, joita generaattori ei taivuta: taulukko viimeisen osan mukaan (omat_sanat.py)
    omat_sanat.add_paradigms(cursor)
    uudet_lajit.add_paradigms(cursor)
    add_gradation(cursor)
    dialects.apply(cursor)
    # Sijoissa taipumattomat (ollu, olu): GiellaLT:n adjektiivitaivutus pois (taipumattomat.tsv, käyttäjä 2026-12-01)
    taipumattomat.apply(cursor)
    # Luokka vasta kirjoitusasujen yhdistämisen jälkeen, kuten --vain-taivutusluokka-ajossa: yhdistetyn sanan
    # taulukossa ovat molempien asujen muodot (oambealle ja oarpmealle), ja luokka näytetään vain, jos ne sopivat
    inflection_class.apply(cursor)
    semantics.apply(cursor)
    # GiellaLT dict-sme (saamenkieliset määritelmät) ei enää mukana 06.12. alkaen: keskeneräinen ja tarkistamaton, Giellatekno
    # pyysi poistamaan (lisenssimerkintä virheellinen). sme_definitions.py poistettu 07.12. (git-historiassa).
    cursor.execute("DROP TABLE IF EXISTS sme_definitions")
    sikor_freq.apply(cursor)
    algu_related.apply(cursor)
    kartverket_names.apply(cursor)
    nob_forms.add_nob_forms(cursor)
    eng_forms.add_eng_forms(cursor)
    auta_vastaukset.apply(cursor)  # Auta käännöksissä -vastaukset (2026-12-05), ennen suomen muotoja
    # Termikorjaukset ennen suomen muotoja: muuten fin_forms taivuttaa lapinpuvun eikä saamenpukua (12.12. tarkistus)
    termikorjaukset.apply(cursor)  # Lapp -> Sámi (käyttäjätesti 2026-11-30)
    suomikorjaukset.apply(cursor)  # ovddidanbargu yhteistyö -> kehittämistyö (27.12.), ennen suomen muotoja
    samannimiset.apply(cursor)  # vuovdi metsä / myyjä: käännös oikealle samannimiselle (27.12.)
    fin_forms.add_fin_forms(cursor)
    sme_passive.apply(cursor)
    sme_extra.apply(cursor)
    sme_variant.apply(cursor)
    sme_dominant.apply(cursor)

    dedupe.apply(cursor)  # toistuvat käännökset, merkitykset, esimerkit ja käänteishakemiston rivit (kieliajo 2026-11-28)
    print("Luodaan tietokantaan indeksit...")
    cursor.execute("CREATE INDEX idx_lemma ON dictionary(sme_lemma COLLATE NOCASE);")
    cursor.execute("CREATE INDEX idx_trans ON dictionary(finnish_translation);")
    cursor.execute("CREATE INDEX idx_paradigms_word_id ON paradigms(word_id);")
    cursor.execute("CREATE INDEX idx_meanings_word_id ON meanings(word_id);")
    cursor.execute("CREATE INDEX idx_examples_word_id ON examples(word_id);")
    cursor.execute("CREATE INDEX idx_reverse_headword ON reverse_index(headword COLLATE NOCASE);")
    cursor.execute("CREATE INDEX idx_paradigms_surface ON paradigms(surface COLLATE NOCASE);")

    conn.commit()
    conn.execute("VACUUM;")
    conn.close()
    # Edellinen tietokanta talteen: omistusliitedata (satni-px.db) on sanan tunnisteella, ja uusi hakusana siirtää
    # tunnisteita (05.12.: dassá go siirsi 59 330 sanaa). Numeroi px uudelleen: python3 px_remap.py satni.db.edellinen satni.db web/data/satni-px.db.gz
    if os.path.exists(DB_FILE):
        shutil.copy(DB_FILE, DB_FILE + ".edellinen")
    os.replace(tmp_db, DB_FILE)

    print("\nSanaluokka      sanoja   joilla taivutusmuotoja")
    for pos, (total, with_forms) in sorted(stats.items(), key=lambda x: -x[1][0]):
        print(f"  {pos:12} {total:8} {with_forms:10}")
    print("Valmista! Tietokanta luotu onnistuneesti.")


if __name__ == "__main__":
    if "--vain-astevaihtelu" in sys.argv:
        # Päivittää vain astevaihtelutiedot olemassa olevaan tietokantaan (nopea, ei FST-ajoa)
        conn = sqlite3.connect(DB_FILE)
        add_gradation(conn.cursor())
        conn.commit()
        conn.close()
    elif "--vain-taivutusluokka" in sys.argv:
        # Päivittää vain taivutusluokat olemassa olevaan tietokantaan (nopea, ei FST-ajoa)
        conn = sqlite3.connect(DB_FILE)
        inflection_class.apply(conn.cursor())
        conn.commit()
        conn.close()
    elif "--vain-ihmiset" in sys.argv:
        # Päivittää vain ihmistä tarkoittavien substantiivien merkinnän (semantics.py; nopea, ei FST-ajoa)
        conn = sqlite3.connect(DB_FILE)
        semantics.apply(conn.cursor())
        conn.commit()
        conn.close()
    elif "--vain-maaritelmat" in sys.argv:
        # Saamenkieliset määritelmät (dict-sme) poistettu 06.12.: taulu pois, jos se on vielä tietokannassa
        conn = sqlite3.connect(DB_FILE)
        conn.execute("DROP TABLE IF EXISTS sme_definitions")
        conn.commit()
        conn.close()
    elif "--vain-sikor" in sys.argv:
        # korpusfrekvenssit puuttuville (sikor_freq.py, SIKOR CC BY 3.0; nopea, ei FST-ajoa)
        conn = sqlite3.connect(DB_FILE)
        sikor_freq.apply(conn.cursor())
        conn.commit()
        conn.close()
    elif "--vain-algu" in sys.argv:
        # sukulaissanat muissa saamen kielissä (algu_related.py, Álgu CC BY 4.0; ~30 s, ei FST-ajoa)
        conn = sqlite3.connect(DB_FILE)
        algu_related.apply(conn.cursor())
        conn.commit()
        conn.close()
    elif "--vain-paikannimet" in sys.argv:
        # Norjan saamenkieliset paikannimet (kartverket_names.py, Kartverket CC BY 4.0; ~80 s)
        conn = sqlite3.connect(DB_FILE)
        kartverket_names.apply(conn.cursor())
        conn.commit()
        conn.close()
    elif "--vain-suoman" in sys.argv:
        # Päivittää vain itä- ja länsisaamen merkinnät olemassa olevaan tietokantaan (nopea, ei FST-ajoa)
        conn = sqlite3.connect(DB_FILE)
        dialects.apply(conn.cursor())
        conn.commit()
        conn.close()
    else:
        main()
