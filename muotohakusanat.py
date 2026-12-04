"""Pronominien taivutusmuodot omina hakusanoina (käyttäjä 2026-12-03): pohjoissaame-norja-sanakirja listaa muotoja (maid, geasa,
alccan, munnje) hakusanoiksi. GiellaLT:n analysaattori tuntee ne vain toisen sanan muotoina (maid = mii+Pron+Rel+Sg+Acc), joten
sovellus näyttää ne muotoina ja linkittää perussanaan. Kirjoittaa muotohakusanat.tsv:n, jonka export_web_data.py lukee.

Ei muotoina (pysyvät omina sanoinaan):
  - persoonapronominien nominatiivit (mii, dii, sii, moai, doai, soai, mon): oppijalle omia sanoja
  - liitepartikkelilliset ja kieltomuodot (oktage, goabbáge, ii giige), joilla on oma merkitys (Foc, Qst, ii-alku)
  - vaikko-ilmaukset (vaikko mii = mikä tahansa), kirjoitusasut (v1, v2 …), lyhenteet
  - muodot, joiden perussanaa ei ole sanakirjassa (nubbi nubbi)
Ajo: python3 muotohakusanat.py (tarvitsee hfst-lookupin ja GiellaLT:n pohjoissaamen analysaattorin)."""
import collections
import os
import re
import sqlite3
import subprocess

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(SCRIPT_DIR, "muotohakusanat.tsv")
ANALYSER = os.environ.get("SME_ANALYSER", "/usr/share/giella/sme/analyser-gt-desc.hfstol")
PRONOUNS = {"Sg1": "mun", "Sg2": "don", "Sg3": "son", "Du1": "moai", "Du2": "doai", "Du3": "soai", "Pl1": "mii", "Pl2": "dii", "Pl3": "sii"}
SUBTYPES = {"Pers", "Dem", "Rel", "Interr", "Indef", "Refl", "Recipr"}


def main():
    db = sqlite3.connect(os.path.join(SCRIPT_DIR, "satni.db"))
    rows = db.execute("SELECT id, sme_lemma, COALESCE(subtype, '') FROM dictionary WHERE pos = 'Pron' ORDER BY id").fetchall()
    ids = collections.defaultdict(list)
    for i, w, sub in rows:
        ids[w].append((i, sub))
    words = sorted({w for _, w, _ in rows})
    out = subprocess.run(["hfst-lookup", "-q", ANALYSER], input="\n".join(words) + "\n", capture_output=True, text=True, check=True).stdout
    an = collections.defaultdict(list)
    for line in out.split("\n"):
        p = line.split("\t")
        if len(p) >= 2 and not p[1].endswith("+?") and "+Pron+" in p[1]:
            an[p[0]].append(p[1])
    res = []
    for i, w, sub in rows:
        A = [a for a in an.get(w, []) if not re.search(r"\+(Err|Der|Cmp|Foc|Qst|ABBR|Allegro|v\d)\b|\+Use/", a)]
        if not A or any(a.split("+Pron+")[0] == w for a in an.get(w, [])) or w.startswith(("vaikko ", "ii ")):
            continue
        cand = collections.OrderedDict()
        for a in A:
            lemma, rest = a.split("+Pron+", 1)
            parts = rest.split("+")
            st = parts[0] if parts[0] in SUBTYPES else ""
            tag = [x for x in parts if x not in SUBTYPES]
            if st == "Pers":
                person = next((x for x in tag if x in PRONOUNS), None)
                if not person:
                    continue
                tag = [x for x in tag if x != person]
                if tag == ["Nom"]:
                    cand = None  # persoonapronominin nominatiivi (mii = me): oma sana
                    break
                lemma = PRONOUNS[person]
            base = [x for x in ids.get(lemma, []) if x[0] != i and (not st or x[1] in (st, "") or st in ("Interr", "Rel") and x[1] in ("Interr", "Rel"))]
            if not base:
                continue
            cand.setdefault((lemma, base[0][0]), []).append("+".join(tag))
        if not cand:
            continue
        (lemma, bid), tags = next(iter(cand.items()))
        res.append((w, sub, lemma, bid, ",".join(dict.fromkeys(tags))))
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("# muotohakusanat.py: pronominien muodot omina hakusanoina -> perussana ja muoto (GiellaLT-analysaattori). Ei käsin.\n")
        f.write("# sana\talaluokka\tperussana\tperussanan_id\tmuodot\n")
        for r in res:
            f.write("\t".join(map(str, r)) + "\n")
    print(len(res), "muotoa ->", OUT)


if __name__ == "__main__":
    main()
