"""Porot ja poronhoito (käyttäjä 2026-12-15): Porot-sanaston laajennus omaksi Sanastot-ryhmäkseen, rakenne kuten koti.py.

Vain varmat sanat: jokainen saamen sana on sanakirjassa (satni.db) tällä suomen ja norjan merkityksellä ja Divvunin
oikoluku hyväksyy sen. Suomi ja norja sanakirjasta (lyhennetty ensimmäiseen sopivaan merkitykseen); englanti kirjoitettu
käsin sanakirjan suomen- ja norjankielisten vastineiden mukaan (kuten sanastot_en.py), kun sanakirjassa ei ole englantia.
Pois jätetyt (ei suomea tai norjaa sanakirjassa): rátkin, ráidoheargi, boazomearka, gárddástallat sekä useimmat sarvien
muotoa ja turkin väriä kuvaavat sanat (vain suomi tai englanti). Ryhmän nimi: poronhoito/reindrift ovat vakiintuneet
nimet (Paliskuntain yhdistys, Sámediggin reindriftsfaget); ryhmässä myös perussanat, siksi "Porot ja poronhoito".
Porot-perussanasto (11 sanaa) pysyy sanastot.py:ssä ennallaan.
"""

# Lista: (id, kuvake, otsikko fi/nb/en, osiot [(fi, nb, en, [(saame, sanaluokka, suomi, norja, englanti)])])
LISTS = [
 ("poronimet", "deer", ("Porojen nimityksiä", "Navn på rein", "Names for reindeer"), [
   ("Käyttö ja luonne", "Bruk og lynne", "Use and nature", [
     ("vuoján", "N", "ajoporo", "kjørerein", "driving reindeer"),
     ("spáillit", "N", "pailakka", "utemmet kastrert rein", "untamed castrated bull"),
     ("stáinnat", "N", "ikimaho vaadin", "simle som ikke får kalv", "doe that never calves"),
     ("njuovvanboazu", "N", "teurasporo", "slakterein", "reindeer for slaughter"),
     ("niesteboazu", "N", "eväsporo", "nisterein", "reindeer for food on a journey"),
     ("goddi", "N", "peura, villiporo", "villrein", "wild reindeer")]),
   ("Väri ja sarvet", "Farge og gevir", "Colour and antlers", [
     ("gabba", "N", "valkoinen poro", "helt hvit rein", "white reindeer"),
     ("jievja", "N", "valkko", "lys rein", "light-coloured reindeer"),
     ("muzet", "N", "mustikki", "brunsvart rein", "dark brown reindeer"),
     ("čoarvi", "N", "sarvi", "gevir", "antler")]),
 ]),
 ("badjeolbmot", "person", ("Poroihmiset", "Reindriftsfolk", "Reindeer people"), [
   ("Poroihmiset", "Reindriftsfolk", "Reindeer people", [
     ("badjeolmmoš", "N", "poronhoitaja", "reindriftssame", "reindeer herder"),
     ("badjealmmái", "N", "poromies", "", "reindeer man"),
     ("badjenisu", "N", "porosaamelaisnainen", "reindriftskvinne", "reindeer herding woman"),
     ("badjemánná", "N", "porosaamelaislapsi", "reindriftsbarn", "reindeer herding child"),
     ("badjegánda", "N", "poropoika", "reindriftsgutt", "reindeer herding boy"),
     ("badjesápmelaš", "N", "porosaamelainen", "fjellsame", "mountain Sámi")]),
   ("Työ ja omistus", "Arbeid og eierskap", "Work and ownership", [
     ("boazodoallu", "N", "poronhoito", "reindrift", "reindeer herding"),
     ("boazoeaiggát", "N", "poronomistaja", "reineier", "reindeer owner"),
     ("boazobargi", "N", "porotyöntekijä", "reindriftsutøver", "reindeer herding worker"),
     ("guođoheaddji", "N", "paimen", "gjeter", "herder"),
     ("guođohit", "V", "paimentaa", "gjete", "herd"),
     ("boazobargu", "N", "porotyö", "reindriftsarbeid", "reindeer work"),
     ("boazobeana", "N", "porokoira", "reinhund", "reindeer dog")]),
 ]),
 ("suopunki", "lasso", ("Suopunki ja merkit", "Lasso og merker", "Lasso and earmarks"), [
   ("Suopunki", "Lasso", "Lasso", [
     ("suohpan", "N", "suopunki", "lasso", "lasso"),
     ("njoarostit", "V", "heittää suopungilla", "kaste lasso", "throw a lasso"),
     ("njoarosteapmi", "N", "suopungin heitto", "lassokasting", "lasso throwing"),
     ("čoarvegiella", "N", "sarvikiela", "lassoring av horn", "horn lasso ring")]),
   ("Erotus", "Skilling", "Separation", [
     ("rátkka", "N", "poroerotus", "reinskilling", "reindeer separation"),
     ("rátkit", "V", "erottaa", "skille rein", "separate reindeer"),
     ("boazoáidi", "N", "poroaita", "reingjerde", "reindeer fence"),
     ("girdnu", "N", "kirnu", "liten rund innhegning", "small round corral")]),
   ("Merkit", "Merker", "Earmarks", [
     ("bealljemearka", "N", "korvamerkki", "øremerke", "earmark"),
     ("mearkut", "V", "merkitä", "merke", "mark"),
     ("miessemearkun", "N", "vasanmerkintä", "kalvemerking", "calf marking"),
     ("geažotbeallji", "N", "merkitsemätön poro", "umerket rein", "unmarked reindeer")]),
 ]),
 ("laidun", "tree", ("Laidun ja muutto", "Beite og flytting", "Pasture and migration"), [
   ("Laitumet", "Beiter", "Pastures", [
     ("guohtun", "N", "laidun", "beite", "pasture"),
     ("dálveguohtun", "N", "talvilaidun", "vinterbeite", "winter pasture"),
     ("geasseguohtun", "N", "kesälaidun", "sommerbeite", "summer pasture"),
     ("jeagil", "N", "jäkälä", "reinlav", "lichen")]),
   ("Siida ja paliskunta", "Siida og distrikt", "Siida and district", [
     ("siida", "N", "siida, porokylä", "siida, reinby", "siida, herding group"),
     ("orohat", "N", "paliskunta", "reinbeitedistrikt", "herding district"),
     ("boazolohku", "N", "poromäärä", "reintall", "number of reindeer")]),
   ("Muutto", "Flytting", "Migration", [
     ("johtit", "V", "jutaa", "flytte", "migrate"),
     ("ráidu", "N", "raito", "raid", "line of reindeer"),
     ("goallus", "N", "kytkös", "sammenbundet rekke", "string of pack reindeer"),
     ("čora", "N", "porotokka, parttio", "liten reinflokk", "small group of reindeer"),
     ("guottet", "N", "vasonta", "kalvingstid", "calving time")]),
 ]),
 ("porosta", "shirt", ("Porosta saatavat", "Fra reinen", "From the reindeer"), [
   ("Ruoka", "Mat", "Food", [
     ("bohccobiergu", "N", "poronliha", "reinkjøtt", "reindeer meat"),
     ("goikebiergu", "N", "kuivaliha", "tørrkjøtt", "dried meat")]),
   ("Nahka ja vaatteet", "Skinn og klær", "Skin and clothes", [
     ("duollji", "N", "talja", "reinskinn", "reindeer skin"),
     ("sisti", "N", "sisna", "garvet skinn", "tanned skin"),
     ("beaska", "N", "peski", "pesk", "reindeer fur coat"),
     ("nuvttot", "N", "nutukas", "skalle", "fur boot"),
     ("gistta", "N", "kinnas", "skinnhanske", "fur mitten")]),
 ]),
]

# Sanakirjan perusmuoto, jos eri (monikko)
EXTRA = {}
# Norjannos oma (sanakirjan norjannos sama kuin toisella sanalla tai pidempi), tarkistettava
# 15.12. tarkistettu verkosta: fjellsame (Bokmålsordboka, vanhempi nimitys), kalvemerking (regjeringen.no).
# badjealmmái: norjannosta ei löytynyt (reindriftsmann ei käytössä, sanakirjan reindriftssame = badjeolmmoš),
# siksi norja tyhjä (käyttäjä 15.12.). boazobargi = reindriftsutøver (sanakirja, reindriftsloven).
NB_OMA = {"badjesápmelaš", "miessemearkun"}
HINTS = {
    "badjeolbmot": ("badje- = ylä-, tunturi- · badjeolmmoš = poronhoitaja · badjemánná = porosaamelaislapsi",
                    "badje- = øvre, fjell- · badjeolmmoš = reindriftssame · badjemánná = reindriftsbarn",
                    "badje- = upper, mountain · badjeolmmoš = reindeer herder · badjemánná = reindeer herding child"),
}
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
            r = c.execute("SELECT id, finnish_translation, nob_translation FROM dictionary WHERE sme_lemma = ?",
                          (EXTRA.get(sme, {}).get("lemma", sme),)).fetchone()
            bad = [w for w in re.findall(r"[\wáčđŋšŧžÁČĐŊŠŦŽ]+", sme) if not v.spell(w)]
            if not r or bad:
                print("TARKISTA", lst[0], sme, "| ei sanakirjassa" if not r else "", "| oikoluku:", " ".join(bad))
    print("sama suomennos useammalla:", [k for k, n in fis.items() if n > 1])
    print("sanoja", sum(len(words(l)) for l in LISTS))
