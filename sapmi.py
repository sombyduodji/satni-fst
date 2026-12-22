"""Sápmi (käyttäjä 2026-12-15): Sápmi, kansat, maat, kielet ja paikkoja omana Sanastot-ryhmänään, rakenne kuten koti.py.

Vain varmat sanat: jokainen saamen sana on sanakirjassa (satni.db) tällä suomen ja norjan merkityksellä ja Divvunin
oikoluku hyväksyy sen. Suomi ja norja sanakirjasta (ensimmäinen sopiva merkitys); englanti sanakirjasta tai käsin
suomen- ja norjankielisten vastineiden mukaan (kuten sanastot_en.py).
Käyttäjä 15.12.: dáčča ja láddelaš eivät ole neutraaleja (ei-saamelainen norjalainen/suomalainen) -> norgalaš ja
suopmelaš; vanhat vihjeeseen. Pois jätetyt: sámeleavga (ei suomennosta), Sámiráđđi (ei englantia; myöhemmin), sápmelaččat (monikko).
Ryhmään tulevat myöhemmin myös Duodji ja gákti sekä Luohti ja perinteet.
"""

LISTS = [
 ("sapmi", "place", ("Saamenmaa ja kansat", "Sápmi og folkene", "Sápmi and peoples"), [
   ("Sápmi", "Sápmi", "Sápmi", [
     ("Sápmi", "N", "Saamenmaa", "Sameland", "Sápmi, the Sámi homeland"),
     ("sápmelaš", "N", "saamelainen", "same", "Sámi person"),
     ("sámemánná", "N", "saamelaislapsi", "samebarn", "Sámi child"),
     ("álbmot", "N", "kansa", "folk", "people"),
     ("eamiálbmot", "N", "alkuperäiskansa", "urfolk", "indigenous people"),
     ("Sámediggi", "N", "Saamelaiskäräjät", "Sametinget", "Sámi Parliament"),
     ("sámeguovlu", "N", "saamelaisalue", "sameområde", "Sámi area"),
     ("álbmotbeaivi", "N", "kansallispäivä", "nasjonaldag", "national day")]),
   ("Kansat", "Folk", "Peoples", [
     ("norgalaš", "N", "norjalainen", "nordmann", "Norwegian"),
     ("suopmelaš", "N", "suomalainen", "finlender", "Finn"),
     ("ruoŧŧelaš", "N", "ruotsalainen", "svenske", "Swede"),
     ("ruoššalaš", "N", "venäläinen", "russer", "Russian"),
     ("nuortalaš", "N", "kolttasaamelainen", "skoltesame", "Skolt Sámi"),
     ("kveana", "N", "kveeni", "kven", "Kven")]),
   ("Maat", "Land", "Countries", [
     ("Norga", "N", "Norja", "Norge", "Norway"),
     ("Ruoŧŧa", "N", "Ruotsi", "Sverige", "Sweden"),
     ("Suopma", "N", "Suomi", "Finland", "Finland"),
     ("Ruošša", "N", "Venäjä", "Russland", "Russia"),
     ("riika", "N", "valtio", "rike", "country")]),
 ]),
 ("kielet", "greet", ("Kielet", "Språk", "Languages"), [
   ("Saamen kielet", "Samiske språk", "Sámi languages", [
     ("davvisámegiella", "N", "pohjoissaame", "nordsamisk", "North Sámi"),
     ("anárašgiella", "N", "inarinsaame", "enaresamisk", "Inari Sámi"),
     ("nuortalašgiella", "N", "koltansaame", "skoltesamisk", "Skolt Sámi language"),
     ("julevsámegiella", "N", "luulajansaame", "lulesamisk", "Lule Sámi"),
     ("máttasámegiella", "N", "eteläsaame", "sørsamisk", "South Sámi")]),
   ("Muut kielet", "Andre språk", "Other languages", [
     ("suomagiella", "N", "suomen kieli", "finsk", "Finnish"),
     ("ruoŧagiella", "N", "ruotsin kieli", "svensk", "Swedish"),
     ("ruoššagiella", "N", "venäjän kieli", "russisk", "Russian language"),
     ("eŋgelasgiella", "N", "englannin kieli", "engelsk", "English")]),
   ("Kieli", "Språket", "Language", [
     ("eatnigiella", "N", "äidinkieli", "morsmål", "mother tongue"),
     ("guovttegielat", "A", "kaksikielinen", "tospråklig", "bilingual")]),
 ]),
 ("paikat", "place", ("Paikkoja saameksi", "Steder på samisk", "Places in Sámi"), [
   ("Suomen kunnat", "Kommuner i Finland", "Municipalities in Finland", [
     ("Anár", "N", "Inari", "Enare", "Inari"),
     ("Ohcejohka", "N", "Utsjoki", "Utsjoki", "Utsjoki"),
     ("Eanodat", "N", "Enontekiö", "Enontekiö", "Enontekiö"),
     ("Soađegilli", "N", "Sodankylä", "Sodankylä", "Sodankylä"),
     ("Roavvenjárga", "N", "Rovaniemi", "Rovaniemi", "Rovaniemi"),
     ("Suovvaguoika", "N", "Savukoski", "Savukoski", "Savukoski"),
     ("Muoná", "N", "Muonio", "Muonio", "Muonio"),
     ("Gihttel", "N", "Kittilä", "Kittilä", "Kittilä"),
     ("Duortnus", "N", "Tornio", "Torneå", "Tornio")]),
   ("Kyliä Suomessa", "Bygder i Finland", "Villages in Finland", [
     ("Avvil", "N", "Ivalo", "Ivalo", "Ivalo"),
     ("Vuohčču", "N", "Vuotso", "Vuotso", "Vuotso"),
     ("Suoločielgi", "N", "Saariselkä", "Saariselkä", "Saariselkä"),
     ("Gáregasnjárga", "N", "Karigasniemi", "Karigasniemi", "Karigasniemi"),
     ("Njuorggán", "N", "Nuorgam", "Nuorgam", "Nuorgam"),
     ("Heahttá", "N", "Hetta", "Hetta", "Hetta"),
     ("Gárasavvon", "N", "Kaaresuvanto", "Kaaresuvanto", "Kaaresuvanto"),
     ("Vuovdaguoika", "N", "Outakoski", "Outakoski", "Outakoski"),
     ("Veahčat", "N", "Vetsikko", "Vetsikko", "Vetsikko"),
     ("Njunnás", "N", "Nunnanen", "Nunnanen", "Nunnanen"),
     ("Nuvvos", "N", "Nuvvus", "Nuvvus", "Nuvvus"),
     ("Leammi", "N", "Lemmenjoki", "Lemmenjoki", "Lemmenjoki"),
     ("Čeavetjávri", "N", "Sevettijärvi", "Sevettijärvi", "Sevettijärvi"),
     ("Áŋŋel", "N", "Angeli", "Angeli", "Angeli")]),
   ("Ruotsissa", "I Sverige", "In Sweden", [
     ("Giron", "N", "Kiiruna", "Kiruna", "Kiruna"),
     ("Jiellevárri", "N", "Jällivaara", "Gällivare", "Gällivare"),
     ("Johkamohkki", "N", "Jokimukka", "Jokkmokk", "Jokkmokk"),
     ("Čohkkiras", "N", "Jukkasjärvi", "Jukkasjärvi", "Jukkasjärvi"),
     ("Luleju", "N", "Luulaja", "Luleå", "Luleå"),
     ("Biŧon", "N", "Piitime", "Piteå", "Piteå"),
     ("Ubmi", "N", "Uumaja", "Umeå", "Umeå"),
     ("Háhpárándi", "N", "Haaparanta", "Haparanda", "Haparanda")]),
   ("Norjan kaupungit", "Byer i Norge", "Towns in Norway", [
     ("Romsa", "N", "Tromssa", "Tromsø", "Tromsø"),
     ("Áltá", "N", "Alattio", "Alta", "Alta"),
     ("Hámmerfeasta", "N", "Hammerfest", "Hammerfest", "Hammerfest"),
     ("Girkonjárga", "N", "Kirkkoniemi", "Kirkenes", "Kirkenes"),
     ("Čáhcesuolu", "N", "Vesisaari", "Vadsø", "Vadsø"),
     ("Várggát", "N", "Vardø", "Vardø", "Vardø"),
     ("Hárstták", "N", "Harstad", "Harstad", "Harstad"),
     ("Áhkánjárga", "N", "Narvik", "Narvik", "Narvik")]),
   ("Finnmarkissa", "I Finnmark", "In Finnmark", [
     ("Guovdageaidnu", "N", "Koutokeino", "Kautokeino", "Kautokeino"),
     ("Kárášjohka", "N", "Karasjoki", "Karasjok", "Karasjok"),
     ("Deatnu", "N", "Teno", "Tana", "Tana"),
     ("Deanušaldi", "N", "Tana bru", "Tana bru", "Tana bru"),
     ("Unjárga", "N", "Nesseby", "Nesseby", "Nesseby"),
     ("Vuonnabahta", "N", "Varangerbotn", "Varangerbotn", "Varangerbotn"),
     ("Porsáŋgu", "N", "Porsanki", "Porsanger", "Porsanger"),
     ("Leavdnja", "N", "Lakselv", "Lakselv", "Lakselv"),
     ("Bearalváhki", "N", "Berlevåg", "Berlevåg", "Berlevåg"),
     ("Báhcavuonna", "N", "Båtsfjord", "Båtsfjord", "Båtsfjord"),
     ("Ávanuorri", "N", "Havøysund", "Havøysund", "Havøysund"),
     ("Ráhkkerávju", "N", "Kvalsund", "Kvalsund", "Kvalsund"),
     ("Njávdán", "N", "Näätämö", "Neiden", "Neiden")]),
   ("Tromsissa", "I Troms", "In Troms", [
     ("Gáivuotna", "N", "Kaivuono", "Kåfjord", "Kåfjord"),
     ("Ivgu", "N", "Yykeä", "Lyngen", "Lyngen"),
     ("Ivgobahta", "N", "Skibotn", "Skibotn", "Skibotn"),
     ("Ráisa", "N", "Nordreisa", "Nordreisa", "Nordreisa"),
     ("Skiervá", "N", "Skjervøy", "Skjervøy", "Skjervøy"),
     ("Loabák", "N", "Lavangen", "Lavangen", "Lavangen")]),
   ("Venäjällä", "I Russland", "In Russia", [
     ("Beahcán", "N", "Petsamo", "Petsamo", "Pechenga"),
     ("Murmánska", "N", "Murmansk", "Murmansk", "Murmansk")]),
   ("Alueet", "Områder", "Regions", [
     ("Finnmárku", "N", "Finnmark", "Finnmark", "Finnmark"),
     ("Várjjat", "N", "Varanger", "Varanger", "Varanger"),
     ("Nordlánda", "N", "Nordland", "Nordland", "Nordland"),
     ("Viestterálas", "N", "Vesterålen", "Vesterålen", "Vesterålen"),
     ("Lufuohttá", "N", "Lofootit", "Lofoten", "Lofoten")]),
 ]),
 ("luontopaikat", "mountain", ("Järvet, joet ja tunturit", "Innsjøer, elver og fjell", "Lakes, rivers and fells"), [
   ("Järvet", "Innsjøer", "Lakes", [
     ("Anárjávri", "N", "Inarijärvi", "Enaresjøen", "Inarijärvi"),
     ("Gilbbesjávri", "N", "Kilpisjärvi", "Kilpisjärvi", "Kilpisjärvi"),
     ("Menešjávri", "N", "Menesjärvi", "Menesjärvi", "Menesjärvi"),
     ("Njižžejávri", "N", "Nitsijärvi", "Nitsijärvi", "Nitsijärvi"),
     ("Mierašjávri", "N", "Mierasjärvi", "Mierasjärvi", "Mierasjärvi"),
     ("Iijávri", "N", "Iijärvi", "Iijärvi", "Iijärvi"),
     ("Veahčajávri", "N", "Vetsijärvi", "Vetsijärvi", "Vetsijärvi"),
     ("Vuottesjávri", "N", "Vuontisjärvi", "Vuontisjärvi", "Vuontisjärvi"),
     ("Máttajávri", "N", "Mantojärvi", "Mantojärvi", "Mantojärvi"),
     ("Giemajávri", "N", "Kemijärvi", "Kemijärvi", "Kemijärvi")]),
   ("Joet", "Elver", "Rivers", [
     ("Anárjohka", "N", "Inarijoki", "Inarijoki", "Inarijoki"),
     ("Avviljohka", "N", "Ivalojoki", "Ivalojoki", "Ivalojoki"),
     ("Leahttáseatnu", "N", "Lätäseno", "Lätäseno", "Lätäseno"),
     ("Ovnnesjohka", "N", "Ounasjoki", "Ounasjoki", "Ounasjoki"),
     ("Giemajohka", "N", "Kemijoki", "Kemijoki", "Kemijoki"),
     ("Fášku", "N", "Vaskojoki", "Vaskojoki", "Vaskojoki"),
     ("Luiru", "N", "Luiro", "Luiro", "Luiro"),
     ("Duortnoseatnu", "N", "Tornionjoki", "Torneälven", "Torne River"),
     ("Álttáeatnu", "N", "Alattionjoki", "Altaelva", "Altaelva")]),
   ("Tunturit", "Fjell", "Fells", [
     ("Háldi", "N", "Halti", "Halti", "Halti"),
     ("Bállasduottar", "N", "Pallastunturi", "Pallastunturi", "Pallastunturi"),
     ("Gálddoaivi", "N", "Kaldoaivi", "Kaldoaivi", "Kaldoaivi"),
     ("Báišduottar", "N", "Paistunturi", "Paistunturi", "Paistunturi"),
     ("Bátneduottar", "N", "Hammastunturi", "Hammastunturi", "Hammastunturi")]),
 ]),
]

EXTRA = {}
# Norjannos oma (sanakirjassa urbefolkning; nykykielessä urfolk), tarkistettava
NB_OMA = {"eamiálbmot"}
HINTS = {
    "sapmi": ("Sápmi = saamelaisten asuinalue Norjassa, Ruotsissa, Suomessa ja Venäjällä · sápmelaš = saamelainen · "
              "dáčča = ei-saamelainen norjalainen tai ruotsalainen · láddelaš = ei-saamelainen suomalainen (lantalainen)",
              "Sápmi = samenes område i Norge, Sverige, Finland og Russland · sápmelaš = same · "
              "dáčča = ikke-samisk nordmann eller svenske · láddelaš = ikke-samisk finne",
              "Sápmi = the Sámi homeland in Norway, Sweden, Finland and Russia · sápmelaš = Sámi person · "
              "dáčča = non-Sámi Norwegian or Swede · láddelaš = non-Sámi Finn"),
}

# Duodji, luohti ja maisema (käyttäjä 15.12.: "do the other lists ready too"). Duodji ja Luohti ryhmään Työ ja
# perinteet, Maisema ryhmään Luonto. Sanat, jotka ovat jo muissa listoissa (niibi, goarrut, báddi, muorra, lávlut,
# muitalit), jätetty pois; gákti myös Vaatteissa.
LISTS += [
 ("duodji", "shirt", ("Duodji ja gákti", "Duodji og kofte", "Duodji and gákti"), [
   ("Duodji", "Duodji", "Duodji", [
     ("duodji", "N", "käsityö", "håndverk", "duodji, handicraft"),
     ("duojár", "N", "käsityöläinen", "duodjiutøver", "duodji maker"),
     ("goahti", "N", "kota", "gamme", "Sámi hut"),
     ("lávvu", "N", "laavu", "lavvo", "lavvu tent"),
     ("guksi", "N", "kuksa", "øse", "wooden cup, kuksa"),
     ("giisá", "N", "kirstu", "kiste", "wooden box"),
     ("hearva", "N", "koriste", "pynt", "decoration")]),
   ("Aineet", "Materialer", "Materials", [
     ("náhkki", "N", "nahka", "skinn", "leather"),
     ("ullu", "N", "villa", "ull", "wool"),
     ("láigi", "N", "lanka", "garn", "yarn"),
     ("suotna", "N", "jänne", "sene", "sinew"),
     ("silba", "N", "hopea", "sølv", "silver"),
     ("veaiki", "N", "kupari", "kobber", "copper"),
     ("ruovdi", "N", "rauta", "jern", "iron"),
     ("bihkka", "N", "terva", "tjære", "tar")]),
   ("Gákti", "Kofte", "Gákti", [
     ("gákti", "N", "saamenpuku", "kofte", "gákti, Sámi tunic"),
     ("luhkka", "N", "hartiaviitta", "skulderkappe", "shoulder cape"),
     ("boagán", "N", "vyö", "belte", "belt"),
     ("gáma", "N", "kenkä", "kommag", "shoe"),
     ("gálssot", "N", "koipisukka", "vinterbelling", "winter gaiter"),
     ("liidni", "N", "kaulaliina", "halsduk", "scarf")]),
   ("Tekeminen", "Å lage", "Making", [
     ("nállu", "N", "neula", "nål", "needle"),
     ("áibmi", "N", "äimä", "skinnål", "leather needle"),
     ("gođđit", "V", "kutoa", "veve", "weave"),
     ("gođus", "N", "kudelma", "vev", "weaving"),
     ("čiŋahit", "V", "koristella", "pynte", "decorate"),
     ("čuohppat", "V", "leikata", "skjære", "cut")]),
 ]),
 ("luohti", "note", ("Luohti ja kertomukset", "Joik og fortellinger", "Yoik and stories"), [
   ("Luohti", "Joik", "Yoik", [
     ("luohti", "N", "joiku", "joik", "yoik"),
     ("juoigat", "V", "joikata", "joike", "to yoik"),
     ("juoigan", "N", "joikaaminen", "joiking", "yoiking"),
     ("juoigi", "N", "joikaaja", "joiker", "yoiker"),
     ("lávlla", "N", "laulu", "sang", "song"),
     ("musihkka", "N", "musiikki", "musikk", "music"),
     ("sámemusihkka", "N", "saamelaismusiikki", "samisk musikk", "Sámi music"),
     ("čuojanas", "N", "soitin", "musikkinstrument", "musical instrument"),
     ("rumbu", "N", "rumpu", "tromme", "drum"),
     ("dánsa", "N", "tanssi", "dans", "dance")]),
   ("Kertomukset", "Fortellinger", "Stories", [
     ("máinnas", "N", "tarina", "eventyr", "folk tale"),
     ("muitalus", "N", "kertomus", "fortelling", "story"),
     ("stállu", "N", "staalo", "stallo", "Stállu, a giant"),
     ("gufihtar", "N", "maahinen", "hulder", "underground being"),
     ("čáhcerávga", "N", "vetehinen", "draug", "water spirit")]),
   ("Perinteet", "Tradisjoner", "Traditions", [
     ("árbevierru", "N", "perinne", "tradisjon", "tradition"),
     ("árbediehtu", "N", "perinnetieto", "tradisjonell kunnskap", "traditional knowledge"),
     ("árbi", "N", "perintö", "arv", "heritage"),
     ("dološáigi", "N", "muinaisaika", "gamle dager", "olden days"),
     ("goavddis", "N", "noitarumpu", "seremonitromme", "Sámi drum"),
     ("noaidi", "N", "šamaani", "noaide", "noaidi, Sámi shaman"),
     ("sieidi", "N", "seita", "seide", "sieidi, sacred stone")]),
 ]),
 ("maisema", "mountain", ("Maisema", "Landskap", "Landscape"), [
   ("Tunturi", "Fjellet", "Fells", [
     ("duottar", "N", "tunturi", "vidde", "fell, tundra"),
     ("várri", "N", "vaara", "fjell", "mountain"),
     ("čohkka", "N", "huippu", "fjelltopp", "summit"),
     ("gáisá", "N", "vuorenhuippu", "tind", "peak"),
     ("vággi", "N", "laakso", "dal", "valley"),
     ("bákti", "N", "kallio", "klippe", "cliff"),
     ("geađgi", "N", "kivi", "stein", "stone")]),
   ("Vesi", "Vann", "Water", [
     ("jávri", "N", "järvi", "innsjø", "lake"),
     ("johka", "N", "joki", "elv", "river"),
     ("eatnu", "N", "suuri joki", "stor elv", "large river"),
     ("gorži", "N", "vesiputous", "foss", "waterfall"),
     ("ája", "N", "lähde", "kilde", "spring"),
     ("čázádat", "N", "vesistö", "vassdrag", "water system"),
     ("mearra", "N", "meri", "hav", "sea"),
     ("vuotna", "N", "vuono", "fjord", "fjord")]),
   ("Ranta ja maa", "Strand og land", "Shore and land", [
     ("gáddi", "N", "ranta", "strand", "shore"),
     ("riddu", "N", "rannikko", "kyst", "coast"),
     ("luokta", "N", "lahti", "bukt", "bay"),
     ("njárga", "N", "niemi", "nes", "headland"),
     ("suolu", "N", "saari", "øy", "island"),
     ("jeaggi", "N", "suo", "myr", "bog"),
     ("vuovdi", "N", "metsä", "skog", "forest"),
     ("vuopmi", "N", "vuoma", "skogsdal", "forested river valley"),
     ("guolbba", "N", "kangas", "mo", "heath")]),
 ]),
]
NB_OMA |= {"lávvu"}  # lavvo (sanakirjassa "samisk sommertelt")
HINTS["duodji"] = ("duodji = saamelainen käsityö · duojár = sen tekijä",
                   "duodji = samisk håndverk · duojár = den som lager det",
                   "duodji = Sámi handicraft · duojár = the maker")
HINTS["luohti"] = ("luohti = joiku · juoigat = joikata", "luohti = joik · juoigat = joike", "luohti = yoik · juoigat = to yoik")

EX = {}
NO_DRILL = set()

# Paikannimien ääni (16.12.): kotiääni lukee rivin nimet, jotka ovat samat kuin kotikielen nimi (fi = Harri, nb = Piper):
# suomalaiset nimet Harrilla myös norjan ja englannin riveillä, Norjan ja Ruotsin nimet norjan äänellä
HOME = {"Suomen kunnat": "fi", "Kyliä Suomessa": "fi", "Venäjällä": "fi", "Järvet": "fi", "Joet": "fi", "Tunturit": "fi",
        "Ruotsissa": "nb", "Norjan kaupungit": "nb", "Finnmarkissa": "nb", "Tromsissa": "nb", "Alueet": "nb"}
HOME_ROW = {"Álttáeatnu": "nb"}
# Käyttäjä 16.12.: paikka, jonka suomen- tai norjankielistä nimeä ei löydy eikä voi varmistaa verkosta, on piilossa
# sovelluksessa ja Auta käännöksissä -näkymässä (puuttuvat_paikat.tsv), kunnes nimi löytyy. Verkosta tarkistettu 16.12.:
# Wikipedia, SNL, Kotus/ELY: Sevettijärvi, Luulaja, Uumaja, Haaparanta, Jokimukka, Näätämö, Tornionjoki, Ivalojoki, Angeli,
# Alattionjoki (no.wikipedia: Alattionjoki tai Altajoki; Alattio kuten Áltá), Muonio ja Kittilä norjaksi (SNL).
PENDING = [  # (saame, mitä puuttuu)
    ("Vazáš", "suomi (Vittangi)"), ("Ábeskovvu", "suomi (Abisko)"),
    ("Guovdageaineatnu", "suomi (Kautokeinoelva)"), ("Iešjávri", "suomi (Fingervatn)")]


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
