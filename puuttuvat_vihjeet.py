"""Puuttuvat käännökset -näkymän ehdotukset (käyttäjä 2026-12-01: "ehdotus + Oikein"): tarkistamattomat vihjeet
käännöksettömille sanoille. Ihminen hyväksyy tai korjaa; mitään ei lisätä sanakirjaan sellaisenaan.

Lähteet kielittäin (ensimmäinen ehdokas ensin):
  fin  fin_mt.tsv (vähintään kaksi riippumatonta reittiä samaa mieltä, taso 2 ja 3) ja sanakirjan norjannos GiellaLT:n
       norja–suomi-sanakirjoilla (dict-nob-fin, dict-fin-nob käänteisenä; CC BY 4.0). Kalibrointi 2026-12-01 (6 000
       sanaa, joilla suomennos on): yksi ehdokas 74 % oikein, monesta yleisin 40 %. Siksi enintään kolme ehdokasta.
  nob  nob_mt.tsv (taso 2 ja 3) ja suomennos GiellaLT:n suomi–norja-sanakirjoilla
  eng  eng_mt.tsv (taso 2 ja 3)
Aja: python3 puuttuvat_vihjeet.py  -> puuttuvat_vihjeet.tsv (sana, sanaluokka, kieli, ehdokkaat " | " eroteltuina)
"""
import collections
import glob
import os
import sqlite3

import buildpaths
from nob_mt import giella_pairs, items, norm

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(SCRIPT_DIR, "puuttuvat_vihjeet.tsv")
COLS = {"fin": "finnish_translation", "nob": "nob_translation", "eng": "eng_translation"}


def mt(lang):
    out = {}
    path = os.path.join(SCRIPT_DIR, f"{lang}_mt.tsv")
    if os.path.exists(path):
        for line in open(path, encoding="utf-8"):
            if line.startswith("#"):
                continue
            f = line.rstrip("\n").split("\t")
            if len(f) >= 4:
                out.setdefault((f[0], f[1]), [x.strip() for x in f[2].split(",") if x.strip()])
    return out


def main():
    gl = os.path.join(buildpaths.sources(), "giellalt")
    nob_fin = giella_pairs(glob.glob(os.path.join(gl, "dict-nob-fin/src/*.xml")))
    for k, v in giella_pairs(glob.glob(os.path.join(gl, "dict-fin-nob/src/*.xml")), reverse=True).items():
        nob_fin[k] |= v
    fin_nob = giella_pairs(glob.glob(os.path.join(gl, "dict-fin-nob/src/*.xml")))
    for k, v in giella_pairs(glob.glob(os.path.join(gl, "dict-nob-fin/src/*.xml")), reverse=True).items():
        fin_nob[k] |= v
    pivot = {"fin": ("nob", nob_fin), "nob": ("fin", fin_nob)}
    mts = {lang: mt(lang) for lang in COLS}
    db = sqlite3.connect(os.path.join(SCRIPT_DIR, "satni.db"))
    d = {(l, p): {"fin": f or "", "nob": n or "", "eng": e or ""} for l, p, f, n, e in db.execute(
        "SELECT sme_lemma, pos, finnish_translation, nob_translation, eng_translation FROM dictionary")}
    rows, stat = [], collections.Counter()
    for line in open(os.path.join(SCRIPT_DIR, "puuttuvat.tsv"), encoding="utf-8"):
        if line.startswith("#"):
            continue
        lemma, pos = line.split("\t")[:2]
        tr = d.get((lemma, pos))
        if not tr:
            continue
        for lang in COLS:
            if tr[lang]:
                continue
            cands = list(mts[lang].get((lemma, pos), []))
            if lang in pivot and pos in ("N", "A", "V"):  # pikkusanat (ge = heller -> ennemmin) eivät käänny sanakirjan kautta
                via, table = pivot[lang]
                c = collections.Counter()
                for x in [norm(y) for y in items(tr[via])][:2]:
                    for y in table.get(x, ()):
                        c[y] += 1
                cands += [y for y, _ in c.most_common(3)]
            seen, uniq = set(), []
            for x in cands:
                if x.lower() not in seen:
                    seen.add(x.lower())
                    uniq.append(x)
            if uniq:
                rows.append((lemma, pos, lang, " | ".join(uniq[:3])))
                stat[lang] += 1
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("# Tarkistamattomat ehdotukset Puuttuvat käännökset -näkymään (puuttuvat_vihjeet.py): sana, sanaluokka, kieli, ehdokkaat\n")
        for r in rows:
            f.write("\t".join(r) + "\n")
    print("puuttuvat_vihjeet.tsv:", dict(stat))


if __name__ == "__main__":
    main()
