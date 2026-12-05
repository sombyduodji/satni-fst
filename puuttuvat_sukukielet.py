"""Auta käännöksissä -näkymän inarin- ja koltansaame (käyttäjä 2026-12-03): pohjoissaamen sanat, joilla on suomennos mutta ei
vastinetta, sekä tarkistamaton koneellinen ehdotus. Ihminen vahvistaa tai korjaa; mitään ei lisätä sanakirjaan sellaisenaan.

Vastine on tiedossa, jos kielen oma sanasto viittaa pohjoissaamen sanaan tai sanakirjassa on inarinsaamen käännös.
Pois: nimet, lyhenteet, harvinaiset (alle 5 esiintymää SIKOR-korpuksessa) ja kirjoitusmuunnelmat (sama luku, sanaluokka ja
lähes sama asu kuin sanalla, joka on jo mukana tai jolla on vastine: eanandoallu / eatnandoallu).
Ehdotus: kielen sana, jolla on sama sanaluokka ja sama ensimmäinen suomennos; enintään kaksi, pohjoissaamen sanaa eniten
muistuttava ensin (ášši: äʹšš ennen sanaa kõskksaž).
Lähteet: satni.db sekä web/data/satni-smn.db.gz ja satni-sms.db.gz (smn_data.py, sms_data.py).
Aja: python3 puuttuvat_sukukielet.py [--mittaa]  -> puuttuvat_sukukielet.tsv (sana, sanaluokka, kieli, esiintymät, ehdokkaat " | ")
"""
import collections
import difflib
import gzip
import os
import re
import sqlite3
import sys
import tempfile
import unicodedata

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(SCRIPT_DIR, "puuttuvat_sukukielet.tsv")
POS = ("N", "V", "A", "Adv", "Pron", "Num", "Po", "Pr", "CC", "CS", "Pcle", "Interj")
MIN_N, MAX_CANDS = 5, 2


def items(text):
    """Käännöslista yksitellen ilman sulkuselityksiä"""
    return [x for x in (re.sub(r"\s*\(.*?\)", "", y).strip().lower() for y in re.split("[,;]", text or "")) if x]


def plain(word):
    """Vertailuun: pienet kirjaimet ilman tarkkeita"""
    w = unicodedata.normalize("NFD", word.lower())
    w = "".join(c for c in w if not unicodedata.combining(c))
    return re.sub("[ʹ'’ʼ]", "", w.translate(str.maketrans("đŋŧǥʒ", "dntgz")))


def alike(a, b):
    return difflib.SequenceMatcher(None, plain(a), plain(b)).ratio()


def lexicon(lang):
    """Kielen sanat: pohjoissaamen sana -> kielen sanat, (ensimmäinen suomennos, sanaluokka) -> kielen sanat"""
    with tempfile.NamedTemporaryFile(suffix=".db") as tmp:
        with gzip.open(os.path.join(SCRIPT_DIR, "web", "data", f"satni-{lang}.db.gz")) as f:
            tmp.write(f.read())
        tmp.flush()
        db = sqlite3.connect(tmp.name)
        linked, by_fin = collections.defaultdict(set), collections.defaultdict(list)
        for lemma, pos, fin, sme in db.execute(f"SELECT lemma, pos, COALESCE(fin, ''), COALESCE(sme, '') FROM {lang}_words ORDER BY id"):
            for s in items(sme):
                linked[s].add(lemma)
            first = items(fin)[:1]
            if first and lemma not in by_fin[first[0], pos]:
                by_fin[first[0], pos].append(lemma)
        db.close()
    return linked, by_fin


def suggest(word, pos, fin, by_fin):
    first = items(fin)[:1]
    found = by_fin.get((first[0], pos), []) if first else []
    return sorted(found, key=lambda x: (-alike(word, x), x))[:MAX_CANDS]


def main():
    db = sqlite3.connect(os.path.join(SCRIPT_DIR, "satni.db"))
    words = db.execute(
        "SELECT sme_lemma, pos, COALESCE(finnish_translation, ''), COALESCE(smn_translation, ''), COALESCE(freq, 0) FROM dictionary "
        f"WHERE COALESCE(subtype, '') <> 'Prop' AND pos IN ({','.join('?' * len(POS))}) ORDER BY COALESCE(freq, 0) DESC, sme_lemma, id", POS).fetchall()
    same = collections.defaultdict(list)
    for w in words:
        if w[4] >= 20:
            same[w[1], w[4]].append(w[0])
    out = []
    for lang in ("smn", "sms"):
        linked, by_fin = lexicon(lang)
        known = {w[0] for w in words if w[0].lower() in linked or lang == "smn" and w[3]}
        if "--mittaa" in sys.argv:
            # Sanat, joiden vastine tiedetään: osuuko ensimmäinen ehdotus, osuuko jokin
            n = first = some = 0
            for w in words:
                right = {x.lower() for x in linked.get(w[0].lower(), ())} | (set(items(w[3])) if lang == "smn" else set())
                cands = [x.lower() for x in suggest(w[0], w[1], w[2], by_fin)] if right and w[4] >= MIN_N else []
                if cands:
                    n, first, some = n + 1, first + (cands[0] in right), some + any(x in right for x in cands)
            print(f"{lang}: tunnettuja, joille tulee ehdotus {n}; ensimmäinen oikein {100 * first / n:.0f} %, jokin {100 * some / n:.0f} %")
        seen, rows = set(), []
        for w, pos, fin, _, n in words:
            if n < MIN_N or not fin or w in known or w.endswith((".", "-")) or (w, pos) in seen:
                continue
            twins = [x for x in same[pos, n] if x != w and alike(x, w) >= .7]
            if any(x in known or (x, pos) in seen for x in twins):
                continue
            seen.add((w, pos))
            rows.append((w, pos, lang, n, " | ".join(suggest(w, pos, fin, by_fin))))
        print(f"{lang}: {len(rows)} sanaa, ehdotus {sum(1 for r in rows if r[4])}")
        out += rows
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("# Pohjoissaamen sanat ilman inarin- tai koltansaamen vastinetta (puuttuvat_sukukielet.py): sana, sanaluokka, kieli, esiintymät, ehdokkaat\n")
        for r in out:
            f.write("\t".join(map(str, r)) + "\n")


if __name__ == "__main__":
    main()
