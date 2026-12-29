"""Sápmin kartan pohja: web/kartta-pohja.json (rannikko, järvet, joet, tiet ja rajat; kartta.js).

Lähteet:
  Norja   Kartverket, N250 Kartdata (CC BY 4.0): Nordland, Trøndelag, Troms ja Finnmark
  Suomi   Maanmittauslaitos, Yleiskartta 1:250 000 (CC BY 4.0): Lapin lehdet U-X
  Muualla Natural Earth 1:10m (public domain): Ruotsi, Venäjä, eteläinen Suomi ja Norja

Käyttö: KARTTA_250K=kansio NATURAL_EARTH=kansio python3 kartta_pohja.py   (tarvitsee: shapely)
KARTTA_250K: ogr2ogr:n GeoJSONSeq-tiedostot (EPSG:4326): hav, inn, innr, elv, bekk, vei, Kommune, Riksgrense _LÄÄNI.jsonl
ja fiVesiAlue, fiVesiViiva, fiTieViiva, fiHallintoAlue, fiHallintoalueRaja _LEHTI.jsonl
"""
import collections
import glob
import gzip
import json
import math
import os

import shapely
from shapely.geometry import LineString, Polygon, box
from shapely.ops import unary_union

import kartta_data as K

U = 2                      # koordinaatin yksikkö 25 m (paikkojen yksikkö 50 m)
KM2 = 1600                 # neliökilometri yksiköissä
KM = 40
TOL = float(os.environ.get("TOL", 2))  # yleistys 50 m
JARVI, SAARI, JOKI = .25 * KM2, .06 * KM2, float(os.environ.get("JOKI", 30)) * KM
D, NE = os.environ["KARTTA_250K"], os.environ["NATURAL_EARTH"]
RAJAT = box(-800, -800, K.W * U + 800, K.H * U + 800)
P = lambda l: [(U * x, U * y) for x, y in (K.proj(*p[:2]) for p in l)]


def lue(nimi):
    for f in sorted(glob.glob(os.path.join(D, nimi + "_*.jsonl"))):
        for l in open(f, encoding="utf-8"):
            d = json.loads(l.strip("\x1e \n") or "null")
            if d and d["geometry"]:
                yield d["properties"], d["geometry"], os.path.basename(f)


def pinnat(g):
    for r in [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"] if g["type"] == "MultiPolygon" else []:
        q = shapely.make_valid(Polygon(P(r[0]), [P(h) for h in r[1:] if len(h) > 3]))
        yield from (x for x in getattr(q, "geoms", [q]) if x.geom_type in ("Polygon", "MultiPolygon"))


def viivat(g):
    c = g["coordinates"]
    return [P(l) for l in ([c] if g["type"] == "LineString" else c if g["type"] == "MultiLineString" else [])]


def ne(nimi, ehto=lambda p: True):
    for f in json.load(open(os.path.join(NE, nimi + ".geojson"), encoding="utf-8"))["features"]:
        if f["geometry"] and ehto(f["properties"]):
            yield f["geometry"]


osat = lambda g, t: [x for x in getattr(g, "geoms", [g]) if x.geom_type == t and not x.is_empty] if g.geom_type != "GeometryCollection" else [y for x in g.geoms for y in osat(x, t)]
yhdista = lambda ps: unary_union([p.buffer(.4, join_style=2) for p in ps]).buffer(-.4, join_style=2)  # lehtien ja läänien saumat kiinni


def lahella(l):  # Natural Earthin viivat ja renkaat ovat koko maailmasta
    return any(-15 < p[0] < 75 and 50 < p[1] < 78 for p in l)


def ketjuta(L, vesi=None, leveys=None):
    """Viivat päistä yhteen; risteyksessä kaksi leveintä (sitten pisintä) jatkavat toisiaan (pääuoma).
    vesi: [(monikulmio)]; joki jatkuu järven läpi. Palauttaa [(koko pituus, [viivat])]: ison järven kohdalla viiva katkeaa."""
    pit = [LineString(l).length for l in L]; arvo = [((leveys[i] if leveys else 0), pit[i]) for i in range(len(L))]
    key = lambda p: (round(p[0] * 2), round(p[1] * 2)); e = collections.defaultdict(list)
    for i, l in enumerate(L):
        e[key(l[0])].append((i, 0)); e[key(l[-1])].append((i, 1))
    if vesi:
        puu = shapely.STRtree(vesi); q = list(e); kohta = shapely.points([(a / 2, b / 2) for a, b in q])
        for i, j in zip(*puu.query(kohta, predicate="dwithin", distance=2)):
            if q[i] in e: e[("v", int(j))] += e.pop(q[i])
    pari = {}
    for k, v in e.items():
        v = sorted(v, key=lambda a: arvo[a[0]], reverse=True)
        if len(v) > 1 and v[0][0] != v[1][0]:
            iso = k[0] == "v" and vesi[k[1]].area > KM2
            pari[v[0]] = (*v[1], iso); pari[v[1]] = (*v[0], iso)
    nahty, out = set(), []
    for i in sorted(range(len(L)), key=lambda i: arvo[i], reverse=True):
        if i in nahty: continue
        nahty.add(i); osat_ = [list(L[i])]; summa = pit[i]
        for paa in (1, 0):
            if not paa: osat_ = [l[::-1] for l in osat_[::-1]]
            n = pari.get((i, paa))
            while n and n[0] not in nahty:
                j, q, iso = n; nahty.add(j); m = L[j] if q == 0 else L[j][::-1]; summa += pit[j]
                if iso: osat_.append(list(m))
                else: osat_[-1] += m
                n = pari.get((j, 1 - q))
        out.append((summa, osat_, arvo[i][0]))
    return out


jonot = lambda L: [LineString(l) for _, o, _ in ketjuta(L) for l in o]


def tee():
    no = yhdista([q for _, g, _ in lue("Kommune") for q in pinnat(g)])
    fi = yhdista([q for _, g, _ in lue("fiHallintoAlue") for q in pinnat(g)])
    kate = unary_union([no, fi]).simplify(1); shapely.prepare(kate)
    print("kate km2", round(no.area / KM2), round(fi.area / KM2), flush=True)
    meri = yhdista([q for _, g, _ in lue("hav") for q in pinnat(g)])
    maa_ne = unary_union([shapely.make_valid(Polygon(P(r[0]), [P(h) for h in r[1:]])) for g in ne("ne_10m_admin_0_countries")
                          for r in ([g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]) if lahella(r[0])]).intersection(RAJAT)
    maa = unary_union([maa_ne.difference(no), no.difference(meri)]).buffer(1, join_style=2).buffer(-1, join_style=2).simplify(TOL)
    ohut = lambda p: 2 * p.area / p.length < 3  # läänin ulkorajan ja meren väliin jäävät siivut
    maa = [Polygon(p.exterior, [h for h in p.interiors if Polygon(h).area > SAARI]) for p in osat(maa, "Polygon") if p.area > SAARI and not ohut(p)]
    print("maa", len(maa), flush=True)
    vesi = yhdista([q for n in ("inn", "innr", "elv", "fiVesiAlue") for _, g, _ in lue(n) for q in pinnat(g)])
    # Lapin eteläreunalla vain suuremmat järvet, jotta raja karkeampaan aineistoon ei näy
    etela = lambda p: 1 if p.centroid.y < 13600 * U else 4
    jarvet = [p for p in osat(vesi, "Polygon") if p.area > JARVI * (etela(p) if fi.contains(p.representative_point()) else 1)]
    muut = []
    for n in ("ne_10m_lakes", "ne_10m_lakes_europe"):
        for g in ne(n):
            for r in [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]:
                if lahella(r[0]): muut.append(shapely.make_valid(Polygon(P(r[0]))).intersection(RAJAT))
    muut = [p for p in osat(unary_union(muut).difference(kate), "Polygon") if p.area > KM2]
    jarvet = [p.simplify(TOL) for p in osat(unary_union(jarvet + muut), "Polygon")]
    jarvet = [Polygon(p.exterior, [h for h in p.interiors if Polygon(h).area > SAARI]) for p in jarvet if p.area > JARVI * .8]
    print("järvet", len(jarvet), flush=True)
    # Leveysluokka: Norja vannbredde, Suomi kohdeluokka (36311-36323). Suomen leveät joet ovat viivoina, joten ne kaikki mukaan
    J = [(l, int(p.get("vannbredde") or p.get("Kohdeluokk") or 0) % 1000) for n in ("bekk", "fiVesiViiva") for p, g, _ in lue(n) for l in viivat(g) if len(l) > 1]
    joet = [LineString(l) for s, o, b in ketjuta([l for l, _ in J], osat(vesi, "Polygon"), [b for _, b in J]) if s > JOKI or b >= 322 and s > 3 * KM for l in o if len(l) > 1]
    kaikki = unary_union(jarvet); shapely.prepare(kaikki)
    joet = [l for l in joet if not kaikki.contains(l)]
    for n in ("ne_10m_rivers_lake_centerlines", "ne_10m_rivers_europe"):
        for g in ne(n):
            for c in [g["coordinates"]] if g["type"] == "LineString" else g["coordinates"]:
                if lahella(c): joet += [l for l in osat(LineString(P(c)).intersection(RAJAT).difference(kate), "LineString") if l.length > 2 * KM]
    print("joet", len(joet), flush=True)
    rajat = jonot([l for _, g, _ in lue("Riksgrense") for l in viivat(g)])
    oma = unary_union(rajat).buffer(.5 * KM)
    s = jonot([l for p, g, _ in lue("fiHallintoalueRaja") if p["Kohdeluokk"] == 84111 for l in viivat(g)])
    rajat += [x for l in s for x in osat(l.difference(oma), "LineString") if x.length > KM]
    oma = unary_union([unary_union(rajat).buffer(2 * KM), kate.buffer(KM)])
    for g in ne("ne_10m_admin_0_boundary_lines_land"):
        for c in [g["coordinates"]] if g["type"] == "LineString" else g["coordinates"]:
            if lahella(c): rajat += [x for x in osat(LineString(P(c)).intersection(RAJAT).difference(oma), "LineString") if x.length > 3 * KM]
    kuiva = unary_union(maa).buffer(KM); rajat = [x for l in rajat for x in osat(l.intersection(kuiva), "LineString") if x.length > KM]  # ei merialueen rajaa
    print("rajat", len(rajat), flush=True)
    tie = lambda ok_no, ok_fi: jonot([l for p, g, _ in lue("vei") if (p.get("vegkategori") or "-") in ok_no for l in viivat(g)]
                                + [l for p, g, _ in lue("fiTieViiva") if p["Tieluokka"] in ok_fi for l in viivat(g)])
    t1, t2 = tie("ER", (1, 2)), [l for l in tie("F", (3, 4)) if l.length > 1.5 * KM]
    print("tiet", len(t1), len(t2), flush=True)
    renkaat = lambda ps: [K._delta(list(r.coords)[:-1]) for p in sorted(ps, key=lambda p: -p.area) for r in [p.exterior, *p.interiors]]
    jono = lambda ls: [K._delta(list(l.simplify(TOL).coords)) for l in sorted(ls, key=lambda l: -l.length)]
    d = {"v": 1, "u": U, "maa": renkaat(maa), "jarvet": renkaat(jarvet), "joet": jono(joet), "rajat": jono(rajat), "tiet": [jono(t1), jono(t2)]}
    s = json.dumps(d, separators=(",", ":"))
    open(os.path.join(K.HERE, "web", "kartta-pohja.json"), "w").write(s)
    for k, v in d.items():
        if isinstance(v, list): print(k, len(v), "pisteitä", sum(len(x) for x in (v if k != "tiet" else v[0] + v[1])) // 2, "gz kB", len(gzip.compress(json.dumps(v, separators=(",", ":")).encode(), 9)) // 1000)
    print("yhteensä", len(s), "gz", len(gzip.compress(s.encode(), 9)))


if __name__ == "__main__":
    tee()
