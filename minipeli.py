"""Minipeli: monivalintapelin sanat tiedostoon web/data/minipeli.json (web/minipeli.js).

Sanat ja tasot ovat tiedostossa minipeli_sanat.tsv (koottu ja tarkistettu 2026-11-11), käännökset sanakirjasta
(satni.db) tai sanastoista (web/data/sanastot.json). Erikoiskategoriat:
- järjestysluvut 1–100: GiellaLT lang-sme -analysaattorilla vahvistetut (sanastot.py:n apufunktiot),
- viikonpäivät, vuodenajat ja kuukaudet, värit ja kysymyssanat sanastoista,
- eläimet: samat 23 kuin Máhtte-pelissä (Máhtte-projektin data/starter-words.js).

Aja: python3 minipeli.py   (sanastot.py ja export_web_data.py ensin, koska käännökset tulevat niistä)
"""
import collections
import json
import os
import re
import sqlite3

import sanastot as S

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(SCRIPT_DIR, "web", "data", "minipeli.json")

from elaimet import ANIMALS, ANIMALS_EN  # sama sanasto Sanastot-listassa Eläimet (elaimet.py)
import paikkapeli
import marjat  # Marjat, hedelmät ja kasvikset (marjat.py, 2026-11-24): sama sanasto kuin Sanastot-listassa

# Norjan järjestysluvut 1–100 (bokmål)
NB_UNITS = ["", "første", "andre", "tredje", "fjerde", "femte", "sjette", "sjuende", "åttende", "niende"]
NB_TEENS = ["tiende", "ellevte", "tolvte", "trettende", "fjortende", "femtende", "sekstende", "syttende", "attende", "nittende"]
NB_TENS = ["", "", "tjue", "tretti", "førti", "femti", "seksti", "sytti", "åtti", "nitti"]
NB_TENS_ORD = ["", "", "tjuende", "trettiende", "førtiende", "femtiende", "sekstiende", "syttiende", "åttiende", "nittiende"]


def nb_ord(n):
    if n < 10:
        return NB_UNITS[n]
    if n < 20:
        return NB_TEENS[n - 10]
    if n < 100:
        return NB_TENS_ORD[n // 10] if n % 10 == 0 else NB_TENS[n // 10] + NB_UNITS[n % 10]
    return "hundrede"


def first(text, k=2):
    """Pilkkulistan k ensimmäistä (sulkeiden sisäiset pilkut eivät erota), sulkeet pois"""
    # "minä · minun · minulle" (pronominien sijamuodot) -> vain perusmuoto
    items = [re.sub(r"\s*\([^)]*\)", "", x).split(" · ")[0].strip() for x in re.split(r",\s*(?![^()]*\))", text or "")]
    items = [x for x in items if x][:k]
    if len(items) > 1 and len(items[0]) > 30:  # ensimmäinen on selitys, toinen tavallinen sana: vain toinen
        items = items[1:]
    # Toinen merkitys vain lyhyenä: pitkä selitys ("tavallisesti naaraspuolinen talvikko") sotkisi vaihtoehdot
    if len(items) > 1 and len(items[1]) > 22:
        items = items[:1]
    return ", ".join(items)


# Wiktionary-reitin epävarmat (monimerkityksiset) sanat: ei peliin (käyttäjä: vain varmat sanat)
WIKT_BAD = {"olmmošlaš", "gullát", "nákca", "ráđđeaddi", "bálkestit", "čilgehus", "oaffar", "lohpádus", "dubmet"}


def wikt_fi_nb():
    path = os.path.join(SCRIPT_DIR, "web", "lauseet-en-dict.json")
    d = json.load(open(path, encoding="utf-8")) if os.path.exists(path) else {}
    pos_of = {"noun": "N", "verb": "V", "adj": "A", "adv": "Adv"}
    idx = collections.defaultdict(set)
    for k, v in d.items():
        p = pos_of.get(k.split("|", 1)[1], "")
        for f in v.get("fi") or []:
            for n in v.get("nb") or []:
                idx[(f.lower(), n.lower(), p)].add(k)
    return {"d": d, "idx": idx}


def english(db, data, lists):
    """Englanninkielinen käyttöliittymä (2026-11-21): saamen sana -> englanti. Sanastojen sanoille sanastojen englanti,
    muille sanakirjan englanti ja sen puuttuessa konekäännös, jos kaikki kolme reittiä ovat samaa mieltä (eng_mt.tsv,
    taso 3). Sana ilman englantia jää englanniksi pois pelistä."""
    import konekaannos
    import sanastot_en
    from_lists = {}
    for l in lists.values():
        for r in l["rows"]:
            if r.get("en") and r["en"][0]:
                from_lists.setdefault(r["sme"][0]["w"][0], first(r["en"][0], 1))
    mt = {}
    for c in konekaannos.rivit("eng"):
        if c[3] == "3":
            mt.setdefault(c[0], first(c[2], 1))

    def dict_en(sme, pos):
        row = db.execute("""SELECT eng_translation FROM dictionary WHERE (sme_lemma = ? OR dial_same = ?)
                            AND COALESCE(eng_translation, '') <> '' ORDER BY (pos = ?) DESC, freq DESC LIMIT 1""", (sme, sme, pos)).fetchone()
        if not row:
            return ""
        # "to know" -> know; pitkä selitys ("bark at reindeer and drive them ...") ei kelpaa pelin vaihtoehdoksi
        items = [re.sub(r"^(to|a|an|the) ", "", x.strip()) for x in first(row[0].replace(";", ","), 2).split(",")]
        return ", ".join(x for x in items if x and len(x.split()) <= 3)
    wikt = wikt_fi_nb()

    def wikt_en(w):
        # Englannin Wiktionaryn käännöstaulukot (ihmisten tekemiä, web/lauseet-en-dict.json): englannin sana, jonka
        # suomen JA norjan käännös ovat molemmat pelisanan suomennos ja norjannos ja sanaluokka sama (käyttäjä 09.12.:
        # englanti samanveroiseksi). Tasapelissä sana, jonka rivillä on itse saamen sana, sitten laajemmin käännetty.
        if w[0] in WIKT_BAD:
            return ""
        poss = {p for (p,) in db.execute("SELECT pos FROM dictionary WHERE sme_lemma = ?", (w[0],))}
        sc = collections.Counter()
        for f in re.split(r"[,;]", w[1]):
            for n in re.split(r"[,;]", w[2]):
                f, n = f.strip().lower(), n.strip().lower()
                if not f or not n or "(" in f or "(" in n:
                    continue
                # Järjestetty (13.12.: joukkojen järjestys vaihtui ajosta toiseen, ja tasapeli luohkká = class / grade
                # ratkesi satunnaisesti): tasapelissä aakkosjärjestyksessä ensimmäinen
                for p in sorted(poss):
                    for k in sorted(wikt["idx"].get((f, n, p), ())):
                        sc[k] += 1
        if not sc:
            return ""
        d = wikt["d"]
        best = max(sc, key=lambda k: (sc[k], w[0] in (d[k].get("se") or []), sum(len(d[k].get(x) or []) for x in d[k])))
        return best.split("|")[0]
    en, src = {}, collections.Counter()
    for w in data["words"]:
        e = from_lists.get(w[0]) or dict_en(w[0], w[3]) or mt.get(w[0]) or wikt_en(w)
        if e:
            en[w[0]] = e
            src["list" if w[0] in from_lists else "dict" if dict_en(w[0], w[3]) else "mt" if mt.get(w[0]) else "wikt"] += 1
    # Aiheet omina karttoinaan: sama saamen sana voi olla kahdessa listassa eri merkityksessä (mii = me / mikä)
    cats = {"ordinals": {o[0]: sanastot_en.en_ord(o[3]) for o in data["cats"]["ordinals"]},
            "animals": {it[0]: ANIMALS_EN[it[0]] for it in data["cats"]["animals"] if it[0] in ANIMALS_EN},
            "berries": {it[0]: marjat.EN[it[0]] for it in data["cats"]["berries"]}}
    for k, lids in (("time", ("viikonpaivat", "vuodenajat", "kuukaudet")), ("colours", ("varit",)), ("questions", ("kysymykset",))):
        own = {r["sme"][0]["w"][0]: first(r["en"][0], 1) for lid in lids for r in lists[lid]["rows"] if r.get("en")}
        cats[k] = {it[0]: own[it[0]] for it in data["cats"][k] if it[0] in own}
    cats["nearfar"] = {r["sme"][0]["w"][0]: r["en"][0].split(" · ")[0] for r in lists["lahellajakaukana"]["rows"] if r.get("en")}
    for mode, lid in LIST_GAMES.items():
        cats[mode] = {it[0]: it[3] for it in list_games(lists, lid) if it[3]}
    for mode, lid in MERGE_INTO.items():
        for it in list_games(lists, lid):
            if it[3] and it[0] not in cats[mode]:
                cats[mode][it[0]] = it[3]
    data["enCats"] = cats
    print(f"Englanti: {len(en)} sanaa (sanoista {sum(src.values())} / {len(data['words'])}: sanastot {src['list']}, "
          f"sanakirja {src['dict']}, konekäännös {src['mt']}, Wiktionary fi+nb {src['wikt']})")
    return en


# Sanastojen pelit (2026-11-26): pelin tila -> sanaston id. Sanat ja käännökset sanastoista (perusmuoto, ensimmäinen
# merkitys). Ilmansuunnat jätettiin pois (käyttäjä); Poroista pois miessi ja čearpmat (suomeksi molemmat "vasa").
LIST_GAMES = {"daytime": "aika", "family": "suku", "weather": ("saa", "lumi"), "pronouns": "pronominit",
              "greetings": "tervehdykset", "herethere": "taallajatuolla", "beforeafter": "aikasanat",
              "smallwords": "sidesanat",
              # Arki (arki.py, 2026-11-26)
              # Arki yhtenä pelinä (käyttäjä 05.12.)
              "arki": ("kaupassa", "pankissa", "liikkeella"),
              "plants": "kasvit",
              # Kalastus ja metsästys (käyttäjä 06.12.)
              "fishing": "kalastus",
              # Ruoka ja Koti (1.4.0): yksi peli koko ryhmästä (käyttäjä 05.12.: 7–9 sanan pelit olivat liian helppoja)
              "ruoka": ("maito", "leipa", "liha", "kuivat", "juomat", "syominen"),
              "koti": ("talo", "huonekalut", "keittio", "sahko", "kylpyhuone", "tyokalut"),
              # Verbit sekä Keho, vaatteet ja tunteet (1.4.0): Vaatteet (10) ja Tunteet (9) Kehon peliin, liian pieniä omiksi
              "verbs": "verbit", "body": ("keho", "vaatteet", "tunteet"),
              # Olla: leat ja kieltoverbi (leat.py, 2026-11-28)
              "tobe": "leat",
              # Omistusliitteet (omistus.py, 2026-11-30)
              "possessive": "omistus",
              # Joulu (joulu.py, opettajan lista, käyttäjä 2026-12-09): yksi peli kolmesta listasta
              "christmas": ("joulu", "jouluruoka", "joulukoriste"),
              # Juhlat (käyttäjä 29.12.2026): sanastot juhlat.py:stä, kukin omana pelinään; pelin tunnus = sanaston tunnus
              "kansallispaiva": "kansallispaiva", "vuodenjuhlat": "vuodenjuhlat", "perhejuhlat": "perhejuhlat",
              # Kulkuneuvot, Rakennukset, Kirjat ja lehdet, Soittimet (aiheet.py, käyttäjä 30.12.2026): kukin omana pelinään
              "kulkuneuvot": "kulkuneuvot", "rakennukset": "rakennukset", "kirjatjalehdet": "kirjatjalehdet", "soittimet": "soittimet",
              # Porot ja poronhoito, Koulu (poronhoito.py, koulu.py, käyttäjä 2026-12-15): yksi peli kummastakin ryhmästä
              "reindeer": ("porot", "poronimet", "badjeolbmot", "suopunki", "laidun", "porosta"),
              "school": ("koulu", "koulupaiva", "koulutavarat", "kouluverbit"),
              # Sápmi (sapmi.py, 15.12.): kansat, maat, kielet ja paikkoja
              "sapmi": ("sapmi", "kielet", "paikat", "luontopaikat"),
              # Duodji ja luohti, Maisema (sapmi.py, 15.12.)
              "traditions": ("duodji", "luohti"), "landscape": "maisema"}
LIST_GAME_SKIP = {"miessi", "čearpmat", "Buori iehčanasvuođabeaivvi!", "golle-", "silba-"}  # + joulun yhdyssanan alkuosat  # itsenäisyyspäivä vain suomeksi (07.12.)
# Pienet pelit isompien osaksi (käyttäjä 05.12.): Porot Eläimiin, Tämä ja se Lähellä ja kaukana -peliin
# Porot omaan peliinsä (reindeer) 15.12., ei enää Eläimiin
MERGE_INTO = {"nearfar": "tamajase"}
# Sukulaissanat pelissä sanakirjan tarkalla merkityksellä (dict-sme-fin ja norjan käyttörajoitukset "om mors eldre
# søster" jne.), muuten kysymyksessä olisi kaksi oikeaa vastausta (täti, setä; käyttäjä hyväksyi 2026-11-26)
KIN = {"goaski": ("äidin vanhempi sisar", "mors eldre søster", "mother's elder sister"),
       "muoŧŧá": ("äidin nuorempi sisar", "mors yngre søster", "mother's younger sister"),
       "siessá": ("isän sisar", "fars søster", "father's sister"),
       "eahki": ("isän vanhempi veli", "fars eldre bror", "father's elder brother"),
       "čeahci": ("isän nuorempi veli", "fars yngre bror", "father's younger brother"),
       "eanu": ("eno", "mors bror", "mother's brother")}


# Sanastot, joiden pelissä ovat kaikki rivin muodot eivätkä vain ensimmäinen (pronominien sijamuodot)
ALL_FORMS_GAMES = ("pronominit",)


def list_games(lists, lid):
    """Pelin sanat yhdestä tai useammasta sanastosta (sama saamen sana vain kerran)."""
    out, seen = [], set()
    for x in (lid if isinstance(lid, tuple) else (lid,)):
        for it in list_game(lists[x]):
            if it[0] not in seen:
                seen.add(it[0]); out.append(it)
    return out


def list_game(lst):
    """[[saame, suomi, norja, englanti], ...] sanaston riveistä: rivin ensimmäinen sana ja käännösten perusmuoto
    (kuka · kenen -> kuka). Sama saamen sana vain kerran (dát = tämä ja nämä: vain ensimmäinen merkitys)."""
    base = lambda t: (t or "").split(" · ")[0].strip()
    out, seen = [], set()
    if lst["id"] in ALL_FORMS_GAMES:
        # Pronominit (käyttäjä 2026-11-29): kaikki rivin muodot (mun, mu, munnje, mus, muinna) omina sanoinaan;
        # käännösten osat " · "-erottimella samassa järjestyksessä (minä · minun · minulle · minulla · minun kanssani)
        for r in lst["rows"]:
            parts = {k: (r.get(k) or [""])[0].split(" · ") for k in ("fi", "nb", "en")}
            for i, sme in enumerate(r["sme"][0]["w"]):
                if sme in seen:
                    continue
                fi, nb, en = (parts[k][i].strip() if i < len(parts[k]) else "" for k in ("fi", "nb", "en"))
                if fi and nb:
                    seen.add(sme)
                    out.append([sme, fi, nb, en])
        return out
    for r in lst["rows"]:
        sme = r["sme"][0]["w"][0]
        if sme in seen or sme in LIST_GAME_SKIP:
            continue
        seen.add(sme)
        fi, nb, en = base((r.get("fi") or [""])[0]), base((r.get("nb") or [""])[0]), base((r.get("en") or [""])[0])
        if sme in KIN:
            fi, nb, en = KIN[sme]
        # Norjannos voi puuttua (badjealmmái, 16.12.): peli näyttää sanan suomeksi ja englanniksi, norjaksi ohittaa
        if fi:
            out.append([sme, fi, nb, en])
    return out


def ordinals():
    cands = {n: S.ord_candidates(n) for n in range(1, 101)}
    ana = S.look(S.ANA, sorted({c for v in cands.values() for c in v}))
    out = []
    for n in range(1, 101):
        o = next((x for x in cands[n] if any("+Ord" in a for a in ana.get(x, []))), None)
        if not o:
            print(f"HUOM: järjestysluku {n} ei vahvistunut: {cands[n]}")
            continue
        out.append([o, S.fi_ord(n), nb_ord(n), n])
    return out


# Kirjoitusasut, jotka kirjoituspeli hyväksyy täysin oikeiksi (sihkkar = sihkar, ihttin = ihtin): sanakirjan muu sana,
# jolla on sama sanaluokka ja täsmälleen sama korpusfrekvenssi (korpuslaskenta on yhdistänyt ne yhdeksi sanaksi) ja
# enintään kaksi kirjainta eroa. Lisäksi käsin tarkistetut parit.
EXTRA_VARIANTS = {"veahá": ["vehá"]}


def _lev(a, b):
    prev = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        cur = [i]
        for j, y in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x != y)))
        prev = cur
    return prev[-1]


def variants(db, sme):
    r = db.execute("SELECT pos, freq FROM dictionary WHERE sme_lemma = ? AND freq > 0 ORDER BY freq DESC LIMIT 1", (sme,)).fetchone()
    # Saman sanan kirjoitusasu (kirjoitusasut.tsv): tomáhta = tomáhtta, sihkar = sihkkar
    found = [x[0] for x in db.execute("SELECT sme_lemma FROM dictionary WHERE dial_same = ? AND dialect = 'variant'", (sme,))]
    found += [x[0] for x in db.execute("SELECT dial_same FROM dictionary WHERE sme_lemma = ? AND dialect = 'variant'", (sme,))]
    if r:
        found += sorted(x[0] for x in db.execute("SELECT DISTINCT sme_lemma FROM dictionary WHERE pos = ? AND freq = ? AND sme_lemma != ?",
                                                  (r[0], r[1], sme)) if _lev(x[0], sme) <= 2 and x[0] not in found)
    found = list(dict.fromkeys(x for x in found if x != sme))
    return found + [x for x in EXTRA_VARIANTS.get(sme, []) if x not in found]


# --- Inarinsaame (smn_words.py: kahden lähteen tarkistus, sama kuin sanastoissa) ---
# Tarkistamattomat sanat: minipeli_smn_tarkistus.tsv. Järjestysluvut puuttuvat (inarinsaamen generaattoria ei ole).
SMN_REVIEW = os.path.join(SCRIPT_DIR, "minipeli_smn_tarkistus.tsv")
SMN_MIN_CAT = 6
PRONOUN_BASES = {"mun", "don", "son", "moai", "doai", "soai", "mii", "dii", "sii"}  # aiheesta tehdään peli vain, jos sanoja on vähintään näin monta


def inari(db, data):
    import smn_words
    picker = smn_words.InariPicker(db, SMN_REVIEW, "minipelisanat")
    if not picker.available:
        print("Inarinsaame: dict-smn-fin puuttuu (hae_sanakirjat.sh), ohitetaan")
        return None

    sme_of = {}  # inarin sana -> pohjoissaamen sana (englanti pohjoissaamen sanan mukaan)

    def conv(items, fi_i=1):
        out = []
        for it in items:
            smn, why, piv = picker.pick(it[0], it[fi_i], it[3] if len(it) > 3 and isinstance(it[3], str) else None, it[2])
            if smn:
                out.append([smn] + list(it[1:]))
                sme_of.setdefault(smn, it[0])
        return out
    # Sama inarinsaamen sana kahdelle pohjoissaamen sanalle (áddjá, áhčči -> äijih?): vain kerran, aloittelijataso ensin
    words, seen = [], set()
    for w in sorted((w[:5] for w in conv(data["words"])), key=lambda w: w[4]):
        if w[0] not in seen:
            seen.add(w[0])
            words.append(w)
    cats = {}
    # Kaikki aiheet paitsi järjestysluvut (ei inarin generaattoria) ja kello (vain pohjoissaame); sanastojen pelit
    # samalla kahden lähteen tarkistuksella kuin sanastojen inarin sanat (käyttäjä 2026-11-26: vain sanoja, ei lauseita)
    for k in [k for k in data["cats"] if k not in ("ordinals",)]:
        lst, seen_k = [], set()
        # Sama inarin sana kahdelle pohjoissaamen sanalle (nuuvt = návt ja nu, tondiet = danne ja danin): vain kerran,
        # muuten kysymyksessä olisi kaksi oikeaa vastausta
        items = data["cats"][k]
        if k == "pronouns":
            # Inarissa vain perusmuodot (mun, tun …): sijamuotoja ei ole tarkistettu kahdesta lähteestä
            items = [it for it in items if it[0] in PRONOUN_BASES]
        for w in conv(items):
            if w[0] not in seen_k:
                seen_k.add(w[0])
                lst.append(w)
        if len(lst) >= SMN_MIN_CAT:
            cats[k] = lst
    picker.save()
    lv = [w[4] for w in words]
    print(f"Inarinsaame: {len(words)} sanaa ({lv.count(1)} aloittelija), aiheet {', '.join(f'{k} {len(v)}' for k, v in cats.items())}; "
          + picker.summary())
    en, en_cats = data.get("en", {}), data.get("enCats", {})
    # Inarin aiheissa sama inarin sana -> pohjoissaamen sana -> aiheen englanti
    return {"words": words, "cats": cats, "en": {smn: en[sme] for smn, sme in sme_of.items() if sme in en},
            "enCats": {k: {smn: v[sme] for smn, sme in sme_of.items() if sme in v} for k, v in en_cats.items()}}


# Tavutus pitkille sanoille (yli 11 merkkiä), jotta kapealla näytöllä sana katkeaa oikeasta kohdasta tavuviivalla
# (kolmas|kymmenes|ensimmäinen) eikä mielivaltaisesta kirjaimesta (kolmaskymmenesen|simmäinen). Tavutettu muoto
# erillisenä karttana (data["hy"], sana -> sana pehmein tavuviivoin U+00AD): vastausten tarkistus käyttää yhä
# alkuperäisiä sanoja (minipeli.js: peliHy vain näyttöön).
#   suomi: Voikko (yhdyssanan rajat STRUCTURE-kentästä, pitkien osien sisällä myös tavurajat)
#   pohjoissaame: GiellaLT:n LibreOffice-tavutuskuviot (lang-sme/tools/hyphenators/hyph_se.dic, Liangin algoritmi)
#   norja ja inarinsaame: ei tavutusta (lyhyitä tai ei kuvioita)
HYPH_MIN_LEN = 12
SHY = "\u00ad"
SME_PATTERNS = os.path.join(SCRIPT_DIR, "lang-sme", "tools", "hyphenators", "hyph_se.dic")


def _load_liang(path):
    patterns = {}
    with open(path, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line == "UTF-8" or line.split()[0].isupper():
                continue
            letters = re.sub(r"\d", "", line)
            points = [0] * (len(letters) + 1)
            i = 0
            for ch in line:
                if ch.isdigit():
                    points[i] = int(ch)
                else:
                    i += 1
            patterns[letters] = points
    return patterns


def _liang_points(word, patterns, left=2, right=2):
    w = "." + word.lower() + "."
    points = [0] * (len(w) + 1)
    for i in range(len(w)):
        for j in range(i + 1, len(w) + 1):
            pat = patterns.get(w[i:j])
            if pat:
                for k, v in enumerate(pat):
                    points[i + k] = max(points[i + k], v)
    # points[i + 1] = katkokohta ennen word[i]
    return [i for i in range(left, len(word) - right + 1) if points[i + 1] % 2 == 1]


def _insert(word, cuts):
    out, prev = [], 0
    for c in sorted(set(cuts)):
        out.append(word[prev:c]); prev = c
    out.append(word[prev:])
    return SHY.join(out)


def _fi_cuts(word, voikko):
    syl = []
    pos = 0
    for ch in voikko.hyphenate(word):
        if ch == "-":
            syl.append(pos)
        else:
            pos += 1
    analyses = voikko.analyze(word)
    structure = analyses[0].get("STRUCTURE", "") if analyses else ""
    parts, pos = [], 0
    for ch in structure:
        if ch == "=":
            if pos:
                parts.append(pos)
        else:
            pos += 1
    if not parts:
        return syl
    # Yhdyssanan rajat; pitkien osien (yli 12 merkkiä) sisällä myös tavurajat
    bounds = [0] + parts + [len(word)]
    cuts = list(parts)
    for a, b in zip(bounds, bounds[1:]):
        if b - a > 12:
            cuts += [c for c in syl if a + 2 <= c <= b - 2]
    return cuts


def hyphenation_map(data):
    import libvoikko
    voikko = libvoikko.Voikko("fi")
    sme = _load_liang(SME_PATTERNS) if os.path.exists(SME_PATTERNS) else None
    out = {}
    rows = list(data["words"]) + [r for lst in data["cats"].values() for r in lst]
    for r in rows:
        for idx, lang in ((0, "sme"), (1, "fin")):
            for tok in re.findall(r"[^\s,;/()]+", str(r[idx])):
                if len(tok) < HYPH_MIN_LEN or tok in out:
                    continue
                if lang == "fin":
                    cuts = _fi_cuts(tok, voikko)
                elif sme:
                    cuts = _liang_points(tok, sme)
                else:
                    cuts = []
                if cuts:
                    out[tok] = _insert(tok, cuts)
    return out


def main():
    lists = {l["id"]: l for l in json.load(open(os.path.join(SCRIPT_DIR, "web", "data", "sanastot.json"), encoding="utf-8"))["lists"]}
    sanasto = {}
    for l in lists.values():
        for r in l["rows"]:
            for x in r.get("sme", [])[:1]:
                sanasto.setdefault(x["w"][0], (first(", ".join(x for x in (r.get("fi") or []) if x), 1), first(", ".join(x for x in (r.get("nb") or []) if x), 1), l["id"]))
    db = sqlite3.connect(os.path.join(SCRIPT_DIR, "satni.db"))
    words, missing = [], []
    for line in open(os.path.join(SCRIPT_DIR, "minipeli_sanat.tsv"), encoding="utf-8"):
        if line.startswith("#") or not line.strip():
            continue
        cols = line.rstrip("\n").split("\t")
        sme, lvl = cols[0], cols[1]
        fi_own, nb_own = (cols + ["", ""])[2:4]  # pelin oma käännös, kun sanakirjan kaksi ensimmäistä johtavat harhaan
        if sme in sanasto:
            # Sanastojen sanoille väärät vaihtoehdot samasta listasta (kuukaudet keskenään): ryhmä "s:<lista>"
            fi, nb, lid = sanasto[sme]
            pos = "s:" + lid
        else:
            # Myös saman sanan toinen kirjoitusasu (kirjoitusasut.tsv, dialects.py: dial_same): sihkkar = sihkar
            row = db.execute("""SELECT pos, finnish_translation, nob_translation FROM dictionary WHERE (sme_lemma = ?
                               OR dial_same = ?) AND pos IN ('N','V','A','Adv') ORDER BY sme_lemma = ? DESC, freq DESC LIMIT 1""",
                             (sme, sme, sme)).fetchone()
            if not row:
                missing.append(sme)
                continue
            pos, fi, nb = row[0], first(row[1]), first(row[2])
        fi, nb = fi_own or fi, nb_own or nb
        if fi and nb:
            w = [sme, fi, nb, pos, int(lvl)]
            v = variants(db, sme)
            if v:
                w.append(v)
            words.append(w)
    time = []
    for lid, sub in (("viikonpaivat", "day"), ("vuodenajat", "season"), ("kuukaudet", "month")):
        for r in lists[lid]["rows"]:
            time.append([r["sme"][0]["w"][0], first(r["fi"][0], 1), first(r["nb"][0], 1), sub])
    colours = [[r["sme"][0]["w"][0], r["fi"][0], r["nb"][0]] for r in lists["varit"]["rows"]]
    # galles = "hva tid", goas = "når": norjassa eri vastaukset (ei tarkennetta sulkeissa)
    # Vain perusmuoto ja sen käännös: Kysymyssanat-listan rivillä voi olla taivutusmuotoja (kuka · kenen · kenelle …)
    base = lambda t: t.split(" · ")[0]
    questions = [[r["sme"][0]["w"][0], base(r["fi"][0]), base(r["nb"][0])] for r in lists["kysymykset"]["rows"]]
    # Lähellä ja kaukana (2026-11-25): 13 osoittavaa sanaa, merkitys sulkeineen (se (luonasi) ≠ se), jotta vaihtoehdot
    # erottuvat; vain perusmuoto (dát, ei dán)
    nearfar = [[r["sme"][0]["w"][0], base(r["fi"][0]), base(r["nb"][0])] for r in lists["lahellajakaukana"]["rows"]]
    data = {"words": words, "cats": {"ordinals": ordinals(), "time": time, "colours": colours, "questions": questions,
                                     "animals": [list(a) for a in ANIMALS], "berries": [list(a) for a in marjat.WORDS], "nearfar": nearfar}}
    lg = {mode: list_games(lists, lid) for mode, lid in LIST_GAMES.items()}
    for mode, items in lg.items():
        data["cats"][mode] = [it[:3] for it in items]
    for mode, lid in MERGE_INTO.items():
        have = {it[0] for it in data["cats"][mode]}
        data["cats"][mode] += [it[:3] for it in list_games(lists, lid) if it[0] not in have]
    data["en"] = english(db, data, lists)
    # Inarinsaame (asetuksista valittava, kokeellinen): samat käsitteet, sana kahdesta lähteestä tarkistettuna
    data["smn"] = inari(db, data)
    data["hy"] = hyphenation_map(data)
    data["paikat"] = paikkapeli.pelidata()  # Paikannimet-peli (web/paikkapeli.js)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    lv = [w[4] for w in words]
    print(f"{OUT}: {len(words)} sanaa ({lv.count(1)} aloittelija), järjestysluvut {len(data['cats']['ordinals'])}, "
          f"aika {len(time)}, värit {len(colours)}, kysymyssanat {len(questions)}, eläimet {len(ANIMALS)}, marjat {len(marjat.WORDS)}, {os.path.getsize(OUT)} tavua")
    if missing:
        print("HUOM: ei sanakirjassa:", missing)


if __name__ == "__main__":
    main()
