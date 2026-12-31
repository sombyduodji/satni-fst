"""Maanmittauslaitoksen Paikannimet-aineiston uusi tiedosto (CC BY 4.0) samaan muotoon kuin vuoden 2020 GeoPackage, jota kartta_data.py lukee.

Uudessa tiedostossa paikkatyypeillä on eri koodit (1010210). Vanha koodi (335) päätellään paikoista, jotka ovat molemmissa.

Käyttö: python3 kartta_suomi.py names.tsv vanha.gpkg uusi.sqlite   (names.tsv: placeId, language, spelling, placeType, municipality,
placeNameStatus, scaleRelevance, placeNameModificationTime, xy); sitten MML_PAIKANNIMET=uusi.sqlite python3 kartta_data.py
"""
import collections
import csv
import os
import sqlite3
import struct
import sys


def main(names, old, new):
    c = sqlite3.connect("file:" + old + "?mode=ro&immutable=1", uri=True)
    was = dict(c.execute("SELECT paikkaID, paikkatyyppiKoodi FROM Paikannimi"))
    with open(names, encoding="utf-8") as f:
        rows = list(csv.DictReader(f, delimiter="\t"))
    votes = collections.defaultdict(collections.Counter)
    for i, t in {(r["placeId"], r["placeType"]) for r in rows}:
        if int(i) in was:
            votes[t][was[int(i)]] += 1
    code = {t: v.most_common(1)[0][0] for t, v in votes.items()}
    unclear = {t: v.most_common(3) for t, v in votes.items() if v.most_common(1)[0][1] < 0.95 * sum(v.values())}
    code["9999999"] = 390  # muu kohde: vanhoista koodeista ei selviä, mikä
    print("paikkatyypit", len(code), "epäselvät", unclear, "ilman vanhaa koodia", {r["placeType"] for r in rows} - set(code))

    def kind(r):  # tyyppi, jolla on useita vanhoja koodeja: ennestään tunnettu paikka pitää omansa
        i, t = int(r["placeId"]), r["placeType"]
        return was[i] if i in was and (t in unclear or t not in code) else code.get(t, 0)

    if os.path.exists(new):
        os.remove(new)
    n = sqlite3.connect(new)
    n.execute("CREATE TABLE Paikannimi (fid INTEGER PRIMARY KEY, geom BLOB, paikkaID INTEGER, paikkatyyppiKoodi INTEGER, kuntaKoodi INTEGER, "
              "mittakaavarelevanssiKoodi INTEGER, kirjoitusasu TEXT, kieliKoodi TEXT, paikannimiStatusKoodi INTEGER)")
    n.executemany("INSERT INTO Paikannimi (geom, paikkaID, paikkatyyppiKoodi, kuntaKoodi, mittakaavarelevanssiKoodi, kirjoitusasu, kieliKoodi, "
                  "paikannimiStatusKoodi) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                  ((struct.pack("<dd", *map(float, r["xy"].split()[:2])), int(r["placeId"]), kind(r),
                    int(r["municipality"] or 0), int(r["scaleRelevance"] or 0), r["spelling"], r["language"], int(r["placeNameStatus"] or 0)) for r in rows))
    n.execute("CREATE INDEX nimi ON Paikannimi (kirjoitusasu, kieliKoodi)")
    n.execute("CREATE INDEX paikka ON Paikannimi (paikkaID)")
    n.commit()
    print("nimiä", len(rows))


if __name__ == "__main__":
    main(*sys.argv[1:4])
