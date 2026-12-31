"""Ihmisten tekemiä ruotsin ja viron sanoja (ruotsi_viro.tsv; kokeelliset kielet, käyttäjä 26.12.2026). Kummallekaan ei ole sanakirjan
saraketta: sanat menevät webin swe_mt- ja est_mt-tauluihin tasolla 0 (= ihmisen tekemä, ei konekäännös) konekäännöksen
(swe_mt.tsv, est_mt.tsv; ruotsi_viro_mt.py) tilalle, samoin kuin saksa (northeuralex.py).

Lähteet:
  NorthEuraLex 0.9 (Dellert ym. 2020, CC BY-SA 4.0): samat saamen sanat, joille northeuralex.tsv antaa saksan
  Wikidata (CC0): eläinten ja kasvien nimet tieteellisen nimen mukaan samoille sanoille, joilla on saksankielinen nimi
      (lajinimet_wikidata.tsv), ja uusille lajeille (uudet_lajit.tsv)

Aja: python3 ruotsi_viro.py -> ruotsi_viro.tsv. Lähtötiedot: $SATNI_CACHE/svet/forms.csv (NorthEuraLex) ja wikidata-names.json.
"""
import collections
import csv
import json
import os
import re

import northeuralex
import uudet_lajit
import uudet_sanat

HERE = os.path.dirname(os.path.abspath(__file__))
FILE = os.path.join(HERE, "ruotsi_viro.tsv")
YSO = os.path.join(HERE, "yso_ruotsi.tsv")
CODES = {"swe": ("swe", "sv"), "est": ("ekk", "et")}  # sovelluksen koodi: (NorthEuraLex, Wikidata)
# Wikidatan nimistä pois tieteelliset nimet; iso alkukirjain jää vain erisnimille
LATIN = re.compile(r"^(Isoetes|Micranthes|Lathyrus|Lysimachia|Tithymalus) ")
PROPER = re.compile(r"^(Disas|Frejas|Jungfru|Sankt|Jaani|Lapi|Kanaari|Ameerika)\b")
# Käsin: toinen merkitys mukaan (Mond, Monat); "ese" on esine
FIX = {("mánnu", "swe"): "måne, månad", ("ášši", "est"): "asi"}
HEAD = """# Ruotsin- ja vironkielisiä sanoja (ruotsi_viro.py; 26.12.2026). Saamenkielinen ei ole tarkistanut.
# NorthEuraLex: Dellert, J. et al. (2020), NorthEuraLex (Version 0.9), https://doi.org/10.1007/s10579-019-09480-6, CC BY-SA 4.0
# (https://creativecommons.org/licenses/by-sa/4.0/). Valittu ja muokattu: vain käsitteet, joiden suomi on sama kuin sanakirjassa.
# Wikidata (CC0): lajien nimet tieteellisen nimen mukaan (Artsdatabanken).
# Tämä tiedosto: CC BY-SA 4.0. fi = sanan ensimmäinen suomennos (homonyymien erottamiseen); tyhjä = ainoa sana.
"""


def _read(path):
    with open(path, encoding="utf-8") as f:
        return list(csv.DictReader((line for line in f if not line.startswith("#")), delimiter="\t", quoting=csv.QUOTE_NONE))


def rows(lang):
    """YSO, Lapponica ja LAJISTO (CC BY 4.0) omassa tiedostossaan yso_ruotsi.tsv, uusien sanojen ruotsi uudet_sanat.tsv:ssä."""
    out = _read(FILE) + _read(YSO)
    if lang == "swe":
        out += [{"sme": r["sme"], "pos": "N", "fi": "", "kieli": "swe", "sanat": r["sv"]} for r in uudet_sanat.rows() if r["sv"]]
    return [{**r, "fi": r["fi"] or None} for r in out if r["kieli"] == lang]


def _species(names):
    out = {}
    for x in (y.strip() for n in names for y in n.split(" e. ")):
        if x and not LATIN.match(x) and "," not in x and "(" not in x:
            x = x if PROPER.match(x) else x.lower()
            out.setdefault(x.lower(), x)
    return list(out.values())


def _concepts(path):
    out = collections.defaultdict(lambda: collections.defaultdict(list))
    with open(path, encoding="utf-8") as f:
        for r in csv.DictReader(f):
            out[r["Parameter_ID"]][r["Language_ID"]].append(r["Value"].strip())
    return out


def build():
    import buildpaths
    concepts = _concepts(buildpaths.cache("svet", "forms.csv"))
    names = json.load(open(buildpaths.cache("svet", "wikidata-names.json"), encoding="utf-8"))
    by_word = collections.defaultdict(list)
    for c in concepts.values():
        for s in set(c["sme"]):
            by_word[s].append(c)
    out = []
    for r in northeuralex.rows("deu"):
        cs = [c for c in by_word[r["sme"]] if r["fi"] in {x.lower() for x in c["fin"]} and c["deu"]]
        if list(dict.fromkeys(x for c in cs for x in c["deu"])) != r["sanat"].split(", "):
            # Saksan rivi on valittu käsin: samat käsitteet kuin saksassa
            cs = [c for c in cs or by_word[r["sme"]] if set(c["deu"]) & set(r["sanat"].split(", "))]
        for lang, (nel, _) in CODES.items():
            w = FIX.get((r["sme"], lang)) or ", ".join(dict.fromkeys(x for c in cs for x in c[nel]))
            if w:
                out.append((r["sme"], r["pos"], r["fi"], lang, w, "NorthEuraLex"))
    have = {(x[0], x[1], x[3]) for x in out}
    species = [(r["sme"], r["pos"], r["fi"], r["laji"].split(", "))
               for r in _read(os.path.join(HERE, "lajinimet_wikidata.tsv")) if r["kieli"] == "deu"]
    species += [(sme, "N", "", [r["laji"] for r in rs]) for sme, rs in uudet_lajit._words().items()]
    for sme, pos, fi, latin in species:
        for lang, (_, wd) in CODES.items():
            w = _species(x for la in latin for x in names.get(la, {}).get(wd, [])[:2])
            # Yleiskielen nimi lajinimen edelle sanakirjan vanhoille sanoille (harilik mustikas: mustikas; vanlig groda: groda)
            if fi and w and re.match(r"(harilik|vanlig) \w+$", w[0]):
                w = [w[0].split(" ", 1)[1]] + w
            w = list(dict.fromkeys(w))
            if w and (sme, pos, lang) not in have:
                out.append((sme, pos, fi, lang, ", ".join(w), "Wikidata"))
    out = sorted(set(out))
    with open(FILE, "w", encoding="utf-8") as f:
        f.write(HEAD + "sme\tpos\tfi\tkieli\tsanat\tlähde\n" + "".join("\t".join(x) + "\n" for x in out))
    print("ruotsi_viro.tsv:", dict(collections.Counter((x[3], x[5]) for x in out)))


if __name__ == "__main__":
    build()
