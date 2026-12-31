"""Saamen kartan aineisto: web/kartta.json ja web/kartta-sanat.json (kartta.js: Lisää -> Sápmi).

Lähteet:
  Norja   Kartverket, Stedsnavn (CC BY 4.0): lahteet/kartverket_stedsnavn_4258.zip (ks. kartverket_names.py)
  Suomi   Maanmittauslaitos, Paikannimet-aineisto 9/2026 (CC BY 4.0): kartta_suomi.py:n tekemä tiedosto, ympäristömuuttuja MML_PAIKANNIMET
  Ruotsi  sovelluksen omat sanat, sijainti Wikidatasta (CC0): kartta_ruotsi.tsv. Lantmäterietin Ortnamn (CC BY 4.0)
          lisätään myöhemmin lukijalla lue_ruotsi(): sama rivimuoto kuin muilla, muu koodi ei muutu.
  Nimet   kartta_nimet.tsv: pohjoissaamen nimiä, jotka puuttuvat Suomen aineistosta (Wikidata, CC0)
  Nähtävyydet  kartta_nahtavyydet.tsv (Wikidata, CC0) ja merkinnät kartalla jo oleviin paikkoihin kartta_merkit.tsv
          (Museovirasto RKY, CC BY 4.0; Riksantikvaren, NLOD 2.0)
  Pohja (rannikko, järvet, joet, tiet, rajat) tulee kartta_pohja.py:stä.

Käyttö: MML_PAIKANNIMET=... python3 kartta_data.py [--raportti]
"""
import collections
import json
import math
import os
import sqlite3
import struct
import sys
import xml.etree.ElementTree as ET
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "web", "kartta.json")
NO_ZIP = os.path.join(HERE, "lahteet", "kartverket_stedsnavn_4258.zip")
CACHE = os.environ.get("KARTTA_CACHE", "")  # Norjan 2,6 Gt:n GML luetaan kerran

# ---- Projektio: Lambertin oikeakulmainen kartio (pallo), 64° ja 70°, keskimeridiaani 23°. Yksikkö 50 m, y alaspäin.
R, L0, P0 = 6371000.0, math.radians(23), math.radians(67)
_p1, _p2 = math.radians(64), math.radians(70)
_t = lambda p: math.tan(math.pi / 4 + p / 2)
_N = math.log(math.cos(_p1) / math.cos(_p2)) / math.log(_t(_p2) / _t(_p1))
_F = math.cos(_p1) * _t(_p1) ** _N / _N
_R0 = R * _F / _t(P0) ** _N
X0, Y0, UNIT = 900000, 700000, 50  # kartan vasen yläkulma keskipisteestä (m)
W, H = 34000, 28000  # 1700 x 1400 km


def proj(lon, lat):
    rho = R * _F / _t(math.radians(max(40, min(85, lat)))) ** _N
    th = _N * (math.radians(lon) - L0)
    return ((rho * math.sin(th) + X0) / UNIT, (Y0 - (_R0 - rho * math.cos(th))) / UNIT)


def tm35(e, n):
    """ETRS-TM35FIN (EPSG:3067) -> lon, lat."""
    a, f, k0 = 6378137.0, 1 / 298.257222101, 0.9996
    e2 = f * (2 - f); ep = e2 / (1 - e2); m = n / k0
    mu = m / (a * (1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256))
    e1 = (1 - math.sqrt(1 - e2)) / (1 + math.sqrt(1 - e2))
    p = (mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * math.sin(2 * mu) + (21 * e1 ** 2 / 16 - 55 * e1 ** 4 / 32) * math.sin(4 * mu)
         + 151 * e1 ** 3 / 96 * math.sin(6 * mu))
    c, t = ep * math.cos(p) ** 2, math.tan(p) ** 2
    n1 = a / math.sqrt(1 - e2 * math.sin(p) ** 2); r1 = a * (1 - e2) / (1 - e2 * math.sin(p) ** 2) ** 1.5
    d = (e - 500000) / (n1 * k0)
    lat = p - n1 * math.tan(p) / r1 * (d * d / 2 - (5 + 3 * t + 10 * c - 4 * c * c - 9 * ep) * d ** 4 / 24)
    lon = (d - (1 + 2 * t + c) * d ** 3 / 6 + (5 - 2 * c + 28 * t - 3 * c * c + 8 * ep + 24 * t * t) * d ** 5 / 120) / math.cos(p)
    return 27 + math.degrees(lon), math.degrees(lat)


# ---- Lajit (nimet kolmella kielellä i18n:n tapaan kartta.js:ssä: KARTTA_LAJIT samassa järjestyksessä)
LAJIT = ["kunta", "kaupunki", "kyla", "talo", "jarvi", "joki", "puro", "lahti", "vuono", "salmi", "koski", "suvanto", "tunturi",
         "maki", "niemi", "saari", "laakso", "sola", "suo", "metsa", "kangas", "ranta", "kivi", "alue", "suojelu", "tupa",
         "jaatikko", "tie", "matalikko", "muu", "meri", "lahde", "maakunta", "kirkko", "museo", "kulttuuri", "perinto"]
_no = {
    "kunta": "kommune", "maakunta": "fylke", "kaupunki": "by", "kyla": "tettsted tettbebyggelse bygdelagBygd grend bydel poststed",
    "talo": "gard bruk navnegard", "jarvi": "innsjø vann tjern gruppeAvVann gruppeAvTjern pytt lon delAvInnsjø",
    "joki": "elv", "puro": "bekk", "lahti": "vikISjø vik våg vågISjø botn", "vuono": "fjord", "salmi": "sundISjø sund os",
    "koski": "stryk foss", "suvanto": "høl", "tunturi": "fjell topp vidde fjellområde rygg",
    "maki": "ås haug berg høyde bakke li fjellside hylle hei", "niemi": "nesISjø nes nesVedElver halvøy halvøyISjø",
    "saari": "øy øyISjø holme holmeISjø øygruppeISjø holmegruppeISjø øyr", "laakso": "dal søkk senkning juv", "sola": "skar eid eidISjø fjellovergang",
    "suo": "myr", "metsa": "skog skogområde skogholt utmark", "kangas": "slette mo eng jorde setervoll elvemel",
    "ranta": "strand strandISjø sand", "kivi": "stein heller", "alue": "landskapsområde", "suojelu": "verneområde",
    "tupa": "turisthytte seterStøl", "jaatikko": "isbre fonn", "tie": "sti traktorveg vad", "lahde": "kilde",
    "matalikko": "grunne grunneISjø skjær skjærISjø båeISjø",
    "muu": "gammelBosettingsplass fjellkant ur stup annenTerrengdetalj annenVanndetalj annenKulturdetalj offersted tuft sjødetalj "
           "fiskeplassISjø skredområde",
}
NO_LAJI = {t: k for k, v in _no.items() for t in v.split()}
FI_LAJI = {110: "tie", 305: "kivi", 310: "kivi", 315: "muu", 320: "kangas", 325: "metsa", 330: "suo", 335: "tunturi", 340: "laakso",
           345: "niemi", 350: "saari", 390: "muu", 400: "lahde", 410: "jarvi", 415: "lahti", 420: "joki", 425: "suvanto",
           430: "matalikko", 435: "koski", 490: "muu", 500: "tupa", 550: "kunta", 560: "kyla", 570: "talo", 602: "suojelu",
           604: "suojelu", 612: "kivi", 630: "suojelu"}
FI_KUNTA = {47: "Eanodat – Enontekiö", 148: "Anár – Inari", 261: "Gihttel – Kittilä", 273: "Kolari", 498: "Muoná – Muonio",
            742: "Suovvaguoika – Savukoski", 758: "Soađegilli – Sodankylä", 890: "Ohcejohka – Utsjoki"}
ASUTUS = {"kunta", "kaupunki", "kyla"}
# Nimi voi osoittaa pyhää paikkaa tai hautaa: tarkkaa sijaintia ei näytetä (käyttäjän päätös 29.12.2026). Suurempien paikkojen nimet jäävät
POIS_NIMET = {"Sieidi", "Geađgesieidi", "Sieidikeđgi", "Jámešhávdi", "Hávdedievvá", "Ruoššahávdedievvá", "Bassičearru"}
KIELET = ["sme", "smn", "sms", "smj", "sma"]
# Taso 1 (kaukaa) - 7 (lähimpänä). Norja: sortering A..N; Suomi: suurin mittakaava, jossa nimi näkyy
NO_TASO = {**dict.fromkeys("MNK", 1), "J": 2, "I": 3, "H": 4, "G": 4, "F": 5, "E": 6, "D": 7, "C": 7, "B": 7, "A": 7}
FI_TASO = {4500000: 1, 2000000: 2, 1000000: 3, 500000: 3, 250000: 4, 100000: 5, 50000: 6, 25000: 7, 0: 7}


def lue_norja(sanat):
    """-> [dict(nimet={kieli: nimi}, vir=norjankielinen, laji, taso, kunta, lon, lat, maa)]"""
    rows = []
    if CACHE and os.path.exists(CACHE):
        rows = [json.loads(l) for l in open(CACHE, encoding="utf-8")]
    else:
        loc = lambda t: t.rsplit("}", 1)[-1]
        with zipfile.ZipFile(NO_ZIP) as z, z.open(next(n for n in z.namelist() if n.endswith(".gml"))) as f:
            it = ET.iterparse(f, events=("start", "end")); _, root = next(it)
            for ev, el in it:
                if ev != "end" or loc(el.tag) != "Sted":
                    continue
                r = {"n": []}
                for x in el.iter():
                    t = loc(x.tag)
                    if t in ("navneobjekttype", "kommunenavn", "sortering") and t not in r:
                        r[t] = (x.text or "").strip()
                    elif t in ("pos", "posList") and "pos" not in r:
                        p = x.text.split(); m = len(p) // 4 * 2; r["pos"] = p[m:m + 2]
                    elif t == "Stedsnavn":
                        d = {}
                        for y in x.iter():
                            u = loc(y.tag)
                            if u in ("språk", "navnestatus", "skrivemåtestatus", "komplettskrivemåte"):
                                d.setdefault(u, []).append((y.text or "").strip())
                        r["n"].append(d)
                if any("samisk" in l for d in r["n"] for l in d.get("språk", [])):
                    rows.append(r)
                root.clear()
        if CACHE:
            with open(CACHE, "w", encoding="utf-8") as g:
                g.writelines(json.dumps(r, ensure_ascii=False) + "\n" for r in rows)
    kieli = {"nordsamisk": "sme", "skoltesamisk": "sms", "lulesamisk": "smj", "sørsamisk": "sma", "norsk": "nob"}
    out, pois = [], collections.Counter()
    for r in rows:
        laji = NO_LAJI.get(r["navneobjekttype"])
        if not laji:
            pois["laji " + r["navneobjekttype"]] += 1; continue
        nimet = {}
        vnob = {n for d in r["n"] if d["språk"][0] == "norsk" for n in d["komplettskrivemåte"]}
        for status in ("hovednavn", "sidenavn"):
            for d in r["n"]:
                k = kieli.get(d["språk"][0])
                if not k or d["navnestatus"][0] != status or k in nimet:
                    continue
                # Vain hyväksytyt kirjoitusasut: vahvistettu ensin, sitten muu hyväksytty
                # Ehdotettu nimi (foreslått) vain, jos sanakirjassa on sama nimi samalle paikalle (toinen lähde)
                for ok in ("vedtatt", "godkjent", "foreslått"):
                    n = next((n for n, s in zip(d["komplettskrivemåte"], d["skrivemåtestatus"])
                              if s == ok and (ok != "foreslått" or k == "nob" or vnob & sanat.get(n, set()))), None)
                    if n:
                        nimet[k] = n; break
        vir = nimet.pop("nob", "")
        if not nimet:
            pois["ei hyväksyttyä nimeä"] += 1; continue
        la, lo = map(float, r["pos"])
        s = NO_TASO[r["sortering"][-1]]
        # Norjan rekisteri nostaa vuonot ja saaret kaupunkien tasolle: asutus ensin, luonto askeleen myöhemmin
        if laji not in ASUTUS: s = min(7, s + (2 if s == 1 and laji != "maakunta" else 1))
        elif laji == "kyla": s = max(s, 2)
        out.append(dict(nimet=nimet, vir=vir, laji=laji, taso=s if laji != "kunta" else 3,
                        kunta=" – ".join(r.get("kommunenavn", "").split(" - ")[:2]), lon=lo, lat=la, maa="NO"))
    return out, pois


def lue_suomi():
    c = sqlite3.connect("file:" + os.environ["MML_PAIKANNIMET"] + "?mode=ro&immutable=1", uri=True)
    P = {}
    q = """SELECT paikkaID, kirjoitusasu, kieliKoodi, paikkatyyppiKoodi, mittakaavarelevanssiKoodi, kuntaKoodi, geom, paikannimiStatusKoodi
           FROM Paikannimi WHERE paikkaID IN (SELECT paikkaID FROM Paikannimi WHERE kieliKoodi IN ('sme','smn','sms')) ORDER BY fid"""
    out, pois = {}, collections.Counter()
    for pid, n, k, typ, mk, ku, g, st in c.execute(q):
        laji = FI_LAJI.get(typ)
        if not laji:
            pois[f"laji {typ}"] += 1; continue
        if pid not in out:
            lo, la = tm35(*struct.unpack("<dd", g[-16:]))
            out[pid] = dict(nimet={}, vir="", laji=laji, taso=FI_TASO[mk], kunta=FI_KUNTA.get(ku, ""), lon=lo, lat=la, maa="FI")
        r = out[pid]
        if k == "fin":
            r["vir"] = r["vir"] or n
        elif k in KIELET:
            r["nimet"].setdefault(k, n)
        r["taso"] = min(r["taso"], FI_TASO[mk])
    return [r for r in out.values() if r["nimet"]], pois


def lue_ruotsi():
    """kartta_ruotsi.tsv: sme, ruotsi, laji, taso, lon, lat (Ruotsi ja oman listan Venäjän paikat)."""
    out = []
    for l in open(os.path.join(HERE, "kartta_ruotsi.tsv"), encoding="utf-8"):
        if l.strip() and not l.startswith("#"):
            sme, sv, laji, taso, lo, la, maa = l.rstrip("\n").split("\t")
            out.append(dict(nimet={"sme": sme}, vir=sv, laji=laji, taso=int(taso), kunta="", lon=float(lo), lat=float(la), maa=maa))
    return out


def _tsv(nimi):
    for l in open(os.path.join(HERE, nimi), encoding="utf-8"):
        if l.strip() and not l.startswith("#"):
            yield l.rstrip("\n").split("\t")


def lisaa_nimet(fi):
    """kartta_nimet.tsv: pohjoissaamen nimi Suomen rekisterin paikalle. Paikan on löydyttävä yksiselitteisesti."""
    for vir, laji, lo, la, sme in _tsv("kartta_nimet.tsv"):
        c = [r for r in fi if r["vir"] == vir and r["laji"] == laji
             and (lo == "-" or math.dist(proj(r["lon"], r["lat"]), proj(float(lo), float(la))) < 40)]
        if len(c) != 1 or c[0]["nimet"].get("sme", sme) != sme:
            raise SystemExit(f"kartta_nimet.tsv: {vir} ({laji}): {[(r['nimet'], r['lon'], r['lat']) for r in c]}")
        c[0]["nimet"]["sme"] = sme


# Merkit kartta.js:n järjestyksessä (KARTTA_MERKKI); 0 = vain linkki tai nimet
MERKIT = ["linkki", "aita", "kausikyla", "inari", "koltta", "asutus", "ymparisto", "paikka", "perinto"]


def lisaa_nahtavyydet(rows):
    """Nähtävyydet omina paikkoinaan ja merkit niille, jotka ovat jo kartalla: r["koh"] = [merkki, linkki]."""
    for nimi_laji in _tsv("kartta_merkit.tsv"):
        merkki, nimi, laji, lo, la, url = nimi_laji
        x, y = proj(float(lo), float(la))
        c = [r for r in rows if r["laji"] == laji and nimi in r["nimet"].values() and math.hypot(r["x"] - x, r["y"] - y) < 40]
        if len(c) != 1:
            raise SystemExit(f"kartta_merkit.tsv: {nimi} ({laji}): {len(c)} paikkaa")
        c[0]["koh"] = [MERKIT.index(merkki), url]
    for laji, *nimet, fi, nb, en, lo, la, maa, url in _tsv("kartta_nahtavyydet.tsv"):
        x, y = proj(float(lo), float(la))
        rows.append(dict(nimet={k: v for k, v in zip(KIELET, nimet) if v}, vir={"FI": fi, "NO": nb}.get(maa, en), laji=laji,
                         taso=4 if laji == "suojelu" else 5, kunta="", lon=float(lo), lat=float(la), maa=maa, x=x, y=y, koh=[0, url],
                         fi=fi, nb=nb, en=en))


def yhdista(rows):
    """Sama nimi, sama lajiryhmä, lähekkäin -> yksi piste. Kunta ja sen kylä: yksi piste, molemmat lajit (r["kunta_kyla"])."""
    ryhma = lambda l: "as" if l in ASUTUS else "vesi" if l in ("joki", "puro") else l
    by = collections.defaultdict(list)
    for r in sorted(rows, key=lambda r: (r["taso"], r["laji"] == "kunta")):
        r["x"], r["y"] = proj(r["lon"], r["lat"])
        n = next(r["nimet"][k] for k in KIELET if k in r["nimet"])
        for o in by[(n, ryhma(r["laji"]))]:
            d = math.hypot(o["x"] - r["x"], o["y"] - r["y"]) * UNIT / 1000
            raja = 40 if "kunta" in (r["laji"], o["laji"]) else 4 if ryhma(r["laji"]) != "vesi" else 250 if n in ("Deatnu", "Anárjohka") and o["maa"] != r["maa"] else 6
            if d < raja:
                if "kunta" in (r["laji"], o["laji"]) and r["laji"] != o["laji"]:
                    o["kunta_kyla"] = True
                    if o["laji"] == "kunta":
                        o["laji"], o["x"], o["y"] = r["laji"], r["x"], r["y"]
                for k, v in r["nimet"].items():
                    o["nimet"].setdefault(k, v)
                if r["maa"] != o["maa"] and r["vir"] and r["vir"] != o["vir"]:
                    o["vir2"] = r["vir"]
                if r["maa"] != o["maa"]:  # rajajoki tai rajajärvi
                    o["maa"], o["kunta"] = "B", ""
                o["vir"] = o["vir"] or r["vir"]
                o["taso"] = min(o["taso"], r["taso"])
                break
        else:
            by[(n, ryhma(r["laji"]))].append(r)
    rows = [r for v in by.values() for r in v]
    # Norjan kunta on rekisterissä muodossa "Deanu gielda / Tana kommune": sama kunta kuin samanniminen taajama
    pois = set()
    for r in rows:
        if r["laji"] == "kunta" and r["vir"].endswith(" kommune"):
            r["vir"] = r["vir"][:-8]; r["virallinen"] = r["nimet"]
            t = [o for o in rows if o["laji"] in ("kaupunki", "kyla") and o["vir"] == r["vir"] and o["kunta"] == r["kunta"]]
            if t:
                t[0]["kunta_kyla"] = True; t[0]["virallinen"] = r["nimet"]; t[0]["taso"] = min(t[0]["taso"], 3); pois.add(id(r))
        elif r["laji"] == "maakunta":
            r["vir"] = r["vir"].replace(" fylke", "")
    # Kylä ja samanniminen talo samassa kohdassa (alle 250 m): yksi piste, kylä jää
    talot = collections.defaultdict(list)
    for r in rows:
        if r["laji"] == "talo": talot[(r["maa"], r["kunta"], *(r["nimet"].get(k) for k in KIELET))].append(r)
    for o in rows:
        if o["laji"] not in ("kaupunki", "kyla"): continue
        for r in talot.get((o["maa"], o["kunta"], *(o["nimet"].get(k) for k in KIELET)), ()):
            if id(r) not in pois and (not r["vir"] or not o["vir"] or r["vir"] == o["vir"]) and math.hypot(o["x"] - r["x"], o["y"] - r["y"]) * UNIT < 250:
                o["vir"] = o["vir"] or r["vir"]; o["taso"] = min(o["taso"], r["taso"]); pois.add(id(r))
    pois |= {id(r) for r in rows if r["laji"] not in ASUTUS | {"talo"} and POIS_NIMET & set(r["nimet"].values())}
    return [r for r in rows if id(r) not in pois and 0 < r["x"] < W and 0 < r["y"] < H]


# Vanhat tai rinnakkaiset nimet, joilla kartan haku löytää paikan (nimi kartalla on virallinen)
HAKUNIMET = {("Idjajávri", "Iijärvi"): ["Iijávri"]}


def omat():
    from sapmi import LISTS as S  # sanastojen omat paikat, aina ensin
    return [(sec[0], s) for l in S if l[0] in ("paikat", "luontopaikat") for sec in l[3] for s in sec[3]]


OMA_LAJI = {"Suomen kunnat": ASUTUS, "Kyliä Suomessa": ASUTUS | {"joki"}, "Ruotsissa": ASUTUS, "Norjan kaupungit": ASUTUS,
            "Finnmarkissa": ASUTUS, "Tromsissa": ASUTUS, "Venäjällä": ASUTUS, "Alueet": {"alue", "maakunta", "saari", "niemi"},
            "Järvet": {"jarvi"}, "Joet": {"joki"}, "Tunturit": {"tunturi", "suojelu", "alue"}}


def suomen_paikat(nimet):
    """Suomen rekisterin sijainti oman listan paikalle, jolla ei ole siellä saamenkielistä nimeä."""
    c = sqlite3.connect("file:" + os.environ["MML_PAIKANNIMET"] + "?mode=ro&immutable=1", uri=True)
    out = {}
    for n, tyypit in nimet.items():
        q = f"""SELECT paikkatyyppiKoodi, geom, mittakaavarelevanssiKoodi FROM Paikannimi WHERE kirjoitusasu = ? AND kieliKoodi = 'fin'
                AND paikkatyyppiKoodi IN ({",".join(map(str, tyypit))}) ORDER BY mittakaavarelevanssiKoodi DESC"""
        r = [x for x in c.execute(q, (n,)) if struct.unpack("<dd", x[1][-16:])[1] > 7300000]
        if r and (len(r) == 1 or r[0][2] > r[1][2]):
            out[n] = tm35(*struct.unpack("<dd", r[0][1][-16:]))
    return out


FI_TYYPIT = {"Suomen kunnat": (540, 550), "Järvet": (410,), "Joet": (420,), "Tunturit": (335,), "Kyliä Suomessa": (560,)}
OMAT_LISAT = {"Suomen kunnat": "kunta", "Järvet": "jarvi", "Joet": "joki", "Tunturit": "tunturi"}


def merkitse_omat(rows):
    """Sovelluksen listojen paikat: r["oma"] = 1. Palauttaa puuttuvat ja nimiltään eroavat."""
    puuttuu, eroaa = [], []
    lisat = {o: suomen_paikat({w[2]: FI_TYYPIT[o] for x, w in omat() if x == o}) for o in OMAT_LISAT}
    for otsikko, w in omat():
        sme, _, fi, nb = w[:4]
        vir = {x.lower() for x in (fi, nb)}
        c = [r for r in rows if r["nimet"].get("sme") == sme and r["laji"] in OMA_LAJI[otsikko]]
        hyva = [r for r in c if (r["vir"].lower() in vir or r.get("vir2", "").lower() in vir)]
        if hyva or len(c) == 1:
            r = min(hyva or c, key=lambda r: r["taso"]); r["oma"] = 1
            r["taso"] = min(r["taso"], 3 if r["laji"] in ASUTUS else 4)
            r["fi"], r["nb"], r["en"] = fi, nb, w[4]
            if not hyva:
                eroaa.append((otsikko, sme, fi, nb, "rekisterissä " + (r["vir"] or "-"), r["laji"], r["kunta"]))
            continue
        # Rekisterissä vain muun saamen kielen nimi tai kunnan pitkä nimi (Deanu gielda): sama paikka, oman listan nimi
        m = [r for r in rows if r["vir"].lower() in vir and (r["laji"] in OMA_LAJI[otsikko]) and ("sme" not in r["nimet"] or r.get("virallinen") is r["nimet"] or r["laji"] == "maakunta")]
        if len(m) > 1: m = [r for r in m if r["laji"] in ("kunta", "maakunta")] or m[:1]
        if not m and fi in lisat.get(otsikko, {}):
            lo, la = lisat[otsikko][fi]; x, y = proj(lo, la)
            sama = [r for r in rows if r["laji"] == OMAT_LISAT[otsikko] and math.hypot(r["x"] - x, r["y"] - y) < 6]
            if sama:  # rekisterissä samalla paikalla toinen pohjoissaamen nimi: oman listan nimi kartalle, ero raporttiin
                eroaa.append((otsikko, sme, fi, nb, "SAMA PAIKKA, rekisterissä", sama[0]["nimet"])); m = sama[:1]
        if not m and fi in lisat.get(otsikko, {}):
            rows.append(dict(nimet={}, vir=fi, laji=OMAT_LISAT[otsikko], taso=3, kunta="", lon=lo, lat=la, maa="FI", x=x, y=y)); m = rows[-1:]
        if m:
            r = m[0]; r["nimet"] = {**r["nimet"], "sme": sme}; r["oma"] = 1; r["taso"] = min(r["taso"], 3); r["fi"], r["nb"], r["en"] = fi, nb, w[4]
            continue
        toinen = [(r["nimet"].get("sme"), r["vir"], r["laji"], r["kunta"]) for r in rows
                  if r["vir"].lower() in vir and r["laji"] in OMA_LAJI[otsikko]]
        (eroaa if toinen and not c else puuttuu).append((otsikko, sme, fi, nb, toinen[:3], [(r["vir"], r["laji"], r["kunta"]) for r in c][:3],
             [(r["vir"], r["laji"], r["kunta"]) for r in rows if r["nimet"].get("sme") == sme][:3]))
    return puuttuu, eroaa


def _rajaa(ring, m=600):
    """Monikulmio karttaruutuun (Sutherland-Hodgman), reuna m yksikköä kuvan ulkopuolella."""
    for ax, lim, sg in ((0, -m, 1), (0, W + m, -1), (1, -m, 1), (1, H + m, -1)):
        out, prev = [], ring[-1] if ring else None
        for q in ring:
            a, b = (prev[ax] - lim) * sg >= 0, (q[ax] - lim) * sg >= 0
            if a != b:
                t = (lim - prev[ax]) / (q[ax] - prev[ax])
                out.append((prev[0] + t * (q[0] - prev[0]), prev[1] + t * (q[1] - prev[1])))
            if b:
                out.append(q)
            prev = q
        ring = out
    return ring


def _harvenna(pts, tol=3.0):
    """Douglas-Peucker (tol = 150 m)."""
    if len(pts) < 3:
        return pts
    keep, stack = {0, len(pts) - 1}, [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop(); (ax, ay), (bx, by) = pts[a], pts[b]; dx, dy = bx - ax, by - ay; l = math.hypot(dx, dy)
        best, k = tol, -1
        for i in range(a + 1, b):
            px, py = pts[i]
            d = abs(dx * (py - ay) - dy * (px - ax)) / l if l else math.hypot(px - ax, py - ay)
            if d > best:
                best, k = d, i
        if k > 0:
            keep.add(k); stack += [(a, k), (k, b)]
    return [pts[i] for i in sorted(keep)]


def _delta(pts):
    out, px, py = [], 0, 0
    for x, y in pts:
        x, y = round(x), round(y); out += [x - px, y - py]; px, py = x, y
    return out


def kirjoita(rows):
    """Sarakkeittain (pakkautuu paremmin). Rivijärjestys: oma lista ensin, sitten taso, sitten y, x."""
    rows.sort(key=lambda r: (not r.get("oma"), r["taso"], round(r["y"]), round(r["x"])))
    kunnat = sorted({r["kunta"] for r in rows}); ki = {k: i for i, k in enumerate(kunnat)}
    nimet = [("NORGA", 14.6, 66.6), ("RUOŦŦA", 17.6, 65.2), ("SUOPMA", 27.0, 65.2), ("RUOŠŠA", 34.0, 67.7)]
    d = {"v": 1, "maanimet": [[n, *map(round, proj(lo, la))] for n, lo, la in nimet], "w": W, "h": H, "lajit": LAJIT, "kunnat": kunnat,
         "oma": [[r["fi"], r["nb"], r["en"], *HAKUNIMET.get((r["nimet"].get("sme"), r["fi"]), [])] for r in rows if r.get("oma")],
         # nimi: sme|smn|sms|smj|sma (lopun tyhjät pois); vir: virallinen (norja, suomi, ruotsi)
         "n": "\n".join("|".join(r["nimet"].get(k, "") for k in KIELET).rstrip("|") for r in rows),
         "o": "\n".join(r["vir"] + ("|" + r["vir2"] if r.get("vir2") else "") for r in rows),
         "x": [round(r["x"]) for r in rows], "y": [round(r["y"]) for r in rows],
         "l": [LAJIT.index(r["laji"]) + (100 if r.get("kunta_kyla") else 0) for r in rows],
         "t": "".join(str(r["taso"]) for r in rows), "k": [ki[r["kunta"]] for r in rows],
         # nähtävyydet: [rivi, merkki, linkki] tai [rivi, merkki, linkki, suomi, norja, englanti]
         "koh": [[i, *r["koh"], *((r["fi"], r["nb"], r["en"]) if r["laji"] in LAJIT[33:] or not r.get("oma") and "fi" in r else ())]
                 for i, r in enumerate(rows) if r.get("koh")],
         "m": "".join({"NO": "N", "FI": "F", "SE": "S", "RU": "R", "B": "B"}[r["maa"]] for r in rows)}
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(d, f, ensure_ascii=False, separators=(",", ":"))
    import gzip
    b = open(OUT, "rb").read(); print("kartta.json", len(b), "gz", len(gzip.compress(b, 9)))


def sanat_kartalla(rows, sanat):
    """Sanakirjan paikannimet, jotka ovat kartalla: Näytä kartalla -painike (vain erisnimet, joiden käännös on tämän paikan nimi)."""
    ok = set()
    for r in rows:
        n = r["nimet"].get("sme")
        if n not in sanat: continue
        vir = {x.lower() for x in (r["vir"], r.get("vir2"), r.get("fi"), r.get("nb"), r.get("en")) if x}
        if r.get("oma") or vir & {x.lower() for x in sanat[n]}: ok.add(n)
    with open(os.path.join(HERE, "web", "kartta-sanat.json"), "w", encoding="utf-8") as f:
        json.dump(sorted(ok), f, ensure_ascii=False, separators=(",", ":"))
    print("kartta-sanat.json", len(ok))


if __name__ == "__main__":
    sanat = collections.defaultdict(set)
    for sme, *k in sqlite3.connect(os.environ.get("SATNI_DB", os.path.join(HERE, "satni.db"))).execute(
            "SELECT sme_lemma, finnish_translation, nob_translation, eng_translation FROM dictionary"):
        if sme[:1].isupper():
            sanat[sme] |= {t.strip() for x in k for t in (x or "").replace(";", ",").split(",")}
    no, p1 = lue_norja(sanat); fi, p2 = lue_suomi(); lisaa_nimet(fi); se = lue_ruotsi()
    rows = yhdista(no + fi + se)
    puuttuu, eroaa = merkitse_omat(rows)
    print("Norja", len(no), "Suomi", len(fi), "muut", len(se), "yhdistettynä", len(rows)); print("pois", sum(p1.values()), p1.most_common(12), p2)
    print("rajalla", [(next(iter(r["nimet"].values())), r["vir"], r.get("vir2"), r["laji"]) for r in rows if r["maa"] == "B"])
    print("kielet", collections.Counter(k for r in rows for k in r["nimet"])); print("tasot", sorted(collections.Counter(r["taso"] for r in rows).items()))
    print("lajit", collections.Counter(r["laji"] for r in rows)); print("kunta ja kylä", [(r["nimet"].get("sme"), r["vir"]) for r in rows if r.get("kunta_kyla")])
    print("kunta yksin", [(r["nimet"], r["vir"]) for r in rows if r["laji"] == "kunta"])
    for r in rows:  # kunnan keskus on samanniminen kylä tai kaupunki (rekisterissä vain kunnan piste)
        n = r["nimet"].get("sme")
        if r["laji"] == "kunta" and r["maa"] == "FI" and n in ("Ohcejohka", "Anár", "Soađegilli", "Gihttel", "Muoná", "Suovvaguoika"):
            r["laji"], r["kunta_kyla"] = "kyla", True
        elif r["laji"] == "kunta" and n in ("Roavvenjárga", "Duortnus", "Hámmerfeasta"):
            r["laji"], r["kunta_kyla"], r["taso"] = "kaupunki", True, 1
        if n in ("Guovdageaidnu", "Kárášjohka", "Soađegilli"): r["taso"] = 1
        if r["laji"] == "maakunta" or n in ("Várjjat",): r["taso"] = 2
    print("PUUTTUU", *puuttuu, sep="\n  "); print("EROAA", *eroaa, sep="\n  ")
    print("taso 1", [next(iter(r["nimet"].values())) + "/" + r["laji"] for r in rows if r["taso"] == 1])
    lisaa_nahtavyydet(rows)
    kirjoita(rows)
    sanat_kartalla(rows, sanat)
