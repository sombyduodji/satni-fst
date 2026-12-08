"""Ruoka (käyttäjä 2026-12-05, 1.4.0): ruoka-aineet kaupan osastojen mukaan omana Sanastot-ryhmänään, rakenne kuten koti.py.

Vain varmat sanat: jokainen saamen sana on sanakirjassa (satni.db) tällä suomen ja norjan merkityksellä, Divvunin oikoluku
hyväksyy sen, ja sana esiintyy SIKOR-korpuksessa. Sanakirjakysely 05.12.: noin 44 varmaa, 24 epävarmaa, 7 puuttuu.
Pois merkitysansojen takia: kurkku (čotta = kurkku kaulassa), sipuli (lávki = askel), kinkku (čoarbbealli = reisi, lonkka).
Hedelmät ja vihannekset ovat Marjat, hedelmät ja kasvikset -sanastossa (siirretty Ruoka-ryhmään). Kaupassa-sanasto
(arki.py) jää ennalleen toistaiseksi (käyttäjä: mietitään myöhemmin).
"""

# Lista: (id, kuvake, otsikko fi/nb/en, osiot [(fi, nb, en, [(saame, sanaluokka, suomi, norja, englanti)])])
LISTS = [
 ("maito", "milk", ("Maito ja munat", "Melk og egg", "Milk and eggs"), [
   ("Maitotuotteet", "Meieriprodukter", "Dairy", [
     ("mielki", "N", "maito", "melk", "milk"), ("lákca", "N", "kerma", "fløte", "cream"), ("vuodja", "N", "voi", "smør", "butter"),
     ("vuostá", "N", "juusto", "ost", "cheese"), ("bipmi", "N", "piimä", "surmelk", "buttermilk"),
     ("margariidna", "N", "margariini", "margarin", "margarine"), ("monni", "N", "muna", "egg", "egg")]),
 ]),
 ("leipa", "bread", ("Leipä ja vilja", "Brød og korn", "Bread and grain"), [
   ("Leipä", "Brød", "Bread", [
     ("láibi", "N", "leipä", "brød", "bread"), ("garraláibi", "N", "näkkileipä", "knekkebrød", "crispbread"),
     ("hillagáhkku", "N", "rieska", "hellekake", "flatbread"), ("gáhkku", "N", "kakku", "kake", "cake"), ("keaksa", "N", "keksi", "kjeks", "biscuit")]),
   ("Vilja", "Korn", "Grain", [
     ("jáffu", "N", "jauho", "mel", "flour"), ("buvru", "N", "puuro", "grøt", "porridge"), ("risen", "N", "riisi", "ris", "rice")]),
 ]),
 ("liha", "fish", ("Liha ja kala", "Kjøtt og fisk", "Meat and fish"), [
   ("Liha", "Kjøtt", "Meat", [
     ("biergu", "N", "liha", "kjøtt", "meat"), ("bohccobiergu", "N", "poronliha", "reinkjøtt", "reindeer meat"),
     ("spiinnebiergu", "N", "sianliha", "svinekjøtt", "pork"), ("vuonccis", "N", "kana", "høne", "chicken"),
     ("márfi", "N", "makkara", "pølse", "sausage"), ("biergodáigi", "N", "jauheliha", "kjøttdeig", "minced meat")]),
   ("Kala", "Fisk", "Fish", [
     ("guolli", "N", "kala", "fisk", "fish"), ("luossa", "N", "lohi", "laks", "salmon"), ("čuovža", "N", "siika", "sik", "whitefish")]),
 ]),
 ("kuivat", "jar", ("Kuivat tuotteet", "Tørrvarer", "Dry goods"), [
   ("Mausteet ja makea", "Krydder og søtt", "Seasoning and sweets", [
     ("sohkar", "N", "sokeri", "sukker", "sugar"), ("sálti", "N", "suola", "salt", "salt"), ("bihppor", "N", "pippuri", "pepper", "pepper"),
     ("olju", "N", "öljy", "olje", "oil"), ("honnet", "N", "hunaja", "honning", "honey"), ("muorjemeastu", "N", "hillo", "syltetøy", "jam"),
     ("šuhkoláda", "N", "suklaa", "sjokolade", "chocolate"), ("njálggus", "N", "karkki", "slikkeri", "sweets")]),
   ("Kahvi ja tee", "Kaffe og te", "Coffee and tea", [
     ("gáffe", "N", "kahvi", "kaffe", "coffee"), ("deadja", "N", "tee", "te", "tea"), ("kakáo", "N", "kaakao", "kakao", "cocoa")]),
 ]),
 ("juomat", "bottle", ("Juomat ja valmisruoka", "Drikke og ferdigmat", "Drinks and ready meals"), [
   ("Juomat", "Drikke", "Drinks", [
     ("čáhci", "N", "vesi", "vann", "water"), ("sákta", "N", "mehu", "saft", "juice"), ("vuola", "N", "olut", "øl", "beer")]),
   ("Valmisruoka", "Ferdigmat", "Ready meals", [
     ("biebmu", "N", "ruoka", "mat", "food"), ("mális", "N", "keitto", "suppe", "soup"), ("vuodjaláibi", "N", "voileipä", "smørbrød", "sandwich"),
     ("pizza", "N", "pizza", "pizza", "pizza")]),
 ]),
]

HINTS = {}
EX = {}


def words(lst):
    return [w for sec in lst[3] for w in sec[3]]


if __name__ == "__main__":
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
