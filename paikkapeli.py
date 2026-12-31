"""Paikannimet-pelin paikat (web/paikkapeli.js): paikkapeli.tsv ja siitä minipeli.jsonin kenttä paikat.

Paikat ovat kartan omia paikkoja (web/kartta.json, kartta_data.py); täällä vain valitaan, mitkä kelpaavat kysymykseksi.
  taso 1  tunnetuimmat: kartan tasot 1 ja 2 (Suomessa mittakaava 1:2 000 000 ja suuremmat) ja sovelluksen omien listojen paikat
  taso 2  kartan taso 3 (Suomessa 1:1 000 000 ja 1:500 000): kylät, järvet, tunturit ja joet; Norjan vuonoista ja saarista vain NORJA
Pois: pyhät paikat ja haudat, talot, henkilönnimet, alueet ilman yhtä paikkaa kartalla ja nimet, jotka tarkoittavat useaa paikkaa.

  MML_PAIKANNIMET=... python3 paikkapeli.py   tekee paikkapeli.tsv:n (useaa paikkaa tarkoittavat suomen nimet tarkistetaan siitä)
minipeli.py kutsuu pelidata()a, joka hakee sijainnit ja muiden saamen kielten nimet kartta.jsonista.
"""
import difflib
import json
import math
import os
import re
import sqlite3
import unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
TSV = os.path.join(HERE, "paikkapeli.tsv")
KARTTA = os.path.join(HERE, "web", "kartta.json")
# Pelin laji -> kartan lajit; a = asutus, j = järvi, t = tunturi, v = vuono, s = saari, r = joki, m = maakunta tai alue
LAJI = {"kaupunki": "a", "kyla": "a", "kunta": "a", "jarvi": "j", "tunturi": "t", "vuono": "v", "saari": "s", "joki": "r", "maakunta": "m", "alue": "m"}
# Norjan rekisteri nostaa pienetkin vuonot ja saaret samalle tasolle: näistä vain tunnetut
NORJA = set("""Tanafjorden Laksefjorden Porsangerfjorden Altafjorden Varangerfjorden Kvænangen Balsfjorden Malangen Andfjorden Ofotfjorden
Repparfjorden Syltefjorden Jarfjorden Bøkfjorden Magerøya Sørøya Seiland Stjernøya Arnøya Ringvassøya Tromsøya Senja Andøya Ingøya Rolvsøya
Skogerøya Loppa Uløya Karlsøya Tjeldøya Andørja Rolla Grytøya Havøya Måsøya Skjervøya Hadseløya Altevatnet Takvatnet Ifjordfjellet
Laksefjordvidda Lyngsalpan Kebnekaise Hornavan""".split())
PYHA = re.compile(r"sieid|sieddi|bassi|basse|passe|pyhä|hávd|kalma|hauta|seita|áilig|áileg|áillahas|ailig|storjunk|\bhellig", re.I)
# Henkilönnimestä muodostetut ja epäselvät nimet
POIS = {"Avvil-Máhtte", "Máhtoaivvit", "Lávrravárri", "Máldnaváráš", "Mölläroaivvit", "Stohpočomat", "Ylivárri", "Mávdna"}

# Tunnetut paikat, joiden nimi on muuallakin (Inari Parikkalassa, Kárášjohka myös joki): toinen ei ole koskaan vaihtoehtona
AINA = {"Anár", "Roavvenjárga", "Duortnus", "Gihttel", "Vuohčču", "Suoločielgi", "Kárášjohka", "Njunnás"}

f = lambda s: re.sub("[^a-z]", "", unicodedata.normalize("NFD", s.lower()).replace("đ", "d").replace("ŧ", "t").replace("ŋ", "n").replace("ø", "o").replace("æ", "a"))
_runko = lambda s: re.sub(r"(.)\1+", r"\1", re.sub("[aeiouy]", "", f(s)))


def sama(a, b):
    """Nimet ovat samat tai melkein samat (Lisma, Lismá; Finnmárku, Finnmark): kysymys paljastaisi vastauksen."""
    return f(a) == f(b) or _runko(a) == _runko(b) and difflib.SequenceMatcher(None, f(a), f(b)).ratio() >= .8


def kartta():
    d = json.load(open(KARTTA, encoding="utf-8"))
    n, o = [x.split("|") for x in d["n"].split("\n")], d["o"].split("\n")
    return [dict(i=i, n=n[i], o=o[i], oma=d["oma"][i] if i < len(d["oma"]) and d["oma"][i] else None, laji=d["lajit"][d["l"][i] % 100],
                 t=int(d["t"][i]), maa=d["m"][i], x=d["x"][i], y=d["y"][i]) for i in range(len(n))]


def nimet(r):
    """Suomi, norja ja englanti: oman listan nimet, muuten maan oma virallinen nimi (kahden maan paikalla suomeksi suomen nimi)."""
    if r["oma"]:
        return r["oma"][:3]
    a = r["o"].split("|")
    return [a[0], a[-1], a[0]] if len(a) > 1 else [r["o"]] * 3


def tee():
    rows, kan = kartta(), sqlite3.connect(os.environ["MML_PAIKANNIMET"])
    import struct

    def xy(b):  # GeoPackage-piste tai kaksi lukua
        return struct.unpack("<dd", b[-16:])
    vali = lambda a, b: math.hypot(a["x"] - b["x"], a["y"] - b["y"]) * .05  # km
    sme = {}
    for r in rows:
        if r["n"][0]: sme.setdefault(r["n"][0], []).append(r)
    out, syyt, on = [], {}, set()
    for r in rows:
        s, fi = r["n"][0], ""
        taso = 1 if r["t"] <= 2 or r["oma"] else 2 if r["t"] == 3 else 0
        if not s or not taso or not (r["o"] or r["oma"]) or r["laji"] not in LAJI: continue
        fi, nb, en = nimet(r)
        def pois(syy): syyt.setdefault(syy, []).append(f"{s}={fi}")
        if r["laji"] in ("vuono", "saari", "tunturi", "jarvi") and r["maa"] in "NS" and not r["oma"] and r["o"] not in NORJA: continue
        if PYHA.search(" ".join(r["n"] + [r["o"], fi])): pois("pyhä"); continue
        if s in POIS or " suohkan" in s or " fylka" in s: pois("nimi"); continue
        if s in on: continue  # sama nimi jo mukana (kylä ja tunturi vierekkäin)
        aina = s in AINA and r["oma"]
        if not aina and any(vali(r, q) > 15 and q["t"] <= (3 if taso == 1 else 5) and q["laji"] != "talo" for q in sme[s]): pois("saamen nimi useassa paikassa"); continue
        muu = [q for q in rows if q["i"] != r["i"] and q["t"] <= 3 and q["maa"] == r["maa"] and vali(r, q) > 15 and set(nimet(q)[:2]) & {fi, nb} - {""}]
        if muu and not aina: pois("muun kielen nimi useassa paikassa"); continue
        if r["maa"] == "F" and not aina:
            raja = 250000 if taso == 1 else 100000
            c = kan.execute("SELECT geom FROM Paikannimi WHERE kirjoitusasu = ? AND kieliKoodi = 'fin' AND mittakaavarelevanssiKoodi >= ?", (fi, raja)).fetchall()
            p = [xy(x[0]) for x in c]
            if p and max(math.hypot(a[0] - b[0], a[1] - b[1]) for a in p for b in p) > 15000: pois("suomen nimi useassa paikassa"); continue
        if all(sama(s, x) for x in (fi, nb, en)): pois("sama nimi"); continue
        on.add(s); out.append((s, fi, nb, en, r["laji"], taso, r["maa"]))
    out.sort(key=lambda r: (r[5], LAJI[r[4]], r[6], r[0]))
    with open(TSV, "w", encoding="utf-8") as h:
        h.write("# sme\tfi\tnb\ten\tlaji\ttaso\tmaa (paikkapeli.py)\n")
        for r in out: h.write("\t".join(map(str, r)) + "\n")
    for k, v in syyt.items(): print(f"pois, {k} ({len(v)}): {', '.join(v)}")
    print(len(out), "paikkaa")


def pelidata():
    """[[sme, fi, nb, en, laji, taso, maa, x, y, kysyttävät kielet (1 fi, 2 nb, 4 en), smn, sms, smj, sma]]"""
    haku = {}
    for r in kartta():
        if r["n"][0]: haku.setdefault((r["n"][0], r["laji"], r["maa"]), []).append(r)
    out = []
    for l in open(TSV, encoding="utf-8"):
        if l.startswith("#") or not l.strip(): continue
        s, fi, nb, en, laji, taso, maa = l.rstrip("\n").split("\t")
        c = [r for r in haku.get((s, laji, maa), []) if nimet(r) == [fi, nb, en]]
        if not c: print("  HUOM paikkapeli.tsv: paikkaa ei ole kartalla:", s, laji, maa); continue
        r = c[0]
        kysy = sum(b for b, x in ((1, fi), (2, nb), (4, en)) if x and not sama(s, x))
        e = [s, fi, nb, en, LAJI[laji], int(taso), maa, r["x"], r["y"], kysy, *r["n"][1:]]
        while e[-1] == "": e.pop()
        out.append(e)
    return out


if __name__ == "__main__":
    tee()
    p = pelidata()
    for t in (1, 2): print("taso", t, *(f"{k} {sum(1 for e in p if e[5] == t and e[9] & b)}" for k, b in (("fi", 1), ("nb", 2), ("en", 4))), sep=" ")
