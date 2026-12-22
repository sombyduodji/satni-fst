"""Koulu (käyttäjä 2026-12-15): koulusanastot omana Sanastot-ryhmänään, rakenne kuten koti.py.

Vain varmat sanat: jokainen saamen sana on sanakirjassa (satni.db) tällä suomen ja norjan merkityksellä ja Divvunin
oikoluku hyväksyy sen. Suomi ja norja sanakirjasta; englanti kirjoitettu käsin sanakirjan suomen- ja norjankielisten
vastineiden mukaan (kuten sanastot_en.py), kun sanakirjassa ei ole englantia.
Pois jätetyt: kynä (saamen sanaa ei löytynyt), kumi (gumme = kondomi sanakirjassa), dávval (taulu; vain suomi),
reppu ja eväs (ei sanakirjassa). Välitunti = boddu (tauko).
"""

LISTS = [
 ("koulu", "school", ("Koulussa", "På skolen", "At school"), [
   ("Ihmiset", "Folk", "People", [
     ("oahpaheaddji", "N", "opettaja", "lærer", "teacher"),
     ("oahppi", "N", "oppilas", "elev", "pupil"),
     ("skuvlamánná", "N", "koululapsi", "skolebarn", "schoolchild"),
     ("rektor", "N", "rehtori", "rektor", "head teacher")]),
   ("Paikat", "Steder", "Places", [
     ("skuvla", "N", "koulu", "skole", "school"),
     ("luohkká", "N", "luokka", "klasse", "class"),
     ("luohkkálatnja", "N", "luokkahuone", "klasserom", "classroom"),
     ("boradanbáiki", "N", "ruokala", "spisested", "dining hall"),
     ("mánáidgárdi", "N", "lastentarha", "barnehage", "kindergarten"),
     ("vuođđoskuvla", "N", "peruskoulu", "grunnskole", "primary school"),
     ("joatkkaskuvla", "N", "lukio", "videregående skole", "upper secondary school"),
     ("allaskuvla", "N", "korkeakoulu", "høgskole", "university college"),
     ("sámeskuvla", "N", "saamelaiskoulu", "sameskole", "Sámi school")]),
 ]),
 ("koulupaiva", "clock", ("Koulupäivä", "Skoledagen", "The school day"), [
   ("Koulupäivä", "Skoledagen", "The school day", [
     ("skuvlabeaivi", "N", "koulupäivä", "skoledag", "school day"),
     ("skuvlamátki", "N", "koulumatka", "skoletur", "way to school"),
     ("skuvlabusse", "N", "koulubussi", "skolebuss", "school bus"),
     ("diibmu", "N", "tunti", "time", "lesson"),
     ("boddu", "N", "tauko, välitunti", "pause", "break"),
     ("ruovttubargu", "N", "läksy", "hjemmelekse", "homework"),
     ("eksámen", "N", "tentti", "eksamen", "exam"),
     ("duođaštus", "N", "todistus", "attest", "school report")]),
   ("Lomat", "Ferier", "Holidays", [
     ("luopmu", "N", "loma", "ferie", "holiday"),
     ("geasseluopmu", "N", "kesäloma", "sommerferie", "summer holiday"),
     ("skuvlajahki", "N", "kouluvuosi", "skoleår", "school year")]),
   ("Aineet", "Fag", "Subjects", [
     ("matematihkka", "N", "matematiikka", "matematikk", "mathematics"),
     ("giella", "N", "kieli", "språk", "language"),
     ("sámegiella", "N", "saamen kieli", "samisk", "Sámi language")]),
 ]),
 ("koulutavarat", "book", ("Koulutavarat", "Skolesaker", "School things"), [
   ("Kirjat ja kynät", "Bøker og blyanter", "Books and pencils", [
     ("girji", "N", "kirja", "bok", "book"),
     ("skuvlagirji", "N", "koulukirja", "skolebok", "schoolbook"),
     ("sátnegirji", "N", "sanakirja", "ordbok", "dictionary"),
     ("gihpa", "N", "vihko", "hefte", "exercise book"),
     ("bliánta", "N", "lyijykynä", "blyant", "pencil"),
     ("bustávva", "N", "kirjain", "bokstav", "letter")]),
   ("Luokassa", "I klasserommet", "In the classroom", [
     ("beavdi", "N", "pöytä", "bord", "table"),
     ("stuollu", "N", "tuoli", "stol", "chair"),
     ("dihtor", "N", "tietokone", "datamaskin", "computer"),
     ("kárta", "N", "kartta", "kart", "map"),
     ("govva", "N", "kuva", "bilde", "picture")]),
   ("Kysymys ja vastaus", "Spørsmål og svar", "Question and answer", [
     ("gažaldat", "N", "kysymys", "spørsmål", "question"),
     ("vástádus", "N", "vastaus", "svar", "answer")]),
 ]),
 ("kouluverbit", "pointer", ("Koulussa tehdään", "Det gjør vi på skolen", "Things we do at school"), [
   ("Lukea ja kirjoittaa", "Lese og skrive", "Reading and writing", [
     ("lohkat", "V", "lukea", "lese", "read"),
     ("čállit", "V", "kirjoittaa", "skrive", "write"),
     ("rehkenastit", "V", "laskea", "regne", "count, do sums"),
     ("sárgut", "V", "piirtää", "tegne", "draw"),
     ("ivdnet", "V", "värittää", "fargelegge", "colour")]),
   ("Oppia ja opettaa", "Lære og undervise", "Learning and teaching", [
     ("oahppat", "V", "oppia", "lære", "learn"),
     ("oahpahit", "V", "opettaa", "undervise", "teach"),
     ("jearrat", "V", "kysyä", "spørre", "ask"),
     ("vástidit", "V", "vastata", "svare", "answer"),
     ("čilget", "V", "selittää", "forklare", "explain"),
     ("ipmirdit", "V", "ymmärtää", "forstå", "understand"),
     ("muitit", "V", "muistaa", "huske", "remember"),
     ("vajálduhttit", "V", "unohtaa", "glemme", "forget")]),
 ]),
]

EXTRA = {}
NB_OMA = set()
HINTS = {}
EX = {}
NO_DRILL = set()


def words(lst):
    return [w for sec in lst[3] for w in sec[3]]


if __name__ == "__main__":
    import sqlite3, libvoikko, os, re, collections
    c = sqlite3.connect("file:" + os.path.join(os.path.dirname(os.path.abspath(__file__)), "satni.db") + "?mode=ro", uri=True)
    v = libvoikko.Voikko("se")
    seen, fis = set(), collections.Counter()
    for lst in LISTS:
        for sme, pos, fi, nb, en in words(lst):
            if sme in seen:
                print("KAHDESTI", sme)
            seen.add(sme)
            fis[fi.lower()] += 1
            r = c.execute("SELECT id FROM dictionary WHERE sme_lemma = ?", (sme,)).fetchone()
            bad = [w for w in re.findall(r"[\wáčđŋšŧžÁČĐŊŠŦŽ]+", sme) if not v.spell(w)]
            if not r or bad:
                print("TARKISTA", lst[0], sme, "| ei sanakirjassa" if not r else "", "| oikoluku:", " ".join(bad))
    print("sama suomennos useammalla:", [k for k, n in fis.items() if n > 1])
    print("sanoja", sum(len(words(l)) for l in LISTS))
