"""Uudet aiheet (1.7.0): Kulkuneuvot ja Rakennukset Arki-ryhmään, Kirjat ja lehdet Kouluun, Soittimet Työhön ja perinteisiin.

Käyttäjä hyväksyi aiheet 30.12.2026. Sana: (saame, sanaluokka, suomi, norja, englanti), kuten juhlat.py:ssä. Jokainen saamen
sana on sanakirjassa tällä merkityksellä. Sana, joka on jo toisessa sanastossa, on täälläkin samoilla käännöksillä
(goahti = gamme, Sámi hut; gielká = kjelke, sledge). Sanakirjasta puuttuneet norjan ja englannin sanat on tarkistettu
toisesta lähteestä (Wikidata, Bokmålsordboka).
Kirjasto (girjerádju) on kahdessa aiheessa; pelit ja sanamäärät laskevat sen kerran (sanastot.js, minipeli.py).
"""

LISTS = [
 ("kulkuneuvot", "car", ("Kulkuneuvot", "Kjøretøy", "Vehicles"), [
   ("Tiellä", "På veien", "On the road", [
     ("biila", "N", "auto", "bil", "car"),
     ("busse", "N", "bussi", "buss", "bus"),
     ("guorbmebiila", "N", "kuorma-auto", "lastebil", "truck"),
     ("tákse", "N", "taksi", "drosje", "taxi"),
     ("ambulánsa", "N", "ambulanssi", "ambulanse", "ambulance"),
     ("čáskadanbiila", "N", "paloauto", "brannbil", "fire engine"),
     ("tráktor", "N", "traktori", "traktor", "tractor"),
     ("sihkkel", "N", "polkupyörä", "sykkel", "bicycle"),
     ("meahccesihkkel", "N", "maastopyörä", "terrengsykkel", "mountain bike"),
     ("mohtorsihkkel", "N", "moottoripyörä", "motorsykkel", "motorcycle"),
     ("mopeda", "N", "mopo", "moped", "moped")]),
   ("Lumella", "På snøen", "On the snow", [
     ("skohter", "N", "moottorikelkka", "snøscooter", "snowmobile"),
     ("gielká", "N", "kelkka", "kjelke", "sledge"),
     ("spárka", "N", "potkukelkka", "spark", "kicksled")]),
   ("Vesillä", "På vannet", "On the water", [
     ("fanas", "N", "vene", "båt", "boat"),
     ("mohtorfanas", "N", "moottorivene", "motorbåt", "motorboat"),
     ("borjjasfanas", "N", "purjevene", "seilbåt", "sailboat"),
     ("suhkanfanas", "N", "soutuvene", "robåt", "rowing boat")]),
   ("Raiteilla ja ilmassa", "På skinner og i lufta", "On rails and in the air", [
     ("toga", "N", "juna", "tog", "train"),
     ("girdi", "N", "lentokone", "fly", "airplane"),
     ("helikopter", "N", "helikopteri", "helikopter", "helicopter")]),
 ]),
 ("rakennukset", "house", ("Rakennukset", "Bygninger", "Buildings"), [
   ("Kylällä ja kaupungissa", "I bygda og byen", "In the village and town", [
     ("girku", "N", "kirkko", "kirke", "church"),
     ("kapealla", "N", "kappeli", "kapell", "chapel"),
     ("skuvla", "N", "koulu", "skole", "school"),
     ("girjerádju", "N", "kirjasto", "bibliotek", "library"),
     ("gielddadállu", "N", "kunnantalo", "rådhus", "municipal hall"),
     ("gilidállu", "N", "kylätalo", "grendehus", "village community house"),
     ("buollinstašuvdna", "N", "paloasema", "brannstasjon", "fire station"),
     ("bolesstašuvdna", "N", "poliisiasema", "politistasjon", "police station"),
     ("vuojadanhálla", "N", "uimahalli", "svømmehall", "indoor swimming pool"),
     ("valáštallanhálla", "N", "urheiluhalli", "idrettshall", "sports hall"),
     ("museavisti", "N", "museorakennus", "museumsbygg", "museum building"),
     ("doardna", "N", "torni", "tårn", "tower"),
     ("čuovgadoardna", "N", "majakka", "fyrtårn", "lighthouse"),
     ("šloahtta", "N", "linna", "slott", "castle")]),
   ("Asuintalot", "Boliger", "Homes", [
     ("viessu", "N", "talo", "hus", "house"),
     ("bearašdállu", "N", "omakotitalo", "enebolig", "detached house"),
     ("ráidodállu", "N", "rivitalo", "rekkehus", "terraced house"),
     ("geardedállu", "N", "kerrostalo", "boligblokk", "apartment block")]),
   ("Pihalla ja erämaassa", "På tunet og i villmarka", "In the yard and in the wild", [
     ("návet", "N", "navetta", "fjøs", "cowshed"),
     ("láhtu", "N", "lato", "låve", "barn"),
     ("áiti", "N", "aitta", "stabbur", "storehouse"),
     ("barta", "N", "mökki", "hytte", "cabin"),
     ("ávdinstohpu", "N", "autiotupa", "ødestue", "open wilderness hut"),
     ("goahti", "N", "kota", "gamme", "Sámi hut"),
     ("lávvu", "N", "laavu", "lavvo", "lavvu tent")]),
 ]),
 ("kirjatjalehdet", "book", ("Kirjat ja lehdet", "Bøker og blader", "Books and magazines"), [
   ("Kirjat", "Bøker", "Books", [
     ("girji", "N", "kirja", "bok", "book"),
     ("sátnegirji", "N", "sanakirja", "ordbok", "dictionary"),
     ("oahppogirji", "N", "oppikirja", "lærebok", "textbook"),
     ("áppes", "N", "aapinen", "ABC-bok", "ABC book"),
     ("lohkangirji", "N", "lukukirja", "lesebok", "reader"),
     ("govvagirji", "N", "kuvakirja", "bildebok", "picture book"),
     ("lávllagirji", "N", "laulukirja", "sangbok", "songbook"),
     ("málestangirji", "N", "keittokirja", "kokebok", "cookbook"),
     ("jietnagirji", "N", "äänikirja", "lydbok", "audiobook"),
     ("e-girji", "N", "e-kirja", "e-bok", "e-book")]),
   ("Tarinat ja runot", "Fortellinger og dikt", "Stories and poems", [
     ("romána", "N", "romaani", "roman", "novel"),
     ("máinnas", "N", "tarina", "eventyr", "folk tale"),
     ("dikta", "N", "runo", "dikt", "poem"),
     ("čálli", "N", "kirjailija, kirjoittaja", "forfatter", "writer"),
     ("girjerádju", "N", "kirjasto", "bibliotek", "library")]),
   ("Lehdet ja kortit", "Blader og kort", "Magazines and cards", [
     ("aviisa", "N", "sanomalehti", "avis", "newspaper"),
     ("bláđđi", "N", "lehti", "blad", "magazine"),
     ("mánáidbláđđi", "N", "lastenlehti", "barneblad", "children's magazine"),
     ("nuoraidbláđđi", "N", "nuortenlehti", "ungdomsblad", "youth magazine"),
     ("blogga", "N", "blogi", "blogg", "blog"),
     ("poastakoarta", "N", "postikortti", "postkort", "postcard"),
     ("juovlakoarta", "N", "joulukortti", "julekort", "Christmas card")]),
 ]),
 ("soittimet", "note", ("Soittimet", "Musikkinstrumenter", "Musical instruments"), [
   ("Kielisoittimet", "Strengeinstrumenter", "String instruments", [
     ("gitárra", "N", "kitara", "gitar", "guitar"),
     ("bássagitárra", "N", "bassokitara", "bassgitar", "bass guitar"),
     ("fidjol", "N", "viulu", "fiolin", "violin"),
     ("mandoliidna", "N", "mandoliini", "mandolin", "mandolin")]),
   ("Puhallinsoittimet", "Blåseinstrumenter", "Wind instruments", [
     ("trompehta", "N", "trumpetti", "trompet", "trumpet"),
     ("klarineahtta", "N", "klarinetti", "klarinett", "clarinet"),
     ("saksofovdna", "N", "saksofoni", "saksofon", "saxophone")]),
   ("Muut soittimet", "Andre instrumenter", "Other instruments", [
     ("čuojanas", "N", "soitin", "musikkinstrument", "musical instrument"),
     ("rumbu", "N", "rumpu", "tromme", "drum"),
     ("piáno", "N", "piano", "piano", "piano"),
     ("orgel", "N", "urut", "orgel", "organ"),
     ("njálbmehárpa", "N", "munniharppu", "munnharpe", "Jew's harp")]),
 ]),
]

# Sana ilman saamenkielistä äänitettä: vain Sanastoissa, ei peleissä eikä Harjoituksessa
ILMAN_AANTA = {"njálbmehárpa"}


def words(lst):
    return [w for sec in lst[3] for w in sec[3]]
