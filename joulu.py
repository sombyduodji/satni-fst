"""Joulu (käyttäjä 2026-12-09): opettajan sanalista "Juovlasánit – Joulusanoja" (diasarjan pohja Anita Nehrenheim,
sámegillii heivehan Ellen Pautamo) omana Sanastot-ryhmänään (Juhlat), kolme listaa ja yksi peli.

Saamen sanat ja suomennokset ovat opettajan listasta sellaisinaan (monikot kuten listassa: rusiinnat, juovlačiŋat).
Norja: sanakirjasta, kun sana on siellä; muuten oma käännös (merkitty NB_OMA), tarkistettava. Englanti: oma käännös.
Toivotusten suomennokset ovat omia (listassa ei suomennosta). Sanakirjasta puuttuvat sanat lisätään omat_sanat.tsv:hen
yksikön perusmuodossa (analysaattorin lemma), joten sanakortti löytyy.
Poikkeama listasta: šukuláda -> šuhkoláda (Divvunin oikoluku ja sanakirja; ruoka.py käyttää samaa).

Sana: (saame, sanaluokka, suomi, norja, englanti). EXTRA[saame]: {"alt": [synonyymit samalla rivillä],
"lemma": sanakirjan perusmuoto, jos eri (monikko)}. NO_DRILL: sanat, jotka eivät sovi peliin eivätkä harjoitukseen.
"""

LISTS = [
 ("joulu", "star", ("Joulun aika", "Juletida", "Christmas time"), [
   ("Joulun päivät", "Juledagene", "Christmas days", [
     ("adveanta", "N", "adventti", "advent", "Advent"),
     ("unnajuovllat", "N", "pikkujoulut", "julebord", "pre-Christmas party"),
     ("juovlaruohtta", "N", "jouluaatto", "julaften", "Christmas Eve"),
     ("juovlaruohta", "Adv", "jouluaattona", "på julaften", "on Christmas Eve"),
     ("juovlabeaivi", "N", "joulupäivä", "juledag", "Christmas Day"),
     ("nubbi juovlabeaivi", "N", "Tapaninpäivä", "andre juledag", "Boxing Day"),
     ("loahppášbeaivi", "N", "loppiaispäivä", "helligtrekongersdag", "Epiphany"),
     ("juovlaluopmu", "N", "joululoma", "juleferie", "Christmas holiday")]),
   ("Joulun vietto", "Julefeiring", "Celebrating Christmas", [
     ("čorget", "V", "siivota", "rydde", "tidy up"),
     ("láibut", "V", "leipoa", "bake", "bake"),
     ("juovlasávdnji", "N", "joulusauna", "julebadstue", "Christmas sauna"),
     ("ráinnas", "A", "puhdas", "rein", "clean"),
     ("fiidnát gárvodan", "Phr", "hienosti pukeutunut", "pent kledd", "smartly dressed"),
     ("fuolkkit", "N", "sukulaiset", "slektninger", "relatives"),
     ("juovlafeasta", "N", "joulujuhla, kuusijuhla", "julefest", "Christmas party"),
     ("juovlagáhtta", "N", "joulukatu", "julegate", "Christmas street"),
     ("cealkit juovlaráfi", "Phr", "julistaa joulurauha", "lyse julefred", "declare Christmas peace"),
     ("juovlasálbma", "N", "jouluvirsi", "julesalme", "Christmas hymn"),
     ("juovlalávlla", "N", "joululaulu", "julesang", "Christmas song"),
     ("lávlut juovlalávlagiid", "Phr", "laulaa joululauluja", "synge julesanger", "sing Christmas songs"),
     ("muohta", "N", "lumi", "snø", "snow"),
     ("muohtačalbmi", "N", "lumihiutale", "snøfnugg", "snowflake")]),
   ("Toiveet ja ilo", "Ønsker og glede", "Wishes and joy", [
     ("sávaldat", "N", "toivomus", "ønske", "wish"),
     ("sávvat", "V", "toivottaa", "ønske", "wish"),
     ("sávvat alcces(is)", "Phr", "toivoa (itselleen)", "ønske seg", "wish for (oneself)"),
     ("ilolaš", "A", "iloinen", "glad", "happy"),
     ("illu", "N", "ilo", "glede", "joy"),
     ("juovladearvvahus", "N", "joulutervehdys", "julehilsen", "Christmas greeting")]),
   ("Toivotukset", "Hilsener", "Greetings", [
     ("Buorit juovllat!", "Phr", "Hyvää joulua!", "God jul!", "Merry Christmas!"),
     ("Ráfálaš juovllat!", "Phr", "Rauhallista joulua!", "Fredelig jul!", "Peaceful Christmas!"),
     ("Buorit juovllat ja lihkolaš ođđa jahki!", "Phr", "Hyvää joulua ja onnellista uutta vuotta!", "God jul og godt nytt år!",
      "Merry Christmas and a happy New Year!"),
     ("Sávvat buriid juovllaid ja lihkolaš ođđa jagi!", "Phr", "Toivotamme hyvää joulua ja onnellista uutta vuotta!",
      "Vi ønsker god jul og godt nytt år!", "We wish you a merry Christmas and a happy New Year!"),
     ("Ilolaš juovllat ja ráfálaš ođđa jahki!", "Phr", "Iloista joulua ja rauhallista uutta vuotta!", "Gledelig jul og fredelig nytt år!",
      "A joyful Christmas and a peaceful New Year!")]),
 ]),
 ("jouluruoka", "cup", ("Jouluruoka", "Julemat", "Christmas food"), [
   ("Juomat", "Drikke", "Drinks", [
     ("juovlaliegga", "N", "glögi", "gløgg", "mulled wine"),
     ("ruoktovuola", "N", "kotikalja", "hjemmebrygget øl", "home-brewed small beer"),
     ("juovlavuola", "N", "jouluolut", "juleøl", "Christmas beer"),
     ("viidni", "N", "viini", "vin", "wine"),
     ("ruksesviidni", "N", "punaviini", "rødvin", "red wine"),
     ("vilgesviidni", "N", "valkoviini", "hvitvin", "white wine")]),
   ("Jouluruoat", "Julemat", "Christmas dishes", [
     ("spiinnečoarbbealli", "N", "joulukinkku", "juleskinke", "Christmas ham"),
     ("gálkon", "N", "kalkkuna", "kalkun", "turkey"),
     ("bohccočoarbbealli", "N", "poronpaisti", "reinstek", "reindeer roast"),
     ("lántolođá", "N", "lanttulaatikko", "kålrotgrateng", "swede casserole"),
     ("vuoivvaslođá", "N", "maksalaatikko", "leverform", "liver casserole"),
     ("rušpelođá", "N", "porkkanalaatikko", "gulrotgrateng", "carrot casserole"),
     ("buđetlođá", "N", "perunalaatikko", "potetgrateng", "potato casserole"),
     ("batáhttalođá", "N", "pataattilaatikko", "søtpotetgrateng", "sweet potato casserole"),
     ("rosolla", "N", "rosolli", "rødbetsalat", "beetroot salad"),
     ("sálteluossa", "N", "graavilohi", "gravlaks", "gravlax"),
     ("lávkesallit", "N", "sipulisilli", "løksild", "onion herring"),
     ("lássameašttirsallit", "N", "lasimestarinsilli", "glassmestersild", "glassblower's herring"),
     ("sallitsaláhtta", "N", "sillisalaatti", "sildesalat", "herring salad"),
     ("reahkkásaláhtta", "N", "katkarapusalaatti", "rekesalat", "shrimp salad"),
     ("meađđemat", "N", "mäti", "rogn", "roe"),
     ("bálddis", "N", "pallas", "kveite", "halibut")]),
   ("Leivonnaiset", "Bakst", "Baking", [
     ("njálgga hádja", "Phr", "hyvä tuoksu", "god lukt", "nice smell"),
     ("juovlahádja", "N", "joulun tuoksu", "julelukt", "smell of Christmas"),
     ("bihpporgáhkku", "N", "piparkakku", "pepperkake", "gingerbread biscuit"),
     ("bihpporgáhkkoviessu", "N", "piparkakkutalo", "pepperkakehus", "gingerbread house"),
     ("juovlatortá", "N", "joulutorttu", "julestjerne (bakst)", "Christmas star pastry"),
     ("juovlaláibi", "N", "joululimppu", "julebrød", "Christmas bread"),
     ("vuodjadáigi", "N", "voitaikina", "butterdeig", "puff pastry"),
     ("rusiinnat", "N", "rusinat", "rosiner", "raisins"),
     ("mándelat", "N", "mantelit", "mandler", "almonds"),
     ("marsipána", "N", "marsipaani", "marsipan", "marzipan"),
     ("luopmánat", "N", "hilloja, lakkoja", "multer", "cloudberries"),
     ("risenbuvru", "N", "riisipuuro", "risengrynsgrøt", "rice pudding"),
     ("juovlabuvru", "N", "joulupuuro", "julegrøt", "Christmas porridge")]),
   ("Makeiset ja joulupöytä", "Godteri og julebord", "Sweets and the Christmas table", [
     ("njálgát", "N", "karkit", "godteri", "sweets"),
     ("šuhkoláda", "N", "suklaa", "sjokolade", "chocolate"),
     ("marmeládakaramealla", "N", "marmeladikaramelli", "seigmann", "fruit jelly sweet"),
     ("niehtit", "N", "pähkinöitä", "nøtter", "nuts"),
     ("juovlabeavdi", "N", "joulupöytä", "julebord", "Christmas table"),
     ("njálggesbeavdi", "N", "makeispöytä", "godteribord", "sweets table"),
     ("herskobeavdi", "N", "herkkupöytä", "delikatessebord", "table of delicacies"),
     ("ávvumállásat", "N", "juhla-ateria", "festmåltid", "festive meal"),
     ("borrat ilá olu", "Phr", "syödä liikaa", "spise for mye", "eat too much")]),
 ]),
 ("joulukoriste", "tree", ("Kuusi ja lahjat", "Juletre og gaver", "Christmas tree and presents"), [
   ("Joulukuusi", "Juletreet", "The Christmas tree", [
     ("juovlaguossa", "N", "joulukuusi", "juletre", "Christmas tree"),
     ("juovlamuorra", "N", "joulupuu", "juletre (tre)", "Christmas tree (wood)"),
     ("guossačuovggat", "N", "kuusenvalot", "juletrelys", "Christmas tree lights"),
     ("guossajuolgi", "N", "kuusenjalka", "juletrefot", "Christmas tree stand"),
     ("juovlanásti", "N", "joulutähti", "julestjerne", "Christmas star"),
     ("juovlačiŋat", "N", "joulukoristeet", "julepynt", "Christmas decorations"),
     ("divga", "N", "kulkunen", "bjelle", "sleigh bell"),
     ("eŋgel", "N", "enkeli", "engel", "angel"),
     ("beavdeliidni", "N", "pöytäliina", "bordduk", "tablecloth"),
     ("golle-", "Pref", "kultainen", "gull-", "golden"),
     ("silba-", "Pref", "hopeinen", "sølv-", "silver")]),
   ("Valot", "Lys", "Lights", [
     ("ginttal", "N", "kynttilä", "stearinlys", "candle"),
     ("ginttaljuolgi", "N", "kynttilänjalka", "lysestake", "candlestick"),
     ("juovlačuovggat", "N", "jouluvalot", "julelys", "Christmas lights"),
     ("likta", "N", "lyhty", "lykt", "lantern"),
     ("riššasákkit", "N", "tulitikut", "fyrstikker", "matches"),
     ("dolla", "N", "tuli", "ild", "fire")]),
   ("Lahjat ja kortit", "Gaver og kort", "Presents and cards", [
     ("juovlaskeaŋka", "N", "joululahja", "julegave", "Christmas present"),
     ("pakeahtta", "N", "paketti", "pakke", "parcel"),
     ("juovlabábir", "N", "joululahjapaperi", "gavepapir", "wrapping paper"),
     ("báddi", "N", "naru", "bånd", "string"),
     ("juovlagoarta", "N", "joulukortti", "julekort", "Christmas card")]),
   ("Joulupukki", "Julenissen", "Father Christmas", [
     ("juovlaáddjá", "N", "joulupukki", "julenisse", "Father Christmas"),
     ("donto", "N", "tonttu", "nisse", "elf")]),
 ]),
]

EXTRA = {
    "unnajuovllat": {"alt": ["juovlabeavdi"], "dial": "unnajuovllat (S), juovlabeavdi (N)"},
    "ráinnas": {"alt": ["buhtis"]},
    "juovlaláibi": {"alt": ["juovlalimpu"]},
    "juovlabábir": {"alt": ["juovlaskeaŋkabábir"]},
    "juovlačiŋat": {"alt": ["juovlahearvvat"], "lemma": "juovlačikŋa"},
    "juovlaáddjá": {"alt": ["juovlastállu", "juovlabuhkká", "juovlanigá"]},
    "juovlaruohta": {"lemma": "juovlaruohtta", "pos": "N"},
    "fuolkkit": {"lemma": "fuolki"}, "rusiinnat": {"lemma": "rusiidna"}, "mándelat": {"lemma": "mándel"},
    "luopmánat": {"lemma": "luomi"}, "meađđemat": {"lemma": "meađđen"}, "niehtit": {"lemma": "niehtti"},
    "njálgát": {"lemma": "njálggis"}, "ávvumállásat": {"lemma": "ávvumális"}, "riššasákkit": {"lemma": "riššasággi"},
    "guossačuovggat": {"lemma": "guossačuovga"}, "juovlačuovggat": {"lemma": "juovlačuovga"},
    "fiidnát gárvodan": {"lemma": "gárvodit", "pos": "V"}, "lávlut juovlalávlagiid": {"lemma": "lávlut", "pos": "V"},
    "cealkit juovlaráfi": {"lemma": "juovlaráfi", "pos": "N"}, "sávvat alcces(is)": {"lemma": "sávvat", "pos": "V"},
    "borrat ilá olu": {"lemma": "borrat", "pos": "V"}, "njálgga hádja": {"lemma": "hádja", "pos": "N"},
}
# Synonyymin perusmuoto, jos eri (monikko)
ALT_LEMMA = {"juovlahearvvat": "juovlahearva"}
# Ei peliin eikä harjoitukseen: yhdyssanan alkuosat
NO_DRILL = {"golle-", "silba-"}
# Norjannos oma (ei sanakirjasta), tarkistettava
NB_OMA = {"ruoktovuola", "juovlavuola", "bohccočoarbbealli", "lántolođá", "vuoivvaslođá", "rušpelođá", "buđetlođá",
          "batáhttalođá", "rosolla", "lávkesallit", "lássameašttirsallit", "sallitsaláhtta", "reahkkásaláhtta", "juovlahádja",
          "bihpporgáhkkoviessu", "juovlatortá", "juovlaláibi", "njálggesbeavdi", "herskobeavdi", "ávvumállásat", "juovlabábir",
          "guossačuovggat", "guossajuolgi", "donto", "juovladearvvahus", "juovlagáhtta", "juovlasávdnji", "juovlaliegga",
          "marmeládakaramealla", "loahppášbeaivi", "nubbi juovlabeaivi", "vilgesviidni"}

HINTS = {}
EX = {}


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
            if sme not in NO_DRILL:
                fis[fi.lower()] += 1
            lemma = EXTRA.get(sme, {}).get("lemma", sme)
            r = c.execute("SELECT id FROM dictionary WHERE sme_lemma = ?", (lemma,)).fetchone()
            bad = [w for w in re.findall(r"[\wáčđŋšŧžÁČĐŊŠŦŽ]+", sme) if not v.spell(w)]
            if not r or bad:
                print("TARKISTA", lst[0], sme, "| ei sanakirjassa" if not r else "", "| oikoluku:", " ".join(bad))
    print("sama suomennos useammalla:", [k for k, n in fis.items() if n > 1])
    print("sanoja", sum(len(words(l)) for l in LISTS))
