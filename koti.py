"""Koti (käyttäjä 2026-12-05, 1.4.0): kodin sanastot, rakenne kuten arki.py ja kasvit.py.

Vain varmat sanat (käyttäjä: "only certain words"): jokainen saamen sana on sanakirjassa (satni.db) tällä suomen ja
norjan merkityksellä, Divvunin oikoluku hyväksyy sen, ja sana esiintyy SIKOR-korpuksessa tai rinnakkaisteksteissä.
Sanakirjakysely tehty 05.12.; Epävarmat ja puuttuvat (kodinkoneet ym.) odottavat
äidinkielisen puhujan vastauksia; vahvistetut lisätään myöhemmin.
giehtatelefovdna = kännykkä: suomi rinnakkaisteksteistä (Sámediggi: kännykkä / mobiltelefon -> giehtatelefovdna),
lisätty auta_vastaukset.tsv:hen. Odottavat norjaa: televišuvdna, jiekŋaskáhppe (sanakirjassa ei norjannosta).
Ruokailuvälineet (veitsi, haarukka, lusikka, kuppi, lasi, lautanen) ovat jo Syöminen ja juominen -sanastossa.
"""

# Lista: (id, kuvake, otsikko fi/nb/en, osiot [(fi, nb, en, [(saame, sanaluokka, suomi, norja, englanti)])])
LISTS = [
 ("talo", "house", ("Talo ja huoneet", "Hus og rom", "House and rooms"), [
   ("Talo", "Huset", "The house", [
     ("viessu", "N", "talo", "hus", "house"), ("ruoktu", "N", "koti", "hjem", "home"), ("uksa", "N", "ovi", "dør", "door"),
     ("láse", "N", "ikkuna", "vindusrute", "window"), ("láhtti", "N", "lattia", "golv", "floor"), ("seaidni", "N", "seinä", "vegg", "wall"),
     ("dáhkki", "N", "katto", "tak", "roof"), ("boardda", "N", "portaat", "trapp", "stairs"), ("geallir", "N", "kellari", "kjeller", "cellar"),
     ("šillju", "N", "piha", "gårdsplass", "yard"), ("áidi", "N", "aita", "gjerde", "fence")]),
   ("Huoneet", "Rom", "Rooms", [
     ("latnja", "N", "huone", "rom", "room"), ("gievkkan", "N", "keittiö", "kjøkken", "kitchen"),
     ("oađđenlatnja", "N", "makuuhuone", "soverom", "bedroom"), ("orrunlatnja", "N", "olohuone", "stue", "living room"),
     ("basadanlatnja", "N", "kylpyhuone", "bad", "bathroom"), ("sávdni", "N", "sauna", "badstue", "sauna"),
     ("feaskkir", "N", "eteinen", "gang", "hall")]),
 ]),
 ("huonekalut", "sofa", ("Huonekalut", "Møbler", "Furniture"), [
   ("Istua ja nukkua", "Sitte og sove", "Sitting and sleeping", [
     ("stuollu", "N", "tuoli", "stol", "chair"), ("soffá", "N", "sohva", "sofa", "sofa"), ("beaŋka", "N", "penkki", "benk", "bench"),
     ("seaŋga", "N", "sänky", "seng", "bed"), ("govččas", "N", "peitto", "dyne", "duvet"), ("geaŧŧu", "N", "kehto", "vogge", "cradle")]),
   ("Pöydät ja kaapit", "Bord og skap", "Tables and cupboards", [
     ("beavdi", "N", "pöytä", "bord", "table"), ("skábe", "N", "kaappi", "skap", "cupboard"), ("hildu", "N", "hylly", "hylle", "shelf"),
     ("girjehildu", "N", "kirjahylly", "bokhylle", "bookshelf")]),
   ("Huoneessa", "I rommet", "In the room", [
     ("lámpá", "N", "lamppu", "lampe", "lamp"), ("speajal", "N", "peili", "speil", "mirror"), ("láseliidni", "N", "verho", "gardin", "curtain")]),
 ]),
 ("keittio", "pot", ("Keittiö", "Kjøkken", "Kitchen"), [
   ("Keittiössä", "På kjøkkenet", "In the kitchen", [
     ("omman", "N", "uuni", "stekeovn", "oven"), ("bánno", "N", "pannu", "steikepanne", "frying pan"),
     ("málesruitu", "N", "kattila", "middagsgryte", "pot"), ("lihtti", "N", "astia", "beholder", "container"),
     ("lohkki", "N", "kansi", "lokk", "lid"), ("bohtal", "N", "pullo", "flaske", "bottle"), ("mugga", "N", "muki", "mugge", "mug")]),
 ]),
 ("sahko", "plug", ("Sähkö ja laitteet", "Strøm og apparater", "Electricity and devices"), [
   ("Laitteet", "Apparater", "Devices", [
     ("elrávdnji", "N", "sähkö", "strøm", "electricity"), ("bassaladdanmašiidna", "N", "pesukone", "vaskemaskin", "washing machine"),
     ("telefovdna", "N", "puhelin", "telefon", "telephone"), ("giehtatelefovdna", "N", "kännykkä", "mobiltelefon", "mobile phone"),
     ("dihtor", "N", "tietokone", "datamaskin", "computer"), ("boallobeavdi", "N", "näppäimistö", "tastatur", "keyboard"),
     ("rádio", "N", "radio", "radio", "radio")]),
 ]),
 ("kylpyhuone", "drop", ("Kylpyhuone ja siivous", "Bad og rengjøring", "Bathroom and cleaning"), [
   ("Peseytyminen", "Å vaske seg", "Washing", [
     ("sáibu", "N", "saippua", "såpe", "soap"), ("šámpu", "N", "shampoo", "sjampo", "shampoo"), ("sihkaldat", "N", "pyyhe", "håndkle", "towel"),
     ("bátnegusta", "N", "hammasharja", "tannbørste", "toothbrush"), ("čohkun", "N", "kampa", "kam", "comb"), ("hivsset", "N", "vessa", "toalett", "toilet")]),
   ("Siivous", "Rengjøring", "Cleaning", [
     ("suohpal", "N", "luuta", "sopelime", "broom"), ("ruskalihtti", "N", "roskakori", "søppelkurv", "wastebasket")]),
 ]),
 ("tyokalut", "tool", ("Työkalut", "Verktøy", "Tools"), [
   ("Työkalut", "Verktøy", "Tools", [
     ("sahá", "N", "saha", "sag", "saw"), ("ákšu", "N", "kirves", "øks", "axe"), ("spiikkár", "N", "naula", "spiker", "nail"),
     ("skruva", "N", "ruuvi", "skrue", "screw"), ("basttat", "N", "pihdit", "tang", "pliers"), ("skárrit", "N", "sakset", "saks", "scissors"),
     ("goaivu", "N", "lapio", "spade", "spade"), ("liibma", "N", "liima", "lim", "glue")]),
 ]),
]

HINTS = {"talo": ("láse = ikkuna (sama sana myös: lasi)", "láse = vindusrute (samme ord også: glass)", "láse = window (the same word also: glass)")}

EX = {}


def words(lst):
    return [w for sec in lst[3] for w in sec[3]]


if __name__ == "__main__":
    # Tarkistus kuten arki.py: sana sanakirjassa tällä sanaluokalla ja merkityksellä, oikoluku hyväksyy
    import sqlite3, libvoikko, os, re
    c = sqlite3.connect("file:" + os.path.join(os.path.dirname(os.path.abspath(__file__)), "satni.db") + "?mode=ro", uri=True)
    v = libvoikko.Voikko("se")
    bad, seen = 0, set()
    for lst in LISTS:
        for sme, pos, fi, nb, en in words(lst):
            if sme in seen:
                bad += 1; print("KAHDESTI", sme)
            seen.add(sme)
            r = c.execute("SELECT finnish_translation, nob_translation FROM dictionary WHERE sme_lemma = ? AND pos = ?", (sme, pos)).fetchone()
            fis = [x.strip().lower() for x in re.split(r"[,;]", (r or ("", ""))[0] or "")]
            nbs = [x.strip().lower() for x in re.split(r"[,;]", (r or ("", ""))[1] or "")]
            ok = r and fi.lower() in fis and nb.lower() in nbs and v.spell(sme)
            if not ok:
                bad += 1
                print("TARKISTA", lst[0], sme, pos, fi, nb, r)
    print("sanoja", sum(len(words(l)) for l in LISTS), "tarkistettavia", bad)
