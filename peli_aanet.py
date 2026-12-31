"""Tarkistus: jokaisella aihepelin, kuvapelin ja Sanastojen pohjoissaamen sanalla on äänite kolmella äänellä
(web/audio/s/index.json) ja Biretin tiedosto on mukana. Harjoituksen rivien tiedostot vastaavat hakemistoa.
Aloittelija ja Edistynyt eivät ole mukana (tuhansia sanoja; Guldalissa piilotettu). Kellonajoilla on omat äänet (audio/w).
Käyttö: python3 peli_aanet.py   (tulostaa puuttuvat; paluuarvo 1, jos jokin puuttuu). check_web_data.py ajaa tämän."""
import json
import os
import re
import sys

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "web")
AANET = ("biret", "mahtte", "sunna")
# Máhtten ja Sunnán leike on tehty, mutta ei vielä ladattavissa paketeissa: ei virhe. Rivi pois, kun paketti on päivitetty.
import aiheet
ODOTTAA = {w[0] for lst in aiheet.LISTS for w in aiheet.words(lst)}
# Sana, jolla ei ole äänitettä millään äänellä: ei kuuntelupelissä eikä Harjoituksessa
ILMAN = aiheet.ILMAN_AANTA


def lue(*osat):
    with open(os.path.join(D, *osat), encoding="utf-8") as f:
        return json.load(f)


def sanat():
    """(paikka, sana) kaikista peleistä, kuvista ja sanastoista."""
    for aihe, rivit in lue("data", "minipeli.json")["cats"].items():
        yield from ((f"peli {aihe}", r[0] if isinstance(r, list) else r) for r in rivit)
    js = open(os.path.join(D, "kuvapeli.js"), encoding="utf-8").read()
    alku = js.index("const PELI_PIC_TOPICS")
    yield from (("kuvapeli", w) for w in re.findall(r'\["([^"]+)", "[^"]+", "', js[alku:js.index("\n};", alku)]))
    listat = lue("data", "sanastot.json")
    for li in listat if isinstance(listat, list) else listat["lists"]:
        if li["id"] == "kellonajat":
            continue
        for r in li["rows"]:
            yield from ((f"sanasto {li['id']}", s["w"][0]) for s in r.get("sme", []))
            yield from ((f"sanasto {li['id']}", r[k]) for k in ("card", "ord") if r.get(k))


def tarkista():
    idx, viat, odottaa, n = lue("audio", "s", "index.json"), [], set(), 0
    for paikka, w in dict.fromkeys(sanat()):
        n += 1
        if w in ILMAN:
            continue
        for v in AANET:
            if w in idx[v]:
                if v == "biret" and not os.path.exists(os.path.join(D, "audio", "s", v, f"{idx[v][w]}.ogg")):
                    viat.append(f"{paikka}: {w}: tiedosto puuttuu ({v})")
            elif v != "biret" and w in ODOTTAA:
                odottaa.add(w)
            else:
                viat.append(f"{paikka}: {w}: ei ääntä ({v})")
    for li in lue("audio", "w", "harjoitus.json")["lists"]:
        for r in li["rows"]:
            for v, (tiedosto, _) in (r.get("v") or {}).items():
                if r["sme"] in idx[v] and tiedosto != f"audio/s/{v}/{idx[v][r['sme']]}.ogg":
                    viat.append(f"harjoitus {li['id']}: {r['sme']}: {tiedosto} ei ole hakemiston tiedosto ({v})")
    return n, viat, sorted(odottaa)


if __name__ == "__main__":
    n, viat, odottaa = tarkista()
    print("\n".join(viat[:60]), end="\n" if viat else "")
    print(f"Pelien ja sanastojen äänet: {n} sanaa, puuttuu {len(viat)}" + (f"; Máhtten ja Sunnán pakettia odottaa {len(odottaa)}" if odottaa else ""))
    sys.exit(1 if viat else 0)
